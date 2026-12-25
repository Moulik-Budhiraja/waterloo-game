The checker passes ("Spec ready: 8 milestones") at 9,996 words. All 32 checks remain. I traced everything in code and ran nothing in the game.

Spec: `design\specs\waterloo-masjid.md`. Proof paths below are under the project folder.

**Serious**
- No optional service lookups; a `setup` throw stops everything: `src/things/feature-modules/index.ts`
- Wrong harness names, clock control and reload assumptions: `tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/browser.mjs`
- Late `visit` gives no doors: `src/layout.ts`
- Basement is level 0 and needs new branches: `src/levels.ts`, `src/room.ts`
- No general support for outdoor steps or ramps: `src/physics.ts`, `src/vietnam.ts`
- Parked cars cannot change during play: `src/stalls.ts`, `src/aerial.ts`, `src/things/world-streaming/local.ts`
- Drawn people cannot be talked to or attacked: `src/crowd.ts`, `src/encounters.ts`
- Door sizes, paint and authorization: `src/things/exterior-door-family/fit.ts`
- Interiors load synchronously, at 42 m by default: `src/interiors.ts`
- Bad camera or start positions in checks 5, 9 and 12: `public/assets/campus.json`

**Medium**
- Term dates now come from the clock: `src/things/game-clock/calendar.ts`
- Suppressed walls would return with streaming: `src/things/world-streaming/local.ts`
- Register levels and basement zone key: `src/things/placement-data/decode.ts`, `tools/things/landmark-register/city.mjs`
- At most 53 parking places, not 57; 16 cars turned away, not 12: `src/stalls.ts`, `public/assets/campus.json`
- No mapped sidewalk; routes and walker counts recomputed: `src/things/navigation/index.ts`, `public/assets/campus.json`
- Floor is 8.905 m: `src/room.ts`
- Damage saving and duplicate keys: `src/things/damage-model/`
- Models cannot load KTX2: `src/things/asset-pipeline/index.ts`
- No prayer or floor-sitting clips: `src/things/character-animation/base.ts`
- Frame time needs the performance runner, not virtual time: `src/things/capture-harness/browser.mjs`
- School hours locked parents out (contradiction within the draft)

**Low**
- Lamp, hoop and bin are unmapped: `public/assets/campus.json`
- Painted-metal values: `src/things/material-library/`
- Gossip scope: `src/things/reputation-and-gossip/index.ts`
- Nothing drawn here beyond 485 m: `src/buildings.ts`, `src/city-skyline.ts`
- Budgets labelled chosen and unmeasured

**NEEDS A RUNNING GAME**
- Real parking count N
- Frame time, triangles and draws, with and without this item
- Cost of about 730 dated register rows
- Unblocked views from every pose, especially Wide
- Walking the steps, ramp and basement stair
- Hall and basement light levels
- Prayer timing against a recording, and voice levels
- The 1/255 distance comparison
- Whether resident promotion is invisible
- Damage surviving a page reload
