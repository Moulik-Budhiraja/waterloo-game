# Road wear, potholes and repairs

## Summary

Every road segment in Waterloo and Kitchener has a pavement condition from 0 to 100, set so that each city's average matches its published figure. The number decides what the asphalt shows: thin cracks, black sealed cracks, utility patches, shallow ruts or crumbled wheel paths. Potholes open when the temperature crosses freezing, most of them in March and April, and stay until a crew fills them inside the provincial time limit. A small hole is a tick through the wheel, a long deep one drops the corner of the car, and at low speed it can bend the rim. A resurfaced street is black, then greys over about a year. The state of any street on any date follows from the date and the road data, so a time skip, a reload and a second visit all agree.

## References

I read these on 24 December 2026. "Prototype" means I ran the formulas in this spec in Node against the two cities' road tables and the game's own temperature and spring code. A second pass traced every claim about the game through its code and ran the numbers again. No game, browser or video was run for either pass, so no acceptance check below has been run. None of this item exists yet: `src/things/road-wear-and-repair/`, its tools and its `?qa` controls are all to be made.

Condition of the real roads:

* City of Waterloo [2025 transportation report card](https://www.waterloo.ca/media/jrwkigv4/transportation_2025assetmgmt_reportcard_85x11_aoda-compliant.pdf), data as of March 2025: 850 lane km, average pavement quality index (PQI) 57 against a target of 60, 59 the year before, 67% of transportation assets fair or better, and a forecast of 20% by 2049. Take the average, the share and the slow decline.
* City of Waterloo [2024 Asset Management Plan](https://www.waterloo.ca/media/3milozzr/asset-management-plan.pdf), tables 17, 18, 21 and 22, with photographs. Excellent (81 to 100) has no or minor cracks and no patches. Good (61 to 80) has minor cracks. Fair (41 to 60) has some cracks and smooth patches. Poor (21 to 40) has many cracks, several patches and sunken covers. Very poor (0 to 20) has crumbling asphalt. Arterials and collectors are treated below 55, local streets below 50 and lanes below 40. Take the bands as the look.
* City of Kitchener [2026 state of local infrastructure](https://kitchener-ca.govstack.com/media/ktpb5rgv/fin_fpam_final-2026-state-of-local-infrastructure-report.pdf), table 13-2: road index 75.4 in 2024 and 2025 with a target of 70, and 91.9% of road and sidewalk assets fair or better.
* Region of Waterloo [2025 plan appendices](https://www.regionofwaterloo.ca/media/ipicu25g/asset-management-plan_2025_appendices_access.pdf), transportation pages: index 67.7, 63.8% of pavement rated fair or better (65 and up on its scale), urban roads rehabilitated every 16 years and crack sealed in years 7, 23 and 39.
* Kitchener [Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), data edited 14 December 2026: 6,151 rows, traffic counts on 6,110 of them, and an operating maintenance class on 6,141. `SERVICE_YEAR` goes back to 1830 and is 0 on 573 rows, so it dates the street and not the asphalt. Waterloo [Roads](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), edited 6 May 2022: 3,475 rows, no traffic counts, no class.
* Kitchener [Sidewalks](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Sidewalks/FeatureServer/0) (21 November 2024) and [Trails](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Trails/FeatureServer/0) (12 December 2024) have a rating field per segment. Trails are mostly rated. Sidewalks are not: 15,028 of 17,111 rows say UNKNOWN.
* Spring 2026 [aerial of University and Phillip](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537478.6,4813317,537538.6,4813377&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&layers=show:44&f=image), 0.05 m per pixel: dark cracks run from cover to cover in branching lines, and there are three rectangular patches. Kitchener's [2026 aerial of Belmont Avenue West at Talbot](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer/export?bbox=539410,4810240,539470,4810300&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&f=image): two long cracks along the lane joints, frayed to about half a metre wide, and cracks across the road every 5 to 10 m. Use both by eye only and ship neither image.

How holes open and close:

* [O. Reg. 239/02](https://www.ontario.ca/laws/regulation/020239), read through a [reprint of the December 2024 consolidation](https://baseline.io/hubfs/Ontario%20MMS%20-%20Operational%20Requirements.pdf) because the provincial site refused my request. It gives the class table, patrol intervals, pothole limits, crack limits and step limits quoted below. The clock starts when the municipality becomes aware of the hole.
* Kitchener [pothole page](https://www.kitchener.ca/roads-and-cycling/roads/potholes/), undated: 4 days on busy roads to 30 on quiet ones. Kitchener [news, 11 March 2026](https://www.kitchener.ca/news/posts/the-city-of-kitchener-is-working-around-the-clock-on-pothole-repairs-here-s-how-you-can-help/): up to 400 holes fixed a day, cold mix in wet cold weather, the same hole returning, and a permanent repair later. Waterloo's [reporting page](https://www.waterloo.ca/roads-and-cycling/report-a-pothole-or-other-road-issues/) says crews repair all year.
* [Waterloo Region Record, 21 March 2014](https://uwaterloo.ca/centre-pavement-transportation-technology/sites/default/files/uploads/files/the_record_article_potholes_mar2014.pdf): cold mix can come out "after a couple of hours, but it could last weeks", and in spring crews mill the broken surface and place hot mix.
* Kitchener [standard specifications, January 2026](https://www.kitchener.ca/media/d4dhlt5d/dsd_eng_general_conditions-and-standard-specifications_january-2026.pdf), section 310.03.01: surface asphalt goes down from 1 May to 30 October. Region [standard specifications 2026](https://www.regionofwaterloo.ca/media/iuvpxzq2/contract_supplemental_general_conditions_and_standard_specifications_2026.pdf), RWSS 10, RWSSP 492 and drawing 216: trench repairs are at least 5 m long, have 0.3 m lap joints and 50 mm of surface asphalt, and any step above 10 mm is corrected.
* Region [2026 paving list](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-construction/construction-projects/roads-infrastructure-maintenance/), undated: late July to late September 2026, including University Avenue West from Lester to Albert, and about 40 places in Kitchener.
* [Distress identification guide, FHWA-RC-05-001](https://infopave.fhwa.dot.gov/InfoPave_Repository/Reports/C20/C20_30/05001.pdf): a pothole is at least 150 mm across, low under 25 mm deep, moderate to 50 mm, high above. Cracks are low to 6 mm, moderate to 19 mm, high above. Crumbled pieces in wheel paths are under 0.3 m. New York's [crack sealing instruction](https://dot.ny.gov/document/joint-and-crack-sealing), April 2020, caps the sealed band at 50 mm.
* Berkeley Lab [cool pavements](https://heatisland.lbl.gov/node/21), © 2026: new asphalt reflects 5% of sunlight and aged asphalt 10 to 20%.

What a hole does to a car:

* Zimmer and Ivey, [Texas Transportation Institute report 328-2F](https://library.ctr.utexas.edu/hostedPDFs/tti/328-2F.pdf), August 1983. They filmed four vehicles dropping wheels into real holes. Front wheels took 0.092 s to fall 3.25 in (Honda Civic) and 0.051 s to fall 3.75 in (Plymouth Fury). One run at 20 mph bent the Fury's rear rim without deflating the tyre, and single holes up to 3 ft across and 6 in deep did not turn a car. In town a hole must be over 30 in long and over 3 in deep to threaten a rim, and at 40 mph over 60 in. A given hole does more harm at a lower speed. This is the source of the whole wheel model.
* For GTA V, the clip counts in [vehicle handling](vehicle-handling-physics.md) show a car settling after a jump in 0.20 to 0.25 s with no second bounce. A [texture mod, 8 February 2016](https://www.gta5-mods.com/uk/misc/new-road-texture-mostly-highway-and-other-areas-hq), whose author removed "about 100 cracks textures", is indirect evidence that its cracks are fixed in the texture. I found no footage of a hole that opens or gets repaired there. Take the quick settle and the amount of street detail. Go past it on change over time.

## Player experience

I walk out to University at Phillip in October. Dark cracks branch from one maintenance cover to the next. Two rectangular patches sit slightly darker than the lane, with a thin sealed line around each. Two blocks east the curb lane is new and black, and the old lane beside it looks pale by comparison. Nothing is broken.

In late March I drive the same block after a frosty night. There is a hole in the right wheel path, water in it, crumbs of asphalt around it. If I steer half a lane over, nothing happens. If I hit it at 50 km/h I hear two thuds, front then rear, and the bonnet dips on that side and comes back once. If I creep over it I feel the wheel fall in and climb out, and a wheel can come out bent. The wheel visibly drops into the hole. The car never swerves by itself, never stops dead and never loses control.

Two days later there is a black lump of cold patch where the hole was. After the next freeze the lump may be gone and the hole back. In June it is a clean rectangle.

**A good version** lets me see the hole in time at 50 km/h, tells me by feel how big it was, and gives each street its own history. **A bad version** shows any of these: the same crack picture on every street; a hole that is only paint; a car that bumps where nothing is visible; a hole or patch that appears while I look at it; cracks that shimmer or vanish as I walk; a hole on fresh asphalt; feet floating over the hole; a repair that arrives with the passing of a season and no crew or date behind it.

There is no meter, prompt, warning or map marker. A pothole never slows a person on foot for longer than they are in it.

## Behaviour and numbers

Values without a source above are chosen, and the sentence beside them gives the reason. Distances are metres, x is east, z is south.

### Segments, draws and classes

A segment is one row of a city's road table, keyed `w:<SEGMENT_ID>` or `k:<ROADSEGMENTID>`. Leave out the 3 Waterloo rows owned by Kitchener, the 13 Kitchener rows owned by Waterloo and the 35 Kitchener rows that are not ACTIVE. That gives 3,472 + 6,103 = 9,575 rows. Waterloo's 80996 (Platinum Drive, 271.08 m) is in the table twice with the same line, so keep one: 3,471 + 6,103 = 9,574 segments. The pack step must stop on a repeated key whose lines differ. Use 2 lanes when the table has none or 0. The five ACTIVE Kitchener segments with a GRAVEL surface (Zeller and Old Zeller Drive) keep their record and count, but draw no cracks, patches or holes.

`draw(key, stream)` is the first value of `random(h)` in `src/geo.ts`, where h is the unsigned 32-bit FNV-1a hash of the characters of `key/stream`. It lies in [0, 1). Nothing here uses `Math.random` or the world seed, so every world has the same streets. That is chosen because the roads are real data and it makes a wrong street easy to spot.

The maintenance class sets the time limits and the traffic factor k. Kitchener uses `OPERATIONS_MMS_CLASS`, with 5 for an empty value. Waterloo has no counts, so take the class from `CARTO_CLASS`: Expressway 1, Regional Arterial 2, City Arterial, Major Collector and Roundabout 3, Minor Collector 4, all others 5. This follows Kitchener's own table, where 427 of 700 arterials are class 3 and 3,198 of 3,303 local streets are class 5.

|Class|Patrol every|Limit area and depth|Repair within|k|
|---|---|---|---|---|
|1|7/3 days|600 cm², 8 cm|4 days|1.6|
|2|3.5 days|800 cm², 8 cm|4 days|1.4|
|3|7 days|1,000 cm², 8 cm|7 days|1.2|
|4|14 days|1,000 cm², 8 cm|14 days|1.0|
|5|30 days|1,000 cm², 8 cm|30 days|0.7|

k is chosen so that the busiest road opens a little over twice as many holes per lane as a quiet one. The regulation exempts class 6, private and provincial roads. Treat them by the same table, class 6 as 5, because someone still repairs them.

### Starting condition

The condition index q uses Waterloo's PQI scale. Each maintainer has a curve of q against share of lane length, straight between these points:

|Maintainer|q at share|
|---|---|
|Waterloo city, private, university|20 at 0, 41 at 0.33, 60 at 0.5, 80 at 0.8, 93.5 at 1|
|Kitchener city|20 at 0, 41 at 0.08, 65 at 0.2, 80 at 0.45, 96.3 at 1|
|Region, province|30 at 0, 65 at 0.362, 80 at 0.7, 93.3 at 1|

The shares below fair come from the reports, and the end points are set so the averages land. For Waterloo: 0.33 × 30.5 + 0.17 × 50.5 + 0.3 × 70 + 0.2 × 86.75 = 57.0. For Kitchener: 0.08 × 30.5 + 0.12 × 53 + 0.25 × 72.5 + 0.55 × 88.15 = 75.4. For the Region: 0.362 × 47.5 + 0.338 × 72.5 + 0.3 × 86.65 = 67.7.

Sort five groups apart, Waterloo, Kitchener, Region, province and private, even where two share a curve. University counts as private, and so do the 6 Waterloo rows owned by Wilmot. Within a group sort by `draw(id, 'quality')`, ties by id. Walk the sorted list adding up lane metres (length × lanes) and read the curve at the middle of each segment. Real evidence wins over the draw: a surveyed segment keeps its value and is left out of the sort. Start with `w:7181` and `w:7291`, University on both sides of Phillip, at 58 (cracks and patches but smooth, the top of fair), and `k:1716`, Belmont at Talbot, at 45. The prototype gives lane-weighted means of 57.00 for Waterloo and for private, 75.40 for Kitchener, 67.66 for the Region and 67.70 for the province, and 865.4 lane km in Waterloo against the 850 in the report card.

These are game estimates for each street. Label them as such in the record, and never present a segment's number as a city rating.

A mapped road, aisle or driveway in the installed map with no municipal row uses key `l:<row>`, class 5 and the private curve. Count it apart from the municipal totals.

### What the condition shows

Per 100 m of lane, with `clamp` to the limits given. The slopes are chosen so that each band looks like its description in Waterloo's plan and Belmont's crack spacing matches its aerial:

* Cracks across the lane: `20·clamp((90 − q)/70, 0, 1)`. At q 20, 45, 58, 75.4 and 90 that is 20, 12.9, 9.1, 4.2 and 0, so Belmont's come every 7.8 m, inside the 5 to 10 m in the aerial.
* Share of the lane length with a crack along the lane joint or wheel path: `clamp((85 − q)/55, 0, 1)`, which is 1, 0.73, 0.49, 0.17 and 0 at the same points.
* Mean crack width: `clamp(3 + 0.25·(80 − q), 3, 20)` mm: 18, 11.8, 8.5, 4.1 and 3. That crosses the guide's 6 mm line at q 68 and its 19 mm line at 16.
* Crumbled (alligator) area as a share of the wheel paths: `0.35·clamp((50 − q)/50, 0, 1)`: 0.21 at 20, 0.035 at 45, 0 from 50 up. Pieces are 0.05 to 0.3 m.
* Rut depth: `clamp(0.25·(80 − q), 0, 15)` mm over a 0.6 m wide wheel path, centred 0.8 m either side of the lane centre, the wheel tracks that [lane markings](lane-and-road-markings.md) uses. Ruts change the shading normal and where water shines. They do not move a car, since 15 mm across 0.6 m cannot be felt.
* Utility patches: none at q 61 and up, 0.6 at 41 to 60, 1.5 at 40 and below, following the plan's wording. A cut is 1.2 m wide and runs from the curb to the lane line nearest the main, plus the 0.3 m lap on each side, or 5 m long on Regional roads. Edges are straight. It sits 0 to 10 mm low, or up to 25 mm where q is 40 or less.
* Sealed cracks: the pavement age is `(95 − q)/r` years, with r from the yearly table below. Sealing is due from year 7. Of the segments past that age, 65% by `draw(id, 'seal')` have been sealed (chosen, because both sealed and open streets are common in the aerials). On those, 80% of crack length is sealed when q is 45 or more and 30% below that. The band is 50 mm wide, 2 mm proud, black and smoother than the road.

Cracks bend, branch and end. They start from covers and patch corners when one is within 3 m. A crack keeps its place through page borders, reloads and later wear. It only grows. Renewal removes it.

### Colour of new asphalt

Reflectance is `R = 0.05 + 0.07·(1 − e^(−age/365 days))`. It runs from the source's 5% to 12%, within its aged range. Multiply the road's present colour by R/0.12: 0.42 on the first day, 0.45 after 21 days, 0.54 after 90, 0.64 after 180, 0.79 after a year and 0.92 after two. The one year constant is chosen so a new street stays clearly black for a season. Where no paving date is known, use the pavement age from q.

### When potholes open

Read `anchors(date)` from `temperature-and-comfort` for the low at 06:00 and the high at 15:00 standard time. It throws before 1 January 2000, the first date the game clock allows, so the 90 day sum below leaves out earlier dates. Then for each date:

* It is a freeze-thaw day when the low is −1 °C or below and the high is +1 °C or above. The 1 °C margin keeps a night that barely touches zero from counting.
* `frost` is the sum of max(0, −(low + high)/2) over the 90 dates before. `week` is the mean of (low + high)/2 over the date and the 6 before it.
* The road is soft when frost ≥ 100 and week > −2. This is the spring thaw, when the ground under the road is wet and weak.
* The dose is 4 on a soft freeze-thaw day, 1 on another freeze-thaw day and 0.05 on any other day. The last value is chosen to give the few summer holes that keep crews working all year.

The curve gives 76 freeze-thaw days in the winter of 2025–26, 32 of them soft, and 79 in 2026–27, 27 of them soft. The soft days start on 9 March 2026 and 13 March 2027 and the last freeze-thaw days are 19 April 2026 and 16 April 2027.

A winter year Y starts on 1 July. A segment's rate per unit of dose is

`a = 0.0036 · (length · lanes / 100) · (max(0, 95 − q)/38)² · k`

so 100 m of lane at q 57 and class 4 opens 0.0036 holes per unit of dose. The square is 3.9 at q 20, 1 at 57, 0.27 at 75.4 and 0 at 95, so new asphalt never opens. Hole n (from 0) opens on the date when the running sum of a × dose first reaches the sum over i = 0 to n of `−ln(1 − draw(segment, 'hole/Y/i'))`. Several can open on one date. It opens at 15:00 standard time, 20:00 UTC. The hole's key is `segment/Y/n`.

The factor 0.0036 is chosen against Kitchener's 400 repairs a day. On its busiest day of 2026–27 the prototype opens about 160 holes on Kitchener's city roads, returning ones included, which a crew of that size can keep up with.

Place it at `draw(key, 'station')` × length, in lane floor(lanes × `draw(key, 'lane')`) counted from the right edge in the stored direction, on the left wheel path if `draw(key, 'track')` < 0.5 and the right one otherwise. Move it along the lane to the nearest free place if it lands on a cover, rail, curb, bridge deck, curb ramp or another hole.

Size comes from three draws. `draw(key, 'size')` below 0.6 gives a small hole, below 0.9 a medium one, otherwise a large one. `extent` and `depth` pick evenly inside the range. The shares are chosen so most holes are a tick and one in ten is worth steering round:

|Size|Length along lane|Depth|
|---|---|---|
|small|0.15 to 0.30|25 to 50 mm|
|medium|0.30 to 0.50|50 to 80 mm|
|large|0.50 to 1.20|80 to 120 mm|

Width is 0.7 of length and the outline is an ellipse, so the area is 0.55 × length². The class limits of 600, 800 and 1,000 cm² are reached at 0.330, 0.382 and 0.427 m. A hole is over the limit only when it exceeds both numbers, so 8.0 cm exactly is still within it. In practice every large hole is over and no other is, about 10% of all holes. A new hole starts at 0.15 m and 25 mm and grows evenly to full size over 5 days if it would be larger. Its limit is judged by the full size, and a returned hole is full size at once.

### When potholes close

* The city becomes aware after `patrol interval × draw(key, 'patrol')`, or when someone reports the hole, whichever is first.
* The repair comes `T × (0.25 + 0.7·draw(key, 'crew'))` days after that. T is the repair limit for a hole over the limit. For a smaller hole the regulation sets no time, so T is 14 days on classes 1 to 3 and 30 on the others. At a draw of 0 a class 1 hole waits 1 day, and just under 1 it waits 3.8 of its 4. The longest class 5 wait is 28.5 of 30 days.
* If that instant falls outside 07:00 to 19:00 Toronto time, move it back to the 19:00 before it. The shift is never later, so no limit is ever missed by default. The hours are the Region's working hours.
* From 1 November to 30 April the fill is cold mix, a black mound 1.15 times the hole's outline and up to 10 mm high. The mound is only drawn, and wheels and feet ride at road level. On each later freeze-thaw day it has a 5% chance of coming out (chosen, median 14 freeze-thaw days, between the "couple of hours" and "weeks" above). In closed form it comes out on freeze-thaw day number `1 + floor(ln(1 − draw(key, 'pop'))/ln 0.95)` after the fill, if that day comes before 1 May. The same hole then returns with key `segment/Y/n/r1`, then `r2`, and new patrol, crew and pop draws. Place, size and depth stay.
* From 1 May to 31 October the fill is hot mix: a sawn rectangle 0.3 m larger than the hole each way, sealed round the edge, flush, starting at the new asphalt colour. It never comes out. Each cold patch still in place on 1 May is replaced by a hot one on a working day between 1 May and 31 July by `draw(key, 'spring')`.

The prototype gives these totals for the two municipal tables. They depend on the pinned road snapshot and leave out the `l:` lines, which the build counts apart.

|Instant|Open holes|Over the limit|Waterloo and Kitchener|Past the limit|
|---|---|---|---|---|
|6 October 2026, 13:00|93|6|55 and 38|0|
|24 December 2026, 12:00|1,623|137|876 and 747|0|
|31 January 2027, 12:00|189|10|113 and 76|0|
|31 March 2027, 17:00|8,782|782|4,625 and 4,157|0|
|20 April 2027, 12:00|6,712|559|3,650 and 3,062|0|
|15 June 2027, 12:00|111|9|58 and 53|0|

8,782 holes over 3,500 lane km is 2.5 per lane km at the worst of spring.

### Years, resurfacing and trenches

The table above holds for the winter years up to 2026. On each 1 July from 2027 every segment loses r points and stops at 10. r is 1.6 for the cities and private roads and 2.5 for the Region and the province, which is the fall from 95 to 55 over the Region's 16 years.

Each summer from 2027 the maintainer renews its worst segments. Take those below the treatment line (55 for arterials and collectors, 50 for local and private, 40 for lanes), worst first, ties by id, until the yearly share of lane length is reached, reading q as it stood before that 1 July: 1% in Waterloo and on private roads, 2.5% in Kitchener, 6.25% for the Region and the province. The city shares are chosen to give the published trends. The prototype takes Waterloo from 57.0 to 56.2 after the first season and to 42 by 2049. Kitchener stays at 75.4 to 75.6 through 2030, then slips to 66 by 2049. The Region climbs from 67.7 to 72.5 by 2030. The paving date is an even draw over 1 July to 30 October by `draw(id, 'pave/Y')`. It starts in July, close to the Region's own late July, so May and June go to patching. On that date q becomes 95 and takes no loss until the next 1 July. All holes, patches and cracks go, and the new colour starts. Work is done one lane at a time.

For 2026 use the Region's own list and no invented one. Its other entries give a street without usable limits, so leave them out and log them. On University from Lester to Albert, segments `w:7286` and `w:269`, renew both curb lanes for the full 103.97 + 104.66 = 208.6 m on 15 September 2026 (chosen within the published window). Condition is then kept per lane there, and a hole drawn into a renewed lane does not open. No hole in either winter falls in those lanes, so the table above is unchanged.

A water main break, a gas repair or a construction project hands over a rectangle and an instant, and the trench becomes a new patch with a paving date. A steel plate or cold mix stays until its permanent repair.

### Wheels in holes

The ground under a hole stays where it is for collision. Each wheel gets a drop z below that ground, never above it, worked out in `suspension` once `Road.sample` has found the wheel's contact. It applies only when that contact is the ground, not a body lying on it. Where two holes overlap, use the deeper of the two and never the sum.

1. For a wheel on heading u through the hole, take the chord c of the ellipse at the worst of the offsets 0 and ±0.09 m from the tyre centre, since a tyre is about 0.18 m wide. With half width b = 0.35 × length and the tyre centre at offset o, `c = length·√(1 − ((|o| + 0.09)/b)²)`, or 0 when that is not real. A 0.257 m hole has b = 0.09, so it and all smaller ones have no effect on a car, as a tyre bridges them.
2. At distance m from the nearer end of the chord, the tyre can sink at most `e = 0.34 − √(0.34² − m²)`, limited to the depth d, and to d once m ≥ 0.34. At m = 0, 0.1 and 0.2 that is 0, 15.0 and 65.1 mm.
3. The wheel falls towards e at 40 m/s² and can never pass it. When e becomes smaller than z the wheel follows e up. 40 lies between the two filmed fronts, 2 × 0.0826/0.092² = 19.5 and 2 × 0.0953/0.051² = 73.
4. Advance this in slices of at most 0.02 m of travel inside the 1/120 s step, so the result does not depend on where a step begins. Record the deepest z over the slices. At 50 km/h a step covers 0.116 m, and the value at its end can be 10 mm less.
5. Reduce the wheel's compression by z, and add the rising speed (z before − z after)/dt to the speed that `spring` receives for its damper. Clamp compression at 0 without dropping the contact. The load limits already in `spring` hold the force between 0 and 4 times the static load.

The existing 0.34 m contact radius is used for every body so the wheel and the ground agree. The prototype runs the game's `spring` on a quarter of the 1,480 kg sedan with the tyre centred on the hole. Deepest drop, peak load as a multiple of the static load, and body dip at that corner, each the range over four starting phases:

|Hole|20 km/h|30 km/h|50 km/h|80 km/h|
|---|---|---|---|---|
|0.30 m, 50 mm|6 mm, 1.7, 1 mm|4 mm, 1.5, 0 mm|2 mm, 1.2, 0 mm|1 mm, 1.1, 0 mm|
|0.50 m, 80 mm|42–44 mm, 3.8, 9 mm|27 mm, 3.7, 4 mm|12–13 mm, 2.5, 1–2 mm|5–6 mm, 1.7, 1 mm|
|1.00 m, 100 mm|100 mm, 4, 52–54 mm|100 mm, 4, 31–32 mm|61–63 mm, 4, 11–16 mm|28–29 mm, 4, 3–5 mm|
|1.20 m, 120 mm|120 mm, 4, 73–77 mm|120 mm, 4, 46–48 mm|91–95 mm, 4, 17–22 mm|41–42 mm, 4, 6–11 mm|

Slower means deeper, as in the filmed tests.

**Rim strike.** The rim meets the far edge when the drop there is 83 mm or more, the smallest rim height in the report. The chord must then be at least `v·√(2 × 0.083/40) + 0.223`, which is 0.58 m at 20 km/h, 0.76 at 30, 0.80 at 32, 1.12 at 50, 1.38 at 64 and 1.65 at 80. The report's 30 in (0.76 m) at 20 mph (32 km/h) and 60 in (1.52 m) at 40 mph (64 km/h) are the check on this. The longest hole is 1.20 m, with a chord of 1.17 m, so nothing is damaged above about 53 km/h.

For the player's car send one impact per wheel and crossing to `damage-model` with closing speed `v·√(0.34² − (0.34 − z)²)/0.34` and mass equal to a quarter of the car. For the sedan in the 1.00 m hole at 30 km/h: 8.33 × 0.708 = 5.90 m/s, floor(5.90 × √(370/60)) = 14 points, and metal halves it to 7 condition points on that wheel. At 20 km/h it is 4. In the 1.20 m hole at 50 km/h it is 11. At 82.9 mm it is 0. A wheel can strike the same hole again only after 1 s clear of it. What a bent wheel does is decided by `tyres-wheels-and-mechanical-damage`.

**Sound.** Each wheel that rises faster than 0.5 m/s plays one thud at the wheel, with gain 20·log₁₀(rise/3) dB, limited to −16 to 0. That is −15.6 dB at 0.5 and 0 dB from 3 m/s, chosen so a small hole is just heard and a rim strike is loudest. As the linear gain `setGain` takes, that is 0.17 to 1. The game has no tyre thud today, so milestone 2 makes one. Play it for the player's car and for others within 40 m of the listener, at most one per wheel in 0.08 s.

**Other movers.** Every car held by `Cars` gets the drop: parked cars, the player's car and `Traffic`. Buses, bicycles and the fleet car (`src/fleet-grade.ts`) set their own height from the ground and never ask for a wheel contact. They cross a hole level until their own items call `tyre`. A traffic car gets no lasting damage, so a street does not fill with broken cars. The driver holds the lane unless `traffic-driver-ai` asks for `defects` ahead and steers.

A person's feet follow the drawn bowl: full depth on its floor and a 45° wall. The body does not sink. `p.y`, the capsule and `Physics.height` stay at road level, because the capsule collides with the terrain triangles that are still there, and because about 50 other callers place props, doors, residents and exits with `Physics.height`. Only the floor given to the foot solver is lowered. Its hips can come down 0.13 m, which is enough for the deepest hole of 0.12 m. Nothing blocks a step, so walking and running continue at full speed. Residents who cross the road get the same foot floor.

## States and edge cases

A hole is growing, open, aware, filled cold, filled hot or removed. A segment has q, a paving date and a surveyed flag. Every state at an instant is a pure function of the date, the pinned data and the saved changes.

* **Commit out of sight.** A hole, patch or new surface changes on screen and under wheels together, and only when its place is outside the camera's view or more than 120 m away. If the player stands and watches, the work waits. On first load, after a skip, a date pin or any change of more than an hour in the shown time, and after fast travel, the current state is used before the next frame is drawn. A wheel, foot or body inside a hole also delays its fill.
* **Time skip.** Going from A to B in one jump gives the same record as going there hour by hour. Each event has one key and applies once. The real clock only skips forward. A developer pin can set the shown date back, which recomputes the state for that date and keeps saved changes dated after it, unused, until their time.
* **Far dates.** Before the winter year 2025 use the 2025 table. For years more than 40 after 2026, run the yearly programme over the last 40 years only, from the 2026 table. This bounds the work, and the state still depends only on the date.
* **Reload.** Save only differences: reports, receipts from other systems, trench patches and early renewals, keyed by hole or segment, plus the data version. Drop a difference when its segment is renewed. An unknown key passes `accepts`, is kept aside and written back, and is never applied to another street. The save owner protects a record of a newer version or a damaged one and never writes over it, so in that session changes are not saved.
* **Refresh of the road data.** Keep a segment's values by its id. For a split or renamed segment, move patches and holes by original position. Log anything that cannot be placed.
* **Partial load.** If the segment data for a page is missing, draw the present road at reflectance 0.12 with no holes, and let wheels find none. Never draw a hole without its drop or the reverse. Retry on the page's next load. A result for an unloaded page is discarded. If the whole pack is missing or damaged, `setup` still returns, with `info().failed` set and the plain road everywhere. An error thrown from `setup` would stop every feature in the game.
* **Stop.** Stopping removes the drop from the wheel query first, then the drawn holes, then the subscriptions, and leaves the road as plain aged asphalt. Starting again registers everything once. Stopping twice is harmless.
* **Lost graphics.** The record stays. The drawing is rebuilt from it.
* **Weather.** Snow covers holes and cracks through the weather layer and the drop stays. Rain fills a bowl: water level is 10 mm below the rim at wetness 0.8 or more and falls in a straight line to the floor at 0. The filled bowl looks like a shallow puddle, which is the trap in real life. `puddles-and-pooling` takes over the water when it exists.
* **Parked and slow cars.** A wheel at rest over a hole sits at e. A sleeping car skips its wheel query and looks only at `plan.floor`, which a hole does not change. So a hole under a parked car waits until the car leaves, and when `pinHole`, a load or a stop changes the ground under a wheel, this item calls `wake` on that body. Cars elsewhere are not woken.
* **Physics off.** The older kinematic driving path in `src/driving.ts` keeps its flat ground. It gets no drop and reports no strike.
* **Crossing work.** Road markings are cut by a hole and by new asphalt. The markings item repaints. Until then a hole removes the paint inside its outline and a new surface removes all of it.
* **Rails, bridges, brick and concrete.** No holes, cracks or patches there. Concrete slab damage belongs to `sidewalks` and to the bridge items.

## Interfaces

Code goes in `src/things/road-wear-and-repair/`, tools and checks in `tools/things/road-wear-and-repair/`, and the packed road data in `public/assets/things/road-wear-and-repair/`. The pack step archives both road tables with query, date and digest. Play never needs the network.

Provide the service `road-wear-and-repair`:

* `info()` gives data version, counts and means. `segmentAt(hit)` gives the segment at a ground hit. `condition(id, instant?)` gives q, class, pavement age, paving date, whether it is surveyed, and the crack, seal, rut and patch figures.
* `defects(bounds, instant?)` lists holes and patches with key, outline, depth, state, aware, planned repair and limit instants. Traffic, bicycles, map tools and city services read this.
* `tyre(body, index, from, to, dt)` returns `{drop, rise, strike?}` for one wheel, 0 to 3 for front left, front right, rear left and rear right. `to` is the hub, `from` is the hub minus its velocity × dt, and dt is 1/120 s. `footing(x, z)` returns the height offset for feet, 0 or negative. Both also hang on an optional `ctx.ground.wear`, set by `setup` and removed on stop. Physics and the player controller read it there and find flat road when it is absent, so neither has to require this item.
* `report(key, instant)` makes the city aware. It answers the repair limit, or that the hole is already known, gone or unknown. `city-service-requests` calls it.
* `hold(key, order, until)` and `release(key, order)` stop and restore the planned repair of a hole that a crew has taken. One order holds a hole at a time.
* `addPatch(rectangle, instant, kind)` and `renew(segment, lanes, instant)` take trenches and paving from other systems. `kind` is `trench`, `plate` or `cold`. Any other kind, an unknown segment or lane, or a rectangle off the road returns `{ok: false, reason}` and changes nothing.
* `on('ready' | 'changed' | 'failed' | 'strike', listener)` returns its own remover. `changed` names segments, bounds and revision, once per commit. A listener that throws is logged and the others still run. A listener should only mark its work and do it in its own update, because all of them run inside the commit.

Consume:

* `temperature-and-comfort` `anchors`, for the curve.
* `environment-state` `current().instant` as the time, read in every update and compared with the next change on a loaded page. It follows developer and capture date pins, which `game-clock`'s `now()` and its participants do not. Do not join the clock with `participate`: `nextBoundary` would stop a skip at each of tens of thousands of openings and fills, call every participant there and save the events. Use `at()` for wetness and snow in a bowl.
* `ctx.saved`, `save()` and `ctx.checkpoint()` from the save owner, version 1.
* `damage-model`. Call `bindOwner('road-wear-and-repair')` once. Take the car's id from `surface(handle, 'chassis', point).key`. Register its four wheels on their first strike as `carPart(id, 'wheel/0')` to `wheel/3`, kind vehicle, profile metal, not essential, unless they exist already. The model has no wheel parts today. `tyres-wheels-and-mechanical-damage` takes that registration over with its condition, and must repeat the same terms because the model refuses a saved part whose terms differ. When a crew takes a hole over the limit with `hold`, register it as `road-wear:<key>`, kind fixture, profile masonry, owner `road-wear-and-repair`, initial condition 0. The crew's fill books, works and finishes that part with `replacement` and `clear` true. The damage save keeps finished parts and receipts for good, so planned repairs do not use it. Cars, feet and weather never lower the part.
* `offscreen-city-simulation`. The owner of an operator passes the `WorkAdapter` to `registerOperator`, so this item cannot offer one alone. Export `work` with `readTarget`, `validateWork`, `draftEffect` and `applyReceipt` for the operations `fill`, `seal`, `trench` and `resurface`. `road-maintenance`, the one direct dependent, passes it in with its crews and calls `hold` on `assigned` and `release` on `cancelled` or `failed`. Only `applyReceipt` writes. Identifiers allow no slash, so a target is the key with `/` written as `:`. A held hole waits for the receipt. If no order is accepted by 24 hours before the limit, or the held order has no receipt by then, the planned repair returns. Until `road-maintenance` exists the planned repairs are the only ones and no crew is seen.
* `audio-system` `register` for the thud, as an `Instrument` with a `point`, r 2 and R 40, placed with `move`. `ground-surfaces` for the page triangles, codes and ready events.
* `road-network-geometry` is specified but not built. When present, take lane positions, station and offset from `roadSection` and send cuts through `stageRoad`. Until then use the municipal match in `tools/things/navigation/municipal.mjs` and the installed street lines, with positive offset to the right of travel.

Hooks for others: `lane-and-road-markings` reads outlines and paving dates. `puddles-and-pooling` reads bowls and ruts. `manhole-covers` gives cover positions and takes the settled ring. Until it is built, read the pinned survey in `tools/things/street-furniture-survey/placements/manhole-covers/`, which holds both cities' sanitary and storm covers. `road-work-zones` reads planned work. `vehicle-handling-physics` replaces the springs by supplying its own four wheel samples, which skip `suspension`, so it must call `tyre` itself.

Changes to existing code:

* `src/things/physics-and-ragdoll/wheels.ts` and `cars.ts`: `Road.sample` receives only the hub position, so it cannot know the wheel. `suspension` takes one more optional function, given the wheel index and hub, which `Cars.before` fills from `ctx.ground.wear` with the body's handle. For a contact without `support` it lowers the compression by the drop, stops at 0, and adds the rise to the speed given to `spring`. `road.ts` is unchanged, and `Ground` in `src/height.ts` gains the optional `wear`. With no hole both changes add 0 and the present physics tests must give identical results.
* `src/graphics.ts`: in the ground shader the line `road*=.387+.994*texture2D(wearTex,…)` prints the same crack picture on all asphalt. Replace the texture read with its average on road surfaces and add this item's cracks. That line is the only use of `wearTex`, so drop the texture, its uniform, its load and its line in `tools/textures.mjs`. The raised asphalt of material 44 makes its own flake pattern from other textures. Keep its grain and give it the same crack function.
* `src/life.ts`, `src/crowd.ts` and `src/things/player-controller/feet.ts`: outdoors on the ground level, add `footing` to the floor passed to `pose` and to both heights the sole probe can return.
* `src/main.ts`: add the `roadWearQA` getter to the `walk` object, beside `groundQA`.

Developer controls, only under `?qa`: `walk.roadWearQA` with `reset`, `at(instant)`, `pinHole(place, length, width, depth, heading)`, `pinCondition(segment, q)`, `inspect(key)`, `drive(body, lane, from, to, speed)`, `trace()`, `forceFull(on)`, `fault(kind)`, `strip(q)`, `albedo(on)`, `stats()` and `settled()`. `drive` sets the starting speed and then holds it, since the game has no speed hold. `at` commits everything at once, in or out of view.

## Coverage

All 9,574 segments in the prototype's snapshot have a condition: 3,471 in Waterloo's table (63 class 1, 277 class 2, 290 class 3, 482 class 4, 2,359 class 5) and 6,103 in Kitchener's (144, 303, 652, 533 and 4,471). By maintainer in lane km: Kitchener 1,610.8, Waterloo 865.4, Region 713.8, province 195.7, private and university 114.4. No street is chosen by hand and none is skipped. The build lists every segment with its maintainer, class, q, source and count of holes per winter.

The installed map has 141 pages, 633 road lines of 57.7 km, and 1,597 service, aisle and driveway lines. All asphalt on them gets the look, and every one of them can get holes. The markings spec puts the nearest Kitchener road 601 m beyond the installed ground, so check Kitchener from its data and draw it when its pages exist. There is no Kitchener street for the player to stand on at this revision.

Kitchener's rated trails and sidewalks become records too. GOOD is 75, FAIR 50, POOR 30 and UNUSABLE 10, near the middle of the plan's walkway bands. Trails: 2,499 good, 825 fair, 238 poor, 8 unusable, 755 unknown or empty. Sidewalks: 2,015 good, 40 fair, 3 poor, 15,053 unknown or empty. Give an unknown one 70 and mark it unknown. Asphalt paths get cracks from the same formulas and no holes. Concrete slabs, stone dust and gravel only carry the number, for `sidewalks` and `multi-use-trails` to use. Waterloo's layers have no rating, so its paths are unknown.

Surveyed detail at University and Phillip, read by eye from the 2026 aerial to about 0.5 m: covers at (461.0, −223.8), (469.7, −221.7) and (479.3, −232.9) with cracks running between them, and patches of about 2.2 × 2.2 m at (458.9, −243.8), 3.5 × 2.7 m at (439.9, −206.4) and 3.0 × 2.2 m at (486.3, −229.6). The city's pinned cover survey has these three within 0.4 m, at (460.72, −223.59), (469.61, −221.93) and (479.22, −232.87). Use its positions, and the others it holds nearby. More surveyed places can be added as data at any time.

## Art direction

Match the four photographs in table 21 of Waterloo's plan at eye height, and the two aerials from above. Good asphalt is mid grey with visible stone. An open crack is near black with a slightly pale, worn lip. Sealed cracks are the strongest marks on the road: smooth black ribbons, a little shiny, wandering across the lane. Patches differ from the road by tone and grain more than by outline.

A pothole is a shallow bowl with a ragged edge, 16 points moved in or out by up to 8% of the half width, and walls at 45°. The rim shows the broken black thickness of the asphalt. The floor is grey-brown gravel. Loose crumbs 5 to 20 mm lie within 0.5 m, more on the side traffic leaves by. The bowl is real geometry with real shadow. A decal fails.

* Draw holes and cold patches as one extra submission per page that has any. Leave the page's own triangles and index alone, because `Faces` in `ground-surfaces/faces.ts` finds wheel, foot and body contacts in the same index. In the ground shader discard the pixels inside a hole's outline. The submission draws the bowl with the same ground material, so snow and wetness treat it alike, plus a rim 20 mm wide that runs 1 mm under the road edge and closes the gap. Shader and mesh compute the 16 points from the same seed. Compare the ground pass with and without the discard first, since it can cost early depth rejection. A hole takes at most 96 triangles. Allow 8,192 triangles and 64 holes per page, inside the ground owner's 65,536 triangles and three submissions, of which markings reserve 16,384 and one. On a page with more, the smallest wait.
* Draw cracks, seals, ruts, patches and tone in the ground shader from station and offset along the road. Give road vertices one 4-byte attribute that names a 20 m cell, flat across a triangle like the present `surface` attribute. A triangle in a junction belongs to the road with the nearest centre line, ties by id. Neighbouring triangles share vertices, so duplicate those where the cell changes. Keep the cells in one 512 × 512 RGBA16F texture: 512 × 512 × 8 bytes = 2,097,152 bytes. A cell uses 4 texels plus 2 for each of up to 8 patches or holes, 20 in all, so 13,107 cells fit. The installed roads need 3,147, and with service roads, aisles and driveways 8,396. No other texture is added.
* Below one pixel, replace a line by its share of the pixel's area. A crack then fades to the right average and neither sparkles nor disappears. The reduced version may drop bowl triangles and combine cells only while no pixel differs by more than 2 of 255 in any colour channel from full detail.
* Added cost on Ralph, chosen and still to be measured: at most 1.0 ms median and 2.0 ms at the 95th percentile of frame time in each named view, 72 submissions at 72 live pages, and 0.5 ms for the wheel and foot queries of 60 cars. Building one winter for every segment takes under 200 ms of work, split so no frame gives it more than 2 ms. In Node the prototype finds one winter's openings in 64 ms. Repair dates for two winters take 3.3 s, nearly all in time zone formatting, so look up the Toronto offset once per date.

## Milestones

```json
[
  {
    "title": "Give every installed street its own condition and look",
    "goal": "Pack both road tables, assign condition, and draw cracks, sealed cracks, ruts, patches and new asphalt on all installed asphalt in place of the uniform crack picture, with the QA controls and the check tool."
  },
  {
    "title": "Open real potholes that wheels and feet drop into",
    "goal": "Open and close holes on their computed dates, cut them into the ground, and drive the wheel drop, body jolt, rim strike, wheel damage, thud and footing from the same outline."
  },
  {
    "title": "Repair, reopen, resurface and remember",
    "goal": "Show cold and hot patches where holes close, run spring hot mix and yearly paving, and connect reports, crew holds, hole repair parts and saves."
  },
  {
    "title": "Cover both cities and hold the frame budget",
    "goal": "Account for every segment, path and page in Waterloo and Kitchener, and pass seams, streaming, reduced detail, recovery and timing checks across the whole map."
  }
]
```

Opening, planned repair and return dates are one calculation and ship together in milestone 2. Otherwise every hole since July would still be open. Until milestone 3 a closed hole is plain road.

## Acceptance checks

Setup for every check. Milestone 1 makes `check.mjs` and `roadWearQA`, and milestone 2 adds `pinHole`, `drive` and `trace`. The capture harness, ground and material signals named below exist now. Run `node tools/things/road-wear-and-repair/check.mjs --through N --out DIR` on Ralph against the production build. Use 960 × 540 at scale 1, a 55° vertical field, and the shared seed 713. Unless a check says otherwise the instant is 6 October 2026 13:00 in Toronto (17:00 UTC), pinned with the capture case's `when` and `seed`, the weather is Clear with wetness 0, snow 0 and ice 0, traffic and residents are held, and no key, button or stick is pressed. Wait for body ready, the loading cover gone, `ground-surfaces/ready`, `materialQA.settled` and `roadWearQA.settled`. The poses are those already measured for [lane markings](lane-and-road-markings.md):

|View|Feet (east, up, south)|Yaw, downward pitch|
|---|---|---|
|East|430, 8.690, −208|−1.107149, 0.22|
|West|498, 10.170, −247|2.034444, 0.22|
|Cross, wide|camera at 464.15, 57.658, −203.13|0, 1.107149|
|Ring|78.829, 4.423, −300|−1.570796, 0.48|
|Bay, wide|camera at 78.829, 34.423, −285|0, 1.107149|
|High, wide|camera at 464.15, 159.658, −152.13|0, 1.107149|

East, West and Ring are the normal player camera. The test hole H is centred at (486.593, −246.373), 1.00 m long, 0.70 m wide, 100 mm deep, long axis at yaw 2.030. That is lane 9 of the installed drives, station 860, 0.747 m right of the lane centre, where a sedan's right wheels run. In West it lies 10.5 m ahead and 4.5 m to the right.

1. Milestone 1. Read the packed data. Expect 3,471 + 6,103 = 9,574 segments, 80996 once, lane-weighted means within 0.1 of 57.0, 75.4 and 67.7, `w:7181` and `w:7291` at 58, and `k:1716` at 45, class 3. Pin one segment at q 20, 45, 58, 75.4 and 90 in turn and expect 20, 12.86, 9.14, 4.17 and 0 cracks across per 100 m of lane, and widths 18, 11.8, 8.5, 4.1 and 3 mm. Counted on the 1,000 m straight lane that `strip` draws from above, the number is within 10%. If the snapshot is newer, explain each changed total by segment id.
2. Milestone 1. Capture East, then Cross. See the cracks between the three covers, the patches in Coverage within 0.5 m of it, and paint, curbs and rails unchanged. No crack crosses a curb or lies on brick or concrete. Capture Ring and Bay with the segment under the feet pinned at 90, then 30: no cracks at 90, and at 30 cracks, ruts and crumbled wheel paths. Compare five streets with q within 2 of 57: no two share a crack layout over any 20 m.
3. Milestone 1. New asphalt. Stand on the centre of University at (694.73, −342.22), on the reported ground, yaw 2.0409, pitch 0.22, then take a wide view from 48 m above looking down at 1.107149. Turn `albedo` on, so light, haze and exposure do not enter. Both curb lanes are 21 days old: their mean colour in linear light is 0.45 of the same material at full age, ±0.03. At 14 December 2026 (90 days) expect 0.54, and at 15 September 2027 0.79. The joint is straight along the lane line and there are no cracks on it. Edge case: withhold the data for one page. That page draws at 1.00 with no cracks, reports one failure, and recovers on the next load.
4. Milestone 2. Openings. In Node, expect 76 freeze-thaw days with 32 soft in the winter of 2025–26 and 79 with 27 soft in 2026–27. On 31 March 2027 at 17:00 (21:00 UTC) `w:7181` has exactly these six open holes: `2026/0/r3`, `2026/7/r1`, `2026/8/r1`, `2026/9`, `2026/10` and `2026/11`. Hole 9 is 0.73 m and 87 mm, opened on 25 March. At 18:00 it is filled and five remain. The totals match the table in Behaviour exactly on the pinned snapshot, including 8,782 open.
5. Milestone 2. Look. Pin H and capture West and Cross with the hole dry, at wetness 1, and with 0.05 m of snow. H is visible in West as a hole with a lit and a shaded wall. The outline is within 8% of the ellipse, the deepest drawn point is 100 ± 2 mm below the road, and no pixel shows a gap or sky at the cut. At wetness 1 water lies 10 ± 2 mm below the rim. In snow the white cover hides it. Move the camera round it at 0.5 m steps for 10 m: the edge does not crawl or pop.
6. Milestone 2. Wheels. Put a sedan on lane 9 at station 830, hold 30 km/h with no steering, and drive to station 880. The right front wheel's deepest drop is 100 ± 2 mm and the right rear's the same, 2.72 m of travel later. Left wheels stay at 0 ± 0.1 mm. The peak load is at most 4 times static. The body's right front corner dips 16 to 48 mm, which is half to one and a half times the prototype's 32 (chosen), because the real car also pitches and rolls. It returns to within 5 mm of level inside 0.5 s and crosses level at most once. Against the same run on flat road, heading differs by less than 0.5° and speed by less than 1 km/h. At 50 km/h the drop is 62 ± 4 mm, and at 80 it is 28 ± 3. Repeat each run from four start offsets 0.02 m apart and expect the same drops within 3 mm. `trace` reports the deepest value within each step. With H moved 0.747 m left to the lane centre, it passes between the wheels and all four stay at 0: the tyre edge is 0.747 − 0.09 = 0.657 m out and the hole ends at 0.35 m. A 0.25 m hole gives 0.
7. Milestone 2. Strike. In check 6 at 30 km/h expect two `strike` events, right front and right rear, 14 points each, and wheel condition 93 on each. At 50 and 80 km/h expect none. At 20 km/h expect 9 points and condition 96. A 1.20 m, 120 mm hole at 50 km/h gives 23 points and condition 89 at each wheel, ±1 point for the drop's range. A driven traffic car reports thuds and loses no condition. One thud plays per wheel, and none for a rise under 0.5 m/s.
8. Milestone 2. Feet. Walk, then run, across H from West. At every contact the heel, ball or toe is within 10 mm of the drawn surface and none is more than 10 mm below it. The root stays at road level. Speed outside the hole is unchanged and speed inside it never falls below 90% of the same run on flat road. Edge case: H is 9.6 m from the page border z = −256, so pin two 1.00 m holes there instead, on lane 9 at (507.73, −256) and 0.5 m further along. Stand in both. There is no blocked step, no fall and no double drop.
9. Milestone 3. Limits. Pin a hole of 0.50 m and 81 mm on one segment of each class and report it at noon. The city's limits are 4, 4, 7, 14 and 30 days after the report, and every planned repair falls between 25% and 95% of that, or at the 19:00 before. Exactly 80 mm deep, or exactly 1,000 cm² on class 3, is within the limit. For every hole in both winters, none over the limit stays open past its limit. A second report changes nothing.
10. Milestone 3. History. In Node, make a clock at 1 July 2026 with `createClock`, jump to 15 June 2027 in one skip, and again in 1 hour steps. Expect equal records: 111 open, 9 over the limit. On `w:7181` hole 8 opens on 19 March, is filled on 25 March at 19:00, returns on 29 March and is filled on 1 April at 19:00. After 31 July no cold patch is left. Hole 8 is near (267.7, 44.6), taking 3.5 m lanes. Stand 10 m before it in its lane, near (271.2, 35.3), yaw 2.781, pitch 0.22, then look straight down from 48 m above it. Take both views at 13:00 on 31 March, 2 April and 1 August 2027, in that order because a skip only goes forward, and see the hole, the cold lump and the sawn rectangle at the same place. Save and reload at each date and expect no difference. Stand facing a hole while its repair falls due: nothing changes until the camera turns away for one frame, then the patch is there. Edge case: give the target to a test crew that never arrives. The planned repair returns 24 hours before the limit. Then send the same receipt twice and expect one fill, one finished damage part and one `changed` event.
11. Milestone 3. Years. Run to 31 October 2027. Waterloo's mean is 56.2 ± 0.2 and Kitchener's 75.6 ± 0.2. The 2027 programme paves 8.8 lane km in Waterloo and 40.6 in Kitchener. Each paved segment was below its treatment line, has q 95 and no holes, and its date is within 1 July to 30 October. In the year 5000 the state is ready within 2 s and equals the state after a reload.
12. Milestone 4. Whole map. Visit all 141 pages and compare every shared page edge: the same crack crosses at the same place within 5 mm, no hole is cut twice or lost, and each page stays within 64 holes, 8,192 triangles and one extra submission on 31 March 2027. Every one of the 9,574 segments, 4,325 trail rows and 17,111 sidewalk rows has a record or a written reason. Repeat checks 1, 4 and 9 on Kitchener alone from its data, including `k:1716` and one segment of each class. Load and unload pages at driving speed: no wheel ever finds a hole that is not drawn, and the reverse. Stop the service while a wheel is in H: the car settles on flat ground, and starting again restores H once.
13. Milestone 4. Detail and time. In all six views on 6 October 2026 and on 31 March 2027, compare forced full detail with normal: no channel of any pixel differs by more than 2 of 255. Then time 20 frames per view after five warm-up frames, three pairs with this item on and off, order reversed on the second. The median rises by at most 1.0 ms and the 95th percentile by at most 2.0 ms. On another computer (an M1 Air) the markings curator measured these views without this item at 23.8, 24.5, 18.9, 25.4, 17.6 and 36.7 ms median, in the order of the view table with Ring and Bay before High. Measure again on Ralph. With 60 cars crossing holes, the wheel and foot queries take under 0.5 ms a frame. After 10 stop and start cycles the counts of textures, geometries and listeners are back where they began.

## Out of scope

* Crews, trucks, cones, tools and their scheduling: `road-maintenance`, `damage-repair-crews`, `road-work-zones` and `job-construction-flagger`.
* Reports by phone or web: `city-service-requests` and `city-services-portal`. This item only answers `report`.
* Paint and its wear: `lane-and-road-markings`. Covers: `manhole-covers`. Curbs: `curbs-and-gutters`. Slab steps and trip edges: `sidewalks`.
* Flat tyres, bent wheel behaviour and repair bills: `tyres-wheels-and-mechanical-damage`, `vehicle-condition-and-wear` and `vehicle-damage-and-deformation`.
* Standing water, splashes and ice: `puddles-and-pooling`, `water-spray-and-splash-effects` and `surface-weather-layer`.
* Digging, main breaks and project closures: `water-main-breaks` and `construction-projects-and-detours`. This item keeps the patch they leave.
* Scorch marks, tyre marks and ruts in lawns: `ground-scars` and `vehicle-effects`. Drivers steering round holes: `traffic-driver-ai`.
