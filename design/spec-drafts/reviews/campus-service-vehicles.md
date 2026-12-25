Checker passed (`node tools/world/spec.mjs`: "Spec ready: 8 milestones"). The spec is now 9,978 words, trimmed from about 11,700 after corrections, with all 29 checks, 8 milestones and hooks kept. I changed only `design/specs/campus-service-vehicles.md`. All checking was in code and Node.

**Serious**
- `spawn` shifts `traffic.rng` for every later car; guided drivers without a turn are deleted at lane end; `clear` ignores people (`src/traffic.ts`).
- `before` returns metres, not a speed (`src/things/navigation/index.ts`).
- Walkers never notice vehicles, so stepping aside is new work (`src/crowd.ts`, `src/paths.ts`, `src/boarding.ts`).
- Unit walls are wiped every frame (`src/transit.ts`).
- A setup throw stops every feature; there is no partial failure (`src/things/feature-modules/index.ts`).
- Even parking spacing overlapped by up to 1.4 m, and four lawns held trees, walls or paths. Both have new positions (`public/assets/campus.json`, collision data).
- Players can already pull drivers from slow cars (`src/cabins.ts`).

**Medium**
- `offscreen-city-simulation` already has `registerOperator`, with seven unit kinds (`src/things/offscreen-city-simulation/types.ts`).
- Only one owner may write snow depth (`src/things/surface-weather-layer/service.ts`).
- The registry answers for loaded areas only (`src/things/campus-building-registry/index.ts`).
- `holidays` lacks some closed days (`src/things/game-clock/calendar.ts`).
- The pipeline takes exactly three levels (`src/things/asset-pipeline/index.ts`).
- `walk.update(0,true)` skips features, so check setup was rewritten (`src/main.ts`).
- Check 3 used bodies milestone 1 doesn't build; it now uses plain boxes.
- The lab lacked calls check 12 needs; I added them to the spec.

**Low**
- Shuttle, route, snow and mowing lengths and times recalculated (`campus.json`).
- "Car theft" is already recorded, with 48 points (`src/city-state.ts`).
- Patrol lap range corrected (arithmetic).

**NEEDS A RUNNING GAME**
- Frame time, draw calls, memory and level-switch pictures
- Camera views against tree crowns; how liveries look
- Whether walkers step aside naturally, and carts in dense crowds
- Smoothness of hand-overs between Ring Road and paths
- Shuttle and patrol timing in full traffic
- Cart handling and tipping, and sounds
