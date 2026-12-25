The checker passed ("Spec ready: 5 milestones"). `design\specs\interior-daylight.md` is now 9,660 words. All 17 checks and 5 milestones remain. Everything was traced in code, nothing was run in the game.

**Serious**
- Light formula applied sun, sky and ground strength twice: `src/things/time-of-day-lighting/index.ts`.
- Lamp model covered only unbound rooms. All 344 levels that build have LIGHT bulbs, so night lights take them over at constant output: `night-light-rendering/live.ts`, `src/lighting.ts`.
- E7 roof panes are 60 cd bulbs, not lamp-map emitters: `src/eng-atrium.ts`, `src/mesh.ts`.
- Removing false daylight would dim resident sight; hook added: `perception/scene.ts`.
- "Stop with a clear error" would stop every feature: `feature-modules/index.ts`.
- Harness pins the clock, so checks 5 and 12 never advanced: `game-clock/live.ts`.
- Clock skips have no cloud cover: `game-clock/live.ts`, `src/main.ts`.
- Check 2's camera was behind a solid wall: `src/room.ts`.

**Medium**
- Room load distances were wrong (Hagey Hall is 42/32 m), and nothing waits for room readiness: `src/interiors.ts`.
- Check 5 measured inside the centre mullion's shadow and ignored the head bar; recomputed: `src/room.ts`.
- Added the 16-sampler limit: `src/graphics.ts`.
- The 24-map limit is soft, and mipmaps were uncounted. Totals are now 39.57 and 15.57 MiB: `src/lighting.ts`.
- File faults and context loss cannot use the normal harness route: `tools/things/capture-harness/run.mjs`.
- No room lamp switch was found, so check 14 was rewritten.

**Low**
- `roomResponses` is a map, not a function: `src/lighting.ts`.
- `opening` also returns `degraded`: `ambient-light-and-occlusion`.
- Live door calls named: `door-handling/providers.ts`.
- Harness does not set reduced motion; cloud .5 needs a fixture: `run.mjs`, `environment-state`.
- Cost registration added: `performance-budget/index.ts`.
- Sun-shadow calls can return pending: `design/specs/sun-shadows.md`.

**NEEDS A RUNNING GAME**
- Cost of a full redraw, the uncapped skip frame and the filter.
- Actual sampler count and shader compilation on Metal.
- Whether loose furniture, trees or Hagey Hall's own wings shade the measured points.
- Whether the Dana Porter, Nuri and E7 views are clear.
- When bound lamps visibly overtake daylight.
- Whether late rooms visibly show the old shader.
- Resident sight after the lamp maps are regenerated.
- Records for OPT 2 and CCGG 1, which did not build here.
