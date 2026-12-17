# Coutts south court, 17 December 2026

Path 1 East descends from the level 3 entrance beside the 300s to the Engineering 2 courtyard. The game draws a continuous slope there. The real stair has three short flights, two long landings and a dark rail offset toward the grass. Build this as one reusable stair assembly. The entrance stays where it is.

## Evidence

The [University floor index](https://uwaterloo.ca/facilities/floor-plans) lists RCH floors 1 through 3, DWE floors 1 through 3 plus a basement, and SCH basement, 1, 2 and penthouse. The [RCH third floor sheet](https://facilities.uwaterloo.ca/floor_plans/pdf_drawings/011RCH_03FLR.pdf) and the other RCH sheets returned a sign-in page. Their revision dates are unknown. The game's existing registered plans and active door geometry supply the threshold in plan.json. The [RCH access guide](https://uwaterloo.ca/accessibility/catalogs/building-accessibility/rch-jr-coutts-engineering-lecture-hall) distinguishes the ramped entrance near DWE, the E2 lift and the passage through [DWE 1501](https://uwaterloo.ca/accessibility/catalogs/building-accessibility/dwe-douglas-wright-engineering). The guide has no date or measured exterior stair. The [Engineering walking tour](https://www.youtube.com/watch?v=aZplMJMOfNg) was published on 25 August 2022. No verified view of this flight was used from the video. The game's teaching inventory lists 2,024 places over 22 rooms. Actual traffic counts at this entrance are unknown.

The [university rack inventory](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0) locates records 106 and 107 below the stairs near room 202 and 109 and 110 above near 305. Dates below come from photo metadata. Record edit dates are later in some cases.

* [18 November 2026, lower court](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/107/attachments/527) shows worn yellow nosings, a low drain opening in the grey stepped retaining wall, grass, a lamp and paved court. The right edge crops the flight.
* [5 May 2025, wider view](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/106/attachments/185) resolves the pickets, sloping handrail with level returns and staggered wall caps. The narrow strip is on the left going up. At least one rail is visible. Keep the adjoining wall and drain clear.
* [13 November 2025, upper court](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/109/attachments/385) shows square paving, grass and the guard beyond the stair. The movable racks are off the paving. [5 May 2025 at entrance 325](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/75/attachments/187) is a separate flight on the north side.
* The [current city service](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer) lists spring 2026. The [archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) has the same season at 10 cm on layer 44 and sharper August 2023 coverage at 7 cm on layer 8. Both show three strips of treads flanked by tiered beds. Neither resolves vertical dimensions.

## Reproduce the measurement

Use the existing aerial.mjs in tools/world/findings/fix-model-campus-rack-1/survey with SRC set to the source root. Pass 110, -7, 18, 1080, the layer number and an output JPEG path as separate arguments. The image spans x 92 to 128, z -25 to 11, at 30 pixels per metre. For each u at intervals of 1/30 m, transform (u,v) using plan.json. Read the green channel at the nearest pixel, averaging across v ±0.30 m at v = 22.65, 23.55 and 24.50. Compare local minima with pixels four samples either side. Shadows give better contrast in 2023. Compare multiple sections to reject pedestrians and cracks.

At v = 23.55 the August minima in metres were −4.70, −4.43, −4.13, −3.83, −3.53, −3.23, −2.93 then −1.43, −1.13, −0.83, −0.57, −0.23, 0.03, 0.37 then 1.83, 2.13, 2.43, 2.73, 3.03, 3.33. The 2026 flight ends and widths in plan.json combine sections. The outer edges are approximate because of shadows. Keep the two flat gaps. A single evenly pitched flight would erase 2.92 m of landing.

## Grade and fit

The [Canadian elevation model](https://open.canada.ca/data/en/dataset/957782bf-847c-4644-a757-e383c0057995) feeds the game's terrain with a 330 m offset removed. The capture date of this tile was not verified. The game smooths its terrain and uses a 2 m base grid. Measure in the synchronized game, without treating those heights as surveyed steps.

| Local u (m) | World x,z at v 24.75 | Terrain and walking y (m) | Proposed y immediately below edge (m) |
| ---: | --- | ---: | ---: |
| −8 | 106.978, −4.572 | 4.968 | match paving |
| −4.63 | 109.999, −6.065 | 4.761 | 4.7325 |
| −2.83 | 111.613, −6.863 | 4.217 | 3.7275 |
| −1.37 | 112.922, −7.510 | 3.700 | 3.560 |
| 0.47 | 114.571, −8.325 | 3.038 | 2.555 |
| 1.93 | 115.880, −8.972 | 2.565 | 2.3875 |
| 3.47 | 117.260, −9.655 | 2.166 | 1.550 |
| 9 | 122.218, −12.106 | 1.531 | match court |

Raycast down from y 10 against Terrain.shape(0,-256) for u = −4.63 + 0.1 i, i = 0 through 81, at v = 22.40, 24.75, 26.35, 27.10. All 328 terrain hits match Physics.height to within 0.001 m. The slope itself is wrong. With the proposed 20 equal risers, the old mesh protrudes by up to 0.714 m and drops up to 0.177 m below the new treads on this grid. Cut or grade the mesh under the stair, close the sides and blend only the aprons. Preserve the separate lower passage west of the flight.

The existing site-stairs helper draws one run with paired side rails and an optional centre rail. Reuse its height logic per flight where appropriate. It cannot directly represent this offset rail. The library already supplies racks, lamps and benches. No shared three-flight model matches this site. The rendered upper walk has long rectangular pavers, then a smooth grey slope with grass and asphalt patches. The stock paver shader repeats at roughly 4.69 by 2.75 m before local overrides. Keep those UVs off the stair. Match the yellow strips to the 0.30 m tread pitch, with worn edges, separate from the square upper paving. The RCH sign is attached to the entrance. No stray label was visible on the run.

## Acceptance

Use the same assembly for the rendered profile and walking contacts. Verify tread-centre and landing heights within 0.03 m, flush apron ends, unobstructed headroom and no visible old slope or flickering. Check both sides of the rail in both directions. The rail should block sideways crossing without trapping either lane. Verify the door opens from the west and that the lower passage still links DWE 1 to RCH 2. Check shadows and contact from (121,−11.62) uphill and (105,−5) downhill, then at (99,−4) facing the upper threshold and (130,−14) facing back past the junction.

Baseline with tests/world.mjs, Physics.move and current walking height, at most 0.05 m per step, both directions:

* (92.9,−1.59), (94.85,−0.29), (109.07,−6.46), (116.83,−10.14), (121.02,−11.62), (125.7,−12.27), (133.18,−16.03). All 882 moves per direction clear, largest height change 0.019 m.
* Along u from −6 to 5 at v 24.20 and 26.77, both clear. The last 1.72 m up to the threshold at v 19.59 also clears. The north control from (86.53,−51.86) through (94.56,−55.94) and (102.59,−59.84) to (113.26,−64.04) clears both ways. These are collision checks on the current game. Recheck with the asset installed.

I also checked the current game in Chrome using the local QA controls with the clock frozen between updates. Hold forward for 220 updates of 1/24 s at yaw −1.111656 from (106.98,−4.57) and +2.029936 from (122.22,−12.106). The walker crossed the slope both ways without a blocked frame. At the same headings, 50 updates from (101.554,−7.646) and (104.62,−9.161) respectively entered the vestibule and returned outside. I inspected the rendered approaches, threshold, exit, overhead and reverse views. These checks used the synchronized TypeScript modules directly in the browser with a local weather stub.

## Neighbour joins

joins.json records 115 intersections with the cell perimeter, including the segment on each side, terrain y, raw cover and mapped materials. The values under buildings and the high bridge are terrain only. Use the complete building footprints across sector lines.

* West, x 100. RCH cuts at z −50.620 and −8.529. Preserve Path 1 East at z −2.525, y 4.994 and the SCH branch at z 6.347, y 5.180. Two separate north stair strokes cross at z −58.582 and −54.209. SCH also extends west across four short wall crossings.
* North, z −100. E2 and CPH own their walls. Keep Ring Road curbs at x 276.015 and 285.934 and both adjacent walks. The lamp at (291,−92.38) is inside this edge.
* East, x 300. Keep the CPH to Lot A bridge over University Avenue at z −43.637. The double lamp at (297.21,−20.39) and drain at (294.08,15.22) stay on the same side. Preserve the four curb crossings and the median.
* South, z 100. SCH continues between x 112.067 and 145.615. Keep Ring Road and University Avenue curb pairs and the Lot A aisle. Preserve the stop sign at (184.48,94.82), drain at (264.96,92.90), hydrant at (274.49,84.51) and bus stop at (268.65,89.95).
* No water, stream, overhead cable or track crosses the boundary in campus.json. Both E2 basins lie inside the cell, around (140,−81) and (146,−68). Buried services are unknown. The nearest rail centreline is about 204 m from (113,−8), the nearest drive line about 134 m. The stair requires no transit or rail changes.
