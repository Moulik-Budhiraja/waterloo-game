The checker passed ("Spec ready: 5 milestones"). The spec is 9,975 words and keeps all 15 checks and 5 milestones. I traced it in code and data only; nothing was run in the game.

File: `design\specs\mid-rise-office-buildings.md`

**Serious**
- Tenant records (RBC, BMO) would have given whole offices to landmarks: landmark-register data.
- Inferred data (2 storeys, 1961–1980) would have given away OpenText Building 2. The spec now uses the registry's 5 storeys: building-classification and campus-building-registry data.
- The capture adapter methods did not fit the harness: `capture-harness/thing.ts`. Reload, failure and moving-camera checks now use the item's own script.
- Building glass blocks sight today: `perception/scene.ts`. The seated-guard check now uses geometric rays.
- Walkable floors need a `Room`, and the draft had no fallback: `src/interiors.ts`.
- Adoption hooks missed group rebuilds, other readers of `live`, per-area barriers and the old locked door: `src/buildings.ts`, `world-streaming/local.ts`, `src/city-entries.ts`.
- Saved damage on the old walls was denied, and rebinding is skipped at a swap: `damage-model/world.ts`.

**Medium**
- View B had two trees in its sightline, so I moved it: `campus.json`.
- The detail check's camera path never came close enough to change detail. The new path is 96.0 m with 10 pairs.
- The Kitchener empty scene does not exist. Milestone 2 now delivers it.
- `cracked` and `missing` are not damage-model states: `damage-model/model.ts`.
- `paired` cannot measure the private Kitchener view: `performance-budget/pairs.mjs`.
- The detail `full` flag affects every owner: `level-of-detail/index.ts`.
- The roof fallback called private functions: `src/city-skin.ts`.
- Feature errors now have to be caught: `feature-modules/index.ts`.

**Low**
- `officeHeadroom` was credited to the wrong file: `src/west-office-plan.ts`.
- Three four-level offices were missing: `campus.json`.
- `phys.height` is a function: `src/physics.ts`.
- Yaws added for views G, H and I.

**NEEDS A RUNNING GAME**
- Whether views A to C look clear, including unmapped objects and the chase camera.
- Whether the building swap shows no double or empty frame.
- Whether reduced detail matches full detail within 1 of 255.
- Actual time, draw, triangle and memory costs.
- Stair and door movement with the real player body.
- Appearance in rain, snow and at night.
