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
Both photos show the white piers in the line of the glass, the doors filling one bay
between two piers, and a soffit folded from each pier head to the edge of the overhang.
The south row was at v 204.987. It is now at 203.21 and .135 m along, which centres the
doors in their bay. Pier head 2.99 m and ridge 3.74 m above the paving are scaled from
photo 529 against the hoops, good to about .15 m. The north row (v 192.274) has no photo
here and keeps its old position.

## Modern Languages patio, inventory 28, 30 and 31

Three records of eight places, all "moved out the way for winter". The row itself has four
modules, 32 places: four lie end to end in the August 2023 aerial (layer 8), four show in
attachments 17, 19 and 20 of 21 April 2025, and the spring 2026 aerial (layer 44) has two
by the wall and two round the corner on the grass. The pins are 3.9 and 4.3 m apart and fit
the three eastern modules. No record was found for the western one.
In the frame of src/languages-plan.ts (u, v): row centred at v 22.53 with a 3.22 m pitch
(front channel from 16.29 to 28.77 on the 2023 aerial). Wall line at u -41.15 (2023),
-41.02 (2025), -40.48 (2026): -40.85 is used, good to .4 m. East wall v 30.25, west wall
v 15.0. Racks stand .94 m from the wall line. The photos put the back channel about .3 m
from the concrete.
The one metre survey smears the wall into a bank. Ground outside it now carries the slope
of Path 1 West (3.6 %) to the wall and the court is level at 1.10. Wall .54 m and rail 1.02 m
above the walk are from attachment 377. West wall length, its fall beside the steps, both
beds and the lawn height east of the court are inferred.

## Generic hoops on slopes

Each hoop stands upright on its own, with equal legs on the ground and its bar parallel
to it. A row on a level pad passes paved. Over 152 mapped generic racks, 363 of the 474
chosen places pass the contact and clearance rule. The rest stay empty.

## Landings under the U modules

A module is one rigid frame. src/rack-pads.ts lays a plane under each, by least squares on
the survey grid and never steeper than 6 %, and Ground.at blends it into the land over a
metre. Walking height and drawn triangles read the same function. Over 38 placed modules,
601 points on each bottom edge of both channels are within 2 mm. Before, the worst were
-69 to +43 mm (Modern Languages) and -54 to +46 mm (Coutts, inventory 75).
Records 112, 217 and 280 put part of the rack inside a wall and were moved .70 to 1.20 m.
survey/aerial.mjs resamples any archive layer into game coordinates.

## Parking rule

src/cycle-solids.ts wraps bicycle, lock and steel in rods. A slot is skipped when any
pair touches or the ground breaks under the tyres. tests/racks.test.mjs repeats the
check on the actual triangles for every rack on campus.

Still unsupported: -12.38, -46.99 and -9.9, -58.95. No inventory record within 40 m.
survey/sites.json lists the match for all 184 mapped racks.
