# East Campus Hall and University of Waterloo Art Gallery

## Summary

East Campus Hall (ECH) is a former factory at 263 Phillip Street that holds three places. Fine Arts has painting, drawing, print, clay, wood and metal studios along two long corridors and upstairs. The University of Waterloo Art Gallery (UWAG) has its own red doors at the south-east, and its exhibitions change through the year on real dates. Central Stores receives the university's mail and freight at the north-west yard. Today the game has a good shell with one generic room inside. This item keeps the shell, builds 59 ground-floor and 8 upper spaces, and fills them with students, exhibitions and staff who keep hours.

## References

All web sources were read on 24 December 2026. Room sizes are measured. Their places in the shell are inferred, because the floor plans need a sign-in.

- [Measured 3D tour of the Fine Arts rooms at 263 Phillip Street](https://unbranded.youriguide.com/263_phillip_st_waterloo_on/), data updated 26 June 2026. Measured plans, 118 stills and panoramas. Take the room sizes, the gallery outline, the finishes and the furniture.
- [Fine Arts visit page](https://uwaterloo.ca/fine-arts/about/visit), undated. The building is entered through the red doors, and UWAG is room 1239 behind its own red doors on the south side.
- [ECH accessibility guide](https://uwaterloo.ca/accessibility/catalogs/building-accessibility/ech-east-campus-hall), undated. Places the automatic door, elevator, washrooms and gallery entrance, and calls the second floor not accessible.
- [Department history](https://uwaterloo.ca/fine-arts/about/department-history), undated. A factory bought in 1984, opened as East Campus Hall in 1987 and expanded in 2009 and 2016.
- [Fine Arts student questions](https://uwaterloo.ca/fine-arts/undergraduate/faq), undated. Doors unlock at 8:30 daily and lock at 22:00 from Monday to Thursday and about 18:00 on Friday. Codes open a side door and the classrooms after hours. The wood shop runs on weekdays from 9:30 to 15:30 with an hour for lunch.
- [Studios and resources](https://uwaterloo.ca/fine-arts/studios-and-resources), [sculpture](https://uwaterloo.ca/fine-arts/studios-and-resources/facilities-and-equipment/sculpture), [painting and drawing](https://uwaterloo.ca/fine-arts/studios-and-resources/fabrication-labs-and-studios/painting-and-drawing) and the [tool crib store](https://uwaterloo.ca/fine-arts/studios-and-resources/tool-crib-store), undated. Take room numbers, equipment counts, the crib across the hall from the wood shop, and card-only sales.
- [Artery gallery layout](https://uwaterloo.ca/fine-arts/sites/default/files/uploads/documents/the-artery-layout.pdf), undated. Student gallery in rooms 1207 and 1217, with walls 96 inches high and a storage closet.
- [UWAG hours](https://uwag.uwaterloo.ca/?p=47), and the [2026](https://uwag.uwaterloo.ca/archives/2026/) and [2025](https://uwag.uwaterloo.ca/archives/2025/) archives. Open Wednesday to Saturday, 12:00 to 17:00. The calendar rule below is derived from their dates.
- [Fine Arts open house](https://uwaterloo.ca/fine-arts/events/fine-arts-open-house-2026), 14 November 2026, 10:00 to 16:00.
- [Longhouse Labs](https://uwaterloo.ca/fine-arts/longhouse-labs), opened 11 April 2024 in ECH, with three Fellows' studios, a gallery and gathering spaces. The [window installation](https://uwag.uwaterloo.ca/?p=2826) covers the glass on Phillip Street until 30 April 2028.
- [Central Stores](https://uwaterloo.ca/central-stores/), undated. In ECH, Monday to Friday, 7:30 to 16:00. Lists its services. No plan of its rooms is public.
- [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer), viewed 24 December 2026. The leaf-off picture has no date. It shows two box trucks backed to the north-west wall, white vans, the roof sections and the covered Phillip Street entrance.
- The shell comes from [eng-fine-arts.ts](../../src/eng-fine-arts.ts) and block 43250646 in `public/assets/campus.json`, read with Node scripts.

## Player experience

From Lot B the building is a long low factory. Pale ribbed steel sits on cream block, a taller band of studios rises behind the parapet, and a deep red square with white letters marks the gallery. The west end has another pair of red doors and a dark canopy with a post sign.

Inside the red doors the floor turns to worn brown concrete under a black steel deck. The hall runs 79 m between walls covered in student work. In the painting studio, blue easels crowd round a black platform on a paint-freckled floor.

In the gallery the clutter ends, the walls go white and the room opens to nearly 18 m wide. An attendant says hello, and speaks up if the player reaches for a canvas. The week after closing day the doors are locked, one wall is a new colour and crates stand on the floor. At the opening a crowd is talking.

Round the back a box truck sits at a dock and a worker wheels a pallet inside.

A poor version is one white room with the same picture in every frame. In a good one the player can tell clay from print by the floor and October from April by the walls.

## Behaviour and numbers

### Where things are

Use a building frame. X runs along the south wall from the south-west corner toward Phillip Street. N runs from the south wall into the building, both in metres. World east = 230.290 + 0.880186 X − 0.474629 N. World south = −356.160 − 0.474629 X − 0.880186 N. The ground floor F1 is at 6.68 m, the value `base` in the map. Find the building by footprint `campus/43250646`, never by array position.

The outline in this frame is (0, 0), (97.7, 0), (97.6, 30.8), (116.3, 30.8), (116.1, 70.0), (73.7, 70.0), (73.8, 61.6), (29.8, 61.6), (29.8, 53.1), (24.2, 53.1), (24.2, 38.3) and (−0.1, 38.3). The low parapet is 4.864 m above F1. The main raised roof covers X 0 to 79.3 and N 9.3 to 30.4, with a small extension at X 73.0 to 79.2 up to N 33.8, and its top is at 7.371 m. Two more, at X 97.7 to 116.4, N 30.7 to 69.8 and X 85.0 to 97.6, N 61.4 to 69.8, have their tops at 6.13 m. A vent stands outside the west wall at X −1.9 to 0.7 and N 28.4 to 30.5.

Three doors exist today, each a red pair 2.85 m wide: the west doors, UWAG, and one on Phillip Street at N 50.41. The mapped Phillip Street entrance is at N 48.59, so that door moves.

### How the rooms were placed

I placed rooms by the real window bays, doors, room numbers, and written facts such as "across the hall". Ceramics, sculpture, printmaking and the wood shop all measure 9.93 to 9.95 m deep, which fits a strip along the south wall. Ceramics, sculpture and printmaking each have two windows in the tour, and each gets two of the eight existing bays, at X 17.31 and 23.88, 43.57 and 50.14, and 56.70 and 69.83. The gallery is 17.74 m wide and can only be behind the south-east wall. Its entrance recess spans X 79.63 to 82.33 and the mapped red doors are centred on 81.6.

A script checked the tables below and found no overlap and no corner outside the outline. The ground-floor spaces add up to 5,471.0 m² of 6,330.5 m². Walls and shafts take the rest. Three existing west windows do not fit. The one at N 30.35 stands behind the vent and is removed. Those at N 7.62 and 10.33 cross partitions, so they keep their glass with a white panel behind. No partition cuts any other window. A published dated plan would replace the inferred positions and keep the room IDs.

### Ground floor

Each entry is name, then west edge X, south edge N, width along X and depth along N, in metres. Sizes marked "chosen" have no published source.

|Group|Spaces|
|---|---|
|South strip|student study 1213: 0.35, 0.35, 7.43, 7.35. Kitchenette: 0.35, 8.47, 3.14, 1.83. Darkrooms 1221: 7.98, 0.35, 7.80, 9.95. Ceramics 1223: 15.98, 0.35, 10.98, 9.95. Wood shop 1227: 27.16, 0.35, 10.35, 9.95. Sculpture 1222: 37.71, 0.35, 14.31, 9.95. Sculpture store, chosen: 52.22, 0.35, 2.78, 9.95. Printmaking 1231: 55.20, 0.35, 15.51, 9.95. Metal shop 1232: 70.91, 5.44, 7.58, 4.86. Welding: 70.91, 0.35, 4.50, 4.87. Spray booth: 75.61, 0.35, 3.34, 3.29|
|Halls|South hall M1: 0.35, 10.50, 79.08, 2.60. North hall M2: 0.35, 26.21, 97.00, 3.99. West link C1: 6.20, 13.10, 2.60, 13.11. East link C3: 74.30, 13.10, 2.33, 13.11. Gallery link: 76.63, 15.55, 6.15, 2.65, and 79.63, 18.20, 3.15, 8.01. North passage M4: 75.00, 30.20, 2.60, 39.40. Phillip Street hall M5: 77.60, 47.30, 38.20, 2.60. All chosen|
|West end|Red door lobby, open to M1: 0.35, 13.10, 5.65, 7.60. West stair: 0.55, 21.00, 5.45, 2.60. Window seat: 0.35, 23.80, 3.05, 2.20. Lift: 3.60, 23.80, 2.40, 2.20. Canopy lobby: 0.35, 30.20, 8.45, 7.70. All chosen|
|Between the halls|Large lecture 1219: 9.00, 13.30, 7.82, 10.41. Small lecture: 17.02, 13.30, 5.91, 7.97. Wood store, chosen: 23.13, 13.30, 3.83, 4.59. Tool crib 1226: 27.16, 13.30, 5.74, 4.59. Seminar: 23.13, 19.79, 7.04, 6.22. Painting 1218: 33.84, 13.30, 15.03, 12.58. Drawing 1224: 49.07, 13.30, 12.50, 9.78. Visual resources 1216: 61.77, 13.30, 10.51, 6.16. Lounge: 61.77, 20.65, 8.42, 5.36. East stair, chosen: 76.83, 20.40, 2.60, 5.45|
|Gallery 1239|Entrance recess: 79.63, 0.35, 2.70, 3.53. Office and workroom: 82.53, 0.35, 14.84, 3.33. Main room: 79.63, 3.88, 17.74, 11.41. Projection room: 82.98, 15.54, 5.44, 7.26|
|North-west|Artery 1207: 9.00, 30.60, 8.74, 7.09. Artery 1217: 17.94, 30.60, 4.19, 7.14. Artery closet: 22.33, 30.60, 1.12, 2.63. West washrooms, chosen: 24.50, 30.60, 5.40, 7.30. Central Stores, chosen: 30.10, 30.60, 31.70, 30.62. Dock bay, chosen: 24.50, 38.60, 5.40, 14.10|
|North middle|Video and photo studio: 62.00, 30.60, 12.71, 16.09. Computer lab 1209: 62.00, 46.89, 10.35, 13.24. Third-year studios: 77.80, 30.60, 12.40, 15.09. Digital print: 90.40, 30.60, 5.03, 4.88, and 90.40, 35.68, 3.68, 4.57. North-east washrooms, chosen: 90.40, 40.45, 6.90, 5.20. Flex studio: 77.80, 50.10, 22.02, 10.19|
|Longhouse Labs|Main room and gallery: 100.66, 53.40, 15.13, 16.20. Store: 100.66, 50.10, 2.57, 2.32. Community lab, chosen: 97.95, 31.15, 17.90, 15.95. Fellows' hall, chosen: 77.60, 60.49, 22.86, 2.10. Three Fellows' studios, chosen to clear the windows: 83.12, 62.79, 4.65, 6.80; 87.97, 62.79, 4.51, 6.80; and 92.68, 62.79, 7.80, 6.80. Sound recording: 77.80, 62.79, 5.12, 5.53|

The gallery main room is a rectangle with its north-east corner cut off along a line from (97.37, 12.84) to (88.42, 21.94), which the north room shares. A free wall 0.25 m thick runs from X 82.89 to 91.60 at N 15.29 to 15.54. Two steel columns, 200 mm square, stand at (85.42, 7.94) and (91.52, 7.94).

**Doors.** A room under 60 m² has one leaf, 0.91 by 2.13 m. A larger one has a pair, 1.83 by 2.13 m. Each door is on the hall that touches the room, centred 1.20 m from the room's west end, or from its south end on M4 and C1. The exceptions are these:

- The wood shop's pair is at X 30.00 and faces the crib's hatch, 1.60 m wide with a counter at 1.05 m, at X 30.03.
- The gallery has a glazed inner pair, 1.61 m, from the recess into the workroom side at N 1.90, and an opening 2.40 m wide from the recess into the main room at N 3.88. A solid pair, 1.79 m, opens north to the gallery link at (81.00, 15.29). A solid pair, 1.83 m, is centred on the diagonal wall. It leads to the crate room, the corner between that wall and M2, not counted among the 59.
- Welding and the spray booth open only from the metal shop. The Fellows' studios open from their own hall.
- Some rooms stand back from their hall, and the gap between the rectangles is a passage to it. These are study 1213, the computer lab, the north-east washrooms and the Longhouse main room. Upstairs, the MFA studios open west onto the open critique area north of the seminar room.

**Heights.** The ceiling under the upper floor is 3.45 m above F1. Under the low roof the clear height to the deck is 4.60 m. In the north-east wing it is 5.85 m. In the gallery the white wall stops at 3.00 m and everything above it is black.

**Stores levels.** The yard is about 2 m below F1. Just outside the wall the game's ground is at 4.82 m by the north dock door, 4.67 m by the south one and 4.59 m by the person door. The dock bay floor is at 5.80 m, chosen, so the sills stand 0.98 and 1.13 m above the yard, and a truck bed 1.2 m above the ground under it, 4.63 m, is level with the floor within 30 mm. A ramp of 1 in 12 climbs the 0.88 m to F1 in 10.56 m, 1.20 m wide, along the bay's east wall, with a landing of 1.50 m at each end. That takes 13.56 m of the bay's 14.10. Beside it are five risers of 176 mm.

### Upper floor

F2 is at 10.58 m, 3.90 m above F1. The present generic value, 11.26 m, leaves only 2.79 m to the top of the raised roof. F2 leaves 3.15 m clear under a deck at 13.73 m. It exists only under the first raised roof.

|Space|X, N, width, depth, m|
|---|---|
|Department offices, 14 rooms on a carpeted hall|6.20, 9.55, 18.18, 17.80|
|Seminar|24.58, 9.55, 11.72, 7.06|
|MFA studios, 12 of 5.44 × 2.90 m on a hall 1.72 m wide|36.50, 9.55, 18.80, 13.40|
|Graduate computing 2105|36.50, 23.15, 18.80, 4.20|
|Fourth-year studios, 12 bays of 11.4 to 56.5 m²|55.50, 9.55, 23.50, 17.80, less the east stair|
|Upper hall|0.55, 27.55, 78.45, 2.50|
|West stair and lift, counted as two spaces|as on the ground floor|

The measured fourth-year outline is 23.2 by 26.3 m and cannot fit a raised roof 21.1 m deep. I keep its area: 23.50 × 17.80 m less the stair corner of 2.40 × 6.95 m is 401.6 m², against 400.7 measured. The upper windows are a band from 5.15 to 6.85 m above F1, on the south side from X 56.0 to 78.6 and on the east side from N 10.0 to 27.0.

Both stairs have 22 risers of 177.3 mm in two flights with treads of 280 mm, each flight 1.25 m wide. The west stair is entered from C1. The lift has two stops. Today `Room.elevator` opens a floor picker that moves the player at once. When `building-elevators` ships, this lift takes 1.0 s to start, 7.8 s to travel at 0.5 m/s and 3.0 s for its doors, all chosen for a small hydraulic lift. The upper stop has no accessible-route sign, as the guide calls that floor inaccessible.

### Doors and hours

|Entrance|Position X, N|Size|Unlocked|
|---|---|---|---|
|Red Fine Arts doors|0.0, 17.02|pair, 2.85 m|8:30 to 22:00 Monday to Thursday, to 18:00 Friday, Saturday and Sunday|
|Canopy door, automatic|−0.1, 31.95|grey slider, 1.83 m clear|same|
|Phillip Street door|116.2, 48.59|pair, 1.83 m|10:00 to 16:00 on weekdays, and any Longhouse event|
|UWAG red doors|81.6, 0.0|pair, 2.85 m|exhibition hours only|
|Dock doors, two rolling|24.2, 49.5 and 24.2, 45.5|2.44 × 2.74 m|while a delivery is worked, 7:30 to 16:00 on weekdays|
|Dock person door|24.2, 41.0|0.91 m, seven steps of 173 mm|7:30 to 16:00 on weekdays|

The weekday Fine Arts hours are the university's. The weekend and Phillip Street hours are chosen. Every door always opens from inside. After hours the canopy and studio doors need a course code, which the player gets only through a Fine Arts course or a job here. When a hall locks with the player inside, nothing moves them.

Campus doors have no hours today. Lock the outer ones through `access(decide)` of `door-handling`. It holds one rule for the whole city, so answer `undefined` for every door outside ECH.

### The exhibition calendar

Let S be the second Thursday of January. Every date follows from S.

|Slot|Opens|Closes|2026|2027|
|---|---|---|---|---|
|Winter|S|S + 58|8 Jan to 7 Mar|14 Jan to 13 Mar|
|Undergraduate|S + 70|S + 86|19 Mar to 4 Apr|25 Mar to 10 Apr|
|MFA one|S + 98|S + 114|16 Apr to 2 May|22 Apr to 8 May|
|MFA two|S + 126|S + 142|14 May to 30 May|20 May to 5 Jun|
|MFA three, odd years|S + 154|S + 170|none|17 Jun to 3 Jul|
|Fall|S + 245|S + 331|10 Sep to 5 Dec|16 Sep to 11 Dec|

The rule gives every published date in the 2025 and 2026 archives exactly. An odd year has 130 open days and an even year 119, because MFA three adds 11.

Public hours are 12:00 to 17:00, Wednesday to Saturday, on dates inside a slot. On each slot's first day the gallery also stays open from 17:00 to 20:00 for a reception. That time is published for one 2026 show.

In a gap, works come down into crates on days 1 to 3 after closing. On days 4 to 6 the feature wall is painted. On the last five days before an opening, new works go up. Other days it is an empty white room. Staff do this from 10:00 to 16:00 on weekdays. The state depends only on the instant, so a skip over six weeks gives the right wall at once.

Every work is original, with nothing from the archives.

|Year mod 3|Winter|Fall, main room|Fall, projection room|
|---|---|---|---|
|1 (2026)|The Long Shelf, 14 small shelf pieces|Kettle, Rope, Ladder, 9 works: 5 canvases, 3 cased pieces, 1 ladder|Slow Rain, a loop of 96 s|
|2 (2027)|Low Water, 12 large grey paintings|A Room for Every Tuesday, 16 interiors|Night Bus, a loop of 80 s|
|0 (2028)|Salt Map, 10 works on paper|Soft Machines, 8 textile forms|Twelve Windows, a loop of 120 s|

The undergraduate show is "Still Wet" with the year, 24 works by the 12 fourth-year students, two each. Each MFA show has two artists with six works each. Student shows take their works from the studios upstairs. Winter shows and MFA shows run a still image in the projection room. No show has more than 24 works, so each has at least 2.2 m of the main room's 55 m of wall.

Each work has a card 200 by 100 mm, 1.45 m above the floor and 0.15 m to its right. The title has capitals 12 mm high and the body 7 mm. A tap of E within 1.0 m opens the same words in the reading panel.

### In the gallery

- **Welcome.** One attendant works from 11:45 to 17:15 on open days, and two at a reception. They stand in `Room.patrons` slots, so E opens the usual conversation. One greets the player once per visit, through `city.notify`, within 3.0 m of the desk.
- **Guest book.** E at the desk signs it, once per show. The name and date stay on the page until the show closes.
- **Looking.** Every work has a standing point 1.5 m in front of it, or 1.0 m for works under 0.4 m wide. Visitors stop there for 20 to 70 s.
- **Touching.** Holding E at a work puts a hand on it, and 0.5 s is a touch. The attendant sees it when `perception.probe` returns the action `touch` within 15 m, with the player's torso and hand as points, both required. A probe sees only 55° to each side of the attendant's facing. Its reach is 4 + 36 × light, so 15 m needs a light of 0.31 on the baked room picture, and in an unbaked room the light is 0 and the reach 4 m. The hand point is 0.10 m in front of the canvas, or the wall itself would hide it. The first seen touch brings a request, the second a request to leave, and the third a ban until the show closes. No system enforces it, so the attendant repeats it at each visit.
- **Taking.** Works of 6 kg or less lift off their security hooks after 6.0 s of holding E with both hands free. Heavier works are registered as fixed and cannot be carried. A seen lift is a theft at 2.0 s, and an unseen one is found at the next hourly walk-round. Either enters `city.state.incident('Art theft', 250, witnesses)`. A witnessed one adds the $250, chosen, to what the player owes. An unwitnessed one costs nothing. No officer in the game answers calls, and gossip carries only the station shove. The wall keeps the hooks and the card. A returned piece hangs again at 12:00 on the next open day.
- **Reception.** Thirty-six people at the peak, about one per 5.5 m² of the main room's 199.5 m². With two attendants that is 38. The crowd can draw 43 bodies on a laptop, and the nearest 26 on a phone. They arrive over 40 minutes, stand in groups of two to five, and leave by 20:00.

### Art students at work

Class times and room bookings come from `uw-course-timetable`. It has no released data today, so this table runs everywhere until it has. It gives the share of places in use, chosen from the published hours. The column comes from the `uw` calendar in `game-clock`: `classes`, `exams`, and break week for both `reading` and `between`.

|Time|Teaching weekday|Saturday, Sunday|Exam period|Break week|
|---|---|---|---|---|
|8:30 to 10:00|0.25|0.05|0.10|0|
|10:00 to 13:00|0.80|0.20|0.20|0.05|
|13:00 to 16:00|0.90|0.25|0.25|0.05|
|16:00 to 19:00|0.50|0.15 until 18:00|0.20|0|
|19:00 to 22:00, Monday to Thursday|0.30|0|0.10|0|

Places are: painting 20, drawing 20, computer lab 20, ceramics 18, sculpture 16, printmaking 16, flex 16, third-year 14, MFA 12, fourth-year 12, video 12, wood shop 8 and darkrooms 7. That is 191. Round each room down. At 13:00 on a teaching weekday painting has 18 people and the set has 167.

Each place is a fixed slot in `Room.patrons`. The game makes one lasting resident for each slot, so the same person comes back to the same easel. The crowd reads every slot today, so add two optional fields to a slot. `away` makes `src/crowd.ts` and `src/things/perception/population.ts` skip it, and `behind` adds 40 m to its rank while its room is out of sight, so the 43 bodies go to the rooms the player can see. Never remove a slot, because its number is the person. Anyone who walks does so through `crowd.guidance`. No work poses exist today, so milestone 6 adds them for painting, drawing, the wheel, the press and the bench.

The wood and metal shops have nobody at a machine unless the technician is there, from 9:30 to 12:00 and 13:00 to 15:30 on weekdays. Otherwise the doors are locked, the saws covered and the lights off. Life drawing runs on Wednesday from 18:30 to 20:30 in room 1224 in the fall and winter terms, with one pose of 20 minutes at a time and a rest of 5 minutes.

Each student has a piece of work at a station. It has five stages, from bare support to finished, and moves up one per 120 minutes the student was there. Finished work goes at 9:00 the next weekday to a hall wall slot, 48 in M1 and 40 in M2, each 1.2 m wide. The oldest comes down when all 88 are full, and all come down on the last day of term.

Kilns fire on Monday at 16:00 for 8 h and Thursday at 16:00 for 10 h, chosen. A red lamp shows while a kiln is above 50 °C. Pots leave the shelf before a firing and come back in a new colour at 13:00 the next day.

On the open house, the second Saturday of November from 10:00 to 16:00, visitors may enter the Artery, room 1219, the fourth-year studios and Longhouse Labs, and eight students stand by their work. Only the 2026 date is published.

### The tool crib

The hatch is open while the technician is in. It sells five things, by card only: a newsprint pad at $9, charcoal at $6, 10 kg of clay at $14, a stretched canvas 60 by 90 cm at $18, and a half sheet of plywood at $32. The prices are chosen and include 13% tax. Each has 12 in stock, refilled on Monday at 9:30. A sold-out line reads "Back Monday".

### Central Stores

The counter is 6.0 m long, in the south-west corner of the stores beside its door from M2 at X 31.30. Behind it are mail sorting frames, 20 bays of pallet rack in two aisles 3.0 m wide, a gas cage, a shredding cage and a corner of tagged surplus furniture.

It runs on weekdays from 7:30 to 16:00 with four workers. At 8:15 the outside carrier's truck unloads at dock 1 for 30 minutes. It is this item's own parked model, moved only while the yard is out of view. Mail is sorted until 9:00. Once `campus-service-vehicles` is built, its hybrid minivan leaves at 9:05, 11:05 and 14:05 and its box trucks at 10:00 and 13:30. Shipping closes at 14:30, after which a parcel handed over leaves the next weekday. The floor is swept at 15:40.

The player can send or collect a parcel at the counter, or buy a tagged surplus piece. The counter has three to six pieces a week, from $5 to $60, renewed on Monday. Anything over 25 kg needs a second person or a hand truck. Beyond the counter flap is staff only. A person past it is asked once to step back. If still there 10 s later, this item records a trespass, and the counter will not serve them until the next day.

**The yard.** The spec of `campus-service-vehicles`, which is not built, parks nine units along the south service road, and its place ECH8 centres on X 80.2, N −2.7, across the gallery doors. Trucks in the aerial stand in the north-west yard instead. When it exists, give its `registerBase` these six places, clear of collision in Node, and drop ECH7, ECH8 and ECH9.

|Place|Centre X, N|World east, south|Size, m|
|---|---|---|---|
|Dock 1|20.6, 49.5|224.93, −409.51|6.90 × 2.44|
|Dock 2|20.6, 45.5|226.83, −405.99|6.90 × 2.44|
|Yard 1|20.0, 55.4|221.60, −414.41|5.98 × 2.10|
|Yard 2|20.0, 58.2|220.27, −416.88|5.98 × 2.10|
|Yard 3|11.0, 42.0|220.04, −398.35|5.98 × 2.10|
|Yard 4|3.5, 42.0|213.44, −394.79|5.98 × 2.10|

All vehicles lie along X, and trucks back in with the tail toward the wall. At a dock the tail is at X 24.05, against a bumper 0.15 m deep. They turn in at N 52 from street row 986.

## States and edge cases

- **Player inside at closing.** Lights drop to one in four after 60 s. Doors still open outward. A gallery visitor is asked to leave at 16:50 and again at 17:00.
- **Clock skip across an opening.** Works, crates, wall colour, guest book and doors take the new state before the first frame after the skip. Nobody is replayed.
- **Skip while the player stands in the gallery.** A new object that would overlap the player waits until they are 0.5 m clear.
- **A stolen or destroyed work when the show changes.** Its record closes with the show. A stolen piece stays stolen. A destroyed one never returns.
- **A student is absent, moved away or dead.** The station keeps the last stage of their work. A dead student's work still hangs in shows. An absent student's slot is `away` and nobody else takes it.
- **Timetable moves a class into a room in use.** The class has the room. Others leave for the lounge within 60 s.
- **Fire alarm or power cut.** Nothing in the game raises either today, so `alarm` and `power` in this item's test control do. Everyone leaves by the nearest door. Machines stop, the kilns hold and cool, the projection stops and exit signs stay lit. Work then resumes at the same stage.
- **Truck late or dock full.** Once `campus-service-vehicles` is built, a second truck waits at Yard 1. If neither dock clears in 30 minutes, the delivery returns the next weekday.
- **Dock door closing on a body.** A person, box or truck in the opening stops it and sends it back up 0.30 m. Nobody is teleported.
- **Docks, cars and climbing.** A walker steps onto any floor however high, so an open dock door needs a collision panel from below the yard up to 5.80 m. It stops walkers and cars. A jump can still climb it, like any ledge up to 1.84 m.
- **Rain and snow.** Wet footprints run 6 m inside each public entrance and dry in 10 minutes. Snow against dock doors is cleared at 7:00.
- **Asset fails to load.** The room keeps its walls, floor, collision and door labels, the failed furniture stays out, and one retry runs at the next visit. Load assets after `setup` returns and catch every failure, because an error thrown in one feature's `setup` stops every feature in the game.
- **Late result.** A load for a room the player has left, or a closed show, is released unused.
- **Leaving mid-action.** Letting go of E before 6.0 s leaves the work on its hooks. Leaving a counter before confirming costs nothing.
- **Terrain beside the south-east walls.** Outside the walls at X 97.7 and N 30.8 the game's ground is 1.5 to 1.9 m above F1, for no reason I found, so nothing opens there.
- **Outdoor gathering structure.** An August 2024 tender describes one on the Phillip Street green. I found no proof it was built.

## Interfaces

Put runtime code in `src/things/east-campus-hall/` with `thing.ts` and `index.ts`, Blender recipes and checks in `tools/things/east-campus-hall/`, and exports in `public/assets/things/east-campus-hall/`. Follow the [feature module rules](feature-modules.md).

`requires` lists `campus-building-registry`, `material-library`, `asset-pipeline`, `level-of-detail`, `performance-budget`, `damage-model`, `game-clock`, `events-calendar`, `resident-model`, `perception`, `door-handling`, `inventory-and-ownership`, `economy`, `uw-course-timetable`, `audio-system` and `save-state`. All of them were in `src/things/` on 24 December 2026. A missing name stops every feature.

### What it uses

- **Registry.** `byFootprint('campus', 43250646)` answers `unavailable` until the area has loaded, so ask again on the streaming `ready` event. `entrances(id, level)` and `levels(id)` only read. Its six ECH entrance records are the four mapped ones and the game's own two, and its level 2 has no height and is not marked playable. Add the canopy, dock and new Phillip Street openings and level 2 in `tools/things/campus-building-registry/` and rebuild its release. `display(record, room)` gives all names.
- **Room plates.** `attachFloor` of `room-plates` accepts only its own surveyed Davis Centre frames and throws on any other list, and the room registry has no ECH release. Until both change, use `Room.plate` for plates and `Room.label` for the directories in the two west lobbies.
- **Corridor kit.** `academic-corridor-kit` is only a spec today, so this item makes its own cork, lockers, benches, bins and hose cabinets. If the kit exists when a milestone starts, use its `fit` and `mount` instead, era-1980 for M1, M2 and the lobbies and era-2010 for M5. Keep 1.5 m clear in every hall.
- **Level of detail.** One `registerPart` per room shell, furniture group and wall of work, and one `registerOpening` per outside door and window. That service decides which floors are seen, never which rooms, so this item hides rooms behind closed doors itself.
- **Damage model.** It already binds every outer wall segment as masonry, and every room partition, pane and seat it finds, and a second part with the same key throws. Keep those. Add an optional `profile` to `Barrier` in `src/physics.ts`, read by `interior()` in the damage catalogue, so the gallery's panels are drywall. Call `bindOwner('east-campus-hall')` once and `registerPart` for door leaves, artworks, cases and machines, each with a physics body. The red leaf is one mesh today, so split its pane off.
- **Clock and events.** `registerSchedule` for hours, and `participate` for kilns and work stages. `register` of `events-calendar` can only change events already in its catalogue, and it has none for ECH. So add receptions, the open house and life drawing to `src/things/events-calendar/programmes.ts`. Doors and rooms never wait for those rows.
- **Inventory.** A work, crib good, parcel or surplus piece becomes an object when it is first taken, bought or handed over, through `commit` with kind `issue` and producer `east-campus-hall`. A theft is `commit` with kind `take`, a `case` and a `location`. A return is `recover` into the owner's hands, then `move` to the wall. Sales go through `economy`: `registerPrices` with tax `included` at 13, `quote` with an electronic tender, then `settle` with `contact` true and a delivery that sells the object already issued.
- **People.** Slots in `Room.patrons`, as above. The town's 168 students have no Fine Arts role. Read `get(id).death` and `current(id).absent` from `resident-model` before showing anyone. Talk works only for people in `crowd.selected`, by their numeric ID.
- **Sound.** `audio-system` takes each machine and door sound through `register(owner, key, source)`. None is recorded yet.
- **Optional owners.** `room-plates`, `building-access-and-locks`, `business-hours-and-staffing`, `work-task-kit`, `lecture-hall-kit`, `building-elevators`, `campus-service-vehicles` and `daily-routine-planner` attach later through `attach(kind, provider)`. It returns a remover and throws a `RangeError` for an unknown kind. Until then this item applies its own hours to its own doors, `Room.elevator` runs the lift, the lecture rooms use `src/raked.ts`, and the docks hold only the carrier's truck.

### What it provides

`ctx.get('east-campus-hall')` returns:

- `rooms(level)` and `room(id)`: number, name, outline, use, doors and whether visitors may enter at a given instant.
- `gallery.at(instant)`: phase (`open`, `reception`, `strike`, `paint`, `bare`, `install`), show, day number and next change. `gallery.next(instant)` gives the next opening.
- `gallery.works(instant)` and `gallery.work(id)`: title, maker, materials, size, weight, position, card text, condition and whether it is on the wall.
- `gallery.stands(workId)`: standing points. `gallery.posts()`: the attendant's four posts, at the desk, the main room, the projection door and the crate room door.
- `gallery.touch(actor, workId)`: the rule for the next touch. `gallery.watch(actor)`: replaces the house attendant with a worker or the player and returns a remover.
- `studios.stations(room)`, `studios.sessions(from, until)` and `studios.poseStand()`, the platform in 1224.
- `walls.slots()` and `walls.hang(owner, revision, work)`.
- `stores.counter()`, `stores.docks()`, `stores.surplus()` and `stores.accept(parcel)`.
- `observe(listener)`: sends `ready`, `phase`, `hung`, `taken`, `returned`, `damaged`, `session`, `delivery` and `failed`, and returns a remover. Listeners run after the frame's work, and one that throws is logged and skipped.

Unknown IDs throw a `RangeError`. Every returned record is frozen.

### Who depends on it

- `visiting-museums-and-galleries` uses `gallery.at`, `works`, `stands` and the events, and owns the visit activity.
- `job-museum-attendant` uses `posts`, `watch` and `touch`. While a player holds the post, the house attendant stays silent at the desk.
- `job-model-for-art-class` can use `poseStand` and `sessions`. `heist-gallery-art`, set in Uptown, only shares the theft rule. `mail-and-parcel-delivery` can use `stores.accept`.

If two owners disagree, the registry decides names, `uw-course-timetable` who has a room, `building-access-and-locks` whether a lock opens, `inventory-and-ownership` where an object is, `damage-model` its condition, and this item everything else.

### What stays and what changes

- `src/eng-fine-arts.ts` keeps `artsRed`, `artsLeaf` and `artsWarehouse` with their signatures. Add the canopy, the Phillip Street entrance, window walls, upper bands and dock doors there. Inside the first raised block, cut the low roof slab at 4.864 m and the underside of the raised box at 4.71 m above F1, because both cross F2's rooms. Both the near and far forms need the same openings.
- The Fine Arts roof test in `tests/eng-seven-lens.test.mjs` must pass unchanged, for near and far.
- `src/buildings.ts` keeps its ECH branches: door trim, red leaves, no generic sign and the shell call. The canopy and Phillip Street doors need a new grey leaf, not a red one, and the distant `bank()` leaves too.
- `src/levels.ts`: `storeys` returns [1, 2] for ECH and `stopHeight` returns 3.90 for floor 2. Today it returns [1], so stairs and lift are never built. `src/room.ts` derives a room's height from the storey, so give ECH its own: 4.60 and 5.85 m on floor 1 and 3.15 m on floor 2. `Room.y` is the floor plus 25 mm.
- `src/interiors.ts`: `buildInterior` gets one ECH branch before the generic `academic(r)` call, and `fullStack` returns true for ECH so that both floors stay in place. In the dock bay both `Room.decks` and `Plan.floor` must return 5.80 m.
- `src/layout.ts`, `src/physics.ts` and `src/buildings.ts`: an edge can hold one door today. `Edge.door`, `strips`, the wall collision, the door drawing and `Layout.doors` all assume it. Three openings on the dock wall and two on the west wall need a list of openings per edge that all five read. Keep dock openings out of `plan.entries`, which would slope the yard up to the sill for 2.5 m outside each one.
- `src/rack-sites.ts` keeps the bicycle rack at (208.97, −385.71).
- `tools/map.mjs` and `tools/campus-notices.py` are unchanged.
- Room light comes from one baked picture per floor. `public/assets/lights/43250646_1.webp` shows today's single room and floor 2 has none, so run `node tools/lightmaps.mjs ECH` whenever a wall or large piece of furniture moves.

Save version 1 in world scope holds only changes: guest book names, warnings and bans, stock sold, parcels held, and stage minutes per work. Whether a work was taken is read from `inventory-and-ownership` and its condition from `damage-model`. The rest is rebuilt from the clock and the seed. `accepts` refuses an unknown show, a stage outside 0 to 4 or a duplicate serial. The host then keeps the old bytes and writes nothing for this item in that session.

## Coverage

There are 59 ground-floor spaces, 8 upper spaces, five entrances for people, two rolling dock doors, two stairs and one lift. The 59 are 57 named spaces, because the gallery link and digital print are two rectangles each. The upper spaces hold 14 offices, 12 MFA studios and 12 fourth-year bays.

The calendar runs eleven shows every two years. The authored content is 9 titled shows with 69 wall and floor works plus three projections, and 32 student compositions in 4 colour sets for student and MFA shows. Halls show up to 88 student works, from 16 drawings with 6 paper colours and 5 ink colours. No drawing is beside its copy.

|Room|Furniture that must be there|
|---|---|
|Painting|24 blue steel easels, 12 wooden donkey benches, 20 stools, 10 paint carts, 2 sinks, black platform|
|Drawing|16 easels, 12 donkey benches, black platform 2.4 × 1.8 × 0.75 m, two floor lamps|
|Ceramics|12 white-topped tables on casters, 18 stools, 8 wheels, slab roller, extruder, clay mixer, 5 kilns, 10 m of shelving|
|Wood shop|2 table saws, band saw, drill press, mitre saw, sander, 4 benches, sheet rack, dust duct|
|Sculpture|8 heavy maple benches with steel legs, 16 stools, white cupboards, hoist rail|
|Printmaking|5 presses with beds of 30 × 50, 20 × 40, 24 × 40, 48 × 72 and 23 × 35 inches, 10 white screen tables, 2 vacuum tables, green ink cabinet, laser cutter|
|Metal, welding, spray|blue shear, green brake, anvil on a block, cut-off saw, 3 curtained welding bays, booth with filters|
|Darkrooms|7 enlargers, trays, sink, red safe light, revolving door|
|Lecture rooms|48 and 28 orange-red seats on 5 and 4 rows, chalkboard, projector|
|Computer, digital print|20 desks and displays, 3 wide printers|
|Third-year, MFA, fourth-year|white partitions 2.4 m high, one desk, chair, shelf and lamp per student|
|Video, flex, sound|white cyclorama wall, light stands, camera tripod, foam panels, booth window|
|Gallery|desk, mat, white bench, 10 plinths, 60 track spots, 6 crates in store|
|Stores|counter, 40 mail slots, 20 rack bays, 12 cylinders, 2 pallet trucks, 2 hand trucks|
|Longhouse Labs|round table for 12, movable walls, bench under the windows, three furnished studios|

Easels, presses, kilns, wheels, enlargers and screen tables follow the university's lists. The rest is from the tour stills or chosen.

|Part, 100 CP each|Material rule|First breaking blow|
|---|---|---|
|Window and door glass|thin glass, 0.2|20 DP, one punch|
|Red and grey door leaves|sheet metal, 2|200 DP|
|Outer walls, bound today, one part per segment|masonry, 4|400 DP|
|White gallery walls, per 1.2 m panel|drywall, 0.5|50 DP|
|Canvas|upholstery, 0.5|50 DP|
|Paper work behind acrylic|plastic, 1|100 DP|
|Glass case on a plinth|laminated glass, 0.4|40 DP|
|Wooden furniture and stretcher bars|wood, 1|100 DP|
|Machines, kilns, easels, racks|sheet metal, 2|200 DP|

Only a fist reaches walls and objects today, at 20 DP. No kick exists yet, so the test control delivers one through `contact` with kind `kick`, at 30 DP. A damaged artwork above 0 CP comes off the wall at the next closing, its card says "Away for repair", and it returns after 14 days if the show is still on. Glass is boarded within 60 minutes when staff are present and replaced on the third weekday.

## Art direction

**Shape.** Keep the ribs at 0.41 m, the cream split block to 0.84 m and the sill line at 0.87 m. The canopy is a dark grey slab, 0.35 m thick and 5.2 by 3.4 m, on two block piers, from N 30.8 to 36.0 so that it clears the vent. Its post sign is 1.6 m wide with white letters 140 mm high. The Phillip Street entrance has a smaller canopy. Longhouse windows run 15.2 m along Phillip Street and 14.1 m on the north side, from 0.75 to 3.15 m above F1. The Phillip Street glass carries an original film of lake, reed and night-sky shapes in blue, orange and white. It copies no real installation and uses no Indigenous nation's symbols. It changes on 1 May 2028.

**Colours, sRGB.** Red `#A52229`. Chalk steel `#D3D5CD`. Cream block `#BDB8A8`. Hall floor `#6B5D48` sealed concrete. Hall walls `#E9E8E2`. Deck and joists in halls, gallery and Artery `#17181A`. Gallery floor `#5A4A3B` with exposed aggregate. Easels `#2F5E9E`. Paint-room floor `#77797A`. Lounge wall `#D9682B`. Lecture seats `#C4492F`. Longhouse deck `#1D2A44` and doors `#1F6F73`. Fourth-year base trim teal `#2B7C7F`. All are read by eye as starting values.

**Feature wall by show.** The gallery's west wall takes one of six colours in turn: `#F2F1EC`, `#30343A`, `#7D8C84`, `#A9573F`, `#D8C9A6` and `#3E5568`.

**Wear.** The paint studio floor has 2,000 drips, densest within 1.2 m of each easel. Clay leaves a pale film within 3 m of the wheels and footprints 4 m into M1. Hall panels have pin holes.

**Text.** UWAG in white on red, 2.581 by 0.591 m, stays as built. FINE ARTS and EAST CAMPUS HALL use the existing letter shapes. Central Stores has a blue sign, 1.8 by 0.4 m, over dock 1, and RECEIVING and SHIPPING beside the two doors. The gallery's glass has show title, dates and hours. No university crest appears.

**Light.** Halls have cool strip light at 4,000 K. The gallery has 60 warm spots at 3,000 K on black track, aimed at works, with darker floor between. The spots are emissive shapes lit through the baked room picture, with no shadow maps.

**Quality bar.** Compare furniture, shell and students with the approved bench, facade bay and person in [art-reference-set](art-reference-set.md). An easel shows its clamp and rubber feet at 1 m.

**Budget per view, all passes, for this item's own geometry.** People and the existing shell are charged to their owners. The limits are 50,000 triangles, 16 draws and 16 MiB, the performance budget's starting cap for a new item on a phone. A laptop may use twice that.

|Worst rooms|Main pass|Shadow pass|Total|
|---|---|---|---|
|Painting|shell 3,000, 24 easels at 480 = 11,520, canvases 480, 12 donkeys at 140 = 1,680, 20 stools at 180 = 3,600, 10 carts at 150 = 1,500, sinks and platform 860, lights 720, sum 23,360|all but the shell, 20,360|43,720|
|Gallery|deck 944, 13 joists at 216 = 2,808, shell 2,000, 60 spots at 84 = 5,040, 24 works at 600 = 14,400, 10 plinths at 12 = 120, desk and bench 1,000, sum 26,312|works, plinths, desk and bench, 15,520|41,832|

The remaining 6,280 triangles cover what shows through open doors. Draws are 3 for the shell, 5 furniture batches, 1 each for work, signs and lights and 4 for shadows, which is 15. The new outside parts may use 2,300 triangles and 3 draws. The present shell has 27,641 triangles near and 4,493 far.

|Texture|Layout|Bytes with mips|
|---|---|---|
|Works in the current show|2048 × 1024 RGBA8, 32 cells of 256 × 256, up to 24 used|11,184,811|
|Cards|1024 × 1024 R8, 32 cells of 256 × 128|1,398,101|
|Hall drawings|1024 × 1024 R8, 16 cells of 256 × 256, tinted per piece|1,398,101|
|Signs|512 × 512 R8|349,525|

The sum is 14,330,538 bytes, 13.67 MiB. Geometry gets 2 MiB, or 58,254 different triangles at 36 bytes each, which makes 15.67 MiB. `loadLevel` in `asset-pipeline` has no decoder for compressed textures today. When it has one, a 4096 × 2048 sheet at 8 bits per texel gives 512 × 512 per work in the same bytes.

**Detail with distance.** Reduce only what the level-of-detail proof allows: at most 1/255 difference per channel and an identical coverage mask. A closed room is not drawn at all.

## Milestones

```json
[
  {"title":"The shell gets its missing doors, canopy, windows and docks","goal":"Add the canopy entrance and post sign, the moved Phillip Street entrance and window film, upper window bands, two dock doors and the store sign to the existing shell, near and far."},
  {"title":"Two walkable floors with halls, stairs, lift and room plates","goal":"Replace the generic interior with all 67 spaces as walls, floors, doors, ceilings, collision and plates, including the dock bay level, both stairs and the lift."},
  {"title":"Teaching studios and workshops","goal":"Furnish painting, drawing, ceramics, wood, sculpture, print, metal, welding, spray, darkrooms, tool crib and both lecture rooms with their machines and wear."},
  {"title":"The gallery and its exhibition calendar","goal":"Build UWAG with nine original shows, cards, projections and student shows that hang, close and change on the dated calendar."},
  {"title":"Gallery visitors, attendant, touching and theft","goal":"Add the attendant, guest book, visitors, receptions, the touch rule, theft and return, and the hooks for the visiting and attendant items."},
  {"title":"Art students at work and their work on the walls","goal":"Bring students to stations by timetable and hours, advance their pieces, fire the kilns, run life drawing and the crib, and rotate finished work through the halls."},
  {"title":"Central Stores and the receiving yard","goal":"Build the stores, counter, racks and dock bay, the daily deliveries and sorting, parcels and surplus sales, and the six yard places."},
  {"title":"Longhouse Labs, upper studios and every remaining room","goal":"Furnish Longhouse Labs, the MFA, third-year and fourth-year studios, offices, computer, video, flex and sound rooms, lounge, Artery and washrooms, and run the open house."},
  {"title":"Damage, saving, failures and budgets across the building","goal":"Register every part for damage and repair, persist changes, handle failures and late loads, and prove detail levels and budgets in the worst rooms."}
]
```

## Acceptance checks

I worked these out from the map data and code in Node. None has been run in the game. Today only the shell, its three doors and one generic room exist.

**Setup for every check.** Run on Ralph with `?qa`, 1440 × 900, scale 1, fresh storage, seed 37. Poll until `walk.things.ready` is true, call `walk.freeze()` and await `walk.streaming.drain()`. Milestone 1 delivers a loopback-only test control, `walk.eastCampus`, added in `src/main.ts` the way `walk.clockQA` is. Its `at(instant, sky)` sets the instant this item uses for everything and pins the light to it with `walk.clockQA.pin`, which alone would change only the light. `step(seconds)` moves both on. It also has `floor(level)`, `view(eye, target, lens)`, `count(name)`, `force(state)`, `failNext(asset)`, `delayNext(ms)`, `touch(work, seconds)`, `strike(part, kind)`, `alarm(on)`, `power(on)`, `drive(x, n, speed)` and `restart()`. A name it does not know throws.

Unless a check says otherwise, use `at('2026-10-07T13:00:00-04:00', 'Clear')`, a Wednesday. Go with `await walk.go(east, south, yaw, pitch)`, which must return true, then await this item's `ready`. `walk.go` reaches only the ground floor. `floor(2)` loads floor 2 with `walk.rooms.load` and `enter` and teleports the player to its height. Yaw 0 looks north, positive yaw turns left, and positive pitch looks down. The player camera is the normal following one, which moves closer when a wall is behind it. A wide view uses `view(eye, target, 55)`, set after `walk.update` and before `walk.render`, with eye and target as east, height, south. Run with `node tools/things/east-campus-hall/check.mjs --case N --out DIR`.

1. Milestone 1, player view. Go to (309.45, −386.35), yaw 0.709, pitch −0.031. The red UWAG doors and square sign fill the middle of the picture, no van stands in front of them, and the wall windows to the right are intact. Then go to (215.01, −365.53), yaw −0.909, pitch −0.095. The red Fine Arts doors are ahead and the grey canopy with EAST CAMPUS HALL on its post is to the left, 14.93 m along the wall from the red doors.
2. Milestone 1, wide view. From (304.52, 24, −357.56) to (271.85, 9, −401.29): the raised block stands behind the low parapet, with an upper window band of 22.6 m at its east end. From (264.07, 26, −493.67) to (283.06, 9, −458.46): the north wall shows a 14.1 m Longhouse window wall. Repeat both with the far shell forced. The same openings are there.
3. Milestone 1, edge case. In Node run `node --test tests/eng-seven-lens.test.mjs`. The roof test passes without edits for near and far. Then sweep the wall collision at each of the five entrances and both dock doors. Each has exactly one opening at the place in the table, the old one at N 50.41 is wall, and none of the new openings lies on the walls at X 97.7 or N 30.8.
4. Milestone 2, player view. Go to (219.57, −369.72), yaw −1.076, pitch 0.043, walk forward 5 m through the red doors, turn right to the south hall and look east from (227.33, −367.97), yaw −1.076, pitch 0.005. The hall runs to a wall at X 79.43. That is 76.4 m from the eye. Doors, plates and boards leave at least 1.5 m clear everywhere.
5. Milestone 2, whole-floor check. In Node build both floors with `interior(layout, level)` from `tests/world.mjs`. `rooms(1)` has 59 entries and `rooms(2)` has 8. No two overlap by more than 1 mm, and all corners are inside the outline. A path 0.35 m in radius reaches every room from the red doors. Without `building-elevators`, both stairs and the lift still connect the floors.
6. Milestone 2, heights. Walk up the west stair from (226.63, −378.76) in C1, yaw 2.066. The player rises 22 × 0.1773 = 3.90 m to 10.58 m and never meets the old roof slab at 11.54 m or the box underside at 11.39 m. Look back with the wide camera at (274.83, 13.3, −391.54) toward (283.22, 11.2, −409.70). No slab crosses the room. In the dock bay the floor reads 5.80 m, and after the ramp 6.68 m.
7. Milestone 2, both bodies. Close the wood shop door on a resident standing 0.3 m inside it. The leaf stops at the body, the resident steps clear or is nudged, and neither passes through the other. Push the player against the outer wall at the dock sill from the yard. They stay in the yard, 0.98 m below the floor, because of the panel under the sill. A jump may climb it.
8. Milestone 3, player view. Go to (254.34, −385.72), yaw −0.447, pitch 0.064 in painting. `count('easel')` is 24 and `count('donkey')` is 12. The floor is grey and spattered, the platform is black, and the ceiling is a white deck. Go to (244.76, −365.56), yaw −0.306, pitch 0.074 in ceramics. It reads as clay without a sign: 5 kilns, 8 wheels, pale dust.
9. Milestone 3, wide view. From (253.94, 9.8, −384.36) to (259.39, 7.2, −399.12). Every easel stands on the floor within 2 mm, nothing intersects, and there is a route at least 0.9 m wide to the platform. Repeat in printmaking from the player pose (279.26, −384.38), yaw −0.559, pitch 0.064. `count('press')` is 5 and two window bays light the room.
10. Milestone 3, edge case. Set 12:30. The wood shop is locked, its saws are covered, the lights are off and the crib hatch is shut. Step to 13:00. All four reverse within 60 s. Call `failNext('table-saw')` and re-enter. The room opens with its floor, walls and benches, two saws missing and one logged failure. Leave and return, and the saws are there.
11. Milestone 4, player view. Go to (302.29, −400.67), yaw −0.054, pitch 0.028. The fall 2026 show is up. `gallery.at` gives `open`, show "Kettle, Rope, Ladder", day 28, since 10 September is day 1. Walls are white to 3.0 m and black above. Then go to (302.58, −411.72), yaw 0.495, pitch 0.238, 0.70 m from a card on the free wall. Its title can be read. At a 55° lens and 900 lines the 12 mm capitals are 864.4 × 0.012 ÷ 0.70 = 14.8 px high.
12. Milestone 4, wide view. From (298.87, 10.9, −398.37) to (307.33, 7.4, −411.34), capture at 13:00 on 7 October 2026, 8 December 2026, 10 December 2026, 11 January 2027 and 14 January 2027. Phases are `open`, `strike` (day 3 after 5 December), `paint` (day 5), `install` (S − 3) and `open` with "Low Water". The pictures differ in works, wall colour and crates as each phase says.
13. Milestone 4, calendar. In Node list slots for 2025 to 2029. The 2025 and 2026 opening and closing dates equal the published ones, 2027 has six slots and 2028 five, and open days are 130, 119, 130, 119 and 130. Skip from 5 December 2026, 16:59 to 14 January 2027, 12:00. The first frame shows the new works. Load the old show late with `delayNext(3000)` across the skip. It is released and never appears.
14. Milestone 5, player view. At the pose of check 11 the attendant is at the desk and has greeted the player once. The baked light at the desk and the nearest canvas is at least 0.31. Touch that canvas for 0.5 s, three times, 5 s apart, with the attendant turned toward it. The answers are a request, a request to leave, and a ban until 5 December 2026. Movement works throughout. Turn the attendant away, or put a wall between them and the canvas. No answer comes.
15. Milestone 5, wide view. Set Thursday 14 January 2027, 18:30, with the camera of check 12. `count('visitor')` is 36, all 36 have bodies in `crowd.selected`, in groups of 2 to 5, with nobody inside a wall, a work or another body. At 20:00 it is 0 and the doors lock. The same view on Sunday 17 January at 13:00 has nobody and no attendant.
16. Milestone 5, edge case. With the attendant forced to the workroom, hold E on a 4 kg work from 13:00. Release at 5.9 s: it is still on its hooks. Hold for 6.0 s: it is in the player's hands, the hooks and card remain, and inventory names the maker as owner. At 14:00 the walk-round finds it and one incident is recorded with no witness and no charge. Return it at 15:00. It hangs on Thursday 8 October at 12:00. A work of 9 kg never lifts.
17. Milestone 6, player view. At the painting pose of check 8, `count('student')` is floor(20 × 0.90) = 18, and all 18 are among the 43 drawn bodies. Each has an easel or stool, and hands and brushes meet the canvas. In the south hall at (227.33, −367.97) most panels have work on them, and no two neighbours match.
18. Milestone 6, wide view. Use the painting camera of check 9 on Wednesday at 13:00, 15:00 and 22:05. Pieces whose student stayed from 13:00 to 15:00 are exactly one stage further, since 120 ÷ 120 = 1. At 22:05 there are no students and one light in four is on.
19. Milestone 6, edge case. Set 18:29:50 and go to (267.65, −392.21), yaw −0.357, pitch 0.047 in drawing. At 18:30 the session starts, at 18:50 the model rests, and at 18:55 a new pose begins. At 19:00 call `force('session-cancelled')`. Everyone leaves within 60 s, and the model is not left posing. Separately, at 13:00 in the crib, with 11 pads sold and at least $9 in the account, buy the 12th by card. The board shows "Back Monday", and the account changes by $9 once.
20. Milestone 7, player view. Set 8:20. Go to (215.12, −401.15), yaw −1.076, pitch −0.031. A truck stands at dock 1 with its tail 0.15 m from the wall and the door up, and dock 2 is shut. At (242.79, −400.39), yaw −0.319, pitch 0.012 inside, the counter, mail slots and racks are in view.
21. Milestone 7, wide view. From (201.67, 20, −413.44) to (226.87, 6, −408.85) at 8:20 and at 17:00. First there is a truck, a worker and an open door. Then both doors are shut with no truck, or at most six parked units once `campus-service-vehicles` is built. Then from (228.37, 10.9, −424.20) to (255.31, 7.2, −415.10): 20 rack bays, aisles 3.0 m wide.
22. Milestone 7, edge case. Hand over a parcel at 14:29:59 and another at 14:30:00. The first leaves on 7 October, the second on 8 October. Put a box under the closing dock door. The door stops and rises 0.30 m, and the box keeps its place. Step past the counter flap. One request comes, and a trespass is recorded 10 s later. Drive a sedan at the open dock at 5 m/s with `drive`. It stops at the panel under the sill, and the car records the hit once.
23. Milestone 8, player view. Go to (293.96, −452.98), yaw −0.291, pitch 0.019. The Longhouse room has a dark blue ceiling, teal doors and window walls on two sides, with coloured light from the film on the Phillip Street side only. Call `floor(2)` at (275.24, −392.90), yaw −0.374, pitch 0.023. Twelve bays have twelve different desks of work.
24. Milestone 8, wide view. From (293.73, 12, −451.72) to (297.95, 7.4, −468.77), then the upper camera of check 6. Both rooms are complete and nothing passes through a window. In Node, `rooms(1)` and `rooms(2)` have no room without its furniture list.
25. Milestone 8, edge case. Set Saturday 14 November 2026 at 9:59 and 10:00. The fourth-year studios refuse visitors, then admit them, and eight students stand by their work. On Saturday 7 November they refuse at both times. Cut the power at 11:00. Exit signs stay lit, the lift refuses every call, and everybody can leave by the stairs.
26. Milestone 9, damage from the player camera. At (302.83, −393.57), yaw 0.495, punch the door glass once. 20 ÷ 0.2 = 100 CP, so that pane breaks, the leaf stays and the hand takes 5 DP. The rest use `strike` on fresh parts. A kick on the red leaf takes 30 ÷ 2 = 15, leaving 85. Inside, a fist on a canvas takes 20 ÷ 0.5 = 40, leaving 60, and on a glass case 20 ÷ 0.4 = 50, leaving 50, and a second breaks it. A kick on a white wall panel takes 30 ÷ 0.5 = 60, leaving 40.
27. Milestone 9, wide view of the same damage. Use the camera of check 12 before and after. Only the hit parts differ. Save, reload and capture again. The pictures match, the canvas has 60 CP and the kicked panel 40. At 17:00 the canvas leaves the wall, and 21 October 2026 at 17:00 brings it back, 14 days later.
28. Milestone 9, edge cases. Take a work, reload before the save is durable, and reload again after. It is either on the wall or in the player's hands, never both. Load a save with a stage of 5. It is refused, its bytes stay, the rest of the game starts, and ECH opens in its default state. Call `restart()` while the gallery loads. Its bodies, listeners and textures are all released, and a second start works.
29. Milestone 9, detail proof. For the cameras of checks 9, 12, 21 and 24 render full and chosen detail with everything frozen. No channel differs by more than 1/255 and the coverage masks are identical. Then walk from 80 m to 1 m of the UWAG doors along the line of check 1 at 1.4 m/s. No part appears late inside an open door.
30. Milestone 9, performance. Nothing has been timed yet. At the painting pose with 18 students, and in the gallery at the reception, measure with this item on and off through `registerCost`. This item adds at most 50,000 triangles, 16 draws and 16 MiB in each. The arithmetic gives 43,720 and 41,832 triangles, 15 draws and 15.67 MiB. Its time stays under 1 ms at the 95th percentile. After ten visits to each floor, memory returns to within 1 MiB of the first visit.

## Out of scope

- The machines as player crafts, the life drawing and attendant jobs, and the visiting activity.
- Service vehicles, their rounds and drivers.
- Lot B, the Ring Road, the E6 bridge and the bus station.
- Copies of real exhibitions, artists' names or university marks.
- The outdoor gathering structure, until a dated photograph shows it.
- Staff areas of Central Stores not seen from the counter and docks, except walls and racks.
