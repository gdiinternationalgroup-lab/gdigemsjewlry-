# GDI backend / Master OS — Phase 01 readiness

Audit: 2026-12-19 UTC. Scope: current session branch, source, read-only Supabase management metadata and catalog queries, local synthetic-configuration tests. No production data rows were read. No server login, Supabase mutation, migration, deployment, Caddy/DNS/firewall change, or change to other projects was performed. This is a staging preparation draft, not an activation approval.

## Project identity and live metadata

The connected Supabase account lists **GDI Gem and Jewelry Academy**, ref `arrfwadhuzzpqveuqyvw`, matching `supabase/config.toml`; region ap-southeast-1, project status ACTIVE_HEALTHY. The owner should still confirm organizational ownership and the separation of the proposed staging project from all production projects. All listed service checks reported healthy, though Realtime also reported `db_connected=false` and `replication_connected=false`; their significance needs provider review, not an outage claim.

Read-only catalogs report 17 public tables with RLS enabled; this is not proof policies enforce intended boundaries. Hosted migration ledger has versions `20261204212712` and `20261204221608` for the initial/core names; checked-in migration filenames use different timestamps. Reconcile exact content/ledger in isolated staging before considering changes. Nothing was migrated or seeded.

Auth metadata: signups disabled; TOTP enabled; minimum password length six; site URL points to an older Netlify hostname and allowlist includes wildcard Netlify and localhost. These need review with the owner before any approved sign-in rollout, not an automatic change. MFA enforcement in Master OS proxy requires AAL2 for protected paths. Verify recovery, enrollment, cookie/security properties and RLS with synthetic accounts.

Both deployed Edge Functions are reported ACTIVE version 3 with JWT verification on; management list did not return source, so deployed code parity is unknown. The repository's email function accepts caller-supplied recipients, content and links and interpolates them into HTML; authentication alone would not establish authorization or prevent abuse. The local QR function uses service-role access and produces identifiers/images; review ownership, token lifetime, privacy and access paths in staging. Neither function was invoked.

## Security blockers

- Hosted `student-qrs` and `library-content` buckets are public with public object-read policies. Determine whether data requires privacy; QR attendance and restricted library features remain disabled. No object content was inspected.
- Online-class SELECT policy permits any authenticated user, despite its enrollment-oriented name. Library item SELECT permits any authenticated user for all items. Validate intended entitlements before enabling either workflow.
- Staff profile read policy permits every listed staff role to read profiles; employee-page UI filtering is not an RLS boundary. Data minimization and role-by-role direct API tests are required.
- Authenticated users have UPDATE grants on profile role; a hosted `prevent_role_self_escalation` trigger exists and checks the caller's role. Its existence is encouraging but not an end-to-end security proof. Test non-admin, admin, self-role changes, null/edge conditions and privilege paths against isolated synthetic accounts; never test privilege escalation on production. Role management flag remains off.
- Self-enrollment INSERT is present at the database level for the matching student; disabling a UI flag does not revoke direct API capability. Review RLS and business rules before use.
- Auth configuration, role policy, storage, function security, rate limiting, audit logs, backup and recovery all require independent staging validation and owner approval. Never assume an anonymous/publishable key is confidential; no service-role secret may enter browser code or Docker build args.

## Code and feature state

Shared browser/server Supabase clients read `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` or publishable key. Next.js embeds NEXT_PUBLIC variables at build time. Existing production Compose/Dockerfile intentionally hardcode Academy public-only behavior and disabled sensitive flags and do not pass Supabase config. This work does not change them. The separate Master OS staging Dockerfile embeds only its staging public URL/key; runtime gets the same values. Existing Academy public-only restrictions were not disabled. Academy backend-connected build and its secure release remain future work, not implemented or authorized here.

Master OS server proxy checks a valid Supabase user, staff profile role, route map and MFA AAL2, and fails closed on service errors. Code includes student, course, employee, jobs, library, feedback, classes and attendance interfaces. Several legacy routes are redirects. Role editing and attendance scanning are flag-gated, but other admin interfaces can mutate data; only a separate synthetic backend may be connected. We have not verified actual administrator sign-in, role-specific authorization, registration records, student/course/staff operations, enrollment or negative RLS cases. They must not be represented as complete.

## Changes and tests

New files only under `deploy/backend-staging/`: isolated Master OS Dockerfile and Compose draft, protected env example and validator, staging-only connectivity probe, local health/unauthenticated response probe, Windows SSH preflight wrapper, test suite and this report. No production configuration or public website source was changed. Compose does not itself enforce validation and remains untested on Docker. Read README warnings before any use.

Local results: dependency installation passed (npm peer dependency warnings); all 8 workspace typechecks passed; ESLint passed with 11 existing warnings; 11 existing route/security unit tests passed; staging validator 7 Node tests passed (includes cleanup test); Master OS Next.js production build passed using fake URL/key and disabled flags. Local `next start` smoke returned 200 for liveness and login and 307 to login for unauthenticated dashboard, students, employees and attendance API. It warned standalone output should use the standalone server; Docker standalone image was not tested. No valid login, MFA, real backend, negative RLS, image build, Compose, PowerShell or server test was run. Docker and PowerShell are unavailable in this environment.

## Server and deployment gates

Current live GDI server image, free port, remaining memory/disk, Caddy include arrangement, existing certificates and backup state are unknown. Compose sets an initial 768 MiB application limit plus tmpfs (64 MiB /tmp, 128 MiB Next cache) and CPU 1; actual peak memory and host headroom must be measured. This is not a host capacity estimate. The proposed admin hostname must be owner-selected and distinct from the current public site; no Caddy file or DNS has been written. Admin ingress should have an additional approved private access control in addition to login and MFA.

Read-only Windows preflight: see `README.md` for `Server-Preflight.ps1`; authentication and known-host setup remain with owner. The preflight may show other workload names, so redact privately before sharing. It doesn't need or request credentials in chat.

Backup/restore verification, isolated staging installer, final deployment and rollback scripts are **not delivered as ready-to-run**: host-specific operations cannot be made safe without verified paths, permissions, current release/image and restore procedure. Existing public-only deploy scripts are not a connected Master OS deployment package. No production deployment, mutation, or feature activation should be attempted on the basis of these draft files.

## Owner actions and time

1. Confirm the identified GDI Supabase project and provide an independently isolated staging project/branch with synthetic data, staging-only public URL/key and test identities through an approved private channel; do not paste credentials into chat. Project/branch creation and schema setup may require a separate approved plan and DBA reconciliation. No replacement project was created.
2. Run the read-only PowerShell SSH preflight with existing authorized access and share only redacted GDI-relevant host capacity, Docker/Compose versions, port availability, proxy ownership and current GDI image/release. Approve a separate administrative hostname and access model. Do not share SSH credentials.
3. Arrange security/DBA review and isolated positive/negative tests, including backup and restore drill. Separately approve any auth, RLS, storage, migration, DNS or Caddy change.
4. After staging passes and the host-specific backup/rollback package is reviewed, decide separately whether to authorize production activation.

No reliable end-to-end duration is available until staging access, security findings and host details are known. A planning window of 1–2 hours for an already-tested owner-operated host installation and smoke check is only a provisional operational estimate, excluding remediation, staging, approvals, DNS/certificate propagation and rollback investigation.
