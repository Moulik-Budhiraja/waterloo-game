# ION line service, signals and crossings

## Summary

Every ION trip in the Region's published timetable runs in the game, on its real date, from Conestoga to Fairway and back. Up to ten trains are in service at once. Each one has a position, a delay, an operator and a vehicle, whether or not the player can see it. Trains hold 70 km/h on the rail and hydro corridors and 50 km/h in the streets, crawl through downtown Kitchener and leave at the published second. Gated crossings start flashing and ringing 25 s before the train, lower their arms and lift them after the last section has cleared. When a car or a person is on the track the operator sounds the gong and brakes along a real braking curve, so a late obstacle is hit and an early one is not. A blockage delays that train, the trains behind it and the people waiting for them.

## References

I read these sources on 24 December 2026. I timed no video for this spec. The running times come from the published timetable.

- [GRT ION timetable feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/2), files dated 24 and 26 June 2026. It covers 5 July 2026 through 3 July 2028. Take trips, service dates, calls, blocks, shapes and stop positions from it.
- [GRT winter holiday service](https://www.grt.ca/schedules-and-maps/winter-holiday-service), winter 2026 page. On 25 December route 301 runs every 30 minutes until about 20:00, with last trains from Conestoga at 19:10 and from Fairway at 19:00. Boxing Day and New Year's Day have holiday service. The [holiday page](https://www.grt.ca/schedules-and-maps/holiday-service/) says Easter Monday and Remembrance Day keep weekday service.
- [Ion rapid transit](https://en.wikipedia.org/wiki/Ion_rapid_transit), Wikipedia. It gives 50 km/h in streets, 70 km/h on railway rights of way, 20 to 25 km/h in areas with many pedestrians, transit signal priority and the list of gated crossings.
- [TriTAG, On the fast track](https://www.tritag.ca/blog/2026/02/22/on-the-fast-track-how-to-make-ion-even-faster/), 22 February 2026. End-to-end time is 44 minutes, an average of 22 km/h. Trains with automatic protection reach 60 to 70 km/h and then drop to 10 to 15 km/h well before a station. Take the slow approach from it.
- [Urban Toronto ION thread, page 178](https://urbantoronto.ca/forum/threads/waterloo-region-transit-developments-ion-lrt-new-terminal-grt-buses.19202/page-178), a forum report of design speeds. The design ceiling is 80 km/h on the corridors and 50 km/h from Erb Street to Mill.- [OpenStreetMap](https://www.openstreetmap.org/copyright) through Overpass, data time 2026-12-24T16:23:06Z. Take each level crossing, its road name and whether it has arms, lights and a bell.
- [Transport Canada, Grade Crossings Standards, Part E](https://tc.canada.ca/en/rail-transportation/standards/grade-crossings-standards/part-e-warning-system-design), read as a search extract because the page refused a direct download. Warning time is based on 20 s, arms take 10 to 15 s to fall and 6 to 12 s to rise, arms are level at least 5 s before a train faster than 25 km/h arrives, lights flash 45 to 65 times a minute and bells ring as long as the lights flash.
- [CTV News, collision between ION train and truck](https://www.ctvnews.ca/kitchener/article/collision-between-lrt-train-and-truck-in-downtown-kitchener/), 26 May 2026. A truck was hit at King and Agnes at about 11:00. Part of the line closed, replacement buses ran and service returned that evening. Take the shape of the consequence from it.
- [Flexity Freedom](https://en.wikipedia.org/wiki/Flexity_Freedom), Wikipedia. The vehicle is 30.2 m long and 2.65 m wide with a top speed of 80 km/h. It gives no acceleration or braking rate.
- The existing game: [ion.ts](../../src/ion.ts), [ion-day.ts](../../src/ion-day.ts), [transit.ts](../../src/transit.ts), [rail-line.ts](../../src/rail-line.ts), [park-crossings.ts](../../src/park-crossings.ts) and [trains.ts](../../src/things/junction-control-and-signal-timing/trains.ts). I read the code and computed distances with scripts. I did not run the game.

The wishlist asks for a train every 10 minutes from 6:00 to 22:00 on weekdays. The newer feed runs every 10 minutes only from about 06:20 to 19:00 and every 15 minutes in the evening. This spec follows the feed.

## Player experience

I stand on the sidewalk of University Avenue beside the tracks. Two red lamps begin to alternate and a bell starts. Three seconds later the arms come down slowly. Cars roll up and stop. For about ten seconds nothing happens except the bell, and then the train comes through at full corridor speed, with its gong sounding twice before the road. The arms stay down until the last section is past. Then they rise, the bell stops and the cars leave one after the other.

On the platform the next train is where the timetable says it is. It comes in fast, brakes, and creeps the last stretch to its mark. The doors open and people get off before others get on. The doors close, and the train leaves on the published second. If it was late it leaves as soon as everyone is clear.

At Caroline Street the train waits at the road signal like a tram. The cross street gets its red, the train takes its turn and the cars follow. Traffic and people on foot get their turn before the next train does.

I leave a car across the rails. The operator sees it from a long way off, sounds the gong and brakes to a stop three metres short. The gong sounds again, then the horn. I can drive off and the train sets out after two seconds. If I leave the car, the train behind it stops too, and the times on the platform screens grow. If I jump the arms at the last moment, the train cannot stop. It hits my car, pushes it along and grinds to a halt further on. The line is then shut through there for a while.

In a good version every speed change takes time and a delay has a cause I can walk to. In a bad version a train stops dead in one frame, appears halfway along the line or passes through a parked car, and a gate falls with no train coming.

This item adds no key, prompt or meter. The player sees the state of the line through lamps, arms, bells, trains and station screens.

## Behaviour and numbers

Distances named SB are metres along the feed's southbound shape from Conestoga. Distances named NB are metres along the northbound shape from Fairway. Distances named "track" are metres along the existing `Track` in `rail-line.ts`, which covers only the part of the line now on the map. Positions in brackets are metres east and south of the game origin.

### Timetable

The build tool `tools/things/ion-line-operations/pack.mjs` reads the published feed and writes one compact file of 64 KB or less. The feed zip I used is 87,117 bytes with SHA-256 `9f872bb7bc6ca99029e6426a50e5a2167a96522f13ad97b92a8177b04a84b34c`. The tool fails if the hash changes until someone reviews the new counts.

The feed has 473 trips and only three running patterns: a full southbound trip of 2,610 s, a full northbound trip of 2,695 s and a short southbound trip of 2,140 s that starts at Research and Technology. Each full trip calls at 16 stops. The line has 19 stations because some downtown and uptown stations serve one direction. One trip is about 16 km: 15,998.7 m southbound and 16,223.6 m northbound. The 19 km in the wishlist is the published network length.

| Day type | Southbound from Conestoga | Northbound from Fairway | Trips | Most trains at once |
| --- | --- | --- | --- | --- |
| Weekday | 04:45 from Research and Technology, 05:10, every 15 min 05:25 to 06:10, every 10 min 06:20 to 18:10, every 15 min 18:25 to 22:40, 23:10, 23:40 | 05:30, 06:00, every 15 min 06:15 to 07:00, every 10 min 07:10 to 19:00, every 15 min 19:15 to 22:15, 22:35, every 15 min 22:50 to 23:35, 24:00, 24:30 | 196 | 10 |
| Saturday | 05:25, every 15 min 05:40 to 22:40, 23:10, 23:40 | 06:00, every 15 min 06:15 to 23:30, 24:00, 24:30 | 145 | 6 |
| Sunday and holiday | 06:16 from Research and Technology, 06:40, 07:10, 07:40, every 15 min 07:55 to 22:40, 23:10, 23:40 | 07:00, every 30 min 07:30 to 08:30, every 15 min 08:45 to 23:30, 24:00, 24:30 | 132 | 6 |
| 25 December | every 30 min 06:40 to 19:10 | every 30 min 07:00 to 19:00 | 51 | 4 |

The feed marks 25 December as an ordinary day, and the holiday page says otherwise. The game follows the holiday page. The first trips of 06:40 and 07:00 are chosen, because they are the first full Sunday trips and the page gives only the last ones. The counts are 750 ÷ 30 + 1 = 26 southbound and 720 ÷ 30 + 1 = 25 northbound.

The feed contains 730 dates: 507 of weekday type, 101 Saturdays and 122 Sundays or holidays. They hold 507 × 196 + 101 × 145 + 122 × 132 = 130,121 dated runs. Replacing 25 December 2026 and 25 December 2027 leaves 130,121 − 145 − 94 = 129,882. Outside the feed's dates the game uses the same four patterns and Ontario's holidays, and labels the result `estimated`. This is chosen so that a save from any date still has trains.

A service date owns its trips until the last one ends, so the 24:30 northbound trip of 17 December ends at 01:14:55 on 18 December. All conversion uses the clock's `serviceInstant`, which also handles the two daylight-saving nights.

### Trains, blocks and terminals

A block is one train's work for a day. Weekdays use 10 blocks and weekends 7, as published. The Christmas timetable has no published blocks, so each arriving train takes the next unassigned departure at that terminal. Vehicle number = (day number × 7 + block index) mod 15, where day number counts days from 1 January 2026. This is chosen so that the 15 vehicles rotate and the same date always gives the same vehicle.

Most weekday turnbacks at Fairway take 6.5 minutes and most at Conestoga take 5 min 5 s. On arrival, passengers get 30 s to leave and the operator needs 120 s to change cabs. Both are chosen. The minimum turnback is therefore 150 s, so a late train can recover up to 390 − 150 = 240 s at Fairway and 305 − 150 = 155 s at Conestoga. The train crosses to its departure track at 10 km/h. If its next trip is due before 150 s have passed, that trip leaves late.

### Speed limits

| SB from–to (m) | NB from–to (m) | Limit | Section |
| --- | --- | --- | --- |
| 0–60 | 16,150–end | 10 km/h | Conestoga terminal |
| 60–1,456 | 14,790–16,150 | 50 km/h | King and Northfield streets |
| 1,456–6,040 | 10,190–14,790 | 70 km/h | Waterloo Spur rail corridor |
| 6,040–8,658 | 7,560–10,190 | 50 km/h | Caroline and King streets |
| 8,658–10,168 | 5,828–7,560 | 25 km/h | downtown Kitchener |
| 10,168–12,200 | 3,720–5,828 | 50 km/h | Charles and Ottawa streets |
| 12,200–13,460 | 2,500–3,720 | 70 km/h | Huron Spur rail corridor |
| 13,460–14,240 | 1,745–2,500 | 50 km/h | Hayward and Courtland |
| 14,240–15,930 | 65–1,745 | 70 km/h | hydro corridor |
| 15,930–end | 0–65 | 20 km/h | Fairway terminal |

The 50 and 70 km/h limits come from the wishlist and Wikipedia. Downtown uses 25 km/h because it is the top of the published 20 to 25 km/h range and still fits the timetable. Terminal limits are 10 km/h from OpenStreetMap and a chosen 20 km/h at Fairway for its approach. A lower limit applies as soon as the nose enters it. A higher one applies only when the whole 30.2 m train has left the lower one. On the current `Track` the 70 km/h zone ends at the edge of the Caroline Street crossing, at track 2,769.8 southbound and 2,819.8 northbound.

Curves add a second limit, v = √(a × r), with a floor of 10 km/h. The sideways acceleration a is 0.65 m/s² on street track and 1.3 m/s² on ballasted track, which may be canted. Both are chosen for standing passengers. The radius at a point is 12 m divided by the larger of the two heading changes, in radians, over the 12 m of track before it and after it. That limit applies while any part of the 30.2 m train is on the point. By this method the tightest curve on the current map is 30.6 m, at track 2,794 southbound, inside the Caroline Street crossing. Its limit is √(0.65 × 30.6) = 4.46 m/s, or 16.1 km/h. The northbound minimum is 76.6 m at track 2,908. A corridor curve of 291 m or more allows the full 70 km/h, because √(1.3 × 291) = 19.45 m/s.
### Running between stops

Acceleration and service braking are both 1.118 m/s², the value already used by `Run` in `ion.ts`. From rest the train reaches 50 km/h in 12.4 s over 86.3 m and 70 km/h in 17.4 s over 169.1 m.

Every published leg can be run within these limits. The free running time totals 1,894 s southbound against 2,290 s scheduled, and 1,928 s northbound against 2,385 s. I computed these on the feed shapes with the zone table, 0.65 m/s² sideways everywhere and headings 10 m apart. They include no wait at a junction. The tightest legs are Northfield to Research and Technology, 174 of 175 s, and University of Waterloo to Research and Technology, 99 of 100 s. Those two legs only work if trains cross roads at 70 km/h.

Most legs have spare time. An on-time train uses it in the last stretch, as TriTAG describes. It runs at the limit, then covers the last x metres at 15 km/h until its stopping curve, where

x = min(300, slack ÷ (1 ÷ 4.167 − 1 ÷ v)).

Slack is scheduled time minus free running time in seconds, and v is the limit there in m/s. The 15 km/h is the top of TriTAG's range. The 300 m maximum is chosen so that a train never crawls for more than 72 s. At 70 km/h, 300 m absorbs 300 × (0.24 − 0.0514) = 56.6 s. Any slack beyond that is spent waiting at the stop. Where the limit is already 15 km/h or less, x is 0 and all slack is spent at the stop. Where limits change inside x, the planner sums the formula over each part and then refines x until the arrival is within 0.1 s. With zero or negative slack, x is 0. A late train always uses x = 0. The plan is made at each departure and again after any unplanned stop.

Example: trip 115 leaves University of Waterloo at 08:00:00 for Laurier–Waterloo Park. The distance is 736.9 m, free time is 57.24 s and the schedule is 85 s. The planner finds x = 155.5 m and arrival at 85.00 s.

### Stops

The published dwell is 20 to 35 s. A late train may shorten it to max(15, 5 + 1.2 × passengers at the busiest door) seconds, capped at 45. These numbers are chosen: 1.2 s is a brisk boarding time for one person. With nobody waiting the result is 15 s, with 20 people it is 29 s, and with 100 it is 45 s, after which the rest wait for the next train. Doors open only when the train is stopped within 0.5 m of its mark beside a platform. An on-time train never leaves early.

A person in a doorway holds the doors. After 60 s the operator emits `doorHeld`, and the train still waits. Where the map has a stop but no platform yet, the train keeps its published stop with its doors shut. At present this applies to Research and Technology and Willis Way.

### Gated crossings

The OpenStreetMap data has eleven roads with arms: Northfield Drive, Bearinger Road, Columbia Street, University Avenue, Seagram Drive, Ottawa Street at Mill, Mill Street, Hayward Avenue, Block Line Road, Courtland Avenue and Wilson Avenue. The game's `crossings` list also has a gated road called Transit Plaza, beside the University of Waterloo platform. It keeps its arms and follows the same sequence. Wikipedia also lists Erb Street West. The junction item already runs that place as the Caroline Street signals without arms, and this item keeps it so. Gated paths on the current map use the same sequence as the roads.

| Event | Time | Reason |
| --- | --- | --- |
| Lamps and bell start | 25 s before the nose enters | chosen, above the 20 s standard |
| Arms begin to fall | 3 s later | chosen |
| Arms level | 12 s after that, 10 s before the nose | standard allows 10 to 15 s of fall and asks for at least 5 s level |
| Arms begin to rise | when the rear leaves | published behaviour |
| Arms upright, lamps and bell off | 9 s later | standard allows 6 to 12 s |

The present `CrossingLights` lowers its arms in about 2.6 s, raises them in about 2.3 s and flashes about 76 times a minute. Those rates stay until milestone 3 replaces them. Lamps then alternate at 55 flashes a minute, the middle of the standard range. If another train is due within 25 s, the arms stay down. The time comes from the planned run, including the published departure of a train standing at a stop. If that train has not left when the arms have been down for 60 s, they rise and the sequence starts again 25 s before the new entry. The train then waits at the stop until the arms are level.

A train enters a gated crossing only if the crossing reports its arms level. Arms level 10 s ahead leave enough room: at 70 km/h the nose is then 194.4 m away and an ordinary stop with reaction needs 188.5 m. If an arm is not level by then, the train stops 3 m short, sounds two gongs and crosses at 10 km/h with the road clear.

Examples from the timetable and the current track on 17 December 2026:

| Train and crossing | Lamps | Arms level | Nose enters | Rear leaves | Arms upright |
| --- | --- | --- | --- | --- | --- |
| 115, University Avenue | 08:00:04.0 | 08:00:19.0 | 08:00:29.0 | 08:00:32.1 | 08:00:41.1 |
| 115, Seagram Drive | 08:00:43.9 | 08:00:58.9 | 08:01:08.9 | 08:01:21.5 | 08:01:30.5 |
| 206, University Avenue | 08:03:15.1 | 08:03:30.1 | 08:03:40.1 | 08:03:43.2 | 08:03:52.2 |

Train 115 crosses University Avenue at 70 km/h and Seagram Drive at 15 km/h, because Seagram lies in its slow approach to Laurier.

### Junction signals

Two rail junctions have a controller today: Caroline Street in both directions, and Father David Bauer Drive southbound only. Trains reach them through `trainBridge`, which calls `requestRail`. One visit is one train at one crossing in one direction. Its request is repeated every frame with a rising sequence number, and its `at` must equal the controller's `phase.instant`. A report older than 2 s is stale. The controller accepts a predicted entry at most 20 s ahead, grants a lock when entry is within 12 s and drops an unentered lock after 12 s. The owner stays `transit`. No request is sent until departure is released. The controller gives the train one slot, then serves the oldest waiting road or pedestrian call. A refused train stops 3 m short of the line and reports the action `stopped`.

`trainBridge` needs two changes in milestone 3. It now skips any crossing beyond 360 m past the second station, because `Run` ends there, so a dated train never requests Caroline or Bauer. The new operator supplies the real end of the path. It also learns of a train only from a drawn `Lrv`. A northbound train enters the drawn track about 89 m before the Caroline limit, only 6.4 s away at 50 km/h. The operator must therefore supply distance and speed from the registry, so that the request starts 20 s ahead.

These rules and the next one apply on the drawn track. Off it, a train follows its published leg times. A street junction on the drawn track without a controller uses a fallback. The train crosses at no more than 30 km/h, sounds the gong 5 s ahead and waits for a clear track. Traffic sees the crossing as closed from 5 s before entry until the rear has left. The 30 km/h is chosen because its 31.1 m service stop fits a downtown sight line.

### Blocked track

The operator looks ahead along the path swept by the train, 2.65 m wide plus 0.3 m each side. The margin is chosen. Clear daylight sight is 200 m, night sight is 130 m and fog uses the smaller of that value and the weather item's visibility. The 200 and 130 m are chosen; 130 m is the distance the present code uses. Buildings and curves shorten sight. A person up to 1 m outside the path gets a gong and no braking.

Today `main.ts` builds `shift.people` from the player, traffic cars and the crowd's crossing users. The list omits the player's own car (`drive.car`, or `traffic.playerCar` once left), motorcycles, buses, cyclists and pets. Milestone 4 adds each of them, with an identifier, a pose and a half-width, before `transit.tick` in the same update.

Reaction takes 1.0 s, chosen. The needed braking is then b = v² ÷ (2 × (D − v)), where D is the distance to a point 3.0 m before the obstacle and v is in m/s, multiplied by the 1 s reaction. While b is below 1.118 the train may keep its speed, and it starts an ordinary stop when b reaches 1.118. If b is already higher when the obstacle is seen, the train brakes at b, up to 2.7 m/s². If D is v or less, it uses the full 2.7. The 2.7 is chosen as a typical tram emergency rate with track brakes. The chosen grip factor is 1 when dry, 0.9 when wet and 0.8 on snow or ice.

| Speed | Service stop | Emergency stop, dry | Emergency stop, snow |
| --- | --- | --- | --- |
| 25 km/h | 28.5 m | 15.9 m | 18.1 m |
| 50 km/h | 100.2 m | 49.6 m | 58.5 m |
| 70 km/h | 188.5 m | 89.5 m | 107.0 m |

All three columns include the reaction second. A car seen 200 m ahead at 70 km/h needs 378.09 ÷ (2 × (197 − 19.444)) = 1.065 m/s², an ordinary stop. The same car at 130 m at night needs 1.758 m/s². The train's speed never changes by more than its braking rate allows, except in a collision.

After stopping, the operator sounds the gong every 5 s and the horn once after 10 s. The train sets off 2 s after the track clears, which is the present rule. After 120 s it emits `blocked` with the position and cause. An abandoned car is towed after 20 minutes, but only when it is more than 150 m from the player and out of view. Both are chosen, and response services may clear it sooner.

### Collisions

If braking is not enough, the train hits the obstacle at its remaining speed. The train's mass is 50,000 kg plus 75 kg for each passenger, both chosen until `ion-light-rail-vehicles` supplies them. A vehicle takes the common speed after the hit, v₂ = v₁ × M ÷ (M + m), and the train keeps full braking. Dents belong to the vehicle damage item, and forces on loose bodies belong to physics.

Example: a 1,500 kg car appears 40.0 m ahead of the nose at 70 km/h on dry rail. The train covers 19.444 m in the reaction second and 20.556 m under braking. The impact speed is √(378.09 − 2 × 2.7 × 20.556) = 16.34 m/s, or 58.8 km/h, 2.15 s after the car appears. Both then move at 16.34 × 50,000 ÷ 51,500 = 15.87 m/s and stop 46.6 m further on, 5.88 s later. At 50 km/h the same car is hit at 7.2 m/s. At 49.6 m or more, a train at 50 km/h stops without contact.

A person struck by the train gets one hit. `struck-by-vehicle` is not built, so milestone 4 uses what exists. The damage model already has `impactDose(mass, speed)`, which is 0 below 0.75 m/s and otherwise min(200, floor(min(40, v) × √(min(4,000, mass) ÷ 60))). For any train this is floor(8.165 × v): 22 at 10 km/h, 79 at 35 km/h and 100 from 44.1 km/h. A resident is hit through `encounters.vehicleHit(resident, time, vx, vz, mass)`, the call road vehicles use. It knocks the resident down at 3.2 m/s or more. The player is hit through one `impact` operation in `applyBatch`, from the operator's own bound producer, with that producer's next serial, the player's revision read at that moment and `down` true at the same 3.2 m/s. A refused batch is read again and sent once more under the same incident identifier. The damage model's own listeners then start the fall, so the operator never calls `playerDown` or `residentDown`. A resident's maximum health is 60, 80 or 100, and a dose of 120 or more, from 14.7 m/s, kills a resident outright if it empties their health. The operator keeps one incident for each person and train, so contact on later frames adds no second hit. The train loses no noticeable speed. Trains do not derail in this item.

A hit at 15 km/h or more closes that section of track for 45 minutes, and a slower hit closes it for 5. Both are chosen. The struck train stays in place, opens its doors only beside a platform and leaves the service at the next terminal.

### Delays and following trains

Every train has one delay value in seconds. It grows whenever the train is held and shrinks through shorter dwells, unused slack and shorter turnbacks. The next trip in the block inherits what remains after the 150 s minimum turnback.

On street track a train keeps 10 m behind the train ahead and runs on sight. On the 70 km/h corridors only one train may occupy each 200 m block, and a second train stops 3 m before the occupied block. Both distances are chosen; 200 m is just above the 188.5 m service stop.

When a section is closed, trains outside it turn back at the nearest crossover in the track data and trains inside it wait. The operator publishes a suspension between two named stops. Replacement buses belong to `transit-disruptions`. When the section opens, waiting trains leave in order at least 120 s apart, which is chosen. A trip that is more than 30 minutes late at its origin is cancelled, and its train takes the next trip in its block. This limit is also chosen, because the longest daytime gap between trips is 30 minutes.

### Trains away from the player

One registry holds all active trains. A train outside the loaded map advances by calculation from its schedule, delay and any closed section, once per game second at most. It costs no scene object. The registry's own `update` does this work. `registerOperator` in the off-screen city item accepts only seven road service kinds, from police to repair, and routes them by road, so it cannot carry a train. A train on the loaded track uses the full motion rules. At handover the live train starts with the same distance, speed, delay, doors and riders, so the change is not visible.

At most one punctual train per direction lies on the current track, because the smallest gap is 10 minutes and the map holds under 8 minutes of line. The live pool holds four `Lrv` objects, two per direction, so a late train and the one behind it can both be seen. The pool is chosen for the current map. `Transit` builds one `Lrv` per track today, `Beams` has four headlight slots, and `crowd.ts` builds a driver and seven riders for each train once, in its constructor. All four objects must therefore exist before the crowd is built, and an unused one is hidden and inactive. When the map covers the whole line the pool may grow to the trains within 600 m of the player, with a maximum of six. That step must also raise the `Beams` count to six.

The feed shape and the current `Track` differ slightly. The operator links them at stops and crossings and interpolates between those points. Track before the first metre or after the last metre is not drawn, and a train there is an off-map train. Today `Run` ends a trip 360 m past the second station, at track 2,211.8 southbound, so no dated train passes Central Promenade, Silver Lake or Caroline Street. The new operator drives to the end of the `Track`: 3,034.5 m southbound and 2,942.0 m northbound. Research and Technology is on it, at track 136.8 southbound and 136.5 northbound. Willis Way is on it at about 2,990. The northbound Waterloo Public Square stop is not.

A player aboard must not be carried off the drawn track. The train holds with its doors open at the last stop that has a platform until the player has left: Laurier–Waterloo Park southbound and University of Waterloo northbound. This keeps the rule that `Lrv` already uses at its last walkable stop. The wait counts as a delay.

### Sounds this item triggers

The operator emits these events: two gong strokes on departure, two before each road crossing, the emergency gong and horn, the crossing bell and the door warning. Until those items exist, the gong and bell use `sound.engine.ring(at)`, the door warning uses `sound.engine.transit()`, and other events are silent.

## States and edge cases

A train is in exactly one of these states.

| State | Enters when | Leaves when |
| --- | --- | --- |
| Laid over | its block has a later trip | departure time, and 150 s since arrival |
| Dwelling | stopped at its mark | scheduled time or late minimum has passed, doorways are clear and the way ahead is granted |
| Running | brakes release | next stop, hold or closed section |
| Held | signal, train ahead, unready arms or obstacle | the cause clears; 2 s more for an obstacle |
| Struck | a collision | the section reopens |
| Off service | block finished or train withdrawn | its next service date |

- **Skipping time.** Sleep or a time skip runs through the clock's `participate`. The registry moves to the new time in one step, finishes trips that would have ended and places the rest by schedule and delay. A closure that ends during the skip is reopened. The clock already refuses a skip while the player is on a train, in `allowed()` in `live.ts`, and this item keeps that refusal.
- **Clock set back or forward by a test.** The registry rebuilds from the timetable and drops delays.
- **Pause.** Trains, arms, bells and lamps all stop and resume at the same phase.
- **Midnight.** A trip keeps its service date, block, riders and delay.
- **Daylight saving.** On 14 March 2027 and 7 November 2027 times come from `serviceInstant`. No trip runs twice or disappears.
- **Late result.** Each timetable or handover result carries a generation number. A result for an older generation is ignored.
- **Timetable file missing or damaged.** `setup` catches this error itself and still returns a working service. The game keeps the old `ion-day.ts` rows for University of Waterloo and Laurier, logs one error and shows no invented train elsewhere.
- **A junction controller stops responding.** After 8 s without an answer the train stops short and uses the fallback crossing rule.
- **Two obstacles.** The nearer one decides the braking. Clearing it makes the operator look again before moving.
- **An obstacle appears under a standing train's nose.** The train does not move. It never pushes anything from rest.
- **A person between the arms.** The arms still fall. They stop on contact with a person and finish when that person has moved, and the train is told that they are not level.
- **A car stopped on the crossing when lamps start.** It may drive out through the lowering exit side. If it stays, it is an obstacle.
- **Player on the roof or on the coupler.** Ordinary standing rules apply. The train does not check for it.
- **Walls and doors.** The train path crosses no building. Terminal doors do not affect trains. Walls block the operator's sight.
- **Repeated blocking.** Each obstacle has its own identifier, so moving a car away and back starts a new incident. It cannot shorten a closure already running.
- **Save during any state.** The save holds service date, trip, block, vehicle, distance, speed, delay, door state, riders, granted request number and open incidents. On load, a train resumes at the same place and speed. Junction requests are sent again and arms are recomputed. A save without this data starts from the timetable.
- **Failed setup.** A `setup` that throws stops every feature and the map, so there is no fallback for it. This module catches only the expected case, a bad timetable file, and then `Shift` makes the decisions. The two sources never run together.
- **Failed update.** A throw in `update` releases this module and the modules that require it. Its teardown gives `Transit` back to `Shift`, removes its obstacles, holds and closures, and leaves the arms to their present rule.
- **Unloading a map section.** `railPage` in world streaming publishes and disposes track geometry in 256 m pages. The `Track` paths stay in memory, so positions, signals and crossings do not depend on a page. A train on an unloaded page is hidden and keeps moving. If the player is aboard, the pages under the train may not be disposed.

## Interfaces

The item is one feature module, `ion-line-operations`, in `src/things/ion-line-operations/`. Tools go in `tools/things/ion-line-operations/` and the packed timetable in `public/assets/things/ion-line-operations/`. It requires `game-clock`, `junction-control-and-signal-timing` and, from milestone 4, `damage-model`. `ctx.get(id)` works only for a required module, so every other connection in the table is passed in by `main.ts`. With `?legacySignals` the junction module returns no service, and the operator then uses the 30 km/h rule.

### What it provides

The module registers one object under its own identifier:

- `stops`, `patterns` and `departures(stop, from, through)`, in the same shape as the bus timetable interface. Each departure has service date, trip, block, vehicle, direction, scheduled time, expected time and status: scheduled, estimated, late or cancelled.
- `trains(bounds?, instant?)` returns copies of train records: identifier, trip, vehicle, direction, distance, position, heading, speed, state, delay, doors, load and next stop.
- `position(train)` returns an exact pose, or the calculated position for an off-map train.
- `limitAt(direction, distance)` and `plan(train)` return the speed limit and the current running plan.
- `hold(owner, train, reason)` returns a release function. A hold that its owner abandons on unload is released.
- `close(owner, fromStop, toStop, until, reason)` and `reopen(id)` close a section.
- `control(train, owner)` hands acceleration and braking to a player operator. Limits, signals and arms are still recorded, and a breach emits `overspeed` or `passedSignal`. Automatic operation resumes on release.
- `on(event, fn)` for `departed`, `arrived`, `doorsOpen`, `doorsClosed`, `doorHeld`, `gong`, `horn`, `braking`, `blocked`, `struck`, `closed`, `reopened`, `cancelled`, `overspeed` and `passedSignal`. Every event has an identifier, clock time, train, trip and position. Repeated delivery has no second effect. An unknown event name throws. Events are queued and delivered after the operator's update, outside any clock or damage commit. A listener that throws is logged and removed, and the others still run. A listener must only record the event and do slow work in its own update.
- `crossing(id)` returns lamps, bell, arm angle from 0 to 1, `level`, and the predicted entry and exit times.

### What it uses

| Item | Use | Fallback |
| --- | --- | --- |
| ion-light-rail-vehicles (not built) | vehicle size, mass, doors, bell, brake profile | the existing `Lrv`, 30.2 m, 50,000 kg and the rates in this spec |
| junction-control-and-signal-timing | `requestRail`, `handoff`, `railClosed`, events, `trainBridge` | the 30 km/h rule for places without a controller |
| game-clock | `serviceInstant` and one `participate` for the registry | none; it is required |
| offscreen-city-simulation | nothing today; a rail kind in `registerOperator` would be new work there | the registry's own update |
| world-streaming | `railPage`, which publishes and disposes rail-bed geometry | the present map |
| damage-model | `bindOwner`, `next`, `applyBatch`, `impactDose` | none from milestone 4; it is required |
| encounters.ts and physics-and-ragdoll | `vehicleHit`; falls start from the damage model's listeners | none; both exist |
| struck-by-vehicle (not built) | a shared rule for people hit by vehicles | the rule under Collisions |
| vehicle-damage-and-deformation (not built) | dents from the reported impact | no visible dent |
| railway-track-kit (not built) | `Track`, stations and crossings unchanged | the present `rail-line.ts` |

The clock scans every registered schedule on every tick, so the 196 daily trips are not registered with `registerSchedule`. They stay in the registry, and its one participant reports the next departure as its boundary. The participant's snapshot is cloned twice in each included tick, so it holds only delays, holds, closures and train states, never the timetable. `registerCalendar` is not used, because it changes holidays for the whole city.

This item alone decides a train's position, speed, delay and trip. The junction item alone decides who may enter a signalled junction. `moving-platform-riding` decides how riders are carried and `Lrv.step` stays its hook.

### Items that depend on this one

- **job-ion-operator** uses `control`, `limitAt`, `plan` and the breach events.
- **transit-disruptions** uses `close`, `reopen`, `blocked` and `struck`, and runs replacement buses.
- **transit-map-overlay** uses `trains`.
- **phone-transit-app** and **commute-mode-choice** use `departures`.
- **transit-onboard-and-stop-audio** and **crossing-signal-audio** use the gong, horn, door and crossing events.
- **rail-crossing-signals-and-gates** draws from `crossing(id)` and returns `level` when its arms report.
- The **ion-station** items for Waterloo Public Square, Laurier–Waterloo Park, Conestoga and Northfield add a platform mark. Doors then open there without other changes.
- **transit-and-delivery-workers** assigns a person to each block, and the train runs without one until then.
- **crime-fare-evasion** uses `doorsOpen` and `load`.
- **downtown-kitchener-street-life** and **onboarding-first-day** read `trains` and `departures`.

### Existing code it changes

`Transit` keeps its public surface: `trains`, `lights`, `boards`, `priority`, `syncTime`, `closed(index)` and `tick`. The first two entries of `trains` stay the leading southbound and northbound trains, so buses, crowds, physics, sound and the stations keep working. The new operator replaces `Shift` as the source of train decisions in normal play. The station boards from `departures(i)` already list trains, and they read the new operator from milestone 1.

`Run`, `Shift` and the rows in `ion-day.ts` remain unchanged. They serve the `?ion` scene, the Route 13 connection and the existing tests. `?shift=1`, when the save has an active bus duty, runs without a `Shift` and with four roaming trains, and this item leaves that mode alone. No file is deleted. `main.ts` keeps its present update order.

`CrossingLights` in `park-crossings.ts` draws the arms, lamps and towers. From milestone 3 it takes arm angle and lamp state from `crossing(id)`, and uses its own rates only when no operator runs. `closed(index)` must keep its present meaning for traffic.

The stop in one frame is in `Run.step`, and `moving-platform-riding` bases its emergency-stop numbers on it. With graded braking at up to 2.7 m/s², the peak in normal play is lower. That item's stop check must therefore use the `?ion` scene once milestone 4 is in.

`response.ts` reads `train.schedule` and `train.time` in `windowOpen`. These do not advance for dated trains, so milestone 1 must give it the operator's predicted times.

The builder must check every caller: buildings, bus-interior, buses, crowd, districts, graphics, grass, layout, life, paths, physics, picnic-view, response, shift, site, sound, stations, streets, terminal and traffic. In `src/things` they are `perception/cabins.ts`, `night-light-rendering`, `exposure-and-tonemapping/qa.ts`, `game-clock/live.ts` and `movement-test-courses/sites.ts`, which finds a train by `t.run.call[0] === 115`. A live train therefore keeps a `run` with that field.

These tests must still pass without edits: `ion-shift`, `ion-crossing`, `transit`, `park-transit`, `game-clock`, `fleet-route`, `route13`, `response`, `stations`, `terminal`, `travel`, `ambient-light-and-occlusion`, `life-pac`, `night-light-rendering`, `psychology`, `streets-trees`, `streets-uptown`, `subtitles-and-captions`, `voice-pipeline` and `wind-field`. So must the junction item's `rail.test.mjs`, `tools/things/perception/coverage.test.mjs` and `tools/things/movement-test-courses/check.mjs`. The published arrivals 28,775, 28,885 and 28,975 s in `ion-shift` are also correct for the new operator.

### Test control

None of this exists today. Milestone 1 delivers `walk.ionQA` with these calls, on localhost with `?qa` only:

- `reset(seed)`, `events()`, `trace()`, `stats()` and `freeze(on)`.
- `at(date, time)` sets the game clock, not `Date.now`. It resolves the instant to the second with the clock service, moves the clock there and leaves it unpinned but stopped. The registry then rebuilds.
- `advance(seconds)` runs the game's own update in steps of 1/60 s, so the clock, trains, signals and arms move together. Checks use it for every wait in clock time. `advance(seconds, true)` moves only the clock and the registry, in steps of 1 s, for checks that cover hours.
- `run(trip)` follows one trip. `force(train, fields)` sets a delay, distance, speed, waiting passengers, door obstruction or a stuck arm.
- `put(kind, pose, options)` accepts `car`, `person`, `player` and `trafficCar`, the last with a speed. An unknown kind throws. `main.ts` rebuilds `shift.people` on every update, so placed objects are added after that line and before `transit.tick`. They are rebuilt from the save after a reload when the page still has `?qa`. `remove(id)` takes one away.

A milestone adds only the kinds and fields that its checks use, and never renames a call. A capture harness case can fix only a whole minute in `when`. For a picture at 07:59:50, use its `game-clock` fixture, which accepts a second. That fixture pins the clock, so a moving train needs an `ion-line-operations` fixture that calls `at` and `advance`. The harness seed is 713.

The command `node tools/things/ion-line-operations/check.mjs --through N --out DIR` runs all checks up to milestone N.

## Coverage

| Requested | Where it is met |
| --- | --- |
| Full line, 19 stops, Conestoga to Fairway | Timetable and Trains away from the player; milestones 1 and 5. The visible line is limited to the track on the map until `ion-dedicated-corridor` and `ion-street-running-track` extend it. |
| Every 10 minutes on weekdays, every 15 otherwise, 5:00 to midnight | Timetable, with the newer published hours; milestone 1 |
| 50 and 70 km/h | Speed limits; milestone 2 |
| Slowing through downtown Kitchener | Speed limits, 25 km/h; milestone 2 for the rule and milestone 5 for the whole trip |
| Signal priority | Junction signals; milestone 3 |
| Bells at gated crossings | Gated crossings; milestone 3 |
| Dwell at each stop | Stops; milestone 2 |
| Correct behaviour with a car on the track | Blocked track, Collisions and Delays; milestones 4 and 5 |

The registry holds every train in both Waterloo and Kitchener from milestone 1.

## Art direction

This item adds no mesh, texture, colour or screen text. Its visible quality is the motion of existing objects. A train must always change speed smoothly, arms must fall and rise at an even rate, and lamps must alternate with a steady beat. This item never draws a train at reduced detail. It keeps the present rule in `Lrv.step` that hides a train beyond 288 m.

## Milestones

```json
[
  {
    "title": "The dated ION timetable runs every train on the game clock",
    "goal": "Pack the published trips, blocks and Christmas service, keep every active train in one registry, show punctual trains along the whole present track, feed the boards and response.ts, and add walk.ionQA with the check command. Until later milestones replace them, trains keep today's speed curve, gates and one-frame stop for an obstacle."
  },
  {
    "title": "Trains keep the speed zones, slow approaches and dwells",
    "goal": "Drive loaded trains with the zone and curve limits, the 15 km/h approach, exact stops, doors, late dwells and terminal turnbacks, and record the time 25 s before each crossing entry. The present gates and the one-frame stop for an obstacle still work."
  },
  {
    "title": "Gates, bells and junction signals answer each train",
    "goal": "Run lamps, bell and arms on the 25 s sequence, require level arms before entry, hold the arms for a second train, and extend trainBridge so that each train makes one visit request at Caroline Street and Father David Bauer Drive and obeys the answer. The one-frame stop for an obstacle still works."
  },
  {
    "title": "A blocked track stops, delays or collides with a train",
    "goal": "Add parked, player, bus and cycle obstacles to the list a train sees, replace the one-frame stop with sight, reaction, graded braking, gong and horn, and give vehicles, people and the train the correct collision result, closure and recovery."
  },
  {
    "title": "Delays carry through the whole line, saves and both cities",
    "goal": "Carry delays through blocks, following trains, closures, cancellations and time skips from Conestoga to Fairway, keep them in saves, serve every dependent interface and meet the performance limits."
  }
]
```

## Acceptance checks

All checks run on Ralph in Chrome with Metal, at 960 × 540 and pixel ratio 1, seed 713, clear dry weather, unless a check says otherwise. Setup waits for the body, fonts, navigation, ground surfaces and junction controllers to report ready, then calls `walk.ionQA.reset(713)` and `walk.ionQA.at(date, time)`. Milestone 1 delivers `walk.ionQA`, so no check can run before it. Other road traffic and people are off unless named. Clock time passes only through `advance`. Waits for loading have a limit of 30 real seconds. The date is 17 December 2026 unless stated. Player cameras stand on the ground at eye height, with yaw and pitch in radians. A wide view is a free camera 54 m above and 27 m south of its target, looking at the target with a 55° field of view and yaw 0. Each check saves its trace, its events and the named images in the `--out` directory. Expected values come from the timetable and from my calculation on the current track. Nobody has run these checks yet.

1. **Milestone 1, timetable counts.** Run the check command with `--through 1`. The pack has 473 source trips, 730 dates and 129,882 dated runs. It gives 196 trips on 17 December, 145 on 19 December, 132 on 20 December and 51 on 25 December 2026. The file is 65,536 bytes or less. The 25 December trips start at 06:40 and end with departures at 19:10 and 19:00.

1. **Milestone 1, ten trains at 08:00 and player view.** Set 08:00:00. The registry holds exactly trips 112, 113, 114, 115, 116, 205, 206, 207, 208 and 209, each once, with ten different blocks. Set 07:59:50 and place the player at 66.00 east, −362.00 south, yaw 0.881, pitch 0.05. Trip 115 stands at University of Waterloo with its centre at (55.13, −370.97) within 0.5 m, and the image shows it 14.1 m away. No second southbound train is on the loaded track.

1. **Milestone 1, wide view.** At 07:59:50 use the wide view with target (55.13, −370.97). One whole train of 30.2 m is visible along the platform. Advance to 08:00:40. The platform is empty and the registry shows trip 115 between University of Waterloo and Laurier–Waterloo Park.

1. **Milestone 1, midnight edge case.** Set 23:58:00 and run to 00:12:00. Trip 293 of service date 17 December keeps its trip, block and vehicle over midnight. It arrives at University of Waterloo at 00:09:40 and leaves at 00:10:05 on 18 December, each within 0.5 s. For daylight saving, set 14 March 2027, 00:30 and run to 07:00. The last Saturday trip ends at 01:14:55 and the first Sunday trip leaves Research and Technology at 06:16 daylight time, 4 h 1 min 5 s of real time later. Set 7 November 2027, 00:30 and run to 07:00. The same gap is 6 h 1 min 5 s. No trip identifier appears twice for one service date in either run.

1. **Milestone 2, one leg by the numbers and player view.** Set 07:59:50 and run to 08:01:30. Place the player at 349.74 east, −114.89 south, yaw 2.152, pitch 0.12. Trip 115 leaves at 08:00:00 and reaches 70.0 km/h within 0.5. Its nose enters University Avenue 29.0 s after departure and its rear leaves after 32.1 s, each within 1.5 s. The slow approach is 155.5 m long within 5 m at 15.0 km/h within 0.5. It stops at 08:01:25.0 within 1.0 s. Acceleration never exceeds 1.13 m/s² in either direction, which allows 1% for the time step. An image at 08:00:30.5 shows the train on the road, 25 m from the camera.

1. **Milestone 2, wide view of the slow approach.** At 08:01:10 use the wide view with target (573.00, 98.70). The centre of trip 115 is within 7 m of (556.9, 85.4), because the train is 70 s past departure at 15 km/h, or 4.17 m/s, and the time tolerance is 1.5 s. Ten images at 1 s intervals show equal steps of 4.17 m within 0.1.

1. **Milestone 2, late train and doors edge case.** Force trip 115 to arrive at Laurier–Waterloo Park 60 s late at 08:02:25 with nobody waiting. It leaves 15 s later at 08:02:40, now 55 s late, and uses no slow approach on the next leg. Repeat with 20 people at the busiest door. The dwell is 5 + 1.2 × 20 = 29 s. Repeat with a person held in a doorway for 70 s. The doors never close on the person and `doorHeld` occurs once, at 60 s. Finally run a train to Research and Technology. It stops with its doors shut, because no platform exists there.

1. **Milestone 2, whole trip through downtown.** With the player at the University Avenue pose, run trips 115 and 206 from end to end with `advance(seconds, true)`, which moves only the registry. All 16 arrivals of each trip match the feed within 1.0 s. No sampled speed exceeds the zone table by more than 0.5 km/h. From SB 8,658 to 10,168 and NB 5,828 to 7,560, the highest speed is 25 km/h.

1. **Milestone 3, gate sequence and player view.** Use the University Avenue pose and trip 115. Lamps start 25.0 s before the nose, arms start 3.0 s later and are level 12.0 s after that, each within 0.25 s of the planned times. The nose arrives 10 s later within 1.5 s. Arms start to rise within 0.1 s of the rear leaving and are upright 9.0 s later. Lamps flash 55 times a minute within 2. The bell starts and stops with the lamps. Images show the arms up, half down, level with the train on the road, and up again.

1. **Milestone 3, wide view with traffic.** Use the wide view with target (328.60, −101.00). Use `put('trafficCar', …)` for four cars on University Avenue on each side, in the lanes that approach the track. The nearest is 60 m from it and the others follow 12 m apart, all at 40 km/h when the lamps start. Every car stops before its arm. None is inside the crossing from arms level until the rear has left. All eight move on within 20 s of the arms being upright.

1. **Milestone 3, second train and failed arm edge case.** Force a northbound train to enter University Avenue 15 s after the southbound rear leaves. Its call is due before the first train clears, so the arms stay level and lamps never stop between the trains. Then force one arm to stay at half. The train stops with its nose 3.0 m before the crossing edge within 0.3 m, sounds two gongs and crosses at 10 km/h or less.

1. **Milestone 3, junction priority at Caroline Street.** Set trip 115 leaving Laurier–Waterloo Park at 08:01:45. Today no dated train gets this far, so the check depends on the milestone's change to `trainBridge`. Exactly one visit key exists for the train at Caroline Street. Its first report comes after departure release, with a predicted entry no more than 20 s ahead, and reports follow every frame. The train enters only while it owns the lock. Send a northbound train through as well. Its first report comes when it is 20 s from the crossing, while it is still off the drawn track. Repeat trip 115 with a `trafficCar` waiting on Caroline Street and `force` sending `clear: false` for 60 s, which stops the controller granting a lock. The train stops with its nose 3.0 m before track 2,769.8, so its centre is at (1,311.5, 622.9) within 0.5 m, and stays there until it owns a lock. After the train clears, the next service goes to the waiting car's phase. The junction item's own rail tests still pass.

1. **Milestone 4, a car seen early and player view.** From the University Avenue pose, use `put('car', …)` to put a parked car of 1.8 m width across the southbound track with its centre at track 1,502.33, which is (326.93, −98.88), at 07:59:50. Trip 115 leaves on time, brakes at no more than 1.13 m/s² and stops with its centre at (312.04, −110.68) within 0.3 m. That is 3.0 m between nose and car: 1,501.43 − 3.0 − 15.1 = 1,483.33. The gong repeats every 5 s and the horn sounds once at 10 s. Remove the car at 08:05:10. The train moves at 08:05:12.0 within 0.2 s and reaches Laurier–Waterloo Park 36.3 s later within 1 s, 263 s late. Repeat with the player's own car, driven there and left. The train stops 3.0 m short within 0.3 m.

1. **Milestone 4, a car placed too late and wide view.** Use the wide view with target (326.93, −98.88). Force the centre of trip 115 to track 1,446.33 at 70.0 km/h, then place a 1,500 kg car as in the previous check. Its near edge is 40.0 m from the nose. There is no braking for 1.0 s. Contact comes after 2.15 s at 58.8 km/h, within 0.05 s and 0.5 km/h. The train stops 46.6 m past the contact point within 1 m. One `struck` event occurs, the car's impact is reported once and the section closes for 45 minutes. No frame shows the train and car overlapping by more than 0.2 m.

1. **Milestone 4, braking limits and people edge case.** On a straight test run at 50 km/h, place the car 49.7 m ahead and then 40.0 m ahead. The first train stops without contact. The second hits at 7.2 m/s within 0.2. Repeat 70 km/h on snow with the car 107.1 m ahead, and the train stops without contact. Put a person 0.9 m outside the swept path, and the train sounds the gong and does not brake. Put the player, at full health and with no grace period, on the track and hit them at 35 km/h within 0.2. The player gets one hit of 79 within 1 and falls once. Repeat with a selected resident whose maximum health is 100, and the damage and fall are the same. Hit another at 10 km/h. The damage is 22 within 1 and there is no fall, because 2.8 m/s is below 3.2.

1. **Milestone 5, a delay along the line and player view.** Repeat the early car check and run on with nobody waiting. The train leaves Laurier–Waterloo Park at 08:06:03.3, 258 s late. Its spare running time to Mill is 192 s and shorter dwells save 60 s, so it arrives at Mill 6 s late, within 15 s. It leaves Mill and all later stops on time and reaches Fairway at 08:33:30. Trip 116 stays on time. Place the player at 66.00 east, −362.00 south, yaw 0.881, pitch 0.05. The image shows trip 116 at University of Waterloo at 08:09:50.

1. **Milestone 5, closure and wide view.** Repeat the late car check and use the wide view with target (328.60, −101.00). Run for 50 minutes with six cars waiting on University Avenue. The struck train stays on the track and no other train enters the closed section. Trains beyond it turn back, and no two trains come within 10 m. The section reopens 45 minutes after contact and waiting trains leave at least 120 s apart. No trip exists twice, and each cancelled trip gives one event.

1. **Milestone 5, save, skip and restart edge case.** Save at 08:00:29.0 with trip 115 on University Avenue and reload. The train has the same distance within 0.1 m and speed within 0.1 km/h, and the arms are level. Save during the closure and reload, and the same reopening time remains. Skip from 23:30 to 06:30. The registry equals a fresh one at 06:30 apart from the vehicles' recorded incidents. The skip is refused with the player aboard a train. With the player off the train, dispose the `railPage` under trip 115 at 08:00:28.0, when it runs at a steady 70 km/h, and publish it again 2 s later. The train has one identity throughout, and its distance has grown by 38.9 m within 1 m. Finally give `setup` a damaged timetable file. The game starts, logs one error and runs the old `Shift` rows.

1. **Milestone 5, performance.** Every limit in this check is chosen and none has been measured. Before milestone 1 the builder records the same pose on the earlier build and keeps the result as the baseline. The operator registers its cost with `registerCost` and wraps its update in `scope`. Use the University Avenue pose at 08:00:00 with normal traffic and people. Warm up for 30 s, then record 60 s. Do this three times with the build before milestone 1 and three times with this one, in alternating order. Ten trains are in the registry and at most four are live. The operator's own update takes 0.25 ms or less at the median and 0.5 ms or less at the 95th percentile. The median frame time rises by 0.3 ms or less. Frame time is within the budget of 20 ms at the 95th percentile, 1,500 draw calls, 5,000,000 triangles and 2,048 MiB. If the earlier build is already over a budget, this build must not be worse by more than 0.3 ms or by any draw call or triangle for the same number of visible trains. Memory grows by 1.5 MB or less, and 20 unload and reload cycles leave no extra trains, listeners or timers.

A comparison of reduced and full detail does not apply, because this item draws nothing at reduced detail.

## Out of scope

- Vehicle model, doors, cab, bell sound source and the final brake profile: `ion-light-rail-vehicles`.
- Track in the rest of the two cities: `ion-dedicated-corridor`, `ion-street-running-track` and `ion-track-and-overhead-wires`.
- Masts, lamps, bells and arms as objects: `rail-crossing-signals-and-gates`. Road surfaces at crossings: `rail-level-crossings`.
- Switches and signal heads: `rail-switches-and-signals`. Junction phases: `junction-control-and-signal-timing`.
- Platforms and shelters: `ion-stop-platforms` and the ION station items.
- Station screens and announcements: `transit-passenger-information` and `transit-onboard-and-stop-audio`.
- Fares and inspection: `transit-fares-and-inspection` and `crime-fare-evasion`.
- Riding, balance and falls inside a train: `moving-platform-riding`.
- Buses, including 301R and 302: `grt-network-and-timetables`. Replacement buses, detours and derailments: `transit-disruptions`.
- Freight trains at night: `freight-trains-waterloo-spur`. The depot and layover yard: `transit-depots-and-layovers`.
- Injuries and car damage: `struck-by-vehicle`, `damage-model` and `vehicle-damage-and-deformation`.
- Driving a train as the player: `job-ion-operator`.

