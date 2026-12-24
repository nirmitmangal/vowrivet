import { DATA_MODE } from "../shared/provenance";
import { Result } from "../services/recorder";
import { publicInput, type Sample } from "../services/sanitizer";
import fixtures from "../../fixtures/mock/scenarios.json";
import { live, type LiveConfig } from "./live";
import { replay, type Loader } from "./replay";
export interface ProposalAdapter {
  propose: (s: Sample, signal?: AbortSignal) => Promise<Result>;
}
type Config =
  | { mode: "mock" }
  | ({ mode: "live" } & LiveConfig)
  | { mode: "replay"; load: Loader };
export function dataAdapter(config: Config): ProposalAdapter {
  DATA_MODE.parse(config.mode);
  if (config.mode === "live") return { propose: live(config) };
  if (config.mode === "replay") return { propose: replay(config.load) };
  return {
    async propose(s, signal) {
      signal?.throwIfAborted();
      return Result.parse({
        data: publicInput(s),
        meta: {
          provenance: "simulated-mock",
          latencyMs: 0,
          requestId: fixtures[s].requestId,
          toolId: null,
          capturedAt: fixtures.epoch,
        },
      });
    },
  };
}
