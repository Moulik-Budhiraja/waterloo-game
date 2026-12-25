**Checker:** passed ("Spec ready: 5 milestones"). **Words:** 9,940, only 60 under the limit. Everything was traced in code; nothing was run.

Edited: `design\specs\wait-and-sleep-interface.md`. Proof paths are under the project folder.

**SERIOUS**
- Optional service lookup is impossible, and a setup error stops every feature: `src/things/feature-modules/index.ts`
- A passive panel cannot be pressed: `src/things/ui-framework/thing.ts`
- Skipping inside `update` throws: `src/things/game-clock/thing.ts`
- Wide camera stood beside a tree, and check 9's walker crossed a table and benches; both moved: `src/arts-quad.ts`, `src/arts-furniture.ts`
- Fixed cameras cannot show the dial or veil. The 09:59:59 start and the G, Home and End keys are refused: `src/things/capture-harness/browser.mjs`, `tools/things/capture-harness/schema.mjs`
- Fleeing or hurt people wrongly refused waiting: `src/encounters.ts`
- Custody records have no owner, so `pass` could not check one: `src/custody.ts`

**MEDIUM**
- Live ticks do not make a skip stale; `skip` can also throw: `src/things/game-clock/index.ts`
- The weather panel keeps its old fixed time after a wait: `src/things/game-clock/live.ts`
- The class record never moves to the next day: `src/learning.ts`
- Checked-in clinic visits have different limits: `src/recovery.ts`
- The book promise exists only after 17:02: `src/household.ts`
- A held W does nothing until pressed again: `src/input.ts`
- "Saved." could describe an older save: `src/things/save-state/service.ts`
- No resident walks up to a seated player, and talking needs standing: `src/connections.ts`
- Alarm and autosave hooks did not match `design/specs/alarm-clocks.md` and `design/specs/save-and-load-menu.md`

**LOW**
- Phone panel space is 292 px, not 296: `src/main.css`
- Notices last 4 s, not 2 s: `src/connections.ts`
- Seat identity is the point; piano stool excluded: `src/life.ts`
- No step sound exists: `src/things/ui-framework/index.ts`
- Added missing test, text and shared file names, and refusal of unknown kinds.

**NEEDS A RUNNING GAME**
- Skip time C, frame cost and draw counts
- Whether E takes the middle bench seat, and ground level there
- Whether trees, lamps or people block the new camera or walking line
- Whether light and people settle within two frames
- Whether one long wait equals eight short ones in every record
- Offer button position, French fit and touch dragging on small screens
- The coverage count for every seat
- Feel of the chosen fade, sweep, 25 m and 10 s values
