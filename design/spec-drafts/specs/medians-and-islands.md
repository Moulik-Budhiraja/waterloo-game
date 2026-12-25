# Medians and traffic islands

## Summary

Build every raised median, painted median, splitter and pedestrian refuge in Waterloo and Kitchener, each with its real outline, top, curb and nose. Cars that hit one climb it, bounce or scrape according to its shape. People on a planned trip stop halfway, inside the cut, and wait for a gap.

The game already draws 37 medians, and they have three faults. Each is a curb lip around a sunken middle, like an empty tray. Fifteen of them show plain concrete or turf where the city's 2026 aerial photograph shows something else. Three are not there at all in real life, while five real raised islands are missing.

This item owns the tops, noses, joints, cuts, bed planting and waiting places. Out of scope lists what it leaves to others.

## References

All sources were read on 24 December 2026. Nobody ran the game or played a video for this spec. Values marked "chosen" are mine.

### Drawings

- [Region of Waterloo standard specifications, January 2026](https://www.regionofwaterloo.ca/media/iuvpxzq2/contract_supplemental_general_conditions_and_standard_specifications_2026.pdf).
  - RMW SD 229, Standard Median Island, page 174: at least 1.75 m wide. Each end has a "drop bullnose" 1.8 m long that rises from road level to full height, with 3.0 m side arcs and a 0.5 m tip radius. The top has a 1 % crown, saw-cut joints every 5 m and a grooved joint along the curb line.
  - RMW SD 217, Pedestrian Refuge Island, page 162: at least 12.0 m long, 2.5 m wide and never under 2.0 m, with tapering ends, a staggered 3.0 m cut, four tactile plates on each side, solid yellow approach lines 10 cm wide, and curb faces painted yellow.
  - RMW SD 220, Channelized Right Turn Lanes, page 165: noses rise to full height over at least 1.5 m, crossings are at least 2.5 m wide, and the outer side is impressed concrete in a random field stone pattern of about 200 mm.
- [Waterloo CW-241, Pedestrian Refuge Island, May 2023](https://www.waterloo.ca/media/vtxdr5bj/241-pedestrian-refuge-island.pdf): at least 12.0 m long and 3.0 m wide, never under 2.0 m, semicircular ends of 1.5 m radius, a staggered cut at least 2.5 m wide and flush with the asphalt, 0.3 m inner corners, a semi-mountable curb, plates set 150 mm behind it, and saw-cut joints.
- [Waterloo CW-226, channelized islands, May 2023](https://www.waterloo.ca/media/nkmkcmog/226-drespressed-curb-details-for-channalized-islands.pdf): crossings at least 2.5 m wide, a slope of at most 5 % and rust-coloured cast iron plates.
- [Kitchener Development Manual, summer 2021](https://www.kitchener.ca/media/i3fma4r4/dsd_eng_development_manual_2021.pdf), page 59: a low median at a trailhead is at most 1.0 m wide and at least 2.0 m long, half oval, with a semi-mountable curb and a coloured concrete top.
- [Kitchener standard specifications, January 2026](https://www.kitchener.ca/media/d4dhlt5d/dsd_eng_general_conditions-and-standard-specifications_january-2026.pdf#page=60), page 60: impressed concrete uses a double soldier course behind the curb, or a single soldier course around a cobble stone field on wider areas. Joints in the stamp are at most 6.5 mm wide and deep.
- [Region planting guidelines, June 2024](https://www.regionofwaterloo.ca/media/xejp5t5f/row-streetscape-planting-guidelines-june-2024.pdf), section 2.12 and Appendix B: two or three species in large masses, plants in a daylight triangle at most 600 mm high, and an approved list with feather reed grass, switch grass and catmint.

### Where they are

- [City of Waterloo spring 2026 aerial photograph](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, 0.10 m per pixel. This is the measuring source for Waterloo.
- [Kitchener Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), edited 14 December 2026: 192 rows carry `MEDIAN_TYPE` YES, 28,316 m in all.
- [Kitchener Traffic_Calming](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Calming/FeatureServer/0): 26 active rows of type CENTRE MEDIAN. Each marks the place and never the island's length.
- [OpenStreetMap](https://www.openstreetmap.org/relation/2062154) for Waterloo and [Kitchener](https://www.openstreetmap.org/relation/2062153), data of 24 December 2026, © OpenStreetMap contributors, ODbL. Waterloo has 252 ways tagged `footway=traffic_island` and Kitchener has 275. One way is in both, so there are 252 + 275 − 1 = 526. With the other island tags there are 754 features, which join into 547 places when neighbours within 8 m are merged.

### Conflicts in the evidence

- RMW SD 217 paints refuge curbs yellow. None of the six islands measured has yellow curbs. Paint them only where a photograph shows it.
- CW-241 labels its curb both OPSD 600.090 and 600.900. I take 600.090, the semi-mountable curb, as intended. The province's drawing was not found, so the curb owner's semi-mountable profile stands in.
- [Arterial roads](arterial-roads.md) lists concrete medians on Columbia Street West at (−160, −618) and (−99, −644). The 2026 photograph shows grass at the first. At the second, grass ends and a stamped concrete section begins.
- `MEDIAN_TYPE` is not a full list. Arterial roads found 23.68 km of dual carriageway flagged NO.

### In the game

- [streets.mjs](../../tools/streets.mjs) function `reconstructRoad` makes the medians. [streets.ts](../../src/streets.ts) draws their curbs, [ring.ts](../../src/things/ground-surfaces/ring.ts) makes them solid, and [height.ts](../../src/height.ts) holds the ground. [albert-separator.ts](../../src/albert-separator.ts) is one island already built by hand, and the best model for a solid top.
- Read [intersection layouts](intersection-layouts.md), [curbs and gutters](curbs-and-gutters.md), [curb ramps and tactile](curb-ramps-and-tactile.md), [crosswalks](crosswalks.md), [collector streets](collector-streets.md), [roundabouts](roundabouts.md) and [vehicle handling](vehicle-handling-physics.md) first. These are specs and none has a module in `src/things` today. `ground-surfaces`, `world-streaming`, `navigation`, `physics-and-ragdoll`, `seasonal-phenology` and `capture-harness` are built.

## Player experience

You reach Phillip Street at the trail. In the middle, between two yellow lines, sits a pale concrete island about as long as a city bus, with a sign at each tip. Two rust-red plates mark a gap cut through it. You stop in it with a curb at each shoulder, watch a car go past a metre away, and finish the crossing.

Someone on a planned trip is already in the gap. They stand between the plates, facing the lane they still have to cross, and step off when a gap comes.

On University Avenue the median is a solid bank of grass, right up to the curb's shoulder. Near the ION line on Columbia Street the grass gives way to pale concrete edged with two red bands. On Father David Bauer Drive the middle is a strip of brown mulch and clumped grasses, with a tree every few metres.

Drive at a median side-on and the front wheels thump up, and you are across it or stuck on it. Drive at the rounded tip of a concrete island at speed and the tip works as a short ramp: the nose lifts, the body rocks on its springs, and you are up on the top.

**Good:** you can read from the driver's seat whether the middle of the road is paint, concrete, turf or planting.

**Bad:** a curb ring round a hollow. A turf median shown as bare concrete. An invisible step where there is only paint. A walker frozen on a yellow line. A car flicked into the air by a scripted push.

## Behaviour and numbers

Coordinates are metres east, up and south. Angles are radians. A patch number is an index in `streetPlan.patches`.

### What is wrong today

A Node script read the finished ground height across seven medians. Heights are above a straight line joining the road 3 m outside each edge.

| Patch | Place | Width | Road beside curb | Curb top | Just inside curb | Middle |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Columbia Street West | 4.85 m | 0.086 m | 0.246 m | 0.108 m | 0.162 m |
| 3 | Columbia Street West | 3.89 m | 0.063 m | 0.218 m | 0.079 m | 0.106 m |
| 5 | Columbia near ION | 3.53 m | 0.089 m | 0.245 m | 0.106 m | 0.117 m |
| 12 | North Campus Road | 7.49 m | 0.202 m | 0.378 m | 0.248 m | 0.363 m |
| 18 | University Avenue West | 6.32 m | 0.111 m | 0.281 m | 0.148 m | 0.258 m |
| 42 | University Avenue West | 3.67 m | 0.110 m | 0.266 m | 0.127 m | 0.138 m |
| 60 | Father David Bauer | 3.54 m | 0.050 m | 0.205 m | 0.065 m | 0.090 m |

The surveyed ground already holds part of each median's rise, blurred over its 2 m grid. Over 1,102 sections on 31 medians the middle is 0.110 m above the road 1.8 m outside the edges at the median, and 80 % of sections fall between 0.008 and 0.179 m. The curb then adds 0.145 m on top of that blurred slope. The result is a curb up to 0.378 m above the road with a drop behind it.

Do not add 0.145 m to the middle. That would count the rise twice.

### Heights

Build each median from its rim inward.

1. **Road line.** Take the flow line and crossfall from `curbSection`, which the curb and road owners supply. Until they exist, fit a straight line to surveyed heights 3.0, 4.0 and 5.0 m outside the curb and extend it to the curb face. The distances are chosen to clear the blur of a 2 m cell. If the road on that side is narrower than 5 m, use 2.5, 3.0 and 3.5 m.
2. **Asphalt.** Replace the blurred rise with that line, from the curb face out to 3.0 m, where the correction must be zero. Use a `Grade` in the one list that [layout.ts](../../src/layout.ts) passes to `Ground.grade` while the map is being built. Never call `Ground.grade` from this item's `setup`, because each call erases every earlier grade on campus. A grade must return the old height unchanged on the edge of its box.
3. **Rim.** The curb profile comes from the curb owner: barrier 150 mm above the flow line and 120 mm above the asphalt, or semi-mountable 75 mm and 45 mm. Without that module, today's strip gives 0.145 m above the corrected road for both.
4. **Concrete top.** It starts flush with the back of the curb, with a grooved joint, and rises 1 % toward the middle line. A 3.0 m island rises 1.5 m × 0.01 = 15 mm.
5. **Turf.** The soil line starts 10 mm below the back of the curb (chosen, so blades finish level with it) and joins the two rims straight across. Where the survey is higher than that line, keep the survey from 1.0 m in and blend over that first metre (chosen). North Campus Road keeps its real bank this way.
6. **Planted bed.** As turf, with the soil 40 mm below the edging (chosen, so mulch does not spill in the picture).

Tops are exact triangle strips from one curb back to the other. Register them in the same tile build as the curb strips. Today `Corridor.sections` returns only six-point curb strips, and `Surfaces.compile` gives every one of their faces code 3, concrete. Milestone 1 adds a top part with its own code: 1 for turf, 2 for a bed, 3 for concrete. Remove the terrain triangles beneath. Put sections at most 4 m apart, at every bend, joint line change, cut and nose. Never use a height grid for the vertical faces.

The streamed map holds only the grid heights that were read when it was packed, and it throws "Missing height query" for any other. So rebuild the `world-streaming`, `ground-surfaces` and `navigation` packs, `cover.bin` and the land pictures in the same change as the grades.

### Nose shapes

| Name | Shape | Used for | Source |
| --- | --- | --- | --- |
| `bullnose` | Plan arcs of 3.0 m to a 0.5 m tip. The whole nose ramps from road level to rim over 1.8 m. | Raised concrete medians and turn islands | RMW SD 229 |
| `round` | Semicircle with radius half the width, curb at full height all the way round | Grass and planted medians, and refuges with the CW-241 plan | Photograph, CW-241 |
| `taper` | Sides close along the lane edge to a 0.5 m tip | Refuges where lanes shift, and Regional refuges | RMW SD 217 |
| `block` | Straight end, corners of 1.0 m radius | Keats Way refuge | Photograph |
| `flare` | Outline from intersection layouts, rim reached over at least 1.5 m | Channel islands | RMW SD 220 |
| `splitter` | Outline and taper from roundabouts: 3.0 m down to 25 mm | Roundabout splitters | [Roundabouts](roundabouts.md) |
| `oval` | Half oval, at most 1.0 m wide and at least 2.0 m long | Trailheads | Kitchener manual |
| `paint` | Two yellow lines meeting or running on | Painted medians | Photograph |

On a `bullnose` the height at distance s from the tip is rim × s ÷ 1.8. With a rim 0.120 m above the asphalt the slope is atan(0.120 ÷ 1.8) = 3.81°. The tip edge is flush within 5 mm. Turf medians have no ramp, as in the photograph. `curbSections` lowers only the last 1.12 m of an open line today and draws every closed ring at full height, so milestone 1 gives it a height factor for each station.

Where the photograph shows the end, fit the nose to it and hold back one edge point. Accept within 0.30 m and reject at 0.31 m, as intersection layouts does. If a nose cannot be seen, use the table by top type.

### Curbs by type

| Island | Curb family |
| --- | --- |
| Regional medians and splitters | Barrier |
| Waterloo refuges, trailhead ovals | Semi-mountable, unless the photograph shows a tall face |
| Keats Way refuge | Face height 0.15 m, from collector streets |
| Kitchener medians | Barrier, the manual's default |
| Painted medians | None |

There is one curb per island. This item sends outline, family and nose heights through `stageCurbEdit` once the curb item is built, and through `streetPlan.curbs` until then. It never lays a second curb.

### Top finish

Evidence always wins. If there is none, use the existing rule, flagged `guessed`: grass above 3.8 m wide, plain concrete from 0.47 to 3.8 m, and paint below that. Never guess stamped concrete or a planted bed.

- **Plain concrete:** light broom texture across the island, saw cuts every 5 m, 6 mm wide, and one grooved joint 0.20 m inside the curb back (chosen).
- **Field stone stamp:** irregular 200 mm units. Region turn islands.
- **Cobble and soldier stamp:** one 0.20 m soldier course round a cobble field. Under 1.2 m wide, soldier courses only. Kitchener.
- **Red band:** two bands 0.7 m wide with pale concrete between, on Columbia Street by the ION crossing.
- **Turf:** lawn class "Boulevard" from [lawn grass](lawn-grass-system.md).

Stamp joints live in the normal map and do not move feet or wheels.

### The 37 medians on the map

Readings are from the 2026 photograph. "Hold" means the class is right and only heights and noses change.

| Patch | Today | Real | Action |
| --- | --- | --- | --- |
| 1 to 4, 13, 14, 18, 19, 41, 43, 44, 84, 85 | grass | grass | Hold. `round` noses. Patch 1's west nose moves out about 1 m. The west end of patch 43 becomes a concrete tip, a crossing cut and then turf at (−259.8, 474.2) |
| 5 | concrete | grass, then stamped | Turf to (−98.3, −646.5). Red-band concrete from there to a `round` tip near (−86.3, −652.9), about 13.6 m |
| 17, 42, 58, 59, 60, 61, 62 | concrete | grass | Turf. The north-west nose of 42 moves out about 3 m. The south-west end of 58 becomes paint |
| 63, 64 | concrete | planted bed | Bed with edging |
| 65 | grass | planted bed | Bed with edging |
| 66 | concrete | planted garden | Bed with boulders, trees and three solar panels. Refit the outline |
| 12 | grass | beds and turf | Bed ends, turf middle, and white hatching beside it |
| 20 | concrete, 33.9 m | concrete, shifted | The raised part starts near (341.4, −125.7) and runs south-west past the crossing at (334, −114). North-east of it is a yellow line |
| 40 | concrete | concrete, turf at the east end | Hold the narrow part. Turf where the photograph shows it, near x = −830 |
| 45 | concrete | concrete, then a yellow line | Shift the outline about 1 m south. Paint where only a line shows |
| 50 | concrete, 40.3 m | short refuge in a painted median | See refuges |
| 51, 52, 57 | concrete | paint | Remove the solids. Lay the lines the photograph shows |
| 55 | concrete, 5.7 m | wide concrete island | Remove. Build the real island: `bullnose` tip at (301.65, 166.1), about 5.3 m wide near the tip and narrowing westward |
| 56 | grass | grass with a concrete cut | Hold. Cut about 3.2 m wide at (387.7, 199.1). The west nose moves out about 1 m |
| 0, 39 | concrete | grass, misplaced | Outside the 1,300 m circle. Refit in milestone 4 |

Of the 4,510 m² drawn as concrete, patches 0, 5, 17, 39, 42 and 58 to 62 (2,281 m²) are grass and patches 63, 64 and 66 (1,006 m²) are planted. That is 3,287 ÷ 4,510 = 73 % wrong by area.

The raised cuts are missing too, although the walking rows are not. Each place below already has a short foot row on the median between two crossing rows, so people step over the lip there today. OpenStreetMap maps cuts on Father David Bauer Drive at (421.7, 640.6), (517.6, 585.0), (575.3, 569.4), (744.7, 546.7), (848.4, 532.5), (975.3, 544.3), (1029.9, 561.3) and (1096.1, 581.4), and on Columbia Street West at (−1091.8, −161.4), (−712.6, −348.6) and (−97.2, −649.2). I viewed (575.3, 569.4), (975.3, 544.3) and (−1091.8, −161.4), and they are real. Check the others first.

### Refuges to add

All lie in a painted median between solid yellow lines.

| Refuge | Centre | End to end | Width | Cut, with its centre |
| --- | --- | --- | --- | --- |
| Phillip at Path 2 East | (390.0, −362.7) | (387.5, −368.1) to (392.6, −357.3), 11.9 m | 2.4 m | 2.5 m, straight, (389.44, −363.94) |
| Phillip, middle | (281.0, −564.2) | (278.7, −569.9) to (283.2, −558.6), 12.1 m | 2.4 m, `taper` | 2.5 m, staggered, (280.25, −565.11) |
| Phillip, trail north | (237.4, −644.8) | (235.0, −650.0) to (239.9, −639.5), 11.6 m | 2.3 m | 2.5 m, one plate field, (236.92, −644.99) |
| Phillip near Columbia | (68.2, −985.9) | 9.4 and 11.1 m in two readings | 2.4 m | 2.4 m, staggered, (68.26, −986.55) |
| Keats Way | (−364.2, 1059.5) | 11.8 m | 3.1 m, `block` | 3.0 m, (−364.54, 1058.66) |
| Westmount Road North | (316.1, 1045.3) | (313.7, 1039.8) to (318.5, 1050.8), 12.0 m | 3.0 m | none, plain island |

These are single readings, good to about 0.3 m. Read each a second time when fitting. The one near Columbia replaces patch 50, whose other 29 m or so become yellow hatching. That leaves five new raised islands. The cut centres are the middles of foot rows 2946, 2328, 1626, 4157 and 4033, which lie 0.4 to 1.4 m along the island from its centre. Keep the cut on the walking row unless the second reading moves both.

The Westmount island sits on a mapped crossing with no cut in the photograph, so nobody waits there until the crossing owner settles it.

The inside corners of a cut have a 0.3 m radius. The cut floor is level with the road, within 5 mm at each edge.

### Painted medians

A painted median has no height, no collision and no waiting place. Send its boundary to [lane and road markings](lane-and-road-markings.md), which owns the paint. At Phillip the photograph shows solid yellow edges with yellow bars across at about 4.7 m spacing and 0.3 m thick. Cars may drive over it and tyres feel only asphalt.

### Lanes beside islands

A body must clear the curb face by 0.30 m (chosen, the same limit as the held-back fit). The widest `Traffic` car is 1.93 m, so its half width is 0.965 m. A bus is 1.275 m. A script measured each drive lane against the whole island, at full width to its rounded ends.

| Refuge | Nearest lane to middle line | Car clearance | Bus clearance |
| --- | --- | --- | --- |
| Path 2 East, lane 16 | 2.996 m | 0.831 m | 0.521 m |
| Phillip middle, lane 16 | 2.542 m | 0.377 m | 0.067 m |
| Trail north, lane 16 | 2.809 m | 0.694 m | 0.384 m |
| Near Columbia, lane 17 | 2.286 m | 0.121 m | −0.189 m |
| Westmount | 3.160 m | 0.695 m | 0.385 m |

- **Near Columbia:** a car is 0.18 m short and a bus 0.49 m. Ask the road owner to move lane 17 out by 0.49 m along the island, with 20 m tapers. Until that ships, this item applies the move itself before it places the island.
- **Phillip middle:** cars fit. A bus is 0.24 m short, so move lane 16 out by that much.
- **Keats Way:** 2.146 − 1.55 − 0.965 is below zero. [Collector streets](collector-streets.md) moves those lanes to 3.6 m. This item applies the same move if that has not shipped.

I found no code that drives a bus on either street today, and buses are not `Traffic` cars, so the bus figures are geometry only. The scripted resale car's path along Phillip Street stays at least 1.34 m from the three northern faces.

### Cars and islands

Nothing is scripted. No code adds an impulse when a car touches an island. Today each wheel reads the ground height straight under its hub, so a curb shortens a spring at once and no tyre rolls up the face.

- **Car, side-on to a barrier curb:** it thumps, pitches and either mounts, scrapes or stops, by speed. Today's body box is only 0.16 m above the road and catches real curbs. [Vehicle handling](vehicle-handling-physics.md) recorded a sedan scraping both median curbs here at 40 km/h. Its 7° of pitch and 0.11 s in the air come from its prototype, and its milestone 8 adds the clearance.
- **Car, nose-on to a `bullnose`:** any launch comes from the 3.81° ramp. A rigid point on the middle of it leaves at v × 0.12 ÷ 1.8 upward and returns after twice that ÷ 9.81: 0.08, 0.15, 0.23 and 0.34 s at 20, 40, 60 and 90 km/h. But a sedan's wheels run 0.747 m each side of the middle, where the rounded tip has already curved away. They first meet the island about 0.95 m from the tip, as a 63 mm step, and then climb the rest.

Today's springs take up most of what is left. They hang 0.20 m, and at 90 km/h even the rigid point rises only 1.67² ÷ 19.62 = 0.14 m. A two-axle calculation with the formula in [wheels.ts](../../src/things/physics-and-ragdoll/wheels.ts) never lifted all four wheels. The lowest total wheel load was 88, 85, 83 and 82 % of the car's weight at the four speeds. So today's car bumps over a nose and does not fly. Real air time belongs to vehicle handling.

Resident drivers never plan a path over a raised island. Today's `Traffic` cars only follow lanes, so this holds if the lanes clear the islands. Driving off after a push needs [traffic driver AI](traffic-driver-ai.md), which is not built.

A person can step up a rim with the normal step rule and walk along any top. No resident rides a bicycle on the streets yet.

### Waiting halfway

A cut has waiting places only when at least 0.61 m is left between the curb faces, the rule in intersection layouts.

Daily walkers in `Crowd` stroll up and down one street row and only take rows longer than 10.78 m. Each half here is about 5 m, so none of them ever crosses at these refuges. Only residents guided by [navigation](../../src/things/navigation/index.ts) can use one, and only messaging guides people today, for meetings. Milestone 2 proves it with fixture trips, and ordinary use arrives with [daily routine planner](daily-routine-planner.md).

- **Where:** a row on the island's middle line, inside the cut, 0.90 m apart (chosen), with 0.30 m kept from each side wall. A 2.5 m cut holds floor((2.5 − 0.6) ÷ 0.9) + 1 = 3 people, and so does Keats Way. The 2.4 m cut holds two, because navigation wants more than 0.30 m to the edge.
- **Off the plates:** a plate is 0.61 m deep and set 0.15 m behind the curb. A 2.4 m island leaves 2.4 − 2 × 0.76 = 0.88 m of smooth concrete, enough for a body 0.60 m wide. Where there is one plate field, people stand on its middle.
- **Two trips:** `nav.plan` takes a goal beside a row if the body fits its width. Plan the first trip to the claimed place and the second from there. Widen the foot row on the island from 2.25 m to the cut's width, or the outer places are refused.
- **Trips that pass straight through:** a gate stops a walker at the end of the row before it. At Path 2 East that is 1.25 to 1.29 m from the middle line, outside the 1.20 m half width and so in the lane. Shorten each foot row to 0.32 m about the middle line and lengthen the crossing rows to meet it. Navigation frees a crossing once the walker is 0.30 m past it, so 0.32 m is enough.
- **Standing still:** navigation drops its guidance on arrival and the resident would snap back to a daily stroll. This item must set its own entry in `people.guidance` on that same tick, update it after navigation, and clear it when the second trip starts.
- **Bicycles:** 1.80 m long, held across the island, one place each. On 2.4 m that leaves 0.30 m at each end. Below 2.0 m a cyclist needs both halves clear at once.
- **Facing:** toward the next lane, turning within 0.5 s of arriving (chosen).
- **Going on:** one gate per half, named `cross:` and the row number. Navigation lets one actor at a time onto a gate, so a group crosses each half one by one. Someone starts toward the island only if a place is free.
- **Grant:** start when the nearest car in the next half is further away in time than the walk plus 1.0 s (chosen margin). At Path 2 East the far row ends 6.22 m from the middle line, so at 1.2 m/s that is 5.18 + 1.0 = 6.18 s. Once someone is on a gate, `nav.holdingLimit` already stops cars within 45 m for them. When [crosswalks](crosswalks.md) is built, release these gates and use `requestCrossing`, since a second gate with the same name throws.
- **Patience:** a person waits as long as it takes. After 45 s (chosen) they shift weight and look both ways.

### Planting

Beds on Father David Bauer Drive are strips of mulch with a paler edging about 0.5 m wide on each side, plant clumps in rows and a tree about every 7.5 m. Clumps stand 0.6 m apart, which is 1 ÷ 0.36 = 2.8 per m². Use feather reed grass, switch grass and catmint, in single-species masses at least 3 m long (chosen).

Region plants may be up to 0.60 m high within 9 m of a nose or cut (chosen as the driver's view zone). Elsewhere they reach 1.2 m (chosen). Trees come from the city's inventory. The game has no tree on any of the 37 medians today. Send the sightings on patches 59 to 65 to `city-tree-inventory`, and never invent one.

A wheel or a running body flattens a clump in 0.15 s. It stays down until 06:00 the next game day by `ctx.clock` (chosen).

## States and edge cases

- **Compile states:** a record is `measured`, `standard`, `guessed`, `paint` or `unresolved`. An unresolved record draws nothing new and keeps whatever is there.
- **Missing data:** an error thrown in a feature's `setup` stops every feature. So this item loads its files inside its own catch, reports one error and starts without the missing part. A ground page that fails while streaming fails the whole move, and the player stays in the old area.
- **Cancelled or late build:** a build carries the ground revision it started from. If the revision has changed, drop it. Curb, top, paint and collision publish together or not at all.
- **Restart:** stop releases waiting places, gates, listeners and planting. Start rebuilds from the same records.
- **A person waiting when an island changes:** let them finish on the old surface. Publish once the cut is empty or after 10 s (chosen), then move them to the nearest valid place on the new one. The player is never moved. If the player stands on the old top, keep the old page until they have left it.
- **Interrupted crossing:** a scare, a phone call or a hit releases the place at once. Today navigation keeps the gate taken when a walk is cancelled partway, so cars go on stopping there and nobody else may cross. Milestone 2 frees the gate when the resident's body has left it, or at once if another system takes the body. Anyone still in the cut afterwards asks again.
- **Blocked cut:** a stopped car or a dropped object in the cut closes those places. Someone trapped on the island may leave by either side.
- **Signals:** at a signalled crossing the signal's own stages decide.
- **Rain and snow:** the shared surface weather wets and covers tops. Snow does not change their height.
- **Season:** read `plant('ornamental-grass')` from [seasonal phenology](../../src/things/seasonal-phenology/index.ts), which is built, and its `median` turf profile for grass. Add only what it lacks: grasses stand tan from November and are cut to stubs of 0.10 m from 15 April until new growth on 1 May, and catmint is bare mulch from November. Those dates are chosen around the photograph.
- **Reload:** islands are never saved. Return one bit per flattened clump and the day it happened from this item's `save()`, with a version, and ignore a save that does not fit. The three beds hold about 933 m² × 2.8 = 2,600 clumps, or 325 bytes.
- **Bridges:** use the deck's level and height. Never sample the ground beneath.

## Interfaces

Runtime code, tests and `thing.ts` go in `src/things/medians-and-islands/`, compilers and Blender sources in `tools/things/medians-and-islands/`, and exports in `public/assets/things/medians-and-islands/`.

### What this item provides

- `islandInfo(id)`: one read-only record with stable ID, source IDs and dates, city, road, outline, cuts, nose at each end, curb family, top, status and revision.
- `islandsIn(bounds, level)` in stable ID order, and `islandAt(x, z, level)`.
- `waitPlaces(id, stage)`, `claimPlace(id, stage, actor)` and `releasePlace(token)`. A claim is per actor and per island. A second claim by the same actor returns the first.
- `stageIsland(base, parts, signal)`: other owners may submit a measured outline or top. It returns commit and cancel, and throws on an unknown island or part kind. Milestone 2 builds it, since today's `stageGround` can only blend known curb runs and cannot change an outline.
- `islandsReady`, `islandsChanged` and `islandsFailed`, each once per revision, replayed to late subscribers. A listener that throws is logged and skipped, and slow work waits for the listener's own next update.

### Who decides

| Item | Split | Until it is built |
| --- | --- | --- |
| `intersection-layouts` | Owns outlines, tips, joints and cuts inside a junction. I replace its infill by ID | Keep today's channel island outlines and correct only their tops |
| `curbs-and-gutters` | Owns the one curb. I send runs through `stageCurbEdit` | Use today's six-point strip on the corrected road |
| `ground-surfaces` | Owns tessellation and contact. I send exact parts | Extend `Corridor.sections` and `Surfaces.compile` as above |
| `arterial-roads`, `collector-streets` | Own lane positions and road height. Collector streets sends the Keats outline | The road line fit above |
| `roundabouts` | Owns splitter outlines, tapers and curbs. I may refine a splitter's finish inside its outline. `islandPart` only reserves footprints for signs | Its own tops stand |
| `curb-ramps-and-tactile` | Owns plates and mouths. I send cut IDs, edges and slots | Lay no plates and leave smooth concrete |
| `crosswalks` | Owns stages, grants and paint across lanes | My own navigation gates |
| `lane-and-road-markings` | Owns all paint, including hatching | Edit the rows in `streetPlan.paint` |
| `traffic-calming` | Owns which of the 26 centre medians exist and their speeds. I build the shape | I build them from its layer |
| `regulatory-signs`, `warning-signs` | Own nose signs. I give each end's anchor, 0.51 m inside the full-height part as today | Keep today's 53 `keep` posts |
| `street-lights`, `utility-poles-and-wires`, `traffic-signals` | Own what stands on the island. I give a base height | Refit base heights from the new top |
| `city-tree-inventory`, `boulevards-and-verges`, `lawn-grass-system` | Own trees, salt burn, ruts and turf | Plain turf |
| `perennial-flower-beds`, `landscape-boulders` | May replace my clump and boulder models at my positions | My three clumps and one boulder |
| `ion-dedicated-corridor` | Owns everything inside the rail edge | Stop the red-band section 1.0 m short of the slab |
| `vehicle-handling-physics` | Owns wheel and body response | Today's wheels and low body box |

If two owners disagree about an outline, the junction or roundabout owner wins inside its area.

### Existing code to change

- **`tools/streets.mjs`, `reconstructRoad`:** keep the paths, gaps and paint. Replace the width rule and the half-ellipse nose with records. Keep every existing patch, curb and post index, because paint corrections, signs, `streets-detail.mjs` and the checks refer to them. A removed island leaves an empty record at its index. New ones go at the end.
- **`tools/streets-detail.mjs`:** it finds lights and signs from median patches. Give it outlines from the records. Medians hold 53 keep-right posts, 38 power poles, 2 utility poles, 16 double lights, 1 single light and 4 hydrants today. Each must stay on an island, or be listed with a reason. So must the one lamp on patch 66.
- **`src/streets.ts`:** add the height factor to `curbSections`. `curb` and `streetCurbs` stay.
- **`src/things/ground-surfaces/ring.ts`, `index.ts` and `tools/things/ground-surfaces/record.mjs`:** add top parts with codes and rebuild the pages. Keep `curb-317-0` and every other run ID.
- **`src/albert-separator.ts`:** keep its sixteen sections, its post and `separatorPaint`. List it as a record without a second top.
- **`src/things/junction-control-and-signal-timing/plan.ts`:** keep crossings 2744, 1319 and 2745 and channel rows 601 to 603.
- **`src/layout.ts`:** add the island grades to its one list.
- **`src/things/navigation/index.ts` and `campus.json` rows:** free abandoned gates, and refit the foot and crossing rows at the refuges. Keep every row number.
- **`src/driving.ts`, `src/traffic.ts`, `src/crowd.ts`:** no new contact rule and no change.
- **Tools that read patches or curbs:** `streets-verify`, `streets-ring`, `streets-graham`, `streets-junctions`, `streets-trees`, `streets-stops`, `streets-drives`, `streets-dashes`, `streets-power-check`, `surfaces`, `map`, the `city-*` lot tools, and the packs of `world-streaming`, `navigation`, `junction-control`, `sign-face-generator` and `time-of-day-lighting`. `src/aerial.ts`, `src/physics.ts`, `src/site.ts` and `src/shift.ts` read them at run time. Run each tool and read the change list.
- **Tests:** run `npm test`, which covers only `tests/`, and the `*.test.mjs` files in `src/things` and `tools/things` for ground, navigation, streaming, junctions and cars. The street, Albert separator, ring curb, Columbia corner, Albert and University, city perimeter, Lester crossing and ring ground tests read these shapes. Change an expected number only where this spec changes the shape.
- **Vehicle handling's CROSS check** records median curb steps of 5.007 to 5.155 m and 5.210 to 5.055 m on Columbia Street. Both change, so tell its owner.

## Coverage

| Wanted | Where it is built |
| --- | --- |
| Raised concrete medians | Milestone 1 on the map, 4 for the rest |
| Stamped concrete medians | Columbia Street in milestone 3, Kitchener and Region patterns in 4 |
| Planted medians | Five sites in milestone 3, 4 for the rest |
| Painted medians | Milestone 1 replaces three false islands. Milestone 2 adds the Phillip hatching |
| Splitter islands | Outlines by roundabouts, tops in milestone 4 |
| Refuge islands | Five new raised islands in milestone 2, 547 candidate places in milestone 4 |
| About 250 refuges in Waterloo, 28 km of Kitchener median, 26 calming medians | Milestone 4 gives each of the 252 ways, 192 rows and 26 rows one status |
| Cars bounce or launch | Milestone 2 for shape and today's response. Air time waits for vehicle handling |
| Pedestrians wait halfway | Milestone 2 for guided trips. Everyday walkers wait for the routine planner |

**On the map today:** 37 medians, 21 concrete and 16 grass, 4,510 m² and 16,872 m², with 10,379 m of curb. They touch 33 of the 141 loaded pages. The paved strips 67 and 68 are not in this count.

**The rest of both cities:** the playable area ends 1,300 m from the middle of the map, so milestone 4 compiles files and builds an isolated scene to show them.

Compile offline into one list. Start from the 754 OpenStreetMap features, the 192 Kitchener rows, the 26 calming rows, Waterloo's flagged segments and the 37 patches. Join by overlap or by a centre within 8 m. Give every source ID exactly one outcome: `built`, `painted`, `owned-elsewhere`, `absent` or `unresolved`, with a reason. Unclaimed IDs fail the build.

A tagged way often marks only the walking path across an island. The middle length is 3.22 m in Waterloo and 3.52 m in Kitchener, so read it as the island's width and never as its length. Where only that is known, build a standard refuge: CW-241 for Waterloo streets, RMW SD 217 for Regional roads, 12.0 m long, with the measured width held between 2.0 and 3.0 m. If a way is over 6 m long (98 of the 526), it needs a photograph before anything is built. If the island would close a driveway or a turn, mark it `unresolved`.

For the 26 calming rows, use 2.0 m by 6.0 m, `round` ends and a semi-mountable curb where nothing is measured. This is chosen. It leaves 3.5 m on each side of a 9.0 m street.

Never trace or ship Kitchener's aerial photographs.

**Variety:** wear, stains and joint offsets come from the record ID, so neighbours differ and every visit matches.

## Art direction

**Silhouette.** The rim is a thin pale line with a shadow beneath it. The nose must read from 40 m: a wedge that sinks into the road on concrete, or a blunt upright curve on turf.

**Plain concrete.** Pale warm grey, lighter than the sidewalk when new. Older ones are darker toward the rim, with grit in the joints, a rust streak under each sign plate and a few hairline cracks. Tyre rubber marks the first 2 m of a nose and the outer corner of a cut.

**Stamped concrete.** The colour is worn paler on high points. The red bands are brick red, duller than the plates. From 30 m the pattern settles into an even tone with no shimmer.

**Turf.** Shorter and coarser than a lawn, with a dry strip about 0.2 m wide along the rim and bare soil at the nose.

**Beds.** Red-brown mulch, pale edging and clumps in loose rows with gaps. Ring Road's entrance garden has pale boulders 0.6 to 1.5 m long and low shrubs. Its solar panels are plain dark sheets on short posts.

**Refuges.** Clean concrete, the plates' rust red as the only strong colour, one sign at each tip. Keats Way and Path 2 East each have one round `manhole-covers` lid.

**Sound.** Wheel thumps come from the curb owner's recorded set. Until then use the curb thump recording that roundabouts prepares. Clumps give one short dry rustle, from a real recording.

**Budgets, all chosen and none timed.**

- **Tops:** sections up to 4 m apart with eight triangles each. The whole map's medians are about 10,379 ÷ 2 = 5,190 m long. At one section per 2 m on average, that is 5,190 ÷ 2 × 8 = 20,760 triangles. One page crossed by three medians has at most 3 × 256 ÷ 2 × 8 = 3,072. Nose and cut detail adds at most 400 per island.
- **Corrected ground:** grades split each touched 2 m cell from 2 triangles into 8 at `fine` 2. A script counted 16,998 cells within 3 m of the 37 medians, at most 1,164 on one page. That adds up to 101,988 triangles on the map and 6,984 on the worst page. Startup also samples every such cell 81 times, and that cost must be measured before milestone 1 ships.
- **Page limit:** ground surfaces allows 65,536 added triangles and 3 draw calls per page, and other road items already claim all of it. Tops therefore count inside the curb item's 32,768 and add no draw call. If a page is over, widen straight sections to 8 m.
- **Planting:** 96 triangles per clump within 25 m, 24 to 70 m, then a low shell at two triangles per m². The worst view stands beside patch 63. Near: 50 m × 2.64 m × 2.8 = 370 clumps × 96 = 35,520. Middle: 79 m × 2.64 × 2.8 = 584 × 24 = 14,016. The rest: about 590 m² × 2 = 1,180. The total is 50,716 and the limit is 52,000 triangles and 2 draw calls.
- **Textures:** share the 1024 × 1024 plant atlas, colour and normal, planned by roundabouts: 2 × 1024 × 1024 × 4 ÷ 3 = 2.80 MB in ASTC 4×4 or BC7. The two stamp patterns are 512 × 512 layers in the shared material arrays with three maps each: 6 × 512 × 512 × 4 ÷ 3 = 2.10 MB. The total is at most 4.90 MB.

**Detail levels.** Tops never change level, because they are ground. Clumps fade between levels over 3 m of travel.

**Models.** Build three clumps, a stub, one boulder and the edging from Blender scripts and ship them as GLB.

## Milestones

```json
[
  {
    "title": "Correct the medians already on the map",
    "goal": "Compile records for the 37 medians, level their tops with their curbs on a corrected road, extend the ground build to carry tops and ramped noses, give each its real finish, nose and walking cuts, replace the three false islands with paint, and supply the capture fixture."
  },
  {
    "title": "Add the missing refuges and make people and cars use them",
    "goal": "Build the five missing raised islands and the short Phillip refuge with its hatching, add waiting places with claims and staged crossings for guided residents, free abandoned crossings, and prove how cars meet the real shapes with no scripted push."
  },
  {
    "title": "Plant the beds and lay the stamped tops",
    "goal": "Build the beds on Father David Bauer Drive, Ring Road and North Campus Road with seasonal clumps that flatten, and the red-band concrete beside the ION crossing on Columbia Street, inside the planting and texture budgets."
  },
  {
    "title": "Cover both cities",
    "goal": "Give every mapped refuge, median row and calming island in Waterloo and Kitchener one outcome, compile the built ones with the right nose and curb, show samples in an isolated scene, and pass the streaming and performance checks."
  }
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run. The poses, ground heights and codes below were read from shipped data with a Node script. Each pose had paving underfoot, no collision within 0.35 m of the feet or camera arm, and no curb within 0.6 m.

Milestone 1 supplies `node tools/things/medians-and-islands/check.mjs --through N --out DIR`, an adapter registered with `registerCapture('medians-and-islands', adapter)`, and `walk.islandsQA`. That object reports records, sections, claims, counts and triangles, forces detail level, moves a follow target, holds a named page, and places cars and residents. Today's own tools are narrower: `walk.navigation` guides one resident, `walk.streaming.hold` holds page 4_1 only, and `walk.bodyLab` places cars. Use headless Chrome with Metal on the project's Mac mini, 960 × 540, scale 1. Unless a check says otherwise use seed 713, sky Clear, `when` 2026-10-06T13:00:00-04:00, set as case fields, a dry road, no other traffic or residents and an idle player with empty hands. Record from a separate fixed camera. Wait on `islandsReady` and the ground revision, never on a fixed delay. Any unexpected console error fails.

| View | Feet | Yaw | Camera |
| --- | --- | --- | --- |
| A, Phillip at Path 2 East | (396.14, 8.876, −366.87) | 2.159908 | (400.075, 11.314, −369.500) |
| B, Keats Way | (−359.25, 3.357, 1064.45) | 0.785398 | (−355.903, 5.795, 1067.797) |
| C, University Avenue | (128.09, −1.771, 387.64) | −2.061276 | (123.915, 0.667, 385.411) |
| D, Father David Bauer bed | (905.00, −4.470, 519.00) | −3.141593 | (905.000, −2.032, 514.267) |
| E, Columbia by ION | (−91.98, 6.259, −637.30) | 0.392886 | (−90.168, 8.697, −632.928) |
| F, false island on Phillip | (436.87, 9.797, −292.87) | 1.767632 | (441.512, 12.235, −293.796) |
| G, Ring Road entrance | (211.83, −0.606, 116.02) | 2.454456 | (214.832, 1.832, 112.361) |
| H, Seagram island | (300.13, −1.000, 151.17) | −3.043450 | (299.666, 1.438, 146.460) |
| I, Phillip near Columbia | (61.50, 8.335, −982.25) | −1.071973 | (57.344, 10.773, −979.986) |

Pitch is 0.22 in all nine. The camera sits 4.85 × cos 0.22 = 4.733 m back and 1.38 + 4.85 × sin 0.22 = 2.438 m above the feet. Wide views are fixed cameras with yaw 0 and pitch atan 2 = 1.107149, raised h above the target and h ÷ 2 south of it:

- Wide University: target (140, −1.670, 394), h 60, camera (140, 58.330, 424).
- Wide Phillip: target (390, 8.886, −362.7), h 40, camera (390, 48.886, −342.7).
- Wide Bauer: target (905, −4.505, 528), h 60, camera (905, 55.495, 558).

1. **Milestone 1, normal view.** Stand at C for 2 s, then H, then F. At C the turf must meet the curb with no hollow behind it. At H a pale concrete tip sinks into the road. At F there are two yellow lines and no curb. Then probe the published ground across patch 18 from (129.51, 414.13) to the facing side, 6.32 m away. The curb top must be 0.120 m above the asphalt beside it with the curb module, or 0.145 m without it, within 5 mm. Today it stands 0.281 − 0.111 = 0.170 m above the asphalt 0.4 m away. At 0.25 m inside the curb the turf line must be no more than 15 mm below the rim. Today it is 0.281 − 0.148 = 0.133 m below. At 3.0 m outside, the road must match the old height within 1 mm.

2. **Milestone 1, all sections.** In Node, sample every record every 4 m and at 0.05, 0.25 and half the width from each side. No point on a top may be lower than the straight line between its two rims less 15 mm for turf, or less 5 mm for concrete. No rise from asphalt to rim may exceed the curb family's height by more than 5 mm. A concrete top must rise 1 % toward the middle, within 3 mm at the middle line. Compare the finish of all 37 with the table in this spec. Patches 51, 52 and 57 must be paint only, with no collision inside their old outlines.

3. **Milestone 1, wide view.** Hold Wide University for 1 s, then Wide Bauer. Compare each with the 2026 photograph. Every seen nose must lie within 0.30 m of its held-back point. At (575.3, 569.4) and (−1091.8, −161.4) a walker guided straight across, on rows 1863, 4031 and 4030 and on rows 3588, 3587 and 3586, must cross the cut without a step higher than 5 mm. Count posts, poles, lights and hydrants on medians before and after. The old numbers are 53, 40, 17 and 4. Each missing one must be listed with a reason.

4. **Milestone 1, edge case: rejected fit and failed build.** In a copy of the project, offer patch 42 a nose whose held-back point misses by 0.31 m, then one that misses by 0.30 m. The first must leave every published file unchanged. The second must publish top, curb and paint as one revision. Then fail the paint stage and expect unchanged files, one error and no temporary folder. In the game, start 600 m from C, travel there with page 0_1 held for 10 s, and start a second trip meanwhile. The late page must be dropped with no flash, and the player must have ground throughout. Then make the island records fail to load. The game must start with one error and every other feature running.

5. **Milestone 2, waiting halfway.** Watch from A. Guide resident 321 across Phillip Street from the west curb to the east curb at 1.20 m/s, along rows 4040, 2946 and 4039 in that order. In the far half send a car at 8 m/s whose front is 40 m from the crossing as the resident reaches the island. That is 40 ÷ 8 = 5.0 s, under the 6.18 s needed, so they must stop. Their feet must be on the middle line within 0.05 m, inside the cut and off the plates. They must face the far lane within 0.5 s and stay for at least 2 s with no jump to a stroll. When the car has passed and the next is at least 52 m away they must go. Reset with the first car at 52 m, which is 6.5 s. They must pause for less than 0.5 s (chosen, to plan the second trip). Then guide one straight through trip with both halves held shut in turn. They must stop within 0.20 m of the middle line. Repeat at B once the Keats lanes have moved.

6. **Milestone 2, full island and interruption.** At A, send four guided people to the island, one after another, with the far half blocked. Exactly three may hold places, 0.90 m apart within 0.02 m. The fourth waits at the curb. Startle the middle one at 2 s through `people.flee`. Their place must be free on the next step. Startle another in the middle of the near half. Their gate must be free once they have left it, and cars must then move again. In Node, claim a place for a bicycle 1.80 m long and require 0.30 m of island at each end, within 0.05 m. Then call `walk.things.stop()` and await `walk.things.restart()` with three people waiting. Expect no leaked claim or gate and no doubled listener. Send the three again, lift the block, and require everyone across within 60 s. Last, stand the player in the cut and commit a changed island through `stageIsland`. The old top must stay until they leave, and nothing may move them.

7. **Milestone 2, wide view and ordinary traffic.** Hold Wide Phillip for 60 s with normal traffic at `when` 2026-10-06T17:00:00-04:00, a Tuesday. In Node, run `Traffic.advance` for 10 minutes on the same demand. No car body may come within 0.30 m of a raised island's curb face. `Traffic` has no buses, so check them by geometry: lane 17 near Columbia must read 2.286 + 0.49 − 1.20 − 1.275 = 0.301 m, and lane 16 at the middle refuge 0.067 + 0.24 = 0.307 m. Nobody may wait on yellow hatching. From I, see a raised island about 10 m long with painted hatching beyond both ends.

8. **Milestone 2, bounce.** Use `walk.bodyLab`, which exists. Reset at x −1035.3, z −198.7, yaw −2.6865, facing across patch 1, and place the player's body 0 sedan there at 11.11 m/s (40 km/h). Its centre meets the first rim after 6.26 m, the second after 11.03 m, and its nose meets the far road curb after 17.26 m, or 1.55 s. So advance 1.45 s, with W held. Record from a fixed camera at (−1025, 8, −186.4) looking at (−1031, 5.2, −191.4). The wheels must rise at the first rim and drop at the second, read from `cars.wheels`, with one plateau between them and not two ridges with a dip. No part of the car may pass below the turf. The island's surface must be unchanged afterwards. Today's low body box may still scrape or stop the car. Log that, and repeat when vehicle handling's milestone 8 ships. Search this item's source: it must never call `impulseAt`, `forceAt` or set a velocity.

9. **Milestone 2, launch.** In `walk.bodyLab`, reset at vehicle handling's LOT (x −20, z −952, yaw −1.5708). Place a static flat slab 80 m long and 8 m wide with its top 0.30 m above the origin, and on it a static hull of the standard 12.0 × 1.75 m `bullnose` island, 15 m ahead. Send the sedan straight at the tip at 20, 40, 60 and 90 km/h, wheels each side of the middle line. The nose must read 0.040, 0.080 and 0.120 m high at 0.6, 1.2 and 1.8 m from the tip, within 5 mm. Each wheel must meet the island 0.95 m from the tip, within 0.10 m. My calculation puts the lowest total wheel load at 88, 85, 83 and 82 % of the weight. Require 70 to 95 %, a car that stays upright, and no moment with all wheels unloaded that outlasts the rigid-point times of 0.08, 0.15, 0.23 and 0.34 s. Repeat one run at 40 km/h on the real nose at H, because wheels meet a fixture body as round tyres and real ground at one point. Send a side hit at 10° to the curb at 50 km/h and require no body part beneath the road.

10. **Milestone 3, normal view.** Stand at D, then G, then E, 2 s each. At D see mulch, pale edging, clumps and any inventoried trees. At G see boulders, shrubs and the dark panels. At E see turf ending at pale concrete with two red bands and a rounded tip, stopping 1.0 m short of the rail slab. Repeat D with `when` 2026-01-15T13:00:00-05:00, 2026-04-20T13:00:00-04:00 and 2026-07-15T13:00:00-04:00. Expect standing tan grass, 0.10 m stubs and full green growth in turn. No plant within 9 m of a nose or cut may be over 0.60 m high.

11. **Milestone 3, wide view and detail levels.** Hold Wide Bauer. Then use a camera that follows the adapter's own target, since fixed cameras can turn but not travel. Force full and reduced clumps at 25 m and 70 m from (905, 528) with wind, light and season frozen. No pixel may differ by more than 2 of 255 in any channel. Repeat with `when` at 21:00 and with sky Rain. Move the camera from 80 m to 10 m along the bed at 5 m/s. No clump may pop or double, and over the same distances the stamped top at E must not shimmer.

12. **Milestone 3, edge case: flattened bed.** From D, drive the sedan along the bed at 5 m/s for 20 m. Clumps under the wheel paths must be down within 0.15 s and the others must stand. Leave until the page unloads, return, and reload the save. The same clumps must be down. Move the game's day on through `islandsQA` to 06:00 and expect all upright. Then make the plant file fail to load. The game must start with mulch and edging, solid ground, one error and every other feature running.

13. **Milestone 4, normal view and the whole list.** Run the compiler offline. Require every one of the 526 tagged ways, the 754 features, the 192 Kitchener rows and the 26 calming rows to have exactly one outcome and a reason. Kitchener's rows must add up to 28,316 m within 1 m. In the isolated scene stand 7.5 m from the middle of one refuge of each standard and one calming island, at yaw 0 and pitch 0.22. The CW-241 refuge must be 12.0 m long with 1.5 m end radii and a 75 mm curb above the flow line. The RMW SD 217 refuge must be 12.0 × 2.5 m with a 3.0 m staggered cut. The calming island must be 6.0 × 2.0 m. Each must be within 10 mm.

14. **Milestone 4, wide view and edge case.** In the isolated scene, hold a camera 60 m up over a Kitchener dual carriageway sample and move along it for 500 m at 14 m/s. No gap, doubled curb or missing nose may appear at a page edge. Offer a way 8.0 m long with no photograph, one whose 12.0 m island would close a driveway, and one tagged in both cities. Expect `unresolved`, `unresolved` and a single record. In the game, start 600 m from A and travel there while holding back page 1_-2 for 44 s of real time. The refuge must appear whole. If the page never arrives, expect the trip to fail at 45 s, with the player still on the old ground.

15. **Milestone 4, performance.** On the Mac mini, measure at C, D and Wide Bauer with this item's new parts on and then off, in one session. Render 5 frames to warm up, then time 20 with a forced read of the pixels, using a native `performance.now` saved before the harness replaces it. The median may grow by at most 0.5 ms and the 95th percentile by at most 1.0 ms. Planting must stay within 52,000 triangles and 2 draw calls. Tops must add no draw call. Added compressed texture memory must be at most 4.90 MB. No ground page may exceed 65,536 added triangles in all, and corrected ground may add at most 7,000 more on one page. Report startup time with the island grades on and off. In Node, 100 claims and releases on 50 islands must take at most 0.10 ms at the 95th percentile. All limits are chosen.

16. **Milestones 1 to 4, regressions.** Run every test named under Existing code after each milestone. Expect the same patch, curb and post indices for everything not listed here, the Albert separator with its 16 sections unchanged, crossings 2744, 1319 and 2745 still bound to their signals, and `curb-317-0` still solid.

## Out of scope

- Curb profiles, gutters, chips and joints in the curb itself: `curbs-and-gutters`.
- Channel island outlines: `intersection-layouts`. Splitter outlines, aprons and centres: `roundabouts`.
- Tactile plates and ramps: `curb-ramps-and-tactile`.
- Crosswalk paint, grants and driver yielding: `crosswalks` and `traffic-driver-ai`.
- Signs, lights, poles, signals and steel or concrete barriers: their own items.
- Salt burn, ruts and mowing: `boulevards-and-verges`.
- Trees: `city-tree-inventory` and `tree-framework`. Parking lot islands: `surface-parking-lots`. Snow banks: `snow-clearing`.
