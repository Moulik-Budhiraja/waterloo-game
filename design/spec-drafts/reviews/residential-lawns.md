**Checker:** passed ("Spec ready: 6 milestones"). **Words:** 9,991. All 18 checks remain. I edited only `design\specs\residential-lawns.md`. No acceptance check was run.

**Serious**
- Rain comes from each save's weather seed, not the inferred dry spell. I rewrote the dry-week rules, height table and checks 3, 11 and 12 (`src/things/weather-system/index.ts`, `src/things/seasonal-phenology/thing.ts`).
- "Only shaggy lawns pass 200 mm" was false: care 45 reached 209 mm in a 150-seed Node run.
- `ground()` takes a water object, not a site (`src/things/seasonal-phenology/ground.ts`).
- A failed setup stops every feature, and undeclared optional services throw (`src/things/feature-modules/index.ts`).
- The test clock is pinned, and fixed cameras cannot move. Checks 3, 5–8, 10, 17 and 18 now use a plain page wholly or partly (`src/things/game-clock/live.ts`, `tools/things/capture-harness/schema.mjs`).
- Stripe shading was assumed but never promised. Milestone 2 now adds it (`design/specs/lawn-grass-system.md`).
- The visible mower gives no signal, so an optional callback is specified (`src/yard-life.ts`).
- The acceptance section now says which services are unbuilt.

**Medium**
- Care shares were borrowed from upkeep, and 146,852 counts occupied homes, not lawns (`design/specs/property-condition-and-wear.md`).
- The Street view had a tree about 1 m ahead, so the player moved to (866, 1033) (`public/assets/campus.json`).
- The phenology listener fires every frame (`src/things/seasonal-phenology/index.ts`).
- Shown and committed time are now separate (`src/things/game-clock/live.ts`).
- Saving needs `version`, `accepts` and `save()` (`src/things/save-state/store.ts`).
- Patch fields and `level` arguments were missing (`design/specs/lawn-grass-system.md`).
- Player cuts default to 60 mm (`design/specs/tools-and-yard-equipment.md`).

**Low**
- 162 homes appear on several classification pages; the total of 1,216 is correct.
- Added missing `yard-life.ts` references and unknown-value rejection.

**NEEDS A RUNNING GAME**
- All views: framing, and trees or props blocking them.
- Stripe reversal, edges, weed patterns and colour matching at 120 m.
- Frame time, triangles and draws, and preparation time for one lawn.
- Cost of the shared dry-stress table. One 24-hour rain total took up to 13 ms in Node, against a chosen 4 ms limit.
- Far-head count in Street; the 6,000 buffer may be too small.
- Mower model loading and the seen-loop rule.
