The spec checker passes ("Spec ready: 5 milestones") and the draft is 9,987 words. All 18 checks, 15 edge cases, 5 milestones and every hook are kept. Everything was traced in code or map data; nothing was run in the game.

**Serious**
- Marking a torn-down house's walls `breached` left it solid to cars, camera and resident sight. The stand-in now withholds the house by block ID (`src/physics.ts`, `src/driving.ts`, `src/buildings.ts`, `src/things/world-streaming/local.ts`).
- Optional items cannot be looked up at run time, and a setup error stops the whole game (`src/things/feature-modules/index.ts`).
- The classification service only knows loaded pages, so the tool writes the house list (`src/things/building-classification/index.ts`).
- The capture harness stops at a page reload and pins the clock. The checks now have their own script (`tools/things/capture-harness/run.mjs`, `src/things/game-clock/live.ts`).
- Check 17's camera line and walking route were blocked. Both are replaced (`public/assets/campus.json`).
- Check 14 could fail with a long permit lag. Dates are recomputed for both limits.

**Medium**
- Time is in milliseconds, not minutes. A failing clock participant stops the clock for everyone, so the ledger subscribes instead (`src/things/game-clock/index.ts`).
- The ledger reads planned weather, not the pinned sky. The plan has no gusts (`src/things/weather-system/index.ts`).
- Houses are closed, with painted windows. Checks 5, 6 and 10 are rewritten (`src/city-homes.ts`).
- Five homes have fixed yard chores, so they get no major work (`src/yard-life.ts`).
- The town map and wind walls are drawn once at startup (`src/hud.ts`, `src/main.ts`).
- Check 4 now pins the sun. Check 18 times batches, and its limits are labelled unmeasured.
- Seeded work was unreachable before Milestone 5. Each earlier milestone now ships a fixed list.
- Heritage data covers Kitchener only (`src/things/kitchener-heritage-districts/index.ts`).

**Low**
- Mapped drives are `streets` rows of type `driveway`, not `drives` (`public/assets/campus.json`).
- Eaves and chimneys were missed (`src/city-roofs.ts`).
- The construction-era claim is corrected (`tools/things/building-classification/classify.mjs`).
- Camera poses, ground heights and the slab height at B are now stated.

**NEEDS A RUNNING GAME**
- Whether branches hide the sites at A, B and C, and whether the tree near the bin at A touches it.
- Whether a withheld house leaves shadows, light or grass behind, or flashes up when a page loads.
- Whether layers 8 mm outside the old surface flicker, and whether snow settles on them.
- Whether the detail change at 114 and 137 m is visible.
- Real ledger time, one-year skip time, draw calls and memory.
