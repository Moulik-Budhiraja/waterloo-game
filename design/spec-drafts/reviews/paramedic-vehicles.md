The checker passed ("Spec ready: 8 milestones"). The spec is 9,994 words by `wc -w` and keeps all 25 checks. Nothing was run in the game. I checked code by reading it, and places, views, the schedule and some arithmetic with Node scripts.

**Serious**
- The test yard at (360, −150) lay across University Avenue West (`campus.json`). It is now Playing Field 2, (−756, −408), with new poses, views and test bays.
- Milestone 1 made units solid twice, and ground-level shapes would be refused on a slope (`physics-and-ragdoll/world.ts`, `service.ts`).
- Clock checks could not run: the harness pins time, and `GameClock.now()` ignores the pin (`game-clock/live.ts`).
- The hospital check needed buildings that depend on this item. It now uses test bays.
- Lab leases came in milestone 8, but checks 11 and 18 needed them earlier.
- The live-placement check stood against a parked unit. It has a new viewing place.

**Medium**
- The aisle claim ignored the player's fixed 0.30 m radius, so the box needs its own mover (`physics.ts`).
- Bad saves stay untouched and block saving for that session (`save-state/store.ts`).
- `requires` missed several services (`feature-modules/index.ts`).
- `loadLevel` can't read compressed textures (`asset-pipeline/index.ts`).
- Detail levels follow pixel size, not distance (`level-of-detail/policy.ts`).
- The worst view needs 180 draws, not 108. Unbatched bodies alone need 270.
- The reload check needs its own script, because the harness runner stops at a second page load.
- `walk.things.ready` comes before the models load, so checks now await `spawn`.
- Nobody could reach the box before crews exist. I added a chosen rule that doors are unlocked from 8:00 to 19:59.
- Unknown event kinds now throw, and event sending is capped at 32 per update.

**Low**
- The film formula is shader text and can't be called (`sign-face-generator/beams.ts`).
- The material library has no rubber (`material-library/catalog.ts`).
- Weather already coats still meshes, and moving ones share 32 slots (`surface-weather-layer/shader.ts`, `vehicles.ts`).
- The gap to the hall is 1.6 m, not 1.68 m.
- The cab roof can be climbed from the hood (`physics.ts`).

To save words I also trimmed some source notes and descriptions.

**NEEDS A RUNNING GAME**
- Whether the poses, YARD and text look right.
- Update time, draw counts, frame time and texture memory on Ralph.
- Whether units with separate numbers can share a batch.
- Rain and snow on parked bodies, and the shared 32-slot limit.
- Which pixel sizes pass the image comparison.
