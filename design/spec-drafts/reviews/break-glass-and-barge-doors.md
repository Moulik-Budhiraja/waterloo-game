The checker passed ("Spec ready: 8 milestones"). The draft is now 9,977 words, down from about 11,900 mid-edit. All 24 checks and 8 milestones remain, corrected where wrong. I ran no game tests; places were traced only in Node and code. To fit the limit I cut two references (Smash and grab, GTA wiki).

**Serious**
- At Now Tea the wall barrier is 0.052 m in front of the glass, so punches hit masonry and broken windows stay blocked (`damage-model/world.ts`, `perception/scene.ts`). The draft now has rules for the hole and for keeping the player out.
- Pane numbers differ between full and simple building models, so saved damage could move to another window (`buildings.ts`). The simple model also starts at 137 m, not 60 m.
- A car's collision box is 0.12–0.16 m outside its side glass, so the elbow check could not pass (`wheels.ts`, `motors.ts`).
- Real doors belong to `door-handling`, not `exterior-door-family`, and stop answering E once their pane breaks (`district.ts`). Checks also used their parts four milestones early.
- Kicks need a foot target that does not exist (`feet.ts`).

**Medium**
- `crowd.flee` only speeds walkers along their own route; the reaction check now uses walker 503 (`crowd.ts`).
- People inside shops cannot see the first blow, and listeners always learn the noise kind (`scene.ts`, `senses.ts`).
- No laminated windows exist, so that check uses the test bay, which needs `liveDamage` and `host` (`exterior-door-family/qa.ts`).
- The glass dose must replace `impact` (damage-model).
- Other writers of `city.strike` must reset the delay (`throws.ts`).
- In check 15 the thrown object's path crossed the player (Node trace).

**Low**
- The recording camera is 56°, not 60° (capture harness).
- The rear-window move is 1.0 m, not 0.75 m (Node calculation).
- Place W moved 0.70 m, clear of a drawn post (`buildings.ts` geometry).
- I added exact stands for the other car bodies and the windscreen.
- `live.ts` was wrongly listed as a caller.

**NEEDS A RUNNING GAME**
- Whether the shipped punch pose and flinch are visible while walking; `main.ts` seems to overwrite them.
- Whether the hand reaches the windscreen from the new stand, and the elbow the side glass.
- Whether the walker stays out of a cut window while thrown things pass.
- How the elbow, kick, barge, cracks and holes look, including at night.
- Whether walker 503 sees both the act and the face.
- The cost of cutting a wall and of the whole feature per frame.
- Strike timing against real footage.
