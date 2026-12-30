# GDI Master OS — Phase 03 staging preparation

**DRAFT / NOT APPROVED FOR SERVER INSTALLATION.** These files target only a future isolated GDI staging service. They do not alter the existing public-only production release, its Compose project or any proxy, DNS, firewall, database, or other project. CTech OS is out of scope: do not run the older broad `Server-Preflight.ps1`/`server-readonly-preflight.sh` inventory for this phase.

## Owner-reported host facts and scope

The owner reports Ubuntu, 3.7 GiB RAM (about 2.5 GiB available), 24 GB available disk, Docker 29.1.3 and Compose 2.40.3. These have not been independently verified here and are not a capacity guarantee. No commands in this directory have been run on the host. The GDI public site and five owner-reported GDI containers must remain running. The active public upstream and deployed SHA remain unknown.

## GDI-only read-only checks

From a reviewed checkout on Windows with the owner's existing SSH key and verified known-host entry:

```powershell
./deploy/backend-staging/Invoke-GdiReadOnlyChecks.ps1
```

The key defaults to `$HOME/.ssh/gdi_hetzner`; use `-IdentityFile` locally if needed. The command requests only the GDI public homepage and the five owner-listed GDI loopback ports. It compares Next asset fingerprints; a match is a **candidate**, not proof of active routing. Identical builds, caches, replicas or non-homepage routing may prevent identification. Ask the proxy owner to independently confirm the GDI-specific upstream without exposing unrelated configuration. The separate check attempts to bind TCP **13247** on IPv4 and IPv6 loopback, then closes the sockets. It is an instantaneous check, not a reservation; Docker's bind is the final collision check. The owner has separately reported 13247 available; no upstream result was provided. A read-only socket bind does not reserve the port after exit.

## Isolated image and Supabase

`Dockerfile` and `compose.yml` prepare a separate Master OS image. Only use a distinct GDI-owned staging Supabase project with synthetic data; the validator rejects the known production GDI project and secret keys but **cannot verify ownership or synthetic-only contents**. No staging backend has been created. Public URL and anon/publishable key are embedded in the image and browser bundle; they are not secrets. Never put database passwords or service-role/secret keys in build arguments, browser assets, environment files, chat or logs. Build and test the image **off the shared host** to avoid resource pressure, using the same validated URL/key as the runtime. The Dockerfile accepts `GDI_STAGING_CONFIG_SHA` from `node config-fingerprint.mjs <env-file>` and applies it as an image label. The label detects configuration mismatch; it is not an attestation of provenance. Independently verify source, build, image ID, staging data and labels before any server transfer.

Copy `staging.env.example` to an owner-only mode-0600 file outside the checkout. Populate only the staging URL, publishable key and the approved port. The owner reports port 13247 was available during the latest SSH check. It is not reserved; the installer rechecks immediately before starting the new service. Role management and the attendance scanner are disabled; other Master OS screens can mutate staging data. Validate using `node validate-env.mjs <protected-env-file>`; `node verify-backend.mjs <protected-env-file>` performs two read-only staging HTTP probes and prints only status codes. This does not validate MFA, role authorization, RLS, data integrity, or functionality. `build-rehearsal.sh` is a build-only draft for a separately approved isolated Docker machine, not the shared host; it has not been exercised with Docker.

## Installer / recovery drafts

`install-staging.sh` accepts a protected env file, the full local ID of an independently reviewed and preloaded staging image, and an explicit approval marker. It checks the staging URL, public-key format, config fingerprint label, port and 2 GiB available-memory floor, verifies staging connectivity, then starts **one new randomly named** Compose project bound only to `127.0.0.1:13247`. It does not build or pull an image, touch existing containers, modify Caddy, or create users. `--no-recreate` is used. A failed smoke check leaves the newly created container untouched for owner review; no automatic deletion or cleanup occurs. The memory floor is a guard, not proof that capacity is sufficient. The scripts require Node supporting `import.meta.dirname`, Python 3, curl and Docker access as the SSH user; Node availability on the host is unverified. Docker group access is privileged and needs owner approval.

`rollback-staging.sh` is a non-destructive **side-by-side recovery draft**, not a production rollback: it starts a separately approved previously reviewed local image on loopback port 13248 using a separate random project, after verifying the same public-config fingerprint. It neither stops existing containers nor changes traffic. Its recovery port and rollback operation need separate checks and approval. No rollback is possible until a previous compatible image exists. Both scripts are syntax-checked only: Docker/Compose, image startup, Windows SSH and host behavior have not been tested. They are **not release-ready** until validated on an isolated Docker host and security gates pass.

### Proposed single owner-operated command — DO NOT RUN YET

After separate approval, staging tests and host review, and only after placing a reviewed source snapshot at `~/gdi-phase02`, placing the mode-0600 synthetic staging file at `~/.config/gdi/master-os-staging.env`, verifying the exact image provenance and loading the image by an independently reviewed procedure, replace the marker below with its full 64-hex local image ID:

```powershell
ssh -i "$HOME/.ssh/gdi_hetzner" -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes ceyteqadmin@77.42.76.185 'bash "$HOME/gdi-phase02/deploy/backend-staging/install-staging.sh" "$HOME/.config/gdi/master-os-staging.env" sha256:<REVIEWED_FULL_IMAGE_ID> --approved-staging-only'
```

The placeholders are not usable values. Loading an image, creating files, and starting a staging service are changes and each requires owner approval; this command does not perform the preceding secure transfer/image-loading steps. Current work has not been pushed, so do not assume the untracked files are available on the server. This command is provided as a draft, not a recommendation to execute it now.

## Backup and restore verification

`gdi-file-backup.py` can make an **unencrypted**, owner-only archive of individually specified regular files under the owner-reported `/opt/gdi-18c4c77/prod-ef8c575` directory, without modifying that source. It refuses symlinks, overwrite, paths outside the source and an archive inside the live directory. Select files only after reviewing their GDI ownership; the archive may contain secrets and needs encrypted off-host storage under an approved retention policy. Its `restore-check` extracts to an isolated private temporary directory, verifies per-file hashes and deletes only that temporary directory. Hashes are stored alongside the content, so they detect accidental corruption, not malicious tampering; protect an independent digest and verify encryption/off-host copies separately. Python unit tests used synthetic files only.

**This is not a database, Docker image, volume, running-service or complete disaster recovery backup.** Source directory contents and complete data dependencies are unknown; hosted Supabase backup/PITR, retention, storage objects and a restore to a separately authorized isolated project must be verified with the Supabase owner. No production database restore, live file overwrite, or container stop is included. Verify full GDI restoration and retained release image before approving activation.

## Required staging test gate

Use synthetic identities only: admin, teacher, HR, marketing, student and unauthenticated. Test sign-in, invalid/expired/revoked sessions, MFA enrollment/challenge/recovery and AAL1 denial; all route roles and direct API access; RLS SELECT/INSERT/UPDATE/DELETE denials, profile role escalation, ownership and enrollment; public QR/library object access and class entitlements; student/course/employee workflows, callbacks, rate limits and audit trails. A successful liveness or GET does not prove these. Document and remediate findings before allowing any individual feature. See `READINESS-REPORT.md`, `PHASE-02-REPORT.md`, and `PHASE-03-REPORT.md` for known risks and remaining gates.
