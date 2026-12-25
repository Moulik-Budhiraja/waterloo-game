The library fittings spec is corrected and passes the checker ("Spec ready: 3 milestones"). It is 9,999 words, with all 12 acceptance checks kept. I traced everything in code and room data; no check has been run in the game.

**Serious**
- A failed setup stops the whole game, so loads now fail per floor: `src/things/feature-modules/index.ts`
- The room hook ran too late, and Porter and Davis build every storey at once: `src/interiors.ts`
- Test time, setup order and feature updates were wrong: `src/things/capture-harness/browser.mjs`, `src/main.ts`
- Shelved books cannot all be inventory units, and `take` records a theft: `src/things/inventory-and-ownership/`
- `circulate` is a toggle, and the course offer hides every Davis shelf: `src/learning.ts`
- Gates can be walked round, and Davis posts have no collision: `src/porter.ts`, `src/davis-atrium.ts`
- Pose D stood too close to a table: room collision data
- Perception does not listen for events; the kit must call it: `src/things/perception/`
- Triangle use exceeds the default share: `design/specs/performance-budget.md`

**Medium**
- First page input is at 0.765 s, not 0.45 s: `src/life.ts`
- Print prices do not exist: `src/things/economy/prices.ts`
- Steel, laminate and paper names throw: `src/things/material-library/`
- Models need three detail levels: `src/things/asset-pipeline/index.ts`
- Books cannot be thrown today: `src/things/physics-and-ragdoll/product.ts`
- Commits need `ctx.checkpoint()` to save promptly: `src/things/save-state/store.ts`
- Gate work overlaps another draft: `design/specs/alarm-and-security-hardware.md`

**Low**
- Left click and "Hands full" are new behaviour: `src/main.ts`, `src/life.ts`
- The indoor view is about 68°, not always 75°: `src/camera.ts`
- Test names corrected: `tests/`
- The `referenceReady` comparison is unbuilt: `design/specs/art-reference-set.md`

**NEEDS A RUNNING GAME**
- Frame time and the old-shelf baseline at pose E, on laptop and phone
- Whether reduced detail passes the pixel comparison at 3 m or needs 6 m
- Inventory save size and commit time over 100 takes
- Actual impact of a thrown 0.66 kg book
- Framing and appearance of poses A to E
- Loudness of the beep and gate alarm
- Feel of the reach, input buffer and low-shelf book movement

Separately, the Davis library outline, including which stairs and lifts are inside, needs a site survey.

Spec: `design\specs\library-fittings-kit.md`
