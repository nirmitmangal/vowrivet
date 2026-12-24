import { reads } from "./peer";
import type { createActions } from "./actions";
import { actions } from "../shared/schemas";
import { z } from "zod";

type Handlers = ReturnType<typeof createActions>;
type Name = keyof typeof actions;
const descriptions: Record<Name, string> = {
  get_supplier_state: "Read PrintDesk's current synthetic public quotes.",
  get_print_quote:
    "Propose one supported synthetic quote in the workspace for human review. Never infer approval.",
  place_print_order:
    "Join a matching human-dispatched order once. Never initiate or retry an order. No payment.",
  get_order_status:
    "Check a previously issued synthetic idempotency key. No result means unknown.",
};
type Registry = {
  register(definition: {
    name: Name;
    description: string;
    effect: "read" | "irreversible";
    inputSchema: object;
    execute: (input: unknown) => Promise<unknown>;
  }): void;
};
function sanitizeSchema(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return value;
  const source = value as Record<string, unknown>;
  const schema: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(source)) {
    if (key === "$schema" || key === "exclusiveMinimum" || key === "exclusiveMaximum")
      continue;
    if (key === "properties" && child && typeof child === "object") {
      schema.properties = Object.fromEntries(
        Object.entries(child as Record<string, unknown>).map(([name, nested]) => [
          name,
          sanitizeSchema(nested),
        ]),
      );
    } else if (key === "items") {
      schema.items = sanitizeSchema(child);
    } else {
      schema[key] = child;
    }
  }
  if (typeof source.exclusiveMinimum === "number")
    schema.minimum = source.exclusiveMinimum;
  if (typeof source.exclusiveMaximum === "number")
    schema.maximum = source.exclusiveMaximum;
  if (schema.type === "object") schema.additionalProperties = false;
  return schema;
}
let trusted: Handlers | undefined;
export function bindActions(handlers: Handlers) {
  if (trusted) throw new Error("ALREADY_BOUND");
  trusted = handlers;
  return () => {
    if (trusted === handlers) trusted = undefined;
  };
}
// Named export discovered by agent-manifest.json actions.module.
export function registerActions(registry: Registry) {
  const bound = trusted;
  const peer = location.pathname.startsWith("/peer/");
  for (const name of Object.keys(descriptions) as Name[]) {
    if (peer && (name === "place_print_order" || name === "get_order_status"))
      continue;
    registry.register({
      name,
      description: descriptions[name],
      effect: name === "place_print_order" ? "irreversible" : "read",
      inputSchema: (() => {
        return sanitizeSchema(z.toJSONSchema(actions[name])) as object;
      })(),
      async execute(input) {
        const parsed = actions[name].safeParse(input);
        if (!parsed.success)
          return { ok: false, reason: "UNAVAILABLE_OR_INVALID" };
        try {
          if (
            peer &&
            (name === "get_print_quote" || name === "get_supplier_state")
          )
            return await reads[name](parsed.data);
          if (!bound || trusted !== bound) throw Error("UNAVAILABLE");
          return await bound[name](parsed.data);
        } catch {
          return {
            ok: false,
            reason:
              name === "place_print_order"
                ? "OUTCOME_UNVERIFIED_DO_NOT_RETRY"
                : "READ_UNAVAILABLE",
          };
        }
      },
    });
  }
}
// Import this function from the generated site-actions.js so runtime registration
// and host binding use the very same module instance. No automatic boot.
export async function bootNetwork(handlers?: Handlers) {
  const base = new URL(
    location.pathname.startsWith("/peer/") ? "/peer/" : "/",
    location.origin,
  );
  const url = new URL("runtime/index.js", base).href;
  const { boot } = await import(/* @vite-ignore */ url);
  if (!handlers && base.pathname !== "/peer/") throw Error("MISSING_HANDLERS");
  const unbind = handlers ? bindActions(handlers) : () => {};
  try {
    const mounted = await boot("#agent-app", {
      originUrl: base.href,
      sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", base).href,
    });
    return { mounted, unbind };
  } catch {
    unbind();
    throw new Error("RUNTIME_UNAVAILABLE");
  }
}
