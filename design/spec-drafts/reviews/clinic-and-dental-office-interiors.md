**Checker:** passed ("Spec ready: 7 milestones", 19 acceptance checks). **Word count:** 9,998.

Everything was traced in code and data only; no check was run. I edited only `design\specs\clinic-and-dental-office-interiors.md`. Paths below are under the project folder.

**Serious**
- **Doors:** the game has one shared `access` function, which nothing sets today. Only glass leaves break, there is no knock, and doors close themselves (`src\things\door-handling\district.ts`, `hinge.ts`, `world.ts`).
- **Test time:** a pinned clock stands still, so waits would never end (`src\things\game-clock\live.ts`). Checks now use the real case fields (`tools\things\capture-harness\run.mjs`).
- **Places:** an entry point sat in a closed vestibule, a painted panel covered a new door, an X-ray room had no door, and painted doors backed onto new rooms (`src\shoproom.ts`, `src\shopgoods.ts`, `src\shops-west.ts`, `src\city-icon-service.ts`).
- **Saved damage:** `room:` keys follow creation order, so new pieces must come last (`src\things\damage-model\catalogue.ts`, `world.ts`).
- **Seated hold:** its owner must be registered, and it needs priority 250 to beat Stand at 240 (`src\things\interaction-arbitration\live.ts`, `src\things\player-activity-state\index.ts`).
- **Startup:** the draft assumed this feature could fail alone, but a setup error stops every feature and the map.

**Medium**
- Closed doors and walls cut sound by 12 dB with a 1,000 Hz low-pass (`src\things\audio-system\geometry.ts`, `graph.ts`).
- `performance-budget` normally provides no service, so it is no longer required (`src\things\performance-budget\thing.ts`).
- Material names now match the accepted list (`src\things\physics-and-ragdoll\impulses.ts`).
- The dog model has only `Walk` and no skeleton (`public\assets\dog.glb`).
- Perception, conversation and gossip limits were corrected (`src\things\perception`; gossip carries only the shove story).
- Added missed behaviour: posted landmark hours (`src\things\landmark-register\operations.ts`) and the fire/secured branch in `shopShell` (`src\shops.ts`).

**Low**
- Check 9 healing time is now 716.5 minutes, accepting 715 to 717.
- Corrected caller and test lists, pose coordinates, event names and a power-out contradiction.
- Unmeasured limits are labelled chosen and not timed.

**NEEDS A RUNNING GAME**
- The view and camera shortening at every pose.
- Whether the light map covers the new rear rooms, which perception depends on.
- Whether the stage area at (0, 0) is clear and accepts harness poses.
- Frame time, memory and draw calls.
- Navigation through the new doors, and clearance beside open 0.90 m leaves.
- Whether the seated hold beats Stand in play.
- The look of room K's cut panel and moved sign.
