The checker passed (`Spec ready: 6 milestones`) at 9,998 words, with all 30 checks kept. I edited only `design\specs\clothing-and-shoe-store-interiors.md`. Everything was traced in code; nothing was run in the game.

**Serious**
- The fitting view couldn't work: the chase camera overrides it and the room is one merged mesh (`src/camera.ts`, `src/main.ts`, `src/interiors.ts`).
- One rejected setup stops every feature, and none of the eight dependencies is installed. I rewrote the fallbacks (`src/things/feature-modules/index.ts`).
- Shoes were hidden by the curtain. I raised the hem to 0.30 m and added a low camera (sight geometry).
- The gate posts can be walked around; now stated and tested (`src/shops-west.ts`).
- Test setup now uses real harness fields (`tools/things/capture-harness/schema.mjs`).
- Clerks stand still today, so their movement now uses navigation, and new patrons no longer shift IDs (`src/crowd.ts`).
- Rack changes must precede room rendering. Curtains now block sight, and light maps are rebaked (`src/interiors.ts`, `src/camera-mesh.ts`, `tools/lightmaps.mjs`).
- Check 21's 240 s give-up was unreachable, as the longest wait is 210 s (spec arithmetic).

**Medium**
- `findSize` covers one branch, so the spec uses Stock `find` (merchandise and stock specs).
- The hoodie feature only recolours (`src/eng-hoodie.ts`).
- Gossip carries only the shove story, so I removed the neighbour's remark (gossip code).
- Size reasons are now a request to Clothing, with a fallback (`clothing-layer-system.md`).
- The mirror must show the player's model in its own pass (`src/optical-frames.ts`).
- Batch returns could use stale revisions (`src/things/inventory-and-ownership`).
- Cash totals differ from card totals (`src/things/economy/prices.ts`).
- Mannequins were out of view, the common mirror had no position, and Zacks has no stockroom door (`src/shops-west.ts`).
- Unknown events now throw, and listeners only queue work (design rule).
- Mirror cost is now labelled unmeasured.

**Low** (spec geometry, `src/shops-west.ts`)
- Defined floor area A.
- Moved a mirror clear of the seat.
- Separated the 0.29 m body radius from the chosen 0.35 m margin.
- Corrected check 15's points, check 3's return and the route test.

**NEEDS A RUNNING GAME**
- Whether each player, low, display and wide view is clear and correctly lit.
- Whether the fitting view hides neighbours without clipping hands.
- Actual mirror cost, the 0.25 ms processor allowance and the whole-frame budget.
- How the curtain timing feels.
- Light and perception readings after the rebake.
- Residents' routes and queueing.
