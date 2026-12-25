The checker passed ("Spec ready: 7 milestones") at 9,995 words. Only `design\specs\quantum-nano-centre.md` was edited. Everything was traced in code; nothing was run in the game.

**Serious**
- The "open" east zone has cross walls, front walls on levels 4 and 5, and a double wall before the labs. Counters, posts, glass fronts, pose L and checks 1 and 7 were redone (`public/assets/assembly.json`).
- The metrology camera was behind a new partition, and a wall hid C6 (`assembly.json`).
- All six floors load together, by player distance rather than camera (`src/interiors.ts`).
- From outside, room people draw only within 23 m, and at most 43 or 26 are selected (`src/crowd.ts`).
- Nobody is assigned to QNC (`src/things/resident-model/index.ts`).
- Perception treats glass as a wall, and inactive floors have light 0 (`src/things/perception/scene.ts`).
- A missing required service stops every feature (`src/things/feature-modules/index.ts`).
- PIN pads, interlocks, knocking, access hours and campus police do not exist (`src/things/door-handling/`, `src/things`).
- The player camera is 55° outdoors and about 70° indoors, so check 5 could not pass (`src/camera.ts`).
- Test setup now uses harness fields and an adapter, with a separate script for reloads (`tools/things/capture-harness/schema.mjs`).

**Medium**
- QNC walls, panes and seats already have damage parts and possibly saved damage (`src/things/damage-model/world.ts`).
- Nothing schedules pane repairs (`src/things/damage-model/`).
- Upper-floor doors are fixed leaves (`src/quantum.ts`, `src/measured.ts`).
- Room plates and the room registry work only in `?qa` (`release.json`, `src/things/room-plates/index.ts`).
- Performance limits are now labelled chosen and unmeasured.

**Low**
- 39 DP removes 97 CP, not 97.5 (`src/things/damage-model/model.ts`).
- The cleanroom has 118 wall records, not 135, and the closest post is C3 (`assembly.json`).
- Tubes are on three faces, and the west strip is above head height (`src/quantum-skin.ts`).
- Check 10's distance was recomputed (`src/quantum-plan.ts`).

**Not rechecked:** the 116 bays, 235 desks, 51 lab outlines and exterior triangle counts.

**NEEDS A RUNNING GAME**
- Ground heights and clear views at W, E, N and the fixed cameras.
- Whether the indoor camera arm reaches full length at A and L.
- Frame time, memory and six-floor load time.
- Whether glass, amber light and near/far forms look right.
- Whether 40 people can show from outside without visible popping.
- Walking both bridges and passing through their new doors.
