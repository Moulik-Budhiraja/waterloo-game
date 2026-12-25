The checker passed: "Spec ready: 4 milestones", 9,231 words. Everything below was traced in code or data. Nothing was run in the game.

**Serious**
- Milestone 1 can't start until residents, layouts, interior runtime and furnishing are built. They have no code in `src/things/`. The spec now lists them as prerequisites.
- Listing an unbuilt feature in `requires` stops every feature and the map: `src/things/feature-modules/index.ts`.
- Replacing light keys doesn't clear painted windows. Dark panes have no key, and distant panes ignore registered lights: `src/things/night-light-rendering/surfaces.ts` and `field.ts`. The spec now uses a per-building mask.
- Ivo and Maya already stand outside number 318, so people would appear twice: `src/neighbours.ts`. Handover rules added.
- Residents can't see out, because walls are solid to perception: `src/things/perception/scene.ts`. The watching rule now has exact light and range limits (`senses.ts`).
- `occupants` returns IDs only, so check 2 now also uses `presence`: `design/specs/off-screen-resident-simulation.md`.
- The test clock now uses the harness `when` and `seed`: `src/things/capture-harness/browser.mjs`.

**Medium**
- Every light patch re-sorts all lights, so screen flicker must be timed first: `night-light-rendering/index.ts`.
- Checks 3, 6 and 10 used times between 60 Hz ticks. They now query exact instants or count ticks.
- Check 18 needed 1,000 frames, but one phone-speed pass gives 720. It also can't be timed inside the harness.
- "If I knock" had no feature behind it, and window figures can't be talked to: `src/connections.ts`.
- Unknown kinds now throw, listener errors are isolated, and test fixtures survive reload.

**Low**
- 19 candidate buildings near the drive, not 18: `public/assets/campus.json`.
- `visibleRooms` returns floor numbers: `src/things/level-of-detail/index.ts`.
- `src/home-life.ts` covers only Ryan and Siegfried Halls.
- Added the yard resident (`src/yard-life.ts`), missing callers and the tests `npm test` skips.

I tried one level-of-detail test, but it couldn't load because `three` isn't installed here.

**NEEDS A RUNNING GAME**
- Whether P, W, A and D have clear views of the windows.
- The cost of light patches, and the Lester Street baseline on laptop and phone settings.
- Whether masking a building leaves neighbouring panes unchanged.
- Whether reduced and full detail match within 1 of 255.
- The chosen feel values: beats, curtain speed, light delays, silhouettes, flicker, cat movement and the watching rule.
