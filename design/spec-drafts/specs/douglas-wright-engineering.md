# Douglas Wright Engineering

## Summary

Douglas Wright Engineering (DWE) is the oldest building on the University of Waterloo campus, and when this item is finished the player can walk all three of its public floors as real, furnished, breakable rooms. Lecture hall 1501 has 121 fixed swivel seats and is also the only indoor way from the J.R. Coutts passage (RCH) into the building. Classrooms 1502 and 2527 and seven more teaching rooms keep their surveyed layouts and use the shared classroom parts. The junctions to Carl Pollock Hall (CPH) and the third-floor link to Engineering 2 (E2) join floors that do not line up, so a player who climbs the wrong stair ends up in another building. Small number plates on walls are the only guidance. No hanging direction boards, room captions, markers or prompts inside DWE tell the player where they are.

## References

Web pages were read on 24 December 2026 unless noted. No video was viewed for this spec and no timing here comes from footage.

- [DWE accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/douglas-wright-engineering-dwe), undated. It lists an automated door facing Ring Road, an automated door opposite the Grad House that enters on the second floor, and three automated doors on the lower level facing the courtyard and CPH. It says the RCH connection runs through room 1501 on the first floor and is accessible when the room is unoccupied, and that the E2 link is on the third floor. It lists the west lift on floors 1, 2 and 3 and the east lift on floors 1 and 3 but not 2. Take the doors, the links and the lift stops.
- [A guide to the UW engineering tunnels](https://iwarrior.uwaterloo.ca/2024/02/02/51154/a-guide-to-the-uw-engineering-tunnels/), The Iron Warrior, 2 February 2024. It says "DWE, RCH, and E2 are all connected, with the second floor of RCH connecting to the first floor of both buildings" and that DWE "connects to CPH in a few different confusing ways". It warns that even with some knowledge of the tunnels "it can be easy to get lost or end up walking in circles". It also describes climbing a DWE staircase and finding signs for CPH. Take the feeling and the CPH stair.
- [CPH accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/carl-pollock-hall-cph), undated. It places the links to E2 on floors 1 to 3 on the west side of CPH. Take the reason a lost player can still reach E2 through CPH.
- [RCH accessibility page](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/jr-coutts-engineering-lecture-hall-rch), undated. It confirms the connection to DWE through 1501.
- [UWaterloo history blog on the building](https://uwaterloohistory.wordpress.com/douglas-wright-engineering-building/), undated. It says the building opened in December 1958, was designed by Shore and Moffat and was first the Chemistry and Chemical Engineering Building, then Engineering 1. Take the 1958 date for materials.
- [Facilities floor plans index](https://uwaterloo.ca/facilities/floor-plans). It lists DWE sheets for floors 1, 2 and 3 and a restricted basement sheet. The PDF files now ask for a university login, so builders use the survey already committed in the game data. Never try to get past the login.
- [Classroom tour pages](https://itms-pdupdate.uwaterloo.ca/information/roomView.php), undated, recorded in [REFERENCES.md](../../REFERENCES.md). They are the source of the surveyed desk rows in [desk-rows.mjs](../../tools/survey/desk-rows.mjs). The page did not open from the computer that wrote this spec, so take the committed measurements.
- The game's own survey: [eng-south-plan.ts](../../src/eng-south-plan.ts), [eng-south-interior.ts](../../src/eng-south-interior.ts), [eng-wright-teach.ts](../../src/eng-wright-teach.ts), [eng-east-joins.ts](../../src/eng-east-joins.ts) and [inventory.json](../../tools/survey/inventory.json), read on 24 December 2026. Take every dimension from here.

## Player experience

The player comes down the sloping passage from RCH, passes a wall payphone and goes through a pair of doors expecting a corridor. They are standing at the front of a lecture hall, beside the chalkboards, with 121 seats facing them. The way on is up the carpeted centre aisle and out of the doors at the back. If people are sitting there, they walk past all of them. Nothing stops them and no message comments on it.

The back doors open onto a long straight hall. The walls are cream, the trim is brown and the doors are oak. Small plates sit beside the doors. The hall heads east for 61 m, then turns left without warning, runs around a courtyard and ends in a small lobby with a stair. The plate on that stair's landing says CPH. The player has not gone outside or crossed anything that looked like a bridge.

If they climb that stair to look for the third floor of DWE, floor 2 lets them back into DWE. The next landing lets them out into CPH and gives no way into DWE at all. If they take the east lift to floor 3, they come out in a short piece of hall with no way west. The E2 link is on floor 3 at the top of a different stair, halfway along the building. All of this can be worked out from the plates, the stair plans and the view through the windows, which is what a student does.

A good version feels ordinary. Each junction looks like a normal door or landing, the plates are correct and small, and the player realises late that they are in the wrong building. A bad version explains itself with big overhead boards, a caption that reads "DWE 1501", or a glowing route. Another bad version cheats, with a plate that is wrong, a door that moves or a corridor that changes. The confusion must come only from the true shape of the building.

Today 78 students sit in the ten teaching rooms at every hour, 11 of them in 1501, and no class starts or ends. This item keeps those people. Full classes, a crowded hall between classes and empty seats at night need released class times and a larger crowd limit. They arrive with uw-course-timetable and the crowd items, and this item must leave the seats, aisles and doors ready for them.

## Behaviour and numbers

### Coordinates and levels

Room coordinates (x, z) are the frame of `Room.world` for DWE and CPH, in metres. World positions are metres east and south. With yaw 0.463022251, east is −18.53 + 0.8947x + 0.4467z and south is −259.83 − 0.4467x + 0.8947z, rounded. Code must call `Room.world` and never this rounded form.

| Floor | Foot height in the game | Clear height | Notes |
|---|---:|---:|---|
| DWE 1 | 1.716 m | 3.453 m | The front of 1501 is 0.524 m lower, at 1.192 m |
| DWE 2 | 5.500 m | 3.447 m | The Grad House door is on this floor |
| DWE 3 | 9.278 m | 3.543 m | Two separate parts |
| CPH 3 at the shared stair | 9.705 m | set by CPH | 9.705 − 9.278 = 0.427 m above DWE 3 |

These heights were printed by building the current rooms offline with the project's own `tests/world.mjs` and `tests/routes.mjs`. They are not measurements from the running game.

### The true shape of the building

Keep the committed walls, outlines, stairs, lifts, doors and joints. A flood fill on a 0.20 m grid with a 0.30 m body radius, run against the current collision, gave the facts below. They are the design of the maze, and no builder may smooth them away.

1. **RCH passage.** The only way from the RCH passage to the DWE hall on floor 1 is through 1501. With the middle of 1501 blocked, the fill stayed inside x −2.6 to 5.0. The passage slopes 0.236 m over 24.798 m.
2. **CPH lobby.** Floors 1 and 2 of DWE each open at (150.554, 301.803) onto the landing of shared stair 3876. That landing is numbered CPH and has no other open door on floors 1 and 2. The fill covered 314 cells on floor 1 and 334 on floor 2, about 13 square metres each.
3. **Shared stair.** The same stair continues to CPH 3 and CPH 4. There is no door from it to DWE 3.
4. **E2 link.** It leaves DWE 3 at (71.645, 305.12), is 3.234 m wide and falls 0.427 m. The nearest stair is 1529 at (74.301, 312.148).
5. **Floor 3 east.** Stair 1807 and the east lift reach a separate part of DWE 3 between x 100.1 and 107.5. It covered 1,731 cells, or 69 square metres, and has no walking route to the west part.
6. **East lift.** It stops at floors 1 and 3 and passes floor 2 with a blank wall. The west lift stops at 1, 2 and 3.
7. **Grad House door.** The door at (−2.829, 314.823) enters floor 2 from ground at 5.43 m, so somebody who walks in from the west is already one floor up.

Doors shown closed in the survey stay closed and carry their plate. They are inferred to be private or service rooms. Never open one to make a route easier.

| Route | Points in room coordinates | Length | At 1.93 m/s |
|---|---|---:|---:|
| R1: RCH passage to west lift | (−1.156, 288.281), (−1.209, 306.599), (4.668, 306.642), (4.665, 310.302), (17.594, 310.283), (17.575, 315.754), (41.605, 315.754) | 70.3 m | 36.4 s |
| R2: west lift to CPH landing, floor 1 | (41.605, 315.754), (90, 315.7), (102.6, 315.7), (104.2, 314.1), (104.2, 308.9), (106.4, 306.7), (144.8, 306.7), (146.8, 304.7), (146.8, 303.5), (148.4, 301.85), CPH (151.8, 301.8) | 119.7 m | 62.0 s |
| R3: up shared stair to CPH 3 | CPH 1 (151.8, 301.8), then for each flight pair (152.494, 301.637), (156.184, 301.637), (156.184, 303.165), (152.494, 303.165) | 20.1 m | 10.4 s |
| R4: west lift to E2 | (41.605, 315.754), (74.6, 315.7), (74.79, 313.6), stair 1529 to floor 3, (71.7, 315.7), (71.645, 306.7), E2 (71.645, 303) | 73.9 m | 38.3 s |

Lengths are horizontal. The walking speed 1.93 m/s and running speed 5.8 m/s are in [physics.ts](../../src/physics.ts). All four routes passed the project's offline route walker. R1 to R3 passed in both directions, and R4 was walked outward only.

### Keep the player unguided

- Delete the `way(...)` boards that `southSigns` in [eng-south-signs.ts](../../src/eng-south-signs.ts) draws for DWE: "RCH", "CPH", "1501 / ELEVATOR" and "ENGINEERING 2", with their rods and backs. There are 1 + 2 + 2 + 1 = 6 instances across the three floors. Keep the telephone.
- Leave the `way` boards drawn for CPH, including both "BRIDGE CLOSED" boards. The item carl-pollock-hall owns them.
- `perimeter` in [measured.ts](../../src/measured.ts) is a second source of overhead boards. It hangs a green 1.053 by 0.282 m box at 2.988 m over every outside door ("EXIT") and every joint (the other building's code). Omit the box and its label over the four DWE joints, and on the CPH side of the two DWE joints. Keep the floor mat and wall bands. Keep "EXIT" at the outside doors, because it names no place. Add this as an optional argument to `perimeter`, so its other callers do not change.
- `wrightBridge` in `eng-two-link.ts` hangs a "DOUGLAS WRIGHT" board on the E2 side of the link at (71.598, 298.208). E2 owns it, and it stays.
- Remove the label in `teachingDoor` for DWE only. It is 1.012 by 0.257 m and hangs over each teaching door. `eng-pollock-lab.ts` calls the same function for CPH, so make the label optional and leave the CPH call unchanged. Keep the light and blue jambs.
- `Interiors.title` returns captions such as "DWE 1501", and also passes a building name and floor to a callback that `placeName` in [main.ts](../../src/main.ts) turns into the localized caption. Handle both together: in `placeName`, before it calls `rooms.title`, test the active room. For any DWE floor, or CPH within x 149.88 to 157 and z 300 to 305, call `describe` with a new fixed message `map.location.engineering`, "Engineering", and return its English text. Pet, emergency and transit status text still comes first, as now. This is chosen because a student always knows which faculty they are in, and the word gives no room, floor or building. In the rest of CPH, E2 and RCH the existing caption returns.
- Keep zone names in data, because seats, screens and tests use them.
- Put no route, arrow, marker, tutorial, objective or voice hint in the world because the player seems lost. Never count time spent lost, reward it or show it.
- The paused city map still shows the player's position and no floor. It belongs to the map items.

### Plates

[Room plates](room-plates.md) owns lettering, size, height, stair plans and paper direction sheets. This item supplies the list of required openings below. The word "frame" means one door frame, counting a pair of leaves once.

No plate can hang in DWE today, for two reasons that milestone 2 must see resolved:

- The campus room registry has no release. Its `release.json` holds `"revision": null` with the reason "Room survey incomplete", so no number can be read, even with `?qa`. The registry item owns the release. Never copy numbers from another source to get round it.
- `attachFloor(room, inventory, signal)` accepts only the Davis Centre list and throws "Unreviewed opening inventory" for any other. Other buildings use `public/assets/things/room-plates/sites.json`, which is fetched only on localhost with `?qa`. That draft file has 30 faces for DWE (16, 7 and 7 by floor) and 25 for CPH, but only four of the DWE faces are teaching room numbers: 1502, the rear pair of 1501, one door of 2527 and one of 3516. The rest are exits, links, lifts, stairs and directories.

Milestone 2 therefore extends room-plates to accept a reviewed DWE list and the four CPH stair faces outside `?qa`, and regenerates `sites.json`. The regeneration must come in the same change as the `teachingDoor` removal: those four faces carry `replace` stamps for the old labels, and a missing label makes the whole floor report `platesFailed` with "Missing legacy range". Until the registry release exists, milestone 2 does not ship, and the old boards and labels stay.

| Kind | Where | Count |
|---|---|---:|
| Teaching doors | 1501 has two (west pair near (1.28, 306.68), rear pair near (17.65, 314.38)). 1502, 1515, 3517, 3519 and 3522A have one each. 2527, 3516, 3518 and 3522 have two each | 2 + 5 + 8 = 15 |
| Study rooms | 3520B, 3520C, 3520D | 3 |
| Stair landings | 1554, 1529, 1525 and 1807 on three floors each | 12 |
| Shared stair | 3876 on CPH 1, 2, 3 and 4, printed as CPH | 4 |
| Lift landings | West on 1, 2, 3. East on 1, 3 | 5 |

That is 15 + 3 + 12 + 4 + 5 = 39 required plates. Plates for the closed doors come on top, from the campus room registry. The survey holds 204, 198 and 110 door leaf records on floors 1, 2 and 3, which are leaves and not plates.

Every plate tells the truth. The shared stair is printed as CPH because the survey numbers its core with CPH. The real plate text was not seen, so the inventory marks it "inferred". A paper direction sheet belongs only at the last choice before each true link: 1501 for RCH, the floor 3 hall for E2 and the lobby for CPH. Room plates has no input for these links today. Its `checkLink` accepts only `plan.paths`, and no path touches DWE or CPH, because both join their neighbours through `joints`. Milestone 2 extends `checkLink` to accept a joint that matches on owner, level, peer and `to`. There is no joint between DWE 3 and CPH 3, so no sheet can claim one.

### Lecture hall 1501

The hall spans x 1.972 to 18.953 and z 305.795 to 313.855.

- Seats are fixed swivel seats at 0.61 m spacing in 12 rows 1.115 m apart, starting at x 5.361. The north side has 12 rows of 6, which is 72. The south side has 9 rows of 5 and 1 row of 4, which is 49. The total is 72 + 49 = 121.
- The front floor is at −0.524 m. The centre aisle, z 309.674 to 310.621, is 0.947 m wide and rises to 0 with no steps. Rows 7 to 12 sit on flat plinths that meet the aisle slope.
- The front wall has two pairs of stacked chalkboards, each board 2.381 m wide, and a pull-down screen between them. The AV desk is at (4.243, 312.941).
- The west pair of doors is on the passage side at floor height 0, and a ramp beside the boards drops to the front floor. The rear pair opens to the main hall.
- "Start presentation" and "Next slide" at the desk keep working.

Neither pair of doors in 1501 locks during opening hours. The accessibility page says the route is usable when the room is unoccupied. Read this as courtesy and not a lock, because no source describes a lock.

- The player can always walk through. A class does not pause and no penalty is applied. Seated people notice the player only through the ordinary perception rules.
- For residents who are not in the class, `linkOpen` reports the 1501 link as `courtesy-closed` from 2 minutes before a booking starts until 10 minutes after it ends, which is when the timetable's `clear` change is due. Two minutes is chosen so that nobody sets off up the aisle as the lecturer begins. The walk from the west door to the hall is 5.88 + 3.66 + 12.93 + 5.47 = 27.9 m, which takes 27.9 / 1.93 = 14.5 s. A resident already inside when it closes keeps going.
- Members of the class use either door at any time.
- Two parts of this are not live yet. The timetable has no released data (`release.ts` has `ready:false`), so the live answer is always unknown and the link is always `open`. Residents also cannot walk this route at all today: navigation makes edges for doors, lifts, stairs and `plan.paths`, and none for joints. Milestone 3 delivers the rule as a pure function tested with supplied bookings. campus-indoor-route-network applies it to walking residents.

### Classrooms 1502 and 2527

| | 1502 | 2527 |
|---|---|---|
| Box (x, z) | −2.427 to 4.055, 317.049 to 325.526 | 70.967 to 80.264, 317.824 to 332.104 |
| Seats | 5 rows of 8 = 40, one bank | 8 rows of 6 + 6 = 96, centre aisle |
| Row depth from the board (m) | 1.939, 3.275, 4.623, 5.937, 7.224 | 3.108, 4.481, 5.916, 7.298, 8.591, 9.936, 11.393, 12.804 |
| Chairs | Blue, ribbed | Navy, two-tone |
| Floor | Pale tile #E2D9C0 | Brown carpet #9B6751 with patches #B08B67 and #83523D |
| Ceiling | Tiles at 2.941 m | Open ribs above 3.083 m, two red pipes #A23C33 |
| Walls | Side chalkboard 6.775 m wide, blue panel #26629D | Five patterned acoustic panels, white side board, two pairs of blue doors |
| Doors | One, near (3.51, 316.92) | Two pairs, near z 323.12 and 326.78 on x 80.35 |

Keep the other seven rooms at their surveyed seat counts and the row depths in `depths`: 1515 has 48, 3516 has 72, 3517 has 48, 3518 has 60, 3519 has 38, 3522 has 102 and 3522A has 48. Rooms 3522 and 3522A are different rooms. With 1501, 1502 and 2527 the total is 121 + 40 + 48 + 96 + 72 + 48 + 60 + 38 + 102 + 48 = 673 seats.

### Halls and small details

- Walls are #DED7C7, trim #655D53, wood #91745E and floor #BAB5A7. These are the game's current colours.
- Use the academic corridor kit's `door-left` and `door-right` for hall doors, with the 1960 palette's dark oak #705038 for closed doors. The building is from 1958, so pass the kit's explicit early-date override.
- Mount one corkboard outside each teaching room that has at least 1.8 m of free wall within 3 m of the latch side of its door. That allows at most ten. Placement is chosen, because posters belong where classes wait and no photo shows the real boards. If a wall is too short, leave the board out.
- Add no lockers, trophy cases or display cases. No source shows any here.
- Leave a clear walking width of at least 1.5 m, the kit's own rule. Where the surveyed hall is already narrower, add nothing.

### Getting lost, for residents

Export `wrongTurn(residentId, date, from, to, familiar)`. It returns `null` or one of the detours below. It is a pure function, so the same inputs always give the same answer. No resident walks these detours when this item ships, because navigation has no edge across a joint and nothing calls the function until campus-indoor-route-network does. The game also keeps no count of a resident's visits to a building, so the caller decides `familiar`.

- Hash `residentId|date|to` to an integer from 0 to 999. The caller should pass `familiar` as false below 5 earlier visits, a chosen number. An unfamiliar resident gets a detour below 125, which is 125 / 1000 = 12.5 percent. A familiar resident gets one below 10, which is 1 percent. Both rates are chosen so that at a busy change of class a few people double back and most do not.
- Return a detour only when it lies on the way to the destination. Otherwise return `null`.
- **Shared stair:** going to DWE 3 from the lobby, climb to CPH 3, pause 3 s at the plate, then return down. The extra walk is 2 × 20.1 = 40.2 m.
- **East lift:** going to E2 or to rooms 3516 to 3522A from the east end, ride to floor 3, pause 3 s, then ride back down.
- **Wrong floor:** coming in by the Grad House door for a first-floor room, walk to the west lift on floor 2, pause 3 s, then go down stair 1554.
- The 3 s pause is chosen as the time to read a plate and turn around.
- The caller must allow at most one detour per trip, and none in the last 2 minutes before that resident's class starts. The function has no clock and cannot check either.

### Damage

**What exists.** The damage model already registers every DWE wall, seat, low fixture and pane when a floor is built, through `bindMaterials` in `src/things/damage-model/world.ts` and `interior`, `seats` and `pane` in its `catalogue.ts`. The keys are `room:147379102/LEVEL/bay/N`, `/seat/N` and `/pane/N`. Every full-height inside wall is `drywall` today, so one 50 DP hit breaks it. Counted offline there are 1,250 + 1,651 + 797 = 3,698 wall parts, the longest 73.358 m. Breaking one lets the player through its whole length while the drawn wall still looks solid. The main hall wall is also several parallel barriers a few centimetres apart, at z 313.89, 314.02, 314.19 and 314.34 for example, so breaking one of them opens nothing.

**What milestone 5 changes.** Registering a second part over the same wall would give one barrier two owners, and reusing a key throws "Duplicate material". Add to `catalogue.ts` a hook through which a building supplies its own wall parts, and skip the general wall parts for that building. For DWE each part takes every parallel barrier within its 2.4 m length and has the kind and profile below.

| Part | Kind and profile | Dose that breaks a fresh part |
|---|---|---:|
| Hall, stair and teaching room walls, one part per 2.4 m | `wall`, `masonry` | 400 DP, at least two hits of 200, the largest dose of one contact |
| Walls between 3520B, 3520C and 3520D | `wall`, `drywall` | 50 DP |
| Doors | `fixture`, `wood` | 100 DP |
| Window panes | `glass`, `glass`, already registered | 20 DP |
| Pipes and light fittings | `fixture`, `metal` | 200 DP |

- Name each part from the building, floor, wall and distance along it, for example `dwe:1/hall-north/12`. Today's numbers depend on build order, so any change to the furniture would move saved damage to another wall. If a saved part no longer matches its new definition, `registerPart` throws inside the room callback, so the new names must never reuse an old key. Damage saved under the old names is left unused.
- Kit furniture also needs fixed names, agreed with each kit, before it replaces the current `/seat/N` parts.
- The damage model changes collision only. This item must also draw the hole: split the wall mesh at the part edges, hide the broken length up to 2.1 m, and leave the lintel and neighbours standing. The 2.1 m height is chosen. The solver faces and sight lines must open over the same area.
- The wall classes are inferred from the 1958 date and the later fit-out of the small rooms. The slabs, columns, stairs and lift shafts do not break in this item. If a hook call fails, log it and keep that floor's walls unbreakable. It must not throw, because a throw while a floor loads can stop the game.
- The number of parts at 2.4 m is not counted. The builder must count them and time a floor load before and after.

A hole changes where the player can walk but never the plates, `linkGraph()` or the resident route data. A player who breaks through can use the hole, and residents do not.

## States and edge cases

- **Opening hours.** The outside doors follow the `academic` week in [building access hours](building-access-hours.md), weekdays 7:00 to 23:00 and weekends 10:00 to 18:00. The indoor joints stay passable at all times. The player can always leave from inside. That item is not built, so doors keep today's behaviour until it is.
- **Room use.** Each teaching room is free, starting, in class, clearing or unknown. `roomAt(roomId, instant)` returns a booking only between its start and end, so read "starting" from `next(roomId, instant)` and "clearing" from `bookings(roomId, from, until)` over the last 10 minutes. The room ID is the campus room registry's ID and not "1501". Unknown, the only live answer today, is treated as free for routes and shows no class. Background patrons in seats never prove a booking.
- **Class starts while the player is in the aisle.** Nothing moves or blocks the player. When residents who walk to their seats arrive with a later item, they steer around the player.
- **Collision between people.** In the 0.947 m aisle two people cannot pass comfortably. No resident walks this aisle today. The rule for campus-indoor-route-network is that the resident waits at the row end or the door for up to 4 s, then turns sideways into a row gap. The player is never pushed or stopped. Four seconds is chosen as the longest wait that still looks polite.
- **Doors.** A door opening against a person stops at contact and reopens, as [door handling](door-handling.md) specifies. Neither body is moved.
- **Crossing a joint.** Position, speed, heading and camera carry over. No fade, prompt or loading screen appears. `Interiors` builds the next building in one step when the player comes within 10.5 m of a joint, so its walls and floor exist before anyone reaches it. No door needs to be held. Kit furniture and plates may still be arriving, and the old furniture stands until they do.
- **Setup fails.** One feature that throws in `setup`, or that lists a missing feature in `requires`, stops every feature and the map. List only built features in `requires`. The three kits are read with an optional lookup. Catch errors from loading files and turn the affected part off.
- **Kit loading fails.** Keep that room's existing furniture and collision, and retry on the next entry to the building. A half-built room is never shown. Other rooms go on.
- **Stop and restart.** Each floor load has a generation number. On `room.cleanup`, abort the signal and release kit handles, plates and damage bindings. The old batch goes with the room. A result with an older number is released and ignored.
- **Reload.** The damage model saves broken parts, and this item saves nothing. The game does not save the player's place or floor, so a reload starts at the normal starting point, and tests must enter the room again. The caption, class state and wrong turns are recomputed.
- **Lights and night.** The DWE room code has no light schedule today. Once room use is known, teaching room lights are on during a booking and for 10 minutes after it, then off. While it is unknown, keep today's lighting. Halls and stairs stay on. The 10 minutes is chosen. Rain and snow stay outside. Wet footprints are owned by the footprint item.
- **Fire or broken stair lights.** Plates stay readable by other light or not at all. They never glow.
- **Two blockages.** If damage or a crowd closes 1501, `linkOpen` returns `blocked`, and the route network should send residents bound for DWE from RCH outdoors through the courtyard doors. The player gets no notice.

## Interfaces

Put the code in `src/things/douglas-wright-engineering/`, Blender sources in `tools/things/douglas-wright-engineering/` and exports in `public/assets/things/douglas-wright-engineering/`.

### What this item provides

- `floors()` returns the three floor inventories: openings, wall frames, supports, stair and lift landings and directed links, each with `source` set to `surveyed`, `published`, `inferred` or `chosen`.
- `links()` returns the nodes and edges of the routes above with floor, length, height change and width. The item campus-indoor-route-network reads it as evidence and owns the graph. engineering-science-tunnels-bridges reads the link ends at E2, RCH and CPH and owns the physical bridges.
- `linkOpen(linkId, instant, member?)` returns `open`, `courtesy-closed` or `blocked`. The caller passes `member` as true for somebody in that class, because the timetable does not list who attends. An unknown link ID throws. The player's collision never reads it.
- `wrongTurn(...)` as described above, for campus-indoor-route-network. Until that item exists nothing calls it.
- Notices `dweFloorReady`, `dweFloorFailed` and `dweFloorReleased`, each with floor and generation, through this service's own `subscribe(fn)`. Ready is sent from `rooms.rendered`, which runs once for each floor as the building is built, and released from `room.cleanup`. A listener that throws is logged and does not stop the others.
- quest-lost-in-building gets plates through room-plates. DWE has no room 2045 in the inventory, so this item supplies no such room.

### What this item uses

| Dependency | Hook | Until it exists |
|---|---|---|
| [campus-building-registry](campus-building-registry.md) | `byFootprint('campus', 147379102)`, then `levels(id)` and `entrances(id, level)` with the ID it returns. `local('DWE')` answers unavailable | Exists |
| [campus-room-registry](campus-room-registry.md) | Room IDs and printed numbers | Code exists, no release. Milestone 2 waits for it |
| [room-plates](room-plates.md) | `attachFloor(room, inventory, signal)`, and `platesReady`, `platesFailed` and `platesRemoved` through its `subscribe` | Exists for the Davis Centre only. Milestone 2 extends it. After that, a failed plate is absent and the old boards do not return |
| [lecture-hall-kit](lecture-hall-kit.md) | `describeHall`, `openHall`, `hallReady` | Keep `hall()` drawing 1501 |
| [classroom-kit](classroom-kit.md) | `plan`, `mount`, `classroomReady` | Keep `seminar()` drawing the nine rooms |
| [academic-corridor-kit](academic-corridor-kit.md) | `fit`, `mount`, `cost` | Keep the doors drawn by `partitions` and add no corkboards |
| [level-of-detail](level-of-detail.md) | `registerPart`, `registerOpening`, `prepareViews` | Exists, but acts only within 76 m of two test points. `visibleRooms` returns floor numbers with no building, so do not use it to pick DWE rooms |
| [damage-model](damage-model.md) | `registerPart`, `readPart`, `subscribe`, `contact`, and a new wall hook in `catalogue.ts` | Exists. It already owns every DWE wall, seat and pane |
| uw-course-timetable | `roomAt`, `next`, `bookings`, `subscribe` | Code exists, no released data. Unknown means free |

The three kits have no code in `src/things/` today. Milestones that adopt them start when their code is present. For each room, wait for the ready event, then in one frame remove the old furniture batch, its seats and its barriers and show the new ones. A room never has two owners. The kit decides furniture pose and collision. This item decides where everything stands.

### Existing code

- **Keep:** `eng-south-plan.ts`, `eng-south-shell.ts`, `eng-east-joins.ts`, `eng-two-link.ts`, `eng-south-study.ts`, `wrightStairs`, `openWright`, `couttsLink`, both lifts, the slab and aisle code in `section` of `eng-wright-teach.ts`, and the screens and AV actions.
- **Replace after the kits are ready:** `row1501`, `panel`, `avDesk`, `looseBank` and `roll` calls made for DWE, and the chair models `wrightSwivel` and `wrightChair` in `eng-wright-desk.ts`. Keep their code for offline builds and as the failure fallback.
- **Delete:** the DWE boards in `southSigns`, and for DWE only the label in `teachingDoor` and the joint boxes in `perimeter`. No file is deleted.
- **Change in shared code:** `measured.ts` and `teachingDoor` get an optional argument, `main.ts` the caption test, `messages.ts` in `src/things/localized-text-system/` the new message, `room-plates` its inventory, joint links and `sites.json`, and `catalogue.ts` and `world.ts` in `damage-model` the wall hook. Each keeps its present result for every other building.
- **Callers.** `engineeringSouthInterior` is called from `interiors.ts`, and `engineeringSouthSkin` from `buildings.ts`. Keep both signatures. More than 40 source files import one of these modules, among them `eng-east-plan.ts`, `eng-poets-deck.ts`, the `eng-pollock-*.ts` files, `eng-two.ts`, `eng-three-plan.ts`, `furniture.ts`, `layout.ts`, `room.ts` and `site.ts`. So do `tools/eng-survey.mjs`, `tools/survey/engineering.mjs`, `tools/survey/sight.mjs`, `tools/survey/photos/earth.mjs` and `tools/things/ground-surfaces/corrections.mjs`. Search for the module names before changing one. They keep working because no export is renamed.
- **Tests that must still pass unchanged:** the six that check DWE, `tests/eng-south.test.mjs`, `tests/eng-physics.test.mjs`, `tests/hills.test.mjs`, `tests/lecture-rows.test.mjs`, `tests/reconstruction.test.mjs` and `tools/things/campus-room-registry/registry.test.mjs`. Also run `tests/rooms.test.mjs`, `tests/teaching-access.test.mjs`, `tests/eng-two.test.mjs`, `tests/domtar-lobby.test.mjs`, `tests/eng-sciences.test.mjs`, `tests/racks.test.mjs` and `src/things/damage-model/parts.test.mjs`, which build these rooms or test the shared code. They build rooms offline without the kits, so they check the fallback.
- **Saved values:** broken parts are saved under the `room:147379102/…` and `shell:147379102/…` keys.

### Test control

None of this exists today. Expose the functions as `window.walk.wrightQA` on localhost with `?qa`, and call `registerCapture('douglas-wright-engineering', adapter)` with the harness's own adapter shape: `prepare(params, seed)`, `ready(name)`, `target(name)`, `observe(tick)` and `dispose`. The harness registers itself only when `window.__take` is set, so `wrightQA` must work without it.

- **Milestone 1:** `reset(seed)`, `enter(ref, level, x, z, yaw, pitch)`, `walk(route, run, limit)`, `recorder(eye, target, fov)`, `observe()` and `linkGraph()`. `enter` takes world east and south, as in the pose table. It must call `rooms.load(layout, level)` and `rooms.enter` and then place the player at `physics.height`, because `walk.go` alone does not choose an upper floor. It names the building, because the harness's own `level` step refuses a point that two building outlines share. `walk` feeds ordinary forward input and heading to the player controller and resolves on arrival or after the limit.
- **Milestone 2:** `plates()`.
- **Milestone 3:** `book(room, start, end)`, which gives `linkOpen` a supplied booking in place of the live timetable, `instant(value)`, which sets the time `linkOpen` is asked about, `loadFault(part)` and `owners(floor)`.
- **Milestone 5:** `dose(partKey, amount)`, which sends one ordinary damage `contact` with the cause `explicit`.
- **Milestone 6:** `forceDetail('full' | 'auto')`, which sets the level-of-detail service's `full` flag, `fill(room, count)`, which draws that many seated bodies for timing only, and `cost()`.

## Coverage

The item covers one building, layout id 147379102, at (125 to 250 east, −60 to 45 south) on the University of Waterloo main campus. There are no other copies.

| Thing | Count | Source |
|---|---:|---|
| Public floors | 3 | Layout record |
| Outside doors | 6, of which 1 is on floor 2 | `wright` in `eng-south-plan.ts` |
| Indoor joints | 5: CPH on 1 and 2, E2 on 3, RCH 2 to DWE 1, and stair 3876 carrying on to CPH 3 and 4 | The layouts' `joints` list has the first four |
| Stairs | 4 own, 1 shared | `wrightStairs`, core 3876 |
| Lifts | 2 | `section` in `eng-south-interior.ts` |
| Teaching rooms | 10 with 673 seats | `inventory.json` |
| Quiet study rooms | 3 with 6 carrels | `eng-south-study.ts` |

Floor 1 currently draws 121 swivel chairs, 40 blue and 48 dark chairs, floor 2 draws 96 navy chairs and floor 3 draws 368 chairs and 6 carrels. The sum of chairs is 121 + 40 + 48 + 96 + 368 = 673, which matches the inventory. The basement exists in reality, but its sheet is restricted and the game has no such floor.

The four indoor joints and the shared stair are the "confusing junctions" of the request. The E2 link is the floor 3 joint and the RCH connection is the route through 1501.

## Art direction

**Silhouette.** The building is a long, low, flat-roofed 1958 block with buff brick #BFA07E, regular paired windows 3.6576 m apart, a glazed south ribbon and white sash. The current shell matches the survey, so keep its shape, openings and roof heights. Bind its brick, stone, steel, roofing and glass to the material library with no visible repeat inside 8 m.

**Inside.** The look is a well-used mid-century building: cream painted block, brown trim, oak doors and pale floor. Put wear where hands and bags touch, at door edges, stair rails and corridor corners between 0.7 and 1.1 m high. Keep it light. Chalk dust collects only in trays and under boards.

**Models made for this item.** Build these in Blender with one script and check each beside the approved `bench` reference (`bay` for the ceiling rib): felt panel, patterned felt panel, ceiling rib, red pipe section with hanger, and wall payphone. The rooms need 5 patterned panels in 2527, 7 × 4 = 28 plain panels in the other seven open-ceiling rooms, 8 × 16 = 128 ribs and 8 × 2 = 16 pipe runs.

| Group | Most visible at once | Triangles full / middle / far | Worst total at full |
|---|---:|---:|---:|
| 1501 seats | 121 | 1,200 / 480 / 160 | 145,200 |
| 1501 desk runs | 22 | 960 / 480 / 240 | 21,120 |
| 1501 tier strips | 12 | 640 / 320 / 160 | 7,680 |
| 1501 lectern, two board bays, screen, projector | 5 | per lecture-hall-kit | 5,600 + 2,400 + 1,400 + 2,600 = 12,000 |
| 2527 kit: 96 chairs, 48 tables, desk, 2 boards | 147 | 2,400 / 960 / 480 | 352,800 |
| Hall doors and corkboards | 8 full, 24 middle, 60 far | 8,000 / 2,000 / 500 | 64,000 + 48,000 + 30,000 = 142,000 |
| Panels, ribs, pipes in one room | 23 | 1,200 / 400 / 100 | 27,600 |
| Payphone | 1 | 6,000 / 1,500 / 300 | 6,000 |

- Every triangle, draw and texture figure in this section is a chosen limit. None was measured in the current game, and today's cost of these rooms is unknown. The builder must record it on the reference machine before milestone 3 starts.
- 1501 totals 145,200 + 21,120 + 7,680 + 12,000 = 186,000 triangles. The kit's middle and far counts apply where they differ from this table.
- 2527 is the heaviest room at 352,800 + 27,600 = 380,400, below the classroom kit's limit of 600,000. No view shows the inside of both 1501 and 2527 at full detail, because they are on different floors.
- From the courtyard four furnished rooms can be seen through glass: 3516, 3518, 2527 and 1515. They hold 72 + 60 + 96 + 48 = 276 chairs and 138 tables. At middle detail that is 414 × 960 = 397,440 triangles.
- Draw calls: at most 96 colour and 48 shadow calls for the furniture in view, the classroom kit's limit, plus 40 for hall parts and 6 for this item's own models. The colour total is 96 + 40 + 6 = 142.
- Textures: one 1,024 pixel atlas for this item's five models, stored as KTX2 in BC7 or ASTC 4 × 4 at 1.398 MB with mips. Give each model a 256 by 512 pixel tile, so eight tiles fit and five are used. Colour, normal and roughness together need three layers, or 3 × 1.398 = 4.194 MB. Kits and the material library pay for their own.

**Distance.** The level-of-detail service chooses by the size of a part on screen and not by metres. Give each level a limit in projected pixels, chosen so that nothing within 12 m drops below full detail at 1,440 by 900, and a `proof` that passes the comparison in check 21. That service works only within 76 m of two test points, so milestone 6 extends its area to DWE. Never replace a room with a flat picture.

**Seeing in from outside.** Today a DWE floor is drawn from outside only when the player is within 39 m of a door (29 m on mobile), and it starts to load within 42 m (32 m). Its seated people are drawn from outside only within 23 m. A player inside another building sees DWE only near a joint. Milestone 6 registers the DWE windows as openings, as `street.ts` in level-of-detail does for one other building. Each opening's `prepare` loads DWE and adds it to `rooms.detailRooms`, and this item removes the entry again when no opening asks for it. The service asks for an opening from 74 m and requires it within 60 m or when `contributes` says the view shows it. Beyond that the shell's ordinary glass stays. Measure the load time first, because all three floors are built in one step.

## Milestones

```json
[
  {"title":"Measured floors, true links and test control","goal":"The three floor inventories, the link graph and wrightQA exist, and routes R1 to R4 can be walked in the running game with every junction height and dead end as surveyed."},
  {"title":"Truthful plates and no hand-holding","goal":"Once the campus room registry has a release covering DWE, room-plates accepts the DWE list, all 39 required small plates are attached and correct, and in the same change the hanging boards, joint boxes, large door labels and room captions leave DWE."},
  {"title":"Lecture hall 1501 as a room and a route","goal":"Room 1501 uses the lecture hall kit with 121 seats, keeps both pairs of doors and the AV actions, works as the RCH connection, and answers the courtesy rule for supplied bookings."},
  {"title":"Rooms 1502, 2527 and the other seven classrooms","goal":"All nine flat classrooms use the classroom kit at their surveyed rows, finishes and seat counts, with the item's own panels, ribs and pipes."},
  {"title":"Halls, doors and breakable walls","goal":"Hall doors and corkboards come from the corridor kit, every wall and door is a named damage part of the right material whose broken length is drawn as a hole, and the wrongTurn data is available to the route network."},
  {"title":"Whole building through glass and from the air","goal":"All floors, rooms and links are complete, loaded and visible through windows from outside, within budget, and match full detail from the courtyard, the street and the fast-travel flight."}
]
```

## Acceptance checks

**Common setup.** Use Chrome at 1,440 by 900, scale 1, on localhost with `?qa`, empty storage and the default player. Start the page the way `tools/things/capture-harness/run.mjs` does, with `prime` from the harness's `browser.mjs` and the same `/conditions` reply, for a case with `when` 2026-10-06T14:00:00-04:00 (a Tuesday), `seed` 37 and `sky` Clear. Date and clock must be set before the game loads. Replacing `Date.now` later does not change them. The runner itself stops on a second page load, so check 17 uses its own page with the same start, and check 22 uses the performance budget runner's real clock. Do not pass a room-plates fixture, because that adapter accepts only seed 12345.

Wait until `walk.things.ready` is true, then call `wrightQA.reset(37)`. It clears supplied bookings and faults and hides walking residents, but keeps the seated students, whose places are fixed by the room code. Call `enter` and wait for `dweFloorReady` for the named floor. From milestone 2 also wait for the `platesReady` notice. Freeze the game for still captures and unfreeze it for walks. Player pitch is 0.12 and the camera distance is the default. Positions are metres east and south, and yaw is in radians. Every check records a fixed `recorder` camera with a 56 degree vertical field and the player's following camera.

| Pose | Floor | East, south | Yaw | What it faces |
|---|---|---|---:|---|
| A | DWE 1 | 147.558, 10.113 | 1.907 | West along the main hall to the rear doors of 1501 |
| B | DWE 1 | 128.997, 13.232 | 2.034 | Boards of 1501 from the low aisle |
| C | DWE 1 | 109.95, 0.16 | −2.679 | Down the RCH passage |
| D | DWE 1 | 129.703, 29.198 | 1.123 | 1502 from the back corner |
| E | DWE 2 | 197.392, −11.635 | −3.080 | The first doors of 2527 |
| F | DWE 2 | 192.201, −7.032 | −2.679 | Along 2527 from the front |
| G | DWE 1 | 248.936, −52.792 | −0.450 | The lobby and the shared stair |
| H | CPH 3 | 249.61, −56.82 | 0.582 | Out of the shared stair |
| I | DWE 3 | 185.45, −11.82 | 0.470 | The E2 link |
| J | DWE 3 east | 215.334, −25.622 | 0.463 | The cut-off part of floor 3 |
| K | Outside, west | 112.4, 26.7 | −1.106 | The Grad House door |
| L | Outside, courtyard | 196.0, −25.3 | −2.677 | A courtyard door |

| Wide view | Eye (east, up, south) | Target |
|---|---|---|
| W1, 1501 | 137.72, 4.07, 11.90 | 122.51, 2.92, 15.69 |
| W2, 1502 | 121.83, 4.22, 25.53 | 129.34, 2.52, 29.60 |
| W3, 2527 | 200.74, 8.10, 1.11 | 189.74, 6.40, −7.26 |
| W4, lobby | 249.74, 4.12, −50.73 | 250.86, 2.92, −56.99 |
| W5, E2 link | 186.97, 11.68, −10.79 | 182.01, 10.48, −18.60 |
| W6, main hall | 139.95, 4.12, 13.91 | 176.19, 2.92, −4.18 |
| W7, north side | 176, 14, −62 | 178, 6, −6 |
| W8, west side | 92, 16, 42 | 122, 6, 20 |
| W9, flight | 168, 210, 60 | 168, 8, 0 |

Poses A to L and the lines of sight of W1 to W8 were worked out offline from the current geometry. W9 is chosen. Confirm each in the running game before using it.

1. Milestone 1. Normal view: enter pose C, record the following camera and W1, and at 0 s call `walk(R1, false)` with a 50 s limit. Expect arrival at (41.605, 315.754) on DWE 1 after at least 70.3 / 1.93 = 36.4 s. Foot height starts at 1.554 m within 0.02 m, reaches 1.192 m within 0.02 m at the front of 1501 and ends at 1.716 m within 0.02 m. No fade, prompt or loading screen appears. Repeat in reverse.
2. Milestone 1. Wide view: from the west lift on DWE 1 call `walk(R2, false)` then `walk(R3, false)`, with limits of 80 s and 20 s, recording W6 for the first 20 s and W4 after that. Expect arrival on CPH 1 at foot height 1.716 m, then on CPH 3 at 9.705 m, both within 0.02 m. The rise is 9.705 − 1.716 = 7.989 m. Then `linkGraph()` has no edge between DWE 3 and CPH 3.
3. Milestone 1. Edge case: enter pose J and flood fill the floor from the player with a 0.20 m grid and 0.30 m radius, using `observe().reach`. Expect 1,731 cells within 5 percent, which is 1,644 to 1,818, all between x 100 and 107.6, and only stair 1807 and the east lift as ways out. Ride the east lift from 3. Expect the panel to offer floor 1 and no floor 2. Record W6 and the following camera.
4. Milestone 1. Enter the west lift lobby on DWE 1 and call `walk(R4, false)` with a 55 s limit, recording W5. Expect arrival in E2 floor 3 after at least 73.9 / 1.93 = 38.3 s at foot height 9.386 m within 0.02 m. Expect joints in `linkGraph()` to be exactly DWE 1 to CPH 1, DWE 2 to CPH 2, DWE 3 to E2 3 and DWE 1 to RCH 2.
5. Milestone 2. Normal view: capture poses A, E, G and I with the following camera. Expect no hanging board, no green joint box and no label above a door in DWE or the lobby. The "DOUGLAS WRIGHT" board on the E2 side of the link may appear in I. Expect a small plate beside the rear doors of 1501 in A and beside 2527 in E, and a landing plate with CPH in G. Each plate is no larger than room-plates allows. The caption on screen reads "Engineering" in all four.
6. Milestone 2. This check needs the campus room registry release, which does not exist today. First, with the release withheld, expect `plates()` to report every plate unavailable with a reason, no invented number and the old boards still up. Then, with it present, wide view: call `plates()` on every floor and capture W4, W5 and W6. Expect all 39 required plates by kind, 15 + 3 + 12 + 4 + 5, with none missing or doubled. Every printed number equals the campus room registry string for that opening. The four shared stair plates carry provenance "inferred".
7. Milestone 2. Edge case: enter pose G and walk R3 from the CPH 1 landing. At the landing the caption reads "Engineering". Then walk from pose H to (148, 293) on CPH 3. Expect the caption to change to the ordinary CPH caption once past z 300. Stand still at pose J for 120 s. Expect no message, sound cue, marker or arrow at any time. Record W4 for the climb.
8. Milestone 3. Normal view: at pose B capture the following camera, then call `owners(1)`. Expect 1501 to be owned by the lecture hall kit alone, with 72 + 49 = 121 seats, 22 desk runs, four chalkboards, one screen and one desk. Go to the AV desk and press E twice, 2 s apart. Expect "Start presentation" and then "Next slide".
9. Milestone 3. Wide view: keep the 11 seated students that 1501 has today, call `book('1501', 13:30, 14:20)`, record W1 and walk R1 with a 60 s limit. Expect the player to pass with no push, stop or message. Then call `linkOpen` for the 1501 link at 14:00. Expect `courtesy-closed` for somebody outside the class and `open` for a member. Remove the supplied booking and expect `open` for both, because the live timetable answers unknown. No resident is sent, because none can cross a joint today.
10. Milestone 3. Edge case: call `loadFault('hall')` before entering, then enter pose B. Expect the old 121 seats with working collision, one `hallFailed` event and no empty room. Leave to E2, clear the fault and return. Expect the kit version and exactly one owner. Repeat, but 0.1 s after the load starts place the player more than 55 m from every DWE door, which unloads the building, and expect the late result to be released with no doubled seats. Record W1.
11. Milestone 3. Call `book('1501', 14:30:00, 15:20:00)` and read `linkOpen` for an outsider through `instant`. Expect `open` at 14:27:59, when 121 s remain, and `courtesy-closed` at 14:28:00, when 120 s remain. Expect `courtesy-closed` at 15:29:59 and `open` at 15:30:00, 10 minutes after the end. An unknown link ID throws. Capture pose B and W1 once.
12. Milestone 4. Normal view: capture poses D, E and F. Expect blue ribbed chairs, tile and the blue panel in 1502, and navy two-tone chairs, patched brown carpet, red pipes and five patterned panels in 2527. The rooms report 40 and 96 seats. Today 8 and 10 of those hold a seated student, so 32 and 86 offer a place to sit.
13. Milestone 4. Wide view: capture W2 and W3 and read the row positions from `owners`. Expect every row within 0.036 m of the depths in this spec, 61 desk rows across the ten rooms and a total of 673 seats. Compare each of the item's five models beside its approved reference.
14. Milestone 4. Edge case: enter 3522 and then 3522A. Expect 102 and 48 seats, two different room IDs and two different plates. Force a classroom kit failure in 3518 only. Expect its old 60 seats while its neighbours use the kit. Capture the following camera and a recorder at (225.95, 11.78, 21.16) looking at (214.33, 10.08, 14.00).
15. Milestone 5. Normal view: walk R2 with the following camera. Expect kit doors on both sides, a clear width of at least 1.5 m wherever the survey allows it, at most ten corkboards in the building and no lockers. Closed doors do not open when E is pressed.
16. Milestone 5. Wide view: from W6 apply `dose` to one fresh masonry part of the main hall wall, 200 DP at 0 s and 200 DP at 2 s. Expect 100 − 200 / 4 = 50 CP after the first and 0 after the second. The part opens then and not before: a hole about 2.4 m long is drawn, the player can walk through all of its parallel barriers, and the lintel and the parts on either side stay up. The plate count is unchanged unless the plate was mounted on that part.
17. Milestone 5. Edge case: apply 50 DP to the fresh drywall between 3520B and 3520C, the wall at x 76.95 from z 345.05 to 346.81. Expect 100 − 50 / 0.5 = 0 CP, a drawn hole and an opening the player can use. `linkGraph()` is unchanged. Wait for the save, reload with storage kept, and enter 3520C again, because the game does not restore the player's place. Expect the hole to remain, drawn and open. Capture before and after from inside 3520C and from a recorder 2 m from the wall.
18. Milestone 5. Call `wrongTurn` for resident numbers 0 to 9,999, all unfamiliar, on 6 October 2026 from the lobby to DWE 3. Expect 12.5 percent of 10,000 = 1,250 detours, within 100. All are the shared stair detour. Expect 100 within 30 for familiar residents. Repeat and expect identical results. Capture pose G and W4 as context.
19. Milestone 6. Normal view: capture poses K and L, both about 8 m from a door, at 14:00 and again from a fresh start at 20:00. Expect real furniture and lit rooms behind the glass, no flat pictures and no black windows. Walk in at K. Expect to be on DWE 2 at 5.500 m within 0.02 m, with no steps climbed.
20. Milestone 6. Wide view: stand the player on the ground below W7 and then W8, 48.3 m and 33.4 m from the nearest door, and record each for 10 s. Today DWE does not load at W7 at all. Expect furnished rooms behind the glass at both. Seated people are not expected, because they are drawn from outside only within 23 m. Read `cost()` immediately after render. Expect this item and its kits to use at most 142 colour calls and 48 furniture shadow calls. Expect at most 4.194 MB of textures owned by the item.
21. Milestone 6. Edge case: from W7, W8, W9 and poses B and F capture `forceDetail('full')` and `forceDetail('auto')` in the same frozen state. Expect the largest difference in any colour channel of any of the 1,440 × 900 = 1,296,000 pixels to be at most 2 of 255. Any level that fails is not used at that distance.
22. Milestone 6. Performance: call `fill('1501', 43)`. Forty-three is the most residents the crowd draws at once on desktop (26 on mobile), so 121 filled seats cannot be drawn today. Run R1 and then R2, three times each. Read frame times from the performance budget session, which exists only on a page whose runner supplies `window.budgetMeter`, and not from `walk.info().ms`, which is a smoothed average. Record the same run on the build before this item first. The limits below are chosen, so if that earlier build already breaks one, report it and require no increase in its place. Expect the 95th percentile at or below 20 ms, no frame above 50 ms, at most 1,500 calls and at most 5,000,000 triangles in the whole frame. Expect at most 186,000 triangles from the 1501 kit parts. Record W1 and the following camera.
23. Milestone 6. Run the thirteen named test files. Expect every one to pass unchanged. Then visit all three floors, ten rooms, six outside doors and five junctions. Expect 39 required plates, 673 seats and no missing part in `observe()`. Capture each room from its door.

## Out of scope

- The rest of CPH, its boards, labs and lounge belong to carl-pollock-hall. E2 beyond the link belongs to engineering-2. RCH and its lecture rooms belong to rch-coutts-lecture-hall.
- The physical bridges, tunnel decoration and taped windows belong to engineering-science-tunnels-bridges.
- The campus-wide indoor route graph and residents' choice of route belong to campus-indoor-route-network. This item gives it data and the wrong-turn rule.
- Plate artwork, stair plans and paper direction sheets belong to room-plates. Finding a room on the phone belongs to room-and-building-finder. The visitor looking for room 2045 belongs to quest-lost-in-building.
- Lecture hall, classroom and corridor parts belong to their kits. Class times belong to uw-course-timetable. Lift cars and doors belong to building-elevators, and unlocking hours to building-access-hours.
- Breaking floors, columns or stairs belongs to building-destruction-layers.
- The basement is left out because its plan is restricted and nothing public shows it.
- Offices and labs behind closed doors stay closed.
