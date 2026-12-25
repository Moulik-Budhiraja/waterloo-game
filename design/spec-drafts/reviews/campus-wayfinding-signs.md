The checker passes ("Spec ready: 4 milestones") at 8,941 words. I corrected `design\specs\campus-wayfinding-signs.md` from code and map data only; nothing was run in the game.

Paths below are under the project folder.

**Serious**
- Kitchener is outside the playable world (`src\geo.ts`), so it is now records plus a main-campus test stand.
- Mounting hardware was described as existing. It has no `src\things` folder; milestone 1 supplies the base, lean, fall and save.
- Old signs cannot be switched off individually. Added a building refresh and owned site drawing (`src\buildings.ts`, `src\site.ts`).
- The ready event and `contact` event do not exist (`src\things\capture-harness\thing.ts`). Milestone 1 delivers both.
- Bad positions (`public\assets\campus.json`): performance pose inside QNC, B1.1 sign on a path, welcome sign on Ring Road, TC sign over its door. All moved.
- Sign faces cannot be compiled in-game (`src\things\sign-face-generator\index.ts`), so renames need an offline build.
- A `setup` error stops every feature (`src\things\feature-modules\index.ts`). Added a startup rule.

**Medium**
- Residents are not stopped by outdoor boxes (`src\crowd.ts`).
- Building markers have no colliders; the PSE, EXP and lot signs do (`src\building-plates.ts`, `src\eng-court.ts`, `src\health-site.ts`, `src\streets-lots.ts`).
- The registry has no street addresses (`src\things\campus-building-registry`).
- The existing close view was missed (`src\close-view.ts`).
- The car check now uses the existing car lab (`src\things\physics-and-ragdoll\car-lab.ts`).
- Ten more marker tests, plus face and registry tests, are listed (`tests\`).

**Low**
- Contact distance is 0.385 m and side clearance 0.248 m (`src\physics.ts`).
- The player lens is 55 degrees (`src\camera.ts`).
- The densest view has 41 door groups, so the budget is 89,500 triangles (`public\assets\things\campus-building-registry\placements\`).
- Lots H and X are exempt from the road rule, and Path 1 East segments are joined (`public\assets\campus.json`).

**NEEDS A RUNNING GAME**
- Whether the wall at the TC sign is solid or glass.
- Whether each camera view is clear, especially at 70 m in check 5.
- Rebuild time for one building and one site cell.
- Frame time, draw, texture and triangle limits, all chosen.
- Whether the chosen impact bands (800 and 4,000 N·s) look right in the car test.
- Whether detail changes at 25 m and 70 m are invisible.
- Night, rain and snow appearance, and the match to Figure 50.
