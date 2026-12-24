import { it, expect, vi, afterEach } from "vitest";
import {
  configure,
  planRequest,
  planner,
  loadFixture,
} from "../../src/services/planner";
import { makeRecording } from "../../src/services/recorder";
import { publicInput } from "../../src/services/sanitizer";
afterEach(() => {
  configure("mock");
  vi.restoreAllMocks();
});
it("fails closed when credentials or recordings are missing", async () => {
  const request = vi.spyOn(globalThis, "fetch").mockRejectedValue(Error());
  expect(() => configure("live")).toThrow();
  configure("replay");
  await expect(planRequest("poster")).rejects.toThrow();
  expect(planner.getState().notice).toContain("No matching recording");
  expect(request).not.toHaveBeenCalled();
});
it("preserves verified replay time after read failure without exposing credentials", async () => {
  const f = await makeRecording("poster", publicInput("poster"), 20);
  await loadFixture(f);
  configure("live", "fake-test-value");
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 401 }),
  );
  const r = await planRequest("poster");
  expect(r.meta.provenance).toBe("recorded-replay");
  expect(r.meta.capturedAt).toBe(f.events[0].capturedAt);
  expect(JSON.stringify(planner.getState())).not.toContain("fake-test-value");
  await expect(planRequest("badge")).rejects.toThrow();
});
it("never turns failed inference into a fabricated proposal", async () => {
  configure("live", "fake-test-value");
  vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
  await expect(planRequest("poster")).rejects.toThrow();
  configure("mock");
  expect((await planRequest("poster")).meta.provenance).toBe("simulated-mock");
});
