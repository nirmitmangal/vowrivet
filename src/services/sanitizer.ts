import { z } from "zod";
import fixtures from "../../fixtures/mock/scenarios.json";
import { actions } from "../shared/schemas";
export const Sample = z.enum(["poster", "badge"]);
export type Sample = z.infer<typeof Sample>;
export const Proposal = actions.get_print_quote;
export type Proposal = z.infer<typeof Proposal>;
export function publicInput(s: Sample) {
  const { sku, quantity, destinationId } = fixtures[Sample.parse(s)];
  const expected =
    s === "poster"
      ? ["SCN_PRICE_DRIFT", "A3-MATTE", 48, "SAC"]
      : ["SCN_UNKNOWN_OUTCOME", "BADGE-54", 24, "VOL"];
  if (
    [fixtures[s].requestId, sku, quantity, destinationId].some(
      (v, i) => v !== expected[i],
    )
  )
    throw Error("INVALID_PROPOSAL");
  return Proposal.parse({ sku, quantity, destinationId });
}
export function validateProposal(s: Sample, input: unknown) {
  const v = Proposal.safeParse(input);
  if (!v.success || JSON.stringify(v.data) !== JSON.stringify(publicInput(s)))
    throw Error("INVALID_PROPOSAL");
  return v.data;
}
// Never retain provider fields, headers, free text or reasoning.
const response = z.object({
  choices: z.tuple([
    z.object({
      message: z.object({
        content: z.string().max(512),
        tool_calls: z.never().optional(),
      }),
    }),
  ]),
});
export function sanitizedProposal(s: Sample, input: unknown) {
  try {
    return validateProposal(
      s,
      JSON.parse(response.parse(input).choices[0].message.content),
    );
  } catch {
    throw Error("INVALID_PROPOSAL");
  }
}
