The spec is corrected, but nothing was run in the game. The checker passed ("Spec ready: 6 milestones") at 9,978 words. All 22 checks and 6 milestones remain. I trimmed wording and table spacing to fit the limit.

File: `design\specs\auto-repair-and-tire-shops.md`

**Serious**
- Locking a car needs a new shared hook. `operable` belongs to the damage model (`src/driving.ts`, `src/things/damage-model/world.ts`).
- Staff moves and hoists cannot move a real car yet, because parked cars return to their physics body (`src/things/physics-and-ragdoll/cars.ts`).
- The building supplies no floor, and driving rejects its footprint (`public/assets/campus.json`, `src/physics.ts`, `src/driving.ts`).
- Repairs need a bound producer, fresh part revisions and a new job ID after damage (`src/things/damage-model/model.ts`).
- Pinning the clock never advances a job (`src/things/game-clock/live.ts`).
- One setup failure stops every feature (`src/things/feature-modules/index.ts`).
- Shell, signage and tenancy have no code. They are now prerequisites for milestone 1.

**Medium**
- Customer cars would be offered for rent or theft (`src/connections.ts`).
- No last-driven car is recorded, so this item saves one (`src/driving.ts`).
- `walk.go` places the player, not the camera, and check 9's pitch was reversed (`src/main.ts`, `src/camera.ts`).
- Checks 2, 10, 11 and 16 used a point on Erb Street (`campus.json`).
- The customer ramp is now 4.25 m, not 2.00 m (terrain computed from `campus.json`).
- The side exit size could not be fitted (`src/things/exterior-door-family/fit.ts`).
- Coffee is 330 g, so the pot holds 5 cups, not 12 (`src/things/food-and-drink-items`).
- Price rows can go stale (`src/things/economy`).
- The QA gallery overlapped the campus. It is now a raised pad.

**Low**
- `finishes` is not exported (`src/stalls.ts`).
- Cash rounds to 5 cents (`src/things/economy`).
- Stand-in staff cannot be talked to (`src/people.ts`).
- I found no crouch stance (search of `src`).
- The bay 2 and 3 tool boards overlapped (the draft's own layout).
- Budgets are now labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- What is visible in each check's view, including the far-sidewalk and fetch positions.
- Whether existing parked cars overlap the court, because the parking code would not load here.
- Whether the player fits under a raised car.
- Lighting, rain and camera behaviour inside the shell.
- Whether a car can be driven out of a bay.
- Whether part registrations survive a carried car.
- Baseline frame time, draw calls and memory.
- Whether reduced detail matches full detail.
