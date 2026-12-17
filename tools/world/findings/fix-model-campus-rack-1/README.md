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

## Parking rule

src/cycle-solids.ts wraps bicycle, lock and steel in rods. A slot is skipped when any
pair touches or the ground breaks under the tyres. tests/racks.test.mjs repeats the
check on the actual triangles for every rack on campus.

Still unsupported: -12.38, -46.99 and -9.9, -58.95. No inventory record within 40 m.
survey/sites.json lists the match for all 184 mapped racks.
