"""Mock-only tests. No Docker daemon, server, Supabase, or real ports are used."""
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

HERE = Path(__file__).resolve().parent

class InstallerGuards(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(prefix='gdi-guard-test-')
        base = Path(self.tmp.name)
        self.app = base / 'copy' / 'a' / 'b'; self.app.mkdir(parents=True)
        self.bin = base / 'bin'; self.bin.mkdir()
        self.log = base / 'docker.log'
        self.home = base / 'home'; self.home.mkdir()
        for name in ('install-staging.sh','rollback-staging.sh','validate-env.mjs','config-fingerprint.mjs','compose.yml'):
            shutil.copy(HERE / name, self.app / name)
        # Preserve the real validator, but replace HTTP/port/smoke probes with inert mocks.
        (self.app / 'verify-backend.mjs').write_text('process.exit(0);\n')
        (self.app / 'check.sh').write_text('#!/bin/bash\nexit 0\n')
        (self.app / 'check.sh').chmod(0o700)
        self.envfile = base / 'staging.env'
        self.envfile.write_text('NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnopqrst.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_fake123\nMASTER_OS_STAGING_PORT=13247\n')
        self.envfile.chmod(0o600)
        self.fake_python = self.bin / 'python3'
        self.fake_python.write_text('#!/bin/bash\nexit 0\n'); self.fake_python.chmod(0o700)
        docker = self.bin / 'docker'
        docker.write_text(f'''#!/bin/bash
printf '%s\\n' "$*" >> "{self.log}"
if [[ "$1 $2" == 'ps -aq' ]]; then if [[ -e "{base}/collision" ]]; then echo collision; fi; exit 0; fi
if [[ "$1 $2" == 'image inspect' ]]; then
  if [[ "$*" == *org.gdi.kind* ]]; then if [[ -e "{base}/bad-label" ]]; then echo untrusted; else echo master-os-staging; fi
  elif [[ "$*" == *org.gdi.public-config-sha256* ]]; then echo "$GDI_STAGING_CONFIG_SHA"
  else echo sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa; fi
  exit 0
fi
if [[ "$1" == compose ]]; then exit 0; fi
exit 1
''')
        docker.chmod(0o700)
        self.environs = {**os.environ, 'PATH': f'{self.bin}:/usr/local/bin:/usr/bin:/bin', 'HOME':str(self.home)}
        self.image = 'sha256:' + 'a'*64

    def tearDown(self):
        self.tmp.cleanup()

    def run_install(self, *args):
        return subprocess.run(['bash', str(self.app/'install-staging.sh'), *args], env=self.environs, capture_output=True, text=True, timeout=10)

    def commands(self):
        return self.log.read_text() if self.log.exists() else ''

    def test_without_approval_never_calls_docker(self):
        self.assertNotEqual(self.run_install(str(self.envfile), self.image).returncode, 0)
        self.assertEqual(self.commands(), '')

    def test_production_project_never_calls_docker(self):
        data = self.envfile.read_text().replace('abcdefghijklmnopqrst', 'arrfwadhuzzpqveuqyvw')
        self.envfile.write_text(data); self.envfile.chmod(0o600)
        self.assertNotEqual(self.run_install(str(self.envfile), self.image, '--approved-staging-only').returncode, 0)
        self.assertEqual(self.commands(), '')

    def test_occupied_port_never_calls_docker(self):
        self.fake_python.write_text('#!/bin/bash\nexit 1\n'); self.fake_python.chmod(0o700)
        self.assertNotEqual(self.run_install(str(self.envfile), self.image, '--approved-staging-only').returncode, 0)
        self.assertEqual(self.commands(), '')

    def test_bad_image_label_fails_before_compose(self):
        (self.envfile.parent / 'bad-label').touch()
        self.assertNotEqual(self.run_install(str(self.envfile), self.image, '--approved-staging-only').returncode, 0)
        self.assertNotIn(' up ', self.commands())

    def test_existing_project_fails_before_compose(self):
        (self.envfile.parent / 'collision').touch()
        self.assertNotEqual(self.run_install(str(self.envfile), self.image, '--approved-staging-only').returncode, 0)
        self.assertNotIn(' up ', self.commands())

    def test_valid_mock_path_uses_new_project_without_recreate_or_pull(self):
        result = self.run_install(str(self.envfile), self.image, '--approved-staging-only')
        self.assertEqual(result.returncode, 0, result.stderr)
        commands = self.commands()
        self.assertIn('--project-name gdi-p02-', commands)
        self.assertIn('up -d --pull never --no-build --no-deps --no-recreate master-os', commands)
        self.assertNotIn(' down', commands)
        self.assertNotIn(' stop', commands)
        self.assertNotIn(' rm', commands)

if __name__ == '__main__':
    unittest.main()
