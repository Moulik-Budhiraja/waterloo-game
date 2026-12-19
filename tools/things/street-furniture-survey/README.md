# Street furniture survey, milestone 1

The seven control families contain eleven observations. Nine rows are active, including the median site. One observation corroborates the station and one light-pole mount still needs review. These selections cover only the specified IDs. They make no claim about other objects in the same cells. The citywide extracts, street and photo queues, consumer exports and runtime registration belong to milestone 2.

## Reproduce and inspect

From the checkout root with Node 24, run the following commands. Each command also accepts one family in place of `all`. Build light supports before sign supports.

```sh
node tools/things/street-furniture-survey/cli.mjs collect all
node tools/things/street-furniture-survey/cli.mjs build all
node tools/things/street-furniture-survey/cli.mjs check all
node tools/things/street-furniture-survey/cli.mjs review waste-bins --id physics
node tools/things/street-furniture-survey/cli.mjs review sign-supports --city Kitchener --segment 5868
node tools/things/street-furniture-survey/check.mjs 1 ../survey-proof
```

The first command reconstructs the pinned selections offline from the [municipal controls](../../world/findings/spec-street-furniture-survey/controls.json), the [placement examples](../placement-data/examples.mjs) and the version 2 [OSM node](https://www.openstreetmap.org/node/7613131687/history). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The lock stores query parameters, credits, selection scope, dates and content digests. Use `collect FAMILY --live` to request the same selected municipal IDs again with count and ID checks before and after paging. The service may return more attributes than in the original individual samples because the batch uses their combined field list. OSM and image annotations stay pinned. A failed service refresh reports the stale selection. Interrupted requests can be retried from the selection header. Collection does not switch the published manifest.

Review prints JSON per family. The counts describe the complete selection even with a row filter. An observation key contains publisher, layer, snapshot, typed source ID and part. The immutable input files retain original geometry. The active placement ID uses the durable asset key or the reviewed Physics ID. Published anchors and shapes are in metres. Stored evidence, pending geometry, staged records and offsets labelled Cm are in centimetres. The reader resolves aliases and evidence offline.

```js
import {readFamily} from './tools/things/placement-data/cli.mjs'
const bins=readFamily('street-furniture-survey','waste-bins',{audit:true})
const station=bins.byAlias('pin','node/7613131687')
console.log(station.id,bins.revision,bins.query([0,-256,256,0]))
```

For a new lock, review the observations and copy the family's decisions file outside source. Use the current inputRevision as revision. Submit the full decision set with `decide FAMILY --file PATH`, then review and build. See the [schema](decisions.schema.json) and [filled example](placements/waste-bins/decisions.json). The sign mount needs a dated evidence locator, the full host ID and its reviewed hostRevision. A suggested neighbour alone cannot establish a host. A change to the host revision reopens the decision. The tests use a synthetic attachment only inside a disposable copy.

## Reading the evidence

The [Physics registration](../../world/findings/physics-waste-facing-evidence/README.md) fits the station centre to spring 2026 imagery. Its orientation is inferred. The [rack survey](../../world/findings/fix-model-campus-rack-1/README.md) fits two independent modules to the glazed bays. The recorded range describes variation around the adopted glass offset. Neither camera depth nor absolute survey accuracy was measured independently. Capacity comes from the inventory. Municipal positions are interpreted as approximate anchors. A path starts at an inferred index vertex. The source attributes retain inspection, stamp and status timestamps separately from layer edits. A zero ground offset is an explicit assumption. No layer creates a prop or a collider.
