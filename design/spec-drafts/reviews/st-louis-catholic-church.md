The checker passes ("Spec ready: 7 milestones") at 9,982 words. I corrected `design\specs\st-louis-catholic-church.md` by tracing code only; nothing was run in the game. Paths below are relative to the project folder.

**Serious**
- Checks 11 to 14 waited on a clock the harness pins. They now use one case per time, a clock-run option or review-mode skips (`src/things/game-clock/live.ts`).
- Start times with seconds, a 75° view and look-at poses are impossible in a case, and it aborts on reload (`tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/browser.mjs`).
- Only `crowd.selected` can be spoken to, and seats have no removal call. Milestone 7 adds a provider. The phone drops to 8 near residents and 12 walkers (`src/crowd.ts`).
- No shared service clears a building in a panic, so milestone 7 delivers one (`src/crowd.ts`).
- The register treats the convent as a public weekday office (`tools/things/landmark-register/city.mjs`).
- The gym needs a row, crosswalk entry, category and service, not a mention (`tools/things/landmark-register/city.test.mjs`).

**Medium**
- The church needs three asset sections and the sanctuary five (`src/things/asset-pipeline/index.ts`).
- `mask()` clears only one building's area, so the review adapter must extend it (`src/things/exterior-door-family/qa.ts`).
- Door stock rejects the church pair's size (`src/things/exterior-door-family/fit.ts`).
- Stairs cannot be added to the ground service, so snow would miss them (`src/things/ground-surfaces/index.ts`).
- Wind and snow depth need the environment fixture (`src/things/environment-state/thing.ts`).
- Lamps must be registered for residents to see indoors (`src/things/night-light-rendering/thing.ts`).
- Office summer hours and holiday breaks need dated exceptions (`city.mjs`).

**Low**
- `status` needs a service name (`src/things/landmark-register/`).
- Skipped bells must not replay (`src/things/game-clock/index.ts`).
- Broken panes must re-register with the same key (`src/things/damage-model/parts.ts`).
- Hooks now name their milestone and reject unknown names.
- The pew-sitting provider is assigned to milestone 5.

**NEEDS A RUNNING GAME**
- Stage height S, and whether the review site is clear of trees and sightlines.
- Whether the clock-run option advances correctly in a harness case.
- Real triangles, draws, texture memory and frame times on laptop and phone.
- Whether 18 or 12 walkers clear the church in the calculated times without blocking.
- Detail-level image matches, interior light, and bell and reverberation sound.

Two things are still open outside the game: the photograph camera fits, and the Fit Club break's start date, which I did not find. Milestone 1 must look for that date, or use 24 December marked `inferred`.
