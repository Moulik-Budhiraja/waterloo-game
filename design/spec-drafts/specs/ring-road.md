# Ring Road

## Summary

Ring Road is the 2,630 m loop around the University of Waterloo's main campus. The game already draws its lanes, curbs, bays and most of its paint. This item turns the loop into one checked record, corrects wrong surfaces and gives the road its working day. Each of its 17 marked crossings gets the right control. Students cross in surges between classes, and cars take longer to get round because they stop. Cars use the lots, buses use the bays, and delivery and waste trucks come and go at their own hours.

The crawl at class change is a result, never a speed setting. Counters beside the road show the same free speed in a class-change quarter as in any other. Cars lose their time at the crossings.

This item is records, schedules and a small service. Other items draw and control the parts they own. No check in this document has been run in the game.

## References

All sources were read on 24 December 2026.

### Counts

- [University of Waterloo DataHub, Mapping Mobility](https://datahub.uwaterloo.ca/api/studies/mapping-mobility), 15-minute optical counts. I used [sensor 9000010791](https://datahub.uwaterloo.ca/api/studies/mapping-mobility/series?sensor_id=9000010791&start=2026-10-01&end=2026-11-01&day_type=all&vehicle_type=all_motor_vehicles) at the Davis Centre (DC) and sensor 9000010762 beside the General Services Complex (GSC). Rows needed a passed quality flag and 80% uptime. The sensors read zero after about 18:45, so they say nothing about the night.
- [Shift:Mobility plan](https://uwaterloo.ca/sustainable-transportation/sites/default/files/uploads/documents/shiftmobility_compressed_secure_aoda_april-29-2026.pdf), 29 April 2026, pages 18 to 21. Take: over 2,500 vehicles a day on Ring Road, over 9,000 pedestrian crossings a day between East Campus and William Tutte Way, waste hauling before classes start, most deliveries sent through Central Stores, and heavy delivery activity at the Student Life Centre (SLC), South Campus Hall and William Tutte Way. The raised crossings, bike lanes and 30 km/h limit in it are proposals. Do not build them.

### Rules and history

- [UW traffic regulations](https://uwaterloo.ca/sustainable-transportation/about/regulations), undated. The campus limit is 40 km/h. Bicycles and scooters are limited to 20 km/h. A commercial permit allows one hour of loading.
- [Daily Bulletin, 18 January 2016](https://uwaterloo.ca/daily-bulletin/2016-01-18): all-stop crossings outside Needles Hall and the Quantum-Nano Centre since 2013, and signs reading "stop for pedestrians" at six crossings on the east side.
- [Celebrating Pride at UWaterloo](https://uwaterloo.ca/news/presidents-news/celebrating-pride-uwaterloo), 30 May 2023: rainbow walkways at the main entrances on University Avenue and Columbia Street, with no drawing.
- [Ten Waterloo landmarks](https://uwaterloo.ca/news/10-waterloo-landmarks-shape-student-experience), 31 August 2026: "If campus has a main street, it's Ring Road."
- [Plant Operations notice 3412](https://plantops.uwaterloo.ca/service-interruptions/notice.php?ID=3412): asphalt repair on 28 July 2026 at the Transit Plaza Road junction, and in a single lane from the Lot L entrance to the Commissary service road.

### What it looks like

The City of Waterloo [spring 2026 aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44) has 0.10 m pixels. I read 40 places by eye, within 0.3 m. Never ship or trace it.

- [University entrance](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537198.6,4812969.9,537216.6,4812987.9&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&layers=show:44&f=image): a ladder crossing with yellow plates at both ends. A worn rainbow band lies along its north edge inside a white border.
- [Matthews Hall crossing](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536695.3,4813542.1,536713.3,4813560.1&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&layers=show:44&f=image): a brown paver-coloured band 2.5 m wide. A worn rainbow band between two white lines lies along its west edge. The second band, 49 m further east, is plain brown.
- [Crossing by the engineering lots](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536935.4,4813642.9,536953.4,4813660.9&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&layers=show:44&f=image): two side lines and thin worn rungs, yellow plates, and three or four small white yield triangles on each approach.
- [Laurel Creek side](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536739.0,4813203.1,536803.0,4813267.1&bboxSR=26917&imageSR=26917&size=800,800&format=jpg&layers=show:44&f=image): yellow-hatched edge strips on both sides.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, data of 1 June 2026: 40 km/h, two lanes, lit, four speed humps, and the control at each crossing.
- [UW ParkingView](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/ParkingView/FeatureServer/0), edited 15 September 2026, for the use of each lot.

### Feel

The feel comes from walking into a surge and driving through one. GTA V is the benchmark for street life. No footage was timed, so every reaction time below is chosen.

### In the game now

This was read in the code or computed in Node, not watched.

- `tools/streets-profile.mjs` holds the measured guide of the loop as `profiles.ring`: 2,632 m, 30 cross sections, 11 bays, 12 stop positions, 17 crossings and the side roads. `tools/streets-ring.mjs` paints the bays. `tools/streets-crossings.mjs` fits the paint of each crossing. Its `rainbow` fit draws one band today, at (471, 705), off the loop. All of them write `public/assets/campus.json`.
- `streets` rows 5004 to 5053 are the loop. Rows 5002 and 5003 are the divided entrance.
- `Corridor` in `src/things/ground-surfaces/ring.ts` cuts the loop's ground, curbs and walks from those rows. Its `stageGround` changes curb blends only.
- `src/traffic.ts` runs cars on `drives` 24 and 25. A car stops at each stop position, holds for 0.82 to 1.46 s and leaves without looking at the crossing again. `yieldWalk` brakes for a person in its path or due there within 1.31 s, but only within 112 m of the player, and only for people who carry a `route` or `mode`.
- The loop starts with the cars the constructor places (37 on both lanes in Node at its default hour) and gains cars from Hagey and Seagram. `advance` never meters a loop lane, and the clock moves no cars. At each exit ahead a car leaves with a chance of 0.554. No car enters a lot. `physics-and-ragdoll/cars.ts` moves cars in the game, `advance` in Node.
- `Crowd.find` runs every 0.228 s, ranks people within 107 m (78 m on a phone) and keeps the first 43 (26), less `reserved`. Its 1,609 strolls walk there and back for ever, and five of them use a marked crossing. At STATION 23 to 27 strolls are already in range.
- `navigation` can guide a resident with `plan` and `guide`, and stops cars within 45 m for an occupied gate. A gate admits one person at a time, so it cannot carry a surge.
- `uw-course-timetable` has no released term (`ready: false` in `release.ts`), so `flow` and `itinerary` return `unavailable`.
- `src/ring-station.ts` owns the four ladders and curbs at the light rail station.
- The two brown bands are drawn. The rainbow bands and July 2026 repairs are missing.

## Player experience

**First walk.** I leave Davis at 10:35 on a Tuesday. A car goes by about every half minute. I cross at a ladder and a driver stops for me.

**Class change.** At 12:50 the doors open. Within a minute there are people on every path. They reach the station crossing from both sides and do not stop, because the cars are already waiting. Three cars stand nose to tail. A gap comes, the first car rolls through, and the next group closes in behind it. By 13:05 the road moves again.

**Driving it.** I turn in from University Avenue and the first stop sign is 18 m away. At night the lap takes about six minutes and I am alone at the stop signs. At 12:50 it takes over seven, and the 200 m between the station and Davis takes about 70 seconds. I am never blocked for good.

**Early morning.** Before 8:00 a waste truck stands at a service door. By 8:20 cars turn in one after another at the Lot N gate.

**Learning the campus.** Each zone below looks like itself, so I need no map.

**The camera** is the normal one. No message, icon or outline appears.

**A bad version** has any of these: a constant trickle of walkers all day, a crowd that appears at the curb, cars that slow down on an empty road at class change, a queue that never clears, cars that push through people, a crossing with nobody near it that still holds traffic, vans left in a lane with no driver, or a bus that stops in the lane beside its empty bay.

## Behaviour and numbers

### Stations and sides

Give every place on the loop a station `s` in metres. Station 0 is at (169.04, 122.74) at the University Avenue entrance, and `s` grows clockwise. A positive offset is to the right when walking clockwise, which is the campus side. A negative offset is the outer side. x is metres east and z is metres south.

The row geometry gives a length of 2,630.1 m. The guide in `streets-profile.mjs` gives 2,632 m. Use the row geometry, and scale guide stations by 2,630.1 ÷ 2,632 = 0.9993. Drive 25 runs clockwise on the campus side. Drive 24 runs the other way. All buses run clockwise.

The road is 8.25 to 9.35 m wide, 8.67 m in the median, so each lane has about 4.3 m. The ground is lowest near station 210 at −0.50 m and highest near 1,320 at 12.20 m. The steepest 50 m is 5.5%, ending at station 1,190.

### Zones

|Zone|Stations|What tells the player where they are|
|---|---|---|
|South|2,530 to 330|Planted divided entrance, flags at South Campus Hall, first rainbow band|
|West|330 to 981|Asphalt cycle path on the outer side, Path 1 West, twin crossings at Needles Hall|
|Creek|981 to 1,261|Yellow edge strips, creek and lawns, few buildings close to the road|
|North|1,261 to 1,700|Villages Road, club, brown and rainbow bands, North Campus Road mouth|
|Service|1,700 to 1,930|Lot L and Lot N gates, Commissary, GSC, July 2026 patch|
|Station|1,930 to 2,140|Four ladders at the plaza, loading stalls, Davis bay|
|East|2,140 to 2,530|Fence and trees outside, bridge overhead, engineering buildings close inside|

No zone boundary may show in the ground.

### The seventeen marked crossings

|Station|Street row|Position|Look today|Control|Share|
|---|---|---|---|---|---|
|13.0|3185|(161.8, 133.6)|Ladder and rainbow band|Stop|0.20|
|615.9|1800|(−142.4, 193.9)|Worn ladder|Stop|0.15|
|628.5|3805|(−143.9, 181.3)|Worn ladder|Stop|0.15|
|839.0|1789|(−186.6, −23.9)|Ladder|Stop|0.20|
|860.2|1790|(−193.7, −44.0)|Ladder|Stop|0.20|
|1,117.4|2119|(−401.9, −168.4)|Ladder, triangles|Yield|0.30|
|1,513.6|3042|(−338.0, −441.9)|Brown band and rainbow band|Stop|0.25|
|1,562.9|3044|(−293.7, −463.5)|Brown band|Stop|0.25|
|1,776.6|4148|(−98.2, −541.3)|Worn thin ladder, triangles|Yield|0.25|
|1,954.9|1764|(4.0, −402.7)|Worn ladder|Stop|0.92|
|1,969.3|3047|(11.2, −390.3)|Worn ladder|Stop|1.38|
|2,112.4|2638|(95.1, −274.7)|Ladder|Stop|0.50|
|2,128.0|2031|(105.6, −263.2)|Ladder|Stop|0.50|
|2,177.8|1754|(139.1, −226.4)|Ladder, triangles, under the bridge|Yield|0.40|
|2,335.6|4278|(259.0, −123.9)|Ladder, triangles|Yield|0.15|
|2,390.8|4276|(287.8, −78.7)|Worn ladder, triangles|Yield|0.15|
|2,601.2|3186|(186.9, 100.0)|Ladder|Stop|0.20|

The twelve stop-controlled crossings form six pairs. Each pair has one stop position per direction, before the first crossing a driver meets. These are the twelve positions already in drives 24 and 25: stations 17.7, 630.1, 862.9, 1,565.3, 1,973.4 and 2,132.1 anticlockwise, and 611.9, 835.2, 1,510.1, 1,951.4, 2,109.8 and 2,598.9 clockwise. A driver stops at the line, then only yields at the second crossing.

"Share" is the number of people a crossing carries, divided by the total at the Davis pair. The sensor counts the Davis pair, 1.00. The station pair is 9,000 ÷ 3,909 = 2.30, from the Shift plan and the 12-hour sensor sum, split 40 to 60 because the wider path leads to the second ladder. All other shares are chosen from the buildings each crossing links. They add up to 6.15.

### The eleven bare crossing places

Paths also meet the road at stations 111.4, 202.1, 413.4, 527.7, 703.6, 895.7, 941.5, 949.5, 1,250.8, 1,586.5 and 1,640.4. The aerial shows plain asphalt at the four I opened (413, 703, 895 and 945). Give each one 0.015 (chosen), which adds 0.165 and makes 6.315 in all, or 6.315 × 3,909 = 24,685 crossings on a teaching day.

A walker waits for a gap here, and a driver brakes for anyone in the road. Do not paint them. Rows 3521, 4442 and 1686 end near the centre line and share that point with rows 3601, 124 and 719, which carry on across. The compiler must treat each pair as one crossing. Row 4260 (station 1,640.4, outer side) has no partner. The nearest is 4261, 7.8 m along on the campus side. Join it to walkable ground opposite, or list it as `unmatched`.

A body-sized probe crossed all 28 places in Node against the shipped collision data. It found nothing within 6 m of the centre line and no height step above 0.05 m.

### How many people cross

Let `q(t)` be the median count of the Davis sensor for the quarter-hour, on ten teaching Tuesdays (15, 22 and 29 September, 6, 20 and 27 October, 3, 10, 17 and 24 November 2026):

|Hour|:00|:15|:30|:45|
|---|---|---|---|---|
|7|1|10|15|34.5|
|8|66|**132.5**|56|43.5|
|9|50.5|62|91|**138.5**|
|10|81|70.5|50|54|
|11|81.5|**154**|98|79.5|
|12|69.5|85.5|109|**198.5**|
|13|112.5|85|58|66.5|
|14|92.5|**176.5**|106.5|69|
|15|65.5|71.5|81|**165.5**|
|16|119.5|99.5|92.5|73.5|
|17|81.5|**118.5**|100|86.5|
|18|77.5|64|50|40|

The 7:00 and 7:15 values come from neighbouring Wednesdays. The 18:30 and 18:45 values are chosen, because the sensor fades with the daylight. The table adds up to 3,984.5. From 19:00 the count falls in a straight line from 36 to 6 at 23:00. It is 2 from 23:00 to 6:45 (both chosen).

On Mondays, Wednesdays and Fridays, 50-minute and 80-minute classes overlap. The Wednesday medians show more and smaller surges: 124.5 at 8:15, 111.5 at 9:15, 123 at 9:45, 98 at 10:15, 145.5 at 11:15, 134 at 12:15, 150 at 12:45, 114 at 13:15, 152 at 14:15, 167.5 at 15:45 and 133 at 17:15. The 12-hour sums are 3,909 on Tuesdays and 3,962 on Wednesdays. Use the Tuesday table on Tuesday and Thursday and a Wednesday table, stored the same way, on the other three days.

**Other days.** Multiply by these ratios of 12-hour medians at the same sensor:

|Day|Walkers|From|
|---|---|---|
|Teaching weekday|1.00|3,590, 59 days|
|Teaching Saturday|0.37|1,324, 11 days|
|Teaching Sunday|0.24|870, 11 days|
|Reading week weekday|0.33|1,178, 5 days|
|Exam weekday|0.47|1,683, 9 days|
|Break weekday|0.35|1,246, 7 days|

A holiday uses the Sunday factor (chosen). When the factor is below 1, replace each surge quarter by its `b` from the next section, then scale the table so that its 12-hour sum is the factor times the Tuesday table's. Exam days keep a surge, at the Tuesday table's times until a term is released and then at the exam blocks from `uw-course-timetable`. `ambient-population-density` owns the effect of weather on trips.

**Inside the surge quarter.** A class ends ten minutes before the next one starts. For a Tuesday surge quarter with count `Q`, let `b` be the smallest of the three quarters before it and the three after it. The first five minutes run at `b ÷ 15` people a minute. The next ten minutes run at `(Q − b ÷ 3) ÷ 10`.

|Change|Q|b|People a minute at the Davis pair|At the station pair|
|---|---|---|---|---|
|8:20|132.5|15|(132.5 − 5.0) ÷ 10 = 12.8|29.3|
|9:50|138.5|50|12.2|28.0|
|11:20|154|50|13.7|31.6|
|12:50|198.5|58|(198.5 − 19.3) ÷ 10 = 17.9|41.2|
|14:20|176.5|58|15.7|36.2|
|15:50|165.5|65.5|14.4|33.1|
|17:20|118.5|73.5|9.4|21.6|

The rate at crossing `c` is its share times the Davis rate. At 12:50 the busiest crossing, row 3047, gets 1.38 × 17.9 = 24.7 people a minute. At 3:00 it gets 1.38 × 2 ÷ 15 = 0.18, or one person every five and a half minutes.

The table decides everything today. When `ambient-population-density` exists, or `flow(place, instant)` of the timetable stops returning `unavailable`, a dated change from it (a cancelled class, a fire drill, a closed building) replaces the table for the crossings on that route.

### Who they are

Ring Road publishes how many people should cross. `ambient-population-density` will supply residents with a reason. No planner gives anyone a trip across campus today, and only 168 of the 2,493 residents in `population.json` have the duty `student`. Until that item is built, milestone 3 uses a fixed list of commuters:

1. **Names.** The list has 600 commuters (chosen). In the ten minutes after 12:50, 2.8 × 179 = 501 people are due at the busiest place below, and 60 more allows for chance. Commuter `n` is `residents.role('ring-road', n, undefined, 'student', 9200000000 + n)`, followed by `residents.alias(9200000000 + n, id)`. Strolls get their names this way. The same `n` is the same person every day, so nothing needs saving. Create a role when it is first needed. A commuter rests for 10 minutes between crossings.
2. **Bodies.** Add an optional set of functions, `Crowd.guests`, called in `Crowd.find` just before the loop over `encounters.active`. After the sort is too late. [Personal records](personal-records.md) plans the same hook as one function. The first one built makes it a set. Each guest is `{id, x, y, z, a, action: 'walk', route, rank}`. `route` is a one-way `Stroll`, so today's `yieldWalk`, animation and speech work. `sample` turns a stroll round at its end, so remove the guest before that. Hold a walker with `route.time -= dt`, as `crossingUsers` does. `rank` is the distance less 18 m, the same as a priority 2 stroll.
3. **Where they start.** The compiler gives each crossing end a list of starts within 80 m along the walks: registered entrances, and points behind a building corner. A person appears or leaves only there, or outside the view and 15 m away, or at least 60 m from the player. Someone who cannot is late by up to 60 s and then counts as `unfilled`. An unfilled person in range holds no car.
4. **How many.** Give bodies to crossings within 85 m (56 m on a phone), so that 20 m of walk on each side stays inside the 107 m range. A walk of 48.7 m keeps a person for 36.3 s, so 41.2 a minute needs 25 bodies at the station pair. The worst place, station 2,028, has rows 1764, 3047 and 2638 in reach and needs 31. The limit is 31 bodies on a desktop and 18 on a phone (chosen), and 12 places stay for others. At STATION, 25 walkers and 27 strolls exceed 43, so the farthest strolls lose their bodies. If everyone must start 60 m away, 31 bodies carry 31 × 60 ÷ (128.7 ÷ 1.34) = 19 people a minute, not 41.
5. **Shortage.** `stats()` reports everyone late or unfilled. Never copy a resident or fill a gap with an unnamed body.

Beyond that range the same seeded arrivals still hold cars, as groups with a time and no person. When the player comes within range, each new arrival gets a person. A group already on a crossing stays a number until it has finished.

Group sizes are 1, 2 and 3 with weights 0.45, 0.35 and 0.20 (chosen, mean 1.75). `group-walking-and-formations` replaces this.

### Crossing and waiting

The crosswalks item decides who goes first, and `crossover-signs-and-beacons` decides whether a driver yields at the five yield crossings. Until those are built, use these rules in the existing `Traffic`. Add an optional `crossingLimit(d, dt, time)` that `advance` reads beside `pedestrianLimit`, for every car, however far the player is. Do not reuse `pedestrianLimit`: navigation has already set that single callback.

- **At a stop.** The car stops, holds for its present 0.82 to 1.46 s, and leaves when no person is on the crossing and none is within 2 s of stepping onto it. At 1.34 m/s that is 2.7 m. A person takes 8.67 ÷ 1.34 = 6.5 s to cross.
- **At a yield crossing.** A car that can stop at 2.0 m/s² stops for a person on the crossing or within 2 s of it. From 8.0 m/s it needs 16 m. Closer than that it goes on, and the walker waits. The present brake curve starts at 11.1 m and slows by up to 2.9 m/s².
- **Walkers.** A person steps out only when each car coming towards the crossing has stopped, or can still stop at 1.5 m/s² or less. From 8.0 m/s that is 21 m. They first look at the car for 0.3 to 0.6 s (chosen), and keep walking while they look if it is still.
- **The courtesy gap.** After a driver has waited 20 s at the front of the queue (chosen), the next group to reach the curb waits and lets one car go. One gap lets exactly one car per lane through.
- **Creeping.** After 8 s at the front a driver may roll forward at 0.4 m/s until the bumper is 0.6 m from the crossing.
- **The horn.** At most one short tap per wait, only after 25 s, with a chance of 0.15 (chosen). `horns-and-honking` can replace it.
- **Following.** The next car reaches the line at least 3.2 s after the one ahead leaves it. It must make its own stop.

Without the courtesy gap, the busiest crossing at 12:50 gives a mean wait of about 24 s in the model below, and one driver in twenty waits over 74 s.

### What the crawl looks like in numbers

Vehicle counts come from [traffic population](traffic-population-mix.md), which is not built: 26 in the 12:45 quarter at Davis in both directions, or 52 an hour in each lane, and 39.5 in the 8:15 quarter. The lane speed is 8.0 m/s, which is 28.8 km/h. The sensors' 85th percentile speeds are 25 to 30 km/h beside GSC and 21 to 28 at Davis. They are no lower in class-change quarters.

I ran one car of `ratio` 1 and `priority` 0.5 round the real `Traffic` in Node with nobody about. The lap took 357.7 s in drive 24 and 354.8 s in drive 25, with 34 s for the 200 m. That is 4.6 s lost at each of six stops, hold included.

The table comes from a separate Node model of the rules above, with random arrivals, 1,000 runs of ten minutes for each crossing and that 4.6 s. It is not the game.

|Time|Lap|Mean speed|Stations 1,940 to 2,140|Mean wait at row 3047|Longest queue there, 95th percentile|
|---|---|---|---|---|---|
|Tuesday 3:00|358 s|26.4 km/h|35 s|under 1 s|1 car|
|Tuesday 10:30|373 s|25.4 km/h|42 s, 17.2 km/h|about 2 s|2 cars|
|Tuesday 8:20|415 s|22.8 km/h|62 s, 11.7 km/h|10 s|3 cars|
|Tuesday 12:50|431 s|22.0 km/h|69 s, 10.5 km/h|13 s|3 cars|

So a driver loses 73 s in the lap at 12:50. `stats()` lists any queue of more than six cars in one lane. If a queue reaches the previous crossing, no car may stop on that crossing.

### Speed and humps

Four speed humps cross the loop: OpenStreetMap nodes 13647854006 at station 195.9, 1585304159 at 665.0, 11242534970 at 1,101.1 and 1675294015 at 2,278.1. [Traffic calming](traffic-calming.md) owns their shape, paint and speed. Drivers cross them at about 25 km/h. This item only passes their IDs and stations.

People on bicycles keep to 20 km/h (5.56 m/s). The sensor saw 0 to 5.5 of them per quarter at Davis. A car behind one passes only by the traffic item's own rule.

### Entrances and lots

Twenty-five places where a road, lane or gate meets the loop, besides the main entrance:

|Kind|Stations|
|---|---|
|Roads (3)|1,282.0 Villages Road, 1,537.9 North Campus Road, 1,962.2 William Tutte Way inside and Transit Plaza Road outside|
|Lots (7)|88.2 Lot HV, 245.2 Lot H, 514.8 Lot EC, 850.6 Lot D, 1,437.4 Lot R outside and Lot M inside, 1,617.7 Lot N, 1,724.8 Lot L inside and Lot N outside|
|Path open to service vehicles (1)|622.2 Path 1 West|
|Service (14)|229.4, 297.1, 324.8, 895.7, 1,043.9, 1,141.0, 1,254.4, 1,355.6, 1,837.6, 1,892.8, 2,120.7, 2,290.5, 2,466.6, 2,579.4|

Each entrance record has the side, width, street rows, stop line, gate, permit and the lanes it joins. Lot use comes from ParkingView: B, H, L, Q and R are reserved, N is for student permits and visitors, and M, D and HV are for visitors. EC is marked `unverified` until its row is matched. Lots B and Q are reached by other roads. At Lot EC, aisle row 266 (510.8) and service row 964 (520.4) also meet the loop. They are parts of the 514.8 mouth. The game has fixed gate posts at HV, H and EC (stations 89.6, 243 and 512) and none at L, M, N or R.

**Who turns in.** Of the cars counted beside GSC, this share turns into a lot (all chosen):

|Hours|Turn in|Come out|
|---|---|---|
|7:00 to 10:00|45%|5%|
|10:00 to 15:30|20%|20%|
|15:30 to 18:30|5%|45%|
|Other|10%|10%|

Split them by lot: N 0.24, H 0.16, M 0.15, R 0.13, L 0.13, D 0.12 and EC 0.07, which add up to 1.00. HV takes visitors to events only, so it gets no lane until an event needs it. In the 8:30 quarter 59 cars pass GSC and 59 × 0.45 × 0.24 = 6.4 enter Lot N, one every 141 s.

**At a gate.** Milestone 4 replaces the fixed posts at H and EC with a moving arm and adds one at L and N (`inferred`). The driver signals 32 m before the turn, as `Traffic` does now, stops with the window beside the reader, waits 2.0 s, and the arm rises in 1.5 s. The car leaves at 2 m/s and the arm falls 1.0 s after it clears, so one car takes about 8 s. At 8:30 the gate is busy 8 ÷ 141 = 6% of the time. If three cars wait, the third may stand on Ring Road. The next driver goes round the loop once and tries again. All values here are chosen until `uw-parking-lots` replaces them.

**Where the car goes.** Give each lot a lane in and a lane out, 15 to 40 m long, compiled into `drives` with the loop. A lane in has `from` and a lane out has `next`. Two present rules must change for them. `choose` gives every exit of a loop 0.554, so seven lots would empty the road: give each new exit its own chance from the tables above, drawn from a separate seed so that other cars keep their random numbers. `advance` spawns cars at the start of any lane without `from`: skip that for a lane out. Compile the same at the three road entrances, for closures. The car takes a free stall from the `parking` rows (974 banks) and becomes a parked car with the same body, colour and owner, through the calls `Driving.store` makes. `Driving.unstore` is the way back. A car that comes out was parked there. If the lot is full or not loaded, the driver leaves by the lane out. A car is never removed in view or within 90 m of the player.

### Buses and bays

Eleven bays stay as they are: ten on the campus side at 17.8–50.3, 118–196.5, 469–508, 544–594, 735.5–785.5, 861.9–900.3, 1,291.3–1,317.3, 1,514.9–1,586.4, 1,972.3–2,106.3 and 2,544–2,572, and one outside at 727–795. Nine have yellow hatching, and those at 727 and 861.9 have none. A tenth hatched band, 954.6 to 1,010.4, lies on a straight curb. School and charter coaches wait at 118 to 196.5.

The stops are 2515 South Campus Hall, 2516 Environment 3, 2530 Quantum-Nano Centre, 2518 University Club, 2519 Matthews Hall and 1123 Davis, plus a FedBus post at 2,040. [Bus stop pads](bus-stop-pads-and-bays.md) owns the bays and the bus items own the timetable.

This item adds three rules for cars. A car never stops in a bus bay except at the five loading stalls (1,977.9 to 2,013) and two accessible stalls (2,013 to 2,022 and 2,023.8 to 2,031.3) beside Davis. `streets-ring.mjs` paints nine lines there, not nine stalls. A car behind a bus that is pulling out lets it go, as `yieldWalk` does today. People leaving a bus cross at the nearest marked crossing, or behind the bus after it has gone.

### Service and delivery

|Trip|Weekday trips|When|Where it stops|How long|
|---|---|---|---|---|
|Waste and recycling truck|2|6:15 and 7:15, gone by 8:00|895.7, 1,837.6, 1,962.2, 2,120.7, 2,466.6|4 to 7 min each|
|Central Stores van|3|9:05, 11:05, 14:05|Commissary, William Tutte Way for the SLC, Davis, South Campus Hall|5 to 9 min|
|Couriers and food suppliers|17|7:00 to 19:00, none in the ten minutes of a class change|Loading stalls at Davis, William Tutte Way, 229.4, 2,579.4|4 to 18 min|
|Plant Operations pickup or cart|6 loops|7:30 to 16:00|Any service mouth|10 to 40 min|

The traffic item gives trucks 1% of the 1,733 cars that pass GSC between 7:00 and 19:00, which is 17. Trip numbers, times and stays are chosen, and no commercial vehicle stays over an hour.

Seventeen visits of 11 minutes fill 187 ÷ 720 = 0.26 of a stall on average. The aerial shows more, so two of the five stalls also hold permit vehicles from 8:00 to 16:30 (chosen). When every stall is taken, a driver goes on to William Tutte Way and then does one more lap, and never stops in the travel lane.

A driver is a resident or has an outside identity from the traffic item. They get out, carry something in through a real entrance from `CampusRegistry.entrances`, and come back. If the walk cannot be drawn, they stay in the cab.

Until `campus-service-vehicles` and `delivery-vehicles` exist, use body 1, the tallest of the four present car bodies at 1.79 m. Record these trips as `standin`.

### Surface corrections

|Place|Change|Source|
|---|---|---|
|Station 13, north edge of the ladder|Rainbow band 8.5 × 1.8 m, 70% worn, white border 0.15 m|Aerial and 2023 page|
|Station 1,513.6, west edge of the brown band|Rainbow band 12.1 × 1.5 m across the road and the bay end, 60% worn, white lines 0.20 m|Aerial and 2023 page|
|Transit Plaza Road junction, 1,955 to 1,969|Asphalt laid on 28 July 2026, about 12% darker, saw-cut edge|Notice 3412|
|Clockwise lane, 1,724.8 to 1,837.6, 3.4 m wide|The same|Notice 3412. The lane, width and end station are inferred|
|Both approaches of the five yield crossings|Four white triangles per approach, or the number the aerial shows. Sent to the marking item, with no fallback drawing|Aerial|
|Outer curb, 1,780 to 1,953, 1,972 to 2,106 and 2,132 to 2,334|Keep the three fence runs. Planters only where the planter item has a surveyed row|Aerial|

Add both bands as `rainbow` fits to `ring/13.5` and `ring/1514.8` in `tools/streets-crossings.mjs`. The paint kinds `pride0` to `pride5` already give six even stripes, red to violet, running along the band. Add a `wear` number that mixes each piece towards the asphalt colour. `src/aerial.ts` draws every pride stripe white, so give it the colours too. The art is worn away and has no published drawing, so mark it `inferred`. The white border closes both ends. The ground mesh has no vertex colour, only a `surface` code. For the two repairs, add dated outlines to `Corridor` and one new code that the ground shader in `src/graphics.ts` draws as asphalt at 0.88 of its brightness. Footsteps, tyres and `surfaceAt` must still report asphalt. At station 13 the aerial shows triangular shapes at the campus end. Add chevrons only if a dated photograph confirms them.

### Forward and return timing

A wait starts when the car's speed falls below 0.3 m/s at the line, and ends when its front axle crosses it. If the player walks away, nothing resets. If the player blocks the crossing, cars wait. After 30 s the traffic item's rule for a blocked road decides. This item reads no input.

## States and edge cases

- **Night.** Walkers follow the low table. Drivers still stop at stop signs on an empty road.
- **Reading week, exams, breaks and holidays.** Use the day factors. Cars take the traffic item's factors: 0.78 beside GSC and 0.77 at Davis in reading week. The student part of Lot N turns in at half the rate.
- **Snow.** Lanes are ploughed by the snow items. Worn paint disappears under 0.05 m of snow. Stops, yields and humps keep working. The clear width stays at 6.0 m or more (chosen). Below that the road item closes a bay before it closes a lane.
- **Rain and dark.** Yield distances come from the driver item's grip rule. In rain, waiting walkers use the shelters.
- **A closed crossing.** A roadworks or event item stages it as closed. Its share moves to the nearest open crossing within 200 m, and the rest of the people use other paths. If both crossings of a pair close, the stop position stays in force.
- **A closed lane or a closed loop.** The road item owns the closure. Cars turn at the last of the three road entrances before it. Buses follow the bus item's detour. If the loop is cut twice, vehicles already between the cuts may leave.
- **Emergency vehicles.** Walkers clear a crossing when `perception` reports a siren within 60 m.
- **A crash or a body in the road.** Cars stop. The traffic item reroutes them.
- **The player drives through a crowd.** People jump clear or are hit by the shared contact rules. This item sends nobody new to that crossing for 60 s.
- **The player parks on a crossing or in a bay.** Walkers go round the car if 0.61 m is free, as the crosswalk item requires. A bus stops in the lane beside the blocked bay and people board there. The duty coach would drive through the car today, so milestone 5 moves its line 3.2 m out for 20 m on each side.
- **Queue over a crossing.** A car enters a crossing only if its whole length plus 1 m fits beyond it.
- **Gate failure.** A gate that does not move for 20 s stands open until the lot item reloads.
- **Time jumps.** Read the time from `ctx.clock.current()`, which follows a pinned clock. `clock.now()` does not. On any step over 60 s, such as sleep, give each crossing the state it would have then: a queue of at most three cars, groups already in progress, and vans in their stalls. Replay nothing.
- **Fast forward.** Only the bus duty runs fast today, five times. At up to 60 times speed people and cars move with the clock. Above that only the counts advance.
- **Frame rate.** Arrivals use the game clock and a seed made of the date, the crossing ID and the group number. 30, 60 and 144 frames a second give the same list.
- **Saving.** Save the revision, trips under way (ID, stop number, seconds left) and staged closures, in version 1. Do not save walkers or queues. If `accepts` refuses the saved data, trips start from the clock and the closures' owners stage them again.
- **Loading failure.** The record is in the bundle. It stores a hash of the points of drives 24 and 25. If the loaded drives differ, keep today's road and stops, turn off surges and trips, and send one `ringFailed`. The ground's `revision` is a counter that starts at 1 on every load, so it cannot show a mismatch. `setup` must never throw. A thrown error rolls back every feature and the game does not start.
- **Late results.** A staged edit with an old base revision returns `stale` and changes nothing.
- **Missing owner.** If a road, marking or crosswalk service is absent, use the fallback under Interfaces. When it attaches, switch at the next moment when no person or car is on that crossing.
- **Seam at station 0.** Distances use the shorter way round. From station 2,601.2 to 13.0 it is 2,630.1 − 2,601.2 + 13.0 = 41.9 m.

## Interfaces

Code goes in `src/things/ring-road/`: `record.ts` (compiled data and types), `demand.ts`, `walks.ts`, `trips.ts`, `qa.ts` and `thing.ts`. The compiler goes in `tools/things/ring-road/`. This item has no model. `thing.ts` requires only features that are built: `game-clock`, `ground-surfaces`, `resident-model`, `uw-course-timetable` and `campus-building-registry`. A missing ID in `requires` stops the whole game and `ctx.get` throws for an ID that is not listed, so a feature that may be absent cannot be looked up. A later owner instead lists `ring-road` in its own `requires` and calls `attachRing(owner, adapter)`, which returns a remover. An unknown owner name throws.

`thing.ts` reaches `Traffic` through the `navigationTraffic` map that `src/main.ts` fills. It sets `crossingLimit` and adds its `guests` function in `setup`, and `ctx.onCleanup` takes both away. `src/main.ts` builds `walk` as a fixed object, so add the line `get ringQA(){return ringQA(city)}` there.

### Provided

- `ringInfo()`: revision, length, zones, totals and missing owners.
- `ringAt(x, z)`: station, signed offset, side and zone, or null when the point is more than 40 m from the centre line. `ringPoint(s, offset)` is the inverse, with heading. `s` wraps. A value that is not finite throws.
- `ringCrossings(revision)`, `ringEntrances(revision)`, `ringBays(revision)`, `ringStops(revision)` and `ringDevices(revision)`: read-only rows in station order. Each has an ID, station, ends, position, street rows, owner, evidence, date and `measured`, `inferred` or `chosen` for each value.
- `ringWalkRate(crossing, instant)`: people a minute, the source, and the next change.
- `ringArrivals(crossing, from, until)`: the seeded groups, with time, size and direction. Half go each way.
- `ringTrips(from, until)`: service and delivery trips with stops.
- `stageRing(base, parts, signal)`: closes or opens a crossing, bay or entrance, or changes a share or a surface patch. It returns `commit` and `cancel`. An unknown ID throws before anything changes.
- `ringReady`, `ringChanged` and `ringFailed`: each fires once per revision and is replayed to late listeners.
- `on('surge' | 'queue' | 'courtesy' | 'trip', fn)`: surge start and end by crossing, queue length changes, a courtesy gap, and trip arrival and departure. Another event name throws. Listeners run after the traffic step. One that throws is reported and does not stop the others.
- `stats()`: people due, walking, late and unfilled, queue lengths, stand-ins and time spent.

### Used, and who decides

|Item|It owns|Until it is built|
|---|---|---|
|[Road geometry](road-network-geometry.md)|Section, lanes and junctions. This item gives it the dated overrides, bays and entrance ties|Rows 5002 to 5053 and `profiles.ring`|
|[Lane and road markings](lane-and-road-markings.md)|All paint. Send the rainbow bands and triangles through `stageMarkings(revision, edits, signal)`|Milestone 1 draws only the two bands, in the present street paint at its 0.02 m rise. Delete the two fits when `stageMarkings` arrives|
|[Crosswalks](crosswalks.md)|Stages, priority, clearance. This item gives rates and pairs|The rules under Crossing and waiting, in `crossingLimit`|
|[Crossover signs](crossover-signs-and-beacons.md)|Signs, and the yield draw at five crossings|Every driver who can stop does|
|[Sidewalks](sidewalks.md), [curbs](curbs-and-gutters.md)|Slabs, lips, curbs and ramps|Today's rows and `ring-station.ts`|
|[Building registry](campus-building-registry.md)|Doors and names|Built. `entrances(id)` returns `unavailable` for a building outside the loaded area or without a door survey|
|[Traffic calming](traffic-calming.md)|Humps|Flat road|
|[Traffic population](traffic-population-mix.md)|How many vehicles, and who drives them|Today's `Traffic` density. The checks set their own counts|
|[Traffic drivers](traffic-driver-ai.md)|Speed, following, passing, blocked roads|`Traffic`|
|[Population density](ambient-population-density.md)|Who is present. It reads `ringWalkRate` as a target|The commuters in `Crowd.guests`|
|[Medians](medians-and-islands.md), [bus pads](bus-stop-pads-and-bays.md)|The planted divider, and the bays and pads|What is drawn today|
|`uw-parking-lots`, `parked-vehicles`, `campus-service-vehicles`, `delivery-vehicles`|Lots, gates, stalls and vehicle models|The rules and stand-ins above|

If owners disagree, the order is: a person already on a crossing, a closure, an emergency vehicle, the crosswalk item, the driver item, this item's schedule.

### What dependants get

- `campus-walkways`: ends, station, width, height and heading of all 28 crossing places, unmatched ends, and the rates at class change.
- `street-crossing-behaviour`, `pedestrian-yielding-and-near-misses`, `crowd-contact` and `group-walking-and-formations`: arrivals and the courtesy event. They replace the fallback rules.
- `campus-service-vehicles`, `mail-and-parcel-delivery` and `pickups-dropoffs-and-double-parking`: trips, stalls and stay limits.
- `ambience-campus-outdoor`: surge and queue events by zone. `campus-night-lighting`: zones and stations.
- `sprint-and-stamina` and running routes: `ringPoint` and the lap length.

### Callers to keep working

Keep the IDs of drives 24 and 25, their next-lane links, and the tag scheme of `Crowd`. New entrance lanes go after the present 41 drives, so no index changes. `Traffic` builds its lanes before any feature starts, so entrance lanes belong in the map compiler, not in `setup`. The relief bus duty in `src/duty.ts` and `src/shift.ts` serves six Ring Road stops and must keep its times. Its coach follows a fixed line. It already waits for people in `crowd.selected` who have a `route`, so commuters hold it too: give it the same courtesy rule. Keep `stationPaint`, `stationRise` and `curb-317-0`. Keep `needles-crossings`, `ion-crossing`, `ground-surfaces/ring`, `ring-curb`, `ring-west-stop-bar-registration`, `streets`, `traffic`, `traffic-clock`, `free-roam`, `city-life`, `bus-duty`, `shifts`, `walkways` and `streets-trees` green.

## Coverage

The compiler must print these totals from `campus.json` and explain any difference:

|Thing|Total|
|---|---|
|Loop rows, entrance rows|50, 2|
|Marked crossings: stop, yield|17: 12, 5|
|Bare crossing places|11|
|Stop positions|12|
|Entrances: road, lot, path, service|25: 3, 7, 1, 14|
|Bays, of which hatched, and hatched bands|11, 9, 10|
|Loading stalls, accessible stalls at Davis|5, 2|
|City bus stops, other posts|6, 1|
|Shelters|4|
|Stop signs, 40 km/h signs|27, 2|
|Humps|4|
|Bridges overhead|2, at stations 2,174.8 and 2,420.7|
|Outer fence runs|3|
|Curb lines whose middle vertex is within 9 m of the centre line|86, about 4,644 m|
|Lots in the turn table|7|

Coverage is complete when each metre of the loop has a road section, a curb or open edge on each side, a walkable or closed frontage on each side, and a named owner. The east outer side from about station 1,800 to 2,450 correctly has no sidewalk.

If a new survey changes a crossing, add a dated row and keep the old one.

## Art direction

**Silhouette.** A narrow two-lane road between a low curb and tall buildings, with a new landmark in sight about every 200 m.

**Asphalt.** Mid-grey, with cracks across the lanes, sealed cracks, square utility cuts and a paler wheel path. The July 2026 patch has one straight sealed joint on each side and fades to 6% darker after two years (chosen).

**Paint.** Yellow centre line, worn through in places and gone at the brown bands. Ladder bars worn most in the middle of each lane. Stop bars on the campus side are broken into three or four pieces. White triangles are 0.3 to 0.5 m wide.

**Bands.** The brown ones keep their present paver colour. The rainbow ones have flat, chalky colour with asphalt showing through and dark tyre tracks. At 30 m they read as faded colour between two white lines, never glowing stickers.

**People.** In a surge the crossing reads as two loose streams that pass on the right, never a block.

**Budgets, chosen and not timed.**

- Each rainbow band is at most 600 triangles. The longer one, cut every 0.4 m for wear, has 31 pieces × 2 × 6 stripes + 72 for its white lines = 444. Two bands make at most 1,200. They join the street paint meshes, so they add no draw call.
- The two asphalt patches are a `surface` code in the ground mesh. Cutting their edges adds at most 400 triangles and no draw call.
- Commuters and cars use the present limits of 43 people (26 on a phone) and the present car instances.
- Texture memory: 0 MB. The bands use the vertex colours of the street paint.
- CPU: at most 0.15 ms in a median frame for rates, arrivals, queues and trips, and 0.5 ms in the worst frame. Nobody has measured today's cost here, so milestone 2 must record it first. The record is at most 60 kB of JSON.

**Distance.** Bands and patches are drawn with the same shape at every distance. A person loses their body at 107 m, where they are about 8 pixels tall in a picture 540 high. Arrivals without bodies are used only outside the range above and only as numbers for cars. They may never be the reason a crossing within 85 m looks empty.

**Reference to render beside it.** The present station plaza, for paint wear, curb and asphalt tone.

## Milestones

```json
[
 {"title":"One checked record of the loop and its missing surfaces","goal":"Compile the stations, zones, crossings, entrances, bays, stops and humps with their evidence, provide the read functions, and draw the two worn rainbow bands and the July 2026 asphalt repairs."},
 {"title":"Every crossing behaves the way it is controlled","goal":"Give the six stop pairs, five yield crossings and eleven bare places their rules in today's traffic, with waiting, creeping, the courtesy gap and clear crossings, so people and cars never pass through each other or block for good."},
 {"title":"Class change","goal":"Bring residents to the crossings at the measured rates for the day and time, in small groups with a reason to cross, so queues grow and clear and drivers crawl between the station and Davis."},
 {"title":"Parking lot entrances","goal":"Compile lanes into and out of seven lots and three roads, with gates, signals, stalls and parked cars, so drivers leave and join the loop at believable hours without disappearing."},
 {"title":"Buses, deliveries and service trips","goal":"Run waste, Central Stores, courier and Plant Operations trips at their own times and stopping places, and keep the bays free for buses."},
 {"title":"The whole loop on every kind of day","goal":"Finish and audit all 2,630 m on both sides, with night, weekend, reading week, exams, snow, closures, saving and time jumps, inside the performance limits."}
]
```

## Acceptance checks

**Setup.** None of these checks has been run. The places exist today. `ringQA` and `ring-road/ready` do not until milestone 1. Run on Ralph, 960 × 540, sky Clear, on Tuesday 6 October 2026, a teaching day, at the local time each check names. The player has empty hands.

- **Take.** A case for `tools/things/capture-harness/run.mjs` with `when` such as `2026-10-06T13:30:00-04:00`, seed 713 and waits `game`, `fonts`, `terrain`, `pose`, `ground-surfaces/ready` and `ring-road/ready`. It cannot be controlled once it runs, so list walkers and cars in `fixtures["ring-road"]`. The harness pins the clock. `{"run": true}` in that fixture calls `clockQA(city).unpin()`, and the clock then gains one second in 60 ticks. The wide cameras are `fixed` with the `angles` below. A take replaces `performance.now` and cannot measure speed.
- **Page.** The game with `?qa`: `walk.freeze()`, `await walk.go(x, z, yaw, pitch)`, `walk.clockQA.pin(instant, 'Clear')`, then `walk.step(1/60)` once per tick, with calls to `walk.ringQA` between steps. Use this when something changes halfway. When time must pass, pin the next second after each 60 steps.

Yaw 0 looks north and a positive pitch looks down. Any unexpected console error fails a check, but the harness does not fail on one, so read its log.

Milestone 1 registers the capture adapter and `walk.ringQA` with `record`, `walkers(list)`, `cars(lane, stations)`, `clear`, `log` and `stats`. `walkers` takes commuters with a crossing, a side and a start time, who walk from 4 m before the curb to 4 m after the far one. `cars` places cars at 8.0 m/s with `ratio` 1, `priority` 0.5 and `turn` kept at the lane's `tail`, so that no car leaves the loop. The hold at a stop is 0.818 + 0.5 × 0.644 = 1.14 s. Both first set `entering` very high on every lane, empty `traffic.cars` and hide strolls until `clear`. Milestone 2 adds `park(station, offset)`, 3 adds `surge(quarter, count)`, 4 adds `gate`, 5 adds `trips` and 6 adds `day`. An unknown name in any call throws.

I tested the poses in Node against the shipped collision data. The feet are at the listed height and free, and nothing stands within 16 m ahead. No building or ground lies between a wide camera and its aim point. That test cannot see trees or moving things.

|Pose|Feet|Yaw, pitch|Looks at|
|---|---|---|---|
|ENTRANCE|(201.884, 0.674, 71.440)|2.775160, 0.12|Crossing 2,601 and the entrance|
|NEEDLES|(−175.207, −0.034, −14.145)|0.654064, 0.12|The twin crossings|
|VILLAGE|(−373.826, 2.317, −165.709)|1.479717, 0.12|The yield crossing at 1,117|
|RAINBOW|(−347.760, 9.170, −430.644)|−0.714808, 0.16|The bands at 1,513.6|
|NORTH-LOTS|(−160.405, 7.108, −520.950)|−0.741982, 0.10|Lot L and Lot N entrances|
|YIELD|(−114.242, 6.584, −536.186)|−1.274864, 0.12|The yield crossing at 1,776.6|
|STATION|(−11.082, 5.395, −414.012)|−2.322013, 0.10|The four ladders|
|DAVIS|(82.220, 4.216, −282.587)|−2.213158, 0.10|The Davis pair|
|STALLS|(41.680, 4.363, −330.139)|0.542843, 0.10|The loading stalls beside Davis|
|BARE|(−221.950, 0.580, −110.188)|1.442940, 0.10|The bare places near 945|

|Wide camera|Position|Yaw, pitch|
|---|---|---|
|ENTRANCE-WIDE|(201.69, 16.79, 98.12)|2.216890, 0.360601|
|NEEDLES-WIDE|(−167.45, 16.43, −5.18)|0.668177, 0.406217|
|NORTH-WIDE|(−349.91, 27.01, −423.30)|−0.863382, 0.370275|
|LOTS-WIDE|(−184.71, 23.34, −530.67)|−1.469830, 0.399033|
|YIELD-WIDE|(−131.02, 20.90, −530.90)|−1.263899, 0.377838|
|STATION-WIDE|(−19.25, 23.57, −424.43)|−2.374880, 0.428221|
|LOADING-WIDE|(3.66, 18.77, −379.37)|−2.257374, 0.337647|
|DAVIS-WIDE|(84.60, 23.04, −301.11)|−2.686985, 0.467039|

1. **Milestone 1, player view.** At RAINBOW, 13:30, no cars or people. A brown band crosses both lanes about 15 m ahead. Along its left edge lies a worn rainbow strip between two white lines, and the asphalt shows through. Hold W across it for 20 m. The feet stay on the surface within 5 mm and speed stays the same. The footstep surface is `asphalt` on the strip and `paving` on the brown band, as today.
2. **Milestone 1, wide view.** NORTH-WIDE and ENTRANCE-WIDE at 13:30. Two rainbow bands exist on the loop and no more, 8.5 × 1.8 m and 12.1 × 1.5 m, each within 0.15 m. The second brown band at station 1,562.9 has none. From LOTS-WIDE one darker strip 3.4 m wide starts at the Lot L entrance in the clockwise lane. At STATION-WIDE the junction is darker inside a straight cut edge. Both patches measure 12% darker than the road beside them, within 3 points.
3. **Milestone 1, edge case.** In Node, compile twice with the source rows in opposite order. The files are byte-identical and the totals equal the Coverage table. `ringAt` for the 17 crossing positions returns the listed stations within 0.5 m. `ringPoint(ringAt(p))` returns every one of 1,000 random points within 15 m of the road to 0.05 m. From 2,601.2 to 13.0 is 41.9 m, not 2,588.2 m. NaN throws. With one point of drive 24 changed in the test's copy of the data, `setup` returns, the lanes still run and one `ringFailed` fires. The report joins rows 3521, 4442 and 1686 to 3601, 124 and 719, and lists 4260 as joined to walkable ground or `unmatched`.
4. **Milestone 2, player view.** Page, at DAVIS, 13:30. Place one car in lane 25 at station 2,060 and one test walker who reaches the curb of row 2638 at 10 s. The car stops for station 2,109.8 with its front 0.59 m before it, about 8 s after the start. The walker crosses in 6.5 s, within 0.5. The car starts within 1 s after both the hold is over and the walker is off the crossing. Then the player walks across in front of a second car, stops in the middle for 10 s and turns back. The car moves only when the player is on the curb.
5. **Milestone 2, wide view.** Take, player at YIELD, camera YIELD-WIDE. Four cars, two in each lane, at 60 and 90 m before row 4148, and three walkers at 6, 7 and 14 s. Each car more than 16 m away when a walker is due does stop. In a second run with no walkers, no car goes below 7.5 m/s. At NEEDLES-WIDE without walkers, every car stops once per pair, not twice.
6. **Milestone 2, edge case, courtesy.** Page, at STATION. Three cars in lane 24 at the line of row 3047, and a test walker every 2 s from each side for 90 s, which is about 13 bodies at once. The first car creeps no closer than 0.6 m. It gets its gap between 20 and 27 s after it stopped at the front. One car goes in each gap, and all three have gone by 90 s. The smallest distance between any car body and any person is above 0.3 m at every step. Then `park` a car just beyond the crossing: the car behind stays before the crossing.
7. **Milestone 2, bare places.** Page, at BARE, one walker waits for two cars 40 and 60 m away in the near lane, and then crosses. The cars keep above 7.5 m/s. Place a walker already standing in the lane: the car stops. No crossing is painted at any of the 11 places. The report shows no painted stroke within 3 m of each, bar the centre and edge lines.
8. **Milestone 3, player view.** Take, at STATION, `when` 12:44 with `run`, for 79,200 ticks (22 minutes), with the player camera. Between 12:45 and 12:50 about 58 ÷ 15 × 2.3 = 8.9 people a minute are due at the station pair, and between 12:50 and 13:00 41.2. `log` gives due and walking totals for each minute. Due totals over the ten minutes are 412 within 60. Walking plus late plus unfilled equals due, exactly. At least 19 people a minute walk between 12:52 and 13:00, the rate for walks of 60 m. No more than 31 commuters have bodies at once. Every walker has a `ring-road` resident ID and a reason, and no ID appears twice at once. Nobody appears in view within 60 m unless they came out of a door or from behind a corner.
9. **Milestone 3, wide view.** The take of check 8 again with STATION-WIDE, then one from DAVIS with DAVIS-WIDE. `cars` puts six evenly spaced cars in each lane, which pass at 6 × 3,600 ÷ 431 = 50 an hour. The queue at row 3047 reaches at least 2 cars and never more than 6. Between 13:02 and 13:06 it is at most 3 cars and falls to 0 at least once. A person writes down whether it looks like two loose streams, whether anyone walks on the spot, and whether any driver looks stuck.
10. **Milestone 3, the crawl.** In Node, run the real `Traffic` with `demand.ts` and `crossingLimit`, as `tests/traffic.test.mjs` does, for 20 seeds with six cars in each lane from `cars`. First, with no walkers, the lap is 357.7 s in drive 24 and 354.8 s in drive 25, each within 2 s. Then time each car through a full lap and through stations 1,940 to 2,140, at 10:30 and at 12:50. Means should be 373 s and 431 s for the lap and 42 s and 69 s for the 200 m, each within 15%, with humps flat. The 12:50 means must be higher in both. Between stations 1,000 and 1,080 the speed is the same at both times within 2%, so no clock rule slows the cars. Node leaves out the cars' physics, so repeat the empty lap on the page and write down the difference.
11. **Milestone 3, edge case.** Sum `ringWalkRate` over 7:00 to 19:00 for the Davis pair on 6 October, 7 October and 13 October. The first equals the Tuesday table and the second equals the Wednesday table, each within 1. The third is 0.33 of the Tuesday sum with no surge. At 3:00 row 3047 returns 0.18 a minute. `surge('12:45', 58)` replaces the count of that quarter, as a cancelled class would: the surge disappears, and `clear` brings it back. With the timetable `unavailable`, as today, every number comes from the table. In Node, pass a timetable made with `simulation` from its `probe.ts` and cancel the class: the rate changes. Compare `ringArrivals` at 30, 60 and 144 frames a second: the lists are identical.
12. **Milestone 4, player view.** Page, at NORTH-LOTS, 8:30. Force one car to turn into Lot L and one into Lot N with `gate`. Each signals at 32 m, stops at the reader, waits 2.0 s, and passes when the arm is up. The arm never touches the car. The first takes a marked stall and stands there with the same colour and body.
13. **Milestone 4, wide view.** Take, player at NORTH-LOTS, camera LOTS-WIDE, from 8:15 with `run` for 108,000 ticks. `cars` adds a car at the North Campus Road entrance whenever fewer than 59 a quarter would pass GSC. `log` shows 45% turning in, within 12 points over the half hour, and 59 × 2 × 0.45 × 0.24 = 13 into Lot N, within 7. From 16:30 to 17:00 more cars come out than go in. Cars leaving wait for a gap and for people at the entrance. No car disappears in the picture.
14. **Milestone 4, edge case.** Fill every stall in Lot L: the driver leaves by the lane out and does not stop in the aisle. Hold the arm down for 20 s: it then stands open. Queue four cars: the third may stand on Ring Road, and the fourth goes on past. The first 41 drives have the same order and next-lane links as before this milestone.
15. **Milestone 5, player view.** Take, at STALLS, from 9:20 with `run`, a courier due at 9:21 and `trips` fixed to a stay of 4 minutes. A stand-in van stops in a free stall between stations 1,977.9 and 2,013, not in the lane. A driver gets out, goes in through a registered Davis entrance and returns 4 minutes after the van stopped, within 5 s. If `entrances` returns `unavailable` there, they stay in the cab and `log` says why. The van joins the lane behind passing cars.
16. **Milestone 5, wide view.** Five takes with LOADING-WIDE, at 6:20, 7:20, 8:05, 12:55 and 15:00. A waste trip is active at the first two times and none at 8:05. No courier arrives between 12:50 and 13:00. At 12:55 and 15:00 two permit vehicles use the five stalls. `ringTrips` for the weekday lists 2 + 3 + 17 + 6 = 28 trips, none with a stay over 60 minutes.
17. **Milestone 5, edge case.** Page. Fill all five loading stalls: the next driver goes to William Tutte Way and no vehicle stands in a travel lane at any time in 30 minutes. Then open `?qa&shift=1`, which starts at 8:00 on 17 December 2026 with the player on the coach. `park` a car in the Davis bus bay at 2,082.7: the coach stops beside it without touching it, opens its doors and leaves. Its stop order and the times in `due` (120, 180, 300, 420, 480, 540, 600, 720 s) are unchanged. Reload the page while a courier is inside: the van is in the same stall and the time left agrees within 2 s.
18. **Milestone 6, player view.** Walk the whole loop once on the campus side and once on the outer side with scripted movement at 13:30, with a still every 50 m, 53 on each side. No hole, floating edge, missing curb, blocked path or doubled paint appears. A person who knows the campus then names the zone of 14 stills in random order, at least 12 correctly.
19. **Milestone 6, wide view.** All eight wide cameras at 13:30, at 22:00, and at 13:30 with 0.05 m of snow. Use `fixtures["environment-state"]` = `{"global": {"snowDepthM": 0.05}}` with the wait `environment-state/published`. In each daylight picture, crossings, bays, islands and stop bars are present in the same order as in the aerial. At night no crossing is so dark that a walker cannot be seen from 21 m in a car's low beams.
20. **Milestone 6, edge case.** Page. Use `day` for a teaching Saturday, a teaching Sunday, a reading week Tuesday, an exam Tuesday and 25 December. The Davis pair gives 0.37, 0.24, 0.33 and 0.47 of the Tuesday sum, and the holiday uses the Sunday factor of 0.24. Close row 3047: its people use row 1764, 14.4 m away, and the stop position stays. Close the loop at stations 1,700 and 2,200: cars turn at road entrances and no car is trapped after 5 minutes. Sleep from 23:00 to 12:55: queues have at most three cars and nobody stands inside another body. Save and reload during a closure: it is still closed.
21. **Milestone 6, performance.** Page, on Ralph, at STATION and DAVIS at 12:55 with 31 walkers and 12 cars on the loop. Compare with the baseline from milestone 2. Time 300 `walk.step` calls after 60 warm ones with the real `performance.now`, with this item's rates, arrivals and rules on and then off, and the same walkers and cars in both runs. The median rises by at most 0.15 ms and the 99th percentile by at most 0.5 ms. Against a build without the two bands and patches, `walk.info()` shows no more draw calls and at most 1,600 more triangles. Texture memory does not rise. The page's compressed download grows by at most 20 kB.
22. **Milestones 1 to 6, reduced detail.** The `level-of-detail` fixture needs seed 37 and covers only one court, so do not use it. Take fixed cameras on the centre line 150, 110, 80, 60 and 40 m before station 1,513.6, 6 m above the road and aimed at it. Do the same before station 1,762 for the Lot L patch. No building is in the way. The band, patch and stop bars match the outline in the record within 1 pixel in every picture. Harness cameras do not travel, so also fly the player from 150 m to 40 m on the page: nothing appears, vanishes or changes shape, and the flight view shows six colours. At 12:55, step the player from 80 m to 115 m from the station crossing. Nobody in view and within 100 m disappears. Those lost at 107 m are at most 9 pixels tall.

## Out of scope

- The shape of the road, curbs, sidewalks, humps, medians, bus pads and signs. Their items own them, and this item only supplies records.
- Bus routes and timetables. Bus, delivery, waste and service vehicle models.
- Parking prices, permits, tickets and lot interiors.
- Horn sounds, crowd voices and campus ambience.
- Fines and enforcement.
- Proposals in the Shift plan.
- Races, laps or scores for running or driving the loop.
- University Avenue, Columbia Street and the roads inside the lots. Paths inside campus and on East Campus: `campus-walkways`.
