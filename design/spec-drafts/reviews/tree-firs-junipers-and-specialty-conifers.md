The checker passes ("Spec ready: 5 milestones") at 9,181 words. Everything was traced in code and data; no check was run in the game. I edited only `design\specs\tree-firs-junipers-and-specialty-conifers.md`.

**Serious**
- Dawn redwoods would have regrown every leaf on 1 January. Leaf count now uses phenology's `cover`; checks 5 and 7 are rewritten (`src/things/seasonal-phenology/curves.ts`).
- Fallbacks could have stopped the whole game: a setup error stops every feature. Both are now handled inside setup (`src/things/feature-modules/index.ts`).
- Trunk ridges, per-tree tint, height replacement and measured collision need framework hooks that do not exist. They are now listed by milestone (`design/specs/tree-framework.md`, `tree-ironwood-and-hornbeam.md`, `tree-norway-maple.md`).

**Medium**
- Fir cones break up from 15 November, not 26 October (`curves.ts`, phenology `catalogue.ts`).
- "No snow" was not guaranteed, so snow and precipitation are now pinned (`src/things/environment-state/index.ts`). Check 13 also pins the framework's snow load, which defaults to 0.
- Checks naming several dates or winds need separate cases, and phenology has no ready signal to wait for (`tools/things/capture-harness/schema.mjs`, phenology `thing.ts`).
- Check 17 would have read a frozen clock (`src/things/capture-harness/browser.mjs`).
- Restart affects all features and drops the fixtures (`src/main.ts`).
- Milestone 5 promised 567 drawn trees. Only 31 are inside today's map, and none are in Kitchener (`src/geo.ts`, `city-tree-inventory.md`).
- The four-stem juniper's feet also extend past its single collision circle (`src/canopy.ts`).

**Low**
- Explained the off-centre Grove camera, and noted a neighbouring tree crossing Dawn Wide (`public/assets/campus.json`).
- Added file, test and QA hook details (`tools/things/feature-modules/catalog.mjs`, `src/main.ts`).
- Labelled the cost limits as unmeasured.

The live city inventories still give 163 and 405 trees. All 28 map rows match, and the camera points are clear of mapped buildings and water.

**NEEDS A RUNNING GAME**
- Whether each camera view is clear and well framed, especially Grove Wide and Dawn Wide.
- Whether the outlines can be told apart at 40 m, and whether the colours, bronze and bark look right.
- Draw time, memory and draw counts, starting with the fallback trees at Grove.
- Whether reduced detail matches full detail within one colour step.
- How noticeable it is when a walker overlaps a dawn redwood's foot (up to 0.263 m) before the collision hook exists.

All of these must wait until tree-framework is built.
