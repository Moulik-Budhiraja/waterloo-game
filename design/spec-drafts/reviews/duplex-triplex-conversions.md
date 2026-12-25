The checker passed ("Spec ready: 5 milestones"). The spec is 9,992 words. Everything was traced in code and nothing was run.

**Serious**
- Outside stairs relied on a list that room changes overwrite and that lifts people walking underneath. Milestone 1 now adds a separate outdoor list (`src/interiors.ts`, `src/physics.ts`).
- Storeys share the height up to the eave, not a fixed 2.741 m. I recomputed floors, stairs, the 128 Albert deck and 271 Hazel's split entry (`building-shell-generator.md`).
- Seven services and the art reference set were described as available but are unbuilt. Milestones now deliver test adapters (`src/things`).
- Test setup used the wrong lens and inputs that waited for events (`capture-harness/schema.mjs`).
- The 271 Hazel pose was outside the walkable world (`src/geo.ts`).
- The car wash check used a date when it never runs (`src/yard-life.ts`).
- Draw and triangle limits exceeded a new item's share (`performance-budget.md`).
- Navigation takes edges, not stair records (`navigation/index.ts`).
- Doors accept only a 0.9204 × 2.044 m leaf (`exterior-door-family/fit.ts`).

**Medium**
- Hiding the old house missed the flight view, and walls return when a page reloads (`src/aerial.ts`, `world-streaming/local.ts`).
- Basement cuts would erase other owners' ground cuts (`src/height.ts`).
- One failed setup stops every feature (`src/main.ts`).
- Classification has no import during play (`classify.mjs`).
- Neighbourhood variety settles looks, not access (`neighbourhood-variety-control.md`).
- Only 318 Lester has a named household today (`resident-model/cases.mjs`).
- Unknown mount kinds now throw, and listeners are isolated (design fix).

**Low**
- The 1,474 count is `home`-style blocks. None has a skyline range (`campus.json`, `src/city-skyline.ts`).
- All eight fixtures have one inferred unit, and 178 Erb is `semi` (`footprints/campus.json`).
- Mailboxes and lamps appear only at near detail (`src/city-homes.ts`).
- The sign test was missing from the list (`tests/exterior-signs.test.mjs`).

**NEEDS A RUNNING GAME**
- Finished ground at each stair foot. 128 Albert has only 0.041 m to spare before it needs a second flight.
- Whether trees or neighbouring houses block the views.
- Whether the body 2 car is parked at 318 Lester.
- Climbing, guard and door reach on the new stairs.
- Image differences between detail levels.
- Frame times, calls and door cost. Laptop and phone limits also need those devices.

The permit counts and the 48 map matches were not rechecked, because the permit list is not in the project.
