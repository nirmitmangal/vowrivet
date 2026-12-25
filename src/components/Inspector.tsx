import {
  Activity,
  ChevronRight,
  Copy,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { useWorkflow } from "../state/workflow-store";
import { money } from "../utils/currency";

export function Inspector({ trace }: { trace: () => void }) {
  const {
    phase,
    quote,
    approved,
    orderCount,
    approvalLatencyMs,
    events,
    highlight,
  } = useWorkflow();
  const uncertain = ["unknown", "checking"].includes(phase);
  const states = {
    draft: "Not requested",
    loading: "Finding quote",
    quote: "Not requested",
    review: "Awaiting approval",
    approved: "Approved",
    changed: "Terms changed",
    executing: "Checking",
    blocked: "Blocked",
    alternative: "New approval needed",
    confirmed: "Confirmed",
    unknown: "Unknown",
    reconciled: "Reconciled",
    expired: "Expired",
    error: "Error",
    checking: "Reconciling",
  };
  return (
    <div className="inspector paper">
      <div className="inline">
        <ShieldCheck />
        <h2>Execution inspector</h2>
      </div>
      <dl>
        <div>
          <dt>Authorization state</dt>
          <dd className={"state " + phase}>{states[phase]}</dd>
        </div>
        <div>
          <dt>Approved amount</dt>
          <dd>{approved ? money(approved.total) : "—"}</dd>
        </div>
        <div>
          <dt>Current amount</dt>
          <dd>{quote ? money(quote.total) : "—"}</dd>
        </div>
        <div className={highlight ? "emphasis" : ""}>
          <dt>Orders created</dt>
          <dd data-testid="orders-count">
            {uncertain ? "Unknown" : orderCount}
          </dd>
        </div>
        {approvalLatencyMs != null && (
          <div>
            <dt>Authorization</dt>
            <dd data-testid="authorization-latency" data-ms={approvalLatencyMs}>
              {approvalLatencyMs.toFixed(2)} ms
            </dd>
          </div>
        )}
      </dl>
      <button className="openTrace" onClick={trace}>
        <Activity />
        Execution trace <span>{events.length}</span>
        <ChevronRight />
      </button>
      <p className="note">
        <LockKeyhole />{" "}
        <span>Local authorization · MOCK supplier. No payments.</span>
      </p>
    </div>
  );
}
export function Trace() {
  const events = useWorkflow((s) => s.events);
  const [notice, setNotice] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(JSON.stringify(events, null, 2));
      setNotice("Trace copied.");
    } catch {
      setNotice("Clipboard unavailable. Expand an event to select its JSON.");
    }
  }
  return (
    <div data-testid="trace">
      {!events.length ? (
        <p>No events yet.</p>
      ) : (
        <>
          <div className="line">
            <button onClick={copy}>
              <Copy />
              Copy sanitized trace
            </button>
            <span role="status">{notice}</span>
          </div>
          {events.map((e) => (
            <details key={e.sequence}>
              <summary>
                <span className="mono">
                  {String(e.sequence).padStart(2, "0")}
                </span>{" "}
                {e.event.replaceAll(".", " ")}{" "}
                <small>
                  {Number(e.latencyMs.toFixed(2))} ms ·{" "}
                  {
                    {
                      live: "LIVE",
                      local: "LOCAL",
                      indexeddb: "INDEXEDDB",
                      "browser-tool": "BROWSER TOOL",
                      "recorded-replay": "REPLAY",
                      "simulated-mock": "MOCK",
                      "derived-estimate": "ESTIMATE",
                    }[e.provenance]
                  }
                </small>
              </summary>
              <p>
                {e.data.source} · {String(e.data.network)} ·{" "}
                {String(e.data.agent)} · {e.requestId} · {e.toolId ?? "No tool"}
              </p>
              <time>{e.capturedAt}</time>
              <pre>{JSON.stringify(e, null, 2)}</pre>
            </details>
          ))}
        </>
      )}
    </div>
  );
}
