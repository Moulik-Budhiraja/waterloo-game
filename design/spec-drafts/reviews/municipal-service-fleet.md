I corrected `design/specs/municipal-service-fleet.md` in place. The checker passed ("Spec ready: 9 milestones") and the spec is 9,991 words. All 30 checks and 9 milestones remain, and I ran no game, browser or Blender.

**Serious**
- The sideways `keep` must also be applied in `physics-and-ragdoll/lane.ts`; `traffic.ts` alone does nothing near the player.
- `guidance.before` returns metres, not speed; a standing `Driver` blocks its lane forever; cars never overtake one (`traffic.ts`).
- Every `Driver` is treated as a civil car, so I added a `unit` field and skip list (`main.ts`, `cabins.ts`, `sound.ts`, perception files).
- Optional lookups do not exist, because `ctx.get` throws (`feature-modules/index.ts`).
- The bucket hit lamp 326's head and banner; reach is now 3.97 m (`park-lights.ts`, `park-light-plan.ts`).
- Lamps and signs cannot fail today, so the lab uses stand-ins (`streets.ts`, `night-light-rendering`).
- The capture runner cannot call the lab or reload, so checks use their own script (`capture-harness/run.mjs`, `browser.mjs`).

**Medium**
- A fixed 0.15 m offset put the broom into the curb at 1,500 m (map data).
- Passing a parked car needs a second lane (`traffic.ts`).
- Offscreen adapter functions, ID rules and pose limit (`offscreen-city-simulation`).
- The 20 m taper is Book 7's partial taper (`traffic-cones-and-drums.md`).
- Basins on the map are 729, not 917 (city layer, `geo.ts`). Signals are 22 junctions, 19 regional (lane data).
- Theft without witnesses costs nothing (`city-state.ts`).
- Touch buttons, wheel sizes and wetness each have fixed limits (`touch-hud-layout/layout.ts`, `wheels.ts`, `surface-weather-layer`).
- Save size is 128,676, not 107,756 (`save-state/store.ts`).
- Check 28 would have found clean curbs and no plan; I added `grit(0.40)` and `resume()`.

**Low**
- Yard-life covers five private yards (`yard-life.ts`).
- Lab target renamed `basin-bauer`; caption keys go in `messages.ts`.
- Normal winter grit is 0.40 kg/m, drought stops mowing, and one placement-distance rule applies throughout.

**NEEDS A RUNNING GAME**
- Whether cars pass the Columbia cones within 60 s, leaving 3.0 m open.
- Whether a heavy truck can cross the curb onto the Bauer grass and steer with a large `keep`.
- Whether the broom holds its curb distance under real steering.
- Framing of all camera poses, and readability of text and liveries.
- Look of grit, wet strip, mowing stripes and the darkened lamp pool.
- Sounds and loop clicks.
- All time, graphics and memory limits.
