The checker passed (`Spec ready: 5 milestones`). The spec is 9,284 words, and all 19 checks remain. Nothing was run in the game. I edited only `design\specs\emmanuel-united-church.md`; proof files below are relative to the project folder.

**Serious**
- The hidden old block returns whenever its map page reloads: `src/things/world-streaming/local.ts`
- A rejected setup stops every feature and the map: `src/things/feature-modules/index.ts`
- The register opens the church 09:00–11:00 every Sunday, August included: `tools/things/landmark-register/city.mjs`. Its entrance is at the wrong corner: compiled record in `public/assets/things/landmark-register/`
- House door stock would stay unlocked after an exit. The spec now uses scheduled `service` stock: `src/things/exterior-door-family/operator.ts`, `mechanism.ts`
- The lawn height was 0.52 m too low: `public/assets/ground.bin`
- An existing path crosses all three ramp lanes: `public/assets/campus.json`
- Check 9 stood inside a pew (the spec's own seat plan).

**Medium**
- Check 2 stood on the road with trees blocking the view: `public/assets/campus.json`
- The lift moves riders in one step, so it cannot stop between levels: `src/interiors.ts`
- The performance tool runs only fixed cases: `tools/things/performance-budget/cases.mjs`
- No shared seat claims exist: `src/life.ts`
- Check 14 expected pews to be visible from the street, but the sill is above eye level (computed from the spec's heights).
- The harness cannot control wind, traffic or residents, so Milestone 1 now adds an adapter: `tools/things/capture-harness/schema.mjs`

**Low**
- `when` accepts whole minutes only: `tools/things/capture-harness/schema.mjs`
- The map outline needs finer sampling at the new edge: `src/hud.ts`
- The walking body radius is 0.30 m: `src/physics.ts`
- Several `insideWorld` users were missing from the list: `src/`, `tests/`

**NEEDS A RUNNING GAME**
- How much tree crowns cover the views in checks 1, 2, 5 and 6.
- Whether the follow camera works under the balcony (check 9) and in Fellowship Hall (check 16).
- Frame time, draws, memory growth and the 4 ms preparation limit.
- Where detail levels change, and whether they match pixel for pixel.
- How the steps, ramp and doors feel to walk through.
- Evening light and the view of the pews through the glass.

Which way the platform faces is still an inference. It needs a floor plan or photograph, not a running game.
