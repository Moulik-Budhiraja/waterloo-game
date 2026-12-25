`design\specs\gamepad-controls.md` is corrected. The checker passed with 5 milestones, and the spec is 8,793 words. I traced everything in code and ran nothing in the game.

**Serious**
- The capture harness never starts `frame`, so a reader there would not run in tests. An uncaught reader error would also stop the game loop (`src/main.ts`).
- The assist and rumble checks started with `keyboard` selected, so they could not pass. `reset` now selects the pad (draft's own rules).
- `Controls.onClear` holds one function and already has an owner. The spec now adds a separate hook (`src/things/player-activity-state/thing.ts`).
- World prompts do not use the glyph provider. They are drawn in `LiftPanel.sync` (`src/lift.ts`).
- Own-hit rumble used a `contact` notice that cannot tell a person from a wall. It now uses damage `resolved` events (`src/things/damage-model/model.ts`).
- The real-punch check had no resident at F. It now uses resident 100064 (`tests/contact.mjs`).
- A setup error in one feature stops them all (`src/things/feature-modules/index.ts`).

**Medium**
- Y must try the framework's prompt first, and the D-pad and A do nothing on the plain map page (`src/things/ui-framework/thing.ts`).
- Menu with the phone open would also open the map (`src/main.ts`).
- A refused run dropped the speed to 0.65 m/s (`src/input.ts`).
- Pad speed scaling would have affected swimming, vehicles and seats (`src/main.ts`).
- The assist height limit is 0.72 m, not 0.81 m (`src/encounters.ts`).
- Fall, fire and breath damage are now excluded from hit rumble (`src/things/damage-model/body.ts`, `exposure.ts`).
- The lift, bench, throw and fall checks now use existing setups (`tools/things/ui-framework/check.mjs`, `src/things/interaction-arbitration/qa.ts`, `tools/things/physics-and-ragdoll/throws.mjs`, `tools/things/jump-and-landing/high-falls.mjs`).

**Low**
- C, Q, X, emotes and right mouse are now marked as planned (`src/input.ts`).
- Nothing reads `lastInput` (`src/input.ts`).
- View stops are now 2.7, 4.85 and 7.2 m (`src/camera.ts`).
- `physics-and-ragdoll/qa.ts` does not exist, so the caller list is fixed.
- The follow turn is −0.090 rad, not −0.091 (recomputed).
- The performance check now times batches and stops the whole feature host (`src/main.ts`).

**NEEDS A RUNNING GAME**
- Feel of the sticks, triggers, assist and rumble on a real controller
- Which browsers and pads actually rumble, and the real cost of `getGamepads`
- Reader time and listener growth on the build Mac
- Glyph legibility, prompt width and contrast over snow and at night
- Measured walking speeds and jump height against the tolerances
- Whether resident 100064 is present and the punch lands from that position
