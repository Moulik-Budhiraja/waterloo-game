The checker passed ("Spec ready: 6 milestones"), and the word count is 9,956. I only traced code and ran Node calculations. Only `design/specs/stormwater-ponds.md` changed.

**Serious**
- Rain ramps are smoothstep, not linear. Formula, table and dependent checks redone (`src/things/weather-system/flow.ts`).
- Ground heights load by page, so volume tables must be baked offline (`src/things/world-streaming/ground.ts`).
- An unknown `ponds` layer publishes last, and one slow load stalls the whole move (`src/things/world-streaming/index.ts`).
- One setup error stops every feature and rolls back the map (`src/things/feature-modules/index.ts`, `src/main.ts`).
- Walkers come from packed records and never leave. Loops need a build step, and "1 to 3 laps, then leaves" is only stored for now (`src/paths.ts`, `src/things/world-streaming/local.ts`).
- Levels couldn't be repeated in tests because the weather seed is random. Checks now use a new fixture (`src/things/weather-system/climate.ts`, `src/things/capture-harness/thing.ts`).
- The pipe is 163 mm deep only in steady rain, and 91 mm at the pond's peak.
- No offline preview exists. Milestone 6 now builds one.

**Medium**
- Unbuilt services were described as existing: terrain, fences, prop instancing, population.
- The survey's empty outlet layer belongs to its owner. Ponds now publish their own (`src/things/placement-data/service.ts`).
- Weather `subscribe` fires every frame, and the plan cache holds 10 days against a 15-day walk (`src/things/weather-system/index.ts`).
- Water lists fill before features start (`src/physics.ts`, `src/sound.ts`, `src/hud.ts`), and eight `wet` readers were missing.
- Residents see 25 m only in clear daylight (`src/things/perception/senses.ts`).
- Voice accepts only listed consumers (`src/things/voice-pipeline/consumers.ts`).
- No daily mean temperature is published (`src/things/temperature-and-comfort/index.ts`).

**Low**
- Peak is at 3.64 h, not 3.7.
- Rims are 3.022 and 4.875 (`public/assets/ground.bin`).
- Pixel counts and shore distances recomputed.
- Settling Pond loop is about 638 m (`public/assets/campus.json`).
- Budgets are labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- Water pixel counts with real trees and plants.
- Walking into and out of the water, and the island exception.
- How the shoreline, wet band, straw line and ice look.
- Whether seven loop walkers look natural and join smoothly.
- Triangles, draw calls, 0.2 ms cost and memory counts.
- Detail switching within 1 of 255.
- Pipe sound levels.

**Still open**
- The forebay berm check needs `stageTerrain`, which is unbuilt.
- `water-bodies-system` has no spec yet.
