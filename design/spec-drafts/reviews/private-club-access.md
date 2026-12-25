The checker passes with 5 milestones. `design\specs\private-club-access.md` is 9,995 words and keeps all 18 checks. I traced everything in code and ran nothing in the game.

**Serious**
- Desk figures already have names, identities and a Talk action, so a second prompt would duplicate it (`src/connections.ts`, `src/life.ts`, `src/crowd.ts`).
- The tennis desk worker cannot see the courts passage or walk out from the desk. Milestone 3 now adds a floor worker (`src/park-tennis.ts`, traced by script).
- Hosts and members had no body the player could talk to. Milestone 2 adds a guests hook (`src/crowd.ts`).
- A setup error stops every feature and the map, and unbuilt services cannot be listed in `requires` (`src/things/feature-modules/index.ts`).
- Automatic payment cannot act on an issued bill. Clubs and residents have no accounts, and the player starts with 0 in chequing (`src/things/economy/ledger.ts`, `accounts.ts`).
- Messages had no club topic (`src/things/messaging-backend`).

**Medium**
- The varsity match ends at 15:00, so spectator rights end at 15:30, not 16:30 (`src/things/events-calendar/programmes.ts`).
- In check 8 the player faced away from the worker. The yaw is now −2.6733.
- Indoor glass blocks sight, and light reads 0 until its picture loads (`src/things/perception`).
- `track` only supplies a pose, so noticing now uses `probe` (`src/things/perception`).
- The game clock stands still when pinned, so short waits now use frame time (`src/things/game-clock`).
- Test dates now use harness `when` and `clockQA` skips (`src/things/capture-harness`).
- The host's reaction is an `insult` outcome, and gossip cannot carry it (`src/things/relationships`, `reputation-and-gossip`).
- A pending purchase is saved before payment, for crash recovery (`src/things/economy/ledger.ts`).

**Low**
- Price row fields and tax codes were missing (`src/things/economy/prices.ts`).
- Lockers, Club lounge and Viewing lounge overlap the draft's zones (`src/park-tennis.ts`, `src/park-curling.ts`).
- Check 18 needs a real browser clock (`src/things/capture-harness/browser.mjs`). Its limits are now marked as not timed.

**NEEDS A RUNNING GAME**
- Real light at both desks and Passage, including whether Q reaches 0.21 at Passage
- Whether the chase camera is blocked at Desk T, Desk G, Passage or Gate U, and whether the wide view at Gate U is clear
- Whether both desk figures are drawn within the crowd limit
- How the floor worker's turning, walking and calling look once built
- The route length the game finds from Passage (about 9.3 m in the script)
- Measured update cost
