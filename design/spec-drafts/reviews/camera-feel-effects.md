Checker passed: "Spec ready: 5 milestones". 9,738 words; all 24 checks and 5 milestones kept. Nothing was run in the game.

**Serious**
- The interim punch listener left out cause `counter`, which every resident punch uses (`src/encounters.ts`).
- Coach speed worked out from `dt` is false, because the clock moves in whole milliseconds (`game-clock/index.ts`, `src/buses.ts`).
- The coach never leaves under the harness, whose time is pinned. Check 14 now uses `?ion` (`game-clock/live.ts`, `src/main.ts`).
- The jump laboratory moves the camera a fixed 1/120 s, so checks 10 and 11 gave wrong heights (`jump-and-landing/qa.ts`).
- An injured or tired jogger would have counted as sprinting (`player-controller/drive.ts`).
- Refusing an unknown saved level would block all later saves (`feature-modules/storage.ts`).
- A setup error stops every feature (`feature-modules/index.ts`).

**Medium**
- `update` has a third early return, so the turn would have been lost there (`src/main.ts`).
- The new lift would have tilted the view at short camera distances (`src/camera.ts`).
- Hard landings stop the player, so sprint plus landing is −0.22 m, not −0.30 (`jump-and-landing/flight.ts`).
- Existing close views, bus duty and the car trip never call `quiet` (`src/close-view.ts`, `src/reading.ts`, `src/main.ts`).
- `requires` lacked `ui-framework` and the settings page owner; `feelTest` needs a getter (`src/main.ts`).
- `record()` forces a 55° field (`player-controller/qa.ts`).
- The settings check could not sprint with the map open (`src/main.ts`).
- Alex's setup and timing are corrected (`src/encounters.ts`, `damage-model/check.mjs`).
- Check 23 needed two players who may not be available (`design/guides/curator.md`).

**Low**
- Animals cannot be punched yet (`src/connections.ts`).
- Settling after a stop takes 0.7 s, not 0.6; the sprint-release and landing tables and the ION roll limit are recomputed.
- An ION emergency stop gives no lean (`src/ion.ts`).
- Settings are pages, not rows (`src/map-settings.ts`).

**NEEDS A RUNNING GAME**
- Whether the chosen sizes and times feel right, and match footage.
- Whether Alex is present and lands his counter in the Quad setup.
- Whether the direct start beside the coach boards it, and whether feet stay still.
- Real landing samples at 60 updates a second.
- Lens clearance in corners, on stairs and under low ceilings.
- Whether the backpack hides the view.
- Cost per update and frame time.
- French wording, by a speaker.
