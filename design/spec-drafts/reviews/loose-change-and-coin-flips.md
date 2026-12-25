The checker passes ("Spec ready: 6 milestones") at **9,993 words** (`wc -w`). I edited only `design\specs\loose-change-and-coin-flips.md`. Everything was traced in code or map data; no game check was run.

**Serious** (paths under `src\`)
- The coin could not be held or flipped as written: `things\held-props-and-grips\loose.ts`, `main.ts`.
- An open talk panel blocks flips, and closing it clears `crowd.hold`: `things\player-activity-state`, `connections.ts`.
- Standing could not cancel a couch search: `things\player-activity-state`.
- Some couches hold a patron, seat points name no prop, and plain `sofa` does not exist: `room.ts`, `furniture.ts`.
- Trust could not hold a 7-day refusal: `things\relationships\index.ts`, `city-state.ts`.
- Searches are not perceived, and gossip carries only the shove story: `things\perception\actions.ts`, `things\reputation-and-gossip`.
- No saved world seed exists: `things\game-clock`, `things\save-state`.
- Test residents need numeric IDs and a new hook: `crowd.ts`.
- One failed setup stops every feature: `things\feature-modules\index.ts`.
- The daily staked-game limit blocked checks 15 and 21 (the draft's own rule).

**Medium**
- Transfers need exact serials and current revisions: `things\economy\ledger.ts`.
- Snow depth is in metres: `things\environment-state\index.ts`.
- The 350-cent price does not exist: `city-state.ts`.
- `floorType` returns paving for almost everything: `sound.ts`.
- Physics cannot choose the landing face: `things\physics-and-ragdoll\service.ts`.
- The map stops time but the phone does not: `main.ts`.
- The harness `seed` sets only `Math.random`: `things\capture-harness\browser.mjs`.
- The pool account came a milestone late, the `requires` list was wrong, and fixtures vanish on reload.
- Unknown kinds now throw, and one bad listener cannot stop the others.

**Low**
- Coin mass must be a whole number: `things\inventory-and-ownership\index.ts`.
- Changed-file and test lists, and the vending event name, were wrong.
- Camera or standing points moved in checks 6, 10, 12, 18 and 22: `public\assets\cover.bin`, `campus.json`.
- Frame limits are now attributed to `performance-budget.md`; the new time limits are marked not timed.

**NEEDS A RUNNING GAME**
- Whether the coin, hands and hand shapes show in the player's own view, standing and seated.
- Whether standing and the under-seat pickup work on the bus at stop 1262.
- Whether resident 990001 is accepted and held, once the hook exists.
- The real number of couches and free seats (needs `three` installed).
- Fixture views at S, and the ground slope in check 12.
- Update time, room load time, draw calls and triangles.
- Whether 12 to 13 coin turns a second reads well.
