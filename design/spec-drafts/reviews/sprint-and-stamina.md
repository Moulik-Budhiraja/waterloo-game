The spec is corrected in place at `design\specs\sprint-and-stamina.md`. The checker passed ("Spec ready: 5 milestones"), and it is 8,775 words. Everything was traced in code; nothing was run.

**Serious**
- Check 9 stopped every feature. A new `fail()` test control releases only this item (`src/things/feature-modules/index.ts`, `src/input.ts`).
- Reserve never refilled in cars, on bicycles or in seats; it now follows one gameplay clock (`src/things/player-controller/controller.ts`).
- Throws were charged as punches, and "satchel swing" does not exist (`src/connections.ts`, `src/satchels.ts`).
- Motion samples lacked requested and granted sprint; two fields added (`controller.ts`).
- Chest scaling stretched the head and arms; now chest pitch and shoulder rise (`src/things/character-animation/rig.ts`, `base.ts`).
- Booked Exhaustion saves are converted before the cause check (`src/recovery.ts`).
- Warning breath overlapped the first winded breath; it now fades in 0.08 s (the draft's own numbers).

**Medium**
- Gauge also hides during the 30% hold (`src/things/hud-core-readouts/index.ts`).
- Refused saves stay protected, so new training is lost on reload (`src/things/save-state/store.ts`).
- Arrival uses the travel action, not `generation` alone (`src/things/player-activity-state/index.ts`).
- Loads over 20 kg removed (`src/things/inventory-and-ownership/graph.ts`).
- Caption inventory change added (`tools/things/subtitles-and-captions/inventory.mjs`).
- Ring Road is drive 24 (`public/assets/campus.json`).
- MC 2066 uses harness level `"2"` and the player camera (`src/things/capture-harness/thing.ts`).
- Check 4 now expects winded 2.11 s after the press (`controller.ts`).
- Test time uses harness `when` and `seed` (`src/things/capture-harness/browser.mjs`).

**Low**
- Added `fr-CA-pending.json` to the message deletions (`tools/things/localized-text-system/`).
- Explained why `prepareBreath` cannot be used (`src/things/voice-pipeline/effort.ts`).
- Replaced `record` and `inputs` with harness cameras and inputs (`tools/things/capture-harness/schema.mjs`).
- Removed a touch Sprint button that does not exist (`src/input.ts`).
- Corrected the test-row reason (`src/things/damage-model/model.ts`) and the claim that exhaustion slows the player (`src/recovery.ts`).

**NEEDS A RUNNING GAME**
- Whether poses R, L and S, the Arts steps, MC 2066 and the Arts Quad are clear, and the wide cameras unblocked.
- Whether `follow` stays unblocked around Ring Road.
- Whether live collision or bridges interrupt the swim.
- Whether the heave reads from 3 m without gaps at the collar, shoulders or backpack.
- How the breath sounds, and the 3 m/s jog looks.
- The real update cost against the chosen 0.05 ms.
- Feel: the 2.5 s pause, 5 s sprint, and punch and mantle costs.
