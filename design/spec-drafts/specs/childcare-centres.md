# Childcare centres and home daycares

## Summary

Childcare centres get their fenced play yards, small furniture, cubbies, nap cots and walls of children's art. Bright Starts on the north campus comes first, because the spring 2026 city image shows its two yards clearly. Kids & Company beside it on Hagey Boulevard is the pattern for a centre inside a workplace. Plaza, church, house and school rooms follow, and a licensed home daycare gets one furnished room. Each centre has a day: families arrive around 8:00, children go out, eat, rest and leave before 17:30. Records cover all 144 licensed centres in Waterloo and Kitchener, and an estimated 259 licensed homes whose real addresses are never used.

## References

I read these on 24 December 2026. The licence of Kitchener's imagery forbids derived work, so nothing here is measured from it. The web search budget was used up, so I opened known pages directly.

| Source and date | What it shows | What to take |
|---|---|---|
| [Ontario licensed child care facilities](https://data.ontario.ca/dataset/licensed-child-care-facilities-in-ontario), snapshot of 31 October 2026 | 144 active centres: 49 in Waterloo and 95 in Kitchener. 73 take children for a full or half day, and 71 run only before and after school | The list of sites, names, addresses and program types. It has no capacities |
| [Region of Waterloo child care centres layer](https://utility.arcgis.com/usrsvcs/servers/fad117ba47bb47b68a916f95fac7cd2f/rest/services/OpenData/OpenData/MapServer/22), changed 1 May 2026 | 290 points, 172 of them in the two cities | Positions. 138 of the 144 licences match a point by address |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, copy of 16:39 UTC on 24 December 2026 | 11 `kindergarten` and 7 `childcare` objects in both cities | Outlines only |
| [City of Waterloo imagery](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026, read at 0.03 m per pixel | Yards, sheds, shade shelters, trike paths, mulch pits, walks and stalls at Bright Starts and Kids & Company. Yards at four other centres | Positions within 0.3 m, listed below |
| [Ontario Regulation 137/15](https://www.ontario.ca/laws/regulation/150137), consolidation from 1 July 2026 | Group sizes, staff ratios, room and yard area, cots, light, heat, fences, outdoor time and rest | The rules below |
| [Child Care and Early Years Act](https://www.ontario.ca/laws/statute/14c11), section 6 | A licensed home takes at most six children, at most three of them under two | The home room |
| [Licensing manual, part 4](https://www.ontario.ca/document/child-care-centre-licensing-manual), 23 January 2025 | Cots at least 45.7 cm apart, an aisle of 91.4 cm, 7.4 to 9.3 m² of building per child, and which fittings count as obstructions | Room planning |
| [Region's 2024 fact sheet](https://www.regionofwaterloo.ca/media/jfzfq4n2/licensed-child-care-fact-sheet-2024.pdf), December 2024 | 402 licensed homes with 2,249 spaces. Centre spaces by age. 155 of 237 centre sites are in public schools | Age mix and the number of homes |
| [Louise Kool & Galt](https://louisekool.com) product pages, undated | Sizes of Canadian daycare furniture | Dimensions only. Copy no design or logo |
| [Tiny Hoppers Williamsburg](https://www.tinyhoppers.ca/location/tiny-hoppers-kitchener-williamsburg/), 2026 | Open Monday to Friday, 7:30 to 17:30 | Default hours |
| [University preschool](https://uwaterloo.ca/psychology/early-childhood-education-centre), undated, and [Moppet](https://moppetpreschool.com/), undated | Sessions of 9:00 to 11:30 and 13:00 to 15:30, and of 9:10 to 14:30, both September to June | Half-day hours |
| [Kitchener 2026 imagery](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), CC BY-NC-ND | Kitchener yards | A visual check only |

**What I could not source.** I found no page with the licensed capacity of any centre, because the ministry's search form returned an error. I found no open floor plan, wall photograph, room list or opening hours for Bright Starts, and none for Kids & Company. The university's plan list, kept in `directory.json` of the building registry tools, names two floor sheets for Bright Starts under a restricted folder and one ground-floor sheet for Toby Jenkins, which asks for a sign-in. I opened none of them. The yard fences' height and material are not readable from above. No local count of arriving families turned up. Each of these has a chosen or inferred value below, and a later source replaces it.

The wish names 16 childcare and 8 kindergarten sites in Waterloo and 12 in Kitchener. Today's map holds only 18 such objects in both cities. The licence list is newer and complete, so it is the base. No reference game was copied and no footage was timed.

## Player experience

The player walks up a campus lot and sees bright green turf through black pickets. A narrow path loops round a wooden shelter, a boat stands in sand, and small tricycles are parked by a shed. Pushing the gate makes it swing and close by itself. At 8:00 the stalls by the door are full, and an hour later nearly empty.

Inside, everything is built for people a metre tall. Chairs reach the player's shin. Rows of cubbies hold coats and boots, under picture labels in place of names. Paintings hang in crooked rows and no two are the same. After lunch the lights drop and rows of low cots cover the floor.

Things to do here are walking, looking, pushing gates, moving chairs and breaking things. No work or care of children happens until the owners named below add it. This item shows no children. Until `children-and-toddlers` ships, rooms show coats and cots but no people.

## Behaviour and numbers

Values marked **chosen** have no source for this place. Distances are metres and times are local.

### The site record

One record per licence holds the ID, name, city, address, type, program, hours, groups, capacity with its evidence, building, unit, door, yards, barriers and revision. Evidence is `observed`, `interpreted` or `inferred`, the three that placement data accepts. Keep `chosen` and `candidate` inside `attributes`. A `candidate` part is not built.

| Type | Meaning | Example |
|---|---|---|
| `purpose` | Its own building | Bright Starts |
| `workplace` | A unit in an office or research building | Kids & Company |
| `plaza` | A shop unit | Tiny Hoppers Williamsburg |
| `church` | Rooms of a place of worship | Emmanuel at Brighton |
| `house` | A converted house | Little Oaks, 68 Alexandra Avenue |
| `school` | Rooms in a school. The school owns the building | Keatsway, before and after school |
| `campus` | A room in a university building | The preschool in the PAS building |
| `home` | A provider's own house | Seeded, never real |

By name and address I read about 28 of the 73 day centres as `school`. The builder confirms each against a school outline.

### Groups, rooms and capacity

| Age group | Largest group | Staff to children | Floor per child | Room, chosen | Fixed fittings |
|---|---|---|---|---|---|
| Infant, under 18 months | 10 | 3 to 10 | 2.80 m² | 5.4 × 6.0 = 32.4 m², plus a 5.4 × 3.2 m sleeping room | 3.66 m² |
| Toddler, 18 to 30 months | 15 | 1 to 5 | 2.80 m² | 7.0 × 7.0 = 49.0 m² | 6.11 m² |
| Preschool, 30 months to 6 years | 24 | 1 to 8 | 2.80 m² | 8.4 × 9.0 = 75.6 m² | 8.24 m² |
| Kindergarten | 26 | 1 to 13 | 2.58 m² | 8.4 × 9.1 = 76.4 m² | 8.70 m² |
| School age | 30 | 1 to 15 | 2.58 m² | The host room, at least 77.4 m² | None |

The regulation gives the first four columns. The rooms are chosen as the smallest plain rectangles that pass: a full preschool room needs 24 × 2.80 + 8.24 = 75.44 m². Its fixed fittings are six cubby units (2.75), a sink counter (1.44), five shelves (2.29) and three cot carts (1.76). Tables and chairs do not count, as the manual says. A room may be up to 1.4 times larger to meet a wall, also chosen.

**Capacity.** Use a sourced number first. Otherwise `N = floor(building area ÷ 9.3)`, the roomier end of the manual's range, label `inferred`. Then pick groups.

1. Start with `round(0.638N ÷ 24)` preschool, `round(0.293N ÷ 15)` toddler and `round(0.069N ÷ 10)` infant groups. The shares are the region's 4,303, 1,973 and 467 centre spaces out of 6,743.
2. While the sum exceeds N, remove one group of the age that is furthest above its share. On a tie remove the toddler group, then the infant one.
3. Then add the largest group that still fits, until none does.
4. If N is below 24, use one preschool group of N. If N is 0, refuse the site with `no-capacity`.

| N | Preschool, toddler, infant groups | Children placed |
|---|---|---|
| 5 | One group of 5 | 5 |
| 64 | 2, 1, 0 | 63 |
| 73, Kids & Company | 2, 1, 1 | 73 |
| 185, Bright Starts | 5, 3, 2 | 185 |
| 400 | 10, 8, 4 | 400 |

At 185 step 1 gives 5, 4 and 1 groups, or 190 children. Toddlers are 60 against a share of 54.2, so one toddler group goes. Then 10 places remain and one infant group fills them.

**Staff.** Full staff is the ratio rounded up for each group. Bright Starts needs 2 × 3 + 3 × 3 + 5 × 3 = 30. The regulation lets the ratio drop to two thirds in the first 90 minutes, the last 60 and in rest time, never for infants and never outdoors.

### Furniture

All models are original and made in Blender. Sizes are width × depth × height in metres.

| Model | Size | Count in a room |
|---|---|---|
| Chair, five seat heights | 0.37 × 0.37 × 0.38 at the 0.15 seat, 0.445 × 0.37 × 0.52 at the 0.25 seat | One per child |
| Table for eight | 1.52 × 0.76, top 30 mm thick | Children ÷ 8, rounded up |
| Round table | 1.22 across | One in each toddler room |
| Cot, full and toddler | 1.40 × 0.597 and 1.118 × 0.597, 0.13 high (chosen) | One per child over 18 months in a full-day group |
| Cot cart | 0.69 × 0.85 × 0.88, holds ten | Cots ÷ 10, rounded up |
| Crib | 0.99 × 0.67 × 1.02 | One per infant |
| Cubby, four places | 1.24 × 0.37 × 1.22 | Children ÷ 4, rounded up |
| Low cubby, six places | 1.24 × 0.37 × 1.02 | Toddlers ÷ 6, rounded up |
| Change table with steps | 1.22 × 0.57 × 0.99 | One in infant and toddler rooms, beside a sink |
| Shelf with bins | 1.24 × 0.37 × 0.61 or 0.71 | 2 infant, 4 toddler, 5 preschool |
| Book display | 0.77 × 0.39 × 0.36 | One |
| Play kitchen, three parts | Fridge 0.40 × 0.40 × 0.87, oven 0.40 × 0.36 × 0.63, sink 0.40 × 0.36 × 0.62 | One set in toddler and preschool rooms |
| Sand and water table | 1.14 × 0.61, 0.46 or 0.61 high | One |
| Double easel | 0.58 × 0.51 × 1.25 | One in preschool rooms |
| Tricycle | 0.69 long, 0.51 wide, 0.61 high | Yards only |
| Outdoor table | 0.76 × 0.76 × 0.46 | Yards only |

Seat heights are 0.15 for infants, 0.20 for toddlers, 0.25 for younger preschoolers, 0.30 for older ones and 0.36 for school age. Table tops are chosen at 0.20 m above the seat, so 0.35 to 0.56 m. That stays inside the supplier's 0.33 to 0.79 m.

**Rest layout.** Preschool cots stand in four rows of six, 0.457 m apart, with a 0.914 m aisle after the second row. They take 6 × 0.597 + 5 × 0.457 = 5.87 m by 4 × 1.40 + 2 × 0.457 + 0.914 = 7.43 m. Fifteen toddler cots in three rows of five take 4.81 by 4.73 m. Infant cribs in two rows of five take 5 × 0.67 + 4 × 0.457 = 5.18 m by 2 × 0.99 + 0.914 = 2.89 m, inside 5.4 × 3.2 m. For any count, fill rows of six or five and give every second row an aisle. During rest, tables stand folded beside the wall and chairs stack in fours, both chosen.

**Walls.** Each child has one sheet of art, 0.28 × 0.216 m, on lines at 0.9 and 1.25 m, tilted by up to 2°. The tilt and heights are chosen for a child's eye. Make 64 original drawings in one image. With four paper colours and mirroring they give 64 × 4 × 2 = 512 looks, so no centre repeats one. Skip mirroring where a drawing has a letter. Never use a real child's drawing or name. Each cubby has a picture label, such as a duck or a kite, from 32 original ones. Each room posts a fire plan, a two-week menu and the group's ratio. The entrance shows a plain blue decal reading "Licensed child care", our own layout.

**Light.** The regulation asks for at least 550 lux and 20 °C. The game's lamps do not use that scale. In `night-light-rendering` a lit point reaches full brightness at a `lux` of 20, so 550 would burn every surface white. Aim for 20 on that scale in play and 2 at rest, a tenth, chosen so that staff can still see each child. Read it with `at(point, normal).lux`, which counts registered lamps and no daylight.

### Bright Starts

The building is block 368656349, with a footprint of 1,723 m². `floor(1723 ÷ 9.3)` is 185. The two yards hold 1,036.9 m², and 1,036.9 ÷ 5.6 is also 185. That agreement supports the estimate but does not prove it.

Use today's room frame: `east = −236.312 + 0.8990u + 0.4382v`, `south = −784.422 − 0.4382u + 0.8989v`. The drawn floor is at 9.375, and the player's feet rest on the base at 9.35. The registry's list names two floors and the game's map has one. No source shows the second, so build one. Each room is a rectangle `[u0, v0, u1, v1]`. I checked in Node that all lie inside the outline and that none overlap.

| Room | Rectangle | Size |
|---|---|---|
| Preschool 1, 2, 3 | [−37.5, −15.9, −28.5, −7.4], [−28.3, −15.9, −19.3, −7.4], [−19.1, −15.9, −10.1, −7.4] | 76.5 m² each |
| Preschool 4, 5 | [−37.1, −4.7, −28.1, 3.8], [−27.9, −4.7, −18.9, 3.8] | 76.5 m² each |
| Children's washrooms | [−18.7, −4.7, −13.3, 3.6], [9.6, 7.1, 15.0, 16.0] | 44.8 and 48.1 m² |
| Kitchen and laundry | [−9.9, −15.9, 1.4, −7.4] | 96.1 m² |
| Stores | [−13.1, −4.7, −7.9, 3.6] | 43.2 m² |
| West corridor, link, east corridor | [−37.6, −7.2, 1.4, −4.9], [−3.5, −4.7, −1.1, 4.4], [−7.0, 4.6, 38.0, 6.9] | 2.3 to 2.4 m wide |
| Entrance hall, office | [−7.0, 7.1, 1.0, 16.0], [1.2, 7.1, 9.4, 16.0] | 71.2 and 73.0 m² |
| Toddler 1, 2, 3 | [15.2, 7.1, 21.2, 16.0], [21.4, 7.1, 27.4, 16.0], [27.6, 7.1, 33.3, 16.0] | 53.4, 53.4 and 50.7 m² |
| Staff room, movement room | [1.4, −5.5, 12.8, 4.4], [13.0, −5.5, 26.9, 4.4] | 112.9 and 137.6 m² |
| Infant 1, 2 | [27.1, −5.5, 32.5, 4.4], [32.7, −5.5, 38.0, 4.4] | Play to v 1.1, sleeping room from v 1.2 |

The plan is chosen, but it meets three things in the image. The fence between the two west yards touches the wall at v −6.07, the middle of the west corridor. The infant yard's south corner touches the east wall at v 5.67. And the front recess lies at the entrance hall. So put a 0.91 m exit at (−273.35, −773.77), v −6.65, at the end of the west corridor. It opens on the north half, because a door in the middle would be cut in two by the fence. Put one at (−199.08, −795.56), v 6.30, at the end of the east corridor, and one from Infant 2 to its yard at (−202.06, −801.68). The main door is at (−232.97, −767.97), `interpreted`. Keep today's only door at (−260.31, −765.72) as the staff door. There is no corridor behind it. Its porch of 2.8 × 2.0 m opens into Preschool 4, so it is also that room's exit.

The image shows a flat grey roof, a white parapet and seven curbed wells with equipment. Walls are not visible. Use buff brick below a white fascia, chosen to match the parapet, with windows of 1.50 × 1.30 m whose sills stand at 0.60 m, chosen so that a child can look out. Ceilings are 3.0 m, also chosen.

### The yards

All points are `observed` within 0.3 m unless marked.

| Part | West yards | East yards |
|---|---|---|
| Outline | (−296.49, −776.00), (−279.90, −783.89), (−277.90, −782.21), (−268.02, −763.91), (−262.50, −766.80), (−262.40, −763.00), (−284.20, −751.40) | (−204.40, −806.48), (−187.65, −814.80), (−179.25, −791.55), (−192.90, −784.20), (−198.95, −781.50), (−198.95, −784.51), (−202.58, −791.84), (−198.30, −793.97) |
| Area | 551.6 m², split 241.3 north and 305.8 south (the strip under the fence is the rest) | 485.3 m², of which the infant yard is 88.0 |
| Inner fence | (−273.60, −773.00) to (−291.00, −764.75) | (−196.80, −809.70), (−192.30, −800.10), (−196.20, −797.10), (−198.60, −796.50) |
| Shade shelters, 3.1 × 3.7 | (−278.40, −777.20), (−286.05, −775.25), (−276.75, −765.65), (−273.15, −767.15) | (−200.25, −802.65), (−192.75, −792.45) |
| Sheds | (−290.70, −768.20), (−287.85, −761.90), each 3.3 × 3.1 | (−194.70, −799.80), 4.0 × 2.8 |
| Mulch pit with a small green slide | 5.1 across at (−281.10, −758.15) | 4.5 across at (−182.85, −794.25) |
| Trike path | A pale concrete loop in each half, 2.2 wide | A grey figure of eight, 1.4 wide, with a wooden bridge |
| Other | A wooden boat in sand at (−293.55, −774.05), planters, logs, tyres, small tables | A sand area at the building's south-east corner, planters, a table |

The ground between is artificial turf, which stays green all winter where bare. The fence is `inferred` as black steel pickets 1.524 m high. The law asks for 1.2 m, and I chose the city's stock five-foot size. Pickets are 20 mm wide with 90 mm gaps. The 18.4 m of the north side throws a wide solid shadow, so it is a board fence 1.83 m high, `interpreted`. Gates are 1.0 m wide, open outwards, close by themselves within 5 s and have the latch at 1.40 m, all chosen. Four are needed: (−262.45, −764.90) at the notch by the staff door, (−274.96, −772.36) in the west inner fence so that children reach the south half, (−198.95, −782.30), and (−197.40, −796.80) in the infant fence so that Infant 1 gets in from the east corridor.

**Stalls.** The image shows two rows of yellow stalls in front that the game lacks. The north row starts at its first divider (−229.07, −762.55) and has 18 stalls of 2.71 m towards the unit direction (0.894, −0.448). Each is 4.96 m long. The first stall is the accessible one. The south row starts at (−239.20, −745.20) and has 22. Both rows extend south from those lines, which leaves an aisle of 6.0 m.

**How many go out.** A yard holds its area ÷ 5.6, and never more than 64 children: 43 in the north half, 54 in the south half, 64 in the east yard (70 by area) and 15 in the infant yard.

### Kids & Company

It is in the Toby Jenkins building, block 170097694. The yard lies against the building's east wall, 245.9 m² or 43 children. Its outline runs (−485.86, −1055.04), (−477.22, −1059.43), (−470.13, −1062.27), (−466.17, −1061.56), (−463.90, −1057.17), (−461.78, −1053.34), (−471.83, −1048.38), (−477.93, −1044.98), (−480.76, −1044.70). Two inner fences make three parts: (−476.9, −1059.7) to (−471.8, −1048.7), and (−483.5, −1050.4) to (−474.4, −1054.3). It has dark green turf, a grey shed of 2.8 m at (−463.48, −1054.05), and three blue square shades of 3.7 m at (−477.78, −1056.32), (−469.99, −1055.89) and (−474.81, −1050.65).

Outside it stand 13 pale stone blocks, about 1.05 × 0.60 × 0.60 m. The height and depth are chosen. Their middles are (−465.54, −1062.13), (−463.82, −1060.43), (−462.85, −1058.53), (−461.92, −1056.60), (−460.78, −1054.33), (−460.13, −1051.78), (−462.06, −1050.23), (−464.55, −1048.95), (−467.24, −1047.59), (−469.71, −1046.26), (−472.12, −1045.27), (−474.10, −1044.62) and (−476.79, −1043.99). The gaps between middles run from 2.08 to 3.01 m. The widest leaves 1.96 m, so a careful driver can squeeze a 1.76 m car through. Keep that, because it is what stands there.

No source gives the unit. Use the ground floor along the 38.3 m wall from (−486.17, −1054.37) to (−468.69, −1020.28), 17.8 m deep. That is 682 m², which gives 73 children. The building's only door in the game is on the far side, at (−524.97, −1034.75), and its campus interior fills the whole floor. So the unit needs its own front door at (−474.31, −1031.23) and a yard door at (−482.00, −1046.24), both chosen points on this wall, and each inner fence needs a gate 1.0 m wide.

### Yards and barriers elsewhere

In Waterloo trace each yard from the image. Where no usable image exists, which is all of Kitchener, make a rectangle of `5.6 × ceil(N ÷ 2)` m² beside the unit, on the side away from the street, label `inferred`. Half the children go out at once, chosen because that works at Bright Starts. For 15 children this gives 45 m², and for 185 it gives 521 m². If no such space is free, the record says `yard-unresolved` and nothing is drawn.

From 1 January 2027 the regulation asks for a barrier between vehicles and the centre and yard, but not at centres licensed before then. So never infer one. Where a centre opens later, place blocks with middles 2.5 m apart. The gap of 1.45 m stops the narrowest car, which is 1.76 m wide.

### Home daycare

A home takes at most six children, three of them under two. The room is the living room or finished basement, whichever the house has, with at least 6 × 2.80 = 16.8 m² free, chosen by copying the centre rule. It gets two cribs, four cots stacked in a corner, one table for eight, six chairs, a row of six hooks, one shelf with bins, a 0.75 m gate at the stairs and up to 12 sheets of art on the fridge and one wall. A small sign by the door belongs to `home-business-occupations`.

The region has 402 licensed homes. Kitchener and Waterloo hold 0.644 of its people, a share I worked out from remembered 2021 census counts. That gives 402 × 0.644 = 259 homes: 176 in Kitchener and 83 in Waterloo, label `inferred`. Rank all houses with a private yard and a free room by a hash of building ID and the text `home-care-1`. Take them in order, skipping any within 120 m of one already taken, a chosen spacing. The audit prints the result only as our own fiction. Never store a provider's name or address.

### The day

Use the centre's own hours. The default is Monday to Friday, 7:30 to 17:30, closed on public holidays. Read `holidays` from the clock's calendar, not `closed`, which also covers university breaks. The times inside the day are chosen and meet the regulation's two hours outdoors and at most two hours of rest.

| Time | State | Rooms |
|---|---|---|
| Before 7:30 | `closed` | Dark, tidy |
| 7:30 to 9:00 | `arrival` | Full light. Coats fill the cubbies as children come |
| 9:00 to 11:50 | `morning` | First outdoor turn 9:20 to 10:30, second 10:35 to 11:45 |
| 11:50 to 12:30 | `lunch` | Tables set |
| 12:30 to 14:30 | `rest` | Cots out, blinds down, a tenth of the light. Infant rooms follow no timetable |
| 14:30 to 15:30 | `afternoon` | First outdoor turn 14:50 to 15:50 |
| 15:30 to 17:30 | `departure` | Second outdoor turn 15:55 to 16:55. Coats leave |
| After 17:30 | `closed` | Tidy until the next day |

Each turn pair gives 70 + 60 = 130 minutes. In turn one at Bright Starts, Preschool 1 uses the north half and Preschool 2 and 3 the south, 24 and 48 children. The three toddler groups use the east yard, 45 children, and Infant 1 its own yard. In turn two Preschool 4 and 5 go out with Infant 2.

A turn stays indoors when rain or freezing rain is at least 0.5 mm an hour, there is a thunderstorm, the wind chill is below −20, or the air is above 35 °C. All limits are chosen. Test them once at the start of the turn and then every 10 minutes.

A half-day centre has the states `closed`, `arrival`, `morning` and `departure` for each session, with 20 minutes to arrive and 10 to leave, both chosen. It has no cots. It opens on school days from September to June, by the shared rule in [Collector streets](collector-streets.md).

### Families arriving

`planAt(siteId, instant)` returns children present, families arriving and cars standing. No local count exists, so the shares are chosen: 90 percent of places are used on a day, 1.25 children come per family, and 85 percent of families drive. Younger children cannot walk far, so the share is above the school one.

`children = round(0.90N)`, `families = round(children ÷ 1.25)`, `cars = round(families × 0.85)`. Round halves up.

| N | Children | Families | Cars in a day | Most standing, morning and evening |
|---|---|---|---|---|
| 5 | 5 | 4 | 3 | 1, 1 |
| 16 | 14 | 11 | 9 | 2, 2 |
| 64 | 58 | 46 | 39 | 6, 6 |
| 185 | 167 | 134 | 114 | 17, 15 |

With `t` in minutes after 7:30, the share that has arrived is `t² ÷ 2700` up to 30 and `1 − (90 − t)² ÷ 5400` up to 90. So arrivals peak at exactly 8:00, as the wish asks. The 90 minutes are the regulation's arrival period. In the evening `t` counts from 15:30. The share gone is `t² ÷ 10800` up to 90 and `1 − (120 − t)² ÷ 3600` up to 120, with the peak at 17:00.

A parent brings the child in, hangs up the coat and talks for a moment, so a car stands 7 minutes in the morning and 8 in the evening, both chosen. Cars standing at `t` are `round(cars × share(t)) − round(cars × share(t − 7))`. At 8:05 this is round(114 × 0.4398) − round(114 × 0.2904) = 50 − 33 = 17. For other opening hours keep the same shapes from the opening time and to the closing time.

Until `parents-and-young-children` and `traffic-driver-ai` ship, show those cars as still cars. Follow the method in [School drop-off](school-drop-off-loops.md): a `Car` in `motors.map` without a `parking` key, with walls in `phys.outdoor`. They cannot be entered, stolen or saved. `Grid` has no way to remove an item, so take a car and its walls out of every cell of both grids when it goes. Add or remove one only when unseen, at least 12 m away, or more than 206 m off. Fill the free ordinary stalls nearest the door. At Bright Starts the 17th nearest is 24 m away, by the south row's eleventh stall. Never use an accessible stall. Seed the body and colour by site, date and stall. Show at most 40 such cars in all, chosen to hold two large centres (2 × 17 = 34). Count them inside the limit of 90 that school drop-off set, so that the two items together never show more than 90.

### Doors

The main door is meant to be locked all day, with a buzzer, and opened by staff between 7:30 and 9:00 and between 15:30 and 17:30. `property-access-and-keys` owns that rule. Until it ships, every door opens as it does today, so the player keeps a building they can already enter. Exits always open from inside.

## States and edge cases

- **Skips and reloads.** The state, plan and coats depend only on site, clock and weather. A time skip lands in the right state at once. Nothing is saved except changed furniture, which its owners save.
- **The player is in the room at a change.** Move furniture only when the room is unseen or the player is at least 12 m away behind a wall. Lights and blinds change at any time, over 10 s in ten steps, because each change rebuilds the list of fixed lamps. If a cot's place is taken by the player, a body or a moved object, leave that cot on its cart.
- **Moved or broken furniture.** A changed piece stays where it was left and drops out of the daily layout until its owner restores it. A broken cot is not replaced the same day.
- **Holidays, closures and weekends.** `closed` all day. `closures-and-snow-days` may close a centre for a date once it exists.
- **Snow.** The weather layer covers turf and paths. Trikes go into the shed when snow is deeper than 0.05 m, chosen, and the visible ones are hidden while unseen.
- **Fewer stalls than cars.** The rest are reported as `overflow` and not drawn.
- **A stall is taken.** Skip it and use the next.
- **Two programs at one address.** Nine day centres share an address with a before-and-after program. Keep two records and one yard.
- **A licence without a position.** Six records did not match a point. Placement data accepts only rows with an anchor, so keep them in this item's own `unplaced.json`. They draw nothing.
- **A centre closes or a new one opens.** The next edition of the list retires or adds the row. Placement data refuses retired rows in the active set.
- **Unknown input.** An unknown site or room throws a named error. So does a time or N that is not finite, or an N below 0.
- **Setup fails.** One error in a feature's `setup` stops every feature. Catch errors, return a service with no sites and `ready` false, and leave today's building in place.
- **A new shell fails to load.** Keep the old drawing and its wall barriers together. Replace both or none.
- **A yard part fails.** Fences, gates and props of one yard publish together. On failure show none of them, send one `failed` event and try again at the next load. The turf and paths are part of the built ground, so they stay.
- **Late results and restart.** Drop a late load by its revision. Cleanup removes models, lamps, still cars, walls and listeners. Starting twice leaves one of each.
- **Missing providers.** If the built ground lacks a yard's surface codes, that yard is not drawn. Without a chair, cot or art file, use the furniture contract's plain fallback and report it.
- **Violence.** This item adds no children and no behaviour towards them. Their owner decides.

## Interfaces

Put `thing.ts` and `index.ts` in `src/things/childcare-centres/`, Blender scripts and tools in `tools/things/childcare-centres/`, and models and records in `public/assets/things/childcare-centres/`. Start with `requires` holding `placement-data`, `ground-surfaces`, `game-clock`, `environment-state`, `night-light-rendering`, `weather-system`, `temperature-and-comfort`, `level-of-detail`, `material-library`, `door-handling`, `sign-face-generator` and `physics-and-ragdoll`, which have code. The three dependencies have specs but no code today. They finish before this item, and their IDs join `requires` then. An unknown ID stops the whole game.

### What this item uses

- [Building shell generator](building-shell-generator.md): `planShell`, the `build` command, `stageShell`, `shell` and `onShell` for Bright Starts, houses and any purpose-built centre. Supply the footprint, the 0.60 m sills and all five doors. Add the doors to the layout's `doors` too, because the game loads an interior within 42 m of one, and the only door today is 87 m from D.
- [Room furnishing generator](room-furnishing-generator.md): `registerFamily` for the models above, and `registerProgramme` for each room type. Then `prepare`, `publish` and `release`. It keeps 0.90 m of free path. This item sends the two layouts, play and rest, and which one applies.
- [Commercial unit tenancy](commercial-unit-tenancy.md): `find`, `unit` and `hours` for `plaza`, `workplace` and `church` sites. It owns the lease, and its hours win over the default.
- [Furniture asset contract](furniture-asset-contract.md): `define` and `fit` for each model.
- [Placement data](placement-data.md): `register('childcare-centres', 'sites')`, `query` and `coverage`. Release every handle.
- [Ground surfaces](ground-surfaces.md): `stageGround` changes only known Ring Road curb runs and throws `Unknown run` for the rest, so do not use it. Add named polygons through `corrections(add)` in `tools/things/ground-surfaces/corrections.mjs`, then run that folder's `build.mjs` and `scan.mjs`. Paths are code 3, mulch 2 and stalls 5. Turf and sand have no code, so milestone 3 adds the next two free ones to the ground shader, `floorType` in [sound.ts](../../src/sound.ts), the weather layer's family list and the physics class map. Never paint over code 8, the cut under a building, and lay no thin mesh on top.
- [Door handling](door-handling.md): `bind` with `exterior` records for the closing gates. This item owns each leaf, its joint and its 5 s closer until a fence item takes the run.
- `night-light-rendering`: `register` for the room lamps, and `dimmer` for rest.
- [Ornamental and heritage fences](ornamental-and-heritage-fences.md) and [Chain link fences](chain-link-fences.md) draw a run once they have code. Until then this item draws its own picket and board panels. Give each run one owner, and switch in one step.
- [Environment state](environment-state.md): `at(point)` for rain, storms, snow depth, air and wind. Pass that reading to `derive` of [Temperature and comfort](temperature-and-comfort.md) for wind chill, which is null above 0 °C. [Weather system](weather-system.md) feeds the same readings.
- [Sign face generator](sign-face-generator.md) for the name in plain letters, the decal and posted sheets. Its faces come from a catalogue built offline, so add each one in `tools/things/sign-face-generator/`. No text can be made during play. Draw no company logo.
- [Level of detail](level-of-detail.md): `registerPart` with proofs, and `registerOpening` for windows.

### What this item provides

- `site(id)`, `sitesIn(bounds)` and `siteAt(buildingId)` return immutable records.
- `rooms(siteId)` returns rooms with group, outline, doors, stations and the current layout. Stations are named points: `change`, `snack`, `sink`, `cubby`, `cot-3`, `art`, `gate`.
- `stateAt(siteId, instant)` returns the state, each group's place (room or yard) and the reason a turn stayed indoors.
- `planAt(siteId, instant)` returns children present, families, cars standing and the evidence of each input.
- `guardians(siteId, instant)` returns, for each group, the number of children and the staff posts required then. `fight-or-flight-response` needs this, because a worker on duty counts as a parent for those children. Its `relate(provider)` needs people, not numbers, so `job-daycare-worker` names who fills each post.
- `yard(siteId, partId)` returns outline, capacity, gates, fixtures and trike path.
- `doorPlan(siteId)` returns the main door, a waiting point outside, the cubby point inside and the walking line between them.
- `replaceCapacity`, `replaceHours`, `replacePlan` and `replaceStaff` work only for the owners below.
- `on(event, listener)` returns a function that stops it. Events are `ready`, `state`, `layout`, `turn`, `overflow` and `failed`. A listener that throws does not stop the others.

### Who takes over what

- `job-daycare-worker` depends on this item. It takes rooms, stations, `guardians` and the state, and owns the tasks for snack, nap, diapers and pick-up talks.
- `parents-and-young-children` depends on this item. It takes `planAt` and `doorPlan`, and replaces still cars with families that walk in. Never run both for one site.
- `children-and-toddlers` and `childrens-play` own children and their play. `strollers-and-baby-carriers` and `toys-and-kids-items` own those objects.
- `playground-equipment` owns full-size play structures. Hand it the two small slides when it ships.
- `surface-parking-lots` owns lots. Give it the 40 stalls. Until then this item keeps both rows in its own records and draws them with `paint` and `accessMark` from [streets-paint.ts](../../src/streets-paint.ts). Do not add them to `tools/streets-parking.json` for lot 133946120. [stalls.ts](../../src/stalls.ts) skips every stall outside its lot's outline, and all 40 middles are outside that one.
- `toby-jenkins-building` owns that building, and takes the unit outline. `elementary-schools`, `places-of-worship` and `private-schools-and-trade-centres` own their buildings, and take `rooms`.
- `home-business-occupations` owns the sign and the choice of which homes have a business. It takes the home room from here, and its list replaces the seeded one.
- `criminal-record-and-checks`, `work-shifts-and-pay` and `business-hours-and-staffing` own hiring, pay and rosters.

### Existing game

Bright Starts is one of the buildings the player can enter. [buildings.ts](../../src/buildings.ts) draws it as a plain campus block, and [interiors.ts](../../src/interiors.ts) fills it with a plain campus interior. When the new shell is ready, remove the old drawing and its wall barriers in the same step, and restore both on failure. It has no part in the distant skyline, which holds only city buildings of 12 m or more and one campus tower. Keep the block, its ID, `visit` and its registry entry, code BSC. Its name on maps does not change.

For the Toby Jenkins unit, `buildInterior` must leave the unit's rectangle out of the campus interior. Add its two doors to the building's `entries` through `tools/map.mjs`, and keep them at least 9 m apart.

The yards are grass today, with no fence, tree or prop. All 40 stall middles are on grass or soil. The asphalt lane from (−177.55, −779.40) to (−266.70, −737.78) runs between the rows and covers up to 2.3 m of the north stalls' open ends. Keep that lane. No car, person or bus route of today crosses a yard. Run `tests/rooms.test.mjs`, which walks every enterable building, `tests/streets.test.mjs` and `tests/traffic.test.mjs`, after the change.

## Coverage

Four licensed programs lie within 1,300 m of the play centre (−21.24, 30.51), and all four get their places.

| Program | Distance from the centre | What is built |
|---|---|---|
| Bright Starts | About 830 m | Building, rooms, yards, stalls, day |
| Preschool in the PAS building | About 270 m | Record and half-day state. Furniture once the campus room registry names its room |
| Kids & Company | 1,160 m | Unit, yard, stone blocks, day |
| Keatsway before and after school | 1,128 m | Record and room programme for `elementary-schools` |

Outside the circle, every one of the 144 licences has a record. 28 day centres and 21 school-only programs are in Waterloo, 45 and 50 in Kitchener. All 73 day centres get groups, rooms, hours, a type and either a yard or a stated reason. The first outside is the Waterloo Co-operative Preschool at 22 Bridgeport Road West, about 1,420 m away. When the play area grows to include a site, its record builds the place without new code.

In the image, three more sites show how much the yards differ, and each serves as a type sample. The house-like centre at 368 and 372 Erb Street West has earth yards under conifers with green-roofed shelters. Little Oaks has split turf behind a board fence. Emmanuel at Brighton has about six small mulch yards round the church with hip-roofed shelters.

The audit prints counts by city, type, evidence and reason, and lists every site with an inferred capacity. Homes total 259 across both cities. The number inside today's play area is what the ranking puts there, and the audit prints it.

## Art direction

Nothing here should look like a toy shop. Centres are clean, worn and crowded. Wood furniture is pale birch plywood, #D9BE94, roughness 0.55, with rounded corners of 12 mm and visible ply edges. Chair shells are moulded plastic in dull blue #3F6F9F, green #5B8C5A, yellow #D9A93A and red #B0483F, roughness 0.45, one colour per room. Cot fabric is blue mesh #4C78A8 with sag of 15 mm at the middle and grey plastic corners. Bins are clear, and hold sorted shapes.

Wear is where hands and wheels go. Chair feet are scuffed, table edges have paint specks, cubby edges are rubbed pale at 0.5 to 0.9 m, and walls carry grey trike marks below 0.3 m. Seed wear by object so that two chairs never match.

Paintings are brush marks, dots, handprints and simple suns and houses, on white, yellow, blue and green paper, held by tape at two corners. The top corners curl by 5 mm. Drawings are original and look made by three-year-olds, not by an adult being cute. A close view must show paint thickness.

Turf is #4F8A3C with a flat, even pile of 25 mm and visible seams every 3.66 m, the usual roll width, chosen. It must differ from the lawn outside. Mulch is brown #6B4B35 and spills 0.2 m onto the path. Shelters are weathered cedar, #8C7355, on 0.14 m posts. The slide is green #3E8E41 plastic, slightly faded on top.

Judge the furniture next to the approved Arts Quad bench, and the Bright Starts walls next to the approved brick window bay, both from [Approved reference assets](art-reference-set.md).

| Model | Triangles at high, middle and low detail |
|---|---|
| Chair | 900, 260, 60 |
| Table | 700, 180, 44 |
| Cot | 520, 140, 24 |
| Crib | 1,900, 500, 80 |
| Cubby unit with coats | 1,100, 280, 60 |
| Shelf with bins | 1,400, 350, 60 |
| Kitchen part | 1,000, 260, 50 |
| Other furniture | 900, 240, 50 |
| Tricycle | 3,200, 800, 140 |
| Shelter | 3,000, 800, 120 |
| Shed | 1,600, 400, 60 |
| Slide unit, boat | 6,500 and 4,000, then 1,700 and 1,000, then 240 and 160 |
| Fence panel of 2.4 m, gate | 420 and 1,100, then 120 and 300, then 12 and 40 |

A full preschool room at high detail holds 24 cots (12,480), 24 chairs (21,600), 3 tables (2,100), 6 cubbies (6,600), 5 shelves (7,000), 3 kitchen parts (3,000), 3 cot carts (2,700), an easel, a book display and a sand table (2,700). That is 58,180 triangles, so the limit is 60,000 and 10 draws. A room seen through a door or window uses middle detail, at most 16,000 and 6 draws. The worst view inside has one full and three such rooms, 60,000 + 3 × 16,000 = 108,000 triangles and 10 + 3 × 6 = 28 draws.

The west yard holds 4 shelters (12,000), 2 sheds (3,200), one slide and one boat (10,500), 6 trikes (19,200), 8 planters and tables (7,200), 93.6 m of fence in 39 panels (16,380) and 2 gates (2,200). That is 70,680, so a yard may use 75,000 triangles and 14 draws. The building hides the east yard from the west one. From the front lane both yards are over 25 m away and use middle detail, at most 2 × 20,000 = 40,000.

Two images of 2,048 × 2,048 hold the furniture colours and the drawings. At one byte per pixel with smaller copies they take 2 × 5.59 = 11.2 MB, so the limit is 12 MB. Other surfaces come from the material library.

All these limits are sums of chosen model sizes. None has been measured. Before milestone 2 the builder records today's triangles, draws and frame times at P, B and A, because no baseline exists.

## Milestones

```json
[
  {
    "title": "Make the children's furniture and lay out one preschool room",
    "goal": "Build every small chair, table, cot, cubby, crib and drawing in Blender, and show one full room in its play and rest layouts on the test lot."
  },
  {
    "title": "Turn Bright Starts into a childcare centre inside and out",
    "goal": "Replace the plain campus block with a one-storey centre whose ten group rooms, corridors, washrooms and exits follow the plan in this spec."
  },
  {
    "title": "Fence and furnish the two yards at Bright Starts",
    "goal": "Add turf and sand to the built ground, then lay the yards where the 2026 image shows them, with shelters, sheds, fences, closing gates and the 40 stalls in front."
  },
  {
    "title": "Run the day from drop-off to pick-up",
    "goal": "Fill the cubbies and stalls around 8:00, send groups outside in turns, darken rooms for rest, and empty the place by 17:30."
  },
  {
    "title": "Add workplace, plaza, church and house centres and the home daycare",
    "goal": "Build Kids & Company with its yard and stone blocks, and prove every other site type and the home room with one sample each."
  },
  {
    "title": "Record and audit every licensed centre in both cities",
    "goal": "Publish all 144 licences and the seeded homes with type, groups, hours and yard evidence, explain every gap, and meet the budget."
  }
]
```

## Acceptance checks

No check has been run, because nothing in this item is built. I ran the present ground, collision and map data in Node. The players' poses in the table stand on dry ground with nothing blocking player or camera, and no tree within 28 m. None was seen in the game.

Use capture harness cases with `when` `2026-10-06T10:00:00-04:00`, a Tuesday, `sky` `Clear`, `seed` 713, `viewport` [960, 540], and `wait` game, fonts, terrain and pose, unless a check says otherwise. Fixed cameras have a 56° vertical lens.

Milestone 1 supplies `node tools/things/childcare-centres/check.mjs --case N --out DIR`, a capture adapter and local controls under `?qa`: `careQA.reset`, `stage`, `enable`, `clock`, `run`, `air`, `cars`, `markers`, `sweep`, `fault`, `forceLevel`, `stats` and `dispose`. None exists today. `clock(instant)` calls `walk.clockQA.pin(milliseconds, 'Clear')`, which needs the sky as well. `run(until, seconds)` pins one step after another and calls `walk.update(1/60)` after each. `air(celsius, windKmH, state, rate)` replaces the weather this item reads. `fault(name)` throws at a named step that this item catches, and it survives a restart. Never test a missing file by deleting it, because the harness fails on any failed request. Reset between checks, and require `walk.info().blocked` and `.wet` to be false. Test time starts at 0 s after the waits. G is the ground height at the player's feet.

| Pose | `walk.go` | Player's camera | Wide view |
|---|---|---|---|
| T, the test lot | −14, −931.8, −1.35, 0.06 | (−18.72, G + 1.671, −930.74) | TW: (15, 24, −906), yaw 0, pitch 0.4989 |
| A, the front lane | −241.00, −751.50, −1.0659, 0.06 | (−245.24, G + 1.671, −749.16) | AW: (−222, 28, −728), yaw 0.2684, pitch 0.4094 |
| B, outside the west yard | −281.00, −746.50, −0.0425, 0.06 | (−281.21, G + 1.671, −741.66) | BW: (−312, 27, −742), yaw −0.8921, pitch 0.4035 |
| D, outside the east yard | −176.00, −789.00, 0.9048, 0.06 | (−172.19, G + 1.671, −786.01) | DW: (−160, 26, −776), yaw 0.9325, pitch 0.4148 |
| P, in Preschool 1 | −270.56, −780.52, 1.2390, 0.06 | (−267.33, 10.931, −779.63) | PW: (−265.71, 12.075, −778.77), yaw 1.2572, pitch 0.2756 |
| K, by Kids & Company | −458.00, −1047.00, 1.1342, 0.06 | (−453.61, G + 1.671, −1044.95) | KW: (−446, 32, −1036), yaw 1.0089, pitch 0.4395 |

G is 8.040 in T, 9.213 in A, 9.303 in B, 8.595 in D and 16.455 in K today. In P the feet are at 9.35. Outdoors the player's camera is 4.85 m back with a 55° lens. Indoors it is 3.35 m back with a 69.9° lens. IW is a wide view of Infant 1 at (−207.02, 12.075, −797.81), yaw 0.9940, pitch 0.3608.

1. Milestone 1, player and wide view. Stage one of each model in a row on the test lot from (−6, −935) to the east, 2.0 m apart, beside the approved bench. Record T and TW. Measure each model's box and require the sizes in the furniture table within 5 mm. `stage` stands one adult figure beside a 0.25 m chair and holds it still. Require the seat below its knee joint. Require no logo or readable maker's name.

2. Milestone 1, room layouts. Stage a preschool room of 8.4 × 9.0 m, open to the south, with its middle at (14.2, −945.5), on a level floor at 7.80, because the lot there runs from 7.58 to 7.79. In play require 24 chairs, 3 tables, 6 cubbies, 5 shelves and 3 cot carts. Require 75.6 − 8.24 = 67.36 m² of free floor, above the 67.2 needed, and a free path of 0.90 m to every station. Switch to rest and require 24 cots, gaps of at least 0.457 m and one aisle of at least 0.914 m, all inside 5.87 × 7.43 m within 0.02. Repeat with 15 toddlers in 7.0 × 7.0 m and 10 cribs in 5.4 × 3.2 m. Record T and TW in both layouts.

3. Milestone 1, art. Hang 185 sheets with the Bright Starts seed and require 185 different combinations of drawing, colour and mirroring. Require no sheet with a letter to be mirrored, tilts within 2°, and none over a window or door. Read every drawing and label and require no personal name. Record TW, and a close fixed view from 0.6 m.

4. Milestone 1, edge cases. Ask for groups at N 0, 5, 23, 24, 64, 73, 185 and 400. Require `no-capacity`, then 5, 23, 24, 63, 73, 185 and 400 children placed. Remove the cot model by `fault` and require the plain fallback and one `failed` event. Put a 0.5 m box where a cot belongs, switch to rest and require 23 cots out and one on a cart. Call `enable(false)` and `enable(true)` twice and require one of each object. Record T.

5. Milestone 2, player and wide view. Load Bright Starts and record A, AW, P, PW and IW. In A the main door is 15.0 m ahead and 10.5 m to the left. Require a flat roof with a white parapet and seven wells, buff walls, window sills at 9.375 + 0.60 = 9.975, and rooms with furniture visible through the glass. Require no part of the old drawing. In P require low furniture, cubbies and art.

6. Milestone 2, plan. Read `rooms` and require the rectangles in this spec within 0.05 m, ten group rooms, and 185 places. Require at least 24 × 2.80 = 67.2 m² free in each preschool room, 42.0 in each toddler room and 28.0 in each infant play room. Walk a 0.30 m radius body from the main door to every room and to each exit and require it to arrive. The west corridor from its link to the exit at (−273.35, −773.77) stays at least 0.90 m clear. Record P and PW.

7. Milestone 2, faults. Set `fault` on the shell, then on one room's furniture. In the first case require today's building and walls, both present, and the player able to enter by today's door. In the second require the shell and nine good rooms, and one empty room reported once. Set the `setup` fault, call `walk.things.stop()`, then await `walk.things.restart()`. Without the stop, `restart` returns the running session and tests nothing. Require the rest of the game to run with `ready` false. Abort during loading and require no staged mesh, wall or listener left. Run the tests named under Existing game and require them to pass. Record A.

8. Milestone 3, player and wide view. Record B, BW, D and DW. In B the slide's middle is 11.6 m ahead and 0.6 m to the left, and the gate by the staff door is 19.2 m ahead and 17.8 m to the right. In D the slide is 8.6 m ahead. Lay the outlines and points of the yard table over BW and DW and require each within 0.3 m. Require `groundAt` to give path 3, mulch 2, the new turf and sand codes, and grass, 1, outside the fence. Require the solid board fence only on the 18.4 m north side.

9. Milestone 3, fence and gate. Sweep balls of 80 mm and 120 mm at the pickets and require the first to pass and the second to stop. Walk along the whole outline inside and out and require no way through except the gates. Open each gate and let go, and require it shut and latched within 5 s. From the west exit walk through the inner gate to the south half, and from the east exit through the infant gate. Hold a body in the opening for 10 s and require the gate to rest against it and then close. Require 93.6 m of fence in the west and 86.6 m in the east within 0.5 m. Record B and D.

10. Milestone 3, stalls and faults. Require 18 and 22 stalls on asphalt, the first north stall at (−226.75, −760.94) marked accessible, and the last at (−185.56, −781.57), each within 0.1 m. Sweep the widest car, 1.93 m, along the aisle and into three stalls of each row and require no contact. Fail one yard by `fault` and require its turf, no fence or prop and one `failed` event. Set 0.1 m of snow with `walk.environmentQA.replacePins('care-check', {global: {snowDepthM: 0.1}})` and require turf and paths covered and no trike in the open. Record A, AW and B.

11. Milestone 4, numbers. For Bright Starts require 167 children, 134 families and 114 cars. Require 0 standing cars at 7:30, 7 at 7:45, 16 at 8:00, 17 at 8:05, 10 at 8:30 and 1 at 9:00, and 15 at 17:00. At 8:00 one third of the children, round(167 ÷ 3) = 56, are present. Require the shares to pass 0 and 1 exactly at the ends. At N 16 require 9 cars and at most 2 standing. Record A at 7:30 and AW.

12. Milestone 4, the rush. Set `careQA.clock` to 8:05 with the player at T, go to A and wait for `ready`. Require 17 still cars in the 17 free ordinary stalls nearest the door, the furthest 24 m away within 1 m, and the accessible stall empty. Reload and require the same bodies, colours and stalls. Stand at one and require no offer to enter it. `run` to 9:10 in 60 s steps without moving. Require none to vanish in view, `planned` 0, and none left after a trip to T and back. Record A and AW at 8:05.

13. Milestone 4, rest and yards. In P `run` from 12:20 to 12:45. At nine points 0.5 m above the floor, facing up, require the mean `lux` of `night-light-rendering` to fall from 20 to 2 within 10 percent over 10 s, and no cot to appear in view. Go to the corridor for 5 s, come back and require 24 cots. At 9:30 require Preschool 1, 2 and 3 outdoors, with 24 children in the north half and 48 in the south, under the limits of 43 and 54. At 10:40 require Preschool 4 and 5. Require 130 minutes outdoors for each group over the day. `guardians` returns 3 posts for each preschool group outdoors, and 2 at rest. Record P and PW at 13:00, and BW at 9:30.

14. Milestone 4, weather and closed days. At 9:20 set −10 °C with 30 km/h of wind. The wind chill is 13.12 − 6.22 − 19.59 − 6.83 = −19.5, so the turn goes out. At −11 °C it is −20.8, so it stays in. Rain of 0.4 mm an hour goes out and 0.5 stays in. Require `closed`, dark rooms and no cars at 8:05 on Saturday 10 October and on Monday 12 October, a holiday. Skip from 13:00 to 18:00 and require one `state` event and tidy rooms. Record A at 8:05 on the holiday, and AW.

15. Milestone 5, Kids & Company. Record K and KW. Require the yard outline, two inner fences with a gate each, the shed, three shades and 13 blocks within 0.3 m. In K the block at (−462.06, −1050.23) is 5.0 m ahead and 1.2 m to the right. Drive the 1.93 m car at 10 m/s at the middle of five blocks and require each to stop it. Require 73 places in 2 preschool, 1 toddler and 1 infant rooms, and no group mix above 43 children in the yard. Walk from the unit's front door through its rooms to all three yard parts. The rest of the building stays as it was, and its old door still works.

16. Milestone 5, samples. On the test lot stage a plaza unit of 9.0 × 25.0 m, a church hall room, a house and a home room of 4.5 × 5.5 m. The plaza unit has 225 ÷ 9.3 = 24 places, one preschool room and an inferred yard of 5.6 × 12 = 67.2 m². The home has 24.75 m², at most 6 children, 2 cribs, 4 cots, 6 chairs and at least 16.8 m² free. Give the plaza no free side and require `yard-unresolved` and no fence. Stage a centre licensed on 2 January 2027 and require blocks with 1.45 m gaps, which stop a 1.76 m car. Date it 31 December 2026 and require none. Record T and TW.

17. Milestone 6, audit. Build the locked input twice in opposite orders and require identical files. While the edition matches, require 144 records, 49 and 95 by city, 73 day centres as 28 and 45, 71 school-only, 6 `unplaced` before manual matching, and four in current play. Require a type, groups, hours and evidence on each day centre, and a yard or a reason. Require no yard measured from Kitchener imagery. Require 176 and 83 seeded homes, at least 120 m apart, and no provider name or address in any shipped file. Change one licence row and require only that record to change. Record A, K, AW and KW.

18. Milestone 6, budget and detail. Compare `enable(true)` and `enable(false)` outside the harness, which freezes `performance.now`. After five warm frames, time 20 with a one-pixel read, sort them and use entries 10 and 19. In P at 13:00 require at most 108,000 more triangles and 28 more draws, 1.0 ms at entry 10 and 2.0 ms at entry 19. In B require at most 75,000 and 14. In A at 8:05 require at most 40,000 besides cars and 24 draws. Require at most 12 MB of private images. All times are chosen and not timed. Move from 2 to 120 m in B and from 1 to 25 m in P. At every switch compare the full and reduced levels and require at most 2 of 255 on any pixel. Time 1,000 mixed `planAt` and `stateAt` calls and require under 10 ms, also chosen. Record B, BW, P and PW.

## Out of scope

- Children, parents, staff and what they say or do belong to the owners named under Interfaces, as do jobs, hiring and pay.
- Large play structures belong to `playground-equipment`, and public playgrounds to `elementary-schools` and the park items.
- School buildings, churches and the Toby Jenkins building itself stay with their owners.
- Subsidies, waiting lists, fees and choosing a daycare for a household belong to family and economy items.
- Unlicensed carers are not marked anywhere.
- The buzzer, locks and break-ins belong to `property-access-and-keys` and `door-handling`.
