The checker passes on `design/specs/shorelines-and-docks.md`, at 9,976 words. All 20 checks, 7 milestones, edge cases and hooks remain. Everything was traced in code and map data. No game was run, and no other repository file was changed.

**Serious**
- Climbing out was assigned to `Walker.grab`, which never runs while swimming. It now needs its own branch (`src/physics.ts` 475, 603).
- Space while swimming already starts a dolphin dive, which the draft missed (`physics.ts` 580).
- The mantle is fixed at 0.52 s and can't be cancelled (`physics.ts` 560, `src/life.ts` 559).
- `camera.ts` does need changing: at Columbia Lake the lens would sit 8.9 m too low (`src/camera.ts` 50, 191).
- Pose C and both Columbia groynes lie past the playable edge (`src/geo.ts`, `campus.json`). C has moved, pose P is new, and groyne climbing uses a test course.
- Test courses are now separate stages, because streaming, travel and the harness refuse off-map places (`world-streaming/index.ts`, `capture-harness/schema.mjs`).
- Ground heights must come from start data. A later `grade` call replaces them all (`src/layout.ts` 124).

**Medium**
- Using depth in place of `coveClearance` broke the stroke and dive, and the swim start/stop rule needed state (`physics.ts` 293, 511–523).
- The sand cove keeps its ramp (`tests/silver-stroke.test.mjs`).
- The coating contract was wrong (`player-controller/requests.ts`).
- Docks are driven bodies, so carrying the player by hand would move them twice (`player-controller/moving.ts`).
- One failed page fails its whole area (`world-streaming/index.ts`).
- Startup failure is now covered. A reload never restores a player in water (`src/main.ts`).
- The hint needs `hud-core-readouts`.

**Low**
- Mapped water edge is 9,988 m, not 9,625 (`campus.json`).
- Edge density is 275 / 1,158 / 5,137 m. Cost totals are now 95,916 triangles on desktop and 44,683 on touch.
- Checks 1, 2 and 7 use the real waterline distance (`ground.bin`).
- The 7 April level is 10.40.
- Other dates use the case's `when`. Check 20 travels with `walk.go`.
- Test stand-ins are now listed.

**NEEDS A RUNNING GAME**
- Startup time added by the new ground entries.
- Frame time, draws and memory against the allowance.
- Clear sightlines for the wide cameras, especially C and P.
- Whether the water join, wet band and colours look right.
- Feel of the 0.75 s climb, its cancel, and climb-over-dive within 0.6 m.
- Swimming camera at the other lakes.
- Dock motion while carrying a player.
- HUD hint legibility.

**Not re-checked:** lidar, photo and web figures, including Victoria Park's edge density and the off-map poses.
