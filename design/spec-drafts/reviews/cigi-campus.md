**The checker passed: "Spec ready: 8 milestones".** The spec is 9,990 words and keeps all 28 checks. I traced it through code and map data only; nothing was run. `design\specs\cigi-campus.md` is the only repository file I edited.

**Serious**
- The court was a closed hole, with the pool and passage inside solid walls. New outlines fix this: `public/assets/campus.json`
- The player's seat and position are not saved: `src/life.ts`, `src/main.ts`
- Throws do 0 damage and cannot reach the bells: `src/things/physics-and-ragdoll/product.ts`
- An audience of 90–230 exceeds the 43-resident limit: `src/crowd.ts`
- The register reads closed during lectures: `src/things/landmark-register/`
- The calendar cannot add lectures: `src/things/events-calendar/`
- One failed `setup` stops the session: `src/things/feature-modules/index.ts`
- The stair landing was unreachable and floor heights were wrong: `src/levels.ts`
- `visit` blocks lose their street number and style: `tools/city-map.mjs`

**Medium**
- Asset-pipeline has no service: `src/things/asset-pipeline/`
- Finishes cannot add textures: `src/things/material-library/index.ts`
- No call lowers sound in an area: `src/things/audio-system/index.ts`
- Only one snow contributor is allowed, and the snow sky cannot give 0.10 m: `src/things/surface-weather-layer/service.ts`
- Nothing schedules repairs: `src/things/damage-model/`
- Time, reload and failed-request steps broke harness rules: `tools/things/capture-harness/schema.mjs`, `browser.mjs`
- Poses 3, 8, 10 and 23 were badly placed: `campus.json`
- The court floor lies below the terrain: `public/assets/ground.bin`
- The foyer did not join the cloister, a door overlapped windows, and cars could enter the court: the draft's own geometry

**Low**
- `npm test` skips the register tests: `package.json`
- The register build writes only whole-floor zones: `tools/things/landmark-register/city.mjs`
- `room-plates` covers university rooms only: `src/things/room-plates/`
- A missing year, the volume count and budget labels: the draft

**NEEDS A RUNNING GAME**
- Baseline and added frame time, triangles and draws
- Whether the calculated poses are unblocked and have clear views
- Street sound drop in the court
- Whether the canopy keeps rain off
- Look of the panes, boards and pool
- Pixel match between full and automatic detail

One question needs a current street photograph instead: whether number 57's north wall has windows.
