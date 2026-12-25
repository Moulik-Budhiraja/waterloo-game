The checker passes ("Spec ready: 5 milestones") at 9,986 words. All 20 checks and 5 milestones remain. Everything was traced in code; nothing was run.

Edited: `design\specs\restrained-and-escorted.md`. Proof paths are under `src\`.

**Serious**
- The `Walker.pace` fallback is wiped every substep; now a restraint profile (`recovery.ts`, `things\player-controller\requests.ts`).
- Escort tokens cannot move an `escorted` player; now a permit change and ground motor (`things\player-controller\controller.ts`).
- The saved record could not restore custody; it now carries the full `Intake` (`custody.ts`, `response.ts`).
- Missing vehicle, camera and police services were treated as usable; fallbacks added (`things\`).
- Clear glass blocks offers and sight, and lab boxes block neither (`things\interaction-arbitration\geometry.ts`, `things\perception\scene.ts`, `things\physics-and-ragdoll\lab.ts`).
- Check 16 put the player on a witness's path point; moved to `path[8]` (`response.ts`).
- Cars have no opening rear door; Milestone 4 builds one (`driver-contact.ts`).

**Medium**
- The lean used the collision box, not the drawn side; the utility lean is now 21.7° (car GLBs).
- Palm tolerance is 0.005 m, not 0.010 m (`things\character-animation\`).
- Stride length would slide the feet; `runSpan` recalculated (`things\player-controller\step.ts`).
- Check 10 ignored braking time (`things\player-controller\drive.ts`).
- Officer sight shortens with light and weather (`things\perception\`).
- Hands-up blocks its own cancel presses (`things\player-activity-state\`).
- The camera does not follow the hips in a ground pose (`camera.ts`).
- Setup errors stop the whole game (`things\feature-modules\index.ts`).
- The date must come from the harness `when` field (`tools\things\capture-harness\schema.mjs`, outside `src`).
- Live arrests stay instant until Milestone 5.

**Low**
- Cuffed players cannot talk (`things\interaction-arbitration\index.ts`).
- The wrist joint is now a 0.12 m `rope` (`things\physics-and-ragdoll\impulses.ts`).
- Sound uses gain, and the caption needs a new message (`things\audio-system\index.ts`, `things\subtitles-and-captions\sounds.ts`).
- Test and caller lists corrected; budget figures labelled chosen or calculated.

**NEEDS A RUNNING GAME**
- Arrest timings compared with footage, and how the poses look.
- Foot sliding with the new stride and leg swing.
- Trunk, head and hand clearance on each car and officer body.
- Whether check 16's cameras have a clear view, and which site is chosen there.
- Which public room and stairwell check 18 selects.
- Whether the reduced cuffs meet the 2/255 pixel limit.
- Update time, draw calls and frame time on Ralph.
