The draft is corrected and the checker passes: "Spec ready: 5 milestones". It is 9,366 words, with all 16 checks and five milestones kept. Nothing was run in the game.

File: `design\specs\tree-kentucky-coffeetree.md`. Proof paths below are relative to the project folder.

**Serious**
- Unbuilt systems (framework, inventory, fall-colour) read as if they existed. Each milestone now lists what it needs (`src/things` has no such folders).
- An uncaught setup error or missing dependency stops every feature and the map. Fallbacks and restart rewritten (`src/things/feature-modules/index.ts`).
- The shared setup inherited `quad`'s own pose, date and key presses, and cases cannot call services. Replacement fields and a driver are specified (`tools/things/capture-harness/schema.mjs`, `design/specs/capture-harness.md`).
- The test control lacked functions that the checks use. Added, with the milestone for each (`src/things/capture-harness/thing.ts`, `src/main.ts`).

**Medium**
- Juvenile and male flags hide seeds only, not flowers; the seed counter stays at 1 until 31 December (`src/things/seasonal-phenology/index.ts`).
- Calendar keys need the owner prefix, and listener errors are swallowed (same file).
- `Abies var` resolves to coffeetree with `conflict: true`, and must be rejected (same file).
- "Material hash" named the wrong function (`src/things/material-library/catalog.ts`).
- Map-bound trees keep their existing variant draw: 25 A, 24 B (`src/trees.ts`).
- Leaf counts omitted the partly grown next cluster (`design/specs/tree-framework.md`); leaf-coverage ownership was unclear (`design/specs/fall-colour.md`).
- Checks 3, 9, 12, 13, 14 and 15 could not be set up as written. Reduced motion, for example, makes map travel instant (`src/main.ts`).
- Neighbouring crowns may block the Pods view, so a close camera was added (`public/assets/campus.json`).

**Low**
- The 256-cluster maple is only planned (`design/specs/tree-framework.md`).
- Limits are now marked chosen and untimed, with measurements the builder must take first.
- Links to other items are now described as offers (`src/things`).
- Grove tree IDs and collider size added (`public/assets/campus.json`, `src/canopy.ts`).

The draft has no resident, gossip or perception content.

**NEEDS A RUNNING GAME**
- Whether neighbours hide the tree or its pods from the Pods player view.
- Whether all the camera views frame their trees clearly.
- Whether crown, bark, leaves, flowers and pods look right, and pods read from Pods Wide.
- Whether reduced levels match full detail within 1 of 255, including in flight.
- Current and final draw calls, frame time, texture memory, download size and season-update time.
