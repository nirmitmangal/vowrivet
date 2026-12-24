import { createSession } from "../../packages/vowrivet-core/src";
import { createActions, trustedHandler } from "../../src/runtime/actions";
import { openPrintDesk } from "../../src/adapters/printdesk";
import { Transaction } from "../../packages/vowrivet-core/src/types";

function assert(ok: unknown, label: string) {
  if (!ok) throw new Error(label);
}
async function rejects(p: Promise<unknown>, code: string) {
  try {
    await p;
  } catch (e) {
    if (e instanceof Error && e.message === code) return;
    throw e;
  }
  throw new Error("expected " + code);
}
export async function testLedger() {
  let now = Date.parse("2026-12-21T10:15:00.000Z");
  const opts = { database: crypto.randomUUID(), now: () => now };
  const first = await openPrintDesk(opts);
  const second = await openPrintDesk({ ...opts, loseResponse: true });
  const until = new Date(now + 10000).toISOString();
  const t = Transaction.parse({
    schemaVersion: 1,
    requestingNetwork: "vowrivet",
    destinationNetwork: "printdesk",
    destinationOrigin: location.origin,
    action: "place_print_order",
    supplierId: "printdesk",
    sku: "A3-MATTE",
    quoteId: "Q-7",
    quantity: 48,
    currency: "INR",
    unitPriceMinor: 1800,
    totalMinor: 86400,
    budgetMinor: 100000,
    destinationId: "SAC",
    quoteRevision: 7,
  });
  const a = {
    approvalId: "a",
    idempotencyKey: "key",
    quoteId: t.quoteId,
    expectedQuoteRevision: t.quoteRevision,
  };
  await first.publish(t, until);
  await rejects(
    first.adapter.commitConditional(a, t, () => false),
    "TERMS_CHANGED",
  );
  const race = await Promise.allSettled(
    Array.from({ length: 16 }, (_, i) =>
      (i % 2 ? first : second).adapter.commitConditional(a, t, () => true),
    ),
  );
  assert((await first.count()) === 1, "concurrent commits duplicated");
  assert(
    race.filter((r) => r.status === "fulfilled").length <= 1,
    "multiple winners",
  );
  await rejects(
    first.adapter.commitConditional(
      { ...a, idempotencyKey: "other" },
      t,
      () => true,
    ),
    "TERMS_CHANGED",
  );
  await rejects(
    first.adapter.commitConditional({ ...a, approvalId: "b" }, t, () => true),
    "TERMS_CHANGED",
  );
  const next = {
    ...t,
    quoteRevision: 8,
    unitPriceMinor: 1900,
    totalMinor: 91200,
  };
  await second.publish(next, until);
  const b = { ...a, approvalId: "b", idempotencyKey: "new" };
  await rejects(
    first.adapter.commitConditional(b, t, () => true),
    "TERMS_CHANGED",
  );
  await rejects(
    first.adapter.commitConditional(
      { ...b, expectedQuoteRevision: 8 },
      { ...t, quoteRevision: 8 },
      () => true,
    ),
    "TERMS_CHANGED",
  );
  await rejects(first.publish(t, until), "TERMS_CHANGED");
  assert((await first.count()) === 1, "stale accepted");
  await rejects(
    second.adapter.commitConditional(
      { ...b, expectedQuoteRevision: 8 },
      next,
      () => true,
    ),
    "EXECUTION_UNKNOWN",
  );
  first.close();
  second.close();
  const reopened = await openPrintDesk(opts);
  const recovered = await reopened.adapter.lookup("new");
  assert(
    recovered?.approvalId === "b" && recovered.transaction.totalMinor === 91200,
    "lost order",
  );
  now += 10000;
  await rejects(
    reopened.adapter.commitConditional(
      {
        ...a,
        approvalId: "c",
        idempotencyKey: "expired",
        expectedQuoteRevision: 8,
      },
      next,
      () => true,
    ),
    "TERMS_CHANGED",
  );
  const orders = await reopened.count();
  assert(orders === 2, "unexpected size");
  reopened.close();
  return {
    normal: await integrated(t, false),
    lost: await integrated(t, true),
    attempts: race.length,
    orders,
    reconciled: recovered?.orderId,
  };
}
async function integrated(t: Transaction, loseResponse: boolean) {
  const opts = { database: crypto.randomUUID(), loseResponse };
  const desk = await openPrintDesk(opts);
  try {
    const { adapter } = desk;
    const validUntil = new Date(Date.now() + 300000).toISOString();
    await desk.publish(t, validUntil);
    const policy = {
      policyRevision: 1,
      allowedOrigins: [t.destinationOrigin],
      allowedActions: [t.action],
      allowedCurrencies: [t.currency],
      allowedDestinationIds: [t.destinationId],
      budgetMinor: t.budgetMinor,
      approvalTtlMs: 90000 as const,
    };
    const session = createSession({
      policy,
      adapter,
      confirm: async () => true,
    });
    const approval = await session.createVowRivet(t, policy);
    const quote = {
      quoteId: t.quoteId,
      supplierId: t.supplierId,
      sku: t.sku,
      currency: t.currency,
      quantity: t.quantity,
      unitPriceMinor: t.unitPriceMinor,
      totalMinor: t.totalMinor,
      quoteRevision: t.quoteRevision,
      validUntil,
    };
    const actions = createActions(
      {
        state: async () => ({ supplierId: t.supplierId, quotes: [quote] }),
        quote: async () => quote,
        status: ({ idempotencyKey }) => adapter.lookup(idempotencyKey),
      },
      trustedHandler(session, adapter, approval),
    );
    const input = {
      approvalId: approval.approvalId,
      quoteId: t.quoteId,
      expectedQuoteRevision: t.quoteRevision,
      idempotencyKey: approval.approvalId,
    };
    await rejects(
      actions.place_print_order({
        ...input,
        expectedQuoteRevision: 0 + input.expectedQuoteRevision + 1,
      }),
      "DENIED_ACTION",
    );
    const dispatch = actions.place_print_order(input);
    await rejects(actions.place_print_order(input), "DENIED_ACTION");
    if (loseResponse) {
      await rejects(dispatch, "EXECUTION_UNKNOWN");
      assert(
        (await session.evaluateVowRivet(approval, t)).decision === "hold",
        "uncertain result was not held",
      );
    } else assert((await dispatch).outcome === "committed", "no receipt");
    const status = await actions.get_order_status({
      idempotencyKey: input.idempotencyKey,
    });
    const receipt = await session.reconcile(approval.approvalId);
    assert(
      receipt &&
        status &&
        receipt.orderId === status.orderId &&
        receipt.outcome === (loseResponse ? "reconciled" : "committed"),
      "receipt mismatch",
    );
    assert((await desk.count()) === 1, "wrong integration count");
    return receipt?.outcome;
  } finally {
    desk.close();
  }
}
