# Sharing retained assets on APFS

Eight extra copies of a 524,288-byte asset used 4,194,304 private bytes before sharing and zero afterward on Ralph. Four were in source public folders and four in nested dist folders outside the source. The original also went from 524,288 private bytes to zero because the nine files now shared its data. One payload still occupies space. This measurement excludes filesystem overhead and says nothing about how much free space a live cleanup would return.

I would leave existing runs alone until claims, retries, builds and every writer can take the same lock. The worker claim lock in `tools/world/cli.mjs` protects claim updates. It does not keep an editor from writing through an open file descriptor after its path changes. A final hash check alone leaves a window for that write.

## Reproduce

From a scratch directory on APFS, run `python3 -Bu /absolute/path/to/tools/world/findings/retained-run-asset-sharing/experiment.py` with Python 3.9 or later and the game's usual Node dependencies available in the source tree. The script accepts no arguments. It creates a temporary fixture under the current directory and removes it on exit. It uses Darwin's private-size attribute on each open file. The only HTTP requests go to the fixture's loopback game server.

## What passed

A plain clone of the original matched the bytes but gave a private file mode 0644 instead of 0600 and an mtime one second too early. The prototype stages a clone beside each target, restores the target mode and nanosecond mtime, and checks the bytes, user, group, flags, ACL absence and extended attributes before and after an atomic exchange. The nine inodes were distinct. All eight replacements changed creation and inode change times. Reads can change access time. Exclude files that depend on any of those times or on inode identity.

A second pass replaced nothing. Editing one byte allocated 16,384 private bytes in one copy. The original and seven peers still matched byte for byte. Editing and reverting a nested dist copy left private blocks that a repeat pass shared again. The game build first served the original asset. With the old compressed files still present, an incremental rebuild and a fresh view both served the edited bytes through identity, gzip and Brotli.

## Limits

Only the fixture inventory identifies eligible paths. It includes two revisions and inactive submitted, blocked and accepted runs. A different payload with the same name, size and mtime failed comparison. Open work, claims, pending retries, missing or unknown state, unlisted trees, reports, links, a FIFO and files below 512,000 bytes were excluded. The fixture admits only regular files owned by the current user with mode 0600 or 0644, no flags or ACLs and no extended attributes except identical Apple provenance data. It skips files with zero private bytes.

The lock test ran separate processes in both orders. The prototype refused to run without the lock. A reclaim, a write that restored the old mtime and a parent symlink swap during staging each stopped publication. The write survived and the sentinel outside the run tree stayed intact. A substituted staging file survived too. The test injected unsupported cloning, insufficient space and a failure after exchange. A worker exited between exchange and removal of the old file. Its supervisor still held the lock and verified both files before restoring the original inode. Recovery after losing the supervisor or power remains untested. No live run was scanned or changed.
