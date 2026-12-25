# Fitting real window and door positions for visible houses

## Summary

This item measures the real number and position of windows, doors, porches and dormers on the houses that players see most. Those are houses facing a main road, a transit route or a campus edge. An offline survey tool turns dated street photographs and aerial images into fitted records, one per wall face. The game draws those records on today's house walls, and the same records become hard opening requests when the shell generator is built. Every other house keeps the current style rules and is labelled as a rule with inferred confidence. Where no usable photograph exists, the record says so and never invents a fit.

On the present map the selection is 286 houses with 685 visible faces. The other 930 houses stay on the rules.

## References

I opened the services and pages below on 23 December 2026 unless a line says otherwise. I did not watch any video for this spec.

### Data that selects houses

- [City of Waterloo Roads](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0), last edited 6 May 2022. It has MAIN_ROAD and CARTO_CLASS fields. Take rows with MAIN_ROAD = Y, excluding Expressway, as Waterloo main roads.
- [City of Kitchener Roads](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0), edited 14 December 2026. Take CARTO_CLASS = Arterial as Kitchener main roads.
- [Grand River Transit bus feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1), calendar 21 December 2026 to 25 April 2027, and [rail feed](https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/2), calendar 5 July 2026 to 3 July 2028. Take the shapes that trips actually use. Routes 5, 7, 8, 9, 12, 13, 16, 19, 29, 30, 31, 91, 201, 202 and 301 cross the map. Exclude temporary route 3011.
- OpenStreetMap campus boundaries: [University of Waterloo](https://www.openstreetmap.org/relation/11680616), [Laurier](https://www.openstreetmap.org/way/226405688) and [Conestoga Waterloo](https://www.openstreetmap.org/way/204028786). Take the outer rings as campus edges.

### Images that show houses

- [KartaView photo API](https://api.kartaview.org/2.0/photo/?lat=43.4715&lng=-80.527&radius=400&itemsPerPage=150&page=1), photographs dated 18 April 2017 to 26 June 2020. A grid search over the map found 2,773 photographs: 2,672 from 2017, 80 from 2018, 8 from 2019 and 13 from 2020. It needs no key and serves at most 150 rows per page. [Search summaries of its Wikipedia page](https://en.wikipedia.org/wiki/KartaView) give the licence as CC BY-SA 4.0; confirm this before publishing a derived credit. Faces and plates were blurred in the frames I viewed.
- KartaView photo 35027769, 17 May 2017, Albert Street near map position (1210, 69). It shows a brick two-storey house with a gabled door hood and steps, and a green mock-Tudor gable with one upper window over a porch. Take the lesson that neighbouring houses have different openings. I did not match these houses to footprints with certainty.
- KartaView photo 36273054, 20 May 2017, Albert Street near Spring Street. It shows a pale green sided house with one upper gable window, a lower window and a row of small openings on its long side. Its metadata heading of 201.96° disagrees with the street direction there, so heading is only a search hint.
- KartaView photo 57557549, 7 July 2017, near 332 Albert Street. It shows a building still under construction. An old photograph can predate the final wall.
- KartaView photo 38560415, 27 May 2017, near 177 Albert Street. It shows an intersection and no target house. Distance alone does not prove visibility.
- [Waterloo imagery archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer). Layer 44 is spring 2026 at 10 cm. Layers 43, 42 and 41 are summer 2025, spring 2025 and 2024. Layer 8 is 2023 at 7 cm, and layers 9 to 13 run from 2022 back to 2018. Take dormers, porch roofs, additions and the date of any change. Vertical images cannot give window heights.
- [Kitchener 2024 aerial](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2024_Aerial_Imagery/MapServer). Use it in the same way south of the city boundary.
- [Panoramax](https://api.panoramax.xyz/api/search?bbox=-80.56,43.456,-80.522,43.483), open street images. It returned one photograph in the map area, dated 11 November 2026, showing a bench. Search it again at each survey because it may grow.
- [Mapillary API](https://www.mapillary.com/developer/api-documentation) needs an access token. I had none, so its coverage here is unknown.

### Accuracy and rules

- [Window-to-wall ratio from street images](https://arxiv.org/html/2508.04406v1), 2025. It reports about 5 percent error and names vegetation, occlusion, outdated images and parallax as limits. Take those four as reasons to reject or mask a photograph.
- [Rectification accuracy from single images](https://www.sciencedirect.com/science/article/abs/pii/S1350449512000424). I read only a search summary. It supports using more than four control points and reporting residuals.
- [Ontario egress windows](https://ontariopermit.ca/ontario/part-9-egress-windows), read as a search summary. A bedroom egress opening has at least 0.35 m² clear and no side under 380 mm. Use it only to flag an implausible reading for a second look.
- [Google Maps Platform Terms](https://cloud.google.com/maps-platform/terms), modified 26 August 2026, section 3.2.3. They bar scraping and tracing or digitising content. Street View is therefore not a measurement source for this item.

## Player experience

The player walks along Erb Street West or Albert Street and passes a house at about 8 to 20 m. The front has the right number of storeys. The door is on the correct side. A wide living-room window sits beside it, and the smaller bedroom windows sit where the photograph shows them. Someone who knows the house should recognise its pattern before reading the number.

The fitted wall must stay still as the player approaches. No window may jump, change count or slide when the house enters near detail. A door drawn on the wall must be the door that the walkway reaches. The game chooses a house's detail from the distance between the player and the upright rectangle around its footprint (`exteriorRange` in src/layout.ts), never from the camera: near detail starts within 114 m, holds to 137 m, and nothing new is built beyond 440 m.

Good work leaves uneven spacing uneven. It keeps a blank wall blank and shows two windows where the house has two. Bad work evens out every row, copies one house to its neighbours, puts a window behind a porch roof, or claims a fit from a photograph of a tree. A style-rule house beside a fitted one must not look unfinished, so both use the same window shading, sills and wall materials.

## Behaviour and numbers

### Which houses are fitted

A house is a campus.json block with type detached, semi or row in building-classification. The current map has 1,068 detached, 126 row and 22 semi records, which total 1,216.

Each corridor line is a chain of straight segments. On every segment, take the one point nearest the face midpoint. A face is selected when at least one of those points passes all four tests:

1. It is an outer footprint edge at least 1.20 m long. This is chosen because a shorter edge cannot hold a normal door.
2. The point is at most 45 m from the face midpoint. This is chosen because 1.2 m of window covers about 13 pixels there: 507.8 / 45 × 1.2 = 13.5 in a 540-pixel-high frame with a 56° vertical field.
3. The direction to the point is within 60° of the outward normal, so its cosine is at least 0.5. This is chosen because a more oblique face shows less than half its width.
4. The straight line between them crosses no building footprint.

Ignore points closer than 1 m to the midpoint, because they have no reliable direction. Test every segment and not only the nearest point of the whole network: with the nearest point alone, corner houses lose their side faces and the count falls to 278 houses and about 440 faces. A face's distance is the shortest one that passes.

Test distance at 45.00 m inclusive and cosine at 0.500 inclusive. A house is selected when at least one of its faces is. The query over campus.json dated 13 December 2026 was run again from freshly downloaded sources on 24 December 2026 and returned:

| Measure | Result |
|---|---:|
| Selected houses | 286 |
| Selected faces | 685 |
| Total selected face length | 6,027.81 m |
| Detached, row, semi | 237, 40, 9 |
| Near a main road, transit, campus edge (overlapping) | 247, 184, 49 |
| Faces under 12 m, 12–20 m, 20–30 m, 30–45 m | 49, 213, 204, 219 |
| Houses on rules | 1,216 − 286 = 930 |
| 256 m cells holding selected houses, by first footprint corner | 36 |

The corridor inputs change over time. Store a dated snapshot and its SHA-256 digest beside the query. These counts are expected only for the same digests of the snapshot and of the selected footprints. A map rebuild changes the date in campus.json, so compare the footprints and not that date. A new snapshot produces a new reviewed list, and the tool prints houses added and removed.

### Face identity and coordinates

A face key is the footprint record id plus both endpoints in integer centimetres, with the start point named. Distance u runs in metres from that start toward the other endpoint. Height v runs in metres above the record base. Keep the start explicit because ring direction differs between tools.

When a consumer lists the edge in the opposite direction, convert an opening of width w to u′ = L − u − w. The current wall frame has its origin at the edge centre, so its x is u + w/2 − L/2 for the same direction and the negative of that for the opposite direction. On an 8.217 m face, an opening at u = 1.00 and w = 1.20 becomes u′ = 6.017. Its centre x is −2.5085 or +2.5085.

A face matches only when both endpoints lie within 0.05 m of the current footprint edge. This is chosen to allow rounding without accepting a changed wall. A failed match suspends the record and restores the rule.

A house with a wing is drawn on the edges of `city.wing.main` and `city.wing.p`, not on the block footprint. Four selected houses have wings. Of the 685 selected faces, 674 match one drawn edge, 5 are split across two wing edges and 6 belong to block 156064984. For a split face, match each drawn edge that lies on the record's line within 0.05 m, clip the record to it and shift u. An opening that crosses the split fails the face and is named.

Block 156064984 is named EMS. Classification calls it detached, but the game draws it with the general facade code instead of `homeFacade`. Keep its six faces in the log at `rule` with reason `not home style`, and report the type to building-classification.

### Finding and choosing photographs

Search every permitted source within 45 m of each selected face. Rank by date first, then sharpness on the wall, then obliquity. Keep a search row for each source with the query, query date, number of results, chosen images and reason for rejection. "No token" and "service unavailable" are valid reasons and are kept separate from "no image".

KartaView search results give an upper bound only. Position and obliquity alone leave a candidate for 239 faces on 129 houses. Requiring its metadata heading to point within 27° leaves 102 faces on 66 houses. I did not test those for trees, cars or other blocked views, so the number of real fits will be lower.

Identify the house by at least three independent cues. Use the house number, roof shape, chimney, footprint corner spacing, neighbour order, drive side or a named sign. Three is chosen because two cues can repeat along one street. Never identify it from the recorded position or heading alone. Store the cues in the record.

Compare the photograph with every newer aerial. If the footprint, roof outline, porch or addition has changed on that face, mark the photograph `stale` and do not measure from it. If nothing changed, store both dates. This proves only that the visible roof is unchanged, so a 2017 window position remains a 2017 observation.

A dated photograph supplied by the project owner can enter as source kind `owner` with its capture date. Do not use undated images.

### Rectifying a wall

Fit a plane homography from at least four control points that lie on the wall plane, with no three in a line. Prefer ground corners and eave corners. Ground corners come from the footprint and terrain. Eave height comes from `attributes.laser.eave` in the classification record, in metres above the block base. Only 60 of the 286 selected houses have it. Hold out at least one more visible feature with a known position and report its error separately. If the eave is unknown, a 2.03 m door slab can set the vertical scale, but the face then cannot exceed grade `counted`. At most 60 houses can therefore hold `measured` faces unless another dated eave measurement is supplied. The eave that campus.json implies, height minus roof rise, is not evidence for a grade.

Correct lens distortion before fitting when straight edges bow by more than 2 pixels. This limit is chosen because it equals 0.05 m at 40 pixels per metre. Annotate the outer corners of each opening on the wall plane. Do not annotate recessed glass. A 0.10 m recess viewed at 60° shifts by 0.10 × tan 60° = 0.173 m, which would exceed the measured tolerance.

Give each face one grade. The thresholds are chosen from the error budget below.

| Grade | Requirements | What is real | Confidence |
|---|---|---|---|
| measured | Known eave, control RMS and held-out error ≤0.10 m, ≥40 px/m both ways, obliquity ≤60° | Count, order, size and position within ±0.15 m | Observed with two agreeing photographs, otherwise interpreted |
| counted | Control RMS ≤0.30 m, ≥15 px/m both ways, obliquity ≤75° | Count and order, with approximate position | Count interpreted, sizes inferred |
| roof-only | Dated aerial and no usable wall image | Dormers, porch roof and addition | Roof features interpreted, wall inferred |
| rule | None of the above | Style rule only | Inferred |

The measured budget combines 0.10 m control error, 1.5 pixels of picking error and 0.05 m of footprint rounding. At 40 pixels per metre, picking error is 0.0375 m. The total is √(0.10² + 0.0375² + 0.05²) = 0.118 m, below the 0.15 m claim. At exactly 0.10 m, 40 px/m and 60° the grade is measured. At 0.101 m, 39.9 px/m or 60.1° it is counted. At 0.301 m, 14.9 px/m or 75.1° the wall gets no street grade.

Two photographs agree when they show the same count and every opening edge differs by at most 0.15 m. If they disagree and one is newer, use the newer one after the change check. If their dates match, keep both readings, use `counted` when the counts agree and `rule` when they do not.

### Reading openings

Each opening has an id, kind, u, v, w, h, storey, state, visible corners and source images. Kinds are window, door, garage, sidelight, transom and vent. Accept an opening with at least three visible corners or two opposite visible sides. Otherwise draw a hidden rectangle on the record.

Keep raw values. Then align openings for drawing within these chosen limits, which stay below half the measured tolerance:

- Give window heads in one row their median if their spread is at most 0.06 m.
- Give same-type windows their median width if their spread is at most 0.08 m, with centres fixed.
- Leave everything else as measured. Never even out the spacing.

For a `counted` face, take each size from residential-window-family's closest catalogue cut by width-to-height ratio. If that item is missing, use the shell generator's 1.50 × 1.30 m cut, narrowed to fit. Mark those sizes inferred.

A hidden stretch of width W gets floor(W / 3.00) rule windows, using the shell generator's default bay. Thus 2.99 m gives none, 3.00 m gives one and 6.00 m gives two. Mark them inferred and keep them 0.20 m from measured openings. A visible blank wall gets no windows.

Two openings closer than 0.20 m become one ganged unit with a shared mullion. The shell generator also needs a 0.20 m solid strip at wall ends. Trim an opening by at most 0.10 m to meet it. A larger conflict fails the face and names both ids. Never shift a measured opening.

### Counting storeys

Sort window rows by head height. Start a new storey when heads rise by at least 2.00 m. This is chosen between about half a storey, 1.37 m, and the shell generator's 2.741 m unmeasured storey. A rise of 1.99 m stays in one storey and 2.00 m starts another. Classify basement, stair, split-level and gable openings separately before counting.

Classification and campus.json disagree on storeys for 85 of the 286 selected houses. Fitting can resolve this only where a photograph shows the rows. Put the reading in this item's override and in an exported review list for building-classification. Do not edit that item's data.

### Doors, porches and dormers

The current rule for one door places it from `city.front`, clamps it to ±(L/2 − width/2 − 0.417 m) and draws it at most 1.148 m wide, standing on the terrain. It has no v or height input. Ten selected houses are terraces over 12 m that draw two evenly spaced doors and ignore `front`.

A fitted door whose centre is within 0.30 m of the current drawn door, after rounding to 1 mm, replaces its x and width directly. This is chosen because the present walkway still meets a door that far away. Keep the current foot height and door parts, and record the measured v and height for exterior-door-family. Match several doors on one face in order along u, and require the same count. A different count, or a centre outside the clamp, is `pendingApproach` with that reason. Fitting never changes a garage door, and a garage reading more than 0.30 m from the drawn one goes to the owner's request list.

A larger move of a single door needs a new approach. Put it in `fittedFront(blockId)`, use it before `frontage()` in tools/city-map.mjs, and rebuild the map. Until that rebuild passes, keep the old door, list the move as `pendingApproach`, and do not draw a second door. A two-door terrace stays `pendingApproach` because `front` cannot move its doors. Remove any rule or fitted window that overlaps a retained door, and name each removed fitted window in the report.

`homeFacade` draws the civic number plate at every non-garage door. Keep that. Two-door terraces already show two plates, and this item does not change how many. Door handling builds a door's identity from its position to 1 mm, so a moved door gets a new identity. This must happen only between builds, never during play.

A dormer needs an aerial registered to at least three roof corners with residual at most 0.20 m, which is two pixels at 10 cm. Record its centre, front width, setback, roof type and the wall it stands behind. A gable-end wall has no eave, so its dormers belong to the walls beside it. 163 Erb shows its gable end to the street. Take its window count from a street photograph. Without one, use roof-kit's default: 1.80 m wide, a front wall 1.60 m high, and one centred 1.00 × 1.10 m window starting 0.25 m above the wall foot. Mark it inferred.

A porch record has its roof polygon, storey count, open or enclosed state, steps side and door link. Aerial evidence can establish only the roof polygon.

Roof-kit and porches-steps-and-stoops own the finished assemblies. Roof-kit has a spec but no code. Porches-steps-and-stoops has only a wishlist entry. While either is missing, this item draws a plain fallback in the existing house wall and roof materials:

- A dormer has one front, two cheeks and a gable or shed roof, with at most 60 triangles.
- A porch has a roof and wall brackets, with at most 80 triangles.

Both limits are chosen to suit simple planes. The fallback omits posts, deck, rails and steps because those affect walking. Label the item `pendingOwner` until the final owner adopts it. `homeFacade` already draws a canopy across a wing's full width when the wing is over 3.94 m wide and has a non-garage door. Do not draw a fallback porch on that face.

### Drawing on current houses

`homeFacade` draws the fitted openings when a valid face record exists. It makes one flat grid from every window edge, so neighbouring triangles share complete edges and leave no cracks. Start the grid at the drawn ground floor. The stone plinth below it is unchanged, and so is the solid wall that the current code keeps behind each door. The window cell reaches 0.05 m beyond each side. This is chosen because two windows 0.20 m apart then keep 0.10 m of wall between them.

Follow these rules of the current wall:

- A face under 1.60 m wide, or in garage style, is a plain wall today. Sixteen selected faces are that short. They can hold a fitted record, and stay plain without one.
- A solid cell uses code 99 with one constant bay coordinate, (0.02, 0.02) for brick or (0.02, 0.02 − 1024) for siding. Its derivative is zero, so no glass or fade appears, and the wall shades the same as beside a window. The night-light collector skips cells with zero bay size.
- Siding is chosen by the sign of the vertical bay coordinate. Keep it negative for siding and non-negative for brick after adding the variation integer.
- On 63 selected houses (51 `home` and all 12 `courtyards`) the ground floor is brick and the wall above is siding. Add one grid line at that floor. Leave out the 0.117 m trim band wherever a fitted window crosses it.
- Shade each storey row from 0.83 at its foot to 0.987 at its head, as the current wall does.
- Sills and shutters come only with near detail. Give fitted windows sills, and shutters only where the photograph shows them. Move the downpipe to the nearest end of the wall that is clear of openings.

The house shader draws its opening inside a bay with share (0.457, 0.473) and centre (0.50, 0.57). For cell size W = w + 0.10 and H = h + 0.10, use bay coordinates:

- horizontal: 0.50 ± 0.2285 × W / w
- vertical: 0.57 ± 0.2365 × H / h

The smallest permitted side is 0.30 m, chosen for small stair windows. There the vertical range is 0.2547 to 0.8853, inside one bay. For a 1.20 × 1.40 m window it is 0.3166 to 0.8234. Add an integer to each axis to choose the existing window variation. Seed 12345 and the opening id determine that integer.

Add shader code `FITTED_BAY = 99` in src/city-windows.ts. The house shader in src/graphics.ts now accepts only 90 to 98, so extend that range and add 99 to its brick, siding, opening and frame colour branches. It copies HOUSE_BAY but uses a distant glass share of 0.86 instead of 0.457 × 0.473 = 0.216. Use the new share in the distant average, the night window glow and the reflection. For a 1.20 × 1.40 m window, 1.68 / (1.30 × 1.50) = 0.862. Without this change, distant fitted windows would fade almost to wall colour. I found codes 90 to 98 in use and no material code 99.

Night windows need the same code. `panel()` in src/things/night-light-rendering/anchors.ts and `bay()` in its surfaces.ts also accept only 90 to 98. Add 99 to both with the house opening, 0.457 × 0.473 centred at 0.57. Otherwise a fitted house loses its window light after dark.

Both current detail levels use the same grid. Houses have no skyline version, because the skyline holds only blocks 12 m or taller. Near detail adds the existing sill and door parts. A gable window above the eave uses a separate panel 0.03 m outside the gable plane. This offset is chosen to prevent flicker.

| Budget | Hard limit |
|---|---:|
| Grid triangles per face | 2,250 |
| Grid and fallback triangles per house | 4,000 |
| Added over the rule version within 250 m of the densest place | 60,000 |
| Added draw calls and textures | 0 |
| Generated data | 40 kB gzip |
| Record lookup | One map read per wall build |

These budgets are chosen. None has been timed. Sixteen windows with no shared edges make at most (2 × 16 + 1)² × 2 = 2,178 triangles. A siding line adds one row of 33 cells, or 66 triangles, for 2,244. The densest place has 56 selected houses and 115 selected faces within 250 m of (1216.4, 35.4), so 60,000 allows about 521 added triangles per face there.

The camera also tests these wall triangles for obstruction through `viewCast` in src/buildings.ts. Today one such test against 163 Erb takes about 0.45 µs on another Mac. Before accepting the budget, the builder must record the processor time of `viewCast` beside 163 Erb with fitting on and off, and report it.

## States and edge cases

- Each selected face moves through `unsearched`, `searched`, `annotated`, `reviewed` and `published`. It can also be `stale` or `suspended`. Only published data reaches the game.
- Search, annotation and build are offline. The game makes no image request. Weather, time, quality mode and saves do not alter a record.
- The survey tool writes each result to a temporary file and renames it after validation. An interrupted run resumes from the last complete face. Running it twice on the same inputs gives identical bytes.
- If a source fails after three attempts, record it as unavailable and continue. Retry on the next run. Three is chosen to pass brief faults without stalling the survey.
- If one face of a house fails, publish the others. The failed face uses its rule. The house report shows both grades.
- The generated module is imported directly, so a missing file would break the game build and the Node map tools. Milestone 1 commits a valid empty module, and `fit.mjs check` rejects a missing, damaged or wrong-revision module before a build. At run time, a face that does not match returns null and uses its rule. Nothing in lookup may throw, because one feature failing at startup stops every feature and the map.
- A changed footprint suspends only faces whose endpoints fail the 0.05 m match. An old record never attaches to a different edge.
- Shared walls between row and semi-detached houses are not visible faces. Reject any window there. If one photograph shows several attached houses, split the wall at footprint boundaries before counting.
- A tree, parked car, snowbank, awning or porch creates a hidden rectangle. If hidden rectangles cover more than half the wall, the highest grade is `counted`. Half is chosen because most of the pattern would then be a guess.
- A mirrored image is rejected when door side and neighbour order oppose the footprint.
- A face over the triangle limit fails `fit.mjs build` with its id, and the previous output stays in place. Set the face to `rule` with that reason, or let the surveyor split it at a real wall break, then build again.
- Construction photographs, demolished houses and renovated walls are stale. The newest aerial wins on whether a roof feature exists.
- When a kit adopts a generated shell, it suppresses the old facade, distant version and barriers together. If staging fails, all three return. Fitted data stays unchanged through both paths. No shell kit exists yet, so only building-shell-generator can check this.
- Test fixtures exist only in a localhost capture. A reload or a closed capture removes them and restores the published records.
- Players may look into a window as they do now. This item adds no input, sound, interaction or moving part, and writes nothing to a save. Existing door handling follows the door's final position.

## Interfaces

### Files and formats

| Path | Contents |
|---|---|
| tools/things/per-house-facade-fitting/fit.mjs | Commands `select`, `search`, `rectify`, `check` and `build` |
| tools/things/per-house-facade-fitting/sources/ | Dated corridor snapshots and digests |
| tools/things/per-house-facade-fitting/placements/facades/ | Placement-data input |
| public/assets/things/per-house-facade-fitting/placements/facades/ | Published evidence records |
| src/things/per-house-facade-fitting/fitted.ts | Compact generated records, read synchronously |
| src/things/per-house-facade-fitting/index.ts | Lookup and conversion functions. It loads in plain Node and never imports three |
| src/things/per-house-facade-fitting/thing.ts | Capture adapter only, with `requires: ['capture-harness']` |
| tools/things/per-house-facade-fitting/pixels.mjs | Compares two stills with a mask, a per-channel tolerance and a required share of pixels |
| tools/things/per-house-facade-fitting/mesh.mjs | Counts wall triangles with fitting on and off through `citySkin`, offline |
| tools/things/per-house-facade-fitting/time.mjs | Paired frame timing on Ralph with the real clock |
| tests/per-house-facade-fitting.test.mjs | Selection boundaries, rectification, grades, lookup, grid and shell requests |

`fit.mjs` exits 0 on success, 1 on invalid data and 2 on bad arguments. `check` is read-only. `fitted.ts` holds only published fits, and it must load in plain Node because the map tools use it. The placement family has one ground-supported row per house. All 1,216 houses have a row, including those at `rule`.

A record contains:

- Footprint id, block id, selected corridors and house grade.
- Each face key, length, grade, confidence, reason and review date.
- Image ids, links, capture dates, credits, digests and transform.
- Control residual, held-out error, pixels per metre and obliquity.
- Raw and drawn openings, hidden rectangles, storeys, doors, dormers and porches.
- Search rows and unresolved requests to other owners.

Commit measurements and credits only. Do not commit source photographs. Never record people, number plates or room contents.

### Functions

- `fittedFace(blockId, start, end)` returns a drawing record in the caller's direction, or null.
- `fittedFront(blockId)` returns a reviewed map position [east, south] on the wall, or null. It must lie at least 0.81 m from the edge ends, as `frontage()` does.
- `override(record)` returns the opening, storey, dormer and porch requests for a kit. Every value has a basis and evidence id.
- `facadeSignature(blockId)` returns storeys and ordered opening kinds, rounded to 0.10 m, for neighbourhood-variety-control.
- `coverage()` returns house and face counts by grade and reason.

### Current code to change

`homeFacade` in src/city-homes.ts reads the face before calling `windows`. `homeEntries` applies direct door corrections, so the drawn door, the walk tools and door handling agree. tools/city-map.mjs reads `fittedFront` at its one existing `frontage` call, in `shapeCity`. The other changes are:

- src/city-windows.ts, src/graphics.ts, and anchors.ts and surfaces.ts in src/things/night-light-rendering get code 99, as described above.
- src/city-skin.ts chooses the drawn edges, including wing edges. Check that the block, wall height and edge it passes to `homeFacade` are enough for the lookup, and add a field only if they are not.
- src/buildings.ts gets `rebuildHouses(ids)`. No such hook exists today: `Architecture` rebuilds a house only when its detail level changes. The hook clears the live group of each named house and builds it again at once, at the same detail level. A house that is not live needs nothing, because it is built from the new record later. It throws on an unknown id. Export it from the module, because the feature context does not hold the `Architecture` object. Only the capture adapter calls it.

These callers and tests must keep working with `homeEntries`: src/city-homes.ts, tools/city-access.mjs, tools/city-address.mjs, tools/city-profiles.mjs, tools/world/band.mjs, tools/world/restore-bays.mjs, tests/city.test.mjs, tests/city-survey.test.mjs and tests/west-villas.test.mjs. Three audit scripts under tools/world/findings also call it: release-expanded-city-approaches/inventory.mjs, spec-exterior-door-family/audit.mjs and spec-interior-layout-generator/audit.mjs. In the game, `homeFacade` is called only by src/city-skin.ts. `citySkin` is used by src/buildings.ts, tests/city.test.mjs and tests/albert-392.test.mjs. src/city-skyline.ts uses the related `cityOutline`, which draws no house. tests/night-light-rendering.test.mjs must cover code 99. Garden Villas keeps its existing `villaEntries` exception. The deterministic generated-module pattern follows src/west-villa-plan.ts. House geometry is built from source at run time, so a new revision needs only a new game build. Rebuilding the map with tools/map.mjs needs a directory holding campus.json, Food.geojson, dtm.tif and dsm.tif. Those inputs are not in the repository. If they are unavailable, moved doors stay `pendingApproach`.

### Dependencies

- building-classification supplies house identity, laser eaves, storeys, type and basis through `readBuildings`. Its spec promises face keys, storey ranges, dated photographs and confidence for this item. Its published records contain none of those face data, so this item creates them.
- building-shell-generator receives `override(record)` as hard opening requests to `planShell`. Convert v to height above the shell floor by subtracting that floor's elevation. The planned call is `planShell(record, terrain, kit)`. The shell generator is not built. Until it is, the current-house path supplies the visible result and `check` validates overrides against its written rules.
- capture-harness records fixed poses and lossless stills. It exists. thing.ts registers one adapter, `per-house-facade-fitting`, through `registerCapture`. Its `prepare` takes `{"record": NAME}`, swaps in the test record, calls `rebuildHouses` and returns. It must not wait for a frame, because the harness draws the next one only after `prepare` returns. The names are `synthetic-163`, `synthetic-roof`, `corrupt-endpoint`, `published` and `off`. Any other name throws. `off` disables all fitting. Its `observe` reports, for each named house, whether the main `Architecture` drew it, its near or far state, the grade of each face and any null lookup with its reason. Disposal restores the published records.
- The harness compares stills only for exact equality, a largest difference and a changed-pixel count. pixels.mjs supplies the tolerances used here. The harness also replaces the page clock, so it cannot time frames.
- performance-budget runs paired takes only for its own cases, and its full check needs a MacBook Air M1 and a Pixel 7. Ralph is neither, so time.mjs belongs to this item.
- placement-data supplies the evidence format and `readFamily`.
- residential-window-family, roof-kit, exterior-door-family and porches-steps-and-stoops can read `override`. Exterior-door-family has code. The others do not yet. Each has a fallback above.

## Coverage

Coverage includes the full current map, x −1455.54 to 1571.69 m and z −1411.57 to 1467.61 m. It includes Waterloo and the Kitchener part. All 286 selected houses carry the city Waterloo in classification, so the present survey uses no Kitchener aerial.

- All 1,216 houses get a grade, reason and confidence.
- All 286 selected houses and 685 selected faces get a completed search log. Each selected roof is checked against the newest aerial.
- Every face with adequate evidence is fitted. The remaining selected faces use `rule` or `roof-only`. No minimum number of street fits is promised, because the open photographs may not support it.
- The 930 other houses keep their current appearance and rule record. Their donor, seed and rule stay in building-classification.
- Apartments, shops, campus buildings and garages without a house are outside this item. Their own classification and kit items cover them.

Work by corridor in this order: Albert Street, Erb Street West, other main roads, transit-only streets, then campus-only edges. Albert Street is first because the densest 100 m circle, centred at (1247.3, 84.5), has 25 selected houses.

## Art direction

This item adds no model or texture of its own. Its own assets are 0 triangles, 0 draw calls and 0 MB. Window glass, sills, wall brick and siding keep the current house materials until their kits replace them. The fitted grid stays within the runtime budgets above.

The silhouette changes only for surveyed dormers and porch roofs. Do not add grime, ageing or decorative trim to suggest accuracy. Trim is drawn only when the current house or a finished kit already supplies it. At distance, window count and tone must match the near version.

## Milestones

```json
[
  {"title":"Select visible houses and log their evidence","goal":"Store dated corridor snapshots, select faces by the four visibility tests, and publish a grade and search log format for all 1,216 houses. Commit an empty valid module, the capture adapter and the comparison script. Show the selected houses in an offline map report."},
  {"title":"Rectify photographs into checked face records","goal":"Fit wall transforms, record openings and hidden areas, grade the result, and build deterministic data. Recover the synthetic facade within tolerance and reject weak, stale or conflicting evidence."},
  {"title":"Draw fitted windows and doors on current houses","goal":"Use fitted face records in the current house renderer with stable near and far windows, working night lights and a one-house rebuild hook. Keep unfitted houses unchanged and stay inside the triangle budget."},
  {"title":"Apply storeys, porches, dormers and moved doors","goal":"Fit roof features from dated aerials, resolve visible storeys, rebuild approaches for moved doors, and export validated requests for the shell generator and housing kits."},
  {"title":"Survey every selected house on the map","goal":"Complete searches for 286 houses and 685 faces, publish every supported fit, report the count for each city, and leave the other houses on labelled style rules."}
]
```

## Acceptance checks

Use campus.json dated 13 December 2026 and the stored corridor snapshot. Unless a check says otherwise, captures use the harness fields `when` 2026-10-06T13:00:00-04:00, `sky` Clear, `seed` 17, a 960 × 540 viewport and the waits `game`, `fonts`, `terrain` and `pose`. Positions are metres east and south, and fixed camera positions are [east, height, south]. Positive pitch looks down. Fixed cameras have a 56° vertical field and do not follow the player. Each case has one player pose, so a different player pose needs its own case.

"The unmodified game" means a recording of the same case from the parent commit of the first milestone. "Fitting off" means the fixture record `off`. Compare stills with pixels.mjs. If a person or vehicle crosses the compared wall in either still, reject the pair and record it again with another `seed`.

The standard poses at 163 Erb, block 222401118, are listed here. The house has base 0.59 m, and its street face runs from (782.15, 986.76) to (775.21, 991.16). I checked these points offline against building, tree and ground data, then looked at every view in the running game at revision d59661e5. All are clear.

| Name | Pose |
|---|---|
| Sidewalk player | (774.40, 982.20), yaw −2.5765, pitch 0, 8 m from the wall |
| Outside player | (761.01, 961.09), yaw −2.5765, pitch 0, 33 m from the wall and behind both fixed cameras |
| Front camera | [773.86, 2.0, 981.36], yaw −2.5765, pitch 0, 9 m from the wall, with the outside player |
| Wide camera | [762.61, 12, 963.62], yaw −2.5765, pitch 0.273, 30 m from the wall, with the outside player |
| Roof camera | [780, 15, 973], yaw −3.0449, pitch 0.4974, with the outside player. It sees the side slope and the street gable over the neighbour's tree |

A pose 12 m from this wall would stand in Erb Street West, whose near edge is about 9.3 m out. The sidewalk player view uses the normal chase camera, 4.85 m behind the player, so the player's body covers most of the door. Judge that view by eye and take measurements from the front camera.

The synthetic record is a test only. It is not a survey of 163 Erb Street West.

1. **Milestone 1, selection.** Run `fit.mjs select` with the stored digests. Expect 286 houses, 685 faces and 6,027.81 ± 0.01 m. Type counts must be 237 + 40 + 9 = 286. Rule houses must be 1,216 − 286 = 930.

2. **Milestone 1, boundaries.** Use small test footprints. A 1.20 m face at 45.00 m and cosine 0.500 is selected. Changing only one value to 1.19 m, 45.01 m or 0.499 rejects it. Putting a building across the line rejects it. A changed corridor digest must print added and removed ids and must not silently replace the reviewed list.

3. **Milestone 1, views and failures.** Capture 163 Erb in two cases: the sidewalk player view, then the front and wide cameras. All three must match the unmodified game, because this milestone draws nothing. Require at least 99.9 percent of pixels to differ by at most 2 of 255 per channel. This tolerance is chosen. First record the parent commit twice and confirm that it meets the same limit against itself. For the edge case, simulate one unavailable source. Its face must say `source unavailable`, retain grade `rule`, and leave the other 684 selected rows unchanged. `fit.mjs check` must accept the committed empty module, and must exit 1 when the module is missing or its revision is altered.

4. **Milestone 2, known facade.** Use a pinhole image with focal length 3,000 pixels, size 4,000 × 3,000 and centre (2000, 1500). Its camera is 14 m from the wall at u = 2.0 and height 1.6 m, turned 15° toward increasing u. The wall is 8.217 m wide and 6.10 m high. Pixel corners below run lower left, lower right, upper right, upper left.

   | Feature | True u range, v range (m) | Pixel corners |
   |---|---|---|
   | Wall controls | 0–8.217, 0–6.10 | 718.5,1869.1; 2472.2,1817.2; 2472.2,607.9; 718.5,462.0 |
   | Door | 3.40–4.35, 0.30–2.40 | 1509.3,1780.9; 1712.6,1776.0; 1712.6,1330.2; 1509.3,1327.2 |
   | Ground window 1 | 1.00–2.80, 1.15–2.65 | 962.0,1601.8; 1377.1,1598.3; 1377.1,1270.6; 962.0,1262.5 |
   | Ground window 2 | 5.40–6.90, 1.15–2.65 | 1929.3,1593.7; 2225.0,1591.3; 2225.0,1287.0; 1929.3,1281.3 |
   | Upper window 1 | 1.00–2.20, 3.95–5.35 | 962.0,968.5; 1241.9,980.7; 1241.9,671.3; 962.0,651.8 |
   | Upper window 2 | 3.50–4.70, 3.95–5.35 | 1531.0,993.2; 1785.8,1004.3; 1785.8,709.0; 1531.0,691.3 |
   | Upper window 3 | 6.00–7.20, 3.95–5.35 | 2049.5,1015.7; 2282.3,1025.9; 2282.3,743.4; 2049.5,727.2 |

   Fit only the wall controls. Every opening edge must be within 0.01 m, which allows for the 0.1-pixel rounding. Expect one door, five windows and two storeys, because heads rise 5.35 − 2.65 = 2.70 m. Opening area is 1.995 + 2.700 + 2.250 + 3 × 1.680 = 11.985 m². Divided by 8.217 × 6.10 = 50.124 m², the ratio is 0.239 ± 0.002. The door centre is u = 3.875, which is 0.013 m from the door drawn today at u = 3.862, so the record can also be drawn without moving the walkway.

5. **Milestone 2, grades and hidden walls.** Test metadata at 0.10 m, 40 px/m and 60° and expect `measured`. Change each value separately to 0.101 m, 39.9 px/m and 60.1° and expect `counted`. Test 0.301 m, 14.9 px/m and 75.1° separately and expect no street grade. Hidden widths of 2.99, 3.00 and 6.00 m must yield 0, 1 and 2 inferred windows. A face with no known eave must not exceed `counted`. A later aerial with a new addition on that face must mark the photograph `stale`.

6. **Milestone 2, repeat and views.** Build the synthetic record twice and require identical SHA-256 digests. Stop a third build before rename and require the previous output to remain readable. Convert the face to its reverse direction and back, with every edge within 0.001 m. Repeat the three captures from check 3 without a fixture. They must still match the unmodified game.

7. **Milestone 3, player view.** Load fixture record `synthetic-163`. In the sidewalk player view, expect two ground windows with three windows above and the walkway leading to the door, which the player's body mostly covers. Then measure from the front camera. At 507.8 / 9 = 56.4 pixels per metre, upper window centres are at image x 338, 480 and 621 and y 87, ground window centres at x 355 and 595 and y 242, and the door centre at x 467. Allow 6 pixels, chosen to cover the window relief. Each upper window is 1.20 × 56.4 = 68 ± 4 pixels wide. The vertical distance between upper and lower window centres is (4.65 − 1.90) × 56.4 = 155 ± 6 pixels. The grid has 11 unique horizontal and 6 vertical edges, so mesh.mjs must report 10 × 5 × 2 = 100 grid triangles on this face.

8. **Milestone 3, wide view.** Load `synthetic-163` and use the wide camera. The same five windows must be visible, and none may overlap the door or cross the eave. Record two cases with the camera unmoved. The near case uses the outside player. The far case is a fresh load with the player at (695.66, 858.06), about 151 m from the house and beyond the 114 m limit. The adapter must report that the main `Architecture` drew the house, near in the first case and far in the second. If not, the pair is invalid and the check fails. Limit the comparison to the fitted wall. At least 99 percent of pixels must differ by at most 12 of 255 per channel after sills, shutters, number plate, downpipe and door relief are masked. This threshold is chosen because geometry matches while small near parts disappear. For night lighting, tests/night-light-rendering.test.mjs must find window openings in a code 99 wall and none in its solid cells. Repeat the near case at 22:00 with `synthetic-163` and with `off`, and report the lit windows in each. The test decides the result, because which windows are lit varies by window.

9. **Milestone 3, rule control and edge case.** Number 134, block 222365343, is not selected. Capture player position (−243.36, 556.05), yaw −0.6246, pitch −0.08. Capture wide from [−244, 30, 573], yaw −0.2807, pitch 0.6912, which aims at [−236.3, 7, 546.29] past the large tree. Both must meet the 99.9 percent limit from check 3 with `synthetic-163` loaded against the same build with fitting off. For the edge case, load `corrupt-endpoint`, which moves one endpoint of the synthetic record by 0.06 m. The adapter must report null with reason `endpoint`, and the front camera must match `off` within the same limit. A Node test with the endpoint moved 0.05 m must still match. An unknown fixture name must stop the case with an error. Reload without a fixture and confirm that the published records are back.

10. **Milestone 3, performance.** Put the player at (1215, 50), yaw 0, pitch 0, and a fixed camera at [1216.4, 60, 95.4], yaw 0, pitch 0.78, over the densest group. No published fits exist yet, so mesh.mjs builds a worst-case set offline: all 115 selected faces within 250 m, each with as many 0.60 × 1.00 m windows as fit with 0.60 m gaps in two rows. With 0.20 m kept clear at each wall end, that is about 18,100 grid triangles in all and 390 on the widest face. The grid may add at most 60,000 triangles over the rule walls. No face may exceed 2,250 grid triangles and no house 4,000. In the capture, compare `synthetic-163` with `off` at the wide camera of check 3. The camera's `sample` in trace.jsonl must show no added draw call. For time, run time.mjs on Ralph with the real clock, not the harness. It must alternate 21 samples per state and wait for completed graphics work. `walk.info().ms` cannot be used, because it is a smoothed whole number of milliseconds. First show that two sets of samples with fitting off agree within 0.3 ms. If they do, the fitted median may be at most 0.3 ms higher, chosen as about 2 percent of a 16.7 ms frame. If they do not, report the time as unmeasured, not as a pass. Report the `viewCast` time as well.

11. **Milestone 4, storeys and doors.** Test window heads rising 1.99 m and 2.00 m. Expect one storey and two storeys. On 163 Erb the drawn door centre is u = 3.862. A door centred at 4.162 m, which is 0.300 m away, updates directly. One at 4.172 m, 0.310 m away, stays `pendingApproach`, with the old door drawn once. Two readings on a one-door face, and one reading on the two-door terrace 142821936, must also stay `pendingApproach`. If the raw map inputs are available, rebuild with one moved door. Every house outline must be unchanged, and the door must then be drawn at the new place. tests/city.test.mjs must pass. It checks that doors do not overlap, that ground lies in front of each, at least 2.4 m headroom and a clear approach. It does not prove that there is only one approach, so the item's own test must count one walk to that door in the rebuilt map. If the inputs are missing, test `fittedFront` alone and report the rebuild as not run.

12. **Milestone 4, roof features and views.** Load `synthetic-roof`. It adds two features to the check 4 record. The dormer is 1.80 m wide with a shed roof and one 1.00 × 1.10 m window. It stands on the slope beside the street gable, centred at (783.77, 991.12), with its front 1.00 m in from the side wall that runs from (782.15, 986.76) to (787.04, 994.41). The roof there is 2.44 × 1.00 / 4.125 = 0.59 m above the eave, so the 1.60 m front ends 2.19 m above it, below the 2.44 m ridge. The porch roof is 2.40 × 1.50 m, centred on the door at u = 3.875, between 2.75 and 3.15 m above base. That clears the 2.65 m window heads and the 3.95 m sills. Expect one porch in the sidewalk player, front and wide views, and one dormer in the roof camera view. Expect at most 60 + 80 = 140 fallback triangles, no posts and no second door. For the edge case, raise aerial registration error from 0.20 to 0.21 m. The dormer and porch must be withheld with that reason.

13. **Milestone 4, shell requests.** Export the synthetic record. Expect one door and five window requests with unchanged edges to 0.001 m. The nearest pair on the ground floor is the first window and the door, 3.40 − 2.80 = 0.60 m apart, so all pass the 0.20 m strip rule. Move a test window to leave 0.09 m at the wall end. It needs a 0.11 m trim and must fail with its opening id. At 0.10 m it needs a 0.10 m trim and passes. The shell generator does not exist today, so `check` applies its written rules. If it exists when this milestone runs, `planShell` must also accept the valid export without shifting an opening. Capture the front and wide cameras with `synthetic-163` before and after the export. They must match within the check 3 limit.

14. **Milestone 5, full audit.** Expect 1,216 unique house rows, 286 selected houses and 685 selected face logs. Grades must sum to 685, and every `rule` face must have a reason. Every published image must have a date, link, credit and digest. Every `measured` face must satisfy the grade table. Report the actual number in each grade. No face of a house without a laser eave or another dated eave measurement may be `measured`. The six EMS faces must be at `rule` with reason `not home style`. The five split faces must resolve to both drawn wing edges. Zero is valid if the evidence supports none, and no synthetic row may be published.

15. **Milestone 5, real houses.** Pick the first five published `measured` or `counted` faces in block-id order, or all if fewer exist. For each, use a fixed camera 9 to 12 m along the outward normal at 1.6 m above the ground, and a wide camera 30 m out and 12 m above base. Put the player outside both views but within 100 m of the house, so near detail is drawn. Add one sidewalk player view for the first house. If a tree, building or parked car blocks a camera, move it along the street until the full face is visible, and record the pose. Compare each capture with its linked photograph. Window and door count and order must match, except doors listed as `pendingApproach`. For `measured`, every drawn window edge must lie within 0.15 m of its annotation on the wall. If there are no fitted faces, capture the check 9 control and report that visual fit remains unverified.

16. **Milestone 5, map edges and performance.** All 286 selected houses are in Waterloo today, so test the city rule with two small test rows, one per city. Each must use its own city's roads and aerial. Report the number of published faces for each city. Fourteen selected faces have midpoints within 1 m of a 256 m placement cell edge, and each must appear exactly once. Capture the check 10 camera with `published` and `off`, and repeat the check 10 limits with all published fits. The generated module must be at most 40,000 bytes after gzip.

## Out of scope

- Building type, era, cladding and donor rules belong to building-classification.
- Wall, floor and opening geometry in new shells belongs to building-shell-generator.
- Detailed windows, doors, roofs and porches belong to residential-window-family, exterior-door-family, roof-kit and porches-steps-and-stoops.
- House numbers and mailboxes belong to house-numbers-and-mailboxes. This item can use a visible number only to identify a house.
- Walks and drives belong to the residential lot items, except for the rebuilt approach to a corrected door.
- Rooms behind windows belong to interior-layout-generator and enterable-interior-runtime.
- Renovation changes during play belong to renovation-and-construction-states.
- Automatic image recognition is not required. A tool may suggest openings, but a reviewer must accept every published edge.
- Apartments, shops and campus buildings use their own facade owners.
