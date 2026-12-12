"""Publish a verified static delta in-place on a filesystem supporting hard links.

Run inside an isolated release directory, outside the live web root. An exclusive
lock on the site directory serializes Linux deployments. Neither the site mount
nor unrelated files are replaced. Only trust locally generated release packages.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import uuid


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(file):
    with file.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def safe_name(name):
    path = Path(name)
    require(name not in ('', '.') and not path.is_absolute() and '..' not in path.parts
            and '\\' not in name and path.as_posix() == name, 'Invalid asset path')


def pairs(root):
    for file in root.rglob('*'):
        require(not file.is_symlink(), 'Symlink in ' + str(root))
        if file.is_file():
            yield file


def replace_file(source, dest, expected):
    dest.parent.mkdir(parents=True, exist_ok=True)
    temp = dest.with_name('.pb-' + uuid.uuid4().hex)
    with source.open('rb') as src, temp.open('xb') as out:
        shutil.copyfileobj(src, out)
        out.flush()
        os.fsync(out.fileno())
    temp.chmod(0o644)
    require(digest(temp) == expected, 'Copy mismatch ' + dest.name)
    os.replace(temp, dest)


def restore(site, release, journal):
    # Refuse to undo someone else's newer publication.
    for name, (old, new) in journal.items():
        safe_name(name)
        current = site / name
        require(current.resolve() == current, 'Unexpected link during rollback')
        require((digest(current) if current.exists() else None) in (old, new),
                'Unexpected live version ' + name)
        if old:
            require(digest(release / 'before' / name) == old, 'Snapshot changed ' + name)
    for name, (old, new) in journal.items():
        dest = site / name
        if old:
            if digest(dest) != old:
                replace_file(release / 'before' / name, dest, old)
        elif dest.exists() and not name.startswith('assets/'):
            # New representations cannot remain alongside an older original.
            # Retain the displaced file and keep new hashed bundles for open tabs.
            saved = release / 'reverted' / name
            saved.parent.mkdir(parents=True, exist_ok=True)
            os.replace(dest, saved)


def publish(site, release, previous, check_only=False):
    before, updates = release / 'before', release / 'updates'
    require(site.stat().st_dev == release.stat().st_dev, 'Snapshot requires the same volume')
    require(not before.exists() and not updates.is_symlink(), 'Not a fresh release')
    require(digest(site / 'index.html') == previous, 'Site changed since staging')
    manifest = json.loads((release / 'manifest.json').read_text('utf8'))
    require('index.html' in manifest, 'Missing index')
    live = {f.relative_to(site).as_posix() for f in pairs(site)}
    supplied = {f.relative_to(updates).as_posix() for f in pairs(updates)}
    pending = {}
    for name, new in manifest.items():
        safe_name(name)
        require(re.fullmatch('[0-9a-f]{64}', new), 'Invalid digest')
        old = digest(site / name) if name in live else None
        if old == new:
            continue
        require(name in supplied and digest(updates / name) == new, 'Unverified delta ' + name)
        require(not (old and name.startswith('assets/')), 'Hashed asset collision ' + name)
        for ext in ('.br', '.gz'):
            require(name + ext not in live or name + ext in manifest, 'Stale encoding ' + name)
        pending[name] = (old, new)
    require(pending and set(pending) == supplied, 'Unexpected delta')
    if check_only:
        return len(pending)
    # Hard links are safe because ALL writes use replace_file, never in-place edits.
    shutil.copytree(site, before, copy_function=os.link)
    with (release / 'journal.json').open('x', encoding='utf8') as record:
        json.dump({'previous': previous, 'changes': pending}, record)
        record.flush()
        os.fsync(record.fileno())
    try:
        # Publish dependencies before HTML. The site entry is always the last switch.
        for name in sorted(pending, key=lambda s: (not s.startswith('assets/'), '.html' in s)):
            if name != 'index.html':
                replace_file(updates / name, site / name, manifest[name])
        for name, expected in manifest.items():
            if name != 'index.html':
                require(digest(site / name) == expected, 'Verification failed ' + name)
        require(digest(site / 'index.html') == previous, 'Conflicting deploy')
        if 'index.html' in pending:
            replace_file(updates / 'index.html', site / 'index.html', manifest['index.html'])
        require(digest(site / 'index.html') == manifest['index.html'], 'Entry mismatch')
    except BaseException:
        restore(site, release, pending)
        raise
    return len(pending)


def main():
    import fcntl
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('action', choices=['check', 'publish', 'rollback'])
    cli.add_argument('site', type=Path)
    cli.add_argument('previous', help='Expected previous index.html SHA-256')
    args = cli.parse_args()
    site, release = args.site.resolve(strict=True), Path.cwd()
    require(site == args.site and site != release and site not in release.parents
            and release not in site.parents, 'Separate physical directories required')
    os.umask(0o022)
    lock = os.open(site, os.O_RDONLY | os.O_DIRECTORY)
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if args.action == 'rollback':
            journal = json.loads((release / 'journal.json').read_text('utf8'))
            require(journal['previous'] == args.previous, 'Unexpected rollback target')
            if 'index.html' not in journal['changes']:
                require(digest(site / 'index.html') == args.previous, 'Subsequent release detected')
            restore(site, release, journal['changes'])
            require(digest(site / 'index.html') == args.previous, 'Rollback verification failed')
        else:
            count = publish(site, release, args.previous, args.action == 'check')
            print('Verified delta:', count)
        print(args.action, 'OK; current index', digest(site / 'index.html'))
    finally:
        os.close(lock)


if __name__ == '__main__':
    main()
