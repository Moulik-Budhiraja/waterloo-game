**Checker:** passed ("Spec ready: 4 milestones"). **Length:** 9,660 words. All 12 checks and 4 milestones are kept. Everything was traced in code only; nothing was run.

**Serious**
- **Camera:** the player camera is 55°, and its pitch value is not its view angle. Checks 1, 3 and 8 are recomputed (`src/camera.ts`).
- **Setup C:** it faced a grey metal wall. It now has a new spot with real E5 glass (`src/eng-shell.ts`).
- **Glass list:** it came from building outlines. Drawn panes give 148 near and 121 far faces, not 224 (`audio-system/panes.ts`).
- **Near glass:** it writes no depth and already has a sun highlight (`src/buildings.ts`).
- **Breakable panes:** the draft missed that outside panes can already break (`damage-model/world.ts`).
- **Failures:** one setup error stops the map, and provider errors warn every frame (`feature-modules/index.ts`, exposure `binding.ts`).
- **Smoothing:** it is now kept per view; the hook passes no view name or time (exposure `glare.ts`).
- **Unbuilt items:** `ctx.get` cannot look them up, so I added a `connect` hook.
- **Checks 10 and 11:** they cannot run in the recorder, so they moved to their own scripts (`capture-harness/browser.mjs`).

**Medium**
- The shadow box follows the light, widens in flight and may hold moon shadows (`src/main.ts`).
- Snow has no direct-light hook (`surface-weather-layer/shader.ts`).
- "Settled" is a readiness name, not an event (`capture-harness/thing.ts`).
- Check 5's wide camera was below ground, and check 9's path hit a tree (map and collision data).
- Test controls now have delivery milestones. Dust, puff and shade positions are now given.
- Reduced motion skips the flight.

**Low**
- Pane "tilt" is an offset to the reflected vector (`src/graphics.ts`).
- Crown sizes already exist (`src/canopy.ts`), and leaves are drawn all year (`src/trees.ts`).
- Wind is now pinned, and the December yaw, `registerCost` fields and memory totals are corrected.
- Fog now weakens glare through `between` (`fog-and-mist.md`).

**NEEDS A RUNNING GAME**
- Whether the veil, beams, glass flash and snow look right at the chosen strengths.
- Frame cost: no baseline exists, so the 2 ms and 4 ms limits are unmeasured.
- Whether setups A, B and C are clear of objects missing from the map data.
- Whether separate beams reach the 1.5 contrast ratio in check 4.
- Whether the half-resolution shafts match the reference within check 9's limits.
- Snow coverage on the road and verge in check 8.
- Whether PAC and EV3 draw any reflective panes; neither records any today.
- Shader linking, and rebinding after a real context loss.
