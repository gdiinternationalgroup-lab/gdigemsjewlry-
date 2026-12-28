# Read-only host inventory over the owner's existing SSH authentication.
# Run from a reviewed checkout. No credentials are requested or stored.
param(
  [Parameter(Mandatory=$true)][ValidatePattern('^[A-Za-z0-9._-]+$')][string]$Server,
  [Parameter(Mandatory=$true)][ValidatePattern('^[A-Za-z_][A-Za-z0-9_-]*$')][string]$User,
  [ValidateRange(1,65535)][int]$Port = 22
)
$ErrorActionPreference = 'Stop'
if ($Server.StartsWith('-')) { throw 'Invalid server name' }
$script = Join-Path $PSScriptRoot '../scripts/server-readonly-preflight.sh'
if (-not (Test-Path -LiteralPath $script -PathType Leaf)) { throw 'Preflight script is missing' }
Write-Host 'Read-only inventory may include other project names and ports. Review output privately.'
Get-Content -LiteralPath $script -Raw | & ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -p $Port "$User@$Server" 'bash -s'
if ($LASTEXITCODE -ne 0) { throw "SSH/preflight failed with exit code $LASTEXITCODE" }
