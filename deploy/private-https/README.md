# Private HTTPS staging template — not approved to install

This separate GDI-only proxy template requires a verified server certificate for
`gdi-staging.ceyteq.online`, an owner-managed client CA, and an individually
issued client certificate. TLS client certificates are mandatory. Only a
loopback port is published; authenticated, owner-operated SSH forwarding can
provide private access. The Master OS container has no host-published port.
The proxy does not contact or change the existing shared proxy, DNS, firewall,
other containers, or services. The application network needs outbound Supabase
access, so it is not Docker-internal; this is not a substitute for host hardening.

No DNS is configured here. A real certificate must be obtained and renewed by a
reviewed, no-cost method without changing shared services. For tunnel-based use,
clients must resolve the proposed hostname to their local tunnel endpoint while
retaining the hostname for TLS verification; use a non-production test client.
The owner must protect, rotate and revoke client certificates, control SSH access,
and independently review this design. The app's own login and MFA remain required.

Before any approved use: independently verify and pin both images by digest and
provenance, confirm the image is built for the staging Supabase project, secure
certificate files and permissions, verify DNS/certificate identity and expiry,
check resource capacity and the chosen host loopback port immediately before use,
and rehearse rollback. Docker Compose does not validate digest syntax or image
provenance: these checks are mandatory outside this template. Never use mutable
tags, production credentials, or a broad CA trusted for unrelated clients.

The CI rehearsal uses ephemeral certificates, an unprivileged dummy backend and
an unpinned test-only proxy image. It checks mTLS rejection/acceptance and routing;
it does not certify a release image, host, SSH tunnel or certificate lifecycle.
