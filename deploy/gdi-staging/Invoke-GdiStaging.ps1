#requires -Version 7.2
<#
DRAFT ONLY: Real host installation requires hosted recovery validation and
explicit host approval. Disposable CI rehearsal is allowed. Execute on the
intended Linux Docker host, not on a workstation with a remote Docker context. This exposes HTTP only on loopback;
SSH forwarding and access restrictions must be independently approved.
No production data, service, proxy, or host configuration is changed.
#>
[CmdletBinding()]
param([Parameter(Mandatory)][ValidateSet('Install','Rollback')][string]$Action)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (Get-Variable PSNativeCommandUseErrorActionPreference -ErrorAction SilentlyContinue) { $PSNativeCommandUseErrorActionPreference = $false }
$repo = 'gdiinternationalgroup-lab/gdigemsjewlry-'
$tag = 'gdi-staging-d5a81c4-50599564629-2'
$expectedSha = 'ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07'
$name = 'gdi-master-os-staging-release-50599564629-2'
$image = 'gdi-staging-accepted:ci'
$marker = 'gdi-staging-d5a81c4-50599564629-2'
$port = 13247
$socket = 'unix:///var/run/docker.sock'
$stateDir = Join-Path $HOME '.local/state/gdi-master-os-staging-50599564629-2'
$stateFile = Join-Path $stateDir 'container-id'
if (-not $IsLinux) { throw 'Run only on the approved Linux host; remote Docker contexts are not supported.' }
foreach ($cmd in @('docker','gh')) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "Missing required command: $cmd" } }
& docker --host $socket info --format '{{.OSType}}' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Cannot connect to the local Docker daemon.' }

if ($Action -eq 'Rollback') {
  if (-not (Test-Path -LiteralPath $stateFile -PathType Leaf)) { throw 'No recorded container ID; refusing rollback.' }
  $id = (Get-Content -LiteralPath $stateFile -Raw).Trim()
  if ($id -notmatch '^[a-f0-9]{64}$') { throw 'Invalid recorded container ID; refusing rollback.' }
  $json = & docker --host $socket container inspect $id 2>$null
  if ($LASTEXITCODE -ne 0) { throw 'Recorded container does not exist; no changes made.' }
  $item = @($json | ConvertFrom-Json)[0]
  if ($item.Id -cne $id -or $item.Name -cne "/$name" -or $item.Config.Labels.'org.gdi.staging.release' -cne $marker) { throw 'Container identity mismatch; refusing rollback.' }
  & docker --host $socket container stop --time 15 $id | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Failed to stop the recorded container; it was not removed.' }
  & docker --host $socket container rm $id | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Failed to remove the recorded container.' }
  Remove-Item -LiteralPath $stateFile
  Write-Host 'Removed only the recorded GDI staging container. Image and other resources were left untouched.'
  return
}

if (Test-Path -LiteralPath $stateFile) { throw 'A previous staging container is recorded; do not overwrite it.' }
& docker --host $socket container inspect $name *> $null
if ($LASTEXITCODE -eq 0) { throw 'The reserved staging container name is already in use.' }
& docker --host $socket image inspect $image *> $null
if ($LASTEXITCODE -eq 0) { throw 'The archive image tag already exists; refusing to overwrite it.' }
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $port)
try { $listener.Start() } catch { throw "Port $port is not available; no container was started." } finally { $listener.Stop() }

# No secrets are downloaded. The archive contains only public staging config.
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('gdi-artifact-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  $releaseJson = & gh api "repos/$repo/releases/tags/$tag"
  if ($LASTEXITCODE -ne 0) { throw 'Could not read release metadata.' }
  $release = $releaseJson | ConvertFrom-Json
  if ($release.immutable -ne $true -or $release.draft -ne $false -or $release.prerelease -ne $true) { throw 'Release is not an immutable published prerelease.' }
  & gh release download $tag --repo $repo --pattern 'gdi-master-os-staging.tar' --dir $tmp
  if ($LASTEXITCODE -ne 0) { throw 'Image archive download failed.' }
  $archive = Join-Path $tmp 'gdi-master-os-staging.tar'
  if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -cne $expectedSha) { throw 'Image archive SHA256 mismatch.' }
  & gh attestation verify $archive --repo $repo --signer-workflow "$repo/.github/workflows/core-staging-artifact.yml" --deny-self-hosted-runners
  if ($LASTEXITCODE -ne 0) { throw 'Image provenance verification failed.' }
  # Recheck immediately before load; never intentionally overwrite a tag.
  & docker --host $socket image inspect $image *> $null
  if ($LASTEXITCODE -eq 0) { throw 'Image tag appeared during verification; refusing load.' }
  & docker --host $socket image load --input $archive
  if ($LASTEXITCODE -ne 0) { throw 'Docker image load failed.' }
  $imageId = (& docker --host $socket image inspect $image --format '{{.Id}}').Trim()
  if ($LASTEXITCODE -ne 0 -or $imageId -notmatch '^sha256:[a-f0-9]{64}$') { throw 'Loaded image identity is invalid.' }
  # Create state directory without reusing a preexisting directory.
  if (Test-Path -LiteralPath $stateDir) { throw 'State directory already exists; refusing installation.' }
  New-Item -ItemType Directory -Path $stateDir | Out-Null
  & chmod 700 $stateDir
  if ($LASTEXITCODE -ne 0) { throw 'Cannot protect the state directory.' }
  $id = (& docker --host $socket run --detach --name $name --label "org.gdi.staging.release=$marker" --publish "127.0.0.1:${port}:3001" --read-only --tmpfs '/tmp:rw,noexec,nosuid,size=64m' --tmpfs '/app/apps/master-os/.next/cache:rw,noexec,nosuid,size=128m,uid=1000,gid=1000' --cap-drop ALL --security-opt no-new-privileges $imageId).Trim()
  if ($LASTEXITCODE -ne 0 -or $id -notmatch '^[a-f0-9]{64}$') { throw 'Container start failed; inspect the reserved name before retrying.' }
  Set-Content -LiteralPath $stateFile -Value $id -NoNewline
  & chmod 600 $stateFile
  if ($LASTEXITCODE -ne 0) { throw 'Cannot protect state file; container ID was retained for manual rollback.' }
  $healthy = $false
  for ($i = 0; $i -lt 60; $i++) {
    try { $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port/api/health/live" -TimeoutSec 2 -SkipHttpErrorCheck; if ($response.StatusCode -eq 200) { $healthy = $true; break } } catch { }
    Start-Sleep -Seconds 2
  }
  if (-not $healthy) { throw 'Container did not become healthy. Use Rollback; the recorded container was not removed automatically.' }
  Write-Host "Staging container is healthy on 127.0.0.1:$port. HTTP is not public HTTPS; use an independently approved private transport."
} finally {
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
}
