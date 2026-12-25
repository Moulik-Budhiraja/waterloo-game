# Post-war brick and siding bungalows, 1950s to 1960s

## Summary

One-storey bungalows from 1950 to 1969 stand on their real outlines in Waterloo and Kitchener. Each has a low hip or side-gable roof, a wide living-room picture window, a front door, a side door near the kitchen and a full basement with small windows at the ground line. Walls are blended brick, siding or both. A house keeps its recorded garage, gets a single carport where evidence or a seeded draw gives one, or has neither. A planner turns building records into plans for the shell, roof, window, wall and door kits, and supplies the carport, side steps and basement levels itself. Houses beyond the installed map are planned offline and wait for their map area.

## References

I queried the data and viewed the aerial images up to 23 December 2026. I did not run the game, visit a house or time any video.

- [Kitchener Building Outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), edited 8 December 2026. It gives outlines, `STORIES`, `YEAR_BUILT`, `OCCUPANCY_TYPE` and `MPAC_LAND_USE`. Take the candidate list and sizes. Nearly all of the years are marked "ESTIMATED SAP", so treat a year as good to about a decade.
- [Kitchener Building Permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Permits/FeatureServer/0), edited 14 December 2026. It mentions a carport in 282 permits, such as 12 × 30 ft at 73 Belton Drive in 1999 and 23 × 11 ft at 88 Forest Glen Crescent in 2000. Take the carport width.
- [Region of Waterloo 2026 imagery](https://gis.regionofwaterloo.ca/waimagery/rest/services/Imagery_2026/ImageServer), 10 cm, flown 11 to 22 April 2026. Take roof form, drives and proof that a house still stands.
- [Region of Waterloo 1967 imagery](https://gis.regionofwaterloo.ca/waimagery/rest/services/Imagery_1967/ImageServer), 23 cm, and [1955 imagery](https://gis.regionofwaterloo.ca/waimagery/rest/services/Imagery_1955/ImageServer), about 48 cm. Take proof that a house was built between the two dates. Multiply the one-bit 1967 values by 255 before viewing.
- [City of Waterloo Registered Plan Boundaries](https://gis.waterloo.ca/maps/rest/services/Public/Public_SHCCC/MapServer/20), checked 23 December 2026. `DATEREG` gives the date a subdivision was registered. Take the earliest likely date. 
- [City of Waterloo Assessed Property](https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/7), checked 23 December 2026. Take lot areas.
- [Cultural Heritage Landscapes Inventory](https://www.waterloo.ca/media/ynzjjlqt/cultural-heritage-landscapes-inventory.pdf#page=9), City of Waterloo, 2019, pages 9 to 13. Colonial Acres began in 1957 with "bungalow-style or modest two-storey homes built on large lots" and grew in 1963 and 1964.
- [CMHC Small House Designs: Bungalows, 1950](https://archive.org/details/ca-1-mh-50-s-52-w), [1952](https://archive.org/details/ca-1-mh-52-s-52-w) and [Bungalows and Split-level, 1954](https://archive.org/details/ca-1-mh-54-s-53-w). I read the scanned text, not the drawings. The 1950 edition recommends a picture window for a view. The 1952 and 1954 legends list "Side entrance stoop with railings". The 1952 edition favours a basement where frost needs deep footings. The 1954 edition shows carports on four or five plans.
- [54 Tanglewood Avenue, Kitchener](https://kitchener.listing.ca/54-tanglewood-avenue.X12449694.htm), listing dated 7 October 2025. It describes a mid-century brick bungalow with a carport, a shingle roof and a finished basement with "a convenient side entrance".
- [The map export](../../public/assets/campus.json), dated 13 December 2026. It supplies Waterloo outlines, fitted roofs, front points, garages, trees and drives.

## Player experience

I walk up Sunview Street and see low houses set back behind lawns. Deep eaves throw a dark band across the top of the wall. Below it one window is much wider than the others. Brick varies from tan to brown within one wall.

At the front I climb a few concrete steps to the door. It is locked unless its owner opens it. When I walk down the drive, I find a second, simpler door in the side wall, close to the ground. Beside it, small windows sit at the grass line, some in curved steel wells. They tell me that there is a basement. Under a carport I stay on the drive, pass between the house and thin posts, and come out at the back. Footsteps follow the ground surface, so concrete steps over a lawn sound like the lawn. This item adds no prompt, key or sound.

A good version has these qualities:

- The house reads as low from the street, with long eaves and one broad window.
- The side door is lower than the front door, or has its own short steps.
- Basement windows follow the falling ground. The rear of a sloping lot shows more concrete.
- Neighbours share a size and era but differ in brick, siding, trim and roof form.

Avoid these faults:

- A steep roof, a second row of windows or an attic window in the gable.
- A picture window repeated in every room.
- A carport with no space for a car or no route to the side door.
- A basement window buried in soil or floating above it.
- Stretched siding or a front door above a missing step.

## Behaviour and numbers

All lengths are metres and all heights are measured upward. **g** is the ground at the front door. **F** is the main floor. **E** is the eave, where the roof meets the wall. **B** is the basement floor. "Left" and "right" are as seen by a person facing the front of the house. An observed or measured value always replaces a rule here.

### Which houses qualify

A house must be detached, have one storey above ground, still stand in the 2026 image and date from 1950 to 1969.

| City | Date evidence | Shape evidence |
|---|---|---|
| Kitchener | `YEAR_BUILT` from 1950 to 1969 | `STORIES=1`, `OCCUPANCY_TYPE='RESIDENTIAL SINGLE'`, `MPAC_LAND_USE` starting with 301 |
| Waterloo | The house is in a plan registered from 1946 to 1967, or is absent in 1955. In both cases the 1967 image shows it. | One level, and a roof slope of at most 0.50 |

Houses often followed registration by several years. Roof slope is the rise divided by half the shorter side of the fitted roof. The limit of 0.50 is chosen to leave out steep Victory houses.

Send a Kitchener row to review if its area is below 60 m² or above 300 m², its shorter side is below 6.5 m, or its width is above 26 m. These limits are chosen. A reviewer can accept the row with a dated image. `STORIES=1` can also hide split-levels and storey-and-a-half houses, so an observed split roof or steep roof moves a row to review too.

One building belongs to one house family. The offline build fails if two families claim the same ID. An observed style decides first. Otherwise a slope above 0.50 goes to review for `house-victory-wartime`, and a floor offset between halves goes to `house-split-level-raised-ranch`.

### Seeded draws

Use the material library's `hash(id, 'house-postwar-bungalow', purpose)` from `src/things/material-library/catalog.ts`. Divide by 2³², multiply by 100 and round down. Results run from 0 to 99. The ID is the city's `BUILDINGID` in Kitchener and the map's block ID in Waterloo. Each range below includes its first number and excludes its last.

| Purpose | Result |
|---|---|
| `form` | 0-50 hip, 50-100 side gable |
| `pitch` | 0-40 slope 0.25, 40-80 slope 0.33, 80-100 slope 0.42 |
| `shelter`, 1950s | 0-6 carport, 6-16 attached garage, 16-100 none |
| `shelter`, 1960s | 0-12 carport, 12-47 attached garage, 47-100 none |
| `wall`, 1950s | 0-70 brick all round, 70-85 brick front, 85-100 siding all round |
| `wall`, 1960s | 0-65 brick all round, 65-90 brick front, 90-100 siding all round |
| `siding` | 0-10 clapboard, 10-65 aluminium, 65-100 vinyl |
| `trim` | 0-45 white, 45-65 cream, 65-80 brown, 80-90 dark green, 90-100 blue-grey |
| `side` | 0-60 landing door, 60-100 stoop door |
| `chimney` | 0-60 one brick stack, 60-100 none |

The roof split comes from two samples. I read about 36 hips and 31 gables among 75 random Kitchener homes, and the installed Waterloo houses in plans from 1946 to 1969 have 143 and 165. The slopes surround the installed quartiles of 0.23, 0.30 and 0.39. All other shares are chosen, because no survey counts them. Permits name a carport at 85 of the 8,358 Kitchener homes. That 1.0% is a minimum, because most original carports never needed a later permit.

A Waterloo house uses its plan's registration year to choose the decade. If it has a recorded garage, keep that garage and skip the `shelter` draw. If the draw says "attached garage" but the map records none, build none.

After the draws, go along each side of a street in civic number order, or in station order along the road line where numbers are missing. If a house has the same wall, roof form and trim as the house before it, change its trim to the next one in the table, wrapping at the end. Never change an observed trim. Skip houses more than 40 m apart. When `neighbourhood-variety-control` ships, its `settle(rows, options)` replaces this rule.

### Body and levels

Keep the source outline. Never replace it with a rectangle. The median area of Kitchener's 8,358 candidates is 141 m².

- **Main floor.** With a measured eave, F = E − 2.741, limited to between g + 0.15 and g + 1.20. The value 2.741 m is the shell kit's house storey. Without a measured eave, F = g + 0.62 and E = F + 2.741. The 180 installed houses have a median of 0.609 m, which supports 0.62.
- **Tall or low walls.** Keep the measured eave when the floor is limited. Extra wall height goes above the windows. If E − F is less than 2.35 m, send the house to review, because less than 0.20 m would remain above the picture window.
- **Basement.** B = F − 2.70, the shell kit's below-grade storey. The basement covers the main body and wings but not a garage or carport. It is labelled "inferred" for every house without a floor plan, because it rests on the CMHC guidance.
- **Foundation.** Show grey concrete between the ground and the wall finish. The wall finish starts at F − 0.20, chosen to cover the slab edge. The shell kit continues the foundation below ground.

Check 4 lists the results at each limit.

### Roof

Pass the form, slope, rise and eaves explicitly to the [roof kit](roof-kit.md).

- With a fitted roof, use its frame, rise and hip inset. Clip it to the outline plus the overhang.
- Without one, take the largest rectangle inside the outline that follows its long axis. Put the ridge along the long side. The rise is half the shorter side times the slope. A hip's inset is half the shorter side, limited to half the longer side.
- A projection at least 1.50 m deep and 3.00 m wide gets its own ridge at the same slope and form. A smaller step stays under the main eave. Both limits are chosen.
- Eaves project 0.60 m, the roof kit's low mid-century value. Reduce them to leave 0.30 m to the next building, down to zero.
- A drawn chimney stands on the rear slope a quarter of the ridge length from the living-room end. Use the roof kit's 0.80 × 0.60 m brick stack. The position is chosen.

A 26 m square at slope 0.42 would rise 5.46 m. That is too tall, so refuse any unobserved rise above 3.00 m and use slope 0.25. If the result is still above 3.00 m, send the row to review.

### Front

Put the front door at the map's recorded `front` point. Without one, put it 0.55 m past the middle of the longest street-facing wall, toward the drive side. The door's rough opening is 1.10 × 2.16 m.

1. Measure the clear wall on each side of the door opening, up to the end of that wall section or the garage bay.
2. The living room goes on the wider side. If the two differ by less than 0.30 m, it goes on the side away from the drive.
3. The living room takes L = the smaller of 5.20 m and that wall. Centre the picture window in L. The 5.20 m limit is chosen to match a room about 17 ft long.
4. The picture window is 2.40 × 1.35 m with its sill at F + 0.80. If L is below 2.80 m, narrow it to L − 0.40. If L is below 2.00 m, try the other side, then report the house for review.
5. Treat the wall left over beyond the living room, the wall on the other side of the door and any other front section as separate spans. Each gets no window below 2.60 m, one slider from 2.60 m, and two from 6.20 m, centred in equal parts. The slider is 1.80 × 1.20 m with its sill at F + 0.85.

Only the living room gets the picture window. Everything else follows from the window family's rules.

### Sides, rear and basement windows

The **drive side** is the side with the mapped drive or the recorded garage. Without either, it is the side with the wider gap to the next building.

- **Drive side wall.** Put the side door here, then one kitchen slider of 1.20 × 1.00 m with its sill at F + 1.05, centred 1.60 m behind the door's centre. Drop the window if fewer than 0.40 m remain to the corner.
- **Other side wall.** Put one 1.20 × 1.00 m slider at the middle, with its sill at F + 1.05.
- **Rear wall.** Put two 1.80 × 1.20 m sliders at a quarter and three quarters of its width, and one 0.90 × 0.60 m slider in the middle for the bathroom, with its sill at F + 1.35.
- **Too close.** Leave out a side window where the next building is less than 1.20 m away.

These places and sizes are chosen.

Each basement window is a 1.00 × 0.60 m hopper. Its sill is at F − 1.00 and its head at F − 0.40, which is 1.70 to 2.30 m above the basement floor. This replaces the window family's default sill of 1.30 m, which would sit entirely below ground on a typical lot. Let W be F minus the highest ground across the 1.40 m well width, measured 0.30 m outside the wall.

| W | Result |
|---|---|
| Below 0.50 m | No hopper, because the head would be less than 0.10 m above ground |
| From 0.50 to below 1.20 m | Hopper with a well |
| 1.20 m or more | Hopper without a well |

Place hoppers at 25% and 80% of each side wall, at 25% and 75% of the rear wall, and below each front slider. Never put one below the picture window. Leave one out if it is within 0.40 m of a door, step or garage, or anywhere under a carport. At the usual W of 0.62 m the sill is 0.38 m below ground.

### Side door

The side door leads to the kitchen. Its centre is at 58% of the drive-side wall's depth, measured from the front, which is chosen. **s** is the ground 0.60 m outside that centre, and h = F − s.

| h | Form |
|---|---|
| Below 0.33 m | Stoop door at floor F |
| From 0.33 to 1.60 m | The drawn form, landing or stoop |
| Above 1.60 m | Try the other side wall, then the rear wall, each with the same test. If none fits, omit the door and report it. |

- **Landing door.** The door sill is S = s + 0.15. Inside is a landing 1.10 m wide and 1.20 m deep. Stairs go up to the kitchen in ceil((F − S) ÷ 0.18) equal rises and down to the basement in ceil((S − B) ÷ 0.18). At h = 0.33 m that is 1 rise up and 14 down. At h = 1.60 m it is 9 up and 7 down.
- **Stoop door.** The door sill is F. A concrete stoop 1.20 × 1.20 m stands outside, with steps toward the street along the wall. Rises are at most 0.18 m and treads are 0.28 m. Add a painted steel rail 0.90 m high on open edges where the drop is more than 0.60 m. These sizes are chosen.
- **Carport.** A house with a carport always uses the landing door when h is at least 0.33 m, because a stoop would block the car.
- **Narrow yard.** Use the landing form if a stoop would leave less than 0.90 m to the next building.

Bind the door with role `side` and stock `steel`. The built door family makes that leaf 0.9204 × 2.044 m with raised panels, and it fits the 1.10 × 2.16 m rough opening. Its 1.0 × 2.144 m `service` stock is for shops and does not fit once trimmed.

Compute rises on sloping ground by repeating the sum. Start with one rise, read the ground at the step's foot, recompute, and stop when the number repeats or after five rounds. If it does not repeat, use the larger of the last two numbers.

### Carport and garage

A carport has one bay beside the drive-side wall.

| Part | Size | Source |
|---|---|---|
| Width from wall to outer edge | 3.50 | Between the permits' 11 ft (3.35) and 12 ft (3.66) |
| Length | 6.70 | Chosen, 22 ft, enough for one car |
| Rear end | 0.60 behind the side door's rear jamb | Chosen, so the door is under cover |
| Front end | At least 0.60 behind the front wall | Chosen. If this limit applies, move the carport back. |
| Posts | Three, 0.10 × 0.10, set 0.10 inside the outer edge, 0.15 from each end and at the middle | Chosen |
| Beam | 0.09 × 0.19 along the posts | Chosen |
| Roof | Shed falling away from the house by 1 in 12, or 0.292 over the width, with a 0.16 deck and no overhang | Chosen |

The roof kit's default carport slope is 1 in 4. Over 3.50 m that falls 0.875 m and leaves too little headroom, so send the measured rise of 0.292 m. The carport datum **c** is the highest ground under its roof. The roof's high edge is T = the lower of E − 0.40 and c + 3.10. Headroom at the outer edge is T − c − 0.292 − 0.16 − 0.19, or T − c − 0.642.

- When T = c + 3.10, headroom is 2.458 m.
- Refuse the carport if headroom is below 2.10 m. This happens when E − c is below 3.142 m.
- Refuse it if the gap to the next building is below 4.70 m, which leaves 1.20 m outside the posts.
- When `residential-lot-layout` reports the lot, also require the outer edge to be 0.60 m inside the lot line. An observed carport skips both width tests, but no part may enter another building.
- If the drive side fails, build none. Report the reason. Do not move it to the other side.

The carport floor is the existing ground or the driveway owner's paving. Each post ends 0.05 m below its own ground point in a 0.30 m square concrete footing that shows 0.05 m.

An attached garage keeps its recorded centre. Use one 2.7432 × 2.1336 m door, role `garage`, from the door family. It needs trim of at least 0.152 m, 2.7436 m of clear depth and 0.45 m of clear height above the opening. The garage bay is 3.90 m wide or reaches the end wall if that is closer, and is 6.20 m deep. Its floor is 0.02 m above the ground at the door. If its recorded door is wider than 3.60 m, keep the single door centred and finish the rest of the opening as wall, because this family has single garages only. This affects 23 of the 37 recorded garages in Coverage, and the audit lists each one. In Kitchener, a drawn attached garage goes at the drive-side end of the front and only where that front is at least 12.50 m wide. Otherwise build none.

### Materials

| Part | Material and color |
|---|---|
| Brick | Facade palette `blend`: #AD704E, #C29A71, #884D39 and #78635A at 40, 30, 20 and 10%. The palette decides its long and grey profiles. |
| Siding | Facade palette `clapboard`, `aluminium` or `vinyl`, with its era and swatch draw |
| Brick front | Brick on street-facing walls, returned 0.60 m around each corner, and siding elsewhere |
| Gable triangles | Siding on every house drawn as brick front or siding. Brick on houses drawn as brick all round. |
| Trim | White #E9E6DC, cream #DDD0B0, brown #5A4033, dark green #36493C, blue-grey #6F7F87, all chosen |
| Foundation and steps | Material library concrete, used wear |
| Shingles | The roof kit's four colors and draw |

The trim color covers window surrounds, fascia, carport posts and beam. Gutters stay white or brown to match the closest trim.

### Large lots

This item reads lots and never changes them. The 227 dated Waterloo houses stand on lots with a median of 714 m² and a median narrow side of 18.0 m. Never move or enlarge a house to fill a lot.

## States and edge cases

- **Loading.** A house is `planned`, `staging`, `ready`, `failed` or `removed`. The old house stays until every required part is staged. One update then removes the old model, flight-view block and wall barriers and shows the new house.
- **Failure.** Catch each house's failure inside this item. Keep or restore the old house, report the ID, stage and reason once, and continue with other houses. A failed carport or side stoop fails its house, because a half-built house would be visible. The host does not isolate features: an error in any `setup`, or a missing `requires` entry, stops every feature and the map. An error in `update` releases this feature and its dependents. A rejected world-streaming stage fails the whole area. So `setup` loads no house data, a missing kit is a normal adapter state, and both `update` and `stage` turn house errors into `failed`.
- **Late results.** Each request has a generation number. Release a result from a cancelled or older generation and never show it.
- **Restart and reload.** Save nothing here. Plans repeat exactly. The door and damage owners save changes under stable part keys and restore them after the house is ready.
- **Player in the way.** If the player, a body in `crowd.selected` or a vehicle overlaps a new solid part, keep the old house and wait until it leaves. Nothing pushes the player.
- **Residents.** Residents, dogs and cars stand on `plan.floor`, not `Physics.height`. They cannot climb these steps until navigation reads the floor hook, so give them no route onto a step before then. This item adds no conversation, gossip or memory.
- **Missing rooms.** Until an interior is ready, bind every door as `ready: true, locked: true`. Windows show the window family's closed-room view. Hoppers show the same view with a dark basement floor. Close the side landing with a solid backing 0.24 m inside the door.
- **Half-level landing refused.** If the shell kit cannot make a door that crosses the floor edge, use the stoop form and record the reason.
- **Missing or changed ground.** Do not publish without confirmed ground. If ground changes later, plan again and swap when nobody is on a step.
- **Player contact.** A walking body stops at a wall, post, rail or closed door. Its speed into that part becomes zero and the part does not move. A carport beam is above the 1.74 m walker, so it never blocks one. A grounded walker takes the height that `Physics.height` returns, so the floor hook must refuse rises above 0.31 m. Give each landing and stoop side barriers from the ground to its floor, or a walker passes through its side.
- **Vehicle contact.** The damage model lowers the struck part's condition, and the vehicle's owner applies the opposite impulse to the vehicle. Register posts and beam as kind `fixture`, profile `wood`, `removable: true`, and steps as `fixture`, profile `masonry`. An unknown profile only warns and becomes masonry. Each part needs a static body from the physics service's `registerBody`, passed to `registerPart` as `handle` and `part`, plus a `Barrier` in `physics.outdoor` for the walker. A barrier alone receives no damage. `registerBody` refuses an overlap deeper than 0.02 m, so start each body at the ground, not in its footing. Impacts below 0.75 m/s do nothing. A 2.60 m post has a mass of 0.10 × 0.10 × 2.60 × 500 = 13 kg. The softwood density is chosen.
- **Lost support.** With one post at condition 0 the roof stays. When two of the three are at 0, break the beam and carport roof and release them to physics in the same update. The house wall and main roof stay.
- **Walls and glass.** Nobody can use a door or reach a person through a wall, closed door, window or floor. A closed hopper blocks a body and a hand. A broken one follows the window family's rules.
- **Weather and season.** Rain, snow and leaves belong to their owners. The carport only provides a shelter polygon for them. Wells hold no standing water.
- **Time of day.** This item adds no light.
- **Bad source rows.** List a self-crossing outline, zero area, duplicate ID or missing year for review. A missing address still allows a house but removes it from the neighbour rule by civic number.
- **Changed houses.** A house demolished in a newer source goes to `removed` at the next offline build. A second-storey addition fails the one-storey test and leaves the family. A basement flat keeps the body and is owned by `duplex-triplex-conversions`.

## Interfaces

### Files

Put runtime code and `thing.ts` in `src/things/house-postwar-bungalow/`. Put the planner, survey, Blender source, fixtures and checks in `tools/things/house-postwar-bungalow/`. Put plans and models in `public/assets/things/house-postwar-bungalow/`. Follow [feature modules](feature-modules.md), [placement data](placement-data.md) and the [asset pipeline](asset-pipeline.md).

### Provided

- `planHouse(record, ground, evidence)` runs in Node and in the game. It returns an immutable plan with city, ID, revision, levels, outline, roof request, openings, side door, shelter, finishes, draws and the basis of each field, or a named refusal. The same inputs give the same bytes.
- `house(id)` returns the published plan and state, or null.
- `housesIn(rect, signal)` returns a releasable list ordered by ID. A cancelled call returns nothing.
- `basement(id)` returns the outline, floor height, stair landing, hoppers and basis.
- `carport(id)` returns the floor polygon, shelter polygon, posts, headroom and open ends, or null.
- `sideEntry(id)` returns the form, sill, landing, step foot and walkable polygons, or null.
- `onHouse(listener)` reports `ready`, `changed`, `failed` and `removed`, replays the current state once and returns a remover. Listeners run after the swap, and one that throws cannot stop another.
- `audit(city)` returns every total in Coverage and every draw.

No wishlist item depends on this one.

### Used

The door family, classification, placement data, world streaming, level of detail, navigation, damage model, performance budget, capture harness and material library are built. The shell, roof, window and facade kits have specs but no code at the time of writing. List only built items in `requires`. `ctx.get` throws for an item that is missing there or returns no service. The performance budget, asset pipeline and capture harness return none, so import `registerCost`, the asset readers and `registerCapture` from their files. Without a `registerCost` call, this item's cost is not charged to it. Reach unbuilt kits through one local adapter file, and replace an adapter when its service ships.

- [Building shell](building-shell-generator.md): `planShell`, `stageShell`, `shell`, `applyShellState` and `onShell`. Send the outline, F, E, B, garage and landing levels, foundation and every cut.
- [Roof kit](roof-kit.md): `planRoof(record, volume, options)` and `stageRoof`, once for the house and once for a carport.
- [Residential windows](residential-window-family.md): `planWindow` and `stageWindow` for the postwar picture assembly, aluminium sliders and basement hoppers. That family owns the well, its liner and the ground cut.
- [Facade palettes](facade-material-palettes.md): `resolveFacade` and `bindFacade`, with separate parts for front, sides, gables and foundation.
- [Exterior doors](exterior-door-family.md): `ExteriorDoors.bind(owner, revision, records)` with a larger revision on each bind. It returns `{ready, release}`, throws on an empty list or an unready record, and allows 18 seconds for a whole owner set. Use one owner per house. Send the door family's trimmed stock size, not the shell's rough opening.
- [Classification](building-classification.md): `get(id)` answers only for area pages loaded now, so the offline planner reads the published rows instead. It infers 1961 to 1980 for almost every installed house, so its era alone never admits a house. Offer this item's dated evidence to its offline build.
- [Residential lots](residential-lot-layout.md) and [driveways](residential-driveways.md): `lotsIn` and `drivewayRuns` for the drive side and lot lines. Until they ship, use `drives` and approaches in the map export and mark the lot as unverified.
- [Interior layout](interior-layout-generator.md): receives the outline, landing, basement and openings. It owns every room and the finished stairs.
- [House services](house-exterior-services.md): reads the shell for meters, taps and the entry lamp. Keep 0.40 m of clear wall beside each door for it.
- [World streaming](world-streaming.md) stages pages. [Level of detail](level-of-detail.md) selects models. [Navigation](navigation.md) takes the carport route through `registerNetwork(owner, {revision, edges})`. It checks edges against `plan.floor`, so steps wait for the floor hook. Any registered owner turns off its recent-route cache, a cost to measure. The [damage model](damage-model.md) receives each part through `registerPart`.
- **Outdoor floor hook.** `Physics.height` has one `patioHeight` slot, and `src/vietnam.ts` uses it. [Worker houses](house-factory-worker-houses.md) defines `registerFloor(owner, polygons)`, which lets several owners add steps. If it is not in the code when milestone 1 starts, build it here exactly as that spec describes and make navigation read it. The first of the two items to be built owns it.
- **Front steps.** `porches-steps-and-stoops` owns finished front steps. Until it ships, use a plain concrete landing 1.50 m wide and 1.20 m deep at F with rises of at most 0.18 m.

Until the kits ship, milestones 1 to 4 run in the test build with adapters that supply plain walls, roof planes, simple window frames and flat palette colors. A check passed with an adapter says so and runs again with the real kit. The live map changes only when all four real kits are present.

### Existing code

Delete nothing. Keep `homeEntries`, `homeDoor`, `homeFacade`, `clearSpans`, `addressPlate`, `citySkin`, `cityOutline` and `pitchedRoof`, because other houses use them. The game has no exclusion hook today, so milestone 1 adds one shared set of adopted IDs. When a house is adopted, exclude its ID in these places and restore it on rollback:

- `Architecture.update` in [buildings](../../src/buildings.ts), for every instance. A distant fixed test camera makes a second one. Drop the model from `arch.live` rather than hiding it. Damage, door handling, audio and level of detail read that map, so a hidden house would keep its old locked door, panes and night lights.
- The block loop in the [flight view](../../src/aerial.ts). It draws walls and roof together, so skip the whole block. The random color draw covers only blocks of 10 m or more without a fitted or recorded roof, so skipping these houses changes no other roof.
- The house's barriers in `physics.walls` and `physics.headers`. Take them out of both grids, and again when [world streaming](../../src/things/world-streaming/local.ts) reloads a page. Do not set `breached`: the damage model owns that flag and the physics solver ignores it.
- The house number. `homeFacade` draws it with `addressPlate`, so draw the same plate beside the new front door until `house-numbers-and-mailboxes` ships.
- The [skyline](../../src/city-skyline.ts) needs no change, because it only holds buildings of 12 m or more.

`src/city-skin.ts`, `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs` and `tools/world/restore-bays.mjs` call the old helpers and must keep their results. Preserve `tests/city.test.mjs`, `tests/city-survey.test.mjs`, `tests/west-villas.test.mjs`, `tests/world-view-build.test.mjs`, `tests/home-life.test.mjs` and `tests/yard-life.test.mjs`. This item has no save. The old house may have saved damage under `shell:ID/0/…` and saved door state. Leave both records untouched and use new part keys, so a restored old house gets its state back.

## Coverage

### Kitchener

The filter above returned 8,358 homes on 23 December 2026, with 4,874 from the 1950s and 3,484 from the 1960s.

| Kitchener rows | Count |
|---|---:|
| Planned automatically | 8,244 |
| Of these, 1950s and 1960s | 4,811 and 3,433 |
| Sent to review by size | 114 |
| Total | 8,358 |

The largest groups by planning community are Rosemount 1,028, Vanier 998, Stanley Park 684 and Forest Hill 666.

The draws give these totals for the 8,244 rows, before observations, clearance tests and the neighbour rule.

| Field | Result |
|---|---|
| Form | 4,099 hip, 4,145 gable |
| Slope 0.25, 0.33, 0.42 | 3,290, 3,263, 1,691 |
| Shelter | 695 carport, 1,701 attached garage, 5,848 none |
| Walls | 5,663 brick, 1,546 brick front, 1,035 siding |
| Siding draw | 793 clapboard, 4,620 aluminium, 2,831 vinyl |
| Trim | 3,745 white, 1,685 cream, 1,204 brown, 805 green, 805 blue-grey |
| Side door | 4,982 landing, 3,262 stoop |
| Chimney | 4,950 yes, 3,294 none |

No Kitchener bungalow is on the installed map. Plan them offline and report them as `unavailable` until their map area ships.

### Waterloo

The installed map has 719 one-storey homes. Of these, 227 are in plans registered from 1946 to 1967: 180 have a low fitted roof, 41 are too steep and 6 have no fitted roof. The other 492 need the 1955, 1967 and 2026 images before they can be admitted. The 180 have 86 hips, 94 gables and 37 recorded garages.

`insideWorld` in `src/geo.ts` stops the player at 1,300 m from the centre, with small extensions. Only 417 of the 719 homes and 95 of the 180 are at least 20 m inside that limit. Plan and publish the others too where they are drawn, because the player can see them from inside.

Five of the 180 are known to be wrong and must be rejected:

- 219954650, 219954651 and 219954652 stand where round tanks or open ground appear in the 1967 image.
- 232085395 is a flat-roofed apartment building in the 2026 image.
- 219955604 appears to be under demolition in the 2026 image.

This leaves at most 175 automatic candidates before the survey. `survey.mjs` makes image sheets for all 719 homes from 1955, 1967 and 2026 and records `accepted`, `rejected` or `uncertain` with the reason and image dates. The builder looks at each sheet. An `uncertain` house keeps its present appearance.

Lincoln Heights, Colonial Acres and Willowdale are outside the installed map. Plan their houses offline from the city's outlines, registered plans and the three images, and report them as `unavailable`. A total of zero is an error for any of the three.

### Test houses

All test houses stand at their real places inside the player's boundary. The ten Sunview and Hickory Street houses are in plan 856, registered in 1955. I judged by eye that all ten appear in the 1967 image, and they still stand in 2026. F and the draws come from the rules above.

| House | ID | Roof frame | F | Result |
|---|---:|---|---:|---|
| 270 | 219962486 | 12.01 × 8.05 hip | 17.579 | Siding, white, stoop, chimney |
| 272 | 219962485 | 12.55 × 9.01 hip | 17.289 | Brick, white, landing, chimney |
| Unnumbered | 219962487 | 12.38 × 10.72 hip | 16.729 | Brick front, white, landing |
| 276 | 219962489 | 12.15 × 8.63 gable | 16.209 | Brick, white, stoop, chimney, garage |
| 278 | 219962488 | 13.48 × 8.09 gable | 16.079 | Clapboard, brown, landing, chimney |
| 280 | 219962490 | 13.88 × 12.75 gable | 14.419 | Brick front, white, stoop |
| 101 | 219962491 | 8.69 × 15.79 hip | 14.439 | Brick, white, landing, chimney, garage |
| 106 | 219956312 | 15.43 × 13.22 hip | 13.639 | Brick, cream, stoop, garage |
| 104 | 219956313 | 11.62 × 12.63 hip | 13.539 | Siding, white, landing |
| 100 | 219956314 | 9.51 × 9.01 gable | 14.149 | Brick, dark green, landing |

The neighbour rule changes none of them. The eleventh test house is 134 Iroquois Place, ID 222365343, in plan 1047, registered 4 April 1960. A roof is visible there in 1967. It has a 22.48 × 12.11 m hip roof, an attached garage at the right end and ground that falls 1.87 m from front to back along the left wall. Its draws give brick, dark green trim, a landing door and no chimney.

I found no confirmed carport among the reachable houses. The carport checks therefore force one onto 278, whose left side has a clear gap of 17.3 m. The forced carport never appears in the live game.

## Art direction

The silhouette is long, low and quiet. Use the material library's brick, mortar, painted wood, aluminium, vinyl, concrete, shingle and steel, all with normal and roughness detail. Brick has real joint depth and changes brick by brick. Wear is light: damp concrete near downspouts, dust in siding laps, polished step edges and chipped paint on the lower 0.30 m of posts, a chosen height. House numbers belong to their own item, so keep the existing plate and add no other text.

Make posts, beam, footings, stoops, steps, rail and garage lining in a repeatable Blender script and export GLB files in metres. Repeat or cut whole parts. Never stretch a brick, rail or siding course. Keep brick, wood, concrete, metal and glass as separate breakable parts.

Render test views beside the approved brick house window, `referenceFor('roof-kit', 'bay')`. The unbuilt `art-reference-set` item supplies it. Until then, use the asset pipeline's labelled bench calibration and report the comparison as pending.

### Cost

At most 85 Kitchener candidates stand within 150 m of any one of them, around 79 Belmont Avenue West. Of these, plan for at most 12 within 40 m, 34 within 80 m and 85 within 150 m. Each is the highest count in the data, so together they are a safe worst case. These distances only estimate the load. The level-of-detail service selects by projected pixel size and a passed proof, never by metres.

These limits cover only parts that this item owns: carport, stoops, steps, rail and garage lining.

| Level | Triangles per house | Laptop count | Phone count |
|---|---:|---:|---:|
| Full | 1,800 | 12 | 4 |
| Middle | 600 | 22 | 12 |
| Far | 150 | 51 | 69 |
| Shadow, from the far form | 150 | 85 | 85 |

- Laptop: 21,600 + 13,200 + 7,650 + 12,750 = 55,200 triangles.
- Phone: 7,200 + 7,200 + 10,350 + 12,750 = 37,500 triangles.
- Draw calls: join these parts by three materials (concrete, painted wood, steel) at three levels, plus 2 shadow calls, for 3 × 3 + 2 = 11.

Both are within the [performance budget](performance-budget.md)'s first shares of 100,000 triangles and 32 calls on the laptop, and 50,000 and 16 on the phone. These limits are chosen and nothing has been timed. Milestone 1 must first measure today's street with the old houses.

Limit this family's shell request to 10,000, 3,000 and 800 triangles. At the laptop counts that is 120,000 + 66,000 + 40,800 = 226,800. The roof kit's limits of 12,000, 3,000 and 600 give 144,000 + 66,000 + 30,600 = 240,600. Together with this item's 55,200 that is 522,600 triangles. Charge doors and windows to their own families and report them separately. The whole scene must stay within 1,500 calls and 5,000,000 triangles on the laptop, and 1,200 and 4,000,000 on the phone.

This item adds no texture. Its texture memory is 0 MB, because it uses only maps that the material library already loads. Plans take at most 220 bytes per house. All 8,358 + 719 = 9,077 rows take at most 1,996,940 bytes, or 2.0 MB, and load by map page.

A house stays at full detail until that service proves the reduced version matches. Give each house its own `batch` key, because parts that share a key fall back together. If the comparison needs more full houses than the table allows, keep them and ask for a larger share.

## Milestones

```json
[
  {
    "title": "Publish one low bungalow with its picture window and front steps",
    "goal": "In the test build, plan and swap in 278 Sunview Street with its measured gable roof, floor, siding, picture window, sliders, front door and climbable front steps, and restore the old house safely when any stage fails."
  },
  {
    "title": "Add the full basement and the side door to the kitchen",
    "goal": "Give 278 Sunview Street and 134 Iroquois Place basement levels, hoppers and wells that follow the ground, and landing or stoop side doors that work at every height limit."
  },
  {
    "title": "Add single carports and keep attached garages",
    "goal": "Build the carport on 278 Sunview Street with its clearance tests, walk-through route, shelter and post damage, and keep the recorded single garage on 134 Iroquois Place."
  },
  {
    "title": "Vary a whole street and prove its detail and cost",
    "goal": "Publish all eleven test houses with their hips, gables, brick, siding and trim, then prove matched reduced detail, late-load recovery and the measured cost of the densest group."
  },
  {
    "title": "Cover both cities and publish wherever the map exists",
    "goal": "Survey all 719 installed one-storey homes, plan or explain all 8,358 Kitchener rows and the three Waterloo neighbourhoods, publish every accepted house on the installed map and report the rest as unavailable."
  }
]
```

## Acceptance checks

### Common setup

I worked these checks out from the source code and map data. None has been run. Milestone 1 supplies `node tools/things/house-postwar-bungalow/check.mjs --case N --out DIR`, which runs [capture harness](capture-harness.md) cases into a new folder outside the project.

Every case uses `device: desktop`, `viewport: [1440, 900]`, `when: 2026-10-06T13:00:00-04:00`, `sky: Clear` and `seed: 37` unless a check says otherwise. `wait` holds `game`, `fonts`, `terrain`, `pose` and `house-postwar-bungalow/settled`, and a gate fails after 90 seconds. `pose` is `[east, south, yaw, pitch]` with pitch 0.08. North is negative south. Yaw 0 faces north, positive yaw turns west and positive pitch looks down. A wide view is a second camera `{id: wide, type: fixed, at: [east, height, south], angles: [yaw, pitch]}` with the harness's 56 degree lens. It does not follow the player. All heights are absolute. A case also needs `version: 1`, an `id`, `video`, an even `ticks` count past its last input and at least one entry in `stills`.

Milestone 1 calls `registerCapture('house-postwar-bungalow', …)`. No such adapter exists now, nor any switch that removes actors, so milestone 1 builds both. Its `prepare` accepts `houses`, `force` (shelter, side, wall, trim, form, ground and eave), `actors` (`none` removes residents, animals and traffic within 200 m), `failAt`, `holdAt`, `detail` and `schedule`. Every case uses `actors: none`. An unknown field or ID is an error. The harness places the player, then calls `prepare` once. `schedule` therefore lists later changes by tick, such as release, reload, damage, or item off and on, and `observe` applies them. Injected failures must not raise a page error or failed request, because either ends the run. `settled` opens when each requested house is ready, failed, held or waiting for the player. `observe` returns house states, plans, measured parts and events. The harness records the player itself. Inputs start at tick 60, at 60 ticks per second. Walking speed is 1.93 m/s, and starting loses about 1.93 ÷ 12 = 0.16 m.

Ground values come from the 2 m survey grid in `ground.bin`. The tolerance is 0.02 m where a check does not state one. If a finished surface differs from the grid, use the recorded ground and add the relative heights. A tree or building in front of the named part fails the setup, and the pose must be corrected before judging.

1. Milestone 1, normal view. Load 278 Sunview Street, ID 219962488. Stand at 607.57 m east, −640.29 m south, yaw −1.116, which is 11 m in front of the door. See a low clapboard house with a broad roof, a wide three-part window left of the door, one smaller slider to its right and no upper windows. Require F = 18.82 − 2.741 = 16.079 m and a roof peak of 18.82 + 1.62 = 20.44 m. The clear wall left of the door is 6.729 + 0.293 − 0.55 = 6.47 m, and on the right it is 5.89 m. The picture window's centre is therefore 0.55 + 5.20 ÷ 2 = 3.15 m left of the door centre, with its sill at 16.879 m and head at 18.229 m. The 1.27 m left over gets no window. The slider is 0.55 + 5.886 ÷ 2 = 3.49 m to the right.

2. Milestone 1, wide view. Keep the player from check 1. Put the camera at (594, 32, −655), yaw −1.854, pitch 0.491. It looks at (620.95, 17, −647.15). See one side-gable roof with its ridge parallel to Sunview Street, a brick stack on the rear slope and eaves on both long sides. Require a frame of 13.48 × 8.09 m, 0.60 m eaves and a slope of 1.62 ÷ 4.045 = 0.400. No old wall, roof or second house may show.

3. Milestone 1, front steps. Stand at 610.27 m east, −641.61 m south, yaw −1.116, 8.00 m before the door. Hold `KeyW` from tick 60 to 330, which allows 4.5 × 1.93 − 0.16 = 8.53 m. The foot of the steps is 1.20 + 2 × 0.28 = 1.76 m from the door, where the ground is 15.616 m. Require three rises of (16.079 − 15.616) ÷ 3 = 0.154 m. The locked door stays shut and stops the player's 0.30 m body between 7.55 and 7.85 m from the start, because the leaf sits inside the wall. The player stands at 16.079 m and `grounded` stays true. Hold `KeyS` from tick 390 to 660 and require a return to the ground.

4. Milestone 1, edge cases. In the planner, use flat ground at 10.00 m and eaves at 12.541, 13.361, 13.941 and 15.058 m. Require floors at 10.150, 10.620, 11.200 and 11.200 m and 1, 4, 7 and 7 rises. For an eave at 12.49 m, F is limited to 10.15 m, E − F is 2.34 m and the result is review. Require a plan for a roof slope of 0.50 and review for 0.501. Require plans for areas of 60 and 300 m² and review for 59.9 and 300.1 m². Then use `failAt` at the shell, roof, window, door, finish and step stages, one case each. Each run reports one `failed`, no `ready`, no visible new part, and the old house and its wall barriers unchanged.

5. Milestone 2, normal view of a side door. Load 134 Iroquois Place, ID 222365343. Stand at −251.31 m east, 544.13 m south, yaw −0.894. See the brick left wall, the ground falling to the rear and a panelled steel door close to the ground. F is 7.79 − 2.741 = 5.049 m. The door is 0.58 × 12.094 = 7.01 m behind the front corner, where the ground is 4.14 m, so h = 0.909 m. Require the sill at 4.14 + 0.15 = 4.29 m. Require 5 planned rises up of 0.759 ÷ 5 = 0.152 m and 11 down of (4.29 − 2.349) ÷ 11 = 0.176 m.

6. Milestone 2, wide view of the basement line. Keep the player from check 5. Put the camera at (−219, 14, 527), yaw 2.411, pitch 0.299. It looks at the rear of the house. See exposed concrete under the rear wall and two basement windows without wells. The highest ground across each well width is 2.963 and 2.949 m, so W is 2.09 and 2.10 m, above the 1.20 m limit. Require sills at 5.049 − 1.00 = 4.049 m, heads at 4.649 m and the basement floor at 2.349 m. On the left wall require one hopper at 80%, where W is 5.049 − 3.689 = 1.36 m, and none at 25%, where W is 5.049 − 4.792 = 0.257 m.

7. Milestone 2, wells. Load 278 at check 1's pose with no carport. Add a fixed camera at (612.5, 17, −657), yaw −2.475, pitch 0.293, facing the left wall. The hopper at 25% has W = 16.079 − 15.015 = 1.064 m. Require a well, a sill at 15.079 m, a liner 0.10 m above the local ground and no soil inside. W under the front slider is 0.444 m, so require no hopper there. Force flat ground so that W is 0.49, 0.50, 1.19 and 1.20 m. Require none, a well, a well and no well.

8. Milestone 2, side door limits. In the planner use F = 10.00 m, flat ground and h of 0.32, 0.33, 1.60 and 1.61 m with the landing form drawn. Require a stoop at floor F, a landing with 1 rise up and 14 down, a landing with 9 up and 7 down, and no door with a named report. Force the stoop form on 278 at check 7's fixed camera. Its foot is on ground of about 14.94 m, so require 7 rises of (16.079 − 14.937) ÷ 7 = 0.163 m, a rail, and steps that descend toward the street. Then make the shell adapter refuse a half-level cut and require the stoop form with the reason recorded.

9. Milestone 3, normal view of a carport. Load 278 with `force` shelter carport. Stand at 603.73 m east, −648.18 m south, yaw −1.116, looking up the side yard. See a low shed roof beside the house on three thin posts, open at both ends, with the side door under it. The carport is 3.50 × 6.70 m. Its rear end would be at 4.685 + 0.55 + 0.60 = 5.835 m behind the front wall, which would put its front end at −0.865 m. The front limit applies, so require it to run from 0.60 to 7.30 m.

10. Milestone 3, wide view and headroom. Keep the player and carport from check 9 and use check 2's camera. The highest ground under the roof is 15.081 m. Require the high edge at the lower of 18.82 − 0.40 = 18.42 and 15.081 + 3.10 = 18.181 m, so 18.181 m. Require the low edge at 17.889 m and headroom of 18.181 − 15.081 − 0.642 = 2.458 m. The carport roof stays below the main eave and does not cut it.

11. Milestone 3, walking through. From check 9's pose hold `KeyW` from tick 60 to 780, or 12 × 1.93 − 0.16 = 23.0 m. The player starts 11 m before the front wall and ends 12.0 m behind it, near (624.39, −658.28). Require no blocked step. In a second case start in line with the posts, at 603.01 m east, −649.66 m south, yaw −1.116, and require the first post to stop the player without moving. In a third case use `schedule` to bring two neighbouring posts to condition 0 through the damage model's `contact`. Require the beam and carport roof to break in that update while the house stays ready. With only one post at 0, the roof stays.

12. Milestone 3, refusals and garage. In the planner set the gap to 4.69 and 4.70 m and require refusal and a carport. On flat ground set E − c to 3.13 and 3.15 m. Headroom is 2.088 and 2.108 m, so require refusal and a carport. Then load 134 Iroquois Place and stand at −237.63 m east, 563.88 m south, yaw −0.6246, which is 9 m in front of the garage door. See one single garage door at the right end under the main roof. Its centre is 9.23 m right of the front wall's middle, and its opening is 2.7432 × 2.1336 m. Require no carport and no basement under the garage bay.

13. Milestone 4, normal street view. Load the ten Sunview and Hickory Street houses. 134 Iroquois Place, 1.4 km away, needs its own case. Stand at 637.61 m east, −578.72 m south, yaw 0.480, beside the road. See low houses along the right side with different walls and roof forms. If a tree hides more than two houses, correct the pose. Hold `KeyW` from tick 60 to 1860, or 30 × 1.93 − 0.16 = 57.7 m, ending near (610.95, −629.94). Require no missing or doubled house, no visible change of model and no blocked step.

14. Milestone 4, wide street view. Keep the player from check 13. Put the camera at (590, 56, −700), yaw −2.601, pitch 0.446. It looks at (632, 17, −630). See the row on the east side of Sunview Street with mixed hip and gable roofs. Require the finishes, F values and roof forms in the Test houses table exactly, and ten `ready` houses. In a separate case at check 5's pose require 134 to be `ready`. Repeat with `sky: Rain` and require the same parts.

15. Milestone 4, draws and neighbours. Plan the test houses in both input orders and require identical bytes. Force 272 and 270 to hip, brick and white. Require 272 to become cream if it follows 270 in civic order, and both to stay white if its trim is marked observed. Force 42 m between them and require no change. Force draws of 0, 49, 50 and 99 for `form` and require hip, hip, gable and gable. A draw of 100 is an error. For a 26 × 26 m record with slope 0.42, require slope 0.25 and a 3.25 m rise to give review.

16. Milestone 4, stepped front and late loads. Load 104 Hickory Street West, ID 219956313. Stand at 592.91 m east, −706.75 m south, yaw 0.485. See a front in two sections with the door in the nearer one, one picture window to the right of the door, one slider to its left and one slider in the farther section. The two clear walls are 3.00 and 3.37 m, so the picture window is 2.40 m wide and centred 0.55 + 3.37 ÷ 2 = 2.24 m from the door. Then use `holdAt` for the window stage and `schedule` to cancel the page, load it again and release the held result. Only the newer generation may appear. In another case set the pose inside the planned front steps. Require the state to stay `staging` with the old house shown until `KeyS` moves the player off them, then `ready`.

17. Milestone 4, detail comparison. At the poses and cameras in checks 1, 2, 6, 9 and 14, use `detail` to compare full detail with each reduced level wherever its proof and pixel limit let the service select it. Compare the still images directly, because the harness's own comparison also reports the changed fixture. Freeze light, weather, people and exposure. Require the same object mask and a maximum difference of 1 out of 255 in each color channel at every pixel. A test difference of 1 passes and 2 fails. Repeat from the ground 20, 40, 60 and 80 m in front of 278 at (599.49, −636.34), (581.53, −627.56), (563.57, −618.78) and (545.61, −610.00), with yaw −1.116. The map has a tree at (590.68, −632.56) in line with the last three, so hide trees and other buildings there. If the service never selects a level, report it as unproven, not passed. If a level fails, keep the fuller model.

18. Milestone 4, performance. Run on Ralph. In the private bench place 85 test houses at the relative positions of the candidates around 79 Belmont Avenue West. Force a carport and a stoop on every house. Use the performance budget's laptop view of 1,280 × 720 and phone view of 844 × 390. This item's parts must use at most 11 calls and 55,200 triangles on the laptop setting, and 11 and 37,500 on the phone setting. Report shells, roofs, windows and doors separately. At check 13's view require whole-scene totals within 1,500 and 1,200 calls. Use the performance budget's own runner for frame time, because the capture harness runs on virtual time. Record the 95th percentile and maximum on Ralph. The limits of 20 and 50 ms on the reference laptop and 35 and 70 ms on the reference phone stay unproven without those devices. Unload and require no remaining house, listener or private buffer.

19. Milestone 5, audit. On the frozen sources require 8,358 Kitchener rows: 8,244 planned and 114 in review, and the draw totals in Coverage. Observations may change a result only with a listed source. Require 719 installed Waterloo homes with one survey result each. The five IDs named in Coverage must be rejected. Require unique building IDs, no ID claimed by two families, and a nonzero planned count for each of Lincoln Heights, Colonial Acres and Willowdale. Every inferred basement, side door and carport states that it is inferred. A newer source produces a difference report and is never forced to match.

20. Milestone 5, normal and wide views on the live map. Repeat the views of checks 1, 2, 13 and 14 in the live build with real kits and no `force`. Every accepted house is `ready` or has a named physical refusal. No old copy remains, and 278 has no carport. By hand, because the harness has no mouse input, fast travel from (607.57, −640.29) to a map pin at (−237.63, 563.88) and require no visible change in any bungalow roof when the flight view hands over. If any of the four kits is not built, this check is reported as waiting, and the live map must stay unchanged.

21. Milestone 5, edge of the family. With real kits stand at −767.74 m east, −970.02 m south, yaw 0, on a footpath. The nearest one-storey home is over 1,100 m away, beyond the 485 m at which models are dropped. Compare images with this item on and off, and require a maximum difference of 0 and identical collision. The game has no switch for a single feature, so use `schedule` to turn the item off and on twice at check 13's pose. Each time require the old houses back with their barriers, then the new ones, with no duplicate. Require every Kitchener, Lincoln Heights, Colonial Acres and Willowdale plan to be `unavailable` and none counted as shown.

## Out of scope

- Steep one and one-and-a-half storey houses belong to `house-victory-wartime`. Two-storey houses in Colonial Acres belong to `house-colonial-revival`.
- Half-level houses belong to `house-split-level-raised-ranch`, architect-designed flat and post-and-beam houses to `house-mid-century-modern`, and older bungalows to `house-arts-and-crafts`.
- Detached garages and the general attached garage family belong to `detached-garages`. Free-standing carports and sheds belong to `garden-sheds-and-outbuildings`. This item owns only a carport fixed to one of its houses.
- Finished front steps, ramps and porches belong to `porches-steps-and-stoops`.
- Drives, lots, fences and lawns belong to `residential-driveways`, `residential-lot-layout` and the yard items.
- Meters, taps, lamps and vents belong to `house-exterior-services`, and numbers and mailboxes to `house-numbers-and-mailboxes`.
- Rooms, finished stairs and furniture belong to `interior-layout-generator` and `room-furnishing-generator`. Basement flats belong to `duplex-triplex-conversions`.
- Decay, renovation and exact photographed fronts belong to `property-condition-and-wear`, `renovation-and-construction-states` and `per-house-facade-fitting`. Their dated results replace this item's inferred values.
- Adding Kitchener and the outer Waterloo neighbourhoods to the map belongs to the map items.
