import { it, expect, vi } from "vitest";
import { Budget, Retryable, peerUrl } from "../../src/runtime/budget";
import { createActions } from "../../src/runtime/actions";
it("rejects private, credentialed and unexpected peers", () => {
  for (const x of [
    "http://127.0.0.1",
    "https://169.254.169.254",
    "https://[::1]",
    "https://localhost",
    "https://u:p@print.example",
    "https://print.example.other",
  ])
    expect(() => peerUrl(x, "https://print.example")).toThrow();
  expect(
    peerUrl("https://print.example/peer/", "https://print.example").origin,
  ).toBe("https://print.example");
});
it("bounds nested composition and calls", async () => {
  const b = new Budget();
  expect(() => b.agent(4)).toThrow();
  for (let i = 0; i < 8; i++) b.agent(1);
  expect(() => b.agent(1)).toThrow();
  for (let i = 0; i < 4; i++) await b.model(async () => 1);
  await expect(b.model(async () => 1)).rejects.toThrow();
});
it("stops aborted operations, limits concurrency and respects long retry-after", async () => {
  const b = new Budget(),
    controller = new AbortController();
  const hang = () => new Promise<never>(() => {});
  const pending = [
    b.read(hang, controller.signal),
    b.read(hang, controller.signal),
  ];
  await expect(b.read(hang)).rejects.toThrow();
  controller.abort();
  expect(
    (await Promise.allSettled(pending)).every((x) => x.status === "rejected"),
  ).toBe(true);
  const op = vi.fn(async () => {
    throw new Retryable("600");
  });
  await expect(b.model(op)).rejects.toThrow();
  expect(op).toHaveBeenCalledTimes(1);
});
it("rejects model-supplied authority and malformed tool calls", async () => {
  const read = vi.fn();
  const a = createActions({ state: read, quote: read, status: read });
  await expect(
    a.get_supplier_state({ supplierId: "x", origin: "https://evil.example" }),
  ).rejects.toThrow();
  await expect(
    a.place_print_order({
      approvalId: "a",
      quoteId: "q",
      expectedQuoteRevision: 1,
      idempotencyKey: "a",
    }),
  ).rejects.toThrow();
  expect(read).not.toHaveBeenCalled();
});
