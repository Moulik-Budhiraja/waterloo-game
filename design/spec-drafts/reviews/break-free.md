`design\specs\break-free.md` is corrected. The checker passes ("Spec ready: 5 milestones"). It is 9,353 words by `wc -w`, and all 20 checks and 5 milestones remain. Everything was traced in code; no check was run in the game.

**Serious**
- A held player has speed 0, so the officer would arrest them at once; `follow` tests now stop during a hold (`src/response.ts`).
- Direct cuffing skipped the phone and product clean-up; it now goes through the next `Response.tick` (`src/main.ts`).
- The pull and recovery steps would be denied; a narrow permission is added (`src/things/player-controller/`).
- `Encounters.step` and `Crowd.separateContacts` would also move captors; both must skip them (`src/encounters.ts`, `src/crowd.ts`).
- The step in could not close 0.66 m; distance and time recalculated.
- Dogs have no skeleton, body or jaw socket (`src/dog-walk.ts`, `dog.glb`).
- The officer has no damage body, so checks 15 and 16 now use test controls (`src/response-view.ts`).
- Check 5 would have missed; it used the wrong walking speed (`player-controller/drive.ts`).
- The existing `incident` crime record was missed (`src/city-state.ts`).

**Medium**
- Interact never reaches `Controls.keys`, so presses need their own counter (`src/input.ts`).
- Bites always hit the left leg; a zone is added (`src/encounters.ts`).
- Paired animation joins two bodies, and layers cannot add (`character-animation/layers.ts`).
- One setup error stops every feature; failure rules added (`feature-modules/index.ts`).
- Check 6 proved nothing with the loop frozen (`src/main.ts`).
- Check 18 lacked `reports()` and `accept()`, and `reset` would have erased its reports.
- Check 19 could not time anything in the capture harness, which replaces `performance.now`.
- Added: teleport detection, save format, unknown-kind refusal, and labels for unbuilt services.

**Low**
- Six more affected test files listed.
- Features are discovered automatically, with no list to edit (`tools/things/feature-modules/catalog.mjs`).
- A first bite takes 2.17 s to escape, not 2.13 s (`damage-model/population.ts`).
- `Recovery.effort` at 90 starts an exhaustion episode, not a faint.

**NEEDS A RUNNING GAME**
- Whether hands and jaws stay within 0.03 m, and feet within 0.02 m.
- How the step in, press swing and dog pose look, including from the chase camera.
- Whether a guard or officer holding from the front looks right.
- Whether browser key events land within the 3-step allowance.
- Behaviour beside real walls and doors, and at the Arts Quad.
- Real tick cost and normal variation, since the 0.10 ms and 0.01 ms limits are chosen.
- Whether the 13 existing tests and play scripts pass before and after the change.
