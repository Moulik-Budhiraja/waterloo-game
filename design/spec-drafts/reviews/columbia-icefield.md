The checker passes ("Spec ready: 8 milestones"). `design\specs\columbia-icefield.md` is 9,994 words. All 27 checks and 8 milestones remain. I shortened prose to fit.

**Serious**
- Talking to the clerk was impossible from pose D: 2.70 m away, limit 2.4 m. The pose moved, and requests now use choice buttons (`src/connections.ts`).
- The clerk could not reach the rack in 1.2 s. Times are now 2.5, 5.0 and 5.3 s, and the item goes on the desk (`src/connections.ts`).
- The theft check had no workable witness positions, and theft code covers only food (`src/things/perception/senses.ts`).
- Gates, curtain and roller door need a new moving-collider part (`src/things/door-handling/collision.ts`).
- One feature cannot fail in setup, or restart, alone (`src/things/feature-modules/index.ts`).
- `encounters.unavailable` is already in use (`src/things/damage-model/population.ts`).

**Medium**
- Row B is too narrow to walk along, so check 5 now sits beside the aisle (`src/things/player-controller/controller.ts`).
- The bay left the building outline (`public/assets/campus.json`).
- Neither clock is visible from pose A, and the banners face away from both draft views (`src/rink.ts`).
- Eight fixed patrons need hiding on closed days, not two (`src/icefield.ts`).
- Fixtures already exist (`src/things/events-calendar/varsity.ts`).
- Five menu items are missing (`src/things/food-and-drink-items/catalogue.ts`).
- Corrected room-plate, detail and repair calls (`index.ts` in `room-plates` and `level-of-detail`; `damage-model/model.ts`).
- Capture cases and a running clock must be supplied (`tools/things/capture-harness/schema.mjs`).

**Low**
- Floor is 17.005 m, not 16.98 (`src/room.ts`).
- Risers are 0.150 m, not 0.157 (arithmetic: 1.05 / 7).
- Four washroom numbers are known (`tools/things/campus-room-registry/owners.mjs`).

In Node, the three existing test files in check 4 pass on today's code (10 of 10). `three` is not installed in the repo, so I supplied it from a temporary folder. No acceptance check was run in the game.

**NEEDS A RUNNING GAME**
- Whether every pose and camera view is clear and readable, especially new poses D and R and the clock view.
- Frame time, draw calls and memory, including the mirrors' second render.
- Ball rebound and sliding against the curtain.
- The clerk's walk and hand timing.
- The theft witness result in live perception.
- How dimmed arena lighting looks.
- Whether reduced detail matches full detail.
