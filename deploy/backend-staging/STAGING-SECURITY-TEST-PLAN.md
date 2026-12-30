# Master OS isolated staging acceptance — execution required

Do not run against GDI production or any other project. An owner-confirmed, synthetic-only GDI staging project, isolated test runner and staged image are prerequisites. Never put passwords, MFA recovery codes, API tokens, real student data or session cookies into test logs, Git or chat. The current synthetic unit tests mock Supabase and are **not** execution of this plan.

## Evidence and fail-closed gates

Record staging project reference, reviewed image ID and source commit, tested environment, sanitized test result identifiers, date and operator in a protected GDI-only record. Confirm staging identity independently; URL validation by itself cannot establish ownership or data isolation. No production migration, Auth change, data copy or rollout is authorized here. A failed or skipped critical case means NO-GO.

| Area | Minimum positive cases | Required negative cases |
| --- | --- | --- |
| Identity | Synthetic admin can sign in through staging Auth; session refresh and explicit logout work. | Wrong credentials, expired/revoked session and invalid cookie do not reach protected data; unavailable Auth/profile services fail closed. |
| MFA | Synthetic staff enrolls and verifies TOTP and reaches allowed pages at AAL2; approved recovery flow works. | AAL1, missing factor, invalid challenge and expired session cannot access protected routes, APIs or direct data that require MFA; examine DB policies independently, not just UI. |
| Role and route | Admin, teacher, HR and marketing each reach only owner-approved modules. | Student, non-staff, disabled user, absent profile and other staff roles are denied; unknown routes fail closed. Check API access separately from navigation. |
| Profile escalation | Authorized, independently approved admin role assignment only through reviewed mechanism. | Student and non-admin direct REST updates cannot change their own or another profile role; self-demotion/escalation, null/unknown roles and service failures handled safely. Current role management UI flag stays off. |
| Students and records | Approved staff read only appropriate synthetic records and registration status. | Anonymous, unrelated user and insufficient role cannot read or alter synthetic personal data or approve records; role-level read fields are minimized. |
| Course and enrollment | Permitted synthetic course admin workflow under explicit staging test approval. | Direct REST users cannot bypass disabled enrollment feature or business eligibility and cannot enroll others; check duplicate/race handling and course visibility. |
| Storage/QR/library | Approved restricted synthetic object reachable only by entitled principal if feature later enabled. | Anonymous and unrelated users cannot read QR objects or restricted library files, even with guessed URLs. Current hosted production buckets were observed public; QR/library remain disabled until a separately reviewed resolution. |
| Classes | Entitled synthetic student and authorized faculty see only approved classes after policies reviewed. | Unenrolled authenticated user must not read class links. Current hosted policy allows any authenticated user, so no pass should be assumed. |
| Functions | Only after source parity and authorization review, test with staging-only mail sink. | Missing/invalid JWT, unauthorized user, arbitrary recipient, HTML injection, privileged QR requests, retries and rate limits cannot cause unauthorized writes/email or expose data. Never send real email. |
| Operations | Approved synthetic create/update/read paths for students/courses/staff work and report failures. | Network interruptions, duplicate requests, unauthorized direct calls and session expiration do not lead to silent partial success, privileged access or hidden writes. |
| Recovery | Backup and storage restore into a separately isolated staging target with synthetic records, verify application behavior and immutable image identity. | Restore must not target production; failed image, unavailable port, prior-release absence, unhealthy service, corrupted backup and incompatible schema do not switch traffic or touch existing services. |

A separate threat review must establish rate limits, audit trails, secure cookies, callback allowlist, enrollment eligibility, data retention, secrets handling and rollback ownership. A successful liveness probe or HTTP 200 is not a passing result for the above. No feature flag is enabled by this test plan.
