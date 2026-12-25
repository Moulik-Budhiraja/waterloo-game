The spec checker passed ("Spec ready: 12 milestones"). The draft is now 9,977 words, with all 36 checks and 12 milestones kept. Nothing was run in the game. Poses, counts and driving figures come from Node scripts.

**Serious, corrected**
- Body numbers 130–148 collided with sports cars 140–161 (`sports-and-performance-cars.md`). They are now 162–180.
- The player already carries 5.9 kg, so three units broke the 20 kg limit (`inventory-and-ownership/graph.ts`). I added a `lift` field beside `reach`.
- Units are now created by serialised `issue` commits, not `register` (`inventory-and-ownership/index.ts`).
- Swapping van walls for open doors made streaming treat the van as moved (`world-streaming/local.ts`). Walls now stay, and aim points sit outside the doorway (`interaction-arbitration/geometry.ts`).
- Someone behind a player facing into the bay cannot be a witness (`perception/actions.ts`). Evidence is now sampled twice.
- No bystander stops after a theft, so that claim is gone (`city-state.ts`).
- The 1,000 kg reference load exceeded the 40% clamp (`vehicle-handling-physics.md`). It is now 850 kg, with times and stops recomputed.

**Medium, corrected**
- Held units need their own grip profiles, drawn meshes and hooks, and `long` also needs `profiles.ts` (`held-props-and-grips/profiles.ts`, `loose.ts`).
- Any held unit blocks entering a car (`player-activity-state`).
- Check poses 6, 25 and 26 missed their targets (`src/camera.ts`, `interaction-arbitration/index.ts`).
- Check 35 now moves the player first, because cars draw around them (`src/main.ts`, `motors.ts`).
- Units overhung the shelves (draft's own sizes). Shelves are now 0.406 m deep, and `S1`–`S3` are reachable.
- Punches do not break car windows (`damage-model/world.ts`).
- The lab's `place` takes no mass (`car-lab.ts`).
- Reload checks need their own Playwright script (capture harness).
- Detail levels switch by pixels, not metres (`level-of-detail/policy.ts`).

**Low, corrected**
- The material library has no paint or rubber (`material-library/catalog.ts`).
- `requires`, changed files and test names were incomplete (`src/things`, `tests`, `tools/things`).
- Test vans' saved rows also vanish on reload (`world-streaming/local.ts`).

**NEEDS A RUNNING GAME**
- Frame time, draws, triangles and memory
- Pixel limits for level swaps (123 and 40 are starting values)
- Whether reaching into the bay and the ladder-on-shoulder pose look right without clipping
- Whether a second evidence sample finds witnesses often enough
- Lettering legibility, rust, snow and body silhouettes
- Loaded and empty driving feel, and the crash speed that frees the ladder
