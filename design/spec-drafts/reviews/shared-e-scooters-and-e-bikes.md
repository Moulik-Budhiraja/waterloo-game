The checker passes ("Spec ready: 7 milestones"). The spec is 9,997 words, with all 7 milestones and 26 checks kept. I ran nothing in the game.

**Serious**
- Testing `ctx.get` for unbuilt features would stop every feature (`feature-modules`). The spec now lists only built features and gives stand-ins.
- A walking player topples loose parked vehicles. They are now static, with a push rule (`player-controller/moving.ts`).
- Waterloo Public Square is outside the player's edge (`src/geo.ts`). Check 23 now uses Laurier–Waterloo Park ION.
- The capture harness refuses the H key (`capture-harness/schema.mjs`), and touch had no bell. Both are fixed.
- No milestone delivered the rider's hooks in `src/main.ts`. Milestone 2 now does.
- Resident riders relied on services that refuse them (`offscreen-city-simulation`, `navigation`). They now use `crowd.guidance` plus a new riding pose (`src/crowd.ts`).
- Economy cannot hold money and refuses chequing without a credential (`economy/thing.ts`, `accounts.ts`). The opening charge is now a balance check.
- Checks 19 and 20 could not move time in the harness. They now use `walk.clockQA` (`game-clock/thing.ts`).

**Medium**
- `knockDown` refuses weak hits unless forced (`physics-and-ragdoll`).
- Two crashes give 56 points, not 57 (`damage-model`).
- Ring Road east row 1 overlapped a rack (`src/rack-sites.ts`).
- The wide camera in checks 1 and 17 sat beside a tree (campus tree data).
- Holding anything blocks unlocking, and fast travel is refused while moving (`player-activity-state`).
- `src/cycles.ts` hides its helmet every frame, so this item needs its own mesh.
- Lamps now use candela (`night-light-rendering`).
- The map has no layer for this item (`map-icon-set/maps.ts`).
- The budgets missed moving parts and a third rider. They are now 56 draw calls and 438,750 triangles.

**Low**
- 29 stations have drawn ground, not 31. 28 have rows, and 18 are reachable.
- The list confirms with Enter or Space, not E (`ui-framework`).
- Text needs English and French (`localized-text-system`).
- `cycle-contact.mjs` cannot run alone.
- The e-bike's 2 s motor-off value was missing.
- To fit the limit I shortened wording, turned some tables into lists, and cut a few figures repeated in the checks.

**NEEDS A RUNNING GAME**
- How every camera view and row looks.
- Whether the tip, push and gust limits look right.
- Riding feel, and distances at real frame rates.
- Head turns and the resident riding pose.
- Whether the sidewalk rule picks the right paths.
- Frame time, draw calls, memory and detail switches.
- Lamp brightness and sound levels.
