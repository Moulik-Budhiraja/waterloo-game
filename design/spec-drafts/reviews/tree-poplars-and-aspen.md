The draft of `design\specs\tree-poplars-and-aspen.md` is corrected. The checker passed ("Spec ready: 4 milestones") at 8,171 words. Everything was traced in code and map data; nothing was run in the game.

**Serious**
- The roof map is not redrawn in dry weather, so June fluff could show under roofs. Added the needed hook: `src/atmosphere.ts`.
- The harness freezes the game clock, so the wind-pulse check could never pass. It now steps time: `src/things/game-clock/live.ts`, `wind-field/thing.ts`.
- Calendar keys and `identify` calls were wrong: `src/things/seasonal-phenology/index.ts`.
- The wind particle code cannot be reused for fluff: `src/things/wind-field/transport.ts`, `motion.ts`.
- The tremble hash order made neighbouring leaf zones move together. Reordered it and recomputed the values.
- Cameras were blocked, badly aimed or over rail tracks. Three player or Wide pairs changed in part or whole, and Sapling's Wide camera moved: `public/assets/campus.json`.
- The missing-size rule contradicted the inventory. Shedding trees are 96, not 106: `design/specs/city-tree-inventory.md`.
- Tree profiles that register late need a framework hook its spec does not promise: `design/specs/tree-framework.md`.
- Checks 1, 2, 4 and 5 need inventory milestone 2, and check 14 needs framework milestone 3. Both are now stated.

**Medium**
- Fluff used the wrong wind value; it now uses the steady mean: `wind-field/field.ts`.
- Juvenile trees could show catkins: `seasonal-phenology/curves.ts`.
- The spring offset was assumed; checks now force it with a fixture: `seasonal-phenology/calendar.ts`.
- Rain and wetness field names were wrong: `src/things/environment-state`.
- The ground-fluff test point was on the path's centre line, not its edge: `campus.json`.
- "Nearest roof" was too vague. It is now a gazebo pose: `src/park-pavilion-plan.ts`.
- The triangle worst case assumed L2 always works. Added the L1 case, 935,936 per pass.

**Low**
- Startup, update-error and pause wording: `src/feature-modules/index.ts`, `src/main.ts`.
- Optional features now follow the existing getter: `seasonal-phenology/thing.ts`.
- Unmeasured costs are labelled as such.

**NEEDS A RUNNING GAME**
- Whether each pose has a clear view.
- How the leaf flicker, bark and fluff look.
- Cost of the tremble shader, fluff grid and dry-day roof map.
- Whether trembling trees pass the L2 image check.
- Triangle worst-case and paired frame times.
- The real 2026 spring offset without the fixture.
