The checker passes ("Spec ready: 7 milestones") at 9,986 words. I edited only `design\specs\footprints-and-tracks.md`. Nothing was run in the game.

**Serious**
- Nobody crosses open ground today, and `offscreen-city-simulation` moves only service vehicles. Added a `route` hook and test controls (`src/paths.ts`).
- Check 11 walked along the volleyball net. Moved it 3 m (`src/west-volleyball-plan.ts`, collision data).
- Lobby prints would be hidden under the tile, and check 17's player blocked the view. Added a floor rule and new pose (`src/west-office-plan.ts`).
- The marker has no heading, and its position is the heel or ball. Bodies need resubscribing (`src/things/character-animation/thing.ts`).
- Plants arrive after the feature update (`src/main.ts`).
- The `press` rule would never have fired (`design/specs/snow-cover-accumulation.md`).
- Startup must not wait on the texture (`src/things/feature-modules`).

**Medium**
- `Cars.wheels` has no slip (`src/things/physics-and-ragdoll/cars.ts`).
- `between` gives no snow total; replaced with `effectiveTotals` (`src/things/weather-system/index.ts`).
- Snow can exceed 0.05 m when pinned (`src/things/environment-state/index.ts`).
- Corrected storage failure handling (`src/things/save-state/store.ts`).
- Prints now save 15 bytes, with times to the second.
- Player walks at 1.93 m/s, not 1.473 (`src/things/player-controller/drive.ts`).
- Bicycle and motorcycle wheel offsets were wrong (`src/cycles.ts`); two dog sources were missing (`src/pet-walk.ts`, `src/park-dogs.ts`).
- Check 5 needed Clear weather and a steeper camera. Check 14's rear-track offsets are 0.350 and 0.411.
- Check 24 cannot be timed in the capture harness.
- Unknown kinds now throw; slow listeners are reported.

**Low**
- `hobby-winter-play` draws its own angel (its spec).
- `perception` does not use tracks (`src/things/perception`).
- Check 23's camera is above the Field House, so it now uses world height (`public/assets/campus.json`).
- Checks now use harness `when`, `sky` and `seed` (`tools/things/capture-harness/schema.mjs`).
- Budgets are labelled unmeasured.

**NEEDS A RUNNING GAME**
- Relief, colour and blending, and whether the full and distant views match.
- Frame time, draws and triangles, including today's baseline.
- Whether the one-frame print delay is visible.
- Whether floor rays always hit the drawn tile, mat and sand.
- Whether the sliding door opens in time in check 19.
- Whether the test car settles and drives on the field in check 16.
- The views in checks 5, 11, 17 and 23.
- Whether following the trail in check 20 works by eye.
