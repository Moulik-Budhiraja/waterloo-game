The checker passed on `design\specs\wall-decor-and-personal-items.md` ("Spec ready: 9 milestones"). It is 9,996 words, with all 28 checks kept. Everything was traced in code; no check was run.

**Serious**
- No mirror service exists. The spec now uses a shared `src/mirrors.ts`, still to be written, that works for the main camera only (`src/eng-court.ts`, `beds-and-bedroom-furniture.md`).
- The test room's uneven ground would have blocked every check, so setup now masks it and adds a floor (`ground.bin`, `exterior-door-family/qa.ts`, `physics-and-ragdoll/world.ts`).
- One failed setup or missing required module stops every feature and the map (`feature-modules/index.ts`).
- Theft is not noticed automatically. It now sends a perception sample, with real resident `p0001` as witness; gossip carries only the shove story (`perception`, `inventory-and-ownership/rights.ts`).
- Pieces must be issued before being taken, using current revisions, whole millimetres and a 1,200 mm hand limit (`inventory-and-ownership/graph.ts`, `rights.ts`, `index.ts`).
- Real punches deal 20 dose and carry no impulse, and falls would have been charged twice (`src/connections.ts`, `damage-model/impacts.ts`).
- Population counts could not be reproduced without the draw names, which are now stated (`population.json`, `material-library/catalog.ts`).

**Medium**
- Detail levels switch by pixels, and mixed batches use full detail (`level-of-detail/policy.ts`, `index.ts`, `court.ts`).
- Checks now use the harness's `when`, `seed` and `sky`. Performance runs in an ordinary page, because the harness replaces `performance.now` (capture harness).
- Repairs have no price, and unknown damage profiles silently become masonry (`damage-model/model.ts`).
- Budgets are now labelled chosen, not measured.

**Low**
- The clock gives minutes, not hours (`game-clock`).
- The appearance field is `brows`, and records have no birth years or move-in dates (`population.json`).
- Only the player hears sounds (`audio-system`).
- No wishlist item depends on this one (`design/wishlist`).

**NEEDS A RUNNING GAME**
- Whether the views in the test room are clear
- Whether the player and cube appear in the mirror where calculated
- Whether fallen pieces rest properly on the added floor
- Whether a real punch reaches the hung frame
- Whether `p0001` sees the theft in the room's light
- Actual frame time, draws, photo rendering and loading costs
- Whether reduced detail stays within 2 of 255
