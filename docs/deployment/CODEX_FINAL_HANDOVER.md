# Codex final handover — owner-access-dependent release gates

**Prepared:** 2026-12-17 UTC  
**Active branch:** `arena/91e3e384-gdigemsjewlry`  
**Branch base:** `main` at `13120e1bdd1450bfdcac43f9260cf06f43837652`  
**Baseline HEAD before this continuation's uncommitted edits:** `e7773f4526011bbfbd2149d9fec5a660adf6713a`  
**Release decision:** **Production NO-GO. Staging is not ready.**

This handover is limited to follow-up work that requires explicit owner authorization, provider/host access, or business approval. It is not deployment approval. Do not request or place passwords, API keys, SSH private keys, service-role keys, or MFA codes in chat or repository files. Use Arena's authorized integrations or the owner's approved secure access process.

## Work completed in this continuation

- Replaced the Academy homepage's unsupported impact figures, product-specific gem claims, campus/laboratory claims, and operational Shop/Service Hub copy with neutral Academy information and explicit preview-only labels.
- Changed the integrated Academy Service Hub and Shop routes and the standalone app landing pages to static previews. Removed the service-request form, fake request-success state, product inquiry form, fake dossier-success state, and feedback widgets from those preview surfaces. Updated Academic and International Market copy so it does not promise Service Hub lab/export services or bookings. No Service Hub or Shop request/purchase action is presented as operational.
- Changed the ecosystem banner from “Live Cloud” to a Supabase-configuration indicator; configuration presence does not claim service health.
- Added the user-provided contact address exactly as **“No. 265, Akkaravita, Gampaha, Sri Lanka.”** to the parent and Academy footers.
- Preserved existing registration/admissions links and the paused local `/register` route. The external registration destination/submission endpoint remains unverified; do not replace existing links or enable local registration based on the Drive HTML read.
- Updated the release package, session handover, implementation progress, and 19-issue register. No application notes/history schema was added.

## Local verification on 2026-12-17

- `npm ci --no-audit --no-fund`: passed; npm emitted existing ESLint 10/plugin peer-range override warnings.
- `npm run typecheck`: passed, 8/8 workspaces.
- `npm test`: passed, 11/11 unit tests.
- `npm run lint`: passed with 0 errors and 45 warnings (mostly existing Next.js `<img>` and font guidance).
- `npm run build`: passed for all four apps using placeholder public Supabase settings and default-off feature flags.
- `npm audit --audit-level=high`: 0 vulnerabilities reported.
- `npm run test:e2e`: the full 12-test run passed the two HTTP-only checks; the other ten browser tests could not launch because Chrome is absent at `/opt/google/chrome/chrome`. A targeted rerun of the two HTTP-only checks passed 2/2. A local SSR smoke returned HTTP 200 for `/`, `/service-hub`, `/shop`, `/academic`, `/international-market`, and `/register`, checked expected preview/address/paused-registration text, and found no service/shop form in the rendered HTML. Browser rendering, interactions, and responsive assertions remain unverified.
- Docker/Compose, actual-host routing/TLS, production HTTPS, Supabase staging, backup/restore, and production approval remain unverified.

## Do not assume

- One earlier read-only query against production project `arrfwadhuzzpqveuqyvw` returned six active course rows. These database records are not proof of owner approval, current availability, credential/accreditation authorization, or permission to advertise prices. No course records were modified.
- A spreadsheet titled `GDI Academy – Student Registration Database` was found by metadata search; its contents were not inspected or imported.
- The Drive `register.html` extraction was wrapper-truncated. It exposed conditional endpoint logic, but not the endpoint value. The external registration flow is still unknown.
- Source-level auth, MFA, RLS, and application controls do not verify hosted Supabase configuration or effective authorization.
- Local builds/tests and synthetic PGlite results are not staging, production, browser, or host validation.

## Tasks requiring authorized access or owner decisions

1. **Supabase project owner / DBA:** provision or identify a genuinely isolated staging project with synthetic data; reconcile the hosted migration ledger and complete schema/policies with the checked-in migrations; investigate the Realtime `db_connected=false` / `replication_connected=false` discrepancy; approve and prove backup/PITR restore. No production SQL, migration, seed, function deployment, Auth/storage change, or data mutation is authorized by this handover.
2. **Privacy / storage owner:** classify existing `student-qrs` and `library-content` objects without exporting student PII; verify access, CDN/cache behavior, private-bucket/signed-URL design, and an approved synthetic staging plan. No object download or bucket change was performed.
3. **Edge Function owner:** inspect the deployed `send-registration-email` function and configuration through the authorized control plane; its last read-only metadata showed it active with `verify_jwt=false`. Keep real mail disabled until recipient binding, authorization, rate limits, escaping, and fake-sink tests are reviewed. No email was sent and the hardened source was not deployed.
4. **CEYTEQ / host owner:** authorize a read-only host preflight using `deploy/scripts/server-readonly-preflight.sh`; verify host identity, current site process, proxy include ownership, capacity, ports, DNS, TLS, monitoring, and rollback. No SSH login, current HTTPS check, DNS/proxy/firewall change, or deployment was made. Do not disturb other CEYTEQ workloads.
5. **GitHub owner:** verify protected staging/production Environments, required production reviewers, main-only deploy policy, self-hosted runner isolation, and GHCR permissions. Earlier Actions permission queries returned 403; current-branch PR/check status was not rechecked in this continuation. Do not merge or deploy without explicit review and approval.
6. **Product/content/legal owners:** approve course titles, credentials, prices, availability, images, any accreditation/campus claims, and user-facing admissions copy. Keep Shop and Service Hub preview-only until there is a separately approved scope and end-to-end acceptance; do not build or enable checkout, service booking, payments, inquiries, or tracking in this Phase 1 pass.
7. **Admissions owner:** provide an authorized, complete inspection path for the existing external registration endpoint and confirm the approved user journey. Preserve the existing links and local paused route until verified; do not scrape or infer the endpoint from truncated output.

## Safe next step

Obtain the relevant owner approvals and isolated access, then perform read-only inventories first. Record evidence and update `docs/audit/issue-register.json`. Any staging migration or deployment must be separately approved, use synthetic data and a fake mail sink, and follow `docs/deployment/PRODUCTION_RELEASE_PACKAGE.md`. Production remains **NO-GO** until all listed gates and final owner approval are evidenced.
