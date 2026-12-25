# Parking regulation signs

## Summary

Parking plates stand along the kerbs and at the lot entrances of Waterloo and Kitchener, and every one of them is true. A plate says what is forbidden, when, for how long and in which direction along the kerb. The same record that prints the plate answers the question "may I park here now?" for the ticket, towing and driver systems, so the player can always read the rule before breaking it. University lot letters, accessible bays, loading and taxi zones, tow-away warnings and Kitchener's green P signs share this one record. The signs themselves never charge, tow or prompt anybody.

## References

I read these sources between 23 and 24 December 2026, without the running game, a browser or Blender. Statements about existing code come from reading it and from running its placement and walking code alone in Node, not from playing.

**How the signs look and where they go**

- [Ontario Traffic Manual Book 5](https://ontario-traffic-council.s3.amazonaws.com/uploads/2023/01/OTM-Book-5-Regulatory-Signs-Dec-2021-Final.pdf), December 2021, printed pages 160 to 175, gives the codes, sizes, legend order, arrows, spacing, angle and accessible sign heights. The [local pattern index](../../tools/things/sign-face-generator/patterns.json), revision 2023-11, holds the drawings.
- [UW exterior design system](https://uwaterloo.ca/wayfinding/exterior-design-system) shows the [parking signs drawing](https://uwaterloo.ca/wayfinding/sites/default/files/uploads/images/parking_vehicular_hr_10_20_18.png), whose filename dates it to October 2018. It has a green P tower for visitor lots, a wide grey P board for permit lots and a small pick-up sign.
- A sign supplier's notes from October 2019 for [Kitchener](https://cdn11.bigcommerce.com/s-z84xkjcnbz/content/pdf/180901_Kitchener_ON.pdf) and [Waterloo](https://cdn11.bigcommerce.com/s-z84xkjcnbz/content/pdf/180901_Waterloo.ON.pdf) say that private lots need a sign at every entrance and exit, that neither city fixes a size, and what bylaw wording each recommends.

**What is posted where**

- [Northdale parking project](https://web.archive.org/web/2023/https://www.engagewr.ca/northdale-parking/news_feed/proposed-parking), City of Waterloo, archived 24 September 2023, lists the existing restriction on each side of each Northdale street. The live page is gone. Its [project page](https://web.archive.org/web/2024/https://www.engagewr.ca/northdale-parking) records the council decision of 27 June 2022 to add 15 minute loading zones and pursue paid parking.
- [Northdale Streetscape Master Plan](https://www.waterloo.ca/media/p0tpy1v1/northdale-streetscape-master-plan-and-environmental-assessment.pdf), November 2016, Exhibit 4-5 on printed page 28, maps eight kinds of restriction as coloured dots along each kerb.
- [Uptown Parking Utilization Study](https://www.waterloo.ca/media/nrqlxcs1/uptown-waterloo-parking-utilization-study-report.pdf), surveyed October 2022, Appendix C, lists 435 Uptown street spaces with side, block, limit, hours and days.
- [Waterloo parking tickets](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Bylaw_Parking_Infractions/FeatureServer/0), 455,565 rows from 1 June 2005 to 21 April 2020. The reason text often repeats the sign. Lock only counts by street and reason, never single tickets or addresses.
- [Kitchener Parking Features](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Parking_Features/FeatureServer/0), edited 9 December 2026, 477 rows. [On-street parking](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Parking_On_Street/FeatureServer/0), 156 zones. [Public lots](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Parking_Public_Lots/FeatureServer/0), 52 areas. [Traffic signs](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Signs/FeatureServer/0), edited 8 December 2026, 14 rows of which 10 are parking plates. Contains information licensed under the Open Government Licence – The Corporation of the City of Kitchener. The [city's list of places to park](https://www.kitchener.ca/parkinglocations) gives the current lot numbers.
- [UW lots and rates](https://uwaterloo.ca/sustainable-transportation/lots-and-rates), effective 1 May 2026, and the [2026 campus map](https://uwaterloo.ca/about/sites/default/files/uploads/documents/fp3990_campusmap_2026_tour-lr-1-final-ua.pdf) give the lot letters and who may use each.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. My Overpass snapshot of 24 December 2026 supplies lot access tags, Laurier lot numbers and two taxi points. It is not in the repository, so fetch and lock it again.

**What the law says about a sign**

- [Waterloo Traffic and Parking Bylaw 2008-077](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/traffic-and-parking-bylaw/) and [Kitchener Bylaw 2019-113](https://www.kitchener.ca/media/bxefvumw/dsd_transport_traffic_and_parking_bylaw.pdf) apply a posted restriction only "when an authorized sign is on display". Neither city publishes its street schedules. Kitchener's defines permit only parking and taxicab stands.
- Waterloo's [private property](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/parking-on-private-property-bylaw/) and [city lots](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/city-parking-lots-bylaw/) bylaws and [Kitchener's private property rules](https://www.kitchener.ca/bylaws-and-enforcement/private-property-ticketing-enforcement/) allow removal or ticketing where entrance signs state the conditions.

This is a place asset. It copies nothing from a reference game, so no gameplay footage was timed.

## Player experience

I turn onto Hemlock Street looking for a space. Past the church there is a whole empty kerb on my right. A small white plate on a post is turned towards me: a black P in a red ring, 8 AM – 6 PM, MON–FRI, and one arrow pointing left, along the kerb ahead. It is Tuesday, 14:00. I drive on. On Tuesday at 19:00 the same kerb is legal, and I could have worked that out from the plate alone.

Walking into a campus lot, I meet a charcoal tower with a green P, a gold letter and "Visitor Parking". Behind a plaza I see a cramped private sign telling me I will be towed. In downtown Kitchener a green P with a bent arrow leads me, corner by corner, to lot 15.

In a good version the arrows always point along the kerb they govern, two plates bracket each zone, and most residential kerbs have none. A bad version points the start arrow backwards, posts a rule that the ticket system does not know, tickets me under a rule with no plate, prints the drawing's sample hours, or lines every street with identical No Parking signs. Text that swims or a plate that disappears as I back away also fails.

## Behaviour and numbers

Values marked **chosen** have no local source. All other values carry the source named beside them.

### One record, printed and obeyed

Store each restriction as one kerb interval or one lot, never as loose signs. The plates are generated from it. If a restriction is not published it is not returned by any query, and if it is published its plates are drawn. **There are no secret rules and no decorative signs.** The city-wide default rules, such as three hours and the overnight ban, are not kerb restrictions. They belong to `municipal-bylaw-rulebooks`.

| Status | Meaning | Drawn and returned |
|---|---|---|
| `observed` | A dated record gives this plate at this place. | Yes |
| `implied` | A dated city source gives the restriction and the kerb. Book 5 gives the plate positions. | Yes |
| `estimated` | A rule in this spec derives a private or campus entrance sign from a mapped lot. | Yes |
| `candidate` | The kind is known but the kerb, hours or place is not. | No |
| `rejected` | Evidence shows that it is absent or belongs to another owner. | No |

The placement service publishes only rows with `status: 'active'` and a confidence of `observed`, `interpreted` or `inferred`. Store the status above as an attribute and map the three published ones to those words in that order. Keep candidates and rejected rows in the offline audit, never in a page.

Never estimate a street restriction from ticket counts, road class or habit. A ticket proves that a rule was enforced on a street, not which kerb. Use tickets only to confirm a source or to break a tie. Where two dated sources disagree, publish the newer one and keep the older one in the record as a conflict.

### Sizes and faces

Sizes are millimetres, width by height, for streets posted at 60 km/h or less. Book 5 doubles both dimensions at 70 km/h and above.

| Subject | Face | Size |
|---|---|---|
| No parking, always | Rb-51 | 300 × 300 |
| No parking, days | Rb-51A | 300 × 300 |
| No parking, hours and days | Rb-52 | 300 × 450 |
| Time limit | Rb-53, green ring | 300 × 450 |
| No standing | Rb-54, Rb-54A | 300 × 300, 300 × 450 |
| No stopping | Rb-55, Rb-55A, Rb-56 | 300 × 300, 300 × 300, 300 × 450 |
| Snow route | Rb-57 | 300 × 450 |
| Accessible space, with van tab | Rb-93, Rb-93t | 300 × 450, 300 × 150 |
| Loading, commercial or general | Rb-122A, Rb-122B | 300 × 450 |
| Except while charging | Rb-130 | 300 × 450 |
| Permit only, taxi, reserved | Local faces below | 300 × 450 |
| Private lot | Local face below | 400 × 500 |
| Green P, parking ahead, lot number | Local faces below | 400 × 500 |
| Overnight rule at the city limit | Local face below | 600 × 600 |
| Temporary tow-away zone | Local face below | 300 × 450 |
| UW visitor and permit lot | UW pattern | Existing bodies |

Book 5 orders the legend from top to bottom: symbol, duration, hours, days, arrows. Write hours as `8 AM – 6 PM`, days as `MON–FRI`, and durations as `15 min`, `30 min`, `1 h` or `2 h`. When a day range is every day, omit it. When there are no hours, omit them. This item also owns the accessible exemption plates Rb-94, 300 × 600, and Rb-95, 300 × 750, but no source places one, so publish none.

The drawings contain sample text. Rb-52 reads 9 AM – 4 PM, MON–FRI, and Rb-53 reads 30 min, 9 AM – 6 PM, MON–FRI. Most also show both arrows. **Never publish a sample.** Remove only the sample letters and the unused arrow, then set the requested text at the same baseline and centre in Barlow Condensed 700. Use 40 mm capitals for hours and durations and 26 mm for days. By the font file, `7 AM – 10 PM` is 249.5 mm wide and `MON–SAT` 122.9 mm, inside a chosen 260 mm text width. `8 AM – 4:30 PM` is 303.5 mm at 40 mm, so reduce that line to 34 mm, which gives 258.0 mm. Any text that is still too wide fails the build.

These local layouts are chosen, because no dated photograph or drawing of them was found. Replace them as soon as one is.

- **Permit only.** The Rb-51 symbol, then `PERMIT`, 149.7 mm wide, and `ONLY` on two lines of 40 mm capitals, then hours and arrows.
- **Taxi stand.** Kitchener forbids stopping by other vehicles, so use the Rb-55 symbol, then `EXCEPT` and `TAXIS`, 157.0 and 119.9 mm wide, then arrows.
- **Reserved.** The Rb-51 symbol, `RESERVED` at 46 mm, 240.8 mm wide, and up to one line of 30 mm text for the holder.
- **Private lot.** `PRIVATE PROPERTY` at 34 mm, the Rb-51 symbol at 180 mm across, `UNAUTHORIZED VEHICLES` at 26 mm, `TOWED AT OWNER'S EXPENSE` at 22 mm and a bylaw line. Those three texts measure 338.4, 334.7 and 330.7 mm, the last with a curly apostrophe. Waterloo's bylaw line is `BYLAW 08-092`. That bylaw keeps the older name 4009 valid, so worn Waterloo signs may say `BYLAW 4009`. Kitchener's is `CITY OF KITCHENER BYLAW`.
- **Green P.** A white P in a 300 mm ring on green #176B42. Below it goes one arrow group for parking ahead, `LOT` and its number for a lot, or nothing at a garage entrance. `LOT 19B` at 80 mm is 315.0 mm wide.
- **City limit.** A 260 mm Rb-51 symbol over `CITY STREETS`, `2:30 AM – 6 AM` at 50 mm, 377.3 mm wide, and in Kitchener `DEC 1 – MAR 31`.
- **Tow-away.** `TOW AWAY` at 40 mm, 226.1 mm wide, the Rb-51 symbol at 180 mm across, the date such as `MAR 17` at 40 mm, 136.7 mm wide, then arrows.

### Which way the arrow points

An arrow is printed as the reader sees it, and it always means "along the kerb, that way". Compute it. Never copy it from a compass side.

For near-side travel direction d = (e, s) in east and south metres, the driver's right is r = (−s, e). A plate on the right kerb faces between the approaching driver and the road, so its outward normal is n = normalize(−d − r). That sets the plate at 45° to the traffic, inside Book 5's 30° to 45°. A reader looking at it has their own right hand at v = (n.s, −n.e). For the right kerb v·d = −0.707, so the **left arrow points ahead** and the right arrow points back. On the left kerb of a one-way street use n = normalize(−d + r), where v·d = +0.707 and the arrows swap. A result with |v·d| below 0.5 is an error. Yaw is atan2(n.e, n.s), stored from −π up to but not including π.

- The upstream end of a restriction carries one arrow, pointing into it.
- The downstream end carries one arrow, pointing back into it.
- Every plate between them carries both.

Two different restrictions that meet at one point share a post, with one plate each. Put the stricter one on top, as Book 5 asks. The order is no stopping, no standing, no parking, reserved use, time limit.

### Where the posts go

- **Spacing.** Book 5 allows at most 50 m in urban areas. For an interval of length L, stand 2 + max(0, ceiling(L ÷ 50) − 1) posts, evenly spaced. That gives 2 at 50 m, 3 at 50.01 m, 4 at 116 m and 4 at 150 m. For a loading zone use 2 up to 60 m, then 2 + ceiling(L ÷ 45) − 1, so 60.01 m gives 3. Below 10 m, chosen because two posts would crowd one car, use one post in the middle with both arrows.
- **Distance from the road.** Put the post axis 0.73 m behind the kerb face, as the regulatory spec does. The plate centre sits 0.041 m in front of the axis. If that spot is blocked, slide along the kerb in 0.5 m steps by up to 5 m, both chosen, and keep every gap at 50 m or less. An end post may move only into its interval. If no spot is clear, look for an existing pole within 5 m. Otherwise the whole restriction becomes a `candidate`. Never publish half of a pair.
- **Blocked** means on a driveway, crossing, sidewalk, road, bicycle lane or building entrance, within 0.60 m of a tree trunk or another post, or in front of a hydrant or shelter. The 0.60 m is chosen.
- **Height.** Use the hardware default of 2.405 m from finished grade to the centre of a single plate. A 450 mm plate then starts at 2.180 m and clears a walking head. A permanent stack starts at 2.00 m and leaves 25 mm between plates. The 2.780 m post therefore holds 0.78 m of plates. A 300 mm plate over a 450 mm one takes 0.775 m and fits. Two 450 mm plates reach 2.925 m and do not, so give them a 3.130 m post, a chosen length. Anything taller becomes a candidate.
- **Accessible bays.** Book 5 asks for one sign at each stall. The lower edge goes at 1.5 to 2.5 m for angled and perpendicular bays and 2 to 3 m for parallel ones. Use 2.00 m for all of them, which satisfies both ranges. Centre it on the stall's width at its head, facing the stall, and never block the access aisle.
- **Private and customer lots.** Put one plate at each vehicle entrance and exit, 0.73 m from the drive edge on the entering driver's right, square to the drive.
- **UW lot signs.** Keep the ten surveyed ones exactly where they are. For another lettered lot stand one at its main entrance, at least 2.0 m from the drive edge, chosen so that its 2.55 m board clears turning cars.
- **Green P.** Use the recorded point, side and arrow, on the recorded light pole, utility pole or U-channel. Where no host is recorded, use the nearest compatible pole within 2.00 m, or else a U-channel.

### Time

All windows use `America/Toronto` wall time. The start is included and the end is not. The day named on the plate is the day the window starts, so a 22:00 to 06:00 FRI window runs into Saturday morning. Date ranges include both named days in full. `boundary(date, minute)` in [the clock's calendar](../../src/things/game-clock/calendar.ts) already applies the next two rules, so use it, and write 24:00 as minute 0 of the next date. A start time that daylight saving skips moves to the first instant after the gap. In the autumn a time from the repeated hour uses its first occurrence. A public holiday does not suspend a rule unless the plate or the city rulebook says so. A minute limit reports its number. The payment and enforcement items decide when the clock starts and whether a move resets it.

### When a plate is missing

The stretch between two neighbouring posts is announced from both ends. Treat it as **on display** while at least one of the two plates that bracket it is fitted, faces its designed way within 30°, chosen, and has not lost its symbol, hours or arrow to damage. If both fail, `displayed` turns false for that stretch only. The restriction itself stays in the record. Both cities' bylaws depend on a displayed sign, so the enforcement item must not ticket a posted rule there. The default city rules still apply.

Snow, dirt and darkness never turn `displayed` off, a chosen rule that keeps weather from cancelling the law. Theft, damage and a plate turned around do. A lot rule is on display while the entrance that the vehicle used still has its plate.

## States and edge cases

A plate is `fitted`, `loose`, `absent` or `retired`. The hardware owner decides impact, bending, separation and repair. A detached plate keeps its face, dirt and stickers, becomes one loose object, and the post keeps an empty mount. A walking player stops at the post. A vehicle and the post both receive the collision result. An intact near miss changes neither.

Temporary plates belong to whoever asked for them. Snow clearing, events, filming and construction pass an interval, a kind, a start and an end. The plates appear when the owner says that they were put up, take effect at the start and disappear after the end. Tickets record 80 for "TOW AWAY ZONE MARCH 17" on Ezra and Bricker Avenues, 2,035 for "EMERGENCY NO PARKING" and 3,537 for "SNOW BAN", so this happens every year. A temporary ban sits above the permanent plate and does not erase it. Swap in the 3.130 m post while it is up. Its plate then spans 2.655 to 3.105 m over a permanent one at 2.180 to 2.630 m.

A save keeps removal, damage, turning, wear overrides, temporary requests and repair receipts by plate ID. It keeps no generated positions, meshes or answers. When a new edition moves a kerb interval, a removal follows the permanent interval ID and post number. When the edition retires that ID, the removal is dropped. An ID that is only not loaded, such as a test fixture after a reload, keeps its saved state until it is staged again. Give the feature a `version` and an `accepts` guard, or the host cannot save it.

Load the support and all its plates, then show them in one update. An aborted load releases files, listeners and handles once. A late face from an older request is released without being attached. The generator's own waits add up: 8 s to load, up to 18 s for the shared material library, which tries twice for 8 s with 2 s between, and 8 s to bind. That is 34 s at worst, so allow a chosen 40 s for a whole assembly. If one face fails, show no plate of that restriction, report it, and return `displayed: false` for it. The post stays solid. Call `update({})` on the failed handle, or release it and acquire a new one, to retry.

The placement query reads a page twice but a family manifest only once, and then throws. Catch both, report the page, publish nothing from it and carry on. Its rows throw if they are read after their handle is released, so copy what must outlive it. `setup` must never throw, because one failing feature stops every other one at startup. The face generator starts without a service when the graphics bridge is missing, and `ctx.get` then throws. Catch that too, answer `unloaded` everywhere and draw nothing. Until a page's plates are ready its queries answer `unloaded`, which consumers must treat as unknown and never as permission or as an offence.

A query point belongs to the nearest kerb within 2.5 m on the road side, a chosen distance. Kerb intervals know their road level. A plate on a bridge says nothing about the road below. An interval that meets a city boundary is split there and each side keeps its own city. A point exactly at an interval's end is inside it. A point 0.01 m beyond is outside. Placement pages round geometry to whole centimetres, so store the start and end chainage as attributes and compare those.

Walls, closed doors, terrain and opaque vehicles hide a plate. Car windows are clear. Plates stay up all year.

## Interfaces

Put `thing.ts` and `index.ts` in `src/things/parking-signs/`. Put the interval records, face additions, siting, audit and checks in `tools/things/parking-signs/`. Compile each family from `tools/things/parking-signs/placements/FAMILY/family.json` to `public/assets/things/parking-signs/placements/FAMILY/` and register its layer once. List `sign-face-generator`, `street-furniture-survey`, `placement-data` and `game-clock` in `requires`. `ctx.get` works only for listed IDs, and an unknown ID stops the whole game, so add an unbuilt service only in the change that ships it.

### What this item uses

- [Sign face generator](sign-face-generator.md) supplies the faces, handles and wear. The `Content['parking-signs']` fields already hold `lot`, `arrows`, `accessible`, `permit`, `windows` and `exceptions`. None of these faces is in its published catalogue yet. Four changes are needed first.
  - Its `ontario()` helper stamps every Book 5 face with the owner `regulatory-signs`, and an adoption record from any other owner fails. `acquireFace` does not throw then. Its `ready` promise resolves to a `faceFailed` notice. Give Rb-51, Rb-51A, Rb-52, Rb-53, Rb-54, Rb-54A, Rb-57, Rb-93, Rb-93t, Rb-94, Rb-95, Rb-122A, Rb-122B and Rb-130 the owner `parking-signs`. Leave Rb-55, Rb-55A and Rb-56 with `regulatory-signs`.
  - It accepts a value for any code and, except for Rb-1, still draws the sample. Add real text and arrow substitution for the codes above, and make an unsupported value fail the build. The catalogue check runs `ontario()` again and compares, so the substitution must live inside it. Local layouts use the `profile` family, which requires a source page and a digest.
  - `profile` has a fixed list of colours. Add the campus #302F32, #F5B819, #00994E and #595B5C in milestone 2.
  - Any new entry rebuilds every model in the shared set, which needs Blender.
- [Street furniture survey](street-furniture-survey.md) returns the parking layers through `layersFor('parking-signs')`. Today it holds one row in all of them together, a sign support. The parking layer has zero and the gap `no-open-source`, so take existing posts and signals from the street plan. Its locked copy of Kitchener's parking features leaves out `ARROW_DIRECTION` and `GREENP_ORDER`, so lock a copy with those fields here. Offer the accepted rows back in the survey's row format and never write its files.
- [Placement data](placement-data.md) supplies `register`, `query`, `coverage` and `supportY`, and the offline `readFamily`. `supportY` is undefined until the ground page is ready.
- [Sign posts and hardware](sign-posts-and-hardware.md) owns the post, bands, collisions, damage and repair. It is not installed. Until it is, use a local adapter with the legacy round shaft of 0.034 m radius and its 0.054 m barrier, merge the shafts of one page into one mesh, and delete the adapter when the service registers. Until then no impact in play loosens a plate.
- [Curbs and gutters](curbs-and-gutters.md), [road network geometry](road-network-geometry.md) and `on-street-parking` will supply kerb lines, levels and bays. None is installed. Until they are, take the kerb from the street plan's centreline and width and record that as the source.

### What this item provides

- Times are epoch milliseconds. The live one is `now().instant` from the `game-clock` service, because `ctx.clock.current()` carries no date.
- `restrictionsAt(point, level, timeMs)` returns every posted restriction covering a kerb point, strictest first. Each has an interval or lot ID, kind, limit in minutes, window, exceptions, `active`, `displayed`, the bracketing plate IDs, status, evidence dates and revision. It also reports `unloaded`. It never merges them into one verdict and never returns a fine.
- `nextChange(point, level, timeMs)` returns the next instant at which `active` changes, or null.
- `intervalsIn(bounds)`, `lotSigns(lotId)` and `sign(id)` return immutable records.
- `cueStatus(id, observer, tick)` returns `symbol`, `legend`, `far`, `behind`, `blocked`, `absent` or `unloaded`. A driver sees the symbol to 200 times the plate's width, 60 m for 300 mm, and reads the legend to 400 times its capital height, 16 m for 40 mm. Both need the observer within 60° of the plate's normal. Anything in front but outside those limits is `far`. These limits are chosen. Trace sight with `liveScene(ctx, ctx.clock.current(), cabins).hits` from [perception](../../src/things/perception/scene.ts), ending 0.15 m in front of the plate. Pass `cabins` from `cabins.ts` beside it. `hits` also lists glass, so only layers other than `clear`, `tinted` and `open` block, and layers of the observer's own car, `car/ID/`, are skipped. `cueStatus` ignores light. Residents who read a plate through `perception` see print only to 5 m times the light and weather there. That is 5 m in clear sun, 2.5 m in fog or shade, and nothing at night, because `liveScene` supplies no lamps.
- `postTemporary(owner, key, request)` returns a lease with `raise`, `remove` and `release`.
- `reserveSlot(owner, key)` returns a lease or the current owner's ID.
- `coverage(bounds)` returns counts by city, kind and status with every unresolved reason.
- `on(event, listener)` returns an unsubscribe function. The events are `ready`, `changed`, `missing`, `restored`, `failed` and `released`. One listener that throws does not stop the others. An unknown kind, event or code throws.

`parking-payment-and-permits` is the only direct dependent. It combines `restrictionsAt` with the city's default rules, permits, payment and time parked. `bylaw-enforcement`, `towing-and-impound`, `job-parking-enforcement`, `parked-vehicles` and `traffic-driver-ai` should read the result from there, or read this service for the posted part only.

### Who owns what

- **No stopping.** [Regulatory signs](regulatory-signs.md) owns the physical Rb-55, Rb-55A and Rb-56 boards. This item owns the kerb interval that they announce, puts it in `restrictionsAt`, and reserves one slot for the board. The regulatory item is not installed. Until it ships, this item draws those boards under the generator owner `regulatory-signs`, then hands over the same slot IDs. A kerb never shows two copies.
- **Campus lots.** This item owns the two UW lot identification signs. `campus-wayfinding-signs` owns the boards that point towards lots. `uw-parking-lots` owns the lot, its access rules and capacity.
- **City and private lots.** `surface-parking-lots` owns lot identity and stalls. `parking-lot-fixtures` also mentions lot ID signs. This item draws every regulatory, numbered and lettered lot sign, and that item must reserve a slot before adding any other.
- **Others.** `school-zone-signs-and-beacons` owns school tabs and Rb-89. `fire-routes-and-emergency-access` owns fire route signs. `ev-charging` requests Rb-130 plates here. `parking-pay-stations` and `phone-parking-app` own payment signs and zone numbers.

### Existing game

`lotFixture` in [streets-lots.ts](../../src/streets-lots.ts) draws ten lot signs from the street plan, four permit boards and six visitor towers. `streets.ts` is its only caller. The positions come from `tools/streets-lot-details.mjs`, which measured them in the spring flight. `tests/streets.test.mjs` checks their clearance from paths and cars. A tower is 1.028 m wide and stands from −0.233 to 3.419 m. A board is 2.548 m wide. The 2018 drawing appears to say 937 × 3,148 mm and 2,340 × 1,830 mm, but its text is small and the installed signs may differ. Keep the game's measured bodies.

Replace only the drawn lettering and P discs with generator faces. A two-sided generator face is one 3 mm blank, so each sign needs two one-sided faces, 0.111 m either side of a tower's middle plane and 0.073 m for a board. Keep the bodies, the towers' ribbed gold panels, transforms, colliders and the `posts` data shape. A 56 m cell merges all its drawings into one mesh, so draw the lettering through `site.addOwned`, whose returned function removes it and rebuilds the cell. A feature's context has no `site`. Let `streets-lots.ts` export a `WeakMap` from the physics world to these ten entries, the pattern `parkDogs` uses in `damage-model/animals.ts`. Keep the old lettering as the fallback for a failed face. Search `lotFixture`, `lotSign`, `streetPlan.posts` and the kinds `permit` and `visitor` in `src/`, `tools/` and `tests/`, list every reader in the build report, and run each matching test. Two plain plates with the access symbol already stand at the two accessible bays south of Tatham Centre, in [tatham-lot.ts](../../src/tatham-lot.ts). Leave them with that lot and post no second pair. Leave the two University Shops Plaza "PARKING ONLY" panels in `storefront.ts` and `plaza-east-front.ts` with their building. No old parking sign is saved, so there is nothing to migrate.

## Coverage

Build one reproducible audit in `tools/things/parking-signs/audit.mjs`. It locks the inputs and prints each total below with any difference. I computed them with scripts on 24 December 2026. The scripts and downloads are not in the repository.

### Northdale and the streets near campus

The city's list gives 222 plain spaces, 128 with a timed no parking rule, nine with a time limit and two accessible spaces. **It has no permit-only residential street.** The wishlist asks for permit-only zones there, so I tested it against the tickets. Of 12,550 tickets for "PERMIT PARKING ONLY", 11,704 were in named city lots, parks or on Willis Way, and only 105 were on Northdale streets, which also have private lots. Build the permit-only plate, keep Northdale's zones as candidates with zero published, and publish one only when a dated source names the street. Kitchener's bylaw does have such zones for residents' visitors, but no list of streets is published. A search summary of a CTV report places some around St. Mary's Hospital. I could not open the report, so those streets are candidates too.

| Street | Restriction to publish, from the 2022 to 2023 city list |
|---|---|
| Albert | No parking on both sides |
| Balsam | No parking on the south |
| Hemlock, Balsam to University | No parking on the west. MON–FRI 8 AM – 6 PM on the east |
| Hemlock, Hickory to Balsam | MON–FRI 9 AM – 6 PM on the west. No parking on the east |
| Hemlock, north of Hickory | MON–FRI 8 AM – 6 PM on the east |
| Hickory | No parking on the north |
| Larch | No parking on the west. One 15 min loading zone and two 30 min spaces on the east |
| Lester | No parking on the east |
| Sunview | MON–SAT 8 AM – 6 PM on the west |
| Hazel, Hickory to University | MON–SAT 7 AM – 10 PM on the west. No parking on the east |
| Hazel, opposite the school | No stopping MON–FRI 8 AM – 4:30 PM on the west |
| Maple | 1 h, MON–SAT 8 AM – 6 PM |
| Spruce | DEC 1 – MAR 31 on the west. No parking on the east |
| Batavia, Hawthorn | Winter emergency rule on one side, a candidate until its trigger is known |

The kerb that nobody restricts has no plate. The exhibit supplies the start and end of each interval. I matched it to the game's streets with seven junctions and a mean error of 2.3 m, worst 5.7 m, so its scale is right but each end still needs review. In the current play circle it gives 28 intervals, 3,498 m of kerb and 111 posts by the spacing rule. The city list adds the two Larch zones, for at most 115 plates. The exhibit also shows no stopping on Albert Street at University Avenue, about 24 m on each side.

The sources disagree in three places. Sunview changed from MON–FRI to MON–SAT, and since 2015 tickets there say MON–SAT 627 times and MON–FRI 62 times, which supports the newer list. Larch swapped sides. Hemlock's west side reads 9 AM in the list and 8 AM in the exhibit. On the first two the newer source wins. On Hemlock it also wins, with the conflict recorded.

Council planned paid parking after 2022. No source shows that it started, so no pay sign is published.

### Uptown, city limits and private lots

- The Uptown study gives 138 three hour spaces, which nearly all have no sign because three hours is the city default. It also gives 97 two hour, 188 one hour, eight 30 minute and one 15 minute space, with sides and hours. Publish every limited row as an interval. Father David Bauer Drive's 2 h, MON–FRI 8 AM – 6 PM rows are the nearest to current play.
- The largest ticket reasons are signs "at major city entrances", 224,768, and "at city limits", 8,831. Together that is 233,599 of 455,565 tickets, or 51.3 percent. Stand one city-limit plate for traffic entering on every arterial or collector that crosses the outer edge of each city and the boundary between them. The exact sites are unknown, so they are `estimated` and need photographs.
- OpenStreetMap maps 302 parking areas in the current play circle: 158 private, 49 permit, 36 customers, 18 public, 10 permissive and 31 with no access tag. Give the 194 private and customer lots their entrance plates. Lots with no tag stay candidates. A home driveway never gets one.
- Nine of the 31 rows in Waterloo's [city lot table](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/ParkingLots/FeatureServer/0) lie in current play. The table dates from January 2018, so check each rule against the current city page. Each lot gets a sign at its entrance with its name and its posted rule, such as 2 h, MON–FRI, or permit.
- The campus data marks 65 accessible stalls in 37 rows across 22 lots. The game paints 59 of them, because six overlap a path, steps or an edge. It paints 16 more from other code: eight at University Shops Plaza, four at the eye clinic, two behind the Davis Centre and two at Tatham Centre. That makes 75. The Tatham pair already has signs, so give the other 73 Rb-93 each. Never sign an unpainted stall. `populate` reports the first 67 through its `record` callback, `streetPlan.symbols` holds the next six and `tatham-lot.ts` the last two. Older notes from both cities ask for a sign at least 600 mm high, which Rb-93 with its van tab reaches. Record that conflict and add the tab only where a van bay is known.

### Universities

- Keep the game's ten UW signs: permit A, B, L and R, and visitor C, H, HV, M, N and X. The 2026 map also prints D, J, K, O, OV, Q, S, T, V and W, which have no letter sign. Those ten are `implied`. HV is not on the 2026 map, and lot H is now an employee lot that opens to visitors after 18:00. Keep the photographed lettering and record both conflicts for `uw-parking-lots`.
- The UW drawing has a line for where to go when the lot is full. Leave it off until a photograph shows its text.
- The same drawing has a pick-up and drop-off plate of about 406 × 612 mm. Keep it as a candidate until a place is known.
- OpenStreetMap names 23 Laurier parking areas in current play, with lot numbers and gold or white permits. They use the `PERMIT ONLY` face with `LOT` and the number until a photograph shows Laurier's own design.
- One mapped taxi stand is in play, at (76.79, −245.56). That is on paving 2.5 m from Engineering 3, and 8.8 m from the middle of the nearest drive, so its kerb is unknown. Keep it a candidate and publish no taxi plate in current play. The other mapped point, an area in Kitchener named United Taxi, looks like a company's premises and stays a candidate.

### Kitchener

- **The 92 and the 87 overlap.** The table has 92 rows in the green P category. Of these, 87 are parking-ahead signs and the other five mark garage entrances. The total is 92, not 179. All are active and none lies in current play. The nearest is 2,968 m from the game's centre.
- The 87 arrows are 19 straight and left, 19 straight and right, 16 right, 14 straight, 13 left, five straight, left and right, and one right and left. Use each row's side of road to choose the approach. Never turn an arrow to fit the nearest lot.
- The city lists 15 numbered lots: 3, 7, 9, 12, 13, 14, 15, 16, 19A, 19B, 21, 22, 23, 24 and 25. The table gives them 25 entrances, so publish 25 lot-number signs. Lot 11 is historic, and lot 2 has an entrance row but is not on the city's page, so both are rejected. Another 21 entrance rows have no lot and stay candidates.
- The table has 55 reserved and 57 accessible bay rows, plus two parent, two car-share and two charging rows. Publish one plate per row, after matching it to a stall.
- Ten Rb-51 plates stand around Melrose Avenue and Sheridan Court. All are 300 mm square. Row 2455211 has the code for left and the text "right", so publish it only after a photograph. It shares its post with warning sign 2455212.
- The 156 street zones include 90 at two hours, five at one hour and four at 30 minutes. Only nine, all on Water Street South, record hours and days, 8 AM – 6 PM, MON–FRI. Publish those nine. The other 90 limited zones stay candidates until their hours are known.
- No taxi stand, loading zone or permit-only street is published for Kitchener. Report each as unknown, never as zero.

Process both whole cities. World streaming decides what can be visited.

## Art direction

A parking plate is a thin white rectangle with rounded corners, a fine black border and one strong ring. Use the generator's 3 mm aluminium blank, 0.5 mm bevel, inlaid ink and real holes, with white #FFFDF3, red #B31C19, black #15191C, green #176B42, blue #175894 and bare back #939C9D. Front roughness is 0.33 and back roughness 0.56. The front returns headlight light to its source and is not a lamp.

The smallest letters matter here. The hours must look stamped on by a sign shop, not typed by a computer. Keep the numerals taller than AM and PM, as the drawings do, by setting AM and PM at 70 percent of the capital height, chosen from the drawing by eye. The widths above assume full height, so this only adds room.

Kerbside plates get hit, bent and dirty. Use the generator's stable mix of 20 percent clean, 65 percent used and 15 percent worn. Private lot signs may use only used and worn. Never randomize text, arrows or place.

The UW signs stay charcoal #302F32 with gold #F5B819 letters, a green visitor disc or grey permit disc and white words. Their colours are the ones now in the game, with #00994E and #595B5C for the discs.

Render the new faces beside the approved `wb-1-en-750-750` for material and edge quality, and beside each pinned Book 5 drawing for layout.

Every plate with a longest side of 500 mm or less, supports included, may use 2,000, 500 and 100 triangles at the three levels. Larger ones may use 8,000, 2,000 and 500. Each unbatched plate uses one colour draw and one shadow draw. Add no private textures.

For all of current play at once, plan for 115 street plates, 73 accessible plates, 388 private lot plates at two entrances per lot, 49 permit lot plates, nine city lot plates and 23 Laurier plates. That is 657 small plates, with 20 large UW signs whose body and two faces share one 8,000 limit. The gross limits are 657 × 2,000 + 20 × 8,000 = 1,474,000 triangles at full detail, 657 × 500 + 20 × 2,000 = 368,500 at the middle level and 657 × 100 + 20 × 500 = 75,700 at the lowest. Faces alone could reach 657 + 2 × 20 = 697 draws in colour and 697 in shadow, which is too many. So batch identical fixed plates through [street prop instancing](street-prop-instancing.md) when it ships. Until then create plates within 182 m of the player and release them beyond 211 m, the game's existing cell distances. The game measures them to the centre of a 56 m cell, and this item measures to the plate. The audit must print the largest number inside any 211 m circle. If that exceeds 160, a chosen limit, milestone 4 waits for batching. Never drop a real sign to pass.

Draw the full level unless the face service has a matching proof that a cheaper one looks the same. A proof fits one exact camera, plate and state, so a moving player always gets the full level. Treat the two lower totals as capacity, not as a saving.

## Milestones

```json
[
  {
    "title": "Post one timed kerb that tells the truth",
    "goal": "Put four correctly angled and arrowed No Parking plates on Hemlock Street, print real hours, and answer whether that kerb is restricted at any point and time."
  },
  {
    "title": "Make every parking plate and lot sign",
    "goal": "Produce every listed Book 5 and local face, stack, limit, accessible, loading, taxi, private lot, green P, city-limit, tow-away and campus sign face from fixed fixtures."
  },
  {
    "title": "Join campus lots and other sign owners",
    "goal": "Reletter the ten existing university lot signs, sign the accessible stalls, share slots with other owners, and support temporary tow-away zones."
  },
  {
    "title": "Publish and audit both cities",
    "goal": "Publish every observed, implied and estimated restriction, list every candidate and conflict, and meet the drawing budget without visible detail changes."
  }
]
```

## Acceptance checks

No check has been run, because nothing in this item is built. I did run the current collision code alone in Node. Every player pose was dry and clear, nothing blocked the views in poses K and N, and the walks of checks 6 and 10 gave the distances below. I have not seen them in the game.

Milestone 1 supplies `node tools/things/parking-signs/check.mjs --case N --out DIR` and the local-only controls `parkingQA.reset`, `stage`, `detach`, `turn`, `repair`, `advance`, `fault`, `view`, `stats`, `restore` and `dispose`. Later milestones extend `stage`, and an unknown name throws. Milestone 4 adds `audit`, `forceLevel` and `stress`. Run in local Chrome at 960 × 540, scale 1, with fresh storage, an isolated build and `?qa`.

Checks with still views copy the setup of [the faces' own runner](../../tools/things/sign-face-generator/check.mjs). Fix the browser clock at `2026-10-06T17:00:00Z`, a Tuesday, 13:00 in Toronto, return the same instant from the routed `/conditions`, and seed random numbers with 713. Wait for `walk.things.ready`, `body.ready` and fonts. Call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:780})`, the pose and `walk.update(0,true)`. Then wait for `walk.materialQA.settled()` and this item's plates. `set` changes only the sky and minute of the fixed date, so pass other dates to the query as `timeMs`. Freezing stops feature updates, so `advance` steps this item's clock. `view` uses a 55° vertical lens. Checks 6 and 10 replay movement through the capture harness, whose fixed cameras are 56°. Use clean, dry, undamaged plates. Require `walk.info().blocked` and `.wet` to be false at every player pose. Test time starts at 0 s after the waits. Reset between checks. G is the reported ground height at the player's feet.

**Pose K, the kerb.** The test interval `qa/hemlock-east` is the timed east kerb of Hemlock Street. It runs from 34 to 150 m along the centreline, measured from (840.05, −615.65) at Balsam Street towards University Avenue. The exhibit's own interval runs from about 34 to 167 m, but its south end reaches the junction, so the test uses a clear part. The road is 7.8 m wide, so the kerb is 3.90 m from the centre and the post axis 4.63 m. Its length is 116 m, so it has 4 posts 116 ÷ 3 = 38.67 m apart. Northbound traffic uses this side, so post 0 is the upstream end.

| Post | Axis, east and south | Yaw | Arrows |
|---|---|---|---|
| 0 | 913.492, −484.780 | −0.3048 | Left |
| 1 | 895.504, −519.038 | −0.2990 | Left and right |
| 2 | 877.428, −553.220 | −0.2990 | Left and right |
| 3 | 859.708, −587.525 | −0.3107 | Right |

Call `walk.go(893.737,-513.304,-0.2990,0.06)`, which is on the road 6 m in front of post 1. Record C, the normal chase view, from (892.311, G + 1.671, −508.678) with yaw −0.2990 and pitch 0.06. Record W from (880.5, G + 8, −498) aimed at (895.504, G + 1, −519.038). Record B, the back, from (897.271, G + 2.7, −524.772) aimed at post 1's plate. Record D, the reading view, 1.30 m in front of the plate from (895.109, −517.757) at plate height. In D 100 mm covers 40 pixels. In C the 450 mm plate is about 21 pixels high.

**Pose A, the calibration post.** Call `walk.go(-180.8,-19.2,0.334,0.06)`. Record C from (−179.212912, 1.352826, −14.626263), W from (−172.7, 7.669, −6.98) and B from (−182.7, 2.369, −26.98), all aimed at (−180.7, 2.074, −21.98), and D from (−180.261, 2.074, −20.713). `stage` hides the STOP on existing post 215.

**Pose N, the lot sign.** Post 1645 is the visitor tower for lot N at (−241.29, −499.41) with yaw 0.46. Call `walk.go(-238.63,-494.03,0.46,0.06)`, 6 m in front of it on Ring Road. Record C from (−236.481, G + 1.671, −489.692) with yaw 0.46 and pitch 0.06, W from (−228, G + 8, −486) aimed at the tower's centre, and B from (−243.95, G + 1.671, −504.79) with yaw −2.6816.

1. Milestone 1. In pose K stage the interval at 0 s. Require exactly four posts and four Rb-52 plates, the post axes at the listed places within 0.01 m and 0.001 radians, each plate centre 2.405 m above its own ground within 0.01 m. In C at 1 s I see the front of post 1 with its red ring. In W at 2 s I see it at an angle beside the kerb, between road and sidewalk. In B at 3 s I see bare metal. In D at 4 s it reads `8 AM – 6 PM`, `MON–FRI` with two arrows. Move D to posts 0 and 3 at 5 and 6 s and require one arrow each, left then right. No 9 AM or 4 PM from the drawing may appear. No post may touch the road, sidewalk, a driveway, a tree or an existing prop.

2. Milestone 1. Test the arrow rule for near-side travel north, east, south and west on the right kerb. Require v·d = −0.707 within 0.001 and a left arrow at the upstream end every time. Test the left kerb of a one-way street in the same four directions and require +0.707 and a right arrow. Reverse the stored point order of one street and require the same plates. Spacing lengths of 9.99, 10, 50, 50.01, 100, 116 and 150 m give 1, 2, 2, 3, 3, 4 and 4 posts. Loading lengths of 60 and 60.01 m give 2 and 3. In pose K show the first case from C and W.

3. Milestone 1. In pose K query `restrictionsAt` in the parking lane at (884.937, −535.320), 92 m along. On Tuesday 6 October 2026 require `active` false at 07:59:59.999, true at 08:00, true at 17:59:59.999 and false at 18:00. On Saturday 10 October at noon require false. At 07:00 on that Tuesday `nextChange` returns 08:00 the same day, and at 18:00 on Friday 9 October it returns 08:00 on Monday 12 October. That Monday is Thanksgiving, and the plate still applies. Query 2.90 m right of the centreline at 150.00 and 150.01 m along and require inside, then outside. Query the west kerb at (879.809, −532.609) and require no restriction. Record C at 07:59 and 08:00 and require the same face ID, revision and layout digest.

4. Milestone 1. Test the calendar on fixtures. A 22:00 to 06:00 FRI window is active on Saturday at 05:59 and inactive on Saturday at 22:00. DEC 1 – MAR 31 is inactive on 30 November at 23:59:59.999, active from 1 December at 00:00 and active until 1 April at 00:00. For a 02:30 to 06:00 window on 14 March 2027, when 02:30 does not exist, require inactive at 06:59:59.999Z, active at 07:00Z, which is 03:00 local, and inactive at 10:00Z. On 7 November 2027 require inactive at 07:29:59.999Z, active at 07:30Z and inactive at 11:00Z.

5. Milestone 1. In pose K use the local adapter. At 1 s detach plate 1 and require `displayed` still true at 53, 92 and 131 m along, because each stretch keeps one plate. At 2 s detach plate 2 and require false at 92 m only. The restriction is still returned and still `active`. At 3 s repair plate 1 and require true. At 4 s turn plate 1 by 29° and require true. At 5 s turn it to 31° and require false at 92 m, because plate 2 is still missing. Unload and return at 6 s, then reload and stage the same IDs at 7 s, and require the same state. At 8 s call `faceQA.fault('stall')`, acquire a new face and wait for `faceQA.started()`. Then `fault('advance',7999)` leaves it pending and `fault('advance',1)` fails it once, with `displayed` false and the post solid. Return the fault to `normal`. Serve one missing page, one missing manifest and one run without the face service, and require play to continue with `unloaded` there. Make one listener throw and require the next to be called. Dispose twice and require no requests, handles or listeners. Record C, W and B after steps 2 and 3.

6. Milestone 1. Repeat the hardware spec's walking replay, `tools/world/findings/spec-sign-posts-and-hardware/approach.mjs`, with an Rb-52 on post 215. Keep its 1,280 × 720 case, seed 17 and pitch 0.06, without `walk.freeze()`. Start at rest at (−180.7, −19.2) with yaw 0. Press W from 0 to 1.50 s and S from 1.75 to 2.25 s, and end at 2.50 s. The radii total 0.300 + 0.054 = 0.354 m, so contact is at south −21.98 + 0.354 = −21.626 m. That spec measured contact at 1.35 s in the game. Allow 1 mm and one 60 Hz step. Neither the post nor the player moves the other or takes damage. Repeat at yaw 0.334 and require a miss, with a closest separation of 0.911355 m within 1 mm.

7. Milestone 2. In pose A show every row of the size table in table order, one per second, then every hour, day and limit in Coverage. Record C, W, B and D for each. In D compare shape, colour, order, text and arrows with the pinned drawing or the layout above. Require 40 mm capitals except where 34 mm is stated, text at most 260 mm wide on a 300 mm plate, and no sample text. Request `8 AM – 4:30 PM` at 40 mm and require the build to fail at 303.5 mm. Request a value for Rb-122B and require a failure instead of a silent sample. Adopt Rb-51 as `parking-signs` and require success. Adopt Rb-55 as `parking-signs` and require `ready` to resolve to `faceFailed`.

8. Milestone 2. In pose A stage three stacks at 1, 2 and 3 s: no stopping over a 2 h limit, a tow-away zone over a timed no parking plate, and an accessible sign with its van tab. Require the stricter plate on top, a 25 mm gap and the lowest edge at 2.00 m within 0.01 m. The first and third stacks top out at 2.775 and 2.625 m on the 2.780 m post. The second reaches 2.925 m on the 3.130 m post. At 4 s add a third 450 mm plate and require a candidate, never a stretched post. At 5 s block the ideal spot with a driveway and require the plate to slide in 0.5 m steps. Block 5 m both ways and require the whole interval to become a candidate with zero plates. At 6 s show all seven Kitchener arrow groups. Record C, W and D for each.

9. Milestone 3. Load all ten existing lot signs and compare them with the street plan. Require four permit boards and six visitor towers at unchanged transforms, with letters A, B, L, R and C, H, HV, M, N, X on both sides, the same colliders and no old lettering underneath. In pose N record C, W and B. C shows the green P, a gold N-Lot and "Visitor Parking" the right way round, and so does B. Force one face to fail and require that sign's old lettering. Its cell is centred on (−252, −476). Go more than 211 m from that centre, return within 182 m, and require one sign. Remove and restore the lettering through its returned function and require the body unchanged.

10. Milestone 3. In the same 1,280 × 720 replay case as check 6, start at rest at (−240.031, −496.869) with yaw 0.46, facing the lot N tower, and use the same inputs. The collider is a 1.039 × 0.219 m box whose sides are 0.01 m thick lines, so the player's centre stops 0.1095 + 0.010 + 0.300 = 0.4195 m from the tower's middle plane. Require that within 5 mm, at 1.35 s within one 60 Hz step. My Node run gave 0.4195 m at step 80 for this pose and for post 215. The tower does not move. Then start 0.90 m to the right, at (−239.225, −497.269). The gap is 0.90 − 0.300 − 0.5195 − 0.010 = 0.0705 m. Require the player to draw level with the tower with no sideways shift above 1 mm. Record both from C and W.

11. Milestone 3. Give each of the 73 painted stalls without a sign one accessible sign, facing its stall and centred within 0.05 m. Require 59 from the campus data, eight at University Shops Plaza, four at the eye clinic and two behind the Davis Centre, none on the six unpainted stalls and no second pair at Tatham Centre. None may stand in an access aisle or another stall. Record C, W and D for the stalls marked at (257.227, −211.788), (784.068, 582.087) and (172.757, −812.664), from 6 m in front of the sign. If a pose is blocked, use the next stall and report it.

12. Milestone 3. In pose K let a stand-in event owner post a tow-away zone on `qa/hemlock-east` for 17 March 2027, a Wednesday, from 00:00 to 24:00. Raise it on 16 March at 12:00. Require the 3.130 m post with the temporary plate above the permanent one from then on, `active` only on 17 March, and both restrictions returned at noon that day, the temporary one first. Remove it and require the permanent plates unchanged on 2.780 m posts. Let a stand-in regulatory owner reserve the no stopping slot and require one board, one owner and the same slot ID before and after. A second owner receives the first owner's ID. Then use one Rb-52 on an open test field and move a scripted driver's eye along its normal line at plate height. `cueStatus` reads `far` at 60.1 m, `symbol` at 59.9 and 16.1 m, `legend` at 15.9 m, `behind` on the other side and `blocked` with a 2.6 m high test box between them. A clear window layer there must not block. At 10 m, 59° off the normal reads `legend` and 61° reads `far`. Record C and W of the kerb steps.

13. Milestone 4. Build the locked input twice, in opposite page orders, and require identical files. Print every count in Coverage beside its script output. These must match exactly while the input editions match: 92 green P rows as 87 + 5, zero Kitchener signs in current play, 25 numbered lot entrances, nine published and 90 candidate limited street zones, ten Melrose and Sheridan rows with one held back, 65 accessible stalls in the data with 73 signs, and zero published permit-only residential streets or taxi plates in current play. Require every plate to belong to a restriction and every published restriction to have its full set of plates. Remove one source page and require the build to fail and keep the last complete edition. In pose K load the published Hemlock interval and record C and W.

14. Milestone 4. Move a test camera along the parts of Lester, Sunview, Hemlock and Hickory Streets inside the play circle, stopping every 25 m on the right side of the road, 1.7 m above it. At each stop take the nearest kerb point on both sides. A tester who sees only the pictures, up to three per stop, writes down whether parking is allowed on Tuesday at 14:00. Require agreement with `restrictionsAt` plus the three hour default, a constant in the test because the rulebook is not installed, at every stop. Any disagreement is a wrong plate, a wrong arrow or a wrong record.

15. Milestone 4. In poses A, K and N capture C, W and B, then look straight down from 17, 72 and 200.647 m above C, the generator's flight heights. Require no flash and no missing post. `handle.comparison()` works only under `?qa` on a face acquired with `comparisonClamp`, which adds 12 triangles, so `forceLevel` stages such a copy in place of the plate. Compare the levels with the same frozen plate, light and pixel position. Repeat C at minute 1,260 in Clear and Rain, with and without the generator's 10 lux eye beam. A cheaper level passes only with an identical outline and at most 1/255 difference per pixel and channel. Require the hours in D to survive every level that is allowed there. Without a proof the full level must be drawn.

16. Milestone 4. In pose K compare the empty kerb with the four staged plates from C and W. After five warm frames, time 20 with a one-pixel read at (720, 450). Read `walk.info().calls` and `triangles` straight after each render. Sort the times and use entries 10 and 19. Four plates add at most 4 × 2 = 8 face draws, 2 for the merged posts and 4 × 2,000 × 2 = 16,000 triangles over colour and shadow, at most 2 ms at entry 10 and 4 ms at entry 19, and 0 MB of private textures. Both times are chosen and untimed. Then force the busiest 211 m circle into one view. Require at most 160 unbatched plates, or batching. Force the full planning list and require at most 1,474,000, 368,500 and 75,700 triangles at the three levels. Make one plate one triangle too heavy and require rejection. Time 1,000 `restrictionsAt` calls at mixed points and require under 5 ms in total, chosen so that parked cars can ask freely.

## Out of scope

Fines, permits, prices, payment, tickets and time parked belong to `parking-payment-and-permits`, `municipal-bylaw-rulebooks` and `bylaw-enforcement`. Towing belongs to `towing-and-impound`. Stalls, lanes, painted lines and gates belong to the lot and street items. Fire route, school, payment and directional campus signs belong to the owners named above. Posts, bending, breaking and repair belong to sign hardware. How drivers choose a space belongs to the traffic and parked vehicle items.
