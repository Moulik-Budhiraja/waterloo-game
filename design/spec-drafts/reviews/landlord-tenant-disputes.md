`design\specs\landlord-tenant-disputes.md` is corrected. The checker passes ("Spec ready: 7 milestones") at 9,982 words, down from 10,891. It only errors above 12,000, so I checked the limit with `wc -w`. All 26 checks remain. Everything was traced in code, not run. The list includes the earlier pass's corrections that held up.

**Serious**
- Serials are gapless whole numbers, not strings: `src/things/economy/ledger.ts`, `src/things/resident-model/index.ts`
- `nextBoundary` does not stop a skip; an interrupt does: `src/things/game-clock/index.ts`
- Nothing issues rent today: no callers of `schedule` or `mandate` in `src/`
- Wrong relationship outcomes; the lender is always the loan actor: `src/things/relationships/outcomes.ts`
- Nora and Bea are outside `crowd.selected`: `src/neighbours.ts`, `src/connections.ts`
- Gossip cannot carry entry news: `src/things/messaging-backend/gossip.ts`
- `relay` cannot reach the player: `src/things/perception/accounts.ts`
- No Board contact or incoming call exists: `src/connections.ts`
- A `setup` error stops every feature: `src/things/feature-modules/index.ts`
- The test clock starts at `when`, is held, and only skips forward: `src/things/capture-harness/browser.mjs`
- The door fixture hides the player and authorizes everyone: `src/things/exterior-door-family/qa.ts`

**Medium**
- Economy cannot prorate; `overdue` starts 1 ms after due, without an event: `src/things/economy/ledger.ts`
- Synthetic `role` contacts vanish on reload unless saved: `src/things/resident-model/index.ts`
- Message topics are a closed list, and `voice.ts` also needs sentences: `src/things/messaging-backend/`
- Only h0002 has a home; Nora's household starts with 5000 cents: `public/assets/population.json`, `src/household.ts`
- Business days need the `ontario` calendar: `src/things/game-clock/calendar.ts`
- The `media` consumer is never granted, so photos are case evidence only
- Performance must be timed outside the harness, which replaces `performance.now`: `src/things/capture-harness/browser.mjs`

**Low**
- Only fixed harness cameras use 56°; the chase camera must be set to 2.7 m: `src/things/capture-harness/`
- Check 5 now aims at the sheet, not Nora: `src/neighbours.ts`
- The spec now says how the order's fee is invoiced (design gap)
- Notices became a table; repeated explanations and arithmetic were trimmed

**NEEDS A RUNNING GAME**
- Whether poses L, LW, H and HW have clear views
- Whether E picks the sheet over Nora's greeting
- Read view legibility, and the texture match at 4 m
- Whether Nora perceives the landlord through the open fixture door
- Whether the player shows correctly after the door fixture hides them
- The performance baseline and all chosen time and draw limits
