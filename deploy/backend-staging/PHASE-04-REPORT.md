# Phase 04 — isolated GDI backend and staging readiness

Date: 2026-12-19 UTC. Branch: `arena/1e99fc5d-gdigemsjewlry`; checkout HEAD `cccbea8c7c95417f0f914fb31c766782ae0f825e`, with uncommitted modifications and untracked staging files. HEAD is **not** a complete identity for this work. No image has been produced or reviewed. No server access, server installation, live site change, production database write, migration, or contact with CTech OS or its backend was performed in this phase.

## Supabase availability and cost

The authorized connector returned one organization, `gdiinternationalgroup-lab's Org` (`jppkxwbwgvsucezqfrot`), and one accessible project in it, `GDI Gem and Jewelry Academy` (`arrfwadhuzzpqveuqyvw`). No separate staging project was listed among projects accessible to this connection; that is not proof that no other inaccessible project exists. Prior read-only branch listing was empty. We did not inspect other organizations or backends.

The connector does not expose organization billing plan, free-project quota, other owners' consumed quota, add-ons or marginal-cost preview. Therefore **zero-additional-cost eligibility cannot be established** and no staging project or branch was created. Supabase's public billing FAQ states two active free projects are possible subject to Free plan and owner/admin limits, and an organization cannot mix Free and paid plans. On paid organizations additional projects start at approximately USD 10/month for standard small compute, subject to credits, usage and current terms: https://supabase.com/docs/guides/platform/billing-faq. Supabase lists preview branch Micro compute starting at USD 0.01344/hour; branching compute is not covered by the spend cap: https://supabase.com/docs/guides/platform/manage-your-usage/branching. These are published general rates, **not** a verified quote or confirmed eligibility for this account. A paid branch or project requires explicit approval; no paid action was attempted.

## Migration reconciliation

Read-only query of the GDI production migration ledger returned:

| Hosted ledger version/name | Recorded SQL characters | Recorded MD5 | Checked-in file | File bytes / MD5 |
| --- | ---: | --- | --- | --- |
| `20261204212712 initial_ecosystem_schema` | 14,660 | `78b3657e78d9eb8b6cc4fe3b531e1612` | `20261204000000_initial_ecosystem_schema.sql` | 14,571 / `6c15f2b464af7936d29293ca9b133d9f` |
| `20261204221608 phase1_core_schema_storage_rls` | 8,532 | `f386ffc6600bd1f6f22dd03f32ca4353` | `20261204010000_phase1_core_schema_storage_rls.sql` | 7,548 / `3ffc5c73de7838e5c86d0c884d9a4d78` |

One SQL statement-string is stored in each ledger row. The version and exact-text hashes/lengths differ; this **does not by itself prove semantic drift** because formatting or recording transformations may differ. A DBA must compare approved, sanitized DDL bodies and live schema, functions, policies, triggers and storage metadata against the actual files before choosing an isolated-staging baseline. Local SQL SHA-256: `04c862edb0b95100631608e9f4866f8014a11746c417f7d6660bbc0ad0f713ee` and `6d7d28e9379f5ea13e0970e390e54f17a0a8103410adf57231a8c5220a787857` respectively. A historical handover references `20261204230000_backend_security_and_attendance.sql`, but that file is **not present in the current checkout**. Do not assume its remediation exists, recreate it from memory, or apply anything to production.

Both checked-in files parse as PostgreSQL syntax (65 and 47 statements respectively). In an ephemeral in-memory PGlite PostgreSQL emulator with deliberately synthetic `auth` and `storage` stubs and synthetic users only, both files executed. This does not establish compatibility with hosted Supabase or approve a migration. No hosted staging database, migration, seed or private data copy was created.

## Security results

The in-memory baseline rehearsal (`offline-schema-rehearsal.mjs`) actually observed:
- The source migrations created **public** synthetic `student-qrs` and `library-content` buckets.
- A synthetic non-admin's own profile role escalation was rejected by the source trigger.
- The source role helper returned `admin` with a synthetic AAL1 claim and an AAL1 admin could insert a synthetic course through the simulated RLS setup.
- An unrelated synthetic authenticated student could read an online-class record and directly insert an `active` enrollment.

These observations confirm **baseline-source risks in the emulator**, not a fresh exploit test or claim of an actual production compromise. The stubbed `auth.uid`, roles, grants and storage are not a full Supabase stack, so this does not certify hosted RLS, real MFA, JWT/session handling or Edge Functions. The expected security acceptance outcome has not passed. The previous phase's 33 Vitest, 14 Python and 8 Node results included mocked tests and a cleanup test; they are not 55 end-to-end tests. The required real tests are listed in `STAGING-SECURITY-TEST-PLAN.md`.

## Container, backup and recovery

No authorized separate Docker-capable machine is available to this workspace: there is no Docker/Podman CLI or Docker socket, and downloading the Compose release binary was blocked at its asset host. GitHub Actions administrative-permission inspection returned 403; no workflow was dispatched, no workflow was changed and no branch was pushed. The shared Hetzner server was not used for a build or experiment. **No Docker/Compose startup, image digest/ID, live admin login, or actual side-by-side recovery has been verified.**

Existing backup helper was previously exercised only on synthetic configuration files and restores to a private temporary directory. It is unencrypted and covers only explicitly named GDI files; it does not back up Supabase databases, object storage, Docker images or all dependencies. Actual GDI backup, encrypted off-host retention, Supabase isolated restore and recovery drill remain unverified. No actual GDI/CTech backup was taken. The proposed recovery script starts a separate staging instance on 13248 and neither stops existing containers nor changes proxy routing; it is untested and no previous verified staging image exists.

## Required owner actions

1. In **GDI organization billing only**, verify the current organization plan, its ability to add `gdi-master-os-staging` at USD 0, free-project entitlement for all relevant owners/admins, and a no-cost checkout/usage forecast. Do not provide payment information or credentials in chat. If the plan is paid or a charge cannot be ruled out, separately authorize the quoted costs or supply an existing isolated GDI project. Do not create/switch to another organization to bypass limits.
2. Provide a dedicated isolated Docker-capable test machine or approved CI runner not on the shared Hetzner host, with approved image-transfer path. Source work must be reviewed and assigned a complete immutable source identity before image build; current uncommitted tree cannot be identified by the checkout HEAD alone.
3. Have the GDI DBA/security owner approve a synthetic-only staging database baseline after a full migration/schema reconciliation, then stage/test Auth, MFA, role, RLS, storage, enrollment, supported workflows and functions against that staging project. No production data copy, production credential reuse, or unapproved migrations. A staged security remediation is required; current baseline fails acceptance.
4. Identify GDI-only recovery inputs and approve encrypted backups, verified image retention and an isolated database/object-storage restore test. Rehearse side-by-side staging recovery without stopping existing containers. Recheck server capacity, Node/Docker prerequisites and loopback ports 13247 and, separately, 13248 immediately before any approved operation.
5. Review the actual staging image ID/digest, complete test evidence, rollback plan and command. Grant separate approval **before** server installation. The Admin service must remain loopback-only behind an approved secure access method; no proxy, DNS or public ingress is authorized.

## Installation and recovery commands — drafts only, DO NOT RUN

No final, fully reviewed release command can be issued before the missing image and tests exist. The single-command candidate below requires separately transferred reviewed snapshot at `~/gdi-phase02`, protected synthetic staging env file, verified and locally loaded image by full SHA-256 ID, all approvals and passing rehearsal. It rechecks port 13247 immediately before startup and does not stop or remove existing containers.

```powershell
ssh -i "$HOME/.ssh/gdi_hetzner" -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes ceyteqadmin@77.42.76.185 'bash "$HOME/gdi-phase02/deploy/backend-staging/install-staging.sh" "$HOME/.config/gdi/master-os-staging.env" sha256:<REVIEWED_FULL_IMAGE_ID> --approved-staging-only'
```

Potential recovery after a separate approval, using an independently verified previous image and separate protected staging env selecting port 13248:

```powershell
ssh -i "$HOME/.ssh/gdi_hetzner" -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes ceyteqadmin@77.42.76.185 'bash "$HOME/gdi-phase02/deploy/backend-staging/rollback-staging.sh" "$HOME/.config/gdi/master-os-rollback.env" sha256:<PREVIOUS_FULL_IMAGE_ID> --approved-staging-recovery'
```

Both contain placeholders, have not been tested in PowerShell or against a real Docker daemon, and must not be run now. Side-by-side recovery does not switch traffic or perform database rollback. A dedicated complete production recovery plan remains outstanding.
