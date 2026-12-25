The draft `design\specs\give-and-take-items.md` is corrected. The checker passes ("Spec ready: 5 milestones") at 9,994 words, with all 18 checks and 5 milestones kept. Everything was traced in code only; nothing was run or seen.

To fit the limit I cut explanations and one weak reference, a GTA V guide.

Paths below are under the project folder.

**Serious**
- Paired grips can never confirm with a crowd resident, because bodies use different clocks: `src/things/character-animation/layers.ts`
- Residents have no stepping service; `crowd.stances` added: `src/crowd.ts`
- Returning a loan needs `repay`, and a repeated gift fact returns `invalid`: `src/things/relationships/index.ts`
- "Lower", phone and punch are refused during a `use` token: `src/things/player-activity-state/live.ts`
- Tap/hold needs new adapter calls: `src/things/interaction-arbitration/live.ts`
- Food commits through its own provider, so Grips would commit twice: `src/city-state.ts`
- Test date must use harness `when` and `seed`: `src/things/capture-harness/browser.mjs`

**Medium**
- 2.40 m is refused; now 2.39, with timings recomputed: `src/connections.ts`
- Resident IDs and example draws corrected: `src/things/resident-model/sources.ts`
- Theft cases never match resident memories today: `src/things/resident-model/index.ts`
- Hand rules corrected: `src/things/held-props-and-grips/index.ts`
- Satchels go only to their owner: `src/encounters.ts`
- `give` needs its own perception branch and unique point names: `src/things/perception/actions.ts`
- Satchel returns must not use the camera ease: `tests/return-view.mjs`
- Old test frames and "Leave" steps updated: `tests/play.mjs`

**Low**
- The food `pass` verb has its own gate: `src/things/food-and-drink-items/journal.ts`
- The performance check now runs outside the harness, which replaces `performance.now`: `src/things/capture-harness/browser.mjs`
- The pickpocket check now expects both wallet and phone: `src/things/inventory-and-ownership/index.ts`

**NEEDS A RUNNING GAME**
- Collision and clear directions at pose H, Lazeez and T&T
- Palm and finger fit, and the look of the `receive` patches
- Whether the player camera shows both hands and the cup
- Feel of the chosen timings against footage
- Both performance budgets
- Whether Kitchener has loaded residents
- The pixel comparison with pose reduction switched off
