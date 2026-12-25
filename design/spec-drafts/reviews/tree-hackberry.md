The checker passed: `design\specs\tree-hackberry.md` is ready with 4 milestones and 9,693 words. All 12 checks are kept. None can run until the framework and inventory are built.

**Serious**
- Tree-framework, city-tree-inventory and fall-colour were treated as existing. They are specs only (`src/things/`); prerequisites are now stated.
- Fallbacks assumed this feature could fail alone. A `setup` error stops every feature (`src/things/feature-modules/index.ts`), so failures are now caught inside `setup`.
- Winter fruit would have turned green and vanished on 1 January, when phenology resets (`src/things/seasonal-phenology/index.ts`, `calendar.ts`).
- The gall hash put the year last: 98.7% of 1,685 IDs kept their class from 2026 to 2027. Reordered, 39.3% do. Check 8's values are recomputed.
- This item cannot wrap `stageTree`, because the inventory calls it (`design/specs/city-tree-inventory.md`). A shared `infer` hook replaces that.

**Medium**
- Fruit records needed list-shaped windows, full provenance and their own names (`src/things/seasonal-phenology/profiles.ts`).
- The form keys are phenology's, and `identify` ignores columnar habit (`identify.ts`). A mapping table was added.
- There is no event bus. "Ready" is now a promise and a capture adapter (`src/things/capture-harness/thing.ts`).
- Restart checks used item-only restarts, but the host restarts everything (`src/main.ts`). `hold`, `enable` and per-form `fail` were added.
- Check setup now uses one date per case, real fixtures, and native timers and motion for the flight (`tools/world/findings/spec-tree-framework/baseline.mjs`).

**Low**
- State "opening" is now `expanding` (`calendar.ts`).
- Added the `requires` list, the `hackberryQA` getter in `src/main.ts`, and what trees show between milestones.
- Mesh memory and triangle counts are labelled unmeasured.
- Street now notes which trees hide others (`public/assets/campus.json`).

Recomputed and unchanged: the nine test rows, form and city counts, rule 2 statistics, ground heights, camera arms, collider size and flight distance. City counts came from the draft's saved 24 December download, not a new query.

**NEEDS A RUNNING GAME**
- How bark, leaves, fruit, galls and silhouettes look, and the 15 to 35 percent sky range.
- Whether each view is clear and useful, especially Under and Trunk at large diameters.
- Image equality between detail levels and during the flight.
- Frame time, draw counts, and texture and mesh memory after the first export.
- Stop, restart and held-load behaviour once the framework and inventory exist.
