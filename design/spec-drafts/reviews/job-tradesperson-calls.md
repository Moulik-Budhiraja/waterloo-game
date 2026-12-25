I corrected `design\specs\job-tradesperson-calls.md` in place. **The checker passes** ("Spec ready: 5 milestones") at **9,986 words**. I traced everything in code only and ran none of it in the game. To stay under 10,000 words I shortened prose; all 19 checks and 5 milestones remain.

**Serious**
- Tool presses need a matching `hands` fact, a spaceless offer, a `policy`, and the item's own update after contact (`interaction-arbitration`, `player-activity-state`).
- `#primary` has no drag handler (`src/input.ts`).
- Customers can't be spoken to without a new guest list, and aliases aren't saved (`src/crowd.ts`, `src/connections.ts`, `resident-model/index.ts`).
- The player can't move a customer's heater: `hold` is refused and `take` is theft, so its provider must commit the move (`inventory-and-ownership/rights.ts`).
- Sound parts and dripping taps can't use damage repairs. Repair fields, revisions and retries were missing (`damage-model`).
- `HomeFaults` lacked calls for wires, covers, removal, cleaning and the thermostat, and rules for unknown kinds and failing listeners.
- An error in `setup` stops every feature, so fallbacks changed (`feature-modules/index.ts`).

**Medium**
- Most leak valves are already shut on arrival (`plumbing-fixtures.md`).
- Dark rooms limit sight to motion within 4 m. Gossip can't carry repairs (`perception`).
- Shocks also close panels and can drop the tool (`damage-model/thing.ts`, `held-props-and-grips/impact.ts`).
- The phone can't make calls, so an "Office" row was added (`phone-network-and-numbers`).
- Checks now follow harness pose, date, tick and mouse limits (`capture-harness/schema.mjs`). `tradesQA` gains `valve`, `outdoor` and `age`.
- Daily mean temperature is now defined (`temperature-and-comfort/curve.ts`).

**Low**
- Circuit lights use `gate:'owner'` (`home-lighting-fixtures.md`).
- Grip modes are a closed list (`profiles.ts`).
- Kit specialists arrive in its milestone 3 (`work-task-kit.md`).
- Existing paid jobs are named (`src/shifts.ts`, `src/repairs.ts`).
- Performance limits are marked as not measured.

**NEEDS A RUNNING GAME**
- Whether all poses and cameras have clear views and standing room, including the chosen furnace and panel positions.
- Whether small nuts, screws and wires can be aimed at within 3 px, or 14 px by finger.
- Whether a shock drops each new tool, and whether it can be picked up again.
- Whether the wrench, auger and rod movements feel right.
- Whether hands, tools and cable avoid passing through objects.
- Frame time, draw calls and reduced-detail differences.
