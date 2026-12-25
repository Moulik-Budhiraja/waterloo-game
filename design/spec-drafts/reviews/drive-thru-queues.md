The checker passed (6 milestones). The spec is 9,998 words, with all 20 checks kept. Everything was traced in code or map data; nothing was run in the game.

File: `design\specs\drive-thru-queues.md`. Proof paths are under `src\`.

**Serious**
- E in a slow car already means "exit"; Order and Pay now outrank it (`main.ts`).
- `interact` and `pickup` are refused while driving, and an open list stops driving (`things\player-activity-state\index.ts`).
- `purchase` charges and hands over together. Now pay first, food later, one item, open bag needed (`city-state.ts`, `things\food-and-drink-items\journal.ts`).
- Cars are not saved; load rule and check 13f rewritten (`city-state.ts`).
- A capture case cannot call test controls mid-take, and the clock is pinned. Added a scripted fixture and `clock` (`things\capture-harness\thing.ts`, `things\game-clock\live.ts`).
- Today's cars cannot enter lots; required `traffic-driver-ai` milestones are now named (`traffic.ts`).
- The site spans two streaming pages (`things\world-streaming\ground.ts`).
- A setup error stops every feature and the map (`things\feature-modules\index.ts`).

**Medium**
- No window, head-turn or hand-over animation exists; only the 10 nearest drivers are drawn (`cabins.ts`).
- The voice consumer list is closed (`things\voice-pipeline\consumers.ts`).
- PLAYER-S stood in a lot aisle; moved (`public\assets\campus.json`, outside `src`).
- The "Drive Thru" sign is at this site, not a car wash (`city-fuel.ts`).
- Streamed `parked:` rows also need filtering (`stalls.ts`).
- Settling an interrupted payment needs a new `charged` hook (`things\economy\city.ts`).
- Unknown names now throw; slow listeners cannot delay payment (design rules added).

**Low**
- Wrong price file: `prices` is in `city-state.ts`.
- Fixed cameras need absolute heights (`public\assets\ground.bin`).
- No code applies coffee's stamina mark (`things\food-and-drink-items\catalogue.ts`).
- Time limits are labelled chosen and untimed.
- The outlet extract and queue prototype are not in the repository, so outlet counts and prototype results could not be repeated.

**NEEDS A RUNNING GAME**
- Whether trees or the speaker post block any camera view.
- Whether the hand-over reads through the glass from PLAYER-W.
- Ease of stopping within 0.6 m of the window.
- Whether a 5 s pause after Escape feels right.
- Clearance beside the pump islands in motion.
- Frame-time baseline, then the 0.5 ms and 0.2 ms limits.
