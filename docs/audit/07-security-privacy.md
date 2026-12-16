# 07 — Security, identity සහ privacy review

**Review level:** static configuration/code + management metadata. Not penetration test; findings are exposure patterns, not proof of successful compromise.

## Confirmed high-priority controls

### SEC-01 — Student QR images public (High)

Migration makes `student-qrs` bucket public and adds public `SELECT` policy. Hosted metadata confirms both bucket public. QR payloads appear tied to student identifiers, and QR regenerating/attendance use exists. Public retrieval could reveal identifier/attendance token; actual object contents were not fetched. Restrict bucket/private signed URL; rotate existing QR/token scheme; avoid embedding stable personal ID; recheck cache/CDN and RLS.

### SEC-02 — Email function unauthenticated (High)

`supabase/functions/send-registration-email/index.ts`: `verify_jwt=false` from metadata; code accepts arbitrary email and full_name/id/URL, wildcard CORS, and sends through Resend when secret is set. No auth/role binding, quota/rate limit or visible recipient allow-list. Values are interpolated into HTML. Potential email abuse, phishing, HTML injection and resource spend. Function deployment/reachability/secret configured state not confirmed. Immediately disable dispatch or lock to signed authorization/verified registration and enforce ownership; validate email/URLs, HTML escape, quotas, bot controls, idempotency, least privilege; never test with real emails.

### SEC-03 — Sensitive health error details (Medium)

Health handler returns caught error text, counts/project host and default deployment account IDs. Avoid returning raw upstream exception to unauthenticated caller; use sanitized status/error correlation ID and full server logs with redaction.

### SEC-04 — Weak password baseline (Medium)

Hosted Auth minimum 6 chars; no visible reset-password flow in Academy app. This is not a demonstrated account compromise; requires owner security policy decision, upgrade min/password risk controls, reset + recovery tests, abuse protection. TOTP/MFA enrollment and refresh rotation were reported enabled; verify enforcement for staff/admin, recovery factor handling and session revocation.

### SEC-05 — Public files and entitlements (High/Medium, context-dependent)

Both Storage buckets public. Library items can be gated in DB by `is_free`/auth, but public file URLs may bypass DB rows. Determine content classification; move paid/private student files to private storage and signed download flow. Inspect no object content in this audit.

## Other code paths needing security tests

- Attendance endpoint enforces user and teacher/admin role, positive control. It constructs PostgREST `.or()` filter using raw input and returns detailed 404/error; strict QR format/length allowlist and generic responses recommended. Injection/filter bypass not proven; RLS still operates.
- Employee UI offers role assignments; profile update trigger and RLS should block unauthorized escalation, but test unauthenticated/student/teacher/HR/admin cases in isolated clone. Never infer app-level UI permission as security control.
- Role and PII select policies for staff may grant wider read than required. Define least-privilege field-level views and explicit privacy retention.
- Service requests/event bookings direct client writes need spam/ownership/rate-limit/input tests. No WAF/rate-limit/abuse config in repo evidence.
- `security definer` functions present; fixed `search_path=public` on second migration functions, but privilege/grants and owner behavior need DBA review.
- No CSP, HSTS, security headers, origin allowlist/CSRF review, dependency automation, secrets scanning evidence or threat model located in repo.

## Secrets and privacy

Only env names were inspected; secret values are not in report. `.env.example` lists public Supabase variables and comments optional service role secret. Do not commit service-role/Resend/database keys; use host secret manager, rotation process, CI secret scanning, separate staging/live keys. Public Supabase anon key is expected only with RLS; privileged key must be server-side only. No customer/student row data was used in outputs.

## Required verification before GO

1. RLS deny/allow tests for anon, student A/B, client, teacher, HR, marketing, admin; each relevant select/insert/update/delete and storage object.
2. Test Edge Function auth/quotas with dummy sink, escaped hostile names and arbitrary recipient rejected; verify no emails transmitted.
3. Validate CORS/origins and abuse guard; staff MFA enforcement; password reset and account recovery.
4. DB admin review of functions/grants, Storage object public access, PII minimization/retention, audit log and breach response.
5. SAST/dependency scans, headers/CSP, secret scan, DAST against isolated staging only.
