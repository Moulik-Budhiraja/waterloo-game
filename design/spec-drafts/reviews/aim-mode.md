I corrected `design\specs\aim-mode.md` against the code. The checker passed ("Spec ready: 5 milestones"). It has 9,979 words, with all 20 checks and 5 milestones kept. No check was run; everything was traced in code.

**Serious**
- Right-button service: arbitration has only `interact` and `primary`, and blur doesn't arrive through `clear()` (`interaction-arbitration/index.ts`, `thing.ts`).
- Turning: a standing player never turns and the 11 rad/s cap is conditional, so milestone 2 adds a `facing` yaw (`player-controller/drive.ts`).
- Speed limits: aim has no hook for them, so movement input is scaled (`src/main.ts:734`).
- Throws: a supplied velocity inherits nothing, and release snaps the heading and starts the old arm swing (`throws.ts`).
- Aim ray: water is never hit, `viewCast` works only in rooms, and glazed doors count as solid (`service.ts`, `world.ts`, `interiors.ts`).
- Aim point: features update before the camera, so it is computed after the final view (`src/main.ts`).
- Poses: a second `held` layer is refused, and the rig has no finger bones (`layers.ts`, `orders.ts`, `rig.ts`).
- `third-person-camera` is unbuilt, so no check can run today.

**Medium**
- An open map stops updates, so restoration finishes after it closes; check 10 rewritten (`src/main.ts`).
- `setup` errors stop the whole game (feature host).
- Nothing receives `aim.observed` (`perception/actions.ts`).
- Trees choose detail by distance only; check 18 rewritten (`trees.ts`).
- The harness freezes `performance.now`, so check 19 uses a `?qa` page (`browser.mjs`).
- Setup now uses real case fields, camera angles and supported inputs (`schema.mjs`).
- Player death doesn't exist (`damage-model/model.ts`).
- `walk.things.aim` was the wrong access path (`src/main.ts`).

**Low**
- Photo brackets are now 40×28 px; 44×30 overran the clear area.
- Check 14 moved from 21:00 to 23:30, because the June sun is still up at 21:00 (my sunset knowledge, not code).
- Check 6 distance is 9.92 m.
- File and test lists extended.

**NEEDS A RUNNING GAME**
- Cost of a 100 m ray, the 0.25 ms budget and the 110% draw limit, including finer trees.
- Views, floor heights and obstructions at F, C, U, B and L.
- Whether raised hands are reachable, clear the central square and leave no wrist gaps.
- Walking speed on the Waterloo Park pitch.
- Whether full and ordinary detail match pixel for pixel.
- Whether the temporary floor works at Kitchener City Hall, and which map tiles are absent.
