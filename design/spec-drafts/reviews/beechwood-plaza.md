I corrected `design\specs\beechwood-plaza.md`. **The checker passed**, and the spec is **9,989 words**. All 28 checks and 8 milestones remain. I shortened some descriptive text to stay under 10,000. Everything was traced in code, not run.

**Serious**
- **Map installation:** the site is about 2.1 km out, but the world boundary allows 1,300 m. Milestone 8 needs more than six tiles (`src/geo.ts`, `src/things/world-streaming/ground.ts`).
- **Streaming:** one failed load blocks every layer, and a building on two tiles needs reference counting. Check 28's 600 m trip would never unload the site, so it is now 1,100 m (`src/things/world-streaming/index.ts`, `local.ts`).
- **Test cases:** they lacked two required waits and a player position, and exceeded eight cameras (`tools/things/capture-harness/schema.mjs`).
- **Player views:** the default camera distance is 4.85 m, not 2.7 m. I recomputed V1–V7 and moved V2 and V7 (`src/camera.ts`).
- **Breakable parts:** the player and cars use different collision systems, so each part needs both (`src/things/damage-model/world.ts`, `src/things/physics-and-ragdoll/service.ts`).
- **Tenant signs:** the existing sign and plate generators cannot print tenant names (`src/things/sign-face-generator/catalogue.ts`, `src/things/room-plates/index.ts`).

**Medium**
- Door sizes now match stock (`src/things/exterior-door-family/fit.ts`, `commercial.ts`).
- Rain cover is found only under certain model groups (`src/things/environment-state/service.ts`).
- Distant rooms need `contributes` (`src/things/level-of-detail/policy.ts`).
- The second stair climbs toward Erb (Ontario lidar ground model).
- More register errors are listed: Fit4Less, the duplicate TD, and missing records (landmark register data).
- Check 14's shelters hid each other; I changed the shelter and angle (projection from the spec's coordinates).

**Low**
- Lamp reading is 19.5 lux, not 19.6 (`src/things/night-light-rendering/photometry.ts`).
- Material names now match the ten families (`src/things/material-library/catalog.ts`).
- The QA getter belongs to `walk` (`src/main.ts`).
- The last season is not saved, so it now comes from the game date.
- Performance limits are labelled chosen and not timed.

**NEEDS A RUNNING GAME**
- Whether all twelve views look right, including through fog.
- Frame times on Ralph, including the two baselines.
- Whether detail changes stay within 1 of 255.
- Whether car impacts break posts and shelters correctly.
- Whether wet ground matches the covered areas.
- Whether damage survives saving and reloading.
- Checks 26–28, once the map reaches the site.
