# Waterloo Spur freight and tourist line

## Summary

The Waterloo Spur is the old branch railway from Kitchener to Elmira. ION shares its middle. This item builds the two ends that ION does not use: 3.02 km from Erb Street south to the main line at Kitchener station, beside the Spurline Trail, and 1.32 km from Northfield station north to the city limit, with 0.68 km more beyond it so the view does not stop.

The track is a single line of short bolted rails on dark, uneven timber ties in thin, weedy stone. It runs through the pavement of Waterloo Public Square and over 23 crossings to Kitchener. In the north stand the tourist railway's asphalt platform and a siding with an orange track machine.

The item also publishes the path, speed limits, stopping places and rail joints that the freight and tourist trains follow, and reports people who walk on the track. It does not build the trains.

## References

I read these sources on 24 December 2026. The aerial images are private references. Never ship them or trace them into a texture.

| Source and date | What it shows | What to take |
|---|---|---|
| [City of Waterloo aerial archive, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), spring 2026, 0.10 m pixels | Both ends from above, to S1,700 in the south and past N2,000 in the north | True track centre, ties, pavement edges, platform, frame, siding |
| [City of Kitchener 2026 aerial](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer) | S1,300 to the junction | The same for Kitchener |
| [Ontario lidar ground model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer), 0.5 m grid, flown mostly in 2018 | Ground heights | Grades, banks and ditches |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), data of 24 December 2026, 09:23 UTC, ODbL | Track ways, crossings, equipment, platform, city limit | Alignment and equipment. Credit the contributors |
| [Canadian Transportation Agency decision 28-R-2023](https://portail-portal.otc-cta.gc.ca/en/decisions-determinations/28-r-2023), 14 March 2023 | Freight limit of 10 mph, about four trains a week, a working window of about 23:00 to 05:00 five days a week, and an order to stop waiting at the derail at mile 1.53 by 27 April 2023 | Freight speed, stops and hours |
| [Waterloo Central Railway contact page](https://waterloocentralrailway.com/contact) | Passenger trains 06:00 to 23:00, CN freight 23:00 to 06:00 | Who may run when |
| [Heritage Hopper timetable](https://waterloocentralrailway.com/train-rides/heritage-hopper/) | Platform at 90 Northfield Drive West. Three trips a day, two or three days a week, from April to October | Terminal use |
| [Rules Respecting Track Safety](https://www.railcan.ca/wp-content/uploads/2017/05/Rules-Respecting-Track-Safety-Dec-15-2021.pdf), 15 December 2021 | Class 1 track: freight 10 mph, passenger 15 mph. At least 5 sound ties in 39 feet | Speed class and limits on rough track |
| [Trackside Treasure of a Spur night run](https://www.traingeek.ca/wp/?p=13826), photos of 10 November 2022 | The train runs between two buildings, and the conductor walked ahead of it over King Street | The King Street stop |
| [Waterloo Spur](https://en.wikipedia.org/wiki/Waterloo_Spur) and [Spurline Trail](https://en.wikipedia.org/wiki/Spurline_Trail) | Route and history | Context |
| [Metrolinx timber tie specification](https://assets.metrolinx.com/image/upload/v1738378429/Images/Metrolinx/Timber_Tie_Specification.pdf), September 2024 | Main-track ties are 178 × 229 × 2,591 mm, treated with creosote | Tie size and dark brown colour |
| [Railway Safety Act](https://laws-lois.justice.gc.ca/eng/acts/R-4.2/page-6.html), section 26.1 | Nobody may enter railway land without lawful excuse. Read only in search results | Walking on the track is an offence even with no fence |
| [ION corridor spec](ion-dedicated-corridor.md), [terrain spec](city-terrain-elevation.md), [chain-link spec](chain-link-fences.md) | Neighbour specs | Trespass rule, heights and fences |

`railway-track-kit` and `rail-level-crossings` have no spec yet, so I worked from their wishlist entries.

**What today's game has.** Nothing of this line is drawn. `lineOfRail` in [src/rail-line.ts](../../src/rail-line.ts) skips every way named `Waterloo Spur`, and `transport` in [src/site.ts](../../src/site.ts) skips every rail line. `public/assets/campus.json` holds the two ways S0 to S223. No part of the line lies inside the playable edge, `insideWorld`. S0, the nearest point, is 17.3 m outside it. The game draws ION's rails up to 171 m past the edge, so the ground of S0 to S170 is visible from Erb Street. ION's northern track ends at (1,503.94, 652.49), beside S117. Under the Spur's centre the ground has surface codes 2 and 5 (gravel and asphalt), where the real line is all pavement after S40.5.

## Player experience

I walk the Spurline Trail south from Uptown. Six metres to my right lies the railway, across a strip of grass. The ties are almost black and never evenly spaced. Every few metres two rails meet at a bolted plate. At each street the rails sink into the pavement.

In Kitchener the trail follows a wall uphill, the line cuts across Weber Street at a slant, bends hard round the corner of a building past Breithaupt Street and joins the main line.

At night a long train of tank cars comes at the pace of a slow cyclist. At King Street it stops, and somebody walks ahead of it over the road.

At Northfield a plain strip of asphalt beside a rusty track is the tourist terminal. North of Randall Drive an old orange machine rests on a siding behind a warehouse.

**A good version** reads at a glance as an old branch line next to ION's new one.

**A bad version** repeats one tie like a ruler, leaves the rails 15 cm proud of a street, puts a fence between trail and track, ends the track in the air or runs trains at ION's speed.

| Action | Rule |
|---|---|
| Walk, cycle or drive over a crossing | Lawful. No event. Rails lie flush |
| Step across the track between crossings | Possible everywhere. The strip is 5.0 m wide, so at a 1.93 m/s walk it takes 2.6 s and nothing is recorded |
| Walk along the track | Possible. After 3.0 s it is a stay that witnesses can see |
| Walk on ties and stone | Normal speed, with a `paving` footstep and no tripping. Rails have no collision |
| Drive onto the track | Allowed where the slope allows. `src/driving.ts` refuses a rise above 0.64 m in 2.72 m |
| Stand on the terminal platform | Lawful at any hour |
| Stand in front of a train | The train owner decides braking and contact |

## Behaviour and numbers

### How positions are written

A **station** is a distance in metres along the OpenStreetMap track. **S** stations start at the switch west of the Square where the Spur leaves ION, at (1,387.36, 640.03) metres east and south, and grow toward Kitchener. **N** stations start where the Spur leaves ION south of Northfield station, at (−49.16, −2,904.49), and grow toward Elmira. An **offset** v is metres to the right of somebody facing the way the stations grow, so negative numbers are to the left.

| Run | From | To | Length | Built as |
|---|---|---|---:|---|
| South | S0 | S3020.2 at (4,186.96, 1,471.82), switch in the Guelph Subdivision | 3,020 m | Full detail |
| North, in the city | N0 | N1320.4 at (−592, −4,107), city limit | 1,320 m | Full detail |
| North, beyond | N1320.4 | N2000 at (−846, −4,736), past King Street North | 680 m | Full detail, not walkable |
| Rest of the line | N2000 | N11173.6 at (−766, −13,717), end of track in Elmira | 9,174 m | Centre line only, for trains and the horizon |

Waterloo and Kitchener meet at S1705.2.

The ways are 39971853, 421340535 and 34850112 in the south. In the north they are 39971896, 1326383975, 868483294, 40736582, 40736585, 40736609, 86980640, 385348611, 40736579, 868483295, 40736593 and 40736611.

**True centre.** The mapped line is up to 1.75 m off the rails in the 2026 images. Shift it by the offsets below, written `station:metres`, linear between entries, then smooth over 20 m. I found the rails every 20 m by matching a pair of lines 1.505 m apart, and looked at each result. Treat each value as ±0.3 m, and as ±0.5 m in the street at S190–290 and S2810–2850 and beyond N1650. Every offset v starts from the shifted centre.

```text
S 0:0 30:-0.15 70:-1.1 170:-1.4 290:-1.2 330:-0.6 390:-1.05 610:-0.45 690:-0.65 750:0 790:-0.3 810:0.2 870:0.3 990:-0.4 1050:-0.2 1070:-0.55 1110:-0.25 1190:-0.4 1210:-1.1 1270:-1.75 1310:-1.2 1450:-1.4 1490:-1.05 1530:-1.25 1550:-0.85 1630:-1.2 1690:-0.45 1730:-0.95 1990:-1.7 2210:-1.35 2350:-0.75 2570:-0.25 2690:-0.4 2790:-1.25 2830:0 2850:0 2857:-0.7 2870:-1.15 2950:-0.15 2970:0.6 2990:-0.1 3010:-0.2 3020:0
N 0:0 10:0.15 230:-0.05 258:-0.3 276:0.7 298:1.6 320:1.5 470:-0.25 830:-1.4 870:-0.65 1010:0.4 1590:-0.75 1710:-0.3 1730:-0.35 1770:-1.15 1790:-1.3 1830:-0.75 1890:-1.1 1910:-1.45 1930:-1.35 1970:-0.2 2000:-0.6
```

**One stopgap.** Two of ION's wire poles in today's map stand 1.66 and 1.72 m from this centre, near S62 and S93.5, inside the space of a car. Until ION's poles are rebuilt, add −0.5 m from S50 to S105 in the live map, eased to zero at S30 and S125. That leaves a car 2.16 − 1.625 − 0.142 = 0.39 m and 0.45 m.

The sharpest curves are about 245 m radius at S100 in the Square and about 150 m at S2940, before the junction. Both are good to about 20%.

### Heights

The **bed** is the surveyed ground between the rails, in metres above the game's 330 m datum. The top of the rail lies 0.15 m above it on open track and level with the pavement at crossings. The 0.15 m is chosen: a rail 0.152 m high on ties sunk flush in the stone.

| S | Bed | S | Bed | S | Bed | S | Bed | N | Bed | N | Bed | N | Bed |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | −7.59 | 800 | −5.17 | 1600 | 4.04 | 2400 | 8.31 | 0 | 7.54 | 800 | 9.57 | 1600 | 11.97 |
| 100 | −7.65 | 900 | −4.30 | 1700 | 5.21 | 2500 | 7.52 | 100 | 7.77 | 900 | 9.51 | 1700 | 12.44 |
| 200 | −7.45 | 1000 | −2.90 | 1800 | 5.97 | 2600 | 6.36 | 200 | 8.23 | 1000 | 9.50 | 1800 | 12.76 |
| 300 | −7.90 | 1100 | −1.22 | 1900 | 6.49 | 2700 | 5.21 | 300 | 8.66 | 1100 | 9.64 | 1900 | 12.49 |
| 400 | −8.03 | 1200 | 0.03 | 2000 | 7.05 | 2800 | 4.56 | 400 | 9.51 | 1200 | 10.09 | 2000 | 12.00 |
| 500 | −7.94 | 1300 | 0.61 | 2100 | 7.37 | 2900 | 5.18 | 500 | 9.89 | 1300 | 10.67 |  |  |
| 600 | −6.82 | 1400 | 1.50 | 2200 | 7.80 | 3000 | 5.15 | 600 | 9.77 | 1400 | 11.17 |  |  |
| 700 | −5.93 | 1500 | 2.80 | 2300 | 8.19 |  |  | 700 | 9.69 | 1500 | 11.56 |  |  |

Take a height every 2 m and smooth over 20 m, as the ION corridor does. The steepest 40 m is 1.93% at S935 in the south and 1.07% at N1590 in the north. Reject a build steeper than 2.5%, chosen as a small margin.

In today's map the ground at S50 is −7.12 m, 0.4 m above the survey. From S0 to S170 keep today's ground height, because ION's rails beside it are fitted to it. Change over when `city-terrain-elevation` replaces that ground.

**Beside ION.** Today `src/rail-bed.ts` draws a stone shoulder 2.82 to 2.97 m wide on each side of ION's northern track. From S0 to S40.5 start the Spur's stone at the edge of that shoulder, and clip each Spur tie 1.30 m from ION's centre, chosen so that two ties never overlap.

### Where the track is open and where it is paved

These runs come from the images, within 0.5 m.

- **South, paved (18 runs, 622 m):** S40.5–277, 311–332, 472.5–476.5, 590.5–615.5, 798–817, 961–981, 1070–1108, 1181–1210, 1484–1503, 1747.5–1753.5, 1978.5–2001, 2366–2385, 2404.5–2409, 2446–2502, 2511–2517, 2553–2580, 2680.5–2702 and 2806–2854.
- **North, paved (6 runs, 100 m):** N197.5–235, 273–276, 834–853, 1445.5–1448.5, 1620–1643.5 and 1980–1994.
- **Open track** is everything else: 2,398 m in the south and 1,900 m in the north to N2000, of which 1,261 m is inside the city.

| Crossing | Station | Equipment today |
|---|---:|---|
| Waterloo Square driveway and two paths | S47, S69, S110 | Gates, lights, bells |
| King Street South | S223 | Road signals only |
| Hughes Lane | S272 | None |
| Regina Street South | S321 | Signs |
| Laurel Trail | S474.5 | None |
| William, Allen, John | S601, S808, S970 | Signs |
| Union, Moore, Roger | S1085, S1197, S1493 | Signs |
| Trail link | S1750 | None |
| Guelph Street, Wilhelm Street | S1989, S2377 | Signs |
| Trail at Weber | S2407 | None |
| Weber Street West | S2479 | Half gates, lights, bells, overhead arms |
| Trail at Weber, south side | S2514 | None |
| Louisa, Wellington, Ahrens, Breithaupt | S2569, S2691, S2823, S2841 | Signs |
| Northfield Drive West | N216 | Full gates, lights, bells |
| Terminal trail | N274.5 | Trail signs |
| Randall Drive | N841 | Signs |
| Benjamin Road Trail | N1447 | Trail signs, outside the city |
| Farmers Market Road, King Street North | N1631, N1987 | Signs, outside the city |

`rail-level-crossings` owns the panels, and `rail-crossing-signals-and-gates` the equipment. This item gives them the run, width, skew and rail height. The images show concrete panels at Northfield, Allen, John, Union, Moore, Roger, Guelph, Wilhelm, Louisa and Wellington, black rubber at the terminal trail, the Benjamin Road Trail and the sidewalks of Randall Drive and Farmers Market Road, and rails straight in asphalt at the rest.

**Paved track.** The rail head lies within ±5 mm of the pavement. The gap inside each rail is 64 mm wide and 48 mm deep, both chosen. The Square and King Street, S40.5 to S277, have no visible tie or joint.

### Ties

| Run | Kind | Spacing |
|---|---|---|
| S0–40.5, N0–197.5, N235–273, N276–288 | Concrete, new in 2017 to 2019 | 0.610 m, measured at four places from 0.608 to 0.616 m |
| All other open track | Timber, 178 × 229 × 2,591 mm | Uneven, see below |

I measured the spacing of the timber ties at 36 places over 40 m each. It runs from 0.503 to 0.638 m, with a middle value of 0.558 m. Lay them by panels of 11.887 m, which is the 39-foot length of a classic short rail. Each panel has a whole number of ties:

| Ties in the panel | Spacing | Share |
|---:|---:|---:|
| 23 | 0.517 m | 22% |
| 22 | 0.540 m | 25% |
| 21 | 0.566 m | 33% |
| 20 | 0.594 m | 7% |
| 19 | 0.626 m | 13% |

The mean is 23 × 0.22 + 22 × 0.25 + 21 × 0.33 + 20 × 0.07 + 19 × 0.13 = 21.36 ties, or 0.5565 m. Then move each tie by a random ±30 mm along the track, turn it by ±1.5° and shift it sideways by ±40 mm. These three ranges are chosen. The smallest gap is then 0.5168 − 0.060 − 0.229 = 0.2278 m, so ties never touch. Bake the result with seed 713, so every visit shows the same ties.

Timber ties come in four conditions, all chosen: 55% dark and weathered, 25% grey and split, 15% rotten with one broken end, and 5% new and pale brown. Never place more than two rotten ties in a row, and keep at least 5 sound ties in each panel, which is the Class 1 rule. With at least 19 ties and at most two rotten in three, a panel keeps at least 19 − 13 = 6.

The expected counts are 2,358 / 0.5565 = 4,237 timber and 66 concrete ties in the south, and 1,652 / 0.5565 = 2,969 timber and 406 concrete ties in the north to N2000. The timber counts are good to 2%.

### Rails and joints

- **Section:** 152 mm high, 140 mm wide at the base and 70 mm at the head, the size of common 100-pound rail. Chosen.
- **Joints:** on timber track, one every 11.887 m on each rail. Left-rail joints are at S277 + 11.887 i and N288 + 11.887 i. Right-rail joints are 5.944 m further on. Leave out any joint inside a paved run. That gives 195 + 201 = 396 joints in the south after S277 and 140 + 137 = 277 in the north to N2000.
- **Joint parts:** two bars 0.61 m long with four bolts and a gap of 3 to 9 mm between rail ends. Chosen.
- **Low joints:** each joint sinks 6 to 20 mm, 12 mm in the middle of the range, and rises back over 1.2 m on both sides.
- **Crooked track:** the centre wanders sideways by up to 12 mm over 15 to 25 m.

The last two ranges are chosen, far inside the Class 1 limits of 76 and 127 mm. At 20 mm a car leans 20 / 1,505 = 0.76°. The rail, train path and joint list must use the same numbers.

- **Shine:** a bright band 25 mm wide on the southern rail heads and 40 mm in the north, where tourist trains also run. The rest of each rail is brown rust. Chosen.

### Ground beside the track

Middle values from the survey, in metres above the bed, at offsets v:

| Run | −12 | −9 | −7 | −5 | −3 | +3 | +5 | +7 | +9 | +12 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| S332–472 | 0.03 | 0.03 | 0.03 | 0.04 | 0.05 | −0.01 | 0.05 | 0.12 | −0.04 | −0.11 |
| S480–590 | −0.14 | −0.01 | 0.05 | 0.03 | 0.00 | −0.09 | −0.14 | −0.15 | −0.27 | −0.44 |
| S615–1700 | −0.03 | 0.03 | 0.09 | 0.08 | 0.04 | −0.06 | −0.24 | −0.18 | 0.06 | 0.26 |
| S1710–1980 | 2.23 | 2.01 | 0.51 | 0.35 | 0.27 | −0.09 | 0.14 | 0.45 | 0.55 | 0.56 |
| S2000–2360 | 1.28 | 1.06 | 0.24 | 0.18 | 0.11 | −0.28 | 0.37 | 1.54 | 1.95 | 2.02 |
| S2580–2806 | −0.14 | −0.13 | 0.10 | 0.09 | 0.04 | 0.06 | 0.02 | −0.05 | −0.08 | −0.07 |
| S2860–3010 | 1.36 | 1.38 | 1.17 | 0.82 | 0.03 | 0.02 | 0.08 | 0.14 | 0.21 | 0.22 |
| N240–820 | 0.89 | −0.03 | −0.10 | −0.20 | −0.19 | −0.29 | −0.50 | −0.48 | −0.25 | −0.30 |
| N860–1040 | −0.97 | −0.94 | −0.98 | −0.66 | −0.32 | −0.17 | −0.32 | −0.37 | −0.47 | −1.51 |
| N1060–1440 | −1.13 | −1.05 | −1.14 | −0.83 | −0.30 | −0.31 | −0.34 | −0.30 | −0.17 | 0.60 |
| N1450–1610 | −0.68 | −0.28 | −0.57 | −0.87 | −0.36 | −0.16 | −0.19 | −0.13 | 0.00 | 0.08 |
| N1660–1770 | −0.62 | 0.35 | −0.12 | −0.71 | −0.24 | 0.14 | 0.09 | 0.37 | 0.49 | 0.72 |
| N1780–2000 | −0.83 | −0.36 | −0.17 | −0.13 | 0.00 | −0.36 | −0.43 | 0.22 | 0.37 | 0.27 |

The table is a fallback. Use the surveyed offsets every 1 m out to 8 m on each side, and keep the finished ground within 0.15 m of them, the ION corridor's limit. Where a trail, road, platform, wall or building begins earlier, stop there with no step above 0.001 m.

A ditch at least 0.30 m deep runs along about 700 m on the right and 90 m on the left in the south, and 800 and 890 m in the north. The stone is level for 1.8 ± 0.3 m from the centre, read from the images, and then falls or meets grass.

**Places where the edge matters:**

- **Between two buildings, S235–269.** OpenStreetMap puts the left wall 2.3 m from the centre and the right one 4.8 m.  A car 3.25 m wide leaves as little as 2.33 − 1.625 = 0.7 m on the left, too tight for a person, and at least 1.8 m on the right. Read the walls from the building data and never move them.
- **The old station, S335–377,** has its wall 3.6 m to the left.
- **Laurel Creek, S455–468,** opens on the left beside the track in a walled channel and goes under it. `culverts` owns the pipe. Carry the bed over at its smoothed height.
- **The wall, S1785–1980,** rises up to 5 m on the left behind the trail. It is about 2 m high at v −9.
- **The Allen Building, S2851–2864,** stands to the right on the curve. Its nearest corner is 2.2 m from the centre in the image and 3.1 m in OpenStreetMap.
- **Forwell Creek, N1050,** passes under in a culvert with headwalls on both sides.

**Fences.** No fence stands between the trail and the track anywhere. Two stand on the railway side: S2732–2800 at v +4, along a parking lot, and S2866–2926 on a row of concrete blocks, at v +2.5 to S2900, +3 at S2915 and +5 at its end. Both are read from the image, within 0.5 m. Submit a height of 1.83 m as `inferred`, the least that CN asks for in the chain-link spec.

### The terminal

| Part | Value | Evidence |
|---|---|---|
| Platform | Asphalt, N279.5 to N316.0, so 36.5 m long, from v +1.5 to +4.4 | Image, ±0.3 m |
| Height | About 0.15 m above the bed, level with the rail heads | Lidar, N290 to N310 |
| Way in | The trail crossing at N273–276 and a 4 m stub at N280–284 out to v +7.8 | Image |
| Edge | 0.7 m of stone between rail and asphalt. No kerb, yellow strip, shelter or fence | Image |
| Stop mark | No wheel south of N282, chosen to keep the trail crossing 6 m clear | Chosen |
| Derail | N258, 24 m before the stop mark. An orange-yellow machine that reaches from the left rail to v +3 | Image and OpenStreetMap |

The platform is low, and its edge lies right under the side of a coach. `heritage-railway` brings the step boxes, staff and signs. The platform stays open and empty from November to March.

### Things beside the track

| Thing | Place | Description |
|---|---|---|
| Clearance frame, north | N825 | Two legs at v −4.1 and +3.9 and a white double beam 1.1 m wide, with a grey cabinet at v +8.4 |
| Clearance frame, south | S1520 | Grey, with a single beam. Legs at v −3.8 and +4.4 |
| Derail, south | S645 | Copy the northern one. Trees hide it in the image |
| Siding | Leaves at N1009 to the left, runs back toward Randall Drive, 143 m long, and ends at N864 at v −17 | Kit switch with a No. 9 frog. Switch stand on the left, seen in the image |
| Orange track machine | On the siding, N877 to N889 | 12.2 m long and 3.0 m wide at v −17, with a wedge at its south end. Probably a plough |
| Five rail stacks | N375–387 at v +6, N394–406 at +5, N406–418 at +8, N423–435 at +7, N455–466 at +8 | Flat red-brown stacks about 12 m long and 1.9 m wide in the grass, probably old rails |

A frame catches a load that is too tall before it reaches ION's wires. The beam's underside is 6.71 m above the rail, chosen as the usual 22-foot clearance. Offsets come from the image, within 0.4 m.

On the siding, a train on the main line is clear of a parked car once the two centres are 4.27 m apart, which is at N971. Nothing may be parked between N971 and N1009.

### How trains move here

This item publishes the rules, and the trains' owners follow them.

| Kind | Where | Limit |
|---|---|---|
| Freight | All of S and N | 4.47 m/s, 10 mph |
| Tourist train | N197.5 to N11173.6 | 6.71 m/s, 15 mph |
| Tourist train | N258 to N330 | 2.2 m/s, chosen |
| Tourist train | All of S | Not allowed. It lost that section after 2014 |
| Any train | King Street, S243 to S215 | 1.4 m/s behind a person on foot |

- **Freight hours** are 23:00 to 05:00 on five nights a week, with about four trips. `freight-trains-waterloo-spur` picks the nights.
- **Tourist hours** are 06:00 to 23:00. `heritage-railway` picks the trips.
- **Waiting.** Offer `yard` as the holding point of a freight train, and S650, 5 m before the derail, only for emergencies.
- **King Street.** A northbound freight stops with its front at S243, 10 m short of the sidewalk. The conductor needs 20 s to walk out, chosen. The front crosses at 1.4 m/s until S215 and speeds up again. A southbound train does the same from S205 to S233.
- **Braking and pulling away** use 0.15 and 0.10 m/s², chosen for a heavy, slow train.

A northbound freight front takes 3,020.2 / 4.47 = 675.7 s from S3020.2 to S0 without the stop. With it, braking adds 14.9 s, the wait 20.0 s, the slow 28 m 27.0 − 6.3 = 20.7 s and pulling away 10.5 s. The total is 741.8 s.

At 4.47 m/s one axle crosses a joint every 5.944 / 4.47 = 1.33 s, at 6.71 m/s every 0.89 s.

### Closed ground

Use the ION corridor's states.

| State | Where |
|---|---|
| `public` | Paved runs, the platform and its stub, even inside the 2.5 m |
| `closed` | Open track from v −2.5 to +2.5 |
| `outside` | Everything else, including the trail |

The closed ground makes 18 pieces in the south from S277, and 3 in the north to the city limit. Two more, S0–40.5 and N0–197.5, lie beside ION.

**A stay.** Copy the ION corridor's rule. A person on closed ground first has a private stray. It becomes a stay after 3.0 s, or at once if they came over or through a fence. That spec's 5.0 m trigger cannot happen in a strip 5.0 m wide. A stay ends 1.0 s after they leave and has the same fields as an ION stay. All this ground lies outside today's playable edge, so until the map grows only the test scene can show a stay.

At the start, and then every 30 s up to 10 times, call `perception.emit` with `world: 'waterloo'`, `revision: 0`, `action: 'rail-trespass'`, `owner: 'waterloo-spur-line'`, `time` equal to `frame.elapsed`, `required: ['torso']`, `place` set to the piece's ID, and the same `torso` and `face` points as the ION corridor. `serial` starts at 1 each session and rises by 1. A perception event has no field for a notice, so keep `notice: 'none'`, or `sign` once `warning-signs` has a sign at an end of that piece, in the stay only. This item starts no call and changes no score.

**ION first.** Where `ionAt` calls a point `closed`, ION's owner reports the person and this item stays silent. Nobody has two stays.

## States and edge cases

- **Loading.** World streaming waits for every provider's `stage` before a move and before the game opens. So `stage` returns at once, and the page is built in private and published in one call if it is still live. Until then the page has no track. Its surface codes are baked at build time and show from the start. Never show rails without their stone or a platform without its path.
- **Late or failed page.** World streaming's 45 s limit covers only its own files, so give this item's file the same limit. After it, leave the page without track, report `spurFailed` once with the page and reason, and offer `retry`. Never throw from `stage`: an error there stops the whole move, and at registration it removes the provider without a message. Ignore a result with an old revision.
- **Failure while running.** `setup` never waits for a file and never throws because of one, because an exception there stops the game. An error in `update` stops this feature and every feature that requires it for the rest of the session, so catch errors per page.
- **Track kit missing.** A missing ID in `requires` stops the game, so require the kit only once it is installed. Until then use the fallback under Interfaces.
- **Stopped and restarted.** Dispose removes every mesh, barrier and listener.
- **Crossing dug up.** Mark the run `blocked` and send `spurChanged`. Trains stop 30 m short, chosen.
- **A car or person on the track.** The train owner looks for obstacles.
- **Save and load.** Save the open stay and the state of the switch at N1009, nothing else. `accepts` checks only the outer shape, because a refused record is neither read nor replaced that session. On load close the stay with `cause: reload`, and open none until the person has left.
- **Clock jump and fast travel.** Close the stay at the time of the jump or trip.
- **Ragdoll or unconscious person.** Opens no stay. The 3.0 s start when they stand up. If `damage-model` sent a `resolved` event for them (`subscribe` delivers an array of events), caused by somebody else, at most 2 s before they entered, add `cause: pushed`.
- **Damage.** Rails and ties take no damage from people or cars. The platform, frames, derails, machine and stacks have collision. If a frame loses a leg, its beam falls and the run becomes `blocked`.
- **Snow, rain and leaves.** The weather owner covers the ground and sets how long rail heads stay bare after a train.

## Interfaces

Put code in `src/things/waterloo-spur-line/`, tools in `tools/things/waterloo-spur-line/` and exports in `public/assets/things/waterloo-spur-line/`. Require `world-streaming`, `placement-data`, `ground-surfaces`, `material-library` and `level-of-detail` from milestone 1. Add `perception`, `player-controller`, `damage-model` and `game-clock` in milestone 7. Add `railway-track-kit`, `rail-level-crossings`, `city-terrain-elevation`, `chain-link-fences` and `ion-dedicated-corridor` once each is installed.

### Provides

`ctx.get('waterloo-spur-line')` offers:

- `spurRuns()`, both runs with stations, end frames, surfaces, sources and revision. An end frame holds position, height, direction and gauge.
- `spurSection(run, s, revision)`, the centre, rail heights, surface kind, ground offsets and walls at one station. It returns null for a stale or outside station.
- `spurAt(x, z)`, the run, station, offset, state and piece at a point.
- `spurRoute(kind)`, the path for `freight` or `tourist` as ordered pieces with speed limits and holding points. Between N0 and S0 the freight route names ION's runs from `ionRuns()`.
- `spurPose(run, s)`, the position and direction of a wheelset, with low joints and crooked track.
- `spurJoints(run, from, to)` and `spurTies(run, from, to)`, in station order.
- `spurTerminal()`, the platform outline, stub, stop mark and free places for signs and benches.
- `spurSwitches()`, the switches at S0, N0, N1009 and S3020.2, with frog numbers and lead.
- `spurClearance(run, s)`, the free width on each side of a car, and `refuge` where 0.90 m remains, chosen for a standing adult.
- `spurStays(filter)`, `spurReady(keys, revision)`, `retry(key)`, `coverage()` and `stats()`.
- `observe(filter, fn)` for `spurChanged`, `spurFailed`, `stayBegan` and `stayEnded`. Send each once after the change, and call each listener in its own `try`.

### Uses

- **Railway track kit.** Give it the centre line, heights, ties, joints, rail section and surface runs. It draws all track parts. Ask its owner for three things its wishlist entry does not name: single ties with condition and turn, joints with a dip, and a rail section per run. Until the kit ships, draw them in `src/things/waterloo-spur-line/track.ts` with the `Batch` boxes and quads that `rails` in [src/rail-bed.ts](../../src/rail-bed.ts) uses, and delete that file when the kit registers.
- **Rail level crossings.** Hand over each paved run. Until it ships, draw a flat strip of the listed material 3.0 m wide, with two rail heads and two dark gaps, and no hump.
- **World streaming.** Register one provider, `waterloo-spur-line`, in layer `props`. Do not draw through `site.add`: `CampusProps` shows such a cell of 56 m only within 182 m of the player and drops it beyond 211 m, so the line would end in view. Build one `Batch` mesh per page in this item's own group. For collision use `railPage(site, key, build)` from `src/things/world-streaming/rail.ts`, which collects a page in private and undoes it cleanly. The feature context has no `site`. Read it from `ctx.physics.streetActivity`.
- **Placement data.** Register family `runs`. It gives no support height outside `insideWorld`, so keep heights in this item's own rows.
- **Ground.** Add the surface codes as parts with `add` in `tools/things/ground-surfaces/corrections.mjs`: 5 for paved runs and 2 for stone. Neither `enable(false)` nor a missing file takes them away, because today's `stageGround` cannot change a code. Code 2 plays as grass, so make `floorType` in `src/sound.ts` return `paving` for this item's part IDs. Read `terrainAt` with kind `survey` and hand the finished strip to `stageTerrain` when the terrain item ships. Until then the live map needs no new heights. Never call `Ground.grade` from a feature, because it replaces every grade of the campus.
- **Materials.** Keep finish 46, the ballast of `rail-bed.ts`, for the stone. Bind `asphalt`, `concrete` and `metals` from the library. With `registerFinish`, add painted steel under `metals` and weathered creosoted timber under `wood`.
- **Perception, player controller, damage model and game clock.** Use `emit`, `onMotion`, `readMotion().generation` and `subscribe`, exactly as the ION corridor does.
- **Level of detail.** Call `registerPart` for the platform, frames, derails, machine and stacks, with a `proof` for each lower level.

### Who decides

- The Spur owns its rails wherever they are separate from ION's, and nothing where both share a rail. `ion-dedicated-corridor` owns the shared track, its fences and its drainage. Once that item ships, the stone of the two meets halfway between the nearest rails.
- `ion-street-running-track` owns ION's rails through the Square. This item owns the freight rails beside them and the pavement 1.8 m each side.
- `kitchener-rail-lines` owns the switch at S3020.2 and everything past it. Both use the same end frame. The trail's owner decides its edge.

### Items that depend on this one

- **`spurline-trail`** reads `spurSection` for the ground beside the trail and the crossings. The trail lies right of the track from S332 to S474, left to S2407, right to S2514 and then left. Its centre is 5 to 7 m from the track.
- **`rail-switches-and-signals`** reads `spurSwitches()`, derails and frames.
- **`freight-train-night-audio`** reads `spurRoute('freight')`, `spurJoints` and the crossings. Wheels squeal on curves under 300 m radius: S60–140, S440–460 and S2840–2990.
- **`early-industrial-factory-buildings`** reads `spurRuns`. I saw no factory siding in the south.
- **`freight-trains-waterloo-spur`** and **`heritage-railway`** read the route, pose and terminal. `ion-station-northfield` adds signs and benches at `spurTerminal()`.
- **`distant-terrain-horizon`** reads the centre line beyond N2000. **`map-edge-and-beyond`** turns the walker back at N1320.4.

### Today's code

- Leave `lineOfRail`, `Track` and `src/rail-bed.ts` alone.
- Keep the two `Waterloo Spur` ways in `campus.json`. `src/aerial.ts`, `src/reading.ts` and `src/park-pavilions.ts` draw every rail line of that file on maps.
- Add a `spurQA` getter to the `walk` object in `src/main.ts`, beside `groundQA`, filled only with `?qa`.
- Keep the wire poles of [src/rail-bed.ts](../../src/rail-bed.ts) at (1,419.24, 643.31), (1,448.40, 651.41) and (1,479.88, 651.75). Use the stopgap above to clear them.
- Keep these tests passing: `transit`, `stations`, `ion-crossing`, `ion-shift`, `travel` and `world-streaming` in `tests`.

## Coverage

| Part | Count | Data |
|---|---:|---|
| Track to N2000 | 3,020 + 2,000 = 5,020 m on 15 + 11 = 26 pages of 256 m | OpenStreetMap, shifted to the 2026 images |
| Track inside the two cities | 3,020 + 1,320 = 4,340 m on 23 pages | As above |
| Siding | 143 m | OpenStreetMap and image |
| Ties on the main line | 7,206 timber ± 2%, 472 concrete | Measured spacing |
| Joints on the main line | 396 + 277 = 673 | Panel rule |
| Crossings | 23 in the south, 3 in the north inside the city, 3 beyond | OpenStreetMap and images |
| Closed pieces | 21 of its own, 2 beside ION | Paved runs |
| Platform, frames, derails, machine, rail stacks | 1, 2, 2, 1, 5 | Images, and OpenStreetMap for one derail |

Today's map shows only S0 to S170, on pages 5_2 and 6_2, from inside the playable edge. Everything else lies outside `insideWorld`, where `walk.go`, the harness and world streaming refuse to go. Build it all, show it in this item's test scene, and publish each page when world streaming accepts it. This item does not enlarge the map.

`tools/things/waterloo-spur-line/audit.mjs` must list every run, crossing, joint, tie panel and object with its source, date and error, and name each inferred value, such as the rail weight, frame and fence heights, tie ages and the orange machine's type.

## Art direction

**Silhouette.** Two thin rails on a low, ragged grey-brown strip.

**Colour.** Middle colours in the Waterloo image are #867b70 for stone between the rails in the south, #91887c in the north and #7b7469 on the new part by Northfield. The Kitchener image is overexposed, so do not match it. Creosoted timber runs from #3a302a when dark to #7d746a when grey, and a new tie is #8a6f52. These three are chosen.

**Materials.** Stone of 20 to 50 mm, chosen, with fine dirt filling the gaps and thin grass at the edges. The machine is faded orange with brown rust and no readable name.

**Wear.** Split tie ends, plates sunk into the wood, brown stains below the rails. Render today's ION track at the Central Promenade crossing beside it.

**Detail with distance.** Only hidden faces, bolts smaller than one pixel and duplicate points may go. The picture must match full detail within 1 of 255 in each colour channel.

| Budget | One 256 m page | Worst live window of 9 pages |
|---|---:|---:|
| Ground strip triangles | 6,144 | 55,296 |
| Platform, frame, derail, machine and stack triangles | 14,000 | 28,000, since they stand on few pages |
| Fallback track triangles, without the kit | 60,000 | 540,000 |
| Own draw calls | 3 | 27 |
| Own textures | 0 MB | 0 MB |
| Packed data | 10 KB | 90 KB |

The longest page holds 297 m. At 2 m stations and 17 offsets the ground is 149 × 16 × 2 = 4,768 triangles. The fallback draws 534 ties of 36 triangles, 19,224, rails of 149 × 2 × 28 = 8,344, and 50 joints of 120, 6,000. Together that is 33,568. One station takes 17 × 2 + 16 = 50 bytes, so 149 of them take 7,450 bytes and all 2,512 take 125,600 bytes. All limits are chosen. None has been measured.

## Milestones

```json
[
  {"title":"Lay the freight rails through Waterloo Public Square","goal":"From Erb Street the player sees the Spur's own rails leave ION at a switch and run flush in the pavement beside the ION track, S0 to S170, with the full line's centre, heights and surface runs compiled from the sources."},
  {"title":"Build the old jointed track beside the Spurline Trail","goal":"In a new test loader for places outside today's map, show S1108 to S1705 with uneven timber ties, bolted short rails, thin stone, shallow ditches, clean crossings at Moore and Roger streets and the southern clearance frame."},
  {"title":"Join Uptown to the trail","goal":"Add S170 to S1108: King Street, the gap between two buildings, the old station, Laurel Creek, the derail and the crossings from Regina to Union Street."},
  {"title":"Finish the line in Kitchener","goal":"Add S1705 to S3020: the walled hillside, the slanted crossing of Weber Street, the tight curve past Ahrens and Breithaupt streets and the join with the main line."},
  {"title":"Build the tourist terminal at Northfield","goal":"Add N0 to N834: the track beside ION's station, Northfield Drive, the derail, the asphalt platform with its paths, the change from concrete to timber ties and the northern clearance frame."},
  {"title":"Reach the city limit, the siding and the fields beyond","goal":"Add N834 to N2000 with the siding, its switch and orange machine, Forwell Creek and the crossings beyond the limit, so the line runs out of sight and never stops in view."},
  {"title":"Give trains a slow path and the track its trespass","goal":"Publish routes, speed limits, the King Street stop, wheel poses and joints, prove them with a test car, and record people who walk along the track where witnesses can see."},
  {"title":"Cover and audit the whole line","goal":"Resolve every page, crossing, tie panel and object with its source, and finish loading, failure recovery, reduced detail and performance."}
]
```

## Acceptance checks

### Common setup

Nothing named `spur…` exists today. The numbers come from code, survey and images, not from a running game.

Milestone 1 delivers `node tools/things/waterloo-spur-line/check.mjs --check N --out DIR`. The `record` command of `tools/things/capture-harness/run.mjs` cannot run these checks, because a case is plain data and cannot call page functions. The script builds with `withViewBuild` from `tools/build.mjs`, serves with `tools/server.mjs` and opens `?qa` in headless Chrome with Metal on Ralph at 960 × 540, scale 1, with fresh storage. Like the harness's `run.mjs`, it adds `prime(case)` before loading, answers `**/conditions` with the case time and calls `settle(case)`. The case passes `validate` in `schema.mjs` and has `seed` 713, sky Clear, `when` `2026-10-06T13:00:00-04:00` and the pose EDGE-WALK. A check that changes `when` opens a new page. Then wait for `walk.things.ready`, `await walk.spurQA.ready()` and `await walk.materialQA.settled()`. `settle` leaves the game frozen. Where a check advances time, call `walk.update(1 / 60)` 60 times for each second, then `walk.render()`. After a call that loads a file, `await __take.drain()`, because `prime` batches fetches. The normal player stays at EDGE-WALK throughout.

`walk.spurQA` grows with the milestones:

- **Milestone 1:** `ready()`, `service()`, which returns the service of this item, `enable(on)`, `probe(run, s, v)`, `view(from, to, fov)`, `hold(key)`, `release(key)`, `fail(key)`, `advance(seconds)` and `level(n)`. `view` draws once from a fixed camera, set as `bridge.camera` as in `src/things/ground-surfaces/thing.ts`. `probe` returns height, code and sound. `advance` moves only this item's request clock.
- **Milestone 2:** `open(run, from, to)`, `go(x, z, yaw, pitch)`, `step(seconds, input)` and `close()`. `open` builds a separate test scene of up to 1,200 m. `src/main.ts` holds one fixed `Physics`, walker and camera, so the normal player cannot enter it. The scene makes its own `Ground`, `Plan`, `Physics`, `PhysicsService`, `Walker`, `PlayerController` and `Chase`, joined as in `src/things/player-controller/controller.test.mjs`, hides the live scene and draws through `bridge.camera`. Keep today's ION ways in its data, because `Physics` builds both ION tracks and fails without them. `Plan` sets campus grades and floors at fixed places, so call `ground.grade([])` after it and override `Plan.floor` and `Physics.height` with the scene's ground. Empty `Physics.outdoor`, which starts with campus railings. `step` moves this second player, and `close` disposes the scene and shows the live one. Physics stops a player outside a 1,300 m circle, so shift the run by whole 256 m pages until its middle is within 181 m of the circle's centre. `go`, `view` and `probe` take the real positions below and apply the shift. The scene holds this item's work, a flat strip for each trail and road, and plain boxes for buildings, unless their owners have shipped.
- **Milestone 7:** `car(kind, run, s)`, `drive(on)`, `person(x, z, yaw)` and `stays()`. `car` places a plain test car 3.25 m wide, 4.72 m high and 18.0 m long on two trucks 13.0 m apart, sizes chosen. `drive` moves it by `spurRoute` toward S0, starting at the limit. Live perception knows only the live map and its residents. In the test scene this item emits to `walk.perception.service()`, after `walk.perception.reset()` and `scene({isolated: true, light: 1})`, and `person` adds a witness there with `pin`. `step` also calls `advanceTo`. Notices are in `walk.perception.read().events`.

Yaw 0 faces north and a positive pitch looks down. A walk pose uses the chase camera, a wide pose a fixed camera with a 56° vertical field. EDGE-WALK stands on the Iron Horse Trail, inside today's playable edge. In today's data, read in Node, nothing solid stands there or blocks the line from the chase camera to any 10 m mark from S20 to S100. Nobody has looked through these cameras yet. If a tree hides the target, move the camera up to 10 m along its sight line and note it.

| Pose | Feet or camera (east, height, south) | Yaw | Pitch | Looks at |
|---|---|---:|---:|---|
| EDGE-WALK | feet (1,361.00, −6.99, 645.00) | −1.6171 | 0.06 | S55 |
| SQUARE-WIDE | camera (1,389.32, 6.41, 640.41) | −1.6833 | 0.1592 | S90 |
| SPURLINE-WALK | feet (2,592.37, 0.51, 792.36) | −1.7566 | 0.06 | S1290 |
| SPURLINE-WIDE | camera (2,557.24, 10.09, 793.78) | −1.6512 | 0.1265 | S1290 |
| GAP-WALK | feet (1,615.26, −7.44, 627.99) | −1.3184 | 0.06 | S268 |
| STATION-WALK | feet (1,718.68, −7.69, 610.76) | −0.9947 | 0.06 | S360 |
| STATION-WIDE | camera (1,700.58, 2.17, 610.98) | −1.3410 | 0.1627 | S380 |
| WALL-WALK | feet (3,159.45, 6.54, 969.97) | −2.2362 | 0.06 | S1890 |
| WEBER-WALK | feet (3,640.40, 8.43, 1,252.85) | −2.1950 | 0.06 | S2450 |
| WEBER-WIDE | camera (3,645.94, 22.20, 1,257.24) | −2.1501 | 0.2351 | S2475 |
| JUNCTION-WALK | feet (4,022.71, 5.00, 1,473.14) | −1.8278 | 0.06 | S2920 |
| JUNCTION-WIDE | camera (4,021.61, 18.87, 1,475.93) | −1.7660 | 0.1691 | S2930 |
| NORTHFIELD-WALK | feet (−152.73, 8.55, −3,161.04) | 0.7174 | 0.06 | N300 |
| TERMINAL-WIDE | camera (−146.85, 18.30, −3,128.48) | 0.4047 | 0.1731 | N300 |
| FRAME-WALK | feet (−382.24, 9.45, −3,631.31) | 0.1626 | 0.06 | N825 |
| SIDING-WALK | feet (−453.70, 9.10, −3,818.52) | −3.0493 | 0.06 | N960 |
| SIDING-WIDE | camera (−473.64, 25.53, −3,847.84) | −2.7937 | 0.21 | N960 |
| LIMIT-WALK | feet (−574.13, 10.33, −4,082.27) | 0.5773 | 0.06 | N1330 |
| LIMIT-WIDE | camera (−567.13, 24.45, −4,052.50) | 0.4285 | 0.1677 | N1340 |

Set the feet on the finished ground. Only EDGE-WALK and SQUARE-WIDE show the live map. All others need `open`.

### Checks

1. **Milestone 1, player view.** `await walk.go(1361, 645, -1.6171, 0.06)` and expect true. Beyond Erb Street a second track leaves the ION track and runs beside it, flush in asphalt. The two centres are 7.0 m apart at S60, 7.5 at S80 and 6.7 at S100, each ± 0.4 m. ION's own track ends beside S117, as today. No tie, stone or grass shows on the Spur after S40.5.

2. **Milestone 1, wide view.** Use SQUARE-WIDE with `view`. The rails curve left with no kink, and both rail heads show without a gap. `spurTies('S', 0, 40.5)` gives 40.5 / 0.610 = 66 ± 2 concrete ties. `spurSection('S', 100)` lies at (1,486.1, 648.8) within 0.3 m, stopgap included.

3. **Milestone 1, edge cases.** Read `probe('S', s, 0)` every 10 m from S50 to S170. Expect today's height within 0.02 m, which is −7.12 m at S50, −7.20 at S60, −7.46 at S100, −7.74 at S150 and −7.59 at S170, with surface code 5 and sound `asphalt` throughout. In a Node test, move a box 3.25 m wide and 4.72 m high along the centre from S0 to S115. It passes the pole near S62 at 0.39 ± 0.05 m and the one near S93 at 0.45 ± 0.05 m. Then call `enable(false)`, `hold('5_2')` and `enable(true)`. After `advance(44.9)` expect no event and no rails on that page. After `advance(0.2)` expect one `spurFailed`. Call `release('5_2')` and `retry('5_2')` and expect one set of rails. The baked ground does not change at any point.

4. **Milestone 2, player view.** Call `await spurQA.open('S', 1108, 1705)` and `spurQA.go` to SPURLINE-WALK. The track lies ahead on the right, 6 m away, with no fence before it. From S1250 to S1290 `spurJoints` gives left joints at 1251.7, 1263.6, 1275.5 and 1287.4 and right ones at 1257.7, 1269.6 and 1281.5, each ± 0.1 m, with a pair of bars at each. `spurTies` gives 40 / 0.626 = 64 to 40 / 0.517 = 77 ties there, and the same count shows in the picture.

5. **Milestone 2, wide view.** Use SPURLINE-WIDE. Rusty rails and dark uneven ties run straight between the trail and a shallow ditch. No two neighbouring panels of 11.887 m look the same. `probe` gives these heights within 0.15 m.

   | Point | Position | Expected |
   |---|---|---:|
   | S1280, centre | (2,621.97, 799.40) | 0.50 |
   | S1280, v +5, ditch | (2,621.84, 804.40) | −0.52 |
   | S1280, v −5, trail side | (2,622.10, 794.40) | 0.68 |

6. **Milestone 2, edge case.** With `step`, walk over Moore Street, Roger Street and straight over the open track at S1350, once each way, at 1.93 m/s. Nothing stops them and no step at a crossing exceeds 0.03 m. In a Node test the tie generator makes 2,000 panels with seed 713. Expect shares of 22, 25, 33, 7 and 13% within 3 points each, no gap between ties below 0.227 m, no three rotten ties in a row and at least 5 sound ties in each panel. Seed 714 gives other ties, and 713 again gives the first ones. The beam at S1520 clears the test car's 4.72 m by 6.71 − 4.72 = 1.99 m.

7. **Milestone 3, player view.** Call `open('S', 170, 1108)` and use GAP-WALK, then STATION-WALK. The rails run in pavement into a gap between two buildings. `spurClearance('S', 250)` gives 2.33 − 1.625 = 0.7 ± 0.1 m on the left with no `refuge`, and a `refuge` on the right. At STATION-WALK they run in stone 3.6 m from the long wall of the old station.

8. **Milestone 3, wide view.** Use STATION-WIDE. Open stone starts at S332 ± 0.5 m, after Regina Street, and the trail stays on the right as far as S472. The bed crosses the creek at S463 at −8.00 ± 0.05 m with no dip.

9. **Milestone 3, edge case.** Run at 5.8 m/s along the trail from S340 to S1100. The trail crosses the track at S474.5 and stays on paved ground all the way. No tie, derail or stone lies on the trail. At each of the paved runs from Regina to Union Street the rail head is within 5 mm of the pavement.

10. **Milestone 4, player view.** Call `open('S', 1705, 2300)` and use WALL-WALK. The trail runs beside a bank on the left. `probe` gives 6.40 m at S1880 on the centre, (3,182.57, 989.84), and 9.15 m at v −9, (3,187.13, 982.08), each within 0.15 m. Then call `open('S', 2300, 3020.2)` and use WEBER-WALK and JUNCTION-WALK. The rails slant across the whole road at Weber Street. Past Breithaupt Street they bend left round the corner of the building on the right.

11. **Milestone 4, wide view.** Use WEBER-WIDE and JUNCTION-WIDE. The paved run at Weber Street is 2,502 − 2,446 = 56 ± 1 m long. The curve after S2854 has no straight chord longer than 4 m. The two inferred fences stand at S2732–2800 and S2866–2926.

12. **Milestone 4, edge case.** The end frame at S3020.2 lies at (4,186.96, 1,471.82) within 0.3 m. If `kitchener-rail-lines` has shipped, both rails meet within 5 mm in height and position. If not, the track ends at that frame with no buffer, and `coverage()` lists the join as open. In a Node test, move check 3's box along S2854–3010 and expect no contact with the building, including 13.0² / (8 × 150) = 0.14 m of extra swing at mid-car.

13. **Milestone 5, player view.** Call `open('N', 0, 834)` and use NORTHFIELD-WALK. A plain asphalt strip lies beside the track, level with the rails. Walk from the trail crossing onto it and along to its north end, 316 − 276 = 40 m in 40 / 1.93 = 20.7 ± 1 s, with no step above 0.03 m. `probe('N', 300, 3)`, at (−165.82, −3,180.40), gives 8.81 ± 0.10 m.

14. **Milestone 5, wide view.** Use TERMINAL-WIDE, then FRAME-WALK. The platform is 36.5 ± 0.3 m long and 2.9 ± 0.3 m wide. Pale regular ties turn into dark uneven ones at N288 ± 1 m. The orange-yellow derail stands at N258. The white frame spans the track ahead in the second picture, 8.0 ± 0.4 m between its legs. `spurTies('N', 100, 160)` gives 60 / 0.610 = 98 ± 1 ties.

15. **Milestone 5, edge case.** Set `when` to `2026-01-15T10:00:00-05:00`. The platform is open and empty. `probe('N', 700, 7)` gives the ditch at 8.72 ± 0.15 m, (−328.13, −3,546.04). Beside ION's station the Spur's stone and ION's meet once, with no doubled surface from N0 to N197.5.

16. **Milestone 6, player view.** Call `open('N', 834, 2000)` and use SIDING-WALK, then LIMIT-WALK. Looking back south, a second track curves away on the right toward the warehouse. At LIMIT-WALK the track runs on past the city limit as far as I can see.

17. **Milestone 6, wide view.** Use SIDING-WIDE and LIMIT-WIDE. The siding leaves at N1009 ± 1 m and is 143 ± 2 m long. The machine covers N877 to N889 at v −17.0 ± 0.4 m. The siding's rails stop at N864, and the line itself never stops in the picture.

18. **Milestone 6, edge case.** As a Node test, the siding and main line centres are less than 4.27 m apart at N980 and more at N960, and `spurRuns()` marks N971 ± 2 to N1009 as no parking. `probe('N', 1200, v)` gives 10.11 m at v 0, 9.14 m at v −5 and 10.71 m at v +9, each within 0.15 m. Inside the test scene the player can reach N1320.

19. **Milestone 7, player view.** Set `when` to `2026-10-06T23:30:00-04:00`, call `open('S', 1984, 3020.2)`, stand at (3,447.20, 1,138.49) on the trail, call `car('freight', 'S', 2300)` and `drive(true)`. The car comes past at 4.47 ± 0.02 m/s. Expect 100 m in 100 / 4.47 = 22.4 ± 0.2 s. Each wheel stays within 2 mm of the rail, dips at every joint in `spurJoints`, and the car leans by no more than 0.8°. For a second run call `open('S', 1705, 2300)`, put the car at S2000 and use the fixed camera (3,115.01, 15.97, 946.90), yaw −2.1423, pitch 0.1363.

20. **Milestone 7, wide view.** As a Node test of `spurRoute('freight')`, move a front from S3020.2 to S0. Expect 741.8 ± 2 s, a full stop at S243 for 20.0 s, 1.4 m/s until S215 and never more than 4.47 m/s. Then call `open('S', 170, 1108)` and `car('freight', 'S', 330)`, and take a picture every 2 s from the fixed camera (1,574.52, 6.53, 633.20), yaw −1.3890, pitch 0.1998, as it passes between the buildings without contact. `spurRoute('tourist')` has no piece in S, and its limit is 2.2 m/s at N300 and 6.71 m/s at N600.

21. **Milestone 7, edge cases of a stay.** Call `open('S', 1108, 1705)` and `go` to (2,944.31, 863.37), on the centre at S1610, with the yaw of `spurPose('S', 1610)`. `step` forward along the track. Expect one `stayBegan` after 3.0 ± 0.1 s, with `notice: none`, and no message, slowing or score change. Turn right and walk to v +3. Expect one `stayEnded` 1.0 ± 0.1 s after the feet pass v +2.5. Do not use `go`, which counts as fast travel. Then cross from v −4 to v +4 at 1.93 m/s. The closed strip takes 5.0 / 1.93 = 2.6 s, so expect no stay. Put one `person` on the trail 10 m from the player and facing them, and one beside the first facing away, and repeat the stay. Expect one notice with action `rail-trespass` for the first and none for the second. During another stay call `await walk.things.flush()`, `walk.things.stop()` and `await walk.things.restart()`. Expect the saved stay closed once with `cause: reload`. A page reload cannot test this, because fixtures vanish with it.

22. **Milestone 8, the audit.** Run `audit.mjs`. Expect 5,020 ± 5 m, 26 pages, 18 + 6 paved runs, 29 crossings, 7,206 ± 145 timber and 472 ± 6 concrete ties, 673 joints, 21 + 2 closed pieces and every object of the Coverage table. Every row has a source, date and error. No grade over 40 m exceeds 2.5%. Finished heights differ from the survey by at most 0.15 m at every 20 m, leaving out S0–170, the creek at S455–468 and the culvert at N1045–1055.

23. **Milestone 8, player and wide views.** Repeat all poses in table order and in reverse, opening each run needed. No page edge or join between runs shows a step, a gap in a rail or a doubled tie.

24. **Milestone 8, edge case.** In `check.mjs`, let `page.route` abort this item's data files and start the game with `?qa`. It opens with every other feature running, the baked pavement in the Square without rails, and one `spurFailed` each for pages 5_2 and 6_2. Restore the files and call `retry`. Call `enable(false)` once and `enable(true)` twice and expect one set of everything. Deliver an old revision late and expect no change.

25. **Milestones 1, 2, 3, 4, 5, 6, 7 and 8, reduced detail.** At each pose delivered so far, render `level(0)`, then the level that `level-of-detail` picks, then the lowest level whose `proof` accepts the view. No colour channel differs by more than 1 of 255. From milestone 2 on, also compare 21 even steps from SPURLINE-WALK's eye to SPURLINE-WIDE.

26. **Milestones 1, 2, 3, 4, 5, 6, 7 and 8, performance.** Compare `enable(true)` with `enable(false)` at each pose, in a `?qa` page without `prime`, which replaces `performance.now`. Freeze, warm up with 5 frames, then time 20 around `walk.render()` and a one-pixel synchronous read. The 10th in order is the median, the 19th the 95th percentile. Repeat three times, swap the order once and use the middle difference. Allow 1 ms more in the median and 2 ms in the 95th percentile, as chosen for the ION corridor. Triangles and draw calls stay inside the budget table. No baseline exists, so milestone 1 must record one.

27. **Milestones 1, 2, 3, 4, 5, 6, 7 and 8, old behaviour.** The six test files named under Interfaces pass, and `site.tracks` has the same two lengths as before, 3,034.51 and 2,941.95 m.

## Out of scope

- The Spur between S0 and N0, where ION shares its rails, belongs to `ion-dedicated-corridor` and `ion-street-running-track`.
- Track parts belong to `railway-track-kit`, crossing panels to `rail-level-crossings`, and crossing equipment to `rail-crossing-signals-and-gates`.
- Trains, crews and collisions belong to `freight-trains-waterloo-spur` and `heritage-railway`, and their sounds to `freight-train-night-audio` and `crossing-signal-audio`.
- The trail, its lamps and its walls belong to `spurline-trail`, `pedestrian-scale-lights` and `retaining-walls`.
- The old Waterloo station belongs to `visitor-heritage-centre-old-station`, Northfield's ION stop to `ion-station-northfield`, the main line and yard to `kitchener-rail-lines` and `cn-kitchener-yard`, and switch machines to `rail-switches-and-signals`.
- Culverts, creeks and plants belong to `culverts`, `creeks-and-streams` and `utility-and-rail-corridor-vegetation`.
- St. Jacobs and Elmira belong to `places-beyond-the-map` and `heritage-railway`, and new parts of the city to `world-streaming`.
- Charges, bans, calls and pursuit belong to `crime-catalogue`, `trespass-and-bans`, `witness-reporting` and `police-response`.
