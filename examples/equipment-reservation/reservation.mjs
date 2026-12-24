import { createServer } from "vite";
import { fileURLToPath } from "node:url";

// Resolve this checkout's unpublished TypeScript package without starting a web server.
const loader = await createServer({
  root: fileURLToPath(new URL("../../", import.meta.url)),
  configFile: false,
  envFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const {
  createSession,
  Transaction,
  Policy,
  OrderRecord,
  canonical,
  ConfirmedRollback,
} = await loader
  .ssrLoadModule("/packages/vowrivet-core/src/index.ts")
  .finally(() => loader.close());

const scope = {
  requestingNetwork: "astronomy_club",
  destinationNetwork: "equipment_desk",
  supplierId: "campus_lending",
};
const policy = Policy.parse({
  policyRevision: 1,
  allowedOrigins: ["https://equipment.example"],
  allowedActions: ["reserve_equipment"],
  allowedCurrencies: ["INR"],
  allowedDestinationIds: ["campus_observatory"],
  budgetMinor: 0,
  approvalTtlMs: 90000,
});
export const duration = { "DOB8-120MIN": 2, "DOB8-180MIN": 3 };

export async function reserve(confirm, report = () => {}) {
  let offer = Transaction.parse({
    ...scope,
    schemaVersion: 1,
    quoteId: "OBS-1",
    quoteRevision: 1,
    destinationOrigin: "https://equipment.example",
    action: "reserve_equipment",
    sku: "DOB8-120MIN",
    quantity: 1,
    destinationId: "campus_observatory",
    currency: "INR",
    unitPriceMinor: 0,
    totalMinor: 0,
    budgetMinor: 0,
  });
  const bookings = new Map();
  const adapter = {
    async readCurrent(id) {
      if (id !== offer.quoteId) throw Error("OFFER_UNAVAILABLE");
      return offer;
    },
    async lookup(key) {
      return bookings.get(key) ?? null;
    },
    async commitConditional(request, approved, guard) {
      // No await between the checks and the mutation in this single-process example.
      if (
        request.quoteId !== offer.quoteId ||
        request.expectedQuoteRevision !== offer.quoteRevision ||
        canonical(approved) !== canonical(offer) ||
        request.idempotencyKey !== request.approvalId ||
        bookings.size ||
        !guard()
      )
        throw new ConfirmedRollback();
      const booking = OrderRecord.parse({
        orderId: crypto.randomUUID(),
        approvalId: request.approvalId,
        idempotencyKey: request.idempotencyKey,
        transaction: offer,
        status: "committed",
        committedAt: new Date().toISOString(),
      });
      bookings.set(request.idempotencyKey, booking);
      return booking;
    },
  };
  const session = createSession({ scope, policy, adapter, confirm });
  const first = await session.createVowRivet(offer, policy);
  offer = Transaction.parse({ ...offer, quoteRevision: 2, sku: "DOB8-180MIN" });
  const block = await session.evaluateVowRivet(first, offer);
  if (block.decision !== "block") throw Error("Unexpected decision");
  const beforeReapproval = bookings.size;
  report(
    "BLOCKED | Duration changed from 2 to 3 hours. Reservations created: " +
      beforeReapproval,
  );
  const fresh = await session.createVowRivet(offer, policy);
  const receipt = await session.commitVowRivet(fresh, offer, adapter);
  return { block, beforeReapproval, receipt, reservations: bookings.size };
}
