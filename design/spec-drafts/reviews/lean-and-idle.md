The checker passed ("Spec ready: 6 milestones"). `design\specs\lean-and-idle.md` is now 9,476 words. I edited only that file and traced everything in code. Nothing was run in the game.

**Serious**
- Pose order: a pose set in `update` is overwritten by the later `life.pose` (`src/main.ts`).
- Small step: `Life.step` cannot move the body. It needs a new controller slot, because `bindFlight` accepts only `jump-and-landing` (`player-controller/controller.ts`, `step.ts`).
- Shoes stay locked to world points, so they must be re-planted (`character-animation/feet.ts`).
- `fitContact` fits hands only (`character-animation/hands.ts`).
- Case C is a cabinet with its top at 0.891. The 1.036 was its appliances. Check 6 is rewritten (`src/life-dining.ts`).
- Indoor readings keep the outdoor temperature, so heated rooms counted as cold (`environment-state`).
- Wall wetness now comes from `surface-weather-layer/service.ts`.
- A setup error stops every feature, and there are no optional dependencies (`feature-modules/index.ts`).
- Test people put in `crowd.selected` vanish (`src/crowd.ts`).

**Medium**
- `near` takes the kind `lean`, not `lean/back` (`traversal-markup.md`).
- There is no staffed flag. The rule now uses `counter` residents (`src/crowd.ts`).
- Bus stops are kind `bus`; `stop` is a STOP sign (`campus.json`, `src/streets.ts`).
- The shelter rail stands 0.032 proud of the glass, which changes check 8 (`src/streets.ts`).
- Passers-by do not push a standing player (`src/crowd.ts`).
- Harness fields, wait gates and capture suppression are corrected (`capture-harness/schema.mjs`).
- The phone service is unbuilt, so check 11 uses `glance-wrist` and a test phone.

**Low**
- The 0.10 m/s limit is chosen. The code's `.1` is a stick limit (`src/life.ts`).
- Check 2 uses 0.31, because solids stop the body at 0.30.
- The 220 ms return needs its own layer (`character-animation/layers.ts`).
- Reduced motion comes from the browser setting (`src/atmosphere.ts`).
- Test names are corrected, and the longest step is 834 ms.

**NEEDS A RUNNING GAME**
- Whether all camera views are clear, and whether W's middle is a plain pier.
- Real skin depths and arm lengths, and contact within 0.005.
- Whether palms fit in front of C's appliances.
- How shoe re-planting and the 220 ms return look.
- Same-step release for walking, jumping and punching.
- Whether 1.5 m reaches the customer side of real counters.
- The 0.03 ms and 0.46 ms limits, and the pose file size.
- Which existing captures now show a lean.
