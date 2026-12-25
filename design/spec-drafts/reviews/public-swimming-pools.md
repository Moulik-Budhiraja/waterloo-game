I traced and corrected `design\specs\public-swimming-pools.md` in place. The checker passed ("Spec ready: 7 milestones"). The spec is 9,973 words. Nothing was run in the game.

**Serious**
- Everything drawn in `Room.m` is solid, so water, ropes and fog must be separate meshes. Terrain is also solid indoors (`physics-and-ragdoll/world.ts`).
- Swimmers use `Walker.tick`, which reads 2D barriers, so basin sides need them (`main.ts:735`).
- Pools must stay out of `wet()`, or wading is blocked (`sweep.ts`).
- The pool entrances have no doors. Milestone 5 now adds them (`aquatics.ts`, `city-wmrc-pool.ts`).
- Four 0.2125 m board steps exceed the 0.20 m step limit; there are now five of 0.17 m (`aquatics.ts`).
- The slide ended over the splash basin. A dry shelf now sits under it (`city-wmrc-pool.ts`).
- The tower platform overhangs its ladder, and the swirl steps crowd it (`city-wmrc-pool.ts`).
- Checks now use harness `when`, `seed` and 60 ticks/s, not 120 (`capture-harness`).
- A rejected `setup` stops every feature and the map, so pool assets load later (`feature-modules`).

**Medium**
- WMRC heights were 0.025 m too low (`city-wmrc-room.ts`).
- `pac-gallery` and `wmrc-boards` stood too close to a rail and a planned chair, so both moved.
- The Silver Lake code list had wrong lines (`controller.ts`, `physics.ts`, `camera.ts`).
- Ladder and climb-out motions do not exist, so this item adds them (`player-controller`).
- Movement evidence must be re-recorded, and `pac-pad`'s start reads as blocked (`movement-test-courses/check.mjs`, `sites.ts`).
- Hall performance was never measured; a baseline is now required first.
- Guards need a way to show and hide (`Room.patron`).
- The well-fall explanation was wrong (`step.ts`, `floorAt`).

**Low**
- `business-hours` is `business-hours-and-staffing` (wishlist).
- The slide route has eight points, not eleven (`tests/city-wmrc.test.mjs`).
- `Mix.water` does not exist (`audio-mix-and-priorities`).
- Fixture halls do not survive a reload.

To stay under the limit, I shortened references, explanations and tables. All 29 checks and 7 milestones remain.

**NEEDS A RUNNING GAME**
- Whether all nine station views are unobstructed.
- Whether the corridor start at PAC local (22.80, 3.877) is clear.
- Whether the player can walk the new board steps, tower notch and swirl steps.
- Whether barriers topped at deck height never catch a walker.
- Each hall's baseline frame time and draw calls.
- Whether the 8 s swim and 12 s wade finish in time.
- How the water, fog, echo and detail levels look and sound.
