[CmdletBinding()]
param(
 [ValidateSet('Install','Inspect','Generate','Verify','Commit')][string]$Step='Install',
 [string]$Revision='',
 [string]$Origin='http://localhost:8080'
)
$ErrorActionPreference='Stop'
Set-StrictMode -Version Latest
Set-Location (Split-Path $PSScriptRoot -Parent)
$root=(Get-Location).Path
function Invoke-Checked([string]$Tool,[string[]]$Arguments){
 & $Tool @Arguments
 if($LASTEXITCODE -ne 0){throw "$Tool failed ($LASTEXITCODE). Stopping $Step."}
}
function Invoke-Project([string]$Name){Invoke-Checked 'npm.cmd' @('run',$Name)}
$vendor='vendor/agentic-web'
$remote='https://github.com/cognizant-ai-labs/agentic-web.git'
switch($Step){
 'Install' {
  # Run from the extracted source. Keep the original lock until a clean copy passes.
  $temp=Join-Path ([IO.Path]::GetTempPath()) ('vowrivet-'+[guid]::NewGuid())
  New-Item -ItemType Directory -Path $temp | Out-Null
  Write-Host "Clean test folder $temp"
  foreach($item in @('src','packages','tooling','tests','scripts','public','networks','prompts','examples','fixtures/mock','reports/evaluation','index.html','package.json','tsconfig.json','vite.config.ts','playwright.config.ts','eslint.config.js')){
    $target=Join-Path $temp $item
    New-Item -ItemType Directory -Force -Path (Split-Path $target -Parent)|Out-Null
    Copy-Item -LiteralPath $item -Destination $target -Recurse -Exclude 'node_modules','.env*','.git','*.log','generated-*'
  }
  Push-Location $temp
  try{
   Invoke-Checked 'npm.cmd' @('ping','--fetch-retries=0')
   Invoke-Checked 'npm.cmd' @('install','--package-lock-only','--ignore-scripts','--save-exact','--save-dev','@fontsource/newsreader@5','@fontsource/ibm-plex-sans@5','@fontsource/ibm-plex-mono@5')
   Invoke-Checked 'npm.cmd' @('ci')
   Invoke-Checked 'node' @('scripts/vendor-fonts.mjs')
   Invoke-Checked 'node_modules\.bin\playwright.cmd' @('install','chromium')
   foreach($name in @('seed','typecheck','lint','test','build')){Invoke-Project $name}
   Invoke-Checked 'node' @('scripts/check-fonts.mjs')
  }finally{Pop-Location}
  foreach($file in @('package.json','package-lock.json')){Copy-Item -LiteralPath (Join-Path $temp $file) -Destination $file}
  Invoke-Checked 'npm.cmd' @('ci')
  Invoke-Checked 'node' @('scripts/vendor-fonts.mjs')
  Invoke-Project 'build'
  Invoke-Checked 'node' @('scripts/check-fonts.mjs')
 }
 'Inspect' {
  if(!(Test-Path "$vendor/.git")){Invoke-Checked 'git' @('clone',$remote,$vendor)}
  if((git -C $vendor remote get-url origin) -ne $remote){throw 'Unexpected upstream origin'}
  Invoke-Checked 'git' @('-C',$vendor,'fetch','origin','main')
  $head=git -C $vendor rev-parse FETCH_HEAD
  $opening=git -C $vendor rev-list -1 --first-parent '--before=2026-11-12T04:00:01Z' $head
  if(!$opening){throw 'No opening revision available'}
  Write-Host "Opening candidate $opening . Current $head"
  Invoke-Checked 'git' @('-C',$vendor,'diff','--stat',$opening,$head,'--','docs','conformance','skills/agentify-website','examples')
  Invoke-Checked 'git' @('-C',$vendor,'diff',$opening,$head,'--','docs/worldwide_agentic_web_mvp_spec.md','conformance/README.md')
  Invoke-Checked 'git' @('-C',$vendor,'ls-tree','-r','--name-only',$head,'--','examples')
  Write-Host 'Review the specification, release dates, pizza example, runtime and checker before choosing a SHA.'
 }
 'Generate' {
  if($Revision -cnotmatch '^[0-9a-f]{40}$'){throw 'Supply reviewed full SHA'}
  if((git -C $vendor remote get-url origin) -ne $remote){throw 'Unexpected upstream origin'}
  Invoke-Checked 'git' @('-C',$vendor,'merge-base','--is-ancestor',$Revision,'FETCH_HEAD')
  if((git -C $vendor status --porcelain)){throw 'Upstream working tree has changes'}
  Invoke-Checked 'git' @('-C',$vendor,'checkout','--detach',$Revision)
  $env:AGENTIC_WEB_REVISION=$Revision
  $env:APP_ORIGIN=$Origin
  Invoke-Project 'build-networks'
  Write-Host 'Review the staged bundle before promoting it. See RELEASE_RECOVERY.md.'
 }
 'Verify' {
  Invoke-Project 'verify'
  Invoke-Checked 'node' @('scripts/check-fonts.mjs')
 }
 'Commit' {
  if(!(Test-Path '.git')){Invoke-Checked 'git' @('init')}
  if((git rev-parse --show-toplevel) -ne ($root.Replace('\','/'))){throw 'Wrong Git root'}
  Invoke-Project 'check:secrets'
  Invoke-Checked 'git' @('add','--','*.md','LICENSE','.vercelignore','.gitignore','.env.example','package*.json','*.config.*','tsconfig.json','index.html','vercel.json','src','packages','scripts','tests','public','prompts','networks','tooling','examples','fixtures/mock','submission','reports/screenshots','reports/evaluation','reports/conformance')
  $names=git diff --cached --name-only
  if($LASTEXITCODE -or ($names -match '(^|/)(\.env(?!\.example$)|node_modules/|dist/|fixtures/recorded/|\.vercel/)|\.(key|pem|log)$')){throw 'Unsafe index. Inspect before committing.'}
  Invoke-Checked 'git' @('diff','--cached','--stat')
  if((Read-Host 'Review git diff --cached in another terminal. Type COMMIT for a local commit') -ceq 'COMMIT'){
    Invoke-Checked 'git' @('commit','-m','release: recover VowRivet release checks and evaluation evidence')
  }
 }
}
