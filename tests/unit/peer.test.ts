import { expect, it } from "vitest";
import { reads } from "../../src/runtime/peer";
it("exposes only the two public synthetic reads", async () => {
  expect(Object.keys(reads)).toEqual(["get_supplier_state", "get_print_quote"]);
  const state = await reads.get_supplier_state({ supplierId: "printdesk" });
  expect(state.quotes.map((q) => q.totalMinor)).toEqual([86400, 33600]);
  const proposal = { sku: "BADGE-54", quantity: 24, destinationId: "VOL" };
  await expect(reads.get_print_quote(proposal)).resolves.toMatchObject({
    totalMinor: 33600,
  });
  await expect(
    reads.get_print_quote({ ...proposal, approvalId: "x" }),
  ).rejects.toThrow();
  await expect(
    reads.get_print_quote({ ...proposal, quantity: 25 }),
  ).rejects.toThrow();
  await expect(
    reads.get_supplier_state({ supplierId: "other" }),
  ).rejects.toThrow();
});
