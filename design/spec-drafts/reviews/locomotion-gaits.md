The spec checker passes: "Spec ready: 6 milestones". The draft is 9,955 words, and all 19 checks and 6 milestones are kept. I traced everything in code only and ran none of the acceptance checks.

**Serious**
- Check 1's step counts and cycles were wrong. They are now 7, 9, 11 and 12, not 7, 10, 12 and 13 (recalculated by script).
- The controller measures speed along the slope, so horizontal stair caps are now converted (`player-controller/support.ts`, `sweep.ts`).
- A setup error stops every feature and the game (`feature-modules/index.ts`, `main.ts`).
- Steps can be prepared twice or discarded, so profile functions must change nothing (`player-controller/step.ts`).
- `Profiles.bind` drops extra fields. The profile must also return heading and an uncapped rate (`requests.ts`, `drive.ts`).
- There is no shared test entry. `legacy` or `gaits` is now chosen from the page address (`player-controller/check.mjs`).
- Check 6 would fail in the harness with the default loader (`capture-harness/browser.mjs`).
- Check 12 needed a priority rule between two facing sources. I also corrected its sector times.

**Medium**
- `SoleSupport` already owns foot support and has a second 0.25 m limit (`player-controller/feet.ts`).
- Step sounds need a queue and a new weight argument (`src/sound.ts`).
- Input is read once per frame, not per physics step (`main.ts`).
- The run-speed readers and older-test lists were incomplete or wrong (`rise.ts`, `tests/`, `tools/things/`).
- Outdoor stairs were missing from Coverage (`coutts-steps.ts`, `graduate-steps.ts`, `math-steps.ts`, `site-stairs.ts`).
- `phys.stairs` holds only the active room, so check 16 now loads each one (`interiors.ts`).
- Check 18's tool does not compare profiles, and no present cost was measured (`physics-and-ragdoll/lab.ts`).
- Most dependents have no spec, and none has code (`design/specs`, `src/things`).

**Low**
- `Flight` is defined in `src/physics.ts`.
- The `flight(` search count is 106 lines in 57 files.
- The longest planted travel is 1.175 m, at 6.2 m/s.
- The sound test is near line 559, not 547.
- Check 19 must switch both detail settings.

**NEEDS A RUNNING GAME**
- Every "chosen" feel value, including the tap limits, pivot timing, stair rates and lean angles.
- Whether the Field is flat and clear over the 25 m run. I checked map data only, because `three` is not installed here.
- Whether the planned feet meet the 0.005 m and 0.002 m limits, especially on stairs.
- Whether each gait can be named from behind.
- Real step and pose costs, recording `legacy` first.
- Which of the roughly 40 scripts that never mention `qa` open the normal page and break at 1.4 m/s.
- Whether every indoor flight can be walked end to end.
- Whether the wide and stair camera views are unobstructed.
