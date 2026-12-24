import { z } from "zod";
import fixtures from "../../fixtures/mock/scenarios.json";
import { Recording, TraceEvent, Envelope } from "../shared/schemas";
import {
  Proposal,
  publicInput,
  validateProposal,
  type Sample,
} from "./sanitizer";
export const model = "alibaba/qwen3.8-flash";
export const promptVersion = "procurement.v1";
// Version of this local proposal network contract, not a claimed upstream revision.
export const networkRevision = "vowrivet-printdesk.proposal.v1";
export const Result = Envelope(Proposal);
export type Result = z.infer<typeof Result>;
export async function recordingKey(s: Sample) {
  const input = publicInput(s);
  const bytes = new TextEncoder().encode(
    JSON.stringify([
      fixtures[s].requestId,
      input,
      promptVersion,
      model,
      networkRevision,
    ]),
  );
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
function schema(s: Sample, key: string) {
  return Recording.extend({
    events: z.tuple([
      TraceEvent.extend({
        provenance: z.literal("live"),
        event: z.literal("agent.delta"),
        sequence: z.literal(1),
        toolId: z.null(),
        requestId: z.literal(fixtures[s].requestId),
        latencyMs: z.int().nonnegative(),
        data: z.strictObject({
          key: z.literal(key),
          model: z.literal(model),
          promptVersion: z.literal(promptVersion),
          networkRevision: z.literal(networkRevision),
          proposal: Proposal,
        }),
      }),
    ]),
  });
}
export async function makeRecording(
  s: Sample,
  input: unknown,
  latencyMs: number,
) {
  const proposal = validateProposal(s, input);
  const key = await recordingKey(s);
  return schema(s, key).parse({
    schemaVersion: 1,
    events: [
      {
        provenance: "live",
        event: "agent.delta",
        sequence: 1,
        toolId: null,
        requestId: fixtures[s].requestId,
        latencyMs,
        capturedAt: new Date().toISOString(),
        data: { key, model, promptVersion, networkRevision, proposal },
      },
    ],
  });
}
export type Fixture = Awaited<ReturnType<typeof makeRecording>>;
export async function readRecording(
  s: Sample,
  value: unknown,
  live = false,
): Promise<Result> {
  if (value == null) throw Error("RECORDING_UNAVAILABLE");
  try {
    const { data, capturedAt, latencyMs, requestId } = schema(
      s,
      await recordingKey(s),
    ).parse(value).events[0];
    return Result.parse({
      data: validateProposal(s, data.proposal),
      meta: {
        capturedAt,
        latencyMs,
        requestId,
        toolId: null,
        provenance: live ? "live" : "recorded-replay",
      },
    });
  } catch {
    throw Error("RECORDING_INVALID");
  }
}
