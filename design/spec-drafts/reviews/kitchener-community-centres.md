The checker passed ("Spec ready: 8 milestones"). The spec is 9,986 words, with all 23 checks and 8 milestones kept. Everything was traced in code; no check was run.

File: `design\specs\kitchener-community-centres.md`

**Serious**
- Camera yaws were reversed in checks 2, 4, 5, 8 and 10 (`src/main.ts`, `src/things/capture-harness/browser.mjs`).
- The harness refuses player poses at every centre, so Milestone 1 now delivers an inspection page and probe (`tools/things/capture-harness/schema.mjs`, `src/geo.ts`).
- The register importer cannot express the needed parts, closures or staff zones; Milestone 1 extends it (`tools/things/landmark-register/city.mjs`).
- Talking to the clerk needs `crowd.selected`, a numeric ID and a new hook (`src/connections.ts`). `crowd.guests` does not exist (`src/crowd.ts`).
- No senior or child bodies exist (`src/things/resident-model/index.ts`, `src/people.ts`).
- A setup error or bad `requires` stops every feature (`src/things/feature-modules/index.ts`).
- Room, layout and sign-owner changes were missing (`src/interiors.ts`, `src/layout.ts`, `src/things/sign-face-generator/owners.ts`).
- The interior standard, `events-calendar` and `offscreen-city-simulation` were credited with abilities they lack.

**Medium**
- The full-day check needed 12.5 real hours; it now uses 140 minutes of windows (`src/things/game-clock`).
- No timber damage profile exists; frames use `masonry` (`src/things/damage-model/parts.ts`).
- Conversations end at 3.0 m, not 2.4 m (`src/connections.ts`).
- Room loading distances were wrong (`src/interiors.ts`).
- Check 11 relied on attendees who arrive two milestones later.
- Folding tables become 38, not 30 (`design/specs/tabletop-and-bar-games-equipment.md`).

**Low**
- "Light rain" is now the `Rain` sky.
- Civic Holiday, room ties, the old Williamsburg outline and the saved booking format are now stated.

**NEEDS A RUNNING GAME**
- How much of `src/main.ts` the inspection page can reuse
- Views blocked by terrain, trees or cars
- Kingsdale gable, Williamsburg canopy and Mill Courtland porch sides against photographs
- The fitted Williamsburg lobby pose
- Load time of one unsplit Williamsburg room
- Frame time, memory and draws on laptop and phone
- Image differences at detail changes
- Lobby visibility at 20 percent light
- Desk offers at 1.5 and 1.7 m
- Guests staying in view without popping
