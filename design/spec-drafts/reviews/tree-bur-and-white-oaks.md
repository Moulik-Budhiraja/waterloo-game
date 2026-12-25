I've corrected the oak spec, and the checker passes ("Spec ready: 4 milestones"). It is 9,599 words and keeps all 12 checks. Everything was traced in code; nothing was run or seen.

File: `design\specs\tree-bur-and-white-oaks.md`

**Serious**
- **Falling leaves:** retained sprays fell and later returned dead, so check 9 could not pass. The attached and dead counts now only move one way (own arithmetic).
- **Acorns:** `seeds[0]` is 0 on juvenile trees, which read as a full crop. Acorns now depend on `seedAvailable` (`seasonal-phenology/curves.ts`).
- **Restarts, checks 3 and 9:** a restart loses the clock, weather and phenology pins and the capture adapters. Both checks now restore them, and check 9 expects the `AbortError` (`feature-modules/index.ts`, `capture-harness/thing.ts`).

**Medium**
- **Models:** variants share one set of bounds, so there are now four models (`asset-pipeline/index.ts`).
- **Textures:** `loadLevel` cannot read compressed textures and no ASTC path exists. The textures now load separately (`material-library/resources.ts`).
- **Load limit:** the 15 seconds delays the whole game and never fires in the harness (`capture-harness/browser.mjs`).
- **Listener errors:** phenology discards them, so the oak code must report its own.
- **Harness setup:** `quad` inputs walk the player, the runner takes no script calls, and the oak fixture runs before the framework's (`run.mjs`, `capture-harness/thing.ts`).
- **Check 5:** trees 3.72 to 5.36 m apart overlap at 41 cm, so limbs are now judged one tree at a time (`campus.json`).
- **`retain` hook:** its conflict with the fall-colour wording is now stated (`fall-colour.md`).

**Low**
- Finish disposers are now in the cleanup list (`material-library/index.ts`).
- Clock pins are in epoch milliseconds (`game-clock/live.ts`).
- Check 9's daily steps are at noon, and native timers are saved before `prime`.
- Seven related items are marked as having no spec.

The growth table, sample hash draws, triangle totals and the two trunk conflicts recomputed correctly. I did not query the city tree services again, so their counts and IDs are the draft's.

**NEEDS A RUNNING GAME**

All of these also need the unbuilt tree framework, inventory and oak item.
- Whether the Creek, Under and Young views are clear and look right.
- Crown sky share, bark and leaf appearance, and winter leaf placement.
- Real load times against the 15 second limit.
- Mesh size, frame time and draw counts.
- Whether reduced detail matches full detail, including in flight.
