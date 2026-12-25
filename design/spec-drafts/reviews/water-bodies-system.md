The water bodies spec is corrected in place. The checker passes ("Spec ready: 7 milestones") at 9,968 words. All 25 checks and 7 milestones remain. I edited no other project file and committed nothing.

File: `design\specs\water-bodies-system.md` (proof paths below are relative to the project folder)

**Serious**
- Requiring `city-terrain-elevation`, which has no code, would stop every feature: `src/things/feature-modules/index.ts`
- Beds are cut once at startup, not by tile: `src/layout.ts`, `src/height.ts`
- Bed changes need `pack.mjs` rerun, or height queries throw: `src/things/world-streaming/ground.ts`
- A rejected `stage` cancels the whole page: `src/things/world-streaming/index.ts`
- Swimming is hard-coded to Silver Lake, in two entry paths: `src/physics.ts`, `src/things/player-controller/step.ts`
- Per-step water force prevents sleep, so I added a `waterLoad` hook: `src/things/physics-and-ragdoll/solver.ts`
- Creek figures did not fit a fixed bed. Now 0.199 m deep at 0.415 m/s on 6 October: recalculated from `public/assets/ground.bin`
- Lab cars are never saved, and car saves omit flooding: `src/things/physics-and-ragdoll/lab.ts`, `cars.ts`

**Medium**
- Covered creek sections and three overlapping outlines: `public/assets/ground.bin`, `campus.json`
- Check 8 takes 25.8 s, not 22.9 s; Columbia Lake's deepest point moved: recalculated from `campus.json`
- Fallen residents are not returned to the bank: `falls.ts`
- Daily temperatures come from `anchors(date)`: `src/things/temperature-and-comfort/curve.ts`
- Parking also refuses exits above 0.55 m/s: `src/driving.ts`
- Check 25 cannot run in the capture harness: `src/things/capture-harness/browser.mjs`
- Car water barriers stay until milestone 5: `src/things/physics-and-ragdoll/world.ts`
- Player position is not saved, so the swimming-reload claim was wrong: no save code found

**Low**
- Lake areas and the Strauss Lake name: `campus.json`
- Harness view is 56°: `src/things/capture-harness/browser.mjs`
- `waterFlow` holds wind drift: `src/things/wind-field/water.ts`
- Also corrected: clock signatures, the list of `wet` readers, and "chosen, unmeasured" labels on performance limits

**NEEDS A RUNNING GAME**
- Camera and standing poses in checks 2, 3, 6, 9, 13, 14, 16 and 17
- Feel values listed after check 25
- Startup time added by bed cuts
- Query, frame and physics-step timings
- Look of the shore edge, damp band and water colours
- `waterLoad` sleep and car tipping in play
