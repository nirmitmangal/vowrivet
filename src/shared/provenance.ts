import { z } from "zod";
import { id, utc, Provenance } from "../../packages/vowrivet-core/src";
export const DATA_MODE = z.enum(["mock", "live", "replay"]);
export const ProvenanceMeta = z.strictObject({
  provenance: Provenance,
  capturedAt: utc,
  latencyMs: z.number().nonnegative(),
  requestId: id,
  toolId: id.nullable(),
});
export const Envelope = <T extends z.ZodType>(data: T) =>
  z.strictObject({ data, meta: ProvenanceMeta });
