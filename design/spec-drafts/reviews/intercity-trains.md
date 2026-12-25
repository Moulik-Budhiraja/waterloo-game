The checker passed on `design/specs/intercity-trains.md`: 9,983 words, 28 checks and 10 milestones. I ran only Node scripts and code reading, never the game.

**Serious**
- Features update after `transit.tick`, too late to carry the player. The spec now uses a new guest hook that sets `riding` (`src/main.ts`, `src/transit.ts`, `player-controller/controller.ts`).
- With no 07:38 on 21–31 December, the trains run out. The 07:45 now gets twelve coaches; all 124 dates then work (GO feed).
- On one track, VIA 87 would meet the empty 19:06 and the weekend 19:09. The spec now uses the mapped second track (OpenStreetMap, both feeds).
- The mapped platform edge is 3.5–4.3 m from the measured track, too far to step across. It is now 1.70 m, and PLATFORM moved (OpenStreetMap).
- `level-of-detail/residents.ts` cannot draw riders at Kitchener. This item now draws them.
- `crowd.guests` was treated as existing. The spec now adds it (`src/crowd.ts`).
- Perception has no glass, deck floors or lit interior for these trains, and its live service cannot see the lab. Check 17 is now a Node test (`perception/cabins.ts`, `scene.ts`).

**Medium**
- The fold-out step would hit the raised platform; coach 5 now has a sill.
- On 1 January the 05:26 found the platform taken.
- `wet` blocks walking aboard over the river (`player-controller/sweep.ts`).
- The two-deck floor rule is `boardingFloor` (`src/terminal-plan.ts`), not `support.ts`.
- Driven bodies never slow, so the train's speed loss is computed here (`physics-and-ragdoll`).
- The lab needed its own clock stepping, reopening after `restart()`, the `**/conditions` answer, and retries counted in `update` time (`capture-harness/browser.mjs`, `run.mjs`).
- The player cannot make noise yet, so check 15 forces it.

**Low**
- Riders need `residents.alias`.
- The clock's `skip` needs a `reason`; receipt statuses are now named (`game-clock/index.ts`).
- Arbitration uses `handle.report('commit')` and `handle.report('finish')`.
- `refund` needs a two-leg sale (`economy/ledger.ts`).
- An `update` error also stops dependent features (`feature-modules/index.ts`).
- I shortened wording throughout to get under 10,000 words.

**NEEDS A RUNNING GAME**
- Whether the player crosses the 0.20 m gap, stairs and coach ends smoothly, including at 31.29 m/s.
- Whether the chase camera works on both decks.
- Whether the nine views show what they claim.
- Whether the lab's page shifts are unseen and its sun and shadows look right.
- Triangle, draw-call and frame-time budgets, and the detail comparisons.
- Whether contacts, ragdolls and door back-off behave as written.
- Whether 160 riders board and leave in time.

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these were chosen, not sourced: train length per trip and riders per train; door, step, chime and lift timings; seats per deck, exact stairs, VIA seats per car and washroom count; which end VIA's locomotive is on; platform height; acceleration and braking.
