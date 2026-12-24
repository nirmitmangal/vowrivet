import { z } from "zod";
import catalog from "../../fixtures/mock/catalog.json";
import fixtures from "../../fixtures/mock/scenarios.json";
import { agents } from "../shared/constants";
import {
  actions,
  amount,
  id,
  positive,
  ProcurementRequest,
  SupplierQuote,
  TraceEvent,
  utc,
} from "../shared/schemas";

export type Scenario = "poster" | "badge";
export const examples = {
  poster: fixtures.poster.rawInput,
  badge: fixtures.badge.rawInput,
};
export const mockEpoch = Date.parse(utc.parse(fixtures.epoch));
const products = z
  .array(z.strictObject({ sku: id, item: id, unitPriceMinor: amount }))
  .parse(catalog);
const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
export function identify(input: string): Scenario | undefined {
  return (["poster", "badge"] as const).find(
    (key) => normalize(examples[key]) === normalize(input),
  );
}

export function getQuote(key: Scenario, revision?: "changed" | "alternative") {
  const source = fixtures[key];
  const { requestId, sku, quantity, budgetMinor, destinationId, rawInput } =
    source;
  ProcurementRequest.parse({
    requestId,
    rawInput,
    sku,
    quantity,
    currency: "INR",
    budgetMinor,
    destinationId,
  });
  const product = products.find((item) => item.sku === sku);
  if (!product || (revision && key !== "poster"))
    throw new Error("Missing mock quote");
  const update = revision ? fixtures.poster[revision] : null;
  const unit = update?.unitPriceMinor ?? product.unitPriceMinor;
  const version = update?.revision ?? source.revision;
  const quote = SupplierQuote.parse({
    quoteId: source.quotePrefix + "-R" + version,
    supplierId: "printdesk",
    sku,
    quantity,
    currency: "INR",
    unitPriceMinor: unit,
    totalMinor: unit * quantity,
    quoteRevision: version,
    validUntil: new Date(mockEpoch + 3600000).toISOString(),
  });
  return Object.freeze({
    id: quote.quoteId,
    sku,
    item: product.item,
    quantity,
    unit,
    total: quote.totalMinor,
    budget: budgetMinor,
    destination: source.destination,
    revision: version,
  });
}
export type Quote = ReturnType<typeof getQuote>;
export const orderIdFor = (key: Scenario) => fixtures[key].orderId;
export const approvalFor = (quote: Quote) => "APR-" + quote.id.slice(2);
export const keyFor = (quote: Quote) => "MOCK-" + quote.id;

// Only public fixture fields can enter the event stream. Never capture composer text.
const PublicData = z.strictObject({
  agent: z.enum(agents),
  quoteId: id.optional(),
  quoteRevision: positive.optional(),
  totalMinor: amount.optional(),
  approvalId: id.optional(),
  idempotencyKey: id.optional(),
  orderId: id.optional(),
  reason: z
    .enum([
      "terms_changed",
      "cancelled",
      "expired",
      "catalog_unavailable",
      "response_lost",
    ])
    .optional(),
});
const MockTrace = TraceEvent.extend({ data: PublicData });
export type Trace = z.infer<typeof MockTrace>;
export type Step = {
  event: Trace["event"];
  agent: Trace["data"]["agent"];
  tool?: keyof typeof actions;
  delay?: number;
  data?: Omit<Trace["data"], "agent">;
};
export function quoteData(q: Quote) {
  return { quoteId: q.id, quoteRevision: q.revision, totalMinor: q.total };
}

// Logical time is injected so host time and scheduler jitter cannot change trace output.
export function createMockStream(scenario: Scenario, epoch = mockEpoch) {
  let now = epoch;
  let sequence = 0;
  function emit(step: Step): Trace {
    const latencyMs = step.delay ?? 0;
    now += latencyMs;
    return MockTrace.parse({
      event: step.event,
      sequence: ++sequence,
      requestId: fixtures[scenario].requestId,
      toolId: step.tool ?? null,
      provenance: "simulated-mock",
      latencyMs,
      capturedAt: new Date(now).toISOString(),
      data: { agent: step.agent, ...step.data },
    });
  }
  function run<T extends Step>(
    steps: readonly T[],
    signal: AbortSignal,
    receive: (event: Trace, step: T) => void,
  ) {
    let i = 0;
    function next() {
      const step = steps[i++];
      if (!step || signal.aborted) return;
      function deliver() {
        signal.removeEventListener("abort", stop);
        if (signal.aborted) return;
        receive(emit(step!), step!);
        next();
      }
      const stop = () => clearTimeout(timer);
      const timer = setTimeout(deliver, step.delay ?? 0);
      signal.addEventListener("abort", stop, { once: true });
    }
    next();
  }
  return { emit, run };
}
