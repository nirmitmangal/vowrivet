import { afterEach, it, expect, vi } from "vitest";
import { examples, useWorkflow } from "../../src/state/workflow-store";
import { getQuote } from "../../src/adapters/mock";
import { termsFor } from "../../src/services/workflow";
import { publicInput } from "../../src/services/sanitizer";
vi.mock("../../src/services/planner", () => ({
  planRequest: vi.fn(async () => new Promise(() => {})),
}));
const state = useWorkflow.getState;
afterEach(() => state().reset());
it("uses one logical ledger key even when the display revision changes", () => {
  const terms = ["initial", "changed", "alternative"].map((version) =>
    termsFor(
      "poster",
      getQuote(
        "poster",
        version === "initial"
          ? undefined
          : (version as "changed" | "alternative"),
      ),
      publicInput("poster"),
      "https://print.example",
    ),
  );
  expect(new Set(terms.map((t) => t.quoteId)).size).toBe(1);
  expect(terms.map((t) => t.totalMinor)).toEqual([86400, 110400, 91200]);
  expect(terms.map((t) => t.quoteRevision)).toEqual([7, 8, 9]);
});
it("rejects injected model changes before any order can be submitted", () => {
  expect(() =>
    termsFor(
      "poster",
      getQuote("poster"),
      { ...publicInput("poster"), quantity: 49 },
      "https://print.example",
    ),
  ).toThrow();
});
it("prevents programmatic approval and stale planner completion", async () => {
  state().submit();
  expect(state().phase).toBe("loading");
  state().cancel();
  state().approve();
  expect(state().approved).toBeNull();
  expect(state().input).toBe(examples.poster);
  expect(state().phase).toBe("draft");
  expect(state().events).toHaveLength(0);
  expect(state().orderCount).toBe(0);
});
it("retains unsupported input and never logs it", () => {
  state().setInput("not a demonstration");
  state().submit();
  expect(state().input).toBe("not a demonstration");
  expect(state().events).toHaveLength(0);
});
