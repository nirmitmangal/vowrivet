import { it, expect, vi } from "vitest";
import {
  createSession,
  Transaction,
  Policy,
  TransactionAdapter,
} from "../../packages/vowrivet-core/src";
const tx: Transaction = {
  schemaVersion: 1,
  requestingNetwork: "vowrivet",
  destinationNetwork: "printdesk",
  destinationOrigin: "https://print.example.org",
  supplierId: "printdesk",
  action: "place_print_order",
  quoteId: "Q-7",
  sku: "A3",
  currency: "INR",
  quantity: 48,
  unitPriceMinor: 1800,
  totalMinor: 86400,
  budgetMinor: 100000,
  destinationId: "SAC",
  quoteRevision: 7,
};
const policy: Policy = {
  policyRevision: 1,
  allowedOrigins: [tx.destinationOrigin],
  allowedActions: [tx.action],
  allowedCurrencies: ["INR"],
  allowedDestinationIds: ["SAC"],
  budgetMinor: 100000,
  approvalTtlMs: 90000,
};
function fixture(lost = false, consent = true) {
  let now = 0,
    current = tx;
  let order: Awaited<ReturnType<TransactionAdapter["lookup"]>> = null;
  const write = vi.fn<TransactionAdapter["commitConditional"]>(
    async ({ approvalId, idempotencyKey }, transaction) => {
      order = {
        approvalId,
        idempotencyKey,
        transaction,
        orderId: "1",
        committedAt: new Date(now).toISOString(),
        status: "committed",
      };
      if (lost) throw Error("private provider data");
      return order;
    },
  );
  const adapter: TransactionAdapter = {
    readCurrent: async () => current,
    commitConditional: write,
    lookup: async () => order,
  };
  const confirm = vi.fn(async () => consent);
  const engine = createSession({ policy, adapter, now: () => now, confirm });
  return {
    engine,
    adapter,
    confirm,
    write,
    advance: (t: number) => {
      now += t;
    },
    change: (x: Transaction) => {
      current = x;
    },
    create: () => engine.createVowRivet(tx, policy),
  };
}
it("requires consent and trusted terms", async () => {
  const f = fixture(false, false);
  await expect(f.create()).rejects.toThrow();
  for (const patch of [
    { action: "delete" },
    { destinationOrigin: "https://evil.example.org" },
    { destinationNetwork: "fake" },
    { requestingNetwork: "fake" },
    { quantity: 2 ** 53 },
    { totalMinor: 1 },
    { unitPriceMinor: 2 ** 52, totalMinor: 2 ** 52 * 48 },
  ])
    await expect(
      f.engine.createVowRivet({ ...tx, ...patch }, policy),
    ).rejects.toThrow();
  expect(f.confirm).toHaveBeenCalledTimes(1);
});
it.each([
  { sku: "B" },
  { currency: "USD" },
  { supplierId: "other" },
  { destinationId: "home" },
  { quoteRevision: 8 },
  { quantity: 49, totalMinor: 88200 },
  { unitPriceMinor: 1900, totalMinor: 91200 },
  { budgetMinor: 120000 },
  { quoteId: "Q-9" },
  { destinationNetwork: "attack" },
  { destinationOrigin: "https://evil.example.org" },
])("checks caller and supplier independently %j", async (patch) => {
  const f = fixture(),
    a = await f.create();
  const changed = { ...tx, ...patch };
  const g = fixture(),
    b = await g.create();
  expect((await f.engine.evaluateVowRivet(a, changed)).decision).toBe("block");
  g.change(changed);
  const d = await g.engine.evaluateVowRivet(b, tx);
  expect(d.decision).toBe("block");
  expect(d.diffs.length).toBeGreaterThan(0);
  await expect(g.engine.commitVowRivet(b, tx, g.adapter)).rejects.toThrow();
  expect(g.write).not.toHaveBeenCalled();
});
it("rejects cross-session, mutated, stale, revoked and expired approvals", async () => {
  const f = fixture(),
    a = await f.create(),
    g = fixture();
  expect(Object.isFrozen(a.transaction)).toBe(true);
  expect((await g.engine.evaluateVowRivet(a, tx)).decision).toBe("block");
  expect(
    (await f.engine.evaluateVowRivet({ ...a, nonce: "fake" }, tx)).decision,
  ).toBe("block");
  await expect(f.engine.commitVowRivet(a, tx, g.adapter)).rejects.toThrow();
  f.engine.cancel(a.approvalId);
  expect((await f.engine.evaluateVowRivet(a, tx)).decision).toBe("block");
  const b = await f.create();
  f.advance(90000);
  expect((await f.engine.evaluateVowRivet(b, tx)).decision).toBe("block");
  const c = await f.create();
  f.engine.updatePolicy({ ...policy, policyRevision: 2 });
  expect((await f.engine.evaluateVowRivet(c, tx)).decision).toBe("block");
});
it("reserves synchronously after revalidation", async () => {
  const f = fixture(),
    a = await f.create();
  const results = await Promise.allSettled(
    Array.from({ length: 10 }, () => f.engine.commitVowRivet(a, tx, f.adapter)),
  );
  expect(results.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  expect(f.write).toHaveBeenCalledTimes(1);
  expect((await f.engine.evaluateVowRivet(a, tx)).decision).toBe("block");
});
it("holds lost writes and reconciles without a second dispatch", async () => {
  const f = fixture(true),
    a = await f.create();
  await expect(f.engine.commitVowRivet(a, tx, f.adapter)).rejects.toThrow(
    "EXECUTION_UNKNOWN",
  );
  expect((await f.engine.evaluateVowRivet(a, tx)).decision).toBe("hold");
  await expect(f.engine.commitVowRivet(a, tx, f.adapter)).rejects.toThrow();
  const r = await f.engine.reconcile(a.approvalId);
  expect(r?.outcome).toBe("reconciled");
  expect(r).not.toHaveProperty("transaction");
  expect(await f.engine.reconcile(a.approvalId)).toEqual(r);
  expect(f.write).toHaveBeenCalledTimes(1);
});
it("treats unbranded post-dispatch errors as ambiguous", async () => {
  const f = fixture(),
    a = await f.create();
  f.write.mockRejectedValueOnce(Error("TERMS_CHANGED"));
  await expect(f.engine.commitVowRivet(a, tx, f.adapter)).rejects.toThrow(
    "EXECUTION_UNKNOWN",
  );
});
it("does not issue a receipt for an out-of-window write", async () => {
  const f = fixture(),
    a = await f.create();
  f.write.mockImplementationOnce(async (p, transaction) => ({
    orderId: "o",
    approvalId: p.approvalId,
    idempotencyKey: p.idempotencyKey,
    transaction,
    committedAt: a.expiresAt,
    status: "committed",
  }));
  await expect(f.engine.commitVowRivet(a, tx, f.adapter)).rejects.toThrow(
    "EXECUTION_UNKNOWN",
  );
});
it("passes the atomic guard through schema validation", async () => {
  const f = fixture();
  const adapter = TransactionAdapter.parse(f.adapter);
  let passed = false;
  f.write.mockImplementationOnce(async (_p, _t, guard) => {
    clock = 90000;
    passed = !guard();
    throw Error("unconfirmed");
  });
  const session = createSession({
    policy,
    adapter,
    now: () => clock,
    confirm: async () => true,
  });
  let clock = 0;
  const approval = await session.createVowRivet(tx, policy);
  await session.commitVowRivet(approval, tx, adapter).catch(() => {});
  expect(passed).toBe(true);
});
