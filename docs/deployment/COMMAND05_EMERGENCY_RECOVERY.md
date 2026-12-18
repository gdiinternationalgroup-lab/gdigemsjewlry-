# COMMAND 05 — Emergency hosting recovery status

**Status: deployment blocked at server-access boundary. No CEYTEQ/Hetzner server was reached or changed.** This is the actual blocker, not a request for a Hetzner API token. Do not treat a Netlify PR preview as production restoration.

## Verified from the current workspace

- Repository access is available through GitHub CLI as `gdiinternationalgroup-lab`; PR #23 is open on `arena/51e885e6-gdigemsjewlry`.
- Latest branch commit verified at the start of Command 05 was `d5a1dd515df0899617429840f721f9cb8bcb5d68` (`d5a1dd5`). This turn adds a read-only host inventory script, an Academy-specific Nginx template and this execution record; these are repository-only changes, not server changes.
- Supabase connector is available. Existing project `arrfwadhuzzpqveuqyvw` is listed `ACTIVE_HEALTHY`; this is a control-plane status only and does not verify app-host connectivity or resolve the known Realtime detail discrepancy.
- Hetzner connector is unsupported in this workspace; `hcloud`, Docker and Podman CLIs are absent. GitHub Actions runner/secrets API requests returned HTTP 403 due to the connected GitHub integration's permissions. The only visible GitHub Environment is `github-pages`; no `staging` or `production` deployment Environment is configured.
- SSH client exists, but this workspace has no `~/.ssh` directory or server target. `GITHUB_TOKEN` is the only deployment-related environment variable name present; its value was not printed. No server/deployment identity is available here.
- The repository search found no separate COMMAND 04 handover file. Existing deployment requirements are in `docs/audit/09-hosting-deployment.md`, `docs/audit/13-migration-deployment-plan.md`, `deploy/README.md`, and the current session handover/progress files.
- The configured project path `/opt/gdi-ecosystem` is still only a proposal. Existing `/opt` contents, the CEYTEQ OS service state, and port/network occupancy cannot be verified without the host.

## Access determination

**Hetzner Cloud API authorization is not required to install via SSH** if the owner can identify the existing server and provision the approved SSH route. Hetzner API would be useful to verify server metadata/IP and manage cloud resources, but this task forbids creating servers and no cloud-level change is required. **Authorized Ubuntu SSH access is the immediate missing connection.**

GitHub connection is sufficient to read/push this repository and update PR #23, but not to inspect server runners/secrets (403 on those APIs). Supabase access is available for control-plane/read-only verification, not as a substitute for host access. No connected SSH or Hetzner server-management integration was available.

## Safe owner-run preflight

After connecting to the existing CEYTEQ OS server through the owner's secure SSH method, run from a reviewed checkout of this exact public branch. This only prints machine/resource/service/container/port inventory and makes unauthenticated HTTPS health requests to GitHub and the existing Supabase Auth endpoint. It does not write under `/opt`, install packages, start/stop containers, inspect secret values, change proxy/firewall/DNS, or call Supabase with credentials.

```bash
git clone --no-checkout \
  https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-.git \
  /tmp/gdi-command05-preflight \
&& cd /tmp/gdi-command05-preflight \
&& git checkout --detach d9c8bfe24b801bfe281258c62c546a9a5ebc2a4d \
&& git rev-parse HEAD \
&& bash deploy/scripts/server-readonly-preflight.sh
```

Expected checkout SHA is `d9c8bfe24b801bfe281258c62c546a9a5ebc2a4d` (contains the preflight script and Academy template). If `/tmp/gdi-command05-preflight` already exists, stop and select a new unused `/tmp` path; do not remove it. The script is included in the current Command 05 changes as `deploy/scripts/server-readonly-preflight.sh`. Review its output locally and redact unrelated app names/IPs before sharing.

## Exact minimum owner action

1. In Hetzner Cloud Console, open project **Ceyteq – Ceylon Technology** and identify the already-running CEYTEQ OS VM. Confirm the VM's public IPv4 or owner-approved DNS hostname and that the owner authorizes read-only preflight. Do not create/purchase a server or change firewall/DNS.
2. Use the existing secure SSH method to run the command above. If no SSH route exists, authorize a temporary, dedicated Linux account/SSH public key through the owner's approved secure access workflow; do not send a private key, password, or API token in chat. Start with read-only preflight; Docker access is not needed just to report CPU, RAM, disk, OS and directory names.
3. Return the sanitized preflight output and state who can approve a separate GDI deploy identity. For deployment, an owner-approved dedicated account will need write access only to the verified GDI project path and access to Docker/Compose; Docker socket/group access is effectively root and must be explicitly approved. The deployment identity must not reuse CEYTEQ OS app paths, environment files, networks, volumes or secrets.

A GitHub self-hosted runner is an alternative only after the owner creates an isolated runner labelled `gdi-deploy`; this workspace could not verify whether a runner exists because GitHub Actions runner API access returned 403. Current repository Environments do not include staging/production. Do not enable deploy workflow until owner configures protected staging/production, appropriate reviewers, runner isolation and the private GHCR access boundary.

## Academy / hostname preparation

- The Academy production build and local source checks passed in the previous continuation, but there is no installed image, server health response, URL, or verified public service. Netlify's PR integration marked the URLs below “Deploy Preview ready”; their access controls were not verifiable from this workspace. Treat them as externally published previews, not private staging, and have the Netlify/site owner restrict or disable previews until public exposure is approved:
  - `https://deploy-preview-23--gdigemsjewlry-academy.netlify.app`
  - `https://deploy-preview-23--gdigemsjewlry-master-os.netlify.app`
- A GDI Academy-only Nginx template for `gdilk.ceyteq.online` was added at `deploy/nginx/gdi-academy-ceyteq.conf.template`. It is a template only; it is not installed, tested against CEYTEQ's Nginx, or reloaded. It routes to loopback port `13000` and uses certificate path placeholders. It must not be installed until the owner verifies port availability, proxy include mechanism, TLS paths and public-exposure approval.
- DNS record target cannot yet be stated because the Hetzner server's IP/hostname was not available. Recommended record after verification: `A` record, host/name `gdi`, value = the **verified existing server public IPv4**, TTL 300 seconds. If the owner prefers CNAME, target must be a verified owner-controlled hostname. Do not create either record yet; use DNS-only/no proxy for initial TLS/health validation only if the DNS owner and server operator approve that plan.

## CI / deployment warnings

- PR #23's GitHub CI run failed at `npx playwright install --with-deps chromium`; `npm ci` and `npm audit --audit-level=high` passed before that step. The GitHub check annotation only says exit code 1; full log download failed from this sandbox. `npm run ci:verify` was skipped. This needs investigation before relying on remote CI.
- An existing Cloudflare Workers Builds check failed for service `gdigemsjewlry`; its dashboard log is inaccessible here. Do not interpret that check as a production server or a deployment result.
- Netlify reported Academy and Master OS deploy-preview checks successful. Those are public preview URLs, not CEYTEQ staging. The owner must confirm preview exposure policy. No CEYTEQ DNS or production domain was changed.

## Release and scope gates

- PR #23 remains open/unmerged; do not merge to `main` without owner approval. The deployment workflow is main-only and currently cannot deploy from this PR branch.
- Do not start Master OS, Shop or Service Hub on CEYTEQ before host capacity, public/private feature boundaries and access controls are verified. Academy-only target is the proposed first server workload.
- Keep Supabase project `arrfwadhuzzpqveuqyvw`; no migration, Auth update, function deployment, data write, email, or user/object access occurred in this turn.
- Production readiness is **not established**. No CEYTEQ-before/after health, server capacity, installed directory/commit, running containers, app health, app-host Supabase result, staging URL or rollback result can be truthfully reported until secure SSH/deploy access is provided and the owner authorizes the corresponding steps.
