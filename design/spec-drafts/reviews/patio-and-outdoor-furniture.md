**Checker: passed** ("Spec ready: 6 milestones"). **Word count: 9,989.** All 25 checks and 6 milestones are kept. Nothing was run in the game; every correction was traced in code. To fit the limit I also trimmed wording and dropped size figures from the references that the model table already holds.

**Serious**
- Unbuilt services were described as existing. They are now marked, with fallbacks; until lots exist, all 1,216 homes wait (`src/things/`, `design/wishlist/buildings-generic.json`).
- A setup error stops every feature and the map (`feature-modules/index.ts`).
- No resident can do furniture jobs today, so a QA resident is specified (`src/yard-life.ts`, `src/crowd.ts`).
- No cold or warm pose exists (`temperature-and-comfort`).
- Check 4 stood in a stone block; it now stands 1.073 m from the chair (`src/west-united-site.ts`).
- The raised test stage had no floor (`src/physics.ts`, `src/vietnam.ts`).
- Check 8 walked the player through the chair; both now move at 0.768 m/s.
- The triangle budget left out shadows and the cylinder. It is now 97,520 on laptop and 49,820 on phone, with fewer far pieces (`performance-budget.md`).

**Medium**
- Draw calls are 11, not 5 (`material-library/index.ts`).
- The wicker weave needs its own material (same file).
- Loose-piece physics already exists; friction needs a pair override (`physics-and-ragdoll/service.ts`).
- Surface weather allows one owner per channel (`surface-weather-layer/service.ts`).
- Heat costs a `steel` cylinder no condition points (`damage-model/parts.ts`).
- Check 6 now reopens from 0.265 rad.
- Check 10 needs the portion on the grate (`furniture-interactions.md`).
- Check 18 needed people to carry the pieces.
- Check 24 used a static cost as a live reading (`asset-pipeline/index.ts`).
- Check 25 now restarts the whole host (`src/main.ts`).
- Clock pin, ready signal and time step corrected (`game-clock/live.ts`, `src/main.ts`).
- Gust rules, save fields and refusal of unknown kinds added.

**Low**
- Added missed parasols, indoor grills and hand umbrellas (`park-beaches.ts`, `nuri.ts`, `city-court-north.ts`, `held-props-and-grips`).
- Added five existing yards to keep clear (`yard-life.ts`).
- The unchanged-test list grew from 9 to 14 (`tests/`).

**NEEDS A RUNNING GAME**
- Standing and sitting on the raised stage.
- Framing and clear views at every pose, including check 4.
- Real draw calls, triangles, time and memory on both devices, and the densest real view.
- Pushing, sliding and tipping under the real physics solver.
- How rain looks under a canopy.
- Pixel equality of reduced detail and its shadows.
- Restarting while a cell loads.

File: `design\specs\patio-and-outdoor-furniture.md`
