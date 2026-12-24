param([ValidateSet("VowRivet-source.zip","VowRivet-stage6.zip")][string]$ArchiveName="VowRivet-source.zip")
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
node scripts/check-secrets.mjs
if($LASTEXITCODE){throw 'Secret check failed'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root=(Get-Location).Path
$target=Join-Path $root $ArchiveName
$stage=Join-Path $root ('vowrivet-'+[guid]::NewGuid()+'.zip')
$archive=[IO.Compression.ZipFile]::Open($stage,'Create')
try{
 $items=@(Get-ChildItem -File -Force | Where-Object Name -Match '^(.*\.md|LICENSE|\.gitignore|\.vercelignore|\.env\.example|package(-lock)?\.json|vercel\.json|tsconfig\.json|index\.html|(?:vite|playwright|eslint)\.config\.[jt]s)$')
 foreach($folder in 'scripts','src','packages','examples','networks','public','fixtures/mock','tests','tooling','prompts','submission','reports/evaluation','reports/conformance'){
  $items+=Get-ChildItem -LiteralPath $folder -File -Force -Recurse
 }
 foreach($image in 'hero-workspace','approval-document','price-change-blocked','execution-trace','verified-receipt','evaluation','mobile-workspace'){
  $items+=Get-Item "reports/screenshots/$image.png"
 }
 $items+=Get-Item 'reports/screenshots/timings.json'
 foreach($file in $items){
  $rel=$file.FullName.Substring($root.Length+1).Replace('\','/')
  if($rel -match '(^|/)(node_modules/|\.git/|dist/|\.env(?!\.example$)|generated-|\.vercel/|\.vite/)|\.(key|pem|log|zip)$'){continue}
  if($file.Attributes -band [IO.FileAttributes]::ReparsePoint){throw "Refusing link $rel"}
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$file.FullName,$rel)|Out-Null
 }
}finally{$archive.Dispose()}
$check=[IO.Compression.ZipFile]::OpenRead($stage)
try{
 foreach($required in '.gitignore','.vercelignore','package.json','package-lock.json','scripts/windows-recovery.ps1','src/App.tsx','reports/evaluation/audit.json','packages/vowrivet-core/src/index.ts'){
  if(!$check.GetEntry($required)){throw "Missing $required"}
 }
 Write-Host $check.Entries.Count 'entries'
}finally{$check.Dispose()}
Move-Item -LiteralPath $stage -Destination $target -Force
Get-FileHash -LiteralPath $target
