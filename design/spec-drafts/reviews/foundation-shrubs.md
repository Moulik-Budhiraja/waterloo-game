The checker passes: `Spec ready: 5 milestones`. The spec has **9,986 words**, not counting table pipes and stand-alone symbols; plain `wc -w` gives 10,883, over 10,000. All 16 checks and 5 milestones remain. Everything was traced in code and nothing was run.

**Serious**
- One setup or provider failure stops everything, so the item now catches its own errors: `src/things/feature-modules/index.ts`, `src/things/world-streaming/index.ts`.
- Single-feature restart doesn't exist; checks restart the whole host: `src/main.ts`.
- Test controls, adapter and readiness signal didn't exist; milestones now deliver them: `src/things/capture-harness/thing.ts`.
- Houses vanish beyond 485 m, so shrubs do too. The triangle limit falls from 650,000 to 550,000: `src/buildings.ts`, `src/layout.ts`.
- Budgets exceed a new item's share, so a residential baseline comes first: `design/specs/performance-budget.md`.
- The 2048 atlas broke the 1,024 limit: `src/things/asset-pipeline/index.ts`.
- Wind registration is permanent: `src/things/wind-field/foliage.ts`.
- Collision circles couldn't be removed; milestone 1 exports `walls()`: `src/things/world-streaming/local.ts`.
- `slots` belongs to the query handle: `design/specs/vegetation-placement-rules.md`.

**Medium**
- One-tick captures are invalid: `tools/things/capture-harness/schema.mjs`.
- Ordinary walkers don't avoid new circles: `src/paths.ts`, `src/crowd.ts`.
- Plant C's sway limit is 0.120 m, not 0.102: `foliage.ts`.
- Mixed detail batches revert to finest: `src/things/level-of-detail/index.ts`.
- The 1,474 "homes" include sheds, garages and schools: `public/assets/campus.json`, building-classification data.
- Phenology keys gain an owner prefix: `src/things/seasonal-phenology/profiles.ts`.
- There is no event bus (`src/main.ts`) or reduced-motion wind setting (`src/things/wind-field`).
- Check 16's yaw was wrong: `campus.json`.

**Low**
- The nearest shrub prop is 110.3 m from a home, not 117.4: `campus.json`.
- `driveway` and `approach` are street types: `campus.json`.
- `groundReady` exists and can reject: `ground-surfaces` code.
- The `quad` case has no `fixtures`: `design/specs/capture-harness.md`.

**NEEDS A RUNNING GAME**
- Whether views and poses look right and are unobstructed.
- The residential performance baseline on both devices.
- The cost of thousands of detail parts.
- Whether reduced models pass the 1/255 rule, and at what sizes.
- Whether 128-pixel atlas cells look sharp up close.
- The delay between a house and its shrubs appearing near 440 m.
- How the player slides around plant C in check 3.

Spec: `design\specs\foundation-shrubs.md`
