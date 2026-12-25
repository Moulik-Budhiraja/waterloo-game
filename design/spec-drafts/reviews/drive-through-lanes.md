**Checker:** passed ("Spec ready: 5 milestones"). **Words:** 9,992. All 16 checks, 5 milestones, edge cases and hooks are kept. Nothing was run in the game; I ran ground, collision, parked-car and arithmetic scripts in Node.

**Serious**
- Milestone 1 can't finish today: `curbs-and-gutters` has no code, and `stageGround` only re-blends known curb runs. The build order is now stated (`ground-surfaces/refresh.ts`).
- Separate curb, ground and paint commits would go stale. They are now one transaction (`refresh.ts`).
- Ordinary physics bodies for the arm would stop vans and stun drivers. It is now a sensor with its own angle and `strike` (`solver.ts`, `cars.ts`).
- A physics-only post would not stop walkers; it now uses `physics.outdoor.circle` (`src/physics.ts`).
- If setup returns no service, dependents throw and the whole game stops (`feature-modules/index.ts`).
- An unreadable save is protected, so later breaks aren't stored. Test fixtures vanished on reload (`save-state/store.ts`).

**Medium**
- Phillip Street's traffic line already exists as `drives` row 16, within 0.03 m of the guide (`campus.json`, `traffic.ts`).
- An existing footway crosses the driveway at 71.7–73.7 m. I added `stopAt` and rewrote check 14 (`campus.json`).
- The nearest stall line to cars 5 and 6 is over 9 m away, not 2.6–2.8 m (`stalls.ts`).
- Waiting-table yaws were off by up to 0.063, so check 12 would have failed. I recomputed the table.
- Check 3's stop range was wrong: with W alone the car rolls 7–8 m. It now brakes (`road-contact.ts`, `driving.ts`).
- The shelf and canopy have no collision (`city-retail-front.ts`).
- `candidate` and `rejected` are not valid placement confidences (`placement-data/decode.ts`).
- Checks now use harness `when`, `sky` and `seed`. Its lens is 56°, and `performance.now` is frozen (`capture-harness/browser.mjs`).
- Unknown station kinds now throw, slow listeners can't delay commits, and `lineFor` and `moveWindow` were added.

**Low**
- Guide is 135.70 m, window at 123.70 m, one radius 5.83 m. The demand cap is 65.7, not 65.
- The eleventh car's rear is 2.74 m into the street. The island step lands at 8.205 m.
- View A was too low to show car 13.
- `requires`, the test names and the list of code that reads this lot are completed.

**NEEDS A RUNNING GAME**
- Whether trees or buildings spoil views W, A and T once drawn.
- The sedan's real stopping point under the full physics solver.
- Player contact with the arm from a car roof.
- Legibility of `2.7 m` at about 15 pixels.
- Frame times, draw calls and `poseAt` cost.
- How the aisle's thin curb band looks today.
