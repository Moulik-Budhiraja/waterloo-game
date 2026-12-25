The spec checker passes ("Spec ready: 5 milestones"). `design\specs\tree-red-oak.md` is 9,992 words. Everything was traced in code and map data only.

**Serious**
- Species keys were phenology names. The table now maps the inventory's botanical keys to them: `src/things/seasonal-phenology/catalogue.ts`, `design/specs/city-tree-inventory.md`.
- The forest shape relied on a woodlot marker that doesn't exist. Map `wood` areas would wrongly catch the Grove oaks: `public/assets/campus.json`.
- A `setup` error stops every feature and the page. Loading and fallbacks were rewritten: `src/things/feature-modules/index.ts`, `src/main.ts`.
- Restart, hold and failure checks ignored that every feature restarts and pins clear: same files.
- Capture fixtures, gates and one-date-per-case limits were wrong: `tools/things/capture-harness/schema.mjs`, `src/things/environment-state/thing.ts`.
- The flight and timing checks couldn't run under harness timers: `src/travel.ts`, `tools/world/findings/spec-tree-framework/baseline.mjs`.

**Medium**
- `groundAt` null has two meanings, pending or refused: `src/things/ground-surfaces/index.ts`.
- `loadLevel` signature and budget were wrong, and releasing a model disposes its textures: `src/things/asset-pipeline/index.ts`.
- `registerFinish` takes no textures: `src/things/material-library/index.ts`.
- BC7 can't be loaded for these maps, so the texture limit is now 44.739240 MB in RGBA8: `src/things/material-library/resources.ts`.
- Snow checks now use the real `sample` and `changed` calls: `src/things/surface-weather-layer/service.ts`.
- Check 8 made an oak use an unsupported maple key. It now compares phenology values: `catalogue.ts`.
- Acorn refusal checks now use real road, track, water and building points: `campus.json`, `src/layout.ts`, `src/physics.ts`.

**Low**
- The spring acorn decline takes 136 days in leap years (calendar arithmetic).
- Rows 13793 and 11632 may block parts of the views: `campus.json`.
- Check 3 now names its wind fixture: `src/things/environment-state/service.ts`.

`tree-framework` and `city-tree-inventory` have no code, so no acceptance check can run today. The draft now says so.

**NEEDS A RUNNING GAME**
- Whether the Trail, Grove, Trunk and wide views are clear and look right.
- Whether `landing` returns offset 0 at Grove, beside the swings.
- Baseline frame times at Grove and Trail.
- After the build: triangle, buffer and texture costs, reduced-detail image matches, and any opening delay from slow files.
