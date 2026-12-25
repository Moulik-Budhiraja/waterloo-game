**Checker:** passed ("Spec ready: 5 milestones"). **Word count:** 9,973. All 17 checks and 5 milestones remain. I only traced the code; nothing was run or seen in the game.

**Serious**
- Unbuilt services were described as live. The spec now says what exists, limits `requires`, and says never to throw from `setup` (`src/things/feature-modules/index.ts`).
- The lab stores had no world position, and today's game cannot open an unmapped room. Milestone 1 now builds the labs over an empty playing field (`src/interiors.ts`, `src/lighting.ts`, `campus.json`).
- Prices were unreadable from the follow camera, at about 2 pixels. They now use the existing close view, at about 24 (`src/camera.ts`, `src/close-view.ts`).
- The slip pad could never win direct aim, and the sofa was out of reach from its test pose. Both are fixed (`src/things/interaction-arbitration/index.ts`, `src/actions.ts`).
- The bed island broke the draft's own 18 m limit. Lab M now has 42 beds, not 46.
- Buying now runs on the built Economy and Inventory, paid in cash through an existing test control (`src/things/economy/thing.ts`, `economy/city.ts`).
- The reload and timing checks cannot run in the capture harness, so they get their own page (`tools/things/capture-harness/browser.mjs`).

**Medium**
- Triangle totals exceeded the scene limits when added to the busiest measured views. Furniture caps are now 1,200,000 and 600,000 (`design/specs/performance-budget.md`).
- Dining chairs and the sideboard were unreachable, so I moved them (scratch script).
- There is no ceramic damage profile, and one fall could be charged twice (`src/things/damage-model`).
- Inventory units are now registered only when needed, because its save keeps every batch (`src/things/inventory-and-ownership`).
- An activity's body on a bed cannot be talked to (`src/life.ts`, `src/crowd.ts`).

**Low**
- Slip thickness is a whole millimetre in Inventory.
- The bed and set packing rule is now explicit.
- All 43 stores lie outside the walkable circle (`src/geo.ts`).

**NEEDS A RUNNING GAME**
- Whether a raised lab room loads, holds the player and lights correctly.
- Whether the hand and body stay clear of the card in the close view.
- Which object wins aim at each pose, and whether the wide cameras are clear of walls.
- Real draw passes, calls, triangles, memory and frame time in each store.
- Saved bytes for a full store.
- Bed sink, rug fold and rack motion.
- Detail-level pixel comparisons.
