The spec checker passed ("Spec ready: 4 milestones"). The draft is now 8,895 words. Everything was traced in code only; no check was run in the game.

**Serious**
- The Small player pose was inside an outdoor collider, so the harness would refuse it. I moved it to the clear south side (`src/physics.ts`, `browser.mjs`).
- The player hid the tree in the Big, Small and Added views; all three are re-aimed (`src/camera.ts`).
- The sky "Cloudy" is rejected; it is now Overcast (`schema.mjs`).
- Dropped cones came back on 1 January; the winter half now stays until 1 June (`seasonal-phenology/curves.ts`).
- The first 240-hour snow replay waited for frames that never run during startup or captures. It now runs in setup (`feature-modules/index.ts`, `browser.mjs`).
- Sprays passed the crown outline and could go below ground; their lengths and the slope rule are fixed (geometry in the draft).
- Nothing identified the 59 map trees before milestone 4. Milestone 1 now ships `bindings.json` (`campus.json`, `city-tree-inventory.md`).

**Medium**
- `requires` now lists `material-library`, adds the inventory only at milestone 4, and imports `registerCapture` directly (`capture-harness/thing.ts`).
- Wind, growth and cone-release fields are corrected (`weather-system`, `seasonal-phenology`).
- Weather hours before 2000 throw an error; they now count as no snow (`weather-system`).
- Check 11 could not be set up. It now has a replay control and expects a restart to affect every feature (`feature-modules/index.ts`).
- Check 12 needed a season pin that does not exist; milestone 3 now delivers it (`seasonal-phenology/thing.ts`).
- Check 13 left out flutter; the limits are now 0.834 m and 0.073 m (`tree-framework.md`).
- Check 3 and other mid-case changes now use page scripts. Fixtures and the weather seed are stated (`schema.mjs`, `weather-system/capture.ts`).
- Trees staged before registration are now staged again (`tree-framework.md`).
- Unknown test values now throw errors.

**Low**
- Triangle, texture and draw limits are labelled chosen and not measured.
- The 16:00 storm peak of 5.36 mm is added (`weather-system`).
- The 34 and 208 tree counts now say they include the tree itself (inventory data).

**NEEDS A RUNNING GAME**
- Whether all player and Wide views are really clear, especially Line, where map tree row 1801 hides part and the nearest crown is cropped.
- Replay cost at startup (about 95 ms under Node here) and at 6 hours per frame.
- Sky gaps, open share, bark, colour and snow appearance.
- Matching images between detail levels, and frame cost on Ralph.
