The checker passed ("Spec ready: 8 milestones"). The word count is 9,966, close to the 10,000 limit. All 26 checks remain. Everything was traced in code; nothing was run. Only `design\specs\vehicle-enter-and-exit.md` was edited.

Paths below are under `src\`; `things\` is `src\things\`.

**Serious**
- Tap and hold: the press must stay uncommitted with a stable offer (`things\interaction-arbitration\index.ts`).
- The active entry action blocked the choice dialogue, walking and driving input (`things\player-activity-state\index.ts`).
- Rear stances and pose T fall outside `nearby` (`driving.ts`).
- Passenger places do not exist; Milestone 5 now adds them (`main.ts`, `cabins.ts`).
- `transfer` cannot seat a player (`things\player-controller\controller.ts`).
- Feature failure at startup or in an update was missing (`things\feature-modules\index.ts`).
- Checks used an invalid date, field of view and fixture, and reloads the harness cannot do (`tools\things\capture-harness\schema.mjs`, `things\capture-harness\thing.ts`).

**Medium**
- Pose T faced away from the car. Check 7 turned the camera before pressing E (`driving.ts`, `main.ts`).
- Today's exit sweep refuses narrow gaps, so part-open exits need a new test (`driving.ts`).
- The test for people standing by the door was missing (`cabins.ts`).
- Unpaid reports block only "Get keys"; lost key cards were missing (`connections.ts`, `things\inventory-and-ownership\city.ts`).
- Full hands refuse entry (`things\player-activity-state\index.ts`).
- `operable` blocks entry in three places (`driving.ts`, `connections.ts`).
- Navigation quotes are asynchronous; the path is now local (`things\navigation\index.ts`).
- No player position is saved (`city-state.ts`).
- Escape also opens the map (`input.ts`).

**Low**
- The front door seam does not match the hinge (`tools\vehicles.py`).
- The phone also starts entry (`connections.ts`).
- Caller, test, script and text-key lists were corrected (text search, `things\localized-text-system\messages.ts`).
- "Locked" ends at `refusal` (`design\specs\door-handling.md`).
- The 0.30 rad spine lean is now marked chosen (`design\specs\character-animation.md`).

**NEEDS A RUNNING GAME**
- Pose T: ground height, camera obstruction, and whether the sedan's offer wins.
- Hand reach at each stance, and head and foot clearance.
- Whether the leaf ahead of the hinge stays hidden, especially on the sport.
- Walking arrival times and camera smoothness.
- Clear view from the wide cameras at C and T.
- Frame time, draw and memory costs.
- The 95% usable-door target.
