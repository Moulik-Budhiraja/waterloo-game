`design/specs/go-and-intercity-coaches.md` is corrected in place. The checker passes ("Spec ready: 7 milestones") at 9,984 words. All 24 checks, 7 milestones and hooks remain; none has been run.

**Serious**
- Upper-deck headroom was 1.70 m but the player is 1.74 (`player-controller/cast.ts`). It is now 1.77 on both decks.
- Stairs exceeded the 0.20 m step limit (`player-controller/support.ts`); resized.
- Ground at bay 6C rises about 0.4 m above the terminal plane, and bus queries stop at x = 248 (`rail-line.ts`, `terminal-plan.ts`).
- Lines of 46 exceed the 43-person crowd list (`crowd.ts`), and overflow drawing excludes both stops (`level-of-detail/area.ts`). The unbuilt `crowd.guests` hook is now stated.
- The game clock is built. Skips never return "refused", and phone calls cannot interrupt them (`game-clock/index.ts`). Check 20 is rewritten.
- Check setups left time frozen (`game-clock/live.ts`).
- An error in `setup` stops every feature (`feature-modules/index.ts`).
- Nothing marks residents "out of town" (`resident-model/index.ts`). Riders are now this item's own residents.
- Suitcases up to 23 kg broke the 20 kg carry limit, and hand slots fail (`inventory-and-ownership/graph.ts`).

**Medium**
- A cycle path crosses 6C's queue; 6B's files hold 20, 18 and 12 (map and collision data).
- Milestone 3 checks needed people from milestone 4. Coaches could also leave with the player before milestone 6.
- Route 13 clears the shared coach collision grid (`bus-interior.ts`).
- Missing callers, tests and passenger state added (`physics.ts`, `camera.ts`, `main.ts` and others).
- Bag memories cannot name the bag (`resident-model/index.ts`).
- Bag timing needed press-service rules (`interaction-arbitration/index.ts`).
- The coach 8373 save migration was false: it exists only in `terminal-plan.ts`.

**Low**
- Wide view W now frames all three bays, at the harness's 56° (`capture-harness/browser.mjs`).
- There are three player positions, not four.
- The map source link, the Ring Road door point and the Phillip Street exit are corrected.

I recounted the GO timetable from the feed (same SHA-256). Trip totals, 390 s longest stay and zero bay conflicts all hold. Private timetables were not re-derived.

**NEEDS A RUNNING GAME**
- Frame cost of a 46-person line, 81 riders and 60 suitcases.
- Triangle, draw and texture totals.
- Whether 1.77 m decks and the stairs feel right to walk.
- Pull-out clearance on the 6C slope.
- What trees, roofs and lamps hide in views P, W, A, D and DW.
- Lower-detail image comparisons.
