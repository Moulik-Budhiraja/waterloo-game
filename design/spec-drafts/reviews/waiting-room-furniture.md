The checker passed ("Spec ready: 5 milestones") and the draft is 9,989 words. I traced everything in code and ran nothing in the game. The only file I edited is `design\specs\waiting-room-furniture.md`; the paths below are relative to `source`.

**Serious**
- Residents cannot see through the new glass without a new barrier flag: `src/things/perception/scene.ts`
- The 99-point damage check could never pass: `src/things/damage-model/catalogue.ts`
- The window poses and check 3's start overlap today's black rows, and dividers hide the west rows from the main views: `src/shopgoods.ts`
- Room S and residents inside rooms do not exist yet. Milestone 3 now builds S: `src/interiors.ts`, `src/crowd.ts`
- Unregistered voice consumers throw an error: `src/things/voice-pipeline/consumers.ts`
- One feature failing at startup stops them all: `src/things/feature-modules/index.ts`
- Sitting is instant today, so timed sitting must be added: `src/life.ts`
- Old shapes are merged into the room mesh, so the fallback needs its own batch: `src/room.ts`

**Medium**
- Rows overlapped, and the corner counter's window run was wrong: `src/shopgoods.ts`
- Seat links must not renumber saved damage: `src/room.ts`
- Turn-taking misused the seat queue: `design/specs/furniture-interactions.md`
- Item fields and full pockets were wrong: `src/things/inventory-and-ownership/`
- Ticket 13 needs a booking: `src/recovery.ts`
- Checks lacked the level, waits, ticks and absolute camera heights: `tools/things/capture-harness/schema.mjs`
- `walk.info()` gives no byte count: `src/main.ts`
- 6 mm text cannot be read at 1.143 m, so it is now read at 0.30 m: arithmetic in the spec

**Low**
- Eye clinic seat spacing and chair depth: `src/eye-clinic.ts`
- Truwell's screen behaviour: `src/city-lester-service.ts`
- Notice board heights: `src/shopgoods.ts`, `src/east.ts`
- Test list named a file that is not a `.test` file: `tests/recovery-play.mjs`

**NEEDS A RUNNING GAME**
- How far the chase camera shortens at W window, W dispenser and in room S
- Frame time, draws and memory in the worst room, including today's baseline
- Whether reduced and full-detail models match pixel for pixel
- How the glass, seats and notices look, and whether the notices can be read
- Whether room S mounts and settles in the capture harness
- How speech sounds through the window's speaking port
