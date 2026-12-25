The checker passed ("Spec ready: 5 milestones"). The spec is 9,995 words by `wc -w`, with all 22 checks, 5 milestones and every hook kept. Everything was traced in code; no check was run.

Paths are under the project folder; feature names mean `src\things\<name>\`.

**Serious**
- `register` cannot add the championship, so it is now four rows in `data.ts` (`events-calendar\index.ts`).
- Leaving also sends `admitted:true`, so a visit now needs side 1 and a PAC key (`door-handling\lane.ts`).
- `clockQA.pin` does not move `now()` or events. Checks now use the harness `when`, then `live`, `unpin` and `skip` (`game-clock\live.ts`, `capture-harness\browser.mjs`).
- A setup error stops every feature, so this one cannot fail alone (`feature-modules`).
- Reservations use `assignment` in epoch minutes, not `commitment` (`resident-model\index.ts`).
- League weeks and finals did not fit the season (`design\specs\sports-rules.md`).
- Rosters relied on gender, which residents lack. Only 39 of 2,493 people qualify (`public\assets\population.json`).

**Medium**
- Timetable bookings are not released, so exam phase dates apply (`uw-course-timetable\release.ts`).
- Clock boundaries stop at minute 1,439, and event IDs refuse slashes (`game-clock\index.ts`).
- `fixtureId` repeats each year, so holds use the session `id`. Ledger cancellations arrive as `Effect` (`events-calendar`).
- A revoked card now ends a live grant (`door-handling\admission.ts`).
- Damaged saves block later writes (`save-state\service.ts`).
- The employee membership rule selects nobody today (`population.json`).
- Building `resolve` is asynchronous, so IDs live in `data.ts` (`campus-building-registry\index.ts`).
- The performance check used whole milliseconds and stopped every feature. Limits are now marked chosen and unmeasured (`src\main.ts`).

**Low**
- A missing card shows no light (`door-handling\admission.ts`).
- `room.ready` is a promise, not an event (`src\room.ts`).
- Existing fixed patrons and the 1,352 drawn seats were missing (`src\varsity.ts`, `src\pac-rooms.ts`).
- The weather factor reads `effectiveAt` at the hold start (`weather-system\index.ts`).
- `src\main.ts` also needs an import.

**NEEDS A RUNNING GAME**
- Whether the Gym, Pool, Gate and Field player and wide views are clear. Field stands among seats.
- Real compile, `count` and frame times against the chosen limits, including normal frame-time spread.
- The gate walk in and back out with this item's policy installed.
