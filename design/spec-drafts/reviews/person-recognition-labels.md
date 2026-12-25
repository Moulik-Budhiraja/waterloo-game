The spec is corrected in place at `design\specs\person-recognition-labels.md`. **The checker passed** (3 milestones, 7,782 words). Everything was traced in code only; nothing was run.

**Serious**
- Lester residents are not in `actors`; they must be read through `links` (`src/neighbours.ts`, `src/things/game-clock/live.ts`).
- `dog` in `Connections.hit` means the resident is walking a dog, so the draft wrongly dropped their deeds (`src/dog-walk.ts`, `src/connections.ts`).
- No player tie, including housemate, can occur today, nor can stage `partner` (`src/things/resident-model/index.ts`, `src/things/relationships/index.ts`).
- One failed `setup` stops every feature, so this one now catches its own errors. Stop and restart also act on all features (`src/things/feature-modules/index.ts`).
- The introduction line cannot show during conversation, because `in-call` hides the crosshair (`src/connections.ts`, `src/main.css`).

**Medium**
- Map settings hold one section; a second throws. Crosshair milestone 3 must ship first (`src/map-settings.ts`).
- `responsible` has no braces, so the new callback needs them (`src/connections.ts`).
- Drivers sitting in cars are drawn people, now excluded (`src/cabins.ts`).
- A rejected save blocks writes that session (`src/things/feature-modules/storage.ts`).
- `ui-framework` `read()` measures the page, so rectangles are now cached (`src/things/ui-framework/thing.ts`).
- `measure()` cannot work in the harness, where `performance.now()` is frozen within a tick (`tools/things/capture-harness/browser.mjs`).
- Checks 5, 6, 7, 10, 11 and 14–18 were corrected for setup, fixtures or expected results.

**Low**
- Street names look like "Alex H.", giving 832 combinations (`src/city-state.ts`). Width estimates were updated.
- Nora's pose was recalculated (`src/camera.ts`).
- Existing notices already name strangers (`src/connections.ts`).
- Duty runs can shorten the 100 ms wait to 20 ms.

**NEEDS A RUNNING GAME**
- Nora's head height on screen at N, and her position in the wide view.
- Real text widths, wrapping and readability.
- Cost of `measure()` and size of `actors`.
- Whether Alex stays under the crosshair after a punch or conversation.
- Whether the coffee throw hits at 3 m.
- Whether two residents stand within 10 m at the Arts Quad.
- Poses for the satchel, stopped car, collision, counter, seated resident and response crew.
