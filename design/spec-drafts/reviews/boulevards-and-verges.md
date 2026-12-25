The spec checker passes with no errors, and the corrected draft is 7,439 words. All 21 checks and 4 milestones are still there. I traced everything in code and data; none of it was run in the game.

**Serious**
- The camera looks down 0.373 rad, not 0.48, so the target pixels in checks 1, 9 and 12 were wrong. In check 2 they changed because fixed capture cameras use a 56° field (`src/camera.ts`, `src/things/capture-harness/browser.mjs`).
- The north driveway cut was misplaced and the example rut lay on asphalt. The rut is now on grass, with check 9 recalculated (`public/assets/campus.json`, `cover.bin`).
- Check 8 expected the player to sink 35 mm. The round capsule sinks only about 21 mm (`src/things/player-controller/support.ts`).
- `stageGround` accepts only Ring Road curb runs, and the `Grade` fallback cannot do the job. Milestone 2 now extends `stageGround` (`src/things/ground-surfaces/refresh.ts`, `src/height.ts`).
- A setup error in one feature stops the whole game from opening (`src/things/feature-modules/index.ts`).
- Eight services the draft relies on are not built. The draft now says so, and milestone 1 needs lawn-grass-system.

**Medium**
- Grass grip of 0.55/0.38 is only planned; cars use 1.35 everywhere (`src/things/physics-and-ragdoll/cars.ts`).
- Weather is random per save, so checks now pin winter severity (weather-system).
- Test dates now use the harness `when` field, and timing runs outside the harness (`browser.mjs`).
- Trees have no municipal IDs today, and ID lookup is planned for offline use only (`campus.json`, `design/specs/city-tree-inventory.md`).
- Snow is only a white coat; the ground does not rise (environment-state, surface-weather-layer).
- There is no shared event bus, and `ctx.get` works only for listed requirements (`feature-modules/index.ts`).
- The saved road data lacks the median flag (`tools/things/street-furniture-survey`).

**Low**
- Strip widths are 2.58 m and 3.68 m, not 2.55 m and 3.70 m (`campus.json`).
- One curb ring lies inside another, so 2,281 m² was counted twice (`campus.json`).
- `groundQA.settled()` takes no revision (`ground-surfaces/thing.ts`).
- I recalculated the triangle budget with rut meshes: 29,880 of 30,000.

**NEEDS A RUNNING GAME**
- Whether pixel positions match, and what tree crowns or the player hide.
- Capsule sink, wheel drop and the walk across the rut.
- Rut mesh accuracy, seams and triangle count.
- Frame time, draw count, memory after streaming, and the cost of the five-month snowfall scan.
- How burn, weeds, snow cover and detail changes look.

The corrected spec is `design\specs\boulevards-and-verges.md`.
