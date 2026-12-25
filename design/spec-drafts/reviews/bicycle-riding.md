I corrected `design\specs\bicycle-riding.md` in place. **The checker passes** (9 milestones, 30 checks) at **9,991 words**. Everything was traced or computed in Node; nothing was run in the game.

**Serious**
- One feature cannot fail or restart alone: `src/things/feature-modules/index.ts`.
- After a reload the player starts at the first place, not beside the bicycle. Teleporting sends the bicycle to the bay: `src/main.ts`.
- Clearing the rider flag after the fall starts puts the rider back on the bicycle: `src/main.ts`.
- `setTargets` moves arms only: `character-animation/layers.ts`.
- Residents ignore pushes under 240 N·s: `physics-and-ragdoll/falls.ts`.
- The lab skips controls, camera and sound, allows one resident and does not set the date: `src/main.ts`, `physics-and-ragdoll/lab.ts`.
- CROSS curbs are 0.2 m stones about 0.14 m high, so checks 19 and 20 have new timings: finished terrain.
- The `follow` steering oscillated, so it has a new formula: my Node prototype.

**Medium**
- `hybrid` now matches the mesh, with dependent numbers recomputed: `src/cycle-parking.ts`.
- Turning radii, front-brake times and slope distances: prototype and terrain.
- Trees blocked the LANE-WIDE view, so it has a new camera: `campus.json`.
- Renting takes three R presses, and F return needs 0.25 m today: `src/cycles.ts`.
- An 8-step limit would lose time: `src/main.ts`.
- `bike` input can be dropped and a jump can stay latched: `src/main.ts`, `src/input.ts`.
- Dismounting is refused above 0.55 m/s: `player-activity-state/index.ts`.

**Low**
- Missing callers and tests added: `src/main.ts`, `tests/`, `tools/things/`.
- LOT's clear area and slope: terrain and collision data.
- Touch run threshold: `src/input.ts`.
- Unknown names are now refused, and events are sent after the steps (design changes).

To fit the limit I shortened wording elsewhere; no check, milestone or hook was removed. I mistakenly ran another job's temp script, `trim.mjs` (for `melee-punching.md`); it exited before writing.

**NEEDS A RUNNING GAME**
- Frame time with 41 bicycles; the 0.6 ms, draw-call and triangle limits are chosen.
- Whether every camera view is clear and readable.
- Tyre, hand and foot contact on the mesh.
- Curb contact on the sloped stone faces, and landings.
- Crash slide, separation and getting up.
- Rear lift after a 0.6 s front-brake press (the prototypes gave 14 to 19°).
- The bay exit and the nine routes in check 29.
- Feel, sound and all timings marked "chosen".
