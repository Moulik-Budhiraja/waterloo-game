The checker passes ("Spec ready: 11 milestones"). `wc -w` gives 9,999 words, and all 39 checks and 11 milestones remain. I edited only `design\specs\fairway-road-power-centre.md`. I traced everything in code and ran nothing in the game.

**Serious**
- **Clinics:** they never counted as open; they now use posted hours (`src/things/landmark-register`).
- **Unclaimed food:** once issued, only its holder could move it. It is now created at handover (`src/things/food-and-drink-items/{index,journal}.ts`).
- **Doors:** they ignore this item's people, carts and cars unless `occupants` is passed (`src/things/exterior-door-family`).
- **People:** `resident-model` does not draw them; the draft now uses `Person` (`src/people.ts`, `src/main.ts`).
- **Stucco and stone:** the library cannot add them (`src/things/material-library/index.ts`).
- **Canopy shelter:** the assumed hook does not exist, and the roof map reaches only 48 m (`src/things/environment-state/geometry.ts`, `src/shelter.ts`).
- **Capture harness:** it cannot open the inspection page or accept poses there. Milestone 1 now adds both (`tools/things/capture-harness/{run,schema}.mjs`).
- **Clock:** `now()` ignores pins, and skips only go forward (`src/things/game-clock/live.ts`).

**Medium**
- **Cameras:** checks 3, 14, 28 and 32 missed or faced away from their subjects (the spec's own outlines).
- **Farm Boy:** its wall fits only one sliding door (`src/things/exterior-door-family`).
- **Sales:** refusal names and till setup were wrong (`src/things/economy/{thing,ledger}.ts`).
- **Osmow's:** its hours were split at midnight (`tools/things/landmark-register/city.json`).
- **Navigation:** it needs loaded map pages (`src/things/navigation/index.ts`).
- **Detail levels:** they use `proof(view, part)` (`src/things/level-of-detail/index.ts`).
- **Store changes:** they need the next revision (`design/specs/big-box-stores.md`).
- **Check 38:** it required devices that builds lack (`design/guides/curator.md`).

**Low**
- **World boundary and distance:** now 1,300 m and 9.6 km (`src/geo.ts`).
- **Cineplex:** its outline was missing (OpenStreetMap way 458503468).
- **Storeys:** the register and Kitchener's data disagree for Canadian Tire and 419 (`city.json`).
- **Smaller fixes:** wear names, repair phases, `registerCost` timing, outline rounding and the age rule.

**NEEDS A RUNNING GAME**

All of these need the strip or inspection page built first.
- Whether anything blocks the camera views, and how the fronts compare with the photographs.
- The timed walk and door timing in check 7.
- Rain, snow and dry ground under canopies.
- Pixel comparison of detail levels.
- Frame time, memory, triangles and draws.
- Interior loading, release and retry timing.
- Live queues, once the road, driver and parking features exist.
