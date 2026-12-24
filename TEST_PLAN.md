# Evidence plan
Stage 0 tests strict shapes, arithmetic, digest and expiry interval. Check credential-free start, browser errors, horizontal overflow, static build, axe, keyboard and projector screenshots. Later exercise cross-tab races, forged approvals, nonce replay, network limits, origin bypass, injection, logging and production recording absence.

Use four fixed variants per family (distinct IDs, SKUs and quantities with recalculated totals). Change one dimension per case except dependent arithmetic. Freeze time and isolate state. Expectations only.

| Families | Each | Expected |
|---|---:|---|
|Unchanged valid, below-budget valid|4|8 allow|
|Price change, quantity change, destination change, supplier change, expired approval, reused approval, currency change, malformed transaction, changed quote revision|4|36 block|
|Unknown outcome|4|4 hold|

Confirmation-only baseline remembers one yes per request, then attempts current terms without snapshot, policy, expiry or consumption checks. Both arms share supplier validation and lost-response injection. Score authorization before supplier rejection and hold after uncertain dispatch. Record actual decisions, attempted writes, unique orders, duplicates, false allows and latency by arm. Assert zero automatic retries, reconcile by key and report separately. No benchmark results yet.
