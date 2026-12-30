# Street furniture survey

This is a data provider for Waterloo and Kitchener. It registers 58 cold placement layers. The [59 consumer profiles](../../../src/things/street-furniture-survey/index.ts) return the full layer names for `PlacementService`. A final owner must handle all rendering, collision, migration and persistent state. Registration has no network or save work.

## Reproduce the pinned survey

Use Node 24 from the checkout root. No network is needed after collection.

```sh
survey=tools/things/street-furniture-survey
node "$survey/cli.mjs" check all
node "$survey/cli.mjs" review sign-supports --city Kitchener --id 43725
node "$survey/cli.mjs" gaps benches --city Waterloo --segment 26288 > ../union.json
node "$survey/cli.mjs" export waste-bins --consumer waste-bins --id physics > ../station.json
node "$survey/cli.mjs" validate waste-bins --file ../station.json
node "$survey/check.mjs" 2 ../survey-proof
```

`check all` regenerates each layer in memory and verifies every upstream ID against its disposition. Its last JSON line includes count deltas, group splits, open work keys and absent owner exports. The 19 December 2026 lock has 63,960 Waterloo and 95,357 Kitchener principal records. Including supplemental inventories gives 164,640. There are 15,566 unique OSM candidates plus three independently measured image observations. The Physics OSM point is counted once. Matches across tags are reported separately.

Each source selection and terminal ledger is canonical JSON compressed with gzip. The [atlas](atlas.json) pins SHA-256 digests, services, catalogue and owner link checks, and Overpass selectors. Municipal files include the queried public attributes, source metadata, UTC edit watermark, exact IDs, original page divisions and packed geometry. Convert dates stored in ArcGIS epoch milliseconds separately from the layer edit. The family declaration names the disposition file and column order. Join a row to its source key and feature ID, or use `review` with the local ID. Review geometry uses centimetres, exports and gap work use metres. The placement pending list groups unresolved IDs by source and reason. Nothing unresolved counts as an active physical part.

For a new collection use a fresh private directory outside source. Reuse that directory only to resume the same acquisition. A finalised selection in the cache is immutable. An interrupted batch can be reused only under the same header digest. Keep old inputs until the new locks and their decisions have passed review.

```sh
node "$survey/cli.mjs" collect all --live --cache ../new-survey-cache
node "$survey/cli.mjs" build all
node "$survey/cli.mjs" check all
```

Without `--live`, collect verifies local snapshots. A failed live refresh leaves the previous atlas usable and reports staleness. The placement writer publishes independently per family. A missing active identity cannot retire itself. Inspect the input diff before resolving a discontinuity. The original seven control selections remain independently reproducible in isolated tests with `check.mjs 1`.

## Record a photo pass

Start with a filtered gap export. The unfiltered queue includes all three areas of every municipal row and additional OSM ways. Use a street name or segment ID, a city, or an exact work key. For example `W/26288/0/right/benches` measures the right verge in first-to-last vertex order. `K/cell/28,32/sand-boxes` identifies ground within the 256 m grid. A cell and the municipal mask jointly limit scope. Repeated Waterloo segment 80996 keeps both original object IDs. Overlap and proximity links need review and confer no visibility.

Keep the revision and only the entries being edited. Follow [the schema](record.schema.json) and [synthetic example](record.example.json). Supply a dated frame, visible intervals and occlusions in metres, or polygons with holes within one cell. For street photos give a measured plan fit, controls, scale, level, transform and residuals. An exhaustive empty observation list can close a visible interval. Occlusions, unseen portions and disputed identities stay open. A change to the component shape invalidates its previous coverage. Preserve earlier references when remapping a reversal with `reverse`.

```sh
node "$survey/cli.mjs" record benches --file ../pass.json
node "$survey/cli.mjs" review benches --city Waterloo --segment 26288
node "$survey/cli.mjs" decide benches --file ../choices.json
node "$survey/cli.mjs" build benches
node "$survey/cli.mjs" gaps benches --city Waterloo --segment 26288
```

Use the current review revision for [decisions](decisions.schema.json). A distinct or same decision needs a dated evidence locator, named members and a reason. For the same object, choose the source for conflicting geometry and each differing detail. Attachments require a verified parent ID and revision. The [Physics decision](placements/waste-bins/decisions.json) documents the original field choices. The tests create synthetic passes in private roots only.

Exports carry the full placement ID, revision, evidence, aliases, decisions and source table. Sites, controls, supports and attachments are references. `--include-estimates` admits inferred positions. Validation compares the complete export with the cited publication, including weaker fields. Use a separate owner correction with new evidence for changes.

## Scope and attribution

The [Waterloo](https://data.waterloo.ca/) and [Kitchener](https://open-kitchenergis.opendata.arcgis.com/) inventories establish candidates. Contains information licensed under the Open Government Licence – The Corporation of the City of Kitchener. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL. The [Overpass mirror](https://overpass.openstreetmap.fr/api/interpreter) returned the two municipal area selections on 19 December 2026. Reconstruction nodes and ways are excluded from object counts. The dated municipal boundaries are historical coverage masks. Neither mask establishes current jurisdiction.

[Physics registration](../../world/findings/physics-waste-facing-evidence/README.md) gives an interpreted centre 1.274 m from the checked map point. Facing −0.48 radians is inferred. The [rack fits](../../world/findings/fix-model-campus-rack-1/README.md) use the 18 and 19 November 2026 photographs. Other candidates have unknown facing. Inventory positions are interpreted, approximate sketches and first-vertex extent anchors are inferred, and local grade is assumed explicitly. The [acceptance rules](publish.mjs) retain ambiguous or incomplete features in review. A dated site or buried network point cannot establish a visible lid, equipment count, sign face or other attached object. Waterloo lacks a comprehensive public-bin inventory. No whole-city photographic pass has been made.
