# 1960s to 1980s concrete rental towers

## Summary

Kitchener and Waterloo get their postwar rental towers: long slabs and square point blocks of 8 to 20 storeys. Bare concrete floor edges and stacked balconies run across the long faces, and brick closes the ends. Identical slider windows repeat on every floor, and a plain mechanical box sits on the roof. The ground floor has places for a dated lobby, a laundry room and the superintendent's unit. Each tower uses its mapped footprint, measured height and recorded storey count. Five towers inside the current Waterloo map can convert once their listing years are confirmed, and 32 dated Kitchener records are ready for when that part of the map arrives.

## References

I checked these sources on 24 December 2026. Listing sites describe a property for rent and often repeat old data, so their years need a second source before they override a municipal record.

* [Waterloo's aerial archive, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), spring 2026, 10 cm per pixel. I viewed a [100 m crop of 200 Shakespeare Drive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=536931.8,4812386.5,537031.8,4812486.5&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image), a [90 m crop of Beacon Tower](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537273.9,4811989.5,537363.9,4812079.5&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image) and a [100 m crop of 383 Albert Street](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=537405.9,4814138.3,537505.9,4814238.3&bboxSR=26917&imageSR=26917&size=1000,1000&format=jpg&layers=show:44&f=image). Take roof boxes, gravel, stepped edges, entrance paths and parking from them. They show almost nothing of the walls.
* [Waterloo's building layer](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3) gives fire storeys: 19 for 25 Westmount Road North, 9 for 65 Westmount Road North, 11 for 200 Shakespeare Drive, 9 for 383 Albert Street and 11 for 137 University Avenue West. Its year field held no value from 1955 to 1990 for any building of seven or more storeys.
* [Kitchener's building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0) give name, storeys, units, year and a flag for estimated years. This is the source of the 32 records listed under Coverage.
* [Mayor's Tower Renewal, Opportunities Book, part 2](https://towerrenewal.com/wp-content/uploads/2016/05/MTR-030908-part-2.pdf), 2008, describes Toronto's modern apartments as concrete frames with shear walls every six metres, poured with reused flying forms and limited in length by the stairs at either end. Take the six-metre bay and the end stairs.
* [Waterloo's Built Form Review](https://www.waterloo.ca/media/iipp44nq/city-of-waterloo-built-form-review-report.pdf), section 4.6.1, gives 18 to 20 m as the usual depth of a central-corridor slab. The three plain Waterloo slabs measured below are 16.7 to 19.8 m deep, so one central-corridor plan suits them.
* [Kitchener's heritage landscape sheets](https://www.kitchener.ca/media/dvxhqmnm/dsd_plan_chl_study_appendix_6_chl_data_sheets.pdf), sheet L-NBR-10, describe "massive mid-twentieth century apartment blocks" among older houses on Cedar Hill's steep, narrow streets. Take the contrast in scale and the retaining walls. [Community Edition's Cedar Hill history](https://www.communityedition.ca/if-streets-could-talk-cedar-hill/) says planners permitted the towers there in the 1970s.
* [An Ottawa balcony repair case study](https://gillespieconsult.ca/images/Repair-of-Deteriorated-Balcony-Slabs.pdf) covers a 30-year-old, eight-storey brick-faced concrete block. It has 56 cantilevered balconies totalling 463 m², or 463 ÷ 56 = 8.27 m² each, with steel handrails and metal panels. Take the balcony area and the panel guard.
* [A Toronto envelope case study](https://www.constructioncanada.net/renewing-the-building-envelope-a-multi-residential-case-study/) records 1972 twin towers with brick on concrete block and single-glazed windows in mill-finish aluminium. It supports brick infill between concrete edges.
* Listings date [200 Shakespeare Drive](https://www.apartments.com/200-shakespeare-drive-waterloo-on/0wtjv83/) to 1983 with 84 units, [383 Albert Street](https://www.apartments.com/383-albert-st-waterloo-on/ybbsyjs/) to 1986 with 108, [137 University Avenue West](https://www.apartments.com/avenue-apartments-waterloo-on/vmtmgfg/) to 1966 with 123, [Beacon Tower](https://www.apartments.com/beacon-tower-waterloo-on/kc7cc6b/) to 1974 with 99 and [65 Westmount Road North](https://www.apartments.com/westmount-place-ii-waterloo-on/k5cwzyc/) to 1974 with 140. I read these values in search results because the pages refused direct access. [A second listing](https://strata.ca/waterloo/65-westmount-road-westmount-towers-ii) gives 1975 for the last one. The implementer must open each page or a better record before adoption.

The city totals of 15,330 Kitchener and 10,330 Waterloo homes in buildings of five or more storeys come from the wishlist entry and its [2021 census query](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv). The service returned an error when I tried to repeat it. These homes also include newer buildings, so the totals are context and never a target for this family.

Current behaviour is in [the facade code](../../src/city-facades.ts), [entries](../../src/city-entries.ts), [roofs](../../src/city-roofs.ts), [skyline](../../src/city-skyline.ts) and [the style assignments](../../tools/city-landmarks.mjs). The parts come from [the shell generator](building-shell-generator.md), [facade materials](facade-material-palettes.md), [windows](residential-window-family.md) and [exterior doors](exterior-door-family.md).

## Player experience

From the parking lot, a slab tower reads as a stack of real floors. Each pale concrete edge catches the sun and throws a thin shadow on the brick below. The balconies stick out far enough to see their undersides from the ground, and the guards have posts, panels and a gap at the bottom. The end wall is plain brick from the grass to the roof. At the entrance, a flat concrete canopy covers glass doors, and the lobby behind them has depth.

From the next street over, the tower still has the right number of floors. The mechanical box is set back from the roof edge. In flight, the balcony stacks stay in place and the roof has gravel, vents and a box with its own side walls.

A bad version shows a flat striped picture. Its balconies are thin cards, its floor lines miss the windows, or a six-storey stripe pattern is stretched over eleven floors. It is also bad if every tower has the same length, if a new glass student tower gets this family, or if balconies slide or vanish as the camera moves.

## Behaviour and numbers

All dimensions are in metres unless marked. Values without a cited source are chosen. They fit the measured heights of the five local towers, keep each part readable from the lot and leave legal clearances around the shared doors and windows. Measured or photographed evidence for one building replaces a default for that building only.

### Choosing the towers

A building joins this family when all four statements hold:

1. Its use is apartments, and it is standing.
2. It has 8 to 20 storeys, counted from a municipal record, a dated survey or a dated photograph.
3. Its construction year is 1960 to 1989 inclusive, from a municipal, assessment, owner or two independent listing records.
4. No bespoke builder owns it.

A record that fails the storey or year test goes to the family that owns its size and age. A record with no usable year stays with its present owner and appears in the report as `needs-year`. A record whose sources give storey counts on both sides of a limit appears as `needs-storeys`.

Never use the storeys or era that [building-classification](building-classification.md) marks as inferred. In the present placement files every tall Waterloo building has 2 inferred storeys and an inferred 1961 to 1980 era, including new 25-storey towers. Classification supplies identity and use. Storeys and year come from the evidence above.

For conflicting counts of the same building, prefer a dated survey, then the municipal record, then OpenStreetMap, then a listing. Keep every rejected value in the report. Beacon Tower therefore uses 19 storeys, with the 18 from OpenStreetMap and a listing kept as a conflict.

### Form and floors

Measure the longest pair of opposite sides, L, and the overall width across them, W. A footprint with L ÷ W below 1.60 is a point tower. At 1.60 or above it is a slab. Use the mapped footprint with every step it has.

| Tower | Footprint | L ÷ W | Form |
|---|---:|---:|---|
| 200 Shakespeare Drive | 56.2 × 19.8 | 2.84 | slab |
| 383 Albert Street | 67.5 × 17.1 | 3.95 | slab |
| 137 University Avenue West | 63.9 × 16.7 | 3.83 | slab |
| 65 Westmount Road North | 67.2 long, stepped | above 1.60 | slab |
| Beacon Tower | 29.8 × 29.5 | 1.01 | point |
| 86 Cedar Street South, Kitchener | 31.3 × 18.3 | 1.71 | slab |

The map's height H runs from the ground floor to the top of the parapet. The parapet is 0.45. For N storeys, start with a ground storey G of 3.60 and find the typical storey:

T = (H − 0.45 − G) ÷ (N − 1)

If T is 2.55 to 3.00 inclusive, use it. If T is below 2.55, set T = 2.55 and G = H − 0.45 − 2.55 × (N − 1). If T is above 3.00, set T = 3.00 and G = H − 0.45 − 3.00 × (N − 1). Accept the result only when G is 2.80 to 4.50 inclusive. Otherwise reject the record as `height-conflict` with H, N, T and G. If H is missing, use T = 2.65 and G = 3.60 and mark the height inferred. The 2.65 is close to the 2.64 average of the four slabs below.

| Tower | H | N | G | T | Ground floor level | Roof deck level | Parapet top |
|---|---:|---:|---:|---:|---:|---:|---:|
| 200 Shakespeare Drive | 31.40 | 11 | 3.60 | 2.735 | 2.80 | 33.75 | 34.20 |
| 65 Westmount Road North | 24.47 | 9 | 3.60 | 2.5525 | 0.44 | 24.46 | 24.91 |
| 383 Albert Street | 25.05 | 9 | 3.60 | 2.625 | 14.39 | 38.99 | 39.44 |
| 137 University Avenue West | 30.45 | 11 | 3.60 | 2.64 | 9.22 | 39.22 | 39.67 |
| Beacon Tower | 49.59 | 19 | 3.24 | 2.55 | 6.44 | 55.58 | 56.03 |
| Cedar Street test, no measured height | 38.50 | 14 | 3.60 | 2.65 | 0.00 | 38.05 | 38.50 |

For example, 200 Shakespeare Drive gives (31.40 − 0.45 − 3.60) ÷ 10 = 2.735. Its second floor is at 2.80 + 3.60 = 6.40. Its eleventh is at 6.40 + 9 × 2.735 = 31.015, and its roof deck is one storey higher at 33.75. Beacon first gives (49.59 − 0.45 − 3.60) ÷ 18 = 2.53, which is too low, so T becomes 2.55 and G becomes 49.14 − 45.90 = 3.24.

Slabs are 0.18 thick. The lowest typical storey leaves 2.55 − 0.18 = 2.37 clear. A window head at 0.85 + 1.20 = 2.05 and a 2.0193 patio frame both fit beneath it.

### Bays and windows

On a long face, or on every face of a point tower, the bay count is n = L ÷ 6.0 rounded to the nearest whole number, with halves rounded up. Each bay is L ÷ n wide. This follows the six-metre shear walls. For faces of 24 or longer the bay is always 5.40 to 6.75 wide: 27.0 gives 5 bays of 5.40, and a face just under it gives 4 bays of nearly 6.75. A face under 24 with a stepped edge joins its neighbouring parallel faces and is measured as one projected run. A bay whose wall breaks at a step keeps openings only on pieces that leave the shell's 0.20 solid strip beside each cut.

Number bays from 1 at the left end when viewed from outside. For the left half, up to n ÷ 2 rounded up, even-numbered bays are balcony bays. Mirror them to the right half. Nine bays give balconies at 2, 4, 6 and 8. Ten give 2, 4, 7 and 9. Eleven give 2, 4, 6, 8 and 10. Point towers instead use the first and last bay of each face that meets a chosen balcony corner.

Every bay above the ground floor has two openings, centred 1.35 left and right of the bay centre:

* An ordinary bay has two 1.80 × 1.20 aluminium sliders with sills at 0.85.
* A balcony bay has a 1.81 patio door on the side nearer the building centre and one 1.80 × 1.20 slider on the other. In a central bay the door is on the left.

In the narrowest 5.40 bay, half the clear width is (5.40 − 0.20) ÷ 2 = 2.60. The patio door ends at 1.35 + 0.905 = 2.255, leaving 0.345 of solid wall. Between the two openings there is at least 2.70 − 0.905 − 0.90 = 0.895.

The window family owns frames, glass, operation and curtains. The door family owns patio doors. This item supplies the opening schedule and asks for the window spec's 1970s stock, the 1.80 × 1.20 slider with its sill at 0.85. The window family is a spec only today and has no code.

Each door bound through the door family makes its own draw batches and bodies, so 80 live patio doors would break the draw limit. Draw patio leaves as closed, static page geometry with matching collision. Bind one as a live door only while a player or an actor is within reach of it, with no more than 4 live at once per tower. The 4 is chosen, so measure one bound door's draws first.

Use dated replacement evidence per opening or per floor, so a partly refitted tower can show both types.

End walls of slabs have no windows by default, and no door except the end entrance described under Ground floor. They are continuous brick from grade to the parapet. A slab end can have one 0.90 × 1.20 corridor window per floor when a photograph shows it.

### Concrete and brick

Each long face shows the 0.18 floor edge as bare concrete, flush with the structural frame and 0.01 proud of the brick above and below. Brick fills the wall between floor edges. On slab ends the brick covers the floor edges. This item owns the concrete finish: base colour #B8B1A4, roughness 0.88, faint joints every 1.22 across and 2.44 along to match form panels, and tie marks 0.02 wide at 0.61 centres. Register it with `registerFinish` as a child of the material library's `concrete`. A finish sets colour and roughness but has no joint pattern, so model the joints and tie marks as shallow geometry or vertex colour. Keep these marks below 6% brightness change so they disappear before the floor edges do. A painted finish uses an observed colour. Water stains, rust and spalls belong to property condition, which receives the slab lip, drip groove and guard post bases as named surfaces.

Request the 1970s rental slab brick from facade materials once that provider exists. The wall colour measured for the map stays as the tint: #8A533E for 200 Shakespeare Drive and 65 Westmount Road North, and #C09570 for Beacon Tower. The map gives 383 Albert Street and 137 University Avenue West #B6ACA1, but `classify()` in `tools/city-map.mjs` picked it from a hash. It is not evidence, so use the facade family's default brick there until a photograph gives a colour.

### Balconies and guards

A balcony is one bay wide minus 0.40, projects 1.50 and starts at the second floor. At 200 Shakespeare Drive it is 6.244 − 0.40 = 5.844 wide and covers 8.77 m², which is 6% larger than the 8.27 m² average in the Ottawa case. The slab is 0.18 thick at the wall and 0.15 at the lip. Its top falls 0.03 over 1.50, a 1:50 slope away from the door. Its top at the wall is 0.02 below the inside floor. A groove 0.02 wide and 0.01 deep runs 0.04 behind the lip on the underside.

Guards rise 1.07 above the balcony surface beside them, matching the present Ontario minimum for these buildings. An older measured guard may be lower. Four guards are available:

* `panel` has square 0.04 steel posts no more than 1.50 apart. A 0.84 metal panel sits between 0.09 gaps, with a 0.05 rail on top: 0.09 + 0.84 + 0.09 + 0.05 = 1.07.
* `picket` has 0.016 pickets every 0.110, leaving 0.094 between them, under the same rail.
* `concrete` is a 0.10 thick upstand 1.07 high.
* `glass` has 0.010 panes between the same posts and appears only with evidence of a refit.

Use `panel` through 1975 and `picket` from 1976 when no photograph decides it. The 5.844 balcony needs four panel spans of (5.844 − 0.04) ÷ 4 = 1.451 and five front posts. Each side has one return panel to the wall. Two balconies in adjacent bays keep a 0.40 gap.

Beacon Tower has balcony stacks at its east and west corners. The 2026 image shows curved slab ends there, one above another. Use an end radius of 1.50 and wrap each balcony 5.40 along both faces. This width is inferred. The other two corners have ordinary bays. At 383 Albert Street the image shows rust-coloured and pale projections alternating along the south face. Match their positions in a measured override before calling that face observed. At 200 Shakespeare Drive the image does not settle the balcony positions. Its four per face on ten upper floors give 2 × 4 × 10 = 80, close to the listed 84 units, but the arrangement remains inferred.

### Ground floor

Find the bay that contains the mapped entrance. That bay and the neighbour nearer the building centre form the lobby. If both neighbours are equally near, choose the left one. The superintendent's unit takes the next front bay on the other side of the entrance. When no bay exists there, it takes the first free bay beyond the lobby. The laundry room takes the rear bay directly behind the entrance bay's lobby neighbour, across a 1.50 corridor.

Three towers have their mapped entrance on a short end wall: 65 Westmount Road North at (165.28, 965.23), 383 Albert Street at (446.75, −1090.82) and 137 University Avenue West at (590.00, −181.44). Their front is the southeast face for 65 Westmount and the south face for the other two. For these, cut one lobby door opening in that end wall at the mapped point. It is the only opening allowed in an otherwise blank end, and the canopy sits over it. The lobby takes the two front bays nearest that end and reaches the opening through the corridor line. The superintendent takes the next front bay and the laundry takes the rear bay opposite the second lobby bay. The stair at that end moves one bay inward when it would block the opening. Report any path that leads to another face as a possible second entrance, and add no door there without a photograph.

For 200 Shakespeare Drive the mapped entrance is 33.17 from the west end. With 6.244 bays this is bay 6. The lobby uses bays 5 and 6, the superintendent bay 7 and the laundry rear bay 5 as numbered from the west. The entrance needs a 3.501 vestibule from 31.42 to 34.92. Bay 6 runs from 31.22 to 37.46, so it clears the 0.10 half wall by 0.10.

A central-corridor slab 19.8 deep has (19.8 − 0.48 − 1.50) ÷ 2 = 8.91 of room depth on each side. Allocate the full depth of both bays to the lobby and at least 24 m² and one window to the laundry. Give the superintendent's one-bedroom unit one full bay, 6.04 × 8.91 = 53.8 m², with its door on the lobby side of the corridor and a window toward the entrance. Mark each as a room record with bounds, floor, door side, window IDs and role. The lobby, corridor and unit owners furnish them.

Use the door family's swinging `lobby` pair, 2.00 wide with its operator, in its 3.501 vestibule when the opening fits. Otherwise use the single `lobby` leaf, 0.80 to 1.20 wide. Do not use the `sensor` slider: it needs 2.00 plus 1.02 of trim on each side, or 4.04. The code has no locked default, so pass `locked: true` in every lobby, service and balcony cut. The lobby's second bay has two fixed 1.80 windows. Other front ground bays have two ordinary windows. Put one 1.00 × 2.144 steel `service` door at the foot of each end stair where outside grade is no more than 0.02 above the floor. Otherwise try the stair's long-face side, and if that is also buried, omit the door and report it. At 383 Albert Street the terrain stands 1.20 to 1.87 above the floor along the west end and up to 1.48 above it at the west end of the south face. A record can place laundry on every floor instead. The listing for 200 Shakespeare Drive says so, and that record must allocate one 24 m² laundry per storey if the page is confirmed.

The canopy is a flat concrete slab 4.80 wide, 2.40 deep and 0.20 thick on two 0.25 square columns, one at each front corner, 0.20 in from the edges. Its underside is the smaller of 2.70 and G − 0.43 above the ground floor. At the smallest allowed G of 2.80 this is 2.37, still above the 2.284 door allocation. The mapped lot, path and terrain decide where the paving meets it.

The dated look consists of the structure: terrazzo-ready floor bounds, a dropped ceiling line at 2.40 where the ground storey permits it, brick returning 1.20 into the vestibule and dark anodised frames. Finishes, mailboxes and notices belong to the lobby item. When a dated record says the lobby was renovated, omit the brick return and pass the renovation year to that owner.

### Roof

Use light gravel, colour #A39D91, over the deck. The material library has no gravel family, so register it as a finish of `concrete`. The brick parapet is 0.45 high with a 0.06 metal cap. One mechanical box sits over the elevator core, at least 2.00 from every roof edge. Its default is 7.00 × 5.00 × 3.20 for a slab and 7.50 × 7.50 × 3.20 for a point tower. It has brick or painted metal walls, one 1.00 × 2.144 steel door, two 1.20 × 0.80 louvres and its own 0.20 roof edge.

Measured overrides from the 2026 images, each accurate to about 0.3:

* Beacon Tower has one box about 7.6 × 7.4 near the centre.
* 383 Albert Street has two boxes, about 5.7 × 4.9 and 4.4 × 3.3, both nearer the eastern end.
* 200 Shakespeare Drive has a small central plant enclosure, scattered condensers and an open terrace at its northeast corner. It has no single large box. Its box default is therefore 4.00 × 3.00 × 2.40 around the core until measured.

Heights cannot be read from these images. Put one plumbing vent 0.10 wide and 0.45 high above every second bay division, one 0.60 square fan housing per 20 of L, rounded up, and one stair hatch at each end stair. If a record supplies real equipment, omit the generated piece in the same place. Antennas and warning lights use the box roof through named mounts.

## States and edge cases

The planner returns an explicit result for every record:

| Result | What happens |
|---|---|
| `ready` | The tower can be built and published. |
| `needs-year`, `needs-storeys` | The existing owner stays. The report names the missing or conflicting evidence. |
| `height-conflict` | The existing owner stays. The report prints H, N, T and G. |
| `other-family`, `bespoke` | The named owner stays. `bespoke` covers a dedicated builder or a facade style made for one address. |
| `unmapped` | A dated record has no game footprint yet. Keep it for the next city import. |

A lot on a slope keeps the ground floor level. The shell foundation reaches 0.30 below the lowest terrain sample and stays brick or concrete to the ground. If grade rises above a ground-floor sill, remove that window and report it. If grade blocks the entrance by more than 0.02, ask the door and street owners for a ramp or stair and withhold adoption until the route is clear.

An unusual footprint, a courtyard hole or a face shorter than 5.40 still receives the wall, floors and brick. It gets no generated balcony. If a balcony would cross another building, a tree trunk, a sidewalk clearance below 2.50 or the lot boundary, omit that whole vertical stack and report the reason. Never omit one floor from a stack for a reason that repeats on every floor.

If the shell, brick, windows or doors fail to stage, keep the entire old building visible with its old collision. Give the shell family's 45-second failure and explicit Retry. On cancellation, release staged geometry, bodies, room requests and listeners. A late result for a cancelled or older revision changes nothing. Publication swaps the wall, skyline piece, roof, balconies and collision together. A failed publication restores all of them.

In the feature host, an error thrown from `setup` stops every feature and rejects startup, so the map never opens. `ctx.get(id)` also throws unless the ID is in `requires`. Catch planning, asset and staging failures for each tower separately, keep that tower's old building and report the failure. Never throw them from `setup`. Isolate listeners too, so one failing listener cannot stop the others.

A streamed tower keeps its registration when its visible pages leave. Walking away while a lobby door is open closes nothing by itself. A game reload restores saved broken parts, guard repairs and refits before the building appears. It never replays the breaking sound or debris.

Register each guard panel, post and balcony slab as a damage-model part of 100 CP with `removable: true`, because a broken part that is not removable keeps blocking. One 200 DP hit breaks a metal panel. Steel and masonry lose 50 CP to it and need two. The damage model does not pass a break from one part to another, so this item listens to `partChanged` and handles the neighbours. A broken guard panel becomes loose and leaves posts and open space. Losing one post loosens the adjoining panels. A broken slab removes its own guards, and this item calls physics `replaceParts` so anything resting on it loses support on the next physics step. Balconies above and below stay up because each is fixed to its own floor. Repair waits until the space is empty. Weather wets exposed concrete and gravel through the material library, and snow uses the roof and balcony surfaces. This item adds no weather timer, sound, prompt, score, crime or movement rule.

Pause freezes physical parts with everyone else. Reduced motion changes nothing because the tower itself does not move. Touch, keyboard and controller play use the shared door and movement controls.

## Interfaces

Put runtime code in `src/things/rental-slab-towers-1970s/`, the Blender source in `tools/things/rental-slab-towers-1970s/` and exports in `public/assets/things/rental-slab-towers-1970s/`. The feature module starts with the ordinary `setup(ctx)` entry.

* `planRentalTower(record, evidence, terrain)` returns an immutable plan or one of the named results. It includes the source of each value, floor levels, bays, openings, balconies, ground-floor rooms, roof parts and conflicts. The same input gives the same ordered IDs and bytes.
* `stageRentalTower(plan, signal)` stages the shell, openings, collision and all detail levels without changing the live city. It returns `ready`, `failed` or `cancelled`.
* `publishRentalTower(id, revision)` swaps owners together and returns a rollback handle.
* `rentalTower(id)` returns the current plan, state, source report and named mounts.
* `applyRentalTower(id, revision, patch)` accepts a refit, guard state or observed override once. An older revision returns `stale` with the current revision and changes nothing. An unknown tower, part or patch kind throws an error that names it.
* `onRentalTower(listener)` reports `ready`, `changed`, `failed`, `cancelled` and `removed`, and returns an unsubscribe function.
* `auditRentalTowers(city)` returns every candidate, result, owner, source and missing dependency.

IDs use the building ID, face, bay, floor and part, such as `67691550/front/4/3/guard-2`. Changing a listing name does not change them. Saves store only differences: version 1, tower ID, evidence revision, refitted opening IDs, broken part IDs and repair revisions. A generated value is recomputed. Save them through [save state](save-state.md) in this item's one row, `waterloo.thing.1.rental-slab-towers-1970s`, with a `version` and an `accepts` test. An invalid payload is dropped with a warning. If the evidence revision changes, keep saved IDs that still exist and move unmatched ones to an `unmatched` list in the same row, because no shared recovery record exists.

The doors, physics, damage, detail, material, streaming and save services exist in code. The shell, facade materials, windows and roof kit are specs only, and nothing in the code defines `resolveFacade` or `planWindow`. Milestone 1 therefore waits until the shell, facade and window items have delivered providers, and then uses their real call names. Only the roof has a fallback.

Call [the shell](building-shell-generator.md) with measured floor tops, its core voids and balcony supports. Call the facade and window providers and `ExteriorDoors.bind(owner, revision, cuts, options)` for the other parts. A door revision must rise with each bind. Register solid pieces with [physics](physics-and-ragdoll.md) and [damage](damage-model.md), and detailed pages with [level of detail](level-of-detail.md). Rooms are requested at 74 m and ready by 60 m, as in the shell contract. Use [the roof kit](roof-kit.md) for its flat deck and parapet if its provider is present. Otherwise the shell's roof deck plus this item's parapet geometry is the fallback.

These owners read named records from this item:

| Owner | What it receives |
|---|---|
| `apartment-lobbies-and-mailrooms` | Lobby and vestibule bounds, plate and intercom mounts, original or renovated year |
| `apartment-corridors-and-cores` | Corridor line, two end stairs, core, chute space, laundry rooms |
| `apartment-unit-types` | Bay pairs, clear depth, windows, balcony doors, superintendent role |
| `building-elevators` | Core position, every floor level, mechanical box |
| `balconies-and-balcony-life` | Walkable area, guard type, door and drain side for each balcony |
| `building-access-and-locks` | Lobby, service and balcony doors with unit or common role |
| `building-occupancy-registry` | Dated unit count and its source, never a count guessed from balconies |
| `surface-parking-lots`, `parking-lot-lights` | Building ID, entrance and lot link |
| `property-condition-and-wear` | Slab lips, drip grooves, post bases and brick panels |
| `telecom-towers`, `commercial-building-services` | Roof mounts and replaceable roof parts |

Those items can arrive later. Until the lobby, corridor and unit owners exist, show empty finished shells behind the glass from the shell and interior fallback, with doors this item has locked. Report the missing owners. Do not paint a fake room on a pane. `apartment-unit-types`, `surface-parking-lots`, `parking-lot-lights` and `telecom-towers` have no spec yet, so their rows are offers, not agreed contracts. When `balconies-and-balcony-life` is present, call its `register(rows)` with one row per balcony, giving this item's dimensions. Its types map as `slab` for `panel`, `steel` for `picket` and `glass` for `glass`. It has no upstand type, so agree one with that owner before using `concrete`. That spec also counts Beacon Tower and Westmount among its own `slab` balconies, so exactly one of the two items may draw each adopted balcony.

Keep the address plate from `addressPlate`, the terrain, trees, paths, stalls and the campus record. Replace the `old` or `midrise` wall, balconies, roof and skyline piece only for adopted IDs. After Beacon Tower is adopted, delete its special ID branch inside the `old` facade case. Keep that facade case while 45 Westmount Road North, 300 and 303 Westcourt Place and any unadopted record still use it. Keep each adopted record's existing `style` value. `tools/city-align.mjs` and `tools/city-profiles.mjs` choose buildings by style, so a new value would drop the tower from its survey alignment.

No hook exists today to hide one building. Milestone 1 adds one set of adopted IDs and reads it in every place that draws or blocks the old tower:

* `src/buildings.ts`: `Architecture` clears and rebuilds models between 440 and 485 m, so test the set inside `make` and `citySkin`. Removing a mesh once is not enough.
* `src/city-skyline.ts`: `CitySkyline` merges every tower into one private mesh, built once. Add a way to hide or rebuild one tower's triangles.
* `src/physics.ts`: `shells(layouts)` makes solid lines on every wall edge, from 15 below the base to 1.7 above the roof.
* `src/things/world-streaming/local.ts`: `LocalScene.attach` calls `shells` again whenever a page loads, and `query` calls it for landing tests. Skip adopted IDs in both.

Rollback removes the ID from the set and restores all four. The old drawing is also used by `src/aerial.ts` and by the `city-access`, `city-address`, `city-verify`, `city-skyline-check`, `city-courts`, `city-pitch`, `city-laser-check` and `city-map` tools. Its tests are `tests/city.test.mjs`, `tests/exterior-signs.test.mjs`, `tests/west-houses.test.mjs` and `tests/albert-392.test.mjs`. `tests/city.test.mjs` asserts that no city building can be entered, so change that test for adopted towers in Milestone 3.

At the time of writing, no other wishlist item lists this one as a dependency.

Provide `node tools/things/rental-slab-towers-1970s/tower.mjs plan --id ID`, `build --id ID --out DIR` and `audit --city waterloo|kitchener --out DIR`. The plan command prints every value used in the tables above.

## Coverage

The denominator is every standing apartment building of 8 to 20 storeys in the current municipal and map records for both cities. Every member needs one result. An inferred year never counts as dated, and an adopted tower appears exactly once.

### Inside the current Waterloo map

Adopt these five after confirming their listing years: 43352674 (Beacon Tower), 67691689 (65 Westmount Road North), 67691550 (200 Shakespeare Drive), 133940315 (383 Albert Street) and 102752973 (137 University Avenue West). This covers the Westmount Road and Albert Street examples in the request.

Leave these with their current drawing and report them as `bespoke`: 43325843 (170 Erb Street West) has its own builder in `src/west-perimeter.ts`. 143669021 (255 Keats Way) and 67691634 (265 Westcourt Place) have the one-address facade styles `keats` and `beechmount` in the shared facade code. Their plans may publish evidence to this family later. 67691615 (45 Westmount Road North) has 7 storeys and belongs to `mid-rise-apartments`. The 5- and 6-storey `old` blocks also belong there. Report 214495788, 150166065 (55 Caroline Street North) and 158979431 (45 Caroline Street North) as `needs-year`. Newer towers belong to `podium-condo-towers`, which has no spec yet.

The map holds 47 solid blocks of 8 to 20 levels: 38 apartments, two tagged only `yes`, and seven dormitories, offices, hotels, industrial or unfinished buildings, which are excluded by use. The eleven above leave 27 apartments: 204014208, 204016364, 204016365, 239753824, 289130911, 421343149, 438272086, 438272087, 451913512, 466403500, 553423729, 553423730, 553423732, 675914969, 693974816, 693974817, 693974818, 693974820, 693974821, 693974822, 718222524, 741764664, 741764665, 741767824, 760090114, 1061535234 and 1289437892. Each is `other-family` once a dated source is found, and `needs-year` until then. Check the use and year of the two `yes` blocks, 1173519103 and 1200703036, in the same way.

Beyond the present map, check 300 Regina Street North, both towers, 285 Erb Street West, 110 Erb Street West, 125, 130 and 140 Lincoln Road and every other 8- to 20-storey record in Waterloo's building layer. They need a dated source before adoption.

### Kitchener

On 24 December 2026, the Kitchener query `STORIES 8 to 20, YEAR_BUILT 1960 to 1989, SUBCATEGORY APARTMENT, STATUS ACTIVE` returned 32 rows. They hold 4,008 recorded units. All 32 years are marked as estimated, so retain that confidence. They are outside the current campus map and stay `unmapped` until the city import covers them.

| Building ID and name | Storeys | Year |
|---|---:|---:|
| 2027926 Laurentian Apartments | 11 | 1966 |
| 2037830 Parkway Towers | 9 | 1967 |
| 2017471 Conestoga Towers | 17 | 1968 |
| 2031643 Ridgeway | 9 | 1968 |
| 2029378 Centennial Manor | 9 | 1968 |
| 2009099 King Tower | 13 | 1968 |
| 2032539 Somerset | 9 | 1969 |
| 2009968 Park Place | 8 | 1969 |
| 2005009 Acadian | 16 | 1969 |
| 2009874 Aldermaston | 8 | 1970 |
| 2019346 Cedar Heights, 86 Cedar Street South | 14 | 1972 |
| 2011160 Park Place Towers | 16 | 1972 |
| 2034627 Gresham Place | 14 | 1973 |
| 2033290 Boniface, 47 Vanier Drive | 9 | 1973 |
| 2010891 Queen Margaret Place | 17 | 1973 |
| 2009159 Kitchener Manor | 17 | 1973 |
| 2001457 Margaret Apartments | 8 | 1973 |
| 2028614 Capitol Hill II | 11 | 1974 |
| 2027754 Westwinds | 11 | 1974 |
| 2011280 Waterloo Regional Housing | 10 | 1974 |
| 2017468 Senior Citizens Apartments | 8 | 1975 |
| 2003942 Bluebird | 9 | 1975 |
| 2001967 Kloster Court | 11 | 1975 |
| 2028950 Capitol Hill I | 11 | 1976 |
| 2034345 Highpoint | 19 | 1977 |
| 2040202 Laurentian Towers | 17 | 1977 |
| 2011240 Park Place Court | 11 | 1977 |
| 2024159 The Westmount | 18 | 1978 |
| 2023633 The Paramount | 16 | 1980 |
| 2049923 Green Valley Tower | 10 | 1981 |
| 2024622 Westbury | 12 | 1982 |
| 2015276 Belmont Manor | 11 | 1984 |

A second query found 39 active apartment records of 8 to 20 storeys with no year. They include Wellington Place, Eby Village and Queens Place near Cedar Hill, but also newer lofts and condominiums. Each stays `needs-year` until it is dated. Cedar Heights and Conestoga Towers are the first Cedar Hill and downtown matches because they already have a year.

## Art direction

Use the approved brick window `bay` in [the art reference set](art-reference-set.md) as the quality bar. Render the balcony bay beside it with the same camera and light. If the approval is missing, use the pipeline's labelled calibration scene and report the missing approval. Compare the tower separately with the dated aerial crop and a permitted street photograph of the same building. The aerial cannot approve guards, window types or balcony depth.

Build the source in Blender from the plan, in metres, with separate named parts for floor edge, brick infill, slab, guard posts, guard panels, canopy, parapet, roof box and vents. Keep concrete, brick, painted steel, aluminium, glass and gravel as separate materials. Bevel concrete edges by 0.008 so they catch light. Use correct normals and closed backs, including the underside of every balcony. Leave letters, plants, furniture and repair scars to their owners. Text appears only in the existing address plate.

Use the shared material arrays. This item adds 0 MB of private textures.

Split each face into detail pages three bays wide and four floors high. Each page has the shell ceiling of 32,000, 8,000 and 2,000 triangles at near, middle and far detail, and 16 and 8 draw calls at near and middle. All windows, doors, balconies and brick in the page count toward that limit. Merge every far page of one tower into no more than 4 draws. The shell contract allows 4 draws for each far page, so this merge is this item's own requirement. Prove it on 200 Shakespeare Drive in Milestone 1.

Page counts are: 200 Shakespeare Drive 3 × 3 on each long face, 3 on each end and 1 roof, or 18 + 6 + 1 = 25. Each of the other three slabs has 4 × 3 × 2 + 6 + 1 = 31. Beacon has 2 × 5 × 4 + 1 = 41. At most one tower can have near pages. Allow 2 near and 6 middle pages for it, including a transition.

The largest case is a player beside Beacon while all five towers are active:

* Beacon costs 2 × 32,000 + 6 × 8,000 + 33 × 2,000 = 178,000 triangles and 2 × 16 + 6 × 8 + 4 = 84 draws.
* The other four cost (25 + 3 × 31) × 2,000 = 236,000 triangles and 4 × 4 = 16 draws.
* Together they cost at most 414,000 triangles and 100 draws. This is 8.3% of the laptop scene's 5,000,000 triangles and 6.7% of its 1,500 calls.

The scene limits, with 20 ms at the 95th percentile and 50 ms at most, are real values in `tools/things/performance-budget/ledger.mjs`. The tower figures are chosen ceilings and nobody has measured them. A new owner starts with only 32 calls, 100,000 triangles and 32 MiB, so these ceilings do not fit yet. Before Milestone 1 publishes, measure the old towers and the first slab, then get a larger allowance from [the performance budget](performance-budget.md). If it is refused, reduce the page costs and recompute this section.

When Kitchener streams in, the same limits apply to its largest active set. Reject a page set that exceeds them. Never drop floors, balconies or guards to fit. A nearer or farther version must have the same outline and floor count. At the distance where it changes, the reduced and full versions must have identical masks, and no colour channel may differ by more than 1 out of 255 at any pixel. This includes the view from flight. If a reduction misses that limit, keep the fuller version longer and count its cost.

## Milestones

```json
[
  {
    "title": "Build the 200 Shakespeare Drive slab with real floors and windows",
    "goal": "Deliver the tower planner, evidence rules, floor and bay schedule, bare concrete floor edges, brick ends, windows, old-building suppression, readiness gate, preview publication and rollback for one 11-storey slab, once the shell, facade and window providers exist."
  },
  {
    "title": "Add balconies that hold, break and carry guards",
    "goal": "Deliver sloped balcony slabs, patio doors, four guard types, collision, loose and broken states, saved changes and repairs on the same tower."
  },
  {
    "title": "Finish the entrance, common rooms and roof",
    "goal": "Deliver the canopy, vestibule, lobby, laundry and superintendent room records, end stair doors, gravel roof, parapet, mechanical box, vents and mounts."
  },
  {
    "title": "Fit point towers and the Albert Street slab, near and from the air",
    "goal": "Deliver curved corner balconies for Beacon Tower, observed overrides and the end entrance for 383 Albert Street, all detail levels, the test flight camera, flight views and the five-tower performance limit."
  },
  {
    "title": "Cover every dated rental tower in both cities",
    "goal": "Publish the five confirmed Waterloo map towers, retire their old drawing, account for every remaining candidate and prove the Kitchener records against its city data."
  }
]
```

## Acceptance checks

These checks are specified from code and map data. Nobody has run them yet.

### Common setup

Use the private build on Ralph with `?qa` on localhost. Still images are cases for [the capture harness](capture-harness.md), whose fields are read by `tools/things/capture-harness/schema.mjs`. Every case uses `when: "2026-10-06T13:00:00-04:00"`, `seed: 1970` and `sky: "Clear"`. The harness requires Toronto local time with its offset, and a time ending in `Z` is refused. It sets the date, clock, sky and seed, freezes the game, clears the controls and calls `walk.go(east, south, yaw, pitch)`. It fails if the pose is blocked or moved by more than 0.1. A pose pitch must be between −0.38 and 1.22.

No tower publishes a readiness signal today. Milestone 1 delivers it: this item calls `registerCapture('rental-slab-towers-1970s', adapter)`, and each case waits on `rental-slab-towers-1970s/ready`. That gate opens only when the plan is published and [level of detail](level-of-detail.md) has reported every page the view needs as `selected`. The first image of the untouched building in Check 1 waits only on the existing gates `game`, `fonts`, `terrain` and `pose`.

Checks that move or break something run in the same `?qa` page without the harness driving. Call `walk.freeze()`, then advance the game with repeated `walk.step(1/60)`. `walk.update(0, true)` alone passes no time. `walk.freeze()` stops the frame loop, so never measure frame time while frozen. Measure it with `tools/things/performance-budget`, outside the harness, because the harness replaces `performance.now`.

Coordinates are metres east and south. Angles are radians. Yaw 0 looks north, positive yaw turns west and positive pitch looks down. Independent cameras use the harness's vertical field of 56 degrees, never move the player and number at most eight per case. The player camera also has a field of 56. Capture at 1920 × 1080. If a tree or vehicle covers the tested part, keep the camera and also save a tower-only mask. The mask can prove geometry, while the unmasked image must still show the building in its street.

The front of 200 Shakespeare Drive runs from (−88.26, 695.95) to (−37.21, 672.46). Its outward direction is (0.4180, 0.9084). Use these poses:

| Name | Position | Yaw, pitch |
|---|---|---|
| S1 player | (−43.92, 725.08), 45 m from the front | 0.4313, −0.12 |
| S2 wide camera | (−33.47, 747.80), height 16.80 | 0.4313, −0.02 |
| S3 end-wall camera | (−5.08, 646.67), 40 m from the east end, height 18.50 | 2.0046, 0.00 |
| S4 player below balconies | (−63.39, 697.72), 12 m from bay 4 | 0.4313, −0.30 |
| S5 player at entrance | (−53.10, 692.98), 12 m from the entrance | 0.4313, 0.00 |
| S6 overhead camera | (−66.90, 675.20), height 120.00 | 0.4313, π ÷ 2 |
| S7 roof camera | (−33.47, 747.80), height 60.00 | 0.4313, 0.317 |

At S1 the top of the view is 28 + 6.9 = 34.9 degrees above level. The chase camera sits 4.85 behind a point 1.38 above the feet. Pitched up, it is about 0.8 above grade and 49.8 from the wall, so the parapet is at atan((31.40 − 0.80) ÷ 49.8) = 31.6 degrees. If a wall shortens the arm fully, it is at atan((31.40 − 1.38) ÷ 45) = 33.7 degrees. The parapet fits in both cases. These positions were traced against the map's water, building and world limits. Mapped trees partly cross S1, S2 and S3, so save their masks.

### Milestone 1

1. Milestone 1: at S1, capture the existing building. Publish the preview through this item's localhost test fixture, wait for `ready` and capture again. Roll back, wait for `removed` and capture a third time. The preview shows 11 floors, 9 bays and a brick parapet. The first and third images match exactly in the frozen scene, and old and new walls never appear together. While the preview is up, walk to a point 700 m away and return, which unloads and reloads the page and rebuilds `Architecture`. The old wall, skyline piece and collision lines must still be absent. After rollback they must all be back.
2. Milestone 1: at the wide pose S2, project the plan's floor lines over the image. The second floor is at 6.40, the eleventh at 31.015, the roof deck at 33.75 and the parapet top at 34.20, each within 0.01. Every upper floor has openings on the same centres, 1.35 either side of its bay centre. This milestone alone may show empty patio openings with a closed safety barrier.
3. Milestone 1 edge case: from S3, the end wall is unbroken brick from grade to parapet, with no exposed floor edge. Run the planner on Beacon and obtain G = 3.24 and T = 2.55. Then use H = 20.00 and N = 11. T starts at 1.595, becomes 2.55, and G becomes 19.55 − 25.50 = −5.95, so the result is `height-conflict`. Cancel a third build after its shell event. The old tower remains and there are zero staged bodies left. Force the shell provider to fail for this tower and restart: the game and map still start, the old tower stands, and the report names the failure.
4. Milestone 1 performance: at S1, measure 300 frames after a 60-frame warm-up in each of three fresh runs, old and new, with the frame loop running. The tower uses no more than 2 × 32,000 + 6 × 8,000 + 17 × 2,000 = 146,000 triangles and 84 draws, reported through `registerCost`. The median run's 95th-percentile frame time stays within the scene's 20 ms and within 1 ms of the old tower. The 1 ms, triangle and draw limits are chosen, not timed. Record the old tower's cost first.

### Milestone 2

5. Milestone 2: at S4, balconies in bays 2, 4 and 6 have visible undersides, a front lip, posts, panels and the lower gap. Bay 8 is 25 m to the side and outside this view, so check it from S2. Bay 4 is 5.844 wide and 1.50 deep. From S2, count 4 × 10 = 40 balconies on the front. The rear plan also has 40.
6. Milestone 2: use `node tools/things/rental-slab-towers-1970s/tower.mjs plan --id 67691550` and count the openings. Upper floors have 10 × 2 × (4 × 1 + 5 × 2) = 280 windows and 10 × 2 × 4 = 80 patio doors. The ground schedule is excluded until Milestone 3.
7. Milestone 2 edge case: the 5.844 balcony has four front panels, so there is no middle one. Break the second front panel from the left at the third floor of front bay 4, `67691550/front/4/3/guard-2`. Send one explicit damage-model `contact` of 200 DP, which breaks a 100 CP metal panel, then run `walk.step(1/60)` until `changed` arrives. An independent camera at (−66.32, 691.36), height 9.80, yaw 0.4313 and pitch 0.05 records the part. A physics `sweep` of a 0.10 radius sphere now passes out through the gap, and a second sweep hits the neighbouring panel. A test capsule standing behind that neighbour stays supported. Call `things.flush()`, reload and find the same single gap, with no replayed debris. Run `beginRepair` and `advanceRepair`, then call `finishRepair` with the capsule in the gap, so that `clear` is false. It returns `occupied`. Move the capsule away and call it again with `clear` true and `replacement` true. The panel returns.
8. Milestone 2 performance: repeat Check 4 at S4 with balconies present. The same 146,000-triangle and 84-draw limits apply. Compare `panel`, `picket` and `glass` guards at the worst page. Each page stays within 32,000 triangles and 16 draws.

### Milestone 3

9. Milestone 3: at S5, the lobby doors are centred at (−58.12, 682.08), beneath a canopy whose underside is at 2.80 + 2.70 = 5.50. The player can see separate lobby glass and a deeper lobby space or the reported fallback shell. City buildings are solid today, so this entry exists only after Milestone 3 publishes the opening and the ground floor slab. Move the player to (−57.28, 683.90), 2 m outside the doors, with yaw 0.4313. Unlock the test door, open it through the door family and wait until it is open. Hold forward and run `walk.step(1/60)` until the player is 1.5 m inside. This takes about 3.5 ÷ 1.93 = 1.8 seconds and must finish within 6. The player passes without touching the frame. Repeat with the door locked, and the player stays outside.
10. Milestone 3: at S6 and S7, the roof shows gravel, a 0.45 parapet, two stair hatches, three fan housings from 56.2 ÷ 20 rounded up and the 4.00 × 3.00 × 2.40 plant enclosure. The overhead image also marks the northeast terrace as a known difference if its record is absent. S2 is below the roof, so there the parapet hides the enclosure, whose top is only 36.15.
11. Milestone 3 edge case: the room plan puts the lobby in front bays 5 and 6, the superintendent in front bay 7 and the laundry in rear bay 5. Their areas do not overlap, and the laundry has at least 24 m². Ground windows total 14 ordinary front, 2 fixed lobby, 16 ordinary rear and 1 laundry, or 33. With 280 above, the tower has 313 windows. Test entrances in bays 1 and 9, then on the east end wall. All three produce three separate room areas, and the end entrance makes one door cut and no end windows. Give the test record a laundry on every floor and obtain 11 laundry records.
12. Milestone 3 performance: repeat Check 4 at S5 with the entrance and nearest lobby space ready. Tower geometry stays within 146,000 triangles and 84 draws. Room contents are counted by their owners and reported separately.

### Milestone 4

13. Milestone 4: put the player at (289.00, 1104.69), yaw 0.6841 and pitch −0.30, 18 m from Beacon's southeast face. Two level cameras record the corners, each 60 m away: the east corner from (348.93, 1086.93), height 31.20, yaw 1.477, pitch 0, and the west corner from (187.60, 1071.74), height 31.20, yaw −1.6646, pitch 0. At 60 m the view covers 31.20 ± 31.90, or −0.70 to 63.10, which holds the ground floor at 6.44 and the parapet at 56.03. In each view count 19 storeys and one curved stack. The planner's parapet top is 56.03 within 0.01.
14. Milestone 4: put the player at (441.78, −1027.70), yaw 0.4833 and pitch −0.10, facing 383 Albert Street. Use an independent camera at the same east and south, height 32.00, with the same yaw and pitch 0.10. Add an overhead camera at (416.87, −1075.12), height 130.00, yaw 0.4833 and pitch π ÷ 2, because the parapet hides most of the roof from height 32. The south face has 11 bays of 67.51 ÷ 11 = 6.137 and 9 floors, less any low windows omitted by the grade rule. The overhead view shows two roof boxes. Its accepted balcony override lines up with the 2026 image within 0.30 in plan. The mapped entrance at (446.75, −1090.82) is on the east end wall, so the plan uses the end-entrance rule. The image also shows a path to the south face near (433, −1074). The plan report lists that as an unresolved second entrance and adds no door there without a photograph. The west stair door is reported as omitted, because grade there is 1.20 to 1.87 above the floor.
15. Milestone 4 edge case: record a 10-second straight camera flight from (60, 1260) toward Beacon, starting at height 120. The game has no free-flight mode, so this is a test camera. A harness camera moves only through a `follow` target, so Milestone 4 adds a `flight` target to this item's capture adapter. The start uses yaw −0.8548 and pitch 0.3116. Move at 15 m/s for 150 m with fixed 1/60-second steps, then return along the same path. Then take one real trip over Beacon with the travel flight in `src/aerial.ts`, which looks straight down from 202 m or more, and check that its roof and outline are the new ones. Also place full and reduced towers in identical frozen frames at every detail boundary, at S6 and at the flight start. All masks match and the largest colour difference is no more than 1 out of 255. No floor, balcony or roof box pops in either direction.
16. Milestone 4 performance: place the player at Beacon and activate the test records for all five map towers. Wait until this item's `ready` gate reports every tower. Their total is no more than 414,000 triangles and 100 draws. With the harness closed and the frame loop running, use the performance tool to run three 60-second passes over the flight path. The median 95th-percentile frame time is at most 20 ms, no frame exceeds 50 ms, and private texture memory is 0 MB.

### Milestone 5

17. Milestone 5: visit S1 and the player poses in Checks 13 and 14. Then use (214.60, 961.90), yaw 0.6883 and pitch −0.30, 20 m from the southeast face of 65 Westmount Road North. Use (635.81, −161.52), yaw 0.4667 and pitch −0.20, 30 m from the south face of 137 University Avenue West. Each tower shows one wall owner and its recorded floors. Address plates sit at the mapped entrances, which three of these views cannot see. Read them from 10 m away with pitch 0: 65 Westmount from (157.58, 971.61), yaw −0.8789; 137 University from (581.08, −176.92), yaw −1.1018; and 383 Albert from (455.59, −1095.49), yaw 2.0567. Read 200 Shakespeare at S5. Reload each place and repeat, then walk 700 m away and back. The old skyline piece and wall collision never return.
18. Milestone 5: from the flight start in Check 15, save one wide image containing Beacon and 65 Westmount Road North. Their directions differ by 0.454 radians, inside the camera's horizontal half field of atan(tan 28° × 16 ÷ 9) = 0.757 radians. Neither tower has an old facade, floating roof or missing floor.
19. Milestone 5 edge case: run the audit for both cities. Independently compare source and result IDs. Waterloo's 40 map blocks each appear once: the five named adoptions, three `bespoke` records, the three named `needs-year` records, the 27 other apartment blocks and the two `yes` blocks listed under Coverage. Each of the last 29 is `other-family` if it has a dated source and `needs-year` if not. The seven other tall blocks with a non-apartment use are counted as excluded. Kitchener has every one of the 32 table IDs once, plus 39 undated records in the 24 December source snapshot. An inferred two-storey or 1961 to 1980 classification adopts nothing. A changed source snapshot prints added and removed IDs.
20. Milestone 5 performance: stream each supported city's towers for 10 minutes along a fixed route that enters and leaves every tower area twice. At most one tower has near pages. No active set exceeds its declared triangles or draws, retired bodies and geometry return to their starting counts, and frame limits match Check 16. If Kitchener's city import is absent, plan all 32 IDs and mark its live-city check outstanding.

## Out of scope

* `surface-parking-lots`, `parking-lot-lights` and `parking-lot-snow-piles` own the large lots. The map has 7 parking records holding 76 stalls within 80 m of 200 Shakespeare Drive, and the 2026 image shows more than 40, so no shortage is claimed. Pass only the building link to the parking owner.
* `apartment-lobbies-and-mailrooms` and `apartment-corridors-and-cores` own the dated lobby's finishes, the laundry machines and the corridor fittings. `apartment-unit-types`, `interior-layout-generator` and `room-furnishing-generator` own the superintendent's rooms and every other suite.
* `balconies-and-balcony-life` owns chairs, bikes, plants and people. `building-elevators` owns cars and shafts. `building-access-and-locks` owns keys and intercom rules.
* `property-condition-and-wear` owns rust, stains, spalls and repair patches. `telecom-towers` and `commercial-building-services` own equipment attached to the roof.
* `low-rise-walkup-apartments`, `mid-rise-apartments` and `podium-condo-towers` own other sizes and newer towers. `underground-residential-garages` owns below-ground parking.
* Rents, leases, employment for the superintendent, tenant stories and building sounds are outside this visual family.
