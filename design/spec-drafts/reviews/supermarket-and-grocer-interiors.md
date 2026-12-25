I corrected the draft in place, and the spec checker passes ("Spec ready: 6 milestones"). It is 9,997 words, so there is almost no room to add more. Everything was traced in code only. No other repo file was changed.

File: `design\specs\supermarket-and-grocer-interiors.md`. The proof paths below are relative to the project folder.

**Serious**
- Eleven providers were described as if built. The spec now says what exists, and a missing one leaves the old room in place (`src/things`, `feature-modules/index.ts`).
- A basket held in a hand blocks reaching, and takes both hands above 5,000 g. It now rides on the forearm, which the Grips owner must add (`inventory-and-ownership/graph.ts`, `held-props-and-grips/index.ts`).
- Unpaid goods were treated as releasable holds that are never saved. They are saved custody, so they now need committed recovery (`shop-stock-and-assortment.md`, `inventory-and-ownership/index.ts`).
- The payment check used a self-checkout with no cash. It moved to staffed lane 6, and change is $10.40, not $10.39 (`checkout-counters-and-tills.md`, `economy/prices.ts`).
- Existing food points must stay in place (`food-and-drink-items/directory.ts`, `tests/shops.test.mjs`).
- A cart at 2.5 m/s could never cause a fall under current physics (`physics-and-ragdoll/falls.ts`).

**Medium**
- T&T wet walls now have a layout that fits its corner. Central has no produce wall to replace (`src/shops-market.ts`, `src/city-supermarket.ts`).
- A column blocked the seafood wide view, and the indoor camera distance was wrong (`src/shops-market.ts`, `src/camera.ts`).
- The tanks have no clerk. A new one must be added last to keep resident IDs (`src/crowd.ts`).
- Test setup now uses the harness `when` and `seed` (`tools/things/capture-harness/schema.mjs`).
- T has no set-down action (`src/connections.ts`).
- Performance checks named a laptop and phone nobody has (`design/guides/curator.md`).
- `setClimate` sets room air, not a case (`drink-coolers-and-freezers.md`).

**Low**
- Two listed tests are helper files (`tests/world.mjs`, `tests/activity.mjs`).
- The 12 m produce rule excludes both existing stores (`src/shops-market.ts`, `src/city-supermarket.ts`).
- Building outline areas were called public floor (`public/assets/campus.json`).
- The detail-level pixel limit was unachievable, so I chose a looser one.

**NEEDS A RUNNING GAME**
- Framing of every view, especially the new lane 6 and seafood cameras.
- Walking clearance around the new wet walls and tank clerk.
- Current draw calls, triangles and frame times at T&T.
- Whether the detail-level limits look acceptable.
- Whether forearm carrying and reaching look right.
