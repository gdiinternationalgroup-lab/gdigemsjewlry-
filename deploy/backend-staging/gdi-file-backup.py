#!/usr/bin/env python3
"""Explicit GDI configuration file snapshot and isolated integrity rehearsal.

Not a database, Docker volume, image, or full disaster recovery backup.
Archive is unencrypted and may contain secrets; restrict storage and access.
"""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import stat
import tarfile
import tempfile

PRODUCTION_ROOT = Path('/opt/gdi-18c4c77/prod-ef8c575')
MAX_FILE = 16 * 1024 * 1024
MAX_TOTAL = 64 * 1024 * 1024
MANIFEST = 'gdi-manifest.json'

def check_private_directory(path):
    info = path.stat()
    if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077:
        raise ValueError('backup directory must be owned by the current user with mode 0700 or stricter')
    if path.resolve() != path.absolute():
        raise ValueError('backup directory path must not contain symlinks')

def safe_name(name):
    p = PurePosixPath(name)
    if not name or p.is_absolute() or any(part in ('..', '.') for part in p.parts) or str(p) != name or name == MANIFEST:
        raise ValueError('invalid relative file name')
    return p

def read_selected(root, name):
    relative = safe_name(name)
    path = root
    for part in relative.parts:
        path = path / part
        if path.is_symlink():
            raise ValueError('symlinked input is forbidden')
    if not path.resolve().is_relative_to(root.resolve()):
        raise ValueError('file is outside GDI root')
    fd = os.open(path, os.O_RDONLY | getattr(os, 'O_NOFOLLOW', 0))
    with os.fdopen(fd, 'rb') as source:
        st = os.fstat(source.fileno())
        if not stat.S_ISREG(st.st_mode) or st.st_nlink != 1 or st.st_size > MAX_FILE:
            raise ValueError('input must be a single-link regular file under 16 MiB')
        data = source.read(MAX_FILE + 1)
        if len(data) > MAX_FILE:
            raise ValueError('input exceeded size limit')
        return data

def create(root, archive, names):
    if not names or len(names) > 100 or len(names) != len(set(names)):
        raise ValueError('specify up to 100 distinct explicitly approved GDI file paths')
    if archive.resolve().is_relative_to(root.resolve()):
        raise ValueError('archive must be outside the live GDI directory')
    if root.is_symlink() or root.resolve() != root.absolute() or not root.is_dir():
        raise ValueError('source root must be a non-symlink directory')
    check_private_directory(archive.parent)
    files, total = {}, 0
    for name in names:
        data = read_selected(root, name)
        total += len(data)
        if total > MAX_TOTAL:
            raise ValueError('selected files exceed 64 MiB')
        files[name] = data
    manifest = {'format': 1, 'files': {n: hashlib.sha256(d).hexdigest() for n, d in files.items()}}
    fd = os.open(archive, os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, 'O_NOFOLLOW', 0), 0o600)
    try:
        with os.fdopen(fd, 'wb') as raw:
            with tarfile.open(fileobj=raw, mode='w:gz') as tar:
                for name, data in list(files.items()) + [(MANIFEST, json.dumps(manifest, sort_keys=True).encode())]:
                    item = tarfile.TarInfo(name)
                    item.size = len(data)
                    item.mode = 0o600
                    tar.addfile(item, io.BytesIO(data))
    except BaseException:
        archive.unlink(missing_ok=True)
        raise

def restore_check(archive):
    check_private_directory(archive.parent)
    if archive.is_symlink() or not archive.is_file():
        raise ValueError('archive must be a regular non-symlink file')
    info = archive.stat()
    if info.st_uid != os.getuid() or info.st_mode & 0o077:
        raise ValueError('archive must be owned by the current user with mode 0600 or stricter')
    with tarfile.open(archive, mode='r:gz') as tar:
        members = tar.getmembers()
        if not members or len(members) > 101 or sum(m.size for m in members) > MAX_TOTAL + 65536:
            raise ValueError('invalid archive size or count')
        if any(not m.isfile() or m.size > MAX_FILE for m in members):
            raise ValueError('archive contains unsupported entries')
        names = [m.name for m in members]
        if len(names) != len(set(names)) or names.count(MANIFEST) != 1:
            raise ValueError('invalid archive manifest')
        manifest_file = tar.extractfile(MANIFEST)
        if manifest_file is None:
            raise ValueError('manifest missing')
        manifest = json.load(manifest_file)
        expected = manifest.get('files', {})
        if manifest.get('format') != 1 or not isinstance(expected, dict) or set(expected) != set(names) - {MANIFEST}:
            raise ValueError('manifest mismatch')
        with tempfile.TemporaryDirectory(prefix='.gdi-restore-check-', dir=archive.parent) as temp:
            for name, digest in expected.items():
                safe_name(name)
                data = tar.extractfile(name).read()
                if hashlib.sha256(data).hexdigest() != digest:
                    raise ValueError('archive hash mismatch')
                target = Path(temp).joinpath(*PurePosixPath(name).parts)
                target.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
                with target.open('xb') as restored:
                    restored.write(data)
                if hashlib.sha256(target.read_bytes()).hexdigest() != digest:
                    raise ValueError('restored copy hash mismatch')

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    save = sub.add_parser('create')
    save.add_argument('--archive', type=Path, required=True)
    save.add_argument('files', nargs='+', help='explicit relative file paths within the owner-identified GDI production directory')
    verify = sub.add_parser('restore-check')
    verify.add_argument('--archive', type=Path, required=True)
    args = parser.parse_args()
    try:
        archive = args.archive.absolute()
        if args.command == 'create':
            create(PRODUCTION_ROOT, archive, args.files)
            print('GDI file archive created. It is unencrypted; it is not a database or full recovery backup.')
        else:
            restore_check(archive)
            print('Selected files restored in a private temporary directory and checked against the archive manifest; no live files changed.')
    except (OSError, ValueError, tarfile.TarError, json.JSONDecodeError) as error:
        print(f'Backup/restore check failed: {error}', file=__import__('sys').stderr)
        raise SystemExit(1)

if __name__ == '__main__':
    main()
