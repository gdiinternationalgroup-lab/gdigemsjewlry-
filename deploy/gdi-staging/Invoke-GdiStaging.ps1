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
$networkFile = Join-Path $stateDir 'network-id'
$networkName = "$name-network"
if (-not $IsLinux) { throw 'Run only on the approved Linux host; remote Docker contexts are not supported.' }
foreach ($cmd in @('docker','gh')) { if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "Missing required command: $cmd" } }
& docker --host $socket info --format '{{.OSType}}' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'Cannot connect to the local Docker daemon.' }

if ($Action -eq 'Rollback') {
  if (-not (Test-Path -LiteralPath $stateFile -PathType Leaf)) {
    # Handle a failure after our network was recorded but before a container
    # was created. Never remove a network with any endpoint.
    if (-not (Test-Path -LiteralPath $networkFile -PathType Leaf)) { throw 'No recorded GDI resources; refusing rollback.' }
    & docker --host $socket container inspect $name *> $null
    if ($LASTEXITCODE -eq 0) { throw 'A named container exists without a recorded ID; refusing rollback.' }
    $orphanId = (Get-Content -LiteralPath $networkFile -Raw).Trim()
    if ($orphanId -notmatch '^[a-f0-9]{64}$') { throw 'Invalid recorded network ID; refusing rollback.' }
    $orphanJson = & docker --host $socket network inspect $orphanId 2>$null
    if ($LASTEXITCODE -ne 0) { throw 'Recorded GDI network is missing; refusing rollback.' }
    $orphan = @($orphanJson | ConvertFrom-Json)[0]
    if ($orphan.Id -cne $orphanId -or $orphan.Name -cne $networkName -or $orphan.Labels.'org.gdi.staging.release' -cne $marker -or @($orphan.Containers.PSObject.Properties | ForEach-Object { $_.Name }).Count -ne 0) { throw 'GDI network is not empty or does not match; refusing rollback.' }
    & docker --host $socket network rm $orphanId | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Recorded GDI network removal failed.' }
    Remove-Item -LiteralPath $networkFile
    Remove-Item -LiteralPath $stateDir
    Write-Host 'Removed only the recorded empty GDI network; no container was changed.'
    return
  }
  $id = (Get-Content -LiteralPath $stateFile -Raw).Trim()
  if ($id -notmatch '^[a-f0-9]{64}$') { throw 'Invalid recorded container ID; refusing rollback.' }
  $json = & docker --host $socket container inspect $id 2>$null
  if ($LASTEXITCODE -ne 0) { throw 'Recorded container does not exist; no changes made.' }
  $item = @($json | ConvertFrom-Json)[0]
  if ($item.Id -cne $id -or $item.Name -cne "/$name" -or $item.Config.Labels.'org.gdi.staging.release' -cne $marker) { throw 'Container identity mismatch; refusing rollback.' }
  if (-not (Test-Path -LiteralPath $networkFile -PathType Leaf)) { throw 'No recorded GDI network ID; refusing rollback.' }
  $networkId = (Get-Content -LiteralPath $networkFile -Raw).Trim()
  if ($networkId -notmatch '^[a-f0-9]{64}$') { throw 'Invalid recorded network ID; refusing rollback.' }
  $networkJson = & docker --host $socket network inspect $networkId 2>$null
  if ($LASTEXITCODE -ne 0) { throw 'Recorded GDI network is missing; refusing rollback.' }
  $network = @($networkJson | ConvertFrom-Json)[0]
  if ($network.Id -cne $networkId -or $network.Name -cne $networkName -or $network.Labels.'org.gdi.staging.release' -cne $marker) { throw 'GDI network identity mismatch; refusing rollback.' }
  $endpoints = @($network.Containers.PSObject.Properties | ForEach-Object { $_.Name })
  if (($endpoints.Count -eq 0 -and $item.State.Running) -or $endpoints.Count -gt 1 -or ($endpoints.Count -eq 1 -and $endpoints[0] -cne $id)) { throw 'GDI network has unexpected endpoints; refusing rollback.' }
  & docker --host $socket container stop --time 15 $id | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Failed to stop the recorded container; it was not removed.' }
  & docker --host $socket container rm $id | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Failed to remove the recorded container.' }
  # Remove only our recorded network and only if the daemon says it is empty.
  $networkJson = & docker --host $socket network inspect $networkId 2>$null
  if ($LASTEXITCODE -ne 0) { throw 'Container removed; GDI network could not be inspected.' }
  $network = @($networkJson | ConvertFrom-Json)[0]
  if ($network.Id -cne $networkId -or $network.Name -cne $networkName -or $network.Labels.'org.gdi.staging.release' -cne $marker -or @($network.Containers.PSObject.Properties | ForEach-Object { $_.Name }).Count -ne 0) { throw 'Container removed; GDI network is not empty or no longer matches.' }
  & docker --host $socket network rm $networkId | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Container removed; GDI network removal failed.' }
  Remove-Item -LiteralPath $stateFile, $networkFile
  Remove-Item -LiteralPath $stateDir
  Write-Host 'Removed only the recorded GDI staging container and its empty, recorded network. Image was left untouched.'
  return
}

# Fail before changing Docker if resources, ownership, or published-port
# isolation are insufficient. These are host aggregates, not other apps.
if (Test-Path -LiteralPath $stateDir) { throw 'GDI state directory already exists; refusing to overwrite it.' }
if ([Environment]::ProcessorCount -lt 2) { throw 'At least two CPUs are required for this staging candidate.' }
$memLine = Get-Content -LiteralPath '/proc/meminfo' | Where-Object { $_ -match '^MemAvailable:\s+(\d+)\s+kB$' } | Select-Object -First 1
if (-not $memLine -or $memLine -notmatch '^MemAvailable:\s+(\d+)\s+kB$' -or [long]$Matches[1] -lt 1572864) { throw 'At least 1.5 GiB available memory is required.' }
$dockerVersion = (& docker --host $socket version --format '{{.Server.Version}}').Trim()
if ($LASTEXITCODE -ne 0 -or $dockerVersion -notmatch '^(\d+)\.(\d+)') { throw 'Could not determine Docker server version.' }
if ([int]$Matches[1] -lt 28) { throw 'Docker 28 or later is required for loopback-published port isolation; no upgrade was attempted.' }
$dockerRoot = (& docker --host $socket info --format '{{.DockerRootDir}}').Trim()
if ($LASTEXITCODE -ne 0 -or -not $dockerRoot.StartsWith('/') -or -not (Test-Path -LiteralPath $dockerRoot -PathType Container)) { throw 'Could not inspect Docker storage capacity.' }
$df = & df -Pk -- $dockerRoot
if ($LASTEXITCODE -ne 0 -or $df.Count -lt 2) { throw 'Could not inspect Docker storage capacity.' }
$fields = ($df[-1].Trim() -split '\s+')
$freeKiB = 0L
if ($fields.Count -lt 4 -or -not [long]::TryParse($fields[3], [ref]$freeKiB) -or $freeKiB -lt 3145728) { throw 'At least 3 GiB free on Docker storage is required.' }
& docker --host $socket container inspect $name *> $null
if ($LASTEXITCODE -eq 0) { throw 'The reserved staging container name is already in use.' }
& docker --host $socket network inspect $networkName *> $null
if ($LASTEXITCODE -eq 0) { throw 'The reserved GDI network name is already in use.' }
& docker --host $socket image inspect $image *> $null
if ($LASTEXITCODE -eq 0) { throw 'The archive image tag already exists; refusing to overwrite it.' }
function Assert-GdiPortAvailable {
  $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $port)
  try { $listener.Start() } catch { throw "Port $port is not available; no container was started." } finally { $listener.Stop() }
}
Assert-GdiPortAvailable
Write-Host 'PASS GDI host capacity, reserved names and loopback port preflight.'

# No secrets are downloaded. The archive contains only public staging config.
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('gdi-artifact-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
$stateCreated = $false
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
  $stateCreated = $true
  & chmod 700 $stateDir
  if ($LASTEXITCODE -ne 0) { throw 'Cannot protect the state directory.' }
  $networkId = (& docker --host $socket network create --driver bridge --opt 'com.docker.network.bridge.enable_icc=false' --label "org.gdi.staging.release=$marker" $networkName).Trim()
  if ($LASTEXITCODE -ne 0 -or $networkId -notmatch '^[a-f0-9]{64}$') { throw 'GDI network creation failed; no container was started.' }
  Set-Content -LiteralPath $networkFile -Value $networkId -NoNewline
  & chmod 600 $networkFile
  if ($LASTEXITCODE -ne 0) { throw 'Cannot protect network state; no container was started.' }
  Assert-GdiPortAvailable
  $id = (& docker --host $socket create --name $name --network $networkId --label "org.gdi.staging.release=$marker" --publish "127.0.0.1:${port}:3001" --read-only --tmpfs '/tmp:rw,noexec,nosuid,size=64m' --tmpfs '/app/apps/master-os/.next/cache:rw,noexec,nosuid,size=128m,uid=1000,gid=1000' --cap-drop ALL --security-opt no-new-privileges $imageId).Trim()
  if ($LASTEXITCODE -ne 0 -or $id -notmatch '^[a-f0-9]{64}$') { throw 'Container start failed; inspect the reserved name before retrying.' }
  Set-Content -LiteralPath $stateFile -Value $id -NoNewline
  & chmod 600 $stateFile
  if ($LASTEXITCODE -ne 0) { throw 'Cannot protect state file; container ID was retained for manual rollback.' }
  & docker --host $socket start $id | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'GDI container could not start. Use the recorded-resource rollback.' }
  $healthy = $false
  for ($i = 0; $i -lt 60; $i++) {
    try {
      $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port/api/health/live" -TimeoutSec 2 -MaximumRedirection 0 -SkipHttpErrorCheck
      if ($response.StatusCode -eq 200) {
        $health = $response.Content | ConvertFrom-Json
        if ($health.status -ceq 'ok') { $healthy = $true; break }
      }
    } catch { }
    Start-Sleep -Seconds 2
  }
  if (-not $healthy) { throw 'Container did not become healthy; attempting targeted rollback.' }
  Write-Host "Staging container is healthy on 127.0.0.1:$port. HTTP is not public HTTPS; use an independently approved private transport."
} catch {
  $original = $_
  if (Test-Path -LiteralPath $networkFile -PathType Leaf) {
    try { & $PSCommandPath -Action Rollback } catch { Write-Warning 'Automatic rollback could not safely remove all recorded resources; inspect only the recorded GDI resources.' }
  } elseif ($stateCreated -and (Test-Path -LiteralPath $stateDir -PathType Container)) {
    # Remove only an empty directory created by this invocation. A failure to
    # record a just-created network still requires manual identity review.
    try { Remove-Item -LiteralPath $stateDir } catch { Write-Warning 'Could not remove the empty GDI state directory.' }
  }
  throw $original
} finally {
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
}
