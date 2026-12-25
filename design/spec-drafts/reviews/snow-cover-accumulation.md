The spec checker passed ("Spec ready: 5 milestones") at 9,985 words. I traced everything in code and ran nothing in the game. The only repo file edited is `design\specs\snow-cover-accumulation.md`. My scratch scripts are `queue\runs\snowtrace-*.mjs`.

Proof paths are under the project folder.

**Serious**
- Snow would not draw on clear days, because `swLayer` returns 0 when `swNeeded` is 0: `src/things/surface-weather-layer/shader.ts`, `render.ts`
- Changed snow values had no route to the renderer; added `invalidate()`: `surface-weather-layer/service.ts`
- One refused save record would have stopped later saves; `accepts` is now lenient: `save-state/store.ts`
- Replay stalled in held captures; it now uses fixed slices: `feature-modules/index.ts`, `capture-harness/browser.mjs`
- Harness `seed` does not reach the weather plan, and cases cannot run commands between stills: `tools/things/capture-harness/schema.mjs`, `weather-system/thing.ts`
- Repeated live depth reports would erase shaded snow; only each day's first now applies: `src/weather.ts`, `tools/conditions.mjs`

**Medium**
- The Snow button builds ground snow over 10 game minutes, not at once: `surface-weather-layer/winter.ts`
- Manual weather pins would have entered the snow columns: `weather-system/index.ts`
- The grass change belongs in the shared shader, not `grass.ts`: `surface-weather-layer/shader.ts`
- Residents never drive parked cars; check 12 rewritten: `src/motors.ts`, `src/driving.ts`
- Plow receipts are applied only by a QA fixture: `offscreen-city-simulation/ledger.ts`
- Check 14 stood beside a tree at Graduate House Green, not the Arts Quad; moved to (52, 38): `public/assets/campus.json`

**Low**
- Replay cost, from one Node run here: 2.1 s for weather plus 1.6 s for columns (`queue/runs/snowtrace-*.mjs`)
- Recomputed: texture total (20.2 MB) and lawn statistics
- Corrected: step and approach row wording, map span, check 15 clearing times, check 17 tile names

**NEEDS A RUNNING GAME**
- Slice time, hourly CPU time, GPU time and full-save pause on Ralph
- Free texture units in each material that calls `swLayer`, including the grass vertex shader
- Whether pavement edges, the near/far tile boundary and the 1.5 s fade look right
- Whether views M player, M north and M south are clear of trees
- Which ground class `probe` returns at (52, 38)

Real baked shade values and site file sizes also remain open; they need the unbuilt site tool, not the game.
