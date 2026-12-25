# Islamic Centre of Waterloo

## Summary

The Islamic Centre of Waterloo stands at 510 Erbsville Road as it is today: a white farmhouse and a dark former garage, joined by a patio, behind a tall row of spruces. The former garage is the main prayer hall, and the house holds a second prayer room, two classrooms, a washroom, a kitchen and an office. A paved lot with 38 stalls runs across the front, and on Eid it overflows to the Food Basics plaza down the road. Doors, lights, cars and visitors follow the centre's daily and Friday prayers, Thursday classes, Ramadan nights and both Eids. There is no dome or minaret, because none has been built.

## References

All pages were read on 24 December 2026. Nobody has visited the site for this spec.

### Place and buildings

- [City of Waterloo aerial archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer). Layer 44 is spring 2026 at 10 cm, 43 is summer 2025, 42 is spring 2025, 41 is 2024 and 8 is August 2023 at 7 cm. All show the same buildings and lot. Take the open tent from layer 43 and everything else from layer 44.
- [City building footprints](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3). Object 11724 is the house, 134.7 m². Object 2703 is the hall, 119.7 m², and it misses part of the hall's front.
- [City building permits](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0), 2014 to 2018. They record a 20.5 by 32 foot addition behind the garage (2014), fire repairs to both floors of the house (2015), and the change to places of worship with a 119 square foot addition (2018).
- [Ontario tribunal decision, 14 May 2018](https://www.omb.gov.on.ca/e-decisions/pl170956-May-14-2018.pdf). It describes the house, the double garage and the screening conifers, with a combined floor area of 307.79 m².
- [Ontario tribunal decision, 15 June 2020](https://www.omb.gov.on.ca/e-decisions/pl170956-Jun-15-2020.pdf). It allows a larger building later. The 2026 aerial shows none, so do not build it.
- [CBC photo of both buildings, June 2017](https://i.cbc.ca/ais/1.4179876,1498583303000/full/max/0/default.jpg), credited to the City. Take the house front, porch, chimney and skylights.
- [Hall front, posted July 2024](https://centres.macnet.ca/icwaterloo/wp-content/uploads/sites/27/2024/07/home-mac-icw.png). Take the garage doors, banner, entry door, siding and side slab.
- [Prayer hall, posted July 2020](https://centres.macnet.ca/icwaterloo/wp-content/uploads/sites/27/2020/07/ICW-Inside.jpg). Take everything inside the hall from it. It is the only interior photo found.
- [OpenStreetMap hall way 421342729](https://www.openstreetmap.org/way/421342729) (19 March 2024), [house way 648584514](https://www.openstreetmap.org/way/648584514) (24 November 2018) and [lot way 1523783087](https://www.openstreetmap.org/way/1523783087) (27 May 2026, 1,112 m²).

The photos on the centre's Zabihah listing show a different mosque with a minaret and blue carpet. Do not use them.

### Daily life

- [Centre website](https://centres.macnet.ca/icwaterloo/). For 24 December 2026 it lists the call to prayer and the start of prayer as Fajr 6:27 and 6:45, Zuhr 12:22 and 12:45, Asr 2:33 and 3:15, Maghrib 4:50 and 4:54, and Isha 6:17 and 7:30. Friday prayers are at 12:00, 1:00 and 2:00. It says hundreds of people come each week.
- The same site lists Thursday Quran classes from 6:00 to 7:30 PM, talks from 7:30 to 9:30 PM, and a food bank pick-up on three Saturdays from 1:00 to 2:00 PM (16 January, 6 February and 20 March 2027).
- [Ramadan 2026 calendar](https://centres.macnet.ca/icwaterloo/wp-content/uploads/sites/27/2026/02/ICW-Ramadan-2026-Schedule-1-1086x1536.jpg), February 2026. It gives every prayer time for 18 February to 19 March 2026.
- [Eid al-Fitr poster](https://centres.macnet.ca/icwaterloo/wp-content/uploads/sites/27/2026/03/ICW-Eid-2026.jpg), 20 March 2026: prayers at 8:00 and 9:30 AM, with extra parking at Food Basics Plaza.
- [Eid al-Adha poster](https://centres.macnet.ca/icwaterloo/wp-content/uploads/sites/27/2026/05/ICW-Eid-May-2026.jpg), 27 May 2026: prayers at 7:45, 8:45 and 9:45 AM. It says to bring a mat and not to park on Erbsville Road.

## Player experience

From Erbsville Road the player first sees dark spruces and one paved driveway. The driveway drops about 2.5 m through the trees and opens onto the lot. The white house stands to the left with its porch and tall chimney, and the low dark hall straight ahead, with two beige garage doors, a banner and a plain white entry door.

Shortly before a prayer the lights come on and the doors unlock. Cars turn in one after another and people walk to the doors. In the hall the player passes coat hooks and shoe racks, then steps onto deep red carpet woven with rows of arches, and footsteps go soft. People sit in rows until the prayer starts, stand together, and later leave.

On an ordinary weekday noon seven cars come. On Friday the lot nearly fills three times. On Eid it is full a quarter of an hour before the first prayer, and later visitors come down the driveway on foot carrying mats. The tent and patio take the people who do not fit indoors.

A good version looks modest and real. A bad version adds a dome, a minaret or a marble hall, lets a car or person pop into view, shows the same lot at every hour, hides empty boxes behind curtains, or makes people at prayer behave like street crowds.

This item adds no new button. Shoes come off without a press or a stop, because a pause at the carpet edge would make every visit slower.

## Behaviour and numbers

### Position

`u` runs along the hall front to the right for a person facing it from the lot. `v` runs away from the road. The origin is the hall's front left wall corner.

- east = −3823.551 + 0.87207u + 0.48938v
- south = 167.627 + 0.48938u − 0.87207v
- Height 0 is the ground at the hall front, 364.25 m in the city's 2009 half-metre contours. `v` points 29.3° clockwise from north.

All lengths are in metres. Positions read from the aerials are good to about 0.3 m. Values called inferred carry `source: inferred` in `plan()`.

| Ground point | Height, from the contours |
| --- | --- |
| Lot at u −48, 0, 8 and 46, straight lines between | 0.25, 0, −0.25, −2.25 |
| Road mouth (13, −36) | 2.25 |
| House ground | 0.25 |
| Middle and east lawn | −4.25, −4.75 |
| North end of the lawn | −9.75 |

The driveway drops 2.5 m over about 22 m, a slope of 11%.

### Hall

- The walls run from u 0 to 9.75 and v 0 to 13.85, an area of 135.0 m². The width is the 32 feet on the 2014 permit. The depth is the permit's 6.25 m addition plus an inferred original 7.6 m.
- The roof is an uneven gable with its ridge parallel to the front at v 4.0 and height 5.7. The front eave is at 2.55 and the rear eave at 3.0, with 0.3 overhangs on all four sides. The front slope is atan(3.15 / 4.3) = 36° and the rear slope is atan(2.7 / 10.15) = 15°. These heights are photo estimates.
- Two skylights sit in the front slope at u 2.6 and 6.4, and one in the rear slope at u 4.9. Each is 0.6 × 1.0 (chosen from the aerial).
- The front has two garage doors, 2.45 wide and 2.10 high, centred at u 1.75 and 4.75. The solid entry door is centred at u 8.2. Every outside door is the door family's `service` stock, exactly 1.00 × 2.144, because only its public stocks obey a lock schedule and it rejects other sizes.
- The garage doors never open. An insulated wall closes them off inside, so they are only a front (inferred).
- The east wall has a window 1.0 × 0.9 centred at v 3.0, and a glazed door centred at v 8.5 that leads to the tent (inferred from the wide curtain in the 2020 photo).
- A low link room lies on the west side from u −2.6 to −0.5 and v 4.0 to 9.5. It is the coat room, with a door in its front at u −1.55. Its area is 11.55 m², against 11.06 m² on the permit. A closed 0.5 cavity joins it to the hall, with one 0.9 wide opening at v 6.0.
- The hall floor is 0.10 above the front ground, with a 1:12 ramped slab 1.2 long at the entry door.

### Prayer hall

- The room runs from u 0.17 to 9.58 and v 0.17 to 13.68, or 9.41 × 13.51. The joists are at 2.45 and the beam's underside is at 2.20 (chosen from the photo).
- One beam crosses the room at v 7.45, near the old garage's rear wall line. Its two posts are 0.20 square, at u 0.65 and 4.35. A third post stands near the east wall at (9.3, 10.5).
- The carpet covers v 3.16 to 13.68. One woven prayer place is 0.60 wide and 1.15 deep. A grid fitted to the 2020 photo gave 15 to 16 places across the end wall and about 5.4 rows from there to the posts. Here 15 × 0.60 = 9.0 fits in 9.41, and 5.4 × 1.15 = 6.2 matches 13.68 − 7.45 = 6.23.
- The rows are parallel to the end wall, as in the photo, and face along `v`. The true direction to Mecca is 24.4° to the right of `v`, but follow the photo. It does not say which wall it shows, so this direction is inferred from the room width.
- Row r from 1 to 9 has its centre at v = 13.51 − 1.15(r − 0.5). Column c from 1 to 15 has its centre at u = 0.375 + 0.60(c − 0.5).
- Row 1 is kept for the person leading, at column 8 on a small green mat. The posts remove row 6 columns 1 and 7. The room therefore holds 8 × 15 − 2 = 118 people plus the leader.
- The end wall has burgundy curtains from u 1.1 to 2.1, 3.4 to 5.3 and 6.6 to 7.9, a dark television from 2.1 to 3.1 at height 1.5 to 2.1, a black bookshelf from 5.8 to 6.4 and a low black bench from 7.7 to 9.5.
- The strip from v 0.17 to 3.16 has a hard floor, coat hooks, racks for 60 pairs of shoes (chosen to fit one Friday prayer) and a mat inside the door.

### House

The city outline in (u, v) is (−18.48, 13.63), (−8.11, 13.94), (−7.97, 9.20), (−10.12, 9.14), (−9.86, 0.92), (−17.69, 0.77), (−17.82, 3.45), (−21.22, 3.38), (−21.34, 9.73), (−18.39, 9.78). It includes the porch.

- The porch covers v 0.8 to 2.6 under a lean-to roof. The front wall is at v 2.6. Four risers of 0.1125 lead up to it.
- The front block has its ridge parallel to the road at v 5.9 and height 6.85, with eaves at 4.15. The rear block has a ridge along `v` at u −15 and height 6.45. The west lean-to rises from 2.6 to 3.4. All these heights are photo estimates.
- A chimney 0.9 × 0.6 stands on the front block's east end and reaches 8.2. Two skylights sit in the front slope.
- The ground floor is at 0.70 and the upper floor at 3.50.
- Gross floors are 7.7 × 6.6 + 10.3 × 4.7 + 3.4 × 6.3 = 120.6 m² below and 7.7 × 6.6 = 50.8 m² above. That is 9.7 m² more than the tribunal's figure allows, 307.79 − 135.0 − 11.06 = 161.7 m², probably because of the low strips under the sloping ceiling.

No floor plan is public. This layout is chosen to fit the outline and the listed uses, and every room is labelled inferred.

| Room | u from, to | v from, to | Use |
| --- | --- | --- | --- |
| `family-prayer` | −17.60, −10.25 | 2.75, 7.55 | 3 rows of 11 = 33 places, shoes at v 2.75 to 4.10 |
| `back-hall` | −17.60, −10.25 | 7.70, 10.00 | passage 1.25 wide, stair, patio door |
| `classroom-a` | −14.20, −8.25 | 10.10, 13.75 | 4 tables, 12 pupils and a teacher |
| `washroom` | −18.30, −14.35 | 10.10, 13.70 | 2 stalls, 2 basins, 4 seated foot-washing taps |
| `kitchen` | −21.20, −17.95 | 3.55, 9.60 | staff only, food bank shelves |
| `classroom-b`, upper | −17.60, −13.90 | 2.90, 7.50 | 10 pupils on floor cushions |
| `office`, upper | −13.75, −10.25 | 2.90, 7.50 | staff only |

- The front door is centred at (−13.8, 2.6). The patio door is centred at (−10.1, 8.4). A 1.2 wide ramp along the east wall leads to it. The ramp climbs 0.60 from v 0.6 to 7.8, which is 7.2 long at 1:12.
- The stair has 14 risers of 0.20 and 13 goings of 0.25. It is 0.95 wide, climbs west from u −10.9 to −14.15 along v 9.0 to 9.95, and ends on a landing at v 7.7 to 9.95.
- Inside doors are the shell kit's fixed sizes: `large` leaves, 0.813 × 2.032, below and `compact` leaves, 0.762 × 1.981, upstairs. The upper doors stand in the wall at v 7.6 under the rear block's ridge, centred at u −14.5 for classroom B and −13.3 for the office. With a 0.2 roof thickness the lowest clear height there is about 2.04. The office and kitchen doors carry "STAFF ONLY".

### Grounds

The lot has 38 stalls, counted on layer 44. The last three of the south-east row lie in shade and are inferred from the spacing.

| Row | Stalls | Wheel-stop centres at u | Wheel-stop v |
| --- | --- | --- | --- |
| Front, W1 to W21 | 21 | −46.8, −44.1, −41.3, −38.4, −35.5, −32.8, −30.0, −27.2, −24.4, −21.6, −18.9, −16.2, −13.5, −9.1, −6.3, −3.4, −0.2, 4.5, 7.3, 10.1, 12.7 | −5.75 rising evenly to −2.7 |
| East, E1 to E9 | 9 | 15.6, 18.3, 21.1, 23.8, 26.7, 29.4, 32.2, 35.0, 37.9 | 3.8 rising to 5.5 |
| South-east, S1 to S8 | 8 | 25.2, 28.0, 30.8, 33.6, 36.4, 39.2, 42.0, 44.7 | −12.3 rising to −10.0 |

- Stalls are 2.8 wide with yellow lines 5.0 long. Cars in the first two rows face the buildings. Cars in the south-east row face the trees.
- W13 and W17 are accessible, with hatched strips from u −12.8 to −10.3 and 1.4 to 3.4.
- The aisle behind the front row is 6.0 wide (chosen, because tree crowns hide its edge). The lot ends at u −48.3 and 46.
- The driveway is 6.5 wide. Its centre line runs (13, −36), (11.5, −25), (9, −15), (8, −11).
- White fences 1.8 high (chosen) run (13.8, 4.8), (27.3, 5.7), (39.6, 7.8), (46.4, 0.8) and (−49.7, −2.8) to (−27.5, −1.4).
- Lamp posts 6 high (chosen) stand at (−34.6, −4.0) and (27.2, 5.8). A wooden utility pole stands at (−9.2, 0). Bollard lights stand at (−12.6, −2.4), (−0.5, −1.9) and (4.3, −1.8).
- The patio covers u −8.7 to −2.9 and v 2.2 to 13.0, level at 0.10, with three picnic tables. The slab beside the hall covers u 9.8 to 14 and v −1.85 to 5.8.
- The tent stands at u 10.3 to 17.2 and v 6.5 to 13.9 on a level deck at 0.10. It is 2.2 high at the sides and 2.9 at the ridge (chosen).
- Fourteen spruces, 11 high with crowns 5 wide (chosen from their shadows), stand at (−48, −18), (−41, −19), (−34, −19), (−27, −18.5), (−20, −18), (−15, −17), (−7.5, −17), (0, −17), (3, −22), (22, −16), (28, −15.5), (34, −15), (40, −14.5) and (46, −14).
- The lawn corners are (−21.4, 12.8), (−10.4, 58.5), (36.1, 45.1), (59.7, 1.0) and (44.4, 3.8). The woods beyond belong to the general tree cover.

### Prayer times

`prayers(date)` returns each prayer's call and start in local minutes. The published 30 days of Ramadan 2026 and the row for 24 December 2026 are stored as data and always win. Other dates use this rule at the hall's position (43.4685° N, 80.5892° W), with the sun from `sun-moon-ephemeris`.

| Prayer | Call | Start |
| --- | --- | --- |
| Fajr | sun 15° below the horizon before sunrise | 20 minutes later, rounded to the nearest 5 |
| Zuhr | solar noon | 12:45 PM in standard time, 1:45 PM in daylight time |
| Asr | shadow equals the noon shadow plus one object height, or two heights in Ramadan | first quarter hour at least 30 minutes later |
| Maghrib | sunset | 4 minutes later |
| Isha | sun 15° below the horizon after sunset | the later of 7:30 PM and the first quarter hour at least 10 minutes after the call. In Ramadan use 8:00 PM in place of 7:30 PM |

Round each call to the nearest minute before finding its start. A script version of the rule matched seven Ramadan 2026 rows within 2.2 minutes and 24 December 2026 within 1.4 minutes. The start rules are chosen because they reproduce the published starts of 24 December.

From 1 October 2026 to 31 December 2027 the Fajr calls run from 3:51 to 6:43 AM and the Isha calls from 6:12 to 10:57 PM. The latest Isha start is therefore 11:15 PM, and the sun always reaches 15° below the horizon here.

**Worked date, Tuesday 6 October 2026.** The calls are 6:07, 1:10, 4:21, 6:54 and 8:12 or 8:13. The starts are 6:25 AM, 1:45, 5:00, 6:58 and 8:30 PM.

- On Fridays the Zuhr start is replaced by three prayers, each with a talk: 12:00, 1:00 and 2:00 in standard time (published for December 2026), and 1:30, 2:30 and 3:30 in daylight time (published for 13 March 2026). In Ramadan during standard time they are 12:15, 1:15 and 2:15 (published).
- Ramadan and Eid dates come from the `islamic-umalqura` calendar built into the browser. It gives 18 February, 20 March and 27 May 2026, which are the centre's own dates. For 2027 it gives 8 February, 9 March and 16 May. A later date published by the centre goes in the data and wins.
- Eid al-Fitr prayers are at 8:00 and 9:30 AM. Eid al-Adha prayers are at 7:45, 8:45 and 9:45 AM. Later years reuse these published times (chosen). If sunrise is less than 20 minutes before the first one, move all of them 30 minutes later.
- On Ramadan nights, from the evening before the first day, an extra night prayer follows Isha for 60 minutes (length chosen).

### Doors and rooms

- The hall and the family prayer room are unlocked from 30 minutes before each start until 45 minutes after it (chosen to cover arrival and a short stay). On Ramadan nights Isha runs until 90 minutes after. Overlapping windows join.
- On a Friday in standard time, 11:30 AM to 2:45 PM is one window.
- On Eid the doors, patio and tent are open from 30 minutes before the first prayer until 60 minutes after the last.
- Classrooms are open on Thursdays from 5:45 to 9:45 PM, for the 6:00 to 7:30 class and the 7:30 to 9:30 talk. No class is held on Eid, or from 24 December to 2 January (chosen as a winter break).
- The house front door is open for the food bank from 1:00 to 2:00 PM on the three published Saturdays.
- Doors always open from inside. A locked door shows the next opening time from `prayers`, on the notice sheet beside it.
- The hall and family room lights are on while their windows are open. Classroom lights follow the classes. The two lamp posts and the bollards are `night-light-rendering` fixtures with `gate: 'automatic'`, so they follow dusk.
- Curtains stay closed over the windows. A lit window behind them glows softly.

### Shoes

When the player's body centre crosses from hard floor to carpet at v 3.16 in the hall, or v 4.10 in the family room, one pair of shoes appears in the nearest free rack place. Footsteps change to soft carpet steps at once. Crossing back removes the pair and restores the normal steps. Leaving by any outside door also returns the shoes, so the player is never barefoot outdoors. Walking speed never changes.

The racks line the front wall from u 0.3 to 7.0, so the way in from the entry door at u 8.2 stays clear (chosen). Visitors' shoes use the racks too, with one place always kept for the player. Extra pairs stand on the hard floor beside them.

### Attendance and cars

These numbers are chosen to agree with the centre's "hundreds" a week. The car count is ceil(people × share by car / people per car).

| Occasion | People | Share by car | People per car | Cars | Arrive before start | Leave after start |
| --- | --- | --- | --- | --- | --- | --- |
| Fajr | 12 | 0.9 | 1.3 | 9 | 15 to 2 min | 12 to 20 min |
| Zuhr or Asr | 10 | 0.9 | 1.3 | 7 | 15 to 2 min | 12 to 20 min |
| Maghrib | 18 | 0.9 | 1.3 | 13 | 15 to 2 min | 12 to 20 min |
| Isha | 20 | 0.9 | 1.3 | 14 | 15 to 2 min | 12 to 20 min |
| Each Friday prayer | 60 | 0.9 | 1.6 | 34 | 25 to 2 min | 30 to 45 min |
| Ramadan Isha and night prayer | 80 | 0.9 | 2.0 | 36 | 25 to 2 min | 60 to 80 min |
| Thursday class | 22 pupils | 1.0 | 2.0 | 11 | 15 to 2 min | 90 to 100 min |
| Food bank | 20 | 0.9 | 1.3 | 14 | 0 to 45 min after | 10 min after arriving |
| Each Eid prayer | 240 | 0.9 | 2.5 | 87 | 25 to 2 min | 30 to 45 min |

- Car i of n, counting from 0, arrives at fraction (i + 0.5) / n of its arrival span and leaves at the same fraction of the leaving span. This even spacing gives the same count on every machine. Car model and paint come from the seed.
- If all 38 stalls are claimed when a car reaches the road mouth, it does not turn in. Its people are added to those walking in at the road mouth, as if from Food Basics Plaza. Nobody parks on Erbsville Road.
- When Isha or Maghrib falls inside a Thursday class, add the cars and cap the lot at 38.

**Eid al-Adha.** Cars arrive for the 7:45 prayer from 7:20 to 7:43. The gap is 23 × 60 / 87 = 15.9 seconds. The 38th claim comes at 7:20 + 23 × 37.5 / 87 = 7:29.9, so the lot is full from 7:30. Each of the three prayers turns 87 − 38 = 49 cars away, 147 in all. Checks 14 and 17 list the claimed counts through a Friday and an Eid morning.

- Cars use a fixed lane from the road mouth down the driveway and along the aisles, at 3.0 m/s, and pull in nose first at 1.2 m/s (both chosen for a crowded lot). A claimed stall counts at the road mouth. It is released when the car starts to back out, and the next car waits until the stall is clear.
- An arriving car stops 2.0 m short of a car backing out and of any person in its path. A car touching a wheel stop halts there.
- Cars fill the free stall whose wheel stop is nearest the hall door in a straight line first. W13 and W17 take only cars with an accessible permit. Car 12 and car 30 of every arrival with 36 or more cars have one, and car 5 of every smaller arrival of 14 or more (chosen, so both stalls fill lawfully on Eid).

### People

- Each parked car lets out its people, who walk at 1.3 m/s to a door by the shortest walkable path. In each party, men go to the hall and women and children to the family room, as three to one in number except on Eid, when the split is even (inferred from common practice, because the centre publishes no arrangement).
- If a prayer room is full, people take the next space in this order: hall 118, family room 33, tent 6 rows of 11 = 66, patio 9 rows of 9 = 81. The total is 298. On Eid the tables are moved off the patio, and 240 people take 118 + 33 + 66 + 23. Overflow spaces keep the same separation in blocks of whole rows.
- People sit on the carpet from arrival until the start, then stand facing `v`. They sit again after 8 minutes (chosen for a short prayer) until they leave. On Fridays the talk comes first, so they sit for 20 minutes after the start and then stand for 8 (chosen). This item makes only these two still poses, with a 0.8 s blend between them.- At most 24 people walk outdoors at one time. Anyone beyond that waits inside a room or a car until another person finishes walking. On Eid 240 people arrive in 23 minutes, and a walk of at most 81 m takes 62 s, so about 11 are walking. When 240 leave in 15 minutes, about 17 are.
- After Friday and Eid prayers one party in four talks on the patio or front path for 3 to 8 minutes (chosen), within the 24.
- A seated or standing person is solid within 0.22 m. A player who walks into one stops, and the person does not react. No talk, trade or theft prompt is offered.

## States and edge cases

- **Outside the loaded map.** The site lies about 3.8 km west of the walkable circle, whose radius is 1,300 m in `src/geo.ts`. Ordinary players see nothing here until world streaming reports every cell under the item as `covered`. On the private test page a site bench supplies ground and answers `session.supported`, because `src/main.ts` skips updates where ground is not loaded.
- **Partly loaded.** Show both buildings only when their cell and all ground under them are ready. Show the lawn and east lot cell by cell. Never show half an object.
- **Late or failed files.** Load shells first, then the exterior kit, then rooms. If a room file fails, keep its walls, floor and closed door, lock the door and retry once after 10 s (chosen, so a short fault heals). If the shell fails, leave whatever the general city shows. Drop any result that arrives after its request was cancelled, and release it.
- **Stopped and restarted.** `teardown` removes doors, cars, people, schedule and listeners in reverse order. A restart rebuilds the claimed count from the clock and never adds a second set of cars.
- **Clock jump over 5 s** (chosen, above any normal frame). Compute the state for the new time and place cars and seated people directly. Play no missed door or car sounds. Make the change within the jump's own fade.
- **Overlapping occasions.** On a Friday that is also Eid, both sets of prayers are held. Their windows join.
- **Player inside at closing.** The player can always leave. Lights stay on in a room until the player has left it. An outside door locks only when its doorway is clear.
- **Player in the way of a car.** The car waits. After 10 s it gives one short horn sound (chosen), then waits without further sound.
- **Player's own vehicle.** It may park in any free stall. That stall counts as claimed, so on Eid one fewer visitor car enters. A vehicle left across the driveway holds arriving cars. After 60 s they count as turned away and leave.
- **Full rooms.** The player may stand behind the last row. The aisle at v 0.17 to 3.16 is never given out as a prayer place.
- **Weather.** Rain and snow do not change attendance. People walk to the nearest door by the shortest path. In rain, patio places close and those people stand in the tent's side strip, or are not shown if it is full. Snow from `surface-weather-layer` stays off the tent's floor.
- **Seasons.** The tent is open with a pale cover from 1 May to 31 October, as in the 2025 aerial. From 1 November to 30 April it has the dark cover and white end strip of the spring 2026 aerial. It opens for Eid in any season. Flower beds are bare from November to April (chosen for the frost season).
- **Damage.** The shared damage model owns broken glass, siding, doors and fences. Books, wall frames and the carpet are never its targets. A broken door counts as open for walking but not as permission to enter.
- **Danger.** No shared danger or outage report exists today, so `centreQA.danger` and `centreQA.power` drive this case and the next until one does. On danger, people leave by the nearest outside door, cars stop arriving and prayers stop for that day. Harm done here earns no reward, score or special line.
- **Power failure.** Room, lot and bollard lights stop. Doors open from inside. Prayers continue, and exit lights last 30 minutes (chosen as a common emergency supply).
- **Reload.** Save only `version` 1, whether the player's shoes are on the rack, and the date and stalls blocked by the player's vehicle. Everything else follows from the clock and seed. If the player reloads outdoors with shoes marked on the rack, return them. A save without this record starts with shoes on.

## Interfaces

### What this item provides

Code goes in `src/things/islamic-center-of-waterloo/`, tools and Blender sources in `tools/things/islamic-center-of-waterloo/`, and exports in `public/assets/things/islamic-center-of-waterloo/`. The service name is `islamic-center-of-waterloo`.

- `plan()` returns outlines, floors, rooms, stairs, openings, stalls and the source of each. It loads nothing.
- `room(id)` and `places(id)` return a room's polygon and its prayer places or seats, each with a fixed ID such as `hall-r6-c2`, a position and a facing direction.
- `prayers(date)` returns calls, starts, their source (`published` or `rule`) and the occasions of that day.
- `windows(date)` returns the opening windows of each door in local minutes.
- `demand(instant)` returns the occasion, the people in each space, the claimed stalls and the cars turned away so far that day.
- `congregation(adapter)` lets one later item take over the people. While an adapter is attached, this item draws no people and only offers places, doors and times. A second adapter is refused.
- `parking(adapter)` does the same for cars. It passes stalls, arrival times and departure times.
- `subscribe(listener)` reports `ready`, `opened`, `closed`, `start`, `lotFull`, `lotFree`, `turnedAway`, `failed` and `released`. Catch each listener's error by itself.
- `window.centreQA` exists only on localhost with `?qa`. It offers `place(u, v, y, yaw, pitch)`, `cross(from, to)`, `doors(open)`, `lights`, `power`, `danger`, `breakPart`, `holdFile`, `failFile`, `cover`, `car(id)`, `block(stall)`, `hidePeople` and `detail(level)`. `cross` steps the item across a time interval.

An unknown ID throws an error in tests and returns nothing in the live game. Every change carries a version number, and a change with an old number is refused.

### What this item uses from installed items

- **Landmark register.** Milestone 1 corrects this one record in [city.mjs](../../tools/things/landmark-register/city.mjs) and rebuilds the catalogue. The record now holds one guessed entrance at (−3821.69, 158.03), one storey, whole-floor `public` and `staff` zones and the guessed hours Sunday 9:00 to 11:00. Replace them as follows.
  - Keep way 421342729 as the hall, with level 0 and its entrance at (−3816.40, 171.64). Add way 648584514 as the house, with levels 0 and 1 and entrances at (−3834.31, 158.61) and (−3828.25, 155.36). That way is not in `city.json`, so add its outline there. `expand` makes one part per record today, so it needs support for a second part. All three entrances are kind `main` and `inferred: true`.
  - A zone holds one level and one part, and each portal is unique. Use five zones with real polygons: `hall`, `house` and `house-upper`, which are public, and `kitchen` and `office`, which are staff zones with the role `caretaker`.
  - Write each date from 1 October 2026 to 31 December 2027 into `hours.exceptions`, which is 457 dates, from the same `windows` rule. Each date holds the hall's windows. Set the seven weekly rows to the windows of 24 December 2026 as the fallback for other dates.
  - Services stay `worship`. Add `quran-class` and `food-bank` through `attach`, each with two bindings that hold its hours: one without a `route`, and one with its own `route`. A service without its own route reads `route closed` whenever the hall is shut.
- **Asset pipeline** builds `shell`, `exterior-kit`, `room-kit` and `grounds-kit` with `asset.mjs build|check|review`, and loads them with `readAsset` and `loadLevel`.
- **Material library** supplies wood, asphalt, concrete, pavers, fabric, metals, plastics, glass and vegetation through `openMaterials` and `bind`. `registerFinish` changes only colour and roughness, so shingles, clapboard and carpet arches need this item's own maps or geometry.
- **Level of detail** supplies `registerPart`, `registerOpening`, `prepareViews` and `select`. Each part needs a level 0 and a `proof` for every level. `visibleRooms` returns floor numbers, not rooms, so each opening's own `prepare` loads its rooms. They are requested at 74 m and needed by 60 m.
- **World streaming** pages carry a `covered` field, read from `page(key(x, z))` for a layer added with `register`. **Game clock** supplies local time and schedules through `registerSchedule`. Its listeners run synchronously, so queue long work for a later frame. **Sun-moon-ephemeris** supplies `at` and `day` for the sun.
- **Exterior-door-family** supplies outside doors through `bind`, and **door-handling** moves them. Its `access` holds one policy for the whole game, so do not call it. Lock doors through the door family's `schedule(key, locked)`, and call it again after every `bind(...).ready`, because doors start locked. It waits for an open door to close, and people inside can always leave. Pass this item's visitors in `options.occupants`, because the family sees only the player and the city's own residents.
- **Interior-shell-kit** makes the house's plaster walls and inside doors, which are at most 0.82 m wide there. The hall's posts, beam and joists belong to `room-kit`.
- **Navigation** takes walking routes through `registerNetwork` and doors through `registerGate`. **Damage-model** takes panes and panels through `registerPart`, but not outside doors, which the door family already registers.
- **Motors** in `src/motors.ts` draws the four existing car bodies. Parked cars enter its `map` grid as `Car` records. Moving cars need the new hook below. Drawing adds no collision, so add solid boxes separately. **People** use the models from `getModels` in `src/people.ts`. Neither is in a feature's `ctx`, so `main.ts` must pass both in. These visitors are not in `crowd.selected`, so the player cannot talk to them and traffic does not see them.
- **Night-light-rendering** takes this item's lamps through `register(owner)`, indoors as well, because its own indoor light covers only registered `Rooms` layouts.
- **Localized-text-system, audio-system, surface-weather-layer, save-state and performance-budget** are used as they stand.

List only installed items that are used in `requires`. A missing required item or an error in setup stops the feature host, so catch every file error inside this item.

### Items that do not exist yet

| Item | What this centre needs from it | Until it exists |
| --- | --- | --- |
| `landmark-interior-standard` (wishlist only) | shared room, sign and exit rules | this spec's rooms; adopt it through `room` |
| `worship-and-congregations` | who comes, prayer movements, voices | the plain people above; it takes over through `congregation` |
| `parked-vehicles`, `parking-manoeuvres` | owned cars, better driving | the simple cars above; they take over through `parking` |
| `surface-parking-lots` (spec only) | `stageLotEdit` and `claimStall` | draw this lot here, then hand over the stall list and delete the local paint |
| `building-access-and-locks` | shared lock rules | the schedule above |
| `city-terrain-elevation`, `road-network-geometry` | real ground and Erbsville Road | bench ground from the height table and one plain road strip on the private page only |
| `holiday-and-cultural-observances`, `event-cultural-festivals` | sunset meals, decorations | none; both can read `prayers(date)` |
| `cultural-and-religious-dress` | clothing | the existing models' clothes |
| `laurelwood-commons` | the Food Basics plaza, about 560 m away | cars turned away are only counted; that item can park them from `turnedAway` |
| `social-religious-services` | food bank work | shelves and the pick-up hour |

Once installed, the shared access item overrides this item's lock rule. If the register and `windows` disagree, `windows` decides and a test fails.

### Existing code that changes

- `city.mjs`, its tests and the catalogue it writes, as described above. No other place's record may change.
- The walk limit needs one test-only switch in [geo.ts](../../src/geo.ts), which owns `insideWorld` and `edgeRadius`. Physics, the player controller's `sweep.ts`, travel, world streaming and placement data all refuse places outside it. Keep `edgeRadius` finite, because `hud.ts` reads it once at load. The switch must do nothing without localhost and `?qa`. If `laurel-heights-secondary` or a map-edge item has already added one, use that.
- Floors, stairs, ceilings, furniture and the carpet footstep reach [physics.ts](../../src/physics.ts) and [sound.ts](../../src/sound.ts) only from buildings in `plan.layouts`, through single slots that [interiors.ts](../../src/interiors.ts) sets. Add one shared hook that lets a feature supply these while the player is inside its building. Milestone 1 adds it, milestone 3 uses it for the hall and milestone 4 for the stair. `Rooms` keeps deciding in every building it owns.
- `presentCars` in [main.ts](../../src/main.ts) calls `motors.drive` once a frame with the traffic list, and a second call would erase that list. Milestone 5 adds a hook there that appends this item's moving cars.
- A general building later made for either way must be hidden while this version is shown, and restored if it fails.

No current map file covers this place, so no model or save needs converting.

## Coverage

There is one instance in the whole map, with no random variants.

- Two buildings, one link room and one tent, placed by ways 421342729 and 648584514 and the aerials.
- Two prayer rooms with 118 and 33 places, and two inferred classrooms with 12 and 10 pupils.
- 38 stalls, 2 of them accessible, and 14 spruces, from layer 44.
- Two tent states by date, from layers 43 and 44.

The city's parcel corners in metres east and south are (−3735.43, 155.95), (−3710.51, 190.62), (−3760.66, 214.49), (−3762.31, 214.04), (−3843.03, 174.58), (−3887.63, 151.20) and (−3805.60, 71.54). The item draws nothing outside it except the driveway's end at the road.

The wishlist calls this a large mosque. Only the property is large, and the spec follows the real place.

## Art direction

### Overall look

The strongest shape from the lot is the hall's low dark roof under the taller white gable of the house. Small signs of use matter most: worn paint at the door handle, notices taped inside the glass, a black bin at the hall corner, tables with a few leaves, and tire marks at the wheel stops.

### Materials

These colours are starting sRGB values, chosen from the 2020 and 2024 photos.

| Surface | Family | Colour | Finish |
| --- | --- | --- | --- |
| Hall siding, vertical boards 0.20 wide | wood | #3E3835 | roughness 0.75 |
| Hall roof shingles | asphalt | #35363A | courses 0.14 high |
| House clapboard, 0.12 courses | wood | #E6E5DF | roughness 0.6, peeling only near the ground |
| House roof shingles | asphalt | #6E7072 | courses 0.14 high |
| Garage doors | metals, painted | #C9B99B | white frames #ECEBE6 |
| Lot | asphalt | #6A6965 | faded, cracks along the aisle |
| Prayer hall carpet field | fabric | #7E1F36 | roughness 0.9 |
| Carpet arches and columns | fabric | #C2A878 | dark band #2B2723 between rows |
| Curtains | fabric | #571428 | damask 0.2 repeat |
| Hall walls and posts | wood, painted | #DDD8CB | white baseboard 0.14 high |
| Joists and ceiling | wood, painted | #E9E8E3 | flat LED panels 0.3 × 0.6 |

### Text and markings

- The banner across the right garage door reads "Islamic Centre of Waterloo", "510 Erbsville Road" and "www.icwaterloo.com" in plain lettering. Do not copy the logo of the centre or its parent group.
- The notice sheet by the entry door is real text at real size. It shows today's prayer starts and Friday times from `prayers`.
- On Eid two temporary signs stand at the driveway mouth: "LOT FULL" while the count is 38, and "NO PARKING ON ERBSVILLE RD" all morning (both chosen).
- The two wall panels in the photo carry prayer text. Show the framed piece as an eight-point star pattern and the panels as plain timetables. No sacred text appears anywhere, because game objects can be struck.

### Sound

Outside, light traffic and wind in the spruces lead. Inside, there is a quiet ventilation hum, and low voices without words that stop when a prayer starts. No call to prayer or recitation is played. Captions name car doors, the horn and the hush at the start.

### Detail by distance

- Over 150 m, both roof shapes, the chimney and the spruce row stay clear.
- From 60 to 150 m, so do garage doors, porch, tent, cars and stall lines.
- From 15 to 60 m, so do windows, banner, fence boards and wheel stops.
- Under 15 m, so do siding joints, notices, hinges and carpet arches.

Change levels only where the projected error is below half a pixel. A reduced and a full view from the same pose must match within 1/255 per colour channel.

### Budgets

These are design limits, not measurements. They exclude the car bodies and walking people, which keep the budgets of `Motors` and the people system.

- Laptop: 90,000 triangles in view, 36 draw calls, 1.0 ms of added processor time per frame and 16 MiB of textures.
- Phone: 45,000 triangles, 18 draw calls, 2.0 ms and 6 MiB.
- The worst outdoor view is the lot on Eid. Shells and exterior kit take 22,000, spruces 14 × 1,500 = 21,000, fences, stops and tables 8,000, and people in still poses in the tent and patio (66 + 23) × 300 = 26,700. The total is 77,700. On a phone it is 11,000 + 14 × 700 + 4,000 + 89 × 150 = 38,150.
- The worst indoor view is a full hall behind closed curtains. The room and furniture take 14,000 and 118 seated people × 500 = 59,000, or 73,000. On a phone it is 7,000 + 118 × 220 = 32,960.
- Textures use BC7 on laptops and ASTC 4 × 4 on phones, both at one byte per pixel, with mipmaps. Two 2048² maps and two 1024² maps take 2 × 5,592,405 + 2 × 1,398,101 = 13,981,012 bytes, or 13.3 MiB. Phones use half the width, or 3.3 MiB.
- One 1024² map holds one carpet place of 0.60 × 1.15, or 1,707 × 890 pixels per metre. The other holds the banner, notices and signs.
- Prayer places, stops, spruces, joists and still people are drawn as repeated instances.

Render the hall beside the compact sedan from `art-reference-set`. That set is not built, so use the current `sedan.glb` until it is and label the picture provisional.

## Milestones

```json
[
  {
    "title": "Correct the record and place both buildings, the ground and the lot",
    "goal": "Fix this one landmark register record, add the private site bench, the walk-limit switch, the shared floor hook and the centre.mjs capture tool with its running clock, and show plan(), both shells with openings, the ground heights, the driveway and the bare lot in the right places."
  },
  {
    "title": "Finish the outside of the centre",
    "goal": "Add siding, roofs, skylights, garage doors, banner, porch, chimney, patio, tent, ramp, stall lines, wheel stops, fences, spruces, lamp posts and bollards so the site matches its photos and aerials."
  },
  {
    "title": "Build the prayer hall and coat room",
    "goal": "Build the hall interior with its carpet places, posts, beam, curtains, furniture, coat hooks and shoe racks, make shoes come off at the carpet edge, and handle a slow or failed room file."
  },
  {
    "title": "Build the rooms of the house",
    "goal": "Build the family prayer room, back hall, two classrooms, washroom, kitchen, office, stair and landing, with working inside doors and an accessible route from the patio."
  },
  {
    "title": "Run ordinary days from the prayer times",
    "goal": "Drive outside doors, lights, cars, visitors, the notice sheet, Friday prayers, Thursday classes and the food bank from one local clock, and recover correctly from clock jumps, blocked cars and restarts."
  },
  {
    "title": "Finish Eid, Ramadan, seasons and coverage across the map",
    "goal": "Fill the lot, tent and patio for Eid, add Ramadan nights, signs, seasons, saves, handover hooks, detail levels and budgets, and show the finished site through world streaming wherever its cells are covered."
  }
]
```

## Acceptance checks

### Common setup

Run every check on Ralph, the Apple silicon Mac mini, with `node tools/things/islamic-center-of-waterloo/centre.mjs check --case N --out DIR`. Milestone 1 builds this tool because the capture harness refuses poses outside the walk circle and times with seconds. It reuses the harness's `prime` with `when`, `seed` and `sky`, then opens its own localhost page with `?qa`. None of these checks has been run. They were traced in code only.

- **Clock.** `prime` stores a `minute` in `waterloo.atmosphere.v1`, and the harness's `settle` sets one again. Either stops the game clock. After `prime`, store only `sky` there and do not call `settle`. The clock then starts at `when`, with seconds, and runs with each step. Load a new page for each date or earlier time. Jump forward with the city's `waitUntil(stamp, 'qa')`.
- **Steps.** `walk.update(0, true)` moves the player but never updates items, so take at least one step after every pose or jump. One step is `__take.advance(++tick)`, which moves the timers to that tick and updates the game by 1/60 s. Do not also call `walk.update`.
- Use empty saves, 1440 × 900 at scale 1, seed 37, a clear sky and the site bench. Unless a check says otherwise, the time is `2026-10-06T10:00:00-04:00`. That is a Tuesday between prayers, so the lot is empty.
- Wait for the item's `ready` event. Then call `walk.freeze()` and `walk.controls.clear()`, set the pose, call `walk.update(0, true)`, take one step and call `walk.render()`.
- `centreQA.place` must end within 0.1 m of the requested pose, or the case fails.
- The recording camera is separate from the player's aim. In timed checks it takes the player view at 0 s, the wide view at 1 s and the edge case at 2 s. The first input is at 3 s.
- The vertical field of view is 56°, so the focal length is 450 / tan 28° = 846.3 pixels. Named points must fall within 8 pixels of the listed values (chosen, about 0.3 m at 30 m).
- Until milestone 5 adds the schedule, `centreQA.doors(true)` unlocks the outside doors for a check.

Yaw and pitch are in radians, and positive pitch looks down. Height is above the hall-front datum.

| View | East, south | Height | Yaw, pitch |
| --- | --- | --- | --- |
| A, hall front, player | −3825.64, 181.36 | 1.45 | −0.5114, 0 |
| B, whole site, wide | −3855.64, 220.72 | 34 | −0.5114, 0.42 |
| C, house front, player | −3840.65, 169.50 | 1.67 | −0.5114, −0.08 |
| D, patio, player | −3829.10, 165.66 | 1.7 | −0.5114, 0 |
| E, prayer hall, player | −3818.61, 168.79 | 1.7 | −0.5114, 0.08 |
| F, rear lawn, wide | −3783.81, 141.77 | 9 | 2.0985, 0.15 |
| G, lot, player | −3871.14, 156.40 | 1.85 | −1.9611, 0.03 |
| H, lot from above, wide | −3840.08, 195.04 | 60 | −0.5114, 1.0 |
| J, family prayer room, player | −3834.29, 158.16 | 2.3 | −0.5114, 0.2 |
| K, classroom A, player | −3830.58, 151.76 | 2.3 | −1.5751, 0.18 |
| L, classroom B, player | −3837.07, 156.37 | 5.1 | −1.1588, 0.2 |
| N, driveway mouth, player | −3829.34, 204.51 | 3.8 | −0.3817, 0.05 |

### Checks

1. **Milestone 1, record and plan.** Run the item's node test. The hall is 9.75 × 13.85 = 135.0 m². The house is 120.6 m² below and 50.8 m² above. There are 21 + 9 + 8 = 38 stalls. The register record has two parts, three entrances and 92 + 365 = 457 exception dates. The JSON of every other place's record is identical before and after.
2. **Milestone 1, player and wide views.** Capture A, B and F. In A the ends of the front eave are at (373, 377) and (1063, 377), and the ridge above the player's line is at (720, 238). In B the hall ridge ends are at (740, 437) and (862, 437), and the house ridge meets its end walls at (537, 416) and (629, 416). In F the hall's rear eave ends are at (841, 465) and (615, 490).
3. **Milestone 1, edge case.** Reverse the point order of both source outlines and rebuild. Every ID and position from `plan()` is unchanged. Sweep a body of 0.29 m radius round both closed shells at 1.93 m/s. It never enters a wall, and it never falls below the ground table by more than 0.02 m.
4. **Milestone 2, player views.** Capture A, C, D and N. A shows two beige garage doors, the three lines of the banner and the entry door centred at (935, 468). In C the porch base corners are at (426, 631) and (1046, 631). In D the hall's rear eave corner is at (1027, 377) and the patio door sill is at (333, 540). In N the hall front eave ends are at (516, 437) and (758, 438). No view shows a dome, a minaret or a copied logo.
5. **Milestone 2, wide view.** Capture H. The wheel stops of W1, W13, W17 and E9 are at (119, 584), (558, 573), (730, 563) and (1176, 472). Exactly 38 stalls are painted, with hatched strips beside W13 and W17. No trunk stands on pavement.
6. **Milestone 2, edge case.** Load a page and capture F at 10:00 on each of 31 October 2026, 1 November 2026, 30 April 2027 and 1 May 2027. The tent is pale and open on the first and last dates, and dark with a white end strip on the other two. Its outline does not move.
7. **Milestone 3, player and wide views.** With the hall lights on, capture E. The end wall meets the floor at (398, 492) and (1042, 492), the two beam posts meet it at (139, 603) and (648, 603), and the leader's place is at (720, 499). For the wide view, put the camera at (−3822.73, 167.40), height 2.1, yaw −1.0328, pitch 0.182. Rows 2 to 9 show carpet arches square to the end wall. `places('hall')` returns 8 × 15 − 2 = 118 places plus the leader's.
8. **Milestone 3, shoes.** Place the player at (8.2, 1.0) in the hall, facing along `v`. Hold forward from 3.0 s to 5.1 s. The body centre crosses v 3.16 after 2.16 / 1.93 + 0.15 = 1.27 s, at 4.27 s, because the player takes 0.3 s to reach full speed. One pair appears in the rack within 0.05 s of the crossing, and the next footstep is a carpet step. The speed is 1.93 m/s on both sides of the edge. Turn and walk back. The pair disappears at the crossing and hard steps return. Then use `place` to put the player outside with shoes still on the rack. The shoes return.
9. **Milestone 3, edge case.** Hold the hall room file for 5 s and then let it fail. The walls, the floor and a closed, locked door stay visible throughout. One retry starts 10 s after the failure. When the retry succeeds, the room appears whole and the door can open. Repeat with `teardown` during the hold. The late file adds nothing, and the counts of doors, listeners and textures return to their values before setup.
10. **Milestone 4, player and wide views.** Capture J, K and L with lights on. In J the end wall meets the floor at (82, 568) and (1384, 568), and `places('family-prayer')` returns 3 × 11 = 33. In K the far corners are at (697, 500) and (1229, 571), and there are 4 tables and 12 pupil seats. In L the far corner is at (738, 521), and there are 10 cushions. For the wide view, capture B. No room light, floor or furniture shows through a wall or roof.
11. **Milestone 4, stair and ramp edge case.** Place the player at (−10.6, 9.47) on the ground floor and walk west until the landing. The height rises from 0.70 to 3.50, which is 14 × 0.20 = 2.80 m, without a jump above 0.20 m or a stop. Next, place the player at (−9.2, 0.9) on the ramp and walk along `v` to 8.4. This takes 7.5 / 1.93 + 0.15 = 4.04 s. The height is 0.10 + 3.6 / 12 = 0.40 at v 4.2, and 0.70 at the patio door. The office and kitchen doors stay locked.
12. **Milestone 5, times.** Run the node test for `prayers`. All stored rows return their published values. 6 October 2026 gives the starts of the worked date. The five windows are 5:55 to 7:10, 13:15 to 14:30, 16:30 to 17:45, 18:28 to 19:43 and 20:00 to 21:15. The first Eid al-Fitr and Eid al-Adha dates of 2027 are 9 March and 16 May. The test gives the same results with the computer's time zone set to UTC and to Asia/Tokyo.
13. **Milestone 5, player and wide views of a weekday.** On 6 October 2026, capture H and G at 13:30, 13:40, 13:50 and 14:05. The counts are 0, 5, 7 and 0. At 13:50 the seven cars stand in W19, W20, W18, W21, E1, E2 and W16, which are the nearest stalls to the hall door by straight line when W17 is kept free. For view E, load a page with `when` at 13:44:50 and step. At first the visitors sit. From 13:45:00 they stand within 0.8 s, and they sit again at 13:53:00.
14. **Milestone 5, Friday and Thursday.** On Friday 4 December 2026, `demand` returns 0 cars at 11:35, 15 at 11:45, 34 at 12:00 and 12:30, 18 at 12:40, 34 at 13:00 and 0 at 14:45. The wide view H at 12:15 shows 34 cars, and `turnedAway` stays 0. On Thursday 8 October 2026 at 18:30, K shows 12 pupils and L shows 10. On Thursday 24 December 2026 at 18:30, both classrooms are empty and locked.
15. **Milestone 5, edge case.** On 6 October 2026, load at 13:14:58 outside the hall entry and step 4 s. The door unlocks once, at 13:15:00. Load again at 14:29:58 with the player inside and step 4 s. The door locks from outside, but the player can still leave, and it locks again when it closes. Load at 10:00 and jump to 13:50 with `waitUntil`. Seven cars are in place at once with no car or door sounds. Restart the item at 13:50. There are still seven cars.
16. **Milestone 5, blocked car.** Load at 13:29:00 on 6 October 2026, block the driveway at (9, −15) with a test body and take 39,600 steps to 13:40. The first car arrives at 13:30 + 13 × 0.5 / 7 = 13:30:56 and stops at least 2.0 m short. It sounds its horn once after 10 s. After 60 s it leaves and counts as turned away. No car passes through the body or through another car.
17. **Milestone 6, player and wide views of Eid.** On Sunday 16 May 2027, `demand` returns 0 cars at 7:20, 19 at 7:25, 38 from 7:30 to 8:15, 9 at 8:20, 19 at 8:25, 38 at 8:30 and 0 at 10:25. The day's turned-away total is 3 × (87 − 38) = 147. Capture N, G and H at 7:44. N shows both temporary signs, and H shows 38 cars, one in every stall. The spaces hold 118 + 33 + 66 + 23 = 240 people. From 7:20 to 8:35 there are never more than 24 people walking outdoors, and no car or person appears or vanishes inside view G.
18. **Milestone 6, edge cases.** On the same Eid morning, block stall W19 with the player's vehicle before 7:20. The lot then holds 37 visitor cars and the vehicle, and each prayer turns away 50. Save, reload at 7:44 and get the same counts. Attach a test `congregation` adapter. This item's people disappear, places and times still work, and the people return when it detaches. Do the same for `parking`. On 8 February 2027 at 20:30, `demand` returns 80 people for Isha.
19. **Milestone 6, coverage.** The site lies in stream cells `-16_0` and `-15_0`, which have no pages today. Use `centreQA.cover` to supply a covered test page for `-16_0` only. The hall and house are absent, and no part of either shows. Supply `-15_0`, which holds the hall. Both appear complete. In an ordinary page without `?qa`, `centreQA` does not exist, the walk limit is unchanged, and nothing from this item is drawn while its cells are uncovered.
20. **Milestone 6, reduced against full detail.** At the default time, use `centreQA.detail` to capture B, F and N once at the level the game selects and once at full detail. The largest difference in any colour channel is 1/255, and the object masks are identical. Repeat B on 16 May 2027 at 7:44 with the cars and people held still.
21. **Milestone 6, performance.** Use `paired` from `tools/things/performance-budget/pairs.mjs`. It compares the full game with a control that replays this item's recorded outputs, so register the item with `registerCost` and wrap its work in `scope` first. `centre.mjs` supplies the session, case and rows, because the normal case schema refuses these poses. Measure H and E on 16 May 2027 at 7:50. The exclusive processor time in the full spans is at most 1.0 ms per frame in each view. With car bodies and walking people hidden, each view has at most 90,000 triangles, 36 draw calls and 16 MiB of textures from this item. Repeat the counts with phone quality forced. The limits are then 45,000, 18 and 6 MiB. There is no phone to test, so report the 2.0 ms phone limit as unmeasured, and graphics time too, which `paired` does not measure.

## Out of scope

- **Worship itself:** prayer movements, voices and who attends belong to `worship-and-congregations`, and clothing to `cultural-and-religious-dress`.
- **Celebrations beyond the prayers:** `holiday-and-cultural-observances` and `event-cultural-festivals`.
- **Cars and lots in general:** `parked-vehicles`, `parking-manoeuvres` and `surface-parking-lots`. `laurelwood-commons` owns the overflow plaza.
- **Other mosques:** `waterloo-masjid`, `kitchener-masjid` and `places-of-worship`.
- **Food bank work** beyond the visits described here: `social-religious-services`.
- **The land around the site:** `city-terrain-elevation` owns the hills, `road-network-geometry` owns Erbsville Road, and the general tree cover owns the woods.
- **Keys, permission and forced entry:** `building-access-and-locks`.
- **The larger building** that zoning may one day allow. It is not built.
