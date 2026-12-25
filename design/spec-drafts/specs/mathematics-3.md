# Mathematics 3

## Summary

Mathematics 3 (M3) is a four-storey teaching and study building whose west front of glass, brick stair towers and coloured panels faces the M3 green. When this item is finished, the study tables behind that glass fill and empty through the day, and students are visibly working there late at night from the green and from far away. The auditorium, classrooms, boardroom, workrooms and study places are furnished to capacity and used at the hours given below. Two lawn doors, the patio, the atrium clerestory and the photographed finishes are in place. Doors, room plates, opening hours and breakable parts connect to the shared systems.

## References

Pages were read in December 2026. "Inferred" means that evidence suggests a value without stating it. "Chosen" means that no source gives it. No timing here is claimed from footage.

- [Mathematics space bookings](https://uwaterloo.ca/math/about/mathematics-community/space-bookings), undated. It gives the classroom and boardroom capacities and equipment in the room table below, the atrium capacity of 250 including the patio, and four fixed chairs at each fixed patio table.
- [Mathematics 3 accessibility](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/mathematics-3-m3), undated. It describes a ramped automatic main door on the Mathematics and Computer (MC) side, two lifts and washrooms on the west side.
- [History of Waterloo math construction](https://uwaterloo.ca/math/news/historical-additions-look-back-construction-waterloo-math), 28 October 2025. It describes the building and says that the auditorium has 392 seats.
- [Daily Bulletin](https://bulletin.uwaterloo.ca/2011/aug/24we.html), 24 August 2011. A search summary gives 387 auditorium seats; the page could not be opened.
- [Seminar by Lily Zou](https://uwaterloo.ca/statistics-and-actuarial-science/events/seminar-lily-zou), 17 March 2025. It places a 10:30 to 11:30 Monday seminar in M3 3127.
- [Getting the band back together](https://uwaterloo.ca/news/impact-stories/getting-band-back-together-giving-story), 10 December 2018. It describes study space two floors above the atrium.
- [M3 atrium booking](https://uwaterloo.ca/math/faculty-and-staff/bookings/request-book-m3-atrium), undated. It says that atrium furniture can be moved out from 1 July to 30 September.
- [Math Faculty Computing Facility labs](https://uwaterloo.ca/math-faculty-computing-facility/services/mfcf-computer-labs), undated. It identifies the computer rooms.
- [Mathematics 4 update](https://uwaterloo.ca/math-alumni-newsletter/news/m4-update-winter-2026), 12 March 2026. It says that Mathematics 4 (M4) opens in 2027 and restores the bridges. The bridge stays closed here.
- [Melloul](https://www.melloul.com/projects/university-of-waterloo-mathematics), work from October 2009 to April 2011. It confirms the masonry.
- [Mathematics 3 photographs](https://commons.wikimedia.org/wiki/Category:Mathematics_3_Building_(University_of_Waterloo)), CC BY-SA 3.0. Exteriors by Victor Vucicevich, 19 April 2012, and interiors by Sampsonchen, 17 February 2013. They show the finishes under Art direction. Do not copy them into the game.
- [University floor plans](https://uwaterloo.ca/plant-operations/floor-plans), undated. It lists M3 plans, but none could be downloaded, so nothing here needs them.
- Project data, read on 24 December 2026: `public/assets/assembly.json` for room rectangles, the seven `src/m3-*.ts` files, `tests/m3.test.mjs`, and the dependency specs in `design/specs/`.

## Player experience

The player crosses the M3 green at night. Ahead is a wide glass front between brick stair towers. Warm light falls from it onto the patio, and people sit at tables on three floors: one is reading, one is typing, and two share a table. Walking closer keeps the same people in the same chairs. From the far side of the green the same lit rooms and figures are only smaller.

The player walks in through a glazed lawn door. The concourse has black benches with coloured backs, and its south end opens into the atrium, lit by a band of high windows. A free study chair offers the ordinary E interaction, and the player can sit beside a student. Upstairs, 3127 has movable tables facing a screen, 3103 has fixed desks, and the coin-toss lab keeps its machine.

The auditorium holds a class during a lecture slot, and empties through its two back doors when the class ends. The player can enter whenever the building admits them.

In a good version, the front tells the time: busy at 13:00, thinly used at 22:00 and busier at 22:00 in exams. In a bad version, the same frozen people sit there at every hour, distant windows turn into flat grey sheets, students pop into chairs in view, or classrooms are empty boxes. People, lights, doors and sounds are the only feedback. This item adds no new button, press or wait.

## Behaviour and numbers

### Position and coordinates

M3 stands inside Ring Road, about 150 m from it, beside the M3 green. Do not move the building or the road.

This spec uses `m3Point(x, z)` from `src/m3-plan.ts` for building coordinates. East is −168.00344 + 0.8911x + 0.4537z, and south is −353.82071 − 0.4537x + 0.8911z. Local −x faces the green and local +z faces MC and M4. The floors are at 3.779, 8.538, 12.877 and 17.216 m. Keep the present massing, footprint, floor heights, stairs, lifts, ramp and bridge.

### What is kept, replaced and added

Keep the auditorium with its 11 rows, 33 seat banks, 0.183 m risers, two screens and stage, the four return stairs, the open stair, the two lifts, the coin-toss lab with its screen at local (0.877, 8.369) and its activity point at (0.877, 7.453) on level 2, the closed bridge, and all furniture in the front study areas, except that two level 1 tables and two planters move as described under Doors, hours and patio. The existing test proves the auditorium's sightlines, so do not rebuild it.

Replace the fixed seated-patron draws at the study places, auditorium and classrooms listed here, the opaque distant front glass, the contents of the rooms below, and the bare light bars in the atrium. Add two lawn doors, six patio tables, a clerestory, room plates and breakable part records. Delete no file.

### Front study places

Script counts on the current data give 71 seated places in 22 stations on the green side. A station is one table group, bench, sofa or soft seat.

| Pool ID | Level | Stations | Places |
|---|---|---|---|
| `m3-front-1` | 1 | 5 groups of 4 places, 5 groups of 6 places, 3 blue benches of 1 place | 20 + 30 + 3 = 53 |
| `m3-front-2` | 2, lounge 2008 | 2 tables of 4 places, 3 sofas of 1 place | 8 + 3 = 11 |
| `m3-front-3` | 3, lounge 3008 | 1 table of 4 places, 3 soft seats of 1 place | 4 + 3 = 7 |

All stations except the three level 1 benches are window stations. Each pool passes its own count to `study-space-kit`, and no building headcount is given to two pools.

Use the kit's fallback rates until it has a matching live observation. The kit is not built today, so milestone 1 supplies the same rates through the adapter named under Interfaces. The kit's default hours, 08:00 to 21:00, would make the 22:00 and 03:00 targets 0, so always pass M3's pools as open for 24 hours. On weekdays the rates are 12% from 00:00, 35% from 08:00, 60% from 10:00, 45% from 17:00 and 18% from 21:00 to midnight. Weekends subtract 15 percentage points. Days 8 to 22 of April, August and December add 25 points as the exam period. The rate is then limited to between 0 and 95%. The target for a pool of N places is floor(N × rate + 0.5). It is refreshed every 5 game minutes on multiples of five.

| Time | Rate | Level 1 | Level 2 | Level 3 | Total |
|---|---|---|---|---|---|
| Ordinary Tuesday 13:00 | 60% | floor(32.30) = 32 | floor(7.10) = 7 | floor(4.70) = 4 | 43 |
| Exam Tuesday 13:00 | 85% | floor(45.55) = 45 | floor(9.85) = 9 | floor(6.45) = 6 | 60 |
| Ordinary Tuesday 22:00 | 18% | floor(10.04) = 10 | floor(2.48) = 2 | floor(1.76) = 1 | 13 |
| Exam Tuesday 22:00 | 43% | floor(23.29) = 23 | floor(5.23) = 5 | floor(3.51) = 3 | 31 |
| Ordinary Tuesday 03:00 | 12% | floor(6.86) = 6 | floor(1.82) = 1 | floor(1.34) = 1 | 8 |
| Exam Tuesday 03:00 | 37% | floor(20.11) = 20 | floor(4.57) = 4 | floor(3.09) = 3 | 27 |
| Ordinary Saturday 22:00 | 3% | floor(2.09) = 2 | floor(0.83) = 0 | floor(0.71) = 0 | 2 |
| Ordinary Saturday 03:00 | 0% | 0 | 0 | 0 | 0 |

The smallest result is 0. The largest, at the 95% limit, is 50 + 10 + 7 = 67, which is below 71. A study break keeps its place held for up to 10 game minutes and still counts toward the target.

The kit fills empty stations before shared ones and prefers window places. At 22:00 on an ordinary weekday, the 10 people on level 1 therefore take its 10 window groups, one person at each. Students stay for 60 game minutes, or 120 in exams. If the target falls, people still leave only when their stay ends, so the count may lag. Of working students, 45% type on a laptop, 35% read or write on paper and 20% use a phone or talk quietly (chosen). Assign these by a seeded hash of the student ID.

### Drawing the people

The current crowd cannot show these people. `src/crowd.ts` keeps at most 43 bodies on desktop and 26 on a phone in `crowd.selected`. When the player is outdoors, it lists a seated patron only within 23 m of the player and 6.24 m of the player's height. The nearest door is 23.9 m from Green and 91.2 m from Far. The overflow list, `detailResidents`, serves two districts that do not include M3.

Milestone 1 therefore delivers an occupant source with these rules:

- It holds one record for each student: a stable ID, place ID, pose, appearance seed, arrival time and departure time.
- The ID comes from the world seed, date, pool and arrival number, not from the crowd's city ID, which changes when a room's patron list changes.
- It draws seated students as instanced bodies while their floor is loaded, whatever the player's distance.
- Students who arrive, take a break or leave are drawn by the source as walking bodies on connected indoor routes. They use the same hand-over rule and stop for the player and for each other.
- When a student comes within the crowd's range, the source offers the same record to the crowd as a patron. It hides its own body in the frame in which the crowd selects the student, and shows it again in the frame in which the crowd drops them. One student never has two bodies.
- The player can talk only to somebody in `crowd.selected`, so students drawn only by the source give no conversation prompt, and they witness and remember nothing.

Milestone 2 extends the drawing distance, and milestone 5 uses the source for the auditorium.

### Inner study places

Room 3102 already has six white writing bays from `m3-spaces.ts`. Keep their positions and seat points, and refinish them with teal work surfaces and frosted screens 0.45 m high above the desk. Pool `m3-bays` has 6 places. Room 4107 becomes a booth room with two curved blue booths, centred at local (−1.4, 6.6) and (2.4, 6.6). Each has four places around a round table 0.90 m across, an outer radius of 1.30 m and its open side toward +z. The gap between them is 3.8 − 2.6 = 1.2 m, and the clear floor in front is 10.95 − 7.90 = 3.05 m. Put a chalkboard 2.4 m wide and 1.2 m high on the +z wall. Pool `m3-booths` has 8 places. The 2013 photographs show the booths, screens and chalkboard but no room numbers, so these placements are inferred.

These two pools use the same rates. An ordinary Tuesday at 13:00 gives floor(4.1) = 4 and floor(5.3) = 5. At 22:00 it gives floor(1.58) = 1 and floor(1.94) = 1. The building then has 71 + 6 + 8 = 85 managed study places.

### Classrooms, boardrooms and workrooms

Dimensions come from the room rectangles in `assembly.json`. Seat counts for the first four rows are published. The arrangements are chosen to fit those counts.

| Room | Rectangle x0, z0, x1, z1 (m) | Seats | Arrangement |
|---|---|---|---|
| 3127 | 5.63, −5.93, 13.43, 8.12 | 50 | 25 movable two-place tables, chairs, front at −z with a retractable screen |
| 3103 | −3.50, 3.10, 5.15, 13.09 | 42 | 42 fixed single desks, front at +z, entrance at the back |
| 4206 | −3.62, −16.93, 4.26, −10.80 | 25 | 12 movable two-place tables and 1 single table, front at −x |
| 4001 | −15.92, 18.93, −6.52, 23.00 | 18 | one boardroom table with a projector and phone |
| 2134 | −3.50, −16.90, 5.15, −8.08 | 16 | four clusters of four desks, inferred graduate workroom |
| 2127 | 5.58, −16.90, 14.23, −8.08 | 16 | the same |
| 2123 | 5.59, −7.97, 14.22, 0.99 | 16 | the same |
| 3101 | −3.45, −16.84, 5.09, −6.13 | 16 | the same |
| 3133 | 5.58, −16.90, 14.23, −6.08 | 16 | the same |

**3127.** Tables are 1.20 m wide and 0.60 m deep. Their x centres are 7.13, 8.33, 9.53, 10.73 and 11.93, and their z centres are −2.03, −0.23, 1.57, 3.37 and 5.17. Chair centres are 0.55 m behind the table centres and the chairs reach 0.80 m behind them. The passage behind each row is 1.80 − 0.30 − 0.80 = 0.70 m wide, and 2.15 m remains behind the last row. Both side aisles are 0.90 m wide. The first table edge is 3.60 m from the front wall. Add a podium computer 1.2 m from the front wall at x 10.5, a camera on the rear wall and whiteboards behind the screen. Keep the podium and whiteboards away from x 5.6 to 7.5, because the front wall has door marks at x 6.08 and 6.94. The screen is 3.0 × 1.9 m and takes 6 s to lower or raise (both chosen).

**3103.** Desks are 0.60 m wide and 0.50 m deep. Seven columns stand in groups of 2, 2, 2 and 1, with x centres −2.31, −1.71, −0.22, 0.38, 1.87, 2.47 and 3.96, so every desk touches an aisle. The six rows have z centres 10.54, 9.39, 8.24, 7.09, 5.94 and 4.79. The five aisles are each (8.65 − 7 × 0.60) / 5 = 0.89 m wide, and the back aisle is 4.04 − 3.10 = 0.94 m. Keep the existing whiteboard at z 12.853. Add a podium computer, camera and projector. Remove the present 16 loose seats.

**4206.** Table x centres are −1.55, 0.20 and 1.95, and the chairs are on the +x side. The passage behind each row is 1.75 − 0.30 − 0.80 = 0.65 m wide. Each row holds four tables end to end, with z centres −15.00, −13.80, −12.60 and −11.40. The 25th seat is at a 0.60 m single table centred at (3.23, −11.10), with its chair at x 3.78. The aisle on the door side is 16.93 − 15.60 = 1.33 m. Boards hang on the −x and −z walls. Add a projector.

**4001.** The table is 6.40 × 1.10 m, centred at (−11.22, 20.965). Eight seats line each long side at 0.80 m spacing and one stands at each end. Clearance from the table edge to the side walls is (4.07 − 1.10) / 2 = 1.485 m.

**Workrooms.** Their real use was not found, so label them inferred. Each desk is 1.50 m wide and 0.75 m deep. A cluster is two desks side by side in z facing two more, so it measures 1.50 m in x and 3.00 m in z. Cluster centres are 1.9 m in x and 2.0 m in z from the room centre. The middle passage is 1.0 m wide in z, and 3.8 − 1.5 − 2 × 0.70 = 0.90 m wide in x between chair zones. Each desk has one monitor, and each room has one 2.4 m whiteboard and two bookcases.

Room 3001 is published as a 15-person boardroom, but it has no rectangle in the game data. Do not carve a room for it. Report it as a named gap until a dated plan supplies its position.

The three teaching rooms use an actual booking when `uw-course-timetable` or an event supplies one. Otherwise each weekday slot in the next section is in use with a chance of 0.60 (chosen). The draw is a hash of world seed, date, room and slot. Attendance is 45% of the seats: floor(23.0) = 23 in 3127, floor(19.4) = 19 in 3103 and floor(11.75) = 11 in 4206. A free teaching room holds nobody and its lights are off.

Each workroom holds floor(6.9) = 6 people from 09:00 to 18:00 on weekdays (40%), floor(2.9) = 2 from 18:00 to 22:00 (15%) and floor(1.3) = 1 at other times (5%). Weekend rates are half: 3, 1 and 0 people. These rates are chosen. Boardroom 4001 is empty unless an event books it.

### Auditorium

Keep the 387 built seats, which match the 2011 figure rather than the 392 on the 2025 page.

The published timetable data in `src/things/uw-course-timetable/data` has blank room fields. Until it assigns room 1006, use these inferred weekday sessions: 08:30, 10:00, 11:30, 13:00, 14:30 and 16:00, each 80 minutes long, and 19:00 to 20:50 on Tuesday and Thursday. No session runs at weekends or in the exam period used above. Attendance is floor(387 × 0.45 + 0.5) = floor(174.65) = 174 students, plus one instructor on the stage.

Students arrive during the 10 game minutes before the start, on connected walking routes through real doors, and leave over 5 game minutes at the end. A room first loaded mid-session is filled before it becomes visible. Outside sessions the scheduled count is 0. Once the timetable assigns the room, ignore the inferred sessions for that date.

### Lights

All values in this section are chosen. While the building is open, the front study areas are fully lit. After closing, a front level stays fully lit while at least one student is seated or holding a place there. An empty level fades to 30% over 3 s. It returns to 100% over 0.5 s when somebody enters. Front study light is 4000 K at 400 lux on the tables. Classrooms are lit only when occupied or when the player is inside.

No control dims one floor today. Indoor light comes from one baked map for each floor, loaded by `LightPool` in `src/lighting.ts`. Milestone 1 adds a brightness multiplier to the uniforms made by `LightPool.acquire`, with a default of 1. The whole floor dims together, and it stays lit while the player is on it. Milestone 4 adds a rectangle mask for the teaching rooms. `perception` and `environment-state` read the baked map directly, so they must apply the same multiplier.

Once installed, `window-light-at-night` decides window brightness and this item supplies only occupancy. The front openings show the real lit room, never a glowing card.

### Doors, hours and patio

M3 now has six exterior doorways. Add two glazed double doors in the recessed ground-floor front at local x −20.285, z −15.6 and z +15.6. The openings are 1.90 m wide and 2.20 m high in white frames. Their number and position are inferred from the April 2012 photograph, to within about 0.5 m. The wall runs from z −16.841 to 16.902, which leaves at least 0.29 m for the frame at each end. Do not move the centres outward: `entry()` in `src/west-openings.ts` silently shifts a door that comes within 0.15 m of the end of its wall. In world coordinates the doors are at (−193.16, −358.52) and (−179.00, −330.72), under a 1.83 m overhang. The ground outside is about 0.1 m below the 3.779 m floor, so slope the paving up to each threshold. Each pair opens in 0.8 s, stays open while a body is inside its threshold and closes in 1.5 s, which are chosen values.

Two planters stand behind these openings at (−19.663, −15.353) and (−19.663, 15.630). Move them to (−19.3, 0.6) and (−19.3, 7.6), where the nearest existing blocker is 1.20 m and 1.00 m away. The level 1 six-place table at (−18.815, 14.203) also stands directly behind the south door, from z 13.056 to 15.350. Move it to z 12.600 and move the next table from z 10.627 to z 9.727. That leaves 0.58 m between the two tables and 16.90 − 13.75 = 3.15 m clear beside the door. The north door needs no table moved. Move each table's six seat points with it and keep their IDs. Leave at least 1.50 m of clear route from each door to the concourse. The south route is blocked at x −15.5, so it turns north at x −17. The builder must measure its width, which is not known, after moving the furniture.

`building-access-hours` decides whether a door admits somebody. M3 is open from 07:00 to 23:00 on weekdays and from 10:00 to 18:00 on weekends. A fob or student card is needed at other times. The exit side always works, and nobody inside is removed at closing. Both lawn doors need portal keys in its data. It is not built today, so until then all eight doors open to the player, as the six do now.

Place six fixed patio tables at local x −23.0 and z −12.6, −9.4, −6.2, −3.0, 10.3 and 13.1. With the published four chairs each, that is 24 places. The count of six is inferred. A table top is 0.90 m across and stands 0.74 m high. Seat centres are 0.70 m from the table centre, and the whole set fits a radius of 0.95 m. The smallest gap between sets is 2.8 − 1.9 = 0.90 m. Each point is clear of existing blockers. The ground is 3.66 to 3.76 m high and varies by up to 0.08 m under one set, so lay a flat pad of 0.60 m grey concrete pavers under each table group, at 3.76 m, with collision at the same height, and slope its outer 0.60 m down to the ground.

Patio use on dry days from May to September, 10:00 to 19:00, at 12°C or more, is 40%, or floor(10.1) = 10 people. In other dry conditions at 12°C or more it is 10%, or floor(2.9) = 2. In rain, in snow or below 12°C it is 0. These rates are chosen from ordinary comfort.

### Plates, lab and breakable parts

`room-plates` mounts one plate at each numbered room door from reviewed room records. That item sets the size, height and lettering, and already calls `attachFloor` for every drawn room, so never call it again. No reviewed M3 sheet was found in its data, so milestone 6 delivers one.

`assembly.json` holds 43, 48 and 56 room rectangles for levels 2, 3 and 4. Level 1 has none, so its rooms come from zones in the `m3-*.ts` files. Some labels are cut short or repeated, such as "310" twice on level 3, and 2102, 2103, 3102 and 1006 are not listed under those names. `rooms.json` in this item maps each rectangle or zone to one reviewed number, and marks each correction as inferred.

The coin-toss lab keeps its activity, position and present timing. The machines in 2101 and the computer stations in 2102 (22 places) and 2119 (16 places) belong to `computer-lab-kit`. Those counts are its targets; the two rooms have 16 places in total today. This item reserves the rooms and routes. Room 2103 is a collaboration space without fixed computers.

`damage-model` already registers many M3 parts by itself: the interior barriers, seats and glass panes of every drawn room, the outer window panes, and the shell walls. Registering one of those keys again throws "Duplicate material". Extend the bindings in its `world.ts` and `catalogue.ts` to give existing parts the kind and profile below, and call `registerPart` only for objects that have no record. Saved room keys contain the object's position in its list. Add new barriers, seats and panes at the end, and keep a hidden slot for each one removed, so that saved damage stays on the right object.

Every pane, door leaf, partition and piece of furniture needs `removable: true`, or it stays solid even when `broken`. Strength, stages and debris rules come from the named profiles.

| Part | Kind | Profile |
|---|---|---|
| Exterior panes, one record for each framed pane | glass | tempered |
| Door leaves | glass | tempered |
| Brick bays between structural joints | wall | masonry |
| Coloured wall panels | wall | metal |
| Interior partitions, split at doors and every 3 m | wall | drywall |
| Tables, desks and boardroom table | furniture | wood |
| Benches, sofas and booths | furniture | upholstery |
| Patio sets and pendants | furniture, fixture | metal, glass |
| Pink tie banner on the south-west tower | prop | upholstery |

Slabs, stairs, ramp, lift shafts and the main steel frame stay standing.

## States and edge cases

**Study place.** A place moves from free to reserved, seated, held for a break, and free again. The kit owns every transition. If the player takes a reserved chair first, the approaching student chooses another place in the pool or leaves. If the student is first, the player's prompt disappears. One place never holds two bodies.

**Closing.** At 23:00 on a weekday the doors lock from outside. Students inside stay until their departure time, and eligible students may still arrive with a card, so the 03:00 targets remain valid. When no provider can check eligibility, seeded student residents count as eligible.

**Alarm, police and violence.** If a fire, gunshot or fight starts, the resident system decides who flees among people in the crowd. It does not know the students drawn only by the occupant source, so those on the same floor leave by the nearest exit within 5 s of an alarm (chosen). Fleeing releases the place immediately. This item does not refill that level for 30 game minutes (chosen).

**Broken glass.** A broken pane no longer blocks movement, sound or shots, and no longer reflects or tints. Its opening remains registered, so the room behind it stays visible. Weather sound enters through it at the level owned by the audio item. Repair needs the opening to be empty of bodies and restores the same part ID. A person beside a breaking pane reacts through the damage event.

**Broken furniture.** A chair or table at stage `failing` or `broken` removes its places from N at the next commit. A person seated on it stands or falls according to the damage event. Objects on a broken table drop. Repair returns its places. Moved classroom furniture keeps its places while they are upright and reachable.

**Bodies and contacts.** Fixed furniture, walls, intact glass and closed locked doors stop a walker and do not move. A movable table or chair moves through the furniture system, which slows the pusher. A door that touches a body stops and reopens in 0.8 s without pushing the body. A vehicle or thrown object passes its contact to `damage-model`, and both bodies receive the result.

**Walls, floors and glass.** Seating, talking and door prompts need a clear line of reach on the same floor, which a wall or intact glass blocks. Glass does not block sight, but do not rely on an outside witness today, because the light reader in `src/things/perception/scene.ts` returns 0 for a loaded floor other than its own room. That change belongs to `perception`.

**Weather and season.** Rain and snow empty the patio through ordinary departures and do not change indoor targets. From 1 July to 30 September the movable atrium furniture stays unless an event claims the space.

**Clock jumps.** Sleeping or changing time cancels unfinished approaches, releases expired stays and seeds the new target before the area is shown. If the area is in view without a fade, people walk in and out instead.

**Loading and failure.** Each load carries a generation number and an abort signal. If the player leaves during loading, cancel it, release its files, seats and part bindings, and ignore any result from an older generation. If one kit or file fails, keep the current furniture for that area, record one error, and retry after 5 s, 20 s and 60 s, then on the next visit. The rest of the building stays usable. The item must catch these failures itself, one area at a time. In the feature host, an error from `setup` stops every feature and the start of the game, and an error from `update` releases this feature and its dependents. So `setup` must not wait for or throw on optional files. `study-space-kit` stops after 8 s and waits for an explicit retry, which this item sends. Never show both versions of a room or an empty one. If a detail reduction fails to load, the detailed version stays.

**Reload.** Damage is saved by `damage-model`. This item saves the released or claimed state of atrium furniture, the chosen session draws for the current date and, until `study-space-kit` is installed, the adapter's users, holds and departures. After that, the kit saves its own users. Use the host's save fields `version: 1`, `accepts` and `save()`. The host stores the record under the feature ID `mathematics-3`, so do not write a separate storage key. A missing record uses computed defaults. So does a record that is malformed, has another version or is refused by `accepts`, but the host never writes over it, so this item saves nothing until it is repaired or removed. `read()` reports that state. If a saved player position now lies inside new furniture, move the player to the nearest clear point on the same floor.

## Interfaces

### What this item provides

Put the code in `src/things/mathematics-3/`, sources in `tools/things/mathematics-3/` and exports in `public/assets/things/mathematics-3/`. Expose these functions from the item:

- `m3Pools()` returns the five study pools with IDs, station and place IDs, level, window side and capacity. This item passes it to `study-space-kit`.
- `m3Rooms()` returns room records with number, level, rectangle, use, published capacity, evidence label and door IDs. 
- `m3Session(room, time)` returns the current session, its source (`timetable`, `event` or `inferred`), start, end and expected count.
- `claimAtrium(interval, owner)` reserves the 250-person atrium and patio for events and returns a release token. It refuses an overlap.
- `m3Front()` returns opening and part IDs for damage, lighting and distant detail.
- Events `m3Ready`, `m3Failed` and `m3SessionChanged` carry the area, generation and time. `m3Ready` is sent once for each area and generation, after collision and visible content agree.

No wishlist item currently lists `mathematics-3` as a dependency. `mathematics-4` still needs the closed bridge opening and its end position at the M4 block `−45009044`, so provide `m3Bridge()` with the opening, floor height, state `closed` and a function to open it. `matthews-and-m3-greens` uses the two lawn door positions and the outer patio edge.

### What this item uses

| Dependency | Interface used | Fallback until it is installed |
|---|---|---|
| `campus-building-registry` (built) | `byFootprint(source, id, part)`, whose first argument is the source name, and `entrances(id, level)`, `levels(id)`, `display` for block 1342934521. It returns `Unavailable` for an area that is not loaded | The current `m3-plan.ts` records |
| `room-plates` (built) | Its own `attachFloor` call for each drawn room, `platesReady`, `platesFailed`, `platesRemoved` | The reviewed `rooms.json` sidecar in this item supplies room numbers |
| `academic-corridor-kit` | `catalogue`, `fit`, `mount`, `cost` | Current corridor surfaces with the colours in this spec |
| `classroom-kit` | `catalogue`, `plan`, `mount`, `places`, `surfaces`, `classroomReady`, `classroomFailed` | Current `Room.prop` tables, chairs and whiteboards at the positions above |
| `study-space-kit` | `attachStudy`, `setStudyDemand`, `availableStudy`, `requestStudy`, `leaveStudy`, `setStudyBooking`, `subscribeStudy`, `studyChanged` | An adapter with the same rates, using present seats, patrons and clock |
| `level-of-detail` (built) | `registerPart`, `registerOpening`, `visibleRooms`, `prepareViews`, `select`, `observe` | None needed. Keep the detailed front until a reduction passes its check |
| `damage-model` (built) | `bindOwner`, `registerPart`, `readPart`, `applyBatch`, `beginRepair`, `advanceRepair`, `finishRepair`, `subscribe`, and the automatic room and shell bindings | None needed. Unlisted parts stay intact and solid |
| `building-access-hours` | admission by door, person and time | Doors open to the player, as now |
| `window-light-at-night` | room and claim interface | The room's own light emitters |
| `lecture-hall-kit` | `describeHall`, `openHall` | The current auditorium |
| `computer-lab-kit` | station ownership in 2101, 2102 and 2119 | The current stations |
| `performance-budget` (built) | `registerCost(owner, descriptor)`, imported directly because the feature returns no service | Written costs in the capture report |

Rows without "(built)" are specs only: none of that code exists today. The feature host throws if `requires` names a missing feature, and `ctx.get(id)` throws unless `requires` names that ID. List only built features, and add each other ID in the change that switches its fallback off. This item calls the kits and passes its own records, because they do not name M3.

A fallback uses the same place IDs as its provider. A new provider first takes over the active users, and the fallback then stops, so there is never a second set of people.

### Deciding between old and new rules

Study demand decides who sits in the 85 managed study places. The session rule decides 1006, 3103, 3127 and 4206. The workroom rule decides the five workrooms. Two old draws create seated patrons. The auditorium's `bank()` uses the room's shared random sequence, `r.rnd()`, so keep that call and discard its result, or everything built after it changes. The draw in `room.ts` `prop()` uses a separate sequence for each piece of furniture, so it can be skipped for the places listed here without changing others.

The building has 88 fixed patrons today: 41, 15, 11 and 21 on levels 1 to 4. The new rules replace 39 in the auditorium, 5 in the front study areas, 2 in 4107 and 1 each in 3103, 4206 and 4001. That leaves 88 − 39 − 5 − 2 − 3 = 39 under their present owner. Crowd IDs count along each floor's patron list, so leave each replaced patron's entry in the list, marked as owned by this item. The other 39 then keep their IDs and memories.

### Existing code that must keep working

| Code | What happens to it |
|---|---|
| `src/m3-plan.ts` | `m3Doors` grows from 6 to 8. Append the new doors, so that existing indices and `entry-1342934521-0` to `-5` do not change |
| `src/m3-skin.ts` | `mathThreeSkin` keeps its callers. `facade()` gains a glazed lawn-door case, because it now surrounds any gate that is neither `front` nor `north` with brick. `glass()` returns real glazing near the player and opaque `GLASS` in the far model |
| `src/m3-hall.ts`, `m3-auditorium.ts`, `m3-lab.ts` | Kept |
| `src/m3-spaces.ts`, `m3-banks.ts` | Kept. They skip furnishing rooms this item claims |
| `src/interiors.ts` | `m3Place` stays in the full-stack list. `rooms.detailRooms` keeps the front loaded past the current 74 m reach and 87 m unload distance, as described under Distance |
| `src/crowd.ts`, `src/lighting.ts` | Gain the occupant hand-over and the floor brightness multiplier. Other buildings behave as now |
| `src/buildings.ts`, `faculty-plan.ts`, `interiors.ts`, `layout.ts`, `physics.ts`, `src/things/localized-text-system/messages.ts`, `tools/things/localized-text-system/fixture.mjs` | Their imports of `m3-*` files stay valid |
| `src/campus.ts`, `furniture.ts`, `levels.ts`, `room.ts` | They import no `m3-*` file, but use the names `M3` and `m3-chair`. Do not rename them |
| `src/main.ts` | The object `walk` gains an `m3` getter |
| `tests/m3.test.mjs` | Its 10 tests keep their claims, except that door groups become 8 and paired lawn and main doors become 4 |
| `tools/m3.mjs`, `tools/map.mjs`, `tools/survey/academic.mjs`, `sight.mjs`, `table-banks.mjs`, `photos/math-three.mjs`, `desk-clearance.mjs` | All but the last import `m3-*` files, and `map.mjs` does so through `tools/m3.mjs`. Regenerate their expected door and furniture lists |
| `tools/things/campus-building-registry/approaches.mjs` | It describes M3's doors by index and creates no openings. The new doors reach the registry through `m3Doors`. Add inferred notes at indices 6 and 7, with empty entries for 2 to 5 |
| `tools/things/campus-room-registry/owners.mjs`, `consumer-cases.mjs`, `seats.json` | Room 1006 stays at 387 expected seats. Occupied and vacant values become time-dependent instead of 39 and 348 |

Clear only geometry cache entries whose source hash changed. No one-time save guard mentions M3.

### Test controls

Milestone 1 delivers `walk.m3` on the loopback QA branch. It is absent from the public build.

The date comes only from the page's clock at load, which the capture harness replaces from a case's `when`. Changing `Date.now` later does not change the game's date, so each date needs its own page load.

- `walk.m3.set({minute, sky, temperature})` changes the minute and sky through `waterloo.set` and the temperature through `walk.comfortQA` or `walk.weatherQA`. It cannot change the date or seed, and throws if it is given either.
- `walk.m3.fill()` settles all targets while the capture is hidden and freezes arrivals, breaks and departures until `walk.m3.run()`.
- `walk.m3.force({session, room, person, place, access})` fixes one draw, actor or access result.
- `walk.m3.alarm(level)`, delivered in milestone 5, sends the alarm that evacuates one floor.
- `walk.m3.fail(area)` makes the next load of an area fail. `walk.m3.delay(area, seconds)` delays it.
- `walk.m3.read()` returns pool counts, seated IDs, place states, sessions, light levels, loaded areas, bodies drawn, costs, errors, save state and part states.
- `walk.m3.detail('auto' | 'full')` chooses automatic or full detail.

Unknown areas, rooms, places or fields passed to these controls throw an error.

`capture-harness` is already built. In milestone 1, call `registerCapture('mathematics-3', {prepare, ready, target, observe, dispose})`. `prepare(params, seed)` receives the case's `fixtures` and `seed`, and applies temperature, forced draws and `fill()`. Its gates are `mathematics-3/front`, `front-far`, `hall`, `classrooms` and `m3-shell`, which cases name in `wait`. The harness replaces `performance.now`, so it cannot measure frame time. Checks that reload, run for several minutes or measure performance use a script in the item's tools folder. It opens the QA page with the same date replacement, leaves `performance.now` alone, and waits up to 90 s for each `m3Ready` area.

## Coverage

The item covers one building, block 1342934521, on its four public levels, both lawn doors and the patio. There is one instance and no variant.

| Content | Count | Data |
|---|---|---|
| Exterior doorways | 8 = 6 existing + 2 added | `m3Doors`, registry entrances |
| Managed study places | 85 in 5 pools | Current activity points and room rectangles |
| Auditorium seats | 387 | Existing hall and `seats.json` |
| Teaching seats | 50 + 42 + 25 = 117 | Space bookings page |
| Boardroom seats | 18 in 4001 | Space bookings page |
| Workroom desks | 5 × 16 = 80 | Inferred |
| Patio places | 6 × 4 = 24 | Table count inferred |
| Lifts, return stairs, open stair | 2, 4, 1 | Existing code |

The seat total is 85 + 387 + 117 + 18 + 80 + 24 = 711. It excludes office chairs and the computer stations owned by `computer-lab-kit`.

`rooms.json` maps all 147 room rectangles in the `M3-2`, `M3-3` and `M3-4` records of `assembly.json` and every level 1 zone. Each numbered room gets a plate record, a use, an evidence label and a breakable partition record. The coverage script lists every room as finished, kept, owned by another item or a named gap, of which 3001 is the only one now.

## Art direction

### Exterior

The west front has two orange-red brick stair towers with corner glazing. Between and beside them are navy, teal and pale-blue panels divided by thin white mullions, a projecting pale-green bay, and clear dark glass at ground level. The white penthouse has a dark clerestory band on its south part. Use the shared brick, painted metal, clear glass and concrete materials. Colours estimated from photographs are brick #A6532F, navy #26364F, teal #3E7C86, pale blue #A9C3CF and pale green #B7C9A8. A closer measured colour in the material library takes priority.

Brick courses run through corners and around openings at real brick size. Model the mullions, reveals, drip edges and door closers. Add light streaks below sills and darker mortar within 0.4 m of the ground. The pink tie banner stays as a removable cloth part, because the 2012 and 2013 photographs do not show it.

Patio sets have rounded green tops with a central umbrella hole and grey perforated metal seats with tie-shaped cut-outs in simple geometry. Add no logo.

### Interior

The atrium has grey plank tile, a pale-yellow rear wall, a tall palm, black modular benches with cyan and lime backs, low white tables, a glass-guarded steel stair and orange lift walls. Add a continuous clerestory 1.2 m high under a white ribbed steel deck, with ribs at 0.30 m. These two dimensions are estimated from the photographs. Today the level 4 ceiling is closed above the atrium, the roof slab lies at 18.264 m, and the plant penthouse stands on it up to 22.616 m. Milestone 3 opens that ceiling and slab above the atrium void, glazes the west penthouse wall from 18.70 to 19.90 m (chosen to clear the slab), puts the ribbed deck above it, and raises the atrium's headroom and camera limits to the deck. Daylight through this glazing must match the outside sky.

The concourse has black benches with lime, grey and teal backs, X-shaped ottomans and glass bowl pendants. Corridors have a glossy beige floor with grey bands and taupe and orange walls. Do not add large room names. Whiteboards carry invented handwritten coursework in at least 12 variants, different in each teaching room. Furniture has worn edges and chair marks, and movable pieces vary in position by up to 0.03 m.

### Distance

Register each front opening with `registerOpening`. Return true from `contributes(view)` while the opening is at least 2 pixels high on screen. The harness's fixed cameras use a 56° field of view, so a 720-pixel image shows 360 / tan 28° = 677.1 pixels per metre at 1 m. A 3.2 m opening reaches 2 pixels at 3.2 × 677.1 / 2 = 1,083 m, and a seated person 1.3 m high at 1.3 × 677.1 / 2 = 440 m. The skyline replaces the whole building model beyond 485 m today, so 485 m is the limit for openings here.

Interiors load and show by the player's distance, not the camera's. All four M3 floors load together within 74 m on desktop or 60 m on a phone, show within 71 m only while no other room is active, and unload beyond 87 m. Registering an opening does not change that. In `prepare`, return at once if `rooms.active` or `rooms.phys.passage` is set. Otherwise add the M3 layout to `rooms.detailRooms`, load it and make it visible, as the opening in `src/things/level-of-detail` already does for its own building. Remove M3's own entry when no front opening contributes. From inside another building the front may look dark, as now.

The building's near model is used within 114 m of its walls and kept until 137 m. Beyond that the far model replaces the windows with opaque `GLASS`, which only the Shell view shows. Stop using that material for front openings that contribute. A reduced front may merge hidden undersides, small fasteners and unseen backs. It keeps every table, person pose, lamp, mullion and colour that contributes to the image. Keep the detailed version until a reduction differs from it by no more than one 8-bit step in any colour channel of any pixel.

### Budgets

All limits here are chosen. The two "now" triangle counts come from the first draft's scripts and were not counted again. Draw calls, texture memory and frame time were never measured, so milestone 1 measures them in Green and Wide before it changes anything. Occupant bodies are extra: milestone 1 measures 60 of them in Wide, and milestone 5 measures 387 in the hall.

| Part | Worst visible count | Triangles | Draw calls | Texture memory |
|---|---|---|---|---|
| Near exterior | 1 | 40,000 (now 28,498) | 24 | 12 MB |
| Four item-owned interiors | 1 | 150,000 (now 133,839) | 60 | 16 MB |
| Patio, 6 × 1,500 | 6 | 9,000 | 2 | 1.4 MB |
| Extra front opening pass and glass | 1 | 4,000 | 16 | 0 MB |
| Reduced far front, used instead of near interiors | 1 | 15,000 | 6 | 1.4 MB |

The near worst case is 203,000 triangles, 102 draw calls and 29.4 MB. While the far version loads beside it, the peak is 218,000 triangles, 108 calls and 30.8 MB. The item limit is 120 calls and 32 MB. People and kit furniture are reported separately under their owners.

Use BC7 on desktop and ASTC 4 × 4 on Apple devices, both at one byte per pixel. A 1024 × 1024 texture with smaller copies uses 1,048,576 × 4 / 3 = 1,398,101 bytes, or 1.4 MB. The far atlas is one such colour texture, with 4 × 4 cells of 256 pixels that include an 8-pixel border on each side. The patio uses one, the near exterior at most eight (11.2 MB) and the interiors at most eleven (15.4 MB).

Render the approved campus bench (`campus-bench`) beside the patio set and atrium bench under the same light, as check 16 describes.

## Milestones

```json
[
  {
    "title": "Fill the front study areas by the hour",
    "goal": "Record the performance baselines, then deliver the test controls, the occupant source and the floor brightness control, and connect the 71 front places to time, date, seating, departure and saved state."
  },
  {
    "title": "Show late study through the front from any distance",
    "goal": "Keep the lit front rooms and the same students visible from the patio, the green and beyond the old unload distance, with an indistinguishable reduced version."
  },
  {
    "title": "Finish the lawn front, patio and atrium",
    "goal": "Add two working lawn doors, six patio tables, the clerestory and the photographed exterior and public interior finishes."
  },
  {
    "title": "Furnish the classrooms and inner study rooms",
    "goal": "Furnish and use 3103, 3127, 4206, 4001, five workrooms, the study bays and the booth room at their stated capacities."
  },
  {
    "title": "Run the auditorium and keep the lab working",
    "goal": "Give the 387-seat hall timed arrivals, classes and departures while preserving its sightlines, exits and the coin-toss lab."
  },
  {
    "title": "Connect and verify the whole building",
    "goal": "Finish plates, access, breakable and repairable parts, failure recovery and the room-by-room coverage report on all four levels."
  }
]
```

## Acceptance checks

Use a 1280 × 720 desktop window at device scale 1 and seed 3301, unless a check says otherwise. Positions are east, height and south in metres. Positive pitch looks down. "Player" gives the feet position and lets the normal following camera settle for 2 s. "Camera" is a fixed recording camera that does not follow the player. The sky is `Clear` and the temperature is 15°C. Ordinary dates are Tuesday 6 October 2026 and Saturday 10 October 2026. The exam date is Tuesday 15 December 2026. Each date is a separate page load with its own `when`, such as `2026-10-06T13:00:00-04:00` in October or `2026-12-15T22:00:00-05:00` in December. For each view, load the date, travel, call `walk.m3.fill`, wait for the named `m3Ready` area, and then capture.

These checks were traced through the code, and scripts tested positions against map and collision data. None was run in the game. Milestone 1 delivers `walk.m3`, the occupant source and the item's gates, unless a control names a later milestone.

The named views are:

- **Green**: player (−202.74, 4.23, −333.89), yaw −1.0999, pitch 0.05.
- **Far**: player (−266.91, 4.01, −301.22), yaw −1.0999, pitch 0.05. The player is 91.2 m from the nearest door, beyond the old 87 m unload distance, but only 70.5 m from the walls, so the near building model is still in use.
- **Wide**: camera (−243.91, 14.00, −337.62), yaw −1.4933, pitch 0.0696, with the player standing in Green.
- **Shell**: camera (−322.0, 60.0, −290.0) aimed at (−186.70, 10.0, −342.06), with the player at (−336.42, 4.98, −265.84). The player is 148 m from the walls, beyond the 137 m at which the far model takes over. The camera is raised because the ground view is blocked.
- **Oblique**: player (−198.95, 3.39, −304.40), yaw −0.4251, pitch 0.05.

1. Milestone 1, player view. In Green at 13:00 on the ordinary Tuesday, `read()` reports 32, 7 and 4 occupied places in the three front pools, for a total of 43. Seated students are visible on levels 1 and 2, and nobody floats, overlaps furniture or shares a chair.
2. Milestone 1, wide view. In Wide on the ordinary Tuesday, set 13:00, 22:00 and 03:00 in turn. The totals are 43, 13 and 8. Repeat 22:00 on the exam date and on the ordinary Saturday. The totals are 31 and 2, as computed in the occupancy table.
3. Milestone 1, edge case. Place the player at (−181.20, 12.877, −341.61) with yaw 2.0417 at 22:00 on the ordinary Tuesday. Force one student to approach the free place nearest the player, and press E when the student is 2 m away. The player sits. The student chooses another place or leaves, and the chair never has two users.
4. Milestone 1, reload. In the check 3 position at 22:02, use `force` to end every stay at 23:30, because an ordinary 60-minute stay would end before 23:05. Save the seated IDs, reload and wait for `front`. The same IDs occupy the same places. Let the clock run to 23:05. The outside doors may lock, but the same students remain.
5. Milestone 1, existing behaviour. Run `tests/m3.test.mjs`. All 10 tests pass. The report shows that this milestone replaces only the 5 fixed front patrons, so 88 − 5 = 83 remain under their old owner.
6. Milestone 2, player view. In Green at 22:00 on the ordinary Tuesday, warm light is visible on all three front levels. `read()` gives 10, 2 and 1 people. The view through the glass shows furniture and room depth, with no flat glowing card.
7. Milestone 2, wide view. In Wide at 22:00 on the exam date, at least one seated person is visible on each of the three front levels, and `read()` gives 23, 5 and 3 people. Read the seated IDs, move to Far and capture again. The IDs are unchanged, the front opening is still drawn and the rooms remain visible between the trees.
8. Milestone 2, reduced detail. At 22:00 on the exam date, capture Far, Wide and Shell. Capture each view with `detail('auto')` and `detail('full')` with animation and exposure frozen. `detail('full')` also holds the near building model and all four interiors in place. In Shell, `read()` confirms that `auto` is using the reduced front. The largest difference is 1 out of 255 in any channel of any pixel.
9. Milestone 2, crossing edge. Move the player in a straight line from Green to Far at walking speed and back, at 22:00 on the exam date, with a fixed camera at the Wide position recording 60 frames per second. No room goes dark, no person appears or disappears, and `read()` records no gap in the front content at 74 m or 87 m.
10. Milestone 2, empty night. In Wide at 03:00 on the ordinary Saturday, all three pools have 0 people. After 3 s the front lights are at 30%, and the empty rooms remain visible. Send one eligible person into level 1. That level reaches 100% within 0.5 s and the other two do not change.
11. Milestone 2, performance on Ralph. Use the item's own script, not the capture harness. Before the first change in milestone 1, record three 30 s runs in Green and Wide at 22:00 on the exam date. Repeat after this milestone. The median of the three median frame times rises by at most 2.0 ms, and the item adds at most 120 draw calls and 32 MB. Record kit and resident costs separately.
12. Milestone 3, player view. Place the player at (−184.10, 3.68, −328.12), yaw −1.0999, pitch 0.08, at 13:00. This is 5.7 m outside the south lawn door on its centre line. Hold W and release it at about (−176.52, 3.78, −331.98), 2.8 m inside. Both leaves open in 0.8 s, the player touches no table or planter, and the doors finish closing 1.5 s after the threshold clears. Then walk north and reach the concourse. Repeat outward with yaw 2.0417. Repeat both directions at the north door, from (−198.25, 3.76, −355.93) to about (−190.68, 3.78, −359.78).
13. Milestone 3, wide view. In Wide and Oblique at 13:00, both white-framed doors, both brick towers, the coloured panels, the pale-green bay and the clerestory match the April 2012 photographs in order and side. The glass has no brick infill around the lawn doors.
14. Milestone 3, atrium. Place the player at (−170.04, 3.779, −333.15) with yaw 0.4709 at 13:00, then at 22:00. At 13:00 daylight enters through the clerestory under a ribbed deck. At 22:00 the sky seen through it is dark. The palm, stair, yellow wall and orange lift walls are present.
15. Milestone 3, patio edge case. With a camera at (−205.0, 5.0, −337.0) aimed at (−188.0, 4.0, −343.0), set the ordinary Tuesday at 13:00 and 15°C. October gives a 10% rate, so the target is floor(24 × 0.10 + 0.5) = 2 people. Change to rain. New arrivals stop, both people leave by walking, and the target is 0. All six sets rest on their level paver pads with no gap greater than 0.01 m.
16. Milestone 3, reference. Capture the patio set, atrium bench and campus bench beside one another at 3 m in the shared reference scene. Edges, contact shadows, normal detail, roughness and wear match in quality, and no texture repeats visibly within one object.
17. Milestone 4, player view. Place the player at (−156.52, 12.877, −352.26) with yaw 0.4709 at 13:10 on the ordinary Tuesday, and force the 3127 session to be held. The room has 50 chairs, 25 tables and 23 seated students. Every chair has a clear connected route at least 0.60 m wide to a door, and both side aisles are 0.90 m wide.
18. Milestone 4, fixed desks. Place the player at (−162.90, 12.877, −352.38) with yaw −2.9621 at 13:10, and force the 3103 session to be held. There are 42 fixed desks in 6 rows of 7 and 19 seated students. The front board is visible past the seated heads from the player's normal standing view.
19. Milestone 4, wide view. With the item's capture script, hide the ceilings and everything above, and place a camera 14 m above the floor at the centre of 4206, 4001, 2134, 2127, 2123, 3101, 3133, 3102 and 4107 in turn, looking straight down. The seat counts are 25, 18, 16, 16, 16, 16, 16, 6 and 8. No furniture crosses a wall, another item or a door swing.
20. Milestone 4, late result. Place the player at (−172.15, 17.216, −369.89) with yaw 2.969, which faces across the tables. With `walk.go`, travel to (53.93, −376.45) east and south, more than 200 m away behind the building, so that M3 unloads. Call `delay('classrooms', 5)`. Return to 4206, travel away again after 1 s, and return 3 s later. The older result is ignored. Exactly one set of 25 seats appears. Repeat with `fail('classrooms')`: the old furniture stays, one error is recorded, and a retry begins after 5 s.
21. Milestone 5, player view. Place the player at (−168.40, 3.779, −352.39) with yaw −1.0999 at 13:10 on the ordinary Tuesday. The hall has 387 seats, 174 seated students and 1 instructor. Both screens are visible.
22. Milestone 5, wide view and timing. With a camera at (−169.07, 5.98, −353.28) aimed at (−150.18, 1.95, −362.89), which is from the back of the hall toward the stage, run from 12:50 to 14:25. Arrivals start at 12:50, 174 students are seated by 13:00, departures start at 14:20, and none remains seated at 14:25. Everyone uses a door.
23. Milestone 5, edge case. Fill all 387 seats with test students from the occupant source and call `walk.m3.alarm(1)`. Everybody can reach an exit, and nobody stays stuck for more than 10 s without moving. Then load the ordinary Saturday at 13:00 as a separate case and check that the scheduled count is 0. The existing auditorium sightline test still passes.
24. Milestone 5, lab. Place the player at (−163.93, 8.538, −347.59) on level 2, which is clear floor 0.09 m from the lab's activity point, with yaw −2.6708 to face the screen. The machine uses `Math.random`, so in a harness case set `__take.seed` to 3301 immediately before each of three presses of E. Do the same in the version before this item. For each press, the first batch of 12 paths is the same in both versions, at rates of 0.50, 0.75 and 0.25 in that order. Later batches may differ, because other systems share the sequence. The existing lab test in `tests/m3.test.mjs` also passes.
25. Milestone 6, player view. Walk every public corridor on levels 1 to 4 at 11:00. Every numbered door has one small plate that matches the room record and no large room name. The coverage report lists every room and names 3001 as a gap unless a dated plan has supplied it.
26. Milestone 6, wide view and damage. In Wide at 22:00 on the exam date, break the first level 1 front pane listed by `m3Front()` through `applyBatch`. Only that pane reaches `broken`, debris falls, the room stays visible and the opening no longer blocks movement. Reload and the pane is still broken. With nobody in the opening, call `beginRepair` with the part's owner as `authorizedBy`, then `advanceRepair`, then `finishRepair` with `amount: 100`, `replacement: true` and `clear: true`. The same part ID is intact and solid.
27. Milestone 6, furniture edge case. At 13:00 on the ordinary Tuesday, break one unoccupied four-place level 1 study table. At the next refresh N falls from 53 to 49, and the target is floor(49 × 0.60 + 0.5) = 29. Nobody is removed instantly. Repair the table, and N returns to 53 and the target to 32.
28. Milestone 6, access. At 02:00 on the ordinary Tuesday, force a visitor without a card and an eligible student with a card at the south lawn door. If `building-access-hours` is installed, the visitor stays outside and the student enters. The visitor can still leave if placed inside. If it is not installed, the report says so and both can enter.
29. Milestone 6, whole-building performance on Ralph. Repeat check 11 in Green and Wide, and record three 30 s runs at the concourse position (−183.70, 3.779, −348.07) with yaw −2.9621. The rise over the original version is at most 2.0 ms at each position. The item stays within 120 draw calls and 32 MB, and `tests/m3.test.mjs` passes with its door counts changed to 8 groups and 4 pairs.

## Out of scope

- The green, its paths, trees, benches and lawn games belong to `matthews-and-m3-greens`.
- Mathematics 4 and the opening of the bridge belong to `mathematics-4`.
- Computer stations and logins in 2101, 2102 and 2119 belong to `computer-lab-kit`.
- Shared classroom, study, corridor and plate models belong to their named kits. This item supplies their places and room records.
- Real course assignments belong to `uw-course-timetable`, and door permission to `building-access-hours`.
- Student personalities, belongings, conversations and reactions belong to the resident and social items.
- Break strength, debris and repair rules belong to `damage-model`.
- Offices keep their present furniture and people, and gain only plates, labels and breakable partitions.
