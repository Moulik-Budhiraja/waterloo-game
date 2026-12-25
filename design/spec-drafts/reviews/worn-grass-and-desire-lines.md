**Checker:** passed ("Spec ready: 5 milestones"). All 25 checks are kept.
**Words:** 9,847. The checker's own count, which includes table bars and bullet marks, is 10,447; it only fails above 12,000.

Everything was traced in code and data; no check was run. I edited only `design\specs\worn-grass-and-desire-lines.md`. Paths below are under the project folder.

**Serious**
- The remedy for running out of texture samplers was impossible, and `materialQA.samplers` is the device limit, not the number in use: `src/things/ambient-light-and-occlusion/shader.ts`
- The ground shader has no cover map to fall back on: `src/graphics.ts`
- `lawnAt` would have left the soft edges without grass: `src/grass.ts`
- The 240-hour rebuild would have applied the currently selected weather to every past hour: `src/things/weather-system/index.ts`
- One feature cannot restart alone, and a setup error stops the whole game: `src/things/feature-modules/index.ts`
- Checks 9, 10 and 18 had the pitch sign reversed, so the camera looked up: `src/main.ts`
- Test date and seed setup was wrong, and frozen updates never reach features: `src/things/capture-harness/browser.mjs`

**Medium**
- Ice contributions are not drawn along a whole line, and there is no puddle look: `src/things/surface-weather-layer/service.ts`, `shader.ts`
- The South Campus Hall box only selects colour; the outline is `southCourt`, so check 8 was rewritten: `tools/surfaces.mjs`
- The 6-byte save cell had no room for a date: `src/things/feature-modules/storage.ts`
- Other items were assumed to use this item's functions: `design/specs/ice-and-black-ice.md`, `snow-cover-accumulation.md`, `backyard-features.md`
- Camera checks 11 and 24 needed player positions that load the terrain: `src/terrain.ts`

**Low**
- Asphalt samples are 2,215 of 2,274, not 2,255 of 2,318: `public/assets/cover.bin`
- Mapped foot rows are 1.16 to 3.2 m wide, not all 2.25 m: `public/assets/campus.json`
- Mask pages total 209, not 211: `public/assets/campus.json`
- Only the eight east swing seats have soil strips: `src/park-play.ts`
- Bare soil keeps the grass footstep sound: `src/sound.ts`
- Field of view is 56°, not 55°: `src/main.ts`

**NEEDS A RUNNING GAME**
- Active sampler count with shadows on
- Baseline frame time, mask cost and page-making time
- `addLayerUpdate` in the installed three.js (`node_modules` is absent here)
- Whether trees or buildings block the check views
- Look of the edges, mud, puddles and ice
- Whether the pixel comparisons meet their limits
- Page counts after the full city survey
