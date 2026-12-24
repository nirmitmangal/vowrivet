import { expect, it } from "vitest";
import {
  actions,
  AuthorizationDecision,
  ProcurementRequest,
  Policy,
} from "../../src/shared/schemas";
import seed from "../../fixtures/mock/seed.json";
it("rejects action injection", () => {
  expect(
    actions.place_print_order.safeParse({
      approvalId: "a",
      quoteId: "q",
      expectedQuoteRevision: 7,
      idempotencyKey: "k",
      approved: true,
    }).success,
  ).toBe(false);
  expect(
    ProcurementRequest.safeParse({ ...seed, rawInput: "x".repeat(1001) })
      .success,
  ).toBe(false);
});
it("rejects ambiguous authorization", () => {
  expect(
    AuthorizationDecision.safeParse({
      decision: "hold",
      allowed: true,
      reasons: ["unknown"],
      diffs: [],
      approvalId: "a",
      evaluatedAt: "2027-01-01T00:00:00Z",
    }).success,
  ).toBe(false);
  expect(
    Policy.safeParse({
      policyRevision: 1,
      allowedOrigins: ["http://example.org"],
      allowedActions: ["print"],
      allowedCurrencies: ["INR"],
      allowedDestinationIds: ["SAC"],
      budgetMinor: 100000,
      approvalTtlMs: 90000,
    }).success,
  ).toBe(false);
});
