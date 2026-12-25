The checker passes ("Spec ready: 7 milestones") at 9,998 words. All 23 checks and 7 milestones remain. I edited only `design\specs\writing-and-notes.md`. Everything was traced in code; no check was run in the game.

**Serious**
- One setup error stops every feature and the map: `src/things/feature-modules/index.ts`
- Gossip cannot carry notes, so this item relays them itself: `src/things/reputation-and-gossip/index.ts`
- Only selected crowd residents and Nora can be talked to: `src/connections.ts`, `src/neighbours.ts`
- `print` sight stops at 5 m and light can be 0: `src/things/perception/index.ts`
- Inventory has no note kinds, and `take` can mark theft: `src/things/inventory-and-ownership/graph.ts`, `rights.ts`
- Observation fields corrected; role residents list `English`, not `en`: `src/things/resident-model/index.ts`, `live.ts`
- Test setup: `when` ending in `Z` is refused and mouse movement is blocked: `tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/browser.mjs`

**Medium**
- Snow depth stops at 0.05 m, so snowfall is now summed here: `src/things/surface-weather-layer/winter.ts`
- No class schedule: `src/things/uw-course-timetable/release.ts`
- Nothing publishes the dishes topic: `src/things/messaging-backend/`
- Escape opens the map: `src/input.ts`; a second input filter throws: `src/things/ui-framework/thing.ts`
- No separate wipers: `public/assets/*.glb`
- The player gets only the driver's seat: `src/driving.ts`
- Standing talkers overlapped the Arts Quad fixtures: `src/crowd.ts`
- Only two homes and one vehicle are placed: `public/assets/population.json`

**Low**
- `gust` is a 0–1 pulse, not a speed: `src/things/wind-field/index.ts`
- The existing car wash reports nothing: `src/yard-life.ts`
- Board and fridge details: `src/quantum-classrooms.ts`, `src/west-jerome-residence.ts`
- Budgets recalculated: 95,908 triangles, 9 draw calls, 55.4 MB
- Fallback slab paving must be 1.5 m wide, not 1.0 m, to fit its panel (geometry, not code)
- To meet the word limit, I removed minor references (including Post-it, mobiForge, Quora and 80.lv) and some worked examples

**NEEDS A RUNNING GAME**
- Whether the Community Kitchen window is visible, fogs convincingly and has clear camera views
- Whether light at the kitchen fridge and QNC 1506 board allows reading
- Whether car bodies already show a drawn wiper
- Hand reach and pose at boards, windshield, ground and car seat
- Baseline frame time, draw calls, texture memory and save time
- Inventory load time with 2,000 notes
- Whether 60 sidewalk panels at least 1.5 m wide exist (needs the audit script, not yet built)
