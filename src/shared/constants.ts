export const networks = ["vowrivet", "printdesk"] as const;
export const agents = [
  "procurement_agent",
  "quote_agent",
  "printdesk_agent",
  "receipt_agent",
] as const;
export const views = ["#/workspace", "#/receipts", "#/evaluation"] as const;
export const scenarios = [
  "SCN_PRICE_DRIFT",
  "SCN_UNKNOWN_OUTCOME",
  "SCN_POLICY_BENCHMARK",
] as const;
