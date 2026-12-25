# 1980s and 1990s suburban two-storeys

## Summary

This item supplies the builder houses that fill the outer neighbourhoods of Kitchener and Waterloo. They have two storeys, a brick front, vinyl sides, a garage that stands forward of the front door, a small concrete porch and often an arched window above the garage. The family turns each dated city outline into a complete kit for the shell, windows, doors, roof and finishes. Two houses share a floor plan only when their real outlines match, directly or mirrored, so the game never repeats a plan more often than the real street does. Kitchener's data gives 6,648 usable houses, of which 3,139 are planned automatically and 3,509 go to review. Waterloo's data has almost no building years, so its houses wait for dated evidence. No dated candidate is on the installed map, so the first four milestones use 16 real houses from Julia Crescent, moved to an open lawn in the test build only.

## References

All web sources were read on 23 December 2026.

- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), City of Kitchener. It gives an outline, year, storeys, use and address for every building. Take identity, position, size, spacing, date and repetition. It has no cladding, garage or roof field. Of the 13,109 rows used here, 13,057 years are marked as estimates and 12,953 outlines come from 2009 aerial photographs.
- [22 Julia Crescent, Kitchener](https://www.wattyway.ca/properties/kitchener/22-julia-crescent/), a sale listing for a house built in 1996 with a double garage. I looked at its [front photograph](https://www.wattyway.ca/images/l276/006-imagesaug25-186.jpg) and an [oblique view from the air](https://www.wattyway.ca/images/l276/047-imagesaug25sky-102.jpg). They show a one-storey red brick garage with a low gable and a white sectional door. A white vinyl upper storey is set back behind it, under a cross gable with an arched three-part window, and a raised concrete porch with about three steps sits beside the garage. The garage door measures 228 by 100 pixels, a ratio of 2.28, which matches a 16 by 7 foot door at 2.286. The garage gable rises 68 pixels over 159, or 0.43. All three legible neighbours have a projecting garage and two have an arched upper window. This is the main visual reference.
- [Kitchener 2024 aerial, Julia Crescent](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2024_Aerial_Imagery/MapServer/export?bbox=541000.39,4806223.80,541120.39,4806343.80&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&f=image). It shows hip roofs on the main bodies, hips or gables on the garages, brown and grey shingles, and driveways that end at the forward block of houses 30, 31, 35 and 39. Take the roof forms, and the forward block as the sign of a garage.
- [Waterloo 2026 aerial, Clairbrook Crescent](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export?bbox=535347.7,4812603.4,535467.7,4812723.4&bboxSR=26917&imageSR=26917&size=1200,1200&format=jpg&layers=show:44&f=image). It shows that the same garage-forward houses exist in Waterloo, with gable and hip roofs around a curved street.
- [416 Clairbrook Crescent, Waterloo](https://waterloo.listing.ca/416-clairbrook-crescent.X13716584.htm), listed 18 September 2026. It records two storeys, "Vinyl Siding, Brick Veneer", a double garage and a 60 by 110 foot lot. It states no building year. Take the materials.
- [Waterloo residential neighbourhoods survey](https://www.waterloo.ca/media/ufkfyww4/2-residential-neighbourhoods.pdf), City of Waterloo. It says Colonial Acres grew through the end of the 1980s with "curvilinear streets and cul-de-sacs". Take the street form.
- [If streets could talk: Beechwood](https://www.communityedition.ca/if-streets-could-talk-beechwood/), The Community Edition. It says Upper and West Beechwood were developed by the late 1990s. Take these as Waterloo search areas.
- [Waterloo building footprints](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3) hold 38,276 rows. Only 44 have a building year and none of those is from 1981 to 2000. Take outlines, but no dates.

The wishlist gives 23,150 Kitchener and 16,025 Waterloo homes from 1981 to 2000. Those census figures count every kind of home and were not read again, because the Statistics Canada service could not be reached.

## Player experience

The player follows a curving street. Wide pale driveways lead to double garage doors, and each front door sits back beside its garage under a small porch roof. The fronts are red or buff brick. Between two houses the brick stops a short way around the corner, where pale vinyl siding takes over. Some houses have a broad arched window above the garage.

After a few minutes one house looks familiar. It is an earlier house turned around, with the garage on the other side and a different gable. That happens about as often as on the real street.

Good results look like this:

- The garage is clearly in front of the door, and its roof stops below the upper windows.
- The porch, steps and door line up, and the player can walk up without jumping.
- On mirrored houses the door, garage, windows and porch all change sides together.
- Houses follow the curve at their surveyed positions and angles.

Bad results look like this:

- Every house has the same front, or every second house is a copy.
- An arched window appears on every house, or the garage roof cuts through a window.
- Brick ends in a flat painted edge at the corner.
- A house changes shape or color as the player walks toward it.

## Behaviour and numbers

All lengths are metres. **W** is the outline's width along the street and **D** is its depth. The **block** is the part of the outline that stands forward on one side, **b** is its width and **p** is how far it projects. The **recess** is W − b. **G** is the finished ground at the foot of the porch steps, **Y** is the finished driveway height at the garage door and **S** is the ground floor. An observed or measured value always replaces a rule below.

### Which houses qualify

An offline row is a candidate when its city outline is active, residential, in the use group `SINGLE/SEMI/DUPLEX`, has `OCCUPANCY_TYPE` equal to `RESIDENTIAL SINGLE`, has `STORIES` 2, has a year from 1981 through 2000 and can be matched to its named street within 80 m. Years 1980 and 2001 fail. Semi-detached and one-storey rows belong to other items.

Align the outline so that the wall facing the street is the front. Read the foremost wall in 40 equal columns. A block exists when the columns within 0.60 m of the front form one run that touches exactly one side. The block's edge is then found exactly between two columns by halving the gap 30 times. The projection p is the median setback of the remaining columns.

Apply these tests in order. The first failure decides the review reason.

| Order | Test | Reason for the limit | Rows sent to review |
|---:|---|---|---:|
| 1 | Area from 60 to 260 m² and W at most 16.00 | Chosen. It removes sheds and joined or unusual houses. | 647 |
| 2 | One block on one side, p at least 0.60 | Chosen. A smaller step does not prove a garage. | 1,915 |
| 3 | b at least 3.53 | 2.7432 + 2 × 0.152 + 2 × 0.24 = 3.527, the narrowest wall for a stock single door | 70 |
| 4 | b at most 8.00 | Chosen. A wider block probably contains a room as well. | 527 |
| 5 | Recess at least 1.56 | The smallest door layout below | 350 |

The review total is 647 + 1,915 + 70 + 527 + 350 = 3,509, and 6,648 − 3,509 = 3,139 rows are planned. The block is assumed to be a garage, `inferred` with low confidence, because the outline has no garage field. A review row can be adopted when a dated driveway, photograph or facade fit shows its garage.

| Planned rows | Count | W, 5th / middle / 95th percentile | D | b | p | Recess |
|---|---:|---|---|---|---|---|
| Double door, b at least 5.67 | 1,993 | 8.59/12.11/14.94 | 12.02/16.22/19.73 | 5.86/6.80/7.69 | 1.05/3.71/6.42 | 2.11/5.33/7.74 |
| Single door | 1,146 | 6.60/7.70/12.58 | 11.98/14.83/18.51 | 3.77/4.52/5.55 | 0.85/2.71/6.18 | 1.81/3.18/7.93 |

The garage is on the left, seen from the street, in 1,432 rows and on the right in 1,707. A double door needs 4.8768 + 2 × 0.152 + 2 × 0.24 = 5.661 m, rounded up to 5.67.

### Plans and repetition

Repetition follows the outlines and nothing else.

1. On each named street, take all candidates, not only the planned ones, in ascending `BUILDINGID`.
2. Draw each outline on a grid of 0.25 m squares, 25 m wide and 30 m deep, with the front wall on the top edge and the outline centred sideways.
3. Compare the house with the first member of each existing plan class. Skip the comparison if W differs by more than 1.20 m or D by more than 1.60 m.
4. The match is the shared area divided by the combined area. Compute it directly and with one outline mirrored. The house joins the first class with a match of at least 0.93. Otherwise it starts a new class.
5. The higher of the two values says whether the house is mirrored. A tie counts as not mirrored.

The 0.93 limit is chosen. It allows about the error of tracing the same house twice from the air. For pairs of same-side neighbours the share that match is 16.0% at 0.90, 8.2% at 0.93 and 4.5% at 0.95, so it must not be loosened to get more copies.

A class shares one floor plan, opening order and room arrangement. Each house keeps its own outline, position and angle. The hand always comes from the outline and is never drawn at random. Houses in different classes must not receive the same plan identity.

The game must reproduce these numbers from the 6,648 candidates.

| Measure | Result |
|---|---|
| Plan classes | 5,289, of which 4,552 have one house, 480 two, 115 three, 47 four, 38 five, 27 six, 14 seven, 7 eight, 4 nine, and 5 ten or more |
| Largest class | 15 houses on Northmanor Crescent, 9 of them mirrored |
| Houses that share a plan | 2,096, of which 489 are mirrored from the first member |
| Same-side neighbours with one plan | 353 of 4,970, or 7.10%: 230 the same way round and 123 mirrored |
| Longest run of one plan | 5 houses, three times in the whole city |
| Most copies of a plan in ten same-side houses | 1 in 193 groups, 2 in 469, 3 in 246, 4 in 104, 5 in 37, 6 in 14, 7 in 7. The largest is 7. |

Neighbours here are adjacent in address order on one side of a street, with numbers at most 8 apart. The ten-house groups span at most 40 numbers. The 7.10% is below the 8.2% above because a class compares each house with its first member only. Neighbouring garages are on opposite sides in 1,187 of 2,482 pairs, or 47.8%, so there is no strict mirrored pattern.

### Levels

| Level | Height | Source |
|---|---|---|
| Ground floor and door sill | S = max(G + 0.60, Y + 0.45) | Chosen. The first part gives the raised porch in the photograph. The second gives the garage door its headroom. |
| Porch floor | S − 0.15 | Chosen as one step to the door |
| Upper floor | S + 2.741 | The shell's unmeasured house storey |
| Top of the main wall | S + 5.482 | Two shell storeys |
| Top of the garage wall | S + 2.22 | Chosen, checked below |
| Garage floor | Y | The driveway meets it without a step |

On level ground S = G + 0.60, the porch is 0.45 m high and the wall top is 6.082 m above G. If Y and G differ by more than 1.00 m, hold the house for review when its ground is known. That limit is chosen, because such a lot probably has a different house. Send the floor heights to the shell as explicit values, because its default step is 0.15 m.

The number of steps is the porch height divided by 0.18, less 0.000001, rounded up. Each step is 0.28 m deep and 1.20 m wide. For 0.45 m that gives 3 rises of 0.150 m and a run of 2 × 0.28 = 0.56 m. For 0.54 m it gives 3, for 0.541 m 4, and for the steepest accepted case, 1.45 − 0.15 = 1.30 m, 8 rises of 0.1625 m and a run of 1.96 m. Add a 0.90 m railing on open edges only when the porch floor is more than 0.60 m above the ground. These values are chosen for an easy climb.

### Main body and roofs

- The main body is the outline behind the block's rear line. Its upper floor covers all of it but not the projecting block, as in the photographs. A house with a full upper storey over its garage needs dated evidence.
- The main roof is a hip that rises 5 in 12, or 0.4167. This is chosen, just below the 0.43 measured on the garage gable at 22 Julia Crescent. It overrides the roof kit's 1 in 3. The roof kit cuts the planes over the real outline, including rear steps. The top is at most min(W, D − p) ÷ 2 × 0.4167 above the wall top, and exactly that for a rectangular body.
- The garage roof rises min(0.4167, 1.371 ÷ (b ÷ 2)) for each metre. The highest it can reach is therefore S + 2.22 + 1.371 = S + 3.591, which is 0.15 m below the upper window sill's underside at S + 2.741 + 1.00 = S + 3.741. Its ridge runs from the street back into the house wall, with flashing at the joint.
- The roof deck is 0.16 m thick vertically and its top is the roof plane. Main eaves project 0.294 m and garage eaves 0.173 m, as in the roof kit. Shingle color and the rear vent are the roof kit's.

The full slope holds up to b = 6.58 m and falls to 0.3428 at 8.00 m. The ridge is 2.955 m above S at b = 3.53, 3.401 at 5.67, and 3.591 from 6.58 up.

The garage door's top is 2.1336 m above Y and its tracks need 0.45 m more, a total of 2.584 m. The worst place is just inside the front wall under the flattest hip. There the deck's underside is S + 2.22 − 0.16 + 0.24 × 0.3428 = S + 2.142, or at least Y + 2.592. Only 0.008 m is spare, so do not lower the garage wall.

### Garage, door and porch

- **Garage.** It is 6.00 m deep inside, chosen as the door family's 2.1336 + 0.610 = 2.744 m track depth plus room for a car. The part behind the block lies under the upper floor. The shortest planned D is 9.07 m, so it always fits. A block of 5.67 m or more gets one 4.8768 × 2.1336 m sectional door, and a narrower one gets a 2.7432 × 2.1336 m door. The door is centred on the block.
- **Front door.** Its centre is 0.77 m from the block's side wall, in the wall at the back of the recess. The shell's opening is 1.10 m wide, so it runs from 0.22 to 1.32 m. The outer wall takes 0.24 m, which gives the 1.56 m minimum recess. Use the stock 0.9204 × 2.044 m leaf.
- **Beside the door.** From a recess of 2.60 m add one 0.80 × 1.35 m casement from 1.56 to 2.36 m, which leaves the 0.24 m outer wall. A 0.30 m sidelight goes on the side away from the garage when the recess is from 1.86 to below 2.60 m, or from 2.90 m with the casement moved to 1.86 to 2.66 m. The sidelight belongs to the door cut and is not a window request: send `sides: 1`, a total width of 0.9204 + 0.30 = 1.2204 m, a cut centre 0.15 m toward the light and the `hand` that puts the light there. Of the planned rows, 2,720 get the casement and 2,816 the sidelight.
- **Porch.** It is a concrete slab beside the garage. Its depth is p limited to between 1.20 and 2.40 m, and its width is the recess limited to 3.00 m, starting at the garage side. These limits are chosen from the small porch in the photograph. In 312 planned rows p is below 1.20 m, so the porch stands slightly forward of the garage. Check that space with the lot.
- **Porch roof.** It leaves 2.30 m clear under a 0.20 m beam and rises 1 in 4 toward the house. At 2.40 m deep it meets the wall at S − 0.15 + 2.30 + 0.20 + 0.60 = S + 2.95, below the upper sill. Add a 0.14 m square post at the outer front corner from a depth of 1.80 m. All of these are chosen.

### Windows

| Opening | Rule |
|---|---|
| Upper front, over the garage | One centred window 1.80 m wide and 1.35 m high, sill 1.00 m above the upper floor |
| Upper front, over the door | One 0.80 × 1.35 m casement on the door's centre line, same sill |
| Sides | At most one 0.80 × 1.35 m casement per floor on each side, at the middle of the main body's depth |
| Rear | A 1.81 × 2.02 m patio slider and one 1.80 × 1.20 m slider below, two casements above |
| Basement | At most one 0.80 × 0.40 m hopper per side, head 0.40 m above G |

The wide front window has three equal 0.60 m lights. When the `arch` draw selects it, its top is a segmental arch with a transom above the casements. The arch rises 1.80 ÷ 10 = 0.18 m. The window family's transom takes the top 0.30 m and a 0.05 m rail, so its lowest glass is 0.30 − 0.18 = 0.12 m high, above that family's 0.10 m minimum, and the casements are 1.35 − 0.35 = 1.00 m high. Otherwise the top is flat. The head is at 2.35 m, which leaves 2.741 − 2.35 − 0.16 = 0.231 m of wall under the roof deck, above the shell's 0.20 m strip.

Leave out windows on a side that is less than 1.20 m from the next house. The limit is chosen for light. Only 5% of real side gaps are 1.00 m or less. A hopper needs the foundation as its head support, because the floor slab's underside is only 0.42 − 0.40 = 0.02 m above it. If the shell refuses, or the window well does not fit, leave it out and report it.

The rear slider's floor is above the ground. Until `decks-patios-and-pergolas` ships, give it a plain landing 2.40 m wide and 1.20 m deep, with steps by the porch rule. Never leave a door that opens onto a drop.

### Fronts and finishes

Compute each draw with the material library's existing `hash(id, 'house-1980s-1990s-suburban', purpose)`, divide by 2³², multiply by 100 and round down. Results run from 0 to 99. The ID is the city's building ID, so a house looks the same in any loading order.

| Purpose | Draw and result |
|---|---|
| `elevation` | 0–39 front A, 40–74 front B, 75–99 front C |
| `arch` | From 1989: 0–59 arched, 60–99 flat. Before 1989: 0–24 arched, 25–99 flat. |
| `brick` | 0–69 red `#994F39`, 70–99 buff `#C49C62` |
| `extent` | 0–54 lower front, 55–94 full front, 95–99 brick on all sides |

- **Front A** has a gable on the garage and a second gable above the wide upper window. That gable is min(4.80, b − 0.30) wide and rises 0.4167 for each metre of half-width, so a 4.80 m gable rises 1.00 m.
- **Front B** has a gable on the garage and **front C** a hip. Both have a plain main hip.
- **Lower front** puts brick on the garage and the ground-floor front and on 0.60 m of each side, with vinyl above. **Full front** also covers the upper front. Every brick edge ends at a real return with a trim strip.

All shares are chosen. The sources support only their order. No dated survey of arched windows was found, so the 1989 change is chosen as the middle of the period and is shown as a guess in the audit. Red is the palette's assigned default for this family. The palette owns brick size, bond and mortar, and buff uses the same modern running bond. If it refuses buff, use red and report it.

Vinyl is the palette's paired 101.6 mm siding. Its color is the palette's own draw: the first 24 swatches through 1999 and all 36 in 2000. Trim and window frames are white vinyl `#ecebe3`.

After the draws, go along each side of a street in address order over the planned houses. If a house has the same front letter and the same brick as the previous one, and their front centres are at most 30 m apart, change it to the next letter, from A to B, B to C or C to A. Skip this when the front was observed. The rule changes 352 of 1,704 neighbouring pairs, and 26 of those share a plan. Run it offline on the whole street, never on the houses that happen to be loaded. `neighbourhood-variety-control` replaces this rule when it ships, but it must not change a plan class or a hand.

## States and edge cases

- **Loading.** A house is `planned`, `staging`, `ready`, `failed` or `removed`. The old house stays visible until the walls, roof, windows and finishes are staged. Doors cannot wait in that stage: `ExteriorDoors.bind` returns at once, loads for up to 18 s, then shows its doors itself and calls the `ready` observers in the same task. So call `bind` last, when everything else is staged and the space is clear. In the front door's `ready` observer, hide the old drawing, flight-view roof and wall barriers and show the new house. If the doors fail, release them and keep the old house.
- **Failure.** Catch each house's failure inside this item's own streaming provider. An error that leaves `stage` fails the whole area for every feature, and one that leaves `publish` also rolls back that area's commit. Keep or restore the old house, report the building ID, stage and reason once, and leave other houses alone. `setup` only registers and loads nothing, because an error there stops every feature and the map. A failed optional part, such as a hopper, is left out and reported. A failed garage, porch, roof or wall fails the house.
- **Late results.** Each load has a generation number. A result from a cancelled or older generation is released and never shown.
- **Restart.** Nothing visual is saved. Door and damage changes are saved by their owners under stable part keys and applied after the house loads.
- **Missing rooms.** Until the interior service reports rooms ready, the front, patio and garage doors are bound as `ready: true, locked: true`, which keeps a roomless door shut. Windows show the window family's closed-room view.
- **Missing ground.** Do not publish a house without confirmed ground at both the porch and the garage. If the ground changes later, plan again and swap once the player is not on the porch.
- **Missing driveway.** The garage still works without `residential-driveways`. The door meets the bare ground at Y, and the result reports `driveway: missing`.
- **Player inside the footprint.** If the player or a car overlaps a new wall or porch, delay publication until the space is clear. Nothing pushes the player.
- **Moving garage door.** The door family owns the motion and its obstruction stop.
- **Walls and glass.** The player cannot act through a wall, window or closed garage door.
- **Player contact.** A walking body stops at a post, wall, railing or closed door, and the part does not move. On the steps and porch the feet follow the floor hook under Interfaces. That hook never blocks a body, so give every open side of the slab, steps and landing a `Bounds.line` barrier topped at its floor, not an unowned `Bounds.box`, which can become a climbable ledge. The porch reports no ground contact or surface class today, because [ground surfaces](../../src/things/ground-surfaces/index.ts) matches only the ground and decks. Report footsteps there as unclassified until that service accepts hook floors.
- **Vehicle contact.** The damage model lowers a part's condition from 100 to 0 and holds no mass. Register brick walls, porch slab and steps with profile `masonry`, and siding and posts as `wood`. Give masses to physics when a part comes loose. A 0.14 m post 2.30 m high weighs 0.14 × 0.14 × 2.30 × 500 = 22.5 kg, with a chosen softwood density. The vehicle takes the opposite impulse through its own owner.
- **Lost support.** The damage model does not know what holds up what, so this item owns one rule. When the porch post reaches 0, the porch roof breaks in this item's next update and goes to physics. `applyBatch` rejects a batch sent while its listeners run, so the listener only queues the roof, and `update` sends it with this item's bound producer, `next(producer)` as serial and the roof's current `revision`. The house stays. A porch without a post has a bracketed roof and no such rule. A broken step loses its floor polygon and closes its walking route in the next update.
- **Unusual source rows.** A zero-area or self-crossing ring, a duplicate ID or a missing year is listed for review. A house without an address has no known street, so it keeps its own class and is skipped by the neighbour rule.
- **Two parts touching.** Outlines closer than 0.05 m share the shell's 0.20 m party wall and have no windows there.
- **Extra unit.** A side entrance to a basement unit belongs to `duplex-triplex-conversions`.

## Interfaces

### Files

Put runtime code and `thing.ts` in `src/things/house-1980s-1990s-suburban/`. Put the planner, Blender source, fixtures and checks in `tools/things/house-1980s-1990s-suburban/`. Put exports and the placement family in `public/assets/things/house-1980s-1990s-suburban/`. Follow [feature modules](feature-modules.md), [placement data](placement-data.md) and the [asset pipeline](asset-pipeline.md).

### Provided

- `planStreet(records)` runs in Node. It returns the plan class, first member, hand, match value and final front letter of every candidate on one street. Input order does not change the bytes.
- `planHouse(record, street, ground, evidence)` runs in Node and in the game. It returns an immutable plan with the city, building ID, revision, class, hand, levels, body, garage, roof requests, openings, porch, finishes, draws and the basis of each field, or a named refusal.
- `house(id)` returns the published plan and state, or null for a building outside this family.
- `housesIn(rect, signal)` returns a releasable list ordered by building ID. A cancelled call returns no partial list.
- `garageFor(id)` returns the door line, clear width, floor height, hand and inside space for driveways, hoops, cars and workshop interiors.
- `porchFor(id)` returns the floor height, step foot, door line, supports and walkable polygons.
- `onHouse(listener)` reports `ready`, `changed`, `failed` and `removed`, replays the current state once and returns a remover. A listener that throws cannot stop another one.
- `audit(city)` returns totals for candidates, planned, shown, unavailable, review and failed rows, plus every class and draw.

No wishlist item names this one as a dependency. The [variety control](neighbourhood-variety-control.md) spec does expect this family to call its offline `settle(rows, options)` before writing placements. That service is not built. When it is, pass the plan class and hand as fixed fields.

### Used

The door family, classification, placement data, world streaming, level of detail, navigation, damage model, performance budget, capture harness and material library are built. List only built items in `requires`, because a missing one stops the host, and `ctx.get` throws for any item not listed. The other services below have specs but no code. Reach the shell, roof, window and palette services through one local adapter file with the same call shape. When one ships, the same change adds it to `requires` and replaces its adapter.

- [Building shell](building-shell-generator.md): send the kit to `planShell` offline and publish with `stageShell`, `shell`, `applyShellState` and `onShell`. Send separate entry and garage levels, and no default windows for the garage run.
- [Roof kit](roof-kit.md): call `planRoof(record, volume, options)` once for the main body, once for the garage and once for the porch, with the slopes above, then `stageRoof`.
- [Residential windows](residential-window-family.md): call `planWindow` and `stageWindow`. Name the arched openings explicitly, because the family adds a transom only where asked.
- [Facade palettes](facade-material-palettes.md): call `resolveFacade` and `bindFacade` with separate runs for the front brick, returns, siding and garage.
- [Exterior doors](exterior-door-family.md): call `ExteriorDoors.bind(owner, revision, records)` with a larger revision each time. Call `subscribe(key, fn)` with a new function for each door, because observers are stored by function and a shared one keeps only its last door. Send the trimmed cut, not the shell's rough opening. A stock leaf is accepted only within 0.001 m, with `ready` true and trim of at least 0.045 m.
- [Classification](building-classification.md): read `get(id)`, which returns a row only while its page is loaded. This item's dated evidence goes to its offline build and does not change it during play.
- [Residential lots](residential-lot-layout.md): use `lotsIn` and `fits` for the porch, landing and window wells. Without it, report the lot as unverified.
- [Driveways](residential-driveways.md): offer `garageFor` as the run's end. That item owns the paving.
- [House services](house-exterior-services.md): it places lamps, meters and downspouts from the published shell.
- [World streaming](world-streaming.md) stages pages, [level of detail](level-of-detail.md) selects models, [navigation](navigation.md) takes porch routes through `registerNetwork` and closes them through `change`, and the [damage model](damage-model.md) receives each part through `registerPart`.
- **Outdoor floor hook.** `Physics.height` in [physics](../../src/physics.ts) has no way to add a porch, and `src/vietnam.ts` already uses the one `patioHeight` slot. If [factory houses](house-factory-worker-houses.md) or another item has added `registerFloor(owner, polygons)`, use it. Otherwise milestone 1 adds it with that spec's contract: it returns a remover, throws on a duplicate owner, returns the highest surface within 0.31 m above the feet, and changes no height when nothing is registered. Navigation reads `phys.plan.floor`, so it must read the hook too, or residents would walk through the porch.

Milestone 1 saves the 16 Julia Crescent rows and milestone 3 the full 6,648-row extract, which checks 11 and 17 need, each with its address, licence, date and digest. The game never asks a city server for them. Request `outSR=26917` and convert UTM zone 17 to longitude and latitude with no datum shift. Asking the server for `outSR=4326` moves these outlines 0.30 m west and 0.94 m north and spoils every pose below. Until a service ships, milestones 1 to 4 run with the adapter, which supplies plain walls and roof planes, simple window frames, flat palette colors and closed rooms. A check passed with an adapter says so and runs again with the real service. The live map changes only when all four real services are present.

### Existing code

Keep `homeEntries`, `homeDoor`, `homeFacade`, `clearSpans`, `addressPlate`, `citySkin`, `cityOutline` and `pitchedRoof`. All other houses use them. Delete nothing. When a real house on the installed map is adopted, exclude its building ID in these places:

- `make` in [buildings](../../src/buildings.ts), which already returns an empty group early for `terminal` and `isCage`. `Architecture.update` calls `make` only when a building first appears or crosses the near and far limits, so also remove an adopted house's entry from `live`.
- The roof loop in the [flight view](../../src/aerial.ts). It builds one merged mesh once, in the constructor, so a later swap must mask that house's triangles or rebuild the mesh. Its random sequence advances only for blocks of 10 m or more without a stored form or roof. These houses are lower, so skipping one changes no other roof.
- Its wall barriers, which must be masked again whenever [world streaming](../../src/things/world-streaming/local.ts) reloads a page.
- The [skyline](../../src/city-skyline.ts) needs no change. It draws buildings of 12 m or more, and the highest planned roof is at most 6.082 + 3.299 = 9.381 m above level ground.

`homeEntries` is also called by `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs` and `tools/world/restore-bays.mjs`. The first bakes the path to each door, so rebuild it for an adopted house.

Preserve the results of `tests/exterior-signs.test.mjs`, `tests/city.test.mjs`, `tests/city-survey.test.mjs`, `tests/west-villas.test.mjs`, `tests/world-view-build.test.mjs`, `tests/home-life.test.mjs` and `tests/yard-life.test.mjs`.

## Coverage

**Kitchener.** One query on 23 December 2026 with `YEAR_BUILT` from 1981 to 2000, `STATUS='ACTIVE'`, `CATEGORY='RESIDENTIAL'` and `SUBCATEGORY='SINGLE/SEMI/DUPLEX'` returned 13,109 outlines. Of these, 6,648 are two-storey single houses with a matched street. The planner's output on them was `{"size":647,"noblock":1915,"narrow":70,"wide":527,"recess":350,"dbl":1993,"sgl":1146}`. The planned rows stand on 360 named streets.

| Field, planned rows before any observation | Result |
|---|---|
| Front, after the neighbour rule | 1,183 A, 1,098 B, 858 C |
| Brick | 2,179 red, 960 buff |
| Brick extent | 1,737 lower front, 1,250 full front, 152 all sides |
| Arched window | 1,400 yes, 1,739 no. 1,288 rows are older than 1989. |

A new source release has new totals and needs a difference report.

No Kitchener candidate is on the installed map. The nearest, 95 Earl Street from 1990, is 2,511 m from its centre, and `insideWorld` in `src/geo.ts` stops the player at 1,300 m, or slightly farther toward the park. Planned houses are listed as `unavailable` until the map reaches them.

**Waterloo.** The city's footprints have no usable year for this period, and the installed classification marks all 918 of its detached two-storey houses as inferred from 1961 to 1980. They fill 1,038 rows, because a house on a page edge is stored in each page. Waterloo therefore starts with zero automatic plans. Date a house like this:

1. Compare layers 24 (1993) and 23 (2000) of the city's [imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer). A house that is absent in 1993 and present in 2000 was built in this period, and it can be planned.
2. A house already present in 1993 but absent from layer 25 (1966) was built between 1966 and 1993. It needs a permit, listing or other dated source.
3. A house absent in 2000 belongs to a later family.
4. Record the layers, person, date and result for each house. Then run the same outline tests and plan classes as in Kitchener. Use a recorded storey count, or a measured eave height of at least 4.50 m, to accept two storeys. That height is chosen, between one storey at 0.60 + 2.741 = 3.341 m and two at 6.082 m.

Work outward from the installed map, then through Upper Beechwood, Laurelwood, Eastbridge and Colonial Acres. Milestone 5 gives a dated result to every detached two-storey house on the installed map, and lists every footprint outside it as `undated` or with its result. Clairbrook Crescent is outside, about 1,670 m from the centre.

### Test street

The test build moves 16 Julia Crescent outlines −3,699.56 m east and −7,932.16 m south in game coordinates. Directions and spacing do not change. They land on a lawn around (280, −1,100). In the map's ground cover, 2,665 of 2,709 sample points there are grass. The nearest mapped building is 29.8 m away and the nearest tree 6.2 m. One footpath passes 0.3 m from an outline, so it may show beside a house. The ground runs from about 12.2 to 14.3 m.

"Garage" is the side seen from the street. The class is named by its first member's building ID.

| House | Building ID | W × D | Garage, b, p | G | Class | Front, brick, extent, window |
|---:|---:|---|---|---:|---|---|
|6|2048291|10.00×16.02|right, 6.18, 1.73|13.90|2047950|C, red, full, flat|
|10|2048258|10.38×16.10|left, 6.78, 1.71|13.79|2048068, mirrored|B, red, lower, arch|
|14|2048211|9.74×16.55|right, 6.45, 1.59|13.79|own|B, buff, lower, flat|
|18|2048166|10.06×14.77|right, 6.69, 1.83|13.70|own|C, red, full, flat|
|22|2048120|10.01×15.61|right, 6.30, 1.53|13.44|own|A, red, lower, arch, all observed|
|26|2048085|11.64×17.53|right, 6.54, 4.59|13.12|own|A, buff, lower, arch|
|30|2048083|10.43×17.24|left, 6.57, 5.05|12.98|own|B, red, lower, flat|
|34|2048077|10.74×19.95|right, 6.88, 5.28|12.78|own|C, red, lower, arch|
|38|2048068|10.57×16.63|right, 6.99, 1.72|12.60|own|A, red, full, flat|
|46|2048060|10.49×15.39|left, 6.93, 2.68|12.36|own|B, red, full, arch|
|50|2048027|10.31×16.16|right, 6.84, 5.42|12.56|own|A, red, lower, arch|
|31|2048255|10.31×17.44|left, 6.80, 4.71|12.91|2048083|C, buff, full, flat|
|35|2048250|10.40×17.40|left, 6.71, 4.93|12.78|2048142|A, red, lower, flat|
|39|2048246|10.56×15.68|left, 7.01, 1.13|12.67|own|A, buff, lower, flat|
|43|2048241|9.60×16.03|left, 6.11, 1.83|12.60|own|B, buff, lower, arch|
|47|2048236|9.85×14.59|left, 6.76, 2.26|12.44|2048166, mirrored|A, red, full, arch|

Houses 31 and 35 are from 1997 and the rest from 1996. All 16 have double doors. Classes 2047950 and 2048142 began with 86 and 91 Julia Crescent, which are not in the fixture. Three pairs share a class, 10 and 38, 18 and 47, and 30 and 31, and none are same-side neighbours. Without its photographs, house 22 would draw front B with a flat window.

## Art direction

Interest comes from real brick depth, shadow under the siding laps, the deep recess beside the garage, and white trim. Use separate materials for brick, mortar, siding, trim, shingles, concrete, metal door and glass, and separate collision for every breakable group. The concrete porch is pale grey with a darker wet edge under the step noses. Red brick must not turn orange, or buff brick yellow, in evening light. Wear is light: slight chalking on the siding and stains below the hose bib and downspout, in the palette's amount.

Make the porch parts, brick return trim, arched head trim and gable vents in a repeatable Blender script and export GLB files in metres. Compose the walls offline from shared modules. Never stretch a part: repeat whole ones and cut the last. For a mirrored house, mirror the layout and place unmirrored bricks, handles, number plates and door hardware, so nothing reads backwards.

The approved reference asset is the brick house window `bay` in the [art reference set](art-reference-set.md). That set is not built. When it is, open it with `referenceFor('house-1980s-1990s-suburban', 'bay')` and compare at the same distance and light. Until then, use the asset pipeline's labelled bench calibration and report the comparison as pending. Compare house 22 with its photograph for massing only, and never use listing pictures as textures.

### Detail and cost

| Parts this family owns, per house | Triangles |
|---|---:|
| Full: walls, trim, porch, steps and landing | 6,000 |
| Middle: the same silhouette with merged trim | 1,500 |
| Far: closed outer form with baked openings | 200 |

In a view 80 degrees wide from the street, at most 5 of the 6,648 candidates stand within 28 m, near 91 Pine Martin Crescent. At most 17 stand within 75 m, near 437 Erinbrook Drive, and at most 103 within 250 m, near 89 Mountain Mint Crescent. The bench combines these three peaks.

| Device | Full, middle, far | Shadows from far forms | Triangles |
|---|---|---|---|
| Laptop | 5, 12, 86 | 103 | 30,000 + 18,000 + 17,200 + 20,600 = 85,800 |
| Phone | 2, 6, 95 | nearest 17 | 12,000 + 9,000 + 19,000 + 3,400 = 43,400 |

These are within the [performance budget](performance-budget.md)'s first shares of 100,000 and 50,000 triangles. The house counts are targets. At 1,280 × 720 with a 56 degree lens, one pixel covers 0.03 m at about 20 m and 0.10 m at about 68 m, so those are the first distances to try. `registerPart` takes each level's `limit` as projected pixels, not metres: about 567 and 170 for a house 17 m across. The service keeps a house at full detail until its `proof` passes. Give each house its own `batch` name, because parts that share a name and choose different levels all fall back to full detail. The service selects for the player's eye view only, so this item chooses the shadow forms in the table itself. Join the houses in one opaque and one glass mesh per level. Three levels need 6 calls and the shadows at most 2, so the total is 8, within both the 32 and 16 call shares.

Brick, siding and concrete use the palette's shared textures and add none. The far forms share one 1,024 × 1,024 atlas with two maps, compressed as KTX2 with mipmaps to ASTC 4×4 or BC7, which is 2 × 1,024² × 4 ÷ 3 = 2,796,203 bytes. These limits are chosen, and nothing has been timed.

Doors, windows and roofs are charged to their own families and measured separately on the same street. The whole scene must stay within 1,500 calls and 5,000,000 triangles on the laptop, and 1,200 and 4,000,000 on the phone, or 1.2 times the measured baseline if that is smaller. Milestone 4 measures that baseline first. If the image comparison needs more full houses, keep them and ask for a larger share. Never hide a difference with fog or blur.

## Milestones

```json
[
  {
    "title": "Build one garage-forward house a player can walk up to",
    "goal": "On the test lawn, plan and publish 22 Julia Crescent with its brick front, vinyl sides, one-storey double garage, arched window, porch, three steps and closed doors, provide the outdoor floor hook, and swap the house in and out safely."
  },
  {
    "title": "Fit garages, roofs, porches and windows to every allowed size",
    "goal": "Build 35 Julia Crescent with its deep projecting garage, and prove single and double doors, all three fronts, sloping lots, narrow recesses and arched or flat windows at their limits."
  },
  {
    "title": "Repeat and mirror plans only where the real outlines match",
    "goal": "Save the full 6,648-row Kitchener extract, deliver plan classes, mirrored hands, seeded finishes and the neighbour rule, and prove that the repetition equals the measured Kitchener pattern and never exceeds it."
  },
  {
    "title": "Show the whole Julia Crescent test street at full speed",
    "goal": "Publish all 16 houses together with matched detail levels, porch damage, late-load recovery and measured calls and triangles for the densest group."
  },
  {
    "title": "Cover both cities and publish wherever the map exists",
    "goal": "Plan or explain all 6,648 Kitchener rows, give every detached two-storey Waterloo house on the installed map a dated result, publish every planned house on an installed page, and report the rest as unavailable or undated."
  }
]
```

## Acceptance checks

### Common setup

These cases were traced in code and map data, not run. Milestone 1 supplies `node tools/things/house-1980s-1990s-suburban/check.mjs --case N --out DIR`, which runs [capture harness](capture-harness.md) cases into a new folder outside the project.

Every case uses `version: 1`, `device: desktop`, `viewport: [1440, 900]`, `when: 2026-10-06T13:00:00-04:00`, `sky: Clear` and `seed: 37` unless a check says otherwise. Checks 3, 13 and 15 use `ticks` of 600, 1,920 and 1,200 with `video` on, and the others use 120 with one still per camera at the last tick. `wait` holds `game`, `fonts`, `terrain`, `pose` and `house-1980s-1990s-suburban/settled`. A gate fails after 90 seconds. `pose` is `[east, south, yaw, pitch]` with pitch 0.08. Yaw 0 faces north, positive yaw turns west and positive pitch looks down. A wide view is a second camera `{type: fixed, at: [east, height, south], angles: [yaw, pitch]}` with the harness's 56 degree lens. Heights in `at` are absolute.

Milestone 1 registers a capture adapter with `registerCapture('house-1980s-1990s-suburban', …)`. Its `prepare` accepts `street` (`none`, `some` or `all`), `houses`, `force`, `copy`, `failAt`, `holdAt`, `damage`, `reload`, `off` and `detail`. The harness applies fixtures once, before tick 0, so `damage` and `reload` are lists of actions with ticks that this item's own `update` carries out. `off` leaves this item registered but publishes nothing, because the game has no switch for one feature. `copy` puts one house's outline on another's lot, directly or mirrored. The neighbour rule always runs on all 16 houses first, so loading fewer houses never changes a front. An unknown field, stage or house number is an error. `settled` opens when every requested house is ready, failed, held or waiting for the player to leave. It must follow loading events, not a timer, because the harness clock stands still meanwhile. `prepare` and `observe` must return JSON values, and `observe` gives the player's position, house states, plans, measured parts and events. Inputs start at tick 60, at 60 ticks per second. Walking speed is 1.93 m/s.

G below is interpolated from the 2 m ground grid. If the recorded G differs, add the relative heights to it. The tolerance is 0.01 m. The ground at these garage doors is expected within 0.15 m of G. If it is higher, use S = Y + 0.45. Correct a blocked pose before judging.

1. Milestone 1, normal view. Load only house 22. Stand at 297.99 m east, −1,097.66 m south, yaw −0.7237, 14 m in front of the garage. Run two cases. With `street: none` see lawn and no house. With `houses: [22]` see a one-storey red brick garage on the right with a white double door and a low gable, the front door set back on the left behind a porch, and pale siding above with an arched three-part window under a second gable. With G near 13.44 m, require the door sill at 14.04, the porch floor at 13.89, the garage wall top at 14.04 + 2.22 = 16.26, the garage ridge at 16.26 + 6.303 ÷ 2 × 5 ÷ 12 = 17.573, the upper floor at 16.781 and the main wall top at 19.522 m. The body behind the garage is 8.08 m wide, so the main roof's top is 19.522 + 4.04 × 5 ÷ 12 = 21.205 m, within 0.02 m.

2. Milestone 1, wide view. Keep the player from check 1. Put the camera at (279.55, 27, −1,097.94), yaw −1.1161, pitch 0.2922. It looks at (312.4, 16, −1,114). See one hip roof and a garage gable that ends against the house wall. The ridge hides the rear from here, so add a second fixed camera at (330.4, 30, −1,131.5), yaw 2.4179, pitch 0.5105, and see the L-shaped rear with its notch on the garage side, the patio door and its landing. Require W = 10.01 m and D = 15.61 m within 0.02 m, and brick that turns the front corner for 0.60 m before the siding starts.

3. Milestone 1, porch walk. Stand at 304.02 m east, −1,107.60 m south, yaw −0.7237. This is on the door line, 2.00 m before the first step. Hold `KeyW` from tick 60 to 300, enough for 4 × 1.93 = 7.72 m. The door is 2.00 + 0.56 + 1.53 = 4.09 m away, so the player's 0.30 m body must stop about 3.79 m from the start. The feet rise 0.45 m in 3 rises of 0.150 m, with no jump and no fall event. Then hold `KeyS` from tick 330 to 570 and require a return to the ground. In a second case start at 306.66 m east, −1,104.67 m south, 3.00 m before the garage door, walk forward, and require the closed door to stop the player without moving.

4. Milestone 1, edge cases. Ask for years 1980, 1981, 2000 and 2001, and require refusal, a plan, a plan and refusal. Use `failAt` to throw inside the adapter at each of the shell, roof, window, door, finish, porch and publish stages, one case each. Do not remove a file, because the harness aborts on any failed request. Each run reports one `failed`, no `ready` and no visible part. Unload house 22 and require open lawn with no remaining barrier, floor polygon or listener. Before adding the floor hook, record 1,000 fixed calls to `Physics.height` around the site in a fixture file. With nothing registered, the finished build returns the same values.

5. Milestone 2, normal view of a deep garage. Load only house 35. Stand at 267.34 m east, −1,102.93 m south, yaw 2.9763. See the garage on the left standing 4.93 m in front of the door wall, a flat-topped wide window above it, and a porch 2.40 m deep with one post. With G near 12.78 m, require S at 13.38, the garage wall top at 15.60, its ridge at 13.38 + 3.591 = 16.971 and the main wall top at 18.862 m. Its main body is a rectangle of 10.40 × 12.47 m, so the roof rises 5.20 × 5 ÷ 12 = 2.167 m to 21.029 m.

6. Milestone 2, wide view. Keep the player from check 5. Put the camera at (282.79, 27, −1,110.49), yaw 2.5724, pitch 0.3251, looking at (263.6, 15, −1,080.5). The garage roof must meet the house wall with flashing and stay 0.15 m below the upper window opening. See no upper floor over the projecting garage. Repeat with `force` for fronts A, B and C. A has two gables, B one and C none.

7. Milestone 2, size limits, in the planner. For b of 3.529, 3.53, 5.669, 5.67, 8.00 and 8.001 m require review, a single door, a single door, a double door, a double door and review. For b of 3.53, 5.67, 6.58 and 8.00 m require the garage ridges given above. For a recess of 1.559, 1.56, 1.859, 1.86, 2.599, 2.60, 2.899 and 2.90 m require review, door only, door only, sidelight, sidelight, casement, casement, and casement with sidelight. For p of 0.59, 0.60, 1.79 and 1.80 m require review, a 1.20 m porch, a 1.79 m porch without a post and a 1.80 m porch with one. At 1.19 m from the next house require no facing side windows, and at 1.20 m allow them.

8. Milestone 2, sloping lots, in the planner. For Y − G of 0, 0.15, 0.16, 1.00 and 1.01 m require S − G of 0.60, 0.60, 0.61, 1.45 and a review result. The porch steps are 3, 3, 3, 8 and none planned. The 1.30 m porch has railings and the 0.46 m porch does not. For every accepted case the deck's underside inside the garage front is at least 2.584 m above Y. Then force the arch on house 35. Its transom's lowest glass is 0.12 m high, the casements are 1.00 m high and the head stays 2.35 m above the upper floor.

9. Milestone 3, normal view of a mirrored pair. Use `copy` to put house 38's outline, mirrored, on house 34's lot, and load only 34 and 38. Stand at 262.41 m east, −1,099.44 m south, yaw −0.1754. The left house has its garage on the right and the right house on the left. Both report class 2048068, with opposite hands. Every opening centre in one equals the other's with its sign changed, within 0.01 m. Their fronts differ, A on 38 and C on 34. House numbers, door handles and brick courses do not read backwards.

10. Milestone 3, wide view of a repeated plan. Load houses 30 and 31, which face each other. Put the player at check 9's pose and the camera at (300, 38, −1,132), yaw 2.5730, pitch 0.5737, looking at (280, 14, −1,100.7). It sees the front of 31 but only the rear of 30, so add a second camera at (258, 38, −1,080), yaw −0.5880, pitch 0.4887, looking at the front of 30 at (282, 15, −1,116). Both garages are on the left when each house is seen from the street, and both report class 2048083 and are not mirrored. House 30 is red with a garage gable. House 31 is buff with a garage hip. Each keeps its own surveyed outline and angle.

11. Milestone 3, repetition. On the frozen 6,648 rows require 5,289 classes, the class sizes in Behaviour and numbers, 353 of 4,970 same-side neighbours with one plan, 230 of them the same way round and 123 mirrored, no run longer than 5 and no more than 7 copies in ten. Compare the published plan identity with the outline class for every row, and require zero extra matches and zero missing ones. Reverse the input and require identical bytes. A match of 0.9299 starts a new class and 0.9300 joins. Force front A on every house in a test, and require the class numbers to stay the same.

12. Milestone 3, draws and neighbours. Plan the 16 fixtures and require the table in Coverage exactly. Draws of 0 and 99 are accepted and 100 never occurs. Give two neighbours front A and red brick, and the second becomes B. Mark its front as observed and it stays A. At 30.00 m apart the rule applies and at 30.01 m it does not. Remove the observation on house 22 and require front B with a flat window.

13. Milestone 4, normal street view. Load all 16 houses. Stand at 232 m east, −1,108.5 m south, yaw −1.7286, looking along the curve. See two rows of garage-forward houses with mixed fronts and brick. No two neighbours on one side share both front letter and brick. Hold `KeyW` from tick 60 to 1860. The path is 30 × 1.93 = 57.9 m long, ends near (289.2, −1,099.4) and stays 13 m from every fixture wall. Require no missing or doubled house and no visible change of model.

14. Milestone 4, wide street view. Keep the player from check 13. Put the camera at (280, 95, −1,010), yaw 0.0555, pitch 0.7382, looking at (275, 13, −1,100). See the crescent's bend and even spacing. Require exactly 16 `ready` houses, 7 of front A, 5 of B and 4 of C, 11 red and 5 buff, 8 arched windows, and garages on the left at 10, 30, 46, 31, 35, 39, 43 and 47. Repeat with `sky: Rain` and require the same parts.

15. Milestone 4, damage and late loads. At check 5's pose use `damage` to send the wood porch post one contact of dose 100 at tick 60, which brings it from 100 to 0. The porch roof must break in the next update while the house stays. From tick 120 send the masonry second step contacts of dose 200, one per update, each with the next serial and the step's current revision. Masonry loses at most 50 per contact, so at least two are needed. One update after the step reaches 0, require its floor polygon gone and its walking route closed. Changed parts are saved, but each harness run opens a new browser context, so damage reaches no other run. In another case use `holdAt` for the window stage and `reload` to cancel the page at tick 60, load it again at 120 and release the held result at 180. Only the newer generation may appear. In a third case start inside house 35's planned porch, at 261.47 m east, −1,085.97 m south, yaw 2.9763. Hold `KeyS` from tick 60 to 240, a path of 5.79 m, and require publication only after the player has left the footprint.

16. Milestone 4, detail comparison. At the poses in checks 1, 2, 5, 6, 13 and 14, compare full detail with each reduced level at the distance where the game selects it. Freeze light, weather, people and exposure. If the service never selects a reduced level there, report that level as unproven, not passed. Require the same object mask and a maximum difference of 1 out of 255 in each color channel at every pixel. A test difference of 1 passes and 2 fails. Then load only house 22 and use fixed cameras 1.70 m above the ground from 10 to 120 m along the line from (300.64, −1,100.66) to (227.80, −1,018.22), one every 10 m, all with yaw −0.7237. Use two cases of six cameras. If a switch fails, keep the fuller model.

17. Milestone 4, performance. The builder's Apple silicon Mac mini decides this check. In the private bench place 103 test houses at the relative positions around 89 Mountain Mint Crescent. The bench has no collision. Use views of 1,280 × 720 and, for the phone, 844 × 390. This family's parts, shadows included, must use at most 8 calls and 85,800 triangles on the laptop setting, and 8 and 43,400 on the phone setting. Report doors, windows and roofs separately. At check 13's view require whole-scene totals of at most 1,500 and 1,200 calls, or 1.2 times the measured baseline if smaller. The capture harness runs on virtual time and cannot measure frame time, and the budget's `run.mjs` measures only its own two fixed places. Milestone 4 therefore adds `measure.mjs` in this item's tools folder, modelled on `tools/things/night-light-rendering/measure.mjs`. It uses `game` from the budget's `session.mjs` and `frames` from its `passes.mjs`, registers this family with `registerCost`, and records the baseline before the family loads. Report the Mac's frame times without a limit. The limits of 20 ms at the 95th percentile and 50 ms maximum on the reference laptop, and 35 and 70 ms on the phone, stay unproven until those devices are used. Unload and require no remaining house, listener or private buffer.

18. Milestone 5, whole-city audit. On the frozen Kitchener source require 1,993 double and 1,146 single plans, or 3,139, and 3,509 review rows split as in the table, together 6,648. Require 360 streets with planned houses, unique building IDs, the draw totals in Coverage before observations, and no unexplained row. No planned main roof rises more than 3.299 m above its wall top. Every inferred garage, front and arch states its basis and low confidence.

19. Milestone 5, Waterloo. With no added evidence require zero automatic plans. Give the planner four copies of one valid outline marked absent in 1993 and present in 2000, present in both 1993 and 2000 but absent in 1966, absent in 2000, and present in 1966. Require a plan, review, refusal and refusal. Require one dated result for each distinct detached two-storey building ID on the installed map, 918 in the current classification, and no house counted as finished without its layers, person and date.

20. Milestone 5, normal and wide views on the real map. These poses are about 7,900 m from the map centre, so the harness rejects them now. When Kitchener's page is installed and `insideWorld` includes it, undo the test move. Check 1's pose becomes 3,997.55 m east, 6,834.50 m south, and check 14's camera (3,979.56, G + 82, 6,922.16), with the same angles, where G is the ground at 22 Julia Crescent. Recompute all heights from the real ground. Every planned house on the page is `ready` or has a named physical refusal, and no old copy remains. Until then, require all planned Kitchener rows to be `unavailable` and none counted as shown. Repeat both views at the first dated Waterloo house on the installed map, with its ID and pose saved in the case. If there is none, report that instead of a pass.

21. Milestone 5, unchanged map. In the live build stand at 246.28 m east, −244.24 m south, yaw −1.15, beside University Shops Plaza. If no building in that view was adopted, compare images with the adapter's `off` false and true, and require a maximum difference of 0 and identical collision. Repeat at check 1's pose and require open lawn, which proves that the fixture stays out of the live game.

## Out of scope

- Split levels and raised ranches belong to `house-split-level-raised-ranch`, and houses from 2001 onward to `house-2000s-2010s-suburban`.
- Paired and row houses belong to `semi-detached-houses` and `freehold-row-townhouses`, and separate garages to `detached-garages`.
- Driveways, front walks and lawns belong to `residential-driveways`, `residential-hardscape` and `residential-lawns`. Lot lines belong to `residential-lot-layout`.
- Finished porches and rear decks belong to `porches-steps-and-stoops` and `decks-patios-and-pergolas`.- Lamps, meters, mailboxes, house numbers and lighted windows belong to `house-exterior-services`, `house-numbers-and-mailboxes` and `residential-night-lighting`.
- Rooms, stairs, basements and garage contents belong to `interior-layout-generator` and `garage-and-workshop-interiors`.
- Hoops and hockey nets belong to `driveway-hoops-and-street-hockey-nets`.
- Fitting real fronts from photographs belongs to `per-house-facade-fitting`, whose results replace this item's inferred values.
- City-wide variety beyond the neighbour rule belongs to `neighbourhood-variety-control`.
- The Kitchener map area, streets, sidewalks and trees belong to their own items.
