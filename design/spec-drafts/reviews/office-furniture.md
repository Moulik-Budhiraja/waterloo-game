The draft `design\specs\office-furniture.md` is corrected, and the spec checker passes ("Spec ready: 6 milestones"). It has 9,917 words, or 11,185 by the checker's count, which includes table bars and symbols. The checker only fails above 12,000. All 20 checks and 6 milestones remain. The game was not run.

**Serious**
- **Chair count:** 362 chairs roll, not 268. The `executive` helper places 204, not 110, and 1,676 seats are fixed, not 2,040. I counted these by building the floors in Node (`west-grebel-lobby.ts` and its callers).
- **Saved damage:** converting chairs would renumber saved damage keys, so a migration rule was added (`damage-model/world.ts`, `catalogue.ts`).
- **Cubicle sight:** perception reads barriers, not physics bodies, and ignores `breached` (`perception/scene.ts`).
- **Draw calls:** one batch can show only one finish today, so nine calls needs new library work (`material-library/index.ts`).
- **Throwing:** only food can be thrown today, and no dose hook exists (`held-props-and-grips/loose.ts`, `damage-model/impacts.ts`).
- **Check 14:** at 2.0 m the chair lands first. It now uses 1.5 m, with contact at 814 ms.
- **E2 office:** the counter hides both chairs from the old view, and they have no route from the hall. The camera and fallback-chair plan changed (`eng-two-foyer.ts`, `office-chair-riding.md`).
- **Model review:** `--calibration` accepts only the court bench (`asset-pipeline/review.mjs`).

**Medium**
- Cubicle surfaces did not fit, and bins fit only 1,651 mm panels (arithmetic).
- The 24-station view was undercounted. It is now 90,640 triangles.
- Harness poses, lens and clock setup were wrong (`capture-harness`, `game-clock/thing.ts`).
- Reload checks now stage the pieces again.
- The chair-pushing limit is new work (`player-controller/moving.ts`).
- Built and unbuilt services are now listed.

**Low**
- Eye heights are 1.15 and 1.58 m (`perception/senses.ts`).
- Added: `executive-chair` clearance, `file-low` tipping, drawer store fields (`inventory-and-ownership/graph.ts`), `counterRun` leftovers and missing test names.

**NEEDS A RUNNING GAME**
- Whether the new E2 camera shows both chairs.
- Whether the player can stand at the E2 staff place and sit in each chair.
- Frame time, draw calls, triangles and memory with mixed finishes.
- Whether a thrown chair's back meets the glass squarely.
- How falling panels, tipping cabinets and pushed chairs behave in the solver.
- Whether reduced models stay within one colour code.

Separately, photos must still confirm which old chairs have casters.
