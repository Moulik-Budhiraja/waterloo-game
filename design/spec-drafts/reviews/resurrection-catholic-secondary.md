The checker passed: "Spec ready: 8 milestones". The spec is 9,991 words by `wc -w` and still has all 30 checks. Everything was traced in code only; nothing was run or seen.

File corrected: `design\specs\resurrection-catholic-secondary.md`

**Serious**
- Sign-in could not work. Talking needs `crowd.selected`, 2.4 m and facing, and no staff bodies or "visiting" choice exist. Milestone 5 now adds them (`src/crowd.ts`, `src/connections.ts`).
- Glass blocks sight today, and unmapped rooms read as dark. Milestone 5 now registers a scene (`src/things/perception/scene.ts`).
- Nothing receives a police call. It is now a published event (`src/response.ts`).
- Player position is not saved, so check 17's reload was impossible (`src/main.ts`).
- A `setup` error stops every feature (`feature-modules/index.ts`).
- The register had no public zone, so the school was never open. Entrance kinds, parts and rebuild steps were also wrong (`landmark-register/operations.ts`, `city.mjs`, `import.mjs`).

**Medium**
- The gate name was invalid, and `when` takes whole minutes only (`capture-harness/schema.mjs`).
- `damage-model` does not schedule repairs (`damage-model/model.ts`).
- Snow clearing allows one writer (`surface-weather-layer/service.ts`).
- Saved fields and `requires` were incomplete (`feature-modules/storage.ts`).
- Existing field and court records were missed (landmark register catalogue).
- Two exits, a crossing, a portable, two rooms and check 11's camera were misplaced (site-frame arithmetic).
- `walk.info()` gives only a smoothed frame time, so check 28 records its own (`src/main.ts`).

**Low**
- The rounded outline gives 9,835 m², so check 1 uses unrounded map data.
- The entry drive is 174.3 m, not 174.4 m.
- Check 8's camera is behind the kerb. No school bus exists, so it uses test bodies.
- Car "deforms" is now panel condition (`damage-model/transactions.ts`).
- Counter, tree and cafeteria opening positions were missing and are now chosen.

**NEEDS A RUNNING GAME**
- How much of `src/main.ts` the inspection page can reuse.
- Baseline frame times, and whether the 2.0 ms, 4 ms and 74/60 m limits hold.
- Whether atrium light quality reaches 0.111.
- Whether every camera view is clear and composed as described.
- Whether the car visibly dents and stops at the portable.
- Bell loudness and room echo.
- Whether the full and reduced detail views match.
