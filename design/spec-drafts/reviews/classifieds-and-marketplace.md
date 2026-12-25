The checker passes ("Spec ready: 7 milestones") at 9,994 words. All 26 checks, 7 milestones and every hook remain. Everything was traced in code only; nothing was run.

File: `design\specs\classifieds-and-marketplace.md`. Proof paths below are under the project folder; "things" means `src\things`.

**Serious**
- Nora, Bea and Ivo cannot be selected for talk or payment. Now Noah, Lila and Jordan (`src\neighbours.ts`, `src\crowd.ts`).
- An arrived seller would vanish; standing guidance replaces the `keep` hook (`things\navigation\thing.ts`).
- Resident wallets do not exist until opened; the existing `open` replaces a proposed hook (`things\economy\ledger.ts`, `city.ts`).
- Bikes over 1,200 mm cannot be held; they now use a wheeled slot (`things\inventory-and-ownership\graph.ts`).
- Owners recognise nothing after dark, even in lit lots (`things\perception\scene.ts`).
- An Inventory ID in an observation's `objects` rejects the commit (`things\resident-model\index.ts`).
- One setup error stops the whole game (`things\feature-modules\index.ts`).

**Medium**
- Counters arrive 4,522 ms after delivery, not 3,604 (`design\specs\messaging-backend.md`).
- Messaging timings are private, so milestone 2 exports them (`things\messaging-backend\index.ts`).
- Phone callbacks are memory-only and do not enable texting (`things\phone-network-and-numbers\routing.ts`).
- Crowd bodies have no clothing names (`src\crowd.ts`).
- Inventory stores no condition, fault or serial number, and `view` exposes `stolen` (`things\inventory-and-ownership\graph.ts`, `index.ts`).
- `clock.skip` is synchronous, so skipped hours are processed afterwards in slices (`things\game-clock\index.ts`).
- Gossip carries only the shove story (`things\reputation-and-gossip`).
- Tests now use harness fields `when` and `seed` (`things\capture-harness\browser.mjs`).
- `Books.glb` is one bundle; the torn cover and bike bell must be built (`public\assets`).

**Low**
- Check 3's last lowest price is $18, not $17; the S/P minimum was wrong after rounding; a $0 price divided by zero (arithmetic).
- Bay clearance wording corrected (`src\stalls.ts`); check 24 names its lots (`public\assets\campus.json`).
- Unknown ad categories are rejected, listeners are queued, and limits are labelled unmeasured.

**NEEDS A RUNNING GAME**
- Clear views and lighting at L, M and the other lots.
- Seller's walking route, standing pose and selection in a crowded lot.
- Hand-off, wheeled bike and torn cover appearance.
- Whether the bell is visible to Lila at M.
- Clothing names against visible bodies.
- Frame, query, skip and storage costs, including Economy and Inventory growth.
