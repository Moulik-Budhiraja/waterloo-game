# Science Quad bicycle parking, 17 December 2026

Keep both sites unresolved. I found two historical parking points, but no current view that shows the feet of a rack or the full ground at either point. Neither site supports copying the Physics racks or removing a rack as absent.

[Marked comparison of 2026 and 2022](comparison.jpg)

## Where to look

**South** at (-12.38, -46.99) projects to (537032.42, 4813158.41) in EPSG:26917. The [south point](https://www.openstreetmap.org/node/7613131702/history) falls 2.74 m west of the [paving-stone footway](https://www.openstreetmap.org/way/815045352/history) centreline near the west end of the Physics wing. Trees hide the ground even in the 2022 view with bare branches nearby. The mapped footway has no width. The actual path edge and surface under a rack are unknown. A useful view would look north from the west exit along the narrow path with both verges and the building corner in frame.

**North** at (-9.90, -58.95) projects to (537034.83, 4813170.38). The [north point](https://www.openstreetmap.org/node/7613131703/history) falls inside the [mapped paving-stone seating area](https://www.openstreetmap.org/way/815045351/history), 4.37 m east of the path line along its western boundary. Three long objects around the pad in 2022 agree with the bench layout. The tree crown crosses the pin in spring 2026. The exact edge and footing surface remain unknown. Look southeast from the approach to the seating area, then back from the red bench across the western edge and tree base.

Both points have only their [11 June 2020 edit](https://www.openstreetmap.org/changeset/86530324). Each records grey, uncovered stands with capacity for eight bicycles. The edit lists imagery, survey and local knowledge together. It gives no date of observation for either stand. Eight spaces cannot establish the number of modules or hoops. Current presence, count, orientation, rack family and seasonal status are unknown at each site. The [18 November 2026 survey](https://www.openstreetmap.org/changeset/192133381) checked the three benches only.

Get dated views during normal summer service. If a winter view shows bare ground, compare it with the same view after spring reinstatement or obtain a location-specific relocation record. The [University's 11 November 2025 notice](https://uwaterloo.ca/sustainable-transportation/news/winter-bike-rack-update) describes both permanent changes and temporary winter moves. It does not identify either point.

## Location checks

I inspected the [City archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) at layers 44, 43, 42 and 8 through 17. Spring 2026 is the newest. Layer 41 returned a blank tile. Neither the [19 April 2012 lawn photo](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_Physics_Building_Greens.jpg) nor the [3 October 2024 walking tour](https://storymaps.arcgis.com/stories/948c9bc00fbd4b41b1b201fd2124a4f9) shows an identifiable rack at either point. The tour date is publication only.

The two 10 cm images use the same 100 × 70 m city grid, sampled at 15 pixels/m. I read three fixed ground features on both images. A is the northeast paving corner by the benches, B the north tip of the southwest lawn triangle and C the northwest corner of the eastern lawn island. A translation of 0.022 m east and 0.178 m south from 2022 to 2026 leaves errors of 0.18, 0.13 and 0.10 m. D, the centre of the circular inset south of the wing, was excluded from the fit and misses by 0.16 m. These are manual image alignment checks. The comparison retains the original grids. The mapped pad corner differs from A by 1.75 m, so the images' close agreement cannot establish sub-metre rack positions.

I inverted the game's longitude and latitude scaling and used UTM zone 17N on GRS80 with no datum shift, matching the prior survey. The pin separation is 12.209 m. Reversing their identities misses the two expected centres by 12.21 m each. I checked the [University inventory](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0) against the saved 4326 geometries. Of 227 records, 226 have geometry. The missing one describes GSC. Record 65 is nearest at 46.47 m south-site distance and 42.60 m north-site distance in the game grid (46.45 and 42.58 m in UTM). Use geometry, since the separate latitude field for 65 reads 48.3641.

[Photo 529, 18 November 2026](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/65/attachments/529) shows the rack beside the glass doors under the folded soffit. [Photo 544, 19 November](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/70/attachments/544) looks back along the same windows. The two [photo-based bay positions](../fix-model-campus-rack-1/README.md) match records 65 and 70 within 2.03 and 1.15 m respectively. A nearest-record check within 3 m accepts both controls, rejects crossed associations and rejects both photos for both Quad points. This tests placement consistency with the earlier survey. The overhang hides the racks from above.

## Reproduce

Run from this directory with the game's dependencies. The first command works offline. The second compares the saved data with the live sources. The last downloads the two city exports and rebuilds the marked comparison.

```sh
node check.mjs
node check.mjs --live
node compare.mjs
```

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
