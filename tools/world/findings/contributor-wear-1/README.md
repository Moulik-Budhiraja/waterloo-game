# UW Station • Transit Plaza Road drainage and surface audit

Research only, 18 December 2026. No grade, mesh, mask or gameplay edits. Distances in metres. Use `busway.world(u,v)` in src/rail-line.ts, origin (65.175, −438.66), angle 0.48830654 rad, +u toward Phillip, +v toward Engineering 5/7. Board pin (40, −427) is (−27.70, −1.51), north of the curved approach. This is the bus plaza beside the north end of the rail island.

## Walk the block

* Start between ION tracks (33.01, −409.68), u −42, v 10.5. Cross the embedded rail panels, double white line at −28.72/−28.13 and the flared concrete return. The rail-side landing at u −36 is 2.44 wide. At u −19.23 the north boarding curb straightens at v 3.724. The opposite walk flares from v 14.602 at u −7.294 to v 18.994 at 3.658. Past stop 1223 the apron changes at 68.4 to the central crossing slab. The first zebra is at 72.899 (134.48, −463.59), completing 114.9 m.
* Continue through the opposite zebra at 95.751. P5/6 start at 101.86, curbs v 3.529/19.581. Finish u 198 (244.96, −522.28), before the platform ends at 198.56. This adjoining 125.1 m includes the GO bay. The current GRT [drawing](https://www.grt.ca/media/z1vbothz/uw-station.pdf) (PDF metadata 4 May 2026) identifies 1260/1262 opposite 1223 and 1264 opposite 1078/102800. [Numbered platforms](https://www.grt.ca/media/kprjkvbu/connect-to-go-validator-map_uw.jpg) and [UW opening record, 24 January 2022](https://uwaterloo.ca/daily-bulletin/2022-01-24) establish orientation and bus-only use. These are schematic.
* For QA only, use a local build with ?qa. Freeze, set walk.waterloo.set({minute:813,sky:'Rain'}), walk.go at the start of each leg with yaw 0.48830654 minus π/2 toward Phillip, plus π/2 for reverse, pitch 0.31. Hold W and advance walk.update(1/24) until within 0.15 of target. Repeat both ways in Clear. Also walk u 4 to 65, v 20, on P4 and reverse. All 12 traversals finished unblocked in 1429, 1556 and 759 updates respectively. Early continuous Shift runs with a 900-tick budget timed out on two legs. Walking removed that timing ambiguity. The road transect tests the simulation only. It says nothing about real pedestrian access or safety.

## Where water could go

[City of Waterloo Open Data](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/) records Region assets installed 1 September 2019. Query Stormwater_Catch_Basins, Stormwater_Manholes, Stormwater_Gravity_Mains or Contours by appending the service name and this suffix to the catalog URL.

    /FeatureServer/0/query?geometryType=esriGeometryEnvelope&geometry=-80.542,43.473,-80.5386,43.4752&inSR=4326&outSR=4326&spatialRel=esriSpatialRelIntersects&outFields=*&returnGeometry=true&f=geojson

Use ENTNAME, TOPOFCATCHBASIN or TOPOFMH. The listed as-built numbers are record attributes. Original civil grading sheets were unavailable. Positions carry ±2 m engineering drawing accuracy. Manhole access diameter 1200 does not give surface lid width. The Contours features checked near the west end have 2015 creation dates and unknown survey year, so cannot resolve finished crossfall.

|Sheet|Asset|u, v|Top|Game grid +330|
|---|---|---|---:|---:|
|41-868|CB-1169681|−18.78, 3.51|336.01|336.330|
|41-868|L61L-16|4.36, 17.98|336.19|336.195|
|41-868|L61L-17|62.63, 18.06|336.51|336.316|
|41-868|L61L-18|61.42, 3.70|336.51|336.487|
|41-869|L61L-19|107.21, 3.56|336.76|336.582|
|41-869|CB-1169674|107.28, 17.65|336.76|336.413|
|41-869|CB-1169676|193.45, 4.91|337.23|336.741|
|41-869|CB-1169677|193.58, 16.92|337.23|336.595|
|41-869|L61L-20|193.59, 10.32|337.38|336.679|

CB rows are single side inlets. L61L-16 through 19 are catchbasin manholes. L61L-20 is an ordinary manhole. Grid values are sampled at record points using the offset from tools/map.mjs. They are neither lid elevations nor datum-controlled residuals. The raw point for CB-1169677 is 2.66 from the model curb, outside the nominal tolerance. The paired dark squares in the summer 2025 image at about u 193.4, v 4.8 and 18.2 merit inspection before placing either east inlet. No assumption that every square is a grate.

* Underground, main ENTID 1169688 drops from 335.30 to 334.78 toward L61L-19. Follow 1169685 to L61L-18, then 1169684 across to L61L-17 (334.38 to 334.29), 1169683 west to L61L-16 (334.23 to 333.81) and 1169682 toward the southwest (333.82 to 333.72). 1169681 separately connects the P3 side inlet toward L61L-16 (334.40 to 334.12). Endpoint matches and invert differences describe pipes only.
* Above ground the 2 m grid at v 10.5 rises from 5.852 at −36 to 6.221 at −25, then 6.426 at 72.9 and 6.683 at 198. The finished plane rises 0.205% east and falls 1.217% toward P4/6. At u 20 from v 4 to 18.7 the grid drops 0.184 and rendered concrete edges differ by 0.179. At u 107.2 from v 3.8 to 19.3 they drop 0.184 and 0.189. The same general westward fall appears in record tops, but L61L-17 to 16 drops 0.32 over 58.27 along u versus 0.119 on the model plane at constant v. Equal opposite tops at three sections do not support assuming this one-way crossfall represents the actual road. A crown or local slopes remain unmeasured.
* Expect runoff toward the south curb and west return, with possible collection against the curb near u 4 and at the muddy verge near the direction sign u −2.64, v 21.96. The plane has no closed bowl there. The P3 inlet lies uphill across this plane. Do not cut terrain or add standing water based on these gradients.

## Observations and proposed visual dimensions

[22 October 2022 dry view](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_station_bus_platforms.jpg) shows a dark centre, light aprons, paired wheel marks and discoloured curb. [Passenger walk](https://www.youtube.com/watch?v=9-C4h0HFZg0&t=7393s) uploaded 22 April 2024 shows patchy crossing paint around 2:03:13, a dark open throat below a patterned brown cover near stop 1223 at 2:03:21, a second cover at the taper at 2:04:01, gritty curb edges and wet footprints. Around 2:04:05–08 there is apparent shallow pooling on the muddy verge beside the direction sign. Reflections extend across the wet walk. No separable puddle boundary, depth or recurrent standing water established on the apron. No independently dated curb-level Street View located. In spring 2026 the zebra bars look more continuous than in the rain video and summer 2025. Retain current bars.

* In src/terminal.ts the P4 west panel is 0.576 × 0.602, material 45, raised 0.008 beside a 0.214 steel joint. The east cover and throat are absent. tools/streets-detail.mjs skips this area, even though all four CB records are cached. No generated drain posts occur here. Preserve separate roof drains, warning pads, 0.12 bevel, 0.128 curb rise above the toe and existing access paths. Proposed art only, use a patterned, dark metal cover 0.75 × 0.70 centred near (4.1,19.2) and 0.80 × 0.75 at (61.8,19.2), with a shaded face opening about 0.60 × 0.10 at the east cover (estimate). Fit into the lip without protruding into the bus lane or changing collision. World centres are (77.80, −423.63) and (128.76, −450.70). These positions are 1.25 and 1.41 from the respective City points. The photo fits depend on the existing camera registration. They lack independent survey control.
* The P3/P4 concrete aprons are 4.286/3.903 wide, with 0.024 lines every 2.42 and material 168 slab shading at 2.388 pitch. Keep widths. The dark centre measures about 7.0 across versus model 7.081. P3 staining is absent as a targeted feature. Try one irregular 3 × 0.5 low-contrast mark at u 35–38, v 5.2 (±0.4), without adding relief or a wet decal. Its cause is uncertain. World centre (99.85, −451.19). Keep u 13–16 as a comparative control. src/graphics.ts uses texture grain, sky exposure and glints for rain, without drainage simulation.

## Reproduce

From the project root, Node 24, set F=tools/world/findings/contributor-wear-1.

1. `node --test --test-concurrency=1 "$F/measure.test.mjs"` checks the City cache, Columbia Street drain control, terrain, constructed terminal triangles and P4 samples. `node "$F/register.mjs"` intersects the listed 1280×720 corner pixels with the slab using the project's 59793/99799 ms poses relative to 2:02:21. Mean opposite spans are 0.83 × 0.77 and 0.75 × 0.70. Allow roughly 0.15 in size for perspective, compression, curb bevel and frame alignment. Avoid survey precision.
2. Save [City archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) exports as ortho8.jpg, ortho43.jpg and ortho44.jpg outside the project, replacing ID below. Run `node "$F/aerial.mjs" /path/to/exports`.

       /export?bbox=537012,4813402,537292,4813682&bboxSR=26917&imageSR=26917&size=2800,2800&layers=show:ID&format=jpg&f=image

   August 2023 (7 cm resampled), summer 2025 and spring 2026 (10 cm) give seams v 8.0/15.0–15.1, 7.7–7.8/14.7–14.8 and 7.7–7.8/14.7–14.8. Use a 0.3 m grey difference and the median of 30 samples along u. Relative to u 13–16, the u 35–38 stripe peaks 49, 57 and 23 grey levels darker at v 5.5, 5.2 and 5.2. Half-peak spans about 0.4–0.5 m. Compare within each flight. Shadows, bus occupancy, parallax and registration shifts preclude a wear rate.
