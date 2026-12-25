The checker passes on `design\specs\snowmaking.md`: 9,992 words, 7 milestones, 30 checks. Everything was traced in code or computed in Node. Nothing was run in the game.

**Serious** (code paths are under `src/things/`)
- Loose bodies would have ignored the snow: nothing calls `groundRegion`, and `liveWorld` reads and caches terrain itself (`physics-and-ragdoll/world.ts`).
- "Guarded lookup" of optional services is impossible, and features cannot be stopped singly (`feature-modules/index.ts`). Checks 18 and 24 now use new QA calls.
- Check 26 used a meter that records only in harness sessions (`performance-budget/thing.ts`). It now times `update` directly.
- 200 replay hours per frame would take about 20 ms against a 4 ms limit (timed in Node here). Replay now stops at 3 ms per frame.
- No witnesses or staff react to tampering; gossip carries only the station shove (`reputation-and-gossip`).
- Check 8 expected `gunStop` before the spec's own stop sequence could send it.
- Checks 28–29: the player cannot reach Chicopee (`src/geo.ts`), and the distance rule would have hidden the hill.

**Medium**
- `src/grass.ts` would stand grass on the snow. About 15 other callers of the ground height were missing.
- 2,000 J is a car at about 10 km/h, not 6 (`physics-and-ragdoll/impulses.ts`).
- Precipitation source and pure `curve` named (`temperature-and-comfort/air.ts`, `curve.ts`). Dates shift 0 to 2 days.
- Audio gain and far fade (`audio-system`), E-key offer values (`interaction-arbitration/live.ts`), save status (`weather-system/thing.ts`) and the fog hook (`fog-and-mist` spec) corrected.
- Gun 2's hydrant stood on view G's camera line, so hydrants moved 3 m uphill.
- Piles on cross slopes above 0.25 are too steep to climb from the side.

**Low**
- Test paths corrected; `npm test` does not run them.
- Bank heights and the playing fields' description corrected.
- Three broken line breaks fixed.
- References and prose trimmed to fit the limit.

**NEEDS A RUNNING GAME**
- Whether the views, plume, snow edges and reduced detail look right.
- Replay and `update` times on Ralph, including the cost of rebuilding raised-ground triangles.
- Whether the player, cars and loose bodies rise smoothly with a growing pile.
- How the gun sounds in the mix, especially beyond 384 m.
- Whether the panel and lever prompts are easy to reach.
- Actual draw calls and texture memory.

Machine timings also still need someone to count video footage.
