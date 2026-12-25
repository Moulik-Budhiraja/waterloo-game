**Checker passed** ("Spec ready: 6 milestones"). **Word count: 9,987** by `wc -w`. All 25 checks remain. Nothing was run in the game. The only file edited is `design\specs\sport-horseshoes-lawn-bowling.md`; the paths below are under `src\`.

**Serious**
- One feature's setup error stops every feature and the map: `things\feature-modules\index.ts`
- Sand and timber have no colliders, and the stake's collider nearly fills the shoe opening: `west-lawn-yard.ts`
- Bowls got default rolling resistance, and calling `forceAt` prevents sleep: `things\physics-and-ragdoll\solver.ts`, `service.ts`
- Guided residents can only walk, and only `crowd.selected` can be talked to: `crowd.ts`
- Lines without a recorded take are refused: `things\voice-pipeline\index.ts`
- Gossip cannot carry scores or thefts: `things\reputation-and-gossip\index.ts`
- Theft needs `revoke`, then `take`: `things\inventory-and-ownership\rights.ts`
- No aim lens or look scaling exists: `camera.ts`

**Medium**
- The harness freezes time and stops on failed assets, so checks 11, 13, 24 and 25 were rewritten: `things\capture-harness\browser.mjs`
- Clear weather is 19 °C with wind, so the checks force conditions: `weather.ts`
- `outgoing` impact speeds include spin, so check 18 reads centre velocities: `things\physics-and-ragdoll\solver.ts`
- The calendar cannot accept new programmes: `things\events-calendar\index.ts`
- Residents keep only 32 ordinary memories, so visit counts moved to this item's save: `things\resident-model\index.ts`
- The test rink needs registered bodies and a support ledge: `physics.ts`
- The old pitching pose passed 1.1 m from a tree: `..\public\assets\campus.json`

**Low**
- Stake height, radius, lean and board figures: `west-lawn-yard.ts`
- Throw table, impact energy, bowl-on-jack speeds and September sunset, recomputed by arithmetic
- Unbuilt services labelled: no code under `things\`
- Performance limits labelled as chosen, with a baseline to measure first

**NEEDS A RUNNING GAME**
- Whether the pitching, evening and wide views are clear of trees and the player's body
- Real ringer rates at skills 0, 50 and 100
- Bowl bend, jack contact and stopping times in the solver
- Whether the 120 m test rink holds the player and residents
- How the 40 and 20 degree views feel
- Frame time and draw calls, today and with the evening
- Shoe and bowl delivery timings, which need footage
