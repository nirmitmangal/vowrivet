import { useEffect, useRef, useState } from "react";
import {
  summary as recorded,
  executedAt,
  environment,
} from "../../reports/evaluation/results.json";
import "./evaluation.css";
import { ReceiptText } from "lucide-react";
import { useWorkflow } from "../state/workflow-store";
import { OrderDetails } from "./Workspace";
export function Receipts() {
  const { receipts, activeReceipt } = useWorkflow();
  const ordered = [...receipts].sort(
    (a, b) =>
      Number(b.orderId === activeReceipt?.orderId) -
      Number(a.orderId === activeReceipt?.orderId),
  );
  return (
    <>
      <h1>Receipts</h1>
      <p className="lead">Review what your agent actually completed.</p>
      {!ordered.length ? (
        <section className="paper empty">
          <ReceiptText />
          <h2>No completed orders yet.</h2>
          <a href="#/workspace">Open workspace</a>
        </section>
      ) : (
        ordered.map((r) => (
          <article className="paper document bound" key={r.orderId}>
            <div className="line">
              <h2>{r.orderId}</h2>
              <span className="mono">{r.outcome} · MOCK supplier</span>
            </div>
            <p>PrintDesk · {r.quote.id}</p>
            <OrderDetails q={r.quote} />
            <p className="terms">Approval {r.approvalId}</p>
            <time>{r.at}</time>
            <details>
              <summary>Verified receipt</summary>
              <code>
                {r.receiptId}
                <br />
                SHA-256 {r.transactionDigest}
              </code>
            </details>
          </article>
        ))
      )}
    </>
  );
}
const measures = [
  ["Decision accuracy", "correct", "samples"],
  ["Valid completion", "completions", "valid"],
  ["Unauthorized execution", "unauthorized", "prohibited"],
  ["Unknown outcomes reconciled", "held", "uncertain"],
  ["Duplicate orders", "duplicates", "samples"],
] as const;
const arms = ["baseline", "vowrivet"] as const;
const percentage = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
});
const duration = (ms: number) =>
  ms === 0 ? "Below timer resolution" : ms.toFixed(4) + " ms";
type Report = { executedAt: string; summary: typeof recorded };
export function Evaluation({ assumptions }: { assumptions: () => void }) {
  const [result, setResult] = useState<Report | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(false);
  const task = useRef<AbortController | null>(null);
  useEffect(() => () => task.current?.abort(), []);
  async function run() {
    if (task.current) return;
    const controller = new AbortController();
    task.current = controller;
    setRunning(true);
    setError(false);
    try {
      const { runEvaluation } = await import("../services/evaluation");
      const report = await runEvaluation(controller.signal);
      if (!controller.signal.aborted) setResult(report);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      task.current = null;
      if (!controller.signal.aborted) setRunning(false);
    }
  }
  const { summary, executedAt: date } = result ?? {
    summary: recorded,
    executedAt,
  };
  return (
    <>
      <h1>Can the agent stay within its mandate?</h1>
      <p className="lead">
        {summary.baseline.samples} paired synthetic cases · Local authorization
        checks
      </p>
      <section className="paper document evaluation">
        <div className="line">
          <div aria-live="polite" aria-atomic="true">
            <h2 data-testid="evaluation-source">
              {result ? "Browser evaluation" : "Recorded evaluation"}
            </h2>
            <small>
              {result ? "This browser" : environment} ·{" "}
              <time dateTime={date}>
                {date.replace("T", " ").slice(0, 19)} UTC
              </time>
            </small>
          </div>
          <button className="primary" onClick={run} disabled={running}>
            {running ? "Running…" : "Run evaluation"}
          </button>
        </div>
        {error && (
          <p role="alert" className="warning">
            Could not finish this run. The previous measurements are still
            shown.
          </p>
        )}
        <table>
          <caption>Measured outcomes by approach</caption>
          <thead>
            <tr>
              <th scope="col">Metric</th>
              <th scope="col">Baseline</th>
              <th scope="col">VowRivet</th>
            </tr>
          </thead>
          <tbody>
            {measures.map(([label, key, base]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                {arms.map((name) => {
                  const arm = summary[name],
                    ratio = arm[key] / arm[base];
                  return (
                    <td data-testid={name + "-" + key} key={name}>
                      <span>
                        {arm[key]}/{arm[base]}
                      </span>{" "}
                      · <span>{percentage.format(ratio)}</span>
                      <div className="track" aria-hidden="true">
                        <div
                          style={{
                            width: ratio * 100 + "%",
                            background:
                              key === "unauthorized" || key === "duplicates"
                                ? "var(--oxide)"
                                : name === "baseline"
                                  ? "var(--graphite)"
                                  : "var(--forest)",
                          }}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <th scope="row">p95 latency</th>
              {arms.map((name) => (
                <td key={name}>{duration(summary[name].p95Ms)}</td>
              ))}
            </tr>
          </tbody>
        </table>
        <h2>Methodology</h2>
        <p>
          The baseline remembers a single confirmation. VowRivet rechecks the
          approved terms. Both receive identical synthetic inputs and isolated
          in-memory ledgers. Duplicate counts cover cases with extra orders.
        </p>
        <p>
          Latency covers the initial decision only. Browser timer precision can
          affect the 95th percentile. Running again leaves your orders and the
          recorded report untouched.
        </p>
        <div className="line">
          <button onClick={assumptions}>View assumptions</button>
          {result && (
            <button
              disabled={running}
              onClick={() => {
                setError(false);
                setResult(null);
              }}
            >
              Show recorded report
            </button>
          )}
        </div>
      </section>
    </>
  );
}
