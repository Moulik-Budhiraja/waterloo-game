The spec checker passes ("Spec ready: 8 milestones"). `design\specs\detached-garages.md` is now 9,992 words. Nothing was run in the game. Paths below are relative to the source folder.

**Serious**
- Pose B's eave is too low for an overhead door (E about 2.48, needs 2.6036). It now gets a hinged pair, and checks 7, 8 and 15 use pose E (`public/assets/campus.json`, `ground.bin`).
- Manual release needs no holding. After a power cut, the first touch closes the door and the second opens it (`src/things/exterior-door-family/operator.ts`).
- The door family has no opener lamp, timer or flash, so this item builds them (same folder).
- The hinged pair cannot reuse `door-handling`; milestone 3 builds its own provider (`src/things/door-handling/pair.ts`).
- The shell generator and lot layout are only specs. Milestone 2 now waits for the generator's second milestone (no code in `src`).
- One uncaught setup error stops every feature, so failures are caught per garage (`src/things/feature-modules/index.ts`).

**Medium**
- Added `Cut` fields and limits, default locks, receiver rules and the whole-doorway "beam" (`exterior-door-family`).
- 837001089 is a detached candidate, not an attached garage (`campus.json`).
- The densest view has 11 garages in the outer ring, not 10: 376,000 triangles and 95 draws, labelled unmeasured (`campus.json`).
- The camera field is 56°, not 55°; pixel errors recalculated (`src/camera.ts`).
- Checks now use real harness fields and timed fixture events. Reloads and frame timing run in an ordinary page (`tools/things/capture-harness/schema.mjs`).
- Moved camera W at B and F, and the player in check 6 (`campus.json`).
- Sound uses obstruction kinds, not decibels (`src/things/audio-system/index.ts`).
- The rain strip must be contributed (`src/things/surface-weather-layer/service.ts`).
- Garage cars need a `parking` record (`src/driving.ts`).
- No trespass reaction exists (no match in `src`).

**Low**
- Added missing files to Existing code (`src/buildings.ts` and others).
- Named the period field `era` (`building-classification`), and separated the draft's bucket from the library's `bucket` (`material-library`).
- Listed finishes that must be registered (`material-library`).
- Shortened references and prose to fit the limit; dropped the unused UCLA source.

**NEEDS A RUNNING GAME**
- Finished drive heights, and so E, at poses A, B and E.
- Whether every C and W view is clear of trees and props.
- Whether the harness accepts all six poses and the check 6 position.
- Whether E reaches the leaf from 1.05 m.
- Whether a garage car drives out cleanly.
- Baseline and final frame time, draws and memory.
- Whether level-of-detail changes are visible.
