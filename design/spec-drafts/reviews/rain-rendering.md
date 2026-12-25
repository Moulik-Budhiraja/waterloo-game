The checker passed: "Spec ready: 6 milestones". The draft is 9,532 words. All corrections were traced in code or map data; no check was run in the game.

**Serious**
- Fixture O at 12:30 is rain, not drizzle; drizzle is at 15:30. Fixed the table and check 19 (`weather-system/flow.ts`).
- Checks 12 and 20 could not show rings: the water starts 19 m from the Lake pose and 25 m from the survey camera. Added closer views (`campus.json`, `ground.bin`).
- Nothing sets leaf density, so January maples count as full. Milestone 2 now reads seasonal-phenology (`film.ts`, `curves.ts`).
- One setup error stops every feature and the map, so each part needs its own guard (`feature-modules/index.ts`).
- Check 18's dry jump could not happen while input was forced; rewritten.

**Medium**
- `current()` has no gain, and a wet kind can have rate 0 (`environment-state/index.ts`, `atmosphere.ts`).
- Added the `mixed` kind; unknown kinds now throw.
- The transport does not reset on teleport or a rain/snow change. Live receipts cover only slots 0 and 37 (`transport.ts`).
- Exact wind needs an environment pin (`environment-state/thing.ts`).
- `nightIrradiance` is shader text, and averaging up and down gives 0 for a level lamp (`night-light-rendering/field.ts`).
- Vehicle positions and sizes do exist; sources are now named (`road-contact.ts`, `motors.ts`, `navigation/thing.ts`).
- `groundChanged` gives part names, not places (`ground-surfaces`).
- The date comes only from the harness `when`; `rainQA` must wrap `walk.step` (`main.ts`, `weather.ts`).

**Low**
- Lake worst case is 77,922 triangles and 7 draws, not 77,924 and 8.
- Lake roughness already stops with the rain (`environment-state/index.ts`).
- April to November has 99.21 liquid days, not 94.7 (`climate.ts`).
- Shelter reach is 34.5 m, not 35 (`shelter.ts`).
- Corrected which tests read which uniforms (`tests/conditions.mjs`, `tools/things`).
- Check 13 now takes 28 pictures, enough to see a whole ring.
- Budgets are labelled chosen, with a baseline required first.

**NEEDS A RUNNING GAME**
- Whether drizzle, rain, downpour, splashes, veil and lamp cone look right.
- Whether all poses are clear, especially the new Lake shore pose on the sloping bank and the player inside the Stop shelter.
- The laid quay height (terrain data gives −4.870).
- Ring readability and flicker, and check 15's image limits.
- Pixel-identical snow between two pages.
- Shader compilation on real graphics hardware, and context loss.
- Baseline and added frame time, on an M1 MacBook Air and a real phone.
