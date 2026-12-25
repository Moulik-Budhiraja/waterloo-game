The spec is corrected, and the checker passes ("Spec ready: 6 milestones") at 9,996 words. All 14 checks remain. I traced everything in code and ran nothing in the game.

**Serious**
- `lawn-grass-system` is not built. Every milestone here needs its milestone 3 (`design/specs/lawn-grass-system.md`, `src/grass.ts`).
- An error escaping `setup` stops every feature, so record failures must be caught (`src/things/feature-modules/index.ts`).
- Two plain JSON files cannot be registered. They are now two compiled families (`tools/things/placement-data/cli.mjs`, `records.mjs`).
- Old stripes share a cell mesh and cannot be hidden alone. They now use `addOwned` (`src/site.ts`, `src/park-sports.ts`).
- Checks 1 and 11 expected goals the game lacks on the playing fields and Village Green (`src/park-sports.ts`, `src/field.ts`).
- Checks 6 and 10 used a point outside the world. It is now (−1005, −653), on mown lawn in the city's 2025 image (`src/geo.ts`).
- Test setup now uses real case fields, its own page, stepped clock pins and a native timer (`src/things/capture-harness/browser.mjs`, `src/things/game-clock/thing.ts`).

**Medium**
- The shader already draws fixed 11.9 m bands on pitches (`src/graphics.ts`).
- Flight view agreement is now one overview texel plus one pixel. Basketball lines stay (`src/aerial.ts`, `src/aerial-park.ts`).
- Four diamonds already have foul lines (`src/park-ballparks.ts`).
- Cut overrides now expire by real game time, not a preview (`src/things/game-clock/live.ts`).
- Kitchener checks need a test page, which milestone 6 now supplies (`tools/things/capture-harness/schema.mjs`).
- Unknown classes are rejected, and a throwing listener cannot undo a commit (design correction).

**Low**
- Corrected who reads `park-plan.ts` and surface code 7 (`src/park-club-plan.ts`, `src/sound.ts`).
- Noted asynchronous lookups (`src/things/placement-data/service.ts`).
- Added pitch 214 to the survey list (`public/assets/campus.json`).
- Labelled size and cost limits as unmeasured.
- Removed one weak reference and trimmed wording to fit the limit.

**NEEDS A RUNNING GAME**
- Ground height at each standing point, and what each view shows
- Whether goals stay visible when the old stripes are removed
- How lines and wear look on foot and in the flight view
- Frame cost, mask memory and compiled record size
- Whether full and reduced detail match within 1/255

Spec: `design\specs\campus-and-park-turf.md`
