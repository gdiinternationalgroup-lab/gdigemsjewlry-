# 14 — Issue register summary සහ remaining-work roadmap

> **Implementation update (2026-12-04):** The 19-item JSON register remains the source of truth. Each issue now has `implementation_status` and an implementation note. Source work is local and must not be confused with a hosted fix: there have been no production Supabase writes/deployments, no CEYTEQ deployment, and no production traffic/DNS changes. Current verification and owner gates are in [`docs/handover/2026-12-04-implementation-handover.md`](../handover/2026-12-04-implementation-handover.md).


Machine-readable full issue list: [`issue-register.json`](issue-register.json). Severity distinguishes confirmed code/config fact from unverified impact. Effort uses approximate engineer-days, excludes owner approval/platform support delays.

## Priority 0 — Contain/high confidence (0–2 weeks)

- **SEC-01 High:** make student QR objects private/short-lived signed access; assess rotation and logs (3–6d + operator review).
- **SEC-02 High:** lock down email Edge Function JWT/ownership, HTML escaping, recipient validation, quotas/rate limit, disable production sends until verified (3–7d + function/admin access).
- **OPS-01 High:** investigate Supabase health status discrepancy, assess incident and provide recovery/backup evidence (1–3d admin/operator; outage cause unknown).
- **HOST-01 High:** establish actual production app hosting and runtime/deploy process; README and repo disagree (1–3d owner/admin).
- **DEP-01 High:** remediate Next/PostCSS advisories; major Next upgrade candidate requires test/review (2–5d).

## Priority 1 — Gate production (2–6 weeks)

- **AUTH-01 High:** password reset, staff MFA policy, redirect/callback ownership; 3–6d plus UX/product decisions.
- **DB-01 High:** migration history/version mismatch and least-privilege RLS/storage policy test; 3–8d DBA/security.
- **QA-01 High:** test infrastructure, lint, CI, E2E/authorization matrix; 5–10d.
- **OPS-02 High:** backup/restore, monitoring, alerting, rollback, runbooks/DR; 5–10d ops.
- **APP-01 High:** define and implement Shop/Service Hub Phase 2/3 workflows if still in scope; estimate not reliable without requirements (2–8+ weeks).
- **OS-01 Medium/High:** complete or remove duplicate placeholders and admin flows; 5–15d.
- **PRIV-01 Medium/High:** classify library files, employee/profile/student PII and minimize reads/retention (3–8d).

## Priority 2 — UX/performance and governance (6+ weeks)

- **UX-01 Medium:** route/button inventory and authenticated error/retry states; 3–6d.
- **PERF-01 Medium:** run Core Web Vitals/load benchmarks, optimize images/fonts/cache and size host from actual data; 3–8d.
- **GOV-01 Medium:** synthetic seed ownership, retention, notices, pricing/claim validation, accessibility and operational ownership (2–5d).

## Exit conditions

No High issue without named owner/risk acceptance and evidence. Critical/High unmitigated security/data risk blocks go-live. Require all app builds + lint + tests; E2E role matrix; app host verified; Supabase incident status accepted; restore+rollback rehearsal; access to alerts; all key product scope implemented or explicitly de-scoped. Readiness >=80/100 and sign-off by business, security, DBA, infra.

### Permissions needed (no action taken)

Supabase project admin / database owner for health and migration history; storage/function owner; email provider administrator (dummy/test domain); GitHub repo owner for workflows; hosting/DNS/network owner for live provider and eventual cutover; product owner for payment/service scope; privacy/security owner for retention and MFA decisions.
