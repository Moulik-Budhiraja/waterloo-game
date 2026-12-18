# South Common | Arts Quad drainage and wear, 18 December 2026

Behind the WATERLOO sign a square inlet is visible in a dated aerial. Ground returns converge on it. In the game the same site is grass and one approach slopes the other way. Keep the terrace and both walks open. All alternatives here are numerical studies only.

## Evidence and registration

* [UW Bulletin, 7 September 2016](https://uwaterloo.ca/daily-bulletin/2016-09-07) and [opening photo](https://uwaterloo.ca/daily-bulletin/sites/default/files/uploads/images/0907path.jpg) show multicolour running courses and fencing toward Porter. [Phase One certificate](https://canada.constructconnect.com/dcn/certificates-and-notices/D2531296-3876-47F1-AD3C-3AFE0A403AD5) records substantial performance 21 October 2016. [Designer GSP](https://www.gspgroup.ca/work/university-of-waterloo-south-common/) describes berm removal, infiltration areas, bioswales and service upgrades. These do not specify which buried assets serve this parcel. [UW 2009 plan p.81](https://uwaterloo.ca/plant-operations/sites/default/files/uploads/files/2009_campus_master_plan.pdf#page=81) predates the work. [Plant Operations campus CAD layers current to 2025](https://uwaterloo.ca/lib-geospatial/collections/canadian-geospatial-data-resources/university-waterloo-campus) require access and a data agreement. No public construction grading or utility sheet verified.
* [GSP image 3, original 4198 × 2801](https://www.gspgroup.ca/wp-content/uploads/2022/02/UofW-SouthCommon_3.jpg), EXIF DateTimeOriginal 26 August 2021. Use original file, upper left origin, x right and y down. Fit a planar similarity to lamp bases (2032,1880) and (1370,2246), mapped to artsLamps[0..1] via porterPoint. Scale 16.39 mm/px. Held-out sign ends miss by 0.09 and 0.14 m. Allow roughly ±0.4 m local registration, ±0.7 m at the extrapolated round cover, judgement bounds including relief. These game ties lack independent survey control.
* Rust-coloured frame at (1466,1810), angled slots in opposing groups. Outer corners about (1454,1789), (1488,1799), (1478,1833), (1444,1823). Side ~35 px or 0.58 ±0.07 m. Game (44.96,56.06), near the southern half of the sign lawn. Strong evidence of a surface intake. At (1142,842), a separate circular lid ~42 px or 0.69 ±0.08 m sits in small pavers at the southwest terrace corner (30.01,63.56). Keep its function unknown. No matching detail in src/arts-quad.ts or src/commons-paving.ts. Closest streetPlan drain is 199.6 m from the grate. A future visual pass could add one flush grate and one plain disc at those dimensions with no protruding collision.
* [City spring 2026, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537040,4813010,537140,4813110&bboxSR=26917&imageSR=26917&size=1600,1600&format=jpg&layers=show:44&f=image). Also inspect 43 summer 2025 and 8 August 2023. EPSG 26917. E=537040+u/16, N=4813110−v/16. In 44 a dark mark at (805,866), roughly E537090.3 N4813055.9, and the disc at (562,990) agree with GSP. In 8 look around (810,875) and (570,998). Layer 43 has strong shadows. Source cells ~0.07–0.10 m and flight shifts preclude identifying slots or measuring rim levels.
* Contains information from the City of Waterloo. Query [catch basins](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Stormwater_Catch_Basins/FeatureServer/0), [manholes](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Stormwater_Manholes/FeatureServer/0) and [mains](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Stormwater_Gravity_Mains/FeatureServer/0) with /query?geometry=537040,4813010,537140,4813110&geometryType=esriGeometryEnvelope&inSR=26917&spatialRel=esriSpatialRelIntersects&outFields=*&outSR=26917&f=json. Zero features each. Expand to 536820,4812800,537360,4813320 for 14, 9 and 27 respectively. A campus system could be missing. [2014 contours](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Contours_2014/FeatureServer/0) cross the old berm at 336–338 m, before reconstruction. Do not use them to assign current falls.

## Ground versus rendered terrain

Use [NRCan Lake Erie 2018 COPC](https://canelevation-lidar-point-clouds.s3.ca-central-1.amazonaws.com/pointclouds_nuagespoints/ON/Lake_Erie_2018/1km175370481302018LLAKEERIE.copc.laz). In a Python environment with numpy, pyproj and laspy[lazrs], from project root run the following commands. For offline verification set D as below and run only `node "$D/measure.mjs"`.

```sh
D=tools/world/findings/contributor-wear-0
python3 "$D/survey.py" /path/to/site.laz > /tmp/arts-wear-samples.json
node "$D/measure.mjs" /tmp/arts-wear-samples.json
```

survey.json stores [game east x, south z, count, median y, medians for strips 8405 and 38405] for class 2 returns inside open 1 × 1 m boxes. Units metres, y relative to 330 m. tools/survey/laser.py horizontal transform. The two passes agree in sign around the grate. Centre and four cardinal stations have 8–12 returns each, with median differences between strips up to 30 mm. Shifting the centre by ±0.5 m on both axes gives medians 4.84–4.89 m, with up to 60 mm strip disagreement. Use local differences. No calibrated rim elevation, water level or exact vertical datum tie to the game. Away from the depression, game minus survey at (25,55), (30,64), (55,53) and (64,66) ranges +0.15 to +0.19 m.

Ground.at (src/height.ts) interpolates centimetre values on 2 m triangles here. tools/arts-quad.mjs blends a shallow terrace plane with a separate tilted walk, so grade breaks can disappear or form small pits. From (45,56) toward N, E, S and W at 2 m the rises in mm are

| Section | N | E | S | W |
|---|---:|---:|---:|---:|
| Laser medians relative to 4.855 m | 115 | 125 | 75 | 215 |
| Game relative to 5.220 m | 40 | 5 | −15 | 65 |
| Trial relative to 5.130 m | 130 | 95 | 75 | 155 |

In measure.mjs a 90 mm central lowering tapers to zero at radius 2 m using a squared parabola. The existing surface fails the four inward signs and ±65 mm residual criterion as a set. The trial passes. The strip differences informed this diagnostic tolerance. This continuous profile would need finer tessellation and collision and grass checks before use. It preserves the 2 m comparison points, but does not prove a full watershed or remove the southwest pit.

Two game lows have uphill edges in all six directions. The lawn vertex (44,58) is 2.24 m SW of the rounded inlet point and 20 mm lower, whereas the laser sample is 165 mm higher. The paved vertex (52,64) is 150 mm below its east neighbour. Raise a horizontal plane in 10 mm steps and follow connected vertices until any lower point is reached. Escape levels are +10 and +60 mm, respectively. This terrain-only calculation ignores intake capacity, walls, infiltration, storage and rainfall. No observed ponding follows from it.

The Tatham-side walk at z=64, x=50 through 58 every 2 m gives game y [5.20,5.08,5.23,5.15,5.08] vs surveyed [5.20,5.13,5.075,4.99,4.945]. Both fall overall. Across x=52→54 the game climbs 7.5% where the survey drops 2.75%. Scaling the surveyed drop to keep both game ends gives [5.20,5.167,5.141,5.101,5.08]. That removes the reversal on this line. Check neighbouring triangles, wedge and bin footings before considering any regrade. Control cross-checks at (55,53)→(64,66) and (17,66)→(21,88) fall 0.22 and 0.13 m in game vs 0.24 and 0.145 m in the survey.

## Paving and edge wear

Walk from (55,53) northwest on the 6.4 m patterned Two Row Path, southwest along small pavers beside the northern seat wall, south down the 6.19 m patterned mall, east at the disc along the south wall, then back northwest past the letters. See ring in replay.mjs. All nine legs use cover 4 (pavers), despite changing colours and patterns. src/two-row-path.ts defines 42 courses and 305 mm units. src/commons-paving.ts overlays the western mall and grey terrace. GSP 3 resolves long grey board-like strips on the umbrella pad, distinct from small rectangular blocks to either side. Material composition unknown. [UW ground view](https://uwaterloo.ca/hart-lab/sites/default/files/uploads/images/scgstocknarrow.jpg) shows pale edges, thinning grass at the base and the round cover across the court. [Google Maps still from the South Campus tour](https://www.arcgis.com/sharing/rest/content/items/948c9bc00fbd4b41b1b201fd2124a4f9/resources/-iwLR9okvcjl337h-YjQF.png) faces back toward Porter with shaded bikes and mulch. It does not resolve the grate. Capture dates unknown. [Walking video at 5:23](https://www.youtube.com/watch?v=NUFqBB2g-CU&t=323s) is indexed in tools/survey/photos/commons.mjs. Playback unavailable for independent checking.

Across the front of the 8.058 × 0.428 m plinth GSP shows straw-coloured and bare-looking patches, with green near the path. From the sign segment in the photo, step toward the path along (0.49,0.872). At fractions 0.30, 0.50 and 0.70 the metal/concrete edge is around 20 px and the brown patches fade by ~80–90 px. Check 7 × 7 RGB medians. At midpoint red minus green is +31 at 32 px and +7 at 88 px. Seven game probes 48 px out all have cover 1, grass. No dedicated wear strip seen. A future study could introduce broken 0.6–1.1 m faded patches (±0.25 m), retaining grass and the existing walk width. Layer 44 shows more localized pale ends than 2021. Heat, maintenance, shade and trampling cannot be separated. Avoid permanent mud, gouges or invented kerbs.

[UW News, 31 August 2026](https://uwaterloo.ca/news/10-waterloo-landmarks-shape-student-experience) shows [wet reflections](https://uwaterloo.ca/news/sites/default/files/uploads/images/arts-quad_0.jpg) along the adjacent painted path. Publication date only. No identifiable waterline or duration. src/graphics.ts glints uses grain and tone for the puddle term and sky exposure controls wetting. Physics.wet checks mapped water. Neither tests inlet function.

## Repeat the walk

From a fresh local QA build call the following from the project root, supplying PORT and OUT (an existing output directory). The observed run used the same esbuild bundle recipe in memory and a fixed /conditions clock.

```js
import {chromium} from 'playwright-core'
import {replay} from './tools/world/findings/contributor-wear-0/replay.mjs'
const b=await chromium.launch({headless:true,executablePath:chromium.executablePath(),
  args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try {
  const p=await b.newPage({viewport:{width:960,height:600}})
  await p.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse('2026-08-26T17:00Z'),report:null,stale:false}}))
  await p.goto('http://127.0.0.1:'+process.env.PORT+'/?qa')
  console.log(await replay(p,tag=>p.screenshot({path:process.env.OUT+'/'+tag+'.jpg',quality:92})))
} finally {await b.close()}
```

At 13:00 Clear and Rain use W at 60 Hz with 18 coast updates after each leg. No resets at corners. Initial direct approach to (43.75,39.3) missed by 0.42 m. Keep the intermediate turn at (48.45,46.95) for the measured 108.058 m circuit. Reverse the complete route and repeat both ways along the adjoining 22.738 m Pride stripe on broomed concrete. All 40 legs matched between skies, maximum endpoint error 0.142 m rounded up. No wet, blocked or indoor state sampled. Moving people can occupy different pixels. Compare fixed paving at lower right of sign views. Separate lawn, terrace and control camera pairs are also in the replay. These are game checks only. They establish no real accessibility or stormwater performance.
