# Silver Lake north shore | Drainage and wear

Waterloo Park East, Ontario. Research snapshot 18 December 2026. The board pin (840,336) is for the park. The investigated block is the complete oval around the twin lawns and stepped cascade, centred on the upper basin at x,z ≈1067.78,358.70 (43.46677 N, 80.52880 W). Use fountain(u,v) from src/park-lake-plan.ts. Metres, +u toward the east beach and +v down the cascade toward the lake. UTM coordinates below use NAD83 zone 17N.

**The street export drops the lawn inlets.** tools/streets-city.json contains all seven active single basins sampled here. tools/streets-detail.mjs municipal snaps to street curbs within 2.63 m. No drain post in public/assets/campus.json lies within 85 m of the fountain. The visible slots on the pier belong to the jet plate. Start with the two lower lawn grates if adding detail later. Leave their walking surfaces flush.

## What changed on the ground

* [City council, 19 April 2021](https://www.waterloo.ca/news/posts/city-of-waterloo-council-summary-april-19-2021/) records the scope including shore grading. [City EA, PDF p57](https://www.waterloo.ca/media/zoencsjd/environmental-assessment.pdf#page=57) lists design work still to do in 2018. [WalterFedy](https://www.walterfedy.com/project/waterloo-park-phase-3-silver-lake-north-shore-improvements/) identifies the north-shore civil engineer. The [2021 tender RFT21-05](https://waterloo.bidsandtenders.ca/Module/Tenders/en/Tender/Detail/adf79884-8637-4f1b-be6d-d0d4223a2753) returned a login for the document. Project geometry here comes from City Waterloo Park Improvements IFC records. I could not check the original construction sheets or a final as-built survey.
* [City construction details, May 2023](https://www.waterloo.ca/media/qgfjradf/standard-drawings.pdf#page=35) CW-501 shows 2% crossfall and 4% shoulders for asphalt, with a collector swale where the adjoining grade is higher. CW-711 p47 shows a 150 mm deep cut at a planting edge. Neither specifies this concrete oval. At 3.443 m, 2% would give 69 mm across the path, useful for sensitivity only. Do not cut a drain or recess in the lawn from these standards.
* [City imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) layers 12 (2019), 9 (2022), 8 (August 2023), 43 (summer 2025), 44 (spring 2026). The old blue pad, shed and straight shore walk give way to earthworks. In 2022 bright rings at rectified pixels (419,360), (815,366), (810,600) agree within about 0.7 m with future L56L-29, -28 and -27. A brown patch in the excavation by the pier cannot establish current ponding. All three later frames show a divided oval, stairs, paired beaches and round pier. The circle of the upper fountain and joint bands shift by about 0.6 m between 2023 and 2026. Use relative widths within a frame.
* [Project ExplorER walk, uploaded 14 May 2023](https://www.youtube.com/watch?v=K6Fw3_-VYp8&t=1652s) at 27:32 shows the wall separating the parallel walks, diagonal seams and dark transverse band at the landing. At 28:11 turf rises behind the wall beside the stair. At 29:11 a slotted grate appears at bottom right in the planted strip by the parking lot. The precise ID there is uncertain.
* [Seferian project gallery](https://int.design/en/project/waterloo-park-improvements-waterloo-ontario-canada/) and [Image14, 19 August 2023](https://d2q6z78khxmx42.cloudfront.net/2024/03/Image14-2048x1944.jpg), crop x1690–2048 y1260–1560, resolve a brown slotted grate and a separate solid cover in grass beside the east lower wall. [Crystal Fountains, 21 September 2023](https://crystalfountains.com/wp-content/uploads/2024/02/IMG_9287-scaled.jpg) shows the wet jet plate and its narrow perimeter. Dates from EXIF. Water beside active jets is poor evidence of rain pooling.

## City of Waterloo drainage inventory

[Storm dashboard](https://maps.waterloo.ca/arcgis/rest/services/Inframap/dashboard_storm/MapServer) • [catchbasin query](https://maps.waterloo.ca/arcgis/rest/services/Inframap/dashboard_storm/MapServer/4/query?geometry=537800,4812650,538250,4812950&geometryType=esriGeometryEnvelope&inSR=26917&outFields=ASSET_ID,ENTNAME,ASSET_TYPE,ASBUILTNUMBER,POSITION_ACCURACY,LIFECYCLESTATUS,INSTALLDATE,REMOVED_DATE,TOPOFCATCHBASIN,NOTES&f=json). Repeat on 6 (maintenance holes), 9 (outlets), 11 (mains) and 12 (infiltration pipes) with outFields=* and match ASSET_ID. This is a City inventory extract, subject to revision. The active features below have INSTALLDATE 2023-01-01, a year marker. Site-plan accuracy ±2 m. Dates are database fields, not eyewitness installation dates.

* Fourteen former splash-pad grates on layer 4 have NOTES “FOR SPLASH PAD”, status Removed and removal date 8 June 2022. Old PRVST-4039 at E538132.488 N4812749.319, top 325.62, is only 1.54 m from active L56L-30. PRVST-4085 at E538112.674 N4812736.491, top 325.64, is 3.43 m from CB-1168341. These are different assets, not surveyed moves. Discard both old swales 10051022 and 10058636. Omit never-built ditches 10288211 and 10288216.
* Upper strip by asphalt parking, v ≈−30. Active bioswale 10299408 runs 67.10 m. L56L-34, -33, -32, -31 and CB manhole -26 have tops 330.54, 329.63, 328.99, 328.81, 328.68 m west to east. Collector IDs 10299411, 10299405, 10299410 and 10299409 fall east. Perforated runs include 10288229–32 (150 mm). Game floor at these five points falls only 0.062 m end to end against 1.86 m rim change. Modelled lot and planted strip do not reproduce that gradient.
* Lower west CB-1168341 → CB manhole L56L-29 → maintenance holes -28 → -27. East CB-1168335 → L56L-30 → -27. Both finish at OUT-1168334 (1111.55,366.28). Follow matching pipe endpoints and descending inverts. The west 23.838 m lead goes inland beneath rising terrain, dropping 0.097 m as the game surface rises 1.829 m. East -30 to -27 falls 0.173 m over 22.035 m. Final 300 mm run falls 0.034 m over 11.450 m. The short 200 mm connection 10288222 carries a chlorine filter note. Its 0.894 m drop over 1.557 m merits confirmation. Do not turn that ratio into a ground slope or place another grate on the solid cover. Layer 12 subdrain 10288227 also runs inland of the east–west connector between -29 and -28. No external grate dimensions from pipe or chamber diameters.

## Dimensions and interpretation

Coordinates in rect images are pixel edges, u=x/10−50, v=y/10−40. Take the median of five columns in Pillow L and keep values >165, exclusive end. Boundaries are brightness picks corroborated by imagery and footage. Expect at least ±0.2–0.4 m uncertainty in width. Do not treat a bright beach as pavement.

|Section|Before|After|Game|
|---|---|---|---|
|u=−10, shore|2019 straight path rows 792–828, 3.6 m|2026 inner 625–659, 3.4 m, outer 661–707, 4.6 m. 8.2 m overall including separator. Beach and rock beyond.|Cover 3 runs v22.20–30.70, 8.50 m without that divider in the mask. Oval and shore streets nominally concrete 3.443 and 4.812 m.|
|u=+14, high path|2023 rows 170–204, 3.4 m|2025 summer 165–201, 3.6 m. 2026 164–199, 3.5 m.|3.443 m nominal. 3.00 m in the oblique half-metre cover grid sample.|
|u=−25, west lawn behind bench pads|No paired stripe resolved in August 2023 or either 2025 flight|Spring 2026 pale pair converges into a patch. By eye from roughly (211,321) to (370,360), about 16 m along the slope contour.|Grass code 1 through v−10 to −3.90 then hardscape 3. No paired stripe in replay.|

At threshold 145, 2019 path becomes 3.7 m and 2026 upper path becomes 3.7 m. The lower paths merge optically with sand at that threshold. The 2026 lawn signal at column 250 has positive median R−G in rows 323–343 exclusive, about 2 m across including centre turf, with greener margins. At that column the 2025 spring frame (42) is brown almost throughout. These could be maintenance tracks, stressed sod or wear. No established desire path, measured soil loss, curb damage or permanent marking. If depicting recent wear, try two broken 0.3–0.5 m low-contrast bands within that envelope, zero height change. Keep the footway edge and verify again in summer.

[Native August 2023 chip](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538095,4812725,538151,4812781&bboxSR=26917&imageSR=26917&size=800,800&layers=show:8&format=png32&f=image) dark rust marks at (301,641), (544,483), (143,343) fall 0.03, 0.67, 0.24 m from CB-1168341, L56L-30, L56L-29 respectively. Approximately 8–11 pixels (0.56–0.77 m axis-aligned extent, ±2 pixels or more) including blur. No precise casting size or bar count. The adjacent pale mark near (530,475) is consistent with the separate cover in Image14. Existing game count near these anchors is zero. For a future study try two flush brown frames about 0.6 m square on the lower lawns, subject to field checks. Leave the filter unmarked. src/streets.ts uses a 0.656 × 0.532 m single road frame. src/park-fountains.ts playPlate already has two 6.014 × 0.096 m strips on a 6.109 × 2.861 m plate. Preserve those and the control.

## Why the elevations disagree

[NRCan HRDEM items](https://datacube.services.geo.ca/api/collections/hrdem-lidar/items?bbox=-80.529,43.466,-80.528,43.467&limit=4), [Canada open licence](https://open.canada.ca/en/open-government-licence-canada). Read the containing 1 m DTM cell, EPSG:3979. Dates refer to catalogue items. Neither is a finished-grade survey. The identity of the exact file used for the game's original terrain and its vertical offset to City records remain unverified.

|u,v|Waterloo 2014-11-03|Lake Erie 2018-05-08|Game floor +330 m|
|---|---:|---:|---:|
|0.17,−21.89|329.391|329.253|328.780|
|0.19,0.33|325.186|325.027|326.979|
|−11.41,20.02|325.273|325.107|325.178|
|9.09,20.02|325.169|325.019|325.181|
|0.16,26.4|325.303|325.181|325.179|
|0.16,37.75|324.277|324.141|325.179|

tools/map.mjs subtracts 330. tools/park-lake.mjs reshapes the old shore in a two-metre grid, blending ovalY less on the east. Ground.raw already includes that work. src/park-lake-plan.ts silverFloor adds stairs and pier. Compare relative changes. The upper landing to plaza drop was about 4.2 m at those coordinates in both old grids, now 1.8 m in the game, followed by another 1.8 m to the quay. The former pad cannot specify modern microgrades. At the east crossing the weak terrain replacement merits a new survey before regrading.

* Toward +v from 16 to 20 the west and east lawn profiles fall 0.214 and 0.347 m, then flatten within millimetres. Candidate collection areas beside the low walls. City tops west/east 325.45/325.25, versus game 325.178/325.181. The relative 0.20 m difference almost disappears. Do not force the two lawns into a continuous downhill channel through the cascade.
* At u=37.44,v=2.28 the east intersection sits 56 mm below the next lakeward loop vertex but falls another 25 mm one metre toward +u. A longitudinal dip with lateral escape. At the west pier join (1075.508,382.418) floor rises 17–37 mm around a 1 m ring at 5° steps and 37 mm within 0.10 m toward +u. This local notch is consistent with a recessed grid meeting the sharp floor override. The opposite approach is at quay level. This measures game floor, neither water depth nor a confirmed closed basin. It need not match the drawn surface.
* src/graphics.ts uses grain, tone, exposure and reflected light. src/atmosphere.ts controls wetness. A rain highlight cannot demonstrate a puddle, hydraulic connection or flooding. No post-storm observation or current spot survey available.

## Reproduce

From the game root using Node 24, project dependencies and Playwright Chromium. The aerial check needs Python with Pillow and pyproj. Aerial and historical checks use public network requests. The offline test is a snapshot of these findings, to revisit when assets change.

```sh
F=tools/world/findings/contributor-wear-3
OUT=$(mktemp -d)
node --test --test-concurrency=1 "$F/measure.test.mjs" tests/park-lake.test.mjs tests/weather.test.mjs
node "$F/historical.mjs"
(cd "$OUT" && python3 "$OLDPWD/$F/aerial.py")
npm run build
node "$F/replay.mjs" "$OUT"
```

Use free roam in local ?qa with a fixed July 15 2025 noon Toronto conditions response. Start at fountain(7.02,24.24), follow loop through the east crossing, upper landing and west crossing, turn at the west join and close across v=26.4. Reverse. The control follows the first eight eastLakeside points both ways. Set heading between vertices, hold W at 60 Hz, release for 18 ticks per turn. No repositioning within a walk. Rain reuses the exact forward yaw and tick list. tracks.json records holds and stops. The paired stills are separate setups, including the grassy patch behind the benches, each lower grate location, west join and east crossing.

Observed 201.939 m walked on the 201.933 m circuit each way, 42.118 m on the 42.119 m control, maximum waypoint error below 0.017 m. No blocked or water samples. Rain matched all recorded forward steps and stops. Game clearance only. Look for the lack of grates in the grass, a sharp change between square paving and tan shoreline surface, and the missing parallel low wall at the eastern approach. The site photos show larger pale slabs and wall breaks. No change to the playable world was made.
