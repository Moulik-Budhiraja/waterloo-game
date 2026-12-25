The checker passes ("Spec ready: 6 milestones") and the spec is 9,573 words. I only edited `design\specs\low-rise-walkup-apartments.md`. Everything was traced in code; nothing was run in the game.

**Serious**
- Old walls return whenever a map page attaches or is queried: `src/things/world-streaming/local.ts`.
- The skip belongs in `Architecture.make`, not the façade files: `src/buildings.ts`.
- The ground mesh covers the 5.80 m floor, so each block needs a pit: `src/excavation.ts`, `src/terrain.ts`.
- A second `grade` call erases all other grades: `src/height.ts`, `src/layout.ts`.
- `height` takes no feet argument, and the two contact systems (`Bounds` grids, registered bodies) were mixed: `src/physics.ts`, `src/things/player-controller/support.ts`.
- The camera could rise through slabs: `src/camera.ts`.
- Pose D was inside a parked car, and the bed walk from B was blocked: `src/stalls.ts`.
- Far 45 and Far 80 were blocked by houses, so both were raised: `public/assets/campus.json`.

**Medium**
- Rear service doors stop and report `blocked`; they do not reverse. Public doors close themselves, so I retimed the door checks: `src/things/exterior-door-family/operator.ts`.
- Two stalls are held at rear door 1 and none at door 2. Three cars reach under balconies. Wheel stops, hatching and B moved: `src/stalls.ts`.
- The west north end wall also needs trimming, and the east foundation goes to 4.53 m, not 4.76: `public/assets/ground.bin`.
- The evidence table is never served, so a runtime copy was added.
- `walk.go` returning true does not prove a clear pose: `src/main.ts`.
- `drop` and the entrance steps now arrive in milestone 2, when they are first needed.

**Low**
- Residents do not enter these buildings.
- Light gates: `src/things/night-light-rendering`.
- Rain cover depends on roof groups: `src/things/environment-state/geometry.ts`.
- Floor sound needs a height: `src/sound.ts`.
- Wall colour source: `src/city-skin.ts`.
- Dependency list corrected: `design/wishlist/buildings-generic.json`.
- Performance limits are now labelled unmeasured, with a baseline required first.

**NEEDS A RUNNING GAME**
- Baseline triangles, draws and frame time, and whether the chosen limits hold
- Walking speed on registered stair treads, and door timing on approach
- Camera behaviour in stairs and corridors
- Whether each pose and camera shows its subject
- Car front overhang against the wheel stops
- Brick colour and massing against the photographs
- Light levels, snow and rain at the entrances
- Visible popping during swaps and detail changes
