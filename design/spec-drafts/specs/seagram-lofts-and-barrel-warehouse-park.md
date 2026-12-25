# Seagram Lofts and Barrel Warehouse Park

## Summary

Two pale yellow brick barrelhouses stand on Father David Bauer Drive in Uptown Waterloo, each with hundreds of small arched windows and blue shutters. The nearer one, 3 Father David Bauer Drive, carries the old painted "SEAGRAM DISTILLERS" sign across its gable. The taller one, 5 Father David Bauer Drive, shows 142 windows on one wall. Both have loft homes behind the brick, with tall glazed openings, balcony rails, timber pergolas and two or three newer storeys set back above. Barrel Warehouse Park lies in front of them, with lawns, steel boardwalks through tall grass, a stone water wall and pieces of distillery machinery. This item replaces the plain grey block that stands for one building today, adds the second building, which is missing, and extends the walkable edge so the player can walk the whole block.

## References

All pages were read on 24 December 2026. Photographs without a printed date are marked "undated". No video was used, because nothing here takes its timing from another game.

| Source | Date | What to take |
|---|---|---|
| [City of Waterloo, Seagram cultural heritage landscape](https://www.waterloo.ca/museum/explore-our-virtual-exhibits/seagram-cultural-heritage-landscape/) | Undated city exhibit | Warehouse 9 is five storeys of buff yellow local brick with blue shutters, built in 1892. Warehouse 7 is "eight and a half" storeys of light yellow brick with 142 windows. The park replaced warehouses 11 and 12 of 1958. Grasses are at the north edge and machinery is at the south edge |
| [Waterloo Heritage, Seagram Lofts viewshed](https://waterlooheritage.com/2017/04/05/seagram-lofts-viewshed/) | 5 April 2017 | The painted sign is on number 3. The view of both east fronts from Caroline Street is protected. Its two front photographs are the main facade references |
| [Waterloo Heritage, first post](https://waterlooheritage.com/2013/07/01/first-blog-post/) | 1 July 2013 | Fire in 1993, conversion from 1998 to 2001 |
| [Grinham Architects, Seagram Lofts](https://www.grinham.ca/seagram-lofts) | Undated | 103 homes, mostly on two storeys, 110,000 square feet, facades kept and a new structure inside |
| [Kiwi Newton, Seagram's Loft](https://www.kiwinewton.com/project/seagrams-loft/) | Photographs uploaded August 2024 | Brick end walls four bricks thick, oak barrel racks reused for doors and stairs, double-height rooms, and close views of the long sides |
| [Janet Rosenberg & Studio, Barrel Warehouse Park](https://jrstudio.ca/project/barrel-warehouse-park) | Built 2001, photographs undated | Boardwalks, grasses, gravel strips, benches, stone walls and autumn colour |
| [Sustainable heritage case study](http://sustainableheritagecasestudies.ca/2025/03/02/revitalization-of-industrial-heritage-in-waterloo/) | 2 March 2025 | Heritage designation in 2016 and the park's materials |
| [Street view of both lofts](https://www.flickr.com/photos/snuffy/7628680028) | Undated, page number suggests 2012 | Both buildings in one view, setback storeys, street lamps and flower baskets |
| OpenStreetMap: [park](https://www.openstreetmap.org/way/797596285), [number 3](https://www.openstreetmap.org/way/67691605), [number 5](https://www.openstreetmap.org/way/67691658) | Extract of 24 December 2026 | Outlines, doors, paths, benches, walls, sculptures and ten trees |
| [City aerial images](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) | Layer 43, summer 2025, and layer 44, spring 2026, at 0.10 m a pixel | Roof plans, planting beds, tree positions and the machinery's outlines |
| [City street tree inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0) | Queried 24 December 2026 | It has no tree inside x 1300 to 1475, z 770 to 885, so the park's trees come from the map and the aerial images |

Some sources disagree, and this spec settles each case.

- **Opening year.** First occupancy was in 1999 and the work finished in 2001 or 2002. The game shows the finished building and prints no year for the conversion.
- **Building year.** The city says 1892, or about 1892. A plaque says "c.1900". The plaque keeps its own words.
- **Storeys.** OpenStreetMap counts 7 and 11. The old brick has 5 rows on number 3, and 8 rows and a short ninth on number 5. The count fits when the newer storeys are added: 5 + 2 = 7 and 8 + 1 + 2 = 11. The game's current value of 8 for number 5 is wrong.
- **1878.** This date belongs to the former museum at 57 Erb Street West, not these buildings. Never show it here.

## Player experience

The player walks south-east along Father David Bauer Drive. The tall gable of number 5 rises above the red oaks, with row after row of small white windows and one blue shutter beside each. Past it, the park opens. The player crosses the lawn and turns, and the painted sign fills the top of number 3: large cream letters on two nearly black bands, worn into the brick.

Up close, each window is set back in the wall under a small brick arch. Round the corner, the wall changes character. The openings become wide and two storeys tall, with dark balcony rails, and heavy brown timber frames stand over the ground-floor patios. In the evening some homes are lit, and the player can see a tall room with an upper floor behind the glass.

In the park, a steel grating rings underfoot as the player walks between grasses higher than their waist. Water runs from a slot in a stone wall into a shallow basin. The player can sit on a bench, read the signs, and walk round a leaning pair of steel columns, a boxy vessel and a spoked wheel left from the distillery.

A good version and a bad version differ in these ways.

- **Windows.** Good windows have real depth, an arch, a sill and a shutter that casts a shadow. Bad windows are a repeated picture on a flat wall.
- **Sign.** Good paint follows the mortar joints and has worn away in places. A bad sign is a clean sheet floating in front of the brick.
- **The two buildings.** They are related but not copies. Number 5 is taller, has no painted sign and has no brick piers on its long sides.
- **The long sides.** They are not more of the small windows. Repeating the gable pattern on all four sides would be wrong.
- **Grass.** Good beds are tall, dense and in several kinds, and the boardwalk cuts through them. A bad bed is a flat brown patch.

These are private homes. The player can look, walk round and sit in the park, but the front doors are locked unless another item gives permission.

## Behaviour and numbers

### Position and frame

East is x and south is z, in metres. All outlines are the OpenStreetMap ones. Heights on a building are above its own base, which is the ground at its front door in `public/assets/ground.bin`: −3.94 m for number 3 and −3.71 m for number 5. The ground along the walls runs from −4.14 to −3.87 m at number 3 and from −3.99 to −3.68 m at number 5, so carry every wall and its collision 0.50 m below the base.

| Corner | Number 3 | Number 5 |
|---|---|---|
| North | (1404.02, 818.77) | (1345.94, 821.53) |
| East | (1421.97, 848.55) | (1364.21, 850.71) |
| South | (1391.03, 867.08) | (1334.06, 869.46) |
| West | (1373.07, 837.30) | (1315.80, 840.27) |
| Front door, on the north-east wall | (1413.27, 834.10) | (1355.48, 836.78) |
| North-east wall length | 34.77 | 34.43 |
| North-west wall length | 36.07 | 35.49 |
| Floor area of the outline | 1,254.2 m² | 1,222.2 m² |

The outward direction of the front walls is (0.857, −0.516). The north-east and south-west walls are the gables. The north-west and south-east walls are the long sides.

### Heights

Number 3's heights were scaled from the 2017 front photograph, where 34.77 m covers 774 pixels, or 22.26 pixels a metre. They are good to about 0.5 m. Number 5's top is the 28.77 m already in `campus.json`. Its lower heights are chosen to fit its eight and a half rows under that top. The aerial shadows support the eaves: they measure 9.0 m and 12.8 m, and 15.0 × 12.8 ÷ 9.0 = 21.3 m, which is 0.5 m from the value used.

| Part | Number 3 | Number 5 |
|---|---:|---:|
| Window row spacing | 2.75 m | 2.60 m |
| Centre of the lowest row | 1.50 m | 1.50 m |
| Old floor levels | 0, 2.75, 5.50, 8.25, 11.00 | 0 to 20.80 in steps of 2.60 |
| Top of brick at the corners | 15.0 m | 21.8 m |
| Peak of the gable | 17.3 m | 24.5 m |
| First new floor above the brick storeys | 13.75 m | 23.40 m |
| Top new floor | 17.10 m | 26.10 m |
| Main roof | 20.6 m | 28.77 m |
| Plant room on the roof, chosen | 2.6 m above the roof | None above 28.77 m |

Number 5's plant room is shown at the height of its roof parapet, because the source of the 28.77 m figure does not say which part it measured.

### Gable walls

Each front gable has four brick piers 0.90 m wide and 0.15 m proud of the wall. Both sizes are chosen from the photographs. They divide the wall into three bays of 5, 7 and 5 windows.

- Window spacing on number 3 is (34.77 − 4 × 0.90) ÷ 17 = 1.8335 m. On number 5 it is (34.43 − 3.60) ÷ 17 = 1.8135 m.
- Number 3 has 5 rows of 17, or 85 positions. The door takes one, which leaves 84 windows.
- Number 5 has 8 rows of 17 and a ninth row of 7 in the centre bay, or 143 positions. The door takes one, which leaves 142 windows. This matches the city's count.
- The door takes the middle position of the centre bay in the bottom row.
- Rows on number 3 are centred at 1.50, 4.25, 7.00, 9.75 and 12.50 m. Rows on number 5 are centred at 1.50 m and every 2.60 m above it, up to 22.30 m.

Each window is 0.63 m wide and 1.25 m high, scaled from the photograph. Its top is a shallow brick arch that rises 0.08 m. The white frame has two columns and three rows of panes, with 0.03 m bars. The glass sits 0.12 m behind the brick face. The sill is 0.80 m wide, 0.09 m high and 0.06 m proud. It is off-white on number 3 and grey-brown on number 5. These small sizes are chosen from the photographs.

One wooden shutter, 0.42 by 1.25 m with an arched top, is fixed open on the left of each window as seen from outside. It stands 0.05 m off the wall and does not move. The outer two windows of number 5's ninth row have no shutter, as in the 2017 photograph.

The wall ends in a sloping brick parapet 0.35 m thick. Below it runs a band of stepped brick teeth, 0.45 m high, with teeth 0.11 m wide and 0.11 m apart. Number 3's centre bay stands 0.45 m higher than the bays beside it, with a square step at each end. Small white wall vents, 0.20 by 0.12 m, appear between rows. Put 12 on number 3 and 18 on number 5, at positions fixed by seed 303, always at least 0.30 m from any window. The numbers are chosen, since the photographs show only some of them.

No clear photograph of the two south-west gables was found. Build them with the same bays and window positions, without the painted sign. Mark this wall `inferred` in the plan file.

### Painted sign

The sign is on the centre bay of number 3's north-east gable. It is paint on brick, not a board.

| Part | Bottom | Top | Width |
|---|---:|---:|---:|
| Lower band, "DISTILLERS", with "SINCE 1857" below it | 13.20 m | 14.72 m | 12.80 m |
| Bare brick teeth between the bands | 14.72 m | 14.92 m | 12.80 m |
| Upper band, "SEAGRAM" | 14.92 m | 16.36 m | 12.80 m |

The bay between its piers is 7 × 1.8335 = 12.83 m wide, so a 12.80 m sign leaves 0.017 m at each side. The top of the windows below is at 12.50 + 0.625 = 13.125 m, which clears the lower band by 0.075 m.

The bands are #1B1E25 and have a cream border 0.06 m wide, 0.05 m in from the edge. The letters are #DDD0A8 in a wide, heavy slab serif with small capitals after a larger first letter. "SEAGRAM" is 1.00 m high, "DISTILLERS" is 0.85 m and "SINCE 1857" is 0.24 m. A white vent 0.20 by 0.55 m cuts through the lower band 0.45 m left of centre. The mortar joints stay visible, and 6 percent of the painted area shows bare brick, mostly on brick edges. Those last values are chosen from the photographs.

### Long sides

**Number 3.** Six brick piers, 0.90 m wide, make five bays on each long side. The pattern is one window group, one, two, one and one, so there are six groups. The five bays share 36.07 − 6 × 0.90 = 30.67 m. A single bay is 5.11 m and the double bay is 10.23 m.

**Number 5.** The walls are reclaimed brick in mixed buff and red-brown. They have no piers. Six equal groups stand 35.49 ÷ 6 = 5.915 m apart.

Each group is a white frame 3.20 m wide, chosen from the photographs. A dark steel rail 1.07 m high crosses the opening part, close to the glass.

| Opening | Number 3, bottom to top | Number 5, bottom to top |
|---|---|---|
| Ground row | 0.60 to 3.60 m | 0.40 to 3.40 m |
| First tall row | 5.90 to 10.60 m | 5.60 to 9.90 m |
| Second tall row | None | 10.80 to 15.10 m |
| Third tall row | None | 16.00 to 20.30 m |
| Top row, one storey | 11.40 to 14.10 m | None |

On number 3 that is 6 × 3 = 18 groups a side. On number 5 it is 6 × 4 = 24 a side. A sloping white sill and one wall vent sit below each group.

### Newer storeys

The storeys above the brick are clad in flat metal panels, #A8977F, with upright joints every 1.20 m. Roof edges were measured from the 2026 aerial image.

- **Number 3** has two storeys. The lower one is 2.5 m behind the long sides and the upper one is 4.9 m behind. Both are 2.6 m behind the gables. These leave terraces along both long sides. Each terrace has a white rail 1.07 m high and six dark timber posts with crossed beams, one for each window group.
- **Number 5** has a low storey at floor level 20.80 m behind the brick parapet, then two storeys 2.0 m behind every wall. Open timber frames, 5.0 by 4.0 m, cover the terrace at all four roof corners. Two more, 1.8 by 9.0 m, stand on the roof along the gable sides.
- The plant rooms are 18.0 by 8.1 m on number 3 and 17.0 by 9.0 m on number 5, along the roof's long direction.

### Homes, halls and doors

There are 103 homes. No public plan shows them, so the arrangement below is chosen. Six window groups on each side give 12 homes on a full floor pair. Each is about 6.0 m wide and (34.77 − 1.80) ÷ 2 = 16.5 m deep, or 99 m². The published 110,000 square feet is 10,219 m², and 10,219 ÷ 103 is also 99 m².

| Number 3 | Homes | Number 5 | Homes |
|---|---:|---|---:|
| Storeys 1 and 2 | 10 | Storeys 1 and 2 | 10 |
| Storeys 3 and 4 | 12 | Storeys 3 and 4 | 12 |
| Storey 5 | 10 | Storeys 5 and 6 | 12 |
| Storeys 6 and 7 | 8 | Storeys 7 and 8 | 12 |
| | | Storey 9 | 9 |
| | | Storeys 10 and 11 | 8 |
| **Total** | **40** | **Total** | **63** |

40 + 63 = 103. The ground floors lose two homes each to the entrance hall, mail room and storage.

A hall 1.80 m wide runs from gable to gable on each home entry floor. Two stairs and one lift shaft stand along it. A two-storey home has its living room behind the tall opening, 4.9 m deep and open to the upper floor. Kitchen, bath and entry are towards the hall, and the bedroom floor above them is open to the living room behind a 1.07 m rail. The living room depth is chosen so that a player at ground level sees the upper floor's edge. The exposed inside face of the old brick, the oak trim and the oak stair come from the builder's description.

Each front door is a white frame 1.80 by 2.50 m with one glazed leaf 0.91 m wide and glass beside and above it. All are chosen from the photograph. The leaf is the door family's `lobby` stock, whose height is fixed at 2.284 m, so the glass and head above it take 2.50 − 2.284 = 0.216 m. The door is locked from outside at all hours and always opens from inside.

### Signs and plaques

| Sign | Place | Size and text |
|---|---|---|
| Painted gable sign | Number 3 | As above |
| Lofts sign | (1314.6, 836.2), facing the street | Roofed timber frame 2.6 m wide and 2.4 m high. Carved board: "THE SEAGRAM LOFTS" over "3-5 FATHER DAVID BAUER DR", with six barrel ends in a pyramid |
| Landmark plaque | Right of number 5's door, centre 1.55 m high | Bronze, 0.45 by 0.35 m: "CITY OF WATERLOO HERITAGE LANDMARK c.1900" with a wagon in relief. A steel "5", 0.20 m high, is above it |
| Number | Right of number 3's door, centre 1.90 m high | Steel "3", 0.20 m high, inferred from number 5 |
| Park name | Stone wall by the crossing, 0.40 m thick and 1.2 m high, both chosen, from (1429.36, 791.26) to (1438.36, 786.16), facing the street | Separate letters on a pale band: "BARREL WAREHOUSE PARK", 0.22 m high |

The lofts sign position is read from the aerial image to about 1 m. Sizes are chosen from photographs. The plaque is placed at number 5 because one photograph shows it beside that numeral. The name wall is drawn 0.75 m south-east of its mapped line, because that line lies 0.65 m from the centre of the 2.0 m sidewalk in `campus.json`. It now clears the sidewalk edge by 1.40 − 1.00 − 0.20 = 0.20 m.

### Park surfaces and objects

Use the OpenStreetMap lines and rings below. `campus.json` already holds the paths, both boardwalks (2.25 m wide, surface `metal`), the steps and the lawns. Change those rows to the widths here instead of drawing second copies.

| Object | Position | Build |
|---|---|---|
| Two boardwalks | (1441.4, 788.76) to (1423.08, 808.26), and (1444.65, 794.1) to (1423.92, 809.6) | Galvanized grating 1.20 m wide, bars 0.005 m thick at 0.03 m, flush with the paths |
| Water basin | (1411.78, 808.35), (1415.65, 814.64), (1413.5, 815.95), (1409.64, 809.66) | Smooth cut-stone wall 1.8 m high and 0.40 m thick on the south-west side, with a slot 0.10 by 0.90 m. Basin 0.15 m deep |
| Rough stone wall | (1423.44, 811.32), (1413.24, 817.36), (1408.88, 810.05), (1401.46, 814.44) | Laid flat stone, 0.55 m high and 0.60 m wide |
| Steps | (1414.93, 795.48) to (1416.61, 798.13) | Three concrete risers of 0.15 m, no rail. Today's ground rises only 5.97 − 5.77 = 0.20 m here, so the map source must raise the top landing 0.25 m and ease that out over the next 4 m of path |
| Boxy steel vessel | (1424.65, 829.77) | 2.4 by 2.4 by 3.0 m, sides square to the path, leaning 0.30 radians away from it, with a domed steel lid and raised ribs |
| Column stills | (1436.78, 829.25) | One upright pipe 0.45 m wide and 6.5 m high, one leaning column 1.1 m wide and 5.0 m long, one lying drum 1.6 m wide and 3.2 m long |
| Spoked wheel | (1447.64, 822.84) | Six tapered steel arms on a hub, 2.9 m across, tilted 1.1 radians, on a concrete pad |
| Long planter | (1444.9, 816.3) to (1456.8, 809.3) | Concrete, 1.6 m wide and 0.45 m high, filled with daylilies |
| Benches | 5 on the west lawn and 7 on the paths, below | Concrete block with a dark timber seat 1.8 by 0.45 m, top at 0.45 m, and one steel arm. No back |
| Litter bin | (1413.38, 804.71) | Grey steel box, 0.60 by 0.60 by 0.95 m |

The basin, wall, planter and machinery outlines come from the map and aerial images. Their heights are chosen from photographs, with people or benches for scale. The vessel moves 0.35 m and the rough wall starts 0.35 m later than mapped, so that neither stands in a 1.8 m path.

The benches are at (1364.07, 809.73), (1373.81, 807.48), (1383.35, 805.28), (1393.00, 803.07), (1402.72, 800.83), (1411.47, 805.59), (1421.48, 815.67), (1432.14, 809.58), (1443.41, 803.13), (1430.19, 831.43), (1441.10, 824.95) and (1452.17, 818.36).

Paths are pale concrete, 2.4 m wide beside the lawns and 1.8 m elsewhere. The path between the buildings is buff paving stone, 2.4 m wide. Tree strips are pale crushed stone. The west lawn rises in one soft mound 0.60 m high, centred at (1385, 811). All of these are chosen from the photographs and the aerial image.

Patios on both long sides have timber post-and-beam frames, posts 0.20 m square and 2.6 m high, one frame for each window group. Board fences 1.5 m high and low buff walls 0.80 m high with stone caps close them in.

### Planting

There are 10 + 31 = 41 trees. Ten are OpenStreetMap points. The other 31 were read from the 2026 aerial image and are good to about 1.0 m.

- **London planes along the basin (10, map):** (1423.42, 813.80), (1421.37, 815.00), (1418.59, 816.61), (1416.24, 817.99), (1415.04, 801.55), (1412.98, 802.71), (1410.18, 804.30), (1407.81, 805.64), (1405.15, 807.15), (1402.12, 808.86).
- **London planes beside the east lawn (5):** (1428.8, 809.8), (1431.0, 807.5), (1433.4, 804.0), (1439.2, 802.5), (1445.5, 799.6).
- **London planes on the machinery strip (8):** (1425.0, 834.9), (1431.2, 832.0), (1439.0, 826.7), (1441.7, 825.6), (1444.9, 822.7), (1449.2, 820.9), (1452.7, 819.2), (1455.7, 815.7).
- **London planes behind the name wall (3):** (1432.36, 790.96), (1435.36, 789.16), (1438.26, 787.16). They moved 0.75 m with the wall.
- **Pears by the basin (2):** (1416.9, 811.0), (1421.2, 807.5).
- **Red oaks on the street (8):** (1363.9, 804.2), (1369.5, 803.0), (1374.2, 802.1), (1379.3, 800.8), (1383.5, 799.6), (1388.6, 798.3), (1393.2, 797.5), (1398.3, 795.8).
- **Serviceberries between the buildings (5):** (1354.7, 815.2), (1359.8, 822.8), (1367.8, 838.9), (1371.2, 843.1), (1374.2, 848.2).

5 + 8 + 3 + 2 + 8 + 5 = 31. Total heights are chosen: planes 9 m, pears 6 m, red oaks 10 m and serviceberries 4.5 m. With crowns 0.56 of the height wide, a script over the sight lines found the painted sign clear from the sign pose, while crowns cover parts of the two outer bays. The plane at (1433.4, 804.0) moved 1.2 m from its aerial reading, which lay on a path. Species are inferred from bark, leaf shape and autumn colour in the designer's photographs. The serviceberries are chosen, because no photograph shows those trees closely.

Two grass beds lie north of the east lawn, on both sides of the path from (1427.3, 790.5) to (1437.8, 808.34), and the boardwalks cross them. Plant 60 percent tall silvergrass at 1.7 m, 25 percent feather reed grass at 1.4 m and 15 percent low fountain grass at 0.7 m, with the low kind along the edges. The shares are chosen from the photographs. Use the planting rules' 0.90 m spacing and 0.40 m clump radius. Mulch is red-brown. Low sumac 0.7 m high grows by the crossing. A hedge 0.9 m high lines number 5's front wall.

The city cuts the grasses to 0.15 m on 1 April, and they reach full height by 15 July. Both dates are chosen from common practice for these grasses.

### Water, light and sound

- Water runs from 1 May to 15 October, 08:00 to 22:00. The fall is 0.90 m wide and 0.7 m high. The basin holds 0.10 m. The hours are chosen. Outside those dates the basin is dry.
- The pour aims at 52 dBA at 1 m and is silent beyond 25 m. Both are chosen so the traffic stays louder at the street. The audio system has no decibel scale. Register one looped source with `R: 25` and a starting `gain` of 0.08, chosen, then set the gain by ear against the street.
- No metal footstep exists. `floorType` in `src/sound.ts` returns only `carpet`, `tile`, `asphalt`, `grass` or `paving`. Milestone 4 adds a `grating` value for the two boardwalk rows. It plays the `hard` step set with a brighter filter, chosen, until a grating recording exists. No sound for steel struck by an object exists either, and this item does not add one.
- The street lamps already in the game keep their owner. Two small wall lights beside each front door give 400 lumens each at 3,000 K, from civil dusk to civil dawn. `night-light-rendering` takes candela, so enter 400 ÷ 4π = 31.8 cd and the `automatic` gate.
- With no occupancy service, 35 percent of homes are lit at 20:00, 15 percent at 23:00 and 3 percent at 03:00, changing in a straight line between them. Seed 303 fixes the order. These shares are chosen.

### The walkable edge

Every part of this site is outside the walkable edge today. For example, number 3's east corner is 1,658.9 m from the centre at (−21.24, 30.51), and the edge in that direction is at 1,477.4 m. The player can walk up the street to about (1222, 700) and see the site, but not reach it.

Add one smooth bulge to `edgeRadius` in `src/geo.ts`, like the ones already there. With `a` as the angle from the centre:

`extra = 210 × smooth(0.360, 0.468, a) × (1 − smooth(0.575, 0.680, a))`

Return `radius + extra` on every branch where u and v are positive. The largest edge becomes 1,711.2 m. The table shows the room left at the tightest places.

| Point | Distance | Edge today | New edge | Spare |
|---|---:|---:|---:|---:|
| Number 3, east corner | 1,658.9 | 1,477.4 | 1,687.4 | 28.5 |
| Number 3, south corner | 1,641.4 | 1,466.5 | 1,676.5 | 35.1 |
| Number 5, south corner | 1,593.9 | 1,454.8 | 1,664.8 | 70.8 |
| Park, east corner (1464.89, 816.14) | 1,681.0 | 1,492.4 | 1,702.4 | 21.4 |

The ramps are 0.108 and 0.105 radians wide. The steepest part of the edge moves 2.40 m outward for each metre along it, so the player slides along it without a jump. The farthest reach from the centre on either axis is 1,533.3 m. That fits the 1,687 m half-width of the map drawing, the ±1,792 m surface data and the ±1,825 m ground data.

## States and edge cases

- **Loading.** The old block stays until both new buildings are ready: models, textures, collision and ground support. One commit then swaps the drawing, the distant outline and the walls of block 67691658. The player never sees both or neither.
- **Startup.** An error thrown in `setup` stops the feature host, and with it every feature and the map. So `setup` only registers the service, the capture adapter and listeners. It starts the load without waiting for it, and the load catches its own errors. An error in `update` releases this item and everything that requires it.
- **Loading fails.** Before the commit, nothing changes and the log gets one warning that names the failed asset. The old block remains and number 3 stays absent. Try again after 5 s and then 30 s, and after that only when the player leaves 490 m and returns. The two delays are chosen.
- **Restart and late results.** Every load has a generation number. Leaving the area or stopping the feature cancels it. A result from an older generation is thrown away and its textures are released.
- **Player in the way.** If the player's body overlaps a new wall, wait until it is clear by 0.30 m before the commit. If a saved position now lies inside number 3, use the game's normal search for the nearest free ground.
- **Release.** Put back the old block, its outline and its walls in one step, and remove this item's own walls. Leave no benches, seats, lights or sounds behind.
- **Edge of the world.** The bulge is plain code in `src/geo.ts`, so it does not depend on loading. If the buildings fail to load, the player can still walk there and sees the old block.
- **Doors.** Pressing E on a locked front door plays the exterior door's locked response. The door family asks this item's `authorize(actor, side)`, which returns false from outside. No access or lobby service exists yet. When one is installed, `authorize` asks it instead. This item never opens the door by itself.
- **Glass.** Rooms are visible through every clear pane. Each large window group has its own wall record, and glass blocks until it breaks. The broken group is then marked `breached`, but its 1.07 m rail still stops the player. Small gable windows always block, because they are 0.63 m wide with bars.
- **Damage.** Panes, shutters, rails, timber posts, fence boards, benches and signs are separate parts. The damage model has no single bricks, so brick is registered in patches. The painted sign is 8 by 2 patches, chosen, each 1.60 by 1.58 m. A patch at condition 0 shows bare broken brick with no paint. A patch with a saved repair shows clean brick with no paint.
- **Contacts.** A thrown object bounces off brick and steel with the shared material values, and the wall takes the damage. A person who hits a wall stops. Grass bends and does not block. The steel vessel, stills and wheel are bolted down and do not move, while a vehicle that hits them deforms and stops.
- **Vehicles.** Benches, walls, planters and trees block vehicles. The paths stay open to a bicycle.
- **Season.** Trees and grasses follow the season service. In late October the planes are yellow and the oaks are red. In winter the trees are bare and the grass stays standing and tan until 1 April. Snow lies on sills, benches, walls and machinery, and shows through the grating.
- **Rain.** Brick darkens and the paint darkens by the same share. The boardwalk becomes wet but its walking speed stays the same.
- **Water off.** Between 22:00 and 08:00 the pour stops over 2 s and the basin stays full. From 16 October to 30 April it is empty.
- **People.** This item adds no resident, conversation, gossip or witness rule. Check on the packed map in milestone 1 that no resident's walking route crosses either outline. Move any route that does in the map source.
- **Reload.** Broken parts are saved by the damage model under stable part IDs. Register the same IDs on every load, before the commit, so the saved state finds them. This item saves nothing else. Lights, water and grass height are worked out from the clock.
- **Sitting.** One person uses one place on a bench. If the bench breaks while someone sits, they stand up and the seat is removed.

## Interfaces

Put runtime code in `src/things/seagram-lofts-and-barrel-warehouse-park/`, with `thing.ts` and `index.ts`. Put Blender scripts, recipes, `plan.json` and checks in `tools/things/seagram-lofts-and-barrel-warehouse-park/`, and exports in `public/assets/things/seagram-lofts-and-barrel-warehouse-park/`.

### Provided

The service is `SeagramLofts`.

- `plan(number)` with 3 or 5 returns the outline, floors, bays, openings, homes, halls and doors. Every part has an evidence label: `measured`, `counted`, `inferred` or `chosen`.
- `parts(kind)` returns stable IDs and world positions. An unknown kind throws. Kinds are `window`, `opening`, `shutter`, `home`, `bench`, `tree`, `artifact` and `sign`. A window ID is `seagram/5/ne/r8/c17`.
- `home(id)` returns its openings, floors and lit state.
- `ready` resolves after the commit. `on(event, listener)` reports `ready`, `failed`, `released` and `water`, and returns a remover that is safe to call twice. Listeners run after the commit, and one that throws is logged and skipped.
- `detail(mode)` takes `auto` or `full`, and works only with `?qa`.

No wishlist item depends on this one. `light-industrial-units` wrongly lists block 67691658 as a factory. The register change below settles it, because both items read the register.

### Used

Only items with code may go in `requires`: `landmark-register`, `asset-pipeline`, `material-library`, `level-of-detail`, `ground-surfaces`, `exterior-door-family`, `interior-shell-kit`, `damage-model`, `physics-and-ragdoll`, `night-light-rendering`, `audio-system`, `game-clock`, `seasonal-phenology`, `surface-weather-layer` and `capture-harness`.

| Need | Service | If it is missing or refuses |
|---|---|---|
| Models | `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor`, imported from `src/things/asset-pipeline/index.ts` | Installed. It returns no service from the host |
| Walls that stop people and objects | `physics.outdoor.line(a, b, r, base, top)` | Installed. Use one record for each pier, brick stretch and large window group, and remove them on release. The rigid body solver reads the same grid, so thrown objects and vehicles meet them too |
| Brick, timber, steel, stone | `openMaterials`, `registerFinish`, `bind`, `surfaceAt` | Installed. Tint its brick, as listed under Art direction |
| Detail and rooms behind glass | `registerPart`, `registerOpening`, `prepareViews` | Installed |
| Paths, gravel, steps, lawn mound | `groundReady`, `supportsAt`, for reading only | `stageGround` only changes the blend of surfaces that already exist and throws `Unknown run` for others. New ground therefore goes through the map source, as below. The grating is this item's own mesh, flush with its path |
| Doors | Exterior door family `bind(owner, revision, records)` | Installed. Two records with role and stock `lobby`, width 0.91 m, height 2.284 m, `locked: true` and `authorize`. The revision must rise on every call. A record that clashes throws `Conflicting opening`, so catch it and keep the old block |
| Letters | None | The sign face generator makes only flat road-sign sheets from a closed list. Build the carved board, plaque, numerals and wall letters as this item's own models. The painted sign is a texture on the brick |
| Damage | `registerPart(definition, binding)`, `beginRepair` | Installed, but it finds panes only on the game's own buildings. Register this item's parts. Chain `locate`, as `src/things/exterior-door-family/damage.ts` does, so that a hit on a wall record finds its part |
| Homes | `apartment-unit-types`: `bind(source, revision, rows)` | A spec without code. This item owns the double-height rooms and upper floors. Until it exists, build the visible rooms from the plan here with the interior shell kit, with a kitchen run, sofa, table and lamps |
| Hall and mail room | `apartment-lobbies-and-mailrooms`, `apartment-corridors-and-cores` | Specs without code. Build the first 6.0 m of each entrance hall behind the glass, with a closed inner door |
| Trees | `city-tree-inventory`: `sites`, `standing` | A spec without code, and its source has no park trees. Until it exists, add the 41 positions to the trees in `tools/map.mjs`, after `clearLaneTrees` and `canopyFit`, which can move or drop trees. Each row starts with x, z and height. When the inventory exists, supply them to it as sites and remove these rows in the same change |
| Beds | `vegetation-placement-rules`: `query`, `fit` | A spec without code. Until it exists, place the clumps from `plan.json` with its spacing values |
| Seasons | `seasonal-phenology` | Installed, with `london-plane`, `ornamental-pear`, `red-oak`, `serviceberry`, `sumac` and `daylily`. It has one `ornamental-grass` profile for all three grasses. This item works out their height and winter standing from the clock |
| Sitting | `sitting-leaning-lying-poses`: `rest` | A spec without code. Until it exists, use `seat` in `src/actions.ts` |

### Changes to existing files

| File | Change |
|---|---|
| `src/geo.ts` | The bulge in `edgeRadius`. `RADIUS` and `PARK_REACH` keep their values |
| `tools/city-region.mjs` | `reach` becomes 1,712 and `regionKey` ends in `-seagram`, so old downloads are not reused |
| `src/physics.ts`, `src/buildings.ts`, `src/city-skyline.ts` | One new hook, `physics.replaceBlock(id)`. It adds the ID to one shared set and returns a function that removes it. `Architecture.update` skips the block and drops its live copy, and `CitySkyline.update` treats it as hidden. `Bounds.blocked` and `Bounds.adjust` skip walls whose `owner.b.id` is in the set, beside their `breached` test. Keep the set reachable from the plan, because the capture cameras build their own `Architecture` from it |
| `src/things/physics-and-ragdoll/world.ts` | The inner `grid` function of the world reader skips the same walls. Do not use `replaceWorld`. Its IDs belong to single wall spans, and it throws `already replaced` if a door or the damage model holds that span |
| `tools/map.mjs`, `tools/city-map.mjs` | The source of every map change. Milestone 1: the two lanes, and 67691658 becomes `apartments` with 11 levels at the same 28.77 m. Milestone 4: paths, gravel, steps, mound and trees. A hand edit to `campus.json` is lost at the next rebuild |
| `public/assets/campus.json`, `ground.bin`, the surface plans and the stream pages | Rebuilt output, committed together. `tools/map.mjs` writes the first three. Then run `tools/things/world-streaming/pack.mjs`, because the game reads the packed pages and not `campus.json` |
| `src/main.ts` | Add number 3's outline to the blocks given to `Hud`. It is not a map block, because an old copy would then need hiding too, so the drawn map would otherwise miss it |
| `src/sound.ts` | The `grating` step, in milestone 4 |
| `tools/things/landmark-register/city.mjs`, `city.json` | See below |

No existing code hides one city block, so `replaceBlock` is new. The set works by block ID, so it still holds after a tile unloads and its walls are made again, and another building can use it later. An unknown ID throws. If an equal hook already exists, use it. The fallback block changes wall colour, because `src/buildings.ts` colours `apartments` separately.

**Everyone who uses the edge.** `src/hud.ts`, `src/physics.ts`, `src/travel.ts`, `src/paths.ts`, `src/encounters.ts`, `src/stalls.ts`, `src/rail-bed.ts`, `src/layout.ts`, `src/park-choice.ts`, `src/park-gym.ts`, `src/park-stadium.ts`, the player controller's `sweep.ts`, `index.ts` and `ground.ts` in world streaming, `service.ts` in placement data and `tools/things/capture-harness/schema.mjs` all use `edgeRadius` or `insideWorld`. They pick up the new shape with no edit. The harness refuses a player pose outside the edge, so no case here can run before the bulge. The map tools use it too, so a rebuild includes more ground. A script found that 40 mapped blocks have a corner in the new area. They keep their present look.

One test needs new data. `tests/streets.test.mjs` requires every open traffic lane to end at least 135 m beyond the edge. A script over the 41 lanes found two ends that would fail, both on Caroline Street, at (1538.71, 907.34) and (1533.99, 910.23). Extend both by 60 m along the mapped street. The first end then lies near (1572, 957), 1,843 m from the centre, while the edge plus 135 m there is 1,816 m. The first of the two is the start of its lane, so the added length must also be added to that lane's two stop distances, 300.44 and 300.46, and to the 344.79 at which lane 34 joins it. The second is the end of its lane and shifts nothing. If a lane cannot be extended, end its traffic there and report the failure. Do not loosen the test.

These tests also read the edge and must pass: `area`, `albert-princess`, `bricker`, `city`, `city-perimeter`, `city-survey`, `garage-links`, `park`, `park-lake`, `park-transit`, `streets`, `streets-uptown` and `travel`. If a test fails because a newly included house has a real fault, correct that house's data.

**Register.** The only record today is the park, `seagram-lofts-and-barrel-warehouse-park`. Because the item's name contains "lofts", `policy()` calls the park a residence and lets in residents only. Add a `!t.leisure` test to that name rule only. The park becomes `grounds`, open at all hours, with a public zone. Add two residence records, `site-way-67691605` and `site-way-67691658`, with numbers 3 and 5, their real doors, 7 and 11 storeys and a `caretaker` role. Their zone is still named `public`, but its kind is `conditional` and it asks for a `resident` credential. Add both to this item's `crosswalk`. `forItem` then returns 1 + 2 = 3 records. The current record ID does not change. Rebuild through `import.mjs` and commit its output, because `city.test.mjs` compares it. Name this item in the `items` list of both new rows. Leave `mentions` and the test's counts of 247 wishlist places and 422 links alone, because they count links in the wishlist and not register rows.

## Coverage

This is one place in Waterloo. Everything is in tile `5_3`, which covers x 1280 to 1536 and z 768 to 1024 and already exists.

| Thing | Count |
|---|---:|
| Buildings | 2 |
| Small windows on front gables | 84 + 142 = 226 |
| Small windows on rear gables, inferred | 84 + 142 = 226, with a rear hall door in the same position as the front one |
| Large window groups | 36 + 48 = 84 |
| Homes | 40 + 63 = 103 |
| Trees | 41 |
| Benches | 12 |
| Machinery groups | 3 |
| Boardwalks | 2 |
| Sign places | 5: painted sign, lofts sign, plaque with its "5", number "3" and park name |

Nothing here is random except vent positions, lit homes, grass turns and tree turns. All use seed 303.

The garages and service shed behind the lofts are not part of the want line. Block 145890625 already exists. The other garages stay absent until the city's garage work adds them.

## Art direction

**Silhouette.** From Caroline Street the viewer sees two low brick gables with flat metal storeys behind them, the right one a third taller. The upper storeys must look clearly set back, because the shadow line between old and new gives the place its character.

**Materials.** Use the material library, with these chosen colours sampled by eye from the photographs.

| Surface | Colour and finish |
|---|---|
| Number 3 brick | Buff #B9A27A, individual bricks from #A48C66 to #CBB890, used wear |
| Number 5 gable brick | Lighter buff #C2AD84, used wear |
| Number 5 long sides | 65 percent buff and 35 percent red-brown #8E5B45, mixed brick by brick |
| Mortar | #A79C87, recessed 0.006 m |
| Shutters | Blue #3F6C8E, painted boards, faded 10 percent on the upper rows |
| Frames, number 3 sills | Off-white #E4E2DA |
| Pergolas, fences | Weathered dark timber #3A2E27 |
| Newer storeys | Beige metal #A8977F |
| Machinery | Dull galvanized steel #7F868A with rust at seams, 4 percent of the area |

Bricks are the library's 190 by 57 mm face with 10 mm joints. Brick arches use wedge-shaped joints, not a cut from the flat wall texture. Dark streaks run 0.3 to 0.8 m below sills. Keep the wall soft and uneven. It is old local brick and has no shiny surface.

**Detail.** Level 0 has real reveals, bars, shutters and teeth. Level 1 keeps reveals and shutters and bakes the bars and teeth. Level 2 keeps the outline, terraces and pergola posts. Change level only when the level-of-detail pixel test passes. No distance is a fixed switch point.

**Budgets.** Triangle figures are ceilings at full detail and are chosen. No cost of this site has been measured. In milestone 1, measure the frame time, triangles and draws at the sign pose and in block wide before the swap, and keep them as the baseline.

| Part | Calculation | Triangles | Draws |
|---|---|---:|---:|
| Number 3 | 168 × 220 + 36 × 500 + 14,000 walls + 20,000 timber + 8,000 new storeys | 96,960 | 24 |
| Number 5 | 284 × 220 + 48 × 500 + 16,000 walls + 16,000 timber + 8,000 new storeys | 126,480 | 24 |
| Park objects | Walls, benches, machinery, grating, signs | 46,560 | 16 |
| Rooms behind glass | 24 at most × 3,000 | 72,000 | 24 |
| **Total** | | **342,000** | **88** |

Level 1 may use 25 percent and level 2 may use 6 percent of each building's figure. Shadows may add at most 270,000 triangles and 64 draws, because rooms cast no sunlight shadow outside. Each exported wall bay stays under the pipeline's 32,000 triangles and 16 draws. Trees and grass are charged to their own services. Until those exist, the 41 trees use the game's present tree models, and grass may use 60,000 triangles in 4 draws.

Textures are PNG files embedded in the models, because the asset pipeline refuses any other image. They are not compressed in graphics memory. The painted sign uses one set of three maps of 2,048 by 1,024 pixels, 3 × 11,184,812 = 33,554,436 bytes with their smaller copies. Metal and timber share one 1,024-pixel set, and stone and signs share another, at 3 × 5,592,404 = 16,777,212 bytes each. The total is 33,554,436 + 2 × 16,777,212 = 67,108,860 bytes. Library brick is shared and is not counted here. The sign is 12.80 m wide and 16.36 − 13.20 = 3.16 m high. At 2,048 pixels it has 160 pixels a metre, so it uses 2,048 by 506 pixels. The other 518 rows hold the plaque, the carved board and brick-edge wear.

**Reference.** Render beside the approved brick entry of the material library and the campus-side warehouse at the CIGI Campus, if that is finished. The two sites came from the same distillery and must look related.

## Milestones

```json
[
  {
    "title": "Walkable edge, corrected records and solid building forms",
    "goal": "Extend the walkable edge around the block, fix the register and lane ends, commit the checked plan file, and replace the old block with both correctly sized buildings, with solid collision and safe loading."
  },
  {
    "title": "Brick gables, small windows and the painted sign",
    "goal": "Finish all four gable walls with piers, arches, frames, sills, shutters and brick teeth, and paint the worn SEAGRAM DISTILLERS sign into the brick of number 3."
  },
  {
    "title": "Long sides, terraces, timber and front doors",
    "goal": "Finish the large glazed openings, balcony rails, patios, pergolas, setback storeys, roofs, front doors, lofts sign, numbers and landmark plaque."
  },
  {
    "title": "Barrel Warehouse Park",
    "goal": "Build the lawns, paths, boardwalks, walls, water, benches, machinery, name sign, 41 trees and grass beds in their mapped places, with seasons, sound and seats."
  },
  {
    "title": "Lofts behind the glass, night, damage and final coverage",
    "goal": "Add the visible double-height homes and entrance halls, evening lights, breakable parts, weather and matching detail levels, then prove that every listed part is present within budget."
  }
]
```

## Acceptance checks

None of these checks has been run. Poses, distances and counts were calculated by script from the outlines, `ground.bin` and the new edge formula. The script also confirmed that no other mapped building crosses the lines of sight. It did not test trees, wires or signs.

**Common setup.** Use the capture harness on Ralph, in Chrome, with empty storage, 1,280 by 720 pixels, scale 1 and `?qa`. Unless a check says otherwise, use Wednesday 7 October 2026 at 12:00 in Toronto, sky `Clear` and seed 303. Wait for `game`, `fonts`, `terrain`, `pose` and `seagram-lofts/ready`. Write the time as `2026-10-07T12:00:00-04:00` in `when`, and 303 in `seed`. A case has one start time, so each other time or date below is its own case.

None of this item's test support exists today. Milestone 1 delivers it with `registerCapture('seagram-lofts', …)` in `setup`: the `ready` wait, `observe` for counts, events and state, and a fixture that hides traffic and passers-by. A case cannot call functions on the page, so the controls `failAsset`, `holdAsset`, `lit`, `detail`, `release` and `damage` are fields under `fixtures["seagram-lofts"]`, each with the tick at which it acts. The same controls are on `window.seagramQA` for a live `?qa` session. A failed asset must be rejected inside this item's loader, because the harness stops on any failed request or page error. Reloading also stops a case, so steps that reload use the live session. This item's meshes must also be drawn for fixed cameras, which load their own region.

A player pose is [east, south, yaw, pitch]. A fixed camera is [east, height, south] with [yaw, pitch], and does not follow the player or the aim. Its height is the game's own height. For fixed views, put the player at the sign pose. Yaw 0 looks north, positive yaw turns left and positive pitch looks down.

| Name | Pose |
|---|---|
| Sign pose, 36 m from number 3 | Player [1443.829, 815.077, 2.113, −0.181] |
| Gable pose, 33 m from number 5 | Player [1383.340, 819.085, 2.113, −0.250] |
| Side pose, 14 m from number 3 | Player [1381.363, 816.023, −2.603, −0.251] |
| Side wide | Fixed [1366, 9, 792], [−2.583, 0.140] |
| Block wide | Fixed [1478, 24, 790], [2.047, 0.189] |
| Door pose, 6 m from number 5's door | Player [1360.619, 833.683, 2.113, 0.017] |
| Board pose | Player [1310.000, 829.500, −2.540, −0.006] |
| Boardwalk pose | Player [1444.650, 794.100, 2.213, −0.017] |
| Machinery pose | Player [1445.000, 826.000, 1.947, 0.009] |
| Water pose | Player [1420.500, 806.500, 2.129, 0.066] |
| Park wide | Fixed [1468, 9, 792], [2.067, 0.242] |

1. **Milestone 1, data.** Run `node tools/things/seagram-lofts-and-barrel-warehouse-park/check.mjs --through 1`. It reports 2 buildings with areas of 1,254.2 and 1,222.2 m², 40 + 63 = 103 homes and 0 unlabelled parts. `forItem` returns 3 records. The park is open to everyone and both buildings are residences. A comparison of `campus.json` before and after shows only block 67691658, the two lane ends, the first lane's two stops, lane 34's join and whatever the wider ground download adds inside the bulge. The packed pages match a fresh run of `pack.mjs`. The full test suite passes.
2. **Milestone 1, player view.** At the sign pose, number 3 stands in front of the player with a peak 17.3 m above its base and a roof at 20.6 m. The pose is refused today, because it is 1,661.9 m from the centre and outside the present edge. Hold forward for 20 s. The player stops at the wall and does not enter it.
3. **Milestone 1, wide view.** In block wide, both buildings are visible. Number 5's roof is 28.77 − 20.6 = 8.17 m higher above its own base than number 3's. Every outline corner is within 0.25 m of the table. No part of the old block shows through.
4. **Milestone 1, edge of the world.** For 1,000 angles from 0.33 to 0.71 radians, the point 0.01 m inside the edge passes `insideWorld` and the point 0.01 m beyond fails. The largest edge is 1,711.2 ± 0.1 m. Then start at (1464.89, 816.14) with yaw −2.057, facing outward, and hold forward for 30 s. The player never passes the edge, never jumps more than 0.25 m in one tick and can walk back.
5. **Milestone 1, failed and late loading.** Run a case at the gable pose with the `failAsset` fixture on number 5 and without the `seagram-lofts/ready` wait, which would never pass. The old block stays, solid and drawn once, `observe` reports one `failed` event and other features keep running. Then, in a live `?qa` session, use `holdAsset`, travel to (0, 0), return, and release the held result. One new number 5 appears, and the late result adds nothing. Call this item's own `release` control, because the host can only stop every feature together. The old drawing, distant outline and walls return, and a dropped body rests against the old wall.
6. **Milestone 2, player view.** At the sign pose, both words and "SINCE 1857" can be read. The sign is 12.80 m wide and mortar joints run through the letters. Compare the view with the 2017 front photograph. The bays hold 5, 7 and 5 windows in five rows, with a shutter on the left of each. The park trees arrive in milestone 4. After that, only the centre bay and the sign must be clear in this view.
7. **Milestone 2, second player view.** At the gable pose, the player sees eight full rows and a short ninth. `parts('window')` for the north-east walls returns 17 × 5 − 1 = 84 and 17 × 8 + 7 − 1 = 142. No sign is painted on number 5.
8. **Milestone 2, wide view.** In block wide, the brick teeth, piers and parapet slopes are clear on both gables. Number 5 is slightly paler. At this distance of about 105 m the word "SEAGRAM" is still legible.
9. **Milestone 2, edge.** Run three cases at the gable pose, at 08:30, 12:00 and 16:30. Shutter and reveal shadows move with the sun and no wall flickers. From 1.0 m away, walk along the wall of number 5. Glass sits 0.12 m behind the brick, and no arch texture is cut through a brick.
10. **Milestone 3, player view.** At the side pose, number 3's long wall has six piers, five bays and six window groups in three rows. The middle row is 10.60 − 5.90 = 4.70 m high. A timber frame stands over each patio.
11. **Milestone 3, wide view.** In side wide, two storeys step back above the brick. The lower terrace is 2.5 m deep and has six timber posts. `parts('opening')` returns 6 × 3 × 2 = 36 for number 3 and 6 × 4 × 2 = 48 for number 5.
12. **Milestone 3, edge.** At the door pose, walk to the door and press E. It stays locked and gives the shared locked response once. The plaque and the steel "5" can be read from 2 m. Then use the board pose, 8.1 m from the lofts sign. The words "THE SEAGRAM LOFTS" can be read, and the sign's posts touch the ground within 0.01 m.
13. **Milestone 4, player view.** The boardwalk pose is at the east end of the second boardwalk and looks along it. Grass at least 1.4 m high stands on both sides ahead. Walk along it to (1423.92, 809.6), which is 25.9 m. The feet stay on the grating, and `floorType` returns `grating` for each step on it and `paving` on the path beyond. Repeat the still image at the machinery pose. The columns, drum and upright pipe are separate solid objects.
14. **Milestone 4, wide view.** Park wide shows two lawns, two boardwalks, the stone wall and the basin. `parts('tree')` returns 10 + 5 + 8 + 3 + 2 + 8 + 5 = 41 and `parts('bench')` returns 5 + 7 = 12. Map trees are within 0.10 m of the list and aerial trees within 1.0 m. No trunk stands on a path.
15. **Milestone 4, edge.** Use four cases. At the water pose on 7 October at 12:00 the water runs. A case that starts at 21:59 and runs 3,780 ticks, or 63 s, shows the pour stop between 22:00:00 and 22:00:02. On 20 October at 12:00 the basin is dry. On 2 April at 12:00, at the boardwalk pose, the grasses are 0.15 m high. Sit on the bench at (1432.14, 809.58) and stand up again. The hips rest at 0.45 m and the player does not enter the block.
16. **Milestone 5, evening view.** Use three cases at the side pose, at 20:00, 21:30 and 03:00, with lights at the default share, and read the count from `observe`. 103 × 0.35 = 36.05, so 36 homes are lit. At 21:30 the share is (35 + 15) ÷ 2 = 25 percent, so 103 × 0.25 = 25.75 gives 26. At 03:00, 103 × 0.03 = 3.09 gives 3. Lit rooms show a tall space, an upper floor edge and furniture with real depth.
17. **Milestone 5, wide view.** Use block wide at 20:00 with sky `Rain`. Brick is darker, wet paving reflects the lit windows, and no dark room appears lit in a reflection.
18. **Milestone 5, damage edge.** Use a live `?qa` session, because this check reloads. From the gable pose, walk to 5 m from the wall. With the `damage` control, take the pane at row 1, column 1 to condition 0. Only that pane changes. The game has no stone to throw, so then throw a held food item at the wall. It stops at the wall and does not pass through. Take one of the 16 sign patches to condition 0. Its bricks break and its paint goes, and the 15 others are unchanged. Reload, and both changes remain. Repair both through the damage model. The repaired patch has no paint.
19. **Milestone 5, matching detail.** At the sign, gable, side, boardwalk and block wide poses, capture `detail('full')` and `detail('auto')` with time, wind and light frozen. Also use the point 74 m from number 3, player [1476.376, 795.461, 2.113, −0.099]. Coverage must be identical, and no colour channel may differ by more than 1 of 255 at any pixel. Then walk from (1222, 700) to the park with the recorder on. Nothing pops.
20. **Milestone 5, performance.** At the sign pose and in block wide, outside the recorder, measure three runs of 30 s after 10 s of warm-up, with this item shown and hidden. It adds at most 342,000 triangles and 88 draws, at most 270,000 triangles and 64 draws in shadows, and at most 67,108,860 bytes of its own textures. The harness uses stepped frames, so take these times in a live session. Present trees and grass are listed apart. It adds at most 1.5 ms to the 95th percentile frame time, a chosen limit of 9 percent of a 16.7 ms frame. The shared performance budget also passes.
21. **Milestone 5, coverage.** Run `check.mjs` with no limit. Every count equals the Coverage table: 2 buildings, 226 + 226 small windows, 84 large groups, 103 homes, 41 trees, 12 benches, 3 machinery groups and 2 boardwalks. It lists each `inferred` and `chosen` part with its reason.

## Out of scope

- Homes that can be entered belong to `apartment-unit-types` and `enterable-interior-runtime`. Entry systems and mail belong to `apartment-lobbies-and-mailrooms`, and halls beyond the first 6.0 m belong to `apartment-corridors-and-cores`.
- The former museum and its barrel warehouse at 57 Erb Street West belong to `cigi-campus`. The cask building belongs to `sole-restaurant`, and the newer towers nearby belong to `barrel-yards-towers`.
- The Iron Horse Trail, the ION track, Caroline Street and its parking lot keep their own items. This item changes only the two lane ends.
- The 40 mapped blocks that the new edge reaches are not redrawn here.
- Tree growth, plant models and seasonal colour belong to `city-tree-inventory`, `vegetation-placement-rules` and `seasonal-phenology`.
- Residents, their homes and their leases belong to the population and housing items.
