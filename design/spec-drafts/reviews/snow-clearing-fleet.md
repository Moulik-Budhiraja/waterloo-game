The checker passes ("Spec ready: 8 milestones") and `design/specs/snow-clearing-fleet.md` has 9,988 words. All 26 checks, 8 milestones, edge cases and hooks remain. I traced the code and ran parts in Node, but no game, browser, Blender or game test.

Paths are under `src/`.

**Serious**
- The harness pins the clock and never starts the frame loop, so "live" checks couldn't progress. The lab now has `step`, `skip` and an unpinning `reset`: `things/game-clock/live.ts`, `things/capture-harness/browser.mjs`, `main.ts`.
- Traffic drives 41 of 255 lanes, and many don't join. Jobs are now one lane each, and the other 214 need a new mover: `traffic.ts`.
- Saved operators can't be registered again. Each truck is now its own operator, with a new `retire`: `things/offscreen-city-simulation/index.ts`, `save.ts`.
- The work adapter and `gate` were missing, `guideVehicle` can't be used, and a rejected `stageLive` fails the whole street: `things/offscreen-city-simulation/`.
- Drawn snow stops at 5 cm, and a depth pin hides every strip. Triggers now use weather totals: `things/surface-weather-layer/service.ts`, `shader.ts`.
- "YARD" is the middle of University Avenue. It is now described that way, and check 14 starts on STREET.

**Medium**
- `replaceParts` keeps the old mass, and the solver takes only four wheels: `things/physics-and-ragdoll/service.ts`, `cars.ts`, `wheels.ts`.
- Truck doors are outside today's entry range: `cabins.ts`, `driving.ts`.
- `Traffic.spawn` uses the shared random stream, and no civilian count exists: `traffic.ts`.
- Paving and grass need their own texture reads, and only 24 contributed cells are drawn: `things/surface-weather-layer/shader.ts`.
- `effectiveTotals` could rewrite past snow, and Clear is 19 °C: `things/weather-system/`.
- An open wing can't pass a parked car. It now folds first, leaving 0.41 m: `traffic.ts`.

**Low**
- Braking is 2.87 m/s², not 3.0: `traffic.ts`.
- Four body-size tables were missing: `connections.ts`, `things/perception/population.ts`, `things/perception/cabins.ts`, `things/surface-weather-layer/vehicles.ts`.
- Test locations, the caption limit and the required feature list were corrected.

**NEEDS A RUNNING GAME**
- Free texture units on the busiest material
- Frame, update and graphics times
- Pixel comparisons and detail switching distances
- How every view looks, including trees near WIDE and OUT
- How the sounds loop and sound
- A 27 t, three-axle truck in the solver, and people sliding along a blade
- Any jump when a truck enters a loaded street
- Real save size
