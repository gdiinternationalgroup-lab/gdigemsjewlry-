#!/usr/bin/env python3
"""Fail-closed staging dump probe. Prints only predefined categories and versions."""
import os
import re
import subprocess
from pathlib import Path

DB = 'supabase_db_gdi-hosted-recovery-ci'
ENV_KEYS = ('PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'PGDATABASE', 'PGSSLMODE', 'PGSSLROOTCERT', 'PGCONNECT_TIMEOUT')

def classify(stderr):
    # Raw stderr can contain hostnames, usernames, credentials or database
    # contents. Never return it, even for otherwise unrecognized errors.
    t = stderr.decode('utf-8', 'replace').lower() if isinstance(stderr, bytes) else str(stderr).lower()
    rules = [
        ('client_version_mismatch', ('server version mismatch', 'aborting because of server version mismatch')),
        ('authentication_failed', ('password authentication failed', 'authentication failed', 'no password supplied', 'wrong password')),
        ('pooler_tenant_or_user', ('tenant or user not found', 'tenant not found', 'user not found')),
        ('tls_root_certificate', ('root certificate file', 'could not load root certificate', 'no root certificate')),
        ('tls_certificate_verify', ('certificate verify failed', 'certificate verification failed', 'does not match host name', 'does not match host')),
        ('tls_protocol', ('ssl error', 'ssl connection', 'server does not support ssl', 'tls error')),
        ('network_dns', ('could not translate host name', 'name or service not known', 'temporary failure in name resolution')),
        ('network_timeout', ('connection timed out', 'timeout expired', 'operation timed out')),
        ('network_connect', ('connection refused', 'network is unreachable', 'no route to host', 'could not connect to server')),
        ('database_permission', ('permission denied', 'must be owner', 'not permitted', 'insufficient privilege')),
        ('env_file', ('env-file', 'environment file', 'invalid environment variable')),
        ('local_disk', ('no space left on device', 'disk quota exceeded', 'read-only file system')),
    ]
    for category, needles in rules:
        if any(needle in t for needle in needles):
            return category
    return 'unclassified'

def fail(phase, category):
    print(f'::error title=Hosted recovery database::{phase}: {category}; raw details withheld.')
    raise SystemExit(1)

def docker(args, envfile=None, timeout=60, stdout=subprocess.PIPE):
    cmd = ['docker', 'exec']
    if envfile:
        cmd += ['--env-file', str(envfile)]
    cmd += [DB] + args
    try:
        return subprocess.run(cmd, stdout=stdout, stderr=subprocess.PIPE, timeout=timeout, check=False)
    except subprocess.TimeoutExpired:
        fail('database_probe', 'network_timeout')
    except OSError:
        fail('database_probe', 'docker_unavailable')

def main():
    root = Path(os.environ['RUNNER_TEMP'])
    envfile = root / 'gdi-hosted-pg.env'
    try:
        if not envfile.is_file() or envfile.stat().st_mode & 0o077:
            fail('environment', 'file_permissions_or_missing')
        expected = {}
        for line in envfile.read_text().splitlines():
            key, value = line.split('=', 1)
            if key not in ENV_KEYS or key in expected:
                fail('environment', 'invalid_file')
            expected[key] = value
        if set(expected) != set(ENV_KEYS) or expected['PGSSLMODE'] != 'verify-full':
            fail('environment', 'invalid_file')
    except (OSError, ValueError, UnicodeError):
        fail('environment', 'invalid_file')
    # Compare without emitting values: Docker's env-file processing must not
    # silently change a URL-decoded password or any connection parameter.
    result = docker(['printenv', *ENV_KEYS], envfile)
    if result.returncode:
        fail('environment', classify(result.stderr))
    actual = result.stdout.decode('utf-8', 'replace').splitlines()
    if actual != [expected[k] for k in ENV_KEYS]:
        fail('environment', 'value_mismatch')
    print('PASS database environment file delivered intact; TLS mode is verify-full.')
    result = docker(['test', '-s', expected['PGSSLROOTCERT']])
    if result.returncode:
        fail('tls', 'root_certificate_unavailable')
    print('PASS configured CA bundle exists in the database client container.')
    result = docker(['pg_dump', '--version'])
    if result.returncode:
        fail('client_version', classify(result.stderr))
    match = re.fullmatch(rb'pg_dump \(PostgreSQL\) (\d+)(?:\.[0-9]+)?(?:[^\n]*)\n?', result.stdout)
    if not match:
        fail('client_version', 'unrecognized')
    client_major = int(match.group(1))
    # Clear ambient libpq parameters that might override the validated host or
    # session behaviour; never change verify-full or the CA bundle.
    clean = ['env', '-u', 'PGSERVICE', '-u', 'PGSERVICEFILE', '-u', 'PGHOSTADDR', '-u', 'PGOPTIONS']
    result = docker(clean + ['psql', '-X', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-c', "select current_setting('server_version_num')"], envfile)
    if result.returncode:
        fail('verified_tls_and_auth_connection', classify(result.stderr))
    ver = result.stdout.strip()
    if not re.fullmatch(rb'[0-9]{5,6}', ver):
        fail('server_version', 'unrecognized')
    server_major = int(ver) // 10000
    print(f'PASS verified TLS and authenticated database connection; server major {server_major}; pg_dump major {client_major}.')
    if client_major < server_major:
        fail('client_version', 'client_older_than_server')
    dump = root / 'gdi-hosted-staging.dump'
    try:
        fd = os.open(dump, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, 'wb') as output:
            result = docker(clean + ['pg_dump', '--format=custom'], envfile, timeout=600, stdout=output)
    except OSError:
        fail('database_dump', 'local_file_error')
    if result.returncode:
        fail('database_dump', classify(result.stderr))
    if dump.stat().st_size == 0:
        fail('database_dump', 'empty_archive')
    print('PASS staging database dump saved only on the disposable runner.')

if __name__ == '__main__':
    main()
