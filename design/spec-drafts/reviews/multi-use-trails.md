I corrected the spec from the code. **The checker passed with 4 milestones. The spec is 9,200 words**, and all 15 checks remain. I edited only `design\specs\multi-use-trails.md`. No check was run in the game.

Paths below are relative to the project folder.

**Serious**
- `stageGround` only changes existing curb runs. Trails now enter through the offline ground build: `src/things/ground-surfaces/refresh.ts`, `tools/things/ground-surfaces/record.mjs`.
- Terrain and marking services were described as existing but are only specs. Height now uses `Ground.grade`: `src/height.ts`.
- New trail colours cannot reach the ground shader or the flight overview: `src/graphics.ts`, `src/things/ground-surfaces/flight.ts`.
- Stone dust sounds like grass today: `src/sound.ts`.
- Navigation has no cycling mode, and a closed trip needs a new `plan`: `src/things/navigation/index.ts`. Residents, dogs and cyclists do not use it: `src/paths.ts`, `src/dog-walk.ts`, `src/cycle-paths.ts`.
- One failed setup stops every feature, so the fallbacks were wrong: `src/things/feature-modules/index.ts`.
- The Clair Lake West Connector is already built: `src/west-connector.ts`.

**Medium**
- Walk distances used an old controller. The Fork walk ended on grass, and all end points are recomputed: `src/things/player-controller/drive.ts`.
- The Phillip walk stopped before the parking entrance. I added a longer walk: `public/assets/campus.json`.
- The 45 s limit is real time, and trails cannot fail apart from their ground: `src/things/ground-surfaces/atlas.ts`.
- The test date, camera lens and timing method were wrong: `src/things/capture-harness/browser.mjs`.
- The level patch now sits on clear lawn and survives a reload: `public/assets/ground.bin`.
- The stone-dust bump check omitted the limit at the next station (arithmetic).
- Performance limits are now marked as chosen, with measurements a builder must take first.

**Low**
- `walk.trail` is already taken, and `trailQA` needs a getter: `src/main.ts`.
- The lists of `campus.streets` readers and tests were wrong or incomplete: `src/travel.ts`, `tests/`.
- Fork's main path is two city rows (city layer 31).
- The Combermere strip offset was wrong: `public/assets/things/ground-surfaces/-5_2.bin`.

**NEEDS A RUNNING GAME**
- Whether finishes, edges, grit and wear look right, close up and from the flight view.
- Whether trees or props block the poses or the level patch.
- Actual walk end points on finished ground.
- Startup cost of the height grades, frame time, and spare triangles per tile.
- Page failure and retry in a real browser.

---
Note from the coordinating thread: this is the second trace. The first was interrupted before saving its edits. It also reported that the Laurel test point is 1,637 m from the world centre, outside the 1,300 m playable edge (`src/geo.ts`). The second trace's reply does not mention this, so check the Laurel point.
