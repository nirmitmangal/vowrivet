import { Budget } from "../runtime/budget";
const consumedEvents = new WeakSet<MouseEvent>();
import {
  canonical,
  createSession,
  Policy,
  Transaction,
  type Approval,
} from "../../packages/vowrivet-core/src";
import { getQuote, type Quote, type Scenario } from "../adapters/mock";
import { openPrintDesk } from "../adapters/printdesk";
import { createActions, trustedHandler } from "../runtime/actions";
import { validateProposal, type Proposal } from "./sanitizer";
import fixtures from "../../fixtures/mock/scenarios.json";

export function termsFor(
  s: Scenario,
  q: Quote,
  proposal: Proposal,
  origin: string,
) {
  const { sku, quantity, destinationId } = validateProposal(s, proposal);
  if (
    q.quantity !== quantity ||
    q.sku !== sku ||
    q.budget !== fixtures[s].budgetMinor ||
    q.destination !== fixtures[s].destination
  )
    throw Error("INVALID_INPUT");
  return Transaction.parse({
    schemaVersion: 1,
    requestingNetwork: "vowrivet",
    destinationNetwork: "printdesk",
    destinationOrigin: origin,
    action: "place_print_order",
    supplierId: "printdesk",
    quoteId: fixtures[s].quotePrefix,
    sku,
    currency: "INR",
    quantity,
    unitPriceMinor: q.unit,
    totalMinor: q.total,
    budgetMinor: q.budget,
    destinationId,
    quoteRevision: q.revision,
  });
}
export async function openWorkflow(
  s: Scenario,
  input: Proposal,
  signal: AbortSignal,
  budget = new Budget(),
) {
  const proposal = validateProposal(s, input);
  const origin = location.origin;
  const policy = Policy.parse({
    policyRevision: 1,
    allowedOrigins: [origin],
    allowedActions: ["place_print_order"],
    allowedCurrencies: ["INR"],
    allowedDestinationIds: [proposal.destinationId],
    budgetMinor: fixtures[s].budgetMinor,
    approvalTtlMs: 90000,
  });
  const desk = await openPrintDesk({
    database: crypto.randomUUID(),
    loseResponse: s === "badge",
  });
  if (signal.aborted) {
    desk.close();
    signal.throwIfAborted();
  }
  signal.addEventListener("abort", desk.close, { once: true });
  const { adapter } = desk;
  let consent: Transaction | undefined;
  let approved: Approval | undefined;
  let dispatched:
    | ReturnType<ReturnType<typeof createActions>["place_print_order"]>
    | undefined;
  let joined = false;
  let published: Transaction | undefined;
  let validUntil = "";
  const session = createSession({
    policy,
    adapter,
    confirm: async (snapshot) => {
      const accepted =
        !signal.aborted &&
        !!consent &&
        canonical(consent) === canonical(snapshot);
      consent = undefined;
      return accepted;
    },
  });
  async function read() {
    signal.throwIfAborted();
    if (!published) throw Error("MISSING_QUOTE");
    const {
      quoteId,
      supplierId,
      sku,
      quantity,
      currency,
      unitPriceMinor,
      totalMinor,
      quoteRevision,
    } = await adapter.readCurrent(published.quoteId);
    return {
      quoteId,
      supplierId,
      sku,
      quantity,
      currency,
      unitPriceMinor,
      totalMinor,
      quoteRevision,
      validUntil,
    };
  }
  const reads = {
    state: async () => ({ supplierId: "printdesk", quotes: [await read()] }),
    quote: async (args: Proposal) => {
      validateProposal(s, args);
      return read();
    },
    status: async ({ idempotencyKey }: { idempotencyKey: string }) => {
      signal.throwIfAborted();
      if (!approved || idempotencyKey !== approved.approvalId)
        throw Error("DENIED_ACTION");
      return adapter.lookup(idempotencyKey);
    },
  };
  let external = createActions(reads, undefined, budget);
  function resume() {
    budget = new Budget();
    external = createActions(reads, undefined, budget);
  }
  return {
    get external() {
      return external;
    },
    count: desk.count,
    async publish(revision?: "changed" | "alternative") {
      const q = getQuote(s, revision);
      const terms = termsFor(s, q, proposal, origin);
      validUntil = new Date(Date.now() + 300000).toISOString();
      signal.throwIfAborted();
      await desk.publish(terms, validUntil);
      published = terms;
      if (revision === "alternative") resume();
      const actions = external;
      const fresh = await actions.get_print_quote(proposal);
      if (
        fresh.totalMinor !== q.total ||
        fresh.quoteRevision !== q.revision ||
        fresh.unitPriceMinor !== q.unit ||
        fresh.currency !== "INR" ||
        fresh.supplierId !== terms.supplierId
      )
        throw Error("TERMS_CHANGED");
      return q;
    },
    async approve(q: Quote, event: MouseEvent) {
      if (
        !(event instanceof MouseEvent) ||
        !event.isTrusted ||
        event.type !== "click" ||
        consumedEvents.has(event) ||
        !(event.target instanceof Element) ||
        event.target.closest("button")?.dataset.approvalQuote !== q.id
      )
        throw Error("APPROVAL_UNTRUSTED");
      consumedEvents.add(event);
      resume();
      signal.throwIfAborted();
      const terms = termsFor(s, q, proposal, origin);
      if (!published || canonical(published) !== canonical(terms))
        throw Error("TERMS_CHANGED");
      consent = terms;
      try {
        approved = await session.createVowRivet(terms, policy);
        return approved.approvalId;
      } finally {
        consent = undefined;
      }
    },
    async evaluate() {
      if (!approved || !published) throw Error("APPROVAL_UNTRUSTED");
      return session.evaluateVowRivet(approved, published);
    },
    // Agent requests can join the one human-dispatched operation. They can never initiate another write.
    async joinCommit(args: Parameters<ReturnType<typeof trustedHandler>>[0]) {
      signal.throwIfAborted();
      if (
        !approved ||
        !dispatched ||
        joined ||
        Date.now() >= Date.parse(approved.expiresAt) ||
        args.approvalId !== approved.approvalId ||
        args.idempotencyKey !== approved.approvalId ||
        args.quoteId !== approved.transaction.quoteId ||
        args.expectedQuoteRevision !== approved.transaction.quoteRevision
      )
        throw Error("DENIED_ACTION");
      joined = true;
      return dispatched;
    },
    async commit() {
      signal.throwIfAborted();
      if (!approved) throw Error("APPROVAL_UNTRUSTED");
      const { approvalId, transaction } = approved;
      const handlers = createActions(
        reads,
        trustedHandler(session, adapter, approved),
        budget,
      );
      if (dispatched) throw Error("DENIED_ACTION");
      dispatched = handlers.place_print_order({
        approvalId,
        quoteId: transaction.quoteId,
        expectedQuoteRevision: transaction.quoteRevision,
        idempotencyKey: approvalId,
      });
      return dispatched;
    },
    async reconcile() {
      if (!approved) throw Error("APPROVAL_UNTRUSTED");
      const key = approved.approvalId;
      resume();
      const order = await external.get_order_status({
        idempotencyKey: key,
      });
      if (!order) return null;
      const receipt = await session.reconcile(key);
      return receipt?.orderId === order.orderId ? receipt : null;
    },
  };
}
export type WorkflowSession = Awaited<ReturnType<typeof openWorkflow>>;
