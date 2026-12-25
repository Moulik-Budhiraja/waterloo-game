The checker passed ("Spec ready: 3 milestones"). The spec is 9,224 words. All 13 checks were traced in code; none was run in the game. I replayed the fixture numbers with the game's modules in Node.

Spec: `design\specs\weather-transitions.md`. Proof files are under `src\`.

**Serious**
- Test controls used a pinned clock, which never builds ground history. They now drive the committed clock (`things/surface-weather-layer/service.ts`, `things/game-clock/live.ts`).
- The new environment slot would have put outdoor wetness and snow into rooms and porches (`things/environment-state/service.ts`).
- Ground rows started from the wrong instant after a preview or failed skip (`things/surface-weather-layer/service.ts`).
- The slot and front readers would have thrown by calling back into the environment (`things/weather-system/index.ts`).
- "Weather absent" and single-feature restart cannot happen; a setup error stops everything (`things/feature-modules/index.ts`).

**Medium**
- Park water and the weir treat wet ground as falling rain, so both need edits (`park-water.ts`, `park-weir.ts`).
- The 64-row shader limit was missing, as was the uncut winter history: up to 7,475 rows (`things/surface-weather-layer/render.ts`, `winter.ts`).
- Fault, interrupt and seed controls were assumed; they are now deliverables (`things/game-clock/index.ts`, `things/weather-system/capture.ts`).
- Checks 6 and 10 timed inside a page with a replaced clock (`things/capture-harness/browser.mjs`).
- Flight checks relied on the environment revision, which rises as tiles load (`things/environment-state/service.ts`).
- Check 13 read unloaded tiles and local drying times (`things/environment-state/geometry.ts`).
- Fog humidity would still have jumped (`things/weather-system/sample.ts`).

**Low**
- Added real flight timings, short trips and reduced motion (`aerial.ts`).
- Added missing ground readers (`light-rail.ts`, `things/ambient-light-and-occlusion/thing.ts`).
- Added `walk.transitionQA` to the change list (`main.ts`).
- Removed "capture case quad" as a setting (`tools/things/capture-harness/schema.mjs`, in the repo root).
- March last-flake depth is now "about 0.0063 m" (`things/surface-weather-layer/winter.ts`).

**NEEDS A RUNNING GAME**
- Per-step cost against 0.2 ms, and rebuild cost against 100 ms, on Ralph. The old computer took 272 ms and 101 ms outside the game.
- Whether the shortened winter history keeps sampling cheap enough.
- Image checks at Q and E: dark path, white lawn, dry canopy paving, and pixel matches.
- No white frame or sky change during a flight, and a clean cancel.
- How the lake and weir look after their edits.
- Whether existing game events interrupt the long test skips.
- Whether the chosen front and drying times feel right.
