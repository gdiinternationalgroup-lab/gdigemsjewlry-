import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('recovery_db', Path(__file__).with_name('hosted-recovery-db-env.py'))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class TestConnectionGuard(unittest.TestCase):
    def test_direct_and_session_pooler(self):
        direct = f'postgresql://postgres:a%40b@db.{mod.REF}.supabase.co:5432/postgres'
        pool = f'postgresql://postgres.{mod.REF}:x@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=verify-full'
        self.assertEqual(mod.validate(direct)['PGPASSWORD'], 'a@b')
        self.assertEqual(mod.validate(pool)['PGSSLMODE'], 'verify-full')
        self.assertEqual(mod.validate(pool)['PGSSLROOTCERT'], '/tmp/gdi-supabase-prod-ca-2021.crt')
    def test_reject_other_projects_and_unsafe_options(self):
        for uri in [
            'postgresql://postgres:x@db.other.supabase.co:5432/postgres',
            'postgresql://postgres.other:x@aws-0-eu-west-1.pooler.supabase.com:5432/postgres',
            f'postgresql://postgres.{mod.REF}:x@evil.pooler.supabase.com:5432/postgres',
            f'postgresql://postgres.{mod.REF}:x@aws-0-eu-west-1.pooler.supabase.com:6543/postgres',
            f'postgresql://postgres:x@db.{mod.REF}.supabase.co/postgres?sslmode=disable',
            f'postgresql://postgres:x@db.{mod.REF}.supabase.co/postgres?options=-c%20x',
            f'postgresql://postgres:x%0Ay@db.{mod.REF}.supabase.co/postgres',
        ]:
            with self.subTest(uri=uri), self.assertRaises(ValueError):
                mod.validate(uri)

if __name__ == '__main__':
    unittest.main()
