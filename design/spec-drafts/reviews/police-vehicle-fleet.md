The checker passes ("Spec ready: 6 milestones") at 9,970 words. All 22 checks and 6 milestones remain. I edited only `design/specs/police-vehicle-fleet.md`. No acceptance check was run. I ran only Node replays, `tests/response.test.mjs` (13 of 13 pass) and pose traces.

**Serious errors corrected**
- The reflective-text formula, night description and check 3 were wrong: `sign-face-generator/beams.ts`, `finish.ts`.
- Live traffic cars are solver bodies. Dressing one must change its size and mass: `physics-and-ragdoll/cars.ts`, `service.ts`.
- Check 4's exact timings can't be reproduced live. They are now a Node test plus separate pictures: `response.ts`, `traffic.ts`.
- A one-step save with the framework is impossible: `feature-modules/storage.ts`.
- A failed model load during setup would stop every feature: `feature-modules/index.ts`.
- `residentSpawn` repeats when areas reload, and nothing reports a driver leaving: `traffic.ts`, `resident-model/sources.ts`.
- Checks 5 and 20 used BAY, 92 m from any lane. They now use a new ROAD pose: `traffic.ts`.
- Check 22's yard overlapped a building. It moved to (360, −150): layout and collision data.

**Medium**
- The player hid the text in REAR, FRONT and UNIT, and the opening door hit the player at DOOR: `camera.ts`.
- Textures exceeded the vehicle allowance: 22.37 MB, now 13.98: asset-pipeline spec.
- A dressed driver could change in view at 160 m. The limit is now 274 m: `traffic.ts`.
- Added missing hooks for body sizes, locked doors, driver clothes, perception and snow: `cabins.ts`, `driving.ts`, `perception/cabins.ts`, `surface-weather-layer/vehicles.ts`.
- Test setup now uses the harness `when` and `seed` fields: `capture-harness/schema.mjs`.
- Unknown names are refused, listener errors are isolated, and unbuilt groups return `unbuilt`.
- The command van's rooms were too long, and seven window bars couldn't cover the glass at 35 mm gaps (draft arithmetic).

**Low**
- Driver count 557 is now 396 at noon and 489 at 16:00: `traffic.ts` replay.
- Geometry is 12.2 MB, not 12.3.
- Car paint and film aren't material-library families: `material-library/catalog.ts`.
- `police` in the events calendar means officer posts: `events-calendar/operations.ts`.

To stay under 10,000 words I also cut some descriptive detail, including the van's towing-map display and the canine unit's all-weather climate rule.

**NEEDS A RUNNING GAME**
- Whether each pose shows and reads its text, including trees and parked cars in view.
- Loaded traffic counts, and so how many patrols appear.
- Station-call timing with the live solver.
- The 0.10 ms, 1.0 ms and pixel-difference limits on Ralph.
