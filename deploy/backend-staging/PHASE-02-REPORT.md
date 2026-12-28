# Phase 02 — GDI-only backend preparation report

Date: 2026-12-19 UTC. Working branch: `arena/1e99fc5d-gdigemsjewlry`. No server SSH connection was initiated in this session. Server facts below are owner-reported, not independently verified by these changes. CTech OS and its backend were not accessed, inspected, modified or troubleshot. No production deployment, container change, database write, migration, server configuration change or network cutover occurred.

## Owner-reported GDI server state

- Ubuntu host, Docker 29.1.3, Compose 2.40.3; 3.7 GiB RAM with approximately 2.5 GiB available; 38 GB disk with approximately 24 GB available; public GDI health OK.
- GDI container ports 13020, 13120, 13010, 13110 and 13000 reported healthy. Production-labelled image short ID `eb642e5b8572` and directory `/opt/gdi-18c4c77/prod-ef8c575` reported by owner.
- The public upstream and running source SHA remain unverified. An image short ID does not establish the public proxy route or exact source SHA.

## Prepared artifacts

- `Invoke-GdiReadOnlyChecks.ps1`: owner-operated, GDI-only SSH wrapper. `gdi-upstream-readonly.py` queries the public GDI root and only the five listed GDI loopback roots; compares Next asset fingerprints but cannot prove routing. It does not read proxy configuration. `check-port.py` probes candidate 13247. **No result exists until the owner runs them.**
- `gdi-file-backup.py`: explicit selected GDI production-directory files only; creates a new owner-private, unencrypted archive outside that directory; isolated restore-check validates a manifest without writing live files. Six synthetic Python tests passed for backup/restore, overwrite prevention, malicious paths/symlinks, source isolation, tamper detection and fingerprint behavior. No live GDI backup has been created or restored. This is not full-system or database backup, and same-archive checksums are not tamper-proof.
- `Dockerfile`, `compose.yml`, env validator, connectivity test and fingerprint: separate, staging-only Master OS, flags for sensitive features off, read-only filesystem, non-root runtime, loopback networking and unique project naming in scripts. Existing production Docker/Compose/workflow and public website files are unchanged.
- `install-staging.sh` and `rollback-staging.sh`: owner-approved drafts. Installer expects an externally built, reviewed, preloaded image by full local image ID; it never builds on the host. Uses a random new project and 13247, with checks and `--no-recreate`. Rollback is a side-by-side recovery copy on 13248, leaving all prior containers and traffic untouched. Neither is tested with a Docker daemon, on the server or in PowerShell; neither can be declared deployment-ready. Image labels/config hash do not establish trusted provenance. No single-command deployment has been executed; proposed command and prerequisites are in README.
- `check.sh`: liveness, login page and unauthenticated dashboard redirect; does not prove MFA, authorization or data-plane health.

## Verification performed locally

- 23 Vitest tests passed: expanded Master OS route-role matrix and existing Supabase security helper tests; Master OS TypeScript typecheck passed. These test code paths, not a real authenticated stack.
- 8 Node validator/fingerprint tests passed (one is cleanup). 6 Python tests passed with synthetic files. Bash syntax and Python syntax checks passed. Compose YAML parsed with PyYAML, but no Docker Compose semantic validation or image build was possible because no Docker daemon/CLI is available here. Windows PowerShell is also unavailable; the SSH wrapper has not been executed.
- Phase 01 local build, lint and unauthenticated tests remain documented in `READINESS-REPORT.md`. No tests authenticate against production, attempt data mutation there or access unrelated projects.

## Blockers before any staging installation

1. A separately owned/approved, synthetic-only GDI staging Supabase project or branch is not available. The validator blocks the known GDI production URL but cannot distinguish another organization's project or certify synthetic content. No staging data, users, secrets, or project was created.
2. Auth/MFA/session lifecycle, direct API and role-by-role RLS negative tests, registration/enrollment, course/student/staff operations and Edge Functions remain untested on a real staging backend. See the checklist in README; do not activate individual features until corresponding tests pass.
3. Public QR and library buckets, broad online class/library policies, broad staff profile access, and self-enrollment policy require owner/DBA security review. Production signup is disabled; production Auth redirect configuration and migration ledger require separate review. Preserve existing data; no migration is approved.
4. Confirm true GDI upstream and port availability by the GDI-only owner check; asset comparisons alone are not definitive. Obtain target-host Node version, image-transfer procedure and approved isolation/security controls. Available memory is a historical snapshot; evaluate live capacity and do all image builds off the shared host.
5. Validate the scripts and Docker image in an isolated Docker environment, verify provenance and staged image/backend config, perform health and non-disruptive side-by-side recovery rehearsal, and review error behavior. The simple liveness check is not readiness certification.
6. Identify all approved GDI-only backup inputs, verify Supabase backup and storage recovery, retain an immutable prior image, and conduct a complete isolated restore drill. The selected-file backup alone is insufficient. No existing GDI container can be stopped or removed under the current directive.
7. Additional private access control and an owner-selected admin hostname are needed before any public exposure. No DNS or shared reverse-proxy change is authorized.

## Owner actions

1. Optionally run the **read-only** PowerShell command in README to check the GDI candidates and 13247; share redacted GDI-only output. Ask the proxy owner to confirm the GDI upstream without disclosing or examining CTech configuration.
2. Identify or authorize a separate GDI-owned synthetic staging backend; supply non-secret staging endpoint/key via a protected channel and synthetic test accounts without putting credentials in chat. Separate approval is needed for any account provisioning or schema changes.
3. Identify GDI-only configuration files and a protected backup location; approve a backup and isolated restore drill. Full Supabase backup/restore remains a separate owner/DBA task.
4. Review and test scripts, choose an off-host build/transfer path, and provide separate explicit approval **before** any image load, service installation, recovery run or host change. No production deployment is authorized by this package.

No reliable date or duration for release can be committed before isolated backend testing and remediation. A previously stated 1–2 hour operational window applies only to a fully tested, approved installation and excludes staging, security work, backups, transfer and incident recovery.
