# Merchant Avenue and Barrel Yards Boulevard, 19 December 2026

Keep the straight sidewalk high beside the boulevard. The park walk branches off, drops around a planted bank with a retaining wall on its inside, then climbs back toward Merchant. At the measured section the curve lies about 1.55 m below the sidewalk and 1.17 m below the road. Fit the walks separately. Put the sharp change in the planting strip, off both paved widths. Leave the road continuity tests and all independent controls intact.

## What the heights measure

The [March 2018 Lake Erie laser tile](https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/pointclouds_nuagespoints/ON/Lake_Erie_2018/1km175380481202018LLAKEERIE.copc.laz) contains ground returns on both walks. On the [2018 city view](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538000,4812400,538120,4812520&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&layers=show:13&f=image) both walks and the road north of Merchant already exist. Excavation occupies the junction and west frontage. The [August 2023 view](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538000,4812400,538120,4812520&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&layers=show:8&f=image) resolves the paths, parking and inside wall in better light. The [spring 2026 view](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538000,4812400,538120,4812520&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&layers=show:44&f=image) shows the same bend, stairs and circular plazas, now with a paved junction. The east end of the park has changed. Imagery supplies positions only.

At game (1005.5,664.2), UTM (538053.860,4812453.228), the half-metre game cell is concrete (3). The point falls on the straight walk beside the parking bays. All 14 returns in the 0.5 × 1.5 m bin are class 2 ground. Their median is 329.915 m. The two strip groups give 329.885 and 329.925 m. Applied to the game, the combined median gives +0.065 m, close to the independent +0.06 m and the untouched +0.045 m. The older fitted −5.071 m and the synchronized −1.104 m both pull this same walk down. Class 2 alone cannot distinguish concrete from a pit floor.

Read section `control` toward the northeast. At −9 m the road is 329.545 m. At 0 m the sidewalk is 329.915 m. Across the planted island the level falls to 329.26 m at +11.5 m and 328.53 m at +13 m. At +15 m (1018.442,656.618) the curved walk is 328.37 m, or −1.48 game metres. The independent control at (1018.6,656.8) is −1.47 m. On `bend` the ground drops 0.53 m between −3 and −2 m, then changes only 0.02 m between −1 and +1 m in absolute endpoint difference. On `south` the corresponding endpoint difference is 0.035 m and the centre has climbed to 329.19 m. The nearby control (1017.5,672.5) is −0.66 m, raw −0.665 m, synchronized −1.969 m. These differences include soil and slope. They do not measure exposed wall height.

At station 0 of the two mapped road edges (±3.6 m from the centre at 997.44,668.94), the west and park medians are 329.49 and 329.53 m. In game units those are −0.36 and −0.32 m. Raw gives −3.26 and −0.29 m, synchronized −1.18 and −1.13 m. These are nominal road edges, with parked cars beyond the travel lanes. The −4.21 m control at (992.8,673) lies by the 2018 excavation, where section `control` rises 3.85 m from −15 to −14 m. Along `street` the laser descends from 329.135 m at −5 m to 323.49 m at the junction and 323.38 m at +8 m. Those low points cannot set today's road grade. The [2025 Grand River inventory](https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/?list-type=2&prefix=pointclouds_nuagespoints/ON/Upper_Thames_Grand_River_2025/1km175380) skips northings 4804 to 4817 km at this easting. A post-construction profile tied to both curbs, the sidewalk and the wall on a common benchmark is still missing.

## Plan and registration

[Stantec, December 2024, sheet C-498, PDF page 22](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/5017/5008/9617/Functional_Servicing_Report_-_rpt_Barrelyards_FSR_20241216_ks_hlsk_collated.pdf#page=22) shows the 2.4 m concrete boulevard sidewalk, a curved retaining wall with top 329.70 and bottom 328.85 m near the stairs, and a descending path toward the lower plaza. It gives 329.47 m near the intersection centre. This is preliminary design, based on a March 2006 topographic survey, with benchmark WA-69 at 335.733 m. The plan does not establish current as-built levels.

Render page 22 with `pdftoppm -scale-to 8600 -x 1850 -y 825 -W 1770 -H 1850 -f 22 -l 22 -png -singlefile plan.pdf detail`. Coordinates below are pixels from the upper left of that crop and the linked 1200 × 1200 spring image. The two plaza centres (869,458) and (1252,1001) map to (494,430) and (758,541). The similarity fit has scale 0.0431 m per plan pixel. Held-out vent (1159,723) versus (661,462) misses by 0.15 m, west stair (785,936) versus (570,620) by 0.46 m, east stair (1459,1354) versus (904,623) by 1.03 m. Use this to identify features, not to set a curb line.

The city export uses EPSG 26917 with E = 538000 + u/10 and N = 4812520 − v/10. The laser header gives EPSG 2958 and an unspecified vertical datum in metres. Tile GPS bounds span 21 to 25 March 2018 UTC. As in the game's survey tools, use UTM 17N on GRS80 without a datum shift, x = (longitude + 80.542) × 80920, z = (43.47 − latitude) × 111110, game y = H − 330 + 0.15. The 0.15 m is an empirical mosaic correction. No absolute conversion from WA-69 to the laser heights was verified.

Without a fitted shift, low vent returns and high west stair enclosure returns fall 0.52 and 1.01 m from the aerial picks. Both are approximate centroids with different footprints. Moving the sample pair together by 1.1 m in 16 directions, using 0.65 m radius medians, gives a 1.425 to 1.610 m drop. That range tests horizontal sensitivity only. The two strip groups share survey errors, and a later rebuild could change absolute heights.

## Reproduce

From the source root, run the offline check and the unchanged tests.

```sh
D=tools/world/findings/merchant-park-elevation-evidence
node "$D/check.mjs"
node --test --test-concurrency=1 tests/hills.test.mjs tests/travel.test.mjs
node_modules/.bin/tsc --noEmit
node "$D/check.mjs" --guard
```

The final command deliberately exits nonzero on the measured synchronized fit. It checks the ring count, both walking directions through the actual physics, and three same-surface controls within 45 cm. It uses the loop test's 9% threshold along and across the two walks as a diagnostic, not a surveyed crossfall specification. The ordinary check verifies the historical counterexample even when the current candidate fails.

The older sag comes from the prior fix-map-flight-1 run. Only the two park radii vary. For stations −63 through 0 and offsets 0 through 38 m on the grade axes, 6,181 forward 0.25 m intervals have concrete at both ends. Output arrays give peak absolute percent, start x and z, then sample count. The mapped walks use their own segment tangents at spacing ≤0.25 m and normals in 0.25 m steps within each half-width. The largest grid value can be on a different path.

The 14/37 m fit misses 40 of 1,287 controls by over 45 cm and peaks at 27.38% across the grid. At 8/18 m the count passes at 34 but the peak reaches 66.42% at (1001.759,654.172). The straight walk reaches 66.23% across and the curve 60.95% across. At 6/10 m the count falls to 29 and the grid reaches 216.25%. The raw grid inside the box gives only 8 misses but carries the excavation through the road.

The synchronized fit gives 32 misses. Straight and curved tangent peaks are 6.83% and 6.38%. The corresponding normal peaks are 0.51% and 9.14%, the latter starting at (1015.949,654.210). The wider grid peaks at 23.24% outside those two routes. All eight walks stayed grounded through both paths and both streets in both directions. The five local game frames show continuous concrete paving and grass in place of the inside wall and parking bays. No stray labels or texture breaks stood out. The renderer simplifies both plazas. The numeric slope check samples the walking floor.

To regenerate the CSV from the linked laser tile saved outside source as ../site.laz, run

```sh
node "$D/tile.mjs" ../site.laz | node "$D/sections.mjs" | cmp - "$D/sections.csv"
```

The fixed-tile reader verifies the file checksum. Each CSV row gives the section and station in metres, game coordinates, UTM, class 2 and other counts, two class 2 group medians and the pooled median in original metres. Blank heights indicate no ground support. As in the project, source ID low bytes below 128 form the fit group, the rest the check group. Each sample spans ±0.25 m along the section and ±0.75 m perpendicular. Road stations are 1 m apart, others 0.5 m. The comparison prints nearby controls separately because their smoothed samples use different footprints.
