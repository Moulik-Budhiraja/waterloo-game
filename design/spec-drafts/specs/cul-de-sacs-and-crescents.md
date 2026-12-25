# Cul-de-sacs, crescents and turning circles

## Summary

Build the ends and curves of suburban streets the way they really are. A cul-de-sac opens into a round bulb with a curbed island in the middle, driveways fan out around it, and there is one way back out by car. A crescent leaves a street and comes back to the same street. A loop goes round a small wood or lawn. Children play in the bulbs, plows heap snow on the islands, and a driver chased into one must leave on foot.

Waterloo's road data marks 356 cul-de-sac rows and Kitchener's marks 467. Of these 823 bulbs, about 757 have an island, so an island is the normal case. The current map holds 24 of the Waterloo rows. The game draws most of them from a street centre line, so islands have the wrong size, some ring roads are half their real width and curbs cut across the asphalt.

Milestone 1 rebuilds the bulbs in the current map. Milestone 2 does the crescents and loops and answers "is this a dead end?" for other systems. Milestone 3 adds play, plowed snow and turning vehicles. Milestone 4 covers both cities.

This item owns the plan of bulbs, islands, loops and crescent bends, what stands on the islands, and the dead-end record. Other owners are listed under Interfaces.

## References

All sources were read on 24 December 2026. I played no video and timed no footage. A value without a source is marked chosen.

### Where they are

- The [Waterloo Roads layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), edited 6 May 2022, has 3,475 rows. `CUL_DE_SAC` is `Y` on 356 rows, 30,425 m in total. Every one is a closed loop drawn round the island. The median loop is 78.6 m long, the shortest 37.8 m and the longest 328 m.
- The [Kitchener Roads layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), edited 14 December 2026, has 6,151 rows. `CARTO_CLASS` is `Cul-de-Sac` on 467 rows, 37,057 m in total. The wishlist says 469, from an older edition. 452 are closed loops, the median is 75.5 m, and 442 are marked one-way round. The pavement width is recorded on every row, most often 8 or 9 m.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors, ODbL) marks only 102 turning circles and 6 turning loops in Waterloo, and 105 and 22 in Kitchener. 
- I looked at every one of the 823 rows in the [Waterloo spring 2026 aerial photograph](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) (layer 44, 0.10 m per pixel) and the [Kitchener 2026 aerial photograph](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer). Kitchener's is CC BY-NC-ND, so it may be looked at but never traced or shipped.

| By eye | Island | Open pavement | Unclear | Total |
|---|---:|---:|---:|---:|
| Waterloo | 331 | 20 | 5 | 356 |
| Kitchener | 426 | 39 | 2 | 467 |
| Both | 757 | 59 | 7 | 823 |

Kitchener's `MEDIAN_TYPE` field says `YES` on only 6 bulbs, so it must not be used to decide whether an island exists.

### How they are built

- The [Waterloo engineering manual, volume 4](https://www.waterloo.ca/planning-and-development/manuals-guidelines-and-standards/engineering-and-landscape-manual/volume-4-transportation/), gives the current rules. The road round a bulb is at least 8.0 m wide, the island radius is 6.0 m and the snowplow radius along the outer edge is 14 m, and 6.0 + 8.0 = 14.0 m. The island has a barrier curb, OPSD 600.040, and is finished with sod. The City may approve a tree. Drivers must be able to go round without reversing.
- The [Kitchener Development Manual, 2021](https://www.kitchener.ca/media/i3fma4r4/dsd_eng_development_manual_2021.pdf) asks for 15.75 m to the back of the outer curb and a sidewalk round the bulb. The island has a barrier curb. A lower, mountable curb is allowed on the outer edge and along 3.0 m of the island so that maintenance vehicles can climb it. A hydrant on an island needs 4.0 m of clear space for plows and a flag.
- The older bulbs in the current map are smaller than these rules.

### Snow

- [Waterloo's snow page](https://www.waterloo.ca/home-and-property/snow-leaves-and-garbage/how-we-clear-snow/) says cul-de-sacs are cleared within 24 hours of a 10 cm snowfall, and that the timer starts again if snow starts again. Contractors with smaller machines do them. "Crews may pile snow in the centre of a cul-de-sac or a radius corner to avoid costly removal."
- [Kitchener](https://www.kitchener.ca/snow) finishes local streets 16 to 24 hours after snow stops. A [2025 tender](https://projects.constructconnect.com/details/7129028-snow-blowing-of-cul-de-sacs&find_loc=-N2G-4V6) hires contractors to blow it out of cul-de-sacs.
- Neither city publishes pile sizes. Those below are chosen.

### Children and rules

- Hochschild interviewed 110 people in Connecticut and found more uninterrupted play on cul-de-sacs than on through streets ([Cul-de-sac kids, 2012](https://doi.org/10.1177/0907568212458128)). I read only a summary.
- [Kitchener's traffic by-law 2019-113](https://www.kitchener.ca/media/bxefvumw/dsd_transport_traffic_and_parking_bylaw.pdf) bans games on a street without a permit. [Waterloo's by-law 2014-054](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/highway-occupancy-bylaw/) bans nets and hoops on the grass strip. [Parents objected](https://kitchener.ctvnews.ca/parents-call-foul-after-bylaw-notices-given-over-streetside-basketball-nets-1.4372974) to notices about hoops. People play anyway, and the photograph shows a hoop at the curb of The Lion's Gate.

### In the game

- [streets.mjs](../../tools/streets.mjs) rebuilds the streets. [streets-junctions.mjs](../../tools/streets-junctions.mjs) draws the only finished bulb, at the end of Sunview Street, and [streets-drives.mjs](../../tools/streets-drives.mjs) sends the only traffic round one.
- [Curbs and gutters](curbs-and-gutters.md) is a written spec with no code yet. The other required item, `local-residential-streets`, has neither.
- The approved Arts Quad bench is the bar for materials and wear, and the approved compact sedan is the scale check.

## Player experience

You walk up The Lion's Gate past garages and maple trees, and the street opens out. A round lawn sits in the middle with a pale curb, one small tree and a few stones round its foot. Driveways point at it like spokes, and the road goes round it.

After school two kids have dragged a net into the road. You drive in and somebody shouts "Car!" They lift the net, step onto the grass and watch you go round. When you leave, they put the net back.

The day after a storm the asphalt is scraped bare. All the snow is heaped on the lawn, taller than you are, grey at the bottom, set to one side to miss the tree. It shrinks for weeks and is the last snow on the street.

If a cruiser is behind you and you turn in here, you learn why people who live nearby do not. The road brings you back to where you came in. You can thump over the island, or leave the car and run between the houses. At Frank Tompa Drive a trail leads out, and beside Lion's Court a path runs to Old Post Road.

Turn into a crescent and the same trick works, because the far end comes back to the street you left. Nothing on screen says which is which.

## Behaviour and numbers

Coordinates are metres east, up and south. Yaw and pitch are in radians. Traffic goes round an island counterclockwise seen from above.

### Names

- **Bulb.** The widened end of a street. It has an island or is open pavement.
- **Loop.** A bulb whose island is larger than 1,000 m², or a ring with houses inside. It is still a dead end.
- **Crescent.** A street whose two ends meet the same other street. The shape decides, not the name.
- **Bend.** The tight corner of a crescent. Kitchener's rules allow a 90° corner.
- **Pocket.** All the road that can be reached by car only through one point, called its mouth.

Waterloo has 229 rows with Crescent in the name, 119 streets and 51,563 m. Kitchener has 456 rows and 115,912 m. By shape, a first script finds 110 streets in Waterloo, after Ring Road is excluded by hand, and 260 in Kitchener. The other named ones get the shape `street`.

### The bulbs in the current map

These readings come from the 2026 photograph with a 2 m grid laid over it. They are good to about 0.3 m, or 1 m at Algonquin and Iroquois, where trees hide the edge. "Row" is the city's `SEGMENT_ID`. "Edge today" counts how many of 16 points, spaced evenly 1.2 m inside the real outer curb, are asphalt in the game now. All 16 must be asphalt when the work is done. `campus.json` spells two of the names The Lions Gate and Lions Court.

| Row | Street | Centre | Island radius | Outer radius | Road | Edge today | On the island |
|---|---|---|---:|---:|---:|---:|---|
| 80448 | The Lion's Gate | (−819.10, 395.46) | 7.90 | 15.90 | 8.00 | 7 | Sod, small tree with stone edging |
| 80427 | Tennyson Place | (−446.54, 419.51) | 4.40 | 11.50 | 7.10 | 16 | Mulch bed, boulders, lamp, no curb seen |
| 80408 | Karen Place | (−175.30, 1256.70) | 6.05 | 14.00 | 7.95 | 8 | Sod, shrub bed |
| 80449 | Post Horn Place | (−919.38, 447.49) | 7.30 | 15.20 | 7.90 | 16 | Sod, tree, small cabinet |
| 80409 | Keats Way Place | (−410.76, 1009.65) | 6.80 | 15.30 | 8.50 | 12 | Sod, lamp, green cabinet |
| 80450 | Braeburn Place | (−1025.86, 510.51) | 7.05 | 15.20 | 8.15 | 9 | Sod, small tree, lamp, cabinet |
| 80454 | Lion's Court | (−710.68, 347.70) | 7.95 | 16.10 | 8.15 | 9 | Sod, tree with an arc of boulders |
| 80429 | Algonquin Drive | (−414.10, 660.80) | 4.60 | 12.00 | 7.40 | 16 | Leaves and bare soil, trees, lamp, hydrant from the city's list |
| 80428 | Iroquois Place | (−216.70, 581.50) | 4.50 | 11.50 | 7.00 | 16 | Leaves, narrow conifer, lamp |
| 80426 | Shakespeare Place | (−558.40, 397.20) | 5.15 | 12.70 | 7.55 | 10 | Thin grass, lamp, cabinet, no curb seen |
| 80558 | Browning Place | (−919.95, 611.35) | 8.90 | 16.60 | 7.70 | 10 | Trees and conifers over grass |
| 80521 | Batavia Place | (522.84, −775.35) | 4.05 | 12.40 | 8.35 | 5 | Gravel, concrete ring, two-arm lamp |
| 80522 | Hemlock Street | (694.70, −910.86) | 2.90 | 11.40 | 8.50 | 11 | Bare bed, two-arm lamp |
| 80473 | Sunview Street | (809.11, −289.08) | 5.56 | 11.21 | 5.65 | 16 | Sod, two small conifers, two-arm lamp |
| 80351 | Frank Tompa Drive | (−348.00, −893.60) | none | 12.40 | open | 4 | Open, curbed, trail beside it |
| 80488 | Westcourt Place | (120.1, 964.8) | teardrop | see below | – | – | Sod, two-arm lamp |
| 80407 | Keats Walk | (−514, 1087) | loop | see below | – | – | Wooded, about 44 × 41 m |

- Sunview keeps today's geometry, exports and traffic. It gains only its island planting and curb height.
- Westcourt's island is a teardrop from 115.2 to 125.1 east and 958.4 to 971.3 south, 9.9 × 12.9 m, with the point towards the street. Today it is a circle.
- Keats Walk is a loop about 8.7 m wide between curbs. Milestone 2 builds it.
- 78 curb lines run between 1.2 m outside the island and 1.8 m inside the outer curb at 13 of these bulbs, where there is really road. Replace those pieces. None may remain.
- All 78 have index 778 or higher in `streetPlan.curbs`. Leave lines 0 to 777 alone and in order, because [refresh.ts](../../src/things/ground-surfaces/refresh.ts), [ring.ts](../../src/things/ground-surfaces/ring.ts) and tests name lines 211, 317, 318 and 369 by number. Replace later lines in place and append new ones.

The other seven rows are university lanes. Row 81046 needs nothing here. Row 80672, near (−425.4, 74.3), has a small planted island, and row 80433 is a car park at V1. The REV and Villages Road turning areas (80430, 80432, 80441 and 80434) are asphalt, but the game paves them like a plaza. Milestone 1 gives those four asphalt and leaves the rest to the campus items. That makes 17 + 7 = 24 rows. Seven other closed rings in `campus.json`, rows 28, 69, 71, 103, 171, 172 and 205, lie outside the playable edge and wait for milestone 4.

### Laying out a bulb

1. **Round island.** Replace the ring row's points with a circle halfway between the two curbs, and set its width to the road width. At The Lion's Gate the radius is (7.90 + 15.90) ÷ 2 = 11.90 m and the width is 8.00 m, where today's row is 4.45 m wide. Use 64 points, which are within 0.014 m of the circle.
2. **Any other island.** Set the ring row to its middle line for navigation. Street patches have no holes today, so append the road outline as a `parking` patch, which is asphalt, and then the island as `grass` or `garden`. [surfaces.mjs](../../tools/surfaces.mjs) paints them in that order. A round island also needs its own patch.
3. **Throat.** Join the street to the bulb with a curve that touches both curbs. Read its radius from the photograph, or use 10 m, which is chosen, where it is hidden.
4. **Keep the ground.** The surveyed height stays. The Lion's Gate falls 1.82 m along its outer curb, from 16.54 to 14.72 m, and must keep doing so.
5. **Island curb.** Where a raised curb is seen, use the barrier profile. The lawn rises 0.120 m over the first 0.25 m inside the edge and then 2% towards the centre. At d metres inside, the lift is 0.120 × min(1, d ÷ 0.25) + 0.02 × max(0, d − 0.25), so 0.139 m at 1.2 m and 0.273 m at the centre of The Lion's Gate. The 2% is chosen. Make it an entry in the one `terrain.grade` list in [layout.ts](../../src/layout.ts), which feet, tyres and drawn ground all read. Use 8 facets to a 2 m cell at the edge, which are 0.25 m, and 2 inside. The curb covers the step.
6. **No curb seen.** At Tennyson, Shakespeare, Algonquin and Iroquois the island edge is a worn soil lip. Use the same rule with 0.040 m, which is chosen, in place of 0.120 m. Do not invent a curb.
7. **Outer curb.** Use the profile the curb owner gives. Never use a mountable curb only because it is a bulb.
8. **Driveways.** Trim or extend each driveway to the new curb, square to it within 0.26 rad unless the photograph shows otherwise. No gap or overlap over 0.05 m is allowed. In Waterloo the opening is a 3.0 m throat with two 0.75 m flares, 4.5 m in all. Add one that the photograph shows and the game lacks, with its house in the ledger.
9. **Things in the way.** No tree, post, hydrant or cabinet may stand on road. Move one only to its photographed place. If that is hidden, move it 1.5 m behind the curb, which is chosen. The Browning Place tree at (−930.54, 598.61) stands 16.57 m from the centre, on the new curb line, and must move. Drains, hydrants and lamps were set against the old curbs, so set those within 3 m of a changed curb again.

### What stands on an island

Place only what the evidence shows, which is the photograph, a city list or a record already in the map. Every object has a position, a source and a solid shape.

| Object | Size | Solid | Source |
|---|---|---|---|
| Lamp | Existing lamp model | Existing | Photograph |
| Cabinet | 1.1 × 0.9 × 1.1 m high, green | Box | Place from photograph, size chosen |
| Boulder | 0.5 to 1.2 m long, 5 shapes | Circle at 80% of its half length | Place from photograph, sizes chosen |
| Stone edging | 0.30 × 0.20 × 0.15 m pieces | None below 0.20 m | Chosen |
| Bed | Soil or mulch raised 0.06 m | None | Chosen |
| Tree, shrub, conifer | From the tree and planting owners | Trunk | Photograph or city tree list |

At The Lion's Gate the tree is at (−818.5, 394.9). It is not in the map yet. Append new trees to the end of `trees`, so the others keep their colours. At Keats Way Place the lamp stands at (−412.8, 1010.0) and the cabinet at (−412.0, 1007.5).

An island whose contents cannot be seen is plain sod, as Waterloo's rule says. A tree on a Kitchener island comes from the city's tree list, never from tracing the photograph.

### Bends and loops

Academy Crescent is the test case, because its whole length lies inside the current map. It is row 82 in the street data, 489 m long, and both ends meet Old Post Road.

- It is 8.5 m wide between curbs on the straight and 8.9 m across the south-west bend. The game draws 7.8 m.
- The inner curb of that bend passes (−1147.6, 224.0) and (−1144.8, 230.9) and has a radius of about 10 m. The outer curb passes (−1152.2, 235.9), and hypot(7.4, 5.0) = 8.9 m.
- Blend the width over 10 m each way from the bend, which is chosen.
- Keep one sidewalk, on the inside of the bend, where the photograph shows it.

Where a bend has no measured width, keep the straight width all the way round. Combermere, Pommel Gate, Helene and Cardill crescents cross the edge of the current map. For Cardill only part of row 1215 is inside. Build the part inside and mark the cut, so that the next map release continues from the same station.

### Is this a dead end?

Work this out once, offline, from the full road graph of both cities.

1. Join road ends that lie within 1.5 m of a bulb's loop. In Kitchener 452 of the 467 bulbs then touch exactly one road end. Twelve touch four, which means the street runs on through and the bulb is not an end. One touches two and two touch none. In Waterloo 354 of 356 touch one and two touch two. Look at the 15 + 2 odd ones by hand.
2. Find every road link whose removal cuts the graph. The smaller side is a pocket and the link's outer end is its mouth.
3. For a point, return the largest pocket that holds at most 800 m of road, which is chosen. The limit stops the whole Villages Road system, 1,719 m, from counting as one trap.
4. Attach the ways out on foot: every path or trail that starts within 8 m of the pocket's curb and leads to a road outside it, at least 40 m from the mouth. Sidewalks along the pocket's own street do not count. Both distances are chosen.

On Waterloo's data all 356 bulbs lie in a pocket under this limit. The median pocket holds 203 m of road and the largest 785 m. The Lion's Gate and Lion's Court share one pocket of 684 m with its mouth at (−545, 159). It has two ways out, row 151 to Old Post Road and row 150 towards Craigleith Drive. Westcourt's holds 234 m and has none, because rows 2529 and 2830 are its own sidewalks and row 1312 reaches no road. Frank Tompa's holds 198 m and touches the trail, rows 550 and 961.

A locked gate or a closed road changes the answer. [Navigation](../../src/things/navigation/index.ts) closes a link through `change` but tells no one, so add a `network` event there with the owner, revision and link IDs, and update the pocket when one of its links opens or closes. A crescent never forms a pocket by itself.

This item only answers the question. It tells police and drivers nothing, draws no hint and does not stop a car from crossing lawns.

### Driving round

A bulb record says whether a vehicle can go round without reversing. Treat it as a rigid box turning about its rear axle.

- Let m be the turning radius at the middle of the rear axle. It is the larger of island radius + 0.3 + half the width, and wheelbase ÷ tan(steering lock).
- The front outer corner needs a radius of √((m + width ÷ 2)² + (wheelbase + front overhang)²).
- The vehicle fits when that is at most the outer radius − 0.3 m. The 0.3 m margins are chosen.

These vehicle sizes are chosen until the vehicle catalogue supplies real ones. The truck is 2.55 m wide with a 5.6 m wheelbase, 1.4 m overhang and 40° lock. The school bus is 2.55 m wide with a 6.2 m wheelbase, 2.7 m overhang and 45° lock.

| Bulb | Truck needs | Spare | Bus needs | Spare |
|---|---:|---:|---:|---:|
| The Lion's Gate | 12.83 m | 2.77 m | 13.96 m | 1.64 m |
| Karen Place | 11.32 m | 2.38 m | 12.59 m | 1.11 m |
| Frank Tompa, open | 10.59 m | 1.51 m | 11.62 m | 0.48 m |
| Tennyson Place | 10.59 m | 0.61 m | 11.62 m | −0.42 m, does not fit |
| Hemlock Street | 10.59 m | 0.51 m | 11.62 m | −0.52 m, does not fit |

For The Lion's Gate, m = 7.90 + 0.30 + 1.275 = 9.475 m and √(10.75² + 7.0²) = 12.83 m.

The lane for ordinary cars is the middle of the road round the island. The limit is the speed that gives 2.0 m/s² sideways, which is chosen: √(2.0 × 11.90) = 4.9 m/s at The Lion's Gate and √(2.0 × 7.15) = 3.8 m/s at Hemlock. In an open bulb the lane is 4.0 m inside the outer curb, so 8.4 m at Frank Tompa. A parked car narrows the road by 2.4 m, which leaves 8.00 − 2.40 = 5.60 m at The Lion's Gate.

A 1,480 kg sedan already turns within 1 ÷ 0.2207 = 4.53 m, and the heaviest car in [road-contact.ts](../../src/road-contact.ts) within 5.81 m, so the player can go round every bulb.

### Play

Children and their games belong to other items. This one gives them the place and the rule for clearing the road, and runs a small stand-in until they exist.

**Place.** The play area is a 14 m length of road, measured along its middle, on the side of the bulb farthest from the mouth. It keeps 1.0 m from curbs and 2.4 m from parked cars. All three values are chosen. Where 14 m is not free, there is no game. In The Lion's Gate the area is centred at (−809.4, 402.4).

**When.** From 15:45 to sunset on school days, and 10:00 to sunset on other days. A school day is Monday to Friday from September to June and not a holiday in `game-clock`, which is chosen because the game has no school calendar. Sunset comes from `sun-moon-ephemeris`. There is no game in rain or snow, on ice, below −10 °C, or while a plow is due. The chance in any hour is 0.15 on school days and 0.25 on others. These are chosen. One draw per bulb, date and hour decides it.

**Clearing.** Work out the time until the nearest car reaches the first player: the distance along the road divided by the greater of its speed and 3 m/s.

- Someone shouts when that time is 6.0 s or less and a straight line of at most 60 m from a player to the car meets no building, or when the car is within 25 m. Each value is chosen. Do not use `perception` for this. Its sight ends at 40 m, and 6.0 s at 8 m/s is 48 m.
- The shout is a caption and a raised arm. `voice-pipeline` plays only recorded takes, so a voice waits for one.
- After 0.4 s everyone goes to the nearest edge at 3.2 m/s. Two people carry the net at 1.2 m/s.
- The farthest anyone has to go is half of 8.50 m. With the net that takes 0.4 + 4.25 ÷ 1.2 = 3.94 s, which is inside 6.0 s. Without it, it takes 0.4 + 4.25 ÷ 3.2 = 1.73 s.
- If the time is below 4.0 s when they notice, they leave the net and run. The net is a body in `physics-and-ragdoll` that a car can hit. That service saves only cars and inventory items, so this item saves the net's pose.
- They return 8 s after the last car has left the bulb or parked.

A player on foot does not interrupt the game. People who are hit, robbed or threatened behave as other residents do.

**Until the owners exist.** Run at most one game near the player with two adult residents, two sticks, a ball and a net. Move two numbered residents through `crowd.guidance` and skip anyone who is already guided. The player can talk to them only while the crowd has them selected, as with anyone else. `hockeyPose` in [city-wmrc-stick.ts](../../src/city-wmrc-stick.ts) exists, but only the player's `slapshot` uses it, so the crowd must call it and show the stick. Never shrink an adult body to look like a child. When the owner registers, end the stand-in at its next hidden moment and never run both.

### Snow

A pile appears after the bulb is cleared and only after at least 0.10 m of new snow in one snowfall, which is Waterloo's trigger. A snowfall ends after 24 hours without snow, which is chosen. The owner of snow clearing decides when. Until it exists, use the time the snow ended plus 8 to 24 hours in Waterloo or 16 to 24 hours in Kitchener. The bulb's ID picks the moment. Start again if snow starts again. The 8 hour start is chosen.

Read snowfall from `weather-system`. `totals(from, through).newSnowCm` and `at(t).celsius` work for past times and come from a saved seed. Work forward from 1 November, one day a frame, both chosen. A sky set by hand or a live report changes no pile. Do not use `snowDepthM` from `environment-state`. It has no history, and it stays at or below 0.05 m unless a live report or a test sets it. Today's weather gives at most 14.7 cm in one snow day, in March, and only about one snow day in twenty passes 10 cm, so most snowfalls leave no pile.

The volume is the road area × snow depth × 0.35. The 0.35 is for packing and is chosen. At The Lion's Gate the road is π × (15.90² − 7.90²) = 598.2 m², so 0.10 m of snow gives 20.94 m³.

Find a place for it:

1. Test points on a 0.25 m grid across the island. Keep the pile 0.5 m inside the curb, 0.6 m from a lamp, 1.0 m from a trunk, 1.5 m from a cabinet and 4.0 m from a hydrant. The hydrant value is Kitchener's. The rest are chosen.
2. Pick the point with the most room. On a tie take the first one, scanning west to east and then north to south.
3. Make a cone with a 35° slope, at most 2.5 m high. Beyond that it becomes flat-topped. Both are chosen. A cone of radius r holds 0.733 × r³.
4. If that place fills up, use up to two more that do not touch it and have at least 1.0 m of room.
5. Put what is left at the outer curb between two driveways, on the grass, by the same rule. If nothing fits, record the volume as hauled away.

| Bulb and snow | Volume | Piles: centre, radius, height | Left for the outer edge |
|---|---:|---|---:|
| The Lion's Gate, 0.10 m | 20.94 m³ | (−822.25, 397.56), 3.06 m, 2.14 m | 0 |
| The Lion's Gate, 0.25 m | 52.34 m³ | the same centre, 3.60 m, 2.50 m, and (−815.50, 397.81), 2.92 m, 2.04 m | 0 |
| Keats Way Place, 0.10 m | 20.66 m³ | (−408.81, 1011.60), 3.04 m, 2.13 m | 0 |
| Hemlock Street, 0.10 m | 13.37 m³ | none, because the lamp is in the middle | 13.37 m³ |

At Hemlock the largest circle has a radius of (2.90 − 0.50 − 0.60) ÷ 2 = 0.90 m, below the 1.0 m minimum. Algonquin's hydrant also leaves no room for a pile.

A second storm adds to the same pile. Thaw lowers the height by 0.010 m for each degree-day above 0 °C, which is chosen, and the slope stays at 35°. A 2.14 m pile lasts 214 degree-days. After 50 degree-days it is 1.64 m high, 2.34 m in radius and holds 9.4 m³. Rain and passing weeks darken it from the bottom.

The pile is solid. For people, stack four `circle` barriers in `physics.outdoor` and set `breached` to remove them. For cars and objects, register one static `hull` body. When `plowed-banks-and-windrows` exists, it takes over the pile, its look and climbing it, and this item gives only the places and volumes.

## States and edge cases

- **Waiting for the ground.** Bulbs arrive with the ground page. If it is late, the ground owner's rule applies and nothing here holds up walking or travel.
- **Offline build fails.** The build works in a temporary copy of `public/assets` and moves the files over only when all of them pass. [map.mjs](../../tools/map.mjs) does not do this today, since it writes `ground.bin` and tiles in place. A bad outline, a gap, a curb across the road or a missing row stops it with the row ID.
- **Records fail to load.** The road, islands and curbs are still there. Play, piles and dead-end answers return `unavailable`. Catch every error, because one failed `setup` stops the whole game.
- **Late results.** This item fetches its own record pages. A page fails after 45 s, which is chosen, on a clock that tests can move. One that arrives after the player has left, or for an old revision, is dropped.
- **Restart.** Piles are worked out again from the weather seed and the clock, not saved as shapes. The same save and date give the same pile. `save()` keeps only the net's pose and the bulb it belongs to.
- **A car on the island.** It is allowed. The car rises over the edge, the trunk and lamp stop it, and the grass stays grass. Tyre ruts belong to the ground owner.
- **A pile appears where someone stands.** Wait until no person or car is within 1.0 m of it and nobody is looking within 60 m. Never push them.
- **A parked car during plowing.** Clear round it and leave the snow under it. Its owner is not moved.
- **Two exits.** If a new street opens the end, the pocket goes away in the same update as the road.
- **A bulb crossing a map page or a city boundary.** One record owns it. The page that holds the centre lists it, and others point to it.
- **A bulb changed by newer data.** Keep the old row ID as an alias. Reopen the review if the loop moves by more than 1.0 m, which is chosen.
- **Kitchener rows with odd widths.** A width of 2, 4 or 6 m on 4 rows is probably an error. Keep the value, mark it `disputed` and use 8.0 m.

## Interfaces

Put the runtime in `src/things/cul-de-sacs-and-crescents/`, the survey, build and Blender scripts in `tools/things/cul-de-sacs-and-crescents/`, and exports in `public/assets/things/cul-de-sacs-and-crescents/`.

The runtime requires `ground-surfaces`, `environment-state`, `weather-system`, `game-clock`, `sun-moon-ephemeris`, `navigation`, `placement-data`, `world-streaming`, `physics-and-ragdoll`, `localized-text-system` and `subtitles-and-captions`, which are built. A required name with no module stops the game, so never list an owner before its module exists.

### What this item provides

- `bulbs(bounds, revision)` returns every bulb, loop and crescent bend that touches the bounds, once each, in ID order.
- `bulb(id, revision)` returns the row IDs, city, kind, island and outer outlines, road width, mouth, frontage list, contents, confidence and source dates.
- `bulbAt(x, z)` returns the bulb and whether the point is on the road, the island or the edge. Elsewhere it returns null.
- `pocketAt(x, z, revision)` returns the pocket ID, mouth point, mouth width and heading, road length, bulbs inside and exits on foot, or null.
- `turning(id, vehicle)` returns whether it fits, the radius it needs, the spare room and the lane.
- `playArea(id, when)` returns the area, the clearing edges and whether a game is due. `clearing(id)` returns the time to the nearest car and the state: `free`, `called`, `clearing` or `clear`.
- `pileSites(id, volume)` returns the places in order, each with its radius, height and volume, and the volume left over.
- `attachOwner(id, hooks)` connects one of the owners below and returns a release function. A second live owner with the same ID is an error.
- `bulbsReady`, `bulbsChanged` and `bulbsFailed` carry the revision, page, IDs and reason. A new listener gets the current state at once. A listener that throws cannot undo a change.
- `walk.bulbQA`, a new getter in [main.ts](../../src/main.ts) that works only with `?qa`, gives tests `reset`, `bulbs`, `probe`, `pocket`, `drive`, `play`, `snow`, `hold`, `fail`, `release`, `advance`, `strip` and `stats`. `drive` steers the player's car along a named lane at a steady speed through its normal controls. `snow` sets a private depth and end time. `strip` loads a named off-map bulb on a level test ground. `reset` also moves cars and residents away. Milestone 1 delivers `reset`, `bulbs`, `probe`, `drive`, `hold`, `fail`, `release`, `advance` and `stats`. Milestone 2 adds `pocket`, milestone 3 adds `play` and `snow`, and milestone 4 adds `strip`.

The builder exports `turnings(campus, records)`, which edits a finished map object. Running it twice changes nothing more.

- `npm run map` needs a folder with the raw `campus.json`, `Food.geojson`, `dtm.tif` and `dsm.tif`, which is not in the repository. So `apply.mjs` in this item's tools folder runs `turnings` on the committed `campus.json`. It repaints the touched tiles with `paintBand` in [paint-band.mjs](../../tools/world/paint-band.mjs), which also updates the cover and ground plans. Add `garden` to its patch colours.
- `map.mjs` makes the same call after the trees are planted and before it paints, so a later full build agrees. Do not call it from `reconstruct`. The trees do not exist there yet, and tests call that function without buildings or areas.
- `turnings` cuts the driveways itself. `drivewayCuts` cuts every line it is given and skips closed ones, so give it only the new outer curbs, as open lines.

Later items replace a bulb by giving this build a newer record with the same ID. Nothing moves geometry while the game runs.

### What this item uses

| Owner | What passes between us | If it is not there |
|---|---|---|
| `local-residential-streets` | It owns the straight road up to the throat, its width, sidewalks and parking habits. It gives a road edge and heading at each throat and each end of a bend | Use the street rows and widths in `campus.json` |
| `curbs-and-gutters` | I read `curbRuns` and `curbSection` and send edges through `stageCurbEdit`, with the 3 m mountable part of a Kitchener island where it is documented | The build adds plain curb lines as Sunview has, with the lift above |
| `road-network-geometry` | `roadInfo`, `roadSection` and `stageRoad`. It becomes the source of the road graph | Use the two city layers |
| `sidewalks`, `boulevards-and-verges` | The walk and grass strip round a bulb | Keep today's walks, trimmed to the new curb |
| `residential-driveways` | `drivewayRuns` and `stageDrivewayEdit`. It owns surface and use | Trim today's driveway rows as above |
| `medians-and-islands` | `stageIsland` and `islandAt`. It keeps the general rules for island finishes | This item draws its own islands |
| `utility-cabinets-and-pedestals`, `street-lights`, `city-tree-inventory` | Models and records for objects on islands | The sizes above, the existing lamp and today's trees |
| `warning-signs` | The mouth and pocket decide where a no-exit sign belongs. It owns the sign | No sign is added |
| `neighbourhood-walkways` | Its paths become exits on foot | Use today's path rows |
| `childrens-play`, `sport-ball-hockey`, `driveway-hoops-and-street-hockey-nets` | The area and the clearing state. They own people, games, nets, hoops and voices | The adult stand-in |
| `snow-clearing`, `plowed-banks-and-windrows`, `snow-clearing-fleet` | Clearing time and pile sites. They own machines, windrows and the pile | The simple rule and pile above |
| `garbage-collection`, `school-buses` | `turning` for their vehicles | Nothing drives in |
| `traffic-driver-ai` | The lane, its speed and `turning` | Only Sunview has traffic |
| `police-response` | `pocketAt`. It decides whether to block the mouth or go in | Police behave as they do today |
| `on-street-parking` | Free width by station and the by-law's signs near an island | No cars are added |

### Existing code and data

- `campus.json` holds 7,344 street rows. Change the ring rows in place and keep that number and every index, because `tools/things/navigation/coverage.mjs` checks 7,344 streets and 41 drives. Append new outlines to `streetPlan.patches` and `streetPlan.curbs`, whose counts will change, and put island lifts in a new `streetPlan.islands`.
- `reconstruct` skips the closed Sunview row on purpose. Leave that, `endCircle` and `rotary` alone.
- After `apply.mjs`, run `npm run build`, which repacks the world and navigation pages. [record.mjs](../../tools/things/ground-surfaces/record.mjs) reads the finished streets and patches, so it needs no special case.
- `Ground.grade` in [height.ts](../../src/height.ts) clears every earlier entry, and `Plan` calls it once before any feature starts. Add the islands to that list from `campus.json`. Never call it from the feature.
- `curbSections` in [streets.ts](../../src/streets.ts) stands on `ground.at`. On a lifted island its top would be 0.086 + 0.142 = 0.228 m above the road. Give it an optional height reader and use the ground without the lift for island curbs, so the top stays near 0.145 m. Other curbs must not change.
- The ground service's `stageGround` accepts only known Ring Road pieces and cannot move an edge. So this item builds offline.
- [Roundabouts](roundabouts.md) plans to pave a turnaround near (−357.5, −885) so that Frank Tompa traffic can turn. The real bulb is centred at (−348.0, −893.6). Use this one. Its 8.41 m lane fits inside the 12.40 m curb.
- A guided resident is always drawn walking, because [crowd.ts](../../src/crowd.ts) sets `action: 'walk'` for every entry in `guidance` and draws running only for people who flee. The stand-in needs an optional `action`, which defaults to `walk`, and an optional `running` on `Guidance`. Update both places in `crowd.ts` and check `src/things/navigation/thing.ts`, which also writes entries.
- `surface-weather-layer` allows one writer for snow depth. Never take that place. Draw the pile as its own object. Until `snow-clearing` exists, that layer may still whiten the road beside a pile.
- `traffic.playerCar` is the player's car and is not in `traffic.cars`. The clearing rule must look at both.

## Coverage

The ledger has one line for each of the 356 + 467 = 823 bulb rows and each street that is a crescent by shape. A row ends as `island`, `open`, `loop`, `through`, `campus` or `gone`, with a source and a date. Milestone 4 may leave no row `unclear`, and that includes the 7 I could not read.

**Waterloo.** Measure each bulb from the 2026 photograph.

**Kitchener.** The photograph may not be traced. Move the city's own loop line in and out by half the recorded pavement width. Compare the result with the photograph by eye only.

I tested that rule on ten measured Waterloo bulbs, using 8.0 m. Their measured road widths average 7.93 m.

| | Lowest | Mean | Highest |
|---|---:|---:|---:|
| Distance between centres | 0.54 m | 1.07 m | 1.98 m |
| Island radius error | −0.80 m | 0.11 m | 1.85 m |
| Outer radius error | −0.95 m | 0.17 m | 1.35 m |

So a Kitchener bulb is good to about 2 m, and its record must say so. The rule fails on open bulbs and on Hemlock, where the city's loop is not round. It gives an island under 2.5 m on 8 of the 452 closed Kitchener loops. Check those by eye.

Kitchener has 15 rows that are not closed loops. Build them from the row's end, the manual's 15.75 m radius and the photograph check.

**Crescents.** List 110 Waterloo and 260 Kitchener streets by shape, then the named ones that fail the test, with the reason. Their straight parts belong to `local-residential-streets`. This item is finished when every bend tighter than a 30 m radius has a width and a source. The 30 m is chosen.

**Current map.** Build and check all 24 rows, Academy Crescent, Keats Walk and the inside parts of the four crescents that cross the edge. Sites outside it are checked on the test strip until the map grows.

Both cities' data is used under their open data licences. Keep both credits and OpenStreetMap's.

## Art direction

A bulb should look quiet, wide and lived in.

- Use the approved asphalt, concrete, sod, soil and stone. Asphalt continues from the street with no seam.
- The curb is a pale ring that catches light. It has joints every 3 m, small chips and a dark line of grit in the gutter.
- Lawns are mown but uneven, thinner under a tree and worn where people cut across.
- Boulders are grey and pink fieldstone, half sunk. Make five boulders, three edging stones, one cabinet and three pile shapes in Blender from a script.
- Tyres darken the middle of the ring slightly. Leaves gather against the island in autumn.
- A fresh pile is lumpy, with blocks of packed snow. An old one is grey, pitted and gritty. It is never a smooth cone.
- No plaques, arrows, glow or markers.

**Render beside it.** The Arts Quad bench, the compact sedan and today's Sunview bulb.

**Detail with distance.** The outline of the island, curb, tree and pile stays the same at every level. Only small stones, joints and hidden faces may be simplified, and no pixel may differ by more than 2 of 255 in any colour channel.

**Budget.** The limits are chosen, and milestone 1 must measure them.

| | One bulb | Worst case, 12 bulbs within 300 m |
|---|---:|---:|
| Island objects | 2,400 triangles | 28,800 |
| Snow piles, up to 3 at 512 | 1,536 triangles | 18,432 |
| Extra ground triangles | 6,144, or 16,384 for a loop | 5 in one tile = 30,720 |
| Draw calls, shared by all bulbs | 4 | 4 |

The worst case is around Chartwell Court in Kitchener. In Waterloo it is 9, around Heathcliffe Place. No tile holds more than 5. By the facet rule above the current bulbs need from 1,392 at Hemlock to 5,172 at Browning, before the cuts along colour edges. Those cuts share a limit of 65,536 a tile in `ground-surfaces`. Nobody has measured how much is used, so milestone 1 must. Models may take 600 KB to download and 4 MB of memory, and records 1 MB for both cities, which is 1,048,576 ÷ 823 = 1,274 bytes a bulb. It adds no texture array.

## Milestones

```json
[
  {"title":"Rebuild the real bulbs in the current map","goal":"Give the fifteen island bulbs, Frank Tompa's open circle and the campus turning areas their measured outlines, islands, curb height, objects and driveway joins in one offline build, with Sunview's traffic unchanged."},
  {"title":"Shape the crescents and loops and answer what is a dead end","goal":"Widen Academy Crescent and its bends, finish Keats Walk's wooded loop and the cut crescents, and provide pockets with their mouths and ways out on foot."},
  {"title":"Bring the bulbs to life with play, plowed snow and turning cars","goal":"Offer play areas that clear when a car comes, place and melt snow piles on islands, and report which vehicles can go round, with stand-ins until the owning items exist."},
  {"title":"Cover every bulb and crescent in Waterloo and Kitchener","goal":"Resolve all 823 bulb rows and every crescent by shape, build the off-map records and prove them on a test strip, and finish loading, recovery, budgets and reports for both cities."}
]
```

## Acceptance checks

### Common setup

Run in headless Chrome through `tools/things/capture-harness/run.mjs`, at 960 × 540, device scale 1 and `?qa`, with fresh storage. Use seed 713, clear sky and `when` set to `2026-10-06T16:30:00-04:00` unless a check says otherwise. Milestone 1 registers a capture adapter with `registerCapture`. Wait for `game`, `fonts`, `terrain`, `pose`, `ground-surfaces/ready` and the adapter's `cul-de-sacs-and-crescents/ready`. The harness freezes the game and sets the pose. To advance time, call `walk.update(1 / 60)` 60 times for each second. Until milestone 3 is under test, call `bulbQA.reset` to clear cars and residents. A case holds at most 8 cameras.

A player view uses the normal chase camera at pitch 0.06, which stands 4.841 m behind the feet and 1.671 m above them. A wide view is an independent camera with a 56° vertical field, 40 m above the target and 20 m south of it, yaw 0 and pitch atan(2) = 1.107149. From 44.7 m it sees 44.7 × tan(28°) = 23.8 m either side, more than the largest bulb.

I worked out these poses and heights from the map data and the game's ground code. The feet are on asphalt inside the map. No building outline crosses a line of sight, and no tree lies within 2.5 m of the feet or 1.5 m of the line. Fences, poles and hedges were not checked, and nobody has looked through these cameras.

| Pose | Feet or camera (east, height, south) | Yaw | Target |
|---|---|---:|---|
| LION-WALK | feet (−835.80, 14.469, 383.50) | −2.1923 | Island centre, 20.5 m |
| LION-WIDE | camera (−819.10, 55.873, 415.46) | 0 | Island centre |
| KAREN-WALK | feet (−183.50, 6.666, 1273.10) | −0.4636 | Island centre, 18.3 m |
| TOMPA-WALK | feet (−362.00, 11.085, −882.50) | −0.9004 | Bulb centre, 17.9 m |
| TOMPA-WIDE | camera (−348.00, 50.864, −873.60) | 0 | Bulb centre |
| BROWNING-WALK | feet (−902.40, 7.881, 639.10) | 0.5639 | Island centre, 32.8 m |
| KEATS-WALK | feet (−410.80, 2.830, 1023.00) | −0.0030 | Island centre, 13.4 m |
| HEMLOCK-WALK | feet (705.00, 11.488, −899.50) | 0.7365 | Island centre, 15.3 m |
| ACADEMY-WALK | feet (−1140.00, 7.735, 200.50) | 2.7574 | Bend at (−1149.5, 224) |
| ACADEMY-WIDE | camera (−1147.00, 48.075, 247.00) | 0 | Bend at (−1147, 227) |

If the finished ground moves the feet, set them on the new surface and keep the wide cameras fixed. "Before" images come from the release before the milestone.

### Checks

1. **Milestone 1, player view.** Use LION-WALK. The lawn, its pale curb, one small tree and stones stand in the middle, with road on both sides and driveways beyond. Compare with the photograph. Sample 16 points 1.2 m inside the outer curb, at radius 14.70 m, clockwise from north. 7 are asphalt (code 5) today and all 16 must be afterwards. Sample 16 at radius 7.90 − 1.20 = 6.70 m. Today 14 are grass or planting and afterwards 16 are. `ground.at − ground.raw` is 0.139 ± 0.010 m at the 16 inner points and 0 ± 0.005 m at the 16 outer ones. The curb top is 0.145 ± 0.010 m above the road beside it.

2. **Milestone 1, wide view.** Use LION-WIDE, then the same offset above every other bulb in the table. Fit a circle to the drawn curbs. Centres, island radii and outer radii match the table within 0.30 m, or 1.0 m at Algonquin and Iroquois. The road at The Lion's Gate is 8.00 m wide where it was 4.45 m. "Edge today" becomes 16 at every bulb with a radius. No curb line crosses the road. Every driveway meets the curb within 0.05 m, and every object in the "On the island" column is present. Anything else there has a source in the ledger. Curb lines 0 to 777 are the same as before.

3. **Milestone 1, the open bulb.** Use TOMPA-WALK and TOMPA-WIDE. The road opens into a paved circle with no island. The points at radius 12.40 − 1.20 = 11.20 m go from 4 to 16 asphalt. The trail beside it can still be walked. The Tompa roundabout, the Hagey lanes and the Sunview lane have the same points as before.

4. **Milestone 1, edge case.** Walk the player from (−807.20, 398.50) west across The Lion's Gate island to (−831.00, 398.50), which is 23.8 m and passes 3.6 m south of the tree. `ground.at − ground.raw` under the feet is 0.120 ± 0.010 m at 0.25 m inside the edge, reaches 0.212 ± 0.010 m where the path is nearest the centre, and falls again. The feet never sink, float or stop. Drive the sedan across with `bulbQA.drive` on a line 2.5 m south of the centre at 5 m/s. It crosses without a stuck wheel. Aim it at the tree at (−818.5, 394.9) and it stops. At Tennyson Place the lift is 0.040 ± 0.010 m at 0.25 m inside the edge and there is no curb. The four REV and Villages turning areas are asphalt.

5. **Milestone 1, failed build.** On a copy of the source records, make one outline cross itself, then remove one driveway, then delete one row. Each run of `apply.mjs` stops, names the row and leaves `public/assets` untouched. Repeat the good build twice and expect identical bytes. In the game, use `bulbQA.fail` on the record file and restart the feature. The game stays open, the roads and islands are there, and the services say `unavailable`.

6. **Milestone 2, player view.** Use ACADEMY-WALK. The road is visibly wider and curves smoothly to the left with one sidewalk on the inside. The point (−1148.60, 224.00) is concrete (3) today and asphalt (5) afterwards. The width is 8.5 ± 0.3 m on the straight.

7. **Milestone 2, wide view.** Use ACADEMY-WIDE. From (−1144.80, 230.90) towards (−1152.20, 235.90), today's asphalt runs from about 0.5 to 7.5 m. Afterwards it reaches 8.9 ± 0.3 m. The point 8.25 m along, (−1151.64, 235.52), becomes asphalt. The change of width has no corner, and both sides stay parallel within 0.3 m away from the 10 m blends.

8. **Milestone 2, loop.** Put a wide camera 80 m above and 40 m south of (−514, 1087). Half its view is 89.4 × tan(28°) = 47.6 m. Keats Walk's island is about 44 × 41 m within 1.0 m, wooded and with no lawn, and the road is 8.7 ± 0.3 m wide. `bulb(80407)` says `loop`.

9. **Milestone 2, dead ends.** Call `pocketAt` with these results, each length within 10 m.

   | Point | Mouth | Road | Bulbs | Out on foot |
   |---|---|---:|---:|---:|
   | (−819.1, 395.5), The Lion's Gate | (−545, 159) | 684 m | 2 | 2 |
   | (−446.5, 419.5), Tennyson Place | (−368, 549) | 195 m | 1 | 0 |
   | (120.1, 975.0), Westcourt Place | (239, 834) | 234 m | 1 | 0 |
   | (−514.0, 1063.0), Keats Walk | (−434, 1131) | 230 m | 1 | 0 |
   | (−1108.0, 161.0), Academy Crescent | null | – | – | – |

   Close one end of Academy Crescent with `navigation.change` and expect a pocket. Open it and expect null again. Close path row 151 and expect one exit at The Lion's Gate. Each change arrives through the new `network` event.

10. **Milestone 3, going round.** Use `bulbQA.drive` with a standard 1,480 kg sedan at 4 m/s, starting on the east side and heading north. At The Lion's Gate the steering is (1 + 0.0045 × 16) ÷ (11.90 × 0.2207) = 0.408 and one lap takes 2π × 11.90 ÷ 4 = 18.7 s. At Hemlock it is 0.679 and 11.2 s. Allow 5%, because other masses steer differently. The car stays within 0.5 m of the lane, touches nothing and never reverses. `turning` returns the ten answers in the table above within 0.02 m and refuses the bus at Tennyson and Hemlock.

11. **Milestone 3, play, player view.** Use LION-WALK and `bulbQA.play` with the stand-in hockey game. Two adults and a net are on the far side near (−809.4, 402.4). Drive the sedan in from (−867.4, 324.3) at 8 m/s. The caption "Car!" comes 6.0 s before arrival, 48 ± 2 m along the road from the first player. Everyone and the net are off the road within 4.0 s, when the car has gone 32 m and is still 16 m away. The game starts again 8.0 ± 0.1 s after the car has left. Repeat with the car first seen 3.0 s away and expect the net to stay in the road and the people to be clear in 1.8 s or less.

12. **Milestone 3, play, edge cases.** Rain, −11 °C, 09:00 on a school day and a due plow each give no game. For 10,000 seeds at 16:30 on a school day expect 1,500 ± 107 games, because 3 × √(10,000 × 0.15 × 0.85) = 107. Leave and return within the hour and expect the same answer. Register a play owner during the game and expect one hand-over, no doubled people and one net. Put a parked car in the play area and expect no game there.

13. **Milestone 3, snow, player and wide views.** Set `when` to `2027-01-12T13:00:00-05:00`. Use `bulbQA.snow` with 0.10 m ending 24 hours earlier, because no known seed gives that storm on that day. LION-WALK and LION-WIDE show bare road and one pile at (−822.25, 397.56), 3.06 m in radius and 2.14 m high, each within 0.05 m. The volume is 20.94 ± 0.05 m³. The nearest point of the pile is 4.60 − 3.06 = 1.54 m from the tree, because hypot(3.75, 2.66) = 4.60 m. With 0.25 m of snow there are two piles, which do not touch. KEATS-WALK shows one pile clear of the lamp and the cabinet.

14. **Milestone 3, snow, edge cases.** At HEMLOCK-WALK there is no pile on the island and 13.37 m³ goes to the outer edge or is recorded as hauled. No pile covers a driveway, walk or path. With 0.09 m of snow there is no pile. Start snow again after 6 hours and the clock starts again. After 50 degree-days the pile is 2.14 − 0.50 = 1.64 m high and holds 9.4 ± 0.1 m³. Reload and expect the same pile. Without `bulbQA.snow`, set `environment-state` to 0.20 m of `snowDepthM` and expect no pile, then give the rule a stand-in `weather-system` with 12 cm in one day and expect one. Stand on the site when the pile is due and nothing appears until the player is gone. The player and the sedan both stop at the pile.

15. **Milestone 4, the ledger.** Run the audit offline. Expect 356 + 467 = 823 bulb rows, each with one final state, a source and a date, and none `unclear`. Start from 757 islands and 59 open, and list every row that differs from my count. The 12 Kitchener rows that touch four road ends say `through` unless the review says otherwise. For a newer city edition, explain each added and removed ID. The crescents list has 110 and 260 streets, with every difference explained.

16. **Milestone 4, off-map bulbs, player and wide views.** Load each on the test strip with `bulbQA.strip`, and use a chase camera at the throat and the wide camera. The radii come from the rule in Coverage.

    | Row | Street | Loop radius | Road | Island | Outer |
    |---|---|---:|---:|---:|---:|
    | 70225 | Ingleside Place, Kitchener | 12.01 | 9 | 7.51 | 16.51 |
    | 70443 | Chartwell Court, Kitchener | 12.03 | 8 | 8.03 | 16.03 |
    | 600354 | Buerkle Court, Kitchener | 13.79 | 8 | 9.79 | 17.79 |
    | 600038 | Heatherwood Place, Kitchener | 32.97 | 9 | 28.47 | 37.47 |

    These are radii of circles with the same area. The drawn outline follows the city's real loop. Heatherwood is a loop, because π × 28.47² = 2,546 m² is more than 1,000. Use a camera 80 m up for it. Compare each with the photograph by eye for the island and its contents. Load 70307, Riverbend Drive, and expect open pavement.

17. **Milestone 4, edge cases.** Place a bulb across a page border on the strip. It appears once and has no gap when either page loads first. Hold one record page with `bulbQA.hold`, advance the item's clock 44.999 s with `bulbQA.advance` and expect it pending, then 0.001 s more and expect one `bulbsFailed`. Travel elsewhere still works, and a retry brings it back once. A late result changes nothing. Give a Kitchener row a width of 2 m and expect 8.0 m and `disputed`.

18. **Milestones 1, 2, 3 and 4, reduced detail.** At every pose delivered so far, freeze the scene and render full detail, then the automatic level, then the constrained level. Outlines are identical and no pixel differs by more than 2 of 255 in any colour channel. Then place fixed cameras at 21 even steps from LION-WALK's eye to LION-WIDE, in three cases, and compare them the same way. Repeat with the snow pile.

19. **Milestones 1, 2, 3 and 4, performance.** At every pose delivered so far, compare with the release before the milestone. Warm up with 5 frames, then time 20 around `walk.render()` and a one-pixel synchronous read, with a copy of `performance.now` saved before the harness replaces it. The 10th is the median and the 19th the 95th percentile. Repeat three times, swap the order on the second and use the middle difference. Allow at most 1 ms more in the median and 2 ms more in the 95th percentile. Both are chosen. Expect at most 4 more draw calls and the triangle limits in Art direction. For milestone 4, load 12 bulbs with 3 piles each on the strip within 300 m and hold the same limits. No baseline exists, so milestone 1 must record one.

20. **Milestones 1, 2, 3 and 4, old behaviour.** Run the `streets`, `traffic`, `free-roam`, `area`, `walkways`, `terrain`, `ring-curb`, `trail`, `city-survey`, `old-post-apron`, `pommel-corner`, `streets-trees`, `coleridge-landing`, `graham` and `racks` tests in `tests/`, the tests beside `ground-surfaces` and `navigation`, which `npm test` does not run, and the navigation coverage in `tools/things/navigation/`. All pass with no weaker limit. The street data still has 7,344 rows and 41 drives. A changed point needs the new reading beside it.

## Out of scope

- Straight local streets and their parking and signs belong to `local-residential-streets`, `on-street-parking` and `parking-signs`.
- Curb shapes belong to `curbs-and-gutters`, sidewalks to `sidewalks`, driveways to `residential-driveways`, and yards to `residential-lot-layout`.
- Circles that traffic passes through belong to `roundabouts`, and islands in ordinary roads to `medians-and-islands`.
- No-exit signs belong to `warning-signs`, humps and bump-outs to `traffic-calming`, and paths between back fences to `neighbourhood-walkways`.
- Children, games, chalk, bikes and voices belong to `children-and-toddlers`, `childrens-play` and `sport-ball-hockey`, and hoops and nets to `driveway-hoops-and-street-hockey-nets`.
- Plows, clearing times and the final look of banks and piles belong to `snow-clearing`, `snow-clearing-fleet` and `plowed-banks-and-windrows`, and slipping to `ice-and-snow-footing`.
- Police tactics belong to `police-response` and `wanted-level`, bins to `garbage-collection` and bus routes to `school-buses`.
- By-law fines and campus car parks keep their own owners.
