import os
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / 'tests/integration/restore-selected-recovery.sh'
DOCKER = r'''#!/bin/bash
set -eu
args=" $* "
if [[ "$args" == *' pg_restore '* ]]; then
  [[ "$args" == *' --file=- '* ]] || exit 99
  cat >/dev/null
  if [[ "$args" == *' --list '* ]]; then
    for t in users identities mfa_factors; do echo "1; 0 0 TABLE DATA auth $t owner"; done
    for t in profiles students courses enrollments library_items; do echo "2; 0 0 TABLE DATA public $t owner"; done
    echo '3; 0 0 SEQUENCE SET public student_number_seq owner'
  elif [[ "$args" == *' --schema=public '* ]]; then
    echo '-- mock public data'
  elif [[ "$args" == *' --schema=auth '* ]]; then
    echo '-- mock auth data'
  else exit 98; fi
elif [[ "$args" == *' psql '* ]]; then
  [[ "$args" == *' --single-transaction '* ]] || exit 97
  cat > "$RUNNER_TEMP/test-sql"
  grep -q 'SET LOCAL session_replication_role=replica' "$RUNNER_TEMP/test-sql"
  grep -q -- '-- mock public data' "$RUNNER_TEMP/test-sql"
  grep -q -- '-- mock auth data' "$RUNNER_TEMP/test-sql"
  grep -q 'recovery foreign-key violation' "$RUNNER_TEMP/test-sql"
  if grep -q 'recovery test rollback' "$RUNNER_TEMP/test-sql"; then
    echo 'ERROR: recovery test rollback, with secret-value' >&2; exit 1
  fi
else exit 96; fi
'''

class TestRestoreControlFlow(unittest.TestCase):
    def invoke(self, *args):
        with tempfile.TemporaryDirectory() as t:
            p = Path(t); (p/'docker').write_text(DOCKER); (p/'docker').chmod(0o700)
            (p/'gdi-hosted-staging.dump').write_bytes(b'fake archive for mocked docker')
            env = dict(os.environ, RUNNER_TEMP=t, PATH=t+os.pathsep+os.environ['PATH'])
            return subprocess.run(['bash',str(SCRIPT),*args],cwd=ROOT,env=env,capture_output=True,text=True)
    def test_streams_are_explicit_and_transactional(self):
        result=self.invoke('supabase_db_gdi-recovery-ci')
        self.assertEqual(result.returncode,0,result.stdout+result.stderr)
    def test_rollback_injection_is_local_only_and_redacted(self):
        result=self.invoke('supabase_db_gdi-recovery-ci','--test-rollback')
        self.assertNotEqual(result.returncode,0)
        self.assertIn('category=expected_test_rollback',result.stdout)
        self.assertNotIn('secret-value',result.stdout+result.stderr)
        result=self.invoke('supabase_db_gdi-hosted-recovery-ci','--test-rollback')
        self.assertNotEqual(result.returncode,0)
    def test_other_target_is_rejected(self):
        result=self.invoke('supabase_db_some_other_project')
        self.assertNotEqual(result.returncode,0)
        self.assertIn('Refusing non-disposable',result.stdout)

if __name__ == '__main__': unittest.main()
