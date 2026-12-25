# Decisions
Use integer paise and UTC. V1 digest covers all flat transaction fields. Validate arithmetic independently of budget so an over-budget quote remains inspectable. Unknown execution is a hold, never evidence of zero orders. Use local synthetic operations for free judging. Keep live credentials optional and in memory. Do not publish placeholders for sponsor resources.

## Contract Deltas (Stage 2 → 3)

Stage 2 preserves the three public API signatures. TransactionAdapter.commitConditional requires a synchronous third guard checked inside the atomic write. Only ConfirmedRollback from the trusted supplier proves no write. Other dispatch failures hold until status lookup. Approval ID doubles as the synthetic idempotency key. Keep the trusted session and adapter private. Require a stable supplier quote key across revisions. Display-only revision suffixes must not create independent offers. Replay is proposal-only. Error codes now include recording absence, invalid recording, policy change, policy violation and cancellation. Before live wiring record old and new schema, compatibility, migration, tests and reviewer.

## Release recovery
Use the official generator only from a reviewed detached SHA. Keep the synthetic PrintDesk bridge read-only and exact-origin. Expose no session records or write authority to peers. The workspace remains the only path to human-approved local execution. The agent chat and direct proposal planner are separate paths until orchestration is proven. See RELEASE_RECOVERY.md.

## Stage 6
Bind registered callbacks to their own mount and invalidate on reset. Browser tests call the real action registry using synthetic arguments in an isolated development server. Only the upstream checker and a genuine model journey can establish official compatibility. Production promotion rejects loopback addresses in generated network JSON.

## Stage 6 recovery completion
Pinned upstream SHA `287d599e180256b79786e30e5a435ef6de88050e` was retained and the official network generator passed for VowRivet and PrintDesk. The latest promoted local bundle is `generated-J0n7UO`. Action schemas are normalized to the official runtime subset, both network mounts expose conformance input/send markers, and official scripted page checks pass for `/` and `/peer/`. Full local verification passes. Real-model P2 remains excluded until separately authorized credentials and spend are available. Public deployment remains unexecuted.

## Pre-submission verification
Keep model, action, synthetic terms, authorization and storage evidence separate. A configured key or a registered tool cannot establish inference. Use a container query for the embedded runtime below 591px. Keep upstream files intact.
