import hashlib
import importlib.util
import io
import json
import socket
import subprocess
import sys
from pathlib import Path
import tarfile
import tempfile
import unittest

HERE = Path(__file__).parent

def load(name, file):
    spec = importlib.util.spec_from_file_location(name, HERE / file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

backup = load('gdi_backup', 'gdi-file-backup.py')
upstream = load('gdi_upstream', 'gdi-upstream-readonly.py')

class BackupChecks(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)
        self.src = self.base / 'gdi'; self.src.mkdir(mode=0o700)
        self.out = self.base / 'backups'; self.out.mkdir(mode=0o700)
        (self.src / 'compose.yml').write_text('test: synthetic\n')
        self.archive = self.out / 'backup.tar.gz'

    def tearDown(self):
        self.tmp.cleanup()

    def test_backup_and_isolated_restore(self):
        backup.create(self.src, self.archive, ['compose.yml'])
        backup.restore_check(self.archive)
        self.assertEqual((self.src / 'compose.yml').read_text(), 'test: synthetic\n')
        self.assertEqual(self.archive.stat().st_mode & 0o777, 0o600)
        self.assertEqual(sorted(p.name for p in self.out.iterdir()), ['backup.tar.gz'])

    def test_no_overwrite(self):
        backup.create(self.src, self.archive, ['compose.yml'])
        with self.assertRaises(FileExistsError):
            backup.create(self.src, self.archive, ['compose.yml'])

    def test_reject_traversal_and_symlink(self):
        (self.src / 'link').symlink_to(self.src / 'compose.yml')
        for path in ('../elsewhere', 'link', '/etc/passwd'):
            with self.assertRaises((ValueError, OSError)):
                backup.create(self.src, self.archive, [path])

    def test_refuse_output_within_live_root(self):
        with self.assertRaises(ValueError):
            backup.create(self.src, self.src / 'backup.tar.gz', ['compose.yml'])

    def test_reject_tampered_data(self):
        payload = b'different'
        metadata = json.dumps({'format':1,'files':{'compose.yml':hashlib.sha256(b'original').hexdigest()}}).encode()
        with tarfile.open(self.archive, 'w:gz') as tar:
            for name, data in [('compose.yml', payload), (backup.MANIFEST, metadata)]:
                info = tarfile.TarInfo(name); info.size = len(data)
                tar.addfile(info, io.BytesIO(data))
        self.archive.chmod(0o600)
        with self.assertRaises(ValueError):
            backup.restore_check(self.archive)

class PortProbeChecks(unittest.TestCase):
    def test_fails_closed_when_loopback_port_is_occupied(self):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
            listener.bind(('127.0.0.1', 0))
            listener.listen(1)
            port = listener.getsockname()[1]
            result = subprocess.run([sys.executable, str(HERE / 'check-port.py'), str(port)], capture_output=True, text=True, timeout=5)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('cannot be bound', result.stdout)

    def test_rejects_invalid_port(self):
        result = subprocess.run([sys.executable, str(HERE / 'check-port.py'), '65536'], capture_output=True, text=True, timeout=5)
        self.assertNotEqual(result.returncode, 0)

class UpstreamChecks(unittest.TestCase):
    def test_fingerprints_are_order_independent_and_missing_is_inconclusive(self):
        a = b'<script src="/_next/static/a.js"></script><link href="/_next/static/b.css">'
        b = b'<link href="/_next/static/b.css"><script src="/_next/static/a.js"></script>'
        self.assertEqual(upstream.fingerprint(a), upstream.fingerprint(b))
        self.assertIsNone(upstream.fingerprint(b'no assets'))

if __name__ == '__main__':
    unittest.main()
