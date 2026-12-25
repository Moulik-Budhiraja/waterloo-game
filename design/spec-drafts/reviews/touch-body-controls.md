The checker passed ("Spec ready: 6 milestones") at 9,975 words. Only `design\specs\touch-body-controls.md` was edited. Everything was traced in code; nothing was run.

**Serious** (paths under `src/`)
- If the registry fails to start, the old controls do not survive; every feature rolls back (`main.ts`).
- `Controls.clear()` never cancels resolver presses, and rotation never clears input (`input.ts`, `main.ts`).
- Guard cannot use `fight`, which is denied with a product in hand or mid-swing. It needs a new `block` intent (`things/player-activity-state/index.ts`).
- Climbing denies `move`, so ladder owners would read zero stick. The spec now adds raw stick values (same file, `input.ts`).
- The Throw provider's registration, offer fields and success test were missing (`things/interaction-arbitration/index.ts`, `connections.ts`).
- The Ledge rim exists only inside its recorded course (`things/movement-test-courses/sites.ts`).
- One finger cannot be cancelled by CDP while another is held, so check 3 was rewritten (from protocol knowledge, not a repo file).

**Medium**
- Holding Punch passes nothing on, and a scene tap bypasses the registry (resolver).
- Residents' blow timing already exists but was missed (`encounters.ts`).
- The Grab query omitted three rules, its cost and `registerGrip` (`physics.ts`, `things/jump-and-landing`).
- Harness time must be local with an offset (`tools/things/capture-harness/schema.mjs`).
- Coffee and satchel setup steps were wrong or missing (`tools/things/physics-and-ragdoll/throws.mjs`, `satchels.ts`).
- New cells need entries in the hide rules and `ui.reserve` slots (`main.css`, `things/ui-framework/thing.ts`).
- Recorded courses use their own clock, seed and viewport.

**Low**
- Ctrl is unsuitable as a key; C and right mouse are unbound (`input.ts`).
- Punch is hidden for 480 ms after a throw; plated food can still be thrown.
- Test file names, camera angles and the 55 px hit-area figure were added.

**NEEDS A RUNNING GAME**
- First Grab tick, stepped jump height, and full-stick behaviour at the rim.
- Tick when Dive appears, and dive distance.
- Whether the June course timings hold under the December clock.
- `findGrip` cost and the 1 ms limit.
- Clear standing points in a stairwell and a tunnel, which the builder must find and record. The Dana Porter point comes from another spec.
- Whether the wide cameras are unobstructed.
- Caption, clipping and overlap results in all 80 layouts.
