`design\specs\cloud-shadows.md` is corrected in place. The spec checker passed ("Spec ready: 2 milestones") and the spec is 7,891 words. Nothing was run in the game; claims were traced through code, and expected light values were calculated with small scripts in `queue\runs`.

Paths below are under the project folder.

**Serious**
- Patches cannot slide during the flight's still holds, and no flight step is passed out (`src\aerial.ts`).
- The flight check landed at the wrong place without an explicit destination (`src\main.ts`).
- A gust cannot occur under pinned wind (`src\things\wind-field\index.ts`, `field.ts`).
- The park view looked at unloaded land and used the wrong ground height (`src\terrain.ts`, `public\assets\ground.bin`).
- The library wall sample point was outside the building (`public\assets\campus.json`).
- A rejected field load in `setup` would stop the whole game (`src\things\feature-modules\index.ts`).
- Test controls could not act before features start (`src\things\capture-harness\thing.ts`).
- The test cloud field ignored the 56 m sun offset, so its expected values were wrong (calculated).

**Medium**
- Simulated clear sky cast patches with no visible cloud (`src\things\weather-system\sample.ts`, `src\horizon.ts`).
- Sun and moon never cast together, and flight samples send no notices (`src\things\time-of-day-lighting\index.ts`, `binding.ts`).
- Both milestones must follow the second sun-shadows milestone (`design\specs\sun-shadows.md`).
- The test setup stops the normal frame loop (`src\main.ts`).
- A single feature cannot be restarted (`src\things\feature-modules\index.ts`).
- Bus-shift time was treated as a clock jump (`src\things\game-clock\live.ts`).
- Shaded colour ratios differ by channel (calculated).
- The memory allowance omitted the 2 MiB processor copy, and the budget uses other screen sizes (`design\specs\performance-budget.md`).

**Low**
- Haze row and weather labels (`sample.ts`, `src\weather.ts`).
- Two misplaced grass points (`campus.json`).
- Sky description (`src\horizon.ts`).
- Moon vector digits, edge slope and rounding error (calculated).

**NEEDS A RUNNING GAME**
- Whether the park, library and overhead views are clear of trees and obstructions.
- Whether patch edges show through the flight veil and exposure.
- Whether ambient occlusion shifts the check 1 colour ratios.
- Render cost and texture units per shader program, once sun-shadows and this feature are built.
- Whether the chosen 2.5 wind factor, 30 m/s cap and clear-sky fade look right.
- The side-by-side comparison with GTA V.
