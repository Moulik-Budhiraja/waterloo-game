The spec checker passes ("Spec ready: 3 milestones") on `design\specs\bar-counters-and-taps.md`. The spec is 9,998 words by `wc -w`. Everything below was traced in code or Node, not in the running game.

**Serious**
- `Lean` lost to the drink sale and seats on priority (`src/things/interaction-arbitration/index.ts`, `src/life.ts`).
- A second E before `commit` is refused (same arbitration file).
- Failure in `setup` stops every feature, and there is no optional lookup (`src/things/feature-modules/index.ts`).
- Order, age, furniture and smart-object services were treated as real, but have no code. Fixed `Room.patrons` never order or pour, so milestone 2 adds a test driver.
- The bar top had no barrier, and the tap working place was too close to the underbar (`src/shops-east.ts`, `tests/world.mjs`).
- The GW camera was sealed behind a partition (`src/park-curling.ts`).

**Medium**
- Inventory has no volume field, so this item stores part-filled glasses and reconciles two saves (`src/things/inventory-and-ownership`).
- Food's `consumers` list needs this ID, and unknown `abv` now counts as alcoholic (`src/things/food-and-drink-items/coverage.ts`).
- Damage records depend on barrier and seat order (`src/things/damage-model/catalogue.ts`).
- Unauthorised pours need their own perception sample. Other rooms read as dark (`src/things/perception/index.ts`), and gossip cannot carry the story.
- Test setup now uses the harness's `when`, `seed` and fixtures (`src/things/capture-harness/thing.ts`).
- Sale positions must stay exact, and three Molly's pictures must move (`src/shops-east.ts`).
- Granite's screen, post and payment box must move (`src/park-curling.ts`).

**Low**
- Shelf light is now in candela.
- Seat heights, the `stool` function list, the 520 mm standing place and event queue rules were corrected.
- Draw, triangle and 3 ms limits are labelled chosen; the 3 ms is not yet timed.

The venue census, tower choices and pour arithmetic were already correct.

**NEEDS A RUNNING GAME**
- What each camera view (M, MW, MS, MT, G, GW) shows, and what blocks it.
- Whether E picks `Lean` over the sale from the real camera.
- Final seat offsets, and forearm, foot and knee contact.
- Whether a held glass can tilt 45 degrees.
- Shelf glow brightness and look.
- Whether staff perceive an unauthorised pour in the baked light.
- The present bars' triangles, draws and frame time, and whether 3 ms is achievable.
