The checker passed ("Spec ready: 8 milestones"). `design\specs\vending-and-self-checkout-screens.md` is 9,988 words. To fit, I trimmed prose and removed table padding. Nothing was run in the game. Paths below are under the project folder.

**Serious**
- Only an account's owner can debit it, so credit is now a player-owned escrow: `src\things\economy\thing.ts`
- One fall would have been charged twice: `src\things\damage-model\impacts.ts`
- `knockDown` takes a rig binding, not an ID: `src\things\physics-and-ragdoll\falls.ts`
- Features cannot be optional, and one setup error stops the map: `src\things\feature-modules\index.ts`
- T&T lanes 2, 5 and 8 have no cashier or buying point: `src\shops-market.ts`
- No walking on-duty staff exist; milestone 5 builds them: `src\crowd.ts`
- Only one food unit can be held, and `order` always charges: `src\things\food-and-drink-items\journal.ts`
- A harness time ending in Z fails: `src\things\capture-harness\`

**Medium**
- Rear landings also count, so check 17's third landing is 0.769 rad/s: Node arithmetic
- Standing up takes up to 3.15 s, and nothing drags a fallen body clear: `falls.ts`
- The foyer gap is 0.077 m, and a wall sign blocks the tilt: `src\eng-physics-study.ts`
- Coutts machines already overlap: `src\coutts.ts`
- Hand positions were out of reach: `design\specs\reach-and-press.md`
- Perception limits (walls, light, one scene) were missing: `src\things\perception\senses.ts`
- The checkout spec has no weighing call: `design\specs\checkout-counters-and-tills.md`
- The player must run to escape: `src\things\player-controller\drive.ts`
- Checks 17 and 26 needed deeper test rooms than 12 m: the draft's own dimensions

**Low**
- Sizes go by place, not kind: `src\furniture.ts`
- Two room files were missing, making 33: `src\west-v1-commons.ts`, `src\west-watson.ts`
- Tests find buying points by label, not count: `tests\health.test.mjs`
- Budgets are now labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Whether the foyer and lane 5 cameras show the machines and kiosk
- Heave feel and timing against footage
- Hand contact and pose on the front frame
- Sign clearance after raising
- Perception light at the machines
- Frame time, draw calls and triangles
- The 195-machine count, which needs the room build I could not repeat
