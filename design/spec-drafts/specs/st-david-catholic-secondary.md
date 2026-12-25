# St. David Catholic Secondary School

## Summary

St. David Catholic Secondary School stands at 4 High Street, on a rise between High Street and Weber Street North. It is a wide two-storey brick school with a round brick drum over its front doors and a chapel inside the drum. Behind it are a triple gymnasium, a rear courtyard, a running track and an artificial turf field. This item builds the school, its grounds, its rooms and its school day. About 1,160 students in green, black and khaki uniforms fill the halls between bells. At 10:50 the lunch bell sends many of them outside. Most walk to the food shops around King and Weber. A few groups with a spare period walk 1.6 km up King Street North to Conestoga Mall.

The school is outside the area the player can reach today. The player boundary is 1,300 m from the map centre in this direction and the school is 1,907 m away. The elevation file covers the school at its true place, but no world page does. The game therefore has no ground, map picture or height there while it runs. Milestone 1 adds those pages and builds the school at its true place. Until the boundary moves, only the test build can place a player there, and the streets and shops around the school stay empty ground.

## References

All pages were opened on 24 December 2026. A value marked "chosen" has no source and gives its reason.

**Place and shape**

- [School grounds, way 147049011](https://www.openstreetmap.org/way/147049011), version 7: name, address, operator and grounds outline.
- [School building, way 43250586](https://www.openstreetmap.org/way/43250586), version 5, from a 2009 government import: the building outline. The area is 9,076 m² in game metres.
- [Main entrance, node 2702103562](https://www.openstreetmap.org/node/2702103562): the front doors.
- [Football field, way 310711662](https://www.openstreetmap.org/way/310711662), tagged as lit. Ways 95912043 and 310711660 give the outer and inner track edges. Way 1449414702 gives the front steps. Ways 177733967, 249208051 and 1300882960 give the driveways.
- [Photograph of the front, 3 May 2009](https://commons.wikimedia.org/wiki/File:St_David_HS_Waterloo.jpg), by Tabercil, CC BY-SA 3.0. It is the main evidence for the drum, the north wing and the forecourt. It is 17 years old.
- [Student handbook 2017–18](https://stdavid.wcdsb.ca/wp-content/uploads/2018/01/Student-Handbook-2017-2018-.pdf): page 10 has both floor plans, dated September 2012, with room numbers and uses. A line drawing in the same file shows the south wing. The handbook also gives the rules for uniforms, food, doors, visitors and parking.
- [Chapel photographs, 18 April 2023](https://www.bookreviewsandmore.ca/2023/05/saint-david-catholic-secondary-school.html): the chapel's walls, windows, seats, altar and stations of the cross.
- Elevations come from `public/assets/ground.bin`, sampled at the site with the same interpolation as `src/height.ts`.

**School life**

- [Bell schedule](https://stdavid.wcdsb.ca/home/bell-schedule/), page updated 25 August 2026.
- [Our School](https://stdavid.wcdsb.ca/home/our-school/): history, kitchen, hairstyling lab, triple gymnasium, track and field.
- [Uniform list at McCarthy Uniforms](https://www.mccarthyuniforms.ca/shop/school/78), undated.
- [Board accommodation plan, June 2026](https://www.wcdsb.ca/wp-content/uploads/sites/36/2026/06/2026-Long-Term-Accommodation-Plan.pdf): built 1965, additions in 1966, 1991 and 2005, a 15.80-acre site, 1,136 places and 1,162 students projected for 2026–27.
- [Expansion announcement, 23 January 2026](https://www.wcdsb.ca/exciting-expansion-coming-to-st-david-catholic-secondary-school/): 18 classrooms and 414 places, with work planned from September 2026 and opening by fall 2028. The [CBC report](https://www.cbc.ca/lite/story/9.7058108) gives the same figures.
- [2026–27 calendar copy](https://heyschool.ca/calendars/waterloo-catholic-district-school-board/): school days, breaks and exams. This is a third-party copy of the board's calendar.
- [Wikipedia article](https://en.wikipedia.org/wiki/St._David_Catholic_Secondary_School): the Celtics team name and the colours green, blue and white. It gives 970 students, but this spec uses the board's own 1,162.

**Not found.** No public drawing shows where the addition goes. No source confirms that work has started, that portables stand on the site, or how the rear and side walls look today. Nothing was timed from video, because this computer cannot play it.

## Player experience

**From High Street.** The player looks up a grass bank with concrete steps. At the top is a brick drum with a thin metal cross in front of a curved window. A long two-storey wing runs to the left. A low wing with a sloping metal roof and skylights runs to the right.

**Going in.** On a school day before 8:15 the doors are open and students stream in. After 8:15 the outer doors open but the inner doors stay locked. The player presses the bell and the inner doors unlock for 8 s (chosen). The player signs in at the office window with the ordinary interact button and gets a visitor pass. The pass opens the hall, cafeteria, library, chapel and gym viewing side. It does not open classrooms, change rooms, workshops or staff rooms. Without a pass, a staff member within 3 m shows the hint "Please sign in at the office", at most once every 60 s (chosen). Movement is never locked. The game has no trespass offence today, so nothing more happens to someone who stays.

**A bell.** The halls are quiet during class. When the bell rings, doors open, lockers bang and the corridors fill for five minutes. Then they empty again.

**Lunch.** At 10:50 students line up in the cafeteria, sit on hall floors or walk out in twos to fives. In the test build the player can follow a group to the edge of the grounds and meet it there when it returns. When the map extension exists, the player can follow it to a real shop and back, or follow a spare-period group to the mall.

**After hours.** The school locks at 17:00. The field and track stay open to the public until 22:00. A player can still break a window, force a door and walk the dark halls. The alarm and the police response belong to their own items.

**On weekends and holidays** the lots are nearly empty and the front doors are locked. In late December, when no classes run, no uniformed crowd appears.

## Behaviour and numbers

### Local frame

Use a local frame for every building value. The origin is the south corner of the High Street front, at game (1091.90, −1521.50). The u axis runs north along the front. The v axis runs into the building.

- x = 1091.90 − 0.448719 u − 0.893673 v
- z = −1521.50 − 0.893673 u + 0.448719 v

The front faces 63.34° clockwise from north. A player looking straight at the building has yaw 2.0361. One looking straight out has yaw −1.1055. The main floor is at y 13.50. The ground around and under the building runs from 11.66 to 13.55 m in the elevation file, so a few points would come through a floor at 13.50. Grade the ground under the outline down to 13.30 m or lower with `Ground.grade` in `src/height.ts`. The second floor is at y 17.40, a storey of 3.90 m (chosen as a usual school height).

### Building outline

| Point | u | v | Point | u | v |
|---|---|---|---|---|---|
| 1 | 0.00 | 0.00 | 9 | 129.84 | 60.02 |
| 2 | 0.44 | 23.84 | 10 | 133.95 | 59.97 |
| 3 | 25.08 | 23.44 | 11 | 132.82 | 0.00 |
| 4 | 26.27 | 89.31 | 12 | 73.30 | 0.91 |
| 5 | 48.72 | 89.00 | 13 | 73.20 | −4.86 |
| 6 | 48.13 | 57.97 | 14 | 63.41 | −4.76 |
| 7 | 80.42 | 57.42 | 15 | 63.41 | −0.96 |
| 8 | 80.96 / 130.38 | 88.14 / 87.39 | | | |

Row 8 holds the two rear corners of the gymnasium. The mapped entrance bump from u 63.41 to 73.30 is the drum seen as a rectangle. Replace it with a circle centred at (68.40, 0.00) with a radius of 4.90 m. The upper floor plan draws the same circle at that place and size, which supports the fit.

The floor plans fit this outline at about 0.21 m per picture point. At seven measured control points the difference is under 2.5 m before fitting and must be under 1.0 m after fitting each wing between its own corners. That is evidence class C of the interior standard. The outline always wins for outside walls. Mark rooms "derived", doors and furniture "inferred", and photographed features "observed".

### Height and massing

These heights were estimated from the 2009 photograph by scaling from a 2.13 m door. They are accurate to about 0.5 m.

| Part | Extent | Top above main floor |
|---|---|---|
| South wing | u 0–61.3, v 0–23.8, two storeys | 8.20 m roof edge, dark metal fascia 0.90 m high |
| West wing | u 26.3–48.7, v 23.4–89.3, two storeys | 8.20 m |
| Centre block | u 48.7–80.4, v 0.9–58.0, two storeys | 8.20 m |
| Drum | circle, radius 4.90 | 10.70 m, underside at 3.30 m |
| Outer drum shell | orange-red brick arc over the south half, 0.35 m proud | 9.60 m |
| Drum columns | four square concrete columns, 0.75 m wide | 9.90 m for the two front columns, 3.30 m for the rear pair |
| North wing front | u 77.4–132.8, v 0–12.9, one tall storey | wall 3.30 m, then a sloping metal roof to 5.40 m at v 3.0, then brick to 6.20 m |
| North wing rear | u 77.4–132.8, v 12.9–57.4, and on to v 60.0 from u 80.7, two storeys | 8.20 m |
| Gymnasium | u 80.7–130.1, v 60.0–87.7 | 9.00 m (chosen for 7.60 m clear height) |

### Main floor rooms

| Room | u | v | Use | Access |
|---|---|---|---|---|
| `atrium` | 61.3–77.4 | 0.3–18.2 | front hall with a square planter, 3.0 m wide, centred at (69.4, 11.0) (chosen) | public until 8:15, then pass |
| `admin` | 35.6–61.3 | 0–10.0 | office, attendance, sign-in window | public at the window, staff behind |
| `100`, `101`, `102` | 22.3–35.6, 13.0–22.3, 3.8–13.0 | 0–10.0 | special education | student |
| `103`, `104` | 0–9.3, 13.5–22.3 | 14.1–23.6 | special education | student |
| `corridor-south` | 0–61.3 | 10.0–14.1 | lockers | pass |
| `spirit-shop` | 77.4–83.2 | 0–12.9 | school clothing | pass |
| `119` | 83.2–95.9 | 0–12.9 | tiered lecture hall | student |
| `118`, `117`, `116` | 95.9–107.9, 107.9–122.3, 122.3–132.8 | 0–12.9 | theatre arts, vocal music, instrumental music | student |
| `corridor-north` | 77.4–132.8 | 12.9–17.0 | lockers | pass |
| `staff-room` | 26.3–35.2 | 27.5–41.5 | staff room | staff |
| `105`, `106`, `107` | 26.3–35.2 | 41.5–52.6, 52.6–66.2, 66.2–73.7 | hairstyling, classroom, careers | student |
| `custodian` | 26.3–35.2 | 73.7–81.0 | maintenance, with the loading door | staff |
| `108`, `109` | 26.3–35.2, 39.2–48.5 | 81.0–89.2 | classrooms | student |
| `corridor-west` | 35.2–39.2 | 14.1–89.2 | lockers | pass |
| `guidance` | 39.2–48.5 | 66.2–81.0 | guidance office | student |
| `110`, `111` | 39.2–57.3, 57.3–71.3 | 50.1–58.0 | food services, classroom | student |
| `kitchen` | 39.2–57.3 | 38.7–50.1 | professional kitchen | staff |
| `cafeteria` | 39.2–63.3 | 18.2–38.7 | cafeteria | pass |
| `stage` | 63.3–71.3 | 18.2–42.5 | stage, 0.90 m above the floor | staff |
| `corridor-centre` | 71.3–75.3 | 18.2–58.0 | lockers, rear courtyard doors | pass |
| `library` | 77.4–100.1 | 17.0–50.1 | shelves, study carrels, front counter | pass |
| `113`, `114` | 103.3–113.8 | 31.8–47.9, 17.0–31.8 | industrial physics, communications | student |
| `115`, `112` | 119.8–132.8 | 17.0–30.3, 30.3–47.9 | construction shop, transportation shop, both two storeys high | student |
| `corridor-gym` | 75.3–132.8 | 50.1–53.3 | gym hall | pass |
| `boys`, `pe-office`, `girls` | 80.7–90.0, 90.0–104.3, 104.3–119.5 | 53.3–60.0 | change rooms and office | closed to the player in use |
| `gym-1`, `gym-2`, `gym-3` | 80.7–97.2, 97.2–113.6, 113.6–130.1 | 62.5–87.7 | three courts with folding walls | pass at the side line |

The strip at v 60.0–62.5 beside the courts holds gym stores (chosen). Washrooms, stairs, stores and the few rooms with no label take the remaining area. They are listed in the plan file with `use: unknown` where the drawing does not say. Unknown rooms have solid closed doors. The rear courtyard is open ground at u 48.7–80.4, v 58.0–88.

### Second floor rooms

| Room | u | v | Use |
|---|---|---|---|
| `206` to `201` | six rooms, 9.2 m each, from 3.8 to 59.0 | 0–8.5 | classrooms |
| `207`, `208` | 3.2–13.0, 13.0–22.3 | 12.4–23.6 | mathematics work room and classroom |
| `209`, `210`, `211`, `212` | 26.3–35.2 | 23.6–35.8, 35.8–47.0, 47.0–58.5, 63.0–76.0 | science labs |
| `213`, `214` | 26.3–35.2, 39.2–48.5 | 82.0–89.2 | classrooms |
| `215`, `216`, `217` | 39.2–48.5, 39.2–51.0, 54.0–66.0 | 63.5–77.0, 45.0–57.0, 45.0–57.0 | science labs |
| `218` to `221` | four rooms, 7.7 m each, from 71.3 to 102.1 | 48.0–58.0 | classrooms |
| `229`, `228`, `227` | 75.3–87.5 | 13.0–20.8, 20.8–28.6, 28.6–39.0 | student success, business, business |
| `224`, `225`, `226` | 87.5–100.1 | 16.0–24.0, 24.0–32.0, 32.0–40.0 | business |
| `223`, `222` | 104.0–113.8 | 17.0–28.0, 28.0–40.0 | art |
| `gym-w` | 122.3–132.8 | 48.0–57.4 | fitness room |
| `chapel` | circle at (68.40, 0.00), radius 4.55 | | chapel, with a splayed lobby on its inner side |
| `chaplain` | 54.0–61.3 | 14.1–18.2 | chaplain's office |

Room `229` gives up its corner at u 75.3–77.5, v 18.2–20.8 to the lift. The cafeteria, both shops, the theatre room and the three gyms are open through this level. The upper plan shows them crossed out as "below".

### Doors, steps and stairs

- **Front doors.** Two pairs of white metal doors with glass, each leaf 0.90 × 2.13 m, centred on u 68.40. The outer line is at v −0.20 and the inner line at v 2.60. The photograph shows two pairs in a glazed white frame. The 2.80 m lobby depth is chosen so that a wheelchair clears the first swing.
- **Rear courtyard doors.** One pair at u 73.30, v 58.00.
- **Other doors.** Exit-only pairs stand at the outer end of `corridor-south` (u 0), `corridor-north` (u 132.8) and `corridor-west` (v 89.2), and at the loading door (u 26.3, v 77.0). They open from inside at all times and lock from outside. The ground just outside is lower than the floor by 0.48 m at u 0, 0.05 m at u 132.8, 0.67 m at v 89.2 and 0.52 m at the loading door. Build a level landing 1.5 m deep at each, then three risers of 160 mm at u 0 and four of 168 mm at v 89.2. Grade the ground up to the door at u 132.8 and leave the loading door as a raised dock with its own three risers of 173 mm. The rear courtyard doors are 0.12 m above the ground, so grade a walk up to them at 5 percent or less.
- **Four stairs** have centres at (1.9, 5.0), (24.0, 18.8), (76.35, 43.8) and (120.9, 56.4). The storey is 3.90 m. Use 24 risers of 162.5 mm, in two flights of 12, with 300 mm runs. Each flight is 3.30 m long. The first, second and fourth stairs turn back at a half landing. The third is straight, 2.0 m wide, from v 47.7 up to v 39.9 with a 1.20 m landing in the middle, and opens on `corridor-centre` at both ends. The fourth fills u 119.6–122.2, v 53.4–59.4. The third and fourth places are chosen to fit free strips on both floors. Check them against the handbook plan before the plan file is fixed.
- **One lift** stands at (76.4, 19.5), with its doors facing `corridor-centre` on both floors. No source shows it. It is chosen so that every open floor can be reached without steps.
- **Front steps.** The mapped steps run from local (69.61, −37.19) up to (69.54, −26.86). The ground rises there from 10.90 to 12.29 m, which is 1.39 m. Use eight risers of 174 mm in two flights of four with a landing between them.
- **Step-free route.** The south driveway from High Street at game (1122.1, −1520.1) and the forecourt walk reach the doors. No part may exceed 6 percent. From v −5 (13.29 m) to the floor (13.50 m) the slope is 0.21 / 4.80 = 4.4 percent.

### Grounds

- **Field.** Artificial turf inside way 310711662, 8,211 m². Mark a Canadian football field and leave soccer lines out, because the map tags football only.
- **Track.** The space between ways 95912043 and 310711660 on the long straights, about 7.32 m wide. That is six lanes of 1.22 m (inferred from the width). Rubber surface, red-brown.
- **Jump areas.** Ways 1122937774 and 1122937775 are two runways west and north-west of the track. Give the second a sand pit at its north-west end.
- **Parking.** Seven mapped lots belong to the school. The largest is way 1238764277, 5,695 m² at the north-west. The lot on the south side, way 1238764280, handles pick-up. The front bay serves special education buses and emergency vehicles, as the handbook says.
- **Out-building.** Way 1238764278, 126 m², is a plain field store 3.20 m high (chosen).
- **Forecourt.** From the photograph: a flagpole 9.0 m high at (88.0, −13.0), two lantern posts 4.0 m high at (73.0, −9.0) and (86.0, −8.0), two concrete bins, three boulders, a brick-paved crossing and a yellow no-stopping curb. Positions are inferred within 2 m.

### School day

Times are local. They come from the current bell schedule.

| State | From | To |
|---|---|---|
| `before` | 07:00 | 08:10 |
| `warning` | 08:10 | 08:15 |
| `period-1` | 08:15 | 09:30 |
| `change-1` | 09:30 | 09:35 |
| `period-2` | 09:35 | 10:50 |
| `lunch` | 10:50 | 11:30 |
| `change-2` | 11:30 | 11:35 |
| `period-3` | 11:35 | 12:50 |
| `change-3` | 12:50 | 12:55 |
| `period-4` | 12:55 | 14:10 |
| `after` | 14:10 | 17:00 |
| `locked` | 17:00 | 07:00 |

The start of `before` and the end of `after` are chosen to cover early staff and after-school sports. Bells ring at 08:10, 08:15 and at each state change up to 14:10. Each lasts 3.0 s (chosen).

School runs Monday to Friday from 8 September 2026 to 29 June 2027. It does not run on 12 October, 26 October, 21 December to 1 January, 3 February, 15 February, 15 to 19 March, 26 March, 29 March, 23 April, 24 May or 31 May. Exams are 27 January to 2 February and 23 to 29 June. On exam days no lunch crowd leaves together: students arrive for 08:15 and leave between 09:45 and 11:15 (chosen). For later years repeat the same rules by weekday until a new calendar is added, and mark the year "projected".

### People and uniforms

- **Numbers.** 1,162 enrolled students in the year table. Of these, 94 percent attend on a normal day (chosen), which is 1,092. There are 92 staff (chosen: one for about 12.6 students, including office, kitchen and custodial staff).
- **Who they are.** This item creates no residents. `school-enrolment-k12` assigns them. Until that item exists, the school uses up to 28 temporary students and 4 staff near the player, taken from the ordinary resident generator.
- **Limit today.** `src/crowd.ts` shows at most 43 people in the whole city at once, or 26 on a phone, less the places kept for residents at home. Only those people can be talked to. The school therefore takes at most 32 places, nearest first, and at most 20 on a phone, 18 students and 2 staff (all chosen). It takes fewer when other people already fill the list. The other students exist only as numbers in the plan.
- **Uniform pieces** from the current shop list: golf shirt in green or black with short or long sleeves, black V-neck pullover, green hooded sweater with an applique crest, black quarter-zip, black casual or athletic trousers, black or khaki walking shorts, black belt.
- **Mix.** Shirts are 60 percent black and 40 percent green. Over the shirt, 35 percent wear the green hoodie, 20 percent the quarter-zip, 10 percent the pullover and 35 percent nothing. Shorts are worn by 40 percent when it is above 18 °C, 10 percent from 8 to 18 °C and 1 percent below 8 °C. All shares are chosen for a varied crowd. Shoes and coats are each student's own.
- **When.** Uniforms are required from 08:00 until dismissal at 14:10, including at lunch and on spares. Two "civvies" days a term (chosen dates: the last Friday of October and of April) replace them with ordinary clothes.

### Lunch and the walk to the mall

The 40-minute lunch is the only one of the day. Of 1,092 students present, 30 percent stay in the cafeteria (328), 28 percent eat in halls, library or outside (306), 35 percent walk to nearby shops (382) and 7 percent are at clubs, chapel or practice (76). These shares are chosen. The mapped places nearest to the front doors on foot are Tim Hortons at 192 m, Circle K at 198 m, Farm Boy at 238 m and Harvey's at 298 m. At 1.40 m/s, a usual walking speed for teenagers (chosen), Tim Hortons is 137 s away.

**The mall is farther than lunch allows.** The shortest mapped walking route from the main entrance to the nearest mall door, node 7915431804, is 1,602 m. It uses the front steps, High Street, the paths beside Weber Street and the paths north beside King Street North.

- 1,602 / 1.40 = 1,144 s. Add 90 s for crossing signals (chosen). One way takes 1,234 s, or 20 min 34 s.
- There and back takes 41 min 8 s, which is more than the 40-minute lunch.

So the walk to the mall is real in this game, but only for students with a spare period beside lunch. A spare in period 3 gives them from 10:50 to 12:55, which is 125 minutes. After walking they have 83 min 52 s at the mall. A spare in period 2 lets them leave at 09:40 and be back for 11:35. That is 115 − 41 = 73 min 52 s at the mall, and they arrive at 10:00:34, just after it opens at 10:00.

- On a normal school day 9 groups walk to the mall at lunch and 3 go during period 2. Each has 2 to 5 students from grades 11 and 12, drawn with the day's seed. That gives 24 to 60 students a day (chosen, about 4 percent of those present). They are counted within the 382 at midday.
- A group's place is a pure function of the plan and the clock: distance along its route is walking speed times time walked, plus its waits. `offscreen-city-simulation` accepts only its seven service-vehicle classes, so it cannot move students.
- No street exists between the grounds and the shops or the mall today. Until the map extension adds them, a group walks to the edge of the grounds, leaves the crowd there, and comes back to the same point at its planned time.
- Groups leave the front doors between 10:51 and 10:56, spaced at least 20 s apart.
- They walk side by side on paths at least 2.4 m wide and in single file on narrower ones. They wait for signals. A group whose slowest member is more than 6 m behind stops for up to 20 s.
- Below −15 °C, or with thunder within 10 km, the mall groups go to the cafeteria. On rainy days half of them do.
- A group turns back when the time left is less than its walking time plus 3 minutes.
- About 1 group in 12 is late (chosen). Its students arrive after the bell and sign in at the office.

### The 2026–28 addition

The plan is public but its position is not. The game shows the existing building until a site plan is published. The site record carries `addition: 'unplaced'`. Do not invent a construction fence, crane or wing. When a plan appears, `addition` takes `works` from the real start date and `open` from the real opening date. Room numbers and enrolment then change in the plan and year table without changing the frame above.

## States and edge cases

- **Building states** follow the school-day table. A separate flag, `lockdown`, `evacuated` or `closed`, overrides them. `closed` is set by snow days from `school-enrolment-k12`, or by a power cut longer than 60 minutes.
- **Bell and time jumps.** State is a pure function of local time, date and overrides. After a jump of any length, compute the final state once. `game-clock` sends every scheduled event it passes to its listeners, even in a long skip, so ring a bell only when the event is less than 3 s behind the current instant. Clock changes for daylight saving fall on Sundays, so no bell is doubled.
- **Loaded in the middle of a change.** Place people along their route by the time elapsed, never at a door all at once.
- **Early dismissal or closure during lunch.** Groups already out finish their stop, then go home. They do not walk back to a locked school.
- **Player in the way.** Students steer around the player. In a full doorway they wait 4 s, then use the other leaf. If the player pushes a student, both bodies react through `physics-and-ragdoll`: the student staggers or falls and gets up, and the player is slowed by the same contact. Neither passes through the other.
- **Player inside at 17:00.** A custodian warns at 16:55. Every exit door still opens from inside.
- **Damaged doors and glass.** A broken door leaf stays open and passable. A broken window is an opening for sound, weather and bodies. If both front pairs are broken, routes use the rear courtyard doors.
- **Fire or alarm.** All rooms empty to the turf field at 1.2 m/s through the nearest working exits. The hold ends when the alarm item clears it.
- **Dropped items.** Items are saved by `inventory-and-ownership` with their room, level and position. Keep room IDs stable so that those records still find their room after a reload.
- **Model fails to load.** Keep the grey massing with its colliders and closed doors, log the model name once, and try again after 30 s, then when the player returns. Never leave a hole in the ground.
- **Setup fails.** One feature that throws in `setup` stops every feature and the map, and one that throws in `update` is released for the rest of the session. So `setup` only registers the service and starts loading in the background. `update` catches its own errors and moves to the massing. The massing outline is compiled into the code, so it needs no file.
- **Interior fails or arrives late.** The front doors stay shut and show the ordinary locked response. If the player has moved over 74 m away, discard the late result. Rooms are built in one step today and have no late state, so this item's own loader must supply it.
- **Save and reload.** This item saves overrides, sign-in passes for the day and today's late list. `damage-model` already saves the condition of every registered part, and `door-handling` saves door positions, so do not save those twice. Derive the state, the groups and the crowd from the date and seed. Give the feature a `version` and an `accepts` function, because `save-state` stores nothing without them. An unreadable save falls back to no overrides, passes or late list, with a note in the log. `save-state` then protects the bad record and drops every later write for this item, so changes last only for the session until the record is removed.
- **Boundary.** `insideWorld` is false at the school today. In a normal game, `walk.go`, transit and taxis must keep refusing the school until the boundary moves.

## Interfaces

### This item provides

Register the service `st-david-catholic-secondary` in `src/things/st-david-catholic-secondary/`.

- `state(instant)`: the state name, next change, `schoolDay`, `exam`, `override` and the current period number.
- `bells(date)`: the ordered bell times with their period names.
- `rooms(filter)`: room ID, floor, polygon, use, access, seats and teaching role.
- `seats(room)`, `claimSeat(id, actor)` and `releaseSeat(id, actor)`. A claim returns false when a seat is taken or broken.
- `entrances()`: door ID, position, facing, `entry` or `exit-only`, and whether it is open now.
- `outfit(seed, date, temperature)`: uniform garment records with colour, sleeve, layer and crest, or `null` on a civvies day.
- `lunch(date)`: the seeded plan with group ID, size, leaving time, destination and return deadline.
- `bays()`: the south pick-up lane, front bay and staff parking anchors.
- `signIn(actor)`, `pass(actor)` and `revoke(actor)`. A pass lasts until 14:10 the same day.
- `setOverride(kind, owner, until)`: the kinds are `lockdown`, `evacuated` and `closed`. The owners are `school-enrolment-k12`, the future alarm item and the `?qa` tool. An unknown kind or owner throws.
- `subscribe(listener)`: `bell`, `stateChanged`, `groupLeft`, `groupReturned`, `signedIn`, `ready` and `failed`. Each is sent once and in time order. A listener that throws is logged and skipped.

### For dependents

- `school-enrolment-k12` supplies students, timetables, absences and closures, and reads `bells`, `rooms` and `seats`. When it is active it replaces the 28 temporary students. A feature without code cannot be listed in `requires`, because a missing service stops the host. So this item and the ones below register themselves here when they start.
- `school-children-and-teachers` runs arrival, lunch, sports and departure. It reads `lunch`, `entrances` and `outfit`. Until it exists, this item moves the visible lunch groups itself through `navigation`, inside the grounds only.
- `school-buses` and `school-drop-off-loops` use `bays`. This item paints no bus markings of its own beyond the yellow curb in the photograph.
- `wardrobe-generator` and `clothing-layer-system` turn the uniform records into garments. Neither has code. Today a person's clothes are one of the built bodies and one of 20 fixed palettes of five colours, both picked from the ID in `src/crowd.ts` and `src/people.ts`. Milestone 6 adds one hook, `crowd.dress(id)`, which returns a palette or nothing. This item answers it for its own students only, with green or black tops and black or khaki legs. Until the garment items exist there is no crest, belt, separate pullover or true pair of shorts, and khaki legs stand for shorts.
- `conestoga-mall` owns the mall, its doors and what students do there. Until it exists, the plan counts groups as arrived at the mall door by arithmetic.
- `sports-field-floodlights` owns the light masts, `park-sports-fixtures` the goals and bleachers, `church-and-school-letter-boards` any message sign, and `school-zone-signs-and-beacons` the 40 km/h signs on Weber Street.

### Dependencies

- **Landmark register.** The row in `tools/things/landmark-register/city.json` covers the grounds only. It has no building part, guesses hours of 8:30 to 15:00 and puts an inferred entrance on the grounds corner at (1110.38, −1535.23). `attach` cannot add parts, zones or roles, and `expand` in `city.mjs` makes one part for each row with no way to override it. Add an override step for this ID to `city.mjs`, keep its data in that code, and leave `city.json` alone. The digest of `city.json` is copied into every placement row, so changing that file would change every row. Then run `import.mjs`. Add building part way 43250586, the entrance node 2702103562 with its real point, office hours of 08:00 to 15:00 on school days, and the zones `forecourt` (public), `office` (public, portal `entry`), `school` (conditional, credential `visitor-pass`), `student` (conditional, credential `student`) and `staff`. Add roles `principal`, `secretary`, `custodian`, `cook`, `chaplain` and `coach` beside `teacher`. Keep the ID, address and source. Put days without school in `hours.exceptions` as empty lists. Each zone needs its own portal.
- **Who decides access.** The register's `access` admits the public, students and pass holders only while the office hours are open. It would refuse a student at 15:30, during after-school sports, and close the forecourt at night. So this item decides its own doors and grounds from its state table and passes, and the register stays the public record of hours, roles and zones. The field and track closing time of 22:00 is in this item's own data.
- **Landmark interior standard.** Write `tools/things/st-david-catholic-secondary/interior/plan.json` and use its `check`, `build` and `prepare`. The standard has no code yet. Until it does, compile the same plan with this item's own script into the present `Room` format, and remove that script when the standard is ready. A `Room` needs more than a plan. It needs a `Layout` made from a map block, and `Interiors.scan` in `src/interiors.ts` enters only a block marked `visit`. `planEntries` in `src/layout.ts` drops doors outside `insideWorld` and then clears that mark. So Milestone 1 adds one block for way 43250586 to the test pages only, gives it its own entry list from the door table and a branch in `buildInterior`. Set the block to two levels and 7.80 m, which `storyHeight` in `src/levels.ts` turns into 3.90 m. Switch off its general drawing and collider.
- **Asset pipeline.** Build each model with `asset.mjs build` and load it with `loadLevel`. Sources are in `tools/things/st-david-catholic-secondary/` and exports in `public/assets/things/st-david-catholic-secondary/`.
- **Material library.** Use `bind` with the `brick`, `concrete`, `metals`, `glass`, `asphalt`, `fabric` and `wood` families.
- **Level of detail.** Register each wing bay and room with `registerPart` and each window and door with `registerOpening`. Part and host names must be unique, because a repeated name throws.
- **Navigation.** Use `registerGate` with access texts such as `st-david-catholic-secondary:student`, and give each profile the matching grant. Add the paths inside the grounds with `registerNetwork`. Each route request starts a new worker, so ask for at most 2 at a time and queue the rest (chosen, not timed). Reuse one route for a whole group.
- **Doors.** Give the doors to `door-handling` with `providers.bind` as a physical owner. Its keys must be the nine-part text lists that `canonical` in `district.ts` accepts. Lock state comes from this item's own door records. Do not call `access(read)` there: it holds one rule for the whole city, and a second caller replaces the first. The card readers in `admission.ts` serve only the arts centre desks.
- **Game clock.** Read local time and dates from `game-clock`. Call `registerCalendar` with `calendarId: 'st-david'` for the closed days and `registerSchedule` for the bells. Ontario holidays are already in its calendar. For a calendar other than `uw`, `phase` is `unknown` and `teachingWeekday` is null, so use `dayOfWeek` and `closed`. Give bell entries no `reason`, because a reason interrupts a time skip.
- **Room plates.** `room-plates` serves only the rooms in the campus room registry. This item draws its own plates with `sign-face-generator`, in the same style, with the numbers in the tables.
- **People.** Visible students go into `crowd.guidance` with numeric city IDs from a block this item reserves. Give each one a resident identity as `residentRole` does, or `perception` ignores it. Guided people always walk or stand in the walking pose. Seated students use `room.patron`, as other rooms do.
- **Talking.** The choices in `talk` in `src/connections.ts` are fixed, and no feature can add one. The office window is therefore an ordinary offer in `interaction-arbitration`, and hints use `city.notify`. Add no memory or gossip: gossip carries only the station shove story.
- **Perception.** Staff notice a player without a pass by distance and pass alone. They do not use sight, because a dark hall or a room without a loaded light map reads as light 0.
- **Damage and physics.** Register parts with `damage-model` under the kinds it has: `glass` for panes, `furniture` for chairs and lockers, and `fixture` for door leaves and frames.
- **Bell sound.** Neither the sound service nor `perception` has a bell. Use `tone` in `src/sound.ts` until a recording comes from the sound pipeline. Residents follow the schedule, not the sound.

### Existing code and callers

`campus.json` has no block within 200 m of the school, so nothing is replaced. The nearest mapped street point is 243 m away. If a later map adds way 43250586, it takes the place of the test block, and exactly one building may stand there. `cover.bin` holds only code 0 (unmarked ground) at the points sampled on the school, High Street and Weber Street. This item therefore draws the surfaces inside the grounds itself.

The register change affects `city.test.mjs`, `register.test.mjs`, `operations.test.mjs`, `cases.mjs` and `coverage.mjs` in `tools/things/landmark-register/`. Update only the expected values for this one row. `city.test.mjs` compares a fresh build with the deployed files, so commit both together.

**Test region.** With `?qa` only, open game x 730 to 1130 and z −1710 to −1415, using the real elevations. No part of this works today.

- **Pages.** The world is cut into 256 m pages listed in `tiles` in `campus.json`. Pages `3_-6` and `4_-6` and the whole row −7 are missing. Add `2_-7`, `3_-7`, `4_-7`, `3_-6` and `4_-6`, each with its land picture in `public/assets/land/`, and pack them with `tools/things/world-streaming/pack.mjs`. Keep them in a separate test list, so a normal game never asks for them. Height and cover queries on an unloaded page throw.
- **One shared check.** Add `playable(x, z, margin)` to `src/geo.ts`. It returns `insideWorld`, or true inside the region when `?qa` is on. Use it in place of `insideWorld` in `src/travel.ts` (`landing`, used by `walk.go`), `src/layout.ts` (`planEntries`), `src/hud.ts`, `src/encounters.ts`, `src/paths.ts`, `src/stalls.ts`, `src/things/placement-data/service.ts`, `src/things/world-streaming/index.ts` and `ground.ts`, and `tools/things/capture-harness/schema.mjs`. The harness refuses every pose at the school until this is done.
- **Body limits.** `Physics.move` in `src/physics.ts` pulls bodies back to `edgeRadius`, so it needs the same check. `fence` in `src/things/player-controller/sweep.ts` lets a player move outside the radius only when already outside and on a loaded page.

The change must have no effect without `?qa`. Expose `walk.stDavid` with `install`, `pose`, `state`, `inspect`, `lunch`, `route`, `fault`, `damage`, `cost` and `dispose`.

## Coverage

There is one school. It has one building part, one grounds part, 2 floors, about 60 named rooms, 5 entrance places, 7 parking lots, one field, one track, two jump runways and one field store. No variant of it appears elsewhere.

- Every room in both tables exists behind its door. Every classroom uses one of four furnished layouts: standard, science, art or shop. Chair and wall details vary by room number seed.
- `laurel-heights-secondary`, `resurrection-catholic-secondary`, `kitchener-secondary-schools` and the others own their buildings. They may reuse the bell, override and lunch code from this item with their own data.
- `elementary-schools` owns nearby parish and elementary buildings, if any.
- The mall walk covers the full mapped route of 1,602 m from the front doors to node 7915431804. Paths that are not yet drawn are covered by the plan's arithmetic only.
- Load the outside at 260 m and unload it at 300 m (chosen). Request interiors at 74 m and have them ready by 60 m, as the interior standard says. Today ordinary rooms load at 42 m and unload 13 m farther away, so this item's own loader supplies the longer distances.

## Art direction

**First impression.** Lead with the 2009 photograph. The round brick drum is the one feature people remember. Its curve must be smooth, with real brick courses, not a many-sided prism. Use at least 48 segments around the full circle in the closest model.

**Outside materials**

| Part | Look | Base colour |
|---|---|---|
| Main walls and inner drum | dark brown brick, running bond, light grey mortar | `#6b5042` |
| Outer drum shell and wall bands | orange-red brick with a tight joint | `#a5563c` |
| Columns and cross-beams | cast concrete with vertical water stains under the caps | `#9c988f` |
| Caps, frames and doors | white painted metal | `#dcdcd8` |
| South wing fascia | dark grey-green standing-seam metal | `#4a4f4d` |
| North wing slope | light silver ribbed metal with paired dark skylights | `#b9bec1` |

The colours were judged by eye from one overcast photograph and need a check in the game's own light. Use the material library's usual wear mix. Put rust marks only below metal fixings and dark streaks only below roof edges.

**Details from the photograph.** The drum has a curved band of windows on its north side, about 1.4 m high, crossed by the metal cross. The cross is made of three thin upright rails and two curved horizontal rails, about 3.2 m high, and stands 0.25 m in front of the brick. The north wing has five pairs of skylights, pale stone panels under the roof edge and an orange-red band low on the wall. The south wing has regular narrow windows two storeys tall between brick piers, as the handbook drawing shows.

**Unknown sides.** Build the rear and end walls in the same brown brick with plain window strips. Mark them inferred and give them no invented signs, murals or canopies. No sign lettering is visible in the photograph, so the front has no name on the wall. The room and address plates are small and follow the direction guide.

**Chapel.** Match the 2023 photographs: pale lilac-grey curved walls with blue-grey bands, dark blue-grey carpet, stacking chairs with blue cloth and chrome legs, a light oak altar with a carved Chi-Rho, and a dark cross in front of a wide stained glass window in white, orange, green and blue. Two narrow glass panels show a fish and cross, a dove and red curves. Fourteen small painted figures of the stations hang seven to a side below gilt wooden crosses. Make original artwork with the same subjects and arrangement. Do not copy the photographs into textures.

**Halls and rooms.** No photographs of these were found. Use cream painted block, grey-flecked vinyl tile, dark green lockers and suspended ceiling panels (chosen from the 1965 and 1991 building dates and the school colour). Lockers are 0.305 m wide and 1.83 m high. Posters are original and mention only events in the game's calendar.

**People.** The crowd should look like teenagers, not one model repeated. Within 20 m no two students may share the same body, face, hair and outfit. Do not use real staff or student names.

**Sound.** The bell is an electronic tone through hall speakers. Halls have hard, bright echoes and the chapel is soft. Lockers, sneakers and voices rise at each change and drop within a minute of the next bell. The gym adds ball and shoe sounds.

**Light.** By day the atrium is bright from the doors and the library is lit from above. At night 10 percent of hall lights stay on for safety and the two lanterns light the forecourt.

**Reference asset.** Before building the wings, finish the drum bay from u 58 to 82 with doors, columns, cross and forecourt. Compare it with the photograph from the same viewpoint and get it approved.

## Milestones

```json
[
 {"title":"Compile the site and floor plans and stand up the grey school","goal":"Store the outline, local frame, both floors and grounds with their evidence, check them, add the five missing world pages and the shared region check for the test build, and mount a walkable grey massing with both floors at the true site."},
 {"title":"Build the drum, front doors and all outside walls","goal":"Replace the grey massing with the drum, columns, cross, wings, gym, windows and working front and courtyard doors at three detail levels."},
 {"title":"Build the grounds, steps, track and turf field","goal":"Draw the forecourt, front steps, driveways, school lots, track, field, jump areas and store on the surveyed ground with level joins and correct surfaces."},
 {"title":"Furnish the hall, office, cafeteria, library and chapel","goal":"Make the rooms a visitor can enter complete, with furniture, light, sound, room plates and seats that can be used."},
 {"title":"Furnish classrooms, labs, shops, gyms and the second floor","goal":"Complete every remaining named room on both floors with the four classroom layouts, stairs, lift, lockers and triple gym."},
 {"title":"Run the school day with bells, passes and uniforms","goal":"Drive doors, bells, access, staff, class changes and uniformed students from the real schedule and calendar, with closures and overrides."},
 {"title":"Send students out to lunch and to Conestoga Mall","goal":"Plan seeded lunch and mall groups with exact times for the whole mapped route, and walk the visible ones between the doors and the edge of the grounds, out and back on time."},
 {"title":"Finish damage, weather, saving, failures and speed","goal":"Make parts break and repair, show weather and night, survive reload and missing files, and meet the drawing and memory limits."},
 {"title":"Complete the school across the map and connect its users","goal":"Correct the landmark record, cover every room, lot and entrance in the lists, and join the school to the extended map, mall route and dependent items."}
]
```

## Acceptance checks

These checks were worked out from code and data. None has been run. Milestone 1 supplies `node tools/things/st-david-catholic-secondary/check.mjs K OUT`, where K is the check number. Neither the script, the test region nor `walk.stDavid` exists today. Milestone 1 delivers all three, and each later milestone adds its own checks to the script.

**Common setup.** Use Ralph with Chrome and Metal, empty storage, 1,280 × 720 pixels at scale 1, seed 12345, the test region and sky `Clear`. Set the time and seed with the capture harness case fields `when` and `seed`, never by replacing `Date.now`. `when` accepts whole minutes only. The harness lens is fixed at 56°, so for a view with another angle set the camera's lens after `walk.update` and before `walk.render`. In the harness a positive pitch looks down. Set temperature, rain, snow and thunder with the `weather-system` fixture. The script registers its own fixture with `registerCapture`. "School day" is Tuesday 6 October 2026. "Lunch" is 2026-10-06T10:53:00-04:00. "Class" is 10:00 that day. "Break" is Thursday 24 December 2026 at 10:53, a day without school. Eye height is 1.60 m. Fixed views use local (u, v):

- **Near:** player at (62.0, −16.0), game (1078.38, −1584.09), yaw 2.0361, pitch −0.12.
- **Photo:** camera at (52.0, −26.0), game (1091.80, 13.90, −1579.64), target (72.0, 3 m above the floor, −2.0), 60°.
- **Wide:** camera at (68.0, −75.0), game (1128.41, 18.00, −1615.92), target (66.0, 17.00, 20.0), 70°.
- **Field:** camera at (64.0, 130.0), game (947.00, 22.00, −1520.36), target the gym centre (105.0, 75.0) at y 16, 70°.
- **Lobby:** player at (68.4, 4.0), game (1057.63, −1580.83), yaw 2.0361.
- **Cafeteria:** player at (45.0, 20.0), game (1053.83, −1552.74), yaw 2.0361.
- **Chapel:** player on the second floor at (68.4, 3.5), game (1058.08, −1581.06), yaw −1.1055.
- **Gym:** player in the corner of `gym-1` at (82.0, 63.5), game (998.36, −1566.29), yaw 0.8518. At 56° and 16:9 the view is 87° wide and reaches the far corner of `gym-3`.

1. **Milestone 1, plan arithmetic.** The outline corners must be within 0.02 m of the table and the outline area 9,076 ± 5 m² before the drum replaces the bump. The front must face 63.34 ± 0.05°. Rooms, walls and voids must cover at least 99.5 percent of each floor with no overlap over 0.01 m². Fitted plan corners must be within 1.0 m of the outline. Every record must have a source and a status.
2. **Milestone 1, player and wide views.** At Near and Wide the grey massing must show the drum in front of two wings. The main floor must be at 13.50 m and the second floor at 17.40 m, within 0.005 m. No ground may show through a floor. Walk from Near to the doors and in: no height or cover query may throw. The added cost must be recorded as the starting measurement for check 24.
3. **Milestone 1, edge case.** Without `?qa`, `playable(1026.2, -1563.5, 0)` and `insideWorld` must both be false, no test page may be requested, and a walk toward the school must stop at the same place as before the change. The centre distance is √(1047.44² + 1594.01²) = 1,907.4 m, against a limit of 1,300 m. With `?qa`, block one test page: the rest of the game must still start and run, and travel to the school must be refused. Separately, move one door 0.05 m into a wall end. The plan check must name it and exit with an error, and the last good public file must stay unchanged.
4. **Milestone 2, player view.** At Near by day the player sees two brick colours, concrete columns, white doors and the cross. Course height must be 75 ± 3 mm. The drum's outline must have no visible corner longer than 0.65 m (2π × 4.90 / 48 = 0.64 m).
5. **Milestone 2, wide view.** Compare Photo with the 2009 photograph side by side. The drum top must stand above both wings, the right wing must slope, and the drum's height over the door height must be within 10 percent of 10.70 / 2.13 = 5.02. A reviewer signs the match for shape and colour.
6. **Milestone 2, edge case.** Walk in through the front pair, out through the rear courtyard pair and back. A closed leaf must block a body and an open one must leave at least 0.85 m clear. Trying each exit-only door from outside must give the locked response. Until Milestone 6 adds the school day, `walk.stDavid.install` holds the front and rear pairs unlocked. No gap may show sky from inside the drum soffit.
7. **Milestone 3, player view.** Walk from High Street at game (1108.9, −1605.7) up the front steps to the doors. Eight risers must be 174 ± 3 mm (8 × 0.174 = 1.39 m) and the body must not catch. Leave by each exit-only door: every landing and step must meet the ground within 0.02 m. Then use the south driveway route without steps. Its slope must stay at or below 6 percent.
8. **Milestone 3, wide view.** At Field the track must ring the turf without gaps. Six lanes of 1.22 m must measure 7.32 ± 0.05 m across. The field area must be 8,211 ± 10 m². Lots, drives and grass must join within 0.02 m of height.
9. **Milestone 3, edge case.** In heavy rain and after 10 cm of snow, water and snow must lie on the ground and on the turf, not under the drum or on the lobby floor. A test ball of radius 0.11 m, added with `registerBody` and rolled down the front bank, must stop on or beside the steps without falling through.
10. **Milestone 4, player view.** From Lobby walk to the office window, sign in, then visit the cafeteria, library and chapel. Every plate number must match the table. The window must give a pass through the interact button. Sit in one seat in each room. The step-free route must reach the chapel by the lift, so this milestone delivers the working lift and the upper hall between it and the chapel. Milestone 5 finishes the rest of that floor.
11. **Milestone 4, wide view.** At Cafeteria and Chapel, compare with the plan and the 2023 photographs. The chapel must have fourteen stations, seven on each side, blue chairs, the altar and the coloured window behind the cross.
12. **Milestone 4, edge case.** Delay the interior file by 20 s and approach. The doors must stay shut without an error on screen, then work. Walk 80 m away before it arrives. The late result must be discarded.
13. **Milestone 5, player view.** Enter one room of each layout, climb each stair and use the lift. Every stair must have 24 risers of 162.5 ± 2 mm (24 × 0.1625 = 3.90 m). Room plates must read 201 to 229 and 100 to 119 as listed.
14. **Milestone 5, wide view.** At Gym all three courts must be visible with the folding walls open. The hall must be 130.1 − 80.7 = 49.4 m long and 87.7 − 62.5 = 25.2 m wide, within 0.10 m.
15. **Milestone 5, edge case.** Visit every room in both tables with a scripted walk. Each must be reachable through a door with the right access, or be listed as unknown and closed. Room `115` is open through both storeys, so a test ball added with `registerBody` at (126.0, 24.0), y 18.00, must land on the shop floor at 13.50 m and not on an unseen upper floor.
16. **Milestone 6, player view.** Start at the atrium at 09:29:00 and wait 9 minutes. The bell must ring at 09:30 and 09:35, for 3.0 ± 0.1 s. The visible students, at most 28, must come into the halls after the first bell, and at most 3 may still be there at 09:37. Every one of them must wear an allowed top and leg colour from `crowd.dress`. Other residents nearby must keep their own clothes.
17. **Milestone 6, wide view.** At Wide during "Lunch" students must stand and walk in front of the school. At the same view during "Break" there must be no uniformed student and the front doors must be locked.
18. **Milestone 6, edge case.** Jump from 08:00 to 13:00. The result must be `period-4` with no late bells. Repeat for Saturday 10 October, Thanksgiving on 12 October and the exam day 28 January 2027. The first two must be `locked` all day. Enter without a pass at "Class", with the inner doors held open by the test tool. A staff member within 3 m must show the office hint once in 60 s, no offence may be recorded, and the player must still be able to walk everywhere physically open. After signing in, the hint must stop until 14:10.
19. **Milestone 7, arithmetic.** For 200 school days with seeds 1 to 200, each plan must have 9 lunch groups and 3 period-2 groups to the mall, each of 2 to 5 students. Every mall group must have a matching spare. The route must be 1,602 ± 5 m. One way must be 1,602 / 1.40 + 90 = 1,234 s, within 5 s with fixed signals. A test group without a spare must be refused, because 2 × 1,234 = 2,468 s is over 2,400 s.
20. **Milestone 7, player view.** At "Lunch" follow the first group from the doors down the front steps to the edge of the grounds at High Street. They must stay on paths and leave the crowd there, not in front of the player's feet or in the air. `walk.stDavid.lunch` must then give their place on the route to Tim Hortons, 137 s from the doors. Wait at the edge: the same members must come back at the planned time and be inside before 11:35. Milestone 9 checks the walk to the shop itself. Then stand on the front steps from 10:50 to 10:57. Lunch groups must pass around the player without overlap.
21. **Milestone 7, wide view and edge case.** From a camera at game (1101.50, 14.00, −1665.07), target (1078.0, 13.0, −1610.0), 70°, groups must follow the walks to the front steps and none may cut across the grass bank. The planned route beyond the grounds must turn toward King Street. Repeat at −18 °C, set through the `weather-system` fixture: no mall group may leave. Close the school at 11:15 with `setOverride`: the plan must mark groups already out as gone home, and none may come back to the locked doors.
22. **Milestone 8, player view and damage.** Break one front door pane, one classroom window, one chair and one locker door. Each must break into its own parts, block or open the way correctly, and stay broken after a save and reload. Push a student: both bodies must react and neither may overlap by more than 0.02 m after 1 s.
23. **Milestone 8, wide view and full detail.** At Wide, Field and Photo, by day and at 21:00, compare the reduced models with full detail using frozen people, sky and wind. Every colour channel must be within 1/255 and the covered pixels must be identical.
24. **Milestone 8, performance.** Move along the drive for 60 s at "Lunch" with 28 students and 4 staff visible, or as many as the city list of 43 allows. Record the number shown. This item's outside must stay within 90,000 triangles and 70 draws at Near and 12,000 triangles and 16 draws at Wide. The loaded interior must stay within 150,000 triangles and 120 draws. Textures must use at most 48 MB. Preparation must take at most 4 ms in any frame. The 95th percentile frame time must rise by at most 1.5 ms over the same path with the school disabled.
25. **Milestone 8, edge case.** Make the drum file and then this item's save unreadable. The grey drum must appear with working collision, one line for each failure must be written to the log, the school must load with no passes or overrides, and every other feature must still run. Restore the drum file. The real drum must appear within 31 s without a reload. While the save is bad, sign in, break a window and reload. The pass must be gone and the bad record unchanged, because `save-state` protects it. The window must still be broken, because `damage-model` keeps its own record. Remove the bad record and repeat: the pass must also stay.
26. **Milestone 9, coverage.** The record must have one building part, one grounds part, the real entrance at (1065.0, −1585.8) within 0.1 m, the listed zones and roles, and school-day office hours. Counts must match the Coverage section. All other rows in the register must be byte for byte the same, including their digest. Only the map cells that the new part covers and the file revision may change besides this row.
27. **Milestone 9, player view.** When the boundary includes the school, repeat checks 7, 10 and 20 without the test region, starting from a normal walk along King Street, and follow the first lunch group all the way to Tim Hortons and back, with waits at the crossings. If it does not, run the same checks in the test region, report the walk beyond the grounds as pending and do not move the player.
28. **Milestone 9, wide view and edge case.** Follow one mall group from a high camera, 30 m behind and 20 m up, along the whole route if the map extension exists, or else to the edge of the grounds and back. Report which was done. No member may vanish, slide or change identity when pages load. Repeat without the mall item, which has no code today: the group must be counted as arrived at node 7915431804 and return on time.

The triangle, draw, texture and frame limits are chosen from the asset pipeline's limits for structure bays (32,000, 8,000 and 2,000 triangles) and the interior standard's pilot target. Nearby, three bays of the front are in full detail at most: 3 × 28,000 + 6,000 = 90,000. None of them, nor the 4 ms, 1.5 ms and 48 MB limits, has been measured. The builder must measure the frame time and memory with the school disabled in Milestone 1, and again before treating any limit as final.

## Out of scope

- `school-enrolment-k12`: catchments, attendance, report cards, snow-day decisions and truancy.
- `school-children-and-teachers`: homes, trips to school, teachers' days and after-school lives.
- `school-buses`, `school-drop-off-loops` and `job-crossing-guard`: buses, bus markings and guards.
- `conestoga-mall`: the mall building, shops and time spent inside.
- `clothing-layer-system` and `wardrobe-generator`: the garments themselves and personal choices.
- Light masts, goals, bleachers, road signs, beacons and message signs, which belong to the items named in Interfaces.
- The map extension beyond the present boundary, including High Street, Weber Street, King Street and the shops along them.
- Lessons as a playable activity, enrolling the player as a student, and the design of the 18-classroom addition before a real plan exists.
