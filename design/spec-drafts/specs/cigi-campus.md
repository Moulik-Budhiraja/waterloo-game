# CIGI Campus and the former Seagram Museum

## Summary

This item builds two neighbouring landmarks on Erb Street West. Number 67 is the CIGI Campus, a three-storey limestone and glass quad with a bell tower, a glazed foyer, a 250-seat auditorium and a sunken courtyard. Number 57 is the Seagram barrel warehouse of 1878 with the museum hall that Barton Myers added in 1984. The wishlist entry treats them as one building, but this spec covers both separately. Players can walk the courtyard, foyer, ground-floor cloister and, at event times, the auditorium. They can see the barrel racks at number 57 through its glass doors and enter that hall on one open day each year.

## References

All web pages and images were accessed on 24 December 2026.

### Sources and what each one gives

- **CIGI Campus, Wikipedia**: https://en.wikipedia.org/wiki/CIGI_Campus. KPMB Architects, built from 2009 to late 2011, 250-seat auditorium and green roofs.
- **Seagram Museum, Wikipedia**: https://en.wikipedia.org/wiki/Seagram_Museum. Barton Myers, 57 Erb Street West, opened May 1984, closed March 1997, entered through a renovated rack warehouse.
- **Historic Waterloo**: https://www.historicwaterloo.ca/buildings/57erbstreetwest. Built 1878, with an east to west ridge, segmental arches and shuttered windows on the east and west faces. The north-east corner was cut in 1904 for a railway.
- **Waterloo Public Library**: https://www.wpl.ca/blog/seagrams-warehouse-missing-corner/. Corner removed in 1905.
- **City of Waterloo heritage blog, 8 December 2016**: https://waterlooheritage.com/2016/12/08/history-in-the-making-cigi-campus/. Yellow brick, 6,000 to 7,000 barrels, 19 copper markers, a 36 m water feature and photographs named below.
- **Canadian Architect, 2014**: https://canadianarchitect.com/cigi-campus/. Two three-storey buildings and a pavilion around a cloistered court, with masonry to the street and glass to the court.
- **Architectural Record**: https://www.architecturalrecord.com/articles/5965-centre-for-international-governance-and-innovation. Limestone cladding, Ledgerock Mara and Hope Bay stone, acacia in the auditorium, and a café.
- **Courtyard plan by Richard Fleischner's project manager, 2010 to 2011**: https://anastasialaurenzi.com/cigi. A drawn plan of the court, and the best source for it.
- **Photographs from a Doors Open visit, October 2012**: https://villagephotographer.wordpress.com/tag/the-centre-for-international-governance-innovation/. The foyer, limestone stair, pool, tower and an upper office corridor.
- **Unilock case study**: https://commercial.unilock.com/case-study/unilock-cigi-campus/. Cream and slate paving, Douglas fir ceilings and columns.
- **WalterFedy, Shopify offices, 2016**: https://www.walterfedy.com/project/shopify-waterloo-offices/. The interior photograph `Shopify_9976` shows the barrel hall.
- **City of Waterloo aerial archive**: https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer. Layer 44 is spring 2026 at 10 cm, layer 43 is summer 2025 and layer 8 is August 2023. These fix every roof edge below.
- **OpenStreetMap relation 4009933**: https://www.openstreetmap.org/relation/4009933. The outline comes from the copy in `public/assets/campus.json`, because the live service was not available.
- **RideCo post about its sign**: https://x.com/RideCo_OnDemand/status/1902781868837044352. RideCo's headquarters is at 57 Erb Street West. Only the search listing was read.
- **Barton Myers**: http://www.bartonmyers.com/SEAG_01.htm. Only the search listing could be read, so its facts are labelled inferred: five rack storeys, a skylit court made by removing racks, and a hall 40 feet high.

### Benchmark

Grand Theft Auto V is the benchmark in [the direction](../direction.md). Study its [official screenshots](https://www.rockstargames.com/V/screenshots) for old brick at close range and rooms seen through glass at dusk. No footage was timed.

### Corrections to the wishlist entry

- The 1984 museum and warehouse are at 57 Erb, not 67. The quad at 67 Erb was new in 2009 to 2011. Build two parts under one landmark.
- The "glazed atrium" is three things. Number 67 has a glazed foyer and two light wells, and number 57 has the skylit barrel hall. Build all three.
- For "late 19th century", use 1878.

Sources disagree on two dates: the corner was cut in 1904 or 1905, and the museum opened on 16 or 17 May 1984. Player-facing text says "about 1904" and "May 1984".

### Current game

- Block −4009933 "CIGI Campus" is one flat office extrusion, 13.28 m high on a base of −6.30 m, with three levels.
- Block 67691611 "RideCo" is one flat extrusion, 29.44 m high on a base of −6.90 m, with eight levels. The height is 8 × 3.68, the fallback in `flatShape` of `tools/city-map.mjs`, not a measurement.
- Neither block is marked `visit`, so neither has an interior or a public door.
- The outline of number 67 is wrong. Its court is a closed hole that nobody can enter, because the passage at v 50.5 to 59.6 and most of the pool lie inside the solid outline. Its front wall is at v 0, where the canopy should be open.
- A drop-off loop 5.6 m wide passes in front of the canopy with its centre at about v −6.5 and joins Erb Street at both ends. It stays.
- The surveyed ground is −6.72 m near (−1, −6), −6.65 m at the entrance node and −6.60 m in the court, all below the −6.30 m floor of number 67. In the lane it climbs from −7.17 m at v −3 to −6.21 m at v 50, against a floor of −6.90 m at number 57.
- The landmark register has a `cigi-campus` record with one part, relation 4009933, and `block` set to null. It has no part for number 57.
- `src/city-gallery-plan.ts`, `src/city-gallery-shell.ts` and `tools/city-gallery.mjs` show the pattern to follow: a local plan frame, a composed exterior, a room, and a map step called at the end of `shapeCity`.
- Buildings, rooms, levels and collision walls are core code in `src/`, and `src/things/feature-modules/index.ts` runs the feature part. If one `setup` fails, the whole session stops, so this item must catch its own failures.

Specs read: [landmark-register](landmark-register.md), [asset-pipeline](asset-pipeline.md), [material-library](material-library.md), [level-of-detail](level-of-detail.md), [landmark-interior-standard](landmark-interior-standard.md), [damage-model](damage-model.md), [lecture-hall-kit](lecture-hall-kit.md), [capture-harness](capture-harness.md) and [performance-budget](performance-budget.md).

## Player experience

A player coming along Erb Street sees a dark timber soffit reaching out towards the drop-off loop, with a bright glass foyer below it. Beside it stands a slim tower, glass at the bottom and stone at the top, with bells in an open frame. To the east is a much older wall of yellow brick, close in height, with five rows of small arched windows and blue-grey shutters.

Through the foyer the player reaches a quiet sunken court, with a black reflecting pool, a broken ring of pale stone to sit on and a long rust-coloured wall across the lawn. Small copper discs in the ground stand for events in world governance. Traffic noise drops behind the buildings.

On the first Thursday evening of most months people gather in the foyer and go into the auditorium. The player can take a seat, listen for a while and leave. On ordinary days the auditorium is locked and the office floors stay private.

At number 57 the glass door by the passage shows a tall room of rough timber posts, with whisky barrels in racks up to the skylights. It is now a company office, so the door is locked except on one Saturday in September.

Rain drips from the big canopy and dots the pool. Snow hides the copper discs until somebody walks there. At night the cloister ceiling glows amber around the dark court. A foyer pane broken by a heavy blow is replaced days later.

## Behaviour and numbers

### Evidence labels

**Observed** is visible in a named photograph, plan or aerial. **Derived** was measured or calculated from one. **Inferred** is a choice that no source shows.

### Site frame

Both buildings follow the line of Erb Street, so every plan position uses one frame. The origin is the register's entrance node at east 1305.17, south 681.89. `u` runs east along Erb and `v` runs south, away from Erb.

- east = 1305.17 + 0.8569u + 0.5155v
- south = 681.89 − 0.5155u + 0.8569v

The direction comes from the outline edge between (1292.37, 688.08) and (1246.39, 715.74), which is 53.66 m long: 45.98 / 53.66 = 0.8569 and 27.66 / 53.66 = 0.5155. Heights are metres above each block's base, which is −6.30 m for number 67 and −6.90 m for number 57.

### Heights from shadows

Shadows in the spring 2026 aerial point almost straight north. The quad's roof is 13.28 m high in the present map and its shadow is 9.6 m long, so height = shadow × 13.28 / 9.6 = shadow × 1.383. Roof lean makes each result good to about 1.5 m.

- **Pavilion roof:** a 7.0 m shadow gives 9.7 m. Use 9.70 m.
- **Bell tower:** a 14.8 m shadow gives 20.5 m. Use 20.50 m.
- **Warehouse north eave and museum hall eave:** 7.5 m shadows give 10.4 m. Use 10.30 m.

The warehouse photograph gives a second estimate. Its eave is 5.3 window-row spacings above the ground, and a spacing of 1.95 m gives 10.3 m. Its gable rises 40 pixels over 245, a slope of 0.163. Half of the 19.4 m width at that slope gives 1.58 m, so the ridge is at 11.88 m.

### Number 67, the quad

Every value is derived, except the link and the 15.30 m heights. The west wing is extended 1.0 m to meet the south wing.

| Volume | u from, to | v from, to | Roof |
|---|---|---|---:|
| North wing | −45.4, −14.2 | −1.3, 13.2 | 13.28 |
| North-west corner | −67.8, −55.4 | −1.3, 15.2 | 13.28 |
| North-west dark block | −57.0, −45.4 | −1.3, 22.4 | 15.30 |
| West wing | −57.0, −41.7 | 22.4, 59.5 | 13.28 |
| Roof plant enclosure | −55.0, −45.0 | 52.5, 58.5 | 15.30 |
| South wing | −67.0, −4.6 | 59.5, 74.7 | 13.28 |
| South stair | −4.6, 2.4 | 59.7, 75.0 | 15.30 |
| South-east block | 2.4, 22.0 | 59.6, 73.0 | 13.28 |
| Pavilion roof edge | −5.2, 21.9 | −2.9, 50.5 | 9.70 |
| Bell tower | −11.5, −6.6 | −6.0, 8.9 | 20.50 |
| Link, main part | −14.2, −5.0 | 8.9, 13.2 | 13.28 |

The inferred link joins the foyer to the cloister. It also fills the slot at u −14.2 to −11.5, v −1.3 to 8.9, beside the tower, with plain limestone to the street.

**Outlines.** Milestone 1 gives block −4009933 this ring in u, v and removes its hole, because the court now opens to the lane: (−11.5, −6.0), (−6.6, −6.0), (−6.6, 8.9), (−5.0, 8.9), (−5.0, 5.0), (21.8, 5.0), (21.8, 50.5), (−5.0, 50.5), (−5.0, 13.2), (−45.4, 13.2), (−45.4, 22.4), (−41.7, 22.4), (−41.7, 59.5), (−4.6, 59.5), (−4.6, 59.7), (2.4, 59.7), (2.4, 59.6), (22.0, 59.6), (22.0, 73.0), (2.4, 73.0), (2.4, 75.0), (−4.6, 75.0), (−4.6, 74.7), (−67.0, 74.7), (−67.0, 59.5), (−57.0, 59.5), (−57.0, 15.2), (−67.8, 15.2), (−67.8, −1.3), (−11.5, −1.3). The ring follows walls and glass, not the canopy edge, because the game makes collision walls from it. Block 67691611 is up to 1.8 m off the aerial at its west wall, so it takes this ring: (28.4, −12.0), (55.1, −12.2), (60.0, −7.0), (59.9, 7.8), (66.9, 7.8), (66.9, 50.2), (40.4, 50.2), (40.4, 68.9), (28.5, 68.9), (28.5, 50.2), (28.3, 50.2), (28.3, 7.9).

The extra 2.02 m of the three taller blocks is chosen.

**Floors.** Floors are at 0, 4.40 and 8.30 m, with a roof deck at 12.20 m and a 1.08 m parapet: 4.40 + 3.90 + 3.90 + 1.08 = 13.28. The split is inferred, with a taller ground floor as photographed. The default in `src/levels.ts` would give 4.43 and 8.85 m, so `stopHeight` needs its own case for this block.

**Approach.** The paving under the canopy rises from −6.72 m at v −3.5 to the floor at −6.30 m at v 5.0. That is 0.42 m in 8.5 m, a stepless 4.9 percent.

**Street elevations.** Tall slots of glass alternate with stone piers on the upper floors, and the pattern shifts between floors. The north front, u −67.8 to −14.2, is 53.6 m in 22 modules of 2.436 m, each with 1.10 m of glass and 1.336 m of stone. The south front is 62.4 m in 26 modules of 2.40 m, and the west front 74.5 m in 25 modules of 2.98 m. Module counts and widths are inferred. Window offsets of −0.24, 0 and +0.24 m follow a fixed sequence in which no module repeats its neighbour's offset.

**Court elevations.** The ground floor is glass between Douglas fir columns, with a glowing fir ceiling behind. Upper floors alternate pale brick piers with clear and frosted glass. One observed blue-grey glazed bay, an inferred 9.0 m wide, projects from the west part of the court.

**Bell tower.** The lower 12.6 m is a glazed stair shaft with green-white glass guards at each landing. The photograph puts the glass top at 61 percent of the tower: 0.61 × 20.5 = 12.5 m, rounded up to a panel line. The top is a stone and metal frame, 4.9 m wide and 5.0 m deep, open to the north and east, with two bells on a steel frame. They do not ring by the clock, because no source says so. South of it, a solid limestone wall from v −1.0 to 8.9 stops at 13.28 m.

**Pavilion.** The roof is a thin slab with a metal edge 0.90 m deep and a dark timber soffit. Its front edge is at v −2.9 and the glass front at v 5.0, so the canopy is 7.9 m deep, inferred from the street photograph to within 1 m. The roof has a green field from (2.2, 15.7) to (19.8, 48.0) with a white kerb, and a glass strip 1.6 m wide along its north side. Red-brown horizontal louvres cover the west side from 3.0 m above the floor, 0.30 m apart, chosen to match the photograph. Below them is clear glass.

**Main door.** An inferred pair of glass leaves stands at u −1.0, v 5.0, each 0.95 m wide and 2.40 m high. The register's entrance node stays as the outside approach point. "67" appears in figures 0.15 m high on the dark plinth at the north-east corner of the glass, as photographed.

### The sunken court

Three steps of 0.15 m, the count drawn on the plan, lead down from the ground floor to the court. Positions were read from the plan, fitted to the ring in the aerial, and are good to 0.6 m.

The court floor is at −6.75 m, 0.15 m below the surveyed ground. It needs both a floor function and a terrain `Grade`, or the drawn ground would cover it. The strip east of the long planter and the passage to the lane stay at −6.30 m. South of the planter the three steps continue along u −11.6 to −10.1 as far as v 59.5. Six steel bollards 0.90 m high stand at u 21.0 across the 9.1 m passage, 9.1 / 7 = 1.30 m apart. They are chosen, because a drop of 0.45 m would not stop a car.

Plan positions and lengths are derived. Heights are inferred. The planter's north end is cut from v 15.4 to clear the pool, and its second gap is inferred because the slab path crosses there.

- **Lawn:** u −36.5 to −14.5, v 20.5 to 48.0.
- **Ring bench:** centre (−24.8, 33.5), outside diameter 11.8 m, seat 0.58 m deep and 0.45 m high, two arcs with gaps at the path.
- **Slab path:** from (−5.5, 36.0) to (−37.9, 34.1), 2.7 m wide.
- **Knee wall:** from (−28.9, 21.3) to (−35.6, 40.0), 19.9 m long with two gaps, rust-coloured panels 0.60 m high on a pale stone base.
- **Single seat:** (−29.0, 20.8), 1.2 m square.
- **Steel column:** (−34.4, 29.8), 2.60 m high, with a lower drum 0.50 m wide and a narrower upper drum.
- **Pool:** u −40.1 to −5.5, v 13.2 to 16.7.
- **Pool crossing:** u −19.4 to −13.7, across the full pool, with a door to the cloister.
- **Long planter:** u −11.6 to −10.1, v 16.9 to 47.8, with steps in the gaps at v 18.2 to 28.7 and v 34.2 to 37.2.
- **Trees:** (−16.9, 26.9), (−23.3, 21.7), (−27.6, 26.4), (−35.0, 22.7), (−18.6, 43.2), (−29.6, 39.7), (−28.3, 47.3), (−33.3, 46.2), (−34.3, 52.7).

The published pool length is 36 m, but the drawn 34.6 m fits between the walls, so use that. Water is 0.04 m deep over black stone and drains into a slot along the path. It runs from 1 May to 31 October, which is chosen.

**Copper markers.** Published text says 19. The plan clearly shows 16, at (−22.8, 41.4), (−22.6, 41.8), (−22.8, 42.0), (−22.9, 41.9), (−23.3, 41.6), (−23.6, 42.0), (−24.2, 42.4), (−24.0, 35.1), (−24.4, 35.6), (−24.6, 35.3), (−25.0, 35.3), (−27.2, 35.3), (−28.6, 35.6), (−25.0, 31.8), (−28.2, 44.5) and (−31.5, 38.0). Build those 16 as discs of a chosen 0.15 m, and do not invent the other three. Their words are not published, so each has plain worn relief and no readable text.

**Terracotta panels.** Treat the six orange strips beside the long planter in the April 2026 aerial as seasonal wooden seats: low decks, 3.9 × 1.3 m and 0.40 m high, at u −12.6, starting at v 19.0, 29.5, 37.3, 41.3, 45.3 and 49.3. These starts keep the slab path clear and leave the first steps open from v 22.9 to 28.7. Their identity, height and exact spacing are inferred.

### Interiors at number 67

The foyer, cloister, tower stair and an upper corridor are observed. The auditorium box is derived from the roof. The rest is inferred, including the cloister's width.

- **Foyer:** u −5.0 to 2.0, v 5.0 to 50.0, floor 0. Public in hours.
- **Auditorium:** u 2.0 to 20.0, v 17.0 to 36.5, floor 0. Open for events.
- **Back of house:** u 2.0 to 20.0, v 36.5 to 50.0. Closed.
- **Cloister:** 3.0 m wide around the north, west and south sides of the court, floor 0. It joins the foyer through the link at v 10.2 to 13.2. Public in hours.
- **Rooms off the cloister and on the upper floors:** closed doors and rooms 4 m deep behind glass. Staff.
- **Tower stair:** inside the tower, visible. Staff.

**Foyer.** The floor is dark polished stone. Four long red-brown tables with eight brushed metal chairs each stand along an east wall of large limestone panels. Steel columns stand 0.45 m inside the west glass at an inferred 6.0 m spacing.

**Foyer stair.** It stands against the auditorium wall, between u 0.35 and 2.0, and climbs south from v 30.0 to v 39.0. It has 26 risers: 4.40 / 26 = 169.2 mm, under the standard's 180 mm limit. Two flights of 12 treads at 0.30 m and one landing of 1.80 m give 3.60 + 1.80 + 3.60 = 9.00 m. The side wall is solid limestone with a glass guard and a metal handrail, as photographed. The chosen width of 1.65 m needs no middle rail. The public may use the level 1 landing, u −5.0 to 2.0 and v 39.0 to 50.0, where a locked glass door leads to the offices. The landing is level 2 in the game, which counts from 1, and level 1 in the register, which counts from 0. `storeys()` returns it only if the block has `publicLevels: 2`, which the map step sets.

**Room heights.** The default would be 4.35 m, so set the height for the foyer (8.40 m), auditorium (7.50 m) and barrel hall (10.10 m, chosen to sit under the 10.30 m eave).

**Auditorium.** The stage is at the north end, v 18.5 to 23.0, and is 0.30 m high. A flat cross-aisle runs from v 23.0 to 26.5. The pair of doors is at u 2.0, v 25.0, north of the stair foot, where a photograph shows a dark opening. Ten rows then climb south from v 26.5 to 36.0 at 0.95 m per row. Each has blocks of 8, 9 and 8 seats: 10 × 25 = 250 seats, the published count. With 0.55 m seats and two 1.20 m aisles, a row is 25 × 0.55 + 2.40 = 16.15 m wide, which leaves 0.92 m on each side of the 18.0 m box. Each row rises 0.15 m, so the last is 9 × 0.15 = 1.35 m up. Row 1 has four removable end seats for wheelchair users. The side walls have acacia panels. Only the seat count and the wood are not inferred.

**Light wells.** Two glass-lined wells, each 6.5 × 1.4 m from the aerial, pass through the north wing below its roof lights. They are seen from the cloister and cannot be entered.

### Number 57, warehouse and museum hall

**Warehouse.** It covers the part of the ring north of v 7.9. The corner cut for the railway, from (55.1, −12.2) to (60.0, −7.0), is a slanted wall of plain brick √(4.9² + 5.2²) = 7.1 m long.

- The west gable has five rows of windows at 1.95 m vertical spacing. The first column is 1.45 m from the corner and columns repeat every 2.40 m. Eight columns fit: 1.45 + 7 × 2.40 = 18.25 m, which leaves 1.15 m. That gives 40 windows. Only three columns and part of a fourth are observed.
- The east face is 14.8 m wide and takes six columns, 30 windows, inferred.
- The north face has no windows, inferred from the heritage text. Compare it with a street photograph before milestone 3 is signed off.
- Each window is 0.55 m wide and 0.95 m high, with a segmental arch in orange brick, a stone-coloured sill, a small-paned sash and one blue-grey shutter fixed open on its north side. Sizes are inferred from the photograph.
- The roof is pale grey with a white strip from (34.3, −7.4) to (48.7, 2.8) that holds 12 skylights in two rows of six, as observed.

**Museum hall.** It covers u 28.3 to 66.9 and v 7.8 to 50.2. The walls are buff brick with thin red-brown bands about 1.2 m apart, a red-brown base and red-brown full-height piers, as a 2009 photograph shows. Blue metal trim runs along the eave at 10.30 m. Pitched pale metal roofs run around the edge and rise to 12.90 m, a chosen height that leaves room for the published 40-foot interior of 12.19 m. Inside that rim is a flat green roof at 10.60 m with a five by five grid, 6.5 m apart east to west and 6.4 m north to south. Twenty-two positions hold glass pyramids and three on the east side are capped, as the 2023 aerial shows. A square turret 4.0 m wide stands at (28.7, 25.9).

**Low south block.** It covers u 28.5 to 40.4 and v 50.2 to 68.9, with an inferred height of 6.0 m. The loading yard is east of it.

**Passage between the buildings.** From u 22.0 to 28.3 there is a paved lane with slate bands and a line of small trees. An observed light glass canopy crosses at v −3.0, 4.0 m long and 3.0 m above the ground. Beneath it, at u 28.4, v −2.15, are the inferred glass doors to the barrel hall. The pair is 1.60 m wide and 2.10 m high, so it fits the 1.85 m of brick between the window columns at v −3.35 and −0.95. The surveyed lane is about 0.27 m below the hall floor there, so the paving rises to the sill from west and south over 5.4 m, a 5 percent slope.

**Barrel hall.** The room is u 28.9 to 59.0 and v −11.4 to 7.3. Timber racks surround an open middle below the skylights, u 34.3 to 48.7 and v −7.2 to 2.8.

- Posts are 0.25 m square at 2.40 m spacing, in line with the windows. Rails form five rack levels at 1.95 m. Sizes are inferred.
- Barrels are 0.89 m long and 0.61 m wide at the middle, a chosen common size. Place 180 in fixed slots. The photograph shows most slots empty near the door and full to the west and south.
- Four slender blue-grey steel trusses cross the opening. A steel walkway on the south side at 3.90 m is closed to the public.
- The floor is red-brown brick with timber strips. Three long timber tables stand in the middle. Do not build the former tenant's big screen.

No public source shows the museum hall's present interior, so its closed doors hide only a dark vestibule 1.50 m deep.

### Hours, events and people

- **Number 67:** use the register's inferred hours, 09:00 to 16:00 Monday to Friday, and follow any later correction. The courtyard is reached through the passage south of the pavilion at any time.
- **Public lecture:** the first Thursday of each month from September to June, chosen because no published 2026 list was found. Doors and foyer open at 18:30, the lecture runs from 19:00 to 20:30, and the public leaves by 21:00. This item owns that schedule, because events-calendar has no programme here and its `register` call cannot add one. If its `list` later returns a session here on that date, use that instead. The register reads as closed after 16:00, so this item's schedule decides the doors for lectures and the open day.
- **Audience:** 90 + (seed + year × 12 + month) mod 141 people, which gives 90 to 230. The range is chosen so the hall is never empty or full. The seed is 303 unless a test fixture sets it.
- **Audience bodies:** `src/crowd.ts` shows at most 43 residents on desktop and 26 with touch, so it cannot fill the hall. This item draws instanced figures with colliders, in four seated and four walking poses, on fixed lines from the main door to the seats. They have no city ID, so nobody can talk to them, and they never see, remember or repeat anything. A chosen maximum of 12 are ordinary residents added with `Room.patron`, and the player can talk to those when the crowd selects them.
- **Number 57:** staff only. The open day is the third Saturday of September, 10:00 to 16:00, a game event inferred from the photographer's Doors Open visit to number 67.
- **Staff:** one receptionist at a small desk inside the main door, from the register's role. Four students or staff sit at foyer tables between 10:00 and 15:00 on weekdays, a chosen quiet level.
- **Player actions:** E sits at a table, on the ring bench or in a free auditorium seat, and E or a movement key stands up again. Indoor seats use `Room.seat`, which `src/life.ts` reads within 1.77 m. The ring bench needs the same kind of entry outdoors. E on a locked door gives one handle rattle and the notice "Locked". `door-handling` does this only for doors it manages, so register every door the player can reach.

### Light and sound

- Interior lights are on from 07:00 to 22:00 on weekdays, and the cloister ceiling wash from dusk to 23:00 every day. Both are chosen. The colour is 2,700 K, matched by eye to the dusk photograph.
- The chosen aim is a 12 dB drop in street sound inside the court. The audio system has no call that lowers sound in an area, so register the building walls through its `surface` call, measure and report the drop, and accept 6 dB or more.
- Chosen reverberation times are 1.8 s in the foyer, 0.9 s in the auditorium and 1.2 s in the barrel hall, set with the audio system's `profile` call.
- Any contact of 1 DP or more on a bell makes it sound once for up to a chosen 6 s. Nothing can reach the bells today, because they are above 12.6 m and the best throw rises 0.87 m, so a test contact proves the sound.

### Damage

Use [damage-model](damage-model.md) and its 100 condition points (CP).

- Foyer, cloister and window panes are glass with a divisor of 0.2. A contact of 60 damage points (DP) removes 60 × 5 = 300, limited to 100, so the pane breaks. Today a player can throw only food and drink, and the hardest throw gives floor(0.687) = 0 DP and bounces off, so the 60 DP contact comes from a test fixture.
- A body that breaks a pane still bounces off it, because the solver resolves the hit first, and the outline wall stands behind each facade pane. A broken pane opens only a view.
- Limestone, brick and the ring bench use the masonry divisor of 4. The same hit removes 60 / 4 = 15 CP and leaves a mark.
- Timber posts and barrels use the wood divisor of 1, so the same hit leaves 40 CP. A barrel at 0 CP stays in its slot with broken staves.
- A car that hits a building or the bollards stops and takes its normal impact damage, and the part takes the matching DP. The knee wall panel, sheet metal with a divisor of 2, bends below 25 CP, which is the model's failing stage. The dose is floor(speed × √(mass / 60)). The 1,480 kg sedan at 8 m/s gives floor(39.7) = 39 DP: glass breaks, masonry loses floor(39 / 4) = 9 CP and the metal panel loses floor(39 / 2) = 19 CP.
- Broken panes are boarded after one game day and replaced after five, both chosen. Nothing schedules the damage model's repair jobs, so this item starts each one from the game clock and draws the board.
- Building walls, exterior panes and room barriers register with the damage model by themselves, as `shell:` and `room:` parts. This item adds only the bench, knee wall, column, bollards, bells, posts and barrels.

## States and edge cases

- **Loading:** the exterior appears with the street. Interiors are requested at 74 m on desktop and 60 m with touch, and are ready by 60 m and 46 m. The present room loader builds a room in one step with no failure or retry path, so this item loads its GLB files first and only then lets the room build. Until an interior is complete, its doors are locked and the glass shows shallow room images made by the same export.
- **Failed load:** the feature catches the failure, keeps the exterior and locked doors, reports one warning and retries when the player leaves 100 m and returns. If the exterior fails, draw the corrected simple blocks, never the old 29.44 m box. They come from `campus.json` and core code, not this feature.
- **Late load:** if the player has already left, drop the result. If the player is inside the outline, switch collision on only after they leave it.
- **Closing time:** at 16:00 people inside finish and walk out over 10 minutes. Every public door still opens from inside. After 16:15 the caption "We are closed now" appears once if the player is in the foyer or cloister. The receptionist also speaks it if the crowd has selected that resident. No force is used, and no one remembers or repeats it.
- **Lecture under way:** late arrivals use the cross-aisle. If the player moves the clock past the end, the audience is removed without playing a walk-out.
- **Save and load:** the damage model saves the condition of every part. This item saves only its pending repairs: part ID, board time and replacement time. If a repair came due while the game was closed, apply it at load.
- **Reload while seated or inside:** the game saves neither position nor seat, so the player begins at the normal start and no seat stays claimed.
- **Weather:** rain wets the open paving but not the strip below the canopy. Rain cover comes from roof geometry, so the canopy must be in the roof set. Snow covers the court, markers, roofs and dry pool. The steps and slab path are cleared by 09:00 on working days. The surface weather layer allows one `snowDepthM` contributor across the game. If that place is free, take it and return 0 on the cleared strips and null elsewhere. If not, ask its owner to include these strips and leave the snow until then.
- **Night:** the bell frame is dark. Upper windows light in a fixed seeded pattern, at most a chosen 30 percent after 19:00.
- **Missing neighbour items:** follow the fallbacks under Used.
- **Crowds:** no more than 230 people enter the auditorium, and 60 more may stand in the foyer. Beyond that, people do not start the trip.
- **Vehicles:** walls close three sides of the court, and the six bollards close the passage to cars but not bicycles.
- **Restart of the feature:** starting it twice leaves one copy of every mesh, collider, sound and sign.

## Interfaces

Code goes in `src/things/cigi-campus/`, Blender scripts and checks in `tools/things/cigi-campus/`, and built assets in `public/assets/things/cigi-campus/`. The feature uses `setup(ctx)`, `ctx.get`, `ctx.signal` and `ctx.onCleanup`. To save repairs it declares `version` and `accepts`, returns `save()`, calls `ctx.checkpoint()` after a change and reads `ctx.saved`. Its `requires` lists landmark-register, material-library, level-of-detail, damage-model, events-calendar, door-handling, navigation, game-clock, audio-system and surface-weather-layer. None of these depends on this item. `registerCost` is imported from performance-budget, which has no service.

### Provided

`ctx.get('cigi-campus')` returns:

- `site()`: the frame, both buildings, volumes, doors and evidence labels.
- `rooms()`: each interior with its level, access, seats and boundaries.
- `state(instant)`: `open`, `event` or `closed` for each building, with the reason.
- `seats(room)`: seat positions and who holds each one.
- `events(from, to)`: lectures and the open day in that range.
- `subscribe(listener)`: `ready`, `failed`, `opened`, `closed`, `eventStarted`, `eventEnded` and `paneBroken`, each sent once after the change is complete. Each listener has its own error guard, so one failure cannot undo a change or stop the others.

An unknown room, part or asset key throws an error that names the key.

In a local test page with `?qa`, `walk.cigiQA` also gives `ready(part)`, `parts()`, `failAsset(key)`, `release(key)`, `audience(count)` from 0 to 250, `clock(instant)`, `contact(part, dp)`, `groundSnow(metres)` and `detail('full' | 'auto')`. `failAsset` rejects the load inside this feature, because a real failed request stops the capture harness. `contact` sends a normal damage-model batch, and `groundSnow` sets snow depth for this site only. All of this is new, and each milestone delivers the calls its checks use.

`registerCapture('cigi-campus', adapter)` registers the same controls, so a case can use fixtures and waits named `cigi-campus/NAME`. Milestone 1 delivers the adapter with `prepare`, `ready`, `target`, `observe` and `dispose`. Fixtures are gone after a reload and must be applied again. Damage and repairs are saved.

### Used

Installed today:

- **landmark-register:** `forItem('cigi-campus')`, `status(id, 'office', t)`, `access`, `near`, `zoneAt`, `roles` and `subscribe`. Milestone 1 corrects the record.
- **asset-pipeline:** one recipe per model under `tools/things/cigi-campus/MODEL/`. Import `readAsset`, `loadLevel`, `partsFor`, `shapesFor` and `costFor` from its `index.ts`, because it has no service for `ctx.get`.
- **material-library:** `bind` and `registerFinish` for the finishes in Art direction. A finish changes colour and roughness only and keeps its parent's textures.
- **level-of-detail:** `registerPart`, `registerOpening`, `prepareViews` and `changePart`.
- **damage-model:** extra parts, `applyBatch`, and repair jobs `booked`, `covered`, `working` and `finished`. The part's owner must authorise the job: `shell` or `room` for building parts.
- **door-handling:** locks, the handle rattle and the "Locked" notice.
- **navigation:** doors, stair and gates.
- **events-calendar:** `list(from, until, {site: 'cigi-campus'})` and `subscribe`. No programme has this site today, so the chosen lecture rule applies.
- **audio-system:** `profile` for the three rooms and `surface` for the walls.
- **surface-weather-layer:** `contribute` for `snowDepthM` on the cleared strips.
- **room-plates:** nothing, because it covers university rooms only. Use `Room.plate` for the auditorium and washroom doors.

Not installed today:

- **landmark-interior-standard:** `plan.json`, `interior.mjs check` and `build`, `prepare`, `portals` and `status`. Until it arrives, write the same plan file and load it with a small reader here.
- **lecture-hall-kit:** `describeHall` and `openHall`. Until then, use plain seats.
- **building-access-hours:** door state. Until then, use register hours and this item's schedule.

Do not list these three in `requires`, because one unknown name stops the whole session. `ctx.get` also throws for any feature missing from `requires`. When one arrives, its own work adds the name.

### Register correction

Edit the register's sources in `tools/things/landmark-register/`, rebuild `city.json` with `import.mjs` and run `city.test.mjs`, `operations.test.mjs` and `register.test.mjs` there. `npm test` does not run them.

- Set the block of the existing part to −4009933.
- Add a second part for block 67691611, five rack storeys, address 57 Erb Street West, kind `building`, with its warehouse door marked inferred.
- Replace the whole-floor public zones. Number 67 is public in the level 0 foyer and cloister and on the level 1 stair landing, conditional in the auditorium and staff elsewhere. Number 57 is staff, and conditional in the barrel hall on the open day.
- The running register already reads a `polygon` on a zone, but `city.mjs` writes only whole-floor zones. Extend it to write polygons for these two parts. Levels start at 0. Portal IDs must be unique within the place, and each part needs as many levels as storeys.
- `attach` cannot add zones, blocks or roles, so make these changes in the build.

### Existing code touched

- `tools/city-map.mjs`: add a map step after `galleryMap` that sets both outlines, removes the court hole, and sets five levels and 11.88 m on block 67691611. From milestone 5 it also sets `visit` and `publicLevels: 2` on block −4009933, and from milestone 7 `visit` on block 67691611. `eligible()` skips `visit` blocks, so set the flag after the city details are written, or the block loses its street number, front and style.
- `tools/city-access.mjs`: add the forecourt, lane, passage and court grades, next to `galleryGrade`.
- Rebuild with `npm run map`. It writes `campus.json` and the ground cover, which must match the new outlines. No other block may change.
- `src/buildings.ts`: add both blocks to the composed-exterior branch, next to `gallerySkin`, so the present extrusion is not drawn as well. Also add this item where `galleryPublic` chooses door height and door light.
- `src/layout.ts`: add door planning and the court's sunken floor, following `planGallery` and `galleryFloor`. Only doors planned here cut an opening in the collision outline.
- `src/levels.ts`: add the 0, 4.40 and 8.30 m stops to `stopHeight`.
- `src/interiors.ts`: add the two interiors to `buildInterior` and to the `glazed` list, which raises the reach from 42 and 32 m to 74 m on desktop and 60 m with touch.
- `src/site.ts`: add court furniture, following `gallerySite`.

Keep all generic facade code for the other blocks. These readers of the two blocks must still work: the map, physics, occlusion, street addresses, the phone network data that lists the campus, [suburban-office-buildings](suburban-office-buildings.md), which leaves out both blocks, and [in-game-web](in-game-web.md), which lists the campus under culture. Run the `city`, `city-gallery`, `city-perimeter`, `city-survey`, `terrain` and `rooms` tests in `tests/`, and the three landmark-register tests. Once the `visit` flags are set, `terrain` checks the ground under these buildings and `rooms` checks that every public floor has a walkable route out.

No wishlist item lists `cigi-campus` as a dependency today. `seagram-lofts-and-barrel-warehouse-park` can reuse this item's brick window and rack models.

## Coverage

The two buildings appear once each, modelled by hand. Every other office remains with the shared office generators.

- **Number 67:** 11 quad volumes from one facade kit, with 73 street modules: 22 north, 26 south and 25 west.
- **Number 57:** 70 warehouse windows (40 west, 30 east), 12 skylights of one model, 25 hall roof positions (22 pyramids, 3 caps) and 180 barrels in four variants.
- **Court:** 9 trees, using the present tree model until the tree items arrive, and 16 of 19 copper markers. The other three are reported as missing.
- **Public rooms:** the foyer, cloister, auditorium with 250 seats, level 1 landing and barrel hall, five in all.

The coverage report lists each volume, room and court feature with its evidence label and fails if one has no model.

## Art direction

**Shape and material.** Number 67 is calm and exact: long level lines, thin roof edges and deep shadow under the canopy. Number 57 is rough and warm: uneven brick, small arches and worn timber. The contrast must be clear from across Erb Street.

Each finish has its library parent in brackets.

- **Buff limestone** (concrete): honed panels 0.60 m high and 0.9 to 1.8 m long, tan and grey-violet, with faint fossil texture.
- **Court brick** (brick): pale grey-buff with thin joints.
- **Warehouse brick** (brick): yellow buff with 10 percent darker units, worn edges and 190 × 57 mm faces.
- **Museum brick** (brick): buff field with red-brown bands and base.
- **Fir and dark soffit** (wood): honey-coloured fir columns and narrow red-brown canopy boards.
- **Rack timber** (wood): orange-brown and checked, with bolted joints.
- **Blue trim and shutters** (metals): muted blue-grey paint, chalky on the shutters.
- **Roof metal** (metals): pale standing seams.
- **Rust panel** (metals): copper-brown with dark runs.
- **Pool stone** (pavers): black, near-mirror when wet.
- **Paving** (pavers): cream slabs with slate bands.

Use the library's shared textures where they fit. Limestone, warehouse brick, rack timber and roof metal need new texture sets. `registerFinish` cannot add to the library's fixed pack, so ship these four inside this item's GLB files. Wear follows the library's 20, 65 and 15 percent shares. Limestone stays clean except for faint runs below edges.

**Detail levels.** Near models have window reveals, sash bars, shutter hinges, louvres and barrel hoops. Middle models keep every reveal and arch outline. Distant models keep roof slopes, the tower opening, window rhythm, louvre tone and the pyramid grid. The [level-of-detail](level-of-detail.md) selector chooses by projected error and uses a reduced level only when that part's `proof` passes for the view, so every part must supply three levels and a proof. Its crowd figures cover two university courts only. No distance swap may be visible.

**Budget.** These are chosen ceilings with everything in view. Nothing here has been measured. Before milestone 1, the builder records triangles, draws and frame time at the poses of checks 2, 3, 18 and 21 in the unchanged game.

| Group | Triangles | Draws |
|---|---:|---:|
| 116 facade bays of three storeys (73 street and 43 court) at 900 | 104,400 | 10 |
| Pavilion | 24,000 | 10 |
| Bell tower | 14,000 | 8 |
| Warehouse shell and windows | 30,000 | 12 |
| Museum hall and south block | 22,000 | 10 |
| Court | 18,000 | 10 |
| **Exterior** | **212,400** | **60** |
| Foyer, cloister and auditorium | 120,000 | 90 |
| Barrel hall | 110,000 | 60 |
| Audience, event evenings only: 230 figures at 800 | 184,000 | 8 |
| **Interiors** | **414,000** | **158** |
| **Both** | **626,400** | **218** |

One shadow pass can repeat the exterior's 212,400 triangles and 60 draws. The interiors stay below the interior standard's ceiling of 448,000 triangles and 384 draws. Each authored bay must also meet the asset pipeline's `section` limit: 32,000 triangles and 16 draws near, 8,000 and 8 at middle distance, and 2,000 and 4 far away. Barrels use at most 500 triangles near: 180 × 500 = 90,000, which leaves 20,000 for racks and furniture. The four new texture sets have three 1,024-pixel maps each in BC7 or ASTC 4×4: a calculated 4 × 4.194384 = 16.78 MB. Allow 18 MB with small signs.

**References for finish.** Calibrate against the pipeline's `campus-bench` until it has an approved landmark model. Compare the warehouse with `south_facade-2_compressed.jpg`, street front with `tom-arban-3.jpg`, court with `tom-arban-2.jpg` and barrel hall with `Shopify_9976`. Do not ship photographs as textures or copy company logos.

## Milestones

```json
[
  {
    "title": "Site plan, corrected heights and simple forms for both buildings",
    "goal": "Fix the register and the wrong 29.44 m height, then replace both flat blocks with every volume, roof slope, door position and the sunken court, with solid collision, a court open to the lane, and safe loading. All doors stay locked. A checked plan file records the evidence for each part, and the capture adapter and test controls exist."
  },
  {
    "title": "CIGI street front, canopy and bell tower",
    "goal": "Finish the limestone and glass street elevations, timber canopy, glazed foyer front and open bell frame so the Erb Street view matches the photographs by day and at dusk."
  },
  {
    "title": "Barrel warehouse and museum exterior",
    "goal": "Finish the yellow brick warehouse with 70 arched windows, shutters and the cut railway corner, and the 1984 hall with banded brick, metal roofs and 25 roof positions."
  },
  {
    "title": "Courtyard, pool and Fleischner artwork",
    "goal": "Finish the sunken court with its ring bench, rust wall, steel column, 16 located copper markers, trees, planting and seasonal reflecting pool, with glass elevations around it."
  },
  {
    "title": "Foyer, cloister and visible office floors",
    "goal": "Open the glazed foyer, limestone stair, level 1 landing and ground-floor cloister in public hours, with closed staff doors and shallow furnished rooms visible through the remaining glass."
  },
  {
    "title": "Auditorium and public lectures",
    "goal": "Build the 250-seat hall and run the monthly lecture, from people gathering in the foyer to everyone leaving, with seats the player can take."
  },
  {
    "title": "Timber barrel hall and yearly open day",
    "goal": "Build the skylit rack hall with posts, rails, trusses and 180 barrels, visible through its glass doors every day and open to walk through on the September open day."
  },
  {
    "title": "Damage, weather, night and complete coverage",
    "goal": "Add damage to glass, stone, brick and timber with repairs, finish wet, snowy and night states and sound, then prove that every listed part is complete, within budget and free of visible detail changes."
  }
]
```

## Acceptance checks

None of these checks has been run. The poses were calculated from the site frame, the map data and the heights in `ground.bin`. Straight lines from the outdoor cameras to their targets cross only the intended building in the map data. Wires, signs and new trees were not tested.

**Common setup.** Use the capture harness, Ralph, Chrome, empty storage, 1,280 × 720, scale 1 and `?qa`. Unless stated, use Wednesday 7 October 2026 at 12:00 in Toronto, `Clear`, seed 303. Wait for `game`, `fonts`, `terrain`, `pose` and `cigi-campus/PART` for each part named. Hide traffic and passers-by through this item's `prepare` fixture unless the check needs them.

The case fields `when`, `sky` and `seed` set the time, weather and random numbers. `when` must end in 00 seconds, and the clock then moves 1/60 s per tick. A second time or date in one check is a second case, unless the check names `clock(instant)`. Replacing `Date.now` alone does not move the game clock. `sky` has no snow depth, so depth comes from `groundSnow`. An indoor case also gives `level`: 1 for the ground floor and 2 for the stair landing. A capture case is one page load, so steps that reload use an ordinary `?qa` page with the same storage.

A player pose is [east, south, yaw, pitch], with height set by the ground. A fixed camera is [east, height above base, south] with [yaw, pitch], a 56° vertical view and no link to player movement or aim. Heights use the −6.30 m base, so the harness field `at` takes height − 6.30 as its second value. Yaw 0 faces north, positive yaw turns left and positive pitch looks down.

1. **Milestone 1, plan data.** Run `node tools/things/cigi-campus/check.mjs --through 1`, which this milestone writes. It reports 2 buildings, 11 quad volumes, 9 trees and 16 of 19 markers, each with one evidence label. Block 67691611 has 5 levels and height 11.88 m. Block −4009933 has no hole, and a line from the lane at (25, 55) to the court at (−8, 55) crosses no wall. Both blocks keep their street numbers, 57 and 67, and no other block in `campus.json` has changed. The register returns two parts with the correct blocks. The tests named under Interfaces pass.
2. **Milestone 1, wide view.** Fixed camera [1240.802, 24.0, 633.087], angles [−2.209, 0.214]. From highest to lowest stand the tower (20.50 m), quad (13.28 m), warehouse ridge (11.88 m) and pavilion (9.70 m). The quad volumes, except the link behind the tower, and the open court can be told apart. Roof corners are within 1.0 m of the plan table.
3. **Milestone 1, player view.** Player pose [1303.840, 644.762, −3.048, −0.153], on the sidewalk north of Erb Street. The canopy is left of the tower, and neither overlaps the road or the drop-off loop. In separate cases, start 3 m from each quad volume with an outside wall at ground level, at the poses `check.mjs` prints, and hold forward for 240 ticks. The player stops at the wall. Then walk from the lane at u 27.0, v 55.0 (pose [1356.659, 715.101, 2.112, 0]) through the bollards into the court without jumping.
4. **Milestone 1, edge.** Set `failAsset` for the warehouse model in the case's fixtures, before the site loads. A plain building 11.88 m high appears with one warning, and the rest of the game keeps running. Call `release` for the asset, move the player beyond 100 m and return. One warehouse is present, with no second copy and no 29.44 m block.
5. **Milestone 2, player view.** Use the pose of check 3, then a second case at 17:30. The soffit is timber with real depth, and the glass front stands 7.9 m behind the roof edge. Walk to 8 m from the plinth: "67" can be read. At 17:30 a lit foyer shows through the glass, as a shallow room image until milestone 5. Beside `tom-arban-3.jpg`, the tower's glass stops at 12.6 m, and two bells are visible in the open frame.
6. **Milestone 2, wide view.** Use check 2's camera. The north front has 22 modules, and no two neighbouring modules have the same window offset. Stone, glass, metal edge and soffit are four clearly different materials.
7. **Milestone 2, edge.** Set `Rain` and run 36,000 ticks, which is 10 minutes. In the surface weather layer's `sample`, the paving below the canopy, from v −2.9 to 5.0, stays dry except within 0.5 m of its edge, and the open drop-off loop at v −6 is wet. Nothing drips through the soffit.
8. **Milestone 3, player view.** Player pose [1286.563, 681.997, −1.085, −0.076]. The north part of the west gable, to about v −1.8, shows four columns and five rows of arched windows with blue-grey shutters, as in `south_facade-2_compressed.jpg`. The pavilion hides the rest. Then use [1322.126, 662.354, −1.950, −0.219], in the lane 3.8 m from the gable. Bricks have recessed joints, and each window has a real reveal and arch. `parts()` counts 40 west and 30 east windows. A reviewer compares the north wall with a current street photograph and records whether it has windows.
9. **Milestone 3, wide view.** Fixed camera [1416.668, 26.0, 702.342], angles [1.227, 0.274]. The hall shows pale metal roofs around a green centre with 22 glass pyramids and 3 caps. Brick bands, blue trim and the low south block are visible.
10. **Milestone 3, edge.** Player pose [1349.795, 638.706, 3.093, −0.258], 5.3 m from the middle of the cut and clear of the railway line. Walk along the slanted wall, which is 7.1 m long. The player slides past without catching on a hidden square corner.
11. **Milestone 4, player view.** Player pose [1287.731, 728.558, −1.119, −0.071]. The ring bench, slab path and rust wall appear in front of the louvred pavilion, as in the project manager's photograph. Press E at the ring bench. The player sits with feet on the ground at a seat height of 0.45 m.
12. **Milestone 4, wide view.** Fixed camera [1328.641, 8.0, 735.456], angles [1.176, 0.177]. The ring is 11.8 m wide, the knee wall is 19.9 m long and all nine trees stand within 0.6 m of their listed positions. No tree blocks the slab path.
13. **Milestone 4, edge.** Player pose [1307.046, 702.468, 1.891, 0.097]. Run three cases. On 7 October 2026 the pool reflects the north wing. On 15 November 2026 the pool is dry black stone with no reflection plane. On Friday 15 January 2027 at 09:00, use `Snow` and `groundSnow(0.10)`, because the sky alone adds only about 0.05 m in 10 minutes. `sample` returns 0.10 m within 0.01 m at all 16 markers and 0 m on the steps and slab path.
14. **Milestone 5, player view.** Player pose [1307.580, 689.776, −2.564, −0.050] on floor 0. The foyer runs south with glass and louvres on the right, stone on the left, long tables and the limestone stair. Walk to the stair, climb it and return. There are 26 risers, and the feet do not sink or jump.
15. **Milestone 5, wide view.** Fixed camera [1327.075, 6.0, 715.976], angles [0.646, 0.162], at the head of the stair. The view reaches Erb Street through the north glass. The court is visible through the west glass, as in the 2012 photograph.
16. **Milestone 5, edge.** Start in the link at [1303.729, 696.177, 2.112, 0], level 1, at 15:59:00. At tick 3,600 the clock reads 16:00:00 and the outer doors lock. The player can still walk out through the main door. Outside, E on the door gives one rattle and the notice "Locked". In a second case, stay inside from 16:14:00. The closing caption appears once at 16:15, and no resident is trapped. The level 1 office door and, in this milestone, the auditorium doors never open for the player.
17. **Milestone 6, player view.** Set Thursday 1 October 2026 at 18:30, the first Thursday. Use pose [1306.810, 691.406, −2.398, −0.080]. People enter and gather. With seed 303 the audience is 90 + (303 + 2026 × 12 + 10) mod 141 = 90 + 24,625 mod 141 = 90 + 91 = 181 people. After 108,000 ticks the clock reads 19:00 and all 181 are seated. At most 12 are ordinary residents. E next to one of the other figures starts no conversation. At 18:30 the register still reads closed, while `state(instant)` returns `event` and the main door opens.
18. **Milestone 6, wide view.** Fixed camera [1332.844, 4.2, 706.554], angles [0.542, 0.205], at 19:15. The camera looks north to the stage over ten climbing rows of 25. Both aisles are clear and no two people share a seat. `seats('auditorium')` returns 250 seats, 181 of them held.
19. **Milestone 6, edge.** On 1 October at 20:00, sit in a free seat in row 1 and call `clock` for 21:05. The audience is gone, the player can stand and the exit opens. In a second case, sit during the lecture and reload the page. The player is at the game's normal start and holds no seat in `seats('auditorium')`. In a third case, call `audience(250)`. Every seat is held, and E beside one does not sit the player down. On Thursday 8 October at 19:15 there is no lecture and the auditorium is locked.
20. **Milestone 7, player view.** Set Saturday 19 September 2026 at 12:00, the third Saturday. Use pose [1335.591, 664.174, −0.762, −0.179] in the barrel hall. Timber posts rise from a brick floor through five rack levels to the skylights, and sun falls on the racks. The view agrees with `Shopify_9976` without its screen or company name.
21. **Milestone 7, wide view.** Fixed camera [1336.227, 7.5, 666.008], angles [−0.462, 0.338]. The four trusses cross above the open middle. `parts()` counts 180 barrels. Each barrel rests on two rails with no gap over 0.01 m and none passes through a post.
22. **Milestone 7, edge.** On Wednesday 7 October stand in the lane at [1319.376, 657.006, −2.558, −0.058], walk to the canopy and face the door at v −2.15. The rack hall is visible with real depth, but the door is locked. The paving meets the sill with no step. In a second case, on 19 September 2026 at 15:59, stand inside at the pose of check 20. After 16:00 the door is locked from outside and the player can still leave.
23. **Milestone 8, player view of damage.** Beside the court at [1314.380, 711.360, −1.029, 0], use `contact` to put 60 DP on the ground-floor foyer pane 2.3 m ahead. The pane breaks, and a player walking forward still stops at the wall line. Put 60 DP on the limestone. It loses 15 CP and is marked. Throw a food item at a whole pane. It bounces off and the pane stays at 100 CP. Put 1 DP on a bell, and it sounds once for no more than 6 s. Call `clock` for one day later, and the opening has a board, which is still there after a reload. Call `clock` for five days after the break, and it has new glass.
24. **Milestone 8, vehicle edge.** Use a fixture that places the 1,480 kg sedan at [1385.292, 708.379], yaw 0.542, in the loading yard and sends it at 8 m/s into the south wall of the museum block, 13.8 m ahead. The car stops at the wall, its front deforms, and the brick is marked and loses 8 or 9 CP. Then place the sedan in the lane at [1355.116, 716.029], yaw 2.112, and drive at the passage. The bollards stop it, and it cannot enter the court.
25. **Milestone 8, wide night view.** Use check 2's camera at 20:00. The cloister glows amber, no more than 30 percent of the upper rooms are lit and the bell frame is dark. Repeat with `Rain`. Reflections show only the lit glass.
26. **Milestone 8, matching detail.** Freeze the scene at checks 3, 8, 9, 11, 14 and 20. Capture `detail('full')` and `detail('auto')` in the same moment. Repeat check 14 at check 17's time with the audience present. Pixel coverage is identical and no colour channel differs by more than 1 of 255. Walk from 100 m to 5 m along Erb Street from the west. No part pops or changes outline.
27. **Milestone 8, performance.** At the poses of checks 2, 3, 18 and 21, measure outside the recorder. Take three runs of 30 s after 10 s of warm-up, in this build and in the build recorded before milestone 1. The item adds no more than 626,400 triangles and 218 draws before shadows, 212,400 triangles and 60 draws in shadows, and 18 MB of its own textures. Check 18 includes 181 people. It adds no more than 1.5 ms to the 95th percentile frame time, 9 percent of a 16.7 ms frame. Interior preparation uses no more than 4 ms in any frame. Both limits are chosen, not measured. If the present one-step room build takes longer, split it over several frames. The game stays inside every performance-budget ceiling.
28. **Milestone 8, coverage and restart.** The report lists 11 quad volumes, 73 street modules, 70 warehouse windows, 25 hall roof positions, 12 skylights, 180 barrels, 250 seats and 5 public rooms, with no part missing except the 3 markers without a location. Start and stop the feature ten times, twice in the middle of loading. Counts of meshes, colliders, sounds and textures return to their first values.

## Out of scope

- The two barrelhouse condominiums and Barrel Warehouse Park on Father David Bauer Drive: `seagram-lofts-and-barrel-warehouse-park`.
- The cask building at 83 Erb Street West and its restaurant, the Clay and Glass Gallery, Knox Presbyterian Church and the Visitor Information Centre, which have their own items.
- The café inside CIGI, because no source shows where it is. It belongs to cafe-and-bakery-interiors.
- Teaching timetables, research staff, private offices and the interior of the museum hall, because no public source shows them.
- The great pyramid of barrels in a 2009 photograph, because the quad has replaced it.
- The former museum's exhibits and any previous tenant's branding.
- Erb and Caroline Streets, their signals, the ION track and the parking lots.
- Opening walls, falling floors and loose rubble: building-destruction-layers and breakage-and-debris.
