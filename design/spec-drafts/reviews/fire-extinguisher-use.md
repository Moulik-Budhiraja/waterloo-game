The checker passed (7 milestones). All 27 acceptance checks remain. The spec has 9,994 words, not counting table bars and lone symbols. The checker's raw count is 10,882; its limit is 12,000. I traced everything in code and ran nothing in the game.

File: `design\specs\fire-extinguisher-use.md`

**Serious**
- Test setup skipped every feature: `src/main.ts`, `tools/things/capture-harness/schema.mjs`
- The cloud never fully hid motion, and check 9's observer was beyond face range: `src/things/perception/senses.ts`, `scene.ts`
- Spraying and hung units would fill the permanent journal: `src/things/inventory-and-ownership/graph.ts`
- A swing knocks residents down, and a second can kill. It now uses the assault path: `src/things/damage-model`, `src/connections.ts`
- The fight rule is private: `src/encounters.ts`
- `held-item-use`, `office-chair-riding` and `personality-traits` are unbuilt: `src/things`
- The placement tool does no snapping or travel tests: `tools/things/placement-data/cli.mjs`
- The bus partition is too low and its collision covers the bracket: `src/bus-interior.ts`
- Terminal buses never move: `src/terminal-plan.ts`
- E5 level 6 has no opening door: `src/things/door-handling/providers.ts`
- One setup error stops every feature and the map: `src/things/feature-modules/index.ts`

**Medium**
- Only selected residents can act, and only guidance moves them: `src/crowd.ts`
- Reports reach neither police nor gossip: `src/connections.ts`, `src/things/reputation-and-gossip/news.ts`
- Wrong observation fields: `src/things/resident-model/index.ts`
- The hiss needs an explicit range: `src/things/perception`
- Bad saves are refused whole, and reload returns to the first place: `src/things/feature-modules/storage.ts`, `src/main.ts`
- Checks 19 to 21 had bad positions: `senses.ts`
- Wrong break counts: `src/things/damage-model`
- The deck check landed on the wrong level: `src/main.ts`

**Low**
- Rows round to 0.01 m: `tools/things/placement-data/cli.mjs`
- The parking deck was counted twice among the garages: map data
- `art-reference-set` is unbuilt: `src/things`
- The cloud grid needed aligning to E5's angled corridor: room data
- Cloud cost limits are now labelled chosen, not timed: no measurement exists

**NEEDS A RUNNING GAME**
- Light in the E5 corridor, which sets face range in checks 9 and 21
- Hiding times in the real corridor against the box model
- Cost of cloud edge tests, grid updates and sprites
- Size and write time of saved residue
- Whether the bus bracket is visible and reachable after its collision block is shortened
- Whether guided residents walk out of the cloud properly indoors
- How the cloud, coat and swing look and feel
