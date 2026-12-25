The spec checker passes ("Spec ready: 6 milestones") at 9,996 words. All 22 checks and 6 milestones remain. Everything was traced in code only; nothing was run in the game.

**Serious**
- Checks needed harness methods, mid-run actions and an 80° camera that do not exist. They now use scripted fixtures, `when` and 56° cameras (`tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/browser.mjs`).
- `omit` also removes the frame, header and sight blocking (`src/measured.ts`). `bind` is wrong for interior leaves, and `access` holds one rule for the whole world (`src/things/door-handling/`).
- Residents have no appointments or graduate role, and the seated-guest hook is unbuilt. Talking needs `crowd.selected` (`src/crowd.ts`).
- There is no child body, so child sessions close: 42 finish, not 43.
- Presses during an action are refused, not queued. Checks 6 and 12 were recalculated (`src/things/interaction-arbitration/index.ts`).
- The room registry has no published data, so no plates appear; the timetable is not ready.
- A setup error stops every feature and the map, and all four floors build together (`src/psychology.ts`).

**Medium**
- Furniture stood in columns or walls, and some check poses were blocked (`public/assets/assembly.json`).
- The clock phase is `classes`, not "teaching", and schedule IDs cannot contain `|` (`src/things/game-clock/`).
- Skylights do not reach the star stair, because the ceiling is closed (`src/psychology*.ts`).
- Only glass leaves can break (`src/things/door-handling/district.ts`). Repairs need owner authorisation, and a fully broken part also needs `replacement` and `clear` (`src/things/damage-model/parts.ts`).
- `byFootprint` needs `('campus', id)` (campus building registry). Gossip carries only the station shove story.
- Rooms have no light level, so the spec has its own lux table.

**Low**
- Caller and test lists had wrong or missing names (`tools/psychology.mjs` was missing).
- PAS washrooms are already registered (`owners.mjs`).
- Limits are now labelled chosen and unmeasured.
- The computer count is 61, not 63.

**NEEDS A RUNNING GAME**
- Whether neighbouring buildings hide PAS in check 1's wide view
- Today's draw, triangle, frame-time and memory baselines
- Whether closed paired doors leave visible gaps
- The look of the figures, one-way window, door glass and door swings
- Walking the bridge and star stair
- Pixel matching when detail switches
- Crowd limits with sessions in view

The corrected spec is `design\specs\psychology-anthropology-sociology.md`.
