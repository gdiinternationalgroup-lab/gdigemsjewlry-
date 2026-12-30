# GDI system status report — read-only audit

**Decision: NOT READY for event staging release or production.** This is the first-pass report for the urgent audit, not a completed comprehensive infrastructure/security certification. Evidence is labelled below. No hosted resource, credential, application, data, DNS, service, integration or deployment was changed during this audit. No unrelated untracked files were changed. The working tree already contained an uncommitted inventory update and unrelated `deploy/backend-staging/` files; preserve them.

## 1. Hosting and runtime

- **Owner-reported, not independently host-inspected:** the authorized existing private Hetzner Master OS has container `gdi-master-os-staging-release-50599564629-2`, image `gdi-staging-accepted:ci`, port `13247`, application health `{"status":"ok"}`, project match `qxzraecsywjqefjzsmca`, and successful administrator login and MFA. Do not reinstall or replace it. Host load, image ID, actual bindings, capacity, staff permission boundaries, live records and current application connectivity were not independently verified by this audit.
- Release provenance previously recorded for the accepted staging artifact links `gdi-staging-d5a81c4-50599564629-2` and run `50599564629` attempt 2 to source `d5a81c4d29e505d9b4263f9e6dccb9bc769b6d67`; archive SHA-256 `ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07`. The container name and owner report are not an independent image digest/commit attestation. The PR head is newer; no evidence establishes it was deployed to the host.
- Public site `https://gdilk.ceyteq.online/` is owner identified. Its current origin hosting provider, DNS/proxy path, version and backend were not independently verified. Student and admin subdomains are proposals, not verified deployments. We cannot conclude whether Netlify is in the public site's serving path.
- GitHub Pages API reports a built legacy Pages site sourced from `main` at `https://gdiinternationalgroup-lab.github.io/gdigemsjewlry-/`; it is not proof this is the official site or that it is unused. GitHub deployment history contains a successful `production`-named deployment for main `cccbea8c...` with no environment URL and successful `github-pages` history; this does not prove either current live routing or the recipient infrastructure.
- Netlify status checks for PR 28 explicitly identify Academy and Master OS **deploy previews**. Neither is the owner-authorized Hetzner Master OS. Whether Netlify also serves an active production site is unknown. Cloudflare `Workers Builds: gdigemsjewlry` remains in progress and links to a production-labelled build; its actual branch routing and deployment effect are unknown. Do not assume it is preview-only, nor that production changed.

## 2. Repository, applications and connections

Branch `arena/1e99fc5d-gdigemsjewlry`, HEAD `28383ccd8a04b7ee3224b3be98cd48dcf51cbcc5`; [PR 28](https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-/pull/28) is open, draft and unstable. An uncommitted documentation update is not in this SHA.

| Source | Purpose and observed state | Deployment/backend evidence |
|---|---|---|
| `apps/academy` | Public Academy site plus portal routes; premium/app pages on branch | 13 source files reference shared Supabase/config; live version, host and backend unverified. Public-only Docker delivery is configured. |
| `apps/student-app` | GDI Mobile App PWA, course guide and explicit unavailable states | 6 source files reference shared Supabase/config; branch dev uses port 3002. No verified hosted deployment. Signup, admissions and checkout are disabled or incomplete. |
| `apps/master-os` | Staff dashboard, students/courses/library, protected routes | 22 source files reference shared Supabase/config. Owner-verified older Hetzner release above; no proof current branch is deployed. |
| `apps/service-hub`, `apps/shop` | Additional future applications | Each has one Supabase/config reference; deployment and integration unverified. They are not event-release requirements. Shop and Mobile App both default to port 3002 in development; do not run both on the same binding. |
| `packages/academy-content`, `auth`, `feedback-wall`, `supabase`, `ui` | Shared content, role contracts, feedback, clients/types and brand/UI | Source sharing does not prove one deployed backend. Privileged access remains server-only. |
| `supabase/functions` | Registration email and QR code | Previous review found unsafe email behavior; QR endpoint deliberately returns 503. Neither should be enabled. Current staging lists zero Edge Functions. |
| `deploy/`, Compose, `.github/workflows/` | Templates, installer/recovery and CI/release | Existence is not authorization to run them. Compose examples include disabled profiles, not proof of running services. Do not run legacy CEYTEQ scripts or touch unrelated services. |

Master OS source guards enforce staff role and MFA AAL2 on protected routes and fail closed for unknown routes. Earlier synthetic tests covered selected boundaries, not every staff permission or all private records. Owner reports login/MFA worked; record contents and course operations have not been independently reviewed in this audit.

## 3. Backend and environment separation

Read-only Supabase connector confirms `gdi-master-os-staging` project `qxzraecsywjqefjzsmca`, PostgreSQL 17.12, region `eu-central-1`, `ACTIVE_HEALTHY`; Auth, database, REST and storage health report healthy. Health is not functional or authorization proof. Staging currently lists no Edge Functions and five ledger versions: `20261219155739`, `20261219155809`, `20261219155845`, `20261219160623`, `20261219181246`. Repository has two base files under `supabase/migrations` and additional review-only candidates under `supabase/drafts`; version/hash differences require semantic catalog and migration reconciliation, not blind replay. No schema was changed.

Previously inspected staging metadata showed 17 RLS-enabled public tables and private `library-content` and `student-qrs` buckets. RLS enabled alone is not a security review. Effective authenticated column UPDATE grants exist on `students.status`, `enrollments.status` and `library_items.file_url`, subject to policies; events/feed have policies without effective direct grants. Do not regrant without complete privilege and policy review. Existing `handle_new_user` accepts client-selected `student`, `client` or `customer` and writes a predictable legacy attendance URI; do not enable it as the event credential or treat signup as student-only. Historical signup was disabled; current Auth settings and templates were not fetched because the connector's broad config response can contain sensitive configuration.

Production Core project was identified in earlier GDI-only inventory as `arrfwadhuzzpqveuqyvw`; no production database access or changes in this audit. Exact current production endpoints, schema, Auth settings, email configuration, secret isolation, backups and actual application-to-project mapping are **unverified**. Maintain separate staging and production data/credentials; never infer isolation solely from names. Resend sending domain is owner-reported; no provider configuration or delivery test was performed and templates were not changed.

## 4. Tests and known functionality

- At the current SHA, GitHub CI `50693259412` passed its lint/types/tests/builds/browser-smoke job; the separate isolated Core job `50693248677` passed selected local-Supabase, image-recovery, private HTTPS and installer rehearsals. These use the stated synthetic scopes, not production acceptance. Historical local results were 82 unit tests, ten packages typechecked, five app builds and no audit vulnerabilities; they do not demonstrate integration.
- [Mobile browser run 50693248712](https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-/actions/runs/50693248712), job `156425163463`, failed its Playwright step at this exact SHA. Owner reports 15 failures and five passes. GitHub job metadata confirms failure, but detailed log retrieval returned EOF and zero artifacts were uploaded. Console/network errors, screenshots, traces and root cause are unavailable. No failed assertion has been skipped or weakened. No passing Mobile App rerun or iPhone Safari/device evidence exists.
- Working within stated evidence: owner-reported existing admin login/MFA/health; selected earlier synthetic Core acceptance and recovery; local content/weight-conversion/public UI and builds. Not proven: working end-to-end admissions, OTP delivery, account linking, voucher issuance/email/redemption, secure QR scanning/check-in, central CMS interactions, sandbox payment, entitlement enforcement in real backend or AI.
- Major security risks: predictable legacy QR; unsafe legacy email sender; unreviewed signup trigger/role semantics; unreconciled effective grants/policies and migration drift; unavailable independent security review; unconfirmed Cloudflare production trigger; no verified real email or safe deployment path for new components. Unsupported functionality must stay disabled.

## 5. CI, integrations and cleanup inventory

The current branch `deploy.yml` is `workflow_dispatch`-only, limited to `main`; its matrix builds only the public-only Academy, and runner production deployment requires the production environment and an enable flag. This is not an approved release workflow for the new Student App or Master OS. Other PR workflows run tests and some use exact-SHA protected staging gates; this observation does not constrain external GitHub apps. GitHub reports `production` has reviewer and branch-policy rules, `gdi-synthetic-staging-recovery` reviewer and branch-policy rules, `gdi-synthetic-staging` branch policy, and a separate `staging` environment with no listed protections. Effective external app controls and secret values were not inspected.

| Disposition | Resource | Reason / boundary |
|---|---|---|
| KEEP | Owner-verified Hetzner Master OS container, accepted image/artifact and recovery evidence | Existing working staging foundation; do not recreate, stop or replace. |
| KEEP | Supabase projects, migrations, backups, tests, rollback scripts and MFA/RLS protections | Required continuity/security; no cleanup by age. |
| KEEP | GitHub repo, draft PR, workflows needed for checks and exact-SHA gates | Existing review path; never merge automatically. |
| UPDATE, after review | Workflow failure diagnostics and Student App tests | Need sanitized logs/traces without exposing records/secrets, and full passing test evidence. PR push is paused pending Cloudflare safety confirmation. |
| UPDATE, after dependency/security review | Legacy signup, QR/email and review-only migration candidates | Unsafe or incomplete, but do not activate until isolated tests and explicit staging migration approval. |
| OWNER APPROVAL REQUIRED | Netlify projects/previews, Cloudflare integration/build settings, Pages, webhook/GitHub Apps | Live dependencies and effects not established. GitHub repository webhook listing returned 403; installation enumeration requires privileges not available to this integration. No unlink/deletion/revocation authorized. |
| ARCHIVE candidate only | Historical unused deployment configuration | No particular file proven unused; establish source/target dependencies and rollback first. |
| REMOVE | None confirmed | No file or service has yet been demonstrated redundant and safe to remove. |

## 6. Required decisions and owner-operated diagnostics

1. Confirm event application fields/consent, existing-student identity-linking process, approver/scanner roles, voucher eligibility/expiry/redemption rules, event check-in policy and manual fallback. Never silently merge users or infer a 20% discount.
2. An authorized Cloudflare/GitHub administrator must verify whether PR builds can publish to the live production Worker/site and stop unintended production deployment if necessary. Inspect Netlify active production domains and repository/application installations before deciding any cleanup. Do not paste tokens, URLs containing secrets, account settings exports or private data into chat.
3. Provide sanitized Playwright assertion/error excerpts because job-log download fails here. Include first failure per case; exclude cookies, keys and personal data. Approve safe synthetic diagnostics/artifact retention only after confirming they contain no secrets.
4. Before hosted tests, approve the exact reviewed migrations, test isolation/fixture cleanup, approved sender/template and staging email configuration. Real delivery requires owner-approved synthetic addresses and must not activate paid services without approval.

Optional owner-run read-only capacity check **only if current container/host capacity is needed for release planning**. It inspects only the named container plus aggregate memory/disk; it does not print environment variables, logs, database rows, other containers or credentials. Run in Windows PowerShell using the already configured alias. It uses `sudo -n`, so it cannot prompt for sudo; if permission is unavailable it exits rather than changing privileges. SSH itself may prompt for your existing authentication. Keep the window open until the command finishes. Output should show the exact container, its image and `running`, a binding consistent with the owner's private setup, plus resource figures; `no-healthcheck` is not proof of failed HTTP health. Image ID is not by itself source provenance. Do not paste sensitive or unexpected output; report only status/capacity and stop on errors.

```powershell
@'
set -eu
c=gdi-master-os-staging-release-50599564629-2
sudo -n docker container inspect --format '{{.Name}} | {{.Config.Image}} | {{.Image}} | {{.State.Status}} | {{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}} | {{json .NetworkSettings.Ports}}' "$c"
sudo -n docker stats --no-stream --format '{{.Name}} | CPU {{.CPUPerc}} | Memory {{.MemUsage}}' "$c"
free -h
df -h /
'@ | ssh -T gdi-staging-install 'bash -s'
```

No command here verifies actual student data, application authorization, the correct Supabase connection or free space reserved for a new deployment. The existing private port is occupied, not an available port. Fresh resource-specific port checks are required immediately before any separately approved installation. Do not use unverified recovery port 13248.

## 7. Ordered plan, estimates and gates

- **P0 audit:** finish owner-authorized external integration dependency mapping, get safe browser errors and fresh GDI-only capacity. Preliminary estimate: 0.5–2 working days *after access/evidence is available*, not a commitment. No removals or new hosting during audit.
- **P1 event workflow:** finalize rules; implement student-only registration and verified email OTP, application review, separate voucher/payment/enrollment states, revocable non-guessable credentials and atomic authorized check-in; isolated real Supabase, email and concurrency/security tests; independent review. Preliminary engineering estimate **several days to multiple weeks**, highly dependent on unresolved rules, provider access, existing data linking and review. No safe event-date promise.
- **P2:** integrate verified courses/student dashboard and website/Mobile App against the correct staging backend without changing accepted Master OS until a reviewed release; estimate pending P1 findings.
- **P3–P5:** central content/notifications, premium, provider sandbox, AI and social integrations remain disabled or unavailable until separately implemented and verified. Estimates are not credible yet; paid providers/production require separate approval.
- **Release sequence:** reviewed source → exact-SHA CI and real browser/device tests → independently verified immutable per-app artifacts/provenance → approved staging migrations and resource-specific backup/restore plan → owner-approved isolated protected staging deployment on correct GDI resources → health/security/E2E acceptance → separate production authorization. No new preview or deployment during P0.

Acceptance requires synthetic real OTP delivery and linking; application→authorized approval→voucher delivery/redemption→secure QR→staff scan/duplicate prevention→enrollment; cross-user denial and MFA; exact backend and credentials separation; browser coverage including real iPhone Safari/device; relevant website/app shared feed, sandbox payment/entitlement and AI only when those features are configured for release. Capture evidence without personal data.

**Rollback readiness:** the previously verified immutable staging archive and earlier selected recovery/installer rehearsal are preserved, but they do not prove rollback of new schemas, Auth, storage, emails or apps. A new release is blocked until exact-resource inventories, compatible backup/restore, verified application image digests, health checks, independently reviewed migration rollback and an owner-approved cutover/rollback rehearsal exist. Preserve the currently working container until a replacement is independently verified and approved.
