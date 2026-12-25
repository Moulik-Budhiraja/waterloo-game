I finished correcting `design\specs\podium-condo-towers.md`. The checker passes ("Spec ready: 4 milestones") at 9,990 words. Everything was traced in code and data. Nothing was run in the game.

**Serious**
- **Guard failure:** a part ignores hits at 0 points, so crack-then-missing needs two parts, a pane and an interlayer (`src/things/damage-model/parts.ts`).
- **Tower swap:** this item, not the shell, must suppress the old drawing, skyline range and barriers (`design/specs/building-shell-generator.md`). That needs new hooks in `src/city-skyline.ts`, `src/buildings.ts` and `src/physics.ts`.
- **Terraces and balconies:** they have no floor or route today, and walls rise the full tower height (`src/physics.ts`). Checks now use a test world and placement control.
- **203 Albert balconies:** 84 slabs and 168 dwelling balconies, not 210, with corrected depths (`src/city-albert-towers.ts`).
- **Optional services:** a missing required ID, or a throw in `setup`, stops every feature (`src/things/feature-modules/index.ts`).
- **Kitchener check:** it relied on a saved query that does not exist. It now uses a fixture, and milestone 4 saves a dated copy.

**Medium**
- **Hub budget:** 63,360 and 93,360 triangles, not 54,144 and 84,144 (`src/city-facades.ts`).
- **Performance check:** the budget commands measure only built-in cases (`tools/things/performance-budget/pairs.mjs`).
- **Test setup:** harness date, seed and camera angles (`tools/things/capture-harness`), and weather pins (`src/things/environment-state/service.ts`).
- **Detail:** batch and `visibleRooms` meanings (`src/things/level-of-detail/index.ts`).
- **Upper-façade functions:** the list was incomplete (`src/city-skin.ts`, `src/city-store-walls.ts`, `src/city-icon.ts`).
- **Terrace:** qualifying roof defined, giving about 161 m² at 203 Albert (`public/assets/campus.json`).

**Low**
- Edge distances are midpoint distances, and 203 Lester has two extra small parts (`public/assets/campus.json`).
- Punched-bay pitches (`src/city-facades.ts`).
- Patio opening size (exterior-door-family).
- `tools/city-linden.mjs` added to the data tools.
- Ticket method names now match the shell spec.
- I cut the unused Garment Street reference and some rationale to fit the limit.

**NEEDS A RUNNING GAME**
- Views A to E and the check 8 and 9 cameras: framing, dry ground, and occlusion by trees or props.
- Whether reduced detail matches full detail within 1 of 255.
- Real triangles, draws, milliseconds and memory. All current figures are plans.
- Whether hiding the old 203 Albert group leaves a clean preview.
- How cracked glass, night light, rain and snow look.
