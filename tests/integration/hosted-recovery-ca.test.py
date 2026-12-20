import hashlib
import subprocess
import unittest
from pathlib import Path

CERT = Path(__file__).with_name('certs') / 'supabase-prod-ca-2021.crt'
EXPECTED = '700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7'

class TestStagingRecoveryCA(unittest.TestCase):
    def test_pinned_root_and_expiry(self):
        self.assertEqual(hashlib.sha256(CERT.read_bytes()).hexdigest(), EXPECTED)
        details = subprocess.run(['openssl','x509','-in',str(CERT),'-noout','-checkend','0','-ext','basicConstraints'],capture_output=True,text=True,check=True)
        self.assertIn('CA:TRUE', details.stdout)
        subprocess.run(['openssl','verify','-CAfile',str(CERT),str(CERT)],capture_output=True,check=True)
    def test_incorrect_hostname_is_not_trusted(self):
        result = subprocess.run(['openssl','verify','-CAfile',str(CERT),'-verify_hostname','wrong.invalid',str(CERT)],capture_output=True)
        self.assertNotEqual(result.returncode, 0)

if __name__ == '__main__':
    unittest.main()
