I traced the draft through the code and corrected it in place. The checker passes ("Spec ready: 4 milestones") at **9,411 words**. All 16 checks, four milestones and hooks remain. Nothing was run in the game.

**Serious**
- Zero-scale hiding of old plants broke the wind shader's matrix inverse; they are now lowered instead (`src/things/wind-field/foliage.ts`).
- Wind hooks cannot be removed, so a restart would have duplicated them (`src/things/wind-field/motion.ts`).
- Fixed test cameras would have shown detail chosen from the player's position (`src/atmosphere.ts`, capture harness).
- Bulbs were placed inside the Tatham Centre, a picnic table, walls and a tree. New slot rules bring the campus total to 1,746 clumps and the displays to 799 (`public/assets/campus.json`, `src/physics.ts`).
- Two check 13 poses stood inside the Tatham Centre and have been replaced.
- Snow history is random per save, so checks now default to no snow (`src/things/weather-system`).
- Check 3 needed `hold`, which arrived only in milestone 3; it is now in milestone 1.
- One failed setup stops every feature, so model errors are now caught locally (`src/things/feature-modules/index.ts`).
- Features cannot see traffic or pets, so a contacts hook is now specified (same file).

**Medium**
- Check 7's `'Clear'` pin switched off the planned snow (`src/things/game-clock/live.ts`).
- The effects of live weather, pinned snow and reloads were misdescribed (`src/things/environment-state`, `src/things/surface-weather-layer/service.ts`).
- Old display plants returned before the bulbs were lifted; both now happen together.
- `level-of-detail` cannot switch thousands of clumps (`src/things/level-of-detail/index.ts`).
- Timing must use an ordinary page, because the harness freezes the timer (`src/things/capture-harness/browser.mjs`).
- Budgets are now labelled as chosen, with a baseline required first.

**Low**
- `src/west-gardens.ts` has a different `planting`, now marked as no change.
- Added a fallback for missing snow samples, the `replacePins` owner argument, and a note that the calling features are unbuilt.
- Removed the instruction to hide people and cars, as I found no such control.

**NEEDS A RUNNING GAME**
- Whether trees, people or cars block any view, especially the Victorian Garden displays.
- Whether the plants are recognisable, and how snow edges, colours and flattened stems look.
- Whether old plants appear inside the campus beds; none did in Node.
- Whether detail changes are visible, and whether check 14's pixel limits hold.
- Frame time, draws, triangles and memory.
- Walking feel and timing in check 12.

Check 15 and the yard part of check 16 also need the unbuilt `vegetation-placement-rules`.

The spec is `design\specs\spring-bulbs.md`.
