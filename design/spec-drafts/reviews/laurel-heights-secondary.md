The trace of `design\specs\laurel-heights-secondary.md` is finished. The checker passed ("Spec ready: 6 milestones") at 9,991 words. Everything was traced in code only; no check was run in the game.

Paths below are relative to the project folder.

**Serious**
- Closures: holidays go in `hours.exceptions`; `change` takes serials 1, 2, 3, not dates (`src/things/landmark-register/history.ts`, `hours.ts`).
- The capture harness rejects poses at this site, so the school script opens its own page (`tools/things/capture-harness/schema.mjs`).
- Test controls moved to `window.schoolQA` (`src/things/capture-harness/thing.ts`).
- Timed checks need 1/60 s steps (`src/things/feature-modules/index.ts`).
- The bench must answer `session.supported` (`src/main.ts`).
- The walk-limit file list was incomplete (`src/physics.ts`, `src/travel.ts`, `src/things/world-streaming/ground.ts`).
- Checks 7, 13, 16 and 17 could not pass or be set up, so they were rewritten (`src/things/damage-model/model.ts`, `src/shelter.ts`, `src/things/world-streaming/index.ts`).
- No staff resident can ask the player to leave; a notice and the intercom do (`src/crowd.ts`, `src/connections.ts`).

**Medium**
- Front door size and locking, and the 3.6 m shop doors, did not fit installed stock (`src/things/exterior-door-family/fit.ts`, `index.ts`).
- School walls and inside doors move to `room-kit` (`src/things/interior-shell-kit/plan.ts`).
- New bookings need a new calendar hook (`src/things/events-calendar/index.ts`).
- Register needs second-part and zone support (`tools/things/landmark-register/city.mjs`).
- Cancelled booking dates are now saved (`src/things/landmark-register/history.ts`).
- Ice grip needs an unbuilt item (`src/things/player-controller/requests.ts`).
- Openings load their own rooms (`src/things/level-of-detail/index.ts`).
- "Graphics time" became "Added frame time" (`tools/things/performance-budget/pairs.mjs`).
- Reload does not restore the player's place (`src/things/world-streaming/ground.ts`).
- From the spec itself: snow check moved to milestone 6, missing bollards placed, checks 9 and 15 corrected.

**Low**
- From the outline and `queue/runs/lhss-px.mjs`: emblem and "650" heights, step drop, room extents, and view pixels.
- Check 5, 12, 14 and 21 details corrected.
- Navigation, voice, caption and damage hooks named; crowd limits sourced (`src/crowd.ts`).

**NEEDS A RUNNING GAME**
- Final view positions, and whether trees, stones or the sign block views A, C and D
- Frame time, memory and draw counts
- The 1-of-255 detail match
- Walking the steps, stairs and doorways, and whether the 8 s door release is long enough
- Likeness to the panorama and library photo
- How snow settles on the trellis and near the canopy
