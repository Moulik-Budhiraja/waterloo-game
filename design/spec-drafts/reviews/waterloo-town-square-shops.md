The checker passes ("Spec ready: 7 milestones") at 9,988 words. All 22 checks and 7 milestones remain. I shortened some prose and references to fit. Everything was traced in code only; nothing was run in the game.

Spec: `design\specs\waterloo-town-square-shops.md`

**Serious** (paths under `src\`)
- Mailing used inventory changes that cannot mail an item. It is now a payment, then a move, protected by a saved pending record (`things\inventory-and-ownership`, `things\economy\thing.ts`).
- Payment assumed a funded bank account and exact cents. It is now cash, rounded: $21.45, leaving $28.55 (`things\economy`).
- The exchange was timed on a game clock that can stand still. It now counts frame time (`things\game-clock\live.ts`).
- A startup error in one feature stops every feature. The item now catches its own errors (`things\feature-modules\index.ts`).
- The harness and world streaming reject this site, so checks now use a scene that milestone 1 delivers (`geo.ts`, `things\world-streaming\index.ts`).
- Nothing sends residents into a mall. Milestone 7 now adds those trips (`crowd.ts`).
- `attach` cannot add zones or parents (`things\landmark-register`).

**Medium**
- Check 13 stood in the road, check 11's camera was inside a wall, and the third queue point was outside its reserved box (`public\assets\campus.json` and the spec's own geometry).
- Seven inferred opening hours disagreed with the landmark register.
- Contacts have no home addresses (`things\relationships`).
- No gate state was found for the rail crossing. Milestone 6 registers one (`things\navigation\index.ts`).
- Check 6 now has a workable start time and walk (63.69 m, 33.0 s).
- The 90 percent detail rule applies to projected pixels, not distance (`things\level-of-detail\policy.ts`).
- Phone performance is reported as pending, because the builder has no phone.

**Low**
- World limit is 1,520.0 m, not 1,548 m (`geo.ts`).
- Canopy underside is 2.92 m (`buildings.ts`).
- False ground peaks near +0.96 m (`public\assets\ground.bin`).
- Unknown area is 3,479.5 m².
- Damage profile names and the list of services that already exist (`things\damage-model`, `things\asset-pipeline`).

**NEEDS A RUNNING GAME**
- Whether each view shows what its check lists, unobstructed.
- Ground blending, wall gaps and walking the steps.
- Sliding door feel, and whether the mailing animation stays continuous.
- Car impact on glass and brick.
- Night, snow and wet-floor appearance.
- Pixel match between detail levels.
- All frame times and draw costs.
