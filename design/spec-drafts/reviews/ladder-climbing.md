`design/specs/ladder-climbing.md` is corrected in place. The checker passes ("Spec ready: 7 milestones") at 9,990 words, with all 18 checks kept. I traced everything in code and data and ran nothing in the game.

**Serious**
- W, S, Shift, Space and E are all refused while climbing. The draft now adds an owner rule (`player-activity-state/index.ts`, `input.ts`).
- The tower deck had no floor, because `Bounds.box` makes only walls. It now uses a static body, and the old boxes are switched off with `breached` (`physics.ts`, `park-play.ts`).
- The pool ladder could not be mounted from the deck: its posts hold the player 0.829 m away, and E reaches 0.80 m (`aquatics.ts`).
- Check 10 used the house's front wall, which has the door and garage. It now uses a gap in the rear wall, with new numbers (`campus.json`, `city-homes.ts`, `ground.bin`).
- Several checks could not be set up: starts above ground, dryness, frame rates, reloads and performance (`capture-harness`).

**Medium**
- An error in `setup` stops every feature, so this item must catch its own (`feature-modules/index.ts`).
- Pose layers have no foot, hip or lean support, and stop if a target's revision changes (`character-animation/layers.ts`).
- `separate` and recovery could move a climber (`main.ts`).
- The tower base is −0.504 m, so the climb takes 4.77 s, not 4.93 s (`ground.bin`, `park-kit.ts`).
- Stumbles and metal, wood or friction sounds do not exist (`physics-and-ragdoll`, `sound.ts`).
- Pushes take newton-seconds, not speed (`physics-and-ragdoll/service.ts`).
- A held Space could turn letting go into a mantle (`player-controller`).
- The day's ladders now move in one Inventory commit (tools spec).

**Low**
- `held-props-and-grips` is already built, and three used services were missing from the table (`src/things`).
- Touch has no run button (`input.ts`).
- The arm's minimum reach is about 0.155 m, not 0.041 m (`rig.ts`).
- The drawn Engineering 7 roof ladder was missing from coverage (`eng-shell.ts`).
- Milestone 7 also needs ladders milestones 3 and 6 (ladders spec).

**NEEDS A RUNNING GAME**
- Whether hands, feet and knees stay on the metal and clear of rungs and cages.
- Whether the camera views are clear, especially the new check 10 pair.
- Finished ground height at the check 10 house and the tower foot; I read only the survey grid.
- Whether the tower deck body holds the player without snagging on posts.
- The pool handover, once swimming is built.
- CPU time and memory; the limits are chosen, not measured.
- Feel timings against GTA V footage (this needs video).
