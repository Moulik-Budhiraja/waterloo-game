The draft `design/specs/east-campus-hall.md` is corrected. The checker passes ("Spec ready: 9 milestones") at 9,995 words, and all 30 checks and 9 milestones remain. Everything was traced in code or Node. No check was run in the game.

**Serious**
- An edge holds only one door, so dock and west walls need a list of openings, and an open dock sill needs a collision panel: `src/layout.ts`, `src/physics.ts`, `src/buildings.ts`.
- Attendant sight has a ±55° cone, reach depends on light, and unbaked rooms read 0: `src/things/perception/senses.ts`.
- No officers answer calls, so theft uses `city.state.incident`: `src/city-state.ts`.
- `events-calendar` cannot add new events: `src/things/events-calendar/index.ts`.
- The course timetable has no released data: `src/things/uw-course-timetable`.
- `attachFloor` accepts only Davis Centre: `src/things/room-plates`.
- `academic-corridor-kit` is only a spec.
- The crowd draws at most 43 bodies, 26 on a phone, so the reception drops from 45 to 36 visitors: `src/crowd.ts`.
- The damage model already binds walls, partitions and panes. No player kick exists: `src/things/damage-model/world.ts`.
- `clockQA.pin` changes only light, and `walk.go` reaches only the ground floor. Milestone 1 now delivers a test control: `src/main.ts`.
- An error in one `setup` stops every feature: `src/things/feature-modules/index.ts`.

**Medium**
- Three doors exist today, and the Phillip Street one must move: `src/eng-fine-arts.ts`, `campus.json`.
- Canopy, west windows, red door lobby and Fellows' studios moved to fit. The table rechecks at 5,471.0 m² with no overlaps.
- Dock sills are 0.98 and 1.13 m: map ground data.
- Shop sales now follow `src/things/economy`.
- Floor 2 has no baked light: `public/assets/lights`.
- The lift is an instant floor picker: `src/room.ts`.
- `campus-service-vehicles` is not built, so the spec's own carrier truck serves dock 1.

**Low**
- The 59 ground-floor spaces are 57 named ones.
- Performance caps reworded: `src/things/performance-budget`.
- `audio-system` is already built, so it is now required.
- Shell triangle counts, calendar dates and place counts were recomputed and match.

**NEEDS A RUNNING GAME**
- Baked light at the desk and canvases (0.31 needed).
- Framing of every view, including the follow camera indoors.
- Whether all 18 painting students and 38 reception people get bodies.
- Frame time, memory and draw calls (nothing timed).
- Jump-climbing the dock sill, and the sedan stopping at its panel.
- Card legibility, wear and colours.
