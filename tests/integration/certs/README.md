# Supabase staging recovery trust anchor

`supabase-prod-ca-2021.crt` is a public CA certificate, not a secret. It is
bundled so recovery does not rely on downloading trust roots at runtime.

- Supabase dashboard source maps the production certificate to
  `https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt`:
  https://github.com/supabase/supabase/blob/0ceff90b31ed9aef92933a91308e8b682d2a36f9/apps/studio/hooks/custom-content/custom-content.json
- The PEM also matches the official Supabase CLI source at
  https://github.com/supabase/cli/blob/7337ebe2692b3c27da0fb1c7e9637e224740a074/apps/cli/src/command-internal/supabase-ca-templates/prod-ca-2021.ts
- PEM file SHA-256: `700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7`.
- Certificate SHA-256 fingerprint: `80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA`.
- Subject and issuer: Supabase Root 2021 CA; CA:TRUE; expires 2031-04-26.

The workflow validates the pinned file and its container copy. Libpq retains
`sslmode=verify-full`: this CA does not bypass hostname verification. A CA
rotation or hostname mismatch must fail closed and receive explicit review.
