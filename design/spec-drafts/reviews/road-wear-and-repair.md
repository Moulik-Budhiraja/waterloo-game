The checker passes ("Spec ready: 4 milestones") at 9,958 words. I traced code and reran numbers in Node only; nothing ran in the game. I edited only `design/specs/road-wear-and-repair.md`.

**Serious**
- `Road.sample` can't tell which wheel it serves; the drop now goes in `suspension` (`road.ts`, `wheels.ts`, `cars.ts`).
- Cutting triangles from the page index would also remove collision. Now a shader discard plus separate bowl (`ground-surfaces/faces.ts`).
- Lowering `Physics.height` would sink the capsule into terrain and move about 50 callers. Only the foot floor drops now (`physics.ts`, `player-controller/feet.ts`).
- `nextBoundary` would stop skips at every hole event, and date pins don't reach clock participants. It now reads the displayed instant (`game-clock/index.ts`, `environment-state/service.ts`).
- Only the operator's owner can pass a `WorkAdapter`; added `hold`/`release` (`offscreen-city-simulation/index.ts`).
- Milestone 2 left every hole open; closing dates now ship with it.
- A setup error stops every feature; missing data now degrades to plain road (`feature-modules/index.ts`).

**Medium**
- The cell texture held 6,553 cells; 8,396 are needed. Now 512 × 512 (`campus.json`).
- Waterloo segment 80996 is duplicated: 9,574 segments, with totals and checks 1, 4, 10 and 12 recomputed (city road table).
- Buses, bicycles and the fleet car don't use the wheel query (`cars.ts`, `fleet-grade.ts`).
- Damage needs `bindOwner`, and finished parts stay saved forever (`damage-model/model.ts`).
- Sleeping cars ignore new holes (`cars.ts`).
- `anchors` throws before 2000 (`temperature-and-comfort`).
- Maintainer sorting rules were unstated (prototype rerun).
- Check 8's border hole couldn't overlap H; moved to (507.73, −256).

**Low**
- H is 10.5 m ahead and 4.5 m right of West.
- Surveyed covers already exist, within 0.4 m of the draft's (`street-furniture-survey`).
- No tyre thud or speed hold exists; both are now deliverables.
- Added gravel segments, rejected `addPatch` kinds, listener isolation, `tools/textures.mjs` and `main.ts` wiring.

**NEEDS A RUNNING GAME**
- Frame cost of the shader discard, and all time budgets on Ralph.
- Whether the bowl rim shows gaps or flicker.
- Real body dip, settling and heading with pitch and roll.
- Whether feet reach a 0.12 m floor and look right on 45° walls.
- Crack, patch and new asphalt appearance.
- Thud loudness.
- Whether the standing places are clear and show what the checks expect.
