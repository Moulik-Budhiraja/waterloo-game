The checker passed ("Spec ready: 4 milestones"). The spec is 8,554 words, with all 15 checks and 4 milestones kept. Only `design\specs\house-numbers-and-mailboxes.md` was edited. Everything was traced in code or recomputed, and no check was run in the game.

**Serious**
- Row R and its camera were outside the walkable world. Replaced with 155037257, Westcourt Place (`src/geo.ts`).
- 72 Garden Villas doors were missed. There are 1,751 doors, not 1,691 (`src/west-villa-facade.ts`).
- `addressPlate` gets no door key and skips unnumbered houses. Added a second hook (`src/city-homes.ts`).
- No building redraw request exists. Milestone 1 now adds one (`src/buildings.ts`).
- 104 doors called unusable have real unit labels. Added a rule for them (live address layer).
- 483 of the 1,502 numbered doors cannot be reached. Lookups now say so (`src/geo.ts`).
- Reload and missing-file checks abort the harness, so they now use a separate checker (`tools/things/capture-harness/run.mjs`).

**Medium**
- Harness cameras use a fixed 56° field, so I recomputed reading and detail distances (`src/things/capture-harness/browser.mjs`).
- The 2-of-255 pixel limit contradicted the allowed 0.25-pixel shift. New limits are chosen (arithmetic).
- Heights at 264 were 0.047 m low (`src/city-homes.ts`).
- Porch lamps give no light (`src/city-homes.ts`).
- Letter slots cannot fit house 264 or courtyard doors (`src/city-homes.ts`).
- "Crosshair on the object" needs `directOnly` (`src/things/interaction-arbitration/index.ts`).
- A doorbell sound needs an explicit range (`src/things/perception/senses.ts`).
- Damage already saves part conditions but never repairs them (`src/things/damage-model/parts.ts`).
- Stop and restart affect every feature (`src/main.ts`).

**Low**
- 239 Albert draws its own digits (`src/city-albert-towers.ts`).
- Added missing test readers of `city.number` (`tests/city-retail.test.mjs`, `tests/west-office.test.mjs`).
- Step limit is 0.75 m, not 0.60 (`design/specs/reach-and-press.md`).
- Triangle total is 74,480, not 72,560. The 85,000 allowance holds (arithmetic).

**NEEDS A RUNNING GAME**
- Whether people can read the numbers, by day and at 20:30.
- Whether trees hide doors in row R's wide view, especially 284.
- Whether detail changes are visible, and whether the new pixel limits suit them.
- Redraw time for nearby buildings, frame time, draw calls and memory.
- Whether numbers, bells and boxes clear the Garden Villas porches.
- How the reach, lid and chime look and sound.
