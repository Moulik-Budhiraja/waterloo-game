The spec checker passed with 5 milestones. The draft is now 9,307 words, up from 8,298. Everything below was traced in code or worked out by script; nothing was run in the game.

**File edited:** `design\specs\house-factory-worker-houses.md`

Paths below are under the project folder.

**Serious**
- **Porch floor:** nothing lets a player stand on the porch, and residents would walk through it. Milestone 1 now delivers a floor hook (`src\physics.ts`, `src\things\navigation\index.ts`).
- **Roof:** deck thickness was added on top instead of taken from the headroom. I recomputed heights, room widths, window limits and checks 1, 5, 7 and 16 (`design\specs\roof-kit.md`).
- **Damage:** the model has no support rule, masses or remove call. This item now owns the support rule, and check 13 is rewritten (`src\things\damage-model\`).
- **Services:** optional lookup does not exist, and an uncaught stage error fails the whole area (feature host, `src\things\world-streaming\`).
- **Detail levels:** a shared batch name forces every house to full detail (`src\things\level-of-detail\index.ts`).
- **Front door:** the draft gave the wall opening as the door size (`src\things\exterior-door-family\`).

**Medium**
- **Check 17:** its positions are outside the 1,300 m world boundary, so only its "unavailable" audit can run today (`src\geo.ts`).
- **Checks 4 and 15:** failures must be injected inside the adapter, and the harness cannot time frames (`tools\things\capture-harness\`).
- **Source data:** the draft missed the built heritage data. The test outlines are not in the project (`tools\things\kitchener-heritage-districts\`).
- **Shingle:** `#C2C1AD` is asbestos cement, not wood (`design\specs\facade-material-palettes.md`).
- **Flight view:** skipping a house must keep the random roof sequence (`src\aerial.ts`).

**Low**
- 0.54 ÷ 0.18 rounds up to 4 steps in JavaScript.
- Pier mass is now 273 kg (`design\specs\roof-kit.md`).
- Basement window well and trim color sources are now stated (`design\specs\residential-window-family.md`, `src\city-homes.ts`).
- The site includes marked pitches, and its ground range is corrected (`public\assets\campus.json`, `public\assets\ground.bin`).
- The scene limit can be 1.2 times the baseline (`design\specs\performance-budget.md`).

**Not verified:** I could not reach Kitchener's server, so the 14 outlines, their sizes and the 2,902-row totals remain the draft's figures. The new roof range in check 16 is adjusted from those totals.

**NEEDS A RUNNING GAME**
- Whether each camera view is clear and shows the named parts
- Porch climbing, stopping at the door, and residents' routes with the new hook
- Which detail levels pass the image comparison
- Baseline calls, triangles, memory and frame times
- Brick color in evening light, visible pitch lines, and rain under the porch
