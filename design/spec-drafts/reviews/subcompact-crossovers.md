The checker passes on `design/specs/subcompact-crossovers.md`: "Spec ready: 10 milestones". The draft is 9,990 words and keeps all 32 checks. I edited only that file and ran nothing in the game. The parked-car, pose, chi-square and straight-line driving figures I reran in Node match, except those corrected below.

**Serious**
- **Shared cars:** the draft ignored that older crossovers raise their own chance. 847 body 1 cars are taken, not 732, so the factor is 2.03, not 1.78 (`compact-crossovers-2008-2018.md`, `minivans.md`).
- **Check 32:** the car wash never runs on Tuesday 16 June. It now uses 21 June at 12:50 with a traced pose (`src/yard-life.ts`).
- **Check 30:** `delay` and `reject` were lost on reload, and a 9 s delay exceeded the 8 s abort.
- **Capture tool:** it aborts on reloads and stalls, so checks 24, 26, 28 and 32 also need a browser script (`capture-harness/run.mjs`).
- **`road`:** `stunned` cannot hold a car, because `Cabins.cancel` clears it. It now uses `ratio` 0 (`src/cabins.ts`, `src/traffic.ts`).

**Medium**
- **`still`:** it left home residents and yard scenes running (`src/main.ts`).
- **Materials:** there is no paint or rubber family (`material-library/catalog.ts`).
- **Footage cars:** seven of the 400 are affected, not two (`src/stalls.ts`).
- **Check 16:** a neighbouring car hid about half of the `wick-2`, so I replaced the car and pose.
- **STREET:** its count holds only within 45 m.
- **`readAsset`:** it does not count a draw per part; `measure.mjs` counts one per mesh and material.
- **Fallback handling:** the solver applies it with a fixed grip of 1.35, and traffic cars keep their old mass (`physics-and-ragdoll/cars.ts`).

**Low**
- Today's door hinge is at z −0.92 for every body (`src/cabins.ts`).
- The label is "Get keys · $12" (`localized-text-system/messages.ts`).
- Two more `presentDetail` calls, other readers of car body numbers and eight tests were missing.
- Milestone 1 now names the car its check expects.

**NEEDS A RUNNING GAME**
- Frame time, memory, draw calls and triangles in FULL, including beside the other vehicle items.
- Whether L1 and L2 pass the pixel proof, and at what distance.
- Solver speeds, stopping distance and wheel turn against the fallback figures.
- How many small crossovers pass in streamed traffic in 10 minutes (check 28).
- Door, hand, head and scuff appearance, plus every judgement by eye.
- Whether the washing scene appears at 12:50 on 21 June.
