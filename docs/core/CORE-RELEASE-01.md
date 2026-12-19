# Core Release 01 — release gate, not an installation authorization

Decision: **NO GO**. The candidate is not independently reviewed, hosted schema reconciliation and recovery are incomplete, and there is no reachable approved staging backend or released image. Do not merge, install, apply migrations to a hosted database, or enable untested flags.

## Frozen scope

| Intended Core 01 capability | Evidence and limitation |
|---|---|
| Staff sign-in, TOTP MFA, dashboard | Synthetic connected browser flow; production Auth and administrator setup unverified. |
| Course management | Synthetic browser course creation; full update/delete lifecycle and all roles need review. |
| Employee directory | Synthetic browser read; role management remains disabled. |
| Student admissions | Synthetic browser approval/rejection. |
| Enrollment | Synthetic pending request and administrator activation at API/database boundary. Public registration and self-enrollment UI flags remain off. |
| Authorized library | Synthetic signed-download and expiry tests for selected raw, public and signed references; library upload flag remains off and some legacy/percent-encoded references fail closed. |

QR issuance/download, scanner, attendance, online classes, jobs, feedback and role management are outside the release. Routes are restricted by a server-side allowlist, not just hidden navigation. Candidate SQL revokes ordinary-client access to attendance/online-class tables and role RPC; a restrictive Storage policy blocks QR objects for ordinary clients. The function entry point is an unconditional 503; the previous implementation is preserved separately for future review. These are **repository and isolated-test changes only**, not protections deployed to hosted Supabase. A privileged service-role bypass remains possible by design; all deployed privileged functions and grants require explicit review. Other ecosystem services and Store are not activated by this release.

## Catalog reconciliation — focused, not complete

Read-only metadata inspection of the intended GDI Core project found the five core tables and 40 listed columns. `students.qr_image_url` and rejection status already exist; `library_items.course_id` and the named attendance, role-management and enrollment routines were absent. Enrollment status default was `active`; the draft changes the default to `pending` and explicitly inserts pending requests. Hosted core policies and grants were inspected: the baseline exposes broad direct-client grants including TRUNCATE and has permissive policies for direct student enrollment, class reads and public storage. The candidate narrows selected privileges and policies. These observations are not a complete semantic diff: constraints, indexes, triggers, functions, grants and policies must still be compared object-by-object against the deployed catalog and migration ledger. Hash comparisons alone do not establish semantic equivalence. Never apply a draft to hosted data without a reviewed migration, backup and explicit approval.

## Evidence and unresolved gates

Core 01 boundary run [50490645133](https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-/actions/runs/50490645133) passed connected browser flows, direct API denial checks, library access and the disabled QR handler. The QR handler was deliberately exercised with JWT verification disabled **only in the isolated test**, proving the handler itself denies access; hosted gateway verification was not tested. The latest PR checks remain authoritative for the current commit. Existing synthetic recovery restored selected objects and compared selected owners, ACLs, RLS, Auth user counts and Storage metadata in another database in the **same cluster**, while object bytes were restored separately. One platform GraphQL ACL was omitted. Auth login, application operation and storage objects were not proven against an independent restored Supabase stack; it is not a complete rollback, disaster-recovery or production backup proof.

An independent reviewer must assess the current scope, all effective policies/grants including definer functions and edge functions, the intentionally disabled features, migration/rollback impact on the live public website, authentication/account recovery and the artifact supply chain. No independent approval is claimed. Verify the actual hosted Auth configuration, RLS and functions without production mutation; test full encrypted backup and restores, roles/ACLs, Auth users, storage metadata and bytes, cross-account isolation, application behavior and side-by-side recovery before deployment approval.

## Backend and artifact decision

The CI Supabase stack exists only for its runner and cannot serve an installed application. A staged Master OS requires a long-lived, network-reachable, isolated GDI-owned Supabase stack with Auth, database, Storage and appropriate HTTPS/auth redirect configuration. Browser code must reach that stack or a specifically designed same-origin proxy; a container's localhost is not the user's browser. No production data or privileged browser credentials are permitted. The current Dockerfile bakes the public endpoint/key into the browser build and binds its image label to that configuration, so a final image cannot be correctly produced before the staging endpoint is selected.

The future Store's separate permanent project slot remains reserved. A temporary hosted project may be possible within a verified free-project entitlement but no eligibility, lifecycle or zero cost has been established. Supabase states that Free entitlement covers two active projects subject to owner/admin quotas; paid Micro compute is $0.01344/hour (roughly $10/month before applicable credits), and preview branches start at the same hourly rate and can incur other usage. Verify current plan, quota, duration, cleanup/backup implications and cost with the owner before any provisioning. A self-hosted temporary stack would need a separately approved machine/network and capacity plan; installing it on the shared server is not approved.

Public GHCR packages are currently free according to GitHub documentation. A future explicitly approved public image must contain no private data or secrets, be built from the final reviewed commit and staging configuration, and be published by digest with verified GitHub artifact attestation. Public-package visibility, repository package permissions and cost/retention must be checked before publishing. No such image, registry digest or provenance verification exists now.

## Owner-operated installation and rollback

The existing local-only draft scripts are not release-approved, have not been tested on the target host, and do not establish registry provenance. Do not run or present them as final commands. Before a separately approved installation, review the exact release artifact and digest, isolated backend, protected runtime configuration, verified database/storage backups, rollback image, host capacity and exact project ownership. Recheck loopback port 13247 immediately before installation; it was not checked in this phase. Side-by-side recovery port 13248 is also unverified. Any SSH command must use an existing owner-managed identity and verified host key and may inspect only the GDI-specific prerequisites, without enumerating or stopping unrelated services. A reviewed owner-operated command can be finalized only once these inputs and gates exist. No server was contacted.
