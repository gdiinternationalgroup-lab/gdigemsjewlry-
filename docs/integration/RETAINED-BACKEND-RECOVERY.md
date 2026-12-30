# Retained backend: free-plan-compatible recovery procedure

**Prepared, not executed or verified.** Scope: `qxzraecsywjqefjzsmca` only. No plan upgrade, database reset, project creation, hosted restore, Docker/service modification or export is authorized by this document alone. A logical backup is not a complete Supabase platform recovery. The previous selected hosted recovery rehearsal used disposable synthetic fixtures and does not establish a current retained-backend recovery point.

## Recovery objectives and risks

Preserve current administrator, MFA, user identities and data, application schema, grants/RLS/functions and stored object bytes. Supabase states that free-plan users should export regularly and maintain off-site copies; its database backups do not contain Storage object bytes ([Supabase backups](https://supabase.com/docs/guides/platform/backups)). A successful DB archive alone does not prove that Auth/MFA or provider configuration can be restored. Project-specific secrets, signing material, Auth settings, email templates, SMTP/Resend configuration, redirects, provider state and Storage object bytes need separate protected inventories and validated recovery procedures; do not print, export into Git or change them merely to create a backup. Do not assume cross-service atomicity.

## Preparation on an owner-approved private machine

1. Select a GDI-controlled, encrypted backup destination and offline recovery key custody; restrict to the authorized recovery operator. Ensure free disk capacity, retention and access policies. Do not use the repository, public CI artifacts, public cloud links, chat, or unrelated CEYTEQ infrastructure. No new hosted service or paid plan is required by this design. Identify an isolated, disposable **local** Supabase/Postgres recovery target and a GDI-only operator capable of using it; do not create a hosted project or install packages/change Docker on the shared Hetzner host. Current sandbox lacks `pg_dump`, `age` and Docker, so these steps have not been run here.
2. Privately provision a read-only database connection that can export all required schemas/tables and sequence values, without resetting passwords or copying credentials into logs, shell history, source, chat, command arguments or CI artifacts. Confirm exact project identity via trusted management metadata and direct/approved pooler connection. Require `PGSSLMODE=verify-full`, official Supabase CA trust and hostname verification. Use a protected `.pgpass`/secret store and the least privilege that can actually dump the required objects. Confirm `pg_dump` version is at least the server major, and verify the destination/recovery tooling first. A role lacking permissions may produce an incomplete or failed backup; fail closed.
3. Before significant changes, capture the exact current affected function definitions, owner/ACL, triggers and migration ledger privately for function-level rollback. Capture public+Auth schema/data and relevant role/extension metadata by a carefully reviewed Supabase-compatible logical dump; verify required schemas and Auth data are included, not merely the default CLI subset. Auth recovery and role credentials have provider/version-specific limits. Record timestamp, tool versions and private inventory. Do not assume dump visibility means all roles, extensions or secrets can be restored.

## Example encrypted database-export pattern — run only after validation

The following illustrates a direct encryption pipeline on a trusted workstation with a securely preconfigured libpq connection and `age` installed. It is **not tested here** and is not authorization to run it. The operator must confirm the endpoint is the intended project; `PGPASSFILE`, TLS and CA are set privately; `AGE_RECIPIENTS_FILE` points to a protected verified public-recipient file; and `BACKUP_DIR` is an owner-approved encrypted/restricted directory outside the repository. No connection string or credential is included in the command. Avoid debug logging and raw stderr in shared channels.

```bash
set -euo pipefail
umask 077
: "${BACKUP_DIR:?approved private backup directory required}"
: "${AGE_RECIPIENTS_FILE:?verified recipients file required}"
: "${PGPASSFILE:?private libpq password file required}"
: "${PGSSLROOTCERT:?official CA file required}"
: "${PGHOST:?verified target host required}"
: "${PGDATABASE:?database required}"
: "${PGUSER:?database user required}"
export PGSSLMODE=verify-full
archive="$BACKUP_DIR/gdi-retained-$(date -u +%Y%m%dT%H%M%SZ).dump.age"
test ! -e "$archive"
if ! pg_dump --format=custom --no-password | age -R "$AGE_RECIPIENTS_FILE" > "$archive"; then
  rm -f -- "$archive"
  echo 'Backup failed; encrypted partial archive removed.' >&2
  exit 1
fi
chmod 600 "$archive"
test -s "$archive"
printf 'Encrypted archive created; independent verification still required.\n'
```

Avoid leaking error output. An archive is not verified simply because this exits successfully. Keep checksums and archive filenames private where they might expose metadata. An independently held recipient private key must be available for a real recovery, not merely a public encryption key.

## Storage, configuration and verification

- Separately enumerate **only this project's** buckets and recursively export all object bytes, metadata and version considerations through authorized server-side Storage API access to the same encrypted, access-controlled destination. Check counts, paths and per-object checksums against the source without exposing names/content in chat. Do not make private buckets public or rely on Storage metadata alone. Existing `hosted-recovery.mjs` was written for ephemeral synthetic recovery, not an off-site production backup tool.
- Record a private, access-controlled configuration/recovery inventory covering Auth settings, MFA, email templates/provider, redirects, signing/dependent secrets custody, Storage bucket privacy, policies, RLS, functions, owners/grants, extensions and version constraints. Do not reveal secret values or assume database dumps reproduce provider state. Protect and retain the existing administrator's recovery methods.
- On an approved disconnected/disposable local target, use an authorized operator's decryption identity to check archive integrity, list the archive without publishing its contents, then restore to an **empty isolated target only** using a version-compatible Supabase-aware procedure. Verify selected counts and FK integrity, RLS/privileges, functions, identities and MFA recovery behavior, actual application login using synthetic identities, and restore of every copied object with checksum verification. A custom archive list alone is not a restore verification. Do not route restored services to actual SMTP/users or reuse real credentials. A restore against either live project is prohibited by this procedure.
- The snapshot across DB, Auth/provider and Storage is not automatically atomic. Record export windows and coordinate any changes; establish how to reconcile later writes. Record sanitized evidence: exact project, capture time, destination custody (not path/key), covered scopes, success/failure of decryption and isolated checks, known gaps and recovery point objective. No current verified backup exists until this evidence is obtained.

## Narrow migration failure

Keep public signup disabled. A reviewed function-only rollback may restore the previously captured exact definitions/ACL without restoring database rows, after checking current state and dependencies. The original signup function is unsafe for open signup; rolling it back does **not** authorize reenabling signup. A full restore can overwrite subsequent data and requires separate exact-resource approval, downtime planning and an independently tested recovery plan. Do not delete accounts, factors, objects or reset the database as rollback.
