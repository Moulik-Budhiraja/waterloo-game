**Checker:** passed ("Spec ready: 12 milestones"). **Words:** 9,987. All 39 checks are kept. Everything was traced in code or Node; nothing was run in the game.

**Serious**
- The lamp `override` is unused and drops rear lamps; added a layout hook (`night-light-rendering/vehicles.ts`, `src/motors.ts`).
- Weather and ambient light assume one car batch and equal axles; changed to a list with separate axle distances (`surface-weather-layer/vehicles.ts`, `ambient-light-and-occlusion/motion.ts`).
- 12 required features are not built, and requiring one stops the game (`feature-modules/index.ts`).
- Over 40 separate parts would break the 24/12/6 draw limits; now four parts plus ranges (`asset-pipeline/index.ts`).
- Only PNG textures load, so 1,024 maps cost 16.8 MB; now 512 maps, 4.19 MB (`asset-pipeline/measure.mjs`).
- Checks 25, 27, 30 and 33–36 could not be set up; given new positions and test controls (`connections.ts`, `traffic.ts`, `campus.json`).
- Checks need traffic, residents and the date held; added `still()` and clock pinning (`exposure-and-tonemapping/qa.ts`, `game-clock/live.ts`).
- Lot C is not a budget case; it must be recorded in milestone 3 (`performance-budget/cases.mjs`).

**Medium**
- Lots W and V1 are student lots: 724 compacts, not 708; all shares recomputed (`campus.json`).
- Worst view recounted: 55 draw calls, 702,500 triangles (parked-car data).
- Wheel turn ratio is 1.0625 for driven cars, 1.053 for some traffic (`physics-and-ragdoll/cars.ts`, `traffic.ts`).
- Front wheels are not steered today; added a rule and hook (`src/driving.ts`).
- Hatchbacks would be labelled "Sedan"; added a hook (`connections.ts`).
- Taken traffic cars keep 1,480 kg (`physics-and-ragdoll/cars.ts`).
- Detail switching allows at most 1/255 difference and identical coverage (`level-of-detail`).

**Low**
- E confirms and Escape closes the dialog (`ui-framework/thing.ts`).
- Tyres sink 0–20 mm (`src/stalls.ts`).
- No event exists for a new key (`city-state.ts`).
- Corrected the test list, the `sedan.glb` path and the restart call.

**NEEDS A RUNNING GAME**
- Whether reduced models pass the picture test at 30 and 90 m.
- Lot C baseline, frame time and memory on both devices.
- Whether files arrive before loading ends.
- Whether signs block any check view.
- How many compacts pass in 10 minutes with physics, trains and pedestrians.
- How doors, seats, steered wheels and lamps look.
- Whether one person can name 17 of the 19 bodies.
