The checker passed: "Spec ready: 7 milestones". The spec is 9,976 words and keeps all 22 checks. I traced everything in code and ran nothing in the game. To stay under the limit I also shortened some explanatory text.

**Serious**
- **Talking:** the normal panel can't open from a car or for a seated driver. Added an E offer on foot and a panel that opens by itself in a car (`src/connections.ts`, `src/main.ts`).
- **Getting out:** the exit serves only the player's car. Milestone 1 now adds per-driver records and the empty-car handover (`src/cabins.ts`, road rage spec).
- **Police reports:** nothing emits a car-against-car crash. Milestone 1 now does, and calls use `relay` (`src/things/perception`).
- **Missing features:** an unbuilt ID in `requires` stops the whole game. Unbuilt items now use adapters (`src/things/feature-modules/index.ts`).
- **Standing places:** both drivers stood at one contact point between touching cars. Moved the stands, and the player in check 4, whose route was over the 15 m limit.
- **Repair price:** the damage spec's `quote` gives no money, so the formula is always used.

**Medium**
- **Facts:** they can't be deleted, so there are five reusable slots. No player name is stored, so `met` is used (`src/things/resident-model/index.ts`).
- **Crash IDs:** daily numbers repeated after a reload; now a saved counter.
- **Ramming:** bounce is 0.14, not 0.1. It also needs a full-control place and a collision-avoidance exception (`impulses.ts`, `src/traffic.ts`).
- **Braking:** traffic ignores guided people (`src/traffic.ts`).
- **Fights:** `respond` is private, so a public call is added (`src/encounters.ts`).
- **Cash:** `record` returns false for both a shortfall and a repeat (`src/city-state.ts`).
- **Phones:** residents have none, so temporary ones are issued (`held-props-and-grips`).
- **Vehicle IDs:** impact events carry none (`physics-and-ragdoll`).
- **Drawing cost:** "zero draw calls" was wrong, and the time limits are now labelled unmeasured.

**Low**
- Recalculated check 1 (11.9 s) and the two-resident scene (28.5 s).
- Check 6 now requires running (`src/physics.ts`).
- Corrected check 12's plate distances and check 21's snow setup (`perception`, `environment-state`).
- Check 7's player now steps clear of the door.
- Named the capture setup (`capture-harness`).

**NEEDS A RUNNING GAME**
- Frame time and draw calls, before and during scenes.
- Whether the stands, paths and camera views are clear, including the new view in check 1.
- Whether bends, points and the shaken pose read clearly at the stated distances.
- Actual ram timing, speed gain and steering.
- Coordinates for check 20's ten sites.
- Whether the chosen delays, talk lengths and filming chances feel right.
