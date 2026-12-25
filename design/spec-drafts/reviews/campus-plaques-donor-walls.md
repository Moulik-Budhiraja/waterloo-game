The checker passed with 5 milestones, and the draft is 9,660 words. I corrected `design/specs/campus-plaques-donor-walls.md` in place. Everything was traced in code or offline geometry scripts; no game or test was run. All 14 checks and 5 milestones remain.

**Serious**
- Mathematics & Computer (MC) stair: the line route followed an end wall that isn't there, and today's floor numbers hang in an open passage. I moved the route and numbers and recomputed positions, ticks (484) and π–22/7 spacing (22.5 mm). `src/math-constants.ts`, `src/math-floors.ts`
- The `read` event couldn't be produced, because features can't reach the close view. I added a small hook. `src/close-view.ts`, `src/things/feature-modules/index.ts`
- Read would have taken Sit away at benches. `src/things/interaction-arbitration/live.ts`
- Two of the eight benches aren't in the game. `src/arts-furniture.ts`
- Both PSE donor-wall player points were inside a barrier. `src/room.ts` (built room)
- Phone limits were double the real ones, at 32 draws and 100,000 triangles. `design/specs/performance-budget.md`
- Founders and donor-wall maps broke the three-map limit, and the loader can't read compressed maps. `src/things/asset-pipeline/index.ts`, `design/specs/asset-pipeline.md`

**Medium**
- MC halves aren't drawn twice, and stair geometry must stay in `numberLine`. `src/interiors.ts`, `src/math-constants.ts`
- Registry IDs, streamed-only queries and long names were wrong. `src/things/campus-building-registry/index.ts`
- The room-plate wall probe can't test outside walls. `src/things/room-plates/support.ts`
- The approved name lists don't exist. `src/city-state.ts`
- Nothing reports wall damage or bench removal. `src/things/room-plates/index.ts`, `src/site.ts`
- The DC bronze roll sat 0.15 m from a floor directory. `src/things/room-plates/floor.ts`
- Test setup now uses the harness's `when` and `seed`. `tools/things/capture-harness/schema.mjs`

**Low**
- The QNC wall is 3.86 m wide, not 4.00 (built room).
- The anniversary panel's anchor was on a path (plan data).
- Sign and light rebuilds were missing. `package.json`
- Cornerstone and dedication searches can collide (registry data).

**NEEDS A RUNNING GAME**
- All 12 view poses, and whether the text is readable.
- Whether the new lining passes the camera, walking and baked-light tests.
- Whether outside walls fit the 38 dedications and 3 cornerstones.
- Whether the anniversary panel spot is grass.
- Frame time, draws, triangles and map memory (all limits are chosen, not measured).
- Whether other features' furniture or notices block the donor walls.
- Glass flicker, letter shadows and detail-level changes.

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these were chosen or inferred, not sourced: real donor wall locations, layouts and names; whether any cornerstones exist, and where; memorial tree plaque locations; size, metal and fixings of the MC plates; locations of the photographed plaques. Seven MC plates wait for flights 0-1 and 6-7, which the `mathematics-and-computer` item must add.
