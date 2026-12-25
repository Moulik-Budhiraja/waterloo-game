The checker passes ("Spec ready: 7 milestones") at 9,988 words. I edited only `design\specs\lake-and-pond-ice.md`. Proof paths below are under `src\`.

**Serious**
- On-foot movement runs through the player controller, not `Physics.move` or `Walker.tick`: `things\player-controller\sweep.ts`, `step.ts`.
- Swimmers and jumpers would pop up onto the ice. Added an edge wall and a new swimmer haul: `physics.ts`, `step.ts`.
- The normal step limit is 0.20 m, not 0.35 m. The haul now lands 0.6 m past the edge, within `grab`'s reach: `support.ts`, `physics.ts`.
- One setup error stops every feature, and features cannot be stopped singly. Checks 4 and 28 rewritten: `things\feature-modules\index.ts`.
- A clock pin does not change `game-clock.now()`, and `pin` takes two arguments: `things\game-clock`.
- `contribute` would have blocked snow cover: `things\surface-weather-layer`.
- Warnings need recorded takes, and speakers and venturers must stay in `crowd.selected`: `things\voice-pipeline`, `crowd.ts`.
- Perception has no emergency kind, and the emergency features do not exist: `things\perception`.

**Medium**
- Check 17 failed on 29 December because the hole is removed by then. It now uses 28 December (6.5 cm): recomputed from `things\temperature-and-comfort\curve.ts`.
- Laurel Lake's shore terrain is 0.6 m above its middle, so depth, ice height and the low outlet edge were corrected: `height.ts` with the ground data.
- Check 7's view passed 1.1 m from a tree. The viewpoint moved to (1106, 468): `public\assets\campus.json`.
- Fast travel draws separate scenes without ice: `aerial.ts`.
- `wet` and `swimmable` caller lists, regression test names and capture setup corrected.

**Low**
- Acceleration time is 0.15 s, not 0.08 s: `drive.ts`.
- Residents have no body mass: `anatomy.ts`.
- Streaming squares are 256 m. `registerPart` needs a level 0. Budgets are labelled as never measured.

The season table and spot-checked mouth, creek and shelf values matched my recalculation. I did not recompute the lake coverage percentages.

**NEEDS A RUNNING GAME**
- Whether each view is clear and looks right, including sloped shore ice and legs hidden by the painted water.
- Feel of the 0.6 s break delay, cracks, haul and edge wall.
- Camera behaviour in a hole.
- Actual timings in checks 13 to 16.
- Season snow-total cost, table rebuild slices, frame time, triangles and draw calls.
- Whether residents notice people on the ice, and how takes and captions play.
- Ice in the fast-travel scenes.
