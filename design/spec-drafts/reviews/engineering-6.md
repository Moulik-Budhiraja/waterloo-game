`design/specs/engineering-6.md` is corrected. The checker passed ("Spec ready: 6 milestones") at 9,982 words. All 21 checks and 6 milestones remain. Everything was traced in code only; nothing was run in the game.

**Serious**
- Closed leaves merge into the room mesh before `rendered`, so they are now separated at build time (`src/interiors.ts`, `src/measured.ts`).
- Leaves now use `interior()`, not `bind`. Room readers, lever movement and timber breakage don't exist, so milestone 1 delivers them (`door-handling/mounts.ts`, `district.ts`, `admission.ts`).
- `access()` holds one policy for all doors; per-owner policies added (`door-handling/world.ts`).
- Clear glass would show nothing: opaque backing, and floors 2–5 aren't loaded from outside (`eng-six-shell.ts`, `interiors.ts`).
- `Bounds.skip` doesn't exist; `breached` walls replace it (`physics.ts`).
- Service doors use `exteriorOpening`, with old damage keys mapped (`west-openings.ts`, `buildings.ts`).
- A `setup` error stops the whole game (`feature-modules/index.ts`).
- Lunch walkers need numeric IDs and navigation trips (`crowd.ts`, `navigation/thing.ts`).
- Milestones 3 and 6 wait for teaching-lab-kit, milestone 4 for classroom-kit; both are spec only.

**Medium**
- There are 307 windows, not 311; four openings are exits (`eng-windows.ts`).
- One contact is capped at 200 damage, so check 14 was rewritten (`damage-model`).
- The bridge opening is 2.082 wide with a level deck and an existing E7 sign (`measured.ts`).
- Map data has no shop hours or food marks (`campus.json`).
- The timetable and room registry have no released data (`uw-course-timetable`, `campus-room-registry/release.json`).
- Wood screens hide the second lift wall (`eng-six.ts`).
- Checks now follow harness limits: one time, sky and pose per case, and a second page for reloads (`capture-harness/schema.mjs`, `run.mjs`).
- Four poses moved away from walls or likely island positions (`assembly.json`).

**Low**
- Exact floor heights, missing callers, and the "Locked" message were added.
- Budgets are marked as chosen and not timed.
- I shortened references and prose to stay under the limit.

**NEEDS A RUNNING GAME**
- Whether the views are clear and well framed, especially both lift walls, Hall 3117 and the plaza view between the shops.
- Whether the moved inside poses clear the fitted equipment.
- Whether the walks to the plaza and across the bridge finish without snags or falls.
- Frame time, draw calls and memory.
- Whether near, far and horizon views match within 2 of 255.
- Whether lift metals, night lights and refusal feedback read clearly.
