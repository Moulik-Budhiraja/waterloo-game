`design\specs\home-utilities-and-hvac.md` is corrected. The checker passes ("Spec ready: 7 milestones"), and `wc -w` gives 9,990 words. All 26 checks remain. Everything was traced in code only, never run.

**Serious**
- Timers assumed a moving clock, but setting a time pins it. Added an equipment clock (`src/things/game-clock/live.ts`, `src/weather.ts`).
- Unbuilt services were treated as real. They now have fallbacks (no code in `src/things`).
- Punches cannot reach equipment. Checks use a QA strike (`src/connections.ts`).
- Nothing says who is home, and gossip cannot carry tampering (`src/things/resident-model`).
- One `setup` error stops every feature and the map, and one failed save guard drops the whole record (`src/things/feature-modules/index.ts`, `storage.ts`).
- Counts included repeated rows: 2,841 rows are 2,392 buildings (`public/assets/things/building-classification/placements/footprints`).

**Medium**
- Action outcomes, prompt labels and cancelling did not match the arbiter (`src/things/interaction-arbitration/index.ts`).
- Rain and outdoor temperature used the wrong calls (`src/things/weather-system/index.ts`, `src/things/temperature-and-comfort/curve.ts`).
- Check setups, waits, cameras and "Reload" did not match the harness or host (`src/things/capture-harness/browser.mjs`, `tools/things/capture-harness/schema.mjs`).
- The mid-flood reload check came before saving existed. It moved to Milestone 6 (the spec's milestones).
- Furnace retries, the water film and basement gas contradicted the spec's own rules or checks (recomputed).

**Low**
- Hot water ends at 39.8 minutes, not 39.7 (recomputed).
- The phone limit was below the item's own worst case. It is now 24,000 triangles (the spec's budgets).
- Budgets are labelled chosen and not measured (no baseline exists).
- Cast iron uses the `steel` profile (`src/things/damage-model/parts.ts`).

**NEEDS A RUNNING GAME**
- Ground height and views at the test room site, world (20, 232).
- Whether the harness accepts the raised room and lifted player.
- Which window on house `campus-222365344` can hold a unit, and what both street poses show.
- Whether detail switches are invisible.
- Baseline and added frame time, draw calls and triangles.
- The largest number of window units visible in July.
- Sound levels, tuned by ear.
