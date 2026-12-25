# Arts Lecture Hall

## Summary

The Arts Lecture Hall (AL) already stands in the game as three surveyed levels with four raked halls, four upper classrooms, a central lift and doors on three sides. This item finishes it as a landmark. The halls take their seats, boards and lecterns from the shared kit, each door gets a proper number plate, and the glazed entry facing Porter shows the concourse behind it at any distance. The lift can be reached from the south campus tunnels through a working basement portal. At class change the students who were sitting in the halls stand up, climb the aisles and spill into the Arts Quad. Every pane, seat and board can be broken, and no detail level is visible to the player.

## References

All pages were read on 24 December 2026. "Chosen" below marks a value with no published source, and the reason follows it.

- [AL accessibility page](https://uwaterloo.ca/accessibility/arts-lecture-hall-al), undated. It gives a ramped, automated entrance on the north side facing the Dana Porter Library. The basement elevator serves the lower level of 105, 113, 116 and 124. Tunnels to HH, ML and TC are on the south side, with doors that are not automated. The first floor has washrooms and vending machines on the west side, and the Arts Student Union shop.
- [TC accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/william-m-tatham-centre-tc), undated. The basement tunnel leads from Tatham Centre to accessible entrances in ML and Environment and to the elevator in AL. There is no accessible tunnel route to HH or SCH.
- [ML accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/modern-languages-ml) and [SCH accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/south-campus-hall-sch), undated. They confirm the same tunnels from the other ends.
- [Room capacities list](http://wolczuk.com/room-capacities.pdf), last updated 4 September 2018 and hosted outside the university. It gives 89 seats in 105, 222 in 113, 357 in 116, 89 in 124 and 104 in 208. Rooms 105 and 124 have fixed tables with swivel chairs. Rooms 113 and 116 have theatre armchairs.
- [Class times, School of Public Health](https://uwaterloo.ca/health/faculty-staff/class-schedule-classroom-access-and-tech-support), Winter 2027 schedule updated 30 October 2026. Classes end at :20 or :50, which leaves ten minutes to leave and settle.
- [Event in AL 113](https://uwaterloo.ca/envigorate/events/bracing-impact-canadas-path-forward-era-extreme-weather), 25 March 2026. It shows that the hall is in current use.
- [Campus Plan](https://uwaterloo.ca/campus-plan/sites/default/files/uploads/documents/2026-01-07-uw-campus-plan_-final.pdf), 7 January 2026. PDF page 87 proposes replacing AL with a building called C-5, and page 150 lists that as a future project. The building still stands, so the game keeps it.
- [Wikimapia entry](http://wikimapia.org/4531552/Arts-Lecture-Hall-AL), user edited. It says the building was constructed in 1968 by Shore Moffat and Partners. This is weak evidence, used only to choose the 1960s finish of the corridor kit.
- [Campus map](https://uwaterloo.ca/map/), for the position between ML, TC, HH and Porter.
- Project sources: the surveyed plan in [arts-plan.ts](../../src/arts-plan.ts), the rooms in [arts.ts](../../src/arts.ts) and [arts-halls.ts](../../src/arts-halls.ts), the exterior in [arts-skin.ts](../../src/arts-skin.ts), and the floor sheets AL-B1, AL-01 and AL-02 named in `tools/survey/academic.mjs`.
- Dependency specs: [campus-building-registry](campus-building-registry.md), [room-plates](room-plates.md), [academic-corridor-kit](academic-corridor-kit.md), [level-of-detail](level-of-detail.md), [damage-model](damage-model.md) and [lecture-hall-kit](lecture-hall-kit.md).

No interior photograph was found with a clear date and room number. The drawn interior therefore stays as surveyed, and new finishes below are marked chosen.

## Player experience

You cross the Arts Quad toward a low pale building with a deep recess and a wide glass entry. Before you reach it you can see the ten hanging lamps of the concourse through the glass, and people crossing under them. The doors slide apart. Halls 116 and 113 open off the concourse ahead, each with a small plate beside its door, and the Arts Student Union counter is lit between them.

Enter 116 at the back and you look down ten curved rows of dark red seats to a stage 3.343 m below. Walk down an aisle, take a seat, fold out the tablet, or go to the lectern and lower the screen.

At 09:50 on a Tuesday the class ends. People pack up for a few seconds, then stand row by row, climb the aisles and fill the concourse. Some go out toward Porter and stop on the paving in twos and threes. Others leave by the south and west doors, or go down to the tunnel. From 09:54 the next class comes in against the last of them, and by 10:00 the halls are seated again.

Once the south campus tunnels exist, you can come from Modern Languages underground on a January morning. A plain corridor 1.90 m wide brings you past the lift block to its doors on the far side, and the lift rises to the concourse. You have not been outside.

Nothing here opens a menu to report an outcome. A locked door rattles, and a broken pane is a hole you can hear and reach through. The lift keeps today's floor panel until building-elevators replaces it.

## Behaviour and numbers

### Frame and levels

Positions use the building frame of `arts-plan.ts`. The origin is 15.159 m east and 125.932 m south, with yaw −1.111267. A local point (x, z) maps to

- east = 15.159 + 0.4435x − 0.8963z
- south = 125.932 + 0.8963x + 0.4435z

Local −x faces Porter and local −z faces the Arts Quad's east side and Tatham Centre. Local +z faces Modern Languages.

| Level | Floor height, local | Contents |
|---|---|---|
| 0 | −3.343 m | Four stages, corridor 007, lift, tunnel portal |
| 1 | 0, with the west vestibule at −0.813 m | Concourse, rear doors of the halls, shop, washrooms, lift |
| 2 | 3.278 m | Rooms 208, 209, 210, 211, landing, lift |

Local 0 is 5.421 m in world height. These heights, the 24-point outline, the stairs and the three aprons do not change.

### Large rooms facing Porter and the quad

The four halls have no windows in the survey, so this item adds none. What faces Porter and the quad is the glazed north entry and the two-storey concourse, with 116 on the Porter side and 113 on the far side. The want line is met by making that view work:

**What exists.** `interiors.ts` already treats AL as a glazed building. Outdoors it loads all three levels together within 74 m of a door (60 m on touch), shows them within 71 m (57 m), and unloads them past 87 m (73 m). The scan gets 3.6 ms a frame, or 2.4 ms on touch. `artsSkin` draws clear glazing only in its near form. Its far form is an opaque face. The screens at local x −10.892 and 11.250 are steel posts and headers with no glass, so they need no opening. Level-of-detail registers the AL body as source part `building/43250619/body`, but its only registered opening today belongs to PSE.

**What this item adds.**

1. Register the north, south and west entries, and every fixed pane drawn by near `artsSkin`, with `registerOpening`. Follow the PSE pane in `level-of-detail/street.ts`: `prepare` returns when a room is active or a passage is running, and otherwise adds the layout to `rooms.detailRooms`, calls `rooms.load` and shows it. `present()` clears that set for each registered pane in each frame, so one owner must add AL after the last clear.
2. A view through any opening asks for the rooms within 74 m and needs them by 60 m. Both distances belong to level-of-detail. On touch, the present 60 m load distance leaves no preparation time, so this item must raise it to 74 m for AL and measure the cost.
3. Through the glass the player must see the real concourse: ten lamps, the counter, the vending recesses, the rear doors of 113 and 116 and the people inside. No picture stands in for it. Patrons are drawn only within 23 m of a player who is outside, so milestone 1 extends that range for AL to the 60 m opening distance, within the crowd limit.
4. When a rear hall door is open, the hall behind it is visible by the same rule. All levels load together, so no second request is needed.

### Halls

Build one `lecture-hall-kit` version 1 layout for each stepped room. Convert it from the present records, so nobody re-enters a position by hand.

| Room | Seats | Type | Rows | Aisles | Rise |
|---|---|---|---|---|---|
| 105 | 89 | Swivel chairs at fixed tables | 5 fans | 2 of 16 steps | 2.530 m |
| 113 | 222 | Armchairs, tablets on the wings | 10 | 2 of 20 steps | 3.343 m |
| 116 | 357 | Armchairs, tablets on the wings | 10 | 2 of 20 steps | 3.343 m |
| 124 | 89 | Swivel chairs at fixed tables | 5 fans | 2 of 16 steps | 2.530 m |

The total is 89 + 222 + 357 + 89 = 757 seats.

- A step rises 3.343 / 20 = 0.167 m in the large halls and 2.530 / 16 = 0.158 m in the small ones. Both exceed the kit's 0.060 m minimum for a lit step.
- Each kit seat keeps its old position within 0.010 m and its heading within 0.5 degrees. These limits are chosen because they are too small to see from the next row and they keep sightline results valid.
- Seat colour is #81283B, the kit's Arts colour. Seats now called `al-seat` have no tablet and `al-tablet` seats have one. Keep that split and each tablet's side.
- Each hall has one lectern, one projector, one screen and two board bays, placed where `screen()` places them now. Screen image width is 0.76 of the wall width and image height is 0.516 of image width. For 116 that is 8.562 × 0.76 = 6.507 m by 3.358 m, and for 113 it is 7.789 × 0.76 = 5.920 m by 3.055 m.
- The kit owns motion: tablets fold in 0.60 s, sliding boards take 2.30 s and the screen takes 1.512 s.
- `raked` keeps support for feet and wheels on every tread. The kit supplies only what stands on the treads and the step lights.
- `raked` draws every hall seat and patron with the level 0 room. The level 1 room holds none. The kit therefore has one owner, the level 0 room, although the rear rows are reached from level 1.
- The kit allows 256 step lights at two for each tread. AL loads all four halls together, so it needs 144 × 2 = 288, which is 32 too many. Milestone 2 must either batch each tread's pair as one light, giving 144, or raise the kit's allowance in that spec after measuring the cost on both devices.
- Damage-model already registers every seat as `room:43250619/<level>/seat/<i>`, numbered in creation order. The kit must create seats in the same order, or migrate the saved keys once. Otherwise a saved broken seat moves to a different place.

Rooms 208 and 211 have 106 drawn seats each against 104 published, because the drawn table at the front has two seats for staff. Keep 106 drawn and 104 bookable. Rooms 209 and 210 keep 22 each. The building therefore has 757 + 2 × 104 + 2 × 22 = 1,009 bookable seats. `classroom-kit` owns these four rooms' furniture when it adopts them.

### Plates and signs

**What exists.** `Room.label()` already draws the eight room numbers as small plates, about 216 × 122 mm, and records them for `room-plates`. They are above eye height, at 1.79 to 2.64 m. The room-plates service attaches itself to each room layer through `rooms.rendered`, and `sites.json` already holds reviewed AL records: 3 faces on level 0, 8 on level 1 and 6 on level 2. They include 4 lift plates, 4 lift plans, 6 stair plans, and new plates for 208, 209 and 211. Room 210, the four halls, both directories and the arrow sheet are missing.

Production is off. `public/assets/things/campus-room-registry/release.json` has a null revision, so the service never loads `sites.json` and the old plates stay. `attachFloor` also refuses any inventory other than its reviewed one, with "Unreviewed opening inventory". Milestone 1 therefore adds the missing AL records to `sites.json`, and gives AL a registry release of its own that passes the campus-room-registry checks. It does not pass in a private inventory.

Every public door gets the standard 240 × 122 mm plate, 1,530 mm up, 150 mm from the trim on the latch side.

- Halls 105, 113, 116 and 124 have a plate at each public door, on levels 0 and 1. Rooms 208 to 211 have one at each door on level 2.
- Hide the eight present plates once the new ones are ready, by the service's existing `fallback` rule: "AL 105", "AL 113", "AL 116", "AL 124", "AL 208", "AL 209", "AL 210" and "AL 211". Keep the wooden heads they sat on, with their small lamps.
- Keep the EXIT signs and the "ARTS STUDENT UNION" sign. They are real objects, not labels.
- Put one directory in the north vestibule and one in the south vestibule. Keep the reviewed 4 lift plans, one at each landing, and 6 stair plans. Level 1 has two lift plans because its west vestibule has a landing of its own.
- Put one paper sheet with arrows at the basement junction beside the lift, reading "ML", "TC" and "HH", since the AL page names those three. Add "stairs" under HH, because the TC page says that way is not accessible. Room-plates accepts an arrow sheet only when `checkLink` finds a real connection in `plan.paths`, and no tunnel has one. Milestone 1 stores the sheet as a pending record, and it is hung when south-campus-tunnels supplies the three links.
- `marker()` in `arts-skin.ts` stays the outside building sign until campus-wayfinding-signs takes it. AL has three markers: at the north and south doors and at local (−7.279, 21.738). The west door has none.

### Concourse

- Keep the counter with its server, the two recesses with two machines each, the two notice boards, the ten lamps and the carpet.
- The corridor kit's vending niche is 1,400 mm wide. Two would need 2,800 mm, and each existing recess is 2,746 mm, so do not fit them. The present recesses stay.
- Add two 1,800 × 460 mm kit benches with the 1960s finish. They are chosen to give people waiting for a class somewhere to sit. The collision data has no wall behind the notice boards that could take a bench, so the benches go on two short side walls near the rear hall doors.
  - The Porter-side bench is centred at local (−13.590, −1.250) and faces +x. Its wall face is at x −13.820, so the centre is −13.820 + 0.460 / 2 = −13.590.
  - The Hagey-side bench is centred at (10.710, −1.660) and faces −x. Its wall face is at x 10.940, so the centre is 10.940 − 0.230 = 10.710.
  - Traced against the room's barriers, both boxes are clear, and a 1.500 m wide probe reaches the floor in front of each from the concourse.
- Ask the kit to `fit` each bench. If a wall or the 1,500 mm clear route is missing, leave out that bench and report it. Do not move a wall.
- Washroom doors get plates. Their interiors stay as they are.

### Lift and tunnel portal

The lift is the present one, named "Arts", with stops at levels 0, 1 and 2. A person stands at these landings:

| Landing | Local x, z | Doors face |
|---|---|---|
| Level 0 | 2.325, 7.279 | −z, away from corridor 007 |
| Level 1, concourse | 2.325, 7.374 | −z |
| Level 1, west vestibule | 2.334, 12.505 | +z |
| Level 2 | 2.331, 12.654 | +z |

Today this is a drawn door face, a floor panel (`LiftPanel`) and a move between levels (`Interiors.choose`). It has no car, moving doors, capacity or queue. Level 1 holds two elevator records with the same name, so code must tell them apart by position. Keep the name and stops, because navigation uses `lift:43250619:Arts`. When building-elevators is ready it converts this lift to its through car, 2.055 × 2.809 m with 1.067 m doors at both ends.

Corridor 007 runs from the west side of the lift block toward local +z. The narrowest clear width in the room's collision data is 1.90 m, between x −0.82 and 1.08. Its left divider stops at z 20.555, and the building outline and its perimeter wall end the corridor at z 21.590. The AL page calls this the south side. The corridor points 64 degrees west of due south, so page and plan agree on the general direction, and the plan decides the position.

Put the portal in the perimeter wall at local (0.130, 21.590), which is 4.133 m west and 135.624 m south in world metres. It is a pair of plain steel leaves in a steel frame, 1.83 m clear in total. The width is chosen because 1.90 − 1.83 = 0.07 m leaves a thin frame edge within the corridor, and the rest of the frame sits inside the wall. The leaves are pushed by hand, because the page says these doors are not automated. They swing into the tunnel, so leaving the building never needs a pull.

- Milestone 3 cuts the opening in both the drawn perimeter wall and its barrier. `Room.inside` is false beyond the outline, so the outer side also needs a `Room.annexes` polygon and support.
- With south-campus-tunnels present, the portal is an ordinary door between the two items. That item owns everything beyond the leaf line.
- Without it the leaves are locked. A push gives the ordinary locked rattle and the door does not move. Navigation has no route there, because no edge crosses the outline.
- Attaching the tunnel adds one edge with `registerNetwork` and one gate with `registerGate`, both under this item's owner name. A gate without that edge would do nothing.

From the portal round the lift block to the level 0 landing is 16.2 m of level floor. A 1.500 m wide probe fits the whole way in the traced collision data. At navigation's default 1.33 m/s it takes 16.2 / 1.33 = 12.2 s.

### Class change

The game runs on Waterloo's real time, so the ten-minute gap takes ten real minutes. This feature reads one clock only, the game-clock service's `now()`. Under `?qa`, setting a minute changes `ctx.clock` but not that service, so a test must use `walk.clockQA.pin(instant, sky)`. Two sources can drive the change, and only one is active for a room at a time.

**Timetable.** When `uw-course-timetable` has a room's bookings, subscribe to `approach`, `begin`, `dismiss`, `clear`, `changed` and `cancelled`. Its counts and people win. The present release is marked not ready, its term files contain no AL room, and it needs a room ID from the unreleased room registry. This source therefore answers unknown today.

**Fallback.** While a room is unknown, use this chosen pattern. It is the one that `standard(weekday)` in `uw-course-timetable/source.ts` already returns, so call that function and do not copy the times. It follows the published rule that classes end at :20 or :50. It applies on days that the game clock's university calendar marks as classes, using that calendar's teaching weekday.

| Teaching weekday | Classes in every AL room | Class ends |
|---|---|---|
| Monday, Wednesday, Friday | 50 minutes, starting each hour from 08:30 to 16:30 | 09:20, then hourly to 17:20 |
| Tuesday, Thursday | 80 minutes, starting 08:30, 10:00, 11:30, 13:00, 14:30, 16:00 | 09:50, 11:20, 12:50, 14:20, 15:50, 17:20 |

The fallback adds no people. It moves only the students already drawn in these rooms:

| Room | 105 | 113 | 116 | 124 | 208 | 209 | 210 | 211 | Total |
|---|---|---|---|---|---|---|---|---|---|
| Students | 10 | 27 | 52 | 16 | 8 | 1 | 5 | 8 | 127 |

AL also draws 5 people who are not students: one standing lecturer in each hall and the server at the counter. That makes 109 patrons in the level 0 room, 1 in level 1 and 22 in level 2, or 132. The counter server never moves. Each lecturer stays in place during the change and is not counted in the exits.

Outside class hours and on days without classes, 16 of them stay as people studying between 07:00 and 22:30. That is one in eight, 127 / 8 = 15.9, chosen so that the open building is quiet but not deserted. Nobody is seated from 23:00 to 07:00, when the building is closed.

**Leaving.** Let T be the end of class.

1. At T each student starts packing up. The first person at each aisle stands at T + 8 s, chosen as the time to close a notebook and lift a bag.
2. After that one person joins each aisle every 1.2 s, chosen to keep about 1.6 m between people on the steps. Rows nearest the exit go first, and in a row the person nearest the aisle goes first.
3. In 116, 52 people use two aisles, 26 on each. The last stands at 8 + 25 × 1.2 = 38 s. In 113 the split is 14 and 13, so the last stands at 8 + 13 × 1.2 = 23.6 s.
4. Tablets fold as their owner stands. If one jams, the person leaves anyway.
5. This item moves each person from the seat along the row and up the aisle flight to the rear landing. Navigation cannot start at a hall seat, because the seat banks are closed off by barriers. From the landing the person walks by `navigation.plan` and `guide` to an exit, then on toward a next place, and is released on entering that place.

**What the crowd must gain.** A patron with a `Crowd.guidance` entry is already drawn walking and not seated. Two things are missing:

- Navigation deletes the entry on arrival or cancellation, and the patron then reappears in the seat at once. Milestone 4 adds an `away` set of patron IDs, which `Crowd.find` skips. Set it before the entry is deleted and clear it only when the person is back in a seat. The present filter `encounters.unavailable(id)` shows where to apply it.
- Guided people always use the walking action. Milestone 4 adds pack-up, stand-up, standing and sit-down actions, and spacing between guided people, who do not avoid each other today.

Patron IDs are `200000 + block × 149 + level × 8192 + index`, and the index follows creation order. The kit switch must keep that order as well.

**Door capacity.** Every navigation gate admits one person at a time, and crossing a door takes about 1.85 / 1.33 = 1.4 s. The 57 people for the north doors therefore need at least 57 × 1.4 = 80 s, and the 32 for the south doors 45 s. The last person stands at 38 s, so queues will form at the doors. That still fits before arrivals start at T + 240 s. Changing the gate capacity belongs to navigation.

**Exits.** Share people out by these chosen percentages, with largest remainders deciding the odd ones and ties going in table order:

| Exit | Toward | Dry and at or above 0 °C | Rain, snow or below 0 °C |
|---|---|---|---|
| North doors | Porter and the Arts Quad | 45% | 30% |
| South doors | Hagey Hall | 25% | 18% |
| West door | Modern Languages | 15% | 12% |
| Tunnel | ML, TC and HH | 15% | 40% |

North leads in dry weather because it faces the quad and the library. The tunnel leads in bad weather because the students can stay indoors. For 127 people in dry weather the counts are 57, 32, 19 and 19. In bad weather they are 38, 23, 15 and 51. If the portal is locked, its share goes to the west door, the nearest outdoor way to ML. When campus-indoor-route-network is ready, its route choice replaces this table.

The order in which people receive an exit is a shuffle seeded by the building ID, the date and T, so a reload gives the same answer.

**Spilling into the quad.** One in three people who leave by the north doors stops outside, 57 / 3 = 19 at most. They stand in groups of two or three for 60 to 180 s, then go on. The fraction and times are chosen so that a crowd forms and clears within the ten minutes. Arts-quad supplies standing places when it exists. Until then test points on a 3 m grid between local x −36 and −24 and z −8 and 14. Use a point only if it is not grass, level within 0.05 m across a 0.6 m circle, at least 1.5 m from any obstacle and outside a 4.333 m wide lane straight out from the doors. The lane is centred on z 2.279, so it covers z 0.11 to 4.45.

The grid starting at (−36, −8) has 5 × 8 = 40 points, and the lane removes the 10 at z 1 and 4. Traced against the ground and collision data, 18 of the other 30 pass: 4 at z −8, 5 at z −5, 4 at z −2, 3 at z 7, 1 at z 10 and 1 at z 13. Nineteen people need at most nine groups, so 18 points are enough. Many of the points are asphalt that vehicles may use, so a builder must also reject any point on a mapped drive. If fewer points pass than groups need, the remaining people walk on.

**Arriving.** From T + 240 s to T + 570 s the next class comes in by the same exit shares, spaced evenly. For 127 people that is one every 330 / 127 = 2.6 s. A drawn person's place may be used for an arrival only after the previous person has been released, so the building never owns more than 127 people. Anyone not seated at T + 600 s goes straight to a seat, and a late person takes the empty seat nearest the rear door. After the last class of the day nobody arrives, except that 16 people take study seats.

**Lift.** AL's 127 students include no wheelchair user today. When one is added, that person always takes the lift. Of the others leaving by the tunnel, one in twelve does, chosen so that the lift is used at class change but the stairs carry the crowd.

With today's panel lift, a resident's lift trip hides the body through `inLift` between landings. There is no visible queue until building-elevators delivers one.

**Drawn limit.** Today `Crowd` selects at most 43 residents on a desktop and 26 on touch, less any reserved places. Level-of-detail's `residents.ts` then draws some of the remaining residents inside its district, which includes AL. People drawn by neither keep their place, time and route without a body. This item never raises the limit of 43. Crowd-rendering removes it later. Guided residents are selected within 107 m outdoors, or 78 m on touch.

## States and edge cases

Each room is in one of five phases: `idle`, `in class`, `leaving`, `changing` or `arriving`. Phase is a function of the time and the source, not a stored timer.

- **Arriving halfway through.** If the player reaches AL at 09:53, compute where each person should be at that moment. Put them there before the level is shown. No one appears in view.
- **Time jumps.** After a skip or a change of the time setting, recompute once. Do not replay missed departures. If the player holds the time at a fixed minute, people hold the matching phase and no class change starts.
- **Player in the way.** Guided residents do not avoid the player today, so milestone 4 adds it: a resident waits, steps round or picks the other aisle. After 4 s of no progress it asks navigation for a new route, chosen to be longer than an ordinary pause on the stairs. A seat taken by the player is never freed by force. The person due there takes another.
- **Player at the lectern.** Class change does not end a presentation the player started, switch off the screen or clear the boards.
- **Timetable becomes ready.** Switch a room only when it is `idle` or at the next class end. Never apply both sources to one person.
- **Cancelled class.** During arrival, turn back only those who have not sat down. After that treat it as an early dismissal.
- **A resident is stopped on the way.** Greeting, bumping or frightening a guided resident cancels the navigation trip. The person stays `away`, and this item plans a new trip when the encounter ends.
- **Building locked.** AL's doors never lock by the clock today. When building-access-hours is built it decides, and its own spec supplies the message "Locked until 7:00. WatCard needed." People inside may always leave. If the building closes during a change, arrivals stop.
- **Fire or evacuation.** The owner of the alarm can call `dismissAll`. Everyone leaves at once by the nearest open exit, and nobody takes the lift.
- **Exit blocked or broken.** If a door is jammed, its gate closes and the people assigned to it choose again among the open exits.
- **Hall switch refused.** If anyone is seated or a tablet is in use, the old furniture stays until the room is free. Old and new barriers are never active together.
- **Kit or plate failure.** The old furniture or old plates of that room or level stay complete. Report the room and reason once and try again on the next load. Room-plates already does this for each room layer, with an 8 s limit and one retry after 2 s.
- **Startup or update error.** An error thrown in any feature's `setup` stops every feature and the map. An error in `update` releases this feature and everything that requires it. So `setup` only registers, and all loading happens later inside caught, per-room work.
- **Late results.** Each load has a generation number. A result from an earlier generation is released and changes nothing.
- **Wheelchair users.** The apron ramps, the 1.224 m long vestibule ramp and the lift remain usable. Corridor 007 stays clear to at least 1,500 mm. A wheelchair may use kit bays only where the layout has one. This item invents no bay where the survey shows none.
- **Vehicles.** A car can reach the aprons. The glass and frames receive its impact through damage-model. Walls and floors hold it out.
- **Damage already registered.** Damage-model already owns these AL parts, and a duplicate key throws. Use `readPart` and `subscribe` for them, and register only new parts.

| Existing key | Part |
|---|---|
| `shell:43250619/0/pane/<i>` | Exterior panes, from the near model only |
| `shell:43250619/0/walls/<segment>` and `headers/<segment>` | Outer walls, masonry |
| `room:43250619/<level>/bay/<segment>` and `fixture/<segment>` | Interior walls and fixtures |
| `room:43250619/<level>/seat/<i>` | Seats, wood |

A broken pane today loses its collision but its drawing stays whole, so milestone 5 must draw the hole.

Walls, floors and closed doors block sight, reach and thrown objects. Intact glass blocks reach and objects but not sight. A broken pane opens only its own area. Both player bodies and residents collide with frames, benches, seats and door leaves by the same shapes. A person on level 0 beneath the rake is never treated as being on level 1, because each level's supports keep their own level number.

Saved data is only what other owners already save: damage records, doors and the player's place. Class-change positions are recomputed on load. No resident memory, gossip or conversation is added. Gossip can carry only the station shove story today, so nobody can tell others about a class change or a broken window through it.

## Interfaces

Code goes in `src/things/arts-lecture-hall/`, tools and Blender sources in `tools/things/arts-lecture-hall/`, and assets, if any, in `public/assets/things/arts-lecture-hall/`. The feature uses `setup(ctx)`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`.

### Provided

- `layouts()` returns the four kit layouts by room, with their revision.
- `rooms()` returns the eight teaching rooms with level, doors, seats, aisles and teaching position.
- `exits()` returns north, south, west and tunnel, each with position, level, clear width and open state.
- `tunnel()` returns the link ID `al-south-campus`, level 0, local point (0.130, 21.590), outward yaw 2.030, clear width 1.83 m and state `open`, `locked` or `broken`.
- `attachTunnel(owner, signal)` lets south-campus-tunnels take the outer side. It returns `attached` or `taken`. Releasing it locks the leaves again after anyone in the doorway has left.
- `classChange(instant)` returns each room's phase, its source of `timetable` or `fallback`, and the counts inside, leaving, outside and arriving.
- `dismissAll(reason)` starts an evacuation.
- `subscribe(listener)` reports `hallSwitched`, `hallKept`, `tunnelChanged`, `classLeaving`, `classCleared` and `classSeated`, each once and after the state changed. Each listener call is caught separately, so one bad listener cannot stop the others. An unknown event or room name throws.

### Used

**Built items.** List these in `requires`. The last column says what happens while the item has no answer, since the game cannot start without the item itself.

| Item | What this item asks of it | While it has no answer |
|---|---|---|
| campus-building-registry | `local`, `entrances`, `levels` and `display` for place `campus-building-registry/places/uw-2e20297c-61ea-4f8f-819d-c0043dc564f5` | It returns `unavailable` until its page streams in. Use block 43250619 from the plan |
| room-plates | Its events `platesReady`, `platesRemoved` and `platesFailed` for each room layer | Keep the old plates |
| level-of-detail | `registerPart`, `registerOpening`, `changePart`, `prepareViews` | Full detail everywhere |
| damage-model | `registerPart`, `bindOwner`, `readPart`, `subscribe`, repair calls | Parts stay sound |
| uw-course-timetable | `status`, `roomAt`, `flow`, `subscribe` | The fallback pattern |
| game-clock | `now` and `calendar('uw', from, to)` | No class change, today's 127 seated |
| navigation | `plan`, `next`, `cancel`, `guide`, `registerNetwork` and `registerGate` for the portal | If no route is found, the student stays seated |
| door-handling, exterior-door-family | The north slide and the portal leaves. The south and west slides stay with the base game | Present doors |

**Unbuilt items.** Milestones that need one of the first two cannot be finished before it is built.

| Item | What this item asks of it | Until it is built |
|---|---|---|
| lecture-hall-kit, spec only | `describeHall` and `openHall` for four rooms | Keep `arts-halls.ts` furniture |
| academic-corridor-kit, spec only | `fit` and `mount` for two benches | No benches |
| building-access-hours, spec only | State of the entries | The doors are always open. The fallback still seats nobody from 23:00 to 07:00 |
| building-elevators, spec only | `registerBank` for "Arts" | The present floor picker |
| south-campus-tunnels, not built | `attachTunnel` | Locked portal |
| campus-indoor-route-network, not built | Choice of exit and route | The exit table |
| ambient-population-density, spec only | Number and identity of people | The 127 present students |
| arts-quad, not built | Standing places | The tested grid |

Do not list an unbuilt item in `requires`, because `ctx.get` throws for an unknown name and stops the game from starting. Such an item attaches later by calling this feature, and lists `arts-lecture-hall` in its own `requires`. The two kits are different: add each to this feature's `requires` in the milestone that starts using it.

### Shared decisions

- Timetable beats fallback for bookings. Ambient-population-density beats both for the number of bodies.
- This item owns each step between a seat and the rear landing. Navigation owns every step after that and is the only writer of `Crowd.guidance`. This item supplies a destination and start time through `plan` and `guide`, and clears `away` when the person is seated again.
- Door-handling owns the north sliding leaves, including their saved key. This item only reads their gate.
- Ambience-campus-outdoor reads `classLeaving` and `classCleared` to swell the quad. This item plays no crowd sound of its own.
- Lecturer, teaching assistant, case competition and conference technician jobs reach the halls through the kit's sockets and `rooms()`. Uw-undergraduate-routines and daily-routine-planner read `classChange` and never move these people themselves.

### Existing code touched

- `src/arts-halls.ts`: `large`, `small` and `screen` skip chairs, tables, boards, projector and lectern for a room the kit has taken. Keep `raked`, zones, seat records, `artsVoids` and `bigEnd`. Delete the old drawing only when all four rooms have switched and the tests pass.
- `src/arts.ts`: keep the eight `label` calls, which room-plates hides, and cut the portal into the level 0 perimeter wall at the end of corridor 007. Keep floors, stairs, lift, concourse and lighting.
- `src/arts-plan.ts`: no geometry changes. Add the portal point as data.
- `src/arts-skin.ts`: name its panes and panels so that damage and detail can register them. Keep `marker` exported, because the coutts, environment, languages, optometry and psychology skins import it.
- `src/crowd.ts`: add the `away` set, the new actions and the longer patron range for AL. Today a patron stops being drawn in the seat only while its guidance entry exists.
- `src/interiors.ts`: raise the touch load distance for AL to 74 m.
- `public/assets/things/room-plates/sites.json` and the campus-room-registry release: add the missing AL records.

These callers read AL and must keep working: `buildings.ts`, `campus.ts`, `crowd.ts`, `grass.ts`, `interiors.ts`, `layout.ts`, `levels.ts`, `measured.ts`, `physics.ts`, `site.ts`, `sound.ts`, `arts-quad.ts`, `arts-steps.ts` and `south-campus-tables.ts`. In `src/things` they are `door-handling/telescope.ts`, `door-handling/world.ts`, `player-controller/support.ts`, `campus-building-registry/fixed.ts` and `level-of-detail/court.ts`. So must these tools:

- `tools/map.mjs`, `tools/survey/academic.mjs` and `tools/survey/sight.mjs`;
- in `tools/things`: `campus-building-registry/inventory.mjs` and `projection.mjs`, `campus-room-registry/owners.mjs`, `door-handling/powered.mjs`, `player-controller/routes.mjs` and the room-plates tools.

Keep the `arts`, `arts-apron`, `arts-furniture`, `arts-north-rails`, `arts-steps`, `coutts`, `science`, `camera-stem`, `campus-lamp`, `eng-seven-lens` and `south-campus-tables` tests passing, with `lectureHall()` in `tests/play.mjs`. Change an expected value only for the lectern's owner and the portal opening. `tests/arts.test.mjs` counts lecterns in several buildings, so moving AL's four to the kit changes that total.

## Coverage

This is one building, block 43250619, on the main campus. The table is the complete placed set.

| Part | Count |
|---|---|
| Levels | 3 |
| Stepped halls and kit seats | 4 and 757 |
| Upper classrooms and drawn seats | 4 and 2 × 106 + 2 × 22 = 256 |
| Lecterns, projectors, screens in halls | 4 each |
| Hall board bays | 4 × 2 = 8 |
| Aisle steps with lights | 2 × 2 × 20 + 2 × 2 × 16 = 144 |
| Entries at grade | 3 |
| Tunnel portal | 1 |
| Lift | 1 lift, 3 stops, 4 landings. No car until building-elevators |
| Directories | 2 |
| Lift plans and stair plans | 4 and 6 |
| Benches | 2 |
| Vending machines | 4 |
| Seated students in the fallback | 127, with 4 lecturers and 1 server beside them |

Room 009 is on the 2018 list without a drawn room of that number. Treat it as a service room behind a closed door until a floor sheet shows more. Nothing is copied to other buildings. The nine approach stones, quad paving, tunnels and ML, TC and HH interiors belong to their own items.

## Art direction

Keep the outside as drawn: pale precast #E4D8C1, bronze bands #42362E and zinc #756E66, with two rooftop plant boxes. Panels show separate joints, returns and a drip edge. The entry glass is clear with a slight dark tint and a real thickness of 6 mm at every exposed edge.

Inside, the concourse is dark bronze steel, warm wood heads, orange wall colour #A57547 and brown carpet. The lamps are the brightest thing in view and must read through the entry glass by day. Halls are darker, with pale stage light, dark red seats and small lit steps. The basement corridor is the plainest place in the building: painted block, strip lights and scuffs at trolley height. Wear sits at door pulls, seat edges, aisle nosings and the counter front.

Use the art reference set's "bay" for the entry, panels and portal and its "bench" for seats and concourse furniture. Compare each new or changed part beside its reference under the same light.

### Budgets

| Part, full detail | Triangles | Colour draws |
|---|---|---|
| Portal: 2 leaves, frame, closers | 3,000 | 3 |
| Entry and skin parts split for damage, added to today's | 12,000 | 6 |
| Two benches at the kit's 8,000 and 8 | 16,000 | 16 |
| Added by this item | 31,000 | 25 |

The portal and skin limits are chosen as enough for bevels, hardware and separate panes at close range. The reduced versions of the portal are 1,200 and 400 triangles.

The worst seat view is from the stage of 116, with 357 seats. At the kit's 1,200 triangles that is 357 × 1,200 = 428,400. With all four halls loaded it is 757 × 1,200 = 908,400, inside the kit's allowance for 1,024 chairs. The kit's batched limit is 96 colour draws and 96 shadow draws. A shadow pass draws the same triangles again, so this item adds at most 2 × 31,000 = 62,000 triangles.

This item adds no texture of its own. It shares the lecture kit's 6.991040 MB and the corridor kit's 1.398128 MB, in BC7 or ASTC, for 8.389168 MB together. Those are shared by every building that uses the kits.

The whole frame must stay at or below 1,500 draws, 5,000,000 triangles and 20 ms at the 95th percentile on the laptop. On the phone the limits are 1,200 draws, 4,000,000 triangles and 35 ms. They match the limits chosen in the [RCH spec](rch-coutts-lecture-hall.md), so the two landmarks are judged alike. All of these are chosen ceilings, and nothing in AL was measured for this spec. Milestone 1 must first record the present draws, triangles and frame times at every pose on both devices. The one recorded figure is 483 draws in today's Arts Quad view from (57.8, 58.1).

Class-change planning may use 0.5 ms on the main thread in any frame, chosen as a small part of a 16.7 ms frame. Send no more than four route requests in one frame, so 127 requests take 32 frames. Neither value is measured. Each navigation quote starts its own worker today, so milestone 4 must first time 127 requests on the phone, and lower the rate or share routes by hall and exit if they are too slow. There are at most 8 rooms × 4 exits = 32 such routes.

## Milestones

```json
[
  {"title":"Glass entries, plates and signs","goal":"Register the three entries so the live concourse and its people show through them from the quad, and release AL's reviewed room plates, directories and plans, with the basement arrow sheet stored until its tunnels exist."},
  {"title":"Four halls on the lecture hall kit","goal":"Convert halls 105, 113, 116 and 124 to kit layouts with all 757 seats in place, moving tablets, boards, screens and lecterns, lit steps, one owner per room and a clean fallback."},
  {"title":"Lift, tunnel portal and concourse benches","goal":"Build the hand-pushed basement portal with its link for the south campus tunnels, a clear level route round the lift block to the Arts lift, and two fitted benches in the concourse."},
  {"title":"Class change into the quad","goal":"Move the students already seated in AL out through four exits at class end, let some gather in the quad, and seat the next class by the bell, driven by the timetable or the labelled fallback."},
  {"title":"Damage, detail and full building coverage","goal":"Bind glass, panels, portal, seats and boards to damage and detail, meet the frame and memory limits at the busiest class change, and confirm every room, door, landing and caller in the building."}
]
```

## Acceptance checks

None of these checks was run while writing this spec. The expected numbers come from the code, data and arithmetic above.

### Setup for every check

Open the game on Ralph, the Apple silicon Mac mini, on loopback with `?qa`, at 1,440 × 900 pixels and scale 1. Record through the capture harness, with a case whose `when` is `2026-10-06T13:00:00-04:00`, a Tuesday, `seed` 37 and a Clear sky at 15 °C, dry, with a fixed conditions response. Replacing `Date.now` alone does not move the game clock. Wait for `body.ready` and `walk.things.ready`, then `walk.streaming.drain()`, then freeze. When a check needs an exact second, call `walk.clockQA.pin(instant, sky)`. The pin does not run on by itself, so step both the pinned instant and `walk.update` together.

For an indoor pose load AL with `walk.rooms.load(layout, level)`, enter it with `walk.rooms.enter`, wait for `room.ready` and place the player. The harness camera has a fixed 56 degree field, and the indoor player view is wider. Set any other field after `walk.update(0, true)` and before `walk.render()`. The chase camera is 2.70 m behind at a pitch of 0.12 unless stated. Yaw is in radians and the view direction is (−sin yaw, −cos yaw) in east and south.

| Pose | Level | World east, south | Yaw | What it shows |
|---|---|---|---|---|
| A | Outside | 3.603, 107.718 | −2.682 | The north entry and concourse, pitch 0.04 |
| B | Outside | 10.853, 85.664 | 2.937 | The north entry from the quad |
| C | 0 | 27.582, 109.346 | 2.030 | Hall 116 from the stage, facing the seats |
| D | 1 | 9.501, 128.927 | −1.111 | The concourse and counter |
| E | 0 | 11.709, 130.233 | 2.030 | Local (2.325, 5.000), facing the lift doors 3.2 m ahead |
| F | 0 | 2.640, 132.199 | 2.030 | Local (0.065, 14.000), corridor 007 facing the portal |

Pose A comes from an earlier recorded capture of the sliding doors. Traced in the collision data, every pose is on open floor with these clearances to the nearest barrier: A 4.50 m, B 4.57 m, C 1.08 m, D 1.91 m, E 1.58 m and F 0.88 m. The views themselves were not seen. If the chase camera is blocked, move the pose along its view direction in steps of 0.25 m and record the new value.

The wide view uses a separate recording camera with a 70 degree vertical field:

- Outside it stands at (−0.3, 9, 103) east, up, south and looks at (5.488, 6, 111.527).
- In the concourse it stands at (8.479, 119.196), 3.0 m above the floor, and looks at (16.462, 135.329) at 1.5 m.
- In 116 it stands 3.0 m above pose C and looks at (14.126, 118.208) at level 1 height.
- In the corridor it stands at (−3.454, 135.215), 2.2 m above the floor, and looks along the corridor at the side of the lift block, then turns to the portal behind it. The lift doors face away from this camera, so pose E shows them.

`walk.artsHallQA` does not exist today. Milestone 1 supplies it with `reset(seed)`, `at(date, minute, second)`, `advance(seconds)`, `hold(level)`, `fail(level)`, `counts()` and `record(camera)`. `at` and `advance` drive `walk.clockQA.pin` and `walk.update` together. `hold` and `fail` act on one AL room layer, because the plate models share one file and the present room-plates test hold works only on DC level 1.

Milestone 2 adds `seat(room, index)`, which puts a test patron in a seat. Milestone 3 adds `tunnelStub()`, a plain closed corridor 6 m long outside the portal, with its own annexe, support and navigation edge. Milestone 4 adds `fixture(name)`, which replaces the seated students, and `bookings(records)`, which gives the feature a separate service made with `createTimetable`. The live timetable test probe runs on its own clock and never reaches the game. The fixture `forty` seats 20 in 116, 12 in 113, 4 in 105 and 4 in 124. The probe exists only with `?qa`.

**Detail comparison.** AL has only its source model today, so until milestone 5 supplies reduced models this compares the source with itself and proves only that openings and streaming change nothing. Capture one frozen view twice, with every part at full detail and with the normal selection. Require identical coverage and at most 1 of 255 difference in any channel at each of 1,440 × 900 = 1,296,000 pixels. Also compare two distant recorder views of the building centre with a 55 degree field: from the quad at (57.8, 58.1), 7 m up, about 80 m away, and from (142.8, −77.4), 120 m up, about 240 m away on the ground.

### Checks

1. **Milestone 1, normal and wide view.** From pose A and the outside wide camera, require the live concourse behind the glass with its lamps, counter and rear hall doors, and no blank or painted panel. Then start 80 m from the north doors and walk through pose B to pose A. Level 1 must be ready before the player is within 60 m, on the laptop and on the phone. It is therefore drawn at pose B, which is √(5.365² + 25.863²) = 26.4 m from the doors. The counter server, 39.4 m from pose B, must also be drawn, which today's 23 m patron range prevents. Run the detail comparison.
2. **Milestone 1, plates.** From pose D and then at each door of the eight rooms, require a 240 × 122 mm plate with its centre 1.530 m above that door's floor within 0.010 m. Count 8 different room numbers, 2 directories, 4 lift plans and 6 stair plans. Require the arrow sheet as one stored record that is not hung, because no tunnel link exists. Require the eight old plates hidden, and require the EXIT and Arts Student Union signs.
3. **Milestone 1, edge case.** Call `hold(1)`, leave the building past 87 m so that it unloads, enter again, then release the old load. Require one set of plates. Repeat with `fail(2)`, and wait for the service's one retry after 2 s. Require the old plates on level 2 only, new plates on levels 0 and 1, and one failure message. Run `node --test tests/arts.test.mjs` and require 3 doors, storeys 0, 1 and 2 and 20 walkable flights.
4. **Milestone 2, normal and wide view.** From pose C and its wide camera, switch 116 to the kit. Require one `hallSwitched`, 357 seats, 1 lectern, 1 projector, 1 screen and 2 board bays. Require 40 lit steps, no old chair, and rows meeting the level 1 floor without a gap. Every seat is within 0.010 m and 0.5 degrees of its old place. Run the detail comparison.
5. **Milestone 2, all four halls.** Switch the other three. Require 89 + 222 + 357 + 89 = 757 seats and 144 lit steps. Trace the sight audit's nine rays from each seat and require zero blocked on 757 × 9 = 6,813 rays. At the 116 lectern lower the screen at 0 s. At 0.756 s it is half down, because 0.756 / 1.512 = 0.5, and at 1.512 s it shows a 6.507 m wide image.
6. **Milestone 2, edge case.** Clear the patrons of 113, call `seat('113', 0)` and request the switch. Require `hallKept` and the old room complete. Free the seat and require the switch at the next update. All three levels always load together, so require 222 seats in 113, not 444. Save a broken seat before the switch and require the same seat broken after it. Fail one kit file for 124 and require its old 89 seats and one message.
7. **Milestone 3, normal and wide view.** From pose F and the corridor camera, require the closed steel pair at the end and no opening beyond it. From pose E, require the lift doors straight ahead. Attach `tunnelStub`, push through from the stub side and walk round the lift block to the landing at local (2.325, 7.279). Require one `tunnelChanged`, 16.2 m of level floor within 0.5 m, and no contact by a probe 1.500 m wide. Choose level 1 and then level 2 on the present floor panel, and require floor changes of 3.343 m and 3.278 m within 0.010 m. Run the detail comparison at pose F.
8. **Milestone 3, benches.** Stand 2 m in front of each bench, at local (−11.59, −1.25) and (8.71, −1.66) on level 1. Require the bench centres at (−13.590, −1.250) and (10.710, −1.660) within 0.020 m, each back against its wall, and a 1.500 m wide probe reaching both from the concourse. Sit in all 2 × 3 = 6 places. If `fit` refuses a bench, require its reason in the report and an unchanged wall.
9. **Milestone 3, edge case.** Without the stub, push the leaves. Require the rattle, no movement and no route through the portal. Attach the stub, stand in the doorway and release the stub. The leaves stay unlocked until the player leaves, then lock once. No wheelchair body exists for the player today, so repeat with the 1.500 m wide probe standing in the doorway.
10. **Milestone 4, normal and wide view.** Attach the stub and load fixture `forty`. Set 14:19:50 and stand at pose B, with a second recording from the outside wide camera and a third in 116. At 14:20:00 require `classLeaving` once for each occupied hall. In 116 the first people stand at 14:20:08 and the last at 8 + 9 × 1.2 = 18.8 s, since 20 people use two aisles. In 113 the last stands at 8 + 5 × 1.2 = 14 s. Exits receive 40 × 0.45 = 18 north, 10 south, 6 west and 6 tunnel. Of the north group 18 / 3 = 6 stop in the quad, for 60 to 180 s each. At 14:30:00 require 40 seated, zero left outside from the old class and never more than 40 people owned. Run the detail comparison at 14:21:00.
11. **Milestone 4, bad weather and no tunnel.** Repeat with rain. Require 40 × 0.30 = 12 north, 7 south, 5 west and 16 tunnel. The exact shares of 7.2 and 4.8 round to 7 and 5 by largest remainder. Repeat dry without the stub and require 18 north, 10 south, 12 west and none at the portal. With the real 127 students, dry and with the stub, require 57, 32, 19 and 19, and at most 43 selected by `Crowd` on the desktop or 26 on touch. Any extra bodies must come only from level-of-detail's `residents.ts`.
12. **Milestone 4, edge cases.** Load AL for the first time at 14:22:00 and require everyone already in their computed place, with no one appearing in view. Follow one student to a released trip and require that the student does not reappear in the old seat. Jump from 13:30 to 15:00 and require seated halls and no replay. Sit in an assigned seat at 14:25 and require 40 residents seated elsewhere at 14:30. Remove the fixture, set the date to a day without classes and require 16 of the 127 students and no class change. Return to 6 October and use `bookings` to give 116 one booking ending at 14:20 with 30 people. Require source `timetable` for 116, `fallback` for the others, and no person moved by both.
13. **Milestone 5, damage.** At pose A strike one fixed entry pane with 20 DP. Require 100 − 20 / 0.2 = 0 points, one open pane, a thrown ball passing through it, and no other pane changed. Strike a precast panel with 20 DP and require 100 − 20 / 4 = 95 points and no hole. Give a portal leaf, registered with profile `metal`, 200 DP and require 100 − 200 / 2 = 0 points and state `broken`. Profile `steel` would lose only a quarter. Break a tablet with 100 DP and require a usable seat, which means the tablet needs a key of its own, because 100 DP on the present seat key makes the seat unusable. Save, reload and require the same parts broken, then repair each and require it solid. Run the detail comparison with the pane broken.
14. **Milestone 5, performance.** Record poses B, C and D and the outside wide view before this work and after it in the same session, at 14:20:30 with fixture `forty`. Require this item's own additions at or below 31,000 triangles and 25 colour draws. Require 116 at or below 428,400 seat triangles, and the halls within 96 colour and 96 shadow draws. The two kits use at most 8.389168 MB of compressed textures. The frame stays within 1,500 draws, 5,000,000 triangles and 20 ms at the 95th percentile on the laptop, and 1,200, 4,000,000 and 35 ms on the phone. Class-change planning uses at most 0.5 ms in any frame.
15. **Milestone 5, coverage and edge case.** Count every row of the Coverage table from the live building in poses A to F and one wide view per level. Visit all 8 rooms, 4 exits and 4 lift landings. Load and leave the building 20 times and require no growth in meshes, shapes, listeners, guidance entries or textures after the second visit. Force level-of-detail to its lowest choice at 240 m and require the detail comparison to hold. Run the eleven tests named under Interfaces and `lectureHall()` and require all to pass.

## Out of scope

- The tunnels beyond the portal, their signs and stairs, which belong to south-campus-tunnels.
- Choosing indoor routes across campus, which belongs to campus-indoor-route-network.
- Paving, tables, benches and the boar in the quad, which belong to arts-quad.
- Course names, enrolment and room bookings, which belong to uw-course-timetable.
- Raising the number of people on campus or on screen, which belongs to ambient-population-density and crowd-rendering.
- Lift car motion and doors, which belong to building-elevators.
- Furniture in 208, 209, 210 and 211, which belongs to classroom-kit.
- Poster content, which belongs to campus-bulletin-boards-posters.
- The proposed C-5 building. Replace AL only when the real one has gone.
- Washroom interiors and service rooms not shown on the floor sheets.
