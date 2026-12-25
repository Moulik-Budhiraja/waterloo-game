The checker passes ("Spec ready: 5 milestones"). The spec is 9,991 words, with 5 milestones and all 20 checks kept. I edited only `design\specs\formal-hedges.md`. Everything was traced in code; no check was run.

**Serious**
- Phenology keys `privet` and `deciduous` would throw and stop the map: `src/things/seasonal-phenology/profiles.ts`.
- An uncaught `setup` error stops every feature: `src/things/feature-modules/index.ts`.
- `breached` alone leaves broken hedges blocking sight and ragdolls: `src/things/perception/scene.ts`, `src/things/physics-and-ragdoll/world.ts`.
- South Campus Hall hedges are streamed; removing their barriers by hand could delete unrelated ones: `src/things/world-streaming/local.ts`, `rail.ts`.
- The wind shader cannot move small sideways sprays, and would shadow leaves on bare hedges: `src/things/wind-field/foliage.ts`.

**Medium**
- Walker radius is 0.30 m, so a 0.60 m gap was too tight; now 0.64 m: `src/physics.ts`.
- Models need three levels, and there is no general KTX2 loader: `src/things/asset-pipeline/index.ts`, `src/things/material-library/resources.ts`.
- Library finishes get no weather: `src/things/material-library/index.ts`.
- `registerPart` does not choose by distance: `src/things/level-of-detail/index.ts`.
- The capture adapter was missing, and harness time cannot measure performance: `src/things/capture-harness/thing.ts`.
- The mapped-walk rule refused the item's own hedges: `public/assets/campus.json`.
- South Campus Hall barriers block the camera today: `src/site.ts`.
- Wind owners go from 17 to 18: `tools/things/wind-field/coverage.mjs`.
- Check 15 used a staged hedge after a restart had removed it; reordered (the spec's own restart rules).

**Low**
- Field heights (terrain data) and off-map line distances (`campus.json`) were wrong.
- Two `clippedShrubs` callers were missed: `src/site.ts`, `src/west-villa-gardens.ts`.
- The phenology reader holds one key per item: `tools/things/seasonal-phenology/readers.mjs`.
- No saved OSM extract exists in the project, so milestone 5 now saves one.

**NEEDS A RUNNING GAME**
- Hedge look and colours, including beside the bench.
- Whether near, middle and far levels match within the pixel limits.
- Frame time, memory, draw calls and today's baseline.
- Visible wind motion and bare-hedge shadows.
- Patio player framing; part of the door hedge may be out of view.
- South Campus Hall hedges as their page loads and leaves.
