The checker passed ("Spec ready: 4 milestones") at 9,986 words. I traced the draft in code only and ran no acceptance check. All 12 checks and 4 milestones remain.

Edited file: `design\specs\house-victory-wartime.md`. Proof paths below are under the project folder.

**Serious**
- `breached` alone leaves the old walls solid to thrown objects and light, and streaming rebuilds them: `src/physics.ts`, `src/things/physics-and-ragdoll/world.ts`, `src/things/world-streaming/local.ts`.
- The porch planner rejects a deck in the notch: `design/specs/porches-steps-and-stoops.md`.
- Check 4's dry strip could not pass: `src/things/environment-state/geometry.ts`. The house must also join the building group: `src/main.ts`, `src/shelter.ts`.
- Check 11's 60 m flight is impossible: `src/aerial.ts`.
- Check 6 reloaded a fixture from the normal save. It now uses a scratch store.
- Check 10 called unbuilt variety and lodging services: `src/things`.

**Medium**
- Check 3 needed doors before Milestone 2 and gave the solver's sweep a speed: `src/things/physics-and-ragdoll/service.ts`.
- Awning hits now use the `impact` event; support loss needs a new shell call.
- Seven buildings block check 7's views, and two more trees may block the lot views: map data.
- Detail levels need separate batch keys: `design/specs/level-of-detail.md`.
- Cost now warns that the busiest measured phone scenes lack room: `design/specs/performance-budget.md`.
- Door revisions, damage part fields and heritage loading failures: their services in `src/things`.

**Low**
- Distant houses 173 to 174; triangles 143,700 and 1,267,100.
- Steep side gables 17 to 20.
- Pair floor 5.31.
- Three-part window request defined.
- Missing services named; harness `prepare` and `observe` rules added: `src/things/capture-harness/thing.ts`.

**Not independently confirmed**
- St. Mary's outline areas and size medians; I did not find the outline geometry.
- E, slope and headroom for the four candidates other than 219963674 and 219957245.

**NEEDS A RUNNING GAME**
- Whether trees cover the player and wide views, including the one at Hazel.
- Finished ground heights at both lots; I used raw terrain only.
- Whether the notch, trellis and lit room read clearly by day, at night and in rain.
- Whether detail levels match within 2 of 255.
- Awning detachment and momentum in the solver.
- St. Mary's draw calls, triangles, shadow cost and frame times, once its pages load.
