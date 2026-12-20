#requires -Version 5.1
<# Owner-operated transfer for the synthetic GDI staging release only.
   Provenance is verified off-host by the installer rehearsal for the pinned
   archive digest; both this client and the Linux host check the archive hash. #>
[CmdletBinding()]
param([Parameter(Mandatory)][ValidatePattern('^[a-f0-9]{40}$')][string]$Ref)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$repo = 'gdiinternationalgroup-lab/gdigemsjewlry-'
$tag = 'gdi-staging-d5a81c4-50599564629-2'
$archiveSha = 'ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07'
$scriptSha = '06e938f111436b37700f36e7564d25f52f11891eb7e44e3ce6d6cedb8c81171c'
foreach ($cmd in @('ssh','scp')) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "Missing Windows command: $cmd" } }
$target = Read-Host 'SSH user@host or configured alias (host key must already be verified)'
if ($target -notmatch '^[A-Za-z0-9][A-Za-z0-9._@-]*$') { throw 'Invalid SSH target.' }
$action = (Read-Host 'Type install or rollback').ToLowerInvariant()
if ($action -notin @('install','rollback')) { throw 'Action must be install or rollback.' }
$work = Join-Path ([IO.Path]::GetTempPath()) ('gdi-staging-' + [guid]::NewGuid().ToString('N'))
$remote = '.gdi-staging-transfer-' + [guid]::NewGuid().ToString('N')
$remoteCreated = $false
New-Item -ItemType Directory -Path $work | Out-Null
try {
  # Fetch the shell installer from the selected exact commit, and pin its bytes.
  $fileApi = "https://api.github.com/repos/$repo/contents/deploy/gdi-staging/install-staging.sh?ref=$Ref"
  $reply = Invoke-RestMethod -Uri $fileApi -Headers @{ 'User-Agent' = 'GDI-staging-transfer' }
  $bytes = [Convert]::FromBase64String($reply.content)
  $shellPath = Join-Path $work 'install-staging.sh'
  [IO.File]::WriteAllBytes($shellPath, $bytes)
  if ((Get-FileHash -LiteralPath $shellPath -Algorithm SHA256).Hash.ToLowerInvariant() -cne $scriptSha) { throw 'Linux installer checksum mismatch.' }
  $files = @($shellPath)
  if ($action -eq 'install') {
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/tags/$tag" -Headers @{ 'User-Agent' = 'GDI-staging-transfer' }
    $asset = @($release.assets | Where-Object { $_.name -ceq 'gdi-master-os-staging.tar' })
    if ($release.immutable -ne $true -or $asset.Count -ne 1 -or $asset[0].digest -cne "sha256:$archiveSha") { throw 'Immutable release metadata mismatch.' }
    $archive = Join-Path $work 'gdi-master-os-staging.tar'
    $url = "https://github.com/$repo/releases/download/$tag/gdi-master-os-staging.tar"
    Invoke-WebRequest -Uri $url -OutFile $archive -UseBasicParsing
    if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -cne $archiveSha) { throw 'Downloaded archive checksum mismatch.' }
    $files += $archive
    Write-Host 'PASS off-host archive checksum; the pinned digest also passed the GitHub-hosted attestation rehearsal.'
  }
  # A fresh, owner-only directory prevents overwriting any existing host file.
  & ssh -o StrictHostKeyChecking=yes $target "umask 077; mkdir -m 700 -- '$remote'"
  if ($LASTEXITCODE -ne 0) { throw 'Could not create a fresh private transfer directory.' }
  $remoteCreated = $true
  foreach ($file in $files) {
    & scp -o StrictHostKeyChecking=yes $file ("${target}:${remote}/")
    if ($LASTEXITCODE -ne 0) { throw 'SCP transfer failed; installation was not started.' }
  }
  $remoteArgs = if ($action -eq 'install') { "install '$remote/gdi-master-os-staging.tar'" } else { 'rollback' }
  $command = "set -eu; printf '%s  %s\n' '$scriptSha' '$remote/install-staging.sh' | sha256sum -c --status; sudo -v; bash '$remote/install-staging.sh' $remoteArgs"
  Write-Host 'If prompted, enter your sudo password directly in the SSH terminal, never in chat.'
  & ssh -tt -o StrictHostKeyChecking=yes $target $command
  if ($LASTEXITCODE -ne 0) { throw 'Remote GDI operation failed; review the GDI-only message before retrying.' }
} finally {
  if ($remoteCreated) {
    # Remove only the two files in this invocation's uniquely-created directory.
    & ssh -o StrictHostKeyChecking=yes $target "rm -f -- '$remote/install-staging.sh' '$remote/gdi-master-os-staging.tar'; rmdir -- '$remote'" 2>$null
    if ($LASTEXITCODE -ne 0) { Write-Warning "Could not remove the private transfer directory $remote; inspect only this directory." }
  }
  if (Test-Path -LiteralPath $work) { Remove-Item -LiteralPath $work -Recurse -Force }
}
