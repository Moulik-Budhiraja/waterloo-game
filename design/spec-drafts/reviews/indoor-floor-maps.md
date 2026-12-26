I corrected `design/specs/indoor-floor-maps.md` in place. **The checker passed** ("Spec ready: 4 milestones"). The spec is **9,979 words**, just under the limit, with all 30 checks and 4 milestones kept. Counts come from building rooms in Node; no game or browser was run.

**Serious**
- Extra buttons in `#chart` crash the map, which expects exactly ten (`src/hud.ts`).
- Undeclared services throw, and one failed setup stops every feature. Stop and restart also affect all features, so I added a `bypass` control (`feature-modules/index.ts`).
- Plan keys and key repeat were dropped in sub-pages (`ui-framework/map.ts`).
- The rounded-coordinate hash was unsafe: 19% of coordinates sit on a rounding boundary. It is now a tolerant comparison (`src/room.ts`).
- Door leaves and entrance-floor outer walls are not in the room's barriers (`src/physics.ts`, `src/room.ts`).
- The draft missed 28 exits off entrance floors (`src/west-openings.ts`).
- No player route exists today, and nothing advances one (`navigation/thing.ts`).

**Medium**
- Wall totals are now 82,793 walls and 1,440 posts (`src/interiors.ts`).
- The radar omits no walls on CIF floor 1, so check 9 now uses OPT floor 3.
- The size limit was too small, so I raised it.
- Check 4 could not pass, because room numbers repeat across floors (`room-plates/inventory.ts`).
- Floor marks now follow the lift panel, not the registry (`src/lift.ts`).
- No interior partition can break yet (`damage-model/world.ts`).
- Checks on timing, slow files and Page keys moved to a live page (`capture-harness/schema.mjs`).
- Stair direction rules were wrong for half flights (`src/stairs.ts`).

**Low**
- Floor-change delay is 50 ms, not 34 (`src/main.ts`).
- Digit 1 starts travel at once (`ui-framework/map.ts`).
- Existing Davis Centre room polygons were missed (`src/davis.ts`).

**NEEDS A RUNNING GAME**
- Draw, floor-switch and wall-comparison times, and memory use.
- Whether browser-built walls match Node-built walls on all 346 floors.
- Legibility, label overlap and similarity to the reference sheets.
- Whether DC 1934 and 1935 look like washrooms.
- Touch, focus and safe-area behaviour.
- The 60-second recording.

The room-region prototype figures (7,622 regions, 37 seconds) are the draft author's; I did not repeat them.
