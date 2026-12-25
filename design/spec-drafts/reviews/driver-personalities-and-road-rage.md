**The checker passes** (`Spec ready: 7 milestones`). The spec is **9,992 words**, with all 24 checks, 7 milestones and every hook kept. I corrected it by reading code only; nothing was run in the game.

File: `design\specs\driver-personalities-and-road-rage.md`

**Serious**
- `traffic-driver-ai` was treated as built, but has no code. The player also has no horn or indicator (`src/traffic.ts`, `src/motors.ts`).
- Holding the car left the driver drawn in the seat and open to "Pull driver out". The exit now uses a stored car (`src/cabins.ts`).
- The angry driver could not be selected or talked to. They now use `crowd.guidance`, not `encounters.active` (`src/crowd.ts`, `src/connections.ts`).
- The shipped return ignores this driver and stops while the player drives (`src/cabins.ts`).
- One setup error stops every feature and the map (`src/things/feature-modules/index.ts`).
- Check 22 would have tested no styles, because the test builds a bare `Traffic` (`tests/traffic.test.mjs`).

**Medium**
- Fights needed a full `Reaction` row, because `respond` is private (`src/encounters.ts`).
- The failed-save rule was wrong; it now follows `commit` results (`src/things/resident-model`).
- Horn memories are never trimmed, so save growth must be measured (`src/things/perception`, `resident-model`).
- Save checks need a same-context reload, and timing cannot use the harness (`tools/things/capture-harness/browser.mjs`).
- One door slot is shared by all exits (`src/cabins.ts`).
- Checks now name their missing test controls: horn, siren, player car and dated offences.

**Low**
- Trait hash formula: the wrong form gives 247 aggressive drivers, not 289 (`public/assets/population.json`).
- Saturday 02:30 demand gives about 0.5 impaired drivers loaded (`src/traffic-hours.ts`).
- Sight and face limits (`src/things/perception`).
- Stored cars show no lamps, and `blinker` lights one side only (`src/motors.ts`).
- Unknown offence kinds and event names now throw.

**NEEDS A RUNNING GAME**
- RUN, LOT and PHILLIP standing points and cameras against collision, since `three` is not installed here.
- Whether the arm, head tilt and weaving are visible from the chase camera.
- Door, walk and roof-slap clearances at LOT, and whether the conversation panel opens beside the car.
- Save growth and commit time over ten minutes of horns.
- Frame cost with 780 drivers, and stop-line counts with styles on.
- Feel timings against GTA V footage.
