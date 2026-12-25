The checker passes ("Spec ready: 8 milestones") and the spec is 9,991 words. All 19 checks were traced in code only; none was run.

File corrected: `design\specs\physics-building.md`

**Serious**
- The roof route skipped core stair 201, so there are now five route signs: `src/eng-physics-stairs.ts`
- Dome poses landed on floor 4 and used an illegal pitch, and resets, reloads and adapter key presses inside a case were impossible: `tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/thing.ts`
- "Disable each service" would stop the whole game: `src/things/feature-modules/index.ts`
- The laboratory window camera stood inside the building, and those windows are opaque: `src/eng-physics-plan.ts`, `src/eng-physics-shell.ts`
- The main roof has no surface to climb onto: `src/measured.ts`
- Room 145 camera positions were blocked: `src/eng-physics-teach.ts`
- Room plates only show in QA: `src/things/room-plates/index.ts`

**Medium**
- Main door timings and owner: `src/things/door-handling/district.ts`
- Navigation has no link edges, and `stepFree` allows slopes: `src/things/navigation/rooms.ts`, `search.ts`
- Engineering 2 ramp heights: `src/eng-physics-plan.ts`
- Lifts teleport, so door reversal could not be tested: `src/interiors.ts`
- Damage stages, dose and repair: `src/things/damage-model/model.ts`
- The harness cannot time performance: `tools/things/performance-budget/`
- The timetable has no installed term or laboratory rooms: `src/things/uw-course-timetable/release.ts`
- Gust comes from wind-field, not environment-state. Unbuilt kits, elevators and access hours are now labelled, with fallbacks.

**Low**
- Deck size and material, and dome springing height: `src/eng-observatory.ts`, `src/eng-physics-shell.ts`
- Track labels are used in two tests, and Jupiter has no French: `tests/eng-physics.test.mjs`, `src/things/localized-text-system/messages.ts`
- Corrected Saturn's altitude at 20:00, one cork board span and the list of calling files.

**NEEDS A RUNNING GAME**
- Whether each sign has clear wall and the next stair is in view.
- Which of the eleven landmarks are hidden from the deck.
- Real framing of every camera, especially the laboratory window view over the low roof.
- Baseline frame cost, and whether the chosen budgets hold.
- Whether reduced detail stays within 1/255 per channel.
- Whether recorded inputs can walk the full route, and how long the links take to load.
