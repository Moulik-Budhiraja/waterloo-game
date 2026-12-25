The checker passed ("Spec ready: 5 milestones") and the spec is 9,989 words. I traced everything in code and ran nothing in the game. Only `design\specs\customer-demand.md` was edited, but git refused `status` (dubious ownership), so no diff confirms that. All 5 milestones and 13 checks remain.

Proof paths are under the project folder.

**Serious**
- `counter` patrons are staff; only `browse` entries are now hidden: `src/connections.ts`, `src/service.ts`
- Removing patrons renumbered later ones; replaced with a skip hook: `src/crowd.ts`, `src/supply.ts`
- Placed residents could not be talked to; they now use `crowd.guidance` and an alias: `src/crowd.ts`, `src/things/resident-model/index.ts`
- Fallbacks assumed shop hours, resident purchases and prices that do not exist: `src/shifts.ts`, `src/city-state.ts`, `src/things/economy`
- Gossip carries only the station shove; the spec now has its own advice record: `src/things/reputation-and-gossip/index.ts`
- Eight people in a straight line do not fit at Lazeez; now a bent line: `src/takeout.ts`
- Unbuilt owners cannot be optional, because `ctx.get` throws; they now join through `provide`: `src/things/feature-modules`
- Resident commit, fact and observation fields were wrong: `src/things/resident-model/index.ts`
- Test setup ignored harness `when`/`seed` and lost fixtures on reload: `src/things/capture-harness`, `src/main.ts`

**Medium**
- Wide view yaw 1.35 to 1.09: `src/camera.ts`
- Grocery lanes hold three: `design/specs/checkout-counters-and-tills.md`
- Check 5's limit conflicted with eight points; split into two runs: `src/takeout.ts`
- Corrupt or newer saves stay untouched: `src/things/save-state`
- Test residents start at p0102; p0101 is six years old: `public/assets/population.json`
- `firstName(number)` gave the wrong name: `src/city-state.ts`

**Low**
- Lunches by 12:15, 142 to 148: `design/specs/daily-routine-planner.md`
- Patron reader list: `src/service.ts` added, `src/things/resident-model/sources.ts` removed
- Relationships uses `read`, not `stage`: its code in `src/things`
- Save size and time limits are now labelled chosen, not measured

**NEEDS A RUNNING GAME**
- Whether the eight Lazeez points clear the loaded room's barriers, and the player can still pass and order
- Whether navigation can route a resident from door to counter, with a seamless handover on arrival
- What the L and C wide views show, and what blocks them
- Whether (230, −290) can be stood on
- Where shoppers can stand in Central's aisles
- Frame time, commit time and real save size
