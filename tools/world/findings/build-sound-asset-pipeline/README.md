# Interpreting the area delivery checks

Measured 20 December 2026 on an 8 GB M1 Air with browser output muted. From the source root, run `node tools/things/sound-asset-pipeline/check.mjs 3 "$OUT"` with a fresh external directory. Use a separate output directory for milestone 2. Keep audio and raw captures out of the release.

## Reading coverage

The streamed game plan contains only resident squares. The 141 keys in the compact directory must agree with the complete survey during the build. The five common recordings do not count as local content. With catalogue `352b79ff0063`, all 141 covered cells have no optional recordings. The entrance report classified 432 Waterloo entrances as covered and empty, 1,454 more as unavailable and all 2,867 Kitchener entrances as unavailable. These classifications say nothing about whether a door opens.

The player and camera probes use the staged game. The optional recordings, grants, traffic delays and 33 consumer examples are fixtures. The programme uses synthetic signals and an isolated caption session. The mouth probe follows its playhead without animating a resident. Compare the complete dry signal to the separately decoded chunks, then check both joins. In the withheld run the last available frame ends at 384000. The single seek at 432000 skips 48000 frames of the third chunk.

## Diagnosing a late bell

Read the three audio clock timestamps in each row of `08-bells.json`. The 121 ms limit applies from start to end, including any delay in requesting the stop. One run after a camera restore failed at 144 ms. The stop request itself arrived at 138.67 ms and the end followed 5.33 ms later. This identifies a late request in that run. The older 421 ms observation has no request timestamp, so its cause remains unknown. The probe waits for the restored camera to paint before ringing. It still checks all three full durations. The existing spatial replay retains its own independent limit.

## Release review

Check `missing-review.json`, `build-diff.json` and the milestone 2 report `05-pinned.json` together. Chrome's hall seam exceeded the jump limit and both footstep groups exceeded the peak ceiling. The [migration findings](../../../things/sound-asset-pipeline/README.md) give the separate decoder measurements. The staged migration and synthetic probes establish no rights, human listening result or approval for release.
