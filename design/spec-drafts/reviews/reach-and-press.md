**Checker:** passed (4 milestones). **Words:** 9,071. Everything below was traced in code. Nothing was run in the game.

**Serious**
- Pressing the picker or any panel open cancels the press, and nothing resumes. The lift order was rewritten (`interaction-arbitration/index.ts`, `main.ts`).
- Sales inside a press would silently fail without an activity token (`connections.ts`, `player-activity-state/index.ts`).
- One failed `setup` stops every feature, so the fallback was false (feature host).
- Rooms cannot call `register`. They now publish records (`room.ts`, `actions.ts`).
- Walk-away arithmetic was wrong: S gives a miss because the body turns (`player-controller/drive.ts`).
- Impossible checks fixed: E closes the picker (`lift.ts`), books give no offer (`main.ts`), and a held item blocks sales (`life.ts`).
- 193 vending props exist and only 45 sell. With the two Physics machines, 47 sell (`furniture.ts`, room files).
- Three lift test files were missing. Two call from 1.70 m, outside the new range (`tests/play.mjs`, `routes.mjs`, `interiors.mjs`).

**Medium**
- Blocked layers drop at once, so the module sweeps first. `fitContact` has no shoulder limit, so a facing rule was added (character animation).
- The microwave button sits inside its counter block (`west-renison-pantry.ts`).
- There is no card socket (`door-handling/card.ts`), and no product slots (`actions.ts`).
- Repeat fare taps leave the ring dark (`tap.ts`, `life.ts`).
- Keypad rows overlapped the screen (`furniture.ts`).
- Lift buttons are baked in and always lit (`room.ts`).
- No resident uses these controls, so checks use test actors.
- Test time setup added (`door-handling/check.mjs`).
- Missing-service, seating, slow-owner and listener rules corrected.

**Low**
- Feet are 0.025 m below the room origin (`room.ts`). Bench ground slopes, so each stance has its own height.
- Earth lift buttons (`eng-earth.ts`) and the bus reader (`bus-interior.ts`) now have heights.
- First-sound delays are listed per owner.
- The 2 ms and triangle limits are labelled chosen, with a baseline required first.

**NEEDS A RUNNING GAME**
- Arm reach, finger pitch and spine lean on the real body.
- Whether the 2.7 m camera fits at Lift.
- Sight lines through rendered walls.
- How the poses and wide views look.
- Baseline frame time and draw counts.
- Room totals: mine came from Node with a stand-in drawing library.

Edited only `design\specs\reach-and-press.md`. No edit was denied.
