The checker passes ("Spec ready: 5 milestones") and the spec is 9,996 words. Everything was traced in code; nothing was run or seen in the game. Only `design/specs/first-united-church.md` changed.

**Serious**
- The site is 357 to 432 m outside the walkable edge, so no player check could be set up. Milestone 1 now extends the edge and lists the affected tests and map drawing (`src/geo.ts`, `src/things/world-streaming/index.ts`, `tools/things/capture-harness/schema.mjs`).
- Walls would have been added twice. Upper floors need static bodies, and walls have no remove method (`physics-and-ragdoll/world.ts`, `src/physics.ts`).
- The game would treat the church interior as outdoors (`src/main.ts`).
- The test controls did not fit the harness adapter, and `level` only works for `Layout` buildings (`src/things/capture-harness/thing.ts`).
- A setup error stops every feature and the map (feature host).
- Check 8's meeting rooms were never open or reachable. I added office-hours access and a public passage.

**Medium**
- No street or sidewalk is mapped nearby (map data).
- The register cannot replace the site's own hours (`landmark-register/operations.ts`).
- Outside doors must use `exterior-door-family`; its direct `door-handling` slot is taken.
- The food owner list and several menu items were missing (`food-and-drink-items/coverage.ts`).
- `prepareViews` loads every registered part, not one room (level-of-detail code).
- `room-plates` and `sign-face-generator` cannot serve the church.
- `paired` is a command-line tool with no GPU timer (`performance-budget/pairs.mjs`). Check 14 now uses frame intervals.
- The west arch flank was missing (2025 photograph).
- Milestone 2 checks needed opening hours that only milestone 4 delivered.

**Low**
- Recomputed the kitchen stair (five risers of 0.148 m), narthex paths (13.2 and 5.2 m) and classroom (30 people).
- Fixed the north wing line, check 4's camera, check 5's door position and the missing `fine` grade value (`src/height.ts`).

**NEEDS A RUNNING GAME**
- Whether the extended edge looks and walks correctly, including the smaller map.
- Whether chase-camera views A, C, D and E are clear, and the projected pixel positions.
- Whether the stairs, ramp and doors walk smoothly for the player and the solver body.
- Whether the hall door responds to E from 1.2 m.
- Whether `skipTo` completes without another feature interrupting it.
- Empty-site cost, and whether the chosen budgets are affordable.
- Whether reduced detail matches within 1 of 255.
- Whether the estimated heights, colours and light levels look right.
