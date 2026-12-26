The checker passed ("Spec ready: 4 milestones") on `design/specs/vehicle-hud.md`, now 9,609 words. All 14 checks and 4 milestones remain. No game or browser was run. I tested parked cars, standing spots and the lot against map and collision data in Node.

**Serious**
- Features cannot reach `cabins` or `cycles`; added a `city.rides` hook (`src/main.ts`).
- No updates run while the map, lift or travel is active; hiding now uses the HUD visibility event (`src/main.ts`).
- One failed setup stops the whole game; setup now catches its own errors, and check 13 is rewritten (`src/things/feature-modules/index.ts`).
- Test feeds vanish on restart; check 13 feeds again (same file).
- Lab steps ran twice (`src/things/physics-and-ragdoll/lab.ts`).
- Crashes never damage the engine, and lab cars have no parts; check 6 uses a real car (`src/things/damage-model/world.ts`).
- Cycles are held to 6 km/h near their bay, need $6,000 and stand apart; check 11 is rewritten (`src/cycles.ts`).
- The traffic-car test never enters the car; steps added (`tests/driver-contact-play.mjs`, `src/cabins.ts`).
- Fixing `Date.now` alone does not set game time (`tools/things/hud-core-readouts/game.mjs`).

**Medium**
- Optional services cannot be looked up (`src/things/feature-modules/index.ts`).
- 12% charge never cleared its warning: `0.10 + 0.02` exceeds 0.12 in JavaScript.
- Feeds hid the providers check 7 tests; a test `attach` was added (the draft itself).
- Money, language and text-size checks need a probe feature (`tools/things/hud-core-readouts/fixture.mjs`).
- Message, style and test-control registrations were missing (`src/things/localized-text-system/messages.ts`, `src/main.css`, `src/main.ts`).
- The cycle panel can block the home position (`src/cycles.ts`).
- Unknown facets now throw, and subscriber rules are stated (chosen).

**Low**
- Cars falling nose first do not read 0 (`src/driving.ts`).
- 75 CP is still "marked" and costs no power today (`src/things/damage-model/parts.ts`).
- Photo mode is not built (`src/things`).
- 110 parked cars have no key (map data).
- Kitchener throws a `RangeError` (`src/things/world-streaming/index.ts`).
- The time budget is labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Real panel positions beside live controls, cycle panel and French or double-size text.
- Whether the wide cameras have clear views.
- Whether the player stays in the car after a feature restart.
- The traffic-car sequence and the east-side entry.
- Whether cycles reach full speed without yielding.
- Callback time, draw calls and textures.
