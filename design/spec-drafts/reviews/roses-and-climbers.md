The spec checker passes (`Spec ready: 6 milestones`) and the spec is 9,995 words. All 26 checks remain. I corrected `design\specs\roses-and-climbers.md` by tracing code and data only; nothing was run in the game.

**Serious**
- Evidence walls were mostly window glass. Physics moved to edge 25 and Health Services to edge 29; the General Services ivy is now a low band (`src/buildings.ts`).
- `clearSpans` ignores windows, so 33 clematis and 45 climbing roses are now rejected (`src/city-homes.ts`).
- The 900 J trellis rule could not work. It is now dose 6, with a solver body and damage states this item saves itself (`src/things/damage-model/model.ts`).
- A setup error would stop every feature and the map, so the item now catches its own (`src/main.ts`).
- The old Life Centre ivy shares a mesh with its bed and must be split out first (`src/life-court.ts`).
- Several poses were blocked, inside buildings or badly placed: checks 2, 5, 6, 11, 17, 19, 22 and 24 (`campus.json`, collider data).

**Medium**
- `climberQA` cannot attach to `walk` during setup, so it is now a global with its own on/off control (`src/things/sign-face-generator/thing.ts`).
- A pinned clock never advances, so checks 10 and 21 step it hourly.
- `walk.info()` combines main and shadow passes and gives no memory bytes (`src/main.ts`).
- The asset loader cannot read KTX2 textures, so Milestone 1 delivers one (`asset-pipeline`).
- Leaves counted as attached in January; attachment now also needs growth (`seasonal-phenology`).
- Unbuilt services are now labelled, with fallbacks.

**Low**
- The collider value is a radius, not a thickness (`src/physics.ts`).
- Harness cameras use 56°, not 55°, and absolute heights (`capture-harness`).
- Profile keys carry the owner's name (`seasonal-phenology`).
- Physics wall cost is now 72,240 triangles, and the street total is 207,505.
- Draw, memory and growth limits are marked chosen and unmeasured.

**NEEDS A RUNNING GAME**
- How the evidence walls and every camera view actually look.
- Whether traffic cars hit a registered trellis body.
- Whether the bed rim hides the lowest Life Centre leaves.
- Real draw, memory, growth and main-thread costs on Ralph.
- Which reduced detail levels pass the pixel comparison, and at what distance.
- Final published counts after the ground and nearby-collider tests.
