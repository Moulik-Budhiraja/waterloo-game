The checker passes ("Spec ready: 8 milestones") at 9,993 words. I edited only `design\specs\decks-patios-and-pergolas.md`. Everything was traced in code and map data; nothing was run in the game.

**Serious** (proof under `src/`)
- The floor height ignored the game's clamp. This changed 123 of 1,377 homes, including main test house A, whose stairs, heights and cameras are recomputed (`city-homes.ts`, `city-skin.ts`).
- Thrown objects and ragdolls would fall through decks (`things/physics-and-ragdoll/world.ts`).
- The ceiling query alone would jam the camera beside or under a deck (`physics.ts`).
- A jump could clear the rail barrier (`things/jump-and-landing`).
- A missing table would stop the whole game (`things/feature-modules/index.ts`).
- Timed locking does nothing for private doors (`things/exterior-door-family/index.ts`).
- Rain would fall through the new roofs (`shelter.ts`, `main.ts`).

**Medium**
- Evening people are not residents: no conversation, memory, gossip or ragdoll (`crowd.ts`).
- Broken parts stay saved after unloading, and repair is a booked sequence (`things/damage-model/model.ts`).
- The detail service is used only for campus courts, so this item switches its own levels (`things/level-of-detail/index.ts`).
- The test setup duplicated the harness, and its cameras take angles, not targets (`tools/things/capture-harness/schema.mjs`).
- Case weather is fixed, so the check with rain starting partway now uses `environmentQA` (`things/environment-state/thing.ts`).
- `walk.info()` includes shadow and full-screen passes, so the performance check uses its own counts (`main.ts`).
- Grass must be rebuilt after a deck appears (`grass.ts`).
- Recount by planner script: 287 decks and 308 patios (were 293 and 302). The total stays 595.

**Low**
- Locked doors rattle but show no message (`things/exterior-door-family`).
- The `boards` footstep does not exist yet (`sound.ts`).
- There is no separate drying rate for wood (`things/surface-weather-layer`).
- The audit count was wrong (`tools/world/findings/`).
- Several dependent items are only wishlist entries (`design/wishlist/`).

**NEEDS A RUNNING GAME**
- Frame time, draw counts and shadow cost
- Colours, wear and pergola shadows in game light
- Camera movement near slender posts and under decks
- Whether reduced detail matches within 2 of 255
- Whether parked cars or later objects block the test views
- How the new `boards` footstep sounds
