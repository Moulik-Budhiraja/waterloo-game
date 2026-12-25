The spec checker passes ("Spec ready: 7 milestones") at 9,932 words. I only edited `design\specs\parking-lot-snow-piles.md`. Nothing was run in the game.

**Serious**
- `snow-cover-accumulation` was treated as installed. It has no code, and a missing `requires` id stops every feature (`src/things/feature-modules/index.ts`). Milestone 2 now waits for it.
- Children had no bodies, talk or gossip to rely on. The town's school-age residents are records only (`population.json`), so this item makes its own bodies.
- The collision grid cut the pile's creases by up to 1.31 m. It now uses convex hulls (`src/things/physics-and-ragdoll`).
- The checks assumed teleports, date changes and calls during a take. They now use separate cases, fixture commands or an ordinary `?qa` page (`src/things/capture-harness/browser.mjs`, `tools/things/capture-harness/schema.mjs`).
- The sight-line check reached 60 m, but perception stops at 40 m (`src/things/perception/scene.ts`). It now tests pile geometry directly.

**Medium**
- Lot 30689463 was wrongly skipped as a construction yard; only the fenced area is (`src/city-lot-plan.ts`). Recomputed: 463 piles in 223 lots, covering 934 stalls.
- Damaged saves are protected, not replaced (`src/things/save-state/store.ts`).
- Ambient drivers do not use perception (`src/traffic.ts`).
- Car drag now acts only toward higher snow, so cars can reverse off.
- Parked-car removal now follows `src/driving.ts`.
- Piles sharing a detail batch could all fall back to full detail (`src/things/level-of-detail/index.ts`).

**Low**
- Corrected the overlap method name, three lots without ids (`campus.json`), triangle totals and foot tolerance.
- Replay slices are now a fixed number of hours, measured first. Budgets are labelled as not timed.
- Cut one unused news reference to stay under the word limit.

**NEEDS A RUNNING GAME**
- Whether anything blocks each camera view, and whether each start pose is accepted.
- Climbing, standing and sliding on the hulls, and the camera near snow.
- Car stopping distance, rise and reversing off.
- Sight results on real ground, with light and trees.
- Frame time, replay cost per hour, hull query cost, draw calls and memory.
- How the snow, grit, detail changes and scaled adult bodies look.
- Pile visibility during the fast-travel flight.
