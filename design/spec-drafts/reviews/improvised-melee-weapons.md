The checker passed ("Spec ready: 7 milestones"). `design\specs\improvised-melee-weapons.md` is 9,972 words, with all 24 checks kept. Everything was traced in code; nothing was run.

**Serious**
- Clicks do nothing for held weapons, so the item needs its own click provider: `src/main.ts`
- Swings need a registered Activity owner and free movement: `src/things/player-activity-state/index.ts`
- Grips owns the arms, so swings go through `grips.targets`: `src/things/held-props-and-grips/`
- Drops fall straight down with no physics body, so clash flight is new work: `flight.ts` (same folder)
- Existing pickup takes only the phone, food orders and pack: `loose.ts`
- Taking someone's weapon needs its provider and records a theft: `src/things/inventory-and-ownership/rights.ts`
- Two hits cannot land in one update, and residents fight back only after blows under 30 points: `src/connections.ts`, `src/encounters.ts`
- Incidents have no `weapon` field: `src/city-state.ts`
- `threaten` and `strikeObject` do not exist: `src/things/perception/actions.ts`
- The Icefield check faced the wrong stand, and its stick slots are not built: `src/rink.ts`

**Medium**
- The closed umbrella is a 300 mm one-hand object; its numbers were recomputed: `design/specs/held-item-use.md`
- Contact order was wrong, and T ignores held weapons: `src/connections.ts`
- Falls pass no push: `src/things/physics-and-ragdoll/falls.ts`
- Sweeps include posed people, and their cost is unmeasured: `space.ts` (same folder)
- There is no composite or paper damage profile: `src/things/damage-model/`
- Long items are refused, and loose units are not redrawn after reload: `src/things/inventory-and-ownership/`
- The harness cannot press Q, and starts from `pose`: `tools/things/capture-harness/schema.mjs`
- `meleeQA` does not exist, so each milestone now lists the controls it delivers.

**Low**
- Smallest item: 25 points, not 31 (recomputed from the spec's formula).
- About 14 kg is the real maximum load; 20 kg is only a formula bound: `src/things/inventory-and-ownership/`
- Short stick: 34 points, 1.92 m reach (recomputed).
- Two tables became text blocks, and one reference (Russell, bat swing weight) and some prose were cut for length.

**NEEDS A RUNNING GAME**
- Sweep cost and frame limits
- Whether the arms reach every swing pose, and whether swings and regrips read clearly
- Whether contact times match the drawn poses
- Whether the run-up at L is clear
- The Icefield view, and whether boards hide the slots, once columbia-icefield is built
- A Kitchener place that loads
- How a clashed weapon flies and rolls
