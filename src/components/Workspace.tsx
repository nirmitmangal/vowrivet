import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  CircleSlash,
  Clock3,
  FileCheck2,
  MapPin,
  Package,
  RotateCcw,
  ShieldCheck,
  Wallet,
  LoaderCircle,
  Activity,
  RefreshCw,
  BadgeCheck,
} from "lucide-react";
import { useWorkflow, type Quote } from "../state/workflow-store";
import { identify, getQuote } from "../adapters/mock";
import { money } from "../utils/currency";

export function Rows({ items }: { items: [string, string][] }) {
  return (
    <dl>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Illustration({ badge }: { badge: boolean }) {
  return (
    <svg
      viewBox="0 0 68 68"
      width="68"
      height="68"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      {badge ? (
        <g transform="rotate(12 34 34)">
          <path d="M24 22V8h20v14M28 20V8m12 12V8" />
          <circle cx="34" cy="39" r="22" fill="var(--paper)" />
          <circle cx="34" cy="39" r="18" strokeDasharray="2 2" />
          <path
            d="m34 25 3 11 10 3-10 3-3 11-3-11-10-3 10-3Z"
            fill="currentColor"
          />
        </g>
      ) : (
        <g transform="rotate(-9 34 34)">
          <rect
            x="19"
            y="10"
            width="38"
            height="51"
            transform="rotate(15 38 35)"
            fill="var(--paper)"
          />
          <rect x="12" y="6" width="38" height="51" fill="var(--paper)" />
          <circle cx="31" cy="28" r="10" />
          <ellipse
            cx="31"
            cy="28"
            rx="18"
            ry="4"
            transform="rotate(-29 31 28)"
          />
          <path d="M19 46h24m-24 5h14M20 12v6m-3-3h6m19 21v5m-2.5-2.5h5" />
        </g>
      )}
    </svg>
  );
}
function Composer() {
  const { input, setInput, submit, phase, message, cancel, load } =
    useWorkflow();
  const loading = phase === "loading";
  const match = identify(input);
  const sample = match ? getQuote(match) : null;
  return (
    <>
      <h1>What should your agent handle?</h1>
      <p className="lead">Set the task. You decide what gets approved.</p>
      <form
        className="paper composer"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <textarea
          aria-label="Order request"
          aria-invalid={!!message && !loading}
          aria-describedby="help"
          value={input}
          readOnly={loading}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (
              (e.ctrlKey || e.metaKey) &&
              e.key === "Enter" &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              if (!loading) submit();
            }
          }}
          placeholder="Describe the order, budget and delivery…"
          maxLength={1000}
        />
        <div id="help" className="constraints">
          {match ? (
            <>
              <span>
                <Package />
                {String(sample?.quantity) +
                  (match === "poster" ? " A3 posters" : " exhibition badges")}
              </span>
              <span>
                <Wallet />
                {sample && money(sample.budget) + " maximum"}
              </span>
              <span>
                <MapPin />
                {sample?.destination}
              </span>
            </>
          ) : (
            <span>
              Choose a sample request below to try this demonstration.
            </span>
          )}
        </div>
        {message && !loading && (
          <p className="warning" role="alert">
            {message}
          </p>
        )}
        <div className="actions">
          {loading ? (
            <>
              <span className="inline">
                <LoaderCircle className="spin" />
                {message}
              </span>
              <button
                key="cancel-load"
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  cancel();
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="plain"
                onClick={() => {
                  setInput("");
                  document.querySelector("textarea")?.focus();
                }}
              >
                Clear
              </button>
              <button key="submit-request" className="primary" type="submit">
                Find a quote <ArrowRight />
              </button>
            </>
          )}
        </div>
      </form>
      <div className="subline">
        <span className="mono">Sample requests</span>
      </div>
      <div className="samples">
        {(["poster", "badge"] as const).map((k) => (
          <button
            className="sample"
            key={k}
            disabled={loading}
            onClick={() => load(k)}
          >
            <Illustration badge={k === "badge"} />
            <span>
              {k === "poster" ? "Exhibition posters" : "Volunteer badges"}
              <small>{k === "poster" ? "Price change" : "Lost response"}</small>
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
    </>
  );
}
export function OrderDetails({ q }: { q: Quote }) {
  return (
    <>
      <div className="item">
        <span>{q.item}</span>
        <strong>{money(q.total)}</strong>
      </div>
      <Rows
        items={[
          ["Quantity", String(q.quantity)],
          ["Unit price", money(q.unit)],
          ["Total", money(q.total)],
          ["Budget", money(q.budget)],
          ["Delivery", q.destination],
          ["Revision", String(q.revision)],
        ]}
      />
    </>
  );
}
function QuotePage({ q }: { q: Quote }) {
  const { phase, edit, review, approve, cancel, replayOnly } = useWorkflow();
  const reviewing = phase === "review",
    alt = phase === "alternative";
  return (
    <>
      <h1>
        {reviewing
          ? "Approve this exact order"
          : alt
            ? "New quote available"
            : "Review your quote"}
      </h1>
      <p className="lead">
        {reviewing
          ? "Your approval applies only to these terms."
          : alt
            ? "This order requires a new approval."
            : replayOnly
              ? "Read-only replay. Start a fresh request in MOCK or LIVE to approve."
              : "Check the price and delivery details before approval."}
      </p>
      <article className={"paper document " + (reviewing ? "bound" : "")}>
        <div className="line">
          <h2>PrintDesk</h2>
          <span className="mono">PRINT QUOTE · {q.id}</span>
        </div>
        <OrderDetails q={q} />
        {reviewing ? (
          <>
            <div className="terms">
              <ShieldCheck /> Place print order · Single use · 90 seconds
            </div>
            <details>
              <summary>Technical scope</summary>
              <code>
                vowrivet → printdesk · place_print_order · revision {q.revision}
              </code>
            </details>
          </>
        ) : (
          <p className="terms">
            <CircleCheck />
            {money(q.budget - q.total)} within budget
          </p>
        )}
        <div className="actions">
          <button className="plain" onClick={reviewing ? cancel : edit}>
            {reviewing ? "Cancel" : "Edit request"}
          </button>
          {reviewing ? (
            <button
              key="approve"
              data-approval-quote={q.id}
              className="primary"
              onClick={(event) => {
                if (event.detail <= 1) approve(event.nativeEvent);
              }}
            >
              Approve {money(q.total)} <Check />
            </button>
          ) : (
            <button
              key="review"
              disabled={replayOnly}
              className="primary"
              onClick={review}
            >
              Review approval <ArrowRight />
            </button>
          )}
        </div>
      </article>
    </>
  );
}
function Seam({ a, q }: { a: Quote; q: Quote }) {
  const rows = [
    ["Quantity", a.quantity, q.quantity],
    ["Unit price", money(a.unit), money(q.unit)],
    ["Total", money(a.total), money(q.total)],
    ["Budget", money(a.budget), money(q.budget)],
    ["Destination", a.destination, q.destination],
    ["Revision", a.revision, q.revision],
  ];
  return (
    <table className="seam" aria-label="Approved and current PrintDesk terms">
      <thead>
        <tr>
          <th>PrintDesk</th>
          <th>Approved</th>
          <th>Current</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, left, right]) => (
          <tr key={label} className={left !== right ? "diff" : ""}>
            <th scope="row">{label}</th>
            <td>{left}</td>
            <td>
              {left !== right && (
                <svg
                  viewBox="0 0 40 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 12C20 12 20 4 40 4"
                    fill="none"
                    stroke="currentColor"
                  />
                  <circle cx="37" cy="4" r="2.5" fill="currentColor" />
                </svg>
              )}
              {right}
              {left !== right && <span className="sr-only"> changed</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function Workspace({
  trace,
  receipt,
}: {
  trace: () => void;
  receipt: () => void;
}) {
  const {
    phase,
    quote: q,
    approved: a,
    highlight,
    alternative,
    load,
    scenario,
    activeReceipt,
    check,
    message,
    edit,
  } = useWorkflow();
  const start = () => load(scenario);
  if (phase === "draft" || phase === "loading") return <Composer />;
  if (phase === "expired" || phase === "error" || !q)
    return (
      <>
        <h1>
          {phase === "expired" ? "Approval expired." : "Quote unavailable."}
        </h1>
        <p className="lead">{message}</p>
        <button className="primary" onClick={edit}>
          Edit request
        </button>
      </>
    );
  if (["quote", "review", "alternative"].includes(phase))
    return <QuotePage q={q} />;
  const blocked = phase === "blocked",
    unknown = phase === "unknown" || phase === "checking",
    done = phase === "confirmed" || phase === "reconciled";
  const heading = blocked
    ? "The order changed after approval."
    : unknown
      ? "Order outcome unknown."
      : done
        ? phase === "confirmed"
          ? "Order confirmed"
          : "Existing order found."
        : phase === "changed"
          ? "The supplier updated the quote."
          : phase === "executing"
            ? "Checking the execution request."
            : "Approval received.";
  const comparison = a && a.revision !== q.revision;
  return (
    <div className={blocked ? "blocked" : unknown ? "uncertain" : ""}>
      <div className="status mono">
        {blocked ? <CircleSlash /> : done ? <BadgeCheck /> : <Clock3 />}
        {blocked
          ? "BLOCKED"
          : unknown
            ? "UNKNOWN"
            : done
              ? "CONFIRMED"
              : phase === "changed"
                ? "TERMS CHANGED"
                : phase === "executing"
                  ? "CHECKING"
                  : "APPROVED"}{" "}
        · MOCK supplier
      </div>
      <h1>{heading}</h1>
      <p className="lead">
        {unknown
          ? "The supplier did not confirm whether this order was created."
          : done
            ? phase === "confirmed"
              ? "1 demonstration order created"
              : "No duplicate order was submitted."
            : a
              ? "You approved " +
                money(a.total) +
                ". " +
                (comparison
                  ? "The supplier now requests " + money(q.total) + "."
                  : "Your approval applies only to these terms.")
              : message}
      </p>
      <article className="paper document bound">
        {comparison && blocked ? (
          <>
            <div className="revision mono">
              {a.id} → {q.id}
            </div>
            <Seam a={a} q={q} />
          </>
        ) : (
          <>
            <div className="line">
              <h2>PrintDesk</h2>
              <span className="mono">{activeReceipt?.orderId ?? q.id}</span>
            </div>
            <OrderDetails q={a ?? q} />
          </>
        )}
        {blocked && a && (
          <div className={"verdict " + (highlight ? "emphasis" : "")}>
            <strong>{money(q.total - a.total)} increase blocked</strong>
            <span>{money(q.total - q.budget)} over your budget</span>
            <p>
              <ShieldCheck /> No order was created.
            </p>
          </div>
        )}
        {unknown && (
          <p className="terms">
            VowRivet will not submit it again automatically.
          </p>
        )}
        <div className="actions">
          {blocked ? (
            <button className="primary" onClick={alternative}>
              Find another quote <ArrowRight />
            </button>
          ) : unknown ? (
            <button
              className="primary"
              onClick={check}
              disabled={phase === "checking"}
            >
              <RefreshCw />
              Check order status
            </button>
          ) : done ? (
            <button className="primary" onClick={receipt}>
              <FileCheck2 />
              View receipt
            </button>
          ) : (
            <span className="inline">
              <LoaderCircle className="spin" />{" "}
              {message || "Checking order terms"}
            </span>
          )}
          {(blocked || done || unknown) && (
            <button className="plain" onClick={trace}>
              <Activity />
              Inspect execution trace
            </button>
          )}
          {!unknown && phase !== "executing" && (
            <button className="plain" onClick={start}>
              <RotateCcw />
              {done ? "Start another request" : "Start over"}
            </button>
          )}
        </div>
      </article>
    </div>
  );
}
