The checker passes ("Spec ready: 6 milestones"). `design\specs\computer-lab-kit.md` has 9,988 words. Everything was traced in code or computed in Node; nothing was run in the game.

**Serious**
- Replacing whole `workstation` props would have removed tables and chairs (`src/furniture.ts`).
- Fallbacks assumed that required services could be absent; a startup failure stops the game (`src/things/feature-modules`).
- Punches reach parts only through physics bodies, which milestone 5 now adds (`src/connections.ts`).
- CPH has ten used stations, not twelve; two residents sit at laptops (`src/eng-pollock-lab.ts`).
- Check 20's player pose was blocked, so I moved it (`src/math.ts`).
- Fault, reopening and clock checks could not be set up as written (`src/things/capture-harness/browser.mjs`).
- Milestone 2 needed all CPH monitors, but milestone 1 replaced only one.

**Medium**
- E2 monitors overlapped their enclosures by 151 mm, so the enclosures are narrower (`src/eng-weef.ts`).
- The CPH printer overlapped a door jamb and the E2 printer entered a wall; both moved (`src/eng-pollock-lab.ts`, `src/eng-weef.ts`).
- Campus totals are now 2,489 workstations and 564 displays (all 346 floors built in Node).
- Baked light maps and saved barrier keys depend on the old rooms (`tools/lightmaps.mjs`, `src/things/damage-model`).
- The sightline test ignores monitors (`tools/survey/sight.mjs`). A monitor trace is now required; a trial blocked 0 rays in CPH and E2.
- The 0.90 m aisle rule failed on existing row gaps (`src/math.ts`).
- Projector bodies and cases would have been drawn twice (`src/eng-instruction.ts`).
- No ASTC path exists (`src/things/material-library`).

**Low**
- `math.ts` has one scaling line, not three.
- The `biology` and `porter` tests were missing from the list.
- The reader's camera target name was invalid (`src/things/capture-harness`).
- `walk.info()` measures the whole view, not the kit (`src/main.ts`).
- To meet the word limit, I cut the CPH bookings reference and a redundant sentence in check 5.

**NEEDS A RUNNING GAME**
- Whether a standing punch reaches a monitor across a desk.
- Frame time, triangles and draws of the old props and the kit.
- Cost of light updates and of the added physics bodies.
- Whether reduced detail levels are indistinguishable.
- Legibility of screen text, and the look of screen glow at night.
- Whether the listed views are clear of props, and whether the harness accepts the player poses.
- Whether the falling monitor and its contact with a seated person look right.
