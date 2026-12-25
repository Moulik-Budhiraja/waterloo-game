The checker passed ("Spec ready: 5 milestones"). The spec is 9,971 words, and only `design\specs\emergency-lights-and-sirens.md` changed. Everything was traced in code; nothing was run.

**Serious**
- Flash timing: the game clock stands still in the harness, so patterns now use a saved warning clock (`src/things/game-clock/live.ts`).
- Residents: repeated siren events would flood memories, so it is now one per 60 s. Sight stops at 40 m, so the item works out lamp visibility itself (`src/things/perception`).
- Off-screen units: the simulation stores no lights or tone, and `reach` is not a distance from the player (`src/things/offscreen-city-simulation/index.ts`). Check 16 now uses the simulation's own test clock (`qa.ts`).
- Saves: units would have been dropped before fleets equip them, and a rejected record blocks later saves (`src/feature-modules/storage.ts`).
- Startup: an error in `setup` stops every feature and the map (`src/feature-modules/index.ts`).
- Keys: N and X were taken, so they are now U and Y (`screen-reader-menus` and `third-person-camera` specs). The harness rejects K, U and Y until milestone 4 (`tools/things/capture-harness/schema.mjs`).
- Checks 2, 4, 12 to 14 and 16 could not be set up as written. They now say what exists and what the lab delivers.

**Medium**
- Captions need a live voice, and looping sounds restore themselves, so the retry is gone (`src/things/audio-system`).
- The game has no horn to keep. `junction-control` had the wrong name, and unbuilt providers are now labelled.
- The migration flags were only a test payload (`tools/things/offscreen-city-simulation/work.mjs`).
- The 2,500 ms stall cannot happen, because frames stop at 84 ms (`src/main.ts`).
- Unknown kinds are now refused with a warning, and a throwing subscriber no longer blocks others.

**Low**
- Check 10's shortest echo path is 192.2 m, not 274.5 m (`public/assets/campus.json`).
- Check 9 had small rounding errors, and check 7 had a broken sentence.
- The Doppler 0.096 s is a time constant, not a duration (`src/sound.ts`).

**NEEDS A RUNNING GAME**
- Whether the glint at 150 m in snow reaches 8 code values.
- Terrain, tree sight lines and framing at places L and C.
- How the siren, echoes and cabin muffling sound.
- The cost of one 512 m `emit`, and of 12 units on Ralph.
- Whether lenses keep their colour at full brightness in daylight.
