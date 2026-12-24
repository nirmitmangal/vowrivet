import { useWorkflow } from "../state/workflow-store";
import { useRef, useState } from "react";
import {
  configure,
  planner,
  hosts,
  loadFixture,
  type Mode,
} from "../services/planner";
import { model } from "../services/recorder";
export function Settings({ close }: { close: () => void }) {
  const draft = useWorkflow((s) => s.phase === "draft");
  const settings = planner();
  const [mode, change] = useState<Mode>(settings.mode);
  const [base, region] = useState(settings.base);
  const [message, report] = useState("");
  const key = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  async function apply() {
    if (!draft) return;
    const original = useWorkflow.getState();
    const f = file.current?.files?.[0];
    if (f) {
      try {
        if (f.size > 8192) throw Error();
        await loadFixture(JSON.parse(await f.text()));
      } catch {
        report("Invalid recording. Select a sanitized VowRivet JSON file.");
        return;
      }
    }
    try {
      if ((!file.current && f) || useWorkflow.getState() !== original) return;
      configure(mode, key.current?.value, base);
      close();
    } catch {
      report("Enter your Otari API key for this session.");
    }
  }
  if (!draft)
    return (
      <p role="status">
        Return to a draft before changing model settings. Current order terms
        and provenance are preserved.
      </p>
    );
  return (
    <div className="preferences">
      <label>
        Planner
        <select value={mode} onChange={(e) => change(e.target.value as Mode)}>
          <option value="mock">MOCK · Free demo, no account</option>
          <option value="replay">REPLAY · Recorded proposal</option>
          <option value="live">LIVE · Otari</option>
        </select>
      </label>
      {mode === "live" && (
        <>
          <p>
            Requests may incur charges when you find a quote. Only synthetic
            order fields are sent. Keys stay in memory until reset or reload.
          </p>
          <label>
            Otari region
            <select value={base} onChange={(e) => region(e.target.value)}>
              {hosts.map((h, i) => (
                <option value={h} key={h}>
                  {i ? "European Union" : "United States"}
                </option>
              ))}
            </select>
          </label>
          <label>
            Model
            <select>
              <option>{model}</option>
            </select>
          </label>
          <label>
            Otari API key
            <input
              type="password"
              ref={key}
              data-agent-check="key"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        </>
      )}
      {mode !== "mock" && (
        <label>
          Sanitized recording (optional)
          <input type="file" accept=".json" ref={file} />
        </label>
      )}
      <p>
        Changes apply to your next request. The supplier is simulated. Approval
        checks run locally.
      </p>
      <p role="alert">{message}</p>
      <button onClick={apply} className="primary" data-agent-check="key-save">
        Apply settings
      </button>
    </div>
  );
}
