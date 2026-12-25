The spec checker passes ("Spec ready: 4 milestones"), and the draft is now 8,538 words. I traced everything in code and map data; nothing was run in the game.

File: `design\specs\tree-english-oak.md`

**Serious**
- Two more oaks (79 and 69 cm) already have map rows 5.8 m outside the walk. The draft would have drawn them twice. It now binds 12 rows and lists 15 trees (`public/assets/campus.json`, `src/geo.ts`).
- Fall-colour was "never require it", but reading an unlisted service throws and stops the game. It is now listed only when installed (`src/things/feature-modules/index.ts`).
- Milestones 1–3 needed the unbuilt inventory. They now use a temporary table of the 12 rows, removed in milestone 4 (`design/specs/city-tree-inventory.md`).
- Checks restarted "the item", but the game only restarts all features together. The test control now has its own stop and restart (`src/things/feature-modules/index.ts`).
- Ready names were treated as events; they are adapter calls (`src/things/capture-harness/thing.ts`).
- Multi-step checks could not be scripted in a harness case. Milestone 1 now adds a driver with correct date, wind and season controls (`tools/things/capture-harness/schema.mjs`).

**Medium**
- The 79 cm trunk is wider than its existing collider; a rule now covers it (`src/canopy.ts`).
- The calendar hides listener errors and publishes on registration, so order and reporting are specified (`src/things/seasonal-phenology/index.ts`).
- The column's calendar record needs all five provenance fields (`src/things/seasonal-phenology/profiles.ts`).
- Fall-colour's ±4 day offset would break check 8; it is now set to 0 (`design/specs/fall-colour.md`).
- The overhead camera does not test the separate flight scene; check 11 now adds a flight recording (`src/aerial.ts`).
- Timing would read 0 under the harness clock (`src/things/capture-harness/browser.mjs`).
- Each milestone now names the framework milestone it needs (`design/specs/tree-framework.md`).

**Low**
- Removed stray tool-call text from the end of the draft.
- Labelled the budgets as calculated or chosen, not measured.
- Unknown forms and failure stages now throw.

City counts, size quartiles, hashes, mixed colours, ground heights, sight lines and the collider probe were recomputed and were already right.

**NEEDS A RUNNING GAME** (once the tree framework exists)
- Whether the camera views are well framed and show both forms clearly.
- Whether bark, leaves, crown gaps and held winter leaves look right.
- Whether the two oaks outside the walk are visible from its edge.
- Whether reduced and full detail match, including in flight.
- Actual frame time, draws and memory.
