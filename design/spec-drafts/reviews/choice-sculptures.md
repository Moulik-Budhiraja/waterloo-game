The checker passed: "Spec ready: 5 milestones", exit code 0. The spec is 9,989 words by `wc -w`. I traced everything in code and Node; nothing was run in the game.

**Serious**
- Snow check: a set `snowDepthM` whitens upright faces too, so the check could not pass. It now uses `sky` Snow only (`src/things/surface-weather-layer/shader.ts`).
- Deleting the bench row would renumber 146 later benches and tables, shift umbrellas and break two audits. The row now stays but is not drawn (`src/site.ts`).
- The seat was offered from beside and behind, through the steel. Milestone 2 now adds a `front` limit (`src/life.ts`; `src/actions.ts`).
- A running jump reaches 1.26 m and cleared the 1.00 m guard. The guard is now 1.35 m (`src/things/jump-and-landing/arc.ts`).
- Check 8 needed a moving fixed camera, which the harness lacks. It now uses a follow camera (`src/things/capture-harness/browser.mjs`).
- The 36 per cent light tests would have read tone-mapped pictures. They now read linear pixels (`src/things/exposure-and-tonemapping/qa.ts`).

**Medium**
- The page provider also needs `rollback` and `snapshot` (`src/things/world-streaming/index.ts`).
- The game reads packed pages, so moving the tree needs a new build (`tools/things/world-streaming/pack.mjs`).
- `bind` overwrites the steel's roughness, so only the pad is bound (`src/things/material-library/index.ts`).
- Only the round cap leaves room to stand on its pad, so three pad-floor checks moved to Node (`src/things/player-controller/support.ts`).
- The shadow filter cannot be changed for one material (`src/main.ts`).
- Models must not go in `site.group`, or the hood counts as a roof (`src/shelter.ts`).
- The rear camera for `choice-4` stood in a pine, so I moved it (`src/canopy.ts`).
- (−600, 0) is water. The check now uses (−600, 40) (`public/assets/campus.json`).
- `reviewed.json` must not be edited (`tools/things/movement-test-courses/README.md`).

**Low**
- The sun is 35.2° high, not 36°, so the shadow is 1.70 m long (`src/weather.ts`).
- I added harness limits: eight cameras, an outside output folder, no failed requests (`tools/things/capture-harness/schema.mjs`).
- The check 20 walk now follows the mapped path (`campus.json`).

**NEEDS A RUNNING GAME**
- Whether the 5 × 5 shadow pattern shows or jumps as the player walks.
- Whether the veil shimmers, and whether lower detail matches within 1 of 255.
- Whether the seated body touches the boards and clears the steel.
- How the thrown ball and the running jump behave against the walls.
- Update time, snow and night appearance, and likeness to the photographs.
