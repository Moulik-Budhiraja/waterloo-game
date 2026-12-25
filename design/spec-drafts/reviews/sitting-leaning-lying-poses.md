The checker passes ("Spec ready: 8 milestones") at 9,968 words. All 47 poses, 28 checks and 8 milestones remain. This was traced in code only; none of the checks were run.

Spec: `design\specs\sitting-leaning-lying-poses.md`

**Serious**
- `seated()` returning true blocks falls, so the draft's change was backwards: `src/things/physics-and-ragdoll/falls.ts`
- Test controls did not fit the adapter; all checks rewritten: `src/things/capture-harness/thing.ts`
- Usable bench depth is 0.476 m: `campus-bench.glb`
- Backpacks reach 0.346 m behind the hips: `student.glb`, `pedestrian.glb`
- `probe` has no seat tops to hit: `src/physics.ts`
- A setup failure stops the game, and one item cannot restart alone: `src/things/feature-modules/index.ts`, `src/main.ts`
- Resident objects are rebuilt, so rests are keyed by ID: `src/crowd.ts`
- Label-based eye heights are wrong: `src/things/perception/population.ts`

**Medium**
- Outdoor sitters are static; the widest bus pair needs 0.516 m: `src/crowd.ts`
- Sideways input shifts seats; slides and piano share `life.seat`: `src/life.ts`
- Limestone tops are uneven: `src/edge-stones.ts`
- Coutts walking is a ramp: `src/coutts-steps.ts`
- Cars show only drivers: `src/cabins.ts`
- No cloth or creak sounds: `src/things/audio-system/index.ts`
- No jacket grip: `src/things/held-props-and-grips`
- The weather field is `wetness`, not `surface.wet`: `src/things/surface-weather-layer/service.ts`
- 0.66 ms is a test limit: `tools/things/character-animation/cost.mjs`
- New: the stool foot bar needs hips 0.05 m back: `src/furniture.ts`
- New: check 18's lean point was on a truss post: `src/park-boardwalk.ts`

**Low**
- Leg reach is 0.830 m: `src/things/character-animation/base.ts`, `feet.ts`
- Four labels were missing: `src/crowd.ts`, `src/study-terrace.ts`
- File count is 119, by text search
- 0.9305 m is now a chosen test counter height; the 0.4525 m cushion was dropped (neither is in `src`)

**NEEDS A RUNNING GAME**
- CPU cost of 44 bodies today, and the added cost and fit time
- Whether poses read clearly at 25 m, and whether cloth, limbs or packs intersect
- Whether each camera view is clear, and the bench offer in check 5 appears first
- Drawn height of limestone block 5 under the sitter
- Lawn coverage at check 21's place
- Audit totals against the 35,340-seat census
- Jacket draw calls and triangles
- Sound levels, and whether the chosen timings look natural
