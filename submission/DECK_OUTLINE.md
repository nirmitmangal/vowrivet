# VowRivet | Seven slides

## 1. What did your agent hear when you said yes?

- A campus club asks for 48 exhibition posters.
- The buyer authorizes a particular order. The supplier can still change it.

**Visual** — Crop `reports/screenshots/hero-workspace.png` around the request and ₹1,000 limit.

## 2. The printer raised the price from ₹864 to ₹1,104

- Revision 8 adds ₹240 and exceeds the cap by ₹104.
- The synthetic supplier’s ledger shows zero orders.

**Visual** — `reports/screenshots/price-change-blocked.png`, with the price rows and order count visible together.

## 3. Each approval covers one set of terms

- Bind the reviewed quote to a single-use approval for 90 seconds.
- Compare current terms at commit. Ask again even when the revised total is below budget.
- Fresh consent for ₹912 produces one receipt.

**Visual** — Place `reports/screenshots/approval-document.png` beside `reports/screenshots/verified-receipt.png`, labeling the two different revisions.

## 4. Where the Open Agentic Web would connect

- The demonstrated browser path uses a deterministic planner, local authorization and IndexedDB.
- The official runtime and PrintDesk peer path await verification.

**Visual** — Draw solid arrows from planner to human review to core to supplier ledger. Above the planner, connect the VowRivet network to the PrintDesk peer with a dashed line labeled “Unverified integration”.

## 5. Zero prohibited commits in 36 synthetic challenges

- Our confirmation-only baseline committed 28. VowRivet committed zero.
- Both completed eight valid orders and reconciled four uncertain outcomes.
- Decision accuracy across all cases was 12/48 versus 48/48.

**Visual** — `reports/screenshots/evaluation.png` with methodology and timing visible.

## 6. The same library guards a telescope booking

- The astronomy club approves two hours with an eight-inch Dobsonian.
- A three-hour substitution fails. Fresh approval permits one local booking.

**Visual** — Draw a two-branch diagram from the approved reservation. Label the first branch “Duration changed · blocked” and the second “New approval · booked”. Caption it `examples/equipment-reservation/`.

## 7. Bring one changed term to the test suite

- Try the Apache-2.0 library and contribute a supplier adapter or regression case.
- Next milestones include verified browser composition and supplier-side enforcement.

**Visual** — Draw a contribution loop from reproducible case to adapter test to shared benchmark and back to the next case.
