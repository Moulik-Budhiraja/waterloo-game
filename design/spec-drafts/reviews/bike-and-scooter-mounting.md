The draft is corrected in place. The checker passes (`Spec ready: 10 milestones`) at 9,968 words. All 33 checks, 10 milestones and hooks remain. Everything was traced in code only.

**Serious**
- Inventory cannot hold a bicycle in hand because of its weight and length limits. Rack bicycles are not Inventory units: `inventory-and-ownership/graph.ts`, `src/cycle-parking.ts`.
- `transport` cannot hold a load, E is blocked during `mount`, and hands are recomputed: `player-activity-state/live.ts`, `src/main.ts`.
- The physics lab stops controls, offers, camera, traffic and perception. Checks now use lab or game mode: `src/main.ts`.
- Two full hands block every door: `door-handling/hand.ts`.
- E offers are hidden while riding or beside the rental: `src/main.ts`.
- Check 14 used a missing control and a private function: `src/traffic.ts`.
- Racks register by map cell. With stance clearance, counts are 327 rear, 22 front and 38 no room: `src/site.ts`, my Node script.
- The theft witness needed `track` and its own `transfer` sample: `perception/actions.ts`, `population.ts`.
- A setup error stops the whole game: feature host.
- `control` cannot set a starting speed, and `follow` is not a camera: `bicycle-riding.md`.

**Medium**
- Carrying speeds now follow `carry-heavy-objects.md`: 1.135 m/s up, 1.287 down, scooter 0.874 up.
- Step-off distances include brake build-up: `bicycle-riding.md`.
- T only drops satchels or throws food: `src/connections.ts`.
- Speed caps need a new request: `player-controller`.
- Offer order: `interaction-arbitration`.
- Rack slot data, stand and far-model gaps: `src/cycle-parking.ts`.
- A tree blocked RACK-WIDE, so the camera moved: `campus.json`.
- Checks 29, 30 and 32 had setup faults: `lab.ts`, `src/main.ts`, `src/cycle-parking.ts`.
- Milestones 2 and 10 conflicted over the rental's instant mount.

**Low**
- Arts landings are about 1.0 m, not 1.5: `src/arts-steps.ts`.
- Escape also opens the map: `src/main.ts`.
- Foot targets do not exist: `character-animation/layers.ts`.
- `navigation.clear` is ground only: `navigation/index.ts`.
- Save size and budgets are now labelled unmeasured.

**NEEDS A RUNNING GAME**
- Whether the chosen timings, poses and contact tolerances look right.
- Framing of every wide camera, especially the new RACK-WIDE.
- Whether the witness at (126, 33.5) records the taking.
- Actual car stopping distance at the ladder.
- Wheel clearance on the Arts steps and curbs.
- Live rack count after building all cells.
- Frame time, draw calls, triangles and save size.
- Pixel differences between near and far models.

My trace scripts and a copy of `three` remain in `queue\runs`.
