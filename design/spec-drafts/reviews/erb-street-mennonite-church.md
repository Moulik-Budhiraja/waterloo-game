The checker passed ("Spec ready: 6 milestones"). The spec is 8,551 words. Nothing was run in the game.

File: `design\specs\erb-street-mennonite-church.md`. Proof paths below are relative to the project folder.

**Serious**
- The room could not be entered: the block has no `visit`, door or room branch (`src/interiors.ts`, `src/layout.ts`).
- Without a room light map, witnesses see nothing (`src/things/perception/scene.ts`). Taking a book alerts nobody (`src/things/inventory-and-ownership/rights.ts`).
- The old path is baked into the ground, so no runtime hook removes it (`public/assets/things/ground-surfaces/3_3.bin`).
- Terrain barely rises at the front steps and cuts through the sanctuary floor (`public/assets/ground.bin`). Both now use `Grade` (`src/height.ts`).
- The replaced block would return after detail changes or page loads (`src/buildings.ts`, `src/things/world-streaming/local.ts`).
- Capture IDs contained slashes, and room views landed outdoors (`src/things/capture-harness/thing.ts`, `src/main.ts`).
- The front steps and walk hit a mapped tree (`public/assets/campus.json`).

**Medium**
- The arch rose through the annex roof, and the chimney cut two solar panels, leaving 70 (the draft's own dimensions).
- View D stood in a parking bay (`public/assets/campus.json`). E and F crowded the room camera (`src/camera.ts`).
- Lobby doors have no opaque insert or matching brown (`src/things/exterior-door-family/fit.ts`, `commercial.ts`).
- Register entrance and zone changes needed code support (`src/things/landmark-register/index.ts`).
- No compressed-texture loader (`src/things/asset-pipeline/index.ts`). Calibration accepts only two benches (`tools/things/asset-pipeline/review.mjs`).
- Player position is not restored after reload (`src/main.ts`).
- Power, pew, book and chair actions were assumed to exist; milestones now deliver them.

**Low**
- Old walls reach 9.72 m, not 8.02 m (`src/physics.ts`).
- `src/city-homes.ts` does not draw this door.
- Harness times must be whole minutes (`tools/things/capture-harness/schema.mjs`).
- The overhead camera was too low to show the room (calculated).
- Car rebound now follows `src/driving.ts`.

**NEEDS A RUNNING GAME**
- Whether the raised lawn, tree bases and steps look right, and residents climb them smoothly.
- Whether views A to F are clear of traffic, parked cars and camera obstruction.
- Whether terrain stays hidden under the sanctuary floor.
- Whether block replacement shows no gap or flicker.
- Car impact behaviour at about 5 m/s.
- Whether a seated witness notices the theft under the finished light map.
- Baseline and finished triangles, draws, memory and the 4 ms loading limit.
- Colour, snow and reduced-detail comparisons.
