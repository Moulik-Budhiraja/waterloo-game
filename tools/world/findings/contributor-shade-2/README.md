# University Shops Plaza • west end of the 160 University Ave W row

From the Williams lot look across the driving aisle to the blank end wall beside Campus Pizza. Follow the narrow bed from the service enclosure toward the picnic tables. A is on the lot side, B is nearer the wall, C is at the path tip. The trees south of the path and the separate lamp island are outside the sample.

## What can be identified

[27 November 2023 at 15:06, haithamsal](https://www.inaturalist.org/observations/192954170) shows [small red fruit on bare twigs](https://static.inaturalist.org/photos/338850085/large.jpeg), a forked stem and [long needles in tufts](https://static.inaturalist.org/photos/338850113/large.jpeg) behind it. Williams and the red Lazeez band appear across the lot, in the same order as this [undated frontage view](https://universityshopsplaza.shop/public/media/universityshopsplaza-shop/4.jpg). The tan enclosure is on the right. The observation pin (43.472190, −80.538093) has no accuracy estimate and plots on the roof about 11 m from C. Use the sightline instead. From C the bearings to A, B and the approximate Williams sign are 57°, 27° and 53° west of north. The pine just left of Williams fits A better. This is an alignment check, not a solved camera pose.

* **A, probable pine (Pinus)**. Dark trunk and lifted sprays above a visible gap, ragged broad crown spilling over the asphalt. Strongest evergreen evidence. [Austrian pine](https://mortonarb.org/plant-and-protect/trees-and-plants/austrian-pine/) is plausible given bark and habit. [Red pine](https://www.ontario.ca/page/red-pine) also has long dark needles. Need fascicles, cones and bark close-ups to separate them.
* **B, possible second pine**. Smaller rounded dark lobe against the wall, indistinct western edge merging into A. A second textured green patch in spring 2026 and two shadow lobes support this reading. Weak spring 2025 signal, no unambiguous trunk photo. Could be overlap across a bare tree. Even the genus is tentative.
* **C, likely ornamental crabapple (Malus)**. Light irregular fan toward the path, fine bare twigs in spring. Two identifiers proposed Malus against one Celastrus scandens. The casual record remains Magnoliopsida. [Persistent red fruit fits multiple crabapples](https://mortonarb.org/plant-and-protect/trees-and-plants/crabapple-cultivars/). A vine or another stem could carry the fruit. No species or cultivar verified for any tree.

[City Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0/query?geometry=537330,4813320,537380,4813370&geometryType=esriGeometryEnvelope&inSR=26917&returnCountOnly=true&f=json) returned zero for the crop (layer edited 16 September 2026), 236 with geometry=536800,4813000,537900,4813800. The [City test layer](https://maps.waterloo.ca/arcgis/rest/services/Test/Forestry_Mobile_test/FeatureServer/14/query?geometry=537330,4813320,537380,4813370&geometryType=esriGeometryEnvelope&inSR=26917&outFields=LATIN_NAME&f=json) was empty here too. [Region, map 2a, October 2019](https://www.regionofwaterloo.ca/en/living-here/resources/Documents/Future-Construction/DC_06759_AppendixC.pdf#page=77) inventories University farther east near Sunview, so its Austrian pine entry cannot identify A. [UW 2009 landscape initiatives, fig. 19](https://uwaterloo.ca/plant-operations/sites/default/files/uploads/files/2009_campus_master_plan.pdf#page=140) and [City June 2017 station plan §4.4.2](https://www.waterloo.ca/media/pujnffe3/rapid-transit-station-area-plans.pdf#page=110) describe proposals. No as-planted schedule found. [UW 2025 GIS](https://uwaterloo.ca/lib-geospatial/collections/canadian-geospatial-data-resources/university-waterloo-campus) lists trees but requires a data agreement and plaza coverage is uncertain.

## Crown measurements

[City summer 2025](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537330,4813320,537380,4813370&bboxSR=26917&imageSR=26917&size=1000,1000&format=png32&f=image&layers=show:43). Same north-up crop for spring 2025 (42), spring 2026 (44), August 2023 (8). Output 5 cm per pixel resamples 10 cm imagery, 7 cm for layer 8. Pixel (u,v) corresponds to EPSG:26917 (537330 + .05u, 4813370 − .05v). Convert game x,z via lon = −80.542 + x/80920, lat = 43.47 − z/111110 and proj4 GRS80 zone 17. The west eave control from tools/survey/photos/university-shops.mjs projects to (557,459), close to the picked summer corner (~559,456). This checks roof registration only. Allow roughly ±1 m for ground alignment and 1–2 m per hidden edge for parallax and overlapping crowns. These are judgement bounds. No survey heights.

|Tree|Game x,z and nominal height m|Projected stem px|Summer width × depth m|Static mesh m|Summer green core/rim %|Mesh fill core/rim %|
|---|---|---|---|---|---|---|
|A|302.01,−240.02 / 8.46|312,338|7.25 × 8.05|8.85 × 8.45|76/38|100/46|
|B|305.85,−240.34 / 6.74|389,331|6.20 × 6.50|6.05 × 6.25|80/49|100/37|
|C|307.90,−236.24 / 5.59|430,413|6.25 × 6.55|4.15 × 4.35|93/67|100/47|

Hand boxes in measure.mjs follow the visible summer lobes, excluding the blue-grey shadows west of A. Shared margins are inferred. The west reach of A is 4.60 m in game versus ~3.85 m traced. B's span is close, its north edge ~1.47 m short. C appears ~2.1 m narrow, especially to the northwest where attribution is weakest. Avoid moving trunks or scaling from single edges.

Within the ellipse inscribed in each box, sample radius ≤.65 and .85–1. Green means 2G−R−B ≥8 in 8-bit imagery. Core percentages A/B/C are 92/78/75 in August 2023, 56/7/0 in spring 2025 and 84/59/4 in spring 2026. Exposure, adjacent foliage and background change this proxy. Mesh fill counts 5 cm cells covered by near leaf cards after rotation, scale and nearest atlas alpha ≥.43, excluding wood, wind and filtering. Neither measure gives transmitted light.

## Repeat the walk

From the project root with Node 24, project dependencies and Playwright Chromium. The mesh check also works offline without the crop argument.

```sh
F=tools/world/findings/contributor-shade-2
OUT=$(mktemp -d)
for layer in 8 42 43 44; do
  curl -fsSL "https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537330,4813320,537380,4813370&bboxSR=26917&imageSR=26917&size=1000,1000&format=png32&f=image&layers=show:$layer" -o "$OUT/$layer.png"
done
node "$F/measure.mjs" "$OUT"
npm run build
node "$F/replay.mjs" "$OUT"
SHADE_TRACKS="$OUT/tracks.json" node --test --test-concurrency=1 "$F/shade.test.mjs" tests/trees.test.mjs tests/shops-east.test.mjs tests/weather.test.mjs
```

Clear, Toronto time, July 15 2025. Freeze local QA, set the clock through /conditions. Start (293,−246) facing (302,−234), pitch .24. Press W for 652 × 1/60 s. It took 470 until 25 December 2026, when walking slowed from 1.93 to 1.4 m/s. Compare the start and tick 190 JPEGs at 960 × 600. Same positions to <1 mm, ending (302.001,−233.999). This is a driving aisle with cars visible in the photos. Simulated passage establishes no real pedestrian clearance or accessibility.

At the endpoint, project the recorded foot positions through the sun shadow matrix with bias. Read packed depth before soft filtering. Render again without Woods, then with each tree alone including bark, restoring all instances afterward. Count the distance dark only when trees are present. The non-tree pass includes structures, the avatar and passers-by. These are direct-shadow estimates, sensitive to texel size, wind and other moving occluders. All screenshots use normal visuals.

`tracks.json` is the recording from 1 January 2027, and the test reads it unless `SHADE_TRACKS` names another. Record again after changing these trees, the sun or the plaza. That run gives 11.13, 8.61, 0 and 1.89 m of tree shade for the four rows below, which are from December 2026.

|Date and time|Tree shade in 14.97 m|A / B / C isolated m|Interpretation|
|---|---|---|---|
|July 09:00|11.07|4.25 / 6.79 / 4.47|3.51–14.61 m with one short break. Overlap prevents adding lengths.|
|July 10:30|8.65|8.62 / 0 / 0|Main band 1.23–9.85 m.|
|July 14:00|0|0 / 0 / 0|Open, ~0.26 m still dark without trees.|
|January 15 2026 14:00|1.77|0 / 0 / 0|Other trees. Solar elevation 22.4° versus July 67.0°.|

At the adjoining Campus Pizza arcade, repeat from east(−35,1.5) to east(−20,1.5) in src/plaza.ts. Both July 09:00 and 14:00 yield 14.97 m dark even with Woods hidden. The track sits under the projecting roof. Counting all dark pixels as canopy fails here. The test rejects that baseline and checks zero attributed tree shade. It does not separate fascia from roof or wall.

The summer image shows west-northwest shadows (compare the northern parking island around pixel 288,157 to its shadow near 194,126). July 10:30 gives a similar north/west ratio of .29, with unknown actual flight date and time. Sample 150 midpoints at 10 cm along the 15 m chord (131,220) to (312,459). With 8-bit Y = .2126R + .7152G + .0722B below 120 the main dark band runs 2.0–8.8 m plus 9.5–9.7 m. Total 7.0 m versus 8.65 m simulated. Thresholds 100–140 give 4.0–9.4 m, and ±1 m lateral shifts at 120 give 5.0–11.3 m. Colour response, the car near the start, edge mixing and registration preclude a calibrated over-shading claim.

## What to change in a future visual pass

tools/shops.mjs gradeShops places all three explicitly. src/trees.ts renders broadleaf types 0/1/0, variants 1/0/1. A random autumn palette is chosen at creation. Snow tints the same cards. Near and middle detail cast shadows, far trees from 86 m do not. The July and January 14:00 views from (293,−240) retain full green crowns with 645/555/645 near cards each time. The game also shows open grass where the aerial and photo show the service screen and a bounded bed.

Prioritize A's elevated, uneven evergreen sprays and C's fine bare forks. The generic low conical pine would also miss A's form. Keep B provisional until a second ground angle resolves the wall-side stem. For C expose branches and possible fruit in winter, add patchy spring leaf-out, fill the path-side fan in summer and thin it in autumn. Use matching seasonal alpha for visible and shadow cards. Verify species, health and phenology on site before specifying cultivars or blossom colour. Keep the stem collider and path independent of any crown adjustment.
