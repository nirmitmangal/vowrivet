import { z } from "zod";
import {
  actions,
  SupplierState,
  SupplierQuote,
  OrderRecord,
  Receipt,
  Approval,
  Transaction,
  type TransactionAdapter,
  type VowRivetAPI,
} from "../shared/schemas";
import { Budget } from "./budget";

type Read<K extends keyof typeof actions> = (
  args: z.infer<(typeof actions)[K]>,
  signal: AbortSignal,
) => Promise<unknown>;
interface Reads {
  state: Read<"get_supplier_state">;
  quote: Read<"get_print_quote">;
  status: Read<"get_order_status">;
}
type Place = z.infer<typeof actions.place_print_order>;

// Only the host can supply this closure. No approval creation or policy mutation on the tool surface.
export function trustedHandler(
  session: VowRivetAPI,
  adapter: TransactionAdapter,
  granted: Approval,
) {
  const a = Approval.parse(granted);
  let reserved = false;
  return async (input: Place) => {
    const p = actions.place_print_order.parse(input);
    if (
      reserved ||
      p.approvalId !== a.approvalId ||
      p.idempotencyKey !== a.approvalId ||
      p.quoteId !== a.transaction.quoteId ||
      p.expectedQuoteRevision !== a.transaction.quoteRevision
    )
      throw Error("DENIED_ACTION");
    reserved = true;
    const current = Transaction.parse(await adapter.readCurrent(p.quoteId));
    return session.commitVowRivet(a, current, adapter);
  };
}
export function createActions(
  reads: Reads,
  execute?: (p: Place) => Promise<Receipt>,
  budget = new Budget(),
) {
  return Object.freeze({
    async get_supplier_state(input: unknown) {
      budget.agent(1);
      const args = actions.get_supplier_state.parse(input);
      const state = SupplierState.parse(
        await budget.read((s) => reads.state(args, s)),
      );
      if (state.supplierId !== args.supplierId) throw Error("INVALID_INPUT");
      return state;
    },
    async get_print_quote(input: unknown) {
      budget.agent(1);
      const args = actions.get_print_quote.parse(input);
      budget.quote();
      const quote = SupplierQuote.parse(
        await budget.read((s) => reads.quote(args, s)),
      );
      if (quote.quantity !== args.quantity || quote.sku !== args.sku)
        throw Error("TERMS_CHANGED");
      return quote;
    },
    async get_order_status(input: unknown) {
      budget.agent(1);
      const args = actions.get_order_status.parse(input);
      const order = OrderRecord.nullable().parse(
        await budget.read((s) => reads.status(args, s)),
      );
      if (!order) return null;
      if (order.idempotencyKey !== args.idempotencyKey)
        throw Error("DENIED_ACTION");
      const { orderId, status, committedAt } = order;
      return { orderId, status, committedAt };
    },
    async place_print_order(input: unknown) {
      budget.agent(1);
      const args = actions.place_print_order.parse(input);
      budget.assertOpen();
      if (!execute) throw Error("DENIED_ACTION");
      return Receipt.parse(await execute(args));
    },
  });
}
