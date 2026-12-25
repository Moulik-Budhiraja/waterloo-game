Spec checker: **passed** (`Spec ready: 6 milestones`). Word count: **9,975**. Only the spec file changed.

**SERIOUS**
- Required `city-terrain-elevation`, which isn't built; that would stop the game (`feature-modules/index.ts`). Now uses `Grade` cuts at startup (`layout.ts`).
- `stageGround` cannot remove paving (`ground-surfaces/refresh.ts`).
- 257 of 438 flights lie outside today's world (`geo.ts`), including Precast. They moved to milestone 6; earlier checks use placed copies.
- `phys.stairs` is overwritten on entering a room (`interiors.ts`). The slope now goes through `Plan.floor`.
- Balls, ragdolls and wheels would hit neither treads nor real rails (`physics-and-ragdoll/world.ts`, `road.ts`).
- Residents never take stairs, keep right or wait (`crowd.ts`, `navigation/thing.ts`). Milestone 2 now delivers this.
- Channel's wide camera was inside RCH, and the speed-test pose inside the library (`campus.json`). Both moved.

**MEDIUM**
- Record keys with colons are invalid, and there is no exclusions list (`family.schema.json`).
- Map lines have no OSM IDs (`campus.json`); 22 flights have no matching line.
- Lidar and game ground differ by 0.86 m where Slope starts; the join formula is new.
- Snow formula dipped below tread edges; replaced, 56° is now 68°.
- Bike set-down contradicted check 12; channel time is now 9.97 s, not 11.27 s.
- Check 5's waiting stair was outside the world; replaced.
- Added saved row for a carried bike, `stairQA` getter (`main.ts`) and navigation count updates (`coverage.mjs`).

**LOW**
- 60 lines, not 49, already cross shaped ground.
- Harness lens is 56°; dates use `when` (`capture-harness/browser.mjs`).
- Corrected `path-grade.mjs`, `ring.ts`, `fitSoles` and parked-bicycle claims.

I re-sampled lidar for today's 181 flights and refitted the five test stairs; the layouts broadly agree. I did not recheck the city-wide riser, rail, material and 300 m counts.

**NEEDS A RUNNING GAME**
- Trees or models blocking the wide cameras or the lawn at (−80, −416).
- Walk timings, foot planting, passing and camera smoothness (checks 3, 6–9).
- Whether the cut hides all paving and grass (check 4).
- Rail contact, ball and dropped-bike behaviour (checks 10, 14).
- Bike and channel timings, and hand fit (checks 12, 13).
- The look of materials and snow against dated photos (checks 9, 15–17).
- Detail changes, frame time, build time and memory (checks 20, 21); none is measured.
- Both-city views, once city terrain exists (check 19).
