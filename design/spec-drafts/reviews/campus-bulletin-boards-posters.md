The draft is corrected in place. The spec checker passes ("Spec ready: 4 milestones") at 9,996 words. Everything was traced in code and data; nothing was run in the game.

**Serious**
- **Missed boards:** E2's private `notice` adds 20 boards (`src/eng-two-foyer.ts`), and there are two one-off panels (`src/health-commons.ts`, `src/psychology-teaching.ts`). Four planned E2 boards were duplicates. The total is now 167 boards, 5,518 slots, 61 floors and 35 buildings, with dependent counts recomputed.
- **Live floors:** several floors and buildings stay loaded together, not just the player's (`src/interiors.ts`). Loading rules, detail levels and budgets are rewritten.
- **Old SLC paper:** it would have drawn over the new paper until milestone 3. It now goes in milestone 1 (`src/things/feature-modules/notices/index.ts`).
- **Startup:** one feature's setup error stops them all (`src/things/feature-modules/index.ts`), so page loading can no longer block or fail setup.
- **Hits on paper:** the damage model has no board part (`src/things/damage-model/impacts.ts`). The spec now provides `strike` for later items to call.

**Medium**
- **Checks that could not be set up:** capture adapters have no custom controls (`src/things/capture-harness/thing.ts`), so milestone 1 adds `walk.boards`. `walk.freeze()` stops the whole frame loop (`src/main.ts`).
- **Clock:** `now()` ignores pinned time, and pins send no events (`src/things/game-clock/live.ts`).
- **West boards:** the heading hangs in front of the cork, so they hold three rows, not four (`src/west-furnish.ts`).
- **Reading sheet:** the mip level was wrong, and compressed pages cannot be copied into RGBA.
- **Texture loader:** nothing uses `KTX2Loader` today, so its transcoder must ship.
- **Texture limit:** now 64 MB (chosen).

**Low**
- The code search now skips dated `findings` records.
- Random-draw counts are stated per board function (`src/academic-space.ts`, `src/west-furnish.ts`).
- The texture-growth check no longer uses `walk.info()`, because room lights cache 24 maps (`src/lighting.ts`).
- Residence door boards are marked out of scope (`src/west-college.ts`).

**NEEDS A RUNNING GAME**
- Whether the 21 new boards cover a sign, window, switch or door swing.
- Whether the 13 run-sheet matches, inferred from building and floor, are the right boards.
- Frame cost, layout time, draw calls, and how many nearby flat floors load at once.
- Whether the 8 m/9 m detail change and the sharp-sheet swap are visible, and whether the 4-in-255 tolerance holds.
- Paper lighting, flicker, clipping and readability at the four poses.
- Real save sizes and texture memory.

Spec: `design\specs\campus-bulletin-boards-posters.md`

`queue\STOP` exists and contains "stop". It was not part of my instructions, so I left it alone.
