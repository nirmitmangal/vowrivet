import { test } from "node:test";
import assert from "node:assert/strict";
import { reserve } from "./reservation.mjs";

test("duration change requires a second approval before one commit", async () => {
  const seen = [];
  const result = await reserve(async (snapshot) => {
    seen.push([snapshot.sku, snapshot.quantity]);
    return true;
  });
  assert.deepEqual(seen, [
    ["DOB8-120MIN", 1],
    ["DOB8-180MIN", 1],
  ]);
  assert.equal(result.block.decision, "block");
  assert(result.block.diffs.some((d) => d.field === "sku"));
  assert.equal(result.beforeReapproval, 0);
  assert.equal(result.receipt.outcome, "committed");
  assert.equal(result.reservations, 1);
});
test("declining revised terms cancels the reservation", async () => {
  await assert.rejects(
    reserve(async (t) => t.sku === "DOB8-120MIN"),
    /APPROVAL_CANCELLED/,
  );
});
