The checker passed ("Spec ready: 5 milestones"). `design\specs\rain-on-glass.md` is 9,989 words, with all 5 milestones and 18 checks kept. Everything below was traced in code only; nothing was run in the game.

Proof paths are under `src\`.

**Serious**
- Exposure sampling missed the shelter roof and wetted the dry face: `streets.ts`
- `SurfaceStage` undoes outside shader wrapping: `things\surface-weather-layer\shader.ts`
- Scene copy named the wrong target and had no insertion point: `things\exposure-and-tonemapping\gpu.ts`, `lens.ts`
- Fetching optional or unbuilt owners stops startup: `things\feature-modules\index.ts`
- `walk.go` poses are feet, not eyes, and harness cameras are fixed at 56°: `camera.ts`, `main.ts`, `things\capture-harness\browser.mjs`
- Buildings have no recorded year, so glazing now uses era: `things\building-classification\index.ts`

**Medium**
- "Environment history" does not exist; replay uses `effectiveAt`: `things\weather-system\index.ts`
- `paneFlux` is about ten times too small to use as supply: `..\design\specs\rain-rendering.md`
- Four named owners are specs without code; Now Tea's glass comes from `shops-arcade.ts`
- Car glass capacity and wiper triangle limit (4,992, now 14,978): `motors.ts`
- Resident sight and fog layer: `things\perception\senses.ts`, `cabins.ts`
- No ignition state or bus rider counts: `motors.ts`, `buses.ts`, `crowd.ts`
- No room temperature owner: `things\temperature-and-comfort\air.ts`
- `replacePins` needs an owner: `things\environment-state\service.ts`
- Check 17 needs a plain `?qa` page because the harness replaces timers: `things\capture-harness\browser.mjs`
- Check 6 asked for an impossible view; check 5 used undefined view names. Both were found by reading the draft.

**Low**
- Summer fog limit is 118.7%, not 133.7% (recalculated)
- Three shelter benches, not two: `streets.ts`
- "Coach" is the route 13 bus: `buses.ts`; layover count: `terminal-plan.ts`
- Added missing glass owners, fixture positions, the `mixed` rain rule and the fog hook for writing

**NEEDS A RUNNING GAME**
- Whether the shelter, bus and kitchen views are framed clearly
- Whether the scene copy works from the multisampled target on Ralph
- Frame time, draw calls and memory against the limits
- Whether drops, runners and fog look right, and whether the 6-of-255 detail limit holds

**Not checked:** the sedan's windshield slope and how its glass splits into panes. I did not read the GLB; that needs a model inspection, not the game.

An untracked `refs-sports\` folder is in the repo. I did not create it and left it alone.
