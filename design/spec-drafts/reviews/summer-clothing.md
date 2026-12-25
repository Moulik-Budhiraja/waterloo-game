`design/specs/summer-clothing.md` is corrected. **The checker passed** ("Spec ready: 6 milestones") at **9,980 words**. All 24 checks and 6 milestones remain. Nothing was run in the game.

**Serious**
- Clothing, Wardrobe, body and pool functions were described as existing. Now marked as future, because an uninstalled `requires` entry stops startup (`src/things/feature-modules`).
- Previews or test pins could have opened the season (`environment-state/service.ts`, `game-clock/live.ts`).
- Most of the 2,493 town residents have no body, and street people are separate generated roles. Checks now use fixture bodies (`resident-model/sources.ts`).
- Looping walkers never go home, so they could never change. Added a chosen reselection rule (`src/crowd.ts`).
- Setup errors stop every feature and the map. Added a rule to catch them (`src/main.ts`).

**Medium**
- Checks 4 and 24 now use whole-host stop and restart (`src/main.ts`).
- Test dates, weather pins and clock skips now match the harness (`capture-harness/browser.mjs`, `game-clock/live.ts`).
- Check 22 now runs outside the harness, which replaces `performance.now` (`browser.mjs`).
- Finishes cannot carry maps or per-garment wetness (`material-library/index.ts`).
- There is no ASTC loader or shared texture cache. Added a fallback size (`material-library/resources.ts`, `asset-pipeline/index.ts`).
- The file plan is now 231 files, with shoe pairs merged at L2 to keep the draw totals (`asset-pipeline/index.ts`).
- Inventory needs consecutive revisions (`inventory-and-ownership/index.ts`).
- Added venue registration that rejects unknown kinds, and moved listener delivery out of publication (`environment-state/service.ts`).

**Low**
- The camera field is 56°, not 55° (`src/camera.ts`).
- `seed` is a module export, not a service method (`resident-model/index.ts`).
- Added the existing Silver Lake beach and player swimming (`src/park-beaches.ts`, `src/physics.ts`).
- Frozen jets need stepping (`src/park-splash.ts`).

Node scripts reproduced the population counts and Labour Day dates. They also found all seven marks dry, unblocked and in frame.

**NEEDS A RUNNING GAME**
- Whether spray, or people standing in front of each other, hides anyone in Follow or Wide
- Cloth swing, settling, wind limits and seated fit
- Foot contact, heel lift, and hat and hair clipping
- Whether current models' modelled clothes can be hidden cleanly
- How fabrics, prints and wet cloth look
- Whether detail levels match within 2 of 255
- Baseline and added frame time, draw calls and texture memory with 44 people
- Whether other features interrupt the long clock skips
