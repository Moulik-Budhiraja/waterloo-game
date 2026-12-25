The checker passed: `Spec ready: 7 milestones`. The spec is 9,988 words, with all 23 checks kept. Everything was traced in code only; no check was run.

File: `design\specs\desks-and-office-chairs-home.md`. Proof paths below are under the project folder.

**Serious**
- Walking is 1.93 m/s, not 1.28. Pushed chairs roll 0.497 m on hard floor and 0.199 m on carpet: `src\things\player-controller\drive.ts`
- Sitting is instant, can turn the camera, and standing teleports back: `src\life.ts`
- Seats have no reservation or queue: `src\actions.ts`. Seated patrons are fixed figures: `src\room.ts`
- Solids cannot move or be removed, so movable furniture needs its own set: `src\physics.ts`
- Reload, failed loads and frame time cannot be tested in the harness: `tools\things\capture-harness\run.mjs`
- Room D had no world origin, and the wide camera needed angles: `tools\things\capture-harness\schema.mjs`
- Room seat points already get damage parts, so chairs would have two condition records: `src\things\damage-model\catalogue.ts`

**Medium**
- Loading boxes need their own mesh: `src\room.ts`
- Library `bind` takes one finish per mesh; repeated finish IDs throw: `src\things\material-library\index.ts`
- Inventory has no value field: `src\things\inventory-and-ownership\graph.ts`
- Saves are JSON, so the 48-byte row became a chosen 160; `accepts` never sees the version: `src\things\feature-modules\storage.ts`
- A missing `requires` ID stops every feature: `src\things\feature-modules\index.ts`
- The standing desk switch needs its seated offer in Milestone 4, not 5: `src\life.ts`
- Carrying and home power are not built: no such folders in `src\things`
- The typing check needed a forced phase: `src\study-terrace.ts`

**Low**
- Four wear states now map to the library's three, and `hash` is named: `src\things\material-library\catalog.ts`
- `workstation` is in 31 files, not 33: search of `src`
- `Furnishings` clashes with an existing class: `src\furniture.ts`

**NEEDS A RUNNING GAME**
- A flat, dry, empty world origin for Room D
- Whether both views show the desk, chair and hands unblocked
- Body fit, knee clearance and foot contact
- Draw counts, and whether detail levels match within 1 of 255
- Frame time, memory and full save size
