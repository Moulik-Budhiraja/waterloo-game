# Campus building and place registry

Require `campus-building-registry` in a Thing and get `CampusRegistry` in setup. It registers two placement families and a stream provider. It has no tick, save, travel or spawn hook.

* Use `resolve(text, scope, signal)` for a whole name or code and `lookup(id, signal)` for a saved ID. Scope can select a city, campus site, kind or parent. A group lists every member ID, including named parts. Resolve a particular building before using it for a room assignment. Remote summaries never imply playable terrain.
* Check status before reading a record. Ambiguous results have sorted candidates. Only a verified absence yields missing. An expired release returns unavailable with reload. Cancellation rejects with AbortError.
* Use `display(record, roomToken)` for current names and codes. Preserve the token as a string. Keep zone and device keys in the original layout vocabulary. The static subset covers mounted lettering and fixed travel choices before area commits. Each live Plan borrows only its own committed service.
* Use `local`, `byFootprint`, `inArea`, `members`, `levels` and `entrances` for resident records. Test sets with Array.isArray. Survey gaps and uncommitted pages can return unavailable. A local members query returns resident physical members only. Placement files encode geometry and anchors in centimetres. Browser lookups, search bounds, survey side observations and directory anchors use metres.
* A portal identifies a measured opening in the game. Neither a portal nor a mapped door authorises passage. Check the owning route, current closure, access and step-free rules separately. The outside and inside samples are offset from the wall by 0.65 m for inspection. They are not surveyed safe landings. A null portal must not become a route.

## Survey and limits

The independent frozen regression set is the 19 December 2026 UW survey. The 20 December comparison found the same 223 directory observations and 94 parking observations by ID. The full observations, plan links and accessibility headings are in directory.json. See survey.mjs for the count, page, uniqueness and edit-marker checks. See census.mjs for dated naming decisions and inventory.mjs for field-specific sources, faculty uses, college affiliations and construction.

* The directory GlobalID identifies a university record. Additional local keys stay fixed across display changes. field.json holds the reviewed crosswalk, names, five approximate survey perimeters, source queries, source numbers, matched geometry, lots, named-area decisions, and exceptions. The perimeter table covers the records inside the search polygons and matched outliers. The source counts include observations beyond campus. A search perimeter is not a property boundary.
* Geometry uses the campus survey, authored plans, Waterloo roof polygons and Kitchener outlines. Coordinate conversion uses the campus projection, rounded to centimetres. Preserve map pins separately from corrected anchors. The REV arm partition, WaterFEL 17 m envelope, buffered centreline widths and some parking boundaries are estimates. The gathering ground uses the authored soil disk. A roof outline alone cannot establish a measured ground edge. Named grounds may overlap. Descriptive names for unlabelled sheds and courts are local search descriptions.
* access.json retains the 20 December public map queries, selected way and node IDs, edit times, versions and tags. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Multiple parents can share a node. Keep one record per parent with no inferred traversal. An unknown level uses ground support only for plotting. Gates within four metres of a named boundary and open ends of named path segments are inferred approaches. Unmatched and disputed candidates stay in the source audit.
* openings.mjs reads the actual Plan offline. A game entrance needs the correct level and opening, and a wall separation at most two centimetres. The audit checks both sides against the plan rings. A map observation within one metre can supply additional evidence. Approach descriptions are not proof of an individual automatic leaf. Internal library doors are excluded. The residence connectors and stair towers in west-houses.mjs are parts rather than extra houses.
* Housing floor plans describe typical units. Building-specific application is inferred. Planned storeys do not count as playable floors. SLC operation is from WUSA's [official account](https://uwaterloo.ca/student-life-centre/about). Other operators and faculty uses include inferred campus assignments. Empty affiliations represent shared or unconfirmed use. The registry does not establish legal title, current access, or exhaustive field coverage. Check inventory.json for sorted physical IDs and totals, including missing and partial entrance surveys.

## Rebuild and verify

Run Node 24 from the project root. Use private output directories outside the source tree.

```sh
node tools/things/campus-building-registry/build.mjs ../offline
node tools/things/campus-building-registry/projection.mjs
node tools/signage.mjs .. --lettering-only
node tools/things/campus-building-registry/pack.mjs ..
node tools/things/placement-data/cli.mjs check campus-building-registry places
node tools/things/placement-data/cli.mjs check campus-building-registry entrances
node tools/things/campus-building-registry/check.mjs --through 3 --out ../proof
```

The offline publisher validates both families under one writer lock and atomically renames current.json last. Use the reader returned by current(root). The packer prepares the static exports outside source, verifies the directory against both manifests and installs the header last. The signage tool stages its texture, coordinates and mount audit together. A failed install restores the original files. Both game builds verify the projection and all digests. Publish the complete built tree as a unit.

The directory addresses each ID and normalised key by a SHA-256 prefix. Each verified page carries the full digest and the original lookup key. There are 256 page digests in the release header and a decoded page cap of 64 KiB. No distant page is preloaded. Name requests run serially behind required staging because the streamer has no public fetch queue.

The QA bundle uses the real game catalogue and a separate service-disabled reference. Only the isolated fixture supplies crossing geometry, duplicate remote identities, transport faults and late deliveries. The timetable, access-hours and quest cases exercise the shared formatter with fixture tokens. The close and wide renders compare player, scene cost and pixels at zero simulation time. Additional camera positions inspect both marker faces. The extra rain check restores the original choice without persisting a change.
