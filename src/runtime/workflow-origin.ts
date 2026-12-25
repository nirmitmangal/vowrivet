export function workflowOrigin(event: string, tool: string | null, browser = false) {
  if (browser)
    return { provenance: "browser-tool", source: "Browser action" } as const;
  if (event === "execution.committed" || event === "execution.reconciled")
    return { provenance: "indexeddb", source: "PrintDesk IndexedDB demonstration order" } as const;
  if (event.startsWith("quote.") || (event === "tool.completed" && tool === "get_print_quote"))
    return { provenance: "simulated-mock", source: "Synthetic PrintDesk catalog" } as const;
  const source = event.startsWith("authorization.") ? "Local authorization engine"
    : tool === "get_order_status" ? "Local order lookup" : "Local workflow";
  return { provenance: "local", source } as const;
}
