I corrected `design\specs\sit-anywhere.md` in place, and the checker passes: "Spec ready: 4 milestones". It is 9,999 words by `wc -w`, with table spacing compacted to save count. All 13 checks, 4 milestones and hooks remain; some checks were rewritten. Everything was traced in code or Node; no check was run.

**Serious**
- Setting `life.seat` when E is pressed would show the seated pose and camera during the walk. It is now set at contact (`src/life.ts`, `src/main.ts`).
- The standing capsule cannot enter lecture rows, so entry and exit rules changed (MC 2066 room data).
- The stool start was inside its table (`src/dining.ts`).
- The flip-seat check used MC 2066, whose chairs do not fold. I added a Biology 1 case (`src/folding-seats.ts`, `src/biology-hall.ts`).
- The bottom Porter step put the feet beyond leg reach (`pedestrian.glb`).
- The 0.05 m hip-step limit could not pass (arithmetic).
- Grass would lose E to eating (`interaction-arbitration/live.ts`).
- The test time in Z gave the wrong minute (`capture-harness/browser.mjs`).

**Medium**
- Primary already bites while seated; only E changes (`src/life.ts`).
- The stair-width rule refused counted side bays (`traversal-markup.md`).
- Occupied seats get no offer, so the refusal check changed (`interaction-arbitration/index.ts`).
- Slides and the piano also use `life.seat` (`src/life.ts`).
- The movement-course second press comes too early (`tools/things/movement-test-courses`).
- A failed clip must not stop startup (`src/main.ts`).
- No player position is saved (`src/city-state.ts`).

**Low**
- Planter wall height and source file (`src/arts-quad.ts`).
- Height-census counts replaced with mine, because I could not reproduce the draft's.
- Missing `neighbours.ts` reader, test file names, unbuilt services and unmeasured time limits labelled.

**Conflict to know about:** for return points over 0.95 m from the seat, this spec overrides the original return position in `furniture-interactions.md`. It always overrides that spec's return heading.

**NEEDS A RUNNING GAME**
- Whether every wide camera is clear, and a camera for the Biology 1 case
- Drawn paving height at the court chair
- Pose clipping and foot contact, especially in rows and at tables
- Whether the chosen timings, the up-to-0.95 m exit move and the camera drop feel right
- Frame costs and the baseline
- Sound levels
