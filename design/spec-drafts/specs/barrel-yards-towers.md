# Barrel Yards towers

## Summary

This item draws the six residential towers of The Barrel Yards as real buildings: The Onyx North and South, The Cooperage North and South, The Staves and The Bevel. It also draws the two podiums that join the paired towers, with the outdoor pool between the Onyx towers and the live/work doors on Father David Bauer Drive. Each tower gets its own stepped top, balcony pattern, cladding and window bays, taken from photographs and planning records. The towers must read correctly from three distances: from a balcony or the central park, from the Silver Lake shore in Waterloo Park, and from the fast-travel flight. The work replaces the shared `onyx` and `cooperage` drawing for these eight map records only. Apartments, pool swimming and the neighbouring hotel belong to other items, and this spec names the hooks they use.

## References

All web pages were read on 24 December 2026. Photographs were studied as still images. Sizes read from a photograph are estimates and are labelled so.

* [GSP Group, Planning Justification Report for Stages 3 and 4, March 2025](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/3217/5009/4898/Planning_Justification_Report_Stage_3_and_4_FINAL.pdf). It lists two 22-storey buildings with 490 units and live/work units along Father David Bauer Drive, two 25-storey buildings with 368 units, a 21-storey building with 236 units and a 19-storey building with 216 units. It calls both link podiums two-storey. Take the stage list, unit totals, the podium uses and the two-storey parking structures behind The Staves and The Bevel.
* [Urban Design Brief, 14 March 2025](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/1317/5009/5975/Urban_Design_Brief_-_FINAL_UDB_Stages_3_and_4_Mar_14_2025_1_1.pdf). It gives 21 storeys for the Cooperage pair and for The Staves, and 19 for The Bevel. Take it as evidence of the disagreement in storey counts.
* [Tallest buildings in Waterloo Region, Wikipedia](https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_the_Waterloo_Regional_Municipality). It gives 85.7 m and 25 floors for both Onyx towers and 75.6 m and 22 floors for both Cooperage towers. Take the overall heights.
* [SkyscraperPage, The Cooperage North](https://skyscraperpage.com/cities/?buildingID=47897), [The Cooperage South](https://skyscraperpage.com/cities/?buildingID=47898) and [The Staves](https://skyscraperpage.com/cities/?buildingID=134274). They give 222, 241 and 236 units, completion in 2014, 2017 and 2021, Turner Fleischer Architects as the designer, and 248 ft to the roof for the Cooperage towers. The Staves is listed with 21 floors. Take the unit counts.
* [Turner Fleischer project page](https://www.turnerfleischer.com/project/the-barrel-yards), with two aerial photographs, `DJI_0298` and `DJI_0322`. The second shows the Cooperage towers from Father David Bauer Drive: stepped upper storeys, dark metal mansard caps, a three-row podium with stoops, The Staves behind and an Onyx tower to the right. Take the silhouettes, the step positions and the podium.
* [GSP Group project page](https://www.gspgroup.ca/work/the-barrel-yards/), with an aerial photograph from the park side taken before The Bevel was built. Take the pool deck and the box-shaped Onyx crowns.
* [The Onyx, operator page](https://www.barrelyards.com/residential/barrel-yards-the-onyx). It gives 23 and 29 Barrel Yards Boulevard and a pool. Its photograph `16-29_exterior` shows a Cooperage tower, an Onyx tower and the barrel-head entry signs. Its `Onyx_Pool_1` photograph shows the pool, black deck fence, slab balconies and a 1.4 m depth mark.
* [The Cooperage, operator page](https://www.barrelyards.com/residential/barrel-yards-the-cooperage). It gives 16 and 20 Barrel Yards Boulevard and shows a roof terrace with stone-pattern pavers and a glass guard on dark posts.
* [The Staves, operator page](https://www.barrelyards.com/residential/barrel-yards-the-staves). It gives 17 Barrel Yards Boulevard. The rendering `R4Exterior7` is a nearly square front view. It shows 21 rows of windows, a glazed box on the roof, five balcony stacks and two tall curtain glass panels. A bedroom photograph shows a window with two upper panes and a lower opening light. Take the bay widths and window layout.
* [The Bevel, operator page](https://www.barrelyards.com/residential/the-bevel). It gives 12 Merchant Avenue and suites of 708 to 756 sq ft. The rendering `Exterior_Day_Final` and terrace photographs show the pale walls, two curtain glass panels, a dark pergola and an orange wall on the roof.
* [Stonerise Construction project list](http://stoneriseconstruction.com/project/), read as saved page text. It gives The Bevel 18 storeys and 216 suites, The Staves 22 storeys and 236 suites, and The Onyx South 26 storeys and 177 suites on a two-floor podium of 22,000 sq ft.
* [SLR pedestrian wind assessment, 27 February 2025](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/7917/5008/9656/Wind_Assessment_-_250227_BarrelYards_PedWindAssess_SLR241.030613_Rev0.pdf). It reports wind safety exceptions near the northeast corner of The Cooperage and the northwest corner of The Onyx. Take these two places as a hook for the wind field.
* [UrbanToronto, December 2025](https://urbantoronto.ca/news/2025/12/barrel-yards-adding-rental-towers-uptown-waterloo.60074). It describes proposed towers of 19, 32 and 32 storeys for the empty stages. They are proposals, so they are not drawn.
* [OpenStreetMap way 740014902](https://www.openstreetmap.org/way/740014902), [740014905](https://www.openstreetmap.org/way/740014905) and [990647552](https://www.openstreetmap.org/way/990647552) are the wishlist's own references. The game's copies are in [campus.json](../../public/assets/campus.json), dated 13 December 2026.
* The project's [landmark register](landmark-register.md), [asset pipeline](asset-pipeline.md), [material library](material-library.md), [level of detail](level-of-detail.md) and [podium and condo towers](podium-condo-towers.md) specs set the shared rules used here. The last one leaves these six towers to this item.

## Player experience

In the good version, a player on the Silver Lake shore looks south and names the buildings at once. Two pale towers with dark sloping caps stand in front, joined by a low row of doors. Two taller, darker, square-topped towers stand to their right. The Bevel shows in the gap between the pale pair. Walking closer adds balcony slabs, glass guards, window frames and stone piers without any jump. In the central park the towers close in on all sides. At night separate homes light up, and the sloping caps stay dark. From the flight, the player looks down on four different roofs, a blue pool in summer and a covered pool in winter.

In the bad version, all six towers are the same box with stripes and flat tops. Balconies cut through the podium roof. A front door hangs above or sinks below the road. A tower vanishes for one frame while the near model loads.

## Behaviour and numbers

### Storey counts

The sources disagree, so the levels are counted by what is drawn. This table is the decision for each building.

| Building | Map record | Wishlist | Other counts found | Drawn |
|---|---:|---:|---|---|
| The Onyx North, 740014902 | 25 | 25 | 25 in planning records, 26 from the builder | 25 storeys and a roof crown |
| The Onyx South, 740014903 | 25 | 25 | 25 in planning records, 26 from the builder | 25 storeys and a roof crown |
| The Cooperage North, 740014905 | 22 | 22 | 22 in the planning report, 21 in the design brief | 22 storeys and a mansard cap |
| The Cooperage South, 308512469 | 22 | 22 | 22 in the planning report, 21 in the design brief | 22 storeys and a mansard cap |
| The Staves, 990647552 | 22 | 23 | 21 in planning records, 22 from the builder, 23 in the landmark register | 2 lower levels, 20 storeys and a roof lounge |
| The Bevel, 1289437892 | 18 | 14 | 19 in planning records, 18 from the builder | 18 storeys and a roof lounge |

The Staves counts follow from the ground. The map base is −7.08 m, but the finished ground at its front door is −1.07 m. Two 3.10 m levels are therefore below the front ground and show only toward the low west corner. Storey 1 has its floor at −7.08 + 2 × 3.1014 = −0.88 m. The 22 map levels are 2 lower levels and 20 storeys. The lounge makes 23, the register's count, and 20 storeys with the lounge make the 21 in planning records. The rendering shows 21 rows, one more than is drawn, so list that as a conflict. This explanation is inferred from the levels, not stated by a source. In this spec, Staves storey numbers start above the two lower levels.

No source found supports 14 storeys for The Bevel. Draw 18, record the wishlist value as a conflict and do not shorten the building. The 19 in planning records fits 18 storeys and the lounge. That is also inferred.

### Heights

Every height is measured from the map record's `base`. The storey height is the map height divided by the map levels, except at The Onyx North.

| Building | Base m | Storey m | Main roof above base m | Main roof elevation m | Crown or lounge height m | Highest elevation m |
|---|---:|---:|---:|---:|---:|---:|
| The Onyx North | −3.20 | 3.0940 | 77.35 | 74.15 | 8.35 | 82.50 |
| The Onyx South | −2.85 | 3.0940 | 77.35 | 74.50 | 8.35 | 82.85 |
| The Cooperage North | −2.70 | 3.0909 | 68.00 | 65.30 | 7.60 | 72.90 |
| The Cooperage South | −4.95 | 3.1014 | 68.23 | 63.28 | 7.37 | 70.65 |
| The Staves | −7.08 | 3.1014 | 68.23 | 61.15 | 7.00 | 68.15 |
| The Bevel | −5.07 | 3.1150 | 56.07 | 51.00 | 4.60 | 55.60 |

The map gives The Onyx North 82.35 m and The Onyx South 77.35 m, although both have 25 storeys and the same published height of 85.7 m. The best reading is that the South record stops at the main roof and the North record includes part of the crown. Use 77.35 m for both main roofs and 85.70 m for both crowns, so the crown is 85.70 − 77.35 = 8.35 m high. Keep 82.35 m in the audit as a conflict.

The Cooperage crowns end at the published 75.60 m, so they are 75.60 − 68.00 = 7.60 m and 75.60 − 68.23 = 7.37 m high. The Staves lounge is 7.00 m high, scaled from the rendering, where the box is 65 pixels high and a storey is 28.7 pixels. The estimate is 65 / 28.7 × 3.10 = 7.02 m, rounded to 7.00 m. The Bevel lounge is 4.60 m high. That value is chosen because its terrace photograph shows one tall room with a deep roof edge.

### Outlines and steps

Join neighbouring edges first when the middle vertex lies within 0.10 m of the line between its neighbours. This removes one vertex on the west side of The Cooperage North, where the edges of 25.86 and 23.83 m become one of 49.69 m. It also removes one on The Onyx South, where 6.46 and 31.32 m become 37.78 m. The other towers keep every vertex. The 0.10 m limit is chosen to be larger than map rounding and smaller than the shortest real notch, which is 1.79 m.

The long axis follows the longest joined edge. An upper plate is the outline cut by four lines. Two of them cross the long axis at the `end` distance from its extremes. The other two run along it at the `side` distance. This rule keeps the notches of The Onyx North and cannot create a crossing outline.

| Building | Full outline | First step | Second step | Crown or lounge |
|---|---|---|---|---|
| The Onyx North | 1–22, 942.0 m² | 23–25, end 2.00, 838.6 m² | none | end 6.00, side 6.00, 390.6 m² |
| The Onyx South | 1–22, 1,384.1 m² | 23–25, end 2.00, 1,241.6 m² | none | end 9.00, side 9.00, 371.0 m² |
| The Cooperage North | 1–17, 1,638.9 m² | 18–20, end 2.40, 1,482.9 m² | 21–22, end 4.80, side 1.80, 1,181.4 m² | end 8.40, side 5.40, 732.3 m² |
| The Cooperage South | 1–17, 1,669.9 m² | 18–20, end 2.40, 1,523.3 m² | 21–22, end 4.80, side 1.80, 1,227.0 m² | end 8.40, side 5.40, 769.1 m² |
| The Staves | lower levels and 1–17, 1,334.6 m² | 18–20, end 4.30, 1,116.9 m² | none | end 16.30, side 4.00, 346.3 m² |
| The Bevel | 1–16, 1,779.3 m² | 17–18, end 3.00, 1,633.6 m² | none | end 20.00, side 5.00, 459.9 m² |

A Node script computed these areas from the map outlines. The step positions are estimated from the photographs and may be wrong by one storey. The Staves distances are scaled from its rendering. The other step distances are chosen to match the visible proportions. Each step leaves an open terrace on the roof below it.

The Onyx crown is a flat-topped box of louvred panel. The Staves and Bevel lounges are glazed boxes under a flat roof that overhangs 0.60 m, a chosen size. The Cooperage cap has a vertical band 4.50 m high, then a dark metal slope that rises to the top at 60 degrees from horizontal. The slope is 3.10 m high on the North tower and 2.87 m on the South, so it moves inward 3.10 / tan 60° = 1.79 m and 1.66 m. Both band height and angle are chosen from the look of `DJI_0322`. At 60 degrees the two slopes never meet, because the crown is far wider than 2 × 1.79 = 3.58 m.

### Ground contact

The ground around each tower is not level. Read it from `plan.terrain`, never from the raw grid. The `Plan` constructor in [layout](../../src/layout.ts) grades the land around Merchant Avenue from `merchantGrade`, because the raw grid still holds a 2018 excavation. At the front doors the raw grid is 2.55 m too low at The Staves and 4.02 m too low at The Bevel. Finished corner heights run from −7.06 to −1.44 m at The Staves and from −3.44 to −2.10 m at The Bevel, but the ground beside The Bevel's rear wall falls to −7.39 m. Extend every outer wall to 0.30 m below the lowest finished ground along that wall. The 0.30 m is chosen to hide the joint. Never move a floor to follow the slope.

Each lobby door stands at the map's `city.front` point, projected onto the nearest wall. All six points are within 0.01 m of a wall, and `lobbyOpening` in [city-entries](../../src/city-entries.ts) already draws a door at each of them on finished ground. The threshold is that ground.

| Building | Ground at front m | Nearest floor m | Entry |
|---|---:|---:|---|
| The Onyx North | −3.40 | −3.20, storey 1 | blend |
| The Onyx South | −2.86 | −2.85, storey 1 | blend |
| The Cooperage North | −2.63 | −2.70, storey 1 | blend |
| The Cooperage South | −5.03 | −4.95, storey 1 | blend |
| The Staves | −1.07 | −0.88, storey 1 | blend |
| The Bevel | −0.96 | −1.96, storey 2 | steps and ramp inside |

If the floor is within 0.25 m, blend the outside paving over 3.00 m, which is no steeper than 1:12. For a larger difference, build risers of at most 0.15 m with 0.30 m treads and a 1:12 ramp. These values are chosen from common practice.

The Bevel's lobby is therefore on storey 2. A landing 1.50 m deep stands at −0.96 m inside the door. Seven risers of 1.00 / 7 = 0.143 m and a 12.00 m ramp along the front wall lead down to −1.96 m. Leave out the slab of storey 3 above the landing, steps and ramp, to a chosen depth of 6.00 m. With that slab the headroom over the landing would be only 1.16 − 0.18 + 0.96 = 1.94 m.

Omit an opening when finished ground or an adjoining roof covers any part of it. Fill it with the wall's stone. This rule is chosen. The two lower levels of The Staves are plain stone with no windows, also chosen.

### Façade strips

Divide each joined edge into strips. A face of 12.00 m or more uses the pattern below, listed from the face's end to its centre and then mirrored. The centre strip is drawn once at twice its listed width. Multiply all strip widths by the edge length divided by the pattern's full length.

The letters mean the following. `C` is a corner balcony strip. `P` is precast wall with separate windows. `G` is a dark glazed band. `B` is a balcony strip.

| Pattern | Strips and widths m | Full length m |
|---|---|---:|
| Onyx, two longest faces | C 3.60, P 5.40, B 3.20, centre G 6.125 | 36.65 |
| Onyx, other faces | C 3.60, P 5.40, P 3.20, centre G 6.125 | 36.65 |
| Cooperage, two longest faces | C 4.60, G 4.00, P 5.00, B 3.20, P 4.24, centre B 3.80 | 49.68 |
| Cooperage, other faces | C 4.60, P 4.00, G 3.10, centre B 4.80 | 33.00 |
| Staves, two longest faces | C 5.00, G 2.10, P 8.10, B 3.80, P 3.10, centre B 4.035 | 52.27 |
| Bevel, two longest faces | C 5.00, G 2.00, P 8.50, B 3.80, P 7.66, centre B 6.80 | 67.52 |
| Staves and Bevel, other faces | C 2.40, P 5.20, G 2.10, centre P 3.065 | 25.53 |

The Staves widths are scaled from its rendering. The Cooperage pattern follows the order of bays in `16-29_exterior`. The widths for the other buildings are chosen to fit their photographs. The rear faces were not visible in enough detail, so they repeat the front pattern. That is an assumption.

A face from 1.90 m to less than 12.00 m is one `G` strip with `floor((e − 0.40) / 1.50)` modules. A face shorter than 1.90 m is solid precast. A corner has a corner balcony only when both of its faces are at least 12.00 m long. At any other corner, the `C` strip becomes `P`.

Window counts use these rules, where `w` is the scaled strip width.

* `P` has `max(1, floor(w / 3.60))` windows, evenly spaced. Each is 2.00 m wide and 1.80 m high with its sill 0.75 m above the floor.
* `G` has `floor((w − 0.10) / 1.50)` modules, each 1.50 m wide, with dark panel at the slab.
* `B` has one patio door and `floor((w − 2.21) / 1.50)` modules, never fewer than 0. The door opening is 1.80975 × 2.0193 m, the size that `exterior-door-family` accepts.
* `C` has one patio door on one of the two longest faces and the same module count as `B` there. On its other face it is solid wall behind the slab.

The windows of a `P` strip follow the Staves bedroom photograph. Two upper panes stand over a 0.50 m high opening light, which tilts out at the bottom by at most 0.10 m. The sizes are estimates from that photograph, and the opening limit is chosen for safety.

These counts were computed by script for one typical storey. That is a full-outline storey clear of the ground and of every adjoining roof, such as storey 10. Curtain glass is not counted.

| Building | Windows and modules per storey | Balcony slabs per storey |
|---|---:|---:|
| The Onyx North | 48 | 6 |
| The Onyx South | 48 | 8 |
| The Cooperage North | 44 | 12 |
| The Cooperage South | 47 | 12 |
| The Staves | 40 | 10 |
| The Bevel | 52 | 10 |

For The Cooperage North, the faces give 13 + 13 + 10 + 8 = 44. The two short faces differ because their `G` strips are 3.102 and 3.095 m wide, either side of the 3.10 m limit for a second module.

Curtain glass replaces the `P` strip next to the `G` strip on the two longest faces of The Staves at storeys 16–20 and of The Bevel at storeys 12–16. It uses a grid of 1.50 m wide modules with a 1.00 m high opaque light at each floor. The storeys are read from the renderings.

### Balconies

A balcony slab is 0.18 m thick and projects 1.50 m from the wall. Its top is 0.02 m below the floor inside. The projection is chosen to agree with the podium tower item, because no drawing gives it. A corner slab wraps both faces. A `B` slab spans its strip. The centre slabs of The Staves and The Bevel have one divider at the middle, 1.80 m high and 0.04 m thick, because the renderings show two homes there.

Guards are 1.07 m high. Panels of clear laminated glass, 0.012 m thick and at most 1.50 m wide, stand between dark metal posts below a 0.05 m rail. No gap may pass a 0.10 m sphere. The posts are visible in the Cooperage terrace photograph. The Onyx guards have the same shape.

Balconies begin at storey 3. The photographs show storeys 1 and 2 behind the stone base, so those storeys have a window guard and no slab. No corner balcony exists above the first step. The `B` strips continue above the first step but stop at the second step. Above the first step on the Onyx towers there are none, because the photographs show plain dark walls there.

Omit a slab when any part of its underside is less than 2.50 m above an adjoining roof or finished ground. The home then gets a window guard. The limit is chosen to clear a standing person. The underside is 0.02 + 0.18 = 0.20 m below the floor. The Onyx podium roof is at 4.30 m, so a floor must be at least 4.30 + 2.50 + 0.20 = 7.00 m. Storey 4 of The Onyx North is at −3.20 + 3 × 3.094 = 6.08 m and fails. Storey 5 is at 9.18 m and passes. The South tower also passes from storey 5.

The Cooperage podium roof is at 7.95 m, so the limit is 10.65 m. The North tower passes from storey 6 at 12.75 m and the South tower from storey 7 at 13.66 m.

A flat parking structure with its roof at 1.61 m touches the whole rear wall of The Bevel. Storey 4 has its floor at 4.28 m, so the clearance is 4.28 − 0.20 − 1.61 = 2.47 m and fails. Storeys 3 and 4 therefore lose five slabs each on that side. Storey 3 also loses its three front slabs, which would be about 1.9 m above the ground. The parking roof behind The Staves slopes up from −1.63 m at the wall and removes none.

The totals follow.

| Building | Arithmetic | Slabs |
|---|---|---:|
| The Onyx North | 20 × 6 − 2 × 3 | 114 |
| The Onyx South | 20 × 8 − 2 × 3 | 154 |
| The Cooperage North | 15 × 12 + 3 × 8 − 3 × 2 | 198 |
| The Cooperage South | 15 × 12 + 3 × 8 − 4 × 2 | 196 |
| The Staves | 15 × 10 + 3 × 6 | 168 |
| The Bevel | 14 × 10 + 2 × 6 − 2 × 5 − 3 | 139 |

The site total is 969 slabs.

### Podiums, pool and terraces

The Onyx podium, 301721570, has two storeys of 7.36 / 2 = 3.68 m. The map says 3 levels, but the planning report, the builder and the photographs agree on two. Its roof is a pool deck.

The pool is 12.00 × 4.50 m, with its centre at (908.13, 610.38) and its long side along the podium's 41.82 m edge. A script confirmed that all four corners lie inside the podium. The podium is about 11.9 m wide there, so the deck is about 3.7 m wide on both sides. The water is 1.40 m deep at the deep end, as marked in the photograph, and 1.00 m at the shallow end, which is chosen. The other dimensions are estimates. Four steps and one steel handrail lead into the shallow end.

A black metal fence 1.50 m high surrounds the deck. The pool has water from 1 June to 15 September and a taut grey cover for the rest of the year. The dates and fence height are chosen. The deck has twelve chairs in summer and none under the cover season, also chosen.

The Cooperage podium, 301721571, keeps the map's three levels of 11.37 / 3 = 3.79 m, because the photograph shows three rows of openings. The planning report's two storeys go into the audit. This podium can already be entered. Its `visit` flag gives it one 2.85 m wide door at (1044.37, 582.26), the middle of its 37.20 m northeast face, and [interiors](../../src/interiors.ts) loads rooms behind it. Keep that door, its floor at −3.42 m and its rooms. Put a 3.60 m lobby bay around it, with three live/work homes on each side, each 5.60 m wide, so 3.60 + 6 × 5.60 = 37.20 m. Each home has a closed door, a stoop of four 0.15 m risers and a tall two-storey window bay. Its door sill is 0.60 m above the finished ground at the middle of its own bay. The homes have no rooms behind their doors yet. The number six is read from the photograph and is an estimate, and the bay widths are chosen.

The Cooperage terraces, the Staves terrace and the Bevel terrace use the open roof around the crown or lounge. Each has pavers, a 1.07 m glass guard set 0.30 m inside the roof edge, planters 0.60 m high and one door. Planters stay 1.20 m from a guard so nobody can climb from one. The Bevel terrace also has a dark metal pergola, 6.00 × 3.60 m and 2.70 m high, and three orange wall panels on its lounge. The colour and pergola come from the photograph, and their sizes are chosen.

### Entry signs

Two signs stand where Barrel Yards Boulevard meets Father David Bauer Drive, at (958.7, 554.1) on the east side and (934.5, 547.5) on the west side. These points are chosen from the map. The east point is 2.2 m from the nearest path and the west point 2.9 m, and roads and trees are farther away. Each is a pair of wooden barrel heads, 1.50 m across, inside a black mesh frame 2.00 m high. The west sign shows the project name. The east sign shows "16-29 Barrel Yards Blvd." and "6-12 Merchant Ave.", as photographed. The frame must stay inside a 1.50 m radius.

### Homes and lights

Spread the known unit count over the residential storeys by plate area. Put remainders on the lowest storeys. The counts are 191 for The Onyx North, 177 for The Onyx South, 222 and 241 for the Cooperage pair, 236 for The Staves and 216 for The Bevel, or 1,283 in all. The North figure is 368 − 177 = 191 and is inferred. The planning report gives the Cooperage pair 490 with the live/work homes, while 222 + 241 = 463. Record the difference of 27 and do not invent homes for it.

Each home slot lists its windows, patio door and balcony. The slots start at storey 2 because storey 1 holds the lobby and shared rooms. At The Bevel they start at storey 3, because its lobby is on storey 2.

## States and edge cases

Each building moves through `planned`, `staged`, `ready`, `active` and `released`. The old drawing stays until the new walls, roof, collision and, for a tower, skyline part are all ready. The podiums have no skyline part, because `CitySkyline` accepts only `city` records at least 12 m high. One step then swaps them. If a part fails, the building keeps its last complete version. There is never a frame with two towers or none.

The feature's `setup` must not throw or wait for a file, because a setup error stops the whole feature host and the map. It registers the service, starts loading and returns. An error thrown in its update releases the item and everything that requires it, so the update must catch load and stage errors and report them as `failed`.

A pair of towers and its podium form one group, so they swap together. The groups are Onyx with three records, Cooperage with three, Staves with one and Bevel with one.

* **Late or cancelled loads.** Every stage carries a generation number. If the player leaves, abort the load. Drop a result from an older generation and free its memory.
* **Missing or damaged file.** Keep the current building, send one `failed` event with the file name and retry on the next visit. Stop after three attempts in one session, a chosen limit.
* **Restart.** A reload rebuilds the plan from the map and registers. Only guard damage and open windows persist, and their owners save them.
* **Changed map data.** A new outline creates a new plan revision. If the building no longer passes the checks, keep the old drawing and report the record.
* **Missing record.** If one member of a group is missing from the map, stage nothing in that group.
* **Rebuild by distance.** `Architecture` builds within 440 m, releases beyond 485 m and changes detail near 114 and 137 m. Each rebuild must ask the adopted set again, so the old drawing cannot return.
* **Season.** The pool state is read from the game date on load and when the date changes. It changes only when no camera shows the deck, or at once after a load.

A guard has the states `intact`, `cracked` and `missing`. It is registered with damage-model as two parts of 100 points, a pane and an interlayer. Losing the pane gives `cracked`, which is still solid. Losing the interlayer gives `missing`, which has no collision. The behaviour matches the podium tower item, so both can share the code.

Both parts are `laminated` and `removable`. When the pane breaks, bind the guard's shape to the interlayer on the next update, not inside the damage event, because `registerPart` throws while events are being delivered. Register only guards that are already damaged or within 30 m of the player, a chosen distance. Damaged guards must be registered and bound before the first visible frame after a load.

Glass must block bodies but not sight. Perception builds its sight barriers from the same wall lists as `Physics`, so give guards their own list that perception does not read.

A person who walks into a wall, window, guard or column stops, and the building does not move. A person can pass an open door or a missing guard and can fall from there. A thrown object bounces off a guard, and the guard takes the damage. A vehicle that hits a stone pier stops, and the pier takes the damage but always stays standing. A vehicle that hits an entry sign bends its frame, and the vehicle slows according to physics-and-ragdoll. Walls and slabs block sight and bodies. Intact glass blocks bodies but passes sight. The frosted divider passes light only. The pool water does not hold a person until a swimming item owns it. Until then, the fence has no open gate, and an invisible floor lies at the water surface.

Nobody can reach a balcony or terrace today, because no stair or elevator goes there and the towers have no upper floors in `Physics`. This item gives those floors real collision in both `Physics` and the physics-and-ragdoll solver, and checks place the player there through a test control.

At night only vision glass can shine. Today `nightWindow` lights panes in the shader and knows nothing of homes, so this item adds its own light value for each home slot. Walls, dark panels, the Onyx crowns and the mansard caps stay unlit. Rain wets slabs, pavers and roofs. Snow lies on slabs, terraces, the pool cover and flat roofs. It slides off the 60 degree mansard, so the cap never holds more than 0.02 m, a chosen limit. Opening lights close in rain or when wind reaches 10 m/s, also chosen.

## Interfaces

### What this item provides

Put code in `src/things/barrel-yards-towers/`, Blender sources and tools in `tools/things/barrel-yards-towers/`, and exports in `public/assets/things/barrel-yards-towers/`. Register the service as `barrel-yards-towers`.

* `plan(group, evidence)` returns outlines, plates, strips, windows, slabs, home slots, terraces, doors, sources and conflicts. It loads nothing.
* `stage(plan, state, signal)` returns a ticket with `ready`, `publish`, `rollback`, `snapshot` and `dispose`.
* `building(id)` returns the active revision and part ranges by map ID.
* `homes(id)` returns slot ID, storey, polygon, window IDs, balcony ID and confidence. `apartment-unit-types`, `building-occupancy-registry` and `window-light-at-night` use it.
* `terraces(id)` returns polygons, floor height, door, clear routes and guards for `apartment-amenity-spaces` and `balconies-and-balcony-life`.
* `pool()` returns the basin polygon, depths, deck, fence and season state for `public-swimming-pools` or any later swimming owner.
* `lobbies(id)` returns the door, threshold and lobby outline for `apartment-corridors-and-cores`.
* `gustPoints()` returns the northeast corner of The Cooperage North and the northwest corner of The Onyx North. It is data only. `wind-field` makes gusts from its own schedule and has no call that accepts points, so nothing changes in the wind until that item reads this one.
* `onChange(listener)` sends `staged`, `ready`, `changed`, `failed` and `released` and returns an unsubscribe function. Queue the events, call listeners after the swap and catch each listener's error separately, so one cannot slow or stop a swap.
* A capture adapter offers `placePlayer`, `hit`, `failAsset`, `holdAsset`, `lightSlots` and `swap`. Register it with `registerCapture`. It works only on localhost with `?qa`. It cannot change the date, because the harness fixes `when` for a whole case.

Every call throws for an unknown map ID, group or state name.

Part IDs use map ID, storey, face, strip and part name. Reversing the outline order must not change them.

### What this item uses

* The landmark register supplies places through `bySource('way', id)`. `forItem('barrel-yards-towers')` returns only 740014902, 740014905 and 990647552 today. The other three towers and both podiums have no register record. Milestone 1 lists them as gaps and works from the map. It never treats a missing register record as a reason to skip a tower. The register's storey count of 23 for The Staves stays unchanged and is listed with the other conflicts.
* The asset pipeline builds the kits with `node tools/things/asset-pipeline/asset.mjs build|check|review barrel-yards-towers/MODEL --out DIR` and loads them with `readAsset` and `loadLevel`. The models are `onyx-kit`, `cooperage-kit`, `staves-bevel-kit`, `crowns` and `entry-signs`.
* The material library supplies concrete, glass, metals and pavers through `openMaterials` and `bind`. This item adds finishes with `registerFinish`.
* Level of detail supplies `registerPart`, `registerOpening`, `prepareViews`, `select` and `visibleRooms`.
* `apartment-unit-types` has no spec yet. Its wishlist entry promises units that match the window bays. This item needs one call from it: given a home slot, return the room polygon behind each window. If the item is not installed, put a pale blind 0.15 m behind each pane. A hash of the window ID leaves 40 percent of blinds fully open over a dark back wall, 35 percent half closed and 25 percent closed. These shares are chosen. The fallback shows no furniture and no floor beyond the glass.
* Damage-model, environment-state, capture-harness, performance-budget and exterior-door-family are in the code today. Building-shell-generator, residential-window-family, facade-material-palettes and roof-kit are not. This item therefore builds its own walls, windows and roofs from its kits. When those services arrive, their adapters may read `plan`, but no output of this item waits for them.

`ctx.get` works only for an ID listed in `requires`, and a missing required ID stops the host. List only services that are installed. Never list `apartment-unit-types` until it exists.

### Existing code that changes

* [city-landmarks.mjs](../../tools/city-landmarks.mjs) assigns the `onyx` and `cooperage` styles on lines 152 and 153. Keep both, because they remain the fallback.
* `apartments()` in [city-facades](../../src/city-facades.ts) draws the current tower faces. Skip it for adopted records only.
* `volume`, `roofPlant` and `roofEdge` in [city-skin](../../src/city-skin.ts) draw the current body and roof of the towers. Skip them for adopted records only.
* The podiums take two other routes. `homeFacade` draws the Onyx podium, because `homes` in [city-homes](../../src/city-homes.ts) includes its `terrace` style. The general path in [buildings](../../src/buildings.ts) draws the Cooperage podium, which has no `city` data. Skip both for these two records only. The two parking structures also use `homeFacade` and must stay unchanged.
* `CitySkyline` in [city-skyline](../../src/city-skyline.ts) needs a call that hides and restores one tower's range. Its `parts` list is private. The sky item finds "The Onyx North" by name in `arch.skyline.parts`, so that entry and its name must remain.
* `Architecture` in [buildings](../../src/buildings.ts) needs an adopted set that skips the old drawing but keeps the entry in `live`. The audio system, damage-model, level-of-detail, exterior-door-family and sky-and-atmosphere read `live`. The sky item and four tools (campus-building-registry `check.mjs`, damage-model `audit.mjs`, door-handling `coverage.mjs` and the sky item's `coverage.mjs`) call `make()` directly, so it must return a valid model for an adopted record and never an empty one.
* `Physics` in [physics](../../src/physics.ts) needs calls that replace and restore one building's walls and add walkable floors. Its `Bounds` index has no remove call today. The solver in [physics-and-ragdoll](../../src/things/physics-and-ragdoll/world.ts) copies the walls and has no list of upper floors, so it needs the same change. For the Cooperage podium, keep the doorway gap and the indoor floors.
* [campus.json](../../public/assets/campus.json) is not edited. The `visit` flag on The Cooperage podium is also read by [districts](../../src/districts.ts) and [hud](../../src/hud.ts) and keeps its present effect.
* The street label correction for "Barrel Yards Bouldevard" in [layout](../../src/layout.ts) stays.

The podium tower item asks for the same three hooks in `CitySkyline`, `Architecture` and `Physics`. The first of the two items to be built adds them, and the second reuses them. No tool that writes map data changes. Run [city tests](../../tests/city.test.mjs), [travel tests](../../tests/travel.test.mjs), which check the Barrel Yards grade and name, and the sky item's coverage tool after each milestone. No saved value needs migration.

Items that change these buildings later must go through `stage`. Nothing on the wishlist names this item as a dependency today.

## Coverage

The item owns eight map records.

| Part of the want line | Records | Covered by |
|---|---|---|
| Onyx North and South | 740014902, 740014903 and podium 301721570 | Milestones 1 to 4 |
| Cooperage North and South | 740014905, 308512469 and podium 301721571 | Milestones 1 to 4 |
| The Staves | 990647552 | Milestones 1 to 4 |
| The Bevel | 1289437892 | Milestones 1 to 4 |
| Uptown skyline from Waterloo Park | six towers from two park views | Milestones 1, 3 and 4 |

The audit must list these conflicts: storey counts for the Onyx pair, the Cooperage pair, The Staves and The Bevel, the height of The Onyx North, and the level counts of both podiums. That is eight records with a conflict, one for each building. It must also list the five records that are missing from the landmark register. The Bevel uses the address 12 Merchant Avenue. The map gives only the number 12.

The two small parking structures, 1055133278 near (949.6, 689.5) and 1264366631 near (987.2, 754.4), probably belong to The Staves and The Bevel. Their outlines share walls with those towers. They keep their present drawing. The audit marks the link as inferred.

The view from the park sets the skyline requirement. The Cooperage South crown is about 290 m from the Silver Lake shore and The Bevel is about 421 m. From the cricket pitch they are 469 and 594 m. All are inside the 1,250 m camera limit. The skyline range is `min(1180, 582 + 10.6 × h)`, or 1,180 m for The Onyx North and 582 + 10.6 × 56.07 = 1,176 m for The Bevel, before the extra allowance for size. No tower may drop out in either view.

## Art direction

The Cooperage and Onyx pairs must look like relatives, not copies. The Cooperage is warm and classical, the Onyx darker and plainer, and The Staves and The Bevel the palest and flattest.

These colours are estimates by eye. The operator's photographs have strong processing, so the aerial photographs decided the values.

| Finish | Colour | Used on |
|---|---|---|
| Cooperage precast | `#CDBFA6` | Cooperage walls |
| Cooperage stone | `#D6CFBF` | piers and storeys 1–3 |
| Dark panel | `#3E454B` | `G` strips |
| Mansard metal | `#4A4744` | Cooperage caps |
| Onyx tan precast | `#9A8468` | Onyx `P` strips |
| Onyx light fin | `#C8C0B0` | Onyx corner strips to storey 15 |
| Onyx charcoal | `#3B3D40` | Onyx centre strips and crown |
| Staves and Bevel precast | `#DDD2C4` | walls |
| Slab paint | `#E6E1D8` | Staves and Bevel slab edges |
| Bevel terrace orange | `#D9542B` | three lounge panels |

Give each `P` wall a 0.02 m panel joint at every floor and at every strip edge. The Cooperage has a cornice 0.60 m deep and 0.80 m high at the top of storeys 3, 17 and 20. The Staves and The Bevel have a smaller one, 0.40 m deep, at the top of storey 2 and at each step. The sizes are chosen to show at 300 m, where one pixel is about 0.35 m.

Do not draw the orange "Now Renting" banner from the photographs, because it was temporary. Do not add names to the crowns. Weathering is light: The Cooperage North dates from 2014 and The Bevel from 2023, so use the library's clean and used levels only.

Build every kit from a repeatable Blender script. Keep walls, windows, slabs, guards, doors and roofs as separate parts with separate collision, so later destruction can remove them. The approved reference asset is `campus-bench` until `art-reference-set` approves a building bay. Judge scale, edges and roughness against it.

### Budgets

| Part | L0 triangles | L1 | L2 |
|---|---:|---:|---:|
| One window or module | 52 | 6 | 2 |
| One balcony with guard | 96 | 20 | 6 |
| One whole tower | drawn in parts | 11,000 | 3,600 |
| One podium | 6,000 | 3,000 | 500 |

These are chosen limits. No model exists, so none has been measured. The Cooperage South has the most parts. At a typical storey throughout, its L1 is 22 × 47 × 6 + 196 × 20 = 10,124 triangles, which leaves 876 for walls and roof. The largest L2 is The Onyx South at 25 × 48 × 2 + 154 × 6 = 3,324.

The worst laptop view is in the central park, where all six towers can be in view. Plan four towers at L1, two at L2, 10,000 triangles of near L0 parts and both podiums at L1. The sum is 44,000 + 7,200 + 10,000 + 6,000 = 67,200. Shadows use L2 for all six towers, or 21,600. The total is 88,800, below the limit of 100,000.

The phone plan is one tower at L1, five at L2, 5,000 near triangles, one podium at L1 and shadows from three towers at L2. The sum is 11,000 + 18,000 + 5,000 + 3,000 + 10,800 = 47,800, below the limit of 50,000.

The limits for the whole item in any view are as follows. They are chosen to equal the podium tower item's limits, because both draw the same kind of building and are not both close to the camera.

* Laptop: 100,000 triangles, 32 draws, 1 ms of added frame time and 32 MiB.
* Phone: 50,000 triangles, 16 draws, 2 ms and 16 MiB.

The performance budget has measured scenes only for `budget-quad` and `budget-shops`. Before any cost check, the builder must measure views A, B, C and D without this item and add them to its ledger.

Surfaces use the material library's shared arrays, which are charged once to that item. This item adds one 1,024 × 1,024 atlas for signs, louvres and pool tile, in BC7 on laptops and ASTC 4×4 on phones. With mipmaps it takes 1,024 × 1,024 × 4 / 3 = 1,398,101 bytes, or 1.33 MiB.

A tower is split into independently loaded bays of at most 7 storeys, because each must stay under the pipeline's 32,000, 8,000 and 2,000 triangle limits. Seven full storeys of The Bevel need 7 × (52 × 52 + 10 × 96) = 25,648 triangles at L0. A 22-storey tower has four bays, so its L1 is about 2,750 per bay and its L2 about 900.

Level of detail draws a whole batch at L0 when its parts choose different levels. Give each bay its own batch, or one near bay would raise the whole tower to L0. That adds draws, so count them on the first complete tower before fixing the materials per bay.

## Milestones

```json
[
  {
    "title": "Plan all eight records and preview the correct silhouettes",
    "goal": "Deliver the planner, conflict audit, stepped plates, crowns, foundations, plain walls with collision, the check tool and a private preview of all six towers and both podiums."
  },
  {
    "title": "Build the façades, windows and balconies",
    "goal": "Add the four façade patterns, window and door parts, 969 balcony slabs, guards with damage states, finishes, home slots and the blind fallback in the preview."
  },
  {
    "title": "Finish the ground, roofs and pool, then replace the old towers",
    "goal": "Add lobbies, stoops, terraces, the seasonal pool and entry signs, and swap each building group into the live city in one step with failure, cancel and rollback handling."
  },
  {
    "title": "Match reduced detail, weather and night, and prove the cost",
    "goal": "Deliver L1 and L2 that match full detail from the street, Waterloo Park and the flight, plus rain, snow, night light, all service hooks, and the laptop and phone budgets for every covered record."
  }
]
```

## Acceptance checks

### Common setup

These places and results were worked out from the map, terrain grid and code with Node scripts. Nobody has run them in the game. The first run must confirm each camera position. Terrain heights are finished ground from `plan.terrain`. The player points in A, D, F and G are dry, unblocked and have no tree within 8 m in the code. Trees along the lines of sight were not tested.

Today the game has `walk`, the capture harness, damage-model, environment-state and performance-budget. It has no part of this item. Milestone 1 provides `node tools/things/barrel-yards-towers/towers.mjs check --case N --out DIR`. Run it on Ralph, the project's Apple silicon Mac mini, from localhost with `?qa`, empty saves, 1,440 × 900 pixels and scale 1. Unless a check says otherwise, use `when: "2026-10-06T13:00:00-04:00"`, `seed: 37` and clear sky.

In milestones 1 and 2 the private preview is a localhost page with `?qa`. It adopts every group at startup, before the old versions are built, and uses the new walls and floors in their place. Normal players keep the old towers until milestone 3 adds the live swap.

Wait for `body.ready`, zero loading opacity and the named event. Then call `walk.freeze()` and `walk.controls.clear()`, await `walk.go(east, south, yaw, pitch)`, and call `walk.update(0, true)` and `walk.render()`. Checks with timed inputs or a set date are capture harness cases. `when` and `seed` are fields of the case, and one case has one date. The harness stops with an error when the player is blocked or ends more than 0.1 m from `pose`. Never search for another point. Correct the spec instead. In cases for B, C, E, H and J, `pose` is the player point of A, and the view is a fixed camera.

Coordinates are in metres east and south. Recording cameras use the order east, height, south and a 56° vertical field. Yaw is `atan2(camera east − target east, camera south − target south)`. Pitch is `atan2(camera height − target height, horizontal distance)`, so positive looks down. Show the normal view at 0 s, the wide view at 1 s and the edge view at 2 s. The first input comes at 3 s, with one more each second.

* **A, normal view.** Call `walk.go(1021, 652, 0.3441, -0.08)` in the central park, facing The Cooperage North, 60.9 m away.
* **B, wide view from Waterloo Park.** Put the camera at (1140, −2.62, 335) on the Silver Lake shore with yaw 2.6714 and pitch −0.1095. The target is (985, 35, 640), 342.1 m away.
* **C, flight view.** Put the camera at (1120, 150, 450) with yaw 2.5360 and pitch 0.4515. The target is (985, 35, 645).
* **D, normal view of the Onyx podium.** Call `walk.go(935, 580, 2.4174, -0.08)`, 40.6 m from the podium centre.
* **E, pool view.** Put the camera at (925, 12, 595) with yaw 2.3100 and pitch 0.3253. The target is (908.13, 4.30, 610.38).
* **F, normal view of The Staves.** Call `walk.go(1030, 665, 1.6952, -0.08)`, 41.1 m from its front door.
* **G, normal view of The Bevel.** Call `walk.go(1050, 745, 1.3045, -0.08)`.
* **H, wide rear view.** Put the camera at (800, 60, 760) with yaw −1.0344 and pitch 0.1385. The target is (985, 30, 650).
* **J, distant park view.** Put the camera at (1085, 0.06, 147) on the cricket pitch with yaw 2.9415 and pitch −0.0693. The target is (985, 35, 640), 503.0 m away.

### Checks

1. Milestone 1 uses views A, B and C on the private preview. Plan every group twice, the second time with reversed outlines. Require identical part IDs. Require the main roof and highest elevations in the Heights table within 0.01 m. For example, The Onyx South is −2.85 + 77.35 = 74.50 m and 74.50 + 8.35 = 82.85 m. Require each plate area in the Outlines table within 0.5 m². In C, every roof must be closed.

2. Milestone 1 uses A, B and J and projects the top centre of four crowns. In B require The Cooperage South at pixel (527, 327), The Cooperage North at (730, 329), The Onyx South at (856, 342) and The Onyx North at (960, 333), each within 4 pixels. The points used are (1070.69, 70.65, 616.25), (1003.5, 72.90, 595.8), (927.35, 82.85, 624.65) and (899.72, 82.50, 591.67). In B, the gap between the Cooperage towers runs from about x = 576 to 675. The Bevel must show from 576 to 633 and a strip of The Staves from 633 to 675. The Cooperage North hides the rest of The Staves. In J, all four crowns must stand above the park trees.

3. Milestone 1 uses F, H and an edge camera at (1040, 95, 650) with yaw 1.9733 and pitch 0.4195, looking at the Staves roof. Require two lower levels, 20 storeys and one lounge, or 23 in all. Require storey 1 at −0.88 m within 0.01 m and the ground at the front door at −1.07 m within 0.02 m. At The Bevel require storey 2 at −1.96 m and front ground at −0.96 m, with the same limits. Milestone 1 plans these entries, and milestone 3 builds them. Require no open joint along any wall, with walls ending 0.30 m below the lowest adjoining ground. Require the audit to list eight buildings with conflicts and five records missing from the landmark register. The Bevel must have 18 storeys while the audit shows the wishlist's 14.

4. Milestone 2 uses A, B and an edge camera at (1035, 110, 660) with yaw 0.4863 and pitch 0.5167, looking at the Cooperage steps. Require 48, 48, 44, 47, 40 and 52 windows and modules on a typical storey, in the order of the façade table. Test face lengths of 1.899, 1.900, 11.999 and 12.000 m. Require solid wall, one module, floor(11.599 / 1.50) = 7 modules, and the full pattern. Test `P` widths of 2.00, 7.19 and 7.20 m and require 1, 1 and 2 windows.

5. Milestone 2 uses A, D and H. Require 114, 154, 198, 196, 168 and 139 slabs and a total of 969. On The Bevel, require no rear slab at storeys 3 and 4 and no front slab at storey 3. On The Onyx North, require no slab at storeys 3 and 4 over the podium and the first one at storey 5, at 9.18 − 0.02 = 9.16 m within 0.01 m. On The Cooperage South, require the first slab over the podium at storey 7. A sphere of 0.099 m may enter a guard gap, but one of 0.100 m may not pass.

6. Milestone 2 uses A, B and an edge camera 3 m outside the centre balcony at storey 10 of The Staves, level with its guard. Sweep a capsule with a radius of 0.29 m and a height of 1.74 m from 1 m inside to 1 m outside. The guard must stop it. At 4 s apply a tool dose of 50, which removes floor(50 × 5 / 2) = 125 points. Require `cracked` and another stop. At 5 s repeat the dose. Require `missing` and a clear sweep. Then walk the player off the slab and require a fall, which the player controller starts when support is more than 0.2 m below. `placePlayer` and the balcony floors are delivered in this milestone. Leave one update between the doses, so the shape is bound to the interlayer. Save, reload the page with the same storage and require the guard to be missing before the first visible frame.

7. Milestone 2 uses A, B and an edge camera 2 m outside a `P` window at storey 4 of The Bevel. Require the home totals 191, 177, 222, 241, 236 and 216, or 1,283. With no apartment-unit-types item installed, require a blind or dark back wall behind every pane. No ray through a pane may reach another outside wall. Over all window IDs, the shares of open, half closed and closed blinds must be 40, 35 and 25 percent, each within 3 points.

8. Milestone 3 uses D, B and E. Require the pool's four corners inside the podium outline, water at 1.00 and 1.40 m depth within 0.01 m, and a fence 1.50 m high without a gap that passes a 0.10 m sphere. Run four capture cases that differ only in `id` and `when`: `2027-05-31T13:00:00-04:00`, `2027-06-01T13:00:00-04:00`, `2027-09-15T13:00:00-04:00` and `2027-09-16T13:00:00-04:00`. Require covered, open, open and covered. Require twelve chairs only when the pool is open.

9. Milestone 3 uses G, B and an edge camera at (1045, 6, 540) looking at the centre of the podium face, (1044.4, 1, 582.3). Its yaw is 0.0142 + π = 3.1274 and its pitch is atan2(5, 42.3) = 0.1177. Require the working centre door in a 3.60 m bay, three live/work doors on each side in 5.60 m bays, and four risers of 0.15 m at each stoop. Walk through the centre door and require the podium rooms to load as they do today. Require a lobby door at each of the six `city.front` points within 0.50 m. Walk a capsule to every door without a step above 0.15 m, and down The Bevel's seven inside risers and its ramp. Require both entry signs at least 1.50 m from every road, path and tree.

10. Milestone 3 uses A, B and C during the live swap. Swap the Cooperage group at 3 s and record every frame until its `ready` event and 1 s after it. Require both towers and the podium to change in one frame, with one set of walls and an entry in `Architecture.live` for each. Require one skyline part for each tower and none for the podium. Move the player across 114, 137, 440 and 485 m from the group and back, and require that the old drawing never returns. At the next step roll back and require the original image and collision. Require `arch.skyline.parts` to contain "The Onyx North" throughout. Run the city tests, the travel tests and the sky item's coverage tool and require them to pass.

11. Milestone 3 uses D, H and C while testing failure. Hold one Onyx file, cancel the stage, start again and release the first result. Require one visible version, one cancellation and no old parts. Then fail a file on the next attempt. Require one `failed` event, no `ready` event and an unchanged building. Fail it twice more and require no fourth attempt in that session. Remove The Onyx South from a copy of the map and require that the whole group stays unstaged.

12. Milestone 4 uses A, B, C, D, F, G, H and J. Capture automatic detail and forced L0, set by level-of-detail's `full` flag, with the same scene state. Each sRGB channel of each pixel may differ by at most 1 of 255, and silhouette, glass and shadow masks must be identical. Repeat B and J at 844 × 390. Then move the camera from C to B in a straight line at 40 m/s and compare every 0.25 s. The distance is √(20² + 152.62² + 115²) = 192.1 m, so the move takes 4.8 s and gives 20 pairs, including the start.

13. Milestone 4 uses A, B and C with four conditions: rain of 10 mm/h, 0.10 m of snow on 15 January 2027 at 13:00, wind at 9.9 and then 10.0 m/s, and 22:00 on 6 October. Use a separate case for each date and time: `2026-10-06T13:00:00-04:00` for rain and wind, `2027-01-15T13:00:00-05:00` for snow and `2026-10-06T22:00:00-04:00` for night. Set weather with `walk.environmentQA.replacePins('barrel-yards-check', pins)`. The pins are `{precipitation:'rain', rateMmH:10}`, `{snowDepthM:0.10}`, `{wind:[9.9,0]}` and `{wind:[10,0]}`. Clear them with `clearPins('barrel-yards-check')`. The opening lights compare the general wind from `current()`, not the local wind at a window. Require closed opening lights in rain and at 10.0 m/s, and open ones left open at 9.9 m/s when dry. Require snow on slabs and the pool cover and at most 0.02 m on the mansard. At 22:00 call `lightSlots` for home slots 1, 4 and 7 of storey 10 at The Cooperage North, with all other slots dark. Only their panes may brighten, and the caps must stay dark.

14. Milestone 4 measures cost in A, B, C and D. Register the item with `registerCost` and use `paired` from `tools/things/performance-budget/pairs.mjs` for its three pairs of full and control takes. The control must remove the new towers and draw nothing in their place, because `paired` fails if the control draws more than the full view. It must leave the rest of the scene state equal. First measure these four views and add their scene limits to `ledger.json`, which has none for them today. At 1,280 × 720 require at most 100,000 triangles, 32 draws, 1 ms and 32 MiB. At 844 × 390 with the phone profile require at most 50,000 triangles, 16 draws, 2 ms and 16 MiB. Include shadows. The plan for A is 88,800 and 47,800 triangles. A phone result on Ralph is emulated and must be labelled so. A missing tower or balcony fails the check even when the cost passes.

15. Milestone 4 finishes coverage with A, H and J. Require eight active records, each active once. Require `homes`, `terraces`, `pool`, `lobbies` and `gustPoints` to return valid data for every building they cover. Require the five gaps, the eight conflicts and the two inferred parking structures in the audit. No proposed tower may be drawn.

## Out of scope

* Room layouts, furniture and residents belong to `apartment-unit-types`, `apartment-corridors-and-cores`, `apartment-amenity-spaces` and `building-occupancy-registry`.
* Swimming and pool operation belong to a swimming item. This item supplies the basin and its seasonal look.
* The Delta hotel and its restaurant belong to `delta-waterloo-hotel`. The Perimeter Institute, CIGI, Seagram Lofts and Waterloo Park keep their own owners.
* The central park's paths, planting and artifacts, the roads, the underground garage and the surface parking keep their present owners.
* The two rear parking structures keep their present drawing.
* The proposed towers of Stages 3 and 4, The Rivet and the unbuilt Avondale townhouses are not drawn.
* Structural collapse belongs to `building-destruction-layers`.
