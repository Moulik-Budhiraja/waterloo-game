`design\specs\storage-and-shelving-home.md` is corrected and passes the checker: "Spec ready: 4 milestones", 9,983 words. All 14 checks remain. Everything was traced in code; nothing was run.

**Serious**
- A `setup` error stops every feature and the map, so the item now guards its own setup (`src/main.ts`, `feature-modules/index.ts`).
- The test place is the games room. The old position put units deeper than about 300 mm into the wall, and the TV still had collision and an action (`src/west-jerome-residence.ts`, `src/west-tv.ts`).
- Reloading would have redrawn destroyed objects. Issued keys are now saved, with lost-revision recovery (`inventory-and-ownership/index.ts`).
- Only the unit's provider can issue `take` (`inventory-and-ownership/rights.ts`).
- Punches need a bound physics body and cause damage, not a push (`src/connections.ts`).
- Fallen bodies need their own save, and tipping is decided by formula before physics takes over (`physics-and-ragdoll`).
- Separate breakable panels would break the draw limit (`asset-pipeline/index.ts`).
- Container contents has no skip field, missing-items reader or shoe role (`container-contents.md`).

**Medium**
- Hanging, hand movement, fronts, breakage and heavy carrying are unbuilt. Checks now name stand-ins (`ledge-grab-and-mantle.md`, `pick-up-and-hold.md`).
- Residents have no hobby or tidiness field (`resident-model`).
- Large games do not fit bookcases; check 8 is rewritten (the draft's own sizes).
- Distance-based detail needs this item's own `proof` (`level-of-detail/policy.ts`).
- Time limits are labelled chosen; Inventory's may fail today (`container-contents.md`).
- The 64-body cap is only planned (`breakage-and-debris.md`).
- `walk.info()` counts textures, not bytes (`src/main.ts`).

**Low**
- Whole-number sizes and masses, total carry limit (`inventory-and-ownership`).
- No estate code exists (`inventory-and-ownership`).
- Text rows (`messages.ts`), linear colours (`material-library`), bin budgets (`asset-pipeline`).
- Test path and commands (`package.json`).

**NEEDS A RUNNING GAME**
- Whether the pool table blocks the wide view, and whether the 2.40 m unit fits one image.
- The distance at which a real punch connects with a cabinet door.
- Whether released units topple and spilled objects settle cleanly in physics.
- One-unit Inventory times, `pack` frame times and the 2 ms render limit.
- Whether detail changes are invisible at 6.2 m and 31.1 m.
- A suitable outdoor test place for checks 12 and 13.
- Whether the three households look distinct, and how materials look.
