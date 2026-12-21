# Arts Quad movement courses

Use Node 24 and the local capture-harness Chrome setup. From the source root run

```sh
node --test tools/things/movement-test-courses/course.test.mjs
node tools/things/movement-test-courses/check.mjs --out /absolute/new/directory
```

The directory must be new, with an existing parent outside the source tree. Use `--case arts-up`, `arts-down`, `arts-clear` or `arts-rain` for a partial run. Add `--video` for silent 30 fps diagnosis. This version covers the four Arts courses in milestone 1. It makes no claim about the other sites, release gating or the separate physics performance checks in milestone 2.

The command stages one private build. Each route has three fresh contexts. The first finds decisions. The second records the resulting still schedule. The third replays the second manifest. Controls dispatch after the photo at their boundary. In a trace row, `observations["movement-test-courses"].events` preserves emission order. Only a terminal motion counts a solve. Positive steps are local to the settled service tick. Contact fractions start at the previous step end.

Use `--compare /absolute/recording/root --out /absolute/new/report` to verify the three inventories and rerun comparison and damage checks without launching Chrome. Point it at the directory containing the case folders. Omit video in this mode. Reports contain relative paths to the original evidence. Read `report.json` last. Exit 0 means all selected course checks passed, 1 means bad input or an interrupted capture, and 2 means a measured failure. In a running comparison process, `readCourseFailure(id)` in `compare.mjs` returns a copy of the recorded failure. It never initiates relocation.

## Evidence and limits

The starting fixtures use the isolated controller laboratory at A and B with real Arts geometry. The camera pair comes from capture version 1. The controller owns each solve. The observer checks its committed supported segment using a capsule cast and standing query, the independently sampled movement ramp and the two shoe probes over the drawn stone levels. The controller does not expose internal curved sweep legs. A slide, flight or constrained segment cannot pass this profile. The synthetic pane and carrier cases exercise the comparator only.

The 21 April 2025 [university photograph](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/44/attachments/33) supports three groups of three. The model's 0.975 m rise is inferred. Paving and tread probes are separate, following the controller's own Arts checks. Paving has existing failures at the 5 mm pivot, 2 mm penetration and 15 mm swing limits. The report keeps these failures and rejects additional or worse ones.

The ambient lighting adapter publishes real host and worker durations in its observations. These differ even when every raw sample agrees. The raw capture comparison and its status are retained. For deterministic comparison only the three timing fields `started`, `cost` and `stages` from that adapter are separated. All other fields, including readiness, actor digests, every camera transform and raw RGBA hash, must match. Background atlas changes settle on the frozen simulation clock.

The command never updates `arts.json` or `reviewed.json`. A replacement needs the trusted parent and candidate results, passing independent checks and exact normalized replay, a review of the two views, and an explicit diff with rationale, owner versions and any input change. The reviewed summary contains no user recordings. The test-only mutations operate on independent copies.
