The checker passed (`Spec ready: 7 milestones`) at 9,989 words. All 23 checks and 7 milestones remain. I traced everything in code and ran none of it in the game.

**Serious**
- **Flashlight beam:** `patch` repacks every fixed light, so it can't run each frame. Added a moving-light hook (`night-light-rendering/live.ts`).
- **Check 18:** "1 lux at 22.1 m" could never pass. The limit is 12.2 m for a moving person (`perception/senses.ts`).
- **Worker bodies:** they need an alias, a numeric ID and Navigation. Poses, clothing and talk need new hooks (`crowd.ts`, `connections.ts`, `resident-model`).
- **Doors:** real building doors aren't bound, so door checks use fixture doors (`buildings.ts`, `door-handling`).
- **Checks 5 and 7:** Columbia Place has one light zone per storey, not two (`window-light-at-night.md`).
- **Test time:** the pinned clock stands still and fixtures vanish on reload (`game-clock/live.ts`).

**Medium**
- **Checks 2 and 19:** door detours change the arrivals to 0, 45.2, 92.4, 137.6 and 184.8 s, and `overdue` to 23:45:05 (`door-handling/hand.ts`).
- **Check 8:** the clerk now follows the store spec: chime, 6 m, 1.33 m/s, within 5 s (`convenience-store-interiors.md`).
- **Check 9:** the canopy hid the till, so I moved the camera (`campus.json`).
- **O.Hime:** it has no bread rack or back room; both are now fixtures (`cafe-and-bakery-interiors.md`, `city-icon-food.ts`).
- **Weather and power:** there is no power signal, felt temperature or lightning distance (`environment-state/index.ts`).
- **Startup:** one setup error stops every feature (`feature-modules/index.ts`).
- **Interfaces:** unknown kinds now throw, and slow listeners are deferred and reported.

**Low**
- Defined the draw key `block-<id>`, which reproduces the 8 sites and 44 cleaners.
- The chase camera isn't 56°.
- Added missing built dependencies and marked which others are only specs.
- Performance limits are labelled chosen and untimed, with a baseline to measure first.

**NEEDS A RUNNING GAME**
- Whether the ground is clear along the Columbia Place path.
- Whether the views in checks 1, 9, 11 and 12 are clear, including through shop glass.
- Whether SECURITY is readable and the hand reaches the handle within 10 mm.
- Whether the lamp 0.35 m ahead clears the guard's body in every pose.
- Whether the crowd limit leaves room for the workers.
- Foot sliding, and how motions compare with footage.
- Ralph's baseline, the cost of moving beams, and pixel differences in check 23.

The corrected spec is `design\specs\night-and-shift-workers.md`.
