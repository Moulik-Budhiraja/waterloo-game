The checker passed ("Spec ready: 4 milestones"). The spec is 9,987 words (`wc -w`) and still has 19 checks and 4 milestones. Everything was traced in code and data; nothing was run in the game.

File: `design\specs\light-industrial-units.md`

**Serious**
- The shop had no real floor or ceiling, because `Interiors` holds the only hooks: `src/physics.ts`, `src/interiors.ts`.
- Old-building suppression missed places that draw or block it: `src/buildings.ts`, `src/aerial.ts`, `src/things/damage-model/world.ts`.
- Unbuilt services were treated as available, and requiring one stops every feature: `src/things/feature-modules/index.ts`.
- Door requests toggle, and door timing is fixed at 8 or 16 s: `src/things/exterior-door-family/operator.ts`.
- Small-bay piers left no room for door controls: `commercial.ts` and `fit.ts` in the same folder.
- The pilot has no rear drive. It now loads from the front, and the test yard is marked as road-connected: `public/assets/campus.json`.

**Medium**
- Tall-door coil, depth and clearance times were wrong: `tracks.ts`, `fit.ts`.
- Inferred storeys, era and cladding were treated as facts, and `unitCount` counts homes: `src/things/building-classification/`.
- Check dates, weather and cameras now use real harness fields: `tools/things/capture-harness/schema.mjs`.
- The performance check now runs outside the harness, which replaces `performance.now()`.
- Placement IDs, corrupt-save behaviour and post-reload pilot setup were corrected: `src/things/placement-data/`, `src/things/feature-modules/storage.ts`.
- The budget baseline was measured at the plaza, not here: `design/specs/commercial-building-services.md`.

**Low**
- Added the missed ninth industrial record, 149976432: `campus.json`.
- The pilot has no skyline shape, because buildings under 12 m are skipped: `src/city-skyline.ts`.
- Completed the door-family file and test lists.
- Check 5 now says four new door heights, not five.
- To meet the word limit, I shortened prose, turned several tables into lists and removed one reference that supplied no dimension.

**NEEDS A RUNNING GAME**
- Player clearance and finished ground at views A, B, C, R and S.
- Baseline triangles, draw calls and frame time at A, R and W.
- Whether W, Q and the flight view are unobstructed.
- Whether reduced detail stays within 2 of 255 per colour channel.
- Whether vehicles cross smoothly from apron to slab.

Separately, adopting building 133938887 needs a dated photograph. Without one, the old facade stays.
