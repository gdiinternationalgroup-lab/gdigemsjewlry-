#!/usr/bin/env python3
"""Metadata-only inspection of two explicitly identified GDI backup temp dirs.

Read-only: never opens archive contents, follows links, accesses other resources,
changes permissions, or removes files. Run as the original SSH user only.
"""
import argparse
import os
import re
import stat
import sys

RULES = {
    'tool': (re.compile(r'^/tmp/gdi-backup-tool-[0-9a-f]{32}$'), {'backup.py'}),
    'archive': (re.compile(r'^/tmp/gdi-retained-qxz-[a-z0-9_]{8}$'), {'supabase-ca.crt', 'retained.dump.age'}),
}

def inspect(kind, path):
    pattern, known = RULES[kind]
    if not pattern.fullmatch(path):
        raise ValueError('path does not match the exact GDI temporary directory pattern')
    if not hasattr(os, 'O_NOFOLLOW') or not hasattr(os, 'O_DIRECTORY'):
        raise RuntimeError('safe directory inspection unsupported')
    fd = os.open(path, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        info = os.fstat(fd)
        if info.st_uid != os.geteuid():
            raise PermissionError('directory owner does not match SSH user')
        print(f'{kind.upper()} directory: owner matches; mode={stat.S_IMODE(info.st_mode):04o}')
        names = set(os.listdir(fd))
        unexpected = bool(names - known)
        print(f'{kind.upper()} unexpected entries: {"YES" if unexpected else "NO"}')
        unsafe = unexpected or bool(stat.S_IMODE(info.st_mode) & 0o077)
        for name in sorted(known):
            try:
                entry = os.stat(name, dir_fd=fd, follow_symlinks=False)
            except FileNotFoundError:
                print(f'{name}: absent')
                continue
            if not stat.S_ISREG(entry.st_mode) or entry.st_uid != os.geteuid():
                print(f'{name}: not an owned regular file; STOP')
                unsafe = True
                continue
            if stat.S_IMODE(entry.st_mode) & 0o077:
                unsafe = True
            print(f'{name}: owned regular file; mode={stat.S_IMODE(entry.st_mode):04o}; bytes={entry.st_size}')
        if unsafe:
            raise PermissionError('unexpected entries or insecure permissions')
    finally:
        os.close(fd)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tool-dir', required=True)
    parser.add_argument('--archive-dir', required=True)
    args = parser.parse_args()
    try:
        inspect('tool', args.tool_dir)
        inspect('archive', args.archive_dir)
        print('PASS: metadata only; no contents read and no changes made.')
    except (OSError, ValueError, RuntimeError) as exc:
        print(f'FAILED: safe inspection stopped ({type(exc).__name__}); no changes made.', file=sys.stderr)
        sys.exit(1)
