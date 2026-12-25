# Rockway Mennonite Collegiate

## Summary

Rockway Mennonite Collegiate is the independent Mennonite school for grades 7 to 12 at 110 Doon Road in Kitchener, near the Rockway gardens and beside the golf course. This item builds the real school on the city's own outline: a long curved brick front on a grass bank, a round-roofed hall, two gyms, an older brown-roofed wing and a courtyard. The player can ring at the front door, get a visitor pass, hear rehearsals, see student art, buy lunch and return for a concert. The site is 7.4 km from the middle of today's map, so until the streamed city reaches it the school is built on a private test page. The room layout is inferred.

## References

All pages were read on 24 December 2026. No video was timed.

### Place and building

* The City of Kitchener [Building Outlines layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer/0) gives the school as building 2027537: 110 Doon Road, two storeys, one joined outline, "updated as per 2024 ortho", estimated year 1967. It also gives most outbuildings.
* The Region of Waterloo orthophoto of 28 April 2022, at 0.1 m, is served inside [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer). It predates the solar panels and gym work. Do not copy it into the game.
* OpenStreetMap [grounds way 172548515](https://www.openstreetmap.org/way/172548515) (6 September 2025) and [building way 172548601](https://www.openstreetmap.org/way/172548601) with its south block 172548600 (14 February 2025) give the property edge, roads, lots, ball diamond and track. © OpenStreetMap contributors, ODbL.
* The [front photo by Kalarn](https://commons.wikimedia.org/wiki/File:Rockway_Mennonite_Collegiate.jpg), uploaded on 25 April 2009 under CC BY-SA 3.0, shows brick, roof, doors, railings and planting, but gives no heights.
* [WalterFedy](https://www.walterfedy.com/revitalizing-rockway/) (17 July 2025) shows the renewed fitness room, with a running strip, weight racks and inside windows.
* The school's [campaign page](https://rockway.ca/support/campaign/) describes the gym renewal, due by September 2026: a second-floor weight room over Gym A, new bleachers, a moveable wall and accessible washrooms.
* [VCT Group](https://vctgroup.com/projects-portfolio/rockway-mennonite-college) gives 850 ballasted rooftop panels of 500 kW in total. [Mennonite Church Canada](https://www.mennonitechurch.ca/article/45478-sustainability-at-rockway-mennonite-collegiate) (10 June 2025) dates them to November 2024.

### History and daily life

* [Wikipedia](https://en.wikipedia.org/wiki/Rockway_Mennonite_Collegiate) (edited 14 July 2026) gives the founding on 15 February 1945, the farmhouse and barn, about 280 students in 2024–25, 40 percent Mennonite and 15 percent international, the colours red, black and white, the Flames teams and a yearly food drive of over 30,000 items.
* [GAMEO](https://gameo.org/index.php?title=Rockway_Mennonite_Collegiate_%28Kitchener%2C_Ontario%2C_Canada%29) records classes from September 1945, a barn converted in 1946, and the first permanent building in 1954. These facts come from search extracts, because the page refused a direct read.
* [Why Rockway](https://rockway.ca/admissions/why-rockway/) gives about 300 students and at most 24 in a grade 7 to 10 class.
* The [grade 9 to 12 page](https://rockway.ca/admissions/grade-9-12-program/) gives five 75-minute periods, an optional first period with instrumental music, a second period that starts at 9:15, and a musical every three years.
* The [contact page](https://rockway.ca/contact/) gives office hours of 7:45 to 16:15 from Monday to Thursday and 7:45 to 15:45 on Friday.
* The [events page](https://rockway.ca/events/) and [Founders' Day page](https://rockway.ca/events/foundersday/) give the dated events below and name the North lot, North doors, Gym A and Assembly Area. A search extract gives 8 September 2026 as the first day.
* The public board's [2026–27 calendar](https://www.wrdsb.ca/blog/2026/03/25/the-2026-27-school-year-calendar/) is used for days off.

## Player experience

From Doon Road the player sees a low, curved school of buff brick under a deep brown roof, with a taller pale block behind. A stair with light blue railings climbs the bank to teal doors in a shadowed recess.

On a school morning the player presses the buzzer, hears the office answer and walks through the front hall to the Assembly Area under the round roof. With a visitor pass the player can walk the curved hall past student art, hear the band before 9:10 and the choir later, look through glass at pottery wheels and robots, and buy lunch. On concert nights the North doors are open to all.

A good version feels like a small, warm school where each part has its own age: a mid-century south block and cafe, a warmer, newer curved wing, and freshly renewed gyms. A bad version is a straight flat-roofed box with a grand lobby, empty windows or floating solar panels, or treats its students, who come from many faiths, as Old Order.

## Behaviour and numbers

Below, "city" means the Kitchener outline layer, "ortho" the 2022 orthophoto, "map" OpenStreetMap, "photo" the 2009 photo, "school" rockway.ca, "inferred" deduced from those, and "chosen" a design choice with its reason.

### Position

World positions are metres east and south from the game's origin, using `east = (lon + 80.542) × 80920` and `south = (43.47 − lat) × 111110`.

The school uses a local frame turned 9.6°, which lines up with every straight wall. Its origin is the north gym's northwest corner at (6306.49, 3767.19). `u` runs toward Doon Road. `v` runs south.

* `east = 6306.49 + 0.985996u − 0.166769v`
* `south = 3767.19 + 0.166769u + 0.985996v`
* A yaw of 1.4032 looks along −u, from the road at the front. −1.7383 looks along +u, −0.1676 along −v and 2.9740 along +v.

"The front door" in this spec is the post between two door pairs at (u 52.9, v 51.65), world (6350.04, 3826.94). It is 7,416.6 m from the walk centre in [geo.ts](../../src/geo.ts), whose radius is 1,300 m. The building lies in streaming cells `24_14` and `24_15`. The grounds touch cells 23 to 25 east by 14 to 15 south. Parent all geometry to one group at the local origin, because 32-bit positions this far out step by about 0.0005 m and would shimmer.

Floor 1 is 0.00 m. In the live world its height is the finished ground at the North doors. Walls continue 1.5 m below floor 1 (chosen, so sloping ground never shows a gap).

### Outline

The city outline, in order, as `u,v`:

```text
26,0;26.1,1.4;29,1.4;31.6,8;35.6,6.6;36.7,9.9;44.6,7.1;45.8,10.1;47.5,14.9;48.8,18.6;
50,22.5;51.1,26.3;52.2,30.6;53.6,36.2;54.3,40;55.4,45.4;56.3,51.5;56.8,54;57.9,61.9;58.4,68.6;
58.6,74.8;59,90.2;58.7,107.9;46.6,108.1;−9.2,108.2;−9.4,87.5;36.9,87.4;37,68.9;36.1,68.5;35.1,68;
34.3,67.3;33.5,66.4;32.7,65.2;32.2,63.8;32.1,62.7;32.1,61.6;32.3,60.9;24.5,61;23.5,60.3;19.3,60.2;
19,72.5;13.1,77.7;7.3,72.5;1.9,72.5;−1.1,75.1;−5,75.2;−4.8,51.3;−21.6,51.5;−21.5,45.3;−18.4,45.2;
−18.4,28.8;−8.2,28.8;−8.2,29.7;−3.3,29.6;−3.3,28.1;0.1,28.2;−4.3,24.9;−4.6,3.7;0.1,3.6;0,0
```

It has 60 points and encloses 5,928 m². The curved front from (45.8, 10.1) to (58.7, 107.9) is 99.4 m long. The outline is the wall, except under the two pitched roofs, where it is the roof edge and the wall stands 1.0 m inside (chosen from the deep eaves in the photo).

### Blocks and roofs

Block edges are from the ortho, good to about 0.3 m. No source gives heights, so each is chosen to match their order in the photo.

Extents are a range of u, then of v, with `a..b` meaning from a to b.

* **Curved front wing:** between the inner line below and the outline; 8..107.9. Brown shingles in one slope of 11°, because no ridge shows from above, from 3.1 m at the front eave to 5.6 m at the inner edge. The soffit is at 2.9 m.
* **Gym B:** 0..26;0..29. Pale flat roof at 8.5 m, for 7.0 m clear over volleyball plus 1.5 m of roof.
* **Gym A:** −5..26;29.3..50.5. As Gym B.
* **Fitness block:** 26..33.1;29..50. Dark flat roof at 8.0 m, for two storeys of 4.0 m.
* **Technology block:** −18.4..−5;28.8..45.2 and −21.6..−5;45.3..51.5. Pale flat roof at 4.5 m, for machines.
* **Gym store:** −4.6..0;3.7..28.2. Pale flat roof at 3.9 m, an ordinary single storey.
* **North hall, middle strip and Assembly Area:** from the gyms and cafe to the wing; 1.4..61. As the gym store.
* **Staff strip:** 37 to the wing; 68.5..87.5. As the gym store.
* **Cafe block:** −5..24.5;51.3..75.2. Old gravel roof at 4.2 m, plus a brown pyramid over the point at (13.1, 77.7) that falls to 3.0 m.
* **Round hall:** centre (38.2, 62.2), radius 5.8 m. Brown shingle cone, eave 5.0 m and tip 6.4 m, clear of the flat roof.
* **South block:** −9.4..47; 87.5..108.2. Brown gable with a hipped east end, eave 3.3 m, ridge 6.3 m at v 97.8.

The wing's inner line, as `u,v`, is 33.1,12.5;37.5,23.9;41.2,36.5;43.4,48.7;44.5,56.4;45.8,67.1;46.6,88.3;47.1,107.5 (ortho).

The city lists two storeys without saying where. The campaign page puts the weight room upstairs over Gym A, and only the dark-roofed block beside that gym fits, so it is inferred to be the only second floor. The outline plus its 7.1 × 21 = 149 m² gives 6,077 m² of floor, eaves included.

### Curved front

* **Brick** (photo): buff to yellow, with a lighter band of three courses, 0.2 m tall (chosen), at sill and head.
* **Entrance recess:** v 45.8..54.1, from the hedge gap in the ortho, and 2.4 m deep, chosen to keep two people dry. The roof runs straight across.
* **Door pairs:** two teal pairs with clear glass, left of the stair (photo), centred at v 50.3 and 53.0 in the wall at u 52.9. Each is 1.90 × 2.284 m, because the installed `lobby` stock has this one height and takes pairs 1.8 to 2.4 m wide. The 2.7 m spacing leaves room for the stock's door buttons, 0.45 m beside each opening at v 48.9 and 51.6.
* **Buzzer** (chosen): (53.0, 48.2), 1.05 m high, within reach from a wheelchair and clear of the button at v 48.9.
* **Classroom windows:** four dark-framed units per room (photo), 1.6 m wide, centred 1.2, 3.2, 5.2 and 7.2 m from the room's north edge. Count and size are chosen to fill the wall evenly.
* **Office and library windows** (chosen): four office units 2.0 m apart, first at v 55.9, and eight library units 2.2 m apart, first at v 90.1.
* **Window heights** (chosen): sill 0.9 m and head 2.5 m, under the 2.9 m soffit.
* **Skylights** (ortho): three, at (44.4, 34.3), (45.6, 39.4) and (46.5, 42.8), 1.6 × 0.8 m.
* **Downspouts** (photo): seven, white to tan, one between rooms (count chosen).
* **School name** (chosen, because the photo shows none): "ROCKWAY MENNONITE COLLEGIATE" on the 0.30 m fascia over the recess, in capitals 0.22 m tall.

The front has 7 × 4 + 4 + 8 = 40 units.

### Solar panels

No source publishes the layout. Use panels of 2.28 × 1.13 m, set back 0.6 m from each roof edge, spaced 2.30 m along v and 1.18 m along u, and tilted 5° (all chosen as the loosest layout that nearly fits the published count). On the Assembly Area roof, turn the layout a quarter turn.

The flat roofs hold 800: Gym B 231, Gym A 192, the technology block 60 + 24, the cafe block 90 + 44, the fitness block 32, the North hall 28, the middle strip 32, the Assembly Area 25 and the staff strip 42. The other 50 lie flat on the South block's south slope below v 101.7, in rows of 17, 17 and 16, although the installer calls the system ballasted. Move a panel by up to 0.5 m around rooftop units, but keep all 850. Keep the older strip on the south block from u −6.5 to 30.7, v 98.4 to 101.4 (ortho) as a separate object that is not in the 850.

### Grounds

* **Front walk** (ortho): along the roof edge, 1.5 m wide, with a clipped hedge 0.9 m tall (photo) between it and the wall.
* **Front stair** (ortho): u 59.6..64.7, centred at v 48.5, 2.8 m wide, with 14 risers of 0.15 m, chosen for a 2.1 m bank. Light blue pipe railings (photo), 0.95 m tall (chosen), run at both sides and the middle. A walk 2.8 m wide continues to u 69.5.
* **Drop-off loop** (map; width from the ortho): centre line 53.1,−22.4;69.8,37;74.9,47.2;85.8,49.3;105.4,49.6, 5 m wide, one-way south then out to Doon Road, with a stop sign at u 94.7.
* **Main drive** (map): from Doon Road at (101.8, −24.2) west to the north lot.
* **North lot** (map; stalls from the ortho): corners −18.7,−60.3;−35.6,11.2;−5.5,9.6;−5.4,−6.2;22.6,−6.1;22.9,−27.5;31.3,−29;27.1,−56.9, with 4 accessible stalls.
* **South lot** (same sources): corners 61.6,101.8;86.5,101.1;86.9,118.2;13.5,120.3;13.2,111.2;61.8,109.8, with 2 accessible stalls.
* **Courtyard** (ortho): paved, between the cafe, round hall, staff strip and south block, open to the west. It has 5 picnic tables (type inferred) near (1.1, 82.6), (9.1, 83.5), (14.1, 83.4), (27.1, 81.9) and (30.4, 82.9), and two shrub beds at u 21..25 and 28.5..31, v 62..78.
* **Track** (map way 68282367): gravel oval about 176 m by 106 m overall, west of the school. **Ball diamond** (way 134225862): grass and gravel.
* **Trees** (photo and ortho): two blue spruces on the front lawn, one at world (6363.8, 3812.5).
* **Roadside sign:** (99.5, −20), 2.4 × 1.2 m, with the name and "110" (chosen, to be read from the drive).

Outbuildings are single-storey and 3.2 m tall unless stated (chosen, a common one-room height).

* Garage, brown roof, 4.5 m tall for a loft (chosen): −25.6..−10.3;11.5..21.6 (city 2054647)
* Two shipping containers, orange and blue, 6.1 × 2.44 m, within −29.3..−21.7;29.8..35.9 (city 2087558 and ortho)
* Long pale-roofed shed: −21.8..−4.6;111.3..120.8 (city 2028288)
* Dark-roofed portable: 3.8..13.5;113.3..120.7 (city 2087557)
* Small shed: 15.3..23;115.4..121.7 (ortho)
* Two pale-roofed portables: 67..76.6 and 77.3..86.9; 98.1..105.6 (city 2171167 and 2171165)

Do not build the city layer's 2121621 and 2028087 just west of the cafe, where the ortho shows bare ground. No source gives the outbuildings' use, so all are closed stores.

The bank height is not published. Use the live ground when it exists. On the test page the ground at v 10 to 92 is 0.00 m up to u 59.6 and falls evenly to −2.10 m from u 64.7. North of v −22 and south of v 100 it is 0.00 m up to u 88 and falls evenly to −2.10 m at u 105. Blend evenly along v between those bands. The 2.10 m is chosen from the runs of railing in the photo. A step-free route runs from the north lot to the North doors.

### Rooms

The school's pages give the room types, and positions are inferred from the roofs and outline. Outside walls are 0.30 m thick and inside walls 0.15 m (chosen, common sizes). Ceilings are 2.7 m in the wing and south block and 3.0 m elsewhere (chosen, under the roofs above).

* Front hall: 43.5..52.7;45.6..54.3
* Assembly Area: 23.6..44;51.3..60.6, plus the round hall
* Curved corridor: 0.3 to 2.9 m from the wing's inner line, at v 10..107
* Front side of the wing, by v: classrooms N1 to N4, 8.4 m each, at 11.8..45.4; office and reception at 54.5..63.3; classrooms S1 to S3, 8.4 m each, at 63.5..88.7; library at 88.7..106.9
* Gym A: −4.7..25.7;29.6..50.2
* Gym B: 0.3..25.7;0.3..28.7
* Gym store: −4.3..−0.3;4..28
* North hall: u 26.3 to the corridor, v 1.7..28.6, with the Phys Ed office at 26.3..30.3;20..28.6
* Stair and lift: 26.3..32.8;29.3..35.8
* Two change rooms: 26.3..32.8;36..42.8 and 26.3..32.8;43..49.8
* Fitness room, upstairs at 4.0 m: 26.3..32.8;36..49.8
* Learning support: 33.4..38.4;29.5..39
* Guidance: 33.4..41;39.2..49.8
* Cafe passage, from the Assembly Area to the cafe door at (19.3, 59): 19.4..23.4;51.6..60
* Kitchen: −4.2..19;51.6..57.9
* Rockway Cafe: −4.2..19.2;58.1..72.2, plus the point to v 77.4
* Technology shop: −18.1..−5.3;29.1..44.9
* Robotics and electronics lab: −21.3..−5.3;45.5..51.2
* Staff room: 37.3..45.5;69..78
* Computer room: 37.3..45.9;78.2..87.2
* South block corridor: −8.1..47;96.4..99.2
* North side of that corridor, all at v 88.8..96.2: band room −8.1..8.5; choir room 8.7..16.9; four practice rooms and the instrument store 17.1..25.3; art studio with kiln closet 25.5..42; accessible washroom 42.2..46.3
* South side, all at v 99.4..106.9: science labs −8.1..2.1 and 2.3..12.5; science preparation 12.7..16.1; classrooms R1 16.3..24.5, R2 24.7..32.9 and R3 33.1..41.3; accessible washroom 41.5..46.3

That is 10 classrooms, 2 labs, the art studio, band room, choir room, shop, robotics lab and computer room, or 18 teaching spaces. Each classroom has 24 places (school), so 300 students need 12.5 rooms at once. Wing classrooms are 7.7 to 9.2 m deep, and their edges cross the wing along lines of equal v.

**Gyms.** Gym A is 30.4 × 20.6 m. Its court is 25.6 × 15.24 m, an 84 × 50 ft school court, centred at (10.5, 39.9) with its length along u and 2.4 m behind each end line. The rims are 1.60 m inside the end lines, at u −0.7 and 21.7, and 3.05 m high. Bleachers of 4 rows by 44 seats, or 176, fold out 2.4 m from the south wall between u −4 and 16. Gym B has one 18 × 9 m volleyball court centred at (13, 14.5). A folding wall 18 m wide and 6 m high joins the gyms at u 4 to 22 (place inferred). The Assembly Area reaches Gym A through a door pair centred at u 24.6 in the wall at v 50.2.

**Fitness room.** It has glass from 0.9 to 2.4 m above its floor along the Gym A side, four weight racks, six machines and a 12 m running strip (chosen to fit the 13.8 m room). The stair has 24 risers of 166.7 mm in two flights of 12, with 280 mm treads.

**Cafe.** It has 120 seats at 20 tables (chosen, near half the school in 325 m²), a serving counter in the kitchen wall, and doors to the courtyard at the point. At lunch the player buys food there, and each solid portion restores 10 health, as food does today.

**Outside doors.** They are the front pairs, the North doors at (33.6, 7.3), the cafe point, the round hall's courtyard door at (32.4, 64), the south block's west end at (−8.4, 97.8), and the curved corridor's south end at v 107.

### Music, art and history

* Band rehearsals sound in the band room in Period 1 on Monday, Wednesday and Friday. Choir sounds in the choir room in Period 4 on every school day (days chosen, so a visitor can plan to hear both). Rehearsals stop, restart and include mistakes. Use music written for the game or out of copyright.
* Rehearsal sound is 25 dB lower through closed doors (chosen, a normal solid-door reduction) and fades along the hall. Until student figures exist, close the blinds of a sounding room, so an empty room never appears to play.
* The curved corridor has 24 framed works, one about every 4 m, and the Assembly Area four plinths (chosen). The art is made for the game, without student names, and changes on 1 February and 1 September.
* A history wall in the Assembly Area (chosen, because the farmhouse no longer stands) shows an original drawing of the farmhouse and barn, with the lines "Founded 1945", "A farmhouse and a barn beside the Rockway gardens" and "First school building 1954".

### School day

Times are local. The school publishes five 75-minute periods and the 9:15 start of Period 2. The rest is chosen, with 5-minute changes and a 50-minute lunch.

With minutes of the day in brackets, optional Period 1 is 7:55–9:10 (475–550), Period 2 is 9:15–10:30 (555–630), Period 3 is 10:35–11:50 (635–710), lunch is 11:50–12:40 (710–760), Period 4 is 12:40–13:55 (760–835) and Period 5 is 14:00–15:15 (840–915).

A soft 1.5 s two-note chime (chosen, to suit a small school) sounds ten times, at 475, 550, 555, 630, 635, 710, 760, 835, 840 and 915.

The office opens at 465 and closes at 975 from Monday to Thursday and 945 on Friday (school), and is closed otherwise (chosen).

School days run from 8 September 2026 (school) to 28 June 2027 (public board). Leave out weekends, 12 and 26 October, 21 December to 1 January, 3 and 15 February, 15 to 19 March, 26 and 29 March, 23 April and 24 May (all inferred from the public board). That leaves 187 days. In later years, use the same rules with that year's holidays until `school-enrolment-k12` supplies a calendar.

Chapel is in Gym A from 9:15 to 9:45 on Tuesdays and Thursdays, or 78 days. A search extract says twice a week. The days are chosen, with Thursday matching the Founders' Day service. Visitors with a pass may enter. The 176 bleacher seats and 124 loose chairs make 300 places, facing a plain lectern, a piano and a projection screen. The game writes no sermon.

### Visitors

No visitor rules were found, so these follow common Ontario practice (chosen).

1. The front and North doors always open from inside, and are locked from outside except during a public event.
2. If the office is open when the player presses the buzzer, a recorded office voice with a caption answers after 2.0 s. Both front pairs then accept the player for 8 s, once each.
3. The player receives a visitor pass, the credential `rockway-visitor`. It lasts until 15:15, or until the player has been outside for more than 60 s. The courtyard counts as inside.
4. The pass opens the front hall, Assembly Area, corridors, library, North hall, courtyard, and Gym A during chapel. It opens the cafe only at lunch.
5. Classrooms, labs, music rooms, shop, studio, kitchen, change rooms, the fitness room and staff rooms stay locked to visitors. All but the change rooms, washrooms and staff room have door glass.
6. At 15:15 the pass ends. After 60 s a notice and the office voice ask the player to leave.
7. If the office is closed, the buzzer lights red for 3 s and a notice shows the next opening.

The grounds are always open, because the map shows no gate.

### Public events

* **Family Welcome Night:** 17 September 2026 (school), 18:30–20:00 (chosen), in the hall, Assembly Area and library.
* **Discover Rockway:** 5 November 2026, 19:00–20:30 (school; end chosen), in the hall, Assembly Area and corridors.
* **Christmas Concert:** 8 December 2026, 19:00–20:30 (school; end inferred), in Gym A and the Assembly Area (inferred).
* **Women's drop-in volleyball:** 7 February 2027, 14:00–16:00 (school), in the North hall and Gym B (chosen).
* **Founders' Day chapel and tea:** 11 February 2027 (school), 9:15–10:45 as in 2026, in Gym A, then the Assembly Area at 10:00.
* **Visual Arts Exhibition:** 13 April 2027, 19:00–20:30, in the Assembly Area, corridor and art studio. The 2026 date was 14 April (same Tuesday chosen).
* **Spring Concert:** 20 April 2027, 19:00–20:30, in Gym A and the Assembly Area. The 2026 date was 21 April (same Tuesday chosen).

The North doors open 30 minutes before each event, without a pass, and close to new visitors at its end. For a concert, Gym A has a 9.6 × 4.8 m stage 0.6 m high at its west end and the same 300 places. A concert plays four pieces, with the band first and the choir second. Without residents, a concert does not play and the notice reads "CONCERT TONIGHT, DOORS NORTH".

The food drive runs from 1 to 11 December (dates chosen, before the holidays), or nine school days in 2026. Thirty boxes arrive each school day at 8:00, up to 270. At 112 items a box that is 30,240, matching the published "over 30,000". They stand against the east wall of the round hall and leave at 16:00 on 11 December. The player can add a carried food item, and the office voice says thank you.

### People

Students and staff come only from the shared resident system. This item only offers places: 24 per classroom and lab, 40 in the band room, 30 in the choir room, 24 in the studio, 20 in the shop and robotics lab, 40 in the library, 120 in the cafe and 300 in Gym A. All but the 24 are chosen from room sizes. Today nobody can appear or be spoken to here, because `src/crowd.ts` picks people only from its own walks, routes, seats, map rooms and encounters. `school-children-and-teachers` must add a source with numeric city IDs. Then the nearest 36 residents may be drawn at the school on a laptop and 14 on a phone, chosen to stay inside the game's limits of 43 and 26, less the household members it reserves.

For later items, `profile()` gives 280 to 300 students in grades 7 to 12, 40 percent from Mennonite homes, 15 percent international, and the rest of many faiths or none.

### Lights

Times and levels are chosen from the office hours and latest event. On school days the classrooms, studio, music rooms and library are lit to 500 lux from 7:45 to 15:30. The gyms are lit to 500 lux from 7:45 to 17:00 and during events. Corridors, front hall and Assembly Area are lit from 7:00 to 22:00, then one light in four. Lights over the recess and North doors are on when the Sun is below the horizon.

## States and edge cases

* **Outside the loaded map.** Normal players see nothing here until streaming reports both building cells as `covered`. The school never moves the map edge. On the test page a site bench supplies ground and answers `session.supported`, because `src/main.ts` skips movement, the clock and feature updates on unloaded ground.
* **Partly loaded map.** Show the building only when both its cells and their ground are ready. Show grounds objects by cell, and hide whole objects, never half of one.
* **Late or failed files.** These rules cover files, not setup errors, which stop the game. Load the shell first, then the front, then rooms. If a room model fails, keep its walls and floor, lock its door and retry once after 10 s (chosen, so a short network fault heals). If the shell fails, keep what the general city shows. Drop results of cancelled requests.
* **Player in the way of a door or moving wall.** Leaves, folding wall and bleachers stop 0.05 m from a body, never push it and try again after 1 s. Locking waits for a clear doorway.
* **Player inside at closing or reload.** Doors always open from inside. The game restores the player's place today only in custody or while carrying books inside the walk circle, so a reload begins at the usual start. On the bench, the test object returns the player to the same spot when its floor is ready, or to (66, 47.8) if that room failed.
* **A cell unloads.** Keep the building's cells loaded while a player or a carried object is inside.
* **Vehicles.** The bank and stair stop cars reaching the front doors, and no door fits a car. Shared damage rules cover a car hitting a wall.
* **Buzzer interrupted.** A second press during the answer does nothing, and a press while the doors are released restarts the 8 s once. If the clock jumps past closing during the answer, show the closed notice instead.
* **Chimes, music and events during a clock jump.** After a jump of more than 5 s (chosen, above any normal frame), play nothing old and set the state for the new time. Joining a concert part way starts the current piece at its beginning.
* **Daylight saving.** Use local minutes from the game clock, so 9:15 stays 9:15 on 1 November 2026 and 14 March 2027.
* **Closure.** Chimes and rehearsals stop, the pass becomes exit only and that evening's event is cancelled. If the closure is withdrawn, chimes resume but the event stays cancelled.
* **Overlapping rules.** During chapel the library and classrooms offer no places. An event decides access to the rooms it lists, and the pass decides for all others.
* **Power failure.** Chimes, lift and room lights stop. Exit lights stay on for 30 minutes (chosen, a common emergency supply). Doors release from inside, the buzzer is dead and the lift lets people out at the nearest floor. Solar panels shut off with the grid.
* **Fire alarm.** The shared alarm system opens exit routes. Until it ends, this item plays no chimes or music and gives no passes.
* **Damage.** The shared damage system owns broken glass, brick, doors and panels. A broken door can be walked through but grants no permission. When a pane breaks, this item changes its sound surface to `opening`. Rain does not enter it, because the roof map works only from above.
* **Weather.** The recess is dry. Snow covers roofs, panels, hedges, picnic tables and the stair. Ice changes grip only once `ice-and-snow-footing` exists.
* **Seasons.** Trees and grass follow the season service. Hedges are evergreen, and the shrubs by the stair are bare from November to April.
* **Harm.** This item adds no action for hurting students. If a shared system reports danger, residents flee and staff lock classrooms.
* **Saves.** Save the pass and its end time, the folding wall and bleacher positions, food given by the player and cancelled event dates. Other systems save damage, closures, residents and moved objects. A save with no school data starts with no pass, the wall closed and the bleachers folded.
* **Two requests at once.** Every change carries a version number, and an old number is refused.

## Interfaces

### What this item provides

Code goes in `src/things/rockway-mennonite-collegiate/`, tools and Blender sources in `tools/things/rockway-mennonite-collegiate/`, and exports in `public/assets/things/rockway-mennonite-collegiate/`. The service name is `rockway-mennonite-collegiate`. No wishlist item depends on this one.

* `plan()` returns the outline, blocks, floors, rooms, stairs, openings, panels and the source of each. It loads nothing.
* `rooms(filter)` and `room(id)` return polygon, floor height, ceiling, doors, windows, use and places. IDs are fixed, such as `wing-n1` and `south-band`.
* `period(at)` returns the day type, period, next chime, chapel state and event.
* `profile()` returns the student numbers above.
* `visitor(actor)` returns the pass state. `ring(actor)` presses the buzzer and returns `answered`, `busy` or `closed`.
* `portals()` returns every door's register portal, floor and clear width for `navigation`.
* `stage(plan, signal)` returns a ticket with `ready`, `publish`, `rollback` and `dispose`.
* `subscribe(listener)` reports `ready`, `period`, `chime`, `pass`, `event`, `failed` and `released`, and returns its own stop function. Catch each listener's error by itself.
* A test object, `window.rockwayQA`, exists only on localhost with `?qa`. It offers `place(u, v, y, yaw, pitch)`, `camera(view)`, `cross(from, to)`, `ring`, `close`, `lights`, `power`, `cover`, `breakPart`, `fold(part, open)`, `sounds()`, `failFile`, `holdFile` and `detail(level)`. `registerCapture` cannot carry these, because its adapters have only `prepare`, `ready`, `target`, `observe` and `dispose`. A case holds the clock still, so `cross` calls the clock's `skip` to `from`, which releases that hold, then runs 1/60 s steps to `to`. The clock only moves forward. `sounds()` lists each playing source with its room and level.

Unknown IDs throw in tests and return nothing in the live game.

### What this item uses from installed items

* **Landmark register.** Milestone 1 corrects this school's record. Today it has only the grounds way, no storeys, one entrance guessed at (6384.26, 3904.45), inferred hours of 8:30 to 15:00, and one zone. That zone's ID is `public` but its kind is `conditional`, and the register calls a place open only through a zone of kind `public`, so this school is never open. Change its source in [city.mjs](../../tools/things/landmark-register/city.mjs) and rebuild the catalogue. `expand` makes one part per record and `hours()` always writes empty `exceptions`, so support several parts and dated exceptions. Add building ways 172548601 with levels 0 and 1 and 172548600 with level 0, the front door at (6350.04, 3826.94), the North doors at (6338.40, 3779.99) and the sourced office hours. A zone has one level and one support, and a portal name is unique in a place, so these six zones each have a portal of the same name, except that `hall` uses `front`:
  * `hall`, public, way 172548601, level 0
  * `school` and `school-south`, conditional on service `rockway-visitor`, one per way
  * `staff`, `staff-south` and `staff-up`, staff only, role teacher, with `staff-up` on level 1
* When `access` allows `front`, the office will answer, but no door is unlocked. Conditional portals are refused outside office hours, so this item's event table decides then. Staff portals are refused until a resident is on duty.
* `attach` adds public events as service `rockway-events` with route `north`: an empty week plus `exceptions` for the date, a version above the last, and a second binding with no route. `approaches()` gives the front door unless a binding names a numeric entrance node, which the North doors lack, so directions come from this item's `portals()`.
* `change(producer, serial, expected, operation)` is only for a closure that starts now. The producer is this item's name, the next serial is the saved count plus 1, and `expected` is the whole register's `persistence().revision`. An identical repeat returns `duplicate`, and a different one `conflict`. A withdrawal is a `clear` of the closure's revision under the next serial.
* **Asset pipeline** builds `shell`, `front-kit` and the several models of `room-kit` and `grounds-kit`, each with its own manifest, using `asset.mjs build|check|review`. `readAsset` throws above a class limit. At levels 0, 1 and 2 a `section` may have 32,000, 8,000 and 2,000 triangles, and a `prop` a quarter of each. Load with `loadLevel(asset, variant, level, signal)`.
* **Material library** supplies brick, shingles, metal, glass, concrete, wood and floors through `openMaterials` and `bind`. Add missing colours with `registerFinish`.
* **Level of detail** supplies `registerPart`, `registerOpening`, `prepareViews`, `select` and `visibleRooms`. It calls an opening's `prepare` on every render within 74 m, so `prepare` must be safe to repeat and must load its own rooms. It does not promise that a room is ready by 60 m, so this item closes the blinds of a room that is not. `prepareViews` prepares every part in the game and fails if one fails.
* **World streaming** takes a layer through `register`, which throws while a move is pending. Its `stage` runs only for `covered` pages. If a layer's `stage` throws or is slow, the whole area move fails or waits. The school's `stage` must return at once, never throw and load files outside itself.
* **Game clock** supplies `subscribe`, `registerSchedule`, `boundary` and `skip`. **Save state** keeps what this item's own `save()` returns, with its version and `accepts`.
* **Exterior-door-family** supplies the front and North pairs through `bind`, as stock `lobby`. `schedule` locks them. `grant(key, actor, 1, until)` lets one actor open one pair from outside once, so the release grants both pairs. `until` is in seconds on the door bank's time, not the game clock. The powered pair takes 3 s to open, holds for 5 s and takes 3.4 s to close. None of the family's five paints is teal, and lobby frames are fixed aluminium. **Door-handling** moves the leaves. Its `access` holds one policy for the whole game, so do not call it.
* **Player body.** `player-controller` finds upstairs floors from solver bodies, so make floors, stairs and walls with `registerBody` in static mode, as `interior-shell-kit` does. Its step limit is 0.2 m. `phys.blocked`, `phys.height` and the camera arm do not read those bodies.
* **Indoors.** The game counts a player as indoors only in a `rooms.active` layout from the map plan, which this school lacks, so light, exposure, rain sound, camera, ceiling and lift control would all act as outdoors. This item supplies its room lights, lift control and an echo zone through audio's `profile`, and adds a hook in `interiors.ts` that lets `rooms.active` report its rooms.
* **Rain** is blocked by a roof map drawn only from the groups listed in `main.ts`. Add the school's group, or rain falls through every ceiling.
* **Interior-shell-kit** makes only house walls, with doors up to 0.82 m wide, and room-plates covers only campus buildings. School walls, inside doors, lift, folding wall, bleachers and room signs therefore belong to `room-kit`.
* **Events-calendar** can only amend sessions that already exist, so this item holds its own event table and offers it through `period`.
* **Localized-text-system** has a fixed list of keys, so add each notice there. **Voice-pipeline** connects only the consumers in `consumers.ts`, so add this item with route `pa`, a `service:` speaker and recorded lines. **Subtitles-and-captions** has no music category, so music uses `other`. **Audio-system** plays rehearsals and concerts through `register`.
* **Food-and-drink-items** also has a fixed `consumers` list. Add this item and its counter, and the existing eating path does the rest.
* **Navigation** takes routes through `registerNetwork`, once per owner, and doors through `registerGate`. **Damage-model** takes each pane as kind `glass` and each panel as kind `fixture` through `registerPart`. A kind it does not know is refused.
* **Resident-model, night-light-rendering, surface-weather-layer, seasonal-phenology, performance-budget and capture-harness** are used as they stand. Night lights use gate `owner`, because `automatic` follows only twilight.

List every service used in `requires`, because `ctx.get` throws for any other. A missing or cyclic requirement or a setup error stops every feature and the map, and an error in `update` releases this item. Catch every file error here.

### Items that do not exist yet

Until each exists, this school does the following.

* **landmark-interior-standard** (wishlist entry only): follow this spec's room rules, and adopt the standard later through `rooms`.
* **classroom-kit** (spec only): use simple desks and chairs from `room-kit`. Its `plan(room, evidence)` and `mount(plan, providers, signal)` replace them by room when `classroomReady` arrives.
* **city-terrain-elevation, road-network-geometry:** use bench ground and a plain Doon Road strip on the private page only.
* **surface-parking-lots, school-drop-off-loops:** flat asphalt and an empty one-way loop, with no cars.
* **teaching-lab-kit, study-space-kit:** simple lab benches and library shelves in `room-kit`.
* **building-access-and-locks:** keep the pass logic here, and pass it on later without a save change.
* **school-enrolment-k12, school-children-and-teachers:** use the school day above and leave rooms empty. Neither entry lists this school, so its builder must add it.
* **church-and-school-letter-boards, school-zone-signs-and-beacons:** the plain name sign and no beacons.
* **sports-rules, sports-equipment-physics:** courts can be walked on only.
* **rockway-gardens-and-centre, rockway-gardens, kitchener-golf-courses:** an empty view on the private page.

### Existing code that changes

* [city.mjs](../../tools/things/landmark-register/city.mjs) and the catalogue it writes, as above. `city.test.mjs` compares the output byte for byte, so rebuild its expected files. The catalogue revision and file name change, but no other place's record may.
* The walk limit needs one test-only switch that ignores the circle. [sweep.ts](../../src/things/player-controller/sweep.ts) already lets a body that is outside move where `phys.bodies.regions.ready` is true, so the bench must supply a ready region. [physics.ts](../../src/physics.ts) `move()` still holds the body inside. [travel.ts](../../src/travel.ts), [world-streaming](../../src/things/world-streaming/index.ts) with its `ground.ts`, and `placement-data` refuse outside places. [hud.ts](../../src/hud.ts) uses the circle for its edge notice and pin message. The switch must do nothing without localhost and `?qa`. Whichever of this and [Laurel Heights](laurel-heights-secondary.md) is built first adds it.
* `fit.ts`, `mechanism.ts` and `graphics.ts` in [exterior-door-family](../../src/things/exterior-door-family/fit.ts) need a teal paint, a wider paint range and a painted lobby frame. Existing doors must keep their look.
* `main.ts` needs the school in the roof-map groups, and `interiors.ts` the room hook. The lists in `voice-pipeline/consumers.ts`, `food-and-drink-items/coverage.ts` and `localized-text-system/messages.ts` need this item's rows.
* Any general building or skyline part made later for the school or its outbuildings must be hidden while this version is shown, and restored if it fails.

No current map file covers this place, so no old model or saved value needs changing.

## Coverage

Brackets give milestones.

* **Independent Mennonite school:** office hours, chapel, visitor pass and events (3, 5).
* **Grades 7 to 12:** 10 classrooms, 2 labs and `profile()` (4, 5).
* **110 Doon Road, beside the Rockway gardens:** true position, front door, sign and register address (1, 2).
* **Founded in 1945 in a farmhouse:** history wall (3) and register opening date (1).
* **About 300 students of many faiths:** 300 places in Gym A and `profile()` (3, 5).
* **Strong arts and music programs:** music rooms, art studio, displays, rehearsals and concerts (4, 5).

The required counts are one joined building (1); 40 front window units, 850 solar panels plus the older strip, 6 outbuildings, 2 containers, 2 parking lots, 1 loop, 1 track and 1 ball diamond (2); 2 gyms and 1 round hall (3); and 18 teaching spaces, 4 practice rooms, 1 inside stair and 1 lift (4).

There is one school and no variants. Milestone 6 writes `coverage.json` with the state, source and confidence of every room, door, window unit, panel and outdoor part, and no missing entry.

## Art direction

### Materials

These colours are starting sRGB values, chosen from the 2009 photo and the 2022 ortho. Compare them under matching light.

* Buff brick #BDA476, 190 × 57 mm faces, 10 mm joints, with lighter bands #D3C39C, 0.85
* Pale gym wall #CFC3A4 with dark cap #3F3A35, 0.85
* Roof shingles #5A4A3E, rows 0.14 m apart, 0.95
* Flat roofs #B9C2BE pale, #8B8474 gravel and #2B2D2C dark, 0.9
* Door frames #2F7F86, painted metal, 0.5
* Railings #8DB6CB, painted pipe worn to grey at hand height, 0.45
* Window frames #3A3632, 0.5
* Solar panels #1B2430, glass with a thin silver frame, 0.15
* Concrete steps and walks #B4AEA2, 0.9

The last number is roughness. It and brick size are chosen. Show moss at shingle edges, stains under downspouts, worn steps and patched asphalt. Brick courses follow the curve in wall segments no longer than 1.0 m. At a radius near 230 m, the gap between chord and curve is then 1² ÷ (8 × 230) = 0.0005 m.

### Inside

The finishes are chosen, because no interior photo could be used. Halls have pale speckled tile, white painted block and wood trim. The Assembly Area has a wood ceiling rising into the cone, a ring of lamps and a wide courtyard window. The gyms have pale maple floors with red and black lines and pads. The band room has sound panels, stands and 40 chairs. The studio has six large tables, four pottery wheels and a drying rack. The cafe has wood tables and a handwritten menu. A plain red flame, not the real logo, marks Gym A.

Faith shows in a peace poster, a quilt and a food drive notice, not bonnets, buggies or plain dress.

### Sound

The front hall has a low fan, the Assembly Area a soft echo and the gyms a long one. Outside there is light traffic and birdsong. Captions name the chime, buzzer, office voice and music.

### Detail by distance

Beyond 300 m the curved roof, gym blocks and cone must stay clear. From 300 m add the recess, 40 window units and panel rows. From 100 m add brick bands, railings, hedges, room depth and lights. Within 30 m add brick joints, shingles, handles, hinges and letters. Indoors show wall thickness, readable signs and chair legs.

Full and reduced versions must meet check 20.

### Budgets

These limits are chosen to match Laurel Heights and are not measured. Milestone 1 must measure the empty bench on both settings first.

A laptop may use 120,000 triangles in view, 40 draw calls, 1.2 ms of added frame time and 32 MiB of graphics memory. A phone may use 60,000, 20, 2.4 ms and 16 MiB.

The worst outside view shows the whole front and every roof. Its triangles, for laptop and then phone, are:

* shell 34,000 and 16,000, inside the `body` class limits of 48,000 at level 0 and 16,000 at level 1
* 7 × 24 = 168 desks at 40 and 20: 6,720 and 3,360
* library and office contents 6,000 and 3,000
* 40 window units at 120 and 60: 4,800 and 2,400
* stair and railings 8,000 and 4,000; hedges 6,000 and 3,000
* 850 panels at 12 and 2: 10,200 and 1,700
* 6 outbuildings at 600 and 250: 3,600 and 1,500

The totals are 79,320 and 34,960.

The worst inside view is the cafe: 120 chairs × 400 = 48,000, 20 tables × 500 = 10,000, the room 15,000 and the courtyard 20,000, or 93,000. On a phone it is 120 × 150 + 20 × 200 + 8,000 + 10,000 = 40,000. A classroom with 24 classroom-kit chairs at up to 2,400 each, a 10,000-triangle room and 25,000 outside takes 92,600.

Textures use BC7 on laptops and ASTC 4 × 4 on phones, both at 16 bytes per 4 × 4 block, with mipmaps. One 2048² set and three 1024² sets take 5,592,405 + 3 × 1,398,101 = 9,786,708 bytes, or 9.3 MiB. Phones use 1024² and 512² versions, about a quarter of that. The 28 artworks share one 2048² sheet of 6 × 5 cells, each 340 × 408 pixels, which adds 5.3 MiB while the player is inside, for 14.7 MiB. Draw desks, chairs, windows and panels as instances. Render the asset pipeline's approved `campus-bench` beside each kit for reference.

## Milestones

```json
[
  {"title":"True site and building shell","goal":"Build the city outline with every block and roof on a private site bench, correct the register record, and provide the capture commands for later checks."},
  {"title":"Curved front, roofs and grounds","goal":"Finish the brick front, entrance recess, stair, hedges, 850 solar panels, courtyard, outbuildings, loop, parking lots, track and ball diamond."},
  {"title":"Front door, Assembly Area, gyms and cafe","goal":"Let a player press the buzzer, receive a pass and walk the front hall, Assembly Area, curved corridor, gyms, North hall, cafe and courtyard, with working exits."},
  {"title":"Classrooms, music, art and fitness","goal":"Build the 18 teaching spaces, library, four practice rooms, displays and the upstairs fitness room, with its stair and lift and real windows."},
  {"title":"School day, rehearsals and concerts","goal":"Run chimes, visitor hours, chapel, lights, rehearsals, public events, the food drive, closures and saves from the shared clock and register."},
  {"title":"Damage, streaming and full coverage","goal":"Connect damage and weather, make detail changes invisible, show the school to all players when its map cells are covered, and finish the inventory."}
]
```

## Acceptance checks

### Common setup

None of these checks has been run or can be set up today, because nothing here is built. Positions and pixels were computed, and the first run must confirm them.

Milestone 1 provides `node tools/things/rockway-mennonite-collegiate/school.mjs check --case N --out DIR`, `rockwayQA`, the site bench and the walk-limit switch. Later milestones add the `rockwayQA` calls for what they build. The capture harness rejects every pose here, because `schema.mjs` allows only places inside the walk circle and its `settle` moves the player with `walk.go`. The new tool therefore opens its own page, reuses the harness's `prime` with the case fields `when`, `seed` and `sky`, answers `**/conditions` as `run.mjs` does, and repeats the rest of `settle`: fonts, `waterloo.set`, the shown time, pixel ratio 1, exposure and the blocked test. Run it on Ralph, the project's Apple silicon Mac mini, from localhost with `?qa`, empty saves, 1,440 × 900 pixels and scale 1. Unless a check says otherwise, use `when: "2026-10-06T13:00:00-04:00"`, a Tuesday, with `seed: 45` and clear sky. The site bench is open in every check through milestone 5.

Wait for the school's `ready` event. Call `walk.freeze()` and `walk.controls.clear()`, then `rockwayQA.place`, which must end within 0.1 m. Run 1/60 s steps with `__take.advance` until the player rests on the floor. Do not use `walk.update(0, true)` after that, because it drops the player to the ground and moves the camera. Then set the pose with `rockwayQA.camera` and call `walk.render()`. A blocked pose is an error.

Cameras have a 56° vertical field, which is 846.3 pixels of focal length. Positive pitch looks down. Eye height is 1.6 m above the floor, and the ground is −2.10 m at A and P. The camera stays at its listed pose while the player moves. In timed checks the first input comes at 3 s.

Each view gives east, height, south; yaw, pitch.

* A, player beside Doon Road, facing the front: 6394.73,−0.5,3826.21; 1.5590,0
* B, whole front and roofs, wide: 6446.05,45,3841.51; 1.4487,0.38
* C, player before the front doors: 6356.05,1.6,3827.96; 1.4032,0
* D, player in the courtyard, facing the round hall: 6300.29,1.6,3851.84; −1.1023,0
* E, player in the Assembly Area: 6337.66,1.6,3828.75; 1.4032,0
* F, Gym A, wide: 6322.88,4.5,3820.17; 0.8462,0.12
* G, player in the curved corridor, facing south: 6342.33,1.6,3834.10; 3.0254,0
* H, band room: 6297.98,1.6,3862.50; 1.0700,0
* J, art studio: 6330.97,1.6,3868.29; 1.0565,0
* K, rear of the school and track, wide: 6188.02,45,3808.01; −1.7383,0.36
* L, player facing the North doors: 6340.03,1.6,3766.78; 3.0191,0
* M, player in the cafe: 6294.02,1.6,3825.93; −2.2748,0
* N, fitness room, looking into Gym A: 6330.88,5.6,3811.88; 1.3986,0.12
* P, player on the front lawn, facing classrooms: 6367.10,−0.5,3858.58; 1.4032,0

### Checks

1. **Milestone 1, normal view A.** Within 5 pixels, require the front eave over the recess edges, (55.4, 45.4) and (56.8, 54), at pixels (813, 376) and (634, 376), and the fitness block's south corner (33.1, 50) at (766, 338). The eave is 846.3 × (3.1 + 0.5) / 41.2 = 74 pixels above the centre line at 450. The fitness block must show above the brown roof, whose inner edge is at row 354 there.

2. **Milestone 1, wide view B.** Within 6 pixels, require the eave's north end (45.8, 10.1) at (1061, 457), its south end (58.7, 107.9) at (277, 484), the cone's tip at (669, 409) and Gym B's northwest roof corner at (1039, 333). The outline area must be 5,928 m² within 5 m² and the curved front 99.4 m within 0.2 m.

3. **Milestone 1, edge case.** Reverse the outline order, plan again and require the same part IDs. Sweep a player body of 0.29 m radius around the whole wall at 0.35 m distance and require no entry except at planned doors. Lower the test ground by 1.0 m at v 107 and require no light under the wall. Run the register tests. Ways 172548601 and 172548600 must resolve to this school, with the front door at (6350.04, 3826.94) within 0.05 m. `front` must be open at 7:45 and closed at 16:15 on Tuesday 6 October, and closed at 15:45 on Friday 9 October. Every other place's record must have the same JSON as before. City buildings 2121621 and 2028087 must not appear in `plan()`.

4. **Milestone 2, normal views A, C and P.** In A, count 14 risers and three light blue railings. Pixels here may be 5 off. The bottom riser's ends must be at (757, 492) and (685, 491). In C, require the top centres of the two door pairs at (907, 355) and (533, 355), from 720 ± 846.3 × 1.35 / 6.1, and read the school name by looking up. In P, require the window-head line at room edge v 80.3 at (705, 303), and exactly four window units between it and the edge at v 71.9, at (1113, 305). Across the front, require 40 units.

5. **Milestone 2, wide views B and K.** Count 850 panels from `plan()`: 231 + 192 + 84 + 134 + 32 + 28 + 32 + 25 + 42 + 50. None may cross a roof edge, overlap another or touch a rooftop unit. In K, require the technology block's corner (−21.6, 51.5) at (646, 509) and the south ridge's west end at (1017, 456) within 6 pixels. Require six outbuildings, two containers, two lots, one loop, one track and one ball diamond.

6. **Milestone 2, edge case.** Place the player at (66, 47.8) facing the school, midway between the side railing at v 47.1 and the middle railing at v 48.5. At 3 s hold forward for 6 s. The run is 6.4 m, or 3.3 s at the normal 1.93 m/s. Require a climb of 2.10 m within 0.02 m, contact on every tread and no fall. Both railings must stop a sideways step. Then walk from the north lot to the North doors and require no single rise above 0.02 m.

7. **Milestone 3, normal views C, D and E.** Record C and D alone first. In D, require the cone's tip at (720, 342) within 5 pixels and five picnic tables in `plan()`. Then place the player at (53.7, 48.2) and press the buzzer at 3 s. Require the answer at 5.0 s, both pairs' grants open from 5.0 to 13.0 s on the door bank's time, and a pass until 15:15. Press the door button and walk through the pair at v 50.3 into the front hall. In E, require readable signs to the office, gyms and cafe, the history wall text, and a clear route 1.8 m wide.

8. **Milestone 3, wide view F and normal views L and M.** In F, require the far rim centre at (549, 394) within 6 pixels, and count four rows of 44 seats when the bleachers are out. In L, require the door top centre at (720, 407) within 5 pixels, from 846.3 × (2.284 − 1.6) / 13.3 = 43 pixels. In M, require the cafe counter and tables, and count 120 seats and 20 tables from the placed objects, because near tables hide far ones. Close the folding wall on the player and require it to stop 0.05 m clear, without moving the body.

9. **Milestone 3, edge case.** This milestone delivers the period table and pass rules, and milestone 5 adds the chimes. Use one case for each time, with its own `when`, and ring for a pass first. The pass must open the cafe at 12:00 and not at 12:45, after lunch. In a case that starts at 15:00, use `cross` over 15:14:58 to 15:15:02. The pass must end, and the player in the corridor must still be able to leave by the front door. The pass must remain after 90 s in the courtyard and end after 61 s on the front walk. Two buzzer presses in 0.5 s must give one answer. A press at 16:16 must give the closed notice with 7:45 the next morning.

10. **Milestone 4, normal views G, H, J and N.** In G, the curve or the end door must hide the corridor's far end, with no visible facets in the ceiling line. In H and J, require the band room and studio as described, with 40 chairs, six tables and four wheels among the placed objects. In N, require the far rim of Gym A at (719, 415) within 6 pixels, seen through the glass.

11. **Milestone 4, wide view A from outside.** At 18:00, turn on the classroom lights with `rockwayQA.lights`. Every front room must show its real floor, back wall and desks, and no window may show a wrong room or the outdoors behind it. Require 18 teaching spaces and four practice rooms in `rooms()`, with 24 places in each of N1 to N4, S1 to S3 and R1 to R3.

12. **Milestone 4, edge case.** Walk from the Assembly Area through the North hall and up to the fitness room. Require 24 risers and a floor at 4.00 m within 0.01 m. Send the lift up with the player inside, cut the power between floors, and require release at the nearest floor. Hold the art studio's file for 5 s, then fail it, and require a locked door and no hole throughout. Without classroom-kit, require simple desks and no error.

13. **Milestone 5, normal view E.** In a case that starts at 7:50, use `cross` from 2 s before to 2 s after each of the ten chime times in order. Require one chime each time, even at 11:50, where a period ends and lunch starts. In a case that starts at 9:00, `skip` to 13:00 must play none and set Period 4. At 8:30, `sounds()` must list the band room on Wednesday 7 October and not on Tuesday. On Tuesday 6 October the pass must open Gym A at 9:30 and not at 9:50.

14. **Milestone 5, wide views A and F.** Render A at 13:00 on 6 October and at 19:00 on 8 December 2026. At 13:00 the classrooms are lit. On concert night the front hall is lit, the classrooms are dark, the North doors open from 18:30, and F shows the stage, 176 bleacher seats and 124 chairs. With no residents, require the notice and no music, figures or error. Count school days from 8 September 2026 to 28 June 2027 and require 187, of which 78 are chapel days. On 11 December at 12:00 require 9 × 30 = 270 food boxes, and none at 16:01.

15. **Milestone 5, edge case.** Start a case at 12:00 on Tuesday 8 December and close the school with serial 1. Move time with the game clock's `skip`, and use `cross` for chimes. Require no later chime, an exit-only pass and locked North doors at 19:00. An identical serial 1 must return `duplicate`, and serial 1 with another end time `conflict`. In a second case, close at 12:00, withdraw at 13:00 with serial 2 and the register's current revision, and require the 13:55 chime but no concert, even after a reload. A reload restores the saved clock, not the case's time, so read the time first. Save with a valid pass, the folding wall open and the bleachers out, reload, and require all three before the first visible frame.

16. **Milestone 6, normal views P and A.** Break one front window in P with `rockwayQA.breakPart`, which sends the hit to the damage model. Require broken glass, outdoor sound through that opening only, and the same state after reload. With `sky: "Rain"`, require dry floors in N1, the front hall and the recess, which proves that the school is in the roof map. Break one solar panel on the south slope and require 849 whole panels. Repeat A with `sky: "Snow"`, and require snow on the roof and stair and none in the recess.

17. **Milestone 6, wide views B and K.** Turn off the site bench. `rockwayQA.cover` must stand in for streaming and answer `session.supported`, because the live service needs loaded cells two out in every direction and refuses this place. With only cell `24_14` covered, require no building and an unchanged walk limit. Cover `24_15` too, with test ground, and require the whole school in one frame. Remove the cell under the track and require whole objects to leave. `coverage.json` must hold every count in Coverage and no missing entry.

18. **Milestone 6, edge case.** Run 20 load and cancel cycles while moving between views A and D, then return to the first state. Require the starting listener, texture and mesh counts, no late object and no lost pass. Fail the shell file and require the game to continue without the school.

19. **Performance, repeated for Milestone 1, Milestone 2, Milestone 3, Milestone 4, Milestone 5 and Milestone 6.** On Ralph, register the item with `registerCost`, giving its cases, peak, resources, batches, `active`, `control` and `replay`. Wrap its work in `scope`, because only scoped processor time is counted, and graphics time is not. Call `paired(session, c, rows, owner, scene, share)` from `tools/things/performance-budget/pairs.mjs`, with a `session` callback from `school.mjs` that opens the page without `prime`, whose replaced timers would give false times. Use views A, B, D, F, H, K and M as each becomes available, and require the limits under Budgets on both settings. Ralph's phone setting does not prove a real phone.

20. **Detail, repeated for Milestone 1, Milestone 2, Milestone 3, Milestone 4, Milestone 5 and Milestone 6.** Render every available view with full detail and again with the chosen reduced detail. Require identical object masks and no colour channel more than 1 of 255 apart. Then walk from (6394.73, 3826.21) south along the sidewalk for 10 s with the camera fixed on the front door, and require the same limit in each frame.

21. **Look, for Milestone 2.** Place the 2009 photo beside an overcast render from the front lawn, with the stair and both door pairs lined up. A person must compare brick, roof depth, doors, railings and planting, and correct the bank or eave height if the photo shows a clear mismatch. Expect trees and solar panels to differ.

## Out of scope

* The Rockway gardens and centre, golf course, neighbouring buildings, Doon Road, bus stops, city streaming, terrain and the map edge belong to their own items.
* Students, teachers, class lists and drop-off traffic belong to the school items above. No real student or staff member is shown or named.
* Playable sports, welding, pottery and instruments belong to other items.
* The school musical is left out because its next date was not found.
* The 1945 farmhouse and barn no longer stand, and graduation is elsewhere.
* Real security arrangements are not researched or copied.
