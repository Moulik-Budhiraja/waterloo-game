The checker passed ("Spec ready: 6 milestones"). `design\specs\amusement-venue-interiors.md` is 9,983 words with all 18 checks. I trimmed some descriptive prose to fit. All corrections were traced in code; the game was not run.

**Serious**
- The 2.06 m crane could not hold UniClaw's moving parts, which reach 2.367 m. The refit also dropped collision, plush, labels and glass (`src/city-arcade.ts`).
- Ten dependencies described as live have no code (`src/things`).
- A throw in `setup` stops the whole game (`src/things/feature-modules/index.ts`).
- Staff and players must be numbered room patrons, sharing 43 bodies (26 on phone). UniClaw has none (`src/crowd.ts`, `src/room.ts`).
- No BC7, KTX2 or ASTC loader exists. Laptop memory is now 27.66 MiB (`src/things/asset-pipeline/index.ts`).
- Test halls have no existing mount, so Milestone 1 builds one (`src/main.ts`).
- The QA clock stays pinned until released, so long waits need `clock.skip` (`src/things/game-clock/live.ts`).

**Medium**
- There is no lightning distance or rain history (`src/things/environment-state`).
- UniClaw's opening hours had no source in code.
- Player pose B1 stood in the seats, and a standing player could not get under the guard (the draft's own dimensions).
- Damaged saves block later writes for that session (`src/things/feature-modules/storage.ts`).
- Pixel limits contradicted `design/specs/level-of-detail.md`.
- The performance check needed a new case and the probe's own timing (`tools/things/performance-budget/cases.mjs`).
- Unknown kinds now throw, and events are queued (draft gap).
- UniClaw needed its own triangle limits: 1,600 per crane, 900 on phones (performance budget caps).

**Low**
- First pin contact is 2.69 s, not 2.72 s (arithmetic).
- Lane counts now use whole millimetres.
- A ball stopped among the pins had no way back.
- The power-cut check dropped a guard that was already down.
- Only 32 of 52 crane fronts show from U2, so positions come from instance matrices.
- `src/main.ts` and existing games such as `src/west-foosball.ts` were missing.

**NEEDS A RUNNING GAME**
- Whether the new crane lines up with the claw, and how U1 and U2 look.
- Whether the test-hall mount restores the city cleanly.
- Score-letter size: 45 mm is about 3 pixels from the seats.
- Whether pins, cords and guard settle within the chosen times.
- Whether guided patrons can bowl, throw and work believably.
- Whether reduced models pass the pixel check.
- Actual frame time, memory and draw calls.
