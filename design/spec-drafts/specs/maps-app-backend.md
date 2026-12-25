# Maps, places and directions data

## Summary

This item is the data service behind the phone's map. It joins every public place in Waterloo and Kitchener into one record with a name, address, hours, phone number, rating and photos, and it answers searches for places, street addresses, campus buildings and campus room numbers. It also answers directions on foot, by bicycle, by car and by bus or LRT, using the vehicles, closures and traffic that exist in the game at that moment. Every answer says how fresh and how certain it is, and it holds only what the person asking could know. Private rooms, hidden people, crimes in progress and unlisted hours never appear. The service draws nothing. `phone-maps-app`, `city-map-data` and the search screens present its answers.

## References

Web pages were read on 24 December 2026. No timing comes from game footage, because this computer cannot play video. Values come from published data, project code or dependency specs, or are marked chosen.

### Owner-published data

- [City of Waterloo Addresses](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Addresses/FeatureServer/0), edited 2 December 2026, has 55,873 rows. Take the address text and point. Do not import the older `Address_Points` layer, because its schema includes owner names and mailing addresses.
- [City of Kitchener Addresses](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Addresses/FeatureServer/0), edited 8 December 2026, has 132,675 rows, of which 128,251 are active and 4,424 pending. Take the civic number, street, unit, status and point geometry. The latitude and longitude columns were empty in sampled rows.
- [City of Waterloo Traffic Closures](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Traffic_Closures/FeatureServer/0), edited 24 December 2026 UTC, has three rows. Conservation Drive is closed to through traffic from 20 March to 31 December 2026. The west sidewalk of Park Street is closed from 6 May 2026 to 30 June 2027. The Laurel Trail is closed between Seagram Drive and University Avenue West from 10 December 2026 to 6 January 2027 for bridge work. Take the type, dates, reason, detour text and organization.
- [Kitchener's closure list](https://app2.kitchener.ca/roadclosures/list.asp) shows 11 notices. Frederick Street from Edna to Ann is fully closed from 13 November 2026 to 31 August 2027. King Street East from Stirling to Ottawa has local access by stage until the same date. Seven keep two-way traffic. Take the three access rules: closed, local access only and open with delays.
- [Kitchener Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), edited 14 December 2026, has 6,151 segments with flow direction, speed limit and measured average speed fields. [Kitchener Cycling Infrastructure](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Cycling_Infrastructure/FeatureServer/0), edited the same day, has 1,629 rows. [Waterloo Cycling Infrastructure](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/CyclingInfrastructure/FeatureServer/0), edited 22 July 2025, has 1,024 rows. Take facility types and limits for the estimate network described below.
- [Region of Waterloo realtime feeds](https://webapps.regionofwaterloo.ca/api/grt-routes/api/alerts) answered at 09:15 UTC. Take the separation of vehicle positions, trip updates and alerts. The game never polls them.

### Rules and behaviour of real map services

- [GTFS Realtime reference](https://gtfs.org/documentation/realtime/reference/) defines positive delay as late, negative as early and zero as on time. A delay at a stop carries to later stops. Take these meanings.
- [Google Maps directions help](https://support.google.com/maps/answer/144339?hl=en) offers driving, transit, walking and cycling with "Depart at" and "Arrive by". [The Routes API](https://developers.google.com/maps/documentation/routes/reference/rest/v2/TopLevel/computeRoutes) returns up to three routes, a traffic-aware driving option and transit legs with stops, line, times and stop count. Take the request choices and the limit of three.
- [Google's offline help](https://support.google.com/maps/answer/6291838?hl=en) says that offline maps keep driving directions but lose traffic, alternatives and the other modes. Take the clear loss of live data.
- [Google's review score help](https://support.google.com/business/answer/4801187?hl=en) says the score is the average of all published 1 to 5 star ratings. Take the plain average.
- [OpenStreetMap opening hours](https://wiki.openstreetmap.org/wiki/Key:opening_hours), page updated 28 November 2026, separates `24/7`, public holiday rules and `unknown`. Take the rule that unknown hours are a real state.
- [SMATS on level of service](https://www.smatstraffic.com/blog/level-of-service), undated, summarises the Highway Capacity Manual, sixth edition. Urban street speed above 67% of free flow is level B or better, 40 to 67% is C or D, and 40% or less is E or F. Take 67% and 40% as the class boundaries.
- Cycling speed: a [review of cyclist speed measurement](https://www.sciencedirect.com/science/article/pii/S2095756419300960) gives 17.38 km/h and a [Bike Share Toronto thesis](https://utoronto.scholaris.ca/server/api/core/bitstreams/ebd0c30f-8cfe-4b0f-8449-c28c94282481/content) 11.3 km/h for shared bicycles. Only search summaries were read.
- [A GTA V waypoint guide](https://howtovideogame.com/gta-5-set-waypoint/), 29 October 2026, says the route follows roads and leaves the last off-road stretch to the player. Take the stated last stretch.

### Game data and specs

- [Phone network](phone-network-and-numbers.md), [business hours](business-hours-and-staffing.md), [placement data](placement-data.md), [navigation](navigation.md) and [GRT network](grt-network-and-timetables.md) supply the interfaces named below. [Campus rooms](campus-room-registry.md) and [campus buildings](campus-building-registry.md) supply codes and rooms.
- The landmark register release `496ee01b…` in `public/assets/things/landmark-register/` has 2,185 named places with city, address, category, hours, entrances and a list of inferred fields.

## Player experience

The player opens the phone's map outside University Shops Plaza and types "subway". Ten branches come back, nearest first. The first is across the plaza. The branch at 250 King Street West says Kitchener, so it cannot be mistaken for an uptown one. The details show the address, whether the branch is open, when that changes, its number, its rating and any photos. Where nobody has published the hours, the record says "Hours not listed".

Typing "DC 1350" finds the lecture hall in the Davis Centre and its floor. Typing "1350" alone offers the buildings that have a 1350. A room that the public list lacks returns its building with "Room not listed". An office reserved for staff can show its number but never who is inside.

Directions compare walking, cycling, driving and transit. On 17 December 2026 the Laurel Trail is closed south of University Avenue, so the cycling route goes around it and names the closure. If the simulated cars on University Avenue are crawling, the driving time rises. If the next train is late, the arrival moves with it. The player may accept the route, ignore it or ride past the barrier.
In a basement with no signal the player still has the base map, saved places and walking, cycling and driving routes without traffic. This is more generous than the real product, chosen so that a tunnel does not punish exploring on foot. Live arrivals carry the age of the last update instead of pretending to be current.

Residents can use the same answers. Today the "ask directions" choice in `src/connections.ts` appears only in a conversation with somebody in `crowd.selected`, and the reply always points to the player's job target or to the plaza. Milestone 5 adds one hook there. When the player has an accepted route or a chosen place, the reply names that place's street and entrance, limited to what that person knows. Without one, the present reply stays. Bodies made by an activity are outside `crowd.selected` and cannot be asked.

## Behaviour and numbers

### Building one place record

A place ID is `maps/` followed by the owner and the owner's stable ID. Never derive an ID from a name, because 202 normalized names in the register belong to more than one place. Merge sources in this order.

1. Join on an explicit owner ID. A campus shop with ID N joins `site-way-N` or `site-node-N`. This joins 77 of the 126 campus shops.
2. Join on a shared building or unit binding from placement data with the same category and normalized name.
3. Otherwise keep separate records and write the pair to the build report when they have the same normalized name and entrances within 25 m. The distance is chosen as about the width of a large storefront. A person resolves each pair in a checked-in join table.

Names differ in 31 of the 77 joined shops. Use the landmark name as the title and keep the other as a search alias. When a tenancy owner registers a newer name, that name becomes the title and the old one stays searchable for 90 days after the change. The period is chosen for people who remember the old shop.

Each field keeps its own source, revision, date and confidence. Publish these fields.

- Title, aliases, category, city and operator.
- Address. When the register lists "unverified number" as inferred, which it does for 641 places, publish the street only. When "access street" is inferred, which it is for 738 places, publish "Near" with the street.
- Phone number from `business(branch)`. Its keys are JSON arrays such as `["shops","Waterloo",39606027,39606027]`, not register IDs, so the join table stores the key for each place. Today the directory lists only 126 shops, 46 desks and 45 food points. Every other place, including every Kitchener landmark, shows "Number not listed". Omit private lines.
- Entrances with position, support level and step-free state. A place without a verified door uses its registered entrance point and is marked approximate.
- Hours, rating and photos under the rules below.
- State: open, temporarily closed, moved, permanently closed or unlisted.

### Address points

Import both city layers offline. Normalize street words such as ST and AVE, letter case, punctuation and direction words. Keep only active Kitchener rows. This gives 55,781 distinct Waterloo addresses and 70,109 distinct Kitchener addresses. Units belong to their civic address and do not create extra search results.

Eighty-three addresses occur in both cities. Fifty-four pairs lie from 0 to 134 m apart and describe the same property on the city line, such as 976 King Street West. The other 29 lie from 392 to 1,991 m apart and are different places, such as 100 Waterloo Street. Merge a pair at 200 m or less. The limit is chosen inside that gap. The merged row takes its city from the municipal boundary and lists the other as an alternate. The result is 55,781 + 70,109 − 54 = 125,836 address entries.

An address result never shows an occupant, owner or phone number. If a public place shares the address, list the place first and the address second.

### Hours

Until the hours service is built, call `publicView(id,instant)` and `status(id,service,instant)` on the landmark register. They exist today and return the phase, `nextChange` and `nextOpening`, with instants in milliseconds. When `business-hours-and-staffing` exists, its `publicView(place,instant)` replaces them and adds customer notices. Show open, closing soon, closed, opening soon or not listed. "Soon" means that the next change is 3,600 s away or less. This is chosen as time enough to set out. At exactly 3,600 s the state is soon and at 3,601 s it is not. At the closing instant the state is closed, because windows are half-open.

The register marks hours as inferred for 1,714 of 2,185 places. Publish those as not listed. The other 2,185 − 1,714 = 471 may be shown with their source date. A dated exception replaces the ordinary week for its service date. Late windows keep their own service date, so a restaurant open from 11:00 to 03:00 is open at 02:59 and closed at 03:00.

A posted window and actual service can differ. If staff did not arrive, the public view changes only after a posted customer notice. The player's own view also changes after the player tries the locked door, when the door's owner calls `observe`. No door does so today, and `business-hours-and-staffing` will own that call. A resident's view does not change, because no resident records a locked door today.

### Ratings

A rating is a whole number from 1 to 5 linked to a real visit in the world. The displayed score is the sum divided by the count, rounded to one decimal with halves up. One review of 5 shows 5.0 (1). Reviews of 4, 4 and 5 give 13 ÷ 3 = 4.333, shown as 4.3 (3). Fractions are rejected. No review gives a null score and "No reviews yet", never zero.

`reviews-and-ratings` owns reviews. Until it registers, every place shows "No reviews yet". Never copy or invent a score or review for a real business. Rank by rating only when the user sorts by rating. Unrated places then follow rated ones, by distance.

### Photos

A photo record has an ID, place, author label, capture instant, camera pose, width, height, credit and image key. There are two sources.

- A seed photo of the outside of a place, rendered offline from the game's own model with the capture harness on Ralph. Use 480 × 270 pixels, WebP, at most 24,000 bytes, chosen to fill a phone card with a small download. The harness saves PNG and accepts no viewport side under 320 pixels, so capture at 960 × 540 and let the build halve and encode the picture. Make one only when the place's own front is modelled. Label it "Street view" with its capture date.
- Photos that a player or resident chose to publish through `phone-camera-photos`. Private gallery pictures never arrive here.

If all 2,185 places had a seed photo, the set would be 2,185 × 24,000 = 52,440,000 bytes on disk. Load each on request. Order photos newest first, then by ID. Return at most 12 per page, chosen as three rows of four. A place without a photo says so. Remove a seed when its building revision changes, until the build renders it again.

### Search

Normalize with Unicode NFKC, lower case, collapsed spaces and the street words of the landmark register. The register's own function is private, so copy its rules and test that both give the same key for all 2,185 names. Accept 1 to 80 characters. An empty query returns saved and recent places. Longer input is refused with a reason. Accept a query such as "food" as a category.

Rank matches by class, then by distance from the asker, then by ID.

- Class 0 is an exact building code with room, an exact address with city, or an exact place name.
- Class 1 is an exact alias, building code or address without a city.
- Class 2 has every query word as the start of a word in the title.
- Class 3 has every query word somewhere in the title, category, street or neighbourhood.
- Class 4 allows one wrong, missing, extra or swapped letter in words of 5 letters or more. The length is chosen because shorter words become other words.

Return 20 results per page, chosen to fill two phone screens, with a cursor tied to the data revision. Measure distance in a straight line and label it that way until a route is requested. If a class 0 or 1 address exists in both cities, return both with `chooseCity: true`, even when one is much closer. A named city, or a street that exists in only one, removes the question. The address row decides the city, because King Street West has addresses on both sides of the line.

Each new keystroke cancels the earlier query. A late answer is dropped by its request number.

### Campus buildings and rooms

Resolve the code with the building registry, then call `locate(code, number)` on the room registry. Accept "DC 1350", "DC1350" and "dc-1350" by splitting at the change from letters to digits when the text before it is a known code. "E7 4053" needs the known code first, because E7 contains a digit. E7 is a former code. The building registry resolves it to the current record, PSE, Pearl Sullivan Engineering. Its `resolve` and `lookup` are asynchronous and cover every building, but `entrances` covers only loaded areas. Read a far building's entrances from the placement layer `campus-building-registry/entrances`. A number alone searches all public room labels and groups the matches by building.

Map the result as follows. Found gives the title, building, floor, type, public capacity and nearest public entrance. Ambiguous gives every candidate. Retired gives the old label and its successors. Missing gives the building with "Room not listed". Never return the closest number.

The live room registry currently has no production release and reports unavailable. Build a fallback index from the 1,012 frozen identities in `tools/things/campus-room-registry/allocations.json`. They cover 58 parent places. They include DC 1350, DC 1350A and QNC 1501, but not PSE 4053, which therefore returns PSE with "Room not listed". Publish only the building, level and label from this fallback, with the notice "Floor from the public room list". The floor is `?` for 321 rows, which show "Floor not listed", and `basement` for 5. The room registry reads `release.json` once at startup, and its revision is null today, so `locate` and `open` throw. Check its status at startup and use one source for the whole session. A new release takes effect on the next load.

Restricted rooms stay searchable by number when the number is on a public list. Return their public approach and "Staff and permit holders". Do not return occupants, schedules, door codes or lock states.

### What someone could know

Every request names an actor. Filter before ranking, counting or routing, so that a hidden row cannot be inferred from a total.

- Public: listed places, addresses, posted hours, public rooms, scheduled and predicted service, posted closures and traffic on public roads.
- Personal: places the actor saved, visited or was told about, and their own home and commitments. No resident memory records being told a place today. Store it as a resident-model `fact` with this item's ID as provider, the place ID as key and `told` as value. Gossip carries only the station shove story, so it cannot spread a place. No record of a shared home address exists either. Return no contact addresses until `phone-contacts-and-call-screen` or another owner registers a grant.
- Shared: a contact's live position while an accepted share is active. No live sharing exists today. The phone service's `location` only sets the player's own test position for reception, and messaging has just a `location` attachment type with no owner. Return no live positions until an owner registers one. Then stop at once when the share ends and keep no trail.
- Never published: other homes by occupant, private phone lines, people inside, staff rosters, hidden vehicles, police positions, stashes, a crime nobody reported and future random events.

The asker's own observations may update their view. No closure barrier stands in the world today. The owner that builds one calls `observe` when the player comes within 10 m of it, chosen as close enough to read a sign. If that barrier has no notice, the player's requests avoid it for 24 hours from the sighting. The period is chosen to outlast one day's trips. Other people's requests do not change until the closure is posted. A private place that the player discovers becomes a saved pin and does not enter public search.

### One directions request

A request has the actor, start pose, goal place or point, mode, departure or arrival instant, step-free choice and up to three stops along the way. It returns up to three alternatives with distance in metres, moving time, waiting time, arrival, legs, instructions, warnings and data ages. Time formats belong to the app. Keep seconds as numbers and round only for display. A display under 60 s says "1 min". Longer times round to the nearest minute, halves up.

Navigation's `quote` returns one itinerary or nothing. Its `alternatives` field means other goals, not other routes. For the second and third alternatives, quote again with the seconds of every edge already used multiplied by 1.4 through `overlay`, defined under Closures. Drop a result that shares more than 80% of its metres with an earlier one. Both numbers are chosen so that the choices look different on a map. Without `overlay`, return one route.

A long quote can return `more: true` with the sections of its first area only. Then quote again from the last section's end until `more` is absent, before adding times or checking closures. Stop after 40 parts, chosen as about 40 streamed areas of 256 m, or 10 km, and return the reason "Too far for a verified route".

Choose the entrance with the least total time that the actor may use. For "Arrive by", search departures backwards and return the latest one that arrives at or before the instant. If none remains, return the earliest arrival and mark it late.

If the start or goal is within 25 m of the network but off it, add a last stretch measured in a straight line at walking pace, marked "no mapped path". The 25 m is chosen as a yard or small lot. Beyond that return `uncovered` with the straight-line distance. Never invent a path through a building. Navigation does not do this. Its walking start must lie inside a path's width, and its driving start must lie within 0.000001 m of a lane line. This item therefore finds the nearest usable edge itself and gives navigation the point on that edge.

### Walking and driving

Use navigation's `quote`. Walking uses 1.33 m/s, navigation's unassigned walking pace, plus its gate and signal waits. Driving uses lane limits, turns, one-way rules and signal waits. Its `departure` is navigation's own elapsed simulation seconds, not a clock instant. Pass `nav.elapsed` plus the seconds from now to the requested instant. Signal waits come from the 80 s junction controllers where one is registered and from the older 66 s cycle elsewhere. A quote made before navigation is ready throws "Navigation pending", so keep the request waiting until it is. The total includes walking to the parked car and from parking to the entrance. `parked-vehicles` can supply free spaces and `parking-payment-and-permits` the rules and prices. Until then use the nearest public parking area in map data, mark it "Parking not checked" and never promise a space. A driving request with no known vehicle still gives a quote that starts at the nearest lane.

### Cycling

Navigation currently accepts only `walk` and `drive`. For any other mode it returns nothing, exactly as if no route existed. Milestone 3 adds the profile mode `cycle` to navigation as an additive value, agreed with its owner, and a list `modes` on the navigation service that names what it supports.

The mode alone is not enough. Navigation's ground network, built by `tools/things/navigation/pack.mjs`, holds `foot`, `approach`, `steps` and `bike` rows only. Roads exist only as one-way car lanes that do not join it. Milestone 3 therefore also adds cycling edges for the `road` and `service` rows of `campus.json`, joined to the ground network wherever their centre lines meet or cross at the same level. These rows have no direction, limit or cycling permission. Take direction and limit from the `flow` and `speed` fields of `tools/things/navigation/roads.json`. A road without a match counts as two-way at 50 km/h, chosen as the usual urban limit. Cycling edges are for `cycle` only, so walking and driving results do not change.

A cyclist rides on `bike`, `road` and `service` edges in the legal direction, and walks the bicycle on `foot` and `approach` edges. Steps are excluded unless no other route exists, in which case the route warns "Carry your bike".

Ride at 15 km/h = 15 ÷ 3.6 = 4.167 m/s. This is chosen between the 11.3 and 17.38 km/h figures above, because phones quote for ordinary riders. Walk the bicycle at 1.33 m/s. On a road that has a cycle facility use the plain time as the cost. On a road without one, multiply the cost by 1.3 when its limit is above 40 km/h. The weight is chosen so that a quieter route up to 30% longer wins. It never changes the time shown. `bicycle-riding` may replace the pace for its rider through `profile.pace`.

If `modes` is missing or lacks `cycle`, return "Cycling directions unavailable" and keep the other modes. Never show a walking route as a cycling one.

### Traffic

Measure the cars that exist. For each 100 m section of a drive lane keep a sliding window of 300 s with the distance that cars covered and the seconds they spent there. The length is chosen to separate a junction approach from the block behind it. The window is chosen to cover at least three signal cycles: 300 ÷ 80 = 3.75 at controlled junctions and 300 ÷ 66 = 4.55 at the others. Speed is total distance divided by total time, so standing cars count. The ratio is that speed divided by the section's free-flow speed, which is its length divided by the free-flow time of its pieces in `lane.speeds`. Limit the ratio to the range 0.05 to 1. The floor of 0.05 is chosen so that a full stop gives a finite time.

A section needs at least 3 different vehicles and 60 vehicle-seconds to be live. These minimums are chosen so that one van does not paint a street red.

- Clear: ratio above 0.67.
- Slow: ratio above 0.40 and at most 0.67.
- Heavy: ratio at most 0.40.

Cars move only in the streamed areas around the player, so a distant section is never live and uses typical traffic. Drivers aim for 0.822 to 1.042 of the free-flow speed, so free traffic is always clear.

Exclude parked cars, cars held by a scripted scene and time spent waiting at a red signal, because navigation already adds signal waits. A driver has no record of a signal wait, and `wait` is only its all-way stop timer. Derive the wait instead. A car is waiting at a red when it moves below 0.5 m/s, its lane's next stop line shows red or amber, and it is within 60 m behind that line. The speed is chosen as slower than walking and the distance as about ten queued cars. Stop excluding a car once that line has turned green while it waited, so that a queue that fails to clear counts.

Without a live section use the typical time. Multiply free-flow time by 1 + 0.15 × (0.9 × d)⁴, where d is `trafficDemand(hour, day, campus)` from `src/traffic-hours.ts`, with `campus` true for a campus road. It returns 0.0022 to 1. This is the common volume-delay curve, with the 0.9 chosen to keep an ordinary peak below capacity. At d = 0.0022 the factor is 1.000. At Thursday noon d is 0.718 on a street and the factor is 1 + 0.15 × 0.646⁴ = 1.026. At d = 1 it is 1 + 0.15 × 0.6561 = 1.098. Label this "Typical traffic". For a departure more than 1,800 s ahead always use typical traffic. That limit is chosen because the present queue will have changed.

For example, University Avenue West lane 8 is 2,761.010 m long. Adding the free-flow time of each piece, at 11.989 to 12.4 m/s, gives 222.671 s before waits. At a ratio of 0.40 it takes 222.671 ÷ 0.40 = 556.7 s. At the 0.05 floor it takes 4,453.4 s.

### Closures

A closure has an owner, ID, affected modes, geometry or edge IDs, start, end, access rule, reason, detour text, source and revision. The access rule is closed, local access only, or open with delays. Active means start ≤ departure < end. A closure that begins during the trip applies to edges reached after it begins.

- Closed removes the edges for the affected modes. A sidewalk closure leaves the road open to cars.
- Local access only allows a route whose start or goal lies inside the closed length. It bars passing through.
- Open with delays keeps the edges and adds the notice. It adds time only when traffic is measured.

Read closures from registered owners and, once it is built, from GRT `alerts`. Navigation's `change(owner, revision, patch)` is a call that closes edges for everybody. Its records are private and it sends no event. Milestone 3 adds a read-only `closures()` to navigation that lists the owner, revision and edge IDs, and `on('change')`. Quotes obey those records already, so this list only explains a detour. `construction-projects-and-detours`, `road-work-zones` and `transit-disruptions` own the works. Until they register, ship a dated notice pack with the 3 Waterloo and 11 Kitchener rows listed in the references. The pack affects directions requests only. It does not call `change`, because no barrier stands in the world yet. The notice names the city and the dates. When an owner registers the same source ID, the owner's row replaces the pack row in the same revision.

This needs one additive field on navigation requests: `overlay {revision, closed:[edge], seconds:{edge:number}}`. A number in `seconds` replaces that edge's travel time while the route is chosen. This item then adds up the shown time from the unweighted or measured times. The overlay applies to one quote and changes no other actor's route. The shared cache of recent quotes must skip a request that has one. Milestone 3 adds it with the navigation owner and lists `overlay` in a second list, `features`, on the service. Navigation silently ignores an unknown field today, so only this list can tell. If `overlay` is not listed, quote normally, check every part of the result against the closures, and try again with up to three `via` points, one beyond each end of the closure and one on the posted detour. If no route avoids it, return the best route with "Passes a reported closure".

### Transit

When the GRT service exists, call its `journeys` and join its walking legs with navigation quotes. Until then this item joins the two fallback timetables below with walking quotes itself. Return the stop name, platform, route, headsign, departure, arrival, number of stops, scheduled time, predicted time, delay and status. A positive delay is late. A cancelled trip is never offered. A trip more than 30 s old in its last update is marked "Updated N s ago". Refresh open directions every 30 s. The interval is chosen so that a walker covers at most 30 × 1.33 = 39.9 m between updates.

A connection needs arrival strictly before departure, including the walk between stops. When a delay breaks a connection, withdraw that itinerary and quote again from the traveller's current safe position. Ties go to fewer changes, then fewer walking metres, as the GRT spec says. The default search horizon is its 48 h.

Buses come from the GRT service, which is not built. Until it is, use the 33 dated pickups of route 13 in `src/ion-day.ts` through a read-only adapter and mark other bus travel unavailable. The adapter calls `Shift.service()`, which already applies `Shift.delays` and `Shift.cancelled`. Those two hold bus pickups only. LRT times come from the registered rail timetable provider. Until `ion-line-operations` registers one, read the `rail` table in the same file. It has 173 trip rows, 83 and 90 by direction, on service date 17 December 2026 from the first shift onward. Each row holds the trip and its arrival and departure at two stations, University of Waterloo and Laurier – Waterloo Park. A train has no delay or cancellation field. For a running train compute the delay as `shift.now` + `run.eta(i)` − the scheduled arrival, in seconds. `eta` is never earlier than the timetable, so this is never negative. Show 0 to 30 s as on time, chosen because `eta` assumes a steady 10 m/s. A train that has not entered the area has no live time and shows "Scheduled". Delays and cancellations of other trains need a provider through `registerRail`. For other dates use the same clock times with the label "Estimated from 17 December". `Shift.estimated` is already true on every other date. For rail travel beyond those two stations say that LRT times are unavailable. Once GRT is built, also offer its buses 7 and 302. Never extrapolate a train to a station with no row.

### Following a route

Directions are a quote. Accepting one creates a watch with the itinerary, current leg and last confirmed point. The watch asks for a new quote when the traveller is more than 25 m from the route for 5 s, when a closure or cancellation touches the remaining legs, or when the predicted arrival moves by 60 s or more. These values are chosen to ignore jitter and crossing the street. Never send two reroutes within 10 s, chosen to stop flicker, except for a closure or cancellation. Leaving the route is never an error.

`waypoints-and-gps-route` draws and steers. Until it exists the watch only emits data events.

### Data use and offline answers

Ask `can(request)` and then `admit(request)` before live work for the player. The phone service accepts only the actor `player`, so residents and other callers skip this step. The byte sizes are chosen for compact JSON: 20,000 for a result page, 30,000 for directions, 8,000 for details, 24,000 for a photo and 2,000 for a 30 s refresh. One hour of refreshes is 120 × 2,000 = 240,000 bytes, which is 0.008% of the 3,000,000,000 byte monthly allowance. Every admitted event adds a permanent row to the phone's save, so do not admit each refresh. Admit one event of 240,000 bytes when live directions open and another each hour, and use `can` with 0 bytes before each refresh. Bytes are charged at admission and are not returned. Call `complete(handle)` once when the work ends or `release(handle)` on cancellation. Neither takes an outcome.

The phone shows 0, 1, 3 or 4 bars, and data needs 3 or 4. With 0 or 1 bar, no charge, airplane mode, no allowance left or a suspended plan, use the stored base pack. It holds names, addresses, room labels, entrances, the network and the last details opened. Search works in full on that pack. Mark cached hours with their retrieval date. Show the last live departures for at most 1,800 s, then fall back to the timetable marked "Scheduled". The limit is chosen to match the traffic horizon. A request that loses signal finishes with the offline answer.

## States and edge cases

- **Starting:** `setup` must never throw or wait for a pack. An error in any feature's `setup` stops every feature and the map with it. Return the service with status `loading`, load the packs afterwards and catch every error. Search returns "Maps are loading" until the base index is ready. Then connect optional providers one at a time. A missing provider sets its own field to unavailable. It never blocks search. An error in `update` removes this item and the items that need it, so catch errors there too.
- **Failed data:** if the first load fails, the status is `unavailable` and the old map keeps working. Validate digests, references, city, finite coordinates and unique IDs before switching revision. Keep the last valid revision after a failure and retry after 1, 5 and 30 s, chosen to clear a brief fault without a loop. Then wait for a new revision or restart.
- **Late results:** each request holds the service generation, request number and data revision. Drop a mismatch without calling the listener. Release its phone handle.
- **Cancellation:** closing the map aborts searches, quotes and photo reads. An accepted watch continues until it is cancelled or completed.
- **Skipped time:** recompute status at the final instant. Do not replay departures or notifications for the skipped interval.
- **Saved game:** store recent searches, saved places, discovered pins, observed barriers and the accepted request with its stable IDs. Do not store results, vehicle positions or predictions. Keep the 20 newest recent searches, chosen as one result page. An unknown ID after an update stays as a named pin at its last point.
- **Damaged save:** skip an invalid entry, keep the rest and report the count. The feature host rejects and protects the whole record when `accepts` returns false. `accepts` therefore checks only that the record is an object with a known version and arrays in the right fields, and `setup` filters the entries.
- **Suspended phone:** cached answers remain. The computer version in `in-game-web` uses its own connection.
- **Place closes for good:** remove it from ordinary search at once. A saved copy says "Permanently closed". Its phone line follows the phone spec.
- **Demolished or blocked entrance:** use another verified entrance. Without one, route to the nearest reachable public point and state that the entrance is blocked.
- **Goal closed on arrival:** give the route with "Closes before you arrive" when the predicted arrival is at or after closing.
- **No route:** return the reason and the first blocking closure, gate or missing coverage. Offer other modes that work.
- **Same start and goal:** return zero metres, zero seconds and one arrived instruction.
- **Two owners claim one closure or place field:** keep the established owner, reject the second and report both names.
- **Unknown request:** an unknown mode, category, field, access rule or provider kind returns an error that names it. It is never ignored.
- **Slow listener:** queue events and deliver them after the change has finished, one listener at a time, and catch each listener's error. Drop a listener's older `updated` events for the same record when more than 100 wait, chosen as far above ordinary use.
- **DST and midnight:** use game-clock instants, which are milliseconds, and service dates. Never compare displayed clock text. Read the present time from `ctx.clock.current()`, which follows a pinned test time. The clock service's `now()` does not. `current()` gives a date, a fractional `minute` and an `offset` in minutes, so the instant is `Date.UTC(year, month − 1, day)` plus (`minute` − `offset`) × 60,000, rounded, as the clock's own setup does. Convert a timetable's seconds with `serviceInstant(date, seconds)`.
- **Removal:** the service unsubscribes, aborts work and releases handles. The old map keeps working.

## Interfaces

### Files and service

Put runtime code in `src/things/maps-app-backend/`, with `index.ts` and `thing.ts`. Put importers, the join table, the notice pack, reports, tests and `check.mjs` in `tools/things/maps-app-backend/`. Put versioned packs in `public/assets/things/maps-app-backend/`. Declare `game-clock`, `navigation`, `placement-data`, `phone-network-and-numbers`, `landmark-register`, `campus-building-registry`, `campus-room-registry` and `resident-model` as required. All eight exist in `src/things/`. `ctx.get` throws for an ID that is not in `requires`, and a required ID that is missing from the catalogue stops every feature. There is therefore no optional `get`. An optional owner lists `maps-app-backend` in its own `requires` and calls a `register` function below. `business-hours-and-staffing`, `grt-network-and-timetables`, `phone-shell` and `reviews-and-ratings` have no runtime folder today, so the fallbacks above are the first build.
Four shared files need an edit. `src/main.ts` lists its test controls by hand, so add a `maps` getter to the `walk` object. `src/traffic.ts` gets the sampling hook, `src/connections.ts` the resident hook, and `src/things/navigation/` with its pack builder the additions of milestone 3.

The service exposes:

```text
status() -> revision, coverage, provider states
search({actor, text, at, near, city?, category?, sort?, cursor?}, signal)
place(actor, id, at, signal) -> details with field sources and ages
photos(actor, id, cursor, signal)
directions({actor, start, goal, mode, depart | arrive, stops, stepFree}, signal)
watch(actor, itinerary) -> position(pose), on(event), cancel()
traffic(bounds, at) -> section, ratio, class, live | typical, age
closures(actor, bounds, at)
save(actor, id), forget(actor, id), observe(actor, sighting)
registerPlaces, registerReviews, registerPhotos, registerClosures,
registerRail, registerTraffic, registerHours, registerBus,
registerLocation  (owner, provider) -> remove()
on(event, listener) -> remove()
```

Results are immutable. Provider registration checks the owner and a rising revision. Queries never change the world.

### Dependencies

- **Phone network:** use `business`, `can`, `admit`, `complete`, `release`, `status` and `subscribe`. Include the actor `player`, device, channel `data`, bytes and stable event ID.
- **Business hours (not built):** use `publicView`, `status` and `subscribe`.
- **Placement data:** use `query` and `coverage`. `query` returns a handle, and `release` is on that handle. Show partial coverage as partial.
- **Navigation:** use `quote`, `project` and `elapsed`. The additions of milestone 3 must not change the result of a request that omits them.
- **GRT (not built):** use `stops`, `station`, `departures`, `vehicles`, `alerts`, `journeys` and `on`. This item never accepts a journey for a resident.
- **Landmarks, buildings and rooms:** use `search`, `get`, `near`, `bySource`, `publicView`, `resolve`, `lookup`, `open` and `locate`. Release the handle that `near` returns.
- **Traffic:** read `lane`, `s`, `velocity` and `id` of each `Driver`. Add one read-only sampling hook in `observed(time)` in `src/traffic.ts`. It runs after cars have moved, and `physics-and-ragdoll/cars.ts` calls it when cars have physics bodies. When a car turns, its lane changes and `s` starts again, so the sampler keeps the previous lane and `s`. Do not use `Traffic.signals`. It holds one owner, junction control. The hook must not consume a random number.

### Consumers

- `city-map-data` depends on this item and reads place and address records, so this item must start without it. Its better geometry arrives through placement data.
- `phone-maps-app` uses all queries, calls a business through the phone service and shares a place ID with a title and address. A shared ID opens under the receiver's knowledge.
- `map-search-and-layers`, `room-and-building-finder` and `full-map-screen` use `search`, `chooseCity`, categories and `closures`.
- `waypoints-and-gps-route` uses `directions` and `watch`. `transit-map-overlay` uses GRT directly for vehicles.
- `reviews-and-ratings` calls `registerReviews` and reads place IDs. `phone-camera-photos` calls `registerPhotos` after the user publishes.
- `business-lifecycle` and `commercial-unit-tenancy` publish openings, moves and closures through `registerPlaces`.
- `in-game-web` reads `place`. Residents and conversations use the same `search` and `directions` with their own actor.

### Existing code

Keep `label('phone.home.map')` and its `this.map(false)` action in `src/connections.ts`, the atlas, pins, `places`, `drawMap` and `mapEvent` in `src/hud.ts`, and the ten destination records. `phone-shell` and `phone-maps-app` decide when the button opens the new app. `src/hud.ts` already has one dropped pin, with `dropPin`, `clearPin` and `pinText`. It lives in memory only and is not a saved place, so leave it alone. Keep `tests/places.test.mjs`, the map icon rule that a record needs `permitted: true`, `src/ion-day.ts` and `Shift`. Existing saves need no migration, because every stored key is new.

## Coverage

Node scripts counted the following in the data on 24 December 2026.

```text
landmark register: 2,185 places. Waterloo 923, Kitchener 1,262
  shop 532, pitch 370, restaurant 350, office 195, worship 164, clinic 134,
  grounds 133, school 127, residence 47, bar 28, platform 19, restricted 19,
  hotel 18, response 15, library 11, theatre 10, nightclub 8, hospital 3,
  mall 1, market 1
  hours inferred 1,714; number unverified 641; access street inferred 738
campus.json: shops 126 (77 joined to the register by ID, 49 not), foods 45,
  blocks 2,391, streets 7,344, drives 41, parking 974
room allocations: 1,012 IDs in 58 parent places
addresses: Waterloo 55,781 distinct, Kitchener 70,109 distinct active,
  in both 83, at 200 m or less 54, merged total 125,836
```

Residences, restricted sites and schools follow the knowledge rules. The 19 platforms are the 19 ION stations. Bus stops come from the GRT service.

Navigation's verified network covers only part of Waterloo today, and its worker reads it in areas of 256 m. Directions must still reach both cities. Milestone 5 builds an estimate network from OpenStreetMap centre lines for both cities, checked against Kitchener Roads and the two cycling layers. It holds centre lines, direction, limit, allowed modes and joins, and no lane or sidewalk position. It answers quotes only, marked "Estimated route", and nobody walks or steers along it. Where `road-network-geometry`, `sidewalks` or navigation registers a verified area, that area replaces the estimate as one revision. Join the two at named boundary nodes so that a trip can cross. Credit OpenStreetMap contributors under the ODbL and each city's open data licence.

The final build report must show every row above as a searchable record, and all 125,836 addresses and every public place with a projected access point, or a named reason such as a parcel with no public road. The release fails on an unexplained row. Reimport creates a new revision and never edits IDs in place.

## Art direction

This item adds zero triangles, zero draw calls and zero MB of texture memory to the world. Seed photos use the game's existing materials and light, taken at 12:00 on a clear day from public ground, with the entrance in the middle third of the frame and no readable face or licence plate. Decoded, each takes 480 × 270 × 4 = 518,400 bytes, and twelve take 6,220,800. The app releases them when its page closes.

## Milestones

```json
[
  {"title": "Join public places and addresses and search them", "goal": "Merge campus shops, food points, landmarks and both cities' address points into stable records with city, address, hours and phone number, and answer ranked searches filtered by what the asker could know, online and offline."},
  {"title": "Find campus rooms and show ratings and photos", "goal": "Resolve building codes and room numbers with an honest answer for unlisted rooms, and serve ratings and photos through registered owners with true empty states and rendered seed photos."},
  {"title": "Give walking, cycling and driving directions with closures and traffic", "goal": "Add cycling edges, the cycle mode, the overlay and the closure list to navigation, quote all three modes, avoid active closures, measure congestion from simulated cars, fall back to typical traffic and keep an accepted route current."},
  {"title": "Give transit directions with live buses and trains", "goal": "Join walking legs to route 13 and rail departures from the built-in timetable, or to GRT where it is built, carry delays, cancellations and missed connections into the arrival, and mark scheduled or old data plainly."},
  {"title": "Cover both cities and prove cost and recovery", "goal": "Give every public place and address in Waterloo and Kitchener an access point and directions, connect every provider and consumer hook, let a resident who is asked name the player's chosen place, and pass the restart, privacy and performance checks."}
]
```

## Acceptance checks

These checks come from code and data. None has been run. Milestone 1 delivers `node tools/things/maps-app-backend/check.mjs --through N --out DIR` and extends it with each milestone. On loopback with `?qa` it exposes `walk.maps` with `setCase`, `search`, `place`, `directions`, `watch`, `bars`, `hold`, `reject`, `release`, `provider`, `trace` and `stats`. None of these exists today. `setCase` installs named fixtures and freezes unrelated actors. A fixture is installed again after a reload.

Run the checks as capture harness cases, except checks 14 and 15, which need real time or a reload. The maps fixture performs each timed request from its `observe` hook, which runs every tick. Each case has `viewport` [960, 540], `sky` Clear, `seed` 421 and `when` such as `2026-12-17T12:00:00-05:00`. The harness sets the game's clock from `when`, which must be a whole minute. Replacing `Date` alone does not. In `?qa` the time is pinned, so trains, delays and ages stand still between steps. To start on an exact second, use the existing `game-clock` fixture with `date`, `minute` and `second`. To let time pass, call `walk.clockQA.pin(instant, 'Clear')` with a later instant in milliseconds. Register the fixtures with `registerCapture('maps-app-backend', ...)` and make its `ready` wait for `walk.maps` status ready.

`walk.go(east, south, yaw, pitch)` is asynchronous and draws the frame itself. It does not refuse a bad place in `?qa`, so assert that `walk.info().blocked` is false after each move. Save the player's view and a separate fixed camera, plus the JSON result. For both kinds of camera a yaw of 0 faces north and a positive yaw turns west. Fixed cameras below give east, height, south, yaw and downward pitch, with the harness's 56° field of view. They were computed from footprints and `ground.bin` without trees, and nobody has seen them. Compare distances to 0.1 m and times to 0.1 s unless a check says otherwise.

- **Plaza:** player (376.5, −244.87, −1.1088, 0.16). Requests start here. Two other shops hide the Subway from this point.
- **Shop:** player (321.3, −278.6, −2.678, 0.1), 15 m in front of the Subway door at (327.98, −265.23). Wide camera (300, 25, −315, −2.629, 0.262), aimed at that door. Checks at Plaza take their two views here.
- **Davis:** player (21.41, −319.976, 1.833, −0.112). Wide camera (60, 30, −335, 1.922, 0.457), aimed at the near front of the Davis Centre.
- **Trail:** player (198.88, −187.18, −2.235, 0.16), facing along the Laurel Trail toward the goal. Wide camera (235, 35, −140, 0.576, 0.563).
- **Street:** player (492, −259, −2.643, 0.14), facing University Avenue. Wide camera (508, 22, −265, 2.629, 0.516), aimed at lane 8 at (498.2, −247.6).
- **Station:** the bus platform at stop 1262. Player (85.7, −449.7, −2.35, 0.13). Wide camera (78, 16, −420, −0.418, 0.296).
- **Platform:** the southbound side of the ION platform at University of Waterloo, 98 m from Station. Player (71.15, −352.71, 0.669, 0.1), looking along the platform to where a train stops, centred near (55.0, −370.9). Wide camera (43.97, 15.1, −348.19, −0.955, 0.328).
- **Park:** player (839.99, 336.23, 0.71057, 0.093). Wide camera (820, 50, 300, −2.637, 0.903).

1. Milestone 1 at Plaza, 12:00. At 0 s search "subway" from the player's pose. Expect 10 results, 7 in Waterloo and 3 in Kitchener. In order they lie at 52.6, 1,134.3, 1,813.0, 2,588.9, 2,847.5, 4,183.6, 4,443.6, 4,479.4, 4,953.2 and 9,473.5 m, to the nearest entrance. The sixth, ninth and tenth are the Kitchener ones. The first is `site-way-39606027`, at hypot(376.5 − 327.98, −244.87 + 265.23) = hypot(48.52, 20.36) = 52.6 m. The second is `site-node-1672912638` at 50 Westmount Road North, 1,134.3 m away. The branch at 250 King Street West is the sixth. The first address has no street number. Then travel to Shop and confirm in both views that the shop front stands where the record places it.

2. Milestone 1 at Plaza. Search "100 Waterloo Street". Expect two results and `chooseCity: true`, at (2696.3, 837.6) in Waterloo and (3377.8, 1365.2) in Kitchener. They are hypot(681.5, 527.6) = 861.9 m apart. Add "Kitchener" and expect one result and no question. Search "976 King Street West" and expect one merged result, since the two points are hypot(1.2, 0.9) = 1.5 m apart. Run the importer on fixture pairs 200 m and 200.1 m apart and expect one and two records.

3. Milestone 1 at Plaza. Read the Waterloo Public Library main branch on 17 December at 19:59:59, 20:00:00 and 21:00:00. It closes at minute 1,260, which is 21:00. The remaining 3,601, 3,600 and 0 s give open, closing soon and closed. On 24 December it closes at minute 810, so 13:29:59 is closing soon and 13:30:00 is closed. Pass each instant as `at`, so the clock need not move. Read `kitchener-public-library-central`, whose hours are inferred, and expect "Hours not listed" with no times. Count places with publishable hours in the unchanged pack and expect 471.

4. Milestone 1 at Plaza, with the two views at Shop. At 0 s hold a live search, at 1 s set 0 bars, and at 2 s release the held result. Expect the offline "subway" results once, the same 10 IDs, no late replacement and zero open phone handles. Search a fixture private pin and a fixture resident's name as another actor. Expect zero results and a total of zero. Give the permission, repeat, and expect one result.

5. Milestone 2 at Davis, 12:00. Search "DC 1350", "DC1350" and "dc-1350". Each returns room 1350 on level 1 of the Davis Centre as the only class 0 result, and never 1350A. Search "DC 1350A" and expect the other ID. Search "E7 4053" and expect PSE, Pearl Sullivan Engineering, with "Room not listed" from the current fallback list. Read one of the 321 rows without a floor and expect "Floor not listed". Search "1501" and expect DC, QNC and DWE (Douglas Wright Engineering Building), grouped by building. In both views confirm that the building named by the result is in front of the player.

6. Milestone 2 at Plaza. With no review provider expect a null score and "No reviews yet". Register fixture reviews 4, 4 and 5 and expect 13 ÷ 3 shown as 4.3 (3). Submit 4.5, 0 and 6 and expect three rejections with the score unchanged. Request the seed photo for the nearest Subway. Expect 480 × 270 pixels, at most 24,000 bytes, and the same front that both cameras at Shop show. Withdraw the provider during a held photo read. Expect no late image and the place still readable.

7. Milestone 3 at Trail, 12:00, cycling from the player to (640.67, 161.35). With the notice pack off, the route is 568.7 m, of which 18.8 m is walked at two road crossings. It takes 549.9 ÷ 4.167 + 18.8 ÷ 1.33 = 146.1 s before gate waits. With the pack on, the trail is closed for 302 m between its crossings of University Avenue West and Seagram Drive, from (323.3, −82.6) to (563.0, 99.5). My centre-line search over `campus.json` with the cycling edges of milestone 3 then gives 905.1 m, of which 4.8 m is walked, and 219.7 s, by University Avenue West, a bicycle path and Seagram Drive. It used the 1.3 weight on every road and no one-way data. Expect the open distance within 1% and the closed distance within 5%, since the finished joins can differ from my search, zero metres on closed edges and one notice reading 10 December 2026 to 6 January 2027. Repeat with departure at the closure's end instant and expect the open route. Ask for `cycle` with that mode removed from `modes` and expect "Cycling directions unavailable", never a walking route. Both cameras must show the trail and the start point.

8. Milestone 3 at Trail, walking between the same points. Navigation's present search code, run over its edges built from `campus.json`, gives 568.7 ÷ 1.33 = 427.6 s open and 900.0 ÷ 1.33 = 676.7 s with the same edges closed, before gate waits. Expect both within 1%. Run a separate actor's ordinary navigation quote with no overlay before and after. Expect identical bytes, which shows the notice pack changed nobody else's route. Remove `overlay` from `features` in a fixture and expect either a route that avoids the closure or the warning "Passes a reported closure".

9. Milestone 3 at Street, 12:00. Feed fixture samples for all 28 sections of University Avenue West lane 8, since 2,761.010 ÷ 100 = 27.6. Real cars cannot fill it, because only its streamed part has any. Moving time is 222.7 s at ratio 1, 222.671 ÷ 0.67 = 332.3 s at 0.67, and 556.7 s at 0.40. Expect clear, slow and heavy. A stopped sample gives the floor, 4,453.4 s. With only 2 vehicles, or 59 vehicle-seconds, expect "Typical traffic". Then run real traffic for 300 s, which is 18,000 harness ticks. Compare the reported speed of each live section with distance over time from a separate trace of the same cars, leaving out the same red-signal waits, within 1%. If no section near the pose becomes live, report the counts and repeat with eight fixture cars on lane 8. Both views must show the measured lane.

10. Milestone 3 at Trail. Accept the open route in the no-notice case. Move the test pose 25 m from the line for 10 s and expect no reroute. Move it to 25.1 m and hold. Expect one reroute at 5 s. Post a closure ahead 1 s later and expect a second reroute at once, because closures ignore the 10 s limit. Cancel at 8 s, release a held quote at 9 s and expect no event.

11. Milestone 4 at Platform, 07:58:00, transit to Laurier – Waterloo Park station with the player already on the southbound side. The clock is 28,680 s. Trip 115 leaves at 28,800 and arrives at 28,885. Expect 120 s waiting, 85 s riding and arrival at 08:01:25, a total of 205 s. The game cannot delay or cancel a train, so register a fixture provider with `registerRail`. Give trip 115 a delay of 240 s and expect departure 08:04:00 and arrival 08:05:25. Trip 116 leaves later, at 29,400 s, so it is not faster. Cancel trip 115 and expect trip 116, leaving 08:10:00 and arriving 08:11:25, which is 29,485 s. Remove the fixture. Pin the clock at 07:59:45, or 28,785 s, which is after the arrival at 28,775 s and before the departure. The pin moves the train to its timetable position. Both cameras must show the platform with trip 115 standing at it.

12. Milestone 4 at Station, 08:10:00, from stop 1262 by route 13 to stop 2531. Trip 4235941 leaves at 08:17 and rides for 120 s. Expect arrival at 08:19:00, 540 s after the request. Make the walk reach the stop exactly at departure and expect the 08:49 trip, arriving 08:51:00, because arrival must come strictly before departure. Set 0 bars after a live reply. Pin the clock 60, 1,800 and 1,801 s later. Expect "Updated 60 s ago", then 1,800 s, then "Scheduled". Switch off the built-in rail adapter with `provider` and expect bus service to continue with LRT marked unavailable. Both cameras must show the bus platform.

13. Milestone 5 at Park, 12:00. Search "Kitchener Public Library" and expect all five branches. Request walking, cycling, driving and transit to the main one, `kitchener-public-library-central`, entrance (4493.43, 1906.41). Expect Kitchener, a finite route on foot, by bicycle and by car, and "Estimated route" on parts outside the verified network. For transit expect a finite route if the GRT service is built. Otherwise expect "unavailable" with the reason, since no fallback timetable reaches Kitchener. No route may be shorter than the straight line, hypot(4493.43 − 839.99, 1906.41 − 336.23) = 3,976.6 m. Both cameras must show the start on public ground. Let the fixture stand one person from `crowd.selected` with trust 0 beside the player. Choose "ask directions" with the library chosen and expect its street and entrance, then with no chosen place and expect today's plaza reply. Run the coverage report and require 125,836 of 125,836 addresses and 2,185 of 2,185 landmarks with an access point or a named reason, and zero unexplained rows.

14. Milestone 5 at Plaza, with both views at Shop. Run this one in an ordinary `?qa` page and not in the harness, because the harness replaces `performance.now` and would report no time passing. Compare the same build with the service enabled and disabled in identical frozen states, over ten rounds of 100 searches and 20 directions each. Require zero extra draw calls and triangles. Require at most 0.2 ms of main-thread time per ordinary frame at the 95th percentile, 50 ms for a search from request to first page, 150 ms for a campus quote and 500 ms for a city quote, measured in a worker with warm data. Require at most 16 MB of downloaded base pack, 48 MB of retained memory and zero retained requests after the last round. These limits are chosen to leave the 20 ms laptop frame ceiling almost untouched and to feel immediate when typing. None has been measured, including navigation's new worker for each quote. In milestones 1 and 3 the builder first records the pack size, search time and quote time with the same inputs, before tuning anything. If a pack exceeds its limit, split it by area.

15. Milestone 5 at Station and Plaza. Corrupt a new place pack during a search. Hold a quote, then call `walk.things.stop()` and `walk.things.restart()`. These restart every feature, because one cannot restart alone. Save and reload with an accepted route, and install the fixtures again. Then load once with a corrupt base pack, and remove each optional provider in turn. Expect the map and every other feature to run with maps `unavailable` on the corrupt load. In the other steps expect the last valid revision, no late events, one restored request that is quoted again at the current time, and only the removed provider's fields unavailable. Compare public results for two unrelated actors and expect equality. Search results, totals, routes, errors and the trace must contain no occupant, roster, private line or hidden vehicle.

## Out of scope

- `phone-maps-app`, `full-map-screen`, `minimap-radar` and `map-search-and-layers` own screens, gestures, filters and wording layout.
- `city-map-data` owns the drawn vector map. `road-network-geometry`, `sidewalks` and `bike-lanes-and-cycle-tracks` own physical surfaces.
- `waypoints-and-gps-route` owns the drawn route and spoken guidance. Navigation owns path search and movement.
- `reviews-and-ratings` owns opinions and their effect on demand. `phone-camera-photos` owns taking and publishing photos.
- `business-hours-and-staffing` owns schedules and staff. `business-lifecycle` and `commercial-unit-tenancy` own openings and closings.
- `grt-network-and-timetables`, `ion-line-operations` and `transit-disruptions` own vehicles, timetables and alerts.
- `construction-projects-and-detours` and `road-work-zones` own barriers and physical closures.
- `parked-vehicles` owns occupied and free spaces. `parking-payment-and-permits` owns prices, permits and parking rules. `rideshare-and-taxi-backend` owns ride offers.
- `campus-room-registry` owns the room survey and its release.
