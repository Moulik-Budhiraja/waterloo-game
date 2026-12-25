# Surface parking lots

## Summary

Every mapped surface parking lot in Waterloo and Kitchener has one record of its outline, stalls, paint, islands, wheel stops, aisles, low points, entrances, operator, access class and price. Rows follow the real bearings and stall angles. Paint, ground, curbs and grades are drawn by the items that own them, from the data supplied here. The 974 parking records already in the game keep their positions, and their parked cars do not move. A rule service answers who may park in a stall at any minute, what it costs and what rule a parked vehicle is breaking. A lot without a source for a detail says so in its record, and the game never makes up an EV bay, an accessible stall, a basin or a price.

## References

Web pages and data were read on 23 and 24 December 2026. No video was used. "Inferred" means no direct source.

**Place data**

- [OpenStreetMap through Overpass](https://overpass-api.de/api/interpreter), data base 2026-12-24T05:39:37Z. Waterloo has 1,575 parking features, of which 1,379 are tagged surface and 124 have no type, giving 1,503 lots. Kitchener has 3,026, of which 2,301 are surface and 641 have no type, giving 2,942 lots. Nine fall in both, so there are 4,436 unique lots. Take outlines, tags, stall objects and chargers. Credit OpenStreetMap contributors under ODbL.
- [City of Waterloo current imagery](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer), layer 9, spring 2026, 10 cm pixels. It shows stall lines, arrows, hatching, islands and symbols across Waterloo and in a border strip of Kitchener that includes lot 3. It is blank at Fairview Park, Sunrise, Sportsworld and most of Bramm Street. Prefer it for stall geometry.
- [Esri World Imagery](https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer), 0.5 m source image dated 2 June 2025 in Kitchener. Take only bearings and islands from it and label the stall pitch inferred.
- `tools/streets-parking.json` and `public/assets/campus.json` in this project, 13 December 2026.

**Prices and access**

- [Kitchener, Find a place to park](https://www.kitchener.ca/parking/find-a-place-to-park/), undated page. It lists the 15 downtown lots with addresses, mobile payment zones, hours, limits and prices.
- [Waterloo, Find parking](https://www.waterloo.ca/parking/find-parking-in-waterloo/), copyright 2026. It gives two free hours on weekdays from 8:00 to 17:00, then $3.50 an hour including HST, free evenings and weekends, and overnight registration from 3:00 to 6:00.
- [Waterloo Fees and Charges By-law 2026-047](https://www.waterloo.ca/media/zeqjquvr/fees-and-charges-bylaw.pdf), 2026. It confirms $3.50 an hour for surface pay and display in 2026 and 2027.
- [Waterloo monthly permits](https://www.waterloo.ca/parking/get-a-monthly-parking-permit/), 2027 prices by lot.
- [University of Waterloo lots and rates](https://uwaterloo.ca/sustainable-transportation/lots-and-rates), effective 1 May 2026. It lists 40 lots and 7,888 spaces with prices.

**Dimensions**

- [Kitchener Zoning By-law 2019-051, section 5](https://app2.kitchener.ca/appdocs/Zonebylaw2019/PublishedCurrentText/SECTION%205%20-%20Parking,%20Loading,%20and%20Stacking//Section%205.pdf), text amended to March 2026. Take stall, aisle, accessible and EV dimensions as inferred defaults for Kitchener.
- [Waterloo Zoning By-law 2018-050, section 6](https://www.waterloo.ca/media/ybpnbhdm/zoning-bylaw.pdf). Take the same dimensions for Waterloo.
- [Waterloo site plan review guidelines](https://www.waterloo.ca/media/qxfjdr4x/site-plan-review-guidelines.pdf). Take the aisle widths, the curbed lot edge and the flush curb at accessible stalls.
- [Ontario Regulation 191/11, sections 80.34 to 80.38](https://www.ontario.ca/laws/regulation/110191). Take accessible stall sizes and counts.

Waterloo's "Parking Lots (City Operated)" layer and Kitchener's parking inventory layers could not be opened. The build must query them first.

## Player experience

The player walks into a lot and sees rows of narrow painted lines at the bearing the real rows have. The asphalt falls gently toward a low point. A row ends at a curbed island or a hatched triangle where the real lot has one. Accessible stalls show the blue lines, the symbol and the striped walking aisle beside them.

White arrows show one-way aisles. When the front tires touch a wheel stop at walking speed, the car stops with a dull knock. At speed the car climbs it, and a hard enough blow tears it off its pins.

The player stops in any stall and gets out. No menu appears. Signs, pay machines and tickets come from other items. Until they exist nothing is charged.

The gravel overflow lot has no lines, and cars stand in loose rows.

A good version matches an aerial photograph row for row, and paint, curb and grade meet without a gap. A bad version fills each outline with the same grid, floats lines above the asphalt, runs stripes through islands or gains lines only on approach.

## Behaviour and numbers

### One record for each lot

The build tool writes one `LotRecord` for each lot. Its fields are:

- `id`, in the form `osm:w232461252`, with aliases such as `kitchener:3` or `uw:N`. A redrawn outline keeps its old ID as an alias.
- `city`, `name`, `kind`, `surface`, `operator`, `outline`, `holes`, `entrances` and `level`.
- `access`, `ruleset`, `mobileZone` and `permitGroups`.
- `banks`, `islands`, `stops`, `aisles`, `lowPoints`, `snowSites`, `lightSockets` and `signSockets`.
- `evidence`, one entry for each of outline, stalls, paint colour, islands, stops, drainage, access and price. Each entry has a source, a date and one grade: `surveyed`, `traced`, `inferred` or `unknown`.

`kind` is one of `plaza`, `mall-field`, `municipal`, `university`, `school`, `church`, `apartment`, `office`, `community-centre`, `park`, `gravel-overflow`, `compound` or `other`. The build assigns it from the parcel's building classification, then from the nearest named building within 60 m, and otherwise writes `other`. The 60 m distance is chosen to reach across one drive aisle and a walk.

### Stall banks

The existing bank format stays: `{p,a,n,w,d,lot,paired?,parallel?,skew?,access?,hatch?,skip?,color?,occupancy?}`. The point `p` is the first divider. Stalls advance by `w` metres along bearing `a`. A paired bank has a second row, with rows centred d/2 to each side of the shared back line. The stripe bearing is a + skew, and the painted length is d / cos(skew).

This item adds four optional fields. `widths` lists cell widths in metres for a bank whose cells differ. `types` gives a stall type by index. `id` is a stable string. `grade` is the evidence grade. A stall ID is the bank ID, a slash and the index. An index is never reused after a stall is removed.

Stall types are `standard`, `accessible-a`, `accessible-b`, `ev`, `compact`, `reserved`, `visitor` and `parallel`. A hatched cell is not a stall and can never be claimed.

Measured dimensions always win. The following sizes apply only to an inferred bank.

|Dimension|Kitchener|Waterloo|
|---|---|---|
|Perpendicular stall, width by length|2.6 × 5.5 m|2.8 × 5.5 m|
|Angled stall, width by length|2.6 × 5.5 m|2.8 × 6.0 m at 45°|
|Parallel stall, width by length|2.4 × 6.7 m, or 5.5 m long at an end|2.8 × 6.5 m|
|Compact stall|2.4 × 4.8 m, only where mapped|Only where mapped|
|Accessible type A|3.4 × 5.5 m|3.7 × 5.5 m|
|Accessible type B|2.4 × 5.5 m|2.4 × 5.5 m|
|Accessible walking aisle|1.5 × 5.5 m|1.5 × 5.5 m|
|Two-way aisle|6.0 m|6.1 m|
|One-way aisle|3.4 m up to 45°, 5.5 m to 60°, 6.0 m above|3.5 m|

Kitchener writes its one-way widths for small residential lots. Use them for every inferred one-way aisle there (chosen, as the only published widths).

For an angled stall of width W and length L at angle θ to the aisle, the bank stores skew = 90° − θ, w = W / sin θ and d = L × sin θ. At 90° this gives w = W and d = L. At 60° with a 2.6 × 5.5 m stall it gives w = 3.002 m and d = 4.763 m. At 45° it gives 3.677 m and 3.889 m. An angle under 30° is stored as a parallel bank, because w would exceed twice the stall width.

### Finding the layout of a lot

For each lot, use the first source that works.

1. Keep the lot's existing survey.
2. Trace the 2026 imagery at 10 cm.
3. Trace row bearings, row ends and islands from coarser imagery and fill the rows with the inferred sizes above. Grade the pitch `inferred`.
4. Draw the outline, surface and grade with no stall lines. Grade the stalls `unknown`.

The tool may detect lines automatically. It accepts a fitted pitch when the lines miss the seen lines by at most 0.15 m, or 1.5 pixels. A person or agent compares every rejected row and every lot above 4,350 m² (Waterloo's 90th percentile) with the image. Before the tool runs on new lots, it must reproduce the 253 lots in `tools/streets-parking.json` with a total cell count within 5% of 13,772, which is 13,084 to 14,460, and a median pitch error of at most 0.08 m. Both limits are chosen so that an error stays under one stall in twenty and under one line width.

The accessible count rule in the regulation is used only as an audit. It asks for 1 stall up to 12, 4% from 13 to 100, 1 + 3% to 200, 2 + 2% to 1,000 and 11 + 1% above, rounded up. Lot N has 272 cells, two of them hatched, so 270 stalls. The rule gives 2 + 5.40, rounded up to 8, while its survey shows 4. The report lists the difference. The build never adds a stall, because the rule covers only new and rebuilt lots.

EV bays come from a mapped charger, a mapped stall tag or visible paint. A charger within 3.0 m of a stall head makes that stall an EV bay. The distance is chosen to reach across a curb.

### Paint

This item sends marking edits and `lane-and-road-markings` draws them. Normal lines are 0.10 m wide. White is #f4f0de, yellow is #f0bf3b, accessible blue is #3075a9 and EV green is #4f966c, all from that spec. Today `src/stalls.ts` paints 0.103 m lines in white #e8e3ce, yellow #e4bb62 and blue #508bbb, and the plaza has its own shades. Conversion changes colour and width slightly, but never position.

- Divider lines run the full painted length. A paired bank has one line along its shared back.
- Dividers on both sides of an accessible stall and its walking aisle are blue where the image shows blue or the old survey marks the stall accessible. Elsewhere they take the lot's colour.
- Hatching in a walking aisle or row end keeps its existing 0.678 m pitch, or the traced pitch.
- Arrows, words and the T-shaped corner marks along the south edge of Kitchener lot 3 are drawn only where traced.
- A bank with colour `none` draws nothing.
- When no image shows the colour, use white. In the current survey 13,087 of 13,772 cells are white, 276 are yellow and 409 have no paint.

### Ground, curbs, islands and stops

The lot surface uses cover code 5 for asphalt. A gravel lot uses code 2 and pavers use code 4. The edge blend between gravel and soil has a half width of 0.20 m, as `ground-surfaces` defines. In gravel lot 170097756 only record 408 lies on code 2 today, with 10 of its 11 stalls. Records 406 and 407 lie on code 5. Change their cover only if the 2026 image shows gravel there.

An island is a closed outline with a barrier curb. Its top is 150 mm above the flow line, or 120 mm above flexible asphalt, from `curbs-and-gutters`. The inside is lawn or mixed soil as the image shows. A corner with no measured radius uses 1.0 m (chosen, because a car tire at parking speed follows that curve without cutting it). A painted island has no curb and no change of height. Planting items fill the outline given here.

A wheel stop is a precast concrete block 1.83 m long, 0.20 m wide and 0.15 m high, with a mass of 96 kg. These are chosen from the common range. A rubber stop has the same shape and a mass of 16 kg (chosen, typical of hollow stops). Stops appear only where an image or photo shows them, at the traced position. In the test lot the face of the stop is 0.75 m from the head of the stall (chosen, to let a car's nose overhang).

A stop is a static body in the physics service. Register bodies only for stops within 40 m of the player and release them beyond 45 m (chosen, because `nearbySupports` in `physics-and-ragdoll/road.ts` visits every body each step). The builder measures this cost first.

A car today is one chassis box whose bottom is 0.16 m above the ground, so the box clears a 0.15 m stop. Its wheels are downward sweeps of a 0.34 m sphere, not bodies. A wheel meets the stop's edge 0.282 m early and is pushed back as it climbs. Raising the front of the 1,480 kg sedan by 0.15 m needs about 1,480 × 9.81 × 0.075 = 1,089 J, which it has at 1.21 m/s, or 4.4 km/h. At 3 km/h it has 514 J. The physics lab agrees at d59661e5. Against a fixed stop at 3 km/h the front wheels climb onto its edge and rest there, 0.12 m short of it. At 10 and 15 km/h the car climbs over.

The solver discards forces on a static body, so this item decides the break. In the first step in which `cars.wheels(car)` reports the stop as a support, it multiplies the car's mass by its closing speed across the stop's long face. Below 5,000 N·s the stop holds, and at or above it the stop breaks. The value is chosen so that the sedan leaves it in place at 10 km/h (4,111 N·s) and breaks it at 15 km/h (6,167 N·s). On a break, replace the static body with a free one of 96 or 16 kg at the same pose, and apply equal and opposite impulses so both share one speed. At 15 km/h with a concrete stop that speed is 4.167 × 1,480 / 1,576 = 3.913 m/s and the impulse is 376 N·s.

The player can step onto a stop, because the step limit is 0.20 m. Residents do not see solver bodies, so their paths must avoid stops through this item's data. The knock is the shared concrete or rubber impact sound. A broken stop leaves two pin holes of 20 mm diameter. `damage-model` has no impulse limit or loose bodies, so it does not own the break.

### Aisles and entrances

Each aisle has a centre line, a width, a direction of `one-way` or `two-way` and links to entrances and stalls. Direction comes from painted arrows, then the map tag, and otherwise is two-way. An aisle under 5.5 m with no arrow is two-way and flagged `narrow`, so drivers take turns. Entrances use the 6.1 m commercial opening from `curbs-and-gutters` when no width is measured. The aisle advisory speed is 15 km/h (chosen, because people step out from between cars).

### Drainage

`city-terrain-elevation` owns every height. It is not built, so until then real lots keep the current ground heights, and only the test lot uses the plane below. This item supplies the outline, lot edges, thresholds and low points. A measured surface always wins. If only the outlet is known, the plane falls 1% toward it, so points 0, 5 and 20 m away are 0, 50 and 200 mm higher. A resulting slope steeper than 5% is reported and the terrain's own surface is kept. If the outlet is unknown, the lot follows the ground and its drainage is graded `unknown`.

A low point is the hook for a catch basin. It has no grate until `catch-basins-and-grates` places one.

### Who may park

|Access class|Who may use a stall|Map tags that give it|
|---|---|---|
|`public`|Anyone, under the ruleset|`yes`, `permissive`, `destination`|
|`customers`|A visitor, customer or worker of a business on the property, for the visit|`customers`|
|`private`|A resident, worker or invited guest of the property|`private`, `residents`|
|`permit`|A vehicle with a permit in `permitGroups`|`permit`|
|`closed`|No one|`no`|
|`unknown`|The same people as `private`, graded inferred|Blank or `unknown`|

A published owner rule replaces the map tag. `unknown` gives no access violation, because no posted rule is known.

An accessible stall needs an accessible permit at every hour, including when the lot is free. An EV bay needs an electric or plug-in vehicle that is charging. A compact stall accepts a vehicle up to 4.8 m long. A reserved stall needs its named holder. A visitor stall accepts a guest and refuses a resident of the property.

### Kitchener's 15 downtown lots

|Lot|Address|Zone|Rule|
|---|---|---|---|
|3 Water Street South|28 Water St S|90071|K1|
|7 Queen Street South|5 Charles St E|90072|K2|
|9 Ontario Street South|40 Ontario St S|90074|K2|
|12 Green Street|787 King St W|90076|K4|
|13 Rotary|828 King St W|90077|K4|
|14 Otto Street|172 Frederick St|90078|K3|
|15 Charles Street West|44–50 Gaukel St|90079|K1|
|16 Halls' Lane|28 Halls' Lane W|90080|K2|
|19A Centre in the Square, Otto|172 Frederick St|90081|K3|
|19B Centre in the Square|101 Queen St N, entry from Ahrens St E|90082|K3|
|21 Scott Street|194 King St E|90083|K2|
|22 Transit|15 Charles St W|90084|K1|
|23 King Street East|201 King St E|90085|K2|
|24 Bramm Street Yards|55 Bramm St|90086|K1|
|25 Eby Street|25 Eby St|None listed|K5|

- **K1** costs $2.80 an hour, Monday to Friday, 8:00 to 17:00, with a daily maximum of $13.95. It is free at other times and on weekends.
- **K2** costs the same in the same hours with a limit of 2 hours. No daily maximum is published.
- **K3** costs $2.80 an hour, Monday to Friday, 8:00 to 18:00, with a maximum of $13.95. It costs a flat $15.00 for a theatre show.
- **K4** costs $3.20 an hour every day from 8:00 to midnight, with a maximum of $16.00. The weekend is not free here.
- **K5** gives the first hour free once a day, then costs $2.80 an hour with a maximum of $13.95, Monday to Friday, 8:00 to 17:00. On Saturday from 0:30 to 17:00 the lot is closed for the market.

A monthly permit costs $150.35 plus HST and is sold at lots 3, 7, 9, 12, 13, 15, 19A, 22, 23 and 24. The page lists accessible stalls at every lot except 21. It lists EV charging only in garages, so none of these lots gets an EV bay from it.

### Waterloo and university lots

Rule **W1** covers the paid lots in Waterloo: Waterloo Town Square North and South, Erb (called Museum Lot in the current map), Temporary Lot B, Station and City Centre. The first 120 minutes are free on weekdays from 8:00 to 17:00. After that the price is $3.50 an hour. Evenings and weekends are free. No daily maximum is published. A vehicle with an accessible permit parks free. From 3:00 to 6:00 every day the vehicle must have an overnight registration.

The free time counts once per plate and day across all W1 lots (chosen, so moving one lot over does not restart it).

Waterloo permit lots carry these 2027 monthly prices including HST: Alexandra, Caroline North and South, Herbert, Regina, Station, Waterloo Town Square South and William $164.31; Dupont, Library, Perimeter and Temporary Lot B $154.62; Erb $146.90; Bauer and Willow $112.12.

University lots use tariff rows from the university page. Lots C, J, N, Q, S, V, W and X cost $10.00 a day, M costs $11.45, and hourly lots cost $4.30 an hour to a maximum of $13.80. The item `uw-parking-lots` owns the full table, the gates and the pay machines. This item ships the Lot N row.

Every other lot has no price. A customer lot gets a time limit only when a sign, photo or owner page shows it.

### Working out a price

Times use America/Toronto local time. A window includes its first minute and excludes its last, so 17:00 is free in K1. Money is whole cents. The pages give no billing step, so the price rises for each started minute (chosen, so no unused hour is charged).

```text
paid = started minutes of the stay inside the paid window, for each calendar day
paid = max(0, paid - free minutes left that day)
fare = min(daily maximum, ceil(paid * cents per hour / 60))
total = sum of the days
```

|Minutes in the window|K1|K4|K5|W1|
|---|---|---|---|---|
|0|$0.00|$0.00|$0.00|$0.00|
|1|$0.05|$0.06|$0.00|$0.00|
|60|$2.80|$3.20|$0.00|$0.00|
|61|$2.85|$3.26|$0.05|$0.00|
|120|$5.60|$6.40|$2.80|$0.00|
|298|$13.91|$15.90|$11.11|$10.39|
|299|$13.95|$15.95|$11.16|$10.45|
|300|$13.95|$16.00|$11.20|$10.50|
|540|$13.95|$16.00|$13.95|$24.50|

At 299 minutes K1 is ceil(299 × 280 / 60) = 1,396 cents, capped at 1,395. K2 is quoted only up to 120 minutes, which is $5.60. A longer request returns `too-long` with the latest legal departure time.

The K3 theatre price replaces the hourly price for a vehicle that enters from 120 minutes before a show to 30 minutes after it starts. The window is chosen to cover dinner and late arrivals. The show comes from `events-calendar`, `list(from, until, {series: 'centre-in-the-square'})`, at site `centre-square`. A vehicle that entered earlier keeps the hourly price.

A stay across a clock change counts real elapsed minutes. A holiday follows its weekday rule, graded inferred, because the page does not mention holidays. Each tariff row has a start date and an optional end date, and a stay that crosses a price change uses the row in force on each calendar day.

### Broken rules

`violationsAt(vehicle, time)` returns zero or more codes, in this order: `fire-route`, `accessible-no-permit`, `lot-closed`, `outside-stall`, `wrong-permit`, `not-authorized`, `ev-not-charging`, `no-overnight-registration`, `overstay` and `unpaid`.

- A vehicle is parked when its speed is under 0.1 m/s for 0.5 s and it has no driver. With a seated driver, only `fire-route` and `accessible-no-permit` can apply. These limits are chosen to ignore a car rocking on its springs.
- The vehicle belongs to the stall that contains its centre. `outside-stall` applies when its footprint without mirrors crosses the centre of a side divider by more than 0.10 m, which is one line width (chosen). At exactly 0.10 m it does not apply.
- `unpaid` starts 10 minutes after the vehicle is parked, to allow a walk to the machine and back (chosen). A stay with a price of $0.00 is never unpaid.
- `overstay` starts in the first started minute after the limit. A car that parks at 10:00 in a K2 lot is legal through 12:00 and overstays from 12:01.
- In an unlined lot `outside-stall` never applies.

The service only reports. Fine amounts belong to `municipal-bylaw-rulebooks` and tickets to `bylaw-enforcement`.

### Choosing and claiming a stall

No resident or driver parks in a stall today, so until `parked-vehicles` is built only test fixtures call this. A caller asks for legal stalls. The service removes every stall that is occupied, held, closed, too small, forbidden to the vehicle or unable to cover the whole interval. It sorts the rest by this cost in seconds:

`cost = aisle distance / 4.17 + walking distance / 1.35 + 2 × price in cents`

The aisle distance is in metres at 15 km/h, which is 4.17 m/s. The walking speed is 1.35 m/s. Two seconds for each cent equals $18.00 an hour (chosen as a modest value of time). Ties go to the lower stall ID.

The timeline for one claim is:

1. The driver decides and calls `claimStall`. The stall changes from `free` to `held` in the same tick. Other drivers see this at once.
2. The hold lasts 180 active seconds (chosen; crossing a 300 m field takes 72).
3. When the vehicle is parked in the stall, the hold becomes `occupied` and the stay begins.
4. When the driver cancels or the hold expires, the stall becomes `free` and the driver receives `stallReleased`.
5. If another vehicle parks there first, the vehicle on the ground wins. The holder receives `stallLost` once and asks again.
6. When the vehicle has moved so that its centre is outside the stall, the stay ends, the stall becomes `free` and the final price is fixed.

The player never claims a stall. The player's vehicle occupies whatever it stands on, as in step 5.

### Unlined lots

An unlined lot has virtual stalls so that drivers can still park in rows. Existing records with colour `none` keep their positions. A new one uses a pitch of 2.80 m and a depth of 5.50 m (chosen from the current gravel records, whose pitch is 2.77 to 2.85 m). Each arriving vehicle takes a fixed offset from its stall and vehicle ID, up to 0.25 m sideways and 2° in heading (chosen).

## States and edge cases

**Loading.** A tile's lots load with its ground. Stage terrain, ground, curbs, paint and stops together under one revision and show them in one frame. No shared transaction exists today, so this item collects the parts and commits only when all are ready. If one fails, cancel all of them and keep the last good lot. This item keeps its own deadline of 45 active seconds for the whole lot, because the 45 seconds in `world-streaming` covers one fetch. Then report one failure and wait for a retry. Catch every error in this item's stream provider, because one that throws fails the whole area. If a tile is released during loading, discard its late result and release every lease. If no earlier revision exists, show the terrain with plain asphalt cover, keep it solid and set the stalls to unavailable.

**Startup.** When one `setup` throws, every feature and the map stop. Setup must therefore catch bad lot or tariff data, log it and start with those lots unavailable.

**Rule data.** A missing or invalid tariff file leaves access working and returns `price-unavailable`, never zero, with no `unpaid` code.

**Stall states.** A stall is `free`, `held`, `occupied`, `blocked` or `closed`. Snow, roadwork or an event can block a stall through a named lease. It opens when the last lease ends. Blocking never moves a parked vehicle.

**Vehicle across two stalls.** The stall with its centre becomes `occupied`. Any neighbour whose clear width falls below 2.2 m becomes `blocked` (chosen, because a 1.9 m wide car then has only 0.15 m on each side).

**A lot that closes while cars are in it.** At 0:30 on Saturday lot 25 stops offering stalls and reports `lot-closed` for cars that remain. `towing-and-impound` decides what happens to them.

**Prices that change during a stay.** The quote is recomputed at departure. An amount already paid is subtracted, and the result never goes below zero.

**Weather and season.** Wetness and snow come from the weather and marking items. Hidden lines do not change a stall or its rules. Snow piles use `snowSites`, which never cover an accessible stall, a walking aisle, an entrance or a low point.

**Saving.** Save through `save-state` under the feature ID `surface-parking-lots`, version 1: open stays, free minutes used today, active leases, and each broken stop with its loose pose, because the physics save does not keep loose stops. Do not save holds. The physics feature already saves moved parked cars by car key, so match each stay by that key first and by position second. If a new layout has removed the stall, the vehicle stays where it is, the stay ends with no charge and the event is logged. `save-state` protects a corrupt or newer record and refuses later writes to it. Then start with no stays or broken stops, leave the record alone and report it once. Other features load normally.

**Layout updates.** A new revision keeps stall IDs whose centre moved less than 0.50 m and whose type is unchanged. Others get new IDs. An edit names the revision it was based on, and `stageLotEdit` refuses an old one. A stall with a vehicle on it waits for the vehicle to leave before its paint moves.

**Several levels.** A lot belongs to one level and never offers a stall under or on a neighbouring deck. `parking-structures` owns every covered level.

**Player on foot.** Walls, doors and facing have no effect on the rules.

## Interfaces

### Provided by this item

The module is `src/things/surface-parking-lots/thing.ts`. It lists its built dependencies in `requires`, starts in `setup(ctx)` and cleans up through `ctx.onCleanup`. Every call rejects an unknown stall type, access class, ruleset or lease kind with an error. Listeners run after the change, and one that throws is logged and skipped.

|Call or event|Result|
|---|---|
|`lotInfo(id)` and `lotsIn(bounds, level)`|Records, aliases, revision and evidence|
|`lotAt(x, z, level)`|The lot and stall at a point, or null|
|`stallsOf(lot, filter)`|Stall ID, centre, yaw, size, type and state|
|`aislesOf(lot)`|Lanes, widths, directions, entrances and stall links|
|`rulesAt(lot, stall, time)`|Access, limit, price, next change and grade|
|`quote(lot, arrive, depart, credentials)`|Cents by day, limit result and tariff row IDs|
|`legalStalls(vehicle, credentials, interval, destination)`|Sorted legal stalls|
|`claimStall`, `releaseStall`, `blockStalls`|Leases as described above|
|`violationsAt(vehicle, time)`|Ordered codes with evidence|
|`stageLotEdit(base, parts, signal)`|Commit or cancel for an owner's correction|
|`registerTariff(rows)`|Adds prices from another owner|
|`lotReady`, `lotChanged`, `lotFailed`|Readiness by tile and revision|
|`stallChanged`, `stallLost`, `stallReleased`, `stayStarted`, `stayEnded`|State changes, each sent once|

Credentials are supplied by the caller and hold permits, accessible permit, registrations, property roles, guest passes and payments. This item never stores a person's identity.

### Used from dependencies

- `ground-surfaces`, built: `groundAt`, `supportsAt(x, z)`, `groundRegion`, `groundReady(keys, revision)` and `groundChanged`. `stageGround` accepts only curb blend overrides, so send lot outlines through the existing Corridor and Surfaces compiler until general parts are accepted. It has no failure event, so treat a rejection as the failure. Keep `lotGround` for Tatham reading the base cover, because a call back into the lot would loop.
- `lane-and-road-markings`, not built: `stageMarkings`, `markingsIn`, `paintAt`, `markingReady` and `markingFailed`. It owns wear, repainting and drawing. This item owns layout, restrictions and prices.
- `curbs-and-gutters`, not built: `stageCurbEdit`, `curbSection` and `curbReady` for island and edge outlines.
- `city-terrain-elevation`, not built: `terrainAt`, `terrainRegion`, `stageTerrain`, `terrainReady` and `terrainFailed`.
- Already built: `placement-data` for records and aliases, `world-streaming` for tickets, `material-library` for concrete and plastics, `physics-and-ragdoll` for stops, `game-clock`, `events-calendar`, `navigation`, `save-state` and `capture-harness`.

For each call that is not built, wrap the current painter, compiler or ground height behind the same name and events inside this module, and delete the wrapper when the dependency ships. Only one renderer may draw a stripe.

### Hooks for items that depend on this one

|Items|Hook|
|---|---|
|`uw-parking-lots`, `waterloo-town-square-shops`, `blackberry-campus`, `conestoga-college-doon`, `kitchener-memorial-auditorium`|`registerTariff`, `stageLotEdit`, lot aliases|
|`strip-plaza-buildings`, `big-box-stores`, `costco-waterloo`, `conestoga-mall`, `fairview-park-mall`, `sportsworld-crossing`, `king-north-northfield-power-centre`, `fairway-road-power-centre`, `kitchener-shopping-plazas-south-and-west`, `kitchener-shopping-plazas-north-and-east`|`entrances`, outlines, walking distances to doors, `stageLotEdit`|
|`fast-food-pad-buildings`, `drive-through-lanes`, `service-lanes-and-loading`, `school-drop-off-loops`|`aislesOf`, `blockStalls`, outline exclusions|
|`ion-station-fairway`, `sportsworld-station`|Park-and-ride lot alias and stall counts|
|`chicopee-ski-and-summer-resort`, `kitchener-sports-fields`, `trailheads-and-trail-parking`|Unlined lots and virtual stalls|
|`parking-payment-and-permits`|`quote`, credentials, `stayStarted`, `stayEnded`|
|`job-parking-enforcement`|`violationsAt`, `stallsOf`, `aislesOf` for a patrol route|
|`fire-routes-and-emergency-access`|Supplies fire route areas that `violationsAt` reads|
|`ev-charging`|EV stall ID, stall head and `charging` credential|
|`parking-lot-fixtures`|Stop bodies, `lightSockets`, `signSockets` and free ground outside aisles|
|`parking-lot-lights`, `commercial-night-lighting`|`lightSockets` with evidence|
|`institutional-shrub-beds`|Island outlines and soil areas|
|`parking-lot-snow-piles`|`snowSites`, `blockStalls`|
|`parking-structures`|Shared stall types and rule functions, with its own level|
|`private-roads-and-laneways`, `fairway-road-corridor`|Entrance stations and aisle links|
|`tow-and-impound-yards`|Lots of kind `compound` and `claimStall`|
|`crime-catalytic-converter-theft`|`stallsOf` with occupancy, sightline points|
|`event-car-cruise-nights`, `activity-car-wash-fundraiser`, `activity-tailgating`|`blockStalls` with an event lease and restore|
|`urban-birds`|Outlines, `lightSockets` and occupancy|

`parked-vehicles` later owns real occupancy through `claimStall`.

### Existing code to keep, replace and delete

Keep the 974 records, the measured lot in `src/tatham-lot.ts`, the construction fence and trailers in `src/city-lot-a.ts`, the shuttle bus and cones in `src/west-heights-lot.ts`, and the fixtures from `src/streets-lots.ts`.

**Cars and paint are baked.** The streamed game never runs `populate`. `legacy()` in `tools/things/world-streaming/queries.mjs` runs it when packs are built, `pack.mjs` writes `parked` and `marking` rows, and `src/things/world-streaming/local.ts` rebuilds cars and paint from them. A lot change must update all three and rebuild the packs, whose version is a content hash.

`populate` in `src/stalls.ts` mixes layout, paint and parked cars. Split it. The build tool converts its hard-coded plaza rows into records with the same dividers, accessible stalls and wall bend. Paint goes to marking edits. The car placement part stays in `src/stalls.ts` with the same order of random draws, including the draws for skipped stalls, until `parked-vehicles` replaces it. Draws also depend on cover, heights, entrances, paths and `phys.blocked`, so run it against the original ground and solids, and add islands, stops and new cover afterwards. New banks draw their cars after all old banks and from new streams. An island may not cover an existing car. New streams use the existing occupancy rule of 0.372 plus up to 0.356.

Delete the last part of `populate`, which guesses 2.86 m stalls beside aisles, once each lot has a record. It runs only when the map has no parking data.

These users read the new service or a same-shaped view:

- `src/site.ts` calls `populate` at line 297 only when the game is not streamed, and otherwise receives its cars from `local.ts`.
- `src/aerial.ts` draws banks from its own random stream with 0.56 occupancy, so its cars never match the ground today. Give it the baked car rows through the overview pages that `pack.mjs` writes.
- `src/connections.ts`, `src/driving.ts`, `src/cabins.ts`, `src/road-contact.ts`, `src/main.ts`, `src/motors.ts`, `src/encounters.ts`, `src/driver-contact.ts`, `src/grass.ts`, `src/sound.ts`, `src/traffic.ts`, `src/things/perception/actions.ts` and `cars.ts` and `car-lab.ts` in `physics-and-ragdoll` read cars or lots. `src/hud.ts` only colours parking areas. Car keys in the form `x/z/body` stay unchanged.
- `src/connections.ts` already offers the nearest parked car for "$12 access" or "Member". That is car sharing. Keep it separate from `quote`.
- `src/data.ts` keeps the `parking` field as a generated view until its last reader moves.
- `src/things/damage-model/world.ts` keeps its car keys and takes no stops.
- `tools/streets-parking.mjs`, `tools/streets-lots.mjs`, `tools/streets-lot-details.mjs` and `tools/streets.mjs` stay as inputs to the new build tool. `tools/streets-parking.json` stays as the pinned survey.
- The tests `tatham-lot`, `tatham-drive`, `tatham-fork`, `tatham-west-loop` and `city-wmrc` must pass unchanged. So must the other tests that use cars or parking data, including `city-life`, `city-retail`, `city-deck`, `eye-clinic`, `free-roam`, `streets`, `terrain`, `traffic`, `west-heights`, `world-streaming` and `physics-and-ragdoll/cars.test.mjs`.

Old saves start with no stays or broken stops.

## Coverage

### Counts

|Set|Lots|Area or stalls|
|---|---|---|
|Waterloo|1,503 surface|2,564,502 m² for all 1,575 parking features|
|Kitchener|2,942 surface|4,259,080 m² for all 3,026 parking features|
|Unique in both|4,436|About 179,500 stalls, inferred|
|In the current map|370 areas, 367 with a lot ID|671,062 m², or 667,136 m² without holes|
|In the current map with stall records|255 lots, 974 records|13,772 cells in the 969 surveyed records, of which 13,704 are stalls|
|In the current map without records|112 with an ID and 3 without|To be traced in milestone 2|

The stall estimate is 6,823,582 m² / 38.02 m², where 38.02 is the surveyed average of 523,634 m² / 13,772 cells.

Surveyed cells are 13,716 perpendicular, 18 parallel, 18 at 46°, 8 at 69°, 6 at 65° and 6 at 61°. Variants appear as the evidence shows them, with no random mix.

Access tags in Waterloo and Kitchener are private 835 and 1,302, customers 355 and 705, blank 262 and 919, permit 57 and 3, and public 63 and 97. The other three are in Waterloo. Loose surfaces are tagged on 9 lots in Waterloo and 18 in Kitchener.

### Inputs and order

The build tool is `tools/things/surface-parking-lots/build.mjs`. It writes `public/assets/things/surface-parking-lots/index.json` and one file for each 256 m tile.

1. Query Waterloo's city-operated lot layer and Kitchener's parking inventory. Save the raw response, the date and the feature count.
2. Query OpenStreetMap with the municipal boundaries. Compare the count with the 4,436 above and list every added and removed ID.
3. Match owner records to outlines. A match needs the same name or address, or an overlap of at least 50% of the smaller outline.
4. Apply the evidence list for each lot, then compile.

If an owner layer cannot be opened, continue with the other sources, grade the affected fields `inferred` and print the failure. The report compares its result with the wishlist's 31 city lots in Waterloo and 52 in Kitchener, 19 of them paid, and names each gap.

### Named places

Matched Kitchener lots in OpenStreetMap are lot 3 (way 137437888, 3,446 m²), lot 9 (190310429, 1,139 m²), lot 14 (226805650, 767 m²), lot 15 (137437885, 5,243 m²), lot 21 (1182372393, 226 m²), lot 23 (183032248, 993 m², with 220419922, 51 m²) and lot 24 (216825563, 18,400 m²). The others have no confirmed match, so the builder resolves them from the address and the owner layer. An unresolved lot gets a record with its address and rules, no outline and a line in the report.

|Field|Lots found|Largest lots|
|---|---|---|
|Fairview Park|24 within 380 m, 109,167 m²|446928361 with 16,639 m², 446930028 with 13,366 m²|
|Sunrise Centre|16 within 350 m, 70,309 m²|289941575 with 12,500 m², 289798424 with 11,643 m²|
|Sportsworld Crossing|29 within 350 m, 84,458 m²|42279987 with 12,155 m², and 429475099 nearby with 22,743 m²|
|Conestoga Mall|Largest single lot in Waterloo|421546390 with 27,334 m²|

OpenStreetMap has 24 community centre objects in Kitchener and 23 have a surface lot within 120 m. Bridgeport has none in that distance. Some are clubs. Examples are Breithaupt (489488432, 5,268 m²), Country Hills (166070498, 4,720 m²) and Stanley Park (165615204, 4,707 m²). The builder checks the city's own list and searches the parcel for Bridgeport's lot.

### What can be seen today

The playable area is `insideWorld` in `src/geo.ts`, a circle of 1,300 m around (−21.24, 30.51) with one lobe that reaches 1,548 m. Of the 370 current parking areas, 302 have their centre inside and 311 have a corner inside. The rest are checked as data. No place in Kitchener is inside it, so its lots are checked as data and detached copies until their tiles are installed. In the current map the busiest tile is (−3, −4) with 861 stalls. The full city set covers 1,210 tiles. Its busiest is tile (17, 19) with 41,865 m² of parking, about 1,101 stalls.

## Art direction

**Silhouette.** A nearly flat field broken by low curbs, planted islands and small blocks at stall heads.

**Materials.** Use the `concrete` finish from `material-library` for concrete stops, its `plastics` finish for rubber ones and its `metals` finish for pins. The library has no rubber, precast or gravel finish and throws on an unknown name. Asphalt and gravel come from the ground covers. This item adds no texture, so its texture memory is 0 MB. Shared arrays stay in KTX2.

**Wear.** Stall centres are darker with oil, tire paths are paler, and lines fade most where tires turn into the stall. Wheel stops have chipped top edges, tire scuffs on the face that meets the wheels and rust around the two pin holes. A hash of the stop ID picks one of three wear variants in equal shares (chosen, so a row does not repeat one chip).

**Text and markings.** Words on the ground are marking shapes.

**Budgets.** All limits here are chosen. No stop-body cost or lookup time has been measured, so the builder records the current values first. Today the Lot N west view takes 24.8 and 28.0 ms on another Mac. The worst planned tile has 1,101 stalls in about 1,101 / 14.2 = 78 banks.

- Paint has 1,101 + 2 × 78 = 1,257 dividers if every bank is paired, plus 78 back lines. At 6 triangles for each stroke, 1,335 strokes use 8,010 triangles. The audit gives 23 accessible symbols, and 23 × 120 = 2,760. The sum is 10,770, which leaves 5,614 of the shared 16,384 for arrows and road paint. Paint adds no submission.
- Ground and curbs stay inside the shared tile limits of 65,536 and 32,768 triangles.
- A wheel stop has 60 triangles within 60 m of the camera and 12 beyond. A circle of 60 m holds 11,310 / 38.02 = 297 stalls. If every stall in 9 visible tiles of the worst size had a stop, the scene would have 297 × 60 + (9 × 1,101 − 297) × 12 = 17,820 + 115,344 = 133,164 triangles. The limit is 135,000 triangles and 9 instanced submissions for stops, plus 1 submission for shadows of stops within 60 m.
- Lot data uses at most 128 KiB for each loaded tile, or 25 × 128 KiB = 3.2 MB for 25 tiles.
- `rulesAt` and `quote` take at most 0.05 ms median each. `legalStalls` over 1,101 stalls takes at most 2 ms. Then 20 drivers asking in one second use 40 ms, or 4% of one core.

**Distance.** Lines and islands stay visible wherever the ground is drawn, including the fast-travel flight, which uses the same records and cars. A change of detail must not be visible.

**Reference assets.** Render the wheel stop and a stall beside the approved compact sedan and street light from `art-reference-set`. That item and its `referenceFor` call are not built, so until then use the current body 0 sedan and a street lamp, labelled provisional.

## Milestones

```json
[
  {
    "title": "Record, paint and price the first real lots",
    "goal": "Deliver the lot record, stall and rule services, tariff table, test lot and test controls. Lot N and the angled Central Street lot run from records through the ground, curb, terrain and marking owners, or their wrappers, and the rebuilt packs, with every existing car in place."
  },
  {
    "title": "Convert every lot in the current map",
    "goal": "Move all 370 parking areas to records, including the plaza rows and gravel lots. Trace the 115 areas without stalls, add islands, wheel stops and low points, and show claims, saving, failure recovery and matching flight views."
  },
  {
    "title": "Finish both cities",
    "goal": "Compile all surface lots in Waterloo and Kitchener with evidence grades, including the 15 downtown Kitchener lots, the community centres and the big retail fields, and pass the full data audit and detached lot views."
  }
]
```

## Acceptance checks

### Shared setup

The controls do not exist today, so no check was run. The views were seen in the game at revision d59661e5. Trees cover part of the second Central row from above.

Milestone 1 delivers `node tools/things/surface-parking-lots/check.mjs --through N --out DIR` for Ralph, a `registerCapture` adapter named `surface-parking-lots` with its five fixed methods (`prepare`, `ready`, `target`, `observe`, `dispose`), and a localhost-only object `walk.lotQA` built like `walk.groundQA`. Its controls are `reset`, `pose`, `pin`, `inspect`, `fixture`, `forceDraw`, `mode`, `sample`, `clock`, `vehicle`, `stats` and `settled`. Milestone 2 adds `stage`, `fault`, `saveReload`, `flight` and `drain`. Milestone 3 adds `detached` and `scan`. They are off in ordinary play.

Use a fresh Chrome Metal page, 1,440 by 900 pixels, device scale 1, vertical field 56 degrees, which the harness forces, and `seed` 713. Unless a check says otherwise, set the case field `when` to `2026-10-06T13:00:00-04:00`, a Tuesday at minute 780, with `sky` Clear and a null conditions report. Do not replace `Date.now`. Other times go through the game-clock adapter's `instant`. Freeze the clock, traffic, residents and weather. Hold the player still with no input. Use `prime` and `settle` from `src/things/capture-harness/browser.mjs`, except in timing checks, because `prime` makes `performance.now()` return harness time and every duration would read 0. Wait for the named events `terrainReady`, `groundReady`, `curbReady`, `markingReady` and `lotReady` for the same revision, sent by this item's wrapper where the owner is not built, and for loaded fonts and materials.

The recording camera is separate from the player's aim. The normal player camera is 4.85 m behind a point 1.38 m above the feet. At its downward pitch of 0.30 radians the eye is 4.633 m back and 2.813 m above the feet. Heights are from the support under the feet, which `supportsAt` returns. Positions are metres east and south, and angles are radians.

|View|Feet|Yaw|Eye, east and south|Looks at|
|---|---|---|---|---|
|Lot N west|−283.732, −490.486|3.597978|−285.774, −494.645|Stalls 0 to 2 of record 118|
|Lot N accessible|−232.714, −515.470|3.597978|−234.756, −519.629|Cells 3 to 5 of record 119|
|Central|1036.048, 46.659|3.596128|1034.013, 42.496|First angled row|
|Gravel|−500.072, −679.795|3.584376|−502.057, −683.981|Record 408|
|Erb|1248.913, 641.763|3.683753|1246.523, 637.794|Record 249|

Record numbers are zero-based positions in `tools/streets-parking.json`. A wide view looks at a named point from 48 m above it and 24 m south of it, with yaw 0 and downward pitch atan(2) = 1.107149.

`fixture('test-lot')` builds a test lot of 64 × 48 m with its origin at the west end of row A. The game has no empty test scene, so the fixture hides the map and supplies its own floor as static bodies 5 m above the ground at (588.2, 172.3), the physics lab's start F (chosen, so no map surface touches it). It is rebuilt after each reload before saved state is applied. Row A has these cells from west to east: accessible A 3.4 m, hatched aisle 1.5 m, accessible B 2.4 m, two EV stalls of 2.6 m and six standard stalls of 2.6 m. Row B has eight stalls at 60°. Four standard stalls in row A have concrete stops. An island of 2.6 × 5.5 m closes the east end. One low point lies 20 m from the north edge. The ruleset can be set to any row in this spec.

Each run also requires no console error, failed asset or missing assertion, except injected faults.

1. Milestone 1, normal view. Use the Lot N west view, then the Lot N accessible view. See straight white dividers, blue lines beside the accessible stalls, two accessible symbols in each view and hatching in cell 1 of record 118 and cell 4 of record 119. Read stall centres (−283.122, −483.544), (−280.867, −484.651) and (−278.612, −485.758) for cells 0, 1 and 2 of record 118. Read (−232.183, −508.490), (−229.850, −509.635) and (−227.516, −510.781) for cells 3, 4 and 5 of record 119. Each centre is within 0.01 m. `lotAt` at each accessible centre returns type `accessible-a` or `accessible-b` with the grade of that choice, and at both hatched centres returns no stall. No line is drawn twice.

2. Milestone 1, wide view and angled rows. Use the wide view centred at (1041.495, 56.502). See two rows of nine stalls slanting opposite ways. Row centres are (1038.682, 52.050) and (1044.307, 60.953). The skew of 0.77 radians is 44.1°, so the angle to the row is 45.9°. The first row measures 3.83667 × cos(0.77) = 2.754 m between lines and 4.31 / cos(0.77) = 6.004 m along them. The second measures 3.74889 × 0.717911 = 2.691 m and 4.23 / 0.717911 = 5.892 m. Allow 0.01 m. Repeat from the Central view and see the same slant.

3. Milestone 1, test lot geometry. Load the test lot. Row A is 3.4 + 1.5 + 2.4 + 2 × 2.6 + 6 × 2.6 = 28.1 m long and has 10 stalls in 11 cells. Row B has a pitch of 2.6 / sin 60° = 3.002 m, a depth of 5.5 × sin 60° = 4.763 m and a stored skew of 30°. The surface 0, 5 and 20 m from the low point is 0, 50 and 200 mm above it, within 1 mm. The island top is 120 mm above the asphalt beside it. No paint covers the island. Request an accessible audit at 12, 13, 26, 100, 101, 200, 201, 272, 1,000 and 1,001 stalls and get 1, 1, 2, 4, 5, 7, 7, 8, 22 and 22. The lot's stall count does not change.

4. Milestone 1, prices. On the test lot, set each ruleset in turn and arrive at 8:00 on Tuesday. Request 0, 1, 60, 61, 120, 298, 299, 300 and 540 minutes. Match every cell in the price table. For K2 at 120 minutes get 560 cents. At 121 minutes get `too-long` and 10:00 as the latest departure. For K1 from 16:30 to 17:30 on Tuesday get 30 paid minutes and 140 cents. For K1 from Friday 9 October at 16:00 to Monday 12 October at 9:00 get 280 + 280 = 560 cents. Monday is Thanksgiving, which follows the weekday rule. For K4 on Sunday 11 October from 8:00 to 9:00 get 320 cents, and for K1 in the same hour get 0. For W1 from 13:00 to 17:00 on Tuesday get 240 − 120 = 120 paid minutes and 700 cents.

5. Milestone 1, edge cases of time and rules. Use K5 and Saturday 10 October. At 0:29 the lot is open, at 0:30 it returns `closed`, at 16:59 it returns `closed` and at 17:00 it is open. Use K3 on Friday 18 December 2026, when `events-calendar` holds a Centre in the Square show at 20:00. It holds none in October. Entry at 17:59 gets the hourly price for 1 minute, 5 cents. Entry at 18:00 and at 20:30 gets 1,500 cents. Entry at 20:31 gets 0. Use W1 with a car parked through the night. At 2:59 there is no code, at 3:00 there is `no-overnight-registration`, and at 6:00 there is none. Remove the tariff file and get `price-unavailable` and no `unpaid` code. Restore it and get the first results again.

6. Milestone 1, broken rules. Use a fixture footprint 1.90 m wide, because the four car bodies are 1.76 to 1.93 m wide and none is 1.90 m. Put it empty in the middle of a 2.60 m standard stall in a K2 lot at 10:00. Its side is 0.35 m from each divider. Move it sideways by 0.44 m, so it crosses the divider centre by 0.09 m, and get no `outside-stall`. Move it by 0.46 m, so it crosses by 0.11 m, and get the code. Return it to the middle with no payment. At 10:09 there is no `unpaid` code and at 10:10 there is. Pay for 120 minutes. At 12:00 there is no code and at 12:01 there is `overstay`. Put it in the accessible stall without a permit on Sunday at 13:00 and get only `accessible-no-permit`. Seat a driver and still get that code. Set the access to `unknown` with a standard stall and get no code.

7. Milestone 1, existing cars. Before any change, save the `cars` that `legacy()` returns in Node at the starting commit with the full map: every key, position, yaw, body, coat and matrix, in order. The matrix includes any jitter. Run the new version with the same input, then read the `parked` rows of the rebuilt packs. Every value matches exactly and the order is the same. Run the tests named in Interfaces and pass them unchanged. No car stands on an accessible stall or a hatched cell of a surveyed record.

8. Milestone 1, performance. At the Lot N west view, use the starting commit and the new version, each with its own packs, in separate fresh pages without `prime`. Draw 5 warm frames, then time 20 calls of `walk.render()` with `performance.now()`, each finished by reading back one pixel. Take the 10th and 19th sorted values. The new version is at most 1.0 ms slower on the 10th and 2.0 ms slower on the 19th (chosen, to leave most of the frame free). Then run 1,000 calls each of `rulesAt` and `quote` and get a median of at most 0.05 ms. Run 100 calls of `legalStalls` on 1,101 copied stalls and get a median of at most 2 ms.

9. Milestone 2, normal views of other lots. Use the Gravel view. See gravel under record 408 with no painted line and its cars in an uneven row. Records 406, 407 and 408 give 31 + 30 + 11 = 72 virtual stalls, all with colour `none`. Use the Erb view. See the lined stalls of record 249, whose pitch is 2.663 m. The lot holds 20 + 9 + 6 + 16 + 12 + 10 = 73 stalls and `rulesAt` returns W1. A stay from 13:00 to 14:30 costs 0. Then place the feet at (260, −238) with yaw −2.64 and pitch 0.43, whose eye is (257.880, −241.865) and 3.402 m above the feet. See the plaza's yellow rows. Every plaza divider end is within 0.01 m of its old position.

10. Milestone 2, wide view and coverage. Use the wide view centred at (−180.85, −533.69) on Lot N, then the one centred at (250, 294) on Lot C. In each, row count, row ends and islands agree with the 2026 image, and each traced line lies within 0.15 m of the image line. The report shows 272 cells and 270 stalls in Lot N, and 821 cells and 817 stalls in Lot C, from the pinned survey. It accounts for all 370 areas: 255 with records and 112 + 3 = 115 newly resolved, each graded. The 969 surveyed records still give 13,772 cells and 13,704 stalls. The tracing tool, run blind on the 253 surveyed lots, gives 13,084 to 14,460 cells and a median pitch error of at most 0.08 m. Repeat check 7, and find every new car listed after the old ones.

11. Milestone 2, wheel stops. Use the existing physics lab, `walk.bodyLab`, on a page with `__take`. Call `reset('F')`, register the fixture floor and stop in its service, and place the body 0 sedan with `cars.place({car: 'player', family: 0, ...})`, whose lab mass is 1,480 kg. The kind `free` has no gravity. Start with the front wheel centres 0.30 m before the stop's near edge, square to it, at 3 km/h with no input, and run 5 seconds. A front wheel reports the stop as its support, no wheel centre passes the stop's far edge, the car comes to rest and the stop does not move. Repeat without the stop, where coasting drag of at least 1.23 m/s² stops the car within about 0.28 m, and the car rests farther forward. Approach at 10 km/h. The rule reads 4,111 N·s within 2% and the stop stays fixed. Approach at 15 km/h. It reads 6,167 N·s within 2%, and the stop becomes one loose 96 kg body and leaves two pin holes. Pass 4,999 N·s directly to the break rule and the stop holds. Pass 5,000 N·s and it breaks. In the test lot, break a stop, let it sleep, then save and reload. It is still loose in the same place within 0.01 m. Walk the player over a fixed stop and see no fall. Render the stop beside the reference sedan and street light named in Art direction from 2 m and 10 m in the same light, and compare edges, dirt and texture density.

12. Milestone 2, claims. The drivers are fixture IDs with fixed credentials, because no resident parks today. In the test lot at 0 seconds, driver A claims standard stall 5. At the same tick driver B asks and is not offered stall 5. At 179.9 active seconds the stall is `held`. At 180 it is `free` and A receives one `stallReleased`. Repeat, and at 10 seconds park the player's car in stall 5. A receives one `stallLost`, the stall is `occupied` and A is offered another stall. Move the car out and get one `stayEnded`. Offer two free stalls at equal driving distance, with walks of 13.5 m and 27 m. Costs differ by 13.5 / 1.35 = 10 seconds and the nearer comes first. Price the nearer at 6 cents. Its cost rises by 12 seconds and the farther comes first.

13. Milestone 2, failure and recovery. At the Lot N west view, stage a revision that moves one test line by 0.50 m. Use `fault` to make the curb part fail, then the paint part, then the terrain part, in the owner or in this item's wrapper. Each time the old lot stays complete, all parts are cancelled and one `lotFailed` is sent. Hold one part back on this item's own deadline clock for 44.999 active seconds and see it pending, then reach 45 and get one failure. Retry and get one swap in one frame. Release the tile during a load and deliver the late result. Nothing appears and no lease remains. Save with an open stay, a broken stop and a hold. Reload and find the stay and the stop but not the hold. Corrupt only this feature's record and reload. Other features load, this one starts with no stays or broken stops, the corrupt record is unchanged and one report is logged. Give setup an invalid lot file and see the game start with those lots unavailable.

14. Milestone 2, detail and flight. At the wide view on Lot N, capture with full detail forced, then with the normal reduced detail, from the same pose. No channel of any pixel differs by more than 2 of 255. Repeat for the test lot with stops at 59.9 m and 60.1 m from the camera. Repeat along the fast-travel flight at 48, 150 and 300 m above Lot N. The same cars and rows are present in both, with the same pixel limit.

15. Milestone 2, performance. Repeat the timing method of check 8 at the wide view on tile (−3, −4), looking at its centre (−640, −896), which is inside lot 302977200. It has the most surveyed stalls, 861. The limits are again 1.0 ms and 2.0 ms. In the test lot, fill nine tiles with 1,101 stops each. Report at most 135,000 stop triangles, no stop body more than 45 m from the player, 9 colour submissions and 1 shadow submission. This item uses 0 MB of its own texture memory and at most 128 KiB of lot data per tile.

16. Milestone 3, coverage of both cities. Run the build from the saved inputs. With the data of 24 December 2026 it accounts for 1,503 + 2,942 − 9 = 4,436 unique records in 1,210 tiles. With newer data it lists every added and removed ID. Each record has eight evidence entries. Report the lots at each grade in each city. There is no EV bay, accessible stall, stop, low point or price without a named source. Loading the tiles in reverse order gives the same bytes.

17. Milestone 3, Kitchener rules and named places. Read all 15 lots by alias from `kitchener:3` to `kitchener:25`. Four have K1, five K2, three K3, two K4 and one K5. Addresses and zones match the table. On Tuesday from 8:00, 300 minutes cost $13.95 at lots 3, 15, 22 and 24, $16.00 at 12 and 13, and $11.20 at 25. On Saturday at 18:00 one hour costs 0 at lot 3 and $3.20 at lot 12. Every unmatched lot is listed by name. Confirm records for the 24 Fairview Park, 16 Sunrise and 29 Sportsworld lots, and for every city community centre with its own lot. Bridgeport has a record or a stated reason.

18. Milestone 3, normal and wide views of Kitchener. `detached(id)` compiles a real lot with its own ground on the test fixture's raised floor with the map hidden, shifted only by whole metres. Load `osm:w137437888`, which is lot 3. Place the feet mid-aisle nearest the outline's centre, facing the nearest stall row, with pitch 0.30, and record the solved pose. See long yellow rows, white one-way arrows and hatched row ends. Compare the wide view centred on the outline with the 2026 image. Load `osm:w446928361` at Fairview Park, `osm:w289941575` at Sunrise and `osm:w42279987` at Sportsworld and compare row bearings, within 2°, and island positions, within 1.0 m, with the 0.5 m image. Every inferred pitch is labelled in the output.

19. Milestone 3, edge cases and size. Compile a lot that crosses four tiles, a lot with a hole, a lot with no stall evidence, a lot that touches the city boundary and a lot beside a parking deck. Each stall belongs to one tile, none lies in a hole or on the deck, the lot without evidence has an outline and no lines, and the border lot appears once. For tile (17, 19) paint uses at most 16,384 triangles together with the road paint of that tile. Load it with `detached` and repeat check 8's timing with the lot shown and hidden. The difference is at most 1.0 ms on the 10th value and 2.0 ms on the 19th. Compare full and reduced detail with the limit in check 14.

## Out of scope

- Parked cars that change with the hour belong to `parked-vehicles`, and steering into a stall belongs to `parking-manoeuvres`.
- Pay machines belong to `parking-pay-stations`, phone payment to `phone-parking-app`, permits and plates to `parking-payment-and-permits` and gates to `parking-gates-and-barrier-arms`.
- Signs belong to `parking-signs`. Carts, corrals, loose stops after they break and other lot furniture belong to `parking-lot-fixtures`.
- Tickets belong to `bylaw-enforcement`, fine amounts to `municipal-bylaw-rulebooks` and towing to `towing-and-impound`.
- Street stalls belong to `on-street-parking`, and garages, decks and underground levels to `parking-structures`.
- Grates belong to `catch-basins-and-grates`, chargers to `ev-charging`, poles and light to `parking-lot-lights`, and trees and shrubs to the planting items.
- Snow belongs to `snow-clearing` and `parking-lot-snow-piles`.
- The full university lot table, lot identity and gates belong to `uw-parking-lots`.
