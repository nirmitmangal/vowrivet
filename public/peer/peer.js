import { bootNetwork } from "./site-actions.js";
bootNetwork()
  .then(() => {
    const root = document.getElementById("agent-app");
    if (!root) return;
    const mark = () => {
      const input = root.querySelector("textarea:not([data-agent-check])") ?? root.querySelector('input:not([data-agent-check]):not([type="password"])');
      input?.setAttribute("data-agent-check", "input");
      const send = root.querySelector('button[type="submit"]:not([data-agent-check])') ?? root.querySelector("button:not([disabled]):not([data-agent-check])");
      send?.setAttribute("data-agent-check", "send");
    };
    mark();
    new MutationObserver(mark).observe(root, { childList: true, subtree: true });
  })
  .catch(() => {
    document.getElementById("agent-app").textContent = "Network unavailable.";
  });