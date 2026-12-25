The checker passed ("Spec ready: 4 milestones"). The spec is 9,990 words, and all 12 checks and 4 milestones are kept. I only traced code and data; nothing was run in the game.

File: `design\specs\tree-eastern-redbud.md`

**Serious**
- **Manifests:** one manifest cannot hold both habits, because variants share parts and bounds. There are now four models. (`src/things/asset-pipeline/index.ts`)
- **Setup case:** the `quad` case kept its key inputs, so the player would walk away. Inputs, ticks, stills and level are now replaced. (`design/specs/capture-harness.md`, `tools/world/findings/spec-tree-framework/baseline.mjs`)
- **QA calls:** harness cases cannot call `walk.redbudQA`. Milestone 1 now delivers `check.mjs`. (`tools/things/capture-harness/schema.mjs`)
- **Waiting:** checks waited for a publication that a pinned clock never sends. QA calls now return promises. (`src/things/seasonal-phenology/`)

**Medium**
- **Seasonal changes:** the draft never called `setSeason`. (`design/specs/tree-framework.md`)
- **Clock:** `instant` is epoch milliseconds, not a date string. (`src/things/game-clock/thing.ts`)
- **Adapter order:** redbud's `prepare` runs before the framework's, so forms are now applied in `ready`. (`src/things/capture-harness/thing.ts`)
- **Forced failures:** these must happen before any request, because a failed request ends the take. (`tools/things/capture-harness/run.mjs`)
- **Restarts:** fixtures are prepared again, and the aborted promise is caught. (`src/things/feature-modules/index.ts`)
- **Texture loading:** maps now use an abortable `fetch`, because Three.js loaders ignore the signal. (from API knowledge, not a project file)
- **Collision checks:** checks 3 and 6 now use exact `walk.phys.blocked` queries. (`src/physics.ts`)

**Low**
- Eleven of the 22 mapped trees are 3.65 m, not "most". (`public/assets/campus.json`)
- Four mapped trees would otherwise be `multi`, which explains the count of 139. (`campus.json`, live Waterloo tree service)
- Two Kitchener location names were incomplete. (live Kitchener tree service)
- The framework also grows a partial next spray. (`tree-framework.md`)
- Conifer row 8944 stands about 3 m from the Grove lens. (`campus.json`, `src/camera.ts`)
- `observe` returns null before `prepare`.

**NEEDS A RUNNING GAME**
- Whether conifer 8944 hides the Grove player view.
- Whether Trunk, Crown and Grove Wide frame the trees clearly.
- How the bark, flowers, pods and zigzag twigs look.
- Whether reduced levels match full detail, and whether the flight uses L1 and L2.
- Frame times, draw counts and mesh buffer size.
