import { workflowOrigin } from "../runtime/workflow-origin";
import { Budget } from "../runtime/budget";
import { create } from "zustand";
import { z } from "zod";
import { TraceEvent, type Receipt } from "../shared/schemas";
import { agents, networks } from "../shared/constants";
import { limits } from "../runtime/limits";
import {
  examples,
  getQuote,
  identify,
  quoteData,
  type Quote,
  type Scenario,
} from "../adapters/mock";
import { openWorkflow, type WorkflowSession } from "../services/workflow";
import { validateProposal, type Proposal } from "../services/sanitizer";
import { planner, planRequest } from "../services/planner";
import type { Result } from "../services/recorder";
import type { Inference } from "../runtime/quote-evidence";
import fixtures from "../../fixtures/mock/scenarios.json";

export { examples, type Quote, type Scenario };
const Event = TraceEvent.extend({
  data: z.strictObject({
    agent: z.enum(agents),
    network: z.enum(networks),
    source: z.string(),
    provider: z.literal("OpenRouter").optional(),
    model: z.string().max(145).optional(),
    quoteId: z.string().optional(),
    quoteRevision: z.number().optional(),
    totalMinor: z.number().optional(),
    orderId: z.string().optional(),
    approvalId: z.string().optional(),
    reason: z.string().optional(),
  }),
});
export type Trace = z.infer<typeof Event>;
export type DemoReceipt = Receipt & { quote: Quote; at: string };
export type Phase =
  | "draft"
  | "loading"
  | "quote"
  | "review"
  | "approved"
  | "changed"
  | "executing"
  | "blocked"
  | "alternative"
  | "confirmed"
  | "unknown"
  | "reconciled"
  | "expired"
  | "error"
  | "checking";
type View = {
  replayOnly: boolean;
  input: string;
  scenario: Scenario;
  phase: Phase;
  message: string;
  quote: Quote | null;
  approved: Quote | null;
  receipts: DemoReceipt[];
  activeReceipt: DemoReceipt | null;
  events: Trace[];
  highlight: boolean;
  orderCount: number;
  approvalLatencyMs: number | null;
};
type Workflow = View & {
  generation: number;
  propose: (
    proposal: Proposal,
    signal: AbortSignal,
    inference?: Inference,
  ) => Promise<WorkflowSession>;
  quoteReturned: (session: WorkflowSession, ms: number) => void;
  setInput: (s: string) => void;
  load: (s: Scenario) => void;
  submit: () => void;
  cancel: () => void;
  edit: () => void;
  review: () => void;
  approve: (event?: MouseEvent) => void;
  alternative: () => void;
  check: () => void;
  reset: () => void;
};
const draft = (scenario: Scenario): View => ({
  input: examples[scenario],
  replayOnly: false,
  scenario,
  phase: "draft",
  message: "",
  quote: null,
  approved: null,
  receipts: [],
  activeReceipt: null,
  events: [],
  highlight: false,
  orderCount: 0,
  approvalLatencyMs: null,
});
const read = "get_print_quote",
  write = "place_print_order",
  lookup = "get_order_status";
let current: WorkflowSession | undefined;
export function currentActions() {
  return current?.external;
}
function wait(signal: AbortSignal, ms: number) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(Error("ABORTED"));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal.addEventListener("abort", stop, { once: true });
  });
}
const elapsed = (start: number) =>
  Number((performance.now() - start).toFixed(3));

export const useWorkflow = create<Workflow>((set, get) => {
  let controller = new AbortController();
  let requestId = "";
  let busy = false;
  function start(
    scenario: Scenario,
    input = examples[scenario],
    reset = false,
  ) {
    if (["checking", "unknown", "executing"].includes(get().phase)) return;
    controller.abort();
    controller = new AbortController();
    current = undefined;
    busy = false;
    requestId = fixtures[scenario].requestId + "-" + crypto.randomUUID();
    set({
      generation: get().generation + 1,
      ...draft(scenario),
      input,
      receipts: reset ? [] : get().receipts,
    });
  }
  function log(
    signal: AbortSignal,
    event: Trace["event"],
    view: Partial<View> = {},
    extras: Partial<Trace["data"]> = {},
    toolId: string | null = null,
    latencyMs = 0,
    meta?: Result["meta"],
    origin?: Trace["provenance"],
  ) {
    signal.throwIfAborted();
    const local = workflowOrigin(event, toolId, origin === "browser-tool");
    const agent =
      event === "receipt.issued"
        ? "receipt_agent"
        : event.startsWith("quote.") ||
            toolId === lookup ||
            event.startsWith("execution.")
          ? "printdesk_agent"
          : toolId === read
            ? "quote_agent"
            : "procurement_agent";
    const source = meta
      ? (
          {
            live: "Otari",
            "simulated-mock": "Demonstration planner",
            "derived-estimate": "Estimate",
            "recorded-replay": "Recorded proposal",
          } as const
        )[meta.provenance]
      : local.source;
    const entry = Event.parse({
      event,
      sequence: get().events.length + 1,
      toolId,
      latencyMs,
      provenance: origin ?? local.provenance,
      capturedAt: new Date().toISOString(),
      ...meta,
      requestId,
      data: {
        agent,
        network: agent === "printdesk_agent" ? "printdesk" : "vowrivet",
        source,
        ...extras,
      },
    });
    set((s) => ({ ...view, events: [...s.events, entry] }));
  }
  function failed(signal: AbortSignal, error: unknown) {
    if (signal.aborted) return;
    busy = false;
    const expired =
      error instanceof Error && error.message === "APPROVAL_EXPIRED";
    log(signal, "request.failed", {
      phase: expired ? "expired" : "error",
      message: expired
        ? "Approval expired. Request a fresh quote."
        : "The operation could not be verified. Check local storage and request a fresh quote.",
    });
  }
  async function fetchQuote(
    signal: AbortSignal,
    replacement = false,
    proposal?: Proposal,
    inference?: Inference,
  ) {
    const scenario = get().scenario;
    log(signal, "request.started", {
      phase: "loading",
      quote: null,
      approved: null,
      highlight: false,
      message: "Reading the supplier's catalog",
    });
    if (!replacement) {
      let plan: Result | undefined;
      let terms: Proposal;
      const validationStart = performance.now();
      const budget = new Budget();
      try {
        if (proposal) {
          budget.agent(1);
          terms = validateProposal(scenario, proposal);
        } else {
          plan = await planRequest(scenario, signal, budget);
          terms = plan.data;
        }
      } catch (e) {
        if (signal.aborted) return;
        const reason = e instanceof Error ? e.message : "";
        const message =
          reason === "RECORDING_UNAVAILABLE"
            ? "No matching recording available."
            : reason === "PROVIDER_CONFIGURATION"
              ? "Check your provider settings."
              : "The planner could not return a verified proposal.";
        log(signal, "request.failed", {
          phase: "draft",
          message:
            message +
            " Choose MOCK in model settings to use a free demonstration.",
        });
        return;
      }
      if (proposal && inference) {
        log(signal, "agent.delta", {}, {
          source: "Browser runtime model response",
          provider: inference.provider,
          model: inference.model,
        }, read, inference.latencyMs, {
          provenance: "live", requestId, toolId: read,
          capturedAt: inference.capturedAt, latencyMs: inference.latencyMs,
        });
      }
      if (proposal) {
        log(signal, "tool.requested", { replayOnly: false },
          { source: "Browser action validated against synthetic terms" },
          read, elapsed(validationStart), undefined, "browser-tool");
      } else if (plan) log(
        signal,
        plan.meta.provenance === "recorded-replay"
          ? "fallback.activated"
          : "agent.delta",
        {
          replayOnly:
            plan.meta.provenance === "recorded-replay" ||
            plan.meta.provenance === "derived-estimate",
        },
        {},
        null,
        0,
        plan.meta,
      );
      const desk = await openWorkflow(scenario, terms, signal, budget);
      signal.throwIfAborted();
      current = desk;
    }
    if (!current) throw Error("UNAVAILABLE");
    await wait(signal, 350);
    log(
      signal,
      "tool.requested",
      { message: "Checking the current quote" },
      {},
      read,
    );
    const t = performance.now();
    const q = await current.publish(replacement ? "alternative" : undefined);
    log(
      signal,
      "tool.completed",
      { message: "Preparing your approval" },
      quoteData(q),
      read,
      elapsed(t),
    );
    await wait(signal, 400);
    log(
      signal,
      "quote.received",
      { phase: replacement ? "alternative" : "quote", quote: q, message: "" },
      quoteData(q),
    );
  }
  async function finish(
    signal: AbortSignal,
    desk: WorkflowSession,
    q: Quote,
    receipt: Receipt,
  ) {
    const activeReceipt = { ...receipt, quote: q, at: receipt.verifiedAt };
    const orderCount = await desk.count();
    if (orderCount !== 1) throw Error("EXECUTION_UNKNOWN");
    const data = { orderId: receipt.orderId, approvalId: receipt.approvalId };
    log(
      signal,
      "receipt.issued",
      {
        phase: receipt.outcome === "committed" ? "confirmed" : "reconciled",
        message: "",
        orderCount,
        activeReceipt,
        receipts: [
          activeReceipt,
          ...get().receipts.filter((r) => r.orderId !== receipt.orderId),
        ],
      },
      data,
    );
    log(signal, "request.completed");
  }
  async function execute(
    signal: AbortSignal,
    desk: WorkflowSession,
    q: Quote,
    event: MouseEvent,
  ) {
    const start = performance.now();
    const approvalId = await desk.approve(q, event);
    log(
      signal,
      "approval.granted",
      { phase: "approved", approved: q, message: "Approval granted" },
      { ...quoteData(q), approvalId },
      null,
      elapsed(start),
    );
    const drift = q.id === getQuote("poster").id;
    if (drift) {
      await wait(signal, 2000);
      const time = performance.now();
      const revised = await desk.publish("changed");
      log(
        signal,
        "quote.changed",
        {
          phase: "changed",
          quote: revised,
          message: "The supplier revised the quote.",
        },
        quoteData(revised),
        read,
        elapsed(time),
      );
    }
    await wait(signal, drift ? 2000 : 300);
    log(
      signal,
      "tool.requested",
      {
        phase: "executing",
        message: "Checking the order against your approval",
      },
      { approvalId },
      write,
    );
    if (drift) await wait(signal, 2000);
    const t = performance.now();
    const result = await desk.evaluate();
    const approvalLatencyMs = elapsed(t);
    signal.throwIfAborted();
    if (result.decision !== "allow") {
      const reason = result.reasons[0];
      const orderCount = await desk.count();
      const phase =
        reason === "APPROVAL_EXPIRED"
          ? "expired"
          : drift && result.diffs.length
            ? "blocked"
            : "error";
      log(
        signal,
        "authorization.blocked",
        {
          phase,
          message:
            phase === "blocked"
              ? ""
              : "Authorization denied. Request fresh terms.",
          orderCount,
          approvalLatencyMs,
        },
        { approvalId, reason },
        write,
        approvalLatencyMs,
      );
      if (phase === "blocked") {
        await wait(signal, 2000);
        if (get().phase !== "blocked") return;
        log(signal, "tool.completed", { highlight: true }, { reason }, write);
        await wait(signal, 2000);
        if (get().phase === "blocked")
          log(signal, "request.completed", { highlight: false });
      }
      return;
    }
    log(
      signal,
      "authorization.allowed",
      { approvalLatencyMs },
      { approvalId },
      write,
      approvalLatencyMs,
    );
    if (drift) throw Error("TERMS_CHANGED");
    log(
      signal,
      "execution.started",
      { message: "Submitting the demonstration order" },
      { approvalId },
      write,
    );
    const before = performance.now();
    let acknowledged = false;
    try {
      const receipt = await desk.commit();
      acknowledged = true;
      log(
        signal,
        "execution.committed",
        {},
        { orderId: receipt.orderId },
        write,
        elapsed(before),
      );
      await finish(signal, desk, q, receipt);
    } catch (e) {
      if (
        !acknowledged &&
        (!(e instanceof Error) || e.message !== "EXECUTION_UNKNOWN")
      )
        throw e;
      log(
        signal,
        "execution.unknown",
        { phase: "unknown", message: "" },
        { approvalId },
        write,
        elapsed(before),
      );
    }
  }
  return {
    ...draft("poster"),
    generation: 0,
    quoteReturned(session, ms) {
      if (current === session && !controller.signal.aborted)
        log(controller.signal, "tool.completed", {},
          { source: "Browser action returned workspace quote" },
          read, ms, undefined, "browser-tool");
    },
    async propose(input, owner, inference) {
      owner.throwIfAborted();
      const scenario = input.sku === "BADGE-54" ? "badge" : "poster";
      const proposal = validateProposal(scenario, input);
      const state = get();
      if (
        state.phase !== "draft" ||
        busy ||
        planner.getState().mode === "replay" ||
        state.receipts.some((r) => r.quote.sku === proposal.sku) ||
        (state.input.trim() && !identify(state.input))
      )
        throw Error("DENIED_ACTION");
      requestId = fixtures[scenario].requestId + "-" + crypto.randomUUID();
      const signal = controller.signal;
      const cancel = () => {
        if (!signal.aborted && get().phase === "loading") get().cancel();
      };
      owner.addEventListener("abort", cancel, { once: true });
      try {
        set({ scenario, input: examples[scenario] });
        await fetchQuote(signal, false, proposal, inference);
        owner.throwIfAborted();
        signal.throwIfAborted();
        if (!current || get().phase !== "quote") throw Error("UNAVAILABLE");
        return current;
      } catch (error) {
        failed(signal, error);
        throw error;
      } finally {
        owner.removeEventListener("abort", cancel);
      }
    },
    load: (s) => start(s),
    reset: () => {
      if (get().phase !== "executing") start("poster", examples.poster, true);
    },
    setInput(input) {
      if (get().phase === "draft")
        set({
          input,
          message: "",
          scenario: identify(input) ?? get().scenario,
        });
    },
    submit() {
      const { phase, input, receipts } = get();
      if (phase !== "draft") return;
      if (!input.trim())
        return set({ message: "Enter a request to find a quote." });
      if (input.length > limits.inputLength)
        return set({ message: "Request is too long." });
      const scenario = identify(input);
      if (!scenario)
        return set({
          message: "Use one of the supported poster or badge examples.",
        });
      if (receipts.some((r) => r.quote.sku === getQuote(scenario).sku))
        return set({
          message:
            "This demonstration is complete. View receipts or reset to repeat.",
        });
      start(scenario, input);
      const { signal } = controller;
      void fetchQuote(signal).catch((e) => failed(signal, e));
    },
    edit() {
      start(get().scenario, get().input);
    },
    cancel() {
      const { phase, quote } = get();
      if (phase === "loading") return get().edit();
      if (phase === "review" && quote && !busy)
        log(controller.signal, "approval.cancelled", {
          phase:
            quote.id === getQuote("poster", "alternative").id
              ? "alternative"
              : "quote",
          message: "",
        });
    },
    review() {
      const { phase, quote } = get();
      if (
        get().replayOnly ||
        !quote ||
        !["quote", "alternative"].includes(phase)
      )
        return;
      log(
        controller.signal,
        "approval.requested",
        { phase: "review", message: "" },
        quoteData(quote),
      );
    },
    approve(event) {
      const { phase, quote } = get();
      if (
        !current ||
        !quote ||
        phase !== "review" ||
        busy ||
        !event?.isTrusted ||
        event.type !== "click" ||
        get().replayOnly
      )
        return;

      busy = true;
      const { signal } = controller;
      void execute(signal, current, quote, event)
        .catch((e) => failed(signal, e))
        .finally(() => {
          if (!signal.aborted) busy = false;
        });
    },
    alternative() {
      if (get().phase !== "blocked") return;
      busy = false;
      const { signal } = controller;
      void fetchQuote(signal, true).catch((e) => failed(signal, e));
    },
    check() {
      const { phase, quote } = get();
      const desk = current;
      if (phase !== "unknown" || !quote || !desk) return;
      const { signal } = controller;
      log(
        signal,
        "tool.requested",
        { phase: "checking", message: "Checking order status" },
        {},
        lookup,
      );
      const t = performance.now();
      void desk
        .reconcile()
        .then(async (receipt) => {
          if (!receipt) throw Error("EXECUTION_UNKNOWN");
          log(
            signal,
            "execution.reconciled",
            {},
            { orderId: receipt.orderId },
            lookup,
            elapsed(t),
          );
          await finish(signal, desk, quote, receipt);
        })
        .catch(() => {
          if (!signal.aborted)
            log(
              signal,
              "execution.unknown",
              {
                phase: "unknown",
                message: "Status unavailable. No retry submitted.",
              },
              {},
              lookup,
              elapsed(t),
            );
        });
    },
  };
});
