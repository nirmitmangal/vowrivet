# Browser boundaries
Stage 0 renders a validated seed. Target flow follows.

React views → Zustand workflow state → workflow service → runtime and typed actions. TanStack Query caches read results only. The ledger owns authority. Adapters select mock, live or replay and isolate Otari and PrintDesk. Recorder, sanitizer and telemetry receive only allowlisted events. Never execute a write from replay.

Author Neuro SAN HOCON and manifest pairs in networks/. Official tools generate root and peer public assets. Serve Vite dist statically on Vercel. Derive root from location.origin and peer with new URL('/peer/', location.origin). Same-origin paths share trust and storage. Never accept model-specified origins. No production proxy. Model calls require verified browser transport.

@vowrivet/core owns versioned primitives, digest and API types independent of React. Future approval, policy, evaluate, commit and receipt modules use trusted injected stores. Browser IndexedDB transaction across approvals, supplier and orders must check fresh terms, consume authority and insert once using a unique key. Compute crypto before opening the transaction and compare stored version and full fields inside it. External providers must independently guarantee conditional writes or refuse execution.

Limits per workflow in src/runtime/limits.ts. Pause for human approval outside active workflow timeout without extending absolute approval expiry. Bound nested calls using one shared counter.
