# 08 — Features, buttons, API සහ third-party integrations

## Functional inventory (main source)

| Capability | Current state | Evidence/qualification |
|---|---|---|
| Academy public content/courses/library/jobs | Partial implementation | Academy pages + Supabase reads; live behavior unverified |
| Signup/login | Present | Supabase auth calls; email confirmation required config; no reset UI located |
| Student portal, QR, attendance display | Partial | Dashboard/QR/attendance pages; private data access not tested |
| Staff CRUD courses/jobs/library/classes | Partial | Master OS pages and direct Supabase calls; error/auth policies untested |
| QR scan attendance | API implemented | POST checks authenticated teacher/admin; raw filter input needs hardening/test |
| Service inquiry/request | Partial | Academy Service Hub page form; standalone Service Hub is landing only; persistence/notification not proven |
| Shop/catalog/checkout/payment | Not implemented | standalone single landing page; schema products/orders exists only; no payment provider integration found |
| Events/bookings | Schema/public content | No complete app workflow demonstrated |
| Feedback wall | Shared widget and staff pages | configuration/realtime delivery, abuse moderation/permissions need isolated test |
| Online classes | External-link/data display | no built-in conferencing implementation; provider link is not video platform integration |
| Companion APK | Hardcoded/public storage URL presentation | artifact version/signing/updates/availability/security ownership not audited |
| Email registration notification | Edge function exists | JWT verification off, arbitrary recipient and unescaped interpolation concerns; no message sent |

## APIs

- `apps/academy/src/app/api/health/supabase/route.ts`: unauthenticated GET checks public counts. It does not fully assess all dependencies and returns upstream details. Local env-less smoke `503` only.
- `apps/academy/src/app/auth/callback/route.ts`: auth callback flow; allowed live redirects from Auth config currently Netlify/localhost; host cutover needs coordinated allowlist.
- `apps/master-os/src/app/api/attendance/scan/route.ts`: authenticated POST teacher/admin validation, student lookup via interpolated PostgREST `.or()`, attendance insert. Error handling and duplicate semantics need work.
- Edge Functions: `generate-student-qr` JWT verification true; `send-registration-email` false. No payment webhook/API, provider SDK or shop checkout route found.

## Button behavior review

Code contains forms and click handlers for signup, login, enrollment, service form, create job/course/library/online class, change role/student status, feedback live toggle, QR scan/QR regenerate and voucher issue. Build success does not show those actions complete. No E2E suite/fixtures, unit test suite, button-to-route audit spreadsheet, isolated provider mocks or test recipient sink found. Any visible link or CTA to app phase feature must be labeled planned/coming soon where not wired. No synthetic form submitted to production.

## Integration dependencies

Supabase Auth, Postgres/REST, Storage, Realtime; Resend email function (only if env secret configured); remote Google Fonts; public external market/NGJA references; third-party class Zoom URL data; Companion APK Storage path. No verified payment gateway, SMS/WhatsApp send integration, calendar provider, conferencing or sales fulfillment API. Actual deployed app provider unknown.

## Needed contract/acceptance tests

- Auth lifecycle: signup confirm, callback redirect across target domains, login, logout, expiry/rotation, password reset, MFA and recovery.
- Enrollment transaction: account created then enrollment result idempotent/consistent; no silent partial failures.
- Staff CRUD: server/UI role vs DB denial parity; clear failed-write UI; confirm destructive action/undo as applicable.
- QR: synthetic ID only, strict format/length, student status/course binding, duplicates/offline and replay protection.
- Email: local/mock mail sink, valid originating enrollment, controlled template escaped and rate limited; prove zero external sends in acceptance.
- Shop/service: product owner requirements, catalog/order lifecycle, bookings, gateway sandbox, webhook signatures, refunds, tax/stock/notifications before claiming complete.
