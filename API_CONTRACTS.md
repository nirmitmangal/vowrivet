# V1 contract
Authoritative strict Zod fields and types live in packages/vowrivet-core/src/types.ts and src/shared/schemas.ts. Constants and event names live in src/shared/constants.ts and events.ts. All money is safe nonnegative integer paise. Positive quantities, exact product and UTC ISO timestamps with Z (up to milliseconds). No rounding or conversion. Reject unknown keys.

DATA_MODE mock | live | replay maps to simulated-mock | live | recorded-replay. Mark estimates derived-estimate. Envelope<T> = {data,meta}. ErrorEnvelope = {error:{code,message},meta}. Metadata carries provenance, capturedAt, latencyMs, requestId and nullable toolId. Never infer live from a replay. Decision allow | block | hold. Only allow maps to allowed=true. Unknown is hold pending reconciliation.

Public signatures (Stage 2 implementation)
- createVowRivet(transaction, policy) → Promise<Approval>
- evaluateVowRivet(approval, currentTransaction) → Promise<AuthorizationDecision>
- commitVowRivet(approval, currentTransaction, adapter) → Promise<Receipt>

Retrieve approval, active policy and identity independently by protected context. Validate nonce, policy revision, digest, single use, freshness and 90s expiry. Hash UTF-8 RFC 8785 canonical flat V1 fields with SHA-256 to lowercase hex. A digest is not authority. Reject invalid calls, return diffs for changed terms, issue receipts only after confirmed writes. Adapter readCurrent, commitConditional and lookup must validate outputs.

| Action | Strict input | Success data |
|---|---|---|
|get_supplier_state|supplierId|SupplierState|
|get_print_quote|sku, quantity, destinationId|SupplierQuote|
|place_print_order|approvalId, quoteId, expectedQuoteRevision, idempotencyKey|OrderRecord|
|get_order_status|idempotencyKey|OrderRecord or null|

Example get_print_quote input `{"sku":"A3","quantity":48,"destinationId":"SAC"}`. A null lookup never authorizes retry. Future POST /__dev/recording accepts sanitized Recording only on opted-in local development with matching Origin and token. No production handler. Otari transport unresolved.

## Browser action handoff
The root get_print_quote creates at most one workspace proposal per binding. The peer exposes catalogue reads only. Root actions are scoped to the top-level secure workspace, current workflow generation and host-owned callback. Input never grants authority. A trusted approval click dispatches through the existing conditional handler. place_print_order can join that matching dispatch once, without starting a write. Reconciliation remains explicit. Unverified agent submissions use synthetic supplier provenance.

## Transaction trace provenance
Trace events add local for workflow and authorization, indexeddb for acknowledged commits or reconciled orders, and browser-tool for validated quote handoff and return. Supplier quotes remain simulated-mock. An unknown result is never a verified commit. The planner envelope stays unchanged. Browser OpenRouter evidence requires a successful nonmock model response and a matching website quote tool span under the same active agent. Only provider, filtered model name, measured duration and capture time cross from inference telemetry. This is diagnostic evidence only and cannot authorize a write.
