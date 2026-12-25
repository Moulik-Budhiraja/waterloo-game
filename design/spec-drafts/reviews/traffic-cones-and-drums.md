The checker passes ("Spec ready: 5 milestones"). The spec is **9,974 words**, with all 16 checks and five milestones kept. Results marked Node come from running project code in Node; the game was not run.

**Serious**
- Solver treats shapes as solid, so the 60/40 mass split gave a 58.9° limit and check 2's 57° case could not fall. Shares recalculated (`physics-and-ragdoll/shapes.ts`).
- A rigid cone hit by a car slides upright and never tips. Added topple and tuck rules (`solver.ts`, `wheels.ts`).
- Pressed-cone recovery was always rejected, and the awake-body queue was impossible (`service.ts`, `solver.ts`).
- Startup dependencies were incomplete, and one throw stops every feature (`feature-modules/index.ts`).
- Instancing, breakable props and pick-up-and-hold were described as built; they are only specs.
- Damage was counted twice, using a profile that does not exist (`damage-model/model.ts`).
- Only one offer shows at once, and pickup with full hands is refused (`interaction-arbitration/index.ts`, `player-activity-state/index.ts`).
- Theft alerted nobody (`connections.ts`, `perception/actions.ts`, `city-state.ts`).
- Residents do not avoid loose bodies (`navigation/index.ts`, `crowd.ts`).
- Walkers push any mass, including barrels (`player-controller/moving.ts`).

**Medium**
- Check 3 contact is at 1.525 s, not 1.413 s, and only the right side is passable (`player-controller/moving.ts`, map data).
- The default pack, phone and wallet weigh 900 g, so six road cones is the limit (`inventory-and-ownership/index.ts`).
- Wheel loads are private; added `cars.pressing` (`cars.ts`).
- Textures must be PNG, and small models are capped at 512 px (asset pipeline).
- Cars have no headlamp beams, and reflective film works only on flat signs (`sign-face-generator/beams.ts`).
- Held loads are rewritten every frame (`main.ts`).
- Test times need separate cases, because the harness fixes the minute (capture harness).
- Checks 7, 8, 10 and 12 had wrong contact order, barrel split, aim point or boot height (`solver.ts`, interaction resolver).

**Low**
- Channelizer angle is 63.8° (`shapes.ts`).
- Added refusal of unknown kinds, listener isolation and asset-failure handling (`feature-modules/index.ts`).
- `npm test` covers only `tests/` (`package.json`).

**NEEDS A RUNNING GAME**
- Whether toppling, folding and springback look right
- The 15% walking slowdown limit
- Real suspension riding over a pressed cone
- Prompt visibility and hand fit
- Framing of views W, L, M and T
- Materials, night film and detail-level pixel comparison
- Cost of sleeping and 48 awake bodies, frame time and memory
