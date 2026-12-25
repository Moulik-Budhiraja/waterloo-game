The draft at `design\specs\waterloo-collegiate-institute.md` is corrected. The checker passed ("Spec ready: 9 milestones") and the word count is 9,946. All 30 acceptance checks remain; none has been run, only traced in code.

**Serious**
- The harness pins the clock and allows no mid-take calls or reloads. Such checks now use a separate Playwright script, `play.mjs` (`src/things/capture-harness/browser.mjs`, `src/things/game-clock/live.ts`).
- Indoors without a light map, staff see only 4 m. Rooms now need exported light (`src/things/perception/scene.ts`, `senses.ts`).
- One failed setup stops the whole map; fallbacks and check 25 rewritten (`src/things/feature-modules`).
- Check 26's car started inside a portable; moved, and the damage recomputed (`src/things/damage-model`).
- The register never reports the school open without a public zone (`src/things/landmark-register/operations.ts`).
- Steps had no walkable support (`src/layout.ts`).
- The map build never makes schools enterable (`tools/map.mjs`, line 171).

**Medium**
- Bells could ring for skipped time (`src/things/game-clock/index.ts`).
- Check 3 was too short and faced the wrong way (`src/things/player-controller/drive.ts`).
- Check 17's view was blocked by the balcony; check 18 needed a crowd from a later milestone (the draft's own plan).
- The events calendar cannot take new events through `register` (`src/things/events-calendar/index.ts`).
- Repairs are never scheduled for you (`src/things/damage-model`).
- The harness has no storm sky (`src/things/environment-state/index.ts`).
- Students and staff cannot hold conversations (`src/crowd.ts`).
- Snow clearing takes one owner for the whole map (`src/things/surface-weather-layer/service.ts`).
- The changed-file list missed several files, including `src/main.ts` and `src/sound.ts`.

**Low**
- Room loading ranges and level numbering (`src/interiors.ts`).
- No gravel material (`src/things/material-library/catalog.ts`) or crushed-stone footstep (`src/sound.ts`).
- Hazel Street crossing position (`public/assets/campus.json`).
- Missing users of the edge (`src/park-choice.ts`, `src/park-gym.ts`, `src/park-stadium.ts`).

**NEEDS A RUNNING GAME**
- Sight lines past trees, wires and signs at every pose
- Entrance and finishes against the photograph and aerial
- Bell loudness and the crushed-stone sound
- Frame time, draws, triangles and textures against the budgets
- Whether figures or detail visibly pop
- Actual indoor light values
- How the car deforms and stops at the gym wall
- Whether snow is drawn clear on the paths
- Clearance at the portables near check 13's pose
