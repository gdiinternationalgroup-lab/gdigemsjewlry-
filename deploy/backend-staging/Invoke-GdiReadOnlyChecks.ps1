# Read only. Requires pre-existing OpenSSH known_hosts and owner-managed identity.
param([string]$IdentityFile = "$HOME/.ssh/gdi_hetzner")
$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $IdentityFile -PathType Leaf)) { throw 'Existing SSH identity file not found. Set -IdentityFile locally; do not share it.' }
foreach ($script in @('gdi-upstream-readonly.py', 'check-port.py')) {
    $path = Join-Path $PSScriptRoot $script
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing $script" }
    Write-Host "Running GDI-only read-only check: $script"
    Get-Content -Raw -LiteralPath $path | & ssh -i $IdentityFile -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=10 ceyteqadmin@77.42.76.185 'python3 -'
    if ($LASTEXITCODE -ne 0) { throw "Check $script failed (exit $LASTEXITCODE). Stop; do not deploy." }
}
