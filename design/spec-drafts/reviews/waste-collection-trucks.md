The spec checker passed ("Spec ready: 8 milestones"). The word count is 9,969, down from a 10,724-word expansion. All 26 checks and 8 milestones are kept. I traced everything in code and Node; nothing was run in the game.

**Serious** (sim = `src/things/offscreen-city-simulation/`)
- Lanes do continue into others (16 of 41): `src/traffic.ts`, `campus.json`.
- A job needs four work-adapter methods. A `validateWork` refusal or changed cart revision strands the truck, so misses are now finished work: sim `index.ts`, `work.ts`.
- Orders are saved forever, so added the `retire(owner)` hook: sim `save.ts`.
- Unseen trucks move at a constant pace, so call durations are recomputed; live poses must stay on the lane's middle: sim `index.ts`.
- A failed `stageLive` blocks its street from loading: sim `live.ts`.
- Sideways shift belongs in `physics-and-ragdoll/lane.ts`; the 2.8 m rule exists only in the Node path.
- Cars never pass on one-lane-each-way streets today, so a new rule is stated: `traffic.ts`.
- Nothing drives off the 41 lanes; added `mover.ts`.
- The harness aborts on a second page load, so check 23 needs its own script: `capture-harness/run.mjs`.

**Medium**
- Checks 3, 12, 14, 19, 23 and 24 rewritten so they can be set up. Lab gained people, entry, car, clear, mover and partial-skip controls.
- Spring Street West is at 1,768 m, not 1,760; the Davis Centre drive is 39.9 m, not 44: `campus.json`.
- Braking to a stop also needs `d.desired`; drivers need `residentSpawn`: `traffic.ts`.
- Touch buttons need a new role; the digit prompt needs its own line: `touch-hud-layout/layout.ts`, `interaction-arbitration`.
- Taken trucks aren't in any save. Save allowance raised to 85,000 bytes, labelled an estimate.
- Milestone 7 no longer depends on unbuilt vehicle items.
- Milestones 3, 5 and 6 now say what the crew runs in the ordinary game.

**Low**
- `cart-empty` appears only in a simulation tool script, not the service itself.
- Number 109's cart also moves 0.15 m (Node).
- "25 damage" now uses `damage-model` condition points.

**NEEDS A RUNNING GAME**
- Every camera view and picture.
- Whether the solver steers a truck cleanly through the 11 m shift, the stops and passing.
- Whether a ten-tire body rests within 0.02 m of the ground.
- Truck behaviour in traffic and at lane 31's two signals.
- Real save size, frame time, graphics time, draws and memory.
- Whether detail levels match, and how the lift sounds.

Spec: `design/specs/waste-collection-trucks.md`

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these could not be sourced: truck counts and contractor models; campus hauler and bin sites; empty cart masses, fills and set-out shares; Ontario height and axle limits; whether the invented company names are free.
