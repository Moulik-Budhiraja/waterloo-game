**The checker passed.** The spec has 9,989 words. Only `design/specs/culverts.md` changed. All 22 checks and 6 milestones remain. I traced code and ran two Node map scripts, but no tests and no game.

**Serious**
- Daylight and lamps are already merged, so the darkness factor goes inside `environment-state/service.ts`.
- Sight and camera ignore registered bodies, so walls become `outdoor` lines (`perception/scene.ts`, `physics.ts`).
- Barrel floors in `deckAt` would drop road users into the barrel (`ground-surfaces/index.ts`, `layout.ts`).
- `wet` takes no height, so it stays false over barrels (`physics.ts`).
- Removing the spillway bars left stone and a collision line across the mouth (`park-weir.ts`).
- `pits` cuts only the first opening and misses fine creek cells (`excavation.ts`, `terrain.ts`).
- Routes and residents' eyes use road height (`navigation/index.ts`, `perception/thing.ts`). Check 17 now uses fixed probe poses.
- `go` puts the student on the road, so pose I needs a fixture (`capture-harness/browser.mjs`).

**Medium**
- The body is 1.74 m tall, so 1.90 is only a chosen class limit (`player-controller/cast.ts`).
- Steps are limited to 0.20 m (`player-controller/support.ts`). I repeated the reachability search on the shipped ground.
- Overlapping bodies are refused (`physics-and-ragdoll/service.ts`).
- World streaming cannot hold a page (`world-streaming/index.ts`).
- The player's position is not saved (`creeks-and-streams.md`).
- Milestone 1 checks used controls that were due later. Reloads and failures now suit the harness (`capture-harness/run.mjs`).
- A fixed camera cannot fly through the tunnel (`capture-harness/schema.mjs`).
- The car check needs the creek item to remove its `waterline` solids first (`physics-and-ragdoll/world.ts`).

**Low**
- IDs must be lower case, and `conflict` is not a row status (`placement-data/decode.ts`).
- Today's only officer is scripted for two street cases (`response.ts`).
- The bend input is now 33 px (`camera.ts`).

**Open between drafts:** `road-bridges.md` gives Kitchener rows 836 and 912 to this item, but the counts here leave them out. The spec says to settle that first.

**NEEDS A RUNNING GAME**
- Whether the creek item's finished bed matches the feet heights in the pose table. The shipped ground at W is still about 1 m higher.
- Whether sloped banks, headwalls and terrain meet without gaps or slivers.
- Whether the camera stays inside the barrel through a full turn and at the bend.
- Walking time, and car handling on the barrel floor.
- How readable the 0.02 minimum light is, and how the echo sounds.
- Triangles, draw calls, frame time and memory. All budgets are chosen, not timed.
