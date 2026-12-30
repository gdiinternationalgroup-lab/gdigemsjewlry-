# Proposed authenticated GDI Core mobile contract

Design only; no endpoints, mobile client, entitlement system or compatibility is asserted. Existing web routes and data models must be reconciled before implementation. Version under `/api/v1/mobile/`, use HTTPS and short-lived user sessions, never embed service-role or Store credentials. Server verifies JWT, issuer, audience, expiry, account status and effective authorization; data access must also enforce RLS. Derive subject from the verified token, never a caller-supplied student ID. Use a request ID and standard error envelope (`code`, safe `message`, `requestId`); no sensitive errors. Paginate server-side and document rate/size limits. Do not cache private responses in shared caches.

| Proposed operation | Scope and authorization | Status |
|---|---|---|
| GET /me | Own profile and active student association only | Design |
| GET /enrollments | Own courses/status; pending is not access | Design |
| GET /timetable | Own active enrolled course sessions | Design |
| GET /attendance | Own attendance, scoped to enrollment and retention rules | Design |
| GET /resources | Public metadata or active enrollment; short-lived authorized download URL | Design |
| GET /qr | Own current QR, private/no-store; define revocation and scanner verification before use | Design |
| GET /notifications | Own notifications; pagination and read-state ownership | Missing backend |
| GET /assignments | Own enrolled-course assignments and submissions | Missing backend |
| GET /services | Only owner-approved, student-authorized services; no Store privileged client access | Design; Service Hub remains informational |

Write operations need separate authorization, idempotency, input validation and audit design; no inferred permission to register, mark attendance or modify grades. Define token lifecycle, MFA requirements for any staff scanner operation, push consent/device registration and revocation, accessibility and offline retention with the owner. Resolve IDOR, suspended student, cancelled/pending enrollment, expired/replayed links, token refresh/logout and cross-account cache tests before a mobile release. The future Store uses its own backend and explicitly authorized server-side integration, not direct privileged mobile or browser access.
