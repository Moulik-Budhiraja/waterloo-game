The spec checker passed ("Spec ready: 5 milestones"). The draft is now 9,504 words. All checks were traced in code only; none was run in the game.

Spec: `design\specs\tree-ash-survivors-and-snags.md`

**Serious**
- Snag, Grove and Bauer hid their subjects behind the player, and crowns hid Grove Wide's. New angles, plus a new Grove Wide camera (`src/camera.ts`).
- Check 13 stood the player inside a mapped house. Moved outdoors (`src/physics.ts`, map data).
- Stump collision: barriers are tested 0.14 m above the feet, so low stumps don't block and slopes matter. Check 12 now gives results by stump and direction (`src/physics.ts`).
- The inventory starts first and could stage ash before this profile exists. An ordering rule was added (`src/things/feature-modules/index.ts`).
- Loads could hold startup 15 s per file. They now share one limit that works under the harness.
- One feature cannot stop alone. Check 9 now uses real stop and restart calls (`src/main.ts`).

**Medium**
- Two live ash have removal dates; the draft said none were contradictory (Waterloo inventory).
- Father David Bauer Drive still has one living ash (same inventory).
- Mapped heights ignored the form's height factor.
- Row 1965's trunk passes its old collider by 7 mm (`src/canopy.ts`).
- Restarting without disposal throws "Duplicate finish" (`src/things/material-library`).
- Phenology swallows listener errors and makes no first call (`src/things/seasonal-phenology`).
- White ash may change colour once fall-colour is installed (`design/specs/fall-colour.md`).
- Exact harness fields, separate dated takes and dependency milestones added (`tools/things/capture-harness`, `design/specs/tree-framework.md`, `design/specs/city-tree-inventory.md`).
- Test controls now reject unknown values and include a silhouette view.

**Low**
- Twig counts per limb and the framework collider radius in check 13 added.
- Time and mesh limits marked as chosen and unmeasured.
- Existing tree tests listed (`tests/`).
- Check 11's replacement trees described as generic for now.

**NEEDS A RUNNING GAME**
- Whether the revised views are clear, since crowns were approximated.
- Whether the conditions read at 10 m and 25 m, including in silhouette.
- Whether feet passing through low stumps looks acceptable.
- Actual frame time, memory and draw costs.
- Whether reduced detail matches full detail.
