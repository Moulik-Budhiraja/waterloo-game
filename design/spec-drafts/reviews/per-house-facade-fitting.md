The draft is corrected in place, and `node tools/world/spec.mjs` passes ("Spec ready: 5 milestones"). It is 8,690 words, with 16 checks and five milestones. I edited no other project file. Everything was traced in code and data; nothing was run in the game.

**Serious**
- The synthetic door was about 2.4 m from the drawn door, so the draft's own 0.30 m rule would have rejected it. I recomputed the record, pixel corners and expected positions (`src/city-homes.ts`).
- The player pose stood in Erb Street West (`campus.json`).
- The near/far check moved nothing: detail follows the player, not the camera. No one-house rebuild hook exists, so the spec now adds one (`src/buildings.ts`).
- Shader code 99 also needs changes in `src/graphics.ts`, or it draws no glass. Without `night-light-rendering/anchors.ts` and `surfaces.ts`, fitted houses lose night window light.
- A missing generated file would break the build, not fall back (`feature-modules/index.ts`).
- The harness cannot time frames, and `walk.info().ms` cannot resolve 0.3 ms. The item now has its own timing script.

**Medium**
- Five faces split across wing edges, and six "EMS" faces never reach `homeFacade` (`src/city-skin.ts`).
- Ten two-door terraces ignore `front` (`src/city-homes.ts`).
- Only 60 of 286 houses have a laser eave, which caps `measured` grades (building-classification records).
- 163 Erb shows its gable end to the street, so the test dormer moved to a side slope with its own camera (`src/city-roofs.ts`).
- All 286 houses are in Waterloo, so the two-city check now uses test rows.
- The capture adapter file and a tolerance comparison script were missing (`capture-harness/thing.ts`, `compare.mjs`).

**Low**
- The face limit is now 2,250 triangles, to allow a siding line.
- Three audit scripts call `homeEntries`, not four.
- The 1.37 m half-landing is not in the shell spec.
- The dormer width was missing (roof-kit spec).
- The densest 100 m circle is at (1247.3, 84.5).

**NEEDS A RUNNING GAME**
- Whether each standard pose has a clear view, especially past the tree near the roof camera.
- Whether two baseline recordings meet the 99.9 percent limit.
- Whether near and far walls meet the 99 percent limit.
- Whether the main `Architecture` draws the house in the 151 m far case.
- How fitted windows look by day and at night.
- Frame time, `viewCast` cost and whether Ralph can resolve 0.3 ms.
- The moved-door map rebuild, which also needs raw inputs not in the repository.

Spec: `design\specs\per-house-facade-fitting.md`
