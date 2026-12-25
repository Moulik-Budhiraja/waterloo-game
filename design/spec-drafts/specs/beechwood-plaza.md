# Beechwood Plaza and Beechwood Centre

## Summary

The corner of Erb Street West and Fischer-Hallman Road North becomes a working shopping stop with five real buildings. Beechwood Centre has the Zehrs block with its shop wing at 450 Erb Street West, and the five-unit building at 440. Beechwood Plaza is the pair of brown-roofed buildings up the bank, holding TD at 460 Erb and the two-storey Beechwood Professional Centre. The Scotiabank at 12 Fischer-Hallman Road North stands alone across the road with its tall red corner. The player can shop, bank, eat and walk around the back lanes, and every tenant keeps its own posted hours. The site lies outside the map and the world boundary of today, so everything is built and checked on a stage first and installed when the map reaches it.

## References

"Aerial" and "lidar" below mean the first two sources, measured for this spec on 24 December 2026.

| Source | Date | What it shows and what to take |
|---|---|---|
| [Region of Waterloo aerials](https://gis.regionofwaterloo.ca/waimagery/rest/services/Imagery_2026/ImageServer) | 11 to 22 April 2026, 10 cm pixels. Earlier years back to 1985 from the same server | Roofs, parapet colours, canopies, stalls, islands, cart shelters, signs, arrows and the site's history. When exporting in degrees, one pixel covers different distances east and south, so convert each axis separately |
| [Ontario lidar surface model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DSM_LidarDerived/ImageServer) and [ground model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer) | Capture date not published. It shows 440 Erb, so it is later than the 2015 aerial | Heights (surface minus ground) and ground elevations, in 0.5 m cells |
| [OpenStreetMap, 450 Erb](https://www.openstreetmap.org/way/88436222), [440 Erb](https://www.openstreetmap.org/way/827957154), [Scotiabank](https://www.openstreetmap.org/way/251863710), [TD](https://www.openstreetmap.org/way/202763354) and [Professional Centre](https://www.openstreetmap.org/way/202763355) | Snapshot of 12 December 2026 | Footprints, tenant points, lanes, crossings, bus stops, bike racks and some hours |
| [Choice Properties, 450 Erb Street W](https://www.choicereit.ca/properties/450-erb-street-w/) | Search summary, 24 December 2026. The page itself returned no details | About 430 stalls, 13 stores, and leased areas: Zehrs 70,682 sq ft, GoodLife 12,698, Dollarama 10,351, Pet Valu 3,400, Kam Yin 1,875 and Meridian 1,400 |
| [Kam Yin](https://kamyin.ca) | Read 24 December 2026 | Eat-in and takeout. Tuesday 11:00 to 21:00, other days 11:00 to 22:00 |
| [Dollarama](https://www.dollarama.com) and [Pizza Pizza](https://www.pizzapizza.ca) store pages | Read 24 December 2026 | Hours and services for these branches |
| [Region of Waterloo, Erb Street](https://www.regionofwaterloo.ca/en/living-here/erb-street-waterloo.aspx) | Work done 2021 to 2022 | Erb Street widened to four lanes. Use the present road |

LoopNet gives the Professional Centre as 10,988 sq ft on two storeys, built in 1993, with 36 stalls. That, and the hours marked "listing" below, came from search summaries. **No dated ground-level photograph of any façade was found.** Wall materials, wall colours, window divisions, door positions and sign faces are therefore inferred.

## Player experience

The player comes in from Fischer-Hallman past a tall tenant sign and sees a wide lot. Zehrs closes the north side. Its raised front stands well above the older roof beside it, with a long white steel canopy at its foot. A low wing turns south toward Erb Street behind a yellow fire-route line. Curved cart shelters stand among the cars, and striped crossings lead to the two Zehrs doors.

At the south end of the wing, the dentist, Pizza Pizza and Kam Yin turn the corner to face their own short row of parking. West of there, steps climb about four metres to the TD and the Professional Centre. Across the lot by Erb, 440 has a pale flat roof with a dark raised end. Beyond Fischer-Hallman, the red Scotiabank corner shows above the traffic.

Behind Zehrs are a dock with trailers, dumpsters, a retaining wall and a one-way lane. Late on a Thursday evening only Fit4Less and Pizza Pizza are open.

A good version is recognisable from its shape alone: the step in the Zehrs roof, the low wing, the hill, the red tower. Closed shops are dark and locked, with their hours on the door. A bad version is one long plaza at one height, invents tenant decoration, or shows nothing behind its windows. This landmark adds no new control.

## Behaviour and numbers

### 1. Names, scope and ownership

Beechwood Centre means 450 and 440 Erb. Beechwood Plaza means the TD and the Professional Centre. Some listings call the Zehrs site "Beechwood Plaza", so keep that as a search alias and never print it on the Centre's signs. Scotiabank belongs to this item but to neither property.

The other buildings beside Scotiabank stay with their generic owners. This item owns the five building shells, the landmark plan, the site signs, the cart shelters and the bank between the two properties. It provides surveyed lot data to `surface-parking-lots`, which owns the lots once it exists.

### 2. Coordinates and levels

Map coordinates are metres east and south: `x = (longitude + 80.542) × 80920` and `z = (43.47 − latitude) × 111110`.

The site also has a stage frame, used until the map cells exist: `stage x = x + 1060`, `stage z = z − 1930` and `stage y = elevation − 351.50 m`. When the site is installed, the terrain owner's height replaces the last rule. One vertical offset is applied to all five buildings, so their relative levels never change.

| Place | Ground elevation, lidar | Finished floor | Floor in stage y |
|---|---:|---:|---:|
| Zehrs | 351.2 to 351.3 m at the front | 351.40 m | −0.10 m |
| Wing | 351.7 to 351.8 m at the front | 351.80 m | 0.30 m |
| 440 Erb | 352.0 to 352.2 m | 352.25 m | 0.75 m |
| Scotiabank | 349.7 to 349.9 m | 349.95 m | −1.55 m |
| TD | 356.4 to 356.7 m on the lot side | 356.75 m | 5.25 m |
| Professional Centre | 355.9 to 356.6 m on the lot side | 356.65 m | 5.15 m |

Floors are chosen at 0.05 to 0.20 m above the ground at the door, with a short ramp of at most 1:20 to every public door. Ground on the Erb side of TD is 357.7 m and beside the Professional Centre it is 358.2 m. Those walls stand 0.95 m and 1.55 m deep in the slope, with no Erb-side door.

### 3. 450 Erb: outline and heights

Use the OpenStreetMap outline of 9,749 m². Corners in map metres, in order:

`(-1124.8,1978.1) (-1095.3,1963.9) (-1133.4,1884.8) (-1126,1881.3) (-1122.7,1888) (-1092.3,1873.4) (-1093.2,1871.4) (-1089.6,1869.6) (-1088.6,1871.6) (-1066.7,1861.1) (-1067.7,1859.1) (-1058.5,1854.7) (-1060.7,1850.2) (-1055.6,1847.7) (-1078.7,1799.9) (-1099.9,1810.1) (-1102.2,1805.3) (-1111.8,1809.9) (-1110.8,1812.1) (-1120.5,1816.8) (-1117.1,1824) (-1153.6,1841.5) (-1155.1,1838.4) (-1164,1842.7) (-1167,1836.3) (-1178.8,1842) (-1182,1849.1) (-1179.6,1854) (-1186.4,1857.3) (-1165.6,1900.3) (-1163,1899)`

The Zehrs front is measured by `s`, which starts at (−1122.7, 1888) and runs along (0.9015, −0.4328). The wing front is measured by `w`, which starts at (−1133.4, 1884.8) and runs along (0.4339, 0.9009) for 87.8 m. Every height below is above the ground at that front, 351.25 m for Zehrs and 351.70 m for the wing.

| Part | Extent | Height |
|---|---|---:|
| Low front block | `s` 0 to 33.7 m, 7.0 m deep | Roof 4.95 m |
| Old Zehrs roof, west | Behind the low block | Roof 5.75 m, front parapet 6.60 m |
| New Zehrs block, east | `s` 34 m to the east wall | Roof 7.00 m |
| Raised front | `s` 34 to 66 m, returning north along the join | Top 8.90 m |
| Main canopy | `s` 38 to 62 m, 2.0 m deep | Top 5.00 m |
| East door canopy | 5.2 m wide and 5.5 m deep, centred near (−1061, 1853) | Top 4.95 m |
| Wing | All of the wing | Roof 4.40 m, fascia top 4.80 m |
| Wing cross wall | `w` 38.5 m, starting 2 m behind the front | Top 5.30 m |

The old and new Zehrs roofs meet along an orange-red parapet that steps once near the front, as the aerial shows. The ground falls to about 349.6 m at the dock, so the rear walls are up to 8.6 m tall.

Build the low front block as an enclosed part of the shop, inferred because the map includes it in the building.

### 4. 450 Erb: units

The leased areas, the roof and the map points agree on this order.

| Unit | Position | Shell area | Check |
|---|---|---:|---|
| Zehrs | All of the main block | About 6,625 m² | Lease 6,567 m², within 1 percent |
| Fit4Less | `w` 0 to 38.5 m, 32.7 m deep | 1,259 m² | Lease 1,180 m². 1,259 ÷ 1,180 = 1.07 |
| Dollarama | `w` 38.5 to 70.1 m, 32.7 m deep | 1,033 m² | Lease 962 m². 1,033 ÷ 962 = 1.07 |
| Small units | `w` 70.1 to 87.8 m, facing south | 579 m² | The white fascia begins 17.7 m from the corner in the aerial, and 87.8 − 17.7 = 70.1 m |

The small units divide the 32.7 m south end. Distances run west from the corner at (−1095.3, 1963.9), and all three units are 17.7 m deep.

| Unit | Along the south end | Reason |
|---|---|---|
| Munjal Carere Dental | 0 to 12.8 m | Its map point is at 8.0 m |
| Pizza Pizza | 12.8 to 22.2 m | Its map point is at 17.6 m. The line at 12.8 m is midway between the two points |
| Kam Yin | 22.2 to 32.7 m | Lease 174 m² × 1.07 ÷ 17.7 m = 10.5 m wide. Its map point is at 25.2 m |

These positions are derived. That the three units open to the south is inferred from the white fascia, the walk and the eleven or so stalls there.

### 5. 450 Erb: fronts

Every value in this section is chosen unless it repeats a measurement above.

- **Zehrs doors.** There are two public entrances, inferred because striped crossings end at both. The west entrance is centred at `s` 39.5 m, beside the mapped bike rack. The east entrance is under the east canopy. Each has an outer and an inner `sensor` sliding pair, separated by a 3.00 m deep cart vestibule, a common grocery arrangement. The door family makes that pair in one size only: a wall opening of exactly 2.00 × 2.284 m, with at least 1.02 m of plain wall on each side for the panels.
- **Zehrs glass.** Between `s` 42 and 62 m the wall has glazing from 0.60 to 3.00 m high under the canopy, in 1.50 m panes. The low block has high windows from 2.20 to 3.20 m and solid wall below, because checkout and service rooms usually back onto such a front.
- **Fit4Less.** Glazing fills `w` 6 to 32 m from 0.15 to 3.00 m high. One `lobby` pair is centred at `w` 19 m in an opening 2.00 × 2.284 m. That stock allows 1.80 to 2.40 m wide pairs.
- **Dollarama.** Glazing fills `w` 43 to 66 m from 0.45 to 3.00 m high. One `sensor` sliding pair is centred at `w` 54 m, in the same 2.00 × 2.284 m opening as Zehrs.
- **Small units.** Each has one `shop` door in an opening 1.10 × 2.284 m, and glass from 0.45 to 2.70 m across its front, less 0.60 m of wall at each unit line.
- **Walk.** The wing walk is 2.40 m wide with a 0.15 m curb. The wing has no canopy, because lidar finds none beyond 1.5 m from the wall.
- **Rear.** Each unit has one `service` steel door, whose only stock opening is 1.00 × 2.144 m. The dock behind Zehrs has two `rolling` doors, 2.44 m wide and 2.1336 m high, the only height that family makes. Each needs 0.48 m clear above it and 0.56 m behind it. A taller dock door must first be added by `exterior-door-family`. The dock has a floor 1.20 m above the pad at 349.55 m. The receiving floor is thus 350.75 m. It is 0.65 m below the shop floor, joined by a 1:12 ramp 7.80 m long.

### 6. 440 Erb

The building is 44.8 × 16.05 m. The corners are (−981, 1930.5), (−973.9, 1944.9), (−1014.1, 1964.6) and (−1021.2, 1950.3). Position `e` runs east from (−1021.2, 1950.3) along (0.898, −0.440) on the lot side. Heights are above 352.10 m.

- The main roof is at 5.40 m and its parapet at 5.90 m.
- A dark raised parapet 7.05 m high wraps the east end from `e` 30.5 to 44.8 m on both long faces.
- A canopy 3.80 m high and 0.90 m deep runs `e` 6.3 to 22.5 m on the Erb face. The lot face has the same canopy above each door, 2.40 m wide, a chosen width.
- Six pale rooftop units, each 1.5 × 2.0 × 1.2 m, stand in a line along the middle.

| Unit | `e` | Basis |
|---|---|---|
| Pet Valu | 0 to 19.7 m | 316 m² ÷ 16.05 m |
| Sketchley Cleaners | 19.7 to 25.4 m | Midway between map points |
| Canna Cabana, unit 124 | 25.4 to 31.0 m | Midway between map points |
| First Choice Haircutters | 31.0 to 36.7 m | Remaining width |
| Meridian Credit Union | 36.7 to 44.8 m | 130 m² ÷ 16.05 m = 8.1 m |

Public doors face the lot, inferred from the stalls there. The Erb face has windows and locked secondary doors, one per unit. The map still lists tripcentral.ca in the third bay, but listings call it closed. That Canna Cabana took this bay is inferred.

### 7. Scotiabank

Use the mapped outline of 627 m²: `(-958.9,1773.8) (-972.1,1782.7) (-974.9,1778.7) (-979.9,1782.1) (-976.9,1786.6) (-980,1788.7) (-967.3,1807.4) (-945.9,1792.9)`. The bump on the northwest side is the drive-through canopy, so build it as an open canopy. Heights are above 349.80 m.

- The roof is brown at 5.70 m, and a white parapet reaches 6.80 m.
- The red tower at the south corner is 4.7 × 2.8 m in plan and 11.20 m high.
- The drive-through canopy is 6.8 × 3.6 m. Its top is at 4.25 m and its underside at 3.20 m, a chosen clearance that passes a delivery van.
- A white glass canopy 17.7 m long and 1.5 m deep runs along the southeast face. A second, 12.9 m long and 1.0 m deep, runs along the southwest face. Their underside is 3.00 m, chosen.
- The main door is at the foot of the tower, facing the corner. It is a `lobby` pair in a 2.00 × 2.284 m opening, inferred from the paths that meet there.
- Traffic runs one way around the building in the direction of the painted arrows. The lane passes the drive-through machine on the driver's left.

### 8. TD and the Professional Centre

**TD** is 25.0 × 13.7 m, one storey, with corners (−1191.5, 2032.4), (−1185.6, 2044.8), (−1163, 2034) and (−1168.9, 2021.6). It has a reddish-brown shingle hip roof with small gables on both long sides. Eaves are 4.10 m and the ridge 8.90 m above 356.60 m. The rise is 4.80 m over 6.85 m, a slope of 35.0°. The public door is in the middle of the lot side, inferred, a `lobby` pair in a 2.00 × 2.284 m opening.

**TD drive-up machine.** The map places a drive-through bank machine in the lot at (−1174.3, 1993.9), and the aerial shows arrows circling an island there. No canopy is visible. Build one freestanding machine 0.90 × 0.90 × 2.10 m on a 0.15 m curb, with chosen dimensions, facing the driver's side of the arrowed lane.

**The Professional Centre** is 18.0 × 29.4 m, with corners (−1206, 2053.5), (−1189.7, 2045.7), (−1202.4, 2019.2) and (−1218.7, 2027). It has **two storeys**, although the landmark register says one. Eaves are 6.70 m and the ridge 9.70 m above 356.30 m. The rise is 3.00 m over 9.00 m, a slope of 18.4°. The main door is centred on the east face, along the paved walk between the buildings, inferred, a `lobby` pair in a 2.00 × 2.284 m opening. Inside are a lobby, a stair and one lift. Windows are 1.20 × 1.50 m at 3.00 m centres on both floors, chosen for a 1993 office.

### 9. Lot, bank and site parts

- **Stalls.** Trace every painted stall from the 2026 aerial into `lot.json`. The owner's figure is about 430 for the Centre, so a trace of 400 to 440 is accepted, and the builder records it. The Centre has yellow lines and a stall pitch of about 2.7 m. Scotiabank has white lines.
- **Drives.** The Centre has entrances from Fischer-Hallman at (−1052, 1775) and (−1022, 1822) and from Erb at (−1015, 1988), with a link to Beechwood Place near (−1148, 2008). The rear lane runs from (−1072, 1788) through (−1196, 1848) to (−1132, 1977).
- **Crossings.** Two yellow striped crossings centre on (−1091.5, 1879.8) and (−1056, 1863). The yellow fire route follows the whole wing curb.
- **Cart shelters.** Five curved grey shelters stand at (−1092.6, 1902.5), (−1068.9, 1912), (−1042.8, 1878.6), (−1032.9, 1931) and (−1021.2, 1888.5). The first three are 9.0 m long, the fourth 5.5 m, and the fifth, cut off in the crop, is taken as 5.5 m. All are 2.4 m deep and 2.5 m high, chosen.
- **Lot lamps.** Poles are 10.1 m high with two heads, measured at two of them. Known poles are at (−1027.1, 1910.8), (−1010.4, 1928.9), (−1078.6, 1936.6), (−1055.3, 1983) and (−1092, 1900). Trace the rest from the aerial.
- **Site signs.** By lidar, the Erb sign at (−1034.7, 1970.5) is 7.1 m high and the Fischer-Hallman sign at (−1030.1, 1837.5) 7.2 m. The red Scotiabank sign at (−994.5, 1796) is 7.5 m and the TD sign at (−1157.5, 2032) 6.5 m.
- **Bank and steps.** Ground rises from 352.0 m at (−1141, 1982) to 355.8 m at (−1149, 1986). That is 3.8 m in 8.9 m. Build 24 risers of 0.160 m, because 24 × 0.160 = 3.84 m. Use 0.30 m treads and one 1.50 m landing after the twelfth riser. The run is 22 × 0.30 + 1.50 = 8.10 m. A second mapped stair, between TD and the Professional Centre at (−1185.5, 2049.4), climbs **up** toward the Erb sidewalk. Lidar ground is 356.76 m at (−1186.5, 2046) and 358.55 m at (−1183.5, 2053). Build 11 risers of 0.163 m, because 11 × 0.163 = 1.79 m, with a run of 10 × 0.30 = 3.00 m and sloped paving for the rest. Both have a handrail on each side at 0.92 m.
- **Garden area.** From 24 April to 31 July, a white tent of 10 × 20 m stands east of Zehrs, centred on (−1060, 1810), with its long side parallel to the Zehrs east wall. Its southern 6 m is green, as in the 2022 and 2024 aerials. The April 2026 aerial shows about 40 pallets of bagged goods instead. From 1 April to 31 July, place 40 wrapped pallets of 1.0 × 1.2 × 1.0 m in a strip 23 × 4.5 m centred on (−1052, 1807). The dates are chosen. Outside them the stalls are free.

### 10. Tenants and hours

Times are local and half-open, so a shop that closes at 23:00 is closed at 23:00:00.

| Tenant | Hours | Source |
|---|---|---|
| Zehrs | Daily 07:00 to 22:00 | OpenStreetMap |
| Zehrs pharmacy | Mon to Fri 09:00 to 20:00, Sat 09:00 to 17:00, Sun 10:00 to 16:00 | Listing, 23 March 2026 |
| Fit4Less | Mon 05:00 to 24:00, Tue to Thu 24 hours, Fri to 22:00, Sat and Sun 07:00 to 19:00 | Listing, December 2026 |
| Dollarama | Mon to Sat 08:00 to 21:00, Sun 08:00 to 20:00 | Its own page |
| Pizza Pizza | Sun to Thu 11:00 to 24:00, Fri and Sat 11:00 to 02:00 | Its own page, with Thursday from a listing |
| Kam Yin | Tue 11:00 to 21:00, other days 11:00 to 22:00 | Its own page |
| Munjal Carere Dental | Mon, Tue and Thu 08:30 to 17:00, Wed 13:00 to 21:00, Fri 08:30 to 12:00 | Listing |
| Pet Valu | Mon to Fri 09:00 to 21:00, Sat 09:00 to 18:00, Sun 10:00 to 18:00 | OpenStreetMap |
| Sketchley | Mon to Fri 08:30 to 18:30, Sat 09:00 to 14:00 | Listing |
| Canna Cabana | Daily 09:00 to 23:00 | Listing |
| First Choice | Mon to Fri 09:00 to 19:00, Sat 09:00 to 17:00, Sun 11:00 to 16:00 | Listing |
| Meridian | Mon to Wed and Fri 09:30 to 17:00, Thu 09:30 to 19:00, Sat 09:30 to 15:00 | Listing |
| TD | Mon to Fri 09:00 to 18:00, Sat 09:00 to 16:00 | Listing. Another gives 08:00 to 20:00 |
| Waterloo Family Dental, unit 102 | Mon and Tue 08:00 to 19:00, Wed and Fri 08:00 to 17:00, Thu 08:00 to 20:00 | Listing |
| Scotiabank | Mon to Wed and Fri 09:30 to 16:30, Thu 09:30 to 18:00 | OpenStreetMap |

A business's own page wins over a dated listing, a dated listing over OpenStreetMap, and OpenStreetMap over an undated listing. The upper floor of the Professional Centre has Beechwood Family Wellness in suite 201, The Rivers Osteopathy and Stonebridge Psychological Services. No hours were found for them. Their doors show the name and "By appointment", stay closed and never claim an opening time.

The register stores hours as seven lists of `[start, end]` minutes, Sunday first. A closing time after midnight runs past 1440, so Pizza Pizza's Friday is `[660, 1560]`.

On statutory holidays, use the exceptions that the hours source publishes. If it publishes none, the shop follows its normal week and its record says `holiday-unknown`.

### 11. Interiors

No floor plan or dated interior photograph was found, so every interior layout is inferred. `shop-layout-generator` and the interior items below fill the rooms with a general layout of the right trade, marked `inferred-layout`. Do not copy another branch's plan.

| Room | Provider | Fixed facts |
|---|---|---|
| Zehrs | `supermarket-and-grocer-interiors` | Two entrances, staffed and self-checkouts, service desk, bakery, produce, pharmacy. Sushi, bank and phone counters come from a 2021 listing, so leave them out unless a later source confirms them |
| Dollarama | `variety-and-dollar-store-interiors` | One entrance, tills by the door |
| Fit4Less | `gym-equipment` | Desk at the door, cardio by the glass, weights behind, changing rooms at the back |
| Munjal Carere, Waterloo Family Dental | `clinic-and-dental-office-interiors` | Reception at the door, treatment rooms closed to the public |
| TD, Scotiabank, Meridian | `bank-branch-interiors` | Teller line, offices, machine lobby, closed secure rooms |
| Pizza Pizza, Kam Yin | `restaurant-seating` with `shop-layout-generator` | Counter, eat-in tables, kitchen behind |
| Sketchley | `service-shop-interiors` | `dry-cleaner` recipe |
| Canna Cabana | `liquor-beer-and-cannabis-stores` | `cannabis` profile, covered glass, ID check |
| Pet Valu, First Choice | `shop-layout-generator` | Shelves and till, and cutting chairs with a desk |
| Upper offices | `landmark-interior-standard` | Lobby, stair, corridor and closed suite doors only |

All public routes are at least 1.20 m wide and public doors at least 0.85 m clear. Units of the same building never connect, because no source shows a link.

### 12. Night lighting

Values are chosen. A lot lamp head gives 1,000 candela straight down at 4000 K. Two heads at 10.1 m give `2 × 1,000 ÷ 10.1² = 19.6 lux` below the pole, a normal bright retail lot. Give each head a range of 40 m. The night-light system fades light to nothing at its range, `candela × (1 − (d ÷ range)⁴) ÷ d²`, so the reading becomes `19.6 × (1 − (10.1 ÷ 40)⁴) = 19.5 lux`. Shop signs and canopy lights are at 3500 to 4000 K, and each canopy light is 250 candela. Rear wall lights are 400 candela, spaced 15 m.

Lot lamps and rear lights use `gate: 'automatic'`, the dusk gate. The night-light system does not know shop hours, so signs and rooms use `gate: 'owner'` and this item patches `enabled` at the times below. Shop signs turn off 30 minutes after closing. Bank machines and the two site signs stay lit all night. Room lights turn off 20 minutes after closing, except one 60 candela safety light by each door.

## States and edge cases

**Installation.** The site is `offline`, `waiting-for-map`, `loading`, `ready`, `failed` or `removed`. Today it is `waiting-for-map`. It needs the 256 m tiles `-5_6`, `-5_7`, `-5_8`, `-4_6`, `-4_7` and `-4_8`. The buildings stand on four of them, and the lots and approach roads reach the others. A building is not drawn in the shipped map until its terrain, roads and whole shell are ready.

New tiles alone are not enough. `insideWorld` in `src/geo.ts` allows only 1,300 m around (−21.24, 30.51), and streaming refuses anywhere beyond it. The site is about 2.1 km away. The streaming header also fixes the city width at 1,825 m, ground cover at ±1,792 m and chart sheets at ±2,048 m, while the Professional Centre reaches z 2053.5. The map owners must extend all of these and supply every page of the 5 × 5 to 6 × 6 block loaded around the player, even if some are `covered: false`.

**Failed and late loads.** Each building is staged as a whole. If one part fails, release the building's staged parts, keep what was there before and retry once after 2 seconds. A second failure leaves the building `failed` with its reason and does not affect the other four.

If this item's streaming `stage` rejects or its `publish` throws, the whole arrival fails for every layer, and a slow `stage` delays every arrival. So `stage` catches its own errors, returns an empty batch, marks the building `failed` and retries outside the streaming ticket. Every start has a generation number. A result from an older generation is released without being shown. Stopping cancels pending loads, then removes signs, lights, damage parts, collision and models in that order. Starting again gives the same part keys.

**Missing interior provider.** The shell still ships. The room shows an entrance zone 3.00 m deep behind the glass, with a floor, ceiling, side walls, a counter and a closed partition. The door is locked and the unit's state is `interior-waiting`. A shop that is open by its hours shows a printed "Closed for renovation" notice.

**Closing.** Doors stop admitting people at closing time. Anyone inside can always leave. Staff wait for them, and the lights follow section 12. If the clock jumps past several openings, apply only the final state.

**Tenant changes.** If a survey or `commercial-unit-tenancy` changes a tenant, replace the sign face, hours and interior request together. The shell, its damage and its part keys stay. If the unit is occupied by the player, wait until they leave.

**Damage.** Glass, sign faces, canopy posts, cart shelters, lamp poles and the handrails can break. Walls take marks but do not collapse. Broken parts survive a reload through the damage model, which keeps a part's condition by key even while the part is not registered. Losing a canopy post drops only the canopy section next to it.

`registerPart` takes a definition with `key`, `owner`, `kind`, `profile` and `source`. Use kind `glass` for panes and `fixture` for the rest, with profile `tempered`, `steel`, `plastic` or `metal`. An unknown profile must fail this item's validator. Walls use kind `wall`, profile `masonry` and `removable: false`. `registerPart` throws while a damage event is being delivered, so queue any part change for the next `update`.

**Collisions.** A car that hits a lamp pole, shelter or sign takes damage and stops or turns by the vehicle's own rules. The part takes the same contact once.

The player collides only with barrier grids such as `physics.outdoor`. Cars also collide with solver bodies. Each breakable post, pole, shelter and sign therefore needs both:

1. An `outdoor` barrier for the player, hidden from the solver with `replaceWorld(id)`. Leave off the `placement` and `owner` keys, which would register it as removable furniture or masonry.
2. A static body from `registerBody`. Pass its `handle` and `part` to the damage model's `registerPart`, so a car's contact reaches that part directly.

When a part breaks, remove both in the same `update`. Curbs, walls and the bank are fixed. Cart shelters block vehicles but have an open end for people and carts.

**Weather.** The main canopy, the east door canopy, the Scotiabank canopies and the cart shelters keep rain and snow off the ground beneath them. The wing walk gets wet, because it has no canopy. `environment-state` finds cover only from meshes under the terrain, architecture and site groups, so the models must sit under the architecture group, on the stage too. No code calls a landmark's `shelter` function today, so it serves only checks and later items. Snow lies on flat and hipped roofs. Ploughed piles stay out of doors, crossings, the fire route, stairs, accessible stalls and shelter openings.

**Garden area.** At a season change, wait until no person or vehicle is inside the tent or pallet area. Check again every 60 seconds. If a car is still there after 24 hours, skip the pallets on that stall. The tent waits until its whole area is free.

**Persistence.** Only damage is saved, by the damage model. No existing save holds a last applied season, so work out the season from the game date at each start. Hours, layouts and placement are rebuilt from data.

## Interfaces

### What exists today

The game has no code or model for this place, and `campus.json` has no building, road or lot here. Keep the 17 landmark-register records and that register's placement cells, which exist for every tile except `-4_8`. No existing caller, test or saved value refers to these buildings.

The register needs these corrections through its own source files in `tools/things/landmark-register/`, made by that item's import process:

- `site-node-308704663` reads "Munial Carere Dental" and should read "Munjal Carere Dental".
- Fit4Less has category and service `grounds` and is open 24 hours every day. It needs a gym category and section 10's hours.
- Two records are named "TD Canada Trust". 308706797 is the building. 308706710, on way 239952146, is probably the drive-up machine and should say so.
- The Zehrs pharmacy and the three upper suites have no record and need one each.
- `site-way-251863710` is separate, so it keeps no parent.
- The Professional Centre, 308708516, has two storeys, not one.
- TD's street number is 460.
- The tripcentral.ca record closes and a Canna Cabana record takes over.
- Section 10's hours replace the placeholders.

Until those land, `plan.json` holds the corrected values in an `overrides` list with their sources, and this item's views use them. Every other system, such as the map, still reads the uncorrected register, which is frozen while the game runs. Milestone 6 is not complete until the corrections are imported. The register remains the owner of place identity.

### Files

Runtime code goes in `src/things/beechwood-plaza/`. Survey data, Blender sources and checks go in `tools/things/beechwood-plaza/`, and exports in `public/assets/things/beechwood-plaza/`. The survey files are `plan.json`, `lot.json`, `stage-ground.json` and `evidence.json`. Every inferred value has a row in `evidence.json` with its field, basis and `inferred: true`.

### Provided

```ts
interface BeechwoodPlaza {
  plan(): Readonly<SitePlan>                       // buildings, units, doors, levels, evidence
  building(id: BuildingId): BuildingView           // state, reason, generation, parts
  unit(key: string): UnitView | undefined          // outline, front, threshold, tenant, hours
  station(role: 'dock'|'refuse'|'corral'|'garden'|'driveup', index: number): Pose | undefined
  zones(kind: 'fire'|'crossing'|'stair'|'ramp'|'lane'|'garden'): readonly Zone[]
  shelter(x: number, y: number, z: number): number // 0 covered, 1 open
  on(listener: (event: SiteEvent) => void): () => void
}
type BuildingId = 'zehrs-wing'|'erb-440'|'scotiabank'|'td'|'professional-centre'
```

Unit keys are `beechwood/<building>/<unit>`, such as `beechwood/zehrs-wing/kam-yin`, and never change with the tenant. An unknown key returns undefined. An unknown role or kind throws with its name. Events are `ready`, `failed`, `removed`, `tenantChanged`, `partBroken` and `seasonChanged`, each with building, generation and reason. They are sent after the change is complete, and an error in one listener does not stop the others.

No wishlist item currently depends on this one.

### Used

One missing ID in `requires`, or an error in `setup`, stops every feature and the map. An uncaught `update` error releases this feature and its dependents for the session. List only modules that have code. `ctx.get(id)` works only for a listed ID that defines a service, so import the asset pipeline's functions from `src/things/asset-pipeline/index.ts`. Catch this item's own setup and update errors and mark the affected building `failed`.

| Dependency | Use | If it has no code yet |
|---|---|---|
| `landmark-register` | `forItem('beechwood-plaza')`, `get`, `children`, `near`, `status` | Built |
| `asset-pipeline` | `asset.mjs build`, `check` and `review`, each with `--out` naming a folder outside the source folder. `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor` | Built |
| `material-library` | `describe` and `bind` | Built |
| `level-of-detail` | `registerPart`, `changePart`, `registerOpening`, `selection` | Built |
| `world-streaming` | `register({id, layer, stage})`. `stage(page, signal, local)` returns `publish`, `rollback`, `snapshot` and `dispose` for one page | Built, without these map cells or a function that lists tiles |
| `damage-model`, `physics-and-ragdoll` | `registerPart` for the breakable parts, with bodies from `registerBody` | Built |
| `exterior-door-family`, `door-handling` | `bind(owner, revision, cuts)`, `schedule(key, locked)` and `read(key)`, in the stock sizes of section 5 | Built |
| `night-light-rendering` | `register('beechwood-plaza')`, then `replace(revision, records)` and `patch(revision, upserts, removedIds)`. Each revision must be higher than the last. Give each lamp candela, range, gate and evidence | Built |
| `strip-plaza-buildings` | `override(id, 'beechwood-plaza', revision, patch)` for the plans covering 450 and 440 Erb | Build from `plan.json`. When the module lands, claim both plans so it draws neither |
| `landmark-interior-standard` | The Professional Centre lobby, corridor and evidence classes | Use its written rules and `interior-shell-kit` |
| `shop-layout-generator` | `prepare`, `publish`, `release` and `validate`. This item supplies outlines, thresholds and doors | Use the locked entrance zone described above |
| Interior items in section 11 | Grocery and variety stores: `propose`, then `bind`. Banks: `recipe(unit)`. Service shops: `recipe(trade, unit)`. Clinics: `current(unit)` | Same entrance zone |
| `surface-parking-lots` | Receives `lot.json` | Until it lands, draw the traced lines, islands and curbs. |
| `storefront-kit`, `business-signage-family`, `commercial-unit-tenancy` | Glazing, sign mounts and tenant records | Plain frames, this item's own printed faces and `plan.json` |

**Printed faces.** `sign-face-generator` has a fixed catalogue of road, campus and park signs, and `room-plates` prints campus rooms only. Neither can print a tenant name, so this item bakes its tenant faces, site signs, suite plates and notices into its own atlas. It hands the tenant faces over when `business-signage-family` lands.

**Who decides.** This item's outline, unit lines, heights and door positions win over the generated strip plan. The register wins on identity, and on hours once corrected. The terrain owner wins on ground height. The door owner decides whether a door opens, from the unit's opening state.

If `strip-plaza-buildings` returns `stale`, read the new revision and try once more. If it returns `owned`, draw nothing there and report the other owner.

## Coverage

This is one place in Waterloo with one instance of each building.

450 Erb (6 units) and TD (1) stand on tile `-5_7`, and 440 Erb (5) on `-4_7`. Scotiabank (1) touches `-4_6` and `-4_7`. The Professional Centre, with one clinic and three upper suites, touches `-5_7` and `-5_8`. That makes `6 + 5 + 1 + 1 + 4 = 17` units. Fourteen have posted hours and three do not. Two properties cover 35,434 m² and 5,347 m² by their mapped outlines, plus the Scotiabank lot. There are 5 cart shelters, 4 tall signs, 2 stairs and 2 drive-up machines, one for TD and one for Scotiabank.

Tile membership is worked out from 256 m squares, so a building can cross a tile edge. World streaming disposes a page's batch when that page leaves, so no single tile can own such a building. Count references instead, as `LocalScene.members` does. The building loads with the first of its pages, each later page adds one reference, and it is released when the last of its pages is disposed.

## Art direction

**Silhouette.** The step from the 4.80 m wing to the 6.60 m old roof and the 8.90 m raised front must be readable from Fischer-Hallman.

**Materials.** Colours marked A are seen from above in the aerial. The others are inferred. The library has ten families: concrete, brick, asphalt, pavers, glass, metals, wood, fabric, plastics and vegetation. It has no stucco, shingle, membrane or panel, so use tinted asphalt for shingles and membrane, metals for steel and light panels, and plastics for polycarbonate.

| Part | Material library family and colour |
|---|---|
| Zehrs raised front | Tinted concrete as stucco, warm buff `#C9B79C`. Orange-red metal cap `#C8683E`, A |
| Old Zehrs front and low block | Brick, brown `#8A6A55`. White metal cap `#E6E6E2`, A |
| Wing | Brick, brown `#8A6A55`. White fascia `#E6E6E2` around the three small units, A. Olive edge `#9A9A62` along Dollarama, A |
| Zehrs canopies and cart shelters | White painted steel, A, and grey curved polycarbonate `#8E9A98`, A |
| 440 Erb | Tinted concrete as light stone `#BDB8AE`. Dark grey raised end `#55565A`, A |
| Scotiabank | Light panel `#D8D6D0`, red tower `#D9503F`, A. Brown roof, A |
| TD and Professional Centre | Brick, red-brown `#8B5A48`. Reddish-brown shingles `#7B5145`, A |
| Flat roofs | Dark membrane `#5A554F` on 450 and pale grey `#B4BCBC` on 440, A |

The sampled aerial colours include April sunlight, so they set hue only. A dated ground photograph, when found, replaces any inferred value and its evidence row.

**Detail and wear.** Use 20 percent clean, 65 percent used and 15 percent worn surfaces, as the material library sets. Put rust at pole bases and dock guards, tyre marks on curbs, salt stains up to 0.30 m on walls beside walks and cracks in the Scotiabank asphalt, as in the aerial. Brick courses run through unit lines. Glass has real frames 0.05 m wide and a visible sill.

**Text.** Print tenant names on real sign faces with depth. Letters are 0.60 m high for Zehrs, 0.45 m for Fit4Less and Dollarama and 0.35 m for small units, all chosen. With no photograph, set names in a plain typeface in the tenant's usual colour and mark the face inferred. Door hours are printed on a 0.20 × 0.30 m vinyl notice. Address numbers are 0.15 m high. Site signs list only tenants present in the plan.

**Budgets.** Each section stays below the asset pipeline's limit of 32,000 triangles and 16 draws. Full detail uses 4 sections of 15,000 triangles for Zehrs, 3 of 15,000 for the wing, 3 of 12,000 for 440 Erb, 2 of 17,500 for Scotiabank, 1 of 18,000 for TD and 1 of 22,000 for the Professional Centre. The total is 216,000 triangles in 14 sections. At 12 draws each, that is 168 draws. Level 1 is a quarter, 54,000 triangles, and level 2 a sixteenth, 13,500. Shelters, signs, lamps, racks and bins add at most 45,000 triangles and 40 draws. The worst exterior view, with everything at full detail, is therefore `216,000 + 45,000 = 261,000` triangles and `168 + 40 = 208` draws.

Interiors may use 250,000 triangles and 150 draws for Zehrs, 120,000 and 80 each for Dollarama and Fit4Less, and 30,000 and 25 for each other room. From the middle of the lot, the three large rooms can be seen together: 490,000 triangles and 310 draws. No room exceeds the landmark limit of 448,000 triangles and 384 draws. The combined worst case is 751,000 triangles and 518 draws.

All of these limits are chosen and not timed. Before milestone 2, the builder must measure and record the 95th percentile frame time of the empty stage and of the milestone 1 solids at W1 on Ralph.

The level-of-detail system requires a room only within 60 m of its glass. Each room's `contributes(view)` must therefore return true whenever its glass is in view, or distant windows would be empty.

Use the shared material arrays and no private building textures. Signs may use one 2048 × 1024 atlas in BC7 or ASTC 4×4 at one byte per pixel. With mip levels, it takes `2,097,152 × 4 ÷ 3 = 2.80 MB`. A face cell is 512 × 128 pixels, so the atlas holds `4 × 8 = 32` faces. The site needs at most 28: 17 tenant faces, 4 tall signs, 5 address panels and 2 machine faces. The four spare cells together make a 512 × 512 block, which holds `6 × 4 = 24` small slots of 85 × 128 pixels. The site needs 18: 14 hours notices, 3 suite plates and one "Closed for renovation" notice.

**Distance.** Simplify only what cannot be seen. A change of level must not alter any pixel by more than 1 of 255 per channel. Roof steps, canopies, shelters, sign faces and window openings stay at every level.

**Reference.** Render beside the brick house window from `art-reference-set`. Until that is built, compare materials with the existing University Shops plaza and report the substitution.

## Milestones

```json
[
  {
    "title": "Site plan, evidence and review stage",
    "goal": "Deliver plan.json, lot.json, stage-ground.json and evidence.json, the validator, and a review stage showing all five buildings as plain solids at their true outlines, heights and levels."
  },
  {
    "title": "Zehrs block and shop wing at 450 Erb",
    "goal": "Build the complete exterior of 450 Erb with its stepped roofs, canopies, two Zehrs entrances, six unit fronts, dock and rear doors, with working collision."
  },
  {
    "title": "440 Erb and the Scotiabank",
    "goal": "Build both exteriors with their unit fronts, raised parapet, red tower, canopies and the one-way drive-through."
  },
  {
    "title": "TD, Professional Centre, bank and steps",
    "goal": "Build Beechwood Plaza on its higher ground with two hipped roofs, the freestanding drive-up machine and both outdoor stairs."
  },
  {
    "title": "Lot, site signs, seasons and night lighting",
    "goal": "Add the traced stalls, islands, crossings, fire route, cart shelters, tall signs, garden area and lights that follow dusk and tenant hours."
  },
  {
    "title": "Tenants, hours and interiors",
    "goal": "Connect all 17 units to names, hours, doors and interior providers, with a complete locked entrance zone wherever a provider is not built."
  },
  {
    "title": "Damage, weather, failures and distance views",
    "goal": "Add breakable parts, shelter, recovery from failed and late loads, three detail levels with no visible change, and the performance budget."
  },
  {
    "title": "Install the site in the city map",
    "goal": "Publish all five buildings and their lots through world-streaming when the six map tiles exist and the world boundary, streaming header and ground grids reach the site, claim the generic plaza plans, and finish coverage with no duplicates or gaps."
  }
]
```

## Acceptance checks

### Shared setup

None of these checks has been run.

Milestone 1 supplies `node tools/things/beechwood-plaza/check.mjs MILESTONE OUTPUT_DIR`. It runs data tests in Node and picture cases through `tools/things/capture-harness/run.mjs`, with an adapter named `beechwood-plaza`. Adapters have only `prepare`, `ready`, `target`, `observe` and `dispose`. There is no action hook, and `prepare(params, seed)` runs once. Timed actions therefore go in the case's `fixtures` as `{family, sources, script}`, with script rows `[tick, action, arguments]`. The adapter's `prepare` rejects an unknown action by name, and its `observe(tick)` plays each row when that tick arrives. It registers only on localhost with `?qa` and the harness's `__take` in `window`. One second is 60 ticks. The actions are `stage`, `show`, `forceDetail`, `breakPart`, `failPart`, `cancel`, `release`, `setTenant`, `setSeason` and `driveDoor`. Each milestone adds only those its checks use.

`stage` hides the campus, including its lights, and shows the site in the stage frame. It hides the architecture group's other children, not the group, because the site's models sit in it. The ground comes from `stage-ground.json`. That file covers map x −1260 to −920 and z 1750 to 2080, sampled every 1 m from the lidar ground model. `dispose` restores the world. Parked cars and people are absent. The stage is not saved, so call `stage` again after a reload.

The harness places the player in the real map, so staged views use fixed cameras. Views V1 to V7 put the camera where `src/camera.ts` puts the normal outdoor player camera at its default zoom of 4.85 m and a pitch setting of 0.08. That is 4.83 m behind the player and 1.768 m above the player's ground, looking slightly **up**, so the matching fixed pitch is −0.035. Angles are in radians, and a positive pitch looks down. A fixed camera has a 56° vertical field, against the player's 55°, so half its width is 0.945 of the distance. The player is not in these pictures.

| View | Player on stage, x and z | Camera x, y, z | Yaw, pitch |
|---|---|---|---|
| V1 Zehrs | −26, −37 | −27.88, 1.35, −32.54 | −0.3985, −0.035 |
| V2 wing | −29.9, −5.1 | −25.54, 1.58, −7.20 | 2.0196, −0.035 |
| V3 south end | −46, 52 | −43.92, 1.89, 56.36 | 0.4444, −0.035 |
| V4 440 Erb | 50, −2 | 47.18, 2.03, −5.92 | −2.5176, −0.035 |
| V5 Scotiabank | 102, −112 | 104.68, −0.04, −107.98 | 0.5880, −0.035 |
| V6 TD | −112, 82 | −110.47, 6.63, 77.41 | 2.8198, −0.035 |
| V7 Professional Centre | −135.2, 75 | −133.85, 5.86, 70.36 | 2.8590, −0.035 |
| W1 450 Erb and lot | None | 40, 70, 60 | 0.6805, 0.4663 |
| W2 440 Erb | None | 30, 25, 60 | −0.6202, 0.4029 |
| W3 Beechwood Plaza | None | −70, 45, 40 | 2.4130, 0.4016 |
| W4 Scotiabank | None | 85, 18, −62 | −0.1526, 0.2000 |
| W5 whole site | None | 0, 230, 120 | 0.2450, 1.0774 |

V2 sees roughly `w` 30 to 80 m. The game's fog adds about 33 percent haze in W1 and 40 percent in W5.

Use `?qa` on Ralph in desktop Chrome with an empty save, `seed` 12345, 960 × 540 at scale 1 and `sky: "Clear"`. The harness settles exposure itself. D is `when: 2026-09-17T17:03:00-04:00` and N is `when: 2026-09-17T23:00:00-04:00`, both a Thursday. `wait` lists `game`, `fonts`, `terrain`, `pose` and `beechwood-plaza/ready`. The player's required `pose` is a free spot on the Arts Quad, `[57.8, 58.1, 1.438, 0.084]`. Use `ticks` 60 and a still at tick 60 unless a check says otherwise. A case takes at most eight cameras, so V1 to V7 and W1 to W5 are separate cases. Fixed-camera pictures do not show the game's interface.

The harness replaces `performance.now`, so timing uses an ordinary `?qa` page. Milestone 1 adds a `beechwoodQA` getter to the `walk` object in `src/main.ts`, read as `walk.beechwoodQA`, with the same actions plus `reset` and `report`.

### Checks

1. **Milestone 1, data.** Run the validator. The 450 Erb outline has 31 corners and an area of 9,749 m² within 5 m². There are 5 buildings and 17 units. The wing widths add up to `38.5 + 31.6 + 17.7 = 87.8 m`, the south end to `12.8 + 9.4 + 10.5 = 32.7 m` and 440 to `19.7 + 5.7 + 5.6 + 5.7 + 8.1 = 44.8 m`. Every unit's map point falls inside its unit, except tripcentral.ca, which is reported as replaced. Every inferred field has an evidence row.

2. **Milestone 1, normal player view.** At V2 and D, the wing's plain solid tops out at stage y 5.00, because `351.70 + 4.80 − 351.50 = 5.00`. At V6, the TD floor is at 5.25, which is `5.25 − (−0.10) = 5.35 m` above the Zehrs floor. Tolerance is 0.02 m.

3. **Milestone 1, wide view.** At W5 and D, all five solids are in the frame. TD and the Professional Centre look very close there, so the validator proves that no two solids intersect. The raised Zehrs front reaches `351.25 + 8.90 − 351.50 = 8.65`, the Scotiabank tower `349.80 + 11.20 − 351.50 = 9.50` and the TD ridge `356.60 + 8.90 − 351.50 = 14.00`.

4. **Milestone 1, bad data edge case.** Give the validator a copy with Pizza Pizza widened by 0.50 m, then one with the Professional Centre at one storey. It reports `unit-overlap` for the first and `height-storey-mismatch` for the second, and writes nothing.

5. **Milestone 2, normal player view.** At V1 and D, the raised front, the 24 m canopy and the west Zehrs entrance are visible. The canopy top is at stage y `351.25 + 5.00 − 351.50 = 4.75`. There is no gap between the canopy and wall. At V3, three separate fronts appear in the order Munjal, Pizza Pizza and Kam Yin from right to left.

6. **Milestone 2, wide view.** At W1 and D, four roof levels are distinct: 4.60 for the wing, 4.70 for the low block, 5.50 for the old roof and 6.75 for the new roof, in stage y. The orange-red cap follows the join and the white cap follows the old front.

7. **Milestone 2, dock edge case.** Query collision in Node. The receiving floor is 350.75 m, so it is `350.75 − 349.55 = 1.20 m` above the pad. The ramp to 351.40 m rises 0.65 m over 7.80 m, which is 1:12. With the door leaves open, a 0.60 m wide body passes through each public opening and 1 m beyond it without contact. The entrance zones arrive in milestone 6, so until then a plain closed box 3.00 m deep stands behind each opening. The validator finds a solid surface behind every opening, so none shows the sky. Every opening matches a stock size in section 5.

8. **Milestone 3, normal player view.** At V4 and D, the middle unit fronts and the start of the raised end at `e` 30.5 m are visible, and `observe` gives five fronts that add up to 44.8 m. At V5, the main door is at the foot of the red tower and its glass shows no gap at the frame.

9. **Milestone 3, wide view.** At W2 and D, 440 has a pale roof, six rooftop units in one line and a dark parapet around the east end only. At W4, the red tower stands `11.20 − 6.80 = 4.40 m` above the white parapet, with canopies on the two faces beside it. `observe` places the drive-through canopy on the northwest side.

10. **Milestone 3, drive-through edge case.** In Node, sweep a box 2.10 m wide and 2.80 m high along the one-way lane. It clears the 3.20 m canopy by 0.40 m and touches no curb. A 3.30 m box reports the canopy as its first contact.

11. **Milestone 4, normal player view.** At V6 and D, TD has one storey, a hip roof and small gables. At V7, the Professional Centre has two rows of windows. Its eaves are `6.70 − 4.10 = 2.60 m` higher above their own ground than those of TD.

12. **Milestone 4, wide view.** At W3 and D, both roofs are reddish brown and stand on the raised ground. Measured slopes are 35.0° for TD (`atan(4.80 ÷ 6.85)`) and 18.4° for the Professional Centre (`atan(3.00 ÷ 9.00)`), each within 0.5°.

13. **Milestone 4, steps edge case.** In Node, move a standing body of 0.25 m radius up the bank stair and back. It climbs 24 risers of 0.160 m, 3.84 m in all, with no riser over 0.165 m and no contact with a handrail. The bottom and top meet the ground within 0.05 m, taken up by the end pads. Repeat on the second stair, which climbs toward Erb: 11 risers of 0.163 m, 1.79 m in all.

14. **Milestone 5, normal player view.** At V1 and D, the west striped crossing leads to the Zehrs entrance. With the same camera turned to yaw −1.700, the cart shelters at (−1068.9, 1912) and (−1042.8, 1878.6) can both be seen, 0.525 radians to each side of the centre. The shelter positions match section 9 within 0.50 m.

15. **Milestone 5, wide view and stalls.** At W1 and D, the lot lines match the April 2026 aerial, and the validator counts 400 to 440 Centre stalls. No stall overlaps a crossing, the fire route, a shelter or an island, and no lamp pole stands inside a shelter. `observe` lists 5 shelters and 4 tall signs.

16. **Milestone 5, night.** At W1 and N, the lamps are on. In Node, pass only the two heads of the pole at (−1027.1, 1910.8) to `resolve(sources, point)` from `src/things/night-light-rendering/photometry.ts`, with the point on the ground below. The result is 19.5 lux within 1 lux, as section 12 works out. `observe` lists both Centre site signs as lit. The Dollarama sign is off, because `21:00 + 30 minutes` has passed. The Zehrs sign is off, because it went dark at 22:30.

17. **Milestone 5, garden edge case.** Use `setSeason` for 31 March, 1 April, 23 April, 24 April, 31 July and 1 August. Expect nothing, 40 pallets, 40 pallets, the tent with 40 pallets, the same, and nothing. Put a test car in the tent area before 24 April. The tent waits, and appears at the first 60 second check after the car leaves.

18. **Milestone 6, normal player view and hours.** At D, the 14 units with hours give 13 open and 1 closed. Munjal Carere closed at 17:00. At N, only Fit4Less and Pizza Pizza are open. Canna Cabana closes at 23:00 exactly, so it is closed. At V3 and D, the Munjal door is locked with its hours printed on it. A unit whose provider is missing counts as open by hours but reports `interior-waiting` and stays locked.

19. **Milestone 6, wide view.** At W1 and N, light comes from the Fit4Less glass and not from Dollarama's. This needs that room's `contributes(view)` to return true at about 161 m. Then use three fixed cameras facing the Fit4Less glass at `w` 26 m, map (−1122.1, 1908.2), all at yaw 2.0196, pitch 0 and stage y 1.90. For 1 m, 5 m and 15 m from the glass, stage x and z are (−61.22, −22.21), (−57.61, −23.95) and (−48.61, −28.29). The room behind has a floor, ceiling, back and sides at each distance.

20. **Milestone 6, tenant edge case.** Use `setTenant` to change the Canna Cabana unit to vacant. The face, notice and room change together in one update with one `tenantChanged` event. The unit key, frame and earlier damage stay the same. Asking for `beechwood/erb-440/none` returns undefined. `observe` lists each interior provider as `bound` or `waiting`.

21. **Milestone 7, normal player damage view.** At V1 and D, break one main canopy post at tick 120. Only its adjoining canopy section falls, with one `partBroken` event. Send the same receipt again and nothing changes. Use `ticks` 240 with stills at 60 and 240. Repeat it through `walk.beechwoodQA` in an ordinary page, save and reload. Call `stage` again. The section is still missing.

22. **Milestone 7, wide rain view.** At W1 with `sky: "Rain"`, `shelter` is 0 under the middle of the main canopy and inside each cart shelter. It is 1 on the wing walk and in the open lot. `environment-state` reports `covered` or `inside` at the first points and neither at the second. The ground shows the same division.

23. **Milestone 7, failure edge case.** Use `failPart` on a 440 Erb section for both attempts. That building reports `failed` with a reason after one retry, and the other four remain `ready`. Then start a load, cancel it, start another and let the first finish last. Only the second generation appears. In Node, make this item's streaming `stage` fail for one building. It still resolves with an empty batch, so other layers would arrive normally. After `release`, there are no parts, lights, listeners or colliders left from this item.

24. **Milestone 7, detail comparison.** At W1, W3 and W5 and D, capture the selected detail and then full detail with `forceDetail`, from the same pose and tick. No pixel differs by more than 1 of 255 in any channel, and coverage is identical. Repeat at N.

25. **Milestone 7, performance.** In an ordinary `?qa` page on Ralph, stage the site at W1 with the garden tent and all available interiors. Warm up for 10 seconds, then record 30 seconds with `show(false)` and 30 with `show(true)`, three times in alternation. The median of the three differences in 95th percentile frame time is at most 2.0 ms, a chosen share of a 16.7 ms frame that has not been measured. Report it beside the two baseline readings taken before milestone 2. With full detail forced, the exterior uses at most 261,000 triangles and 208 draws. The sign atlas uses at most 2.80 MB.

26. **Milestone 8, normal player view.** Today this cannot be set up, because the harness `pose` and streaming both refuse a point outside `insideWorld`. Run it once the map owners have extended the boundary, header and ground grids and supplied all six tiles. Until then, milestone 8's command, which reads the header and pages itself, reports `waiting-for-map` with what is missing, draws nothing in the real map, and milestone 8 is not complete. Use a `player` camera with `pose` `[-1086, 1893, -0.3985, 0.08]` at D. The view matches V1 in outline, apart from the player and the 55° lens. Hold `KeyW` for 2 seconds. At the game's 1.93 m/s walk, the player covers at most `2 × 1.93 = 3.86 m` toward Zehrs, stopping short of the first stall, without falling or stopping at an invisible wall.

27. **Milestone 8, wide view.** With the same conditions and player `pose` as check 26, so that the site's pages load, use at D a fixed camera at the W5 pose moved to map (−1060, 2050), 230 m above the installed height that matches elevation 351.50 m. All buildings, roads and lots meet with no gap over 0.02 m. The 440 and 450 footprints are each drawn once.

28. **Milestone 8, coverage edge case.** The audit lists 5 buildings, 17 units and 17 original register records, each accepted, corrected or replaced with a reason. The strip plan lists 450 and 440 Erb as owned by `beechwood-plaza`, or reports that its module is absent. 420 Erb is not owned by this item. In an ordinary `?qa` page, use `walk.go` to move 1,100 m east of check 26's point and return, three times. There the lowest page column loaded is −3, so all six tiles leave. Each building is released once per trip and reloads once per return, with the same part keys and no duplicate. Scotiabank and the Professional Centre each touch two tiles and still load once.

## Out of scope

- The plaza at 420 Erb, called Beechmount Plaza, belongs to `strip-plaza-buildings`, and its clinics to `medical-clinics`.
- Terrain, roads, sidewalks, signals and bus stops belong to their city-wide items.
- Parking rules, stall use and towing belong to `surface-parking-lots` and the driving items.
- Stock, prices, banking, treatment, exercises, food orders and ID checks belong to the interior and activity items in section 11.
- Shopping cart movement and theft belong to the shopping items.
- Snow piles belong to `parking-lot-snow-piles`.
- Staff, customers and their daily plans belong to the resident and tenancy systems.
- Earlier versions of the site are not built.
