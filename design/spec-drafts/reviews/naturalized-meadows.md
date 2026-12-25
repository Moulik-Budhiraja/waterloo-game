The spec checker passed ("Spec ready: 3 milestones") and the draft is 8,698 words. I edited only `design\specs\naturalized-meadows.md`. Everything was traced in code; no check was run in the game.

**Serious**
- A `setup` error or missing required feature stops the whole game; the draft assumed local failure (`src/things/feature-modules/index.ts`).
- The fast-travel flight uses its own scene, so meadows would never appear. Added a hook and a real trip to check 12 (`src/aerial.ts`).
- Lawn rebuilds only on cell or surface changes, so a same-frame swap needs a forced rebuild (`src/grass.ts`).
- No shared body feed exists, and drawn residents are capped at 43. Check 10 now uses 60 synthetic bodies (`src/crowd.ts`).
- The triangle total may not fit beside the city. A baseline must be measured first (`src/things/performance-budget/index.ts`).

**Medium**
- Remapping the phenology key would break `ground.test.mjs`; mapping kept (`tools/things/seasonal-phenology/readers.mjs`).
- `coverage.mjs` is not runnable, and its garden check cannot prove this item's reader works (`tools/things/wind-field/coverage.mjs`).
- Wind readers cannot be removed on stop (`src/things/wind-field/motion.ts`).
- The harness replaces timers, so timing needs a native-timer page (`src/things/capture-harness/browser.mjs`).
- Stems under terrain groups would count as roofs (`src/things/environment-state/geometry.ts`).
- Snow is only painted, never raised (`src/things/surface-weather-layer/shader.ts`).
- `generated: true` and confidence 0.4 are invalid (`tools/things/placement-data/family.schema.json`).
- Check 8 relied on water hidden by the bank; it now tests roots with `phys.wet` (map and ground data).
- QA controls and capture registration were missing; added, with the milestone delivering each (`src/main.ts`).

**Low**
- Plant seeds no longer rely on a run seed (`src/geo.ts`).
- Growth and flower shifts, and the dryness source, now match the service (`src/things/seasonal-phenology`).
- Contact sweeps run per drawn frame, not per physics step (`src/main.ts`).
- Far canopy stops with tiles at 410 m (`src/terrain.ts`).
- Nothing reads concealment today (`src/things/perception/senses.ts`).

**NEEDS A RUNNING GAME**
- Whether the poses are clear and framed as intended, including local grading.
- Baseline triangles, draws, memory and frame times at Creek wide and Pond wide, and whether the 3 ms and 5 ms limits hold.
- Exact walking distances in check 6.
- Whether the distance forms match full stems, in the city and in flight.
- Whether 40 stems per square metre hides the soil, and whether colours, parting and winter stalks look right.
- Whether the upper body stays visible in the follow camera.
