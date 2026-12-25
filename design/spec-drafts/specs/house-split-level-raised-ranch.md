# Side-splits, back-splits and raised ranches, 1960s to 1980s

## Summary

This item adds the split-level houses of the 1960s to 1980s. A side-split has bedrooms over a garage beside a one-storey living block that sits half a storey higher than the garage. A back-split looks like a bungalow from the street and divides into upper and lower rooms at the back. A raised ranch has its front door on a landing between two floors. All three have brick below, aluminium siding above, low roofs, an attached single garage and real half-flights that the player can climb. The item supplies floor heights, stair positions, wall volumes and trim to the shared house kits, and it decides which mapped houses may use them.

## References

Web pages were read on 24 December 2026. No current street photograph was viewed for this draft, and the builder must obtain dated ones before approving a real address.

- [Small House Designs](https://archive.org/details/ca-1-mh-65-s-53-w), Central Mortgage and Housing Corporation, 1965. I viewed the scanned pages 157, 168, 169, 189 and 190 and read the machine text of the others. This is the main shape reference.
  - Design 757, pages 168 and 169, is the side-split target. A garage sits under the bedroom block, two low side gables step down, and siding stops at a straight line above a plain lower wall. The plan is 46 ft by 23 ft 4 in (14.02 by 7.11 m). Up and down flights lie side by side next to the vestibule. Take the massing, the step between roofs and the stair position.
  - Design 7:12, pages 188 and 189, is the raised-entry target. It is 32 by 30 ft (9.75 by 9.14 m), its two flights rise and fall side by side from the front door, and its text puts the lower floor "only four and a half feet below grade", which is 1.372 m. Take the landing plan, paired low windows and buried depth.
  - Design 753, page 166, has living rooms across the front, bedrooms across the back and utility and recreation rooms below the bedrooms. It suits a lot that falls away from the street. Take that back-split plan.
  - Design 814, pages 156 and 157, is a two-level house with a split entrance by K. Briestensky of Guelph. Take it as evidence that the plan was drawn near Waterloo.
  - The text gives four steps up in design 751, six in 2307 and seven in 761. Take 4 to 7 as the documented range of short flights.
- [Postwar side-split](https://rehousing.ca/08-Postwar-Sidesplit) and [postwar back-split](https://rehousing.ca/design-catalogue/multiplex-conversions/postwar-backsplit/), ReHousing, undated. They describe Toronto houses with an integrated garage under the second storey, and houses with one storey in front that split into lower and upper rooms facing the yard. The lower rear level often meets the yard. The carport or garage sits under the main roof. Take the level arrangement, not the Toronto lot sizes.
- [Bungalow, side-split and back-split guide](https://bungalowfinder.ca/backsplit-vs-sidesplit-vs-bungalow-ontario), undated, read as a search summary only. It uses the same three names and counts a fourth level when a basement lies under the living rooms. Take the names.
- [215 Westheights Drive](https://krealtypros.com/property/215-westheights-drive-kitchener-on-n2n-1k2/?pdf=267306), Forest Heights, listing sheet, undated. It records a raised bungalow in brick and aluminium siding, an asphalt shingle roof, an attached garage with two spaces and 2,034.35 sq ft in total. A [second listing](https://www.royallepage.ca/en/property/ontario/kitchener/215-westheights-drive/25580348/mls40742220/) gives 1974. Take the local material pair. Its garage is double, so it is not a target for the single garage.
- [A Kitchener back-split](https://slgpropertydeals.ca/property/detached-backsplit-in-kitchener/), listing, undated. Built in 1975, it has four levels, 1,153 sq ft above grade, a 40 by 100 ft lot (12.19 by 30.48 m) and no garage. Take the four levels and the narrow lot.
- Neighbourhood guides for [Laurentian Hills](https://www.teampintoblog.com/post/alpine-and-laurentian-hills-your-complete-waterloo-region-neighbourhood-guide), [Country Hills](https://lovethathouse.com/countryhills.html) and [Forest Heights](https://chestnutparkwest.com/resources/community-information/kitchener/forest-heights/) describe these forms and dates. In Waterloo, [Lincoln Heights](https://drewathome.com/lincoln-heights/) and [Beechwood](https://lovethathouse.com/beechwood.html) do the same. The Forest Heights and Waterloo pages were read as search summaries. Take them as reasons to search, never as proof about one house.
- [Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0), City of Kitchener, queried 24 December 2026. Counts are under Coverage.
- [2021 Census profile, Kitchener](https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/details/page.cfm?Lang=E&SearchText=Kitchener&DGUIDlist=2021A00053530013&GENDERlist=1%2C2%2C3&STATISTIClist=1%2C4&HEADERlist=0), Statistics Canada, read as a search summary. It gives 29,425 homes from 1961 to 1980 and 12,795 from 1981 to 1990. The sum is 42,220, which the wishlist rounds to 42,200. It counts all homes, including apartments.
- Repository data are [campus.json](../../public/assets/campus.json), [ground.bin](../../public/assets/ground.bin), [city-homes.ts](../../src/city-homes.ts), [city-skin.ts](../../src/city-skin.ts) and [city-profiles.mjs](../../tools/city-profiles.mjs).

## Player experience

I walk down Coleridge Drive and one house has two roofs. The right part has a garage door in a brick wall, with pale siding and bedroom windows above. The left part is lower, but its big living-room window is higher than the garage door. I can tell from the road that the floors do not line up.

I open the front door beside the garage. Eight steps go up to the living room. From there I turn back and eight more go up to the bedrooms. Another short flight goes down to the basement. I never climb a full storey at once. Looking through the living-room window from the street, I see that same floor at that same height.

At a raised ranch I open the door and stop on a landing. The living room is half a floor above me and the family room is half a floor below. I can see a little of both. At a back-split the street side looks like a bungalow, and the second row of windows appears only when I walk around it.

A good version feels like two boxes slid past each other. A bad one is an ordinary two-storey house with a painted line, a window crossing a floor, a door opening into a stair, or a garage ceiling that cuts through a bedroom.

## Behaviour and numbers

Lengths are metres. East is positive X and south is positive Z. A number without a source is chosen to give clear shapes and to fit the finished kits.

### Local frame

For each house, x runs right along the front wall as seen from the street, y is up and z runs inward from the front face. Hand 1 puts the garage on the right. Hand −1 mirrors x and moves every opening, stair and gutter with it, without mirroring text or latch rules.

`G` is terrain height at the centre of the garage door. If there is no garage, use the centre of the front door. `S` is the half-storey step. The default is

S = 2.741 / 2 = 1.3705.

The 2.741 storey comes from [the shell generator](building-shell-generator.md). The result is 1.5 mm from the 1.372 m in design 7:12. Each floor slab is 0.18 thick, so rooms have 2.741 − 0.18 = 2.561 of clear height. Each eave is 2.741 above the floor beneath it.

### Half-flights

The number of rises is `n = ceil(S / 0.18)`, using the limit in [the layout generator](interior-layout-generator.md). Going is 0.28 per rise and clear width is 1.00.

| S | Rises | Each rise | Flight length |
|---|---:|---:|---:|
| 0.72, smallest documented record | 4 | 0.180 | 1.12 |
| 1.08 | 6 | 0.180 | 1.68 |
| 1.26 | 7 | 0.180 | 1.96 |
| 1.3705, default | 8 | 0.1713 | 2.24 |
| 1.44 | 8 | 0.180 | 2.24 |
| 1.62, largest | 9 | 0.180 | 2.52 |

Inputs at both ends are allowed and values outside them return a named error. Only a dated plan or survey may set S away from the default. A roof measurement may not, because the height raster is too coarse. Seven-step houses in the 1965 book used a taller rise than 0.18. The default therefore has one more step than some real houses. Record that difference and do not break the layout generator's limit.

### Floors and roofs of the three forms

All heights are above G. The garage slab is 0.05 above grade and 0.10 below the entry floor, so water and fuel stay out of the house.

| Part | Side-split | Back-split | Raised ranch |
|---|---:|---:|---:|
| Front door floor | 0.15, lower hall | 0.45, living floor | 0.15, landing |
| Garage slab | 0.05 | 0.05 | 0.05 |
| Lower floor | 0.15 | 0.45 − S = −0.9205 | 0.15 − S = −1.2205 |
| Living floor | 0.15 + S = 1.5205 | 0.45 | 0.15 + S = 1.5205 |
| Bedroom floor | 0.15 + 2S = 2.891 | 0.45 + S = 1.8205 | 1.5205 |
| Basement under living rooms | 0.15 − S = −1.2205 | optional, 0.45 − 2.741 = −2.291 | none |
| Low eave | 1.5205 + 2.741 = 4.2615 | 0.45 + 2.741 = 3.191 | garage, 0.05 + 2.741 = 2.791 |
| High eave | 2.891 + 2.741 = 5.632 | 1.8205 + 2.741 = 4.5615 | 1.5205 + 2.741 = 4.2615 |

Roofs use the roof kit's 1 in 4 slope and 0.60 overhang, with asphalt shingles.

- **Side-split.** Each block has its own side gable with its ridge parallel to the street. For depth D, the ridge is D / 8 above its eave. At D = 9.60 that is 1.20, so ridges are at 5.4615 and 6.832. The step between them is S. The lower roof ends in flashing at the taller wall.
- **Raised ranch.** One side gable covers the main block. At D = 9.60 the ridge is 5.4615. The garage has its own lower gable that ends at the main wall.
- **Back-split, wide.** At a main width of 12 or more, one gable covers both parts with unequal eaves. The front slope rises without a break from the front eave. Its ridge depth is `r = (D + S / m) / 2`, where m is 0.25. At D = 11.00, r = (11 + 5.482) / 2 = 8.241 and the ridge is 3.191 + 0.25 × 8.241 = 5.251. From the back it is 4.5615 + 0.25 × 2.759 = 5.251, which agrees. This avoids a valley against the rear wall.
- **Back-split, narrow.** Below 12 the ridge runs from front to back. The front part has a gable facing the street. The rear part has the same width and slope with its eaves S higher, and flashing closes the step.

In the wide form, the dividing wall is at depth `f`. The upper room needs 2.44 of clear height there. The roof underside is 2.741 + 0.25f − S − 0.16 above the upper floor, so f must be at least (2.44 − 2.741 + 1.3705 + 0.16) / 0.25 = 4.918. At the default f = 5.40 the clearance is 2.561. If f is smaller, or r is greater than D, use the stepped roof.

A mapped hip or a survey beats these gables. Keep a mapped hip when its slope is from 1 in 6 to 1 in 2, and put it on the eaves above.

### Plan sizes

| Form | Default width by depth | Allowed main width | Allowed depth |
|---|---|---|---|
| Side-split | 15.00 × 9.60, two blocks of 7.50 | tall block 6.97 to 11.00, living block 4.50 to 10.00 | 7.00 to 13.50 |
| Back-split | 13.00 × 11.00 including garage, f = 5.40 | 7.50 to 16.00 | 9.50 to 15.00 |
| Raised ranch | 11.00 × 9.60 plus a 3.90 garage | 9.00 to 15.00 | 7.00 to 13.00 |

Mapped outlines always win over default sizes, but one outside the allowed range goes to review. The side-split depth limit is 13.50, chosen so that the 13.27 deep outline of number 260 is allowed. The minimum tall block is 0.24 outer wall + 3.05 garage + 0.20 partition + 3.24 stair and hall + 0.24 dividing wall = 6.97. The garage must be at least 6.00 deep inside, chosen to hold a parked car. A garage at the front of a block shallower than 6.44 is rejected because 6.44 less a 0.24 front wall and a 0.20 rear partition is exactly 6.00. Equality passes.

Use one sectional door of 2.7432 × 2.1336 for a single garage. It needs 2.1336 + 0.45 = 2.5836 of height. In the side-split, the clear height is 2.891 − 0.18 − 0.05 = 2.661. That leaves 0.0774. Without the 0.10 step down it would be 2.561 and the door would not fit. The built door family also needs 0.152 of trim on each side, so the opening takes 2.7432 + 0.304 = 3.0472 of the 3.05 minimum garage, and at least 2.7436 of clear depth.

`city.garage` in the map is not a survey for most houses. `alignDoors` in [city-access.mjs](../../tools/city-access.mjs) puts it at the wall where a driveway ends and makes it 0.864 of the driveway width. The same function then moves `city.front` away from it. Only 256 and 264 Shakespeare have values measured from photographs. Treat the mark as proof that a driveway ends at that block, not as a door width. Without a photograph use the single door, centred in its garage. A photographed wider door is one sectional door of its seen width up to 5.05, and the tall block must then be at least that width + 0.304 + 3.92 wide. The 3.92 is the 6.97 minimum less the 3.05 garage. If it is not, send the house to review. A house with no garage mark and no photographed garage gets none.

### Side-split stair

The fixture's tall block runs from x = 7.50 to 15.00. The dividing wall is x 7.50 to 7.74, the hall is 7.74 to 11.06, the garage partition is 11.06 to 11.26, the garage is 11.26 to 14.76 and the outer wall is 14.76 to 15.00.

- Lane A, z 2.30 to 3.30, climbs from the lower hall at x = 9.98 to the living floor at x = 7.74.
- Lane B, z 3.40 to 4.40, climbs from the living floor at x = 7.74 to the bedroom floor at x = 9.98.
- Under lane B, a third flight goes from the lower hall at x = 9.98 down to the basement at x = 7.74.
- The landing from x = 9.98 to 11.06 is 1.08 deep on the lower and upper floors. The living landing is x 6.50 to 7.50. The front door is centred at x = 10.52 and opens into the lower hall.

Stacked flights are always 2S = 2.741 apart before their structure is subtracted. Keep the stair structure at most 0.20 thick, which leaves 2.541. Lane A needs a hole in the bedroom floor. Its fourth step up is 0.685 above the hall, where the slab would leave only 2.561 − 0.685 = 1.876. That step begins 1.40 from the dividing wall. Cut the slab for 1.50 from the wall. The third step is then the highest under the slab, with 2.561 − 0.514 = 2.047 of headroom. This passes the 2.00 limit. Cut the lower hall slab over the basement flight for its full 2.24.

For another S, the hall must be at least 0.28n + 1.00 wide. At nine rises that is 3.52, so the tall block minimum rises by 0.28 to 7.25. Guards are 0.90 high at each open edge, chosen to match the scale of a house rail.

### Back-split and raised-ranch stairs

The back-split turns the same stair so its flights run in z from the dividing wall at z = 5.40 to 5.64. One lane rises to the bedrooms. The other falls to the lower rooms, with the same 1.50 hole in the bedroom floor above it. Each ends 2.24 later at z = 7.88 and has a landing to 8.96. The front door opens into the living floor.

A raised ranch has a stairwell centred in the main block. For the default width, it covers x 4.45 to 6.55 and z 0.24 to 3.98. The level landing is z 0.24 to 1.74. The up lane is centred at x = 4.95 and the down lane at 6.05, each 1.00 wide with 0.10 between them. Both end at z = 1.74 + 2.24 = 3.98. Leave the whole well open through the living floor. The front hall is then S + 2.561 = 3.9315 high. The door is centred at x = 5.50.

If the front door in the evidence is elsewhere, slide the well to it. The well must stay 0.24 from every outside wall. If no position works, send the house to review.

### Entries

A side-split normally enters the lower hall. It may use a living-room door only when that floor is no more than 0.95 above the ground at the door, because 0.95 is the raise limit in [the porch spec](porches-steps-and-stoops.md). On flat ground the living floor is 1.5205 up and does not qualify. The ground must rise at least 0.5705 from the garage to that door. Porch steps then make the climb. A photograph or plan showing a living-room door over the limit goes to review.

The mapped `city.front` of both 325 and 260 lies in the living block, with ground 4.653 and 6.009. Their living floors would be 4.572 + 1.5205 − 4.653 = 1.440 and 5.869 + 1.5205 − 6.009 = 1.381 above it, which is over the limit. Those points come from `alignDoors`, not from a survey, so they do not send the houses to review. Put the door in the lower hall and move the front walk to it. The old walk is drawn to the mapped point, so the porch and driveway owners must replace that walk in the same swap.

All three forms send the front-door floor and position to the porch planner. The garage has a door to the house only where its 0.10 rise and the 0.90 leaf fit. If that door would open into a flight, omit it and keep the outside route.

### Rooms

The layout generator chooses rooms. This item fixes their floor heights and reserved stairs and passes these preferences.

| Form | Lower level | Living level | Bedroom level |
|---|---|---|---|
| Side-split | hall, garage, family room or laundry behind it | living, dining, kitchen | three bedrooms, bath |
| Back-split | family room, half bath, laundry | living, dining, kitchen across the front | bedrooms and bath across the back |
| Raised ranch | family room, laundry, spare room | living, dining, kitchen, bedrooms, bath | same as living |

The fixture's 3.50 × 9.12 zone over the garage fits two double bedrooms of 3.50 × 4.51 with a 0.10 partition between them. The minimum is 3.00 × 3.40. A lower bedroom needs the window the layout generator asks for. If only a high hopper fits, use the room for storage or recreation.

### Windows

Give every opening the ID of its actual floor. Measure sills from that floor, never from an average storey.

- Bedrooms use 1.80 × 1.20 sliders with a 0.85 sill.
- Living rooms use the 2.40 × 1.35 picture assembly with a 0.80 sill.
- Lower rooms facing high ground use two joined 1.00 × 0.60 hoppers. Set the sill 1.42 above the lower floor. On flat ground at a raised ranch, this is −1.2205 + 1.42 = 0.1995 above grade. No well is needed. Send this clearance to the window planner as the plan evidence it requires.
- If finished ground is less than 0.15 below a sill, use the window family's well. If a well will not fit, leave the wall closed.
- If rear ground is at least 0.15 below the lower floor, lower rooms may use ordinary sliders. A patio door also needs a floor no more than 0.95 above that ground.

Reject any window crossing a slab, dividing wall or belt line. Keep 0.20 of solid wall beside each window and run end. Doors use the trim and clearances of the door family instead. The fixture's 0.9204 front-door frame at x = 10.52 ends at 10.98, only 0.08 from the garage partition.

### Brick, siding and trim

Brick covers the lower wall and stops at one level belt line per block. The belt is at the bedroom floor for a side-split's tall block, the living floor for a raised ranch, and the bedroom floor along the sides and back of a back-split. A side-split's living block and a back-split's front are brick to the eave, with siding in the gable. This keeps the brick next to people and the siding on the raised part.

Brick is the mapped outer face. Siding is set in by 0.04 and hangs over the brick on a sloped metal flashing 0.04 deep and 0.05 high. Move no floor or window to suit a brick course. Cut the last siding course at the eave. A default upper wall is 2.741 / 0.2413 = 11.36 double panels, so it has 11 full panels and one of 0.087.

| Year | Upper cladding | Swatches |
|---|---|---|
| 1961 to 1979 | horizontal aluminium, 0.12065 exposure, double panels 0.2413 high | facade spec's aluminium 0 to 11 |
| 1980 to 1990 | the same aluminium | aluminium 0 to 23 |
| Replacement proved by a photograph | vinyl, or the seen material | that material's list |

For houses with no material survey, use the facade spec's blended brick. Keep 20 in 100 as brick to every eave, and give the other 80 the normal siding. These shares are chosen to break repetition. Draw with 32-bit FNV-1a over the UTF-8 text `split|1|outline ID|field name`, using hex offset basis 811c9dc5 and prime 01000193, then take the remainder by 100. Values 0 to 19 are all brick. A survey wins over a draw. If direct neighbours match in form, hand, brick and siding, the higher ID advances one siding swatch and stops.

This item owns the belt flashing, 0.09 corner posts, 0.05 window channels, garage frame, wall vents and small gable vents. Shell, roof, window, door, facade and porch services own their named parts.

## States and edge cases

- **Moving through it.** Each flight is one record in `phys.stairs`. The built player controller supports the body on a straight ramp through that record, from the lower floor to the upper one, and the animation places the feet on the drawn treads. The pitch is atan(1.3705 / 2.24) = 31.5 degrees and the steepest allowed is atan(0.18 / 0.28) = 32.7, both under the controller's 40 degree limit. A blocked flight stops them at the first contact without moving the house. Two people sharing a 1.00 flight use the normal body contact and route owners. The floor above never becomes support for someone on the flight below.
- **Doors and vehicles.** The door system owns every leaf. A front door must clear the landing or be hinged to the other side. A closing powered garage door reverses when it meets a body, according to its own spec, and a car uses the same slab as a person. Doors start locked unless the plan passes `locked: false` or an `authorize` rule.
- **Floors below the ground.** The raised ranch's lower floor and the side-split's basement are under the terrain. Outside a room, `floorAt` starts from the terrain height and accepts only a surface above it, so a player there would be lifted to the lawn. Every level therefore needs a room context, and the drawn terrain needs a hole inside the walls. See Dependencies for who supplies both.
- **Damage.** Brick panels, siding panels, belt lengths, corner posts, vents, flights and guards have separate stable keys. Removing siding exposes sheathing. Removing a flight removes its `phys.stairs` record in the same update and leaves a real drop. It never leaves an invisible ramp. The neighbouring half-floor keeps its own support records.
- **Glass and heat.** A broken living-room window opens only the living room. The dividing wall and the stairwell connect air, sound, smoke and light only where they are open.
- **Slope.** Each block meets its own ground with foundation. Sample every wall corner and every 1 m between them. A fixed floor never tilts. If the lower floor needs more than 0.95 of exterior steps, omit that exterior door. Keep the interior stairs.
- **Old roof data.** A difference between two roofs does not prove a split floor. Follow the evidence rules under Coverage.
- **Changes over time.** A garage converted to a room keeps its slab, step and old opening. A sealed lower flat keeps the half-flight and uses the layout generator's separate-suite rules. Do not lift its floor to make levels match.
- **Loading.** Build in private, then swap walls, roof, supports, wall barriers, windows, doors and room links in one update. A failed file or invalid plan leaves the old house complete. Cancelled or late work is discarded by generation number. Removing it twice does nothing the second time.
- **Failure at startup.** An error thrown from any Thing's `setup` stops every feature and the map. An error thrown by a world-streaming provider in `stage` or `publish` fails the whole move to that area. This item must therefore catch its own missing files, bad plans and missing services per house, record a `failed` notice, and return the old house. Its `requires` list may name only installed Things, because an unknown ID also throws.
- **A visitor during loading.** Start no swap while a person, animal or vehicle overlaps the changed volume. Finish after it clears. A later valid plan replaces the waiting one.
- **Saving.** The built damage model already saves every changed part's condition and revision under its key, so this item keeps no second copy and saves nothing else. Plans are rebuilt from their inputs. Register the parts with `registerManifest` after each stage. The model then calls each binding's `project` with the saved state, which must be safe to apply twice. A saved part whose key is no longer registered stays in the damage model's save untouched. List those keys as orphans in `splitHouse`. Part keys must not contain the plan version. `registerPart` throws when a saved key returns with any different registration field, including its material or source text, so give a changed part a new key.
- **Weather and time.** Rain wets lower roofs, belts and exposed steps. Snow collects by each roof surface. The stepped wall sheds water through its flashing. Occupied rooms alone decide which windows are lit at night. Seasonal plants and snow do not change floor heights.
- **Missing data.** Unknown years do not become 1970. An unmatched house stays as it is and joins the review list.

## Interfaces

### Files and entry points

Put runtime code and tests in `src/things/house-split-level-raised-ranch/`. Put the Blender script, selector and checker in `tools/things/house-split-level-raised-ranch/`. Put exports in `public/assets/things/house-split-level-raised-ranch/`. Export all GLB files from the script on Ralph.

1. `planSplit(record, terrain, evidence)` returns an immutable plan or errors with field names. The plan has form, hand, G, S, blocks, floor and roof heights, stair wells, openings, finishes, trim, seed and a source for every field.
2. `splitKit(plan)` returns input for `planShell`, `planRoof`, `planWindow`, `ExteriorDoors.bind`, `planPorch` and `resolveFacade`.
3. `splitLevels(plan)` returns fixed landings, floor outlines, flight boxes, slab cuts and room preferences for the layout generator.
4. `stageSplit(manifest, instance, signal)` returns `publish`, `rollback`, `snapshot` and `dispose`, the same four functions a world-streaming batch has. It runs inside the shell transaction once the shell generator exists.
5. `splitHouse(id)` returns the committed plan with its orphan part keys, or null. `applySplitPart(id, part)` is the damage binding's `project` function. It ignores a part whose revision is not higher than the one shown and throws on a key the plan does not have. `onSplit(listener)` returns an unsubscribe function and reports ready, changed, failed, cancelled and removed. Catch and log each listener's error so that one listener cannot stop the swap. Listeners must return at once and queue their own work.
6. `node tools/things/house-split-level-raised-ranch/split.mjs select --out DIR` writes the address ledger. `build --input FILE --out DIR` and `check --case N --out DIR` make and verify a case.

### Dependencies

Read this list with today's state in mind. The door family, damage model, save state, player controller, level of detail, world streaming, performance budget and capture harness are built in `src/things/`. The shell generator, roof kit, layout generator, window family, facade palettes, porches, driveways, enterable interior runtime and art reference set have specs only. The functions `planRoof`, `planWindow`, `planPorch`, `resolveFacade`, `referenceFor` and the layout service do not exist in the code yet. A `planShell` exists in the built `interior-shell-kit`, but it plans one interior room and is not the shell generator's function of the same name.

- [Shell generator](building-shell-generator.md) receives separate floor outlines and offsets for each block. Run `planShell` again after layout returns final stair cuts. Never cut an already published slab.
- [Roof kit](roof-kit.md) receives each eave height. The wide back-split needs two eave heights on one gable. Pass its two exact planes as observed facets. If the installed kit accepts only equal eaves, extend its input and keep equal eaves as the default for its present callers.
- [Layout generator](interior-layout-generator.md) uses `prepare` with `splitLevels`, then `validate` and `publish`. It receives both landings before choosing rooms. It may not flatten, average or renumber them. Its existing 1.44 raised-entry fixture remains valid as an explicit S.
- [Windows](residential-window-family.md), [doors](exterior-door-family.md), [facades](facade-material-palettes.md) and [porches](porches-steps-and-stoops.md) receive actual floor and wall IDs. [Driveways](residential-driveways.md) receives the garage threshold and side.
- The door family is called as `ExteriorDoors.bind(owner, revision, records, options)` and returns `{ready, release}`. It throws at once on a bad record, so catch that inside the stage. The revision must rise for each owner. Every record needs the city, building, unit, opening, source, confidence, route and floor. Use `fixture: true` in tests, which saves nothing. Its events are ready, failed, commit, contact, refusal, stopped, seated, blocked, reversed, changed and sound. There is no `opened` event. A fully open leaf sends `stopped` with its fraction at 1.
- [Enterable interior runtime](enterable-interior-runtime.md) owns the room context for real houses. It must set the active floor, the `phys.stairs` records and the room links for every half-floor, and accept two floors on one side of a landing.
- The terrain hole belongs to the shell generator, with the ground kept where it is outside the walls. Today only `pits` in [excavation.ts](../../src/excavation.ts) cuts terrain, from a fixed list of campus sites.

If shell or roof code is missing, Milestone 1 uses a labelled local adapter in the test fixture only. If layout is missing, Milestone 2 uses the fixed stairs in this spec in empty test rooms. Missing windows get labelled frames there. The doors are real, because their family is built. Missing facade code uses brick #905F49 and siding #DDD8C8 from its surveyed 256 Shakespeare case. A mapped house keeps its old complete drawing until every required service is installed.

Milestone 2 also delivers a fixture-only room adapter. While the player's feet are inside the fixture it sets `phys.stairs` to the fixture's flights, and `phys.interiorHeight` to a function that returns the half-floor nearest `phys.walkY` at that point. The controller already keeps `phys.walkY` at the player's height. The adapter also hides the drawn terrain under the plan and lifts the old wall barriers of block 222365343. `Interiors.enter` in [interiors.ts](../../src/interiors.ts) writes the same fields, so the adapter must save their old values, write after it and restore them on leaving, on dispose and on any error. No real house may use this adapter. It is deleted when the interior runtime drives the fixture.

### Existing code

`homeFacade` in [city-homes.ts](../../src/city-homes.ts) spaces storeys evenly. On a two-level house it draws siding on the upper side walls when the house has a wing, and on two in five of the rest. It has no half-floor supports. The callers are:

| Function | Callers |
|---|---|
| `homeFacade` | [city-skin.ts](../../src/city-skin.ts) |
| `citySkin` | [buildings.ts](../../src/buildings.ts), tests `city` and `albert-392` |
| `pitchedRoof` | `city-skin.ts` and [aerial.ts](../../src/aerial.ts) |
| `cityOutline` | [city-skyline.ts](../../src/city-skyline.ts), test `city` |
| `homeEntries` | `tools/city-access.mjs`, `tools/city-address.mjs`, `tools/city-profiles.mjs`, `tools/world/band.mjs`, `tools/world/restore-bays.mjs`, tests `city`, `city-survey` and `west-villas` |

The household test covers people and jobs, not house drawing. `garage-links.test.mjs` walks routes to closed garage walls, so run it as well when an address is adopted.

Keep all these functions and their unadopted output. On an adopted ID, suppress the `Architecture.make` output with its `citySkin`, `homeFacade` and `pitchedRoof` parts, the aerial roof and the old wall barriers together. Restore them together on rollback. The barriers are the full-height walls that `Physics.shells` puts on every private house edge. Nothing opens them for a house door today, so a new door in an old wall would be blocked. `CitySkyline` skips buildings under 12 m, which includes every house here, so it needs no change. Replace `homeEntries` positions through the exterior-door owner, not by changing that shared function. Keep `splitProfile`, a private function that only runs in the offline map build, as a source of roof candidates. Do not treat its name as proof of split floors.

The wishlist has no item that lists this one as a dependency. The layout generator and [living-room generator](living-and-family-rooms-generator.md) mention it. They use `splitLevels` and floor IDs. Renovation, climbing, damage and holiday lights can read stable part keys, wall areas and trim runs from `splitHouse`.

### Cost

Use at most three structure bays and three roof bays per house, one each for the two main blocks and garage. Their owners charge them. This item's own trim is limited to 12,000, 3,000 and 600 triangles and 4, 2 and 1 draws at L0, L1 and L2. It adds no private texture.

For Kitchener, declare 6 houses at L0, 10 at L1 and 30 at L2. This chosen envelope covers both sides of a suburban street and must be checked when streets load. Trim then costs at most 72,000 + 30,000 + 18,000 = 120,000 triangles and 24 + 20 + 30 = 74 draws, before shadows. One shadow pass can double both. Structure and roof can cost much more, so their owners must admit the whole scene under their own ceilings. Register this item's trim with `registerCost` in the built performance budget. None of these limits has been measured. Milestone 4 must measure the same scene without trim before it judges them.

## Coverage

### What the city data can prove

Kitchener's outline service returned 22,652 active outlines dated 1961 to 1990. Of these, 10,823 one-storey, 9,784 two-storey and 1 three-storey outlines are coded single, semi or duplex, for 20,608. The codes have no split-level value. Outlines are also different from the 42,220 census homes, which include apartments.

I used three rough longitude and latitude boxes to size the review work. They are not official neighbourhood limits.

| Area | Box, west and south to east and north | One storey | Two storeys | Total |
|---|---|---:|---:|---:|
| Forest Heights | −80.545, 43.418 to −80.515, 43.438 | 1,471 | 1,934 | 3,405 |
| Country Hills | −80.490, 43.405 to −80.470, 43.420 | 1,217 | 655 | 1,872 |
| Laurentian Hills | −80.512, 43.408 to −80.490, 43.428 | 1,241 | 644 | 1,885 |

These counts include bungalows and ordinary two-storey houses. They are candidates only.

### Evidence rule

Give each candidate one result.

1. **Documented.** A plan, permit, dated listing or assessment names the form.
2. **Observed.** A dated street or yard photograph shows offset windows, floors or a mid-level entry.
3. **Inferred.** Only a side-split may use this result. It has two fitted roofs whose eaves differ by S within 0.45, and the map's garage mark on the taller block. Its predicted eaves must both be within 0.45 of the map.
4. **Other.** Evidence shows a bungalow, a full two-storey house or a one-storey wing.
5. **Review.** Anything else.

The 0.45 margin is chosen as about a third of a half-storey. It keeps the result closer to a half-step than to level or full-storey floors. The heights come from a one-metre raster, so an inferred record must keep its label. Never infer a back-split or raised ranch from height alone, since a bungalow with a high foundation can look the same.

### Houses on today's map

There are 58 homes with a second roof. Of these, 46 have two fitted roofs. A repeatable query finds seven with an eave difference from 0.9205 to 1.8205.

| Block | House number | Difference | Garage in taller block | First result |
|---|---|---:|---|---|
| 555301846 | 325 | 1.35 | yes | inferred side-split |
| 220675426 | 260 | 1.72 | yes | inferred side-split |
| 710344422 | 120 | 1.31 | none recorded | review |
| 222365336 | 307 | 1.53 | none recorded | review |
| 1174907788 | 272 | 1.65 | none recorded | review |
| 1174907768 | 275 | 1.77 | none recorded | review |
| 219956324 | 317 | 1.82 | none recorded | review |

Number 325 is beside Coleridge Drive and fits especially well. Garage grade is 4.57, so predicted eaves are 4.57 + 5.632 = 10.202 and 4.57 + 4.2615 = 8.8315. The map has 4.39 + 5.71 = 10.10 and 4.39 + 4.36 = 8.75. Number 260 is beside Shakespeare Drive. Its predicted eaves are 11.502 and 10.1315, compared with 11.42 and 9.70. Its worst difference is 0.4315 and it passes by 0.0185. Check that one first.

Their outlines also fit the plan limits. Number 325 has a tall front 10.04 wide and 11.69 deep, a living front 6.81 wide, and its garage on the right, so it is hand 1. Number 260 has a tall front 8.25 wide and 13.27 deep, a living front 6.74 wide, and its garage on the left, so it is hand −1. The map marks their garages 4.92 and 4.51 wide, but both numbers are driveway estimates. A real 4.92 door would need 4.92 + 0.304 + 3.92 = 9.144 of tall front, and 325 has room for it. A real 4.51 door would need 8.734, and 260 does not. If a photograph shows that door on 260, move the house to review.

The current model shows 256 and 264 Shakespeare with a high block and low garage. Their eaves differ by 2.46 and 2.41, close to a full storey. They have split roofs, but this data does not show split floors. Keep them out unless new evidence proves a half-floor. The other 37 fitted pairs also start as other or review, with their measured differences.

A front-eave search from 3.60 to 4.40 above the ground at `city.front` found 117 one-storey homes that could be raised ranches, 23 with garages. They all begin in review. Lot 222365343 at 134 Iroquois Place is only the test site. Its real house is not one of these forms by any evidence found here.

### Both cities

Search Kitchener's Forest Heights, Country Hills, Laurentian Hills and every other 1961 to 1990 district. In Waterloo search Lincoln Heights, Beechwood, Lakeshore and the rest of the subdivisions north and west of Uptown. Include older or newer houses only when their own evidence proves the form.

Today's `campus.json` holds 2,391 buildings, all in Waterloo, between −1,456 and 1,572 east and −1,412 and 1,468 south. It has no Kitchener district. The ledger can cover Kitchener from its outline service now, but no Kitchener house can be drawn until its district pages exist.

Complete the ledger offline. Publish only when the matching terrain and city page load. Reuse the same plan after streaming. An unloaded street remains unbuilt in the game and must not appear on the Iroquois test lot. The final report gives counts by city, district, form and result. Documented, observed, inferred, other and review counts must add to the candidate total.

## Art direction

Match the first drawing of design 757 before adding trim. Its strongest features are the two stepped roofs, the deep shadow line, the plain garage wall and the living window beside a higher bedroom window. Use design 7:12 for the raised ranch's centred entry and paired windows. Use design 753 for the back-split's modest street front.

Compare close materials with the approved `bay` from `referenceFor(item, 'bay')` once the art reference set provides that function. Until then, or if no bay is approved, use the asset pipeline's labelled calibration bench and mark the comparison pending. Aluminium has a low sheen, straight laps and small dents near a driveway. Brick has thicker visual weight and visible mortar. Keep the flashing thin.

Avoid a different colour on every block, large fake shutters, thick modern black frames and random stone. Do not make a half-floor by moving only the windows. At night, light from the two interior levels should meet in the stairwell without passing through the dividing wall.

For final approval collect one dated front photograph and one side or rear photograph for each form. Use 325 Coleridge for the first side-split if its evidence confirms the form. Choose the other two from documented rows in the ledger. The CMHC drawings can approve the fixture, but not a real address.

## Milestones

```json
[
  {"title":"Three split shells and their roofs","goal":"Build correct side-split, back-split and raised-ranch volumes, floors, openings and staggered roofs from scripted Blender assets in a private test view."},
  {"title":"Half-flights and connected rooms","goal":"Connect every floor through matching stairs, slab cuts, rooms, doors and window views, with working support and clearance for people."},
  {"title":"Finished, damageable houses","goal":"Add garages, brick, aluminium, trim, seeded variation, saved damage, atomic loading and detail levels that look identical."},
  {"title":"Split-level houses across both cities","goal":"Publish verified addresses, protect all other buildings, complete the evidence ledger and meet the measured scene cost."}
]
```

## Acceptance checks

### Common setup

Milestone 1 supplies `check --case N --out DIR` and a private `splitProbe` with reset, stage, ready, snapshot, plan, ray, restore and dispose. Milestone 2 adds place, support, sweep, route and the room adapter. `place` calls the player's `teleport` with an exact height, because `walk.go` can only put a player on the ground. Milestone 3 adds state, reload, fault, hold, release and forceLevel. Milestone 4 adds address and audit. None of these exists today.

The capture harness is built. Register the fixture with `registerCapture`, stage the case in `prepare` and return from `ready` only after the readiness event. A harness case cannot stage a second case part way through. For checks with several stages, `check` runs its own Playwright script that uses `prime` and `settle` from [browser.mjs](../../src/things/capture-harness/browser.mjs) and then calls the probe.

Launch a fresh desktop Chrome at 1,440 × 900 CSS pixels, scale 1, with `?qa`, empty storage and muted audio. Use the case fields `when: "2026-10-06T13:00:00-04:00"`, `sky: "Clear"`, `seed: 41` and `pose: [-252.72, 569.02, -0.625, -0.08]`. `prime` fixes the date, timers and random numbers from `when` and `seed` before the page loads. Replacing `Date.now` alone is not enough. `settle` stops the frame loop, clears the controls, sets the sky and minute 13 × 60 = 780, and calls `walk.go` with the pose. For a case at another minute, change `when`. Fulfil `/conditions` with that clock, report null and stale false. Positions are metres east and south, and angles are radians. Time in a check is script time, which moves only when the script steps the game at 60 ticks per second.

Checks 1 to 11 use the fixture at 134 Iroquois Place, block 222365343. Suppress only that house. Use hand 1 and fixed G = 4.80. Terrain data gives 4.84, 4.78 and 4.73 across the side-split front, and 3.47, 3.24 and 3.46 at depth 9.60. This is a real slope test.

The front midpoint is (−239.85, 551.18). Rightward from the street is (0.811, 0.585), and inward is (0.585, −0.811). Centre each default form there. For the 15.00 side-split, local (0, 0) is (−245.93, 546.79). For the 14.90 raised ranch, it is (−245.892, 546.822). A local point is the origin plus x times the right vector and z times the inward vector.

Use three views. The harness gives recording cameras a 56 degree vertical field. Only the player camera keeps the game's own lens, which is 55 degrees at rest outdoors.

- **P, player view,** is the normal chase camera at the pose above, 22 m in front.
- **V, wide view,** is a recording camera at (−260, 27, 566), looking at (−236.3, 7, 546.29).
- **F, overhead view,** is at (−252.72, 202, 569.02), looking at (−239.85, 7, 551.18). It is not straight down, so the normal vertical up vector works and the house faces the bottom of the frame.

P is on Iroquois Place by map data, 1.6 m from its centre line, where the ground value is 4.715. The map puts no building or tree on the straight lines from P, V, F or the rear camera to the house, and all three default forms stay at least 8.4 m from the neighbours. No image from any of them was seen. Stop with a setup error if the player is blocked or the fixture is hidden. At 0 s capture P, V and F with the original house. At 1 s stage the case. Pause script time until `previewReady` in Milestone 1 or `ready` later, with shaders prepared. Capture P, V and F at 2, 3 and 4 s. Begin named operations at 5 s, one per second, and wait for their named event. Freeze unrelated motion. At the end restore the original house and match its first frame.

### Checks

1. **Milestone 1. Side-split shape.** Stage 15.00 × 9.60. P must show a garage below bedrooms and a separate living block between those floor heights. V must show two low gables with a clear step, and F must show no open strip at their join. From the plan require floors at 4.95, 6.3205 and 7.691, basement at 3.5795, garage slab at 4.85, eaves at 9.0615 and 10.432 and ridges at 10.2615 and 11.632, all within 0.002 m. Garage clear height must be 2.661. Mirror to hand −1 at 5 s and require mirrored vertices within 0.001 m.

2. **Milestone 1. Back-split shape.** Stage 13.00 × 11.00 with f = 5.40. P must look like a one-storey house and hide most of the raised rear wall behind the roof. V must show the long roof. Add a rear camera at (−225, 13, 530), aimed at (−236.6, 6.8, 546.7), and require two rows of rear windows. Require floors at 5.25, 6.6205 and 3.8795, eaves at 7.991 and 9.3615 and one ridge at 10.051, within 0.002 m. The upper-room clearance at the dividing wall must be 2.561. At 5 s use f = 4.91 and require the stepped roof. At 6 s use 4.92 and require the continuous roof. At 7 s use a 10.00 main width and require a front-facing gable and a stepped rear roof.

3. **Milestone 1. Raised-ranch shape and limits.** Stage 11.00 × 9.60 plus a 3.90 garage. P must show the door between two window rows, V one main gable with a lower garage and F a closed join. Require the landing at 4.95, floors at 3.5795 and 6.3205, main eave at 9.0615 and ridge at 10.2615, within 0.002 m. Rays through each opening must cross no wall or slab. At 5 s request S = 0.71 and at 6 s S = 1.63. Each must return a named error while the last house stays visible. S values 0.72 and 1.62 must return 4 and 9 rises in planning.

4. **Milestone 2. Side-split climb.** Stage check 1 and capture P and V. Put the player at (−235.760, 4.95, 550.673), yaw 0.946, pitch 0, which is local (10.52, 2.80). At 5 s hold W until local x is 7.00 or less, with a 4 s limit. At the walking speed of 1.93 m/s the ramp slows forward travel by cos 31.5° = 0.853, so the 2.24 m of flight takes 1.36 s and the 1.28 m of floor 0.66 s. That is about 2.02 s before the 0.3 s of acceleration. The player must climb to 6.3205 without jumping. Release W for 1 s. Place them at (−237.971, 6.3205, 547.722), yaw −2.196, on the living landing. Hold W until local x is at least 10.30 and require height 7.691. Release W once x reaches 10.30. On each flight, the player's height must be within 0.005 m of the straight line from the lower floor to the upper one, except within 0.30 m of either end, where the body rounds the edge. The drawn plan must have eight rises of 0.1713, and no slab may touch a standing 1.74 m body.

5. **Milestone 2. Raised entry both ways.** Stage check 3 and capture P and V. Place the player on the landing at (−241.293, 4.95, 548.907), yaw −0.625, pitch 0, which is local (4.95, 1.00). Hold W until local z is at least 4.48, with a 4 s limit. Require floor 6.3205. Reset at (−240.401, 4.95, 549.550), local (6.05, 1.00), and hold W to the same depth. Require floor 3.5795, which is 0.67 m below the terrain height of 4.25 at that point, so the player must not jump up to the terrain at any tick. This tests the room adapter. Repeat in reverse with S. During each climb capture the normal chase view. It must not show through a floor or place the camera in a wall. Bind the front door through `ExteriorDoors.bind` with `fixture: true` and `locked: false`. Open and close it while the landing is empty and wait for `stopped` and `seated`. Then close it with a body in its sweep and wait for `contact` or `blocked`. The leaf must stop at contact and neither body may pass through the other.

6. **Milestone 2. Stairs, rooms and windows.** Stage all three forms in turn and capture P, V and a horizontal section at each floor. For the side-split sweep a 1.74 m tall, 0.29 m radius body through lane A, lane B and the basement flight in both directions. Computed clearance must be at least 2.00 everywhere. The limiting point in lane A must be 2.047 within 0.005 m. Rebuild with a 1.39 cut instead of 1.50 and require rejection. The fourth step begins at 1.40, so it would be under the slab with only 1.876. Every room must have a path to the front door. The rooms are the fixed empty test rooms until the layout generator is installed. The report must say which kind was used. A ray through each window must meet a room on the same floor ID. No opening may meet the other half-floor. In the back-split repeat both flights at the dividing wall.

7. **Milestone 2. Slope and narrow cases.** On the fixture's real slope capture P, V and the rear camera from check 2 for each form. Require every foundation to reach ground with no gap over 0.002 m. The raised ranch may use a rear slider only where the ground is at least 0.15 below its lower floor, which is 3.5795 − 0.15 = 3.4295 or less. By terrain data the ground at depth 9.60 is 3.468 at local x = 0, 3.445 at 1, 3.405 at 2 and 3.222 at 9. Require sliders to lie between x = 1.50 and 11.00, and require one placed at x = 0.30 to be refused. No exterior door may sit more than 0.95 above its landing ground. Request a tall side-split block 6.96 wide and require a width error. At 6.97 require a 3.05 garage and a 3.24 hall. At S = 1.62 require 7.25. Block the up flight with a fixed 1 m cube and walk into it for 2 s. Neither player nor cube may move through the other.

8. **Milestone 3. Garage and finish.** Stage a 1974 side-split. P must show brick, pale siding, a straight belt, an attached garage and one 2.7432 × 2.1336 door. V must show siding only above the tall block's belt and in the living gable. A close camera 4 m from the belt must show brick depth, 0.04 flashing and lap shadows. Require 11 whole siding panels and one 0.087 cut panel in the upper wall. Bind the garage as a powered sectional door with `fixture: true` and `locked: false`, open it through its real control and wait for `stopped` with a fraction of 1. A powered door takes 8 s, so allow 10 s. The garage must have at least 0.077 m more clear height than the 2.5836 the door needs, and no moving panel may touch the bedroom slab. Repeat a back-split and raised ranch. Each must show its own attached garage. Capture both `Clear` and `Rain` at minute 780, as two harness cases. No rain drop or wet surface may appear inside the roof step or an intact wall.

9. **Milestone 3. Variation.** Plan synthetic IDs 1 to 5,000 with year 1974 and no material survey. Expect about 1,000 all-brick houses. Require 1,000 ± 100. The standard deviation is √(5,000 × 0.2 × 0.8) = 28.3, so this is over three deviations. Reverse input order and require identical plans. Stage two equal neighbours and require only the higher ID's siding to change. Test years 1979 and 1980 and require swatches from 0 to 11 and 0 to 23. Capture P and V for three seeds. None may change floor or stair data.

10. **Milestone 3. Damage, saving and loading.** Start with the finished side-split. Capture P and V, then break one siding panel, one belt length and lane A, in that order, through the damage model's `applyBatch`. All three are registered as removable. Each must reach condition 0. Revisions count per part, so an untouched part broken by one batch goes from 0 to 1. Only those parts may disappear. Sheathing must show behind the panel. The lane A record must be gone from `phys.stairs`, and a downward ray in lane A must reach the lower support. Wait until the save is written, reload the page in the same browser profile, stage the same plan and require the same three missing keys, each projected without a second change of revision. Register the plan again without the belt length and require its key in the orphan list with its saved state unchanged. Hold the trim file, cancel, stage a clean replacement and then release the old file. It must not appear. Fail shell, roof, trim and layout inputs separately, using the local adapters for services that are not installed. Require the last complete house each time, a `failed` notice, and every other feature and the map still running. Dispose twice and require one removed event.

11. **Milestone 3. Detail comparison.** Use all three forms, hands 1 and −1, Clear at minute 780 and a lit night at minute 1,320, which is a second case with `when` at 22:00. For each level the system would select, compare it with forced L0 at 30, 74, 160 and 250 m along the front normal and at 45 degrees to both sides. Include P and V. Hide unrelated blockers in both frames of a pair. Require identical house and shadow masks and no colour difference over 1 of 255 in any sRGB channel at any pixel. Any visible change also fails. Trim must stay within 12,000, 3,000 and 600 triangles and 4, 2 and 1 draws. Keep L0 where a reduced level fails.

12. **Milestone 4. Two real side-splits.** After dated photographs confirm the form, or after a reviewer accepts the inferred label, load 325 beside Coleridge. At 0 s use `walk.go(-511.8, 947.7, -2.456, -0.08)`, where terrain is 4.328, and capture the player view. At 1 s capture from (−528.9, 30, 926.8), looking at (−500.4, 8, 961.6). At 2 s look down from (−511.8, 202, 947.7) at the same target. Repeat for 260 beside Shakespeare from `walk.go(-586.1, 744.3, -0.251, -0.08)`, where terrain is 4.391. Its wide camera is (−592.8, 29, 770.5), looking at (−581.6, 9, 726.9), and its overhead camera is (−586.1, 202, 744.3). By map data nothing stands between any of these cameras and its house. Use the player and wide views to show the garage in the taller block, on the right for 325 and on the left for 260, a front door beside it in the same block, and living windows between its two levels. Each garage has one 2.7432 door unless the photograph shows a wider one that fits. All three views must show one copy of each roof, and no old front walk may end at the living block. Predicted and mapped eaves must differ by the four values under Coverage and none may exceed 0.45. If photographs disprove either form, mark it other, retain the old house and use the next documented address.

13. **Milestone 4. Selection and city coverage.** Run `select` twice from clean folders and require identical bytes. The current map must give 58 two-roof homes, 46 fitted pairs, seven in the difference band and exactly two initial inferred side-splits, 325 and 260. Differences of 0.9205 and 1.8205 pass, while 0.9204 and 1.8206 fail. Numbers 256 and 264 must not pass. All 117 front-eave candidates must start in review. For both cities, five result counts must sum to every candidate. After installation require all unadopted building plans, doors and draws to be byte-identical. Then load one documented or observed house of each form, capture a sidewalk player view and a 45 m wide view, and compare each to its dated photograph. Use Kitchener houses where their district page exists, and otherwise Waterloo houses. If the ledger has no such house on any existing page, report that form as `waiting for page` with its ledger row and pass the rest of the check. Do not report the form as published. The fixture cannot replace it. Today no Kitchener page exists.

14. **Milestone 4. Streaming and performance.** Start at the check 12 pose for 325, or at a documented Kitchener house once its page exists. Move with `walk.go` to (−252.72, 569.02) and then to (900, 0), which is far enough for the page of 325 to unload, and return. Do this three times. Capture player and wide views after the third return. Require one house, the same seed and state, and no old wall or roof copy. On Ralph at 1,440 × 900, place the declared 6 L0, 10 L1 and 30 L2 set in an otherwise equal scene. Trim must use at most 120,000 triangles and 74 draws before shadows. Do not use `prime` here, because it replaces `performance.now` with script time and every frame would appear to cost nothing. Set the sky and minute with `walk.waterloo.set`, let the normal frame loop run, and time it with the real clock. Render 300 warm-up frames and 1,200 measured frames with trim shown, then hidden. Alternate the order three times. Trim may add at most 1.0 ms to the median and 2.0 ms to the 95th percentile frame time. These limits are chosen and no baseline has been measured. Record shell, roof, window and door costs separately and require their owners to admit the scene. Then walk along Coleridge Drive past 325 for 60 s at the game's 1.93 m/s walking speed, turning back where needed, and report every frame over 33.3 ms.

## Out of scope

- Ordinary two-storey suburban houses, plain bungalows, houses with walkout basements but no split entry, and townhouses.
- New room types, furniture, plumbing and household schedules.
- Porch models, driveway paving, fences and garden design.
- Changes to building codes or a claim that every real flight had eight rises.
- Moving a mapped outline to match a catalogue plan.
- Deciding who owns or lives in a house.
