The checker passed ("Spec ready: 4 milestones"). The draft is now 9,640 words, and I edited only `design\specs\ledge-grab-and-mantle.md`. Everything was traced in code or Node collision data; nothing was run in the game.

**Serious**
- Move, run and jump are refused while climbing, so exit speed and the buffered jump could not work. Milestone 1 now adds an input rule (`src/input.ts`, `player-activity-state/index.ts`).
- The mantle leaves the 120 Hz controller (`player-controller/controller.ts`, `src/main.ts`).
- `canStand` rejects box, car and roof tops, and world queries skip people (`player-controller/support.ts`, `physics-and-ragdoll/world.ts`).
- The dock and fall-test boxes were invisible to every planned lip source (`movement-test-courses/sites.ts`, `jump-and-landing/qa.ts`).
- `gripMissed` fires on the press step, not after 0.29 s (`jump-and-landing/flight.ts`).
- The activity system cannot refuse a mantle that has started, and nothing stows held items (`player-activity-state/index.ts`).
- The old grab is not a fallback, because one setup failure stops everything (`feature-modules/index.ts`).
- Check 17's box start was in a closed pocket. It now uses another face, on a route found open in the data (`tests/world.mjs`).
- Standing on an enterable building's roof would load the room below (`src/interiors.ts`).

**Medium**
- Only 21 of the 104 low roofs are flat. Up to 3.60 m, 52 are flat and 25 of those are enterable, so refused (`src/buildings.ts`).
- Landing sound ignores roof surfaces (`src/sound.ts`).
- Palm fitting needs a sweep and an explicit stop (`character-animation/layers.ts`, `hands.ts`).
- No existing test control reaches these sites. Milestones 1 and 4 now supply them (`player-controller/qa.ts`, `jump-and-landing/qa.ts`).
- Check 12 assumed a reduced student model; none was found (`src/people.ts`).
- Performance limits are now labelled chosen, with today's cost recorded first (`jump-and-landing/qa.ts`).
- Only door leaves and removable pieces can break (`damage-model/world.ts`).

**Low**
- No saved player position was found in `src`.
- The caller and provider lists were wrong (`high-falls.mjs`, `flight.test.mjs`).
- `slc-ledge` will read 54 or 56 steps (`assert-route.mjs`).
- Grip requests lack the fall origin (`player-controller/step.ts`).

**NEEDS A RUNNING GAME**
- Mantle feel against timed Fortnite footage
- Hand contact, poses, clipping and the held item's look
- Camera views, including foliage
- New sounds and their mix
- `slc-ledge` step-off time with exit speed
- Check 17's route with traffic and people
- Solving cost, index build time and memory
- Image differences between detail levels
