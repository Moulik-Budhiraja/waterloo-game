**Checker:** passed ("Spec ready: 5 milestones"). **Words:** 9,991. All 19 checks and 5 milestones are kept, some rewritten.

"Solver" and "room data" mean project code run in Node, not the game.

**Serious**
- View L was inside the Library stair core. View O was in an E2 office area with no route to the hall. Both moved (room data).
- Door sills, carpet faces and mats are solid, so the draft's crossings failed. Added `sill` and `finish` groups and new spill limits (`src/things/exterior-door-family/bodies.ts`, `physics-and-ragdoll/body.ts`, `world.ts`).
- Shift steering tipped the chair in 0.32-0.43 s, not 0.72 s. Steering and the turn check changed (solver).
- Knockdown needs about 5.1-5.9 m/s, not 3.2 (`physics-and-ragdoll/falls.ts`).
- Race invitations couldn't reach residents behind walls (`perception/senses.ts`).
- Seated players can't talk (`src/connections.ts`).
- One throwing `setup` stops every feature and the map (`feature-modules/index.ts`).

**Medium**
- Gossip can't carry race results. They now use `residents.commit` (`resident-model`, `reputation-and-gossip`).
- No caster sound kind exists (`perception/senses.ts`).
- Harness pitch signs, lab registration and time cases were wrong (`capture-harness/browser.mjs`, `thing.ts`).
- Standing is instant, and `aisle` means a transit seat (`src/life.ts`).
- Seats are identified by position, and physics runs after the camera (`src/main.ts`).
- Patrons don't walk (`src/crowd.ts`).
- Racers' chairs were 54 m away. Two fallback chairs moved to room 1732 (room data).
- Unit tests sat where they would never run (`package.json`).
- Default `resistance` slowed spins, and `forceAt` delayed sleep (solver code).
- The HF camera stood in the chair's path.
- Milestone 1 relied on spills that didn't exist yet.

**Low**
- Narrowest hall is 1.80 m, not 1.75. Stopping distance is 6.2 m, not 7. The E2 slope bends after about 10 m. Counter residents are on 52 floors (room data).
- Missing: base floor finishes (`src/room.ts`), `src/quantum-classrooms.ts`, the non-swivel biology chair (`src/biology-seats.ts`), and the furniture and pose specs.
- Sleep limit is 0.55 s. Voice and processor limits are now marked unmeasured.

**NEEDS A RUNNING GAME**
- All camera views and the look of the new positions
- Feel of stroke, spin and staff timing
- Tipping, sill, shove and rebound limits with the real chair body
- Light and ambient noise at the Help Desk and in the E2 hall
- Clerk's walk time and borrowed residents' indoor navigation
- Processor cost, including `beforeStep`, and voice count in a busy hall

Spec: `design\specs\office-chair-riding.md`. Short paths above are under `src/things/`.
