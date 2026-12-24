import { openLedger } from "../services/ledger";
import type { TransactionAdapter } from "../../packages/vowrivet-core/src/types";

// Keep publish and the adapter private to the session owner. A browser host
// with arbitrary code execution can bypass this local demonstration.
export async function openPrintDesk({
  database = "demo",
  now = Date.now,
  loseResponse = false,
}: { database?: string; now?: () => number; loseResponse?: boolean } = {}) {
  const ledger = await openLedger(database, now);
  const adapter = {
    readCurrent: ledger.readCurrent,
    lookup: ledger.lookup,
    async commitConditional(
      ...args: Parameters<typeof ledger.commitConditional>
    ) {
      const order = await ledger.commitConditional(...args);
      if (loseResponse) throw new Error("EXECUTION_UNKNOWN");
      return order;
    },
  } satisfies TransactionAdapter;
  return {
    adapter: Object.freeze(adapter),
    publish: ledger.publish,
    count: ledger.count,
    close: ledger.close,
  };
}
