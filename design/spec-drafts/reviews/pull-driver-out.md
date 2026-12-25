The corrected `design\specs\pull-driver-out.md` passes the spec checker with 8 milestones. It is 9,998 words by `wc -w`. All 27 checks, the milestones and the hooks remain. I cut three reference rows and some wording for space. Nothing was run in the game.

**Serious**
- The haul path went through the player's stance. The player now braces outward, which needs 1.38 m (`driver-contact.ts`).
- The second landing was wrong: the shipped one is v −0.68, 0.18 m from the open door. I chose v 1.40 instead (`cabins.ts`).
- `clearPull` tests only the player's path, so the driver's sweep is new work (`driver-contact.ts`).
- Taken cars, panes and locks do not survive a reload (`physics-and-ragdoll/cars.ts`).
- Today's drivers are new one-person residents, so none return, are frail or have companions (`resident-model/index.ts`).
- The shipped punch cannot hit a seated driver (`connections.ts`).
- Glass is one part per side, and nothing draws a missing pane (`damage-model/catalogue.ts`, `motors.ts`).
- Fines at the LOT test site would be 0, so I added two witnesses (`perception/actions.ts`).

**Medium**
- The player can drive from `seated`, leaving 1.45 s to escape, not 0.85 s (`vehicle-enter-and-exit.md`).
- Pulled drivers only fight or flee (`fight-or-flight-response.md`).
- Full hands mean no offer (`player-activity-state`).
- The harness cannot reload, travel or change frame rate mid-case, so I rewrote checks 11, 18, 25 and 26 (`capture-harness`).
- Pulling the player out needs new placement code (`driving.ts`).
- LOT cars need a test lane (`physics-and-ragdoll/lane.ts`).
- I added setup failure, update errors, unknown `want`, slow listeners and command expiry.

**Low**
- No `elbow` damage source is needed (`damage-model`).
- Caption names were wrong, and no horn sound exists (`subtitles-and-captions`).
- The first prompt today is "Open driver door" (`messages.ts`).
- I corrected the caller and tool lists (`main.ts`, `damage-model/world.ts`, `coverage.test.mjs`).

The population counts and the KING test position matched the data.

**NEEDS A RUNNING GAME**
- Whether both witnesses see the player's face, especially through the windscreen
- Whether the shortened brace and the 0.03 m hand grip look right without bodies touching
- Whether the narrow landing works
- Camera views at LOT and KING
- Whether a broken pane survives district travel without a reload
- Frame times, and the cost of extra glass parts
- Whether the 20 m granule cutoff is invisible
