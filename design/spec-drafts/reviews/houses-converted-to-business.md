The draft is corrected in place. The checker passes ("Spec ready: 5 milestones") at 8,562 words. All checks were traced in code and map data; none was run in the game.

File: `design\specs\houses-converted-to-business.md`

**Serious**
- `stageGround` cannot cut or fill. Use a `Grade` in the fixed startup list (`src/height.ts`, `src/layout.ts`).
- 57 Albert's 5.6 m lane covered the landing, and its two cars could never appear. I added a narrower lane, lot and bank (`src/stalls.ts`, `campus.json`).
- 57 Albert has no rooms or opening front door. Milestone 4 now delivers both, with an authored plan (`src/city-homes.ts`, `src/things/exterior-door-family/index.ts`).
- The porch spec gives 57 Albert a flush pad, not a 0.38 m deck. This item now builds the landing, steps and door lift (`porches-steps-and-stoops.md`).
- No wheelchair users or receptionist exist. Checks 10 and 11 now use test bodies and a desk prompt.
- The capture adapter did not exist; milestone 1 delivers it (`src/things/capture-harness/thing.ts`).
- One escaped setup error stops the whole map, so errors are caught per house (`src/things/feature-modules/index.ts`).
- 177 Albert's walk had no route; it is now 16.86 m at 1 in 21.5. Its accessible space has no hatched aisle (`ground.bin`, 2026 aerial).

**Medium**
- `describeFace` cannot create text at run time (`src/things/sign-face-generator`).
- A 50 mm curb cannot stop a car (`src/driving.ts`).
- The parking reader list was wrong, and new banks must come last (`src/aerial.ts`, `tools/streets.mjs`).
- The lots at 54 Albert and 117 and 187 Erb are lawn in the map (`cover.bin`).
- Snow clearing and saved damage now use the real services (`surface-weather-layer/service.ts`, `damage-model/model.ts`).
- 50 Albert's door is outside the player's world edge (`src/geo.ts`).

**Low**
- Heritage counts are now 98 and 6, with the query stated (`kitchener-heritage-districts`).
- 177's rear door ground is 9.16 m (`ground.bin`).
- The budget now includes the room: 31,800 triangles and 54 draws.

**NEEDS A RUNNING GAME**
- Whether tree crowns, cars or shadows block any camera pose, and whether sun reaches 177's rear wall at 18:30.
- Whether the car drives the 3.0 m lane cleanly and stops at the ramp.
- Whether steps, ramp and door sill feel smooth underfoot.
- Whether a map rebuild leaves other parked cars and surfaces unchanged.
- Frame time, publishing time and the visual match between detail levels.
