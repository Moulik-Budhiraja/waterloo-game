# Collector streets

## Summary

Waterloo and Kitchener have 1,766 open collector segments, 293 km in all, and each one gets its real width, its real paint or lack of paint, and its real edge use. Eight collectors in the current map have stretches drawn at a guessed 7.8 m today. Seven take the width seen on the city's spring 2026 aerial image instead, and Old Post Crossing takes a class default. About half of Kitchener's collector length has no centre line and stays bare. Keats Way gets its centre turn band, its bike lanes and the concrete refuge in front of the school. Buses run at their timetable minutes, and school traffic gathers in short windows around the bells. Collectors start in better repair than local streets, because Waterloo plans their repair at a pavement score of 55 instead of 50.

This item is a set of street records and a service. The road, ground, curb, sidewalk and marking items draw everything the player sees. Those items are specified but not built. No check in this document has been run.

## References

All sources were read on 24 December 2026. Counts are my own sums over the returned rows.

### Street data

- [City of Waterloo Roads](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), edited 6 May 2022, 3,475 rows. It holds 135 major and 482 minor collector rows. Take the class, lanes, speed, median flag and endpoints. It has no traffic counts or widths.
- [City of Kitchener Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), edited 14 December 2026. It holds 1,158 collector rows and 185,430 m. Of those, 1,149 are active, 7 are registered and 2 are closed. Take pavement width, right of way, lanes, speed, direction, bus flag, traffic count and measured speed.
- [City of Kitchener Traffic Markings](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Markings/FeatureServer/0), active rows. I sampled the active collectors every 10 m and looked for a centre line within 8 m. The totals are under Coverage. Take the painted intervals and the bare intervals.
- Kitchener's [Cycling Infrastructure](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Cycling_Infrastructure/FeatureServer/0), edited 14 December 2026, and Waterloo's [Cycling Infrastructure](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/CyclingInfrastructure/FeatureServer/0), edited 22 July 2025. Take the type and side. Kitchener lists 454 of its 461 collector bike lane records at 1.5 m and 7 at 1.75 m.
- Kitchener's [Parking On Street](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Parking_On_Street/FeatureServer/0), [Traffic Calming](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Calming/FeatureServer/0) and [Crosswalks](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Crosswalks/FeatureServer/1). Only 8 of 156 parking zones and 291 of 425 calming records lie on collectors.

### What the streets look like

The City of Waterloo's [aerial archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, was flown in spring 2026 at 0.10 m per pixel. I read the widths below by eye from exports not registered to the game map. Each has an error of 0.3 m, which is three source pixels.

- [Shakespeare Drive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536533.7,4812337.4,536573.7,4812377.4&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image): 9.1 m between curbs, no paint, one sidewalk on the north behind a row of trees, and about six cracks across the road in 40 m.
- [Keats Way at the school](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536659,4812018,536699,4812058&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image): five bands of 1.7, 3.5, 3.75, 3.4 and 1.7 m, and a concrete refuge 3.1 m wide and 11.8 m long in the middle band. Two white lines 3.0 m apart cross each half of the road, and there are four rust-red ground plates.
- [Old Post Road](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536010.2,4812711.5,536050.2,4812751.5&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image): 9.0 m wide, sidewalks on both sides, and one yellow line about 29 m long that exists only through the bend.
- [Hazel Street](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537985.7,4813978.4,538009.7,4814002.4&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image) north of Hickory: 9.3 m, one yellow line, no bike line, a long run of darker patches in the northbound lane, and a concrete bus pad on each side.
- William Street West between [Dunbar and Roslin](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=538252,4811676,538272,4811696&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image): 8.7 m with one worn yellow line. [Beechwood Drive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=534733,4811517,534753,4811537&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image) near Keats Way: 11.0 m with one worn yellow line, sealed cracks and a car parked at the west curb. Neither has bike lanes, and both are outside the current map.
- Kitchener's 2026 aerial service is licensed CC BY-NC-ND. I used it only to check three streets by eye. Westforest Trail and Activa Avenue have no paint and cars at the curb. Westheights Drive has a yellow line and buffered bike lanes. Never ship or trace that image.

### Design rules and condition

- [Kitchener Complete Streets Guidelines](https://www.kitchener.ca/media/33rljp1s/dsd_transport_complete_streets_guidelines_kitchener.pdf), PDF pages 22 to 29, 38 and 73. Two lanes are standard. Lanes are 3.0 m, or 3.1 to 3.3 m on bus routes. Parking may sit within one travel lane to narrow the road. Use these when a street has no measured lanes.
- [Waterloo Asset Management Plan](https://www.waterloo.ca/media/3milozzr/asset-management-plan.pdf), 2024, table 17 on page 98 and table 21 on page 108. Arterials and collectors are due for repair below a pavement score of 55 and for replacement below 45. Local streets are due below 50 and 40. It names William Street and Beechwood Drive as collectors. Table 21 says what each score looks like.
- [Waterloo 2025 report card](https://www.waterloo.ca/media/jrwkigv4/transportation_2025assetmgmt_reportcard_85x11_aoda-compliant.pdf). The network scores 57 against a target of 60.

### Buses and schools

- [Grand River Transit static feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1), files dated 23 December 2026. I used Tuesday 12 January 2027.
- Kitchener's [crossing guards](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Crossing_Guards/FeatureServer/0) and [education facilities](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Education_Facility/FeatureServer/0). Of 282 active guard positions, 174 lie within 15 m of a collector centreline. The middle guard starts 25 minutes before the morning bell and leaves 10 minutes after it, over 210 matched positions. In the afternoon the middle guard starts 5 minutes before dismissal and leaves 20 minutes after it, over 213.
- [Keatsway Public School handbook](https://kea.wrdsb.ca/keatsway-handbook/), undated. School runs from 9:20 to 15:40. The address is 323 Keats Way.

## Player experience

I walk east along Shakespeare Drive. The road is wide and nothing is painted on it. Old cracks cross the asphalt every few steps, and a sidewalk runs behind the trees on my left. On my right the lawn meets the curb. A parked car would still leave room for two cars to pass.

On Old Post Road one yellow line appears as the street bends, stays with me through the curve and stops when the road is straight again.

On Keats Way I stand at the edge of a road 14 m across. A wide yellow-edged middle lies between two car lanes and two bike lanes. In front of the school a pale concrete island sits in it, with two white lines leading to it and two leading away. I can walk halfway, stop on concrete with cars on both sides, and then finish.

The street also has a clock. At 8:45 the route 29 bus toward Conestoga Station comes past the McDougall stop. Before the 9:20 bell the cars come closer together, and by 9:30 they thin out. At 3:00 in the morning a collector sees about three cars an hour and no bus.

**A good version** lets me tell four kinds of collector apart by width and paint alone, and all of them differ from an arterial. Cracks are few and small.

**A bad version** paints the same yellow line and two bike lanes on every collector. It leaves Hazel Street as narrow as a lane, keeps the road pinched where the island should be, fills every curb with parked cars, lets school traffic run all day, moves a curb onto a tree, or changes the road's width as I walk toward it.

This item adds no button, prompt, score or sound.

## Behaviour and numbers

### The street record

A **band** is a stretch of one collector between two stations with one cross section. Each band has these fields.

| Field | Content |
|---|---|
| `id`, `aliases` | `wat:9074/0` or `kit:5556/0`, which is the city, the segment ID and the band number, plus every source ID |
| `street`, `class` | The street name, and `major`, `minor` or `local-collector` for the six Kitchener rows with a local subcategory |
| `from`, `to` | Stations in metres along the road owner's run |
| `family` | One of the families below |
| `parts` | Ordered strips from left to right with role, width and direction |
| `evidence` | For each part: source, date, error in metres, and `measured`, `read`, `recorded` or `inferred` |
| `parking` | For each side: `allowed`, `none` or `unknown`, with the source |
| `service` | Bus stop IDs, bus patterns, school IDs and guard positions |
| `condition` | Class limits, repaving run ID and the starting score |

A build fails if the parts do not sum to the width from curb face to curb face within 0.01 m.

### Families

| Family | Parts from curb to curb | Example |
|---|---|---|
| `bare` | Two directions with no line | Shakespeare Drive, Westforest Trail |
| `centre` | Two lanes and a centre line | Hazel, William, Beechwood |
| `bend-line` | `bare`, with a centre line on a stated interval | Old Post Road, Craigleith Drive |
| `bike` | Two lanes, a centre line and bike lanes, plain or buffered | Wes Graham Way, Westheights Drive |
| `middle` | Two lanes and a painted or raised middle, with or without bike lanes | Keats Way, Phillip Street, Father David Bauer Drive |
| `separated` | Lanes with a cycle track behind a divider or curb | Seagram Drive |
| `four` | Four lanes | 33 Waterloo rows and 38 Kitchener rows |
| `one-way` | One or more lanes in one direction | 29 Kitchener rows |
| `open-edge` | Pavement or gravel with a shoulder and no curb | The 8 Kitchener rows with a gravel shoulder or none |

The wishlist's "two lanes, painted bike lanes or parking on one side" is true of only some collectors, so the evidence for each band decides. The family adds no part without evidence, except by the labelled fallbacks below.

### Width

Use the first source that exists for a band.

1. A fitted survey from the road owner. It accepts a fit at 0.30 m or less with three control points and one held back.
2. Kitchener's recorded pavement width. The city measures it edge to edge and it includes parking and on-road cycling.
3. A reading from Waterloo's spring 2026 image, made at three stations at least 20 m apart where the band is long enough. Take the middle value. If the three differ by more than 0.6 m, split the band. The 0.6 m is chosen as twice the reading error.
4. The class default, labelled `inferred`.

The class defaults are 9.0 m for a two-lane minor collector without bike lanes, 11.0 m for a two-lane collector with bike lanes, 10.0 m for a two-lane major collector without them, 14.0 m for three lanes or a turn band, and 15.0 m for four lanes. The 9.0 m comes from my eight Waterloo readings without bike lanes: 7.0, 8.1, 8.7, 9.0, 9.1, 9.1, 9.3 and 11.0 m, with a middle of 9.05 m. The others round the Waterloo readings on Wes Graham Way (11.0 m) and Keats Way (14.05 m) and Kitchener's middle recorded widths for the same lanes.

These are the starting records in and around the current map.

| Street and game row | Width today | Starting width | Family |
|---|---:|---:|---|
| Shakespeare Drive, 74 and 1890 | 7.8 m | 9.1 m | `bare` |
| Old Post Road, 88, Westmount Road to Old Post Crossing | 7.8 m | 9.0 m | `bend-line` |
| Craigleith Drive, 141 and 1889, Old Post Crossing to Fischer-Hallman Road | 7.8 m | 9.1 m | `bend-line` |
| Longfellow Drive, 118 | 7.8 m | 7.0 m | `bare` |
| McDougall Road, 47, Keats Way to Erb Street | 7.8 m | 8.1 m | `bare` |
| Hazel Street, 1221 and 1474 | 7.8 m | 9.3 m | `centre` |
| Hazel Street north of Columbia, 1475 | 7.8 m | 11.0 m, inferred | `bike`, from the city cycling layer |
| Wes Graham Way, 558 | 7.8 m | 11.0 m | `bike` |
| Old Post Crossing, 84 | 7.8 m | 9.0 m, inferred | `bare`, inferred |
| Keats Way, 4959 to 4973 | 10.98 to 14.95 m | 14.05 m at the school, today's width elsewhere | `middle` |
| Phillip Street, 4916 to 4940 | 11.92 to 17.75 m | keep | `middle` |
| Seagram Drive, 4941 to 4958 | 11.25 to 18.65 m | keep | `separated` |
| Father David Bauer Drive, 4974 to 5001 | 11.44 to 16.53 m | keep | `middle` |
| Albert Street, 5080 to 5116 and 5194 to 5199 | 8.24 to 16.17 m | keep | `middle` and `four` |
| Hagey Boulevard | 3.99 to 26.71 m | keep | `four` and roundabout legs |

Some game rows are only partly collectors. The city calls Old Post Road west of Old Post Crossing (507 m), McDougall Road north of Keats Way (228 m) and Craigleith Drive west of Old Post Crossing (385 m) Local Street. They keep today's section and belong to `local-residential-streets`. Wes Graham Way west of Hagey Boulevard is Private and is also left alone.

"Keep" means that the row already follows a traced edge. A row is replaced only where a new reading differs by more than 0.3 m, as on Keats row 4967. It is 10.98 m wide because the older edge trace ended there and left a pinch. The game has no island. The real road stays 14.05 m wide. Hazel rows 167, 1226 and 1473 keep their 11.15 m, where the street widens for turns.

A single reading for a long street applies only to the band around it. Milestones 1 and 2 read three stations on every street in the table. A change of more than 0.3 m updates the record with its image address.

**Placing the edges.** The game centreline is a map line and may not lie in the middle of the road. Place each curb face where it was read. On Shakespeare Drive the faces are 4.0 m north and 5.1 m south of the game line, so the middle moves 0.55 m south. At the Keats refuge the game line lies 4.1 m north-west of the real middle. Measured across the road from the refuge centre, with north-west positive, today's road runs from −1.4 to +9.6 m. The faces belong at −7.0 and +7.05 m, so the south-east curb moves out about 5.6 m over lawn and the end of walk row 728, and the north-west curb moves in about 2.6 m. The mapped crossing agrees, with curb points at −6.6 and +7.9 m. Where only a width is known, use equal halves. Join two bands of different width over 10 m of length per 1 m of change on each side, chosen as a gentle taper.

### Lanes

A painted line fixes the lane edge. Where there is no paint, put the lanes against the middle of the road. Each is 3.0 m wide, or 3.3 m where a bus pattern runs. Both values come from Kitchener's guidelines. The rest is an unmarked edge strip, 9.1 / 2 − 3.0 = 1.55 m on each side of Shakespeare Drive. If half the road is narrower than the lane, the lane shrinks to the half. Longfellow Drive has 7.0 / 2 = 3.5 m, which leaves strips of 0.5 m.

Posted speed comes from the segment row. Of Kitchener's 1,158 rows, 56 are at 30 km/h, 1,005 at 40, 95 at 50, one at 60 and one at 80. Of Waterloo's 617 rows, 9 are at 30, 208 at 40, 380 at 50 and 20 at 60. The build reads each row and never uses a class speed. The record also carries Kitchener's measured 85th percentile speed, which exists on 235 active rows with a middle value of 50 km/h.

### Paint

Markings remain the only painter. This item sends it local facts.

- A line seen on an image or held in Kitchener's marking table is sent as an active interval with its colour and offset.
- A stretch seen to have no line is sent as `verified bare`, with the image or query as evidence. The marking item adds a yellow line to every collector whose paint is unknown, and a `verified bare` record overrides that.
- For Kitchener, a gap of 12 m or less between two centre line pieces is treated as part of the line, because dashes and small breaks cause it. A gap of 20 m or more is bare. Between 12 and 20 m, look at the street. If no view exists, keep it bare and label it inferred. These limits are chosen from my 10 m sampling.
- For Waterloo, read the image. Where trees hide a stretch, extend the paint state of the same band from the nearest visible 20 m. If nothing is visible, a major collector gets a centre line and a minor one stays bare, both labelled inferred. The choice follows Kitchener, where narrow collectors of 9 to 10 m are bare on 65,736 m and lined on 42,002 m.
- The bend line on Old Post Road starts near (−1,026.7, 378.9) and ends near (−1,004.1, 361.1). It is one yellow line, 0.10 m wide, and √(22.6² + 17.8²) = 28.8 m from end to end.

At Keats Way the middle band has a solid yellow line on each edge. The bike lanes are bounded by one white line. The refuge is centred near (−364.2, 1,059.5). The mapped crossing puts it 0.9 m away, at (−364.54, 1,058.66), and its middle piece is 3.07 m long. Fit the image to the map in milestone 2 and use the fitted point. The refuge is 3.1 m wide and 11.8 m long, with its long side along the road, rounded corners of 1.0 m and a face 0.15 m high. The radius and height are chosen, the height as the common barrier curb. The walking cut is concrete, 3.0 m wide and level with the road. The two white crossing lines on each half are 3.0 m apart from outside to outside.

Yellow paint row 1019 runs through the island today, and the two edge lines replace it there. White cycle rows 1027, 1031, 1054 and 1056 and bike symbols 275, 279 and 286 move to the new bike lanes. Both authored drives pass on the north-west side of the refuge. Drive 20, toward University Avenue, is at +2.15 m and drive 21 is at +5.98 m. They move to the lane centres at −3.6 and +3.6 m. Otherwise cars bound for University would run over the raised part on the wrong side.

### Curb parking

`parking-signs` decides whether a sign forbids parking, and `on-street-parking` owns stalls, occupancy and time limits. This item supplies the space.

- The free width is the road width less 2.4 m for each side with parked cars. The 2.4 m is the road owner's bay width.
- At 6.0 m or more of free width, which is two 3.0 m lanes, two cars can pass. Shakespeare Drive with cars on one side has 9.1 − 2.4 = 6.7 m.
- From 3.5 m up to 6.0 m, the car whose side holds the parked cars waits. This is chosen because that car must leave its side of the road. Longfellow Drive has 7.0 − 2.4 = 4.6 m and works this way.
- Below 3.5 m, parking on that side is `none`. The value is chosen as a 2.6 m wide bus with 0.45 m on each side.
- Where no sign or zone is known, a street under 12.0 m wide allows parking on one side only. Choose the side with fewer driveway openings, and on a tie the side on the right in the direction of the stored line. At 12.0 m or more both sides may be used. That is 2 × 2.4 + 6.0 = 10.8 m and 0.6 m of door space on each side. The rule is chosen, and every use is labelled inferred.
- A band with a bike lane at the curb, a middle island beside the lane, a crossing within 9 m, or a stop zone has no parking there. The stop zone is 20 m before the pole and 10 m after it, chosen so that a 12.2 m bus can reach the curb. `bus-stop-pads-and-bays` replaces it with the real length.

This item places no cars. The game's existing parked cars stay where they are unless the new road edge passes under them.

### Buses

This item stores which patterns and stops belong to each band. `grt-network-and-timetables` owns departures. In the feed for Tuesday 12 January 2027, Keats Way at McDougall has these calls between 8:00 and 10:00.

| Stop | Place | Calls |
|---|---|---|
| 3153, route 29 toward Conestoga Station | (−263.8, 975.5), south-east side | 8:15, 8:45, 9:15, 9:45 |
| 3156, route 29 toward The Boardwalk Station | (−253.6, 940.7), north-west side | 8:08, 8:38, 9:08, 9:38 |

Each stop has 37 calls on that day. The first is 5:57 at 3153 and 6:07 at 3156. The last at both is 24:02, two minutes after midnight.

Kitchener's bus flag and the feed disagree on 39 + 15 = 54 active rows. The feed wins, because it is newer and names the trips.

### School windows

A band has a school window if a guard position lies within 15 m of its line, or a school lies within 150 m of it. The first limit is the one I used to match guards, and the second is chosen as a two-minute walk. By the second rule 37 of Kitchener's 68 schools with bells qualify, and 25 of the 40 in Waterloo's layer.

- If the city publishes the guard's duty times, use them.
- Otherwise the morning window runs from 25 minutes before the bell to 10 minutes after it. The afternoon window runs from 5 minutes before dismissal to 20 minutes after it.
- For Keatsway Public School this gives 9:20 − 25 = 8:55 to 9:30, and 15:40 − 5 = 15:35 to 16:00.
- A school with no known bell has no window. 
- Windows exist only on days that `school-enrolment-k12` calls school days. Until it exists, use Monday to Friday from the first Tuesday of September to 25 June, without 21 December to 3 January and without Ontario's public holidays. That calendar is chosen and labelled inferred.

**Traffic inside a window.** `traffic-population-mix` decides how many vehicles use a street in an hour. This item changes only when they arrive within that hour. Arrivals inside the window are twice as frequent as outside it. The factor is chosen, because I found no count on a local collector in steps shorter than an hour. If m minutes of the hour lie in the window, the weight inside is 120 / (60 + m) and the weight outside is 60 / (60 + m). The hour keeps its total.

On Tuesday 6 October 2026 a collector with the class median of 2,345 vehicles a day has 2,345 × 1.073 × 1.04 = 2,616.8 for that day. The 15:00 hour takes 1,832 / 24,308 of it, which is 197.2 vehicles. With m = 25 the weights are 120 / 85 = 1.412 and 60 / 85 = 0.706. The window gets 25 × 1.412 × 197.2 / 60 = 116.0 vehicles, or 4.64 a minute. The other 35 minutes get 81.2, or 2.32 a minute. At 3:00 the same street has 2,616.8 × 29 / 24,308 = 3.1 vehicles in the hour. A window that crosses an hour is split at the hour.

Send the weight through `override(owner, {sections, from, until, factor})` of `traffic-population-mix`, once for the window and once for the rest of the hour. Until that service exists, arrivals stay even. This item never invents children, parents, guards or school buses.

### Condition

| | Repair due below | Replacement due below | Lowest planned score |
|---|---:|---:|---:|
| Collector and arterial | 55 | 45 | 20 |
| Local street | 50 | 40 | 20 |

The limits come from Waterloo's table 17. I found no score by road class for Kitchener, so using the same limits there is chosen.

`road-wear-and-repair` owns the score over time. This item gives it the class limits and a starting score. One score covers one repaving run, which is a collector between two junctions with another collector or an arterial.

- A score read from an image wins. On the Shakespeare Drive run I read 50, the middle of the city's "fair" range of 41 to 60, because the image shows some cracks and a sound surface.
- Every other run draws a whole number from 45 to 79 with equal chance. The draw uses a hash of the city, the lowest segment ID in the run and the fixed word `collector-condition-1`, so it does not change between saves or players. The mean is (45 + 79) / 2 = 62. The range is chosen so that no collector starts below its replacement limit. It sits five points above a local street range of 40 to 74, whose mean is the city's current 57, to match the gap between the repair limits.
- Ten of the 35 values lie below 55, so about 28.6% of the drawn runs start as due for repair.

Until the wear item exists, this item supplies the marks. The material library cannot place them today, because its wear is one of three states for a whole part, with no mask for one spot (`src/things/material-library/catalog.ts` and `shader.ts`). Milestone 3 cuts each crack and patch into the ground's road triangles as a flat part with road code 5, the same height, and its own colour and roughness factor. The count for "fair" cracks comes from the Shakespeare image. The rest are chosen to follow the city's table 21.

| Score | Cracks across the road per 40 m | Patches per 100 m |
|---|---:|---:|
| 81 to 100 | 0 | 0 |
| 61 to 80 | 2 | 0 |
| 41 to 60 | 6 | 1 |
| 21 to 40 | 10 | 4 |

A crack is 8 to 15 mm wide, or a 60 mm band of dark sealer on half of them. It spans 50 to 100% of the road. A patch is 2.0 to 6.0 m long and 1.0 to 2.0 m wide, flush and darker than the road. Spacing varies by up to 35% from even, so that no rhythm shows. These sizes are chosen from the Hazel, Beechwood and Shakespeare images. The marks do not move a wheel or a foot. When the wear item starts, it replaces them in one change.

## States and edge cases

**A record** is `unresolved`, `inferred`, `read`, `measured`, `replaced` or, when its page is missing, `unavailable`. It never goes back to a weaker source by itself. A newer city row that conflicts with a reading is kept as a second claim. The build uses the smaller error and prints both.

**A change to a street** stages the road section, then the curb and sidewalk edges, then the paint. The ground owner compiles all of them against one revision, and one commit shows them together. If any part is refused or cancelled, nothing changes. The old road stays drawn and solid until the commit, so navigation, contact and the visible road change in the same frame.

**Things in the way.** Within 5.6 m of the Shakespeare Drive line there are 10 trees, one stop sign, one street-name sign and 30 catch basins. Within 5.0 m of the collector part of Old Post Road there are 3 trees, one stop sign, two street-name signs and 12 catch basins. The basins are `drain` posts in `streetPlan.posts`, 3.55 to 3.62 m from the line on every 7.8 m street. Each moves straight across to the new gutter in the same commit, or it would stand in the lane. Before a commit the build lists every tree, pole, sign, basin, bus stop, driveway end and parked car whose base lies on the new road or within 0.5 m of the new curb. It sends each to its owner with the nearest valid point on the verge. A tree must not enter a sidewalk. If an object cannot move, the band keeps its old edge there, plus 1 m on each side, and the report names it. No tree is deleted. The 0.5 m and 1 m are chosen.

**The player or a car stands where the curb will move.** The commit waits until no body is within 1.5 m of the moving edge, and it looks again each second for as long as that takes. A body is the player, a resident in `crowd.selected`, a car in `traffic.cars`, or a parked or loose car. This item never moves a body. Both numbers are chosen.

**Loading.** If one feature's `setup` throws, or a name in `requires` is missing, every feature stops and the game does not open. This `setup` must therefore catch its own errors, log them once and finish with every band `unavailable`. A streaming provider that rejects cancels the whole ticket and blocks travel into that area. The collector provider must therefore always resolve. Without records it resolves with an empty batch and the road owner's section shows.

A page of records is pending at 44.999 s and fails at 45 s. This is real time, as in today's `loadPlan`, and pausing does not stop it. On failure `collectorFailed` fires once with the page and the reason, and a retry needs an explicit call. A result with an old revision is dropped.

**Stopping.** Today `walk.things.stop()` stops every feature, and none can be stopped alone. This item's cleanup withdraws its edits in the reverse order and removes its listeners and provider. `walk.collectorQA.enable(false)` runs that cleanup alone, and `enable(true)` starts the item again. A repeated call does nothing.

**Time.** The service state is a pure function of the clock. Pausing stops it. If the clock jumps into a school window, the weight applies to arrivals from that minute, and no missed arrival is added. The timetable owner places the buses. The two nights with a clock change use the clock item's Toronto time.

**Weather and season.** Rain, snow and leaves belong to their own items and never change the record. Kitchener marks 1,079 of its 1,158 collectors as plow priority 2, and the record passes that value to `snow-clearing`.

**Closures and construction.** A closed band keeps its timetable in the service and is marked closed. Construction can replace a band by date.

**Reload.** The item saves nothing and computes the same records, scores and windows again. Other owners save damage and repairs against the run and band IDs, which stay the same across editions. A split band keeps the old ID as an alias of both parts.

**Bodies and contact.** The road and curb owners own contact. A person who steps from the lawn to the new road meets the new curb once. A wheel that reaches the refuge follows the ground owner's curb rule. The walking cut has no step. This item asks nothing about sight, walls or doors.

## Interfaces

Put the runtime in `src/things/collector-streets/`, the survey and build tools in `tools/things/collector-streets/`, and the records in `public/assets/things/collector-streets/`. The item requires `ground-surfaces`, `navigation`, `placement-data`, `world-streaming` and `game-clock`, which are built. It also requires `road-network-geometry`, `lane-and-road-markings` and `sidewalks`. Those three have no code yet, so milestone 1 waits for them.

`ctx.get` throws for any owner that is not in `requires`, so never ask for an optional one. If an optional owner already exists when a milestone here is built, add it to `requires`. If it is built later, it requires this item and calls `attachOwner`. Until then the last column of the table below applies.

### What this item provides

- `collectorInfo()` returns the release, revision, counts by city, class and family, and the evidence totals.
- `collectorsIn(bounds, level, revision)` returns every band that crosses the bounds, once each, in ID order.
- `collectorBand(id, s, revision)` returns the ordered parts, edges, parking, passing rule and evidence at a station. It returns null outside the band or for an old revision.
- `collectorService(id, timeMs)` returns the stops, the patterns, the posted speed, the school window with its start and end, and the arrival weight. The weight is 1 outside an hour with a window.
- `conditionRule(id)` returns the limits, the run ID, the starting score and its source.
- `stageCollector(base, parts, signal)` lets a more specific owner replace a dated interval. It resolves with the new revision or rejects with one reason. An unknown band, family, role or old base is rejected and changes nothing.
- `attachOwner(id, hooks)` connects an optional owner from the table below and returns a release function. An unknown ID or a second live owner with the same ID is an error.
- `collectorReady`, `collectorChanged` and `collectorFailed` carry the revision, the page, the band IDs and the reason. A new listener gets the current state at once. Events go out after the commit from a copied list and nothing waits for a listener, so one that is slow or throws cannot hold or undo a street.
- `walk.collectorQA` gives tests `reset`, `pose`, `settle`, `section`, `bands`, `service`, `stage`, `hold`, `fail`, `release`, `advance`, `enable`, `clear`, `scan` and `stats`. `hold`, `fail` and `release` act on a page or a part by name. `advance(seconds)` moves a private clock that only held pages use, because the 45 s limit is otherwise real time. `clear` hides residents and empties `traffic.cars` and its grid. It exists only with `?qa`. Milestone 1 delivers all of it except `service`, which milestone 3 adds.

No wishlist item lists `collector-streets` as a dependency.

### What this item uses

| Owner | What passes between us | If it is not there |
|---|---|---|
| `road-network-geometry` | I read `roadInfo`, `roadRegion`, `roadSection`, `roadLanes` and `roadJunction`, and send sections through `stageRoad` | Required |
| `lane-and-road-markings` | I read `markingsIn` and `lanePaint`, and send active and verified bare intervals through `stageMarkings` | Required |
| `sidewalks` | I read `sidewalkRuns` and `sidewalkSection`, and send moved edges through `stageSidewalkEdit` | Required |
| `curbs-and-gutters` | `curbRuns`, `curbSection` and `stageCurbEdit` | The moved edge goes into the road section's outer seam, and the ground keeps today's curb shape on it |
| `medians-and-islands` | It owns the Keats refuge | I send the outline, height and cut above as a raised part of the road section |
| `curb-ramps-and-tactile` | It owns the four red plates | The cut stays level and has no plates |
| `crosswalks`, `crossover-signs-and-beacons` | Crossing IDs and lengths by band. They own lines, signs and who yields | Today's crossings stay, and only the Keats lines are staged, through the marking owner |
| `bike-lanes-and-cycle-tracks` | Cycling type, side and width. Its later survey replaces mine | The recorded lane is painted by the marking owner |
| `on-street-parking`, `parking-signs` | Allowed sides and free width. `restrictionsAt` wins over my inferred side | No cars are added |
| `traffic-calming` | 291 Kitchener record IDs by band. It owns humps, cushions and bump-outs | The report counts them as missing |
| `bus-stop-pads-and-bays`, `grt-network-and-timetables` | Stop and pattern IDs by band | Stops stay as they are today and no bus is invented |
| `traffic-population-mix` | The arrival weight, sent through its `override`, and Kitchener's count. It owns the hourly number | Arrivals stay even |
| `traffic-driver-ai` | Lanes, posted speed, measured speed and the passing rule | The current traffic keeps to its 41 authored drives |
| `school-enrolment-k12`, `school-drop-off-loops` | School IDs and windows by band. Its calendar wins | The inferred calendar applies |
| `road-wear-and-repair` | Run ID, limits and starting score. It wins as soon as it starts | The marks above are used |
| `snow-clearing` | Plow priority and bus use by band | Nothing changes |

A segment belongs to this item if its city calls it a collector. `arterial-roads`, `local-residential-streets`, `intersection-layouts` and `roundabouts` meet it at stations on the road owner's runs. `downtown-kitchener-streets` owns the design of its own streets, and this item keeps the class, bus and condition fields there.

### Existing code and data

- `public/assets/campus.json` holds the 7.8 m rows. The road owner migrates `streets`, `drives` and `streetPlan`. This item only sends overrides against those row IDs. `Traffic` builds its lanes from `drives` before any feature starts, so a drive cannot move at run time. The Keats section, its paint and drives 20 and 21 must therefore ship together in the road owner's built release. They then still agree if this item fails to start.
- Today's `stageGround` takes only `owner`, `id` and `blend` for known Ring Road runs and cannot move an edge. This item needs the wider `stageGround` that the ground, road and sidewalk specs describe.
- 464 rows in that file use 7.8 m. Only the collector rows in the table above belong to this change.
- `tools/things/navigation/municipal.mjs` accepts a street 6.2 m or wider, with lanes 1.55 m from the middle and up to 3.2 m wide. All the new widths still pass. After the commit it must read lane positions from the road owner. Shakespeare Drive then has 3.0 / 2 = 1.5 m.
- `src/fleet-route.ts` finds its lane by the name Phillip Street, so the name and direction of the two Phillip drives stay the same.
- `tests/old-post-apron.test.mjs` (near (−1,229, 304)) and `tests/pommel-corner.test.mjs` (near (−1,284, 245)) check the Local Street part of Old Post Road. This item does not widen that part, so they must pass unchanged, with `src/old-post-apron.ts` and `src/pommel-corner.ts`.
- `src/west-connector.ts` and `tests/west-connector.test.mjs` tie a side road and a yellow stripe to Craigleith Drive near (−998, 766). The join moves with the new curb, and the bend, stripe and open paths must still hold. `tests/hazel-trees.test.mjs`, `tests/garage-links.test.mjs` and `tests/streets.test.mjs` must pass without weaker limits. The last one tests that both Keats Way lanes continue past the traffic buffer.
- The ground pages and the navigation pack are rebuilt once from the new road revision. There is no saved value to convert.

## Coverage

| City and class | Segments | Length | Streets |
|---|---:|---:|---:|
| Waterloo major | 135 | 32,407 m | 18 |
| Waterloo minor | 482 | 77,962 m | 89 |
| Kitchener active | 1,149 | 182,993 m | 175 |
| Total | 1,766 | 293,362 m | |

The nine other Kitchener rows stay in the ledger as registered or closed and draw no open road. Wilmot owns six Waterloo rows on Wilmot Line, and Waterloo owns 9 Kitchener rows. Match border streets by geometry and name so that each is built once.

**What varies.**

| Fact | Waterloo | Kitchener active |
|---|---:|---:|
| No cycling record | 65,669 m | the rest |
| Plain bike lanes | 29,843 m | 33,367 m on 191 segments |
| Buffered or separated lanes | 5,776 m and 1,505 m | 4,326 m separated on 29 segments |
| Cycle track | not listed | 3,593 m on 24 segments |
| Signed or marked shared route | 5,825 m | 776 m signed and 3,346 m marked |
| Centre line seen in city data | no layer | 90,618 m |
| No centre line in city data | no layer | 92,374 m |
| Carries a bus | 27,975 m on 172 segments | 73,527 m on 447 segments |
| Served stops | 170 | 416 |

The remaining 1,751 m of Waterloo collectors mix cycling types. A Kitchener segment can have several cycling records, so do not add those rows. Kitchener's recorded widths run from 5 to 25 m, and 721 of the 1,158 rows are 9 or 10 m. The build reports the bands in each family and never picks a family at random to match a share.

**Crossings.** Kitchener has 761 crosswalk and 54 crossride records tied to 593 active collector segments. The crossover item lists two Hagey Boulevard roundabouts and Albert Street at Spring Street in the current map.

**The current map.** Clipped by the game's own `insideWorld` test, the city's rows give 9,770 m of collectors on 14 Waterloo streets: Albert 1,935 m, Phillip 1,157, Father David Bauer 1,154, Shakespeare 1,149, Seagram 928, Keats Way 679, Hagey 588, McDougall 479, Old Post Road 474, Longfellow 473, Craigleith 361, Hazel 149, Old Post Crossing 123 and Wes Graham 120. That test uses a 1,300 m circle around (−21.24, 30.51) and a longer edge in places. No Kitchener collector lies in it. The nearest is 2,325 m from the centre. Hazel rows 1221 and 1475, William Street, Beechwood Drive and all Kitchener streets lie outside it. They are compiled and checked offline until world pages exist there.

**Full ledger.** Every source row ends as built, joined to another row, inactive, or excluded with a reason. A Waterloo band that nobody could read uses the inferred default and is listed with its street, length and reason. 

## Art direction

A collector should look broad, ordinary and used. Its character comes from the proportion of road to lawn, sparse paint and old repairs.

- Use the approved road asphalt, concrete, curb and paint from the material library. The asphalt keeps its one map-wide pattern across band borders.
- Sealed cracks are nearly black and slightly smoother than the road. Open cracks are thin and dark. A patch has a straight cut edge on two sides and a ragged edge on the others.
- On a bare street, the wheel paths may be a little darker, with no ghost of a line.
- Paint wear, words and bicycle symbols come from the marking owner's evidence.

**Reference to render beside it.** Use the material library's approved asphalt and curb bay and today's Phillip Street near (209, −697), whose width and lines already match its image.

**Detail with distance.** Every level keeps the same edge, line, crack and island. Only hidden and duplicate geometry may go. The picture must match full detail within 2 of 255 in each colour channel.

**Budget.** This item adds no mesh, draw call or texture of its own.

| | Limit for one 256 m tile | All 141 ground tiles of today's map |
|---|---:|---:|
| Own triangles, draw calls and texture MB | 0 | 0 |
| Extra ground triangles, shared with all ground users | 65,536 | 9,240,576 |
| Extra ground draw calls, shared | 3 | 423 |

A band may use at most 4,096 of the shared triangles in a tile, chosen as one sixteenth. The refuge may use 400 of them. Four bands in one tile use at most 16,384, a quarter of the shared limit. Paint counts against the marking owner's 16,384 triangles and one draw call per tile. Cracks and patches add no texture. A 256 m tile on Shakespeare Drive holds 256 / 40 × 6 = 39 cracks and 3 patches. At a chosen 32 and 24 triangles each that is 1,320, or 2,640 with as many again for the recut road. This estimate is inside the 4,096, and milestone 3 must measure it. The shared material arrays, in ASTC 4 × 4 or BC7, stay at 6,991,040 bytes.

The records take at most 64 KiB for one page and 2 MB for both cities, compressed. Both are chosen, and milestone 4 must measure them. That allows 2,097,152 / 1,766 = 1,187 bytes for each segment. World streaming holds at most 36 live and 36 incoming pages, so 72 × 64 KiB = 4.5 MB in the worst case.

## Milestones

```json
[
  {"title":"Widen the unpainted collectors around Shakespeare Drive","goal":"Build the band records and service, read the bare collectors in the current map from the 2026 image, and show Shakespeare Drive at its real width with no paint and with trees, curb and sidewalk in valid places."},
  {"title":"Rebuild Keats Way, Old Post Road and the other lined collectors","goal":"Give every lined collector in the current map its real strips and lines, including the bend-only line on Old Post Road and the school refuge and crossing on Keats Way."},
  {"title":"Add bus times, school windows and the higher repair standard","goal":"Link stops, timetables, bells and traffic arrivals to the bands and apply collector condition limits, starting scores and visible cracks and patches."},
  {"title":"Cover every collector in Waterloo and Kitchener","goal":"Resolve all 1,775 source rows, including William Street, Beechwood Drive and the bare and lined Kitchener streets, and finish loading, failure recovery and reports for the whole map."}
]
```

## Acceptance checks

### Common setup

None of the `collector`, `road`, `marking` or `sidewalk` functions named below exists today. The three required items deliver theirs before milestone 1, which delivers the collector ones. Today only the poses, ground probes and captures can be set up.

Run on Ralph in headless Chrome with Metal through `tools/things/capture-harness/run.mjs`, at 960 × 540, device scale 1 and `?qa`, with fresh storage. Each case has `seed` 713, sky Clear and `when` set to `2026-10-06T13:00:00-04:00` unless a check says otherwise. The runner answers `/conditions` with a null report. Let `wait` name `game`, `fonts`, `terrain`, `pose` and `ground-surfaces/ready`. Then await `walk.things.ready`, `roadReady(keys, revision)`, `sidewalkReady(keys, revision)`, the current `markingReady` and `collectorReady` states and `walk.materialQA.settled()`. Then call `walk.freeze()`, await `walk.go(x, z, yaw, pitch)`, and call `walk.update(0, true)` and `walk.render()`. Call `walk.collectorQA.clear()` except where a check needs people or cars. Where a check advances time, call `walk.update(1 / 60)` 60 times for each second.

Positions are metres east and metres south. Yaw 0 faces north and a positive pitch looks down. A player view uses the normal chase camera at pitch 0.06, which stands 4.841 m behind the feet and 1.671 m above them. A wide view uses a fixed camera with a 56 degree vertical field.

I computed the poses and today's ground heights from the map data with the game's own code. The player and camera points were clear of solid objects there. Nobody has looked through these cameras yet. If a tree hides the target, move the camera up to 10 m along its line of sight and record it.

| Pose | Feet or camera (east, height, south) | Yaw | Pitch |
|---|---|---:|---:|
| SHAKESPEARE-WALK | feet (−495.86, 4.671, 754.09) | −1.6592 | 0.06 |
| SHAKESPEARE-WIDE | camera (−565.51, 22.308, 749.11) | −1.6085 | 0.2464 |
| OLD-POST-WALK | feet (−1,016.19, 11.067, 376.70) | −1.0671 | 0.06 |
| OLD-POST-WIDE | camera (−994.91, 26.749, 342.59) | 2.5323 | 0.3817 |
| KEATS-SCHOOL | feet (−344.30, 2.982, 1,031.16) | 2.2976 | 0.06 |
| KEATS-WIDE | camera (−325.00, 20.645, 1,016.00) | 2.4045 | 0.2857 |
| KEATS-STOP | feet (−239.00, 1.405, 961.00) | 2.3500 | 0.06 |
| PHILLIP-WALK | feet (206.59, 7.864, −695.16) | −2.6474 | 0.06 |
| PHILLIP-WIDE | camera (195.65, 25.671, −721.75) | −2.6475 | 0.2424 |

All player poses stand on the road except KEATS-STOP, which stands on the south-east sidewalk. If a finished road moves the ground, set the feet on the new surface and keep the wide cameras fixed.

### Checks

1. **Milestone 1, player view.** Use SHAKESPEARE-WALK. Expect no line or symbol for at least 60 m ahead, a curb on both sides and a sidewalk on the left only. `collectorBand` returns family `bare`, a width of 9.1 ± 0.3 m, two 3.0 m lanes and edge strips that sum to the width within 0.01 m. Probe the ground on the line at right angles to the road through (−495.65, 751.75). The code is 5 for road and 1 for lawn.

   | Offset from the game line | Point | Code today | Expected code |
   |---:|---|---:|---:|
   | 4.6 m north | (−495.24, 747.17) | 1 | 1 |
   | 3.4 m north | (−495.35, 748.36) | 5 | 5 |
   | 4.5 m south | (−496.05, 756.23) | 1 | 5 |
   | 5.8 m south | (−496.16, 757.53) | 1 | 1 |

   With the 0.3 m error the faces lie 3.7 to 4.3 m north and 4.8 to 5.4 m south, so all four answers hold.

2. **Milestone 1, wide view.** Use SHAKESPEARE-WIDE and take one image after `enable(false)` and one after `enable(true)`. The road is wider, by 9.1 − 7.8 = 1.3 m at the target, and both edges are smooth. No grass, tree or sign stands on the road. The conflict report lists the 10 trees, the stop sign, the street-name sign and the 30 catch basins that lie within 5.6 m of the line today, with a final position or a reason for each. Every basin lies within 0.3 m of a new curb face. The map has the same number of trees before and after.

3. **Milestone 1, edge case.** With `collectorQA` call `enable(false)`, then `stage` the Shakespeare band with its curb part on `hold`. For 10 seconds the old road, contact and navigation stay in place. Fail the held part. Expect one `collectorFailed`, no change to the picture and no change to the four probe codes. Then stage it with the player standing at (−496.05, 756.23), which is inside the new edge. The commit waits. Move the player to the middle of the road at (−495.65, 751.75) and advance 1 second. The commit completes once. Deliver the first result again and expect no change. Query Longfellow Drive with cars on one side and expect a free width of 7.0 − 2.4 = 4.6 m and `one direction waits`. The same query on Shakespeare Drive gives 9.1 − 2.4 = 6.7 m and `two way`.

4. **Milestone 2, player view.** Use KEATS-SCHOOL. The refuge stands ahead and to the left. Its centre at (−364.2, 1,059.5) is 33.7 m forward and 8.0 m left of the feet. Expect the island only inside the yellow-edged middle, with a car lane and a bike lane on each side. `collectorBand` gives 1.7 + 3.5 + 3.75 + 3.4 + 1.7 = 14.05 m, each part within 0.3 m of the reading. The surface code at the island centre is 5 today. Afterwards it is 3, for concrete, there in the walking cut and on the raised part 4 m along. The cut is within 0.01 m of the road beside it, and the raised top is 0.15 ± 0.01 m above it.

5. **Milestone 2, wide view.** Use KEATS-WIDE. The road keeps its width past the island, so the pinch opens by 14.05 − 10.98 = 3.07 m. The south-east face lies about 7.0 m and the north-west face about 7.05 m from the refuge centre, each within 0.3 m of the fitted reading. Read `walk.traffic.lanes` for the two Keats drives. They pass the centre on opposite sides, 3.6 ± 0.3 m away. Step one car along each and expect no overlap with the raised part. The two halves of the crossing line up through the cut. Each has two white lines 3.0 ± 0.2 m apart. The island is 3.1 ± 0.3 m by 11.8 ± 0.3 m. No yellow line runs over the concrete.

6. **Milestone 2, edge case.** Use OLD-POST-WALK and then OLD-POST-WIDE. A single yellow line follows the bend and ends at (−1,004.1, 361.1) within 1 m. That is √(12.1² + 15.6²) = 19.7 m from the feet. No line exists 5 m past either end. The marking owner returns `verified bare` there and not an inferred yellow line. Remove the evidence in the fixture and expect the marking owner's inferred line. Restore the record. Then use PHILLIP-WALK and PHILLIP-WIDE. The four stored yellow rows 807 to 810 are the same before and after, and the width stays 12.61 m within 0.3 m. Call `walk.traffic.spawn(lane, 0)` for both Phillip lanes, step until each car passes (209, −697), and expect surface code 5 under its centre at every step.

7. **Milestone 3, player view.** Open with `when` set to `2027-01-12T08:44:00-05:00`, the sky Clear and no snow on the ground. Use KEATS-STOP. The game's marker for stop 3153, at (−264.69, 977.81), is 30.1 m ahead and 6.1 m to the right. A tree near (−260, 976) stands beside the line of sight. `collectorService` returns the next call at 8:45 on route 29. If `grt-network-and-timetables` is built, run the clock on to 8:46 and expect one route 29 bus in the south-east lane at that stop at the time that owner reports. Otherwise expect the record alone. At 3:00 the service returns no call within the hour.

8. **Milestone 3, edge case.** Read the Keats Way school band on 6 October 2026 and mark the day as a school day in the fixture. The windows are 8:55 to 9:30 and 15:35 to 16:00. The weight is 0.706 at 15:34, 1.412 at 15:35 and 1.412 at 15:59. In the 16:00 hour no window remains and the weight is 1. The 15:00 hour sums to 25 × 1.412 + 35 × 0.706 = 60.0 within 0.1. In a private traffic fixture with 197.2 expected vehicles and seeds 1 to 200, the mean count is 116.0 ± 2.5 in the window and 81.2 ± 2.0 outside it. Three Poisson standard errors are 3 × √(116.0 / 200) = 2.3 and 3 × √(81.2 / 200) = 1.9. Repeat on Sunday 11 October and expect a weight of 1 all day. Jump the clock from 14:00 to 15:50 and expect no burst of missed vehicles.

9. **Milestone 3, wide view and condition.** Use SHAKESPEARE-WIDE. Record the added ground triangles in the tile and require 4,096 or fewer. The run has a score of 50, a repair limit of 55 and a replacement limit of 45, so only repair is due. Count the marks on 200 m of the run. Expect 200 / 40 × 6 = 30 cracks and 200 / 100 × 1 = 2 patches. A local street with a score of 50 is not due, because 50 is not below 50. Draw the starting score for the fixture IDs 1 to 10,000. Expect whole numbers from 45 to 79, a mean of 62 ± 0.4 and 28.6 ± 1.5% below 55. The standard deviation is √((35² − 1) / 12) = 10.1, so three standard errors of the mean are 0.30. Reload the page and expect the same scores and marks.

10. **Milestone 4, the ledger.** Run the item's audit tool offline. Expect 135 + 482 + 1,158 = 1,775 source rows and 135 + 482 + 1,149 = 1,766 open segments for the editions named above. For a newer edition the report must explain every added and removed ID. Every row has one final state. The part widths of every band sum to its width within 0.01 m. No two bands overlap, and no gap of more than 0.1 m lies between them. The report lists bands and metres by family and evidence. The Kitchener bare and lined lengths agree with 92,374 and 90,618 m within 2% before any correction by eye, and each correction is listed.

11. **Milestone 4, named streets.** Compile these bands in the private test strip, 40 m long on level ground, and capture each from a chase camera in the right-hand lane and from a camera 18 m above, 40 m back, looking at the middle.

    | Street and segment | Width | Expected paint |
    |---|---:|---|
    | William Street West, 8867 | 8.7 m | One worn yellow line |
    | Beechwood Drive, 1374 | 11.0 m | One worn yellow line |
    | Westforest Trail, 5556 | 9 m | None |
    | Activa Avenue, 40054 | 10 m | None |
    | Westheights Drive, 5623 | 15 m | Yellow line and a buffered bike lane on each side |

    The first two show no bike lane. Activa Avenue has 6,495 vehicles a day and is still bare. Compare each with its city image or record and expect the same number of lines.

12. **Milestone 4, player and wide views on the whole map.** Repeat all nine poses in one session, in table order, then in reverse. No page border shows a step in width, height, paint or asphalt pattern. Scan the city rows behind the 14 streets, clipped with `insideWorld`, and expect 9,770 m within 1% and no `unresolved` band. For Hagey Boulevard and Albert Street, every crossing that the crossover item reports lies on a band that names it.

13. **Milestone 4, edge case.** From SHAKESPEARE-WALK call `collectorQA.hold` on the live page `-2_2`, which contains the pose, then `enable(false)` and `enable(true)`. Call `advance(44.999)` and expect pending. Call `advance(0.001)` and expect one `collectorFailed`. Today's road remains walkable and no retry starts by itself. `walk.go` to KEATS-SCHOOL and back must still succeed. Release the page and call retry. The new road appears in one commit. Call `enable(false)` once and `enable(true)` twice and expect one set of listeners and equal results. Serve a broken record manifest and open the game again. It must open, with every band `unavailable`. Remove one end of a band from a copied record file and expect the build to fail with the band ID.

14. **Milestones 1, 2, 3 and 4, reduced detail.** At every pose delivered so far, freeze the scene and render full detail, then the automatic level, then the constrained level. The outlines must be identical and no pixel may differ by more than 2 of 255 in any colour channel. Then move a camera from SHAKESPEARE-WALK's eye to SHAKESPEARE-WIDE over 2 seconds and compare 21 evenly spaced frames in the same way.

15. **Milestones 1, 2, 3 and 4, performance.** At every pose delivered so far, compare `enable(true)` with `enable(false)` in the same build. At the two Keats school poses, where the section is built in, compare with the release before milestone 2. Warm up with 5 frames. Time 20 more, each around `walk.render()` and a one-pixel synchronous read. Use a copy of `performance.now` saved before the harness calls `prime`, which freezes it and `walk.info().ms`. Sort them and take the 10th as the median and the 19th as the 95th percentile. Repeat three times, swap the order on the second run, and use the middle difference. Allow at most 1 ms more in the median and 2 ms more in the 95th percentile, both chosen to match the road and sidewalk items. Read `walk.info().calls` and `.triangles` after each frame. Expect no added draw call. The added triangles stay within 4,096 for each band in a tile. No baseline has been measured, so milestone 1 must record one at each pose.

16. **Milestones 1, 2, 3 and 4, old behaviour.** Run `old-post-apron`, `pommel-corner`, `west-connector`, `hazel-trees`, `garage-links`, `streets`, `traffic` and `home-life` in `tests/`, and the tests in `tools/things/navigation/`. All pass, and the first two pass without any change. A changed curb point in another test is accepted only with the new reading beside it.

## Out of scope

- The road graph, junction ports and lane geometry belong to `road-network-geometry`. Junctions and roundabouts belong to `intersection-layouts` and `roundabouts`.
- Paint shapes, colours, symbols and wear belong to `lane-and-road-markings`.
- Curbs belong to `curbs-and-gutters`, walks to `sidewalks`, islands to `medians-and-islands` and grass strips to `boulevards-and-verges`.
- Crossings, ramps and red plates belong to `crosswalks`, `crossover-signs-and-beacons` and `curb-ramps-and-tactile`.
- Cycle facilities beyond their place and width belong to `bike-lanes-and-cycle-tracks`, and speed humps, cushions and bump-outs to `traffic-calming`.
- Stalls and parked cars belong to `on-street-parking` and `parked-vehicles`, and parking signs to `parking-signs`.
- Stops, pads, buses and timetables belong to `bus-stop-signs`, `bus-stop-pads-and-bays` and `grt-network-and-timetables`.
- Vehicle counts and drivers belong to `traffic-population-mix` and `traffic-driver-ai`.
- Pupils, bells and guards belong to `school-enrolment-k12` and `school-drop-off-loops`.
- Pavement ageing and repair belong to `road-wear-and-repair`, and plowing to `snow-clearing`.
- Arterial, local, downtown and rural streets belong to their own items.
