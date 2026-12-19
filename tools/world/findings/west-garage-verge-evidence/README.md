# West end of the Centennial school lot

I found **at least 5 m by 2 m of missing overhead foliage** centred on game (−777.81, 1065.07). From (−778, 1061) facing east, turn right and look about 4 m south. The central 19 m by 3 m sample toward the northeast already has 99.7–100% projected leaf cover. The open sightline below those crowns does not establish a continuous missing hedge.

I would limit any further planting survey to the red box. Get an oblique view along the back fence before choosing a hedge, branches or stem positions. The existing stem at (−770.85, 1057.52) clears the 1.217 m concrete walk by only 0.15 m. I left planting, the crown review and both approaches alone.

![North-up registration and parcel test](registration.jpg)

## Which structure

The [spring 2026 archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536220,4811980,536340,4812100&bboxSR=26917&imageSR=26917&size=1200,1200&layers=show:44&format=jpg&f=image) and [current layer 9](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer/9) gave identical JPEGs at this extent. The 64 m crop in the brief is inside this 120 m square. The yellow rectangle follows the parallel exposed ribs behind house 1183834475. The smaller white grid just west is separate.

[2020](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536264,4812020,536294,4812045&bboxSR=26917&imageSR=26917&size=300,250&layers=show:11&format=jpg&f=image) shows a small cover beside open framing. The larger pale cover appears by [2021](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536264,4812020,536294,4812045&bboxSR=26917&imageSR=26917&size=300,250&layers=show:10&format=jpg&f=image) and remains in [August 2023](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/8) and [summer 2025](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/43). [OpenStreetMap way 1183834474](https://www.openstreetmap.org/way/1183834474/history) was mapped June 21, 2023 as building=yes. The game's solid brick garage and two doors are inferred. The flights establish neither vehicle use nor an exact construction date.

## Registration

I projected game points through longitude and latitude to NAD83 UTM 17N. Each image pixel (i,j) maps to (536220 + i/10, 4812100 − j/10) m before rounding. With scale and north fixed I fitted one translation to the lot edge, school and two house roofs. A through D gave residuals of 0.40, 0.23, 0.02 and 0.21 m after moving the projected game 0.42 m east and 0.93 m south. The withheld house corner E missed by 0.20 m and school corner F by 0.21 m. Roof edges can lean relative to walls. The southwest asphalt corner missed by 1.35 m, so I allowed 1.5 m of horizontal displacement locally. The 1.5 m allowance tests sensitivity to alignment.

The frame centre missed by 0.12 m. Its four corners missed by 0.23, 0.21, 0.49 and 0.25 m. Moving that same rectangle one yard west by the offset between houses 4475 and 4473 missed by 16.50 m. The test also rejects the three nearby building outlines without refitting.

## What the photos resolve

![Matched strips and three projected tree detail levels](canopy.jpg)

The strip starts at UTM (536262.4, 4812048.7) and runs northeast along the lot. Depth increases southeast toward the backyards. I read the red sample at 2–7 m along and 11.5–13.5 m deep, and the white sample at 11–30 m along and 9–12 m deep. I measured inside the visible foliage and left the outer boundary unresolved. The spring cars and dark cast shadows along the first few metres are excluded. In August 2023 the empty stalls and branching crown edges are visible separately. The red sample stops before the light shed roof and the garden frames. Only spring 2026 sets the coordinates. Earlier photos check persistence.

The red corners in game order around the boundary are (−780.39, 1065.85), (−776.47, 1062.74), (−775.23, 1064.30) and (−779.14, 1067.41). The corresponding UTM corners are (536271.16, 4812040.99), (536275.06, 4812044.12), (536276.31, 4812042.56) and (536272.42, 4812039.43).

I subtracted the [2018 Lake Erie terrain](https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-Lake_Erie_2018-1m-dtm.tif) from the [surface](https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-Lake_Erie_2018-1m-dsm.tif) on the native 1 m grid. Ten samples in red rose 4.4–7.0 m, against 12.3–16.6 m in the central two rows and under 0.1 m by the parking edge. These historical surface heights support shorter growth at the west end. They cannot recover stems or foliage below the highest returns.

## Reproduction

From this directory run `node register.mjs` for the controls and wrong-yard assertions, then `node measure.mjs` and `VERGE_PPM=40 node measure.mjs` for the two sampling resolutions. With network access run `node heights.mjs` and `node overlay.mjs /absolute/output/directory` with a fresh existing directory. The latter accepts cached archive exports named 44.jpg, 43.jpg and 8.jpg.

I used the game tree instances, mesh triangles and leaf atlas at x = −778, −824 and −880, z = 1061, looking toward the trees. The three central trees switch together from near to middle to far. At 10 cm spacing the nearest visible leaf samples were 2.50, 1.97 and 2.03 m from red. At 2.5 cm they were 2.47, 1.95 and 1.93 m. Even after the 1.5 m shift the full red rectangle stays clear. Counting transparent corners of leaf cards as opaque would reduce the far clearance to 0.49 m. The projection uses the 0.43 alpha cutoff and age-zero bend. It omits gusts, texture filtering, camera cutouts and wood. The overhead projection cannot determine how much sky a walker sees.

From the source root I checked both sides and the parking approach with `node tools/world/views.mjs /absolute/output/directory -778 1061 -1.48 0.13 -762 1057 1.99 -0.2 -772 1051 -2.85 0.08 -778 1061 3.11 0.25 -782 1069 -0.8 0.19 -774 1062 2.27 0.14`. The brick wall, high branches and open grass are visible from opposite directions. Run `node --test tests/trees.test.mjs tests/garage-links.test.mjs` for crown clearance and the round trip to each bay.
