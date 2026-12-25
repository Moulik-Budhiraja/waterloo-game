The checker passes: "Spec ready: 8 milestones". The spec is 9,922 words, with all 8 milestones and 27 checks kept. I traced everything in code and Node prototypes; I ran no acceptance check in the game.

**Serious**
- Cover code 2 is rail bed, not asphalt, so the draft would have embedded nearly the whole line (`tools/surfaces.mjs`).
- `grade()` clears its list, and track heights are needed before the track grade exists. There is now one combined grade applied in two calls (`src/height.ts`, `src/layout.ts`).
- The build must record new height and cover reads, or the game does not start (`tools/things/world-streaming/queries.mjs`).
- Track must build synchronously. One asset or setup failure could stop a destination or every feature (`src/things/world-streaming/local.ts`, `src/things/feature-modules/index.ts`).
- Triangle budgets missed track in view and the measured baselines. New limits are 800,000 or 1,300,000 on laptop and 680,000 on phone (`src/site.ts`, `design/specs/performance-budget.md`).
- Check setup now uses the harness's real fields (`tools/things/capture-harness/schema.mjs`).

**Medium**
- The wide camera at Caroline Street was inside a building (`public/assets/campus.json`).
- Wheel errors are 0.020 m and 0.19 m, not 0.039 m and 0.54 m (`src/transit.ts`).
- Check 11 sampled beside the second track, and check 20 lacked its final height, 11.275 m (`src/rail-line.ts`).
- The foot ramp broke the 40-degree limit (`src/things/player-controller`).
- `registerFinish` cannot add maps (`src/things/material-library`), and `loadLevel` cannot read KTX2 (`src/things/asset-pipeline/index.ts`).
- Calibration review accepts only two benches (`tools/things/asset-pipeline/review.mjs`).
- Snow is a cover blend without thickness (`src/things/surface-weather-layer/service.ts`).
- The support order and hiding trains were wrong (`src/physics.ts`, `src/main.ts`).
- Streams near the track were missed (`public/assets/campus.json`).

**Low**
- The 15-sided tyre misses its lowest point (`src/light-rail.ts`).
- The sharpest kink is 11.9 degrees, not 9.9, and there is no Research and Technology station (`src/rail-line.ts`).
- Missing callers, tests and tools were added.

**NEEDS A RUNNING GAME**
- Whether trees or buildings block the C and W views.
- How the raised road, slab ends and paint look, and whether they flicker.
- Start-up time with the `cells` list.
- The kit's real triangles, draws, frame time and memory, and the old track's cost.
- The distances where detail levels switch unseen.
- How walking over the rails feels.

Only `design\specs\railway-track-kit.md` was edited, and nothing was committed. Three modified wishlist files in git status are not mine.
