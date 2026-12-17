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

## Module size

The first size (hoops .905 m apart, 1.023 m high) had its scale from photos alone. Three
later readings put it about a tenth smaller, and rackU is now .9 of it: .8145 m
between hoops, .5994 m between rails, .9207 m high, 2.5353 m long.
- Spring 2026 aerial, turned pair at Modern Languages: 7 rungs (the two middle hoops
  coincide) over 4.90 m, so .817 m. Rails .60 to .64 m apart. Walk pair: .85 m.
- August 2023 aerial, same racks: .84 m.
- Photo 529 fitted with the Physics piers at their 3.668 m pitch: .865 of the first size.
survey/rails.mjs reads the aerial, survey/photo529.py fits the photo. Good to about 5 %.

## Modern Languages patio, inventory 28, 30 and 31

Three records of eight places. The spring 2026 aerial (layer 44) is the newest view from above
and attachment 375 of record 30 the newest photo of the corner. Both show two modules along
the walk and two turned 90 degrees outside the east wall, four in all. The single row
(August 2023 aerial, photos 17, 19 and 20 of 21 April 2025) is older. The records say the
racks move for winter. No record was found for the fourth module.

Readings on the 2026 aerial in the frame of src/languages-plan.ts (u, v), from
survey/patio-aerial.mjs and survey/rails.mjs:
- long wall top centre u -40.57, east wall v 29.9
- turned pair: rails v 30.61 and 31.21 at u -38, ends u -40.55 and -35.65, falling .065 in v per
  u against .02 for the wall, so skewed .045
- walk pair: rails u -42.00 and -41.37, hoops v 16.9 to 22.05, bicycles on the first two
The game walls stand at u -40.85 and v 30.25, so each pair is carried over by its offset from
its wall: turned centre (-38.36, 31.26), walk centre (-41.97, 19.77). Ends agree within .15 m.
Photo 375 (survey/photo375.py) shows the two middle hoops nearly touching, so modules butt.
Bare earth follows the brown patch on the aerial. Its edge is approximate.

Wall line at u -41.15 (2023), -41.02 (2025), -40.48 (2026): -40.85 is used, good to .4 m. West wall
v 15.0. Wall .54 m and rail 1.02 m above the walk were read with the first module size, so
they may be up to a tenth high. The lawn meets the walk level at the corner and both wall tops
join there (photo 375). West wall length, its fall beside the steps and both beds are inferred.

## Physics canopy and approach

Photos 529 and 544. Two black beams from the piers beside the doors, glass slung under
them, one steel post a side on a round concrete base, a downpipe on the post nearer the racks.
Base centre v 206.5 in both fits, 1.9 m either side of the door centre (readings 1.92 to
1.97), .56 m across (.51 to .58) and .53 m high. Canopy front v 207.4 from the 2023 and 2026 aerials
after allowing for lean, good to .2 m. Underside of the beams 2.40 m (2.17 to 2.38 by scale used).
The second post is mirrored from the first and seen in 544. Glass joints are approximate.
src/eng-physics-canopy.ts also levels the paving at 3.435, the floor height inside, out to
v 205.76, then eases to the court by 210.2. Measured every 5 cm from v 203.45 to 206.2 on six
lines, walking height and drawn triangles differ by at most .4 mm (before: 76.8 mm).
Open dependency: the door sill is drawn 59.5 mm above the walked floor for v 203.05 to
203.40. It belongs to the shared door code and was left alone.

## Generic hoops on slopes

Each hoop stands upright on its own, with equal legs on the ground and its bar parallel
to it. A row on a level pad passes paved. Over 152 mapped generic racks, 363 of the 474
chosen places pass the contact and clearance rule. The rest stay empty.

## Landings under the U modules

A module is one rigid frame. src/rack-pads.ts lays a plane under each, by least squares on
the survey grid and never steeper than 6 %, and Ground.at blends it into the land over a
metre. Walking height and drawn triangles read the same function. Over 38 placed modules,
601 points on each bottom edge of both channels are within 4 mm. Before, the worst were
-69 to +43 mm (Modern Languages) and -54 to +46 mm (Coutts, inventory 75).
Records 112, 217 and 280 put part of the rack inside a wall and were moved .70 to 1.20 m.
survey/aerial.mjs resamples any archive layer into game coordinates.

## Parking rule

src/cycle-solids.ts wraps bicycle, lock and steel in rods. A slot is skipped when any
pair touches or the ground breaks under the tyres. tests/racks.test.mjs repeats the
check on the actual triangles for every rack on campus.

Still unsupported: -12.38, -46.99 and -9.9, -58.95. No inventory record within 40 m.
survey/sites.json lists the match for all 184 mapped racks.
