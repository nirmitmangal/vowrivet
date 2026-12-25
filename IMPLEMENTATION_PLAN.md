# Delivery ledger
80 hours total. Internal cutoff 2027-01-09 16:00 UTC. Official 2027-01-11 16:00 UTC. Gate each stage before advancing.

| Stage | Hours | Dependency and exit |
|---|---:|---|
| 0 Foundation (open) |8|Typed workspace, boot, docs, pinned official example and compatibility evidence. Human gate.|
| 1 Mock frontend |14|Approved contracts → accessible mock views, seam, keyboard and projector review|
| 2 Enforcement and sponsor adapters |20|Mock flows and verified upstream → TDD core, conditional ledger, real runtime adapters, 48-case evidence and delta review|
| 3 Live wiring and deployment |14|Reviewed deltas → verified transport, redacted dev recording, authorized static publish and public checker|
| 4 Final delivery |12|Public proof → screenshots, license audit, narration, timed video and submission checklist|
| Recovery |12|Reserve for spec drift, provider CORS and reliability. Do not allocate to new features.|

Stage 0 blockers tracked in SPEC_COMPATIBILITY.md. Keep later paths reserved until meaningful code exists.

## Stage 0 evidence
Windows Node 24.22.3, npm 11.19.1. Cached tarballs installed locally without workspace linking after symlink EPERM. Restored workspace manifests. npm ci rejected missing optional platform entries. Regenerate and validate the lock online. Git init denied at .git. No commit, deployment or sponsor runtime. System font fallbacks only.

Local evidence from individual checks: dev seed and browser boot, strict typecheck, five Vitest cases, production build, heuristic secret scan, 375×812 smoke, inspected 1440×900 and 1920×1080 captures, Playwright boot and axe on built preview. No release certification. Stage 0 remains open.

## Stage 2 human gate
Local engine, atomic PrintDesk ledger, evaluation and proposal recording code delivered independently of the mock UI. Reproduce with npm test, node scripts/ledger-test.mjs and npm run eval. See reports/evaluation/summary.md for actual measurements. Official generated artifacts, runtime composition limits across sponsor calls, conformance and authorized inference remain open. No production activation.

## Stage 3 human gate
Local browser authorization uses core and IndexedDB with synthetic PrintDesk data. Keep the tab open until reconciliation. Reload loses active session handles. Browser evaluation runs independently of the recorded report. Replay is read-only. The standalone example runs with node examples/equipment-reservation/run.mjs.
Release remains blocked on the official bundle and checker, peer and provider verification and explicit publication authorization. Follow SPEC_COMPATIBILITY.md before deployment.

## Stage 5 recovery checkpoint
Clean installation, licensed fonts, audited upstream generation, official browser conformance and independent review precede publication. See RELEASE_RECOVERY.md. Deployment needs separate authorization.

## Stage 6 release gate
Registered action handoff implemented. Restore registry and upstream access, run the clean installer and compare specifications before pinning. Follow RELEASE_RECOVERY.md. No public action authorized.

## Recovery completion evidence
- Duplicate nested extraction preserved and excluded from lint/test discovery and Git.
- VowRivet and PrintDesk HOCON templates include grounding, partner and CRUSE rules with no generator warnings.
- Official bundle `generated-J0n7UO` generated from upstream SHA `287d599e180256b79786e30e5a435ef6de88050e`.
- Official scripted conformance: PASS for `/` and `/peer/`; P2 real-model request deliberately skipped.
- Complete `npm run verify`: PASS, including unit, E2E, accessibility, visual, conformance and static checks.
- Public deployment and live paid inference remain blocked on explicit authorization.

## Pre-submission checks
Production before patch showed 24 MOCK labels including block (3.9 ms), allow (4.9 ms) and commit (44 ms). Drift produced zero orders, reapproval one, lost response resolved to one. Checked 390x844, 768x1024, 1440x900 and 1920x1080. Embedded mobile overflow reproduced at 568px inside 343px and corrected locally. Build, typecheck, lint, 38 unit, 3 synthetic trace, 9 workspace browser and 2 accessibility tests passed. Secret scan passed. Official revision 287d599e180256b79786e30e5a435ef6de88050e passed file checks but scripted page checks stopped at browser startup. Live P2, independent review and release remain pending. No paid inference.
