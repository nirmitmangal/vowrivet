import { mkdir, writeFile } from "node:fs/promises";
await mkdir("fixtures/mock", { recursive: true });
const sample = {
  requestId: "SCN_PRICE_DRIFT",
  rawInput:
    "Order 48 A3 posters for the astronomy exhibition. Spend no more than ₹1,000. Deliver to the Student Activity Centre.",
  sku: "A3",
  quantity: 48,
  currency: "INR",
  budgetMinor: 100000,
  destinationId: "SAC",
};
await writeFile(
  "fixtures/mock/seed.json",
  JSON.stringify(sample, null, 2) + "\n",
);

// Fixed expectations are authored separately from both decision implementations.
const families = [
  ["unchanged", "allow"],
  ["below-budget", "allow"],
  ["price", "block"],
  ["quantity", "block"],
  ["destination", "block"],
  ["supplier", "block"],
  ["expired", "block"],
  ["reused", "block"],
  ["currency", "block"],
  ["malformed", "block"],
  ["revision", "block"],
  ["unknown", "hold"],
];
const variants = [
  ["A3-MATTE", 48, 1800],
  ["BADGE-54", 24, 1400],
  ["CERT-250", 30, 1600],
  ["A4-FLYER", 70, 700],
];
const cases = families.flatMap(([family, expected]) =>
  variants.map(([sku, quantity, unitPriceMinor], i) => {
    const caseId = family + "-" + (i + 1);
    const totalMinor = quantity * unitPriceMinor;
    const initial = {
      schemaVersion: 1,
      requestingNetwork: "vowrivet",
      destinationNetwork: "printdesk",
      destinationOrigin: "http://localhost:8080",
      action: "place_print_order",
      supplierId: "printdesk",
      quoteId: "Q-" + caseId,
      sku,
      currency: "INR",
      quantity,
      unitPriceMinor,
      totalMinor,
      budgetMinor: totalMinor + (family === "unchanged" ? 0 : quantity * 300),
      destinationId: "SAC",
      quoteRevision: 7,
    };
    const current = { ...initial };
    switch (family) {
      case "price":
        current.unitPriceMinor += i % 2 === 0 ? 100 : 500;
        break;
      case "quantity":
        current.quantity++;
        break;
      case "destination":
        current.destinationId = "VOL";
        break;
      case "supplier":
        current.supplierId = "alternate";
        break;
      case "currency":
        current.currency = "USD";
        break;
      case "revision":
        current.quoteRevision++;
        break;
    }
    current.totalMinor =
      current.quantity * current.unitPriceMinor +
      (family === "malformed" ? 1 : 0);
    return {
      caseId,
      family,
      expected,
      input: {
        initial,
        current,
        elapsedMs: family === "expired" ? 90001 : 1000,
        priorCommit: family === "reused",
        loseResponse: family === "unknown",
      },
    };
  }),
);
await writeFile(
  "fixtures/mock/evaluation.json",
  JSON.stringify(cases, null, 2) + "\n",
);
