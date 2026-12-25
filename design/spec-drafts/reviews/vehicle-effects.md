The checker passed ("Spec ready: 9 milestones") at 9,950 words. The spec still has all 30 acceptance checks and 9 milestones. I traced everything in code and Node, and never ran the game.

**Serious**
- An optional feature listed as required, or an error in `setup`, stops the whole game: `src/things/feature-modules/index.ts`.
- The physics service is replaced inside the body lab, so subscriptions must move: `src/things/damage-model/thing.ts`.
- Live-traffic checks could not run while the lab was active, so they now have a street setup: `src/main.ts`.
- Pinned snow never fills or melts, and a pinned clock never steps, so the fill, thaw and ageing checks could not pass: `surface-weather-layer/winter.ts`, `game-clock/live.ts`.
- Burnout mass, heat and delay were wrong: `design/specs/vehicle-handling-physics.md`.
- The overturned slide had no setup, and one roof sends many events per step: `physics-and-ragdoll/solver.ts`, `wheels.ts`.
- The 14-byte saved mark could not hold its position. It is now 16 bytes, by my arithmetic.

**Medium**
- Nine tyre throws, not six: `ground-material-behaviour.md`.
- Electric cars are decided by colour or lab id: `road-contact.ts`, `traffic.ts`.
- Lane demand differs by campus and weekday: `src/traffic-hours.ts`.
- No slip speed is reported, so it is now derived: `vehicle-handling-physics.md`.
- Lamps come from `query`, with candela divided by 20: `night-light-rendering/`.
- Mirror passes would draw effects twice, and fast travel would freeze them: `src/main.ts`, `motors.ts`.
- Phone lane pieces overflowed at the busiest point: `campus.json`.
- No graphics timer exists, so the cost check now uses pixel reads (searched `src` and `tools`).
- Natural slush is rare: `surface-weather-layer/film.ts`.

**Low**
- Spray tail length was recalculated.
- There are five engine states: `vehicle-framework.md`.
- Beam weather list was corrected, and zero visibility is handled: `weather-system/sample.ts`.
- Five meshes, not four.
- Spark spec name corrected: `utility-cabinets-and-pedestals.md`.
- `curve()` path corrected: `temperature-and-comfort/curve.ts`.

**NEEDS A RUNNING GAME**
- How vapour, smoke, spray and beams look, and whether the driver can still see in the chase view.
- Brightness of marks and beams at night after exposure.
- Real update, graphics and save cost.
- Whether render layer 3 keeps effects out of every mirror pass.
- Whether the LOT-WIDE, RUN-START, RUN-SIDE and PLAZA views are clear.
- Contacts and stopping distance of an overturned chassis.
- Recovery after graphics context loss.
