The checker passed ("Spec ready: 7 milestones"). `design\specs\dating-and-romance.md` has 9,994 words. All 22 checks and 7 milestones remain. Everything was traced in code only; nothing was run.

**Serious**
- Nora talks through `greet`, not `talk`. Bea only waves; Maya and Ivo have no conversation (`src/neighbours.ts`, `src/connections.ts`).
- The harness's manual minute stops the clock and removes Nora's E prompt. Setup L now resets both and ends the running book errand (`capture-harness/browser.mjs`, `game-clock/live.ts`).
- The messaging source lacked the required `current` and `subscribe`, plus `quote` and `position` (`messaging-backend`).
- Residents cannot send free text, and only a waiting host asks "where are you". Added an optional `say` (`messaging-backend`).
- Answered invitations already score a `reply`. Added `scored` to prevent it (`messaging-backend/index.ts`).
- Private draws would have been readable by every feature (`resident-model/index.ts`).
- Gossip carries only the station shove; telling now uses `relay` (`reputation-and-gossip`, `perception/index.ts`).
- Optional dependencies do not exist, and one failed setup stops everything (`feature-modules/index.ts`).
- Relationships accepts only the current minute, so check 21 could not pass (`relationships`, `game-clock`).

**Medium**
- Sightings name no actor, need face angles, and building windows block sight; checks 13 to 15 were corrected (`perception`).
- Number trading refuses near strangers (`phone-network-and-numbers/network.ts`).
- Check 10 used a preview that does not exist; it now expects [2, 3, 2, 0, 0] (`relationships`).
- Check 4 is now [2, 2, 1, 2, 0], because greeting adds familiarity (`connections.ts`).
- No class candidates exist today (`uw-course-timetable/release.ts`).
- Most residents have no body, so check 19 now has milestone 7 deliver them (`neighbours.ts`).

**Low**
- `Lester/308` is not a valid place key (`messaging-backend`).
- The harness camera is fixed at 56°, not 72° (`browser.mjs`).
- Resident totals include role people (`resident-model/index.ts`).
- Timing limits are now marked unmeasured, and timed outside the harness (`browser.mjs`).
- To stay under the limit, I shortened wording, including some reasons behind chosen values.

**NEEDS A RUNNING GAME**
- Whether the setup reset restores Nora's E prompt under the harness.
- Whether both cameras show the people unobstructed.
- Whether both faces are visible at 4 m in check 13's light.
- All check 22 timings, and the frame time without the service.
- Whether temporary bodies can enter and leave out of view at 308 Lester Street.
