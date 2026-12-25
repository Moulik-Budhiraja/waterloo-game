The spec passes `node tools/world/spec.mjs` (6 milestones) at **9,983 words**. All 21 checks were traced in code and map data; none was run. I shortened other text to stay under the limit.

Only `design\specs\freehold-row-townhouses.md` was edited. Paths below are relative to the project folder; `T/` means `src/things/`.

**Serious**
- Rows load after `publish`, because travel waits for every `stage`: `T/world-streaming/index.ts`
- A failed first door bind sends no `failed` notice: `T/exterior-door-family/index.ts`
- A setup error stops the game: `T/feature-modules/index.ts`
- Updates and timers do not run while the harness settles: `T/capture-harness/browser.mjs`
- Removed buildings would be made again: `src/buildings.ts`
- Check 21 named the wrong building, and check 20's second pose was behind its row: `public/assets/campus.json`
- Check 20 now waits for four services that have no code.

**Medium**
- `registerFloor` does not exist, and navigation ignores such floors: `src/physics.ts`, `T/navigation/index.ts`
- Damage calls need `bindOwner` and current revisions: `T/damage-model/model.ts`
- A second barrier mask throws: `T/damage-model/world.ts`
- Reduced models need a `proof`, and only the player camera selects them: `T/level-of-detail/index.ts`
- The skyline can redraw tall adopted rows: `src/city-skyline.ts`
- A single sidelight stands on the `hand` side: `T/exterior-door-family/fit.ts`
- Check 8 repeated addresses that the draft itself refuses.
- Check 16's carport was hidden from the player's view.

**Low**
- Check 3's stopping distance: `T/player-controller/cast.ts`
- The 0.20 m step limit: `T/player-controller/support.ts`
- False inventory claim, winter test date, home key format, and missing callers and tests.

**NEEDS A RUNNING GAME**
- Real ground at the test lawn and Westcourt Place. I decoded the height grid, but not the game's own terrain edits or barrier collision.
- Whether the player walks smoothly over steps and porch-edge barriers.
- Whether trees or props block any pose.
- Whether reduced models are ever selected at these poses, and whether the change is visible.
- Image comparisons, including unchanged buildings.
- Whether the harness survives a cancelled page load.
- Frame times, draw calls and triangles.
