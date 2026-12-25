The checker passes ("Spec ready: 6 milestones"). `design\specs\tree-black-walnut.md` is now 9,984 words. All 19 checks, the edge cases, milestones and hooks remain. I edited only this file and committed nothing.

**Serious**
- Check 14 could not pass. The harness rejects a start at 12:48:40 (`tools/things/capture-harness/schema.mjs`), and its clock fixture holds the date still (`src/things/game-clock/live.ts`). It now starts at 12:48 and skips to 12:48:40.
- Visible falls were almost unreachable, at about 2.4 nuts a day for a full tree at real clock speed. I added a chosen "brought forward" rule, with a test in check 14. **This is a design addition, so please confirm it.**
- Milestone 5 assumed sounds the game can play. The manifest is `pending` and has no nut recordings (`public/assets/things/sound-asset-pipeline/manifest.json`).
- Autumn checks ignored fall-colour's fixed offset for each tree (`design/specs/fall-colour.md`). They now set it to 0.

**Medium**
- Check 10's trail and sidewalk counts were wrong. On 25 September they are 15 and 1, not 13 and 6 (ground pages, `src/things/ground-surfaces/`).
- Check 13 had the wrong slope and roll. The path rises 4.3 percent, and the nut turns back into the grass (same ground pages).
- Rolling resistance now follows ground code, because physics treats park trail as turf. Also added: refused bodies, removal order and water (`src/things/physics-and-ragdoll/`).
- Takes advance only when the driver steps them (`src/things/capture-harness/browser.mjs`, `src/main.ts`).
- Resident pushes now name their source, `crowd.selected`, which has no speed field (`src/crowd.ts`).
- Framework `cut` is only a test control, and `setSeason` takes no owner (`design/specs/tree-framework.md`).
- The kick-objects handover needs a different physics group (`design/specs/kick-objects.md`).

**Low**
- Added the angle direction and slope units (degrees).
- Corrected nut 27's resting place.
- Noted that Albert Tree stands on vehicle pavement.
- Noted the game's +1 day autumn shift for 2026, taken from the fall-colour spec.
- Shortened some reference text to fit the limit.

I did not rerun the draft's solver table or its totals for today's walkable ground (40 trees, 1,306 nuts, 610 and 895 on the ground).

**NEEDS A RUNNING GAME**
- Views and framing at Trail, Albert and the fixed cameras.
- Nut 19's real path. Check 13's figures come from a simple slope calculation, not the physics solver.
- Whether the 60 s and 90 s fall timing feels right.
- How the thud and knock sound, once recorded.
- Draw calls, frame time, texture memory and image parity on Ralph.
