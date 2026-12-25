The corrected draft is `design\specs\tree-hawthorn-and-small-natives.md`. The checker passed ("Spec ready: 4 milestones") at **9,785 words** by `wc -w`. I trimmed prose and removed padding spaces in tables, which took about 740 loose `|` marks out of the count. All 14 checks and 4 milestones remain.

**Serious**
- The texture decoder only handles ten square layers, so this item needs its own (`src/things/material-library/codec.ts`, `resources.ts`).
- The blossom link needed a circular `requires`. It is now a skip list on spring-bloom (`src/things/feature-modules/index.ts`).
- Check 13's flight would hang on harness timers (`src/aerial.ts`, `src/things/capture-harness/browser.mjs`).
- Inferred diameters would have been accepted as supplied (`design/specs/city-tree-inventory.md`).
- The Trunk and Clair Lake Close cameras sit inside larger test crowns, so those views now hide leaves (the draft's own sizes and positions).

**Medium**
- The 15 s load limit never expires during a harness start; added `expire()` (`browser.mjs`).
- Fall-colour moves the hawthorn dates; added alternative counts (`design/specs/fall-colour.md`).
- Check 9 expects 183 sprays on 1 November, not 184, because that day has 25 hours (`src/things/game-clock/calendar.ts`).
- Wind scale was undefined once a false height is discarded (`design/specs/tree-framework.md`).
- Check 1 missed a service lane inside the crown (`public/assets/campus.json`).
- Quad-case setup omitted `ticks` and `fixtures` (`design/specs/capture-harness.md`).

**Low**
- Row 2992's height is probably a formula product, not a laser reading (`tools/canopy.mjs`).
- Uncompressed textures total 67.108864 MB (arithmetic).
- Trees are also painted as spheres in flight (`src/aerial.ts`).

**NEEDS A RUNNING GAME**

All checks also wait on tree-framework and city-tree-inventory, which are not built.
- Whether the player poses are unblocked and dry, and the camera views clear.
- Whether (1072, −638) is accepted as a flight landing.
- How crowns, thorns, bark, blossom and fruit look.
- Whether reduced and full detail match, including in flight.
- Frame time, draw counts, and texture and mesh memory.
