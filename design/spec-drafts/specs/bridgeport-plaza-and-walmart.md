# Bridgeport Plaza, Sobeys and Walmart

## Summary

Build the shopping plaza at Bridgeport Road East and Weber Street North in Waterloo at its real position and shape. It has a Walmart Supercentre at 70 Bridgeport East, a Sobeys at 94, a long row of small shops with offices above, and three separate buildings in the parking lot. Kindred Credit Union is included, but it stands in its own building at 53 Bridgeport East, on the other side of the road and west of the plaza. The player can walk the covered fronts, enter both large stores, buy food at twelve counters and see each place open and close at its own hours. The plaza is about 800 metres outside the current game boundary, so the work is first built and judged on an inspection page. It appears in the normal game when world streaming supplies its map cell.

## References

Sources marked "read" were opened on 24 December 2026 unless another date is given. Sources marked "extract" could not be opened, and only a search result was seen.

| Source | Date | What it supports |
|---|---|---|
| [City of Waterloo building outline 9927](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query?objectIds=9927&outFields=OBJECTID&outSR=26917&f=json) | read | The outside line of the main building, 18,558 m² |
| [City aerial archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) | August 2023, summer 2025, spring 2026 | Roof shape, apron, crossings and lot |
| Project survey, `tools/world/findings/bridgeport-store-approach-evidence/README.md` | 18 December 2026 | Store approach, crossing, doors and tight points |
| [First Capital plan](https://fcr.propertycapsule.com/property/output/document/view/id:70353/) | revised December 2026, read | Tenant order, lease lines and pylon positions. The plan calls itself approximate |
| [First Capital brochure](https://fcr.propertycapsule.com/property/output/document/view/id:86173) | read | 212,296 square feet, 28 tenants |
| [First Capital property page](https://fcr.ca/properties/ontario/cambridge-guelph-kitchener-waterloo/bridgeport-plaza/) | photographs undated, read | Fronts, materials, brackets, signs and lights |
| [Walmart entrance photograph](https://www.flickr.com/photos/153811268@N03/52045216993/) | 28 April 2022 | Arch, piers, skylight and yellow paint |
| OpenStreetMap [Walmart](https://www.openstreetmap.org/way/140172785), [plaza parts](https://www.openstreetmap.org/way/187675417), [Sobeys](https://www.openstreetmap.org/way/146362514), [Kindred](https://www.openstreetmap.org/way/237176856) and [Walmart's point](https://www.openstreetmap.org/node/1983068176) | read | Outlines, bike racks, stops, hours and addresses |
| [Kindred Waterloo branch](https://www.kindredcu.com/locations/waterloo-branch) | read | Address, hours and 24-hour bank machine |
| [Walmart store 1156](https://www.walmart.ca/en/store/1156) | extract | Pharmacy, grocery, bakery, deli, garden centre, photo centre, wireless, beer and wine |
| [Sobeys hours](https://www.openinghours.ca/sobeys-bridgeport-plaza-waterloo-on) | flyer of 17 to 24 December 2026 | Open 7:00 to 23:00 every day |
| [Subway](https://restaurants.subway.com/canada/on/waterloo/94-bridgeport-road-east), [Tim Hortons](https://locations.timhortons.ca/en/on/waterloo/94-bridgeport-rd-east/), [barBURRITO](https://www.barburrito.ca/location/waterloo-bridgeport-plaza/), [Indulgence](https://www.indulgence-restaurant.ca/), [Mad Over Spices](https://madoverspices.ca/contact/) | read | Takeout hours |
| [Miga](https://www.yelp.ca/biz/miga-waterloo), [Gino's](https://www.tripadvisor.ca/Restaurant_Review-g181736-d769921-Reviews-Gino_s_Pizza-Waterloo_Region_of_Waterloo_Ontario.html), [Dirty Drip](https://explorewaterloo.ca/listing/dirty-drip/) | extract | Presence. Hours for Miga vary by source, and Dirty Drip gives none |
| [Second-floor lease listing](https://www.realtor.ca/real-estate/29177180/94-bridgeport-road-e-unit-2nd-floor-waterloo) | extract | 13,705 square feet of offices above the end row |
| [Towers department stores](https://en.wikipedia.org/wiki/Towers_Department_Stores) | extract | The site opened as Towers in 1961 and became Zellers, then Walmart |
| [Ontario holiday openings](https://www.mccarthy.ca/en/insights/blogs/canadian-employer-advisor/ontario-employers-need-to-know-the-province-proposes-allowing-retail-stores-to-open-on-family-day-and-victoria-day) | 2026 | The basis for the closed dates below |

No photograph of Kindred's front, no interior plan of any unit and no measured height was found. The builder does not need to obtain them. Values that depend on them are marked below as inferred or chosen.

## Player experience

The player comes from Weber Street or Bridgeport Road and first sees the lit pylons, rows of parked cars and tall white light poles. Across the lot, Walmart's blue arch stands between white piers. To the right, Sobeys turns its grey front and green farm panels toward Weber Street. A long row runs behind it, with stone piers, slanted timber brackets and a band of blue office glass above.

Up close, every shop is a different business. The windows show the real kind of room behind them: suits at Moores, pet food at Pet Valu, a counter and menu at Subway. The walkway narrows at Miga, where the survey's walking line passes close to the shop corner and the first parking stall. The covered path stays dry in rain.

At Walmart the player crosses yellow hatching, passes under the arch and goes through sliding doors into a wide sales floor. The way out uses a separate door. At Sobeys the player enters beside racks of plants and flowers and meets produce first. Both stores let the player walk the aisles, take goods to a till and leave.

Food is the reason to return. On a weekday at lunch all twelve counters serve. At 2:00 on Saturday only Gino's and Miga are serving. At 5:00 Tim Hortons is the first light in the lot. Closed shops are dark apart from their security lights, their doors do not open and the hours on the glass explain why.

Kindred is a short walk west and across Bridgeport Road. Its branch keeps office hours, but its bank machine is available all day and night.

## Behaviour and numbers

### Position and evidence

All positions are game metres written as (east, south): `east = (longitude + 80.542) × 80,920` and `south = (43.47 − latitude) × 111,110`. Yaw is `atan2(−dx, −dz)`, and a positive pitch looks down.

Two evidence classes of `landmark-interior-standard` are used here for outlines only: A within 0.10 metres and B within 0.25. In that standard, C is a schematic visitor map and D is a posted fire-exit plan. This item has neither, so it claims neither. "Photo estimate" means a size judged from doors and cars in a photograph. "Inferred" means worked out from a source. "Chosen" means a decision made here, with its reason.

The main building uses the 33 points of outline 9927, class A. Point 32 repeats point 0 and closes the ring. "Wall 16→17" below means the wall between those two points.

| Points | Positions |
|---|---|
| 0–5 | (2076.81, 58.62) (2072.10, 52.28) (2074.14, 50.76) (2068.03, 42.54) (2047.83, 57.56) (2029.13, 32.40) |
| 6–11 | (2006.68, −13.58) (2059.49, −52.38) (2062.25, −49.32) (2098.21, −76.38) (2101.29, −72.28) (2146.31, −106.16) |
| 12–17 | (2148.40, −103.38) (2154.88, −108.26) (2152.96, −110.80) (2225.75, −165.57) (2241.40, −144.41) (2188.76, −105.47) |
| 18–23 | (2187.33, −94.88) (2173.31, −84.18) (2189.04, −63.56) (2185.44, −37.57) (2156.15, −15.80) (2160.03, −10.58) |
| 24–29 | (2150.49, −3.49) (2153.95, 1.16) (2136.43, 14.18) (2132.25, 13.51) (2133.54, 15.25) (2115.40, 28.73) |
| 30–32 | (2114.12, 27.01) (2113.36, 31.45) (2076.81, 58.62) |

The four separate buildings use their OpenStreetMap outlines, class B:

| Building | Outline | Area |
|---|---|---:|
| 66 Bridgeport East | (2069.0, 116.9) (2103.5, 97.2) (2085.0, 65.0) (2061.9, 78.2) (2068.5, 89.6) (2057.0, 96.1) | 1,303 m² |
| Tim Hortons and Gino's | (2249.9, −9.1) (2264.6, −21.3) (2282.0, 0.4) (2266.4, 12.5) | 534 m² |
| Anytime Fitness, 75 Weber North | (2290.0, −42.4) (2306.3, −52.9) (2290.1, −77.9) (2273.8, −67.3) | 578 m² |
| Kindred, 53 Bridgeport East | (1859.11, 270.58) (1852.44, 238.40) (1833.97, 242.20) (1840.63, 274.38) | about 620 m² |

The plaza buildings cover 18,558 + 1,303 + 534 + 578 = 20,973 m².

### Units

The brochure lists 28 tenants. The plan supports their names and order. Each front width is inferred: it is read from the plan, then scaled so that the fronts on a wall add up to that wall's city length.

| Wall | Units in order | Front widths in metres |
|---|---|---|
| 16→17, end row, from the Weber end | Moores, HearCanada, Magnussen office lobby, Pet Valu, Tokyo Smoke, Indulgence, Subway | 18.49 + 7.50 + 3.49 + 17.00 + 4.00 + 8.50 + 6.50 = 65.48 |
| 17→18, elbow | Mad Over Spices, with Kapoor Sweets as a second counter | 5.345 + 5.345 = 10.69 |
| 18→19, elbow | Canadian Blood Services, H&R Block (split inferred) | 12.00 + 5.64 = 17.64 |
| 19→20, 20→21, 21→22 | Sobeys side, front and side | 25.93, 26.24, 36.49 |
| 23→24 | Miga | 11.89 |
| 24→25 | Dirty Drip | 5.79 |
| 25→26 | Blo Blow Dry Bar (position inferred), Rogers, barBURRITO, Nails for You | 5.45 + 5.45 + 5.46 + 5.46 = 21.82 |
| 28→29 | Walmart entrance | 22.60 |
| 31→32 | KWC Dental, Your Dollar Store With More | 7.49 + 38.06 = 45.55 |

The end row is 26.32 metres deep, class A. The row in front of Walmart, from point 25 to point 32, is about 17.4 metres deep, inferred from the plan. That leaves Walmart about 11,437 − 96.19 × 17.4 = 9,763 m², also inferred. Other lease lines, such as the depth of Miga, are inferred from the plan too.

The plan does not fit the city outline well enough to measure from. A fit made for the survey misses by 4.44 metres on average (root mean square), and by up to 7.74 metres at points held back for testing. Class C allows 1.00 on average and 2.00 at any point. So the city outline always wins, lease lines are cut to it, and no plan position is reported as measured.

In 66 Bridgeport, the plan shows Canada Post along the northwest side, Sally Beauty and iShawarma beside it, Bulk Barn in the largest part and Buck Animal Hospital in the southwest wing. In the shared pad, Tim Hortons has the larger southeast part and Gino's the narrow northwest part. These splits are inferred.

The garden centre is a fenced yard of about 19.3 by 11.5 metres, centred at (2059.03, 56.39), with its long side flat against wall 3→4. The plan's own centre was 11.47 metres from that wall, which would leave a gap, so the yard is moved in. It opens from 1 May to 31 July, which is chosen as the local planting season. At other times the yard is locked and its racks are empty.

### Fronts

Every height here is a photo estimate and is reported as inferred. Keep them in one data file so that a later measurement replaces a number, not a model.

| Part | Dimensions in metres |
|---|---|
| Walmart piers | Top 10.5, width 2.40 each (width chosen) |
| Walmart blue panel | Between the piers, 22.60 − 2 × 2.40 = 17.80 wide. Underside 3.6, ends 9.2, crown 10.2 |
| Walmart arch curve | Rise 1.0 over a half width of 8.90, so the radius is (8.90² + 1.0²) ÷ 2 = 40.1 |
| Walmart roof | 7.6 |
| Row canopy | Top 4.6, soffit 3.05 |
| Second floor over the end row | Top 9.0, glazed gable peak 10.6 |
| Sobeys front | Grey band 8.0, two side towers 8.9, canopy soffit 3.5 |
| Three separate plaza buildings | 5.5, chosen as one storey with a parapet |
| Kindred | Eaves 3.0 and ridge 6.0, inferred from one storey with a pitched roof |

The second floor stands over wall 16→17. The listing gives 13,705 square feet, or 1,273 m², so its depth is 1,273 ÷ 65.48 = 19.4 metres from the front wall. It is closed to the public. Its offices are lit from 8:00 to 18:00 on weekdays, which is chosen.

Rows use the walkway depth of `strip-plaza-buildings`, 3.00 metres. Kerbs here are at most 0.15 metres and flush at ramps, which is chosen; that spec allows up to 0.30 away from ramps. The canopy covers the whole 3.00 metres, also chosen, where that spec's standard canopy is 2.40 metres deep and stands on posts. This one has no posts. Slanted timber brackets carry it from stone piers. Divide each wall into round(length ÷ 4.0) bays. In table order, leaving out Sobeys and Walmart, that is 16 + 3 + 4 + 3 + 1 + 5 + 11 = 43 bays. The 4.0 metre spacing is chosen from the photographs.

### Doors and approaches

- Walmart has two sliding doors behind the covered bay. The way in is at (2116.42, 10.49) and the way out at (2111.6, 10.1). Their setback from the canopy edge is inferred and lies between 10.6 and 16.1 metres. These points already include it, so do not add it again.
- Sobeys has two sliding door banks on wall 20→21, a photo estimate. Put their centres at one third and two thirds of the wall, 8.75 and 17.49 metres from point 20.
- Sliding doors use the numbers in `big-box-stores`: 2.00 metres clear, sensed at 2.00 metres, open in 0.80 seconds, held for 2 seconds and closed in 1.20 seconds. These match the `sensor` door that `exterior-door-family` already has. That door is 2.284 metres high and needs at least 1.02 metres of trim on each side, or 4.04 metres in all. Walmart's two doors are about 4.84 metres apart, so 0.80 metres of wall is left between their trims.
- Each small unit has one hinged glass `shop` door, 0.915 metres wide, at the middle of its front. Moores, Pet Valu, Your Dollar Store and Bulk Barn have two, set side by side with opposite hands, because that kind has no double leaf. This is chosen, because the photographs do not show each door.
- Rear `service` doors are 1.00 by 2.144 metres. Sobeys' loading door is on wall 10→11 at (2131.80, −95.24). Walmart's is on wall 6→7 at (2049.94, −45.36), within 5 metres. Both are plan positions moved onto the city wall.

The surveyed walk from Sobeys to Walmart must stay open. It starts at the Sobeys landing, (2189.48, −49.42), and passes these points in order:

- (2187.57, −35.35) and (2184.42, −30.00), around the Sobeys corner. These two were worked out from the survey's traced image points, so they are inferred.
- (2162.19, −13.36), (2159.91, −9.83), (2158.27, −5.32) and (2155.65, 1.75), past Miga and Dirty Drip.
- (2135.04, 16.25), (2125.86, 23.94) and the covered bay at (2124.15, 21.05).

The legs add up to 14.19 + 6.21 + 27.76 + 4.20 + 4.79 + 7.54 + 25.19 + 11.97 + 3.35 = 105.2 metres. At the game's walking speed of 1.93 metres per second that takes 105.2 ÷ 1.93 = 54.5 seconds. The survey's 96.05 metres is the straight distance between the two ends, which would pass through buildings. The yellow ladder crossing is a separate leg of 9.70 metres, from the landing to the island at (2199.15, −48.61).

At Miga the traced line passes 0.31 metres from the building corner, point 23, and 0.48 metres from the first parking stall. The survey found no post there. The player's body has a radius of 0.30 metres, so only 0.01 metres is spare on the wall side. No wall, bracket or bin may stand nearer to the line. Because this item paints no stall, the lot side is open until `surface-parking-lots` arrives. Wheelchairs, carts and prams go around on the lot side, on a route at least 1.20 metres wide.

The survey did not measure the door sills, or prove a clear line between the bollards from the bay to the doors. That last leg is chosen, and the builder places the bollards so that it is at least 1.20 metres wide.

### Interiors

No source shows an interior. Each public room is laid out by `shop-layout-generator` and marked inferred. Only the shell and department list count as evidence. The build report must not call an inferred room accurate.

This departs from `landmark-interior-standard`, which says that a building with no interior source shows only its entrance, what the glass shows and closed doors. The wishlist asks for places the player can use, so this item's public rooms follow `shop-layout-generator` instead. They are shop rooms in a landmark shell. In the plan file given to the standard's checker, every one of them is recorded as a gap with no interior evidence. The standard still decides loading distances, limits and closed rooms.

| Place | What is open to the player |
|---|---|
| Walmart | Sales floor with grocery, bakery, deli, pharmacy, photo and wireless counters, clothing, home, toys, seasonal goods and a till line |
| Sobeys | Produce first, then bakery, hot food, meat and fish, aisles, frozen goods, pharmacy and tills |
| Takeout counters | Public side up to the counter. The kitchen can be seen but not entered |
| Other shops and Kindred | Public floor up to the counter or reception |
| Second floor, stockrooms, treatment rooms, donor area, vault and rear corridors | Closed. The door is locked and no empty space can be seen behind it |

Walmart has 8 staffed tills and 12 self-checkouts. Sobeys has 6 of each. These counts are chosen to look like a working till line while keeping the 1.20 metre main route clear. If they do not fit, `shop-layout-generator` reports it and the count is lowered in the data file.

At most 24 people from this item are drawn at once: 14 in the nearest large store, 6 in the nearest small shops and 4 on the walkway. This is chosen to leave room for other residents within the shared total of 43 on the laptop. On the phone the limit is 14: 8, 4 and 2. Touch devices allow 26 people in all. Staff come first when places are short. The rest are counted but not drawn.

This item draws these people itself through `resident-model`. They are not city residents: they have no city number and are not in `crowd.selected`, so the player cannot start a conversation with them, and they do not remember, witness or gossip. Their few spoken lines are fixed lines from this item. Their bodies come out of the shared total. Today `main.ts` sets `crowd.reserved` from people in homes alone, so Milestone 6 changes that one line to a sum that includes this item. A later jobs feature may put real residents at `station` positions.

### Twelve takeout counters

| Counter | Regular hours |
|---|---|
| Subway | 9:00–23:00, and to 23:30 from Wednesday to Saturday |
| Indulgence | 7:00–21:00, and to 22:00 on Friday and Saturday |
| Mad Over Spices | 11:00–23:00, and to 24:00 on Friday and Saturday |
| Kapoor Sweets | Same as Mad Over Spices |
| Miga | 11:00–5:00 the next day, inferred because sources vary |
| Dirty Drip | 11:30–22:00, inferred because no source gives hours |
| barBURRITO | 11:00–22:00 |
| iShawarma | 11:00–22:00 |
| Tim Hortons | 5:00–22:00, no drive-through |
| Gino's | 11:00–24:00 from Sunday to Wednesday, to 1:00 on Thursday, and to 3:00 on Friday and Saturday |
| Sobeys hot food | Store hours, chosen |
| Walmart deli | Store hours, chosen |

Each counter offers at least three foods that exist in `food-and-drink-items` and fit the business. Its prices are registered with `economy.registerPrices`, each with a web source, observation date and tax. Most will be estimates, and are recorded as estimates. To order, the player stands within 1.60 metres of the counter front and presses E, the game's ordinary interaction key. The sale settles first. The food is handed over 45 seconds later, which is chosen as a short wait that still shows it being prepared. It goes into the player's right hand if that hand is free, then into the pack, and otherwise stays on the counter. If `food-service-orders` is installed, it runs the order instead and its time replaces the 45 seconds.

### Other hours

- Walmart is open 7:00–23:00 daily. On Thursday 24 December 2026 it closes at 18:00.
- Sobeys is open 7:00–23:00 daily. The register's 24:00 is older and is replaced. Its pharmacy opens 9:00–21:00 on weekdays and 10:00–17:00 on weekends.
- Kindred is open 9:30–17:00 on Monday, Tuesday, Wednesday and Friday, and 9:30–18:00 on Thursday. It is closed on weekends. Its bank machine is always available.
- Other tenants keep the hours already in the register. Where it had no source, those are the register's inferred defaults for the kind of place, and `get(unit)` says so. The Magnussen lobby is an example: the register treats it as a shop, but this item keeps its inner door locked at all hours. Anytime Fitness is always open, including on the closed dates below.

Shops and Kindred close on these eight dates: 25 December 2026, and 1 January, 26 March, 28 March, 1 July, 6 September, 11 October and 25 December 2027. Food counters close only on 25 December, which is chosen. The two counters inside the large stores follow their store. Family Day and Victoria Day keep regular hours, which is chosen because Ontario proposed in 2026 to allow it. The records support dates from 24 December 2026 to 31 December 2027. The records check fails if any year in that span lacks its closed dates. It does not read the computer's own date. Outside the span, regular weekly hours apply.

Doors lock to new customers at closing time. People already inside have 10 minutes to finish and can always leave. Sales lights turn off 30 minutes after closing, except for 10 percent kept on for security. These values are chosen.

### Weather, season and night

Rain and snow stop at the canopy edge, and the ground under the canopy stays dry. `surface-weather-layer` is the only feature that wets ground, so this item gives it the canopy shapes and does not add wind-blown wetness of its own. For that shelter to work, the canopy models must be under the scene's architecture group. Roofs and the lot take snow from `surface-weather-layer`. If a shop is open, the walkway is cleared 30 minutes after snowfall ends, also chosen.

Sobeys' outdoor racks hold bedding plants from May to August, mums and pumpkins in September and October, and wreaths from 15 November to 24 December. They are empty at other times. The photographs show plants and wreaths, and the dates are chosen.

Shop signs light 20 minutes after sunset while the shop is open, which is chosen. The Walmart, Sobeys and pylon signs stay lit all night so that the plaza can be found.

### Damage

Glass and walls use `damage-model`. Doors and shop windows are tempered glass, and one 20-point hit breaks a pane. Stone, brick and concrete take 5 points of their 100 from the same hit. A broken pane stays open to sound, people and weather until the shop next opens, when it is boarded. The glass is replaced 24 hours after that. A timber bracket breaks after losing 100 points. Its canopy bay then sags by 0.15 metres but does not fall, so nobody is trapped. `strip-plaza-buildings` lets a damaged bay fall, but this item decides for its own bays. These times and the sag are chosen.

`damage-model` already saves broken parts and repair jobs, so this item does not save them again. It calls `beginRepair`, then `advanceRepair` to `covered` for boarding and to `working` when the new glass is due, then `finishRepair`. The approval must name the part's owner. Doors keep their own damage through `exterior-door-family`. Damage events arrive in the middle of a commit, so the listener only makes a note and the next update acts on it.

## States and edge cases

- **Opening and closing.** Each unit is `closed`, `open`, `clearing` or `retired`. `clearing` is the 10 minutes after closing. The state comes from the clock and the register, so after a reload or time skip it is worked out again for the new instant.
- **Hours past midnight.** Miga at 2:00 on Thursday is still serving Wednesday's hours. Use the register's ranges, which can run to 2,880 minutes, and never split them at midnight. One exception comes from the register: a date that is closed all day also ends the hours carried over from the evening before. So Miga closes at 0:00 on 25 December, not at 5:00.
- **Player inside at closing.** The way out keeps working, because a locked `sensor` door still opens from inside. After 10 minutes the unit shows its closing sign and plays one fixed spoken line asking people to leave. The main lights go down 30 minutes after closing. The player is never moved.
- **Unpaid goods.** Goods stay the store's property until the sale settles. `inventory-and-ownership` records who holds them. Carrying them out creates its ordinary ownership event, and other features decide the reaction.
- **Failed sale.** Too little money, a counter that has just closed or a refused settlement returns a reason. The player keeps the money and gets no food. If the player leaves during the 45 seconds, the food waits on the counter for 10 minutes, which is chosen, and is then discarded without a refund.
- **Two people at a door or tight point.** Two walkers cannot pass on the narrow line at Miga, 0.79 metres from the building corner to the first stall. The one who arrives second waits 1.20 metres back. A group uses the lot side.
- **A blocked door.** A sliding door with a person, cart or body between its leaves stays open. A car parked against a front stops the hinged door at the point of contact.
- **Vehicles.** Bollards, piers and walls stop a car. A car can break glass and enter a shop front only through a gap wide enough for its collision shape.
- **Failed or late interior.** The shell always stays. If an interior fails, its door stays locked with frosted glass, and loading is tried again 5 and 30 seconds after each failure. If the player leaves before it finishes, the late result is released and nothing appears. Each building's loading and update has its own error handling, because an error that escapes `update` would remove this whole item and everything that depends on it, and one that escapes `setup` would stop the game from starting.
- **Failed exterior model.** Show the simple shell with the right outline, height and collision. Do not leave a hole in the ground or a floating sign.
- **Power cut.** Signs, sliding doors and tills stop. This item calls `setPower(false)` on each sliding door, which stops its sensor. A person inside can still push it open, through a manual `request`. Hinged doors still work.
- **A tenant leaves.** Its register record becomes `retired`. Its sign comes off, its unit is empty and its identifier stays valid in old saves.
- **Unknown names.** Any call with an unknown unit, state or event throws an error that gives the unknown name.

What this item saves: the due times for boarding and new glass, and orders that are paid but not handed over. Broken parts, money and food are saved by their own features. Hours, attendance and lights are never saved. A due time whose part no longer exists is dropped and written to the log once.

## Interfaces

Runtime code goes in `src/things/bridgeport-plaza-and-walmart/`, tools and Blender sources in `tools/things/bridgeport-plaza-and-walmart/`, and exports in `public/assets/things/bridgeport-plaza-and-walmart/`.

### What this item provides

The service is `bridgeportPlaza`:

- `units()` returns all units with their register identifier, wall, front width, evidence class and state.
- `get(unit)` returns one unit with its door, hours source and interior state: `shell`, `loading`, `ready` or `failed`.
- `open(unit, time)` returns whether the unit is open, and its next change.
- `counters(time)` returns the takeout counters that serve at that time.
- `order(counter, food, person)` returns an order number or one reason: `closed`, `unknown-food`, `funds`, `busy`, `stale` or `too-far`. `funds` is a shortfall in `economy`. `busy` also covers its `interrupted` status. `stale` means the price changed, and the player can order again. A `duplicate` settlement returns the first order's number. Any other refusal is logged and returned as `busy`.
- `station(unit, role)` returns staff and customer positions, for jobs and shoppers.
- `route(from, to, wide)` returns the walking route between two units. With `wide` set it avoids the tight point at Miga.
- `subscribe(listener)` reports `opened`, `closing`, `closed`, `order-paid`, `order-ready`, `broken` and `repaired`.

### What it uses

`requires` may list only installed features, because a missing name stops the whole game. List `landmark-register`, `placement-data`, `asset-pipeline`, `material-library`, `level-of-detail`, `sign-face-generator`, `game-clock`, `door-handling`, `exterior-door-family`, `interaction-arbitration`, `navigation`, `economy`, `inventory-and-ownership`, `food-and-drink-items`, `resident-model`, `damage-model`, `night-light-rendering`, `surface-weather-layer`, `performance-budget` and `save-state`. All of these have code today. The inspection page needs every one of them, and whatever they require in turn. Add `strip-plaza-buildings`, `shop-layout-generator` and `landmark-interior-standard` when they are installed. Those three have specs but no code today. Milestones 1 to 5 can be built without them. Milestones 6 and 7 need the last two. A feature can only be read with `ctx.get` if its name is in `requires`. `setup` catches its own errors and starts loading without waiting for it.

- **`strip-plaza-buildings`.** As specified, it cannot plan this site. It accepts one storey, a low height and 4 to 20 units, and it has no call that creates a plaza: `plaza(id)` returns only a plan already loaded, and `plan(id)` rejects a name it does not know. So this item makes its own plan, fronts, canopies and `services`, `lane`, `refuse`, `fire`, `loiter` and `perch` zones, using that spec's zone names. When that feature is installed, ask its owner for a hook, `landmarkPlan(owner, plan)`, that accepts a finished plan and lists its zones beside generated ones. That hook does not exist in its spec. Until it does, zones are read from this item and the generator must leave outline 9927 alone. If its `override` is ever used, a result of `stale`, `owned` or `unknown-field` must be handled, not ignored.
- **`exterior-door-family` and `door-handling`.** The first supplies the doors through `bind(owner, revision, cuts)`. The second handles pushing and passing through them. Use the `sensor`, `shop` and `service` kinds.
- **`economy` and `food-and-drink-items`.** A sale uses `quote`, then `settle` with the quote and `contact: true`. Food can only be created by a provider listed in `consumers` in `src/things/food-and-drink-items/coverage.ts`. This item is not in that list, so Milestone 6 adds it, for packaged food sold at Walmart's tills. It then attaches as a provider and sends one `issue` for each paid order through `preview` and `contact`. Serial numbers must follow on by one, so the item takes the next serial at hand-over and saves it with the order. Repeating the same command after a reload returns the first result and does not make a second food.
- **`shop-layout-generator`.** Send the shell, door and programme of each unit to `prepare`, then `publish`. Use `station` for tills and counters, and `release` when the player leaves.
- **`landmark-interior-standard`.** The plan is `tools/things/bridgeport-plaza-and-walmart/interior/plan.json`. Interiors are requested by 74 metres and ready by 60 metres.
- **`landmark-register`.** It gives names, hours and phases. Hours are corrected in `city.json`, not through `attach`, because attached hours cannot run past those of the site and `attach` accepts only entrances that already exist. All units in one building share one inferred entrance there, so `approaches()` still returns that one. The true door of each unit comes from this item's `get(unit).door`. If `attach` is used for a service or staff positions, raise its version each time, and never call it inside a listener.
- **`sign-face-generator`.** Its `Content` list in `src/things/sign-face-generator/owners.ts` is closed. Add this item as an owner in Milestone 2.

These features are not dependencies. Each has a fallback until it is installed:

| Feature | It will own | Until then |
|---|---|---|
| `supermarket-and-grocer-interiors`, `department-store-interiors`, `variety-and-dollar-store-interiors` | Shelves, cold cases, carts and stock | Plain shelf modules with grouped goods from this item |
| `pharmacy-interiors`, `clinic-and-dental-office-interiors`, `fitness-centre-interiors` | Those rooms | The generator's reception or counter |
| `bank-branch-interiors` | Kindred's branch, tellers and bank machine | Reception, two tellers and a machine that shows the player's balance |
| `food-service-orders` | Queues, kitchens and order times | The 45 second order above |
| `pylon-and-monument-signs` | The four pylons and their panels | A plain pylon with the tenant names |
| `surface-parking-lots`, `parking-lot-fixtures`, `parking-lot-lights` | Stalls, cart shelters and light poles | Asphalt, kerbs and islands, with no painted stalls |
| `gas-stations` | The Petro-Canada at 106 Bridgeport East | Its record only. This item builds nothing there |

This item must never draw a second copy when an owner arrives. It checks for the owner at setup and leaves out its own fallback.

### Positions for other items

The four pylons were fitted from the plan and are within about 5 metres: (2285.2, −100.5) at Weber and Lincoln, and (2318.9, 30.6), (2224.9, 78.3) and (2131.9, 129.8) along Bridgeport Road. Seven bike racks hold 22 bikes: (2180.86, −76.26) for 2, (2168.2, −22.6) for 6, (2130.8, 18.2) for 4, (2116.1, 29.3) for 2, (2082.7, 64.5) for 4, (2155.18, −5.48) for 2 and (2222.62, −129.02) for 2. OpenStreetMap puts the first and the last two about 1 metre inside the building, so they are moved to 1.20 metres outside its wall, which is chosen. The rack beside Miga is then 2.95 metres from the surveyed walk, which leaves the walk clear. A post box stands near (2087.4, 68.9), only 0.14 metres from the wall of 66 Bridgeport. Move it out until its back is clear of the wall.

`weber-street-corridor` and `weber-north-commercial-strip` own the streets outside the lot. The Oktoberfest parade ends at Weber and Bridgeport and may use the walkway as standing room, but not the fire lane.

### Register corrections

The register has 30 records for this item. Milestone 1 corrects them in `tools/things/landmark-register/city.json` and rebuilds the output. Existing identifiers do not change, so old saves stay valid.

- **Add six:** Kindred (way 237176856, not a child of the plaza), Indulgence, Dirty Drip, barBURRITO, Nails for You and Blo Blow Dry Bar.
- **Retire four:** iBoba `site-node-11194444091`, Baskin-Robbins `site-node-4526546255`, Golden Fish & Chips `site-node-11599290940` and First Choice Haircutters `site-node-10695382540`.
- **Rename one:** Bridgeport Weber Dental Centre `site-node-4526546253` becomes KWC Dental. That it is the same unit is inferred.
- **Correct hours:** Use the hours and dates in this spec.

This makes 30 + 6 = 36 records: 32 operating and 4 retired. The 32 are the 28 tenants, Kapoor Sweets, Kindred, Petro-Canada and the plaza grounds. Rows in `city.json` rise from 2,185 to 2,191.

The importer needs a small extension first. `city.mjs` sets every record to `operating`, and its `hours()` always writes empty `exceptions`. Add optional `phase` and `exceptions` fields, and an evidence link for rows that have no OpenStreetMap object. Every new row still needs `sources`, `host`, `v`, `geometry` and `items`, and only the first row of a building defines its entrances. Add the new identifiers to `crosswalk['bridgeport-plaza-and-walmart']` as well, because `city.test.mjs` compares the list both ways. Then publish with `import.mjs` under a new revision, so that the deployed register files change too. If another item has already added one of these, use that version. Then `city.test.mjs`, `register.test.mjs` and `operations.test.mjs` must pass. Their counts of 247, 422 and 416 come from the wishlist and do not change.

### Existing content

Keep the register identifiers, the project survey and the current road data. Replace any generic building that the map cell would draw on these five outlines: the main building, the three separate plaza buildings and Kindred. Delete nothing else. No model of this plaza exists in the game today.

## Coverage

| Wishlist words | Where covered |
|---|---|
| "The plaza at Bridgeport Road East and Weber Street" | The main building and three separate buildings, 20,973 m², with all 28 tenants |
| "Walmart Supercentre at 70 Bridgeport East (7:00 to 23:00)" | Entrance, sales floor and hours, with the 24 December and 25 December exceptions |
| "Sobeys at 94 Bridgeport East" | Front, side walls, sales floor and hours |
| "Kindred Credit Union" | Its own building at 53 Bridgeport East, across the road |
| "a dozen takeout places" | Ten takeout businesses, with Kapoor Sweets counted separately, and the food counters in Sobeys and Walmart: 10 + 2 = 12 |

The plaza lies outside the current map. `insideWorld` keeps the player within about 1,343 metres of the centre, and Walmart's bay is about 802 metres beyond that edge. The normal capture harness refuses a player position there. The plaza appears in the normal game when `world-streaming` has its map cell and `city-terrain-elevation` has its ground.

Until then, Milestone 1 delivers an inspection page, `tools/things/bridgeport-plaza-and-walmart/inspect.mjs`. It starts the game's own renderer, features, clock, doors, interaction and walker, and loads the production records at their real positions. It uses surveyed ground height where that exists and a flat plane at the building's base height where it does not. Its boundary is a circle of 420 metres around (2085, 60), which holds both the plaza and Kindred. If `kitchener-community-centres` has already delivered such a page, extend that one.

The page needs work inside existing code, and Milestone 1 includes it:

- **Boundary.** `insideWorld` is a fixed function in `src/geo.ts`, imported directly by 13 other files. Outside it, `world-streaming` throws "Unavailable destination" and `placement-data` gives no ground height. Add one setting in `geo.ts` that the page, and the capture harness's `schema.mjs`, change before any feature starts. The normal game keeps today's value, and a test must prove that.
- **Ground.** The page supplies the terrain and ground height that `placement-data` and `world-streaming` read, because their data stops at the current map.
- **Walking routes.** No paths exist here. The page and this item register theirs through `navigation.registerNetwork(owner, {revision, edges})`.
- **People.** The page has no city residents. Only this item's own staff and customers appear.
- **Start-up.** How much of `src/main.ts` can be reused has not been established. The builder must find out first, and may move shared start-up code into its own file if the normal game's captures do not change.

The evidence that is still missing is every interior, all measured heights, Kindred's front and the exact number of parking stalls. The build report lists these as gaps.

## Art direction

The place should read as an older plaza that was renovated in parts, not as one new model. Walmart is smooth white and blue. The rows are stone and timber. Sobeys is dark metal, pale panels and orange brick. The separate buildings are plainer.

- **Walmart.** Two square white piers with a blue panel between them that curves along its top. "Walmart" is in white letters with "Supercentre" below in yellow. Behind the arch stands a glazed gabled skylight. The recessed bay has a yellow kerb line, yellow posts and yellow hatching. The main roof is stained grey, with rooftop units.
- **Rows.** Grey-tan stone piers with visible joints, honey-coloured brackets, a dark sloping canopy edge and a red-brown underside. White window frames, black bins and separate coloured letters for each shop.
- **Second floor.** Blue reflective glass with white frames, a stepped top and one glazed gable. By day it reflects the sky. At dusk the offices show through.
- **Sobeys.** A charcoal frame around a pale grey band, with two taller towers. Each tower carries green farmland panels in a grid of 4 by 4. Green letters stand off the wall. The brick sides have a pale stone band and a high strip of white glass block.
- **Anytime Fitness.** Red-orange brick with a brown-grey stepped parapet, metal edge, stone corner and purple and white sign.
- **66 Bridgeport.** Low, with a dark sign band and red and orange letters.
- **Kindred.** A small single-storey building with a pitched roof. No photograph was found, so use plain buff brick, white frames and a grey shingle roof, and record all of it as inferred.

Use real business names in this project's own letter shapes, made by `sign-face-generator`. Do not trace logos. The farmland panels are original paintings of fields and barns.

`material-library` has no stone or shingle finish. Use one new stone texture from this item, and tinted asphalt for shingles. Everything else uses its ten families. Follow its wear mix of 20 percent new, 65 percent used and 15 percent worn. Put rust below roof drains, salt along the bottom 0.30 metres of walls in winter and tyre marks at kerbs. Those positions are chosen.

Budgets are chosen to fit beside a street. Nothing here has been built or measured. Before Milestone 2, the builder measures the empty inspection page and records it as the baseline. This item then registers its cost through `performance-budget`'s `registerCost`. That feature's `limits()` throws until a device session has been calibrated, so the page calibrates first. Outside, at full detail:

| Part | Triangles | Draws |
|---|---:|---:|
| Walmart entrance | 30,000 | 14 |
| 43 row bays at 1,800 | 77,400 | 36 |
| Sobeys front and sides | 30,000 | 14 |
| Second floor | 16,000 | 8 |
| Three plaza buildings at 12,000 | 36,000 | 24 |
| Kindred | 12,000 | 8 |
| Garden centre | 5,000 | 4 |
| Roof units | 8,600 | 4 |
| Lights and night glass | 0 extra | 8 |
| Total | 215,000 | 120 |

The limit is 220,000 triangles and 120 draws. From far away, the whole plaza uses at most 6,000 triangles and 12 draws.

Inside, one large store is loaded at a time, with 346,000 triangles and 240 draws. The nearest 6 small shops use 12,000 triangles and 18 draws each. The other 22 are seen only through glass, at 1,350 triangles each, in 36 shared draws. That is 346,000 + 72,000 + 29,700 = 447,700 triangles and 240 + 108 + 36 = 384 draws. The limits in the interior standard are 448,000 and 384.

Textures use KTX2, as BC7 or ASTC 4×4, at 1 byte per pixel with smaller copies included. A 1,024-pixel square map is 1.398 MB and a 2,048-pixel one is 5.592 MB.

| Texture | Size |
|---|---:|
| Stone: colour, normal and roughness at 1,024 | 4.194 MB |
| Two farmland panels at 1,024 | 2.796 MB |
| Sign sheet at 2,048 | 5.592 MB |
| Far view sheet at 2,048 | 5.592 MB |
| Goods: colour, normal and roughness at 2,048, only while an interior is loaded | 16.777 MB |
| Total | 34.95 MB |

The limit is 36 MB, on top of the shared material maps.

Detail must fall without being noticed. In any paired image, no colour channel of any pixel may differ from full detail by more than 1 of 255, which is chosen. `level-of-detail` uses a simpler level only when it is marked `qualified` with a pixel limit, so each level needs that record from a paired comparison. If a pair fails, move the change farther away. Do not hide it with a fade.

The approved comparison model should come from `art-reference-set`, which is not installed. Until it is, compare Walmart with the photograph of 28 April 2022 and the rows, Sobeys and Anytime with the First Capital photographs. Record the comparison as awaiting approval.

## Milestones

```json
[
  {
    "title": "Correct the records and open the inspection page",
    "goal": "Extend the register importer, correct the 36 records, hours and closed dates, make the world boundary a setting, and deliver the inspection page and probe that show the five surveyed footprints at their real positions and let the player walk there."
  },
  {
    "title": "Build the Walmart entrance and the rows beside it",
    "goal": "Deliver the arch, piers, skylight, covered bay, sliding doors, bracket canopies, shop fronts, signs, collision and detail levels from point 23 to point 32, and match the dated photograph."
  },
  {
    "title": "Build the Sobeys front and sides",
    "goal": "Deliver the grey front, two farmland towers, canopy, doors, brick and glass-block sides, outdoor racks and the marked walk from Sobeys to Walmart."
  },
  {
    "title": "Build the end row, elbow and second floor",
    "goal": "Deliver ten tenant fronts, the bends, the blue office glass above and the closed office lobby, with their signs, doors, collision and detail levels."
  },
  {
    "title": "Build Kindred, the three separate buildings and the lot edges",
    "goal": "Deliver the four separate buildings, garden centre, fallback pylons, bike racks and roof units, so that every outline has a complete exterior from all sides."
  },
  {
    "title": "Open the Walmart sales floor",
    "goal": "Lay out Walmart's departments and till line inside its shell, with working doors, purchases, closing, and slow, cancelled and failed loading handled safely."
  },
  {
    "title": "Open Sobeys and the small shops",
    "goal": "Lay out Sobeys, Kindred and every small public unit, visible through the glass and open to walk in, with every unproven room closed."
  },
  {
    "title": "Run the twelve takeout counters and verify the whole plaza",
    "goal": "Add food orders, counter staff, security lighting, weather, damage, repair and saving, then verify every unit, detail level, budget and clause of the wishlist entry."
  }
]
```

**What works between milestones.** Milestone 1 delivers `open` and `counters` from the register. Each front arrives with its doors, sign lights and open or closed state. Until its room is built in Milestone 6 or 7, a front has frosted glass and its door leads only to a closed vestibule or stays locked. Milestone 6 brings the first staff. Milestone 8 adds the counters' orders, the 10 percent security lighting, wet and snowy ground, repair and saving.

## Acceptance checks

**What exists now.** None of these checks has been run, and none can pass today. The register, its tests, the game clock, the door kinds, the economy, food, damage and save features exist. The plaza, the inspection page, the boundary setting, the probe, the corrected records and this item's place in the food provider list do not.

**Shared setup.** All checks run on Milestone 1's inspection page, on Ralph in Chrome with Metal, at 1,280 by 720, with a 56 degree vertical field of view. Unless a check says otherwise, use Wednesday 13 January 2027 at 12:00 local time, `Clear` sky and seed 1. The page's cases set these with the capture harness's `when` and `seed` fields.

There are two ways to control time. A still picture or an hours check holds one instant with the local test clock, `clockQA(city).pin(time, sky)`, and ends with `unpin()`. This can go backwards. While it is held, `ctx.clock.current()` gives the held time but `clock.now()` does not, so this item reads hours only from `ctx.clock.current()`. Checks that measure seconds run unpinned from a case started at the right `when`. `game-clock`'s `skip` moves forward only and refuses an identifier used before. Every capture waits for the game, fonts, ground and camera position, and for the event the check names.

Camera positions are east, eye height, south. Eye height is above the ground at the camera, so the page adds the ground height and records the sum. The positions were worked out from the outlines and have not been seen in the game. If a tree, car or slope blocks a view, move along the same line of sight and record the new position.

**The probe.** Milestone 1 adds `plaza-probe` with `open(unit)`, `inspect(unit)`, `move(object, path)`, `clock(time)`, `skip(time)`, `detail(level)`, `hit(part, points)`, `fail(kind)`, `delay(ms)`, `release()` and `counters()`. `clock` pins one instant, and `clock` with no time unpins it. `skip` unpins, moves forward to an instant under a new identifier and lets time run. `fail` and `delay` act inside this item's loader. Its events are `plaza-ready`, `interior-ready`, `released`, `order-paid` and `order-ready`. An unknown argument throws an error that names it.

1. **Milestone 1, records.** Run `node tools/things/bridgeport-plaza-and-walmart/check.mjs records`. It must report 36 records, 32 operating and 4 retired, 28 tenants, 8 shop closing dates and 2,191 rows in `city.json`. The three register tests must pass, and the crosswalk must list the same 36 identifiers. The front widths must add up to 65.48, 10.69, 17.64, 21.82 and 45.55 metres, each within 0.01.
2. **Milestone 1, player view.** Use (2145.4, 1.7, 50.1), yaw 0.640, pitch −0.094, and wait for `plaza-ready`. Walls at their outline must stand across the view. `inspect` must place all 32 corners of the main building within 0.10 metres of the listed points and the corners of the other four within 0.25 metres.
3. **Milestone 1, wide view.** Use (2215, 45, 120), yaw 0.606, pitch 0.254, then (2300, 40, −10), yaw 0.896, pitch 0.274. The main outline must match the city aerial's shape, with Sobeys, Walmart and the end row recognisable. The computed area must be within 1 m² of 18,558 m².
4. **Milestone 1, edge cases for hours.** Pin each instant with the probe's `clock`, in the order given. Walmart must be open at 22:59 and closed at 23:00 on 13 January 2027. It must be open at 17:59 and closed at 18:00 on 24 December 2026, and closed all day on 25 December 2026. Miga must be open at 23:59 on 24 December and closed at 0:00 on 25 December. At 17:30 Kindred must be closed on Wednesday 13 January and open on Thursday 14 January. `inspect` with the name "Zellers" must throw an error that contains it.
5. **Milestone 2, player view.** Repeat the camera of check 2, 35.0 metres from the arch. The arch, both piers, two-colour name, skylight, yellow kerb and recessed doors must match the photograph of 28 April 2022. Then use (2158.64, 1.7, −5.94), yaw 2.211, pitch −0.161, 8.0 metres straight in front of Dirty Drip. Its front must show stone, a timber bracket and no canopy post.
6. **Milestone 2, wide view.** Repeat the first camera of check 3 at 12:00 and at 21:00. The rows, arch and grey roof must read as one building with no gap, overlap or flicker. At 21:00 the Walmart sign and doors must be lit.
7. **Milestone 2, edge case at the doors.** With the clock unpinned from 12:00, walk at 1.93 metres per second through the way in at (2116.42, 10.49) and out at (2111.6, 10.1) into the closed vestibule. Each door must begin to open when the player is 2.00 metres away, within 0.10, and finish 0.80 seconds later, within 0.05. Place a cart between the leaves for 10 seconds. They must not close on it.
8. **Milestone 3, player view.** Use (2214.97, 1.7, −46.73), yaw 1.433, pitch −0.089, 28.0 metres from the front. The charcoal frame, grey band, two green towers, letters, two door banks and winter-empty racks must be visible and match the First Capital photograph, apart from its season.
9. **Milestone 3, wide view.** Use the second camera of check 3. The angled front, brick sides, stone band and glass-block strip must be visible, and Sobeys must meet its neighbours without a gap.
10. **Milestone 3, edge case on the walk.** With the clock unpinned, move the player with the probe along the ten listed points from the Sobeys landing to the covered bay. The path must measure 105.2 metres within 0.5 and take 54.5 seconds within 1.0 at 1.93 metres per second, with no jump and no contact. No leg may cross the main outline except the last one, under Walmart's open bay. At Miga the line must stay 0.31 metres from building point 23, within 0.02, and no object from this item may stand within 0.31 metres of it. `route` with `wide` set must avoid that point and be at least 1.20 metres wide throughout.
11. **Milestone 4, player view.** Use (2229.4, 1.7, −105.6), yaw 0.637, pitch −0.095, 24.1 metres from the end row. Stone piers, brackets, red-brown soffit, separate sign letters and the blue glass above must match the photographs.
12. **Milestone 4, wide view.** Use the second camera of check 3 at 12:00, then at 17:30 on the same Wednesday. Ten tenant fronts must appear in the listed order: seven on the end row and three in the elbow, where Kapoor Sweets shares the Mad Over Spices front. At 17:30 office light must show through the blue glass.
13. **Milestone 4, edge case at the closed floor.** Try the Magnussen lobby's inner door at 12:00. It must stay locked, and no camera position on the walkway may show an empty space behind it. Fire the probe's `fail` on the second-floor model. The simple shell must appear at the right height, and the shops below must keep working.
14. **Milestone 5, player views.** Use these four cameras: Tim Hortons (2288, 1.7, −10), yaw 1.753, pitch −0.050; 66 Bridgeport (2118, 1.7, 75), yaw 1.816, pitch −0.053; Anytime Fitness (2310, 1.7, −20), yaw 0.729, pitch −0.060; and Kindred (1838.2, 1.7, 215.8), yaw −2.940, pitch −0.052. Each building must match its listed materials and name. Kindred's report must say that its look is inferred.
15. **Milestone 5, wide view.** Use (1810, 25, 200), yaw −2.570, pitch 0.319, for Kindred, then both cameras of check 3. Every building must have a finished roof and back. The four pylons must stand within 5 metres of their listed points.
16. **Milestone 5, edge case for season and owners.** At the garden centre, use (2045, 1.7, 75), yaw −0.646, pitch 0.009, 23.3 metres from the middle of the yard. Pin each date in turn. It must be locked and empty on 30 April 2027 at 12:00, open and stocked on 1 May 2027 at 12:00, and locked again on 1 August 2027 at 12:00. Then start the page again with a small test feature named `pylon-and-monument-signs`, which Milestone 5 supplies because the real one has no code. This item must then draw no pylon.
17. **Milestone 6, player view.** Use (2114.63, 1.7, 8.09), yaw 0.639, pitch 0, just inside Walmart's way in, and wait for `interior-ready`. The sales floor, department signs and stocked shelves must be visible, with no empty shell. Walk to the pharmacy, deli and tills on routes at least 1.20 metres wide. Start with enough money, unpin the clock and buy one packaged food at a till. The balance must fall by exactly its price, and ownership must change once.
18. **Milestone 6, wide view.** Repeat the camera of check 2 at 21:00 with the interior ready. The lit sales floor must be visible through the doors. `inspect` must report 8 staffed tills and 12 self-checkouts, or the lower count that the layout reported and the data file records.
19. **Milestone 6, edge cases for loading and closing.** Delay the interior by 10 seconds, approach from 80 metres, then turn back before it arrives. It must be released, the texture bytes and draws that this item reports through `counters()` must return to their earlier values, and nothing may appear. Then make it fail. The door must stay locked, and new attempts must begin 5 and 30 seconds after each failure, within 0.1. Last, start a case inside at 22:59 and let time run. The way out must work at 23:00 and at 23:15, and nobody may enter after 23:00.
20. **Milestone 7, player views.** Use (2184.27, 1.7, −50.98), yaw 1.436, pitch 0, just inside Sobeys. Produce must be the first department. Then enter Moores, Pet Valu, Rogers, KWC Dental, Your Dollar Store, Bulk Barn, Anytime Fitness and Kindred. Each must show its own kind of room and a counter or reception that can be reached.
21. **Milestone 7, wide view.** Repeat the camera of check 11 at 17:30. Every open unit must show a lit room behind its glass, and no two neighbouring rooms may have the same layout. The interiors must stay within 447,700 triangles and 384 draws.
22. **Milestone 7, edge case for closed rooms.** At 14:30, try every inner door in the eight units of check 20, Canadian Blood Services and Sobeys. Each unproven room must be locked, listed as a gap and impossible to see into. Try to enter Kindred at 17:30 on Wednesday 13 January. The branch must be locked while its bank machine still answers.
23. **Milestone 8, player view of an order.** Start a case at 12:15 with the clock running, enough money and an empty right hand. Stand 1.50 metres from the Subway counter front and press E. After `order-paid`, `order-ready` must follow in 45.0 seconds, within 0.5, unless `food-service-orders` is installed. The food must be in the player's hand and the balance lower by its price. At 1.70 metres no order may be offered. Repeat one order at each of the other eleven counters, emptying the hand first. Then order once with the hand and pack full. The food must wait on the counter.
24. **Milestone 8, hours.** `counters` must return 12 on Wednesday 13 January 2027 at 12:15. It must return 1 at 6:00, Tim Hortons, and 4 at 7:00, adding Indulgence, Sobeys and Walmart. At 23:15 it must return 3: Subway, Gino's and Miga. It must return 1 on Thursday 14 January at 2:00, Miga, and 2 on Saturday 16 January at 2:00, Gino's and Miga.
25. **Milestone 8, wide view at night and in rain.** Use both cameras of check 3 on Wednesday 13 January at 23:15 with `Rain`. Only the three open counters may have full sales light. Walmart, Sobeys and the pylons must still be lit. The ground must be wet outside the canopy edge and dry under the canopy, as `surface-weather-layer` reports it.
26. **Milestone 8, edge cases for damage and saving.** Hit one Subway window pane with 20 points. That pane must break and its neighbours must stay whole. Hit one stone pier five times with 20 points. It must keep 75 of 100. With the clock running, pay for an order, save after 20 seconds and reload with the case's `when` set to the saved instant. The pane must still be broken, the food must arrive once and the player must not pay again. Then `skip` to 9:00 the next day, when Subway opens. The pane must be boarded. `skip` a further 24 hours. It must be whole, with one finished repair job in `damage-model`.
27. **Milestone 8, detail.** From the cameras of checks 2, 8 and 11, move straight back in 10 metre steps, ten times each. At each of the 33 positions, compare normal detail with forced full detail at the same clock and seed. No colour channel of any pixel may differ by more than 1 of 255. Leave out any position that falls inside a building and record it.
28. **Milestone 8, performance.** Use Wednesday 13 January at 12:15, after a 10 second warm-up. Walk from Sobeys to Walmart, go in and spend 60 seconds inside, three times. The inspection page has no city around it, so passing there does not prove the whole game's limits. Record it beside the Milestone 1 baseline, and repeat the run in the normal game when the map cell exists. In both, the total must stay within 20 milliseconds at the 95th percentile, 50 milliseconds for any frame, 1,500 draws, 5,000,000 triangles and 2,048 MiB. This item must stay within 220,000 triangles and 120 draws outside, 448,000 and 384 inside, 36 MB of its own textures and 24 drawn people. These totals are the ceilings of `performance-budget`, whose reference laptop is an M1 MacBook Air. Ralph is faster, so a pass on Ralph must be repeated on that laptop. On the reference phone, a Pixel 7, the limits are 35 and 70 milliseconds, 1,200 draws, 4,000,000 triangles, 1,536 MiB and 14 people.
29. **Milestone 8, whole coverage.** Run `check.mjs coverage`. It must list 28 tenants, Kapoor Sweets, Kindred and 12 counters, each with a front, door, hours and interior state. It must list every inferred interior and height as a gap, and no unit may be missing or drawn twice.

## Out of scope

- The streets, traffic signals, sidewalks and bus stops around the lot. The street items own them.
- Parking stalls, parked cars, snow piles and final light poles, which belong to the parking items.
- The Petro-Canada building and pumps, which belong to `gas-stations`.
- Stock control, theft response, jobs, robbery and prescriptions. This item gives those features positions, doors and hours.
- Interiors of the second-floor offices, stockrooms, treatment rooms, donor area and vault, because nothing shows them.
- The older Towers and Zellers stores. Only today's plaza is built.
- Adding the map cell and city ground, which belong to `world-streaming` and `city-terrain-elevation`.
