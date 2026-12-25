The checker passed: "Spec ready: 9 milestones". The spec is 9,992 words by `wc -w`, and all 33 checks remain. Everything was traced in code only; nothing was run in the game.

**Serious**
- Optional `ctx.get` lookups throw, and a setup or update error spreads to other features: `src/things/feature-modules/index.ts`
- Exception days are 69, not 79: date script
- Laminated glass breaks at 40 points, not 20: `src/things/damage-model/parts.ts`
- Staff talk cannot use ordinary conversation, so it now uses the item's own offers: `src/connections.ts`, `src/crowd.ts`
- The student card is always held, not an inventory item, so check 24 was rewritten: `src/main.ts`, `src/things/door-handling/admission.ts`
- `stageGround` cannot create ground: `src/things/ground-surfaces/refresh.ts`
- `register` cannot add calendar sessions: `src/things/events-calendar/index.ts`
- Unmarked inferred entrances stop the game: `src/things/landmark-register/index.ts`

**Medium**
- No trespass, police or witness rule applies; replaced with the item's own: search of `src`
- Register build depended on today's year: `city.test.mjs`
- Water blocks walking: `src/physics.ts`
- Lights need candela and range; low forge temperatures clamp: `src/things/night-light-rendering/photometry.ts`
- Prices need a tax kind: `src/things/economy/prices.ts`
- Room visibility and batching rules were wrong: `src/things/level-of-detail`
- `supportsAt` covers only park boardwalks: `src/things/ground-surfaces/decks.ts`
- Interiors, seats and doors need new hooks: `src/interiors.ts`, `src/life.ts`, `src/things/door-handling/providers.ts`
- Public doors stayed locked until Milestone 8: found by comparing the draft's milestones
- The inspection page must supply its own ground and startup: `src/geo.ts`, `src/main.ts`

**Low**
- Register tests need `node --test`: `package.json`
- Nearby Upper Doon houses already exist: `src/things/kitchener-heritage-districts`
- Wrong class name, now `section`: `src/things/level-of-detail`
- Wrong map boundary distance: `src/geo.ts`

**NEEDS A RUNNING GAME**
- How much of `src/main.ts` the inspection page can reuse, and whether walking works on supplied ground
- Clear views from every camera pose, especially the street and smithy door
- The 97.23 m and 95.37 m routes on the finished roads
- Reduced-detail picture comparisons
- Frame time, memory and draw calls
- Sound and hammer-strike timing
- Feel of the telegraph key, seats and doors
