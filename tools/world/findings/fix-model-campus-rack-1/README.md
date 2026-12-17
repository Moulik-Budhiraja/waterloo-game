# Campus bicycle racks

Sources: the University of Waterloo rack inventory (types, counts, dated photos) at
https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0
and the spring 2026 10 cm aerial, layer 44 of
https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer

## Engineering shelter, inventory 192 (84 places, so 42 bolted C hoops)

Measured on the aerial in the E5/E7 frame of src/eng-plan.ts, as (u, v) in metres:
hoop shadows at (-64.43, 22.26) (-64.47, 21.57) (-64.41, 20.91) (-64.43, 20.26)
(-64.42, 19.04) (-64.38, 18.41), then past the post (-64.28, 16.72) (-64.22, 16.24)
(-64.25, 15.55). Pitch .645 m, seven to a bay. The bay next to the door
(v 24.2 to 30.8) is sunlit and empty. The other bays are in building shadow on the
aerial. Photo 233 shows bicycles along them. The row line itself is set .45 m toward
the court from the shadows (inferred from the sun direction).
35 hoops fill five bays. Photo 233 shows a second, wider row nearer the road. Comparing
the hoop tops with the near row gives about 1.36 m. Seven hoops there complete the
count. Their exact offset is inferred, good to about half a metre.

## Needles Hall, inventory 40

Photo 183 and the aerial show a paver strip 2.4 m wide at the landing, narrowing to
nothing about 6 m up the lane. The game lane runs about 1.6 m east of the aerial
curb, so the strip is widened to meet it and is not a survey of the real edge.

## Physics overhang, inventory 65 and 70 (two racks of eight places)

Photo 529 (18 November 2026) shows 65 filling the window bay right of the entrance
doors. Photo 544 (19 November 2026) shows 70 end to end with it, toward the brick
corner, empty, with bicycles on 65. In the Physics frame of src/eng-physics-plan.ts the
centres are (-46.1, 203.96) and (-42.73, 203.96). Homographies from the hoop feet give
.75 m from glass to rack centre (readings .57 to .80) and a gap of about .5 m, the less
certain figure. Photo 391 (13 November 2025) puts the lawn edge 3.1 to 3.4 m from the
glass, with pavers up to the window.
The photos show the white piers in the line of the glass. The game has them 1.8 m
further out, so they stand in front of these racks. The pier model is not changed here.

## Generic hoops on slopes

Each hoop stands upright on its own, with equal legs on the ground and its bar parallel
to it. A row on a level pad passes paved. Over 152 mapped generic racks, 363 of the 474
chosen places pass the contact and clearance rule. The rest stay empty.
The measured U module is a rigid 2.8 m frame. On broken ground (worst near -38, 146) its
rails can bridge up to about 40 mm and cut in up to about 65 mm at their ends.

## Parking rule

src/cycle-solids.ts wraps bicycle, lock and steel in rods. A slot is skipped when any
pair touches or the ground breaks under the tyres. tests/racks.test.mjs repeats the
check on the actual triangles for every rack on campus.

Still unsupported: -12.38, -46.99 and -9.9, -58.95. No inventory record within 40 m.
survey/sites.json lists the match for all 184 mapped racks.
