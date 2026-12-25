The checker passes ("Spec ready: 6 milestones") and the draft is 9,310 words. I edited only `design\specs\hiding-spots.md`. Everything was traced in code; nothing was run in the game.

**Serious**
- Perception has no `modify`, `cap` or hidden body points; callers send fixed heights. The draft now adds a cover reader: `src/things/perception/index.ts`, `scene.ts`.
- Perception's floor slab covers the Davis pits, so nobody could ever see a body under a desk: `scene.ts`, `src/davis-floors.ts`.
- The desk body overlapped the seat posts. It now lies flat under the seats, with new windows and coordinates: `src/raked.ts`.
- Nothing can hold a waiting player, and an active operation blocks the phone: `src/life.ts`, `src/things/player-activity-state/index.ts`.
- The stage floor was below some of the ground, and its pieces were invisible to perception. It is now at 8.60, with collision copies: `src/things/movement-test-courses/`.
- The officer follows campus ground height in straight lines, so he can check outdoor spots only: `src/response.ts`.
- One feature throwing at setup stops every feature, so setup now catches its own errors.

**Medium**
- Aim beats prompt priority: `src/things/interaction-arbitration/index.ts`.
- Navigation quotes are asynchronous: `src/things/navigation/index.ts`.
- Player position is not saved, so a reload uses the usual start place, not `out`: `src/hud.ts`.
- Check 15's wide view was blocked by the next desk row, and one of its tests assumed perception senses students.
- Most raked halls have open-front desks or pedestal seats and are refused; only Davis is expected to pass: `src/stc-desks.ts`, `src/coutts-classes.ts`, `src/coutts-cove.ts`, `src/optometry-annex.ts`.
- `when` and `seed` set test time. The harness also replaces `performance.now`: `src/things/capture-harness/browser.mjs`.

**Low**
- Latch distances are now 4.23 and 7.21.
- Desk sight-line numbers were recomputed.
- Caller, test and hall lists were corrected (AL 105 and 124; Optometry added).
- The room rebuild check now follows `src/repairs.ts`.

**NEEDS A RUNNING GAME**
- Whether light at the Davis window is enough to see the player.
- Whether the lying pose (not made yet) clears posts, seat arms and the next step.
- Whether the camera's aim picks "Hide under the desk" over the seat.
- Gap-view framing and its 15 to 35% edge coverage.
- Framing of STAGE-WIDE and the new Davis wide views.
- Frame cost against the four chosen limits.
- Whether the chosen entry, exit and search times feel right. Reference footage also still has to be counted.
