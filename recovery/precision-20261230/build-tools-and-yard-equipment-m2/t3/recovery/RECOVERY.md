# Offline recovery — build-tools-and-yard-equipment-m2 (lane 2)

**Read FUTURE.md first** for the manual completion, claim, testing, upload and submission gates. No board state checked. `tools-and-yard-equipment-m2-lane2.patch` supersedes the original, which is preserved, not cumulative. `verify-lane2.log` confirms 12 files, 67,621 bytes, cached diff check and private-index byte matches on both revisions below. `package-lane2.cjs` refuses overwrite. `recheck.log` verifies the original against the pre-fix source.

Dec 29 EST: fresh `npm run check` found TS2345 in custody.ts:47 (not Shape.size); use `some` for the path union. Real stock audit then found Work's non-text `notify` and `record` callbacks; renamed to `onWorkEvent` and `commitCells` without touching audit or shared files. Final `check-lane2.log` passes. `tests-lane2.log` passes 54/54. `build-lane2.log` and `build-retry.log` show localization passed, but stock build **not completed**: 285/295 s watchdogs killed the command trees during public asset staging. Partial stage directories moved out of source to recovery/temp, not usable builds. Both additional in-memory bundle diagnostics timed out with no result (bundle-lane2.log and bundle-retry.log; watchdog includes lock wait). Probe evidence is historical, no fresh probe run. No real yard control or certified photos.

`case3-lane2.log` and `cases456-lane2.log` show all isolated Chrome 109 fixture timelines passed with explicit browser cleanup. Same-named folders contain traces and 27 selected C/W/detail PNGs from actual GLBs but synthetic scene/lights. Sample inspection: taken-C hides the action behind the actor, withdraw-detail shows open hands around the tub, hammer-contact-detail shows a visible gap to the board despite a result. Do not infer physical tool contact from the timeline tests. See report.txt for outstanding implementation work. These are diagnostics only.

## Historical lane 1 notes — superseded by above

**Not ready for submission. Before ANY future apply, test, upload or submit, check that nobody else has finished this milestone and obtain a fresh eligible claim for build-tools-and-yard-equipment-m2.** Stop if it is completed, unavailable, or the fresh claim lapses. This saved extraction gives no authority. No board request, upload or submit here.

`tools-and-yard-equipment-m2.patch` is task-only, 12 files including the 16,008-byte Blender work-fixture.glb. `verify.log`: binary full-index, cached diff --check, private-index check/apply and byte comparison against saved-source base 2d508b46ab4987d062e5d5049b6336f553dd69ae and later local object e2c2e2fdd4830ea22603c284d72d1823a2f121e4. `package.cjs` uses only a private index/objects and read-only alternate. No shared code/dependency patch included. Tests ran in the matching saved source. `blender-saved.log` records the completed export; tests parse its actual GLB. `probe.log` and `tests.log` are the current proof; the latter includes measured contact errors, counts and timing for all four timelines. No real yard baseline or certified demo/context yet. Do NOT use pre-recovery diagnostic images: stand-ins, occlusion and old hand poses. See report.txt.

Machine limitations: Chrome109 geometry-only `tune1.log` was an intermediate attempt before the final hammer/snow/transfer changes, not acceptance. Its 540 s JS timer did not guarantee process cleanup: the browser hung, the outer 3200 s timeout fired, and I identified and stopped the two orphaned Chrome children of this private profile. `fixture.cjs` now uses an explicit browser process-tree cleanup and `bound.cjs` adds an independent command-tree watchdog. `fixture.log` and `capture-final.log` show the two attempts after that change timed out waiting for the shared heavy lock, before starting a browser. No final images obtained. The lock also prevented rerunning typecheck/standard build in the remaining window. Pre-recovery check.log failed on unguarded Shape.size; now narrowed to a single authored box with explicit typed array return, not yet compiler-verified. Do not treat pre-recovery captures or these queue timeouts as successful results.

## After authorization only, from fresh claimed source (PowerShell)

```powershell
$r="$HOME\.waterloo-walk\work\runs\build-tools-and-yard-equipment-m2\t3\recovery"
$p="$r\tools-and-yard-equipment-m2-lane2.patch"
$sha=[Security.Cryptography.SHA256]::Create()
try {$digest=[BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($p))).Replace('-','').ToLowerInvariant()} finally {$sha.Dispose()}
if ($digest -ne '2f1f22b1c31d5a11e5c2d931fc1e97f58a84e9bb6094fd837ba943d0e6e3b917') {throw 'patch changed'}
git apply --check $p; if ($LASTEXITCODE) {throw 'reconcile fresh base first'}
git apply $p; if ($LASTEXITCODE) {throw 'patch failed'}
$env:TEMP=$env:TMP="$r\temp"
$env:npm_config_cache="$r\temp\npm"
$env:BLENDER_USER_RESOURCES="$r\temp\blender"
$env:CHROME_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe'
function ww([string]$command) {
  cmd.exe /d /c ('call %USERPROFILE%\.waterloo-tools\activate.cmd && set WORLD_SLOTS=2&& '+$command)
  if ($LASTEXITCODE) {throw $command}
}
function heavy([string]$command) { ww "node $r\available.cjs"; ww "node $r\bound.cjs 285 $command" }
heavy 'cmd.exe /d /c blender --background --factory-startup --python-exit-code 1 --python tools/things/tools-and-yard-equipment/work-fixture.py'
ww 'node tools/world/findings/spec-tools-and-yard-equipment/probe.mjs'
ww 'node --test tools/things/tools-and-yard-equipment/catalogue.test.mjs tools/things/tools-and-yard-equipment/work.test.mjs'
heavy 'cmd.exe /d /c npm run check'
heavy 'cmd.exe /d /c npm run build'
# For acceptance on Ralph see FUTURE.md — not Windows.
```

Windows: use a 285 s watchdog including lock wait, e.g. `heavy "node $r\fixture.cjs isolated 3 5"` with `$env:VIEWS='C,W,detail'`. This helper runs the same activation/lock and stops only its own command tree. `fixture.cjs` uses local Chrome 109 compatibility polyfills and an isolated Three renderer, not the standard build or yard; no server, synthetic lights, actual GLBs. The saved source predates the sibling Windows Three adapters: no `tools/three-disposals.mjs` or `resourceIds` there. On a later Windows base check those hooks and localization separately (sibling sun-shadows-m1 RECOVERY.md); do not include those patches here. Original audit error was the local geometry helper named `show`, now `propAt` (no text writer). Never skip audit. Use Metal on Ralph for acceptance with a fresh output path per case. Inspect all real C/W and detail, replay controls and close remaining gaps before considering a fresh demo/context or submission. No automatic submission commands.
