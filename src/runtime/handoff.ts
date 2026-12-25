import { actions } from "../shared/schemas";
import { useWorkflow, currentActions } from "../state/workflow-store";
import type { WorkflowSession } from "../services/workflow";
import { reads } from "./peer";
import type { createActions } from "./actions";
import { Budget } from "./budget";
import { planner } from "../services/planner";
import type { Inference } from "./quote-evidence";

// Only the boot closure owns this binding. No postMessage, storage or model-supplied capabilities.
export function workspaceActions(
  owner: AbortSignal,
  take: () => Inference | undefined = () => undefined,
): ReturnType<typeof createActions> {
  const origin = location.origin;
  const generation = useWorkflow.getState().generation;
  let session: WorkflowSession | undefined;
  let offered = false;
  let budget: Budget | undefined;
  function check() {
    owner.throwIfAborted();
    if (
      window.top !== window ||
      !window.isSecureContext ||
      origin !== location.origin ||
      location.hash !== "#/workspace" ||
      generation !== useWorkflow.getState().generation ||
      planner.getState().mode === "replay"
    )
      throw Error("DENIED_ACTION");
  }
  function desk() {
    check();
    if (!session || currentActions() !== session.external)
      throw Error("DENIED_ACTION");
    return session;
  }
  return Object.freeze({
    async get_supplier_state(input: unknown) {
      check();
      if (session) return desk().external.get_supplier_state(input);
      budget ??= new Budget();
      budget.agent(1);
      return budget.read(() => reads.get_supplier_state(input), owner);
    },
    async get_print_quote(input: unknown) {
      const started = performance.now();
      check();
      const inference = take();
      const proposal = actions.get_print_quote.parse(input);
      if (offered) throw Error("DUPLICATE_PROPOSAL");
      offered = true;
      try {
        session = await useWorkflow.getState().propose(proposal, owner, inference);
        const result = await desk().external.get_print_quote(proposal);
        check();
        useWorkflow.getState().quoteReturned(session, performance.now() - started);
        return result;
      } catch (error) {
        if (!session && useWorkflow.getState().phase === "draft")
          offered = false;
        throw error;
      }
    },
    async get_order_status(input: unknown) {
      return desk().external.get_order_status(input);
    },
    async place_print_order(input: unknown) {
      const args = actions.place_print_order.parse(input);
      const result = await desk().joinCommit(args);
      check();
      return result;
    },
  });
}
