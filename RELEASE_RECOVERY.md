# Stage 5 release recovery

Use Windows PowerShell from a new extracted source folder. Use Node 24, npm 11, Git, Chromium and a network that can resolve registry.npmjs.org and github.com. Do not relax execution policies or TLS settings. No script publishes or pays for model calls.

## 1. Reproduce installation and Git

The existing package-lock.json omitted optional platform packages including Tailwind oxide. Clean npm ci in a temporary copy failed with EUSAGE. Registry ping and Fontsource resolution failed with ENOTFOUND. Browser probes found zero matching loaded faces and zero external requests. System fallbacks are still active. Git initialization failed with permission denied on .git. Use a normal writable local folder.

```powershell
node -v
npm.cmd -v
git --version
git init
.\scripts\windows-recovery.ps1 -Step Install
```

Install builds a new lock in a clean temporary copy with the exact existing direct dependencies and npm-resolved Fontsource v5 packages pinned by npm. It validates clean installation, typecheck, lint, tests, build and local font loading before copying manifests and reinstalling in the extracted folder. Review the new lock. npm ci replaces node_modules. The font installer requires OFL license files and WOFF2 headers. If a package's license metadata differs, inspect it before proceeding. Never hand-edit integrity hashes.

## 2. Resolve the official dependency

Git and codeload both failed DNS. The documentation was accessible separately. No SHA is verified here. The script compares the opening candidate with fetched main. Inspect commit dates, releases, specification, pizza sample, action registry, provider handling, bridge, runtime and checker. Verify whether the opening commit actually corresponds to the competition rules. Review upstream code before executing it.

```powershell
.\scripts\windows-recovery.ps1 -Step Inspect
$sha = Read-Host 'Reviewed full commit SHA'
git -C vendor/agentic-web show "${sha}:docs/worldwide_agentic_web_mvp_spec.md"
git -C vendor/agentic-web show "${sha}:conformance/README.md"
git -C vendor/agentic-web ls-tree -r --name-only $sha | Select-String 'pizza|runtime/index.js|site-actions.js|build_network.mjs'
.\scripts\windows-recovery.ps1 -Step Generate -Revision $sha
$bundle = (Get-ChildItem networks -Directory -Filter 'generated-*' | Sort-Object LastWriteTime -Descending | Select-Object -First 1).Name
Get-ChildItem "networks/$bundle" -Recurse
```

Confirm the successful generator output directory matches $bundle. Review manifest, links, model, CSP, storage, origin, read projection, licenses and generated discovery. Check that the pinned runtime exports the boot and action registration interfaces in src/runtime/bootstrap.ts. Confirm it does not save user credentials or send provider requests in the free demo. Do not enable an incompatible build. The app loads the assistant when both resource sets exist. The registered get_print_quote now passes supported proposals into the workspace. Verify this with the actual pinned runtime. The Playwright registry harness alone cannot prove official orchestration. The bridge reads synthetic catalogue terms only. All executable orders remain under the trusted workspace handler.

```powershell
node scripts/promote-networks.mjs $bundle $sha http://localhost:8080
npm.cmd run build
node scripts/check-static.mjs
$env:CHROME = node -p "require('playwright').chromium.executablePath()"
.\scripts\windows-recovery.ps1 -Step Verify
```

Close any server on 8080 before verification. The checker runs from vendor/agentic-web against / and /peer/ with --local-site --scripted-only. Read reports/conformance/scripted.txt. A missing checker is a failed prerequisite. A scripted pass does not demonstrate live inference. Inspect actual tool calls, peer response and order records in a fresh browser. Never edit the checker. See [official checker](https://github.com/cognizant-ai-labs/agentic-web/blob/main/conformance/README.md) and [runtime integration](https://github.com/cognizant-ai-labs/agentic-web/tree/main/skills/agentify-website).

## 3. Optional authorized live checks

No local .env or genuine replay was present. Verification returned RECORDING_UNAVAILABLE. Sign in to [Otari](https://otari.ai) and use the organization's API keys controls to create an inference:run key with minimal privileges. Check access and cost for alibaba/qwen3.8-flash before use. Use the US endpoint below or https://eu.api.otari.ai/api/v1 for an EU account. The adapter posts to /chat/completions with bearer authentication and validates proposals. See the [API reference](https://github.com/mozilla-ai/otari/blob/main/docs/api-reference.md). Never use a master credential.

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
git check-ignore .env
notepad .env
```

Stop if Git does not ignore .env. In the editor set OTARI_API_KEY privately, OTARI_BASE_URL=https://api.otari.ai/api/v1, OTARI_MODEL=alibaba/qwen3.8-flash, APP_ORIGIN=http://localhost:8080 and RECORD_LIVE=true. Only after authorizing inference run the following with the dev server stopped.

```powershell
npm.cmd run record -- --live poster
npm.cmd run record -- --verify poster
npm.cmd run check:secrets
Get-ChildItem fixtures/recorded
```

Inspect each file locally. Reject credentials, headers, emails, free text, hidden reasoning or extraneous identifiers. Turn RECORD_LIVE off and remove the key when done. Start npm.cmd run dev, select REPLAY in Model settings, load the verified file and compare capturedAt. No network calls or approval should be possible from replay. A separately authorized LIVE request uses the password field in a fresh draft. Check a successful structured proposal, actual model ID, source label and provider failure state without saving network headers.

For a separately authorized live checker run start npm.cmd run preview -- --port 8080 in another terminal. Use PowerShell 7 and a fresh session with no other provider credentials.

```powershell
Set-Item -Path Env:CONFORMANCE_OTARI_API_KEY -Value (Read-Host 'Local inference key' -MaskInput)
Push-Location vendor/agentic-web
try { node conformance/check_site.mjs http://localhost:8080/ --local-site }
finally { Pop-Location; Remove-Item Env:CONFORMANCE_OTARI_API_KEY }
```

Confirm the report explicitly shows a successful real model request. Do not publish raw logs.

## 4. Review and release gate

CodeRabbit was signed out and codex review lacked a trusted repository. Run the following locally after inspecting the full index. The commit step stops for confirmation. Run codex review --uncommitted in the second terminal while the staged changes are present. Fix genuine findings first.

```powershell
.\scripts\windows-recovery.ps1 -Step Commit
```

For production use a separate clean copy before promotion. Repeat Generate with -Origin $origin where $origin is the exact approved HTTPS origin without a trailing slash. Pass the same origin to promote-networks.mjs. Check generated JSON and HOCON references for localhost. Vercel uses npm run build and dist. Do not configure provider keys or recording variables on Vercel. After explicit preview approval and project linking only, run npx vercel deploy --yes. Verify the returned origin, signed-out HTTPS, CORS and both network paths. Run node conformance/check_site.mjs $origin --scripted-only and the peer equivalent from the upstream root. Test independent-origin composition separately. No deployment is authorized yet.
