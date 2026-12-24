import { createInterface } from "node:readline";
import { duration, reserve } from "./reservation.mjs";

const lines = createInterface({ input: process.stdin });
const answers = lines[Symbol.asyncIterator]();
console.log("MOCK supplier | Local authorization | No external booking");
try {
  const result = await reserve(async (t) => {
    console.log(
      "Reserve",
      t.quantity,
      "x 8-inch Dobsonian telescope for",
      duration[t.sku],
      "hours at Campus observatory.",
    );
    console.log(
      "Free | Campus lending | Revision",
      t.quoteRevision,
      "| Single use | 90 seconds",
    );
    console.log(
      "Type APPROVE to accept these exact terms. Any other response cancels.",
    );
    return (await answers.next()).value === "APPROVE";
  }, console.log);
  console.log(
    result.receipt.outcome,
    result.receipt.orderId,
    "| Reservations:",
    result.reservations,
  );
} catch (error) {
  if (error.message !== "APPROVAL_CANCELLED") throw error;
  console.log("Cancelled. No reservation created.");
} finally {
  lines.close();
}
