# North Waterloo business and industrial parks

## Summary

Build the working parks on both sides of the Conestoga Parkway in north Waterloo: 113 low buildings on Kumpf, Randall, Dutton, Northland, Bathurst, McMurray and Frobisher, and on Baffin Place, the short court between Northland, McMurray and Frobisher. Eleven of them are built from measurements: the five Teledyne DALSA buildings, the two Teledyne FLIR buildings, 50 Northland Road, 97 Randall Drive, the Descartes head office and the Piller's distribution centre. The other 102 come from four families of offices, flex buildings, workshops and plants, each on its real outline and at its real height. Every site gets its dock doors, parking lot, lawn strip, sign and working hours, and hands its doors, docks, stalls and break spots to the items that bring workers and trucks. All of it lies outside today's playable circle, so it ships as data on isolated pages until the circle grows. A small test kit on the soccer field tries doors, docks and damage inside the real game.

## References

Every page, data set and picture was read on 24 December 2026. No footage was watched, and no street-level picture of these buildings was seen. Wall colours, window patterns and door positions that cannot be read from above are therefore marked interpreted or chosen.

- [Waterloo aerial imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026, 10 cm. Take roof parts, dock walls, trailers, lots, canopies and yards. Measure from it and never ship it.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), read through Overpass, base time 18:11 UTC on 24 December 2026. Take 111 of the 113 outlines, names, addresses, the mapped lots and four mapped entrances. Credit it under the ODbL.
- [Waterloo base map](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer), layer 3. Take the two Dutton Drive outlines that OpenStreetMap lacks and the fuller outline of 605 McMurray Road. Storeys and years are empty for these buildings.
- [Natural Resources Canada HRDEM mosaic](https://datacube.services.geo.ca/stac/api), item `8_2-mosaic-1m`, 1 m surface and ground models, last updated 14 November 2025. Take ground and roof heights. The game's height is metres above sea level minus 330.
- [Waterloo Zoning By-law 2018-050](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf). Take a 90° stall of 2.8 × 5.5 m, accessible stalls 3.7 m and 2.4 m wide beside a 1.5 m aisle, the counts in Table 6D, and loading spaces of 3.0 × 12 m and 3.0 × 23.5 m in Table 6I.
- [Commercial listing for 50 Northland Road](https://www.commercialcafe.com/commercial-property/ca/on/waterloo/50-northland-road-waterloo/), updated 2 December 2026. A 54,633 square foot office, Unit 100, is empty and available immediately in a building of 220,947 square feet. NCR's old tag there was last touched on 3 September 2019. Take the vacancy.
- [Marsland Centre, 97 Randall Drive](https://www.marsland.ca/property-97-randall-drive.html), no date. One storey, 20,285 square feet, spring 2001, precast concrete and reflective glass, tenant Clearpath Robotics.
- [Clearpath Robotics contact page](https://clearpathrobotics.com/contact/), no date. It gives the main office as 1425 Strasburg Road in Kitchener. Take the caution that 97 Randall is no longer the main office.
- [Descartes contact page](https://www.descartes.com/contact-us), no date. Head office at 120 Randall Drive.
- Teledyne's site refused the read. A search extract gives 605 McMurray Road as headquarters. OpenStreetMap's note, edited 20 December 2025, lists five DALSA buildings and names 605 McMurray as the main one.
- Piller's site also refused the read. A search extract gives 1997 for the purchase of the Frobisher land, and Wikimapia, which is unverified, gives a distribution warehouse at 250 Frobisher. The high roof and the trailers in the aerial picture agree.
- Leasing pages for [265 Frobisher](https://grebeproperties.ca) and for 130, 235, 275 and 295 Frobisher, most without a date. Take their dock and drive-in door counts, listed below.

## Player experience

**A good one.** The player walks up McMurray Road on a weekday morning. A row of low offices sits behind clipped lawns, all from the same twenty years yet no two alike. Cars fill the lots. A small plate beside a glass door says Teledyne DALSA. A painted crossing leads over Baffin Place to a sister building, and two people with lanyards use it. Half a kilometre on, a reversing alarm beeps, and eleven trailers stand nose out along the blind wall of a cold store.

At 50 Northland Road the biggest car park in the area is empty. The glass front is dark, a leasing board stands on the lawn, and paler paint shows where a name used to be. At three the plants change shift, and for twenty minutes the side streets have a queue.

**A bad one.** Every building is the same grey box with a blue stripe. Dock doors face the street. Lots are empty at ten in the morning, or full on Sunday. A sign promises a company that moved away. The ground is flat, so Descartes has no low side and trucks at Piller's sit a metre under the doors.

**What the player can do.** Walk every lot and lawn, enter an office lobby in working hours, get turned back by a badge door, walk through an open drive-in door, sit at a picnic table with the smokers, stand at a dock edge, hide between trailers, ram a sign, and notice who leaves when.

## Behaviour and numbers

### Words used here

Positions are metres east (x) and south (z) in game coordinates. Heights are the game's y. **Ground** is the median ground height 3 m outside a building's walls. A **sill** is the edge of a dock floor above the apron outside. A **drive-in** is a door at ground level that a van can enter. **Observed** was seen in a source named above, **interpreted** is the likeliest reading of one, and **chosen** is a decision made here.

### Which buildings

The set is worked out by script from the pinned extracts, in this order:

1. Take every OpenStreetMap building of 100 m² or more that is addressed on one of the seven streets. A building without a street address counts when the nearest named street is one of the seven and is under 60 m away. This gives 101.
2. Add the 14 on Baffin Place by the same rule.
3. Add municipal footprints 19610 at (209,−2508) and 32438 at (336,−2478).
4. Remove 510 Dutton (way 310879343), the light-rail depot at 518 Dutton (754590775) and 600 McMurray (133561300), which other items own, and the open canopy 1255110469.

101 + 14 + 2 − 4 = 113 buildings with 340,819 m² of footprint.

|Street |Buildings |Footprint, m²|
|---|---|---|
|Frobisher Drive |27 |80,051|
|Bathurst Drive |20 |68,790|
|Baffin Place |14 |19,240|
|Northland Road |13 |45,517|
|Randall Drive |11 |33,423|
|Kumpf Drive |10 |56,353|
|McMurray Road |9 |23,211|
|Dutton Drive |9 |14,234|

They span x −827 to 1737 and z −5012 to −2458. The nearest corner is 2,517 m from the middle of the 1,300 m playable circle.

### Heights and floors

Roof height is the median of the surface model inside the outline minus the ground. One trap is known. Black roofs return few lidar points, and the model then shows bare ground. Way 206605123 at 60 Bathurst reads under 2 m over 59% of its area, though the 2026 picture shows the whole building. When more than 20% of samples read under 2 m, use the 95th percentile instead. That affects two buildings, 206605123 at 5.2 m and 133561279 at 5.3 m.

- A floor lies 0.15 m above the ground, chosen, so a shallow ramp serves every main door. In the tables below a roof top is a game height, and a wall's height is measured from the floor unless the text says ground.
- A building with a truck dock instead takes its floor from the apron: apron + 1.25 m, limited to 1.20 to 1.32 m as in the dock kit. If that puts the floor more than 0.60 m from the ground, chosen, the dock becomes a `well` from the kit.
- The ground falls more than 1 m along 57 of the 113 buildings, and 4.2 m at the most, at 120 Randall Drive. Walls run down to the ground plus 0.30 m below it. Exposed foundation over 0.30 m is bare concrete.
- A main door above or below its walk gets a ramp of at most 1 in 20. Where the ramp would be longer than 9 m, it gets steps of 0.18 × 0.28 m beside a 1 in 12 ramp with rails.

### The eleven measured buildings

|Building |OSM way |Centre |Footprint, m² |Floor |Roof tops |Docks, drive-ins|
|---|---|---|---|---|---|---|
|605 McMurray, DALSA main |133561228 |(1138,−4160) |2,260 |7.55 |17.2 main, 13.1 office |1, 1|
|615 McMurray, DALSA |133561401 |(1094,−4226) |982 |7.45 |12.5 |0, 1|
|140 Frobisher, DALSA |133561225 |(1123,−4061) |1,231 |7.65 |14.9 |1, 1|
|100 Baffin, DALSA |133561230 |(998,−4161) |1,240 |7.75 |12.1 and 13.6 |0, 1|
|105 Baffin, DALSA |133561420 |(1083,−4104) |1,224 |7.65 |12.0 and 13.5 |0, 1|
|575 Kumpf, FLIR |69013084 |(−34,−3245) |3,917 |6.65 |13.1 hall, 10.7 office |2, 1|
|Second Kumpf building, FLIR |260975245 |(−137,−3232) |2,176 |8.65 |14.5 |1, 0|
|50 Northland |133561231 |(641,−4259) |19,648 |8.95 |15.1 hall, 13.1 office |14, 2|
|97 Randall |256872598 |(−386,−3410) |1,852 |13.85 |19.9 |1, 1|
|120 Randall, Descartes |309118497 |(−784,−3539) |5,236 |20.25 |24.7 hall, 28.1 corner |0, 1|
|250 Frobisher, Piller's |133561438 |(1437,−4907) |7,289 |2.70 |16.2 store, 10.3 office, 20.0 penthouses |14, 1|

The footprint of 605 McMurray is the municipal one. OpenStreetMap's 1,615 m² leaves out the office at the north-east corner. Totals here and below use the OpenStreetMap area. Dock and drive-in counts in this table are interpreted from the roofs, aprons and parked trailers, not read from a plan.

**The DALSA campus.** 605 McMurray has a white two-storey block 9.7 m above its floor, a lower gravel-roofed office around (1155,−4192), a glazed link about (1160,−4176) and a small red-brown block at (1126,−4140). Its public door is on McMurray Road in the office, interpreted. 615 is a plain white-roofed block. Along the south-west side of 140 Frobisher the roof climbs from 5.5 to 7.5 m over about 8 m. 100 Baffin is L-shaped, with a white canopy at (1015,−4155) 2.5 m above the ground. 105 Baffin is one long building with two roof heights 1.5 m apart. Two painted crossings on Baffin Place, near (1090,−4175) and (1025,−4115), join the buildings, and a small shelter stands at (1122,−4110). Walls are pale precast concrete with dark ribbon windows, chosen.

**FLIR.** 575 Kumpf is 85.0 × 48.9 m, a tall hall with a lower office across its north-east end around (−1,−3268). The site drops from 7.0 on the street side to 5.35 at the west end of the north-west wall. That fall makes the dock: 6.65 − 5.35 = 1.30 m. Its docks stand on that wall at (−66.5,−3255.6) and (−62.7,−3257.5), with a container at the first, and the drive-in at (−39.5,−3268.7). The second building is L-shaped with about fourteen roof units and a full lot of about forty cars on its south-east side.

**50 Northland.** This is a concrete-panel building of 155.7 × 149.6 m over a stepped outline. The former NCR office fills the south-east side with a glass front, a plaza and a roundabout island at (700,−4182). Unit 100 is 5,076 m² and empty. Units 300 and 400, about 4,321 and 2,787 m², are let to invented firms, and so is the rest except one unit of 400 m², chosen, on the south-west side. The landmark register puts a church there, World Outreach Ministries, with inferred hours of Sunday 09:00 to 11:00, and gives it to `places-of-worship`, which decides its name, people and cars. The north-east wall runs 71.8 m from (670,−4339) to (715,−4283) over a concrete apron at 7.7. Twelve flush docks stand there, 10 m from the first corner and then every 4.27 m. Doors cannot be seen from above, so the count is interpreted. Two more stand on the south-west side near (575,−4239). About 32 m of open ground lies in front of the twelve. The dock kit asks for 41 m for a full rig and 18 m for a straight truck, so these twelve serve straight trucks. The walled concrete pad at (724,−4274) is raised 0.8 m above the apron. It is storage ground, not a dock.

**97 Randall.** Two of the four sides are long glass curves, from (−423,−3422) to (−370,−3437) and along the west. White precast concrete frames blue-grey reflective glass. About fourteen roof units stand behind the parapet. The service court with its dock is on the east at (−357,−3410). A picnic pad lies at (−392,−3385) and a small roundabout at (−441,−3433).

**120 Randall.** A flat hall of 88.7 × 68.5 m carries about forty small roof units. Its rounded, white-edged corner block at (−812,−3507) rises 3.4 m above the hall. OpenStreetMap says three storeys, but lidar gives 7.8 m above the floor, so build two. A steel frame runs along the south front. The hall roof is 4.45 m above the floor and 4.60 m above the ground beside the main door. At the back the ground has fallen to 16.0, and the same roof stands 8.7 m above it.

**Piller's.** A blind cold store 13.7 m high joins a lower office at the south-east end with blue trim and its own car lot. Penthouses and long white pipe runs cross the roof. The dock wall faces north-west over an apron at 1.45. Fourteen docks run from (1382,−4950) to (1425,−4985), 55.4 m, so 55.4 ÷ 13 = 4.27 m apart. In the picture docks 1 to 6 and 10 to 14 hold trailers and trucks. The three between are interpreted from the even spacing. Two trailers stand beside the west corner, four along the west fence and two rigs in the court. A gatehouse stands at (1387,−5038).

### The four families

A building that is not measured takes the first family that fits. The eight offices are named by hand from their use: ways 133561343, 133561394, 206605123, 218674181, 308590811, 310879339, 762297782 and 762297783. The last, 490 Dutton Drive, holds a clinic that the register gives to `medical-clinics`. Its name and hours, Monday to Friday 09:00 to 17:00, come from there.

|Family |Rule |Buildings |Footprint, m² |Height, low, middle, high |Docks |Drive-ins|
|---|---|---|---|---|---|---|
|`office` |Named above |8 |14,368 |4.2, 7.0, 9.8 m |0 |0|
|`workshop` |Under 1,500 m² |37 |34,828 |4.0, 5.7, 7.6 m |37 |37|
|`flex` |1,500 to 4,000 m² |42 |102,219 |4.3, 6.2, 9.7 m |139 |95|
|`plant` |4,000 m² or more |15 |142,993 |5.8, 7.9, 9.8 m |101 |25|
|Measured |Table above |11 |46,411 |5.2, 6.2, 13.7 m |34 |11|

The sum is 113 buildings, 311 docks and 168 drive-ins.

Dock counts come from leasing pages where one exists: 265 Frobisher has 3 docks and 3 drive-ins, 275 has 2 and 2, 235 has 1 and 1, 295 has 4 docks and 130 has 5. The drive-in at each of 295 and 130 is chosen. Those pages give one dock for each 430 to 930 m². From that, chosen:

- `workshop`: 1 dock and 1 drive-in.
- `flex`: footprint ÷ 750 docks, from 1 to 5, and footprint ÷ 1,000 drive-ins, from 1 to 3.
- `plant`: footprint ÷ 1,500 docks, from 4 to 20, and footprint ÷ 6,000 drive-ins, from 1 to 4.

Round to the nearest whole number. At the extremes, 4,000 m² gives 4 docks and the largest plant, 28,465 m² at 195 Bathurst, gives 19 docks and 4 drive-ins.

Docks go on walls that do not face a named street, in the order of open ground in front. A berth needs 24 m clear of other buildings and is 4.3 m wide. A script tested all 101 buildings that ask for docks against the outlines, on any wall, and every one has room. It did not test fences, trees or street-facing walls. The build does, and lists each berth it drops with a reason.

**Looks.** Each family has fixed parts and a seeded choice.

- `office`: one or two floors with ribbon windows 1.5 m high, a sill at 0.9 m, brick or precast bands, and a glass entry bay of 6.0 m.
- `workshop`: painted block to 2.4 m, then block or ribbed metal, a front office 6.0 m deep with separate windows, and a unit door every 12 m.
- `flex`: precast or brick front one bay deep, block or panel sides, a flat canopy over the door, and a rear service wall.
- `plant`: a two-storey office front at one corner, tall blind walls in 7.40 m panels or ribbed metal, high strip windows on some, and pipes and vents.

A look is a wall material, one of five trim colours, a window rhythm and an entry type. The seed is the building ID. Two neighbours within 150 m may not share all four. If they do, step the higher ID to the next look until they differ.

### Lots, lawns and yards

- OpenStreetMap maps 79 lots within 60 m of these buildings, 152,159 m² in all. At 30 m² a stall with its share of aisle, chosen, that is 5,072 stalls.
- Stalls are 2.8 × 5.5 m and aisles 7.0 m wide, chosen. A double row takes 5.5 + 7.0 + 5.5 = 18.0 m. White lines are 0.10 m wide.
- Accessible stalls follow Table 6D. A lot of 76 to 100 stalls has two of each type. They lie nearest the main door.
- Where no lot is mapped but the picture shows one, draw it by hand from the picture. The list must include 605 McMurray, 140 Frobisher, both Baffin Place buildings and 50 Northland.
- A mown strip at least 3.0 m wide lies between lot and street, broken by driveways 7.5 m wide, chosen. Trees come from the city inventory and private-tree items. This item only offers their spots.
- Each building with over ten staff has one break spot: a picnic table on a 3.0 × 3.0 m slab, at 97 Randall the observed one, and a smoking spot with a bin 9.0 m from any door, chosen.
- Every berth records which rig fits it, from this item's own test in `dock.ts`: 41 m clear in front of the wall takes a full rig, 24 m to 41 m a `straight-truck`. A named berth may go down to 18 m.
- One loaded or empty bin of 6.0 m³ stands beside each dock group, chosen. A yard with stock is fenced where the picture shows a fence.

### Who is there and when

All headcounts are invented. They come from footprint per worker, chosen: office 25 m², flex 60, workshop 75 and plant 110, with both floors counted at 609 Kumpf and at least 3 workers each. Measured buildings have their own numbers, 740 together: DALSA 90, 30, 35, 35 and 35, FLIR 90 and 60, 50 Northland 90, 97 Randall 45, Descartes 110 and Piller's 120. The church is not counted. In plants and at Piller's 60% of the workers, chosen, are on the first shift, so Piller's has 72 and then 48.

|Group |Workers |At the day's busiest|
|---|---|---|
|Offices |725 |725|
|Flex |1,703 |1,703|
|Workshops |466 |466|
|Plants |1,299 |779, the first shift|
|Measured |740 |692, with Piller's first shift|
|All |4,933 |4,365|

|Group |Weekdays |Saturday |Sunday and holidays|
|---|---|---|---|
|Offices, 97 and 120 Randall, FLIR |08:30 to 17:00 |Closed |Closed|
|Teledyne DALSA |08:00 to 16:00, from the map |Closed |Closed|
|Flex and workshops |08:00 to 16:30 |One in five, 09:00 to 13:00 |Closed|
|Plants |07:00 to 15:00 and 15:00 to 23:00 |First shift at one in three |Closed|
|Piller's |06:00 to 14:00 and 14:00 to 22:00 |First shift |Closed|
|Hammond, 505 Dutton |07:00 to 15:30, from the map |Closed |Closed|

Other hours are chosen. For the buildings of this item this table wins over the inferred hours in the landmark register, which gives 97 Randall 09:00 to 16:00. The plant hours match the two shifts in `warehouses-and-plants`. Every group with an office leaves up to 30% of its desk staff at home on hybrid days, which `office-workers-routines` decides.

- Workers arrive during the 30 minutes before a start and leave during the 20 minutes after an end, most in the middle of that time. At Broil King, 17,465 ÷ 110 = 159 workers, 95 of them on the first shift. With 85% driving, 81 cars leave in 20 minutes, four a minute.
- Cars needed are workers present × 0.85, chosen. At full presence that is 4,365 × 0.85 = 3,710 of 5,072 stalls, 73%. At 80% presence it is 2,968, or 59%.
- Dock doors open only for a trailer or for up to 20 minutes of airing above 12 °C. Drive-ins stand open from 10 minutes after the start until 30 minutes before the end when the air is above 12 °C, and close below 10 °C.
- Lights: offices at full until 18:00, then one bay in six for cleaners until 21:00. Plants and Piller's at full from 30 minutes before the first shift until 30 minutes after the last. Wall lamps and lot lights run from sunset to sunrise.

At 15:00 the shifts overlap. Second-shift cars arrive from 14:30 and first-shift cars leave until 15:20. A lot whose stalls run out sends late cars to the next lot of the same site, then to the street side where parking is allowed. It never stacks cars on a lawn.

### Names

- Firms named in the wishlist appear under their real names in plain neutral lettering at the sites the sources support: Teledyne DALSA, Teledyne FLIR, Descartes, Clearpath Robotics and Piller's. No logo, brand colour or slogan is copied. Everyone who works there is fictional.
- **NCR** is not shown as a tenant. The office is empty, and a paler patch 3.2 × 0.7 m on the wall shows where a sign was, without readable letters. A leasing board carries an invented agent.
- **Clearpath** keeps a small plate at 97 Randall, marked interpreted, because the landlord and the map still list it. If a later source shows it gone, one changed row empties the unit.
- All other tenants come from `commercial-unit-tenancy`. Until it exists, use twelve invented names: Alderbank Machine, Corvane Plastics, Dunmark Tool, Fennholt Packaging, Greyhallow Optics, Kestrin Controls, Lorimer Vale Foods, Maitford Metals, Norvane Electric, Osterlin Labs, Quillbrook Signs and Tarrowby Supply. None is in this map extract. Search a directory before release.
- Signs are small: a street plate up to 2.4 × 1.2 m on two posts and a wall name with letters up to 0.45 m high.

### Doors and lobbies

Each measured building and each `office` has a real lobby, 6.0 m wide and 5.0 m deep, with a desk, two chairs, a floor mat and an inner badge door. The street door is open to anyone during the hours above and locked otherwise. The inner door opens for that building's staff, and refuses the player with a red light and the text "Badge required". The built `lobby` door, 2.284 m high, does most of this: its reader asks the cut's `credential`, shows red for 0.5 s on a refusal, and never holds anyone coming from inside. Only the text is new. Other buildings have a working front door onto a 2.0 m deep vestibule. Behind every window without a room is a shallow picture of an office with ceiling lights, 3.0 m deep, that matches the lights rule. Halls show through open doors as in the `warehouses-and-plants` kit.

## States and edge cases

- **States of a unit:** `working`, `closed`, `vacant`, `powerless` and `sealed`. `vacant` has no staff, no cars, dark windows, an empty lobby behind a locked door and a leasing board. `sealed` is set by a fire, crime scene or mission.
- **Vacant unit in a working building:** the state belongs to the unit, so 50 Northland's docks work while its office is dark.
- **Power cut:** badge doors on an exit side release, other badge doors stay locked, powered dock doors move only by hand, and exit lights run for 30 minutes, chosen. By hand means Release, then a lift of 16 s, as in the built door family.
- **Clock jumps and sleep:** work out the state from the new time in one step. Do not replay the traffic. Whoever should be inside is inside.
- **Daylight-saving nights and holidays** use `game-clock` dates. A shift that crosses a clock change keeps its wall-clock end. Holidays are the clock's `holidays`, not its `closed` flag, which also covers university days. The August Civic Holiday is only an observance there, so the parks work, chosen.
- **Closing time with the player inside a lobby:** the door locks from outside only, and opens from inside at any hour.
- **A dock with a trailer on it when the shift ends** stays reserved. The door shuts and the trailer remains.
- **Two items ask for one stall or dock:** the first reservation wins and the second gets `in-use`. The same owner asking again gets a fresh release for its own reservation.
- **Snow:** all roofs hold snow. Cleared lots, piles and salt belong to `snow-clearing`. Lines vanish under 0.02 m of snow. At a sill the snow lies on the apron, so the drop looks smaller.
- **Heavy rain:** the lot falls 1% to its drains, chosen, and no lobby or hall gets wet inside.
- **Missing data:** a footprint that is missing, turned inside out or under 100 m² stops only its own site with one named warning. A roof height outside 3 to 20 m is refused.
- **An outline that moved by over 2 m between extracts** is kept at the old version and reported, because docks and lots are tied to it.
- **A tenant that changes** alters the plate, staff and state after the next closing time, never while someone watches the sign.
- **Asset failure:** the site falls back to its far mass with solid walls and a working list of closed doors. Nothing else fails.
- **Collision:** walls, sills, rails, sign posts, picnic tables and parked trailers stop both the player and vehicles, and both get the push. Ramps carry wheels and feet. A dock edge is a true 1.2 m step for both, and needs a fixed body from `registerBody` as well as a barrier.
- **A crash into a wall** costs the car and the wall, in the points of `damage-model`. A 1,480 kg sedan at 15 m/s deals floor(15 × √(1,480 ÷ 60)) = 74. Precast and block are `masonry` and lose a quarter, 18 of 100. Ribbed metal is `metal` and loses half, 37. Laminated glass loses 185, so it breaks. Walls are registered with `removable: false` and never vanish. The model only counts points, so this item draws the marks: cracks or dents below 100, tears below 25. A sign post is `metal`, drawn bent at 81 points or fewer, one hit by that sedan at 8 m/s.
- **Another owner's item is missing:** each stand-in named under Interfaces takes over and prints one line.
- **Save and reload:** save only tenant changes and states set by an owner, each under that owner's name. `damage-model` already saves damaged parts by key, so register each part again under the same key and store none here. Reservations are not saved. The item that owns the car or trailer reserves again when it loads. Everything else comes from the clock.

## Interfaces

Put code in `src/things/north-waterloo-business-parks/`, tools and Blender sources in `tools/things/north-waterloo-business-parks/` and exports in `public/assets/things/north-waterloo-business-parks/`. Register through `setup(ctx)` with `version: 1`, `accepts`, `save`, `ctx.signal` and `ctx.onCleanup`. Put only features whose code folder exists in `requires`. An error in `setup` stops every feature and the start of the game, and one in `update` stops this feature, so catch each site by itself, also after an `await`.

### Data

- `sites.mjs` builds the 113 records from pinned extracts in `tools/things/north-waterloo-business-parks/sources/`. Its `check` mode prints the tables above and fails when a number differs.
- Three families go through the built `placement-data` command line: `sites`, `docks` and `lots`. Every row carries `observed`, `interpreted` or `inferred`, its source and its date. The tool has no `chosen`, so store a chosen value as `inferred` with that word in its reason. Give rows `absolute` heights, because `supportY` answers nothing outside the circle.
- The page uses ground heights at 4 m steps for the 42 map cells of 256 m that hold a building. 42 × 65 × 65 × 2 bytes = 354,900 bytes. The live ground belongs to `city-terrain-elevation`.

### What this item provides

`ctx.get<BusinessParks>('north-waterloo-business-parks')` offers the calls below. None exists today. Values are copies. An unknown ID throws an error that names it.

- `sites(filter)` and `site(id)`: outline, street, family, floor and roof heights, units, evidence and whether it is live.
- `units(site)` and `unit(id)`: area, tenant key, state, hours and headcount by shift.
- `doors(site)`: main, staff, badge, drive-in and dock doors with their poses and door IDs.
- `docks(site)`: the record that `registerDock` takes, with ID, address, stop point, heading, sill, clear length, path, source and state, and beside it the rig that fits.
- `stalls(site)`, `reserveStall(id, owner)` and `reserveDock(id, owner)`. A reservation returns a release function, `in-use`, or for a full site `full`.
- `spots(site)`: poses with a kind: `picnic`, `smoking`, `time-clock`, `reception`, `trailer-parking` and `leasing-board`.
- `setState(unit, state, owner)`: overrides the schedule and returns a release. A function does not survive a reload, so `clearState(unit, owner)` does the same later. An unknown state throws.
- `on(kind, fn)`: `opened`, `closed`, `shift-start`, `shift-end`, `tenant` and `broken`, and returns a release. Any other kind throws. Listeners run after the change is complete, one failing listener is removed with a warning, and long work belongs in the listener's own queue.

### For the item that depends on this one

`manufacturing-and-warehouse-workers` is the one item that depends on this one. It gets time clocks, staff doors, docks, spots, stalls, headcounts for both shifts, and `shift-start` and `shift-end`. This item makes no people. Missions and ambience items read the same calls.

### What it uses

- **Landmark register**, built. `forItem('north-waterloo-business-parks')` returns three records today: NCR at 50 Northland, DALSA at 140 Frobisher and Clearpath at 97 Randall. Do not use its inferred entrances: the one for 97 Randall lies beside the service court. `attach(provider, version, bindings)` accepts services, hours and `receptionist` posts for places the register knows. It throws on an unknown place, binds no door bodies, and leaves the register's public hours as they were. FLIR, Descartes, Piller's and the other DALSA buildings are missing, and the NCR record says the office is open. Its owner must correct this. Until then this item keeps its own rows, attaches nothing for NCR and never publishes its hours.
- **Warehouses and plants**, a spec without code, and not a listed dependency. Its docks, plates, doors and halls are the only dock kit. Hand it the 15 plants, 50 Northland and Piller's through `plan(record)`. Its spec promises that call only to `kitchener-business-and-industrial-parks`, so its owner must open it here too. A named record beats its rules, so 50 Northland has 14 docks and not the 20 of its rule. Its list of 34 Waterloo buildings overlaps this one. Draw each building once, from this item's record. Until it exists, build a plain dock of the same sizes behind one file, `dock.ts`: a door of 2.743 × 2.743 m, and a drive-in of 3.658 m wide and 3.048 m high.
- **Office workers' routines**, no spec yet. Give it units, doors, stalls, spots and headcounts. Until then lots fill from the numbers above and nobody walks.
- **Semi-trucks and trailers**, a spec without code. Call `registerDock` for all docks and place standing trailers with `spawn`. Its `profile` only describes a rig for the roundabout test and does not try a berth, so the fit comes from `dock.ts`. Carriers are the invented ones from that spec, with its cold-goods carrier at Piller's. Until then use a plain box of 16.154 × 2.591 × 4.115 m.
- **Asset pipeline and material library**, both built. Every model passes `asset.mjs check RECIPE --out DIR`. The library has ten families, among them concrete, brick, asphalt, glass and metals, reached through `bind`. It has no gravel, roof or painted block, so make those as finishes of concrete and asphalt with `registerFinish`.
- **Shell generator, roof kit, tenancy, employers and business signs**, specs without code. Ask `planShell` for shells and `planRoof` for roofs, read tenants from `unit`, `branch` and `hours`, register workplaces, and let the sign family draw names. Until then `shell.ts`, `roof.ts`, `tenants.ts` and `sign.ts` in this item do the same jobs and are the only files to replace.
- **Exterior doors**, built, but no building calls `bind` yet. One bad cut refuses the whole call, so bind each door by itself. A door starts locked, and `schedule(key, false)` opens it for the day. Street and badge doors use `lobby`, 1.8 to 2.4 m or 0.8 to 1.2 m wide. Staff doors use `service`, which takes only 1.000 × 2.144 m. Powered doors take only 2.1336 m of height today, and `warehouses-and-plants` adds the others. Until then `dock.ts` draws dock doors and drive-ins as plain panels that are open or shut, each with a matching barrier.
- **Other built services:** `temperature-and-comfort` for door airing, `physics-and-ragdoll` for bodies, `perception` for hiding, and these with a trap each.
  - `game-clock`: use `registerSchedule`, and `holiday: []` to close on holidays. It joins two windows that touch and have the same `payload`, so give each shift its own payload or the change at 15:00 never happens.
  - `night-light-rendering`: `register(owner)` once. Lamps with `gate: 'automatic'` follow twilight.
  - `damage-model`: `registerPart` with the handle of the body that is hit.
  - `level-of-detail` draws only parts that carry a proof of equal looks, and today only the Arts court uses it. This item switches its own levels by distance.
  - `world-streaming`: one provider that catches its own errors, because a rejected `stage` fails the player's whole move.
  - `sign-face-generator` holds only a fixed list of municipal signs, so `sign.ts` draws these plates. `localized-text-system` reads its English and French from a fixed list in code.

### Existing code to change

Nothing is replaced. Milestone 1 adds a `parks` line beside `bodyLab` in the `?qa` handle of `src/main.ts`, and this item's rows to `src/things/localized-text-system/messages.ts`, as the crafting system does. Milestone 7 registers the provider.

That alone does not bring the parks into play. `prepare` in `src/things/world-streaming/index.ts` throws outside `insideWorld`, and `Physics.move` pulls a walker back to the circle. The owners of `src/geo.ts` and the ground pages must extend the world first. Keep `tests/world-streaming.test.mjs`, the register's and placement tool's own tests, and the door family's three test files passing.

## Coverage

- **Built by measurement:** the 11 buildings in the table, five of them in milestone 1.
- **Built by family:** the other 102. The build prints every site with its family, look, floor, roof, docks, drive-ins and lot, and names each guess.
- **Real tenants found on the map** at the family buildings number 32. They stay in the private ledger and go to `commercial-unit-tenancy`, which decides whether a real name may show.
- **Named firms:** DALSA at five buildings, FLIR at two, Descartes and Piller's at one each, Clearpath at one as interpreted, and NCR as a former tenant.
- **Pages:** each of the 113 sites opens with `page.mjs SITE POSE OUTPUT`. Neighbours within 180 m are drawn too, from the same records.
- **In play:** nothing but the kit is drawn in the game today, because the parks begin 1,217 m beyond the edge of the circle. Later the same records go live without a rebuild.
- **Unmapped roof** near (420,−2520) is reported to the building sources and not built.

The audit must show 113 of 113 sites, 311 docks asked for, those placed and dropped, 168 drive-ins, 79 mapped lots, the lots drawn by hand and 113 states.

## Art direction

The reference is `campus-bench` from the approved reference set, seen in daylight at 5 m, for edge softness, material response and scale of detail. 

- **Silhouette:** long, low and level, broken by a parapet, a taller hall behind a front office, roof units set back from the edge, and one odd shape on each street, such as the curve at 97 Randall or the tall store at Piller's.
- **Materials:** smooth and ribbed precast concrete, brown and buff brick, painted block, ribbed metal, bronze or blue-grey glass, gravel, white and black roofs. Most date from about 1980 to 2005, chosen from the few dated listings.
- **Wear:** 20% clean, 65% used and 15% worn, the library's mix. Streaks under scuppers, sealed cracks and oil at stalls, tyre marks on curbs, rust at door feet, one repainted patch where a tenant changed. 50 Northland's empty lot has weeds in the cracks and faded lines.
- **Text:** plain sans lettering, English first with French on safety signs. Dock numbers 0.30 m high.
- **For every player:** the badge light also shows text, dock lamps differ by place as well as colour, and all text a player must read is at least 18 px high at 1280×720.

### Detail by distance

|Level |Distance on desktop |Named or plant |Office or flex |Workshop |Draws each|
|---|---|---|---|---|---|
|L0 |To 60 m |40,000 triangles |24,000 |16,000 |12|
|L1 |To 180 m |8,000 |6,000 |4,000 |4|
|L2 |To 400 m |1,500 |1,500 |1,500 |2 for each map cell|
|Far |Beyond |300 |300 |300 |2 in all|

At 56° and 720 lines a metre covers 677 ÷ distance pixels: 11.3 at 60 m, 3.8 at 180 m and 1.7 at 400 m. An outline may therefore move by at most 0.04, 0.13 and 0.29 m when a level changes, half a pixel each. Window rhythm stays in the texture of L2, and the roof colour stays in the far mass. Models are split into bays so each stays under the pipeline's 32,000, 8,000 and 2,000 triangles for a structure bay.

**Worst case on desktop.** A script tried a 10 m grid over the parks with these limits. The highest sum is at (1050,−4160) in Baffin Place, with 5 buildings at L0, 15 at L1, 27 at L2 and 66 far: 310,300 triangles. The limit is 320,000 before anything is hidden. Most draws come on the grid at (940,−4120): 140 for L0 and L1, 15 map cells × 2 and 2 far, which is 172. The limit is 180. Shadows use one level lower: 6 × 8,000 + 17 × 1,500 = 73,500, with a limit of 80,000 triangles and 40 draws.

**On phones** L0 ends at 25 m with 16,000, 12,000 or 8,000 triangles and 8 draws, L1 at 90 m with 4,000, 3,000 or 2,000 and 3 draws, and L2 is 700. Far is 150. The highest sum is 99,000 at (1130,−4110), with a limit of 110,000. Draws are at most 4 × 8 + 7 × 3 + 32 = 85, with a limit of 90. Shadows have limits of 30,000 and 16.

**Textures.** Shared materials come from the library. This item adds one 2048 × 2048 set for precast, glass and trim with colour, normal and roughness, and two 1024 × 1024 colour sheets for signs and window rooms. In BC7 or ASTC 4×4 with smaller copies that is 3 × 5,592,432 + 2 × 1,398,128 = 19,573,552 bytes. Phones load 3 × 1,398,128 + 2 × 349,552 = 4,893,488 bytes.

Parked cars, trailers, trees and people are counted by their own items. All limits are chosen and none has been measured.

## Milestones

```json
[
  {"title": "Site records and the Teledyne DALSA campus", "goal": "Build the 113 records with their audit, the page tool, the test kit with its adapter and QA handle, and the five DALSA buildings with real outlines, floors, roofs, plates, lobbies and badge doors."},
  {"title": "FLIR, 97 Randall and Descartes", "goal": "Build both FLIR buildings on their falling site, the curved glass front of 97 Randall and the Descartes hall with its two-storey corner and tall back wall."},
  {"title": "50 Northland Road and the Piller's distribution centre", "goal": "Build the half-empty concrete building with its vacant office, leasing board and fourteen docks, the cold store with fourteen docks, court, gatehouse and standing trailers, and unit states and dock reservation."},
  {"title": "Offices, flex buildings, workshops and plants", "goal": "Build the other 102 sites from four families with varied looks, dock and drive-in doors placed by rule, and an audit of every guess and dropped dock."},
  {"title": "Lots, lawns, signs and break spots", "goal": "Add stalls, accessible stalls, driveways, lawn strips, the other name plates, bins, picnic tables and smoking spots to all sites, with stall reservation."},
  {"title": "The working day", "goal": "Add hours, two plant shifts, lights, door airing, parked-car demand and events, and hand doors, docks, stalls and spots to the worker and truck items."},
  {"title": "Weather, damage, streaming and speed", "goal": "Add snow, rain and damage, all detail levels and the streaming provider, meet the limits, and finish coverage of all 113 sites."}
]
```

## Acceptance checks

### Setup for every check

No check here has been run in the game. Node scripts gave the counts, areas, heights, clear berths and worst-case sums above. They also tested the player poses against the lidar surface and the outlines: each stands outside every building on open ground. In that surface the line to each target is open up to its wall, canopy or first tree beside it, except that parked trailers cover part of the wall at **G1**.

The capture harness runs the whole game and refuses a pose outside the 1,300 m circle, as all poses in the table are. Milestone 1 therefore delivers two tools.

**The page.** `node tools/things/north-waterloo-business-parks/page.mjs SITE POSE OUTPUT` opens its own page in Chrome, not the game. The page draws a site and its neighbours within 180 m on the ground grid from Interfaces, with the game's `Physics` and `Walker`, player camera, sun, sky and materials, and with lamps from `registry` and `renderBinding` in `night-light-rendering`. `Physics.move` pulls every walker into the circle, so the page shifts the whole scene by one offset in whole metres that puts the site at (588, 172), and converts every pose and printed position back to real coordinates. It starts from an empty plan, clears the campus rails that the `Physics` constructor adds, and reads heights and surfaces only from its own grid. It has no residents, cars, feature host, perception or damage, and its doors are the real models with a plain switch. It makes its clock with `createClock` and sets seed, sky, air, wind, rain and snow itself.

**The kit.** `node tools/things/north-waterloo-business-parks/check.mjs CASE OUTPUT` runs the real game through the harness, with an adapter registered by `registerCapture('north-waterloo-business-parks', adapter)`. With `?qa` it builds one test unit called `kit` on the soccer field round (588.2,172.3), where the ground is at about −2.1. The tow yard's kit and `walk.bodyLab` use the same field, so run one at a time.

- A block at x 568.2 to 592.2 and z 151.3 to 159.3. Its west half has a floor 1.25 m above the ground, docks at x 571.20 and 575.47 on the south wall, and steps at the west end. Its east half has a floor at 0.15 m and a lobby at x 583.2 to 589.2 with its street door at (586.2,159.3) and a badge door behind.
- Two boxes the size of a dry van, backed to the docks and reaching z 175.5, in the `outdoor` grid of `Physics` so that sight and walking both meet them.
- A test wall along z 160.3 from x 600.2 to 612.2: 4 m of precast, 4 m of ribbed metal and 4 m of glass entry.
- A curb and lawn strip at x 600.2 to 610.2 and z 182.3 to 185.3, with a sign post at (605.2,183.8).

`walk.parks` works in both places: `service` (the calls above), `state()`, `time(when)`, `air(celsius)`, `unit(id, state)`, `door(id, open)`, `trailer(dock, on)`, `level(name)` and `fault(name)`. The kit adds `lock(on)`, `power(on)`, `badge(on)` and `hit(part, mass, speed)`, which sends a sedan or test body at a part. On the page `time` moves forward with the clock's `skip` and starts a new clock to go back. The harness sets `when` itself and never reloads, so `check.mjs` has a browser script that does.

Use 1280×720, scale 1, seed 17, en-CA and America/Toronto. Unless a check says otherwise `when` is `2026-10-06T10:00:00-04:00`, a Tuesday, `sky` is `Clear`, the air is 15 °C and the wind is 2 m/s from the west. On the kit set air and wind with the fixture `environment-state`: `{global: {celsius: 15, wind: [2, 0]}}`. No other people or traffic. Checks run on the page unless they name the kit or `sites.mjs`.

Player views use the normal player camera, 56°, standing on the ground at the point given. Pitch is positive downward. Wide views are fixed cameras at the height y.

|View |Position |Yaw |Pitch |Looks at|
|---|---|---|---|---|
|A1 |(1207.3,−4199.5) |1.746 |−0.034 |605 McMurray, office|
|A2 |(1037.4,−4161.8) |2.006 |−0.018 |100 Baffin and its canopy|
|AW |(1240, y 77.7, −4060) |0.927 |0.379 |DALSA campus|
|B1 |(−52,−3298) |2.939 |−0.014 |575 Kumpf, docks|
|B2 |(−82,−3215) |1.571 |−0.018 |Second FLIR building|
|BW |(−20, y 67.1, −3380) |2.650 |0.362 |Both FLIR buildings|
|C1 |(−430,−3440) |−2.332 |−0.044 |97 Randall, curved glass|
|CW |(−300, y 58.9, −3480) |2.254 |0.385 |97 Randall|
|E1 |(−847.2,−3481.3) |−0.959 |−0.007 |120 Randall, corner|
|EW |(−880, y 82.6, −3430) |−0.709 |0.425 |120 Randall|
|F1 |(728,−4322) |1.884 |−0.026 |50 Northland, docks|
|F2 |(716,−4180) |1.446 |−0.012 |50 Northland, office|
|FW |(800, y 83.9, −4130) |0.889 |0.351 |50 Northland|
|G1 |(1376,−4998) |−2.322 |−0.068 |Piller's docks|
|G2 |(1511.6,−4805.1) |0.698 |−0.043 |Piller's office|
|GW |(1290, y 55.6, −5070) |−2.356 |0.279 |Piller's court|
|H1 |(1708.4,−4758.3) |1.222 |−0.031 |265 Frobisher, `flex`|
|H2 |(−298,−3958) |1.571 |−0.060 |609 Kumpf, `office`|
|H3 |(1026.6,−4032.4) |−2.356 |−0.010 |130 Frobisher, `flex`|
|H4 |(337.6,−2712.9) |2.444 |−0.014 |500 Dutton, `workshop`|
|HW |(−230, y 78.4, −3850) |0.848 |0.289 |Kumpf row|
|JW |(950, y 139.2, −3960) |0.091 |0.536 |Northland and McMurray|
|KW |(420, y 65.9, −2760) |2.601 |0.330 |Dutton Drive|

### The DALSA campus

1. Milestone 1, player view. Capture A1 and A2. From A1 expect the low office in front of the white block, whose roof is 17.2 − 13.1 = 4.1 ± 0.1 m higher, a glass entry and one small plate reading Teledyne DALSA in plain letters. From A2 expect the L-shaped building with two roof heights and a white canopy. Open the main door of 605 with `door`, walk in from A1, and reach the inner door on a floor at 7.55 ± 0.01 without a step over 0.02 m. On the kit unlock the street door, walk in with E, and try the reader. The badge door must refuse, turn its light red, show its text and stay shut. After `badge(true)` it must open.
2. Milestone 1, wide view. Capture AW. Expect five DALSA buildings and two painted crossings. Outlines must match their source polygons within 0.10 m, and all roof tops the table within 0.10 m. Over the 2026 picture in a private image, the canopy, the shelter and each roof step must lie within 1.5 m.
3. Milestone 1, edge cases. Run `sites.mjs check` twice and expect 113 sites, 340,819 ± 1 m², the street table and identical files. In a test copy remove one outline, turn a second inside out and shrink a third to 90 m². Expect one named warning for each and 110 sites. Fill the surface under 60 Bathurst with the ground height over 59% of its area and expect a roof of 5.2 ± 0.1 m, not 0.6. Force the 605 model to fail and expect a solid far mass, one warning and the other four buildings unchanged.

### FLIR, 97 Randall and Descartes

4. Milestone 2, player view. Capture B1, B2, C1 and E1. From B1 expect two docks with sills of 1.30 ± 0.02 m and a drive-in farther left along the wall, reached by a ramp. From C1 expect a smooth curve of reflective glass with no visible corner over 0.05 m and a white frame. From E1 expect a rounded two-storey corner and a long low hall. Walk to the front door of each building from its view and enter the lobby.
5. Milestone 2, wide view. Capture BW, CW and EW. Expect the L shape of the second FLIR building with 14 ± 2 roof units, two curved sides at 97 Randall, and 40 ± 4 small units at Descartes. The Descartes roof must be level at 24.7 ± 0.1 while the ground falls. Expect 4.60 ± 0.10 m of wall above the ground beside the main door and 8.7 ± 0.3 m at the lowest back corner.
6. Milestone 2, edge cases. Walk once round all four buildings and expect no gap between wall and ground, no floating step, and no exposed foundation in the wrong material. Drop from the first FLIR dock edge to the apron and expect W alone not to climb back, and repeat it at a kit dock with the game's full player. On the kit call `lock(true)` with the player inside the lobby. The street door must open from inside and refuse from outside.

### 50 Northland and Piller's

7. Milestone 3, player view. Capture F1, F2, G1 and G2. From F1 expect a row of flush docks 4.27 ± 0.02 m apart over a pale concrete apron. From F2 expect a dark glass office, a leasing board, a paler patch without letters and an empty lot. NCR's name may not appear anywhere. From G1 expect trailers at docks 1 to 6 and 10 to 14 and three shut doors between them, below a blind wall whose top is 16.2 − 1.45 = 14.75 ± 0.15 m above the apron. From G2 expect the lower blue-trimmed office.
8. Milestone 3, wide view. Capture FW and GW. Expect 12 docks on the north-east wall of 50 Northland and 14 at Piller's over 55.4 ± 0.2 m, six standing trailers besides the docked ones, the gatehouse and the raised penthouses. Over the 2026 picture in a private image each docked trailer must lie within 1.0 m of a real one.
9. Milestone 3, edge cases. Run the fit test of `dock.ts` for all 28 docks on both sites. Expect each to answer full rig, with 41 m clear and no contact along its path, or `straight-truck` with the length it found, and expect `straight-truck` for the twelve on the north-east wall of 50 Northland. No path may cross the raised pad at (724,−4274). Reserve one dock for two owners and expect one `in-use`. With Unit 100 `vacant` and Unit 300 `working`, expect docks to work with the office dark. On the kit stand at (573.34,168.3), in the gap of 4.27 − 2.591 = 1.68 m between the two boxes. Call `walk.perception.probe(pose, sample, true)` with one `appearance` point 1.3 m above the player's feet. From (573.34,180.3) with yaw 0, 12 m away along the gap, expect it seen. From (566.2,168.3) with yaw −1.571, behind a box, expect it hidden.

### The other 102 sites

10. Milestone 4, player view. Capture H1, H2, H3 and H4, then 20 more sites picked by seed 17 from 25 m in front of the main door. A reviewer given the four family descriptions and the 24 pictures must place at least 22 in the right family. H1 must show or list 3 docks and 3 drive-ins, and H3 5 docks and 1.
11. Milestone 4, wide view. Capture HW, JW and KW. No two neighbours within 150 m may share material, trim, window rhythm and entry together. Roof tops must match the records within 0.10 m, and no dock may face one of the seven streets. The audit must print 8, 37, 42 and 15 buildings and 277 docks and 157 drive-ins asked for, which is 311 − 34 and 168 − 11.
12. Milestone 4, edge cases. Plan made-up outlines of 100, 1,499, 1,500, 3,999, 4,000 and 28,465 m². Expect `workshop` twice, `flex` twice and `plant` twice, with 1, 1, 2, 5, 4 and 19 docks. Plan one plant with only 18 m of open ground on every side. Expect no dock, a named reason and a drive-in instead. Rebuild with the site list reversed and expect identical files.

### Lots and lawns

13. Milestone 5, player view. Capture A1, C1 and H2. Expect marked stalls, accessible stalls nearest the door, a curb, a lawn strip and one plate. Measure ten stalls at each site and expect 2.80 × 5.50 ± 0.02 m. Walk from the picnic table at 97 Randall to the front door along a clear path of at least 1.2 m.
14. Milestone 5, wide view. Capture AW, FW and JW. The 79 mapped lots must match their outlines within 0.10 m and hold 5,072 ± 250 stalls, 5% either way. A list must give each lot drawn by hand with its picture date. No stall, bin, table or sign may stand in a driveway, a dock path or a door.
15. Milestone 5, edge cases. In a test record fill a lot of 76 stalls and ask for a 77th. Expect the next lot of the site, then a legal street space, then `full`, and never a lawn. Check that this lot has two accessible stalls of each type. On the kit send the game's sedan of 1,480 kg over the curb onto the lawn at 5 m/s, and into the sign post at 10 m/s. The lawn must carry it, the car must lose speed, and the post must be drawn bent at 100 − 24 = 76 points.

### The working day

16. Milestone 6, player view. At G1 capture 05:20, 06:10, 14:10 and 22:40, and at F2 21:00. Expect Piller's dark at 05:20 and 22:40 except for wall lamps and lot lights, and Unit 100 dark at every hour. At A1 on 6 October expect the street door unlocked at 08:00, not at 07:59, and locked at 16:00. On Sunday 11 October at 10:00 expect this item to ask for no more than one car in twenty stalls anywhere. The church at 50 Northland may add its own through `places-of-worship`.
17. Milestone 6, wide view. Capture JW at 10:00 and at 20:30. At 10:00 read demand from `state()` with all staff present: 4,365 people and 3,710 cars, each ± 5 for rounding. At 20:30 expect offices with one bay in six lit or fewer, plants lit, and lot lamps on. Read `shift-end` for Broil King at 15:00 and expect 95 people and 81 cars spread over 20 minutes, with no minute above 9.
18. Milestone 6, edge cases. Jump from 14:55 to 15:25 and expect one `shift-end` and one `shift-start` for each plant, no replayed traffic and the second shift inside. Move the air between 10.1 and 11.9 °C ten times and expect no drive-in to move. Set 1 July 2027, a Thursday, and expect every site of this item closed, and 2 August 2027, the Civic Holiday, and expect them working. On the kit set the unit `sealed`, reload with the browser script, and expect it still sealed. Then call `clearState` with another owner and expect no change, and with the first owner and expect the scheduled state. Cut the power on the kit and expect the inner door to open from the exit side only, and the reader to refuse for lack of power.

### The whole park

19. Milestone 7, player view. Capture A1, F1, G1 and H4 with 0.10 m of snow, in heavy rain, and at night. Expect snow on roofs, tables and the raised pad, none on walls or in lobbies, stall lines hidden, and wet asphalt with reflections. On the kit hit the precast panel, the ribbed metal and the glass entry with the 1,480 kg sedan at 15 m/s, square on. At a reported speed of 15 m/s expect the panel standing at 100 − 18 = 82 points, the metal dented at 100 − 37 = 63 and the glass broken. At any other speed expect the formula's points. Expect damage on the car each time, and the same points and looks after a reload.
20. Milestone 7, wide view and coverage. Capture AW, BW, CW, EW, FW, GW, HW, JW and KW. Run the final audit and expect 113 sites, each with a family, look, floor, roof, state, unit list and at least one door. The docks placed and dropped must add up to 311. Each dropped dock needs a reason.
21. Milestone 7, edge cases. On the page call the provider's own `stage`, `publish` and `dispose` for one cell 20 times, and expect the same number of meshes, barriers, lights and listeners. In the game call `fault('stage')`, walk into the next map cell, and expect the player's move to finish and one warning. If the circle does not reach the parks yet, report the live view as not done, not as passed. Save this item's record with ten changed tenants and three sealed units and expect under 4,000 bytes and no parts or reservations in it.
22. Milestone 7, reduced against full detail. Capture all 23 views with normal detail and again with everything at L0, by day, at night and with 0.05 m of snow. At most 1% of the pixels covered by this item may differ by more than 8 of 255 in any channel, chosen, and no outline may move by more than 0.5 px. Walk from 55 to 65 m and from 175 to 185 m from 605 McMurray in 0.5 m steps and apply the same rule to each step. Nothing may pop.
23. Milestone 7, speed. At (1050,−4160), (934,−4118) and (1130,−4104), turn once through 360° in 120 updates, in three runs after 10 s of warm-up, with this item's work inside `scope` from `performance-budget`. `scope` measures only while a recording session is connected. The built `session.mjs` opens the whole game, so the page connects its own session with a real clock. Take the 114th of 120 in order, then the middle of the three. Chosen limits are 0.4 ms on desktop and 0.8 ms in the 844×390 touch layout. For the main view the limits are 320,000 and 110,000 triangles and 180 and 90 draws. For shadows they are 80,000 and 30,000 triangles and 40 and 16 draws. New textures may take 19,573,552 bytes on desktop and 4,893,488 on phones. Record the same turn without this item first, since no baseline exists, and report both.

At every milestone the tests named in Interfaces must still pass.

## Out of scope

- People, their days, desks and shifts: `office-workers-routines` and `manufacturing-and-warehouse-workers`.
- Dock doors, plates, bumpers and hall frames: `warehouses-and-plants`. Racks, machines and goods: `industrial-interiors`. Rooms behind the badge door: `office-interiors-generator`.
- Trucks, trailers and deliveries: `semi-trucks-and-trailers` and `goods-movement-truck-trips`. Parked cars: `parked-vehicles`.
- Who rents a unit, who employs whom, and sign shapes: `commercial-unit-tenancy`, `employers-and-workplaces` and `business-signage-family`.
- General lot surfaces, lamps, bins, picnic tables and fences: `surface-parking-lots`, `parking-lot-lights`, `dumpsters-and-donation-bins`, `picnic-tables-and-firepits` and `chain-link-fences`. This item gives positions and draws plain stand-ins until they exist.
- The church at 50 Northland Road: `places-of-worship`. The clinic at 490 Dutton Drive: `medical-clinics`.
- 510 Dutton Drive: `service-clubs-and-halls`. The depot at 518 Dutton Drive: `transit-depots-and-layovers`. 600 McMurray Road: `tow-and-impound-yards`. Open yards north of the parks: `heavy-industrial-yards`.
- The office campus on Northfield Drive West and Weber Street: `waterloo-corporate-campus`. Other offices and small units in the city: `suburban-office-buildings` and `light-industrial-units`.
- The rail line and its crossing at Randall Drive: `waterloo-spur-line`. Streets, sidewalks and the parkway belong to their road items.
- Ground heights: `city-terrain-elevation`. Trees: `city-tree-inventory` and `private-and-woodlot-trees`. Plowing: `snow-clearing`.
- Sound beds: `ambience-industrial-areas`. Piller's main plant on Wismer Street and Clearpath's main office are elsewhere.
