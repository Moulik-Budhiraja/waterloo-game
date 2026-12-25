The checker passed ("Spec ready: 6 milestones"). The spec is now 9,459 words. All checks, edge cases and milestones remain. I traced code and data only and ran no acceptance check.

**Serious**
- Test bodies cannot walk at the site: `src/physics.ts` pulls them inside the world edge. The adapter now walks them.
- Installed navigation cannot route there (`navigation`). The item keeps its own graph until publication.
- `previewPage` only stages data and draws nothing (`world-streaming`). The scene draws its own ground.
- Sun shadows cover only 42 m around the player (`src/main.ts`). The adapter moves the sun target.
- A startup error stops every feature and the map (`feature-modules/index.ts`).
- Checks 13, 14, 24 and 25 could not run as written: failed requests, reloads and forced times break harness rules (`capture-harness`).
- The register's `access` never returns `event only` or `full`. `admission` now decides.

**Medium**
- The south exit is 0.985 m above ground, not 1.09 m. It now has 6 risers of 159.7 mm and a new end point (`ground.bin`).
- The exit route had no alcove-to-stair door, and a wall blocked check 10's shop view (room table).
- Check 7's wall faced away from the sun. I added a June evening capture (calculated).
- `bind` cannot set the joint colour, and courses need a shared `frame` (`material-library`).
- No brick or stone damage profile exists, and conditions were saved twice (`damage-model`).
- `events-calendar` cannot add sessions.
- The register needs a reviewed override (`landmark-register/city.mjs`).
- No residents staff this building, so tests use forced bodies with passes.
- Installed door, night-light, clock and save services were missing.
- `Room.elevators` works only for campus rooms. Milestone 4 builds its own lift.

**Low**
- The site is 1,802.2 m from the centre, not 1,802.0 m (`src/geo.ts`).
- Retry is 10 s, not 5 s, and the plan path is corrected (`landmark-interior-standard` spec).
- The front stair serves floors 1–2 (room table).
- Check 5 now names the exact refusals (`src/main.ts`).
- Pottery wheel classes are noted as unsupported (wishlist).
- Budgets are labelled chosen and not timed.

**NEEDS A RUNNING GAME**
- Whether each camera view is unblocked and matches the photograph.
- Whether the moved sun target gives clean shadows, including the June view.
- Brick and joint colour on screen.
- Indoor lamp brightness under outdoor sky light.
- Baseline frame cost, then the budgets.
- Whether full and normal detail match within 1 of 255.
- A real page reload for checks 24 and 25.
