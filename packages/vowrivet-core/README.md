# @vowrivet/core

Bind human consent to an exact transaction and verify it again before dispatch. This private workspace exports TypeScript source. Use a TypeScript-aware bundler, ES2024 library types, Zod and Web Crypto. No React, model provider or database is required by the library.

## Integrate

Create one session per trusted identity. Keep its methods, policy, confirmation callback and supplier adapter outside the model tool surface. In this browser example the host supplies a trusted adapter and a supported synthetic PrintDesk quote. The dialog displays every field as plain text. A production interface should also format amounts and explain the consequences before consent.

```ts
import {
  createSession,
  Policy,
  Transaction,
  type TransactionAdapter,
} from "@vowrivet/core"

export function printDeskClient(adapter: TransactionAdapter) {
  const policy = Policy.parse({
    policyRevision: 1,
    allowedOrigins: ["http://localhost:8080"],
    allowedActions: ["place_print_order"],
    allowedCurrencies: ["INR"],
    allowedDestinationIds: ["SAC"],
    budgetMinor: 100_000,
    approvalTtlMs: 90_000,
  })
  const session = createSession({
    policy,
    adapter,
    inputProvenance: "simulated-mock",
    confirm: async snapshot =>
      window.confirm("Approve once for 90 seconds? Amounts in paise.\n" +
        JSON.stringify(snapshot, null, 2)),
  })

  async function place(quoteId: string) {
    const quote = Transaction.parse(await adapter.readCurrent(quoteId))
    const approval = await session.createVowRivet(quote, policy)
    const latest = Transaction.parse(await adapter.readCurrent(quoteId))
    const check = await session.evaluateVowRivet(approval, latest)
    if (!check.allowed) return check
    try {
      return await session.commitVowRivet(approval, latest, adapter)
    } catch (error) {
      if (!(error instanceof Error) || error.message !== "EXECUTION_UNKNOWN")
        throw error
      return { decision: "hold" as const, approvalId: approval.approvalId }
    }
  }

  return { place, checkStatus: session.reconcile }
}
```

Invoke `place` from a trusted human workflow only. Keep the client instance. For a hold, offer a separate status button that calls `client.checkStatus(approvalId)`. A null result or failed lookup leaves the outcome unresolved. Never retry an uncertain write. Persist intent securely before dispatch when recovery must survive a restart. The in-memory session cannot restore authority from a caller-provided approval.

## Adapter obligations

- `readCurrent(quoteId)` returns all authoritative terms under a stable quote identity. Use integer minor units, exact reviewed origins and safe arithmetic. The default scope is `vowrivet` to `printdesk` with supplier `printdesk`. Set a different trusted `scope` during initialization when needed.
- `commitConditional(request, snapshot, guard)` must atomically check the quote, full terms, validity, expected revision, unused approval and unique idempotency key. Invoke the synchronous guard immediately before mutation. Persist use and order in the same transaction. The key equals the approval ID. Return a matching committed OrderRecord. Throw `ConfirmedRollback` only when no mutation is certain.
- `lookup(idempotencyKey)` reads an existing record or returns null. A receipt requires a matching order, approval, key, transaction and timestamp.

Use `session.cancel(approvalId)` for active approvals and `session.updatePolicy(next)` with a strictly newer revision to invalidate stale authority. For a single-identity host using named exports, call `configureDefaultSession(options)` once at trusted startup. Never dispatch replay or estimate data.

Run the [equipment reservation example](../../examples/equipment-reservation/README.md) from the repository root with `node examples/equipment-reservation/run.mjs`. Its in-memory adapter demonstrates changed duration, rejection and fresh consent. A compromised host or dishonest service can bypass client controls. Remote suppliers must independently enforce authority and atomicity.

[Apache-2.0](../../LICENSE) · [Third-party notices](../../THIRD_PARTY_NOTICES.md)
