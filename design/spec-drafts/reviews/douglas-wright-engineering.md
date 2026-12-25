The checker passed (`Spec ready: 6 milestones`). The spec is 9,632 words. All 23 checks remain. Nothing was run in the game; results come from reading code and building rooms offline.

Paths are under the project folder.

**Serious**
- **Plates:** none can attach in DWE. The room registry has no release, and room-plates accepts only Davis Centre lists. Milestone 2 now waits for the release. (`public\assets\things\campus-room-registry\release.json`, `src\things\room-plates\`)
- **Damage:** walls, seats and panes are already registered. Inside walls are drywall, and broken walls still look whole. (`src\things\damage-model\world.ts`, `catalogue.ts`)
- **Residents:** they cannot cross building joints. (`src\things\navigation\rooms.ts`)
- **Timetable:** it has no released data, so checks 9 and 11 now supply bookings. (`src\things\uw-course-timetable\release.ts`)
- **Crowd size:** at most 43 people are drawn, so checks needing 60 or 121 were impossible. (`src\crowd.ts`)
- **View from outside:** DWE shows only within 39 m of a door; W7 is 48.3 m away. (`src\interiors.ts`)
- **Reload:** the player's place is not saved. (`src\main.ts`)

**Medium**
- Missed overhead joint signs. (`src\measured.ts`)
- CPH shares the door label function. (`src\eng-pollock-lab.ts`)
- Captions have a second, localized path. (`src\main.ts`)
- Level of detail uses screen size, not metres, and covers only two test areas. (`src\things\level-of-detail\`)
- `local('DWE')` returns unavailable. (`src\things\campus-building-registry\`)
- A setup error stops every feature. (`src\things\feature-modules\`)
- Test date and seed must be set before loading. (`src\things\capture-harness\browser.mjs`)

**Low**
- Check 1's starting height is 1.554 m, not 1.57 m (offline build).
- Importer and test lists were incomplete; 13 test files are now named. (`src\`, `tests\`)
- Occupied seats are not free: 32 of 40 are free in 1502 and 86 of 96 in 2527. (`src\eng-wright-teach.ts`)
- Triangle, draw and texture limits are now labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Poses A–L and views W1–W9: clear sight lines and framing.
- R1–R4 with the real controller, including R4 in reverse.
- Current frame time, draw calls and triangles in 1501, 2527 and the main hall.
- Time to build all three floors, before and after splitting walls.
- Whether wall holes look right and can be walked through.
- Plate legibility, and whether the maze feels confusing but fair.
- Detail-level differences in check 21.
- Night appearance through the windows.
