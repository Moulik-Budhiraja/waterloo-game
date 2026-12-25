I corrected `design\specs\chemistry-2.md` in place. The checker passes ("Spec ready: 6 milestones") at 9,943 words, and all 15 checks remain. I traced code and ran geometry in Node, but ran no acceptance check.

**Serious**
- **Lab visibility:** `visibleRooms` returns floors with no wall test, and `registerOpening` allows one opening per host. The item now has its own rule (`level-of-detail/index.ts`).
- **Startup:** the lab kit has no code, and one setup error stops every feature. Prerequisites are now stated (`src/things`, feature host).
- **Lab people:** IDs depend on patron index, and `Crowd` includes nearby floors. Now 24 fixed slots with an absence test (`crowd.ts`).
- **Room 171:** standing would have changed the person's body. Now fixed with `usualAction` (`crowd.ts`).
- **Hood sound:** the hum was silent at 362's and 360's doors, and its falloff didn't match the service. Recomputed (`audio-system`).
- **Checks 2, 4, 6, 14, 15:** the harness freezes the clock, fails on reloads and simulates frame time. Rewritten (`capture-harness/browser.mjs`).
- **Night:** one lab's ceiling lights can't be switched off today (`lighting.ts`, `night-light-rendering/live.ts`).

**Medium**
- `r.prop` after a room is drawn shows nothing and can add people (`room.ts`, `interiors.ts`).
- `Bounds.skip` does not exist yet (`physics.ts`).
- Occupancy uses `connect`, not `mount` (`teaching-lab-kit.md`).
- The registry needs its place ID, not 43250634 (`campus-building-registry/fixed.ts`).
- `browse` has no working pose; one was added (`character-animation/base.ts`).
- Coats must come off pooled bodies (`crowd.ts`).
- Three visible labs are estimated at 231,400 triangles, now labelled unmeasured.
- Capture targets return points, not poses (`capture-harness/thing.ts`).

**Low**
- Door-handling is already built (`src/things/door-handling`).
- Room plates return nothing until the registry has a release (`room-plates`).
- Added a missed test, `time-of-day-lighting.test.mjs`.
- `L1-north` has two openings, and the lounge furniture lacked positions (Node geometry).

**NEEDS A RUNNING GAME**
- Whether the visibility rule ever hides a lab the player can see, including from outside.
- Real triangles, draws and frame time, including today's C2 baseline.
- Whether the hum is audible but not intrusive at the doors.
- Coat fit and the work pose on all five bodies.
- Whether people ever visibly appear or vanish on a level change.
- How the labs look at 03:00 with ceiling lights on.
- Sign readability at 1.5 m, and the framing of every C and W view.
