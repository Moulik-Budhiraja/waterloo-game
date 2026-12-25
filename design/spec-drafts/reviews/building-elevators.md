The checker passes: "Spec ready: 8 milestones". The spec is **9,996 words** without table symbols, or 10,756 by `wc -w`. All 25 checks and 8 milestones remain. Everything was traced in code only; nothing was run.

**Serious**
- Navigation gates hold one person, `change()` refuses lift edges and rides cost 0 s: `src/things/navigation/index.ts`, `rooms.ts`, `search.ts`.
- No indoor resident travels between floors, so this item supplies riders: `src/crowd.ts`.
- The `occupant` role forbids jumping and fighting: `src/things/player-activity-state/index.ts`.
- The old picker blocks walking and stops the world: `src/lift.ts`, `src/main.ts`.
- Player position is not saved, so the reload check could not pass: `src/main.ts`.
- The standard car does not fit two-ended shafts; through cars added: `src/arts.ts`, `src/stc.ts`, `src/eng-two-tunnel.ts`, `src/eng-earth.ts`.
- Non-stacked buildings drop the old room before building the next: `src/interiors.ts`.
- Five enterable buildings have only a ground floor: `src/levels.ts`.
- A setup error stops every feature: the feature-modules `index.ts`.

**Medium**
- Engineering 6 has two cars, so 80 in total; its traffic row was recalculated: `src/eng-six.ts`.
- Shaft drift list corrected: `src/porter.ts`, `src/environment-stairs.ts`, `src/health-atrium.ts`.
- Skipped levels had no shaft enclosure: `src/porter-plan.ts` and room data.
- Clock and case setup now use real harness fields: `tools/things/capture-harness`.
- Moving doors stop at contact and cannot push the player: `src/things/player-controller/moving.ts`.
- Phone signal drops only for an instant today: `src/things/phone-network-and-numbers/routing.ts`.
- The picker arrived a milestone after check 1 needed it: the draft's milestones.

**Low**
- Dana Porter 4 and 5 are skipped by `porterStops`: `src/porter-plan.ts`.
- Test, runner and reader lists corrected; 18 test files mention elevators: `tests/`.
- The landing call's intent changes from `openMenu` to `use`: `src/main.ts`.
- The `apartment-corridors-and-cores` spec already exists, so its interface is now used: `design/specs/`.

**NEEDS A RUNNING GAME**
- Room build and frame times (checks 3, 19, 24).
- Whether the views in checks 1 and 17 are unobstructed.
- Camera behaviour inside a closed car.
- In-game waits against the traffic model (check 10).
- Whether ESC floor 3 builds with its one landing record.
- Door timing against footage (check 25).
