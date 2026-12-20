import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('restore_error', Path(__file__).with_name('recovery-restore-error.py'))
mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)

class TestRestoreDiagnostics(unittest.TestCase):
    def test_fixed_categories_not_raw_errors(self):
        for text, expected in (
            ('recovery target is not empty private value', 'target_not_empty'),
            ('duplicate key value violates unique constraint private key', 'duplicate_key'),
            ('recovery foreign-key violation private key', 'foreign_key'),
            ('column private does not exist', 'schema_mismatch'),
            ('permission denied for secret_name', 'permission'),
            ('invalid input syntax secret', 'invalid_data'),
            ('unexpected private data', 'unclassified'),
        ):
            with self.subTest(category=expected): self.assertEqual(mod.classify(text), expected)

if __name__ == '__main__': unittest.main()
