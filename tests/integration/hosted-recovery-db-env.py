#!/usr/bin/env python3
"""Validate a staging-only PostgreSQL URI without printing credentials."""
import os
import re
from pathlib import Path
from urllib.parse import parse_qsl, unquote, urlsplit

REF = 'qxzraecsywjqefjzsmca'

def validate(uri):
    u = urlsplit(uri)
    if u.scheme not in ('postgres', 'postgresql') or not u.hostname or not u.username or not u.password:
        raise ValueError('Expected a PostgreSQL URI with username, password and hostname')
    host = u.hostname.lower()
    user = unquote(u.username)
    password = unquote(u.password)
    db = unquote(u.path.removeprefix('/'))
    port = u.port or 5432
    direct = host == f'db.{REF}.supabase.co' and user == 'postgres' and port == 5432
    pooler = bool(re.fullmatch(r'aws-[0-9]+-[a-z0-9-]+\.pooler\.supabase\.com', host)) and user == f'postgres.{REF}' and port == 5432
    # Session mode only; transaction poolers can change sessions mid-dump.
    if not (direct or pooler) or db != 'postgres' or u.fragment:
        raise ValueError('Not the exact GDI staging direct or session-pooler connection')
    params = parse_qsl(u.query, keep_blank_values=True, strict_parsing=True)
    if any(k != 'sslmode' or v != 'verify-full' for k, v in params) or len(params) > 1:
        raise ValueError('Unexpected connection option')
    if any(c in password for c in '\r\n\x00'):
        raise ValueError('Invalid password characters')
    return dict(PGHOST=host, PGPORT=str(port), PGUSER=user, PGPASSWORD=password,
                PGDATABASE='postgres', PGSSLMODE='verify-full',
                PGSSLROOTCERT='/etc/ssl/certs/ca-certificates.crt', PGCONNECT_TIMEOUT='15')

def main():
    try:
        values = validate(os.environ['GDI_STAGING_DATABASE_URL'])
        path = Path(os.environ['RUNNER_TEMP']) / 'gdi-hosted-pg.env'
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, 'w') as f:
            for k, v in values.items():
                f.write(f'{k}={v}\n')
        # GitHub masks are set without displaying the URI or password in logs.
        escaped = values['PGPASSWORD'].replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
        print(f"::add-mask::{escaped}")
    except Exception:
        print('::error::Invalid or unavailable GDI staging database connection; details withheld.')
        raise SystemExit(1)

if __name__ == '__main__':
    main()
