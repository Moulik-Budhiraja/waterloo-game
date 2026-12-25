The checker passes ("Spec ready: 12 milestones") at 9,985 words. All 40 checks and 12 milestones remain, and only `design/specs/old-beaters-1995-2007.md` changed.

Parked-car draws, stall fit, player poses, camera arm and fallback handling were recomputed in Node. The 0–100 km/h table was not; it stays labelled as the author's copy.

**Serious**
- The dead-engine gate also cancelled S braking. It now removes only drive force, and counts summed sub-step time (`physics-and-ragdoll/cars.ts` `request`, `driving.ts`).
- Starter sound could never play: `Stage.road` covers only `traffic.visible`, so the player's car is silent today (`sound.ts`).
- A `setup` error stops every feature and the map, not just this one (`feature-modules/index.ts`).

**Medium**
- Check 36 needed reference devices that don't exist. It now uses the provisional ledger profiles (`tools/things/performance-budget`).
- Check 27 waited on unbuilt physics. Milestone 9 now delivers a Node bench.
- Check 12 needed the unbuilt `wheels-and-tyres`. It now has a part that runs without it.
- Check 32 had no way to break an engine. It gives the exact call, which I ran against `damage-model/model.ts` in Node.
- Checks 28, 35 and 38 now give the exact barrier call, door sequence and save flush (`physics.ts`, `cabins.ts`, `main.ts`). The weight change in 38 moved to Node because the pack is baked.
- Lamp dimming named no file; it needs `night-light-rendering/vehicles.ts`.
- Temperature now comes from `environment-state`, and the notice needs an entry in `messages.ts`.
- Added pass order before `luxury-cars`, whose spec already defers to this draw.

**Low**
- Wheel covers: 294 own, 210 lost, 107 odd, 21 spare (was 302/218/112).
- Median mileage: 285,000 km (was 288,000).
- An ordinary sedan reaches 50 km/h in 2.6 s today; 3.7 s is the physics spec's figure.
- `clockQA.pin` sets no seed.
- The pack needs `was.matrix` as plain numbers.
- Save version and scope, bad-input refusals and throwing listeners are now specified.
- I shortened prose to stay under the limit.

**NEEDS A RUNNING GAME**
- Solver speeds and stopping distances within 8%, and rolling restarts.
- Look of rust, tape, paint and lamps; player and fixed-camera framing.
- Starter sound and dimming.
- Detail-level pixel equality and switch distances.
- Frame time, draw calls and memory.
- Door timings, two-door clearance and headlamp positions.
- Reload position within 0.02 m, late or rejected assets, and restart leaks.
