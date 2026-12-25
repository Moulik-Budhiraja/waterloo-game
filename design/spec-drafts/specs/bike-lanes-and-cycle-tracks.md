# Bike lanes and cycle tracks

## Summary

This item gives every on-street cycling space in Waterloo and Kitchener its real shape: painted lanes, buffered lanes, lanes behind concrete islands, two-way tracks behind poured curbs, raised concrete tracks, paved shoulders, contraflow lanes, bike boxes and shared streets. It is a dated ledger of 1,024 Waterloo and 1,629 Kitchener rows, plus the concrete and rubber separators on the road. It starts on Albert Street north of Columbia Street, where the city built ten hatched islands and four green crossings that the game mostly lacks. It also publishes a riding path, a record of what blocks each lane and the zones where buses cross. The last milestone covers both cities.

## References

All were read on 24 December 2026. Aerial distances come from exports at 0.05 m per pixel and are good to about 0.3 m. Use aerials as evidence only and ship no pixels from them.

- [Kitchener Cycling Infrastructure](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Cycling_Infrastructure/FeatureServer/0), edited 14 December 2026, has 1,629 active rows and 194,067 m. Take type, width, surface, side, road segment, year and winter class.
- [Waterloo Cycling Infrastructure](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/CyclingInfrastructure/FeatureServer/0), edited 22 July 2025, has 1,024 active rows, one line per direction and no widths. Take the type and direction. Ignore its placeholder install year of 1850.
- [Kitchener Traffic Markings](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Markings/FeatureServer/0), edited 14 December 2026, holds 7 bike box rows, 26 green rows and 584 sharrow rows, of which 578 are active. Take their positions.
- Waterloo's spring 2026 image, layer 44, shows [Albert Street north of Columbia](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:44&bbox=537471.54,4814228.48,537511.54,4814268.48&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&f=image). White outlined buffers hold concrete strips with a rounded head at the upstream end, and green panels cross the driveways. This is the main reference for milestone 1.
- The same layer shows [University Avenue just east of Phillip Street](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:44&bbox=537575.8,4813362.5,537625.8,4813412.5&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&f=image). A pale concrete track runs behind the curb with a white bicycle and arrow. At the shelters the lane drops to road level.
- The same layer shows [Phillip Street](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?layers=show:44&bbox=537008,4814286,537028,4814306&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&f=image). Its buffer is two thin lines about 0.5 m apart with a short bar every 5.0 m. Seagram Drive has the same buffer with a bar every 8.9 m.
- Kitchener's 2025 image shows [Belmont Avenue West](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2025_Aerial_Imagery/MapServer/export?bbox=539346,4810480,539376,4810510&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&f=image). Low dark curbs about 1.8 m long alternate with thin posts every 10 m.
- The same service shows [Joseph Street](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2025_Aerial_Imagery/MapServer/export?bbox=540912,4810812,540952,4810852&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&f=image), part of the Downtown Cycling Grid. Take the poured curb, the yellow dash every 4.0 m and the white triangles at the driveway.
- [Ontario Traffic Manual Book 18](https://ontario-traffic-council.s3.amazonaws.com/uploads/2021/11/cwug-OTM-Book-18-Oct-5-2021-Digital-final.pdf), June 2021. See printed pages 42 to 45 for symbols, lines, buffers and sharrows, 50 to 54 for separators, 137 to 140 for conflict paint, 178 for the bike box and 238 to 246 for bus stops.
- [Region of Waterloo Street Design Guidelines](https://www.regionofwaterloo.ca/media/s0qdq4uf/2026-street-design-guidelines.pdf), 2026, printed pages 50 to 55. A track is raised and a protected lane is at road level.
- [Kitchener bike infrastructure](https://www.kitchener.ca/roads-and-cycling/cycling-and-scooters/bike-infrastructure/) describes the facilities in plain words. A driver stops behind the white line and stays out of the green box.
- [Waterloo parking rules](https://www.waterloo.ca/parking/parking-rules-and-bylaws/) forbid parking in a bike lane and list a fine of $53.00.
- [Cycling Weekly on GTA VI](https://www.cyclingweekly.com/news/grand-theft-auto-vi-features-six-distinct-bicycle-designs-unfortunately-they-all-ride-the-same-and-you-cant-keep-any-of-them), 10 December 2026, reports lanes split from traffic by parked cars, grass or concrete. Take that variety. No footage was timed.

## Player experience

I walk north on Albert Street beside the bike lane. A hatched strip carries a pale ribbon of concrete no higher than my ankle. It widens to a rounded nose where traffic first meets it, and a dark post with yellow bands stands there. At a driveway the concrete stops, the solid line breaks into dashes and a white bicycle and arrow point the way I am going. Across the road the same gap is a green panel with tyre marks through it.

A delivery van has stopped in the lane where there is no concrete. A cyclist looks back, moves out around it and returns. On Columbia Street a bus slides across the dashed line to its stop, and the rider behind it waits.

On University Avenue I step from road-level asphalt onto a pale concrete track behind the curb, and at the next stop it drops to the road again. In downtown Kitchener I ride a two-way track with a yellow dashed centre behind a continuous curb. On Belmont Avenue only thin posts and low rubber curbs keep me from the cars.

In a good version the concrete, paint and gaps show where a car can enter, and each street differs.

In a bad version every lane has the same green stripe and evenly spaced posts. An island blocks a driveway, hatching runs through the concrete or a bus passes through a post. The lane line jumps where two map tiles meet. Riders stop dead behind a parked car they could pass, or ride through it.

This item adds no button, prompt or meter. The player uses the usual controls. Riding freely in a lane needs `bicycle-riding`. Today's one rental bicycle and one motorcycle follow fixed routes in `src/cycle-paths.ts`.

## Behaviour and numbers

### Terms and coordinates

A facility is one cycling space along one side of one road, one-way or two-way. Station s is metres along its road run. Offset u is metres to the right of rising s. Game coordinates are metres east, up and south. Heights come from the ground owner. A row keeps its city ID as an alias.

Each interval of a facility stores type, direction, left edge, width, level, buffer, separator build, surface, paint class, conflict intervals, bus zones, winter class, source, source date and one of three confidence values. `measured` comes from a plan or registered image. `supported` comes from a city record that states the value. `estimated` comes from a rule below.

### Which source wins

Use this order: an as-built plan, a registered image with a date, the city record, an accepted correction in the game, then the default. A city type names the class of facility and does not name its construction. The University Avenue and Albert Street rows are both called separated, yet one is a raised track and the other is asphalt behind islands. Set the separator build from image evidence only.

If two sources disagree on whether a facility exists, keep what the game draws, set the state to `conflict` and report it. Never add green, posts or concrete from the type alone.

### Types

| Type in the ledger | City records | Default width | Build |
| --- | --- | --- | --- |
| Painted lane | Kitchener bicycle lane, Waterloo conventional | 1.5 m | Solid 0.10 m white edge line |
| Buffered lane | Waterloo buffered | 1.5 m and 0.5 m buffer | Two lines with bars |
| Separated lane | Both cities | 1.5 m one way, 3.0 m two ways | Chosen from the separator table |
| Raised track | Kitchener cycle track, Waterloo raised track | 1.5 m one way, 3.0 m two ways | Behind the curb, concrete or asphalt |
| Paved shoulder | Both cities | 1.5 m | Outside the edge line, no symbol |
| Contraflow lane | Kitchener contraflow | 1.5 m | Yellow 0.20 m line on the traffic side |
| Shared street | Kitchener neighbourhood bikeway, marked shared use and signed route, Waterloo signed route | No width | Sharrows only where seen |
| Crossing link | Kitchener crossbike, separate crossride, transition and pedestrian link | Its record | Path only, paint by `crosswalks` |

A Kitchener width in the record replaces the default. The default of 1.5 m is the most common Kitchener width in every lane type. The buffer default of 0.5 m matches Phillip Street and the lower end of Book 18's range.

Reject a one-way lane or track under 1.2 m or over 2.8 m, and a two-way one under 2.4 m or over 4.0 m. The limits come from Book 18. A rejected width uses the default and is marked `estimated`. Paved shoulders may reach 4.5 m, as the source records, and three have no width. The contraflow row of 0 m on Nyberg Street uses 1.5 m.

### Lines, symbols and buffers

This item supplies positions, lengths and classes, and `lane-and-road-markings` draws them.

- The edge line is solid and becomes dashed where vehicles may cross. The dash is 1.0 m with a 1.0 m gap, from Book 18. The Albert Street image shows one dash every 2.05 m, which agrees. The game now uses 1.14 m with a 1.37 m gap there and must change.
- A lane symbol is a bicycle 1.0 m wide and 2.0 m long. An arrow 0.5 m by 1.5 m follows it at a driveway, on a contraflow lane and on a two-way track. A diamond 0.5 m by 2.0 m lies 1.5 m before the bicycle at the start of a block.
- Place a symbol at the start of each lane after a junction and in every opening longer than 8 m. Between them repeat every 75 m on streets with a driveway at least every 60 m, and every 300 m elsewhere. Book 18 allows 30 m with many driveways and 300 m or more without. The 75 m and 60 m values are chosen between those.
- A buffer has a 0.20 m line on the traffic side and a 0.10 m line on the cycle side. Bars are 0.15 m wide. Use the measured gap: 5.0 m on Phillip Street, 8.9 m on Seagram Drive and 4.9 m on Albert Street. Use 5.0 m elsewhere.
- For a buffer of length L with bar gap g, the number of bars is `floor((L − 4) / g) + 1`, centred, with 2 m left clear at each end. A buffer shorter than 4 m has none. With g = 4.9, L = 4.0 gives 1, L = 8.8 gives 1, L = 8.9 gives 2, and L = 102.7 gives 21.
- Clip bars where concrete covers them. Never paint on the concrete.
- Two-way tracks have a yellow centre dash of 1.0 m with a 3.0 m gap and a solid yellow line for the last 15 m before a junction. Both match Joseph Street, Water Street and Book 18.

### Green paint

Use green only where a dated image, a plan or a city marking row shows it, never from a driveway, junction or type. Store a green field as an interval with its left and right edges, then place the white dashes, bicycle and arrow above it.

A field's visible age comes from the marking item's wear. Store the visible fraction for each field, from 0 to 1, judged from the image. Use 0.9 for Albert, 0.5 for Phillip and 0.4 for the crossings at Columbia and Phillip.

### Bike boxes

A bike box lies between the drivers' stop bar and a second bar near the crossing. Use the surveyed polygon. Without one, use 4.0 m of depth, a 0.60 m driver bar and a 0.30 m front bar. Book 18 gives 3 to 5 m, 0.6 m and 0.3 m.

Game boxes today are 6.30 by 3.41 m and 8.65 by 3.26 m on Phillip Street at Columbia, and 7.18 by 2.94 m at (−26.57,821.59). Of Kitchener's seven rows, 68536 at Homer Watson and Doon South is a single line with no area. The 2025 image at row 74020, Belmont at Victoria, shows bars and no green, so keep that box unpainted.

The stop anchor for a driver is the rear bar. A cyclist may wait anywhere between the bars. `rules-of-the-road` decides what is legal.

### Separators

| Build | Where it is seen | Size and layout |
| --- | --- | --- |
| Concrete island | Albert Street | Strip 0.45 m wide and 0.145 m high, 0.15 m inside the traffic line. The upstream head is 1.4 m wide and 3.5 to 6.2 m long. One post stands on each head |
| Poured curb | Joseph Street and Water Street | Continuous, 0.50 m wide and 0.145 m high, half-round ends, broken at every driveway |
| Rubber curb and post | Belmont Avenue, Queens Boulevard and King Street North | Curb units 1.8 m long, 0.20 m wide and 0.10 m high. Posts stand between pairs |
| Raised edge | University Avenue, Ottawa Street and the cycle tracks | The curb owner's profile. No object on the road |
| Painted buffer | Phillip Street and Seagram Drive | No object |

The 0.145 m height is the profile already built on Albert Street. The rubber width of 0.20 m and height of 0.10 m are chosen, because the image does not show height. Book 18 says a pedal can strike anything over 50 mm, so riders keep clear.

The rubber pattern has a 10 m period. A post stands at 0 m and curb centres lie at 3 m and 7 m. Belmont's measured gaps were 6.1, 4.0, 6.0, 3.9, 5.9 and 3.8 m, with posts 9.8 and 10.2 m apart. For a run of length L place `floor(L/10) + 1` posts and `2 × floor(L/10)` curbs. A run of 9 m has 1 post and no curb, 19.9 m has 2 and 2, and 90 m has 10 and 18.

End a separator 1.5 m before the edge of each driveway, crossing, curb ramp and bus zone. The gap is chosen to clear a turning car. Use the measured end where an image shows it. Leave out runs under 4 m. Queens Boulevard's lines between close driveways are plain, so do not fill them.

Keep 1.2 m of clear riding width between every solid object and the curb. If an object breaks this rule, keep the paint, drop the object and report it.

### Albert Street, the first block

Stations start at (541.50,−967.20) at Columbia Street and rise to the north. A point is

`east = 541.50 − 0.46074 s + 0.88754 u`, `south = −967.20 − 0.88754 s − 0.46074 u`

Positive offsets are the northbound side. The play boundary crosses the centre between stations 270 and 275.

| Buffer | Stations | Traffic line u | Cycle line u | Curb u | Concrete stations | Head | Post |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | 8.0 to 54.0 | 5.15 | 6.95 | 8.70 | 22.0 to 51.5 | 22.0 to 26.0 | 22.3 |
| E2 | 63.0 to 76.5 | 4.30 | 5.95 | 7.80 | 67.3 to 73.5 | all | 68.6 |
| E3 | 90.0 to 118.0 | 4.15 | 5.80 | 7.60 | 94.0 to 106.5 and 109.5 to 115.5 | 94.0 to 99.0 | 95.5 |
| E4 | 135.7 to 154.2 | 4.10 | 5.70 | 7.55 | 140.0 to 151.0 | 140.0 to 144.0 | 141.5 |
| E5 | 176.8 to 195.3 | 3.60 | 5.30 | 7.10 | 183.5 to 192.5 | 183.5 to 187.5 | 184.7 |
| E6 | 209.0 to 255.5 | 3.55 | 5.10 | 7.00 | 214.0 to 244.0 | 214.0 to 217.5 | 215.5 |
| W1 | 7.0 to 48.5 | −4.40 | −6.05 | −7.90 | 8.0 to 45.0 | 40.0 to 45.0 | 44.3 |
| W2 | 78.0 to 91.0 | −2.60 | −4.65 | −6.80 | 80.0 to 88.5 | 84.0 to 88.5 | 88.0 |
| W3 | 102.3 to 123.5 | −2.70 | −4.75 | −6.85 | 111.0 to 119.5 | 115.0 to 119.5 | 119.0 |
| W4 | 136.8 to 239.5 | −2.90 | −5.00 | −7.00 | 140.0 to 181.0 and 184.0 to 234.0 | 229.0 to 234.0 | 233.5 |

The offsets are averages. The riding lane from cycle line to curb is 1.75 to 2.15 m wide.

The game's road is too narrow here. At station 230 its curbs are at −7.02 and 5.93, 12.95 m apart, and the image gives about 14.0 m. At station 110 the west curb is at −5.33 and the image gives −6.85. They agree within 0.35 m at station 30. Move the curbs to the table's offsets through `stageCurbEdit` and blend over 10 m between rows. Move the drains with the gutter. The nearest pole at −7.7 and tree at −8.2 stay behind the new curb. If the curb owner refuses the edit, keep its curb, put the cycle line 1.60 m from it and the traffic line 1.39 m further out, and mark the block provisional. The 1.39 m is the present buffer. Milestone 1 passes only with the surveyed curbs.

The traffic lanes must move in the same change. Today's lane centres in `drives` put a car's side up to 0.19 m inside E3's concrete and 0.42 m inside W4's at station 234, and leave 0.06 m at W2. Put the yellow line midway between the two traffic lines and each lane centre midway between the yellow line and its traffic line, interpolating where one side has no buffer. The midway rule is chosen until the yellow line is measured. At station 110 the lane centres become 2.44 and −0.99 in place of 3.51 and −1.31. Every car body then stays at least 0.30 m from the concrete.

Residents walk in these lanes today. `src/paths.ts` makes strolls from two unnamed `bike` ways in `streets`, near offsets 6 and −6. Take on-street ways out of the strolls and walking routes when their facility enters the ledger, and keep them as riding links.

Bars total 9 + 2 + 5 + 3 + 3 + 9 = 31 on the east side and 8 + 2 + 4 + 21 = 35 on the west, or 66 before clipping. The concrete is 104.2 m on the east and 145.0 m on the west, 249.2 m in 12 pieces. There are 10 heads and 10 posts.

The openings follow. The numbers in brackets are the stations of the bicycle and arrow.

- **East, dashes.** 54.0 to 63.0 (57.0), 76.5 to 90.0 (82.5), 118.0 to 135.7 (125.0), 154.2 to 176.8 (156.0 and 172.2) and 195.3 to 209.0 (203.8).
- **East, green with dashes on both edges.** 255.5 to 269.0 (264.0).
- **West, green.** 48.5 to 78.0 (55.5 and 75.5), 91.0 to 102.3 (98.5) and 123.5 to 136.8 (132.0).
- **West, dashes.** 239.5 to 264.5 (243.5 and 261.5).

One more bicycle with a diamond lies at station 19.2 on the east side. That makes 8 bicycles on the east and 6 on the west.

The game now draws one separator, at E5, with its post at 184.7 and concrete from about 183.7 to 192.5, as in the image. It has 5 bicycle symbols in the block. It paints green on the east from 203.9 to 211.9, where the image has none, and from 253.7 to 277.7, where the image ends at 269. All three west panels are missing.

A further west buffer begins at station 264.5 and runs past the boundary to about 328, with concrete from 267.5 to 276 and from 278.5 to 322.5. Build it too, because it is visible from the edge.

### Raised tracks and the drop at a stop

A raised track is the curb owner's surface with this item's width and finish. University Avenue keeps its width of 1.795 m where the track is raised. A track that sits between road and sidewalk rises 0.07 m from the road and is 0.05 m below the sidewalk. The total of 0.12 m is the curb item's road rise, and the Region gives 50 to 70 mm for the edge beside people on foot.

A ramp between levels has a slope of 1 in 10, between Book 18's 1 in 8 and 1 in 12. A drop of 0.12 m takes 1.2 m.

The spring 2026 image shows that University Avenue's north side is not one continuous raised track. From about (472,−247) to (539,−279) it is a road-level lane past stop 2675. Pale concrete runs from there to the crossing at (634,−328), where a green panel 21 m long begins. It ends near (668,−344), and the lane passes stop 2674 at road level beside a dashed line. The game draws an unbroken asphalt track there behind a curb that is only drawn. The walking height across it changes by about 0.01 m. Milestone 3 must correct both spans, change the finish to concrete and supply the rise as real walking height, through the curb owner or, until it exists, `Plan.floor` in `src/layout.ts`.

### Buses

A bus zone is the interval where a bus may cross the lane. Without a survey it runs from 20 m before the pole to 10 m after it, which is the 30 m that Book 18 asks for one bus. Cut it at the junction edge. The lane line is dashed inside, buffers stop and no separator, post or rubber curb may stand in it.

- **Curbside.** The lane is at road level through the zone. The bus crosses the dashed line and stops against the curb.
- **Lay-by.** The lane is on the traffic side of the bay. The bus crosses twice, once each way.
- **Shared track.** The track is raised and 1.2 m wide in the zone. The bus stops beside the curb and riders give way to passengers.
- **Island.** The lane is behind an island at least 2.5 m wide. The bus stays in its lane.

Use curbside unless evidence shows another type. All 39 play-area stops within 8 m of a cycling line start as curbside, except stop 2673 on University Avenue. The track already bends around its concrete apron, so it stays a shared track until imagery contradicts it.

At a curbside stop the bus body is 2.64 m wide and stops 0.30 m from the curb. Its outer side is 2.94 m from the curb. On Columbia Street the lane is 1.59 m wide, so the bus also covers 2.94 − 1.59 = 1.35 m of the traffic lane.

The zone reports `crossing` when any part of the bus overlaps the cycle line, `blocked` when the free width drops under 1.0 m, and `clear` when the whole bus is back over the line. `grt-bus-fleet` and `bus-stop-boarding-behaviour` own the motion and call `occupy` with the stop ID on every update. No bus crosses a cycling lane today. The route 13 coach moves 23 m along the terminal busway, and the relief driver's coach follows Ring Road. Until the fleet exists only the test bus produces these states.

### Riding path

Each facility gives a path 0.35 m or more inside every edge, at the lane centre by default. On a lane beside parked cars it moves away from them so that the rider's side is 1.0 m from the car. If the lane is too narrow for that, keep 0.35 m from the traffic line. The 0.35 m is half the 0.70 m test bicycle in `intersection-layouts`.

Two-way tracks give one path per direction, each on its right half. A 3.0 m track puts the two centres 1.5 m apart, which leaves 1.5 − 0.70 = 0.80 m between passing riders.

Paths join at junction ports from `intersection-layouts`. Two facility ends that share a port, or lie within 3 m on the same side, are joined. The 3 m is chosen to close digitising gaps. Report every other end as a real end. On a shared street the path is the centre of a traffic lane under 4.0 m wide, and 1.0 m from the right edge of a wider one, as Book 18 describes.

### Blocked lanes

Any owner that stops a body in a lane calls `occupy` with its footprint. No such owner exists yet. Until one does, this item reads the player's car and `obstacles` from `navigationTraffic.get(ctx.people)` every 0.5 s, a chosen interval, and records any standing in a lane. A lane is `clear` while at least 1.0 m of width is free. That is the 0.70 m bicycle with a chosen 0.15 m on each side. Under 1.0 m it is `blocked`. Exactly 1.0 m is clear.

`detour(id, station, speed)` answers how to pass:

- On a painted or buffered lane it returns a path into the traffic lane and back. The sideways shift is `outer side of the body + 1.0 + 0.35 − lane centre`, measured from the curb. A car 1.85 m wide stands 0.20 m from the curb of a 1.5 m lane. The shift is 2.05 + 1.0 + 0.35 − 0.75 = 2.65 m.
- The path leaves the lane over `max(8, 3 × speed)` metres before the body and returns over 8 m after it. At 0 and 2 m/s that is 8 m, at 5 m/s it is 15 m and at 9.72 m/s (35 km/h) it is 29.2 m. Three seconds is chosen for looking back and signalling.
- Behind a separator it returns the last opening before the body where a bicycle fits through, at least 1.5 m long. If the rider has passed that opening the answer is `wait`. A rider may also dismount and use the walk, which `cyclist-traffic-behaviour` decides.
- If the traffic lane is occupied inside the detour, the answer is the same path. The rider's rules choose the moment.

### Illegal stopping

This item says where cars can stop and how likely it is. `pickups-dropoffs-and-double-parking` decides which vehicle stops and why, and `parking-manoeuvres` moves it.

`stopSites(bounds, revision)` lists clear intervals of at least 5.8 m, enough for a 4.8 m car with 0.5 m at each end. It leaves out bus zones, bike boxes, crossings, the 9 m before a junction and anything behind continuous concrete. The 9 m is chosen as two car lengths.

Each site has a weight: 1.0 on a painted lane, 0.7 beside a painted buffer, 0.5 in an opening between islands, 0.2 along rubber curbs, where one 6 m gap in each 10 m admits a car, and 0 on a raised track or behind a poured curb. All are chosen.

The advised limit is `weight × rate × length in km`, with rates of 1.5 beside shops, 1.0 beside apartments and residences and 0.1 elsewhere. Multiply by 1.0 from 08:00 to 20:00, 0.5 from 20:00 to 24:00 and 0.2 from 00:00 to 08:00. These rates are chosen because no local count was found. A draw seeded by facility ID and hour rounds the fraction.

A stopped vehicle always arrives and leaves by driving. The offence goes to `bylaw-enforcement` with the city and facility type. Waterloo's fine is $53.00. Kitchener's stays empty until `municipal-bylaw-rulebooks` supplies one.

### Contact

- **On foot.** Concrete 0.145 m high is under the player controller's 0.20 m step limit, so the player walks onto it without a jump. A post stops the body. A rubber curb is stepped over.
- **On a bicycle or motorcycle.** `bicycle-riding` needs one rule from here. A wheel that meets concrete at under 20 degrees slides along it and loses speed by friction. At 20 degrees or more it strikes, and the vehicle's rules decide between a mount and a fall. The angle is chosen. The two present cycles have no wheel contact. Check only that their routes stay clear.
- **In a car.** A wheel mounts the concrete with a jolt from the 0.145 m rise. Car wheels already read this height from `Plan.floor`. The concrete does not move or break.
- **Posts.** Until `bike-lane-separators` is built, a post is a fixed cylinder 0.047 m in radius, as on Albert Street today. The vehicle takes the force and the post is unmarked. When that item is built its posts bend, spring back and go missing by the same IDs.
- **Bodies and thrown things.** Concrete, rubber and posts must be solid to ragdolls, balls and dropped items. Today only the post is, because physics reads `Plan.floor` at 2 m points and misses a thin island. Register each concrete piece and rubber unit as a static body owned by this item. A low `outdoor` barrier would stop the player like a wall. Nothing here can be broken.

## States and edge cases

- **No separate rider yet.** Lanes, paths and records work before any resident cyclist exists. Checks move a test body along the path.
- **Interruptions.** If the owner of an occupying body is removed, its token ends in the same update. Occupancy is keyed by body, so a second call replaces the first.
- **Bad calls.** An unknown facility ID, type, build, stop type or state throws an error that names it and changes nothing.
- **Two bodies.** Overlapping footprints merge. The lane becomes clear only when the last one leaves.
- **Reload.** Occupancy is not saved. It is rebuilt from the vehicles that are saved or recreated. Shapes come from the packed release. The save holds nothing for this item.
- **A release moves a lane.** Riders keep their station by facility ID. If the ID is gone, move the rider to the nearest path within 6 m in the same direction, or drop the route. The 6 m matches `arterial-roads`.
- **Rain.** Paint, asphalt and concrete use the shared wet response. No separate puddle is drawn.
- **Snow.** `surface-weather-layer` covers paint, green and low curbs from its snow depth. Posts, 1.03 m tall, stay visible. Kitchener marks 155,029 m as having no winter clearing, 22,090 m as plowed and 14,053 m as plowed with loading. Pass the class to the snow items, which decide when a lane is clear. Until then riders use the traffic lane when depth in the lane is over 0.05 m and the traffic lane has less.
- **Winter posts.** Book 18 says most cities remove posts from asphalt in winter. Belmont's leafless 2025 image shows them, so posts stay all year unless a dated record says otherwise.
- **Night.** Posts keep their yellow bands. The material library has no reflective finish. Use the `retro` term of `sign-face-generator` once its owner allows it, and plain paint until then.
- **Construction.** `construction-signs-and-flaggers` closes an interval by its stations. The lane reports `closed` and paths end at the last opening.
- **A driveway with no evidence of a gap.** Cut the separator for the driveway and mark it `estimated`.
- **Bridges and underpasses.** 22 Kitchener rows are in underpasses, 18 on overpasses and 15 on bridges. Give each its own level and never join two paths that cross at different heights.
- **Failed data.** A feature whose `setup` throws stops every feature and shows the retry screen, and a page provider whose `stage` rejects can stop the whole area from loading. This item must catch its own load errors in both places, publish an empty batch and mark itself unavailable. The paint stays, because the marking item or `streetPlan` holds it. Separators, paths and lane states are absent, and the report names the failed file. A failed update during play keeps the release in memory.

## Interfaces

Put code in `src/things/bike-lanes-and-cycle-tracks/`, survey, packing, check and Blender sources in `tools/things/bike-lanes-and-cycle-tracks/` and the pack and models in `public/assets/things/bike-lanes-and-cycle-tracks/`. Follow the module contract with `setup(ctx)` in `thing.ts`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`. List only installed services in `requires`, because one unknown ID stops every feature. Start with `physics-and-ragdoll`, `ground-surfaces`, `material-library`, `level-of-detail`, `world-streaming` and `navigation`. Add the road, marking and curb services as they are built. The context has no traffic, transit or weather field.

### Service

`CycleFacilities` provides:

- `cycleInfo()`: release, revision, counts by city and type, coverage and conflicts.
- `facilitiesIn(bounds, revision)`: each facility once, in ID order.
- `facilitySection(id, station, revision)`: type, direction, edges, level, buffer, build, winter class, source and confidence.
- `cyclePath(id, direction, revision)`: ordered points with station, height, width, slope and links to the next paths.
- `separatorRuns(bounds, level, revision)`: runs, units, posts, pivots and stable IDs.
- `conflictsIn(bounds, revision)`: green fields, openings, boxes and bus zones as ordered polygons.
- `stopSites(bounds, revision)`, `occupy(id, bodyId, footprint, stopId?)`, `release(bodyId)`, `laneState(id, station)` and `detour(id, station, speed)`.
- `stageFacility(base, parts, signal)`: returns `commit` and `cancel`. All parts of one call share one base revision and commit as one new revision, or none does. An old base, an unknown ID or an overlap with a traffic lane is refused and changes nothing.
- Events `facilityReady`, `facilityChanged`, `facilityFailed`, `laneBlocked` and `laneCleared`, each with IDs, stations, revision and reason. A new listener receives the present state once. Each listener is called after the commit in its own `try`, and an error is logged. Listeners must queue long work for their own update.

Reject numbers that are not finite and reversed bounds. Return frozen objects.

### What it uses

- `arterial-roads` and `collector-streets` give type, side, width, level and buffer for their roads through `arterialSection` and `collectorBand`. This item returns the separator build, colour and local corrections through `stageArterial` and `stageCollector`. If this survey is newer, it replaces theirs by ID.
- `road-network-geometry` owns runs, stations and lanes, and takes moved lanes through `stageRoad`. No second road graph is built.
- `lane-and-road-markings` draws all paint through `stageMarkings`. Send complete intervals, never single strokes.
- `curbs-and-gutters` gives the curb face, clear travel envelope and boarding height through `curbSection`. Raised edges go through `stageCurbEdit`.
- `crosswalks` owns elephant feet, crossrides and crossbikes. `intersection-layouts` owns stop anchors, ports and conflicts between movements.
- `sidewalks` owns the walk, and the strip between it and a track.
- `material-library`, `level-of-detail`, `world-streaming`, `physics-and-ragdoll`, `navigation` and `capture-harness` exist today and are used as installed.

The other items named above have specs and no code at the time of writing. If one is missing when a milestone starts, feed the same values into `tools/streets-profile.mjs`, `tools/streets-approaches.mjs` and `tools/streets.mjs` and mark the interval provisional. A full `npm run map` needs a folder with the raw `campus.json`, `Food.geojson`, `dtm.tif` and `dsm.tif`, which is not in the repository. Without it, write a repeatable script that edits the same rows of `public/assets/campus.json`, including `curbs`, `paint`, `symbols`, `drives` and `streets`, and the codes in `cover.bin`. `tools/world/findings/fix-model-campus-bench-1/plant.mjs` shows the method. `npm run build` then repacks pages and walking routes. The paint rows stay in `streetPlan` and this item still owns the ledger.

If two items disagree, road geometry belongs to the road graph, legality to `rules-of-the-road`, movement to the actor's item, and the place, width and separation of a cycling space here.

### What others take from it

| Item | Hook |
| --- | --- |
| `cyclist-traffic-behaviour` | `cyclePath`, `laneState`, `detour`, bike boxes and events. It owns the riders, signals, passing and fear |
| `bicycle-riding`, `sport-cycling` | Paths, widths, slopes and links. They own the bicycle and the timing |
| `bike-lane-separators` | `separatorRuns` with IDs, pivots and build. Its models replace posts and rubber curbs by ID. It owns bending, loss, planters, bike signals and box signs |
| `bicycle-route-signs` | Bikeway IDs, ends, turns and the 57 Kitchener bikeway rows. It owns all signs |
| `downtown-kitchener-streets` | The grid on Joseph, Water, Duke, Cedar, Margaret, Ontario and Queen. It returns block surveys |
| `university-avenue-corridor`, `king-street-east-kitchener` | Facility intervals, stops and level changes. They return corridor surveys through `stageFacility` |
| `pickups-dropoffs-and-double-parking`, `parking-manoeuvres`, `on-street-parking` | `stopSites`, `occupy` and bay edges with the 1.0 m door space |
| `bus-stop-pads-and-bays`, `bus-stop-boarding-behaviour`, `grt-bus-fleet` | Bus zones, stop type, lane level and the three bus states |
| `bylaw-enforcement`, `municipal-bylaw-rulebooks` | City, facility type and occupied interval |
| `snow-clearing-fleet`, `road-wear-and-repair` | Winter class, width, surface and separator ends |
| `multi-use-trails` | Links at the 108 Kitchener transition rows. It owns boulevard paths and trails |

### Code to replace

- The `cycle` entries and `protected` mode in `tools/streets-profile.mjs`, `tools/streets-approaches.mjs` and `tools/streets.mjs`, and the tracks in `tools/streets-cycle.mjs`. Remove an entry only after its interval is in the new pack.
- `src/albert-separator.ts`: move its 16 sections into the island model, keep `separatorFloor` as a thin call that covers every island until its one caller, `Plan.floor` in `src/layout.ts`, moves, and delete `separatorPaint` once the marking item owns the block.
- Cycle strokes and box symbols in `src/streets-paint.ts` and `src/streets.ts`, including `princessBike` and the moved box at (852.98,−397.58). `src/albert-princess.ts` and `src/albert-university.ts` keep their corner work.
- `src/aerial.ts` draws green in its own colour. It must use the same fields and colour as the ground view.
- `src/paths.ts` leaves out only the University tracks by name, and `tools/streets-detail.mjs` keeps poles 1.094 m from bike centres. Give both the new edges. `src/path-seeds.ts` must keep the other strolls unchanged.
- `bike` rows also feed `tools/things/navigation/pack.mjs`, `src/travel.ts`, `src/dog-walk.ts`, lamps in `src/site.ts`, `src/layout.ts`, `src/things/ground-surfaces/ring.ts` and the junction pack. Check each one when a row changes.
- Update `streets`, `streets-uptown`, `streets-trees`, `albert-separator`, `albert-princess`, `albert-university`, `columbia-corner`, `walkways`, `travel` and `traffic` tests, the vector check in `tools/streets-verify.mjs` and the navigation pack in the same change. Run `cycle-ride.mjs`, `cycle-contact.mjs` and `cycle-geometry.mjs`, because the two cycles use Phillip Street.

## Coverage

Kitchener's 1,629 rows on 24 December 2026 are 893 bicycle lanes with 116,220 m, 147 paved shoulders with 38,504 m, 135 separated lanes with 15,027 m, 105 cycle tracks with 7,632 m, 57 neighbourhood bikeways with 6,256 m, 70 marked shared use with 5,973 m, 95 crossbikes with 1,520 m, 108 transitions to a path with 1,099 m, 8 signed routes with 1,046 m, 9 contraflow lanes with 765 m, and 2 rows for a separate crossride and a pedestrian link with 24 m.

The wishlist says about 320 painted segments in Waterloo. The service has 662 conventional rows with 149,609 m, because each direction is a row. The other rows are 187 signed routes with 25,721 m, 64 buffered with 11,396 m, 57 raised with 10,124 m, 38 separated with 7,301 m and 16 paved shoulders with 4,238 m. Use the rows and report the difference.

114 Waterloo rows touch the play area and give 26,740 m inside it: 15,292 m conventional, 3,171 m separated, 3,083 m buffered, 1,598 m raised and 3,596 m signed. The game already draws most of the painted part. It matches 310 of 734 m on Erb Street West and none of 75 m on Caroline Street North. No Kitchener facility is inside the play area today.

39 play-area bus stops lie within 8 m of a facility: 29 on conventional lanes, 7 on separated, 2 on buffered and 1 on raised. The present pack has 264 cycle line rows, 26 green rows, 191 bicycle symbols and 3 boxes.

Separated streets in Kitchener are Queens Boulevard 4,166 m, Belmont Avenue West 3,398 m, Manitou Drive 2,752 m, Ottawa Street North 1,223 m and South 1,096 m, Joseph Street 689 m, and shorter runs elsewhere. The 35 two-way rows are 3 m wide and total 2,091 m.

An interval is complete when type, side, width, level, build, line pattern, conflict fields and bus zones each have a source and a confidence. An `estimated` or `conflict` value must name the missing evidence. Every block of the Downtown Cycling Grid has an as-built image check. Inactive rows stay out of the world.

## Art direction

**Silhouette.** Concrete islands are low pale ribbons with one broad rounded nose, poured curbs one continuous pale line, and the rubber system a dotted dark line with thin uprights. They must look different at 60 m.

**Materials.** Use the library's `concrete` family for islands and curbs, with broom texture, small chips at the noses, tyre scuffs up to 0.10 m high on the traffic side and dirt in the road joint. Rubber has no family of its own, so use `plastics` with this item's textures. It is matte black with two pale bands on each unit and a dust film. The Albert post is the present near-black tube with four yellow bands over a round base. The post on rubber runs is a white tube 0.08 m wide and 0.90 m tall with two reflective bands. Its size is chosen, because the image shows only its shadow.

**Paint.** White, yellow and green come from the marking item. Green is a soft mid-green, worn by turning tyres and never glossy or uniform. Asphalt grain must show through it.

**Variation.** Choose scuffs, chips, tilt up to a chosen 2 degrees and a rubber unit's sideways error up to a chosen 0.03 m from the unit ID. No two neighbouring heads share the same wear.

**Reference asset.** Until a concrete prop is approved, compare with [campus-bench.glb](../../public/assets/campus-bench.glb) and the present Albert separator in daylight.

**Models.** Build one GLB from a Blender script with an island head, a mirrored head, a 4 m strip, a 1 m strip, an end nose, a rubber unit and two posts. Use 1 m strips where the road radius is under 150 m. At a radius of 50 m the error of a 1 m strip is 1 / (8 × 50) = 0.0025 m.

Triangles for near, middle and far models are 420, 140 and 40 for an island head, 40, 16 and 8 for a 4 m strip, 320, 96 and 24 for a post, and 180, 44 and 12 for a rubber unit. Near ends at 40 m and middle at 120 m.

The densest place in either city has 1,906 m of separated lane within 410 m, around (593,−281) on University Avenue. Assume all of it uses the rubber system. That is 191 posts and 382 curbs. Within 40 m there are at most 160 m of lane, so 16 posts and 32 curbs use 5,120 + 5,760 = 10,880 triangles. The next band has 320 m, so 32 posts and 64 curbs use 3,072 + 2,816 = 5,888. The remaining 143 posts and 286 curbs use 3,432 + 3,432 = 6,864. The total is 23,632 triangles. The limit is 24,000.

On the Albert block, 10 heads use 4,200, about 63 strips use 2,520 and 10 posts use 3,200. The total is 9,920 at full detail and the limit is 10,000.

The installed detail service chooses by projected pixels. Give each level a `limit` equal to the part's size at 40 or 120 m in a 960 × 540 view. The service returns a whole `batch` key to full detail when its members choose different levels, so give each head, post, unit and 16 m of strip its own key and let `apply` choose its range inside the shared mesh.

The limits here are chosen and nothing has been measured, so record the present counts first. Draw all parts in two meshes, concrete and plastic, with one more pass each in the shadow map. The limit is 4 draw calls in a view. The item adds three 512 × 512 textures for rubber and plastic. In ASTC 4×4 or BC7 with mipmaps each is about 0.35 MB, or 1.05 MB together. Concrete uses the library's textures. No paint texture is added.

**Ground budget.** Paint and curbs share the ground owner's 65,536 extra triangles per page. This item replaces existing strips and adds no ground triangles. Separators are props with their own colliders and support heights.

**Distance.** Keep the pale line and gaps at any distance. Do not remove a head or close an opening. A far strip may merge up to 16 m of straight concrete into one box.

## Milestones

```json
[
  {
    "title": "Albert Street's islands, green crossings and symbols",
    "goal": "Move the curbs and traffic lanes north of Columbia Street and build the ten surveyed buffers, 249.2 m of concrete, ten posts, four green panels and fourteen bicycles at final quality, with working contact, detail levels and the check command."
  },
  {
    "title": "Riding paths, blocked lanes and illegal stopping places",
    "goal": "Publish the path, lane state, detour and stop site records on the Albert and Columbia lanes, and prove them with moving test bodies and stopped cars beside islands and open paint."
  },
  {
    "title": "Bus crossings and the level changes on University Avenue",
    "goal": "Give stops their crossing zones and bus states, correct the raised track at stops 2674 and 2675, and add ramps between road level and the concrete track."
  },
  {
    "title": "Every facility in the playable area",
    "goal": "Complete the 114 playable Waterloo rows with buffers, boxes, green fields, shared streets and all 39 bus zones, move the old cycle data and agree with the aerial map."
  },
  {
    "title": "Kitchener's downtown grid and separator systems",
    "goal": "Build the poured curb, rubber curb and post, two-way track, contraflow lane, bikeway and crossbike links as tested street scenes from surveyed Kitchener blocks."
  },
  {
    "title": "Both cities complete",
    "goal": "Resolve all 1,024 Waterloo and 1,629 Kitchener rows with sources, confidence, links, winter class and separator runs, stream them in the full map and meet the density budget."
  }
]
```

## Acceptance checks

### Shared setup

Milestone 1 delivers `node tools/things/bike-lanes-and-cycle-tracks/check.mjs --through N --out DIR`, an adapter passed to `registerCapture` and a QA object. None exists today. The installed adapter interface has only `prepare`, `ready`, `target`, `observe` and `dispose`. `prepare` takes the scene, test bodies, stage edits and detail level as parameters, and `observe` returns the inspect record. The QA object offers the same inspect call outside a capture. All of it exists only on localhost with `?qa`. Each milestone extends the command. It runs on Ralph and writes lossless images, inputs, revisions and counters outside the source folder. A missing assertion, failed asset or browser error fails the run.

Use a fresh headless Chrome Metal context at 960 × 540 pixels and scale 1. The case has `when` 2026-10-06T13:00:00-04:00, sky Clear and seed 713. It waits for game, fonts, terrain, pose and `bike-lanes-and-cycle-tracks/ready`. The harness cannot hold traffic or residents, so `prepare` clears cars near the view through `navigationTraffic` and hides residents, and `dispose` restores both. "At 3 s" means after 180 steps of 1/60 s. Harness time is simulated, so measure frame time in an ordinary browser run.

Chase views use the normal camera with a vertical field of 55 degrees and pitch 0.22, 4.733 m behind and 2.438 m above the feet. Wide views use a `fixed` camera, whose field is always 56 degrees. Feet heights were read from the present ground file and all feet are inside the play boundary. South and Edge stand behind the present curb until the curbs move, so read their heights again then. Nobody has rendered these views. First confirm that no car, pole or tree blocks each one, and record any seeded vehicle you remove.

| View | Feet | Yaw | Eye |
| --- | --- | --- | --- |
| North | 466.090, 11.841, −1126.355 | 0.478827 | 468.271, 14.279, −1122.154 |
| South | 466.975, 12.437, −1097.520 | −2.662766 | 464.794, 14.875, −1101.720 |
| Edge | 437.258, 10.793, −1181.244 | 0.478827 | 439.438, 13.231, −1177.043 |
| Columbia stop | 396.577, 10.990, −895.655 | 2.028049 | 400.824, 13.428, −897.745 |
| University stop | 725.965, 7.919, −365.501 | 2.022860 | 730.223, 10.357, −367.569 |
| Phillip | −24.333, 12.649, −1194.721 | −3.033785 | −24.842, 15.087, −1199.426 |
| Box | 186.652, 7.508, −750.610 | 0.455598 | 188.734, 9.946, −746.360 |

Wide eyes have yaw 0 and pitch 1.107149, and each looks at the ground 24 m north and 48 m below. Albert wide is four eyes: (525.374,62.420,−974.264), (490.819,61.186,−1040.829), (456.263,59.680,−1107.394) and (433.226,58.845,−1151.772). They look at stations 35, 110, 185 and 235, and each shows from about 30 m before to 45 m after its station. Columbia wide has its eye at (378.087,58.520,−861.666).

### Checks

1. **Milestone 1, player view.** Use North at 3 s. E5 is ahead on the left, with its head nearest the camera and one post on it. The riding lane on the right is clear from station 176 to 209. The curbs at stations 30, 110 and 230 match the table within 0.30 m. Inspect E5: concrete from station 183.5 to 192.5 and a post at 184.7, each within 0.30 m. The dashes from 195.3 to 209.0 have no green under them. Fail if a bar shows on the concrete, if any object is less than 1.2 m from the curb, or if a car body on any lane in `drives` comes within 0.30 m of the concrete. No resident's stroll lies in either riding lane.

2. **Milestone 1, green panels.** Use South at 3 s. The panel from station 136.8 to 123.5 starts 150.0 − 136.8 = 13.2 m ahead. It is 13.3 m long, with a bicycle and arrow pointing away from the camera. Inspect all green in the block. Expect 29.5 + 11.3 + 13.3 = 54.1 m on the west and 13.5 m on the east, 67.6 m in total, within 0.6 m. There is no green from 203.9 to 211.9 on the east.

3. **Milestone 1, wide view and counts.** Use the four Albert wide eyes at 3 s and record the whole block with inspect. Expect 10 buffers, 66 bars before clipping, 12 pieces of concrete with a total of 249.2 m within 1.0 m, 10 posts and 14 bicycles. In the images both sides show pale strips inside white outlines, and every driveway mouth is open.

4. **Milestone 1, contact.** At noon walk the test player from E5's lane at station 188, u 6.2, straight across to u 3.0 at walking speed. The feet rise by 0.145 m within 0.01 m on the concrete and return to the road. Then move the player at the post from station 182.0 to 187.0 at u 4.63. The player's capsule has a radius of 0.29 m, so its centre stops 0.29 + 0.047 = 0.337 m from the post's axis, within 0.01 m, and does not pass through. Register a test ball of radius 0.11 m with the installed physics service and roll it at the strip at 2 m/s. It bounces off and does not enter it. Today the concrete has no collider for it to hit.

5. **Milestone 1, edge of the world.** Use Edge at 3 s. The green panel from 255.5 to 269.0 has white dashes on both edges. The west buffer that starts at 264.5 and its concrete continue past the boundary with no cut end in view. Reload the page at the same pose. The two inspect records are identical.

6. **Milestone 1, reduced detail.** From North, record near, middle and far models of the whole block at the distance where each would first be used: 40 m for near against middle and 120 m for middle against far. Move a 56 degree `fixed` eye back along the lane, keep the same yaw and force each model through `prepare`. At each distance at most 0.1 percent of pixels may differ by more than 8 of 255 levels in any channel, and no connected group of those pixels may exceed 6 pixels. Both limits are chosen.

7. **Milestone 1, performance.** Before the change, record North for 60 s in an ordinary browser run on an idle Ralph, outside the harness, with traffic running. After the change repeat it. The median frame time rises by at most 0.3 ms and the 95th percentile by at most 0.5 ms, both chosen. The item draws at most 10,000 triangles and 4 calls.

8. **Milestone 2, passing a stopped car.** Use Columbia stop. `prepare` places a car body 1.85 m wide and 4.8 m long, 0.20 m from the curb of the 1.59 m westbound lane, with its rear 40 m ahead of the feet. The lane state is `blocked`, since 1.59 − 0.20 − 1.85 is less than zero. For a rider at 5 m/s the detour begins 15 m before the car, shifts 2.05 + 1.0 + 0.35 − 0.795 = 2.605 m and returns within 8 m after it. Move a test body along the path. It never comes closer than 1.0 m to the car. Remove the car. `laneCleared` is sent once.

9. **Milestone 2, islands.** Ask for stop sites on both sides of the Albert block. No site overlaps concrete. The opening from 54.0 to 63.0 is 9.0 m long and is offered to a 4.8 m car, which needs 5.8 m. Place a body in the northbound lane at station 105. A rider at station 80 is sent out at the opening from 76.5 to 90.0. A rider at station 95 receives `wait`.

10. **Milestone 2, edge values.** Set a body so that the free width is 0.99, 1.00 and 1.01 m. The states are blocked, clear and clear. Ask for detours at 0, 2, 5 and 9.72 m/s. The lead distances are 8, 8, 15 and 29.16 m. Add two overlapping bodies and remove one. The lane stays blocked and no event is sent.

11. **Milestone 2, advised limits.** For a test kilometre of painted lane beside shops, the limits at 12:00, 21:00 and 02:00 are 1.5, 0.75 and 0.3. Beside a painted buffer at noon the limit is 1.05. Behind a poured curb it is 0. Repeat with seed 713. The rounded results are the same.

12. **Milestone 3, bus crossing.** Use Columbia stop and Columbia wide. Stop 2514's pole projects to (373.600,−883.458). The dashed zone runs from (391.546,−892.288) to (364.627,−879.043), which is 30 m, within 0.3 m at each end. Milestone 3 delivers a test bus body 2.64 m wide. Move it along the stop path at 5 m/s and call `occupy` with stop 2514. Events arrive in the order crossing, blocked, clear. While it stands at the curb its outer side is 2.94 m from the curb and 1.35 m inside the traffic lane. A test rider behind it stops and does not enter the bus.

13. **Milestone 3, level change.** Use University stop at 3 s. The lane beside stop 2674 is at road level with a dashed white line and no curb between it and the traffic lane. Walk a test body west along the path past the stop and up to the concrete track. `Physics.height` along the path rises 0.12 m over at least 1.2 m, and no two samples 0.10 m apart differ by more than 0.02 m after the road's own slope is removed. Inspect stop 2675. No raised track lies between (472,−247) and (539,−279).

14. **Milestone 3, forbidden objects.** List every separator, post and rubber unit within all bus zones built so far. The count is 0. As an edge case put a test pole 12 m before a junction edge on the approach side. The zone is 20 + 10 = 30 m long before cutting. If the pole is 4 m before the junction edge, the zone ends at the junction and is 24 m long.

15. **Milestone 4, buffers and boxes.** Use Phillip at 3 s. Two thin lines 0.5 m apart run beside the lane with bars 5.0 m apart within 0.2 m, and they break at the driveway. Use Box at 3 s. The green box is 6.30 by 3.41 m within 0.1 m, with a bicycle inside, a driver bar behind and a thinner bar in front. Asphalt grain shows through the worn green.

16. **Milestone 4, coverage.** The report lists 114 rows and 26,740 m inside the boundary within 5 m, split as in Coverage, and 39 bus zones. Every row has type, side, width, level, build and confidence. Albert Street south of University Avenue has no invented sharrow. From an eye at (166.000,55.565,−749.000), yaw 0, pitch 1.107149, the wide view shows both Phillip Street boxes and the four green crossings.

17. **Milestone 4, aerial map.** Open the map over Albert Street and over Phillip at Columbia. Every green field and buffer on the ground appears at the same place on the map within 0.5 m. No field is drawn twice. Then load the page in an ordinary browser run that answers the pack request with 404, because the harness stops on any failed request. The game loads, every other feature is ready, the paint is present and the report names the failed file. Repeat with one bad page and drive into it. The area still loads.

18. **Milestone 5, poured curb scene.** Build a straight 90 m scene at local origin from the Water Street South survey, travel toward local −z. The curb is 0.50 m wide with rounded ends. It breaks from station 41.5 to 58.5. In the break, squares of 0.40 m repeat every 0.80 m, so there are floor((17.0 − 0.4) / 0.8) + 1 = 21. The yellow dashes are 4.0 m apart and become solid 15 m before the end. View it from feet at station 20 on the right path with the chase camera, and from 48 m above with pitch 1.107149. Two test bodies pass in opposite directions with 0.80 m between them.

19. **Milestone 5, rubber curb scene.** Build a straight 90 m scene from the Belmont pattern and use the same two cameras. Expect 10 posts and 18 curbs. For runs of 9 m and 19.9 m expect 1 and 0, then 2 and 2. A car 4.8 m long offered the 6 m gap is a stop site with weight 0.2. At 60 m the dotted dark line differs clearly from the pale poured curb.

20. **Milestone 5, contraflow and bikeways.** Build a Duke Street East scene with a one-way traffic lane and a 1.5 m lane against it. The dividing line is yellow and 0.20 m wide and the bicycle and arrow face opposing traffic. Build a bikeway scene with a 3.5 m lane and two sharrows. The path is at the lane centre, 1.75 m from either edge. With a 4.2 m lane it is 1.0 m from the right edge. Join a crossbike to a facility end 2.9 m away and to another 3.1 m away. The first joins and the second is reported.

21. **Milestone 6, both cities.** The report gives 1,629 Kitchener rows with 194,067 m and 1,024 Waterloo rows, with each type as in Coverage, or a newer dated service count with the change listed. Seven Kitchener boxes are present, six with an area and one as a line. No row has a missing confidence, no separator crosses a mapped driveway and no path joins two levels.

22. **Milestone 6, winter.** On the Albert block set `snowDepthM` to 0.10 through the installed `environment-state` fixture, as a global value, at noon with overcast sky, and use North. Paint, green and most of the bars are covered. The posts and the raised line of the concrete can still be seen. Set the lane's ground cells to 0.02 m through the same fixture's `local` rows and leave the road at 0.10 m. The rider's path is the lane. With 0.10 m in the lane and 0.02 m on the road, it is the traffic lane.

23. **Milestone 6, density and streaming.** Build a scene with 1,906 m of rubber system within 410 m of the camera. Expect 191 posts and at most 382 curbs, at most 24,000 triangles and 4 draw calls. Then, in an ordinary run, drive a test car at 14 m/s along University Avenue across three page boundaries. No separator, line or symbol appears or moves inside 120 m of the camera, and no frame is longer than 50 ms, a chosen limit.

24. **Milestone 6, reduced against full.** Repeat check 6 in the Water Street and Belmont scenes at the same limits.

## Out of scope

Bicycles, riders, fear, hand signals and doorings belong to `bicycle-riding` and `cyclist-traffic-behaviour`. Bending posts, planters, bike signals and box signs belong to `bike-lane-separators`, and other signs to `bicycle-route-signs` and `regulatory-signs`. Paint belongs to `lane-and-road-markings` and crossing marks to `crosswalks`. Illegal stoppers, tickets, towing, bus motion, shelters, pads, trails, bicycle racks, plowing, repairs and road works belong to their own items. Columbia Street's planned 2028 lanes are not built.
