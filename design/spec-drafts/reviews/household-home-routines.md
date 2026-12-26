**Checker:** passed, 6 milestones. **Words:** 9,988. Only `design/specs/household-home-routines.md` changed. I traced code and rebuilt the timetable calculation. No acceptance check was run.

**Serious**
- Ivo, Maya, Nora and Bea are drawn outdoors every day, not until 17:20, and a second body throws. Added a hook (`src/neighbours.ts`, `resident-model/thing.ts`).
- None of the six dependencies is built (`src/things/`). The draft now says so.
- A missing required feature or a setup error stops every feature and the map (`feature-modules/index.ts`).
- An `apology` outcome resets trust to 0 (`relationships/`). Replaced with a plain +1 liking.
- Commits are permanent, use the current minute only and are refused inside listeners (`resident-model/index.ts`). Now limited to met or drawn homes.
- Nothing provides knocking, and talking needs `crowd.selected` (`connections.ts`, `crowd.ts`). Milestone 5 adds the knock.
- Unrecorded lines get no captions (`voice-pipeline/index.ts`). They now use notices.
- Test setups now set the date through the harness, restart the pinned clock, and rebuild fixtures after reload (`capture-harness`, `game-clock/live.ts`).

**Medium** (rebuilt from the draft's rules, `population.json`)
- Ray packs Erin's lunch, not Noah.
- Remote workers' real shifts change the desk and television counts.
- Laundry is 718 loads drawn but 650 run. Showers are 1,557 plus 32 baths, not 1,593. Saturday care placements are 7, not 6.
- Eight separate roommate dinners ran past bedtime. Rule fixed.
- Perception cannot place people at home, and unentered rooms have light 0 (`perception/population.ts`, `scene.ts`).
- Yard people are not household members (`yard-life.ts`).

**Low**
- Sunset is 19:28, and 3 degrees is 19:07 (`sun-moon-ephemeris`).
- Harness cameras are fixed at 56 degrees (`capture-harness/browser.mjs`).
- `walk.homeLifeQA` needs a getter in `main.ts`.
- Performance limits are now labelled chosen, not measured.

**Not repeated:** the hourly time-use survey comparison, because the BLS site refused automated access. Milestone 1 must redo it.

**NEEDS A RUNNING GAME**
- Whether the player's body blocks the window from 2.5 m.
- Whether both cameras see the diners and beds clearly.
- Whether activities read by silhouette at 110 pixels.
- Whether E at 318's front door picks Knock over other offers.
- Whether the four Lester actors pose cleanly indoors and return.
- Whether reduced props match within 1 colour level at 12 m.
- Actual compose, frame, triangle and draw costs.
- Whether the chosen motion timings look right.
