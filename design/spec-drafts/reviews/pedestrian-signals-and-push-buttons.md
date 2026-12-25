The spec is corrected in place and the checker passed: "Spec ready: 4 milestones". It is 8,497 words, with all 17 checks, 4 milestones and the edge cases kept. Corrections were traced in code and map data only. Nothing was run in the game.

**Serious**
- Ordinary street walkers never use gates or signals; only guided residents do. Milestone 3 and checks 10-12 now use guided test residents (`src/crowd.ts`, `src/paths.ts`, `messaging-backend/travel.ts`).
- In a power cut or cabinet fault, `aspect` still reports a known, lit hand, and `call` stores presses. Heads now test `fault` first, and presses are refused (junction `index.ts`).
- Moving posts inward would count the presser as crossing. The claim that posts meet the 1.5 m curb limit was false, so the audit now reports the distance (junction `adapters.ts`, `campus.json`).
- Test setup now follows the real QA sequence. A second `advanceTo` throws, and `freezeActors` does not stop cars (junction `qa.ts`, `frames.mjs`).
- The gate change must keep `tracked` set, and its read function must have no side effects (`adapters.ts`).
- A missing junction service makes `ctx.get` throw, which could stop the map (`feature-modules/index.ts`).

**Medium**
- Cancel and miss rules contradicted the reach spec; check 4 is rewritten (`reach-and-press.md`).
- The traffic gap used 1.5 m/s, but guided residents walk at 1.33. It is now 11.97 s and 18.64 s (navigation code).
- Calling again after a load would duplicate a saved call (junction `index.ts`).
- Check 9 stood inside King Street North; it is now at (1581.5, 533.5) (`campus.json`).
- 38 of 186 post positions fall in mapped road width, 20 of them beyond the search distance (`campus.json`).
- Phillip needs two units on one post in milestone 1 (`campus.json`).
- Personality now uses the planned `risk` value (`personality-traits.md`).

**Low**
- Sleep is now a clock skip (`game-clock/live.ts`).
- Post damage uses a QA control, because breakable props are unbuilt.
- Restoring power needs a higher version number (junction `index.ts`).
- Pedestrian heads need their own lens state (`src/graphics.ts`).
- The test list is fuller, and mast matching uses drawn positions (`src/streets.ts`).
- Speed and triangle limits are labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- Full collision clearance at poses B, W, C and (1581.5, 533.5), and at fitted posts. The `three` package is missing here.
- Whether check 4's edge-of-reach and short-tap cases land as written.
- Hand, cap and arm fit, including the two units on Phillip's shared post.
- Symbol legibility at 30 m, colours and brightness.
- How the sounds are heard, and their mix.
- Baseline and added frame time, draw calls and triangles.
- Guided residents' behaviour in live traffic.
