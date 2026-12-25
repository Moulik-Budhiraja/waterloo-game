The checker passes and the spec is 9,994 words. All 29 checks and 9 milestones remain. Everything was traced in code; nothing was run.

Spec: `design\specs\cyclist-traffic-behaviour.md`. Proof paths below are relative to the project folder.

**Serious**
- `traffic.signals` only accepts a driver. Riders now use `aspect`, `detect` and `observe`: `src/things/junction-control-and-signal-timing/network.ts`.
- Cars treat a cycling player as a pedestrian and never pass: `src/traffic.ts`.
- No resident trips exist. This item now makes them, and fallback riders are not saved: `src/things/resident-model/index.ts`.
- The host creates and steps the feature, not `main.ts`; startup and fault rules added: `src/things/feature-modules/index.ts`.
- The LESTER left turn had no street at s = 280. It is now Hickory at s = 250: `public/assets/campus.json`.
- Missing hooks and milestone order are now stated: `design/specs/traffic-driver-ai.md`, `design/specs/vehicle-enter-and-exit.md`.

**Medium**
- No posted speed limits or 280 trail rows in today's data: `campus.json`.
- The ERB curb is 2.10 m, not 2.17, so the shift is 1.85 m and in-lane clearance 0.65 m: `campus.json`.
- Two wide cameras: check 17's was inside a house, and LESTER's needed moving with the turn: `campus.json`.
- Horns carry no target, and looking back needs a turned pose: `src/things/perception/senses.ts`.
- Off-screen units cannot ride: `src/things/offscreen-city-simulation/types.ts`.
- ERB-STOP uses site `CTR7093`, green at 36.0 s: `src/things/junction-control-and-signal-timing/layout.ts`.
- The existing traffic tests cannot hold riders: `tests/traffic.test.mjs`.
- Dates, snow and reload steps corrected: `src/things/capture-harness/browser.mjs`.

**Low**
- 72% is of hours, not days; 0.05 m is 0.21 pixels, not 0.24 (arithmetic).
- Riders cannot be talked to or spread gossip: `src/main.ts`, `src/things/reputation-and-gossip`.
- Time limits are now labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Whether trees, houses or terrain block the camera views, especially ERB, LESTER, LANE and ERB-STOP.
- Whether a raised arm is readable from the LESTER wide camera, up to about 70 m away.
- Today's frame time on Ralph, then the 0.4, 1.0 and 5 ms limits.
- Whether 24 riders look right, and whether reduced rules look the same.
- How passes, flinches and door crashes look, once their milestones exist.
