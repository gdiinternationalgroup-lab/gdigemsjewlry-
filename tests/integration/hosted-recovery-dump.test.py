import contextlib
import importlib.util
import io
import os
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('dump_probe', Path(__file__).with_name('hosted-recovery-dump.py'))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class TestDiagnostics(unittest.TestCase):
    def test_categories_never_return_raw_error(self):
        for message, category in [
            ('password authentication failed for sensitive-password', 'authentication_failed'),
            ('Tenant or user not found: sensitive-project', 'pooler_tenant_or_user'),
            ('root certificate file missing: secret-path', 'tls_root_certificate'),
            ('certificate verify failed: private-host', 'tls_certificate_verify'),
            ('could not translate host name: private-host', 'network_dns'),
            ('connection timed out: private-host', 'network_timeout'),
            ('server version mismatch: private-version', 'client_version_mismatch'),
            ('permission denied for table private_table', 'database_permission'),
            ('could not load --env-file secret-file', 'env_file'),
            ('unexpected sensitive-password', 'unclassified'),
        ]:
            with self.subTest(category=category):
                self.assertEqual(mod.classify(message.encode()), category)
    def test_probe_keeps_password_private_and_preserves_verify_full(self):
        values = dict(PGHOST='db.example.invalid', PGPORT='5432', PGUSER='postgres', PGPASSWORD='secret = value', PGDATABASE='postgres', PGSSLMODE='verify-full', PGSSLROOTCERT='/etc/ssl/certs/ca-certificates.crt', PGCONNECT_TIMEOUT='15')
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {'RUNNER_TEMP': tmp}):
            env = Path(tmp) / 'gdi-hosted-pg.env'
            env.write_text(''.join(f'{key}={values[key]}\n' for key in mod.ENV_KEYS))
            env.chmod(0o600)
            def fake(args, envfile=None, timeout=60, stdout=None):
                if args[0] == 'printenv': out = ''.join(values[k] + '\n' for k in mod.ENV_KEYS).encode()
                elif args[:2] == ['test', '-s']: out = b''
                elif args == ['pg_dump', '--version']: out = b'pg_dump (PostgreSQL) 17.6\n'
                elif 'psql' in args: out = b'170012\n'
                elif 'pg_dump' in args:
                    stdout.write(b'fake test archive')
                    out = b''
                else: raise AssertionError('unexpected call')
                return SimpleNamespace(returncode=0, stdout=out, stderr=b'')
            output = io.StringIO()
            with patch.object(mod, 'docker', side_effect=fake), contextlib.redirect_stdout(output):
                mod.main()
            self.assertNotIn(values['PGPASSWORD'], output.getvalue())
            self.assertIn('verified TLS', output.getvalue())
            self.assertEqual((Path(tmp) / 'gdi-hosted-staging.dump').read_bytes(), b'fake test archive')
            self.assertEqual((Path(tmp) / 'gdi-hosted-staging.dump').stat().st_mode & 0o077, 0)
    def test_failed_auth_outputs_only_fixed_category(self):
        values = dict(PGHOST='db.example.invalid', PGPORT='5432', PGUSER='postgres', PGPASSWORD='private-pass', PGDATABASE='postgres', PGSSLMODE='verify-full', PGSSLROOTCERT='/ca', PGCONNECT_TIMEOUT='15')
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {'RUNNER_TEMP': tmp}):
            env = Path(tmp) / 'gdi-hosted-pg.env'
            env.write_text(''.join(f'{k}={values[k]}\n' for k in mod.ENV_KEYS)); env.chmod(0o600)
            def fake(args, envfile=None, timeout=60, stdout=None):
                if args[0] == 'printenv': return SimpleNamespace(returncode=0, stdout=''.join(values[k]+'\n' for k in mod.ENV_KEYS).encode(), stderr=b'')
                if args[0] == 'test': return SimpleNamespace(returncode=0, stdout=b'', stderr=b'')
                if args[0] == 'pg_dump': return SimpleNamespace(returncode=0, stdout=b'pg_dump (PostgreSQL) 17.6\n', stderr=b'')
                return SimpleNamespace(returncode=1, stdout=b'', stderr=b'password authentication failed private-pass')
            output = io.StringIO()
            with patch.object(mod, 'docker', side_effect=fake), contextlib.redirect_stdout(output), self.assertRaises(SystemExit):
                mod.main()
            self.assertIn('authentication_failed', output.getvalue())
            self.assertNotIn('private-pass', output.getvalue())

if __name__ == '__main__':
    unittest.main()
