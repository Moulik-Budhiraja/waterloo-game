# EIT level 1 exit

The first outdoor frame kept the indoor height on every run. The steel sill covered that point on every exit. Across 1,313 EIT samples in the two running routes, the largest positive gap between the grounded walker and the top mesh was 0.499 mm. The replay flags a gap over 1 mm. The largest drop was 48.983 mm on the second outdoor frame at 30 fps. Entering EIT, the walker rose 25 mm one frame after crossing.

## What the camera saw

At 30 fps on the offset run, frame 7 was inside. All three movement steps of frame 8 still used EIT. The room then switched to outdoors at (−11.217041, −201.418997), or (−0.473974, 0.176559) in door coordinates. The grounded walker stayed at 2.089 m. The current build returned 2.049232 m for outdoor physics and 2.049027 m for terrain, below the earlier report of 2.062991 m and 2.049578 m.

A downward Three.js ray at the reported coordinates hit steel face 15846 at 2.123500 m before terrain face 39286. The [portal dimensions](https://github.com/Moulik-Budhiraja/waterloo-game/blob/main/src/buildings.ts) put the 400 mm sill between depths −0.165 and +0.235 m. The walker was 58.4 mm short of the outer edge and 34.5 mm below the top. A second ray at (0, −0.45) hit the mat at 2.107 m and tile at 2.089 m. Frame 9 reached depth 0.361920 m with the walker at 2.040017 m and paving at 2.039673 m.

Both shoes were in the air mid-stride on frame 8. Minimum left and right sole clearances were 170.4 mm over the mat and 171.7 mm over the paving. Scanning after each movement step gave the same horizontal position, a walker height of 2.049232 m and clearances of 167.5 and 142.5 mm. Both runs agreed again on frame 9. The extra scan advanced the height change on exit at 24, 30, 48 and 60 fps and on entry at 30 and 48 fps. It had no effect when the last step crossed the boundary, including at 90 fps with one step.

Walking the offset route at 30 fps without Shift exposed shoe clipping. On exit the right sole reached 78.6 mm below the steel top at (−0.59675, 0.21574) on frame 18. On entry the left sole reached 67.4 mm below it at (−0.64254, −0.02479) on frame 54. These are vertical offsets from the top face. The sill itself is 65 mm thick. Check the contact height against the sill and adjacent paving before changing room scan timing.

## Replay

From the synchronized source root, run the following with the project's dependencies and Chrome available.

```sh
node tools/world/findings/eit-exit-frame-height/replay.mjs ../evidence
node --test --test-concurrency=1 tests/science-approaches.test.mjs tests/eng-earth.test.mjs tools/world/findings/eit-exit-frame-height/support.test.mjs
npm run check
```

The replay bundles the game in a temporary directory and freezes the live clock for fixed updates. It sets the starting position and stride phase once per run. It steers with W toward (−0.80, 2.16) then (−0.80, 3.50) from (−0.44, −0.90), holding Shift when the goal is over 1.05 m away and advancing within 0.045 m. Entry reverses the points. The centre and C2 door 5 routes use side zero throughout. At 24, 30, 48, 60 and 90 fps the game took 3, 3, 2, 2 and 1 movement steps per frame. Only the ten offset control runs added a scan after each step.

The CSV gives the first frame after each room change and whole-route extrema in metres, including the starting sample. Each JSON trace records all movement steps and the resulting grounded state, active room, positions, signed height change and minimum signed clearance of each animated sole against upward-facing triangles. The replay renders the crossing and saves camera views by frame number. Compare offset-out-30-main-8-side.jpg with offset-out-30-control-8-side.jpg and offset-out-30-main-9-side.jpg. For contact, see walk-out-30-main-18-side.jpg and walk-in-30-main-54-side.jpg. The check accepts the measured threshold and rejects an injected indoor height on the first paving frame.

Follow-up: C2 door 5 has a separate grade mismatch beyond the sill. Approach on centre at 60 fps from depth 3.50 m toward 2.16 m then −0.90 m. At (−48.38283, −227.52385), depth 0.25233 m, the walker and physics agreed at 1.693613 m, 83.6 mm above the grass at 1.610000 m. Align the visible grade with the entrance ramp there.
