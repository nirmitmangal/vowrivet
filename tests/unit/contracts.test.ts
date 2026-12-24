import { it, expect } from "vitest";
import { SupplierQuote, Approval, Transaction } from "../../src/shared/schemas";
import { digest } from "../../packages/vowrivet-core/src/canonical";
const q = {
  quoteId: "q",
  supplierId: "s",
  sku: "A3",
  quantity: 48,
  currency: "INR",
  unitPriceMinor: 1800,
  totalMinor: 86400,
  quoteRevision: 7,
  validUntil: "2027-01-01T00:00:00Z",
};
const { validUntil, ...fields } = q;
const tx = {
  ...fields,
  schemaVersion: 1,
  requestingNetwork: "vowrivet",
  destinationNetwork: "printdesk",
  destinationOrigin: "https://example.org",
  action: "place_print_order",
  budgetMinor: 100000,
  destinationId: "SAC",
};
it("checks paise and time", () => {
  expect(SupplierQuote.parse(q)).toEqual(q);
  for (const p of [
    { quantity: 0 },
    { totalMinor: 864 },
    { quantity: 2 ** 53 },
    { unitPriceMinor: 1.5 },
    { validUntil: "today" },
    { currency: "inr" },
  ])
    expect(SupplierQuote.safeParse({ ...q, ...p }).success).toBe(false);
});
it("rejects extra terms and paths", () => {
  for (const p of [
    { extra: true },
    { destinationOrigin: "https://example.org/path" },
  ])
    expect(Transaction.safeParse({ ...tx, ...p }).success).toBe(false);
});
it("hashes canonical bytes independent of key order", async () => {
  const d = await digest(tx);
  expect(await digest(Object.fromEntries(Object.entries(tx).reverse()))).toBe(
    d,
  );
  expect(await digest({ ...tx, quoteRevision: 8 })).not.toBe(d);
  const a = {
    approvalId: "a",
    transaction: tx,
    digest: d,
    nonce: "n",
    createdAt: validUntil,
    expiresAt: "2027-01-01T00:01:30Z",
    singleUse: true,
    status: "active",
    policyRevision: 1,
  };
  expect(Approval.parse(a)).toEqual(a);
  expect(Approval.safeParse({ ...a, expiresAt: validUntil }).success).toBe(
    false,
  );
});
