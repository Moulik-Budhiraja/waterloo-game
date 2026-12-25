Checker passed: `Spec ready: 6 milestones`. The spec is 9,997 words and keeps all 21 checks and 6 milestones. Everything was traced in code only. To fit the limit I also shortened wording and tables.

**Serious**
- **Providers:** shop layouts, merchandise, stock, tills, tenancy and breakage were written as built. They are specs only (`src/things`), so city stores are now held and checks use doubles.
- **Startup:** any `setup` error stops every feature and the map (`feature-modules/index.ts`).
- **Saving:** Physics does not save cartons or balloons (`physics-and-ragdoll/product.ts`). This item now does.
- **Balloon physics:** there is no lift or air drag (`physics-and-ragdoll`), so this item applies both. The 2.0 N·s pop needed 80 m/s and is now 0.30.
- **Test stage:** the game would leave the floating room and Physics would miss its walls (`interiors.ts`, `room.ts`, `physics-and-ragdoll/world.ts`). Milestone 1 now builds the full setup.
- **Test time:** checks now use harness `when` and `seed` (`capture-harness/browser.mjs`).
- **Stock:** 18 of 24 tins had no place after a refill, unsold seasonal goods could overfill one end cap, and Stock's default is only 6 + 6 (`shop-stock-and-assortment.md`).

**Medium**
- Harness views are fixed at 56 degrees, so the item sets its 70-degree cameras (`capture-harness/browser.mjs`).
- The collapse box started half inside the floor; it also has its own camera now (stage arithmetic).
- No shop workers exist, and staged clerks cannot be talked to (`src/things`, `main.ts`).
- The pop sound must not use kind `impact` (`reputation-and-gossip/thing.ts`).
- The named materials do not exist (`material-library/catalog.ts`).
- Two-handed limits and commit cost were missing (`inventory-and-ownership`).
- Physics does not enforce the 64-piece limit (`physics-and-ragdoll`).
- Price rows lacked required fields (`economy/prices.ts`).
- Performance limits are now marked as chosen, with a baseline to record first.

**Low**
- Balloon rise is 3.91 m/s, reaching 120 m in 30.7 s (recalculated).
- Balloon payment is $2.83, or $2.85 cash with $2.15 change (`economy`).
- The island limit is reached at about 1,341 m² (recalculated).
- The 599-cent flashlight exception is noted (Stock profile 52).

**NEEDS A RUNNING GAME**
- Whether every camera view is clear and looks right.
- Frame time, the cost of about 1,188 sleeping cartons, and Inventory commit time with a full store.
- Whether merged distant faces pass the one-code pixel check, especially round packs.
- Whether the balloon and ribbon stay stable while walking and near shelves.
- How runs and cartons actually fall in the collapse check.
- Whether the floating stage loads, holds the player and releases cleanly.
