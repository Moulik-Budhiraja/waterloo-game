**Checker:** passed ("Spec ready: 6 milestones"). **Word count:** 9,996. Everything was traced in code; nothing was run in the game.

**Serious**
- Rolling resistance was far too low: now 82 rad/s² dry, 123 wet (`physics-and-ragdoll` solver).
- Resistance can't change after registration, and velocity can't be set. Added `setResistance`; launch is now one impulse (`physics-and-ragdoll/service.ts`).
- Rigid bodies don't hold up the player. Added a walkable-surface list (`src/physics.ts`).
- Cash totals must round to five cents; checks 12, 14 and 23 fixed (`economy/prices.ts`).
- Refunding on stop would refund on every page reload; it now happens only on removal (`feature-modules/index.ts`).
- A setup error stops every feature and the map; the item now catches its own (`feature-modules/index.ts`).
- Check 19's camera cut off the nearest holes; moved and re-angled (calculated from hole list and field of view).

**Medium**
- Collision groups are fixed, so the cup drop re-registers the ball (`physics-and-ragdoll/service.ts`).
- No gamepad support exists; milestone 1 adds it (`src/input.ts`, `capture-harness/schema.mjs`).
- Check 5 used a lab that resets the world (`physics-and-ragdoll/lab.ts`).
- Check 10's standing point was inside wall clearance (`src/physics.ts`).
- Golfers must come from `crowd.selected`, and all bodies are adult sized (`src/crowd.ts`, `src/connections.ts`).
- Theft needs a case ID, and no general witness report exists (`inventory-and-ownership/rights.ts`).
- Weather field names and units were wrong, and no lightning distance exists (`weather-system`).
- Grading replaces the whole list and needs a ground rebuild (`src/layout.ts`).
- Check 22 needs a recorder, because the budget tool runs only its own cases (`performance-budget/run.mjs`).
- The harness cannot reload, so the check script does (`capture-harness/schema.mjs`).
- Added seven missing shared files or modules to the file list.

**Low**
- Harness `seed`, `when`, `sky` and `angles` fields (`capture-harness/schema.mjs`).
- Tannery record and address (`landmark-register/city.json`).
- Lux source (`night-light-rendering/photometry.ts`).
- Relationships use observations, not gossip (`resident-model`).
- Price rows have no weekday or age field (`economy/prices.ts`).
- Check 4's launch speed recalculated; kiosk repositioned; budgets labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Real roll distance at 82 rad/s² (check 2)
- Rail, mill blade and cup behaviour in the solver
- Feel of the strength curve and putting camera
- Fixture pad and kiosk against real ground and scenery
- Framing of the wide cameras
- Light level at the cups at night
- Frame time, triangles, draws and texture memory
