# Freehold and condominium row townhouses

## Summary

This item supplies the rows of joined homes in the suburbs of Kitchener and Waterloo. The **court kit** makes 1960s to 1980s condominium rows with brick below, wood or aluminium siding above, shared lawns and separate carports. The **garage kit** makes rows from 1990 onward, with one single garage per home and a front door set back beside it. Most rows have four to eight homes of two or three storeys. Each home gets its own door color, blinds and porch clutter, while the row shares its roof, brick and siding.

Kitchener's outlines give 803 complete rows, or 4,596 homes, that can be planned automatically. Waterloo's rows need dated evidence. The installed map has 78 candidate row records, and the last milestone replaces those that qualify. The first five milestones use two real rows moved to an open lawn in the test build only.

## References

Web sources were read on 23 and 24 December 2026. "Search extract" means that a search result showed the text but the page itself did not open.

- [285 Sandowne Drive unit 33, Waterloo](https://www.squareyards.ca/sale/on/waterloo/unit-33-285-sandowne-drive), a sale listing, also on [condos.ca](https://condos.ca/waterloo/285-sandowne-drive-285-sandowne-dr/unit-33-40730198). This is the main reference for the court kit. The photograph shows two storeys, brown brick below, dark brown vertical siding above, and a front roof that sweeps down to a low eave over a continuous porch, with wall bays standing in the slope. Carports stand beyond the end. A search extract gives 1975 and "aluminum siding and brick".
- [63 Sorrento Street, Kitchener](https://wrxpropertygroup.com/listing/63-sorrento-street-kitchener-40872512/), a sale listing for a freehold home built in 2011 on an 18 foot lot. This is the main reference for the garage kit. The photograph shows 59 to 69, with buff brick below and cream vinyl above. Garages stand in pairs, with front doors, steps and white railings in the recess beside them. A skirt roof covers each garage pair and porch, a wide gable stands over each pair, and one ridge runs along the row. The garage door measures 179 by 140 pixels, a ratio of 1.279. A 9 by 7 foot door is 1.286. The distance from the garage head to the skirt eave is about 1.03 m, and the wide gable rises about 0.69 for each metre of half-width.
- [Waterloo 2026 aerial, 279 to 285 Sandowne Drive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=539955,4815337,540075,4815457&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&layers=show:44&f=image). It shows brown gabled rows, shared paths and lawns, small rear patios, and free-standing carports with one roof plane beside a rear lane.
- [Unit 6, 250 Keats Way, Waterloo](https://condos.ca/waterloo/the-courtyards-250-keats-way/unit-6-40842072), "The Courtyards". Take the paved court and the split between red-brown brick and grey horizontal siding. Sources disagree on whether its garage is attached.
- [Listing 40842822, Beechwood, Waterloo](https://explore.searchnewproperties.ca/idx/details/listing/d582/40842822). A search extract gives 1978 and "brick and wood siding". The page is gone, so this is weak evidence.
- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0). Its 7,392 `TOWNHOUSE` records have an outline, address, year and storey count, but no garage, cladding or roof field. The storey count is unreliable: it says one for all of 59 to 69 Sorrento Street, and the photograph shows two.
- [Waterloo building footprints](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3) and [Waterloo addresses](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Addresses/FeatureServer/0). Take outlines, unit positions and carport sizes. Years are almost always missing.

The wishlist's census counts, 12,900 row houses in Kitchener and 5,375 in Waterloo, were not read again. The outlines roughly agree.

## Player experience

In a 1970s complex the player follows a footpath between long brown rows and a shared lawn. The roof comes down low over the front doors. Behind each home is a small patio, and beyond it are carports the player can walk under.

In a 2010s subdivision the player walks along garage doors in pairs. Between them, two front doors share a recess with steps and railings.

Good results: garages and gables line up, neighbouring doors differ, some porches are empty, the row steps with the ground, and a home looks the same on every visit.

Bad results: every home has the same door, blinds and full porch, clutter blocks a door or floats, a 1970s row has forward garages, a 2010s row has carports, or the siding, roof or brick changes color at each party wall.

## Behaviour and numbers

All lengths are metres and all sides are seen from the street, facing the row. For one home, **W** is its width along the row and **D** its depth. In the garage kit, the **block** is the part that stands forward, **b** is its width, **p** is how far it projects and the **recess** is the rest of the width. **G** is the finished ground at the foot of the front steps, **Y** is the driveway height at the garage door and **S** is the ground floor. "Chosen" marks a design value with no direct source. Observed values replace rules.

### Finding rows and homes

1. Take active Kitchener outlines with `SUBCATEGORY` equal to `TOWNHOUSE`. Join two outlines when they share more than 3 m of wall within 0.25 m. A joined group is a row.
2. An outline of at most 170 m² is one home. A larger one is a whole row and must be divided.
3. To divide a whole row, count its distinct civic addresses, leaving out the base address of the complex. Cut its long side into that many equal widths. Accept the cut only when each part holds exactly one address point. Otherwise send the row to review. Never use the classification's inferred `unitCount` for this. Record 155037272 says 4 but has five homes.
4. Groups of one or two go to review or to `semi-detached-houses`. Rows of three, or of nine or more, are kept when the city really has them. A row built without an outline always has four to eight homes.

The 3 m, 0.25 m and 170 m² limits are chosen. Of 1,138 joined Kitchener groups, 913 have four to eight homes, 5,225 in total. Their width is 5.43, 6.00 and 8.66 m at the 5th, 50th and 95th percentile, and their depth is 10.67, 14.66 and 17.47 m.

### Which homes qualify

Find the party wall direction from the longest shared edge. Read the end wall facing the street in 40 equal columns. A block exists when the columns within 0.60 m of the front form one run touching exactly one side. The projection p is the median setback of the other columns.

Apply these tests in order.

| Test | Homes sent to review |
|---|---:|
| The home is in a group of three or more | 134 |
| It shares a wall that gives a direction | 0 |
| A building year exists | 378 |
| The year is 1960 or later, chosen | 33 |
| W is 4.20 to 9.60 and D is 8 to 21, chosen | 104 |
| From 1990, W is at least 5.01, for a 3.39 garage and 1.62 door layout | 158 |
| From 1990, a block is not present at both ends | 71 |

The review total is 878, and 6,034 − 878 = 5,156 homes pass: 380 from 1960 to 1989 for the court kit, and 4,776 from 1990 onward for the garage kit. Of the garage homes, 1,843 have a forward block and 2,933 are flush.

A row is planned only when all its homes pass, because the roof and party walls are shared. In 149 rows only some pass, which sends 530 more homes to review. Three rows with 30 homes mix the two periods and also go to review. That leaves **803 rows and 4,596 homes**: 42 court rows with 329 homes and 761 garage rows with 4,267. The review list has 1,438 homes.

A forward block is accepted as a garage when b is 3.25 to 4.60, p is at least 0.60 and the recess is at least 1.62. Any other passing shape from 1990 onward gets a flush garage. Both, and the kit's age limit, are `inferred` with low confidence. A dated photograph can change the kit of a row.

**Storeys.** Keep a city value of 2 or 3. Treat 1 or a missing value as 2, `inferred` with low confidence, because the Sorrento photograph proves such values wrong. This affects 913 garage and 15 court homes. If homes in one row differ, the roof splits at their party wall.

### Levels

| Level | Garage kit | Court kit |
|---|---|---|
| Wanted ground floor | max(G + 0.60, Y + 0.45) | G + 0.30 |
| Porch floor | S − 0.15 | S − 0.15 |
| Skirt or low eave | S + 2.50 | S + 2.55 |

These are chosen from the photographs. The 0.45 gives the garage its headroom. In both kits each storey is the shell's unmeasured 2.741, so the upper floor is S + 2.741 and the wall top S + 5.482 for two storeys or S + 8.223 for three.

Go along the row from the lowest home number. Neighbours share the highest wanted S while the difference between the highest and lowest wanted S in that section stays below 0.30. At 0.30 or more, chosen, start a new section at the party wall. Send S to the shell as an explicit value. Hold a home for review if Y and G differ by more than 1.00.

**Surveyed height.** When the installed map has a wall top, use (wall top − S) ÷ storeys as the storey height if it is 2.40 to 2.741. If it is more, keep 2.741 and raise S by the excess, up to 1.30 above G. Outside these chosen limits, the row goes to review.

**Steps.** The number of rises is the porch height divided by 0.18, less 0.000001, rounded up. Each tread is 0.28 deep, so the run is (rises − 1) × 0.28. Steps are 1.20 wide. Open porch edges get a 0.90 high white railing from three rises upward, as at Sorrento Street. These values are chosen. The player controller climbs at most 0.20 in one rise, so never exceed that.

### Garage kit

- **Garage width.** A single door needs 2.7432 + 2 × 0.152 for its frame, 0.24 for the outer wall and 0.10 for half the party wall, or 3.387 m. The fitted block is therefore b′ = max(b, 3.39). In 711 of the 1,843 forward homes this moves the inner garage wall by up to 0.14 into the recess. Record the change. Never move the outline.
- **Garage.** It is 6.00 deep inside, chosen, with one 2.7432 × 2.1336 m sectional door centred on the clear width. Its floor is at Y. The tracks need 0.45 above the door, a total of 2.584 above Y.
- **Hand.** A forward block gives the side. In a flush row, garages stand in mirrored pairs from the lowest number, and an odd last home puts its garage beside the previous pair. This is inferred with low confidence.
- **Flush home.** Its garage door is on the front line. The front door wall is set 1.20 back, chosen, in the rest of the width, which makes a covered porch inside the outline.
- **Front door.** Its centre is 0.77 from the outer face of the garage's inner wall. The shell's rough opening is 1.10 wide and runs from 0.22 to 1.32. A 0.20 solid strip and 0.10 for half the party wall give the 1.62 minimum recess. Use the stock 0.9204 × 2.044 m leaf.
- **Beside the door.** At a fitted recess of 1.92 to below 2.32, add a 0.30 sidelight on the side away from the garage. The door family puts a single sidelight on the `hand` side, so set `hand` to that side. From 2.32 use a 0.50 × 1.35 m casement instead, and from 2.62 a 0.80 × 1.35 m one. Each starts at 1.52, one 0.20 strip after the door. A sidelight joins the door cut.
- **Porch.** It is a concrete slab as wide as the recess. In front of a recessed wall its depth is p, limited to 1.20 to 2.40. Neighbouring porches in one recess touch and have no railing between them unless their floors differ. From a depth of 1.80 add a 0.14 square post at each outer front corner.

**Upper floor.** Let F be the row's smallest door-wall line and R its smallest rear distance, both measured from the row's shared axis. The upper storey fills the space from F to R. Over a garage pair it comes forward to 0.90 behind the less forward garage of the two, but never behind F. Any part of a home outside this body has one storey: at the front it lies under the skirt roof, and at the rear it gets a shed roof at 1 in 6. Begin a new body at a party wall when door-wall or rear lines differ by more than 2.00. The 0.90 comes roughly from the photograph and the 2.00 is chosen.

**Roofs.**

- One side gable covers each body and rises 5 in 12, or 0.4167, chosen. It crosses the party walls without a break.
- A front gable stands over each garage pair. It is as wide as both blocks and rises 8 in 12, chosen just below the measured 0.69. Lower the slope if its top would come within 0.15 of the ridge.
- A second gable, one block wide with the same slope, stands 0.15 in front of the first over one home of each pair. The `gable` draw selects the home.
- The skirt roof starts at S + 2.50 and rises toward the upper wall. Its slope is min(0.4167, 0.941 ÷ run), which keeps its top 0.15 below the upper window sill at S + 2.741 + 0.85 = S + 3.591. If the slope falls below 1 in 6, send the row to review. That happens beyond a run of 5.64.

The skirt eave is at least Y + 2.95, and its 0.16 deck leaves 2.79, more than the 2.584 the garage needs. Over the porch, 2.50 + 0.15 − 0.16 − 0.15 for a beam = 2.34 stays clear.

**Upper windows.** Use two joined 0.80 × 1.35 m casements over the garage and one over the front door, all with 0.85 sills. The rear has a 1.81 × 2.02 m patio slider below and two casements above. End walls get one casement per floor at mid-depth if the next building is at least 1.20 away. No window faces a party wall. A 1.80 × 1.20 m landing with steps joins the rear door to the ground.

### Court kit

- **Front.** The door centre is 1.10 from the left or right party line, and its rough opening runs from 0.55 to 1.65. Doors of neighbouring homes stand in mirrored pairs, so two front walks can meet. A 1.80 × 1.20 m slider sits midway between 1.85 and W − 0.30, with a 0.85 sill. It fits at the smallest W of 4.20.
- **Upper windows.** Two 1.40 × 1.20 m sliders with 0.95 sills are centred on the two halves of the width.
- **Plain form, the default.** Both walls have two full storeys under one gable that rises 1 in 3, the roof kit's default. Each door has a 1.20 × 1.20 stoop and a 0.80 deep canopy.
- **Swept form.** Use it only where a photograph shows it, as at Sandowne Drive. The rear plane rises 5 in 12 to the ridge at mid-depth. The front plane sweeps from the same ridge to an eave at S + 2.55, 1.20 in front of the wall. It covers a continuous porch 1.20 deep, with one 0.14 post at every party wall and at each end.
- **Bays.** In the swept form a 2.20 wide wall bay per home stands in the front slope, beside alternate party walls, so two bays join. The front door is on the other side of the home. The bay holds one 1.40 × 1.20 m slider, which leaves 0.23 on each side, above the shell's 0.20 strip. The bay's roof continues the 5 in 12 slope of the rear plane.
- **Rear.** A 1.81 × 2.02 m patio slider opens on a landing 1.80 wide, then a paved patio 3.00 deep and as wide as the home less 0.60. A path joins it to the carport.

For Sandowne, D is 11.53 and half is 5.765. The ridge is 5.482 + 5.765 × 0.4167 = 7.884 above S. The front slope is (7.884 − 2.55) ÷ (5.765 + 1.20) = 0.766, and it meets the wall plane at 7.884 − 5.765 × 0.766 = 3.469. The bay's window sill is at 2.741 + 0.95 = 3.691, so 0.22 remains for flashing. The bay positions come from one photograph and have low confidence.

**Carports.** Build one only where an outline or a photograph shows it. Each home owns one bay. A default double carport is 7.02 × 5.83 m and a single is 3.71 × 5.83 m, the common Sandowne sizes. It has 0.14 square posts at the corners and between bays, no walls, and one shed plane that falls 0.05 for each metre toward the lane, not the roof kit's 1 in 4. The lowest beam leaves 2.20 clear. The slope and clear height are chosen.

**Shared court.** Paving, lawn and lanes belong to their own items. Until those ship, draw 1.20 wide concrete walks from each door to one shared 1.50 wide path, 5.00 in front of the porch. These sizes are chosen. Leave a walk out where it would cross a mapped building or road.

### Draws and finishes

Every draw is the material library's `hash('freehold-row-townhouses', key, purpose) % 100`. The home key is the city and civic address, such as `kitchener:63 SORRENTO ST` or `waterloo:285 SANDOWNE DR 29`. The row key is that of its lowest home number.

By row, `brick` in the garage kit gives 0–59 red `#994F39` or 60–99 buff `#C49C62`. `siding` in the court kit from 1970 gives 0–39 wood boards with battens, 40–69 wood clapboard or 70–99 aluminium. An even `gable` puts the front gable on the left home of each pair, an odd one on the right.

Court rows have brown-red brick below and siding above. Garage rows have brick on the ground floor front, returning 0.60 around each end, and 101.6 mm vinyl elsewhere. Vinyl swatches follow the palette's dating rule. Court rows from the 1960s use the palette's own choice for their year. All shares are chosen. A reported finish always wins, so Sandowne is aluminium and Sorrento is buff with cream vinyl.

### Variation between homes

These draws are made for each home:

- `door`: paint floor(draw ÷ 20), where 0 is `#75503a`, 1 `#384447`, 2 `#733930`, 3 `#344b57` and 4 `#404d3c`.
- `clutter-count`: 0–19 none, 20–49 one, 50–74 two, 75–89 three, 90–99 four.
- `clutter/0` to `clutter/3`: the kind of each object, from the table below.
- `blind/ground-front`, `blind/upper-0`, `blind/upper-1`: 0–34 open, 35–64 half down, 65–79 tilted, 80–99 closed.

The paints come from the door family. Settle doors along the row in address order. If the two previous homes ended with the same paint as this one, use the next paint, so three alike never stand together. Garage doors are white unless observed. A home without a ground-floor front window ignores that blind draw. Blinds are a first state, which a later room feature may replace.

| Object | Share | Length, width |
|---|---:|---|
| Planters | 18 | 0.40, 0.40 |
| Folding lawn chair | 12 | 0.65, 0.65 |
| Bistro set | 8 | 1.10, 0.60 |
| Bench | 8 | 1.20, 0.45 |
| Boot tray | 10 | 0.75, 0.35 |
| Broom | 7 | 0.30, 0.10 |
| Snow shovel | 8 | 0.45, 0.15 |
| Blue box | 10 | 0.50, 0.40 |
| Bicycle | 6 | 1.75, 0.60 |
| Stroller | 4 | 0.90, 0.60 |
| Cooler | 3 | 0.60, 0.35 |
| Garden gnome | 3 | 0.20, 0.20 |
| Hockey sticks | 3 | 0.40, 0.20 |

Draws take the objects in table order. The lawn chair, bistro set and cooler show from 1 May to 31 October, the shovel from 1 November to 15 April, and the rest all year. Planters are empty from 1 November to 30 April. Shares, sizes and dates are chosen. The same object may occur twice.

Place clutter only in the **side zone**, away from the door and steps. In the garage kit it starts 1.27 from the garage wall and ends 0.10 before the far party line, so its width is the fitted recess − 1.37. Its length is the porch depth − 0.10. In the court kit's swept form it is 4.00 long and 1.10 wide. In the plain form it is a concrete pad on the ground, 2.00 long and 0.70 wide, under the front window beside the stoop. Take objects in draw order. Put the long side along the zone and leave 0.10 after each. If an object does not fit the space left, leave it out, report `noRoom` and try the next. An object out of season keeps its place empty.

## States and edge cases

- **Loading.** A row is `planned`, `staging`, `ready`, `failed` or `removed`. It publishes as one unit, because its homes share walls and a roof. This item's streaming `stage` only plans, because travel waits for every provider's `stage`. Loading starts after `publish`, and the old buildings stay visible until every part is staged. `ExteriorDoors.bind` loads for up to 18 s and shows its doors itself, so call it last and wait for its `ready` promise. When that resolves, hide the old drawing and barriers and show the row in the same task. If it rejects, release the doors and keep the old buildings. A failed first bind sends no `failed` notice.
- **Row on a page edge.** The page with the lowest home number owns the row. Other pages hold the same record, so it is drawn once and released when all are gone.
- **Failure.** Catch each row's failure inside this item. An error that leaves `stage` fails the whole area for every feature, one in `setup` stops the game and map, and one in `update` stops this item and everything that requires it. Restore the old buildings, report the row, home, stage and reason once, and leave other rows alone. A failed wall, roof, garage, porch or door fails the row. A failed carport, canopy or clutter object is left out and reported.
- **Late results.** Each load has a generation number. A result from an older or cancelled generation is released and never shown.
- **Restart.** Nothing visual is saved. Door, blind and damage changes are saved by their owners under stable part keys. Clutter comes from the draw again.
- **Missing rooms.** Until rooms are ready, bind all outside doors as `ready: true, locked: true`. Windows show the closed-room view with the drawn blind.
- **Missing ground.** Do not publish without confirmed ground at every porch, garage and carport post. If the ground changes, plan again and swap when nobody stands on the porch.
- **Player or car in the way.** If one overlaps a new wall, porch or post, delay the whole row until the space is clear. Nothing pushes the player.
- **Party walls.** Each is built once, 0.20 thick, by the home with the smaller stable key. If only one side of a real row can load, the shell keeps the wall closed and weathertight.
- **Player contact.** A body stops at walls, posts, railings and closed doors. Steps and porches use the floor hook below. Give each open side a `Bounds.line` barrier topped at its floor. An unowned `Bounds.box` could become a climbable ledge. Benches, bicycles and strollers block the player. Smaller objects do not, and they never stop a door.
- **Taking things.** This item does not call the inventory service, so clutter cannot be picked up and shows no prompt. A later item that changes this must register the objects by their stable keys and hide the porch copies.
- **Vehicle contact.** The damage model lowers a part from 100 to 0. Register brick, porch slabs and steps as `masonry`, and siding and posts as `wood`. A 0.14 post 2.20 high weighs 21.6 kg at a chosen 500 kg/m³. `registerPart` throws while damage events are being delivered, or when a saved part has another definition, so catch it for each row. Loose clutter of 1 to 15 kg goes to physics through `registerBody` on its first hit.
- **Lost support.** When a porch post reaches 0, the porch bay on each side of it, up to the wall, breaks in this item's next update. When a carport post reaches 0, the carport roof breaks. The main roof and other homes stay. `applyBatch` rejects calls from its own listeners, so the listener queues the change and `update` sends it. Call `bindOwner` once for this producer, then use `next(producer)` and the part's current revision, read when sending.
- **Broken step.** Its floor polygon and walking route are removed in the next update.
- **Bad source rows.** A self-crossing ring, a repeated ID, two homes with one address or overlapping homes send the row to review with a reason.
- **Unusual shapes.** A home with outside wall on only one end, or two homes at one position, goes to `stacked-back-to-back-townhouses`.

## Interfaces

### Files

Put runtime code and `thing.ts` in `src/things/freehold-row-townhouses/`. Put the planner, Blender source, fixtures and checks in `tools/things/freehold-row-townhouses/`, and exports and the placement family in `public/assets/things/freehold-row-townhouses/`. Follow [feature modules](feature-modules.md), [placement data](placement-data.md) and the [asset pipeline](asset-pipeline.md).

### Provided

- `findRows(outlines, addresses)` runs in Node and returns rows, homes, cuts and review reasons. Input order does not change the bytes.
- `planRow(record, ground, evidence)` runs in Node and in the game. It returns an immutable plan with keys, kit, form, levels, geometry, openings, finishes, draws and the basis of each field, or a named refusal.
- `row(id)` and `home(key)` return the published plan and state, or null.
- `rowsIn(rect, signal)` returns a releasable list ordered by key. A cancelled call returns no partial list.
- `courtFor(rowId)` returns the shared walks, patios, carport bays and lane side. `community-and-cooperative-housing` uses it to add playgrounds and signs.
- `garageFor(key)` and `carportFor(key)` return the mouth line, clear width and height, floor height and owner home for driveways and parked cars.
- `clutterFor(key)` returns the object keys, kinds, places and reasons for anything left out. `porches-steps-and-stoops` may replace this item's objects through it.
- `onRow(listener)` reports `ready`, `changed`, `failed` and `removed`, replays the current state once and returns a remover. A listener that throws cannot stop another.
- `audit(city)` returns totals for planned, shown, unavailable, review and failed rows and homes, with every draw.

### Used

List only built items in `requires`, because a missing one stops the host and `ctx.get` reads only listed ones: the door family, classification, placement data, world streaming, level of detail, navigation, damage model, physics, game clock, performance budget, capture harness and material library. The date for seasonal clutter comes from the game clock's `now()`. The shell, roof, window and palette services have specs but no code. Reach them through one local adapter file with the same call shape. When one ships, the same change adds it to `requires` and replaces its adapter.

- [Building shell](building-shell-generator.md): send the whole row to `planShell` with explicit party lines, S values and garage levels, then use `stageShell`, `shell`, `applyShellState` and `onShell`. Exterior walls are 0.24 thick. Ask for no default windows on garages and party walls.
- [Roof kit](roof-kit.md): call `planRoof` once for each body, front gable, skirt, porch, rear bump and carport, with the slopes above, then `stageRoof`. Each home gets its own finish and damage range. Eaves overhang 0.294, garage eaves 0.173 and party walls 0.
- [Residential windows](residential-window-family.md): call `planWindow` and `stageWindow` with a named covering state for each front window.
- [Facade palettes](facade-material-palettes.md): call `resolveFacade` and `bindFacade` for brick, returns and siding with the row key as the seed owner, so the color runs through.
- [Exterior doors](exterior-door-family.md): call `ExteriorDoors.bind(owner, revision, records)` once per row, with a larger revision each time. Call `subscribe(key, fn)` with a new function for each door, because a shared one keeps only its last door. A sidelight home sends `sides: 1` and a trimmed width of 1.2204 m.
- [Classification](building-classification.md): read `get(id)` on loaded pages. This item's dated evidence goes to the offline build.
- [Level of detail](level-of-detail.md) selects models through `registerPart`. Every reduced level needs a `proof(view, part)` function and is used only when that passes. The service does not choose shadow forms, so this item does. [Navigation](navigation.md) takes walks and porches through `registerNetwork`. The [damage model](damage-model.md) receives parts through `registerPart`.
- [Neighbourhood variety](neighbourhood-variety-control.md), when built, receives the door result as an editable field and the hand, kit and outline as fixed fields.
- **Outdoor floor hook.** `registerFloor(owner, polygons)` is not in [physics](../../src/physics.ts) today, and `src/vietnam.ts` already uses the only `patioHeight` slot. If another item has added it, use it. Otherwise milestone 1 adds it to `Physics.height`, which the player controller reads, with the contract in [factory houses](house-factory-worker-houses.md). It returns a remover, throws on a duplicate owner, returns the highest surface within 0.31 m above the feet, and changes nothing when empty. Navigation's `clear` reads `phys.plan.floor` only, so it must read the hook too.

Milestone 1 saves the six Sorrento outlines, milestone 2 the Sandowne row and carports, and milestone 6 the full extracts, each with source, licence, date and digest. The game never asks a city server. Request `outSR=26917` and convert with no datum shift, because `outSR=4326` moves outlines by about 1 m. A check passed with an adapter says so and runs again with the real service. The live map changes only when all four real services are present.

### Existing code

Keep `homeEntries`, `homeDoor`, `homeFacade`, `clearSpans`, `addressPlate`, `citySkin`, `cityOutline` and `pitchedRoof`, because other houses and the tools `city-access`, `city-address`, `city-profiles`, `world/band` and `world/restore-bays` use them. Delete nothing. `homeDoor` already picks one of the same five paints from the building ID, so an adopted row changes color. Use `addressPlate` for house numbers until `house-numbers-and-mailboxes` ships. When an installed row is adopted, exclude its building IDs here:

- The candidate loop in `update` in [buildings](../../src/buildings.ts), and clear their entries in `live`. Removing an entry alone fails, because the next `update` makes it again.
- The roof loop in the [flight view](../../src/aerial.ts). Its merged mesh is built once, so mask the triangles or rebuild it. Its random sequence advances only for blocks of 10 m or more without a stored form or roof. Preserve that sequence for all other buildings.
- The wall barriers. Set `breached` and mask each physics face with `replaceWorld(faceId(…))`, as the [damage model](../../src/things/damage-model/world.ts) does. `replaceWorld` throws if a face is already masked, for example by damage, so share one mask. Do it again when [world streaming](../../src/things/world-streaming/local.ts) reloads a page.
- The [skyline](../../src/city-skyline.ts), which draws a building of 12 m or more whenever it is not in `live`. Clearing an adopted row that high would show its old outline.

Rebuild the door paths made by `tools/city-access.mjs` for adopted rows. Preserve the results of `tests/exterior-signs.test.mjs`, `tests/city.test.mjs`, `tests/city-survey.test.mjs`, `tests/west-villas.test.mjs`, `tests/world-view-build.test.mjs`, `tests/home-life.test.mjs`, `tests/yard-life.test.mjs` and `tests/albert-392.test.mjs`.

## Coverage

**Kitchener.** Of 7,392 townhouse outlines, 7,204 are active: 6,034 single homes, counted above, and 1,170 whole rows. The whole rows need an address extract, which has not been downloaded, so milestone 6 reports each as planned or reviewed. The nearest single-home row, 50 to 56 Westwood Drive, is about 3.0 km from the map centre, and the walking limit is about 1.3 km. All planned Kitchener rows are therefore `unavailable` until the map reaches them.

**Waterloo.** The outlines give 898 rows with 5,173 addressed homes, of which 734 rows and 4,091 homes are in rows of four to eight. Date each row with the city's [imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer).

1. Absent in layer 24 (1993) and present in layer 23 (2000), or absent in 2000 and present in layer 44 (2026): the garage kit.
2. Present in 1993 but absent in layer 25 (1966): the court kit when a photograph or the aerial shows no attached garage. Otherwise review.
3. Present in 1966: review, unless a dated source gives 1960 or later.

Record the layers, person, date and result. Work outward from the installed map.

**Installed map.** It has 126 records of type `row`, of which 78 are candidates: 11 at Westcourt Place, 2 on Euclid Avenue, 4 at 86 to 92 McDougall Road, 170098028 on Old Post Road, 28 around State Street (751196897 to 751196924) and 32 at 250 Keats Way (837001084 to 837001130). Six State Street records stand in groups of two and go to review with `semi-detached-houses`. The other 72 must each be shown or have a named refusal. Euclid record 243697059 lies beyond the walking limit, so check it from its record only. The 48 that are not candidates are 13 Garden Villas at 139 Father David Bauer Drive, which have their own model, 8 four-unit buildings on Westmount Road North, 2 Columbia student blocks and 25 records with at most two address points. Garden Villas and the student blocks must not change.

### Test rows

Both rows move without turning, so their real angles remain. The lawn has no mapped building within 113.1 m of a corner and no tree within 32.7 m. Its ground lies between 10.03 and 10.22 m. The rows face each other across 21.3 m.

**Row A** is 285 Sandowne Drive, homes 29 to 34, Waterloo object 27394. Its centre is at (−764, −412), in metres east and south. It is 35.26 × 11.53 m, so each home is 5.877 wide. Its front faces (−0.5534, 0.8329) and 29 is on the left. The three double carports, objects 11978, 34508 and 23842, start 4.73 m behind the rear wall and serve 29 and 30, 31 and 32, and 33 and 34. Front ground runs from 10.036 at 29 to 10.212 at 34. The wanted floors differ by 0.176, so all share S = 10.512.

**Row B** is 59 to 69 Sorrento Street. Its axis is at (−783, −379). Its front faces (0.4070, −0.9134) and 59 is on the left. Lines are distances in front of the axis.

| Home | Building ID | W × D | Garage side | b, p | Garage line | Door-wall line | Rear line | Step-foot ground |
|---:|---:|---|---|---|---:|---:|---:|---:|
| 59 | 2121575 | 5.598 × 15.412 | right | 3.351, 2.158 | 8.19 | 6.03 | −7.22 | 10.141 |
| 61 | 2121576 | 5.498 × 15.793 | left | 3.352, 2.996 | 9.95 | 6.95 | −5.85 | 10.109 |
| 63 | 2121577 | 5.498 × 13.406 | right | 3.353, 1.270 | 7.56 | 6.29 | −5.85 | 10.078 |
| 65 | 2121578 | 5.498 × 13.406 | left | 3.350, 1.269 | 7.56 | 6.29 | −5.85 | 10.042 |
| 67 | 2121579 | 5.498 × 15.793 | right | 3.355, 2.996 | 9.95 | 6.95 | −5.85 | 10.040 |
| 69 | 2121580 | 5.595 × 15.412 | left | 3.348, 2.158 | 8.19 | 6.03 | −7.22 | 10.029 |

All share S = 10.141 + 0.60 = 10.741, within 0.001. These are the expected draws, computed with the material library's hash.

| Home | Door draw, paint | Clutter drawn | Blinds: ground, left, right |
|---|---|---|---|
| A 29 | 95, 4 | boot tray | open, closed, open |
| A 30 | 57, 2 | planters | half, open, half |
| A 31 | 68, 3 | bicycle, planters | half, half, open |
| A 32 | 79, 3 | blue box, broom, planters, gnome | tilted, closed, open |
| A 33 | 14, 0 | planters | half, closed, half |
| A 34 | 85, 4 | bicycle, shovel (hidden in October) | open, closed, open |
| B 59 | 61, 3 | bistro, planters, gnome, blue box (no room) | none, half, half |
| B 61 | 80, 4 | stroller, planters, boot tray, blue box (no room) | none, tilted, half |
| B 63 | 90, 4 | lawn chair, boot tray (no room) | none, half, half |
| B 65 | 88, 4 moved to 0 | boot tray, shovel (no room) | none, open, open |
| B 67 | 34, 1 | blue box | none, closed, tilted |
| B 69 | 8, 0 | bench, broom | none, open, open |

Row B has no ground-floor front window, so its first blind is `none`. The swept form of row A has one upper front window, which uses the left value.

## Art direction

The court row is long, low and dark, with deep shadow under the eave. The garage row is upright and pale, with dark window trim, white garage doors and white railings.

Use real geometry for battens, posts, railings, steps and garage panel edges near the player. Battens are 45 mm wide at 250 mm centres, as in the palette. Weathered wood is paler and rougher near the ground. Aluminium has small dents and chalking but no wood grain. Carport roofs have thin grey metal edges over wood beams. Clutter looks used, with no readable brand.

Make posts, railings, siding corners, gable vents, carport parts and the 13 clutter objects in a repeatable Blender script and export GLB files in metres. Never stretch a part. Mirror a home's layout, but not its bricks, handles or number plates.

The approved asset is the brick house window `bay` in the [art reference set](art-reference-set.md). It is not built, so use the asset pipeline's labelled bench calibration and report the comparison as pending. Later, compare through `referenceFor('freehold-row-townhouses', 'bay')`. Never use the listing photographs as textures.

### Detail and cost

Each home's own parts use 4,500 triangles at full detail (trim, joints, porch, steps, railing and landing 3,300, one carport bay 300, clutter 900), 900 at middle detail with merged trim and simple clutter, and 100 for the far closed form with baked openings.

In Kitchener's single-home outlines, a view 80 degrees wide from the street holds at most 26 homes within 28 m, 46 within 75 m and 155 within 250 m. The bench combines these peaks.

| Device | Full, middle, far homes | Far shadow forms | Triangles |
|---|---|---:|---|
| Laptop | 8, 38, 109 | 155 | 36,000 + 34,200 + 10,900 + 15,500 = 96,600 |
| Phone | 3, 20, 132 | 46 | 13,500 + 18,000 + 13,200 + 4,600 = 49,300 |

These fit the [performance budget](performance-budget.md)'s first shares of 100,000 and 50,000. The home counts are targets. At 720 lines and a 56 degree lens, one pixel covers 0.03 m at about 20 m and 0.10 m at about 68 m. For a home 16 m deep those distances equal limits of about 533 and 160 projected pixels in `registerPart`. Give each home its own `batch` name, because parts that share one and choose different levels fall back to full detail. Join homes in one opaque and one glass mesh per level. Three levels need 6 calls and shadows at most 2, so the total is 8, within the shares of 32 and 16.

All far forms share one 1,024 × 1,024 atlas with two compressed maps, 2,796,203 bytes with mipmaps. Other surfaces use the palette's textures. These limits are chosen and nothing has been timed. Doors, windows and roofs are charged to their own families. If the image comparison needs more full homes, keep them and ask for a larger share.

## Milestones

```json
[
  {
    "title": "Build one garage row that a player can walk up to",
    "goal": "On the test lawn, publish 59 to 69 Sorrento Street as one complete row, provide the outdoor floor hook and the capture adapter, and swap the row in and out safely."
  },
  {
    "title": "Build a 1970s court row with siding, patios and carports",
    "goal": "Publish 285 Sandowne Drive homes 29 to 34 opposite the first row, with the swept roof, siding, shared walks, patios and three double carports, and provide the plain court form."
  },
  {
    "title": "Fit rows of four to eight homes, two or three storeys and sloping lots",
    "goal": "Prove both kits at every size limit, with forward and flush garages, both hands, level steps along a row, surveyed heights and whole-row outlines divided by address."
  },
  {
    "title": "Give every home its own door color, blinds and porch clutter",
    "goal": "Deliver the seeded door paints, three-in-a-row rule, blind states, thirteen seasonal clutter objects and clear paths."
  },
  {
    "title": "Show both rows together at full speed and under damage",
    "goal": "Deliver matched detail levels, porch and carport damage, late-load recovery and measured calls and triangles for the densest group of 155 homes."
  },
  {
    "title": "Cover both cities and replace the installed rows that qualify",
    "goal": "Plan or explain every Kitchener townhouse outline and Waterloo row, publish or refuse with a reason each of the 78 installed candidates, starting with 170 to 178 Westcourt Place, and leave all other buildings unchanged."
  }
]
```

## Acceptance checks

### Common setup

These cases were traced in code and map data, not run. Milestone 1 supplies `tools/things/freehold-row-townhouses/check.mjs --case N --out DIR`, which runs [capture harness](capture-harness.md) cases.

Every case uses `version: 1`, `device: desktop`, `viewport: [1440, 900]`, `when: 2026-10-06T13:00:00-04:00`, `sky: Clear` and `seed: 37` unless a check says otherwise. `ticks` is 120 with one still per camera at the last tick. Checks 3, 6, 15 and 16 use 720, 720, 1,680 and 1,200 with `video` on. `wait` holds `game`, `fonts`, `terrain`, `pose` and `freehold-row-townhouses/settled`, and a gate fails after 90 seconds. `pose` is `[east, south, yaw, pitch]` with pitch 0.08. Yaw 0 faces north, positive yaw turns west and positive pitch looks down. A wide view is a second camera `{type: fixed, at: [east, height, south], angles: [yaw, pitch]}` with a 56 degree lens.

Milestone 1 registers a capture adapter with `registerCapture('freehold-row-townhouses', …)`. Its `prepare` accepts `rows` (`none`, `A`, `B` or `both`), `homes`, `force`, `ground`, `failAt`, `holdAt`, `damage`, `reload`, `off` and `detail`. `homes` is 4, 6 or 8 and works on row B. Four keeps 59 to 65. Eight repeats 63 and 65 after 65 as numbers 163 and 165 with their own test keys, so that they are not refused as duplicates, and moves 67 and 69 right by 10.996 m. `force` can set the storeys, form, siding, garage, gable and any draw. `damage` and `reload` are lists of actions with ticks, which `observe(tick)` starts, because the host's `frame.tick` is not the harness tick. `off` keeps the item registered but publishes nothing. An unknown field is an error. Register only when `'__take' in window`. `settled` opens when each requested row is ready, failed, held or waiting for the player to leave. While the harness settles, no feature `update` runs and no `setTimeout` fires, so it must depend on promises only. `observe` returns the player's position, row states, plans, measured parts and events. Inputs start at tick 60, at 60 ticks per second. Walking speed is 1.93 m/s.

Ground values are interpolated from the map's grid. If the recorded ground differs, add the relative heights to it. The tolerance is 0.01 m unless a check says otherwise. Correct a blocked pose before judging.

1. Milestone 1, normal view. Load row B with the `gable` draw forced to 0. Stand at −773.99 m east, −398.59 m south, yaw 2.7224, 14 m in front of the wall between 63 and 65. With `rows: none` see open lawn. With `rows: B` see the garage doors of 63 and 65 side by side, a recessed front door on each outer side, buff brick, cream siding, a skirt roof, a wide gable over the pair and a smaller gable over 63. Require S = 10.741, porch 10.591, skirt eave 13.241, upper floor 13.482 and wall top 16.223 m. The body runs from line 6.03 to −5.85, so half is 5.94 and the ridge is 16.223 + 5.94 × 5 ÷ 12 = 18.698 m. The pair gable is 6.78 wide with its top at 18.483 m, 0.215 below the ridge. The small gable rises 1.130 m.

2. Milestone 1, wide views. Keep the player from check 1. Put one camera at (−752.52, 26, −398.26), yaw 2.0849, pitch 0.3692, and one behind at (−809.63, 24, −353.64), yaw −0.8828, pitch 0.3379. See one unbroken ridge, three pair gables and six homes. The rear shows six patio doors with landings and one-storey bumps 1.37 m deep at 59 and 69 only. The row must be 33.19 m long within 0.02 m, with exactly five party walls and no gap or overlap between them.

3. Milestone 1, porch walk. Stand at −774.67 m east, −386.85 m south, yaw 2.7224, on the door line of 63. Hold `KeyW` from tick 60 to 300, enough for 7.72 m. The door wall is 10.56 − 6.29 = 4.27 m away and the player's body has a 0.29 m radius, so the player stops 3.98 m from the start plus the distance the closed leaf stands behind the wall face. The feet rise 10.591 − 10.078 = 0.513 m in three rises of 0.171 m, with no jump and no fall event. Hold `KeyS` from tick 330 to 570 and require a return to the ground. In a second case start at −776.96 m east, −387.87 m south, 3 m before the garage, hold `KeyW`, and require its closed door to stop the player. The number of porch rises for 59 to 69 is 3, 3, 3, 4, 4 and 4.

4. Milestone 1, edge cases. Use `failAt` at each of the shell, roof, window, door, finish, porch and publish stages, one case each. Raise each error in this item's own code, and the door error before calling `bind`, whose timed retry never fires while the harness settles. Do not remove a file, because the harness aborts on a failed request. Each run reports one `failed` row, no `ready` and no visible part. Unload row B with a `reload` action and require open lawn with no barrier, floor polygon, door or listener left. In a Node test with `tests/world.mjs`, record 1,000 calls to `Physics.height` around the site before adding the hook, and require the same values afterwards with nothing registered.

5. Milestone 2, normal view. Load row A. Stand at −766.49 m east, −392.33 m south, yaw −0.5864, 12 m in front of 33. See dark brick, brown vertical siding, a roof sweeping down over a continuous porch, joined bays and a shared path. Require S = 10.512, porch 10.362, eave 13.062, wall top 15.994 and ridge 18.396 m. Joined bays are centred 5.877 m on each side of the row's middle, half bays stand at both ends, and seven porch posts stand on the party lines and ends. Force `siding` to wood boards and then wood clapboard, and see vertical and horizontal boards with the same shape.

6. Milestone 2, carport and wide views. Keep the player from check 5. Put one camera at (−797.26, 26, −398.08), yaw −1.1745, pitch 0.3461, and one behind at (−725.75, 22, −429.81), yaw 1.8529, pitch 0.3124. The rear camera sees six patios and three carports, each serving two homes, with no wall or garage door. In a second case stand at −748.36 m east, −432.83 m south, yaw 2.5551, and hold `KeyW` from tick 60 to 420, a path of 11.58 m. The player walks into the bay of 32 in the middle carport, between its posts, with at least 2.20 m clear, and no event reports a fall or a blocked step. The three carports are 7.60 × 6.11, 7.15 × 6.13 and 7.30 × 6.18 m within 0.05 m.

7. Milestone 2, edge case. Force the plain form on row A. Both walls then have two storeys, the roof rises 5.765 ÷ 3 = 1.922 m to 10.512 + 5.482 + 1.922 = 17.916 m, and each home has a stoop and canopy. No bay or continuous porch remains. Remove the carport records and require the row to be `ready` with `carport: none`.

8. Milestone 3, normal view of a longer row. At check 1's pose load row B with `homes: 4`, then `homes: 8`. Four homes have two pair gables and three party walls. Eight have four gables and seven party walls, and the row is 44.19 m long within 0.02 m. In both, 63 and 65 keep their positions. Every home has one garage, one front door and one number. Then force the garage to flush. The garage doors stand on the front line and each front door is set back 1.20 m under the upper floor.

9. Milestone 3, wide view of three storeys. Load row B with `homes: 8` and force three storeys. Use both cameras of check 2. See one more row of windows in every home. The wall top is 10.741 + 8.223 = 18.964 m and the ridge 18.964 + 2.475 = 21.439 m. The skirt eave, porch and garage do not move. Then force three storeys on 63 and 65 only, and require the main roof to split at the walls between 61 and 63 and after 65, with no open triangle.

10. Milestone 3, limits, in the planner. Years 1959, 1960, 1989 and 1990 give review, court, court and garage. Widths of 4.19, 4.20, 9.60 and 9.61 m in 1975 give review, plan, plan and review. A width of 5.00 m in 2005 gives review and 5.01 m a plan. A forward block with b of 3.24, 3.25, 4.60 and 4.61 m gives flush, forward, forward and flush. A b of 3.25 m becomes 3.39 m. Fitted recesses of 1.62, 1.919, 1.92, 2.319, 2.32, 2.619 and 2.62 m give door only, door only, sidelight, sidelight, 0.50 m casement, 0.50 m casement and 0.80 m casement. A skirt run of 5.64 m is accepted and 5.65 m goes to review, because 0.941 ÷ 5.65 = 0.1665 is below 1 in 6. Groups of 2, 3, 4, 8 and 9 give review, plan, plan, plan and plan.

11. Milestone 3, slopes and division, in the planner. Give row B ground that falls evenly by 0.05 m for each home. The wanted floors span 0.25 m, so all share one S. At 0.07 m per home the first five span 0.28 m and the sixth would make it 0.35 m, so the sixth starts a new section. For Y − G of 1.00 and 1.01 m require a plan with S = G + 1.45 and a review. Divide record 155037272, which is 31.26 m long. Its five address points lie at 4.66, 11.48, 16.90, 22.15 and 29.59 m, and each of the five 6.252 m parts holds exactly one. Move the point at 11.48 to 5.00 m and require review. For the Sandowne row require six parts of 5.877 m.

12. Milestone 4, normal view of a varied row. Load both rows and stand at check 5's pose, then at check 1's pose. Require the door paints, blinds and clutter in the Coverage table exactly, including paint 0 at 65, because 61 and 63 both have 4. The brick, siding and roof do not change at any party wall. Every object rests on its porch or pad within 0.01 m, and none crosses a party line.

13. Milestone 4, wide view and return visit. Use the front cameras of checks 2 and 6. Require 26 clutter objects drawn, 21 placed and visible in October, 1 placed but hidden by season, and 4 without room. Unload both rows, load them in the opposite order, and require the same plan bytes. Remove 30 from the input and require no change in the draws of the other five homes, although their settled paints may follow the neighbour rule.

14. Milestone 4, edge cases. In the planner require draws from 0 to 99 only, the clutter counts 0, 1, 1, 2, 2, 3, 3, 4 and 4 for draws 19, 20, 49, 50, 74, 75, 89, 90 and 99, and the four blind states changing at 35, 65 and 80. Force four bicycles on every home. Each porch in row A places two, because 2 × 1.75 + 0.10 = 3.60 m fits 4.00 m. Row B's porches at 59, 61, 67 and 69 place one, and those at 63 and 65 none. Then repeat check 3's walk and require the same path, because the 0.90 m way to the door stays clear. With `when: 2026-01-15T13:00:00-05:00` at check 5's pose require the shovel at 34 to appear and no lawn chair or bistro set anywhere.

15. Milestone 5, street walk. Load both rows. Stand at −757.21 m east, −382.83 m south, yaw 1.1516, looking along the space between them. Hold `KeyW` from tick 60 to 1428. The path is 22.8 × 1.93 = 44.0 m long and ends near (−797.40, −400.74), about 4 m in front of the most forward garage. See the garage row on the left and the court row on the right. Require no missing or doubled part and no visible change of model. Repeat both wide cameras of check 2 with both rows, then repeat one with `sky: Rain` and require the same parts.

16. Milestone 5, damage and late loads. At check 5's pose send the porch post between 32 and 33 one contact of dose 100 at tick 60. The porch bays beside it break in the next update, and the bays, main roof and other homes stay. At tick 120 do the same to a corner post of the middle carport, seen through check 6's rear camera because the row hides it from the player, and require only that carport's roof to break. From tick 180 send the first porch step of 34 contacts of dose 200, one per tick. Masonry loses at most 50 per contact, so at least two are needed. One update after it reaches 0, its floor polygon is gone and its route closed. In another case use `holdAt` for the window stage and `reload` to cancel the page at tick 60, load it at 120 and release the old result at 180. `holdAt` holds finished models in memory, so no open request is cancelled, which would abort the harness. Only the newer generation may appear. In a third case load row B while the player stands on the planned porch of 63, at (−776.11, −383.59), yaw 2.7224. Hold `KeyS` from tick 60 to 300 and require publication only after the player has left the footprint.

17. Milestone 5, detail comparison. At the poses of checks 1, 2, 5, 6 and 15, compare full detail with each reduced level at the distance where the game selects it. The service selects only for the player camera, so set the level with `detail` for fixed cameras. Freeze light, weather, people and exposure. If the service never selects a level there, report it as unproven, not passed. Require the same object mask and a maximum difference of 1 out of 255 in each color channel, where a test difference of 2 fails. Then load only row B and use fixed cameras 1.70 m above the ground, every 10 m from 10 to 120 m from the wall between 63 and 65 along check 1's line, with yaw 2.7224. If a switch fails, keep the fuller model.

18. Milestone 5, performance. The builder's Apple silicon Mac mini decides this check. In a private bench without collision, place 155 homes made from copies of both rows, with 26 within 28 m and 46 within 75 m of the camera. Use views of 1,280 × 720 and, for the phone, 844 × 390. This family's parts, shadows included, use at most 8 calls and 96,600 triangles on the laptop setting, and 8 and 49,300 on the phone setting. Report doors, windows and roofs separately. At check 15's start require whole-scene totals of at most 1,500 calls and 5,000,000 triangles on the laptop setting and 1,200 and 4,000,000 on the phone setting, or 1.2 times the measured baseline if smaller. The capture harness cannot measure frame time, so milestone 5 adds `measure.mjs`, modelled on `tools/things/night-light-rendering/measure.mjs`, and records the baseline before the family loads. Report the Mac's frame times without a limit. The limits of 20 ms at the 95th percentile and 50 ms maximum on the reference laptop, and 35 and 70 ms on the phone, stay unproven until measured there. Unload and require no remaining row, listener or private buffer.

19. Milestone 6, whole-city audit. On the frozen Kitchener extract require every total under "Which homes qualify". Require a result for all 1,170 whole-row outlines and unique home keys. For Waterloo require one result for each of the 898 rows, and no planned row without its layers, person and date. Give the planner copies of one row first present in 2000, 2026, 1993 with no photograph, and 1966. Require a plan, a plan, review and review.

20. Milestone 6, normal and wide views on the real map. This check waits until the shell, roof, window and palette services exist. Stand at 69.67 m east, 735.41 m south, yaw 1.2208, 12 m in front of 170 to 178 Westcourt Place, record 155037272. The wide camera is at (86, 20, 752), yaw 0.9601, pitch 0.4346. See five homes in the plain court form with pale brick, no garage and no carport. With G near 0.053 m, S is 0.353 m. The surveyed wall top is 0.07 + 7.19 − 1.78 = 5.48 m, so each storey is (5.48 − 0.353) ÷ 2 = 2.564 m, inside the accepted range, and the ridge stays at 7.26 m. The door paints from 170 to 178 are 2, 3, 1, 1 and 4. The old building is gone in both the street and flight views. Repeat at record 155037253, from 159.18 m east, 846.41 m south, yaw −1.1625, 12 m from its west side, where the mapped steps and walks reach its doors. The highest front ground is about −0.24 m, so S is 0.06 m. The wall top is −0.20 + 9.64 − 2.12 = 7.32 m and each of three storeys is 2.42 m, just inside the range. If the photographs show attached garages, a named refusal passes instead. Every one of the 78 candidates is `ready` or has a named reason.

21. Milestone 6, buildings that must not change. Stand at 198.19 m east, 782.17 m south, yaw 2.1175, 9 m in front of record 155037262, which is not a candidate. The wide camera is at (214, 20, 772), yaw 2.1354, pitch 0.4233. Mask any adopted neighbour, compare the images with the adapter's `off` false and true, and require a maximum difference of 0 and identical collision. Do the same at 246.28 m east, −244.24 m south, yaw −1.15, beside University Shops Plaza. At check 1's pose the live build must show open lawn, which proves that the test rows stay out of the game.

## Out of scope

- Other house types: `semi-detached-houses`, `stacked-back-to-back-townhouses`, `duplex-triplex-conversions` and, for Columbia student blocks, `residence-suites-and-townhouses`.
- Co-op playgrounds, signs and community rooms: `community-and-cooperative-housing`.
- Finished porches, decks and curtains: `porches-steps-and-stoops`, `decks-patios-and-pergolas`, `soft-furnishings`.
- Other garages and their contents: `garden-sheds-and-outbuildings`, `detached-garages`, `garage-and-workshop-interiors`.
- Grounds: `private-roads-and-laneways`, `residential-driveways`, `residential-hardscape`, `residential-lawns`, `residential-lot-layout`, `yard-fences-and-gates`.
- Lamps, mailboxes, lighted windows and parked cars: `house-exterior-services`, `house-numbers-and-mailboxes`, `residential-night-lighting`, `parked-vehicles`.
- Decorations, wear and rooms: `seasonal-home-decorations`, `property-condition-and-wear`, `interior-layout-generator`.
- Fitting real fronts, and variety between streets: `per-house-facade-fitting`, `neighbourhood-variety-control`.
- The Kitchener map area itself.
