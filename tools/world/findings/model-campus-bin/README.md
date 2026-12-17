# Campus waste stations

## What the outdoor station is

The stations outside university buildings are the three-stream XS35-3 in the university's
[receptacle sheet, August 2026](https://uwaterloo.ca/plant-operations/sites/default/files/uploads/documents/waste-receptacle-models-aug-2026.pdf).
Size: 62 in wide, 19 in deep, 47.75 in high at the front and 41.75 in at the back. The
[receptacle standard](https://uwaterloo.ca/plant-operations/services/campus-services/custodial-services/waste-management/waste-receptacle-standard)
sets the outdoor order from left to right: garbage, recycling, paper. Garbage takes a black
bag and the others clear bags. The frame is straight with square posts. It has no curved parts.

Dated ground photos, all incidental views in the university
[bike rack inventory](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0).
Append /record/attachments/photo to that address:

| Place | Record / photo | Date |
|---|---|---|
| Tatham Centre entrance 1201 | 43 / 32 | 21 Apr 2025 |
| Health Expansion 1828 | 155 / 206, 420 | 6 May and 13 Nov 2025 |
| Chemistry 2 entrance 1014 | 83 / 205 | 6 May 2025 |
| East Campus 5 entrance 1816 | 255 / 292 | 23 Jul 2025 |
| General Services Complex | 187 / 485, 536 | 19 Oct and 18 Nov 2026 |
| Columbia Icefield, two units | 280 / 366, 439 | 5 Sep and 25 Nov 2025 |
| Brubacher House | 290 / 360, 546 | 11 Aug 2025 and 18 Nov 2026 |

The last six places have no mapped bin nearby in campus.json. They are good next placements
once each entrance has been measured.

## Candidates

sites.json lists all 55. Only the four in the brief and some campus neighbours were checked.

- 77.12, 120.79: verified, but 12.5 m off. The game skipped it as too near an entrance. The
  station is at 88.84, 125.17 on the corner of the concrete strip, long side 25 degrees off east.
- 28.9, -26.01: a matching footprint at 27.9, -26.8 in two aerials. Model and facing are inferred.
- -103.74, 79.89 and -84.64, -129.3: no source shows the type. Both keep the generic can.

Aerials: layers 42 to 44 of the [city imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer).

## Measured and inferred

Scaled from photo 206 against the published height, so expect about 5%: openings 310 x 146 mm
with the sill 0.94 m up, name plates 266 x 95 mm, picture panels 323 x 497 mm, posts 52 mm, bay
pitch 505 mm. The photos show PAPERS on the plates. The 2026 sheet shows PAPER.

Inferred: the lid and its rear hinge, the door hinge side (left), the board pattern on the back,
the bag shape and the interior. The pale disc on the right end is in every photo of that end,
but its purpose is unknown. Pictures on the panels are redrawn without brands.

## Using the model

`site.waste` in src/waste-stations.ts holds the stations. `anchors(id, stream)` gives the slot,
the drop point in the bag, the door hinge, the lid hinge and a clear place to stand.
`set(id, change)` opens or removes doors, lid and bags, or removes the station with its
collision. `take(id)` returns a loose copy with named parts and a material name on each.
No player action uses these yet.

Add a station by adding a line to src/waste-sites.ts. Rebuild the model with
`blender --background --factory-startup --python-exit-code 1 --python tools/waste-station.py`.

## Build note

On 17 Dec 2026 the shared esbuild in the checkout under Documents stopped on opening node_modules,
while the copy in the world folder's source/node_modules worked. Look at macOS folder
permissions on Ralph if bundling hangs with no CPU use.

## Ground at Tatham Centre

The concrete strip, lawn corner, rings and benches round that station are covered in
[fix-model-campus-bin-1](../fix-model-campus-bin-1/README.md).
