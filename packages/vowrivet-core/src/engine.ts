import {
  Approval,
  ConfirmedRollback,
  Transaction,
  Policy,
  AuthorizationDecision,
  OrderRecord,
  Receipt,
  type TransactionAdapter,
  type VowRivetAPI,
} from "./types";
import { canonical, digest } from "./canonical";
export interface SessionOptions {
  policy: Policy;
  adapter: TransactionAdapter;
  confirm: (snapshot: Transaction) => Promise<boolean>;
  now?: () => number;
  inputProvenance?: "simulated-mock" | "live";
  scope?: {
    requestingNetwork: string;
    destinationNetwork: string;
    supplierId: string;
  };
}
type Entry = {
  approval: Approval;
  state:
    "active" | "expired" | "cancelled" | "consumed" | "writing" | "unknown";
  receipt?: Receipt;
};
const iso = (time: number) => new Date(time).toISOString();
function reject(code: string): never {
  throw new Error(code);
}
function parse<T>(
  schema: {
    safeParse(value: unknown): { success: true; data: T } | { success: false };
  },
  x: unknown,
): T {
  const result = schema.safeParse(x);
  if (!result.success) reject("INVALID_INPUT");
  return result.data;
}
export function createSession({
  policy,
  adapter,
  confirm,
  now = Date.now,
  inputProvenance = "simulated-mock",
  scope = {
    requestingNetwork: "vowrivet",
    destinationNetwork: "printdesk",
    supplierId: "printdesk",
  },
}: SessionOptions) {
  let active = parse(Policy, policy);
  const boundary = { ...scope };
  const registry = new Map<string, Entry>();
  // Capture the trusted methods once. Never dispatch through a caller's replacement.
  const read = adapter.readCurrent.bind(adapter),
    lookup = adapter.lookup.bind(adapter);
  const send = adapter.commitConditional.bind(adapter);
  function denied(t: Transaction) {
    if (!active.allowedOrigins.includes(t.destinationOrigin))
      return "UNAUTHORIZED_ORIGIN";
    if (
      t.requestingNetwork !== boundary.requestingNetwork ||
      t.destinationNetwork !== boundary.destinationNetwork ||
      t.supplierId !== boundary.supplierId ||
      !active.allowedActions.includes(t.action)
    )
      return "DENIED_ACTION";
    if (
      !active.allowedCurrencies.includes(t.currency) ||
      !active.allowedDestinationIds.includes(t.destinationId) ||
      t.budgetMinor > active.budgetMinor ||
      t.totalMinor > t.budgetMinor
    )
      return "POLICY_VIOLATION";
    return "";
  }
  function valid(entry: Entry, time: number) {
    const a = entry.approval;
    return (
      a.policyRevision === active.policyRevision &&
      time >= Date.parse(a.createdAt) &&
      time < Date.parse(a.expiresAt)
    );
  }
  async function current(id: string) {
    try {
      return Transaction.parse(await read(id));
    } catch {
      return reject("PROVIDER_FAILURE");
    }
  }
  async function createVowRivet(transaction: Transaction, policy: Policy) {
    const t = parse(Transaction, transaction),
      p = parse(Policy, policy);
    if (JSON.stringify(p) !== JSON.stringify(active)) reject("POLICY_CHANGED");
    const reason = denied(t);
    if (reason) reject(reason);
    if (canonical(await current(t.quoteId)) !== canonical(t))
      reject("TERMS_CHANGED");
    const hash = await digest(t);
    if (p.policyRevision !== active.policyRevision) reject("POLICY_CHANGED");
    if ((await confirm(t)) !== true) reject("APPROVAL_CANCELLED");
    if (p.policyRevision !== active.policyRevision) reject("POLICY_CHANGED");
    const time = now();
    const approval = Approval.parse({
      approvalId: crypto.randomUUID(),
      transaction: t,
      digest: hash,
      nonce: crypto.randomUUID(),
      createdAt: iso(time),
      expiresAt: iso(time + p.approvalTtlMs),
      policyRevision: p.policyRevision,
      singleUse: true,
      status: "active",
    });
    registry.set(approval.approvalId, { approval, state: "active" });
    return approval;
  }
  function issue(e: Entry) {
    if (e.state === "unknown" || e.state === "writing")
      return "EXECUTION_UNKNOWN";
    if (e.state === "consumed") return "APPROVAL_CONSUMED";
    if (e.state === "cancelled") return "APPROVAL_CANCELLED";
    if (e.approval.policyRevision !== active.policyRevision)
      return "POLICY_CHANGED";
    if (!valid(e, now())) e.state = "expired";
    return e.state === "expired" ? "APPROVAL_EXPIRED" : "";
  }
  async function evaluateVowRivet(
    approval: Approval,
    currentTransaction: Transaction,
  ): Promise<AuthorizationDecision> {
    const a = Approval.safeParse(approval).data;
    const entry = a && registry.get(a.approvalId);
    const result = (reason = "", diffs: AuthorizationDecision["diffs"] = []) =>
      AuthorizationDecision.parse({
        decision:
          reason === "EXECUTION_UNKNOWN" ? "hold" : reason ? "block" : "allow",
        allowed: !reason,
        reasons: reason ? [reason] : [],
        diffs,
        approvalId: a?.approvalId ?? "invalid",
        evaluatedAt: iso(now()),
      });
    if (!entry || JSON.stringify(a) !== JSON.stringify(entry.approval))
      return result("APPROVAL_UNTRUSTED");
    const error = issue(entry);
    if (error) return result(error);
    const proposed = Transaction.safeParse(currentTransaction).data;
    if (!proposed) return result("INVALID_INPUT");
    const approved = entry.approval.transaction;
    let fresh: Transaction;
    try {
      fresh = await current(approved.quoteId);
    } catch {
      return result("PROVIDER_FAILURE");
    }
    const late = issue(entry);
    if (late) return result(late);
    for (const candidate of [fresh, proposed]) {
      const diffs = (Object.keys(approved) as (keyof Transaction)[])
        .filter((field) => approved[field] !== candidate[field])
        .map((field) => ({
          field,
          approved: approved[field],
          current: candidate[field],
        }));
      if (diffs.length) {
        entry.state = "cancelled";
        return result(denied(candidate) || "TERMS_CHANGED", diffs);
      }
    }
    return result(denied(fresh));
  }
  function finish(e: Entry, response: unknown, outcome: Receipt["outcome"]) {
    const order = OrderRecord.parse(response),
      a = e.approval;
    if (
      order.status !== "committed" ||
      Date.parse(order.committedAt) < Date.parse(a.createdAt) ||
      Date.parse(order.committedAt) >= Date.parse(a.expiresAt) ||
      Date.parse(order.committedAt) > now() ||
      order.approvalId !== a.approvalId ||
      order.idempotencyKey !== a.approvalId ||
      canonical(order.transaction) !== canonical(a.transaction)
    )
      reject("EXECUTION_UNKNOWN");
    const receipt = Object.freeze(
      Receipt.parse({
        receiptId: crypto.randomUUID(),
        orderId: order.orderId,
        approvalId: a.approvalId,
        transactionDigest: a.digest,
        outcome,
        verifiedAt: iso(now()),
        inputProvenance,
      }),
    );
    e.receipt = receipt;
    e.state = "consumed";
    return receipt;
  }
  async function commitVowRivet(
    approval: Approval,
    currentTransaction: Transaction,
    provider: TransactionAdapter,
  ) {
    if (provider !== adapter) reject("APPROVAL_UNTRUSTED");
    const d = await evaluateVowRivet(approval, currentTransaction);
    if (!d.allowed) reject(d.reasons[0] ?? "DENIED_ACTION");
    const e = registry.get(d.approvalId);
    if (!e) reject("APPROVAL_UNTRUSTED");
    // No await between the final state check and reservation.
    const error = issue(e);
    if (error) reject(error);
    e.state = "writing";
    const { approvalId, transaction: t } = e.approval;
    try {
      const order = await send(
        {
          approvalId,
          idempotencyKey: approvalId,
          quoteId: t.quoteId,
          expectedQuoteRevision: t.quoteRevision,
        },
        t,
        () => e.state === "writing" && valid(e, now()),
      );
      return finish(e, order, "committed");
    } catch (error) {
      if (error instanceof ConfirmedRollback) {
        e.state = "cancelled";
        reject("TERMS_CHANGED");
      }
      e.state = "unknown";
      reject("EXECUTION_UNKNOWN");
    }
  }
  async function reconcile(approvalId: string) {
    const e = registry.get(approvalId);
    if (!e) reject("APPROVAL_UNTRUSTED");
    if (e.state !== "unknown") return e.receipt ?? null;
    try {
      const order = await lookup(approvalId);
      return e.receipt ?? (order ? finish(e, order, "reconciled") : null);
    } catch {
      return reject("EXECUTION_UNKNOWN");
    }
  }
  function cancel(id: string) {
    const e = registry.get(id);
    if (!e || e.state !== "active") return false;
    e.state = "cancelled";
    return true;
  }
  function updatePolicy(policy: Policy) {
    const p = parse(Policy, policy);
    if (p.policyRevision <= active.policyRevision) reject("POLICY_CHANGED");
    active = p;
  }
  return Object.freeze({
    createVowRivet,
    evaluateVowRivet,
    commitVowRivet,
    reconcile,
    cancel,
    updatePolicy,
  });
}
let installed: ReturnType<typeof createSession> | undefined;
export function configureDefaultSession(options: SessionOptions) {
  if (installed) reject("ALREADY_CONFIGURED");
  installed = createSession(options);
  return installed;
}
const session = () => installed ?? reject("APPROVAL_UNTRUSTED");
export const createVowRivet: VowRivetAPI["createVowRivet"] = async (t, p) =>
  session().createVowRivet(t, p);
export const evaluateVowRivet: VowRivetAPI["evaluateVowRivet"] = async (a, t) =>
  session().evaluateVowRivet(a, t);
export const commitVowRivet: VowRivetAPI["commitVowRivet"] = async (a, t, p) =>
  session().commitVowRivet(a, t, p);
