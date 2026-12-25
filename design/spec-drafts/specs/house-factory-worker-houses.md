# Brick houses built for factory workers, 1890 to 1925

## Summary

This item supplies the plain brick houses that fill Kitchener's old factory districts. They are one and a half or two storeys high, with wood trim, a front porch and a steep plain gable or a hip roof, and they stand about 3 to 4 m apart. The family turns each dated city outline into a complete kit for the building shell, windows, doors, roof and wall finishes. It keeps the street's size, spacing and roof line steady, and lets porches, paint, siding and rear additions differ from house to house. Kitchener's building data gives 2,902 candidate houses. This spec plans 2,734 of them automatically and sends 168 to review. No Kitchener street is on the installed map, so the first four milestones use 14 real houses from Dekay Street, moved to an open field in the test build only.

## References

All web sources were read on 23 December 2026. No street photograph could be opened on the computer used for this work, so no claim below rests on a photograph.

- [Kitchener Cultural Heritage Landscape Study, data sheets](https://www.kitchener.ca/media/dvxhqmnm/dsd_plan_chl_study_appendix_6_chl_data_sheets.pdf), The Landplan Collaborative, December 2014, sheet L-NBR-12 for Mount Hope, Breithaupt, Gildner and Gruhn. It dates development there from the 1890s to 1920. It describes brick houses with wood trim, "minor variations in the form of porches, window placement, and roof design", a scale and spacing that is "very consistent", and a typical height of two to two and a half storeys. It says very few houses have been removed or replaced. Take the steady rhythm, the small differences and the nearly flat, unterraced yards.
- The same document's Warehouse District sheet says the population grew "in the two years between 1911 and 1913 from just over 15,000 to over 19,000", and that the workers' houses were the factories' immediate neighbours. Take the factory setting and the dates of the growth.
- [Kitchener population figures](https://en.wikipedia.org/wiki/Kitchener,_Ontario), census values as listed on Wikipedia: 9,747 in 1901, 15,196 in 1911 and 21,763 in 1921. They agree with the starting figure and the direction of growth.
- [Civic Centre Neighbourhood Heritage Conservation District Plan](https://www.kitchener.ca/media/5bojvng0/dsd_plan_heritage_plan_civic_centre.pdf), City of Kitchener, August 2007. It describes "well-preserved storey-and-a-half houses built by tradesmen and skilled workers from the factories", around a centre of larger homes. Some porches cross the entire front, some cover only the entrance, and many have a balcony above. It names the porch parts as columns and piers, floor and steps, skirt, railings and roof. Wood siding was rare on whole houses and more common on porch enclosures and gables. Take the porch forms and the half-storey houses.
- Appendix B of that plan lists each property. I parsed 243 legible rows from the text. Of 141 vernacular rows, 105 were plain and 36 were Berlin vernacular or Attic Gable, so 105 ÷ 141 = 74% were plain. The parse is imperfect. Take plain as the default for an unseen house.
- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), City of Kitchener, last edited 8 December 2026. It gives an outline, year, whole-number storeys, use and address for every building. Take identity, position, size, spacing and date. It has no porch, cladding or roof field, and most of its years for this period are marked as estimates.
- [What's in a name](http://mhbpna.blogspot.com/2016/09/whats-in-name_89.html), Mount Hope Breithaupt Park Neighbourhood Association, 16 September 2016. It says factory workers "lived in the area and walked to work in the factories". Take the link between the houses and the works.
- [From Arches to Turrets](https://www.aconwr.ca/blog/wp-content/uploads/2018/06/From-Arches-to-Turrets-Jun-6-18-2.pdf), Architectural Conservancy of Ontario, 6 June 2018. It separates Berlin Vernacular and Attic Gable from plainer houses by their decorated gables. Take the boundary with that sibling family.
- [City of Waterloo Municipal Heritage Register](https://www.waterloo.ca/media/v13nmqwg/waterloo-heritage-register.pdf), 3 July 2025. It names the style of each MacGregor-Albert house. None is recorded as a factory worker's house. Take it as a reason not to convert Waterloo houses without evidence.
- The installed map's fitted roofs in `public/assets/campus.json`, dated 13 December 2026. Plain gables on register-listed old houses have these rises over their half-spans: 0.77 at 88 Albert Street, 0.76 at 77 Dorset Street, 0.72 at 78 Fountain Street, 0.65 at 44 Young Street and 0.53 at 105 Albert Street. Hips range from 0.35 to 0.77. Eaves at 78 Fountain, 88 Albert and 108 Albert are 3.74, 4.41 and 4.63 m above ground. Take the steep gable and the low half-storey eave.

## Player experience

The player turns onto a flat, straight street. Brick house follows brick house at nearly the same size, with a narrow side yard between each pair. Steep front gables repeat down the block. The porches break the pattern: one runs the full width, the next is only a roof over the door, and another was closed in with clapboard and small windows. One owner painted the trim dark green, and another put vinyl over the back kitchen. The buff and red bricks come from one period, so the street still reads as one place.

Up close the brick has header courses, the window heads are shallow brick arches, and the porch steps lead to a real door. The player climbs four steps, stands under the porch roof and can look along the row of porches. From the back lane the brick house ends and a lower addition begins.

Good results look like this:

- A half-storey house has rooms under the slopes. Its upper windows are in the gable ends, and its eave is clearly lower than a two-storey neighbour's.
- Steps, porch floor and door line up, and the player can walk straight up without jumping.
- Two houses with the same body are told apart by porch, brick or trim, and a dated photograph always overrides the draw.

Bad results look like this:

- Every house has the same porch, or every house has a different shape.
- Decorated gables, turrets or triple gables appear on a house nobody has seen. They belong to other families.
- A porch covers an upper window, blocks its own steps, or stands on the sidewalk.
- Windows are painted on the wall, or a house changes appearance as the player walks toward it.

## Behaviour and numbers

All lengths are metres. **G** is the highest finished ground along the front wall. **W** is the main body's width along the street and **D** is the outline's depth. An observed or measured value always replaces a rule below.

### Which houses qualify

An offline row qualifies when all of these are true.

1. The city outline is active, residential, and in the use group `SINGLE/SEMI/DUPLEX`.
2. Its year is from 1890 through 1925. These are the item's own limits. Years 1889 and 1926 fail.
3. `STORIES` is 1 or 2.
4. Its shorter rectangle side is at most 11.73 m, the 95th percentile of the 2,902 candidates. A wider outline usually hides several parts, so a person must divide it. This limit is chosen.
5. Its area is at least 45 m². This limit is chosen, because it excludes only two very small outlines.
6. No dated evidence assigns it to another family. Decorated or triple gables go to `house-berlin-vernacular-attic-gable`, cube-like houses with a central dormer to `house-edwardian-foursquare`, and turrets to `house-victorian-italianate-queen-anne`.

A row with no style evidence becomes a plain house with `basis: inferred` and `confidence: low`. The 74% share above supports that default. It also means that roughly a quarter of the inferred rows may belong to a decorated family, about 0.26 × 2,734 = 711 houses. The audit must report this as a known uncertainty.

In Waterloo a house qualifies only with a dated source that identifies it as this type. The installed classification infers 1961 to 1980 for nearly every house on the current map, so it selects none.

### Storeys and levels

| `STORIES` | Built as | Reason |
|---|---|---|
| 1 | One and a half storeys | 7 of 12 houses matched to the Civic Centre list were 1½ storeys |
| 2 | Two storeys and an attic | 28 of 28 matched 2½-storey houses and 47 of 51 matched 2-storey houses carry this value |
| 3 | Held for review | No 2½-storey house in the match carried this value |

The value 2 also hides some half-storey houses: 11 of 18 matched 1½-storey houses carry it. An observed half storey wins.

| Level | Height above G | Source |
|---|---:|---|
| Ground floor and door sill | 0.60 | Chosen. The Civic Centre plan describes raised porch floors with steps and a crawlspace. |
| Porch floor | 0.56 | Chosen, leaving a 0.04 m sill |
| Upper floor | 0.60 + 2.741 = 3.341 | The shell's unmeasured storey |
| Top of wall, 1½ storeys | 3.341 + 1.20 = 4.541 | The 1.20 m knee wall is chosen. The result is within the measured 3.74 to 4.63 m. |
| Attic floor and top of wall, 2 storeys | 3.341 + 2.741 = 6.082 | The shell's unmeasured storey |

Pass the 0.60 m floor to the shell as an explicit family value, because its own default is 0.15 m. The foundation reaches 0.30 m below the lowest ground, as the shell requires. If the ground falls more than 0.90 m along the front wall, hold the row for review. That limit is chosen, since these streets have no steep lots.

### Roof

- A gable rises 0.75 for each metre of half-span. This is chosen near the top of the measured 0.53 to 0.77 range, because it gives the half storey usable rooms. It overrides the roof kit's 1 in 3, which would leave a median house with an upper room of only 1.20 + 4.045 ÷ 3 − 0.16 = 2.388 m at its peak.
- A hip rises 0.50 for each metre of half-span. This is chosen inside the measured 0.35 to 0.77 range. Only two-storey houses get a hip.
- The roof deck is 0.16 m thick, measured vertically, as in the shell and roof kit. Its finished top is on the roof plane and its underside is 0.16 m lower.
- The highest structural point is therefore wall top + rise. The deck takes its 0.16 m from the headroom below.
- Eaves project 0.294 m with a 0.16 × 0.025 m fascia, as in the roof kit. One brick chimney follows the roof kit's rule. Dormers appear only where observed.

| W | Gable rise | Top, 1½ storeys | Top, 2 storeys | Top, hip | Width with 1.74 m headroom, half storey | The same, attic |
|---:|---:|---:|---:|---:|---:|---:|
| 4.49, narrowest | 1.684 | 6.225 | 7.766 | 7.204 | 2.623 | none |
| 8.09, median for `STORIES` 1 | 3.034 | 7.575 | 9.116 | 8.104 | 6.223 | 3.023 |
| 8.42, median for `STORIES` 2 | 3.157 | 7.699 | 9.239 | 8.187 | 6.553 | 3.353 |
| 11.73, limit | 4.399 | 8.940 | 10.481 | 9.014 | 9.863 | 6.663 |

In a half storey the clear height at distance x from the outer wall face is 1.20 − 0.16 + 0.75x, so 1.74 m is reached at x = 0.933 m and the clear width is W − 1.867. In an attic it is 0.75x − 0.16, so the clear width is W − 5.067. An attic is a room when that width is at least 2.00 m, which needs W of at least 7.07 m. Otherwise it is storage without a floor plan. The 2.00 m limit is chosen as the least useful room. Under a hip the clear width is W − 7.60, so a hip attic is a room only from W = 9.60 m. The 1.74 m clearance comes from the shell. Half-storey ceilings are flat at 2.40 m, a chosen height, wherever the slope is higher.

### Body, porch space and rear wing

The outline is a roof and wall outline and may already include the porch. Its depth is therefore an upper limit, and the porch is taken out of its front so that it cannot land on the sidewalk.

1. Porch depth is 1.80 m. A stoop is 1.20 m. Both are chosen, enough for a chair beside a path and enough for one person at a door.
2. If D minus porch depth is at least 7.00 m, the front wall moves back by the porch depth. Otherwise the wall stays on the outline and a 1.20 m stoop projects from it, if the lot has space. If there is no space, use the door sill and steps inside the wall line, and report it. The 7.00 m limit is chosen as two rooms deep.
3. The remaining depth is the body. The main block is the smaller of the body and 1.30W for a front gable or hip, or 1.15W for a side gable. These ratios are chosen to keep a compact block.
4. If less than 2.00 m would remain behind the main block, the main block takes all of it. At 2.00 m or more the rest is a one-storey rear wing that follows the real outline.
5. A side gable whose main block then exceeds 1.15W becomes a front gable, because its ridge would be out of scale with the row.

The wing's wall top is 0.60 + 2.741 = 3.341 m above G. Up to 6.00 m deep it has a lean-to roof rising 1 in 3 toward the house. A deeper wing gets its own gable at 1 in 3. A rear upper window whose sill would be less than 0.15 m above the wing roof is left out, and that room takes a side window instead. For the 3.24 m wing at 44 Dekay Street the roof top is 3.341 + 1.080 = 4.421 m, above the upper sill's underside at 4.021 m, so the rule applies there. These wing values are chosen.

### Windows and doors

| Opening | Rule |
|---|---|
| Front door | Centre 0.25W from the left or right corner. The shell's rough opening is 1.10 × 2.16 m. The door family's stock entry leaf is 0.9204 × 2.044 m, about 1.010 × 2.089 m with jambs and head. Wood trim fills the rest. |
| Front parlour | Centre 0.68W from the door's corner. One window below W = 7.00 m, two from 7.00 m, with centres 1.25 m apart. |
| Upper front, two storeys | Two windows, at 0.30W and 0.70W |
| Upper front gable, half storey | Two windows at the same positions from W = 7.94 m, and one centred window below that. Below W = 4.76 m the centred window is a chosen 0.80 × 1.30 m. |
| Attic front | One 0.80 × 1.10 m window, sill 0.60 m above the attic floor, from W = 6.30 m. None under a hip. |
| Side walls | At 1/3 and 2/3 of the main block's depth, on the ground floor and on a full upper floor |
| Rear | One door and one window below, two windows above |
| Basement | Two 0.80 × 0.40 m hoppers per side, with the head 0.40 m above G and a window well |

The hopper is a custom cut of the window family's 1.00 × 0.60 m default. That family's clear well is 1.40 m wide and 0.80 m deep, so leave a hopper out where the side yard cannot hold it. The slab underside is at 0.60 − 0.18 = 0.42 m, only 0.02 m above the head, so the request must name the foundation lintel as the head support instead of the shell's normal 0.20 m strip. If the shell refuses it, leave the hopper out and report it.

Use the window family's arched two-over-two at 1.00 × 1.50 m with its sill 0.75 m above the floor. All positions are chosen, because no dated front elevations could be read. They keep the off-centre door and paired upper windows of a narrow front.

The 7.94 m limit comes from the roof. An upper window's head is 0.75 + 1.50 = 2.25 m above the floor and needs a further 0.20 m strip. The deck's underside reaches 2.45 m at x = (2.45 + 0.16 − 1.20) ÷ 0.75 = 1.880 m, and the window's outer edge is at 0.30W − 0.50, so W must be at least 7.934 m, rounded up to 7.94. A centred window needs W ÷ 2 − 0.50 ≥ 1.880, or W of 4.76 m. The smaller window's head is at 2.05 m, so it needs W ÷ 2 − 0.40 ≥ (2.25 + 0.16 − 1.20) ÷ 0.75 = 1.613, or W of 4.03 m. At 4.49 m it fits. The attic window needs 0.75 × (W ÷ 2 − 0.40) − 0.16 ≥ 1.90, so W must be at least 6.294 m, rounded up to 6.30.

At W = 4.49 m the door opening ends 1.673 m from its corner and the parlour window starts at 3.053 − 0.500 = 2.553 m, leaving 0.880 m of wall. At 11.73 m the window pair ends at 7.976 + 0.625 + 0.500 = 9.101 m, leaving 2.629 m.

Leave windows out of a side wall that is less than 1.20 m from the next house. This is chosen for light and view. The candidates include 84 eligible houses with a gap from 0.05 to below 1.20 m. Another 51 touch their neighbour within 0.05 m and share a 0.20 m party wall. A touching pair is planned as one roof request, with mirrored doors at the outer corners.

### Porch forms

| Draw | Form | Shape |
|---|---|---|
| 0–44 | Full width | W wide, 1.80 m deep |
| 45–74 | Entrance only | 2.40 m wide, centred on the door and moved inside the wall ends |
| 75–84 | Two-storey | Full width with a balcony. Used on a two-storey front gable only, otherwise full width. |
| 85–94 | Enclosed | Full width, clapboard to 0.90 m, windows above and an outer door |
| 95–99 | Stoop | Concrete, 1.50 × 1.20 m, with a 0.60 m hood |

The Civic Centre plan names the first three forms and porch enclosures, but gives no counts. The shares are chosen. This item's porch is a fallback. Once `porches-steps-and-stoops` ships, that item owns the porch and receives the form, depth, heights and door line.

- **Supports.** Put a brick pier 0.45 m square and 0.75 m high at each end and on each side of a 1.40 m step opening, with centres 0.925 m from the door centre. A wood post 0.15 m square stands on each pier. If two pier centres are closer than 0.60 m, keep the end pier. Add equally spaced piers where a span between centres exceeds 3.60 m. These sizes are chosen.
- **Checks on that rule.** At W = 7.68 m the door is 1.920 m from its corner, and the piers are at 0.225, 0.995, 2.845, 5.150 and 7.455 m. At W = 4.49 m the door is at 1.123 m, the near step pier would be at 0.198 m and merges with the end, and the steps still begin at 0.523 m, clear of the pier edge at 0.450 m.
- **Steps.** The number of rises is the porch floor height above the ground at the foot, divided by 0.18 m, less 0.000001, and rounded up. The small subtraction matters because 0.54 ÷ 0.18 is slightly more than 3 in JavaScript. Each going is 0.28 m and the steps are 1.20 m wide. A 0.56 m floor gives 4 rises of 0.140 m and a run of 3 × 0.28 = 0.84 m. A 0.72 m floor gives 4 and a 0.721 m floor gives 5. At 0 or less there are no steps. The limits are chosen for an easy climb.
- **Roof.** There is 2.30 m clear under a 0.25 m beam. The roof rises 1 in 4, so it meets the wall at 0.56 + 2.30 + 0.25 + 0.45 = 3.56 m, which is 0.461 m below the upper window sill's underside at 4.021 m. An enclosed porch uses the same roof.
- **Balcony.** Its floor is at 3.341 − 0.04 = 3.301 m, with a 0.20 m floor structure. This leaves 3.301 − 0.20 − 0.56 = 2.541 m below. One upper window becomes a door. The balcony roof meets the wall at 3.301 + 2.10 + 0.25 + 0.45 = 6.101 m, below the attic sill at 6.682 m.
- **Railings.** They are 0.90 m high on a porch and 1.07 m on a balcony, both chosen. Every open edge except the steps has one.

### Finishes and owners' changes

Compute each draw with the material library's existing `hash(id, 'house-factory-worker-houses', purpose)`, divide by 2³², multiply by 100 and round down. The smallest result is 0 and the largest is 99. The ID is the city `BUILDINGID`. The same house therefore looks the same on every computer and in any loading order.

| Purpose | Draw and result |
|---|---|
| `roof` | 0–74 front gable, 75–84 side gable, 85–99 hip. A half-storey hip becomes a front gable. |
| `hand` | 0–49 door on the left as seen from the street, 50–99 on the right |
| `brick` | 0–39 buff `#C49C62`, 40–99 red `#994F39`, both from the palette |
| `painted` | 0–9 painted brick, using the palette's swatch 0 |
| `reclad` | 0–5 whole house in vinyl siding, replacing the brick and paint results |
| `trim` | 0–59 chalk `#e2dbca`, 60–74 green `#404d3c`, 75–84 red-brown `#733930`, 85–94 brown `#75503a`, 95–99 blue-grey `#384447` |
| `gable` | 0–69 brick gable, 70–99 cement shingle gable `#C2C1AD`, a later owner's change |
| `wing` | 0–59 the house's brick, 60–79 clapboard, 80–99 vinyl |

The 40 to 60 brick split belongs to the palette. The other shares are chosen, and the sources support only their order: brick is normal, painted brick exists at 37 Lancaster Street East, and full siding is rare. Lime mortar, brick size and bond come from the palette. Its only shingle siding is asbestos cement, so it has no wood shingle to request. It has no trim colors either: chalk is the reference bay's wood coat, and the other four are the door paints already in `src/city-homes.ts` and the door family's `fit.ts`. Door leaf, panel and storm door choices stay with the door family.

After the draws, go along each side of a street in address order. If a house has the same porch, brick and trim as the previous house, move its trim to the next color in the table, wrapping at the end. Skip this if the trim was observed, or if the houses are more than 30 m apart. In the offline data 123 of 1,727 neighbouring pairs needed the change. `neighbourhood-variety-control` replaces this local rule when it ships.

## States and edge cases

- **Loading.** A house is `planned`, `staging`, `ready`, `failed` or `removed`. The old house stays visible until every required part is staged. One update then hides the old drawing, flight-view roof and wall barriers and shows the new house.
- **Failure.** Catch each house's failure inside this item's own streaming provider, because an error that leaves `stage` fails the whole area for every feature. Keep or restore the old house, report the building ID, stage and reason once, and leave other houses alone. An error thrown from `setup` stops every feature and the map, so `setup` only registers and loads no house data. A failed optional part, such as a chimney, also fails the house, because a half-built house would be visible.
- **Late results.** Each load has a generation number. A result from a cancelled or older generation is released and never shown.
- **Restart.** Nothing visual is saved, because the plan is repeatable. Door and damage changes are saved by their owners under stable part keys. After a restart the house loads first and those changes follow.
- **Missing rooms.** Until the interior service reports rooms ready, both doors are bound as `ready: true, locked: true`, which is how the door family keeps a roomless door shut. Windows show the window family's closed-room view.
- **Missing ground.** Do not publish a house without confirmed ground. If the ground changes later, plan again and swap once the player is not standing on the porch.
- **Player inside the footprint.** If the player's body overlaps a new wall or porch, delay publication until the body is clear. Nothing pushes the player.
- **Walls and glass.** The player cannot act through a wall, window, railing or porch floor. A person on the porch can reach the front door, and a person below it cannot.
- **Player contact.** A walking body stops at a pier, post, railing or closed door. The player's velocity into it becomes zero and the house part does not move. On the steps and porch floor the feet follow the walkable surface through the outdoor floor hook described under Interfaces, which does not exist yet.
- **Vehicle contact.** The damage model lowers a part's condition from 100 to 0. It holds no mass. Register piers as kind `fixture` with profile `masonry`, and posts, steps, floor and roof spans as `fixture` with profile `wood`. Give the masses to physics when a broken part becomes a loose body. A brick pier is 0.45 × 0.45 × 0.75 × 1,800 = 273 kg, and a post with 1.55 m showing is 0.15 × 0.15 × 1.55 × 500 = 17.4 kg. The vehicle takes the opposite impulse through its own owner. The brick density is the roof kit's and the softwood density is chosen.
- **Lost support.** The damage model does not know what holds up what, so this item owns the rule. It subscribes to damage events. When two neighbouring posts reach 0, it breaks the porch roof span between them and releases it to physics. The main wall and roof stay. A broken step or floor part closes its walking route in the same update.
- **Unusual source rows.** A zero-area ring, a self-crossing ring, a duplicate ID or a missing year is listed for review. A missing address still allows a house, but removes it from the neighbour rule. One eligible row has no address.
- **A house with several units.** `duplex-triplex-conversions` changes the doors and adds stairs. This item supplies the unchanged body.

## Interfaces

### Files

Put runtime code and `thing.ts` in `src/things/house-factory-worker-houses/`. Put the planner, Blender source, fixtures and checks in `tools/things/house-factory-worker-houses/`. Put exports and the placement family in `public/assets/things/house-factory-worker-houses/`. Follow [feature modules](feature-modules.md), [placement data](placement-data.md) and the [asset pipeline](asset-pipeline.md).

### Provided

- `planHouse(record, ground, evidence)` runs in Node and in the game. It returns an immutable plan with the city, building ID, revision, levels, body, wing, roof request, openings, porch request, finishes, draws and the basis of each field, or a named refusal. The same inputs give the same bytes.
- `house(id)` returns the published plan and state, or null for a building outside this family.
- `housesIn(rect, signal)` returns a releasable list ordered by building ID. A cancelled call returns no partial list.
- `porchFor(id)` returns the form, floor height, door line, step foot, supports and walkable polygons.
- `onHouse(listener)` reports `ready`, `changed`, `failed` and `removed`, replays the current state once and returns a remover. A listener that throws cannot stop another one.
- `audit(city)` returns totals for eligible, planned, shown, unavailable, review and failed rows, plus every draw.

I searched the wishlist for items that depend on this one and found none. `porches-steps-and-stoops`, `duplex-triplex-conversions`, `house-exterior-services`, `house-numbers-and-mailboxes` and `per-house-facade-fitting` can use the functions above.

### Used

The door family, classification, placement data, world streaming, level of detail, navigation, damage model, performance budget, capture harness and material library are built. The other services below have specs but no code. List only built items in `requires`, because a missing required item stops the host. The host has no optional lookup: `ctx.get` throws for any item that is not in `requires`. The unbuilt services are therefore reached through one local adapter file. When a service ships, the same change adds it to `requires` and replaces its adapter.

- [Building shell](building-shell-generator.md): send the kit to `planShell` offline and publish with `stageShell`, `shell`, `applyShellState` and `onShell`.
- [Roof kit](roof-kit.md): call `planRoof(record, volume, options)` with the observed or drawn form, the rise and `stageRoof` for the result. Shingle color is the roof kit's draw.
- [Residential windows](residential-window-family.md): call `planWindow` and `stageWindow` with the arched two-over-two request.
- [Facade palettes](facade-material-palettes.md): call `resolveFacade` and `bindFacade`. Give the house, wing, piers and porch separate parts, and give the wing its own year.
- [Exterior doors](exterior-door-family.md): call `ExteriorDoors.bind(owner, revision, records)` with a larger revision on each bind, and `subscribe(key, listener)` once per door. Send the trimmed cut, not the shell's rough opening. The family accepts a stock leaf only within 0.001 m of 0.9204 × 2.044 m, with `ready` true and trim of at least 0.045 m.
- [Classification](building-classification.md): read `get(id)`. This item's dated evidence is offered to its offline build and does not change it during play.
- [Interior layout](interior-layout-generator.md): receive the floor outlines, knee walls, roof slopes and openings. It owns every room and stair.
- [Residential lots](residential-lot-layout.md): use `lotsIn` and `fits` to confirm steps and porch space. Without it, keep them inside the outline and report the lot as unverified.
- [World streaming](world-streaming.md) stages pages, [level of detail](level-of-detail.md) selects models through `registerPart` and `registerOpening`, [navigation](navigation.md) takes steps and porch routes through `registerNetwork` and closes them through `change` with a larger revision, and the [damage model](damage-model.md) receives each part through `registerPart`. Its automatic binding does not find these parts.
- **Outdoor floor hook, delivered by milestone 1.** `Physics.height` in [physics](../../src/physics.ts) has no way to add a porch. Its `patioHeight` slot holds one function and `src/vietnam.ts` already uses it. Without a hook, the player's feet stay on the ground under the porch. Add `registerFloor(owner, polygons)`, which returns a remover, throws on a duplicate owner, and returns the highest registered surface within 0.31 m above the feet. That step limit is chosen to match the existing ground sweep. It must leave every current height unchanged when nothing is registered.
- `registerNetwork` serves residents and never moves the player. Navigation reads height from `phys.plan.floor` and refuses a step above 0.32 m, so milestone 1 must also make it read the new hook. Otherwise residents would walk at ground level through the porch.
- **Heritage data.** `kitchener-heritage-districts` is built and stores 5,392 Kitchener outlines, read on 19 December 2026. Of these, 595 match this item's query, but none is a Dekay Street test house. Use its `forBuilding` for dated evidence, not as the source list.

The full 2,902-row source and the 15 Dekay Street outlines are not in the project today. Milestone 1 must save the 15 rows, and milestone 5 the full extract, each with its address, licence, date and digest. The game never asks the city's server for them.

Until a service ships, milestones 1 to 4 use a small adapter in the test build with the same call shape. The adapters supply plain walls and roof planes, simple window frames, flat palette colors and closed rooms. A check passed with an adapter says so in its result and runs again with the real service. The live map changes only when the real shell, roof, window and palette services are present.

### Existing code

Keep `homeEntries`, `homeDoor`, `homeFacade`, `clearSpans`, `addressPlate`, `citySkin`, `cityOutline` and `pitchedRoof`. All other houses use them. Delete nothing. When a real house on the installed map is adopted, exclude its building ID in these places:

- `Architecture.update` and `make` in [buildings](../../src/buildings.ts).
- The roof loop in the [flight view](../../src/aerial.ts). It builds one merged mesh once from a running random sequence. A skipped house must still advance that sequence, and a later swap must mask or rebuild the mesh, or other roofs change.
- Its wall barriers, which must be masked again whenever [world streaming](../../src/things/world-streaming/local.ts) reloads a page.
- The [skyline](../../src/city-skyline.ts), only for a house of 12 m or more. The tallest planned house is 11.03 m, so this family never reaches it.

Preserve the results of `tests/city.test.mjs`, `tests/city-survey.test.mjs`, `tests/west-villas.test.mjs`, `tests/world-view-build.test.mjs`, `tests/home-life.test.mjs` and `tests/yard-life.test.mjs`.

## Coverage

This item covers both cities. The counts come from one query of the Kitchener layer on 23 December 2026: `YEAR_BUILT` from 1890 to 1925, `STATUS='ACTIVE'`, `CATEGORY='RESIDENTIAL'` and `SUBCATEGORY='SINGLE/SEMI/DUPLEX'`.

| Kitchener rows | Count |
|---|---:|
| All candidates | 2,902 |
| Planned automatically | 2,734 |
| Of these, 1½ storeys and 2 storeys | 720 and 2,014 |
| Review: `STORIES` 3 | 21 |
| Review: shorter side over 11.73 m | 145 |
| Review: area under 45 m² | 2 |

The total is 2,734 + 21 + 145 + 2 = 2,902. The planned rows stand on 207 named streets. The middle half of all candidate widths runs from 7.76 to 9.22 m, and the middle half of the gaps from 2.56 to 5.91 m. The median distance to the nearest of three checked factories, Krug Furniture, 60 Victoria Street North and the Lang Tannery, is 1,031 m in a straight line. That is about nine minutes at the game's 1.93 m/s walk, so the houses are within walking distance of the works.

Applying the draws to the 2,734 rows gives these totals before any observation.

| Field | Result |
|---|---|
| Porch | 1,377 full width, 850 entrance only, 134 two-storey, 244 enclosed, 129 stoop |
| Roof | 2,258 front gable, 179 side gable, 297 hip |
| Brick draw | 1,116 buff, 1,618 red |
| Painted and reclad draws | 280 and 170, which can overlap |
| Rear wing | 923 houses |
| Too shallow to set back the front | 36 houses |

A new source release has new totals and must come with a difference report. It is never forced to match these.

No candidate is on the installed map. The nearest, 177 Esson Street, is 2,328 m from its centre, and `insideWorld` in `src/geo.ts` stops the player at 1,300 m. Those houses are planned offline and listed as `unavailable` until Kitchener's map area ships and that boundary includes it. Waterloo starts with zero automatic houses. The register-listed houses on Albert, Central, Dorset, Fountain, Spring and Young streets go to a review list, and each needs a dated source before it can change.

### Test street

The test build places 14 Dekay Street houses on grass at the University of Waterloo playing fields by moving every outline −3,977.00 m east and −1,732.50 m south. Directions and spacing do not change. The site is around (−800, −470). The map marks parts of it as a soccer and a baseball pitch, so pitch lines may show. The check positions are at least 88 m from every mapped building, 13 m from every tree and 5 m from every path. Check the outlines themselves when milestone 1 saves them. The ground around the street runs from about 9.3 to 10.2 m. The fixture is never loaded in the live game.

| House | Building ID | Year | Build | W × D | Drawn result |
|---|---:|---:|---|---|---|
| 33 | 2008080 | 1913 | 1½ | 9.03 × 11.05 | Enclosed porch, buff |
| 35 | 2008025 | 1912 | 1½ | 8.88 × 12.33 | Full porch, painted, shingle gable, green trim |
| 41 | 2007960 | 1905 | 2 | 9.47 × 16.19 | Entrance porch, red, 2.08 m vinyl wing |
| 43 | 2007882 | 1905 | 2 | 8.12 × 12.43 | Full porch, painted, blue-grey trim |
| 47 | 2007826 | 1916 | 2 | 8.74 × 10.76 | Entrance porch, buff, red-brown trim |
| 49 | 2000075 | 1919 | 2 | 8.41 × 13.42 | Full porch, vinyl siding |
| 34 | 2008058 | 1914 | 2 | 7.82 × 13.98 | Entrance porch, buff, 2.02 m vinyl wing |
| 36 | 2008008 | 1915 | 1½ | 8.20 × 13.72 | Full porch, red |
| 40 | 2005965 | 1900 | 2 | 8.22 × 12.85 | Full porch, red, green trim from the neighbour rule |
| 42 | 2007902 | 1918 | 2 | 8.43 × 15.96 | Entrance porch, red, 3.20 m clapboard wing |
| 44 | 2007860 | 1914 | 2 | 7.67 × 15.01 | Full porch, buff, green trim, 3.24 m brick wing |
| 46 | 2000107 | 1920 | 2 | 9.69 × 14.53 | Entrance porch, buff |
| 48 | 2000027 | 1913 | 2 | 7.68 × 14.54 | Full porch, red, green trim, 2.75 m brick wing |
| 50 | 2000213 | 1918 | 2 | 7.61 × 14.72 | Full porch, buff, shingle gable, 3.03 m clapboard wing |

House 39, ID 2005995, has `STORIES` 3. The test street leaves its place empty and reports it for review. All 14 houses draw a front gable, or a side gable that rule 5 turns into one. Hips, side gables and two-storey porches use forced fixtures on these lots. The outlines sit about 0.24 rad off square to the line of the street, so each front steps back slightly from the last. Keep that offset, because it comes from the source.

## Art direction

The body is plain. Interest comes from real brick depth, arched window heads, thick sills, turned shadow under the porch and paint that has aged. Use separate materials for brick, mortar, wood trim, shingle, siding, concrete and glass, and separate collision for every breakable group. Porch wood wears first on step edges, the floor in front of the door and the lower 0.30 m of posts. That height is chosen for splash wear. Buff and red bricks must not become orange or yellow under evening light.

Make the porch parts, water table, frieze board and gable trim in a repeatable Blender script and export GLB files in metres. Compose the walls offline from shared modules. Stretch no brick, post or railing: repeat whole parts and cut the last one.

The approved reference asset is the brick house window `bay` in the [art reference set](art-reference-set.md). Open it with `referenceFor('roof-kit', 'bay')`, which serves the same approved bay, and compare it at the same distance and light. Until it is approved, use the asset pipeline's labelled bench calibration and report the bay comparison as pending.

### Detail and cost

| Parts this family owns, per house | Triangles |
|---|---:|
| Full: walls, trim, porch and steps | 9,000 |
| Middle: the same silhouette with merged trim | 1,800 |
| Far: closed outer form with baked openings | 120 |

At most 25 planned houses stand within 60 m of any one of them, around 58 Hohner Avenue. At most 76 stand within 120 m, around 63 Hohner Avenue. Limits for 76 houses are below. Each house also casts its shadow from the far form.

| Device | Full, middle, far | Triangles |
|---|---|---|
| Laptop | 4, 14, 58 | 36,000 + 25,200 + 6,960 + 9,120 shadow = 77,280 |
| Phone | 2, 8, 66 | 18,000 + 14,400 + 7,920 + 9,120 shadow = 49,440 |

These are within the [performance budget](performance-budget.md)'s first shares of 100,000 and 50,000 triangles. The counts of 4, 14 and 58, and 2, 8 and 66, are targets. The level-of-detail service keeps a house at full detail until its `proof` passes. Give each house its own `batch` name there, because parts that share a name and choose different levels all fall back to full detail. Join the houses in this family's own meshes when `apply(level)` runs: one opaque and one glass mesh per level. Three levels need 6 calls and the shadows need at most 2, so the total is 8, within both the 32 and 16 call shares. The far forms share one 1,024 × 1,024 atlas with two compressed maps and mipmaps, or 2 × 1,024² × 4 ÷ 3 = 2,796,203 bytes. These limits are chosen, and nothing has been timed.

Doors, windows and roofs are charged to their own families. Measure them separately with the same street. The whole scene must stay within 1,500 calls and 5,000,000 triangles on the laptop, and 1,200 and 4,000,000 on the phone, or 1.2 times the measured baseline if that is smaller. Milestone 4 must measure that baseline first. If the image comparison requires more than 4 or 2 full houses, keep the fuller models and ask for a larger share. Never hide the difference with fog, blur or an earlier switch.

## Milestones

```json
[
  {
    "title": "Build one two-storey brick house a player can walk up to",
    "goal": "On the test street, plan and publish 48 Dekay Street with its brick body, front gable, real openings, full porch, four steps and closed door, add the outdoor floor hook that lets feet stand on its porch, and swap it in and out safely."
  },
  {
    "title": "Add the storey-and-a-half house and every roof form",
    "goal": "Build 36 Dekay Street with rooms under the slopes, and prove front gables, side gables, hips, narrow fronts and wide fronts at their limits."
  },
  {
    "title": "Vary porches, paint, siding and rear additions",
    "goal": "Deliver all five porch forms, the seeded finishes, rear wings, party walls and the neighbour rule, with observed values always winning."
  },
  {
    "title": "Show the whole Dekay Street test row at full speed",
    "goal": "Publish all 14 houses together with matched detail levels, porch damage, late-load recovery and measured calls and triangles for the densest group."
  },
  {
    "title": "Cover both cities and publish wherever the map exists",
    "goal": "Plan or explain all 2,902 Kitchener rows, list Waterloo houses for review, publish every planned house on an installed page, and report the rest as unavailable."
  }
]
```

## Acceptance checks

### Common setup

These cases were worked out from the source code and map data and have not been run. Milestone 1 supplies `node tools/things/house-factory-worker-houses/check.mjs --case N --out DIR`, which runs [capture harness](capture-harness.md) cases into a new folder outside the project.

Every case uses `device: desktop`, `viewport: [1440, 900]`, `when: 2026-10-06T13:00:00-04:00`, `sky: Clear` and `seed: 37` unless a check says otherwise. `wait` holds `game`, `fonts`, `terrain`, `pose` and `house-factory-worker-houses/settled`. A gate fails after 90 seconds. `pose` is `[east, south, yaw, pitch]` with pitch 0.08. Yaw 0 faces north, positive yaw turns west and positive pitch looks down. A wide view is a second camera `{type: fixed, at: [east, height, south], angles: [yaw, pitch]}` with the harness's 56 degree lens. Heights in `at` are absolute.

Milestone 1 registers a capture adapter with `registerCapture('house-factory-worker-houses', …)`. Its `prepare` accepts `street` (`none`, `one` or `all`), `houses`, `force`, `failAt`, `holdAt`, `removed` and `detail`. An unknown field, form, stage or house number is an error, never ignored. `settled` opens when every requested house is ready, failed or deliberately held. `observe` returns the player's position, house states, plans, measured parts and events. Inputs start at tick 60, at 60 ticks per second. Walking speed is 1.93 m/s.

G is read from the finished ground, and the values below come from the nearest 2 m grid point. If the recorded G differs, add the relative heights to it. The tolerance is 0.01 m. A blocked pose or a tree in front of the named part fails the setup, and the pose must be corrected before judging.

1. Milestone 1, normal view. Load only 48 Dekay Street. Stand at −819.73 m east, −488.83 m south, yaw −1.1192, 11 m before the porch. Run two separate cases, because a case has one fixture state. With `street: none` see grass and no house. With `street: one` see a red two-storey house with a plain front gable, a door on the right, a paired parlour window on the left, two arched windows above and one small attic window. With G near 9.52 m, require the door sill at 9.52 + 0.60 = 10.12 m, the upper floor at 12.861 m, the wall top at 15.602 m and the roof's highest structural point at 9.52 + 8.962 = 18.482 m.

2. Milestone 1, wide view. Keep the player from check 1. Put the camera at (−830.34, 26, −499.25), yaw −1.7072, pitch 0.4438. It looks at (−805.34, 14, −495.82). See one house, one chimney, a full-width porch and a lower brick wing at the back. Require W = 7.68 m, a main block 9.99 m deep and a wing 2.75 m deep. Their sum with the porch is 9.99 + 2.75 + 1.80 = 14.54 m.

3. Milestone 1, porch walk. Stand at −811.55 m east, −490.67 m south, yaw −1.1192. This is on the door line, 2.00 m before the first step. Hold `KeyW` from tick 60 to 300, enough for 4 × 1.93 = 7.72 m. The door is 2.00 + 0.84 + 1.80 = 4.64 m away, so the player's 0.30 m body must stop about 4.34 m from the start. This needs the outdoor floor hook that milestone 1 delivers. The feet rise 0.56 m in 4 rises of 0.140 m, with no jump and no fall event. Then hold `KeyS` from tick 330 to 570 and require a return to the ground. In a second case start 2.00 m to the left of the same point, walk forward, and require the pier or railing to stop the player without moving.

4. Milestone 1, edge cases. Ask the planner for porch floors 0, 0.18, 0.54, 0.56, 0.72 and 0.721 m above the foot. Require 0, 1, 3, 4, 4 and 5 rises. Ask for years 1889, 1890, 1925 and 1926, and require refusal, a plan, a plan and refusal. Ask for shorter sides 11.73 and 11.74 m, and require a plan and a review result. Use `failAt` to throw inside the adapter at each of the shell, roof, window, door, finish and porch stages, one case each. Do not remove a file, because the harness aborts on any failed request or page error. Each run reports one `failed`, no `ready` and no visible part.

5. Milestone 2, normal view of a half storey. Load only 36 Dekay Street. Stand at −781.85 m east, −442.03 m south, yaw −1.1107. See a lower red brick house with two arched windows inside its front gable and no full upper storey. With G near 10.00 m, require the wall top at 14.541 m. The rise is 8.20 ÷ 2 × 0.75 = 3.075 m before rounding of the width, and the highest structural point is within 0.01 m of 17.616 m.

6. Milestone 2, wide view of both heights. Keep the player from check 5 and load houses 36 and 40. Put the camera at (−780.12, 24, −427.26), yaw −0.5227, pitch 0.3772, looking at (−767.52, 14, −449.13). House 40's wall top is 6.082 − 4.541 = 1.541 m higher above its own ground. Require both roofs to be steep front gables and no upper windows in house 36's side walls.

7. Milestone 2, roof forms and size limits. At check 1's pose force a front gable, a side gable with a main block 8.00 m deep, and a hip. For W = 7.68 m the front gable's rise is 2.880 m and its top is 8.962 m. The hip's rise is 1.920 m and its top is 8.002 m. The side gable's rise is 8.00 ÷ 2 × 0.75 = 3.000 m and its top is 9.082 m. Forcing a hip on house 36 must give a front gable. Then plan W = 4.49, 7.93, 7.94 and 11.73 m at 1½ storeys. Require 1, 1, 2 and 2 upper front windows and tops of 6.225, 7.515, 7.519 and 8.940 m. The window at 4.49 m is the 0.80 × 1.30 m one. No window corner may be closer than 0.20 m to the roof's underside, measured vertically.

8. Milestone 3, normal view of porch forms. Repeat check 1's pose with `force` set to each of the five porch forms. The full, entrance-only, two-storey, enclosed and stoop forms must all lead to the same door. Entrance-only is 2.40 m wide. The two-storey balcony floor is 3.301 m above G, its underside leaves 2.541 m, and a door replaces one upper window. On the enclosed form the outer door and front door both stay shut. Force a two-storey porch with a hip and require a full porch instead.

9. Milestone 3, wide view of additions. Load houses 42 and 44. Stand behind 44 at −774.44 m east, −486.27 m south, yaw 2.0107. Put the camera at (−773.43, 26, −500.56), yaw 2.7295, pitch 0.5139. See a brick wing on 44 and a clapboard wing on 42, both one storey high. The wings are 3.24 and 3.20 m deep within 0.02 m. The rear windows that the wing roof would cut are missing, and the affected rooms have side windows.

10. Milestone 3, draws and neighbours. Plan the 14 fixtures and require the table in Coverage exactly. Reverse the input order and require identical bytes. Draws of 0 and 99 must be accepted, and 100 must never occur. Give two neighbours the same porch, brick and chalk trim. The second becomes green. Mark its trim as observed and it stays chalk. Place two copies with a 0.04 m gap and require one 0.20 m party wall and no windows in it. At 0.05 m require two walls. At 1.19 m require no facing side windows, and at 1.20 m allow them.

11. Milestone 4, normal street view. Load all 14 houses. Stand at −765.26 m east, −423.46 m south, yaw 0.6930, looking along the street. See two rows of brick houses with mixed porches and one vinyl-clad house, and a gap where 39 is held for review. No two neighbours on one side share porch, brick and trim. Hold `KeyW` from tick 60 to 1860. The path is 30 × 1.93 = 57.9 m long. Require no missing or doubled house, no blocked step and no visible change of model.

12. Milestone 4, wide street view. Keep the player from check 11. Put the camera at (−754.40, 44, −410.38), yaw 0.6930, pitch 0.4033, looking at (−802.31, 12, −468.08). See the regular spacing and the small step between fronts. Require exactly 14 `ready` houses and one review row. Repeat with `sky: Rain` and require the same parts, with no water passing through a porch roof if the weather owner supports shelter.

13. Milestone 4, damage and late loads. At check 1's pose the adapter's `removed` field sends damage contacts that bring two neighbouring porch posts to condition 0. The damage model has no remove call. This item's support rule must then break the porch roof span between them in that update, while the main house stays. Bring the second step to 0 the same way, and require its floor polygon to go and its walking route to close. In another case hold the window stage, cancel the page, load it again and release the held result. Only the newer generation may appear. Park the player inside the planned porch before loading, and require publication to wait until the player leaves.

14. Milestone 4, detail comparison. At the poses in checks 1, 5, 8 and 9, compare full detail with each reduced level at the distance where the game selects it. Freeze light, weather, people and exposure. If the service never selects a reduced level there, report that level as unproven, not passed. Require the same object mask and a maximum difference of 1 out of 255 in each color channel at every pixel. A test difference of 1 passes and 2 fails. Then use fixed cameras from 10 to 120 m from house 48 at every 10 m, which is 12 positions in two cases of six. If a switch fails, keep the fuller model.

15. Milestone 4, performance. The builder's Apple silicon Mac mini decides this check. In the private bench place 76 test houses at the relative positions around 63 Hohner Avenue. Use the performance budget's laptop view of 1,280 × 720 and phone view of 844 × 390. This family's parts, shadows included, must use at most 8 calls and 77,280 triangles on the laptop setting, and 8 and 49,440 on the phone setting. Report doors, windows and roofs separately. At check 11's view require whole-scene totals of at most 1,500 and 1,200 calls. Use the lower limit if 1.2 times the measured baseline is smaller. The capture harness runs on virtual time and cannot measure frame time, so use the performance budget's own runner for it. Frame limits of 20 ms at the 95th percentile and 50 ms maximum on the reference laptop, and 35 and 70 ms on the reference phone, stay unproven until those devices are used. Unload and require no remaining house, listener or private buffer.

16. Milestone 5, whole-city audit. On the frozen source require 2,734 planned rows and 168 review rows, made of 21, 145 and 2, for a total of 2,902. Require 720 half-storey and 2,014 two-storey plans, 207 streets, unique building IDs and no unexplained row. The lowest and highest planned roof tops are 6.37 and 11.03 m, within 0.01 m. Every inferred row states its basis and low confidence. Waterloo has zero automatic plans and a named review list.

17. Milestone 5, normal and wide views on the real map. These poses are about 3,400 m from the map centre, outside today's 1,300 m boundary, so the harness rejects them now. Today only the last sentence of this check can run. When Kitchener's page is installed and `insideWorld` includes it, undo the test move by adding 3,977.00 m east and 1,732.50 m south. Check 1's pose becomes 3,157.27 m east, 1,243.67 m south with the same yaw. Check 12's camera becomes (3,222.60, G + 34, 1,322.12) with the same angles, where G is the ground at that point. Recompute all heights from the real ground. Every planned house on the page is `ready` or has a named physical refusal, and no old copy remains. Before that page ships, require all planned Kitchener rows to be `unavailable` and none to be counted as shown.

18. Milestone 5, unchanged map. In the live build stand at 246.28 m east, −244.24 m south, yaw −1.15, beside University Shops Plaza. Compare images with this feature on and off. Require a maximum difference of 0 and identical collision. Repeat at check 1's pose and require open grass, with no test house. This proves that the fixture stays out of the live game.

## Out of scope

- Decorated and triple gables belong to `house-berlin-vernacular-attic-gable`, larger cube-shaped houses to `house-edwardian-foursquare`, older decorated houses to `house-victorian-italianate-queen-anne`, earlier cottages to `house-waterloo-vernacular-cottage`, and later planned streets to `house-interwar-boulevard-suburbs`.
- Finished porches, ramps and porch furniture belong to `porches-steps-and-stoops`. This item keeps only its fallback and the porch request.
- Rooms, stairs and basements belong to the interior layout generator and the enterable interior runtime.
- Garages, meters, mailboxes and house numbers belong to `detached-garages`, `house-exterior-services` and `house-numbers-and-mailboxes`.
- Extra units and outside stairs belong to `duplex-triplex-conversions`.
- Decay, renovation and seasonal decorations belong to `property-condition-and-wear`, `renovation-and-construction-states` and `seasonal-home-decorations`.
- Factories, corner stores, street trees, sidewalks and the Kitchener map area itself belong to their own items.
- Fitting each real front from photographs belongs to `per-house-facade-fitting`. Its results replace this item's inferred values.
