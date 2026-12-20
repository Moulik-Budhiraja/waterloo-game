# Ring Road night lighting, milestone 3

Run these from the source root with Node 24 and Chrome on macOS. Each output directory must be new and outside the source. Use a single browser at a time.

```sh
node tools/world/findings/spec-night-light-rendering/audit.mjs
node tools/things/night-light-rendering/check.mjs --case 6 --out ../night-city
node tools/things/night-light-rendering/check.mjs --case 7 --out ../night-trip
node tools/things/night-light-rendering/check.mjs --case 8 --out ../night-grid
node tools/things/night-light-rendering/profile.mjs ../night-drain
node tools/things/night-light-rendering/measure.mjs ../night-ordinary --paired
node tools/things/night-light-rendering/measure.mjs ../night-4096 --population=grid --paired
node tools/things/night-light-rendering/measure.mjs ../night-peak --population=peak --paired
```

Check 6 with `--stress` also runs the density and overlap sequence on the same player after recovery. Use `--replay ../night-city` only with matching staged game bytes. It verifies the random state, people and traffic against the independent recording. The full reference forces the detail, sky and surface providers. Legacy skyline and tree selection has its own comparison because it changes actual geometry. Inspect the raw legacy difference as well as the comparison with both views using those retained meshes. A nonzero legacy difference can remain visible even with zero lighting residual.

For overhead visibility, the centres logs list every test id with no brighter pixel in its projected 3 × 3 neighbourhood when comparing the full scene against a draw without the lens batches. Nearby projections can overlap, especially with the four vertical copies. The count measures visible neighbourhoods. The fixture sample below one of the 80 cd points checks the independent receiver term, including the blue channel on reversal and zero after removal.

The profile drains the GPU queue after each draw with a readback. Its fixed-camera sequence alternates full, moving only, static only and control in both orders. The readback includes synchronization and presentation overhead. It does not give GPU timer-query durations. The optional `--diagnose` isolates static categories on desktop. Disabling the barrier links there is diagnostic only and changes the image.

The measurement script without `--paired` records one fresh full/control draw pair, checks all 121 actor boundaries and runs a separate uninstrumented interval pass per layout. The longer command additionally uses the performance runner's three ordered pairs with separate memory runs. Check owner time, bytes and scene ceilings on calibrated hardware. The GPU buffer and backing-store counts in the fixture logs exclude host object graphs, driver overhead and transient build allocations.

Use `--case 8 --device desktop --overlap` to isolate the peak round trip and cancellation after testing the other populations. A second run in a new context helps distinguish a late disposal error after forced context recovery. On this M1, old objects produced GL 1282 before the first moving upload. Both upload calls, the first visible frame and the settled frame gave 0. A subsequent trip in that deliberately restored context also reported stale object deletion and failed the strict lens readback. Keep the error check enabled.

## Local run on 20 December 2026

Chrome Metal on an 8 GB M1 Air with other work active. One ordinary 120-interval pass per mode on each layout, with 121 matching actor and camera boundaries in each draw pair. Values in milliseconds.

| Layout | Metered p95 full / control | Uninstrumented p95 / max | Extra calls / triangles |
| --- | --- | --- | --- |
| 1280 × 720 | 174.8 / 59.5 | 145.6 / 300.8 | 2 / 0 |
| 844 × 390 coarse touch | 71.2 / 27.8 | 75.3 / 151.1 | 2 / 0 |

Both timing targets were missed. Adding the 16,384 test points gave 26,756 registered lights on desktop and 26,730 on touch. The texture, point buffers and retained CPU backing arrays accounted for 14.17 and 14.18 MiB at those snapshots. Full peak heap and the three-pair matrix remain unverified.

The drained crossover profile at the same eye used six alternations and 24 updates. Before this change the desktop full/control medians were 299.7/45.3 ms. Afterwards they were 158.9/45.8 ms with moving lights alone at 51.3 ms. Touch went from 120.6/24.2 to 79.0/29.0 ms with moving lights alone at 29.6 ms. Exclusive update medians with the queue drained went from 14.2 to 8.4 ms and 8.8 to 7.1 ms. Remaining cost is concentrated in static receiver evaluation, particularly interior lights. Other shared changes and concurrent machine load also varied across runs.
