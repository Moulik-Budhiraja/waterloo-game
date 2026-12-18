# Bridgeport Plaza • 18 December 2026

Evidence for fix-system-retail-play-1. **Both traces are outside the playable world.** The entrance to [Walmart 1156, 70 Bridgeport Rd E](https://www.walmart.ca/en/store/1156) is recessed behind the blue canopy. Do not snap it to the canopy midpoint or to the yellow crossing at Sobeys. Ground evidence supports the layout, but neither trace certifies an unobstructed walk or an accessible door. Earlier catalog and repair images were absent here. This reconstruction uses the supplied historical points and new observations.

[Walks](walks.jpg) · [Crossings](crossings.jpg) · [Frontage and sightlines](apron.jpg) · [Registration](fit.jpg)

## Direction and stop checks

The [Region bus GTFS](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1) downloaded Dec 18 (zip entries Dec 11) gives 37 scheduled calls in each direction that Friday. Filter calendar_dates by date and join trips and stop_times. Route 29 Keats-University from campus toward Conestoga (direction 0, shape 290039) has 2833 → **4058** → 4059 on trip 4223183. Toward The Boardwalk (direction 1) trip 4223216 has 4060 → **4057** → 2667. Shape 290040 has 36 calls and 290014 has one. Both stops permit pickup and drop-off. The [alerts feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/alerts) at 21:43:51 UTC contained zero entities. These are schedule checks, not a record of operations.

The [Jan 5 timetable](https://www.grt.ca/en/schedules-maps/resources/2025-Winter-Service-Change-PTTs/PTT_RT_029_20260105-web.pdf) corroborates this pair but is superseded for times. Do not substitute the reversed street name Weber / Lincoln. Nearby 2835 and 2665 still serve **8 Weber** (67 and 70 calls), and the [2022 schedule](https://www.grt.ca/en/schedules-maps/resources/Bus-schedules/PTT_RT_008_20220905-web.pdf) is obsolete for service times. No evidence of a current 29 stop at the plaza sign or in the lot. The [Region stop layer](https://www.arcgis.com/home/item.html?id=52c4134809a94f85b31a2e9553de1358) EasyGo 4058 and 4057 geometries, OBJECTIDs 6831 and 4373, are 0.83 and 0.93 m from GTFS. Use geometry in 26917, not the older Easting/Northing attributes. A GTFS point is an anchor, not the pole footprint.

[Paradigm, 145 Lincoln, May 2024](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/1517/3752/2050/279444b10edb6c696ac1110f3df492f1_2824018129_145_Lincoln_Road_Letter_1.0.0_2024-05-07_28Submission_Copy29.pdf) pp 2, 10–11, Fig 3 and Apr 23 counts p 34 document both sidewalks, all four pedestrian phases, the northeast sign/pad and live plaza driveway. Its traffic diagram is schematic. These [May 2025 Street Views](https://www.google.com/maps/@?api=1&map_action=pano&pano=JPcIfOYcnh7-0fqx4GjL9w&heading=230&pitch=-10) check the side assignments and actual surfaces.

[4058 shelter](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4713324,-80.5132185&heading=195&pitch=-12&fov=90&pano=sdJ4ecwOQfsjzZuagoG8qw) · [4057 flag](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4712295,-80.5134305&heading=328&pitch=-14&fov=90&pano=TovlmCqNW6-n8ky1iFNLyA) · [SE landing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4710662,-80.5135333&heading=63&pitch=-20&fov=90&pano=ox2c8Gx2t6PxIAnokO51Zw) · [SW cuts](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4710589,-80.5137472&heading=170&pitch=-20&fov=90&pano=EsZBu4AuqnRc7aGqBHfllw) · [NW apron](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4711287,-80.513823&heading=310&pitch=-26&fov=90&pano=JPcIfOYcnh7-0fqx4GjL9w) · [NE corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4711724,-80.5135168&heading=313&pitch=-17&fov=90&pano=geebbWoIyhlqMn6HS8nAlQ) · [Route 8 control](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4711984,-80.5139005&heading=272&pitch=-21&fov=90&pano=X2XQfTN4DYG8otsZUkz0LA)

## Walks and first unsupported links

Coordinates below are game metres east/south. Every vertex, segment length and obstruction distance prints from survey.py. Lengths are horizontal UTM traces. SW, NW etc. use road-relative corners, so a north-up image shows a rotated junction.

* **Arrival** from 4058 (2327.10,−141.44), south side of Lincoln east of Weber. Pass behind the shelter on the concrete walk. First unresolved clearance is pad (2328.43,−140.18) → walk (2326.58,−137.07), 0.86 m from traced shelter roof at closest. Ground photo confirms a connection, not a measured width. At bend (2307.70,−123.64) → SE (2303.92,−121.08), check the signal pole and rolled curb. Cross Weber on its south zebra to SW (2288.38,−110.00), 19.08 m. The SW landing has two distinct tactile plates and a lowered edge by the plaza sign. Turn along the plaza drive at J (2286.23,−110.12).
* **Return** starts with the unverified threshold beneath Exit (sign estimate 2111.6,10.1) → A (2125.86,23.94). Neither the exact sill nor a clear line through the bollards has been measured. Reverse the shared trace to J. Cross the plaza mouth from the point labelled drive (2284.84,−111.41) → NW (2275.99,−123.39), 14.89 m. Turn past the button pole to west (2276.44,−126.19) and cross Weber on its north zebra to NE (2290.69,−136.96), 17.85 m. Continue on the north sidewalk to the unsheltered 4057 (2299.02,−142.00). The NW concrete flare and NE landing are visible. The NW lip is partly masked by the camera vehicle and the NE edge by traffic. Verify the two transitions at grade. Neither walk requires crossing Lincoln.

### Shared section from J toward Walmart

[September 2023 site entry](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4708178,-80.5142042&heading=225&pitch=-16&fov=90&pano=niuVZ20IycFZnoq0CFC9Qg) · [parking aisle](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4706883,-80.51444&heading=142&pitch=-18&fov=90&pano=inK-bJYE66kYXxr0-GcjcQ) · [Sobeys zebra](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4704251,-80.5148679&heading=298&pitch=-15&fov=90&pano=YDvwanHkDPfXBZJzotBVcg) · [Miga corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4700379,-80.5151829&heading=310&pitch=-10&fov=90&pano=Oeze02GpcWhvB1sPYcYFMQ)

1. Stay on the concrete strip on the southeast side of the drive, past the sign bed. Three approximate side-aisle conflict spans in the 2023/25/26 comparison are 1a (2248.48,−86.37) → 1b (2242.22,−81.78), 2a (2234.34,−75.17) → 2b (2229.26,−71.44) and 3a (2219.98,−64.50) → 3b (2213.94,−60.03). The first strip changes material and curb profile. Treat all as vehicle conflicts until measured. No zebra assumed there. A turning vehicle covers part of 2 in spring 2026. Yellow bars across the main drive in 2023 are insufficient to establish a pedestrian crossing.
2. From island (2199.15,−48.61) take the 9.70 m yellow ladder across the storefront lane to S (2189.48,−49.42). Clear paint in Aug 2023 and summer 2025, much fainter in spring 2026. Sobeys displays and pallets at the far landing can narrow the walk. Follow the façade south, then southwest between the wall and parking. S is 96.05 m from B. Stop here and the store is wrong.
3. First major **plan-view pinch** is end (2162.19,−13.36) → neck (2159.91,−9.83) → pad2 (2158.27,−5.32). The corner by Miga, rack, signs and first short-stay stall constrain the turn. A parked vehicle is visible in 2023. The line misses mapped shell and stall by only 0.31 and 0.48 m. A nearby alternative through pixel (2264,2099) hits the shell. Do not use the parked bay as a bypass.
4. Y (2155.65,1.75) is the storefront end of another ladder from a parking island. Stay on the shop side. **Overhead support ends here** for a clear corridor through shade (2135.04,16.25) → apron A. Covered shops, column, planter, racks, bin and seasonal stock require a ground traverse. The yellow hatched box is in the vehicle aisle. It is not the final sidewalk. A is a search point at its inner edge. A → B (2124.15,21.05) is a 3.35 m test connector only, intersecting 0.95 m of the municipal outline. Do not interpret that outline as a solid wall under the roof. B → Enter estimate (2116.4,10.5) remains unsupported as a clear opening. Even the direct apron-to-sign tests (A → Enter 16.42 m and Exit → A 19.88 m) intersect 9927 for 14.03 and 17.46 m respectively. This calls for an independently measured arcade and entrance, not an automatic cut through the footprint.

The candidate exteriors to/from A are 273.37 and 266.32 m. Extending to **B only** gives 276.72 and 269.67 m. Chords of 259.87 and 238.98 m to B overlap outline 9927 for 35.01 and 47.94 m. An independent shortcut from the north shops' forecourt penetrates 23.98 m of the building even after eroding its perimeter by 12 m. Exterior lines are connected and avoid the sampled polygons at zero radius. The 1.30 m stress test (0.30 m player plus 1 m positioning allowance) fails at multiple links, including sign bed and corner. This is a sensitivity test, not a clearance standard. Traffic, poles, grades and movable fixtures are not exhaustively modelled.

## Door evidence

[September 2023 camera 1](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4697496,-80.5157629&heading=323&pitch=-6&fov=90&pano=zgWawDziqBrrn7DrWsNFFA) · [camera 2](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4697998,-80.5156699&heading=316&pitch=-7&fov=90&pano=hJjJPRCMmAgEroKbIqI_RQ) · [camera 3](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4698525,-80.5155742&heading=288&pitch=-7&fov=90&pano=Wznzd0ZsPPI9Ce0NTL_VwQ) · [column and dental side](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.4696995,-80.515858&heading=351&pitch=-6&fov=90&pano=bPmWzrPIR69PZ0U9YBea1A)

The [28 April 2022 photo](https://www.flickr.com/photos/153811268@N03/52045216993/) identifies the Walmart arch with KWC Dental left and nails right, but cars hide the ground. September 2023 shows the recessed glazed bank with Exit left and Enter right as seen from the lot, central fixed-looking panels, yellow posts and a display directly in front. The separate [operator gallery](https://fcr.ca/properties/ontario/cambridge-guelph-kitchener-waterloo/bridgeport-plaza/) images 17562 and 17559 distinguish the blue bay and the green Sobeys crossing. No dimensioned vestibule drawing found.

The supplied 22.58 m canopy edge from (2115.1,27.8) to (2133.2,14.3) has SE normal (0.598,0.802). The old (0.803,0.598) is oblique, 73.39° to the tangent, drifting 0.86 m in 3 m. Native vertices 29 and 28 give (2115.40,28.73) and (2133.54,15.25). The roughly 1 m shift matches the datum caution in tools/city-source.mjs. Never apply its GeoJSON correction again to native points.

door.py uses camera positions and pixel bearings at 1280×800, 90° assumed horizontal field, with pitch correction. Three Enter sign rays give (2116.42,10.49), maximum perpendicular miss 0.84 m, roughly 13.09 m behind B. Pairwise solutions range from (2114.80,7.90) to (2118.83,11.55). Only cameras 1 and 2 resolve both signs. Using that same pair for both gives a sign-line normal (0.561,0.827), consistent with a roughly parallel recessed bank. Do not combine the three-ray Enter with the two-ray Exit to infer yaw. Perturbing headings ±3° and focal length ±5% gives 10.6–16.1 m setback and a paired normal 49–62° from east toward south. These are scenarios, not confidence bounds. Unknown camera translations, stitching, pixel picks and sign offsets can add error. Sign separation is not clear width.

Before modelling, obtain current unobstructed views along the sidewalk in both directions, including all three drive transitions, both sides of the Sobeys crossing, Miga stall occupied, around the right column and straight through each outer and inner leaf. Tie jambs and bollard centres to two measured column corners. Record clear widths with doors open, step/lip, slopes, ramp limits, post gaps, rack and display envelopes and vestibule depth. The photos cannot verify continuous step-free passage.

## Fit and current game edge

[First Capital plan 70353](https://fcr.propertycapsule.com/property/output/document/view/id:70353/) revised December 2026, page 1 rendered 918×1188. Its own disclaimer makes this approximate. The [2019 version](https://fcr.ca/wp-content/uploads/2019/12/Bridgeport-Plaza_CURRENT-SITE-PLANR.pdf) is historical. Fit a translation, clockwise rotation and uniform scale by least squares. Controls are ring vertices 6 (outer rear), 9 (rear step), 4 (southwest wing end), 19 (inside tenant corner) and 17 (shop row turn). Withhold both ends 20 and 21 of the angled Sobeys front. The measured control is [City Public_Base 3](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query?objectIds=9927&outFields=OBJECTID&outSR=26917&f=json) ring 0, rounded to millimetres in 9927.json. This is mapped municipal geometry, with no independent legal-survey accuracy claim. Each dated fit uses separate roof picks. Roof displacement, shadows and differing fascia lines contribute to disagreement.

| Target | m / plan pixel | clockwise | fit RMS m | held 20 / 21 m | held RMS m | recess to B m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 9927 | .47527 | 54.00° | 4.44 | 3.70 / 7.74 | 6.07 | 2.22 |
| Aug 2023 | .47396 | 53.21° | 3.97 | 3.84 / 5.28 | 4.62 | 1.68 |
| Summer 2025 | .47387 | 53.18° | 3.69 | .76 / 5.09 | 3.64 | 3.98 |
| Spring 2026 | .47472 | 53.24° | 3.55 | 1.21 / 5.42 | 3.93 | 2.75 |

The recess proxy (497.5,658.5) is withheld too. Several metres of plan error preclude picking a sill. Survey pixels start at the northwest corner of a 440 m square. City caps the requested 4400 at 4096 px (0.10742 m/px). Even a ±5 px manual ground pick adds ±0.54 m per axis before registration and date changes. Lengths printed to centimetres are for replay only.

edge.mjs uses src/geo.ts, tools/elevation.mjs and live Physics.move on the test world. For each ray it brackets the edge by 1 cm and requests an outward 40 cm move starting 20 cm inside. All stop at the radial boundary. The game cannot replay the real walks there.

| Anchor | Edge radius m | Beyond m |
| --- | ---: | ---: |
| B | 1343.03 | 802.38 |
| Native canopy midpoint | 1343.19 | 802.53 |
| Enter estimate | 1341.18 | 796.57 |
| 4058 | 1322.12 | 1032.51 |
| 4057 | 1321.85 | 1004.81 |
| Adjacent Route 8 stop 2835 | 1323.15 | 976.90 |

The archived 883 m cannot be reproduced at B merely restoring a 1200 m circle. With today's centre, that yields 945.41 m (902.38 retaining the park lobe). The old reference point or method is missing. Use radial excess, not nearest-boundary distance.

## Replay

Run from the repository root. Python needs numpy, shapely 2 and pyproj. The four scripts work offline with project dependencies and the supplied observations.

```sh
F="$PWD/tools/world/findings/bridgeport-store-approach-evidence"
python3 -B "$F/survey.py"
python3 -B "$F/check.py"
python3 -B "$F/door.py"
node "$F/edge.mjs"
```

For source refresh use a separate scratch directory. [GRT open data](https://www.grt.ca/about-grt/open-data/) is rolling. feed.py requires the Dec 18 service snapshot (SHA-256 f60de504944d160d14b972dbdc8d7b1dcdf81621cb88dd1dd4f2341841a1d2a0). Scheduled calls and IDs above preserve the observation when it rolls. The operator PDF also refreshes. Check revision and landmarks before regenerating figures with Pillow and PyMuPDF. City [archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) exports use NAD83 UTM 17N. The sample projection uses the game's lon/lat scaling after inverse projection.

```sh
cd "$(mktemp -d)"
curl -fsSL https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1 -o grt.zip
python3 -B "$F/feed.py" grt.zip
curl -fsSL https://fcr.propertycapsule.com/property/output/document/view/id:70353/ -o plan.pdf
for i in 44 43 8; do
  curl -fsSL "https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538960,4812920,539400,4813360&bboxSR=26917&imageSR=26917&size=4400,4400&layers=show:$i&format=jpg&f=image" -o "$i.jpg"
done
python3 -B "$F/views.py"
```
