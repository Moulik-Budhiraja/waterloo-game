# Waterloo Collegiate Institute

## Summary

Waterloo Collegiate Institute, called WCI, is the public high school at 300 Hazel Street. This item builds the long four-level brick school, its lawn, auditorium, main gym, cafeteria, running track, football field, tennis courts, portables and both parking lots. The school lies outside the walkable map today, so this item also moves the edge outward. On a school day about 1,440 teenagers arrive around the 8:15 bell and leave from 14:25. In the evening the player can watch a play, a game or a concert there.

## References

All pages and images were accessed on 24 December 2026.

### Sources and what each one gives

- **School news, 2 September 2026**: https://wci.wrdsb.ca/2026/09/02/welcome-to-the-2026-2027-school-year/. School hours are 8:15 to 2:25 and office hours are 7:45 to 3:30.
- **Bell schedule**: https://wci.wrdsb.ca/about/daily-bell-schedule/. The four blocks and the lunch hour used below.
- **School board calendar, 2026-27**: https://www.wrdsb.ca/blog/2026/03/25/the-2026-27-school-year-calendar/. School year dates. Only a search summary was read, so milestone 7 must check them on the page itself.
- **Student handbook, 2019-20**: https://wci.wrdsb.ca//files/2019/07/19-20-WCI-Student-Handbook.pdf. Where food is allowed, lockers, late slips, visitor badges, student parking and the ban on skateboards.
- **Photograph of the front, 16 May 2009**: https://en.wikipedia.org/wiki/File:Waterloo_Collegiate_Institute.jpg, by Tabercil, CC BY-SA 3.0. The best source for the entrance. It is older than the present forecourt.
- **Waterloo Collegiate Institute, Wikipedia**: https://en.wikipedia.org/wiki/Waterloo_Collegiate_Institute. Founded in 1960, grades 9 to 12, about 1,550 students in 2023-24, the Vikings, and the colours red, white and blue.
- **Tender specification for the 2026 renovation**: https://ggcontracting.ca/wp-content/uploads/2026/03/01-Specification-1.pdf, issued 3 March 2026. Use only its room names, levels and finishes, and nothing about hazards or security. Windows, doors, ceilings, lights and lockers were due to be renewed between June and October 2026.
- **City of Waterloo aerial archive**: https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer. Layer 44 is spring 2026 at 10 cm. A summer layer shows the field lines and shade trees. These give the forecourt, grounds and portables.
- **OpenStreetMap**: https://www.openstreetmap.org/way/43250597 for the building and https://www.openstreetmap.org/way/191983430 for the grounds. The track, courts, diamond and lots are also mapped.
- **Natural Resources Canada elevation, 1 m**: https://datacube.services.geo.ca/stac/api/search?collections=hrdem-mosaic-1m. Roof and ground heights were measured from it.
- **Community use of schools**: https://www.wrdsb.ca/community/community-use-of-schools/. Gyms and fields are rented on evenings and weekends. Only the search summary was read.

### Benchmark

Grand Theft Auto V, named in [the direction](../direction.md). Study its [official screenshots](https://www.rockstargames.com/V/screenshots) for large used buildings and worn grass. No footage was timed.

### Corrections to the wishlist entry

- **Arrive by 8:30**: the first block starts at 8:15, so arrivals peak just before 8:15, with latecomers after.
- **Pour out at 14:45**: the last block ends at 14:25. The crowd leaves from then and is gone by 14:45.
- **A gym**: the tender names three, A021, A021C and A025. Build the main gym as a public room and keep the others closed.

### Current game

- The school is not in `public/assets/campus.json`. It lies beyond the 1,300 m edge, and `tools/map.mjs` drops buildings out there. The nearest mapped block is 1200702376 at (1021, −880).
- The land pictures already show Hazel Street, the front loop, the lots and the tennis courts. The picture is black at the track. The ground height data covers the whole site.
- `public/assets/campus.json` has Hazel Street as a street, but no traffic lanes on it.
- The [landmark register](landmark-register.md) has a WCI record with one storey, no block, hours of 08:30 to 15:00 and a main entrance at (1008.2, −1108.1). All four are wrong. That entrance is the back corner of the shop wing.
- If one feature's `setup` fails, the whole map fails to start. If its `update` throws, that feature and every feature that requires it are released. This item must catch its own loading errors in both.
- `crowd.selected`, at most 43 people, holds everybody the player can talk to. This item's figures are outside it, so they speak one-way lines and hold no conversation.

Specs read: [landmark-register](landmark-register.md), [asset-pipeline](asset-pipeline.md), [material-library](material-library.md), [level-of-detail](level-of-detail.md), [landmark-interior-standard](landmark-interior-standard.md), [sports-rules](sports-rules.md), [campus-and-park-turf](campus-and-park-turf.md), [building-access-hours](building-access-hours.md), [daily-routine-planner](daily-routine-planner.md), [capture-harness](capture-harness.md) and [cigi-campus](cigi-campus.md).

## Player experience

Walking up Hazel Street from Laurier, the player sees a long tan brick building across a lawn. A wide walk leads to two flights of steps with red rails. Above six white doors, a folded concrete canopy spreads like wings under a tall white pierced screen.

**Morning.** From 07:35 students come in small groups, by bus and by car. Around 08:05 the steps are full. The bell sounds at 08:15 and the lawn empties.

**Class time.** Lit classrooms show behind the ribbon windows. The player can get a visitor badge at the Main Office. If they wander further, staff ask them to come back.

**Lunch and dismissal.** At 10:50 the lawn fills and groups walk toward the restaurants near Laurier. At 14:25 the bell rings, and within five minutes half the leaving crowd is outside.

**Evening.** The player can sit in the auditorium on show nights, and on the bleachers or gym balcony on game days. On weekends the track and fields are open.

The place should feel busy, ordinary and a little worn.

## Behaviour and numbers

Every value below is *measured* (elevation data or aerial), *mapped* (OpenStreetMap), *published* (a page above), *inferred* (worked out from evidence) or *chosen* (a design decision, with its reason).

### Frame and coordinates

World positions are metres east and south, as in `src/geo.ts`. The building uses its own frame. Its origin is the north-west corner of the classroom wing at (897.9, −1037.1). `u` runs along the wing away from Hazel Street, and `v` runs along Hazel Street toward Laurier. The angle is 29.1°.

- `x = 897.9 + 0.8738u + 0.4863v`
- `z = −1037.1 − 0.4863u + 0.8738v`

Heights are game heights, which are metres above sea level (CGVD2013) minus 330.

### Building volumes

The mapped outline has 50 corners, a perimeter of 723 m and an area of 7,693 m². Plan edges are mapped and agree with the elevation data within about 1 m, apart from the correction under the table. Roof and ground heights are measured.

| Part | u | v | Roof | Ground beside it |
|---|---|---|---:|---:|
| Classroom wing, west | 0 to 87 | 0 to 18 | 18.96 | 7.3 west, 4.6 at the rear |
| Classroom wing, east | 87 to 118 | 0 to 18 | 17.68 | 5.2 |
| North pavilion | 42 to 60 | −19 to −1 | 12.10 | 5.5 to 7 |
| Round drum | 28 to 42 | −19 to −6 | 13.75 | 6.7 |
| North strip, west | 65 to 88 | −8.4 to 0 | 11.82 | 5.5 |
| North strip, east | 88 to 118 | −8.5 to 0 | 9.26 | 5.2 |
| Link | 118 to 131 | −2 to 19 | 6 to 10 | 4 |
| Shop wing | 131 to 146 | −8.4 to 25.6 | 10.38 | 2.67 |
| South additions | 88 to 118 | 19 to 33.5 | 10.37 and 11.00 | 3 to 4.6 |
| Connecting wing | 43 to 59 | 18 to 52 | 14.19 | 7 west, 4.7 east |
| Gym block | 59 to 88 | 46 to 88 | 13.48 | 3.7 north, 2.8 south |
| Auditorium | 37 to 58 | 52 to 91 | 15.62 | 7.9 at the doors |
| Stage house | 38 to 60 | 91 to 103 | 18.64 | 2.57 |
| Low front strip | 30 to 37 | 67 to 95 | 6.36 | 2.5 to 4.3 |
| South-west room | 22.7 to 37 | 94 to 103 | 6.27 | 2.53 |

**Correction.** OpenStreetMap puts the front corner of the auditorium at v 55.5. The aerial puts the entrance wall at u 39.5, from v 51.3 to 63.8, and then steps it forward to u 37. The elevation data agrees: at u 39 to 41 the roof starts at v 52. Use the aerial position. All openings move with it.

### Floors

Four levels fit between the ground and the roof of the classroom wing: (18.96 − 4.20) ÷ 4 = 3.69 m each. The tender confirms four levels.

The game's interiors and the capture harness count from 1, like the school. The register counts from 0. The layout needs `publicLevels: 4`. The lower south block, sloped auditorium floor and connecting wing are `room.decks` inside their level, joined by `room.stairs`.

- **Level 1, south block** (floor 2.90, register 0): gyms, change rooms, fitness room.
- **Level 1, elsewhere** (4.20, register 0): cafeteria, shops, art.
- **Level 2** (7.90, register 1): front doors, foyer, auditorium, offices, music, some labs.
- **Level 3** (11.60, register 2): classrooms, upper foyer.
- **Level 4** (15.20, register 3): science labs, classrooms.

Floor heights are inferred. The lower south block explains a strip roof at only 6.36 m and ground of 2.8 m beside the gym. Its floor meets 4.20 m by eight risers of 162.5 mm (8 × 0.1625 = 1.30 m) and a ramp at 1:12 that needs 15.6 m plus a landing.

In the connecting wing the photograph shows two rows of windows above the grass, and the roof is at 14.19 m. Its upper floor is therefore inferred at 11.00 m, and four risers of 150 mm lead up to Level 3. This is the least certain floor. Milestone 1 must compare it with a street photograph taken along the wing.

### The front entrance

The photograph was scaled by assuming that each door is 0.95 m wide. Its 12.8 m wall then matches the 12.5 m in the aerial. Its height above the doorstep of 7.7 m gives 7.9 + 7.7 = 15.6 m, which matches the measured roof.

All parts come from the photograph unless another basis is given.

- **Wall** (measured): u 39.5, v 51.3 to 63.8, tan brick.
- **Doors**: six glazed leaves 0.95 × 2.10 m in white frames, centred at v 57.7, with a dark transom row 0.7 m high.
- **Canopy** (also aerial): 10.3 m wide, 4.5 m deep, folded concrete. Peak at 11.9 m, outer edges at 11.4 m. Two tapered legs 7.2 m apart.
- **Screen**: 7.4 m wide, from 11.5 to 15.4 m. Six bays by two rows of white pierced blocks in white frames, with dark glass behind.
- **Letters**: white, 0.30 m capitals, four centred lines on the brick left of the screen: Waterloo, Collegiate, Institute, 300.
- **Roof edge**: pale metal band 0.30 m high.
- **Upper steps** (counted, height measured): four risers of 175 mm, from the landing at 7.20 m to 7.90 m.
- **Lower steps** (counted, height measured): eight risers of 125 mm, from about 6.2 m to the landing.
- **Rails**: red pipe, 0.90 m high (interior standard), both sides.
- **South wall** (also aerial): curved and white with a red rail, beside a path down to a lower door at u 30, v 68, ground 4.28 m.

The 2026 work replaced windows and some doors, so the new frames may not be white. Milestone 2 checks the frame colour against a photograph taken after October 2026. White is used until then.

The wall right of the entrance has dark red vertical strips in the brick, 0.35 m wide about every 4 m (inferred). The wing on the left has dark red panels between white mullions and ribbon windows.

### Forecourt and front lawn

- A concrete walk 6 m wide runs from the loop at u 0 to the lower steps at u 24, centred at v 57.7.
- An L-shaped concrete path 2 m wide goes around the lawn north of the steps, and gives a route to the doors without steps. It rises from about 5.7 to 7.9 m. Its length of about 38 m gives 2.2 ÷ 38 = 1:17, which is gentler than the 1:12 limit. That it is the accessible route is inferred.
- Long planted beds with small shrubs line both sides of the upper steps. Armour stones edge one bed near the loop.
- A row of bike racks stands along the south edge of the walk. Allow for ten bikes (chosen) until milestone 3 counts the racks in the aerial.
- A white flagpole 10 m high (chosen from the photograph's proportions) flies the Canadian flag. Leave out the 2009 panel sign beside it, which the 2026 aerial does not show.
- The front loop is a one-way road 6 m wide between Hazel Street and the building, with a sidewalk 6 m wide along the lawn. A yellow striped crossing spans the loop. A white striped crossing, already mapped as a footway, spans Hazel Street around (905, −972.6).
- Seven young trees in mulch rings and three old shade trees stand on the lawn. A garden with a ring of stones lies on the north lawn near (971, −1100).

**Ground support.** Terrain alone cannot carry steps, and `Surfaces.deck()` covers only another part of the map. Call a new `wciFloor(x, z)` from `Plan.floor`, as the city gallery does with `galleryFloor`. It holds the steps, step-free path, portable landings and bleachers. It joins tread centres in a straight line, so a foot can differ from the drawn tread by half a riser. Each riser is under the 0.31 m limit of `sweepGround`.

### Grounds

- **Running track**: oval around (1087, −987). The 13 mapped points give a line 407.5 m long. Tan crushed stone 3 m wide, no lane lines.
- **Football and rugby field**: inside the track. Goal lines pass through (1046.4, −957.8) and (1128.0, −1016.0), 100.2 m apart, matching the 110 yards (100.58 m) of a Canadian field. Width 59.4 m. White lines and hash marks are visible in the summer aerial.
- **Goalposts**: at those two points. White H posts, crossbar 3.05 m high and 7.2 m wide.
- **Soccer pitch**: goals at (1108.7, −1061) and (1071.7, −1146), 92.7 m long and 50 m wide (chosen to clear the portables). No lines are visible, so mark corners with cones on game days.
- **Ball diamond**: dirt centred near (1108, −1138), backstop on its north-north-east side, two benches. It shares grass with the soccer pitch, so only one is in use at a time.
- **Bleachers**: centre (1059.9, −1029.1), five rows, 18.5 × 2.8 m. At 0.46 m a person each row holds 40, so 200 seats.
- **Green shed**: (1061.9, −1037.6), 5.6 × 3.4 m, locked.
- **Tennis**: four fenced courts from (984.8, −949.4) toward Laurier. Worn asphalt, white tennis lines and yellow lines inferred to be pickleball.
- **Portables**, each 10.1 × 7.4 m: an east row of six at (1044.5 + 3.85k, −1032.6 − 10.65k), k from 0 to 5. The two southern ones are dark grey, the others white.
- **More portables**: white at (1041.8, −1125.4), (1047.4, −1115.9) and (1019.9, −1031), grey at (1054.2, −1120.1), a beige pair at (1027.2, −1058) and dark grey at (1036.4, −1066.2).
- **Lots across Hazel Street**: lower, 2,000 m², about 66 cars. Upper, 4,206 m², about 140 cars. Both at 30 m² a car.
- **Yard drive**: from Columbia Street near (1070, −1190), past the shops, to Hazel Street near (945, −930). Asphalt 6 m wide.

The portables number 6 + 3 + 2 + 1 + 1 = 13. Each has a wood step and landing 0.9 m high (chosen from the usual type) and a wall unit for heating. Milestone 4 counts the painted stalls in the aerial and replaces the two lot estimates.

### Rooms the player can enter

The tender gives names, levels and finishes. Positions below are inferred from the volumes. Only these rooms are open.

- **Foyer** (u 40 to 58, v 52 to 64, floor 7.90): carpet, brick side walls, trophy case, ticket table, doors to auditorium and gallery. Open school days and events.
- **Upper foyer** (same plan, floor 11.60): behind the pierced screen, benches, stairs down. Events.
- **Main Office counter** (u 45 to 51, v 40 to 50, floor 7.90): counter, bench, badge book. Office hours.
- **Auditorium** (u 37.5 to 57.5, v 64 to 91, floor 7.90 to 6.70): 540 places, plaster walls, carpet aisles. Events.
- **Stage** (u 38 to 60, v 91 to 103, floor 7.60): wood floor, curtains, lights. Closed unless a drama item opens it.
- **Main gym** (u 60 to 88, v 47 to 67, floor 2.90): wood floor, six hoops, balcony on the north side. Games, rentals.
- **Cafeteria** (u 44 to 58, v 19 to 43, floor 4.20): dark beige and cream 12-inch tile, concrete walls, 24 tables of 8, serving counter at v 43. Lunch, events.
- **Corridors** (middle of each wing, v 8 to 10.5, all floors): terrazzo, lockers both sides. Open House only, except the route from the foyer to the gym and cafeteria.
- **Eight classrooms** (both sides of the Level 3 corridor, v 0 to 18, floor 11.60): desks, whiteboard, teacher's desk. Open House only.
- **Washrooms** (beside the foyer and gym, floors 7.90 and 2.90): plain fixtures, one accessible stall in each. Open with the room beside them.

**Auditorium seating** is chosen, because no source gives the number. Side aisles and two inner aisles take 4 × 1.4 = 5.6 m of the 20 m width. The other 14.4 m holds 27 seats at 0.52 m (8 + 11 + 8). Twenty rows at 0.90 m and a 1.5 m cross aisle take 19.5 m. They fit from v 67.0 to 86.5. That is 20 × 27 = 540 places, of which four are wheelchair spaces at the cross aisle. The floor falls 1.20 m over 23 m, which is 1:19.

**Main gym.** The floor is 28 × 20 m. The basketball court is 25.60 × 15.24 m, the usual high school size of 84 × 50 feet, which leaves 1.2 m behind each end line and 2.38 m at the sides. The end walls need pads. The balcony has three rows of 40, so 120 seats. The handbook confirms a gym balcony, but its size is chosen to fit the wall. The ceiling is at 12.0 m.

**Cafeteria.** The room has 14 × 24 = 336 m² for 192 seats, or 1.75 m² each. The kitchen behind the counter is closed.

**Other rooms.** Guidance, music, science labs, computer labs, art rooms, shops, the fitness room, the other two gyms and the staff room are closed. Their windows show a lit shallow room image with the right furniture. Doors on an open route have a plate. The tender names no library, so label none.

Door plates are 200 × 150 × 6 mm with their centre 1.50 m above the floor, and show the room number from the tender. Lockers are 0.30 m wide and 1.80 m high, in blue and red (chosen from the school colours), with combination locks.

### The school day

A school day is a weekday from Tuesday 8 September 2026 to Monday 28 June 2027, apart from these dates:

- Professional development days: 26 October, 3 February and 23 April.
- Breaks: 21 December to 1 January and 15 to 19 March.
- Public holidays: 12 October, 15 February, 26 and 29 March and 24 May.

After June 2027, repeat these dates by the same weekday of the same month. That rule is chosen because later calendars were not found. No system closes schools for snow today. Until `closures-and-snow-days` is built, only this item's test control `closed(date)` can cancel a school day.

- Main Office: 07:45 to 15:30
- Block A: 08:15 to 09:30
- Block B: 09:35 to 10:50
- Lunch: 10:50 to 11:50
- Block C: 11:50 to 13:05
- Block D: 13:10 to 14:25

A bell rings at each start and end: one tone of 3 s, 75 dBA at 10 m outside. Both are chosen so that it is heard on Hazel Street but not at Laurier. The audio system takes a gain, not dBA, so a builder must set the gain by measuring. Ring only for a crossing in a clock receipt whose `reason` is `tick`, because the raw events sent during a jump do not say that time was skipped.

**How many students.** Enrolment is 1,550. Attendance is 93 percent (chosen), so 1,550 × 0.93 = 1,441 are present. Staff number 110 (chosen, about one for every 14 students).

**Arrival and departure.** The shares are chosen so the crowd peaks just before the bell and empties quickly. Between rows the number changes in a straight line.

| Arrived by | People | Left by | People |
|---|---:|---|---:|
| 07:35 | 0% (0) | 14:25 | 0% (0) |
| 07:45 | 5% (72) | 14:26 | 5% (63) |
| 08:00 | 30% (432) | 14:30 | 50% (634) |
| 08:10 | 80% (1,152) | 14:35 | 85% (1,078) |
| 08:15 | 97% (1,397) | 14:45 | 100% (1,269) |
| 08:25 | 100% (1,441) | | |

Counts are rounded down. Twelve percent stay after class for teams and clubs: 172 people. The other 1,441 − 172 = 1,269 leave. The busiest arrival minute has 50% × 1,441 ÷ 10 = 72 people. The busiest departure minute has 45% × 1,269 ÷ 4 = 143. A person needs about 2.5 minutes to leave the site (chosen from its size), so the peak outside is 143 × 2.5 = 357 people. The limit of drawn figures is 400.

**How they travel** (chosen, because no figures were found): 45 percent walk, 25 percent take GRT, 15 percent are driven, and 5 percent each use a school bus, their own car or a bicycle. Own cars number 72. With 110 staff cars, the two lots need 182 of about 206 stalls. Students park in the lower lot and the back row of the upper lot, as the handbook says.

**Which door** (chosen): 50 percent use the front doors, 20 percent the lower south door, 20 percent the rear yard doors and 10 percent the north doors. The door closest to a person's way home is preferred.

**Lunch.** 45 percent leave the grounds, 25 percent use the cafeteria in two sittings, and 30 percent stay in corridors, the foyers and on the lawn (chosen). Each sitting is 1,441 × 0.25 ÷ 2 = 180 people, under the 192 seats. In rain, snow or cold below −10 °C, the share that leaves falls to 20 percent and the rest stay indoors.

**Class time.** In each block one gym class of 28 uses the track or field when it is dry and above 5 °C, and the main gym otherwise. Classes also change over at the portables between blocks.

**Who is who.** Each student has a stable number from 0 to 1,440. The number, the date and the seed decide arrival time, door, travel and lunch choice, so a reload gives the same day. Students are 14 to 18 years old, walk in groups of one to five and carry backpacks. Their looks follow the game's shared mix for Waterloo. They never offer flirting, romance or adult content to anyone, and no other item may add those to them.

### Visitors and staying where you should

- The front doors are unlocked on school days from 07:45 to 15:30, from one hour before each public event until 30 minutes after it, and during rentals. All other doors open for arrivals from 07:45 to 08:25, at lunch, and from 14:25 to 14:45. Every door always opens from inside.
- Press E at the Main Office counter. This is an `interaction-arbitration` offer on the counter, not a conversation. The office worker writes a name in the book and gives a visitor badge. It takes 6 s, and walking away cancels it. The badge is valid until 15:30. It allows the foyer, the office, the cafeteria at lunch and the washrooms.
- Someone without a badge in a staff or student area is noticed within 12 m and in plain view. The first staff member asks them to go to the office, as a spoken line with a subtitle. After 30 s a second request is firmer. After 90 s staff walk with them to the nearest exit. No trespass system exists, so nothing more happens until one does. Distances and times are chosen so an honest visitor can always leave in time.
- Test plain view with `perception`'s `probe(pose, sample)`, from the staff member's eye pose with `max: 12` to the player's chest at 1.38 m. The view is 55° to each side. Its range for movement is 4 + 36q m, where q is light, from 0 to 1 indoors. A room without a light map reads 0, so staff would see only 4 m. Every open room and corridor therefore exports a light map with at least 0.30 on the walking area (chosen), which gives 14.8 m.
- Staff never touch a player who is leaving. The player can sneak, and nothing teleports them out.
- Skateboards are not allowed on the grounds. In school hours staff say so once.

### Events

All dates are chosen and avoid the board's breaks. The events calendar's `register` only cancels, reinstates or moves sessions it already has, so add these to its catalogue in `programmes.ts` and `places.ts`. Evening entry uses register route bindings with their own `route` key and `hours`, given through `attach`.

- **Fall play**, auditorium: 19 to 21 November 2026, 19:00 to 21:15.
- **Winter concert**, auditorium: 9 December 2026, 19:00 to 20:45.
- **Musical**, auditorium: 15 to 17 April 2027, 19:00 to 21:30.
- **Open House**, foyer, cafeteria, gym and Level 3: first Thursday of December, 18:30 to 20:30.
- **Football**, field: 17 September, 1, 15 and 29 October 2026, 15:00.
- **Basketball**, main gym: Tuesdays and Thursdays, 17 November to 11 February, on school days, 15:15.
- **Soccer**, soccer pitch: Mondays and Wednesdays in May, on school days, 15:15.
- **Community rentals**, main gym: Monday to Thursday 18:00 to 21:30, September to June, except Open House.
- **Open grounds**, track, fields, tennis and bleachers: outside school hours, dawn to 22:00.

A show ticket costs $12 and a game is free (chosen as school prices). Between 60 and 95 percent of the 540 places fill, picked by the seed and date. The show itself is a simple staged loop of students in costume with a 10 minute break. A drama item may replace it.

### Sports

This item owns no rules. It opens matches with [sports-rules](sports-rules.md) and supplies surfaces.

- **Football** copies `football-varsity` with four quarters of 12 minutes, 12 players a side.
- **Basketball** copies `basketball-league` with two halves of 16 minutes.
- **Soccer** copies `soccer-league` with two halves of 35 minutes.
- **Track** uses the `race` family. The line is 407.5 m long, so a one-lap 400 m race starts 7.5 m ahead of the finish line.

The three game lengths are chosen, because the high school association's rules were not read. The gym has an electronic scoreboard, 2.4 × 1.2 m, on the west wall. The field has a small wheeled one near the bleachers. Both show only values from `snapshot()`. Home teams wear red, white and blue and are called the Vikings.

A match crowd is 40 to 160 people on the bleachers and 30 to 110 in the balcony, by seed (chosen, below the 200 and 120 seats).

### The walkable edge

Most of the school lies outside the edge. The main door is 1,428 m from the centre, but the edge there is at 1,300 m. Add one smooth bulge to `edgeRadius` in `src/geo.ts`. With `a` as the angle from the centre:

`extra = 420 × smooth(−1.02, −0.86, a) × (1 − smooth(−0.68, −0.53, a))`

Add `extra` to every value returned for u above 0 and v below 0. The two small bumps already in that branch are at other angles and stay. A script gave these margins:

- Grounds, north-east corner (1125.6, −1193.0): 1,720.0 − 1,677.0 = 43.0 m spare.
- Yard drive at Columbia Street (1057, −1214): 1,720.0 − 1,646.6 = 73.4 m.
- Grounds, east corner (1179.4, −994.9): 1,720.0 − 1,578.9 = 141.1 m.
- Columbia and Hazel (832.6, −1102.0): 1,569.2 − 1,418.3 = 150.9 m.
- Upper lot, west corner (798.5, −1031.0): 1,611.5 − 1,341.2 = 270.3 m.

The bulge adds 20.9 hectares. The steepest part moves 2.81 m outward for each metre along the edge, so a player slides along it without a jump. The farthest points are x = 1,323 and z = −1,282. They fit the ±1,792 m surface data and the ±1,824 m ground data.

## States and edge cases

- **Loading.** The exterior appears with the street. Until the models, collision and ground are all ready, a plain brick block with the correct volumes stands in. One step swaps the drawing, collision and rigid bodies together.
- **Rooms.** Add the school to the `glazed` list in `src/interiors.ts`, which loads rooms at 74 m on desktop and 60 m on touch. Without it the ranges are 42 m and 32 m. The level-of-detail service prepares openings within 74 m and shows them within 60 m on every device. Until a room is complete its door is locked and its glass shows a shallow room image.
- **Loading fails.** The plain block or locked door stays, with one warning that names the asset. Try again after 10 s, and after that only when the player leaves 100 m and returns. The rest of the game continues.
- **Late load and restart.** Every load has a generation number. A result from an older generation is dropped and its memory freed. Starting twice never makes two schools.
- **Player in the way.** If a new wall would overlap the player, wait until they are 0.30 m clear. A saved position inside a wall uses the game's search for free ground.
- **The edge.** The bulge is plain code and does not depend on loading. If the school fails to load, the player can still walk there.
- **Time jumps.** The clock only skips forward. A skip places students directly by the tables. Nobody walks backward and no bell rings for a time that was skipped.
- **Chosen time.** When the player picks a time of day, the clock stands still. Counts then hold, figures already walking finish their walk on session time, and no bell rings.
- **Player inside at closing.** A closing line plays 10 minutes before closing and again at closing. Thirty minutes after closing, one corridor light in four stays on.
- **Crowd in the way.** Students walk around the player and do not push. If a door is blocked for 5 s, they use the next one. If every door is blocked they wait, and leave when one is clear.
- **Bus late or missing.** Students wait at the stop and walk after 25 minutes (chosen, longer than a normal gap between buses).
- **Weather.** In rain students hurry and hoods go up. Outdoor games stop for thunder, by the sports rules. The track becomes darker and soft but walking speed stays the same. Snow covers the field, steps are cleared by 07:30, and outdoor games move by one week.
- **Field in use.** The diamond and soccer pitch share grass. A booking holds one and shows the other as busy. If the player stands on the pitch, the sports item stops play and an official asks them to move.
- **Full house.** When all 540 places are held, E at a seat does nothing and the usher says that the show is full.
- **Reload during a show.** The player returns to the game's normal start. Their seat is free again. The ticket stays valid that evening.
- **Hit by a vehicle.** Brick is marked and the car deforms and stops. Shell walls register themselves with the `masonry` profile and are removable, so about seven 60 DP hits on one segment open a hole. Rails bend and chain-link gives way. Register goalposts with `removable: false` and a portable's steps with `removable: true`. The person or car takes the matching force.
- **Thrown objects.** A ball bounces off brick, the gym floor and the pads by their material values. A strong throw breaks a pane.
- **Danger.** If a weapon is shown or fired, students and staff run away from it through the nearest doors. The day stops, and starts again on the next school day. The police and news owners react.
- **Damage and repair.** Broken glass is boarded after one day and replaced after five, both chosen. The damage model saves parts but never schedules a repair, and its times are not calendar dates. So this item saves the calendar instant of each break and calls `beginRepair`, `advanceRepair` and `finishRepair`.
- **Saving.** The item's own save has a `version` and an `accepts` test. It holds the badge, the ticket, break instants, moved bookings and the day stopped by danger. Bad data is refused and the item starts with none.
- **Missing services.** `ctx.get` throws for a feature outside `requires`, so each fallback below is ordinary code, replaced when that service is built. If a service in `requires` stops, this item is released with it and its rooms close. If a sports adapter reports `closed`, end the match without a result and free the field.

## Interfaces

Runtime code goes in `src/things/waterloo-collegiate-institute/`, tools in `tools/things/waterloo-collegiate-institute/` and exports in `public/assets/things/waterloo-collegiate-institute/`. The interior plan is `tools/things/waterloo-collegiate-institute/interior/plan.json`.

### Provided

The service is `WaterlooCollegiate`.

- `plan()` returns volumes, floors, rooms, openings and grounds. Each has a basis label.
- `day(date)` returns whether it is a school day, the reason if not, the bell table and events.
- `state(instant)` returns `closed`, `arriving`, `class`, `break`, `lunch`, `leaving`, `event` or `rental`. If two apply, a public event wins, then the school day, then a rental.
- `flow(instant)` returns arrived, departed, inside and outside counts, by door and way of travel.
- `student(number, date)` returns that student's arrival time, door, travel and lunch choice.
- `surfaces()` returns the playing surfaces, and `book(surface, from, until, owner)` returns a booking or `busy`.
- `seats(room)` returns seats and who holds them. `badge()` returns the player's badge.
- `subscribe(listener)` sends `ready`, `failed`, `bell`, `stateChanged`, `eventStarted`, `eventEnded` and `booked`, once each, after the change. Each listener has its own error guard. The returned remover can be called twice.

A test page with `?qa` also has `walk.wciQA`, through a new getter in `src/main.ts`: `ready(part)`, `parts()`, `failAsset(key)`, `release(key)`, `clock(instant)`, `closed(date)`, `audience(count)`, `crowd(count | 'auto')`, `traffic(on)`, `car(position, yaw, speed)`, `contact(part, dp)` and `detail('full' | 'auto')`. Each milestone delivers the calls that its own checks use.

- `clock` first calls `walk.clockQA.unpin()`, because the harness pins the time, then `skip`. It throws for an earlier instant.
- `failAsset` makes this item's loader refuse a key. A real failed request would make the harness reject the take.
- `registerCapture('waterloo-collegiate-institute', adapter)` accepts the same settings as fixture data, applied before the take. The harness cannot call a control, reload or change the weather during a take. Checks that need this use the item's own Playwright script, `tools/things/waterloo-collegiate-institute/play.mjs`.

**Items that use this one.** `school-children-and-teachers` lists it as a dependency. It takes over the people through `day`, `flow` and `student`, and this item stops making its own figures in the same step. `sports-rules` names this place as a match owner. `school-buses`, `school-drop-off-loops` and `school-enrolment-k12` can read `day` and the loop's position. The last one should add WCI to its dependencies.

### Used

Only installed items may go in `requires`: `landmark-register`, `asset-pipeline`, `material-library`, `level-of-detail`, `ground-surfaces`, `interior-shell-kit`, `exterior-door-family`, `door-handling`, `sign-face-generator`, `damage-model`, `physics-and-ragdoll`, `navigation`, `events-calendar`, `game-clock`, `resident-model`, `perception`, `economy`, `weather-system`, `subtitles-and-captions`, `interaction-arbitration`, `audio-system`, `night-light-rendering`, `seasonal-phenology`, `surface-weather-layer`, `placement-data` and `save-state`.

**Installed.**

- Models: `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor`.
- Finishes: `openMaterials`, `registerFinish`, `surfaceAt`.
- Detail and glass: `registerPart`, `registerOpening`, `prepareViews`.
- Identity, hours and zones: the register's `get`, `access`, `attach`, after the correction below.
- Ground and track: `stageGround`, `groundReady`, `supportsAt`, for terrain only here. If a stage is refused, keep the present ground and report the grounds as incomplete.
- Cleared snow: `contribute(owner, 'snowDepthM', reader)` of `surface-weather-layer`. It takes one owner for the whole map, so the reader returns `null` away from the school's paths. A ground cell is drawn clear only after `sample` has read it, so read every path cell once.
- Tickets: `transfer` of `economy`. This item keeps the ticket, because no ticket service exists.
- Letters and plates: the sign face generator. Its `Content` owner list is closed, so add this item in `owners.ts`.

**No code yet**, with the fallback this item builds:

- Rooms, `landmark-interior-standard`: keep the plan in its format, check it with this item's script and build with the interior shell kit.
- Games, `sports-rules` (`open`, `snapshot`, `subscribe`): teams practise with no score, and scoreboards stay dark.
- Grass and lines, `campus-and-park-turf` (`registerSite`): draw the lines in the ground texture.
- Doors by schedule, `building-access-hours` (`bind`): use the times in this spec with door-handling.
- Daily plans, `daily-routine-planner` (`register`): use the flow tables here.
- Desks, `classroom-kit` (`plan`, `mount`): place simple desks from the plan file.
- Crowds, `crowd-rendering`: draw at most 400 instanced figures here.
- Trees, `city-tree-inventory`: add them to `trees` in `campus.json`.
- GRT bus and stop items: students walk to the stops at (875.9, −1113.8), (857.2, −1069.1) and (859.5, −1045.1), then leave out of the player's sight.

### Changes to existing files

- `src/geo.ts`: the bulge in `edgeRadius`. `RADIUS` and `PARK_REACH` keep their values.
- `tools/city-region.mjs`: `reach` becomes at least 1,721 and `regionKey` gains `-wci`, so old downloads are not reused. If the Seagram Lofts bulge is there already, keep the larger reach and both names.
- `tools/map.mjs`, `public/assets/campus.json`: rebuild. The new edge lets the school and its neighbours pass the filters at lines 107 and 126. Line 171 never marks a `school` as `visit`, so add an exception for way 43250597, and give it 4 levels.
- Land pictures: rebuild the tiles that hold the track and east grounds, which are black today.
- `src/buildings.ts`, `src/layout.ts`, `src/interiors.ts`, `src/site.ts`: connect the shell, rooms and grounds as the city gallery does, through `publicLevels`, `planEntries`, `Plan.floor`, `glazed`, `fullStack`, `buildInterior` and the skin choice. Skip the plain block when the model is ready.
- `src/main.ts`: the `wciQA` getter.
- `src/sound.ts`: a crushed-stone footstep. Today every step is asphalt, grass or paving.
- `src/things/events-calendar/programmes.ts`, `places.ts`: the events above.
- `tools/things/landmark-register/city.json`, `city.mjs`: four levels, the building block, main entrance at (960.5, −1005.9), and hours of 07:45 to 15:30 on school days with an empty exception for each other weekday. Make the foyer a `public` zone, because without one the register never reports the school as open. Use `conditional` zones for the other open rooms and `staff` zones for the rest. Run `import.mjs` again. Do not change the record ID.

**Users of the edge.** `src/hud.ts`, `src/physics.ts`, `src/travel.ts`, `src/paths.ts`, `src/encounters.ts`, `src/stalls.ts`, `src/rail-bed.ts`, `src/layout.ts`, `src/park-choice.ts`, `src/park-gym.ts`, `src/park-stadium.ts`, the player controller, world streaming, placement data, the capture harness and many map tools in `tools/` use `edgeRadius` or `insideWorld`. They need no edit, but the map tools must run again. A script found 51 mapped blocks with a corner in the new area. They keep their present look.

**Traffic lanes.** `tests/streets.test.mjs` requires each open lane to end at least 135 m beyond the edge. A script over the lanes found six ends that would fail:

- **Columbia Street West**, four lanes: end near (905, −1138) at 1,488 to 1,494 m from the centre, needed to 1,776 to 1,799 m.
- **Hickory Street West**, two lanes: end near (1118, −866) at 1,449 to 1,451 m, needed to 1,844 to 1,848 m.

The needed distance changes with the angle. In a straight line along Columbia Street the new end is near (1265, −1312), about 400 m further, where the distance is 1,859 m and the need is 1,855 m. Hickory Street needs a similar extension along the mapped street, or a link into a lane of the street it meets. Do not loosen the test. Hazel Street needs two new lanes between Columbia Street and University Avenue, for the drop-off traffic.

These tests read the edge and must still pass: `albert-princess`, `area`, `bricker`, `city`, `city-perimeter`, `city-survey`, `garage-links`, `park`, `park-lake`, `park-transit`, `streets`, `streets-uptown` and `travel`.

## Coverage

- **Public high school at 300 Hazel Street, near Laurier**: volumes, front entrance, the edge and Hazel Street.
- **Classrooms**: eight open at Open House, others behind windows, 13 portables. Desks later from `classroom-kit`.
- **A gym**: main gym with court, balcony and scoreboard. Rules from `sports-rules`.
- **The auditorium**: 540 places, stage, shows.
- **Sports fields**: track, football field, soccer pitch, diamond, tennis. Grass later from `campus-and-park-turf`.
- **Teenagers arrive and pour out**: the arrival and departure tables, until `school-children-and-teachers` takes over.

**Coverage report.** The check script lists 15 volumes, 50 outline corners, 13 portables, 2 lots, 4 tennis courts, 5 other sports surfaces (track, football, soccer, diamond, main gym), 540 auditorium places, 120 balcony seats, 200 bleacher seats, 192 cafeteria seats and 8 open classrooms. Any missing part is an error.

**Not settled by evidence.** The connecting wing's floors, room positions, seat numbers, the new window colour, stall counts and the travel shares.

## Art direction

**Shape.** Long, low and flat, with strong horizontal bands of glass. Keep the canopy and screen crisp: thin concrete edges, clear shadow under the fold, real depth in every pierced block.

**Materials**, each with its library parent in brackets:

- **Tan brick** (brick): 190 × 57 mm faces, orange-buff with 10 percent darker units and grey joints.
- **Dark red panels** (metals): matte, slightly faded on the south side.
- **White frames** (metals): thin, dusty at the sills.
- **Pierced screen** (concrete): white blocks with a square pattern and dark glass behind.
- **Canopy and steps** (concrete): pale grey, with rain streaks at the low edges and rounded step noses.
- **Terrazzo** (concrete): grey-beige with small chips, polished in the middle of the corridor.
- **Gym floor** (wood): warm maple with scuffs under the hoops.
- **Crushed stone** (asphalt, because the library has no gravel): tan, with a darker inner line where people run.

Wear follows the library's shares of 20 percent clean, 65 percent used and 15 percent worn. Worn grass shows between the goalposts, at the diamond and along short cuts across the lawn.

**Light.** Classrooms use even, neutral light. The foyer is warmer. At night only the entrance, some corridor lights and any room in use are lit. No field floodlights were identified in the aerial, so games end before dark.

**Detail levels.** Near models have real reveals, mullions, screen holes, rails and mesh. Middle models keep the screen's pattern, every reveal and the canopy fold. Far models keep roof heights, window bands, red strips and the screen's grey tone. The level-of-detail service chooses by projected error. No change may be visible.

**Budget.** These are chosen ceilings with everything in view, as triangles / draws. Nothing has been measured.

- 241 facade bays of 3 m (723 ÷ 3) at 600: 144,600 / 24
- Roofs, solar panels and roof units: 30,000 / 10
- Canopy, screen, doors and letters: 24,000 / 8
- Forecourt: 18,000 / 8
- Sports grounds, fences and bleachers: 60,000 / 20
- 13 portables at 2,500: 32,500 / 8
- **Exterior total: 309,100 / 78**
- Foyers, office and auditorium: 160,000 / 120
- Main gym: 90,000 / 60
- Cafeteria: 70,000 / 50
- Corridors and eight classrooms: 110,000 / 100
- **Interiors total: 430,000 / 330**
- 400 figures at 800: 320,000 / 16

The interiors stay under the interior standard's ceiling of 448,000 triangles and 384 draws. The worst outdoor scene is dismissal: 309,100 + 320,000 = 629,100 triangles and 78 + 16 = 94 draws. Room images behind glass are part of the facade bays. One shadow pass can repeat the outdoor scene. A full house shows at most 400 figures and merged seated figures for the rest, inside the same 320,000 triangles. Each exported section must also meet the pipeline's limit of 32,000, 8,000 and 2,000 triangles and 16, 8 and 4 draws.

Five new texture sets (tan brick, screen, canopy concrete, terrazzo, gym floor) at 1,024 pixels in BC7 or ASTC 4×4 take 5 × 4.194384 = 20.97 MB. One 512 set for letters and plates takes 1.05 MB. The total is 22.02 MB with all of them loaded, and the ceiling is 24 MB.

**Approval.** Use the pipeline's `campus-bench` as the finish reference. Compare the entrance side by side with the 2009 photograph. Do not ship photographs as textures. The Viking logo needs an original drawing, not a copy.

## Milestones

```json
[
  {"title":"Site data, walkable edge and register record","goal":"Add the bulge, rebuild the map, extend the traffic lanes, correct the register record and place plain volumes with collision, so the player can walk to the school and around it."},
  {"title":"Finished building exterior","goal":"Replace the plain volumes with the brick, glass, panels, canopy, pierced screen, letters, roofs and doors at all detail levels, checked against the photograph and aerial."},
  {"title":"Forecourt, loop and front lawn","goal":"Build the walk, steps, rails, step-free path, planted beds, bike racks, flagpole, loop road, both crossings and the lawn trees with correct ground support."},
  {"title":"Sports grounds, portables and lots","goal":"Build the track, field, goalposts, soccer pitch, diamond, bleachers, tennis courts, thirteen portables, yard drive and both parking lots."},
  {"title":"Foyer, office and auditorium","goal":"Build the two foyers, office counter, visitor badge, washrooms, auditorium and stage view, with safe loading, 540 places, and doors that follow the school and event times and always open from inside."},
  {"title":"Gym, cafeteria and classrooms","goal":"Build the main gym with its balcony, the cafeteria, the Level 3 corridor and eight classrooms, and give every closed room a correct view through its window."},
  {"title":"The school day","goal":"Run the calendar, bells, arrivals, lunch, dismissal, travel, staff requests and visitor rules from the tables, with stable students and correct results after time jumps."},
  {"title":"Shows, games and rentals","goal":"Run the plays, concert, Open House, matches, crowds, scoreboards, bookings and open grounds, with working fallbacks while other items are missing."},
  {"title":"Damage, matching detail and performance","goal":"Connect every part to damage, sound, weather and light, prove that reduced detail looks the same, meet the budgets and pass the restart and coverage checks."}
]
```

## Acceptance checks

None of these checks has been run, and none can pass today: the school is not in the game. Each milestone delivers what its checks use. Poses and distances were calculated from the site frame, the elevation data and the map. No sight line was tested for trees, wires or signs.

**Common setup.** Use the capture harness, Ralph, Chrome, empty storage, 1,280 × 720, scale 1 and `?qa`. Unless stated, use Wednesday 7 October 2026 at 12:00 in Toronto, which is a school day, with `Clear` and seed 303. In `when`, write the offset −04:00 until 31 October and −05:00 from 1 November. Wait for `game`, `fonts`, `terrain`, `pose` and this item's `ready(part)` for the parts named. Set `crowd(0)` and `traffic(false)` unless the check needs people.

Checks marked **[play]** run in `play.mjs`, with the same page and settings, because they reload, need a moving clock or call a control part of the way through. Every other date or state is a separate harness case with its controls as fixture data.

A player pose is [east, south, yaw, pitch], and the ground or the named school level sets the height. A fixed camera is [east, game height, south] with [yaw, pitch], a 56° vertical view and no link to the player. Yaw 0 faces north, positive yaw turns left and positive pitch looks down. A moving check records from a fixed camera that does not follow the player.

1. **Milestone 1, data.** Run `node tools/things/waterloo-collegiate-institute/check.mjs --through 1`, which this milestone writes. It reports 15 volumes and 50 corners, each with a basis label. `insideWorld` is true for all 20 corners of the grounds, and the spare at (1125.6, −1193.0) is 43.0 m within 0.1 m. The register returns four levels and the entrance at (960.5, −1005.9). The 13 tests named under Traffic lanes and the register's own tests pass.
2. **Milestone 1, wide view.** Fixed camera [880.0, 55.0, −930.0], angles [−0.762, 0.300]. The classroom wing at 18.96 m and the stage house at 18.64 m are the two highest parts. The auditorium at 15.62 m stands between the stage house and the connecting wing at 14.19 m. Roof corners are within 1.0 m of the table.
3. **Milestone 1, player view.** Pose [902.0, −972.0, −1.046, −0.016], on the west side of Hazel Street and facing the doors. The front is 67.6 m away, which takes 35 s at the walking speed of 1.93 m/s. Hold forward for 2,160 ticks while a fixed camera at [925.637, 24.0, −966.704] records. The player crosses Hazel Street and the loop and reaches the front without a jump or an unseen wall. In separate cases start 3 m from each volume with an outside wall and hold forward for 240 ticks. The player stops at the wall.
4. **Milestone 1, edge.** Pose [1062.0, −1205.0, 0.507, 0.170], at the mouth of the yard drive. Walk to Columbia Street, turn right and keep walking. The player is stopped by the edge at about 1,720 m from the centre and slides along it. In a second case give `failAsset` for the exterior as fixture data. The plain brick block stands, one warning appears and the game continues.
5. **Milestone 2, player view.** Pose [929.846, −987.930, −1.040, −0.110], 35.5 m from the doors. Compare with the 2009 photograph. Six doors, a central peak in the canopy, a screen of six by two bays and four lines of letters left of it all match. "300" can be read.
6. **Milestone 2, wide view.** Fixed camera [922.258, 48.0, −941.933], angles [−0.500, 0.326]. The solar rows on the connecting wing, the pale gym roof and the stage house appear as in the spring 2026 aerial. Tan brick, red panel, glass and concrete are clearly different.
7. **Milestone 2, edge.** Fixed camera [1065.441, 34.0, −1044.517], angles [1.507, 0.303], at the back. The rear doors, shop wing and south additions are finished, with no missing face and no gap over 0.02 m where volumes of different height meet. A reviewer records the window frame colour from a photograph taken after October 2026.
8. **Milestone 3, player view.** Pose [952.612, −1001.517, −1.063, −0.072], on the landing. Start again at the foot of the walk and climb all twelve risers. The player's height equals `Plan.floor` within 0.02 m, and feet are within half a riser of the drawn tread: 62.5 mm below the landing and 87.5 mm above it. Rails are red and 0.90 m high.
9. **Milestone 3, wide view.** Fixed camera [925.637, 24.0, −966.704], angles [−0.679, 0.274]. The walk, both step flights, the L-shaped path around the lawn, the beds and the yellow crossing agree with the spring 2026 aerial within 1.0 m.
10. **Milestone 3, edge.** Move a test body 0.80 m wide along the step-free path from the loop to the doors. It never meets a step over 0.013 m or a slope over 1:12. Repeat with `Snow` at 09:00 on 15 January 2027 and an `environment-state` fixture of `{global: {snowDepthM: 0.1}}`. The path and steps are clear and the lawn is white.
11. **Milestone 4, player view.** Pose [1036.0, −951.0, −0.956, 0.011], behind the south-west goalposts. The posts frame the far pair 100.2 m away. **[play]** Then run one lap on the track's centre line. The distance is 407.5 m within 2 m, and each step uses the new crushed-stone sound.
12. **Milestone 4, wide view.** Fixed camera [1010.0, 60.0, −890.0], angles [−0.464, 0.344]. The oval, field lines, bleachers and row of six portables agree with the aerial within 1.0 m. The ground picture has no black area.
13. **Milestone 4, edge.** Pose [1034.0, −1054.0, −1.816, 0.076], facing the east row of portables. Walk along the whole row, climb one landing and return. The player does not catch. `parts()` counts 13 portables. **[play]** Book the soccer pitch, then ask for the diamond at the same time. The answer is `busy`.
14. **Milestone 5, player view.** Pose [961.786, −1006.623, −1.342, 0.035] on Level 2. The foyer shows brick side walls, a trophy case and auditorium doors. Walk to the office counter and press E. The badge arrives after 6 s, and `badge()` gives 15:30 as its end.
15. **Milestone 5, wide view.** Set 19 November 2026 at 18:50 and `audience(432)`, which is 80 percent of 540. Fixed camera [990.746, 11.5, −987.492], angles [1.096, 0.186]. Twenty rows rise away from the stage, all four aisles are clear and no two people share a seat. `seats('auditorium')` returns 540 places with 432 held.
16. **Milestone 5, edge. [play]** On 19 November at 19:30 use pose [971.696, −1003.212, −2.634, 0.040] at the back of the house. Call `audience(540)`. E at a seat gives the full-house line. Then stay inside and use `clock` to skip to 21:46, one minute after closing. The front door is locked from outside and opens from inside. In a second case, sit with `audience(432)` and reload. The player is at the normal start and holds no seat.
17. **Milestone 6, player view.** Set Tuesday 1 December 2026 at 15:20. Pose [983.689, −1010.450, −0.478, −0.100] on Level 1 in the main gym, at u 62, v 65, facing the balcony. The balcony, the far wall pads and the far hoops are in view. `parts()` counts six hoops and gives 1.2 m behind each end line. Throw a ball at the floor. It bounces by the wood floor's value.
18. **Milestone 6, wide view.** At 11:00, fixed camera [946.510, 7.0, −1041.266], angles [−2.214, 0.085]. The cafeteria has 24 tables of 8 and a serving counter. Give `crowd(180)`, the size of one sitting, because milestone 7 brings the real one. 180 of 192 seats are used.
19. **Milestone 6, edge.** Set Thursday 3 December 2026 at 19:00, the Open House. Pose [905.772, −1031.181, −1.063, 0.006] on Level 3. The corridor is open and shows a long line of terrazzo and lockers. Enter each of the eight classrooms. In a second case at 19:00 on 10 December the same doors are locked, and room images seen from outside match the open rooms.
20. **Milestone 7, wide view of arrival. [play]** Use the camera of check 9 and `crowd('auto')`. For 07:45, 08:00, 08:10 and 08:15, `flow(instant)` reports 72, 432, 1,152 and 1,397 arrivals. Skip to 08:14 and let the clock run to 08:16. The bell sounds once at 08:15. Skip to 08:30. The lawn has no arriving students. Reload with the same seed, and `student(303, date)` is the same.
21. **Milestone 7, player view of dismissal. [play]** Pose [929.846, −987.930, −1.040, −0.110] at 14:24 with `crowd('auto')`. Let the clock run at its real speed to 14:35. The bell sounds at 14:25. For 14:26, 14:30, 14:35 and 14:45, `flow(instant)` reports 63, 634, 1,078 and 1,269 departures. Students pass around the player without pushing. No more than 400 figures are drawn. No student appears or disappears in view.
22. **Milestone 7, edge. [play]** Load a new page for each case. On 26 October 2026, a professional development day, let the clock run from 08:14 to 08:16: no students come and no bell rings. On 7 October skip from 08:05 to 14:40 with `clock`. The share is 92.5 percent, so `flow` gives 1,269 × 0.925 = 1,173 departures, and no missed bell plays. On 7 October at 10:00 use `crowd('auto')` and stand without a badge in the Level 3 corridor, 10 m in front of a staff member. `probe` reports the player as visible. Requests come at first notice, after 30 s and after 90 s. Leaving at any time ends it. From behind the staff member, no request comes.
23. **Milestone 8, player view.** On 15 October 2026 at 15:10 use pose [1050.0, −1012.0, −0.525, 0.008], facing the bleachers, then sit there. `sports-rules` does not exist today, so milestone 8 passes when teams practise and the scoreboard is dark. Once it is built and connected, the scoreboard equals `snapshot()` at every change, and the match has four quarters of 12 minutes.
24. **Milestone 8, wide view.** Set 19 November 2026 at 19:30. Fixed camera [931.564, 16.0, −964.280], angles [−0.494, 0.230]. The foyer and upper foyer glow behind the pierced screen, and classrooms are dark. From the pose of check 3, the lots have cars from the audience.
25. **Milestone 8, edge. [play]** On 15 October at 15:30 call `walk.environmentQA.capture({storm: true}, [])`, because the harness has no storm sky. Play or practice stops, people leave the bleachers, and the booking moves by one week to 22 October. Reload, and the moved booking is still there. On a new page make the sports adapter report `closed` during play, through its test stand-in. The match ends with no error, and the field can be booked again.
26. **Milestone 9, damage. [play]** Use `contact` to put 60 DP on a foyer pane. The loss is 60 × 5 = 300, limited to 100, so it breaks. Put 60 DP on tan brick. It loses 60 ÷ 4 = 15 and is `marked` at 85. On fresh brick use `car([1029.4, −1018.7], 2.079, 8)` to send a 1,500 kg sedan at 8 m/s into the gym's east wall, 18 m ahead at v 80. The path is clear of the portable near v 65. The impact is 8 × √(1,500 ÷ 60) = 40 DP, so the brick loses 10 and is `marked` at 90. The car deforms and stops. Nothing passes through.
27. **Milestone 9, night view.** At 22:30 with `Rain`, after the evening rental, use pose [914.118, −979.176, −1.048, −0.040]. The entrance is lit, reflections on the wet walk match the lit openings, and one corridor light in four is on.
28. **Milestone 9, matching detail.** Freeze the scenes of checks 5, 6, 9, 12, 15, 17 and 21. Capture `detail('full')` and `detail('auto')` as two cases with the same seed and tick. Outlines cover the same pixels, and no colour channel differs by more than 1 of 255. Walk from 250 m to 5 m along Hazel Street. Nothing pops or changes outline.
29. **Milestone 9, performance.** At the poses of checks 2, 5, 15 and 21, take three runs of 30 s after 10 s of warm-up, outside the recorder, in this build and in the build before milestone 1. At check 21 the item adds no more than 629,100 triangles and 94 draws before shadows. Rooms add no more than 430,000 triangles and 330 draws. Textures stay under 24 MB. The 95th percentile frame time grows by no more than 2.0 ms, a chosen 12 percent of 16.7 ms. Room preparation uses no more than 4 ms in a frame.
30. **Milestone 9, coverage and restart.** The report matches every number under Coverage. **[play]** Stop and start the whole feature host ten times, because one feature cannot restart alone, twice in the middle of loading and once during dismissal. Counts of meshes, colliders, sounds, textures, seats and bookings return to their first values, and there is one school.

## Out of scope

- Laurier's buildings, lot 37 and the apartment buildings north of the school.
- Full lives of students and teachers: `school-children-and-teachers` and `school-enrolment-k12`.
- School buses and traffic fines: `school-buses`. Other schools' loops: `school-drop-off-loops`.
- Sports rules: `sports-rules`. Grass growth: `campus-and-park-turf`.
- Lessons and marks.
- Closed rooms beyond an outline, a door and a view through the glass.
- Any security arrangement of the real school.
- Real students, staff or teams by name.
