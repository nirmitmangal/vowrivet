import { z } from "zod";
export const id = z
  .string()
  .min(1)
  .max(256)
  .refine((x) => x === x.trim() && x.isWellFormed());
export const utc = z.iso
  .datetime({ offset: false })
  .refine((x) => Number.isFinite(Date.parse(x)) && !/\.\d{4}/.test(x));
export const amount = z.int().nonnegative(),
  positive = z.int().positive(),
  currency = z.string().regex(/^[A-Z]{3}$/);
export const origin = z.string().refine((x) => {
  try {
    const u = new URL(x);
    return (
      u.origin === x &&
      (u.protocol === "https:" ||
        (u.protocol === "http:" &&
          u.hostname === "localhost" &&
          ["8080","4180","4181"].includes(u.port)))
    );
  } catch {
    return false;
  }
});
export const Provenance = z.enum([
  "live",
  "recorded-replay",
  "simulated-mock",
  "derived-estimate",
]);
export const Decision = z.enum(["allow", "block", "hold"]);
export const terms = {
  supplierId: id,
  quoteId: id,
  sku: id,
  currency,
  quantity: positive,
  unitPriceMinor: amount,
  totalMinor: amount,
  quoteRevision: positive,
};
export function arithmetic(x: {
  quantity: number;
  unitPriceMinor: number;
  totalMinor: number;
}) {
  return x.quantity * x.unitPriceMinor === x.totalMinor;
}
export const Transaction = z
  .strictObject({
    ...terms,
    schemaVersion: z.literal(1),
    requestingNetwork: id,
    destinationNetwork: id,
    destinationOrigin: origin,
    action: id,
    budgetMinor: amount,
    destinationId: id,
  })
  .refine(arithmetic, "Incorrect total")
  .readonly();
export const Policy = z.strictObject({
  policyRevision: positive,
  allowedOrigins: z.array(origin).min(1),
  allowedActions: z.array(id).min(1),
  allowedCurrencies: z.array(currency).min(1),
  allowedDestinationIds: z.array(id).min(1),
  budgetMinor: amount,
  approvalTtlMs: z.literal(90000),
});
const hash = z.string().regex(/^[a-f0-9]{64}$/);
export const Approval = z
  .strictObject({
    approvalId: id,
    transaction: Transaction,
    digest: hash,
    nonce: id,
    createdAt: utc,
    expiresAt: utc,
    policyRevision: positive,
    singleUse: z.literal(true),
    status: z.enum(["active", "consumed", "cancelled", "expired"]),
  })
  .refine((x) => Date.parse(x.expiresAt) - Date.parse(x.createdAt) === 90000)
  .readonly();
const value = z.union([id, amount, z.null()]);
export const FieldDiff = z
  .strictObject({
    field: z.enum(Object.keys(Transaction.unwrap().shape)),
    approved: value,
    current: value,
  })
  .refine((x) => x.approved !== x.current);
export const AuthorizationDecision = z
  .strictObject({
    decision: Decision,
    allowed: z.boolean(),
    reasons: z.array(id),
    diffs: z.array(FieldDiff),
    approvalId: id,
    evaluatedAt: utc,
  })
  .refine(
    (x) =>
      x.allowed === (x.decision === "allow") &&
      (x.allowed ? !x.diffs.length && !x.reasons.length : x.reasons.length > 0),
  );
export const OrderStatus = z.enum(["committed", "cancelled"]);
export const OrderRecord = z.strictObject({
  orderId: id,
  idempotencyKey: id,
  approvalId: id,
  transaction: Transaction,
  committedAt: utc,
  status: OrderStatus,
});
export const Receipt = z.strictObject({
  receiptId: id,
  orderId: id,
  approvalId: id,
  transactionDigest: hash,
  outcome: z.enum(["committed", "reconciled"]),
  verifiedAt: utc,
  inputProvenance: Provenance,
});
export const place = z.strictObject({
  approvalId: id,
  quoteId: id,
  expectedQuoteRevision: positive,
  idempotencyKey: id,
});
export type Transaction = z.infer<typeof Transaction>;
export type Policy = z.infer<typeof Policy>;
export type Approval = z.infer<typeof Approval>;
export type AuthorizationDecision = z.infer<typeof AuthorizationDecision>;
export type Receipt = z.infer<typeof Receipt>;
export const TransactionAdapter = z.strictObject({
  readCurrent: z.function({ input: [id], output: z.promise(Transaction) }),
  commitConditional: z.function({
    input: [place, Transaction, z.function({ input: [], output: z.boolean() })],
    output: z.promise(OrderRecord),
  }),
  lookup: z.function({
    input: [id],
    output: z.promise(OrderRecord.nullable()),
  }),
});
export type TransactionAdapter = z.infer<typeof TransactionAdapter>;
export interface VowRivetAPI {
  createVowRivet(transaction: Transaction, policy: Policy): Promise<Approval>;
  evaluateVowRivet(
    approval: Approval,
    currentTransaction: Transaction,
  ): Promise<AuthorizationDecision>;
  commitVowRivet(
    approval: Approval,
    currentTransaction: Transaction,
    adapter: TransactionAdapter,
  ): Promise<Receipt>;
}

export class ConfirmedRollback extends Error {
  constructor() {
    super("TERMS_CHANGED");
  }
}
