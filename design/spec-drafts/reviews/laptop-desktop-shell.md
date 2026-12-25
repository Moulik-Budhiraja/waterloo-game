I corrected `design\specs\laptop-desktop-shell.md` in place. The spec checker passes: 6 milestones, 9,985 words. All 23 acceptance checks remain. Everything was traced in code only; nothing was run.

**Serious**
- Idle time used `clock.current()`, which returns date parts, not milliseconds. Hand-set or pinned time also stops the clock (`game-clock/live.ts`).
- There is no sitting movement. Time 0 is now the step that sets `life.seat` (`src/life.ts`).
- Updates stop while the map is open, so opening it must cancel the wake (`src/main.ts`).
- The desktop could not open over the phone panel, needs a registered activity owner, and would have blocked itself through `Connections.open` (`ui-framework/thing.ts`, `player-activity-state/live.ts`, `src/connections.ts`).
- The market sells one laptop, once, and theft and recovery happen only through commands. Checks 11 and 12 now use inventory test commands (`src/device-market.ts`, `inventory-and-ownership/thing.ts`).
- The station rule missed MC labs and counted staff offices as public (`src/math.ts`, `src/davis-offices.ts`, `src/room.ts`).
- Test setup now uses the harness `when` and `seed`. `walk.desktopQA` does not exist, so milestone 1 delivers it (`capture-harness`, `src/main.ts`).

**Medium**
- Custody does not seize the laptop (`inventory-and-ownership/city.ts`).
- P does nothing in a menu, and apps never receive `keydown` (`ui-framework/thing.ts`).
- A setup error stops every feature; save failures show only as a status (`feature-modules`, `save-state`).
- `city.remote()` spends phone data, so it cannot drive a status icon (`phone-network-and-numbers/live.ts`).
- The device replay needs more exact button names and only one Back (`system-devices-play/replay.mjs`).
- At double text size the taskbar did not fit; the layout limits now scale (`localized-text-system/preferences.ts`).

**Low**
- The app contract does not match `phone-shell` exactly (`phone-shell.md`).
- `condition` is a model name, not a number (`inventory-and-ownership/city.ts`).
- Memory, element and save-size limits are now marked as unmeasured.

**NEEDS A RUNNING GAME**
- Whether the wide camera view at the library seat is clear and the player does not intersect the desk.
- Whether seed 1 puts a resident at the IST desk, and none within 0.5 m of the seat.
- Time to save a 524,288-byte record, plus opening time, drag time and memory.
- Workstation totals by type. I could not run the survey because `three` is not installed here; the 2,441 figure is `computer-lab-kit`'s own.
- Text fit in French and at double size.
- Whether the 1.5 s wake, the fade, the autosave delay, the warning and the lock feel right.
