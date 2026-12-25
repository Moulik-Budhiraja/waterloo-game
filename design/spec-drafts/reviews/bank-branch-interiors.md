**The checker passed** ("Spec ready: 7 milestones"). The spec is **9,999 words** (`wc -w`) and keeps all 25 checks and 7 milestones. Nothing was run in the game.

Spec: `design\specs\bank-branch-interiors.md`. Proof files below are under the project folder.

**Serious**
- Harness cases have fixed cameras and can't call controls midway, so the item gets its own driver: `src/things/capture-harness/`
- A bound pane breaks in two punches, and thrown bodies don't damage it: `src/things/damage-model/connections.ts`, `impacts.ts`
- The player can't hold resident-model facts: `src/things/resident-model/index.ts`
- The door `access` hook is one overwritable slot: `src/things/door-handling/district.ts`
- Tellers made by this item can't be talked to: `src/crowd.ts`
- An `update` error permanently releases the feature: `src/things/feature-modules/index.ts`
- The vault view was blocked, and check 10's walk-away came too late to cancel: the spec's own geometry and timings

**Medium**
- SLC clear size is 10.483 × 7.173 m, which moved its plan and check 20: `src/student-rooms.ts`, `src/room.ts`
- A card tap already exists (0.35 s contact): `src/things/door-handling/admission.ts`, `card.ts`
- Doors shut 3.6 s after resting open and stop at contact: `src/things/door-handling/hinge.ts`
- Mount functions are exports with no detach: `src/things/door-handling/mounts.ts`
- CIBC also appears in the phone directory: `src/things/phone-network-and-numbers/v1.ts`
- The SLC refit could shift saved damage, random draws and patron IDs: `src/library.ts`, `src/room.ts`
- Arbitration doesn't cancel on movement: `src/things/interaction-arbitration/index.ts`
- Tenancy accepts no assumed hours: `design/specs/commercial-unit-tenancy.md`
- Checks 4, 16, 17 and the reload check couldn't be set up as written: `src/things/door-handling/qa.ts` and plan geometry

**Low**
- Unknown damage profiles become masonry with a warning: `src/things/damage-model/`
- Grip modes are a closed list: `src/things/held-props-and-grips/profiles.ts`
- The hall-floor support wording was wrong: `src/things/player-controller/support.ts`

**NEEDS A RUNNING GAME**
- Whether the vault is visible past the tellers with the normal camera (check 11)
- Reach and line of sight to the teller's card reader
- Player support and camera behaviour on the y = 100 hall floor
- Frame time, draws, triangles and texture memory (limits are chosen, never measured)
- Whether reduced detail matches full detail
- How the design kits and night lighting look
- SLC baked lighting and walking clearance after the refit
