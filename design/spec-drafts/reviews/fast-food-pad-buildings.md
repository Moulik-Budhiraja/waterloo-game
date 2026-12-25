The checker passed with 4 milestones. The spec is 9,975 words. I traced it only in code and data and ran none of its checks.

Corrected spec: `design\specs\fast-food-pad-buildings.md`

**Serious**
- Missed the existing painted drive-thru window, awning and sign. Milestone 1 now removes them (`src/city-retail-front.ts`).
- Assumed parts break at set energies. Nothing does this today, so the spec now defines the rule (`src/things/damage-model/parts.ts`, `src/things/physics-and-ragdoll/service.ts`).
- One failed `setup` stops every feature, and requiring an unbuilt item stops startup (`src/things/feature-modules/index.ts`).
- The fast-travel check could not pass: the high overview has no signs (`src/aerial.ts`).
- The closing-time check needed pinned clock times (`src/things/capture-harness/browser.mjs`).
- The data audit relied on an OSM extract that is not stored; milestone 4 now saves one.

**Medium**
- The old chain name would still show in room captions, phone listings and menus (`src/interiors.ts`, `src/things/phone-network-and-numbers/network.ts`, `src/shops-menu.ts`).
- New sign names need an atlas rebuild (`src/graphics.ts`, `tools/signage.mjs`).
- Skyline, sight and streaming rebuilds were wrong (`src/city-skyline.ts`, `src/things/perception/scene.ts`, `src/things/world-streaming/index.ts`).
- The impact check needs a 1,500 kg test chassis (`src/wheels.ts`); fixtures and part registrations must be rebuilt after reload.
- Collision and drawing have separate callers (`src/shops-front.ts`).
- Unknown IDs now return a refusal, and slow or failing listeners are contained.

**Low**
- The 17 stalls cover two lots; this lot has 11 ordinary stalls, so two pickup stalls (`tests/city-retail.test.mjs`, `public/assets/campus.json`).
- Tenancy has no `forUnit` (`design/specs/commercial-unit-tenancy.md`).
- The player camera is 55 degrees, so the 120 m detail limit is 69 mm (`src/camera.ts`).
- Budgets are now marked chosen and unmeasured, with a baseline in milestone 1. No staff member stands at the window yet.

**NEEDS A RUNNING GAME**
- Whether signs, parked cars or traffic block the Columbia views.
- Baseline frame time, triangles and draws, and whether the 1.0 and 2.0 ms limits are achievable.
- Whether returning speed to the car after a break looks and behaves correctly.
- Whether near and reduced forms match within 2 of 255, and the overview colours within 8.
- Whether the new window, canopy and sign look right on the east wall.
