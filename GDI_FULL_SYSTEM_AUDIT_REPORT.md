# GDI Digital Ecosystem — Full System Audit & Own-Server Migration Readiness Report

**Audit baseline:** `main` — `13120e1bdd1450bfdcac43f9260cf06f43837652` (latest main inspected; PR #22 merge).
**Decision:** **NO-GO** for production readiness and own-server cutover.
**Evidence-based readiness:** **36/100** (assessment band 35–40; see score rubric below).
**Scope:** repository/apps/backend/config review, local builds/typechecks/lint/audit, read-only platform metadata and isolated sandbox HTTP checks. No live deployment, production write, migration, DNS/credential change, destructive action, payment, or email sent.

---

## 1. Executive decision and rationale

The codebase is a coherent Next.js/Turborepo monorepo and passes build/type safety checks; however, a successful build is not evidence of secure data boundaries, complete user journeys, healthy hosted services, valid live hosting or recoverable operations. Public student-QR storage, a JWT-disabled arbitrary-recipient email function, dependency advisories, a mismatch between README deployment claims and actual repository/GitHub Pages configuration, unresolved Supabase health signals, incomplete Shop/Service Hub/Master OS routes, and absent testing/DR evidence are production gates.

**Do not deploy/cut over to a self-hosted server yet.** Continue with documentation and owner-authorized read-only investigation. Separate app-host migration from any Supabase database migration; keep the current hosted database until its health/backup/history are verified and there is a separately approved data migration plan.

## 2. Baseline and method

- Baseline main SHA: `13120e1bdd1450bfdcac43f9260cf06f43837652`; repository `gdiinternationalgroup-lab/gdigemsjewlry-`.
- Apps: Academy, Master OS, Service Hub, Shop. Shared packages: auth, feedback-wall, Supabase, UI.
- Validation: 4/4 `npm run build` pass, 8/8 workspace `npm run typecheck` pass; `npm run lint` fails before lint because `next lint` is deprecated and prompts for missing ESLint config.
- `npm audit --omit=dev`: 1 moderate + 1 high finding in Next/PostCSS dependency chain; candidate fix requires major Next upgrade (reported Next 16.5.2). No upgrade made.
- Sandboxed `next start` smoke, no Supabase env: Academy `/`, `/courses`, `/register` 200; `/api/health/supabase` 503 due missing sandbox env. Master OS `/` redirects 307 to login; `/login` 200; protected dashboard/student routes redirect 307 to login. Service Hub and Shop roots 200. These tests do not reach production.
- GitHub API reports legacy Pages root source `main:/`, HTTPS enforced; Jekyll Pages workflow succeeded. Supabase management metadata reports project control-plane healthy but service-level checks mostly unhealthy. Those are conflicting snapshots, not confirmed outage.

Evidence labels distinguish confirmed code/config, local test, platform metadata and inference/unverified impact. No personal/student record rows or secrets are included. More detail: [02 — Scope & evidence](docs/audit/02-scope-method-evidence.md).

## 3. Readiness scorecard

| Area | Score | Weight | Evidence summary |
|---|---:|---:|---|
| Source/build/type safety | 72 | 15% | Four app builds and eight workspace typechecks pass; lint/tests missing |
| Product/function completeness | 32 | 15% | Academy partial; Master OS stubs; Shop/Service Hub are landing-only |
| Auth/data security | 38 | 25% | RLS present; public QR, mailer JWT disabled, authorization matrix absent |
| Integration/service health | 25 | 15% | Supabase management health conflict; actual transactions unverified |
| Hosting/deployment | 28 | 15% | Legacy Pages vs dynamic Next; missing Wrangler configs claimed by README |
| Operations/recovery | 20 | 15% | No checked-in monitoring, tested backups, restore or rollback evidence |
| **Weighted score** | **36.05 → 36/100** | **100%** | Assessment band 35–40; judgmental weights, not certification |

GO target: >=80/100 plus **zero unresolved high/critical risks** and signed off staging, security, business, DBA and infrastructure gates.

## 4. Confirmed findings vs unverified items

### Confirmed source/config/platform facts

- Both Storage buckets `student-qrs`, `library-content` are public; hosted metadata and local migration agree on public read policies.
- `send-registration-email` function has `verify_jwt=false` in management metadata. Code accepts caller-selected email and interpolates caller content into HTML; wildcard CORS. Actual public reachability or secret activation not proven.
- npm production graph has moderate and high advisories (Next/PostCSS chain).
- 7 Master OS paths are 5-line placeholders; standalone Service Hub and Shop each have one page, no API route. No checkout/payment integration found.
- README refers to root/app Wrangler files, build/deploy commands and Cloudflare Pages; those files/scripts are absent in main. GitHub Pages is legacy Jekyll. Next app routes include dynamic SSR/API/middleware.
- Hosted Auth Site URL still points to Netlify Academy domain and allowed redirects include `*.netlify.app`, localhost 3000/3001.
- 17 public app tables have RLS enabled in hosted metadata; public read policies exist for intended catalog/events and Storage. RLS-enabled is a control foundation, not proof each policy is safe.
- Seven local app/master routes and sandbox HTTP results described above.

### Unverified / not alleged as fact

- Which provider currently serves each production app, exact DNS/traffic route and public host runtime; Pages successful build does not establish user traffic.
- Supabase service health impact, live data integrity and database recovery state; admin/provider escalation needed.
- Email function live deployment/reachability and Resend secret state. No emails were sent.
- Whether QR objects hold personal data or were accessed. No object content read.
- Hosted/local migration body equality (list call failed PostgreSQL password auth).
- User-visible workflows, RLS exploitability, responsive/browser/accessibility quality, actual performance and seed data accuracy.

## 5. App and feature conclusions

### Academy

Most complete app: public marketing, course/library/job pages, registration/login and student dashboard/QR/attendance. Async enrollment and QR/email side effects need robust result handling and isolated tests. No visible password reset flow was found. Supabase health endpoint locally returned 503 due absent sandbox env; this is not a live service test. Health endpoint’s green criteria and error disclosure need improvement.

### Master OS

Protected middleware and modules exist; smoke confirms unauthenticated redirect. Course/jobs/library/attendance/employee/feedback flows need role/negative tests. Several routes are five-line placeholders/duplicates; HR role picker and attendance scan input require database-backed authorization and validation tests. Attendance API does check signed-in teacher/admin but constructs `.or()` expression from raw QR input; exploit not established.

### Service Hub and Shop

Each standalone app is a shell landing page. Service requests/booking lifecycle and commerce checkout/orders/payments are absent. Corresponding database tables do not mean those business workflows are available. Do not market as full transaction products absent explicit scope and accepted tests.

## 6. Backend, auth and privacy

Supabase project ref `arrfwadhuzzpqveuqyvw`, region `ap-southeast-1`, PostgreSQL 17. Project control plane says ACTIVE_HEALTHY; service checker reports Auth/DB/REST/Realtime/Storage and pgBouncer UNHEALTHY, pooler ACTIVE_HEALTHY. Escalate, do not infer a full outage. RLS enabled on 17 app tables. Public catalog/event access may be intended; public QR access is a privacy concern; public library objects may bypass DB item-level entitlement if restricted files are present. Confirm classification without exposing user data.

Hosted migration ledger versions differ from filenames; migration list query failed password auth. Do not repair/replay/reset/seed production based on filenames. Auth config: email signup on, auto-confirm off, password min 6, TOTP MFA enabled, refresh rotation enabled; Site URL is Netlify. Verify staff MFA enforcement, reset/recovery, callbacks for selected host and account/session lifecycle in staging.

## 7. Hosting and self-host assessment

The app code can build and uses standard Next Node start scripts; this is **architecture compatible** with a Node host. The repo contains no native self-host runtime service configs, proxy, container, CI app deployment, health/observability, secrets management, capacity, backup/restore or rollback evidence. Do not use legacy static GitHub Pages for full dynamic app runtime. README/repo mismatch and live production provider are unresolved.

Initial low-risk path: choose/verify host and domains; deploy apps only to isolated staging on a patched supported Node runtime; keep Supabase hosted; private staff ingress; use secret manager; validate auth URLs; test logs/metrics/restore/rollback; only then consider owner-approved canary/cutover. Do not couple app host cutover with a database migration.

Detailed hardware/network/capacity evidence requirements: [12](docs/audit/12-self-host-requirements.md). Staged migration plan: [13](docs/audit/13-migration-deployment-plan.md).

## 8. Issue register and remediation roadmap

Machine-readable issue register: [`docs/audit/issue-register.json`](docs/audit/issue-register.json). It includes IDs, severity, status/evidence, impact, remediation, permissions, effort and whether a production change was made. High-level order:

1. Escalate Supabase health and verify backup/restore; confirm real production hosting and deployment path.
2. Close public QR and mail function exposure with authorized changes after staging verification.
3. Remediate Next/PostCSS dependency advisories safely.
4. Reconcile migrations, RLS/storage/private library policy, staff MFA/reset/callbacks.
5. Add lint/CI, unit/E2E/security/accessibility tests, realistic health probes and operational recovery.
6. Decide Shop/Service Hub scope and complete/de-scope routes; validate content/pricing/seed data.
7. Load test and set host sizing from actual traffic/SLAs; migrate app hosting only after approvals.

## 9. Permissions needed

- Supabase project admin/provider support for read-only component health, migrations, backup/restore plan; DB owner for schema/version verification.
- Supabase function/storage owner and security/privacy lead to approve any remediation; email provider admin for a non-delivering sink only.
- Hosting/DNS/network owner to identify current runtime and later approve a separate staging/cutover plan; no DNS was changed.
- GitHub repo maintainer/CI admin for workflow/test changes; product owner for feature scope and seed content.
- Business, legal/privacy/security, operations, DBA and infrastructure sign-offs before GO.

## 10. Limitations and safety declaration

No production database writes/migrations/resets/deletes, deployment, DNS, credentials, purchases, real auth-user creation, emails/messages/payments or external notifications occurred. No real customer/student rows or secrets are in this report. Browser visual testing and live host access were not available. Service health contradiction and exact hosting remain explicitly unresolved. This audit PR is documentation-only and must remain unmerged for user review.

## 11. Fifteen detailed documents

1. [Executive summary](docs/audit/01-executive-summary.md)
2. [Scope, method and evidence](docs/audit/02-scope-method-evidence.md)
3. [Architecture inventory](docs/audit/03-architecture-inventory.md)
4. [App audit](docs/audit/04-application-audit.md)
5. [Frontend/routes/UX](docs/audit/05-frontend-routes-ux.md)
6. [Backend/Supabase/database](docs/audit/06-backend-database-supabase.md)
7. [Security/privacy](docs/audit/07-security-privacy.md)
8. [Features/APIs/integrations](docs/audit/08-features-buttons-integrations.md)
9. [Hosting/deployment](docs/audit/09-hosting-deployment.md)
10. [Performance/dependencies](docs/audit/10-performance-dependencies.md)
11. [Quality/tests/observability](docs/audit/11-quality-testing-observability.md)
12. [Own-server requirements](docs/audit/12-self-host-requirements.md)
13. [Migration/deployment plan](docs/audit/13-migration-deployment-plan.md)
14. [Issue register and roadmap](docs/audit/14-issue-register-and-roadmap.md)
15. [Production readiness decision](docs/audit/15-production-readiness-report.md)
