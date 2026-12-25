The spec is corrected and fully traced. The checker passed ("Spec ready: 5 milestones"), and it is 9,986 words. Nothing was run in the game.

**Serious**
- `Encounters` fights only the player and refuses indoor positions. Resident fights now run here, with bodies registered first (`encounters.ts`, `damage-model/model.ts`).
- Pool ignored the shipped `Billiards` physics. Shots, timings and check 6 were redone; stepping the class alone in Node agreed within 0.004 s (`west-pool.ts`, `west-cue.ts`).
- Staff noticing relied on perception and gossip. It now uses clear rays or a bartender (`perception`, `reputation-and-gossip`).
- Only patrons in `crowd.selected` with a numeric ID can be talked to. The cap is 43 bodies, or 26 on touch (`crowd.ts`).
- One `setup` error, or a missing `requires` name, stops every feature (`feature-modules/index.ts`).
- `EventsCalendar.register` cannot add trivia nights, so this item keeps its own table (`events-calendar`).
- Checks now use `when`/`seed`, and say which milestone delivers each `walk.pubs` control (capture harness).

**Medium**
- Broken parts stay broken in the save, so replacement needs the repair calls. Bottles and screens must be `glass` (`model.ts`, `parts.ts`).
- Existing seats must not be registered twice (`catalogue.ts`).
- The clock runs at real speed, so quarrel odds and arrival times were reworked (`game-clock`).
- `Connections.hit` already files Assault, so this item files none (`connections.ts`).
- `walk.info()` gives one total and no texture bytes, so check 15 was rewritten (`main.ts`, `meter.mjs`).
- Scene H is outside the crowd and `Connections`, so player punches moved to Molly's (`crowd.ts`, `connections.ts`).
- Cameras M3 and H3 were added, because M2 and H2 missed the left screen and dartboard (`shops-east.ts`, spec geometry).

**Low**
- Both Molly's screens tilt, so the left one's lower edge is 1.892 m, not 1.889 (`shops-east.ts`).
- Walking speed is 1.93 m/s (`physics.ts`).
- The catalogue pint has no strength, so 5% is marked chosen (food catalogue).
- Missing callers and tests were added (`west-pool.ts`, `west-village.test.mjs`).
- Unknown fixture kinds now throw (spec interface).

**NEEDS A RUNNING GAME**
- Whether poses and cameras M1–M3 and H1–H3 have clear views.
- Whether both Molly's screens fit and read well.
- Whether Molly's baked light lets residents see at their seats.
- Whether an ordinary walk registers as a 1.5 m/s bump.
- Frame time, draw calls and texture memory.
- How the pool and dart poses look.
