`node tools/world/spec.mjs` **passed** ("Spec ready: 3 milestones"). The spec is **9,998 words**, down to size only after I shortened some descriptive text. All 13 checks remain. I traced everything in code and map data only.

**Serious**
- `breached` clears only the walker. The solver ignores it, so masks through `replaceWorld` were added (`physics-and-ragdoll/world.ts`, `service.ts`).
- Streamed pages create new barriers and trees, so flags and hidden trees are reapplied (`world-streaming/local.ts`).
- Broken panes were saved twice. The damage model now owns them, and the fixture uses a private one (`damage-model/model.ts`).
- The harness has no timed operations, and the draft omitted required case fields (`capture-harness/browser.mjs`, `schema.mjs`).
- `fixture: true` doors build a brick bay, and `false` writes the real save. The spec now asks for `bay: false` (`exterior-door-family`).
- Check 9: terrain hides the house from four of the six points at 160 and 250 m, so those cameras are raised (`ground.bin`).

**Medium**
- The door needs 1.3104 m, not 1.30 m; the layout was recomputed (`exterior-door-family/fit.ts`).
- Garage floor is 4.88 m, not 4.82 m (`ground.bin`).
- Check 2 needed a camera that moves sideways, which the harness lacks. It now uses a second camera, and S moved back to fit the glass (`schema.mjs`).
- Trunk colliders do not come from `src/trees.ts` (`src/physics.ts`, `local.ts`).
- The aerial skip must keep its seeded random draws (`src/aerial.ts`).
- The adopted set must be shared across `Architecture` instances (`browser.mjs`).
- Check 12 now has its own page and a distance that unloads the house (`world-streaming/index.ts`).

**Low**
- Slider request size and the existing `glazed` field (`exterior-door-family`).
- `limit` units and `proof` (`level-of-detail/policy.ts`).
- Duplicate finish IDs throw (`material-library`).
- Breakable panes need `breakaway` (`asset-pipeline`).
- More readers of the old building listed; test paths corrected (`tests/`).

**Not rechecked:** permit counts, aerial readings, web sources and the `building-classification` date claim.

**NEEDS A RUNNING GAME**
- Whether the views look right: P with the player's body, the S to S2 stair shift, and the raised distant views.
- Level limits and the 2 of 255 pixel match.
- Frame time, the 1.0 and 2.0 ms limits, and draw and triangle totals.
- Night readability of treads and soffit lights.
- Whether 303 Algonquin's page unloads and returns; streamed page data is absent here.
- A clear standing point beyond x = 288 for check 12.
