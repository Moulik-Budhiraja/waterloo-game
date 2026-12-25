The checker passed ("Spec ready: 4 milestones") and the spec is 9,996 words by `wc -w`. Everything was traced in code only; nothing was run or seen. Only `design\specs\places-beyond-the-map.md` was edited; the paths below are relative to `source`.

**Serious**
- The coach has no closing door, doorway collider, driver or engine sound. These are now milestone 1 work (`src/bus-interior.ts`, `src/buses.ts`, `src/sound.ts`).
- The `travel` action blocks look and move, and does not refuse duty, shift or a parked car (`src/things/player-activity-state/index.ts`).
- Stopping `scan` broke the home's stairs, and skipping the crowd left the parents impossible to talk to (`src/interiors.ts`, `src/crowd.ts`).
- Places at world (0, 0) sat on campus. The origin is now (4096, 4096), with map queries gated (`src/geo.ts`, `src/physics.ts`, `src/things/world-streaming/ground.ts`).
- Trip numbers cannot be payment serials (`src/things/economy/ledger.ts`).
- Player position is not saved today. The item now saves it (`src/main.ts`, `src/things/save-state/`).
- A held clock never reaches departure, so there is now a test clock control (`src/things/game-clock/live.ts`).
- The harness cannot wait mid-run or survive a reload, so those checks were rebuilt (`tools/things/capture-harness/run.mjs`).

**Medium**
- No custody token exists, so there is now a `registerHolder` hook (`src/custody.ts`).
- Clock interruptions have no kinds, and skip IDs must be increasing integers (`src/things/game-clock/index.ts`).
- `go` cannot undo itself after commit, and its caller list was incomplete (`src/main.ts`).
- One setup failure stops every feature, so the item catches its own errors (the feature host).
- The lounge and arrivals hall did not connect (the draft's own coordinates).
- Check 13 exceeded the 43-person crowd limit (`src/crowd.ts`).
- Check 11 exceeded the 216,000-tick limit (`tools/things/capture-harness/schema.mjs`).
- Checks 3, 5, 6, 9, 10, 12, 14 and 15 could not be set up as written.

**Low**
- New-game money and enrolment were wrong (`src/learning.ts`).
- From the draft's own layout: camera K's distance, camera HK added for the kitchen door, and missing door centres.
- `companions` is now `companion-residents`, and unbuilt dependencies are labelled.
- K's frame time is now marked unmeasured.

**NEEDS A RUNNING GAME**
- Frame times at K, HF and the lounge.
- Whether views from K, KW, HW, HK and TW are clear.
- How the door, engine note and dark cover look and sound.
- How long W must be held to reach the reader.
- Whether outdoor objects draw or sound at (4096, 4096), and precision there.
- Whether interiors load within the 5 s target.
- Whether all 36 lounge passengers are drawn.
