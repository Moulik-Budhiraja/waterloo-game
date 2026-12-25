The checker passed ("Spec ready: 4 milestones") at 9,967 words. Only the spec was edited, and nothing was run in the game.

**Serious**
- Island crown contradicted the 0.120 m lift checks. Numbers and checks 1 and 4 are redone (`src/height.ts`).
- Curbs would climb onto the lifted lawn, to 0.228 m (`src/streets.ts`).
- `Ground.grade` clears earlier entries and `Plan` calls it once, so islands join that list (`src/layout.ts`).
- `npm run map` needs raw files not in the repository. The build now edits the committed `campus.json` (`tools/map.mjs`, `tools/world/paint-band.mjs`).
- Trees are planted after `reconstruct`, so the builder could not move them there (`tools/map.mjs`).
- Simulated `snowDepthM` never passes 0.05 m. Snowfall now comes from `weather-system` (`src/things/environment-state/index.ts`).
- Westcourt's two "exits" are its own sidewalks, so it has none. The Lion's Gate has two, not zero (`public/assets/campus.json`).
- Navigation announces no link changes, so the spec adds an event (`src/things/navigation/index.ts`).
- Check 4 used `drive` two milestones early. It is now in milestone 1.

**Medium**
- 78 curb lines cross road, not 49. Lines 0–777 must keep their index (`src/things/ground-surfaces/refresh.ts`, tests).
- Street patches have no holes (`tools/surfaces.mjs`).
- Guided residents cannot run or play hockey today (`src/crowd.ts`, `src/gestures.ts`).
- Perception sight stops at 40 m, but the shout needs 48 m (`src/things/perception/senses.ts`).
- Voices need recorded takes, so the shout is a caption (`src/things/voice-pipeline/index.ts`).
- Physics saves only cars and inventory items, so this item saves the net (`src/things/physics-and-ragdoll/cars.ts`, `throws.ts`).
- The 45 s page timer is native, so check 17 uses this item's own clock (`src/things/world-streaming/index.ts`).
- Ground triangles exceed 4,096 at three bulbs. The limit is now 6,144, or 16,384 for loops (`src/terrain.ts`).

**Low**
- The Lion's Gate falls 1.82 m, not 1.3 m (`public/assets/ground.bin`).
- Algonquin's island has a city hydrant (`campus.json`).
- There is no school calendar, so school days are a chosen rule (`src/things/game-clock/calendar.ts`).
- Harness gate names, the 8-camera limit and the test list are corrected (`tools/things/capture-harness/schema.mjs`, `package.json`).

**NEEDS A RUNNING GAME**
- Whether feet and the sedan cross the island lift and curb cleanly.
- Whether the sedan stops at the tree and the snow pile.
- Whether steering and lap times hold within 5%.
- Whether fences, poles or hedges block any camera pose.
- Current ground-cut use per tile against the 65,536 limit.
- Frame-time, draw-call and memory baselines.
- Whether every detail level stays within 2 of 255.
- Whether the crowd has room to draw both stand-in players.
