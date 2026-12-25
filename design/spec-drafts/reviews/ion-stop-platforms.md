**Checker:** passed ("Spec ready: 7 milestones"). **Words:** 9,998. All milestones, checks, edge cases and hooks are kept. I traced code only; no game, browser or acceptance check was run.

**Serious**
- Shared station glass and night lights have no undo, so the kit now owns its glass and reuses lamp keys: `src/site.ts`, `night-light-rendering/static.ts`
- The deck is a shared floor function, not two swappable decks: `src/layout.ts`, `src/rail-line.ts`
- Seats are built before features start: `src/park.ts`, `src/crowd.ts`
- The test scene could not work as written; it is now raised 120 m with fixed bodies: `player-controller/support.ts`, `src/physics.ts`
- The harness cannot call page functions: `capture-harness/run.mjs`, `schema.mjs`
- Punches could not reach the platform walls: `damage-model/world.ts`, `model.ts`
- Rejected stages, missing services and setup errors stop travel or the game: `world-streaming/index.ts`, `feature-modules/index.ts`
- Streaming cannot place 20 of the 22 platforms today: `src/geo.ts`

**Medium**
- City Hall bench and grit bin overlapped other fittings, and signs ran past two decks: the spec's own table
- Wider deck taper is 0.518 m, not 0.477: `src/rail-line.ts`
- Texture memory is 83.89 MB, not 20.97: `asset-pipeline/index.ts`
- A resident stood in a waiting place, and the crowd cap was missed: `src/crowd.ts`, `src/paths.ts`
- Snow depth is 0.05 m at most: `environment-state/index.ts`
- Glass room side screen and third column offset: `src/stations.ts`
- Frederick wall's road side was out of view, so I added a camera; wall lengths corrected: the spec's own coordinates
- Dark reader needs a new hook, and end-of-service text was missing: `src/life.ts`, `src/park-crossings.ts`
- Bare-hand glass damage: `damage-model/impacts.ts`
- Deleting `station` breaks four files, now listed: `tools/stations-verify.mjs`, `tools/stations-photos.mjs`, `tests/stations.test.mjs`, `contributor-shade-1/control.mjs`
- No stone or ceramic material family: `material-library/catalog.ts`

**Low**
- Five ramp poses were 0.08 m too high: the spec's own heights
- Wrong import claim: `src/waste-stations.ts`
- Missing test file: `rail.test.mjs`
- Wire poles are already drawn: `src/rail-bed.ts`

**NEEDS A RUNNING GAME**
- Walking and camera in the raised test scene
- Walkers against waiting people on both island sides
- Frame time, draw calls and memory, today's platform and the kit
- Whether lower detail levels match in pixels
- Whether trees or roofs block the wide cameras
- Post lamp light after the light owner's fix
- Glass look, and rain or snow under the roof
- Sign legibility at 6 m
