The spec checker passed ("5 milestones"). The spec is now 8,497 words (`wc -w`), and all 17 acceptance checks are still there. I only traced the code and reran data scripts, so nothing was seen in the game. No check can run until the tree framework and city inventory exist.

Corrected file: `design\specs\tree-stumps-and-removals.md`

**Serious**
- **Setup:** required features were not listed, and one missing ID stops every feature (`src/things/feature-modules/index.ts`).
- **Checks 13, 14 and 17:** they used places outside the map, which the harness rejects (`src/geo.ts`, `tools/things/capture-harness/schema.mjs`). They now have in-world versions.
- **Collision:** `Bounds` cannot remove a circle (`src/physics.ts`). The spec now follows the pattern in `src/things/world-streaming/local.ts`.
- **Cutting:** tree and stump now swap in one publication (`design/specs/tree-framework.md`).
- **Grass:** blades would have stayed in a new mound until the player moved (`src/grass.ts`).
- **Saving:** failed or protected writes give no error (`src/things/feature-modules/storage.ts`), so `work` now reports `saved`.
- **Ash art:** milestone 1 relied on ash milestone 4 (`design/specs/tree-ash-survivors-and-snags.md`). A plain mesh covers the gap.
- **Review ledger:** it is now a build-time file, which avoids a dependency loop (`design/specs/city-tree-inventory.md`).
- **Check 12:** its overlap test could not work (`src/physics.ts`).

**Medium**
- Weather comes from `src/things/surface-weather-layer/service.ts`, not the material library.
- Finishes need parents and linear colours (`src/things/material-library/catalog.ts`).
- Turf vigour is field `V`, and `subscribe` makes no first call (`src/things/seasonal-phenology/ground.ts`).
- Cars and loose bodies meet stumps at different heights (`src/driving.ts`, `src/traffic.ts`, `src/things/physics-and-ragdoll/world.ts`).
- Harness gates, offsets, timing, held loads and reloads were wrong or missing (`src/things/capture-harness/browser.mjs`).
- Two existing systems were missed (`src/things/level-of-detail/index.ts`, `src/things/performance-budget/index.ts`).
- Paint now accepts only listed way types (`plan.data.streets`). The worst case is 1,856 triangles, up from 1,408 (city records).
- Added turf ticket fields (`design/specs/lawn-grass-system.md`), pit stages (city records) and listener error rules (a design addition).

**Low**
- Wrote out the hash constants (`design/specs/fall-colour.md`) and extended the test list (`tests/`).
- Noted the old map tree beside the Peg row (map tree data), a 3 mm margin in check 3 (terrain data), and callers with no code or spec (`design/specs/`).

**NEEDS A RUNNING GAME**
- Whether leaves hide the stumps in the July views
- Whether stumps, chips, sod and paint look right, and whether paint sits on the bark
- Whether reduced detail matches full detail
- Baseline and added frame time, draws and memory
- How cars and loose bodies behave when they hit a stump
