The spec checker passes ("Spec ready: 4 milestones") at 9,899 words. I edited only `design\specs\tree-ironwood-and-hornbeam.md`. No game check was run; the yearly values were computed by running the phenology code in Node.

**Serious** (under `src/things/`)
- An `ironwood` record based on `ironwood` threw "missing or cyclic base"; keys are now distinct (`seasonal-phenology/profiles.ts`).
- Inherited names made `identify` return `deciduous`; each record now has its own name (`seasonal-phenology/identify.ts`).
- Variants A and B could not share one pipeline model, because bounds must match. There are now six models (`asset-pipeline/index.ts`).
- No shared loader opens the compressed textures; the item now has its own (`material-library/resources.ts`).
- Optional fall-colour could stop the game or be unreachable; `requires` is now conditional (`feature-modules/index.ts`).
- The `quad` case walks the player, and `run.mjs` cannot make the listed calls. Inputs are now empty and milestone 1 adds a probe (`design/specs/capture-harness.md`, `tools/things/capture-harness/run.mjs`).

**Medium**
- Restarts lose pins and fixtures; the checks now reapply them (`game-clock/live.ts`, `capture-harness/thing.ts`).
- 1 November gives 151 living sprays, not 152, because clocks change (`seasonal-phenology/calendar.ts`).
- Boulevard Wide was beside a 13.43 m tree and cropped 15 m trees; I moved it (`public/assets/campus.json`).
- Check 7's crowns overlapped and the grove tree was cropped. It now uses separate silhouettes and a new view (`public/assets/campus.json`).
- The New Year check compared whole images, but the pin also moves the moon and residents. It now compares sprays and colours (`game-clock/live.ts`).
- The inventory stages trees before this item registers, so it must restage them (`design/specs/city-tree-inventory.md`).
- Files now load in parallel, and the 15-second limit is noted as frozen in captures (`capture-harness/browser.mjs`).

**Low**
- asset-pipeline and capture-harness are imported, not services (their `thing.ts` files).
- The 2.66 m height limit never appears in the map (`tools/canopy.mjs`).

**Not rechecked:** the city counts, Kitchener height statistics and the 42/24 split of mapped heights, because I found no local copy of the source data.

**NEEDS A RUNNING GAME**
- Whether each view is clear and shows what is described.
- Whether the flight lands at (1072, −638), 0.61 m from a mapped building, and can be frozen partway.
- Whether reduced levels meet the pixel limit and L1 and L2 appear.
- Frame time, draws, texture and mesh memory, load time, and BC7 support on Ralph.
- Whether bark, silhouettes and colours look right.
