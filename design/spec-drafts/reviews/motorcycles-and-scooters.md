**The spec checker passed (12 milestones). The word count is 9,979.** All 39 checks and 12 milestones remain. I ran only Node traces and the checker.

**Serious**
- `residentSpawn` belongs to `resident-model/sources.ts`, and 535 drivers exist before features start (`traffic.ts`). Added a separate `vehicleSpawn` hook that also covers existing drivers.
- `cabins.ts` would seat a second person in a rider's bike.
- Riders are never stunned, and turning a bike loose at contact is too late (`physics-and-ragdoll/cars.ts`). It now changes before contact.
- Home places came from `city-driveways.json`, which the game never loads. `city-access.mjs` moves 229 of 533 house ends. Added a generated `homes.json`.
- The `classic` seat height was the hip bone height. It is now 0.690 m (`cycles.ts`).
- Check 6 assumed a saved passenger and wrong fuel figures (`cycles.ts`).
- A clock pin is lost on reload, and features do not update inside `go` (`game-clock/live.ts`, `main.ts`). Rewrote the setup and checks 21, 30, 34, 36 and 39.
- The QA calls `still` and `hit` could not do what their checks needed (`traffic.ts`, `cars.ts`).

**Medium**
- Largest lean is 0.375 rad, not 0.300 (Node run of `traffic.ts`). Check 26 has a new lane.
- Drivers have bodies 0 to 3, not only 0 (`traffic.ts`).
- One-lamp beams need a new layout (`night-light-rendering/vehicles.ts`). Riders skip the car body but keep beams (`motors.ts`).
- Levels are chosen by projection, not distance (`level-of-detail/index.ts`).
- Worst case recomputed: 17 calls, 82,400 triangles.
- The shop panel reaches 2.45 m (`cycles.ts`, check 4).
- Manual skies have fixed temperatures (`weather.ts`).
- The `cycle-*` tests are not in `npm test` (`package.json`).
- A second key press is refused, not a cancel (`interaction-arbitration/index.ts`).

**Low**
- Three pad centres, from the outlines in the spec.
- Plate size (`ontario-licence-plates.md`).
- `dirt` length is now 2.150 m, because its wheelbase and tyres did not fit 2.100 m.
- Kitchener count is 53 and the half-helmet share is 40.0% (Node draws).
- Check 3 poses, and folded covers in check 29.

**NEEDS A RUNNING GAME**
- Silhouettes, and clipping of helmets, hair and covers.
- Hands, hips and boots within 15 mm while the bars turn.
- Pixel equality between detail levels, and the real switch distances.
- Frame time and memory.
- Fall direction, slide distance and rest time of a hit bike.
- Whether the 2.0 s setup wait suits real load times.
- How the slab, tyres and stand foot meet the drawn ground.
