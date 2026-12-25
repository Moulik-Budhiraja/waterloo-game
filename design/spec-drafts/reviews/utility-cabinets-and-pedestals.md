The spec checker passes and the file is 9,949 words. I edited only `design/specs/utility-cabinets-and-pedestals.md`. I ran nothing in the game, a browser or Blender. The physics numbers come from running the game's solver in Node.

**Serious**
- Permanently jointed pedestals cost about twice this item's time budget, even asleep. They are now static and become movable only when a car is about to hit (`physics-and-ragdoll/service.ts`).
- The hold, release and slide figures came from a car with no wheels. I remeasured them with the player's car (`physics-and-ragdoll/car-lab.ts`).
- The player camera sits straight behind the student and hid every target device, so I moved the poses. The wide view at pose L was inside a tree (`src/camera.ts`, `campus.json`).
- The harness freezes the game minute, so the repair-time checks could not run. They now use an injected clock and separate cases (`tools/things/capture-harness/schema.mjs`).
- A used repair receipt, or a new hit during a repair, would have been refused. Each phase now has its own receipt, and a second hit books a new job (`damage-model/model.ts`).

**Medium**
- The barrier and the body would overlap and fail to register. Barrier faces are now hidden first with `replaceWorld` (`service.ts`).
- Up to 0.158 m of ground slope would have refused cabinet bodies. Pads and start heights now allow for it (`campus.json`).
- The run-over rule now separates a braking player from a stunned resident driver (`car-lab.ts`).
- Punches pass over pedestals, and the game has no player kick (`src/connections.ts`).
- The kiosk can already be climbed, so check 6 now allows it (jump-and-grab code).
- `closed` includes the Civic Holiday, so repairs use `holidays` (`game-clock/calendar.ts`).
- The test laboratory replaces the physics service, so this item must fetch it every update (`physics-and-ragdoll/lab.ts`).
- Service requirements now follow the milestone that first needs each one (`feature-modules.md`).

**Low**
- Fixed cameras take angles, not a target (`schema.mjs`).
- The Bell cabinet test tile lies outside the playable circle, so only the tool tests it (`campus.json`).
- `npm test` skips the tests that sit beside the code (`package.json`).
- The 100 m detail comparison was blocked by houses, so it moved to Frank Tompa Drive (`campus.json`).

**NEEDS A RUNNING GAME**
- Whether the poses frame each device clearly, and whether the three pedestals can be told apart at 12 m.
- Whether model detail changes stay invisible at the chosen distances.
- The cost of one `replaceWorld` call and one arming, plus frame time and memory at (−1160, 240).
- Whether a real punch reaches the cross-connect.
- How the topple, crush, tyre overlap and pad edges look.
- How the sparks, smoke and new recordings look and sound.
