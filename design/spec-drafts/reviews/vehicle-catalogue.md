`design\specs\vehicle-catalogue.md` is corrected. The checker passed with 4 milestones, and the spec is 8,354 words. All 19 checks remain. Nothing was run in the game.

**Serious**
- A bad table would stop the whole game, not only this item. Setup now catches the error (`src/things/feature-modules/index.ts`, `src/main.ts`).
- `vehicle-handling-physics` must list the catalogue in `requires` (`src/things/feature-modules/index.ts`).
- Pose W showed no parked cars and aimed underground. The new camera has 126 in range (`src/site.ts`, `tests/world.mjs`).
- The visiting-car check couldn't reach private quest state, so I specified a QA function and save conversion (`src/fleet-world.ts`).
- `walk.vehicles` needs a `src/main.ts` change.
- Entering a car needs a $12 key or a theft first. Nothing delivered the model names either (`src/connections.ts`).
- The quest check couldn't be paid for from $45. It now sets $25,000, and later steps run in Node (`src/things/economy/city.ts`, `src/fleet.ts`).
- A taken traffic car would have kept the wrong mass (`src/things/physics-and-ragdoll/cars.ts`).
- The real-name search could never pass: 20 of 147 names already occur in `src`, such as the Escape key.

**Medium**
- Traffic cars need their numeric `id` checked first (`tests/free-roam.test.mjs`).
- The launch check needs its hook set before entry and covers only the solver-free fixture (`tests/free-roam.test.mjs`).
- Harness date, seed and 56° camera were missing (`src/things/capture-harness/browser.mjs`).
- Price rows and the quote lacked required fields (`src/things/economy/prices.ts`).
- Parked cars come from `ctx.city.motors.map` (`src/things/feature-modules/index.ts`).
- `generationEstimate` must stay, or 45 groups become 39 (`tests/fleet.test.mjs`).
- The 120 ms limit is now labelled as chosen, for Node only.

**Low**
- Recomputed Apex, Evarra and Falco accelerations, 72 Hz launch times and the top torque scale (2.32), using the draft's table.
- Listings 14, 29 and 41 have a different body from their row (`src/fleet-market.ts`).
- Corrected the handling test's line numbers (`tests/free-roam.test.mjs`).
- Old history lines keep "Civic" (`src/city-state.ts`).

**NEEDS A RUNNING GAME**
- Whether trees hide the car park at the new pose W.
- Equal images, calls and triangles at poses A and W.
- Launch times and handling through the solver with the new masses.
- Falco stability at 91.7 m/s.
- The three visiting cars' appearance on the stall.
- Browser frame times while driving.
- The key dialog and quest prompts, played through in order.
