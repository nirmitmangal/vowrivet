import { openDB, type DBSchema } from "idb";
import {
  OrderRecord,
  ConfirmedRollback,
  Transaction,
  id,
  utc,
  place,
} from "../../packages/vowrivet-core/src/types";
import { canonical } from "../../packages/vowrivet-core/src/canonical";
import type { z } from "zod";

type Order = z.infer<typeof OrderRecord>;
type Offer = { terms: Transaction; expires: number };
interface Schema extends DBSchema {
  quotes: { key: string; value: Offer };
  orders: { key: string; value: Order };
  used: { key: string; value: string };
  keys: { key: string; value: string };
}
function deny(): never {
  throw new ConfirmedRollback();
}
function current(offer: Offer | undefined, now: number) {
  if (
    !offer ||
    !Number.isFinite(now) ||
    !Number.isSafeInteger(offer.expires) ||
    now >= offer.expires
  )
    deny();
  return Transaction.parse(offer.terms);
}

// Only the trusted demo supplier owns this handle. No model-facing mutation entry point.
export async function openLedger(name: string, now: () => number) {
  const db = await openDB<Schema>("vowrivet.printdesk." + name, 1, {
    upgrade(db) {
      db.createObjectStore("quotes");
      db.createObjectStore("orders");
      db.createObjectStore("used");
      db.createObjectStore("keys");
    },
  });
  return {
    async publish(value: Transaction, validUntil: string) {
      const terms = Transaction.parse(value);
      const offer = { terms, expires: Date.parse(utc.parse(validUntil)) };
      const tx = db.transaction("quotes", "readwrite");
      const previous = await tx.store.get(terms.quoteId);
      if (previous && previous.terms.quoteRevision >= terms.quoteRevision)
        deny();
      await Promise.all([tx.store.put(offer, terms.quoteId), tx.done]);
    },
    async readCurrent(quoteId: string) {
      return current(await db.get("quotes", id.parse(quoteId)), now());
    },
    async lookup(key: string) {
      const tx = db.transaction(["keys", "orders"]);
      const orderId = await tx.objectStore("keys").get(id.parse(key));
      if (!orderId) return null;
      return OrderRecord.parse(await tx.objectStore("orders").get(orderId));
    },
    async commitConditional(
      input: z.infer<typeof place>,
      snapshot: Transaction,
      guard?: () => boolean,
    ) {
      const request = place.parse(input);
      const expected = Transaction.parse(snapshot);
      if (
        !guard ||
        request.quoteId !== expected.quoteId ||
        request.expectedQuoteRevision !== expected.quoteRevision
      )
        deny();
      const orderId = crypto.randomUUID();
      // IndexedDB serializes competing writers across connections. Await only IDB
      // requests inside the transaction, never fetch, Web Crypto, or a UI prompt.
      const tx = db.transaction(
        ["quotes", "used", "keys", "orders"],
        "readwrite",
        { durability: "strict" },
      );
      try {
        const [offer, used, key] = await Promise.all([
          tx.objectStore("quotes").get(request.quoteId),
          tx.objectStore("used").get(request.approvalId),
          tx.objectStore("keys").get(request.idempotencyKey),
        ]);
        const time = now();
        const terms = current(offer, time);
        if (
          used ||
          key ||
          terms.totalMinor > terms.budgetMinor ||
          canonical(expected) !== canonical(terms)
        )
          deny();
        const order = OrderRecord.parse({
          orderId,
          transaction: terms,
          approvalId: request.approvalId,
          idempotencyKey: request.idempotencyKey,
          committedAt: new Date(time).toISOString(),
          status: "committed",
        });
        if (guard() !== true) deny();
        await Promise.all([
          tx.objectStore("used").add(orderId, order.approvalId),
          tx.objectStore("keys").add(orderId, order.idempotencyKey),
          tx.objectStore("orders").add(order, orderId),
          tx.done,
        ]);
        return order;
      } catch {
        try {
          tx.abort();
        } catch {
          /* already aborted or completed */
        }
        try {
          await tx.done;
        } catch {
          deny();
        }
        throw new Error("EXECUTION_UNKNOWN");
      }
    },
    count: () => db.count("orders"),
    close: () => db.close(),
  };
}
