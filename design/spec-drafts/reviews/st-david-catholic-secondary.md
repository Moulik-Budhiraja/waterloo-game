The checker passed (`Spec ready: 9 milestones`). The spec is 9,980 words, with all 28 checks and 9 milestones kept. Everything was traced in code; nothing was run.

I edited only `design\specs\st-david-catholic-secondary.md`.

**Serious**
- The site has no map pages, so no ground or height exists there. Milestone 1 now adds five pages and one shared region check (`campus.json`, `world-streaming/ground.ts`).
- The capture harness refuses every school pose (`capture-harness/schema.mjs`).
- `Room` needs a map block, and `planEntries` drops doors outside the boundary (`layout.ts`, `interiors.ts`).
- 48 students plus 6 staff exceed the city limit of 43 people. Now 28 plus 4 (`crowd.ts`).
- Shop and mall walks have no streets. Groups now walk to the edge of the grounds; the full walk waits for the map extension (`campus.json`, `offscreen-city-simulation/types.ts`).
- No trespass offence, conversation hook or uniform hook exists (`connections.ts`, `people.ts`).
- A setup failure stops every feature (`feature-modules/index.ts`).

**Medium**
- Register access would refuse students after 15:00. Editing `city.json` would change every row (`landmark-register/operations.ts`, `city.mjs`).
- An unreadable save blocks later writes (`save-state/store.ts`). Broken parts are already saved by `damage-model/model.ts`.
- Time skips deliver every bell event (`game-clock/index.ts`).
- Room plates serve campus rooms only (`room-plates/thing.ts`). Door policy is one global rule (`door-handling/district.ts`).
- The lift and two stairs clashed with rooms or a corridor in the draft's own tables. I moved the stairs and trimmed room 229.

**Low**
- Front steps rise 1.39 m, so risers are 174 mm, not 169. Exit doors needed outside steps, and ground reached above the floor (`ground.bin`).
- Check 16 now starts on a whole minute. Views not at 56° need the lens set by hand (`capture-harness`).
- The Gym view could not show all three courts, so I moved it.

**NEEDS A RUNNING GAME**
- Frame time, draws, memory and preparation cost, including the chosen limits
- Whether 32 school people fit beside other residents
- Match with the 2009 and 2023 photographs, colours and light
- Body movement on steps, stairs, lift and doors
- Pushing students, the rolling ball, and rain and snow cover
- Crowd flow at bells and around the player

One item needs a person, not the game: compare the two moved stairs with the handbook floor plan.
