The checker passed (`Spec ready: 4 milestones`). The spec is now 8,683 words, up from 7,276. I edited only `design\specs\tree-serviceberry.md`, and everything below was traced in code or map data, not run.

**Serious**
- **Rain:** `effectiveTotals` rewrites all past rain when the sky is chosen by hand, so stains would jump. The spec now uses `totals` (`weather-system/index.ts`).
- **Load failure:** an error in `setup` stops every feature. Model failures are now caught before registration, and the host has no single-feature restart (`feature-modules/index.ts`).
- **Dependencies:** tree-framework, city-tree-inventory and winter-trees are unbuilt (no `src/things/` folders). The spec now says what milestone 1 needs from them.
- **Check 12:** the Kitchener tree has no ground tile, is outside the walkable world (`src/geo.ts`), and the "inspection rig" does not exist. It now uses a preview at Park.
- **Ground:** `groundRegion` returns nothing for unloaded tiles, includes covered faces and ignores buildings (`ground-surfaces/region.ts`). The recreation complex wall is 4.3 m from the stem, inside the 5.11 m crown (`campus.json`).

**Medium**
- **Flight:** it paints its own ground, so stains need a separate pass (`src/aerial.ts`).
- **Capture setup:** one date per case, no wind field, and `tree-serviceberry/ready` needs a registered adapter (`capture-harness/schema.mjs`, `thing.ts`).
- **Weather seed:** the case seed does not fix the rain history, so check 9 now uses `setRain` (`weather-system/thing.ts`).
- **Check 10:** it had no way to bind the test stain. I added `setStain` and errors for unknown keys.
- **`contributeFruit`:** it could not report later picks. I added `changed(ids)`.
- **Check 11:** the census now reads inventory records, because most cells have no ground.

**Low**
- `groundChanged` gives part IDs, not bounds, and does not fire on tile loads (`ground-surfaces/index.ts`).
- Raised decks get no stain, and ground-level wood shares concrete's code (`tools/surfaces.mjs`).
- The 96-triangle stain limit is now labelled chosen and unmeasured. Plain pavement at Rec could already need 72.

The named map rows, heights, cover codes and form and colour draws I rechecked were correct. I did not recount the city totals, or the 125 and 110 walkable-tree counts.

**NEEDS A RUNNING GAME**
- Whether the Park and Rec views are clear, including the bicycle rack in Pavement.
- Whether a clock pin updates the calendar within one take.
- The real polygon count under the Rec crowns.
- Stain flicker, and whether stains match between walking and flight.
- Frame time, draw calls and texture memory.
- Whether blossom, berries and stains look right.
