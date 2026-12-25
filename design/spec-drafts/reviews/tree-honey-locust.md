The checker passes ("Spec ready: 5 milestones") at 9,994 words. All 16 checks and 5 milestones remain. I only traced code; nothing was run in the game. I edited only `design\specs\tree-honey-locust.md`.

**Serious**
- Tree-framework, city-tree-inventory and fall-colour have no code. The draft now says so, and every check states what it depends on.
- One `setup` error stops every feature, so fallbacks now catch load errors inside `setup` (`src/things/feature-modules/index.ts`, `src/main.ts`).
- Wrapping `stageTree` could not work because the inventory calls it. An `infer` hook replaces it (`design/specs/city-tree-inventory.md`).
- `identify` returns plain `honey-locust` for all six cultivar keys, so the spec has its own key table (`src/things/seasonal-phenology/identify.ts`).
- There is no event bus, so a `ready` promise replaces the emitted event (`src/things/feature-modules/index.ts`).
- Checks now use one capture case per date, the harness's own fields and real timers for performance and flight (`src/things/capture-harness/browser.mjs`, `tools/world/findings/spec-tree-framework/baseline.mjs`).

**Medium**
- Trail faces northwest, with the row on the right and row 2136 behind the player (`public/assets/campus.json`).
- Ground pods now use `groundAt`, which can return null, plus `wet` and street data, not `blocked` (`src/things/ground-surfaces/index.ts`, `src/physics.ts`).
- Snow depth comes from `sample` (`src/things/surface-weather-layer/service.ts`).
- Failure and restart checks now use `walk.things.stop` and `restart` (`src/main.ts`).
- The flight is drawn only without reduced motion (`src/main.ts`) and peaks at 441.4 m (`src/aerial.ts`).

**Low**
- `seeds` is an array, dates change at local noon, and the state is named `expanding` (`src/things/seasonal-phenology/index.ts`).
- `nonfruiting` affects one call only (same file).
- Asset and finish signatures were corrected (`src/things/asset-pipeline/index.ts`, `src/things/material-library/index.ts`).
- The mesh limit is labelled chosen, and triangle counts are labelled a design.

**NEEDS A RUNNING GAME**
- Whether row 2396's trunk is visible in the Trail chase view
- Whether anything blocks Trail, Trail Wide, Pods or Pods Wide
- Baseline render time

These also need the item and its dependencies built:
- Measured light share
- Exported mesh and texture sizes
- Look of bark, leaves and pods
- Pod contact within 0.005 m
- Image match between detail levels and in flight
