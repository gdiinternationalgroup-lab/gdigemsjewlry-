# GDI Core activation inventory and permission baseline

Status: engineering draft, 2026-12-19. This describes checked-in source and the earlier read-only hosted catalog inspection, not proven live user journeys. No production role is assigned by this document. Database policies are independently authoritative: hiding a UI module is not authorization.

## Current UI role matrix

Derived from `packages/auth/src/roles.ts`; a check means UI module role mapping, **not** end-to-end validation or a grant of all underlying data. Staff access also needs the application's MFA gate. The database baseline does not enforce MFA for staff until a reviewed fix is deployed.

| Module | admin | teacher | HR/finance | marketing | student / client / customer |
|---|---|---|---|---|---|
| Master OS dashboard | ✓ | ✓ | ✓ | ✓ | — |
| Academy | ✓ | ✓ | ✓ | — | — |
| Students | ✓ | ✓ | — | — | — |
| Attendance, online classes | — | — | — | — | — |
| Library | ✓ | — | — | ✓ | — |
| Feedback | — | — | — | — | — |
| Employees | ✓ | — | ✓ | — | — |

No distinct owner/superadmin, executive, manager, academic-admin, lecturer, finance-only or employee-self roles exist. Teacher is not evidence of a complete lecturer authorization model; HR and finance are combined. Future separation needs an approved data-level permission design and migrations, not silent role mapping. No account or default credentials are created.

## Module and dependency inventory

| Area | Source / observed status | Activation blockers |
|---|---|---|
| Master OS dashboard | Routes and role gate exist | Synthetic connected browser login, MFA and dashboard passed; live data and deployed build unverified |
| Employees | Employees table and UI path | Connected browser directory read; direct role changes and role-management UI disabled in the Core 01 candidate; HR and finance conflated |
| Courses and admissions | Course/student/enrollment tables and UI | Synthetic browser course creation and student approval/rejection and direct enrollment RPC passed; hosted baseline remains uncorrected |
| Academy | Profile, enrollment, attendance, voucher and QR references | Attendance RPC absent on hosted catalog; QR function and scanner incompatible; other Academy workflows remain unverified |
| Library / classes | Metadata, online classes, storage | Baseline buckets public and library course column missing on hosted catalog; candidate signed-download authorization tested for selected reference forms only |
| Feedback / jobs | Tables and UI source | Production role/data workflows unverified |
| Student mobile companion | No separate companion source located | Contract below is proposed only; no working mobile claim |
| Service Hub | Informational coming-soon | No booking activation; remains informational |
| Online Store | Informational coming-soon | Future separately provisioned production backend; server-to-server authorized integration only, no privileged browser key |

## Review and release gates

1. Reconcile the full hosted migration ledger and current catalog with both checked-in migration bodies; ledger versions and byte hashes differ. A matching name or an offline execution is not semantic equivalence.
2. `supabase/drafts/20261219_core_security_candidate.sql` is **unreviewed and not deployable**. It is outside auto-applied migrations. It contains deliberate compatibility-breaking changes: MFA on staff DB rights, private buckets, pending enrollments and entitlement filtering. Verify every deployed policy, grants, dependent query, file-path convention, UI behavior, function signatures and rollback with independent reviewers. Missing/unanticipated permissive policies can override intended RLS. Staff scopes and free library semantics require owner approval. QR path requires student UUID as first path segment; existing upload code must be reconciled. The candidate recognizes raw and selected public/signed legacy library references; encoded paths and other shapes remain unresolved. QR signed issuance and mobile implementation are not provided.
3. `offline-candidate-rehearsal.mjs` uses emulator auth/storage stubs, not a Supabase server. PR run [50487157638](https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-/actions/runs/50487157638) passed against disposable real local Supabase and a connected Docker application; it differs from hosted configuration. Do not use a hosted project or production credentials. Recheck public visibility/billing before dispatch. Workflow does not use the repository seed and generates ephemeral credentials. Assess pinned tool and runner supply chain before enabling.
4. Complete remaining functional and security tests, full side-by-side recovery and monitoring, and produce a provenance-verified deployable staging image. Synthetic partial restore and Docker restart are not a complete disaster-recovery test. Only after all gates and owner approval prepare the install against port 13247 after rechecking. No production migration or deployment is authorized here.
