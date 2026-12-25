# GO and VIA trains on the Kitchener line

## Summary

Long green double-deck GO trains load commuters at Kitchener station in the dark and pull out toward Toronto. In the evening they bring them back. Once a day each way, a short grey and yellow VIA train stops for two minutes between Toronto, London and Sarnia. This item builds both trains and what riding them needs: doors, stairs, two decks, seats, washrooms, bicycle racks, crew and the trip past the map edge.

It also brings the dated timetable and a simple way to drive the trains until the line's own operations exist. The station, tracks, signals and yard belong to other items.

## References

All read on 24 December 2026. No video was watched, so nothing below was timed from footage. Never ship or trace the aerials and photographs.

**Timetable**

- [GO Transit schedule feed](https://assets.metrolinx.com/raw/upload/Documents/Metrolinx/Open%20Data/GO-GTFS.zip), files of 21 December 2026, version 20261221140914, SHA-256 `37c384b14ae41f7bb6f7f18d456f619ab54a2a35921c7cd9034990babca71c7b`. It covers 124 dates to 23 April 2027 and gives every GO time and bicycle flag, but no train lengths.
- [VIA Rail schedule feed](https://www.viarail.ca/sites/all/files/gtfs/viarail.zip), valid 2 November 2026 to 3 March 2027, SHA-256 `495cf169e6061ed4c1d823ec0c0824938efe2f04d8732291aac7bf41e5e426c5`. Trains 84 and 87.
- [Kitchener line](https://en.wikipedia.org/wiki/Kitchener_line) and [Kitchener station](https://en.wikipedia.org/wiki/Kitchener_station). Weekend trains began on 23 November 2025 and Stratford trains returned in 2026. The station has one side platform and two tracks.

**Vehicles**

- [Bombardier BiLevel coach](https://en.wikipedia.org/wiki/Bombardier_BiLevel_Coach). Size, mass, floor heights, two double doors a side, and a washroom under the stairs.
- [GO Transit rail services](https://en.wikipedia.org/wiki/GO_Transit_rail_services). Locomotive power, seats per coach, and a crew of three: two in the cab and one ambassador in the accessible coach, the fifth from the locomotive.
- [GO Transit](https://en.wikipedia.org/wiki/GO_Transit). The ambassador works doors, ramp and announcements.
- [MPI MPXpress](https://en.wikipedia.org/wiki/MPI_MPXpress), [Siemens Venture](https://en.wikipedia.org/wiki/Siemens_Venture) and [Siemens Charger](https://en.wikipedia.org/wiki/Siemens_Charger_(locomotive)). Locomotive and car sizes and masses.
- [VIA's corridor fleet page](https://corpo.viarail.ca/en/projects-infrastructure/train-fleet/corridor-fleet), undated. Five cars and a locomotive, 194 Economy and 87 Business seats, five mobility places, wheelchair lifts, 864 mm doors with trap doors and retractable steps, and power-door washrooms.
- [GO's bicycle policy](https://www.gotransit.com/en/your-commute-to-go/biking-and-go-transit/bicycle-policy) and [vehicle page](https://www.gotransit.com/en/about-go/our-vehicles), undated. Two bicycles in each marked zone and none in the accessible coach.

**Place and look**

- [City of Kitchener aerial images](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2025_Aerial_Imagery/MapServer), 2023 and 2025. Twelve coaches stand at the platform in 2023 and ten in 2025, the nose at the same spot at the east end.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), data of 24 December 2026, ODbL. Tracks, platform outline, speed limits, city limit and yard. Credit the contributors.
- [Ontario lidar ground model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer). The ground between the rails is 335.1 to 335.3 m high.
- Wikimedia Commons: a [locomotive in the present green](https://commons.wikimedia.org/wiki/File:MP54AC_No._671_at_Kitchener_GO_Station.jpg) and one [in the old green](https://commons.wikimedia.org/wiki/File:GO_Train_no.618_at_Kitchener_GO_Station_in_November_2025.jpg); an [accessible coach](https://commons.wikimedia.org/wiki/File:GO_Transit_Series_10_Bilevel_Accessible_Coach_4519,_July_15_2026.jpg); the [bicycle coach](https://commons.wikimedia.org/wiki/File:GO_Train_Bicycle_Carriage,_April_30_2026.jpg); the [push-to-open button](https://commons.wikimedia.org/wiki/File:GO_Train_Automatic_Doors,_June_5_2026.jpg); the [washroom](https://commons.wikimedia.org/wiki/File:GO_Transit_BiLevel_2729_-_Washroom,_March_6_2026.jpg); the [Quiet Zone sign](https://commons.wikimedia.org/wiki/File:Quiet_Zone_on_a_GO_Train,_November_21_2026.jpg); a [VIA interior](https://commons.wikimedia.org/wiki/File:VIA_Rail_Venture_Train_Interior,_July_24_2025.jpg), [train 84](https://commons.wikimedia.org/wiki/File:Brampton_ON_VIA-Rail-Canada_Passenger-Train_2025-05-27_(10).jpg) and [train 87](https://commons.wikimedia.org/wiki/File:Brampton_ON_VIA-Rail-Canada_Passenger-Train_2026-05-11_(4).jpg), both with the new cars.

**Facts I could not source.** These are chosen below: train lengths; door, step and lift timings; seats per deck, exact stairs, and VIA's seats per car and washrooms; which end VIA's locomotive is on; the platform height; and how many people ride.

**What today's game has.** No heavy train or timetable exists, and `transport` in [src/site.ts](../../src/site.ts) skips every `rail` line, so nothing has to be replaced. Kitchener station is about 3 km beyond the area the player can reach.

## Player experience

It is 06:26 in January. A white and green wall of double-deck coaches slides in from the yard and stops with a long sigh. I press a green button and the doors part. Upstairs, people scatter through the seats with coffee and phones. A chime, a voice, and the platform starts to move. We crawl past Lancaster Street, then the diesel digs in and the city streams past.

At lunchtime a low, sleek, grey and yellow train comes. Only two doors open. An attendant folds down the steps and checks my ticket.

**A good version** feels heavy and long. I can walk the full length, upstairs and down, while it moves, and never slide, sink or lose control.

**A bad version** starts like a tram, shows painted windows with nobody inside, shuts its doors on people, turns a 280 m train around, or fades to black as soon as I board.

| Action | Rule |
|---|---|
| Walk on or off a GO coach | Walk through any open door. No button, fare gate or fade |
| Open a closed GO door | E at the lit button. A dark button does nothing and says "Doors closed" |
| Walk between coaches | Doors between coaches slide open at 1.0 m and shut 2.0 s after the last body |
| Sit | E at a free seat. Any movement key stands up again |
| Force the cab | The door stays locked. The player cannot drive a train |
| Stand on the track | The train sounds its horn and brakes, but may not stop in time |

Bicycles, washrooms, the crew, emergency controls and the map edge have their own sections below.

## Behaviour and numbers

"Chosen" marks a value with no published source. Sizes are metres, times are seconds, masses kilograms. Local axes follow the vehicle framework: X right, Y up, −Z forward, with height 0 on the rail.

### The trains

| Unit | Length × width × height | Mass, empty |
|---|---|---:|
| `go-coach` | 25.908 × 3.000 × 4.851 | 49,450 |
| `go-cab-car`, full-width cab | 25.908 × 3.000 × 4.851 | 50,910 |
| `go-loco-mp40`, 4,000 hp | 20.73 × 3.238 × 4.72 | 132,000 |
| `go-loco-mp54`, 5,400 hp, same body | 20.73 × 3.238 × 4.72 | 132,000 |
| `via-car`, `via-cab-car`, truck centres 18.136 | 25.908 × 3.201 × 4.268 | 50,802 |
| `via-loco`, 4,200 hp, truck centres 12.44 | 21.79 × 3.05 × 4.39 | 120,000 |

The first GO coach begins 21.5 m behind the nose, measured in the 2025 image, and each coach adds its coupled pitch of 25.8 m. So ten coaches make 21.5 + 258.0 = 279.5 m and twelve 21.5 + 309.6 = 331.1 m. VIA's train is 21.79 + 5 × 25.908 = 151.3 m.

**Order from the east end.** GO: locomotive, coaches 1 to N, with the cab car last. Coach 5 is the accessible coach, as sourced, and coach 2 the bicycle coach, chosen. The locomotive leads toward Toronto and the cab car coming back, so the train never turns. VIA: locomotive, two Business cars, two Economy cars, Economy cab car. The east end for its locomotive is chosen.

**GO fleet.** Twelve permanent trains, enough for every trip in the feed: K1 to K4 with twelve coaches and 5,400 hp locomotives 671 to 674, and K5 to K12 with ten coaches and 4,000 hp locomotives 620 to 627. Locomotives 621, 624 and 627, and three coaches in ten, wear the old green. That makes 4 × 12 + 8 × 10 = 128 coaches. Coach numbers are chosen: 301, 2401, 4501 and 4001 upward for cab cars, bicycle, accessible and standard coaches. VIA has two trains, V1 and V2, with locomotives 2201 and 2202, alternating by date.

**Which length.** Weekday trips leaving at 06:38, 07:09, 07:38 and 07:45 and arriving at 18:05, 18:37 and 19:06 get twelve coaches. All others get ten. Chosen, as the middle of each rush. The 07:45 replaces the 07:38 on the seven weekdays from 21 to 31 December. If it had ten coaches, three twelves would come back for every two that left.

### A GO coach

- **Doors.** Two on each side, centred 5.57 m either side of the coach's middle. Computed from a photograph, good to 0.3 m. Two leaves clear a chosen 1.30 × 1.95.
- **Levels.** The lower floor is 0.46 above the rail and the half level at each end 1.30, both sourced. The upper floor is a chosen 2.50. Headroom is 1.98 below and 2.00 above: 0.46 + 1.98 + 0.06 floor + 2.00 + 0.351 roof and ducts = 4.851.
- **Stairs.** From the lower floor to the half level, five rises of 0.168 on treads of 0.22, 37.4°. From there to the upper deck, seven of 0.1714 on treads of 0.22, 37.9°. The two flights lie side by side at each end. `player-controller/support.ts` refuses a rise over 0.20 or a slope over 40°, so these are chosen inside that. The 1.74 m player fits every ceiling.
- **Step at the door.** The platform is a chosen 0.16 above the rail. Lidar suggests 0.07 to 0.31. One step 0.30 deep folds out at 0.31, so the two rises are 0.15 each. It also covers the gap to the platform. At the raised platform, 0.42 high, it would strike the edge, so it stays in and a sill 0.25 deep covers the gap at 0.44.
- **Aisles.** 0.70 wide between pairs of seats 1.05 wide, in a chosen inside width of 2.80.
- **Windows.** Each side has 10 on the upper deck, 4 between the doors and 2 on each half level, as in the newest coaches.

| Coach | Upper | Lower | Half levels | Seats | Extra |
|---|---:|---:|---:|---:|---|
| Standard | 64 | 40 | 24 + 23 | 151 | 2 bicycle places, 1 washroom |
| Accessible | 64 | 22 | 24 + 23 | 133 | 4 wheelchair places, large washroom, ramp, crew post |
| Bicycle | 64 | 0 | 24 + 23 | 111 | 16 racks |
| Cab car | 64 | 40 | 23 + 6 | 133 | Cab |

The totals 151 and 133 are sourced, the split and extras chosen. A ten-coach train has 7 × 151 + 133 + 111 + 133 = 1,434 seats and a twelve-coach train 9 × 151 + 377 = 1,736. Seats face in fours. Allow a chosen 60 standing places a coach, below the published 248.

### A VIA car

The floor is 1.296 above the rail and level through the train. One door on each side stands at the west end of each car, 11.3 m from the middle, read from photographs. It is 0.864 wide. From the platform, six rises of 0.1893 on treads of 0.24 reach the floor: 6 × 0.1893 = 1.136 = 1.296 − 0.16, at 38.3°. The first tread slides out. The rest lie under a trap door.

Business has 44 and 43 seats, two on one side of the aisle and one on the other. Economy has 68, 68 and, in the cab car, 58, two and two. These add to the sourced 87 and 194. The aisle is 0.70. Each car has one washroom with a power door, a luggage rack, reading lights and a screen with the next three stops and the speed. Mobility places: two in car 2, two in car 4 and one in car 5. A lift stands at the doors of cars 2 and 4. All splits are chosen.

### Timetable

Bundle a dated extract of both feeds and never download one during play. Keep trip number, headsign, all calls and the bicycle flag. Times belong to the service date and can pass 24:00.

| Day | Leave Kitchener eastbound | Arrive westbound |
|---|---|---|
| Regular weekday, 80 dates | 05:15, 06:07, 06:38, 07:09, 07:38, 08:08, 08:36, 11:48, 14:48, 15:43, 20:48 | 10:26, 11:26, 14:26, 17:26, 18:05, 18:37, 19:06, 19:37, 20:04, 23:26, 24:26 |
| Weekend or holiday, 36 dates | 07:50, 15:50, 19:09 | 10:25, 18:38, 24:38 |
| VIA, every day | 84 at 12:20, after arriving 12:18 | 87 arrives 19:16, leaves 19:18 |

Eight other dates from 21 December to 1 January have their own lists: six with 20 calls, 1 January 7 and 31 December 19. The feed has 80 × 22 + 36 × 6 + 6 × 20 + 7 + 19 = 2,122 GO calls at Kitchener.

The 07:09 and the weekend 19:09 come from Stratford, and the 18:37 and the weekend 10:25 go on to it. The feed gives these one time, so they come in a chosen 120 s before it.

**Outside the feed.** Use the same weekday of 18 to 24 January 2027, and Sunday 27 December 2026 for a statutory holiday, for both companies. Mark such trips `estimated`.

**Which train.** Work forward in time by this rule, not the feed's blocks. A trip takes the train of the right length that has waited longest where it starts, in Kitchener the one at the platform first. On 21 December start with K1, K2 and K5 to K10 in Kitchener, K3 at Stratford, and K4, K11 and K12 at Union. In a Node script over all 124 dates, every trip found a train. On a regular weekday the 24:26 stays at the platform and becomes the 05:15. The 18:37 sleeps at Stratford and returns as the 07:09. The 11:26, 14:26 and 20:04 turn back at the platform after 22, 22 and 44 minutes. The 10:26 waits in the yard until 15:43.

**Clearing the platform.** A GO train that ends its trip and has no departure of its own within 60 min leaves empty for the yard after 5 min. The last arrival before the morning's first departure stays. On 1 January that is the 05:26, so the 27:26 of 31 December goes to the yard. A train from the yard comes in 12 min before departure. All chosen.

**Two tracks.** The map has a second main track about 4 m north of the platform track from D 22,597 to D 27,250, past the yard switch at D 26,386. (D is defined below.) A crossover joins them from D 24,165 to D 24,289. Eastbound and yard trains use the second track east of it, and westbound trains the first. Otherwise trains would meet head on. The empty 19:06 leaves at 19:11 and is off the first track 125 s later, at 19:13:05, before VIA 87 reaches the crossover at 19:14:23. On weekends 87 is past D 27,250 at 19:12:17 and the 19:09 gets there at 19:13:25.

### Where trains stop and how they move

All positions are metres east and south in the game's projection. **D** is the distance along the Metrolinx Guelph Subdivision in OpenStreetMap, growing to the east. The platform track points 24.45° north of east, measured on the aerials. The mapped one lies 1.1 m south of that at the nose and 2.2 m at the west end. Use the measured line from D 23,380 to D 23,790 and ease to the mapped one over 100 m at each end.

The mapped platform edge is 3.5 to 4.3 m from the measured line, too far to step across. Put the whole edge, raised part included, at a chosen 1.70. That leaves 0.20 beside a GO coach, 0.10 beside VIA and 0.08 beside a GO locomotive.

| Place | D | Position |
|---|---:|---|
| City limit, west | 16,624 | (−2,009.1, 4,866.2) |
| West end of a stopped GO train, 12 and 10 coaches | 23,409 and 23,461 | (3,901.6, 1,604.1) and (3,948.6, 1,582.8) |
| Raised wheelchair platform, 10.5 m long | 23,594 | (4,070.9, 1,530.5) |
| Nose of a stopped VIA train | 23,640 | (4,112.0, 1,508.5) |
| Nose of a stopped GO train | 23,740 | (4,203.0, 1,467.1) |
| 15 mph limit at Lancaster Street | 24,165 to 24,467 | ends at (4,864, 1,167) |
| City limit, east, on the Grand River bridge | 29,729 | (9,685.4, −929.6) |

The GO stop is good to 1 m and the VIA stop is chosen. The west door of coach 5 is 21.5 + 4 × 25.8 + 12.9 + 5.57 = 143.2 m behind the nose. The raised platform is centred 146.5 m behind it and reaches 5.25 m each way, so the door meets it.

Mapped speed limits: 30 mph (13.41 m/s) from the west to D 24,165, 15 mph (6.71 m/s) to D 24,467, then 70 mph (31.29 m/s). Keep to 30 mph all the way west, ignoring 100 m mapped at 60. A limit applies while any part of the train is inside it.

**Pulling away.** Acceleration is the smaller of 0.30 m/s² and 0.80 × power ÷ (mass × speed). Service braking is 0.60 and emergency braking 0.90. All are chosen.

- From a standstill the nose has moved 100 m after √(200 ÷ 0.30) = 25.8 s.
- Stopping from 13.41 m/s takes 13.41² ÷ 1.2 = 149.9 m and 22.4 s, or 99.9 m and 14.9 s in an emergency.
- An empty ten-coach train weighs 132,000 + 9 × 49,450 + 50,910 = 627,960 kg. Its nose reaches the east limit 344.0 s after leaving. The middle of coach 5 is 137.6 m behind, so it crosses 137.6 ÷ 31.29 = 4.4 s later, at 348.4 s. A twelve-coach train's nose takes 346.4 s and VIA's 327.9 s.
- VIA 87 has 23,488.7 − 16,624 = 6,864.7 m to the west limit, which takes 534.3 s.

A Node script applied the rule 60 times a second.

### A GO stop, second by second

Time 0 is the stop. T is the departure. All values are chosen.

- **0:** Brakes hold. Steps, or the sill, fold out, 1.0 s.
- **1.5:** Buttons on the platform side light green. The ambassador opens the west door of coach 5, 2.0 s.
- **Any:** E or a rider at a lit button opens that door in 2.0 s. It shuts after 20 s with nobody within 1.2 m.
- **5.0:** The ambassador stands on the raised platform.
- **T − 30:** Voice cue: doors are about to close.
- **T − 20:** Three beeps in 1.5 s. Buttons go dark.
- **T − 18.5:** All doors but the ambassador's close, 2.5 s.
- **T − 8:** The ambassador looks both ways, steps in and closes, 2.5 s.
- **T − 4:** All doors locked and steps in. Two buzzes to the cab.
- **T:** The train moves if the way is clear, never earlier.

A late train stays at least 45 s. One person a second passes a doorway. A leaf that touches a body by 0.05 m stops, opens again in 0.5 s and tries once more after 3.0 s. After three tries the ambassador comes. If somebody within 10 m moves toward the ambassador's door at T − 8, it is held up to 10 s, once per stop.

**Ramp.** A wheelchair user, or the player with a wheelchair or stroller, asks at coach 5 or waits there. The ambassador lays a bridge plate 0.90 wide in 8 s and lifts it in 6 s. The plate climbs 0.46 − 0.42 = 0.04 m from the raised platform, whose height is from lidar. The train cannot leave while the plate is down.

**Changing ends.** At a turnback the two people in the cab walk along the platform to the other end, 279.5 ÷ 1.4 = 200 s for ten coaches and 236 s for twelve. White headlights at the leading end and two red lamps at the other swap when the crew has arrived.

### A VIA stop

Two attendants work the doors of cars 2 and 4. The others stay shut. From the stop: 2.0 s to unlock, 3.0 s to lift the trap, 2.0 s for the door and 1.0 s for the step, so boarding starts at 8.0 s. People leave first. One person takes 3.0 s on the steps. Closing starts at T − 25 and takes 6.0 s. The attendant in car 2 calls the cab at T − 4. The lift carries one person and 300 kg up 1.136 m in 12 s.

The attendant checks each ticket in the same 3.0 s. A player without one can buy it there: E, a price and a yes. Until `transit-fares-and-inspection` exists the price is a chosen $24 eastbound and $12 westbound, charged as one two-leg sale with `economy.transfer`, the only kind `refund` can return. On GO trains this item only reports who boarded.

### People aboard

Until `regional-commuters-and-go-riders` decides who travels, use these chosen counts, each moved by a seeded amount of up to 15 percent:

- Weekday departures from 05:15 to 08:36, 7 trains: 160 on. From Stratford 25 more stay aboard.
- Weekday 11:48, 14:48, 15:43 and 20:48: 60 on.
- Weekday arrivals from 17:26 to 20:04, 6 trains: 160 off.
- Weekday 10:26, 11:26 and 14:26: 60 off. 23:26 and 24:26: 110 off.
- Weekend, each train: 90 on or off, and both on the trains to and from Stratford.
- VIA 84: 35 on and 12 of 90 off. VIA 87: 10 on and 40 of 110 off.

A trip at another time follows the nearest one listed. On a regular weekday 7 × 160 + 4 × 60 = 1,360 people leave and 6 × 160 + 3 × 60 + 2 × 110 = 1,360 return. VIA's busiest doorway handles 20 + 5 people in 25 × 3 = 75 s, so everyone is done at 8 + 75 = 83 s, before closing starts at 95 s.

Riders spread over the four nearest doors and take a seat with an empty one beside it while there is one. On weekday rush trains two in three first try the upper deck. They keep one seat. When the train is 60 s from its stop, those getting off stand up and wait by the doors.

Before the riders' item exists, make each visible rider with `residents.role('train', slot, undefined, 'office', number)` and `residents.alias(number, id)`, with numbers from 9,300,000,000 up, a range no spec or source uses. Name at most 256 at once. No field marks a resident as out of town, so riders away from the map simply have no body.

The player can talk only to people in `crowd.selected`, at most 43 on a computer and 26 on a phone, less the residents at home (`src/crowd.ts`). Nothing today lets an item add people to it. Add `crowd.guests`, the list of providers that [personal records](personal-records.md) and the [coaches](go-and-intercity-coaches.md) also plan, unless one of them has. Offer the crew, then the nearest riders. Draw every other rider here as a `Person` bound to their resident, because `level-of-detail/residents.ts` draws only in two areas near the campus.

**Quiet Zone.** The upper deck is quiet on weekdays from 06:00 to 10:00 and from 15:00 to 19:00, as the sign says. Riders there do not talk. A `loud` cue from the player for 5 s makes the nearest three riders look up, and after 20 s the ambassador comes and asks once. The player cannot play music or shout yet, so today only the test sends it.

**Bicycles.** The feed forbids them on the trips leaving at 05:15, 06:07, 06:38, 07:09 and 07:38 and arriving at 17:26, 18:05, 18:37, 19:06, 19:37 and 20:04. On other trips a coach takes two and the bicycle coach sixteen. None fits on stairs. Parking one takes E, 1.5 s, and the rack holds it. If the player brings one onto a train that forbids it, the ambassador asks them to get off, the train still leaves on time and the event goes to the fare owner.

### Washroom

The GO washroom is under the stairs, at least 1.10 × 1.60, and 1.70 × 2.00 in the accessible coach. The states are `free`, `opening`, `open`, `closing`, `locked` and `out of order`.

1. E on the door touches the handle at 0.30 s. The door slides in 1.0 s and shuts 4.0 s after the doorway is clear.
2. E on the lock inside turns it in 0.25 s. The sign outside changes to occupied.
3. E on the flush gives 4.0 s of water. E on the tap runs it while held, up to 10 s.
4. Unlock with E, or walk against the door for 0.5 s, which opens it. Nobody can be trapped.

A resident uses it for 90 to 240 s, chosen, and up to three others wait in the aisle. After 10 min locked the crew knocks, and after 12 opens it. One washroom in forty is out of order for a day, by seed.

### The crew

- **Engineer and conductor.** They sit in the locked leading cab, visible through the windshield. The conductor answers the two buzzes.
- **GO ambassador.** One per train, in a navy uniform and yellow vest, at coach 5. Between stops they walk three coaches each way once at 1.2 m/s and are back 90 s before the next stop. They answer where the train goes, the next stop, whether a bicycle is allowed, and when the next train comes back.
- **VIA attendants.** Two in dark uniforms, with the same answers.

If any of them is hurt, the train does not leave. A relief arrives after 20 min, chosen, or the trip is cancelled.

### Emergencies

- **Yellow strip.** It lights a lamp in the coach and calls the ambassador. The train does not brake.
- **Red handle.** It sits behind a cover beside each door. E opens the cover in 0.5 s and a second E pulls it. The train brakes at 0.90 m/s² and the leaves can be pushed apart by hand in 3.0 s, moving or not. A player who steps out at speed keeps the train's speed.
- **After any emergency stop** the train stands until the ambassador has reached the handle and put it back, at least 60 s.

### Hitting something

The leading cab sees 400 m along clear track. If a person or vehicle is on the track inside that range, sound the horn at once and brake at 0.90 m/s² from 250 m. From 31.29 m/s a stop needs 544 m, so a fast train cannot stop.

A contact is real for both. Give the leading end one `driven` body through `registerBody` and `drive`. It pushes cars. A person goes down through `Encounters.vehicleHit`, the player through the service's `knockDown` with a velocity. A driven body never slows, so work out the train's loss here: 1,500 kg at 13.41 m/s takes 13.41 × 1,500 ÷ 629,460 = 0.03 m/s, and the train feels a jolt. Then it makes an emergency stop and stays `held` for a chosen 45 min while the crew comes to the front and calls emergency services through their owners. Later trains wait.

### Off the map

When the middle of the player's coach passes D 29,729 or D 16,624, give the trip, place, bag, bicycle and fare to `places-beyond-the-map`.

**Until that item exists,** use this fallback. Every trip turns back at the first station outside the map, Guelph in the east and Stratford in the west. Find the company's first train back from there at least 10 min after this one arrives. Fade out for 1.0 s, call the clock's `skip` with a `reason` and `untilMs` 60 s before that train reaches Kitchener, and fade in on it, in the same coach number, seat type and deck, with everything carried. VIA charges for the way back.

- The weekday 14:48 reaches Guelph at 15:07 and the player returns on the 17:26, which leaves there at 17:05.
- The weekday 18:37 reaches Stratford at 19:37. The player returns on the next day's 07:09, or on Saturday's 19:09.
- VIA's 12:20 reaches Guelph at 12:40 and the player returns on the 19:16, which leaves there at 18:51.
- VIA's 19:18 reaches Stratford at 20:16 and the player returns at 12:18 the next day.

When the player steps aboard, a subtitle gives the day and time of the next train back.

If the receipt's `status` is `interrupted`, `stale` or `failed`, the call throws, or the return train cannot be built, put the player on the platform beside the raised part with all their things and one line of text, at the time reached. Give back the fare for a return that did not happen. Black lasts at most 3.0 s.

At 60 s before the stop a ten-coach train is 77.6 + 425 = 502.6 m away: 11.6 s at 6.71 m/s, then 48.4 s for the rest.

## States and edge cases

- **Trip states.** `planned`, `approaching`, `stopping`, `open`, `closing`, `sealed`, `leaving`, `beyond`, `held`, `cancelled`, `done`. Commit a change once with its trip and call number, and ignore a callback for an older call.
- **Late train.** It loads fully and leaves when ready. Every sign and query shows the delay. Once a delay of 30 min or more is known, another train of the right length takes its next trip. Chosen.
- **Occupied platform.** The next train waits 100 m short with its doors locked.
- **Player in a closing door.** The leaf backs off and never pushes the player more than 0.05 m.
- **Body aboard.** Someone knocked out travels with the coach. The crew finds them at the end and calls for help.
- **Fight or gunshot aboard.** Riders within sight leave the coach. The ambassador calls the police, and the train waits at the next stop with doors open.
- **Fire or broken window.** The damage stays on that coach until repaired. A broken door stays shut with its button dark. A train without a working locomotive is cancelled.
- **Nobody watching.** A train out of range is only a schedule position and its counts. It gets a body when its track loads, out of sight.
- **Clock jump.** Settle passed trips in order without drawing them. If the player is aboard and the jump is not this item's, finish the trip as "Off the map" says.
- **Clock changes.** At 02:00 on 14 March 2027 an hour vanishes. Resolve each time once from its service date.
- **Mission.** A mission can reserve a train, seat, washroom or bicycle place, but cannot remove a seated person. A restart restores the saved state.
- **Failure to load.** Never throw in `setup`, which stops the whole game, or wait there for a file. If a coach model fails, retry three times, 5 s apart in `update` time, then run the trip with the coaches that work, at least six. If the locomotive or cab fails, cancel the trip and say so on the signs. Never show an empty box.
- **Error while running.** Catch errors per train and cancel only that trip. An error that leaves `update` stops this feature and all that require it for the session.
- **Snow.** It lies on roofs and steps and is brushed off the steps at the yard.

## Interfaces

Code goes in `src/things/intercity-trains/`, recipes and tools in `tools/things/intercity-trains/`, exports in `public/assets/things/intercity-trains/`.

### Provided

`ctx.get('intercity-trains')` offers the calls below. Reads return copies. Refuse an unknown train, trip, coach, door, place or cue by name.

- `trips(date, company?)`, `nextTrips(direction, instant, count)` and `trip(id)`, with calls, train, delay, state, bicycle rule and `estimated`.
- `trains()` and `train(id)`, with order, coach numbers, length, seats, free places and damage references.
- `position(id, instant)`: D of the nose and tail, speed, direction and a pose for every truck. `occupied(instant)` lists each train's range of track, for crossings and signals.
- `registerMotion(owner, provider)` lets the line's owner drive. Its positions carry a rising revision and an older one is refused. `registerRiders`, `registerBeyond`, `registerFares` and `registerCrew` replace the other fallbacks. Each returns a function that ends it. A trip under way keeps its old provider until it is done.
- `door(id, coach, side, door, 'press' | 'hold' | 'handle')`, `platform(id, {side, height, edge})` and `callRamp(actor, trip)` return accepted or a reason.
- `places(id)`, `reserve(actor, place)`, `occupy`, `leave` and `washroom(id, coach)`.
- `cue(kind, fn)` sends `approach`, `stopped`, `released`, `opening`, `beep`, `sealed`, `departed`, `announce`, `obstructed`, `horn`, `bell`, `brake`, `coupler`, `alarm`, `handle`, `contact`, `edge`, `held` and `cancelled`, each with time, trip, coach, position and a rising number. Commit first, then call each listener in its own `try`, for at most a chosen 1 ms a frame, and carry the rest over.
- `coverage()`, `stats()` and `retry(id)`.

### Used

- [Vehicle framework](vehicle-framework.md), not built. Every locomotive and coach is one unit with its own ID and couplings. One cab holds control. It owns doors, places, stairs, damage and saved condition. Until then an adapter in this folder offers the same methods for these trains only.
- `vehicle-catalogue` and `places-beyond-the-map`, not built and without a spec. This spec is complete without them. The catalogue must keep the seven keys.
- `kitchener-rail-lines` and `railway-track-kit`, not built. They own rails and height. Until then the test scene uses the line above with the rail at a chosen 335.27 − 330 + 0.15 = 5.42 m.
- `kitchener-line-train-operations`, not built. It will own order, signals, horns at crossings and delays. Until then this item uses its own motion rule and the two tracks above, sounds the horn only for something on the track, and never lets two trains share track.
- [Game clock](game-clock.md), built. Use `serviceInstant`, `registerSchedule` and `skip`, with this item's own owner name and a new ID per request.
- `interaction-arbitration`, built. `begin` returns `'pending'` for an action with a later contact, then call `handle.report('commit')` and `handle.report('finish')`.
- `economy`, `resident-model`, `inventory-and-ownership`, `perception`, `save-state`, `level-of-detail`, `performance-budget`, `night-light-rendering`, `material-library`, `sign-face-generator` and `physics-and-ragdoll` are built. People, bags and dropped things aboard use the coach's frame.
- `vehicle-lights` and `vehicle-audio`, not built. Until then lamps are lit materials with the built night lights, and `src/sound.ts`, which rolls only the trains of `Transit`, also takes this item's nearest train with the ION recording. No horn or bell sound exists, so show the subtitle "Train horn" and send the cue.
- `transit-onboard-and-stop-audio` and `public-address-announcements`, not built, speak the `announce` cues. Until then show subtitles.
- `mobility-devices` brings wheelchairs and `bicycle-riding` bicycles. Until then use test objects.

**Riding.** A passenger has a place in the frame of one coach, as on ION. In `src/main.ts` the player steps, then `transit.tick` runs, then features, so this item's own `update` is too late to carry the player. Give `Transit` a list `guests`, called at the end of `Transit.tick`, and move the trains there.

- `Transit.tick` empties the shared grid `world.vehicles` and sets `world.riding` to false every step. A guest runs after that, adds the walls of the coaches near the player to the same grid, moves the player and the camera's yaw with the coach, and sets `riding` to true. Without `riding` the player controller rejects the height change as an unsupported origin.
- `Physics.carFloor(x, z)` returns one height, and `Transit` sets it once when it is built. Wrap it: aboard, return the highest floor not more than 0.20 m above `Physics.walkY`. `boardingFloor` in `src/terminal-plan.ts` does this for the two-deck bus.
- `riding` already stops jumping and keeps the camera low.
- `Physics.wet` must be false aboard, or the player cannot walk through a coach on the Grand River bridge.
- `controls.reconcile` in `src/main.ts` knows only ION, the buses and the fleet. Add a branch for a train passenger. Aboard, footsteps and `src/ion.ts` ask this item first.
- At 31.29 m/s the coach moves 0.52 m a frame. Player and walls move together, so none passes them.

**Seeing and hearing.** `perception` treats every wall in `world.vehicles` as a solid panel. It knows glass only for cars and ION, in `src/things/perception/cabins.ts`, has no floor between two decks, and lights a coach like the street outside. Add a branch there for coach shells, windows, the upper floor and washroom walls, skip this item's walls in `scene.ts` as ION's are, and give the inside of a lit coach a light value of 1, chosen.

### Items that depend on this one

- **`kitchener-go-via-station`** gets the stop points, door positions, train length, platform height of 0.16 and edge at 1.70, raised platform range, `nextTrips` and all cues.
- **`kitchener-line-train-operations`** gets `registerMotion`, `occupied`, braking and power.
- **`go-train-layover-shirley-avenue`** gets which train sleeps where. On a regular weekday night five trains need the yard: two of twelve and three of ten coaches. The four mapped tracks are 514, 519, 519 and 614 m long. Two twelves and a ten take the first three and two tens the last. Until it exists, stored trains have no body.
- **`regional-commuters-and-go-riders`** gets `registerRiders`, places and the counts to replace.
- **`transit-map-overlay`** and **`phone-transit-app`** get `trips`, `position` and delays.
- **`ambience-rail-yard-and-mainline`** gets the cues and positions.
- `go-and-intercity-coaches` gets `nextTrips` for connections.

### Saving

Save version 1: for each train its trip, call, state, delay and rest place; washroom and door faults; rider counts and named riders; places taken; bicycles in racks; VIA tickets; reservations; and the last 64 event IDs. Vehicle condition, people and items belong to their owners. A save made aboard stores the coach, deck and local position, and loads at the same point of the trip. If a new feed lacks the trip, move it to the next one in the same direction. `save-state` keeps an unreadable record untouched, so then run from the timetable and say that trains are not being saved. Older saves need no change.

## Coverage

- **GO:** 2,122 calls at Kitchener on 124 dates, 12 trains, 12 locomotives and 128 coaches.
- **VIA:** 248 calls on the same dates, of which 2 × (28 + 23) = 102 after 3 March 2027 are `estimated`, 2 trains, 2 locomotives and 10 cars.
- **Track inside the map:** 29,729 − 16,624 = 13,105 m.

No part of this line lies inside today's playable circle, 1,300 m in radius, so everything is shown in a test scene until world streaming accepts the Kitchener pages.

`tools/things/intercity-trains/audit.mjs` lists every trip with its feed row and train, and every chosen value. It fails on a trip without a train, a train in two places, two trains at the platform or two head on.

## Art direction

**Silhouette.** A GO coach is a tall box whose roof slopes down over both ends, so a row looks like a chain of lozenges. VIA's train is lower, smooth and level.

**GO colours.** Now dark green `#4f9a3c` on top, a white band and light green `#86c232` below, with a charcoal skirt and white roof. The old green is `#00853e` with cream. All chosen from photographs. Write `GO` and numbers in the game's own lettering, not a traced logo.

**VIA colours.** Bright yellow `#f2b705` over a black window band, a thin yellow line and pale grey `#c9cbcc` below. The locomotive is dark grey with yellow. Write `VIA` plainly without the red leaf.

**Inside GO.** Blue patterned seats in older coaches and green in newer. Tan floor, warm light tubes, steel poles, yellow stair nosings, a route map and alarm strips. Draw our own pattern.

**Inside VIA.** Grey leather seats, yellow stitching, dark carpet, glass-fronted racks and cool light.

**Materials and wear.** Paint is satin, with brown brake dust on the lower metre. Steps are worn bright. Glass shows riders by day and glows at night. Trucks, brake discs, cables and fold-out steps need real shape. Compare with an approved vehicle once `vehicle-catalogue` has one.

**Models.** Build with Blender scripts: `go-shell`, `go-interior`, `go-accessible-lower`, `go-bicycle-lower`, `go-cab-end`, `go-loco`, `go-seat`, `via-shell`, `via-interior`, `via-cab-end`, `via-loco`, `via-seat-business` and `via-seat-economy`. Each has `recipe.json` and `build.py` in its own folder. Run `check`, `review` and `build KEY --publish` of `tools/things/asset-pipeline/asset.mjs`.

### Budgets

All limits are chosen. None has been measured.

| Triangles | Full | Middle | Far |
|---|---:|---:|---:|
| GO shell | 30,000 | 8,000 | 2,000 |
| GO interior | 30,000 | 8,000 | 1,500 |
| 151 GO seats | 151 × 260 = 39,260 | 151 × 60 = 9,060 | 151 × 12 = 1,812 |
| GO coach, together | 99,260 | 25,060 | 5,312 |
| Locomotive, either company | 32,000 | 8,000 | 2,000 |
| VIA train of five cars, 281 seats and a locomotive | 385,060 | 94,860 | 20,000 |

**Worst view.** The player stands beside a twelve-coach train while a VIA train passes on the second track. With three coaches at full detail and nine at middle, 3 × 99,260 + 9 × 25,060 = 523,320. The locomotive adds 32,000 and VIA 94,860: 650,180 triangles.

**Draw calls.** Draw all copies of one part and level together: at most 60 colour draws for a GO train, 16 for its locomotive and 40 for VIA, 116 in all, and the same for shadows. Riders are extra.

**Textures.** Three shared 2,048-pixel sets of three maps for GO outside, GO inside and VIA, and one 1,024-pixel set for signs and wear. In BC7 with mipmaps that is 3 × 16.777296 + 4.194384 = 54.526272 MB. A second train adds nothing. Keep the maps outside the GLB files.

**Reduced detail.** Use a lower level only where its picture matches full detail within 1 of 255 per channel. Otherwise keep full detail and report the budget as exceeded. Lamps, open doors, crew, riders and numbers stay at every level.

## Milestones

```json
[
  {"title":"Walk through one GO double-deck coach","goal":"In a new test scene, build the standard coach with doors, steps, stairs, three levels, seats and coach-end doors that a player can walk through, sit in and see out of."},
  {"title":"Put a whole GO train together and move it","goal":"Add both locomotives, the cab car, accessible coach and bicycle coach, couple trains of ten and twelve, and drive them by the motion rule while the player walks inside."},
  {"title":"Stop at the platform with doors, crew and ramp","goal":"Bring a train to the measured stopping point and run buttons, doors, beeps, ambassador, ramp, signal and departure, with safe closing on people."},
  {"title":"Run the real GO timetable","goal":"Bundle the dated feed, give the twelve trains their trips, and play any day with turnbacks, yard moves, both tracks, delays and saving."},
  {"title":"Fill the GO trains with people","goal":"Let stable riders board, choose decks and seats, keep the Quiet Zone, bring bicycles and get off, and let the player talk to the ambassador."},
  {"title":"Washrooms and emergency controls","goal":"Make every GO washroom, alarm strip and door handle work for everyone, with queues, a crew response and no way to be trapped."},
  {"title":"Add VIA trains 84 and 87","goal":"Build the five-car train and locomotive with trap doors, steps, lift, two classes, attendants, tickets, washrooms and screens, and run its daily stops."},
  {"title":"Ride to the edge of the map and come back","goal":"Follow the line to both city limits and hand the player on, or return them on a real inbound train with everything they carried."},
  {"title":"Handle people, cars and faults on the line","goal":"Give the trains horn, emergency braking and real contacts, and recover from held trains, missing crew, broken doors and failed files."},
  {"title":"Cover every train and prove the cost","goal":"Audit all trips and trains, connect the hooks, and finish reduced detail, saving and performance for the worst view."}
]
```

## Acceptance checks

### Common setup

No check has been run, because nothing here exists. Numbers come from feeds, map data, aerials and Node scripts, not from a game.

Milestone 1 delivers `node tools/things/intercity-trains/check.mjs --check N --out DIR`. The capture harness cannot reach Kitchener, and its cases are plain data that call no page function. So the script builds with `withViewBuild` from `tools/build.mjs`, serves with `tools/server.mjs` and opens `?qa` in headless Chrome with Metal on Ralph, the Mac mini, at 960 × 540, scale 1, with fresh storage. Like the harness's `run.mjs` it adds `prime(case)` before loading, answers `**/conditions` with the case time, waits for `walk.things.ready` and calls `settle(case)`. The case passes `validate` and has seed 84, sky Clear, any pose inside the playable circle and `when` `2027-01-19T10:00:00-05:00`, a Tuesday. A check with another `when` opens a new page.

Milestone 1 adds `walk.railLab`. Later milestones extend it.

- `open()` builds a separate scene as the [Waterloo Spur](waterloo-spur-line.md) test scene does: its own `Ground`, `Plan`, `Physics`, `PhysicsService`, `Walker`, `PlayerController` and `Chase`, joined as in `src/things/player-controller/controller.test.mjs`. Keep today's ION ways in its data, since `Physics` fails without them. Call `ground.grade([])` after `Plan`, empty `Physics.outdoor`, and make `Physics.height` return `carFloor` first and the scene's ground otherwise. It has its own avatar, rigs and `Falls`, hides the live scene, draws through `bridge.camera` and keeps the sun's target on its own player. `close()` undoes this. Load models only after `settle`, with this item's own `LoadingManager`, then `await __take.drain()`.
- The scene holds flat ground at 5.27 m, both tracks with their rails at 5.42 m, the platform 0.16 m above the rail and the raised part at 0.42 m.
- **Lab position = real position − (4,096, 1,536)**, which is 16 and 6 pages of 256 m. The nose of a stopped GO train is then at (107.0, −68.9), inside the 1,300 m circle where physics works. When the player's coach gets 512 m from the lab's middle, the lab moves everything by whole pages, unseen.
- `step(seconds, input)` replaces `walk.update`. After `walk.clockQA.live()` and `walk.clockQA.unpin()`, each 1/60 s it steps the service that `live()` returned, then the lab player, the trains' guest call and the lab's physics, in the order of `src/main.ts`.
- `train(kind, D, speed)`, `trip(id)`, `go(x, z, yaw, pitch)`, `board(coach, place)`, `person(…)`, `force(name, value)`, `talk(id)`, `read()`, `level(n)` and `view(name)`. `trip` places the train where the clock says. `force` sets rider counts, faults, delays and the `loud` cue. `talk` calls this item's own answer code, because `crowd.selected` belongs to the live city. Rider counts are 0 unless a check says otherwise.

Yaw 0 looks north and a positive pitch looks down. Player views use the chase camera. Wide views use a fixed camera with a 56° vertical field. Nobody has looked through them yet.

| View | Feet or camera (east, south), height | Yaw | Pitch |
|---|---|---:|---:|
| PLATFORM, east door of coach 6 | feet (−37.34, 2.22) | −0.2819 | 0.05 |
| WIDE | camera (162.04, −44.49), 21.42 | 1.7061 | 0.0860 |
| RAMP, west door of coach 5 | feet (−21.26, −5.09) | 0.4267 | 0.05 |
| RAMP-WIDE | camera (−0.05, 3.94), 11.42 | 1.0763 | 0.1731 |
| VIA, door of car 4 | feet (−91.27, 28.39) | 0.9761 | 0.05 |
| VIA-WIDE | camera (68.94, −7.65), 17.42 | 1.6758 | 0.0773 |
| LINE | feet (258.44, −122.38) | 1.8584 | 0.05 |
| LINE-WIDE | camera (360.23, −140.10), 19.42 | 1.7192 | 0.0822 |
| UPPER | `board(6, 'upper aisle west')` | along the coach, east | 0.05 |

Allow 0.05 s and 0.02 m unless a check says otherwise.

### Checks

Dates are 19 January 2027 unless given.

1. **Milestone 1, player view.** `open()`, `train('go10', 23740, 0)` with standard coaches only and its buttons forced lit, PLATFORM. Press E at a door, enter, climb to the half level and the upper deck, walk its length and go down and out by the other door, in steps of 1/30 s and of 1/60 s. The doorway is 1.30 ± 0.02 m wide. The player crosses the 0.20 m gap on the step without falling. The floors are 0.46, 1.30 and 2.50 m above the rail. The player climbs 5 × 0.168 = 0.84 m and 7 × 0.1714 = 1.20 m with no rise above 0.18 m, never touches a ceiling and never loses control.
2. **Milestone 1, wide view.** From WIDE and from UPPER, coaches repeat every 25.8 ± 0.02 m. Each side shows 10 upper, 4 lower and 2 + 2 end windows and two doors, 11.14 m apart. A coach is 4.851 m high and 3.000 m wide. `read()` gives 64 + 40 + 24 + 23 = 151 seats, each reachable on foot. At UPPER the platform and sky show through the glass.
3. **Milestone 1, edge case.** Sit with E and press S: the player stands within 0.5 s. Close a door on the player. At 0.05 m of overlap the leaf stops and is open again 0.5 s later. A test suitcase goes up the stairs with the player and a wheeled bicycle does not.
4. **Milestone 2, player view.** At LINE, `train('go10', 23400, 13.41)`. The locomotive comes first with white lamps, then ten coaches, wheelchair marks on the fifth and racks in the second, the cab car last with two red lamps. It passes D 23,740 in 279.5 ÷ 13.41 = 20.8 ± 0.1 s.
5. **Milestone 2, wide view.** From WIDE, with a stopped train of each length, the tail is at (−147.43, 46.79) for ten coaches and (−194.40, 68.14) for twelve, within 0.3 m. `read()` gives 1,434 and 1,736 seats and exactly one cab in control. No two coaches overlap on a curve, and every truck stays within 5 mm of the track.
6. **Milestone 2, edge case.** Start a ten-coach train from its stop with the player at UPPER, walking west at 1.93 m/s. The nose has moved 100 m at 25.8 ± 0.1 s. The player keeps their speed in the coach, crosses to coach 7 without a jump, walks down and up at each end, and stays aboard until D 24,600, over the crossover too. `read()` shows `riding` true after every step and no controller fault. Jump does nothing. Repeat with `train('go10', 25000, 31.29)`. No wall lets the player through.
7. **Milestone 3, player view.** `when` 06:20, `trip('3758')`, PLATFORM. The train comes in at 06:26, 12 min before 06:38, and stops with its nose within 0.3 m of (107.0, −68.9). Buttons light 1.5 s later. E opens the door in 2.0 s and it shuts 20 s after the player steps back. At 06:37:40 three beeps sound and the buttons go dark. The doors close from 06:37:41.5 to 06:37:44. The train moves at 06:38:00.
8. **Milestone 3, wide view.** The same trip from RAMP-WIDE. The ambassador opens the west door of coach 5 first, stands outside at 5.0 s, looks both ways at 06:37:52, shuts the door in 2.5 s and signals at 06:37:56. The door's middle is 146.5 − 143.2 = 3.3 m from the middle of the raised platform, inside its 5.25 m. That door shows the sill and no step.
9. **Milestone 3, edge cases.** The same trip at RAMP, with a wheelchair user at the door at 06:30. The plate lies after 8 s, climbs 0.04 m and lifts in 6 s. While it is down at 06:38 the train waits. In a second run the player runs to coach 5 from 9 m away at 06:37:52 and the door is held. From 11 m it shuts. In a third run a body blocks a door of coach 6: three tries 3.0 s apart, then the ambassador comes.
10. **Milestone 4, player and wide views.** `when` 11:20 at PLATFORM, then WIDE. Train 3811 stops at 11:26 with its cab car leading. The crew walks 279.5 m in 279.5 ÷ 1.4 = 200 ± 3 s, the white and red lamps swap ends, and the same train leaves as 3818 at 11:48.
11. **Milestone 4, the day.** As a Node test, resolve 19 January. Expect 11 departures and 11 arrivals at the listed times, twelve coaches on six trips, one train per trip, no train in two places and no two at the platform. The 24:26 arrival is the next day's 05:15. Saturday 16 January gives 3 and 3, 1 January 7 calls and 31 December 19. Over all 124 dates there are 2,122 calls, none lacks a train, and no two trains meet head on, VIA included.
12. **Milestone 4, edge cases.** At 14:10 force a delay of 31 min on the 14:26 arrival. The 14:48 gets another ten-coach train, in at 14:36, and every query shows the delay. On a normal day save at 14:47:50, call `walk.things.flush()`, await `stop()` and `restart()`, reopen the lab, and the 14:48 leaves once. Skip to 20:00 and each passed trip has one departure. As Node tests, Friday 4 June 2027 gives 22 calls marked `estimated`, no trip repeats on 14 March 2027, and on 1 January the 05:26 finds a free platform and leaves as the 07:50.
13. **Milestone 5, player view.** `when` 07:25, `force('riders', 160)`, UPPER, trip 3760. The train enters at 07:26. Exactly 160 people board. Nobody shares a seat, passes through a person or stands beside a free seat, and at least 100 try the upper deck first. `talk` with the ambassador answers "Union Station", the next stop and "no bicycles". As a Node test, `crowd.guests` puts the ambassador in `crowd.selected` ahead of 60 riders, within its limit.
14. **Milestone 5, wide view.** `when` 17:59, `force('riders', 160)`, trip 3775, WIDE. 160 people get up 60 s before the stop, leave through at least 12 doorways and walk off the platform. With at most 14 people a door, the last is out within 1.5 + 2.0 + 14 = 17.5 s, plus 5 s for walking. The day plans 1,360 each way.
15. **Milestone 5, edge cases.** Put 17 test bicycles at the bicycle coach of the 11:48. Sixteen park and one is offered another coach. Bring one to the 07:38: the ambassador asks the player to leave, the train goes on time and one event is sent. At UPPER at 07:30 hold `force('loud', true)`. Heads turn at 5 s and the ambassador comes after 20 s. On Saturday nobody reacts.
16. **Milestone 6, player view.** On a moving ten-coach train, use the washroom of coach 6. The handle is touched at 0.30 s, the door open at 1.30 s, the sign red 0.25 s after the lock is touched. Flush, run the tap, then only push W against the locked door: it opens after 0.5 s plus its 1.0 s slide. Then two residents wait and use it in turn, 90 to 240 s each.
17. **Milestone 6, wide view and edge case.** From LINE-WIDE, a `person` pulls the red handle of coach 6 at 13.41 m/s. The train stops in 99.9 ± 1 m and 14.9 ± 0.1 s, stands at least 60 s and goes on after the ambassador has been there. The yellow strip does not brake. Stay locked in the washroom: the crew knocks at 10 min and opens at 12. Live perception knows only the live city, so test the new `cabins.ts` branch in Node: a line from the aisle to the player inside meets a panel, one through an upper window tinted glass, and one between the decks a floor.
18. **Milestone 7, player view.** `when` 12:15, `force('riders', 'table')`, VIA. Train 84 stops at 12:18:00 with its nose at (16.0, −27.5). Only the doors of cars 2 and 4 open, ready at 12:18:08. Twelve people get off and 35 on. E buys a ticket for $24, once. The player climbs 1.136 m, walks from Business to the cab car and sees the next stops on a screen. Closing starts at 12:19:35 and the train leaves at 12:20:00.
19. **Milestone 7, wide view and edge case.** From VIA-WIDE the train is 151.3 ± 0.05 m long, all of it beside the platform. `read()` gives 44 + 43 + 68 + 68 + 58 = 281 seats. With `when` 19:05, GO 3777 arrives at 19:06, leaves empty at 19:11, has its tail past the platform by 19:11:46 and is off the first track at 19:13:05 ± 2 s. Train 87 stops at 19:16:00. On Saturday 16 January the 19:09 and 87 also keep their times. Then hold a person on the lift at T − 25: the train waits, and leaves when the lift is stowed.
20. **Milestone 8, player view.** `trip('3824')` at 14:48 with the player at UPPER in coach 5 and a suitcase. The train slows to 6.71 m/s by D 24,165, keeps to it until its tail is past D 24,467 and reaches 31.29 m/s. The nose reaches D 29,729 at 344.0 ± 1 s and the fade begins at 348.4 ± 1 s, 14:53:48. Play returns at 17:25:00 on train 3823, coach 5, upper deck, with the suitcase and the same money, 502.6 ± 3 m before the stop at 17:26:00.
21. **Milestone 8, wide view.** From LINE-WIDE record the departure and the return. As Node tests, train 87 reaches D 16,624 at 534.3 ± 1 s, and the fallback gives the returns listed above: 17:26, 07:09, 19:16 and 12:18. From the Friday 18:37 it gives Saturday's 19:09, which leaves Stratford at 18:07.
22. **Milestone 8, edge cases.** Let a test clock participant interrupt the skip, then skip with an old `revision`, which returns `stale`, then make the return train fail to load. Each time the player stands beside the raised platform with every item after at most 3.0 s of black. On VIA the way back is paid once. Save aboard at D 26,000, restart and reopen the lab: the player stands in the same coach and the ride goes on. On the river bridge at D 29,700 the player walks to the next coach without being held.
23. **Milestone 9, player and wide views.** From LINE, then LINE-WIDE, put a 1,500 kg test car at D 24,000 and send a ten-coach train from D 23,700 at 13.41 m/s. The horn cue comes at once at 300 m, braking starts at 250 m and the train stops 250 − 99.9 = 150.1 ± 1 m short. Then put the car 60 m ahead. Speed at contact is √(13.41² − 2 × 0.90 × 60) = 8.48 ± 0.1 m/s. The car is thrown forward, the train loses 8.48 × 1,500 ÷ 629,460 = 0.02 m/s, stops and is `held` for 45 min.
24. **Milestone 9, edge cases.** Repeat with the player on the track, then stepping out by the red handle at 13.41 m/s. Each time the player goes down once, with the train's speed. Then take the ambassador away: no departure, and a relief after 20 min. Break a door of coach 3: its button stays dark and riders use others. After `settle`, let `page.route` abort the seat model, then call `open()`: the game and other features keep running, three retries come 5 s of `step` time apart and the trip runs or is shown as cancelled.
25. **Milestone 10, audit.** Run `audit.mjs`. Expect the counts under Coverage and 0 trips without a train. Register a stub on each provider hook and remove it: no trip under way changes its owner. Unknown names are refused by name.
26. **Milestones 1, 2, 3, 5, 7 and 10, reduced detail.** At each view delivered so far, with the scene frozen, by day, at 22:00 and in Snow, compare full detail with the chosen level of each part and with the lowest its test accepts. No colour channel of the 518,400 pixels differs by more than 1 of 255.
27. **Milestones 1, 2, 4, 6, 8 and 10, performance.** Open the page without `prime`, which replaces `performance.now`. At PLATFORM use everything delivered so far, up to the worst view, and expect at most 650,180 triangles, 116 colour and 116 shadow draws and 54.526272 MB of textures from this item. After 5 warm-up frames time 20 frames around `walk.render()` with the trains on and off, three times. Chosen limits: 1.5 ms more on the middle frame, 3.0 ms on the 95th percentile and 0.5 ms of update. Milestone 1 records the first baseline. Load all 14 trains and expect no extra texture set.
28. **Milestones 2, 5 and 8, old behaviour.** The tests `transit`, `stations`, `ion-crossing`, `ion-shift`, `route13`, `terminal` and `world-streaming` in `tests` still pass. After `close()` the player is where they were.

## Out of scope

- Station building, platform, signs and ticket machine: `kitchener-go-via-station`.
- Rails, bridges, crossings and signals: `kitchener-rail-lines`, `railway-track-kit`, `rail-level-crossings`, `rail-crossing-signals-and-gates` and `rail-switches-and-signals`.
- Order on the line, horns at crossings and causes of delay: `kitchener-line-train-operations`. The storage yard: `go-train-layover-shirley-avenue`. Freight trains: `freight-trains-waterloo-spur` and `cn-kitchener-yard`.
- Fares and fines: `transit-fares-and-inspection`. Who travels: `regional-commuters-and-go-riders`. Places outside the map: `places-beyond-the-map`.
- Train sounds and voices: `vehicle-audio`, `transit-onboard-and-stop-audio` and `ambience-rail-yard-and-mainline`.
- Rider poses: `commuter-and-passenger-poses` and `transit-rider-body`. Dents and broken glass: `vehicle-damage-and-deformation`.
- The player never drives a passenger train.
