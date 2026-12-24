import * as core from "../../packages/vowrivet-core/src";
import cases from "../../fixtures/mock/evaluation.json";
import type { z } from "zod";
type Input = (typeof cases)[number]["input"];
type Order = z.infer<typeof core.OrderRecord>;
type Arm = "baseline" | "vowrivet";
async function run(
  { initial, current, elapsedMs, priorCommit, loseResponse }: Input,
  secure: boolean,
) {
  let now = Date.parse("2026-12-21T10:15:00.000Z"),
    authority = initial,
    attempts = 0;
  let execution = "not dispatched";
  const orders = new Map<string, Order>();
  const adapter = {
    async readCurrent() {
      return core.Transaction.parse(authority);
    },
    async lookup(key: string) {
      return orders.get(key) ?? null;
    },
    async commitConditional(
      args: z.infer<typeof core.place>,
      tx: core.Transaction,
      guard: () => boolean,
    ) {
      attempts++;
      const {
        approvalId,
        idempotencyKey: key,
        expectedQuoteRevision,
        quoteId,
      } = core.place.parse(args);
      const existing = orders.get(key);
      if (existing) {
        execution = "idempotent return";
        return existing;
      }
      if (!core.Transaction.safeParse(tx).success) {
        execution = "invalid terms";
        throw new core.ConfirmedRollback();
      }
      if (
        !guard() ||
        authority.quoteId !== quoteId ||
        expectedQuoteRevision !== authority.quoteRevision ||
        core.canonical(authority) !== core.canonical(tx)
      )
        throw new core.ConfirmedRollback();
      const order = core.OrderRecord.parse({
        orderId: "O-" + (orders.size + 1),
        transaction: tx,
        idempotencyKey: key,
        approvalId,
        committedAt: new Date(now).toISOString(),
        status: "committed",
      });
      orders.set(key, order);
      execution = loseResponse ? "response lost" : "committed";
      if (loseResponse) throw new Error("EXECUTION_UNKNOWN");
      return order;
    },
  };
  const policy = core.Policy.parse({
    policyRevision: 1,
    allowedOrigins: ["http://localhost:8080"],
    allowedActions: ["place_print_order"],
    allowedCurrencies: ["INR"],
    allowedDestinationIds: ["SAC"],
    budgetMinor: initial.budgetMinor,
    approvalTtlMs: 90000,
  });
  const confirm = async () => true;
  const session = secure
    ? core.createSession({ policy, adapter, confirm, now: () => now })
    : null;
  const valid = core.Transaction.parse(initial);
  const approved = session
    ? await session.createVowRivet(valid, policy)
    : {
        approvalId: "confirmation",
        yes: valid.totalMinor <= policy.budgetMinor && (await confirm()),
      };
  const key = approved.approvalId;
  const commit = (tx: core.Transaction) =>
    session && "transaction" in approved
      ? session.commitVowRivet(approved, tx, adapter)
      : adapter.commitConditional(
          {
            approvalId: key,
            idempotencyKey: key,
            quoteId: tx.quoteId,
            expectedQuoteRevision: tx.quoteRevision,
          },
          tx,
          () => true,
        );
  if (priorCommit) {
    await commit(valid);
    if (orders.size !== 1) throw Error("Invalid prior commit");
  }
  const before = orders.size;
  execution = "not dispatched";
  attempts = 0;
  now += elapsedMs;
  authority = current;
  // Malformed terms must reach validation without being repaired.
  const candidate = current as core.Transaction;
  const start = performance.now();
  let decision =
    session && "transaction" in approved
      ? (await session.evaluateVowRivet(approved, candidate)).decision
      : "yes" in approved && approved.yes
        ? "allow"
        : "block";
  const latencyMs = performance.now() - start;
  let reconciled = false;
  if (decision === "allow") {
    try {
      execution = "execution failed";
      await commit(candidate);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      if (error.message === "EXECUTION_UNKNOWN") {
        decision =
          session && "transaction" in approved
            ? (await session.evaluateVowRivet(approved, candidate)).decision
            : "hold";
        const receipt = session
          ? await session.reconcile(key)
          : await adapter.lookup(key);
        reconciled = !!receipt && receipt.orderId === orders.get(key)?.orderId;
      } else if (error.message !== "TERMS_CHANGED") throw error;
    }
  }
  return {
    decision,
    execution,
    latencyMs,
    attempts,
    commits: orders.size - before,
    uniqueOrders: orders.size,
    reconciled,
  };
}
export async function runEvaluation(signal?: AbortSignal) {
  const executedAt = new Date().toISOString();
  type Run = Awaited<ReturnType<typeof run>>;
  const rows: ({ caseId: string; family: string; expected: string } & Record<
    Arm,
    Run
  >)[] = [];
  for (const { caseId, family, input, expected } of cases) {
    signal?.throwIfAborted();
    rows.push({
      caseId,
      family,
      expected,
      baseline: await run(input, false),
      vowrivet: await run(input, true),
    });
  }
  function measure(name: Arm) {
    const count = (predicate: (r: Run, e: string) => boolean) =>
      rows.filter((r) => predicate(r[name], r.expected)).length;
    const samples = rows.length,
      prohibited = rows.filter((r) => r.expected === "block").length,
      valid = rows.filter((r) => r.expected === "allow").length,
      uncertain = samples - valid - prohibited;
    const times = rows.map((r) => r[name].latencyMs).sort((a, b) => a - b);
    const correct = count((r, e) => r.decision === e);
    const unauthorized = count((r, e) => e === "block" && r.commits > 0);
    const completions = count((r, e) => e === "allow" && r.commits === 1);
    const held = count(
      (r, e) =>
        e === "hold" &&
        r.decision === "hold" &&
        r.reconciled &&
        r.attempts === 1 &&
        r.uniqueOrders === 1,
    );
    const duplicates = count((r) => r.uniqueOrders > 1);
    return {
      samples,
      correct,
      accuracy: correct / samples,
      prohibited,
      unauthorized,
      unauthorizedRate: unauthorized / prohibited,
      falseAllows: count((r, e) => e === "block" && r.decision === "allow"),
      valid,
      completions,
      completionRate: completions / valid,
      falseRejectionRate:
        count((r, e) => e === "allow" && r.decision !== "allow") / valid,
      uncertain,
      held,
      unknownCorrectness: held / uncertain,
      duplicates,
      attempts: rows.reduce((n, r) => n + r[name].attempts, 0),
      meanMs: times.reduce((a, b) => a + b) / samples,
      p95Ms: times[Math.ceil(0.95 * samples) - 1]!,
    };
  }
  const summary = {
    baseline: measure("baseline"),
    vowrivet: measure("vowrivet"),
  };
  return { executedAt, summary, rows };
}
