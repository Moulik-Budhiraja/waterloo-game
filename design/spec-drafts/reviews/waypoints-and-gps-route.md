The draft `design\specs\waypoints-and-gps-route.md` is corrected in place, and the checker passes ("Spec ready: 6 milestones"). It is 9,992 words, with all 22 acceptance checks kept. I traced everything in code and ran nothing in the game.

**Serious**
- It required the unbuilt `full-map-screen`, which would stop the whole game at startup (`src/things/feature-modules/index.ts`, `src/main.ts`).
- It expected the open map to redraw by itself, but the game loop is paused and the map frame is cached (`src/main.ts`, `src/hud.ts`).
- The main walking network can't be identified from loaded pages. The packer now writes `walk-parts.json` (`src/things/world-streaming/index.ts`).
- No resident sends locations, and message threads have no button for them (`src/things/messaging-backend/thing.ts`, `consumers.ts`).
- It said the minimap had no spec. `design/specs/minimap-radar.md` exists and sets the route's colour, width and rim.
- Check 1 wanted 0.1 m accuracy from a press, but one map pixel is 4.76 m (`src/hud.ts`, `src/main.css`).

**Medium**
- Seated train passengers report `seated`, not `riding` (`src/things/player-activity-state`).
- Partial routes already carry full distance and time (`src/things/navigation/index.ts`).
- `#clearPin` stays hidden after the map reopens (`src/hud.ts`).
- `#routeHint` is outside the interface framework, which has no priority setting (`src/connections.ts`).
- Features only restart together (`src/main.ts`).
- `campus.json` isn't loaded in the game (`src/things/world-streaming/ground.ts`).
- Test clock, reload and paused-map steps didn't fit the harness (`src/things/capture-harness`).
- Nothing places a car on a lane (`src/driving.ts`).
- Navigation's elapsed time can't be reset (`src/things/navigation/index.ts`).

**Low**
- Existing road marks use render order 1, not 2 (`src/motors.ts`).
- Build, `window.walk` and test lists were incomplete (`tools/build.mjs`, `src/main.ts`).
- Save fields, snow depth source and sound ownership are now named (`feature-modules/index.ts`, `surface-weather-layer/service.ts`, `interface-sound-set.md`).

**NEEDS A RUNNING GAME**
- Whether trees or props block the camera views.
- Walking search times on Ralph, for loaded and unloaded pages.
- Whether physical obstacles make routes longer than the offline lengths.
- Mark colour by day, at night and in snow after lens processing.
- Mark fit on steps, bridges and snow.
- Whether the route hint overlaps `#routeHint`.
- Frame time, memory and data file sizes.
- GTA V recalculation timing, which needs video.
