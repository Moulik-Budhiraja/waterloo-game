I corrected the draft, and the checker passes ("Spec ready: 6 milestones"). It is now 9,994 words, with 25 checks and 6 milestones. Everything was traced in code and data; nothing was run in the game.

File: `design\specs\engineering-2.md`

**Serious**
- **Doors:** 25 lab leaves, not 27. Lever's "pair" is a closet, and 3347 has one hall door. Fragments block 1783's door. (`public/assets/assembly.json`)
- **Glass:** 63 clear panes, not 70. (`src/eng-two-shell.ts`)
- **Damage keys:** the `omit` rule would have shifted saved keys. (`src/measured.ts`)
- **Damage:** `registerBody` rejects objects, doors break at 50 DP, and break times ignore the calendar. (`src/things/damage-model`)
- **Door control:** leaves close themselves, and only one access policy can exist. (`src/things/door-handling`)
- **Lighting:** no room light can be switched today. (`src/lighting.ts`)
- **Plates:** `platesReady` cannot arrive for E2 yet, so a fallback plate was added. (`src/things/room-plates`)

**Medium**
- Several room rectangles and row positions were wrong. (`assembly.json`)
- E2 loads at 42 m, not 74 m. (`src/interiors.ts`)
- Sessions now skip holidays and reading week. (`src/things/game-clock/calendar.ts`)
- Checks 6, 11 and 12 had bad positions. Check 13 expected the wrong events, and check 20 ran into a wall. (`assembly.json`, the spec's session table, `tests/routes.mjs`)
- Check 22 reloaded mid-take, and check 25 timed inside the harness. (`src/things/capture-harness`)
- The 219-region count was not reproducible, so a gap-closing rule replaces it. (`assembly.json`)

**Low**
- Courtyard cost is 81,800 triangles and 30 draws.
- Paving height, wear shares and the list of importing files were corrected. (test-world terrain, `material-library/catalog.ts`, imports in `src`)

**NEEDS A RUNNING GAME**
- Whether the fixed cameras are clear, especially check 11.
- Whether equipment in 2345 is visible from the courtyard.
- Whether plates, signs and door glass are readable.
- Night appearance, and the 1/255 detail comparison.
- Real triangle, draw, memory and timing figures.

Two notes: I used one `sed` command, instead of the Edit tool, to shorten table separator rows. My probe scripts (`e2-hook.mjs`, `e2-probe*.mjs`, `e2t-*.mjs`) remain in `queue\runs`.
