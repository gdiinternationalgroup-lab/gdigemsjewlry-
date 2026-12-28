# GDI COMMAND 07-A — recovery and unification status

**Status: IN PROGRESS / production NO-GO.** This is a partial inventory, not a final integration matrix, backup, security approval or deployment package. No hosted or server changes were made in this assessment. Existing local tracked and untracked work was preserved. Earlier documents describe historical states, not the current project-selection decision.

## Current hosted inventory

The read-only Supabase organization listing returned `gdiinternationalgroup-lab's Org` (`jppkxwbwgvsucezqfrot`). The project listing returned **two**, not one, active projects in that organization:

| Reference | Name | Control-plane status | Decision |
|---|---|---|---|
| `qxzraecsywjqefjzsmca` | `gdi-master-os-staging` | ACTIVE_HEALTHY | Owner-selected retained backend; preserve. |
| `arrfwadhuzzpqveuqyvw` | `GDI Gem and Jewelry Academy` | ACTIVE_HEALTHY | Previous backend; do not pause, delete, repoint, revoke or alter without exact dependency evidence and specific approval. |

Retained-project management health reports Auth, DB, REST and Storage healthy. Control-plane health does not prove application connectivity, correctness, authorization, or that no other projects exist outside the accessible account. The project name containing “staging” does not establish that it is ready for production.

## Preliminary application integration matrix

The target for each row is `qxzraecsywjqefjzsmca`; **actual deployed project is unverified unless explicitly described below**. Configuration/source inspection is not deployed runtime verification.

| Component | Repository evidence | Actual deployed backend / status |
|---|---|---|
| Master Admin / Master OS | `apps/master-os`; shared Supabase environment; connected-release guard. | Owner previously reported existing container on port 13247 matching retained project, health and MFA OK. Current runtime not independently verified. |
| Official website / Academy | `apps/academy` uses shared Supabase clients; included in guarded connected-release build. | Live upstream and backend unknown; no routing changes. |
| Registration forms | Academy register page and student-app signup paths exist; signup remains gated. | Actual target and safe end-to-end behavior unverified. Retained server-side signup trigger requires security review and approved remediation. |
| Student App | `apps/student-app/src/lib/config.ts` restricts enabled staging configuration to retained origin. | Owner reported Build-03 succeeded, but complete immutable ID and deployed runtime not independently established; attempted deployment outcome unresolved. Local preview has no verified backend connection. |
| Online Store | `apps/shop`; layout references Supabase; not included in designated three-app connected-release entry point. | Deployed backend and functional integrations unknown. |
| Service Hub | `apps/service-hub`; layout references Supabase; not included in designated three-app connected-release entry point. | Deployed backend and functional integrations unknown. |

The connected-release guard validates configured URL/project and public-key *format*, not key ownership or runtime connection; ordinary builds do not require it. Other environment sources and deployed server configuration remain unverified.

## Conflicting and historical references

- `supabase/config.toml` has `project_id = "arrfwadhuzzpqveuqyvw"` and local signup enabled. Treat it as a potential CLI/local-configuration hazard, **not** proof of a live connection. Its precise use and CLI link state require review before editing. Do not run CLI linking, push, reset or migrations against either hosted project based on this file.
- The initial migration comment names the previous project; historical audit/handover files record prior states. Preserve historical evidence; comments and security regression tests mentioning a previous reference are not themselves active backend connections.
- `deploy/backend-staging/validate-env.mjs`, negative tests and Mobile build/deploy scripts reference the old hostname to reject it. Removing these guards would be counterproductive.
- Repository-only search did not inspect server files, deployed containers or all external build variables. It cannot establish every endpoint or safely classify all obsolete material. No files were removed or archived in this pass; preserve the existing working tree and verify dependencies first. Never copy secrets into recovery archives or reports.

## Evidence and recovery gates

- GitHub PR listing was read-only; current PR #28 is open. Current working tree includes substantial uncommitted and untracked work. No checkout, merge, push, or reset was performed. Remote branches and all historical handovers have not been exhaustively recovered or reconciled.
- `npm run test -- --reporter=dot`: 28 files / 124 tests passed locally. This does not verify hosted services, emails, OTP, registration, admissions, approvals, activation, enrollment, financial records, RLS, MFA or recovery.
- Previous backup attempts failed; no current verified backup or isolated restore is evidenced. A fresh root-cause assessment and explicitly approved recovery method are required; do not repeat failed exports blindly.
- Earlier read-only review found unsafe signup-role behavior. Public signup stays disabled until recovery, independent security review, approved server-side remediation, and isolated synthetic testing. No production migration is authorized by this document.
- The prior Mobile deployment attempt produced a PowerShell parser error and the host resource state is unknown. Do not retry or remove resources until narrowly scoped, read-only host inspection identifies exact IDs and ownership. The proposed Mobile helper does not enforce exclusive egress and its short image prefix does not prove the full immutable ID.
- Existing website, Master OS, CEYTEQ OS and shared proxy must remain untouched. DNS/TLS, deployed image identities and app-to-project mapping need evidence before any cutover. Prior backup, security review, workflow end-to-end evidence and an exact-resource rollback plan are release gates, not completed artifacts.
- Potential privileged build-variable exposure and automatic external deployment triggers remain unresolved. No push or production cutover until individually assessed and approved.

## Next steps

1. Complete non-secret inventory of repository configuration and read-only, GDI-only runtime metadata with owner assistance where host or provider access is unavailable. Distinguish local project labels, historical documents, rejection tests and active targets.
2. Reconcile exact source checkpoint, existing release images, migration ledgers and dependencies; do not replay migrations or remove references blindly.
3. Prepare and independently review secure recovery and signup remediation; test synthetic workflows on an isolated approved target. Do not create another hosted project.
4. Complete the per-component runtime matrix and authorize only narrowly scoped changes with exact rollback, then independently validate integrations and preserve admin/MFA/email and existing data.
5. Produce the production package only after verified backup and restore, security review, functional tests, release trigger/routing analysis and explicit owner approval.
