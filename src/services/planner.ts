import type { Budget } from "../runtime/budget";
import { create } from "zustand";
import { dataAdapter } from "../adapters";
import { model, readRecording, recordingKey, type Result } from "./recorder";
import type { Sample } from "./sanitizer";
export type Mode = "mock" | "live" | "replay";
export const hosts = [
  "https://api.otari.ai/api/v1",
  "https://eu.api.otari.ai/api/v1",
];
export const planner = create<{
  mode: Mode;
  notice: string;
  base: string;
  effective: string;
}>(() => ({ mode: "mock", notice: "", base: hosts[0]!, effective: "MOCK" }));
let secret = "",
  generation = 0;
const recordings = new Map<string, unknown>();
export async function loadFixture(input: unknown) {
  const atStart = generation;
  const copy = structuredClone(input);
  for (const s of ["poster", "badge"] as const) {
    try {
      await readRecording(s, copy);
      const id = await recordingKey(s);
      if (generation !== atStart) throw Error("CANCELLED");
      recordings.set(id, copy);
      return;
    } catch {
      continue;
    }
  }
  throw Error("RECORDING_INVALID");
}
export function configure(mode: Mode, key = "", base = hosts[0]!) {
  if (
    !hosts.includes(base) ||
    (mode === "live" && (!key.trim() || /[\r\n]/.test(key)))
  )
    throw Error("PROVIDER_CONFIGURATION");
  secret = mode === "live" ? key.trim() : "";
  generation++;
  if (mode === "mock") recordings.clear();
  planner.setState({
    mode,
    base,
    notice:
      mode === "live"
        ? "Otari ready for a request. Connection unverified."
        : "",
    effective: mode === "live" ? "OTARI" : mode.toUpperCase(),
  });
}
export async function planRequest(
  s: Sample,
  signal?: AbortSignal,
  budget?: Budget,
): Promise<Result> {
  const { mode, base } = planner.getState();
  const run = ++generation;
  function check() {
    signal?.throwIfAborted();
    if (run !== generation) throw Error("ABORTED");
  }
  check();
  if (mode === "mock") return dataAdapter({ mode }).propose(s, signal);
  let reason = "";
  if (mode === "live") {
    try {
      const result = await dataAdapter({
        mode,
        base,
        key: secret,
        budget,
        model,
      }).propose(s, signal);
      check();
      planner.setState({
        notice:
          "LIVE · Otari proposed the request. Supplier data remains synthetic.",
        effective: "LIVE",
      });
      return result;
    } catch (e) {
      check();
      reason =
        (e instanceof Error && e.message === "INVALID_CREDENTIALS"
          ? "Otari rejected the key."
          : e instanceof Error && e.message === "RATE_LIMITED"
            ? "Otari rate limit reached."
            : "Live proposal unavailable or invalid.") + " ";
    }
  }
  try {
    const result = await dataAdapter({
      mode: "replay",
      load: async (k) => recordings.get(k),
    }).propose(s, signal);
    check();
    planner.setState({
      notice: reason + "REPLAY · Captured " + result.meta.capturedAt,
      effective: "REPLAY",
    });
    return result;
  } catch {
    check();
    planner.setState({
      notice:
        reason +
        "No matching recording. Load a sanitized fixture or choose the free demonstration.",
      effective: "OFFLINE",
    });
    throw Error("RECORDING_UNAVAILABLE");
  }
}
