**Checker:** passed (`Spec ready: 6 milestones`). **Words:** 9,991. All 18 checks and 6 milestones remain; trims cut only explanation, examples and repeated text. Everything was traced in code or data; nothing was run in the game.

**Serious**
- Clock pins never change `now()` or send events, so the book reads the lighting instant (`game-clock/live.ts`).
- One failed setup or an unbuilt `requires` entry stops the whole game (`feature-modules/index.ts`).
- The light texture cannot grow without replacement, so 4 MiB is reserved, not 2 (`night-light-rendering/renderer.ts`).
- Dark panes were skipped and could never switch on; `dim(rows)` must also update glow, CPU records and listeners (`surfaces.ts`, `field.ts`).
- Pane keys differ between near, middle and skyline forms, so state belongs to rooms (`surfaces.ts`).
- 318 Lester has no skyline form (`city-skyline.ts`).
- Planner, occupancy, towers, home lighting, furnishings and electronics have no code (`src/things`).

**Medium**
- Roof rise put 134 houses' top windows one storey low (`campus.json`).
- Holidays and exam phase come from the game clock, not `events-calendar` or the private `examDays` (`game-clock/calendar.ts`).
- Timetable and room registry have no released data (`uw-course-timetable/release.ts`, `campus-room-registry/release.json`).
- No outdoor lux exists; dusk uses sun altitude and cloud (`time-of-day-lighting/index.ts`).
- Power cuts cannot switch off other owners' lamps (`night-light-rendering/index.ts`).
- Stale claims now return a result, and unknown names throw.
- Check 17's flight camera sat directly above Icon; moved (`campus.json`).

**Low**
- Marsland draws one pane row per storey (`city-facades.ts`).
- Dimmers above 1 are rejected (`photometry.ts`).
- Harness `when` needs `:00` seconds (`capture-harness/schema.mjs`).
- `compareReference` has no code.
- 135 retail blocks are by kind, not style (`campus.json`).

**NEEDS A RUNNING GAME**
- Terrain, trees or posts blocking any pose or fixed camera.
- Real entry and pane counts against 32,768 and 262,144.
- Cost of re-uploading both regions when static lights change.
- Update, GPU, clock-jump and frame times on laptop and phone.
- Matching glass, lawn and glow in one frame, and across model swaps.
- Averaging limits of 8/255 and 2%.
- Context loss and restart recovery.
- Look of tints, blinds and television, including the footage comparison.

Spec: `design\specs\window-light-at-night.md`
