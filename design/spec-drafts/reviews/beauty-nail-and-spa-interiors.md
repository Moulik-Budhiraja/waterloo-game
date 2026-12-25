**Checker:** passed (5 milestones). **Word count:** 9,985. I edited only this spec and kept all 23 checks. To stay under 10,000 words I shortened some research and wording.

**Serious, corrected**
- Only 6 of the 115 studios stand in a building on today's map, and none in Kitchener. Milestone 5 and checks 20–23 assumed all of them (`public/assets/campus.json`).
- The layout, tenancy, fixtures, hours, routine, checkout and radio services were treated as usable but have no code. Each now has a fallback or is marked unbuilt (`src/things`).
- People in shops are identified by their position in a fixed list, and perception keeps that same list. Added a `resident` number (`crowd.ts`, `perception/rooms.ts`, `population.ts`).
- The back rooms at Pedi N Nails did not fit: 2.351 m deep, not 2.464 m. Moved the partition and recomputed (`shoproom.ts`).
- Product shelves block door 3 at Skin 101 (`city-lester-service.ts`).
- There is no lying pose, no way to force an interior door, and door leaves do not block sight or sound (`people.ts`, `room-door.ts`, `door-handling`).
- The player could not book anything in Milestone 2. Plain pedicures are now allowed.
- A `setup` that throws stops the whole game (`feature-modules`, `main.ts`).

**Medium, corrected**
- Back rooms read 0.04–0.10 light, so both light maps need rebaking (`night-light-rendering/thing.ts`, `tools/lightmaps.mjs`).
- The clock runs in real time, and tests must use the harness `when` and `seed` (`game-clock/live.ts`, `capture-harness/browser.mjs`).
- Perception writes its own observations, and gossip carries only the station shove (`reputation-and-gossip`).
- Sales need tax, a source URL and a till, and stay in the save for good (`economy`).
- The camera for check 17 stood behind a wall.
- Rooms must build in Node without any feature (`tests/world.mjs`).

**Low, corrected**
- Seats have positions, not keys (`actions.ts`).
- Room widths, chair and route numbers.
- Close-view sharpness (`close-view.ts`).
- Missing callers and tests.
- Performance limits are now labelled as chosen, not measured.

In Node, all five camera points are unblocked, and 0.90 m and 1.20 m routes reach the three back doors in the new Pedi N Nails plan.

**NEEDS A RUNNING GAME**
- How the five views look, including through the front glass.
- Today's draw, triangle and frame-time figures at P1 and P3.
- How the 0.10 closed-hours light looks.
- Whether locking and forcing a `swingDoors` door works live.
- Whether a client walking in and then becoming a seated person looks continuous.
