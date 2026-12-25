**Checker:** passed ("Spec ready: 5 milestones"). **Word count:** 9,992. I traced code only and ran no game, browser, Blender or tests. Only `design/specs/pedestrian-scale-lights.md` changed.

**Serious**
- Lamps sit inside their own post's barrier, so ground light reads 0. Milestone 1 now fixes this, and exact lux checks use the isolated fixture (`night-light-rendering/field.ts`, `fixture.ts`).
- The car check assumed breakable posts, but today a post is a fixed wall. I recalculated the check and added a breakaway callback to Milestone 3 (`physics-and-ragdoll/solver.ts`, `falls.ts`).
- Requiring features that don't exist stops every feature (`feature-modules/index.ts`).
- Lights default to always on (`photometry.ts`).
- The park swap lacked an undo and a split between post and banner (`src/park-kit.ts`, `park-lights.ts`, `park-promenade.ts`).
- Outdoor barriers take no damage and can't be removed (`damage-model/world.ts`, `src/physics.ts`).
- Wide A and Wide B faced tree trunks, so both cameras moved (`campus.json`).
- Check 7's reload can't use the budget session (`performance-budget/session.mjs`).

**Medium**
- Player radius is 0.29 m, so the stop is at 239.886 m, after 4.03 s (`player-controller/cast.ts`, `drive.ts`).
- `readFamily` is offline only (`placement-data/cli.mjs`).
- Old lights need exact keys, and light faces on ordinary meshes create a second lamp (`static.ts`, `live.ts`).
- Matching detail levels need this item's own proof (`level-of-detail/index.ts`).
- Bridge posts 83 and 84 have no collision (`park-lights.ts`).
- `budgetMeter` doesn't measure time.
- Start times accept whole minutes only (`capture-harness/schema.mjs`).
- The art-reference functions don't exist.
- Survey corrections: 193 plain standards, not 174; 35 of 40 "never built" records are duplicates; some Uptown and Laurier points are inside the playable area.
- High flight views draw no posts (`src/aerial-park.ts`).
- Repair needs the owner's authorization (`damage-model/parts.ts`).

**Low**
- `flag` means banner mast, and four trail posts also hold banners (`park-lights.ts`).
- Budget limits are starting values, not measurements (`performance-budget/ledger.mjs`).
- Barrier radii are now stated for every type, and wear ownership is clearer.

**NEEDS A RUNNING GAME**
- Whether tree crowns or other objects block the camera views.
- Post appearance, banner fit, night pools and outline recognition.
- Lantern 52's 4.312 lux with real barriers, after the shadow fix.
- Car motion after a post breaks.
- Pixel matching and flicker across detail levels, flight and snow.
- Milliseconds, draw calls, memory, and leaks after ten trips.
- Reload, saved outage timers and one-time swaps.
