# Development security review (not release approval)

The candidate was reviewed against checked-in migrations and application references and exercised in an isolated local Supabase workflow. It is intentionally outside automatic migrations. No production migration was applied. Independent review and complete schema reconciliation are still required.

## Findings and intended candidate behavior

- Baseline staff-role helper does not enforce MFA; the candidate returns no privileged role unless the JWT assurance claim is AAL2. Existing own-profile access is not thereby removed. This may interrupt existing staff API workflows and must be tested for every entry point.
- Baseline student self-insert can set active enrollment. Candidate removes that policy and provides a security-definer RPC that derives the caller's student identity and writes pending enrollment. The candidate preserves existing enrollments; it does not review historical entitlement. Duplicate requests are idempotent with respect to the unique student/course pair.
- Core 01 denies ordinary-client access to online classes and attendance. Paid-library reads require an active enrollment and active student, while authorized staff retain broad access. Baseline self-registration creates a pending student, so an administrator must approve both student and enrollment before resources become visible. Approval workflow and authorization require further testing.
- Buckets become private. Core 01 blocks QR storage for ordinary clients, and the checked-in function entry point unconditionally returns 503. Its previous implementation is retained in a separate non-imported file; signed URLs, expiration, revocation and scanner compatibility remain blockers for any future QR activation. No function was deployed.
- The candidate normalizes raw keys and selected public/signed/authenticated library URLs. Synthetic tests verified signed downloads for raw, public and signed URL metadata and denied an unrelated student. Percent-encoded keys and other legacy formats deliberately fail closed; existing metadata, expiration, anonymous free-content policy and full URL lifecycle still require review.
- Profile scope changes and role-change protections can restrict legitimate administration. Existing employees have an own-record read policy, not a demonstrated employee self-management workflow. Staff roles remain coarse; data minimization, least-privilege policy combinations, audit, rate limiting and management actions need independent threat review.
- Missing hosted attendance, role-management and enrollment RPCs and the library course relationship are known compatibility gaps. The candidate adds the course reference and pending-enrollment RPC; role-management RPC execution and direct role changes are disabled for Core 01. It does not implement attendance. Synthetic connected browser checks cover only the flows listed below, not the entire Academy or employee lifecycle.

## Reconciliation status

Hosted migration versions and raw serialized bodies differ from the two source migration files. A read-only comparison removing line comments and all whitespace produced matching MD5 values for each hosted/local pair (initial c331ef4c157c0fdc5b787029eac596c4; phase 1 009da0a5f49335526de12e4d1afe88fe). This crude normalization also removes whitespace in string literals and is not a semantic or collision-resistant equivalence proof. The hosted migration ledger was inspected read-only; its full bodies have not yet been mechanically compared and mapped object by object to the live catalog, and additional drift outside those migration files remains possible. The candidate drops named policies only: another permissive policy could override a desired restriction. It must not be promoted or applied to any hosted environment until full catalog reconciliation, schema compatibility, rollback and independent review are complete.

## Evidence and remaining recovery limits

[PR run 50487157638](https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-/actions/runs/50487157638) built Master OS with the temporary local Supabase URL and ephemeral publishable key. A real browser exercised administrator password login, TOTP enrollment/verification, dashboard, employee directory read, course creation and student approval/rejection. Direct synthetic API tests covered pending enrollment, role RPC authorization, RLS and selected library signed URL forms. Unauthenticated access and student staff-login rejection were also tested. Employee role-management UI remains disabled; these checks are not complete role or application certification.

The workflow dumped and restored synthetic data side-by-side into another database within the **same** disposable cluster, preserving selected owners and grants and comparing selected RLS, synthetic Auth user and storage metadata. The platform-owned GraphQL wrapper ACL was excluded because it referred to a function absent on template0. A synthetic object was separately exported and imported to another bucket and its bytes compared. The application was **not** switched to a separate restored Supabase stack; Auth sign-in after restore, all ownership/grants, full object inventory, secrets/configuration, cross-host transfer, retention, encryption, key recovery and production-specific platform capabilities remain unverified. Container restart is not an independent recovery. A local image ID is not a signed artifact or registry digest. Synthetic tests are not security certification.

Read-only hosted catalog inspection confirmed `students.qr_image_url` and the rejected-status constraint already exist; no extra student-column/status migration is needed. It also confirmed the named attendance, enrollment and role-management routines and `library_items.course_id` were absent at inspection time. This is a focused compatibility check, not a complete schema diff.

## Additional AI-assisted adversarial pass (advisory, not independent)

This pass was performed by the implementing agent, not by a separate reviewer;
it is neither independent approval nor a qualified human security assessment.
It examined the Master OS proxy/route allowlist, checked-in migration and
candidate RLS/grant changes, synthetic tests and private HTTPS template.

- **Fixed in source; pending current-commit CI:** the Next proxy matcher previously
  excluded any path ending in an image extension. A protected or API route with
  such a suffix could therefore skip the proxy entirely. The matcher now covers
  all paths, with only exact known public assets exempted. This was a boundary
  bypass risk, not evidence of an exploited currently existing endpoint.
- **Remaining release blocker:** the baseline creates permissive storage, RLS
  and direct table grants and the draft replaces or revokes selected rules.
  Effective hosted privileges and every policy/function must be reconciled after
  staging installation; named-policy drops alone cannot rule out unknown grants
  or additive permissive policies. No hosted application schema is approved or
  applied on the strength of this pass.
- **Remaining review:** library storage upload/delete grants for verified staff
  remain in baseline despite the UI upload flag being off. Determine whether
  direct staff upload is intended within limited authorized library scope before
  approval; the flag alone is not a direct-API boundary. Service-role bypass and
  privileged functions require separate assessment.
- **Recovery and deployment:** the isolated second-stack rehearsal restores
  selected synthetic tables and object bytes, not all Auth/platform state, keys,
  complete object inventory or a production-compatible backup. The private HTTPS
  template needs certificate lifecycle, access-control and host review; the test
  image and local image ID are not an immutable release artifact.

Synthetic-only hosted staging reduces impact but does not make this pass
independent or satisfy the existing pre-hosted-migration review gate. A separate
reviewer (human or genuinely separate AI-assisted process, if explicitly accepted
for the staging-only gate) must review the exact candidate and limitations. A
qualified human security sign-off remains necessary if the owner or release policy
requires it; this project has not established that AI review is a replacement.
