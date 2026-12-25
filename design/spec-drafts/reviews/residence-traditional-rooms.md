The checker passes ("Spec ready: 7 milestones") at 9,989 words. All 23 checks and 7 milestones remain. Everything was traced in code; nothing was run in the game.

File: `design\specs\residence-traditional-rooms.md`

**Serious**
- Registering every loaded room would save it permanently. Objects now register at first interaction (`src/things/inventory-and-ownership/index.ts`).
- The capture setup was impossible: wrong adapter controls, time format and lens, and no reloads (`src/things/capture-harness/`, `tools/things/capture-harness/`).
- The player camera is third-person, not at eye height (`src/camera.ts`).
- A setup error stops every feature, and optional services cannot be looked up (`src/things/feature-modules/index.ts`).
- Ten services were described as usable but exist only as specs. Milestone 7 now waits for the interior runtime.
- Village 1, REV, Minota Hagey and the New Residence Building cannot be entered today, and the performance point was inside Claudette Millar Hall (`public/assets/campus.json`).
- Inventory does not report theft to perception, and nothing reacts to it (`src/things/perception/`).

**Medium**
- `provideDefaults` sets bedding states, not raised frames. CMH dressers did not fit under the standard bed (`design/specs/beds-and-bedroom-furniture.md`).
- Lights use candela and have no on/off threshold (`src/things/night-light-rendering/`).
- Larger posters need two hands, and the tall fridge is too heavy to carry (inventory).
- Each interaction offer sets its own reach (`src/things/interaction-arbitration/`).
- `tools/posters.mjs` makes shop menus and notices. Home-electronics' `extend` cannot offer a fridge.
- Existing decorative bedroom doors and some window spacings conflict with room widths (`src/west-college.ts`, `src/west-jerome-skin.ts`).
- Checks 1, 5 and 8 had cropped or blocked views; check 21 needed a moving camera.

**Low**
- Storey heights, poster-size decision names, missing colours, the substitute bench and missing test names.

**NEEDS A RUNNING GAME**
- Trees or slopes blocking the outdoor camera points, including (466, −30).
- Final framing and look of each room view, and comfort of the ordinary player camera in small rooms.
- Whether indoor light lets a witness recognize a poster theft.
- Whether the lamp threshold and brightness look right at night.
- Baseline and added frame time, draw calls and memory.
- Level-of-detail pixel limits, and whether check 21's one-step colour match is achievable.
