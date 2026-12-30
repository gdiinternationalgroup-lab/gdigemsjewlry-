# GDI retained database encrypted export. Windows PowerShell 5.1 or later.
# Read-only source access. No passwords, identities or archive contents are printed.
# Requires existing trusted pg_dump/pg_restore 17+, age, .pgpass and age keys.
# This does NOT back up Storage object bytes or verify an isolated restore.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$children = @()
$outFile = $null
$archiveComplete = $false
$stage = 'tool preflight'
try {
    Add-Type -AssemblyName System.Windows.Forms
    function Select-ExistingFile([string]$title) {
        $dialog = New-Object System.Windows.Forms.OpenFileDialog
        try {
            $dialog.Title = $title
            $dialog.CheckFileExists = $true
            $dialog.Multiselect = $false
            if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw 'Selection cancelled' }
            return $dialog.FileName
        } finally { $dialog.Dispose() }
    }
    function Select-BackupFolder {
        $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
        try {
            $dialog.Description = 'Choose an existing owner-approved private backup folder'
            $dialog.ShowNewFolderButton = $false
            if ($dialog.ShowDialog() -ne [System.Windows.Forms.DialogResult]::OK) { throw 'Selection cancelled' }
            return $dialog.SelectedPath
        } finally { $dialog.Dispose() }
    }
    function Make-Process([string]$exe, [string]$arguments, [bool]$inputPipe) {
        $info = New-Object System.Diagnostics.ProcessStartInfo
        $info.FileName = $exe
        $info.Arguments = $arguments
        $info.UseShellExecute = $false
        $info.CreateNoWindow = $true
        $info.RedirectStandardInput = $inputPipe
        $info.RedirectStandardOutput = $true
        $info.RedirectStandardError = $true
        # Clear connection overrides and secrets inherited from the shell.
        foreach ($name in @('PGPASSWORD','PGSERVICE','PGSERVICEFILE','PGHOSTADDR','PGOPTIONS','PGSSLCERT','PGSSLKEY','PGDATABASE','PGUSER','PGHOST','PGPORT','PGPASSFILE','PGSSLROOTCERT','PGSSLMODE')) {
            $info.EnvironmentVariables.Remove($name)
        }
        $process = New-Object System.Diagnostics.Process
        $process.StartInfo = $info
        return $process
    }
    foreach ($tool in @('pg_dump.exe','pg_restore.exe','age.exe')) {
        if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
            Write-Host "MISSING TOOL: $tool"
            throw 'Required tool unavailable'
        }
    }
    $dump = (Get-Command pg_dump.exe -ErrorAction Stop).Source
    $restore = (Get-Command pg_restore.exe -ErrorAction Stop).Source
    $age = (Get-Command age.exe -ErrorAction Stop).Source
    # Tool output is version metadata, never a connection or credential.
    $version = & $dump --version 2>$null
    if ($LASTEXITCODE -ne 0 -or "$version" -notmatch '^pg_dump \(PostgreSQL\) (\d+)') { throw 'Unrecognized pg_dump version' }
    if ([int]$Matches[1] -lt 17) { throw 'PostgreSQL 17 or newer pg_dump required' }
    $ca = Join-Path $PSScriptRoot 'supabase-prod-ca-2021.crt'
    if (-not (Test-Path -LiteralPath $ca -PathType Leaf)) { throw 'Pinned CA missing' }
    if ((Get-FileHash -LiteralPath $ca -Algorithm SHA256).Hash -ne '700723581420DD1AC98FD7E9AC529F0EF210EADCAF87FC868A3AD7D114C2F3B7') { throw 'Pinned CA checksum mismatch' }
    # Selections stay on the local computer and are not sent to chat.
    $stage = 'local file selection'
    $passFile = Select-ExistingFile 'Select the existing protected PostgreSQL password file'
    $recipients = Select-ExistingFile 'Select the existing age public-recipient file'
    $identity = Select-ExistingFile 'Select the existing age decryption identity file'
    $folder = Select-BackupFolder
    $archive = Join-Path $folder ('gdi-retained-' + [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssZ') + '-' + [guid]::NewGuid().ToString('N') + '.dump.age')
    $stage = 'database export'
    $outFile = New-Object System.IO.FileStream($archive, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
    $d = Make-Process $dump '--format=custom --no-password' $false
    $d.StartInfo.EnvironmentVariables['PGHOST'] = 'db.qxzraecsywjqefjzsmca.supabase.co'
    $d.StartInfo.EnvironmentVariables['PGPORT'] = '5432'
    $d.StartInfo.EnvironmentVariables['PGDATABASE'] = 'postgres'
    $d.StartInfo.EnvironmentVariables['PGUSER'] = 'postgres'
    $d.StartInfo.EnvironmentVariables['PGPASSFILE'] = $passFile
    $d.StartInfo.EnvironmentVariables['PGSSLMODE'] = 'verify-full'
    $d.StartInfo.EnvironmentVariables['PGSSLROOTCERT'] = $ca
    $d.StartInfo.EnvironmentVariables['PGCONNECT_TIMEOUT'] = '10'
    $e = Make-Process $age ('-R "' + $recipients + '"') $true
    $children += $d; $children += $e
    if (-not $e.Start()) { throw 'Encryptor failed to start' }
    $eErr = $e.StandardError.ReadToEndAsync()
    $encrypted = $e.StandardOutput.BaseStream.CopyToAsync($outFile)
    if (-not $d.Start()) { throw 'Database export failed to start' }
    $dErr = $d.StandardError.ReadToEndAsync()
    $exported = $d.StandardOutput.BaseStream.CopyToAsync($e.StandardInput.BaseStream)
    try { $exported.GetAwaiter().GetResult() } finally { $e.StandardInput.Close() }
    $d.WaitForExit(); $e.WaitForExit()
    $encrypted.GetAwaiter().GetResult()
    $outFile.Flush(); $outFile.Dispose(); $outFile = $null
    if ($d.ExitCode -ne 0 -or $e.ExitCode -ne 0 -or (Get-Item -LiteralPath $archive).Length -le 0) { throw 'Export or encryption failed' }
    $archiveComplete = $true
    # Decrypt into pg_restore; SQL output is discarded, never stored or printed.
    # This checks archive readability but is NOT a database restore rehearsal.
    $stage = 'archive verification'
    $dec = Make-Process $age ('-d -i "' + $identity + '" "' + $archive + '"') $false
    $r = Make-Process $restore '--file=-' $true
    $children += $dec; $children += $r
    if (-not $r.Start()) { throw 'Archive reader failed to start' }
    $rErr = $r.StandardError.ReadToEndAsync()
    $discarded = $r.StandardOutput.BaseStream.CopyToAsync([System.IO.Stream]::Null)
    if (-not $dec.Start()) { throw 'Decryptor failed to start' }
    $decErr = $dec.StandardError.ReadToEndAsync()
    $plaintext = $dec.StandardOutput.BaseStream.CopyToAsync($r.StandardInput.BaseStream)
    try { $plaintext.GetAwaiter().GetResult() } finally { $r.StandardInput.Close() }
    $dec.WaitForExit(); $r.WaitForExit()
    $discarded.GetAwaiter().GetResult()
    if ($dec.ExitCode -ne 0 -or $r.ExitCode -ne 0) { throw 'Encrypted archive verification failed' }
    Write-Host 'PASS: retained database export encrypted; decryption and full archive read succeeded.'
    Write-Host 'NOT VERIFIED: isolated restore, Auth/MFA recovery, Storage objects and provider settings.'
    Write-Host 'Keep the encrypted archive and its recovery identity private. Do not send files or secrets in chat.'
} catch {
    Write-Host "FAILED: $stage; technical details withheld."
    if ($archiveComplete) { Write-Host 'An encrypted archive was created but has NOT passed verification; keep it private.' }
    else { Write-Host 'No verified backup was created. A partial encrypted file may remain in the selected folder.' }
    exit 1
} finally {
    if ($null -ne $outFile) { $outFile.Dispose() }
    foreach ($p in $children) {
        try { if ($null -ne $p -and -not $p.HasExited) { $p.Kill() } } catch { }
        try { if ($null -ne $p) { $p.Dispose() } } catch { }
    }
}
