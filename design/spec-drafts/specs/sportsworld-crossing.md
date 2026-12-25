# Sportsworld Crossing power centre

## Summary

Sportsworld Crossing is the shopping area at King Street East and Highway 401, at the south edge of the map. This item builds twelve real buildings at their city outlines: the long two-storey main building at 50 Sportsworld Crossing Road, Costco, the twin-pad arena, the curved King Street row, La-Z-Boy, Nike, Moose Winooski's, McDonald's, Ye's Sushi, Value Village and two small buildings at 45 Sportsworld Drive. It also builds the central green and gives every tenant a name, a door, opening hours and a room where a room is open to the public.

The site is about 13.7 kilometres from the game's origin. The player is held within about 1.3 kilometres of the campus today, so the area cannot be reached in the normal game yet. Milestone 1 therefore delivers an inspection page where the buildings stand at their real positions.

The evidence is uneven. Outlines, addresses, permits, tenants and the main opening hours come from dated records. Heights, wall materials, unit widths, bridge positions and rink positions do not have a measured source. This spec gives a chosen value for each and marks it, so that a photograph or survey can replace a number without changing the design.

## References

All web pages were opened on 24 December 2026 unless a line says otherwise.

**City records**

- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer), queried 24 December 2026. It gives the twelve outlines, storeys, uses and some build years.
- [Kitchener Building Permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Permits/FeatureServer), queried the same day. It gives dated construction, tenant and demolition permits.
- [Kitchener Addresses](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Addresses/FeatureServer) and [Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer), same day. They give unit numbers, private roads, lanes and speed limits. The Traffic_Lights, Storm_Catchbasins, Tree_Inventory and Benchmarks layers of the same service were read as well.
- [Committee of Adjustment, 16 September 2025](https://www.kitchener.ca/news/posts/committee-of-adjustment-meeting-tuesday-september-16-2025/). Costco asked for a maximum of 735 parking spaces instead of 457. This is a request. The decision was not found.
- [King Street and Sportsworld Drive reconstruction](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-construction/construction-projects/king-street-sportsworld-drive-reconstruction/). Work ran from June to December 2026, resumes in spring 2027 and should end about November 2027.
- [Kitchener community arenas](https://www.kitchener.ca/recreation-and-sports/arenas/community-arenas/). The arena has a Spectator pad and a Practice pad, each 85 by 200 feet.

**The buildings and their design**

- [Petroff, the architect](https://www.petroff.com/portfolio-1/sportsworld-crossing-open). It gives completion in 2011, 500,500 square feet, a 25 foot grade change, two-storey shops on one side with a single-storey office face on the other, active upper windows, earth tones, a small-town main street character, and a central green with ponds. Only the text was read. Its photographs were not seen.
- [Green Building Audio Tours](https://greenbuildingaudiotours.com/buildings/sportsworld_crossing). It gives 12,542 m² on two storeys and a LEED registration of 7 August 2008.
- [Sportsworld Crossing in OpenStreetMap](https://www.openstreetmap.org/way/824686369), version 5, 9 May 2025, and the [Costco pharmacy point](https://www.openstreetmap.org/node/12718396665). Both were read from the copy already stored in the project's landmark register.

**Tenants and hours**

- [Tenant directory](https://sportsworldcrossing.com/tenantdirectory), undated. It names 28 tenants and gives no units or hours.
- [Costco Kitchener](https://www.costco.ca/w/-/on/kitchener/512). It gives the opening date of 11 September 1991, hours, holiday hours and services.
- The websites of Moose Winooski's, Pro Hockey Life, Dollar Tree and Victus Academy, for their hours and rooms.

**Project specs used:** `landmark-register`, `asset-pipeline`, `material-library`, `level-of-detail`, `landmark-interior-standard`, `big-box-stores`, `shop-layout-generator` and `bridgeport-plaza-and-walmart`. `surface-parking-lots` has no spec, so its wishlist entry was used.

## Player experience

The player arrives from King Street or from Sportsworld Station. A long, low, earth-coloured building bends around a green. Its shops have two storeys of windows facing the parking. Costco stands beyond it, plain and very large.

- **Walking the shops.** The player can walk the whole front of the main building on a clear path 1.80 metres wide. Shop windows show real rooms.
- **The higher side.** On the north side the ground is higher and the same building looks one storey tall. Two short bridges cross from the higher ground to the office floor.
- **Doors.** Public doors open during real hours. Outside those hours they are locked, and people already inside can always leave.
- **Costco.** The player enters at the southwest corner, walks wide rack aisles to the pharmacy and fresh counters, and passes the tills on the way out.
- **The arena.** The player enters by the curved glass front, stands between two sheets of ice and looks over the boards at either one.
- **Food.** Seven places sell food. The player stands at a counter, presses E, pays and is handed the food.

This is a car-shaped place. In winter it should feel open, windy and bright at the shop windows, with long walks between buildings.

## Behaviour and numbers

### Coordinates and evidence

Positions are game metres written as (east, south): `east = (longitude + 80.542) × 80,920` and `south = (43.47 − latitude) × 111,110`. Yaw is `atan2(−dx, −dz)`, and a positive pitch looks down.

City outlines are treated as evidence class B, within 0.25 metres, because their survey method is not published in the layer. "Inferred" means worked out from a named source. "Chosen" means decided here, with a reason. Neither may be reported as measured.

### The twelve buildings

Each outline keeps the city's identifier. Areas are computed from the full city rings, not from the shortened corner lists below.

| Building | City ID | Address | Storeys | Area |
|---|---:|---|---:|---:|
| Main building, E1 and E2 | 2085974 | 50 Sportsworld Crossing Rd | 2 | 6,100 m² |
| Arena | 2059181 | 35 Sportsworld Crossing Rd | 2 | 6,069 m² |
| Costco | 2048290 | 4438 King St E | 1 | 12,050 m² |
| Building G | 2085967 | 4336 King St E | 1 | 2,870 m² |
| La-Z-Boy | 2047470 | 4300 King St E | 1 | 2,196 m² |
| Nike | 2056744 | 4318 King St E | 1 | 1,031 m² |
| Moose Winooski's | 2085975 | 20 Heldmann Rd | 1 | 1,041 m² |
| McDonald's | 2085969 | 40 Sportsworld Dr | 1 | 462 m² |
| Ye's Sushi | 2056739 | 70 Sportsworld Dr | 1 | 552 m² |
| Value Village | 2047890 | 50 Gateway Park Dr | 1 | 3,460 m² |
| 45 Sportsworld Dr, north | 2048277 | 45 Sportsworld Dr | 1 | 442 m² |
| 45 Sportsworld Dr, south | 2048322 | 45 Sportsworld Dr | 1 | 228 m² |

The city says Ye's Sushi has two storeys and OpenStreetMap says one. One storey is chosen, because its 552 m² suits a single dining floor. The two floors of the main building give 2 × 6,100 = 12,200 m², which is within 3 percent of the published 12,542 m².

Milestone 1 stores the full city rings in `tools/things/sportsworld-crossing/site.json`, fetched by city ID. The main corners below are a quick check of position only.

| Building | Corners, in order |
|---|---|
| Main, shop side | (11780.2, 6714.6) (11878.6, 6693.2) (11878.4, 6694.2) (11890.5, 6695.8) (11890.7, 6694.8) (11964.0, 6733.4) (11973.1, 6716.1) |
| Main, north blocks | (11831.0, 6665.1) (11843.2, 6662.4), and (11933.2, 6674.8) (11944.5, 6680.7) |
| Costco | (12137.1, 6910.7) (12264.9, 6939.3) (12247.9, 6992.0) (12236.0, 7015.1) (12218.7, 7019.7) (12154.0, 7005.8) (12116.0, 7009.0) (12111.8, 7005.0) (12104.6, 6993.9) (12120.5, 6934.0) |
| Arena | (11760.3, 6467.1) (11806.3, 6486.8) (11828.9, 6503.8) (11797.7, 6563.3) (11777.9, 6563.1) (11755.1, 6571.8) (11743.4, 6565.5) (11730.1, 6527.0) |
| Building G | (11769.9, 6876.8) (11788.7, 6905.5) (11799.8, 6917.2) (11842.7, 6962.8) (11827.3, 6977.3) (11752.7, 6889.0) (11740.0, 6872.2) (11760.8, 6858.5) |
| La-Z-Boy | (11675.1, 6744.8) (11714.6, 6717.1) (11740.7, 6754.4) (11701.2, 6782.1) |
| Nike | (11742.2, 6834.1) (11725.6, 6810.5) (11750.7, 6792.9) (11762.1, 6794.9) (11770.9, 6814.0) |
| Moose Winooski's | (11899.4, 6862.9) (11878.3, 6847.5) (11889.6, 6809.0) (11910.2, 6813.2) (11911.0, 6840.6) |
| McDonald's | (11989.5, 6894.7) (11980.0, 6889.7) (11979.0, 6860.3) (12001.6, 6872.6) |
| Ye's Sushi | (12043.8, 6763.8) (12020.4, 6751.5) (12030.0, 6733.2) (12053.4, 6745.5) |
| Value Village | (12147.0, 6880.4) (12084.9, 6867.0) (12096.2, 6814.6) (12158.3, 6828.1) |
| 45 Sportsworld | (12050.9, 6934.5) (12039.7, 6930.1) (12049.3, 6906.0) (12065.2, 6907.7), and (12039.8, 6956.9) (12026.0, 6951.7) (12031.6, 6937.2) (12045.5, 6942.7) |

### Records that must not be built

City layers still list work that never happened or has gone. Do not build these:

- The 435 m² addition to Moose Winooski's, outline 2142251. The city's own note says it was not built.
- Buildings H, J and K at 10, 20 and 30 Sportsworld Drive. Only foundations were made, and their demolition permits are dated 24 July 2015.
- 65 Gateway Park Drive. Its demolition permit was issued on 29 January 2026 and is closed. Show Costco parking there.
- 25 Sportsworld Drive. It is an approved plan only.

### Heights and levels

No measured height was found. Every value here is chosen, and lives in one data file with the flag `inferred`.

| Part | Metres | Reason |
|---|---:|---|
| Main building, shop floor to office floor | 5.20 | Leaves room for a shop ceiling of about 4.00 |
| Main building, office floor to roof | 4.30 | An ordinary office storey with a roof frame |
| Main building, parapet | 0.90 | Hides most roof units |
| Main building, bend | 12.40 to the top | Two metres above the wings, to mark the centre |
| Costco wall | 8.50 | Taller than a department store, for warehouse racks |
| Arena halls and south block | 9.50 and 8.00 | Two storeys, with a higher roof over the ice |
| La-Z-Boy and Value Village | 6.80 | The furniture family height in `big-box-stores` |
| Nike and Building G | 6.00 | One shop storey with a parapet |
| McDonald's and 45 Sportsworld Drive | 5.00 | Small one-storey buildings |
| Moose Winooski's and Ye's Sushi | Eaves 3.20, ridge 7.00 | Pitched roofs |

The wings of the main building therefore reach 5.20 + 4.30 + 0.90 = 10.40 metres above the shop floor.

**Which side is which.** The architect puts the two-storey shops to the "west" and the one-storey offices to the "east". The outline runs mostly east to west, so those words do not match it exactly. This spec puts the shops on the south side, facing the parking and Heldmann Road, and the higher ground on the north side, along Sportsworld Crossing Road. Two facts support this. The mapped point for Westinghouse, an office tenant, is in the northern block at (11840.7, 6667.3). The shop points are along the south side. It is still inferred. Milestone 3 compares it with a dated photograph if one can be found. If not, it stays marked inferred in the gap list, and that does not block the milestone.

**Ground.** The published grade change is 25 feet, or 7.62 metres, across the site. City benchmarks give 311.80 metres at (11657.4, 6835.3) and 304.62 metres at (11661.0, 7052.8), so King Street falls 7.18 metres to the south there. `city-terrain-elevation` will own the ground. Until it exists, the page uses two flat levels: 0.00 metres for the shop side and +5.00 north of the main building. The step is chosen to meet the bridges. The arena and the middle of Sportsworld Crossing Road stand on the upper level.

- **Retaining wall.** A city permit of 28 December 2007 covers a retaining wall and bridge buttress. Its line is chosen: (11772, 6676) (11835.8, 6657.9) (11888.7, 6656.5) (11941.6, 6672.4) (11976, 6691). It passes both outer bridge ends and stays at least 4.7 metres from the building. A straight line between the bridges would cut the building.
- **Banks.** Beyond each end of the wall a grass bank falls 5.00 metres over 20, chosen.
- **Road slopes.** The road rises from King Street (11621.7, 6741.9) to (11784.8, 6658.7), 5.00 ÷ 184.8 = 2.7 percent. It falls from (11963.8, 6672.2) to Sportsworld Drive (12093.8, 6744.7), 5.00 ÷ 148.9 = 3.4 percent.

**Bridges.** City permits of 20 May 2022 name two pedestrian bridges. The outline has two blocks that stand out to the north, so one bridge is placed at the middle of each. The positions are inferred.

| Bridge | Building end | Outer end |
|---|---|---|
| West | (11837.1, 6663.8) | (11835.8, 6657.9) |
| East | (11938.9, 6677.8) | (11941.6, 6672.4) |

Each is 6.00 metres long and 2.40 metres wide, chosen to keep the outer end clear of the road. It rises 5.20 − 5.00 = 0.20 metres, a slope of 0.20 ÷ 6.00 = 3.3 percent. Railings are 1.07 metres high, chosen as an ordinary guard height.

### Units in the main building

Unit numbers come from city addresses and permits. Only Pro Hockey Life has a reliable mapped position, at the bend. Every width is chosen, so that the widths fill the city walls. The number order from west to east is inferred.

| Wall | Units from west to east | Widths in metres |
|---|---|---|
| West wing, 100.70 | E1-01 dental clinic, E1-01A Canadian Western Bank, E1-02A RDS Jewellers, E1-02B and C Target Indoor Golf, E1-03 Pharmasave and Bundle Medical, E1-04 and 05 Dollar Tree | 8.70 + 14.00 + 8.00 + 20.00 + 16.00 + 34.00 |
| Bend, 12.20 | E1-06 Pro Hockey Life | 12.20 |
| East wing, 82.80 | E1-06 Pro Hockey Life, E1-07 Control the 'T' Sports, E1-08 and 09 Thrifty's, E1-10 Raven Studio, E2A Sky Physiotherapy | 20.80 + 12.00 + 26.00 + 12.00 + 12.00 |

The units for RDS Jewellers, Control the 'T' and Thrifty's are not in any record found. Their places are chosen to fill the unassigned numbers. The other unit numbers come from permits. The west wing is about 29.1 metres deep, measured on the outline.

The west wing has 13 window bays of 7.75 metres. The east wing has 10 of 8.28 metres. A bay near 8 metres is chosen because it divides most of the units.

The upper floor holds offices. The directory lists Aecom, Corus Entertainment, Dan Simpson Mortgages, Deer Ridge Point Leasing Centre, Tricity Colonoscopy, United Way, V. Cvetic Medicine and Westinghouse. Their suites are unknown, so they appear on a board in each bridge lobby and their doors stay locked. Office lights are on from 8:00 to 18:00 on weekdays, which is chosen.

### Units in Building G

City addresses run in order from north to south: A2, then G2 to G13. OpenStreetMap points agree with that order. The shop fronts are placed on the inner, northeast side, which faces the centre's parking. That side is inferred. The King Street side gets windows and signs but no public doors.

| Inner wall | Units from north to south | Widths in metres |
|---|---|---|
| North end, 34.30 | Borealis return, Pita Pit, Pierogi House, Tandoori Zaika | 5.30 + 11.40 + 11.70 + 5.90 |
| Elbow, 12.34 | Voila, Empowered Health and the clinic in G8 | 6.17 + 6.17 |
| South end, 62.60 | Chick Boss Cake, Great Hobbies, G11, Canadian Appliance Source | 10.00 + 16.00 + 16.60 + 20.00 |

These widths are chosen so that each mapped tenant point falls inside its own unit. Along the south wall, the G11 point is at 27.6 metres, inside 26.00 to 42.60. The Canadian Appliance point is at 53.6 metres, inside 42.60 to 62.60. Borealis has the whole north end and the patio named in its permit of 2 July 2010.

A permit of 18 November 2026 turns unit G11 into a beauty spa. F45 Training was there before and is still in the undated directory. Show G11 as closed for construction, with covered glass and no name. This is chosen because neither tenant can be proved open in January 2027.

### Costco

The warehouse is one box with a cut southwest corner. OpenStreetMap maps an entrance at (12105.7, 7003.3) and an exit at (12103.0, 6999.3). Both lie about 4.2 metres outside the city wall, so they are moved straight back onto the cut wall between (12111.8, 7005.0) and (12104.6, 6993.9). That wall is 13.23 metres long. The entrance centre is then 4.80 metres along it and the exit centre 9.58 metres.

Use the built `sensor` door: 2.00 metres clear, 4.04 metres with trim. The two banks cover 2.78 to 6.82 and 7.56 to 11.60 metres, which leaves 0.74 metres between them. The real door type is not known. This kind is chosen because it exists and admits a cart. A canopy 4.20 metres deep covers the corner, chosen to reach the mapped points.

A garage door is mapped at (12249.2, 6979.7), on the east side. Use it as the tire centre door. Receiving doors go on the north wall, inferred because it faces away from the entrance.

Costco asked in 2025 to raise its maximum parking from 457 to 735 spaces. Until a decision is found, the plan uses 457. At one cart shelter for 40 stalls that is ceil(457 ÷ 40) = 12 shelters. With 735 it would be 19. Costco's own page lists no gas station, so none is built.

### Arena

The city gives two pads of 85 by 200 feet, which is 25.91 by 60.96 metres. Both fit inside the outline with 3.00 metres clear around each when the long sides follow the outline at a bearing of 117.7 degrees.

| Pad | Centre | Role |
|---|---|---|
| North | (11787.3, 6500.2) | Spectator, chosen |
| South | (11771.7, 6530.4) | Practice, chosen |

The centres are 34.0 metres apart, so 34.0 − 25.91 = 8.09 metres lie between the ice sheets. That strip holds three seat rows for the north pad, 2.40 metres deep, and two for the south pad, 1.60 metres deep. A walk of 8.09 − 4.00 = 4.09 metres remains. The south block, beyond the second pad, holds the lobby, nine dressing rooms, two officials' rooms and the upper Victus Academy classrooms. The pads would also fit when turned by 90 degrees, so their direction is inferred. The room counts come from a search summary and need checking.

The outline has a curved wall from (11777.9, 6563.1) to (11755.1, 6571.8). It is treated as the glazed main entrance, with doors near (11765.1, 6565.9). This is inferred.

### Other buildings

- **La-Z-Boy.** A plain furniture showroom, with doors on the southeast wall. One `sensor` bank.
- **Nike.** Doors on the northwest wall. The shop was renovated in 2025 and has sign permits of 1 May 2026.
- **Moose Winooski's.** A restored farmhouse, the Heldmann House, joined to a larger timber-looking restaurant. The door is at the middle of the east wall, (11904.8, 6824.1), which is chosen because no record places it. Two outdoor patios and a fixed canopy come from permits of 2009 and 2010. The patios are used from 1 May to 30 September, which is chosen. A 30 by 75 foot tent had permits in 2020, 2021 and 2023 only, so leave it out.
- **McDonald's, Ye's Sushi, Value Village.** Doors face the nearest private road, chosen because the parking entrances are there.
- **45 Sportsworld Drive.** Permits name a Starbucks in 2018, a cabinet shop in 2015 and a dental clinic in unit 2 in June 2026. Use Starbucks in unit 1 and the dental clinic in unit 2. The south building, unit 3, has no proven tenant, so give it a blank sign band and a locked door.

### Central green

The architect describes a central green with ponds and a hard community space. No plan was found. Place it at (11845, 6745) to (11891, 6785), which is 46 × 40 = 1,840 m² between the bend and Heldmann Road. Give it two ponds of 14 by 8 metres, a paved square of 12 by 12 metres and grass. The position and sizes are chosen to fill the open view from the bend. The ponds are 0.30 metres deep. Their floor slopes over the outer 1.50 metres, 0.30 ÷ 1.50 = 20 percent, which is chosen so that a walker can leave at any side.

Do not register the ponds as water. `src/physics.ts` stops a walker at the edge of all registered water, so nobody could wade in. Shape each pond as a basin in this item's own ground, with its own water surface. A pond is frozen when `ctx.environment` gives −2 °C or colder, which is chosen. The `ice` value of `surface-weather-layer` describes a thin film on surfaces, not pond ice.

### Roads and paths

`lane-and-road-markings` and the street items own the roads. This item uses these city lines only to place entrances.

- Sportsworld Crossing Road is private, with two lanes and a 50 km/h limit. It runs about 520 metres from King Street at (11621.7, 6741.9) past (11886.3, 6638.0) to Sportsworld Drive at (12093.8, 6744.7).
- Heldmann Road is private, with two lanes. It runs about 352 metres from (11716.1, 6878.1) past (11869.0, 6796.3) to (12029.2, 6869.2).
- Five signals stand at (11622.0, 6742.8), (11864.5, 7041.1), (12029.5, 6870.2), (12091.7, 6749.9) and (12241.2, 6465.0).

The shop walk follows the south side of the main building through (11780.6, 6716.6), (11878.1, 6696.2), (11890.2, 6697.8) and (11963.1, 6735.2). Its legs are 99.6 + 12.2 + 81.9 = 193.7 metres. At 1.93 metres per second this takes 193.7 ÷ 1.93 = 100.4 seconds.

### Opening hours

| Place | Hours | Evidence |
|---|---|---|
| Costco | Monday to Friday 9:00–20:30, weekends 9:00–19:00. 24 and 31 December 8:00–17:00. Closed 25 December and 1 January | Own site |
| Pro Hockey Life | Monday to Friday 9:00–21:00, Saturday 9:00–19:00, Sunday 10:00–18:00 | Own site |
| Moose Winooski's | Sunday to Wednesday 11:00–23:00, Thursday to 24:00, Friday to 2:00, Saturday to 24:00 | Own site |
| Dollar Tree | Monday to Saturday 8:00–22:00, Sunday 9:00–21:00 | Inferred. The page showed only the holiday week |
| Arena | Daily 6:30–22:00 | City venue layer |
| McDonald's | Always open | OpenStreetMap |
| Nike | Monday to Friday 10:00–21:00, Saturday 10:00–18:00, Sunday 11:00–17:00 | OpenStreetMap |
| La-Z-Boy | Monday to Friday 10:00–19:00, Saturday 10:00–18:00, Sunday 11:00–17:00 | OpenStreetMap |
| Borealis | Sunday to Tuesday 11:30–21:00, other days 11:30–22:00 | OpenStreetMap |
| Pierogi House | Sunday to Wednesday 11:00–20:00, other days 11:00–23:00 | OpenStreetMap |
| Pita Pit | Monday to Saturday 10:30–21:00, Sunday 10:30–20:00 | OpenStreetMap |
| Tandoori Zaika | Sunday to Thursday 11:00–22:30, Friday and Saturday 11:00–23:59 | OpenStreetMap, with an evident typing error corrected from 11:59 |
| Ye's Sushi | Monday to Thursday 11:30–22:00, Friday and Saturday to 22:30, Sunday to 21:30 | OpenStreetMap |
| Canadian Appliance Source | Monday to Friday 10:30–19:00, weekends 10:00–17:00 | OpenStreetMap |

Voila and Empowered Health keep their register hours. Every other shop uses Monday to Saturday 10:00–18:00 and Sunday 12:00–17:00. Every other clinic, bank and studio uses Monday to Friday 9:00–17:00. Both sets are chosen as ordinary local hours and are flagged as inferred.

The register never reports a clinic or school as publicly open, because those need an appointment or a pass. For Costco Pharmacy, Victus Academy and every clinic, `open` and the doors use the posted hours instead.

Read the time from `ctx.clock.current()`. `clock.now()` does not follow a pinned test time.

### Food counters

Seven places sell food: Borealis, Moose Winooski's, Pierogi House, Pita Pit, Tandoori Zaika, Ye's Sushi and McDonald's. Until `food-service-orders` exists, this item runs a simple order:

1. The player stands within 1.60 metres of the counter front and presses E.
2. The price comes from `economy.quote`, and `settle` takes payment. The price catalogue has no row for these seven places, so add their prices with `registerPrices`, each with its web source, date and tax. Mark a price with no source as an estimate. Open the till accounts before the first sale.
3. The food is ready 45 seconds later, the same time that Bridgeport uses. Food serial numbers must follow on by one, so take the number at hand-over and save it with the order. Sell only foods that already have a recipe.
4. It goes to the player's empty right hand. If the hands and pack are full, it waits on the counter for 30 game minutes, which is chosen.

`order` turns economy refusals into its own reasons. Too little money gives `funds`, an interrupted sale gives `busy` and a changed price gives `stale`. A repeated request returns the first order's number. Any other refusal is logged and gives `busy`.

Staff bodies made by this item are not in `crowd.selected`. The player cannot talk to them, and they do not open sensor doors.

## States and edge cases

- **Shop states.** Each unit is `open`, `closing`, `closed`, `fit-out` or `retired`. The last entry is at closing time. The exit works for as long as anyone is inside.
- **Interior states.** Each room is `shell`, `loading`, `ready` or `failed`. While it is not ready, the door is locked and the glass shows a plain closed blind. An empty space is never visible.
- **Slow loading.** If the player leaves the 74 metre request area before a room arrives, cancel the request. A late result with an old request number is thrown away and its memory released.
- **Failed loading.** Try again 5 seconds and 30 seconds after each failure, then wait until the player leaves and returns. The outside of the building keeps working. A failed exterior model uses a plain shell at the city outline and correct height.
- **Failed code.** An error that escapes `setup` stops every feature and the map. One that escapes `update` removes this whole item. Catch errors for each building separately, log them and use that building's shell.
- **Restart.** Save paid orders, the last food serial number and the times when boards and new glass are due. `damage-model` saves the broken parts. Do not save rooms, doors or crowds, because they follow from the clock and the player's position. An order that was paid before a restart is delivered once and never charged again.
- **Clock jumps.** After a time skip, set every unit to its state at the new time without playing missed events.
- **Player inside at closing.** Lights stay on for 15 minutes, chosen to give time to leave. Exit doors keep opening after that.
- **Blocked doors.** A door stays open while a person or cart is in its path. The cart must be a registered physics body, or the door does not notice it.
- **Snow and rain.** Ground under the Costco canopy and on covered bridge landings stays dry. `environment-state` finds shelter only where the terrain tile is loaded and the roof mesh is in a world group, so the page must provide both. Snow piles stay off the shop walk. Ploughed piles belong to `parking-lot-snow-piles`.
- **Damage.** Glass, sign faces, doors, bridge railings and rink glass can break. Other panes stay whole. Each part is added with `registerPart` and its real profile, because an unknown profile silently becomes masonry. A pane breaks at 20 points of force. Metal takes half damage, so a railing needs 200. Broken shop glass is boarded at the next opening and whole 24 hours later.
- **Ponds.** The player can wade in and step out at any side. Ice that forms on them does not carry a person, which is chosen for safety. The player breaks through to 0.30 metres.
- **Missing features.** Each optional feature has the fallback listed in Interfaces. An item cannot look for a feature outside its `requires` list. A later owner therefore requires this item and calls `claim`, and this item then removes its own copy.
- **Distance from the origin.** At 12,000 metres, 32-bit numbers are 1/1,024 metre, or about 1 millimetre, apart. Store each model's points relative to its own centre and put the true position in the object's transform. Doors, physics, navigation and streaming use true coordinates, so do not shift the whole page. Physics keeps the 1 millimetre spacing.

## Interfaces

Runtime code goes in `src/things/sportsworld-crossing/`, tools and Blender sources in `tools/things/sportsworld-crossing/`, and exports in `public/assets/things/sportsworld-crossing/`.

### What this item provides

The service is `sportsworldCrossing`:

- `buildings()` and `units()` return frozen lists with identifiers, outline, front, evidence and state.
- `get(unit)` returns one unit with its door, hours and interior state. An unknown name throws an error that contains the name.
- `open(unit, time)` returns whether it is open and when that next changes.
- `counters(time)` returns the food counters serving at that time.
- `order(counter, food, person)` returns an order number or one reason: `closed`, `unknown-food`, `funds`, `busy`, `stale` or `too-far`.
- `station(unit, role)` returns staff and customer positions for jobs and shoppers.
- `route(from, to)` returns a clear walking route between two units.
- `pads()` returns the two rinks with centre, bearing, size, gate positions and evidence.
- `edges()` returns the entrances and boundary points that neighbours join to.
- `claim(owner, part)` lets a later item take over a part, such as the arena's ice, the stalls or a food counter. It returns a release function that restores this item's copy. An unknown part or a second claim throws an error naming it.
- `subscribe(listener)` reports `opened`, `closing`, `closed`, `order-paid`, `order-ready`, `broken` and `repaired`.

### What it uses

`requires` may list only features that are installed, because a missing name stops the whole game. These have code today and are used: `landmark-register`, `asset-pipeline`, `material-library`, `level-of-detail`, `placement-data`, `sign-face-generator`, `game-clock`, `door-handling`, `exterior-door-family`, `interaction-arbitration`, `navigation`, `economy`, `inventory-and-ownership`, `food-and-drink-items`, `resident-model`, `damage-model`, `night-light-rendering`, `surface-weather-layer`, `performance-budget` and `save-state`.

Add `big-box-stores`, `shop-layout-generator`, `landmark-interior-standard` and `surface-parking-lots` to `requires` by a code change when each is installed. None has code today.

| Dependency | How it is used | Until it exists |
|---|---|---|
| `big-box-stores` | Send surveyed records for Costco, Value Village and La-Z-Boy to `planBox`, and the shared walks to `planCentre`. Nike passes its 1,000 m² limit too. Outlines and heights here replace its defaults | Build the four from this item's own plan |
| `shop-layout-generator` | Send shell, door and programme to `prepare`, then `publish`. Call `release` when the player leaves | A plain room with shelves and one counter |
| `landmark-interior-standard` | Room plan at `tools/things/sportsworld-crossing/interior/plan.json`. Request at 74 metres, ready by 60 | The same plan, loaded by this item |
| `surface-parking-lots` | Send building edges, entrances, the 457 stall limit and 12 shelter requests. It owns stalls, aisles, islands and accessible places | Plain asphalt and curbs, with no painted stalls |
| `landmark-register` | Names, identifiers, hours and phases | Installed |
| `level-of-detail` and `asset-pipeline` | Three levels of each model, through `asset.mjs build`, `check` and `review` | Installed |
| `material-library` | `openMaterials`, `describe` and `bind`, with new finishes through `registerFinish` | Installed |

The `big-box-stores` spec gives 105,932 square feet and 416 spaces for a property here. That came from a search summary for one listing. It does not match any single outline above, so do not use it.

`food-and-drink-items` accepts food only from names in `consumers` in `src/things/food-and-drink-items/coverage.ts`. Milestone 10 adds this item there. `sign-face-generator` accepts only the owners in `src/things/sign-face-generator/owners.ts`. Milestone 2 adds this item there, with a sample in `fixtures.ts` and its faces in `catalogue.json`, and runs `tools/things/sign-face-generator/milestone.test.mjs`.

### Shared places

- **`sportsworld-station`** depends on this item. It owns the bus platforms, the park-and-ride, and the GO and GRT shelters, whose two records stay in this item's register list. It receives `edges()` and a walking link from the signal at (12091.7, 6749.9) to the main building. If it is absent, leave its land as plain ground and draw no shelter.
- **`kitchener-arenas-and-pools`** also names the twin pads. This item owns the building, ice sheets, seats and rooms. That item reuses the same record and owns schedules, teams and staff. It requires this item, calls `claim` for what it takes over, and must not draw a second arena.
- **`sport-public-skating`** owns skating. It reads `pads()`. Until it exists, the gates are shut and nobody is on the ice.
- **`king-street-east-kitchener`** and **`highway-401-kitchener-edge`** own the roads, the 2026 and 2027 roadworks and the highway signs.

### Register corrections

The register has 24 records for this item. Correct them in `tools/things/landmark-register/city.json` and keep every existing identifier.

- **Add fifteen.** Costco, Value Village, Starbucks, Dollar Tree, Thrifty's, Control the 'T' Sports, RDS Jewellers, Pharmasave, Raven Studio, Target Indoor Golf, Canadian Western Bank, Sky Physiotherapy, Bundle Medical, Great Hobbies and Chick Boss Cake. Costco has only a pharmacy record today.
- **Retire four.** Reebok, Rockport and Calvin Klein are missing from the tenant directory. F45 Training is replaced by the permit for G11. The evidence is indirect, so record it with each row.
- **Correct hours** from the table above. The arena and F45 are stored today as open grounds, 24 hours a day. The hours of Moose Winooski's, Pro Hockey Life and Tandoori Zaika are wrong too.
- **Correct addresses.** The arena says 50 instead of 35 Sportsworld Crossing Road. Nike says 4326 King Street East instead of 4318. Voila and Empowered Health say Sportsworld Drive instead of 4336 King Street East.
- **Add two building parts,** for Value Village and 45 Sportsworld Drive. The part count goes from 1,457 to 1,459.
- **Do not use shared entrances as shop doors.** All tenants of the main building share one inferred entrance at (11888.6, 6663.4), on the north side. Building G's tenants share (11752.85, 6888.99). `approaches()` returns those points. The true door comes from `get(unit).door`.

This makes 24 + 15 = 39 records: 35 operating and 4 retired. The file grows from 2,185 to 2,200 rows, or to 2,206 if Bridgeport's six rows arrive first.

`city.mjs` marks every record as `operating` and leaves `exceptions` empty. Bridgeport plans optional `phase` and `exceptions` fields and evidence links for rows with no map object. Use that change if it exists, otherwise make it here. Hours that come from a website also need their own evidence link. Exceptions use full dates, such as `2026-12-24`, `2026-12-25`, `2026-12-31` and `2027-01-01`. Each new row needs `id`, `name`, `city`, `host`, `sources`, `v`, `geometry`, `items` and `tags`, and only the first row of a building defines its part and entrances. Add the new identifiers to `crosswalk['sportsworld-crossing']`, publish with `import.mjs`, and run the register's `city`, `register` and `operations` tests.

### Existing code

Keep the register identifiers, the road data and the existing Waterloo stores. The game has no model of this site, so nothing is deleted. When a map cell for this area exists, its generic buildings on the twelve outlines are left out, and so are the four groups listed under "Records that must not be built". 
**World boundary.** `src/geo.ts` holds a fixed boundary: `CENTER`, `RADIUS`, `edgeRadius` and `insideWorld`. Milestone 1 makes all four one setting, chosen before any feature starts. Its default gives today's results exactly. The page uses a plain circle, without Waterloo's local bulges, of 460 metres around (11900, 6760), chosen to hold every building and camera here. These files must follow the setting:

- **They stop the player:** `src/physics.ts` and `src/things/player-controller/sweep.ts`. Both use the centre and radius directly, so changing `insideWorld` alone is not enough. `sweep.ts` already frees a player who stands outside the edge in a loaded physics region, but `Physics.move` has no such exception.
- **They call `insideWorld`:** `encounters.ts`, `hud.ts`, `layout.ts`, `park-choice.ts`, `park-gym.ts`, `park-stadium.ts`, `paths.ts`, `rail-bed.ts`, `stalls.ts` and `travel.ts` in `src/`, and `placement-data/service.ts`, `world-streaming/ground.ts` and `world-streaming/index.ts` in `src/things/`. The map size in `hud.ts` also uses the radius.
- **Test poses:** `tools/things/capture-harness/schema.mjs` refuses a camera outside the boundary.

**Inspection page.** `tools/things/sportsworld-crossing/inspect.mjs` starts the game's own renderer, features, clock, doors, interaction and walker. It supplies terrain tiles, ground heights, walking routes registered with `registerNetwork`, and only this item's staff and customers. It has no city traffic. How much of `src/main.ts` it can reuse is not established, so settle that first.

## Coverage

| Part of the wishlist entry | Where it is delivered |
|---|---|
| The power centre around 50 Sportsworld Crossing Road | Main building, Building G and the green: Milestones 2, 3, 5 and 6 |
| King Street East and Highway 401 | Real positions, private road entrances and `edges()`: Milestone 1. The roads belong to their own items |
| Costco | Outside in Milestone 4, inside in Milestone 8 |
| Big-box stores | La-Z-Boy and Nike in Milestone 5, Value Village in Milestone 6, Pro Hockey Life in Milestones 2 and 8 |
| Chain restaurants | Building G, Moose Winooski's, McDonald's and Ye's Sushi: Milestones 5, 6, 9 and 10 |
| Twin-pad arena | Milestone 7 |
| Beside Sportsworld Station | Shared edge and walking link: Milestone 1 |
| At the south edge of the map | Inspection page and boundary setting: Milestone 1 |

**Rooms.** These are open to the public: Costco, Value Village, La-Z-Boy, Nike, all the shops, restaurants, clinics and studios at ground level, the arena lobby, seats and one dressing room. Offices, kitchens, storerooms, treatment rooms, the other dressing rooms and Victus classrooms are locked and listed as gaps.

**Neighbours that are not built here.** The Brick, across King Street at 4283, Tulane Power Centre at 4500 King Street, Tim Hortons at 4396, Popeyes at 4391, Harvey's at 4355, the Deer Ridge Point towers at 4286 and 4288, the offices at 4278 and 4210, the hotels and the water tower at 180 Sportsworld Drive. They belong to generic buildings or their own items.

## Art direction

**Overall look.** The architect describes earth tones and a small-town main street. Break the main building into fronts of different height and material, so that it reads as a row and not as one wall. Costco, La-Z-Boy and Value Village stay plain. The contrast matters.

**Colours.** No photograph was available, so these values are chosen from the written description. Milestones 2 to 7 compare them with a dated photograph if one can be found. Otherwise they are checked against this table and stay in the gap list as inferred.

| Place | Main | Second | Detail |
|---|---|---|---|
| Main building | Buff brick `#B79A78` | Red-brown brick `#7E4F3C` | Stone `#CFC4B0`, dark metal `#3A3734` |
| Costco | Grey block `#A7A5A0` | Light panel `#D4D2CC` | Red band `#A8333A` |
| Arena | Grey block `#9A9C9B` | Metal panel `#BFC4C6` | Blue-green glass |
| Building G | Buff stucco `#C9B795` | Brown brick `#6F5040` | Dark awnings |
| Moose Winooski's | Fieldstone and brick | Cedar `#8B6343` | Green metal roof `#3F5246` |

**Construction detail.** Show brick joints, stone sills, window frames 0.05 metres wide, metal roof edges, downpipes and door closers. Finish roofs and backs, because the highway and offices look down on them.

**Signs.** Use real business names in the project's own letterforms. Do not copy a logo, symbol or brand artwork. Letter height is 0.60 metres on small units, 0.90 on large ones and 1.50 on Costco, chosen to match front widths.

**Light.** Shop windows are the main light at night. After closing, leave 10 percent of the lights on for security, the same rule as Bridgeport. The rinks are bright and cool, and the lobbies are warmer.

**Sound.** Provide places for ventilation, the arena's cooling plant, pucks on boards when a game runs, carts at Costco and distant highway noise. `ambience-uptown-and-commercial` and the sound owners supply the audio.

**Model levels.**

| Part | Full | Middle | Far |
|---|---|---|---|
| One building section | 32,000 triangles, 16 draws | 8,000, 8 draws | 2,000, 4 draws |
| Small prop | 8,000, 8 draws | 2,000, 4 draws | 500, 2 draws |

The main building has four sections: west, bend, east and north. Every other building has one. No detail level may change a visible pixel by more than 1 of 255 in any colour channel. This is the stricter of the two project limits.

**Worst case outside.** This assumes the main building and two others at full detail, five at middle and four far away.

- Triangles: 6 × 32,000 + 5 × 8,000 + 4 × 2,000 = 240,000.
- Draws: 6 × 16 + 5 × 8 + 4 × 4 = 152.

**Inside.** At most one large interior is live, within 448,000 triangles and 384 draws. The highest total for this item is 688,000 triangles and 536 draws.

**Textures.** Use four 2,048 × 2,048 sheets, two for signs and two for shared interiors, in KTX2 that unpacks to a format of 1 byte per pixel. With smaller copies each is 4 MiB × 4 ÷ 3 = 5.33 MiB, or 21.3 MiB in all. The limit is 24 MiB. Walls and floors use the material library's shared sheets.

## Milestones

```json
[
  {
    "title": "Correct the records and open the inspection page",
    "goal": "Correct the 39 register records and hours, store the twelve city outlines, make the world boundary a setting, and deliver the inspection page and probe where the player can walk among plain shells at their real positions, with an empty-page speed baseline."
  },
  {
    "title": "Build the shop side of the main building",
    "goal": "Deliver the west wing, the bend and the east wing facing the parking, with eleven tenant fronts, upper windows, signs, doors, the clear shop walk, collision and detail levels."
  },
  {
    "title": "Build the office side and the two bridges",
    "goal": "Check the orientation against a photograph if one can be found, then deliver the one-storey north face, retaining wall, two pedestrian bridges, office lobbies, roof and ends of the main building."
  },
  {
    "title": "Build the outside of Costco",
    "goal": "Deliver the warehouse walls, cut entrance corner, canopy, working doors, tire centre door, receiving side, roof, night lighting and cart shelter requests."
  },
  {
    "title": "Build the King Street buildings",
    "goal": "Deliver Building G with its ordered tenant fronts and Borealis patio, La-Z-Boy and Nike, complete from every side with signs, doors and detail levels."
  },
  {
    "title": "Build the restaurants, small buildings and green",
    "goal": "Deliver Moose Winooski's, McDonald's, Ye's Sushi, Value Village, both buildings at 45 Sportsworld Drive, and the central green with ponds that follow the seasons."
  },
  {
    "title": "Build the twin-pad arena inside and out",
    "goal": "Deliver the arena shell, curved entrance, lobby, two full-size ice sheets, seats and one open dressing room, and publish the rink positions for the skating items."
  },
  {
    "title": "Open Costco and Pro Hockey Life",
    "goal": "Lay out the two largest public shops with visible departments, tills and working doors, and handle slow, cancelled and failed loading and closing time safely."
  },
  {
    "title": "Open the other shops, clinics and restaurants",
    "goal": "Lay out every remaining public ground-floor room so that it is visible through the glass and open to walk in, and keep every unproven room closed."
  },
  {
    "title": "Run the seven food counters and verify the whole site",
    "goal": "Add food orders, staff, weather, damage, repair and saving, then verify every building, tenant, detail level, budget and clause of the wishlist entry."
  }
]
```

**Between milestones.** A front arrives with its door, sign and open or closed state. Until its room exists, its glass is frosted and its door stays locked. Milestone 1 delivers `open`, `counters` and `edges` from data. Milestone 8 brings the first staff positions.

## Acceptance checks

**What exists now.** None of these checks has been run, and none can pass today. The register and its tests, the clock, door kinds, economy, food, damage and saving exist. The page, probe, boundary setting, models, corrected records, sign owner and food consumer do not.

**Shared setup.** Checks run on Ralph in Chrome with Metal, at 1,280 by 720 with a 56 degree vertical field of view. Unless a check says otherwise, use Wednesday 13 January 2027 at 12:00, `Clear` sky and seed 1. If another item has already delivered a far-site inspection page and boundary setting, extend them.

Give the time and seed through the capture harness `when` and `seed`, not `Date.now` alone. `when` accepts whole minutes only. Still pictures hold one instant with `clockQA(city).pin(time, sky)` and end with `unpin()`. A pin changes only what `ctx.clock.current()` returns, and no clock events fire. Checks that measure seconds, food or saving therefore run with the clock moving, one game second per real second.

Three cameras stand on or beside a road: check 8, and McDonald's and Ye's Sushi in check 17. The page has no traffic. Camera positions are (east, eye height, south), with eye height above the ground at the camera. They were computed from the outlines and have not been seen in the game. If a tree, car or slope blocks one, move it along the same line and record the new position.

**The probe.** Milestone 1 adds `sportsworld-probe` with `open`, `inspect`, `move`, `clock`, `skip`, `detail`, `hit`, `fail`, `delay`, `release`, `counters` and `pond`. `clock(time)` pins one instant, and `clock` with no time unpins it. `skip(time)` unpins, moves forward under a new identifier and lets time run. `fail` and `delay` act inside this item's loader. `pond` takes `weather`, `open` or `frozen`. Its events are `site-ready`, `interior-ready`, `released`, `order-paid` and `order-ready`. An unknown argument throws an error that names it.

1. **Milestone 1, records.** Run `node tools/things/sportsworld-crossing/check.mjs records`. It must report 39 records, 35 operating and 4 retired, and 2,200 rows, or 2,206 with Bridgeport's rows. The three register tests must pass. It must also report no outline or shell on the four unbuilt or demolished sites.
2. **Milestone 1, player view.** Use (11879.9, 1.7, 6729.7), yaw −0.131, pitch −0.122, after `site-ready`. The plain shells of both wings must meet at the bend. `inspect` must place every stored corner within 0.25 metres of the city ring and give each area in the building table within 1 m².
3. **Milestone 1, wide view.** Use (11868, 70, 6960), yaw 0, pitch 0.249. Then use (12060, 60, 7090), yaw −0.785, pitch 0.307. The first must show the bent main building with the arena behind it, and the second Costco's cut corner. Nothing may stand on any part of the four unbuilt or demolished sites that is in view. Most of that land is outside both pictures, so check 1 covers the rest.
4. **Milestone 1, edge cases.** Pin each time. Costco must be open on 13 January 2027 at 20:29 and closed at 20:30, open on 24 December 2026 at 16:59 and closed at 17:00, and closed all day on 25 December. Moose Winooski's must be open on Saturday 16 January at 1:59 and closed at 2:00. `inspect` with "Reebok" must return `retired`, and with "Zellers" must throw an error containing it. With the default boundary, `insideWorld` must return the same result as before at 10,000 seeded points, and a walker sent at the edge must stop where it stops today. With the page's boundary, the player must be able to walk here and must stop at 460 metres from (11900, 6760), within 0.5.
5. **Milestone 2, player view.** Repeat the camera of check 2, 35.0 metres from the bend. Shop windows, upper windows, brick, stone and the Pro Hockey Life name must be visible and must match the materials listed here. Compare them with a dated photograph if one can be found, and record which was used.
6. **Milestone 2, wide view.** Use (11841.5, 1.7, 6759.6), yaw 0.214, pitch −0.061, 57 metres from the west wing. Then use (11905.5, 1.7, 6755.6), yaw −0.485, pitch −0.074, 47 metres from the east wing. Each wing then fills the picture from end to end. Repeat both at 17:30. Fronts must appear in the listed order. The widths must add up to 100.70, 12.20 and 82.80 metres, each within 0.01. At 17:30 upper office windows must be lit.
7. **Milestone 2, edge case on the walk.** With the clock moving, send the player along the four listed walk points. The path must measure 193.7 metres within 0.5 and take 100.4 seconds within 1.5, with no jump or contact. The clear width must be at least 1.80 metres throughout.
8. **Milestone 3, player view.** Use (11832.8, 1.7, 6644.2), yaw −2.924, pitch −0.164, 20.0 metres from the west block. The building must look one storey tall, with the bridge, railings and lobby in view. If a dated photograph can be found, record whether the inferred orientation is right, and correct the data if it is wrong. If none can be found, `check.mjs coverage` must list the orientation as inferred.
9. **Milestone 3, wide view.** Use (11948.1, 12, 6660.0), yaw 2.660, pitch 0.340. The east bridge, retaining wall, roof units and both building levels must join without a gap or flicker.
10. **Milestone 3, edge case on the bridges.** Walk each bridge both ways. The rise must be 0.20 metres within 0.02 and the slope no more than 3.5 percent. The player must not pass through a railing. At 19:00 on a weekday the outer lobby door must be locked, and it must still open from inside.
11. **Milestone 4, player view.** Use (12083.0, 1.7, 7015.8), yaw −0.995, pitch −0.093, 30.0 metres from the cut wall. Both door banks, the canopy and the name must be visible and match this spec. Compare them with a dated photograph if one can be found.
12. **Milestone 4, wide view.** Repeat the second camera of check 3, which shows the south and west sides, at 12:00 and 21:00. Then use (12290, 60, 6890), yaw 2.169, pitch 0.373, for the north and east sides. All four sides must have finished walls and roof. At 21:00 the sales light must be at 10 percent and the sign lit.
13. **Milestone 4, edge case at the doors.** With the clock moving, approach the entrance at 1.93 metres per second. The leaves must start to open at 2.00 metres, within 0.10, and finish 0.80 seconds later, within 0.05. Leave a cart, registered as a solid physics body, between them for 10 seconds. They must not close on it. The gap between the two banks must be 0.74 metres within 0.02.
14. **Milestone 5, player views.** For the whole inner side of Building G use (11853, 1.7, 6879.5), yaw 2.282, pitch −0.021. For its fronts up close use (11800.2, 1.7, 6877.5), yaw 2.151, pitch −0.072. For La-Z-Boy use (11735.3, 1.7, 6788.7), yaw 0.612, pitch −0.072. For Nike use (11726.7, 1.7, 6785.3), yaw −2.530, pitch −0.090. Each must show its listed fronts, names and doors.
15. **Milestone 5, wide view.** Use (11700, 55, 6990), yaw −0.733, pitch 0.369. Then use (11640, 45, 6860), yaw −0.844, pitch 0.336. Building G must bend at the right points, and every roof and back must be finished.
16. **Milestone 5, edge case for a changing unit.** G11 must report `fit-out`, show covered glass and refuse entry at any hour. Then change only its data row to an open shop named "Test". Its front, sign and state must change without a new model, and the neighbouring units must not move.
17. **Milestone 6, player views.** For Moose Winooski's use (11922.7, 1.7, 6833.0), yaw 1.109, pitch −0.090. For McDonald's use (11997.5, 1.7, 6853.3), yaw 2.643, pitch −0.086. For Ye's Sushi use (12048.7, 1.7, 6726.1), yaw 2.658, pitch −0.086. The farmhouse must be distinct from the newer part of the restaurant.
18. **Milestone 6, wide view.** Repeat the first camera of check 3, then stand at (11868, 1.7, 6785), yaw −0.058, pitch −0.038. For Value Village and 45 Sportsworld Drive use (12080, 45, 7030), yaw 0, pitch 0.278. The green, both ponds and the bend must line up. Value Village and both buildings at 45 Sportsworld Drive must be complete from above.
19. **Milestone 6, edge cases for season and water.** Patios must be stored on 30 April 2027 and set out on 1 May 2027 at 12:00. In January, set `pond('frozen')` and step on the ice. The ice must break, the depth must be 0.30 metres within 0.02, and the player must be able to walk out on every side. The tent must never appear.
20. **Milestone 7, player views.** Outside, use (11776.1, 1.7, 6593.8), yaw 0.377, pitch −0.110. Inside, use (11779.5, 1.7, 6515.3), yaw −0.477, pitch 0.100, after `interior-ready`. The curved glass must lead to the lobby, and the north ice sheet, boards and seats must be visible. Record how the real pads run if a photograph or plan can be found. Otherwise their direction stays in the gap list as inferred.
21. **Milestone 7, wide view.** Use (11880, 45, 6620), yaw 0.855, pitch 0.257. The two hall roofs and the lower south block must be complete. `pads()` must return two sheets of 60.96 by 25.91 metres, 34.0 metres apart within 0.1, each at least 3.00 metres inside the outline.
22. **Milestone 7, edge cases.** The arena must be open at 21:59 and closed at 22:00. With no skating item installed, both gates must stay shut. Then start the page with the small test feature that this milestone supplies, named `kitchener-arenas-and-pools`. It requires this item, calls `claim` for the arena's ice and draws its own. Only one arena and one set of ice may be drawn. A second `claim` must throw an error naming the part, and releasing the first must restore this item's ice.
23. **Milestone 8, player view.** Use (12109.0, 1.7, 6998.9), yaw −1.070, pitch 0, moved inside to the first clear floor if it is in the doorway. Rack aisles must be visible and stocked. Walk to the pharmacy near (12142.3, 6960.7) and back to the tills on a route at least 2.40 metres wide.
24. **Milestone 8, wide view.** Repeat the camera of check 2 at 17:30 with Pro Hockey Life ready. Its lit room must be visible through the bend. Inside, the sharpening counter must be reachable. Only one large interior may be live, within 448,000 triangles and 384 draws.
25. **Milestone 8, edge cases for loading and closing.** Delay Costco's interior by 10 seconds, approach from 80 metres and turn back. The request must be cancelled, and the texture bytes and draws in `counters()` must return to their earlier values. Then make it fail. New attempts must start 5 and 30 seconds after each failure, within 0.1. Start inside at 20:29 with the clock moving, then `skip` to 20:46. The exit must still work, and nobody may enter after 20:30.
26. **Milestone 9, player views.** Enter Dollar Tree, Pharmasave, Thrifty's, Pita Pit, Borealis, Nike, La-Z-Boy, Value Village, Moose Winooski's and McDonald's. Each must show its own kind of room and a counter that can be reached.
27. **Milestone 9, wide view.** Repeat the cameras of check 6 and the first camera of check 14 at 17:30. Every open unit must show a lit room, and no two neighbours may have the same layout.
28. **Milestone 9, edge case for closed rooms.** Try every inner door in the ten units of check 26. Each unproven room must be locked, impossible to see into and listed as a gap. Sixteen quick entries and exits at Pita Pit must leave no extra room in memory.
29. **Milestone 10, player view of an order.** Start at 12:15 with the clock moving, enough money and empty hands. Stand 1.50 metres from Pita Pit's counter and press E. `order-ready` must follow `order-paid` in 45.0 seconds, within 0.5, unless `food-service-orders` is installed. The balance must fall once by the price. At 1.70 metres no order may be offered. Repeat at the other six counters.
30. **Milestone 10, counters.** `counters` must return 1 on Wednesday 13 January 2027 at 6:00, 7 at 12:15 and 5 at 21:30. It must return 3 on Friday 15 January at 23:30: Moose Winooski's, Tandoori Zaika and McDonald's. It must return 2 on Saturday 16 January at 1:00.
31. **Milestone 10, wide view in rain.** Repeat both cameras of check 3 on Wednesday at 23:15 with `Rain`, once the open ground reads wet. Only McDonald's may have full sales light. Read it from `inspect`, because McDonald's is not in both pictures. Ground under the Costco canopy must read dry, with the page's terrain tile loaded.
32. **Milestone 10, edge cases for damage and saving.** Start at 12:15 with the clock moving. Break one Pita Pit pane with 20 points. Its neighbours must stay whole. Pay for an order before 12:15:15, save after 20 seconds and reload with `when` at 12:16. The pane must still be broken. The food must arrive once, with no second payment. `skip` to 10:30 the next day. The pane must be boarded. Skip another 24 hours. It must be whole.
33. **Milestone 10, detail.** From the cameras of checks 2, 11 and 14 (Building G, close), move straight back in 10 metre steps, ten times. At all 33 positions compare normal detail with forced full detail at the same time and seed. No colour channel of any pixel may differ by more than 1 of 255. Leave out a position inside a building and record it.
34. **Milestone 10, performance.** Milestone 1 first records this route on Ralph with an empty page, as the baseline. Then, with everything built, warm up for 10 seconds at 12:15. Walk the shop walk, move with the probe to Costco, enter and stay 60 seconds, three times. Report the frame times beside the baseline. The page must stay within 20 milliseconds at the 95th percentile, 50 milliseconds for any frame, 1,500 draws, 5,000,000 triangles and 2,048 MiB. This item registers its cost with `registerCost` and must stay within 240,000 triangles and 152 draws outside, 448,000 and 384 inside, and 24 MiB of its own textures. Those item budgets are chosen and not yet measured. Draw at most 20 people, or 14 with the phone settings. The project's limits are set for an M1 MacBook Air and, at 35 and 70 milliseconds, 1,200 draws, 4,000,000 triangles and 1,536 MiB, for a Pixel 7. Neither device is available, so record both as not tested. Ralph is faster and the page has no city, so a pass here does not prove either device or the whole game. Repeat in the normal game when the map reaches this site.
35. **Milestone 10, coverage.** Run `check.mjs coverage`. It must list 12 buildings, all 28 directory tenants with their state, 7 counters, 2 bridges and 2 pads. Every chosen or inferred height, width and position must appear as a gap. Nothing may be missing or drawn twice.

## Out of scope

- The bus terminal, park-and-ride and shelters belong to `sportsworld-station`.
- King Street, Sportsworld Drive, Highway 401, their signals and the roadworks belong to the street and highway items.
- Parking stalls, access rules and parking prices belong to `surface-parking-lots`. Pushing carts belongs to `push-wheeled-things`.
- Skating, hockey games, ice resurfacing and arena schedules belong to the sport items and `kitchener-arenas-and-pools`.
- Costco membership rules, detailed stock, pharmacy service and tire work belong to the store interior and job items. This item lets anyone walk in.
- The residential towers, hotels and stores listed as neighbours are not built here.
- Opening this area in the normal game needs the city map to grow by about 12 kilometres. That belongs to the map items.
