# Regional arterial roads in both cities

## Summary

This item gives every big road in Waterloo and Kitchener its real cross-section: through lanes, turn pockets, median, curbs, limit and bike facility. It is a dated ledger of 1,049 municipal segments, 242.93 km, that corrects the shared road graph and adds no road mesh of its own. Two traps in the source data decide most of the work. Kitchener's lane count includes turn lanes, and both cities leave many real medians unmarked. The visible result starts on Columbia Street West, where the player drives a grass-median boulevard, loses the median at the ION crossing, passes Phillip Street and reaches a town street 5.0 m narrower than the boulevard. The last milestone covers both cities. Roads beyond the present play boundary are checked through an isolated preview.

## References

All services were read on 24 December 2026. Dates below are data edit dates in UTC unless a capture date is given. Lengths are projected metres in UTM zone 17.

**Municipal records**

- [City of Waterloo Roads](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), edited 6 May 2022, 3,475 rows. It holds class, owner, lane count, median flag, limit and flow direction, with no pavement width. 324 rows are arterial, 73.68 km. Its lane count normally means through lanes. University at Phillip is listed as 4 while the painted approach has 5.
- [City of Kitchener Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), edited 14 December 2026, 6,151 rows. 703 rows are arterial, 162.16 km. It adds pavement width, shoulder, truck route and daily traffic. Its [field dictionary](https://app2.kitchener.ca/appdocs/GISImages/GIS_Web_External/GIS_Metadata_Open_Data/Roads.html) does not say whether turn lanes are counted. The mapped lanes below show that they usually are.
- [Waterloo cycling](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/CyclingInfrastructure/FeatureServer/0), edited 22 July 2025, and [Kitchener active transportation](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Active_Transportation/FeatureServer/0), edited 9 December 2026. Waterloo draws one line per direction. Kitchener carries a road segment ID, a width and a status, so it can be joined by ID and not by distance.
- [Kitchener traffic markings](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Markings/FeatureServer/0), edited 14 December 2026. It has 100 traced two-way left-turn lane pieces, 18,784.56 m projected. Only 254 active rows carry an ID that matches an arterial, on 56 segments, so use position as well.

**Design and decisions**

- [Region of Waterloo Street Design Guide 2026](https://www.regionofwaterloo.ca/media/s0qdq4uf/2026-street-design-guidelines.pdf#page=63), table 3.3, printed page 59. An Urban Connector has four lanes, a 3.5 m curb lane, 3.3 m inner lanes, 3.0 to 3.3 m turn lanes and a barrier curb. Widths exclude the gutter. Page 60 of the file recommends a median that narrows to make room for a left-turn lane. These are targets, never proof of an existing width.
- [Regional By-law 16-023, consolidated to by-law 23-040](https://media-003-ca.cdn.govstack.com/regionofwaterloo-018-ca/media/wcnl14jq/consolidated-traffic-and-parking-by-law-for-website.pdf). Part XIII makes the limit the value in schedule 17 where a sign is displayed. Schedule 18 lists two-way centre turn lanes. The published file lists the schedule names on page 25 and omits their contents, so no limit here comes from the schedule.
- [Regional council, 22 April 2026](https://www.regionofwaterloo.ca/news-public-notices-and-council-info/posts/making-decisions-that-matter-april-22-2026/). It approved lower limits on parts of Fairway Road and Homer Watson Boulevard and a school zone near Old Zeller Drive, due by fall 2026. The notice gives no values or end points. It also approved widening Fischer-Hallman Road from Rosenberg Way to Plains Road from two to four lanes with a raised median and paths on both sides, May 2026 to December 2027, with two lanes kept open.
- [Columbia Street project](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-construction/construction-projects/columbia-street/), read with its December 2026 updates. Work between King and Phillip is complete for 2026. A westbound closure from Phillip to Hagey is planned for winter 2027, and dedicated cycling lanes and final paving for 2028.

**Mapped detail**

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, Overpass snapshot of 24 December 2026 07:59:49. On Fairway Road South the [Wilson approach](https://www.openstreetmap.org/way/393080301), version 10 of 30 April 2025, has left, through, through and right lanes. Its [opposite carriageway](https://www.openstreetmap.org/way/1087757743), version 6 of 27 September 2026, has a left pocket and two through lanes. On Homer Watson Boulevard the [Conestoga College approach](https://www.openstreetmap.org/way/469245194) has two left lanes, two through lanes and a shared through and right lane.
- The [Columbia segment in the wishlist's relation](https://www.openstreetmap.org/relation/2062154) is the city boundary. Use it only to split records at the municipal line.

I also read the present game offline at base e18b1ca4: `campus.json`, the ground grid, the paint and the lane class. I could not run the game, open aerial photographs or read schedule 17 for this draft. Section offsets marked "present ground" are where a cross line cuts the stored curb, street outline and paint lines. The ground raster has 0.5 m cells, so never read a width from it. These offsets are what the game draws today, not new surveys.

## Player experience

The player drives west to east along Columbia Street from Westmount Road. Two lanes run each way beside a 4.85 m strip of grass with a raised curb. A bike lane runs outside a solid white line. The limit is 60 km/h and cars hold it between signals.

Past Hagey Boulevard the grass gives way to concrete, and at the ION crossing the median ends. From there only a yellow line separates the two directions. About 100 m before Phillip Street a left-turn pocket opens beside it. After Phillip the street is still four lanes, but the limit is 50, the buildings are closer and oncoming cars pass in the very next lane.

On Fairway Road South the total width is almost the same and the road feels different. There is no bike lane. A concrete median squeezes to 1.9 m so that a left pocket and a right-turn lane fit beside the two through lanes. The right lane peels into shopping plaza traffic and the sidewalk is a plain 1.5 m strip.

Other arterials have their own look. Victoria Street North has one shared left-turn lane down the middle with opposing arrows. Homer Watson Boulevard is wide, divided and fast. Erb Street East runs three lanes in one direction. South Fischer-Hallman Road is two lanes with gravel shoulders and no curb.

The work is right when a lane never disappears under the player without a taper, when paint, curb, collision and traffic agree to the eye, and when a person who knows the road can name it from an unlabelled frame.

## Behaviour and numbers

### Which segments belong

Take every row whose class contains Arterial and that is physically built. Waterloo gives 277 regional and 47 city rows. Kitchener gives 703, of which 3 are closed. The wishlist also names some roads that Waterloo classes as Major Collector. Add those 22 rows as named continuations: Lexington 12 rows and 2.99 km, Bearinger 6 and 2.15 km, Westmount North 3 and 1.11 km, University East 1 and 0.84 km.

| Part | Rows | Kilometres |
| --- | --- | --- |
| Waterloo arterials | 324 | 73.682 |
| Waterloo named continuations | 22 | 7.085 |
| Kitchener arterials | 703 | 162.163 |
| Total | 324 + 22 + 703 = 1,049 | 242.930 |

Lexington's four-lane part is 1,166 m and the rest has two. Closed rows 21514, 102706 and 104725, on Groh Drive and Stauffer Drive, stay in the ledger with status closed, create no lane and appear on no map.

Roundabout rings on these roads, 31 rows in Waterloo and 48 in Kitchener on the named streets, belong to `roundabouts`. This item supplies the section at the start of each approach and leaves the ring to its owner.

### One section record

Work along each directed road run from the graph. Station is metres from its start. Offset is positive to the right of travel, using the graph's right normal (−b,a) for tangent (a,b). A record covers an interval between two stations. It holds, in order from left to right: outer verge or shoulder, curb profile, pan, cycle part, each lane with its role and direction, median parts, and the same on the far side. Every part has a width, surface, level, source, source date and one of three confidence values: `measured`, `supported` or `estimated`.

Put a knot at every change of part, and otherwise at most 10 m apart on straights and 5 m apart in tapers. Those distances are chosen to follow visible curves without storing repeated values. They are the ledger's spacing only. The road graph resamples its own mesh at 2 m or less. Widths at a knot must sum to the total. Reject the record if the difference exceeds 0.001 m, chosen to catch arithmetic mistakes only.

### Counting lanes

Never copy a municipal number into the through-lane count. Split each direction into through lanes, left pockets, right pockets and a shared centre lane. Decide in this order and stop at the first source that covers the interval:

1. Painted lane lines and arrows on a registered aerial photograph or street-level photograph, with its capture date.
2. Municipal marking traces within 1 m of a lane centre and 15 degrees of its direction. Both limits are chosen to be less than half the narrowest lane and less than a normal turn.
3. Mapped `turn:lanes` on the matched directed way. A lane marked through, or through combined with a turn, is a through lane.
4. The municipal count, through the estimate below. The interval stays `estimated`.

For the estimate let N be the municipal count on a two-way road. In Waterloo use N rounded down to an even number as through lanes, and one possible pocket if N was odd. In Kitchener use T = 2 × floor(min(N,5)/2). N of 2, 3, 4, 5, 6 and 7 gives T of 2, 2, 4, 4, 4 and 4. The rest, N − T, is 0, 1, 0, 1, 2 and 3 candidate turn lanes. They are drawn only within 60 m of a junction, chosen as a typical pocket length, unless marking evidence shows a continuous centre lane. The cap at 4 is chosen because the inspected six-lane rows resolve to four through lanes. Both the one row with N = 9 and the one row with N = 1 need individual evidence. A one-way road uses N in its single direction.

| Road and row | Municipal | Resolved section | Evidence |
| --- | --- | --- | --- |
| Columbia, Westmount to Hagey, 7192 | 4 | 2 + 2 | Paint in the present ground agrees with mapped 4 on 93 of 106 samples |
| Columbia approaching Phillip, 27141 | 4 | 2 + 2 and one eastbound left pocket. The city marks the whole row divided, but the last 235 m or so are not | Paint; mapped 5 on 34 of 58 samples |
| University, Keats Way to Erb, 20563 | 2 | 2 + 2 | Mapped 4 on 51 of 57 samples; pavement is 14.75 m |
| University, Westmount to Keats, 20544 | 6 | 2 + 2 with pockets | Mapped 4 to 6 along the segment. Its limit has no mapped value on about 80 m |
| Fairway South at Wilson, 600416 | 6 | 2 + 2, a left pocket and a right lane on one side | Mapped 4 on one carriageway and 2 beyond the opposite pocket |
| Victoria North, Natchez to Smetana, 10267 | 5 | 2 + 2 and a shared centre lane | Mapped centre lane on 39 of 50 samples |

Through samples every 10 m along the municipal lines, the mapped lane total equals Waterloo's count on 44.81 km and exceeds it on 22.27 km. In Kitchener it equals the count on 77.86 km and is lower on more than 39 km. That difference is expected and is not an error count.

The wishlist allows up to six through lanes. Keep that as a capacity of the data format, three each way. Homer Watson at Conestoga College supports three through lanes in one direction. No row receives a third through lane from its municipal number alone.

### Widths

Use a measured edge to edge width first. Kitchener's `PAVEMENT_WIDTH_M` comes second and a design width last. The Kitchener value is a whole number and does not always describe the whole road. Divide it by the lane count:

- From 2.75 to 5.0 m per lane, both ends included, accept it as `supported`. 553 rows, 124.11 km.
- Below 2.75 m, test it as one carriageway. Divide by floor(N/2). If that gives 2.75 to 5.0 m, treat the value as one side. 45 of the 82 rows pass. Fairway row 104764 is 7 m for 4 lanes, 1.75 m each, and passes as 7 / 2 = 3.5 m. The other 37 are `rejected` and wait for a measurement.
- Above 5.0 m, look for shoulders, parking or a median inside the value. 68 rows, 12.73 km. Do not stretch the lanes.

These limits are chosen. 2.75 m is just above the 2.7 m floor that the Region allows for constrained turn lanes. 5.0 m is wide enough for a curb lane shared with bikes.

Where only a total is known, solve the lanes from what is left:

`lane = (total − 0.30 × outer curbs − median − cycle parts − turn lanes × 3.0) / through lanes`

The 0.30 m is the pan of the standard barrier profile and 3.0 m is the Region's turn lane target. For Victoria row 10267 the total is 19 m, so lane = (19 − 0.60 − 0 − 0 − 3.0) / 4 = 3.85 m. Accept 2.75 to 4.30 m. Above 4.30 m keep the lane at 3.50 m and give the rest to a paved edge outside a solid line. 4.30 m is chosen because a present University Avenue curb lane, near Keats Way, is 4.03 m between its curb and its paint. Below 2.75 m the record fails and the previous section stays.

With no width at all use the road graph's fallback of 3.5 m per through lane, 3.0 m per pocket and 1.5 m per bike lane. A four-lane road with bike lanes is then 4 × 3.5 + 2 × 1.5 = 17.0 m between pans. Mark it `estimated`. Never use a right of way width as pavement.

### Four sections to build first

The first three are read from the present ground at the stated points. Offsets are metres from the drawn centre line.

**Columbia boulevard**, at (−680.70,−363.30), eastbound tangent (0.8973,−0.4415).

| Part | From | To | Width |
| --- | --- | --- | --- |
| Westbound cycle lane | −10.94 | −9.36 | 1.58 |
| Westbound curb lane | −9.36 | −6.04 | 3.32 |
| Westbound inner lane | −6.04 | −2.55 | 3.49 |
| Grass median | −2.55 | 2.30 | 4.85 |
| Eastbound inner lane | 2.30 | 6.10 | 3.80 |
| Eastbound curb lane | 6.10 | 9.30 | 3.20 |
| Eastbound cycle lane | 9.30 | 10.89 | 1.59 |

The total is 1.58 + 3.32 + 3.49 + 4.85 + 3.80 + 3.20 + 1.59 = 21.83 m. The stored street width is 21.84 m and the 0.01 m is rounding. The north curb line has a gap at this point, about 29 m long, so its edge comes from the street outline.

**Columbia town street**, at (390,−884), same direction. The edges are −8.33, −6.74, −3.20, a yellow line at +0.15, 3.35, 6.94 and 8.53 m. The parts are 1.59, 3.54, 3.35, 3.20, 3.59 and 1.59 m, a total of 16.86 m. The street loses 21.83 − 16.86 = 4.97 m. The median is 4.85 m of that.

**Columbia at Phillip**, at (141.65,−761.19), looking along the westbound tangent. From left: eastbound cycle 1.60, curb lane 3.68, inner lane 3.32, left pocket 3.39, yellow line, westbound inner lane 3.21, curb lane 3.28 and cycle 1.59. The rounded parts sum to 20.07 m and the measured total is 20.06 m. There is no median here. It ended about 270 m earlier.

**Where the median ends.** Stations are metres along lane 2, eastbound. Grass runs from about 334 to 1,210 with openings at 790 to 815 and 1,077 to 1,085. Hagey Boulevard takes 1,210 to 1,262. Grass follows to 1,433, then concrete from 1,447 to 1,515 at (−99,−644), beside the ION crossing with its stop bar at 1,515.5. A yellow line starts near 1,556. The Phillip pocket opens near 1,690 and its stop bar is at 1,793.2. The node of rows 27141 and 393 is at about 1,812.

**Fairway at Wilson**, a derived section for the 22 m total in row 600416. From left, eastbound: pan 0.30, two lanes of 3.30, median 1.90. Then westbound: left pocket 3.00, two through lanes of 3.30, right lane 3.30, pan 0.30. The sum is 0.30 + 6.60 + 1.90 + 3.00 + 6.60 + 3.30 + 0.30 = 22.00 m. Upstream of the pocket the median is 1.90 + 3.00 = 4.90 m, which puts the two through carriageways 3.30 + 4.90 + 3.30 = 11.50 m apart between centres. The mapped separation is 11.5 to 12.5 m on 17 of 48 samples and 9.5 to 10.5 m on 15. The lane widths and the split are chosen and stay `estimated` until a photograph confirms them.

### Tapers and lane changes of the road

A measured taper always wins. Municipal rows change number at a street's centre, so never place a lane change there. Put it on the approach, where the pocket opens, or beyond the far crosswalk, where the lane ends.

With no measured taper use length = max(15 m, shift × v / 1.0), where shift is the sideways movement in metres and v the operating speed in m/s. The 1.0 m/s sideways rate is chosen so that a car moves across a 3.5 m lane in 3.5 s. The road graph supplies the 15 m floor.

As an example, the inner eastbound lane centre is at (2.30 + 6.10) / 2 = +4.20 m on the boulevard and (0.15 + 3.35) / 2 = +1.75 m on the town street, a shift of 2.45 m. At 60 km/h, 16.667 m/s, that needs a taper of 40.83 m. At 50 it is 34.03 m. At 15 km/h, 4.167 m/s, the formula gives 10.21 m, so 15 m applies. On Columbia itself the painted line between the ION crossing and Phillip already makes this move, and it wins over the formula. A zero shift gives no taper. Limit any taper to the clear interval between junction ports. If the interval is shorter, record the conflict and keep the painted line that exists.

A dropped lane follows its painted merge. Do not end a through lane at a bare curb. If no evidence shows what happens to the lane, make it a turn-only lane at the junction.

### Medians

Both cities under-report medians. Waterloo leaves the field blank on 9.59 km that is mapped as two carriageways. Kitchener says NO on 23.68 km that is mapped as two carriageways, and YES on 0.46 km that is not. Treat a road as divided when any of these holds: a registered photograph shows a curb or grass between directions, the existing ground plan has a median polygon, or two mapped one-way carriageways of the same road run in opposite directions for at least 30 m with a clear gap of at least 0.6 m after lane widths are removed. The 30 m length is chosen to skip small splitter islands, and 0.6 m to fit two 0.20 m curb tops with a filled gap.

A municipal YES with no other support stays a candidate. A painted median is paint, with no curb and no collision.

Take the surface from evidence. If none exists keep the rule already in `tools/streets.mjs`, measured at the middle of the span: under 0.47 m paint a yellow line, up to 3.8 m use concrete, and above 3.8 m use grass. Columbia's median is 3.91 m of concrete at (−160,−618), because the rule looks at the whole span. Evidence overrides it. Close a median across a junction only where the intersection record has no opening. Keep existing sign, signal and light footings inside the median. If a corrected edge comes within 0.30 m of a footing, stop and report the conflict instead of moving either one.

### Curbs, shoulders and verges

Use the shared barrier curb on urban arterials with paved shoulders or none, with the face at the pan's back edge and the top 0.12 m above the adjoining asphalt. That profile comes from the curb item, which is not built. Today `curbSections` in `src/streets.ts` draws a top 0.145 m above the base ground and a gutter from 0.042 to 0.358 m inside the stored line. Use both faces on a raised median. In Kitchener `GRAVEL` means a rural edge: paved surface, any paved shoulder, gravel and ditch, with no curb. That is 84 rows and 39.95 km. `PARTIALLY GRAVEL` applies per side and needs evidence for which. Do not add a curb to a gravel row because it has a sidewalk. Fairway rows 22442, 22448 and 22419 have a sidewalk set back behind a gravel verge.

Keep driveway drops, ramps, bus pads and catch basins from their owners. Send the curb service the changed edge and accept back the fitted one.

### Bike facilities

Join Kitchener by `ROADSEGMENTID`. Join Waterloo by direction, side and overlap of at least 80 percent of the shorter line, chosen to survive small vertex differences. Skip any status that is not active. Keep these types apart because each changes the section:

| Type | Place in the section |
| --- | --- |
| Conventional lane | Between curb lane and pan, 1.5 m when no width is given |
| Separated or buffered lane | Same level, with the buffer as its own part |
| Raised cycle track | Behind the curb, at sidewalk level or between |
| Paved shoulder | Outside the edge line on a road with no curb |
| Boulevard path | Beyond the verge, outside the carriageway |
| Signed or marked shared route | No width |

Waterloo's arterial names carry 89.19 km of conventional lane, 8.86 km of raised track, 4.30 km of separated lane and 4.24 km of paved shoulder, counted per direction. Kitchener's joined rows give 57.37 km of lane, 35.52 km of paved shoulder, 8.50 km separated, 2.69 km of cycle track and 71.99 km of boulevard path. A boulevard path never narrows the traffic lanes. Two sources that disagree on type stay in conflict and keep the present paint.

### Speed limits

The wishlist expects 50 to 70 km/h. The data is wider. Kitchener has 77 arterial rows at 40, 477 at 50, 98 at 60, 35 at 70 and 16 at 80. Waterloo has 40, 50 and 60, and three rows with none. Keep the real values.

A limit is `measured` with a dated sign photograph or an enacted schedule entry in force. It is `supported` when the municipal record and the mapped value agree and no later decision covers the interval. Otherwise it is `conflict` and publishes no posted value. Sampled agreement is 63.32 km in Waterloo and 104.78 km in Kitchener. Convert by dividing by 3.6. 40, 50, 60, 70 and 80 km/h give 11.111, 13.889, 16.667, 19.444 and 22.222 m/s.

Traffic uses an operating speed. On a `supported` or `measured` interval it equals the limit, reduced by the present bend rule and by the driver rules of `traffic-driver-ai`. Today each driver also multiplies the lane speed by a random `ratio` from 0.822 to 1.042. Keep that until `traffic-driver-ai` replaces it. On a `conflict` interval in play it stays at today's value. For a new road outside the present map use the lowest positive candidate.

| Present lanes | Today | Record | Result |
| --- | --- | --- | --- |
| Columbia 0 to 3, west of Phillip | 14.0 m/s | 60 supported | 16.667 m/s |
| Columbia 0 to 3, Phillip to Hazel | 14.0 m/s | 50 supported | 13.889 m/s |
| University, Westmount to Erb, except the next line | 12.4 m/s | 60 supported | 16.667 m/s |
| University, about 80 m of row 20544 north of Keats | 12.4 m/s | 60 municipal, no mapped value | 12.4 m/s, conflict |
| University, Albert to about 120 m past Phillip | 12.4 m/s | 50 municipal, 60 mapped | 12.4 m/s, conflict |
| University, the rest | 12.4 m/s | 50 supported | 13.889 m/s |
| Westmount, Columbia to University | 14.5 m/s | 60 supported | 16.667 m/s |
| Westmount, last 78 m or so before University | 14.5 m/s | 50 municipal, 60 mapped | 14.5 m/s, conflict |
| Westmount, south of University | 14.5 m/s | 50 supported | 13.889 m/s |
| Erb, 34 to 37, Caroline to University | 12.65 m/s | 50 supported | 13.889 m/s |
| Erb, 34 to 37, west of University | 12.65 m/s | 60 supported | 16.667 m/s |
| Caroline, 38 to 40 | 11.18 m/s | 50 supported | 13.889 m/s |

Start a lower operating limit at the last stop bar before the boundary, or at the boundary if there is none. The posted value still changes at the boundary. This is needed because the present car controller lags its target. In an offline copy of `Lane` and `Traffic`, with a limit that fell at the Phillip node, a car crossed the node at 14.38 m/s, not 13.889. With the fall at the stop bar, 18.5 m earlier, it crossed at 13.892.

`Lane` derives spacing from speed. Its base entry interval is `volume / speed`, multiplied by a random factor and divided by demand. Raising Columbia from 14 to 16.667 m/s would shorten the base from 96 / 14 = 6.857 s to 5.760 s and add cars. Traffic volume belongs to `traffic-population-mix`. Until that exists keep the interval by scaling volume with the speed at the entry point. Lanes 2 and 3 enter at 60, 96 × 16.667 / 14 = 114.286 m. Lanes 0 and 1 enter at 50, 96 × 13.889 / 14 = 95.238 m. Both give 6.857 s. Use the scaled volume for new entries only. The same number also sets how far apart the first cars stand, `volume / demand`, so keep 96 there or the street starts with fewer cars. Choose the volume class from the original line speed, not from the new one.

### Dates and works

Each record has a source date and may have `from` and `to` dates. One approved release is active at a time. It is based on the newest finished road. A project that is only planned or under construction is a `candidate` and never changes the active road by itself, even when the game clock passes its date. This is chosen because announced dates move.

- Fischer-Hallman from Rosenberg Way to Plains stays two lanes in the active release. Store the four-lane section as a candidate. OpenStreetMap already shows four divided lanes for the short row 602991, so check that row separately by photograph.
- Columbia keeps its present lanes. Store the 2028 cycling design as a candidate with no geometry until drawings are available. The winter 2027 closure goes to `construction-signs-and-flaggers`.
- The April 2026 limits on Fairway and Homer Watson have no published values in the sources above. Mark every interval that could be affected as `conflict` until a sign photograph or the amended schedule is read. Do not guess a value.

### Assembly order

For one edit: read the graph revision, decide lanes and widths, solve the section knots, check them, stage curbs, sidewalks, junction ties and paint against the same revision, then stage the road parts and commit once. The player sees the old road until every owner accepts and then sees the whole new one. The whole edit has 45 seconds of active time, the deadline in the road graph's specification. `stageArterial` must own this timer and count feature updates. Paused time does not count. The streamer's own 45 second limit is a wall clock timeout on each read and does not pause. If it passes, or any owner refuses, everything rolls back and one failure event is sent.

A committed edit never lands under a moving body without a check. If a player, resident or vehicle is supported within 5 m of a changed height or edge, wait until it has gone or until the page unloads. The 5 m is chosen to exceed a car's length from its centre. This wait does not use up the 45 seconds.

## States and edge cases

A segment is `surveyed`, `resolved`, `staged`, `active`, `conflict`, `closed` or `failed`. An active segment that fails a later edit stays active on its old revision.

- **No aerial answer.** Trees, trucks and shadow hide lane lines. Use the next source, mark only that interval estimated, and never fill it from the opposite direction.
- **Late result.** Every request carries a revision and an abort signal. A late or cancelled result is dropped and sends no events.
- **Lost page or bad bytes.** Check the length and SHA-256 before use. On failure keep the present section, retry once after 2 seconds of active time, then report. Two seconds is chosen to outlast a short network fault. The present streamer does not retry a bad digest, and one failed provider fails its whole area and holds the player back. So load arterial records in this item's own loader and never as a streaming provider. The drawn road is already in the ground owner's page, so a lost record costs facts and not the surface.
- **Mismatched neighbours.** Two rows may disagree at the node where they meet. Solve the shared knot once from the approach evidence and give both rows the same widths there.
- **City boundary.** King Street, University Avenue, Bridge Street, Westmount, Fischer-Hallman, Ira Needles and others cross the city line. Duplicate records are one road. Keep both IDs, keep one surface and show no seam. Fairway, King East and others leave Kitchener. End their data at the boundary with a continuation port and no invented curb across the road.
- **Unmatched mapping.** 1,286 of 16,224 Kitchener samples and 14 of 7,368 in Waterloo have no mapped partner, mostly along Trussler Road. Use municipal evidence there and mark it.
- **One-way roads.** Bridgeport, Erb and Caroline have three or four lanes one way. Do not draw a yellow centre line. Queens Boulevard has one-way halves around green space. They are separate carriageways.
- **Lane count without paint.** Bridgeport row 405 has 3 lanes in the city record and three on mapped way 23156789, while the present game paints one divider at +1.74 m across 10.62 m, making two lanes of 5.50 and 5.13 m with rounding. Three lanes would be 10.62 / 3 = 3.54 m each. Correct it when a photograph confirms the two dividers.
- **Parked cars, buses and stopped traffic.** They affect use, not the section. A lane used for peak parking stays a lane.
- **Snow, water and wear.** They hide paint and leave the record unchanged. Keep wear history keys when a line moves by less than 0.05 m, chosen as half a line width. Otherwise the old paint retires through the marking owner.
- **Player or prop in the way.** No edit moves a building, tree, pole or sign. A clash rejects the edit and names both owners.
- **Guidance and saves.** Repack changed navigation edges with the road. The game saves no car position today. Traffic is made again on every load, and the motorcycle returns to its bay. A release can still move a road under the few saved player positions, such as an unfinished household delivery. Those pass through `Session.supported`, which finds supported ground. If `save-state` later stores a car, put it on the nearest lane centre within 6 m in its direction, otherwise leave it and let navigation recover it. The 6 m is chosen to exceed half the 7.52 m Westmount median plus half a lane. An edit made with `stageArterial` during play lasts for that session. Only a packed release survives a reload.
- **Failure at startup.** The feature host has no optional features. If any `setup` throws or rejects, every feature stops and the map start fails. So `setup` must not wait for ledger files. It returns the service at once, reports itself not ready, and turns a failed release file into one `arterialFailed` event with every query empty. An exception in `update` releases this feature and everything that requires it, so catch loader errors before they reach it.
- **Shutdown.** Cancel staging, release handles and remove listeners. Calling stop twice does nothing the second time.

## Interfaces

Put runtime code in `src/things/arterial-roads/`, survey and packing tools in `tools/things/arterial-roads/` and the packed ledger in `public/assets/things/arterial-roads/`. Follow the feature module contract with `setup(ctx)` in `thing.ts`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`. The host lets a feature read only the IDs in its `requires` list, and an ID that is not installed stops the start with an error. This item owns the arterial section ledger and its evidence. It owns no mesh, texture, paint, curb profile, signal or movement rule.

### Service

Provide `ArterialRoads`:

- `arterialInfo()` gives release, revision, counts, coverage, source dates and conflict totals.
- `arterialsIn(bounds, revision)` gives each segment once in ID order with name, city, owner, class, status and aliases.
- `arterialSection(id, station, revision)` gives the ordered parts, widths, levels, sources and confidence. A station outside the run gives nothing.
- `arterialLimit(id, station, revision)` gives posted, operating, state, source and dates. Posted is null in conflict.
- `arterialWorks(id, instant)` gives candidates and dated works.
- `stageArterial(base, parts, signal)` returns `commit` and `cancel`. It is the only way for a corridor item to change a section. An unknown ID or part kind, or an old base revision, is an error and changes nothing.
- `arterialReady(keys, revision)`, `arterialChanged` and `arterialFailed` carry revision, generation, IDs, bounds and reason. A new listener gets the current state once. Send events after the commit, from a copied listener list, so a slow or throwing listener cannot hold or undo it.

Reject nonfinite numbers, reversed bounds and unknown revisions. Results are frozen objects.

### What it uses

None of the first four services below exists at base e18b1ca4. Neither do `curbs-and-gutters` nor `city-terrain-elevation`. Their names here come from their specifications. Ground surfaces, navigation, world streaming, junction control, placement data and the capture harness are built.

- `road-network-geometry`: `roadInfo`, `roadRegion`, `roadSection`, `roadLanes`, `roadJunction`, `roadReady` and `roadChanged` for runs and lanes. Send corrections through `stageRoad` with the replaced IDs. Do not build a second graph.
- `lane-and-road-markings`: `lanePaint` and `markingsIn` as evidence, `stageMarkings` for complete directional runs. Dividers, yellow lines and the shared centre lane keep that item's sizes and 70 km/h rule.
- `intersection-layouts`: `approachAt` for ports, pockets, queue limits and median gaps. Return corridor sections and bay corrections through `stageIntersection`.
- `sidewalks`: `sidewalkRuns` and `sidewalkSection` for the paired sides, `stageSidewalkEdit` when an outer edge moves.
- Through those items, [curbs](curbs-and-gutters.md) `stageCurbEdit`, [ground surfaces](ground-surfaces.md) `stageGround`, [navigation](navigation.md) `change`, and [world streaming](world-streaming.md) pages. Today `stageGround` changes surface blends on known runs and cannot move an edge. Navigation `change` sets limits and closures and cannot add or remove a lane. A new lane layout needs both packs rebuilt, so moving geometry arrives as a packed release until the road graph provides `stageRoad`.

If a service is not built yet, use the same adapter as the road graph over `Campus.streets`, `streetPlan` and `drives`, and mark the result provisional. Do not copy its code. Choose the adapter when the feature list is assembled, because `ctx.get` cannot ask whether a feature exists. Adapters answer reads. `stageArterial` over an adapter refuses any part it cannot commit in every owner.

### What others take from it

| Consumer | Hook |
| --- | --- |
| `university-avenue-corridor`, `weber-street-corridor`, `ottawa-street-corridor`, `victoria-street-kitchener` | All sections, pockets and shared centre lanes. They return surveyed parts through `stageArterial` |
| `fairway-road-corridor`, `homer-watson-boulevard`, `fischer-hallman-road` | The same, plus dated candidates and limit conflicts |
| `uptown-king-street`, `downtown-kitchener-king-street`, `king-street-east-kitchener` | Section ties at each end. Their own spans replace this ledger by ID |
| `bike-lanes-and-cycle-tracks` | Type, side, width, level and buffer for each interval. It returns separator and colour detail |
| `event-oktoberfest-parade` | Closure stations on Weber Street from the city line to Bridgeport Road, with detour lanes and widths |
| `rules-of-the-road`, `regulatory-signs`, `traffic-driver-ai` | Posted and operating limit with evidence. No sign is placed by this item |
| `medians-and-islands`, `roundabouts` | Median edges and approach sections. They own planting, noses and rings |
| `traffic-population-mix`, `street-lights`, `ambience-director` | Lane counts, median positions and the arterial class by ID in place of name matching |

### Existing code to change

- `src/streets-data.ts`: add an optional `limits?: [station, metres per second][]` to `Drive`, written by the map build from the approved release. When it is missing use `speed`, so old data still works. `src/main.ts` creates `Traffic`, and every `Lane`, before the feature host starts. `Lane` therefore cannot ask `ArterialRoads` or wait for a page.
- `src/traffic.ts`, class `Lane`: fill `speeds` from `limits` for each segment, and keep the bend rule and backward braking pass. Keep the volume rule described above in the constructor and in both places that set `entering`. Keep the numeric lane IDs.
- These also read `drives` or the lanes made from them: `src/main.ts`, `src/shift.ts`, `src/fleet-world.ts`, `src/fleet-route.ts`, `src/districts.ts`, `src/data.ts`, and under `src/things` `navigation`, `junction-control-and-signal-timing`, `world-streaming/local.ts` and `physics-and-ragdoll/lane.ts`. Run the tests for traffic, streets, streets-uptown, streets-trees, fleet-route, albert-university, albert-separator, columbia-corner, phillip-exit, free-roam, junction control and world streaming after the change, and the tests beside the navigation and junction tools.
- `tools/streets.mjs` sets each road's `speed`, builds `drives` and owns the median rule. `tests/streets.test.mjs` compares the ends of rebuilt lanes with stored lanes, so moved ends need new stored data in the same change.
- `tools/things/navigation/lanes.mjs` writes `speeds` into the route pack, and `municipal.mjs` with `roads.json` already holds Waterloo rows with lanes, flow, median and speed. Join to those IDs instead of matching again. Rebuild the navigation, junction control and world streaming packs after any change to lanes, stops or limits.
- `tools/streets-detail.mjs` places lights and signs in medians from `streetPlan.patches`. Keep those polygons and their order, because row indices are used by paint and signs.
- `tools/streets-profile.mjs`, `tools/streets-drives.mjs`, `tools/streets-source.mjs`, `tools/streets-approaches.mjs`, `tools/streets-crossings.mjs` and `tools/map.mjs` hold hand corrections. Import each correction as evidence with its line, then retire it only on intervals this item has resolved.
- `tools/world/geography.mjs` matches the words Arterial and Collector. Keep its output and add the ledger ID.

## Coverage

Count by city, road, segment and side. A segment is complete when lanes, median, both edges, limit state and bike state each have a source and confidence. A `conflict` or `estimated` value is complete only if it names what evidence is missing.

**Present play area.** 42 Waterloo segments have 8,835 m inside the play boundary, across 44 tiles of 256 m: University 2,467 m, Westmount North 2,304, Columbia 2,263, Erb West 1,331, Caroline North 358, Westmount South 63, Bridgeport West 36 and Caroline South 15. (Rounding adds 2.) No Kitchener arterial lies inside.

**Waterloo by lane count** in kilometres: 2 lanes 20.80, 3 lanes 6.66, 4 lanes 40.19, 5 lanes 5.85 and 6 lanes 0.19. The longest are University 13.55, Erb 7.86, Columbia 7.54 and Weber 6.72.

**Kitchener by lane count** in rows and kilometres: 1 lane 1 and 0.04, 2 lanes 183 and 49.14, 3 lanes 138 and 26.64, 4 lanes 218 and 44.92, 5 lanes 122 and 31.51, 6 lanes 38 and 9.51, 7 lanes 2 and 0.32, 9 lanes 1 and 0.10. The rows sum to 703. The longest roads are Victoria 12.12, Ottawa 11.85, Fischer-Hallman 11.17 and King 11.13. Every smaller arterial name is included too.

Across both cities the arterials touch 1,054 tiles. The busiest is tile 18_5 with 815 m. The milestones cover 100 percent of the ledger offline. In the running game they cover every segment inside the loaded boundary.

## Art direction

From the driver's seat the median curb should read as a continuous light concrete line, with grass above and dark asphalt below. The bike lane line is thinner than the lane it borders. Lane dividers have the shared 3 m stroke and 6 m gap.

Use the material library's asphalt, concrete, lawn and gravel with their existing scale and wear. Asphalt in a pocket is the same surface as the through lane, with no colour change at its edge. Wheel tracks follow resolved lane centres and move with them through a taper. Do not add decals, name signs or labels. Compare grain and line width with the installed Ring Road.

This item submits no draws and stores no textures. Its shapes go into the ground owner's page. That page allows 65,536 triangles, 3 submissions and no private textures for each tile, counted as additions over the terrain and curbs they replace. The curb item asks for 32,768, markings for 16,384 and intersections for 16,384, which is already 65,536. So arterial strips have no spare share. They must take the place of the present road triangles and add no more than those free, or the ground owner must agree a new split first.

The worst tile has 815.33 m of centreline. The road graph samples at most 2 m apart, so that is 408 intervals. With 14 strips across and 2 triangles each it is 408 × 14 × 2 = 11,424 triangles, 17.4 percent of the page. This is a calculation for straight strips and not a measured mesh. Curves and junction cuts can add more. The shared surface arrays stay at 6,991,040 bytes in ASTC 4 × 4 or BC7.

One packed record page is at most 64 KiB decoded, a chosen limit. At 5 m spacing the worst tile needs 164 knots. At a chosen 384 bytes each that is 62,976 bytes, which fits 65,536. The record size must be checked against the real encoder in Milestone 1. The streamer can stage 36 + 36 = 72 pages at most, so the records can take 72 × 65,536 = 4,718,592 bytes, 4.5 MiB. The loader reads at most 2 records at once, chosen so that it does not compete with the streamer's 6. The full two-city ledger stays out of runtime memory.

At a distance keep the median silhouette, the curb line and the lane count. A far page may merge flat strips of the same surface only if the pixel comparison in the checks passes. Never drop a median or merge a bike lane into a traffic lane.

## Milestones

```json
[
  {
    "title": "Resolve and build the two halves of Columbia Street",
    "goal": "Publish the section ledger tools and service, correct Columbia from Westmount to Hazel including the median end, Phillip pocket and taper in the packed map, and show it beside an isolated Fairway section."
  },
  {
    "title": "Correct every arterial on the playable map and its limits",
    "goal": "Resolve all 42 playable segments with lanes, medians, curbs, bike facilities and dated limits, bake limits by station into the lanes, repack navigation, and prove atomic edits, conflicts, failure and recovery."
  },
  {
    "title": "Complete the arterials of both cities and every consumer hook",
    "goal": "Resolve all 1,049 segments with their boundary ties, rural edges, centre turn lanes and candidates, finish the consumer hooks, and verify remote sections, streaming, driving and budgets."
  }
]
```

## Acceptance checks

### Shared setup

The capture harness, streamer, ground owner, navigation and traffic exist today. The checker, the ledger, this service and the four road services do not. The road services must be installed before Milestone 1 can pass. Until then only checks 3 and 8 can run, with offline fixtures.

Milestone 1 delivers `node tools/things/arterial-roads/check.mjs --through N --out DIR` and an adapter passed to `registerCapture`. The harness installs that API only on localhost with `?qa` and its own prime script. Later milestones extend N. It runs on Ralph and writes lossless images, inputs, revisions, digests and counters to an existing directory outside the source. The adapter offers inspect, fixture, stage, fault, advance and mode. None of it is reachable in ordinary play. Any missing assertion, failed asset or browser error fails the run, except a fault that the check injects.

Use a fresh headless Chrome Metal context, 960 × 540 pixels, scale 1. Pass [the capture harness](../../src/things/capture-harness/browser.mjs) `when` 2026-10-06T13:00:00-04:00, sky Clear, seed 713, the feet position with yaw and pitch, and the wait gate `arterial-roads/ready`. Its `settle` freezes the game, clears input, loads tiles within 410 m, prepares fixtures and drains requests. Replacing `Date.now` alone does not set the game's time. Hold traffic, residents and signals at the seeded snapshot unless the check moves them. "At 3 s" means after 180 explicit steps of 1/60 s.

The feet positions are on road surface code 5 in the present ground, inside the play boundary and clear of fixed barriers. That was computed offline. Nobody has rendered these views, so first confirm that no car, pole or tree blocks each one. If one is blocked, clear seeded vehicles only and record it. If the graded surface changes, keep the plan position and report the height difference.

Chase views copy the normal camera's whole transform, vertical field 55 degrees. Its boom is 4.85 m at pitch 0.22 rad, raised 1.38 m, which puts the eye 4.733 m behind and 2.438 m above the feet. The lens then looks at the player, so it tilts down only about 0.106 rad. Wide is a separate harness camera, and those use 56 degrees. Coordinates are east, up and south in metres.

| View | Feet | Yaw | Recording eye |
| --- | --- | --- | --- |
| Boulevard | −678.779, 15.342, −359.397 | −1.113515 | −683.026, 17.780, −357.307 |
| Return | −682.598, 15.417, −367.158 | 2.028077 | −678.352, 17.856, −369.248 |
| Pocket | 105.846, 7.216, −742.593 | −1.132546 | 101.560, 9.654, −740.584 |
| Town | 392.268, 10.740, −879.376 | −1.114789 | 388.018, 13.179, −877.292 |
| Curve | 214.828, −1.518, 183.519 | 2.777443 | 216.514, 0.921, 179.096 |
| Keats | 96.893, 1.966, 1078.703 | −2.459182 | 93.908, 4.405, 1075.029 |
| Wide | Boulevard | Boulevard | −680.700, 63.519, −339.300 |

Wide looks down at (−680.700,15.519,−363.300) from 48 m up and 24 m south, a pitch of atan(48/24) = 1.107149 rad. Each check starts with its named views at one-second intervals from 0 s.

1. **Milestone 1, the boulevard.** The median and paint are drawn today. This milestone delivers the record and the resolved edges. Use Boulevard, Return and Wide. At 3 s inspect the section at (−680.70,−363.30). Expect 7 parts in the order and widths of the Columbia boulevard table, each within 0.05 m, chosen to exceed the rounding of the stored lines. Expect a sum of 21.83 m within 0.05 m. Both median curb tops stand at the height the installed curb owner declares, within 0.005 m. That is 0.12 m above asphalt with the new barrier profile. The median surface is grass and no yellow line lies on it. In the images a grass strip separates the directions, the bike lane is outside the solid white line and no edge floats or clips.

2. **Milestone 1, the change at Phillip.** The lanes and pocket paint exist today. This milestone delivers the section record along them. Use Pocket and Town. At 2 s inspect (141.65,−761.19). Expect 7 parts with one left pocket of 3.39 m, no median, and a total of 20.06 m within 0.05 m. At 3 s inspect (390,−884). Expect 6 parts, no median and 16.86 m. Follow lane 2 from station 870 to 2,060 in 1 m steps. The median part becomes concrete near 1,447 and ends within 5 m of station 1,515. The lane centre never leaves asphalt or crosses a raised curb. Measured from the street's centre line, it moves sideways by no more than 1 m in 16.667 m of travel plus 0.05 m, unless the painted line does. Edge case: ask for the section at the node of rows 27141 and 393, (167.64,−773.58). Both rows return the same widths there. The municipal value stays 4 on both sides of the pocket.

3. **Milestone 1, the counting and width rules.** The solver is new and runs offline. Run it on fixtures at 4 s. Kitchener N of 2 to 7 gives T of 2, 2, 4, 4, 4 and 4. A 7 m, 4-lane undivided row is rejected at 1.75 m. The same row as one carriageway passes at 3.5 m. Values of exactly 2.75 and 5.0 m per lane pass, and 2.749 and 5.001 do not. Row 10267 gives a 3.85 m lane. A 2.45 m shift gives tapers of 40.83 m at 60 km/h, 34.03 at 50 and 15 at 15. With no evidence, median spans of 0.46, 3.80 and 3.81 m give paint, concrete and grass. A record with parts that sum to 0.002 m less than its total is refused. A nonfinite station and a station 1 m beyond the end return no section.

4. **Milestone 1, Columbia against Fairway.** No isolated road scene exists today. This milestone delivers one as a fixture. Build two 120 m straight strips through the production compiler, each with travel toward local −z and its table widths. Call them Pair A for the boulevard and Pair B for Fairway at Wilson. Use a crossfall of 2 percent down from the median. In Pair B stand in the outer through lane at offset (4.10 + 7.40) / 2 = 5.75 m. The median's right edge is at −2.20 m, so the feet are (5.75 + 2.20) × 0.02 = 0.159 m below it. Record from (5.750, 2.279, 4.733) with yaw 0. In Pair A stand at offset 4.20 m, (4.20 − 2.30) × 0.02 = 0.038 m below, and record from (4.200, 2.400, 4.733). Expect totals of 21.83 and 22.00 m. Pair A has two lanes, a bike lane and a 4.85 m grass median. Pair B has a left pocket, two through lanes, a right lane, no bike lane and a 1.90 m concrete median. Show both images without names to someone who has read the Player experience section. They must assign both correctly. This scene never appears in play.

5. **Milestone 2, every playable segment.** The roads are drawn today and have no segment records. This milestone delivers the 42 records. Use Curve, Keats and Wide. At 3 s list all 42 segments and compare them with the ledger: 8,835 m within 1 m, each with lanes, median, two edges, limit and bike state. At (97.475,1078.230) on row 20563 expect four lanes across 14.75 m, average 14.75 / 4 = 3.69 m, though the city record says 2. Two lanes would be 7.38 m each and fail the 5.0 m limit. At (177.735,297.470) on row 5938 expect a 6.10 m grass median, though the city's median field is blank. At (−661.134,97.421) on Westmount expect 7.52 m. Allow 0.05 m on each. Edge case: Bridgeport row 405 at (1385.910,291.312) must show three lanes of 3.54 m, or remain two with a named missing photograph. It must not show three without evidence. Check that no existing pole, sign or signal footing changed position.

6. **Milestone 2, limits and traffic.** Today every segment of lane 2 starts from one speed, 14 m/s. This milestone delivers `Drive.limits`. At 3 s in Boulevard read the limits. Row 7192 gives 60 supported and row 393 gives 50 supported. Row 7291 has 50 against 60, so it gives no posted value and an operating speed of 12.4 m/s. Isolate one car on lane 2 with no obstacles, green signals, the ION crossing clear and the bend rule active. Set its random `ratio` to 1. Start it at the operating speed at station 400 m, (−1100.026,−152.249), and time it to station 900 m. Expect 500 / 16.667 = 30.0 s, compared with 500 / 14 = 35.7 s at today's speed, within one 1/60 s step at each end. Then send it through Phillip. The limit falls at the stop bar, station 1,793.2. The entries in `speeds` before it must imply no more than 2.9 m/s². The car itself must pass station 1,811.75 at 13.95 m/s or less and never brake harder than 5.12 m/s², the controller's clamp. An offline run gave 13.892 m/s and 4.45 m/s². Confirm that new entries keep a base interval of 6.857 s on lanes 0 and 2. Edge case: lane 10 at station 1,770.7, (384.5,−176.4), is held to about 11.85 m/s by its bend even when a fixture limit there is 60 km/h.

7. **Milestone 2, edits that fail.** No service can stage a road edit today. The road graph and its owners must be installed. This milestone delivers `stageArterial`, its active timer and the fault fixtures. In Boulevard stage a 0.20 m wider median across the tile border at x = −768 at 3 s. Hold the sidewalk owner. At 44.999 s of active time it is still pending with the old road visible. At 45 s it fails once with full rollback. Repeat with a 10 s pause and expect the same active time. Cancel a second attempt after 1 s, then deliver its late result and expect no change. Corrupt one arterial record page and expect one retry after 2 s, one failure event, the old section, and the player still able to move. Place a car 4.9 m from the changed curb and expect the commit to wait. Move it to 5.1 m and expect the commit. After a successful edit the paint, curb, collision, navigation and sidewalk all report one revision. Reload during a second staging and expect the packed release, with neither edit present, because session edits are not saved. Reject a release file at startup and expect the map and every other feature to start. Call the instance's teardown twice and expect no leaked handle or listener. Start a new run with `when` 2028-01-01T13:00:00-05:00 and expect no candidate to have become active.

8. **Milestone 3, both cities.** No ledger exists today and nothing outside the play boundary is drawn. This milestone delivers both offline. Use Boulevard and Wide at 0 and 1 s. At 2 s run the whole ledger in both row orders and require the same digest. Expect 324 + 22 + 703 = 1,049 rows and 242.930 km within 0.01 km, with 700 active and 3 closed in Kitchener. Every row has a state, and every estimated or conflicting value names its missing evidence. Compare the width classes: 553 + 82 + 68 = 703 rows. Then render isolated sections through the production compiler, each from the chase view in the right through lane and from 48 m above:

   - Victoria row 10267: 2 + 2 lanes around one shared centre lane with paired yellow lines and opposing arrows, 19 m.
   - Homer Watson way 469245194: two left lanes and three through lanes on one carriageway, the last shared with right turns.
   - Fischer-Hallman row 21651: two lanes, paved and gravel shoulders, no curb. The four-lane version is available only as a candidate. Mapping shows four lanes on its first 45 m, so that piece stays estimated.
   - Erb Street East row 10570: three lanes one way with no yellow centre line.
   - Lexington row 1843: four lanes, included although it is a collector. Its 50 km/h has no mapped sample to agree with, so no posted value is published.
   - Edge case, the closed Groh Drive row 21514: present in the ledger, no lane, no map line.

9. **Milestone 3, seams and hooks.** Walk every city line crossing and every pair of adjacent rows in the offline ledger. Shared knots agree within 0.001 m in width and height, and one physical road has one surface with both IDs. Check that a section past the Kitchener boundary on Fairway ends in a continuation port. Exercise every consumer row in the Interfaces table with a small fixture. Each receives its fields, and each corridor item can replace its own span by ID without changing a neighbour. Start a second run whose feature list has the adapter in place of the markings service. Expect the map to start, reads marked provisional, and `stageArterial` to refuse a paint change. No corridor item exists yet, so list each unbuilt consumer with its offline evidence.

10. **Milestone 3, streaming and driving.** Cars, streaming and this road exist today. This milestone adds the arterial records. With the ordinary controls, drive from Westmount to Hazel on Columbia at up to 60 km/h, turn round and return. Then move a separate harness camera over the 44 tiles. No page appears unfinished within 128 m ahead of the car, chosen as 7.7 s at 60 km/h. No car jumps, no wheel drops through a median and lane choice at Phillip stays correct. Read `stats()` for the streamer's peaks. Expect at most 72 staged pages, 6 fetches and 2 decodes, and from this item's loader 2 fetches and 64 KiB per record. After leaving the area and draining, memory and listeners return to their starting counts.

11. **Every milestone, full and reduced detail.** The ground owner has both modes today. For the views delivered so far, freeze each frame and record it once with all ground pages at full detail and once in automatic mode. Repeat in reverse order. Compare colour, depth and owner masks at the same pixels. The median, curb and lane silhouettes must be identical, and no lit RGB channel may differ by more than 2 of 255, the limit used by the ground owner. A visible pop, missing line or changed curb fails. Log at least one page whose submitted triangles really fell, to show that the reduced mode ran.

12. **Every milestone, speed.** No baseline for these views exists. Record one on Ralph before the first change. Measure the new release and the previous one in two fresh contexts with the same frozen scene, because a release cannot be swapped in place. The harness replaces `performance.now` with frozen time, so save the native function before its prime script runs and time with that. Draw 5 warm frames, then time 20 from just before `walk.render` to the end of a synchronous read of pixel (480,270). Sort and take rank 10 as the median and rank 19 as p95. Read draw calls and triangles straight after the render. Make three pairs and reverse the order of the second. The median paired increase may be at most 0.5 ms and the p95 increase at most 1 ms. Both are chosen, not measured, to leave the remaining surface budget to paint, curbs and junctions. This item may add no draw call and no texture memory. Its strips stay at or below 11,424 triangles in any tile, and the ground owner's combined count stays within 65,536. If curves need more, report the count and agree a new share before raising it.

## Out of scope

The road graph owns run identity, levels and routing. Markings, crosswalks, curbs, sidewalks, junction layouts and signals keep their own shapes, sizes and rules. Medians and islands owns noses, planting and joints. Roundabouts owns the rings. Bike lanes and cycle tracks owns separators, colour and symbols. Bus stops, parking, driveways, bridges, lights, signs, wear, snow and traffic calming belong to their items. Collector, local and rural edge roads, highways and ramps are separate, apart from the 22 named Waterloo rows above. The corridor items own buildings, detailed surveys and street character. Driver behaviour, traffic volume, fines and work zone equipment are not decided here.
