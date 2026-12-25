I've corrected `design\specs\frost-and-dew.md` in place. **The checker passed** (4 milestones), and the spec is 7,606 words. I traced everything in code and scripts and ran nothing in the game.

**Serious**
- Weather history could almost never make natural frost: no daily temperature cycle, preset humidity, monthly-mean wind. It now uses the comfort curve and a chosen night calming factor (`weather-system/sample.ts`, `climate.ts`, `temperature-and-comfort/curve.ts`).
- Code comments say terrain and building shaders already use all 16 samplers. Milestone 2 now frees one in each first (`ambient-light-and-occlusion/shader.ts`, `night-light-rendering/renderer.ts`).
- `swLayer` receives neither the full normal nor the surface class (`surface-weather-layer/shader.ts`).
- Vehicle deposits don't update on dry mornings or under a clock pin (`render.ts`).
- The fallback shows no frost above 0 °C, so check 3 gained a January case (`winter.ts`).
- One failed `setup` stops every feature (`feature-modules/index.ts`).
- Dose in J/m² overflows half floats; it is now stored in kJ/m² (arithmetic).

**Medium**
- Pin signatures, fixtures lost on reload and the capture adapter's shape (`environment-state`, `game-clock`, `capture-harness/thing.ts`).
- Near and distant glass now share fixed angles. Checks 7 and 8 were recalculated, and driven cars switch model at 69 m (`motors.ts`, car models).
- Uniform table spacing would have shown false side-window frost (arithmetic).
- There is no ready-made leaf state (`seasonal-phenology`).
- Tree shade changed check 4's amounts. Check 10 stood on paving with a tree towards the sun (`campus.json`, `canopy.ts`).
- Checks 5 and 6 had limits that could not pass. Check 13 required no field work before the fade ended at 16:07:45 (ephemeris).
- Coarse levels needed smaller baked tiles (arithmetic).

**Low**
- Map date (`campus.json`), fog as a sky (`environment-state`), field passes counting as draw calls (`performance-budget.md`), and the sign-frost claim (`sign-face-generator/finish.ts`).

**NEEDS A RUNNING GAME**
- Whether the merged textures leave images unchanged, and the real sampler count per material.
- Field pass time, frame cost and actual memory on both budget devices.
- Whether the 0.2 calming factor, frost colours, sparkle and glow look right.
- Whether the poses have clear views, including the new lawn pose at (40, 5).
- Near and distant glass difference without frost, and whether the chosen limits in checks 6, 8 and 11 hold.
- Seams or sudden changes during fast travel.
