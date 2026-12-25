The checker passes on `design\specs\themuseum.md`, with 6 milestones. `wc -w` gives 9,995 words, down from 11,035. All 30 checks and every edge case, milestone and hook remain. This was traced in code only; nothing was run in the game.

**Serious**
- Stairs opened into the rear gallery at a half-way landing. They now open only to the cross hall, with new exits (draft's own geometry).
- Timed test actions could not be sent by a harness case. They are now adapter `steps`, and the rocket ticks are recalculated (`src/things/capture-harness/browser.mjs`, `tools/things/capture-harness/{run,schema}.mjs`).
- The museum and store share one register object, and the service ID, exceptions and portal names were wrong (`tools/things/landmark-register/city.mjs`, `src/things/landmark-register/hours.ts`).
- The entry doors do not open on approach, so check 30 now uses `KeyE` (`src/things/exterior-door-family/{commercial,operator,index}.ts`).
- Ticket sales used the wrong economy call and buyer (`src/things/economy/{thing,prices,ledger}.ts`).

**Medium**
- Repairs need job phases and the owner's authorisation (`src/things/damage-model/parts.ts`).
- The moved sun is correct only after the first update, so site images start at tick 2 (`src/main.ts`, `src/things/time-of-day-lighting/binding.ts`).
- `scope` measures nothing without an active session, so check 29 times its own update (`src/things/performance-budget/index.ts`).
- Added the missing edge case for an error thrown in `update` (feature host).
- `tickets-and-venue-entry` exists only as a spec, and is now listed that way (`design/specs/tickets-and-venue-entry.md`).
- Lower detail levels need a `proof` (`level-of-detail`).
- Checks 11 and 19 claimed rails outside the frame (camera projection).
- Budgets are now labelled unmeasured, with a baseline required first.

**Low**
- World edge is 1,498 m, not 1,500 m (`src/geo.ts`).
- Refused travel returns false when pinned and `RangeError` otherwise (`src/main.ts`, `src/things/world-streaming/ground.ts`).
- Phone shadow extent is 28 m (`src/things/time-of-day-lighting/binding.ts`).
- Inventory revisions must rise by exactly 1 (`inventory-and-ownership`).
- The banner no longer both names the current show and reads THEMUSEUM (draft contradiction).

**NEEDS A RUNNING GAME**
- Final framing and any obstruction at each calculated camera.
- Sky, fog and moved sun shadows in the test scene.
- Real frame and preparation times, draws and texture memory, including the baseline.
- Door contact and walking through the entry.
- The visual match with the 2013 photograph.
