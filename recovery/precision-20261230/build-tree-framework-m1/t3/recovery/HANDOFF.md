# Offline tree M1 recovery — incomplete, not submitted

**STOP before future apply, testing, evidence upload or submission.** First check that nobody else completed `build-tree-framework-m1` and that all prerequisites are accepted, and obtain a fresh exclusive eligible claim with the offered model/effort. Check again after refresh. Never reuse the saved lease, change another contributor's work or apply in the original checkout. Only an authorized future worker may run board commands. No board, claim-file, credential, push or original checkout change in this recovery. Commands below are future instructions, not executed board actions.

## Artifacts and basis

`build-tree-framework-m1.patch` (958950 bytes, Git full-index binary, 31 paths, 18 GLBs and six manifests). Compared to 94a53869df3e86d304f77aef4e9b0e9ccde73795 (03:16 revision, matching shared files, not a claim-file assertion). Only shared hooks src/main.ts and src/trees.ts and tree-framework folders. `saved/` preserves original task work. `patch.cjs` generated in private temporary Git storage; original Git blobs read only. First run verified original draft; later regeneration timed out partway through verification under disk pressure, so final patch was verified separately by `git apply --check --binary --whitespace=error`, apply in `verify-0RnxWo/tree` and `git diff --exit-code` vs its private staged source, and reverse check in private source (`logs/forward.log`, `logs/reverse.log`). `report.txt` is a draft only. No valid evidence photographs; do not upload substitutes.

## Diagnosis

Saved `../report.txt` reports failed build, missing dependencies, stalled render and cancelled incoming refresh, not a server response. `tools/world/cli.mjs:166` sends Blocked directly without repository publication; non-Blocked submissions require repository sync. `tools/world/access.mjs:49-53` rejects missing roster match, expired collaborator roster or >90 s clock skew with a 403. `api.mjs` separately rejects missing proof. A collaborator rejection is independent of browser or patch defects; no authenticated diagnosis attempted and no evidence here proving which happened. Have the authorized maintainer verify contributor eligibility, clock and roster before reclaiming.

Original `../baseline.log` patio writer failure reproduced in saved diagnostics. Private source currently has only the two temporary prerequisite files read from e2c2e2fd (patio input and writers), NOT in patch. To revert only those in this private source: `node ../recovery/patch.cjs restore` (guarded). Exact locked @noble/hashes + uuid copied from sibling private dependencies into t3/node_modules, never wrote through linked source/node_modules. `logs/rebundle.log`: inventory passed, restored browser-assets injection, Windows plugin filter adaptation in memory (`windows.mjs`), private bundle reusing already packed pages, NOT a release build or stock baseline. See sibling sun worker prerequisites; no competing patches. `logs/diagnose.log`: Chrome 109 initially reached ready class, but GL_INVALID_OPERATION unbound uniform buffer (Windows skipped Three adapters), never completed wait. `diagnose2.log`: corrected private bundle, Chrome 109 SwiftShader, local compatibility init from stage/compat.js, page unresponsive during startup, bounded 100s readiness timeout, no screenshots. No inference of successful rendering. Chrome orphans verified and cleaned. Use supported modern Chrome on the prescribed platform; do not run the old unbounded diagnostics. `logs/census.log`, `logs/pipeline.log` are current passing checks. `logs/focus.log` broader legacy suite timed out after focused tests. The original recovery only had `../check2.log` under lock contention. Lane 2 subsequently completed a fresh typecheck and repeat export below. Rig and canonical baseline are still outstanding. Final patch git hash-object: 0f1f02062f621ca7d8cd1236b9dda575641471fe. See report for remaining acceptance work.

## Lane 2 offline verification — 2026-12-29 EST

No patch or saved source edits. `lane2/run.cmd` probed the shared slot with zero wait before the existing `precision-heavy.cjs` wrapper and `bound.cjs` (240 s actual command limit). Activated Node 24.24.0, WORLD_SLOTS=2. Both heavy processes exited 0 without timeout:

- 18:19:28–18:19:59, Blender 5.3.1 `-b -t 1 --factory-startup --python-exit-code 1 -P tools/things/tree-framework/grow.py` from `lane2/stage/` with only a byte copy of the generator and no previous assets. `lane2/blender.log` records normal quit. Outputs retained under `lane2/stage/public/assets/things/tree-framework/`.
- 18:20:05–18:22:05, `node node_modules/typescript/bin/tsc --noEmit` (package check equivalent) from `../source-VoeJyu/` with the earlier private prerequisites still present. No diagnostics; `lane2/tsc.log` contains the probe timestamp only. Not a clean upstream or release build.

`node lane2/compare.cjs` → `lane2/digests.tsv`: patch blob unchanged, 31/31 source SHA-256 values match the prior verified patch application. Generator, 18/18 regenerated GLBs and 6/6 manifests match byte for byte across stage, verified tree, saved source and original backup. The only **backup** differences are the pre-recovery `saved/` versions of `growth.test.mjs` and `check.mjs`: diff inspection confirms added loadLevel, Bounds, digest and pose assertions plus readiness polling, GL and capture checks. Neither differs between current source and verified patch. No asset drift.

`node lane2/geometry.cjs` → `lane2/geometry.log`: all 18 regenerated rest GLBs (two parts per file) have finite positions/control attributes, valid indices, nonzero triangle areas and matching manifest triangle counts. 23,928 triangles total over all levels; L0 2,184 per spreading/upright and 5,584 per tiered. L0/L1 opposite ring points at 1.3 m give 0.22228915989398956 m; L2 has no ring. Only L0 eligible. From `lane2/stage/`, `node --test --test-concurrency=1 ../../../source-VoeJyu/src/things/tree-framework/growth.test.mjs` used regenerated files via relative reads: 8/8 passed (`lane2/growth.log`). From saved source, growth plus `tests/tree-uploads.test.mjs` passed 10/10 (`lane2/source-focus.log`). Wider six-file suite did not start on three immediate busy probes (`lane2/focus*.log`); previous broad timeout unresolved. No Chrome, visual review, live collision or board activity. Repeat checks on a fresh authorized extraction before any submission.

## Authorized future commands (cmd.exe, from original checkout only for board commands)

```
call %USERPROFILE%\.waterloo-tools\activate.cmd
set WORLD_SLOTS=2
set JOB=build-tree-framework-m1
set REC=%USERPROFILE%\.waterloo-walk\work\runs\%JOB%\t3\recovery
set LOCK=%USERPROFILE%\.waterloo-walk\work\runs\build-sun-shadows-m1\t3\precision-heavy.cjs
node tools/world/native.mjs community offers
rem STOP unless still eligible, uncompleted, exact offered model and assigned worker
node tools/world/native.mjs community %JOB% claim
rem STOP unless NEW claim confirmed. Set SOURCE to new extraction printed by claim, not old source.
node tools/world/native.mjs community %JOB% heartbeat
pushd "%SOURCE%"
git apply --check --binary "%REC%\build-tree-framework-m1.patch"
rem STOP on conflicts or already implemented code; inspect dependencies, require patio and Windows fixes if applicable
git apply --binary "%REC%\build-tree-framework-m1.patch"
node tools/world/findings/spec-tree-framework/census.mjs
node --test --test-concurrency=1 src/things/tree-framework/growth.test.mjs tests/trees.test.mjs tests/tree-uploads.test.mjs tests/hazel-trees.test.mjs tests/aerial-trees.test.mjs tests/streets-trees.test.mjs
node "%LOCK%" cmd.exe /d /c npm run check
node "%LOCK%" node "%REC%\bound.cjs" 180 blender -b -t 1 --factory-startup --python-exit-code 1 -P tools/things/tree-framework/grow.py
node --test src/things/tree-framework/growth.test.mjs
node "%LOCK%" node "%REC%\bound.cjs" 600 node tools/world/findings/spec-tree-framework/baseline.mjs "%SOURCE%\..\fresh-tree-baseline"
node "%LOCK%" node "%REC%\bound.cjs" 600 node tools/things/tree-framework/check.mjs "%SOURCE%\..\fresh-tree-views"
popd
```

Renew every five minutes from original checkout and before final checks; rerun affected checks after refresh. Use new output names each time. Compare original and rerun outputs by digest, finish missing authoring, run rig and inspect every real frame at native resolution, verify GL, neighbors, masks, contacts and underlying assets. Only after all remaining gates pass, produce reviewed JPEG copies from lossless sources of the first chase and Wide frames and rewrite report to reflect actual results. Future authorized board commands from original checkout, never as part of offline recovery:

```
node tools/world/native.mjs community %JOB% demo "%SOURCE%\..\fresh-tree-views\3784-0-close.jpg"
node tools/world/native.mjs community %JOB% context "%SOURCE%\..\fresh-tree-views\3784-0-wide.jpg"
node tools/world/native.mjs community %JOB% submit Done < "%SOURCE%\..\verified-report.txt"
```
