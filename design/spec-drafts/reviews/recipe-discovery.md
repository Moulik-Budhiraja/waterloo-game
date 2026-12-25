The checker passes ("Spec ready: 8 milestones"). The spec is 9,986 words, with all 31 checks and 8 milestones kept. Everything was traced in code only; nothing was run in the game.

**Serious**
- Only the issuing item can retire a thing. Added crafting `spend` (`inventory-and-ownership/index.ts`).
- No maker or team member has a body to talk to. Added guests, names and a timetable (`crowd.ts`, `city-state.ts`, `resident-model/sources.ts`).
- One failed setup stops every feature (`feature-modules/index.ts`).
- No shipped item registers a crafting station (`crafting-system/index.ts`).
- The take-apart hold must commit at 0.80 s or it cancels (`interaction-arbitration/index.ts`).
- Nothing walks residents to a bench or registers them for crafting (`crowd.ts`, `crafting-system/thing.ts`).
- Checks must pin the game clock (`game-clock/live.ts`).

**Medium**
- Crafting keeps only 256 results (`crafting-system/index.ts`).
- Visit results, fields and check 15 totals (`relationships/index.ts`).
- Notices last 4.0 s, and `waitUntil` can refuse (`connections.ts`).
- Glass blocks the ordinary sight test (`interaction-arbitration/geometry.ts`).
- Books only turn forward, and manuals need their own painter (`reading.ts`).
- The elective loan blocks taking manuals (`learning.ts`).
- Every `remote()` call uses phone data (`phone-network-and-numbers/live.ts`).
- Wrong probe controls; fixtures vanish on reload (`crafting-system/probe.mjs`).
- `walk.go` cannot reach level 10 (`main.ts`).
- Shifts have no weekdays (`population.json`).
- Activity owners must register (`player-activity-state/index.ts`).

**Low**
- Check 16 now uses p0005, since p0003 has a body (`neighbours.ts`).
- Level 10 has 36 shelves and 304 points (`porter.ts`, `library-map.ts`).
- Fixture catalogue registration and stock (`crafting-system/catalogue.ts`).
- E7 floor height and check 26 position (`eng-plan.ts`, `campus.json`).
- Unknown kinds are now refused, slow listeners isolated, and speed limits labelled unmeasured.

**NEEDS A RUNNING GAME**
- Whether the E7 1401 guest, class and far positions are clear, and `walk.go` lands in `PSE` level 1.
- Whether (−22.71, 40.55) in Dana Porter is clear and the 0.25 m walk to the bench works.
- Whether the wide views are unblocked, especially level 10, where the aisle is about 0.97 m wide and the camera sits 3.0 m back.
- Timing of `state` and `candidates`, once built.
- How guests, manual pages and lesson lines look and read.
