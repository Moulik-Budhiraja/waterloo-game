The checker passed (`Spec ready: 4 milestones`) and the spec is 8,098 words. I edited only `design\specs\tree-eastern-white-cedar.md`. Everything was traced in code or map data; nothing was run in the game.

**Serious**
- The phenology record needs five `provenance` strings; one throws. `src/things/seasonal-phenology/profiles.ts`
- City trees had no route to neighbour clipping planes. `design/specs/tree-framework.md`, `design/specs/city-tree-inventory.md`
- The cedar registers after the inventory starts, so matching trees must restage. `src/things/feature-modules/index.ts`
- A restart clears the clock pin, fixtures and staged trees; the restore order is now given. `src/things/capture-harness/thing.ts`, `src/things/game-clock/thing.ts`
- The failed-Twin check would have ended the take. `tools/things/capture-harness/run.mjs`
- Old sprays chosen by calendar year moved every gap on 1 January, contradicting check 8. The draft itself proves this.

**Medium**
- The Clump cameras looked through another tree's crown, so they moved. `public/assets/campus.json`
- The Lake tree is not alone, and Near stood inside a neighbour's crown. `public/assets/campus.json`
- Player-view `draw` returns no picture, and `prime` replaces the timer; checks 12 and 13 were rewritten. `src/things/capture-harness/browser.mjs`
- Phenology notifies on every clock change, makes no first call, refuses duplicate owners and swallows listener errors. `src/things/seasonal-phenology/index.ts`
- There is no feature list to edit. `tools/things/feature-modules/catalog.mjs`

**Low**
- Cone opening now follows the record's window and autumn shift. `src/things/seasonal-phenology/curves.ts`
- Clipping planes are 1.474 and 1.429 m. `public/assets/campus.json`
- Check 8 needs two pins, because a pinned clock does not run. `src/things/game-clock/live.ts`
- Lake to Hill is 238 m, so the full flight plays; reduced motion must be off. `src/aerial.ts`, `src/main.ts`

**NEEDS A RUNNING GAME**

These also need `tree-framework` and `city-tree-inventory`, which are not built.
- Whether crowns, bark and sprays read as cedar, not spruce or hedge.
- Whether grouped crowns lace without a visible cut.
- Whether the Clump, Lake, Near and Hill views are clear in the drawn scene.
- Whether the Lake outline reads against its neighbouring conifers.
- Frame time, draw calls and memory, including the chosen ten-minute update step.
- Whether the reduced-detail trees match, including during the flight.
- Whether the walk into the trunk stops at the traced 0.78 m.
