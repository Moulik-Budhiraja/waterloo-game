The checker passed ("Spec ready: 10 milestones") on `design\specs\sportsworld-crossing.md`. It is 9,847 words, and all 35 checks and 10 milestones remain. I ran no game or acceptance check.

**Serious**
- **Boundary:** the draft named three `insideWorld` callers; there are 13, and the player is held by separate code: `src/physics.ts`, `src/things/player-controller/sweep.ts`.
- **Ponds:** walkers stop at registered water, so wading was impossible: `src/physics.ts`.
- **Optional owners:** features cannot detect uninstalled ones, so I added `claim`: `src/things/feature-modules/index.ts`.
- **Clinics:** the register never reports them open; posted hours now apply: `src/things/landmark-register`.
- **Shop doors:** main-building tenants share one north-side entrance: `tools/things/landmark-register/city.json`.
- **Tests requiring photographs or unavailable devices:** photographs are now optional, and device results are recorded as untested: `design/guides/curator.md`.

**Medium**
- **Page origin:** doors and physics need true coordinates, so the page no longer shifts everything: `src/physics.ts`.
- **Upper ground level:** undefined; added road slopes, banks and a retaining wall that clears the building (city outlines and roads).
- **Cameras:** checks 3, 6, 12, 14 and 18 could not show everything they asked for; views or wording corrected (city outlines).
- **Food and payment:** added missing prices, serial rules and refusal reasons: `src/things/economy`, `src/things/food-and-drink-items/coverage.ts`.
- **Reload check:** `when` accepts whole minutes only: `tools/things/capture-harness/schema.mjs`.
- **Canopy shelter:** needs loaded terrain and a world-group mesh: `src/things/environment-state/geometry.ts`.
- **Cart check:** needs a registered physics body: `src/things/exterior-door-family`.
- **Failures:** errors in this item's code are now handled per building: `src/things/feature-modules/index.ts`.

**Low**
- Listed wrong register addresses and hours, two missing building parts and importer fields: `city.json`, `city.mjs`.
- Snow piles belong to `design/specs/parking-lot-snow-piles.md`.
- Railings need 200 damage points; `damage-model` saves broken parts: `src/things/damage-model`.
- Sign fixture and catalogue steps added: `src/things/sign-face-generator`.

**NEEDS A RUNNING GAME**
- Whether each camera view is clear and looks right.
- Frame times, memory, and whether the chosen triangle, draw and texture budgets are achievable.
- Shaking or flicker 12 km from the origin.
- Whether the 1 of 255 detail limit holds.
- Smooth walking on bridges, pond edges and the shop walk.
- Door and cart timing.
- Wet and dry ground around the canopy.

**Still unsettled without the game:** how much of `src/main.ts` the inspection page can reuse; which side the shops face; how the rinks run; real heights and materials. The last three need photographs, plans or a survey.
