# Command 03 — Implementation progress

Updated: 2026-12-04 (UTC)
Current branch: `arena/51e885e6-gdigemsjewlry`
Audit/implementation PR: #23 — OPEN, unmerged (title/body updated; commit `80d0777` pushed to this branch; automated checks pending)

## Executive decision

**Production NO-GO. Staging is not yet executable.** Application hosting preparation is in the repository, but CEYTEQ host access, Docker runtime proof, isolated Supabase staging and owner approvals are missing. Existing Supabase stays the backend. No live system was modified.

## Workstream status

| Workstream | Status | Evidence / remaining gate |
|---|---|---|
| Four-app runtime and deployment package | Prepared, not host-verified | Standalone outputs, Compose, Dockerfiles, Nginx templates, health routes and scripts exist. Docker/Compose and CEYTEQ host unavailable; builds/runtime/proxy/TLS not rehearsed. |
| Supabase service health | Partial, discrepancy open | Read-only metadata shows major services `ACTIVE_HEALTHY`; Realtime details report `db_connected=false`, `replication_connected=false`. Owner/provider investigation and restore proof required. |
| Supabase schema and RLS | Confirmed gaps, remediation draft only | 17 public tables have RLS (not FORCE); policies expose public buckets, authenticated non-free library rows and active-status self-enrollment. Profile role-change protection absent. No writes performed. |
| Supabase migration history | Blocked on DBA comparison | Hosted versions `20261204212712`, `20261204221608`; local files use `20261204000000`, `20261204010000`; hosted `library_items` has no `course_id`. Draft remains unapplied pending complete schema reconciliation and isolated rehearsal. |
| Auth and Edge Functions | Source remediation incomplete in hosted configuration | Auth min password 6; TOTP available, Netlify wildcard and localhost redirects present. Email function active with `verify_jwt=false`. No config/function deployment or email sent. |
| Storage privacy | High risk confirmed; object impact unknown | `student-qrs` and `library-content` are public and have public SELECT policies. Objects not inspected. No downloads or bucket changes. |
| Dependencies and app fixes | Previously verified locally; recheck required | Prior results: `npm audit --audit-level=high` 0 vulnerabilities; 4/4 app builds, 8/8 typechecks, lint 0 errors/49 warnings, 6/6 unit tests. Results not rerun in this continuation. |
| Browser QA / accessibility | Incomplete | One prior liveness Playwright test passed; full browser suite unavailable without Chromium; accessibility and responsive review not run. |
| GitHub CI/deployment integration | Prepared, no remote run | Workflows exist. Requires protected environments, isolated self-hosted runner, GHCR permissions, main-only trust controls and fresh CI. |
| Install/update/rollback | Prepared, static syntax only | Added staging bootstrap that only installs placeholder env, wrappers for release update/rollback. Shell syntax passed. No Docker invocation tested. |
| CEYTEQ staging | Not ready | Host access, owner preflight, Docker/Compose, collision inventory, isolated staging Supabase, synthetic data, fake mail, runner, TLS/hostname approvals outstanding. |
| Production and cutover | Not authorized / NO-GO | No production DNS, deployment, Supabase migration/config, or service changes. No merge to `main`. |

## Repository verification (rerun 2026-12-04)

`npm run lint && npm run typecheck && npm test && npm run build` exited 0: lint 0 errors/49 warnings, 8/8 workspace typechecks, 6/6 Vitest unit tests, and all four app builds. `npm audit --audit-level=high` exited 0 with 0 vulnerabilities. `bash -n deploy/scripts/*.sh`, `git diff --check`, JSON parsing/19-unique-issue validation, YAML parsing of both Compose files and both workflows, and PostgreSQL parser syntax validation of the draft migration (54 statements) passed. These are syntax checks only, not Docker/Compose evaluation or schema execution. Fail-closed CLI smoke checks returned exit 2 for production bootstrap, invalid release tag, and invalid rollback target; no Docker commands ran. Full Playwright/browser suite not rerun because Chromium is unavailable; prior single liveness check remains the only browser evidence. Docker/Compose engine evaluation and SQL schema execution were not run here. A prior Next development server remains bound at port 3000; this turn did not start or stop it.

## Read-only Supabase verification (2026-12-04)

Project ref: `arrfwadhuzzpqveuqyvw` (GDI Gem and Jewelry Academy). Connector health reports Auth, DB, REST, Storage, pooler and Realtime `ACTIVE_HEALTHY`, but Realtime service detail simultaneously reports `db_connected=false` and `replication_connected=false`; treat as unresolved, not green. 17 public tables reported RLS enabled and FORCE RLS false. `pg_policies` returned 36 public/storage policies. Public buckets: `student-qrs`, `library-content`. Edge Functions: QR function active/JWT required; registration email active/JWT not required. Auth currently has minimum password length 6, TOTP enabled, and redirects include Netlify wildcard/local host.

Queries were read-only SELECTs/metadata. One catalog query was rejected because `pg_tables` in this managed PostgreSQL does not expose `forcerowsecurity`; it was corrected to `pg_class` and succeeded. No DDL/DML, migration, bucket/function/auth settings changes, user creation, email, or object downloads occurred.

## Audit register

All 19 audit findings remain in `docs/audit/issue-register.json`. Specific new live evidence was added to SEC-01, SEC-02, OPS-01, DB-01, AUTH-01 and DB-02. Other issue statuses remain as previously evidenced; none should be considered closed solely from this progress update. High-risk items are not accepted or waived.

## Owner decisions and actions required before staging

1. Provider/project owner resolves Realtime status discrepancy and demonstrates backup/PITR restore path.
2. DBA reconciles hosted migration history and complete schema, especially missing `library_items.course_id`, policy/function drift, and draft migration assumptions. Perform review and rehearsal only on isolated staging.
3. Privacy/content owner classifies bucket content and approves an object-access/cache remediation plan; do not export PII.
4. Function owner reviews the active JWT-disabled registration-email function, ensures it cannot be abused, and tests changes with an isolated fake email sink; no production messages.
5. CEYTEQ owner provides written host/OS/capacity, proxy, TLS, network/port inventory, safe include procedure, monitoring/restore requirements and no-interference authorization.
6. GitHub owner provisions locked-down main-only runner, `staging`/`production` environments, production reviewers and GHCR rights; production environment must be protected before dispatch is enabled.
7. Product/content/legal owners decide Shop/Service Hub scope, validate seed/promotional content, and agree performance/accessibility acceptance.
8. Maintainer reruns all checks and full browser E2E, reviews warnings and security changes, then commits reviewed work to the active branch. Keep PR #23 open until explicit review/approval.

## Next verification gate

With no host access, safe next actions are repository review and mocked tests for install/update/rollback failure behavior and shell/workflow/static checks. When prerequisites exist: staging preflight → isolated synthetic staging deploy → auth/RLS negative matrix → fake-mail checks → health/monitoring → backup/restore drill → exact-tag rollback rehearsal. Only signed acceptance evidence can change staging status. Production needs a separate owner-approved change plan and DNS/cutover authorization.
