`design/specs/carry-people-and-animals.md` is corrected in place. The checker passes with 7 milestones at **9,993 words**, and all 26 checks and 7 milestones are kept. I traced everything in code and recomputed numbers in Node. Nothing was played or seen.

**Serious**
- Carried load vanished on every E press; added a hands hook (`main.ts` 342, `player-activity-state/live.ts`).
- Bite zone `arm` is rejected; now `leftArm`/`rightArm` (`damage-model/body.ts`).
- "Dog taken" with the owner as victim gives a 0 fine; the owner is now the witness. Incidents also could not gain later witnesses (`city-state.ts`).
- Joints with a force limit never close their lag; added a flag (`physics-and-ragdoll/impulses.ts`).
- Perception is synchronous, so the "late result" case and `fault('late')` were impossible; replaced (`perception/index.ts`).
- In check 9 Kiran could not recognise the player's face; moved him (`perception/actions.ts`).
- A tapped E must report its own finish (`interaction-arbitration/index.ts`).
- Pausing an owner through conversation swings the dog (`crowd.ts`). Non-violent following does not exist (`encounters.ts`).
- Fern and Moss belong to Mina, one at a time (`care.ts`, `pet-walk.ts`).
- Lifts are an E picker, so unusable while carrying (`lift.ts`).
- A setup error stops every feature and the map (`feature-modules/index.ts`).

**Medium**
- `prone` and `climb` intents don't exist; full hands don't block `sit` and `grab` (`player-activity-state/index.ts`).
- E prompt shows no progress (`lift.ts`, `main.ts` 590).
- Rigs default to 75 kg (`falls.ts`).
- `walks.available` is already taken (`damage-model/population.ts`).
- The pick-up question belongs in `talk()`, not `ask()` (`connections.ts`).
- Removed two unneeded hooks: contact ignoring (`player-controller/cast.ts`) and early rise (`falls.ts`).
- Park dogs don't use `dog.glb` (`park-canine.ts`).
- Checks lacked obstacles; added a `block` test control and a shore start point (Node, map data).

**Low**
- Closer relationship stages also accept help (`relationships/index.ts`).
- Added start-up allowance to walking times (`player-controller/drive.ts`).
- Added 75° clearance (Node).
- Kitchener checks wait until its streets can be reached.
- Cut four reference rows and some wording for length.

**NEEDS A RUNNING GAME**
- Whether 600 N, the 1.4 m trail and 0.25 m lag give a stable drag, and whether the head clears the ground.
- Pelvis-to-crown length (0.75 m), child seat height and palm contact.
- Time per perception query, frame cost and memory.
- Wide view R, prompt and caption fit, and touch play.
- Whether the four dog moods are readable, and how all chosen timings feel.
- Dragging on stairs and into rooms.
