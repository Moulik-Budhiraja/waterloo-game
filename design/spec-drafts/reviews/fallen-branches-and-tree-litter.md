The spec checker passes ("Spec ready: 6 milestones"). `wc -w` counts 9,987 words; part of that cut is just spaces removed around table pipes. Everything was traced in code and map data; no check was run.

**Spec:** `design\specs\fallen-branches-and-tree-litter.md`

**Serious**
- Branches could never fall: steady wind peaks at 13.75 m/s. Storms now use gust peak (`src/things/wind-field`).
- Seven kinds read wrong or missing season dates (`src/things/seasonal-phenology/catalogue.ts`).
- Pickup used a missing `Pickup.register`, and hands refuse items over 1,200 mm (`src/things/inventory-and-ownership/index.ts`, `graph.ts`).
- A `setup` error stops every feature and the map (`src/things/feature-modules/index.ts`).
- Placement used `Physics.blocked`, which includes parked cars and doors (`src/physics.ts`).
- Check setup could not control date or fixtures (`src/things/capture-harness/thing.ts`, `src/things/game-clock/live.ts`).

**Medium**
- 16,190 trees are drawn, not 16,206; dependent totals recomputed (`src/trees.ts`, `src/edge-stones.ts`).
- Null ground can mean a rejected point, not only a pending tile (`src/things/ground-surfaces/index.ts`).
- Snow depth history starts at load, so check 7 sets it (`src/things/surface-weather-layer/winter.ts`).
- Unreadable saves are protected, not replaced (`src/things/save-state/store.ts`).
- The walks in checks 17 and 20 hit trees (`public/assets/campus.json`).
- Storm triangle and graphics-time limits exceed a new item's starting share, so the builder must measure first (`design/specs/performance-budget.md`).

**Low**
- Pickup priority and ranking (`src/things/interaction-arbitration/index.ts`).
- Ginkgo has `takeFruit`, not `claimGround` (`design/specs/tree-ginkgo.md`).
- Resting height now follows the grass fade (`src/grass.ts`).
- The weather menu cannot make a storm (`src/weather.ts`).

**NEEDS A RUNNING GAME**
- Whether each named camera pose shows its subject clearly.
- Whether 30 mm up in the grass looks like resting, not floating.
- Pixel differences between detail levels, and flicker in the slow pan.
- Whether the spinning-key blur reads correctly at 60 frames a second.
- Sound levels against the game's footsteps.
- Real frame time, triangles and draw calls at Dense, for the new budget ledger version.
- Weather look-back time per slice on Ralph (about 1.2 ms in node here).
- Whether props or slopes obstruct the walks in checks 17 and 20.
- How a held branch looks in the right hand.
