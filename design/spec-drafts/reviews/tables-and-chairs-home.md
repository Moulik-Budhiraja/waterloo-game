The checker passed ("Spec ready: 5 milestones"). `design\specs\tables-and-chairs-home.md` is now 9,995 words, with all 21 checks and 5 milestones kept. I only traced the code. Nothing was run in the game.

Paths below are under `src\things\` unless noted.

**Serious**
- Owners cannot supply their own throw dose today. Milestone 3 now adds that hook (`damage-model\impacts.ts`, `body.ts`).
- Sharing a detail batch by material would force every chair to full detail (`level-of-detail\index.ts`).
- The folded chair needs two hands, the 20 kg limit counts everything carried, and no team lift exists (`inventory-and-ownership\graph.ts`).
- Check 9 used milestone 4 models in milestone 3. The replacement includes `square-table` at 3.51 m/s.
- The built and not-built lists were wrong (feature folders under `src\things`).

**Medium**
- Today's throw handles food only, so the full throw path is now specified (`physics-and-ragdoll\throws.ts`, `targets.ts`, `held-props-and-grips\loose.ts`).
- The furniture friction material and the slower push are new work (`physics-and-ragdoll\impulses.ts`, `player-controller\moving.ts`).
- `floor-cushion` exceeded the small-model triangle limits (`asset-pipeline\index.ts`).
- `referenceFor` and `compareReference` are not built (`design\specs\art-reference-set.md`).
- The test clock was pinned too early (`src\main.ts`), and check 4 never entered level 1 (`src\home-life.ts`).
- Checks 7 and 12 assumed staged pieces survive a reload or a room unload. Check 8 ignored the floor landing's own dose. Check 11 had no window.
- Check 17 needs this item's families in the generator's isolated catalogue (`design\specs\room-furnishing-generator.md`).
- Finish registrations must be removed on cleanup (`material-library\index.ts`).
- Inventory records every registered piece (`inventory-and-ownership`).
- The pull and sit requests overlap from 850 ms, so the spec now has the sit request take over the arm (`design\specs\furniture-interactions.md`).

**Low**
- 9 m/s is only the horizontal part of the food throw (`physics-and-ragdoll\throws.ts`).
- The caller list for `src\furniture.ts` was incomplete: 264 files import it.

**NEEDS A RUNNING GAME**
- Whether stage H holds the player, and whether its 5.6905 m court height is right.
- Whether the check 4 poses see the kitchen and its pixels stay unchanged.
- Whether the arm handover at 850 ms looks smooth.
- The real contact part, dose and knockdown for a thrown chair, and the 0.075 m slide.
- Whether a leaning folded chair stays up for 10 s.
- Reduced-detail pixel differences, draw calls, time and memory on both devices.
