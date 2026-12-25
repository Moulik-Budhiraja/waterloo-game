The checker passes ("Spec ready: 12 milestones") at 9,987 words. All 39 checks and 12 milestones remain, and no other file changed. Everything was traced in code or computed in Node; nothing was run in the game.

**Serious**
- The DOOR view and check 15 faced away from the car, so E and the walk-in could not work: `src/things/interaction-arbitration/index.ts`
- Before milestone 9, bodies 50–69 had no batch, door cut or mass: `src/motors.ts`, `src/cabins.ts`, `src/things/physics-and-ragdoll/wheels.ts`
- The `road()` test car's hold was cleared, and `still` had stopped traffic: `src/cabins.ts`, `src/traffic.ts`
- The first drivers spawn inside the constructor, before `fleet` was set: `src/traffic.ts`
- The browser audit and fixed cameras saw only streamed pages. The audit now runs in Node, and each view says where to stand: `src/things/world-streaming/local.ts`
- The saved-car height fix was in the wrong place: `src/things/physics-and-ragdoll/cars.ts`
- `delay` and `reject` were lost on reload. They now use `sessionStorage`; this follows from page reload, not a file.

**Medium**
- Check 26 had speed and distance swapped (10.97 m/s after 11.12 m): `src/driving.ts`
- Door keys collided between bodies: `src/cabins.ts`
- Wheel turn uses 0.34 m, not 0.333 m: `src/things/physics-and-ragdoll/wheels.ts`
- Rear lamps were dropped: `src/things/night-light-rendering/vehicles.ts`
- Paint and rubber families do not exist: `src/things/material-library/catalog.ts`
- The compressed-texture loader serves only its own arrays: `src/things/material-library/resources.ts`
- Asset draw counts and level 2 part names were wrong: `src/things/asset-pipeline/index.ts`
- Level-of-detail limits, and cars behind the camera, were wrong: `src/things/level-of-detail/policy.ts`
- Swaps must call `Motors.update`: `src/motors.ts`
- No event reports a new key, so the spec now compares the key list.

**Low**
- Check 15 stop distance is 1.241 m: `src/physics.ts`
- Dialog text, prompts and the 0.84 s timing: `src/connections.ts`, `src/cabins.ts`
- Missing file rows added: `population.ts`, `car-lab.ts`, `product.ts`
- Check 38 now has exact counts, 158 and 70, computed in Node.
- Checks 3 and 5 had unclear timing and date steps.

**NEEDS A RUNNING GAME**
- Solver speeds, stopping distances and steering (checks 26, 27)
- Frame time, memory and draw costs (35)
- Level switch distances and the 1/255 picture test (33, 34)
- Load, retry and swap timing (3, 39)
- Framing and visibility of every view, including the ROAD camera
- Readability of body looks, lamps and signs (4, 10–23, 29–31)
- Tyre contact and settling after a reload (1, 2, 37)
- Door, seat and head clearance in motion (25, 32)
- Counts, if the pickup and van passes are installed first
