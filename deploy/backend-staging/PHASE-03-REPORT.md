# Phase 03 — GDI Master OS staging preparation

Date: 2026-12-19 UTC. Work remains on `arena/1e99fc5d-gdigemsjewlry`. No host connection, installation, deployment, migration, production data mutation, proxy/DNS/firewall change, or modification/access of CTech OS or its backend was performed in this phase.

## Verified, reported and unknown

- **Owner-reported:** loopback port 13247 was available during an SSH check. It is not reserved, and the installer probes it twice, the second time immediately before Compose startup; Docker's actual bind remains the final race-safe check. No server port probe was run from this workspace. Recovery port 13248 has not been verified and must be checked separately.
- **Read-only Supabase connector:** listing database branches for the identified GDI project `arrfwadhuzzpqveuqyvw` returned an empty list. This does not prove that branching is enabled or licensed, that no separate staging project exists, or that another project belongs to GDI. No branch, project, user, data, secret or migration was created. No backend was deployed.
- The running public GDI upstream and exact deployed commit remain unknown; Phase 02's GDI-only owner-operated fingerprint check provides candidate evidence only. No live website request was made in this phase.
- Docker/Podman CLI, Docker daemon/socket, and PowerShell are absent in this workspace. A release asset fetch could not reach the allowed Docker Compose binary host; Docker image builds and runtime rehearsal therefore did not run. Do not treat YAML parsing, shell tests or a Next.js build as a Docker rehearsal.

## Work completed in source

1. Hardened Master OS proxy's public-path checks to match path boundaries (and exact liveness path) rather than accepting lookalike prefixes such as `/login-secret` or `/api/health/live-extra`. Public GDI website code is unchanged. Added mocked proxy tests for absent/invalid identity, service failures, roles and MFA AAL1/AAL2 behavior. This is not a live authentication, MFA, or RLS test.
2. Isolated staging Dockerfile explicitly disables QR, library, role-management, attendance, registration, self-enrollment and class feature flags at build time. Its build now checks the public-config SHA label against the actual embedded URL/key. This label is a consistency check, not image provenance or proof the staging project is isolated. No Docker image was built.
3. Added `build-rehearsal.sh`: a build-only draft for an **independent** approved Docker machine; it starts no services and publishes nothing. Do not run it on the shared host. Installer expects a prebuilt, reviewed local image and will not pull or build on the host.
4. Expanded synthetic local tests for occupied ports, backup and restore checks, and installer failure gates using a mocked Docker executable. These do not exercise a real Docker engine. Side-by-side recovery now rechecks its separately proposed port immediately before startup and never stops or changes traffic of existing services.
5. Added `STAGING-SECURITY-TEST-PLAN.md`, with actionable Auth, MFA, role, RLS, storage, enrollment, function and restore acceptance cases. No test identity or staging backend has been provisioned.

## Results

- **33 Vitest tests passed**, including 10 new mocked proxy boundary tests, 17 route-map tests and 6 existing Supabase security helper tests. Master OS TypeScript check passed. A Master OS Next.js build passed with non-secret synthetic configuration. These are not full-stack security checks.
- **14 Python tests passed**, including synthetic selected-file archive restore, invalid path and corruption checks, local occupied-port checks, and mocked installer guards. **8 Node tests passed**, including cleanup, staging env validation and config-fingerprint tests. Bash syntax and `git diff --check` passed. No server, Docker daemon, real credentials or database was contacted by these tests.
- Backup remains a selected-file unencrypted archive of explicitly identified GDI config files only. Synthetic restore proves that helper, not live GDI recovery, database backup, object storage, release image retention, or a real Supabase recovery drill. Side-by-side image recovery has not been run.

## Security blockers

Prior read-only GDI metadata showed public QR/library buckets, broad online-class and library access policies, broad staff profile visibility, enrollment INSERT policy and production Auth redirects to older Netlify URLs. Database policies need independent identity, role and MFA-assurance tests: proxy AAL2 checks alone do not secure direct Supabase API access. These findings are not repaired or re-tested on production. Keep relevant features off and perform all potentially mutating or privilege-negative tests only against an owner-confirmed, synthetic-only GDI staging backend.

## Remaining owner actions / gates

1. Identify an existing isolated GDI-only Supabase staging project or explicitly authorize creation and associated cost/plan/branching implications. An isolated branch or project is infrastructure provisioning; it was not created under the instruction not to deploy. Provide only its non-secret endpoint/publishable key and synthetic identities via approved private means; never send credentials in chat. Any schema/migration changes need separate review and approval.
2. Provide access to an isolated Docker build/test machine; independently review image provenance, build with matching staging public settings and run image/Compose, service startup, authentication, MFA, role/RLS and synthetic workflow tests. Record image ID, source revision and signed/independent provenance. The scripted checks are not substitutes.
3. Confirm GDI-only backup inputs, approved encrypted off-host backup and retention, and verify Supabase database and object-storage recovery into a separate isolated target. Rehearse side-by-side recovery using a previously verified staging image and a separately verified free 13248, with explicit approval. Existing GDI containers must not be stopped or removed.
4. Review host capacity and dependencies (Node supporting `import.meta.dirname`, Python, curl and authorized Docker access). Verify secure transfer of the reviewed source and staging image without accessing other projects. Docker group access is privileged. Confirm GDI's active upstream with its proxy owner without inspecting CTech.
5. Only after all tests, restore/recovery evidence and owner review, give separate explicit permission for a staging installation. Recheck port 13247 immediately beforehand. No production activation, DNS or proxy change is implied.

## Proposed owner SSH command — NOT FINAL OR APPROVED

The command below is a reviewed **draft**, not a runnable release authorization: the full reviewed image ID, tested snapshot, protected synthetic config, real Docker rehearsal and separate staging approval do not yet exist. Do not run it now. After those gates and after loading the reviewed image under a separate approval, replace the marker locally:

```powershell
ssh -i "$HOME/.ssh/gdi_hetzner" -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes ceyteqadmin@77.42.76.185 'bash "$HOME/gdi-phase02/deploy/backend-staging/install-staging.sh" "$HOME/.config/gdi/master-os-staging.env" sha256:<REVIEWED_FULL_IMAGE_ID> --approved-staging-only'
```

It assumes an owner-verified source snapshot at `~/gdi-phase02` and mode-0600 environment file at the stated path. This session's changes are not pushed and cannot be assumed present on the server. The command checks staging env, labels, connectivity, fresh project name, capacity and the port, then starts only the new loopback staging project. It never stops existing containers, switches traffic, changes Caddy/DNS, or performs database migrations. The protected staging environment itself must be independently verified; container startup is not security acceptance.
