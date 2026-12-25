The corrected spec at `design\specs\bluevale-collegiate.md` passes the checker (7 milestones, no errors). It is 9,986 words and keeps all 27 checks. Everything was traced in code only; no check was run.

Unless noted, proof files are under `src/things/`.

**Serious**
- Damage points and the repair steps were wrong: `damage-model/parts.ts`, `model.ts`.
- Steel pairs and the 3.60 m overhead door do not exist in the door family. Eight doors are now fixed leaves: `exterior-door-family/fit.ts`.
- Register zones would have closed the grounds with the office, and the school never reads as open today: `landmark-register/operations.ts`.
- "Other rows import unchanged" could not pass, because the digest changes in every row: `tools/things/landmark-register/import.mjs`.
- An error in `setup` stops the whole game, and absent features cannot be looked up. I added `replace(group)`: `feature-modules/index.ts`.
- Bells must wait for the clock receipt, and a pinned clock sends no events: `game-clock/schedule.ts`, `live.ts`.
- Snow clearing does not exist. Milestone 7 now delivers it, and its check no longer uses a global pin: `surface-weather-layer/service.ts`.
- The boundary test assumed a plain 1,300 m circle: `src/geo.ts`.

**Medium**
- `room-plates` serves only campus rooms: `room-plates/index.ts`.
- The bell caption defaulted to a bicycle bell: `subtitles-and-captions`.
- Decibels and lumens are not game units: `audio-system/graph.ts`, `night-light-rendering/photometry.ts`.
- The inspection page must supply its own ground heights and map pages: `src/height.ts`, `world-streaming`.
- All ten entrances must be marked inferred, and a fourth register test was missing: `tools/things/landmark-register/city.mjs`.
- The foyer camera missed most of the tables, and the entrance bays contradicted the door positions: recomputed from the outline.
- The performance check needs a calibrated session, and no reference phone is available: `performance-budget/index.ts`, `design/guides/curator.md`.

**Low**
- Wear names: `material-library/catalog.ts`.
- Sign fixtures and letter-board type: `sign-face-generator/owners.ts`.
- Missing `requires` names, and the `asset.mjs` path.
- The two-person door wait is now labelled as chosen: `door-handling`.

**NEEDS A RUNNING GAME**
- How much of `src/main.ts` the inspection page can reuse
- Whether camera views are clear, and the match to the panorama and aerial
- Bell loudness and door-light appearance
- Whether a 12 m bus fits the loop
- Time and save size for clearing about 2,000 apron snow cells
- Frame time, memory, draws, and pixel differences between detail levels
- Ramp and track walking on the page's ground
