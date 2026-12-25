**The checker passed:** `Spec ready: 8 milestones`. The spec is 9,972 words by `wc -w`, and all 28 checks remain. Everything was traced in code or data; nothing was run in the game.

**Serious**
- **Wall step:** it blocked the mapped covered walk. It moves to u = 48.66, which changes five units, four doors and the route (80.89 m). (OpenStreetMap way 1462442315)
- **Views:** SOUTH cut off most of TD, and the canopy hid the shop glass. I re-aimed SOUTH and added FRONT. (outlines in `landmark-register/city.json`)
- **Inspection page:** the harness and map streaming refuse places outside the map, so the page needs its own runner, bounds and ground. (`capture-harness/schema.mjs`, `src/geo.ts`)
- **Test time:** checks now use `when` and `seed`. Reload and performance checks run outside harness cases. (`capture-harness`)
- **Dentistry:** it could never read as open without a public zone. (`landmark-register/operations.ts`)
- **Doors and zones:** 17 tenants share one guessed entrance and get equal strips of the building. (`landmark-register/import.mjs`)
- **Staff, carts and prices:** none exist for this plaza. Notices, test boxes and registered prices replace them. (`src/things`, `economy`)

**Medium**
- **Startup:** a setup error stops every feature. (`feature-modules`)
- **Damage saves:** `damage-model` already saves broken parts, and a pier needs at least two hits. (`damage-model/model.ts`)
- **Goods:** there is no whole pizza, letter, stamp or grocery item. (`food-and-drink-items`, `inventory-and-ownership`)
- **Sobeys doors:** the existing sensor door is fixed at 2.00 m, so the 4.80 m opening became two doors. (`exterior-door-family/fit.ts`)
- **Rain:** the 0.50 m spray band cannot be drawn. (`surface-weather-layer`)
- **Sobeys height:** 10.20 m exceeds the plaza generator's 7.5 m limit. (`strip-plaza-buildings.md`)
- **Dependencies:** Milestones 6 and 7 also wait for two more unbuilt features. (`shop-layout-generator.md`)
- **Detail and routes:** this item must select its own detail levels and use its own route graph. (`level-of-detail`, `navigation`)
- **Register hours:** the Domino's hours text and several business categories needed fixing. (`landmark-register`)

**Low**
- Class D means a fire-exit plan, not a photo estimate. (`landmark-interior-standard.md`)
- The Canada Post point is corrected by 0.02 m, and it is not at the back of Sobeys. (`city.json`)
- Lamp strength is in candela, and `gate` must be set to `automatic`. (`night-light-rendering`)
- Check 24 could not see Domino's or the Sobeys letters, so it gained views. (view arithmetic)

**NEEDS A RUNNING GAME**
- Whether each view is clear and matches the photographs
- Frame time, draws, triangles and texture memory
- Pixel differences between detail levels
- The look of rain, night lighting and lit windows
- Door, cart-box, lane and wash clearances in motion
- Final ground heights and steps, once the map cell exists

The corrected spec is `design\specs\laurelwood-shopping-centre.md`.
