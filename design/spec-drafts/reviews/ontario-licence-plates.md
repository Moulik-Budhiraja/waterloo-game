I corrected `design/specs/ontario-licence-plates.md` in place. The checker passes with 9 milestones, at 9,951 words. I traced code and ran Node only. No game, browser or Blender ran, so none of the 11 checks has been run.

**Serious**
- **Shared geometry** (`motors.ts`, `cabins.ts`): removing the blank boxes strips parked, moving and split-door cars together. Milestone 1 now covers all three.
- **Hook and split door** (`motors.ts`, `cabins.ts`): the hook now separates parked from moving cars and follows `showDoor`. Check 4's door edge case could not pass.
- **Missed vehicles** (`plaza-van.ts`, `west-dock.ts`, `buses.ts`, `shift.ts`): two vans, four buses and the practice bus already carry blank plates.
- **Reading plates** (`senses.ts`, `actions.ts`, `scene.ts`):
  - Nothing sends plate points today.
  - Each sample can hold only one plate.
  - Nobody reads a plate at night.
  - A standing person cannot be 0.905 m from a rear plate.
- **Hidden plates** (`fleet-world.ts`, `cycles.ts`): some vehicles' own collision shapes cover their plates.
- **Snow** (`surface-weather-layer/vehicles.ts`): unmoved cars hold −1, so the spec now uses `service.sample`.
- **Test controls** (`capture-harness/thing.ts`, `main.ts`): they were unreachable through the adapter, and are now `walk.licencePlates`.
- **Setup and save failures** (`feature-modules/index.ts`, `storage.ts`): one failure stops every feature.

**Medium**
- **Traffic** (`traffic.ts`): 424 cars at 14:00, not 396, and independent of the seed.
- **Close cameras** (`cars.json`, from `tests/world.mjs`): they ignored car pitch, so C was 0.19 m off.
- **Plate position** (the GLBs): the old box floats 48.5 mm off the rear body. New faces sit 30 and 40 mm out.
- **Draws**: order and weights are now written out, and the stated counts reproduce.
- **Family car** (`fleet-world.ts`): `sync` sends no event, so the item compares `revision`.
- **Dates** (`game-clock/live.ts`): a pinned date does not reach `now()`.
- **Night lamps** (`night-light-rendering/material.ts`): plates need `receiver`.

**Low**
- **Sun** (`weather.ts`): C's rear is in shade.
- **Tests**: names corrected, and there is no `cycles` test.
- **Requirements** (`level-of-detail/index.ts`): `level-of-detail` dropped.
- **Timing** (`performance-budget/index.ts`): `scope` measures only inside a budget session.
- **Rules added**: unknown names, slow listeners and stale batches.

**NEEDS A RUNNING GAME**
- Look and legibility at every level, at night and in headlights.
- Time, memory and draw calls, including roof snow sampling.
- Whether trees or buildings block the chosen views, or the sun on C's front (check 8).
- Plate clearance on all bodies, and where the second van and bus holders go.
- Snow at 40 mm on parked cars.
- Split-door timing, and plates after streaming away and back.
