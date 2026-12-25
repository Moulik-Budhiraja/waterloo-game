The checker passed: `Spec ready: 7 milestones`. The draft is 8,399 words. I only traced it in code and data; no check was run.

Draft: `design\specs\temple-shalom-westminster-united.md`. Proof paths are under `src\things\` unless shown.

**Serious**
- A second `attach` replaces the first, and offices need their own route: `landmark-register/operations.ts`
- An added `main` entrance without a map node would fail at load: `landmark-register/index.ts`
- Hours must lock doors through `schedule`; `authorize` does not decide entry: `exterior-door-family/operator.ts`, `mechanism.ts`
- The harness clock is pinned, and one case lasts at most 60 minutes. Checks 6 and 10 are rewritten: `game-clock/live.ts`, `tools/things/capture-harness/schema.mjs`
- One setup error stops every feature and the map: `feature-modules/index.ts`
- The draft assumed a canopy support result that does not exist: `damage-model/model.ts`. Trespass and power services were not found either.

**Medium**
- Hours have no yearly rule; summer closures are now 89 dated exceptions: `landmark-register/operations.ts`
- The door `mask()` cannot serve as this stage: `exterior-door-family/qa.ts`
- A 3.20 m vehicle clears the canopy's outer side (spec arithmetic).
- The shared-opening camera was inside the header (spec arithmetic).
- Each exported file copies its textures: `asset-pipeline/index.ts`
- Snow reaches at most 0.05 m, not 0.10 m: `environment-state/index.ts`
- The review crowd cannot talk or gossip: `src/crowd.ts`
- Register zones split this building wrongly: `landmark-register/city.mjs`
- `Court.present` can return before reaching openings: `court.ts`

**Low**
- Finishes change values only, not shape: `material-library`
- The walker's radius is 0.30 m, not 0.29 m: `src/physics.ts`
- Cameras need angles, not look-at points: `tools/things/capture-harness/schema.mjs`
- Door stock sizes corrected: `exterior-door-family/fit.ts`

**NEEDS A RUNNING GAME**
- Stage height S, and whether the site looks clear
- Door reach from the test pose
- Whether the service door can look white
- Interior light on the stage
- Shelter and snow under the canopy
- Whether `Court.present` handles this building's openings
- Actual triangles, draws, texture memory and the 4 ms preparation limit
- Frame cost of 60 review bodies
- Photograph comparisons and visible detail switches
