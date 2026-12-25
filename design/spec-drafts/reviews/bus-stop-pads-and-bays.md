The spec checker passed ("Spec ready: 4 milestones"). The draft is 9,967 words. I edited only `design/specs/bus-stop-pads-and-bays.md`. Everything was traced in code or stepped in Node; no check was run in the game.

**Serious**
- Fleet and signs can't be optional `ctx.get` services, and one missing requirement or setup error stops the whole game (`src/things/feature-modules/index.ts`). They now bind as adapters.
- `stageGround` accepts only curb level changes, so the slab edits and fault tests couldn't run (`src/things/ground-surfaces/refresh.ts`).
- Ground falls 3–10% away from the road behind the four curbs I measured. Pages hold no height (`src/streets.ts`, `src/height.ts`, `src/layout.ts`).
- Missed: the relief bus already serves six Ring Road stops (`src/shift.ts`, `src/duty.ts`).
- Missed: eleven real Ring Road recesses (`tools/streets-profile.mjs`).
- Grass walk (check 4) was blocked by the stop's pole. I moved the start (`src/physics.ts`).
- The terminal lane reads as asphalt, not concrete (`tools/things/ground-surfaces/corrections.mjs`).
- Checks 5–8 and 13 assumed buses, riders and cyclists that don't exist. Milestone 2 now supplies test bodies.

**Medium**
- Five poles, not one, exceed the door correction limit. Nine pads, not eight, disagree with the curb, and Hazel Street has no curb line (`public/assets/campus.json`).
- Several pads don't match the present walk or cycle path, and some stops already have concrete (ground pages).
- Ramp slopes were wrong. Boarding fails at all three lower curb heights (`design/specs/grt-bus-fleet.md`).
- Four waiting places would run off the 3872 pad. I added a fill rule and recomputed checks 5 and 7.
- Clock, seed, lens and focus loss now use harness fields (`tools/things/capture-harness/schema.mjs`).

**Low**
- Corrected the patch reader list and test names.
- Patch IDs are array positions, and a shelter can have two patches (`tools/streets-stops.mjs`).
- Slope at 3872 is 3.4%, not 3.7%.
- Triangle and time limits are now marked unmeasured.

**NEEDS A RUNNING GAME**
- Whether the named, wide and terminal views are clear of trees, poles and roofs.
- Whether relief bus riders visibly float (up to 0.20 m at 2519 by the data).
- Real triangle count for one compiled pad, starting with 2531.
- Frame time noise, and whether a 0.3 ms limit can be measured.
- Night and rain appearance of the 3889 strip.
- Graphics context recovery.
