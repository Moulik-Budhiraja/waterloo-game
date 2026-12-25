**Checker:** passed ("Spec ready: 6 milestones"). **Word count:** 9,992.

I edited only `design\specs\pickpocket-and-snatch.md`. Everything was traced in code; nothing was run in the game. Proof files are under `src\`.

**Serious**
- The pace cap was erased every physics step, and a cap of 0 gave NaN: `recovery.ts`, `physics.ts`.
- The offer could lose to talk or be cancelled by a crowd refresh: `things\interaction-arbitration\index.ts`, `main.ts`.
- Click, menu and jump cancels are refused during a pickup: `things\player-activity-state\index.ts`.
- A snatched satchel was lost or invisible after reload: `things\inventory-and-ownership\live.ts`.
- Perception cannot represent this theft and never returns the victim, so a `theft` kind is specified: `things\perception\actions.ts`.
- Indoor pursuit does not exist: `encounters.ts`.
- Observation fields were wrong: `things\resident-model\index.ts`.
- Checks 6, 9, 10, 11, 13, 18 and 20 could not pass as written (timing, witness angles, grip side, seated pockets, pursuit limits) and were rewritten.

**Medium**
- Residents with a route or seat skip contact separation: `encounters.ts`.
- The existing following rule already lowers trust: `connections.ts`.
- `noticed` includes hearing: `things\perception\actions.ts`.
- Hidden residents are still perceived: `things\perception\population.ts`.
- The satchel is always drawn in the left hand: `satchels.ts`.
- Incidents write a receipt even without witnesses, and use numeric IDs: `city-state.ts`.
- Residents can already hold food the player gave them: `things\food-and-drink-items\journal.ts`.
- Also corrected: the harness clock, the `game-clock` dependency, shared startup failure, and new test controls (`fill`, `partition`, `chase`).

**Low**
- Layer token and kind: `things\character-animation\layers.ts`.
- The escape window is 0.097 s, not 0.11 s.
- Test and script lists were corrected.
- `noise-and-visibility-profile` has a spec but no code.
- Performance limits are now labelled as chosen, with a baseline to measure first.

**NEEDS A RUNNING GAME**
- Arm reach, clipping and the satchel's hand-over to the left hand
- Whether cues can be seen and heard in the player view
- How following feels with the pace cap, and whether check 6 stays below the feel limit
- Indoor light values, and so whether indoor witnesses can identify the thief
- Where residents 100064 and 100063 stand in the Arts Quad
- Whether the Uptown Waterloo platform and King Street, Kitchener load with residents
- Whether a room with a glass partition and door exists
- Baseline frame time and this feature's cost

Separately, the reference intervals still need counting from video footage.
