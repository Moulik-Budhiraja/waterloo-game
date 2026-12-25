The checker passes on `design/specs/curb-ramps-and-tactile.md`: 9,960 words, 17 checks, 4 milestones. I traced code, ran Node scripts and re-read public OpenStreetMap tags. Nothing was run in the game.

**Serious**
- Runtime fallbacks for missing features were impossible, because one missing feature stops the game (`src/things/feature-modules/index.ts`). The queue finishes all three dependencies first (`tools/world/wishlist.mjs`).
- Curbs are only a ridge, and the walk and road share one height (`src/streets.ts`). The Lane has no curb.
- The Trail step-free route can't be found from loaded tiles. Added a `wide` flag (`src/things/navigation/index.ts`).
- `closed` blocks everyone, and changes can't alter kind, width or grade (same file).
- Registering `cast-iron` twice stops startup (`src/things/material-library/index.ts`).
- A waiting or throwing ramp provider holds its tile (`src/things/world-streaming/index.ts`).
- Iron needs a new ground code in the shader, sound, weather and physics.
- Phillip check: three nodes said to have plates have no plate tag (OpenStreetMap). Rewritten.
- The Tatham standing point was inside a solid object, and its wide view missed two plates (`tests/world.mjs`). Both moved.

**Medium**
- Corner's walk is 2.00 m, which gives two plates, not three. Width is now the wider of walk and crossing (`campus.json`).
- Reopening a ramp doesn't call back detoured people, and closures must be re-sent on tile reload (navigation `index.ts`).
- New cuts would rename route pieces (`tools/things/navigation/pack.mjs`).
- The exact 120 s case failed in floating point.
- `surfaceAt` never reports iron. No metal footstep (`src/sound.ts`) or test cart exists.
- Test time, the two-person trip, snow, graphics loss and speed checks now match the capture harness.
- Corner's 5 mm height limit conflicted with the curb spec's 10 mm sill.

**Low**
- Trail curb distance is 1.63 m, not 1.46.
- Worn iron roughness is 0.38 (`design/specs/manhole-covers.md`).
- The under-1.22 m plate rule now comes first.
- `curbGaps` covers rebuilt corridors only (`tools/streets.mjs`).
- Fixed cameras are 56°.

**NEEDS A RUNNING GAME**
- Whether anything blocks the listed views, and their heights after the curb and walk builds.
- In-game time of the wide search (0.35 s in Node).
- All frame-time, triangle and setup limits, which are chosen.
- Whether guided residents hold 1.00 m/s and replan in time.
- Foot, cart and body contact on slopes, and iron in rain, snow and at night.
