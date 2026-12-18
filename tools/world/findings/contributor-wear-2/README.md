# University Shops Plaza · drainage and edge survey

170 University Ave W, Waterloo, 18 December 2026. Research only. The clearest mismatch is the curb under the double grate by the ION crossing. The strongest surface reference inside the plaza is the dark, interrupted lip under Lazeez. There is no verified record here of standing water.

## Repeat the traverse

Run `node tools/world/findings/contributor-wear-2/measure.mjs` from the project root. It uses the game test world and prints [x,z,ground y,cover] in metres east, south and up, with grade relative to 330 m. Material changes are [distance from leg start,code] sampled every ≤0.10 m on the 0.5 m mask. Code 3 marks the walk here, 5 asphalt, 1 grass. Short alternations at boundaries reflect raster sampling. The terrain is triangulated at 2 m here, with centimetre height storage. Extra digits locate reproducible samples.

Open a fresh local game build using the ordinary QA harness. With the game server running, replace PORT below and run from the root.

```sh
node --input-type=module <<'JS'
import {chromium} from 'playwright-core'
import {replay} from './tools/world/findings/contributor-wear-2/replay.mjs'
const b=await chromium.launch({executablePath:chromium.executablePath(),headless:true})
try {
  const p=await b.newPage({viewport:{width:960,height:600}})
  await p.goto('http://127.0.0.1:PORT/?qa')
  console.log(JSON.stringify(await replay(p)))
} finally {await b.close()}
JS
```

The north shop block runs from Rani to Williams. In src/plaza.ts use front(u,v), with u along the glass toward the café and v toward parked cars. Walk the complete 164.30 m perimeter through (5.5,1.65), (35,1.65), (35,−21.5), (−24,−21.5), (−24,1.65) and back. Cross from concrete to parking near u=−22.5 at the west return. The rear traverse includes roughly 51 m of grass between asphalt ends. At the café end the route passes outside the patio and parked cars.

Continue 181.72 m via front(5.5,12), the task pin (269,−239), the centre drive, south exit, verge and University Avenue to the grate. See replay.mjs for every turn. Reverse the full route. Each run uses one go at the start, QA camera yaw at corners, W at 60 Hz and 18 coast updates. Repeat the first two spur legs in clear and rain, and pass the Ring Road single grate both ways as a control. These are game collision probes including roadway and grass. They establish no real pedestrian route or accessibility.

## Registration and dates

Contains information from the City of Waterloo. Query these FeatureServer layers using /query with geometry=537160,4813120,537490,4813500, geometryType=esriGeometryEnvelope, inSR=26917, spatialRel=esriSpatialRelIntersects, outFields=*. Use outSR=4326 and f=geojson for the assets to reproduce tools/streets-source.mjs and tools/elevation.mjs. Direct EPSG:26917 exports reprojected with a zero datum shift gave positions about (+0.30,+0.94) m away in game coordinates. Keep the frames separate. Allow about 1 m extra registration uncertainty over the records' quoted precision.

* [Catch basins](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Stormwater_Catch_Basins/FeatureServer/0), data edit 15 Dec 2026. [Gravity mains](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Stormwater_Gravity_Mains/FeatureServer/0), 22 Sep 2026. Dates refer to layers. Both L61L inlets below have 1 Nov 2016 install dates, as-built reference 41-709.
* [24 Oct 2014 LiDAR](https://www.arcgis.com/home/item.html?id=fe37e52db7d044b68310ff71e5deddd2), [1 m contours](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Contours_2014/FeatureServer/0). For this layer use geometry=537205,4813210,537403,4813420, outSR=26917, maxAllowableOffset=0.12, f=json. Intersect CONTOUR paths with front(0,0) to front(0,35) projected using tools/streets-source.mjs. Stations 5.35 and 31.50 cross 338 and 337 m. Game falls 0.932 m SE in 26.17 m (3.56% vs ~3.82%). On the polyline (345,−144), (336,−132), (327.51,−118.26), (319,−103), 335 and 334 cross at 17.13 and 47.47 m. Game falls 1.118 m SW across the 30.35 m chord. [Older half-metre dataset](https://www.arcgis.com/home/item.html?id=61eff6ae88454d76820f3568e3302185) describes late 2012 data and crosses 337 at v≈18. These checks support broad falls only. Contours predate rail work and cannot resolve curb crossfall or modern grate rims.
* [Spring 2026 ortho](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537180,4813160,537460,4813440&bboxSR=26917&imageSR=26917&size=2800,2800&layers=show:44&format=jpg&f=image). Replace 44 with 43 (summer 2025) and 8 (labelled Aug 2023). Top-left pixels at 0.10 m per pixel, E=537180+0.1x and N=4813440−0.1y. Allow 2–4 pixels per edge plus registration and obstructions.

## Inlets, sinks and possible work

* L61L-11A, double side inlet, top 334.179 m, GPS ±0.5 m, (325.82,−116.56). The cached asset lies 2.338 m from the modeled curb. tools/streets-detail.mjs accepts up to 2.63 m and snaps 0.298 m roadward. src/streets.ts draws a flat 1.205 × 0.532 m steel frame at (327.51,−118.26) with bars, 2.397 m from the raw point. Grade 334.004 m plus 18–32 mm of detail. The last curb segment (328.29,−120.14) to (327.25,−118.41) tapers through 1.12 m. A 0.597 m length of frame projects past its end beside a green strip. An in-memory study extending just the flush gutter 0.65 m changes overrun to 0 with 53 mm to spare. Keep the 0.316 m gutter band and frame size. Check stop paint and crossing clearance before any edit. The aerial is too soft here to resolve steel bars, the side opening or the termination. Avoid moving the post onto the raw coordinate alone.
* L61L-11, double ditch inlet, top 332.533 m, drawing ±2 m, (315.13,−122.39). Ground 333.639 m. tools/streets-city.mjs omits ditch inlets. The 1.646 m real difference between tops shrinks to 0.255 m in the game at the raw points. Underlying collector inverts fall 332.013 → 331.981 m from 11 to 11A. Surface fall across the verge and buried flow can point opposite ways. No private connection established.
* CB-1164820, single, top 334.960 m, drawing ±2 m, (197.03,−177.50) on Ring Road across the tracks. Dark square at ortho pixel (619,1496) in spring with comparable marks on both older flights. Keep the 0.656 × 0.532 m game grate at (198.09,−178.77), offset 1.654 m. Its top bar is near 334.932 m. The address alone would misplace this inlet inside the lot.
* Ground.at on all six incident grid edges gives minimum uphill steps of 20 mm at (254,−212) on parking, 30 mm at (314,−122) and 20 mm at (316,−120) on grass. Candidate microcatchments only. The parking sample is under a game vehicle. This is a vertex test, neither a storage depth nor a delineation of the full watershed. src/graphics.ts tiles asphalt and wear (scale 0.0687) and varies rain reflection with texture. Physics.wet tests mapped water. No measured ponding, hydraulic simulation or reason to add a permanent pool.

## Fabric and changes

[June 2017 station plan, p.102, Fig 4-16](https://www.waterloo.ca/media/pujnffe3/rapid-transit-station-area-plans.pdf#page=110) shows inward-facing commercial pads and surface parking. The [commercial district directory](https://www.communitybazar.com/index.php/map/) locates Area A. No public dimensioned landlord grading or servicing plan was found. [City permits](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0), ADDRESS starting 170 UNIVERSITY AVE W, include 1999 061654 for the café patio, 2022 024554 for Unit 1 exterior sidewalk and equipment, and 2025 021635 issued 2026 to combine 26–28. These do not establish repaving at units 22–23. North roof line, patio and parking banks persist across flights.

At pixel (1546,717), game (291.09,−255.30), an angular dark patch about 20 × 21 pixels repeats in 2025/26. A car obscures part in 2023. A future localized asphalt tint could go from no dedicated footprint to 2.0 × 2.1 m (±0.5 m), without displacing the road. A pale round mark at (1157,1012), game (252.01,−226.00), about 0.7 ±0.3 m across in spring, is ambiguous. Leave it unclassified. No City inventory point falls in the customer court. Private grates remain possible.

[Lot photo](https://universityshopsplaza.shop/public/media/universityshopsplaza-shop/4.jpg) shows branching asphalt cracks and hatch paint. [Storefront photograph](https://s9.localdatacdn.com/on/waterloo/5989497/original/sYk2NQJatp.jpg) shows broken light flecks, transverse joints and a dark lower band beneath the fixed Lazeez panel and pier. Wear, staining and shadow cannot be separated. [Winter photo](https://img02.restaurantguru.com/c45e-Lazeez-Shawarma-Waterloo-exterior.jpg) shows snow and dark tire tracks. All three are undated. The [Street View request](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.47215,-80.538676&heading=330) returned a Maps shell without a verifiable panorama or capture date.

On the 1920 × 1080 storefront image the apparent band near x=1440 spans roughly y=761–773, against ~195 pixels for the adjacent glazed leaf. Using the game's 2.284 m door only as a scale proxy gives ~0.14 m before perspective and shadow corrections. Allow at least ±0.06 m. The lip is closer to the camera. A future visual study could take the central 5.0 m segment u=−2.5…2.5 from zero modeled curb to a 0.10 m reveal with a 0.16 m cap and intermittent 0.03 m dark lower strip. Retain the nominal 3.389 m walk and stop short of the working door at u=5.10. Verify actual drops, clearances and repairs before changing geometry. The game presently has just 4 mm of grade change across 0.20 m here. tools/map.mjs levels the arcade and blends into the original parking slope. tools/surfaces.mjs draws the concrete band.

Camera check at noon, 960 × 600. For each front(u,v) add the listed world eye or aim height. Close (6,4.10,8.42) toward (2,3.39,7.64), opposite (−5,3.12,8.48) toward (1,3.32,7.58), context (0,17,9.25) toward (0,3.39,8.6). Repeat close and context in Rain. At University use world (x,y,z) eye (329,5.14,−118) toward (327.51,4.01,−118.26). At Ring use (200,6.18,−178) toward (198.09,4.9,−178.77).

On the verification run all 30 legs finished within 0.104 m of their targets. No sampled blocked or mapped-water flag fired. Clear and Rain both reached (269.004,−239.008) with 323 and 282 W updates on the two test legs. Cars partly obscure the material join head-on. The oblique view shows the asphalt fading into the jointed walk. Rain darkens the aisle. The double grate ends beside green texture beyond the gutter, unlike the continuous Ring control. No obvious stretched texture or sign clipping in the matched plaza views.
