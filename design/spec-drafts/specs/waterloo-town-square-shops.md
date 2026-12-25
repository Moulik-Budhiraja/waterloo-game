# The Shops at Waterloo Town Square

## Summary

This item builds the low shopping block at 75 King Street South, the three-storey office and retail building at 85 Willis Way, and the two city parking lots beside them. The player can shop, mail a parcel at the Canada Post counter inside Shoppers Drug Mart, and walk indoors from the Public Square to Willis Way.

The main building is new to the game. `public/assets/campus.json` holds only a loose roof for its north canopy, the north lot's paving and stall rows, and part of Willis Way. The building covers 11,392 m² and its indoor route from the square to Willis Way is 139.82 m long, about 72 seconds at walking speed.

The site is outside today's playable boundary. The limit in `src/geo.ts` is 1,520.0 m from the world centre at its widest. Towards the building it is 1,512.56 m, and the nearest corner of the building is 1,582.07 m away, so the site starts 69.5 m outside. World streaming refuses a destination there, and so does the capture harness. The boundary belongs to `city-map-data` and `map-edge-and-beyond`. Every milestone here therefore includes a check-only scene that works before the map grows, and a live walk that stays pending until it does.

This item owns the shell, the shared mall, the unit outlines, the frontages, the postal counter's place and mailing action, the Willis Way office lobby, and the layout of both lots. It supplies places to other items for their own rooms.

## References

All pages were read on 24 December 2026 unless a line says otherwise. "Search summary" means the page itself was not opened.

- [OpenStreetMap way 62299851](https://www.openstreetmap.org/way/62299851), version 19: the main building's outline, one storey, and opening hours of 08:00 to 21:00 every day. Entrances, indoor ways [696284692](https://www.openstreetmap.org/way/696284692), [696284693](https://www.openstreetmap.org/way/696284693) and [1173517528](https://www.openstreetmap.org/way/1173517528), tenant points, steps, washrooms and the cash machine come from the same snapshot of 12 December 2026. Credit OpenStreetMap contributors under the ODbL.
- [Way 516420743](https://www.openstreetmap.org/way/516420743), version 10: 85 Willis Way, three storeys. [Way 157554916](https://www.openstreetmap.org/way/157554916) is the north lot and [way 62299921](https://www.openstreetmap.org/way/62299921) is the south lot.
- [The Shops at Waterloo Town Square](https://waterlootownsquare.com/) gives the address range of 75 to 115 King Street South and hours of 8 a.m. to 9 p.m. daily. Its [directory](https://waterlootownsquare.com/directory/) lists the tenants.
- The owner's [gallery](https://waterlootownsquare.com/gallery/) and image folders for [November 2017](https://waterlootownsquare.com/wp-content/uploads/2017/11/) and [May 2017](https://waterlootownsquare.com/wp-content/uploads/2017/05/). The file names used are `Waterloo-Town-Square-Beertown-4.jpg` and the files ending in `Sass-3`, `Shops-4` and `Patio-3`. They show the frontages described under Art direction. They are too old to prove today's tenants.
- [First Gulf, The Shoppes at Waterloo](https://firstgulf.com/projects/shoppes-at-waterloo): half the old mall was demolished, the rest was refurbished and a road was put through the site.
- [UrbanToronto thread](https://urbantoronto.ca/forum/threads/waterloo-town-square-redevelopment-including-the-public-square.9463/), search summary: the square opened in June 2009 and the entrances were stepped to stay above the flood line.
- [CommercialSearch listing](https://www.commercialsearch.com/commercial-property/ca/on/waterloo/waterloo-town-square/), search summary: five vacant units, numbers 27, 32, 36, 48A and 54, of 2,862, 4,543, 1,391, 765 and 1,923 square feet.
- [Uptown Waterloo parking study](https://www.waterloo.ca/media/nrqlxcs1/uptown-waterloo-parking-utilization-study-report.pdf), Trans-Plan, February 2023, with 2022 counts: 217 stalls in the north lot and 273 in the south lot. The south lot's split into 213 two-hour and 60 permit stalls is inferred from a misaligned table.
- [City of Waterloo monthly permits](https://www.waterloo.ca/parking/get-a-monthly-parking-permit/): $164.31 a month for the south lot in 2027, tax included.
- [Parkeas parking guide](https://parkeas.com/parking/free-parking-waterloo), checked by its author on 19 November 2026: two free hours on weekdays from 8 a.m. to 5 p.m., then $3.50 an hour, free evenings and weekends, and free registered overnight parking in both lots. It is a secondary source.
- [Ontario Regulation 191/11, section 80.36](https://www.ontario.ca/laws/regulation/110191), search summary: a lot of 201 to 1,000 stalls needs two accessible stalls plus 2 percent. Type A is 3.40 m wide, type B is 2.40 m, and the access aisle is 1.50 m.
- [Canada Post Consumer Prices](https://www.canadapost-postescanada.ca/cpc/doc/en/support/prices/consumer-prices.pdf), updated 7 September 2026, with the flat rate page effective 26 June 2025. The [business list](https://www.canadapost-postescanada.ca/cpc/doc/en/support/prices/business-prices.pdf) has the same flat rate prices. Flat rate boxes are sold in four sizes with a limit of 5 kg.
- [Service Canada office finder](https://bureaux.service.canada.ca/en/Bureau?posui=3580), search summary: unit 30, weekdays 8:30 to 16:00.
- [Community Edition](https://www.communityedition.ca/the-inside-scoop-four-alls-new-uptown-store/) and [The Cord](https://thecord.ca/four-all-ice-cream-is-the-new-scoop-in-uptown-waterloo/) on Four All Ice Cream, search summaries: the shop is at 75 King Street South, its door is on Willis Way and it makes ice cream on site.

Heights, unit outlines and mall ceilings have no public source.

## Player experience

The player comes from the Public Square and sees one low, broken-up front instead of a single mall wall. Pale stone and rusted steel mark Beertown at the right. A slanted metal canopy marks the main door. Twelve steps climb from the square to a terrace, then sliding doors open into a plain, bright mall.

Inside, the wide passage runs west past Shoppers Drug Mart, the lingerie shop and Service Canada. It meets a passage from the north parking lot and turns south past small offices and salons to Willis Way. The floor is level all the way, so in January it is a way to stay out of the wind.

On Willis Way the player finds small shops with their own doors: a bakery, a shoe shop, an ice cream shop, a pizzeria and restaurants. Across the street is the taller dark grey office building.

To mail something, the player carries an item to the Canada Post counter at the back of Shoppers. After E is pressed, the clerk picks the smallest box that fits. The player picks who gets it, pays, and receives a slip with a tracking number. The parcel visibly crosses the counter.

The mall's doors lock at 21:00, so the shortcut closes at night. Four All stays open until 22:00 and Beertown until midnight or 01:00 because they have their own outside doors. No meter or new screen is added. Hours are read from small door plates or by trying the door.

## Behaviour and numbers

### Coordinates and outline

East is positive x and south is positive z, in metres. This spec also uses a building frame because the Willis Way front and the mall line up with it. Its origin is the Willis Way door at (1507.33, 765.98). Axis u runs along Willis Way towards the square and v runs into the building.

```
x = 1507.33 + 0.851894 u - 0.523715 v
z =  765.98 - 0.523715 u - 0.851894 v
```

The main outline is:

```
(1560.86,660.30) (1564.88,683.80) (1571.94,726.26) (1507.33,765.98) (1477.99,784.01)
(1466.35,764.38) (1425.50,695.45) (1419.14,698.88) (1415.53,692.80) (1456.46,668.92)
(1462.80,678.32) (1472.35,676.06) (1482.63,674.03) (1480.37,669.05) (1528.42,666.84)
```

Its perimeter is 460.09 m. The square front is 23.84 + 43.04 = 66.88 m and the Willis Way front is 75.84 + 34.44 = 110.28 m.

The outline of 85 Willis Way is:

```
(1560.66,763.88) (1577.38,792.29) (1536.82,816.01) (1502.89,835.87)
(1486.14,807.45) (1515.63,790.20) (1520.08,787.60)
```

### Floor height and ground

The floor of the main building is at −5.48 m. This is chosen. The Willis Way pavement 10 m out from the front samples at −5.60 to −5.75 m near the door, and the square samples at −7.28 m. A floor at −5.48 m gives a 0.12 m rise from Willis Way, which fits a 1:20 walk 2.40 m long, and a 1.80 m rise from the square, which matches the photographed steps and the flood-line account.

`ground.bin` is wrong under and beside the building. It rises to about +0.96 m inside the footprint and falls back to true pavement only 10 to 14 m outside. Do not take a floor or door height from it there. Supply a ground contribution with these edge heights and blend to the existing surface at 14 m outside the footprint. Today `Ground.grade` in `src/height.ts` accepts such a contribution. The foot of the main steps samples at −6.84 m today, so the contribution must also lower it to −7.28 m:

| Edge | Ground at the wall | Existing ground 10 to 14 m out |
|---|---:|---:|
| Willis Way, from the south-east corner to the west corner | −5.50 m | −5.60 to −5.90 m |
| West side | −6.40 m at the south end to −7.00 m at the north end | −6.35 to −7.11 m |
| North side, west of the north door | −7.10 m | −7.04 to −7.29 m |
| North side, east of the north door | −7.35 m | −7.31 to −7.48 m |
| Terrace along the square front | −5.50 m, 5.50 m wide | −6.19 to −7.19 m |

The wall heights are chosen from the outer samples. The blend may not exceed a slope of 1:20 on a walk or 1:3 on planting. Both limits are chosen. Where the drop is greater, use steps, seat steps or a retaining wall.

### Steps and doors

All mapped steps rise 12 × 150 mm = 1.80 m. The number of steps is chosen to fit the floor height within the landmark interior standard's limits of 125 to 180 mm.

| Place | Map line | Layout |
|---|---|---|
| Main steps | (1576.64,681.75) to (1570.35,682.87), 6.39 m | Two flights of six rises. Each has five treads of 0.32 m, so 3.20 m of treads and a 3.19 m landing |
| Beertown seat steps, south | (1571.67,674.46) to (1571.46,672.88) | Three rises with broad treads of 0.79 m |
| Beertown seat steps, middle | (1571.32,669.59) to (1571.12,668.18) | Three rises with treads of 0.71 m |
| Beertown seat steps, north | (1571.31,664.83) to (1570.79,661.80) | Six rises with treads of 0.61 m |
| North steps | (1471.93,671.84) to (1472.35,676.06), 4.24 m | Two flights of six. Treads are 0.30 m and the landing is 1.24 m |

The north steps meet ground set at −7.28 m. A step-free route runs from the Willis Way crossing at (1510.91,772.06), along the front and round the south-east corner to the terrace.

| Door | Place | Clear opening | Type |
|---|---|---:|---|
| Main | (1564.88,683.80) | 2.40 m | Two sliding pairs with a vestibule 3.00 m deep |
| Willis Way | (1507.33,765.98) | 1.83 m | Two swing pairs with a 2.40 m vestibule |
| North | (1472.35,676.06) | 1.83 m | Two swing pairs with a 2.40 m vestibule |
| 85 Willis Way offices | (1515.63,790.20) | 0.91 m | One hinged private door |

The positions are mapped and the types and sizes are chosen. Sliding doors suit the busiest entrance, and each opening is wider than the 0.85 m minimum. A sliding pair opens in 0.8 s when someone is within 1.5 m, holds for 2.0 s and closes in 1.2 s. These times are chosen to let a person at 1.93 m/s reach the leaf after it has opened: 1.5 / 1.93 = 0.78 s, so a walker arrives as the leaf finishes opening, and a runner at 5.8 m/s has to slow down. The exterior door service has no automatic sliding pair for a public entrance, so milestone 2 must build this one and give it the same open, blocked and locked states.

### Shared mall

These polygons use the building frame. The centrelines are mapped, so the position is derived with a limit of 1.00 m. The widths are chosen from the space between tenant points on each side.

| Part | Polygon (u, v) | Clear width | Area |
|---|---|---:|---:|
| Cut-through | (−1.8,0) (2.8,0) (2.8,44.8) (71.5,44.8) (91.24,37.83) (92.07,39.87) (92.89,41.91) (72.9,49.2) (−1.8,49.2) | 4.40 to 4.60 m | 626.8 m² |
| North passage | (14.5,49.2) (19.5,49.2) (19.5,94.1) (17.29,94.92) (14.5,95.84) | 5.00 m | 229.0 m² |
| Washroom passage | (−34,21.4) to (−1.8,23.8) | 2.40 m | 77.3 m² |
| Men's washroom | (−33,23.8) to (−27,28.2) | – | 26.4 m² |
| Women's washroom | (−27,23.8) to (−21,28.2) | – | 26.4 m² |

The cut-through is 20.88 + 55.24 + 16.10 + 25.14 + 22.45 = 139.82 m. The north passage is 47.58 m from its door to the junction at (1497.04,716.73). At 1.93 m/s the cut-through takes 72.4 s.

The mall ceiling is 3.60 m high. It rises to 4.40 m inside the main entrance for 8.00 m. Both are chosen and leave room for ducts under the 4.80 m roof.

Place the cash machine at (1484.28,723.03) and the bell pay phone at (1564.12,686.05). Add four benches 1.80 m long, six bins and three plant tubs beside walls, leaving at least 3.00 m clear in the cut-through. The counts are chosen.

### Units

Unit outlines are inferred. Each one contains its mapped tenant point, touches a known frontage and overlaps nothing. They are clipped to the building outline. The tenant names and hours come from the map snapshot, and the tenancy service may replace a tenant without changing the outline.

| Tenant and unit | Polygon or box (u, v) | Area | Opens to | Hours |
|---|---|---:|---|---|
| Eat in BangKoK | (−34.2,0) to (−23,14) | 156.8 m² | Willis Way | 11:30–22:00 |
| Odd Burger, 60 | (−23,0) to (−14.8,14) | 114.8 | Willis Way | 11:00–21:00 |
| Gourmet Pizza, 59 | (−14.8,0) to (−7.3,14) | 105.0 | Willis Way | inferred 11:30–22:00 |
| Nougat Bakery | (−7.3,0) to (−1.8,14) | 77.0 | Willis Way | Mo–We, Sa 10–18, Th–Fr 10–20, Su 12–17 |
| Alexandria's Shoes, 57 | (2.8,0) to (7.3,14) | 63.0 | Willis Way | Mo–Sa 10–18, Su 12–16 |
| Four All Ice Cream | (7.3,0) to (13,14) | 79.8 | Willis Way | 12:00–22:00 |
| Fairstone Financial, 55 | (13,0) to (22,14) | 126.0 | Willis Way | Mo–We 9–17:30, Th 9–19, Fr 9–17 |
| Jinzakaya, 53 | (36,0) to (49,14) | 182.0 | Willis Way | inferred 11:30–22:00 |
| The Waters Spa | (49,0) to (60,14) | 154.0 | Willis Way | Mo–Fr 9:30–20, Sa 9–18 |
| Piper Arms Pub | (66,0) (75.84,0) (81.53,14) (66,14) | 177.6 | Square and Willis Way | inferred 11:30–02:00 |
| G&T Barbershop | (−9,14) to (−1.8,21.4) | 53.3 | Mall | inferred Mo–Fr 10–21, Sa 10–18, Su 11–17 |
| BDK Nails & Spa | (2.8,14) to (12,21.4) | 68.1 | Mall | inferred Mo–Fr 10–21, Sa 10–18, Su 11–17 |
| Gentle Arts Dojo, 14a | (−20,24.2) to (−1.8,35) | 196.6 | Mall | inferred 9–16 on weekdays |
| Monarch Dentistry, 28A | (−14,35) to (−1.8,43.5) | 103.7 | Mall | inferred 9–17 on weekdays |
| CARESPACE, 28B | (−14,43.5) to (−1.8,52) | 103.7 | Mall | inferred 9–17 on weekdays |
| Chestnut Park West, 50 | (2.8,30) to (17,44.8) | 210.2 | Mall | Mo–Fr 9–17 |
| PrimusPM, 101 | (17,36) to (23,44.8) | 52.8 | Mall | inferred 9–16 on weekdays |
| Simply Fix It, 31B | (23,36) to (30,44.8) | 61.6 | Mall | inferred Mo–Fr 10–21, Sa 10–18, Su 11–17 |
| Shoppers Drug Mart, with Canada Post | (48,16) (82.35,16) (91.24,37.83) (71.5,44.8) (48,44.8) | 1,079.5 | Mall and terrace | Mo–Fr 8:30–21, Sa–Su 9–18 |
| Just for You Fine Lingerie | (62,49.2) to (72,58) | 88.0 | Mall | Mo–We, Sa 10–17, Th 10–19, Fr 10–17:30, Su 11–16 |
| Service Canada, 30 | (36,49.2) to (62,70) | 540.8 | Mall | Mo–Fr 8:30–16 |
| Beertown | (76,48.07) (92.89,41.91) (100.94,61.98) (76,71.1) | 481.5 | Square terrace | Su–We 11:30–24, Th–Sa 11:30–01 |
| Your Independent Grocer | (−33.4,52) (−1.8,52) (−1.8,49.2) (14.5,49.2) (14.5,95.5) (8.1,97.6) (7.7,102) (−32.6,102) | 2,384.9 | Mall | 8–21 |
| Vacant shop | (19.5,80) (40,80) (40,89.8) (27.8,96.55) (27.11,91.27) (19.5,94.0) | 266.5 | North passage | closed |

The inferred hours are the ones the landmark register already stores for these businesses. Read all hours from the register and never keep a second copy in this item. Fairstone is also closed on public holidays. A mapped or tenancy record wins as soon as it has a value.

The five mall parts and 24 units add up to 7,912.8 m². The other 3,479.5 m², 30.5 percent of the building, has no evidence. It is closed service space with solid walls, and nobody can enter it. The five vacant numbers in the leasing listing have no positions. List them in the audit, and do not make up doors for them.

Each front is glazed and shows the real room when a layout exists. Units join in this order: Shoppers with its postal counter, the grocer, Four All and Service Canada first, then the Willis Way shops, then the mall offices. Until a unit has a complete room it shows its front, a lit display 1.20 m deep, a solid back wall and a locked door. The 1.20 m depth is chosen. A unit in this state counts as unfinished, never as covered.

### Heights

These heights above the floor are chosen from the owner's photographs, using a 2.10 m door leaf as the scale:

- Mall roof: 4.80 m.
- Willis Way shop parapets: 5.20 m, with neighbours 0.15 to 0.45 m higher or lower.
- Beertown raised wall: 7.20 m in the centre and 6.40 m at the sides.
- Main canopy underside: 3.60 m at the door and 5.40 m at its outer edge.
- Shop awning lower edge: 2.40 m.
- North canopy: underside 2.92 m and top 3.20 m, from the map record's `lifted` and `h`.
- 85 Willis Way: floors at 0, 4.50 and 8.30 m, roof at 12.10 m, parapet at 13.00 m.

The ground floor of 85 Willis Way is at −5.45 m, chosen to meet pavement that samples from −5.40 to −5.41 m at its front. It steps down along the south-east side, where the corner samples at −6.37 m.

### Doors, hours and residents

The mall is open from 08:00 to 21:00. At 20:45 the clerk nearest the door gives one spoken warning. At 21:00 outside doors stop admitting people but still open from inside until 21:20. After that the mall is dark except for exit signs and one light in four, and anyone left is led out by a guard. A person can always leave. The 15 and 20 minute periods are chosen.

When the mall is closed, a unit with an outside door keeps its own hours. Its door into the mall locks at 21:00.

Target numbers of residents in the shared mall, excluding people inside units, are chosen.

- 10:00: 8 on a weekday, 12 on Saturday and 6 on Sunday.
- 12:30: 16, 24 and 14.
- 17:30: 18, 16 and 10.
- 20:00: 8, 6 and 4.

Interpolate between rows and round to the nearest person. When rain is over 2 mm an hour or it feels colder than −10 °C, add 25 percent, all of them people crossing between two doors. The increase is chosen. Residents are existing city people with a destination. Do not make extra bodies for this item. They walk in on foot and never appear within sight.

Nothing sends residents into a mall today. Walkers in `src/crowd.ts` follow path loops inside the world limit. Milestone 7 must therefore add a mall trip: a resident leaves a path near one door, follows the navigation route through the mall and rejoins a path at another door. Until then the mall has only the staff that its rooms publish. Clerks must be room patrons of type `counter`, because the player can only talk to people in `crowd.selected`. Spoken warnings are captions tied to the clerk or guard who says them.

### Mailing a parcel

The counter's centre is at (1545.41,709.60), at the back of Shoppers. It is 1.80 m long and 0.75 m deep, with a section 0.92 m wide and 0.865 m high. The clerk stands on the far side. The customer point is (1544.92,708.75), 0.60 m from the front edge. Three queue points sit behind it 0.90 m apart.

The counter opens Monday to Friday from 08:30 to 20:30, Saturday from 11:00 to 17:00 and Sunday from 12:00 to 16:00. It cannot open when the store is closed.

| Flat rate box | Inside size | Price | With 13% tax | Paid in cash |
|---|---|---:|---:|---:|
| Extra small | 241 × 165 × 89 mm | $18.99 | $21.46 | $21.45 |
| Small | 350 × 260 × 50 mm | $21.99 | $24.85 | $24.85 |
| Medium | 390 × 260 × 120 mm | $24.99 | $28.24 | $28.25 |
| Large | 400 × 300 × 190 mm | $32.99 | $37.28 | $37.30 |

The economy service rounds cash totals to five cents. The player's bank account opens at $0.00, and a card payment needs a credential that no item offers at a till today, so milestone 4 takes cash. The maximum is 5 kg in every size. The list does not say whether tax is included, so prices are taken as before tax.

An item fits if its three sizes, sorted from largest to smallest, are each at least 10 mm smaller than the sorted box sizes. The 10 mm is chosen to leave room for wrapping. The clerk uses the cheapest box that fits. A phone of 150 × 75 × 10 mm fits the extra small box and a laptop of 320 × 220 × 24 mm fits the small one. The inventory's default size of 200 × 200 × 200 mm fits no box, so items without a real recorded size or mass are refused. Food items are refused until `food-and-drink-items` can release its own record of them. Live animals, drinks in open containers, hot food, weapons, alcohol, cannabis and stolen goods the clerk can recognise are refused, a chosen list.

The player may send to any known contact, their own home, or an address they have been given. Contacts come from `relationships.contacts`. A contact has no home address in the game today, so the parcel stores the contact's person ID and the delivery owner turns it into an address later. The own-home and given-address choices stay hidden until an item supplies those addresses. At most three items go in one box, and all must fit side by side along its longest side. This rule is chosen.

The timeline starts when the player presses E at the customer point with a carried or stored item that fits:

- 0.0 s: the clerk turns to the player. The camera stays with the player.
- 0.0 to 0.8 s: the player puts the item on the counter.
- 0.8 s onward: a small choice card shows the box, the price and up to six recipients. Game time keeps running.

The count starts again at zero when the player chooses:

- 0 to 6.0 s: the clerk opens a flat box, packs the item, folds the flaps and tapes the box.
- 6.0 to 7.5 s: the player hands over cash, or taps a card once cards are offered.
- 7.5 s: payment and handover happen together, once.
- 7.5 to 9.5 s: the label prints and the clerk sticks it on.
- 9.5 to 11.0 s: the player takes the slip. The clerk puts the box in the bin behind the counter.

Count these seconds by adding each frame's `dt`, not by reading the game clock. The game clock stands still whenever the player picks a manual time or a test pins it, and the exchange must still finish. Read the clock only to date the payment and the parcel.

The durations are chosen. The player can walk away before 7.5 s and gets the item back in hand. After 7.5 s the parcel belongs to the post. A refund is possible at the counter until the 17:00 collection on weekdays, a chosen time.

Onward delivery belongs to `mail-and-parcel-delivery`. Until that item exists, a mailed parcel waits outside the world and is marked `delivered` two business days later at 12:00. The sender then gets one short message. The item's recorded owner changes to the recipient only if the item's own provider accepts the change. Otherwise the sender stays the recorded owner until the delivery item takes over, and the parcel record names the recipient. The delay is chosen. A box mailed after 17:00 counts from the next business day.

### Four All, Service Canada and the offices

Four All has a glass front, a dipping cabinet, a short counter and a view of the kitchen through a window in the rear wall. Orders go through `food-service-orders`. No current price was found, so use $5.75 for one scoop and $7.50 for two, before tax, both chosen. From May to September at 19:00 to 21:30 the queue target is six people, and in January it is one, also chosen.

Service Canada has a reception desk, 18 waiting seats, a number display, five service desks and two computer stations. The player can take a number and ask about a lost card or a job search. The clerk gives a one-line answer and a printed sheet. Five residents wait at 10:00 on a weekday and two at 15:00. All these counts are chosen.

At 85 Willis Way the street floor has three glazed units at mapped points: Dollarama (1545.91,775.91), Spinco unit 113 (1532.67,782.91) and National Bank Financial unit 116 (1493.04,805.91). The door at (1515.63,790.20) leads to an office lobby 6.00 × 5.00 m with a directory plate, a lift and a stair. It is unlocked on weekdays from 08:00 to 18:00. The lobby size and hours are chosen. The two upper floors come from `office-interiors-generator`; until then their windows show lit ceilings 3.00 m deep and the lift and stair doors stay locked.

### Parking lots

| Fact | North lot | South lot |
|---|---:|---:|
| Stalls to draw | 217 | 273 |
| Stalls in game data today | 206 | 0 |
| Accessible stalls | 7 | 8 |
| Electric charging stalls | 2 | 0 |
| Permit stalls | 0 | 60, inferred |

The accessible counts are 2 + 0.02 × 217 = 6.34 and 2 + 0.02 × 273 = 7.46, rounded up. Alternate type A and type B, starting with type A. Put them nearest the north crossing and the Willis Way crossing.

The north lot has 15 stall rows in `campus.json`. Their counts add to 128 and the rows marked `paired` are drawn on both sides, which gives 206. Keep them and add 11 stalls where the current aerial shows missing bays. If only some of the 11 can be seen, draw those and report the difference. The chargers are at (1392.13,619.52): two connectors of 6.6 kW at $1 an hour.

The south lot has no stall data. Lay out 90° stalls 2.75 m wide and 5.45 m deep on both sides of its five mapped aisles, ways 62299780, 62299793, 62299943, 62300002 and 62300013, then correct them against the aerial. The size is chosen to match the north lot, whose stalls are 2.35 to 2.90 m wide and 5.40 to 5.45 m deep. The outline is:

```
(1576.21,807.31) (1584.79,821.03) (1588.45,834.89) (1590.70,846.71) (1599.34,887.47) (1600.86,908.51)
(1600.59,915.97) (1566.46,936.91) (1563.07,931.29) (1559.04,925.30) (1554.66,928.02) (1507.60,848.81)
(1515.87,843.50) (1530.08,835.37) (1543.65,827.40) (1558.84,817.93) (1572.71,809.26)
```

Both lots allow two free hours on weekdays from 08:00 to 17:00, then $3.50 an hour. Evenings and weekends are free. Payment, permits and tickets belong to `parking-payment-and-permits`; this item supplies the rule, stall IDs and sign positions. Lamps stand at nine mapped points in the north lot and four in the south lot.

Target use is 35 percent at 08:00, 75 percent at 12:30, 80 percent at 18:00 and 10 percent at 03:00. These are chosen; replace them with the table in the city study when it is transcribed. Cars come from the shared parked-car supply.

The walk from the north lot crosses the freight spur and ION tracks at the gated crossing (1495.70,649.49). `ion-lrt` and the rail owners control it. Residents wait there while its gates are closed. The game has no gate state for this crossing today, so milestone 6 registers one through navigation's `registerGate`. It reports open until a rail owner supplies the real state, and the check scene can set it closed.

### Collision and damage

Walls, steps, rails, counters, benches and glass each have their own body. A player capsule or car body hits these shapes directly. A step uses its real risers, not one ramp. A sliding door leaf stops for 0.5 s and reopens when it touches a person, chosen so that nobody is trapped.

Stone, brick, stucco, steel, wood, gypsum and glass panels use separate damage parts. The damage model has no profile for stone, brick, stucco or gypsum, so use `masonry` for the first three and `drywall` for gypsum. Steel, wood and glass have their own profiles. A car at 40 km/h breaks shopfront glass and bends its frame but does not pass through a brick pier. A broken door stays usable if a gap of at least 0.65 m remains. That width is chosen as just over the 0.600 m gap at which navigation fails.

## States and edge cases

- **Before the map grows:** the item has finished files and reports `waiting-for-map`. No body, door or service is added to the live world. Phone search may list the places but gives no walking route.
- **Loading:** the shell, ground and doors appear together. If one fails, keep the area as it was and retry after 10 s, a chosen delay. A door never opens onto a room that is not loaded.
- **Failure at startup:** an error that escapes any feature's `setup` stops every feature and the map. This item must catch its own file and data errors inside `setup`, finish starting, report `closed` with the reason and keep the old canopy. An error that escapes `update` releases this item and everything that depends on it, so catch errors for each unit there as well.
- **Unknown keys:** `unit`, `lot`, `route` and `subscribe` throw a `RangeError` for a key or event kind they do not know. Listeners run one at a time, each inside its own error guard, after the change is saved.
- **Closing while someone is inside:** they can leave by any outside door. The player is not moved by a cut. A guard walks to them at 21:20 and says once that the mall is closed. After 60 s more, counted from frame `dt`, ordinary trespass rules apply once an item owns them; until then the guard only stays beside the person. The 60 s is chosen because no point on the main passages is more than 61.85 m from a public door, which is a 32.0 s walk.
- **Player in a unit at its closing time:** the unit's own hours decide. A resident clerk finishes a payment that has started.
- **Daylight saving:** hours use local calendar time through the game clock. A holiday set by the hours service overrides the weekly table.
- **Mailing interrupted:** before 7.5 s, moving more than 1.20 m away, being hit, closing the game or running out of money returns the item and charges nothing. After it, reloading gives one receipt and one parcel. If the game stops between the payment and the item's move, the saved pending record finishes the move on the next start, or refunds the payment if the item no longer exists. A replay with the same serial changes nothing.
- **No room for the slip:** it goes to the phone's receipt list.
- **Recipient has died or moved:** the parcel returns to the player's home after two more business days. If the player has no home, it waits at this counter for 15 days, a chosen period.
- **Clerk hurt, absent or robbed:** the counter closes until another rostered clerk arrives. Parcels already in the bin are safe unless someone steals them as objects.
- **Item removed on the counter:** if someone takes it during the choice card, the exchange ends without payment.
- **Two players or a resident at once:** one customer holds the point. Others use the queue. A place is freed after 20 s without its holder, a chosen delay.
- **Power failure:** sliding doors can be pushed open, mall lights drop to emergency lights and card payments stop. Cash still works.
- **Broken shopfront:** the unit closes, the glass stays broken, and a board covers it on the next game day if the repair owner exists. Without that owner it stays broken.
- **Tenant changes:** keep the unit ID, swap signs and room together while nobody is inside, and keep old receipts readable.
- **Snow and rain:** wet floor shine reaches 6.00 m inside each outside door, a chosen distance. Snow does not collect under a canopy or indoors.
- **Snow piles in the lots:** `parking-lot-snow-piles` closes the stalls it covers. The stall count here does not change.
- **Conflicting sources:** the city study's stall counts beat listing sites, and mapped hours beat older articles.

## Interfaces

Put code in `src/things/waterloo-town-square-shops/`, sources and checks in `tools/things/waterloo-town-square-shops/`, and built files in `public/assets/things/waterloo-town-square-shops/`. The interior plan is `tools/things/waterloo-town-square-shops/interior/plan.json`.

### What this item supplies

The service name is `waterloo-town-square-shops`.

- `frame()` returns the origin, both axes, floor height and revision.
- `unit(key)` returns the outline, front, doors, tenant key, evidence state and one of `closed`, `front-only` or `ready`.
- `units()` returns every unit in key order, and `unknownArea()` returns the closed polygons.
- `lot(key)` returns the outline, stall records, signs, lamps and rule for `north` or `south`.
- `route(from, to)` returns points for the named doors `main`, `willis`, `north` and `washrooms`.
- `mail.offer(actor, items)` returns the box, price and reasons for refusal. It changes nothing.
- `mail.send(actor, items, recipient, tender, serial)` returns the parcel record or an error.
- `mail.refund(parcel, actor, serial)` works until collection.
- `mail.attach(owner)` hands all waiting parcels to the delivery owner once, and `mail.read(parcel, observer)` returns its state.
- `subscribe(filter, listener)` returns a function that removes the listener.

A parcel record has an ID, sender, recipient, address key, item IDs, box, mass, cents paid, accepted instant, due instant, state and revision. States are `held`, `collected`, `delivered`, `returned` and `refunded`. Save only parcels, waiting refunds, damage and changed doors. Rebuild layout from files.

### What it uses today

- **Landmark register:** `get`, `forItem`, `status`, `access`, `zoneAt` and `attach`. The register already holds way 62299851 with a whole-floor inferred zone, `block` set to null and hours of 08:00 to 21:00. `attach` adds only hours, routes, staff positions and branches. The polygons above and Odd Burger's missing parent are catalogue changes, so make them through the register's own build in `tools/things/landmark-register/` and rebuild its data.
- **Economy:** call `registerPrices('canada-post', rows)` with one row for each box. Fill every field of its `Row` type, with the source in `url` and `observed`, and `tax:'ordinary'`, which adds 13 percent. Open the counter's till with `economy.open` as actor `world` first. Then use `quote`, and `settle` with `contact:true` and no `delivery`, because `delivery` only moves goods from the seller to the buyer. `quote` reports `missing` until the rows are registered.
- **Inventory:** `lodge` works only on an existing lost-property case, and `give` must come from the item's own provider, so neither can mail an item. At 7.5 s, do these steps in one synchronous call. First `preview` a `move` of the items to an anchor marked `offsite:true`. If it is accepted, save a pending record with the mailing serial, settle the payment, commit the move and mark the record done. Read each item's revision again just before the move. If the payment is refused, drop the pending record and return the item.
- **Refund:** call the economy's `refund` with the ledger sequence of the original payment, the cents, and the till's owner as actor. Then move the items back to the player, with the same pending record protecting both steps.
- **Interaction arbitration:** one provider for the counter, cash machine and Service Canada desk, on the `interact` slot, which is the E key. Give it one unique ID and call its unregister function on cleanup. A provider whose `query` throws is removed, so catch errors inside it.
- **Game clock:** `now`, `calendar`, `resolve` and `subscribe`. Money and parcel records carry the clock instant read at 7.5 s on the timeline.
- **Asset pipeline, level of detail and material library:** `readAsset`, `loadLevel`, `registerPart`, `registerOpening`, `prepareViews`, `select`, `openMaterials` and `bind`.- **Exterior door family and door handling:** outside doors. **Damage model:** parts and materials. **Navigation:** rooms, doors and steps. **Night light rendering:** lamps. **Save state:** the records above.

### Planned services and what to do without them

None of these is in the code today. List a service in `requires` only after it exists, because a missing entry stops the whole game from starting. Until then, look it up when the site loads and use the fallback given.

- **`landmark-interior-standard`** compiles the plan, unknown zones and room streaming. Without it, keep every outside door of the live site closed, and build the passages and rooms as this item's own parts and colliders in the check scene.
- **`shop-layout-generator`:** `prepare` and `publish` for each unit outline. Without it, the unit stays `front-only`.
- **`storefront-kit`:** `bind`, `parts` and `mounts` for each front. Without it, build plain fronts from the shared materials and register the same keys.
- **`commercial-unit-tenancy`:** `unit`, `branch` and `hours`. Without it, use the register.
- **`business-hours-and-staffing`:** `status`, `access` and `roster`. Without it, use register hours and one clerk for each open counter.
- **`surface-parking-lots`** draws `lot(key)`. It has no spec yet. Without it, keep the 15 north rows through the present drawing in `src/aerial.ts` and add the new rows in the same format.
- **`city-terrain-elevation`:** `stageTerrain` with the ground edges above. Without it, use `Ground.grade`.
- **`food-service-orders`:** Four All and restaurant orders. Without it, the counter is staffed but takes no order.
- **`pharmacy-interiors` and `supermarket-and-grocer-interiors`** fit out Shoppers and the grocer. Without them those rooms stay `front-only`, and the postal room opens on its own with a 2.40 m aisle from the mall door.
- **`mail-and-parcel-delivery`:** `mail.attach`. Without it, use the two-day arrival above.

Reserve the box from (57,26) to (67,32.5) in the building frame for the counter, clerk, bin and queue. The last queue point is at v 31.77, so this leaves 0.73 m behind it. The pharmacy layout may surround it but cannot place anything there or on a 1.20 m route from the door at (60,44.8).

### Existing code and data

- **Canopy block 682330770** in `campus.json`, with `base` −0.37 m, `lifted` 2.92 m and `h` 3.20 m: replace it, because its base stands on the false ground. Draw the new canopy from the same outline above the −5.48 m floor.
- **North lot area 157554916 and 15 parking rows:** keep, and add missing stalls as new rows.
- **Two `district` areas** named The Shops at Waterloo Town Square, starting at (1481.44,799.69) and (1483.74,786.51): keep as paving, and remove any part that crosses the new outlines.
- **Willis Way in `streets`**, and the names in `src/park-ion.ts` and `src/things/events-calendar/programmes.ts`: keep.

Skip the canopy with the accepted-ID set planned in `main-street-commercial-blocks`. Its callers are `Architecture.make` in `src/buildings.ts`, the merged roofs in `src/aerial.ts`, and page walls in `src/things/world-streaming/local.ts`. In `aerial.ts` a skipped roof must still use its random draws, or later trees and roofs change. If that set does not exist yet, add it in this form. No source file is deleted. If the new asset fails, clear the ID so that the old canopy returns.

## Coverage

- **Milestones 1 to 3:** the block at 75 King Street South with all four sides and 24 units, 110.28 m of Willis Way front, 66.88 m of square front with its steps and terrace, and the cut-through. Beertown gets its shell, front, seat steps, unit and patio ground. `shop-service-flow` owns browsing and tills.
- **Milestone 4:** the Canada Post counter and mailing. `mail-and-parcel-delivery` owns the carriers.
- **Milestone 5:** Four All, Service Canada in unit 30, and the street units and lobby at 85 Willis Way, whose shell is in milestone 1. `office-interiors-generator` owns the upper rooms.
- **Milestone 6:** the north and south lots with 217 and 273 stalls.

The map has 25 points in the main building: 24 businesses and one vacant shop. They fill 24 units because Canada Post is inside Shoppers. All 25 points fall inside their units. The street letter box at (1557.34,739.78) belongs to `mailboxes-and-parcel-lockers`.

Some older lists name an LCBO and a Cora, but the map snapshot has neither inside this outline. Add a unit only with dated evidence.

## Art direction

The look is a 1960s mall cut open and given separate street fronts in the 2000s, not one new building.

**Square front.** Beertown has pale stone panels with deep joints, a raised centre and a thin dark metal cap. A large field of rusted steel panels with visible bolts sits beside the doors. Its canopy is dark steel with a wood underside. Low concrete piers with flat caps divide the seat steps, which have small recessed lights. The main entrance has a slanted metal canopy with dark slats and small round lights below, and gridded glass behind.

**Entrance sign.** White script reads "The Shops" on a steel frame above a white box with "AT WATERLOO TOWN SQUARE". The same sign appears at the Willis Way entrance. Make the script as real letters 60 mm deep, a chosen depth. Tenant signs come from `business-signage-family`.

**Willis Way.** Alternate these observed fronts from west to east: tan stucco over grey block with gooseneck lamps and a black awning; red brick with a round sign and striped awning; tall grey metal at the mall door with an upswept canopy; then red brick bays with stone caps and black awnings. Pale stone pilasters separate bays. The pavement is broad concrete with one dark band. Young trees, café tables, planters, blue bicycle stands and black lamp posts with two globes stand along it.

**85 Willis Way.** Dark grey panel frames hold bands of blue-green glass, with a red-brown brick corner and lighter grey metal panels.

**Sides nobody photographs.** The west and north walls are plain painted block with steel doors, meters, a loading door and roof units. This is inferred. Add no made-up signs.

**Mall.** Use pale 600 mm floor tile with grey joints, white drywall, a 600 mm ceiling grid and flat light panels. No interior photograph was found, so all of this is inferred. Do not add skylights or fountains.

Use shared materials where they exist: brick `#9d5641` with a 200 × 67 mm pitch, concrete `#b1ada4` at 0.80 roughness, asphalt `#484747` at 0.86, glass `#c2d8db` at 0.11, and bare metal `#c1c5c8` at 0.33. These colours are chosen for this item from the photographs: stone panel `#cfc8b8`, tan stucco `#c4a883`, rusted steel `#7a4630` at 0.85 roughness, and dark frame `#2f3133` at 0.45.

Mall lamps are 4,000 K and average 250 lux on the floor. Street globes are 3,000 K. Both are chosen. Seat-step lights shine only on the treads. Windows go dark by each unit's hours, so at 21:30 Four All still shines while its neighbours do not.

Sound has three layers: low, constant air handling, footsteps with a short room echo, and door motors. No music plays.

### Detail and cost

Build the main shell in 39 bays of at most 12 m along the outer wall, since 460.09 / 12 = 38.3. Export reproducible Blender scripts as GLB files through the asset pipeline.

The cost table for a whole view is:

- Both shells and fronts: 260,000 triangles and 90 draws at full detail, 65,000 and 45 at middle detail, 16,000 and 16 at far detail.
- Shared mall with fronts: 300,000 triangles and 180 draws.
- Two lots without cars: 60,000 triangles and 24 draws.

These limits are chosen and not measured. They are set to stay inside the pipeline limit of 32,000 triangles and 16 draws for one bay, and the interior limit of 448,000 triangles and 384 draws. Join bays by material when the player is outside. Textures are at most 2,048 pixels a side.

Reduced detail must cover the same pixels and differ by no more than 1 of 255 in any colour channel at the switch. The mall requests its rooms 74 m from an outside door and is ready by 60 m.

## Milestones

```json
[
  {"title":"Build the shells, ground and street fronts","goal":"Create both building shells with all sides, floor and ground edges, terrace, steps, canopies and the separate Willis Way and square fronts, replace canopy block 682330770, and supply the check-only scene for the site outside the map edge."},
  {"title":"Open the indoor cut-through","goal":"Build the mall passages, vestibules, washrooms and closed service space so that people can walk between the square, the north lot and Willis Way from 08:00 to 21:00, with correct closing behaviour."},
  {"title":"Place the shops with their own doors and hours","goal":"Publish 24 unit outlines, fronts, signs and tenant hours, connect finished shop rooms, and show unfinished units as lit fronts with locked doors."},
  {"title":"Mail parcels at the Canada Post counter","goal":"Let the player box, address and pay for an item at the counter in Shoppers, with one payment, one parcel, refunds, reload safety and a two-day arrival until the delivery item takes over."},
  {"title":"Finish Four All, Service Canada and the Willis offices","goal":"Fit out the ice cream shop and unit 30, and build the street units, private door and lobby at 85 Willis Way with their real opening hours."},
  {"title":"Lay out the north and south parking lots","goal":"Provide 217 and 273 numbered stalls with accessible, charging and permit stalls, lamps, signs, time rules and safe walking routes to the building."},
  {"title":"Add damage, night, weather and matched detail","goal":"Complete breakable materials, night and wet states, resident trips through the mall and three matching detail levels, and meet the visual and performance limits for the whole site."}
]
```

## Acceptance checks

### Shared set-up

None of these checks has been run. The numbers come from map data, terrain samples and arithmetic.

Supply `node tools/things/waterloo-town-square-shops/check.mjs --case N --out DIR` and register `registerCapture('waterloo-town-square-shops', adapter)` with `prepare`, `ready`, `target`, `observe` and `dispose`. Cases run at 60 ticks a second and 960 × 540, with seed 7501. Unless a check says otherwise, use Wednesday 14 October 2026 at 12:30, sky `Partly cloudy` and dry. Harness case fields set only the minute through `when`, the sky, the seed and the cameras. Temperature 12 °C, cloud cover 0.4, wind 2 m/s and any rain or snow rate come from a named weather fixture in the check scene.

While the site is outside the map edge, use the check-only scene, which milestone 1 delivers. The harness rejects every position outside the world limit. The scene builds ground, map blocks and this item from checked-in files without moving the live player. It drives a stand-in with the player's 0.30 m radius, 1.74 m height and 1.93 m/s walk. It has its own running clock from `createClock`, which can start at any second, and its own inventory, economy and save store. The queue, contacts, staff, cars and crossing gate in the checks are fixtures, delivered by the milestone that first uses them. A reload closes the scene's services and opens them again from its save store, fixtures included.

When the map includes the site, repeat every player walk with `walk.go` and `walk.update` in the live game with `?qa`. Until then, report the live part as pending.

Yaw 0 looks north and yaw π/2 looks west. Positive pitch looks down. Eye height is 1.62 m above the named surface, the street camera has a 59.552° field and the wide camera has a 72° field. These three values are chosen for the check scene, which sets them directly. The live chase camera changes from 55° outdoors to 68° indoors.

1. **Milestone 1, normal player view.** Stand at (1590,681) on ground near −7.28 m, yaw 1.682, pitch −0.05. The main door is hypot(25.12,2.80) = 25.28 m away. The picture must show 12 rises, the slanted canopy, the script sign, and Beertown's stone and rusted steel to the right. The floor of the door must be at −5.48 ± 0.01 m.
2. **Milestone 1, wide view.** Put the wide camera at (1600,760), elevation 6.00 m, looking at (1530,720) at elevation −3.00 m, 80.62 m away across the ground. Both the square and Willis Way fronts, the low roof and the corner of 85 Willis Way must be visible. The outline area must be 11,392 ± 5 m² and the perimeter 460.09 ± 0.05 m.
3. **Milestone 1, edge case at the false ground.** Sample 48 points, at 10, 50 and 90 percent of each outline edge and at the three public doors. With 15 edges this gives 45 + 3 = 48. No ground may rise above −5.48 m within 14 m of the walls. No gap over 10 mm may show at a wall. Make the asset file fail once: the game must still start, the item must report `closed` with the reason, and old canopy 682330770 must stay, without a second canopy or loose wall bodies.
4. **Milestone 2, player walk.** Start at (1576.64,681.75), at the foot of the steps, facing the door at yaw 1.744. Hold W and steer through the five route points to (1510.91,772.06). The length is 11.94 + 139.82 + 7.06 = 158.82 m, or 82.3 s at 1.93 m/s. Arrival must come between 82 and 92 s, which allows for steps and doors. No jump is needed and no wall is touched.
5. **Milestone 2, wide view and north route.** Use a cutaway camera above (1497.04,716.73) at elevation 60 m, looking straight down with a 72° field. The two passages must meet there. Walk from the north door through this junction to Willis Way: 47.58 + 16.10 + 25.14 + 22.45 = 111.27 m, or 57.7 s before doors. Unknown space must total 3,479.5 ± 5 m², and no route may enter it.
6. **Milestone 2, closing edge case.** Start the scene clock at 20:59:00 with the player inside at (1497.04,716.73), and start walking to the Willis door at 20:59:50. The route is 16.10 + 25.14 + 22.45 = 63.69 m, or 33.0 s, so the player arrives at about 21:00:23. From 21:00:00 the door must refuse a person outside at (1509.33,768.27), and it must still open for the player inside. Repeat with a start at 21:19:00, wait at the same point for the guard's words after 21:20:00, and leave within 60 s of them. The player must never be moved by the game. At 21:25 the north door must refuse entry. The register must still report Four All open. Its street door at (1515.98,760.66) admits a person once milestone 5 has finished the room; repeat this step then.
7. **Milestone 3, normal player view.** Stand in the crossing's south footway at (1525,775), yaw 1.099, pitch 0. The Willis door is hypot(17.67,9.02) = 19.84 m away. The view must show the grey entrance between Nougat and Alexandria's, with separate brick, stucco and awning fronts. Doors must match the unit table and every sign must match the current tenant record.
8. **Milestone 3, wide view and count.** Move the wide camera along (1480,800), (1510,782) and (1545,760), at elevation 2.00 m, facing the front. A script must return 24 units, 25 mapped points inside them, zero overlaps and 7,912.8 ± 5 m² for units and mall parts together. Report `ready`, `front-only` and `closed` counts separately.
9. **Milestone 3, hours edge case.** Test all units at Wednesday 16:30, Thursday 18:30, Sunday 11:30 and Friday 00:30. For example, Service Canada is shut at all four. Alexandria's is open only at the first. Fairstone is open at the first two. Beertown is open at all four because Thursday's trade runs to 01:00 on Friday. Remove one shop room: its door must lock, its front must stay lit during its hours, and it must report `front-only`.
10. **Milestone 4, player view and mailing.** In the check scene, give the player $50.00 in cash, one contact and a fixture item of 200 × 120 × 60 mm and 0.8 kg, since no item in the game has that size. Stand at (1544.92,708.75), yaw −2.619, pitch 0.10. Press E at tick 60 and choose the first contact at tick 180. The extra small box must be chosen because 200 ≤ 231, 120 ≤ 155 and 60 ≤ 79. Payment must land at tick 180 + 7.5 × 60 = 630. The quote of $21.46 rounds to $21.45 in cash, so the player keeps 50.00 − 21.45 = $28.55. The slip is in hand by tick 840. Repeat with the scene clock stopped: every tick must be the same.
11. **Milestone 4, wide view and timing.** Put the wide camera at (1539.64,708.55), elevation −2.40 m, looking at the counter 5.86 m away. The camera is 3.08 m above the floor and inside the postal room, under its 3.60 m ceiling. Repeat check 10 with three fixture residents in the queue. Item, box, label and bin must stay continuous, no hand may pass through the box, and nobody except the clerk, the customer and the queue may enter the reserved area. Move the scene clock forward: a parcel accepted on Wednesday 14 October at 12:30 must become `delivered` on Friday 16 October at 12:00 and not at 11:59.
12. **Milestone 4, interruption edge cases.** Walk away at tick 600: no charge and the item returns. Reload at tick 631: one charge of $21.45, one parcel and one slip. Stop the scene between the payment and the item's move, then reload: the result must be the same. Send the same serial again: no change. Try 5.01 kg, a 401 mm item and a player holding $21.44: each is refused with its own reason. Ask for a refund at 16:59 and get $21.45 and the item back, then ask for one on another parcel at 17:01 and be refused.
13. **Milestone 5, player views.** Stand on the north footway of Willis Way at (1519.30,766.25), yaw 0.581, pitch 0, 9.11 m from Four All's mapped point, on Saturday 11 July 2026 at 20:00. The view must show the glass front, dipping cabinet, counter and a queue of up to six. Then stand in the mall at (1534.6,694.9), yaw 1.871, 11.82 m from the Service Canada door at (1523.31,698.40), on Wednesday at 10:00. Its door, waiting seats and five desks must be visible in turn as the player enters.
14. **Milestone 5, wide view of the offices.** Put the wide camera at (1500,778), elevation 3.00 m, looking at (1530,800) at elevation 1.00 m. The building must show three storeys, a 13.00 m parapet above its floor, three street units and the private door. At 19:00 that door must be locked from outside and open from inside.
15. **Milestone 5, edge case.** Enter Service Canada at 15:59 with a number. The player must be served or told the office is closing, then be able to leave after 16:00. Remove the ice cream price rows: Four All must stay visible and staffed but take no money. Remove the office generator: the lift and stair must stay locked, with no view into empty space.
16. **Milestone 6, player and wide views.** Stand at (1480,630), yaw 1.571, pitch 0.05, in the north lot, looking west along the rows, then at (1550,860), yaw −2.897, in the south lot. Add one view over each lot from 45 m. Lines must meet the asphalt with no flicker. A script must return 217 and 273 stalls, 7 and 8 accessible stalls, and two charging stalls. If the aerial supports fewer, the report must name each missing stall and this check stays open.
17. **Milestone 6, walking and time edge cases.** Walk from (1494.92,641.84) through the crossing at (1495.70,649.49) to the north door. Set the scene's crossing gate closed: fixture residents must wait and no route may cut around it. Set it open: they must cross. Test a car parked at 08:00 on Wednesday: free at 09:59, then $3.50 for the hour from 10:00. Test another at 17:00: free. Pass a fixture snow pile that covers four south stalls, since `parking-lot-snow-piles` is not built: the service must close four stall IDs and leave the total at 273.
18. **Milestone 7, damage view.** In the check scene, launch a fixture car body of 1,500 kg at 40 km/h into the glass at the Fairstone front, then into a brick pier beside it. The kinetic energy is 0.5 × 1,500 × 11.11² = 92.6 kJ. Glass must break and frame parts must bend. The pier must stop the car without the car body passing through it. Check from a player view 8 m away and a wide view 25 m away. Reload and compare the damage records.
19. **Milestone 7, night and weather.** Repeat views 1, 7 and 13 on Saturday 16 January 2027 at 21:30 with sky `Snow`, and with the scene's weather fixture set to 1 cm of snow an hour and −8 °C. The mall must be dim, and Four All and Beertown must be lit. No snow may lie indoors or under a canopy. Water shine must end 6.00 m inside each door.
20. **Milestone 7, detail match.** Use an identical camera, clock, light and random state for full and reduced detail at each switch distance, for views 1, 2, 7 and 16. Coverage must be identical, and the greatest difference must be 1 of 255 in any channel. Then cross each switch point ten times: the level-of-detail service must change to the coarser level only when the part's projected size in pixels, not its distance, falls to 90 percent of the switch size, with no gap or doubled frame.
21. **Milestone 7, performance.** In an ordinary `?qa` page, use the check scene until the live site exists. Warm five frames, then draw 20 pairs with this item off and on at views 1, 7 and the mall junction. Time each draw with a one-pixel read at (480,270). Sort the 20 increases: number 10 must be at most 2 ms and number 19 at most 4 ms. These two limits and the 4 ms limit for preparation in one frame are chosen, and nothing here has been timed. When milestone 1 first builds the check scene, record the same 20 draws of it empty on Ralph as the baseline. Triangles and draws must stay within the cost table. When the live site exists, also meet the `performance-budget` limits of 20 ms at the 95th percentile and 1,500 draws for the laptop. The phone limits of 35 ms and 1,200 draws need a phone that the builder does not have, so report them as pending.
22. **Milestone 7, resident flow.** Observe the mall on Saturday from 12:00 to 13:00 with seed 7501. Use the mall trips that this milestone adds, running in the check scene. Count every simulated person inside the mall polygons, not `crowd.selected`, which holds only people near the player. At 12:30 the target is 24 people. With the weather fixture at 3 mm of rain an hour it is 24 × 1.25 = 30, and the additional six must all be crossing between two doors. No person may appear in view, stay still for more than 20 s without a task, or enter closed service space.

## Out of scope

- The playable boundary and Uptown terrain: `city-map-data`, `map-edge-and-beyond` and `city-terrain-elevation`.
- The Public Square and its events: `waterloo-public-square`. The bell: `waterloo-bell`. The ION stations: their station items.
- Beertown's interior, patio furniture and crowd: `beertown-public-house`.
- King Street numbers 95 and 115: `uptown-king-street-frontages`.
- Drugstore, supermarket, salon, dental, restaurant and office layouts: their interior items.
- Browsing, stealing, tills and shop staff work: `shop-service-flow`.
- Carriers and home delivery: `mail-and-parcel-delivery`. Letter boxes and lockers: `mailboxes-and-parcel-lockers`.
- Parking payment, permits, tickets and charging sessions: `parking-payment-and-permits`.
- Real government services or personal records, and future building plans for either lot.
