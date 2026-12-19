"""Darwin-only experiment. No run directory input or live apply mode."""
import ctypes as c
import errno
import fcntl
import hashlib
import os
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
from contextlib import contextmanager
from dataclasses import dataclass

lib = c.CDLL(None, use_errno=True)
lib.acl_get_fd_np.restype = c.c_void_p
HERE = Path(__file__).resolve().parent
DIRECTORY = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
READ = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK
SIZE = 524288
DATA = bytes(range(256)) * (SIZE // 256)
OTHER = b'X' + DATA[1:]
STAMP = 1700000000123456789
PUBLIC = Path('source-ABC123/public/assets/map.bin')
DIST = Path('build/views/one/dist/assets/map.bin')
FINAL = {'accepted', 'submitted', 'blocked'}


class Refused(Exception):
    pass


def require(ok):
    if not ok:
        raise Refused()


def checked(n):
    if n < 0:
        code = c.get_errno()
        raise OSError(code, os.strerror(code))
    return n


def private(fd):
    # Darwin sys/attr.h, ATTR_CMNEXT_PRIVATESIZE, FSOPT_ATTR_CMN_EXTENDED.
    attrs = (c.c_uint32 * 6)(5, 0, 0, 0, 0, 8)
    buf = c.create_string_buffer(12)
    checked(lib.fgetattrlist(fd, attrs, buf, 12, 0x20))
    require(int.from_bytes(buf.raw[:4], 'little') == 12)
    return int.from_bytes(buf.raw[4:], 'little')


def attributes(fd):
    acl = lib.acl_get_fd_np(fd, 0x100)  # ACL_TYPE_EXTENDED
    if acl:
        lib.acl_free(c.c_void_p(acl))
        raise Refused()
    require(c.get_errno() == errno.ENOENT)
    length = checked(lib.flistxattr(fd, None, 0, 0))
    if not length:
        return ()
    names = c.create_string_buffer(length)
    require(checked(lib.flistxattr(fd, names, length, 0)) == length)
    key = b'com.apple.provenance'
    require(names.raw == key + b'\0')
    buf = c.create_string_buffer(128)
    n = checked(lib.fgetxattr(fd, key, buf, len(buf), 0, 0))
    return key, buf.raw[:n]


@dataclass(frozen=True)
class Metadata:
    device: int
    size: int
    mode: int
    uid: int
    gid: int
    flags: int
    mtime_ns: int
    xattrs: tuple


@dataclass(frozen=True)
class Image:
    inode: int
    change: int
    meta: Metadata
    digest: bytes


def inspect(fd):
    s = os.fstat(fd)
    require(stat.S_ISREG(s.st_mode) and s.st_nlink == 1 and s.st_size >= 512000)
    require(s.st_uid == os.getuid() and not s.st_flags and stat.S_IMODE(s.st_mode) in (0o600, 0o644))
    meta = Metadata(s.st_dev, s.st_size, s.st_mode, s.st_uid, s.st_gid, s.st_flags,
                    s.st_mtime_ns, attributes(fd))
    data = os.pread(fd, s.st_size, 0)
    require(len(data) == s.st_size and s.st_ctime_ns == os.fstat(fd).st_ctime_ns)
    return Image(s.st_ino, s.st_ctime_ns, meta, hashlib.sha256(data).digest())


@contextmanager
def opened(parent, name, flags=READ):
    fd = os.open(name, flags, dir_fd=parent)
    try:
        yield fd
    finally:
        os.close(fd)


@contextmanager
def walk(root, path):
    # Every component is a single name from the synthetic inventory.
    fd = os.dup(root)
    chain = []
    try:
        for part in path.parent.parts:
            child = os.open(part, DIRECTORY, dir_fd=fd)
            os.close(fd)
            fd = child
            s = os.fstat(fd)
            require(s.st_dev == os.fstat(root).st_dev)
            chain.append(s.st_ino)
        yield fd, chain
    finally:
        os.close(fd)


@contextmanager
def exclusive(root):
    with opened(root, '.lock', os.O_RDWR | os.O_NOFOLLOW) as fd:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield fd


def guard(root, lock):
    require(lock is not None and os.path.samestat(os.fstat(lock),
            os.stat('.lock', dir_fd=root, follow_symlinks=False)))
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)


def state(root, path):
    require(len(path.parts) > 1 and path.parts[0] in RUNS and
            Path(*path.parts[1:]) in (PUBLIC, DIST))
    with opened(root, path.parts[0], DIRECTORY) as run:
        with opened(run, 'status') as fd:
            info = os.fstat(fd)
            require(stat.S_ISREG(info.st_mode) and info.st_nlink == 1 and info.st_size < 128)
            value = os.read(fd, 128).decode().split()
            require(len(value) == 2 and value[0] in FINAL and value[1] in ('rev1', 'rev2'))
            return value, os.fstat(fd).st_ctime_ns


def scan(root, lock, path):
    guard(root, lock)
    status = state(root, path)
    with walk(root, path) as (parent, chain):
        entry = os.stat(path.name, dir_fd=parent, follow_symlinks=False)
        require(stat.S_ISREG(entry.st_mode) and entry.st_nlink == 1)
        with opened(parent, path.name) as fd:
            require(os.path.samestat(entry, os.fstat(fd)))
            return status, chain, inspect(fd)


def swap(parent, a, b):
    checked(lib.renameatx_np(parent, os.fsencode(a), parent, os.fsencode(b), 2))  # RENAME_SWAP


def verify(fd, expected):
    actual = inspect(fd)
    require(actual.meta == expected.meta and actual.digest == expected.digest)


def share(root, lock, donor, target, hook=lambda: None, fault=None):
    before = scan(root, lock, donor)
    old = scan(root, lock, target)
    expected = old[2]
    require(before[2].digest == expected.digest and before[2].inode != expected.inode)
    with walk(root, donor) as (src, _), opened(src, donor.name) as original, \
            walk(root, target) as (parent, _), opened(parent, target.name) as victim:
        if private(victim) == 0:
            return False
        tmp = '.candidate'
        if fault == 'unsupported':
            raise OSError(errno.ENOTSUP, 'injected clone failure')
        checked(lib.fclonefileat(original, parent, os.fsencode(tmp), 0))
        candidate = os.stat(tmp, dir_fd=parent, follow_symlinks=False)
        exchanged = False
        try:
            if fault == 'space':
                raise OSError(errno.ENOSPC, 'injected allocation failure')
            with opened(parent, tmp) as stage:
                require(os.path.samestat(candidate, os.fstat(stage)))
                s = os.fstat(victim)
                os.fchmod(stage, stat.S_IMODE(s.st_mode))
                os.utime(stage, ns=(s.st_atime_ns, s.st_mtime_ns))
                verify(stage, expected)
                require(os.fstat(stage).st_ino not in (expected.inode, before[2].inode))
                require(os.pread(stage, s.st_size, 0) == os.pread(victim, s.st_size, 0))
                hook()
                require(scan(root, lock, donor) == before and scan(root, lock, target) == old)
                verify(stage, expected)
                require(os.path.samestat(os.stat(tmp, dir_fd=parent, follow_symlinks=False), candidate))
                swap(parent, tmp, target.name)
                exchanged = True
                if fault == 'interrupt':
                    os._exit(73)
                if fault == 'rollback':
                    raise Refused()
                with opened(parent, target.name) as published:
                    verify(published, expected)
                    require(os.path.samestat(os.fstat(published), os.fstat(stage)))
                    require(private(published) == 0)
        except BaseException:
            # An ambiguous exchange or failed rollback must leave both names intact.
            if exchanged:
                require(os.path.samestat(os.stat(target.name, dir_fd=parent, follow_symlinks=False), candidate))
                require(os.path.samestat(os.stat(tmp, dir_fd=parent, follow_symlinks=False), os.fstat(victim)))
                swap(parent, tmp, target.name)
            if os.path.samestat(os.stat(tmp, dir_fd=parent, follow_symlinks=False), candidate):
                os.unlink(tmp, dir_fd=parent)
            raise
        require(os.path.samestat(os.stat(tmp, dir_fd=parent, follow_symlinks=False), os.fstat(victim)))
        verify(victim, expected)
        os.unlink(tmp, dir_fd=parent)
        return True


DONOR = Path('original') / PUBLIC
COPIES = [Path('copy' + str(i)) / (PUBLIC if i < 4 else DIST) for i in range(8)]
NEGATIVES = ('open', 'retry', 'claim', 'unknown', 'symlink', 'hardlink', 'fifo',
             'acl', 'xattr', 'flags', 'different', 'small', 'missing')
RUNS = {p.parts[0] for p in [DONOR] + COPIES} | set(NEGATIVES)


def create(path, data=DATA, status='accepted rev1', mode=0o644, stamp=STAMP):
    path.parent.mkdir(parents=True, exist_ok=True)
    (Path(path.parts[0]) / 'status').write_text(status)
    path.write_bytes(data)
    path.chmod(mode)
    os.utime(path, ns=(stamp, stamp))


def refused(action, errors=()):
    try:
        action()
    except Refused:
        assert not errors
        return
    except OSError as e:
        assert e.errno in errors, e
        return
    raise AssertionError('unexpected success')


def excluded(root, lock):
    controls = {name: Path(name) / PUBLIC for name in NEGATIVES}
    controls.update(report=Path('original/reports/dist/assets/map.bin'),
                    unknown_tree=Path('original/extra/public/assets/map.bin'),
                    unlisted=Path('stranger') / PUBLIC)
    for p in controls.values():
        create(p)
    for name, status in dict(open='running rev1', retry='blocked rev1 retry',
                             claim='submitted rev2 claimed', unknown='other rev2').items():
        (Path(name) / 'status').write_text(status)
    Path('missing/status').unlink()
    for name in ('symlink', 'hardlink', 'fifo'):
        controls[name].unlink()
    controls['symlink'].symlink_to(DONOR.resolve())
    sibling = controls['hardlink'].with_name('other.bin')
    sibling.write_bytes(DATA)
    os.link(sibling, controls['hardlink'])
    os.mkfifo(controls['fifo'])
    subprocess.run(['chmod', '+a', 'everyone allow read', controls['acl']], check=True)
    subprocess.run(['xattr', '-w', 'test.payload', 'skip', controls['xattr']], check=True)
    os.chflags(controls['flags'], stat.UF_HIDDEN)
    controls['small'].write_bytes(DATA[:511999])
    create(controls['different'], OTHER, status='accepted rev2', stamp=STAMP - 1000000000)
    assert controls['different'].stat().st_mtime_ns == DONOR.stat().st_mtime_ns
    for name, p in controls.items():
        start = p.lstat()
        errors = {'missing': (errno.ENOENT,)}.get(name, ())
        refused(lambda: share(root, lock, DONOR, p), errors)
        assert os.path.samestat(start, p.lstat()) and start.st_ctime_ns == p.lstat().st_ctime_ns
    assert controls['different'].read_bytes() == OTHER
    print('Excluded:', ', '.join(controls))


def child(action, code):
    pid = os.fork()
    if not pid:
        try:
            action()
        except BaseException:
            os._exit(99)
        os._exit(0)
    assert os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]) == code


def isolation(root, lock):
    p = COPIES[0]
    status = Path(p.parts[0]) / 'status'
    saved = status.read_bytes()
    start = scan(root, lock, p)[2]
    refused(lambda: share(root, None, DONOR, p))
    # A cooperating writer uses a separate open file description.
    def writer():
        os.close(lock)
        try:
            with exclusive(root):
                p.write_bytes(OTHER)
        except BlockingIOError:
            os._exit(42)

    def reclaim():
        child(writer, 42)
        status.write_text('running rev1')
    refused(lambda: share(root, lock, DONOR, p, reclaim))
    assert status.read_text() == 'running rev1'
    status.write_bytes(saved)
    assert scan(root, lock, p)[2] == start

    def edit():
        p.write_bytes(OTHER)
        os.utime(p, ns=(STAMP, STAMP))
    refused(lambda: share(root, lock, DONOR, p, edit))
    assert p.read_bytes() == OTHER and p.stat().st_ino == start.inode
    create(p, status=saved.decode(), mode=0o600)
    start = scan(root, lock, p)[2]
    outside = Path('../outside').resolve()
    outside.mkdir()
    witness = outside / p.name
    witness.write_bytes(DATA)
    saved_stat = witness.stat()
    moved = p.parent.with_name('moved')

    def redirect():
        p.parent.rename(moved)
        p.parent.symlink_to(outside)
    refused(lambda: share(root, lock, DONOR, p, redirect), (errno.ELOOP, errno.ENOTDIR))
    p.parent.unlink()
    moved.rename(p.parent)
    assert list(outside.iterdir()) == [witness] and witness.stat().st_ctime_ns == saved_stat.st_ctime_ns
    assert witness.read_bytes() == DATA and os.path.samestat(saved_stat, witness.stat())
    assert scan(root, lock, p)[2] == start
    print('Refused unlocked work, competing writer, reclaim, same-time edit and parent symlink swap')


def held_writer(root, lock):
    # The reverse order matters too. A writer already holding a file descriptor
    # must finish before any clone can replace its pathname.
    p = COPIES[1]
    before = p.stat()

    def contender():
        os.close(lock)
        try:
            with exclusive(root) as other:
                share(root, other, DONOR, p)
        except BlockingIOError:
            os._exit(42)

    with p.open('r+b') as stream:
        child(contender, 42)
        stream.write(OTHER[:1])
    assert os.path.samestat(before, p.stat()) and p.read_bytes() == OTHER
    create(p, status='accepted rev2', stamp=STAMP+1)


def failures(root, lock):
    p = COPIES[0]
    start = scan(root, lock, p)[2]
    tmp = p.with_name('.candidate')
    for fault, errors in [('unsupported', (errno.ENOTSUP,)), ('space', (errno.ENOSPC,)), ('rollback', ())]:
        refused(lambda: share(root, lock, DONOR, p, fault=fault), errors)
        now = scan(root, lock, p)[2]
        assert (now.inode, now.meta, now.digest) == (start.inode, start.meta, start.digest)
        assert not tmp.exists()

    # The supervisor retains the lock and original identity across worker exit.
    child(lambda: share(root, lock, DONOR, p, fault='interrupt'), 73)
    assert tmp.stat().st_ino == start.inode and p.stat().st_ino != start.inode
    with walk(root, p) as (parent, _), opened(parent, tmp.name) as old, opened(parent, p.name) as new:
        verify(old, start)
        verify(new, start)
        swap(parent, tmp.name, p.name)
        os.unlink(tmp.name, dir_fd=parent)
    assert p.stat().st_ino == start.inode and p.read_bytes() == DATA
    assert not list(Path('.').rglob('.candidate'))

    # Never discard a different file that has taken the staging name.
    def substitute():
        tmp.rename(tmp.with_name('displaced'))
        tmp.write_bytes(b'independent')
    refused(lambda: share(root, lock, DONOR, p, substitute))
    assert tmp.read_bytes() == b'independent' and p.stat().st_ino == start.inode
    tmp.unlink()
    tmp.with_name('displaced').unlink()
    print('Injected ENOTSUP, ENOSPC and post-swap failure. Recovered after child exit during swap cleanup')


def naive(root):
    control = Path('naive.bin')
    control.write_bytes(DATA)
    control.chmod(0o600)
    os.utime(control, ns=(STAMP, STAMP))
    with opened(root, control) as fd:
        expected = inspect(fd)
    with opened(root, str(DONOR)) as src:
        checked(lib.fclonefileat(src, root, b'plain-clone', 0))
    os.replace('plain-clone', control)
    with opened(root, control) as fd:
        naive_copy = inspect(fd)
    assert expected.digest == naive_copy.digest
    assert expected.meta.mode != naive_copy.meta.mode and expected.meta.mtime_ns != naive_copy.meta.mtime_ns
    control.unlink()
    print('Naive replacement matched bytes but failed mode and mtime:',
          oct(stat.S_IMODE(naive_copy.meta.mode)), naive_copy.meta.mtime_ns, 'wanted',
          oct(stat.S_IMODE(expected.meta.mode)), expected.meta.mtime_ns)


def allocations(root):
    sizes = []
    for path in [DONOR] + COPIES:
        with walk(root, path) as (parent, _), opened(parent, path.name) as fd:
            sizes.append(private(fd))
    return sizes


def measure(root, lock):
    paths = [DONOR] + COPIES
    old = [scan(root, lock, p)[2] for p in paths]
    stats = [p.stat() for p in COPIES]
    before = allocations(root)
    assert before == [SIZE] * 9, before
    for path in COPIES:
        assert share(root, lock, DONOR, path)
    after = allocations(root)
    assert after == [0] * 9, after
    new = [scan(root, lock, p)[2] for p in paths]
    assert new[0] == old[0] and len({f.inode for f in new}) == 9
    for p, first, final in zip(paths, old, new):
        assert first.meta == final.meta and p.read_bytes() == DATA
    for path in COPIES:
        assert not share(root, lock, DONOR, path)
    assert new == [scan(root, lock, p)[2] for p in paths]
    print('Changed birth times:', sum(s.st_birthtime != p.stat().st_birthtime for s, p in zip(stats, COPIES)),
          'changed inode change times:', sum(s.st_ctime_ns != p.stat().st_ctime_ns for s, p in zip(stats, COPIES)))
    print('Private bytes (original then eight copies):', before, '=>', after)
    print('Eight extra copies:', sum(before[1:]) - sum(after[1:]), 'private bytes avoided')
    with COPIES[0].open('r+b') as f:
        f.write(OTHER[:1])
    assert COPIES[0].read_bytes() == OTHER
    assert all(p.read_bytes() == DATA for p in [DONOR] + COPIES[1:])
    changed = allocations(root)
    assert 0 < changed[1] <= SIZE and changed[0] == sum(changed[2:]) == 0
    print('After one-byte edit:', changed, 'original and seven peers intact')


def build(phase):
    project = COPIES[0].parents[2]
    if phase == 'initial':
        (project / 'node_modules').symlink_to(HERE.parents[3] / 'node_modules')
        (project / 'src').mkdir()
        (project / 'src/main.ts').write_text('import "./main.css"')
        (project / 'src/main.css').write_text('body {color:red}')
        (project / 'index.html').write_text('__BUILD__')
        (project / 'REFERENCES.md').write_text('synthetic')
    subprocess.run(['node', HERE / 'rebuild.mjs', phase], cwd=project, check=True)


def main():
    with tempfile.TemporaryDirectory(dir='.') as temp:
        previous = Path.cwd()
        try:
            os.chdir(temp)
            Path('runs').mkdir()
            os.chdir('runs')
            Path('.lock').touch()
            create(DONOR, stamp=STAMP - 1000000000)
            for i, path in enumerate(COPIES):
                stage = ('submitted', 'accepted', 'blocked')[i % 3]
                create(path, status=stage + ' rev' + str(1 + i % 2),
                       mode=0o600 if not i else 0o644, stamp=STAMP+i)
            with opened(None, '.', DIRECTORY) as root, exclusive(root) as lock:
                naive(root)
                excluded(root, lock)
                isolation(root, lock)
                held_writer(root, lock)
                failures(root, lock)
                build('initial')
                measure(root, lock)
                build('edited')
                # Editing and reverting a second copy leaves private blocks.
                peer = COPIES[-1]
                with peer.open('r+b', buffering=0) as writer:
                    writer.write(OTHER[:1])
                    writer.seek(0)
                    writer.write(DATA[:1])
                assert peer.read_bytes() == DATA
                assert allocations(root)[-1] > 0
                assert share(root, lock, DONOR, peer)
                assert allocations(root)[-1] == 0
                assert COPIES[0].read_bytes() == OTHER
                assert all(p.read_bytes() == DATA for p in [DONOR] + COPIES[1:])
            with opened(None, '.', DIRECTORY) as root:
                def retry_writer():
                    with exclusive(root):
                        COPIES[0].write_bytes(b'writer resumed')
                child(retry_writer, 0)
                assert COPIES[0].read_bytes() == b'writer resumed'
        finally:
            os.chdir(previous)


if __name__ == '__main__':
    if len(sys.argv) != 1 or not __debug__ or sys.platform != 'darwin':
        sys.exit('Run python3 experiment.py without arguments on APFS')
    main()
