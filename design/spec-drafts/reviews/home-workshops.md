The checker passed on `design\specs\home-workshops.md`: 9,993 words, 7 milestones, 17 acceptance checks. I only traced the checks in code and ran none. I cut two references, the rental table and some prose to fit the word limit.

**Serious** (paths under `src/` unless noted)
- The existing talk menu cannot accept these adults, and most have no body. The spec now creates both (`connections.ts`, `things/resident-model/sources.ts`).
- "Optional" services do not exist: one missing requirement stops every feature (`things/feature-modules/index.ts`).
- `Grips.pair` cannot carry a loan (`things/held-props-and-grips/index.ts`).
- The game starts with ten households, not 1,000 (`tools/things/world-streaming/cast.mjs`).
- Unit creation, IDs, `revoke`, `take` and `recover` were misdescribed (`things/inventory-and-ownership/index.ts`, `rights.ts`).
- A shared station owner would cancel jobs in other garages (`things/crafting-system/index.ts`).
- The theft observation used unsupported fields (`things/resident-model/index.ts`).
- Checks 1–14, 16 and 17 needed setup that did not exist or was not stated. Fixtures now arrive by milestone and survive reload.

**Medium**
- The drill's deposit alone would use all the player's cash, so the total is checked first (`things/economy/ledger.ts`).
- Loan expiry sends no event (`things/inventory-and-ownership/index.ts`).
- Relationship values drift weekly (`things/relationships/index.ts`).
- Text reminders have no matching message type (`things/messaging-backend`).
- Off-screen sessions would have added about 54 permanent commits each. They now add none.
- Machines lacked the required sizes. Three are from listings; the rest are chosen.

**Low**
- 288 buildings already have drawn garage doors (`city-homes.ts`).
- "75 stores near mapped homes" was wrong: 71 are near `house` buildings, and only two homes are mapped (`public/assets/campus.json`).
- The QA getter needs two lines in `main.ts`.
- Performance limits are now labelled chosen and not timed.

**NEEDS A RUNNING GAME**
- Ground slope and wide-camera view at stage W.
- Whether the hand-over looks right at 0.60, 0.90 and 1.30 s.
- Whether grips, feet and tool contacts hold during sessions.
- Inventory commit, save and reload times with 0, 100 and 1,000 units.
- Update cost and the draw cost of the new bodies on Ralph.
- Whether members can see the hook, hand and tool in real light.
- Whether an open door and a working resident read clearly from the street.
