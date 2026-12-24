import { z } from "zod";
import { getQuote, type Scenario } from "../adapters/mock";
import { actions, SupplierQuote, SupplierState } from "../shared/schemas";
import { validateProposal } from "../services/sanitizer";

function quote(sample: Scenario) {
  const q = getQuote(sample);
  return SupplierQuote.parse({
    quoteId: q.id,
    supplierId: "printdesk",
    sku: q.sku,
    quantity: q.quantity,
    currency: "INR",
    unitPriceMinor: q.unit,
    totalMinor: q.total,
    quoteRevision: q.revision,
    validUntil: new Date(Date.now() + 90000).toISOString(),
  });
}
// Public synthetic catalogue only. Session-specific revisions never cross the bridge.
export const reads = {
  async get_supplier_state(value: unknown) {
    if (actions.get_supplier_state.parse(value).supplierId !== "printdesk")
      throw Error("INVALID_INPUT");
    return SupplierState.parse({
      supplierId: "printdesk",
      quotes: [quote("poster"), quote("badge")],
    });
  },
  async get_print_quote(value: unknown) {
    const input = actions.get_print_quote.parse(value);
    const sample = input.sku === "BADGE-54" ? "badge" : "poster";
    validateProposal(sample, input);
    return quote(sample);
  },
};
export function registerActions(registry: {
  register: (definition: Record<string, unknown>) => void;
}) {
  for (const name of Object.keys(reads) as (keyof typeof reads)[]) {
    registry.register({
      name,
      description:
        "Read synthetic PrintDesk catalog terms only. No execution authority.",
      effect: "read",
      availability: "bridge",
      callerOrigins: [location.origin],
      inputSchema: z.toJSONSchema(actions[name], { target: "draft-7" }),
      async execute(value: unknown) {
        try {
          return await reads[name](value);
        } catch {
          return { ok: false, reason: "INVALID_INPUT" };
        }
      },
    });
  }
}
