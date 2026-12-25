**Checker:** passed ("Spec ready: 7 milestones"). **Word count:** 9,983. All 7 milestones and 26 checks remain. Only `design/specs/industrial-interiors.md` changed. The game was not run; everything was traced in code.

**Serious**
- Crashes could never damage racks or machines. The item must chain `locate` and avoid `placement` (`damage-model/world.ts`, `exterior-door-family/damage.ts`).
- The jump reaches 2.81 m standing and 3.10 m running, not 1.84 m; climbing rule and check 8 rewritten (`src/physics.ts`).
- The wait gate had an invalid colon (`capture-harness/schema.mjs`).
- Check 19 put a 1.74 m person under a load at 1.60 m; now a loose load dropped from 3.34 m.
- Sensors must not use `Perception.probe`, which sees only 4 m in the dark (`perception/senses.ts`).
- `navigation` has no routes in halls, so check 8 floods the grids (`navigation/index.ts`, `rooms.ts`).
- Dropping old carton rows from the save would return stolen goods.

**Medium**
- Loose bodies need waking after lines are removed, and `registerBody` can refuse (`physics-and-ragdoll/service.ts`).
- The solver also ignores `breached` (`physics-and-ragdoll/world.ts`).
- Repair must be booked, worked, then finished (`damage-model/parts.ts`).
- The item must handle leaving reach and second presses itself (`interaction-arbitration/index.ts`).
- Lamps needed a range; 12 m gives 499 lux (`night-light-rendering/photometry.ts`).
- Check 5 lacked exact observer and sample fields, and its point could pass over low loads. Loads are now 1.05–1.35 m.
- No flashing setting exists; now uses `prefers-reduced-motion` (`src/atmosphere.ts`).
- Checks that reload cannot use the harness (`browser.mjs`).
- Check 17 now handles `container-contents` having no code. Check 18 needed hands emptied between cartons.
- `D2` is shut at 23:30, so check 25's outside view is day only (warehouses-and-plants spec).

**Low**
- Tank heights are 3.72 m and 5.15 m, not 3.87 and 5.73.
- Sensor distance is 10.7 m, not 10.4; the M1 mill is 6.3 m away, not 6.7.
- The clock runs in real seconds (`game-clock/index.ts`).

**NEEDS A RUNNING GAME**
- Frame time, draw calls, triangles, and barrier lines per site against 3,000.
- Whether 16 fallen loads settle within 12 s, and the 15–17 point hit.
- How far uncut terrain blocks low sight lines at 388.
- Real column positions once `warehouses-and-plants` is built.
- Whether player views (especially M1) stand clear of benches and pallets.
- Growth of Inventory's own save after 500 cartons.
- Whether the far models look right, and whether the six workshops are recognisable.
