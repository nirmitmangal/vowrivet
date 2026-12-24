# Stage 4 local release review

Release blocked. No public action, paid model test or submission.

| Check | Status | Evidence or limitation |
|---|---|---|
| Contract synchronization | PASS | Local typed interfaces compile and validation tests pass |
| Official API compatibility | UNVERIFIED | No audited runtime checkout |
| No placeholder content | UNVERIFIED | Sponsor-generated assets absent |
| Real authorization enforcement | PASS | Browser checks inspect IndexedDB orders |
| Governor alignment | UNVERIFIED | Release checks incomplete, Git metadata unavailable |
| Core unit tests | PASS | 37 tests across local unit suite |
| Browser journey tests | PASS | Eight journeys and one separate demo-control regression |
| Accessibility | PASS | Two automated tests, limited coverage, no certification |
| Typed provenance | PASS | Quote mode locked outside draft, replay read-only |
| Secret protection | UNVERIFIED | Local scan and browser canary passed, Git history unavailable |
| Official conformance | FAIL | Checker missing. Neither scripted nor live tests ran |
| Actual evaluation | PASS | See ../reports/evaluation/summary.md |
| Pitch timing | UNVERIFIED | Script estimated only |
| Deployment | UNVERIFIED | No approved URL |
| Competition artifacts | FAIL | Local drafts and captures ready. Public links and entrant video pending |

## Reproduction

Use Ctrl/Cmd+Shift+D for Demo Control. Start in MOCK, toggle Pitch Mode and close the dock with the same shortcut. Only the approval document accepts consent. Keep the tab open through reconciliation. The recorded evaluation and browser run are separate measurements.

Clean npm ci failed in isolated Windows staging due to missing optional platform dependencies. Regenerate and review the lockfile with registry access before claiming reproducibility. npm run verify used installed modules and stopped at conformance. The separate static check passed basic MIME and recording-route checks but failed on missing official resources. See ../SPEC_COMPATIBILITY.md for the required upstream checkout. Provide a writable Git repository before committing. No live integration or genuine recorded response was verified.
