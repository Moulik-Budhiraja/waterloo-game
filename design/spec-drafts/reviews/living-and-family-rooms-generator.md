The checker passed ("Spec ready: 5 milestones"). The spec is 9,996 words. Nothing was run in the game; every correction was traced in code.

Edited: `design\specs\living-and-family-rooms-generator.md`

**Serious**
- Late registration does not exist, and one failed setup stops every feature. Added `connect` (`src/things/feature-modules/index.ts`).
- The test fixture is visual, with private physics. Milestone 1 now adds live floors, collision and a resident route (`src/things/interior-shell-kit/qa.ts`).
- The harness would reject the UTC start time (`src/things/capture-harness/browser.mjs`). Pinning a minute never moves the clock (`src/things/game-clock/live.ts`).
- There is no separate test save, so check 11 now uses an in-memory record; check 16 tests a real reload (`src/things/save-state/store.ts`).
- The first four services listed as used are specs only, so checks 13 and 16 now say what stays open (`src/things`).

**Medium**
- The 0.31 m step reason was wrong: walkers snap to floor height (`src/physics.ts`).
- Per-frame light flicker would rebuild the light index, 1,600 K clamps to 1,800 K, and curtains do not block light (`src/things/night-light-rendering`).
- No dBA scale or meter exists; replaced with chosen gains (`src/things/audio-mix-and-priorities/policy.ts`).
- Living at a home does not prove presence there (`src/things/resident-model`).
- Strikes use DP, not CP (`src/things/damage-model/parts.ts`).
- Check 7's wood-fire TV could not fit an adjacent wall (the draft's own R2 coordinates).
- The den table lacked the `facing` plan that R3 uses. Counts are now 297, 271, 184 and 114 (`public/assets/campus.json`, shipped hash).

**Low**
- Three modelled fireplaces already exist (`src/west-grebel-dining.ts`, `src/west-jerome-commons.ts`, `src/west-united-hall.ts`).
- Detail switches by pixel size (`src/things/level-of-detail/policy.ts`).
- Reduced motion is a browser preference (`src/atmosphere.ts`).
- Stress copies were too close for these rooms (`src/things/interior-shell-kit/stress.ts`).
- Also fixed: toy cap order, test names, listener isolation, and `roof-kit` lacking a `flues` call.

**NEEDS A RUNNING GAME**
- Whether the 0.15 m snap looks acceptable for player, resident and camera.
- P, W and I framing, and whether the 5 m and 50 m views are clear.
- Firelight through the window, and the curtain barrier once built.
- Sound gains by ear.
- Baseline and added frame time, memory, draws, and detail-switch sizes.
- Final look of the fireplaces and furniture.
