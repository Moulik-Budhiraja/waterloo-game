The checker passed (`Spec ready: 6 milestones`). The spec is 9,991 words. All 21 checks remain, traced in code only; none was run.

File: `design\specs\islamic-center-of-waterloo.md`

**Serious**
- Timed checks 13, 15 and 16 could never advance, because the harness stops the clock. Setup now keeps it running (`src/things/capture-harness/browser.mjs`, `src/things/game-clock/live.ts`).
- The setup's `walk.update(0, true)` never updates items (`src/main.ts`).
- Outside doors had sizes the door family rejects. They are now 1.00 × 2.144 m stock that obeys lock schedules (`src/things/exterior-door-family/fit.ts`, `commercial.ts`).
- Floors, stairs, ceilings and carpet footsteps work only for registered layouts, so a shared hook is now specified (`src/physics.ts`, `src/interiors.ts`, `src/sound.ts`).
- The walk limit blocks more systems than listed; the switch now goes in `src/geo.ts`.
- Moving visitor cars need a new hook, because a second `drive` call erases traffic (`src/main.ts`, `src/motors.ts`).

**Medium**
- The 1.90 m upstairs doors are impossible; they now use kit sizes and new positions (`src/things/interior-shell-kit/doors.ts`).
- Check 21: `paired` compares against a replay, not item on/off (`tools/things/performance-budget/pairs.mjs`).
- Check 19: `covered` is a page field, and the two cells have no pages (`src/things/world-streaming/index.ts`).
- Eave positions in checks 2 and 4 omitted the 0.3 m overhang (recomputed from the spec).
- The register needs a second part, five zones and extra service bindings (`tools/things/landmark-register/city.mjs`).
- Visitors are outside `crowd.selected`, and doors need them passed in (`src/things/exterior-door-family/index.ts`).
- No shared danger or outage report was found, so test controls drive those cases.

**Low**
- Crossing and ramp times in checks 8 and 11 now include acceleration (`src/things/player-controller`).
- `visibleRooms` returns floor numbers (`src/things/level-of-detail/index.ts`).
- Finishes change only colour and roughness (`src/things/material-library`).
- Lamps follow dusk through automatic fixtures (`src/things/night-light-rendering/index.ts`).

To stay under the limit I shortened prose and references, dropped the CBC traffic-count source, and turned three tables into lists.

**NEEDS A RUNNING GAME**
- Whether the site bench, walk-limit switch and floor hook work together once built.
- Whether the computed view points match the picture and nothing blocks them.
- Door swing and headroom, especially upstairs.
- Whether the live clock stays steady over check 16's 39,600 steps.
- Processor time, draw calls, triangles and texture memory. All budgets are design limits, and phone and graphics time stay unmeasured.
- Whether reduced and full detail match within 1/255.
