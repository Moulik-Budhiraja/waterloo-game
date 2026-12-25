The draft is corrected. The spec checker passes ("Spec ready: 4 milestones") at 9,981 words, with all 14 acceptance checks and 4 milestones kept. Everything was traced in code and data only; nothing was run or seen.

**Serious**
- Hours, access, tenancy, signage, storefront and seating owners have no code. Requiring one would stop startup, so they are now optional, with a stand-in for hours (`src/things`).
- Nothing locks shop doors by the hour, and `ExteriorDoors` never covers shops. The draft now uses `DoorWorld` (`src/things/door-handling`).
- Customers are fixed figures and would hold a shop in cleanup forever (`Room.patrons`, `Crowd.find`).
- `pin` runs no time boundaries, and one error in a clock participant stops time for everything (game clock).
- OPEN signs give no light (`src/graphics.ts`). The Lester Street row has none (`src/city-lester-front.ts`), so check 3 could not pass.
- Unloaded shops would still look lit through their window lights (`night-light-rendering`).

**Medium**
- The grille opening is 2.143 m, not 2.284 (`src/buildings.ts`). Rods, timings, heights and triangles are recomputed.
- Aunty's has 24 lamps, so 3 stay on at 0.80 (built from room source).
- Doorway lamps must keep their daylight gate (`src/atmosphere.ts`).
- Damage uses profile `metal`. There is no kick, and part condition is already saved (`damage-model`).
- Three diners block chairs, and chairs are merged into one mesh (`src/dining.ts`).
- The repair shop already controls its doors (`src/main.ts`, `src/repairs.ts`).
- Test setup now uses the harness's `when` and `seed`, sets wide views by hand and restores fixtures after reload (`capture-harness`).

**Low**
- Added missing sign files, tests and a `takeawayOpen` caller (`src/things/food-and-drink-items/live.ts`).
- Added Lazeez's existing lit OPEN sign (`src/storefront.ts`).
- Removed the unsupported 460 draw-call figure. All cost limits are now marked chosen and untimed.
- Added 7 Star Convenience as a grille candidate (map extract).
- Shortened some reference and descriptive text to fit the word limit.

I confirmed the 126 shops. The other city totals come from earlier records and need a recount from data.

**NEEDS A RUNNING GAME**
- Whether open and closed shops read clearly at poses D, T and S.
- Whether the hood, curtain and raised chairs look right.
- Ground height at D: 8.30 or 8.337.
- Baseline draw calls, frame times and update cost.
- Picture difference between full and reduced grilles.
- Whether a worker can walk the door and table routes in time.

File: `design\specs\business-open-close-states.md`
