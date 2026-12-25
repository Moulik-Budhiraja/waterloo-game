The checker passes: "Spec ready: 4 milestones". The spec is 9,983 words by `wc -w`, with all 16 checks and 4 milestones kept. I only read code and data, and ran no game. Paths are relative to the project folder.

**Serious**
- **Keats Way refuge:** it sits 4.1 m off the game's road line, and both authored drives pass on the same side of it. The spec now moves the curbs, paint and drives 20 and 21 together (`public/assets/campus.json`).
- **Drives:** they cannot move at run time, so the Keats change ships in the built release (`src/traffic.ts`).
- **Startup:** one failed `setup` or missing requirement stops the whole game. Optional owners cannot be read with `ctx.get` (`src/things/feature-modules/index.ts`, `src/main.ts`).
- **Loading:** a rejecting provider blocks travel, and the 45 s limit is real time (`src/things/world-streaming/index.ts`, `src/things/ground-surfaces/atlas.ts`).
- **`stageGround`:** it cannot move an edge today (`src/things/ground-surfaces/refresh.ts`).
- **Cracks and patches:** the "existing wear mask" does not exist (`src/things/material-library/catalog.ts`, `shader.ts`).

**Medium**
- **Current-map length:** it is 9,770 m, not 9,687 m (`src/geo.ts`, city road layer).
- **Class:** parts of Old Post, McDougall and Craigleith are Local Street, and part of Wes Graham is Private (city layer). The Old Post and Pommel tests must therefore pass unchanged.
- **Obstacles:** catch basins and street-name signs were missing, and the Old Post counts were wrong (`campus.json`).
- **KEATS-STOP:** the pose stood in the road, and its stop position was wrong. It is now on the sidewalk.
- **Timing check:** it used a clock the harness freezes (`src/things/capture-harness/browser.mjs`).
- **School traffic weight:** it now goes through the real `override` hook (`design/specs/traffic-population-mix.md`).
- **Test controls:** the QA controls the checks need are now assigned to milestones.

**Low**
- Eight streets, not seven, have 7.8 m stretches.
- The Albert row range is corrected.
- `west-connector`, `traffic`, `home-life` and the Keats Way lane test are now named.

I kept 2,345 vehicles a day because `design/specs/traffic-population-mix.md` owns it. Today's city data gives about 2,332.

**NEEDS A RUNNING GAME**
- Whether trees hide any camera target, including the one near stop 3153.
- Frame-time baselines at all nine poses.
- Triangle counts for the new edges, cracks and refuge.
- Whether reduced detail stays within 2 of 255.
- How cracks, tapers and the Keats curb shift look.
- Whether cars clear the refuge after the drives move.
