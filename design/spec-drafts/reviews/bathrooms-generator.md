`design\specs\bathrooms-generator.md` passes the checker (5 milestones, 17 checks). It is 9,994 words by `wc -w`, after I tightened prose and table spacing. Everything was traced in code only; nothing was run.

**Serious**
- Unbuilt services cannot be "discovered", and one failed setup stops every feature. Added `Bathrooms.connect` and the missing `requires` (`feature-modules/index.ts`).
- Replacing `Date.now` does not set the clock, and a pinned clock never advances. Setup now uses harness cases and a private step clock (`capture-harness/browser.mjs`, `game-clock/live.ts`).
- Home doors and bolts cannot bind today, and the shell kit has no 0.94 m leaf. Added a fallback (`door-handling/world.ts`, `interior-shell-kit/plan.ts`).
- Shell colliders never reach the player. Added a named collision set (`interior-shell-kit/qa.ts`, `door-handling/collision.ts`).
- No knock exists, and voices play only recorded takes. Added a knock action and caption (`perception/senses.ts`, `voice-pipeline`).
- `Reflector` draws the whole scene, not just the home. Added a layer rule (Three.js 0.180 `Reflector`).
- Cleaning stopped being offered below lived-in, so check 9 could not finish. No cleaning tool exists either (`inventory-and-ownership`).

**Medium**
- Mirror memory: 14.16 MB, not 9.44; total 26.74 MB (`Reflector`).
- The Q vanity blocked its door; now 0.40 m deep, with 0.950 m clearance (spec arithmetic).
- Door-centre and camera positions were wrong for several arrangements (spec geometry).
- The mirror check had the cube on the wrong side (spec geometry).
- Performance timing must run outside the harness, which freezes `performance.now` (`browser.mjs`).
- Edge-case checks lacked controls for interruption, water, doors and reloads; these are now specified.

**Low**
- 733 homes have two or more people aged five or more, not 740 (`population.json`).
- h0002 is in an apartment block, not a house (map data).
- Only 13 of 16 era rooms have cabinet fronts (spec tables).
- No water or flush sounds exist (`src/sound.ts`).
- The gallery already has modelled stalls (`city-gallery-service.ts`).

**NEEDS A RUNNING GAME**
- Whether the ground is clear at every stage position, including E beside M and 12 m south.
- Framing of V, W, D, S and the mirror camera, and whether S shows two live mirrors.
- Player collision with the new `homes` set.
- Mirror lighting and appearance with the layer rule.
- Frame-time and 4 ms build limits, which are chosen and unmeasured.
- Feel of the door press, rattle and knock.
