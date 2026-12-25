The checker passed: 5 milestones, 18 checks, 9,990 words. Only `design\specs\strip-plaza-buildings.md` was edited. Nothing was run in the game.

**Serious**
- No shared hook supports a raised outdoor walkway, and terrain would have buried the stairs. Milestone 1 now adds floor providers; treads are 0.56 m and ramps moved (`src/physics.ts`, `src/interiors.ts`, `src/vietnam.ts`).
- The capture harness has no mid-case controls, 72° camera or neutral scene, and replaces the clock. Setup, cameras and checks 3, 6–8 and 10–18 were reworked (`tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/thing.ts`).
- Ten providers have no code. Listing one in `requires` stops the whole game (`src/things/feature-modules/index.ts`).
- Rear doors and service zones contradicted the services spec, and the pilot has no truck lane (`design/specs/commercial-building-services.md`).
- Nothing reads the shelter ramp. Canopies must sit under `arch.group` or rain falls through (`src/main.ts`, `src/shelter.ts`).
- The material library has no stucco, stone or shingle (`src/things/material-library/catalog.ts`).

**Medium**
- Lights take candela, not lumens, and fade with twilight (`src/things/night-light-rendering/photometry.ts`).
- Broken parts were saved twice, and breaking a masonry post needs two contacts (`src/things/damage-model/model.ts`, `parts.ts`).
- `blocked release` was unhandled (`src/things/physics-and-ragdoll/service.ts`).
- Plazas were never in the skyline; `Architecture` needs a suppress hook (`src/city-skyline.ts`, `src/buildings.ts`).
- The 5.5 m limit rejected the spec's own 7 m anchors, and five Westmount shops went unlisted (`public/assets/campus.json`).
- All classified retail is 1961–1980 brick, so stucco families need observed evidence (`building-classification` data).

**Low**
- Shingle exposure is 0.149 m (`design/specs/roof-kit.md`).
- `northArcadeLimit` is defined in `src/plaza.ts`.
- Caller, tool and test lists were incomplete.
- Unknown zones, patch fields and damage profiles are now refused.

**NEEDS A RUNNING GAME**
- Whether A, B, C, S and U are clear of posts, signs and parked cars.
- Whether the stair and ramp walks are smooth; some treads clear the ground by only 5 mm.
- Which rear doors trees hide from R1 and R2.
- Whether the canopy edge gives the expected wet line.
- Whether 286.5 cd per bay looks right at night.
- Real frame time, draw calls and triangles, including the 2 ms and 4 ms limits.
- Whether reduced models pass the pixel test.
- `shops-nuri` and the other regression results, before and after.
