# Curb ramps and tactile plates

## Summary

Every place where a walk meets a street gets the ground it has in real life: a sloped ramp with flares, a level place to wait and a rusty cast iron plate with raised domes, or an older plain ramp with no plate, or a raised curb with no ramp at all. The mix comes from records of both cities, so a new corner on a rebuilt street looks different from one poured in 1995. The player feels the walk dip under their feet, sees the brown plates mark each crossing and hears iron instead of concrete for a step or two. People in wheelchairs, people with strollers and people moving loaded carts choose routes that have ramps, so one missing ramp visibly sends them another way. This item owns the ramp behind the curb, the plates and the facts that step-free routes need. The curb face, the walk, the painted crossing and the wheelchairs themselves stay with their own items.

## References

I read each source on 24 December 2026. I timed no footage, because this item is based on a place.

- [Region of Waterloo specifications, January 2026](https://www.regionofwaterloo.ca/media/iuvpxzq2/contract_supplemental_general_conditions_and_standard_specifications_2026.pdf). Page 62 (RWSS 13) requires uncoated cast iron plates with a natural rust finish, 150 to 200 mm behind the back of the curb, at least two plates of 610 by 610 mm per ramp, and radial plates on curved curbs. Pages 170 to 175 (drawings 224 to 227 and 230) show the corner layouts, slopes and plate counts. Take the shapes, limits and rust finish.
- [City of Waterloo standard drawings, May 2023](https://www.waterloo.ca/media/qgfjradf/standard-drawings.pdf). [CW-221](https://www.waterloo.ca/media/tv1bgscq/221-aoda-sidewalk-and-curb-ramp-details.pdf) gives ramp slopes, [CW-222](https://www.waterloo.ca/media/bjwpts0v/222-tactile-walking-surface-indicator-depressed-curb-details.pdf) the dome sizes, CW-223 to CW-226 the corner, midblock, roundabout and turn island layouts and [CW-241](https://www.waterloo.ca/media/vtxdr5bj/241-pedestrian-refuge-island.pdf) the refuge island. CW-223 says plates arrive with road and sidewalk construction or resurfacing. Take that rule as the reason older corners have none.
- [City of Kitchener specifications, January 2026](https://www.kitchener.ca/media/d4dhlt5d/dsd_eng_general_conditions-and-standard-specifications_january-2026.pdf). Page 62 adopts the Region's plates and bans grooved direction lines at Kitchener's own intersections. Take the shared plate and leave out grooved strips.
- [York Region drawing E-6.07, November 2015](https://www.york.ca/media/94941/download). It dimensions a cast iron plate with 11 by 11 domes at 56 mm, a fine rough texture between domes, small vent holes and edge slots. Take the dome grid. The Region of Waterloo's own supplier drawing is not public, so this neighbour's plate stands in for it.
- [Toronto's tactile plate pilot report](https://www.toronto.ca/wp-content/uploads/2017/12/94fa-TWSIs-Sidewalk-Pilot-Report-Final.pdf), published 2017. It describes rust staining the concrete during the first year and then fading to a dark patina. Take the ageing.
- [Cast iron plate data sheet](https://www.buildsite.com/pdf/adasolutions/Cast-Iron-ADA-Plates-Product-Data-2988719.pdf), undated. It lists friction of 0.93 dry and 0.91 wet. Take both values.
- [Kitchener Active Transportation layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Active_Transportation/FeatureServer/0), edited 9 December 2026. It has 28,756 rows, and 6,889 of them carry `CURBCUT = Y` with real outlines, lengths, widths, slopes and pour years. This is the best ramp record in either city. Contains information licensed under the Open Government Licence – The Corporation of the City of Kitchener.
- [Kitchener Road Intersections layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Road_Intersections/FeatureServer/0), edited 8 December 2026. Its 3,463 rows count 6,434 ramps. Take it as a cross-check.
- [Waterloo winter sidewalk layer](https://gis.waterloo.ca/maps/rest/services/Public/Public_WinterSidewalkClearing/MapServer/0). It has 7,972 rows with install dates and no ramp field. Take the dates.
- [OpenStreetMap, Waterloo](https://www.openstreetmap.org/relation/2062154), read through Overpass with data to 24 December 2026, 08:14 UTC. Take `kerb` and `tactile_paving` at crossing ends. © OpenStreetMap contributors, ODbL.
- [Waterloo transportation report card, 2025](https://www.waterloo.ca/media/jrwkigv4/transportation_2025assetmgmt_reportcard_85x11_aoda-compliant.pdf). It gives only street and walk totals and no ramp count.

The wishlist says OpenStreetMap records tactile paving at about 1,200 Waterloo crossings. That is the number of crossings with any recorded answer. The query returned 402 yes, 786 no and 18 incorrect, which sum to 1,206. Only about a third have plates.

## Player experience

I walk east along University Avenue toward Westmount Road. Twenty metres out, three dark brown rectangles stand out at the edge of the pale walk, and I know where the crossing is before I can see the paint. The walk starts to tip under me about two metres from the street. The grass on each side rises to the full curb while the concrete I am on sinks to meet the road. At the bottom I step onto iron. The domes show as neat rows of small bumps with bright rubbed tops, there is a rust shadow on the concrete below them, and two footsteps ring slightly harder than the rest. The walk behind me is level where people wait.

I cross the turn lane to the small island. It has the same plates facing all three ways. When I go on to the far side of Westmount, the ramps there are plain grey concrete with a groomed finish and no iron. That side has not been rebuilt, and I can tell.

Later I follow a person in a wheelchair out of the parking lot off Father David Bauer Drive. I step off the curb and cross the lane in ten seconds. They turn away, because the walk ends at a full curb. They go around by the marked crossings and reach the same spot about three minutes later. Nothing on screen explains it. The curb does.

The good version changes the ground itself. The feet, wheels, puddles and snow all agree with the slope that I see. The bad version paints a yellow square on a flat walk, puts a plate on every corner in the city, lets the curb run straight through the ramp, floats a dome texture above the concrete, or has a wheelchair roll up a 150 mm face.

I press nothing new. There is no prompt, marker or slowdown, and running over a plate never trips me.

## Behaviour and numbers

### One record per mouth

A **mouth** is one place where one walking route meets one curb. A crossing with a refuge island has four mouths. Give each mouth a stable ID made of the city and its source: `osm:<node>` where a mapped crossing end or kerb node exists, otherwise `kit:<ACTIVETRANSPORTID>`. Keep every other matching source ID as an alias. An ID never contains a coordinate, tile or array position.

Each record holds the mouth position on the curb line, the direction of travel, the clear width, the layout, the slope, the plates, the pour year, the evidence for each of those facts and a status of `observed`, `inferred` or `unresolved`. The kerb state and the plate state are separate facts with separate evidence.

Snap a source point to the final curb line by following its own walking route, up to 3.00 m each way. If no curb crosses the route in that range, use the first change from walk or lawn to asphalt on that route up to 8.00 m. Both limits are chosen: the ends of Westmount rows 1319, 1320, 2744 and 2745 lie within 1.13 m of today's curb lines and the trail end at (−803.40,617.86) lies 1.63 m away. The lane end at (459.79,685.79) has no curb line within 3 m, and asphalt starts 6.0 to 6.5 m along row 2804. Past 8.00 m the mouth is unresolved. It keeps its routing facts and draws nothing.

### Deciding whether there is a ramp

Read the evidence in this order and stop at the first answer.

1. A site correction with a dated photo or survey.
2. The kerb value on the OpenStreetMap node at that end.
3. A Kitchener `CURBCUT = Y` piece within 0.50 m of the crossing end.
4. Inference: the curb is lowered, marked `inferred`.

`lowered` gives a ramp. `yes` says only that there is some curb. Treat it as lowered and note that in the evidence. `flush` and `no` give a level join with no lip. `raised` gives a full curb with no ramp. Kitchener's `N`, a blank field and an intersection count of zero never prove that a ramp is missing. I checked: 663 Kitchener crossing ends meet a plain walk row and also have a mapped kerb node within 3 m. All 663 nodes are lowered or flush and none is raised.

Inferring a ramp is right nearly every time. Of the 1,857 Waterloo crossing ends with a known kerb, 11 are raised, which is 0.6%. Of 3,489 in Kitchener, 10 are raised, which is 0.3%. So a missing ramp appears only where someone recorded one: 16 nodes in Waterloo and 27 in Kitchener.

### Deciding whether there are plates

A plate value on the end node beats one on the middle of the crossing. `incorrect` on a crossing means that one end differs, so use the end nodes and fall back to the rates below for an end with no value. A crossing with `yes` gives plates at both ends and one with `no` gives none. The crossing's value may sit on its line or on its `highway=crossing` node, so read both.

When nothing is recorded, use the measured share of plates among mouths of the same city and pour date.

| Latest pour or upgrade | Kitchener share with plates | Waterloo share with plates |
| --- | --- | --- |
| 2015 or later | 622 of 688, 0.90 | 308 of 356, 0.87 |
| 2010 to 2014 | 4 of 50, 0.08 | 32 of 70, 0.46 |
| Before 2010 | 253 of 523, 0.48 | 270 of 1,088, 0.25 |
| No date | 343 of 1,123, 0.31 | 183 of 302, 0.61 |

The Kitchener rows match a kerb node to a ramp piece within 3 m and the Waterloo rows match one to the nearest walk within 4 m. A plate at an old date usually means that the record was never updated after a rebuild. Treat the year 1850 in Waterloo's layer as no date. It is a placeholder on 373 rows.

Draw one number for each intersection and date group, so a rebuilt corner agrees with itself. The key is `plate/<city>/<intersection ID>/<date group>`. Hash it with 32-bit FNV-1a, starting at 2166136261 with prime 16777619, and then the MurmurHash3 32-bit finaliser. Divide by 2³². The mouth has plates when the result is below the share. For the test keys `plate/test/0` to `plate/test/3` the values are 0.889537, 0.014214, 0.516131 and 0.496990. The world seed is not an input, because the plates in a city do not change between saves. Mark the outcome `inferred`.

### Fitting the ramp

The curb owner supplies the dropped curb and the height of its back edge. The ramp starts there. In today's game the curb is only a ridge 145 mm high. The walk behind it and the road in front share one ground height, so there is nothing to slope down from. The raised walk below comes from the finished curb and sidewalk builds. The queue holds this item's first milestone until both, and crosswalks, are done. Measure everything in millimetres above the flow line, which is the bottom of the gutter.

- In Kitchener a lowered curb's back is 25 high and the full curb is 150. In Waterloo they are 20 and 150. Both come from the curb spec.
- The untouched walk sits 150 plus 2% of its distance behind the curb.
- `L` is the distance from the back of the curb to the front of the level waiting area, in metres.
- `R` is the rise from the back of the lowered curb to the walk at `L`.
- `g` is the steepest running slope allowed.

If the ramp is long enough, its slope is `R / L`. If not, the walk itself sinks by `D = max(0, R − 1000 g L)` and returns to its normal height along the walk over `D / 50` metres on each side, which is a 5% slope. One formula covers every layout, from a wide boulevard to a walk right behind the curb.

| Kitchener case, g = 1/12 | R in mm | Ramp slope | Walk sinks by D | Length of each side slope |
| --- | --- | --- | --- | --- |
| L = 0, walk at the curb | 125 | none | 125 mm | 2.50 m |
| L = 0.75 m | 140 | 8.33% | 77.5 mm | 1.55 m |
| L = 1.50 m | 155 | 8.33% | 30 mm | 0.60 m |
| L = 1.97 m or more | 164.5 | 8.33% | 0 | 0 |
| L = 3.00 m | 185 | 6.17% | 0 | 0 |

The first row reproduces the 2.50 m side slopes that the drawings show at a curb-face walk. The break point is 125 / (83.33 − 20) = 1.974 m.

Use these limits.

- For a mouth poured in 2015 or later, `g` is 1/12 (8.33%), the maximum in drawings 224 to 230.
- For an older or undated ramp `g` is 1/10, the city limit in CW-221 for a rise of 75 to 200 mm.
- Where a Kitchener ramp piece has an average slope from 1% to 12.5%, use its value as `g` and its length as `L`. There are 5,716 such rows. Ignore 927 zeros, 212 blanks and 34 values above 12.5%, which reach 131% and cannot be ramps.
- Cross slope is at most 2%. The waiting area is 1.50 by 1.50 m or the walk's width if narrower, at 2% or less.
- Clear width is the wider of the walk and the crossing that meet there, and at least 1.60 m for a mouth with plates. If a wall, pole or lot line blocks that, keep the real width and record the reason. An older ramp without plates may be 1.50 m, the most common Kitchener ramp width with 5,348 of 6,889 rows.
- Concrete side flares fall at 10%, so a 125 mm rise needs a 1.25 m flare. Use flares only where people can walk across them. Beside grass the ramp edge is straight, the curb returns to full height in 0.30 m and the turf grades down to meet it.

If the two limits conflict, for example at a steep hill street, keep the ramp at `g`, let the waiting area follow the street up to 5%, and report the mouth. Never create a step to close the gap. The largest joint in a finished ramp is 1 mm, the ground owner's weld limit.

### Layouts

Choose the first that fits. The names appear in the record.

1. **Refuge or splitter.** The island is cut through level with the road, at least 1.50 m clear, with a plate row at each edge. A cut shorter than 1.82 m has no room for two rows and 0.60 m of plain concrete between them (0.61 × 2 + 0.60 = 1.82), so it gets one continuous plate field.
2. **Turn island.** One mouth and plate row faces each crossing and all share a level middle.
3. **Common ramp.** When two openings at a corner lie closer than 2.20 m, the curb owner keeps the curb down between them and the plates follow the curve.
4. **Separate ramps.** The two openings are 2.20 m or more apart, with a full or partial curb between them and flares where the corner is paved.
5. **Midblock with boulevard.** One ramp crosses the grass strip.
6. **Curb-face walk.** The walk itself sinks.
7. **Flush join.** The walk and road meet level, as on a raised crossing or a plaza. Plates are still allowed.
8. **No ramp.** The curb, walk and grass continue unbroken.

### Plates

One plate is 610 by 610 mm with 11 by 11 domes, 121 in all. Domes are 56 mm apart and the first row is 25 mm from the edge, since 2 × 25 + 10 × 56 = 610. Each dome is 12 mm across the top, 22 mm across the base and 5 mm high, inside the ranges in CW-222. The flat face is flush with the concrete.

Set the plates 150 mm behind the back of the curb. Below 1.22 m two plates cannot fit, so leave them out and report the mouth. Test that first, because the formula alone would still answer 2. Otherwise the number of plates for a clear width `W` in metres is `max(2, floor((W − 0.30) / 0.61))`. From 1.52 m up this leaves at least 0.15 m of concrete on each side.

| W | Plates | Concrete on each side |
| --- | --- | --- |
| 1.50 m, blocked from widening | 2 | 0.14 m, reported |
| 1.60 m | 2 | 0.19 m |
| 2.12 m | 2 | 0.45 m |
| 2.13 m | 3 | 0.15 m |
| 2.25 m | 3 | 0.21 m |
| 3.00 m | 4 | 0.28 m |

This matches the Region's own table of 2, 3 and 4 plates for walks of 1.5, 1.8 to 2.1 and 3 m, after a narrow walk widens to its ramp.

On a curved corner use the arc of the plates' street edge in place of `W`. A curb of 9.00 m radius turning a right angle puts that edge at 8.85 m, giving an arc of 13.90 m and floor(13.60 / 0.61) = 22 plates. The far edge of each is 0.61 × 8.24 / 8.85 = 0.568 m wide. Leave out any dome whose base crosses the slanted edge: four rows on two sides, so 121 − 8 = 113 remain.

If two rows on a small island would overlap, slide each along its own mouth by up to the spare concrete beyond 0.15 m. If they still overlap, drop the single overlapping plate from the shorter crossing.

Plates are bare iron that has rusted brown. Yellow plates exist only where a record says so. The three at the parking lot beside Tatham Centre are already in the game and stay yellow. ION platform strips belong to the stations.

### Walking, rolling and blindness

A walker's feet land on the flat face of the iron. The 5 mm domes are inside the 5 mm foot planting tolerance of the character animation spec, so they need no separate collision. `rampHit` reports the surface `tactile-iron`. The material library's own `surfaceAt` cannot, because it answers with the base family, `metals`, and holds no friction. Set friction 0.93 dry and 0.91 wet as pair values in the physics service, since its normal rule multiplies the two materials. Where the weather layer reports ice or snow, use its value instead.

The game has no metal footstep today. Its ground sounds are asphalt, grass and paving, and its samples are hard and soft. Milestone 4 adds a `tactile-iron` answer and a slightly brighter version of the hard step.

Wheels feel the ramp as real ground. A free cart on an 8.33% ramp accelerates at 9.81 × (0.0830 − 0.02 × 0.9965) = 0.619 m/s² with a chosen rolling resistance of 0.02, which is typical of small hard wheels. The physics service has no cart and no rolling resistance today, so milestone 4 delivers a test cart that applies it. After 1.50 m it moves at √(2 × 0.619 × 1.50) = 1.36 m/s. The physics owner applies the equal push to the ground, which does not move. A small wheel that meets a raised 150 mm curb stops against it. A walking body does not: the route check accepts floor steps up to 0.32 m, so only the route facts below keep a wheelchair off a curb.

Report the dome rhythm so that wheels can rattle: the rate is speed divided by 0.056 m. It is 0 Hz at rest, 17.9 Hz at 1.00 m/s and 21.4 Hz at 1.20 m/s. Above 40 Hz, reached at 2.24 m/s, report a steady rumble instead, a chosen limit past which separate knocks merge.

A person using a white cane stops with the toes at the inland edge of the plates. This item supplies that waiting line, 0.15 + 0.61 = 0.76 m behind the back of the curb. The crossing owner decides when they go.

### Choosing a route with ramps

Today the packed routes contain no curb pieces and no grade on any street or walk. A step-free request with no slope limit therefore crosses every curb, and one with a slope limit finds nothing. This item supplies the missing facts when the map is packed.

- At a mouth with no ramp, split the crossing at the curb and mark the middle 0.50 m as kind `curb`. The step-free search already refuses that kind and ordinary walkers still use it. Every new piece keeps the crossing's gate, signal and row. The length is chosen: it covers the 0.30 m gutter and 0.20 m curb.
- At every other mouth, write the ramp's running slope into `grade` and its clear width into `width`.
- For the other outdoor walking pieces, write the steepest slope over any 2 m of the route. Take it from the sidewalk owner's section, and sample the ground every 1 m on rows that owner does not cover.

Export these profiles for the owners of the people and devices. Widths, speeds and limits are chosen.

| Profile | Step-free | Clear width | Steepest slope | Pace | May lift over a curb |
| --- | --- | --- | --- | --- | --- |
| Wheelchair or scooter | always | 0.90 m | 12.5% | 1.00 m/s | never |
| Stroller | preferred | 0.70 m | 12.5% | 1.20 m/s | 4 s each |
| Empty hand truck | preferred | 0.70 m | 12.5% | 1.20 m/s | 3 s each |
| Loaded cart or pallet | always | 0.90 m | 8.4% | 0.90 m/s | never |

The 12.5% limit is CW-221's steepest short ramp. The 8.4% limit lets a loaded cart use any new ramp and refuses the steepest old ones.

For a stroller or empty hand truck, find both routes. Their ordinary route may lift over a curb but may not use steps, which today's ordinary search allows, so add a list of refused kinds to the profile. Take the step-free one if it costs at most 120 s more than the other, including 4 or 3 s for each lift. Choose 120 s because it is about one long signal cycle, a wait people accept without thinking. Compare whole milliseconds, because the exact case comes out as 120.00000000000001 in floating point. At exactly 120 s take the ramps. A person who can never lift takes the step-free route however long it is, up to 1,200 s extra. Past that, treat the place as unreachable today and let the resident pick another. That limit is chosen at 20 minutes, a trip most people would replan.

Two real places in the current map show the result. I ran the repository's own `partition` and `search` in Node over the whole street map with a curb piece added at the recorded node. The game itself has not run them.

- **Lane off Father David Bauer Drive, node 8195956602.** The ordinary route is 13.84 m. The step-free route is 178.65 m. A wheelchair takes 178.7 s. A stroller compares 178.65 / 1.20 = 148.9 s with 13.84 / 1.20 + 4 = 15.5 s. The difference is 133.3 s, so the parent lifts it.
- **Marked trail crossing, node 6841919902.** The ordinary route is 12.21 m. The step-free route is 2,111.81 m, or 2,099.6 s longer at 1.00 m/s, which is over 1,200 s. The far side counts as unreachable for a wheelchair.

The trail answer needs one change to navigation. When both ends of a trip are on loaded ground, `quote` searches only the loaded tiles, and from the trail that search finds nothing. Add an optional `wide` flag to the request. `stepFree` sets it and asks again when the loaded search finds no route between two outdoor points. The paged search then found 2,111.81 m in Node. It returned only the first 1,003.7 m of pieces with `more: true`, so always use the route's own `metres` and `seconds` and never add up its pieces. It read 44 different tiles and took 0.35 s in Node. The time in the game is not measured.

### Age and weather

Rust stains the concrete just below new iron and then fades to a dark patina. The stain strength for age `a` in years is `0.40 a` up to one year and `0.12 + 0.28 e^(−(a − 1) / 2)` after that. It is 0 at 0, 0.40 at 1 from both forms, 0.29 at 2 and 0.12 at 10. The curve is chosen to follow the Toronto report. An undated plate uses 6 years, giving 0.14. The stain reaches 0.15 m downhill, the width of the concrete strip before the curb.

Dome tops wear bright along the middle of the crossing. Use wear 0.2 at a side street, 0.5 at a signal and 0.8 beside a transit stop, all chosen. Rain darkens the iron through the shared weather layer. A ramp's lowest point sits 20 or 25 mm above the flow line, so gutter water deeper than that reaches the plates and the puddle owner draws it. Snow covers the domes at 5 mm depth because that is their height, and the snow owner reports it.

## States and edge cases

A mouth is `unresolved`, `planned`, `active`, `closed`, `broken` or `retired`. A mouth with no ramp is still `active`. Its state describes the record and not the quality of the access.

- **Start.** Records load with their ground tile. A tile appears only when every provider has staged it, and one that throws or waits holds the whole tile and can stop the game's update. So this item's provider never waits and never throws. It reads the records and lets the tile appear with the curb and walk owners' ground. The ramp, curb opening and plates then follow in one ground transaction, all together or not at all.
- **A failure at startup.** One feature that throws in `setup` stops every feature and the map. Catch a missing or damaged ramp file, report it and carry on with no ramps.
- **Interruption.** Leaving the tile, cancelling, a refused curb edit or a stop during setup drops the staged parts. A late result for an old revision is discarded. The last complete version stays in place.
- **Timeout.** Give the ramp transaction 45 s of play time, a chosen limit. Count it by adding `frame.dt` in this item's `update`, which does not run while the page is hidden or frozen. The 45 s limit in world streaming is a different one: it covers downloads and runs on the real clock. After the limit cancel the transaction, keep the last complete ground, report `rampFailed` once and retry when the tile is next loaded.
- **Someone on the ramp during a change.** Wait until nobody and no vehicle stands within 0.50 m of the changed area. If that never happens, the change waits for the tile to unload. People never sink or pop.
- **Construction.** Another owner may close a mouth with a reason, for everybody or for step-free travel only. Routes avoid it, and the ramp stays visible under the fence. A closure for everybody uses navigation's `closed`. A step-free closure changes the piece's kind to `curb`, because `closed` would stop ordinary walkers too. Closing one end closes the crossing for step-free profiles only when that end was the only way on.
- **Broken plate.** The repair owner can remove one plate by its index. The bare recess is 25 mm deep, chosen to clear a 19 mm ribbed plate and its bedding. It stays walkable, reports `closed` to wheelchairs if the clear width beside it is under 0.90 m, and records the loss once.
- **Snowbank or parked car across the mouth.** The owner of the obstacle reports a narrower clear width or a closure. This item only passes it on. Navigation refuses two owners changing the same piece, so this item alone sends the changes for its mouths. It joins the reports of all owners first and the narrowest wins.
- **Mapped facts disagree.** The end node wins over the crossing. If two nodes lie within 1.00 m on the same route and disagree, use the newer edit and list both.
- **Curb and record disagree.** If the record says lowered and the drawn curb is raised, ask the curb owner for the opening. Until it is granted, routing treats the mouth as raised, since that is what a wheel would meet. This is common: today a raised curb line runs through both ends of rows 1319, 1320, 2744 and 2745.
- **Two crossings share a mouth.** Store one mouth with two directions of travel. Its plates cover both.
- **Mid-route change.** If a ramp closes while a wheelchair user is on the way, navigation replans from the next clear point. If they are already on the crossing they finish it. Reopening does not call anyone back, because navigation replans only the routes that contain a changed piece. The next trip uses the ramp again.
- **No ramp at the arrival side.** The planner checks both ends before anyone starts, so a wheelchair never enters the road and gets stuck.
- **Player in any state.** Running, carrying, crouching and falling work as on other ground. A knocked-down body rests on the ramp and slides by its friction.
- **Tile reload.** Navigation accepts changes only for loaded pieces. Send the current closures again each time a tile becomes ready.
- **Quick map mode.** With no detailed records, draw the plain lowered curb and no plates. Never show a guess as a record.
- **Outside the map.** Keep the record in the offline ledger without a height.
- **Saves.** Nothing here is saved except broken or removed plates, held as sparse changes by mouth ID and plate index. Use the feature host's `save()`, `version` and `accepts`, and read `ctx.saved` in `setup`. An unknown ID in an old save is kept and ignored.

## Interfaces

Keep the runtime and its `thing.ts` in `src/things/curb-ramps-and-tactile/`, the packer, checks and Blender source in `tools/things/curb-ramps-and-tactile/` and the exports in `public/assets/things/curb-ramps-and-tactile/`. In `requires` list `curbs-and-gutters`, `sidewalks`, `crosswalks`, `ground-surfaces`, `material-library`, `navigation`, `world-streaming`, `physics-and-ragdoll` and `surface-weather-layer`. The first three do not exist in the source today, but the queue finishes them before milestone 1 starts. The [feature host](../../src/things/feature-modules/index.ts) has no optional dependency: naming a missing feature stops the whole game at startup, and `ctx.get` throws for anything not listed. So there is no runtime fallback for them. If one is missing or its calls differ, change the call to match its code before starting. Use `setup(ctx)`, `ctx.signal` and `ctx.onCleanup`.

### What this item uses

- [Curbs and gutters](curbs-and-gutters.md): `curbRuns(bounds, level, revision)` and `curbSection(run, s, revision)` give the opening, its transitions, the back edge and the flow line. Ask for a missing opening or a raised run with `stageCurbEdit(base, parts)`. Wait on `curbReady` and follow `curbChanged`. That owner alone draws the dropped curb.
- [Sidewalks](sidewalks.md): `sidewalkRuns`, `sidewalkSection(run, s, revision)`, `sidewalkReady` and `sidewalkChanged` give the walk's edges, height, slope and joints. Send the ramp, waiting area and plate outline as cuts through `stageSidewalkEdit(base, parts)`.
- [Crosswalks](crosswalks.md): `crosswalksIn`, `crosswalkAt`, `crosswalkReady` and `crosswalkChanged` give both ends, width, direction and waiting areas. Return the plate outline as an area with no paint.
- [Ground surfaces](ground-surfaces.md): the three owners above publish through one `stageGround(revision, parts)` batch. Supply the ramp, flare, waiting area and plate faces as inserts. Today's [refresh code](../../src/things/ground-surfaces/refresh.ts) accepts only a blend value on known curb runs, and throws `Unknown run` for anything else. The curb and walk builds must extend it to take shapes, so use their extension and do not add a second path. If the ground changed since staging, its commit throws `Retired transaction`: discard the parts and stage again. It has no failure event today, so treat a throw as the failure. The iron needs its own ground code, the next free number. Add that code to the ground shader, `floorType` in [sound.ts](../../src/sound.ts), the family list in the weather layer's `service.ts` and the class map in the physics `world.ts`. A missing entry silently turns iron into paving or hard ground.
- [Material library](material-library.md): `describe`, `bind` and `surfaceAt(hit)`. Register `tactile-iron` with `registerFinish` as a variant of the existing `metals` family and give every value under Art direction. Never register `cast-iron`. It belongs to [manhole covers](manhole-covers.md), and registering one finish twice throws at startup and stops the game.
- [Navigation](navigation.md): give `partition` in [pack.mjs](../../tools/things/navigation/pack.mjs) an optional fourth argument, the list of mouth cuts. Its IDs end in a running number, so an extra cut made earlier would rename every later piece of that segment. Name the pieces as today, then split the affected one and add a suffix. [index.ts](../../src/things/navigation/index.ts) lets `change(owner, revision, patch)` alter only `closed` and `limit`, and `limit` is a speed. Extend it to `kind`, `width` and `grade`, which the step-free search already reads. The page shortcuts are used only to skip areas with no way out, so they stay valid for step-free requests.
- [Capture harness](capture-harness.md): `registerCapture` for the checks.

### What this item gives

- `curbRamps(bounds, level, revision)` returns read-only records in ID order.
- `rampAt(id, revision)` returns one record: position, travel directions, layout, clear width, running and cross slope, waiting area, waiting line, plate outlines, plate count, finish, pour year, stain, status and evidence. It returns null for an unknown ID or an old revision.
- `rampHit(x, z, level)` returns the mouth and part (`ramp`, `flare`, `landing` or `plate`), the plate index and the dome spacing, or null. Where parts overlap, `plate` wins, then `ramp`.
- `rampReady(ids, revision)`, `rampChanged` and `rampFailed` follow the siblings' rules: one event per committed revision, current state replayed to a new listener, and an unsubscribe function that is safe to call twice.
- `stageRampEdit(base, parts, signal)` returns commit and cancel. It accepts dated evidence or a broken plate. It refuses to add a missing ramp without evidence.
- `stepFree(request, profile)` runs the comparison above and returns the chosen route, the rejected route, the difference in seconds, the lifts and the mouths that forced the detour, which are the `curb` pieces on the ordinary route. If navigation is absent it returns `unavailable`, never a straight line.
- `profiles` exports the four rows of the profile table.

`mobility-aids` is the one wishlist item that depends on this one. It takes `profiles.wheelchair`, `stepFree`, `rampHit` for rattling and the waiting line for white canes. `mobility-devices`, `strollers-and-baby-carriers`, `parents-and-young-children`, `push-wheeled-things` and `moving-boxes-dollies-and-pallets` can use the same calls. `accessible-ramps`, `ion-stop-platforms` and `bus-stop-pads-and-bays` keep their own ramps and tactile edges and may bind the same finish. `pedestrian-signals-and-push-buttons` reads the waiting area to place its posts. None of these is needed for this item to work.

### Existing code to move

1. [tatham-lot.ts](../../src/tatham-lot.ts) paints three plates with `plates` and surface class 45. Keep the exported array, sizes and yellow colour `0xf2c873`. They are drawn 20 mm above the ground today. Draw them through this item and remove only that paint call. Keep the two access marks and the lot lines beside it. Keep `tests/tatham-lot.test.mjs` passing unchanged.
2. The class 45 branch in [graphics.ts](../../src/graphics.ts) draws studs with a 62 mm spacing. Keep it for every other user and add plate-local spacing for the new finish.
3. `curbGaps` in `tools/streets.mjs` opens the curb 1.90 m each side of a crossing, or 3.80 m in all, but only on the rebuilt corridor roads. Other mapped crossings have no gap. Replace a gap only at a mouth that has been taken over. Its width then becomes `W`.
4. [map.mjs](../../tools/map.mjs) keeps `footway=crossing` and drops kerb and tactile tags. Keep both as extra fields. Add the ramp records to the tile pages in the same build step that adds the routes, in `tools/build.mjs`. Do not change row order, because routes and tests use row numbers.
5. Walkers, dogs, traffic and paths that read the old rows keep working. Rerun `ring-curb`, `walkways`, `needles-crossings`, `lester-north-crossing`, `ion-crossing` and `dog-walk` tests, and the navigation tests.

## Coverage

The Overpass query asked for `kerb`, `kerb:height`, `tactile_paving`, `highway=crossing`, `footway=crossing` and `cycleway=crossing` in both city boundaries.

| Fact | Waterloo | Kitchener |
| --- | --- | --- |
| Crossing nodes | 5,215 | 7,453 |
| Crossing tactile yes, no, incorrect | 402, 786, 18 | 744, 1,590, 31 |
| Kerb lowered, flush, raised, no, yes | 1,791, 135, 16, 16, 3 | 3,354, 229, 27, 31, 10 |
| Kerb records with a type | 1,961 | 3,651 |
| Mouths from crossing ends and kerb nodes | 6,381 | 11,871 |
| Kitchener ramp pieces | none published | 6,889 |

Eight mouths sit on both city edges, so the union is 6,381 + 11,871 − 8 = 18,244 mouths. Of these 1,961 + 3,651 = 5,612 have a recorded kerb and 12,632 start as inferred. Kitchener pieces will move many of those to observed: 6,455 of 9,628 Kitchener crossing ends touch one.

Compile all 18,244 offline and give each exactly one kerb answer, one plate answer and one layout, with its evidence. Draw every mouth inside the current map. The map has 447 crossing rows. There are 311 kerb nodes inside it: 274 lowered, 30 flush, 3 raised, 1 marked `no` and 3 marked `yes`. When the map grows, read the same ledger.

Check the ledger against Kitchener's count at every one of the 3,463 intersections. Counting ramp pieces within 25 m gave the city's exact number at 2,982 of them, or 86.1%. List all 481 others with both numbers. Do not add or delete ramps to match. The city's total is 6,434 and its pieces total 6,889 because some serve trails and midblock crossings.

Each part of the request is covered as follows.

- **A ramp at every lowered curb and crossing in both cities:** the ledger, layouts and inference rule.
- **Real slope and flared sides:** the ramp formula, the 5,716 municipal slopes and the 10% flares.
- **Tactile plate:** the plate rules, recorded answers and measured shares.
- **Older crossings with none:** plain ramps without plates from the records and shares, plus 43 recorded raised curbs.
- **Routes that prefer ramps:** the curb pieces, grades, profiles and comparison.

On a later refresh pin the dates and counts, keep retired IDs and list each change. If a source is down, keep the last good copy and say how old it is.

## Art direction

From across the street a mouth reads as a row of dark brown squares at the end of a pale strip that dips between two shoulders. That silhouette matters more than any dome. Up close the iron is matte and gritty with a grid of low bumps, thin dark seams between plates and a softer brown stain on the concrete toward the road.

| Part | Colour | Roughness | Metalness |
| --- | --- | --- | --- |
| Rusted face | `#6b4630`, shared with manhole covers | 0.88 | 0 |
| New rust, first year | `#8a4f2c` | 0.92 | 0 |
| Worn dome tops | `#8d8a85`, shared with manhole covers | 0.38 | 1 |
| Seams and vent holes | `#2b211b` | 0.95 | 0 |
| Ramp and flare concrete | the library's concrete `#b1ada4` | 0.80 | 0 |
| Stain on concrete | `#7a5a43` at the stain strength | unchanged | 0 |
| Yellow plate at Tatham | `#f2c873`, already in the game | 0.70 | 0 |

The rust and roughness values without a named source are chosen to sit between fresh orange and the dark patina that the Toronto report describes. Ramps have a broom finish across the direction of travel. A joint 4 mm wide runs around the ramp, flares and waiting area. Do not add grooved direction strips, letters, a painted border or yellow outside the listed places. The grey stamped concrete between corner ramps on new regional corners belongs to the sidewalk owner's paving, in random fieldstone.

Model one square plate and one dome in Blender from a reproducible script. Build radial plates from the same script with the taper as input. Keep the ramp in the shared ground mesh.

**Detail.** The flat plate face is always part of the ground, so it never pops. A shader draws the domes at every distance. Real dome geometry appears only near the camera. Its height grows from zero at 8 m to full at 7 m, where a 5 mm dome is 0.62 pixels high in a 900-pixel view with the player camera's 55° field: the focal length is 450 / tan 27.5° = 864 pixels and 864 × 0.005 / 7 = 0.62.

**Budget.** All of these limits are chosen. Nothing here has been timed in the game, so milestone 1 measures first.

- One dome has 8 sides: 16 triangles around and 6 on top, 22 in all. One plate is 121 × 22 = 2,662. Draw at most the 16 nearest plates, 42,592 triangles in one instanced call.
- Ground inserts use at most 4,096 triangles per tile with no extra draw call. The busiest 256 m tile in both cities has 62 mouths, so the average is 66 triangles each. Curbs and sidewalks leave 16,384 triangles per tile for all other parts, and this takes a quarter of that.
- The worst flight view with all 141 tiles adds 141 × 4,096 = 577,536 ground triangles before culling and no new calls.
- New textures: 0 MB. The dome pattern is computed and the iron and concrete use the library's shared arrays, already compressed as ASTC 4 × 4 or BC7. The dome sheet mesh is at most 0.2 MB.
- Domes cast no shadow, since the shadow would be under a pixel at 2 m. They keep contact shading. The ramp receives and casts shadow with the ground.
- Setup of one tile's mouths takes at most 2 ms in the page worker and 0.2 ms on the main thread, both chosen to fit inside a frame.

Compare the plate and ramp beside the approved Arts Quad bench from the [art reference set](art-reference-set.md) in daylight and at night. Until that model is approved, use the current campus bench and mark the comparison provisional.

## Milestones

```json
[
  {
    "title": "Ramps and iron plates at Westmount and Tatham",
    "goal": "On top of the finished curb, sidewalk and crosswalk builds, add the mouth record, ramp fitting, plate layout, tactile-iron finish and shared ground publication. At Westmount and University show 12 plates at the four recorded mouths, plain ramps at the nine others and a working turn island. Take over the three yellow Tatham plates without changing them. Deliver the capture tool and rollback."
  },
  {
    "title": "Missing ramps change step-free routes",
    "goal": "Add curb pieces, grades and widths to the packed routes, the four profiles, the wide search, the stepFree comparison and live closures. Show the raised curb and the long way around off Father David Bauer Drive and at the trail crossing, with ordinary walkers unchanged."
  },
  {
    "title": "Every mouth in both cities, by record and age",
    "goal": "Compile all 18,244 mouths with one kerb, plate and layout answer each. Add the measured shares, pour years, stains, municipal slopes and the check against 3,463 Kitchener intersections. Draw every mouth on the current map in all eight layouts."
  },
  {
    "title": "Finish: detail, wear, repair, streaming and speed",
    "goal": "Add near dome geometry, traffic wear, wet and snow response, broken plates, wheel and foot contact on every layout, tile recovery and save data. Prove the budgets, detail match and flight view over the full map and remove the last duplicate gaps and paint."
  }
]
```

## Acceptance checks

### Setup for every check

None of this tool exists today. Milestone 1 delivers `node tools/things/curb-ramps-and-tactile/check.mjs --through N --out DIR`. It runs on Ralph, writes one capture harness case per view and runs them. It also delivers a `registerCapture` adapter, on only while capturing, whose fixtures can build the flat test yard, refuse or hold this item's ground edit and move residents and vehicles out of a named circle. It writes lossless images, inputs, positions, the packed revision and frame counts. Later milestones extend N.

Unless a check says otherwise, set the case's `when` to `2026-10-06T13:00:00-04:00`, `sky` to `Clear` and `seed` to 713, with a dry idle player with empty hands. Replacing `Date.now` alone does not set the game's time. A still at tick 0 has nothing moving. The harness runs 60 ticks per second, and during ticks residents and traffic do move, so a check with motion first clears a 30 m circle. Use a 960 by 540 view. The player camera has a 55° vertical field and the harness's fixed cameras 56°. Use 1440 by 900 for detail and speed. Coordinates are east and south in metres, with height second in a triple. Angles are radians and a positive pitch looks down. A wide view puts the eye at the target plus (0, rise, rise / 2) with yaw 0 and pitch atan 2 = 1.107149.

| View | Player feet | Yaw | Pitch | Wide target and rise |
| --- | --- | --- | --- | --- |
| Corner | (16.18, 0.0057, 655.85) | −0.7709 | 0.48 | (46, 0.04, 640), 60 m |
| Westmount | (37.79, 0.1324, 678.37) | −0.395 | 0.22 | (46, 0.04, 640), 60 m |
| Island | (24.74, 0.0466, 648.58) | −0.7709 | 0.48 | (24.74, 0.0466, 648.58), 12 m |
| Tatham | (85.90, 5.3002, 125.18) | −2.2681 | 0.48 | (96.70, 4.6550, 141.50), 36 m |
| Lane | (463.52, −2.0267, 692.87) | 0.485 | 0.35 | (474.45, −2.1893, 704.15), 27 m |
| Trail | (−801.50, 6.8801, 625.63) | 0.240 | 0.30 | (−805.17, 7.0570, 612.02), 27 m |
| Phillip | (430, 8.690, −208) | −1.1071 | 0.22 | (464.15, 9.6585, −227.13), 48 m |

The Westmount, Lane wide and Phillip poses were captured for the [crosswalks](crosswalks.md) spec. I computed the other feet heights from today's ground in Node and checked that no listed standing point is in water, a building or a solid object. The curb and walk builds may raise some of them, so stand on the ground found there. Nobody has yet seen those views in the game, so confirm on first use that nothing blocks them.

1. **Milestone 1, normal view, Corner, at 0 s.** See the walk dip to the road, three brown plates side by side and grass or full curb beyond them. The mouth is node 9454423171 at (18.97, 652.98), 4.00 m ahead. Its walk is 2.00 m wide and its crossing 2.25 m, so `W` is 2.25 m. Expect floor((2.25 − 0.30) / 0.61) = floor(3.197) = 3 plates, 1.83 m of iron and 0.21 m of concrete on each side. Hold W until the road is underfoot. Height must change by at most 5 mm between frames on the ramp and 12 mm at the curb owner's own 10 mm sill, and `rampHit` must report `landing`, `ramp` and `plate` in that order. If the record says the walk lies right at the curb, there is no `ramp` part and `landing` then `plate` is right. Fail on a visible curb across the ramp, a floating plate or a yellow one.

2. **Milestone 1, wide view, Westmount.** At 0 s count plate rows from above. The four mouths 9454423171, 1613888783, 8198274545 and 8198274546 each have three plates: 4 × 3 = 12 plates and 12 × 121 = 1,452 domes. The nine recorded without plates are 1613888720, 1613888754, 11551912984, 1613888771, 8198274544, 8198274548, 9454423174, 9454423172 and 9454423173. Expect a lowered plain ramp and no iron at each. Capture the player view from the same feet too.

3. **Milestone 1, edge case, Island.** At 0 s the turn island has three rows facing three crossings. The mouths at (26.31, 646.44) and (27.28, 648.93) are √(0.97² + 2.49²) = 2.67 m apart. With 2.25 m openings the gap is about 0.42 m, below 2.20 m, so the curb stays down between them. Require no overlapping plates, one curb surface and a level middle at 2% or less. Then refuse the ground edit through the fixture. The curb and walk owners' ground must stay complete, with no plate drawn. Retry and require one publication.

4. **Milestone 1, ramp and plate formulas in a test yard.** The same fitting code runs in Node and in the flat test yard, which the fixture builds at the Westmount wide target with the road cleared. Build the five Kitchener rows of the ramp table. Require D of 125, 77.5, 30, 0 and 0 mm and side slopes of 2.50, 1.55, 0.60, 0 and 0 m, each within 1 mm. The L = 1.50 m value before rounding is 155 − 125 = 30. For Waterloo with g = 1/10 and L = 1.00 m expect R = 150 + 20 − 20 = 150 mm, D = 150 − 100 = 50 mm and 1.00 m side slopes. Require the six plate counts 2, 2, 2, 3, 3 and 4. For the 9.00 m corner expect 22 plates with 113 domes each. For W = 1.21 m expect no plates and one report.

5. **Milestone 1, normal, wide and before-and-after views, Tatham.** At 0 s see the nearest yellow plate from the player view, 4.50 m ahead, and all three from the wide view in their present places: (89.35, 128.07), (97.39, 155.05) and (104.02, 151.72), each 1.33 by 0.70 m. Compare with the previous release from the same feet and from the wide view. Outside the plates allow at most 2 of 255 per colour channel at any pixel. Run `tests/tatham-lot.test.mjs` unchanged and require it to pass.

6. **Milestone 2, normal view and route, Lane.** At 0 s the walk ends 8.00 m ahead near node 8195956602 at a full curb with no plate, and the asphalt begins about 6 m along the crossing. Today no curb is drawn there, so the record must have made the curb owner add the raised run, or this item must ask for it. The fixture places two loaded residents at (459.79, 685.79), one with an ordinary profile and one with the wheelchair profile, both going to (449.03, 677.09). It plans each route and starts it with navigation's `guide`, because the existing `walk.navigation` test control runs only one trip at a time. The walker's route is √(10.76² + 8.70²) = 13.84 m on row 2804. The other is 178.65 m on rows 2803, 2797, 2809, 2808, 2796, 2482, 925 and 1728, with no `curb` piece. Without delays it takes 178.65 s at 1.00 m/s. From the wide view the actors part. If a later map changes these rows, report the new lengths and still require the step-free route to avoid row 2804.

7. **Milestone 2, choice boundary, no view.** In Node give `search` a hand-made flat loop with one raised curb on a 10.00 m direct route. A stroller at 1.20 m/s needs 10 / 1.20 + 4 = 12.333 s that way. With a step-free loop of 158.80 m it needs 132.333 s, 120,000 ms more after rounding, so it takes the ramps. At 158.92 m the difference is 120.1 s and it lifts once. A loaded cart takes the ramps both times. With the loop removed the cart gets no route. At Lane the stroller difference is 133.3 s, so it lifts.

8. **Milestone 2, edge case with normal and wide views, Trail.** At 0 s see a raised curb at the end of a marked crossing. Start at (−806.94, 606.17) with the goal at (−803.40, 617.86). The ordinary route along row 2233 is √(3.54² + 11.69²) = 12.21 m. The step-free route is 2,111.81 m. For a wheelchair the extra is 2,111.81 − 12.21 = 2,099.60 s, over 1,200 s, so `stepFree` answers unreachable and names mouth `osm:6841919902`. Also require the plain loaded search to find nothing here and the `wide` search to find the 2,111.81 m, so that the check proves the new flag. Then add a dated test ramp through `stageRampEdit`. After publication the same request returns 12.21 m. Withdraw it with a second dated edit and require the first answer. Try the same edit without evidence and require a refusal.

9. **Milestone 2, live closure, Lane wide view.** At 2 s, with the wheelchair actor on its way and still on row 2803, close the mouth of row 2797 at (469.47, 705.93) for step-free travel. Require one closure event and a new plan before the actor reaches the closed point, with no actor in the road. Measured from the original start, the step-free route without row 2797 is 335.14 m on the current map. Repeat with the actor already on row 2797. It must finish that crossing. Reopen, make a new request from the original start and require 178.65 m again. The actor already on the detour keeps it. An ordinary walker's route length must not change in any trial.

10. **Milestone 3, ledger, no view.** Compile both cities twice, with input pages in opposite orders. Require equal digests, 18,244 mouths on the pinned data, 5,612 recorded kerbs, 43 raised and no mouth without an answer. For Kitchener list all 3,463 intersections, with at least 2,982 exact matches. Require zero raised curbs caused by `N`, a blank or a zero count. For test keys `plate/test/0` to `plate/test/999` require exactly 894, 463, 292 and 82 plates at Kitchener's shares 0.90, 0.48, 0.31 and 0.08, and 867, 447, 230 and 608 at Waterloo's 0.87, 0.46, 0.25 and 0.61.

11. **Milestone 3, normal and wide views, Phillip.** This corner mixes recorded and missing answers. Nodes 10572039589 at (447.63, −234.40) and 14158496295 at (447.43, −232.14) are recorded as lowered with no plates. Node 14158496296 at (459.33, −215.16) has no plate value of its own, but its crossing's node says `no`. Require three lowered ramps with no plates from above. Nodes 14158496297 and 14158496298 have no plate value and sit on a cycle crossing that is not in today's map. Require a ledger record for each with its hash key, share and an outcome marked `inferred`, and no drawing. Nodes 14158496298 and 14158496295 are √(1.29² + 0.62²) = 1.43 m apart. That is over 1.00 m, so require two records and no merging. Then stand on the west side at feet (447, 9.770, −243), yaw −3.0685, pitch 0.30, and see the two bare ramps, 2.27 m apart, in one view.

12. **Milestone 3, edge case, all eight layouts.** Visit one mouth of each layout on the map, listed by the tool. If the map lacks one, use a test yard copy and say so. Require widths, slopes and plates within 1 mm of the record, no joint over 1 mm and a 0.30 m radius walker crossing in both directions. Measure the joints from the ground triangles, because a walker also passes a full curb. Test stain ages 0, 1, 2 and 10 and expect 0, 0.40, 0.12 + 0.28 × e^(−0.5) = 0.290 and 0.12 + 0.28 × e^(−4.5) = 0.123.

13. **Milestone 4, normal view, contact, Corner.** Walk, run and roll a 25 kg test cart with 50 mm wheels over the plates in both directions. This milestone delivers the cart as a physics body in the fixture. Feet stay within 2 mm of the iron. Two or three footsteps report `tactile-iron`. At 1.00 m/s the wheel rate is 1.00 / 0.056 = 17.9 Hz. On the test yard's 1.50 m, 8.33% ramp, released from rest, the free cart reaches 1.36 m/s within 5%. On the ground it gains no energy from joints. Push the cart at 1.00 m/s against the raised curb at Lane. It stops, does not climb and pushes back on the person who holds it. Drop a knocked-down body on the ramp and require it to rest without sinking.

14. **Milestone 4, edge cases, Corner and Tatham.** Remove plate 1 of 3 at Corner in an ordinary `?qa` page, save and reload. The recess returns once and the other two plates remain. In Node drive the timer with `frame.dt` values: 44.999 s gives no failure, a hidden second with no updates adds nothing and 0.001 s more gives exactly one. In the game hold the ground edit through the fixture for 2,700 ticks. Expect one failure within one tick of 45 s, the last complete ground and a game that kept running throughout. Retry and require one publication. Lose and restore graphics during staging in the `?qa` page, because the capture harness stops when graphics are lost. Require no leaked callback. Repeat Corner with `sky` set to `Rain`, then with the weather layer's own fixture at −5 °C and `snowDepthM` 0.005 over a 3 m patch at the mouth: rain darkens the iron and the snow hides the domes.

15. **Milestone 4, detail.** At Corner, Lane and Westmount wide capture automatic detail and forced full detail on identical frozen frames at 1440 by 900. Outside plates allow at most 2 of 255 per channel at every pixel. On plates allow 8 of 255, chosen because the rust texture varies by more than that. Move the camera from 9 m to 6 m in 0.05 m steps. No plate pixel may change by more than 8 of 255 beyond the change with full detail. Ramp outlines and contact must be identical.

16. **Milestone 4, night.** At Corner set `when` to `2026-10-06T21:00:00-04:00`. The plates must stay darker than the concrete beside them, with a mean linear luminance at most 0.70 of it. That ratio is chosen so that the row still reads under a street light. No dome may sparkle between two still frames by more than 8 of 255.

17. **Every milestone, speed.** Before the first change record a baseline on Ralph at Corner, Westmount wide, Lane wide and Phillip wide. Add a Westmount flight view with a 150 m rise in milestone 4. Time in an ordinary `?qa` page, because the capture harness replaces `performance.now`. After five warm draws time 20 synchronous frames with a pixel readback, sort them and take the 10th and 19th. Do this for the new and previous release on the same frozen scene, in three pairs with the order reversed in the second. The median increase may be at most 0.20 ms and the 95th percentile increase 0.40 ms, both chosen as a small share of a 16.7 ms frame. Require at most one new draw call, 42,592 dome triangles, 4,096 ground triangles per tile and 0 bytes of new textures. After unloading, resource counts return to where they started.

## Out of scope

- The curb face, gutter and dropped curb belong to `curbs-and-gutters`. Walk slabs, stamps and boulevard paving belong to `sidewalks`. Painted bars belong to `crosswalks`.
- Signals, push buttons and audible tones belong to `pedestrian-signals-and-push-buttons`. Decisions to cross belong to pedestrian and traffic behaviour.
- Ramps with railings at doors, plazas and bridges belong to `accessible-ramps`. ION platform edges stay with the station items.
- Wheelchairs, canes, strollers and carts, their animation and how many people use them belong to `mobility-aids` and the items named above. The checks here use plain test actors.
- Snow clearing, puddles, construction fences and city repair visits belong to their own items. They only report closures to this one.
- This item does not predict which ramps the cities will build next.
