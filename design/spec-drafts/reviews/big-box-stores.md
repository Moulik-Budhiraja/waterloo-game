The draft spec is corrected and the checker passes ("Spec ready: 4 milestones"). It is 9,632 words and keeps all 18 checks. I traced everything in code and map data; nothing was run in the game.

I edited only `design\specs\big-box-stores.md`. The proof files below are under the project folder.

**Serious**
- **Fixture:** it stood outside the world limit (`src/geo.ts`). It is now a reversible test floor at 200 m height, east 240, south 460. All fixture poses and cameras were recomputed.
- **Doors:** the 1.53 m opening does not exist. The built sensor doors are 2.00 m clear in a 4.04 m bank, with their own sensing and timing. Without power, nobody can push them open (`src/things/exterior-door-family/operator.ts`).
- **Storeys:** the guessed value of 2 would have rejected T&T and Michaels. The rule now uses a survey, then `levels` (`public/assets/campus.json`).
- **Failure handling:** a failed `setup` stops every feature (`src/things/feature-modules/index.ts`). A rejected batch rolls back the whole area move (`src/things/world-streaming/index.ts`).
- **Dock check:** the services planner has no code and its spec accepts only its own building IDs, so check 10 uses a local rule (`design/specs/commercial-building-services.md`).

**Medium**
- **Harness:** timing, reload and multi-date checks could not run as written (`tools/things/capture-harness/schema.mjs`).
- **Walking speed:** it is 1.93 m/s, not 1.4 (`design/specs/player-controller.md`). Times were recomputed, and the check 13 route now avoids the lumber lane.
- **Michaels viewpoint:** it stood in a mapped parking stall, so I moved it (`public/assets/campus.json`).
- **Fallbacks that could not work:** `populate` (`src/stalls.ts`), `cart` (`src/shops-portico.ts`), `Room.shelf` (`src/room.ts`) and unlisted sign titles (`src/graphics.ts`).
- **Existing T&T features:** the draft missed its cart rows (`src/shops-portico.ts`), and its inner glazed line and checkouts (`src/shops-market.ts`).

**Low**
- `stage` lacked `snapshot` (`src/things/world-streaming/index.ts`).
- Unknown patches and slow listeners now have rules.
- The city audit now uses an offline manifest and removes duplicate rows (`src/things/building-classification`).
- Budgets are labelled unmeasured.
- Callers and tests were added.

**NEEDS A RUNNING GAME**
- Whether the raised floor supports the player, lights correctly and hides the scene.
- Baseline frame times, and whether the 2 ms and 4 ms limits and the draw budget are realistic.
- Actual door and walk times in check 3.
- Framing and visibility from every camera, including the shop floor at night.
- Clear standing room at the T&T and Michaels viewpoints.
- Whether reduced detail passes the pixel limit.
- Whether other features interrupt the clock skips in check 13.
