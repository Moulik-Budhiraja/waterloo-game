The checker passes ("Spec ready: 8 milestones") at 9,994 words. All 25 acceptance checks and 8 milestones remain. Everything was traced in code; the game was not run.

Only `design\specs\gym-equipment.md` was edited. Three wishlist JSON files also show uncommitted changes, which I did not make.

**Serious**
- **Weights:** carrying limits broke for 20 kg plates, heavy pairs and the bar. They are now "handled" near their station (`inventory-and-ownership/graph.ts`).
- **Tiredness:** it already exists, and treadmill running would have counted as rest (`src/recovery.ts`).
- **Feet:** pedal fitting does not exist; belts use `feet.support` (`character-animation`).
- **Residents:** gym patrons stand still and the CIF has two. Milestone 7 now adds moving users (`src/crowd.ts`, `src/fitness.ts`).
- **Budget:** the draft exceeds a new item's default limits (`performance-budget/ledger.mjs`).
- **Loading:** a `setup` error stops every feature (`feature-modules/index.ts`).
- **Reloads:** they abort recorded cases, so they need a separate script (`capture-harness/run.mjs`).
- **Grebel camera:** a wall blocked it, so I moved it (Node room geometry).

**Medium**
- Unbuilt services now have fallbacks (`src/things`).
- W, S and Shift need a new input reader (`interaction-arbitration`).
- Only the quick punch exists; the bag hook is now named (`src/connections.ts`).
- Losing focus only releases keys (`src/main.ts`).
- The view through the gym glass was removed, because gyms are not drawn from outside (`level-of-detail/street.ts`).
- Check 23 now uses stages, because it relied on apartment gyms and basements that do not exist.

**Low**
- The lens is 56°, and the harness command was incomplete (`capture-harness`).
- Treadmill speeds are this item's own key mapping (`locomotion-gaits.md`).
- Shift timing contradicted check 1.

Confirmed unchanged: 191 placements, the other 12 fixed start cameras and the wide camera.

**NEEDS A RUNNING GAME**
- Foot, hand and pedal contact within 0.005 m
- Readable consoles and weight numbers, and framing in every view
- Bag swing, dent and body contact
- Frame time, draw calls and the ledger row
- Whether detail changes are visible
- Moving patrons within the 43-body limit
- How strain, falls and sound levels feel
