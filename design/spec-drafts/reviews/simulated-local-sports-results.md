The checker passed ("Spec ready: 8 milestones"). The spec is 9,993 words and still has all 26 checks. I traced it in code only; nothing was run in the game.

**Serious**
- The Auditorium is outside the playable world, so travel there throws (`src/geo.ts`, `world-streaming/index.ts`). Its checks now use the plaza, and check 20 uses the Columbia Icefield.
- Attendance used calendar anchors that are parcel centres or null; one is 166 m from its arena (`events-calendar/places.ts`, `city-wmrc-plan.ts`). The spec now has its own venue points.
- The capture harness cannot reload or call this item's controls (`capture-harness/run.mjs`, `browser.mjs`). Milestone 1 now delivers a driver, `live.mjs`.
- One feature cannot restart or fail alone (`feature-modules/index.ts`). I rewrote `fail()` and the load and subscriber errors.
- "You were there" relied on ticketed audiences and gossip, which cannot supply it (`events-calendar/attendance.ts`, `reputation-and-gossip/index.ts`). It now needs `present` reports.
- A rejected save stays protected and blocks later writes (`save-state/store.ts`).

**Medium**
- Calendar cancellation ignored its time argument, and moved sessions were missed (`events-calendar/index.ts`, `catalogue.ts`).
- Two homecoming games have no session of their own (`varsity.ts`, `programmes.ts`).
- Only bodies in `crowd.selected` can be talked to, so check 17 now resolves the resident ID (`connections.ts`).
- `relative()` is private and must be exported (`programmes.ts`).
- Check 25 could not measure time while `prime` replaces `performance.now` (`browser.mjs`).

**Low**
- Added: a fixed sky decides rainouts (`weather-system`), `failed` skip receipts (`game-clock`), projected earlier seasons (`programmes.ts`) and practice-only scoreboards (`city-wmrc-arena.ts`, `park-stadium.ts`).
- Trimmed some source notes and rationale to stay under the limit.

I re-ran the hockey rules in Node: the 6-5 Windsor and 6-2 Lakehead results match. I did not recompute the baseball, basketball, table, playoff or betting numbers.

**NEEDS A RUNNING GAME**
- Whether the Icefield pose (-504, -620) is unobstructed. Map data shows open ground; the spec gives a fallback.
- Whether a talkable resident is near the plaza at noon on 26 November and stays within reach.
- How the talk choice and QA panel look on screen.
- Update time, first-table time and save size on Ralph.
- Whether `live.mjs`, once built, settles, skips and reloads as described.
