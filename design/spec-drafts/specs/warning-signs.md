# Warning signs

## Summary

Yellow diamonds, tabs, chevrons, checkerboards and striped object markers stand on the approaches they describe across Waterloo and Kitchener. A speed hump has its sign beside it, a sharp bend is announced far enough ahead to brake for, and a dead-end street says so at its mouth. Each sign carries the evidence that placed it, so observed, implied and estimated signs are never confused. The signs advise. They create no legal limit, prompt, sound or score. They bend, break, weather and reflect headlights through the shared face and hardware services.

## References

I read these sources between 20 and 24 December 2026, without the running game, a browser or Blender. Measurements from the running game are quoted from finished dependency specs and named as such. Claims about existing code come from reading it, not from playing.

- [Ontario Traffic Manual Book 6, Warning Signs](https://ontario-traffic-council.s3.amazonaws.com/uploads/2023/01/OTM-Book-6-Warning-Signs.pdf.pdf), July 2001, supplies shapes, sizes, siting distances (Tables 3 and 4), curve selection (Table 5), chevron spacing (Table 7) and the rules for each sign family. Printed page n is PDF page n + 3. Newer drawings in the [local pattern index](../../tools/things/sign-face-generator/patterns.json) add codes that the 2001 text lacks, including Wa-39, Wc-15, Wc-27, Wc-32 and Wc-37.
- [Kingston Traffic Calming Guidelines](https://www.cityofkingston.ca/media/iqjjsrru/transportation_guideline_trafficcalming.pdf), modified 15 July 2024, is another Ontario city's guide. Printed pages 25, 27 and 31 put a Wa-74 facing traffic directly beside each speed hump, speed cushion and raised crosswalk, and on both sides of a one-way street. It treats Wa-33 as optional on kerb extensions and medians. It does not prove a Kitchener installation.
- [Kitchener Traffic Calming](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Calming/FeatureServer/0), read 24 December 2026, places 425 devices. [Kitchener Traffic Signs](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Signs/FeatureServer/0), edited 8 December 2026, holds 14 signs and exactly one warning sign. Contains information licensed under the Open Government Licence – The Corporation of the City of Kitchener.
- [Kitchener Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), edited 14 December 2026, and [Waterloo Roads](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), edited 6 May 2022, supply geometry, class, lanes and posted speed. The survey's locked copies of both layers hold only street names, end streets, flow direction, status and geometry, so this item must lock its own copies with the other fields.
- [Waterloo Street Sign Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/SignInventory/FeatureServer/0), edited 9 October 2020, is an unfinished pilot of 12 rows, four of them near Pittsburgh. One row on William Street East says only "Warning", with no code, size or direction, so it is a survey lead and never a face.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. The [survey lock](../../tools/things/street-furniture-survey/atlas.json) of 19 December holds the mapped humps. Its saved street ways keep no advisory, speed or sign tags. Advisory speeds, signals, roundabouts, merges, woodland and trail crossings come from my Overpass snapshot of 24 December 2026 at 06:51:04 UTC, which is not in the repository. Fetch and lock those layers again before using them.
- [Region of Waterloo, Signs and Signals](https://www.regionofwaterloo.ca/en/living-here/signs-and-signals.aspx), accessed 20 December 2026, says the Region follows provincial guidelines and that overuse weakens warning signs, which supports the thresholds below.
- [Kitchener traffic calming](https://www.kitchener.ca/en/roads-and-cycling/traffic-calming.aspx) and the [Pioneer Tower review](https://www.engagewr.ca/pioneertower), accessed 20 December 2026, describe the local devices. The review says humps calm traffic to 30 to 40 km/h.
- [CBC on deer collisions](https://amp.cbc.ca/news/canada/kitchener-waterloo/watch-out-for-deer-collisions-wellington-county-1.4371647), 11 in Wellington County from 23 to 25 October of an unstated year, and [CTV on deer beside a Waterloo road](https://www.ctvnews.ca/kitchener/article/neighbours-worried-about-deer-living-near-busy-waterloo-road), 18 March 2024, show that deer cross roads here. Neither gives a sign or a usable place.

This is a place asset. It copies nothing from a reference game, so no gameplay footage was timed.

## Player experience

Walking up Ring Road I see a small yellow diamond beside the pavement, level with a mapped hump. From behind I see bare metal, a post and two bolt heads. Another diamond faces drivers coming the other way. Nothing pops up.

Driving, I see a black curved arrow on yellow well before the bend, with a square tab saying 30 km/h beneath it. If I keep going at 50 the road itself is the consequence. The sign never fines me. At a dead-end court, two small NO EXIT diamonds are turned towards me whichever way I arrive. At a street that stops without warning, once headlights work, mine pick out a black and yellow checkerboard. On a wooded road a leaping deer tells me to watch the ditch.

In a good version the spacing makes sense and most quiet streets have none. A bad version sprinkles diamonds everywhere, prints 60 km/h on a 30 km/h bend, faces a sign at oncoming traffic, floats a tab below its post, or shows a mirrored arrow. A sign that vanishes as I walk away also fails.

## Behaviour and numbers

Values marked **chosen** have no local source. All other values carry the source named beside them.

### Evidence decides what appears

Give every candidate exactly one status, and keep its reason and source keys.

| Status | Meaning | Drawn in the world |
|---|---|---|
| `observed` | A dated record or legible photograph shows this sign or this advisory number at this place. | Yes |
| `implied` | A mapped device exists and normal practice puts this sign directly beside it. | Yes, with confidence `inferred` |
| `estimated` | A rule in this spec derives the sign from geometry and posted speed, and the publication threshold is met. | Yes, with confidence `inferred` |
| `candidate` | A rule finds a possible site that misses a threshold or a measurement. | No |
| `rejected` | Evidence shows that the sign is absent or belongs to another owner. | No |

Newer observed evidence replaces implied and estimated evidence at the same slot. An observed absence also replaces them. Two sources within 2.00 m, the survey's inclusive match radius, on the same approach, side and level are compared as one possible sign. At 2.01 m they stay separate until reviewed. Inferred warnings are acceptable because they never change a legal duty. The regulatory spec forbids the same shortcut for STOP signs.

### Sizes and codes

Use the drawing key from the local index. Sizes are millimetres before corner rounding. A diamond's size is the side of its square, so its tip-to-tip width is side × √2 less the rounded corners. The approved Wb-1 at 750 mm measures 1,027.579 mm across, against 1,060.660 mm with sharp corners.

| Subject | Code and size at 60 km/h or less | Size at 70 km/h or more |
|---|---|---|
| Turn, curve, reverse and winding | Wa-1 to Wa-6 L/R, 600, or 750 where Table 5 asks for the oversize sign | 750 |
| Advisory speed tab | Wa-7t, 450 under a 600 sign | 600 under a 750 sign |
| Checkerboard, end or turn | Wa-8, 750, and Wa-8L/R/LR, 900 | 900 and 1,200 |
| Chevron | Wa-9, 450 × 600 | 600 × 750 |
| Hidden intersection | Wa-11A or Wa-13A, 600, with Wa-18t HIDDEN, 600 × 300 | 750, with 900 × 450 |
| Lane ends | Wa-23L/R, 750, with Wa-23t distance tab | 900 |
| No exit | Wa-31, 450 | 600 |
| Object marker | Wa-33L/R, 300 × 900, and Wa-33LR, 450 × 900 | Same |
| Roundabout ahead | Wa-39, 750 | 900 |
| Speed hump | Wa-74, 450, with optional Wa-74t, 450 × 300 | Same |
| Stop, yield and signals ahead | Wb-1 750, Wb-1A 750, Wb-2 600 | 900, 900 and 750 |
| Pedestrians ahead | Wc-7, 750 | 750 |
| Deer | Wc-11, 600 | 900 |
| Bicycle, and shared pedestrian and bicycle crossing | Wc-14 and Wc-15, 600 | 600 |
| Trail crossing | Wc-32, 600, with Wc-32t | 750 |
| Crossover ahead | Wc-27L/R, 600 | 750 |

The pairing of tab size with diamond size is chosen so that the tab never looks wider than its diamond. Keep larger sizes, such as the overhead 2,700 × 3,000 mm Wa-23 and the Wa-32 ramp boards, for sites with evidence.

Book 6 has no hidden driveway sign, and page 41 onward says intersection signs must not stand in for hidden private driveways. Draw a 600 mm yellow diamond with the two centred lines HIDDEN and DRIVEWAY. The generator has no Highway Gothic, only Inter, Barlow Condensed and the project's STOP letters. Use Barlow Condensed 700 at its natural width with 100 mm capitals. By the font files HIDDEN is 362 mm wide and DRIVEWAY 507 mm. In Inter 700 DRIVEWAY is 722 mm and runs off the plate. Put the HIDDEN baseline 40 mm above the diamond's centre and the DRIVEWAY baseline 90 mm below it. The outer letter corners then stay 73 and 57 mm inside the cut edge. Keep the border of Wa-31 and require 15 mm between it and the letters. This layout is chosen, with Wa-31 as the closest standard text diamond. Name the entry `local-hidden-driveway`, use the generator's `profile` family and record its source page and digest, which that family requires.

### Numbers on tabs

The installed generator replaces a number only for Rb-1. Its `ontario()` helper accepts a value for any code and writes it into the face ID without an error, so asking for a Wa-7t of 30 today gives an ID ending in 30 on a plate that still reads 60. Several Book 6 drawings contain a sample number. Wa-7t says 60 km/h, Wa-23t says 300 m, Wa-32 and Wa-32A say 50, and Wa-6t leaves a blank. Never publish a sample.

Milestone 1 extends the generator's value handling to Wa-7t, Wa-6t, Wa-23t, Wa-32 and Wa-32A. It removes only the numeral outlines and sets the requested number at the same height, baseline and optical centre in the generator's own bold font, since the drawing's digits are outlines and not text. A value for any other code fails the build. Valid Wa-7t and ramp values are 10 to 90 km/h in steps of 10. Valid Wa-23t values are 50 to 900 m in steps of 50. Valid Wa-6t values are 0.5 to 9.5 km in steps of 0.5. Both roundings are chosen. An observed number outside a range is accepted if it fits the drawn panel. A value that does not fit fails the build and names the entry. If `ontario()` cannot take the change, write the same faces as `profile` entries. Either way they join the generator's entry list, because `acquireFace` reads only its catalogue. Leave out any tab whose value cannot be produced.

### Which advisory speed

Use an observed advisory first. OpenStreetMap maps 82 ways and three nodes with one. Two of those nodes record a sign and its facing direction. A mapped advisory number is observed evidence for the number. It proves a sign's position only where a node or photograph shows the sign.

Without an observation, estimate it from the road's radius:

V = √(127 × R × (e + f)), rounded down to a multiple of 10 km/h, where R is in metres.

Book 6 page 22 prints 11.7 where this formula has 127. The physical constant is 9.81 × 3.6² = 127.1, so the printed figure is an error. **Never use 11.7.** With it a 54 m radius gives √(11.7 × 54 × 0.21) = 11.5 km/h, where the correct result is √(127 × 54 × 0.21) = 37.95.

Take e = 0 because the survey has no banking data. Take f = 0.21 for a trial speed of 10 to 30, 0.18 for 40 and 50, and 0.15 from 60. These side-friction values are chosen. Test trial speeds upward and keep the highest that passes. The smallest radius allowed is:

| Advisory, km/h | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 |
|---|---|---|---|---|---|---|---|---|
| Minimum radius, m | 15.00 | 33.75 | 69.99 | 109.36 | 188.98 | 257.22 | 335.96 | 425.20 |

The table is rounded to 0.01 m. The formula decides, and equality passes. Below 15.00 m the result is 10 km/h and the site stays a `candidate`, since it is usually a junction. A straight road has infinite radius and gets no sign. An advisory at or above the posted limit is discarded, as page 27 requires.

Measure radius on the joined road centreline, resampled every 5 m, using the heading change between chords of 15 m on either side. Join consecutive samples below 300 m radius that turn the same way. Require at least 20° of total turn. These choices suppress digitizing noise.

### Which curve sign

Follow Table 5. Publish an estimated curve sign only when the posted limit exceeds the advisory by 20 km/h or more on a collector or arterial. A smaller difference stays a `candidate`. This threshold is chosen because Book 6 requires the speed tab from that difference. Observed signs ignore it.

- At an advisory of 30 or less use the turn sign Wa-1. Use the 750 mm size with a tab when the posted limit is 50 or more, and the 600 mm size with no tab at 40.
- At 40 or more use the curve sign Wa-2 for one bend or its reverse form Wa-4 for two. The exception is a 40 advisory on a 100 km/h road, which uses the 750 mm turn sign with a tab. A posted limit of 60 or more with a difference of at least 20 uses the 750 mm size with a tab.
- At a posted limit of 90 or 100, use the gentler Wa-3 or Wa-5 where Table 5 selects it. Below a 10 km/h difference draw only an observed sign.
- Two opposite bends with less than 120 m of straight between them share one reverse sign. From 120 m they get separate signs. When either bend is a turn, keep two separate turn signs, as page 26 describes.
- L and R name the first bend as the approaching driver meets it. The opposite approach normally has the other hand.

### How far ahead

Distances run along the driven path, back from the start of the hazard. Use Table 4 for a hazard that needs a stop or a lower speed, and Table 3 where the driver must judge a complex place such as a lane end.

| Posted, km/h | Table 3, m | Table 4 to 0 | to 20 | to 30 | to 40 | to 50 | to 60 |
|---|---|---|---|---|---|---|---|
| 40 | 140 | 100 | 90 | 80 | – | – | – |
| 50 | 195 | 140 | 130 | 115 | 95 | – | – |
| 60 | 225 | 225 | 215 | 200 | 185 | 160 | – |
| 70 | 250 | 275 | 265 | 255 | 235 | 210 | 185 |
| 80 | 280 | 335 | 325 | 310 | 290 | 270 | 240 |
| 90 | 310 | 395 | 385 | 370 | 355 | 330 | 300 |

At 30 km/h use 115 m from Table 3 and 70 m to a stop. At 100 km/h use 335 m and 465 m. Do not extrapolate to other limits. A road with no posted value stays a `candidate`.

If the exact station is blocked, search upstream in 1 m steps to 1.5 times the distance. A blocked station lies within 15 m of a junction kerb, within 30 m of another sign facing the same way, on a driveway, or inside a tree, wall or shelter. The 15 m, 30 m and 1.5 limits are chosen to keep signs readable one at a time. Never move closer to the hazard. If the search crosses a junction where most traffic joins, or finds no clear place, report the site as a `candidate`. At more than 1.25 times the table distance add a distance tab in 50 m steps.

### Side, height and angle

For a unit travel direction (e, s) in east and south metres, the driver's right is (−s, e). Put a roadside sign 0.73 m beyond the right pavement edge, matching the STOP posts in the existing [street placement](../../tools/streets.mjs). Face the oncoming driver with yaw = atan2(−e, −s). For travel north, (0, −1), right is east and yaw is 0. Placement rows accept yaw from −π up to but not including π, so southbound travel is stored as −π. A zero-length direction is an error.

Use the hardware default of 2.405 m from finished grade to the centre of a single plate. A 450 mm diamond then has its sharp lower corner at 2.405 − 0.318 = 2.087 m and a 750 mm one at 2.405 − 0.530 = 1.875 m. Above a sidewalk or trail raise the lowest corner to at least 2.00 m, chosen to clear a walking head. Leave a 25 mm gap between a diamond's lower corner and the top of its tab, which is the hardware stack gap. When the stack does not fit the 2.780 m exposed shaft, ask for a taller support and never stretch one.

### Each family's siting rule

- **Humps, cushions and raised crosswalks.** Put one Wa-74 for each approach level with the centre of the device, not ahead of it. On a one-way street put both on the single approach, one on each side. Omit the Wa-74t tab unless it is observed. Add Wa-7t only for an observed advisory. Homewood Avenue has a mapped hump with a 30 km/h advisory, so that tab is supported there. If 40 m of clear sight to the sign is not available, add a second Wa-74 upstream with a distance tab at the Table 4 distance to 30 km/h. The 40 m is chosen from 2.5 s at 50 km/h, 34.7 m, rounded up. Merge cushion records whose centres are within 6 m, because side-by-side cushions form one crossing.
- **No exit.** Put Wa-31 on both sides of the entrance, each turned 45° to the centreline of the dead-end road and visible from the crossing road, as page 72 requires. Observed evidence of a single plate wins. A loop is not a dead end. A walkway does not make a road a through road. A road that merely leaves the downloaded area is a cut data edge and is rejected.
- **Checkerboards.** Put Wa-8 beyond an absolute end, in line with the approaching driver. Use Wa-8L or Wa-8R for a one-way escape and Wa-8LR for a T. Omit it at a residential turning circle unless the end cannot be seen from the Table 4 stopping distance, and at a slow urban T controlled by a STOP.
- **Chevrons.** Use at least four Wa-9 on the outside of a bend, with their lower edge 1.5 m above the nearest lane edge. Require them with an advisory tab on a rural or unlit urban bend, not on a lit urban one. Space them by radius from Table 7, using linear interpolation: 15 m at 60 m radius, 20 m at 70 to 115 m, 30 m at 195 to 250 m, 35 m at 350 m, 45 m at 580 m and 80 m at 1,750 m. Below 60 m keep 15 m and above 1,750 m use none, both chosen. The count is max(4, ceiling(length ÷ spacing) + 1). A 30 m bend at 60 m radius gives max(4, 3) = 4, and a 90 m bend gives 7. Keep chevrons on roundabout islands with their owner.
- **Roundabout ahead.** Put one Wa-39 on each entry at the Table 4 distance to 30 km/h.
- **Signal ahead.** Put Wb-2 where a driver cannot see a signal face continuously from the Table 4 stopping distance. An isolated or first signal at 60 km/h or more also qualifies. Isolated means that no other signal lies within 800 m, a chosen distance of 48 s at 60 km/h. Remove a NEW tab 60 days after its recorded start.
- **Stop and yield ahead.** Use Wb-1 and Wb-1A by the same sight test. The regulatory owner supplies the controlled approach.
- **Lane ends.** Put Wa-23L or Wa-23R before a through lane disappears, at the Table 3 distance. L or R names the side of the lane that ends. Never use it for a turn lane, bus bay or parking lane, as page 60 says.
- **Pedestrian, bicycle and trail crossings.** Use Wc-14 where a bicycle route crosses, Wc-15 where people walking and cycling share it, and Wc-7 for a pedestrian crossing outside a normal urban expectation. An estimate needs an uncontrolled crossing of a collector or arterial at least 30 m from a junction, a posted limit of 50 or more, and a blocked view from the Table 4 stopping distance. An ordinary urban crosswalk gets nothing.
- **Deer.** Use Wc-11 where a sign or a repeated crossing is recorded. Book 6 asks for known crossings, one collision a year over five years, or four a year on a section under 1.5 km. No open record meets that test here. As a labelled estimate, use surface roads posted at 60 km/h or more with woodland of at least 2 ha within 40 m on both sides for a total of at least 200 m along one road segment. Sample the road every 10 m and test points 20, 30 and 40 m to each side. These limits are chosen to exclude street trees. Join stretches on one road separated by less than 2 km, then place one sign per direction 20 m before the first woodland. Repeat after a major junction and at least every 8 km. Remove an estimate when the owner confirms there is no sign.
- **Hidden driveways.** Estimate only where a private access meets a road posted at 60 km/h or more and a driver cannot see a car waiting there in time. The needed distance is 2.5v + v² ÷ (2 × 3.4), with v in m/s. That gives 82.5 m at 60, 104.2 m at 70, 128.2 m at 80 and 154.4 m at 90 km/h. The 3.4 m/s² braking rate is chosen. Test from an eye 1.05 m high to a point 0.60 m high and 3 m back from the pavement edge, both chosen. Terrain, buildings and permanent trunks block sight. Leaves, parked cars and people do not count. Side roads use the hidden intersection sign.
- **Object markers.** Slope the stripes at 45° down towards the side on which traffic passes. For an island on the driver's left that is Wa-33L. Put the lower edge at 1.2 m where the marker stands alone. Below a keep-right board, keep the legacy centre of 1.239 m, so a 900 mm marker spans 0.789 to 1.689 m. Today's board starts at 1.848 m, which leaves 0.159 m. The future 900 mm regulatory board centred at 2.405 m starts at 1.955 m, which leaves 0.266 m. Using 1.2 m there would put the marker's top at 2.100 m and overlap the board.

### What drivers do with it

A warning sign supplies advice. `traffic-driver-ai` may read the advisory number, the station and whether the sign is visible, and decides the vehicle's speed. The posted limit stays the legal maximum. An advisory is offered from the point where the driver can see the face until the hazard ends. Being told twice does not slow a car twice. Supply every active advisory and let the driver use the lowest that applies.

No driver reads signs today. [Traffic](../../src/traffic.ts) already limits each car to √(3.04 ÷ curvature) m/s on a bend and brakes for it in advance. A 54 m radius allows 12.8 m/s, while Ring Road's lane speed is 8 m/s, about 29 km/h. The lowest of the lane speed, that bend limit and any advice wins. Advice never raises a speed.

The perception service stops at 40 m and reads print only to 5 m, so it cannot answer for a driver. Use this rule instead. A face is `visible` from its front, within 45° of its facing direction and within 200 times its side length, which is 90 m for a 450 mm sign and 150 m for a 750 mm one. Both limits are chosen. At least one of three sight lines must be clear. They end 0.15 m in front of the plate, at its centre and 0.20 m to each side, because a point on the plate itself lies inside the reach of its own post's barrier. Trace them with `liveScene(ctx, ctx.clock.current(), cabins).hits` from [perception](../../src/things/perception/scene.ts), and ignore the observer's own vehicle. Time it at 150 m before choosing how often to ask.

## States and edge cases

An installed plate is `fitted`, `loose`, `absent` or `retired`. Impact, bending and separation follow the hardware owner. A walking player stops at the post, which does not move. A vehicle and post both receive the hardware service's collision result. A near miss changes neither. When a plate breaks off, the same body leaves the post with its face, dirt and stickers, and the post keeps one empty mount. Picking it up transfers it once. Its return after repair uses a newer repair receipt.

Theft or damage removes visible advice but never changes the bend, hump, legal limit or siting record. A driver may remember the road but may not read a missing sign. Walls, closed doors, terrain and opaque vehicles block sight. Car windows count as clear glass, with the shared transmission of 0.8. Building windows are registered as walls today, so they block. A sign seen from behind gives no message.

A save keeps removal, damage, wear overrides and repair receipts by panel ID. It does not save computed siting, meshes or advice. If a new edition moves a sign that the player removed, the removal follows the panel's permanent ID. If the edition retires that ID, the old removal does not suppress a different sign.

Permanent signs remain in place through the year. Snow, frost, rain, wetness and headlights use the shared surface services. Deer signs stay all year. Leaves can cover a sign but never move it. Temporary dates use Toronto time, include the start day and exclude the end day.

Loading prepares the support and all of its plates together, then shows them in one update. An aborted load releases its files, listeners and handles once. A late face from an earlier generation is released unattached. The generator allows 8 s to load a face and another 8 s to bind it, and the material wait between them has no limit. Add one chosen limit of 20 s for the whole assembly. A face that fails is reported, and the post remains with its collision. Changing a face's content disposes the current plate at once, so test a new value before calling `update`. A refused value then leaves the old plate alone. Never display an old number after content changes. The face handle has no retry call. Release it and acquire a new one. Leaving a page early cancels its request, and returning starts again from the saved state.

The build keeps the previous complete edition when a new one fails. The running game does not. Its placement query tries a page twice and then throws. Catch that, report the page, show no new warning signs there and keep the legacy object markers. Load data after `setup` returns and never let `setup` throw, because one feature that fails at startup stops every feature and the game. A failure in one page then stops nothing else.

Two sources that disagree on hand, number or facing stop publication of that slot and name both keys. A split or reversed road segment may not flip a sign. At a grade separation, compare road level before distance. A feature on the city boundary uses the side and direction of its actual road, so no sign is missing or doubled.

## Interfaces

Put `thing.ts` and `index.ts` in `src/things/warning-signs/`. Put the placement builder, face additions, sources and checks in `tools/things/warning-signs/`. Put published placements and any item-owned models in `public/assets/things/warning-signs/`. Use the current Thing discovery with `ctx.get`, `ctx.signal`, `ctx.onCleanup`, `ctx.saved` and `ctx.checkpoint()`, and `save()` with `version` and `accepts`. `ctx.get` works only for IDs listed in `requires`, and an unknown ID there stops the whole game. List `sign-face-generator`, `street-furniture-survey` and `placement-data` now. Add an unbuilt service's ID only when it ships, in the change that removes its local adapter.

### What this item uses

- [Street furniture survey](street-furniture-survey.md) supplies only `families` and `layersFor('warning-signs')` in the running game. [Placement data](placement-data.md) supplies `register`, `query`, `coverage` and `supportY` there, and the offline `readFamily(owner, family)` in `tools/things/placement-data/cli.mjs`. `supportY` is undefined until the ground page is ready. The selection includes regulatory signs, sand boxes, sign supports, traffic calming and warning signs. The published warning layer has zero rows and the gap `no-open-source`, so this item keeps its own evidence table, offers new observations back in the survey's row format and never writes the survey's files. Register its own rows with `register('warning-signs', family)`, from inputs in `tools/things/warning-signs/placements/` and pages in `public/assets/things/warning-signs/placements/`.
- [Sign face generator](sign-face-generator.md) supplies `compileFace`, `describeFace`, `acquireFace`, `observeFaces` and the face handle. Use owner `warning-signs`, part `panel` and one unique instance per plate, tabs included. Outside `?qa` each call needs an adoption record with its maximum count and support triangles. Use the existing `Content['warning-signs']` fields. None of them holds a speed, so the number lives in the face ID and is repeated in `message`. Set `pattern` to the exact code. The required `restrictionId` holds a key such as `advice:way/27246480`, which no rules service resolves. Pass the published layout digest as `contentKey`. Only `wb-1-en-750-750` of this item's English drawings is currently exported, so add the other faces to the generator's sorted entry list. That changes a shared recipe input and rebuilds every model, which needs Blender.
- [Sign posts and hardware](sign-posts-and-hardware.md) supplies `describe`, `assemble`, `revise`, `observe` and `audit`, and the main, reverse, lower tab and chevron rail sockets. It owns the shaft, fasteners, collision, damage and foundations. It is not installed today. Until it is, use a single legacy round shaft of 0.034 m radius with the existing street barrier in play. Implement the same lease calls in a local adapter, including detach, transfer and repair for the checks, and delete it when the service registers. Until then no impact in play loosens a sign.
- [Regulatory signs](regulatory-signs.md) supplies keep-right hosts and controlled approaches. [Rules of the road](rules-of-the-road.md) supplies posted speeds. Neither is installed. Until they ship, read this item's own locked road tables with posted speeds and the current street plan, and mark missing limits unknown.
- `traffic-calming` has no finished spec. Its wishlist entry owns humps, cushions, bump-outs and crossings. This item needs a device ID, kind, level, centre, travel directions, installed state and dates. No hump is drawn or felt in the game today, so the first signs stand beside a flat road until that item is built. The published survey layer holds only 276 of Kitchener's 425 devices and none from OpenStreetMap, because 149 and 257 records still wait for review. Until then read the two locked source files in `tools/things/street-furniture-survey/placements/traffic-calming/` directly.
- `junction-control-and-signal-timing`, `placement-data`, `damage-model`, `save-state`, `surface-weather-layer`, `night-light-rendering`, `level-of-detail`, `performance-budget` and `capture-harness` keep their existing roles. `road-network-geometry` and `vehicle-headlight-lighting` are not installed. Nothing in play sends the generator a headlight beam yet, so only its QA beam can show the bright return. List a missing one in the build report and never replace it with a private system.

### What this item provides

- `warningsFor(bounds)` returns immutable signs with ID, code, value, transform, approach, station range, level, status, sources and evidence dates.
- `warning(id)` returns one of them. `advisoriesFor(path, from, to)` returns advice in travel order, with km/h, hazard range, sign station and evidence. It returns no legal limit.
- `cueStatus(id, observer, tick)` returns `visible`, `blocked`, `behind`, `absent` or `unloaded`, with the reason.
- `reserveSlot(owner, key)` returns a lease or the current owner's ID. `release()` can be called repeatedly.
- `coverage(bounds)` returns counts by city, family and status, plus every unresolved reason.
- `on(event, listener)` returns an unsubscribe function. Events are `ready`, `changed`, `missing`, `restored`, `failed` and `released`, each sent once after a state is committed. Call each listener on its own, so one that throws or runs slowly is reported and does not stop the others. An unknown event, family or code throws and never returns an empty result.
- `sitingFor(hazard, approach)` exposes the distance and side rule without creating a sign.

Four wishlist items depend on this one. Crossover signs use `sitingFor`, reserve the Wc-27 slots and keep their own beacons. Roundabout signs use the shared Wa-9 and Wa-39 faces, own the central-island chevrons and diagrams, and receive this item's advance diamonds. School signs reuse the diamond shape, siting and mounts and own Wc-1, Wc-2 and Wc-2A. Centreline calming signs request object markers by host ID. Exactly one owner writes each slot.

### Existing game

The only warning objects now drawn are striped boxes inside the 53 `keep` posts from `campus.json`. [Streets](../../src/streets.ts) builds them in `sign()` as a 0.322 × 0.866 m box centred at 1.239 m. All 53 are inside the current play circle.

In milestone 3 replace that box and its three quads with a Wa-33L face at the same centre and yaw. The front of a post is its street-plan angle less π/2. `CampusProps` merges each drawing into a 56 m cell, so one box cannot be hidden alone. Split the box out of `sign()` into its own `addOwned` call, whose release drops the cell's mesh for a rebuild. A feature's context has no route to `CampusProps`, so export a small handle for these 53 callbacks from `streets.ts`. Remove the old pieces only after the replacement is ready. Keep the keep-right board, arrow, shaft and barrier unchanged until the regulatory item adopts them. Both plates use one host. Keep the old box as the fallback for a missing face. Keep the `posts` data shape, which the map, traffic, streaming, tools and tests read. The builder must search `keep`, `streetPlan.posts` and `sign(` in `src/`, `tools/` and `tests/`, record every reader in the build report, and run each matching test. `tests/streets.test.mjs` checks every post, and the generator's `coverage.mjs` counts `keep` posts. Delete no file.

No old warning placement is saved, so no save migration is required.

## Coverage

Build one reproducible audit in `tools/things/warning-signs/audit.mjs`. It locks the inputs, sorts by source key and prints every total below, with any difference from the expected value. I computed these totals with scripts on 24 December 2026. Those scripts and downloads are not in the repository. A recount from the survey's locked files confirms the municipal sign, the device counts, the four planned humps, the 90 cushion crossings and the 17 mapped nodes in play. Every other total is a starting figure until the audit locks its input.

### Known and implied signs

- The Kitchener table has one warning sign, ID 2455212, a 450 mm Wa-31 on a U-channel at 5,689.43 m east and 1,745.75 m south, at Sheridan Court and Melrose Avenue. It shares its point with parking plate 2455211, so both use one host. The recorded orientation is E. Confirm whether that means facing or side before setting yaw.
- OpenStreetMap maps two more signs in Kitchener, both 30 km/h advisories recorded on 4 July 2024. Node 12034880977 stands on Riverbend Drive at (5,586.09, −211.26) with direction 130, and node 12034885494 stands on Bridgeport Road at (4,746.80, −769.51) with direction 280. Each lies 5.3 m from the centreline. These three signs are the whole observed set. The diamond above each tab is not recorded, so take it from the curve rule and label that field inferred.
- OpenStreetMap has warning codes on seven `traffic_sign` nodes in the wider query area. None matched a Waterloo or Kitchener municipal road within 60 m, so none adds a sign.
- Kitchener has 142 speed humps, 102 speed cushions, 37 raised crosswalks, 118 bump-outs and 26 centre medians, or 425 devices. Four humps are labelled planned and wait for evidence of installation. The 102 cushion records form 90 crossings after the 6 m merge. The remaining 138 + 90 + 37 = 265 crossings imply 2 × 265 = 530 Wa-74 signs. No Kitchener device is inside the current play circle.
- Object markers are optional at bump-outs and medians, so 118 bump-outs and 26 × 2 = 52 median ends remain candidates until observed or requested by their host's owner.
- Current play contains 17 mapped calming nodes. Three are islands and 14 are humps, bumps or tables. Four humps are on Ring Road and one table is on a footpath crossing at Seagram Drive. Those five imply ten signs. The other nine are on private lanes or match no public road, so they remain candidates.
- There are 40 mapped advisory ramp ways beside the two cities, 35 in Kitchener and five in Waterloo. Another 26 way records cover ordinary Kitchener streets. Several records describe one street in pieces, so count connected locations and sign directions, never records.

### Estimated signs

- The curve rule finds 231 collector or arterial bends with an advisory below the posted limit, 104 in Waterloo and 127 in Kitchener. Of these, 42 and 24 differ by at least 20 km/h. Two of the 24 are below 15 m radius and stay candidates, which leaves 64 estimates. Fourteen of the 231 lie in current play and 12 pass the threshold. One is Seagram Drive segment 7183, with a 54 m radius. These totals treat each municipal segment alone, skip segments shorter than 60 m, start and stop 15 m from each end, and add one third of every 15 m heading change to estimate the turn. The audit reproduces that pass first, then runs the joined-road rule above, prints the difference and publishes only the joined result.
- Two sources give different roundabout totals. Grouping OpenStreetMap circles within 60 m gives 35 in Waterloo and 42 in Kitchener. Grouping municipal segments gives 31 and 40. Review each difference. Two roundabouts are inside current play.
- The road tables have 107 public dead-end points in Waterloo, six of them in current play, and 555 in Kitchener. A plain count of unshared segment ends in the survey's locked tables gives 224 and 683, so write down the rule that removes private lanes and split carriageways. At most the 662 points give 2 × 662 = 1,324 NO EXIT plates. Some are cut data edges, so reject those before publishing.
- Grouped signals give 13 isolated candidates and 48 more on roads posted at 60 or 70 km/h, for 61 sites to test for sight.
- Explicit merge arrows identify 17 lane-end sites, six in Waterloo and 11 in Kitchener.
- Trail crossings at least 30 m from a junction give 117 uncontrolled collector or arterial candidates in Waterloo and 153 in Kitchener. Fifteen are in current play. The speed and sight tests decide which of the 270 are estimated.
- The deer rule finds eight road pieces with at least 200 m of woodland on both sides. They form six stretches: Wilmot Line, Conservation Drive and Wideman Road in Waterloo, and River Road East, Trussler Road and New Dundee Road in Kitchener. Two directions give 12 signs before repeats. Homer Watson Boulevard, with 190 m, stays a candidate.
- Kitchener's collision table has 39 rows containing DEER. Every one is a street name such as Deer Ridge Drive, so never use that match as evidence of an animal collision.
- No open source lists hidden driveways or checkerboards. Report every tested access and road end, including zero results.

Process every road, service lane, ramp and boundary connection in both cities. World streaming decides which signs can be visited. Report a family with no source as unknown, never as zero.

### Condition

Use the generator's stable mix of 20 percent clean, 65 percent used and 15 percent worn. The generator adds random stickers only to street names, STOP signs and one plaque family, so warning signs get none. An observed condition, stickers included, wins. Do not randomize a code, number, hand or place.

## Art direction

The silhouette is a thin rounded square on its corner, on a folded metal post. Use the generator's 3 mm aluminium blank, 0.5 mm bevel, inlaid black ink and real holes. The yellow is #F6C628, black #15191C and bare back #939C9D. Front roughness is 0.33 and back roughness is 0.56. Use the shared `sign-sheet` and `metals` materials. The yellow returns light towards its source and is not a lamp. The back never glows.

Keep the thin border even around every corner. Keep the number, `km/h` and tab square to the ground. Chevrons and checkerboards need crisp cuts to the edge. Deer legs, bicycle spokes and arrow openings must not fill in at reduced detail. Dirt gathers near bolts and lower edges, and scratches stay small.

Render beside the approved generator face `wb-1-en-750-750`, model `ontario-1028-1028`. Its three levels use 698, 458 and 378 triangles. It proves material, corner and edge quality only. Compare each new drawing with its pinned artwork.

Diamonds and object markers here exceed 500 mm. Even a 450 mm diamond is about 636 mm across its points. The generator checks each plate with its support against 8,000, 2,000 and 500 triangles at the three levels. A plate up to 500 mm, such as a 450 mm tab, gets 2,000, 500 and 100. Charge the post and bolts to the main plate and only its own clips to a tab. One limit cannot cover a diamond and a large tab together: at the smallest level Wb-1 has 378 triangles and the exported 600 × 300 mm tab has 418. Each unbatched plate may use one colour draw and one shadow draw. Use no private textures, so this item adds 0 MB. The shared KTX2 BC7 material arrays cost 6.991040 MB once across all signs, or 27.962000 MB if the device must expand them to RGBA8.

For the present play area, plan for all of these at once: 28 hump assemblies, 24 curve assemblies with 24 tabs, eight roundabout assemblies, 30 crossing assemblies, 12 no exit assemblies and 53 object markers. That is 155 assemblies and 179 plates. It includes candidates and assumes four entries per roundabout. The curve tabs are 600 mm, so every plate uses the larger limit. The gross limits are 179 × 8,000 = 1,432,000, 179 × 2,000 = 358,000 and 179 × 500 = 89,500 triangles in one pass. Ordinary play always draws the full level today, so plan for the first figure. Unbatched faces cost at most 179 colour and 179 shadow draws. Batch identical fixed plates through `street-prop-instancing` when it ships. Recompute the limits on every build. Never remove a real sign to pass.

Reduced levels must keep the outline, border, symbol, post thickness and reflected light. Use a level only where the face service has a matching proof. Its proof must match the exact camera, viewport, pose and state, so in practice a reduced level appears only in QA through `handle.comparison()`. The descent from flight follows the same rule. Without a proof, draw the full level.

## Milestones

```json
[
  {
    "title": "Sign one speed hump from both directions",
    "goal": "Show correctly facing Wa-74 signs at a mapped Ring Road hump, working advisory numbers, one post and barrier each, removal, repair and safe loading."
  },
  {
    "title": "Place every warning family by its rule",
    "goal": "Produce all listed faces, tabs, curve speeds, advance distances, hands, chevrons and road-end boards from fixed road fixtures with an evidence status."
  },
  {
    "title": "Join existing islands and dependent signs",
    "goal": "Replace the 53 striped boxes in place, share hosts and slots with other owners, and offer drivers visible advice without changing legal limits."
  },
  {
    "title": "Publish and audit both cities",
    "goal": "Publish all observed, implied and estimated signs, list every candidate, meet the drawing budget and preserve the same appearance at every distance."
  }
]
```

## Acceptance checks

No check has been run, because nothing in this item is built. Post 215, the 53 keep posts, the faces `wb-1-en-750-750` and `rb-25r-en-600-900`, `walk` and `faceQA` exist today. The milestone named in each check delivers the rest.

Milestone 1 supplies `node tools/things/warning-signs/check.mjs --case N --out DIR` and the local-only controls `warningQA.reset`, `stage`, `place`, `detach`, `transfer`, `repair`, `sample`, `advance`, `fault`, `view`, `stats`, `restore` and `dispose`. Each later milestone extends `stage` with its own families, and an unknown one throws. Milestone 4 adds `audit`, `forceLevel` and `stress`. Run in local Chrome at 960 × 540, scale 1, with fresh storage, an isolated build and `?qa`.

Unless a check says otherwise, use a capture-harness case with `when` set to `2026-10-06T13:00:00-04:00`, `sky` Clear and `seed` 713. `walk.waterloo.set` changes only the sky and minute, and replacing `Date.now` alone leaves the wrong date, because the `/conditions` reply carries its own clock. Use clean, dry, undamaged signs. Wait for `walk.things.ready`, `body.ready`, fonts, `warning-signs/ready` and `walk.materialQA.settled()`, then call `walk.freeze()`. Freezing also stops feature updates, so `advance` steps this item's clock and the generator's fault clock. `view` places its own camera with a 55° vertical lens after `walk.update(0,true)` and before `walk.render()`. The harness's own fixed cameras use 56°. Require `walk.info().blocked` and `.wet` to be false at every player pose, because `walk.go` skips that test in `?qa`. Reset between cases. Test time starts at 0 s after the waits. Staged signs are not saved, so after a reload stage the same panel IDs again before reading them.

**Pose A, the calibration post.** Call `walk.go(-180.8,-19.2,0.334,0.06)`. Record C from (−179.212912, 1.352826, −14.626263), W from (−172.7, 7.669, −6.98) and B from (−182.7, 2.369, −26.98), all aimed at (−180.7, 2.074, −21.98). Record D, the reading view, from (−180.261, 2.074, −20.713), 1.30 m in front of the face, aimed at its centre. For a tab, lower the camera and target to the tab's centre. In D 100 mm covers 40 pixels, against 7 from C. Existing post 215 carries a STOP, which `stage` hides as the generator's QA does. The regulatory spec's author ran C, W and B and measured feet at −0.318 m.

**Pose H, the hump.** OpenStreetMap node 1585304159 is at (−148.42, 145.13), last edited 14 March 2026. The game draws Ring Road there 8.76 m wide and flat. Travel towards node order is (−0.122351, −0.992487). Kerbs lie 4.47 m to its right and 4.28 m to its left. Call `walk.go(-143.790,164.711,0.122658,0.06)`, which is 20 m before the hump and 2.2 m right of centre. Let G be the reported ground height at the feet. Record C at (−143.197, G + 1.671, 169.515) with yaw 0.122658 and pitch 0.06. Record W from (−136, G + 8, 158) aimed at (−148.42, G + 1, 145.13). Record B from (−150.867, G + 2.7, 125.280) aimed at the northbound sign. Record D3 from (−142.892, 147.471) and D4 from (−153.759, 142.766), each 3 m in front of one sign at the height of its centre. I calculated this pose and have not seen it in the game.

1. Milestone 1. In pose H stage the hump at 0 s. Require exactly two Wa-74 plates. The northbound sign centre is 4.47 + 0.73 = 5.20 m to the right, at (−143.259, 144.494) with yaw 0.122658. The southbound one is 4.28 + 0.73 = 5.01 m to the other side, at (−153.392, 145.743) with yaw −3.018934. Allow 0.01 m and 0.001 radians. Each centre is 2.405 m above its own ground, within 0.01 m. C at 1 s shows the yellow front of the northbound sign and the bare back of the southbound one. The northbound diamond is only about 13 pixels high there, so read the symbols from D3 and D4, where they are about 110. W at 2 s shows both posts level with the node. B at 3 s shows bare metal on the northbound sign. No post may touch pavement, a tree or an existing prop.

2. Milestone 1. In pose A stage Wa-74 on post 215 at 0 s and record C, W and B at 1, 2 and 3 s. At 4 s add a 450 mm Wa-7t of 30, then replace it with 10, 40 and 90 at 5, 6 and 7 s, waiting for each face. In D require the exact digits, one `km/h`, equal numeral height and no trace of 60. At 8 s request 0, 35 and 100 as estimated values. Each must be refused by the 10 to 90 multiple-of-10 rule before the face handle is touched, leaving the previous complete 90 tab in place. At 9 s put the existing Wb-1 750 beside the test face and compare yellow, border, edge and roughness. Matching flat yellow samples may differ by at most 2 out of 255 per channel.

3. Milestone 1. Repeat the hardware spec's walking replay, `tools/world/findings/spec-sign-posts-and-hardware/approach.mjs`, with a Wa-74 on post 215. Keep its own 1,280 × 720 case, seed 17 and pitch 0.06, without `walk.freeze()`. Start at rest at (−180.7, −19.2) with yaw 0. Press W from 0 to 1.50 s and S from 1.75 to 2.25 s, and end at 2.50 s. The radii total 0.300 + 0.054 = 0.354 m, so contact is at south −21.98 + 0.354 = −21.626 m. That spec measured contact at 1.35 s. Allow 1 mm and one 60 Hz step. The post and sign do not move, and the player neither passes through nor takes damage. Repeat at yaw 0.334 and require a miss, matching its 0.911355 m closest separation within 1 mm.

4. Milestone 1. In pose A use the local hardware adapter to detach the plate at 1 s, transfer it out at 2 s, unload and return at 3 s, reload the page and stage the same panel ID at 4 s, and repair with a new receipt at 5 s. Require one loose plate, then none, none, none and one fitted plate. The post and barrier count stays one. At 6 s delay a changed face, request a newer face at 7 s and release the older one at 8 s. Only the newer face may appear. At 9 s stall a cold request with the generator's `stall` fault. At a manual 7,999 ms it is pending and at 8,000 ms it reports one failure with the post still solid. A new handle for the same plate then succeeds. Make one listener throw and require the next one to receive its event. Dispose twice and require no remaining listeners, requests or handles. Record C and W after every step.

5. Milestone 2. In pose A show every code and hand in the size table, one per second in table order, then the hidden driveway face. Record C, W, B and D for each. In D compare code, size, colour, cut, hand and sample-free number with the pinned drawing. Require no sign on B. HIDDEN and DRIVEWAY must be complete, 100 mm high and at least 15 mm inside the border. Reject a reversed Wa-1L, a Wa-9 made from the wrong size, and Wa-11A used for a private driveway.

6. Milestone 2. Run the curve rule on circular test roads. At 50 km/h posted, radii of 14.99, 15.01, 33.74, 33.76, 69.98, 70.00, 109.35 and 109.37 m give 10, 20, 20, 30, 30, 40, 40 and no sign, because the last advisory equals the limit. The first is a candidate. At 54 m the result is 30 km/h. Require a failure if the constant is changed to 11.7, which gives 10. For a 30 result require a 750 mm Wa-1 and a 600 mm tab, 115 m before the bend. For a 40 result require a candidate, since 50 − 40 = 10. Then set posted 40 with a 20 result and require a 600 mm Wa-1 without a tab. Two opposite 40 km/h bends on a 60 km/h road with 119.99 m of straight between them give one reverse sign, while 120 m gives two signs. In pose A show the 30 result and record C, W and D.

7. Milestone 2. Use a straight, north-running test road with its right edge 4 m from the centre and a hazard at south 0. For posted 40, 50, 60 and 80 and a target of 30, require sign stations at south 80, 115, 200 and 310 m, east 4.73 m and yaw 0. Reverse the travel direction and require south −115 m, west 4.73 m and a stored yaw of −π at 50 km/h. At 50 km/h block stations 115 through 142 m. Require station 143 with no distance tab, because 143 ÷ 115 = 1.243 is below 1.25. Block 143 as well and require station 144 with a 150 m tab, because 144 ÷ 115 = 1.252 is above 1.25 and 144 rounds to 150. Block through 172 m, the last whole step below 1.5 × 115 = 172.5 m, and require a candidate with no sign. Never return a station below 115 m.

   Repeat on a dead-end side road. Require two NO EXIT plates at its mouth, one at +45° and one at −45° to its centreline. Change the end to a clipped data edge and require zero. For chevrons on a 60 m radius, lengths of 30 and 90 m give 4 and 7 signs on the outside only, with lower edges 1.5 m above the lane edge. Record each in plan and from an eye 1.05 m high.

8. Milestone 2. Test every publication boundary with one value changed at a time. A signal with another 799.99 m away is not isolated and one at 800.01 m is. A woodland stretch of 199.99 m is a candidate and 200 m is an estimate. So are areas of 1.99 and 2.00 ha. A crossing 29.99 m from a junction is excluded and one at 30 m is considered. At 60 km/h a driveway visible from 82.6 m needs no sign, while 82.4 m does, because the required distance is 41.67 + 40.85 = 82.5 m. Siting runs offline on fixture shapes marked solid, open or clear. Put a solid wall, an open doorway and a clear pane across separate copies. Only the wall blocks permanent sight. Show the deer and hidden driveway results in pose A from C, W and D.

9. Milestone 3. Load every existing keep post, wait for its Wa-33L and compare transforms with the street plan after `pommelPost` corrections. Require 53 markers, 53 keep-right boards, 53 posts and zero old striped boxes. Each marker spans 0.789 to 1.689 m above its post origin and its stripes fall towards the traffic side, the viewer's right, as the old box's do. Set the player 6 m in front along the board's facing direction and 1.2 m to its right, looking at the marker. For the first index, 0, that is (−748.779, −331.227) at yaw 2.2236. For the last, 255, it is (−553.750, −936.619) at yaw 0.6474. The middle index, 175, has a power pole on its sight line, so use the next, 176, at (−267.503, 464.234) and yaw 1.2110. I calculated these poses. Record the normal chase view, a wide view from 12 m ahead, 6 m right and 6 m up, and a rear view. If a pose is blocked, use the next index and report it. Force one face to fail and require its old striped box to remain with one post. Leave beyond 211 m and return below 182 m, and require the same single marker.

10. Milestone 3. In pose A create test requests from crossover, roundabout, school and centreline calming owners at 1, 2, 3 and 4 s. The check supplies four stand-in owners, because those items are not built. Require four separate leases, one owner per slot and no duplicate post. At 5 s a second owner requests the first slot and receives the first owner's ID. Release twice at 6 s and require one release event. At 7 s move a scripted observer past a 30 advisory on a 50 km/h test path. `advisoriesFor` returns 30 and the legal limit still reads 50. Use a fixed legal fixture of 50 until the rules service is installed, and say so in the report. `cueStatus` reads `visible` in front, `behind` past the sign and `blocked` beyond its reading distance or with an opaque test vehicle across all three sight lines at 8 s. At 9 s remove the sign and require `absent`, no visible advice and the same 50 legal limit and physical bend. Record C and W throughout.

11. Milestone 4. Build the locked input in both page orders and require identical files. Print every count in Coverage beside its script output and explain each difference. These must match exactly: three observed Kitchener signs, one municipal and two from OpenStreetMap, 265 merged installed calming crossings, 530 implied hump signs, zero Kitchener hump signs in current play and zero deer records from street names. If the locked roads match the editions in References, require 64 curve estimates from the separate-segment pass before site blocking. Print every change made by the joined pass. Require every input to have one status and reason. Swap one road's point order and require the same physical sign positions and faces. Remove one source page and require the build to fail while retaining the previous complete edition. Serve one missing page to the game and require play to continue without that page's signs. In pose H record C and W from the published list and require the same two signs as check 1.

12. Milestone 4. In pose A and pose H capture C, W and B, then look straight down from 17, 72 and 200.647 m above C, the generator's flight heights. From there a plate shows only its 3 mm edge, so require no flash or missing post. Force each level through `handle.comparison()` with the same frozen post, lighting and pixel position. Repeat C at minute 1,260 in Clear and Rain, with and without the generator's 10 lux eye beam. Compare each level with full detail. A level passes with identical outline and transparency and at most 1/255 difference per pixel and channel. Require at least one cheaper level to pass and the automatic choice to use full detail without a matching proof. Block the beam and require no bright yellow ghost.

13. Milestone 4. In pose A compare the legacy scene, an empty mount and four Wa-74 replacements from C and W. After five warm frames, time 20 with a one-pixel read at (720, 450). Read `walk.info().calls` and `triangles` straight after each render. Sort the 20 times and use entries 10 and 19. Charge the local hardware adapter in the same way. Four faces add at most 8 draws and 4 × 8,000 × 2 = 64,000 triangles across colour and shadow, including their supports. They add at most 2 ms at entry 10 and 4 ms at entry 19 over the paired legacy control, and 0 MB of private textures. Both time limits are chosen and untimed.

   Next force the 155-assembly planning list into one test view. Require no more than 1,432,000, 358,000 and 89,500 triangles in one colour pass at the three forced levels, and no more than 179 colour and 179 shadow face draws. Make one plate one triangle too heavy and require rejection. Restore the view and require its original counters.

## Out of scope

Road rules own legal limits and penalties. Traffic calming owns the physical humps, cushions, crossings and bump-outs. Road markings own white hump triangles. Roundabout signs own central-island chevrons and diagrams. Crossover and school signs own their beacons and legal messages. Rail crossing warnings, orange construction signs, parking plates, speed displays and animal behaviour belong to their named items. Sign hardware, physics and damage own bending, breaking and repair. The survey owns shared evidence collection, and world streaming decides which places can be reached.
