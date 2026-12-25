**Checker:** passed ("Spec ready: 4 milestones"). **Word count:** 9,992. I edited only `design/specs/toys-and-kids-items.md`. No check was run; everything was traced in code.

**Serious**
- Walking: the player climbs tops up to 0.20 m and shoves every free solid body. Toys now need a shared controller rule, and large items stand static (`player-controller/cast.ts`, `moving.ts`).
- Saving: physics does not save toy bodies, so this item saves and re-registers them (`physics-and-ragdoll/thing.ts`).
- Test setup: now uses harness `when`, `seed` and `level`, with 56° cameras (`capture-harness/schema.mjs`, `browser.mjs`).
- Tower check: moved from 0.30 m off a wall to the soccer pitch, which now has coordinates (`park-plan.ts`).
- Taking: a similar E pick-up exists but excludes toys. The commit fields are now exact (`held-props-and-grips/loose.ts`, `inventory-and-ownership/rights.ts`).
- Audit check: 100 homes each holding a baby could never show all 179 variants. It now uses 1,300 one-child homes (the draft's own rules).

**Medium**
- `resistance` is rad/s², not a rolling coefficient. The solver has no 64-body limit, and wood, foam and wheel materials must be registered (`physics-and-ragdoll/`).
- Soft toys must stay unbound to ignore blunt hits; they lose 4 CP per heat DP (`damage-model/`).
- Residents have no solver body and cannot be hit by thrown toys (`physics-and-ragdoll/targets.ts`).
- Holidays come from the game clock; school breaks are not recorded (`game-clock/calendar.ts`).
- Residents have no height or tidiness (`resident-model/index.ts`).
- Detail levels need `limit`, and mixed batches draw at full detail (`level-of-detail/policy.ts`).
- An error in `setup` stops every feature (`feature-modules/index.ts`).
- Two-hand list corrected (`inventory-and-ownership/`); lunch bag resized to fit the small pack (draft's own sizes).

**Low**
- Kick-scooter riding belongs to `skateboards-and-small-wheels` (`vehicles-transport.json`).
- Existing plush prizes and sport balls are now listed (`city-arcade.ts`, `park-games.ts`).
- Child packs are not all smaller than the student pack (`inventory-and-ownership/`).
- The tidiness check expected four table columns; there are three (draft's own table).

To stay under the limit, I shortened prose and removed two background references (UCLA, Sims 4).

**NEEDS A RUNNING GAME**
- The views at both test places, and that the tilted slab clears the turf.
- Whether light toys slide past the walker cleanly, and whether 2.3 m/s feels right for freeing large items.
- Tower stability for 10 s and settling within 5 s.
- Stroller rolling, braking and tipping, including stopping against the player.
- High-chair tipping impulses against the added base strip.
- How `cup`, `tray` and `bag` grips look on toys.
- Frame and physics times, draw counts and the 24-body limit.
- Whether detail changes are invisible.
