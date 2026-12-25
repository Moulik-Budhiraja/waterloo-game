# Laurel Heights Secondary School

## Summary

Laurel Heights Secondary School is the three-storey public high school at 650 Laurelwood Drive, on the corner of Laurelwood Drive and Erbsville Road in the west end of Waterloo. This item builds the real building on its real outline. The player can press the front door buzzer, get a visitor pass, and visit the lobby, library, cafetorium and triple gym while real bell times run the day. The site is 4.2 km from the middle of today's map, so ordinary players see it only once the streamed city reaches it. Until then the school is built and checked on a private test page. Sources fix the outside and the list of rooms, but the room layout is inferred.

## References

All pages were read on 24 December 2026. No video was timed, and nobody visited the site.

### Place and building

* OpenStreetMap [building way 183099868](https://www.openstreetmap.org/way/183099868) gives the outline and three levels. [Grounds way 171000815](https://www.openstreetmap.org/way/171000815) gives the property edge. It also gives the grounds features, hydrants and bus stop listed below. The data is © OpenStreetMap contributors under the ODbL.
* The architect, [MSS Architects](https://www.mssarchitects.ca/portfolio/laurel-heights-secondary-school), describes three storeys, 206,000 square feet, an "urban wall" along the street, and nine clusters of five classrooms around shared learning centres. It lists the rooms on each floor.
* The architect's [interior page](https://www.mssarchitects.ca/portfolio-interiors/laurel-heights-secondary-school) shows the library.
* The [2009 panorama by Tabercil](https://commons.wikimedia.org/wiki/File:Sir_John_A._Macdonald_SS_in_Waterloo_panorama.jpg) (CC BY-SA 3.0) shows the whole street front. Heights and window positions were measured from it by fitting a camera to eight mapped corners. The fit had an average error of 0.9 pixels, so the heights are estimates good to about 0.3 m.
* [Wikipedia](https://en.wikipedia.org/wiki/Laurel_Heights_Secondary_School) gives the opening in September 2004, 19,100 m², about 1,756 students in 2025–26, the renaming in March 2022, the colours light blue, dark blue and white, and the Hurricanes team name.

### Daily life

* The school's [About page](https://lhs.wrdsb.ca/about/) confirms the corner, the opening date and about 1,700 students.
* The school's [bell times](https://lhs.wrdsb.ca/about/bell-times/) give the periods, lunch and office hours.
* The school's [2026–27 start-up notice](https://lhs.wrdsb.ca/2026/08/27/back-to-school-2026-2027-important-startup-info/) gives the first day of classes, 8 September, and the use of the front doors, lockers, "back tarmac" and main field.
* The board's [2026–27 calendar](https://www.wrdsb.ca/blog/2026/03/25/the-2026-27-school-year-calendar/) gives the breaks and the last day.
* The board's [rental hours](https://www.wrdsb.ca/community/community-use-of-schools/special-events/), [closed periods](https://www.wrdsb.ca/community/community-use-of-schools/) and [gym list](https://www.wrdsb.ca/community/community-use-of-schools/gym-locations/) cover evening use. The list names this school's triple gym.
* A school [weather notice](https://lhs.wrdsb.ca/2026/01/15/thursday-january-15-all-evening-rentals-cancelled/) shows that bad weather cancels every evening rental.
* The board's [Safe Welcome programme](https://bgd.wrdsb.ca/2014/10/10/safe-welcome-program/) describes a locked front door with a buzzer and intercom to the office. That page is from an elementary school. Using it here is inferred.

## Player experience

The player comes along Laurelwood Drive and sees a long building close to the street, with three orange-brick blocks on the left and a gold box on the right. The changeable sign by the road gives a real notice, such as the next day off.

On a school morning the front door is locked. The player presses the buzzer, hears the office answer, and walks into the lobby. The office gives a visitor pass. With it the player can look at the library, eat in the cafetorium at lunch and look down the long corridor when the bell rings and people change rooms. Classrooms stay closed to visitors but show through door glass and front windows.

On a Tuesday or Thursday evening the triple gym is open for a community booking. On a snow day the sign says the school is closed, the bells stay silent and the evening booking is cancelled. In summer the building is quiet, but the track, field and courts behind it are open to everyone.

## Behaviour and numbers

In the tables, "map" means OpenStreetMap, "photo" means estimated from the 2009 panorama, "architect" means the MSS pages, "inferred" means deduced from those, and "chosen" means a design choice with its reason given.

### Position

World positions are metres east and south from the game's origin, using `east = (lon + 80.542) × 80920` and `south = (43.47 − lat) × 111110`.

The school uses a local frame. Its origin is the building's east corner at (−4186.10, −127.40). `u` runs southwest along the street front. `v` runs northwest, into the site.

* `east = −4186.1 − 0.778825u − 0.627241v`
* `south = −127.4 + 0.627241u − 0.778825v`
* A yaw of 0.678 looks along +v, from the street at the front. −2.464 looks along −v, 2.249 along +u and −0.893 along −u.

A person on the street who faces the school sees +u on the left.

The front door is 4,208.6 m from the walk centre in [geo.ts](../../src/geo.ts), whose radius is 1,300 m. The building lies in streaming cell `-17_-1`. The grounds touch cells −18 and −17 east by −2 to 0 south. Parent all geometry to one group at the local origin, because 32-bit positions this far out have steps of about 0.0005 m, which would shimmer on thin parts.

Floor 1 is 0.00 m in the local frame. In the live world its height is the finished ground at the front door, (u 45.6, v 9.6). Walls continue 1.5 m below floor 1 (chosen, so sloping ground never shows a gap).

### Outline and heights

The outline, in order, as `u,v` (map):

39.1,76.6; −9.9,76.5; −10,68.3; −19.8,68.3; −19.8,47.4; −16.8,47.4; −16.8,35.1; −8.2,35.1; −8.2,18.7; 0,18.7; 0,0; 38.2,0; 38.3,2.5; 41.3,2.5; 41.3,3.8; 46.9,3.8; 46.9,9.6; 50.3,9.6; 50.2,2.5; 75.5,2.6; 75.5,12; 82.2,12; 82.2,2.6; 107.2,2.6; 107.2,11.9; 113.8,11.9; 113.7,2.6; 139,2.7; 139,12; 142.5,12; 142.5,20.8; 134.7,20.7; 134.7,32.4; 108.6,32.4; 108.7,43.7; 113,43.7; 113,68.7; 108.1,68.7; 108.1,72.7; 68.8,72.6; 68.8,68.7; 63.7,68.7; 63.7,63.8; 54.6,63.8; 54.6,65.6; 39.1,65.6.

Its area is 9,328 m² and its perimeter is 555.6 m.

| Block | Extent (u; v) | Storeys | Roof edge | Source |
| --- | --- | --- | --- | --- |
| Front | −8.2 to 50.25; 0 to 35.1 | 3 | 11.2 m, white frame to 12.7 m | photo |
| Northeast stair block | −8.2 to −4; from 18.7 | 2 | 9.7 m | photo |
| Classroom wing | 50.25 to 142.5; 2.6 to 32.4 | 3 | 12.7 m, roof at 12.0 m | photo |
| Gym block | −19.8 to 39.1; 35.1 to 76.6 | 1 | 9.7 m | inferred: 8.0 m clear height plus 1.7 m of roof |
| Middle | 39.1 to 68.8; from 32.4 | 2 | 8.7 m | inferred: two storeys plus 0.7 m parapet |
| Rear shops | 68.8 to 113; from 32.4 | 1 | 6.0 m | chosen: room for a vehicle hoist |

Floors are at 0, 4.0 and 8.0 m (photo). The floor plates add up as 9,328 + 2 × 2,501 (wing) + 2 × 1,837 (front) + 985 (middle) = 18,989 m². The architect's 206,000 square feet is 19,138 m², so the plan is 0.8 percent smaller. The 18,989 m² counts the openings above two-storey rooms, and the space over the northeast stair block, as floor.

### Street front

All heights are above floor 1. All rows come from the photo unless marked.

**Pods.** The three pods have northeast corners at u0 = 50.2, 82.2 and 113.7. Offsets run southwest from u0.

| Part | Offset or height |
| --- | --- |
| Orange brick | 0 to 18.1 m |
| Bronze horizontal metal strip | 18.1 to 20.6 m |
| Blank grey-brick wall with one small wall light | 20.6 to 25.3 m |
| Upper window bays, two floors | 0.6–4.1, 4.7–8.3, 8.8–12.3, 12.8–15.3 m, then a pale panel to 18.1 m |
| Ground window bays | 0.6–4.2, 4.7–8.4, 8.8–12.4, 13.0–16.6, 17.1–20.6 m |
| Ground windows | sill 0.97, transom 2.9, head 3.9 m |
| Second-floor windows | sill 4.95, head 6.4 m |
| Third-floor windows | sill 9.0, head 10.4 m |

Each floor also has one window that turns the corner at u0. That makes 3 × 2 × (4 + 1) = 30 upper groups and 3 × (5 + 1) = 18 ground groups. Pale concrete bands run under the windows. Each ground bay has one lower light that opens.

The two gaps between pods are recessed to v 12 and glazed on all floors, with corrugated silver panels at each floor edge. The same glazing closes the southwest end at u 139 to 142.5 (inferred from the outline).

**Gold volume, u 0 to 38.2 at v 0.**

| Part | Extent |
| --- | --- |
| Gold panels, bottom edge | 3.8 m southwest of the slot, 3.5 m northeast of it |
| Low top, under the glass box | 8.1 m |
| High top | 11.2 m, from u 2.3 to 29.0 |
| Glass box | u 29.0–37.4, 8.1 to 11.1 m, five panes, trim to 11.4 m, mullions at u 30.6, 32.3, 33.9 and 35.6 |
| White roof frame | u 0 to 25.7, top 12.7 m, with a leg at u 0 down to 2.9 m |
| Corner glass strip | u 0.5–2.3 |
| Tall glass slot | u 14.3–20.7, head 7.4 m |
| Ground ribbon windows | u 14.3–36.4, frosted to 0.95 m, head 3.55 m |
| Small windows in grey brick | u 1.2–2.9, 4.2–6.1 and 7.4–12.5, sill 0.8, head 2.2 m |
| Round school emblem | 1.1 m across, centred at u 37.05, 5.0 m high (height chosen, level with the name) |
| School name | two lines, u 31.3–35.8, centred at 5.3 and 4.7 m, capitals 0.33 m tall |
| Number 650 | near u 37, centred 2.4 m high, on grey brick, 0.33 m tall (chosen, to match the name and stay below the trellis in view A) |

The photo shows the former name, Sir John A. Macdonald. Use "LAUREL HEIGHTS" over "SECONDARY SCHOOL". The new letters' size and place are inferred from the old. Make the emblem a plain dark blue disc with a light blue ring, because no licence for the school's logo was found.

**Entrance.** A tall grey-brick block with slit windows fills u 38.3–41.3. The mapped canopy covers u 41.3–46.9 from v 3.8 to the door wall at v 9.6. A flat ceiling at the same height continues over the doors to u 50.2 (chosen, so both door pairs and the buzzer stay dry). The canopy underside is 3.0 m high (chosen, to sit below the second floor). The door wall is inferred. It has two pairs of white-framed glass doors centred at u 44.5 and 46.7. Each pair fills an opening 1.90 m wide and 2.284 m tall. The height is the only one the installed `lobby` door stock accepts, and the photo gives about 2.13 m for the leaf. The point called "the front door" in this spec, u 45.6, is the post between the two pairs, so a walking route must use a pair's own centre. The area under the canopy lies inside the mapped outline but is outdoors. The buzzer and intercom are at (49.6, 9.4), 1.05 m high (chosen, within easy reach from a wheelchair). An automatic-door button is beside them at the same height.

A glazed stair and exit door stand at v 18.7 between u 0 and −4.

### Forecourt

| Part | Place and size | Source |
| --- | --- | --- |
| Trellis | v −1.5 to −4.0, u 21.6 to 50, underside 3.2 m, galvanized round posts and I-beams, eight bays | photo; depth, height and bay count chosen to clear a walking person |
| Flagpole | (−0.3, −2), 9 m tall | photo; height chosen below the roof frame |
| Message sign | (37.7, −19), 2.4 m wide, blue header, two faces | photo |
| Limestone blocks | 64 in the front beds, 0.5 to 1.2 m | photo for the type; count chosen from the visible spacing |
| Round planters | 2 | photo |
| Young trees in grates | 8, between v −6 and −15 | photo for the type; count chosen |
| Bicycle racks | 6 hoops near u 52 to 58, v −6 | chosen, because no source gives the number |
| One-way lane | v −13 to −17, with a brick strip on the school side | photo |
| Bollards | 6 at v −5, u 41.85 to 49.35, 1.5 m apart, 1.0 m tall | chosen, to guard the doors and leave a clear path at u 45.6 |

The bus stop is Grand River Transit stop 4014 at (−4264.34, −34.14), served by route 13, with no shelter or bench (map). The transit items own the stop. This item only keeps the ground clear within 2 m of it.

### Rear grounds

| Part | Place (u; v) and size | Source |
| --- | --- | --- |
| Six portables | 136.1–143.7 × 44.3–54.2, 54.8–64.6 and 65.2–75.1; 143.9–151.4 × 44.3–54.3, 55.4–65.3 and 66.4–76.5 | map |
| Two asphalt basketball courts | 115–134 × 48–56.5 and 60–68.4 | map |
| Concrete steps with handrail | (115.6, 91.2) to (106.1, 117.9), 28.4 m | map |
| Wood steps | northeast side of the track, 21.5 m | map |
| Gravel track | 432.0 m around, 3.6 m wide, centred near (90, 205) | map |
| Grass field | corners (54, 249.4), (112.3, 259.6), (124.7, 158) and (67.3, 149) | map |
| Parking lots | −9..39 × 80..93; −22..14 × 115..166; −23..13 × 179..222; −22..13 × 236..290 | map |
| Two picnic tables and a waste basket | near (−4295, −164) in world metres | map |

The portables are 3.4 m tall with a door, two steps, a ramp and three windows each (chosen, using a common one-room size). Their floors are 0.6 m above ground. The map's court light tags conflict, so leave the courts unlit, like the mapped field and track.

The drop to the field is not published. Use the live ground when it exists. On the test page use a drop of 2.40 m (chosen, because the mapped flight is long but no wall is mapped). That gives 16 risers of 0.15 m, which use the whole drop, so the four flights of four have level landings between them. The steps are 3.0 m wide (chosen, for two groups to pass). The test ground falls evenly from v 92 to 118 where u is 45 or more, stays level where u is 20 or less, and blends evenly between. Bleachers and goalposts are not mapped. Two soccer goals 7.32 × 2.44 m stand at the field ends (chosen, because it is a mapped soccer field).

### Rooms

The architect gives the room types and floors. The outline and windows limit where they fit. The positions below are inferred. Walls are 0.30 m thick outside and 0.15 m inside (chosen, common sizes). Corridor ceilings are 2.8 m and room ceilings 3.0 m (chosen, leaving 1.0 m for ducts below the next floor). In the office rooms the ceiling rises to 3.6 m in the first 1 m behind the ribbon windows, because their head is at 3.55 m. In ground classrooms the glass ends at 2.9 m, and the panel above it is solid.

**Ground floor**

| Room | Extent (u; v) |
| --- | --- |
| Lobby | 41.6–50.2; 9.8–20.5 |
| Administration | 14.5–38; 0.3–2.8, and 14.5–41; 2.8–11.8 |
| Guidance and special needs | 0.3–14.2; 0.3–11.8 |
| Office corridor | 0.3–41.6; 12–14.8 |
| Cafetorium | 1–33; 15–34.8 |
| Kitchen and serving counter | 33.4–41.2; 15–20.4 |
| Main corridor | 33–134.7; 20.7–24.2. On floors 2 and 3 it starts at u 50.2 |
| Passage to stair S3, every floor | 132.5–134.5; 11.5–20.7 |
| Teaching kitchen | 33.4–38.1; 24.4–34.8 |
| Link corridor | 38.4–41.3; 24.2–35.1 |
| Cross corridor | 0.3–108; 35.1–38.1 |
| Change rooms | 0.3–34.6; 38.4–43.7 |
| Gym entrance | 34.9–38.8; 38.1–44 |
| Triple gym | 0–38.8; 44–76 |
| Gym stores | −9.7 to −0.3; 48–76 |
| Exercise and aerobics rooms | −19.5 to −10; 47.7–68 |
| Theatre | 39.4–54.3; 38.4–65.3 |
| Dance studio | 54.6–68.5; 38.4–50.2 |
| Music room | 54.6–68.5; 50.5–63.5 |
| Five technology shops | 69.1–108.1; 38.4–68.4, each 7.56 m wide |
| Shop stores | 69.1–108.1; 32.7–34.8, and 108.4–112.7; 44–68.4 |

The shops are automotive service, auto body, manufacturing, construction and horticulture, in that order from u 69.1. Five shops and four walls add up as 5 × 7.56 + 4 × 0.30 = 39.0 m. Each shop has a 3.6 × 3.6 m overhead door on the rear wall (chosen, wide enough for a van). It is this item's own closed panel, because the installed overhead doors are only 2.13 m tall. A short covered passage, 4.2 m deep, joins that wall to the outline at v 72.6.

The gym is 38.8 × 32 = 1,242 m² with 8.0 m clear height (chosen for volleyball). Two fold-up dividers make thirds of 12.93 m. The main court is 25.6 × 15.24 m, the size of an 84 × 50 ft school court, centred at (19.4, 60). Its rims are 1.60 m inside the end lines, at u 8.2 and 30.6, and 3.05 m high. Each third has an 18 × 9 m volleyball court along v.

**Second floor**

| Room | Extent (u; v) |
| --- | --- |
| Library | 0.3–29; 0.3–14.7, open to 11.2 m |
| Upper corridor | 0.3–41.6; 15–17.7 |
| Landing hall, floors 2 and 3 | 41.6–50.2; 9.8–24.2. It joins the upper corridor, S1, the lift and the main corridor |
| 330-seat hall | 3–25; 18–34.8, open to 11.2 m |
| Upper link corridor | 38.4–41.3; 17.7–35.1, then 38.4–54.3; 35.1–38.1 |
| Communication arts rooms | 25.3–38.1; 18–34.8, and 54.6–68.5; 35.1–63.5 |

The hall has 15 rows of 22 seats, or 330 (architect). Its width needs 22 × 0.55 + 2 × 1.2 = 14.5 m of 16.8 m. Its depth needs 15 × 0.95 + 6.0 of stage = 20.25 m of 22 m. Rows rise 0.15 m each, or 14 × 0.15 = 2.1 m in all. The stage is at the u 3 end.

The library's framed window has six columns and three rows (architect's photo). Put it in the end wall at u 0, v 4 to 10, from 5.0 to 8.0 m high. That place is inferred, because the photo does not say which wall it is.

**Third floor**

| Room | Extent (u; v) |
| --- | --- |
| Study room in the glass box | 29.3–38; 0.3–9 |
| Science preparation | 29.3–41; 9.3–14.7 |
| Upper corridor | 25.3–41.6; 15–17.7 |
| Two science labs | 25.3–41.3; 18–34.8 |

**Clusters.** Three pods on three floors make the architect's nine clusters. Each has five classrooms, so there are 45.

* Three front rooms, each 7.9 × 8.4 m, fill v 2.9 to 11.3.
* The learning centres fill v 11.5 to 20.5 at u 50.5–81.9, 82.5–113.4 and 114.0–132.3. Behind a recess they start at v 12.3. The first two get daylight from the recess at the pod's southwest side. The third gets it through glass beside stair S3, because the passage and the stair take its southwest end.
* The corridor fills v 20.7 to 24.2 on every floor.
* Two rear rooms fill v 24.4 to 32.2. They are 11.8 m long in the first two pods and 10.1 m in the third, where the outline is shorter.
* Each room has 30 desks (chosen, near a normal senior class). On the third floor the front rooms are science rooms with 15 two-person benches.
* Lockers line the corridor: 5 banks of 12 per cluster, 540 in all. This is a chosen part of the full number, and the wall has no space for one per student.

**Stairs and lift.** Each storey has 24 risers of 166.7 mm in two flights of 12, with 280 mm treads and 1.65 m of width (chosen, a comfortable public stair). A flight is 11 × 0.28 = 3.08 m long. Two 1.65 m landings make the stair 6.38 m long.

| Stair | Extent (u; v) |
| --- | --- |
| S1 | 41.6–45.2; 24.7–32.4 |
| S2 | 75.7–82; 24.4–32.2 |
| S3 | 134.7–142.3; 12.2–20.5 |
| S4, floors 1 and 2 | −8 to −0.2; 18.9–27 |

The lift is at u 46–48.2, v 24.7–27.1. Washrooms are at u 45.5–50, v 27.4–32.4 and u 107.4–113.6, v 24.4–32.2 on every floor. S1, S2 and S3 reach the third floor. S3 opens onto its passage through a door at u 134.6. S4 has an outside door at v 18.7 and a door from the cafetorium.

### School day

Times are local. The bell page gives all of them.

| Period | Start–end | Minutes of the day |
| --- | --- | --- |
| A | 8:20–9:35 | 500–575 |
| B | 9:40–10:55 | 580–655 |
| Lunch | 10:55–11:55 | 655–715 |
| Third class | 11:55–13:10 | 715–790 |
| Fourth class | 13:15–14:30 | 795–870 |
| Office | 7:45–15:30 | 465–930 |

The third and fourth classes, C and D, swap every week. Classes run C then D in the week of 7 September 2026 and every second week after it. The starting order is chosen, because the page does not give it.

A bell sounds at each start and end. At 10:55 and 11:55 one bell serves both. That makes 500, 575, 580, 655, 715, 790, 795 and 870, or eight bells. Each is a 2.5 s tone (chosen, long enough to notice). It plays from corridor speakers and one outdoor speaker at the rear.

School days run from 8 September 2026 to 28 June 2027. Leave out weekends, 12 and 26 October, 21 December to 1 January, 3 and 15 February, 15 to 19 March, 26 and 29 March, 23 April and 24 May. That leaves 187 days. The staff days on 2 and 3 September and 29 and 30 June fall outside the span. In later years, use the same rules with that year's holidays until `school-enrolment-k12` supplies a calendar.

The office is closed on days that are not school days (chosen, because no summer or holiday office hours were found).

### Visitors

1. The front doors are locked from outside at all times except during a community booking. They always open from inside.
2. The player presses the buzzer. If the office is open, a recorded intercom voice with a caption answers after 2.0 s (chosen, as a short human delay). The lock then releases for 8 s (chosen, enough to cross 3 m with a door).
3. The player receives a visitor pass, which names the credential `school-visitor`. It lasts until 14:30, or until the player leaves the building for more than 60 s (chosen, so stepping out to look back does not cancel it).
4. The pass opens the lobby, office corridor, library, main corridor on every floor, stairs and lift. It opens the cafetorium only at lunch.
5. Classrooms, labs, shops, change rooms, the kitchen and staff rooms stay locked to visitors.
6. At 14:30 the pass ends. The player may finish leaving. After 60 s a notice and the intercom ask the player to leave through the front door. No staff resident exists today. When `school-children-and-teachers` supplies one with a numeric city ID in `crowd.selected`, that person may ask instead. Doors never trap anyone.
7. If the office is closed, the buzzer lights red for 3 s and a short notice shows the next opening from the register.

The grounds are open at all times, because the map has no gate and no closing time was found.

### Evenings and closures

* The gym has a community booking on Tuesday and Thursday from 19:00 to 21:00 on school days (chosen inside the published 19:00–22:30, at the published two-hour minimum). Real bookings may replace it later, including weekends from 8:00 to 22:30. That needs a new hook in `events-calendar`, whose `register` can only amend sessions that already exist.
* There are no bookings from 8 to 21 September, in the December break, or on holidays and long weekends.
* During a booking the front doors, lobby, main and cross corridors, gym entrance and gym are open. A folding gate closes the main corridor at u 52.
* A weather closure, or any closure of the school, also cancels that evening's booking.

### People

Student and staff people come only from the shared resident system. This item never makes copies to fill a room. It offers places: 30 per classroom, 240 in the cafetorium, 330 in the hall, 60 in the library and 36 in the gym. All but the hall's number are chosen from room sizes. At most 36 residents are drawn at once at the school on a laptop and 14 on a phone. Both limits are chosen to stay inside the whole game's limits of 43 and 26 people in `src/crowd.ts`. When more residents are present, the nearest are drawn, and those behind walls never use a place in the limit.

### Lights

| Area | On when |
| --- | --- |
| Classrooms and learning centres | 7:45 to 15:30 on school days, 500 lux at desks |
| Corridors | 7:00 to 22:45 on school days, then one light in four |
| Lobby and gym | School day and bookings, gym 500 lux |
| Library, cafetorium, office | 7:45 to 15:30 on school days |
| Outside wall lights and entrance canopy | Sun below the horizon |
| Message sign | Sun below the horizon, off at 23:00 |

The times and light levels are chosen from the office hours and the latest rental hour.

## States and edge cases

* **Outside the loaded map.** Normal players see nothing here until the streaming service reports every building cell as `covered`. The school never moves the map edge. On the private test page a site bench supplies ground and lets the player stand there. It must also answer `session.supported`, because `src/main.ts` skips movement, the clock and every feature update while the ground around the player is not loaded.
* **Partly loaded map.** Show the building only when its own cell and all ground under it are ready. Show rear grounds cell by cell. A missing cell hides a whole object, never half of one.
* **Late or failed files.** Load the shell first, then the front details, then rooms. If a room model fails, keep its walls, floor and closed door, lock the door and retry once after 10 s (chosen, so a short network fault heals). If the shell fails, keep whatever the general city shows there. Drop a result that arrives after its request was cancelled.
* **Player in the way of a door.** A leaf stops at 0.05 m from a body and tries again after 1 s. Locking waits until the doorway is clear. Both bodies, the walking player and any vehicle, use the same check.
* **Player inside at closing.** The player keeps the right to leave. No door between the player and the front exit locks from the inside. The game does not save the player's place today, so a reload starts at the game's usual start. On the bench, the test object puts the player back at the same spot when the floor is ready, or at (45.6, −12) outside the doors if that room failed. A later item that saves the player's place must use the same rule.
* **Player on an upper floor when a cell unloads.** Keep the building's cell loaded while a player or a carried object is inside.
* **Vehicles.** Bollards at the front stop cars on the forecourt. A car that breaks through hits the wall under the shared damage rules. Cars do not fit through the front doors. The five shop doors stay closed to vehicles from outside, but accept one if a later item opens them.
* **Buzzer pressed twice.** A second press while the office is answering does nothing. A press while the door is released restarts the 8 s once.
* **Buzzer during a clock jump.** If the clock jumps past the office's closing time while it is answering, cancel the call and show the closed notice.
* **Bells during a clock jump.** Play no old bells. Set the period for the new time. A jump of more than 5 s counts as a jump (chosen, above any normal frame).
* **Daylight saving.** Use local minutes from the game clock, so 8:20 stays 8:20 on 1 November 2026 and 14 March 2027.
* **Closure during the school day.** Bells stop. Residents leave by their own system. The visitor pass changes to exit only.
* **Closure withdrawn.** The next unplayed bell sounds. A cancelled booking does not come back that evening.
* **Power failure.** Bells, sign, lift and room lights stop. Exit lights stay on for 30 minutes (chosen as a common emergency supply). Front doors release from inside. The buzzer does not answer. A person in the lift is let out at the nearest floor.
* **Fire alarm.** The shared alarm system opens exit routes. This item silences bells and stops giving passes until the alarm ends.
* **Damage.** The shared damage system owns broken glass, bricks and doors. A broken door counts as open for walking but does not grant permission. When a pane breaks, this item changes its audio surface to `opening`, so sound enters. Rain through a broken window is left out, because today's rain is only blocked from above.
* **Weather.** Rain and snow pass through the open trellis. The entrance canopy is dry. Snow collects on the trellis beams, stone blocks, portables and roof frame. The gravel track gets puddles. Ice on the steps changes grip only when the missing `ice-and-snow-footing` item exists.
* **Seasons.** Front trees and grass follow the season service. The planters are empty from November to April (chosen, for the frost season).
* **Harm.** This item adds no action for hurting or frightening students. If a shared system reports danger, residents flee and staff lock classroom doors. No special reward, score or scene follows.
* **Saves.** Save the visitor pass, its end time, the gym divider positions and the date of a cancelled booking, because the register does not list past closures. Damage, closures, residents and moved objects are saved by their own systems. A save with no school data starts with no pass and dividers up.
* **Two requests at once.** Every change to the building carries a version number. A change with an old number is refused, and the caller can ask again.

## Interfaces

### What this item provides

Code goes in `src/things/laurel-heights-secondary/`, tools and Blender sources in `tools/things/laurel-heights-secondary/`, and exports in `public/assets/things/laurel-heights-secondary/`. The service name is `laurel-heights-secondary`.

* `plan()` returns the outline, blocks, floors, rooms, stairs, openings and the source of each. It loads nothing.
* `rooms(filter)` and `room(id)` return the polygon, floor height, ceiling, doors, windows, use and number of places. IDs are fixed, such as `p2-f3-front-1`.
* `period(at)` returns the day type, period, next bell and C/D order for an instant.
* `visitor(actor)` returns the pass state. `ring(actor)` presses the buzzer and returns `answered`, `busy` or `closed`.
* `portals()` returns every door with its register portal, floor and clear width for `navigation`.
* `stage(plan, signal)` returns a ticket with `ready`, `publish`, `rollback` and `dispose`.
* `subscribe(listener)` reports `ready`, `period`, `bell`, `pass`, `booking`, `failed` and `released`, and returns a function that stops the reports. Catch each listener's error by itself.
* A test object, `window.schoolQA`, exists only on localhost with `?qa`. It offers `place(u, v, y, yaw, pitch)`, `cross(from, to)`, `ring`, `close`, `lights`, `power`, `cover`, `breakPart`, `car`, `failFile`, `holdFile` and `detail(level)`. These cannot go through `registerCapture`, whose adapters have only `prepare`, `ready`, `target`, `observe` and `dispose`. `cross` feeds the bell and pass timers a time interval, because a case fixes the clock.

Unknown IDs throw an error in tests and return nothing in the live game.

### What this item uses from installed items

* **Landmark register.** Milestone 1 corrects this school's record. It has only the grounds way today, one entrance guessed at the grounds corner, hours of 8:30 to 15:00 and no public area. Because of that, the register can never say the school is open. Change the source for this one school in [city.mjs](../../tools/things/landmark-register/city.mjs) and rebuild the catalogue. Its `expand` step makes one part per record, so it needs support for a second one. Add building way 183099868 with levels 0, 1 and 2, the front door at (−4227.64, −106.27), weekday hours 465–930 with their source, and these zones. Each needs a level, a polygon and the support `way-183099868`:
  * `lobby`, public, with portal `front`
  * `school`, conditional, with portal `school` and credential `school-visitor`
  * `staff`, staff only, with portal `staff` and role teacher
* `access(…, 'front', …)` being allowed means the office will answer. It does not unlock the door by itself.
* Evening use is added with `attach`, as service `community-gym` with route `evening`. A route is open only during its window, and it needs a second binding with the same hours but no route.
* Holidays, breaks and staff days are empty lists by date in the record's `hours.exceptions`, and in the evening binding's hours. `change` is only for a closure that starts now. Its producer must be `laurel-heights-secondary`, with serials 1, 2, 3 in order. Sending one serial again returns `duplicate`. A withdrawal is a `clear` of the closure's revision, under the next serial.
* **Asset pipeline** builds `shell`, `front-kit`, `room-kit` and `grounds-kit` with `asset.mjs build|check|review` and loads them with `readAsset` and `loadLevel`.
* **Material library** supplies brick, metal, glass, concrete and floors through `openMaterials` and `bind`. Add missing colours with `registerFinish`.
* **Level of detail** supplies `registerPart`, `registerOpening`, `prepareViews`, `select` and `visibleRooms`. Rooms behind glass are requested at 74 m and ready by 60 m. `visibleRooms` returns floor numbers, so each opening's `prepare` must load its own rooms.
* **World streaming** gives each loaded page a `covered` flag, through a layer added with `register`. **Game clock** supplies local time and edges. **Save state** stores the pass.
* **Exterior-door-family** supplies the front pairs through `bind`. `schedule` locks them, `grant(key, actor, 1, until)` is the 8 s release, and the inside always opens. **Door-handling** moves them. Its `access` holds one policy for the whole game, so do not call it.
* **Interior-shell-kit** makes only house walls of plaster or drywall, with doors up to 0.82 m wide. School walls, inside doors, the lift and the folding gate therefore belong to `room-kit`. Room-plates covers campus buildings only, so room signs do too.
* **Localized-text-system, voice-pipeline and subtitles-and-captions** supply notices, the office voice and captions.
* **Navigation** takes routes through `registerNetwork` and doors through `registerGate`. **Damage-model** takes each pane through `registerPart`.
* **Resident-model, night-light-rendering, audio-system, surface-weather-layer, performance-budget and capture-harness** are used as they stand.

List in `requires` only the installed items that are used. A missing required item, or an error during setup, stops the game host. Catch every file error inside this item.

### Items that do not exist yet

| Item | What this school needs from it | Until it exists |
| --- | --- | --- |
| landmark-interior-standard (wishlist entry only) | shared rules for room detail, signs, exits and closed doors | use the room rules in this spec; adopt the standard through `rooms` |
| city-terrain-elevation, road-network-geometry | real ground and the two roads | bench ground and two plain road strips on the private page only |
| surface-parking-lots | cars, lines and lot surfaces | flat asphalt with no cars |
| classroom-kit, study-space-kit, teaching-lab-kit, lecture-hall-kit | furniture | simple desks, shelves, benches and seats in `room-kit` |
| building-access-and-locks | shared pass and lock rules | the pass logic in this item, passed on later without a save change |
| school-enrolment-k12 | student list, calendar, bells and absences | the tables above; rooms stay empty |
| school-children-and-teachers | people walking in, classes and teachers | no student groups |
| school-drop-off-loops, school-buses | lane use and buses | an empty one-way lane |
| school-zone-signs-and-beacons | roadside school signs | none |
| flagpoles, park-sports-fixtures | flag movement, hoops and goals | a still flag and simple fixed models |
| sports-rules, sports-equipment-physics | playable games in the gym and on the courts | courts can be walked on only |
| laurelwood-commons | the plaza across Erbsville Road | an empty view on the private page |

The wishlist entry `laurelwood-commons` owns the plaza and everything inside it. This item offers the lunch period through `period`, so that item can expect students then.

### Existing code that changes

* [city.mjs](../../tools/things/landmark-register/city.mjs) and the catalogue it writes, as described above. Its tests need this school's new values. No other place's record may change, though the catalogue's revision, file name and digests will.
* The walk limit needs one test-only switch that ignores the circle. [physics.ts](../../src/physics.ts) and [sweep.ts](../../src/things/player-controller/sweep.ts) stop the body. [travel.ts](../../src/travel.ts), [world-streaming](../../src/things/world-streaming/index.ts) with its `ground.ts`, and the `placement-data` service refuse outside places. [hud.ts](../../src/hud.ts) only draws the edge. The switch must have no effect without localhost and `?qa`. If a map-edge item has already moved the limit, use its switch.
* Any general building or skyline part made later for way 183099868 or the portables must be hidden while this version is shown and restored if it fails.

No current map file covers this place, so there is no old model to replace and no saved value to convert.

## Coverage

The want line is "The 2004 public high school at 650 Laurelwood Drive in the west end beside Laurelwood Commons."

| Part of the want | How it is met | Milestone |
| --- | --- | --- |
| 2004 | Original building form and materials; opening date in the register and on the lobby plaque | 1, 3 |
| Public high school | Board operation, bells, visitor rules, rooms and community use | 3, 4, 5 |
| 650 Laurelwood Drive | True position, front door, number and register address | 1, 2 |
| West end | Real cells and roads, shown when the streamed map reaches them | 1, 6 |
| Beside Laurelwood Commons | Correct bearing across Erbsville Road and a lunch hook; the plaza is its own item | 5, 6 |

| Real thing | Required count | Milestone |
| --- | --- | --- |
| Building and mapped blocks | 1 building, 6 blocks | 1 |
| Pods and front window groups | 3 pods, 48 groups | 1, 2 |
| Portables | 6 | 2 |
| Courts, track, field | 2, 1, 1 | 2 |
| Parking lots | 4 | 2 |
| Classrooms and learning centres | 45 and 9 | 4 |
| Technology shops | 5 | 4 |
| Hall seats | 330 | 4 |
| Gym thirds | 3 | 3 |
| Stairs and lifts | 4 and 1 | 3, 4 |

Milestone 6 writes `coverage.json` with every room, door, window group and outdoor part, its state, its source and its confidence. It must have no missing entry.

## Art direction

### Overall look

The school should look like a clean, slightly worn public building from 2004, broad and plain, with strong blocks of colour. Avoid a shiny new-campus look.

### Materials

These colours are starting sRGB values, chosen from the 2009 photo under an overcast sky. Compare them with the photo under the same light first.

| Material | Colour | Finish |
| --- | --- | --- |
| Orange brick | #A9623F | 190 × 57 mm faces, 10 mm joints, roughness 0.85 |
| Grey brick | #85827C | same size, roughness 0.85 |
| Gold metal panels | #B08A3C | flat panels about 1.2 × 0.6 m with thin joints, roughness 0.45 |
| Bronze metal strips | #4B4038 | horizontal ribs 0.15 m apart, roughness 0.5 |
| Silver corrugated panels | #A9ADAE | roughness 0.4 |
| White roof frame and doors | #E4E5E1 | painted metal, roughness 0.5 |
| Pale concrete bands | #C3BDB0 | roughness 0.9 |
| Trellis | #9A9FA0 | galvanized, roughness 0.55 |
| Window glass | light green-grey | clear, with real rooms behind |

Panel sizes, brick sizes and roughness are chosen from common products. Age shows as streaks under sills, dull gold near the ground and worn door pulls. Brick courses turn corners unbroken.

### Library

Follow the architect's photo closely: a tall white room with stepped ceiling panels, white cylinder lamps, thin light strips and pale wood slats. The floor has a beige path beside dark speckled carpet. Shelves are maple, tables have chrome legs, and chairs are bright blue plastic. Add a wood service desk and a hanging "NEWSPAPERS" sign. The end wall has staggered off-white panels around a bronze-framed window.

### Other rooms

No photos of the other rooms were found. Keep them plain: white painted block, pale speckled floor tile, grey ceiling grid, light blue lockers and dark blue doors. The two blues come from the school's colours. The gym has a pale maple floor, blue wall pads and white roof steel. Shops have sealed concrete floors. Classroom walls carry a whiteboard, a clock and subject posters made for the game. Use no student names, faces or work.

### Outdoor signs

The message sign shows two or three lines of black letters on white. Use this list by priority:

1. "SCHOOL CLOSED TODAY" during a closure
2. "NO CLASSES" and the date, on the last school day before a day off
3. "WELCOME BACK / SEPTEMBER 8" from 1 to 8 September 2026
4. "GYM OPEN 7 PM" on a booking day
5. "DARE TO BELIEVE", from the school's own motto, at other times

The present sign's shape was not checked, so its form is inferred from 2009.

### Sound

The bell is one electronic tone with soft corridor echo. Give the lobby a low fan sound, the cafetorium a hard room echo and the gym a long one. Outside, traffic from the two roads leads. Voices come only from residents present. Captions name the bell, the buzzer and the office voice.

### Detail by distance

| Distance | Must remain clear |
| --- | --- |
| Over 300 m | Three orange pods, gold end, white frame, correct roof line |
| 100 to 300 m | All window groups, glass box, trellis, recesses |
| 30 to 100 m | Mullions, sign, name, room depth, light and blinds |
| Under 30 m | Brick joints, panel edges, handles, hinges, letters |
| Indoors | Real thickness at frames, readable signs, desks with legs |

Changes of detail must not be seen. The full and reduced versions may differ by at most 1 of 255 in any colour channel, with the same object outline.

### Budgets

These are design limits, not measurements.

| Limit | Laptop | Phone |
| --- | --- | --- |
| Triangles in view | 120,000 | 60,000 |
| Draw calls | 40 | 20 |
| Added frame time | 1.2 ms | 2.4 ms |
| Graphics memory | 32 MiB | 16 MiB |

They are chosen just above the Barrel Yards tower limits, because this school also has visible furnished rooms.

The worst street view has all 27 front classrooms in sight. That is 27 × 30 = 810 desks. At 40 triangles each they take 32,400. The shell takes 40,000, the 64 stones 64 × 150 = 9,600, and trellis and signs 8,000. The total is 90,000. On a phone it is 810 × 20 + 24,000 + 64 × 60 + 6,000 = 50,040.

The worst classroom view has 30 full desks at 1,200 triangles, a 10,000-triangle room and 25,000 outside, or 71,000.

Textures use BC7 on laptops and ASTC 4 × 4 on phones, both at 16 bytes per 4 × 4 block, with mipmaps. One 2048² set takes 5,592,405 bytes and three 1024² sets take 3 × 1,398,101. The total is 9,786,708 bytes, or 9.3 MiB. Phones use 1024² and 512² versions, about a quarter of that. Desks, lockers, windows and stones are drawn as repeated instances.

## Milestones

```json
[
  {"title":"True site and building shell","goal":"Build the exact mapped shell with all blocks, floors, roofs and front openings on a private site bench, correct the landmark register record, and provide the capture commands for every later check."},
  {"title":"Street front and grounds","goal":"Finish the pods, gold volume, entrance, name, trellis, forecourt and sign, and build the six portables, two courts, steps, track, field and four parking lots."},
  {"title":"Front door and ground floor","goal":"Let a player press the buzzer, receive a pass and walk through the lobby, office corridor, cafetorium, main corridor, ground-floor stairs and triple gym, with working exits."},
  {"title":"Upper floors, clusters and shops","goal":"Build the library, 330-seat hall, 45 classrooms in nine clusters, labs, performing arts rooms and five shops, joined by stairs and a lift and visible through real windows."},
  {"title":"The school day","goal":"Run bells, visitor hours, lights, sign notices, resident places, evening gym bookings, closures and saves from the shared clock, register and calendar."},
  {"title":"Damage, streaming and full coverage","goal":"Connect damage and weather, make every detail change invisible, show the school to all players when its map cells are covered, and finish the inventory with no missing entry."}
]
```

## Acceptance checks

### Common setup

Nobody has run these checks. Positions and pixels were worked out from the map and the numbers above, and the first run must confirm them.

Milestone 1 provides `node tools/things/laurel-heights-secondary/school.mjs check --case N --out DIR`. The capture harness rejects every pose at this site, because `schema.mjs` allows only places inside the walk circle. The new tool therefore reuses the harness's `prime` with `when`, `seed` and `sky`, and opens its own page. Run it on Ralph, the project's Apple silicon Mac mini, from localhost with `?qa`, empty saves, 1,440 × 900 pixels and scale 1. Unless a check says otherwise, use `when: "2026-10-06T13:00:00-04:00"`, a Tuesday, with `seed: 37` and clear sky. The site bench is open in every check through milestone 5.

Wait for the school's `ready` event. Call `walk.freeze()` and `walk.controls.clear()`, set the pose, then call `walk.update(0, true)` and `walk.render()`. That call updates no feature, so timed checks must use steps of 1/60 s. Player poses use `schoolQA.place`, which must end within 0.1 m. If a pose is blocked, stop with an error.

Cameras have a 56° vertical field, which is 846.3 pixels of focal length. Positive pitch looks down. Eye height is 1.6 m. In timed checks, show the normal view at 0 s, the wide view at 1 s and the edge view at 2 s. The first input comes at 3 s.

| View | Camera: east, height, south | Yaw, pitch | What it shows |
| --- | --- | --- | --- |
| A | −4196.75, 1.6, −88.01 | 0.6780, 0 | Player on the forecourt, facing the front |
| B | −4166.97, 40, −7.99 | 0.6780, 0.2804 | Whole street front, wide |
| C | −4214.09, 1.6, −89.45 | 0.6780, 0 | Player before the front doors |
| D | −4251.07, 1.6, −57.10 | 0.6780, 0 | Player before the second pod |
| E | −4319.18, 1.6, −133.21 | −1.3156, 0 | Player on the rear tarmac |
| F | −4384.78, 45, −230.61 | −2.2596, 0.2701 | Rear of the school and grounds, wide |
| G | −4316.89, 1.6, −101.67 | 2.3395, 0 | Player on a court, facing the portables |
| H | −4332.27, 1.6, −124.60 | 0.3552, 0.1328 | Top of the concrete steps |
| J | −4230.40, 1.6, −109.70 | 0.6780, 0 | Player in the lobby |
| K | −4251.77, 1.6, −151.55 | −0.8928, 0 | Player in the gym, facing a hoop |
| L | −4262.35, 6.5, −162.29 | −1.5550, 0.1460 | Gym, wide |
| M | −4212.15, 5.6, −116.70 | −0.9298, −0.0148 | Player in the library, facing the framed window |
| N | −4220.57, 7.7, −133.53 | −0.8928, 0.1342 | Back row of the hall |
| P | −4235.08, 5.6, −100.53 | −2.4636, 0.0290 | Second-floor classroom, facing the street |
| Q | −4246.88, 1.6, −107.21 | 2.2488, 0 | Player in the long main corridor |

### Checks

1. **Milestone 1, normal view A.** The first pod's near corner (50.2, 2.5) must stand 26.5 m ahead. Require its roof edge at pixel (171, 95) and its base at (171, 501), each within 4 pixels. The height check is 846.3 × (12.7 − 1.6) / 26.5 = 354 pixels above the centre line at 450. Require the high gold top at u 29 at (861, 111).

2. **Milestone 1, wide view B.** Require roof corners at (118, 423) for (139, 2.7), (310, 423) for the third pod, (795, 423) for the first pod and (1186, 439) for the gold top at u 0, each within 5 pixels. All three pods and both recesses must be visible. The outline area must be 9,328 m² within 5 m², and the floor plates must total 18,989 m² within 20 m².

3. **Milestone 1, edge case.** Reverse the outline order and plan again. Every part ID must stay the same. Sweep a player body of 0.29 m radius around the whole wall at 0.35 m distance and require no gap or entry except at planned doors. Repeat with the test ground lowered by 1.0 m at u 142 and require no light under the wall. Run the register tests. Way 183099868 must resolve to this school, the front door must be at (−4227.64, −106.27) within 0.05 m, `front` must be open at 7:45 and closed at 15:30, and every other place's record must have the same JSON as before.

4. **Milestone 2, normal views A, C and D.** Read "LAUREL HEIGHTS SECONDARY SCHOOL" and "650" in A or C without zooming. In C, require the tops of the two door pairs at pixels (677, 423) and (763, 423) within 5 pixels. In D, count five ground bays and four upper bays in the same positions as the table, within 0.05 m. Across the front, require 30 upper and 18 ground window groups.

5. **Milestone 2, wide view F and normal views E and G.** Require six portables, two courts, four lots, one track and one field. The track centreline must be 432.0 m within 1 m. In E, require the shop block's roof corner (68.8, 72.6) at (750, 343) within 6 pixels. In G, require the roof corner of the portable at (136.1, 54.8) at (469, 368) within 6 pixels.

6. **Milestone 2, edge case at H.** At 3 s hold forward along the steps. Require 16 risers, a total drop of 2.40 m within 0.02 m, contact on every tread, and no fall. The handrail must stop a sideways step. At normal walking speed, 1.93 m/s, the 28.4 m flight takes about 14.7 s, so end the case at 21 s.
7. **Milestone 3, normal views C and J.** View C is about 11 s on foot from the buzzer, so first record C alone. Then place the player at (49.6, 8.6), before the buzzer at (−4230.63, −103.61), and press it at 3 s. Require the answer at 5.0 s, the lock open from 5.0 to 13.0 s, and a pass that ends at 14:30. Walk through the pair at u 46.7 into the lobby. In J, require readable signs to the office, library and gym, and a clear route at least 1.8 m wide.

8. **Milestone 3, wide view L and normal view K.** In K, require the far rim centre at pixel (720, 406) within 5 pixels. This follows from 846.3 × (3.05 − 1.6) / 27.8 = 44 pixels above the centre. Lower both dividers and require three spaces of 12.93 m within 0.05 m. Raise one while the player stands under it and require it to stop clear of the body.

9. **Milestone 3, edge case.** This milestone delivers the period table and pass rules, and milestone 5 adds the bells. Use one case for each time. Set 12:30, after lunch. The pass must not open the cafetorium. Set 11:00, and it must. Use `cross` over 14:29:58 to 14:30:02. The pass must end, and the player in the main corridor must be able to walk to the front door and leave without another action. Press the buzzer twice in 0.5 s and require one answer. Press it at 15:31 and require the closed notice with the next school morning, 7:45.

10. **Milestone 4, normal views M, P and N.** In M, require six columns and three rows, with the window's side edges at about pixels 626 and 814 at 7.0 m height, within 8 pixels. In P, require 30 desks, the street beyond the glass and no seam at the window. In N, count 15 rows and 330 seats, and require an unblocked line from the back row to the stage front.

11. **Milestone 4, wide view D from outside.** At 18:00, turn on the classroom lights with `schoolQA.lights`. Every front room behind the pod must show its real floor, back wall and desks. No view line through one window may cross into another pod or the outdoors behind it. Require 45 classrooms, nine learning centres and five shops in `rooms()`.

12. **Milestone 4, edge case.** Walk from (43.4, 22.4) up S1 to the third floor, along Q's corridor line on that floor to u 133.5, through the S3 passage, and down S3. Require 48 risers each way and floors of 4.00 and 8.00 m within 0.01 m. Send the lift up with the player inside, cut the power between floors, and require release at the nearest floor. Hold the library's file for 5 s and require a closed door and no hole. Then fail it and require the door to stay locked.

13. **Milestone 5, normal view Q.** Use `cross` over 8:19:58 to 8:20:02 and require one bell. Cross 10:54:58 to 10:55:02 and require one bell, not two. Cross a full school day in 1 s intervals, since anything over 5 s is a jump, and require exactly eight. A jump from 9:00 to 13:00 must play none and set the third class. The week of 5 October 2026 must run C then D, because it is four weeks after the first week. The week of 12 October must run D then C.

14. **Milestone 5, wide view B.** Render 13:00 and 20:00 on 6 October, then 20:00 on 7 October. At 13:00 classrooms are lit. At 20:00 on Tuesday the lobby, canopy and gym are lit and classrooms are dark. On Wednesday the gym is dark. The gym is hidden from B, so read its light state from `schoolQA`. Count school days from 8 September 2026 to 28 June 2027 and require 187. With no student list, require no student figures and no error.

15. **Milestone 5, edge case.** Start a case at 12:00 on Tuesday 6 October and close the school with serial 1. Move time with the game clock's `skip`, and use `cross` for bells. Require no later bells, the closed notice on the sign, an exit-only pass and no gym opening at 19:00. Send serial 1 again and require `duplicate`. In a second case, withdraw it at 13:00 with serial 2 and require the 13:10 bell, but no gym opening, even after a reload. Require no booking on 15 September. Save with a valid pass and one divider down, reload, and require both to return before the first visible frame.

16. **Milestone 6, normal views A and D.** Break one ground window in D with `schoolQA.breakPart`, which sends the hit to the damage model. Require broken glass, outdoor sound through that opening only, dry floor inside in rain, and the same state after reload. No road or traffic reaches the site, so use `schoolQA.car` to drive a car-sized body from (45.6, −12) at the doors. Require contact with the bollards before the doors. Repeat A with `sky: "Snow"`, and require snow on the trellis beams and none under the entrance canopy.

17. **Milestone 6, wide views B and F.** Turn off the site bench. With the building cell uncovered, require no school part and an unchanged walk limit. World streaming has no control that marks a cell covered, so this milestone supplies test pages through `schoolQA.cover`. Cover the cells, with test ground, and require the school in one frame with no half-built object. Then remove one rear cell and require whole objects to leave. `coverage.json` must hold every count in Coverage and no missing entry.

18. **Milestone 6, edge case.** Start 20 load and cancel cycles while moving between views A and E, then return to the first state. Require the same listener, texture and mesh counts as at the start, no late object, and no lost pass. Fail the shell file and require the game to continue without the school.

19. **Performance, repeated for Milestone 1, Milestone 2, Milestone 3, Milestone 4, Milestone 5 and Milestone 6.** On Ralph, register the item with `registerCost`. Call `paired` from `tools/things/performance-budget/pairs.mjs` with a session that `school.mjs` opens, in views A, B, D, F, K, M and P as each becomes available. It measures processor time, not graphics time. Require no more than 120,000 triangles, 40 draws, 1.2 ms and 32 MiB on the laptop setting. Require 60,000, 20, 2.4 ms and 16 MiB on the phone setting. Ralph's phone setting is not proof for a real phone.

20. **Detail, repeated for Milestone 1, Milestone 2, Milestone 3, Milestone 4, Milestone 5 and Milestone 6.** Render every available view twice, once with full detail everywhere and once with the chosen reduced detail. Require identical object masks and no colour channel more than 1 of 255 apart. In motion, walk from (−4196.75, −88.01) towards the doors for 10 s, and require the same limit in each frame.

21. **Look, for Milestone 2 and Milestone 4.** Place the panorama beside a render from its fitted position, (−4158.23, −82.43), at the fitted height, looking at (40, 0) with yaw 1.246 under an overcast sky. Compare block sizes, colour order and window rhythm. Do the same for the library photo and view M. A person must judge likeness. Differences in the name, sign and grown trees are expected.

## Out of scope

* Laurelwood Commons and its shops, Abraham Erb Public School, the two public roads, the traffic signals and the bus stop belong to their own items.
* The city streaming, terrain and moving of the map edge belong to shared items. This spec only says when the school may appear.
* Student records, class lists, teachers, buses and drop-off traffic belong to the school systems listed above.
* Playable basketball, volleyball, soccer, shop work, concerts and cooking are left to sports and activity items. The rooms are ready for them.
* Exams, graduation, dances and the first-day food trucks need the new `events-calendar` hook described under Evenings and closures.
* Real furniture plans, security cameras, alarm layouts and staff-only arrangements are not researched or copied.
* The school logo is not used without the board's permission.
