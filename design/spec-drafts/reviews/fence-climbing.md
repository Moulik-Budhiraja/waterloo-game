The checker passes ("Spec ready: 6 milestones") at 9,976 words. I traced everything in code and ran nothing in the game. I edited only `design\specs\fence-climbing.md`, and shortened some references and prose to fit the limit.

**Serious**
- `purchase()` drops a fence plan, hides provider errors and has no release hand-over (`src/things/jump-and-landing/flight.ts`).
- The 0.10 s reach delay and spent-Space rule don't exist yet (`step.ts`).
- While climbing, movement keys are zeroed and Space is refused, so hanging and dropping off need new input (`player-activity-state`).
- The hand pose is dropped while climbing (`held-props-and-grips/orders.ts`).
- Fences are built before features start, and streamed pages must remove their records (`src/main.ts`, `world-streaming/rail.ts`).
- E, F, G, L and G's return start stood on posts. I moved them and added a post-clearance rule (`src/park-fence.ts`, collision data).

**Medium**
- Tops left out the netting rail's radius, so heights and step counts changed at most sites (`park-fence.ts`).
- Check 3 ignored the higher sprint jump (`arc.ts`).
- Climbable strips are 2,238 of 2,320, not 2,211 (Node census).
- `seagramRing` is a function, not the stadium utilities outline (`src/park-plan.ts`, `park-stadium.ts`).
- The planned access rule denies unrecorded land, so the spec now checks for a record first (property-access spec).
- Check 9 ignored health regeneration and grace time (`damage-model/model.ts`).
- Setup lacked the conditions reply, exact teleport and saved real clock (`capture-harness/browser.mjs`, jump `check.mjs`).

**Low**
- Footsteps have no "weight" and no wood, metal or stone surfaces (`src/sound.ts`).
- The 0.12 s fade needs its own envelope (`character-animation/layers.ts`).
- The bike cage needs its own record call (`src/bike-cage.ts`).
- `high-falls.mjs` must detach the shared grip hook again after its restart.
- Dog park gates have no collision, so they get no record (`park-dogs.ts`).

**NEEDS A RUNNING GAME**
- Whether the wide cameras are clear of foliage, including the mirrored ones at E, F and G.
- Whether climbing speeds feel right against GTA V footage (check 6).
- Whether poses, palms, clothing and the roll over the top look right.
- Actual landing steps and positions after the hand-over.
- Whether 0.05 ms per step is achievable; nothing has been timed.
- Whether reduced and full detail match (check 14).
- How `paving` footsteps sound on wood, metal and stone.
