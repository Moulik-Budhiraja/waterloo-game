The checker passed ("Spec ready: 5 milestones", 26 checks) and the spec is 9,992 words. Everything was traced in code or map data; nothing was run in the game. I edited only `design\specs\house-exterior-services.md`; `git status` refused to run (folder ownership).

**Serious**
- Several acceptance checks could not be set up as written. They are now harness cases, with reload and travel checks marked manual (`src/things/capture-harness/browser.mjs`, `tools/things/capture-harness/schema.mjs`).
- The city clock is pinned during captures, so I added an `advance` test control (`src/things/game-clock/live.ts`).
- The damage model cannot filter by cause, so the gas set is one part plus its own joint value (`src/things/damage-model/model.ts`).
- Player kicks and tools do not reach these parts today, so checks use a `hit` control (`src/connections.ts`).
- One setup failure stops the whole game; unbuilt services are now listed separately (`src/things/feature-modules/index.ts`).
- Check 26's house was outside the walkable world and was replaced (`src/geo.ts`).
- One standing point was inside a building (`public/assets/campus.json`). Check 17 put the player in a launched body's path.

**Medium**
- Corrected the action flow and aim points (`src/things/interaction-arbitration/geometry.ts`).
- Audio uses gain and radii, not dBA (`src/things/audio-system/index.ts`).
- Recomputed budgets with shadows and 12 merged draws (`src/main.ts`, `design/specs/performance-budget.md`).
- These houses have no old `door` lights (`src/atmosphere.ts`).
- Corrected streaming page sizes (`src/things/world-streaming/index.ts`).
- Added the missed `exterior-door-family`, three tests and five audit scripts.

**Low**
- Field of view is 56°, not 55° (`src/camera.ts`).
- The old lamp is one lamp made of two boxes (`src/city-homes.ts`).
- Corrected material family names (`src/things/material-library/catalog.ts`).
- `loadLevel` is imported directly (`src/things/asset-pipeline/thing.ts`).
- Corrected the renter dish factor to 0.825 (placement script).

**NEEDS A RUNNING GAME**
- Whether trees, fences, slopes or parked objects block the camera poses.
- Whether the tap and gas valve are visible and reachable from the player camera.
- Live ground height at pads, window wells and downspouts.
- Frame time, memory, actual draw calls and buffer rebuild cost.
- Whether the reduced-detail models look identical to full detail.
- Sound balance against the street.
- How the launched body and a released condenser move.
