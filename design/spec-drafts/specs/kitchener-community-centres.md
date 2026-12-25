# Kitchener community centres

## Summary

This item builds the City of Kitchener's 15 community centres as real places, each with its own building, sign, hours, rooms and front desk. Every exterior follows the city's building outline and dated photographs. Williamsburg and Mill Courtland also open as interiors, because published photographs show their rooms. The other 13 show an entrance and lobby edge, with closed doors beyond, until better evidence is found. A weekly programme sheet and room bookings bring seniors, children and neighbourhood associations through each building during its posted hours. The wishlist also names "Southwest", which is a library, so that name passes to the library item.

## References

All pages were opened on 24 December 2026 unless a line says otherwise. No video was watched and no site was visited for this spec. Sources marked "search summary" were read only as search results and need a direct reading before their facts are built.

1. City of Kitchener, community centre list, https://www.kitchener.ca/recreation-and-sports/community-centres/. It lists 15 centres. Take the set of centres and their names from it.
2. City of Kitchener, one page for each centre, under the same address, for example https://www.kitchener.ca/recreation-and-sports/community-centres/breithaupt-centre/. Each page gives address, hours, room names and room capacity, and has one header photograph. Take all four. The photographs carry no date.
3. City of Kitchener, Building Outlines, https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer/0. The records used were last edited between 2 January and 2 September 2026. Take footprints, storeys, year built and floor area. Download it again at build time for the corner positions.
4. Tambro Construction, Holy Trinity school and Williamsburg Community Centre, https://www.tambro.com/project/holy-trinity-ces-williamsburg-community-centre/, photographs uploaded August 2026. Photographs 01 to 06 show the canopy, reception desk, lounge, gymnasium windows, gymnasium and mirrored dance room. Take the Williamsburg layout, finishes and furniture. Photographs 08 and 12 show the school and belong to the school item.
5. City of Kitchener, Williamsburg opening, https://www.kitchener.ca/news/posts/new-williamsburg-community-centre-opens-october-14/, October 2025. The centre moved from 1187 Fischer-Hallman Road to 200 Rosenberg Way, opened on 14 October 2025, and has 17,000 square feet. Take the address, the date and the end of the old site.
6. Daily Commercial News, Williamsburg groundbreaking, https://canada.constructconnect.com/dcn/news/projects/2024/09/kitchener-breaks-ground-on-community-centre, September 2024. Take the double gymnasium, four program rooms and offices.
7. Barry Bryan Associates, Mill Courtland Community Centre, https://www.bba-archeng.com/mill-courtland-community-centre, photographs of the 2026 expansion. They show both entrances, the corridor with its mural and directory, the large multi-purpose room, a craft room with cubbies, and the children's corner. Take the layout and finishes.
8. Engage Waterloo Region, Mill Courtland project, https://www.engagewr.ca/mccc. The centre closed on 2 July 2025 and held its reopening on 26 September 2026. An artist's proposal linked from the page, https://www.engagewr.ca/download_file/2074/1137, gives the existing public lounge as 6.5 by 4.2 metres and 7.2 metres high. Take the lounge size.
9. City of Kitchener, Mill Courtland expansion, https://www.kitchener.ca/news/posts/city-of-kitchener-begins-expansion-of-mill-courtland-community-centre/, 2025. Take the 2,755 square foot addition, recording studio, office, meeting room, universal washrooms, rear basketball court and switchback ramp from Stirling Avenue.
10. Kitchener Citizen, Kingsdale, http://www.kitchenercitizen.com/kingsdale, about the 2010 opening, and Green Building Audio Tours, https://www.greenbuildingaudiotours.com/buildings/kingsdale_community_centre. The centre reused the roof and laminated timber frames of the Patrick J. Doherty Arena. Take the roof form and the five program rooms.
11. Ball Construction, Stanley Park, https://www.ballcon.com/2012/07/stanley-park-community-centre/. Take the 2005 date and the triple gymnasium.
12. Citified, Rockway Centre, https://citified.substack.com/p/rockway-centre. The building is a former trolley bus terminal. Take its use and history.
13. LocalWiki, Breithaupt Centre, https://localwiki.org/kitchener/Breithaupt_Centre. It gives two pools, one gymnasium and a solarium.
14. +VG Architects, Doon Pioneer Park expansion, https://www.plusvg.com/, search summary only, because the project page returned an error. It describes a glazed commons with views to the gymnasium and splash pad, and a library that can run separately after hours.
15. Landmark register, asset pipeline, material library, level of detail, landmark interior standard and placement data specs in `design/specs/`. Take their evidence classes, budgets, services and commands.

## Player experience

The player walks up to a building that they could recognise from its photograph. The name on the wall is the actual sign, at its actual size.

The posted hours are on the door. When the centre is closed, the doors are locked and the dim lobby is visible through the glass.

At Williamsburg the player enters a high bright lobby. Tall dark-framed windows look straight into the gymnasium. The player can press E at the counter to ask the clerk what is on today or ask for a room. The day's programme sheet hangs on the wall and can be read by standing in front of it.

Life changes through the day. Seniors come on weekday mornings, children come after school with adults, and a neighbourhood association meets in the evening. Nobody appears in a room without having come through a door.

A program room with a session is open. An empty one is locked and dark, and visible through its door glass. Leaving is always possible. No marker, meter or pop-up is used.

## Behaviour and numbers

Coordinates are metres east and south of the game origin: east = (longitude + 80.542) × 80,920 and south = (43.47 − latitude) × 111,110. Camera angles follow `src/main.ts` and `src/things/capture-harness/browser.mjs`: yaw 0 looks north, 1.571 looks west, 3.142 looks south and −1.571 looks east. Positive pitch looks down. "Chosen" marks a design value. "Inferred" marks a value read from a photograph or from other evidence.

### The 15 centres

Outline numbers are `BUILDINGID` values in reference 3. Areas and perimeters were computed from those outlines. Bays are the perimeter divided by 8 metres, rounded up.

| Centre | Address | Outline | Centre east, south | Storeys | Footprint m² | Perimeter m | Bays |
|---|---|---:|---:|---:|---:|---:|---:|
| Breithaupt | 350 Margaret Ave | 2004558 | 3722.5, 410.2 | 3 | 2,509 | 262.2 | 33 |
| Bridgeport | 20 Tyson Dr | 2007374 | 5192.5, −1411.2 | 1 | 676 | 116.0 | 15 |
| Centreville Chicopee | 141 Morgan Ave | 2033722 | 9083.2, 4591.9 | 1 | 747 | 118.0 | 15 |
| Chandler Mowat | 222 Chandler Dr | 2038759 | 3391.7, 5267.5 | 1 | 840 | 120.4 | 16 |
| Country Hills | 100 Rittenhouse Rd | 2046092 | 4766.2, 6509.8 | 1 | 1,503 | 173.4 | 22 |
| Doon Pioneer Park | 150 Pioneer Dr | 2050466 | 8493.8, 8412.8 | 1 | 1,988 | 201.8 | 26 |
| Downtown | 35B Weber St W | 2011368 | 4252.0, 1972.0 | 3 | 3,440 | 270.6 | 34 |
| Forest Heights | 1700 Queen's Blvd | 2035460 | 1132.7, 4702.3 | 1 | 1,935 | 303.0 | 38 |
| Huron | 80 Tartan Ave | 2154451 | 5356.5, 9721.0 | 1 | 4,745 | 355.1 | 45 |
| Kingsdale | 72 Wilson Ave | 2033076 | 6720.2, 4495.1 | 1 | 1,887 | 195.2 | 25 |
| Mill Courtland | 216 Mill St | 2025281 | 4430.4, 3512.7 | 1 | 1,005 | 157.7 | 20 |
| Rockway | 1405 King St E | 2024390 | 6090.4, 3372.1 | 2 | 704 | 138.4 | 18 |
| Stanley Park | 505 Franklin St N | 2016307 | 7524.1, 2419.5 | 2 | 1,835 | 187.9 | 24 |
| Victoria Hills | 10 Chopin Dr | 2020403 | 1503.5, 2901.5 | 1 | 1,699 | 190.8 | 24 |
| Williamsburg | 200 Rosenberg Way | 2177641 | 3236.5, 8276.3 | 1 (reference 4) | 1,576 | 186.8 | 24 |

The totals are 27,089 m², 2,977.2 metres and 379 bays. Each centre is in its own 256 metre map cell. The closest two outlines, Kingsdale and Rockway, are 1,226 metres apart.

The city names Breithaupt's outline "Breithaupt Centre Pool" and notes a split for work orders. It still holds the whole building, because its 2,509 m² agrees with the 2,496 m² of the register's OpenStreetMap outline. Do not add a second building. The old Williamsburg building is still in the city data as outline 2085760, with the name prefix `removed_`. Do not load it.

The storey counts come from the outlines. Where a photograph disagrees, as at Huron's taller school block, the photograph decides the height of that part.

"Southwest" is not on the city's list of centres. The name belongs to the Southwest Community Library at 100 Rosenberg Way, register record `site-way-1364739718`, owned by `kpl-community-branches`. The Freedom Community Center at 1643 Bleams Road is run by a church and stays out of this item.

### Hours

Times are local and are the regular hours on the city pages.

| Centre | Monday to Thursday | Friday | Saturday | Sunday |
|---|---|---|---|---|
| Breithaupt | 7:30–22:00 | 7:30–19:00 | 6:30–19:00 | 6:30–19:00 |
| Bridgeport | Mon 8:30–20:00, Tue and Thu 8:30–19:30, Wed 8:30–19:00 | 8:30–17:00 | 9:00–12:00 | closed |
| Centreville Chicopee | 9:00–21:00 | 9:00–19:00 | 9:00–17:00 | 13:00–17:00 |
| Chandler Mowat | 9:00–20:00 | 9:00–17:00 | 10:00–12:30 | closed |
| Country Hills | 9:00–21:00 | 9:00–19:30 | 9:00–22:00 | 13:30–17:30 |
| Doon Pioneer Park | 9:00–21:00 | 9:00–17:00 | 9:00–17:00 | 10:45–17:00 |
| Downtown | 8:30–19:00 | 8:30–19:00 | 9:00–16:00 | closed |
| Forest Heights | 9:00–21:00 | 9:00–18:30 | 9:00–17:00 | closed |
| Huron | 9:00–21:00, Thu to 22:15 | 9:00–18:30 | 9:00–17:00 | closed |
| Kingsdale | 9:00–21:00 | 9:00–17:00 | 9:00–16:00 | 12:00–17:00 |
| Mill Courtland | 9:00–20:00 | 9:00–16:00 | closed | closed |
| Rockway | Mon 8:30–21:00, Tue and Thu 8:30–20:30, Wed 8:30–21:30 | 8:30–16:30 | 9:00–12:00 | closed |
| Stanley Park | 9:00–22:00 | 9:00–22:00 | 8:00–17:00 | 9:00–17:00 |
| Victoria Hills | 9:00–21:00 | 9:00–21:00 | 9:00–20:00 | closed |
| Williamsburg | 9:00–21:00 | 9:00–18:00 | 9:00–16:30 | 9:00–15:30 |

Victoria Hills is closed from 14 December 2026 to 3 January 2027 inclusive. Chandler Mowat has interior work planned for February and March 2027. No full closure is stated, so its hours stay unchanged and a notice hangs on the door. On an Ontario statutory holiday with no posted exception, every centre is closed, which is chosen. Take the holidays from `src/things/game-clock/calendar.ts`. The Civic Holiday is only an observance there, so centres keep regular hours on it. This is also chosen.

### Rooms

Names and capacities are observed on the city pages. Room positions are unknown unless the interior section gives a source.

| Centre | Rooms and capacity in people |
|---|---|
| Breithaupt | 201, 202 and 205 (15 each), 109 (35), 207 (75), gymnasium (300), indoor pool, solarium |
| Bridgeport | Room 1 (180), Room 2 (20), Room 3 (50); no gymnasium is listed |
| Centreville Chicopee | Room 1 (15), Room 2 (50), Room 3 (not stated), gymnasium (160), lounge |
| Chandler Mowat | One (20), Two (16), Three (20), Four (18), gymnasium (235), kitchen (9) |
| Country Hills | One (30), Two (30), double gymnasium (300), half gymnasium (175) |
| Doon Pioneer Park | One (45), Two (20), Three (35), multi-purpose (200), gymnasium (300) |
| Downtown | Gym One (150), Gym Two (200), both (400), Workshop (15), Senior Day Program Room 1 (40), Charles Street Room (40), Multipurpose A and B (30 each, 80 combined), Upstairs Kitchen (6), Preschool (25), Youth (30) |
| Forest Heights | One (20), Two (60), Three (20), Four (40), gymnasium (200), kitchen (5) |
| Huron | Room One (20), gymnasium (100), entrance shared with EarlyON |
| Kingsdale | One (60), Two to Four (30 each), Five (25), gymnasium (235), kitchen (5) |
| Mill Courtland | Gymnasium, two earlier program rooms, multi-purpose room, recording studio, office, meeting room; capacities not stated |
| Rockway | King Street (20), Games (14), Boardroom (10), Program (12), Multipurpose (30), Heritage (50), Meeting (60), Auditorium (100), Patio (90), billiards; it has no gymnasium |
| Stanley Park | One (20), Two (20), Dance (40), kitchen (12), gymnasium as one, two or three courts (125, 350, 450) |
| Victoria Hills | One and Two (10 each), Three (25), single gymnasiums A, C and D (125 each), C and D together (250), B dance (40), kitchen (6) |
| Williamsburg | Two gymnasiums, four program rooms (35 to 200), Williamsburg Gallery |

A room with no stated capacity counts as 20 people for scheduling, a chosen figure that is common in the table. The record keeps the capacity as unknown.

### Exteriors

Build each centre from its outline, one facade bay at a time. Wall corners must lie within 0.10 metres of the outline. Where a photograph shows a canopy beyond the outline, add the canopy and leave the wall on the outline.

Heights below are inferred by eye from the header photographs, using a door leaf of 2.134 metres as the scale. That leaf height is chosen as a common commercial size. The builder must measure each photograph again, and a result more than 0.30 metres different replaces the table value.

| Centre | What the photographs show | Heights in metres |
|---|---|---|
| Breithaupt | Dark red brick with a raised brick pattern, white capital letters in two lines, flat dark canopy on white posts, sloped solar panels, ivy, bicycle hoops | entrance wall 7.5 |
| Bridgeport | Low shingle roof, red panels around a white name band, pale yellow textured block, five black bollards with white bands | eave 3.0, ridge 5.0 |
| Centreville Chicopee | Mixed red and dark brick, deep beige fascia, mural of faces, brick paving | parapet 4.2 |
| Chandler Mowat | White upper wall, dark grey lower panels, tall narrow windows, recessed glazed entrance, black "222" plate | parapet 5.0 |
| Country Hills | Red brick with pale block panels, angled window heads, brown shingle gables, brick sign with changeable letters | eave 3.2, ridge 7.0 |
| Doon Pioneer Park | Grey metal upper walls, orange-brown band, long dark glazing, splash pad in front | low roof 4.5, tall block 8.0 |
| Downtown | Red brick, long flat metal canopy on paired steel posts, glass block, steps and rail, three flags, yellow and red bollards | entrance block 8.0, highest part 12.0 |
| Forest Heights | Curved beige drum with banded glazing, white entrance box, red brick over grey split-face block, curved metal roof behind | wall 5.5, curved roof 9.5 |
| Huron | Silver panels, green and clear glazed entrance, grey brick school block behind, black post sign | centre 4.3, school block 8.5 |
| Kingsdale | White A-frame roof, grey sloping frames on concrete feet, wood underside, white and grey gable wall | ridge 12.0 |
| Mill Courtland | Buff brick with stone bands, dark gabled porch with "216"; addition in grey and turquoise panels over dark brick | porch ridge 5.0, main ridge 8.5, addition 4.8 |
| Rockway | Red brick, flat dark canopy, coloured mural on the upper wall, name sign above the door, post sign and flagpole | low part 3.6, upper part 7.2 |
| Stanley Park | Dark brown brick, tall glazed box, sloping wood-lined roof, black name panel, flagpole | glazed box 7.5, wings 5.0 |
| Victoria Hills | Wide brown shingle roof, beige wall over a red brick base, white letters on the fascia, raised block with high windows | eave 2.9, raised block 7.0 |
| Williamsburg | Red brick, pale stone fins, dark metal canopy rising to a point, silver columns on concrete bases, curtain wall | point 7.5, low end 5.0 |

At Kingsdale the entrance gable faces south. This is inferred from sunlight on both the gable and the long side in the photograph, and it agrees with the register's inferred entrance at (6722.1, 4526.3). At Williamsburg the canopy point is provisionally at the southeast corner of the outline, near (3259.3, 8290.6), because the school joins the northwest side. Every other elevation is matched to the outline by its corner sequence and nearby streets. If two matches remain possible, mark the side as inferred and print the choice in the build report.

Unphotographed walls use the same wall material, base height and roof edge as the nearest photographed wall of that building. They get no invented door, mural or sign. A blank wall longer than 16 metres keeps its joints and has one downpipe for each 16 metres. That interval is chosen.

Mill Courtland's outline was edited on 2 September 2026, near the end of the expansion. Its earlier floor area and the addition make 1,064.59 m², but its footprint is 1,005 m². The builder must compare the corners with the photograph of the addition and record whether the addition is inside the outline.

### Interiors

Evidence limits, doors and room plates use the values in `design/specs/landmark-interior-standard.md`. That standard is only a spec today, so its commands and audit do not exist and it must not be listed in `requires`. This item keeps one plan for each centre at `tools/things/kitchener-community-centres/interior/PLACE/plan.json`. Milestone 4 delivers `check.mjs plan PLACE`, which tests the limits below. The standard's audit replaces that command once it is installed and accepts a place.

`buildInterior` in `src/interiors.ts` is a fixed list of building tests, and a building without a match gets the generic `academic` room. Milestone 4 adds a branch there for this item's buildings and a `Layout` with `b.visit` in `plan.layouts`.

**Williamsburg** has class B evidence, with a position limit of 0.25 metres. Fit the plan to photographs 02 to 06 and the outline. Use the 2.134 metre door, 400 by 200 millimetre block faces and a 3.048 metre basketball rim as three separate scales. The block size and rim height are chosen as the normal nominal sizes. Accept a dimension when at least two scales agree within 0.25 metres. The fit also needs the standard's control points: at least 4, not on one line, with the widest pair at least 60 percent of the longest footprint side, and no point more than 0.50 metres out. A room that fails these tests closes. The plan contains:

- the entrance vestibule and the high lobby with upper windows, crossed linear lights and a large ceiling fan
- the angled reception desk with a low section, wood surround, hanging lights and a patterned metal screen above
- the lounge with teal three-seat sofas, cream armchairs, small wood tables, and two children's tables with stools
- the two rooms whose doors are in the wood frame beside the desk
- the gymnasium with dark-framed lobby windows, grey folding partitions, hanging hoops, wall pads, coloured court lines and acoustic block
- the dance room with two mirrored walls, wooden bars, large windows and a short cupboard run
- closed doors for every other room.

**Mill Courtland** has class B evidence for its photographed rooms. The plan contains the porch entrance, public lounge, corridor with its 2018 mural and wall directory, children's corner, craft room and multi-purpose room. The lounge is 6.5 by 4.2 metres and 7.2 metres high. The multi-purpose room is about 2,700 square feet, which is 250.8 m². The recording studio, office, meeting room and gymnasium stay behind closed doors.

**The other 13** have no floor plan or dated interior photographs in the sources above. Build an entrance vestibule 1.50 metres deep, the part of the lobby that can be seen through the entrance glass, and closed doors. Mark that geometry inferred. The clerk works at a small desk inside this visible lobby edge, also marked inferred, and the player can reach its public side. Nothing beyond it is walkable.

A centre moves to a full interior when it gains a floor plan, a posted fire-exit plan or dated photographs that cover its rooms. The build report names the missing rooms.

### The front desk

Pressing E within 1.6 metres of the desk's public side starts a conversation with the clerk. The distance is chosen. The desk registers its own offer with `interaction-arbitration` at priority 150, the value counter service already uses. That beats an ordinary resident talk offer (100) and loses to a door (160), but a target aimed at directly always ranks first.

The conversation uses the existing `Connections.talk`, which accepts only somebody in `crowd.selected`, with a numeric city ID, within 3.0 metres. The ordinary talk offer needs the player within 2.4 metres and facing that person. The clerk stands 1.0 to 1.2 metres behind the desk's public side, so at 1.5 metres from the desk only the desk offer works, and at 1.7 metres neither does. `talk` cannot take extra choices today. Milestone 6 adds an optional hook, `offerDesk(resident)`, that returns the choices below for this item's clerk on duty and nothing for anybody else. The clerk can tell the player about today's sessions, say whether a room is free now, and take a room request. Prices, payment and online accounts belong to `recreation-registration-site`. Until that item exists, the clerk explains that paid bookings are made online or by phone and gives the centre's number.

One person is served at a time. The queue starts 0.90 metres behind the served person and has four places 0.80 metres apart, so it is 3.30 metres long (0.90 + 3 × 0.80). The spacing is chosen. A fifth person waits by the noticeboard. A lobby less than 4.0 metres deep keeps one waiting place, because the full queue would block its door.

A conversation ends if the player moves more than 3.0 metres from the clerk, which is the game's existing limit. It also ends if the clerk is hurt, the desk breaks or the centre closes. An unfinished request makes no booking.

### Programmes and bookings

Only one session time is observed: pickleball at Downtown on Fridays from 12:00 to 14:30, from 4 September to 18 December 2026, read in a search summary. It is a dated extra session. The times below are chosen to show the uses named in the wishlist, and the data marks them as chosen.

| Session | Days | Time | Room |
|---|---|---|---|
| Seniors' social | Monday to Friday | 10:00–11:30 | smallest room with at least 20 places |
| Preschool play | Tuesday, Thursday | 9:30–10:30 | second-smallest such room |
| Drop-in gymnasium | Monday, Wednesday | 12:00–13:00 | gymnasium, at the 13 centres that have one |
| After-school children | Monday to Friday | 15:45–17:15 | gymnasium, or the largest room |
| Neighbourhood association | Tuesday, Thursday | 18:30–20:00 | smallest room with at least 20 places |
| Family time | Saturday | 10:30–12:00 | gymnasium, or the largest room |
| Family time | Sunday | 14:00–15:00 | gymnasium, or the largest room |

A session runs only if it starts at least 15 minutes after opening and ends at least 15 minutes before closing. If the association session does not fit, it starts 105 minutes before closing instead. Applied to the regular hours, this gives 249 sessions a week: 75 seniors, 30 preschool, 26 drop-in, 69 after-school, 30 association and 19 family.

When two rooms have the same capacity, the first in the rooms table is used. Kitchens, patios, pools, solariums, lounges, galleries and combined rooms are never chosen for a session. A gymnasium session uses the first single gymnasium.

A day's sessions are a pure function of centre, date and the hours record. The item works them out in `update` from the clock, and reports a start or an end when the result changes. It does not use `events-calendar`, because that catalogue is fixed in code and its calls can only change events already in it. One faulty listener must not stop the rest. A listener that takes more than 1 millisecond, a chosen limit that is not timed, is reported in the console.

A player's booking uses the same time rules and cannot overlap another in the same room. A divided gymnasium cannot be booked as a whole and as a part at the same time.

Attendance = max(4, min(30, floor(capacity × fill))). Fill is a repeatable random value from 0.30 to 0.80, seeded by centre, session and date. These limits are chosen to give a visible group without a crowd. A room for 20 gets 6 to 16 people. A room for fewer than 4 is never scheduled. Each person arrives between 10 minutes before and 2 minutes after the start, and leaves within 8 minutes of the end.

At most 24 people from this item are drawn at once: 1 clerk, 3 people in the lobby and 20 in the nearest visible session. This is chosen to leave room for people outside. The game draws at most 43 residents on the laptop and 26 on the phone, less any reserved places, and everyone shares that total. On the phone the limit is therefore 16: 1 clerk, 3 in the lobby and 12 in the session, also chosen. The others exist only as this item's attendance count. `offscreen-city-simulation` cannot hold them, because it handles only service vehicles.

`Crowd.find` in `src/crowd.ts` rebuilds the nearby list every 0.228 seconds. Its room patrons have no hours and do not move, so they do not suit this item. Milestone 6 uses `crowd.guests`, an optional function that returns extra residents before ranking. `personal-records` describes it, but it does not exist. The first item to ship adds it, and later items share it. A guest already in view ranks ahead of one not yet seen.

Each clerk and attendee is a lasting resident from `residents.role`, bound with `residents.alias` to a number from 9,200,000,000 + centre index × 1,000 + slot. That block is chosen, and the builder must confirm that it is free. Each centre keeps a roster of one clerk and 30 people for each kind of session, made when the centre first loads, so the same people return each week.

Two kinds of body do not exist yet. `residents.role` gives school residents ages 5 to 17 and everybody else 18 to 65, and `src/people.ts` has no child size. Milestone 6 adds a `retired` duty with ages 66 to 85, chosen, but older bodies and gaits belong to `elderly-bodies-and-gait`, and children's bodies to `children-and-toddlers`. Until those items exist, seniors use the ordinary adult body. Children are counted but not drawn, and only the adults with them appear, at one adult for every three children, also chosen. A child must never be drawn as a small adult.

Someone already seen is never removed while visible. They leave through a door before their place goes to another person. At a centre without a full interior, attendees walk through the lobby edge to a closed door that opens for them and shuts behind them. The space behind that door is a dark 1.5 metre pocket, and the player is stopped at the door.

A program room unlocks 10 minutes before its session and locks when the last person leaves. The outside door opens at the posted time, and new entry stops at closing time. Lobby lights drop to 20 percent 10 minutes after closing. This level is chosen.

### Limits on drawing and loading

One pool covers the outside and inside of the nearest centre: 8 bays at full detail, 16 at middle detail and 32 at distant detail. Its largest use is 8 × 32,000 + 16 × 8,000 + 32 × 2,000 = 448,000 triangles and 8 × 16 + 16 × 8 + 32 × 4 = 384 draws. These ceilings come from the asset pipeline's section limits, and no centre has been measured. Huron has the most outside bays. Its 45 bays use 426,000 triangles and 340 draws, which leaves 11 distant bays for its lobby edge. Signs, furniture and door parts count inside the bay that holds them. People do not count here.

Shared materials use 6,991,040 bytes. Each centre may add two sets of three 2,048 pixel maps for murals, signs and unique cladding, stored as BC7 or ASTC 4×4, which is 2 × 16.777296 = 33.554592 MB. Two centres can be in memory during fast travel, so the limit is 67.109184 MB.

Interiors are requested by 74 metres and ready by 60 metres, the `prepare` and `required` distances that `level-of-detail` uses for a registered opening. The present room loader uses 42 metres for an ordinary building (32 on the phone) and 74 metres for one on its fixed glazed list (60 on the phone). It cannot split one building's load. Milestone 4 adds these buildings to that list and splits their preparation, with at most 4 milliseconds of main-thread work in one frame. That limit is chosen and not timed, so the builder must first measure one unsplit Williamsburg load.

The limits below are the project's chosen ceilings in `performance-budget`, not measurements at these centres. The complete game must stay within 20 milliseconds at the 95th percentile, 50 milliseconds for any frame, 1,500 draws, 5,000,000 triangles and 2,048 MiB on the laptop. The phone limits are 35 milliseconds, 70 milliseconds, 1,200 draws, 4,000,000 triangles and 1,536 MiB.

## States and edge cases

- **Open:** the public outside door works, the lobby is lit and sessions follow the sheet.
- **Closing:** from 15 minutes before closing, the clerk tells people in the lobby.
- **Closed:** the outside door is locked from outside. Everyone inside can still leave through any exit, and the player is never teleported. After 10 minutes a staff member asks a remaining player to leave. Trespass rules pass to `building-access-and-locks` when that exists.
- **Temporary closure:** the door notice shows the closure dates and no attendees are created. Victoria Hills uses this state on 24 December 2026.
- **Hours change during play:** a new schedule applies at the next local midnight. An emergency closure uses the register's `change` call with a `close` operation. Its producer must be the place's own ID, and its expected value the register's current change count. A stale count returns `invalid` and closes nothing, so when several centres close together, read the count again before each call. New entry stops at once, and people inside leave.
- **Clock jump, save and reload:** work out the state from the clock and do not replay missed arrivals. A session under way returns with people in their places before the room becomes visible.
- **Late loading:** each request carries the centre name and a request number. A result for a centre that the player left, or for an older request, is released and never shown. The outside door stays locked until its floor and collision are ready.
- **Load failure:** the exterior stays and the inner door is locked. Retry after 5 seconds, then after 30 seconds, then when the player leaves and returns. These intervals are chosen. The loader must catch the error itself. An error thrown from `setup` stops every feature and the map, and one thrown from `update` removes this item and everything that requires it. `setup` therefore downloads nothing that may fail.
- **Missing dependency:** a missing or misspelled ID in `requires` also stops every feature, so list only installed items. Without this item's own plan check passing, a centre keeps its visible lobby edge. If no clerk body is available, a "back soon" card stands on the desk. Without `art-reference-set`, approval is recorded as unavailable, and dated side-by-side images are kept for a person to review.
- **Cancelled booking:** remove it, relock the room when empty and send anyone still travelling home. A programme sheet in view changes only when a staff member replaces it.
- **Fire alarm or power loss:** exit doors open from inside. People leave by the nearest unblocked exit. Lights fall to emergency fittings and wall screens turn off.
- **Damage:** walls, panels, glazing, signs, desk and furniture are separate parts with their own materials. Tempered panes break at 20 damage points and drywall faces at 50. A broken window lets sound, weather and people through its real opening. These follow from the `tempered` (5 times) and `drywall` (2 times) profiles in `src/things/damage-model/parts.ts`, where a part has 100 points. There is no timber profile, and the `wood` profile breaks after 100 damage points and burns. Register Kingsdale's laminated frames and all main structure as `masonry`, which takes a quarter of the damage, with `removable: false`, so even a broken part keeps blocking. This is chosen. An unknown profile name only prints a warning and becomes masonry.
- **Collisions:** when a vehicle hits a bollard, column or wall, both bodies receive the impact through the damage model. A person pushes a door only when it is unlocked. A door stops against a body and never passes through it.
- **Sound and sight:** a closed door or wall blocks sight and reduces sound. Lobby glass passes sight and reduces sound. An open door passes both.
- **Blocked entrance:** people try another public entrance, then wait outside for up to 5 minutes, then leave. This wait is chosen.
- **Accessible route:** at least one public entrance to each centre has no step. Downtown's ramp is inferred from a railing in its photograph. Mill Courtland has the switchback ramp from Stirling Avenue.

## Interfaces

Runtime code lives in `src/things/kitchener-community-centres/`, tools in `tools/things/kitchener-community-centres/` and built assets in `public/assets/things/kitchener-community-centres/`.

The item provides one service, `communityCentres`:

- `get(place)` returns the address, hours source, rooms, evidence class and interior state (`full` or `edge`).
- `sessions(place, date)` returns the day's sessions, each with its room, start, end, attendance and whether the time is observed or chosen.
- `book(place, room, start, end, person)` returns a booking number or one reason: `closed`, `busy`, `too-short`, `outside-hours` or `unknown-room`. The shortest booking is 30 minutes, which is chosen.
- `cancel(number)` can be repeated safely.
- `seats(place, room)`, `desk(place)` and `door(place, room)` give other items their positions.
- `subscribe(listener)` reports opening, closing, session start, session end and booking changes.

An unknown place or kind in any call throws an error that names it. Bookings are saved through the feature's own `version`, `accepts` and `save`, as rows of number, place, room, date, start, end and person. Rows that ended over 7 days ago are dropped, which is chosen to keep the save small. Sessions and attendance are worked out again and never saved.

It uses these installed features, which are the only ones it may list in `requires`:

- `landmark-register` for identity, hours, entrances and access
- `placement-data` for a building family and a fixture family, registered under this item
- `asset-pipeline` for Blender scripts and exported models
- `material-library` for brick, block, metal, glass, wood and fabric
- `level-of-detail` for bays and openings
- `sign-face-generator` for wall names, door hours, room plates and programme sheets
- `game-clock` for time and holidays, and `resident-model` for the clerk and attendees
- `door-handling`, `interaction-arbitration`, `navigation` and `damage-model` for physical use.

The build finds the feature by its `thing.ts` file, so no catalogue is edited. These connections need changes to existing files, each delivered by the milestone shown:

| File | Change | Milestone |
|---|---|---:|
| `tools/things/landmark-register/city.mjs`, `import.mjs`, `city.json` | The importer extensions below | 1 |
| `src/things/sign-face-generator/owners.ts` | Its `Content` list of owners is closed and has no community centre. Add this item as an owner for all four kinds of sign | 2 |
| `src/interiors.ts`, `src/layout.ts` | A building branch, a `Layout` and the glazed list | 4 |
| `src/crowd.ts` | The optional `crowd.guests` function, unless another item has added it | 6 |
| `src/connections.ts` | The optional `offerDesk` hook | 6 |
| `src/things/resident-model/index.ts` | The `retired` duty | 6 |

Doors are bound through the `door-handling` providers with one key per leaf. Its promise rejects if a key is wrong, so check for that before the entrance is used. `navigation` has no rule for staff-only zones; use a gate that reads the register's `access`.

### Register changes

These changes start in `tools/things/landmark-register/city.json` and are rebuilt through its `import.mjs`. Existing identifiers do not change, so saved values that name them remain valid. The importer cannot express most of the table today, so Milestone 1 first extends `city.mjs`:

- `expand()` makes exactly one part for each row. Add an optional list of extra parts, so that Centreville and Mill Courtland can keep their grounds and gain a building.
- `hours()` always writes an empty `exceptions` object. Add an optional `exceptions` object to a row, with `[]` for each closed date. Victoria Hills needs 21 dates. Write statutory holidays as dates too, for 2026 and 2027, which is a chosen span. The build must fail when the current year is not covered.
- `policy()` gives a leisure place open grounds at all hours, with no role and no staff zone. Downtown, Country Hills, Chandler Mowat, Mill Courtland and Stanley Park are in that state. The other nine present records are offices with weekday hours of 9:00 to 16:00, or their OpenStreetMap hours. Add a community centre policy with a public zone, a `staff` zone and a `receptionist` role, because `attach` refuses a role or zone that the record lacks.

| Record | Change |
|---|---|
| All 15 | Use the city-page hours and add the dated closures. They replace inferred hours, and also the older OpenStreetMap hours that Breithaupt and Kingsdale have now |
| `site-way-144104988` Centreville | Add building 2033722 as a part; the current point is on the grounds, 82 metres from the building's centre |
| `site-way-165213937` Mill Courtland | Add building 2025281 as a part; the current point is 127 metres from the building's centre |
| `site-node-6119368070` Williamsburg | Move from 1187 Fischer-Hallman Road to outline 2177641 at 200 Rosenberg Way |
| New record, `site-huron-community-centre` | Add a place that shares building 2154451 with `site-building-2154451`, Oak Creek Public School. The importer already lets two places share a building. The school record keeps its own hours, teacher role and conditional access |
| `site-way-67791236` Rockway | Add this item beside `rockway-gardens-and-centre`, which keeps the gardens |
| `site-way-261011478` Freedom | Delete the row and its entry in the `crosswalk`, because no other item uses it |

Today `forItem('kitchener-community-centres')` returns 14 records, including Freedom but not Rockway or Huron. Afterwards it returns 14 − 1 + 2 = 15.

`city.test.mjs` compares the rows, records and placements with the `crosswalk` in `city.json`, so change the rows and the `crosswalk` together. The number of rows stays at 2,185. The test's counts of 247 places, 422 links and 416 sources come from the wishlist and do not change. It also compares every rebuilt byte, so commit the rebuilt output. `register.test.mjs` and `operations.test.mjs` must pass unchanged. A saved history entry for the old Williamsburg site moves with its identifier. A saved player position at the old site stays where it was.

### Shared places

Of the items named below, only specs exist for `tabletop-and-bar-games-equipment`, `gym-equipment` and `sports-equipment-physics`. The other five have neither a spec nor code. Until an owner is installed, its door stays locked and its space stays empty and unseen.

- `kitchener-arenas-and-pools` owns the Wilson outdoor pool beside Kingsdale, building 2033597 at 78 Wilson Avenue, and the outdoor rinks. This item keeps the path between Kingsdale and that pool clear.
- `public-swimming-pools` owns the Breithaupt pool tanks, deck, water and change rooms. This item supplies the outer walls, the door and the space.
- `kpl-community-branches` owns the library interior at Doon Pioneer Park. This item builds the shared shell and a separate library door state.
- `elementary-schools` owns the Oak Creek and Holy Trinity interiors. This item builds Huron's shared shell once.
- `kitchener-fire-stations` owns the vehicle bays, doors and interior at Forest Heights. This item builds that shared shell once.
- `tabletop-and-bar-games-equipment` places tables in community centres and counts 17 register records: the 14 now under this item and 3 in Waterloo. With this item's corrected 15 places it counts 18. Its 36 folding tables (16 × 2 + 4) then become 38 (17 × 2 + 4). Its owner must make that change.
- `gym-equipment` and `sports-equipment-physics` own moving gymnasium equipment and balls. This item supplies hoop, wall pad and court-line positions.

## Coverage

| Wishlist words | Where covered |
|---|---|
| Breithaupt "with its indoor pool" | Shell and rooms here; pool interior by `public-swimming-pools` |
| Bridgeport, Centreville Chicopee, Chandler Mowat, Country Hills, Downtown, Forest Heights, Rockway, Stanley Park, Victoria Hills | Exterior, visible lobby edge, desk and sessions here |
| Doon Pioneer Park "with its library branch" | Centre and shared shell here; library interior by `kpl-community-branches` |
| Huron | New centre part here; school interior by `elementary-schools` |
| Kingsdale "with its outdoor pool" | Centre here; pool by `kitchener-arenas-and-pools` |
| Mill Courtland, Williamsburg | Exterior and photographed interior here |
| "Southwest" | It is a library, owned by `kpl-community-branches` |
| "each with gyms" | The city pages support 13; Rockway and Bridgeport list none, so none is invented |
| "program rooms and front desks" | Every room is recorded; photographed rooms are built at two centres; every centre has a desk |
| Seniors, children and associations "all day" | 249 regular sessions each week and player bookings |

The exterior goal covers all 379 bays. The remaining gap is evidence for the closed rooms, which the build report must not call finished.

All 15 places lie outside the current map. The player is kept inside a circle of about 1,300 metres around (−21, 31) by `insideWorld` in `src/geo.ts`, with a small extension at the park, and ground cover ends 1,792 metres from the origin. The nearest centre, Victoria Hills, is about 3,270 metres from the origin. Each centre appears in the normal game when its Kitchener map cell is added, and no installed feature provides those cells today.

Until then, Milestone 1 delivers a separate inspection page, `tools/things/kitchener-community-centres/inspect.mjs`. It starts the game's own renderer, feature host, clock, doors, interaction and player walker, and loads the production records at their actual coordinates. It uses surveyed ground for one site, and replaces `insideWorld` with a circle of 200 metres around that centre. The crowd's paths and encounters import `insideWorld` directly, so the boundary must become a setting that they read. How much of `src/main.ts` can be reused is not known. The builder must first prove it by walking at Kingsdale.

## Art direction

Each building should be recognisable from its shape before its sign can be read. Keep the differences listed in the exteriors table, such as Kingsdale's steep white roof and Forest Heights' beige drum.

Use physical joints and depth. Brick is 190 by 57 millimetres with 10 millimetre joints. Metal panels have visible gaps and folded edges. Wall letters stand off the wall and cast shadows. Glass shows the lobby behind it by day and night. Dirt gathers under sills, along the ground and below downpipes. Of the surfaces, about 20 percent look new, 65 percent used and 15 percent worn. Williamsburg and Mill Courtland, both recently opened, use the new end of this range.

Williamsburg is pale cream block, warm wood, teal seats and dark purple-grey window frames. Mill Courtland is white block, yellow doors, navy frames and a ceiling of black baffles with bands of orange, gold, green and turquoise.

Signs use the words and letter shapes in the photographs at their actual size. Room plates are 200 by 150 millimetres. Programme sheets are letter-size paper, 216 by 279 millimetres, and can be read by walking up to them. There are no floating labels.

Murals are original paintings that match the size, place and main colours of the photographed mural. Do not copy an artist's work without permission. Leave out the artworks proposed for Mill Courtland, because no source shows them installed.

The approved comparison image would come from `art-reference-set`, which is not installed. Until then, compare Kingsdale with its city photograph and Williamsburg with Tambro photographs 01 and 02. Record the comparison as awaiting approval.

Reduced detail must be invisible. At each change of detail, a paired image against full detail may differ by at most 1 of 255 in any colour channel of any pixel. If a pair fails, increase the change distance or geometry. Do not use a fade to hide it.

## Milestones

```json
[
  {
    "title": "Correct the records and open the inspection page for all 15 centres",
    "goal": "Extend the register importer, correct the 15 records and their hours, and deliver the inspection page and probe that show each surveyed footprint at its actual coordinates and let the player walk there."
  },
  {
    "title": "Build the Kingsdale exterior as the quality standard",
    "goal": "Deliver the complete Kingsdale building with its A-frame roof, frames, glazing, visible lobby edge, sign, collision and every detail level, and match it to the dated photograph."
  },
  {
    "title": "Build the Williamsburg and Mill Courtland exteriors",
    "goal": "Deliver both recent buildings on their outlines, including the pointed canopy, gabled porch, coloured addition, signs, working entrances and accessible routes."
  },
  {
    "title": "Open the photographed rooms at Williamsburg",
    "goal": "Fit the plan to the photographs and let the player walk through the lobby, two program rooms, gymnasium and dance room, with every unproven room closed."
  },
  {
    "title": "Open the photographed rooms at Mill Courtland",
    "goal": "Fit the plan to the photographs and let the player walk through the lounge, corridor, children's corner, craft room and multi-purpose room."
  },
  {
    "title": "Run front desks, bookings and the weekly programme",
    "goal": "Add the guest and desk hooks, the clerk, queue, programme sheets, room bookings and scheduled seniors, children and association groups, following posted hours and closures."
  },
  {
    "title": "Complete the seven brick and shingle centres",
    "goal": "Deliver the exteriors and visible lobby edges of Breithaupt, Centreville Chicopee, Country Hills, Downtown, Rockway, Stanley Park and Victoria Hills."
  },
  {
    "title": "Finish the remaining five centres and verify the whole set",
    "goal": "Deliver Bridgeport, Chandler Mowat, Doon Pioneer Park, Forest Heights and Huron, then verify all 15 places, 379 bays, shared shells, loading and speed."
  }
]
```

## Acceptance checks

**What exists now.** None of these checks has been run, and none can pass today. The register, its tests, the capture harness and the game clock exist. The 15 exteriors, the inspection page, the probe and the changes listed under Interfaces do not. The capture harness cannot be used at a centre: `tools/things/capture-harness/schema.mjs` refuses any player pose outside `insideWorld`, and all 15 centres are outside.

**Shared setup.** Checks 2 to 21 run on Milestone 1's inspection page, on Ralph in Chrome with Metal, at 1,280 by 720, with a 56 degree vertical field of view. Check 22 uses the capture harness in the normal game. Unless a check says otherwise, use Wednesday 13 January 2027 at 12:00 local time, `Clear` sky and seed 1. The page sets the date through the `game-clock` service, because replacing `Date.now` alone does not.

Positions are east, eye height, south. Eye height is above the ground at the camera, so the page adds the surveyed ground height and records the sum, which a later harness case needs because its fixed cameras use world height. The positions were checked only against the outlines, and the outside ones are at least 22 metres from the walls. If terrain, a tree or a car blocks a view, move along the same sight line and record the new position.

**The probe.** Milestone 1 adds `centre-probe`. It provides `open(place)`, `inspect(place)`, `move(object, path)`, `clock(time)`, `skip(time)`, `detail(level)`, `hit(part, points)`, `fail(kind)`, `delay(ms)`, `release()` and `counters()`. An unknown argument throws. `clock` pins an instant, and `skip` lets time run on from a new instant. `hit` calls the damage model's `applyBatch`. `fail` and `delay` act inside this item's loader. Its events are `centre-ready`, `interior-ready`, `session-started`, `session-ended` and `released`. The harness accepts only lower-case names with hyphens, so the same probe can be registered with `registerCapture` when a Kitchener cell exists. Every capture waits for game, fonts, terrain and pose, plus the event named in the check. Timing checks run with an unpinned clock.

1. **Milestone 1, records.** Run `node tools/things/kitchener-community-centres/check.mjs records`. It must report 15 centres, 15 different outline numbers, 15 different map cells, 379 bays, and a total area within 1 m² of 27,089 m². It must report no centre called Southwest, `forItem('kitchener-community-centres')` with 15 records, 21 closed dates for Victoria Hills, and a role and staff zone at every centre. The three register tests must pass.
2. **Milestone 1, normal view.** Open each centre on the inspection page. Put the camera 90 metres south of the centre point in the table at 12 metres high, yaw 0, pitch 0.100, which is about arctangent((12 − 3) / 90). Wait for `centre-ready`. The surveyed footprint must be in the picture at all 15 places. `inspect` must report every corner within 0.10 metres of the city outline.
3. **Milestone 1, hours.** Set the clock to Sunday 17 January 2027 at 14:00. Exactly 7 centres must be open: Breithaupt, Centreville Chicopee, Country Hills, Doon Pioneer Park, Kingsdale, Stanley Park and Williamsburg. At 15:30 Williamsburg must close and leave 6 open. On Thursday 24 December 2026 at 12:00, Victoria Hills must be closed, while Thursday 14 January 2027 at 12:00 has it open. On Friday 1 January 2027 at 12:00, no centre may be open. As the edge case, call `inspect` with an unknown place. It must throw an error that names it.
4. **Milestone 2, player view.** At Kingsdale, use (6728.0, 1.7, 4552.0), yaw 0.307, pitch −0.150. The aim point is the south gable at (6720.5, 4528.3), 24.9 metres away. Wait for `centre-ready`. The white roof edge, wood underside, grey frames, concrete feet, two-tone gable wall and three-line name must all be visible and match the city photograph. No surface may flicker or have an open gap.
5. **Milestone 2, wide view.** Use (6760.0, 10.0, 4540.0), yaw 0.536, pitch 0.100. Capture at noon, then at 22:00 with the `Rain` sky, because the game has no light rain setting. The long roof must meet the sloping frames along the east side. At night the lobby must be visible at 20 percent of its daytime light.
6. **Milestone 2, detail.** At both Kingsdale cameras, capture the normal selection and forced full detail with the same clock and seed. Move the camera back in 10 metre steps from 25 to 125 metres, giving 11 pairs for each camera. No colour channel of any pixel may differ by more than 1 of 255. The counters must show at most 386,000 triangles and 260 draws, the limits for its 25 bays.
7. **Milestone 2, damage.** Stand at (6728.0, 1.7, 4552.0) and run the probe's 20-point hit on one tempered entrance pane. That pane must break, its neighbours must stay, and a person and sound must be able to pass through the gap. Repeat with 19 points on a new pane. It must stay whole, with 5 of its 100 points left. Then hit one laminated frame five times with 20 points. As masonry it must keep 75 points and must still block the player.
8. **Milestone 3, player views.** At Williamsburg, use (3290.0, 1.7, 8325.0), yaw 0.833, pitch −0.030, which is 72.3 metres from the centre point. The dark canopy point, silver columns, concrete bases, brick, stone fin, curtain wall and city sign must match photograph 01. At Mill Courtland, use (4465.0, 1.7, 3475.0), yaw 2.312, pitch −0.050, which looks southwest. This is provisionally the porch side. If the build report places the porch elsewhere, use its recorded 24 metre view. The porch, "216", stone bands and grey name panel must match the architect's photograph.
9. **Milestone 3, access.** Walk from the pavement or parking edge to a public door at both centres without jumping. The accessible route may have no step above 13 millimetres and no slope above 6 percent, which is the limit in the interior standard. At closing time, a person outside cannot enter and a person inside can leave.
10. **Milestone 4, lobby view.** At Williamsburg on Wednesday 13 January 2027 at 12:15, use the provisional position (3252.0, 1.7, 8284.0), yaw 1.110, pitch 0. This point is inside the outline, 5.6 metres from the nearest outside wall, and faces the outline's centre, 17.3 metres away. Wait for `interior-ready`. If the fitted plan puts a wall here, use the `lobby` pose recorded in that plan. The desk, screen, wood door frame, teal seats, crossed lights and dark gymnasium windows must match photograph 02.
11. **Milestone 4, route and evidence.** Walk from the outside door to the desk, both program rooms, gymnasium and dance room, then leave. Run `check.mjs plan williamsburg`, which this milestone delivers. If the interior standard is installed by then, run its audit as well. Every fitted wall must be within 0.25 metres of its evidence, rooms and walls must cover at least 99.5 percent of the floor, and every unproven room must be closed. From the lobby, a test ball that the probe moves across the gymnasium must be visible through the glass, because attendees arrive only in Milestone 6.
12. **Milestone 4, slow and failed loading.** Delay the interior by 10 seconds, approach the Williamsburg door, then leave before it finishes. The late result must be released, the memory counter must return to its value before the approach, and no room may appear. Then make loading fail with the probe's `fail`, not by blocking the network. The rest of the game must keep running. The inner door must stay locked, and retries must occur 5 and 30 seconds after each failed attempt ends, within 0.1 seconds.
13. **Milestone 5, inside view.** At Mill Courtland on Wednesday 13 January 2027 at 12:15, use the `lounge` and `multi-purpose` poses recorded in the fitted plan. The lounge must measure 6.5 by 4.2 by 7.2 metres, each within 0.25 metres. The multi-purpose room must have a floor area within 5 percent of 250.8 m², which is 238.3 to 263.3 m². The coloured ceiling baffles, yellow doors and navy frames must match the architect's photographs. The studio, office, meeting room and gymnasium must be closed.
14. **Milestone 6, a full day.** At Williamsburg on Tuesday 12 January 2027, use seed 1 and these windows: 8:55–9:05, 9:20–9:35, 9:50–10:05, 10:30–10:40, 11:30–11:40, 15:35–15:50, 17:15–17:25, 18:20–18:35, 20:00–20:10 and 20:45–21:15. Use the probe's `skip` to reach each window, then let it run at the normal rate. The clock runs in real time, so the windows take 140 minutes. The door must open at 9:00 and close to new entry at 21:00. Sessions must start at 9:30, 10:00, 15:45 and 18:30. Inside a window, no person may appear or disappear while visible. At most 24 people from this item may be drawn, each with a numeric ID in `crowd.selected`. While children have no body, no child may be drawn, and the count from `sessions` must still include them. The sheet, room lights, open doors and `sessions` result must agree.
15. **Milestone 6, desk and booking.** Press E at 1.5 metres from the desk, then at 1.7 metres. Face the clerk both times. Only the first starts a conversation. Step back until the clerk is more than 3.0 metres away, and it must close. Book a free room for 30 minutes, then ask for the same room and time again. The second request must return `busy`. Ask for a time ending 14 minutes before closing. It must return `outside-hours`. Place five people behind the served person. Four must queue, and the fifth must wait by the noticeboard.
16. **Milestone 6, weekly count.** Run `check.mjs sessions` for a week with regular hours. It must report 249 sessions: 75 + 30 + 26 + 69 + 30 + 19. It must report no drop-in gymnasium session at Rockway or Bridgeport. Across 10,000 seeds, attendance must be 6 to 16 for a room of 20 and exactly 30 for a room of 450, because floor(450 × 0.30) = 135 is limited to 30.
17. **Milestone 6, save.** At Williamsburg on Wednesday 13 January 2027 at 10:30, during the seniors' session, make a booking for 13:30 the same day, save and reload. Set the page to the same instant after the reload. The same booking, attendance and open room must return. Nobody may enter a second time. Repeat after moving the clock to 22:00. The room must be empty and locked.
18. **Milestone 7, seven centres.** Repeat the view in check 2 for the seven centres named in this milestone, then use a 1.7 metre view 20 metres outside the main entrance recorded for each. Each building must match its listed materials, sign and heights. The build report must give the photo measurement for every height. The seven centres must account for 170 bays: 33 + 15 + 22 + 34 + 18 + 24 + 24.
19. **Milestone 7, honest interiors.** At each of these seven centres, look through the entrance glass, enter to the desk and try every inner door. The lobby edge and desk must be present. Every room beyond must be closed and named in the gap report. Attendees may use a scheduled inner door, but the player must stop at it without seeing an empty void.
20. **Milestone 8, last five centres.** Repeat check 18 for Bridgeport, Chandler Mowat, Doon Pioneer Park, Forest Heights and Huron. They must account for 140 bays: 15 + 16 + 26 + 38 + 45. With the 69 bays from Kingsdale, Williamsburg and Mill Courtland and the 170 from Milestone 7, the total must be 379. No wall may be drawn twice where Doon, Forest Heights or Huron shares its building.
21. **Milestone 8, performance.** At each centre, run a 60 second loop three times: 20 seconds approaching from 120 metres, 20 seconds past the entrance or through the open rooms, and 20 seconds leaving. Use Tuesday 12 January 2027 at 10:15 so a session is running at every centre. Warm up for 10 seconds first. This page draws only one site, so check 23 repeats the loop in the finished map. The laptop must stay within its limits in the drawing section. This item must stay within 448,000 triangles, 384 draws and 67.109184 MB of its own maps, excluding people. Run Huron, Kingsdale and Williamsburg again on the project's reference phone with the phone limits.
22. **Milestone 8, no effect elsewhere.** At University Shops Plaza (246.28, −244.24), yaw −1.15, pitch 0.19, use the capture harness with `when` set to `2027-01-13T12:00:00-05:00`, `Clear` sky and seed 1, and compare before and after this item. This is the pose in the harness's own example. It must add 0 draws, 0 triangles and 0 loaded centre files, because every centre is outside its loading distance.
23. **Milestone 8, actual map.** When a Kitchener map cell is available, travel to that centre from 300 metres away in the normal game. The interior must be requested by 74 metres and ready by 60 metres. Road, path, ground and building must meet within 0.02 metres at the entrance. Before the cell exists, record this check as waiting for the map. Repeat check 21's loop there and record the speed. Do not replace this check with the inspection page's result.

## Out of scope

- Pool interiors, outdoor pools, arenas and outdoor rinks: `public-swimming-pools`, `kitchener-arenas-and-pools` and `outdoor-rink-fixtures`.
- Library interiors and the Southwest library: `kpl-community-branches`.
- School interiors: `elementary-schools`. Fire station interior and vehicles: `kitchener-fire-stations`.
- Rockway Gardens: `rockway-gardens-and-centre`. Splash pads: `splash-pads`. Parking areas: `surface-parking-lots`.
- Post and monument signs: `pylon-and-monument-signs`. This item supplies their text and measured positions.
- Payment, prices and online registration: `recreation-registration-site`.
- Staff careers, seniors' lives outside the centre and association stories: `municipal-and-parks-workers`, `retirees-routines` and `social-neighbourhood-association`.
- Games, balls, sports rules and exercise machines: `tabletop-and-bar-games-equipment`, `sports-equipment-physics`, `sports-rules` and `gym-equipment`.
- Original public artworks and their stories: `kitchener-neighbourhood-public-art` and `kitchener-indoor-civic-art`.
- New Kitchener streets and map cells. This item supplies its buildings to them.
