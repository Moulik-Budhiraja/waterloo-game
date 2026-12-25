The spec is corrected in place at `design\specs\job-crossing-guard.md`. **The checker passed** ("Spec ready: 5 milestones"). It is 9,993 words, with all 19 checks kept. Everything was traced in code and data only; no check was run.

**Serious**
- Drivers cannot see the sign at the required range: sight stops at 40 m, about 33 m through glass (`perception/senses.ts`). Milestone 1 now adds the range option if missing.
- Six dependencies described as services have no code. Fallbacks are now specified, including a traffic adapter (`src/traffic.ts`).
- Drivers have no traits or lasting identity (`traffic.ts`, `city-state.ts`).
- Left click would punch (`src/main.ts`).
- The harness pins the clock and forbids reloads (`capture-harness/browser.mjs`, `run.mjs`). Checks 14 to 17 are now page scripts.
- A refuge record wrongly selected the corrected road (`campus.json`).
- The supervisor cannot be talked to (`crowd.ts`).
- A setup error stops every feature (`feature-modules/index.ts`).
- STOP was edge-on in check 1's cameras. I added a FACE camera.

**Medium**
- Snow and ice distances were wrong (`traffic-driver-ai.md`). At 10 m/s they are 44.9 m and 88.1 m.
- Cars rest 0.59 to 1.04 m before the line (`traffic-driver-ai.md`).
- Check 8 needed more than today's 5.12 m/s² braking (`traffic.ts`).
- Crossing times omitted the walk to the curb. Check 5 is now 17.3 s, or 20.8 s on corrected data.
- No general work skip exists (`shifts.ts`).
- Pay accrues, and closures are excused unpaid (`work-shifts-and-pay.md`).
- No 450 mm STOP face exists (sign catalogue).
- There is no underarm slot (`inventory-and-ownership/graph.ts`).
- WIDE misses the north-east-bound approach (camera arithmetic).
- No pole exists near the post (`campus.json`).

**Low**
- Harness cameras use 56°, not 55° (`browser.mjs`).
- Car widths and passing room (`physics-and-ragdoll/cars.ts`).
- STOP word width and margins (sign catalogue).
- Seeded draw call (`src/geo.ts`).
- `paddle` is already the table-tennis tool (`gestures.ts`).
- Performance limits are now labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- FACE, CURB and WIDE are unblocked and frame the crossing.
- Passing cars keep 0.5 m from the guard while steering.
- Real stopping times and positions with the adapter.
- Paddle, vest and notebook clipping.
- STOP legibility and reduced-detail matching.
- Frame time baseline, draw calls and triangles.
- Paddle timing against counted footage.
