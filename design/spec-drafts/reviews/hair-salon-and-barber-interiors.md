The checker passed ("Spec ready: 7 milestones"). `design\specs\hair-salon-and-barber-interiors.md` is 9,998 words and keeps all 29 checks. Everything was traced in code; nothing was run.

**Serious**
- The 1.10 m face view would hide the player's body. It is now 1.35 m with its own camera mode (`src/people.ts`, `src/life.ts`).
- The seated style pick would be refused. It now uses intent `use` and takes no focus (`player-activity-state/index.ts`).
- Economy has no "visit key". Payment now uses producer, serial, quote and account revisions (`economy/ledger.ts`).
- A crash after a refund gave free hair. The pending record now holds the refund serial.
- `resident-model` creates no bodies. The fallback worker is now a guided crowd ID, which allows Talk and blows (`src/crowd.ts`, `src/connections.ts`).
- Any setup error stops every feature and the map (`feature-modules/index.ts`).

**Medium**
- Stage S has no room navigation (`navigation/thing.ts`).
- List priority counts only at equal rank (`interaction-arbitration`).
- The wheel sends `deltaY`, not notches (`src/input.ts`).
- Two shelves and two price boards broke the window rule and moved (`src/city-icon-service.ts`, arithmetic).
- Checks 1, 16 and 20 expected objects outside the view; turns added.
- Check 15's route did not fit the room; it is now 6.4 m and 5.0 s.
- Checks 5, 7 and 9 had no defined first row.
- Crash checks must block the `pagehide` save. Check 13 must pin the date again after reload, and its mirror view is replaced.
- Added pieces need their own meshes, the shared-geometry flag and handling of loaded rooms (`src/interiors.ts`).

**Low**
- Hair on the driver and dish-return figures, and the cycle helmet (`src/cabins.ts`, `src/main.ts`, `src/cycles.ts`).
- Brows are part 0 (`tools/models.py`).
- The harness draws at 56°, not 55° (`capture-harness/browser.mjs`).
- No power or water service exists.
- Budgets are labelled chosen and unmeasured.
- Check 27's limit on every pixel was unrealistic; the replacement is chosen.
- The Linden basin edge was mislabelled.

**NEEDS A RUNNING GAME**
- Whether 1.35 m frames the face well and clears mirrors and walls.
- Whether 100 px per row suits real mice and trackpads.
- Whether six fitted styles cover the head without gaps.
- Whether the guided worker walks, stands and works convincingly, with hands within 60 mm.
- Whether the test poses and wide cameras have clear views.
- Actual draw calls, memory and update time, and the visual difference between detail levels.
