import { z } from "zod";
import {
  id,
  positive,
  amount,
  currency,
  terms,
  arithmetic,
  utc,
  place,
  Decision,
  Provenance,
} from "../../packages/vowrivet-core/src";
import { ProvenanceMeta } from "./provenance";
import { EventName } from "./events";
import { ErrorCode } from "./errors";
import { limits } from "../runtime/limits";
export * from "../../packages/vowrivet-core/src";
export * from "./provenance";
export const ExecutionStatus = z.enum([
  "draft",
  "quoted",
  "awaiting-approval",
  "approved",
  "blocked",
  "committing",
  "committed",
  "unknown",
  "cancelled",
  "failed",
]);
export const ProcurementRequest = z.strictObject({
  requestId: id,
  rawInput: z.string().min(1).max(limits.inputLength),
  sku: id,
  quantity: positive,
  currency,
  budgetMinor: amount,
  destinationId: id,
});
export const SupplierQuote = z
  .strictObject({ ...terms, validUntil: utc })
  .refine(arithmetic);
export const SupplierState = z
  .strictObject({
    supplierId: id,
    quotes: z.array(SupplierQuote).max(limits.maxQuotes),
  })
  .refine((x) => x.quotes.every((q) => q.supplierId === x.supplierId));
export const TraceEvent = ProvenanceMeta.extend({
  provenance: Provenance.or(z.enum(["local", "indexeddb", "browser-tool"])),
  event: EventName,
  sequence: amount,
  data: z.json(),
});
export const Recording = z.strictObject({
  schemaVersion: z.literal(1),
  events: z.array(TraceEvent).min(1),
});
export const Metric = z.strictObject({
  name: id,
  value: z.number(),
  unit: id,
  provenance: Provenance,
});
export const EvaluationCase = z.strictObject({
  caseId: id,
  family: id,
  input: z.json(),
  expected: Decision,
});
export const EvaluationResult = z.strictObject({
  caseId: id,
  baseline: Decision,
  actual: Decision,
  metrics: z.array(Metric),
});
export const ErrorEnvelope = z.strictObject({
  error: z.strictObject({ code: ErrorCode, message: id }),
  meta: ProvenanceMeta,
});
export const actions = {
  get_supplier_state: z.strictObject({ supplierId: id }),
  get_print_quote: z.strictObject({
    sku: id,
    quantity: positive,
    destinationId: id,
  }),
  place_print_order: place,
  get_order_status: z.strictObject({ idempotencyKey: id }),
};
