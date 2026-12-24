import { it, expect, vi } from "vitest";
import { sanitizedProposal } from "../../src/services/sanitizer";
import {
  recordingKey,
  makeRecording,
  readRecording,
} from "../../src/services/recorder";
import { dataAdapter } from "../../src/adapters";
const proposal = { sku: "A3-MATTE", quantity: 48, destinationId: "SAC" };
it("strips provider internals and rejects untrusted terms", () => {
  const value = sanitizedProposal("poster", {
    email: "a@example.org",
    choices: [
      { message: { content: JSON.stringify(proposal), reasoning: "private" } },
    ],
  });
  expect(value).toEqual(proposal);
  for (const injected of [
    { cookie: "private" },
    { quantity: 47 },
    { approvalId: "x" },
  ]) {
    expect(() =>
      sanitizedProposal("poster", {
        choices: [
          {
            message: { content: JSON.stringify({ ...proposal, ...injected }) },
          },
        ],
      }),
    ).toThrow("INVALID_PROPOSAL");
  }
});
it("deterministic keys, strict capture and original replay time", async () => {
  const k = await recordingKey("poster");
  expect(k).toBe(await recordingKey("poster"));
  expect(k).not.toBe(await recordingKey("badge"));
  const record = await makeRecording("poster", proposal, 30);
  expect((await readRecording("poster", record)).meta.capturedAt).toBe(
    record.events[0]?.capturedAt,
  );
  await expect(
    readRecording("poster", { ...record, cookies: "private" }),
  ).rejects.toThrow();
  await expect(readRecording("badge", record)).rejects.toThrow();
});
it("has no external fallback and rejects alternate origins", async () => {
  const fetchSpy = vi
    .spyOn(globalThis, "fetch")
    .mockRejectedValue(new Error("blocked"));
  try {
    await expect(
      dataAdapter({ mode: "replay", load: async () => null }).propose("poster"),
    ).rejects.toThrow("RECORDING_UNAVAILABLE");
    expect(
      (await dataAdapter({ mode: "mock" }).propose("badge")).meta.provenance,
    ).toBe("simulated-mock");
    await expect(
      dataAdapter({
        mode: "live",
        base: "http://localhost",
        key: "unused",
        model: "unknown",
      }).propose("poster"),
    ).rejects.toThrow();
    expect(fetchSpy).not.toHaveBeenCalled();
  } finally {
    fetchSpy.mockRestore();
  }
});
