import { Budget } from "../runtime/budget";
import { infer, type Connection } from "./otari";
import {
  makeRecording,
  readRecording,
  type Fixture,
} from "../services/recorder";
import type { Sample } from "../services/sanitizer";
export type LiveConfig = Connection & {
  save?: (fixture: Fixture) => Promise<void>;
};
export function live(config: LiveConfig) {
  return async (s: Sample, signal?: AbortSignal) => {
    const connection = { ...config, budget: config.budget ?? new Budget() };
    const start = performance.now();
    const value = await infer(s, connection, signal);
    signal?.throwIfAborted();
    const fixture = await makeRecording(
      s,
      value,
      Math.round(performance.now() - start),
    );
    signal?.throwIfAborted();
    if (config.save)
      try {
        await config.save(fixture);
      } catch {
        throw Error("RECORDING_FAILURE");
      }
    return readRecording(s, fixture, true);
  };
}
