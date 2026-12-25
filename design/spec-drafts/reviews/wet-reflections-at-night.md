The draft is corrected in place at `design\specs\wet-reflections-at-night.md`. The checker passed ("Spec ready: 3 milestones") at 8,149 words. Everything was traced in code; nothing was run in the game.

**Serious** (paths under `src/` unless noted)
- One failed setup stops every feature and the map, so the fallback was rewritten: `things/feature-modules/index.ts`
- The light revision changes with every moving car, so no static table would finish. It now uses static and barrier versions: `things/night-light-rendering/renderer.ts`
- Barriers link only within a lamp's own range (4 m for signals) and omit terrain and bridge decks: same file
- Table rows would have been overwritten by the moving page: same file
- The flight sheet has no ground materials, and trees and roofs share its shader: `aerial.ts`, `things/night-light-rendering/view.ts`
- Weather and time setup, context loss and reload could not run as written: `things/capture-harness/browser.mjs`, `tools/things/capture-harness/run.mjs`
- The roughness formula contradicted its own glaze result (my recalculation)
- Light records hold no lens size, so a size table was added: `things/night-light-rendering/photometry.ts`

**Medium**
- Full frost only dims the streak: surface-weather `swWeights`
- `glints` is already removed from bound programs, so that change was dropped: `graphics.ts`, surface-weather `extend()`
- Fades went past the 1,250 m camera limit: `aerial.ts`
- Budget cases run in daylight, cost registration was incomplete, and no GPU timer exists: `things/performance-budget/index.ts`, `tools/things/performance-budget/`
- No test control pins a signal colour: `walk.junctionQA`
- Only 7,191 of 7,344 street records are eligible, on 139 of 141 tiles: `public/assets/campus.json`
- The check 12 walk left the asphalt, so a fixed camera replaces it: ground data
- The shared-change list missed `field.ts`, `surfaces.ts` and ambient `receivers.ts`

**Low**
- Check 3 distance wording, check 7 peaks, check 8 shop names and one rounding
- Player camera is 55°, not 56°: `camera.ts`
- 8 inch signal lens removed; the game has none: `streets.ts`

**NEEDS A RUNNING GAME**
- Whether the player and camera positions in the checks are clear of collisions and blocked views (`three` is not installed here, so collision code could not load)
- Effect of road slope on the predicted streak pixels
- Streak look on asphalt and brick, and in flight
- Frame interval cost, table build time and noise between control passes
- Whether real light counts plus the table fit in 16,384 rows
- Whether the table matches the full reference at every pixel
- Recovery after context loss and reload
