The checker passes ("Spec ready: 6 milestones"). The spec is 9,996 words, with all 21 checks and 6 milestones kept. Everything was traced in code and map data; nothing was run in the game.

File: `design\specs\additional-residential-units.md`. Proof paths below are relative to the project folder.

**Serious**
- 30 of the 57 basement blocks lie beyond the walkable edge. Totals are now 20 to 31 lots and 21 to 32 homes (`src/geo.ts`, `public/assets/campus.json`).
- The rear of a house was taken from `form.yaw`, which is usually wrong. I replaced the inferred lots, their coordinates and their camera views (`public/assets/campus.json`).
- Doors used the wrong service. They now use `ExteriorDoors.bind`, and even a key holder unlocks first, then opens (`src/things/exterior-door-family/index.ts`, `src/things/door-handling/world.ts`).
- The game cannot dig at run time, so milestone 2 must deliver that (`src/excavation.ts`, `src/physics.ts`).
- Several checks could not be set up: a case holds one pose, date and sky, and a reload aborts it (`tools/things/capture-harness/run.mjs`).

**Medium**
- Check 19's camera pitch was refused, so it is now 1.57 (`tools/things/capture-harness/schema.mjs`).
- Occupancy revisions must rise by exactly one, and moves use `commit` (`design/specs/building-occupancy-registry.md`).
- House windows glow in a random pattern that knows no household (`src/city-windows.ts`). Lights now register with `src/things/night-light-rendering/index.ts`.
- The "Locked" notice does not cover these doors, so the item shows its own (`src/things/door-handling/world.ts`).
- The draw budget is now labelled unmeasured, with a baseline required first.

**Low**
- The flush grate is now an explicit override (`design/specs/residential-window-family.md`).
- The lists of built items, and of dependencies with no spec, are corrected (`src/things/`, `design/specs/`).
- The well barrier's reason now cites `Walker.grab`.

**NEEDS A RUNNING GAME**
- Whether trees, fences or parked cars hide the new views, and whether each pose settles within 0.1 m.
- Whether walks and stairs fit the real yards and slopes.
- Whether the player can climb out of a 1.35 m window well.
- Baseline triangles, draw calls and frame time at views KR, CW and R.
- How the ground opening looks and collides.
- Whether detail levels match within 1 out of 255.
- Whether adopted lots appear in fixed cameras far from the player.
