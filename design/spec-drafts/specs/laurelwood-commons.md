# Laurelwood Commons

## Summary

Laurelwood Commons is the neighbourhood plaza at 600 Laurelwood Drive, on the corner of Laurelwood Drive and Erbsville Road in the west end of Waterloo. This item builds its five one-storey buildings, 19 businesses, parking lots, two pylon signs and corner walkway on their real outlines. The player can walk into Food Basics, Shoppers Drug Mart, Eggstatic and The Java Garden during their real hours, and into the public front room of every other unit. Laurel Heights Secondary School stands across Erbsville Road, and its students can come over at lunch. The site is 4.2 km from the middle of today's map, so until the streamed city reaches it, it exists only on a private test page. Sources fix the outlines, tenants, signs and most hours, but the room layouts are inferred.

## References

All pages were read on 24 December 2026. No video was timed, and nobody visited the site.

### Place and buildings

* OpenStreetMap [grounds way 172816130](https://www.openstreetmap.org/way/172816130) gives the property edge. [Food Basics](https://www.openstreetmap.org/way/172816134), [Shoppers Drug Mart](https://www.openstreetmap.org/way/172816136) and [Eggstatic](https://www.openstreetmap.org/way/183099803) give three outlines. The same data gives the other two, the tenant points, lanes, lamps, accessible stalls, bins and bike racks. © OpenStreetMap contributors, ODbL.
* The City of Waterloo [aerial image archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026, at 10 cm per pixel, shows roofs, stall lines, pylons, the patio, the walkway, cart shelters and planting. Positions read from it are good to about 0.5 m. Take the layout from it when it disagrees with OpenStreetMap.
* The [Cushman & Wakefield listing for unit 310](https://cushwakewr.com/property/600-laurelwood-drive-unit-310-waterloo-on-in-line-retail-or-office-unit-for-lease/) gives 1,480 square feet. Its photos, uploaded in April 2024 and November 2025, show the store row, the inside of the unit, and Food Basics with the lot pylon. Take the brick, roofs, awnings, signs and heights from them.
* The [LoopNet listing](https://www.loopnet.ca/Listing/600-Laurelwood-Dr-W-Waterloo-ON/38478026/) could not be opened. Take only the building year, 2008, from its search summary; its 179 parking spaces are clearly fewer than the aerial shows.

### Businesses

* [Eggstatic's Waterloo page](https://eggstatic.ca/branches/waterloo-brunch-restaurant) gives the address as 610 Laurelwood Drive, its hours, halal kitchen, takeout and delivery. Photos dated 26 November 2025 show the dining room.
* [Shoppers Drug Mart store 1440](https://www.shoppersdrugmart.ca/store-locator/store/1440?lang=en) gives hours, holiday hours, the beauty department, injections and passport photos.
* [The Java Garden](https://www.thejavagarden.ca/) gives hours, the patio, soups, muffins, wraps, paninis and squares.
* Food Basics hours come from OpenStreetMap and agree with a web search result. The store's own page was not read.
* The other hours come from OpenStreetMap, except Twice the Deal and Stride, which are guesses already made by the landmark register.

### Neighbour

* The [Laurel Heights Secondary spec](laurel-heights-secondary.md) owns the school, its lunch times and the bus stop at the corner.

## Player experience

The player comes along Laurelwood Drive and sees low brown-brick buildings with dark roofs, white trim and small roof turrets. A tall pylon lists the shops. Behind the lot, the green band of Food Basics is the biggest thing in view.

The player walks between parked cars to Food Basics, passes the vegetables, goes along real aisles and comes out past the tills. Next door, Shoppers has beauty near the door and a pharmacy at the back. Eggstatic is a small separate restaurant with a terracotta wall and arched mirrors. The Java Garden is a corner café with umbrella tables beside the hedge.

A diagonal brick walk leads from the lot to the traffic lights and the high school. On school days, students can come this way for lunch.

The hours are real and visible. At 21:30 on a Tuesday only four shops are open. On a Monday, Eggstatic is dark and its notice says when it opens again.

A good version feels like one particular plaza: the store order is right, and each room shows through its own window. Avoid repeated shopfronts, painted windows, signs on doors that never open, and rooms bigger than their building.

This item adds no new button, wait or minigame. Walking, doors, sitting and buying follow their own items.

## Behaviour and numbers

### Position and directions

The world uses metres east and south. This spec uses a local frame:

* `u` runs northwest along the Food Basics and Shoppers fronts.
* `v` runs northeast, from the lot into those stores.
* `east = −4075.43 − 0.620265u + 0.784392v`
* `south = −217.32 − 0.784392u − 0.620265v`

The zero point is the south corner of Shoppers. Height 0.00 m is the shop floor and the walkways. The parking lot is 0.15 m lower (chosen, a normal curb height). Every walkway that meets a crossing or accessible stall has a ramp 1.80 m long, which is a slope of 1 in 12. Parent all geometry to one group at the zero point, to keep small steps exact this far from the map centre. Until real ground exists, the lot is flat. After that, each building keeps one level floor at its main door's height, with walls continuing 1.5 m below.

### Buildings

Corners come from OpenStreetMap. Areas were computed from them.

* Shoppers, unit 150, 1,514 m²: (0, 0), (0.4, 32.9), (32.2, 32.4), (32.2, 39.2), (44.1, 39), (44.2, 20.6), (44.2, 0).
* Middle row, 1,349 m²: (44.2, 0), (83, 0), (83.1, −3.9), (105.5, −3.9), (105.4, 20.6), (44.2, 20.6).
* Food Basics, 2,980 m²: (105.5, −3.9), (105.4, −17.4), (109.5, −17.4), (109.9, −24.5), (132.3, −24.2), (132.8, −17.2), (161.1, −17), (161.8, 25.3), (150.3, 32.5), (99.4, 32.4), (99.2, 25.6), (99, 20.6), (105.4, 20.6).
* Corner building, 200s, 326 m²: (−21.6, −73.3), (−21.4, −54.3), (−2.6, −54.4), (−2, −63.6), (−11.3, −73.7).
* Store row, 300s, 1,181 m²: (−8.3, −87.4), (−8.1, −77.5), (2, −67.6), (55.4, −68.5), (55.2, −87.5).
* Eggstatic, unit 400, 330 m²: (182, −87.4), (182.5, −72.4), (160.5, −72.1), (160.3, −87.2).

The total is 1,514 + 1,349 + 2,980 + 326 + 1,181 + 330 = 7,680 m². Shoppers, the middle row and Food Basics touch each other. Where they share a wall, build it once. The property has corners (−21.2, 49.9), (−22.6, −79.3), (−16.5, −89.5), (205.6, −91.1), (175.4, 32.1) and (128.5, 49.3), and covers 28,996 m².

### Heights

Food Basics was measured from the lot photo by fitting a camera to the mapped corners and the mast. Near heights are good to about 0.4 m and far ones to 0.8 m. The store row was scaled from a door in the other photo. "Chosen" values follow the aerial's roof shapes and normal shops.

* Food Basics: entrance box top 8.90 m, green band 4.80 m (chosen) to 6.80 m, tan block base 0 to 2.80 m, flat roof 6.50 m with its wall edge at 6.80 m.
* Shoppers: wall edge 6.50 m (chosen).
* Middle row: wall edge 6.50 m behind a sloped front roof from 3.60 m to 5.20 m (chosen).
* Store row and corner building: stone sill 0.40 m, glass head 2.80 m, striped awning 3.00 to 3.75 m, sign letters centred at 4.30 m, eave 4.60 m, roof top 7.40 m, turret tops 9.00 m (chosen).
* Eggstatic: same as the store row (chosen, because the aerial shows the same roof type).

Indoor ceilings are chosen: 5.20 m open steel in Food Basics, 3.60 m tile in Shoppers, 3.80 m open joists in Eggstatic, and 2.80 m tile elsewhere.

The store row, corner building and Eggstatic have dark shingle slopes around a sunken flat centre with a white edge. The row has seven turrets, at u 5, 13, 21, 29, 37, 45 and 52, all at v −71 (chosen spacing; the count comes from the aerial). It has white gables over units 315, 300B and Pet Valu (chosen from the visible part of the photo).

### Units and doors

Party walls are inferred halfway between the mapped tenant points. Unit 310 supports this: its bay is 8.0 m wide, and the photo gives 7.98 m between brick piers. Doors are inferred at the middle of each bay unless noted.

Each line gives the unit, business, bay and door position.

* 100, Food Basics: whole building; in (114, −24.45), out (128, −24.25)
* 150, Shoppers Drug Mart: whole building; (9.9, 0)
* 105, Laurelwood Dental: u 44.2–58.1; (51, 0)
* 110, Dairy Queen: u 58.1–63.8; (61, 0)
* 115, Twice the Deal: u 63.8–68.4; (66.1, 0)
* 120, Kiwi Bowl: u 68.4–75.2; (71.8, 0)
* 125, Subway: u 75.2–83.0; (79.1, 0)
* 130, Dollarama: u 83.1–105.5; (94, −3.9)
* 200, The Java Garden: v −63.7 to −54.3; (−13.5, −54.35)
* 205, Creekside Hearing: v −73.7 to −63.7; (−6.6, −68.7)
* 318, Kumon: v −79.5 to −67.6, u below 2; (−3.2, −72.6)
* 320, Phones & Beyond, with Pro Passport Photo: v −87.4 to −79.5, u below 2; (−8.2, −83.4)
* 315, Dapper Man: u 2–10.9; (6.5, −67.7)
* 310, Stride: u 10.9–18.9; (14.9, −67.8)
* 305, Lindaly Nails: u 18.9–29.6; (24.3, −68)
* 300B, BarBurrito: u 29.6–40.0; (34.8, −68.2)
* 300, Pet Valu: u 40.0–55.4; (47.7, −68.4)
* 400, Eggstatic: whole building; (160.4, −76)

Unit numbers 125, 150, 205, 300B, 310, 315, 318, 320 and 400 are from sources. The others are chosen as labels for the code only. Never show a chosen number on a door or sign.

The Shoppers door is inferred from the front canopy, the forecourt and the bollards at (9.9, −5.6). Eggstatic's door side comes from the awning in the lot photo. If a later photo shows another door, move that door and its register record together.

Every public door uses stock that `exterior-door-family` accepts today. The two Food Basics doors are its `sensor` sliding pairs, exactly 2.00 × 2.284 m, with at least 1.02 m of flat wall on each side; the entrance box has room for that. The other 17 are `lobby` glazed pairs, 1.90 × 2.284 m. Every unit in the middle row, Dollarama, Food Basics and Shoppers also has one solid `service` back door, exactly 1.00 × 2.144 m, on the rear lane. The store row has back doors on its Erbsville Road side. Any other size makes `bind` fail.

### Hours

All times are local. "Inferred" means that no published hours were found.

* Food Basics: Mon–Fri 8:00–21:00, Sat–Sun 8:00–20:00
* Shoppers Drug Mart: daily 8:00–22:00
* Eggstatic: Tue–Fri 8:00–15:00, Sat–Sun 8:30–16:00, closed Monday
* The Java Garden: Mon–Sat 9:00–17:00, Sun 10:00–15:00
* Dollarama: Mon–Sat 9:00–21:00, Sun 9:00–20:00
* Subway: daily 9:00–22:00
* Kiwi Bowl: Mon–Sat 11:00–20:00, Sun 15:00–20:00
* Dairy Queen: daily 10:30–22:00
* Twice the Deal: daily 11:30–22:00 (inferred)
* Laurelwood Dental: Mon, Wed 10:00–18:00; Tue, Thu, Fri 9:00–17:00; Sat 9:00–16:00
* Creekside Hearing: Mon, Wed 9:00–17:00; Tue 11:00–20:00; Thu 8:00–16:00; Fri 8:00–12:00
* Phones & Beyond, and Pro Passport Photo (inferred, shared unit): Mon–Fri 10:00–19:00, Sat 11:00–18:00, Sun 11:00–17:00
* Kumon: Mon, Thu 13:00–20:00; Wed 16:00–19:00; Fri 10:00–15:00; Sat 10:00–14:00
* Dapper Man: Tue–Fri 10:00–19:00, Sat 10:00–18:00, Sun 11:00–16:00
* Stride: Mon–Fri 9:00–17:00 (inferred)
* Lindaly Nails: Mon–Fri 9:30–20:30, Sat 9:30–18:00, Sun 11:00–18:00
* BarBurrito: daily 11:00–21:00
* Pet Valu: Mon–Sat 9:00–21:00, Sun 10:00–18:00

Shoppers closes on 25 December and opens 8:00–18:00 on 26 December, as its page says. Every other business closes on 25 December and 1 January (chosen). Other holidays keep normal hours.

So at 13:00 on Tuesday 6 October 2026, 18 of 19 are open, all except Kumon. At 21:30 that day only Shoppers, Subway, Dairy Queen and Twice the Deal are.

A door unlocks at opening time and locks at closing time. Customers may stay 10 minutes after closing (chosen, enough to finish at a till) and can always leave from inside. The door notice shows today's hours. When the shop is closed, it shows the next opening.

### Lights

Shop lights are on from 30 minutes before opening to 30 minutes after closing (chosen, for staff work). After that, one third of the Food Basics and Shoppers lights stay on, and other units keep one back light (both chosen). Shop signs are lit when it is dark and the shop is within its light hours. Pylons and lot lamps are lit whenever it is dark. No shared "dark" flag exists: register signs and lamps with `night-light-rendering` as `gate: 'automatic'`, which follows its `twilight`, and patch a sign's `enabled` for the light hours. Indoor lights use `gate: 'owner'`.

### Food Basics inside

The building and entrance box are real. The room plan is inferred from common discount grocery layouts.

* Entrance box, u 110–132, v −24 to −17.2: nested carts, flyer rack, and two openings of 2.40 m into the store at u 114 and u 128.
* Vegetables and fruit, u 106–119.4, v −16 to 14: 8 sloped tables, each 2.4 × 1.2 m.
* Aisles, v −6 to 14: 11 shelf rows, 20 m long, 1.00 m wide, 1.80 m high, centred at u 122 + 3.1k for k from 0 to 10.
* Freezers: one low chest row at u 155.6–156.6 and one wall of glass doors at u 158.7–161.
* Dairy and meat, v 16–18: wall cases for the full width.
* Self checkouts, u 121–126.5, v −14 to −10: 6 machines.
* Tills, centred at u 130, 133, 136, 139 and 142, v −14 to −10: 5 belts with lane numbers.
* Way out, v −17 to −14: 3 m clear strip from the tills to u 128.
* Staff area, v 18–32: stockroom, cooler, office, dock door.

The aisles are 3.1 − 1.0 = 2.1 m wide, and so are the ways beside the freezers and the vegetables. Between the shelf ends and the tills there are 4 m. A low rail at u 119.5, from v −17 to −10, separates the way in from the tills. It has a 1.20 m gate that opens towards the exit.

No source confirms a pharmacy in this store, so build none. The mapped BMO bank machine at (126.4, −20.3) is inside the entrance box. Make it at most 0.8 m wide, which leaves the 2.00 m way at u 128 clear.

### Shoppers Drug Mart inside

The plan is inferred. The store page confirms the beauty department, injections, passport photos and pharmacy.

* Entry, u 8–13, v 0–3: inner pair of doors facing +v.
* Beauty department, u 1–11, v 5–19: 4 lit islands and one service counter.
* Tills, u 15–24, v 3–5.5: 3 counters and 2 self checkouts.
* Aisles, v 8–22: 9 shelf rows, 14 m long, 1.00 m wide, 1.60 m high, centred at u 14.5 + 3.0k for k from 0 to 8.
* Drinks and food, wall at u 43.5, v 4–20: glass-door coolers.
* Pharmacy counter, u 8–28, v 26: 1.05 m high, with drop-off, pick-up and a sign at 2.80 m.
* Consultation room, u 1–4, v 26–29: door and two chairs.
* Photo point, u 26–29, v 3–5: counter, screen and plain white backdrop.
* Staff area, behind the pharmacy, and u 32.2–44, v 24–39: dispensary, stock, back door.

The aisles are 3.0 − 1.0 = 2.0 m wide. The open strip before the pharmacy is 26 − 22 = 4 m deep and has six waiting chairs along the beauty wall.

### Eggstatic inside

Materials and furniture come from the November 2025 photos. The plan is inferred. The dining room is u 160.5–174.5, and the kitchen and washrooms are u 174.5–182.

* Seats: 14 tables for four and 8 tables for two, or 56 + 16 = 72 seats (chosen to fit about 205 m² of dining room). Each table has a number card.
* A host stand is at (162.5, −78). The way from the door to it is 1.50 m wide.
* The feature wall is on the v −87.2 side. It is stacked terracotta tile with the words "ARTISAN BREAKFAST & BRUNCH", "EGGSTATIC" and "EST. 2018".
* The white-tiled drinks counter with jar shelves runs from (174, −85) to (174, −82.5). The white double swing doors to the kitchen are at (174.5, −81), 1.60 m wide and 2.10 m high.
* A beige tufted bench runs along the v −72.4 wall under three arched black mirrors. A merchandise rail and oak shelves stand near the host stand. A fig tree and an olive tree in white pots stand by the window.
* Two washrooms are at u 176–182, v −87 to −84, reached by a 1.20 m passage that opens at (174.5, −86.1), past the end of the drinks counter.

### The Java Garden inside

With no photo of the inside, its look and plan are inferred from the shop's description. It has 181 m².

* The counter is centred at (−13.5, −61), 3.60 × 0.75 m, with a glass case for muffins, buns and squares, two soup kettles and a coffee machine. The menu board is on the wall behind.
* The menu shows six dishes named on the shop's page: roasted red pepper and tomato soup, banana crumb muffins, breakfast wraps, cinnamon buns, paninis and strawberry rhubarb squares.
* There are 7 tables for four, or 28 seats (chosen), with 1.20 m clear between the door and the counter.
* The kitchen, one washroom and storage are at u −8.5 to −2.
* Finishes are warm wood, cream walls and plants, with small invented Nordic landscapes, after the shop's line about "a glimpse of Denmark to Finland".

The patio is centred at (−16, −49.8), as the aerial shows, and measures 7 × 5.5 m. It has 6 tables with umbrellas and 24 chairs. It is out from 1 May to 12 October (chosen, for the warm season). Outside those dates the furniture is stacked against the wall. In rain or wind over 10 m/s, the umbrellas are closed (chosen).

### Other units

Each has a public front room, a counter or desk, and a closed staff door. Depths are measured from the front wall.

* Subway and BarBurrito, 9 m: glass food counter, menu board, 16 seats.
* Dairy Queen, Kiwi Bowl and Twice the Deal, 7 m: counter, menu board, 8 to 12 seats, drinks cooler.
* Dollarama, 19 m: 6 shelf rows, 2 tills, seasonal table.
* Pet Valu, 14 m: 4 shelf rows, food bags, one till.
* Lindaly Nails, 12 m: 6 nail tables, 6 foot chairs.
* Dapper Man, 11 m: 5 barber chairs, waiting bench.
* Dental, Creekside Hearing and Stride, 5 m: desk, 6 waiting chairs, closed treatment rooms.
* Kumon, 6 m: desk, shelves, 12 small desks.
* Phones & Beyond, 5 m: phone cases, repair desk, passport backdrop.

No source shows these rooms, so all contents and numbers are chosen.

### Parking lots and lanes

Stalls are 2.60 × 5.50 m (chosen; it fits the double rows seen in the aerial). Rows were read from the aerial. Each count is the length divided by 2.60, rounded down, minus stalls lost to other things.

1. Double row at u 17.9, on both sides of a concrete walk, v −50 to −22: 2 × 10 = 20.
2. Double row at u 35.6, v −51 to −21: 2 × 11 = 22.
3. Double row at u 52.9, v −53 to −21: 2 × 12 = 24.
4. Double row at u 69.8, v −48 to −22: 2 × 10 = 20.
5. Double row at u 88.9, v −76 to −36: 2 × 15 = 30.
6. Double row at u 106, v −59 to −38, minus a cart shelter: 2 × 8 − 4 = 12.
7. Double row at u 124.5, v −74 to −35, clear of the main lane: 2 × 15 = 30.
8. Double row at u 142.2, v −76 to −38, minus a cart shelter: 2 × 14 − 2 = 26.
9. Front row, v −10 to −3, u 22 to 77.6, minus ramps: 21 − 2 = 19.
10. Before the store row, v −64.5 to −59, u 8 to 52: 16.
11. Erbsville Road wall, v −86.5 to −81, u 82 to 140: 22.
12. Two rows beside Shoppers, u −19 to −1, v −9 to 27: 2 × 13 = 26.
13. Beside the patio, one row at u −4.5 to 1, v −50 to −26, and one at u −21 to −15.5, v −46.5 to −26: 9 + 7 = 16 (chosen; the patio takes the rest).
14. Beside Eggstatic, on a mapped 621 m² lot: 17 (chosen, 36.5 m² each with its aisle).

The total is 300. Row 10 sits where its painted symbols are, which leaves about 3 m of walkway for the doors and bike racks. Ten stalls are accessible, with painted symbols in the aerial at (129.4, −38.1), (119.3, −38.2), (101.8, −37.8), (90.8, −19.2), (86.9, −15.1), (74.4, −9.2), (22.9, −8.9), (63.4, −69.7), (51, −61.9) and (10.4, −61.6). OpenStreetMap has only six of them. Move the nearest standard stall to each point and keep the total. Four stalls near (138, −38.6) are green pickup spaces numbered 1 to 4.

* Main lane, two-way, 7 m: (−23.3, −15.8), (6.8, −15.1), (43.5, −15.6), (80.8, −16.6), (96.6, −29.4), (116, −31.3), (180, −30).
* Erbsville Road exit, two-way, 7 m: (180, −30), (189.8, −107.3).
* Rear lane, one-way, 4.5 m: (180, −30), (171.2, 23), (162.7, 32.3), (129, 44.8), (49.6, 44), (−20.2, 39.6), (−31, 38.6).

Widths are chosen from the visible paving. Aisles between the double rows are the spacing minus 11 m, which is 5.9 m at the narrowest (69.8 − 52.9 = 16.9). Speed in the lot is 15 km/h (chosen, a common posted plaza limit).

The filled share depends on the hour (chosen). On weekdays it is 2% from 0:00, 15% from 7:00, 35% from 10:00, 50% from 15:00, 20% from 19:00 and 4% from 22:00. On weekends, 10:00–15:00 is 50%, 15:00–19:00 is 45% and 19:00–22:00 is 15%. The result runs from 300 × 0.02 = 6 cars to 300 × 0.50 = 150.

### Outdoor fixtures

* **Corner walk.** Its middle line runs through (5.9, −65.2), (0, −65.9), (−9.7, −75.6) and (−16, −82.1), which is 5.9 + 13.7 + 9.1 = 28.7 m. It is about 5 m wide between the two buildings. At least 3 m stays clear, measured on the northeast side of the planter. The planter has a seat edge, is 1.2 m square (chosen) and stands at (3.1, −64.3). The street end opens into a brick corner with two shrub beds and a low rail. At 1.93 m/s the walk takes 28.7 / 1.93 = 14.9 s.
* **Pylons.** The street pylon is at (−15.9, −21.5), and the lot pylon is at (76.1, −82.9). Each is 5.50 m high and 2.80 m wide (chosen). They stand on brown brick piers with white posts, a low brick wall and a gable that reads "600 LAURELWOOD COMMONS". Panels from top to bottom are Food Basics; Shoppers Drug Mart; Dollarama; Pet Valu and Subway; Dapper Man and Lindaly Nails; Twice the Deal and Dentist; DQ and Stride. Two of these replace former tenants in the photo (inferred).
* **Radio mast.** A single grey pole, 28 m high, is at (106.1, −67.8). Its fence has corners (112.5, −71.7), (113.1, −60.1), (100.1, −59.2) and (99.9, −71.4) and is 2.40 m high (chosen).
* **Cart shelters.** A green-roofed one with two bays is at (106.6, −57.6), and a single one is at (140.4, −57.8).
* **Lamps.** Seven, at (3.6, −51.1), (98.6, −20.6), (142.2, −71.3), (109.2, −40.3), (71.2, −21.5), (35.7, −20.5) and (−14.6, 30.5), each with two heads at 8.00 m (chosen).
* **Waste.** Bin pairs at (24, −67.2), (80.8, −5.4) and (104.5, −14), single bins at (19.5, −0.6) and (147.4, −21.4), and in-ground containers at (78.9, −85.7), (76.5, −85.9), (154.1, −85.7) and (149.7, −86.6).
* **Bike racks.** Five at v −67, u 11.2, 31.3, 38, 43.6 and 50.2, and two at v −1.7, u 38.1 and 80.3.
* **Crossings.** Yellow stripes at (17.3, −14.8), (8.2, −58.1), (−9.9, −11.9) and (158.3, −24.3).
* **Rear.** A dock with a screen wall from (99.5, 32.1) to (81.6, 32.5), and transformers at (85.9, 37.1) and (166.4, 8.8).
* **Planting.** Shrub islands at the lane end of rows 2 and 5, hedges along Erbsville Road and beside the patio, and spruces along the back and northeast edges.
* **Hydrants and stop signs.** Hydrants at (−2, −4.4) and (76.5, −19.9). Stop signs at the lane edge nearest (96.6, −29.4) and (−20.2, 39.6), which are points on the lane lines.

### People

These are the most customers present at one time, chosen from room size and seats.

* Food Basics 60 and Shoppers 20, at 16:00–18:00.
* Eggstatic 65, on weekends at 10:00–13:00.
* The Java Garden 25, plus 20 on the patio, at 11:30–13:30.
* Dollarama 15, at 15:00–18:00.
* Each food counter 10, at 11:30–13:30 and 17:00–19:00.
* Each other unit 5, at 14:00–18:00.

At other open times a place has 40% of its peak, rounded down, so at least 5 × 0.4 = 2 people. When closed it has none.

These are targets, not drawn figures. `src/crowd.ts` caps the drawn crowd at 43 on a laptop and 26 on a phone, less its reserved places. This item asks for at most 30 and 12 of them (chosen, to leave room for people on the street).

The crowd does not know these rooms, so no customer appears by itself. Milestone 5 picks real residents by numeric city ID and places them through `people.guidance`, as the `navigation` controller does. Those people can only stand and walk until a seating item exists. The player can talk to one once the crowd has made that resident `crowd.selected`; this item adds no talk, memory or gossip.

At school lunch, 10:55 to 11:55 on school days, up to 20 students (chosen) come to the food counters and The Java Garden by the traffic lights and the corner walk. The school's `period(at)` decides whether it is lunch.

## States and edge cases

* **Outside the loaded map.** Normal players see nothing here until streaming reports the needed cells as `covered`. The plaza never moves the map edge. On the private page a site bench supplies pages with ground, cover and navigation layers. Without them `prepare` fails, height queries throw, and `src/main.ts` skips movement, the clock and feature updates, because `session.supported` is false.
* **Partly loaded map.** Show a building only when its own cells and the ground under them are ready. A missing cell hides a whole building or lot row.
* **Late or failed files.** Load shells, then fronts, then rooms. If a room file fails, keep the walls, floor and locked door, show "Closed" on the notice, and retry once after 10 s (chosen, so a short fault heals). If the shell fails, keep whatever the general city shows. Drop and free any result that arrives after its request was cancelled.
* **Player inside at closing.** The lights follow the rule above. The inside of the door always opens, so no one is trapped.
* **Clock jump.** Apply only the state for the new time. The register's `subscribe` lists every skipped edge in `crossed`, so ignore that list and compare `old` with `current`.
* **Daylight saving.** Hours use local time from the game clock, so 8:00 stays 8:00 on 1 November 2026 and 14 March 2027.
* **A door blocked by a body.** The door family decides. The leaf stops at its last clear position. A powered door opens again and holds for 5 s, and a manual one waits 2 s. A lock request made while the door is open waits until it closes.
* **Car against a shop.** The bollards stop a car at walking speed, and the damage system decides whether one bends. A car that gets past them hits the wall or glass, and never enters a room without breaking the front.
* **Player against furniture.** Shelves, tills, counters, tables and chairs are fixed and stop the player. Loose carts come with the parking items.
* **Broken glass.** The damage system owns the pane and saves its state by part key, so keys never change. Its `project` callback makes this item remove the pane's collision and change that opening's sound `surface` to `opening`. A broken door counts as open for walking but does not mean the shop is open.
* **Business closes early or for good.** A closure from the register or tenancy service overrides the listed hours. The notice says "Closed today", or the unit becomes empty with papered glass and a blank sign panel.
* **Power failure.** Signs, lights and tills go off, and shops close to new customers. Exit lights stay on for 30 minutes (chosen as a common emergency supply).
* **Weather.** Snow collects on slopes, awnings, lot edges and cart shelters. Awnings keep the walk below them dry. `environment-state` calls a point covered only when it is under a mesh in the shared roof groups, and inside only in the game's own rooms. So add the shells and awnings to those groups, and pass `enclosure: {exposure: 'inside'}` for every room here. Lot puddles follow the shared surface system.
* **Season.** Trees, hedges and shrubs follow `seasonal-phenology`. The patio follows the dates above.
* **Late night.** The lot stays open to walk through.
* **Saves.** This item saves only which rooms the player has visited, under its own ID. Goods, money, damage, cars and closures are saved by their owners. A save without this data starts empty.
* **Two changes at once.** Each unit has a version number. A change with an old number is refused, and the caller can ask again.

## Interfaces

### What this item provides

Code goes in `src/things/laurelwood-commons/`, tools and Blender sources in `tools/things/laurelwood-commons/`, and exports in `public/assets/things/laurelwood-commons/`. The service name is `laurelwood-commons`.

* `plan()` returns the outlines, units, doors, rooms, rows, lanes and fixtures, with the source of each value. It loads nothing.
* `units(filter)` and `unit(id)` return the bay, business, register place, door, room polygon and seat count. IDs are fixed, such as `lc-150`.
* `openAt(unit, at)` returns open or closed, the next change and the reason. It asks the register, and the business-hours service once that exists.
* `portals()` returns every door with its register portal and clear width for `navigation`.
* `demand(unit, at)` returns the customer number under People, and `parking(at)` returns the filled share. Neither moves the clock.
* `stage(plan, signal)` returns a ticket with `ready`, `publish`, `rollback` and `dispose`.
* `subscribe(listener)` reports `ready`, `opened`, `closed`, `failed` and `released`, and returns a function that stops the reports. An error in one listener does not reach the others.
* `window.commonsQA` exists only on localhost with `?qa`. It offers `place(u, v, y, yaw, pitch)`, `cross(from, to)`, `close(unit)`, `power`, `cover`, `breakPart`, `car`, `failFile`, `holdFile`, `people(list)` and `detail(level)`. `people` makes collision bodies, not residents, so nobody can talk to them. An unknown unit, file or part throws. `cross(from, to)` jumps the clock forward to `from` with `walk.clockQA.live().skip`, then steps at 1/60 s to `to`. The clock never goes back, so an earlier time needs a new page. `registerCapture` adapters have no place for these commands.

No wishlist item depends on this one today. Laurel Heights Secondary needs only its position and the lunch visit.

### What this item uses from installed items

* **Landmark register.** It already has this plaza and 17 businesses, but several values are wrong. Milestone 1 corrects the rows in `city.json`, extends the rules in [city.mjs](../../tools/things/landmark-register/city.mjs), and rebuilds with `import.mjs`:
  * Its IDs differ from the unit IDs. Keep a fixed map, such as `lc-150` to `site-way-172816136` and `lc-400` to `site-way-183099803`.
  * Every business has one inferred `main` entrance at an outline corner today. `approaches()` returns the entrances of all parts of a record, so give each business its own part with only its own doors.
  * Shoppers, Laurelwood Dental and Stride are `clinic`s that need an `appointment`, so nobody can walk in. Give all three an open public front room. Their staff and treatment areas stay closed.
  * Eggstatic is open 11:30–22:00 daily. Use its own hours, and add the address 610 Laurelwood Drive.
  * The Java Garden has older hours. Use those on its own page.
  * Food Basics and Lindaly Nails have the street "Erbsville Road" and no number. Use 600 Laurelwood Drive.
  * "Creakside Hearing" is misspelled. Use "Creekside Hearing".
  * Public zones cover a whole shared floor. Give each unit's room as `zone.polygon` in world metres.
  * `hours()` always writes empty `exceptions`. Let a row supply them by date, such as `2026-12-25`, for each year covered.
  * Phones & Beyond and Pro Passport Photo have no record. Add their rows and their `crosswalk` entries in unit 320.
  * No record outside this plaza may change. The index, manifest and digests do.
* **Register changes.** Use `change(producer, serial, expected, operation)` only for a closure that starts now. The producer must equal the operation's `place`, so it is the business's register ID; anything else returns `invalid`. Serials run 1, 2, 3 for each place, and `expected` is `persistence().revision`. A closure without an `end` is permanent. Sending a serial twice returns `duplicate`. Closing the plaza record does not close its shops. `access` decides who may enter.
* **Asset pipeline** builds `shells`, `front-kit`, `room-kit`, `food-kit` and `grounds-kit` with `asset.mjs build|check|review` and loads them with `readAsset` and `loadLevel`.
* **Material library** supplies finishes through `openMaterials` and `bind`. Add missing colours with `registerFinish`.
* **Level of detail** supplies `registerPart`, `registerOpening`, `prepareViews`, `select` and `visibleRooms`. Rooms behind glass are requested at 74 m and ready by 60 m. `visibleRooms` returns floor numbers, not room names, so load each room from its own opening's `prepare` call.
* **Exterior-door-family** supplies the doors through `bind(owner, revision, cuts)` and locks them with `schedule`, using the full leaf key. Bound doors start locked. `ready` can reject, so catch it. The inside always opens. Do not call `access` in door-handling, because it holds one policy for the whole game.
* **Navigation** takes routes through one `registerNetwork` per owner and doors through `registerGate`. Edges with a `room` need the game's own rooms, so indoor edges here use `support: 'ground'` and no `room`. Label every curb edge `curb`, or `stepFree` routes will cross it.
* **Damage-model** takes shop panes, signs and bollards through `registerPart`. The door family registers its own panes, so do not register those twice.
* **World-streaming, game-clock, save-state, night-light-rendering, environment-state, surface-weather-layer, seasonal-phenology, audio-system, resident-model, food-and-drink-items, performance-budget and capture-harness** are used as they stand.

List only installed items in `requires`. A missing required item, or an uncaught error in `setup`, stops every feature and the map. An uncaught error in `update` stops this item and all that require it. Catch every file error inside this item.

### Items that do not exist yet

When a shared item is installed, use it and remove the fallback in the same change. Positions stay the same. "Spec" and "wishlist" say how far each item has come. Each line gives what the plaza needs, then the fallback.

* landmark-interior-standard (wishlist): rules for room detail, exits and closed doors. Fallback: the room rules in this spec.
* strip-plaza-buildings (wishlist): shell parts that accept these outlines and bays as fixed. Fallback: `shells` and `front-kit`.
* shop-layout-generator (spec): `prepare`, `publish`, `station` and `routeBatch`, with the plans above as fixed observations. Fallback: place furniture from those plans.
* storefront-kit, business-signage-family (specs): `frontage` from the first, `bindFrontage` from the second. Fallback: plain fronts and letters in `front-kit`.
* pylon-and-monument-signs (wishlist): the two pylons. Fallback: simple pylons with the listed text.
* commercial-unit-tenancy, business-hours-and-staffing (specs): current tenant from `unit`, `status`, staff. Fallback: the unit and hours lists, through the register.
* surface-parking-lots (spec), parking-lot-fixtures (wishlist): stalls, cars, cart shelters, loose carts. Fallback: flat lot with painted lines, fixed shelters and no cars.
* checkout-counters-and-tills, shop-stock-and-assortment (specs): buying and stock. Fallback: goods can be seen but not taken, with no prompt.
* shop-merchandise-generator, retail-shelving-and-displays (specs): packs and shelves. Fallback: plain shelf modules with invented package colours.
* furniture-interactions, restaurant-seating (specs): sitting and table service. Fallback: fixed tables and chairs with no prompt.
* supermarket-and-grocer-interiors, pharmacy-interiors, cafe-and-bakery-interiors, sit-down-restaurant-interiors, quick-service-restaurant-interiors (wishlist): shared furniture sets. Fallback: `room-kit` and `food-kit`.
* street-patios, telecom-towers, commercial-building-services (wishlist): patio parts, mast, rooftop units and dock. Fallback: simple fixed models in `grounds-kit`.
* city-terrain-elevation, road-network-geometry (specs): real ground and the two roads. Fallback: flat bench and two plain road strips.
* laurel-heights-secondary (spec): `period(at)`. Fallback: no student visits.

This plaza never takes money or creates a paid item, so a sale cannot be counted twice.

### Existing code that changes

* [city.mjs](../../tools/things/landmark-register/city.mjs), its `city.json`, the catalogue and its tests, as described above. The catalogue's file name, revision, digests and all placement cells change. `city.test.mjs` pins the crosswalk and a rebuild with identical bytes, so update its expected values.
* The walk limit needs one test-only switch that ignores the circle. The school spec asks for the same switch, so share it if it exists. Put it in `insideWorld` and `edgeRadius` in [geo.ts](../../src/geo.ts), and turn it on only after startup. Callers that matter here are [physics.ts](../../src/physics.ts), [sweep.ts](../../src/things/player-controller/sweep.ts), [travel.ts](../../src/travel.ts), [world-streaming](../../src/things/world-streaming/index.ts) with its `ground.ts`, the `placement-data` service, `encounters.ts` and `paths.ts`. [hud.ts](../../src/hud.ts) draws the edge from `edgeRadius` and shows the "outside" notices, so its drawing must keep the normal value. The switch has no effect without localhost and `?qa`.
* [main.ts](../../src/main.ts) gives `environment-state` one set of roof groups. It needs a way for this item to add and remove its shells and awnings there.
* A general building made later for any of the five outlines must be hidden while this version is shown and restored if it fails.

Nothing in `src/` or the current map covers this place, so there is no old model or saved value to convert.

## Coverage

The want line is "The neighbourhood plaza at 600 Laurelwood Drive with Food Basics, Shoppers Drug Mart, Eggstatic and The Java Garden, next to Laurel Heights Secondary."

* Neighbourhood plaza: five buildings, 18 units, 300 stalls, corner walk, pylons (milestones 1, 2, 5)
* 600 Laurelwood Drive: true position, register address, number on both pylons (1, 2)
* Food Basics, Shoppers Drug Mart: real shells, full stores (1, 3)
* Eggstatic, The Java Garden: dining room from photos, corner café and patio (1, 4)
* Next to Laurel Heights Secondary: position across Erbsville Road, lunch visits (5, 6)

Required counts:

* Milestone 1: 5 buildings, 18 units, 19 businesses and 19 public door pairs, which is one per unit plus the second one at Food Basics.
* Milestone 2: 300 stalls, of which 10 are accessible and 4 are pickup; 2 pylons, 1 mast, 2 cart shelters, 7 lamps, 7 bike racks and 4 in-ground containers.
* Milestone 3: 11 shelf rows and 11 checkouts in Food Basics, 9 and 5 in Shoppers.
* Milestone 4: 72 seats in Eggstatic, and 28 inside and 24 on the patio at The Java Garden.
* Milestone 5: 14 other public rooms.

Shoppers and the middle row count as one building, but `plan()` keeps them apart and returns six outlines.

Milestone 6 writes `coverage.json` with every unit, door, room, stall row and fixture, its state, its source and whether it is inferred. It must have no missing entry.

## Art direction

### Overall look

Tidy, suburban and a little worn, like a 2008 development trying to look like a village. Food Basics is plain and big. Avoid a shiny mall look.

### Materials

These are starting sRGB colours chosen from the listing and restaurant photos. Compare them with those photos under the same light first.

* Tan-brown brick #9A7B60: 190 × 57 mm faces, 10 mm joints, roughness 0.85
* Rough brick piers #8A6A50: split face, roughness 0.95
* Pale stone sill #CFC7B6: roughness 0.85
* Roof shingles #4A4B4D: roughness 0.95
* White trim, gables and turrets #EDEDE8: painted, roughness 0.55
* Awnings #1E1E1E and #F1EFE8: fabric, 0.15 m stripes
* Food Basics band #1F8A4C: ribbed metal, roughness 0.5
* Food Basics base #BFA98A: large blocks, roughness 0.9
* Shopfront frames #B4B8BA: aluminium, roughness 0.4
* Asphalt #6B6964: cracked, with patches
* Stall lines #D8B64A: worn paint
* Cart shelter roof #2F9C83: ribbed metal
* Eggstatic tile #B9654A: stacked, 60 × 240 mm

Brick, tile and stripe sizes and all roughness values are chosen from common products. Wear shows as faded lines, streaks below roof edges, scuffed cart rails and lot cracks that do not repeat within 30 m.

### Signs and text

Use the real business names in plain letters. Do not draw a real logo without permission. Door hours are readable from 2 m. Package names, posters and landscapes are invented. Copy no menu text beyond the dishes listed here, and show no prices until the shop items supply them.

### Sound

Outside, traffic leads, with cart rattles near Food Basics. Food Basics has freezer hum and till beeps, Shoppers is quieter, Eggstatic has dishes in a hard room, and The Java Garden is soft and small. Voices come only from people who are present.

### Detail by distance

These must remain clear:

* Over 300 m: roof lines, green band, mast.
* 100 to 300 m: bays, gables, turrets, awnings, pylons, lamp poles.
* 30 to 100 m: sign letters, glass frames, room depth, stall lines, lights.
* Under 30 m: brick joints, door pulls, decals, bollards, planter edges.
* Indoors: separate packs within 6 m, readable aisle signs, real chair legs.

A change of detail must not be seen. The full and reduced versions may differ by at most 1 of 255 in any colour channel, with the same object outline. Beside the corner walk planter, render the published `asset-pipeline/court-bench` to compare material quality and scale. No approved `campus-bench` is published yet.

### Budgets

These are chosen limits. Nothing here has been timed or measured. Milestone 1 must first record the empty site bench on Ralph as the baseline.

* Laptop: 120,000 triangles in view, 40 draw calls, 1.2 ms added frame time, 32 MiB graphics memory
* Phone: 60,000 triangles, 20 draw calls, 2.4 ms, 16 MiB

Planned triangles, laptop then phone:

* **Food Basics aisles.** Each side of a shelf row has 20 / 0.90 = 22 modules, so there are 11 × 2 × 22 = 484. Within 6 m, about 28 use real packs. The total is 484 × 60 + 28 × 1,500 + 15,000 for the room + 14,000 for other fittings = 100,040, or 484 × 20 + 28 × 700 + 8,000 + 8,000 = 45,280.
* **Eggstatic.** 72 chairs × 600 + 22 tables × 400 + 20,000 = 72,000, or 72 × 250 + 22 × 150 + 9,000 = 30,300.
* **Outside.** 45,000 for shells and fronts + 12,000 for the lot + 18 rooms × 2,000 = 93,000, or 24,000 + 6,000 + 18 × 1,000 = 48,000. Cars and people are counted by their own items.

Textures use BC7 on laptops and ASTC 4 × 4 on phones, both one byte per pixel, with mipmaps. Two material atlases, each with a colour and a normal image at 2048², take 4 × 5,592,405 bytes. Four 1024² images for signs, packs, food and wall art take 4 × 1,398,101. The total is 27,962,024 bytes, or 26.7 MiB, which leaves 5.3 MiB for geometry. Phones use half the width and height, about 6.7 MiB. Draw shelves, chairs, lamps, stall lines and packs as instances. The sign image holds 19 names in two columns of 512 × 96 pixels; ten rows take 960 pixels.

## Milestones

```json
[
  {"title":"True site, building shells and register","goal":"Build the five one-storey buildings with all 18 units and 19 public door pairs on a private site bench, correct the landmark register records, and provide the capture commands for every later check."},
  {"title":"Fronts, signs, lots and grounds","goal":"Finish the shop fronts, roofs, turrets, awnings, signs and two pylons, and lay out the 300 stalls, lanes, corner walk, mast, cart shelters, lamps, planting and rear dock."},
  {"title":"Food Basics and Shoppers Drug Mart","goal":"Let a player walk through both large stores during opening hours, from the door through aisles, tills, vegetables, beauty and pharmacy to the way out, with rooms visible through the glass."},
  {"title":"Eggstatic and The Java Garden","goal":"Furnish the brunch restaurant from its photos and the corner cafe from its own description, with 72 and 28 seats, a seasonal patio of 24 seats, and clear routes to counters and washrooms."},
  {"title":"The other shops and the plaza day","goal":"Open the public rooms of the other 14 units, and run real hours, notices, lights, parking demand, customers, school lunch visits and holiday closures from the shared clock and register."},
  {"title":"Damage, streaming and full coverage","goal":"Connect damage and weather, make every detail change invisible, show the plaza to all players when its map cells are covered, and finish the inventory with no missing entry."}
]
```

## Acceptance checks

### Common setup

Nobody has run these checks. Positions and pixels were calculated, and the first run must confirm them.

None of this can be set up today. Milestone 1 provides `commonsQA`, the site bench, the walk-limit switch and `node tools/things/laurelwood-commons/commons.mjs check --case N --out DIR`. The capture harness rejects every pose at this site, because `schema.mjs` allows only places inside the walk circle, and `walk.go` throws there. The new tool therefore reuses the harness's `prime` with `when`, `seed` and `sky`, and opens its own page. Run it on Ralph, the project's Apple silicon Mac mini, from localhost with `?qa`, empty saves, 1,440 × 900 pixels and scale 1. Unless a check says otherwise, use `when: "2026-10-06T13:00:00-04:00"`, a Tuesday, with `seed: 37` and `sky: "Clear"`. Each other date or earlier time is its own case with its own `when`. The site bench is open in every check through milestone 5.

Wait for the plaza's `ready` event. Call `walk.freeze()` and `walk.controls.clear()`, set the pose, then call `walk.update(0, true)` and `walk.render()`. That call updates no feature, so timed checks must use steps of 1/60 s. `prime` holds the game clock at `when`, and stepping alone does not move it, so use `cross` when shop time must pass. `prime` also replaces `setTimeout`, so file delays and retries pass only through `__take.advance`. Player poses use `commonsQA.place`, which must end within 0.1 m. If a pose is blocked, stop with an error. Pixel checks run with no cars and no people.

Cameras have a 56° vertical field, which is 846.3 pixels of focal length. Positive pitch looks down. Eye height is 1.60 m, so it is 1.45 m above the shop floor when the player stands in the lot. Timed checks show the normal view at 0 s, the wide view at 1 s and the edge view at 2 s, with the first input at 3 s. In timed walks the recording camera follows 3 m behind the player at 2.2 m height and does not turn with the player's aim.

Each view gives the camera's east, height and south, then yaw and pitch. B, M and N are wide cameras; the others are player poses.

* A, Food Basics entrance from the lot: −4189.76, 1.45, −281.30; −0.9017, 0
* B, whole plaza from above the corner: −4106.35, 45, −135.50; 0.2743, 0.3332
* C, store row at Lindaly Nails: −4129.97, 1.45, −205.68; 2.2399, 0
* D, Shoppers door: −4092.55, 1.45, −216.40; −0.9017, 0
* E, Eggstatic door: −4228.70, 1.45, −288.62; 0.6691, 0
* F, lot end of the corner walk: −4128.24, 1.45, −185.76; 3.0956, 0
* G, street pylon: −4092.80, 1.45, −184.47; −0.9736, 0
* H, inside Food Basics: −4157.91, 1.6, −297.44; −0.9017, 0
* J, inside Shoppers: −4078.83, 1.6, −227.26; −0.5562, 0
* K, inside Eggstatic: −4235.40, 1.6, −297.09; 1.0441, 0
* L, inside The Java Garden: −4110.59, 1.6, −172.31; 2.2399, 0
* M, Food Basics aisles: −4153.40, 4.8, −293.35; 0.0811, 0.0751
* N, rear lane and dock: −4146.22, 45, −403.57; −2.8608, 0.3620
* P, Java Garden patio: −4103.41, 1.45, −184.99; 3.0379, 0.0403

### Checks

1. **Milestone 1, normal view A.** The entrance box must stand 25.5 m ahead. Require its top corners at pixels (1092, 203) and (353, 206), and the base of its near corner at (1092, 498), each within 5 pixels.
2. **Milestone 1, wide view B.** Require roof corners at (1275, 593) for Shoppers' south corner, (654, 353) and (623, 332) for the entrance box, (768, 306) for the far corner of Food Basics at (161.8, 25.3) and 6.80 m, and (971, 450) for the Shoppers and Dental party wall at 6.50 m, each within 6 pixels. All five buildings must be visible. `plan()` must return six outlines totalling 7,680 m² within 10 m², 18 units, 19 businesses and 19 public door pairs.

3. **Milestone 1, edge case.** Reverse the outline order and plan again. Every ID must stay the same. Sweep a player body of 0.29 m radius at 0.35 m distance around the joined block and the three separate buildings, and require no gap or entry except at planned doors. Lower the test ground by 1.0 m at (161.8, 25.3) and require no light under the wall. Run the three register test files. At 13:00 on Tuesday, `access` must admit a person without an appointment to Shoppers, Laurelwood Dental and Stride, and refuse their `staff` portals. By register ID, Eggstatic must be closed on Monday 5 October at 12:00 and open on Tuesday at 12:00. Shoppers' door must be at (−4081.57, −225.09) within 0.05 m, and `approaches` must return only its own door. Every record outside this plaza must have the same JSON as before.

4. **Milestone 2, normal views C, D, E and G.** In C, require the Lindaly Nails party walls at x 447 and 950 and the glass head at y 387, within 6 pixels. In D, require the tops of the door pair at (663, 400) and (777, 400), within 5 pixels. In E, require them at (634, 375) and (806, 375). In G, require the pylon top at y 177 within 6 pixels, "600 LAURELWOOD COMMONS" on the gable, and every panel name readable without zooming.

5. **Milestone 2, wide views B and N.** In B, require the mast top at (409, 266) and the eave of the corner building above (−2.6, −54.4), 4.60 m high, at (760, 784), within 8 pixels. Require seven turrets, two pylons, two cart shelters and seven lamps in `plan()`. The stall rows must return 300, with 10 accessible and 4 pickup stalls. In N, require the dock wall, two transformers, the one-way rear lane and the spruce line, with no shop front on the rear walls.

6. **Milestone 2, edge case in view F.** Place the player at (5.9, −65.2). At 3 s hold forward and turn at each point of the corner walk's middle line. The walk takes 14.9 s, so end the case at 20 s. Require no jump step, no snag on the planter and at least 3.0 m clear width for the whole way. Then, from each of the ten accessible stalls, `navigation` must `quote` a route to the nearest shop door with `stepFree: true`, `maxGrade: 0.084`, `minWidth: 0.90` and `radius: 0.45`. Its bodies are upright cylinders, so this stands for a 0.70 × 1.20 m wheelchair only on straight parts. Check turning space in `plan()`.

7. **Milestone 3, normal views H and J.** In H, require the corner where the back cases meet the right wall, (106, 18) at 3.0 m height, at (925, 414) within 6 pixels, and an unbroken view of the vegetables. In J, require the bottom of the pharmacy sign at (720, 408) within 6 pixels. The far half of the beauty department must be to the right, because larger `u` is to the left when facing +v. The tills are out of this frame, so turn to yaw 0.4938 and require the far ones there.

8. **Milestone 3, wide view M.** Require the front ends of the first shelf row at (662, 543) and the far end of the last row at (693, 434), within 8 pixels. Require 11 rows, 5 belts and 6 self checkouts. Every aisle must be 2.10 m clear within 0.02 m. From view A at 18:00, the lit store must show its real floor and shelves through the glass, with no view through into the staff area.

9. **Milestone 3, edge case.** Start at (114, −30) and walk in at u 114 to v −8, past the end of the rail, then up the aisle at u 123.55, along v 15 to the next aisle at u 126.65, back to the tills and out at u 128. Require no blocked point, no way out through the rail except its gate, and doors that open for the player both times. Repeat in Shoppers from the door to the pharmacy counter and back. Try both staff doors and require them to stay closed. Hold the Shoppers room file for 5 s and require a closed door and no hole. Then fail it and require the notice "Closed", no retry at 9.9 s and exactly one by 10.1 s of `__take.advance`.

10. **Milestone 4, normal views K and L.** In K, require the top of the kitchen doors at y 419, centred at x 720, within 6 pixels. Require the terracotta wall and numbered tables. Then turn left to yaw 1.8295 for the bench and three arched mirrors, and right to yaw 0.2587 for the wall's three lines of text. In L, require the counter 5.5 m ahead, the menu board behind it, and the six listed dishes readable from the counter front.

11. **Milestone 4, wide view B and normal view P.** On 6 October, require six open umbrellas and 24 chairs on the patio in P. View B cuts off most of the patio, so raise its pitch to 0.50 and require the umbrellas around (916, 770) beside the hedge. In a case with `when` on 13 October, require all furniture stacked. `unit` must return 72 seats for Eggstatic and 28 for The Java Garden.

12. **Milestone 4, edge case.** Seat test bodies at every Eggstatic chair with `commonsQA.people`. `navigation` must still find a route with `minWidth: 0.90` from the door to the washrooms, over this item's ground edges. In a case with `sky: "Rain"` on 6 October, require closed umbrellas and a dry floor inside, which needs the `enclosure` and roof groups above. In a case on Monday 5 October at 12:00, require a locked Eggstatic door, dark dining lights and a notice naming Tuesday 8:00.

13. **Milestone 5, normal views C and E.** Use `cross` over 20:59:58 to 21:00:02 on Tuesday 6 October. BarBurrito, Pet Valu, Dollarama and Food Basics must lock, and Subway must stay open. In a second case with the player inside BarBurrito, `cross` to 21:05 and require a free way out. In E, in its own case over 14:59:58 to 15:00:02, require Eggstatic to lock once and give one `closed` event.

14. **Milestone 5, wide view B.** Read `openAt` for all 19 businesses. Require 18 open at 13:00 and 4 open at 21:30 on Tuesday 6 October, as named under Hours. On Sunday 4 October at 10:30, require 8 open: Food Basics, Shoppers, Dollarama, Subway, Dairy Queen, Eggstatic, The Java Garden and Pet Valu. These are reads for a given time and need no clock change. In a case with `when` at 21:45, require lit signs on the four open shops, on both pylons and on no shop that closed before 21:15. `parking` must return 0.35 at 13:00, or 105 cars, and 0.20 at 21:30, or 60 cars.

15. **Milestone 5, edge case.** On 25 December 2026 require 0 businesses open all day. On 26 December require Shoppers open from 8:00 to 18:00 only. In a case that starts at 7:00, skip to 23:00 and require no `opened` or `closed` events for the skipped times. On Tuesday at 12:00, close `lc-400` through the register with producer and place `site-way-183099803`, serial 1, the current revision and an `end` at midnight. Require `committed` and "Closed today". Send the same change again and require `duplicate`. Send serial 2 with producer `laurelwood-commons` and require `invalid`. With no customers placed, require no person in any room. Then place one resident with `people.guidance` in Subway and require that the player can select and talk to that person. If the school item is installed, require `demand` to include up to 20 students at 11:15 on Tuesday 6 October and none at 13:00. If it is not installed, require none, no error and a line in the report.

16. **Milestone 6, normal views C and D.** Break one pane at Lindaly Nails with `commonsQA.breakPart`. It must send the hit through a damage producer from `bindOwner`. Require broken glass, no collision in that pane, outdoor sound through that opening only and, on a reload that keeps the save, the same state. Use `commonsQA.car` to drive a car-sized body at 2 m/s from (9.9, −14) at the Shoppers door. Require contact with the bollards before the door. Repeat C in a case with `sky: "Snow"` and `when` in January, and require snow on the slopes and awnings, and none on the walk under the awnings.

17. **Milestone 6, wide views B and N.** Turn off the site bench and use fixed cameras, because a player cannot stand there. With the cells uncovered, require no plaza part and an unchanged walk limit. Then use `commonsQA.cover` to supply test pages with `covered: true`, ground and navigation, because world streaming has no such control. Cover the cells and require the plaza with no half-built building. Remove one rear cell and require whole buildings to leave. `coverage.json` must hold every count in Coverage and no missing entry.

18. **Milestone 6, edge case.** Start 20 load and cancel cycles while moving between views A and E, then return to the first state. Require the same listener, texture and mesh counts as at the start, and no late object. Fail the shell file and require the game to continue without the plaza.
19. **Performance, repeated for Milestones 1 to 6.** On Ralph, register the item with `registerCost`. Call `paired` from `tools/things/performance-budget/pairs.mjs` in views A, B, C, K, M and N as each becomes available. The stock session uses `walk.go`, which fails here, so `commons.mjs` supplies its own function `(mode, job)`, called with `draw` and then `memory`. It measures processor time, not graphics time, and memory in the separate pass. Require the limits in Budgets on both the laptop and phone settings. Ralph's phone setting is not proof for a real phone.

20. **Detail, repeated for Milestones 1 to 6.** Render every available view twice, once with full detail everywhere and once with the chosen reduced detail. Require identical object masks and no colour channel more than 1 of 255 apart. In motion, walk from view C along the store row to u 50 for 13 s, and require the same limit in each frame.

21. **Look, for Milestone 2 and Milestone 4.** The listing's Food Basics photo was fitted to (−4186.7, −226.0), 1.68 m high, yaw 0.235 and pitch −0.2325. That is (75.8, −81.9), inside the lot pylon, so one of them is wrong. Milestone 2 must refit the photo with the pylon as an extra point, then place it beside a render from there under the same sky. Compare block sizes, the green band, the pylon and the mast. Place the Eggstatic photos beside view K. In view F, compare the planter with `court-bench`. A person must judge likeness. Changed tenant names are expected.

## Out of scope

* Laurel Heights Secondary, the two public roads, their traffic signals and the bus stop belong to their own items.
* Laurelwood Shopping Centre at 450 Columbia Street West is a different plaza with its own item.
* Streaming, terrain and the map edge belong to shared items.
* Buying, stock, prices, staff, deliveries, theft, prescriptions, table service and jobs belong to the shop and people items named above.
* Parked and moving cars, loose carts and garbage collection belong to the parking and vehicle items.
* Visitors cannot enter treatment rooms, stockrooms, kitchens and offices.
* Real security layouts and staff-only arrangements are not researched or copied.
