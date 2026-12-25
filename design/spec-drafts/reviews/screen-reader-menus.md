**Checker:** passed ("Spec ready: 5 milestones"). **Word count:** 9,204. I only traced the code and ran no acceptance check. The only file edited was `design\specs\screen-reader-menus.md`.

**SERIOUS**
- Travel focus and status messages were aimed at inert elements (`src/things/ui-framework/map.ts`, `thing.ts`).
- The status element would be moved by phone pages or mistaken for the panel error line (`src/connections.ts`, `ui-framework/panels.ts`).
- N could not change values stored by Settings, so the feature now keeps its own device record. Settings is also not built, so milestone 3 waits for it (`design/specs/settings-menu.md`).
- The map event has no arrival kind and sends `cancel` for a loading error. Added a `src/main.ts` travel hook.
- The setup-failure check could not pass, because a `setup` error stops every feature (`src/things/feature-modules/index.ts`).
- The page audit would have failed on the existing chart pins and "×" buttons (`index.html`, `src/hud.ts`).
- Explained why Setup S cannot use the capture harness: missing keys and replaced timers (`tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/browser.mjs`).

**MEDIUM**
- Lift stops are instant, with no ride or arrival (`src/lift.ts`).
- Escape on the weather page closes the whole map, and held arrows move once (`ui-framework/map.ts`).
- The chart is 388.8 px wide by CSS, so check 6 now expects "120 metres east" (`src/main.css`).
- `notify()` time is game time, and Put down satchel notifies before closing (`src/connections.ts`).
- Existing weather labels and panel focus retention were listed as new (`index.html`, `ui-framework/panels.ts`).
- Added real setups for the satchel, custody, redraw, cancelled travel and rejected landing (`src/encounters.ts`, `tests/custody-play.mjs`, `ui-framework/map-check.mjs`).
- Assigned each test control to a milestone and added `panel()`.
- Added computer, laptop and resident conditions (`src/device-services.ts`, `src/connections.ts`).

**LOW**
- The focus outline is not always gold (`src/main.css`).
- Map focus starts on Resume (`ui-framework/map.ts`).
- `text` and `icon` bindings are already taken (`src/things/localized-text-system`, map icon set).
- Added the depot button (`src/main.ts`).
- Focus return now handles `body` as the opener (`ui-framework/thing.ts`).
- Cost limits are labelled unmeasured.

**NEEDS A RUNNING GAME**
- Whether VoiceOver reads a status element moved into a dialog and written 50 ms later, or one outside the modal map during travel.
- Whether the "Phone home" label outside the panel is included in the dialog's name.
- Actual chart width at 960 by 540.
- Real voice delay and characters per second.
- Whether existing live regions cause double announcements.
- Today's phone opening frames, node and listener counts, and the 2 ms limit.
- Zero pixel change and unclipped outlines.
