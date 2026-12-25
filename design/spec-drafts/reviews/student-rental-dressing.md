The checker passed ("Spec ready: 5 milestones") and the spec is 9,994 words. Everything was traced in code; nothing was run or seen. I edited only `design\specs\student-rental-dressing.md`. `git status` refused to run (folder ownership), so I couldn't confirm that with git.

**Serious**
- Page reload aborts a capture; checks now use the in-page restart: `tools/things/capture-harness/run.mjs`, `src/main.ts`
- Capture time is pinned, so scheduled changes never fire; date checks rewritten: `src/things/game-clock/index.ts`
- One setup error stops every feature and the map: `src/things/feature-modules/index.ts`
- A failed `accepts` locks the whole save record: `src/things/save-state/store.ts`
- No room-light state exists; windows are painted from a seed: `src/city-windows.ts`
- Sign generator cannot print notices: `src/things/sign-face-generator`
- No inventory reservations: `src/things/inventory-and-ownership`
- The 87 houses have no residents to clear up, react or talk: `public/assets/population.json`
- Theft gets no reaction: `src/things/perception/actions.ts`, `src/city-state.ts`
- Walking does not kick or push objects: `src/things/physics-and-ragdoll/service.ts`
- Pickup covers only phone, orders and pack: `src/things/held-props-and-grips/loose.ts`
- Milestone 5 needs the unbuilt `student-lodging-houses`; 1–4 use a bridge list: no such spec in `design/specs`

**Medium**
- Missing term phase, unknown other-school calendars, wrong recycling date: `src/things/game-clock/calendar.ts`
- Hazel walk was in the road; 180 m view blocked by a tower: `campus.json`
- Couch height and tilt: `ground.bin`
- Nonexistent porch, railing and working doors: `src/city-homes.ts`
- Flag proportions: `src/west-flags.ts`
- Far plane is 1,250 m: `src/camera.ts`
- Forecast gives only storms: weather-system code
- Wrong lot query name: `design/specs/residential-lot-layout.md`
- Slow listeners now queued, unknown kinds refused, limits labelled chosen, save size restated: design corrections, no single proving file

**Low**
- Household source file: `public/assets/population.json`
- Can mass: `src/things/food-and-drink-items/catalogue.ts`
- `calendar()` arguments: `src/things/game-clock/calendar.ts`
- Capture case fields: `tools/things/capture-harness/run.mjs`
- 20 kg is a total carry limit: `src/things/inventory-and-ownership`
- House filter and triangle totals recounted: `campus.json`

**NEEDS A RUNNING GAME**
- Look of window brightness and the 6 mm covering
- Whether a restart mid-capture settles
- Notice legibility at 1 m
- Camera poses clear of live traffic and people
- Feel of kicking, pushing and couch contact
- Visible detail changes
- Frame time, draws, memory and save size on both devices
