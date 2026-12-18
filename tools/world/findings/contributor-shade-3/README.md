# Three maples on the Young Street entrance drive

Waterloo Park East, 50 Young St W. Follow the asphalt northeast between the Victorian Gardens and the cricket pitch, heading back toward the east entrance. This is a **shared service drive** in the game (5.6 m wide), with cars visible in the 2023 imagery. The replay tests simulated walking here. It cannot establish pedestrian priority, safety or accessible clearance.

## Inventory and location

The [City inventory query](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0/query?where=ASSET_ID%20IN%20(10303638,10303751,10303692)&outFields=ASSET_ID,STATUS,TREE_TYPE,LATIN_NAME,DBH_CM&outSR=4326&f=json) labels ASSET_ID as Tree ID. All three are Existing, Park despite the service name. [Park layer](https://maps.waterloo.ca/arcgis/rest/services/Test/Forestry_Mobile_test/FeatureServer/4/query?where=ASSET_ID%20IN%20(10303638,10303751,10303692)&outFields=ASSET_ID,TREE_ID,DAVEY_ID,DBH_CM,DBH_DATE,DATE_PLANTED,LATIN_NAME,VFA_CAMPUS_NAME&outSR=26917&f=json) and [all trees](https://maps.waterloo.ca/arcgis/rest/services/Test/Forestry_Mobile_test/FeatureServer/14) are cross-checks from a City test service. Both use the same asset IDs and have null TREE_ID. DBH was recorded May 25, 2022. The repeated Jan 1, 1850 planting value is treated as unknown. Species are inventory identifications, not a field determination.

|Asset / Davey|Side, species, DBH cm|Latitude, longitude|Game x,z / nominal h, m|
|---|---|---|---|
|10303638 / 1047|Pitch, sugar maple (*Acer saccharum*) 73|43.4678942, −80.5282272|1114.50,233.98 / 20.13|
|10303751 / 1081|Garden, silver maple (*A. saccharinum*) 31|43.4677445, −80.5282269|1114.52,250.61 / 6.90|
|10303692 / 1049|Garden, sugar maple 32 farther east|43.4678431, −80.5279905|1133.65,239.66 / 7.34|

Use the inventory in 4326, x = (lon + 80.542) × 80920, z = (43.47 − lat) × 111110. All three match within 1 cm numerically. Use the park layer's native E/N for the archive and the same proj4 GRS80 zone 17 convention as tools/park-lake-survey.mjs. Requesting 26917 directly from the street service shifts results by about +0.31 E, −0.94 N relative to this convention. Do not move stems to compensate.

## Summer crowns and edge light

[City archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) • [Summer 2025](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538126,4812850,538210,4812904&bboxSR=26917&imageSR=26917&size=1200,771&layers=show:43&format=png32&f=image). For August 2023 and spring 2026 change show:43 to show:8 and show:44 respectively. North up, 84 × 54 m. The summer and spring source pixels are 10 cm, resampled to ~7 cm. The August layer is 7 cm. The 2023 flight shows cars and displaced crowns. Spring resolves branches, bare pavement between them and a bench near the east tree. Use summer for leafy bounds.

Apparent trunk-to-edge distances in metres, west/east/north/south. Hand boxes in measure.mjs exclude the dark cast shadows. Allow at least 1–2 m uncertainty for relief displacement, registration and overlapping crowns, especially the north side of 10303638 near 10303694. Half spans are more robust than asymmetry. No surveyed heights.

|Asset|Summer image|Game leaf footprint|Green core / rim|Reading|
|---|---|---|---|---|
|10303638|5.7/5.3/10.1/4.0|10.4/10.1/11.1/10.6|99/38%|Long north–south mass, scalloped edge toward pavement. Mesh ~9.5 m too broad east–west.|
|10303751|4.5/5.1/6.4/5.2|3.5/3.6/3.4/3.5|99/61%|Oval, slightly taller in plan than wide. Dark west shadow with broken tips. Mesh ~2.6 m too narrow east–west.|
|10303692|4.1/6.7/6.5/4.6|3.8/3.7/4.0/3.9|86/47%|Rounded lobes, smaller neighbour east. West shadow crosses the bend again. Mesh ~3.4 m too narrow east–west.|

Green fraction counts G−R ≥5 and G−B ≥9 inside normalized ellipse radii 0–0.65 and 0.85–1. This measures image texture only. Grass can pass, shaded leaves can fail. It does not measure optical transmission or leaf area index. The spring frame shows much more open branch structure. Neither RGB nor species alone gives true light levels.

## Repeat the check

Run in the project root with Node 24, project dependencies and Playwright Chromium. Pick an empty output directory outside source. The crop argument is optional for the offline mesh check.

```sh
F=tools/world/findings/contributor-shade-3
OUT=$(mktemp -d)
curl -fsSL 'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538126,4812850,538210,4812904&bboxSR=26917&imageSR=26917&size=1200,771&layers=show:43&format=png32&f=image' -o "$OUT/crop43.png"
node "$F/measure.mjs" "$OUT/crop43.png"
npm run build
node "$F/replay.mjs" "$OUT"
node --test --test-concurrency=1 tests/trees.test.mjs tests/park-flora.test.mjs tests/weather.test.mjs
```

Current implementation uses tools/canopy.mjs inventory height estimates and generic types. All three campus.json trees instantiate type 0, variant 1 in src/trees.ts. measure.mjs projects the near mesh with its actual rotation and scale, sampling canopy.webp alpha ≥0.43 every 5 cm in plan. This is a static footprint excluding wind, filtering and bark. The conservative spread in src/canopy.ts is a bound, and the stem collider is separate. Near and middle meshes cast shadows. Distant meshes at 86 m and beyond do not. The camera cutout leaves shadows intact.

Free roam, Clear, July 15 2025 Toronto civil time, fixed through the local conditions response. Start 1105.04,249.89 toward 1125.27,235.12. Hold W for 780 updates of 1/60 s. Control starts 1147.64,225.92 toward 1166.10,222.95 for 580 updates. Same input at each time, pitch 0.25. Compare the approach and frame 150 JPEGs. Totals integrate actual steps, not time spent. At the endpoint, project the recorded foot positions through the sun shadow matrix and compare the packed depth with bias, with and without Woods. Diagnostic renders also isolate each specimen including its bark. All normal captures precede isolation. This is a single-texel direct-shadow proxy before soft filtering. The avatar and other occluders can mask tree shade. LOD, device and shadow-map resolution matter.

|Local|Shaded of 24.94 m|Isolated contributions in metres|East control, 18.50 m|
|---|---|---|---|
|09:00|4.87|silver 4.09, east sugar 0.77|untested|
|10:00|5.38|silver 5.38|0|
|12:00|0|none|0|
|13:30|0|none|untested|
|16:00|21.46|pitch sugar 5.85|0|

At 16:00 the first 15.6 m are dark, a short bright window opens, and continuous shade resumes around 19.3 m. Other trees account for most of the shade. At noon the same track clears the shadow on the right. See tracks.json for distance and binary samples.

On the identical bend chord in summer imagery, sample each 10 cm midpoint for 24.9 m. With 8-bit Y = .2126R + .7152G + .0722B <120, dark pavement runs 0–8.7, 8.9–9.2 and 20.2–24.9 m. Total 13.7 m, ranging 13.1–14.8 at thresholds 100–140. The first 16 m of the east control fit inside the crop and return zero at all thresholds. Median Y is 90 versus 160. Westward shadows suggest morning. The 09:00 scenario also casts west and yields about 8.8 m less dark track, especially the last 4.7 m. This difference is directional evidence only. Exact flight time, exposure, sun angle and ground reflectance are unknown. Do not use the difference as a calibrated lighting correction.

## Seasonal recommendation

Keep the inventory anchors and existing walking clearance. First separate crown scale from trunk collision and nominal height. Test horizontal half spans near 5.5 × 7, 4.8 × 5.8 and 5.4 × 5.6 m in table order, allowing ragged margins. Preserve the sunny interval between the two morning shadow crossings. Check neighbours before pruning the pitch side. Today a seeded 4.8% autumn palette can appear year-round, while snow tints existing leaves. Solar direction changes with date but deciduous cards stay populated. For a future pass, fade clustered leaves in at bud break, retain dense summer cores, stagger warm colour and thinning in fall, then keep branch-only winter shadows. Apply the same seasonal coverage to shadow depth and visible cards. These are proposed variants, not measured phenology.

## Context and limits

* [City map, revision April 6 2022](https://www.waterloo.ca/media/nknnyxzi/waterloo-park-map.pdf) shows 14 and 18 either side of the entrance drive. The [2009 master plan, pp. 58–59](https://www.waterloo.ca/media/lv5llhjf/waterloo-park-master-plan.pdf#page=58) discusses retaining the gardens and the cricket area. The [City museum](https://www.waterloo.ca/museum/explore-our-virtual-exhibits/a-walk-in-the-park/) documents early plantings. No individual planting schedule was verified.
* [Project ExplorER spring walk, uploaded May 14 2023, around 25:07](https://www.youtube.com/watch?v=K6Fw3_-VYp8&t=1507s) looks past the garden arbor toward the drive. The lawn rises behind the gardens and thin branch silhouettes coexist with flowering trees. No dated Street View resolving the three stems was located.
* [Project gallery](https://int.design/en/project/waterloo-park-improvements-waterloo-ontario-canada), [Sept 24 2023 oblique](https://d2q6z78khxmx42.cloudfront.net/2024/03/Image19-2048x1534.jpg) shows the grove behind the shore. [Crystal Fountains Sept 21 2023](https://crystalfountains.com/wp-content/uploads/2024/03/IMG_9166-scaled.jpg) looks across Silver Lake. Dates from EXIF. Neither identifies these stems. The municipal orthophotos provide the site-specific photographic evidence.
