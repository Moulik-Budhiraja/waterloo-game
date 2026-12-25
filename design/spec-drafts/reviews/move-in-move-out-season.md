**The spec checker passed. The spec is 9,989 words.** No check was run in the game. I edited only `design/specs/move-in-move-out-season.md`.

**Serious**
- Pose Z was outside the 1,300 m world, so checks 22–24 couldn't be set up. It moved to Albert Street (`src/geo.ts`, `world-streaming/index.ts`).
- The budget missed its heaviest view. The ceiling is now 60,000 triangles and 340 pieces (`campus.json`, plan re-run).
- Four licensed complexes were also counted as towers. There are now 44 Northdale towers with 5,347 homes.
- Taking an `abandoned:` piece would have been theft. Pieces are now `unowned` and registered on first touch (`inventory-and-ownership/rights.ts`).
- The lamp, fridge and dining table exceed carry limits (`graph.ts`).
- Walkers push loose bodies of any mass, so heavy pieces are now static (`player-controller/moving.ts`).
- Harness cases can't change the date or call page functions, so checks use their own page (`capture-harness/schema.mjs`).
- One failed setup or throwing clock participant stops far more than this feature (`feature-modules/index.ts`).

**Medium**
- Check 2 expected number 112 in a view that excludes it. It now has a second view.
- The player hid the targets, so five poses were turned (`src/camera.ts`).
- The sign generator can't print unit numbers (`sign-face-generator/owners.ts`).
- Nothing in `src/` loads compressed textures. Memory is now 24.6 MB.
- Simpler models need registered proofs and separate batch keys (`level-of-detail/index.ts`).
- Past rain comes from `weather-system`, not `environment-state`.
- `registerCost` and `registerCapture` are imports, and `ctx.get` refuses undeclared names.
- "All of Hickory Street West" was false: 11 of its 23 properties are inside the world.

**Low**
- Laminate, cardboard and painted steel aren't in `material-library/catalog.ts`.
- The shell kit plans single walls (`interior-shell-kit/plan.ts`).
- Twenty kinds already include the flat bundle.
- The collection door isn't mapped, so it is marked inferred.

**NEEDS A RUNNING GAME**
- Whether slopes, tree crowns or traffic block the poses.
- Whether the booking sheet reads clearly on 254 Phillip Street's door.
- Whether pieces rest, lean and fall convincingly on real ground.
- Whether static furniture released just before a car hit keeps momentum within 5%.
- Whether snow and wetness appear on the batched pieces.
- Whether simpler models pass the pixel test.
- Frame time, draws, triangles and texture memory.

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these were not sourced: April and August lease shares; photos or counts of local curb piles; elevator pad sizes and local booking rules; Laurier and Conestoga term dates; a Doon student-house register (those houses are inferred); the City's clean-up deadline; game footage timings.
