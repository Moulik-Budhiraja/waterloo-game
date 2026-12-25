The checker passes (`Spec ready: 4 milestones`) and `design\specs\bedrooms-generator.md` is 9,989 words. All 22 checks, 4 milestones and every edge case remain. To make room I shortened prose and turned five small tables into text.

**Serious**
- Furnishing, layout, traits, occupancy, furniture and interior-runtime services were treated as built. They are now marked specs only, and impossible fallbacks are gone (`src/things/feature-modules/index.ts`).
- KTX2 loading, 4,096-pixel textures and atlas sharing are not supported. Atlases are halved to 8 MiB, with a loader added to milestone 1 (`src/things/asset-pipeline/index.ts`).
- The street scene exceeds a new owner's allowance, so milestone 4 needs a measured ledger allocation. Calls fell from 18 to 16 (`design/specs/performance-budget.md`).
- Check 21's timer only relayed events. It now records frame intervals (`src/things/performance-budget/index.ts`, `src/main.ts`).
- Check 15's fixture vanished on reload. It now uses `reopen()` and a lasting test namespace (`design/specs/enterable-interior-runtime.md`).
- Camera fields were wrong: indoors about 68–75 degrees, harness 56 (`src/camera.ts`, `src/things/capture-harness/browser.mjs`).

**Medium**
- Test time now uses the harness `when`, `sky` and `seed` (`tools/things/capture-harness/schema.mjs`).
- Students come from `duty` and couples from `partners`. Tidiness, practice, mobility and rental furnishing are not stored (`public/assets/population.json`).
- Check 19 runs offline because residents load by page (`src/things/resident-model/index.ts`).
- Lamps need candela, and no window-light or power-failure service exists (`src/things/night-light-rendering/photometry.ts`).
- R2's camera passed through a wall (`src/camera.ts`). By the draft's own arithmetic, crib rails were 7.5 mm thick and R1's window margin met the door leaf.
- Reduced models need `proof`; the pixel test overrides the silhouette limit (`src/things/level-of-detail/index.ts`).
- Added rules for unknown names, duplicates and slow listeners, plus milestone-by-milestone test controls.

**Low**
- Cotton, wool, carpet and painted metal are not material families (`src/things/material-library/catalog.ts`).
- `en` and `English` both occur (`src/things/resident-model/index.ts`).
- Test files are now named (`tests/`).

**NEEDS A RUNNING GAME**
- Follow-camera framing near the open doors in R1, R2 and R3.
- Pixel equality through glass at 12, 24 and 48 m.
- Real triangles, calls, memory and frame time.
- KTX2 output on target devices.
- Lamp brightness in rooms without a baked light atlas.
- Silhouettes, materials and poster readability.

Nothing was run or seen in the game; these corrections were traced in code and data only.
