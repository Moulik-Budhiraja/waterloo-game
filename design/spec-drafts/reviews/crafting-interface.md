The checker passed ("Spec ready: 4 milestones"). The spec is 9,892 words. Everything was traced in code only; no check was run. I edited only `design\specs\crafting-interface.md`. Paths below are under `src\things\` unless shown.

**Serious**
- Checks used stepping that never runs feature updates: `src\main.ts`, `tools\things\crafting-system\probe.mjs`
- Refusal reasons were misread, start refusals were missing, and the missed-contact check could not pass: `crafting-system\index.ts`
- Sightings matched the wrong field for made items: `crafting-system\index.ts`
- `inventory.at` cannot list a room: `inventory-and-ownership\index.ts`
- The sight test would have been blocked by glass: `interaction-arbitration\geometry.ts`
- Closing must clear the activity focus, and most falls must be polled: `player-activity-state\index.ts`, `damage-model\thing.ts`
- Hand targets could stop the motion: `character-animation\layers.ts`
- Physics does not turn a standing player: `src\physics.ts`
- A duplicate registration error could stop startup: `feature-modules\index.ts`

**Medium**
- Panel edges are 938/548 px, not 944/554, so the small-screen arithmetic was redone: `src\main.css`
- Toggles, list height, refresh and digit keys were wrong: `ui-framework\panels.ts`
- Row pictures would be erased by localized text: `localized-text-system\presentation.ts`
- Features get no renderer: `material-library\bridge.ts`
- The tone curve exists only as shader text: `exposure-and-tonemapping\shaders.ts`
- Station removal sends no event: `crafting-system\index.ts`
- Check 4's `seed` would have replaced the station: `probe.mjs`

**Low**
- `panel-check.mjs` cannot run alone: `tools\things\ui-framework\check.mjs`
- `near` returns a whole 12 m cell, and practice needs the route's discipline: `crafting-system\index.ts`
- Unmeasured budgets are now labelled as chosen. The 389 calls and 2,694,867 triangles are credited to `design\specs\crafting-system.md`

**NEEDS A RUNNING GAME**
- How much of the character shows beside the panel at 960 × 540 and 800 px
- Whether `physics.viewCast` passes real shop glass
- Whether text fits at 480 × 320, including in French
- Whether the work point at B is in view for sightings
- Hand reach, tool clearance and motion appearance
- Preview time, memory and draw cost, plus a new scene baseline
- Opening and refresh time with 120 products
