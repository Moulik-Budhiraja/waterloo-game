# UW Station from the Davis Centre

The task pin (40, −427) lies by the bus plaza and rail corridor. The three identifiable crowns flank the diagonal path from DC toward William Tutte Way, southwest of the pin, before crossing Ring Road to Transit Plaza. [UW Computer Museum directions](https://uwaterloo.ca/computer-museum/about-us/visiting) link this door to the station. [GRT platform plan](https://www.grt.ca/media/kprjkvbu/connect-to-go-validator-map_uw.jpg) (JPEG creation metadata 24 Nov 2025) separates the ION island (1/2) from bus shelters (3–7). [UW’s 24 Jan 2022 bulletin](https://uwaterloo.ca/daily-bulletin/2022-01-24) dates full bus operation. [UW CS ground view](https://cs.uwaterloo.ca/sites/default/files/uploads/images/waterloo-ion-station-near-dc.jpeg) shows the island's anchor, glass wings, posts and open ends. Its exposure date is unknown.

## Evidence for identification

The [City inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Street_Tree_Inventory/FeatureServer/0/query?geometryType=esriGeometryEnvelope&geometry=536990,4813450,537170,4813630&inSR=26917&outSR=4326&outFields=ASSET_ID,COM_NAME,LATIN_NAME,TREE_TYPE,STATUS,DBH_CM&f=geojson) returned zero in the encompassing 180 m square. The same envelope gave zero in [City forestry](https://gis.waterloo.ca/maps/rest/services/Public/Public_Forestry_Mobile/MapServer) layers 0 and 1. [UW 2025 Trees](https://uwaterloo.ca/lib-geospatial/collections/canadian-geospatial-data-resources/university-waterloo-campus) requires a release agreement. [UW’s inventory project](https://uwaterloo.ca/sustainability-living-lab/catalogs/project-ideas/tree-inventory-and-impact-asessment) identifies iNaturalist as a source. [Plant observations in the station area](https://api.inaturalist.org/v1/observations?taxon_id=47126&nelat=43.4747&nelng=-80.5404&swlat=43.4730&swlng=-80.5426&per_page=200) include the following street-level photographs. No planting schedule, verified tag or dated Street View resolving these stems was found.

* West of the walk, **spruce**, possibly white spruce (*Picea glauca*). [16 May 2024](https://www.inaturalist.org/observations/216157028) shows short radial needles, pale tips and a brick backdrop. Single needs-ID observation with 9 m accuracy. Evergreen mass visible in both spring flights. Moderate genus confidence, lower species confidence. The broad uneven west silhouette may include adjoining boughs. Dense low tips nearly touch the pavement and cast a broken edge toward the curb.
* East, nearest DC, **ornamental apple** (*Malus* sp.). [23 May 2025](https://www.inaturalist.org/observations/283432007) shows a single bole, wide low forks, reddish leaves, spent pink flowers, bins and a second evergreen. The 4 m observation and the isolated bare round crown beside DC support the genus and location. Species and cultivar unresolved. A substantial, rounded summer dome extends toward the path. Its north margin merges with the pine in plan.
* East, nearest the corner, **pine**, probably Austrian pine (*Pinus nigra*). [15 Dec 2022](https://www.inaturalist.org/observations/144431263) shows open tiers, heavy terminal tufts, exposed trunk, marker and lamp on snow. [16 May 2024 cone, bark and crown](https://www.inaturalist.org/observations/216153902) and [marker and needles](https://www.inaturalist.org/observations/216153867) agree. [1 Dec 2024](https://www.inaturalist.org/observations/253943429) instead reports red pine (*P. resinosa*). High confidence pine, provisional species. Open lateral gaps below a denser irregular top. Keep the lamp and curb distinct.

## Registration and density

[City archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) north-up detail below. August 2023 (8) has 7 cm pixels. Spring 2025 (42), summer 2025 (43) and spring 2026 (44) have 10 cm pixels. Output sampling at 30 px/m adds no detail. Use the repeated evergreen outlines and the exposed apple branches to separate crowns from their displaced dark shadows. Summer hand envelopes in measure.mjs are approximate, especially where grass or the next crown blends in. Allow roughly 1–2 m per edge. No surveyed trunk or height is implied.

|Tree|Summer box centre lat, lon|Game x,z / ground y / nominal h (m)|Box width × depth (m)|Near mesh width × depth / box fill|
|---|---|---|---|---|
|Spruce|43.4733586, −80.5422201|−17.78, −375.07 / 4.70 / 6.84|8.47 × 8.03|6.55 × 6.95 / 65%|
|Apple|43.4733663, −80.5420807|−6.93, −374.85 / 4.25 / 4.91|9.53 × 9.67|3.20 × 3.40 / 66%|
|Pine|43.4734204, −80.5420276|−1.72, −381.34 / 4.80 / 6.85|8.13 × 6.00|6.65 × 6.50 / 59%|

EPSG:26917 to geographic using GRS80 zone 17, then tools/elevation.mjs local conversion. Box centres fall 0.8–1.9 m south of game points. Relief and asymmetry preclude moving trunks on this evidence. Game y uses the processed [NRCan terrain](https://open.canada.ca/data/en/dataset/957782bf-847c-4644-a757-e383c0057995) relative to 330 m. Ground rises 4.02 to 4.79 over the mapped 16.85 m chord (4.54% net). This is a terrain and simulated movement check only. Real slopes and accessible clearance require field measurement.

Mesh fill is the union of LOD0 crown texels passing alpha 0.43 sampled every 5 cm in plan, with actual instance rotation and scaling. It excludes bark, filtering and wind. Median G−max(R,B) in the inner 65% of each summer ellipse is +2 for all three. Spring 2026 gives +4, −2 and +5 respectively. The apple loses its green core while the other two keep theirs. Grass, shadows and exposure confound colour. Neither metric gives optical transmission.

On the visible path below the curbside boxes, take 110 midpoint samples from pixel (280,590) to (440,300), averaging seven columns. At Y = .2126R + .7152G + .0722B below 130, summer 2025 is dark for 6.12 of 11.04 m, beginning at 4.92 m (5.22–6.82 m for thresholds 110–150). August 2023 gives 0.60 m and spring 2026 gives 0.30 m at 130. The seasonal images also differ in sun direction. This shorter image transect follows visible paving, offset from the game centreline. Compare the continuous dark stretch with the morning game's split bands. Do not infer a calibrated shade deficit from unmatched flight times.

## Reproduction

From the project root with Node 24, installed dependencies and Playwright Chromium, keep the output outside source.

```sh
F=tools/world/findings/contributor-shade-1
O=$(mktemp -d)
for n in 8 42 43 44; do
  curl -fsSL "https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537018,4813478,537048,4813499&bboxSR=26917&imageSR=26917&size=900,630&layers=show:$n&format=png32&f=image" -o "$O/detail$n.png"
  node "$F/measure.mjs" "$O/detail$n.png"
done
npm run build
node "$F/replay.mjs" "$O"
node "$F/control.mjs" "$O/tracks.json"
node --test --test-concurrency=1 tests/trees.test.mjs tests/weather.test.mjs tests/stations.test.mjs
```

Use Clear, Toronto local time, 15 July 2025. QA fixes the clock and starting pose, pitch 0.25. Hold W for the specified count of 1/60 s updates. Compare every recorded position. Captures precede diagnostic changes. At the end of each run, sample the directional shadow map at those positions with normal and depth bias. Count only newly shaded distance compared with Woods hidden. Render each specimen alone in Woods for attribution. Each tracks.json sample stores distance, tree-only hit, other hit and (island only) site-only hit with Woods hidden. Single texels omit soft filtering. Other occluders, moving people and vehicles can hide canopy effects. This is a fixed endpoint shadow field, not cumulative exposure over time.

* **Davis** from (−14.65, −368.59) toward (−6.67, −383.43), 527 updates, 16.80 m. At 08:30, 7.98 m tree shade (apple 3.70 and pine 4.28), mostly at 4.48–8.21 and 10.01–14.45 m. At 10:00, 7.08 m. At noon, 0.42 m. At 13:30, open sun. At 18:00, 5.44 m from the spruce side.
* **Laurel Trail** by the station crossing, (−8.80, −450.10) toward (12.16, −416.61), 1230 updates, 39.41 m. Tree shade 0 at 10:00 and 7.54 m at 18:00. Different trees.
* **ION island** from station-local (−22,1.56) toward (−7,1.56), 470 updates, 14.97 m. Zero tree shade at 10:00 and 13:30. Removing site props clears about 6 m of morning shade. Independently ray-casting every fourth point against opaque station geometry hits 51/118 in the morning (10 above 2.6 m) and 0/118 at 13:30. This includes supports and walls. The transparent roof panes use a non-casting batch in src/site.ts. Counting all dark pixels as tree shade fails this control.

## Seasonal mismatch

src/trees.ts instantiates generic broadleaf types 0, 1, 1 here. Type 2 is the conifer. The same three crown vertex counts and instance colours persist at 13:30 on 15 January, April, July and October 2025. The sun moves, autumn colour is randomly seeded at creation, and snow can tint the cards. January non-tree shade covers most of the walk. A dark winter path alone says little about leaves.

Prioritize separating apple spread from trunk collision in src/canopy.ts. Check a wider rounded crown against the lamp, pine, building edge and path before adopting the full apparent envelope. Retain needles year-round, with a lower denser spruce and more sky between pine tiers. Give the apple bare winter forks, spring buds and pink bloom, a full summer dome, then thinning autumn leaves. Match shadow coverage to visible foliage. Exact timing, species beyond the photo evidence and present-day clearances remain open.
