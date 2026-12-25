The checker passes ("Spec ready: 6 milestones") at 9,989 words. All 19 checks remain. This was a code trace only; nothing was run. The corrected spec is `design\specs\character-creator.md`.

**Serious**
- One failed feature stops the host and map, so generators now join a registry (`src/main.ts`).
- The scripted walk had no input route; added `controls.script` (`src/input.ts`).
- The panel could be dismissed and lacked docking, a footer and drag events; milestone 1 adds them (`src/things/ui-framework/panels.ts`).
- Falls ignore the activity token; "Start here" now waits (`src/things/physics-and-ragdoll/falls.ts`).
- The night lamp now uses the existing light service, with recomputed candela (`src/things/night-light-rendering/photometry.ts`).
- Receipts use producer and serial, with stored requests (`src/things/inventory-and-ownership/index.ts`).
- The first run opened before homes could be issued; it is now off until milestone 5 (`design/specs/housing-registry.md`).
- `?qa` made reload checks impossible; added `&creator=first-run`.

**Medium**
- Height must raise four camera terms (`src/camera.ts`).
- Today's catch limit is 1.84 m, not 2.30 m (`src/physics.ts`).
- Check 4 now expects 0.69–0.90 m (`src/crowd.ts`).
- Removed a duplicate backpack (`src/things/inventory-and-ownership/city.ts`).
- No player voice route exists (`src/things/voice-pipeline/consumers.ts`).
- First-run detection missed households and pets; second-tab detection needs a `storage` listener (`src/things/save-state/store.ts`).
- Preview camera now uses the bridge override (`src/things/material-library/bridge.ts`).
- Dog bites need the token test (`src/connections.ts`).
- Harness lacks wind, Control and Z, and fixes cameras at 56° (`tools/things/capture-harness/schema.mjs`).
- Check 16 uses real hall and lake starts (`tests/play.mjs`, `tests/silver-stroke.test.mjs`).
- Check 17 named presets that do not exist.

**Low**
- Heading 3.316 is chosen; the place's own yaw is 1.438 (`src/hud.ts`).
- Body hiding follows the `Chase` arm (`src/life.ts`).
- Token owner must be registered (`src/things/player-activity-state`).
- Named five scripts that never mention `?qa` (`tools/things`).
- Live lens is 55°; Feet framing gained a Shoes button.

**NEEDS A RUNNING GAME**
- Walk line clearance and ground heights (5.207 and 5.093 m). The draft's offline probe could not be repeated here.
- Clearance of the 130° preview arm and the N camera, and W's sight line.
- `Chase` framing at 130 and 218 cm.
- Light repacking cost, at up to 7.7 patches a second.
- Baseline frame time, calls and triangles in P and N.
- The addresses given to the five scripts when they run.
- The look of the preview and portraits.
