**Checker passed:** `Spec ready: 5 milestones`. **Word count:** 9,984. All 16 checks, 5 milestones, edge cases and hooks are kept or replaced. Everything was traced in code and Node map data only.

**Serious**
- Still cars given a `parking` key could be stolen, damaged and saved. They now have none, like the raised-deck cars (`src/connections.ts`, `src/city-state.ts`, `src/stalls.ts`).
- Still cars could pop in, because parked cars draw to 206 m, not 93 m. The add and remove rule is rewritten (`src/motors.ts`).
- The clock is pinned in harness cases, so "run the clock" checks could not pass. Added `dropQA.run` (`game-clock/live.ts`).
- One feature cannot be switched off alone. Added `dropQA.enable` and caught faults (`feature-modules/index.ts`).
- The Amos Avenue at Keats Way guard post is outside the playable edge, so one post is in play, not two (`src/geo.ts`).
- Car trips were counted twice. They now use `request` only (`traffic-population-mix.md`).

**Medium**
- `dutyAt` was called pure but remembered past weather. It now tests the last 11 minutes (`weather-system/index.ts`).
- Today's curb is drawn only, with no step underfoot (`src/physics.ts`, map data).
- Placement data refuses end-dated rows, undated sources and extra confidence labels (`placement-data/decode.ts`).
- Distances mixed the main door and the front walk. A `gate` point now sets them all (`campus.json`).
- The 08:28 scene showed three buses when only one was due, so it is now 08:24. Bus waves are generalised, and Keatsway's five buses are `unplaced` (draft arithmetic).
- The shared school-day function does not exist yet (`collector-streets.md`).
- Milestone 2 waits for the unbuilt curb and marking services (their specs).
- Traffic hands over street by street, because Amos Avenue and Hiawatha Drive have no lanes (`campus.json`).

**Low**
- The Keats Way lane gap is 3.19 to 3.60 m, and its preferred street is clipped to the playable edge, with 31 places (map data).
- Added a verge tree and a gap in the drawn curb at Centennial (map data).
- Added the `school` duty and map icon the draft missed (`resident-model/index.ts`, `map-icon-set/catalogue.ts`).
- Named the snow control (`environment-state/thing.ts`).

**NEEDS A RUNNING GAME**
- How the pad, still cars and jam look in every view.
- All frame times, draw calls and triangle counts.
- Whether the hidden-car rule ever shows a car popping in.
- Whether both detail levels stay within 2 of 255.
- Whether snow covers the pad.
- Whether faults and restarts leave the rest of the game running.
