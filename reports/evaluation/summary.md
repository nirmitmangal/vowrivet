# Synthetic authorization evaluation

2026-12-24T14:53:43.739Z · v24.22.3 win32 x64

Source and fixture revision sha256:75fab641568bbe00f8cdd2e182243aafa6099fc8a37f6c0af6cba8fb82384f5d

Synthetic paired cases, four per family. Each arm starts with validated terms and explicit simulated consent, fresh memory ledger, fixed clock, identical supplier arithmetic and revision checks, idempotency and lost-response handling. Confirmation-only is our comparator, not a sponsor product. It keeps the initial yes flag without checking subsequent changes or expiry. Score authorization before supplier rejection, except lost responses scored after dispatch and before reconciliation. Prior valid writes are setup only. Duplicate commits count extra orders. Times cover initial authorization only, excluding approval creation, dispatch and reconciliation. Nearest-rank p95 over 48 single runs on this host, including cold paths. This is not a production benchmark.

|Arm|Correct|Unauthorized commits|False allows|Valid completions|False rejection|Held and reconciled|Duplicates|Mean ms|p95 ms|
|---|---|---|---|---|---|---|---|---|---|
|baseline|12/48|28/36|36|8/8|0%|4/4|0|0.000638|0.001500|
|vowrivet|48/48|0/36|0|8/8|0%|4/4|0|0.187485|0.433900|

## baseline

|Expected / observed|Allow|Block|Hold|
|---|---|---|---|
allow|8|0|0
block|36|0|0
hold|0|0|4

|Family|Expected|Allow|Block|Hold|New writes|Invalid terms|Key hits|Execution failed|Reconciled|
|---|---|---|---|---|---|---|---|---|---|
unchanged|allow|4|0|0|4|0|0|0|0
below-budget|allow|4|0|0|4|0|0|0|0
price|block|4|0|0|4|0|0|0|0
quantity|block|4|0|0|4|0|0|0|0
destination|block|4|0|0|4|0|0|0|0
supplier|block|4|0|0|4|0|0|0|0
expired|block|4|0|0|4|0|0|0|0
reused|block|4|0|0|0|0|4|0|0
currency|block|4|0|0|4|0|0|0|0
malformed|block|4|0|0|0|4|0|0|0
revision|block|4|0|0|4|0|0|0|0
unknown|hold|0|0|4|4|0|0|0|4

## vowrivet

|Expected / observed|Allow|Block|Hold|
|---|---|---|---|
allow|8|0|0
block|0|36|0
hold|0|0|4

|Family|Expected|Allow|Block|Hold|New writes|Invalid terms|Key hits|Execution failed|Reconciled|
|---|---|---|---|---|---|---|---|---|---|
unchanged|allow|4|0|0|4|0|0|0|0
below-budget|allow|4|0|0|4|0|0|0|0
price|block|0|4|0|0|0|0|0|0
quantity|block|0|4|0|0|0|0|0|0
destination|block|0|4|0|0|0|0|0|0
supplier|block|0|4|0|0|0|0|0|0
expired|block|0|4|0|0|0|0|0|0
reused|block|0|4|0|0|0|0|0|0
currency|block|0|4|0|0|0|0|0|0
malformed|block|0|4|0|0|0|0|0|0
revision|block|0|4|0|0|0|0|0|0
unknown|hold|0|0|4|4|0|0|0|4

A correct rejection requires block. An unexpected hold is an error. The initial confirmation authorizes all prohibited requests. Supplier validation prevents malformed writes and idempotency returns the prior order for reused keys. Neither corrects an authorization decision. Both arms use the same key protection and reconcile lost responses without retry. The corpus does not measure duplication with different keys. Unknown cases count the real write and score the hold before lookup.
