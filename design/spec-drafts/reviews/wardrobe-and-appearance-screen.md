**Checker:** passed ("Spec ready: 6 milestones"). **Words:** 9,994. All 17 checks and 6 milestones remain. Checks were only traced in code, never run. The first four dependencies have no code yet.

**Serious**
- Pose B was out of the chair's reach, so I moved the start (`src/actions.ts`).
- The second backpack is refused because slot `back` is occupied (`inventory-and-ownership/city.ts`).
- `quote` + `settleSale` moves no money; now `economy.settle` (`economy/thing.ts`).
- A page opened while sitting is refused (`player-activity-state/index.ts`).
- The hidden body reappears every frame (`src/connections.ts`).
- Witness accounts never name the player, so recognition now uses its own notes (`perception/actions.ts`).
- Passers-by could be the first witness, and the light fixture didn't affect gameplay (`perception/population.ts`, `scene.ts`).
- A missing service stops every feature, so there is no fallback (`feature-modules/index.ts`).
- The harness times were invalid (`capture-harness/schema.mjs`).
- The free purple change was unreachable before Milestone 3 (`src/eng-hoodie.ts`).

**Medium**
- E turns the player first and hides the prompt for 1.5 s (`src/life.ts`).
- Escape cannot wait, a pending promise blocks buttons, and `present` rebuilds the preview (`ui-framework/panels.ts`).
- Each look role occurs once with one value, and probing by ID rebuilds the population (`perception/senses.ts`, `actions.ts`).
- Q, drags, reloads and timing can't run in harness cases (`schema.mjs`, `run.mjs`).
- The bag limit is 10,000 g (`inventory-and-ownership/graph.ts`).
- City Style has no waiting seat (`src/city-icon-service.ts`).
- A hit closes only the phone (`damage-model/thing.ts`).
- Refunds are separate linked entries (`economy/ledger.ts`).
- `wardrobeQA` was already taken (`wardrobe-generator.md`).
- Phone history needs a localized message (`src/city-state.ts`).

**Low**
- Kitchener City Hall is outside the playable map (`insideWorld`).
- The "existing turn-in-place step" doesn't exist (no match in `src`).
- Corrected panel CSS (`src/main.css`), perception test paths (`tools/things/perception/`) and fixed-camera angles.
- Costs and save sizes are now labelled as unmeasured or estimates.

**NEEDS A RUNNING GAME**
- Light at the rail and all ten barber chairs, which decides whether witnesses can see clothes there.
- Outdoor light at the Arts Quad (computed as 1).
- Framing, panel and caption overlap, and wall clipping.
- Whether the copy's colours match the real body.
- Feel of all "chosen" speeds, delays, distances and thresholds.
- Baseline frame time, draw calls and triangles at the rail and City Style.
- Preview memory, save sizes and resource leaks.
