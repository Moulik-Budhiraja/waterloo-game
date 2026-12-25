**Checker passed** ("Spec ready: 7 milestones"). The spec is 9,992 words, down from 10,368, with all 29 checks and 7 milestones kept. To fit the limit I cut repeated workings and tightened table spacing. Everything below was traced in code only; nothing was run.

**Serious**
- `Life.offer`/`Life.act` accept no registrations. The spec now uses one interaction provider (`src/life.ts`).
- No trespass rule exists. Staff entry is no longer a crime, and theft covers only garments this item issued (`inventory-and-ownership/rights.ts`, `src/connections.ts`).
- Nothing reports a repairable fault today, and only an item's provider can change it. Real repairs now wait for those owners (`inventory-and-ownership/index.ts`).
- Test setup replaced only the browser clock and random numbers. It now uses harness `when` and `seed` (`capture-harness`).
- Check 1's camera sat outside the glass, so the player now stands at z 44.00 (`src/camera.ts`).
- The hall needs its own fixed body, because `phys.height` returns only terrain (`src/physics.ts`).
- One setup error stops every feature. A rejected save is refused whole, so units now recover separately (`feature-modules`, `save-state`).
- `ShopLayouts` has no recipe registration (`shop-layout-generator.md`).

**Medium**
- Corrected till opening, refund and `stale` rules; a phone repair costs 18,000 in cash (`economy/ledger.ts`, `economy/thing.ts`).
- There is no general "wait" command (`src/connections.ts`).
- The UPS Store and University Wireless use different game IDs, so I added an alias table (`campus.json`).
- The KW Switchboard printer stands under PARCELS, and its offer overlaps the copier's (`src/city-court-services.ts`).
- Clerks cannot be talked to (`crowd.selected`), and hall bodies cannot be witnesses (`perception`).
- Detail levels are not chosen by the live camera, and unknown damage profiles become masonry (`level-of-detail`, `damage-model`).
- Sheets need new grip profiles (`held-props-and-grips`).

**Low**
- The copier is floor-standing and already prints floor plans (`src/office-print.ts`).
- A pizza-oven conveyor already exists (`src/city-albert-rooms.ts`).
- 1,300 m is the map's radius (`src/physics.ts`).
- The six-loop sound cap is chosen; the mixer allows 48 voices (`audio-mix-and-priorities`).

**NEEDS A RUNNING GAME**
- Whether the printer fits and looks right at KW Switchboard, and whether aim separates it from the copier.
- Camera views, readability and lighting in the hall.
- Walking and collision on the hall's floor at y = 100.
- Frame time, draws and texture memory, starting with an empty-hall baseline.
- Whether reduced-detail models match the full ones.
- Reach, hand contact, bag swing and sound.
