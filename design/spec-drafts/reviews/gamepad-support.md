I traced and corrected `design\specs\gamepad-support.md`. The checker passed ("Spec ready: 7 milestones") at 9,957 words. All 22 checks remain. This was code tracing only; nothing was run in the game.

**Serious**
- B on the phone closes it entirely, and phone pages open with no control outlined (`src/things/ui-framework/thing.ts`).
- A text field already ships, in Write a message (`src/things/messaging-backend/thing.ts`).
- The on-screen keyboard cannot be a framework panel (`ui-framework/thing.ts`, `src/main.css`).
- The planned settings rule would trap focus in the sound-mix section (`src/things/audio-mix-and-priorities/menu.ts`).
- The chart's number pins must be excluded from focus (`Hud`).
- `Controls.tick` overwrites pedal input every update (`src/controls.ts`).
- Bicycles use R and F, not E, and never reverse (`src/cycles.ts`).
- The bus-duty check froze its own panel (`src/main.ts`, `src/shift.ts`).
- The help line is hidden while the map is open, so check 9 could not pass (page styles).

**Medium**
- Physics writes the car's speed, so impacts are compared after it, for cars only (`src/things/physics-and-ragdoll/cars.ts`).
- The exact half-speed ratio in check 14 was not assured (same file).
- Strongest braking is 13.91 m/s², not 13; check 12 is recomputed (`src/road-contact.ts`).
- The car pulls the camera back, limiting the right stick (`src/driving.ts`).
- Focus outlines differ by page (`src/conditions.css`, `src/main.css`).
- Pins resolve asynchronously, and check 6 now has a real pin location (`Hud`).
- `car()` now matches the entry rules (`src/driving.ts`).
- Radio wheel signatures are corrected (`design/specs/radio-station-wheel.md`).
- Startup and update errors have different effects (`src/things/feature-modules/index.ts`).

**Low**
- Focus notices carry no cause today (`ui-framework/thing.ts`).
- Test panels need an initial control (`src/things/ui-framework/panels.ts`).

I also shortened some references and prose to stay under the limit.

**NEEDS A RUNNING GAME**
- Whether the hint strip fits at each size, language and text scale.
- Whether the pin near F is accepted without being moved.
- Whether an enterable parked car with 30 m clear ahead is near F.
- How real collisions show in `drive.speed`.
- Whether the browser shows the outline after a mouse click.
- Frame-time limits.
- The feel of all chosen values, which also needs a real pad.
