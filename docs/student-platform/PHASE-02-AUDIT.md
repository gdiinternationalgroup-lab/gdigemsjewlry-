# Student Platform Phase 02 — focused audit and working plan

Status: development in progress; **not approved for deployment**. Source and previous synthetic evidence are distinguished from the owner's report of the running Master OS. No production, CEYTEQ, hosted staging data, or server was accessed for this audit. No migration or deployment has been performed. The owner confirmed the event is **27 December 2026, Sri Lanka time**.

## Existing repository capabilities and gaps

| Area | Evidence in this repository | What is not established / missing |
|---|---|---|
| Auth / profile | `packages/supabase` supplies SSR/browser clients and typed tables. Master OS `proxy.ts` enforces staff identity and AAL2 in the app; candidate SQL supplies additional database controls. | Student signup is disabled in the previously verified staging Auth configuration. A safe activation process, confirmed redirect allowlist, abuse controls and complete account-recovery tests are still required. A client-supplied role is not authorization. |
| Existing website | `apps/academy/.../register/page.tsx` can call Supabase signup, gated by `NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION`; course-interest RPC is separately gated. | It is not the requested multi-step admission application. The live registration link is untouched. No claim is made about current live website behavior. |
| Student records / approval | `students`, `profiles` and `enrollments` exist. Master OS `academy/students/page.tsx` lists students and permits admin status updates; earlier synthetic staging acceptance covered a narrow approval/rejection flow. | A student status is not a complete application, and is not payment or course activation. No requested multi-step submission, review queue, history, phone confirmation, document review, or linking/import flow is established. |
| Courses / enrollment | Course catalog and enrollment tables exist, with an isolated candidate RPC for pending course interest. Existing app source has a course management view. | Full admissions, batch assignment, course starting date/lifecycle, and backend-supported student-facing course permissions require reconciliation and tests. Do not infer active enrollment from student approval. |
| Vouchers | Baseline `vouchers` contains student, code, value, used flag and creation time. | Campaign eligibility, percentage policy, validity window, secure redemption, revocation, concurrency control, issuance history, and email delivery are missing. No universal 20% discount is authorized. |
| QR / scanning | `generate-student-qr/index.ts` deliberately returns 503; attendance scanning is feature-gated and uses an attendance RPC, not a reviewed event check-in protocol. | Legacy QR must not be enabled. Secure revocable/expiring credentials, non-sensitive payload, authorized verification, duplicate-safe event check-in and manual fallback need a new design and isolated tests. |
| Storage / documents | Core candidate includes private bucket protections for existing QR/library functionality. | A student admissions document bucket, file validation, private upload/download permissions, retention and cleanup policy have not been implemented or reviewed. |
| Email | `send-registration-email` source exists and uses Resend when a secret is supplied. | It contains obsolete APK/sender URLs and accepts caller-provided content/recipient; authorization, escaping, idempotence and delivery behavior are not adequate for this phase. Do not deploy or use it as a trusted notification pipeline. Current deployed function/configuration was not inspected in this audit. |
| Payments | No reviewed phase-specific student payment verification workflow found in the audited student path. | Amounts, evidence, receipts, installments and authoritative payment confirmation remain unimplemented. No gateway is activated. |

Existing docs under `docs/core/` reflect earlier points in time and must be read alongside actual run evidence. The owner reports Master OS staging authentication, MFA and dashboard access were demonstrated; this audit did not independently repeat them.

## Current development slice

- `apps/student-app` is independently buildable in the monorepo. It includes the original logo, standalone manifest, a service worker that caches only enumerated public images, mobile navigation and honest unavailable states.
- The development-only public client accepts the exact GDI staging Supabase origin only and requires `NEXT_PUBLIC_STUDENT_STAGING_ENABLED=true` plus a public anon/publishable key. Login/recovery and read-only own-student/enrollment queries are implemented against existing contracts but **not yet tested against live or local Supabase**. Signup requires a separate opt-in and staging Auth also currently disables it; neither is enabled by this code.
- Master OS now has client-side text/status filtering of **loaded** existing student rows. It does not change permissions, approval behavior, pagination or the running deployment.
- The shared `packages/academy-content` source preserves the Academy's 12 proposed outlines; the student guide adds search, categories, details, related outlines and public-slug bookmarks stored only on the device. The About page uses verified public details and an optional environment-configured HTTPS website link. No live website link was changed.
- Live Feed is an explicit unavailable state, not a live feed. Existing `feedback_posts` and restrictive candidate grants are not an adequate design for publishing, moderation or social interactions. No feed schema, write API, media storage or Master OS feed moderation has been implemented.
- No QR, scanner, voucher, registration submission, upload, notification, payment or enrollment-activation feature is claimed complete.

## Dependencies and owner decisions

1. Confirm approved admissions workflow, application reference format, final fields, document MIME/size limits, retention and access policy, consent wording, and province/district source. Avoid storing ID document contents in browser storage or logs.
2. Decide the authorized existing-student import/linking proof and staff verification process. Imports must detect conflicts and never overwrite or delete records.
3. Specify voucher campaigns, eligibility, discount basis, expiry, revocation and single-/multi-use rules. A 20% promotion is not universal.
4. Specify event eligibility and manual-check-in authorization, and decide whether limited event capability can be safely delivered by 27 December. No date-based automatic approval/payment action is acceptable.
5. Confirm which student-facing payment data and evidence policies exist. No payment must be confirmed from an upload alone.
6. Provide an approved sender configuration and sandbox delivery plan for Resend; credentials stay server-side. No secrets or student data in chat.
7. Before any hosted staging change: reconcile actual effective schema/grants/functions, write and independently review additive migrations and rollback, run isolated synthetic RLS/MFA/concurrency/storage/auth tests, and obtain explicit approval for the exact staging change. Do not change production, DNS, the accepted release or the installed Master OS.

## Indicative outstanding effort

Ranges are engineering estimates for one experienced developer, not commitments or a security approval. Work overlaps; external reviews, owner decisions and iPhone/device access may extend the calendar.

| Outstanding work | Estimated effort |
|---|---:|
| Signup, email verification, recovery, session security and redirect tests | 3–5 working days |
| Multi-step registration, draft/resume, duplicate prevention and application reference | 5–8 working days |
| Private documents, validation, security and retention | 3–5 working days |
| Province/district data and device validation | 1–3 working days |
| Existing-student import, identity verification, account linking and invitations | 4–8 working days |
| Master OS admissions inbox, review, status history, notes and contact confirmation | 5–8 working days |
| Voucher campaign rules, issuance, eligibility, redemption and audit | 5–9 working days |
| QR issuance, expiration and revocation | 3–5 working days |
| Staff scanner, event check-in, duplicate prevention and manual fallback | 3–6 working days |
| Transactional email, delivery logs and retry safety | 3–5 working days |
| Course/enrollment status, available batches and starts | 3–6 working days |
| Student payments, authorized verification and evidence where supported | 5–10 working days |
| Student dashboard, announcements, notifications and honest unavailable states | 3–6 working days |
| Database-backed Live Feed, moderation, media, abuse controls and isolated security testing | 8–15 working days |
| Website registration entry behind an approval gate | 1–2 working days |
| Android/iPhone installation, accessibility and device polish | 3–5 working days |
| Security review, synthetic end-to-end, negative-path and mobile/device QA | 6–12 working days |
| Separate release, deployment approval and exact-resource rollback | 2–4 working days |

The 27 December event is a deadline risk: these ranges cannot guarantee the requested full journey by then. A reduced event-only scope would need a separate owner decision, without weakening the security or approval gates.

## Local verification (development only)

Student and public-site Academy production builds, both typechecks and student lint passed. Focused tests passed for catalog, bookmarks, staging configuration, loaded-student filtering and the service worker public-image allowlist; the worker test is not a substitute for browser cache inspection. HTTP checks against the local student production build confirmed the home page, standalone manifest, worker, public icon and fail-closed unconfigured callback. A Playwright suite covers desktop, tablet and phone layouts but **has not run**: sandbox Chromium cannot start without newer NSS/NSPR libraries; system-wide installation was not attempted. There are no screenshots, device tests, authenticated backend tests or new staging evidence. The visual preview is a local development artifact, not a deployment.

## GDI Mobile App update — development status

The app identity and manifest now use **GDI Mobile App**. Main navigation is Home, Courses, Live Feed, Notifications and Profile; QR is under Profile and remains unavailable. Profile/settings entries are navigable informational states, not completed account workflows. About now displays the original Academy leadership records and five byte-identical repository portraits, including full supplied partner biographies and the existing review caveats. Leadership data is shared with the existing Academy app to prevent content drift. Website source distinguishes owner-supplied preview content from verified claims; this caveat must remain until reviewed.

The requested email OTP enrollment, SMTP/template compatibility and rate limits have **not** been implemented or verified. Existing opt-in password auth remains unchanged and backend integration has not been tested. Nor are general account onboarding without a student record, registration documents, admissions review history, voucher issuance/redemption, notification delivery, Live Feed, payment conditions or QR eligibility implemented. Profile placeholders must not be treated as confirmation of any status. No new database policies, migrations or changes to Supabase configuration have been applied. Implementation requires an isolated backend and verified email-template/configuration evidence, server-enforced permissions and abuse limits, and synthetic end-to-end tests before activation.

Both production builds and typechecks passed after the update, as did student lint and 21 focused unit tests including Academy leadership content. The five portraits were byte-compared to Academy originals. Local HTTP checks covered app branding, manifest and representative images. Responsive Playwright scenarios are prepared but unrun due to missing compatible sandbox browser libraries; screenshots, device testing and actual backend integration results remain unavailable. No production deployment or staging access occurred.
