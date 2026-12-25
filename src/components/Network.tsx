import { useEffect, useState } from "react";
import { workspaceActions } from "../runtime/handoff";
import { observeQuote, type Inference } from "../runtime/quote-evidence";
export function Network() {
  const [status, show] = useState("");
  useEffect(() => {
    const root = document.getElementById("agent-app");
    if (!root) return;
    const mark = () => {
      const input =
        root.querySelector<HTMLTextAreaElement>('textarea:not([data-agent-check])') ??
        root.querySelector<HTMLInputElement>('input:not([data-agent-check]):not([type="password"])');
      input?.setAttribute("data-agent-check", "input");
      const send =
        root.querySelector<HTMLButtonElement>('button[type="submit"]:not([data-agent-check])') ??
        root.querySelector<HTMLButtonElement>('button:not([disabled]):not([data-agent-check])');
      send?.setAttribute("data-agent-check", "send");
    };
    mark();
    const observer = new MutationObserver(mark);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const owner = new AbortController();
    let cancelled = false,
      release: (() => void) | undefined;
    async function start() {
      if (import.meta.env.VITE_AGENT_RUNTIME_READY !== "true") {
        show(
          "Agent network unavailable. The selected planner operates independently.",
        );
        return;
      }
      try {
        const runtime = await import(
          /* @vite-ignore */ new URL("/site-actions.js", location.origin).href
        );
        if (cancelled) return;
        let take: (() => Inference | undefined) | undefined;
        const binding = await runtime.bootNetwork(
          workspaceActions(owner.signal, () => take?.()),
        );
        release = binding.unbind;
        if (!cancelled && binding.mounted?.trace instanceof EventTarget)
          take = observeQuote(binding.mounted.trace, owner.signal);
        if (!cancelled)
          show(
            "Agent quotes open here for human review. Synthetic supplier. Model use may incur charges. Approve orders in the workspace.",
          );
        if (cancelled) release?.();
      } catch {
        show(
          "Agent network unavailable. The selected planner operates independently.",
        );
      }
    }
    void start();
    return () => {
      cancelled = true;
      owner.abort();
      release?.();
    };
  }, []);
  return (
    <section aria-label="Browser agent">
      <p role="status">{status}</p>
      <div id="agent-app" />
    </section>
  );
}
