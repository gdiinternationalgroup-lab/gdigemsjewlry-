#!/usr/bin/env python3
"""Report only fixed restore failure categories; never print raw SQL/data."""
import sys
from pathlib import Path

def classify(text):
    t = text.lower()
    for category, phrases in (
        ('target_not_empty', ('recovery target is not empty',)),
        ('expected_test_rollback', ('recovery test rollback',)),
        ('duplicate_key', ('duplicate key value violates unique constraint',)),
        ('foreign_key', ('recovery foreign-key violation', 'recovery full-match foreign-key violation', 'violates foreign key constraint')),
        ('schema_mismatch', ('does not exist', 'has no column named', 'undefined column', 'undefined table')),
        ('permission', ('permission denied', 'must be superuser', 'must be owner')),
        ('invalid_data', ('invalid input syntax', 'null value in column', 'violates check constraint', 'extra data after last expected column')),
        ('archive_corrupt', ('could not read from input file', 'end of file', 'corrupt', 'unsupported version')),
    ):
        if any(phrase in t for phrase in phrases):
            return category
    return 'unclassified'

if __name__ == '__main__':
    try:
        content = Path(sys.argv[1]).read_text(errors='replace')
        category = classify(content)
    except Exception:
        category = 'diagnostic_unavailable'
    print(f'::error::Recovery restore stage=transaction; category={category}; raw details withheld.')
