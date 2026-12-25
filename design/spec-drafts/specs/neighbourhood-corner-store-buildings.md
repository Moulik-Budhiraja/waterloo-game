# Corner store buildings in older neighbourhoods

## Summary

This item builds the small shops with a home upstairs that stand at street corners in the pre-war neighbourhoods of Kitchener and Waterloo. Each has a shop front cut on the angle or set along one side, a flat above and a side door to it. A survey in this spec names 50 buildings, of which 47 are in Kitchener and 3 in Waterloo. Today 23 of them are kept as shops with something above, 22 have been turned back into homes, 4 need one more look and 1 is a one-storey exception. Two of the 50 stand inside the map today. One is 7 Star Convenience at 156 Erb Street West, which the game wrongly draws as a gabled house. It is built first.

## References

All pages and map services were read on 24 December 2026, only to look and measure. Ship none of them.

### The buildings

* [City of Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), last edited about 8 December 2026, give the outline, building ID, address, class, property code and sometimes a year. Property code 471 is retail or office with homes above or behind, 406 is retail converted from a house, 303 is a residence with a commercial unit and 304 is a related mixed code. Do not take the storey count, which is wrong for 132 Ahrens Street West.
* [Historical Vernon City Directories Mapped](https://uwaterloo.ca/library/geospatial/historical-vernon-city-directories-mapped) from the University of Waterloo Geospatial Centre holds Kitchener business listings from 1901 to 2000 with map positions. I joined fifteen editions to the outlines. They hit 405 buildings, 83 of them at a corner away from King Street. Take the corners and years, never a dimension.
* [Ontario lidar surface model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DSM_LidarDerived/ImageServer) and the matching ground model, from the 2025 flight on a 0.5 m grid, give roof height above ground. Take roof and canopy heights. It places a wall only to about 0.25 m.
* [Kitchener 2026 imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer) and [Waterloo imagery, layer 44, spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) show the roofs and canopies. Take roof kind, roof colour and canopy plan.
* [OpenStreetMap way 255578645](https://www.openstreetmap.org/way/255578645) is 7 Star Convenience at 156 Erb Street West, tagged as a convenience store with two levels. It also names most of the present shops in Kitchener.

### Single examples

* [30 Young Street West](https://www.historicwaterloo.ca/buildings/30youngstreetwest), Historic Waterloo. A grocery of 1917 with aluminium siding over brick and a concrete veneer store below, a home since 1975. It stands one lot in from Fountain Street, not on the corner.
* [61 John Street East](https://www.historicwaterloo.ca/buildings/61johnstreeteast), Historic Waterloo. A house of about 1901 gained a grocery in about 1923.
* [Five Point Grocery](https://makinghistory.kpl.org/en/permalink/descriptions6539), Kitchener Public Library, is a 1905 photograph at Frederick and Lancaster streets.
* [Toque magazine, issue 18](https://issuu.com/toquemagazine/docs/toque18final/s/16508439) records that LenJo Bakes opened at Ahrens and Wellington in February 2020. The building at 132 Ahrens Street West was in the directories as a food store from 1924 to 2000.
* [Groceteria, Kitchener and Waterloo list](https://www.groceteria.com/?p=7030) confirms the Lucky Dollar at 163 Victoria Street South from 1975 to 1985. It is one storey and 3.9 m high, the exception here.

### Specs and code

* The [building shell generator](building-shell-generator.md), the [storefront kit](storefront-kit.md) and [commercial unit tenancy](commercial-unit-tenancy.md) are the three dependencies.
* `public/assets/campus.json` holds block 255578645 with the name 7 Star Convenience, two levels, a height of 6.14 m and a gable roof with a rise of 1.16 m. `src/city-homes.ts` and `src/city-skin.ts` draw it as a house.

### Facts I could not source

No open street-level photograph of these buildings was found. So the windows, most wall materials, the ground floor heights, most side doors and who lives upstairs are unknown. Each is a chosen value below, to be checked against a street photograph. Waterloo has no directory map like Kitchener's, so its list may miss some.

## Player experience

I walk west along Erb Street. At the corner of Roslin Avenue there is a plain two-storey box with a nearly flat brown roof. Under a dark sign canopy are one glass door near the corner and a run of shop window. Around the side a covered wooden stair climbs to a second door with a lamp above it. A low grey-roofed part runs back along the side street.

In the older streets of Kitchener one shop has its corner sliced off, with the door in the slice under a brown canopy. One is a gabled house with a square false front. One is a tall house with a low shop around its feet. A few blocks on I pass the same shape with house windows where the shop glass was. The cut corner tells me that it used to be a store.

The side door is somebody's home, and if it is locked, the game says so and lets me walk away. In the evening the shop goes dark at closing while the window upstairs stays lit.

A good version reads as a home and a shop in one small building, with two doors for two uses. No two corners are the same, because each keeps its own outline, roof and height. A bad version looks like a slice of a downtown block or a house with a sign stuck on it. Other faults are the same cut corner on every shop, a stair that leads to a wall, shops on corners that never had one, and every shop still trading.

## Behaviour and numbers

Use metres, radians and the game axes of east, up and south. A height given for a real building is above the ground beside it unless the text says otherwise.

### Which buildings belong here

A building belongs to this item when all four of these are true.

1. It stands on a corner lot, or an official source says it was a neighbourhood store.
2. A directory, a heritage page or a current map records a shop on its ground floor.
3. It has a second floor or a lived-in half storey.
4. It is not on King Street, in the downtown core or in Belmont Village, and it is not a plaza, a supermarket, a factory or a building put up after 1960. The date is chosen.

Only the 50 listed records are placed. Never seed one by chance. Add one only with a dated source for rules 1 to 3.

### Record

Each building is one record with these fields: city building ID, game layout ID, address, streets, outline, form, roof kind, measured heights, shop faces, cut corner, canopy, upper use, side door place, stair kind, state, trade evidence and a source for every field. Mark each field as surveyed, from imagery, from a directory or chosen. The city outline gives the shape and the lidar its place.

### Four forms

|Form|What it looks like|Reference|
|---|---|---|
|Side front|Two-storey box, low-slope roof, shop windows along one street wall, square corner|156 Erb Street West|
|Angle cut|Two-storey box whose corner is cut, with the door in the cut and a canopy that turns the corner|101 Lancaster Street West|
|Gable front|Gabled house end toward the street with a shop below and a square false front|145 Victoria Street South|
|House with store wing|Tall house with a one-storey shop wrapped around its corner|61 John Street East|

A cut corner is an outline edge of 0.70 to 3.00 m at the street corner that turns 22 to 68 degrees at each end. These limits are chosen, and they find the cuts at 101 Lancaster Street West, 119 Joseph Street, 390 Courtland Avenue East and 61 John Street East. If a street photograph shows a cut at the ground floor only, set it by hand under a square upper floor. Otherwise add no cut.

### Heights

The measured roof decides the total.

* Let H be the median lidar height of the main block. For a low-slope roof, the roof and its edge take 0.30 m and the upper storey takes 2.80 m from floor to ceiling line, both chosen. The ground storey is H − 3.10 m, limited to 3.00 to 4.50 m. The upper limit is the shell's retail storey. Any height left over goes to the upper storey.
* H = 6.30 m gives a ground storey of 3.20 m. H = 6.00 m would give 2.90 m, so the ground storey stays at 3.00 m and the upper storey becomes 2.70 m. H = 8.00 m keeps 4.50 m and the upper storey grows to 3.20 m.
* For a pitched roof, take the eave and the ridge from the lidar. The ground storey is 3.30 m, chosen. The upper wall is the eave less 3.30 m. If that is under 2.20 m, the upper floor is a half storey with sloped ceilings, and no room there may be used where the ceiling is under 1.74 m, which is the shell generator's clearance.

The finished floor sits on the highest ground along the shop front, plus no more than 0.02 m at the door. A paved ramp of 1 in 12 takes up any larger difference. Both are chosen. At 156 Erb Street West it climbs from 0.25 m, 0.11 m in 1.32 m.

### The first building: 156 Erb Street West

Local measure s runs west along Erb Street and d runs back from the front. The corner by Roslin Avenue is s = 0 and d = 0 at (796.01, 942.50) metres east and south. A point is (796.01 − 0.86019 s − 0.50998 d, 942.50 + 0.50998 s − 0.86019 d).

The city outline is used with one shift. Lidar walls stand about 0.90 m further west along Erb Street than the city outline, so move it 0.90 m along s. The current game outline already lies there along s, but its front wall is 0.98 to 1.09 m further back, so the new shop front stands on ground that is open today. The eight corners are (0, 0), (7.49, 0), (7.49, 2.02), (10.96, 2.02), (10.96, 14.78), (7.33, 14.78), (7.33, 21.84) and (0, 21.84). The area is 206.7 m², which matches the city figure of 207 m². The neighbour's nearest wall is at s = 14.31 m, so 3.35 m stays clear.

Heights in this section are game heights. The floor is at 0.36 m, which is the base in the current map data. Ground under the outline runs from −0.02 to 0.359 m, so it never rises through the floor.

* **Main block.** It covers the full width from d = 0 to d = 12.00. The lidar roof falls from 6.6 to 6.0 m on its own scale, which is 6.75 to 6.15 m here. The fall is 0.60 m in 10.96 m, or 1 in 18.3, down toward the west. Use ribbed brown metal.
* **Storeys.** The ground storey is 3.20 m, so the upper floor is at 3.56 m. The general rule gives about 3.05 m, but the measured canopy top fixes the window sills. The roof takes 0.30 m. Upstairs is 6.15 − 0.30 − 3.56 = 2.29 m high at the west wall and 6.75 − 0.30 − 3.56 = 2.89 m at the Roslin wall. The upper floor covers 7.49 × 12.00 + 3.47 × 9.98 = 124.5 m² outside.
* **Link and rear wing.** From d = 12.00 to 14.78 a flat link stands at 2.95 m. From d = 14.78 to 21.84 the wing is 7.33 m wide with grey shingles, eaves at 3.05 m and a low ridge at 3.55 m. Both come from the lidar. The clear height in the link is 2.95 − 0.20 − 0.36 = 2.39 m.
* **Shop front.** The front wall is 7.49 m wide. From the corner it has 0.45 m of wall, a 1.00 m door opening, 0.20 m of wall, 5.39 m of display window and 0.45 m of wall. They sum to 7.49 m. The storefront kit gives 5.39 / 1.50 = 3.6, so 4 lights of 1.3475 m. The layout is chosen.
* **Canopy.** The lidar shows a narrow canopy along the first 7.5 m of the front, with its top near 4.40 m here. Build a dark box 1.20 m deep and 7.49 m long with its top at 4.40 m and its underside at 3.35 m. The box face is 1.05 m high and carries the sign mount. The depth is the kit's metal awning depth and the face height is chosen. The ground below is at 0.30 m, so 3.05 m is clear.
* **Setback wall.** The wall from s = 7.49 to 10.96 at d = 2.02 has one 1.50 by 1.30 m window at each floor. Both are chosen.
* **Upper windows.** The front has two 1.50 by 1.30 m house windows at s = 2.25 and 5.24. The gaps are (7.49 − 3.00) / 3 = 1.497 m. The sills are 0.85 m above the upper floor at 4.41 m, just above the canopy top. The Roslin wall has one more at d = 10.40. The west wall faces the neighbour and has none. All are chosen.
* **Forecourt.** Ask ground surfaces for one paved area from s = −4.50 to 7.49 and d = −3.90 to 0. It covers the old front path, whose end is at s = 5.46 where the window now stands. That item has no request call for this today. Until it does, leave the ground as it is. Do not lay a second surface on top.

### The covered stair at 156 Erb Street West

The lidar shows a roof at 5.5 to 5.6 m above the ground on the Roslin side, about 4 to 5 m long and about 2.4 m wide, outside the ground plan. I read it as the cover of an outside stair to the flat, an inference that needs a street photograph.

* The stair stands from d = 4.60 to 8.84 and from s = −2.40 to 0. That is 4.24 m long and 2.40 m wide.
* The first riser is at d = 5.70. The ground before it, from d = 4.60 to 5.70, slopes from 0.150 to 0.213 m, so lay a level pad there with its top at 0.22 m, chosen. The upper floor is 3.56 m, so the climb is 3.34 m. With 18 risers each is 0.1856 m. The player can step up at most 0.20 m. With 17 it would be 0.1965 m, which leaves too little margin.
* There are two flights of 9 risers and 8 treads. A tread is 0.255 m, chosen, so a flight is 2.04 m long. The turn landing is 1.10 m deep at 0.22 + 9 × 0.1856 = 1.890 m. The top landing is 1.10 m deep. The length is 1.10 + 2.04 + 1.10 = 4.24 m.
* Each flight is 1.05 m wide with a 0.10 m rail between them and 0.10 m of rail and post at each edge, which sum to 2 × 1.05 + 0.10 + 2 × 0.10 = 2.40 m. The first flight is on the outer side and climbs away from Erb Street. The second runs back beside the wall. The flat door is in the wall at d = 5.15, in the middle of the top landing.
* The roof underside is 3.56 + 2.10 = 5.66 m. Its top is 5.75 m, about 5.57 m above the ground, which fits the lidar. The door opening is 2.044 m high with 0.045 m of trim, so 0.011 m is left. Rails are 1.07 m high, chosen.
* Boards close the space below the second flight. Posts end at the ground, because a solid body that sinks more than 0.02 m into it is refused.

### The angle cut

Use the outline of 101 Lancaster Street West, whose edges are 9.70, 15.12, 8.69, 1.58 and 14.07 m. The cut is the 1.58 m edge. It turns 34.7 degrees from the Lancaster side and 55.7 degrees from the Louisa side. The square corner it removed would have been 1.58 × cos 34.7° = 1.30 m along Lancaster Street and 1.58 × cos 55.7° = 0.89 m along Louisa Street. So the full sides are 9.99 and 14.96 m. Do not correct the cut to 45 degrees.

* The door opening is 1.00 m wide and centred in the cut. It leaves (1.58 − 1.00) / 2 = 0.29 m each side. The shell generator needs 0.20 m at each end, so the smallest cut that can hold the door is 1.40 m. A cut of 1.399 m gets a window or stays solid, and the door moves to the longer shop side. The 1.43 m cut at 61 John Street East leaves 0.215 m and passes.
* Each street side gets a display run from the cut. Its length is 45 percent of that side, up to 4.50 m, both chosen. The Louisa side is 0.45 × 14.07 = 6.33 m, so it gets 4.50 m in 3 lights of 1.50 m. The Lancaster side gets 0.45 × 8.69 = 3.91 m in 3 lights of 1.30 m.
* The three faces are three frontage records of one shop unit with common corner posts.
* The canopy top is 2.90 m above the ground from the lidar. It is 1.50 m deep with a 0.25 m face, so the underside is at 2.65 m. The depth is the low end of the 1.5 to 2 m seen, and the face is chosen. It runs past each display by 0.30 m, turns the cut with two mitres and follows the measured angles.
* The door and window heads are at most 2.50 m above the floor so that they stay below the canopy. The kit fits its frame inside this opening.
* The roof falls from 7.0 m on the Louisa side to 5.9 m, as measured. With the floor 0.05 m above the ground and a ground storey of 3.10 m, the upper clear height at the low side is 5.90 − 0.30 − 0.05 − 3.10 = 2.45 m.

### The gable front and the store wing

* **Gable front.** For 145 Victoria Street South the eaves are at 7.0 m and the ridge at 9.4 m. The street end is 7.51 m wide, so each roof side rises 2.40 m in 3.755 m, which is 32.6 degrees. The false front is a flat wall across the street end. Its top is at the eave plus 1.20 m, or 8.20 m, chosen, and the gable shows above and behind it. The shop front uses the storefront kit's street section up to 4.00 m. The false front is 0.20 m thick and finished on its back, which the side street sees.
* **House with store wing.** For 61 John Street East the low wing has a flat roof at 3.80 m, inside the measured 3.7 to 4.0 m. The house behind it rises to between 6.5 and 8.1 m. The cut is 1.43 m. A brown canopy turns the cut and runs down John Street. The house keeps its own front door and porch. House windows above the wing roof start at least 0.30 m over it, chosen.

A one-storey wing under 4.9 m in the lidar is part of the building and keeps its own roof.

### Side door and inside stair

Every building with a home above has a door to it that does not pass through the shop. Use a measured place when one is known. Otherwise choose in this order: the side street wall behind the display run, the rear wall, then the shop wall next to a party line. The door stands at least 1.50 m from the nearest shop glass, chosen.

* The door is the exterior door family's residential entry. It fits only an opening of 0.9204 by 2.044 m, so reserve exactly that.
* Behind it is a hall 1.10 m wide with a straight stair 0.90 m wide. The player is 0.58 m wide, which leaves 0.16 m on each side. Both are chosen.
* The number of risers is the climb divided by 0.20 m, rounded up. A climb of 3.10 m gives 15.5, so 16 risers of 0.194 m and 15 treads of 0.255 m, or 3.825 m. With 0.90 m landings at both ends the hall is 5.625 m long. A climb of 3.20 m gives exactly 16 risers of 0.20 m, which is allowed. A climb of 3.201 m gives 17.
* If a straight stair does not fit, use a stair that turns once with a 0.90 m square landing. If that does not fit either, keep the door locked, keep the outside complete and report the site.
* Headroom on the stair is at least 2.05 m, chosen. The floor opening above it follows the stair and has a rail.

This item owns the hall and stair.

### Shops, homes and what is between

The state of the ground floor comes from commercial unit tenancy, in this order of proof: a dated current source, a city class, then unknown.

|State|Buildings|What it looks like|
|---|---|---|
|Shop kept|23|Shop front, canopy and sign mounts. The tenancy record says whether a shop is trading, closed or empty|
|Turned back into a home|22|House windows and siding in the old shop opening|
|Needs review|4|Not placed until the open question in the coverage table is answered|
|One storey|1|Shop with no flat, placed as a plain shop building|

Never infer an empty shop because no name was found. An unknown shop keeps clear glass, a neutral closed display, no name and a locked door.

The shell, the openings and the canopy stay when a tenant changes. Give the sign and window owners one trade word and one limit for each front. The limit is the share of the glass below 2.00 m that posters may cover: 35 percent for a variety store or grocer, 15 percent for takeout, 10 percent for a barber or salon and 5 percent for a cafe or bakery. All are chosen. Always keep the door glass and one light beside it clear.

Of the 16 shops with a known name, 8 are grocers, variety stores or delis, 4 serve food, 3 cut hair and 1 sells pastry. Do not shuffle trades.

### A store turned back into a home

* Keep the outline, the cut corner, the storey heights and the roof.
* Fill each display opening with a framed wall set back 0.04 m from the old face, chosen so its edge catches light. Put one 1.50 by 1.30 m house window in each opening of 1.90 m or more, with its sill at 0.85 m. At 1.899 m the opening gets no window. The limit is 1.50 m plus the shell's 0.20 m at each end.
* Use a siding colour one step away from the wall in the same material family. A brick wall may have a panel of siding or stucco. Never use the same colour.
* The corner door stays as a house door when no other house door is known. Otherwise fill it.
* Remove the canopy unless the imagery shows it. Where it was removed, leave a line of patched wall 0.25 m high at its old height.
* Remove shop signs, hours, counters and shop lighting.

30 Young Street West is the reference inside the map. Its block is 243698191 with corners (1346.49, 179.74), (1348.56, 190.89), (1356.09, 189.50) and (1354.03, 178.35). The street wall is 7.66 m wide. Give the whole street wall a smooth concrete veneer up to 2.90 m, with white aluminium siding above it on every side. Put a house door in the centre and one 1.50 by 1.30 m window each side of it. The height of the veneer and the places of the openings are chosen. The lidar gives a ridge near 6.8 m and eaves between 4.1 and 5.4 m, so upstairs is a half storey.

### Who lives upstairs

The game's 16 flats are the 14 Kitchener shops of class M, 25 Eby Street South with property code 303, and 156 Erb Street West, inferred from its stair. The other 23 − 16 = 7 shops have an unknown upper use. Draw their upper windows, but give them no flat, no address and no resident.

In 8 of the 16 flats the person who runs the shop lives upstairs. The half is chosen. Sort the 16 building IDs from low to high and take every second one, starting with the second. That gives 2002602, 2008321, 2010364, 2011467, 2015461, 2017606, 2022551 and 255578645. The other 8 flats go to people who do not work in the shop. Residents are fictional. Never use the name of a real owner or tenant.

The housing registry decides who lives in a flat, and tenancy decides who runs a shop. If the shop changes hands, the resident keeps the flat until the housing registry moves them. If the shop is empty, the flat stays lived in.

### Light and sound

* Shop light follows the shop's hours from tenancy. With unknown hours the shop is dark after sunset and shows no hours print.
* Flat light follows the person in the flat. With no resident record it stays off.
* One warm lamp hangs over the flat door, 2.20 m above its landing, chosen. It is on from sunset to sunrise, and the night light owner sets its brightness.
* Door, footstep and weather sounds come from their owners. Both stairs are wood.

## States and edge cases

A building moves from old drawing to staged to live. The old drawing, its fixed front door and its wall collision stay until every new part is ready. All three then go in the same frame that the new building appears. Neither house has a skyline shape, because `src/city-skyline.ts` skips anything under 12 m. If staging fails or is cancelled, the old ones stay complete. Requests for one revision share one stage, and late results for an old one are dropped.

* **Player nearby.** Do not swap while any person, vehicle or loose object overlaps the new walls, stair or canopy posts. Wait and try again after 2 s, which is the kit's retry time. Never push the player.
* **Opening and closing.** Doors, locks and blocking belong to door handling. If the shop closes while the player is inside, the way out stays open.
* **Locked door.** A shop or flat without finished rooms keeps a locked door with the normal message.
* **Stair.** The stair is one supported route. A person can stop, turn round and pass at each landing. Inside a flight two cannot pass, so the later one waits at the landing. If a resident is blocked for 5 s, chosen, they go back to the last landing.
* **Jumping.** The player can jump off the open side. A canopy holds a body that lands on it.
* **Damage.** The [damage model](damage-model.md) starts each part at 100 points and has fixed material rates. Register the canopy faces and frames, stair treads, rails, stair posts, infill panels and false front as removable parts of this item. Wood loses one point for each unit of dose, the metal canopy face one for two and the steel frames one for four. One operation carries at most 200. Never change the owner, kind, profile, source or `removable` of a published part ID, because registering a saved part with other terms throws. The kit, the shell and the door family register their own parts.
* **Broken stair.** One broken tread leaves a gap of 0.255 m, and the climb over it is 2 × 0.1856 = 0.371 m, more than the player can step. The route closes until repair, and residents stay on their side of the gap. The player can still jump down from the landing.
* **Broken canopy.** A canopy face can break alone. If both end frames of a section break, that section falls once and stays on the ground until it is cleared.
* **Repair.** The damage model refuses a repair with `occupied` while a body fills the space. It does not queue it, so this item asks again every 2 s. The repair restores the same part under the same ID once.
* **Change of use.** A shop becomes a home, or a home becomes a shop, only through one dated record from tenancy and one from the shell. The change appears on load, or when the player is over 60 m away and the building is out of view. If one record fails, neither shows. Only parts that stay keep their damage.
* **Rain and snow.** Low-slope roofs drain to the measured low side with one gutter there. Snow lies on roofs, canopies and the open landing. The covered stair keeps dry treads except for the lowest two, chosen for blown rain. Snow never blocks the flat door. No shape changes by season.
* **Save and reload.** The damage model saves condition by part ID, and doors save their own state. Save here only the record revision and the state word by building ID. A missing or newer record revision falls back to the published record and is reported once.
* **Bad data.** A record with a broken outline, no ground or two owners is not placed. List its ID and reason. An error thrown in `setup` stops every feature and the map, and one thrown in `update` stops this item and everything that needs it. So never throw for a bad record, and let `setup` return before any building is staged. Catch each staging failure and report it.
* **Outside the map.** The 48 records outside today's map stay as data. They wait for ground and streets. Never place one at height zero.

## Interfaces

Put runtime code, types, tests and `thing.ts` in `src/things/neighbourhood-corner-store-buildings/`. Put Blender scripts, the survey and checks in `tools/things/neighbourhood-corner-store-buildings/`. Put exports and records in `public/assets/things/neighbourhood-corner-store-buildings/`. List every service that it reads in `requires`, because `ctx.get` throws for the others. Never list one that has no code yet, because a missing name stops the whole game at startup.

### What this item uses

On 24 December 2026 these have code: feature modules, placement data, asset pipeline, material library, level of detail, world streaming, `physics-and-ragdoll`, damage model, door handling, exterior door family, building classification, game clock, night light rendering, save state, performance budget and capture harness. The three dependencies have only specs, and so has `building-occupancy-registry`, which tenancy needs. Milestone 1 needs the code of all four. The facade palettes, window family, roof kit, business signs, interior layout generator and housing registry have no code either.

* **Shell.** Call `planShell(record, terrain, kit)` offline and `stageShell(manifest, instance, state, signal)` in play. Read `shell(id)`, listen with `onShell(listener)` and change parts with `applyShellState(id, revision, patch)`. Send every floor, wing, cut and opening in one plan.
* **Shop front.** Bind frontage records with `StorefrontKit.bind(owner, revision, records)`. Read `frontage(key)`, `forUnit(unit)` and `mounts(key)`. Send one record for each street face and one for the cut, with the cut and both returns in order. Keep the hall to the flat out of the shop reservation.
* **Tenancy.** Read `CommercialTenancy.building`, `unit(key, instant)`, `branch`, `hours(branch, channel, instant)` and `publicView`. With no instant they use `GameClock.now()`. Listen with `subscribe`, and only mark the building as changed there. Do the work later in `update`. Never write a tenant.
* **Doors.** The flat door uses the exterior door family's `bind(owner, revision, records)` and `release`. The shop door comes through the storefront kit.
* **Classification.** Read `get('campus-255578645')` and `get('campus-243698191')`, which answer only while their area is loaded. The records have `uses`, `businessUnits` and `unitCount`, but no use for each floor. Today they infer brick and an era of 1961 to 1980 for both, and no home at 156 Erb Street West. Report such differences. This survey decides the shape and the age.
* **Physics and damage.** Use `registerBody` with `mode: 'static'`, `replaceParts` and `remove` for stairs, rails, canopies and walls. The default mode is a loose body. `registerBody` returns `ok: false` with a reason and does not throw, so check it. It refuses a body more than 0.02 m inside a wall, so remove the old walls first and restore them if any call fails. Use `bindOwner`, `registerPart` and `applyBatch` for damage.
* **People and cars.** Residents and navigation test `Physics.walls`, not bodies. Add the new outside walls there with `line`, from the floor − 15 m to the roof, and leave `world` out of the matching bodies' `accepts`. Never use `box` for a stair or canopy, because the player can climb low boxes. Navigation takes outdoor height from the ground, so it cannot route a person up an outside stair. This item moves a resident there through `people.guidance`.

Until each has code: without the housing registry the flats have no residents and stay dark, without the interior layout generator the flat door stays locked, without the business signs the sign mount is a blank face in the canopy colour, and without the other three the shell's own walls, windows and roofs serve. There is no optional service, so each later owner attaches itself through this item's service.

### What this item provides

* `readCornerStores()` returns the 50 fixed records offline, in ascending building ID, with their sources.
* `planCornerStore(record, terrain)` returns the shell plan, frontage records, canopy, side door, stair and state, or a list of errors with field names.
* `stageCornerStore(plan, state, signal)` returns `ready`, `publish`, `rollback` and `dispose`.
* `cornerStore(id)` returns the live view or null. It holds the shop unit, the flat unit, the hall route, the stair route, the sign mounts, the limits for posters and the clear forecourt.
* `applyCornerStore(id, revision, patch)` accepts only the next revision and applies one patch as a whole.
* `onCornerStore(listener)` reports ready, changed, failed and removed once each and returns a function that stops the reports.

The names `/shop` and `/flat` after a building ID are this item's own. Map them to the unit keys of the occupancy registry, which alone creates units. Without a match, report the building and show no tenant. No wishlist item lists this one as a dependency.

### Existing code and other owners

* **Keep** `src/city-homes.ts`, `src/city-skin.ts`, `src/city-facades.ts`, the entries in `campus.json` and their tests. The tests `city`, `city-survey` and `west-villas` check the house doors in the source data and must pass unchanged.
* **Keep the ID** 255578645, because `src/things/phone-network-and-numbers/v1.ts` lists it. Keep 243698191 as well.
* **Replace in play only** the drawn body, the fixed door and the wall collision of those two blocks. The shell generator leaves this swap to the item that uses it. Keep one set of replaced layout IDs. `Architecture.make` returns an empty group for them, as it does for the rail terminal, and `Physics.shells` skips them, because areas that load again rebuild both. At the swap take the live walls whose owner is that layout out of the grid, and put them back on rollback. Outdoors the camera arm tests the same list. The damage model has already registered the old walls as `shell:255578645/0/walls/…`. It must drop them at the next `ready` report. Delete nothing in the source data.
* If another item claims one of the 50 buildings, the earlier published owner keeps it and the later claim is reported. Converted houses that never held a neighbourhood store belong to `houses-converted-to-business`. Main street blocks belong to `main-street-commercial-blocks` and the two King Street items.

## Coverage

The survey gives 23 + 22 + 4 + 1 = 50 buildings, 47 in Kitchener and 3 in Waterloo. Outline areas in Kitchener run from 68 to 331 m² and the middle one is 149 m².

### Shops kept

L is a low-slope roof, where the lidar heights from the 10th to the 90th percentile lie within 1.0 m. P is a pitched or mixed roof. W marks a one-storey part. H is the median height. The class M means the city record says mixed shop and home.

|Building ID|Address|Centre east, south|H (m)|Roof|Class|Food store or other shop listed|Today|
|---|---|---|---|---|---|---|---|
|255578645|156 Erb St W|787, 935|6.2|L W|none|none|7 Star Convenience|
|2008321|132 Ahrens St W|3961, 1343|6.3|L|M|1924 to 2000|LenJo Bakes, Paper Marché|
|2011467|145 Victoria St S|3264, 2351|8.3|P|M|1919 to 1994|unknown|
|2009082|119 Filbert St|5293, 1475|6.2|L|M|1950 to 2000|AURA-LA pastry|
|2001450|114 St Leger St|4421, 1040|6.9|P|M|1924 to 1984|Lao-Thai Super Store|
|2002602|101 Lancaster St W|4698, 877|6.3|L, sloping|M|1930 to 2000|L & L Market|
|2006562|283 Lancaster St W|4647, 185|6.4|L|M|1950|Cut N' Place Hairstyling|
|2010364|127 Water St N|4065, 1636|6.6|L|M|1924 to 1994|A to Z Variety & Grocery|
|2026023|223 Mill St|4371, 3590|7.2|L|M|1924 to 2000|Torreense Store|
|2022478|169 Madison Ave S|4529, 3113|7.2|P W|shop|1940 to 2000|J and P Filipino Store|
|2020286|87 Courtland Ave E|4241, 2888|8.3|P W|shop|1950 to 1956|salon|
|2019234|46 Courtland Ave E|4113, 2736|8.3|P W|shop|1919 to 2000|Jasna's delicatessen|
|2017606|25 Eby St S|4623, 2538|6.7|L|code 303|none found|Pupuseria Latinos|
|2087944|Glasgow and Park|2590, 1754|6.6|P W|shop|1924 to 2000|Tosyn African Grocery|
|2008403|395 Duke St W|3537, 1363|6.5|P W|shop|1919 to 1994|unknown|
|2017863|300 Duke St E|5127, 2599|6.6|P|M|1919 to 1956|unknown|
|2015857|119 Joseph St|3758, 2279|7.5|P W|M|1924 to 2000|The Walper Barbershop|
|2012049|87 Water St N|3986, 1778|7.6|P W|M|1919 to 1966|Pepi's Pizza|
|2010949|269 Frederick St|5113, 1660|8.2|P|M|1924 to 1984|unknown|
|2022551|744 Queen St S|3574, 3149|8.0|P|M|1930 to 1950|unknown|
|2026044|418 Courtland Ave E|5190, 3596|8.6|P W|shop|1956 to 1966|unknown|
|2025466|390 Courtland Ave E|5111, 3537|5.5|L|restaurant|1956 to 1966|Apex Grill|
|2015461|103 Victoria St S|3368, 2217|7.4|P W|M|1940 to 1950|unknown|

There are 14 M rows. The names are one day's map data. "Unknown" never means vacant. 25 Eby Street South is here on its city code and its restaurant alone.

### Turned back into homes

|Building ID|Address|Centre east, south|H (m)|Roof|Shop listed|
|---|---|---|---|---|---|
|243698191|30 Young St W, Waterloo|1351, 185|4.1 to 6.8|P|from 1917, home since 1975|
|2015748|237 Lancaster St E|4879, 2270|6.6|P|1924 to 2000|
|2016226|116 Cameron St N|5234, 2341|6.7|L|1924 to 2000|
|2009037|146 Weber St W|3814, 1454|6.1|P W|1919 to 1966|
|2001809|221 Ahrens St W|3691, 980|7.0|P W|1924 to 2000|
|2000842|36 Guelph St|3108, 1160|7.0|L|1924 to 1994|
|2024890|209 Kent Ave|4991, 3442|7.6|P|1934 to 2000|
|2016521|118 Pandora Ave N|5369, 2384|7.4|P W|1934 to 1994|
|2017037|224 Duke St E|4944, 2460|4.5|P W|1919 to 1956|
|2009337|73 Shanley St|3246, 1496|7.9|P W|1919 to 1966|
|2005406|61 Lancaster St E|4850, 1546|6.6|P W|1924 to 1966|
|2009844|54 Waterloo St|3470, 1567|6.6|P|1919 to 1956|
|2005986|144 Ahrens St W|3935, 1282|7.1|P|1924 to 1956|
|2011316|193 Strange St|2586, 1866|8.8|P|1924 to 1956|
|2002329|93 Lancaster St W|4704, 908|7.5|P|1924 to 1966|
|2012437|18 York St|2307, 1798|7.5|P|1930 to 1956|
|2009519|71 Waterloo St|3414, 1523|6.1|L|1919 to 1940|
|2010688|191 Benton St|3966, 2921|7.8|P|1940 to 1945|
|2025877|195 Highland Rd E|4001, 3571|6.7|L|1950 to 1970|
|2008829|90 Waterloo St|3407, 1421|7.3|P|1940 to 1966|
|2010304|43 Waterloo St|3459, 1631|6.6|P|1940 to 1966|
|2008982|176 Breithaupt St|4009, 1449|7.8|P|1945 to 1966|

The city classes the 21 Kitchener buildings here as homes.

### Review and exceptions

|Building ID|Address|Centre east, south|Open question|
|---|---|---|---|
|2024653|166 Mill St|4257, 3398|Listed once, in 1924|
|2001185|507 Victoria St N|5117, 1156|Listed once, in 1940|
|2010260|139 Queen St N|4657, 1628|Listed once, in 1940|
|Waterloo outline 18738|61 John St E|2214, 914|Whether the store wing is a shop or a home today|
|2016775|163 Victoria St S|3219, 2403|One storey, 3.9 m, now The Guitar Corner. Place it as a shop with no flat|

### Left out on purpose

104 Weber Street West was rebuilt in 2014. 671 Guelph Street is bare ground. Seven Shores at 10 Regina Street North has a roof near 10.1 m, so probably three storeys. 36 Young Street West was not a store.

### Where they stand in the game

156 Erb Street West is about 1,213 m from the map centre and inside the 1,300 m border. 30 Young Street West is about 1,381 m from the centre and still inside the border, which reaches 1,401 m there because of the park. They are 939 m apart. The other 48 are outside. Within Kitchener the closest group has 2 buildings within 40 m of one place, 4 within 120 m and 8 within 300 m.

## Art direction

### Silhouette and materials

* **Walls.** Brick, painted brick, stucco and horizontal siding from the material library. For unknown walls use red brick when the city year is before 1930, and siding for the rest. 156 Erb Street West gets cream siding. All are chosen.
* **Roofs.** Brown ribbed metal with ribs every 0.30 m at 156 Erb Street West, chosen spacing. Pale membrane at 132 Ahrens Street West and 300 Duke Street East. Dark or grey shingle on pitched roofs.
* **Canopies.** A painted sheet metal face in dark brown, dark red or black over a pale underside. 46 Courtland Avenue East has a red one that turns the corner.
* **Stairs.** Brown stained wood with a square post at each corner. Treads are 0.038 m thick with a 0.025 m nose, both chosen.

### Wear

Wear follows use. The shop sill is scuffed up to 0.30 m, the wall below the low side of the roof has faint streaks and each outside tread is greyer on its middle 0.50 m. All are chosen. Do not add broken glass, tags or trash. A reviewer compares the result with the shell generator's approved reference house in the same light.

### Text

This item owns no words. The sign mounts take the shop name from the sign owner. A blank mount must look like a finished panel. Never paint a ghost sign.

### Detail with distance

The middle level merges rails into flat pickets. The far level keeps the outline, the canopy edge, the stair block and the window pattern. Use a lower level only where the level-of-detail service proves that it looks the same.

### Budgets

All budgets are for one building. They are chosen, not measured. Milestone 1 must measure the first building. They are below the shell generator's 32,000 triangles for a bay and the storefront kit's 8,000 for each front.

|Part|Full|Middle|Far|
|---|---|---|---|
|Shell, windows and roof|12,000|3,000|800|
|Shop fronts, up to three faces|10,000|2,500|600|
|Canopy, stair, false front, infill|4,000|1,000|200|
|Total triangles|26,000|6,500|1,600|
|Colour draws|10|4|shared|

All far buildings share one batch of 2 draws, one solid and one glass. Shadow draws and door leaves are counted apart.

* On the laptop the worst view has 2 full, 2 middle and 4 far buildings. That is 71,400 triangles and 20 + 8 + 2 = 30 draws. The performance budget starts a new item at 100,000 triangles and 32 draws.
* On the phone the worst view has 1 full, 1 middle and 6 far. That is 42,100 triangles and 10 + 4 + 2 = 16 draws. The start for a phone is 50,000 and 16.
* Time is at most 1 ms on the laptop and 2 ms on the phone, that spec's start for a new item.
* Allow 76 bytes for each triangle, for 2 vertices of 32 bytes and 3 indices of 4. All levels of one building hold 34,100 triangles and 2.59 MB. Eight buildings take 20.7 MB, under the laptop's 32 MB. On the phone, 4 with all levels and 4 without the full level take 10.37 + 2.46 = 12.8 MB, under 16 MB.
* Add no private textures. Walls, roofs and wood use the material library's arrays, and the shell generator lists its shared set at 6.99 MB in BC7 or ASTC.

## Milestones

```json
[
  {"title":"7 Star at 156 Erb Street West stands as a two-storey corner store","goal":"The wrong gabled house is replaced by the measured box with its sloping roof, rear wing, shop front, sign canopy and covered side stair, and the old body, front door and wall collision go in the same frame."},
  {"title":"Cut corner, gable front and store wing buildings stand on the test lot","goal":"The other three forms are built from their measured outlines and heights, with a shop door in the real cut angle, canopies that turn the corner and a finished false front."},
  {"title":"The flat upstairs has its own door, stair and evening light","goal":"The player and residents can walk from the street to the flat door by the outside or inside stair without entering the shop, and shop and flat lights follow their own people and hours."},
  {"title":"Shops close, change trade or become homes, and damage stays","goal":"Tenancy changes update one building as a whole, 30 Young Street West shows a store turned back into a home, and broken canopies and stairs keep their state after a reload."},
  {"title":"All 50 surveyed corners are recorded and placed where the map allows","goal":"Every record in both cities has its sources, form and state, the two inside the map are live, the rest appear when their ground exists, and the group stays inside its cost with no visible change of detail."}
]
```

## Acceptance checks

### Common setup

These checks come from code, map data and arithmetic. Nothing was run.

Milestone 1 supplies `node tools/things/neighbourhood-corner-store-buildings/check.mjs --case N --out DIR`. It does not exist today. Do not build it on the harness's `run.mjs`, which gives no page, stops at a reload and cannot call `walk` during a case. Serve a build from `withViewBuild` in `tools/build.mjs`, open an own Playwright page with `?qa`, and import `prime`, `settle`, `boundary` and `draw` from `tools/things/capture-harness/browser.mjs`. Run `prime` before each load with `when` 2026-10-06T13:00:00-04:00, `seed` 37 and `sky` Clear. The harness refuses a `when` in UTC. Register one fixture with `registerCapture('neighbourhood-corner-store-buildings', …)`. It supplies tenants, residents, test bodies, damage and forced failures. Prepare it again after a reload.

Use an output folder outside the project, a new desktop Chrome window at 1,440 by 900 pixels and scale 1, an empty save and no sound. Wait for the gates `game`, `fonts`, `terrain` and `pose` and for the ready report of each building named. Under `prime` no frame runs by itself. One second is 60 calls of `__take.advance(tick)`, and timers move only with them. Unfreeze means `walk.freeze(false)`. To change shop hours call `walk.city.elapse(minutes, 'test')` and require true. `walk.clockQA.pin` changes only the time shown and leaves `GameClock.now()` alone.

Call `walk.freeze()` and `walk.controls.clear()`, then await `walk.go(801.395,945.701,1.2903,-0.08)`. This is s = −3.00 and d = −5.50 on the corner, looking at the shop front. The ground data gives 0.0396 m. Require that height within 0.001 m unless a finished surface covers it, and a dry place with nothing in the way.

The harness cameras have a vertical view of 56 degrees and take a position and two angles, so turn each target below into angles. At Erb Street use these in east, height and south.

* C is the normal player camera at the arrival pose.
* W is wide, from (815.991, 7.00, 958.555) to (788.649, 3.00, 939.889).
* S looks at the stair, from (800.916, 2.20, 939.010) to (793.555, 2.20, 936.399).
* R looks at the back, from (777.860, 2.60, 920.710) to (785.174, 2.00, 932.067), below the crown of the tree at (784, 918).
* T looks at the street corner, from (807.322, 2.20, 943.931) to (795.500, 2.00, 941.640).
* D looks at the shop door, from (797.488, 1.90, 946.855) to (795.193, 1.60, 942.984).

At 30 Young Street West await `walk.go(1358,203.5,0.3700,-0.08)` across the street. The ground data gives 2.410 m. Call its player camera Y, and its wide camera YW from (1340, 7.00, 201) to (1351.3, 4.00, 187). Three trees stand near Roslin Avenue at (804, 938), (800, 932) and (794, 922). If leaves hide the stair in S, W or T, hide `walk.woods.group` for one more image.

The test lot is the same Erb Street lot in the private test view only. Hide the 7 Star building there. Lay a level solid pad with its top at 0.42 m from s = −4.00 to 13.50 and d = −1.00 to 16.00, with a ramp of 0.42 m over 3.00 m on its front edge. The ground there reaches 0.418 m, so none comes through. The test corner is at s = −2.00 and d = 0. All other forms stand from that corner.

Each check starts with C, or with Y, takes the wide view at second 1 and acts from second 2. Save images, events and measured parts.

### Checks

1. Milestone 1 stages 156 Erb Street West and captures C, W, S, R and D. C must show one glass door near the corner, four window lights, one dark canopy and house windows above. W must show a nearly flat brown roof that falls away from Roslin Avenue, with no gable. Measure the floor at 0.36 m, the upper floor at 3.56 m, the roof at 6.75 m at s = 0 and 6.15 m at s = 10.96, the link at 2.95 m and the wing ridge at 3.55 m, each within 0.001 m. The outline area must be 206.7 m² within 0.1 m². The front must measure 7.49 m. The canopy underside must be 3.35 m.

2. Milestone 1 tests the swap with C and W. The fixture holds the storefront kit's result for 300 ticks, which is 5 s. For that time the old house must stay whole and its walls solid. Then release the result. In one tick the old body, its fixed door and every wall in `phys.walls` owned by that layout must go and the new ones appear. The skyline must not change. Go to Y and back so that the area loads again, and require no old part. Repeat with a forced kit failure and require the old house, one report and no half-built part. Repeat with a static test ball of 0.30 m radius at s = −1.20 and d = 6.00, inside the new stair. The swap must wait. Remove the ball and require the swap within one retry of 120 ticks. Layout ID 255578645 must stay the same all the time. The tests `city`, `city-survey` and `west-villas` must give the same results before and after.

3. Milestone 1 walks the outside with C at the start and the end. Unfreeze and use the normal walker, first along the front from s = −3.00 to 12.50 at d = −2.50, then on the grass beside Roslin Avenue at s = −4.00 to d = 23.00, and back. In the current map data this route is clear and dry. The body must never enter a wall, a post or the stair. Walk at the shop door and the wall beside it. With no finished shop room the door must stay locked, show "Locked" and leave the player free to move. Under the canopy a vertical ray at s = 4.00 and d = −0.60 must hit its underside at 3.35 m.

4. Milestone 2 stages 101 Lancaster Street West on the test lot with the Louisa side along Erb Street, and captures C, W and T. The full sides are 14.96 and 9.99 m, so it runs from s = −2.00 to 12.96 and leaves 14.31 − 12.96 = 1.35 m to the neighbour. Measure the cut at 1.58 m and its turns at 34.7 and 55.7 degrees within 0.1 degree. The door must stand in the cut with 0.29 m each side. Count 3 + 3 = 6 display lights. The canopy must turn the corner without a gap, with its top 2.90 m and its underside 2.65 m above the pad. In T the door must face the crossing. A cut of 1.400 m must keep the door, and 1.399 m must move it to the longer shop side.

5. Milestone 2 stages the other two forms one at a time with C and W. The gable front is 7.51 m wide with a main block of 14.00 m for the test. Its eaves are at 7.00 m, its ridge at 9.40 m and its false front at 8.20 m above the pad. In W the back of the false front must be closed. The store wing uses 12.00 m of the long side of 61 John Street East, shortened to fit the lot, with a cut of 1.43 m and a wing roof at 3.80 m. Give the height rule H = 6.00, 6.10, 6.30, 7.60 and 8.00 m. The ground storeys must be 3.00, 3.00, 3.20, 4.50 and 4.50 m and the upper storeys 2.70, 2.80, 2.80, 2.80 and 3.20 m.

6. Milestone 3 climbs the outside stair at 156 Erb Street West with C, W and S. Place the player with `walk.go(795.909,938.840,0.5352,-0.08)` in front of the stair at s = −1.78 and d = 3.20. Unfreeze, set the walker's `pace` to 1 m/s and walk up to the flat door and back down. Measure the pad at 0.22 m, 18 risers of 0.1856 m, a turn landing at 1.890 m and a top landing at 3.56 m, each within 0.001 m. The body must have support all the way and 2.10 m of clear height at the top landing. Try the flat door. With no flat rooms it is locked, and the route down stays open. Let the fixture guide one person from `crowd.selected`, by their number, down the stair while the player goes up. They must pass at a landing, and neither may be pushed through a rail.

7. Milestone 3 tests the inside stair in the 101 Lancaster Street West form with C and W. The flat door is in the Louisa side, at least 1.50 m from the shop glass. A climb of 3.10 m must give 16 risers of 0.194 m and a hall 5.625 m long and 1.10 m wide. Walk from the pad through the side door to the upper landing and back at 1 m/s. The route must never enter the shop. Give climbs of 3.200 and 3.201 m and require 16 and 17 risers. Give a building with only 4.00 m of depth for the hall and require a stair that turns, or a locked door with one report, never a stair through a wall.

8. Milestone 3 tests the evening with C and W at 156 Erb Street West. Tenancy, the housing registry and the flat's rooms are the fixture's here, with a shop that closes at 21:00 and a resident who is at home. Call `walk.city.elapse(479, 'test')` for 20:59. Shop, flat and door lamp must be lit. Elapse 1 more minute. The shop must be dark and the flat and lamp unchanged. Move the resident away and require only the flat window to go dark. Remove the shop's hours and require a dark shop with no hours print. The owners who live upstairs must be the eight building IDs in this spec.

9. Milestone 4 checks 30 Young Street West with Y and YW. The street wall must show a smooth lower storey to 2.90 m, pale siding above, a door and two house windows, and no shop glass, canopy or sign. The outline must match the four given corners within 0.001 m and the ID must stay 243698191. Then stage the 101 Lancaster Street West form on the test lot as a home. Its cut must remain, with one house window in each old display opening, a panel set back 0.04 m and a patched line at the old canopy height. Give openings of 1.900 and 1.899 m. The first gets a window and the second does not.

10. Milestone 4 changes tenants at 156 Erb Street West with C and W. The fixture's tenancy feed sends variety store, takeout, barber, cafe and empty in that order, 120 ticks apart, with a fixed camera. Only signs, window dressing, light and the door state may change. The shell, the openings and the canopy must keep the same part IDs. The poster limits must read 35, 15, 10 and 5 percent for the four trades. Then send a change from shop to home while the player stands 59 m away and looks away, and require no change. Move the player to 61 m with the building out of view, and require the whole change at once. Fail the shell half on purpose and require the old state to stay with one report.

11. Milestone 4 tests damage at 156 Erb Street West with C and S. Send damage through `applyBatch` with cause `explicit`, the current part revision and the serial from `next(producer)`, after `bindOwner`. Apply a dose of 99 to the fifth tread from the ground. It must read 1 point and `failing`, show a crack and hold a walking body. Apply 1 more at the new revision. It must break once and leave a real gap of 0.255 m, and the route must report closed. The normal walker must not pass the gap by walking. Break one canopy face with a dose of 200 and require the rest to stay. Then break both end frames, with two doses of 200 each, and require one fall. Call `walk.things.flush()`, reload in the same browser context and require the same missing parts. Start a repair of the tread while a body fills its space. The damage model must answer `occupied`. Clear the space and require one tread with 100 points within 120 ticks.

12. Milestone 5 checks the records without the game, then the live sites with C, W, Y and YW. Count 23 + 22 + 4 + 1 = 50 records, 47 + 3 by city, 16 flats and 8 owners upstairs. Require a source for every field and zero records from chance. Build them twice and require identical files. In the running game require exactly two live buildings, 255578645 and 243698191, and 48 waiting records, each with the reason that no ground exists. When the ground there exists, compare the canopy, cut and roof of 101 Lancaster Street West at its real place with the 2026 imagery. Until then this item reports that part as waiting, and the milestone needs only the two live sites. Feed one record with a crossed outline and one with no ground. Both must be listed and every other record must load.

13. Milestone 5 compares full and reduced detail at C, W, S, Y and YW, and from 30, 60 and 90 m at (804.68, 969.99), (817.36, 997.18) and (830.04, 1024.37), each at height 7 and looking at (792, 3, 942.8). No building stands in these lines. Use Clear at 13:00, Rain at 21:30 and one snow case. Freeze everything between the two images of a pair. In every pixel and colour the difference must be at most 1 of 255. At least one pair must use fewer triangles. Repeat with a broken tread and with a shop door that the fixture opens. Walk through each change of level both ways and require no visible jump.

14. Milestone 5 measures cost on the laptop and phone settings of the performance budget, in its own calibrated session with `registerCost` and real time, not under `check.mjs`. At C turn once through 360 degrees in 6 s, then hold W for 6 s. Run it three times with the buildings and three without. For one building the added cost must be at most 26,000 triangles and 10 colour draws. For the worst group place two full, two middle and four far buildings in the private view at the distances of the closest Kitchener group. Require at most 71,400 triangles, 30 draws and 1 ms on the laptop. On the phone, with one full, one middle and six far, require at most 42,100 triangles, 16 draws and 2 ms. The whole scene must stay within 20 ms at the 95th percentile, 1,500 draws and 5,000,000 triangles on the laptop, and 35 ms, 1,200 draws and 4,000,000 triangles on the phone. Leave and come back ten times. Geometry, listeners and bodies must return to their first settled counts.

## Out of scope

* Shelves, coolers, counters, chairs and staff belong to `convenience-store-interiors`, `hair-salon-and-barber-interiors`, `variety-and-dollar-store-interiors` and `shop-layout-generator`.
* The rooms and furniture of the flats belong to the interior layout generator and the furnishing items.
* Sign faces, lettering and lit signs belong to `business-signage-family`. Paper on windows, notices to rent and the timing of new tenants belong to `vacant-units-and-turnover`.
* Blocks on King Street, downtown and in Belmont Village belong to their own items.
* Porches, meters, vents, house numbers and mailboxes belong to `porches-steps-and-stoops`, `house-exterior-services` and `house-numbers-and-mailboxes`.
* New ground, streets and a wider border belong to the map items.
