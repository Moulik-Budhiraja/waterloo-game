The draft is corrected in place. The checker passed ("Spec ready: 6 milestones") at **9,996 words**, with all 24 checks and 6 milestones kept. Everything was traced in code; nothing was run.

**Serious**
- No declared dependency is built, so no check can be set up today. The spec now says so (`src/things`).
- The harness and `clockQA.pin` freeze the clock. Checks now use new `advanceTo` and `play` controls (`game-clock/live.ts`).
- Thunder is not a harness sky; it now uses the `storm` pin (`capture-harness/schema.mjs`, `environment-state/index.ts`).
- Staged people cannot be talked to without `crowd.guests` and a numeric ID. Booking also had no way to ask (`connections.ts`, `crowd.ts`).
- Messages have no appointment kind (`messaging-backend/topics.ts`).
- An empty boardroom is released after 10 minutes, but the draft waited 15 (`office-interiors-generator.md`).
- Private offices have solid doors: a voice carries 4 m, never words (`perception/senses.ts`).
- Check 8's reload lost its staged people.
- An exception in `setup` stops every feature (`feature-modules/index.ts`).

**Medium**
- Check 1's player stood on the client's route, facing away from the door. Check 19's table stood in the waiting seats (`office-interiors-generator.md`).
- `relationships` has no outcome for an interruption, so opinions do not change yet (`relationships/outcomes.ts`).
- Physics has no wind force; this item tips the boards (`physics-and-ragdoll`).
- Mathematics 4 has solid panels, no gate and seven unreachable trailers (`construction.ts`).
- No holiday list exists, so this item computes one.
- Check 9's booking moves the meal to 12:00. Check 12 allowed clients no time to leave.
- Performance limits are labelled chosen and unmeasured, with a baseline first.

**Low**
- Standing up takes 350 ms, not 500 (`office-workers-routines.md`).
- Sign owner key (`sign-face-generator/owners.ts`).
- Theft is a `take` change with a case (`inventory-and-ownership/rights.ts`).
- Missing files, tests and test controls added.
- To stay under the limit, I cut one reference (Cornerstone market update) and condensed Out of scope.

**NEEDS A RUNNING GAME**
- Whether the reaction timings feel right.
- How long 60 s of `play` takes, plus baseline frame, draw and planning costs.
- Whether the views in checks 1, 10, 14, 15, 17 and 18 are clear of trees and props, which my collision trace left out.
- Whether the weekday line on the board is readable in check 14.
- Whether the far models pass check 24.

Also open, but needing map data rather than the game: distances from the two Dietz Avenue boards to driveways. Check 14 tells the builder to measure them.
