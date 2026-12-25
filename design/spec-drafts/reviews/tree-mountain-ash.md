**The checker passed** ("Spec ready: 4 milestones"). The draft is **8,371 words**. I traced it in code only and ran none of its acceptance checks.

**Serious**
- One failed model was assumed to fail alone, but any `setup` error stops every feature and the map. (`src/things/feature-modules/index.ts`)
- The draft relied on unbuilt services without an order. It now has a prerequisite table and `requires` list. (`design/specs/tree-framework.md`)
- Reload checks could not run because page navigation aborts the harness. They now use `walk.things.stop()` and `restart()`, then re-stage trees. (`tools/things/capture-harness/run.mjs`, `src/main.ts`)
- Bird claims and visits were lost on reload. They now have saved limits for 106 visit days.
- The draft expected `checkpoint` to report save failures, but it returns nothing. Status now comes from `snapshot`. (`src/things/save-state/service.ts`)

**Medium**
- Leaves and berries were too small to judge in the given views, so I added Near cameras. (`src/camera.ts`, `src/things/capture-harness/browser.mjs`)
- The collision walk started too far away. It now starts 1.5 m from the trunk.
- `when` accepts whole minutes only, so the 23:59:59 check uses the clock fixture. (`tools/things/capture-harness/schema.mjs`, `src/things/game-clock/thing.ts`)
- The draw limit was 24 per pass and is now 74, because batches also split by detail level. (`tree-framework.md`)
- The performance check had no baseline and no defined dense scene. It now has both.
- `takeBerries` rejections, repeats and slow listeners were undefined.
- `setSeason` has three named owners. A species base layer still needs agreement. (`tree-framework.md`)

**Low**
- The winter total is 7,760 triangles.
- Uncompressed textures are 67.108860 MB.
- Encoded saves are 165,792 characters.
- Pitch signs, the finish import and the QA hook are corrected. (`browser.mjs`, `src/things/material-library/index.ts`, `src/main.ts`)
- Phenology records must be registered in one call, with one listener per owner. (`src/things/seasonal-phenology/index.ts`)

**NEEDS A RUNNING GAME**
- Whether leaves, silver undersides, bunches and crown outlines read as described
- Whether the Near, player and wide views are clear
- Player contact with the trunk
- Frame time, actual draw counts and the densest scene
- Texture compression, and how much browser storage is already used
- Whether full and reduced detail match

Separately, the inventory owner must confirm that map rows 507, 617 and 256 are mountain ashes.
