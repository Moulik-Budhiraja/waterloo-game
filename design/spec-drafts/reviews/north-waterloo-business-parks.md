The checker passed ("Spec ready: 7 milestones"). The spec is 9,965 words, with all 23 checks, 7 milestones, edge cases and hooks kept. Only `design/specs/north-waterloo-business-parks.md` was edited. Everything was traced in code; nothing was run.

**Serious**
- The game cannot hold a player at these sites (`src/physics.ts`, `src/things/world-streaming/index.ts`). I specified a separate page with a shifted scene, plus an in-game soccer-field kit for doors, damage, hiding and reloads.
- Going live needs a larger circle, not just a provider (`src/geo.ts`).
- `profile` cannot test a dock berth (`semi-trucks-and-trailers.md`). This item now does its own fit test.
- Powered doors accept only one height, and a bad door refuses the whole batch (`exterior-door-family/fit.ts`, `index.ts`).
- Touching shifts merge, so the 15:00 change would never fire (`game-clock/schedule.ts`).
- A church at 50 Northland and a clinic at 490 Dutton were missed. `attach` binds no doors (landmark-register data and code).

**Medium**
- Damaged parts are already saved elsewhere, and damage is only points (`damage-model/model.ts`, `parts.ts`).
- Release functions die on reload, so I added `clearState`. I also added the missing `reserveDock`; unknown kinds now throw.
- Milestone 1–3 checks relied on later plates, hours and unit states. I moved or rewrote them.
- Municipal signs only (`sign-face-generator/catalogue.ts`), fixed text list (`localized-text-system/messages.ts`), no gravel, roof or painted-block materials (`material-library/catalog.ts`).
- `src/main.ts` and `messages.ts` need edits; the draft said none.
- Piller's counted both shifts at once. Peak is now 4,365 people and 3,710 cars, using a chosen 60% first shift.

**Low**
- "Hand chain" became Release and a 16-second lift (`operator.ts`).
- The Descartes wall is 4.60 m above ground, 4.45 m above the floor.
- `supportY` answers nothing outside the circle, so rows need absolute heights (`placement-data`).
- Civic Holiday is not a clock holiday (`calendar.ts`).

**Not verified:** no map or lidar extract for this item was found locally, so I checked coordinates, footprints and roof heights by arithmetic only.

**NEEDS A RUNNING GAME**
- Whether the shifted page works with the game's walker, sky and lamps.
- Kit layout, sedan impact speeds and the hiding probe.
- Badge door, power cut and reload behaviour.
- Frame time, triangles, draws and detail changes (limits are chosen, not measured).
- All 23 views, and whether families look distinct.
