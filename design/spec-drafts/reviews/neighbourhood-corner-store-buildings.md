The draft is corrected and the checker passes ("Spec ready: 5 milestones"). It is 9,989 words by `wc -w`. All 14 checks, 5 milestones and every edge case remain. I ran only small Node lookups of map, ground and collision data, never the game.

**Serious**
- Tests used a UTC `when`, which is refused, and needed a page, a reload and mid-run calls that `run.mjs` lacks. `check.mjs` now opens its own page (`capture-harness/schema.mjs`, `run.mjs`, `browser.mjs`).
- Pinning the clock never changes shop hours. Check 8 now uses `walk.city.elapse` (`game-clock/live.ts`).
- The shell generator does no swap. This item now owns it, including when an area reloads (`building-shell-generator.md`, `world-streaming/local.ts`).
- Check 2 needed a skyline shape that does not exist, because houses under 12 m have none (`city-skyline.ts`).
- Naming a service without code in `requires` stops the game. `building-occupancy-registry` also has no code (`feature-modules/index.ts`).
- The first stair riser is at d = 5.70, on sloping ground, not at 4.60. I added a level pad at 0.22 m and recomputed the stair: 18 risers of 0.1856 m, turn landing at 1.890 m (`ground.bin`).
- Residents ignore physics bodies, and navigation cannot climb an outside stair (`crowd.ts`, `navigation/index.ts`).

**Medium**
- Camera YW was inside house 738962445, and one 90 m view was blocked by houses. Both moved, and R moved out from under a tree (`campus.json`).
- Damage doses, refused repairs and fixed registration terms were wrong or missing (`damage-model/parts.ts`, `model.ts`).
- `registerBody` needs `mode: 'static'`, returns failures and refuses overlaps (`physics-and-ragdoll/service.ts`).
- Classification IDs need the `campus-` prefix and have no use for each floor (`building-classification`).
- A change of use waited for every person within 60 m to leave. It now tests only the player.

**Low**
- Distances from the map centre are 1,213 m and 1,381 m, and the border is at 1,401 m (`geo.ts`).
- The offset of the current game outline was misstated (`campus.json`).
- Ground surfaces has no call for requesting paving (`ground-surfaces`).
- Budgets are now labelled as chosen, not measured.

To make room I shortened the references, player experience and art notes.

**NEEDS A RUNNING GAME**
- Whether tree leaves hide the stair in S, W or T, or touch its roof.
- Whether the damage model drops the old wall parts after the swap.
- Walking the stair, passing a resident on it, and the camera near it.
- Real frame time, memory and draws, and matching detail levels.
- How the canopy, sills and roof look together.
