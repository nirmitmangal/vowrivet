# Threat model and implementation gates
Protect consent, budget, ledger, credentials and traces against malicious prompts, model output, peers, stale tabs and ambiguous networks. Stage 0 validates data shapes only.

- Parse every tool request and response. Bind network, supplier, action, destination, quantity, currency, price, budget and revision. Compare all fields inside the conditional commit. Reject stale quotes and policy changes even below budget.
- Model text, links and recordings are untrusted. Render escaped text, no dynamic code or HTML, no autonomous consent. Require explicit human action bound to trusted session identity. Never treat an approval object, hash, network label or URL path as authentication.
- Trusted registry owns immutable snapshots, random nonce, policy and 90s expiry. Fail closed on missing context or clock anomalies. Prevent replay across tabs with atomic consumption, version checks and a unique idempotency index.
- Record intent before dispatch. On lost response mark unknown, freeze write path and reconcile with read-only lookup by original key. Never automatically resend. Require provider atomicity or disable writes.
- Only exact reviewed HTTPS destinations and actions. Reject redirects, URL credentials, private/loopback/link-local addresses, metadata services and untrusted DNS. Development localhost is isolated. Browsers cannot reliably inspect DNS resolution. Disable arbitrary remote targets. CORS is not authorization.
- Never send credentials to peers, prompts, logs, storage or bundles. Session-only user key, reviewed provider only. Redact by allowlist before telemetry or recording. Enforce dev-only origin, token, size limit and opt-in. No production recording route.
- Bound depth 3, invocations 8, model requests 4, simultaneous remote calls 2, workflow 30s, model 12s, input 1000 characters, quotes 5, uncertain retries 0. Abort reads on timeout. Timed out writes become unknown.
- A compromised host, same-origin script, extension or device can alter local state and steal session credentials. This demo cannot provide independent remote attestation or resist host compromise.
