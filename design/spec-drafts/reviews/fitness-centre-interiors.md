The checker passed ("Spec ready: 7 milestones"). The spec is 9,990 words with all 27 checks. Nothing was run in the game. I edited only `design\specs\fitness-centre-interiors.md`.

**Serious**
- Hauser already has two fitness studios; the draft said none (`src/city-wmrc-upper.ts`).
- Lockers now follow inventory rules: contents of a locked parent are unreachable, and places are already saved. The game has no padlock item (`src/things/inventory-and-ownership/graph.ts`, `rights.ts`).
- Class checks could not run because a harness `when` pins the clock. The hall now has its own time (`src/things/game-clock/live.ts`).
- Check cameras used unsupported targets and lens angles; harness cameras are fixed at 56° (`src/things/capture-harness/browser.mjs`). Reload steps now use a separate script.
- The raised test hall had no physics floor (`src/main.ts`).
- A setup error stops every feature and the map (`src/things/feature-modules/index.ts`).

**Medium**
- Bags 2.20 m apart would touch; now 2.40 (`design/specs/gym-equipment.md`).
- Mirrors now use the existing Reflector; no room probe exists. Texture total is 15,658,048 bytes (`src/optical-frames.ts`).
- No trespass service exists, so the clerk's report is only an event (`src/response.ts`).
- Theft witnesses need tracked observers, a registered scene and light (`src/things/perception/index.ts`).
- Resident records have no gender field, so change rooms are for everyone (`src/things/resident-model/index.ts`).
- Gym prices must be registered (`src/things/economy/prices.ts`).
- Check 19 used the club before its milestone.

**Low**
- Sound loss is 6, 9 or 12 dB, not 25 or 20 (`src/things/audio-system/geometry.ts`).
- Attendance recomputed in Node: club peak 74 at 18:09, January 97, dip at 10:44.
- Unknown damage names give a warning (`src/things/damage-model/parts.ts`).
- The cost ledger needs a gym case (`tools/things/performance-budget/ledger.mjs`).
- Some wording was shortened to stay under the limit.

**NEEDS A RUNNING GAME**
- Mirror cost and memory. The installed three package is absent here, so Reflector's half-float format and default of 4 samples come from my knowledge of version 0.180.
- Whether hiding other mirrors and showing the player inside the reflection works without flicker.
- Framing of the recalculated cameras.
- Whether the raised hall holds the player and lights correctly.
- Update time, draw counts and level-of-detail differences.
- How sound, light levels and door timings feel.
