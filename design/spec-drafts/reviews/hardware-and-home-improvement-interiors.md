The spec is corrected in place, and the checker passes ("Spec ready: 5 milestones"). It is 9,996 words by `wc -w`. I traced everything in code and ran nothing in the game.

**Serious**
- **Damage:** it is graded in damage points, not impulse, and one hit cannot break steel. I rewrote rack folding and check 11 (`src/things/damage-model/body.ts`, `parts.ts`, `model.ts`).
- **Keys:** key credentials cannot hold a copy error, and no room key or door reader exists. The error is now saved here, and checks 2 and 3 use a test lock (`src/things/inventory-and-ownership/graph.ts`, `rights.ts`).
- **Lumber:** hands refuse anything over 1.20 m, so check 9 now covers boards with and without the planned long carrier (`graph.ts`).
- **Startup:** a missing requirement or rejected setup stops every feature. A failed `accepts` drops later saves (`src/things/feature-modules/index.ts`, `storage.ts`).
- **Test time:** the date comes only from `when`. Reload, timing and clock skips moved to an ordinary page (`src/things/capture-harness/browser.mjs`, `src/things/game-clock/index.ts`).

**Medium**
- **Staff:** clerks and customers are test actors without city IDs, so they have no talk, memory or gossip (`src/crowd.ts`, `src/things/reputation-and-gossip/index.ts`).
- **Prices:** hardware rows do not exist, and new ones need `comparable` rows with a `basis` (`src/things/economy/prices.ts`).
- **Views:** I moved the garden pose, added a cabinet view and required racks to block the camera (`src/camera.ts`).
- **Fallback shelving:** `Room.shelf` stacks are 2.26 m high, so it is no substitute (`src/room.ts`).
- **Detail check:** it now uses the real `full` flag (`src/things/level-of-detail/index.ts`).
- **Paint:** the surface weather code has no paint or footprints, so this item draws them (`src/things/surface-weather-layer/service.ts`).

**Low**
- **Craft blank:** it is 310 × 50 × 20 mm (`src/things/crafting-system/catalogue.ts`).
- **Player bodies:** only one exists (`src/main.ts`).
- **Map:** it has no such shops, so check 16 uses test buildings (`public/assets/campus.json`).
- **Saw:** it now fits beside rack 1 without narrowing the cross aisle (spec arithmetic).

**NEEDS A RUNNING GAME**
- Whether every pose settles and every view is unblocked, on the fixture and the real map.
- Whether the camera behaves well in the aisles and growing house.
- Frame times, draw calls and triangles against the chosen limits.
- How a collapse of up to 24 pallets behaves and performs.
- Whether reduced detail stays within 2 of 255 of full detail.
- How the drawer, key, shaker and saw timings feel, and how their sounds carry.
