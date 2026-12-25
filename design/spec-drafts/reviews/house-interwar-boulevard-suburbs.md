The corrected draft passes `tools/world/spec.mjs` ("Spec ready: 5 milestones") at 9,823 words. All 24 checks remain. I only traced the code; I ran no check in the game.

**Serious**
- The test pad at height 0 lay under about 5 m of real ground. It now replaces the terrain and `physics.height`, then restores them (`src/things/exterior-door-family/qa.ts`).
- Four kits written as available have no code in `src/things/`. They must now ship before milestone 1.
- Nothing can hide an old house today. The hooks to add are named (`src/buildings.ts`, `src/aerial.ts`, `src/physics.ts`, `src/city-homes.ts`).
- A `setup` error stops every feature and the map, so `setup` must not throw or wait (`src/things/feature-modules/index.ts`).
- `districtsAt` covers Kitchener only, so MacGregor/Albert data is now stored here (`src/things/kitchener-heritage-districts`).
- The repo has no source for the Kitchener counts. Milestones 4 and 5 must save the extracts (`tools/things/kitchener-heritage-districts/`).
- Check 18 stopped short of the gateway: 4 s covers 7.7 m of 14 m. It now holds W for 9 s (walking speed from `porches-steps-and-stoops.md`).
- Check 22 now uses real doses, revisions and repair steps, with no second damage save (`src/things/damage-model/`).

**Medium**
- Door kit: no arched head or fanlight, so this item makes both (`src/things/exterior-door-family/index.ts`).
- Test setup now uses harness `when`, `seed` and `sky`. Frame timing runs outside it (`tools/things/capture-harness/schema.mjs`).
- Check 5's walk could stop short of the bay, so it is now 8 s.
- Distances are reconciled with the 114/137 m switch and the pixel rule (`src/buildings.ts`, `src/things/level-of-detail/policy.ts`).
- Budgets are labelled chosen and untimed, with a baseline required first.
- `referenceFor` has no code, so a fallback comparison is given.
- Added rules for listener errors, unknown names and fixtures lost on reload.

**Low**
- The view is 56 degrees, not 55, so pixel figures changed (`src/camera.ts`).
- "2,391 houses" is 2,391 of 2,392 records (`src/things/building-classification`).
- Missing tests and `homeEntries` callers added (`tools/world/findings/`).

**NEEDS A RUNNING GAME**
- Whether views A to D are clear of trees, cars and street objects
- Today's triangles, draws and frame times at A, and whether the chosen limits hold
- Whether detail changes at 40 and 160 m stay within 1 of 255
- Whether the swap shows no flash or gap
- Whether a 5 m/s car gives the pier exactly one damage event
- How lead, arches and lit windows look

The builder must also view the reference photographs, which I could not.

Draft: `design\specs\house-interwar-boulevard-suburbs.md`
