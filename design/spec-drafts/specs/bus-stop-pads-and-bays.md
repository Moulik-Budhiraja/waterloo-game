# Bus stop pads and bus bays

## Summary

Every Grand River Transit stop in Waterloo and Kitchener gets the ground it really has: a concrete boarding pad, a walk that already meets the curb, a strip or island beside a cycle track, a recessed bay, a terminal platform or plain grass. Each pad has its own length, depth, joints and join to the curb and the walk. A bus stops with both doors over hard ground, lowers its front step to 0.134 m above the curb, and riders wait on the pad with a clear landing in front of the door. Stops that the Region lists without a hard surface keep their grass. The work replaces today's shelter patches and the lawn now drawn where real pads lie, and it gives buses, riders, shelters, signs and winter crews one record of each stop's ground.

## References

I read these sources on 24 December 2026 unless a line gives another date. Aerial lengths are my own readings of 10 cm pictures turned to match the road. I estimate their error at 0.3 m along the curb and 0.2 m across it. A 12.2 m bus measured about 12.1 m by the same method. They are not survey dimensions.

- **Which stops have a hard surface.** The Region's [bus schedule feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1), files stamped 23 December 2026, covers 24 December 2026 to 25 April 2027. Its SHA-256 is `3469e4e7e81c813b6a0c14ffa9c4832f9e6d418ef86ea941fd5ee4e2546d1a5e`. The `wheelchair_boarding` field in `stops.txt` is 1 for accessible boarding and 2 for none, as the [GTFS reference](https://gtfs.org/documentation/schedule/reference/) defines it.
- **System totals.** The Region's [ridership report TSD-TRS-26-001](https://www.regionofwaterloo.ca/media/kyhgdxzy/grt-ridership-update-2025.pdf), 10 February 2026, page 2, says 62 concrete landing pads went in during 2025 and 83% of stops have a hard landing. The [2024 accessibility report](https://www.regionofwaterloo.ca/media/jqzhjmgt/row-2024-accessibility-status-report.pdf), pages 15 and 16, says pads are concrete or asphalt. GRT's [2026 stop improvements](https://www.grt.ca/alerts-and-detours/posts/2026-stop-improvements/), 16 July 2026, plan 48 more pads and stop changes on 7 September 2026.
- **Regional sizes for new work.** The Region's [Street Design Guide](https://www.regionofwaterloo.ca/media/s0qdq4uf/2026-street-design-guidelines.pdf), version 1.2, June 2026, Table 3.4 on PDF page 68, gives a curbside stop a length of 12.0 m minimum and 16.0 m target and a width of 2.5 m minimum and 3.0 m target. Page 66 gives islands beside cycle tracks at least 12.0 by 3.0 m as a target, with marked crossings and tactile strips. The pads on the ground are mostly shorter.
- **Local finishing.** Kitchener's construction specification of January 2026, clause 351.02.07, asks for a broom finish at right angles to the road on bus pads. The Region's [University Avenue design study](https://www.regionofwaterloo.ca/media/wcjjquzh/dc_06759_appendixm.pdf), August 2023, pages 10 and 11, proposes a 3.5 m bus bay and pads from 4.5 by 2.3 m to 60 by 3.5 m. It supplies no built geometry.
- **Neighbouring agency, used for hidden construction only.** York Region's [concrete pad drawings](https://www.york.ca/media/110921/download), pads dated October 2019 and bays February 2026, show a 10.0 m standing area for a 12.2 m bus and 15.0 m for a 60 ft bus, sawn joints at 2 m, 150 mm of concrete, a full-depth joint around the pad, 2% fall with a 4% maximum, and bays 3.30 to 3.50 m wide with 15 to 45 m tapers. I found no public copy of GRT's own guidelines.
- **Pictures.** The [City of Waterloo imagery](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) has spring 2026 as layer 44 and summer 2025 as layer 43. The [City of Kitchener imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer) is spring 2026.
- **Map tags.** The [street furniture survey](../../tools/things/street-furniture-survey/placements/bus-stop-signs/family.json) of 19 December 2026 holds the © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) stop rows. Only four Waterloo rows and no Kitchener rows carry a concrete surface tag.
- **Existing game.** The [stop table](../../tools/streets-stops.mjs), [Ring Road bays](../../tools/streets-ring.mjs), [street detail](../../tools/streets-detail.mjs), [terminal plan](../../src/terminal-plan.ts) and [terminal paving](../../src/terminal.ts) supply today's patches and bays. The [relief duty](../../src/duty.ts) and its [bus](../../src/shift.ts) already serve six Ring Road stops in the `?shift=1` game.
- **Neighbouring specs.** Shared sizes are quoted from the specs linked under Interfaces.

Grand Theft Auto V is the quality target for how ground, curb and traffic meet.

## Player experience

I walk up Hagey Boulevard towards the Columbia Ice Field stop. The grass beside the curb gives way to ten metres of pale brushed concrete, and my shoes sound on it. A few people stand along the pad, leaving a gap by the pole. The bus stops with its front door at that gap. The nose dips, the door opens over concrete, and the step is small.

On Phillip Street a thin concrete strip runs along the curb with a two-way cycle path behind it, and the glass shelter stands on its own slab across the path. On Ring Road the bus pulls out of traffic onto a yellow-hatched bay. At the University of Waterloo station the buses stand on jointed concrete lanes. Further up Hagey Boulevard a pole stands in grass with a worn patch of soil, and I wait on the grass.

If I stand on the landing, the ramp stays in. If the bus stops short, the door that has no safe ground under it stays shut, and riders use the other one.

## Behaviour and numbers

All lengths are metres unless marked. East is positive x and south is positive z. Along a stop, `s` is measured from the front end of the pad, the end a moving bus reaches last, back towards the arriving bus. `v` is measured inland from the curb face.

### What kinds of ground exist

| Type | Description | Example |
|---|---|---|
| `infill` | Concrete across the boulevard between curb and walk | 3872, 9.9 × 2.3 |
| `continuous` | The walk or plaza already meets the curb, so no extra slab | 2004, 2678, 3589 |
| `link` | Curb pad with a narrower walk to a set-back path | 1105, 9.5 × 3.0 pad with a 3.0 × 2.5 walk |
| `strip` | Narrow concrete between the curb and a cycle path | 3889, 10.0 × 0.7 |
| `island` | Platform with a cycle track behind it | 1157, 9.8 × 2.8, tactile strips and marked crossings |
| `terminal` | Station platform and concrete bus lane | 1262 |
| `shoulder` | Paved or gravel road edge | 3142 |
| `none` | Grass or soil beside the curb | 3865 |

A shelter or bench slab is a separate part of the stop. It is `behind` when the walk separates it from the pad and `on-pad` when it shares the slab. A recessed bay is also separate.

Use the type that the picture shows, whatever a design guide prefers.

### How a stop is decided

Each fact keeps its own source. Take the first that applies.

1. A dated drawing or field measurement of that stop.
2. A newer aerial picture in which both ends are visible.
3. An older aerial picture, when nothing in the 2026 stop programme changed the stop later.
4. The existing hand-measured game geometry, when no picture contradicts it by more than 0.5 m. This **chosen** limit is above the 0.3 m reading error.
5. The fallback below, marked `inferred`.

The schedule field decides only whether a hard surface exists. It never gives a size. In my samples nearly every stop marked 1 had concrete, asphalt or a walk at the curb, and 16 of 18 stops marked 2 showed plain grass. When a clear picture and the field disagree, build what the picture shows and record the disagreement.

For a stop marked 1 whose frontage is hidden by a tree, shade or roadworks, look at the older layer. If it is still hidden, use these fallbacks:

- Where the accepted walk already meets the curb, use `continuous` and add nothing.
- Where grass separates them by 0.70 m or more, use `infill`, 9.9 m long, reaching from curb to walk. The length is the median of the 65 lengths I read, which run from 6.0 to 26.4 m.
- Where the gap is over 5.0 m, use `link`, with a 9.9 × 3.0 m curb pad and a 1.5 m wide walk. The depth and limit are **chosen** from the 3.0 to 5.4 m deep pads in the samples. The walk width follows York Region's 1.5 m clearway.
- Where there is no walk within 12 m, use the 9.9 × 3.0 m pad alone. The distance is **chosen** to keep slabs off private land.

For a stop marked 2 with a hidden frontage, use `none`. For a stop with an empty field, use the picture and otherwise `none`. Do not choose a length from the route number. Only ten of 19 iXpress pads were near 15 m.

Clip the fallback at a driveway, crossing or building and report the shorter result. If less than 3.0 m remains, drop it and report the stop as unresolved. That minimum is **chosen** to hold one 1.60 m wide door landing with 0.70 m on each side.

### Pads read for the current map

Front and rear are the ends of the curb face, as x, z. Depth includes the 0.20 m of curb behind the flow line.

| Stop | Type | Length | Depth | Front end | Rear end |
|---|---|---:|---:|---|---|
| 1096 Columbia / Village 1 | infill | 9.0 | 1.9 | −731.7, −350.4 | −723.6, −354.3 |
| 1097 Columbia / Ron Eydt | infill | 9.8 | 1.6 | −1094.9, −171.9 | −1086.1, −176.3 |
| 1963 Erb / Avondale | infill | 10.3 | 1.4 | 951.4, 858.8 | 960.2, 853.5 |
| 1964 Erb / Roslin | infill | 11.9 | 1.3 | 787.4, 956.3 | 797.7, 950.2 |
| 1965 Erb / Dietz | infill | 9.4 | 1.3 | 559.0, 1092.2 | 567.1, 1087.3 |
| 1966 Erb / Westmount | infill, slab behind | 7.9 | 1.6 | 347.0, 1216.3 | 353.7, 1212.1 |
| 2520 Columbia / Optometry | infill | 9.5 | 2.8 | −175.7, −599.6 | −184.3, −595.4 |
| 2531 Columbia / UW | infill, slab behind 8.2 × 2.4 | 15.0 | 1.9 | −405.4, −510.9 | −392.0, −517.6 |
| 2673 University / Hemlock | infill, slab behind | 10.2 | 1.4 | 927.5, −471.1 | 936.6, −475.7 |
| 2677 University / Ring | infill with crossing plate | 14.3 | 1.5 | 113.0, 433.2 | 118.0, 419.8 |
| 2779 Westmount / University | infill | 9.5 | 1.6 | 118.1, 664.8 | 126.1, 669.9 |
| 2780 University / Ring | infill with crossing plate | 15.4 | 2.1 | 140.0, 428.3 | 134.6, 442.7 |
| 2783 University / Hemlock | infill | 9.8 | 1.3 | 943.9, −456.7 | 935.2, −452.3 |
| 3156 Keats / McDougall | infill | 9.8 | 2.9 | −247.7, 945.1 | −240.1, 939.0 |
| 3158 Keats / Amos | infill, shelter on pad | 9.1 | 3.0 | −521.5, 1209.2 | −515.1, 1202.7 |
| 3629 Hagey / Wes Graham | infill, slab behind 9.1 × 2.4 | 9.0 | 2.0 | −610.8, −1023.5 | −614.8, −1031.6 |
| 3630 Hagey / Wes Graham | infill, shelter on pad | 14.6 | 3.0 | −576.1, −1004.3 | −569.7, −991.1 |
| 3682 Hazel / Laurier | infill, slab behind | 9.4 | 1.8 | 1106.3, −594.8 | 1101.9, −603.1 |
| 3872 Hagey / Ice Field | infill | 9.9 | 2.3 | −413.3, −618.1 | −417.7, −627.0 |
| 3887 Phillip / Columbia | infill | 15.0 | 1.7 | 201.9, −723.1 | 209.0, −710.0 |
| 3889 Phillip / Columbia | strip, slab across path 8.1 × 2.6 | 10.0 | 0.7 | 187.5, −723.6 | 182.7, −732.4 |
| 3899 Columbia / UW | infill, slab behind 6.4 long | 15.0 | 2.4 | −373.0, −501.9 | −386.5, −495.2 |
| 4006 Laurier–Waterloo Park | strip, slab across path 6.1 × 2.1 | 13.9 | 1.1 | 560.7, 116.5 | 551.0, 126.4 |
| 4007 Laurier–Waterloo Park | infill | 11.0 | 1.7 | 596.4, 74.0 | 605.0, 67.2 |
| 4074 Hagey / UW | infill, slab behind 7.7 long | 10.1 | 2.1 | −361.6, −569.9 | −357.1, −560.9 |

The current map has 69 called stands: 25 + 18 + 6 + 5 + 2 + 13 = 69. There are 25 pads in the table and 18 stops with continuous hard frontage: 1961, 1962, 2004, 2513, 2514, 2522, 2523, 2674, 2676, 2678, 2679, 2680, 2778, 3589, 3943, 3945, 4053 and 4099. Six are on Ring Road: 1123, 2515, 2516, 2518, 2519 and 2530. Five are terminal stands: 1078, 1223, 1260, 1262 and 1264. Two are grass: 3865 and 3870. The other 13 were hidden or unclear: 1090, 1093, 1094, 1119, 1120, 1999, 2000, 2001, 2002, 2003, 2675, 3153 and 3631.

The game's present ground often differs. I traced lines across each row in its ground pages, in code only:

- Concrete already reaches the curb at 1963, 2531, 2779, 3899 and 4074, and along the middle of 1966 and 2673. At 3887 it starts 0.8 m behind the curb face.
- The walk lies further back than the measured depth by 0.6 m at 2677, 0.5 m at 3158, 0.85 m at 1965, 1.05 m at 4007, 2.4 to 2.8 m at the ends of 1966 and 3.8 m at 2783.
- At 3872 the walk behind the pad is asphalt and starts 1.9 m from the curb face.
- At 3889 the shelter patch paints concrete across 8.24 m of the cycle path. The path starts 0.4 m from the curb face, so a 0.7 m strip does not fit yet. At 4006 the path starts directly behind the curb.
- At 3682 Hazel Street has no curb line. The drawn road edge is about 1.0 m to the road side of my reading.

The schedule point is not the pad. At 2531 it lies 31.8 m ahead of the pad centre. The game's marker, at (−404.92,−511.83), is 0.85 m behind the front end. Search 60 m each way along the same curb before calling a pad absent. That distance is **chosen** to exceed the largest offset I found, about 36 m. Match a pad to one stop only, by side, direction, marker and shelter.

### Fitting a slab to the street

The slab follows the accepted curb and never moves it. Project both measured ends onto the curb run that `curbRuns` gives and keep the length along the run. The concrete starts at the back seam of the curb. A barrier curb here is 0.50 m overall with a 0.30 m pan, so the seam is 0.20 m behind the flow line. A measured depth of 2.3 m therefore gives 2.1 m of slab.

An `infill` always runs from the curb seam to the front of the accepted walk. Draw nothing where the walk already meets the curb. When the walk is over 0.5 m further back than measured, still build to it and report the row to the sidewalk owner. A `strip` stops at the cycle path. If less than 0.5 m is left, report it to the path owner and leave the path where it is.

If the picture and the accepted curb differ across the road by up to 0.50 m, snap the slab to the curb. If they differ by more, keep the station and length, snap the slab, and send the difference to the road and curb owners. The table has nine such cases. The game's curb lies towards the road from my reading by 4.74 m at 2783, 1.47 m at 1966, 0.53 m at 2677 and 0.51 m at 3158. It lies inland by 2.52 m at 2779, 1.32 m at 1963, 0.98 m at 4006, 0.96 m at 3630 and 0.58 m at 1964. The curb owner decides which is right. At 3682 use the road outline until the curb owner supplies a line.

The top joins two existing edges exactly: the back of the curb and the front of the walk. Between them it is a straight fall towards the road. The aim is 2% and the usual limit 4%. If the two edges force more than 4%, keep both joins, mark the pad `steep` and report it. Never add a step to reach a number. If there is no walk behind it, rise at 2% and meet the grass flush.

Today's ground cannot give this fall. The curb crest is 0.142 to 0.145 m above the terrain, but the lawn and walks behind it lie on the terrain. From the crest to the walk the ground drops away from the road by 3.3% at 3872, 2.9% at 4007, 6.5% at 1965 and 9.7% at 1096. The curb and sidewalk items must set the walk levels first. If the joins would still slope away from the road, keep the old surface, mark the row `adverse` and report it.

The ground pages store an outline and a surface code, with no height. Heights come from the single `terrain.grade([...])` list in `src/layout.ts`. A second call would erase the campus grades, so add pad grades to that list. Each grade must return the old height on the edge of its box, so the box must include the walk and its run-out.

Along the road the pad keeps the road's own grade. The game's terrain falls 3.4% towards the front end at 3872, so a 9.9 m pad drops 9.9 × 0.034 = 0.337 m from rear to front.

Cut the slab square to the curb at both ends unless the picture shows a splay. At a `link`, join the pad and its walk as one shape with a true inside corner. On a curved curb follow the curve within the ground's 2 mm limit.

### Joints, finish and thickness

Divide the length into equal panels of at most 2.0 m, so the count is the length divided by 2.0, rounded up. Use the same rule across the depth. A 9.9 m pad gets five panels of 1.98 m, and a 2.1 m slab gets two rows of 1.05 m. A 2.0 m length gets one panel and 2.01 m gets two. The 2.0 m maximum comes from York Region's drawing. Use the sidewalk spec's sawcut shape. Put its 11 mm filler against the curb, walk, shelter slab and any building.

Brush the surface at right angles to the road, as Kitchener's specification asks. Use 150 mm of concrete, inferred from York Region.

### Where the bus stops

The stop sign spec puts the front doorway centre 1.20 m behind the marker. This item gives the range that keeps both doors over the pad.

On a 12.19 m bus the door centres are 5.278 ahead of and 1.551 behind the middle, so they are 6.829 m apart. Each opening is 1.148 m wide, or 0.574 m each side. Keep 0.10 m of hard ground beyond each opening. The margin is **chosen** to absorb a small stopping error.

- The front door centre may be from `s = 0.574 + 0.10 = 0.674`.
- It may go back to `s = length − 6.829 − 0.574 − 0.10 = length − 7.503`.
- Both doors fit when the length is at least 0.674 + 7.503 = 8.177 m.

Move the sign spec's target into that range by the shortest amount. Allow at most 1.50 m of correction. This **chosen** limit keeps the pole beside the front of the bus. Report a longer one, because the marker or pad is then matched wrongly. Five poles in the table fail. Stop 1964's marker is 9.80 m behind the front end of an 11.9 m pad, so its target of 11.00 is 6.60 m outside the limit of 4.397. The others need 3.33 m at 2677, 2.99 m at 3156, 2.04 m at 1965 and 1.54 m at 3158. The last could be my reading error. The sign owner must move or confirm these poles first. The pole at 3889 stands 4.4 m inland, across the cycle path, so match it by station.

| Stop | Length | Marker `s` | Target `s` | Allowed range | Result |
|---|---:|---:|---:|---|---|
| 1096 | 9.0 | 0.25 | 1.45 | 0.674 to 1.497 | 1.45, no change |
| 2531 | 15.0 | 0.85 | 2.05 | 0.674 to 7.497 | 2.05, no change |
| 3872 | 9.9 | 1.38 | 2.58 | 0.674 to 2.397 | 2.397, moved 0.183 m ahead |
| 1966 | 7.9 | −0.14 | 1.06 | front door only | 1.06, rear door shut |

At 1966 the rear opening would span s = 1.06 + 6.829 ± 0.574, from 7.315 to 8.463 m, so 0.563 m would hang over grass. The rear door stays shut. On a `continuous` or `terminal` stop the hard ground runs on, so the limits come from the nearest real gap, driveway, pole or crossing.

Another vehicle uses the same rule with its own door positions from the fleet's `profile`.

One bus already uses street stops. In the `?shift=1` game the relief bus stops at 1123, 2515, 2516, 2530, 2518 and 2519. The path from `itinerary` puts its axis 1.46 to 1.81 m from the curb and its front door 0.12 to 2.35 m behind the pole. `shift.ts` draws waiting riders about 1.68 m inland, 1.21 m apart, at a fixed 0.135 m above the road under the bus. By the ground data that leaves the first rider 0.199 m above the ground at 2519 and 0.021 m below it at 2530. These riders belong to the bus and are not in `crowd.selected`, so the player cannot talk to them. Milestone 3 gives `shift.ts` the real landing height in place of 0.135.

### Curb height and the lowered step

A barrier curb stands 0.120 m above flexible road in the curb spec. Today's crest is 0.142 to 0.145 m above it, which would make the lowered front step 0.109 to 0.112 m. The fleet spec's front step is 0.356 m above the road, or 0.254 m when lowered. The rear is 0.305 m when lowered.

| Curb above road | Front step, raised | Front step, lowered | Rear step, lowered |
|---:|---:|---:|---:|
| 0.120 barrier | 0.236 | 0.134 | 0.185 |
| 0.045 semi-mountable | 0.311 | 0.209 | 0.260 |
| 0.015 King Street | 0.341 | 0.239 | 0.290 |
| 0 flush | 0.356 | 0.254 | 0.305 |

The fleet allows no ordinary step above 0.20 m. At a barrier curb the bus must lower first, and then both doors work. At the other three heights both doors refuse ordinary boarding. The fleet's 1.22 m ramp must be no steeper than 1 in 6, or 0.167. Its run is √(1.22² − rise²). At a barrier curb the slope is 0.134 / 1.2126 = 0.111, which works. At a semi-mountable one it is 0.209 / 1.2020 = 0.174, which fails, and the two lower curbs are steeper still. So under the fleet spec nobody can board at those three heights. Refuse, and report every such stop to the fleet and timetable owners, including `shoulder` stops such as 3142. Never raise a curb to make a bus fit.

The lowering takes 1.5 s in the fleet spec. No bus in the game lowers today.

### Landing, waiting and the cycle path

Reserve a landing 1.60 m wide and 2.00 m inland at the front door, as the sign spec asks. It can cross from the pad to the walk when both are hard, level at the join and connected. At 1963 the pad is 1.4 m deep, so 0.6 m of the landing is on the walk.

The waiting area is all connected hard ground of the stop, minus the landing, poles, shelter walls, benches, bins and a 1.50 m clear way along the walk where the space allows it. Riders stand no closer than 0.70 m to the curb face. That distance is **chosen** to keep a 0.30 m body radius 0.40 m clear of a passing bus side. The sign spec's four places start at the marker, 1.30 m inland, and run ahead of the bus at 0.80 m spacing. Most poles stand near the front end, so later places would leave the pad. When the door target is corrected, shift the first place by the same amount. Fill places ahead while the whole 0.30 m radius body is on hard ground, then continue behind the landing, starting 0.40 m past its edge. On a pad shallower than 1.60 m, move them towards the curb, but not past 0.70 m. If the pad cannot hold four, use the walk or shelter slab.

`landing` and `waiting` are answers and move nobody. The boarding item sends residents there. Until it exists only test bodies use them.

At a `strip` or `island` nobody waits on the cycle path. Riders wait on the shelter slab and cross when the door opens. The landing is split in two, on the strip and behind the path. Return `crossesCyclePath: true` with the path's edges, so that the cycle and boarding owners can hold cyclists. At 3889 the strip is 0.7 m deep and the path about 3.0 m wide.

With type `none`, riders wait on the grass 0.70 m or more from the curb. The bus may still stop. The ramp is not offered. Keep any mapped bare soil.

### Recessed bays

A bay is a change in the curb line. Its record has the start and end of each taper, the full-depth length, the depth, the entry and exit directions, the paving, the paint owner and the stops it serves. A painted hatch on a straight curb is an unrecessed bay with a depth of zero.

Ring Road already has eleven real recesses. They are the `bays` of the Ring Road entry in `tools/streets-profile.mjs`, each with side, start, end, depth and two tapers. `tools/streets.mjs` gives each its own curb line and asphalt patch. South Campus Hall runs from 118 to 196.5, 2.96 m deep, with tapers of 6.8 and 7.4 m, so 78.5 − 14.2 = 64.3 m is at full depth. Davis Centre runs from 1972.3 to 2106.3, 3.22 m deep, with tapers of 3 and 4.8 m, so 134 − 7.8 = 126.2 m is at full depth. Make a bay record from each row.

The paint is separate. Ring Road has ten hatched bands, from 15.2 to 65.2 m long and 1.418 to 2.821 m wide. The Davis Centre band runs from 2035.8 to 2101, which is 65.2 m, and the South Campus Hall band from 124.3 to 188.5, which is 64.2 m. The band from 954.6 to 1010.4 lies on a straight curb and has a depth of zero. The recesses at 727 to 795 and 861.9 to 900.3, where stop 2530 stands, have no hatch. Keep them all, including those with no active stop.

The clearest street bay I found is stop 2785, University at King, outside the current map at (1338.9,−648.2). It has 31.5 m at full depth, a recess of about 3.3 m, an exit taper of 9 to 10 m and an entry taper of at least 16 m.

There is no fallback bay. Without a measured recess the bus stops in the lane. The two `bays` rows for Columbia Street are concrete drawn behind the curb, so they are pads and not recesses. Leave a wide shoulder, turn lane or parking lane to its owner.

While a bus is in a bay, mark the bay occupied from the first wheel over the entry taper until the last wheel leaves the exit taper. A second bus may enter only if its whole length fits behind the first with 2.0 m between them. That gap is **chosen** to leave room for a front rack. A 31.5 m flat holds two 12.19 m buses, since 12.19 × 2 + 2.0 = 26.38 m. Three need 40.57 m and do not fit.

### Concrete under the bus

At the University of Waterloo station the game already has the concrete bus lanes that the 2026 picture shows. They run from the curb to 3.903 m out, or 4.286 m at platform 3, with joints every 2.42 m. Keep these numbers. Only the drawn mesh is concrete. The ground under it has the asphalt code 5, set by `bus-lane` in `tools/things/ground-surfaces/corrections.mjs`. Milestone 3 changes that code to 3 inside the drawn slab only.

Conestoga Station has the same arrangement. The west strip is about 3.75 m wide and 37 m long and the east strip about 3.75 m wide and 34 m long. The station item owns the platform. This item owns the lane slab record and passes it to the road.

None of the street stops I read showed a separate concrete slab in the traffic lane. Use asphalt there unless a dated picture or drawing shows otherwise. A slab needs straight edges on at least three sides, a stop beside it and joints or a repeated colour change in two pictures.

A lane slab lies flush with the road within 2 mm. It uses the road's fall and keeps drains and covers open.

### What the player can do

There is no new control. The player walks, stands, rides and drives over these surfaces with existing rules. A cut or lifted panel changes the real landing, so an unsafe door stays shut until the ground is repaired.

## States and edge cases

The base record is `measured`, `inferred`, `none`, `unresolved`, `closed` or `retired`. `steep` and `adverse` are added flags. Live use is separate: `free`, `approach`, `standing`, `boarding` or `blocked`. Never turn an unresolved stop into bare grass without reporting it.

| Situation | What happens |
|---|---|
| Two stops share a pad | Use one slab with two stop IDs. Bus positions must not overlap by accident. |
| Two sources claim different slabs | Keep the current accepted slab and list both. Do not draw both. |
| A stop closes or moves | Change service on its date. The old slab stays until evidence shows removal. |
| A new stop is newer than the picture | Use its schedule field and the fallback, marked inferred. Stop 4251 is one example. |
| Player stands on the landing | They keep control. The bus waits with the ramp in and may use a clear door. |
| Player pushes a rider | The body and occupancy owners move both bodies. Recompute the waiting place from the settled position. |
| Vehicle or crate covers a door | Mark that door blocked. A bus may stop up to 1.50 m away within its range, or wait. |
| Player drives onto a pad | Tyres, curb impact and riders respond through their owners. The slab stays solid. |
| Player or vehicle is in the way of an edit | Finish the visible change only when every affected body has valid support. |
| Rain, snow or ice | The surface owner covers the slab. The landing is blocked only when that owner reports it unusable. |
| Night | The base colour stays the same and street lights do the lighting. |
| Bus leaves during boarding | The fleet locks movement. This item cancels only its landing claim after both feet are clear. |
| Rider falls or dies there | Keep the body and its owner. Block the covered landing until it is clear. |
| Save during a stop | Save no temporary claims. On load, rebuild them from buses, bodies and doors that their owners restored. A test bus is not saved. |

A landing claim starts only when the bus is stopped at an accepted position. It ends when the bus leaves, the call is cancelled, the ground changes or the caller releases it. Claiming twice returns the first claim and releasing twice is safe. A cancelled bus leaves riders where they are and gives their places back.

Prepare geometry, contact and queries together. Publish them in one step. If a required curb, walk or road revision has not arrived after 45 s, as in the curb and sidewalk specs, keep the previous complete surface and report `padFailed` with the stop, reason and missing owner. A retry is explicit. Ignore a result from an older revision. An edit batch names the revision it read. If any row is older, refuse the whole batch and name the rows.

An error thrown from `setup` stops every feature and the map, because the host starts them together. So `setup` must catch a bad page or record, report `padFailed` and keep the old ground. An error thrown from `update` releases this feature and everything that depends on it, so catch it for each stop.

If the picture services are down during a build, use the locked results. A stop with no lock becomes unresolved and fails the final coverage count.

## Interfaces

Put runtime code, tests and `thing.ts` in `src/things/bus-stop-pads-and-bays/`. Put the ledger builder, picture tool and QA in `tools/things/bus-stop-pads-and-bays/`. Put map pages in `public/assets/things/bus-stop-pads-and-bays/`. Use `setup(ctx)`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`. Do not add a second frame loop, ground mesh or city loader.

None of the six neighbours below is built today except ground surfaces. Do not add this feature to the catalogue before its three required features are there, because a missing requirement stops the whole game.

### What this item needs

- [Ground surfaces](ground-surfaces.md): read contact through `groundAt`, `supportsAt` and `sweepGround`, and listen to `groundChanged`. Today `stageGround(revision,parts)` only changes the level of known curb runs and throws `Unknown run` for anything else. Milestone 1 extends it to outlines with owner, code and grade if the curb item has not. The built pages take new outlines offline, as named parts through `corrections(add)` in `tools/things/ground-surfaces/corrections.mjs`, followed by that folder's `build.mjs` and `scan.mjs`. Do not lay a thin mesh on top.
- [Sidewalks](sidewalks.md): read `sidewalkRuns` and `sidewalkSection` for the front edge, level and clear width. Submit the join through `stageSidewalkEdit`. Until it exists, only outlines can be tested, from the present walk lines and `Ground.at`.
- [Curbs](curbs-and-gutters.md): read `curbRuns` and `curbSection` for face, seam and height. Submit a measured bay face through `stageCurbEdit`. Listen to `curbChanged`. Until it exists, use the final split runs from `streetCurbs` and `curbSections`.
- [Roads](road-network-geometry.md): give the boarding edge, direction, grade, bay extents and clearance. Read `roadSection` and `roadLanes`. Submit bay area and lane slabs through `stageRoad`. Until it exists, use the campus street outlines and leave every lane count unchanged.
- [Bus fleet](grt-bus-fleet.md): read `profile`, `pose` and `doorState`. Until it exists, use the parked coach sizes in this spec for a stationary test bus.
- [Stop signs](bus-stop-signs.md): read `marker` and give `berth` its range. Until it exists, use the present stop posts.

This item declares only its three listed dependencies in `requires`. `ctx.get` throws for any other name, so it cannot look up the fleet, signs or cycle lanes as optional services. `bus-stop-boarding-behaviour` requires the fleet, the signs and this item, so it passes adapters in through `bind(kind,adapter)`. The kinds are `vehicles`, `markers` and `cyclePath`. Each call returns a release function, and an unknown kind throws. Without adapters the pads still work as ground.

### What this item provides

- `stopPads(bounds,level,revision)` returns records in stop ID order.
- `stopPad(stopId,revision,when)` returns one immutable record with city, stop code, aliases, type, status, slabs, ends, length, depth, curb run and stations, heights, falls, joints, shelter slabs, cycle path, bay, lane slab, sources, dates, confidence and disagreements.
- `berthRange(stopId,profile,revision)` returns the front door limits, allowed doors, bus direction, side gap limits and reasons.
- `landing(stopId,door,profile,revision)` returns the clear ground, height, step, ramp space, split parts and blockers.
- `waiting(stopId,profile,revision)` returns the hard area with exclusions.
- `bay(stopId,revision)` returns the measured outline and present occupants. It returns `null` when no bay is known.
- `claimLanding(owner,stopId,door,call)` returns a lease. `claimBay(owner,stopId,bounds)` does the same for a bay.
- `padReady`, `padChanged`, `padRemoved` and `padFailed` fire after publication with IDs, bounds, level, revision and reason. A new subscriber gets the present state once. Call each listener after the commit and catch its error, so that one listener cannot undo or block the change. A listener must queue long work for a later frame.

`when` is an instant and defaults to the game clock. An unknown stop, door, call or kind, an old revision or a missing level returns a named refusal, not an empty pad. Do not return mutable meshes.

### Who uses it

- [Bus boarding behaviour](../wishlist/vehicles-transport.json) is the direct dependent. It gets door limits, landings, waiting ground and cycle path crossings.
- `bus-shelters-and-stop-amenities` gets the shelter slabs, clear way and free footprints.
- [Signs](bus-stop-signs.md), [network](grt-network-and-timetables.md) and `job-bus-driver-routes` get the range and direction.
- [Collector streets](collector-streets.md) replace their 20 m before and 10 m after zone with `berthRange`, the bus length and the measured pad or bay. [Cycle lanes](bike-lanes-and-cycle-tracks.md) get the stop type, path edges and landing state.
- Station and depot items get lane slabs and bus positions. `snow-clearing` items get the slab outlines and reopening state.

### Moving the current game over

1. Keep `stops` and `stationStops` in `tools/streets-stops.mjs`, all 62 present bus posts and all shelter positions. For an adopted stop, replace only its matching concrete entries in `plan.patches`. A shelter can have two, its own slab and a link to the curb that is 8.24 m wide, or 3.024 m on part of University Avenue. Change entries in place and keep the array length, because the ground compiler names each patch by its position. Do this at the milestone that adopts the stop, so that no milestone draws both.
2. Keep the eleven Ring Road recesses, their curb lines and `parking` patches. Keep `ringBays` paint, lettering and separate loading and accessible spaces. Link their outlines to records.
3. Keep Columbia's two profile pads, 15.2 m long and 3.42 m wide and 14.8 m long and 3.43 m wide. The pictures read 15.0 m for both stops. Attach the profile rows to 3899 and 2531 and remove duplicate concrete under them.
4. Keep `tools/streets-detail.mjs` shelter fitting, including the 3870 and 1961 exceptions. Its 4.9 × 4.827 m shelter patch stays only until the measured slab replaces it.
5. Keep terminal platforms, joints, ramps, lane concrete, roofs, stops, parked coaches, the route 13 coach that drives away from 1262, and the relief duty. Register the present shapes under stable IDs.
6. These files read `streetPlan.patches` and must change together: `src/things/ground-surfaces/ring.ts`, `tools/surfaces.mjs`, `tools/streets-trees.mjs`, `tools/streets-detail.mjs`, `tools/things/ground-surfaces/record.mjs`, `tools/things/world-streaming/pack.mjs`, and `band.mjs`, `paint-band.mjs` and `restore-bays.mjs` in `tools/world`. Rebuild cover, land pictures, grass exclusions, parked matrices, navigation surface and aerial caches from one revision.
7. Preserve exports, asset URLs, saves, resident seeds and routes. Keep the terminal, streets, streets-uptown, route13, ixpress, transit, bus-duty, ring-curb, terrain, city-perimeter, city-retail, lester-north-crossing and world-streaming tests in `tests` running, with `ground.test.mjs`, `map.test.mjs` and `ring.test.mjs` in `src/things/ground-surfaces` and `navigation.test.mjs` in `tools/things/navigation`. Update an old expected surface only at an adopted footprint and record the old value.

The current map lacks bus posts for called stands 3629, 3630 and 3682. Report them to the sign owner and build their pads without a post.

Save no pad data. Repairs and cuts save through their owners. A saved stop ID resolves through aliases. If it no longer exists, return the nearest record only for display, never for boarding.

## Coverage

The feed has 2,332 called bus stands. Of these, 1,864 are marked 1 and 468 are marked 2. Inside the two city boundaries the counts are:

| City | Called stands | Hard boarding, 1 | No hard boarding, 2 |
|---|---:|---:|---:|
| Waterloo | 521 | 431 | 90 |
| Kitchener | 1,047 | 909 | 138 |
| Both | 1,568 | 1,340 | 228 |

The other 2,332 − 1,568 = 764 stands are outside both cities, and the wishlist's 430 and 1,178 came from another count. The Region's stop layer, last edited 19 October 2026, has 541 active Waterloo and 1,100 active Kitchener rows.

Build one ledger from the union of the called stands and both active lists. Every row gets one result: called, active but not called, duplicate with an alias, outside, or retired. Read pictures for every active stand.

The final ledger must contain:

- all 1,568 called stands with a type, source and status, or a new count with an explanation for every change;
- a visible result for all 1,340 stands marked 1, with no silent grass;
- grass at the 228 stands marked 2, except where a dated picture shows a hard surface;
- every known shelter slab, link, island, strip, bay and lane slab as separate parts;
- all 69 called stands in the present map drawn and solid, with the 13 unclear ones resolved by an older picture or marked inferred;
- Kitchener and outer Waterloo records compiled and tested offline until their map pages exist.

Read each city with a tool that makes 40 × 16 m road-aligned crops at 10 cm, 60 m of search along the curb, and the latest two layers. Record the picture date and pixel ends. A second reader, without the first result, repeats 10% of each city. Choose those stops with seed 713. At least 95% of paired lengths must agree within 0.6 m, twice the single-reading error. Below that, read the whole city again. Both percentages are **chosen**.

Report counts by city, type, length group, source year, inferred status, bay, island, lane slab, conflict and hidden picture.

## Art direction

From the road a pad reads as a clean change from grass to concrete, tied to the walk behind it. Up close it shows straight sawcuts, a narrow filler line, brushed texture and slight wear by the door.

Use the library's concrete, #b1ada4 at roughness 0.80 and metalness zero. Use clean wear for a slab with a known date within five years. Otherwise use the library's 20% clean, 65% used and 15% worn split by stable slab ID. The five-year limit is **chosen** so that recent pads look newer beside an older walk.

Gum, salt, water, snow and leaves belong to their shared owners. Use the tactile owner's units on islands and stations.

Build the slab from ground geometry. It needs no new model or texture. Render the first pad beside the approved bus stop and campus bench references. Until those exist, use the present `public/assets/stop.glb` and `campus-bench.glb` and label the comparison provisional.

Use at most 160 added triangles per stop, including its slab, walk link, shelter slab and bay. The busiest 256 m tile in the two cities has nine called stands. It gets a cap of 9 × 160 = 1,440, held under a tile limit of 1,536. The sidewalk spec leaves ground 16,384 triangles in a tile, so 16,384 − 1,536 = 14,848 remain. The busiest 800 m circle has 65 stands, or 10,400 triangles. Add no draw call, light, shadow pass or private texture. Limit a packed record to 1,024 bytes. That is at most 70,656 bytes for the present 69 stands and 1,605,632 for all 1,568. These limits are **chosen** to fit the ground budget with simple cut polygons. Nothing was measured. A slab is cut by every 2 m terrain cell it crosses, and a grade splits whole cells, so the builder must compile 2531 first and record its real count before relying on 160. Other ground items share the 16,384.

Keep the outline, height, joints and collision at every distance. The shared ground may merge flat triangles when no pixel changes by more than 2 out of 255 against the full version.

## Milestones

```json
[
  {"title":"Lay the first measured pads on Columbia and Hagey","goal":"Build the stop record, fit infill, strip, link and grass types into the shared ground, and replace the lawn and old patches at the measured campus stops, with test controls and a private test strip."},
  {"title":"Give every door and waiting rider safe ground","goal":"Provide door ranges, lowered steps, landings, waiting areas and cycle path crossings, with adapters for buses, signs, cyclists and riders, test bodies for each, and interruption and recovery."},
  {"title":"Fit the bays, islands and concrete bus lanes","goal":"Join recessed and painted bays, separated platforms and terminal lane slabs to curbs and roads, including occupancy, clear passage and the relief bus."},
  {"title":"Finish every stop in both cities","goal":"Resolve the full ledger, publish all stops on available map pages, move the remaining patches over, and prove streaming, distance, repair and performance."}
]
```

## Acceptance checks

### Repeatable setup

These checks have not been run. I read positions, heights and surface codes from the current data and stepped the present walker through checks 3, 4 and 7 in Node, without opening the game. All six feet positions are on asphalt, 1.8 to 2.1 m from a curb, with no collision at the feet or eye. Camera positions for named stops use the present follow-camera rule: 4.85 m back, 1.38 m above the feet, 0.48 rad down. A builder must confirm that each one has a clear view.

Use Ralph's Chrome headless with Metal at 1440 × 900, scale 1, vertical field 55°. Use the [capture harness](capture-harness.md) case fields. `when` is `2026-10-06T13:00:00-04:00`, which is minute 780, `sky` is `Clear` and `seed` is 713. Wet night uses `2026-10-06T21:00:00-04:00`, minute 1260, and `Rain`. The harness sets the date, clock, weather and random numbers from these fields and runs 60 ticks a second, so 1.5 s is tick 90. It does not remove people or cars, so this item's `pin` control must hold them out of view. Use a clean temporary save and an idle player. Wait for the harness's game, fonts, terrain and pose, then `padReady`. Record wide frames with the harness's `fixed` cameras, which have a 56° lens. The `clear` input stands in for a lost window focus.

Milestone 1 adds `walk.stopPadsQA`, with its own getter beside `groundQA` in `src/main.ts`, and with reset, pose, settle, pin, probe, profile, fault, compare and stats, and registers `registerCapture('bus-stop-pads-and-bays',adapter)` with prepare, ready, target, observe and dispose. It also delivers a level, straight curb strip 70 m long in a private test scene, viewed with the East camera offsets. The length is **chosen** to hold check 9's 57 m bay. Milestone 2 adds bus, waiters, crate, cyclist, claim and advance, all as test bodies. Milestone 3 adds bay and island. Milestone 4 adds scan, flight and reload. None of these controls changes a normal save.

| View | Feet, x, y, z | Yaw, pitch | Eye |
|---|---|---|---|
| Ice | −413.739, 12.223, −623.480 | 2.03295, 0.48 | −409.888, 15.843, −625.398 |
| Village | −726.320, 14.604, −350.769 | 0.45666, 0.48 | −724.423, 18.223, −346.907 |
| Phillip | 186.852, 7.623, −728.912 | 2.06728, 0.48 | 190.634, 11.243, −730.962 |
| Columbia | −400.051, 11.441, −511.340 | 0.45713, 0.48 | −398.152, 15.061, −507.479 |
| Grass | −462.582, 14.426, −765.686 | −1.04365, 0.48 | −466.300, 18.046, −763.522 |
| South | 145.800, 0.909, 155.385 | 1.19431, 0.48 | 149.801, 4.529, 156.967 |

Wide views look from 20 m above and 10 m south of a pad centre, with yaw 0 and pitch atan(20 / 10) = 1.107149. Ice wide is at (−415.51,32.28,−612.54), Village wide at (−727.63,34.59,−342.35), Phillip wide at (185.09,27.69,−717.97) and Columbia wide at (−398.69,31.41,−504.24). The curb spec's East view has feet (78.829,4.42316,−300), eye (74.527075,8.042789,−300), yaw −π/2 and pitch 0.48.

### Checks

1. **Milestone 1, normal view.** Clear, minute 780. Record Ice at 0 s, Village at 1 s and Columbia at 2 s. Require concrete across the boulevard, square ends, a joined walk and no grass through the slab. At 3872 probe `s` = 1, 3, 5, 7 and 9 at 1.0 m inland. The current data gives code 3 at the first and lawn code 1 at the other four. Expect code 3 at all five. At 1096 the same five probes now give code 1 and must become 3. The front 1.5 m at 3872 is already concrete and must join the pad without a gap. Pad heights must lie on the straight line between the curb seam and walk edge within 1 mm. Compare each clear picture with its aerial at the same outline. Ends must agree within 0.5 m along the curb.

2. **Milestone 1, wide view and joints.** At 0, 1, 2 and 3 s record Ice, Village, Phillip and Columbia wide. Expect lengths 9.9, 9.0, 10.0 and 15.0 m, each within 0.05 m of its ledger row. Require 5, 5, 5 and 8 panels along them, from 9.9 / 2, 9.0 / 2, 10.0 / 2 and 15.0 / 2 rounded up. Phillip must show curb, 0.7 m strip, cycle path and shelter slab in that order. The path at 3889 is under concrete today, so its patch must be replaced first. If the path owner has not moved the path, expect the report about the strip instead of a 0.7 m strip. On the test strip show slabs of 2.00, 2.01, 1.99 and 26.4 m at 4, 5, 6 and 7 s. Expect 1, 2, 1 and 14 panels. No joint may rise over 1 mm above the slab.

3. **Milestone 1, walking.** Start at Ice, still. At 0 s hold W for 1.5 s, release and coast until 2.0 s. The present walker travels 2.8414 m in this trial. It starts 2.10 m from the curb line and ends 0.74 m inland at (−416.282,−622.213). Today it touches the curb at 0.97 s and lawn at 1.26 s. Through `groundContactChanged` expect road, curb and then pad, one step up, no jump and no grass footstep. Repeat from the pad towards the road with yaw reversed. Repeat, release W at 0.10 s and send `clear`. Expect about 0.16 m of travel, no later movement and no curb strike. Allow 0.01 m, or compare with a flat run if the controller has changed.

4. **Milestone 1, grass and failure.** Clear, Grass view at 0 s. Stop 3865 must keep lawn, code 1, behind the curb and its asphalt path, code 5, from 4 m inland. Run the check 3 input there and expect 2.841 m of travel, ending on code 1 at (−460.126,−767.115). A start 2 m further along, opposite the pole, is stopped after 2.42 m. The next steps need milestone 1's extended `stageGround` and fault control. At 5 s submit a private 3872 revision whose fitted outline overlaps the curb top by 0.10 m. At 6 s inject a duplicate slab. At 7 s withhold its walk revision. Expect two named refusals, then `padFailed` after 45 s with the first accepted slab still drawn and solid. Release the late result at 53 s. It must do nothing. Retry at 54 s and expect one ready event.

5. **Milestone 2, bus on the pad.** Ice view and Ice wide, Clear. No bus serves this stop today and none lowers, so milestone 2 supplies a test bus with the parked coach's shape and the fleet spec's step heights. On the game's curb the pad runs from (−413.597,−617.969) to (−417.608,−627.041). Put the stopped 12.19 m bus with its middle at (−415.358,−625.582), facing (0.404,0.915), with its axis 1.468 m from the curb. The requested front door is s = 2.580 and the accepted one 2.397. Expect a 0.183 m correction. The openings must cover 1.823 to 2.971 m and 8.652 to 9.800 m, both inside 0 to 9.9 m. At 1 s command lowering. At 2.5 s the front step is 0.254 − 0.120 = 0.134 m and the rear 0.305 − 0.120 = 0.185 m, within 0.005 m. At 3 s request boarding and expect both doors allowed. Repeat raised. Expect refusal at 0.356 − 0.120 = 0.236 m.

6. **Milestone 2, short and low stops.** Use milestone 1's test strip, with a normal follow camera and one overhead camera. Set pad lengths 7.9, 8.176, 8.177 and 9.0 m, one every 2 s, with target s = 1.06. Expect front only for the first two and both doors for the last two. Set curb heights 0.120, 0.045, 0.015 and 0 m from 8 s, one every 2 s. Lowered front steps must be 0.134, 0.209, 0.239 and 0.254 m. Allow an ordinary step and the ramp only for the first. Refuse both at the other three. At 16 s ask for a target 1.51 m outside its range. Expect a refusal. At 1.50 m expect a correction.

7. **Milestone 2, people and obstruction.** Ice view and Ice wide, seed 713. Put four test waiters of 0.30 m radius 5 m behind the pad and call `waiting` at 0 s. The adapter walks each one to its returned place at 1.2 m/s. The corrected landing covers s = 1.597 to 3.197. Expect places at s = 1.197, 0.397, 3.597 and 4.397, all 1.30 m inland. By 12 s all four must stand there on hard ground, with 0.10 m between the nearest bodies and the landing. At 13 s place the player still in the landing at (−415.481,−619.757), facing the road at yaw −1.15454. At 14 s bring the test bus to `boarding`. Expect the front ramp to stay in and no body to move through the player. At 17 s hold S for 1.5 s, which takes the player to about 3.84 m inland. Once the player is clear, expect the landing to open once. Repeat, place a 1 m crate at the rear door and expect only that door to be blocked. Cancel the bus halfway and expect all claims to clear with riders still in place.

8. **Milestone 2, wet cycle path.** Rain, minute 1260, Phillip and Phillip wide. Place two riders on the shelter slab and one cyclist 15 m up the path. At 0 s report a stopped, lowered bus at 3889. All of these are test adapters, because nothing rides or controls this path today. Expect a split landing, `crossesCyclePath` true and nobody waiting on the path. Hold and release the cycle owner at 2 and 8 s. Riders must cross only while it is held. If that owner is absent, keep riders behind the path and report it. The strip must stay visible under the present street lights without glowing.

9. **Milestone 3, bays.** Clear. Record East at 0 s, South at 1 s and a wide view from 30 m above and 15 m south of (143.94,154.65) at 2 s. Require present hatch, lettering, shelter and curb taper with no duplicate paint. The South Campus Hall and Davis Centre records must match the `bays` rows, 64.3 and 126.2 m at full depth. The two band lengths are 2101 − 2035.8 = 65.2 m and 188.5 − 124.3 = 64.2 m. At 3 s use the strip fixture with the stop 2785 bay, which is 57 m long: 16 m entry, 31.5 m flat, 9.5 m exit and 3.3 m recess. Insert one, two and three 12.19 m buses at 1 s intervals. Expect accepted, accepted and refused. The required lengths are 12.19, 26.38 and 40.57 m. Remove the first bus. Occupancy must clear only after its last wheel leaves the exit taper. Then open the `?shift=1` game and drive the duty to 2515 and 2519. Expect the same stops, fares and door commands as `tests/bus-duty.test.mjs`, and each waiting rider's soles within 0.02 m of the ground.

10. **Milestone 3, island and terminal.** On the strip fixture build a 9.8 × 2.8 m island with a 3.0 m path behind it and two marked crossings. Use one follow view and one view 20 m above. Walk W for 1.5 s on and off through a crossing. Require continuous support and no contact outside the marked edge. Then record the stop sign spec's 1262 platform views in Clear. Probe the bus lane 1, 2, 3 and 3.8 m from the platform edge at terminal u = 21 and 41. Expect the existing drawn concrete, 2.42 m joints and ground code 3. All four probes give code 5 today. At 5 m from the edge expect asphalt, code 5. No platform, parked coach or tactile plate may move by more than 1 mm from the saved baseline. Leave out the route 13 coach at 1262, which drives 23 m on its timetable.

11. **Milestone 4, both cities.** Clear, with Village and Columbia wide as visible controls. Scan the source files, pages and all 1,568 called IDs. Expect 521 + 1,047 = 1,568 and 1,340 + 228 = 1,568. Require zero duplicate active slabs, missing results, bays without evidence or inferred rows without a label. In the present map expect 69 called results. Check the second-reader sample. Load pages in forward and reverse order and expect identical IDs, outlines, wear and joints. Give a test stop a move on 7 September 2026 and call `stopPad` with `when` one second before and after it. The harness date stays the same. The service must change and the old slab must remain.

12. **Milestone 4, distance and movement.** Clear, then Rain at minute 1260. At 0 s start over the 2531 pad centre, (−398.69,−514.24), at 150 m above and 75 m south, looking down at 1.107149 rad. Descend to 20 m above and 10 m south in 10 s, then return in 10 s. Pin weather, grass motion and traffic. Compare the normal and full ground at every frame. Differences must be at most 2 out of 255. Require no visible pop, lost pad, open edge, flicker or late collision. Then drive the curb spec's stock sedan over the 3872 pad at 2 m/s. Expect the curb item's four wheel contacts, its normal curb impact and no wheel below the slab. Today's `Driving` samples only two points along the car's centre line, so this needs the curb item's wheel contacts first.

13. **Milestone 4, performance and restart.** Use East, Ice wide and Columbia wide, both weathers. Warm for 10 s, then record 600 frames with the item on and off in alternating order, three times. Every median pair must add at most 0.3 ms and every 95th percentile at most 0.5 ms. These limits are **chosen** as small changes against the curb spec's recorded Ring baseline of 31 ms median and 51 ms p95, which was timed with other work running. This item has not been timed. First compare off with off. If those medians differ by more than 0.3 ms, use 2,400 frames before judging. Require zero added draw calls, at most 160 triangles per stop, 1,536 per tile and 70,656 bytes of present-map records. Stop the feature during loading, stop it again, restart it and restore a lost graphics context. Expect one active slab per ID and no remaining claims. Save and reload with the test bus at 3872. The test bus is not saved, so expect the pad, no bus and no claim. Place it again and expect one landing only. Run every named regression test.

## Out of scope

- Shelters, benches, bins, advertising, heat and shelter lights belong to `bus-shelters-and-stop-amenities`.
- Poles, flags, timetables and stop numbers belong to `bus-stop-signs`, and calls and routes to `grt-network-and-timetables`.
- Bus bodies, lowering, ramps, doors and bike racks belong to `grt-bus-fleet`. Queues, boarding order and late runners belong to `bus-stop-boarding-behaviour`.
- General sidewalks, curbs, road lanes, cycle tracks, tactile plates and station platforms stay with their own items.
- BUS ONLY lettering, hatching and bay lines belong to `lane-and-road-markings`. Traffic priority and merging belong to the traffic owners.
- Snow piles, clearing schedules and salt belong to winter items.
- ION platforms, GO-only stops, school bus zones, taxi stands and stops outside both cities are excluded.
- This item adds no planned pad before evidence or an effective stop change supports it. It does not extend the playable map.
