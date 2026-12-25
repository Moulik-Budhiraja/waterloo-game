The draft is corrected in place. The spec checker passes (`Spec ready: 5 milestones`) at 9,882 words. Everything was traced in code and map data; no acceptance check was run.

**Serious**
- Setting `visit` would build a generic room with its floor 0.50 m too low and fail a test (`src/layout.ts`, `tests/city.test.mjs`).
- Raising the block's height would make the fallback a 16 m grey block. The record stays 6.34 m (`tools/map.mjs`, `src/city-skyline.ts`).
- Rain and snow would fall through the new roof (`src/shelter.ts`).
- The porch is solid today, and indoor routes need floor, wall and ceiling hooks (`src/physics.ts`, `src/things/navigation/index.ts`).
- Nothing can seat residents here; milestone 5 adds a crowd source within the 43 or 26 limit (`src/crowd.ts`).
- The door check used an invalid start time and a stopped clock (`src/things/capture-harness/browser.mjs`).
- One setup error stops the map, so failures are caught inside this item (`src/things/feature-modules/index.ts`).

**Medium**
- Hours now use the register's `opening_hours` tag, with separate bindings for the side lobby (`tools/things/landmark-register/city.mjs`, `src/things/landmark-register/operations.ts`).
- The door size needs new stock (`src/things/exterior-door-family/fit.ts`).
- The ground cut must join one shared list (`src/height.ts`).
- Panes need registering, and no evacuation service exists (`src/things/damage-model/model.ts`).
- The new church hides Sage 6 from the front walk (`public/assets/campus.json`).
- Performance limits lacked a baseline; milestone 2 now records one (`src/things/performance-budget/index.ts`).
- A test adapter now supplies the controls the checks assumed.

**Low**
- The rear wing is three parts, and the chimney stands outside the outline (`public/assets/campus.json`).
- Lowest ground is 8.38 m, and the old ground pokes through at the front left of the nave (`public/assets/ground.bin`).
- The skyline range is 799.6 m, not 771 m (`src/city-skyline.ts`).
- The doors do not fit between the pillars, and nine views need two cases (`tools/things/capture-harness/schema.mjs`).

**NEEDS A RUNNING GAME**
- Whether P1 to P15 are clear of trees, props and traffic.
- Whether E reaches the doors from P10, P11 and P12.
- Whether the shelter update keeps the porch and nave dry.
- Whether the clock-release ticks land on the stated seconds.
- Frame times, texture memory and the 4 ms preparation limit.
- Whether reduced detail matches full detail within 1 of 255.
- How the window glow, lamps and echo look and sound.

The spec is `design\specs\st-michaels-catholic-church.md`.
