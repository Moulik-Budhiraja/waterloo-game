The checker passed with 6 milestones. The spec is 9,977 words and all 25 checks are kept, some rewritten. Everything was traced in code only; no check was run. I edited only `design\specs\control-and-comfort-options.md`.

**Serious**
- `walk.comfortQA` is already taken; renamed to `walk.controlsQA` (`src/main.ts`).
- The settings registry, camera and vehicle `setOptions`, gaits and grabs were treated as available. They are now marked unbuilt, with fallbacks (`src/map-settings.ts`, `src/camera.ts`).
- The map would have swallowed key listening; added `intercept` (`src/lift.ts`, `ui-framework/map.ts`).
- Escape cannot open the map during bus duty (`src/main.ts`).
- A second press must cancel through arbitration, because an early release would trigger a tap (`interaction-arbitration/index.ts`).
- One badly typed value could have blocked all later saves; `accepts` is now lenient (`feature-modules/storage.ts`).
- Fault checks now stop and restart features, and the 0.10 ms frame comparison is replaced (`src/main.ts`, `settings-menu.md`).

**Medium**
- Binding names corrected to `input` and `glyph` (`ui-framework/panels.ts`).
- Vehicles already recentre the view constantly (`src/driving.ts`, `src/cycles.ts`).
- The 95° field limit does not exist today; added a testable function (`src/camera.ts`).
- Added missed key labels: seat A/D, help strip, seven text rows (`src/main.ts`, `index.html`, `messages.ts`).
- Duty also reports `driver`, so bus context is tested first (`src/main.ts`).
- Only 23 of the 33 actions exist today; conflict check rewritten (`src/input.ts`).
- The only live hold is the door grip (`door-handling/world.ts`).
- Test setup now replaces the whole clock (`settings-menu.md`).
- The bike check now uses the existing rental bike (`src/cycles.ts`).

**Low**
- The mouse pitch limit is 1.23 today, and the up arrow raises the camera (`src/camera.ts`, `src/input.ts`).
- Corrected the 90 px landscape stick (`src/main.css`) and ink colour (`ui-framework/index.ts`).
- The keyboard-reader search missed copied key codes (`ui-framework/map.ts`).

**NEEDS A RUNNING GAME**
- Whether the Auto marker always finds a free place.
- Whether the S path is clear for 120 steps, and how the wide view frames.
- Touch layout and French label fit.
- Layout labels, reserved browser keys and mouse capture in Chrome.
- Whether the chosen 10 ms, 20 ms and 400-element limits hold.
- How the 1-second recentring wait feels.
