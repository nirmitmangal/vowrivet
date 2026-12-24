import { Settings } from "./components/Settings";
import { Network } from "./components/Network";
import { planner, configure } from "./services/planner";
import { useEffect, useRef, useState } from "react";
import { Activity, Command, SlidersHorizontal, X, Search } from "lucide-react";
import { views } from "./shared/constants";
import { useWorkflow } from "./state/workflow-store";
import { Workspace } from "./components/Workspace";
import { Inspector, Trace } from "./components/Inspector";
import { Evaluation, Receipts } from "./components/Records";

const titles = {
  commands: "Command palette",
  settings: "Model settings",
  trace: "Execution trace",
  inspector: "Inspector",
  assumptions: "Evaluation assumptions",
};
type Panel = keyof typeof titles;
function route() {
  return views.find((v) => v === location.hash) ?? views[0];
}
function Brand() {
  return (
    <a href="#/workspace" className="brand" aria-label="VowRivet home">
      <svg
        width="34"
        height="36"
        viewBox="0 0 34 36"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 3h9v17l5 5 5-5V3h9M5 9v14l12 11 12-11V9"
          stroke="currentColor"
          strokeWidth="2.6"
        />
        <circle
          cx="17"
          cy="24"
          r="4"
          fill="var(--paper)"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="17" cy="24" r="1.7" fill="currentColor" />
      </svg>
      VowRivet
    </a>
  );
}
export function App() {
  const w = useWorkflow();
  const config = planner();
  const [demo, toggle] = useState(false),
    [pitch, setPitch] = useState(false);
  const locked = ["unknown", "checking", "executing"].includes(w.phase);
  const dock = useRef<HTMLElement>(null);
  useEffect(() => {
    if (demo) dock.current?.focus();
  }, [demo]);

  const [view, setView] = useState(route);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [search, setSearch] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLElement>(null);
  const openTrace = () => setPanel("trace");
  const workspace = view === views[0];
  function go(v: (typeof views)[number]) {
    location.hash = v;
    setPanel(null);
  }
  function palette() {
    setSearch("");
    setPanel("commands");
  }
  useEffect(() => {
    if (!location.hash) history.replaceState(null, "", views[0]);
    function change() {
      if (useWorkflow.getState().phase === "loading")
        useWorkflow.getState().cancel();
      setPanel(null);
      setView(route());
      window.scrollTo(0, 0);
    }
    function keys(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === "d"
      ) {
        e.preventDefault();
        if (!e.repeat && !dialog.current?.open) toggle((d) => !d);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat) palette();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key === "Enter" &&
        !(e.target instanceof HTMLTextAreaElement)
      )
        e.preventDefault();
    }
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    const d = dialog.current;
    if (!panel) {
      d?.close();
      return;
    }
    d?.showModal();
    if (d) {
      d.scrollTop = 0;
      (d.querySelector("input") ?? d.querySelector("button"))?.focus();
    }
  }, [panel]);
  useEffect(() => {
    if (
      !dialog.current?.open &&
      w.phase !== "loading" &&
      w.phase !== "checking" &&
      w.phase !== "changed" &&
      w.phase !== "executing"
    ) {
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [view, workspace ? w.phase : null]);
  function reset() {
    if (locked) return;
    configure("mock");
    w.reset();
    go(views[0]);
    window.scrollTo(0, 0);
  }
  const next = !workspace
    ? undefined
    : w.phase === "draft" && config.mode !== "live"
      ? w.submit
      : (w.phase === "quote" || w.phase === "alternative") && !w.replayOnly
        ? w.review
        : w.phase === "blocked"
          ? w.alternative
          : w.phase === "unknown"
            ? w.check
            : ["confirmed", "reconciled"].includes(w.phase)
              ? () => go(views[1])
              : undefined;
  const commands: [string, () => void][] = [
    ["Open workspace", () => go(views[0])],
    ["View receipts", () => go(views[1])],
    ["Open evaluation", () => go(views[2])],
    [
      "Load poster example",
      () => {
        w.load("poster");
        go(views[0]);
      },
    ],
    [
      "Load badge example",
      () => {
        w.load("badge");
        go(views[0]);
      },
    ],
    ["Inspect execution trace", openTrace],
    ["Open model settings", () => setPanel("settings")],
    [
      "Reset demonstration",
      () => {
        if (["checking", "unknown", "executing"].includes(w.phase)) {
          go(views[0]);
          return;
        }
        configure("mock");
        w.reset();
        go(views[0]);
        window.scrollTo(0, 0);
      },
    ],
  ];
  const results = commands.filter(([name]) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <div className={pitch ? "pitch" : ""}>
      <header>
        <div className="wrap top">
          <Brand />
          <nav aria-label="Main">
            {views.map((v, i) => (
              <a
                key={v}
                href={v}
                aria-current={view === v ? "page" : undefined}
              >
                {["Workspace", "Receipts", "Evaluation"][i]}
              </a>
            ))}
          </nav>
          <div className="tools">
            <span className="mock mono">{config.effective}</span>
            <button
              aria-label="Model settings"
              title="Model settings"
              onClick={() => setPanel("settings")}
            >
              <SlidersHorizontal />
            </button>
            <button
              aria-label="Command palette"
              title="Command palette (Ctrl or Cmd + K)"
              onClick={palette}
            >
              <Command />
              <kbd>K</kbd>
            </button>
          </div>
        </div>
      </header>
      <main
        ref={main}
        tabIndex={-1}
        className={"wrap " + (workspace ? "layout" : "records")}
      >
        <div className="sr-only" role="status">
          {w.phase === "blocked"
            ? "Blocked. The order changed after approval. No order was created."
            : w.phase + " " + w.message}
        </div>
        {workspace ? (
          <>
            <section className="work">
              {config.notice && (
                <div className="plannerNotice">
                  <p role="status">{config.notice}</p>
                  {config.effective === "OFFLINE" && (
                    <button
                      onClick={() => {
                        configure("mock");
                        w.setInput(w.input);
                      }}
                    >
                      Use free MOCK demo
                    </button>
                  )}
                </div>
              )}
              <Workspace trace={openTrace} receipt={() => go(views[1])} />
              {(config.mode === "live" ||
                import.meta.env.VITE_AGENT_RUNTIME_READY === "true") && (
                <Network key={w.generation} />
              )}
            </section>
            <aside className="desktop">
              <Inspector trace={openTrace} />
            </aside>
            <button
              className="mobileInspector"
              onClick={() => setPanel("inspector")}
            >
              <Activity />
              Execution inspector
            </button>
          </>
        ) : view === views[1] ? (
          <Receipts />
        ) : (
          <Evaluation assumptions={() => setPanel("assumptions")} />
        )}
      </main>
      {demo && (
        <section
          className="dock"
          ref={dock}
          tabIndex={-1}
          aria-label="Demo Control"
        >
          <div className="line">
            <strong>Demo Control</strong>
            <button
              aria-label="Close demo controls"
              onClick={() => {
                toggle(false);
                main.current?.focus();
              }}
            >
              ×
            </button>
          </div>
          <p role="status">
            {config.effective} ·{" "}
            {config.mode !== "live"
              ? "Provider disconnected"
              : config.effective === "LIVE"
                ? "Last call succeeded"
                : config.effective === "OTARI"
                  ? "Key unverified"
                  : "Provider unavailable"}
          </p>
          <label>
            Load scenario
            <select
              disabled={locked}
              value=""
              onChange={(e) => {
                const v = e.target.value;
                if (v === "evaluation") {
                  go(views[2]);
                  return;
                }
                w.load(v === "badge" ? "badge" : "poster");
                go(views[0]);
              }}
            >
              <option value="" disabled>
                Choose scenario
              </option>
              <option value="poster">Poster price drift</option>
              <option value="badge">Badge reconciliation</option>
              <option value="evaluation">Policy benchmark</option>
            </select>
          </label>
          <button
            disabled={locked || w.phase !== "draft"}
            onClick={() => setPanel("settings")}
          >
            Mode settings
          </button>
          <small>
            Configure in draft. LIVE needs a session key. REPLAY needs a
            matching file and is read-only.
          </small>
          <label>
            <input
              type="checkbox"
              checked={pitch}
              onChange={(e) => setPitch(e.target.checked)}
            />{" "}
            Pitch Mode
          </label>
          <button disabled={!next} onClick={next}>
            Next demonstration step
          </button>
          <small>
            {locked
              ? "Resolve the order before resetting."
              : w.phase === "review"
                ? "Approve manually on the document."
                : config.mode === "live"
                  ? "Start paid calls manually in the workspace."
                  : w.phase}
          </small>
          <button onClick={openTrace}>Execution trace</button>
          <button disabled={locked} onClick={reset}>
            Reset
          </button>
        </section>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="panelTitle"
        onCancel={() => setPanel(null)}
        className={panel ?? ""}
        onClick={(e) => {
          if (e.target === dialog.current) setPanel(null);
        }}
      >
        {panel && (
          <div className="panel">
            <div className="line">
              <h2 id="panelTitle">{titles[panel]}</h2>
              <button
                className="plain"
                aria-label="Close"
                onClick={() => setPanel(null)}
              >
                <X />
              </button>
            </div>
            {panel === "commands" ? (
              <div
                className="commandsList"
                onKeyDown={(e) => {
                  const buttons = Array.from(
                    e.currentTarget.querySelectorAll("button"),
                  );
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const i = buttons.indexOf(e.target as HTMLButtonElement);
                    buttons[
                      i === -1
                        ? e.key === "ArrowDown"
                          ? 0
                          : buttons.length - 1
                        : (i +
                            (e.key === "ArrowDown" ? 1 : -1) +
                            buttons.length) %
                          buttons.length
                    ]?.focus();
                  }
                }}
              >
                <label>
                  <Search />
                  <input
                    aria-label="Search commands"
                    value={search}
                    placeholder="Search commands"
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </label>
                {results.map(([name, run]) => (
                  <button key={name} onClick={run}>
                    {name}
                  </button>
                ))}
                {!results.length && <p>No matching commands.</p>}
              </div>
            ) : panel === "trace" ? (
              <Trace />
            ) : panel === "inspector" ? (
              <Inspector trace={openTrace} />
            ) : panel === "settings" ? (
              <Settings close={() => setPanel(null)} />
            ) : (
              <>
                <p>
                  Four variants per family, fixed time and isolated order
                  records. Two valid families, nine invalid families and one
                  lost-response family.
                </p>
                <p>
                  The baseline remembers a single confirmation without checking
                  changed terms or expiry. Both approaches receive the same
                  supplier validation and response losses.
                </p>
              </>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
