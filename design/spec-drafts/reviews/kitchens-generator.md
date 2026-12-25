The checker passed ("Spec ready: 5 milestones"). The draft is now 9,513 words. Everything was traced in code; no check was run.

**Serious**
- Unbuilt features were "resolved optionally", which the host cannot do. The draft now lists built IDs, local adapters and what each milestone delivers (`src/things/feature-modules/index.ts`).
- The player passes through the test bay and stands 0.200 m under its floor. Mounts now supply collision, and view C is recomputed to 7.512 m (`interior-shell-kit/qa.ts`, `player-controller/support.ts`).
- Checks 7 to 10 pressed keys on a frozen page. They now use harness ticks or `walk.step` (`src/main.ts`, `capture-harness/browser.mjs`).
- Island view C put the player 0.257 m from the island, inside the 0.29 m body radius. New view CI (`player-controller/cast.ts`).
- Kitchens cannot create food units, and the 18:00 notice needs unbuilt container-contents. Checks 9 and 14 rewritten (`food-and-drink-items/coverage.ts`, `resident-model/index.ts`).

**Medium**
- 219956329 uses set F (gutted 2000), not E. My script also reproduced all eight palette counts (`material-library/catalog.ts`).
- `KitchenInput` lacked the data `palette` needs (`interior-finish-palettes.md`).
- The 2015 replacement fridge is stainless, not white (same spec).
- E starts cooking food already in the pan (`furniture-interactions.md`).
- Small kitchens could lose the fridge role (`container-contents.md`).
- K4 needs the shallow fridge: the deep one leaves 895.3 mm (draft arithmetic).
- K2 to K6 exceed the kit bay (`interior-shell-kit.md`).
- Performance limits were unmeasured. They are now labelled chosen, with kit baselines (same spec).
- Unknown kinds, slow listeners and forced detail levels were undefined (`level-of-detail/index.ts`).
- Checks 20 and 21 depend on unbuilt features and now say so.

**Low**
- The 10% margin applies only toward coarser detail (`level-of-detail/policy.ts`).
- The resident model has no tidiness field (`resident-model/index.ts`).
- Inventory source `kitchen` is taken (`inventory-and-ownership/providers.ts`).
- Added missing message strings, a test file, a compact student fridge and food ageing.

**NEEDS A RUNNING GAME**
- Whether the feet settle at 5.407 m on the new slab.
- Whether views C, CI, G, I and W are unobstructed.
- Whether aiming separates the pile, tap and burner.
- Whether stools and seated bodies clear each other and the walking loop.
- Frame time, draws, triangles, planning time, memory and download size.
- Whether reduced levels pass the pixel comparison.
