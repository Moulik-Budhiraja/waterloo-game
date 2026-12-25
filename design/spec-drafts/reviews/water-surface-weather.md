**Checker:** passed ("Spec ready: 7 milestones"). **Words:** 9,991. All 24 checks remain. Everything was traced in code or computed by script; nothing was run in the game.

File: `design\specs\water-surface-weather.md` (paths below are relative to the project folder)

**Serious**
- `windQA` has no `prepare`, and harness time never advances gusts: `src/things/wind-field/thing.ts`, `src/things/game-clock/live.ts`.
- Snapped frames skip feature updates, so `snap()` must settle everything itself: `src/main.ts`, `src/park-water.ts`.
- water-bodies and rain-rendering have no code. Milestone order is now stated, and a `dress` hook replaces per-body mesh access: `design/specs/water-bodies-system.md`.
- Parts were assumed to fail alone, but a setup error stops every feature: `src/things/feature-modules/index.ts`.
- The under-bridge rain check had no water to use; it now uses a test cover: `design/specs/water-bodies-system.md`.
- Rings were expected from Quay but fade out within 8 m; new camera poses added: `design/specs/rain-rendering.md`.

**Medium**
- Silver Lake needs its exact spillway vertices, `surfaceNoise`, night lighting and wind receiver: `tests/park-spillway.test.mjs`, `src/park-water.ts`, `src/things/wind-field/water.ts`.
- `silverView` bounds are fixed to Silver Lake: `src/park-water.ts`. Glass mirrors are separate: `src/eng-court.ts`.
- Pinned or steady wind has no gust bands: `src/things/wind-field/index.ts`, `field.ts`.
- Columbia's middle is 90.7 m from shore, not 111.0, because of its island: `public/assets/campus.json`.
- The performance check now uses an ordinary page, because the harness replaces `performance.now`: `src/things/capture-harness/browser.mjs`.

**Low**
- Reflector memory corrected; total is 4.81 MiB: three r180 `Reflector.js`, read online.
- Leaf window is 10 calendar days, not 240 hours: `src/things/seasonal-phenology/index.ts`.
- Largest fetch is 344.4 m: `public/assets/campus.json`.
- Mirror cutoff speeds are about 8.4 and 8.6 m/s, and the gust ceiling is 10.47 m/s: recomputed from the spec's formulas.
- Refill, tile and leaf costs are now marked not timed.

**NEEDS A RUNNING GAME**
- The look of calm water, ripples, cat's-paws, leaf rafts, rings and ice.
- Whether trees or banks block the named views.
- Whether shader gusts match the CPU wind closely enough.
- Whether the planar-to-probe fade is free of a visible jump.
- Normal versus supersampled picture differences.
- All frame times, the refill batch size, and actual GPU memory, including depth format.
