`design\specs\full-map-screen.md` is corrected and the **checker passed** ("Spec ready: 5 milestones"). It is 9,121 words. All 20 checks and 5 milestones remain, and nothing was run in the game.

**Serious**
- The game loop stops while the map is open, so the map now runs its own frame loop (`src/main.ts`).
- Optional features cannot exist, and one setup failure stops the whole game. Requirements are now staged by milestone, and the map catches its own failures (`src/things/feature-modules/index.ts`).
- Coverage cannot be read at runtime, and 37 of 141 covered pages lie outside the walkable area. "Built" now needs both, and milestone 4 delivers the page list (`tools/things/world-streaming/pack.mjs`, `src/geo.ts`, `campus.json`).
- The game never loads `campus.json`; milestone 1 now reads the packed map sheets (`src/things/world-streaming/index.ts`).
- The capture harness cannot drag, pinch or press the zoom keys. Those checks are now browser tests (`tools/things/capture-harness/schema.mjs`).
- Travel failure text and focus were wrong, and check 15 could not pass (`src/main.ts`, `src/things/ui-framework/map.ts`).

**Medium**
- The phone chart is 323.7 px, not 360, so I recalculated the detail bands (`src/main.css`).
- Extra buttons inside the chart break pin placement; the tools are now one row outside it (`src/hud.ts`).
- `full.onclick` must stay callable (`tests/pin-clearance-browser.mjs`).
- The opening frame must be drawn at once on the visible canvas (`tests/play.mjs`).
- Icons move only when Hud calls them (`src/things/map-icon-set/maps.ts`).
- Key releases never reached the map (`src/things/ui-framework/thing.ts`).
- Landmark entrances already exist, but many are inferred (`src/things/landmark-register/index.ts` and its data).

**Low**
- The scale message has no kilometres (`src/things/localized-text-system/messages.ts`).
- Marks A and H overlap at the same scale on every chart (arithmetic).
- The start pose now matches the game's own (`src/hud.ts`).
- Performance budget runs use other devices, with the map closed (`design/specs/performance-budget.md`).

**NEEDS A RUNNING GAME**
- Drawing time, main-thread time and memory, including loading the 64 map sheets.
- Whether the tool row clears every button, pin head and the scale at all tested sizes.
- Which icon marks move because of the tool row.
- Whether a rejected terrain load gives the expected travel error in check 15.
- Whether listener and worker counts settle after 20 full restarts.
- How the detail bands, hatch and label sizes look.
