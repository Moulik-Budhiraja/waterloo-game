# Columbia and Fischer-Hallman plaza

## Summary

This is Laurelwood Shopping Centre, the neighbourhood plaza at 440 and 450 Columbia Street West in Waterloo. An L-shaped building holds 18 units: a stone and timber row of small shops, a corner bank, LCBO and a large Sobeys with a Canada Post counter inside. TD stands alone at the Columbia Street end, and a Petro-Canada with a store and car wash fills the island at the traffic lights. The player can walk the covered row, shop, bank, post a letter, buy pizza or ice cream and drive through the wash. The spec fixes the surveyed outlines, tenant order, widths, hours, look and behaviour, and says which parts are inferred. The place is outside the current map, so it is built and checked on an inspection page until its map cell arrives.

## References

All web pages were opened or searched on 24 December 2026.

| Source | What it proves |
|---|---|
| [OpenStreetMap plaza area 154716949](https://www.openstreetmap.org/way/154716949), read through the [map API](https://api.openstreetmap.org/api/0.6/map?bbox=-80.5695,43.4665,-80.5655,43.4695) | Outlines of the four structures, unit positions, covered walks, aisles, light poles, racks, bus stops and tagged hours. Most objects were last edited on 28 December 2025 |
| [First Capital site plan](https://fcr.propertycapsule.com/property/output/document/view/id:71073/), revised December 2026 | Tenant order, the two driveways on each street, two pylons and planting. It calls itself approximate |
| [First Capital tenant list](https://fcr.propertycapsule.com/p/commercial-real-estate-listings/Waterloo-ON-N2T+2W1/21140laurelwoodshoppingcentre) | Leased area and unit number of every tenant, and the vacancy of 1,580 square feet |
| [First Capital brochure](https://fcr.propertycapsule.com/property/output/document/view/id:57733/) | Undated photographs of the row, TD, LCBO and the lot. Its text still names Starbucks, which has left |
| [First Capital property page](https://fcr.ca/properties/ontario/cambridge-guelph-kitchener-waterloo/laurelwood-shopping-centre/) and its [Sobeys photograph](https://fcr.ca/wp-content/uploads/2019/12/Laurelwood.jpg) | The Sobeys front, LCBO, CIBC and the stone row. The address contains 2019/12, which is an upload folder and not a photograph date |
| [TD listing](https://www.yellowpages.ca/bus/Ontario/Waterloo/TD-Bank-Financial-Group/3770042.html) and [Baskin-Robbins listing](https://www.yellowpages.ca/bus/Ontario/Waterloo/Baskin-Robbins/105195006.html), read as search summaries only | A 24-hour drive-up machine and walk-up machine at TD, and Baskin-Robbins hours |
| [Petro-Canada station page](https://www.petro-canada.ca/en/personal/gas-station-locations/440-columbia-street-west-waterloo), found through the map record and a search summary, not opened | A 24-hour station with a store and an automatic wash |

Project sources: [strip-plaza-buildings](strip-plaza-buildings.md), [landmark-interior-standard](landmark-interior-standard.md), [shop-layout-generator](shop-layout-generator.md), [landmark-register](landmark-register.md), [asset-pipeline](asset-pipeline.md), [material-library](material-library.md), [level-of-detail](level-of-detail.md), [Bridgeport Plaza](bridgeport-plaza-and-walmart.md), [fuel station code](../../src/city-fuel.ts) and [register data](../../tools/things/landmark-register/city.json).

Three sources disagree, and this spec settles each case:

- **North arrow.** The site plan's arrow points towards Columbia Street. The map shows Columbia Street on the south side and Fischer-Hallman Road on the east. Ignore the arrow and fit the plan to the outlines.
- **Plan scale.** The Sobeys front from its east wall to the row measures about 0.44 m per plan pixel, but the row measures about 0.40 m per pixel along its length. The plan is stretched, so it gives order and rough position only. Widths below come from leased area.
- **TD hours.** The map gives Monday to Friday 9:00 to 18:00. The directory gives Thursday and Friday 8:00 to 20:00. Use the map hours, because the record is complete for the whole week, and mark them `conflict`.

No interior photograph, measured height, elevation or pump count was found. Those values are marked inferred or chosen.

## Player experience

The player comes along Columbia Street West from the university. At the lights a red Petro-Canada canopy glows over the corner. Behind it lies a wide lot of brown-grey asphalt with yellow stall lines, small planted islands and tall poles. On the far side stands Sobeys, a dark frame around a high wall of glass, with green letters and two panels of painted fields. A lattice transmission tower rises behind the roofs.

To the left runs the row. Heavy grey stone piers carry timber beams and a dark roof edge, and the walk below stays dry in rain. Each window shows a different business: pizza boxes on a rack, laundry on a rail, a barber's chairs, bags of dog food, a freezer of ice cream tubs. One unit is empty. At the inner corner the red CIBC front turns the row into the wing that leads past shawarma, sandwiches and LCBO to the grocery.

TD looks older than everything else. It has red-buff brick, brown shingle hips and small cupolas, and a covered lane where a car can pull up to the bank machine.

This is a place for errands. The player leaves the car under a pole, crosses the yellow hatching, takes a letter to the post counter deep inside Sobeys, buys groceries and walks to Baskin-Robbins. In the evening the shops go dark one by one. After 23:00 on a Wednesday, Domino's and the gas station are the only places still serving. Residents from the Columbia Lake neighbourhood and students from the north campus walk in from the bus stops and the paths.

It feels wrong if every shop has the same width, if the row looks like one flat texture, if closed shops shine as brightly as open ones, or if the store at the gas station is only a painted wall.

## Behaviour and numbers

### Position and evidence

All positions are game metres written as (east, south): `east = (longitude + 80.542) × 80,920` and `south = (43.47 − latitude) × 111,110`. Yaw is `atan2(−dx, −dz)`. A positive pitch looks down.

Evidence classes follow `landmark-interior-standard`: A within 0.10 m, B within 0.25, C within 1.00, D from a fire-exit plan, and E inferred. No fire-exit plan was found, so nothing here is class D. A size judged from a photograph is class E with the note `photo estimate`. The outlines are map tracings, so call them class B against the real place. The build must still match the listed numbers within 0.02 m.

The building follows one straight grid, so use a site frame `(u, v)`. Its origin is the Columbia Street end of the row. `u` runs along the row, away from Columbia Street. `v` runs from the row towards Fischer-Hallman Road.

```text
east  = −2133.42 − 0.5411 u + 0.8410 v
south =   276.48 − 0.8410 u − 0.5411 v
```

The row faces `+v`, about 57° east of north. Sobeys, LCBO and the corner face `−u`, towards Columbia Street.

The outlines have these areas: main building (map way 87321268) 8,619 m², TD (154388528) 416 m², wash and store (154716952) 266 m² and fuel canopy (176108805) 198 m². The plaza area is 35,546 m². Import the corner points from the map file into `tools/things/laurelwood-shopping-centre/site.json` with the version numbers 12, 7, 5 and 5. Do not redraw them by hand.

### The row

The map draws the covered walk inside the building outline. The leased areas prove where the shop wall is. From the outline's back edge at `v = −23.88` to a wall at `v = −3.22` is 20.66 m. The first eight units have 10,777 square feet, or 1,001.2 m², which fits that depth. The covered walk is therefore 3.21 m deep.

The canopy edge steps forward at `u = 45.19`, but the shop wall steps later. The mapped covered footway (way 1462442315) turns the corner at `u = 46.6`, so a wall at 45.19 would block it. Put the wall step on the party line at `u = 48.66`, where the wall moves forward to `v = 2.65`. Between the side wall and the 0.76 m piers, `48.66 − 45.19 − 0.76 = 2.71 m` stays clear.

Unit width is leased area divided by depth. That corner of walk takes floor from the last five units before `u = 75.80`, so their leased areas are multiplied by 0.975 to fit the surveyed step. The table gives the full leased areas. The last column gives the position of the shop wall.

| Unit | Tenant | Area, m² | From `u` | To `u` | Width, m | Wall `v` |
|---|---|---:|---:|---:|---:|---:|
| 2 | Domino's | 90.9 | 0.41 | 4.81 | 4.40 | −3.22 |
| 3 | Code Ninjas | 105.6 | 4.81 | 9.92 | 5.11 | −3.22 |
| 4C | Newtex Cleaners | 106.0 | 9.92 | 15.05 | 5.13 | −3.22 |
| 4B | Kitchen Food Fair Convenience | 105.5 | 15.05 | 20.16 | 5.11 | −3.22 |
| 6 | Value Buds | 167.4 | 20.16 | 28.26 | 8.10 | −3.22 |
| 8 | Vacant | 146.8 | 28.26 | 35.37 | 7.11 | −3.22 |
| 9 | Wok Wagon Express | 102.9 | 35.37 | 40.35 | 4.98 | −3.22 |
| 10 | Laurelwood Family Dentistry | 176.0 | 40.35 | 48.66 | 8.31 | −3.22 |
| 11 | Razor King | 126.5 | 48.66 | 53.48 | 4.82 | 2.65 |
| 12 | Global Pet Foods | 216.4 | 53.48 | 62.56 | 9.08 | 2.65 |
| 15 | Baskin-Robbins | 121.2 | 62.56 | 67.86 | 5.30 | 2.65 |
| 16 | Pop On Nails | 181.5 | 67.86 | 75.80 | 7.94 | 2.65 |
| 19B | Orangetheory Fitness | 336.0 | 75.80 | 92.00 | 16.20 | 0.73 |

These are 13 units over `92.00 − 0.41 = 91.59 m`. The line at 75.80 is fixed by the surveyed outline, which steps at 75.83. The areas needed only a 2.5% correction to meet it. All party lines are class C. Domino's loses about 9 m² to a cut rear corner in the outline, so its true width may be greater.

The map shows evenly spaced labels for these tenants. They prove only the order. The map also lists units 6, 7 and 8 as vacant in December 2025. The owner's newer plan puts Value Buds in unit 6 and leaves only unit 8 empty, so follow the owner.

The canopy has two runs. The first goes from `u = 0.03` to 45.19 in eight bays of `45.16 / 8 = 5.645 m`. The second goes to 75.83 in five bays of `30.64 / 5 = 6.128 m`. The bay counts are chosen to stay near the 6 m spacing seen in the photographs. Orangetheory has three open bays of 5.40 m with no covered walk, because the outline has none there.

- Piers are 0.76 m square rough stone to 3.05 m, chosen from the photographs. Their outer face is at the canopy edge, so `3.21 − 0.76 = 2.45 m` of walk stays clear.
- The soffit is 3.05 m above the walk. Timber beams 0.30 m deep run from pier to wall, with rafters at 0.60 m. These sizes are chosen.
- The wall top is 5.50 m. A raised timber peak 1.10 m higher stands over every third bay. Both are photo estimates, class E.
- The walk is one level strip. If the final ground rises more than 0.15 m along one bay, use the floor steps and ramps of `strip-plaza-buildings`.

Put each shop door at the centre of its unit. Keep 0.90 m between a door centre and the nearest pier centre, chosen so a door never opens behind stone. If it is closer, move the door away from the pier until it is 0.90 m clear. That moves four doors: Kitchen Food Fair from 17.61 to 17.87, the dentistry from 44.51 to 44.29, Razor King from 51.07 to 50.42 and Global Pet Foods from 58.02 to 58.35. The other nine stay.

### The corner and the wing

These units face `−u`. Widths run along `v`.

| Unit | Tenant | Area, m² | From `v` | To `v` | Wall `u` | How it was found |
|---|---|---:|---:|---:|---:|---|
| 22B | CIBC | 407.2 | −2.44 | 12.30 | 92.00, with an 88.53 entry bay from `v = 3.20` to 12.30 | Outline steps |
| 24 | 4 Seasons Shawarma | 139.4 | 12.30 | 19.31 | 92.00, then a cut corner to 86.87 | `139.4 / 19.65 = 7.09 m`, and the outline gives 7.01 |
| 25 | Subway | 112.0 | 19.31 | 23.83 | 86.87 | `112.0 / 24.78 = 4.52 m` |
| 28 | LCBO | 929.1 | 23.83 | 45.60 | 86.87 | Party line from the fitted plan |
| 29 | Sobeys and its extra area | 4,704.3 | 45.60 | 128.23 | See below | The remaining outline |

The five wing units and the 13 row units make 18. The CIBC outline has about 68 m² more floor than its lease. Close that space as a service room.

LCBO needs a depth of `929.1 / 21.77 = 42.68 m`, so its back wall is at `u = 129.55`. Sobeys continues behind it.

Sobeys has three front parts, all from the outline:

- A brick recess at `u = 82.75` from `v = 54.82` to 61.98.
- The main entry block at `u = 77.97` from `v = 61.98` to 84.12. It is 22.14 m wide and stands 4.78 m forward.
- A covered walk under a white canopy from `v = 84.12` to 111.26. Its edge is at `u = 82.68` and its wall at 86.74, so it is 4.06 m deep.

The entry block is 10.20 m high. Grey stone rises to 4.20 m, a dark metal band to 5.00 m, and glass and field panels to 9.60 m under a sloping dark roof edge that projects 1.20 m. LCBO is 5.80 m high with a 7.20 m entry tower at its Sobeys end. The corner is 6.30 m high. All these heights are photo estimates, class E. The photograph shows the LCBO tower beside the Sobeys block, so correct the 45.60 line if a survey moves it.

Sobeys has two sliding pairs centred at `v = 70.98` and 75.02, chosen to suit the photograph. The game's `sensor` door is always 2.00 m clear and needs 1.02 m of frame on each side, so the two fill `2 × 4.04 = 8.08 m`. The hatched crossing meets it at `v = 75.04` and runs from `u = 68.60` to 76.74.

### TD

TD's outline is 19.74 m long from `u = −25.59` to −5.85, and runs from `v = −20.76` to 0.35. The front porch is 3.32 m deep. Without the porch and the covered lane, the outline leaves `416 − 65.5 − 26.0 = 324.5 m²`. The lease says 3,500 square feet, or 325.2 m², so place the front wall at `v = −2.97`.

The covered lane is 4.68 m wide and 5.56 m long, from `u = −29.44` to −24.76 and `v = −12.66` to −7.10. Cars enter from the rear road at (−31.1, −25.3) in the site frame, pass the machine at (−27.1, −9.9) and leave towards the lot at (−27.1, 10.6). The route is one way. Lane clearance is 3.00 m, chosen to take a van, with a hanging bar at the entry.

The eaves are 3.60 m high and the ridge 7.50 m, both photo estimates, class E. The roof has two hips, one front gable and two cupolas 1.20 m square.

### Petro-Canada

The canopy is 18.66 by 10.61 m, from `u = −41.77` to −23.11 and `v = 100.62` to 111.23. Its underside is 4.60 m high, chosen to pass a delivery truck, and its red edge is 0.90 m deep. Use four pumps on two islands, at `u = −37.10` and −27.80 on lines `v = 103.30` and 108.55. This gives eight filling places. The number and positions are chosen, because no source showed them.

The other building holds two things:

- **Wash bay.** From `u = −37.68` to −19.03 and `v = 75.13` to 82.23. Cars enter at `u = −19.03`, move towards Columbia Street and leave at `u = −37.68`. The bay is 18.65 m long. The map calls it Super Wash.
- **Store.** From `u = −37.29` to −19.54 and `v = 82.24` to 89.76, which is 133.5 m². The lease is 1,210 square feet, or 112.4 m². The other 21.1 m² is a washroom and closed plant room. The door is in the wall facing the pumps, at `u = −28.40`.

The queue lane is 72 m long on the map, and wraps the west side of the island. Allow ten queued cars at 7.0 m each, which uses 70 m. The spacing is chosen. When it is full, a driver goes elsewhere and does not block the plaza road.

Seven stalls lie beside the wash. Next to the store are two marked stalls, one of them accessible. Two more pairs stand at each end of the forecourt. The regional map also tags E85 fuel here. No station source supports it, so do not offer it.

### Lot, walks and edges

This item owns the walks against its buildings, the hatched crossing and its fallback. `surface-parking-lots` owns the stalls. Send it these surveyed lines in the site frame:

- Aisles run along `u` at `v = 29.4`, 47.4, 65.8, 83.9, 102.0 and 120.4.
- The main lane in front of the row runs at `v = 10.5` from `u = −36` to 71, then curves in front of the corner.
- Two driveways meet Columbia Street near (−60, 7) and (−65, 72). Two meet Fischer-Hallman Road near (−2, 148) and (80, 159).
- A rear road loops behind TD, the row and Sobeys, at least 6 m from the row's back wall. Another 29 stalls fit in a strip on its far side: `77.4 / 2.60 = 29.8`.
- Twenty-four mapped light poles stand in the lot. `parking-lot-lights` owns them.

Bike stands for four are at (77.2, 2.2), and wall loops for four at (81.6, 58.6). Yellow posts protect a rear Sobeys dock at (142.8, 115.1), (140.9, 105.7), (142.9, 105.0) and (145.9, 113.4). The dock itself is inferred from those posts.

The Fischer-Hallman pylon is near (70.7, 134.4) and the Columbia one near (−46, 22). Both come from the plan and are within 5 m. Bus stop 1115, for route 13, is at (−2040.75, 159.40), and stop 1100, for route 31, is at (−2126.11, 328.46). Their route owners decide which buses call.

The place meets the university's Northwest Campus across Fischer-Hallman Road. The covered walk, crossing and signals must join into one walking route from there to the shops. The lots, roads and fields across the street belong to other items.

### Interiors

There is no interior evidence, so every room layout is class E and marked inferred. For a landmark without a source, `landmark-interior-standard` builds only the vestibule and what glass shows. These are ordinary shops, so this item follows the Bridgeport spec instead: `shop-layout-generator` plans the public rooms from the real shell, door and trade, and the standard supplies only evidence classes, load distances and budgets. A door to a room nobody can see stays locked. The 19 public premises are the 17 occupied units of the main building, TD and the Petro-Canada store. Canada Post is a counter inside Sobeys, not a separate room.

| Premises | Public part to build |
|---|---|
| Sobeys | Produce first, then bakery, deli, meat, dairy, frozen and shelves. Six staffed tills and six self-checkouts |
| Canada Post | A 3.60 m counter at the mapped point (−2105.64, 124.92), which is well inside the store and not on its back wall, with scales, forms, parcel hatch and envelopes. A red letter box stands at the outer doors |
| LCBO | Wall shelves, coolers, a wine area and four tills |
| CIBC and TD | Machine vestibule, teller line of three, two glass offices |
| Domino's | Order counter, warming rack, two waiting chairs and a view of the ovens |
| Baskin-Robbins | One long freezer with flavours, a cake freezer, a till and three small tables |
| 4 Seasons, Subway and Wok Wagon | Counter with menu above, and up to six tables |
| Petro-Canada store | Till, coolers, snacks, coffee and a washroom key |
| Newtex, Razor King, Pop On Nails, dentistry | Counter or reception, with working rooms closed unless seen through glass |
| Orangetheory and Code Ninjas | Reception, and the training room seen through inner glass |
| Kitchen Food Fair, Value Buds, Global Pet Foods | Counter and shelves for that trade |

The numbers of tills, tellers and tables are chosen to suit the areas. If the layout reports that they do not fit, use its lower number and record it. Main routes are 1.20 m wide and doors have a clear 1.50 m square inside. Value Buds has covered windows and checks age at the counter, as `alcohol-cannabis-and-age-rules` directs.

A grocery trip and a post trip both start at the Sobeys doors. Canada Post can be closed while Sobeys is open. Then its hatch is down and its light is off, but the aisle stays usable.

### Services

- **Food.** Five counters sell food: Domino's, Wok Wagon, Baskin-Robbins, 4 Seasons and Subway. Stand within 1.60 m, choose, pay and wait. `food-service-orders` owns the order when it is installed. Until then an order takes 45 seconds, chosen to match the Bridgeport spec, and ice cream takes 20. `food-and-drink-items` has no whole pizza, so sell what it has: a pizza `slice`, an ice cream `cone`, shawarma `roll-1`, a `wedge` or `pressed` sandwich, and a `takeout` box or `bowl`. It holds one bought food at a time, so a second order is refused with `full`.
- **Prices and payment.** No price exists for any shop here. Register rows with `economy.registerPrices`: whole cents, tax kind, source link and date seen. Open each merchant's till account first, as actor `world`. Take payment with `quote` and then `settle`, and hand goods over only when the result is `committed`. Any other status moves no money. Opening prices are chosen and marked so.
- **Counters without staff.** No staff body or shift system exists. Counters serve without a person until `business-hours-and-staffing` supplies one. The player can talk only to residents in `crowd.selected`, so a figure this item draws at a counter could not be spoken to.
- **Post.** The counter takes a parcel or letter from the player's inventory, charges the price in `mail-and-parcel-delivery`, and gives a receipt. That item has no code, and the inventory has no letter, parcel, stamp or grocery item. Until it exists, Milestone 7 registers its own letter, stamp and grocery definitions with chosen prices. The counter sells stamps, accepts stamped letters into a saved tray, and refuses parcels with the reason `no-carrier`.
- **Banking.** `banking-and-cards` will own cash withdrawal and has no code. Until then TD's two machines and CIBC's machine show the balance from `economy`, all day and night, and give no cash. The teller lines follow branch hours.
- **Fuel and wash.** `fuel-and-refuelling`, `gas-stations` and `car-washes` own prices, filling and cleaning. Until they exist, pumps show "see cashier" and sell nothing. The wash stays an open bay that a car can drive through at up to 5 km/h without cleaning.

Never take money for something that cannot be delivered.

### Hours

The register owns hours. Its rows have no hours field: it reads the map's `opening_hours` text, or a rule for the kind of place. Milestone 1 supplies the following through its import tool. Monday is written first here, but the register's week starts on Sunday, day 0.

| Place | Hours | Status |
|---|---|---|
| Sobeys | Daily 7:00–22:00 | Map |
| Canada Post | Mon–Fri 9:00–21:00, Sat 10:00–18:00, Sun 12:00–16:00 | Map |
| LCBO | Mon–Sat 10:00–21:00, Sun 11:00–18:00 | Map |
| Domino's | Sun–Wed 10:00–1:00, Thu 10:00–2:00, Fri–Sat 10:00–3:00 | Map |
| TD branch | Mon–Fri 9:00–18:00, Sat 9:00–16:00 | Conflict |
| CIBC branch | Mon–Wed 9:30–17:00, Thu–Fri 9:30–18:00, Sat 9:30–16:00 | Map |
| Subway | Sat–Wed 9:00–23:00, Thu–Fri 9:00–24:00 | Map |
| 4 Seasons | Mon–Sat 11:00–22:00, Sun 11:00–20:00 | Map |
| Wok Wagon | Mon, Wed, Thu 11:00–21:00, Fri–Sat 11:00–21:30, Sun 12:00–20:30, closed Tuesday | Map |
| Newtex | Mon–Fri 8:00–18:00, Sat 9:00–14:00 | Map |
| Dentistry | Mon–Wed 8:30–20:00, Thu 9:00–17:00, Fri 8:30–13:00, Sat 9:00–13:00 | Map |
| Global Pet Foods | Mon–Fri 9:30–20:00, Sat 10:00–18:00, Sun 11:00–17:00 | Map |
| Pop On Nails | Mon–Fri 9:30–20:00, Sat 9:30–18:00, Sun 10:30–16:00 | Map |
| Baskin-Robbins | Sun–Thu 11:00–22:00, Fri–Sat 11:00–22:30 | Directory |
| Petro-Canada pumps and store | All day, every day | Map |
| Car wash | Daily 7:00–22:00 | Chosen, to avoid night noise |
| Orangetheory | Mon–Fri 6:00–21:00, Sat–Sun 8:00–14:00 | Chosen |
| Kitchen Food Fair | Daily 8:00–22:00 | Chosen |
| Value Buds | Daily 10:00–22:00 | Chosen |
| Razor King | Mon–Sat 10:00–19:00, Sun 11:00–16:00 | Chosen |
| Code Ninjas | Mon–Fri 15:00–19:00, Sat 10:00–14:00 | Chosen, after school |

Replace the chosen hours when a dated source is found. Holiday closing belongs to the register and `business-hours-and-staffing`.

### Weather, season and night

- **Rain.** The walk is dry behind the canopy edge and wet in front of it. `surface-weather-layer` knows only open, covered, inside and unknown ground, so it cannot draw a band of spray. Mark the walk `covered`. The layer reads `ground-surfaces`, so the inspection page must supply those surfaces for the plaza. The lot darkens and holds shallow water along the lane at `v = 10.5`.
- **Winter.** Walks are cleared, and salt marks the bottom 0.30 m of the stone. `parking-lot-snow-piles` places the heaps. Give it the lot corners away from doors, pumps and the TD lane.
- **Seasonal goods.** Racks beside the Sobeys doors hold evergreens and wreaths from 15 November to 24 December, bedding plants from 1 May to 30 June, and pumpkins from 20 September to 31 October. They are otherwise empty. The photograph shows the evergreens. The dates are chosen.
- **Night.** Canopy lights run from dusk to dawn. Sales lights go out 10 minutes after closing. One small light stays on inside each shop. Sobeys' letters go out at 23:00, chosen for the houses behind. The fuel canopy, TD lane and both bank vestibules stay lit all night. Register lamps with `night-light-rendering`. Their strength is in candela, and `gate` must be set to `automatic` for dusk to dawn, because the default is `owner`.

### Damage

Panes, doors, piers, beams, canopy bays, signs, racks, posts and pumps are separate parts of `damage-model`. Use only its listed profiles, such as `masonry`, `tempered`, `wood` and `steel`, because an unknown one only warns and becomes masonry. One hit counts for at most 200 and takes at most 50 of a masonry part's 100 health, so a pier needs at least two hits. Use the strength and collapse rules in `strip-plaza-buildings`. Losing a pier drops only the canopy bays it alone carries. The pumps are behind steel posts. A hard hit on one closes that pump and sends a `pumpDamaged` event. Fire and spills belong to `gas-stations`.

## States and edge cases

- **Opening and closing.** Each unit is `closed`, `open`, `clearing`, `vacant` or `retired`. `clearing` lasts 10 minutes after closing. The state is worked out again from the clock after a reload or time skip.
- **Past midnight.** At 0:30 on Thursday, Domino's still serves Wednesday's hours. Read the register's ranges past 1,440 minutes and never cut them at midnight.
- **Player inside at closing.** The way out keeps working. After 10 minutes a notice at the counter asks the player to leave. When a staffing owner exists, a worker may say it. The player is never moved.
- **Post counter closes first.** On Wednesday the post hatch closes at 21:00 and Sobeys at 22:00. A parcel already handed over is completed. A new one is refused with `closed`.
- **Failed or cancelled purchase.** Too little money, a full inventory or a closing counter returns a reason, and no money moves. If the player walks away after paying, the food waits 10 minutes and is then thrown away without a refund.
- **Vacant unit.** Unit 8 is empty, with brown paper on the glass and a lease sign. It has no owner, staff or customers. `vacant-units-and-turnover` may fill it, and it then becomes an ordinary unit without moving any wall.
- **Tenant leaves.** Its record becomes `retired`, its sign comes off and its identifier stays valid in old saves.
- **Two people at a door.** The person leaving goes first. Another walker waits 1.20 m back. A door with a body or cart in its path stays open. Carts do not exist yet, so a test box stands in for one.
- **Car at the TD lane.** If the machine is broken or the lane is blocked, the next driver waits 60 seconds, then backs out if the way behind is clear. The time is chosen. A walker may use the lane, and cars must stop for them.
- **Tall vehicle.** A vehicle over 3.00 m strikes the hanging bar at TD before it reaches the roof. The bar swings and the roof is safe at up to 10 km/h.
- **Car wash.** If the car stops, reverses or loses its driver, the bay stops and both ends stay open. The player can leave the car and walk out.
- **Vehicle in a shop.** Piers and posts stop cars. A car can break glass and enter only through a gap wide enough for its collision shape.
- **Power cut.** Signs, tills, pumps and sliding doors stop. Sliding doors can be pushed from inside. The machines say they are out of service.
- **Late or failed interior.** The outer shell always stays. The door is locked with a frosted view, and loading is tried again after 5 and 30 seconds. If the player has left, a late result is released and nothing appears.
- **Failed exterior.** Show a plain shell with the right outline, height and collision. Leave no hole or floating sign. This works only if the item catches its own errors: a setup that rejects, or a missing name in `requires`, stops every feature and the map, and an update that throws removes this feature and those that depend on it. So setup registers its records, starts loads without waiting, and turns each failed load into this shell.
- **Rooms not built yet.** Shop doors stay locked behind frosted glass until Milestone 6 opens them. The Sobeys doors open into a closed lobby until Milestone 7.
- **Unknown names.** A call with an unknown unit, event or state throws an error that contains the name.

Save paid food orders, letters in the fallback tray and parcels accepted but not passed on. The feature needs `version`, `accepts` and `save` for this. `damage-model` already saves broken parts, so do not save them again: register the same part names at every start, and its record applies to them. Do not save hours, lights or attendance. Drop a saved order for a counter that no longer exists, and log it once.

## Interfaces

Runtime code goes in `src/things/laurelwood-shopping-centre/`, tools and Blender sources in `tools/things/laurelwood-shopping-centre/`, and exports in `public/assets/things/laurelwood-shopping-centre/`.

### What this item provides

The service is `laurelwoodCentre`:

- `units()` returns all 18 units, TD, the store and the wash, with register identifier, wall, width, evidence class and state.
- `get(unit)` returns one unit with its door, hours status and interior state: `shell`, `loading`, `ready` or `failed`.
- `open(unit, time)` returns whether it is open and its next change.
- `station(unit, role)` returns staff and customer positions.
- `order(counter, food, person)` returns an order number or one reason: `closed`, `unknown-food`, `funds`, `busy`, `full` or `too-far`.
- `post(item, person)` returns a receipt number or a reason from the same list, or `no-carrier`.
- `route(from, to)` returns a walking route at least 1.20 m wide.
- `lanes()` returns the TD lane, the wash lane and the pump places, each with entry, stop, exit and height limit.
- `subscribe(listener)` reports `opened`, `closing`, `closed`, `orderPaid`, `orderReady`, `posted`, `broken`, `repaired` and `pumpDamaged`. Events are delivered on the next update. One listener's error does not stop the others.

### What it uses

`requires` may list only features with code, because a missing name stops the whole game. In the snapshot I read, code exists for `landmark-register`, `placement-data`, `asset-pipeline`, `material-library`, `level-of-detail`, `sign-face-generator`, `game-clock`, `door-handling`, `interaction-arbitration`, `navigation`, `economy`, `inventory-and-ownership`, `food-and-drink-items`, `resident-model`, `damage-model`, `night-light-rendering`, `surface-weather-layer`, `save-state`, `world-streaming`, `capture-harness`, `exterior-door-family`, `ground-surfaces` and `performance-budget`. List only those that the milestone uses.

`strip-plaza-buildings`, `shop-layout-generator` and `landmark-interior-standard` have specs and no code. Milestones 6 and 7 cannot begin before the last two exist, nor before `interior-layout-generator` and `commercial-unit-tenancy`, which the shop generator needs and which also have no code. The exterior milestones do not need to wait.

- **`strip-plaza-buildings`.** The plaza ID is `plaza:87321268`. Use its family D as the base, then send this item's walls, piers, heights and unit lines with `override`, naming this item as owner. Pass the revision returned by each call to the next. The generator refuses bends over 45° and heights over 7.5 m. This building turns 90° at CIBC and Sobeys is 10.20 m high, so the wing always uses this item's own recipe. If the row gets no plan either, use the recipe there too. Publish the same `services`, `lane`, `refuse`, `fire`, `loiter`, `perch` and `ramp` zones. The refuse zone holds `ceil(18 / 3) = 6` pads behind the row. TD and the fuel buildings are never part of that plaza record.
- **`shop-layout-generator`.** Send the shell, door and trade to `prepare`, then `publish`. Use `station` for tills, and `release` when the player leaves.
- **`landmark-interior-standard`.** The plan is `tools/things/laurelwood-shopping-centre/interior/plan.json`. Interiors are requested by 74 m and ready by 60 m.
- **`landmark-register`.** `attach` adds services, routes, service hours and staff positions, but only at doors, roles and zones already in the record. A bad link throws. New doors, zones and site hours go through the register's build.
- **`exterior-door-family`.** `bind(owner, revision, cuts)` supplies working doors, with a higher revision each time. Shop doors are `shop`, 0.80 to 1.50 m wide, rear doors are `service`, and Sobeys uses `sensor`. It saves its own doors.
- **`navigation`.** Its planner needs loaded map pages, which the plaza lacks, so `route` searches this item's own graph until the map cell exists.
- **`material-library`.** Use `bind` with its ten families. Tinted concrete makes stucco, and tinted asphalt makes TD's shingles.
- **`level-of-detail`.** Use `registerPart` for every exterior group and `registerOpening` for shop glass. Only the current court and street code asks it which level to draw, so this item must call `prepareViews` and `select` for its own parts.

The following have no code. Each has a fallback, and this item removes its own version when the owner is installed, so nothing is drawn twice.

| Feature | It will own | Until then |
|---|---|---|
| `storefront-kit`, `business-signage-family` | Shop glass, frames and signs | Plain frames and separate letters from this item's recipe |
| `supermarket-and-grocer-interiors`, `liquor-beer-and-cannabis-stores`, `bank-branch-interiors`, `pharmacy-interiors` | Fittings and programmes. No pharmacy is proven here, so request none | Generator shelves, counters and tills |
| `convenience-store-interiors`, `fitness-centre-interiors`, `clinic-and-dental-office-interiors`, `hair-salon-and-barber-interiors` | Those rooms | Generator reception or counter |
| `gas-stations`, `fuel-and-refuelling`, `car-washes` | Pumps, filling and cleaning | The simple behaviour under Services. Copy the red canopy proportions from `src/city-fuel.ts` without moving or editing it |
| `mail-and-parcel-delivery`, `mailboxes-and-parcel-lockers` | Parcels and the letter box | The post fallback above |
| `drive-through-lanes`, `in-world-atm-and-bank-screens` | Lane marks and machine screens | An arrow, one stop line and a plain balance screen |
| `surface-parking-lots`, `parking-lot-fixtures`, `parking-lot-lights` | Stalls, cart shelters and poles | Asphalt, curbs, islands and the mapped poles, with no painted stalls |
| `pylon-and-monument-signs` | Both pylons and the fuel price sign | A plain pylon with tenant names, and no prices |
| `commercial-building-services` | Roof units, meters and dock equipment | Twelve simple roof units |
| `commercial-unit-tenancy` | Who rents each unit | The tables in this spec |

### Register corrections

The register already has the plaza and 20 child records. Milestone 1 makes these changes in `tools/things/landmark-register/city.json` through its import tool. No identifier changes.

- **Add one:** Value Buds, unit 6, with the owner's tenant list as evidence. Its ID also goes in the plaza's `crosswalk` list, with host `way/87321268`. This makes 21 children, and total rows rise from 2,185 to 2,186.
- **Correct hours:** Domino's falls back to 11:30–22:00 because the parser cannot read its text. Store `Su-We 10:00-01:00; Th 10:00-02:00; Fr-Sa 10:00-03:00`. Add the other values from the table.
- **Correct rules:** `policy()` treats Orangetheory as grounds, open all day. It treats the wash, station, Code Ninjas, Canada Post and both banks as offices. Give each its real trade.
- **Correct zones:** the 17 tenants recorded in the main building get equal strips of it in ID order, split 80 to 20 between public and staff. Replace each with a polygon of its own unit. The dentistry has no `public` zone, so it can never read as open. Give it a public reception.
- **Correct doors:** those 17 share one guessed entrance at (−2181.21, 155.83). TD, the wash and the station use an outline corner. Supply the doors in this spec.

The import tool also needs an evidence link for rows that have no map object, and an optional status for hours. If another landmark has already added these, use that version. Run `import.mjs` to rebuild the catalogue, because the register's tests compare it byte for byte. If `city.json` has changed by then, add one to its current row count.

### Items that read this one

No wishlist item depends on this one. `supermarket-and-grocer-interiors`, `liquor-beer-and-cannabis-stores` and `bank-branch-interiors` count these premises in their coverage. They get walls, doors and stations from `get` and `station`. `job-catalogue` can use the same staff positions. `laurelwood-commons` at 600 Laurelwood Drive is a different plaza and shares nothing here.

## Coverage

| Wishlist words | Where covered |
|---|---|
| "The plaza at 450 Columbia Street West" | The 18-unit main building, 8,619 m², and TD |
| "with TD" | Its own building, covered lane, branch and two machines |
| "Canada Post" | The counter inside Sobeys and its own hours |
| "Domino's and Baskin-Robbins" | Units 2 and 15, with front, room and orders |
| "the Petro-Canada at 440" | Canopy, pumps, store and wash |
| "at the edge of UW's north campus and the Columbia Lake neighbourhood" | The walking route from Fischer-Hallman Road, both bus stops and the driveways |

The plaza is outside the current map. The world radius is 1,300 m, and the nearest point of the plaza area is about 1,978 m from the centre. Its status is `waiting-for-map` until `world-streaming` has its cell and `city-terrain-elevation` has its ground.

Until then, use the inspection page, `tools/things/laurelwood-shopping-centre/inspect.mjs`. No landmark has such a page today, and the current tools cannot reach the plaza: the harness schema rejects a camera outside `insideWorld`, and `world-streaming` and `placement-data` refuse places there. So the page brings its own runner, bounds, ground and ground surfaces. It starts the game's own renderer, features, clock, doors, interaction and walker, and loads the production records at their real positions. It uses surveyed ground where that exists and a flat plane at height 0 where it does not. The player's limit becomes a circle of 200 m around (−2113.01, 215.79). The farthest corner of the plaza area is 167.1 m from that point. If another landmark has already delivered such a page, extend that one.

The build report must list what is still missing: every interior, all measured heights, ground levels, the pump count, the age of the photographs, TD's true hours and six sets of chosen hours.

## Art direction

The plaza was renewed in parts. Keep the difference between its new stone row, its dark grocery box, the tan LCBO and the older bank.

- **Row.** Rough grey stone in uneven courses with deep joints, honey-brown beams, charcoal walls and a dark metal roof edge. Raised peaks look like open timber trellis. Signs sit under the canopy as separate panels, with one small wall lamp at each unit line.
- **CIBC corner.** Red panels, white frame and tall glass, one step higher than its neighbours.
- **LCBO.** Tan stucco, a cornice on the entry tower, small-paned windows, sloped dark awnings and a line of black posts.
- **Sobeys.** A charcoal frame, high dark glass with large green letters, green field panels on both sides and grey stone below. Red-brown brick and white steel mark the recesses on each side.
- **TD.** Red-buff brick, brown shingles, white trim, cupolas and green sign bands. It should look about 15 years older than the row.
- **Petro-Canada.** A red canopy with a white soffit, a pale store and a plain wash bay with daylight at both ends.
- **Ground.** Brown-grey patched asphalt, worn yellow lines, pale concrete walks and dark oil marks in the most used stalls.

Use real business names in this project's own letter shapes, made by `sign-face-generator`. Do not trace logos. Paint new field panels. Do not copy the photographs.

Compare the model with the First Capital photographs. The approved comparison object should come from `art-reference-set`. It has no code, so use `public/assets/campus-bench.glb` for scale and mark the review as awaiting approval.

Exterior budgets are chosen to fit beside a street. The largest visible count of each part is one plaza.

| Part, at full detail | Triangles | Draws |
|---|---:|---:|
| Sobeys front, sides and rear | 30,000 | 14 |
| LCBO | 14,000 | 8 |
| CIBC, 4 Seasons and Subway | 18,000 | 12 |
| 16 row bays at 2,250 | 36,000 | 30 |
| TD and its lane | 16,000 | 10 |
| Store and wash | 16,000 | 10 |
| Canopy at 6,000 and four pumps at 2,500 | 16,000 | 8 |
| Two pylons at 2,000 | 4,000 | 4 |
| Racks, posts and plants | 10,000 | 6 |
| 12 roof units at 800 | 9,600 | 2 |
| Night glass | 0 extra | 6 |
| Total | 169,600 | 110 |

The limit is 170,000 triangles and 110 draws. From far away the whole plaza uses at most 6,000 triangles and 12 draws.

Inside, Sobeys may use 300,000 triangles and 180 draws. The nearest five small premises use 14,000 and 18 each. The other 13 premises and the vacant unit are seen through glass at 1,350 each in 28 shared draws. That is `300,000 + 70,000 + 18,900 = 388,900` triangles and `180 + 90 + 28 = 298` draws. The interior standard allows 448,000 and 384.

Textures use KTX2, as BC7 or ASTC 4×4, at one byte per pixel with smaller copies included.

| Texture | Size |
|---|---:|
| Stone: colour, normal and roughness at 1,024 | 4.194 MB |
| Two field panels at 1,024 | 2.796 MB |
| Sign sheet at 2,048 | 5.592 MB |
| Far view sheet at 2,048 | 5.592 MB |
| Goods: colour, normal and roughness at 2,048, only while an interior is loaded | 16.777 MB |
| Total | 34.951 MB |

The limit is 36 MB beyond the shared material maps. If the Bridgeport stone texture exists, share it and do not load a second one.

A lower detail level must look the same as full detail. No colour channel of any pixel may differ by more than 2 of 255, and no outline may change. If a pair fails, move the change farther away.

## Milestones

```json
[
  {
    "title": "Fix the records and open the inspection page",
    "goal": "Import the four surveyed outlines, correct the register's hours, zones and missing tenant, and deliver an inspection page and probe where the player can walk among plain shells at their real positions."
  },
  {
    "title": "Build the stone and timber row",
    "goal": "Deliver the 13 row units with piers, beams, two canopy runs, shop fronts, doors, signs, collision and detail levels, including the empty unit and the step in the wall."
  },
  {
    "title": "Build the CIBC corner, LCBO and Sobeys",
    "goal": "Deliver the five wing fronts, the Sobeys entry block and covered walk, the hatched crossing, seasonal racks, roofs, rear walls and dock."
  },
  {
    "title": "Build TD and its drive-up lane",
    "goal": "Deliver the older brick bank with its shingle roof, cupolas, porch and covered one-way machine lane, plus the plaza's pylons, bike stands and walking links."
  },
  {
    "title": "Build the Petro-Canada, store shell and car wash",
    "goal": "Deliver the canopy, pump islands, store shell and drive-through wash bay with safe vehicle routes, and simple behaviour until the fuel and wash owners exist."
  },
  {
    "title": "Open the small shops, banks and gas station store",
    "goal": "Lay out the 18 smaller public premises with visible rooms, reachable counters, working food orders and bank machines, and safe late, cancelled and failed loading."
  },
  {
    "title": "Open Sobeys and the Canada Post counter",
    "goal": "Lay out the grocery and the post counter inside it, with purchases, posting, separate closing times and closed staff rooms."
  },
  {
    "title": "Finish hours, night, weather and damage, and verify every premises",
    "goal": "Run the whole plaza through opening hours, night light, rain, damage and saving, then prove detail levels, budgets and every clause of the wishlist entry."
  }
]
```

## Acceptance checks

**What exists now.** None of these checks has been run. The register, clock and game systems exist. The plaza, inspection page, probe, corrected records, residents, staff and carts there do not.

**Shared setup.** Run all checks on the inspection page, on Ralph in Chrome, at 1,280 by 720 with a 56° vertical field of view. Unless a check says otherwise, the case has `when` `2027-01-13T12:15:00-05:00`, a Wednesday, `seed` 12345, sky `Clear` and an empty save. Its `fixtures` supply money, goods, test cars and test boxes. Each milestone registers its captures with `registerCapture`, whose `ready` waits for this item's own `plaza-ready` or `interior-ready` signal. Harness time is simulated and a case cannot reload, so the reload in check 25 and the timing in check 27 run on the page outside a case.

Player cameras stand 1.66 m above the ground at their position. Wide cameras give their height above the plane or, once there is ground, above the ground at the main row's first corner. Positions come from the outlines and have not been seen in the game. If a car, tree or slope blocks a view, move along the same line of sight and record the new position.

| View | East, south | Height | Yaw | Pitch | Aimed at |
|---|---|---:|---:|---:|---|
| ROW | −2134.57, 253.44 | 1.66 | 2.1424 | −0.0503 | Value Buds, 14.7 m |
| ICE | −2157.78, 213.67 | 1.66 | 2.2153 | −0.0495 | Baskin-Robbins, 10.9 m |
| FRONT | −2116.13, 220.17 | 1.66 | 2.1424 | −0.0153 | Whole row, 48.2 m |
| CORNER | −2161.69, 206.67 | 1.66 | 1.1599 | −0.0619 | CIBC, 21.6 m |
| LCBO | −2143.20, 197.15 | 1.66 | 0.5716 | −0.1231 | LCBO, 14.9 m |
| SOBEYS | −2102.43, 203.03 | 1.66 | 0.3569 | −0.0986 | Entry block, 33.8 m |
| BANK | −2120.56, 270.59 | 1.66 | 2.8249 | −0.0384 | TD, 21.9 m |
| LANE | −2139.35, 317.16 | 1.66 | −0.7749 | −0.0479 | TD machine lane, 17.5 m |
| FUEL | −2026.85, 222.18 | 1.66 | −3.1408 | −0.0757 | Canopy, 24.3 m |
| WASH | −2061.82, 242.31 | 1.66 | −2.5693 | −0.0378 | Wash entry, 9.0 m |
| WIDE | −1974.80, 245.77 | 45 | 1.4048 | 0.2816 | Whole plaza, 148.7 m |
| SOUTH | −2086.84, 311.91 | 30 | 1.0205 | 0.4641 | Row and TD, 59.9 m |
| BACK | −2244.64, 122.10 | 40 | −1.9264 | 0.3544 | Rear and roofs, 100.0 m |

At its aim point WIDE covers `148.66 × 0.945 = 140.5 m` to each side, SOUTH covers 56.6 m, FRONT 45.6 m and BACK 94.5 m. From SOUTH the canopy hides the shop glass, so use FRONT for windows.

**The probe.** Milestone 1 adds `laurelwoodQA` with `inspect(unit)`, `move(object, path)`, `clock(time)`, `skip(time)`, `detail(level)`, `hit(part, points)`, `fail(kind)`, `delay(ms)`, `release()`, `installed(on)` and `counters()`. `fail` and `delay` act inside this item's loader. An unknown argument throws an error that names it.

1. **Milestone 1, records.** Run `node tools/things/laurelwood-shopping-centre/check.mjs records`. It reports 18 main units, 17 occupied and one vacant, and 21 register children. `city.json` has 2,186 rows, or one more than before. The row widths add up to 91.59 m within 0.02. The outline areas are 8,619, 416, 266 and 198 m², each within 1. Every tenant has its own door and zone, and the dentistry has a public zone. The register's own tests pass.
2. **Milestone 1, player view.** From SOBEYS, a plain wall stands across the view with its entry block forward. `inspect` places every outline corner within 0.02 m of `site.json`. Walk from the camera to the entry block and touch it. The wall stops the player within 0.05 m of its drawn face.
3. **Milestone 1, wide view.** From WIDE, the L-shaped building, TD, the wash and the canopy match the shape and order of the owner's plan. Columbia Street is on the left and the Sobeys block on the right.
4. **Milestone 1, edge cases.** On Wednesday 13 January, Canada Post is open at 20:59 and closed at 21:00, while Sobeys is open until 22:00. On Thursday 14 January, Domino's is open at 0:59 and closed at 1:00. Wok Wagon is closed at 12:15 on Tuesday 12 January and open on Wednesday. `inspect` accepts unit identifiers only, so `inspect("Starbucks")` throws an error that contains that name, although an old map record still holds it.
5. **Milestone 2, player view.** From ROW, five or more units of different width are visible behind stone piers. Then use ICE. Baskin-Robbins is 5.30 m wide, under a continuous canopy, with its own sign and frosted glass until Milestone 6. Piers have real corner depth and beams meet both wall and pier. Compare with the owner's photographs.
6. **Milestone 2, wide view.** From SOUTH, with sizes read by `inspect`, the canopy has eight bays of 5.645 m and five of 6.128 m, each within 0.01, and steps forward at `u = 45.19`. Raised peaks stand over every third bay. No sky shows through the step.
7. **Milestone 2, edge case at doors and in rain.** `inspect` reports the four moved doors at `u = 17.87`, 44.29, 50.42 and 58.35, each at least 0.90 m from a pier centre. Walk the covered way from (−2135.04, 276.49) to (−2170.73, 210.32), following its two turns. The route is `45.73 + 5.93 + 29.23 = 80.89 m`, so at 1.93 m/s it takes 41.9 seconds, plus up to 2.0 for the turns. The walk is at least 2.45 m wide with no contact. Set the sky to `Rain`. The ground is dry behind the canopy edge and wet in front of it. The empty unit's door stays locked.
8. **Milestone 3, player views.** From SOBEYS, the block shows its dark frame, green letters, two field panels, stone base, doors and empty winter racks. From LCBO, the tan wall, tower, awnings and black posts are visible. From CORNER, CIBC's red front joins the row and wing without a gap.
9. **Milestone 3, wide view.** From WIDE, then BACK, all five wing units read as one building with finished roofs and rear walls. The Sobeys block is 22.14 m wide and stands 4.78 m in front of the recess, each within 0.02. Yellow posts guard the dock.
10. **Milestone 3, edge cases at the doors and by season.** Walk the crossing from `u = 68.60` to 76.74 at `v = 75.04`. The 8.14 m take 4.2 seconds within 0.5. Leave a test box between one pair of sliding doors for 10 seconds, and they do not close on it. Capture SOBEYS at 12:15 on 14 and 15 November 2026. The racks are empty on the first day and full of evergreens on the second.
11. **Milestone 4, player views.** From BANK, TD shows brick, brown shingles, cupolas, porch and green sign band, and looks older than the row. From LANE, the covered lane, machine and hanging bar are clear.
12. **Milestone 4, wide view.** From SOUTH, TD stands apart from the row, with 5.88 m between the walls facing each other, within 0.05. Both hips and the gable close without a hole. From WIDE, both pylons are within 5 m of their listed points. A test owner for pylons makes this item's two pylons disappear.
13. **Milestone 4, edge cases in the lane.** Drive a sedan through from the rear road to the lot. It stops at the machine and touches nothing. Then drive a 3.20 m high test box at 10 km/h. It hits the hanging bar, and the roof loses no health. Block the exit for 60 seconds. The car behind backs out only when the way is clear.
14. **Milestone 5, player views.** From FUEL, the red canopy, white underside, four pumps and store are visible. From WASH, daylight shows through the 18.65 m bay. The pump number is recorded as chosen, not proven.
15. **Milestone 5, wide view.** From WIDE, the canopy, store and wash sit inside their planted island. The canopy is 18.66 by 10.61 m within 0.02, and the gap from store to canopy is `100.62 − 89.76 = 10.86 m`. Repeat at 23:15. The canopy is lit and the wash is dark.
16. **Milestone 5, edge cases with vehicles.** Drive through the wash at 5 km/h. It takes `18.65 / 1.389 = 13.4 seconds` for the front bumper to cross the bay, within 0.5, without wall contact. Stop halfway and leave the car. The player can walk out at either end. Queue ten cars. The eleventh goes elsewhere, and the plaza road stays open. With no fuel owner, a pump takes no money.
17. **Milestone 6, player views.** Wait for `interior-ready` at each door. Enter Domino's, Baskin-Robbins, Subway, LCBO, CIBC, TD, Global Pet Foods and the Petro-Canada store. Each shows its own trade and has a counter that can be reached on a route at least 1.20 m wide. Buy a cone at Baskin-Robbins. The balance falls once by its price, and the cone arrives after 20 seconds, within 0.5, unless `food-service-orders` owns the order.
18. **Milestone 6, wide view.** At 17:30 use FRONT for the row, then CORNER, LCBO and BANK. Every open unit shows a lit room behind its glass, and no two neighbours have the same layout. The empty unit is dark.
19. **Milestone 6, edge cases in loading.** Delay a room by 10 seconds, approach from 80 m and turn back before it arrives. It is released and nothing appears. Texture memory returns to its earlier value. Then make it fail. The door stays locked, and new attempts begin 5 and 30 seconds after each failure, within 0.1. Try to order at 1.70 m from the counter, with no money, and after closing. The reasons are `too-far`, `funds` and `closed`, and no money moves.
20. **Milestone 7, player view.** Enter Sobeys from the crossing. Produce is the first department. Walk to the post counter at (−2105.64, 124.92), and stop within 1.60 m of it. The hatch, scales and forms are visible. Buy a stamp and post the letter supplied by the fixture. The receipt number is returned once, and the letter leaves the inventory. Buy one grocery item. Money and ownership change once.
21. **Milestone 7, wide view.** Repeat SOBEYS at 17:30, then stand just inside the doors. The sales floor is visible through the glass, with no empty shell behind it. `inspect` reports six staffed tills and six self-checkouts, or the lower number that the layout recorded.
22. **Milestone 7, edge case at closing.** On Wednesday, stand at the post counter at 20:59 and begin to post a letter, then pass 21:00. That letter is accepted, the next is refused with `closed`, and the hatch comes down. Sobeys still sells until 22:00. At 22:15 the player can still leave, and nobody can enter. All staff doors stay locked.
23. **Milestone 8, hours.** On Wednesday 13 January at 12:15, 18 of the 19 public premises are open. Code Ninjas is the one that is closed. Canada Post makes 19 services. At 22:30 three premises are open: Domino's, Subway and the Petro-Canada store. At 23:15 two are open, Domino's and the store. All three bank machines still show the balance.
24. **Milestone 8, player view at night and in rain.** Repeat FRONT, ROW, FUEL and SOBEYS at 23:15 with sky `Rain`. The canopy lights are on and Domino's is bright. Closed shops show only one small light. The Sobeys letters are off. The lot shines and the covered walk stays dry.
25. **Milestone 8, edge cases for damage and saving.** Break one pane at Subway. Its neighbours stay whole. Break the pier at `u = 22.61` with full hits. One is not enough. Only the two canopy bays it supports are released, and one `broken` event is sent for the pier. Pay for a pizza slice, save after 20 seconds and reload at the same instant. The pane, pier and bays are still broken, restored by `damage-model`. The slice arrives once and is not charged again.
26. **Milestone 8, detail in the wide views.** At ROW, SOBEYS, WIDE and BACK, at 12:15 and 23:15, compare automatic detail with full detail at the same instant and seed. No channel of any pixel differs by more than 2 of 255, and no outline changes. WIDE must use fewer triangles than full detail. Add an error of 3 to one image and expect the comparison to fail.
27. **Milestone 8, performance.** The page has no residents unless the fixture adds them, so record how many were present. After a 10 second warm-up, walk from TD along the row to Sobeys and stay inside for 60 seconds, three times. The whole game stays within 20 ms at the 95th percentile and 50 ms for any frame. This item stays within 170,000 triangles and 110 draws outside, 388,900 and 298 inside, and 36 MB of its own textures. Find its share with `installed(false)` and `installed(true)` from the same view. All these limits are chosen, and none has been measured. Record the page's own cost first, in Milestone 1.
28. **Milestone 8, whole coverage.** Run `check.mjs coverage`. It lists 19 public premises, one vacant unit, one post counter, one wash and three bank machines, each with a position, front and hours. Every inferred height, room, pump and chosen time is listed as a gap. Nothing is missing or drawn twice. If the map cell is absent, the status is `waiting-for-map`, and that is not a failure. When it is present, load the normal game, repeat SOBEYS and WIDE, and walk from Fischer-Hallman Road to the doors with no step over 0.18 m.

## Out of scope

- Columbia Street, Fischer-Hallman Road, their signals, sidewalks, bus stops and buses belong to the street and transit items.
- Painted stalls, parked cars, cart shelters, light poles and snow piles belong to the parking items.
- Fuel, spills, wash machinery, robbery, bank accounts, parcel delivery, age checks, stock and staff shifts belong to their own systems.
- Staff rooms, vaults, treatment rooms, kitchens beyond the counter view and the dock interior stay closed, because nothing shows them.
- Past tenants, such as Starbucks, are not built.
- The houses, apartment tower, transmission line, pond and campus fields belong to other items.
- Map cells and city ground belong to `world-streaming` and `city-terrain-elevation`.
