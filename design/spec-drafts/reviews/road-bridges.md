The checker passes ("Spec ready: 4 milestones"). The spec is 9,979 words. All 20 checks and 4 milestones remain. Only `design/specs/road-bridges.md` was edited, with nothing committed. I traced code and ran offline scripts on shipped data. The game was not run.

**Serious**
- Player headroom is the 1.74 m capsule, not 1.85 m, so the creek strip had standing room. Riprap now closes it (`player-controller/sweep.ts`, `safety.ts`).
- The 2 m grid cannot hold the deck plane. It now uses a `Grade` overlay plus a ground hole (`src/height.ts`, `ground-surfaces/index.ts`).
- One failed setup or streaming provider stops everything. A plain code-built bridge is now always present (`feature-modules/index.ts`, `world-streaming/index.ts`).
- Physics had no horizontal outdoor slab (`physics-and-ragdoll/world.ts`).
- Sight under a deck was always blocked, and `registerScene` cannot add a blocker (`perception/scene.ts`).
- Player position is not saved (`src/main.ts`).
- Check 11 exceeded sight range (`perception/senses.ts`).
- The harness could not run or time the described checks (`capture-harness/thing.ts`, `browser.mjs`).

**Medium**
- The Rev Road deck lies in one tile only (`campus.json` row 212).
- Packed rails need repacking (`world-streaming/local.ts`, `pack.mjs`).
- Ground names ignore levels (`environment-state/geometry.ts`).
- ION walls were partly buried and already carry a fence (`src/rail-bed.ts`, `ground.bin`).
- `Surfaces.surface` returns 8 over holes (`ground-surfaces/index.ts`).
- Residents don't seek shelter (`src/crowd.ts`). There is no helicopter, and officers' sight uses `Plan.floor` (`src/response.ts`).
- An existing open footbridge was missed (`src/city-bridge.ts`).

**Low**
- Wheelbase is 2.72 m, not 2.70 m (`physics-and-ragdoll/wheels.ts`).
- Navigation and ground-surfaces tests are in `tools/things`, not `tests`.
- The park player view now faces the northeast wall (`ground.bin`).
- 5,000,000 triangles is a chosen limit, not a measured one (`performance-budget.md`).

**NEEDS A RUNNING GAME**
- Whether leaves block any view, and how the bridges, creek opening and ION wall openings look.
- Added frame time against the chosen 0.4 ms and 1.0 ms limits.
- Whether automatic and full detail match within 2 of 255.
- Car body smoothness over joints, and the actual `jointCrossed` records.
- How rain, wet and snow edges look at the deck line.
- How the restored creek bank meets the surrounding ground.
