**Checker passed:** "Spec ready: 5 milestones". **Word count:** 9,985. All 20 checks and 5 milestones remain. Everything was traced in code only; nothing was run.

I edited only `design\specs\food-and-drink-effects.md`. Proof paths below are under `src\things\` unless they start with `src/`.

**Serious**
- The game clock stops when time is pinned, so effects now use their own saved counter: `game-clock/live.ts`
- A crash could heal twice. The order is now lower reserve, save, pay: `damage-model/model.ts`, `save-state/store.ts`
- Corrupt saves are protected, not replaced: `save-state/store.ts`
- The strip shows only two extension rows, so rows are now ordered by priority: `hud-core-readouts/strip.ts`
- The assumed health-setting test path does not exist; lab controls were rewritten: `damage-model/model.ts`
- Check 17 used an inedible display model and water the shop does not sell: `food-and-drink-items/lab.ts`, `catalogue.ts`, `src/city-state.ts`
- One feature's setup error stops every feature and the map: `feature-modules/index.ts`

**Medium**
- First icon value is silent, and suppressed notices are dropped: `hud-core-readouts/index.ts`
- Effort and exhaustion rules, and check 18's reading time: `src/recovery.ts`
- New healing cause needs its own branch; requests during events are refused; natural recovery ignores skips: `damage-model/model.ts`
- Body cues can be refused, and stop with a fixed fade: `character-animation/layers.ts`
- Test time now uses harness fields; checks 2, 16 and 19 were rewritten to match: `capture-harness/browser.mjs`

**Low**
- Portion receipt is a string (check 5): `src/main.ts`
- Recipe lookup sorts on every call, and food listener errors are swallowed: `food-and-drink-items/index.ts`
- Counters may sell other portion counts: `food-and-drink-items/journal.ts`
- The 0.02 ms budget is now labelled chosen, not measured (no code proof)

**NEEDS A RUNNING GAME**
- Duration of `advance(250)`, which is 15,000 updates
- Payment write time, and whether 0.02 ms per frame is achievable
- Whether lift, sag and sway are readable from the normal camera
- Whether clicking at the Lazeez pose eats the box, and a hit drops it
- Whether two fresh runs match within 2 of 255 per colour channel (check 2)
- Whether repeated movement matches within 0.01 m (check 8)
- How many clock receipts an 8-hour skip produces
