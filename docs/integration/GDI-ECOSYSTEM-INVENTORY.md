# GDI ecosystem integration inventory and staging decision

Status: **NOT READY for staging deployment or production**. This inventory covers the current branch's development work and the read-only staging metadata inspected in this increment. It is not a claim that every requested workflow is implemented. All new SQL under `supabase/drafts/20261220_*` is a review-only candidate, **not a migration applied to any hosted database**. No student data was read or changed. No live website, server, DNS, paid provider, accepted immutable release or installed Master OS was modified.

## Event-priority update

The owner reports a fresh verification of the existing Hetzner installation: `GDI_STAGING_PROJECT_MATCH`, health `{"status":"ok"}`, staging project `qxzraecsywjqefjzsmca`, container `gdi-master-os-staging-release-50599564629-2`, and private port `13247`. This is owner-reported evidence, not a new independent host inspection, port-availability check, capacity assessment, or approval to replace the installation. Preserve that container and its release; the Netlify Master OS preview is not the target installation. Do not assume its existing port is available for another service.

At commit `28383ccd8a04b7ee3224b3be98cd48dcf51cbcc5`, the isolated Mobile App browser job `156425163463` failed. The owner reports 15 failed and 5 passed cases; the job API confirms the Playwright step failed, but the sandbox could not download the job log and the workflow uploaded no traces. The cause is not established. Do not skip cases or weaken assertions; obtain sanitized failure details, diagnose and rerun the full suite before release. No new browser evidence or screenshots are claimed.

Netlify reported deploy previews for PR 28, not the Hetzner target. The owner reports Academy is public and Master OS private on Netlify, and Cloudflare Worker `gdigemsjewlry` has production and preview workers.dev URLs enabled with no custom domains/routes shown; recent branch builds failed. The current PR Worker check also reports failure. Official-site DNS resolved to the owner-reported Hetzner IP, and its homepage differs from the public Netlify Academy production homepage and the PR preview. This does not establish the actual upstream or exclude callbacks or other dependencies. Confirm exact build/deployment rules before another push. See the execution checklist for current evidence and the approval-gated disconnection plan. No application or infrastructure deployment is authorized by this note.

For the 27 December event, focus on account verification, application, authorized approval, voucher delivery and redemption, secure revocable QR issuance, and authenticated staff check-in with atomic duplicate prevention. None is established end to end by the evidence above. Existing legacy email and predictable QR flows stay disabled; proposed schemas require explicit voucher/eligibility rules, isolated real Supabase and delivery testing, independent security review, exact staging migration approval, and an exact-resource rollback plan. Do not activate payment, premium, AI or unrelated unfinished features as dependencies of the event release.

## Classification

- **Verified working**: an explicitly described behavior passed the named test at the stated scope; not a general security or production certification.
- **Implemented but unverified**: source exists but lacks relevant end-to-end or security evidence.
- **Partially completed**: only a subset is implemented or verified.
- **Blocked**: requires owner decision, approved integration, credentials or infrastructure.
- **Not started**: no functional implementation in this development increment.

| Requested area | Status | Evidence and boundary |
|---|---|---|
| Accepted Master OS Core | Verified working, **selected earlier synthetic scope only** | Hosted synthetic acceptance run `50521548470` attempt 2 and owner-reported staging MFA/dashboard. The selected recovery run `50614414954` attempt 2 is not full platform disaster recovery certification. This increment did not access the host or repeat these tests. |
| Official website | Partially completed | Existing public Academy source; local Premium and app-installation links/pages, environment-configured app origin. Local HTTP/build checks; no live deployment. No signed APK. |
| Mobile app/PWA | Partially completed | Independent build, original logo, navigation, shared course guide, installation help and allowlisted public-image cache. Browser/device testing and screenshots remain outstanding. No private records cached by intended worker logic. |
| Email login/recovery/session | Implemented but unverified | Student app opt-in staging-only client and callback; no new Auth configuration or end-to-end testing in this increment. Signup is separately disabled in development flags. |
| Email OTP, Resend templates and verified account activation | Blocked | OTP UI, compatibility, rate limits and synthetic delivery are missing; actual Auth settings/templates were not freshly retrieved. Historical staging signup was disabled; do not assume current settings. Unsafe legacy mail function is not deployed or used. |
| Student profiles, uploads and registration | Partially completed | Read-only own record UI; multi-step application, validated private documents, consent and review are missing. |
| Existing student activation and duplicate-safe linking | Not started | Requires an approved identity verification/linking process. |
| Applications and Master OS approvals | Partially completed | Existing Core synthetic approval coverage is narrow; local loaded-student filter only. Full admissions inbox, review history and document workflows are absent. |
| Course application, enrollment, restricted access | Partially completed | Existing enrollment/RPC contracts and proposed shared public course outlines; complete application/eligibility and new entitlement verification are not integrated. |
| Vouchers, redemption and email | Not started | No campaign/eligibility, transactional redemption or trusted issuance/delivery implementation. |
| Student QR and authorized event scanner | Blocked | Legacy QR issuer deliberately disabled; historical staging signup trigger still generates a predictable legacy QR value. Never enable it. New opaque, revocable credentials and check-in workflow required. |
| Student payments and receipts | Not started | No reviewed authoritative confirmation/payment flow. |
| Unified Live Feed, blogs, reactions, comments and moderation | Partially completed | `20261220_unified_content_candidate.sql` has only a synthetic-tested, unpublished post candidate. Website, app and OS are not connected; no real engagements or media moderation. |
| Social connections and public sharing | Not started | No OAuth, official API permission, token storage, safe retry or share workflow. |
| Premium membership and USD 1 recurring payments | Partially completed / blocked | Local offer and fail-closed optional entitlement endpoint; SQL candidate tested only in PGlite. No verified provider, sandbox checkout, webhook, reconciliation or activated membership. See `docs/premium/PREMIUM-DEVELOPMENT.md`. |
| Global information, events, travel, gem selling and partnership applications | Not started as backend workflows | Local informational previews are explicit unavailable states. No event bookings, claims or private inquiry submission. |
| Gem knowledge and expert review | Partially completed | `20261220_gem_knowledge_candidate.sql`: mock-identity PGlite review/search tests only. No authoritative factual seed, asset storage, Master OS editor or real Supabase integration. |
| AI identification, valuation, collection, chatbot and expert review | Not started | Weight conversion only; no model, image processing, pricing sources, private collections or RAG. |
| AI model, MCP and API integration management | Not started | No connections, secret management UI or paid service. Require least privilege, untrusted-input handling and owner-approved cost caps. |
| Notifications/email, audit and centralized CMS administration | Partially completed | Narrow SQL draft audit examples only; no cross-feature notification pipeline or unified Master OS control panel. |
| CI/CD and deployment | Partially completed | Existing CI, isolated Core integration, exact-SHA protected staging/recovery and immutable artifact workflows exist. No independent Student App deployment workflow or new verified artifact for these changes. No protected deployment connection to Hetzner verified in this increment. |

## Read-only staging metadata observed

The Supabase connector identified `gdi-master-os-staging` project `qxzraecsywjqefjzsmca` in the owner-identified GDI organization `jppkxwbwgvsucezqfrot`, region `eu-central-1`, `ACTIVE_HEALTHY`, PostgreSQL 17.12. Read-only metadata queries found:

- Five migration ledger versions: `20261219155739`, `20261219155809`, `20261219155845`, `20261219160623`, `20261219181246`. They are not proof that local file bodies semantically match the live catalog.
- 17 public tables, all reporting RLS enabled. Policies were inspected for profiles, students, enrollments, vouchers, events, bookings and feedback. Two buckets, `library-content` and `student-qrs`, were marked private. No Edge Functions were listed. This does not prove storage object policies or effective end-to-end access.
- Anon has no table SELECT/INSERT on these 17 tables. Authenticated has table-level SELECT on courses, employees, enrollments, library items, profiles and students, and table-level INSERT on courses, enrollments and library items. Authenticated table-level UPDATE/DELETE is false, but **column-level UPDATE exists** for `students.status`, `enrollments.status` and `library_items.file_url`; effective operations also depend on RLS, AAL2 helper and other grants. Do not infer blanket denial from table-level checks alone.
- Direct authenticated access to feedback, events, bookings and vouchers is revoked despite legacy permissive policies still being present. Never regrant table access without reviewing those policies. `admin_set_profile_role` execute is revoked for anon/authenticated; `enroll_current_student` is executable by authenticated; the new premium and knowledge functions are absent.
- `current_user_role` returns no staff role unless JWT AAL is `aal2`. Actual staging `handle_new_user` currently accepts client-supplied `student`, `client` or `customer` roles (not staff), creates students pending and writes a predictable legacy attendance URI. These are **not** approved student activation, enrollment, event QR or a replacement for server-side student-only role policy. Reconcile and independently review a safe signup migration before enabling registration.

No Auth config/templates were fetched in this increment because broad configuration responses can include sensitive fields; no credentials were requested. No server capacity, port, health or proxy observation was made. `127.0.0.1:13247` refers to the owner's host, not this sandbox; previously reported host access is not fresh verification. Exact owner-approved read-only GDI-specific host checks and backup/rollback assessment are required before any proposed installation. Do not inspect unrelated services or change shared infrastructure.

## Verification in this increment

- `npm run lint`: passed, 11 existing warnings; `npm run typecheck`: 10 packages passed; `npm test`: 82 tests passed across 17 files, including synthetic PGlite SQL tests with mocked identities; `npm audit --audit-level=high`: 0 reported vulnerabilities at test time.
- `npm run build` with public placeholder CI configuration: five app builds passed. Separate Academy public-only and Student App builds also passed earlier. Successful builds do not establish active integrations or production readiness.
- Local HTTP: website home/premium/install pages, student home/manifest and fail-closed premium endpoint checked in prior increments. Prepared Playwright desktop/tablet/phone scenarios have not run locally because the sandbox browser lacks compatible NSS/NSPR libraries; no actual responsive screenshots or device verification. PGlite tests are not hosted Supabase/PostgREST integration.
- Draft PR #28 contains the existing Core history; Phase 02 work is development-only. See current Git/PR head and CI for exact current commit. This document does not claim newly generated release artifacts or successful protected deployment.

## Safe release and owner actions

1. Choose an event-focused minimum scope and confirm registration fields, consent, identity linking, event eligibility, voucher rules, authorized approvers and manual fallback. The 27 December 2026 Sri Lanka event is a high delivery risk; no completed end-to-end journey is currently available.
2. Verify exact staging Auth settings/template compatibility without exposing secrets; reconcile migrations, policy definitions, column privileges, triggers, buckets and functions. Independently review additive schema and rollback, run isolated real Supabase security/concurrency/OTP tests, then approve the precise staging change before applying anything.
3. Select a gateway only after written Sri Lankan merchant, USD 1 minimum, recurring, fees and sandbox confirmation; approve the provider and any paid plan before activation. Select AI provider, terms and budget only after review. Cost examples and limits are in `docs/premium/PREMIUM-DEVELOPMENT.md`; none are deployed.
4. Prepare independent website/mobile artifacts and scoped CI only after browser, integration and security tests pass. Preserve the accepted immutable prerelease `gdi-staging-d5a81c4-50599564629-2` (SHA-256 `ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07`) as an existing **staging** recovery point. It is not a generic rollback for new apps or schemas.
5. Before deployment, obtain GDI-only host capacity/port evidence, exact isolated resource inventory, staging HTTPS/auth route, verified checksums/provenance, backups, resource-specific rollback and owner approval. Port 13247 was historical and must be rechecked; do not use unverified 13248. Never modify CEYTEQ, production DNS, existing data or shared services. Protected production deployment requires separate approval.
6. Domain migration must separately review DNS/SSL, reverse-proxy routing, Auth allowed redirects, recovery/OTP links, email sender, OAuth/MCP callbacks, PWA manifest/start URL and installed-app origin migration. Do not change DNS or auth templates until independently tested and approved.
