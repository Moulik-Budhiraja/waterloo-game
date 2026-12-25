The checker passed ("Spec ready: 6 milestones") and `design\specs\3d-printing.md` is 9,987 words. Everything was traced in code or data only; no check was run.

**Serious**
- Filament ownership was wrong: only an item's producer can change or retire it, and 0 g items are refused (`src/things/inventory-and-ownership/index.ts`).
- The draft assumed several things crafting cannot do. It allows one job per person, and one owner's update replaces all their stations. Its own E offers compete with the printer's, and it lacks an order beneficiary, fixed staff skill and new use actions. The hooks are now assigned to milestones (`src/things/crafting-system/index.ts`, `thing.ts`).
- The test room was 200 m in the air, where the player cannot stand. It is now on level ground at Warrior Field (`src/physics.ts`, `public/assets/campus.json`, `ground.bin`).
- Fallbacks assumed optional services, but one setup error stops every feature and the map (`src/things/feature-modules/index.ts`).
- Print room messages cannot be sent, so notices use `city.notify` (`src/things/messaging-backend`).
- The close view camera was inside the player (position arithmetic).

**Medium**
- The test date fell in reading week, and demand was undefined for some term phases (`src/things/game-clock`).
- Tax, cash rounding, refund actor and till opening were wrong or missing (`src/things/economy`).
- Cost checks ignored that `walk.info()` adds every pass (`src/lens.ts`) and that the harness replaces `performance.now` (`src/things/capture-harness`).
- The following camera's arm is 4.85 m (`src/camera.ts`).
- Printer damage now goes through `registerPart` and `subscribe` (`src/things/damage-model/model.ts`).
- Taking another person's part, forcing two draws at once and starting with full hands did not match the code (`src/things/crafting-system/index.ts`, inventory `index.ts`).

**Low**
- An unrelated `printRoom` was missed (`src/city-court-services.ts`).
- The goose whistle relied on geese, which are absent from `src`.
- Mixed detail levels make a whole batch draw at full detail (`src/things/level-of-detail/index.ts`).

To fit the word limit, I removed the table's total and run columns. Both follow from the listed grams and the run formula, which check 7 now uses.

**NEEDS A RUNNING GAME**
- The four camera views, including blocked sight lines
- Warrior Field's finished surface, and any crowd or activity on the stage
- Whether failures, screens and support marks are readable
- Frame time, draw calls, triangles and texture memory
- Reduced-detail pixel comparison
- Sound balance with many printers running
