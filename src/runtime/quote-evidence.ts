export type Inference = {
  provider: "OpenRouter";
  model: string;
  latencyMs: number;
  capturedAt: string;
};

// Never retain raw spans, tool arguments, text, configuration or endpoint URLs.
export function observeQuote(bus: EventTarget, signal: AbortSignal) {
  const runs = new Set<string>();
  const parents = new Map<string, string>();
  const quoteTool = "website_get_print_quote";
  let pending: Inference | undefined;
  let modelParent: string | undefined;
  let toolSpan: string | undefined;
  bus.addEventListener("event", (event) => {
    const span = (event as CustomEvent).detail;
    if (!span || typeof span.id !== "string") return;
    if (span.kind === "run") {
      pending = undefined;
      parents.clear();
      if (span.phase === "start") runs.add(span.id);
      if (span.phase === "end") runs.delete(span.id);
      return;
    }
    if (runs.size !== 1) return;
    if (span.phase === "start") {
      if (span.kind === "model_call") pending = undefined;
      if (span.kind === "tool" && span.tool === quoteTool &&
          span.toolKind === "website" && span.parent === modelParent &&
          parents.has(span.parent) && pending) toolSpan = span.id;
      if (runs.has(span.parent) || parents.has(span.parent))
        parents.set(span.id, span.parent);
      return;
    }
    if (span.phase !== "end") return;
    const parent = parents.get(span.id);
    if (!parents.delete(span.id) || parent !== span.parent) return;
    if (span.id === toolSpan || span.id === modelParent) pending = undefined;
    if (span.kind !== "model_call") return;
    pending = undefined;
    if (span.status !== "ok" || span.mock !== false || span.verifiedReal !== true ||
        span.routerHost !== "openrouter.ai" || !Array.isArray(span.toolCalls) ||
        !span.toolCalls.includes(quoteTool) ||
        typeof span.respModel !== "string" ||
        !/^[a-z0-9._-]{1,48}\/[a-z0-9._:-]{1,96}$/i.test(span.respModel) ||
        /sk-|ghp_|bearer|secret|token|password/i.test(span.respModel) ||
        !Number.isFinite(span.durationMs) || span.durationMs < 0) return;
    modelParent = parent;
    toolSpan = undefined;
    pending = {
      provider: "OpenRouter",
      model: span.respModel,
      latencyMs: span.durationMs,
      capturedAt: new Date().toISOString(),
    };
  }, { signal });
  return () => {
    const evidence = toolSpan && parents.has(toolSpan) ? pending : undefined;
    pending = undefined;
    return signal.aborted ? undefined : evidence;
  };
}
