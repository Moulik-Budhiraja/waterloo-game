# Lane 2 — future operator only, build-tools-and-yard-equipment-m2

No board state checked offline. This is NOT a claim, proof of availability, or permission to submit. Do not upload any existing evidence. Only when authorized online, use the up-to-date project instructions and eligible community offer. These are separate manual gates, not a batch script. In PowerShell in the original checkout:

```powershell
cd "$HOME\waterloo-game"
function ww([string]$command) {
  cmd.exe /d /c ('call %USERPROFILE%\.waterloo-tools\activate.cmd && set WORLD_SLOTS=2&& '+$command)
  if ($LASTEXITCODE) {throw $command}
}
$id='build-tools-and-yard-equipment-m2'
$task="node tools/world/native.mjs community $id"
ww 'node tools/world/cli.mjs list'
```

Find the exact ID, check stage and ready. Stop if missing, done/accepted, already assigned, unavailable, or uncertain. If authorized as maintainer, `ww "node tools/world/cli.mjs inspect $id"` can clarify. Confirm a matching offer with `ww 'node tools/world/native.mjs community offers'`; respect the returned provider, model, effort and two-worker cap. Only then `ww "$task claim"`. Stop if unavailable, stale, resumed old source, or the ID/eligibility differs. Use only the fresh claim's printed source, never this extraction. Read its brief, design/direction.md, design/guides/builder.md, design/specs/tools-and-yard-equipment.md and accepted prerequisites. Keep the lease live from the original checkout with `ww "$task heartbeat"` as directed. Stop immediately on lease loss or conflicting completion.

In the **new source** only: follow RECOVERY.md's lane 2 hash check, apply check, apply and tests. On Windows its heavy function checks availability then uses the shared lock and 285 s tree watchdog; defer if busy, no nested lock. Run Blender, probe, focused tests, npm run check and npm run build as listed there. Resolve gaps in report.txt. For acceptance use Ralph/Metal per spec, not Windows Chrome; run `node tools/things/tools-and-yard-equipment/check.mjs --case N --out ../fresh-yard-N` separately for N=3,4,5,6 replacing both Ns and using unused external paths. Verify each real yard control, timed C/W/detail and trace, ordinary controls, interrupted work, durable reload, effects and all other spec requirements; compare against HTTPS references. Retest after changes. No submission on partial evidence.

Only after passing, prepare fresh case 3 close and wide JPEGs and a new UTF-8 report (<=4000 characters, spec path and milestone, each check/result, HTTPS comparison, hooks, Deviations:). Do NOT use the partial report.txt. From the original checkout, after rechecking claim and evidence, with these example no-space paths replaced by the actual verified files, run individually:

```powershell
ww "$task heartbeat"
ww "$task demo C:\evidence\case3-close.jpg"
ww "$task context C:\evidence\case3-wide.jpg"
# Only if both uploads confirmed and authorized to finalize this irreversible wishlist milestone:
ww "$task submit Done < C:\evidence\final-report.txt"
```

Confirm server result, never retry blindly. Done is final, not In review. Follow the current guide for a genuine missing/broken dependency only; unfinished implementation or missing device evidence is not that.
