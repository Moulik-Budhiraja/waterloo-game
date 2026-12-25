**Checker:** passed ("Spec ready: 8 milestones"). **Words:** 9,992. All 26 acceptance checks and 8 milestones remain. Everything was traced in code; nothing was run.

File: `design\specs\trailers-and-towing.md`

Physics files below are in `src/things/physics-and-ragdoll/`.

**Serious, corrected**
- The seating ball joint could never close the gap. It is now a `distance` joint at −1.8 m/s, with timings recomputed (`impulses.ts`).
- `forceAt` keeps trailers awake forever. Milestone 1 now adds `wheelForces` (`service.ts`, `cars.ts`).
- A car parked on a moving hauler braked against the world (`cars.ts`).
- Nobody could enter or leave a car on the hauler deck (`src/driving.ts`).
- Physics already saves joints, with no gap check (`links.ts`).
- A taken traffic car does not survive a reload (`src/city-state.ts`).
- `jointBreak` also fires when joints are removed (`solver.ts`).
- An error in `setup` stops every feature and the map (`src/things/feature-modules/index.ts`).
- Check 6 reloaded a lab that never saves (`thing.ts`).

**Medium, corrected**
- Trailers need barrier walls for people and sight (`world.ts`).
- E offers rank by aim before priority (`src/things/interaction-arbitration/index.ts`).
- On-foot actions need a registered owner (`src/things/player-activity-state/index.ts`).
- H also serves bus duty and planned hazard lights (`src/duty.ts`, `design/specs/vehicle-lights.md`).
- Guided trailers, struck people and faults now use the real physics calls (`service.ts`, `cars.ts`).
- Traffic function names and fixed car lengths (`src/traffic.ts`, `src/junctions.ts`).
- Holidays come from the clock (`src/things/game-clock/calendar.ts`).
- Lab reset does not set the date (`lab.ts`, `tools/things/physics-and-ragdoll/check.mjs`).
- Performance limits are labelled chosen, with a baseline required first.

**Low, corrected**
- PLAZA estimate is one or two trailers, not one.
- The 1,327 `suv` figure counts rows; 321 `ev` rows share the body.
- Wear ratio now matches `material-library`.
- Detail levels go through `level-of-detail`.
- Handling needs tyre-radius and deck-grip arguments.

**NEEDS A RUNNING GAME**
- Stopping distances, sway damping and fold times, which come from a flat prototype.
- Whether seating looks smooth and holds within 0.02 m.
- Joint stability at the fold stop, in crashes and over kerbs.
- Ramp clearance, and strapped and unstrapped car movement.
- Trailers sleeping on HILL.
- Driveway overlaps with parked cars, walls and trees.
- Guided trailers staying on the road near PLAZA.
- Camera view of the coupler, and clipping at 75°.
- Detail-switch pixel differences, draw calls and physics step times.
