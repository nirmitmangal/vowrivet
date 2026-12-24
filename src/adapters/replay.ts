import { readRecording, recordingKey } from "../services/recorder";
import type { Sample } from "../services/sanitizer";
export type Loader = (key: string) => Promise<unknown>;
export function replay(load: Loader) {
  return async (s: Sample, signal?: AbortSignal) => {
    signal?.throwIfAborted();
    const key = await recordingKey(s);
    const value = await load(key).catch(() => null);
    signal?.throwIfAborted();
    return readRecording(s, value);
  };
}
