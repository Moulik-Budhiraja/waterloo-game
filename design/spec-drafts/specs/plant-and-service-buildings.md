# General Services Complex, Central Services, Commissary and service buildings

## Summary

This item builds the working back rooms of the University of Waterloo: the General Services Complex (GSC), the Central Services Building (CSB), the Commissary (COM) and ten small service buildings. Today GSC and COM are plain boxes with house windows and no doors, and GSC has one flat height where the real building has three.

The player will be able to cross a real service yard with vans, scrap bins and a loading dock, go in by Door 6, follow the hall up to the lobby, and queue at room 1101 for parking or keys. The Special Constable office in the Commissary is open day and night. Workers arrive before 7:00, open roll-up doors, unload trucks and go home in the afternoon. Shapes come from laser survey and aerial photographs. Room numbers and hours come from university pages. The floor plans need a login, so most room positions are inferred and marked so.

## References

All read on 24 December 2026. No photographs of the fronts or interiors were found, so brick, door and window details are chosen unless a source is named.

### What the buildings hold

- [Sustainable Transportation](https://uwaterloo.ca/sustainable-transportation/about): the parking office is GSC 1101, open 7:30 a.m. to 5:30 p.m. A [notice of 30 November 2026](https://uwaterloo.ca/sustainable-transportation/news/gifts-tickets-november-30-december-22) uses GSC 1112 for a gift drive until 22 December. This spec keeps 1101 as the counter and puts 1112 behind it.
- [Key Control](https://uwaterloo.ca/facilities/services/key-control): also GSC 1101, 8:00 to 11:30 and 12:00 to 4:00, Monday to Friday, more than 50,000 key transactions a year.
- [How to find Facilities](https://uwaterloo.ca/facilities/about/how-find-us): guests park behind GSC, enter by the rear entrance, Door #6, follow the hall to the main entrance, then take the stairs or elevator to reception on the 2nd floor.
- [Department mailrooms, September 2025](https://uwaterloo.ca/central-stores/sites/default/files/uploads/documents/dept-mailroom-locations-sept-2025.pdf): Key Control and Parking 1101, CUPE 793 1301, Plant Operations 202 and the Tool Crib in GSC. In COM, Conflict Management 115, Safety Office 116 and Police 151.
- [Facilities contacts](https://uwaterloo.ca/facilities/contacts), for room numbers and functions only: mechanical 103A, building services 105A and 105B, electrical 109A, client services 1102, projects 1122, fire compliance 1123, Fleet and Vehicle Shop 1124, custodial managers 1141, Campus Services 1144.
- [Facilities](https://uwaterloo.ca/facilities/): over 350 staff and a 24-hour service line. [Building Services](https://uwaterloo.ca/facilities/services/building-services): carpentry, painting, masonry, signs and locks. [Custodial](https://uwaterloo.ca/facilities/services/campus-services/custodial-services): mainly 6 p.m. to 6 a.m., Monday to Friday. [Central Plant](https://uwaterloo.ca/facilities/services/central-plant): watched 24 hours a day.
- [Special Constable Service](https://uwaterloo.ca/special-constable-service/): on duty 24 hours every day, office in the Commissary.
- [Loading guidelines](https://uwaterloo.ca/sustainable-transportation/parking-loading-and-unloading-guidelines): 15 minutes at a dock without a permit, for active loading only.

### Shapes and yard

- [Ontario laser surface model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DSM_LidarDerived/ImageServer): more than 2,500 height samples on the roofs, the yard and ten sheds. A survey height minus 329.9 m gives the game height. Yard asphalt then agrees within 0.3 m.
- [City of Waterloo aerial archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layers 44 (spring 2026, 10 cm), 43 (summer 2025) and 8 (August 2023, 7 cm). It shows the round island with 9 to 20 vehicles, a white cube truck backed to the same inner corner each year, three open bins and a pad on the east wall, a fenced pad with a tank and drums, and an overhead pipe bridge from COM to GSC.
- [University parking stall survey](https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/2025MasterParking_Stalls/FeatureServer/0), edited 20 November 2025: positions of five Special Constable stalls, six Plant Operations stalls and nine north of COM, seven of them for visitors.
- [OpenStreetMap](https://www.openstreetmap.org/way/350394201): GSC outline, two levels, red brick, main entrance with limited wheelchair access. The Commissary has two entrances and a police point.
- [Photograph of the stack, 2012](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_Smokestack.jpg): dark purple-brown brick with pale joints and a black ladder. The game's stack is tan. This note goes to `energy-research-centre-central-plant`.

### What to keep, replace and delete

- Keep `districtPlant` and `districtStack` in `src/district.ts`. Their roof heights agree with the survey within 0.15 m: 13.1, 14.8, 21.8 and 25.3 m. Change only the fans and add the missing screen, below.
- Replace the generic walls that `Architecture.make` draws for GSC and COM, their far faces, their single-height collision in `Physics.shells`, and the walls and heights of the ten sheds.
- Delete nothing else. `nongame` in `tools/map.mjs` leaves `visit` unset on GSC, COM and CSB, which keeps them out of the generic interiors, which would fill them with lecture rooms. The game therefore treats a player inside them as outdoors, so this item adds its own way in, described under Interfaces.

## Player experience

A walk along William Tutte Way shows a long, low, red-brown brick building with trade shops behind its windows. At the Ring Road corner it steps up to two storeys around the main door. Behind it a one-way lane circles an island of white vans. A saw runs somewhere, and a roll-up door rattles up.

Door 6, in the corner of the yard, opens into a plain painted hall with bulletin boards, hand trucks and shop doors. The hall climbs a ramp to the lobby. Two people wait at the counter in 1101 under a sign for parking and keys. A clerk says what they can help with, or that keys are back at noon.

At night most of it is dark. One bay is lit for the custodial crew. Across the lane the Commissary has one bright glass office with a constable at a desk. The plant hums behind its louvres.

The player can go everywhere the public can. Staff areas have doors that are often open, and walking in brings a remark, not a wall. Bins ring, crates tip, a roll-up door stops on a pallet and a car dents a bollard.

## Behaviour and numbers

### Frames

Positions are metres east (x) and south (z), and heights are game y. Each building has its own frame, with u along its south wall toward Ring Road and v back from that wall:

x = Ox + u·a + v·b, z = Oz + u·b − v·a

|Building|Ox, Oz|a|b|
|---|---|---|---|
|GSC|−110.61, −347.86|0.8949|−0.4462|
|COM|−94.14, −434.68|0.8972|−0.4416|
|CSB|−150.79, −390.65|0.9070|−0.4211|

### Outside shapes

Survey tops are the median of the samples in each part, to 0.1 m.

|Part|u range, v range|Top y|Now|
|---|---|---|---|
|GSC west and south wings|0–27.9, 0–55.3 and 27.9–59.6, 0–27.8|9.5|11.6|
|GSC centre|59.6–75.7, 0–25.5|12.9|11.6|
|GSC centre, strip on the yard|59.6–75.7, 25.5–27.8|9.5|11.6|
|GSC east block|75.7–114.5, 8.9–55.9|12.5, with 12.8 over the first 1.6 m|11.6|
|GSC entrance block|75.7–81.5, 3.8–8.9|13.1, rising to 14.6 over v 3.8–7|none|
|GSC entrance canopy|81.5–83.5, 4–8.9|9.5, underside 9.2|none|
|COM, whole roof|mapped outline|9.6, with a white parapet across it at v 15.2, chosen 0.4 m high|10.5|
|COM south eave|40.0–56.4, −7.3 to −4.9|9.6, underside 9.2|none|
|Pipe bridge|(−46.50, −450.88) to (−47.72, −442.26), 2.0 m wide|11.0, underside 9.6|none|

The entrance block and the eave stand outside the mapped outline, so they come from the survey, not from the map. The bridge deck is chosen 1.4 m deep, because only its top was measured. Its underside is 4.1 m above the lane at y 5.5. The fleet's 3.35 m box truck passes, and anything over 4.1 m hits it. The tallest car body in the game today is 1.81 m.

Walls are red-brown brick (#8A4A38 average, joints #B9AEA0) in 203 × 67 mm courses on a 0.4 m concrete plinth, with 0.15 m zinc parapet caps. The map says only "red". The rest is chosen. Windows are chosen as 1.8 × 1.2 m aluminium units, sill 1.1 m above the inside floor, every 3.6 m in the shops and offices and none in stores. GSC has two canopies on William Tutte Way, seen in the aerials and survey, over glazed double doors 1.8 m wide in the wall at (−63.09, −371.55) and (−83.76, −361.25). Each canopy is 3 m wide and 2 m deep, with its top at y 8.0. Eight mushroom vents and six box units stand on each large GSC roof part.

CSB keeps its shape. Two changes follow the survey and aerials:

- Each of the two cooling banks has three fans 3.6 m wide in place of six small ones.
- An open steel screen stands around the banks at u 32.5 to 48.5, v 14.4 to 42.0, from the deck at y 14.7 to y 20.5. Its last 3.3 m overhang the mapped wall on four steel posts. Posts are chosen, because the ground below was not visible.

### Floors

|Place|Floor y|Why|
|---|---|---|
|GSC lobby, 1101, centre, east block|5.70|ground at the main door is 5.66|
|GSC shops, hall, vehicle shop, Door 6|4.70|ground outside is 4.45 to 4.61|
|GSC receiving|5.55|1.04 m above the yard at 4.51, a normal dock height|
|GSC second floor|9.35|3.55 m below the centre roof at 12.9|
|COM|5.80|ground at its doors is 5.69 to 5.78, and 4.77 to 4.80 at the dock, so the dock is 1.0 m high|
|CSB plant and control room|5.50|ground outside is 5.33 to 5.53|

Outside Door 6 and the shop doors the ground is 0.09 to 0.25 m lower. Concrete aprons 2.5 m deep, at most 1:10, make up the difference. The basements of GSC and COM are marked restricted in the registry. Their stair doors stay locked and nothing is built below.

### Rooms

u and v are inside faces. "Published" means the number and use come from a source above. The position is inferred in every case, from the Door 6 route, the entrances and the outline. In Node every rectangle but the entrance block lies inside its mapped outline, and none overlap. The offices 1107, 1112 and 1113 open only from 1101, because the ramp runs past their other wall.

|Building|Room|u range, v range|Basis|
|---|---|---|---|
|GSC|Lobby and entrance block|60.0–75.7, 0.4–8.3 and 75.7–81.5, 3.8–8.9|published route|
|GSC|1101 Parking and Key Control|60.0–69.9, 8.7–15.9|published|
|GSC|1107, 1112, 1113 offices|60.0–70.5, 16.3–20.2|published|
|GSC|Door 6 hall and ramp|70.9–73.1, 8.3–27.4, rising 1.0 m over v 20.4 to 8.4, 1:12|published route|
|GSC|Shop hall|28.3–70.9, 20.6–23.0|inferred|
|GSC|Carpentry|0.4–27.5, 0.4–19.1|published use|
|GSC|Signs and paint|27.9–41.9, 0.4–20.2|published use|
|GSC|Mechanical and metal, 103A|42.3–59.1, 0.4–20.2|published use|
|GSC|Receiving|28.3–42.5, 23.4–27.4, with a goods ramp at u 34.9–41.7, 1:8|inferred|
|GSC|Tool Crib|42.9–52.0, 23.4–27.4|published use|
|GSC|Custodial store|52.4–59.1, 23.4–27.4|inferred|
|GSC|Break room|59.9–70.5, 23.4–27.4|inferred|
|GSC|Vehicle Shop|12.3–27.5, 28.2–54.9|published use|
|GSC|Stair, stair hall, elevator|76.1–79.0, 9.3–15.9; 79.4–83.4, 9.3–17.0; 83.8–85.9, 9.4–11.6|published route|
|GSC|East corridor and Ring Road spur|76.1–112.0, 17.4–19.6 and 98.4–100.6, 10.2–17.4|inferred|
|GSC|202 reception, second floor|76.1–87.9, 17.4–25.4|published|
|COM|151 Special Constable lobby and desk|47.0–56.0, 24.3–31.9|published, at the mapped door|
|COM|Dispatch, seen through glass|41.4–46.6, 24.3–31.9|inferred|
|COM|Hall|30.8–56.0, 14.4–16.6|inferred|
|COM|115, 116, washrooms 111 and 114|44.4–56.0, 8.2–14.0; 38.0–56.0, 17.0–23.9; 34.0–44.0, 8.2–14.0|published|
|COM|Stores and dock hall|0.4–30.0, 0.4–23.4|inferred|
|CSB|Control room, plant front|39.4–46.7, 14.8–21.4; 38.0–46.7, 21.8–38.2|published use|

All other rooms stay closed. Where they have a window, a room 3.0 m deep with a desk, shelves and blinds stands behind the glass, so no window is painted on. The east corridor has closed doors for 1102, 1122, 1123, 1124, 1141, 1144 and 1301, with numbers and functions and no staff names.

The stair has 22 risers of 165.9 mm and treads of 280 mm in two flights, which makes 3.65 m. The elevator is the game's own (`Room.elevators` and `src/lift.ts`): a floor menu opens at the doors and puts the player at the other stop at once. No car rides between floors. The one seen behind the doors is 1.6 × 1.8 m.

### What stands in the rooms

- **1101.** A 6.0 m counter at v 11.9, 1.07 m high with a 1.2 m lowered part at 0.86 m, parts the public side from the clerks. Parking is on the left and keys on the right. Behind are two desks for each, a steel key cabinet 1.8 m wide with 480 hooks, a printer and a pay terminal. The public side has six chairs, a writing shelf, a map of parking lots and a hanging sign: "PARKING" and "KEY CONTROL" with the hours above.
- **Shops.** Carpentry has a table saw, panel saw, two benches, a lumber rack and sheet goods. Signs has a plotter, a cutting table and blank panels. Metal has two welding bays with curtains, a pipe rack and a drill press. Every shop has a first-aid box, an extinguisher and floor lines. Each machine keeps a chosen 0.9 m of free floor around it.
- **Vehicle Shop.** Two post lifts, a tyre rack, an oil bench and a parts cage. It holds three vehicles, one always on a lift in working hours.
- **Receiving and Stores.** Pallets, a pallet jack, a hand truck, strapping and cartons. COM has 3-high racking for 36 pallets, a walk-in cooler of 5 × 4 m at 3 °C and a freezer of 4 × 4 m at −18 °C, the usual food store temperatures.
- **151.** Six fixed chairs, a glazed desk with a speaking slot, a lost-property shelf, a phone, a notice board and a locked door to dispatch. There are no weapons or cells, and screens show plain maps.
- **CSB.** The control room has a 5 m desk with pump and temperature screens, seen through a 4 × 1.5 m window. The plant front shows three pumps, coloured pipes and a closed inner wall at u 38. Boilers, chillers and the hall beyond belong to `energy-research-centre-central-plant`.

### The yard

|Thing|Position|Detail|
|---|---|---|
|Island|centre (−87.0, −414.0), radius 13.8|0.15 m kerb, dropped for 6 m on the south-east|
|Island bays I1–I5|(−92.06, −410.70), (−89.37, −412.03), (−86.69, −413.37), (−84.00, −414.71), (−81.32, −416.05)|3.0 × 5.7 m, along v|
|Island bays I6–I10|(−94.91, −416.42), (−92.23, −417.76), (−89.54, −419.10), (−86.86, −420.44), (−84.17, −421.78)|the same|
|Fenced store|centre (−88.22, −404.12), 6.0 × 4.5 m, inside the kerb|1.8 m chain-link, one fuel tank of 2,000 L, six drums, four yellow bollards|
|Bins|(−66.16, −425.00), (−64.38, −421.42), (−61.74, −416.14)|open steel, 3.6 × 1.8 × 1.4 m: metal, wood, general|
|Pad|(−68.17, −428.35), 3.0 × 3.5 m|concrete, compactor for cardboard. Moved 1.4 m east of the aerial to clear a bin and the mapped lane|
|GSC dock|door centre (−93.30, −387.55)|one door 2.4 × 2.7 m, 6.9 m truck place, bumpers, stop lamp|
|Vehicle Shop doors|(−103.74, −396.54), (−106.42, −401.91), (−109.10, −407.28)|roll-up, 3.6 × 3.6 m|
|Door 6|(−58.58, −404.87)|1.00 × 2.144 m steel with a wired-glass pane, the only size of the door family's `service` stock|
|COM dock|doors at (−72.61, −445.28) and (−69.02, −447.04)|two doors 2.4 × 2.7 m, yellow hatched zone 8.1 × 7.3 m|
|CSB doors|personnel (−118.18, −432.25), roll-up (−121.13, −438.60)|1.00 × 2.144 m and 4.0 × 4.5 m|

A 6.90 m truck at the GSC dock, the fleet's longest, has its nearest corner 21.4 m from the island centre. The lane's mapped outer edge there is at 21.9 m, so the truck stands 0.5 m into the lane. With the fleet's places FAC1 to FAC14 full, a 2.10 × 5.4 m body still gets round, with about 0.2 m on each side at the tightest point. Nothing longer may use that dock.

Stalls surveyed in 2025 get painted lines and signs. Five are for Special Constables: (−84.5, −470.2), (−85.8, −472.9), (−87.0, −475.4), (−88.3, −478.0) and (−94.5, −473.3). The first four are moved 1.1 m west of the survey to clear the mapped COM wall. Three are for Plant Operations: (−78.4, −438.2), (−75.9, −439.5) and (−73.6, −440.7). The other three surveyed Plant Operations stalls, at (−96.0, −439.5), (−108.2, −463.7) and (−105.7, −458.4), fall on the west wall of COM in the map, so they are left out. The nine stalls north of COM get lines only, and one that touches a wall, a lane or a fleet place is left out and listed.

### Vehicles

`campus-service-vehicles` will own every campus vehicle, its base places and its rounds. Only its spec exists. When it is built, this item adds places:

- `registerBase('gsc-island', …)` with I1 to I10. The fleet's own places FAC1 to FAC14 line the island's edge and block the way out, so these ten units are long-stay. This item holds each with `lease`, so the fleet never sends one on a round. It releases and leases them again at 03:00, when no player is within 120 m, so the mix changes.
- `registerBase('com-lane', …)` with the three Plant Operations stalls.
- `registerStop` for `gsc-dock`, `com-dock-a` and `com-dock-b`. No round of the fleet goes to these, so this item must send vehicles there, as Deliveries says.

The five constable stalls are paint and signs only. The fleet keeps its five constable SUVs at COM9 to COM13, and a base here would fill with vans.

A place with less than 0.2 m of clearance to any existing place is dropped and listed. The game has no van or pickup today, only four car bodies. Until the fleet exists, ten still vehicles stand on the island, white `utility` and `hatch` bodies without keys, and nothing drives. With or without the fleet, one still white box van stands at the GSC dock from 9:00 to 11:00 on workdays. It reuses the 6.4 m van that `delivery` in `src/west-dock.ts` draws, which milestone 2 exports.

### Doors

Hinged doors, outside and inside, use `exterior-door-family`, so opening, slamming, blocking and damage follow the shared rules. That family has `rolling` and `sectional` doors too, but only 2.13 m high and with a fixed 8 s travel. This item adds a taller roll-up door:

- It moves at 0.20 m/s, which is chosen. A 3.6 m door takes 18.0 s, a 2.7 m dock door 13.5 s and the 4.5 m CSB door 22.5 s.
- A 1.0 kN safety edge stops it on contact and sends it back up 0.3 m. A person under it is touched, not hurt. A crate stays where it is.
- An inside button opens, stops or closes it, and staff have a key switch outside. With the power out, a chain moves it at 0.05 m/s.
- Shop doors stand open in working hours above 12 °C when it is not snowing and rain is below 6 mm/h, and shut otherwise. A dock door opens only while a truck is at it.

### Hours and staff

Hours apply Monday to Friday. A day with `closed` true in the game clock's record counts as a Sunday. That covers the Ontario statutory holidays, the Civic Holiday and the extra closing days in the clock's term data. `events-calendar` lists events, not closures. Counts are chosen to suit 350 staff working mostly out on campus.

|Post|People|Hours|
|---|---|---|
|1101 parking counter|2|7:30–17:30|
|1101 key counter|2|8:00–11:30, 12:00–16:00|
|1107, 1112, 1113|3|8:00–16:30|
|202 reception|1|8:30–16:30|
|Tool Crib|1|6:30–15:00|
|Carpentry, signs, metal|2, 1, 2|7:00–12:00, 12:30–15:30|
|Vehicle Shop|2|7:00–12:00, 12:30–15:30|
|GSC receiving|1|7:00–15:30|
|Custodial lead|1|17:30–6:00|
|COM 116 and 115|2 and 1|8:30–16:30|
|COM stores|2|6:00–14:30|
|COM 151 desk and dispatch|1 and 1|always, changing at 7:00, 15:00 and 23:00|
|CSB control room|1|always, changing at 7:00, 15:00 and 23:00|
|CSB plant|1|7:00–15:30|

The ten small buildings have no post. At 10:00 on a workday that is 17 people in GSC, 7 in COM and 2 in CSB, 26 in all. At 11:45 it is 24. At 3:00 it is 4: the custodial lead, two in COM and one in CSB.

Trades leave GSC between 7:15 and 8:30 and most return by 15:30. Then, and again from 15:00 to 16:00, 12 more people pass through the yard, each walking between a door and a vehicle. Six custodial workers gather in the custodial store at 17:45 and leave by 18:00. Sunday has only the round-the-clock posts, 3 people. `campus-operations-staff` replaces these people with named workers when it exists.

The player can talk only to someone in `crowd.selected`, and that needs a numeric city ID. So each post is a `Room.patron` slot, which `Crowd.find` already turns into a resident with a stable ID made from the building, the level and the slot number. Slots are added in one fixed order and never removed, one for each shift of a post. A new optional `absent` flag hides someone off duty. A worker who walks, indoors or in the yard, is moved by an entry in `crowd.guidance` under the same ID, as `navigation` does. The crowd shows at most 43 people on a laptop and 26 on a phone, nearest first, and the 12 yard walkers count toward that.

### The counter in 1101

Key Control handles over 50,000 transactions a year. Over 250 workdays that is 200 a day, and over 7.5 open hours 26.7 an hour. Half are taken as made in person, which is chosen. That gives 13.3 an hour, one every 270 s on average, each taking 75 s. Parking gets one person every 360 s, each taking 150 s, chosen. In the first two weeks of September and January both rates are three times as high, one key visitor every 90 s. Two clerks serve 96 an hour, so the line still clears.

Arrivals follow a Poisson draw with seed `gsc-1101/<date>`, set at the start of the day. The line stands from the counter toward the lobby at 0.9 m spacing. Three fit in the room and four in the lobby. An eighth person looks and leaves.

The player joins by standing in the line or pressing interact at the counter. If someone waits, the player gets the next free place. A clerk turns to the player within 1.5 s and offers what is open: parking questions, keys or directions. Anything that costs money or grants a key goes to its owner through `serve`. Without an owner the clerk gives the published hours and web address. A player who walks off loses the place after 5 s. If a counter closes, the clerk finishes the person at the desk, tells the rest and turns the sign.

### The constable desk

The street door is never locked. A person who comes in is greeted within 2.0 s when the constable is at the desk. The constable leaves the desk for up to 6 minutes, twice a shift. Then a "Press for service" button brings an answer in 10 s. The player can report something, ask about lost property or ask for directions. `campus-special-constables` receives the report. Until it exists the constable writes it down and thanks the player. A person who strikes someone or the glass starts the owner's response. Without the owner the desk shutter closes in 1.2 s, and people who saw the strike add a report through `CityState.incident`, as anywhere in the game. The game's one police unit, in `src/response.ts`, serves only two cases at the station. The game has no weapons yet.

### Deliveries

A delivery starts when a vehicle this item sent reports `arrived` at a registered stop, at 9:15 for the still van at GSC, or when a supplier's truck is placed. It takes a unit with `lease`, sends it with `command` and gives it back with `release`. If the unit answers `in-use`, that loading is skipped.

1. The dock lamp turns red at once. The receiver reaches the door in at most 25 s and opens it.
2. The dock plate folds down in 4 s and bridges up to 0.15 m of height and 0.40 m of gap.
3. The worker moves the load by hand truck, 4 cartons a trip, or by pallet jack, one pallet a trip. A trip takes 50 s in GSC and 70 s in COM. A usual load is 24 cartons, 6 trips and 300 s in GSC, or 4 pallets and 280 s in COM.
4. The plate folds, the door closes and the lamp turns green. A leased unit is sent back with `return`.

COM receives a supplier at 5:45 and 10:00 on workdays. Outside suppliers are not in the fleet, so their truck is a still copy of the GSC box van. It is placed and taken away only while the player is over 120 m off or cannot see the dock. One leased Food Services van loads at the COM dock ten minutes before each of the fleet's food rounds at 6:40, 8:40, 10:40 and 13:40, or only 8:40 and 10:40 outside teaching terms. If a dock is taken, the second waits in the lane for 10 minutes, then leaves and tries again an hour later. Cartons are real items on a shelf stock. GSC receiving holds up to 60 and COM 200, and each loses its stock in even steps by 15:00.

### Small service buildings

Ten small outbuildings in `campus.json` get one shared kit of walls, roof, door, vent, lamp and number plate. The aerials give the roofs. Walls and doors are chosen. A door's bearing is a yaw as in the checks, with 0 for north, and is the outward side of a mapped wall. In Node all ten have dry, free ground 1.4 m in front.

|OSM id and place|Position|Roof seen in 2026|Top above ground|Door faces|
|---|---|---|---|---|
|1584851119 Service Building|−169.8, 104.6|grey, eight-sided, pointed|4.4, now 4.0, eave 2.6|−1.708, toward the path|
|182921021 Mathematics shed|−168.1, −283.2|in deep shade, not confirmed|3.1|−2.702|
|141718301 Ron Eydt Village store|−863.4, 7.6|flat, grey with a pale rim|2.7, now 5.0|−0.843|
|726382521 Warrior Field|−629.2, −527.5|brown, flat|2.6, now 4.0|−1.114|
|727611560 Icefield west shed|−892.3, −601.1|dark grey metal, gable|2.4|0.377|
|727611561 Icefield east shed|−857.7, −602.9|white metal, gable|3.5|−1.179|
|883462121 Optometry plant|−113.5, −710.2|four white metal units, fenced|3.9, now 2.6|−1.232|
|966269132 Columbia Lake east|−824.2, −694.6|white, flat, in a hedge|3.2|0.440|
|966269133 Columbia Lake west|−827.0, −691.9|white, flat, in a hedge|2.8|0.404|
|966815556 Research park shed|−367.8, −915.8|dark grey shingle, gable|2.7|−1.146|

The Service Building, the Ron Eydt Village store and the Icefield east shed have a room inside with shelves, tools and a bulb. The other seven have shelving 0.6 m behind the door. All ten are locked. On workdays a grounds worker opens one of the three rooms at 7:20 and another at 13:20, works for 6 minutes and locks it. Seed `sheds/<date>` picks the two.

At the optometry plant four condenser units hum in turn above 18 °C, two at a time.

### Lights and sound

- Shop lights turn on at 6:20 and off at 16:00, corridor lights at 5:30 and 19:00, then one lamp in four stays on. 151, dispatch and the CSB control room are always lit. Fifteen wall lamps over doors and docks follow `night-light-rendering` at dusk. Shops 4,000 K at 400 lux, offices 3,500 K at 350 lux, all chosen. A room also needs a baked light map in `public/assets/lights/`. `tools/lightmaps.mjs` makes them only for buildings with `visit`, so it must take the rooms here too. Without the map the light that people see by reads 0 indoors, and a resident then notices only movement within 4 m.
- Sound comes from recorded, licensed sources through `sound-asset-pipeline`. Levels are at 1 m: roll-up door 72 dB, table saw 92, compressor 78, pallet jack on concrete 70, reversing beeper 87, counter bell 68, plant hum 70 at the louvre. The saw runs 6 to 20 s, with 40 to 180 s between, only while a carpenter stands at it. Closed doors and walls muffle through `audio-system` surfaces.

### Contact and damage

`damage-model` already registers every outside wall line that has an owner layout, every room's furniture, seats and panes, every shell window and every car, and the door family registers its doors. A second registration of the same key throws. So this item registers only what is new: roll-up doors, bollards, bins, the tank, drums, racks and the bridge, one part per piece at 100 CP. Divisors are the model's own: glass 0.2, laminated glass 0.4, drywall 0.5, wood and plastic 1, sheet metal 2, masonry and structural steel 4.

|Struck piece|What happens to it|What happens to the other body|
|---|---|---|
|Roll-up door|panels dent, and at 0 CP the curtain leaves its tracks and hangs. A gap 1.2 m high opens|a car keeps 60% of its speed through a broken door and stops at a whole one|
|Counter glass, windows|break as their class says, and shards stay until swept at the next 6:00|a thrown object passes with 70% of its speed|
|Bollard|leans up to 12°, never breaks below 40 km/h|a car stops and takes the full impact|
|Bin|slides at most 0.5 m and rings|a car stops, a person is pushed back without harm below 3 m/s|
|Carton, drum, chair, hand truck|a moving body with its own mass: 8, 35, 6 and 14 kg|a person slows by the shared push rule|
|Pallet rack|holds until an upright reaches 0 CP, then that bay falls in 1.5 s|people in the bay's 1.2 m are knocked down through the ragdoll service|
|Pipe bridge|insulation dents, steel holds|a vehicle over 4.1 m stops and dents|
|Fuel tank|dents. Tank and drums are registered with contents and litres, for later `fire` and explosion items|a car stops|

Repairs use `beginRepair`, `advanceRepair` and `finishRepair` under this item's bound producer, and `repairChanged` is only the event that reports them. A broken piece out in the yard is made good after 2 workdays and glass is boarded after 3 hours.

### Weather

Snow on the yard and roofs comes from `surface-weather-layer`. Doorways, dock and aprons are cleared by 7:00 after snow, with the layer's `correct`, which accepts only surfaces it already knows. Rain darkens brick to 1.5 m under broken gutters and leaves puddles in two yard dips 25 mm deep. A door mat in each lobby holds wet prints. In a power cut the counters close, emergency lamps last 90 minutes, a generator keeps 151 and CSB lit and doors use the chain.

## States and edge cases

- **Loading.** Shells load with the block. The GLB files are fetched during setup, because `Architecture.make` cannot wait, and their geometry is marked `userData.shared`, or `clearGroup` would destroy it at the first change of detail. Each floor is one `Room`. It loads when the player is within 74 m of an entrance on a laptop and 60 m on a phone, the range of the game's glazed buildings. Each place on a floor has its own fitting function. If one throws, its door stays locked, its windows show the lit 3 m room, one error is reported and the rest works.
- **Missing dependency.** `academic-corridor-kit` gives boards, benches and corridor doors. Until it exists, corridors have plain doors and no boards. `campus-service-vehicles` is covered above. `room-plates` accepts only rooms in its own reviewed list, and `campus-room-registry` has no released survey, so neither can name a door here yet. Until they can, plates come from `Room.plate`.
- **A setup error must not stop the game.** In the feature host an error thrown in `setup` stops every feature and the game does not start, and one thrown in `update` removes the feature until reload. A required feature that fails to start also stops the game, so no fallback for one is possible. This item catches its own errors in both places, clears its owner table so the old boxes and heights return, and reports once.
- **Someone inside at closing.** Office doors lock on the outside only, so people can always walk out. The clerk asks twice, 60 s apart, then closes the counter shutter.
- **Staff areas.** A worker who sees the player past a "Staff only" sign says so once, again after 20 s, then reports it to the `constable` owner, if there is one. Seeing uses `perception.probe`, which needs a clear line, the player within 55° of where the worker looks, and light: movement is seen up to 4 m in the dark and 40 m in full light. Nothing teleports the player.
- **Dock edge.** The dock is 1.04 m high. Walking off it is a normal fall, which `jump-and-landing` treats as safe. A wheeled thing rolls off and falls.
- **Player in the way.** Workers wait 3 s, ask, then walk around. If no way is left they set the load down after 15 s. A truck reversing to a dock stops 1.0 m from any body.
- **Player's car at the dock.** Deliveries wait. After 15 minutes the receiver speaks to the player if near, and tells `uw-parking-lots` if it exists.
- **Roll-up door on a vehicle.** The safety edge keeps the door 0.3 m above its roof until it leaves.
- **Queue.** If the player stands in the place of someone in line, that person stands one place back. A fight empties the line through Door 6 and the main door.
- **Time jumps.** After sleep or fast travel, people, doors, stock and lamps take their correct state for the new time in the first update. A half-done delivery is finished.
- **Midnight, daylight saving and holidays.** Shift hours use local time. A clock change keeps one custodial shift. A holiday that starts at midnight does not remove people already at work.
- **Two trucks, one dock.** `docks.ts` reserves the dock when it sends a truck. A second reservation returns `in-use`.
- **Saving.** Open doors, bin fill, dock stock and moved crates are kept here, and broken parts by `damage-model`. People and lines are rebuilt from the clock.
- **Wheelchair.** The main door, 1101, elevator, 202, 151 and 116 have a level way. The hall ramp is 1:12 with a level place at each end. The goods ramp at 1:8 is not a public way.
- **Touch and keyboard.** Every action uses the one interact input.
- **The map data changes.** If a building's outline differs from the stored checksum, that building stays as the old box and the build reports it.

## Interfaces

### Files

Code goes in `src/things/plant-and-service-buildings/`: `thing.ts`, `index.ts`, `frames.ts`, `shells.ts`, `rooms.ts`, `yard.ts`, `rollup.ts`, `docks.ts`, `counter.ts`, `posts.ts`, `sheds.ts`, `lab.ts` and tests. Blender scripts go in `tools/things/plant-and-service-buildings/` and exports in `public/assets/things/plant-and-service-buildings/`, with one `places.json` that holds every table above and checksums of the outlines.

Require these built features only: `campus-building-registry`, `campus-room-registry`, `room-plates`, `damage-model`, `level-of-detail`, `sign-face-generator`, `exterior-door-family`, `door-handling`, `interaction-arbitration`, `asset-pipeline`, `material-library`, `world-streaming`, `game-clock`, `weather-system`, `surface-weather-layer`, `night-light-rendering`, `resident-model`, `perception`, `physics-and-ragdoll`, `audio-system`, `sound-asset-pipeline`, `events-calendar`, `inventory-and-ownership` and `save-state`. `ctx.get` throws for a service that is not listed. `interior-shell-kit` is left out, because its `openShell` throws `legacy room` for a floor that the game's `Interiors` already holds, and these floors must be such rooms. The two unbuilt dependencies attach later with `attachFleet` and `attachCorridors`.

### What it uses

|Service|Calls|
|---|---|
|`campus-building-registry`|`local(id)` for the three buildings and the sheds, `levels`, `entrances`, `display`. Each can answer `unavailable`, for instance while the area is not loaded, and then this item uses `places.json`. The entrances of GSC and COM have a null portal, so this item supplies the portals itself|
|`campus-room-registry`, `room-plates`|nothing until they release these buildings. `attachFloor(room, inventory, signal)` throws for an inventory that is not its own, and the registry's `open` throws while it has no release. Until then numbers, plates and the two directories come from `places.json`, `Room.plate` and the sign generator|
|The game's `Interiors` and `Room`|one `Room` a floor for walls, openings, `decks`, `stairs`, `elevators`, `patrons`, light and collision|
|`exterior-door-family`|`bind('plant-and-service-buildings/<building>', revision, records)`, one owner a building, since one bad record or a late file fails the whole owner. The revision must rise at each call. Role `service` takes only 1.00 × 2.144 m, and `lobby` 0.8 to 1.2 or 1.8 to 2.4 m wide and 2.284 m high|
|`academic-corridor-kit`|`fit` and `mount` for the GSC hall and corridor and the COM hall, finish `era-1970`|
|`damage-model`|`registerPart`, `bindOwner`, `subscribe`, the repair calls|
|`physics-and-ragdoll`|`registerBody`, and `replaceParts` when a broken piece changes shape|
|`level-of-detail`|`registerPart` for each shell, room and yard group, `registerOpening` for each window and door. A lower level is used only once its proof is recorded|
|`campus-service-vehicles`|`registerBase`, `registerStop`, `on('arrived')`, `on('departed')`, `lease`, `command`, `release`|
|`events-calendar`|campus events, to keep a delivery off a closed lane. Closing days come from `game-clock`|

### What it offers

- `place(name)`: the pose and size of any dock, bay, door, counter or stall by name. An unknown name throws.
- `openAt(service, instant)`: whether parking, keys, reception, constables or safety are open, and when that next changes.
- `serve(service, owner, handler)`: an owner takes over what a clerk can do. The handler gets the actor and returns choices. One owner each for `parking`, `keys` and `constable`. A second gets `in-use`. The call returns a function that gives the post back.
- `posts(filter)` and `takePosts(owner, building)`: the staff table, and a way for `campus-operations-staff` and `campus-special-constables` to put their own people there. People in view finish what they do first.
- `dock(name)`: state, truck and stock. `on(kind, listener)` for `opened`, `closed`, `delivered`, `served`, `reported` and `broken`. A listener that throws is removed and reported.
- `fitService(outline, options)`: the small-building kit for any outline from 4 to 80 m².

### Who gets what

- `east-campus-hall` owns East Campus Hall and Central Stores.
- `energy-research-centre-central-plant` owns the boiler and chiller hall, the stack, its colour and steam, and the Energy Research Centre. It continues from the inner wall at CSB u 38.
- `campus-special-constables` owns constables' behaviour. This item owns the room and desk.
- `uw-parking-lots` owns permits, tickets and stall rules. `job-locksmith` and `mail-and-parcel-delivery` use `serve` and `dock`.
- `commercial-building-services` may replace bins, bumpers and lamps by reading `place`.

### Changes to existing code

- A small owner table in a new `src/block-owners.ts`, keyed by block ID. A streamed shed gets a new `Layout` object each time its area loads, so a layout cannot be the key. An empty table leaves every old path unchanged.
- `src/buildings.ts`: `make` asks the table before the generic path. For GSC, COM and the ten sheds the owner returns the group for near and far, at once. `tools/signage.mjs` also calls `make`, without features, and keeps the old path.
- `src/district.ts`: replace the six posts a bank with three fans and add the screen, near and far.
- `src/physics.ts`: in `shells`, a block with an owner gives its own wall lines and tops, each still carrying the layout as its owner. Canopies, the eave and the bridge go in `headers`, which have a base as well as a top. A separate `Bounds` for roll-up doors is read in `blocked` and `move`, because the door family replaces `homeDoors` whenever a door changes. `Physics.roof` is not changed: it gives the ceiling over a point, not the top of a building.
- `src/interiors.ts`: `scan`, the load queue and `buildInterior` accept a layout with an owner as well as one with `visit`. The owner gives its entrances, its load range and one builder a floor, and answers for the entrance block, which `Plan.at` places outside. That gives ceilings, indoor light and sound, dry floors, camera walls, people and the second floor. `visit` stays unset.
- `src/levels.ts`: `storeys`, `stopHeight` and `entranceLevel` ask the owner. A floor is at `base + stopHeight + 0.025`, so the stops are −0.055 and 4.595 for GSC, 0.245 for COM and −0.365 for CSB. In GSC, `Room.decks` raise the lobby by 1.00 and receiving by 0.85 and make both ramps. `Plan.floor` has no level and is not changed.
- `src/room.ts`, `src/crowd.ts` and the room readers in `src/things/perception/`: the `absent` flag on a patron.
- `src/connections.ts`: `talk` adds the choices from `serve` when the person is at a post.
- `src/west-dock.ts` exports its van, `tools/lightmaps.mjs` bakes the owned rooms, and `src/main.ts` adds the `serviceYard` getter to the fixed `walk` object.
- `src/city-skyline.ts` holds only the CSB stack and city towers, and the map view draws outlines without heights, so neither changes.
- Keep `stack` and its collision circle as they are. All tests that count buildings or venues must pass unchanged.

### Saved data

Version 1 in the world save: roll-up door positions, stock of three docks, fill of three bins, moved items by owner id and the date of the last shed visit. At most 6 kB. The damage model saves broken parts and the door family saves its own doors. A record with an unknown key is kept and ignored. A record whose version or `accepts` test fails is left in place by the save service, and the defaults are used.

### Lab

`walk.serviceYard` exists only on localhost with `?qa`. Milestone 1 gives `reset({seed})`, `view(eye, target, fov)`, `stand(name)` for the inside poses below, `detail(level)`, `failNext(kind)`, `step(seconds)`, `record()`, `cost()` and `dispose()`. Milestone 2 adds `door(name, order)`, `truck(dock, on)`, `under(door, body)` and `places()`. Milestone 3 adds `people(on)`, `queue(count)` and `ask(service)`. Milestone 7 adds `day(date, time)`, `deliver(dock)` and `arrivals(rate)`. Milestone 8 adds `hit(part, cp)`, `power(on)` and `drive(row, speed)`. A pinned clock stands still while `walk.step` runs, so `step` pins it again after each slice of simulated time. The item reads `ctx.clock.current()`, which follows a pin, unlike the clock service's `now()`. An unknown name throws.

## Coverage

|Words in the request|Where it is covered|Milestone|
|---|---|---|
|GSC|shell, shops, hall, lobby, second-floor reception|1, 3, 4|
|Parking office in room 1101|counter, hours, line, `serve`|3, 7|
|Central Services Building|corrected roof plant, control room, plant front, doors|1, 6|
|Commissary with the Special Constable office|shell, 151, 115, 116, stores|1, 5|
|Small service buildings|ten sheds with one kit|6|
|Yards|island, bays, bins, pad, fenced store, stalls|2|
|Trucks|ten island units, docks, still vans, fleet stops|2, 7|
|Loading docks|one at GSC, two at COM|2, 5, 7|
|Staff coming and going|posts, shifts, yard walks, custodial start|7|

Eleven more outlines are in the registry but have no block in `campus.json`, so nothing is drawn there now: the Bauer Warehouse, Columbia Greenhouses and two outbuildings, the Columbia Street shed, the service buildings at Columbia Lake and Westmount Fields, Research Advancement outbuilding, Optometry south building, Icefield field support building and Icefield north outbuilding. When the city layer draws one, it calls `fitService`. Roof 268467672 and the "Service Centre" 143668912 are not university service buildings.

Inferred, to correct if floor plans or photographs appear: every room position, wall and window details, the pipe bridge's depth, shed walls and doors, posts under the CSB screen and door numbers other than Door 6.

## Art direction

The look is worn and cared for: scrubbed concrete, chipped yellow bollards and tape marks. Dirt follows use. Forklift scuffs stand 0.1 to 0.9 m high beside docks, hand grime sits round push plates and tyre arcs lie at the island kerb.

Outside are brick and concrete, with white vans, yellow lines and red bins as accents. Inside are cream walls (#D9D2C0), a grey-green 1.2 m dado (#7C8A7E), sealed concrete in the shops and speckled vinyl tile in the lobby and offices. The colours are chosen.

Signs are part of the object, not decals that float. They use `sign-face-generator` in a plain sans face: "General Services Complex", "Commissary", "Door 6", "Shipping and Receiving", "Staff only", "Special Constable Service". There is no crest or logo. Staff wear plain navy work shirts, grey trousers and hi-vis vests in the yard. Constables wear the uniform given by `campus-service-vehicles` and their owner item.

All shapes come from Blender scripts and export as GLB with three levels. Render the shells beside the approved `exterior-door-family` storefront door and `interior-shell-kit` wall sample, and the yard pieces beside the `street-furniture-survey` bench, under the same light, to match edge wear and scale.

|Group|Full triangles|Middle|Far|Draw calls|Count in the worst view|
|---|---|---|---|---|---|
|GSC shell|26,000|7,000|900|5|1|
|COM shell with bridge|11,000|3,200|400|3|1|
|CSB additions|6,000|1,800|250|2|1|
|Shed kit, each|1,400|500|60|1 shared|2|
|Yard pieces, all|18,000|5,000|600|4, instanced|1|
|Room seen through an open door|14,000|3,500|none|4|3|
|3 m window room|600|200|none|1 shared, instanced|40|
|Person|budget of `resident-model`| | | |8|

The worst view looks from above the yard: 26,000 + 11,000 + 6,000 + 18,000 + 2 × 1,400 + 3 × 14,000 + 40 × 600 = 129,800 triangles if all were at full detail. The target is at most 90,000 triangles and 34 calls on a laptop and 45,000 and 20 on a phone, vehicles and people not counted. It can be met only when lower levels have passed their proofs. All counts are plans.

Textures: one outside set and one inside set, each with colour, normal and roughness maps at 2048², in KTX2 as BC7 on a laptop and ASTC 4×4 on a phone. One 2048² map with its smaller copies is 5.6 MB, so six are 33.6 MB. A 2048 × 1024 sign sheet adds 2.8 MB, 36.4 MB in all. Phones use the 1024 size, 9.1 MB. Downloads stay under 14 MB. Brick, concrete and tile use shared `material-library` finishes where they match, and then their share is not loaded twice.

Work each frame: 0.5 ms on a laptop and 1.0 ms on a phone with everything in view, and under 0.05 ms when the player is more than 250 m away. These limits are chosen and not timed. A `Room` is built in one go, and GSC is a large one, so milestone 3 must first time that build and split it if it takes over 8 ms.

## Milestones

```json
[
  {"title":"True shells for GSC, Commissary and Central Services","goal":"Replace the two boxes with surveyed heights, brick, windows, closed doors, the entrance block, canopies and pipe bridge. Correct the fans and add the screen on CSB. Fix collision and roof heights, with the lab."},
  {"title":"The service yard with island, bins, docks and roll-up doors","goal":"Build the island, bays, stalls, bins, fenced store and pads. Add working roll-up doors with a safety edge and closed bays behind them, and register places with the fleet or its fallback."},
  {"title":"Door 6 to the lobby, room 1101 and second-floor reception","goal":"Open the published public route: Door 6, ramp hall, lobby, parking and key counter with clerks, stair, elevator, room 202 and the east corridor with plates."},
  {"title":"Trade shops, Tool Crib, receiving and Vehicle Shop","goal":"Fit out carpentry, signs, metal, crib, custodial store, break room, receiving and the Vehicle Shop with machines, goods and floor marks, seen from hall and yard."},
  {"title":"Commissary with the Special Constable office and stores","goal":"Open 151 with its desk day and night, dispatch behind glass, rooms 115 and 116, washrooms, the hall and the food store with two docks."},
  {"title":"Central Services plant front and ten small service buildings","goal":"Build the control room, plant front and doors of CSB, and the shed kit on ten outlines with corrected heights, three real rooms and shallow interiors."},
  {"title":"Shifts, counter lines and truck deliveries through the day","goal":"Run the staff table, yard walks, custodial start, lines at 1101, greeting at 151, deliveries with stock, shed visits, holidays and time jumps."},
  {"title":"Damage, weather, night, saving, detail and speed","goal":"Register parts with their repairs, add snow, rain, power cut, lamps and sound, save the state, and pass the detail and speed limits on laptop and phone."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run. Positions, ground heights and arithmetic were worked out in Node from the present game data. The ground, the clock pin, `walk.go`, `walk.step` and the door family exist now. The shells, rooms, people, docks and `walk.serviceYard` do not, and the milestone named in each check delivers them.

Run on Ralph at 960 × 540, scale 1, with fresh storage and `?qa`. D is `2026-06-16T10:00:00-04:00`, Clear, a Tuesday. N is `2026-06-17T03:00:00-04:00`, Clear. S is `2026-12-14T21:00:00-05:00`, Snow.

1. Wait for the body class `ready` and for `walk.things.ready`. Call `walk.freeze()` and `walk.clockQA.pin(Date.parse(D), 'Clear')`.
2. Await `walk.go(east, south, yaw, pitch)`, which must return true, then `walk.streaming.drain()`.
3. Call `walk.serviceYard.reset({seed: 1101})`, set up the check, then `walk.step(1/60)`.

Yaw 0 looks north, and positive pitch looks down. Pitches assume an eye 1.68 m above the floor. Outside poses were free of walls in Node.

|Pose|East, south, yaw, pitch|Looks at|
|---|---|---|
|MAIN|−32.30, −390.26, 1.6077, −0.0179|GSC main door|
|TUTTE|−63.20, −355.86, 0.7408, −0.0640|GSC south wall|
|YARD6|−67.61, −409.53, −2.0474, 0.0037|Door 6|
|DOCK|−90.21, −398.82, 2.8732, −0.0315|GSC dock|
|SHOP|−97.13, −405.98, 2.3221, −0.0130|Vehicle Shop doors|
|POL|−52.63, −491.89, 2.5035, 0.0075|COM door of 151|
|CDOCK|−72.22, −435.44, −0.1307, −0.0186|COM docks|
|CSBY|−108.42, −432.37, 1.3390, −0.0379|CSB doors|
|BRIDGE|−37.51, −450.96, 2.0281, −0.2619|pipe bridge|
|SHED1|−164.40, 112.20, 0.6178, 0.0632|Service Building|
|SHED3|−854.50, 3.00, 1.9845, 0.0273|Ron Eydt Village store|
|SHED7|−107.50, −703.50, 0.7378, −0.0417|Optometry plant|

Inside poses for `stand(name)`, with the eye height in the third place:

|Pose|East, south, eye y, yaw, pitch|
|---|---|
|LOBBY|−56.47, −375.97, 7.38, −0.7278, 0.0204|
|R1101|−53.05, −387.06, 7.38, 1.5967, 0.0799|
|RAMP|−49.57, −386.79, 7.38, 0.4625, 0.0966|
|HALL|−58.14, −398.38, 6.38, 2.0333, 0.0135|
|CRIB|−75.82, −389.01, 6.38, 1.4226, 0.1034|
|VSHOP|−99.75, −385.68, 6.38, 1.1004, 0.0298|
|RECV|−90.80, −384.78, 7.23, 1.5782, 0.1198|
|R202|−41.05, −403.10, 11.03, 1.4167, 0.0650|
|POLICE|−58.30, −486.87, 7.48, 2.7439, 0.0623|
|STORES|−69.00, −449.28, 7.48, 1.4135, 0.0279|

Wide views use `view(eye, target, 55)` with x, y, z: YARDW from (−60, 55, −380) to (−86, 4.5, −410), FRONTW from (−10, 45, −360) to (−55, 8, −378), COMW from (−20, 34, −510) to (−68, 6, −462), CSBW from (−70, 30, −452) to (−112, 10, −430), COLW from (−806, 30, −676) to (−825.5, 16, −693), RONW from (−848, 14, 24) to (−863.4, 2, 7.6). Rooms load round the player, not the camera, so first take the player to YARD6 for YARDW, MAIN for FRONTW, POL for COMW, CSBY for CSBW, (−815, −688) for COLW and SHED3 for RONW.

1. Milestone 1, player views. D. Take MAIN, TUTTE, BRIDGE and POL. MAIN shows a taller entrance block with a canopy and the name on it. TUTTE shows one storey of brick with a canopy over glazed doors. BRIDGE shows pipes crossing the lane with sky under them. No wall has house windows, curtains or a front porch.
2. Milestone 1, wide views. D. Take FRONTW, COMW and CSBW. GSC steps up toward Ring Road in three heights. COM is lower than all of them. CSB has two banks of three fans inside an open screen, and its stack and sloped roof are where they were.
3. Milestone 1, heights in Node. The tops of the lines the owner gives `Physics.shells` match the table within 0.10 m for every part. The GSC heights differ as listed. On the lane under the bridge at (−47.1, −446.6), `phys.blocked` from the ground up is false for a body 4.0 m high and true for one 4.3 m high.
4. Milestone 1, edge case. D. Call `failNext('shell')` and `reset`. The old boxes, heights and collision return for all three buildings, one error is reported and the game keeps running. Change one outline point in a copied `campus.json` in Node: only that building falls back.
5. Milestone 1, existing game. The full test suite passes. In Node, `visit` is unset for GSC, COM and CSB, and the number of venues equals the number before the change.
6. Milestone 2, player and wide view. D. Take YARD6, DOCK, SHOP and YARDW. The round island is full of parked units, three bins and a pad stand on the east wall, and a fenced store with a tank is at the island's south side. No unit overlaps another or the kerb. Bollards, lines and stop lamp are visible at DOCK.
7. Milestone 2, places in Node. `places()` returns ten island bays, three lane stalls, three docks and five painted court stalls. Every pair, with the fleet's 27 places FAC1 to COM13, is at least 0.2 m apart, or the place is listed as dropped. A 2.10 × 5.4 m body drives lane 457 with FAC1 to FAC14 full and a 6.90 m truck at the GSC dock and touches nothing.
8. Milestone 2, roll-up door. D, at SHOP. `door('shop-2', 'open')` takes 18.0 s for 3.6 m, within 0.1. Half open and stopped, it stands at 1.8 m within 0.02. The GSC dock door takes 13.5 s and the CSB door 22.5 s.
9. Milestone 2, edge case. D. Put a crate, then the player, then a car under a closing shop door with `under`. Each time the door touches, stops within one step, and rises 0.3 m within 0.02. The player loses no health and the crate moves less than 0.02 m. Without the fleet, ten still vehicles and the still van are drawn and `record` lists the fallback once.
10. Milestone 3, player route. D. From YARD6 walk by held input through Door 6, up the ramp to LOBBY, then into 1101. The way is never blocked. The floor is 4.70 at Door 6, 5.20 at v 14.4 and 5.70 in the lobby, within 0.01. Take RAMP, LOBBY and R1101. The counter, both signs, clerks and six chairs are in view, and plates and signs are readable at 3 m.
11. Milestone 3, second floor. D. Climb the stair and then take the elevator down with its floor menu. The rise is 3.65 m in 22 steps. The menu lists two floors, and the player then stands at the elevator doors at y 5.70, inside the lobby floor's `Room`. R202 shows a reception desk. A chair 0.7 m wide passes the main door, 1101, the elevator and 202.
12. Milestone 3, hours in Node. `openAt('keys', …)` is true at 8:00, 11:29, 12:00 and 15:59 and false at 7:59, 11:30, 11:59 and 16:00 on 16 June 2026. `openAt('parking', …)` is true at 7:30 and 17:29, false at 17:30 and on Sunday. At 11:35 `next` says 12:00.
13. Milestone 3, edge case. D. Call `failNext('room')` for the next room, 1101. Its door stays locked, the windows show a lit shallow room, the lobby works and one error is reported. After `failNext('plates')` and `reset`, rooms open with bare doors.
14. Milestone 3, view from outside. D and then N, at MAIN and TUTTE. Every window has a room with depth behind it. Move 2 m sideways: the desks shift against the frame. At N all but one lamp in four of the corridor are dark.
15. Milestone 4, player views. D. Take HALL, CRIB, RECV and VSHOP. Open the shop doors with `door`. The hall shows doors to three shops and a crib window. VSHOP shows two lifts with a vehicle on one and daylight through the open doors. Every machine has 0.9 m of free floor, tested in Node with the placed boxes.
16. Milestone 4, wide view and edge case. D. Take the van away with `truck('gsc-dock', false)` and open the dock door and shop doors with `door`. YARDW shows the inside of the Vehicle Shop and the receiving room through open doors. Push the hand truck off the dock edge: it falls 1.04 m within 0.03 and stays in the yard. The player steps off and takes no harm.
17. Milestone 5, player and wide view. D, then N. Take POL, POLICE, STORES and COMW. At N the office is bright, its desk is staffed and dispatch is seen through glass, while the rest of COM is dark. COMW at N shows it as the brightest window of the building. Cooler and freezer have doors that open.
18. Milestone 5, edge case. N. With the constable away from the desk, press the button. A constable is at the desk 10 s later, within 0.5. `ask('constable')` without an owner writes one report to `record` and says thanks. Press the talk key in front of the constable: the normal talk panel opens, because the constable is in `crowd.selected`. Room 116 is locked, and someone inside can still get out.
19. Milestone 6, player and wide views. D. Take CSBY, SHED1, SHED3, SHED7, COLW and RONW. The control room is seen through its window with a person at the desk. The Service Building has eight sides and a pointed roof. The Ron Eydt store stands 2.7 m high, not 5. Two white sheds stand in the hedge at Columbia Lake.
20. Milestone 6, heights and edge case. In Node all ten tops match the table within 0.15 m and every door has a free standing place 1.4 m in front. Force the door of the Icefield east shed: there is a room with shelves. Force the Warrior Field door: shelves fill it 0.6 m in. `fitService` with an outline of 3 m² or one that crosses itself throws and draws nothing.
21. Milestone 7, staff counts. Use `day('2026-06-16')`. `posts` gives 26 people at 10:00, 24 at 11:45 and 4 at 3:00. Sunday 14 June gives 3 at 10:00. Canada Day, 1 July, gives 3, because the clock marks it `closed`. Walk past at 7:30 and 15:30: people go between Door 6 and the vehicles in the YARDW view.
22. Milestone 7, line at 1101. D. `queue(2)`, then join. The two ahead go to the two key clerks at once and leave after 75 s, within 1 s. The player is then called, and is greeted within 1.5 s of reaching the counter. `queue(7)` with all four clerks held busy: three stand in the room and four in the lobby, and an eighth leaves. In Node 1,000 ordinary workdays give a mean of 100 key visitors a day, within 2, and the same seed gives the same times.
23. Milestone 7, delivery. D. `deliver('gsc-dock')` with 24 cartons. The lamp turns red, the door is open at most 38.5 s later (25 + 13.5), the plate takes 4 s, six trips take 300 s within 5, the stock grows by 24, and door and lamp return. At CDOCK four pallets take 280 s within 5.
24. Milestone 7, edge cases. D. Stand in the worker's way in the hall: the worker waits 3 s, speaks and goes round. Close all space: the load is set down at 15 s. Park a car at the dock: no truck is placed or sent there. Jump from 10:00 to 3:00 in the middle of a delivery: stock is complete, doors are shut and 4 people are on duty after the first step.
25. Milestone 8, damage. D. `hit` the shop door with 199 raw CP: it is dented and closed, because sheet metal divides by 2. With 200 it hangs with a 1.2 m gap that a person can crawl through. Drive a car at 30 km/h into a bollard and a bin, and move a 4.3 m high test body along the lane under the pipe bridge. Each body does what the table says, and nothing passes through.
26. Milestone 8, winter night. S, at DOCK, MAIN and YARDW. Run `step(600)`, since the surface layer builds snow at 1 m in 12,000 s, to 0.05 m at most. Do not pin a snow depth, which would also cover cleared ground. Snow lies on roofs, bins and vehicles, and not under canopies or the bridge. Wall lamps light the snow and doors are shut. Move to 15 December at 7:00 with `day`: the aprons are clear. `power(false)`: 151 and the CSB control room stay lit, emergency lamps burn, and the shop door moves at 0.05 m/s.
27. Milestone 8, saving. D. Break one window, move a drum by 3 m, half open a shop door and take six cartons. Run `walk.things.flush()`, reload, and repeat setup steps 1 and 2 without `reset`, which would clear the record. All four are as they were, the record is under 6 kB, and people are at their posts. In a second run with a stored record of version 99, it is left as it is and defaults are used.
28. Milestone 8, detail. D, then N. At MAIN, YARD6, YARDW and COMW take one picture with `detail('full')` and one with the normal choice, with clouds, people and vehicles still. At most 0.1% of pixels differ by more than 2 of 255 in any channel, and none by more than 8. Walk from (−60, −338) to (−42, −372) and from (−27, −456.7) to (−57, −441) in 0.25 m steps: each step obeys the same limit against full detail.
29. Milestone 8, speed. D, then S. Hold YARDW, YARD6 and LOBBY for 60 s with fleet and people. This item stays at or below 34 calls, 90,000 triangles and 36.4 MB of textures on Ralph, and 20, 45,000 and 9.1 MB in the phone setting. Its work is at most 0.5 ms a frame at the 95th percentile on Ralph and 1.0 ms on a phone. From (−600, 0) it is under 0.05 ms. Entering the lobby, the yard and 151 at a run causes no frame over 33 ms.
30. Milestone 8, sound. D, at SHOP and HALL. Listen for the saw, compressor and roll-up door. Closing the shop door lowers the saw by at least 15 dB at SHOP. All sounds are listed with source and licence.

## Out of scope

- East Campus Hall, Central Stores, the Energy Research Centre, the boiler and chiller hall, the stack and its steam. Their own items build them.
- The fleet's vehicles, drivers and rounds, patrols, arrests and police rules, parking permits, tickets and towing.
- Real staff names, faces, badges, crests and private screens or files.
- Basements, utility tunnels and the closed offices beyond their windows.
- Working jobs in the trades, key cutting and food production.
- New ground levels or roads, or changes to the one-way lane.
