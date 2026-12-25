**Checker:** passed (`Spec ready: 3 milestones`). **Word count:** 8,735. I edited only `design\specs\neighbourhood-variety-control.md`. I ran no acceptance checks; everything was traced in code and map data.

**Serious**
- The Dawson player pose is outside the walkable world, so the harness rejects it. Checks 3, 4 and 9–13 now use reachable or fixed-camera views (`src/geo.ts`, `tools/things/capture-harness/schema.mjs`).
- The Lions Gate pose could not see the changed front, and the Westmount pose put the outer rows at or past the frame edge. Both were replaced (`public/assets/campus.json`).
- `lookBlock(l.b.city)` has no ID to look up; it now takes the block (`src/city-data.ts`).
- The time format was invalid (`schema.mjs`), and a page reload aborts a harness run (`run.mjs`). Check 11 now uses a separate browser script.
- The looks switch, field masks and model redraw were treated as existing. Milestone 2 now delivers them (`src/buildings.ts`).
- `collective` means group quarters, not shared ownership. Replaced with sourced `sharedWork` entries (`design/specs/building-classification.md`).

**Medium**
- The observed-wall rule wrongly marked ordinary terraces as observed (`tools/city-map.mjs`).
- `Buildings.make` is `Architecture.make` (`src/buildings.ts`).
- Brick heads are never solid (`src/room.ts`), and trim is drawn on all qualifying walls (`src/city-homes.ts`).
- The shell generator and palettes were described as if built; they are specs only.
- A setup error stops every feature, so the table now sits in its own module, with guards for bare builds (`tools/build.mjs`).
- The map has 152 named road chains; the draft's 107 are those with homes. Roads carry no city (`campus.json`).
- The image sheet needs orthographic drawing and object hiding, which the harness lacks. Milestone 3 now delivers both.

**Low**
- The six changed houses have no far outline (`src/city-skyline.ts`).
- Two garage colour pairs fall below the 5.0 threshold (`src/city-homes.ts`).
- The bungalow rule exists only in an unaccepted trial spec (`design/evals/runs/2026-12-19-run1/specs/house-postwar-bungalow.md`).
- Added missing callers, tests and classification field names. Labelled limits as chosen or unmeasured.

**NEEDS A RUNNING GAME**
- Whether poles, fences, parked cars or foliage block the six views, and whether the four player poses are accepted.
- Whether each trim change covers 0.5% of its facade; the smallest brick head is estimated at about 1%.
- Near versus middle detail colour differences, and pixel noise on unchanged houses.
- Equal draw calls, and the real triangle rise including shadows.
- Whether door and trim differences are visible at Westmount distances.
- Command run times, which also need `node_modules` installed.
