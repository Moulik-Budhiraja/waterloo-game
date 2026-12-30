# Waterloo Walk offline work, 29 December 2026

This backup contains unfinished work based on `e2c2e2fd`. It is separate from the playable release. No task approval or release is implied.

## Saved branches

All names below are under `backup/asus-20261230/`.

| Branch | Contents |
| --- | --- |
| `terrain-handoff` | Terrain lifetime fix and single verified grid read, with regression tests. |
| `build-level-of-detail` | Terrain changes plus experimental rendering, flight and transfer changes. |
| `build-building-classification` | Building identity reconciliation, coverage tools and tests. |
| `terrain-sampler-steps` | Earlier three-step history. Its final tree matches the existing `fix/terrain-sampler-budget` branch. |
| `all-work` | The 65 files changed by the two offline efforts together, plus this evidence folder. |

The original reference models and generation tools are on the base revision. The [candidate packet](art-reference-set/packet.json) contains the inspection manifest. [Reproduction instructions](../tools/things/art-reference-set/README.md) cover generating the gallery locally. Source photographs, raw municipal registers, private working data, generated builds and local caches are excluded.

## Findings and limits

* [Building classification](building-classification/offline-results.txt) has 893 evidence decisions. Another 133,123 review groups are unresolved. The saved code needs private local inputs to repeat the complete audit.
* [Terrain and rendering checks](level-of-detail/offline-handoff.md) describe the independent terrain fix. The isolated tests passed. [Performance results](level-of-detail/offline-report.md) include launch variability and the remaining 28 desktop and 29 emulated touch flight failures out of 60 frames each.
* [Measurement data](level-of-detail/offline-results.json), the per-launch samples and the [experiment log](level-of-detail/offline-notes.md) preserve the offline trials. The scripts are an archive of the experiment, including diagnostics for intermediate revisions. They assume the original local run layout and existing game pack.

For a read-only reproduction of the numeric summary with Node 24, set `L` to a scratch directory containing the archived `offline-*.json` files. Run `node < level-of-detail/offline-results` from this folder. The script writes `$L/offline-results.json`. The other scripts use `R` for the local run root, `A` for the art run and `WATERLOO_GIT_DIR` for the original repository's Git directory.
