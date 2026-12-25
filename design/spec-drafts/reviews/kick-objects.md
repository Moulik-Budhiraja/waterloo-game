I corrected `design\specs\kick-objects.md` in place. The checker passes ("Spec ready: 6 milestones") at 9,995 words. All 16 checks remain; they were traced in code, not run.

**Serious**
- Physics group `loose` would pass through doors and people. Light bodies now use `thrown` (`body.ts`, `hinge.ts`, `falls.ts`).
- The controller cannot skip a group, and walking legs would strike objects. Added two small hooks (`space.ts`, `cast.ts`, `falls.ts`).
- C cannot come through arbitration, and a kick needs its own activity owner (`input.ts`, `player-activity-state/index.ts`).
- Evidence cannot be committed late, and `strikeObject` needs its own branch (`perception/actions.ts`).
- Kicked balls would harm children, name no kicker and draw no reaction (`damage-model/impacts.ts`).
- The body lab stops walking, and `doorQA` skips feature updates. Test control was rewritten (`main.ts`, `lab.ts`).
- A setup error stops every feature and the map (`feature-modules/index.ts`).

**Medium**
- Rolling resistance acts on spin only, so the rates were rebuilt to keep the stated distances (`solver.ts`).
- Constant drag prevents sleep, and queued impulses hide refusals (`service.ts`).
- Room tracking covers only `throws` (`regions.ts`).
- Door refusals, linkage, the silent open stop and the missing `blocked` cause were added (`door-handling/world.ts`).
- Heavy free objects are pushed, not blocked (`moving.ts`).
- No run filter exists for punches (`main.ts`).
- Unwitnessed incidents are still recorded, with no fine (`city-state.ts`).
- The performance check now has a workable timing method.

**Low**
- Food masses are 0.15 to 0.65 kg, not 0.020 (`throws.ts`).
- Flight figures are now 11.5 m and 4.8 m (recomputed).
- Toy balls are capped at 1.5 m/s (toys spec).
- "Newspaper box" is now a sheet cabinet (`breakable-street-props.md`).
- `admission.test.mjs` was added to the test list.

To fit the limit I cut some wording and the snowman reference.

**NEEDS A RUNNING GAME**
- How the kick looks and feels, and whether the foot meets the object.
- Real roll, bounce and tipping distances.
- Whether the ball stays in reach when kicked at a run.
- Whether the new leg rule looks right in crowds.
- Which shops have enough light and a clear 4 m line.
- Whether starter-set places are clear.
- The performance baseline and added cost.
- Whether simpler meshes match full ones.
