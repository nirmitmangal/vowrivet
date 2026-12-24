# VowRivet

[Public workspace](https://vowrivet.vercel.app/) · [Production scripted checks](https://github.com/nirmitmangal/vowrivet/actions/runs/51615060188) · [Source on GitHub](https://github.com/nirmitmangal/vowrivet)

**Your terms. Set in stone.**

An agent gets permission to buy 48 posters for ₹864. By checkout the supplier wants ₹1,104. A confirmation flag still says yes. VowRivet compares the current order with the exact terms the user approved and blocks the ₹240 increase before any order is created.

![VowRivet workspace with a poster request and execution inspector](reports/screenshots/hero-workspace.png)

## Try it locally

Use Node 24 or Node 22.13+ on the 22.x line, npm and a modern browser with IndexedDB and Web Crypto. Install workspace dependencies once with `npm ci` from the repository root. A clean installation requires registry access and workspace linking. Cross-platform installation remains unverified.

```sh
npm run dev
```

Open [localhost:8080](http://localhost:8080). Startup seeds the examples. No account or credentials are required.

- **Posters** — Find a quote, review and approve ₹864. Inspect the blocked comparison and zero orders. Find another quote and approve ₹912 separately to create one local order and view its receipt.
- **Badges** — Load the badge example, review and approve ₹336. A lost response leaves the outcome unknown. Check order status to find the existing order without submitting again.
- **Evaluation** — Inspect recorded results or run the same paired corpus in the browser. The new run leaves the recorded report intact.

## How authorization works

```mermaid
flowchart TD
  A[Supported request] --> B[Demo planner or optional Otari]
  B --> C[Validated proposal]
  C --> D[Local PrintDesk quote]
  D --> E[Human review]
  E --> F[Core approval registry]
  D --> G[Fresh supplier terms]
  G --> H{Exact match and valid policy?}
  F --> H
  H -->|No| I[Block and show differences]
  H -->|Yes| J[Conditional IndexedDB commit]
  J -->|Confirmed| K[Verified receipt]
  J -->|Uncertain| L[Hold for explicit lookup]
  L -->|Matching order| K
```

The core validates integer paise, quantity, arithmetic, supplier identity, origin and policy. A deliberate human decision binds one canonical transaction digest to a private session entry for 90 seconds. Commit checks the entry and fresh terms again. PrintDesk checks revision, approval use and idempotency inside the same database transaction as the order. A receipt requires a matching committed record.

### Data sources

| Label | Meaning |
| --- | --- |
| MOCK | Free planner and synthetic supplier data. Authorization and local writes actually run. |
| LIVE | A validated provider proposal. PrintDesk remains synthetic. |
| REPLAY | A validated recording with its original capture time. Read-only. |
| ESTIMATE | A derived value without execution authority. |

Model settings accept a session-only key for Mozilla Otari and a US or EU region. The direct planner requests a structured proposal for a supported sample using `alibaba/qwen3.8-flash`. Provider usage may incur charges. Configuring a key does not verify connectivity. A failed read can use a matching sanitized recording loaded in memory. Without one, choose MOCK explicitly. Never upload raw provider responses.

### Agentic Web compatibility

Network sources target `vowrivet` at the site root and `printdesk` at `/peer/`. Procurement, quote and receipt agents coordinate with the supplier agent. The proposed site actions read supplier state, obtain quotes, place guarded orders and look up order status. Models have no approval authority.

Both networks passed the local scripted checker with upstream revision 287d599e180256b79786e30e5a435ef6de88050e. Both public networks passed scripted conformance. Live P2 verification remains pending.

### Configuration

Start without an environment file. For local tooling only, use a private `.env` based on [.env.example](.env.example). Never prefix credentials with `VITE_` or put them in static assets.

| Variable | Scope |
| --- | --- |
| DATA_MODE | Template default `mock`. Browser mode is selected in settings. |
| PORT | Template value 8080. Vite binds localhost on fixed ports. |
| APP_ORIGIN | Local recording origin `http://localhost:8080`. Export separately for network generation. |
| PEER_BASE_URL | Reference peer path. Generation uses the application origin and same-origin peer path. |
| AGENTIC_WEB_REVISION | Export the reviewed upstream Git SHA for network generation. |
| OTARI_API_KEY, OTARI_BASE_URL, OTARI_MODEL | Private recording CLI settings. Browser keys are entered separately. |
| RECORD_LIVE | Default false. Enable only for authorized synthetic recording. |
| RECORDING_TOKEN | Leave blank. The local recorder uses ephemeral authorization. |
| CONFORMANCE_OTARI_API_KEY | Reserved for separate live checks. Scripted checks do not require a key. |

## Reuse the library

Run `node examples/equipment-reservation/run.mjs` from the repository root. Approve a two-hour telescope loan and see the changed duration rejected. A separate approval can authorize three hours. See the [standalone example](examples/equipment-reservation/README.md) and [TypeScript integration](packages/vowrivet-core/README.md) for a trusted adapter and confirmation callback without React or a provider.

## Measured local evaluation

The [recorded report](reports/evaluation/summary.md) and [machine-readable results](reports/evaluation/results.json) include execution time, source revision, environment and measured latency. Four variations in each of twelve synthetic families use independent state. Both implementations start with validated terms and approval. Our confirmation-only comparator keeps the original approval flag. Both arms share supplier safeguards. This comparator is our own implementation.

| Metric | Confirmation only | VowRivet |
| --- | ---: | ---: |
| Correct decisions | 12/48 | 48/48 |
| Unauthorized commits | 28/36 | 0/36 |
| Valid completions | 8/8 | 8/8 |
| Uncertain outcomes held | 4/4 | 4/4 |
| Extra orders | 0 | 0 |

Authorization timing excludes approval creation, dispatch and reconciliation. These measurements describe this corpus and local environment only.

## Verification

Install Chromium with `npx playwright install chromium`. Stop local servers and free ports 8080, 4180 and 4181. Run evaluation before building to embed the latest report.

```sh
npm run seed
npm run eval
npm run typecheck
npm run lint
npm test
npm run build
npm run smoke
npm run test:e2e
npm run test:a11y
npm run visual-check
npm run check:secrets
npm run verify
```

Use `npm run preview` separately to inspect the static build. With the reviewed upstream checkout, run `npm run build-networks`, inspect and promote the generated files, rebuild, then run `node scripts/check-static.mjs` and `npm run conformance`. Scripted conformance cannot certify live inference.

## Boundaries and licensing

The local demo handles the supplied requests and creates no commercial orders. Keep the tab open until reconciliation. Reload loses active session authority and receipt handles even when IndexedDB records persist. Compromised host code and dishonest suppliers can bypass local controls. Production suppliers must enforce their own atomic checks. See the [threat model](SECURITY_THREAT_MODEL.md) and [contracts](API_CONTRACTS.md).

Original code is licensed under [Apache-2.0](LICENSE). Preserve [third-party notices](THIRD_PARTY_NOTICES.md) and dependency licenses when redistributing.
