# build-tables-and-chairs-home — M3 offline handoff, Dec 29

**Not certified; no board actions in this recovery.** No fresh claim, eligibility or absence of another completion has been established. Do not use an old extraction as an active job. This is a recovery artifact, not a submission or an instruction to submit Blocked.

## Verified locally

- Only `03-tables-and-chairs-home-m3.patch` (SHA-256 `e190ae10207e21b66ce581b033a90d2e42299ef04232aab5cbfd4d10eb266205`) is the candidate. Nine files in the family src/tools folders and its test. `verify-final.cjs` used disposable Git directories, indexes and object stores, reading original objects as alternates. On both `94a53869df3e86d304f77aef4e9b0e9ccde73795` and `e2c2e2fdd4830ea22603c284d72d1823a2f121e4`: task alone applied with whitespace checks and exactly nine paths matching `play` byte-for-byte; eight unchanged from `../source-76Y8oj`, only the family's `check.mjs` differs. Separate compatibility patches also verified in combination (`verify-final.log`, `verify-post.log`). `01-patio-localization.patch` already present on second base, `02-windows-three.patch` separate on both. Resolve any still-needed prerequisites independently with their owners, not as part of M3. Never stack `prior.patch`, `saved-b3ba*.patch` or any prerequisites in the submission. `pack.cjs --export` is obsolete and could overwrite 03.
- Interrupted candidate `b3ba2d5a…` also verified first (`verify-original.log`); preserved with `check-interrupted.mjs`, `RECOVERY-interrupted.md` and original logs. `prior.patch` was the earlier iteration. No old evidence replaced.
- On `recovery/play` with private dependencies and separate prerequisites: `node --check` passed, 51/51 focused tests passed serially (`focused-final.log`). Historical typecheck `../type-final.log` not rerun. `qa-smoke.cjs` runs the actual capture callback against **mocks**, not a browser: C/W, one warm + 31 timed submissions, readback outside timing, sorted sample 16, hidden prompt, context errors, bad/near-flat frames and restoration even on error (`qa-smoke.log`). The prior blank check accepted a single stray pixel. Revised QA also checks render target, pose, nonzero counters, distinct C/W canvases, GL warnings and camera rotation parity. Low variance is a heuristic, not proof of a correctly rendered room. Browser errors now invalidate the run before timing as well. Same-build before/after is explicitly labelled and is **not** a feature-disabled comparison.
- To recheck artifact integrity offline from this directory on this tower: `cmd.exe /d /c 'call %USERPROFILE%\.waterloo-tools\activate.cmd && set WORLD_SLOTS=2&& node verify-final.cjs && node qa-smoke.cjs'`. Do not regenerate unless intentionally revising it.

## Evidence and open work

Read `../report-final.txt` (historical draft, not current submission text), `../rerunfocus.log`, `../newrun*`, `live1.log`, `live1/{census,legacy,baseline}.json`. Prior isolated 9–12 results include 216 tier comparisons and 10 stress cycles, 616 pieces, 112 calls and 323936 triangles; fixtures, single colour pass, no separate reflections/shadows/swaps or live rollout. Missing provider integrations, permission/checkpoint/session/clock substitutes, unpersisted cosmetic details and earlier Windows build/image workarounds remain as reported. Prior full-game run had a blank shader result behind the HUD. Retry matched census, RSH 440380006 level 1 Clear 720 dry/unblocked E Open, five legacy variants; **setup only** 315 calls, 1627628 triangles and 110 textures. Chrome 109 Windows SwiftShader stalled on the first C warm drain; esbuild-wasm stream error and ambient-light binding Illegal invocation also logged. A 540 s browser-close timer failed; orphan private Chrome was killed. **No valid C/W pixels, paired disabled-control measurements, or full-game medians.** Do not rerun `live.mjs` (historical source rewrites now stale), and no more full-city SwiftShader attempts here.

## Future only — explicit authorization and fresh board gates required

Run board commands from an updated **original** repository, not this folder or an extraction. Confirm current worker/builder instructions and the approved account, model, effort and available slot. On this tower use PowerShell functions (do not run now):

```powershell
function WorldNode([string]$line) {
  cmd.exe /d /c ('call %USERPROFILE%\.waterloo-tools\activate.cmd && set WORLD_SLOTS=2&& node ' + $line)
  if ($LASTEXITCODE -ne 0) { throw 'Stop: worker command failed' }
}
function BoardCheck { WorldNode 'tools/world/cli.mjs list' }
function Tables([string]$op) { WorldNode ('tools/world/native.mjs community build-tables-and-chairs-home ' + $op) }
BoardCheck
WorldNode 'tools/world/native.mjs community offers'
```

1. Confirm the exact ID is ready, unclaimed, not already completed/submitted/replaced, and currently offered to this eligible worker with matching target and effort. Check current board history if ambiguous; if missing, ambiguous, already finished or ineligible, **stop**. Do not force, resume or reclaim another contributor's work. Only then run `Tables 'claim'`. Require a **fresh** successful M3 claim for this exact item, approved target, new source and base; unavailable, resumed, stale or wrong response = stop. Read claim instructions, accepted dependencies, game direction, builder guide and current spec. Do not reuse `source-76Y8oj` or `play`.
2. **Before applying**, run `BoardCheck` and `Tables 'heartbeat'` from the original repo. Require active ownership, still eligible, no competing completion, same fresh extraction and unchanged base. Heartbeat every 5 min during work from a second terminal; leases expire after 15 min and have a 1 h maximum. Stop on refresh, conflict, failure or expired claim; revalidate any changed source/base and repeat tests. If work cannot continue, release only your own active fresh claim with `Tables 'release'`.
3. In the **new source** only, after verifying current files and prerequisites and that the work is not already integrated:

```powershell
$r="$HOME\.waterloo-walk\work\runs\build-tables-and-chairs-home\t3\recovery"
git apply --check "$r\03-tables-and-chairs-home-m3.patch"
if ($LASTEXITCODE -ne 0) { throw 'Stop: reconcile new base first' }
git apply "$r\03-tables-and-chairs-home-m3.patch"
if ($LASTEXITCODE -ne 0) { throw 'Stop: apply failed' }
WorldNode '--test --test-concurrency=1 tests/tables-and-chairs-home.test.mjs tests/furniture-asset-contract.test.mjs tests/furniture-runtime.test.mjs tests/furniture-interactions.test.mjs tests/home-life.test.mjs tests/west-jerome.test.mjs'
WorldNode '%USERPROFILE%\.waterloo-walk\work\runs\build-sun-shadows-m1\t3\precision-heavy.cjs cmd.exe /d /c npm run check'
```

4. **On authorized build Mac**, follow the same gates on the claim-owning machine (`node tools/world/cli.mjs list`, `node tools/world/native.mjs community offers`, then separately `node tools/world/native.mjs community build-tables-and-chairs-home claim` for a new job only; same prefix with `heartbeat` thereafter). Never open a second claim or work from a copied stale extraction. Use Node 24 and Chrome/Metal. From the fresh patched source, with `R` set to the absolute outside directory containing the recovery wrapper:

```sh
node "$R/bounded-metal.cjs" --self-test
node "$R/bounded-metal.cjs" ../fresh-coverage > ../fresh-coverage.log 2>&1
```

Use unique new output/log names. Wrapper launches the canonical `node tools/things/tables-and-chairs-home/check.mjs --case coverage --out ../fresh-coverage` in a private process group. At 540 s or Ctrl-C it stops the root, snapshots descendants including separate Chrome groups via `/bin/ps`, then SIGKILLs descendants and the private group (exit 124). Only mock PID selection was tested here, **not Mac termination**. Monitor in another terminal; abort immediately on software rendering, shader/build errors or stalls. At 550 s verify the printed PID and private descendants with `ps -axo pid,ppid,pgid,command`; confirm identity before terminating any remaining private child individually. Never kill all Chrome/Node processes. Preserve partial files; no retries without diagnosing the failure. Keep all evidence outside source.

5. Inspect every image and rerun all spec M3 checks. Confirm real Metal, clean logs, 960×540, legacy, C/W poses and content including patron, cabinets, coffee machine, dry unblocked E Open and unchanged collision. Obtain **separate genuine disabled controls** on identical conditions/build hardware with family disabled, not just the runner's before/after. This control path still needs implementation/validation. Compare pixels and counters exactly and CPU medians (31 samples after one warm, sorted 16th, ≤2 ms increase). Resolve or accurately report other limitations per current instructions. No parity claim from isolated results.
6. **Immediately before uploads and again before submission**, from the original repo run `BoardCheck` and `Tables 'heartbeat'`; verify still eligible, valid ownership/expiry, no other completion, unchanged tested source/base, and only intended files. Stop on any doubt. Only if current acceptance and submission requirements are satisfied, use freshly inspected first-check close/wide JPEGs and a new ≤4000 character report with spec, milestone, each result, HTTPS comparison, hooks and `Deviations:`. Example with actual outside paths substituted, one operation at a time:

```powershell
Tables 'demo "C:\evidence\close.jpg"'
Tables 'context "C:\evidence\wide.jpg"'
BoardCheck
Tables 'heartbeat'
# Stop and inspect both responses before proceeding. Done is final.
Tables 'submit Done < "C:\evidence\report.txt"'
```

Equivalent Mac commands use `node tools/world/native.mjs community build-tables-and-chairs-home demo /path/close.jpg`, same prefix with `context /path/wide.jpg`, recheck list and heartbeat, then separately `node tools/world/native.mjs community build-tables-and-chairs-home submit Done < /path/report.txt`. Only use `submit Blocked` instead when a confirmed broken/missing dependency qualifies under the current guide; name it. Missing equipment alone is not such a dependency. No automatic submission or reuse of earlier uploads.
