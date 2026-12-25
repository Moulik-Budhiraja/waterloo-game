**The spec is corrected in place, and the checker passes ("Spec ready: 12 milestones").** It is 9,987 words and still has 38 checks and 12 milestones. Everything was traced in code or in Node; nothing was run in the game.

**Serious**
- **Parked cars:** the draft's rule used old luxury odds and left out old beaters. With current rules 591 cars are free, the chance is 0.158 and 104 become sports cars (was 101). All counts, dates, example cars, poses and limits were recomputed (`luxury-cars.md`, `old-beaters-1995-2007.md`).
- **Moving cars:** 1.4% could not be reached, because other items leave only 0.27%. The rest now comes from hatchback drivers that small crossovers do not claim (`subcompact-crossovers.md`).
- **"Press E":** checks 12, 25, 36 and 38 stood 5.6 m from the car, but E needs under 2.41 m. New close poses were added (`src/driving.ts`).
- **Winter swap:** the old physics body and damage list would have stayed. The swap steps are now specified (`physics-and-ragdoll/cars.ts`, `damage-model/world.ts`).
- **Dates in the browser:** nothing told this item when a page brought in a car. A hook was added (`world-streaming/local.ts`).

**Medium**
- A covered car would still have offered "enter" (`src/main.ts`).
- The handling bench has no slide test, so checks 27 and 28 now use `walk.handling` scripts (`vehicle-handling-physics.md`).
- Check 10 waited on a pinned clock, which stands still. It now uses two pins (`walk.clockQA` code).
- The worst view has moved and is heavier: 217,500 triangles. The chosen limit is now 240,000.

**Low**
- Damage is kept separately for the sports car and its winter car (`damage-model/world.ts`).
- Cars that were only shoved count as moved (`cars.ts`).
- Engine rest time is lost on reload.
- To stay under the word limit I cut two references and part of a third (storage insurance, least-driven cars, car rally), plus some wording.

**Open**
- The counts depend on the other vehicle specs. If one changes, divide 93.3 by the free cars again.

**NEEDS A RUNNING GAME**
- Frame time, memory, draw calls and triangles against the chosen limits.
- Whether detail switches and winter swaps are invisible.
- How the cars, cover, folding roofs and seated driver look and fit.
- Loudness and engine character by ear.
- Slide, burnout and stopping results, once `vehicle-handling-physics` exists.
- Tyre contact on slopes, and whether a car stays put after reload.
- Repeated stop and restart without leaks.
