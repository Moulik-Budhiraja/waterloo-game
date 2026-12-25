The spec checker passes ("Spec ready: 5 milestones"). `design\specs\arts-lecture-hall.md` is 9,715 words, still with 15 checks and 5 milestones. It was traced in code and data only; nothing was run in the game.

**Serious**
- Lift: coordinates were the cabinet face, and the basement doors face away from corridor 007. The portal-to-lift route is 16.2 m, not 13.17 m (`src/arts.ts`).
- Portal: moved into the perimeter wall. It also needs a floor extension and a navigation link (`src/room.ts`, `navigation/index.ts`).
- Class change:
  - Navigation cannot start at a hall seat.
  - A student whose trip ends reappears seated (`src/crowd.ts`).
  - Doors admit one person at a time.
- Plates: `attachFloor` rejects a private inventory, and production plates are off (`room-plates/index.ts`, `campus-room-registry/release.json`).
- Damage: panes, walls and seats are already registered, and duplicate keys throw (`damage-model/world.ts`).
- Fallbacks wrongly assumed one built feature could fail alone (`feature-modules/index.ts`).
- Test clock: a minute set under `?qa` does not reach the clock service (`game-clock/live.ts`).

**Medium**
- The concourse already loads from outside, but patrons are drawn only within 23 m (`src/interiors.ts`, `src/crowd.ts`).
- The inner screens have no glass (`src/arts.ts`).
- Benches had no wall behind them, so both moved (`src/arts.ts`).
- Step lights need 288 against the kit's 256 (`lecture-hall-kit.md`).
- The arrow sheet cannot be hung until tunnel links exist (`room-plates`).
- The "WatCard needed" message is not in the code; it comes from `building-access-hours.md`.
- Tablets need their own damage key (`damage-model/catalogue.ts`).

**Low**
- There are 4 lift plans, not 3, plus 6 stair plans (`sites.json`).
- Corridor 007 is 1.90 m wide, not 2.03 m (`src/arts-plan.ts`).
- Five non-student patrons were missing (`src/arts-halls.ts`, `src/arts.ts`).
- The fallback timetable already exists (`uw-course-timetable/source.ts`).
- The player has no wheelchair body (`src`).
- Caller and test lists were incomplete (`src`, `tests`, `tools/things`).

**NEEDS A RUNNING GAME**
- What poses A–F and the wide cameras actually show, including chase-camera blocking.
- Whether the concourse and lamps read through the entry glass by day.
- Present draws, triangles and frame times on both devices.
- The cost of 127 route requests, the longer phone load distance and the step lights.
- Door queues and crowding during a real class change.
- Whether the 18 usable quad standing points avoid vehicles.
- How both benches look in place.
