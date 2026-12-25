**Checker:** passed, 5 milestones. All 20 checks remain.

**Words:** 9,998, not counting table bars and symbols. The checker's own count, which includes them, is 10,929 (it rejects above 12,000).

Only `design\specs\woodlots-and-understory.md` was edited. Nothing was run in the game. Paths below are under `src/things/` unless shown.

**Serious**
- The controller steps up 0.20 m, not 0.31 m, and rejects round stems. Stems are now lower with flat tops (`player-controller/sweep.ts`, `support.ts`).
- Logs must be registered bodies, without `world` in `accepts` (`physics-and-ragdoll`).
- Publishing every plant through `placement-data` would take about 410 MB, and it refuses the IDs. Rows now use 3.24 MB of binary page files (planned, not built).
- One rejected page load fails the area for every provider, and one rejected setup stops the game. The item now catches its own errors (`world-streaming/index.ts`, `feature-modules/index.ts`).
- The ground shader cannot tell woods from planting beds, so a stand mask was added (`src/graphics.ts`).

**Medium**
- `save-state` is already built, so it is now required and used.
- Season dates change at 12:00, not 13:00 or 15:00 (`seasonal-phenology`).
- Checks now use valid case fields, and fixtures for wind, snow and wetness (`tools/things/capture-harness/schema.mjs`).
- The performance tool never visits a wood, so this item must time its own places (`tools/things/performance-budget/run.mjs`).
- `registerFinish` cannot add textures (`material-library`).
- Unloaded saplings must be marked `breached`, because `Bounds` cannot remove barriers.
- Unknown IDs, old revisions and failing listeners now have defined results.

**Low**
- Recomputed: big-log stop 0.55 m, stem above snow 0.08 m, textures 26.21 MB, test square 147 logs.
- Added a light-vehicle case, camera angles and a wood 629 pose.
- Row 290 has some wood floor; row 695 has none.

**Design limit:** 287 of the 639 stems in the five sampled woods are too high to step over from one side along more than half their length. Players must jump or go round.

**NEEDS A RUNNING GAME**
- Frame time at Forest, Trail and Edge, with and without this item.
- Cost of page decoding, wind for 309 plants and 21 log bodies.
- Jump key timing and landing on `log/67/33`.
- Crossing `log/19/77`, with only 0.02 m to spare on level ground.
- Whether residents, animals or traffic enter the views.
- Whether each case finishes within 90 seconds.
- How the litter, hedge, flowers and detail changes look, including page borders.
