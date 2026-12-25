The checker passed: "Spec ready: 7 milestones". The draft is **9,985 words**, still with 31 checks. Only `design\specs\mud-and-dust.md` was edited. Everything was traced in code, not run.

**Serious**
- Separate mask and mud textures: terrain already uses all 16 texture units. Now one shared array, 10.6 MB (`ambient-light-and-occlusion/shader.ts`).
- Shader hook order was backwards (`surface-weather-layer/shader.ts`, `graphics.ts`).
- Fallbacks for missing services: one setup error stops every feature (`feature-modules/index.ts`).
- Weather replay used `between`, which returns only wet periods, so soil never dried (`weather-system/index.ts`).
- Melt was read from a snow depth that resets on reload, and clearing used an impossible event (`surface-weather-layer/winter.ts`, `environment-state/index.ts`).
- Check setup: `walk.update` does not move the pinned `?qa` clock (`game-clock/live.ts`, `capture-harness/browser.mjs`).
- Mathematics 4: a 22 m building blocked the old view and wind. New viewpoint, wind and open area of 1,326 m², not 3,103 (`construction.ts`, `davis-plan.ts`).
- Checks 11, 14, 16, 22 and 26 could not pass at their places (ground pages, `physics.ts`).

**Medium**
- Largest gust is 1.94 times the mean, not 3 (`wind-field/field.ts`).
- Broken saves are protected, not replaced (`save-state/store.ts`).
- Resident steps need a small call in `crowd.ts`; wheel slip is in m/s (`cars.ts`).
- Soil counts and areas corrected; `area-169` is not drawn as gravel; up to 18 soil pages load, not 16 (ground pages).
- `ground-material-behaviour` is now marked unbuilt.
- Unknown kinds now throw, and a failing listener is isolated.
- Check 31 needed a restart control, because features stop only together (`feature-modules/index.ts`).

**Low**
- Lane distances, wood `area-911`, puff rate 12.4/s and the cloud value (0.68) in the drying table.
- To save words I removed the Region of Waterloo notice and shortened other text.

**NEEDS A RUNNING GAME**
- Free texture units in the compiled terrain shader
- Processor, graphics and replay times, and real texture memory
- Whether the Mathematics 4 views are clear and the plume shows above the fence
- Whether a player can pass the open fence ends
- Whether the image tolerances, mud repeat limit and distance fades hold
- Whether shoe and car mud lands correctly on the models
