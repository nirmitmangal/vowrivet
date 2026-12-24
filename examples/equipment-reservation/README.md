# Astronomy club equipment reservation

Run from the repository root with Node 24 and the workspace dependencies installed.

```powershell
node examples/equipment-reservation/run.mjs
node --test examples/equipment-reservation/reservation.test.mjs
```

Type `APPROVE` after reviewing each prompt. The first consent covers one 8-inch Dobsonian telescope at the campus observatory for two hours. The synthetic supplier revises the free loan to three hours. The engine blocks the changed terms. Approve the revised duration to create one local booking, or decline to create none.

## Integration

1. Load the local `@vowrivet/core` source. Vite only transpiles TypeScript for this Node example. No listening server, React, Otari, or credentials are required.
2. Define trusted network identities and policy outside the planner. Restrict the action, supplier, origin, destination, currency and budget. Model each supported duration as a separate catalog SKU so the V1 digest binds duration while quantity stays one.
3. Give `createSession` an adapter that reads the authoritative offer by stable ID, looks up an existing booking by key and conditionally commits. Keep adapter access private. Check revision, full snapshot, uniqueness and the synchronous guard in the same mutation.
4. Supply a human confirmation callback. `createVowRivet` snapshots the terms. `evaluateVowRivet` reports changed fields and cancels stale consent. Obtain a new approval before calling `commitVowRivet`, which independently rechecks terms and returns a verified receipt.

The example uses one in-memory slot per process. Restarting loses bookings. Use durable transactions and unique keys across processes in a real supplier. For uncertain writes call `session.reconcile(approvalId)` without resubmitting. Only throw `ConfirmedRollback` for a known no-write outcome. A compromised host or dishonest supplier can bypass local controls.
