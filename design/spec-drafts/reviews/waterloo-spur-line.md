The checker passed ("Spec ready: 8 milestones"). The spec is 9,975 words and still has 27 checks. No game, browser or Blender was run; I read code and ran Node scripts on map and survey data.

**Serious**
- Harness `record` cannot call page functions, so most checks could not run. Milestone 1 now delivers its own `check.mjs` (`capture-harness/schema.mjs`, `run.mjs`).
- The normal player cannot enter another `Physics`. The test scene now has its own ground, player and camera (`src/main.ts`, `src/physics.ts`).
- Live perception never covers the test scene. The witness check now uses the isolated QA perception (`perception/thing.ts`).
- All closed ground is outside today's playable edge, so no stay can happen there yet (`src/geo.ts`).
- Parked cars hid the track from EDGE-WALK. It moved to (1,361, 645) (`campus.json`, `src/camera.ts`).
- `Ground.grade` replaces every campus grade, so its use is removed (`src/height.ts`).
- Surface codes are baked, so `enable(false)` cannot restore them. Checks 3 and 24 changed (`ground-surfaces/refresh.ts`).
- World streaming waits for `stage`, so it must return at once and never throw (`world-streaming/index.ts`).

**Medium**
- Track drawn with `site.add` vanishes 182–211 m from the player (`src/site.ts`).
- ION's stone shoulder covers the Spur's first 40 m, and ION's track ends beside S117 (`src/rail-bed.ts`, `src/rail-line.ts`).
- Ground parts belong in `corrections.mjs`, and stone needs a `floorType` rule (`src/sound.ts`).
- The feature context has no `site` (`feature-modules/index.ts`).
- Perception events have no `notice` field (`perception/index.ts`).
- The reload check now uses flush, stop and restart (`src/main.ts`).
- Check 18 used a car that only arrives in milestone 7 (the draft itself).

**Low**
- S0 is 17.3 m outside the edge, not 14 (`src/geo.ts`).
- Ground codes under the Spur are 2 and 5, not 1 (`cover.bin`).
- Joints total 673, not 672, and the smallest tie gap is 0.2278 m (recalculated).
- The steepest northern grade is 1.07% (saved survey profile).
- Material names are `metals` and `wood` (`material-library/catalog.ts`).
- Damage events arrive as an array (`damage-model/model.ts`).

**NEEDS A RUNNING GAME**
- Whether trees, trams or moving cars block EDGE-WALK or SQUARE-WIDE
- Whether the test scene's second player, camera and hidden live scene work together
- How the Spur meets ION's shoulder from S0 to S40.5
- Whether the far end of the line shows in LIMIT-WIDE
- Reduced-detail picture differences
- Frame time, triangle and draw counts; no baseline exists
