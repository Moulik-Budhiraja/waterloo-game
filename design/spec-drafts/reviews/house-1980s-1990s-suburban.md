The checker passes: "Spec ready: 5 milestones". The spec is 9,988 words by `wc -w`. All 21 checks and 5 milestones remain. To make room I trimmed prose, removed the Snout house reference and turned the garage-slope table into two sentences.

I edited only `design\specs\house-1980s-1990s-suburban.md`. Everything was traced in code and data, not run. I did not recompute the 6,648-row Kitchener totals.

**Serious**
- Doors load and show themselves, so they cannot wait in a staged swap: `src/things/exterior-door-family/index.ts`.
- The porch roof cannot break inside a damage listener, and masonry needs several contacts: `src/things/damage-model/model.ts`.
- Check 17's runner measures only two fixed places. It now uses a new `measure.mjs`: `tools/things/performance-budget/run.mjs`, `cases.mjs`.
- Checks 11 and 17 needed the full extract before milestone 5. It moves to milestone 3: the spec's own milestones.
- Requesting outlines as `outSR=4326` shifts the houses about 1 m and spoils the poses: Kitchener outline service, compared both ways.
- A `publish` error also rolls back the area's commit: `src/things/world-streaming`.

**Medium**
- The Waterloo count is 918 houses, not 1,038 rows: classification placement data.
- The harness setup lacked required fields, and later actions need tick schedules: `tools/things/capture-harness/schema.mjs`, `run.mjs`.
- The floor hook never blocks bodies, so porch edges need barriers: `src/physics.ts`.
- Checks 2 and 10 could not see what they judged. Each gains a camera: outline geometry.
- Check 15's third case had no starting pose: outline geometry.
- The sidelight belongs to the door cut: `exterior-door-family/fit.ts`.
- Door observers need separate functions: `exterior-door-family/index.ts`.
- Detail limits are pixels, and only the eye view is selected: `src/things/level-of-detail/policy.ts`, `court.ts`.
- Check 21 assumed a feature switch: `feature-modules/index.ts`.
- Flight-view and near-model replacement rules were wrong: `src/aerial.ts`, `src/buildings.ts`.

**Low**
- The casement overlapped the side wall by 0.02 m: the spec's arithmetic.
- `homeEntries` callers were missing: `tools/city-access.mjs` and four others.
- Classification `get(id)` works only on loaded pages: `building-classification/index.ts`.
- The porch has no surface class: `ground-surfaces/index.ts`.
- The variety-control hook was missing: `neighbourhood-variety-control.md`.
- The art reference used another item's ID: `art-reference-set.md`.

**NEEDS A RUNNING GAME**
- Whether trees, lighting or the footpath spoil any camera view.
- The porch climb and the stops at doors and barriers.
- Whether the door-ready swap shows a flicker.
- Whether any reduced detail level passes the image comparison.
- Baseline and family draw calls, triangles and frame times.
- Check 21's image and collision comparison.
