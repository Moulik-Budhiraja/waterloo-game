The draft `design/specs/block-and-dodge.md` is corrected in place. The checker passed ("Spec ready: 6 milestones") at **9,998 words**, and all 22 checks and 6 milestones remain. I traced the code and ran three pure functions in Node, but no game or tests.

**Serious**
- A source in `Controls.sources` never gets the hold or release, and an uncommitted tap blocks the button (`interaction-arbitration/live.ts`, `index.ts`).
- One setup error stops every feature, not only this one (`feature-modules/index.ts`).
- The player's punch pose is reset by a second `life.pose` before drawing (`main.ts`, `character-animation/base.ts`).
- Walking always turns the body, so guarding needs a new controller hook (`player-controller/drive.ts`).
- A fully blocked punch would retry every frame (`connections.ts`, `encounters.ts`).
- Fighters walk home after about 12 s, which broke the long checks (`encounters.ts`).
- Movement sweeps ignore people (`player-controller/controller.ts`).

**Medium**
- Any hit knocks a carried satchel away, even a guarded one (`damage-model/thing.ts`).
- The offer's item `fists` fails with a satchel (`interaction-arbitration/thing.ts`).
- The touch layout has no `register`, and the only settings slot is taken (`touch-hud-layout/thing.ts`, `map-settings.ts`).
- Animation layers hold rotations only, so a duck needs its own pose step (`character-animation/layers.ts`).
- Muting sound also stops captions (`sound.ts`).
- Test time now uses the harness `when` and `seed`; cost is timed outside it (`capture-harness/browser.mjs`).
- Health is saved and has no direct setter (`damage-model/model.ts`).
- Checks 3, 4, 9, 12, 15–19, 21 and 22 were rewritten. For example, check 17 punched "the air" with Alex 0.83 m away.

**Low**
- `blow()` returns an object, so the draft now uses `.dose` (`fitness-skills.md`).
- More callers are listed (`satchels.ts`, grip, fall and perception tests).
- Unknown kinds of blow and failing listeners now have rules.
- Nearby fighters have no reduced-detail form (`crowd.ts`).
- Cost limits are labelled chosen and unmeasured.
- Confirmed: Alex's guard chance is 0.348, drawn 365 times in 1,000.

**NEEDS A RUNNING GAME**
- Whether the shipped punch is really invisible.
- How the wind-up, guard, duck and dodge look, including fists near the face and foot sliding.
- Whether people can name the punching hand at 240 ms.
- The tired-punch miss rate (10–60%).
- The shipped fight's cost, then this feature's.
- Whether the check 19 places work, and whether the Guard button fits at 390 × 844.
- Timings against GTA V and Red Dead Redemption 2 footage.
