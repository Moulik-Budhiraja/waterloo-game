I corrected `design\specs\cedar-hedges.md`. The checker passed ("Spec ready: 7 milestones") at 7,944 words. Everything was traced in code; nothing was run in the game.

**Serious**
- The draft let missing services fail alone, but any setup error stops every feature and the map (`src/things/feature-modules/index.ts`).
- Old hedge boxes are streamed, and spans carry no record ID. The filter now covers both drawing paths (`src/things/world-streaming/local.ts`, `src/site.ts`).
- Per-station colliders would have closed gaps, because line colliders have round ends (`src/physics.ts`).
- Perception blocks sight through any hedge, however thin. Milestone 2 now adds a foliage mark (`src/things/perception/scene.ts`).
- The 14-day snow replay was too short, since 12 mm takes 25 days to evaporate. Past gusts are also unavailable, so it now uses mean wind (`src/things/weather-system/index.ts`).
- Trees, planting survey, lots, snow, upkeep, yard tools and hiding spots are now marked as specs without code.

**Medium**
- Station count is now `floor(L/0.90)`, and rows under 0.90 m wide are withheld (`design/specs/vegetation-placement-rules.md`).
- The seasonal service has no bronze value, so this item owns that curve (`src/things/seasonal-phenology/curves.ts`).
- Mixed detail levels in one batch return to full detail. The regrouped plan is 467,856 triangles (`src/things/level-of-detail/index.ts`).
- The damage model has no plant type (`src/things/damage-model/parts.ts`).
- A nearby 11.93 m tree could block both camera views, so I moved them and recomputed the pixels (`public/assets/campus.json`, `src/canopy.ts`).
- Checks now use harness dates and name the controls each milestone must build (`tools/things/capture-harness/schema.mjs`, `tools/things/performance-budget/cases.mjs`).
- Loppers cannot cut upright stems, which start at 46.4 mm (`design/specs/tools-and-yard-equipment.md`).

**Low**
- Corrected the hedge reader and test lists (`tools/surfaces.mjs`, `tests/terminal.test.mjs`).
- Two drop values are 0.004 m, not 0.005 (recalculated).
- Added save format, error and listener rules (`src/things/feature-modules/index.ts`).

**NEEDS A RUNNING GAME**
- Whether tree crowns or roof edges hide the hedge in the new views.
- Whether the five hedge states and the detail switches look right.
- Frame time, draws and memory on Ralph.
- The cost of replaying a full winter.
- How the player slides along the core and through a 0.90 m gap.
- Whether residents reroute smoothly when a hedge or gap changes.
