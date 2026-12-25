# Vegetable gardens and community garden plots

## Summary

This item gives Waterloo and Kitchener their food gardens. It supplies the crops, stakes, cages and soil for backyard beds, and it builds the shared gardens at their real sites, with some plots neat and some lost to weeds. Every garden follows the year: tilled soil in May, sprawling plants in August, blackened vines after the first frost in October and bare beds in winter. Two gardens inside the present map, the university's V1 Food Garden and the Patchwork garden on Westmount Road, are placed plot by plot from aerial photographs. The Luther Village allotments already in the game keep their fence, paths and beds and get real crops and seasons. Plants can be picked, trampled and driven over, and the damage lasts.

## References

Everything was read on 24 December 2026. No footage was viewed for this spec.

**Places**

- [University of Waterloo food gardens](https://uwaterloo.ca/sustainability/operations/grounds/food-gardens), 2026 season. The V1 Food Garden has ten 4 × 12 ft raised beds, eight 2 ft tall and two 3 ft tall, set 4 ft apart on wood chips around a picnic table, with rain barrels, about 10 m down a sloped lawn from the paved path. The North Campus Community Garden has 35 in-ground plots of about 8 × 9 ft with wood chip paths, water and a parking lot beside it. The page says it needs more weeding than V1.
- [Food Garden Guidelines 2026](https://uwaterloo.ca/sustainability/sites/default/files/uploads/documents/food-garden-guidelines-2026.docx). Plots open on 15 May and are forfeited if unused by 12 June. Stakes and cages stay inside the plot. Plants, stakes and cages come out at the end of the season. Pesticides are not allowed.
- [City of Waterloo aerial archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layers 44 (spring 2026) and 43 (summer 2025). It shows the V1 beds, the North Campus plots and the Patchwork plots clearly enough to trace. Positions below marked "traced" come from these layers.
- [City of Waterloo community gardens](https://www.waterloo.ca/gardens), undated. It names nine city-supported gardens: Clair Hills, Dunvegan, Eastbridge Sunset, Gatestone, Heasley Park Healthy Harvest, Lakeshore North, Patchwork EMS Site, Sunnydale Friendship and Vista Hills. The season is May to October.
- [Kitchener Community Gardens layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Community_Gardens/FeatureServer/0), data edited 14 December 2026, Open Government Licence of the City of Kitchener. It has 39 active gardens covering 15,308 m². Thirty-eight report a plot count, 742 in total, from 2 to 70.
- [Waterloo Region garden directory](https://wrcgardennetwork.ca/garden-directory/). [Patchwork EMS Site](https://wrcgardennetwork.ca/the-patchwork-community-gardens-ems-site/) has 24 plots of 10 × 10 ft with water and tools. [Luther Village](https://wrcgardennetwork.ca/luther-village-garden-club/) reports 100 plots, elevated beds, taps and hard paths. [Country Hills](https://wrcgardennetwork.ca/country-hills-community-garden/) mixes plots of 4 × 4, 4 × 12, 10 × 12 and 16 × 16 ft.
- [OpenStreetMap](https://www.openstreetmap.org/way/226109061) contributors, ODbL, for the outlines of Patchwork and other gardens outside the Kitchener layer.

**Plants**

- [University of Maryland Extension on tomatoes](https://extension.umd.edu/resource/growing-tomatoes-home-garden): plants 18 to 36 in apart, stakes 6 to 8 ft long driven 1 ft into the soil, wire cages rolled from 5 ft fencing with a 6 in mesh, and transplants 6 to 10 in tall.
- [The Old Farmer's Almanac on frost](https://www.almanac.com/protecting-your-garden-frost): frost can form on plants with the air as warm as 38 °F (3.3 °C), tender crops such as tomatoes, beans and squash die in a light frost, and kale lasts until a hard freeze at 28 °F (−2.2 °C).

**In the project**

- [Seasonal phenology](seasonal-phenology.md) and [vegetation placement rules](vegetation-placement-rules.md) are the two dependencies. The first is built. The second had no code in `src/things` on 24 December.
- [Backyard features](backyard-features.md) decides which homes have beds. [Luther allotments](../../src/west-lawn-plots.ts) are the only vegetable plots in the game today.

## Player experience

In May the player comes down the lawn from Village 1 and finds ten timber boxes of dark, fresh soil on wood chips. A few hold small tomato plants beside cages that look much too large. By July the cages are half full. In August leaves hang over the boards, zucchini sprawls onto the chips and red tomatoes show between the stems. One bed nobody claimed is a block of weeds.

At Patchwork on Westmount Road, two long rows of plots press against the paramedic station. Every plot has a different idea of a fence, a trellis or a path. One gardener has straight rows and swept boards, and the next has an old chair, bent wire and squash climbing through it. From the sidewalk it reads as many small gardens, never one repeated tile.

Then one cold October morning the tomatoes, beans and squash are black and limp while the kale stands green beside them. Over the next weeks the tidy plots are emptied and the careless ones stay as brown stems on leaning cages. In winter there are boards, a few stakes and snow.

Pressing E takes a ripe tomato or a zucchini. Walking through a row bends plants and flattens seedlings. Driving across a garden leaves crushed plants and broken stakes in the wheel tracks, and they are still there the next day.

## Behaviour and numbers

Coordinates are game metres, east then south, from the projection in `tools/things/placement-data/geometry.mjs`. Values with no named source are chosen, with the reason beside them.

### Who owns what

`backyard-features` and `hobby-gardening` have specs or wishlist entries but no code on 24 December 2026. `backyard-features` will own which homes have beds, the boxes, the crops dealt to each bed, the bed dates and the picking rule there. This item draws the plants and supports in those beds for the state it is given. For every community garden, and for any bed in `hobby-gardening`'s care, this item owns the plots, the crops, the dates and the picking state. `seasonal-phenology` owns the warm or cold year and leaf yellowing. This item owns size, fruit, weeds, frost death and clearing, because phenology leaves frost out of its plant state.

### Sites inside the present map

**V1 Food Garden** (traced, spring 2026). The wood chip pad is a timber-edged rectangle with corners (−588.81, −106.70), (−576.08, −102.28), (−581.59, −86.57) and (−594.23, −91.04), about 13.5 × 16.6 m. The ten beds are 1.22 × 3.66 m. Their short sides lie along bearing vector (cos 0.322, sin 0.322) in east and south. Centres:

| Row | Bed centres |
| --- | --- |
| North, 4 beds | (−588.03, −102.85), (−585.13, −101.87), (−582.28, −100.92), (−579.32, −99.95) |
| Middle, 2 beds | (−589.63, −98.16), (−581.00, −95.21) |
| South, 4 beds | (−591.10, −93.66), (−588.30, −92.69), (−585.40, −91.60), (−582.58, −90.57) |

The picnic table is at (−585.05, −96.59) and the rain barrels at (−592.54, −93.83). Traced positions win over the page's "4 ft apart": the clear gap is 1.7 to 1.9 m between bed sides and 1.07 to 1.37 m between bed ends. Tracing error is about 0.15 m. `campus.json` has no building, tree, path or prop on the pad today, and the nearest building is 37 m away. The game's ground falls from 5.94 m at the north corner to 5.07 m at the south, and by 0.08 to 0.27 m under a single bed. Eight beds are 0.61 m tall and two are 0.91 m. The photograph does not show which two are taller, so the two middle beds are chosen because they stand beside the table. Mark that as inferred. Boards are 38 mm thick, a normal dressed 2 in plank.

**Patchwork Community Gardens** (traced, spring 2026). Twenty-four plots, the same as the directory's count, stand in two rows between the station (block 156064984, "EMS") and a mapped fence, with the last four at the northeast end. Rows run along the vector (cos −0.689, sin −0.689). Plots are 3.05 × 3.05 m on a pitch of about 3.7 m along the row, with row centre lines about 3.1 m apart. Centres:

- Row by the building: (227.6, 758.6), (230.3, 756.1), (233.3, 754.0), (236.3, 751.3), (238.9, 749.0), (241.9, 746.6), (244.8, 744.3), (247.7, 742.1), (250.7, 739.8), (253.4, 737.4).
- Row by the fence and the end group: (229.0, 760.9), (232.0, 759.0), (235.1, 756.0), (238.1, 753.8), (241.1, 751.6), (243.8, 749.3), (246.6, 746.8), (249.7, 744.6), (252.4, 742.1), (255.2, 739.8), (258.2, 737.4), (261.1, 735.1), (262.2, 730.4), (264.2, 732.8).

Tracing error is about 0.3 m. Where two outlines would overlap, move their shared edge to the midpoint. At these centres that happens four times, by 0.38, 0.36, 0.19 and 0.05 m: plots 1 and 11, 3 and 13, 9 and 19, and 10 and 20, counted through both lists. No plot touches the station, and the nearest edge is 0.74 m from its wall. The fence runs from (221.59, 769.45) to (282.37, 720.86), 0.1 to 0.6 m beyond the second row. It is in `campus.json`, but the game neither draws it nor collides with it today. Keep every plot on its own side, because a later fence item may build it. The Shell station's drive lies beyond it. Plots have low board or wire edges, about a third in each of boards, wire on posts and no edge at all (chosen from the aerial's mixed outlines).

**Luther Village allotments** (already built around (568.7, 846.9)). The loops in `src/west-lawn-plots.ts` give 42 + 45 + 4 = 91 in-ground plots and 8 + 6 = 14 raised boxes, 105 in all, against 100 in the directory. Keep the 105.

### Sites beyond the present map

The North Campus Community Garden lies inside the outline (−1463.5, −346.2), (−1432.8, −360.1), (−1419.6, −332.6), (−1459.0, −315.5). Its middle is about 1,467 m from the map centre, so `insideWorld` is false there today. Trace the plots east of its central tree clump from the summer 2025 layer, then complete the reported 35 with the layout rule below and mark those as inferred. Its south edge has one long shared bed about 14 m × 2.5 m, visible in the same photograph.

The 39 Kitchener gardens use their polygons. The other Waterloo gardens use OpenStreetMap outlines where they exist, such as [Heasley Park](https://www.openstreetmap.org/way/751197290) at (−483, −1920) and [Lakeshore North](https://www.openstreetmap.org/way/1073929285) at (−1662, −3035). Trace the rest from the Waterloo aerials at the address on their directory page. A site that cannot be found in the aerial gets a register row marked unlocated and is not drawn.

**Layout rule for gardens with no visible plot lines.** Let A be the area in m² and n the reported count.

1. If the site has exactly n separate rings, each ring is one bed. This covers the two raised beds at 1405 King Street East, which are 5 m² together.
2. If n is missing, use max(1, round(A / 20.6)). The mean of the other gardens is 15,308 / 742 = 20.6 m² a plot. The one garden without a count covers 19 m² and gets 1.
3. Otherwise start with square plots of side p = min(4.6, max(1.2, √(A / n) − 0.9)) and paths of 0.9 m, aligned to the longest edge. The 0.9 m path fits a wheelbarrow. The upper limit is close to a 16 ft plot, the largest size Country Hills lists.
4. Keep the grid cells whose plot lies wholly inside the polygon. Test 16 offsets, a quarter pitch apart on each axis, and keep the one with the most cells. While fewer than n fit, reduce p by 0.1 m. Below 1.2 m, narrow paths to 0.6 m and start again from the first p. If n still do not fit, place those that do and report the shortfall.
5. Take the first n cells in row order from the entrance and mark each division as inferred.

Country Hills has 70 plots on 1,501 m²: √21.4 − 0.9 = 3.73 m to start. The densest ordinary garden has 20 plots on 140 m²: √7.0 − 0.9 = 1.75 m. The loosest has 14 on 784 m²: √56 − 0.9 = 6.58, limited to 4.6 m.

### Crops

Heights are for a healthy plant at full size. Spread is the width of the leaves. Dates are for an average year and are chosen to fit phenology's vegetable record, which emerges 24 May, fills by 1 July, flowers about 10 July and fruits about 20 August.

| Crop | Height, spread (m) | Along row, row width (m) | Planted | Full size | Produce | Frost class |
| --- | --- | --- | --- | --- | --- | --- |
| Tomato | 1.60, 0.60 | 0.60, 1.00 | 24 May | 10 Aug | 28 Jul to frost | tender |
| Pepper | 0.60, 0.45 | 0.45, 0.60 | 24 May | 5 Aug | 5 Aug to frost | tender |
| Pole bean | 2.00, 0.45 | 0.45, 0.80 | 24 May | 25 Jul | 25 Jul to frost | tender |
| Bush bean | 0.45, 0.40 | 0.60, 0.45 | 24 May | 10 Jul | 15 Jul to 31 Aug | tender |
| Zucchini | 0.75, 1.20 | 1.10, 1.10 | 24 May | 20 Jul | 10 Jul to frost | tender |
| Vine squash | 0.45, 3.00 | 1.50, 1.20 | 24 May | 20 Aug | 5 Sep to 10 Oct | tender |
| Sunflower | 2.20, 0.50 | 0.45, 0.50 | 24 May | 5 Aug | none | tender |
| Basil | 0.45, 0.35 | 0.45, 0.45 | 24 May | 15 Jul | 1 Jul to frost | tender |
| Parsley and chives | 0.30, 0.30 | 0.45, 0.35 | 10 May | 1 Jul | 15 Jun to hard freeze | hardy |
| Kale | 0.70, 0.55 | 0.45, 0.60 | 10 May | 20 Jul | 20 Jun to hard freeze | hardy |
| Lettuce | 0.25, 0.30 | 0.60, 0.35 | 10 May | 20 Jun | 5 Jun to 10 Jul | hardy |
| Carrot | 0.35, 0.25 | 0.60, 0.35 | 10 May | 15 Aug | 1 Aug to 15 Oct | hardy |
| Garlic | 0.80, 0.20 | 0.60, 0.35 | 15 Oct before | 20 Jun | 15 Jul, all at once | hardy |

Bush bean, lettuce, carrot, garlic and basil are strips or clumps, so one piece stands for several seedlings. Lettuce sends up a 0.6 m flower stalk from 10 July and is pulled or left to brown on 25 July. Garlic shows shoots of 0.05 m from 1 November, stops under snow and grows from 10 April. After it is lifted, its row stays bare soil or straw.

The size of a plant on local date position d, planted at P and full at F, is

`size = q + (1 − q) × u² × (3 − 2u)`, with `u = clamp((d − P) / (F − P), 0, 1)`.

q is the starting height divided by the full height: 0.125 for tomato, a 0.20 m transplant within the 6 to 10 in range, 0.15 for other transplants and 0.02 for anything sown (beans, carrot, sunflower and squash). Before P the plant does not exist. At P it is q. At F and later it is 1. Halfway it is (1 + q) / 2. A tomato planted on 24 May stands at u = 38 / 78 = 0.487 on 1 July, so size is 0.125 + 0.875 × 0.481 = 0.546 and height is 0.87 m. Every table date means 12:00 local time, as in phenology's `knot`, so these sizes hold at noon. Shift P and F by phenology's spring offset, up to four days either way.

A plant's own height factor is 0.85 to 1.15 and its spread factor 0.85 to 1.2, from its ID. Yellowing uses phenology's K for the crop key. Multiply green leaf colour toward straw yellow by 0.35 × K before frost, because September plants look tired but still leafy. Garlic cannot be a phenology record, because its life crosses a year end and a record must fit in one year. This item gives it its own K, rising from 0 on 20 June to 1 on 15 July (chosen).

### What each plot grows

Deal each community plot from a random stream seeded by its ID and the year. The first row is a tall crop: tomato 60%, pole bean 20%, sunflower 8%, zucchini 12%. Fill the rest of the depth with rows drawn by weight without immediate repeats: tomato 16, bush bean 12, zucchini 12, kale 11, pepper 10, carrot 9, lettuce 8, parsley and chives 6, basil 6, garlic 5, vine squash 5. Leave 0.15 m inside each edge. When a row no longer fits, spread the leftover depth evenly between rows. A plot has at most 32 pieces. If it has more, drop the last strip rows and leave tilled soil.

For a Patchwork plot, 3.05 − 0.30 = 2.75 m is usable each way. Tomato, bush bean and zucchini rows need 1.00 + 0.45 + 1.10 = 2.55 m, which leaves 0.20 m. They hold floor(2.75 / 0.60) = 4 tomatoes, 4 bean strips and floor(2.75 / 1.10) = 2 zucchini, 10 pieces in all.

Weights are chosen from the crops named in the wishlist, with a mix of cool and warm crops so that a garden is never all at one stage. No local survey of crops was found. Vine squash may leave its plot by up to 0.4 m but stays off a path's middle 0.6 m, except in overgrown plots.

### Supports

- **Tomato.** 45% wire cone cages 1.20 m tall and 0.40 m across at the top, 35% single stakes 38 mm square and 1.83 m long with 0.30 m in the soil, 15% rolled mesh cages 1.52 m tall and 0.49 m across, 5% unsupported and lying down. A 5 ft length of mesh rolled into a tube is 1.524 / π = 0.485 m across.
- **Pole bean.** 50% tepees of four 2.1 m poles, 30% netting between posts, 20% salvaged wood or wire.
- **Pepper.** 25% have a 0.9 m bamboo cane.
- Supports lean 0 to 3° in tended plots, up to 8° in relaxed plots and up to 18° in overgrown ones.

A plant taller than its support flops over: a tomato above 1.20 m in a cone cage bends outward by up to 40° over its top 0.4 m.

### Tidiness

Each plot has a gardener class for the year. Shares are chosen so that neat, loose and neglected plots appear together in any group of ten.

| Class | City gardens | V1 | North Campus | Tilled by | Planted after the crop date | Peak weeds | Cleared after frost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tended | 40% | 50% | 25% | 10 May | 0 to 7 days | 0.05 m, 5% cover | 2 to 7 days |
| Relaxed | 38% | 30% | 35% | 22 May | 3 to 14 days | 0.15 m, 25% | by 31 October |
| Overgrown | 15% | 10% | 30% | 31 May | 8 to 18 days | 0.50 m, 65% | next 1 May |
| Unclaimed | 7% | 10% | 10% | never | nothing planted | 0.70 m, 90% | next 1 May |

University plots cannot be used before 15 May. Move any earlier tilling and planting date there to 15 May plus the class delay. On 13 June an unclaimed university plot is reassigned with probability 0.7 and becomes relaxed with crops planted that day. The latest tender planting is 24 May + 18 = 11 June in an average year and 15 June in the coldest. At the university limit it to 12 June. All university plots are cleared by 31 October, as the guidelines require, and their cages and stakes go with the plants.

Use rounding with a deterministic shuffle so that a garden of ten or more plots has at least one plot in each class. V1's ten beds get exactly 5, 3, 1 and 1.

Weeds rise from zero at tilling, or 20 April where nothing is tilled, to their peak on 15 August with the same curve as crops. They turn brown at the hard freeze. Relaxed plots are weeded every 21 days back to a third of their height. Tended plots carry straw mulch 40% of the time. One or two personal things appear in a relaxed or overgrown plot: an upturned bucket, a watering can, a plastic chair, pie plates on string, or old wire. Tended plots get only hand-lettered crop labels without names.

### The year

| Dates | What is seen |
| --- | --- |
| 1 December to 20 April | Bare or matted soil, boards, stakes left by careless gardeners, garlic straw. Snow lies on it through `surface-weather-layer`. |
| 20 April to tilling | Flattened brown remains and first green weeds. |
| Tilling to planting | Dark, loose soil with clods up to 40 mm and rake lines. It dries paler over two days without rain. |
| Late May and June | Seedlings in clear rows, mostly soil. |
| July | Rows close, flowers show, first beans and zucchini. |
| August | Leaves overhang the edges by up to 0.25 m. Peak size and colour. |
| September | Yellowing lower leaves, heavy fruit, gaps where crops were lifted. |
| Frost | Tender crops turn black-green and collapse. Hardy crops stay. |
| To 31 October | Plots are cleared one by one according to class. |

**Frost.** Import the pure function `anchors(date)` from `src/things/temperature-and-comfort/curve.ts` and read `low.celsius` for each date from 1 September. Do not use the `anchors` on the running service, because it applies the QA draw override. The light frost is the first date at or below 3.0 °C, just inside the Almanac's 3.3 °C figure for frost on plants. The hard freeze is the first at or below −2.2 °C. Running that function for 2024 to 2036 gave light frosts from 6 to 15 October and hard freezes from 7 to 19 November. For 2026 they are 6 October, at 2.99 °C, and 7 November, at −2.31 °C. A live weather report or a QA temperature pin does not move these dates, so a plant cannot die and return.

Let w = clamp((t − `low.instant`) / 6 h, 0, 1) on that morning. `low.instant` is 06:00 standard time, so it is 07:00 on the clock in October and 06:00 after the change in November. Leaves go from green to #2f3324, their droop rises from 0 to 70° and plant height falls to 0.45 of its value for free plants or 0.80 for plants held by a support. For the light frost, nothing has changed at 06:59, w is 0.5 at 10:00 and it is 1 from 13:00. Over the next 14 days the leaf colour goes from #2f3324 to dry brown #7a6547 and 60% of leaf area is lost. The hard freeze does the same to the hardy class except garlic. Fruit left on a tender plant turns soft and cannot be picked.

A cleared plot shows raked soil. In relaxed plots half of the cages stay, stacked at one corner.

### Picking and touch

- **Pick.** The prompt is "Pick tomato" and so on, within 1.6 m of a ripe piece in view. Register one provider with `interaction-arbitration`. Its offer has `base` on the ground beside the plant, `aim` and `contact` on the fruit, `reach` 1.6 m and priority 150, the level the game already uses for service. The service measures reach on the ground and also needs a clear line from the camera to `aim` and from the chest to `contact`, so register no offer for fruit that hangs behind a box. A provider that throws in `query` is removed for the session, so catch errors inside it. E starts a one-hand reach: `begin` returns `pending`, then the handle reports `contact` at 0.35 s and `finish` when the item is in the hand at 0.60 s, the times `backyard-features` specifies. A plant carries 3 pieces, or 1 for squash, carrot, lettuce and garlic strips. A tomato, pepper, bean, zucchini, basil, parsley or kale plant replaces a piece in 4 days until its produce ends. Carrot, lettuce, squash and garlic do not return.
- **Ownership.** Produce belongs to the plot's gardener, an owner ID such as `garden/v1/3`. A piece on a plant is not an inventory object. At contact, send `inventory-and-ownership` one request, as producer and provider `vegetable-and-community-gardens`, with two changes in order: `issue`, which creates the item in the gardener's ownership, and `take`, which gives it to the picker and records a theft when the two differ. Use `serial(producer) + 1`, call `preview`, copy its `expected` and `commit`. Remove the piece from the plant only when the result is `committed`. University and shared beds use the same rule.
- **Witnesses.** Nothing in the game looks for witnesses to a pick today. Just before contact, call the perception service's `prepare` with one sample: `world` `waterloo`, `revision` 0, `actor` `player`, `action` `transfer`, points `torso` and `face`, and points `hand` and `object` with detail `action`. Place `object` 0.05 m out from the leaves on the picker's side. Call the returned `commit()` when the inventory commit succeeds. That stores one observation for each resident who saw it. Send `produceTaken` with the plot, the taker and those residents. Senses reach 55° to each side and 10 m times the light for a hand action, so nobody sees a pick in the dark. Plot gardeners are not residents in the first version, so the owner is never a participant and does not react. `reputation-and-gossip` carries only the station shove story, so no news of a pick spreads. Reactions belong to those who listen.
- **Walking.** Plants below 0.40 m are trampled when a foot lands within 0.12 m of the stem. Taller plants bend away by up to 35° and return in 0.8 s, and the player walks at 0.6 of normal speed, 1.16 instead of 1.93 m/s, while the body overlaps two or more of them. `Profiles.apply` in `src/things/player-controller/requests.ts` accepts slowing only from `ice-and-snow-footing` and `wading-and-mud`. Milestone 5 adds this item's ID to that list and to the `Coating` type, and sends `cap` 1.16 for the ground part underfoot. The player's body is otherwise unaffected.
- **Raised boxes** are solid. Add each with `physics.outdoor.box`, which returns its four sides and gives them the `ledge` that `Walker.grab` needs, because the boxes are over 0.65 m each way and between 0.48 and 2.4 m tall. The player can therefore climb them and stand at rim height. Give each side its own `placement` key, so that one side can break alone. The Luther boxes already have four solid sides but no such key. When a cell loads after startup, add and remove its sides as `src/things/world-streaming/rail.ts` does. Standing over the soil tramples as above.

In-ground plants, stakes and cages have no solid body in the physics world. This item tests feet, bodies, balls, bicycles and wheels against its own plant positions and applies the effects below. All values are chosen.

| Contact | Garden | Other body |
| --- | --- | --- |
| Person running into a caged plant | Cage tilts up to 15° and stays there | Slows to 0.6 of its speed |
| Person falling on plants | Everything under the body flattens | Normal ragdoll with a soft surface |
| Ball or thrown object, under 8 m/s | Leaves shake, one ripe piece drops from a plant with fruit | Loses 40% of its speed through leaves |
| Bicycle | Tramples plants in its track, bends cages | Slows as on loose soil and falls if it hits a box |
| Car wheel on in-ground plot | Plants flatten, stakes snap at 0.05 m, cages crush | No hard stop. Grip stays as it is until `src/cars.ts`, which uses a constant 1.35, accepts a surface value |
| Car into a raised box | Boards of the struck side break, soil spills 0.4 m out | Stops as against a heavy object |
| Dog, rabbit or squirrel | Dogs trample. Rabbits and squirrels have no code yet. When they do, they may remove one piece through `take` | None |

A full 0.61 m V1 box holds 1.219 × 3.658 × 0.610 = 2.72 m³ of soil. At 1,300 kg/m³ that is about 3,540 kg, so it moves less than the car. `damage-model` has a `wood` profile with 100 points per part but no entry for 38 mm boards or stakes. Box sides use `wood`: it finds barriers in `physics.outdoor` by their `placement` key and makes one wooden part for each key, owned by `props`. `impacts.ts` ignores contacts closing at under 0.75 m/s. Milestone 5 must measure how much damage a car does to a side at 3, 5 and 8 m/s and set the threshold so that 8 m/s breaks it. Stakes break by this item's own 0.05 m rule and are not damage-model parts.

A trampled seedling stays flat for good. A trampled plant over 0.40 m recovers to 0.7 of its height in 10 days if it was at less than full size, or stays down if not. A gardener repairs a leaning cage and replants a flattened plot before 1 July after 7 days in tended plots and 21 days in relaxed ones. Broken boards are replaced after 14 days through a `damage-model` repair, authorized by the part's owner, with `replacement` and `clear` set, taken through its booked, covered, working and finished phases. Overgrown and unclaimed plots stay damaged until 1 May.

### Sound

The game has no rustle, wire or wood-break recordings, and none of these cues exist. `public/assets/sound` holds only creek, feet, hall, park and road files. Milestone 5 supplies licensed or recorded clips and registers six cues with `audio-system`'s `register(owner, key, …)`: `leafBrush` at most every 0.25 s for each walker, `soilStep`, `producePick`, `stakeSnap`, `cageBend` and `boxBreak`. Until `soilStep` exists, `src/sound.ts` plays its existing footsteps. No ambient loop belongs to a garden.

## States and edge cases

- **Skipping time.** All growth is a function of the plot, the date and saved changes. Jumping from May to October and back gives the same plants as waiting. Nothing accumulates per frame. Read the instant from `environment-state`'s `current().instant`, because `clockQA.pin` does not change the clock service's `now()`.
- **Saves.** Save through the host with a `version`, `save()` returning plain JSON, `accepts` and `ctx.checkpoint()` after a change. `accepts` must be lenient, because a record it refuses is set aside whole. Save only changed plants: ID, year, kind of change, instant and support lean. Board state is already saved by `damage-model`, so do not save it twice. Size is limited by the plants in the map because one plant keeps one record. Drop plant records on 1 December. Broken boards stay in `damage-model` until repaired. An older save with none loads as untouched gardens.
- **Year change.** The new deal takes effect on 1 May. Garlic comes from the new year's deal but is planted on 15 October before it, so read next year's deal from that date.
- **Two pickers.** The first `take` with the current plot revision wins, before any inventory request is made. The inventory's own revision is separate, so read it afresh for each request. The second gets nothing and its hand returns empty in 0.3 s.
- **Full hands.** The prompt still shows. E puts the piece in the inventory if there is room and otherwise says "No room", this item's wording for inventory refusals such as `occupied`, `size` and `capacity`. The plant is unchanged. The pack is 400 × 260 × 150 mm and holds 10 kg and 12 items, so a 0.40 m zucchini just fits and a large squash must be carried in the hands.
- **Interrupted pick.** Before contact at 0.35 s nothing is taken. After it the item is in the player's possession, even if they are hit.
- **Unloading during a pick.** Finish the ownership change first. A late result for an unloaded cell is dropped with no item made.
- **Damage between frost and clearing.** It is saved and removed with the plants.
- **Broken or missing data.** If a garden file fails its checksum, draw no plots there, leave the lawn or existing ground and report the site ID. Retry when the cell next loads. Never fill in with another garden. `placement-data`'s `query` rejects as a whole when any cell it overlaps fails, so make one query for each site.
- **Failure at startup.** An error thrown in `setup` stops every feature and the map. Load data after setup, catch the error and report it. An error thrown in `update` releases only this feature and those that depend on it.
- **Unknown names and slow listeners.** An unknown crop key or plot ID throws a named error and changes nothing. Queue events and send them from `update`, catching errors for each listener, so that one failure cannot undo a pick.
- **Missing model or texture.** Show the last detail level loaded, or the soil and boards alone. Never show a placeholder shape.
- **Slope.** V1 stands on a slope. `Ground.grade` runs only while `Plan` is built, so a feature cannot level the pad. The chips follow the existing ground and box tops stay level. Measure a box's height at its highest corner and extend the boards down to the ground on the low side, up to 0.27 m farther, plus 0.05 m buried. In-ground plots follow the terrain.
- **Overlap.** A building, road or driveway wins over an inferred plot. Drop that plot from the layout and report it. A traced plot that overlaps a road or building is an error in alignment and fails the data check.
- **Snow.** Plants under 0.10 m are hidden when snow is deeper than they are. Dead stems and cages stay above it.
- **Wind.** Leaves move with `wind-field`. Supports do not move below 20 m/s. No plant is lost to wind.
- **Rain and drought.** Wet soil and leaves come from `surface-weather-layer`. City gardens have water, so phenology's dry stress changes only weeds and unclaimed plots.
- **Player on a plot at planting or clearing.** Changes made by the calendar wait until no camera within 40 m can see the plot, or until the clock is skipped, and then apply at once. Size growth is slow enough to show at any time.
- **Reduced motion.** Leaf sway and bending take a quarter of their angles. Picking times stay the same.

## Interfaces

Code goes in `src/things/vegetable-and-community-gardens/`, model sources in `tools/things/vegetable-and-community-gardens/` and exports in `public/assets/things/vegetable-and-community-gardens/`. None of this exists yet. Register through `feature-modules` with a descriptor in `thing.ts` that lists in `requires` only features that are installed, and provide this service:

```ts
type GardenService={
  at(rect:Rect,signal?:AbortSignal):Promise<GardenHandle> // gardens, plots, revision, release()
  plot(id:string,instant?:number):PlotState // class, soil, weeds, plants, supports
  stage(crop:CropKey,dates:CropDates,instant:number,id:string):PlantStage
  draw(owner:string,beds:readonly BedInput[]):()=>void // used by home beds
  take(plantId:string,actor:string,revision:number):Taken|null
  change(plotId:string,patch:PlotPatch,cause:string):number // new revision
  adopt(plotId:string,owner:string):()=>void // stops the calendar gardener
  workPoints(plotId:string):readonly WorkPoint[]
  subscribe(owner:string,fn:(e:GardenEvent)=>void):()=>void
}
```

Events are `produceTaken`, `plantTrampled`, `supportBroken`, `boxBroken`, `plotCleared` and `plotChanged`. Each carries the plot ID, revision, cause and instant. No code listens for them yet.

Milestone 1 also delivers a test control, `walk.gardens`, available only on localhost with `?qa`. It evaluates any plot at any instant, forces a deal or a gardener class, finds a plant by crop and pieces, places a test body or car, turns the whole item off and on, reports this item's draws, triangles and texture bytes, makes one site's file fail, and disposes everything. Each part starts working in the milestone that builds what it controls. The item registers a `capture-harness` adapter with `registerCapture('vegetable-and-community-gardens', …)`, which reports ready only when the plots in view are loaded.

**Services used**

- `seasonal-phenology`: `at(instant)` for the spring offset and `plant(key, snapshot)` for K, where the second value is the snapshot from `at`, not an instant. The keys `tomato`, `bean` and `zucchini` exist. Register the others except garlic with `register("vegetable-and-community-gardens", records)`, based on `tomato` for tender crops. Their keys then become `vegetable-and-community-gardens/kale` and so on, and an unknown key throws. A record's dates must run in order within one calendar year. Give hardy crops their own dates from the table, with yellowing from 15 October to 5 November and an end date of 20 November (chosen).
- `temperature-and-comfort`: the pure `anchors(date)` in `curve.ts`, which is installed. Import it directly.
- `placement-data`: families `gardens` and `plots`. Each needs its own `tools/things/vegetable-and-community-gardens/placements/<family>/family.json` and its own build: `node tools/things/placement-data/cli.mjs build vegetable-and-community-gardens gardens`, then the same with `plots`. Its `supportY` returns undefined outside `insideWorld`.
- `vegetation-placement-rules`: garden identity and outlines from `query` when it exists. Until then use this item's `gardens` family, made from the same saved Kitchener selection. Keep the same site IDs so switching moves nothing.
- `food-and-drink-items`: its `produce` form has only apple, pear, pepper (`produce-3`) and tomato (`produce-4`). `FoodItems.register` accepts new rows of an existing form, but `recipe(key)` in its `state.ts` reads only the built-in list, so a registered row cannot be saved as food. Milestone 5 therefore adds the other produce as built-in rows and shapes in `src/things/food-and-drink-items/catalogue.ts`.
- `material-library`: it has no soil, wood chip or straw family. This item supplies those textures and registers finishes for boards and metal with `registerFinish(id, parent, overrides)`. An unknown finish throws.
- `level-of-detail`: when parts that share a `batch` choose different levels, all of them fall back to the nearest level. Register one part for each plot with its own `batch` key, and let its `apply(level)` move that plot's plants between the shared draws this item owns.
- `surface-weather-layer`: `sample(hit)` for wetness and snow. A hit that is not on the ground needs a normal and a surface.
- `wind-field` (the `plants` helper in `foliage.ts`), `damage-model`, `inventory-and-ownership`, `interaction-arbitration`, `audio-system`, `environment-state`, `perception`, `save-state` and `capture-harness`, as described above.

**Code replaced**

Only the planting loop and `plant` in `src/west-lawn-plots.ts` are replaced. That loop also draws the stake beside every seventh plant. Both are built into the fixed scenery when `CampusProps` is created, before any feature exists, and node tests create `CampusProps` with no features at all. `vegetableBed` therefore cannot call this service. Move the loops' bed positions, sizes and kinds into a pure exported list in `src/west-lawn-plots.ts`. `vegetableBed` draws soil and boards from it, and this feature reads the same list once it is running. Remove the old plants only in the milestone that draws the new ones, so the beds are never empty between milestones. Existing raised boxes are solid through `site.physics.outdoor.box`, and in-ground beds have no collision. `lawnPlots` is called once, from `src/west-luther-site.ts`, and `vegetableBed` has no other caller. `src/west-plot-plan.ts` stays untouched, because `tools/west-lawn.mjs` and `tests/west-lawn.test.mjs` read its plan. The test "both gates to the allotments remain open and players can use the picnic and shelter seats" must still pass. Add a test that the bed count is 105 and that every plant lies inside its bed.

**Hooks for later items**

- `hobby-gardening`: `adopt`, `change` for planting, watering and weeding, and `stage` with its own planting date. Watering and weeds are stored in the plot state.
- `yard-and-driveway-work` and `volunteers-and-community-groups`: `workPoints` gives standing, kneeling and watering positions with a facing direction, at least two for each plot, all reachable from a path. They start the motions.
- `insects-and-small-creatures` and animals: flower and fruit counts from `plot`, and `take` for a nibble.
- `backyard-features`: `draw` with bed outline, crops, dates and picked pieces. It returns a function that removes them.

## Coverage

| Source | Gardens | Placement |
| --- | --- | --- |
| Kitchener layer | 39, with 40 outlines | Outlines real, plot lines inferred unless traced |
| City of Waterloo list | 9 | Patchwork traced. Others from OpenStreetMap, the aerials or marked unlocated |
| University | 2 | V1 traced. North Campus traced in part |
| Luther Village | 1 | Existing game survey |
| Other gardens in the directory or OpenStreetMap | Every remaining entry in Waterloo and Kitchener | Joined by name and position, then the same rules |

Build `sites.json` with one row for every entry in all five sources, its game position, outline source, plot count, count source, division source and state: placed, unlocated, closed or duplicate. Sites on the Kitchener layer that also appear in OpenStreetMap or the directory must resolve to one row. The Working Centre's GROW garden is listed as closed and stays off the map. Do not ship the names, phone numbers or email addresses that appear in the Kitchener notes and directory pages.

Home beds appear wherever `backyard-features` deals them. Until it is built, show home beds only in its test yard, never by guessing at homes.

As the map grows, sites load through placement data without new code. Today V1 (578 m from the map centre), Patchwork (766 m) and Luther Village (1,007 m) are inside.

## Art direction

Judge models beside the approved campus `bench` on the court of `tools/things/asset-pipeline/court.mjs`. Boards need visible thickness and end grain, wire needs round section up close, and leaves need the right outline for their crop.

**Models**

- Each crop has four plants by variation and three growth shapes: seedling, half and full. Blend size within a shape and change shape at sizes 0.30 and 0.70, with a matched outline at the change. Dead shapes for the tender crops hang from the same stems.
- Tomato leaves are divided and slightly rolled. Bean leaves come in threes. Zucchini leaves are broad, lobed and spotted silver on hollow stalks that all rise from one crown. Kale is ruffled blue-green. Carrot tops are fine and feathery. Leaves have a lighter underside.
- Fruit hangs from a stem in the right place. Tomatoes go from #7f9a4a through orange to #b8321f, with all three on one plant in August. Zucchini is #3d5a2b and 0.18 to 0.40 m long, longest in overgrown plots.
- Soil is #4a382a when wet or freshly tilled and #6f5a45 when dry. It has real clods near the camera. Wood chips are 20 to 60 mm pieces from tan to grey. Straw is #c2a766.
- V1 boards are pale new timber, turning silver at the edges. Patchwork uses mixed old boards, green wire and pipes. No two neighbouring plots there may share the same crop order, edge type and personal things.

**Detail levels and budget**

| Part | Near, to 8 m | Middle, to 25 m | Far |
| --- | --- | --- | --- |
| Large crop with support | 900 triangles | 160 | 32 |
| Strip or small crop | 400 | 90 | 16 |
| Bed boards and soil | 300 | 60 | 24 |

The distances apply at 1080p with the walking field of view and scale with projected size. Changes must follow `level-of-detail`: identical coverage and a difference of at most 1 of 255 per channel between full and reduced detail at the switch. If a level cannot meet this, move its switch farther out.

Luther Village is the worst garden. Its layout loops have 1,412 in-ground and 14 × 6 = 84 raised positions. With the existing 17.4% gaps, about 1,412 × 0.826 + 84 = 1,250 are filled. Keep that density, with at most a third large crops, so that a plant averages 567, 113 and 21 triangles at the three levels. The counts below come from the bed plan, for a camera looking east along the central path.

| Camera | Plants near, middle, far | Beds near, middle, far | Triangles |
| --- | --- | --- | --- |
| West gate | 102, 562, 297 | included in the total | about 133,600 |
| Worst point on the path, plot x −19.01 | 131, 541, 264 | 13, 39, 26 | about 148,000 |

The worst row is 131 × 567 + 541 × 113 + 264 × 21 = 140,954 for plants and 13 × 300 + 39 × 60 + 26 × 24 = 6,864 for beds. The ceiling in view is 180,000. If every plant were large the same view would need about 212,000, so the deal for Luther Village must keep to the one-third limit.

Draw all crops of one garden from shared instanced batches, at most 24 draws for a garden and 8 more for its shadows. Textures are one 2048 atlas for leaves and fruit with colour and normal maps, one 1024 set for soil, chips and straw, and board and metal finishes from `material-library`. At 8 bits per texel in the pipeline's compressed format with mipmaps, that is 2 × 5.6 MB + 2 × 1.4 MB = 14 MB once for the whole game. Near leaves are cut-out geometry with small alpha cards for fine tops only. Aim for at most 1.0 ms of GPU time and 0.3 ms of CPU time for this item in the Luther view on the project's reference computer. The draw, memory and time limits are chosen, not measured. No code in the game uses three.js's `BatchedMesh` today. Before making the full crop set, milestone 2 must measure the draws and frame time of 1,250 stand-in plants at these counts, and change the batching if they exceed the limits. Register the cost with `performance-budget`'s `registerCost` and wrap the update in its `scope`.

## Milestones

```json
[
  {"title":"Garden sites, plots and the yearly state","goal":"Build the site register and plot data, then compute crops, tidiness, sizes, frost dates and clearing for any plot and date without drawing anything. Deliver the walk.gardens test control and the capture adapter."},
  {"title":"Crop, support and soil models","goal":"Make every crop, dead shape, stake, cage, bed edge and soil finish with matching detail levels, and approve them on the asset court."},
  {"title":"The V1 Food Garden through the year","goal":"Place the ten traced beds, table, barrels and chips on the V1 lawn and show them correctly from tilled soil to winter."},
  {"title":"Patchwork and the Luther allotments","goal":"Build the 24 varied plots on Westmount Road and give the 105 Luther Village beds real crops and seasons while keeping their fence, paths and gates."},
  {"title":"Picking, trampling and lasting damage","goal":"Let people pick produce and let feet, animals, objects and vehicles damage plants, supports and boxes, with repairs, saves, new sound clips, new produce items and a slower walk through tall plants."},
  {"title":"Backyard beds","goal":"Draw crops and supports in the beds that backyard-features supplies, using its dates, crop deal and picked pieces."},
  {"title":"All other gardens in both cities","goal":"Place the North Campus garden, the 39 Kitchener gardens and the remaining Waterloo gardens from their real outlines so they appear as the map reaches them."}
]
```

## Acceptance checks

The harness, clock, weather and phenology controls named here exist now. `walk.gardens`, the capture adapter and everything they report are built by this item, starting in milestone 1. Checks 1 to 4 are node tests of pure code and need no browser, except the temperature pin in check 4.

For a view, use a `capture-harness` case in Chrome at 1920 × 1080 with `when` set to the date and time with its UTC offset, `sky` `Clear`, `seed` 17, and `wait` for game, fonts, terrain, pose and this item's adapter. Each date is its own case, with up to eight `cameras`. A camera's `at` is [east, height, south] and its `angles` are [yaw, pitch] in radians. Yaw 0 looks north and positive pitch looks down. The fixed cameras do not move the player. Ticks are 1/60 s. Call `walk.phenologyQA.setDepartures(0, 0)` first. Eye height is 1.65 m above the ground. All times are Toronto time. Dates are in 2026, at 12:00 unless a time is given.

1. **Milestone 1, sites.** Run the build twice and get identical files. The register has 39 Kitchener gardens with 40 outlines, 38 reported counts totalling 742, and one count of 1 from round(19 / 20.6). It has 10 beds at V1, 24 plots at Patchwork and 105 beds at Luther Village. Every plot lies inside its garden outline, no plots overlap, and no name, phone number or email address from the sources is in any output.
2. **Milestone 1, layout limits.** For Country Hills the first plot side is 3.73 m, for the 140 m² garden with 20 plots it is 1.75 m, and for the 784 m² garden with 14 it is 4.60 m. The King Street East site gives two beds, one in each ring. A test triangle too small for its count reports the shortfall and places no plot outside itself.
3. **Milestone 1, growth.** With zero offsets, a tomato planted at 24 May has, at 12:00 local time, size 0.125 on 24 May, 0.546 on 1 July to within 0.002, 0.5625 on 2 July, the midpoint, and 1 on 10 August. It does not exist on 23 May. Query the same 50 plots on 1 May, 20 August and 1 May again and get identical first and last results.
4. **Milestone 1, frost.** For 2026 the light frost is 6 October and the hard freeze 7 November. At 06:59 on 6 October w is 0, at 10:00 it is 0.5 and at 13:00 it is 1. In the game, pin the temperature with `environmentQA.replacePins` to 20 °C and then to −10 °C and confirm through `walk.gardens` that neither date changes. Repeat for 2027 and get 7 October and 19 November.
5. **Milestone 2, court view.** Show the full tomato in a cone cage, on a stake and in rolled mesh, a bean tepee, zucchini, kale and one V1 bed beside the approved `bench`. The court has no garden models today, so this milestone adds its own court case for them. Capture from 1.5 m, 4 m and 12 m under noon and overcast light. A reviewer can name every crop from the 4 m view without labels. Leaves have no visible flat crossing cards, wire is round at 1.5 m, and every measured height is within 3% of the table times the plant's factor.
6. **Milestone 2, detail.** For each crop and bed, render full and reduced detail at both switch distances with the same camera and light. Coverage is identical and no channel differs by more than 1 of 255. Repeat with dead shapes and with 8 m/s wind frozen at the same instant. Triangle counts do not pass the table.
7. **Milestone 3, normal view.** Stand at (−596.0, −106.0) and look at (−585.1, −96.6): camera height 7.97 m, yaw −2.282, pitch 0.142. Capture at 14:00 on 20 May, 1 July, 20 August, 7 October, 5 November and 15 January. The distance is √(10.9² + 9.4²) = 14.4 m. The six frames show loose soil or new plants, half-filled cages, leaves over the boards, black tender crops beside green hardy ones, cleared beds with no cages, and winter boards. Count 10 beds, 5 tended, 3 relaxed, 1 overgrown and 1 unclaimed before 13 June.
8. **Milestone 3, wide view and slope.** Place a camera 45 m above the ground at (−585.2, −97.1), height 50.33 m, with angles [0, π/2], on 20 August. The bed centres match the table within 0.15 m. From (−588.3, −88.0), 0.4 m above the ground on the downhill side with yaw 0, there is no gap under any board and box tops are level within 0.2°. Walk between every pair of neighbouring beds and around the table without catching. The narrowest gap is 1.07 m.
9. **Milestone 4, Patchwork.** Stand at (224.75, 762.83), at the end of the rows and on the garden's side of the mapped fence, and look along them to (240.03, 750.24) on 20 August at 17:00: camera height 0.91 m, yaw −0.882, pitch 0.036. Then place a camera 40 m above the ground at (245, 746), height 39.64 m, with angles [0.689, π/2]. All 24 plots are present, clear of the building and the fence line, with at least three edge types visible and no matching neighbours. Repeat on 25 October: some plots are empty while others still hold brown plants, and hardy crops are green.
10. **Milestone 4, Luther.** Stand at the west gate, plot coordinates (−20.26, −0.43), which `plotPoint` turns into (553.70, 860.44). Look along the central path with camera height −0.35 m, yaw −0.815 and pitch 0.031 on 1 June, 20 August and 20 October. Add a wide view 60 m above the ground at (568.7, 846.9), height 58.07 m, with angles [0, π/2]. There are 105 beds and the fence and paths match a capture taken before the change. `node --test tests/west-lawn.test.mjs` passes and no plant stands in the central path.
11. **Milestone 4, performance.** From the Luther gate view on 20 August, and again from plot coordinates (−19.01, −0.43) facing the same way, render once and read `walk.info()`. Subtract a run with this item switched off through `walk.gardens`. The difference is at most 180,000 triangles and 32 draws. `walk.info()` gives texture counts, not sizes, so read bytes from this item's own report: at most 14 MB. Over 600 frames walking the central path at a normal pace, measured with the tools in `tools/things/performance-budget`, the added GPU time has a 95th percentile of at most 1.0 ms and no frame over 16.7 ms is caused by this item.
12. **Milestone 5, picking.** On 20 August at V1, use `walk.gardens` to find a tomato plant with three ripe pieces and stand 1.2 m from it. Press E. In a 60 frames per second recording, contact is on frame 21 and the item is in the hand on frame 36, each within one frame. The plant shows two pieces. Four days later it shows three. Interrupt a second pick at 0.30 s and nothing is taken. Send two takes at one revision and exactly one item exists. The inventory shows the gardener as its owner, the player as its holder and one theft. In a node test with one stand-in witness 4 m away in daylight, facing the plant, exactly one observation is stored. With the witness facing away, none is.
13. **Milestone 5, damage.** On 8 June, by when even late relaxed plots are planted, walk through a seedling row at Patchwork. Then use `walk.gardens` to drive a car at 5 m/s across one tended and one relaxed in-ground plot. Seedlings under feet and wheels are flat, stakes are snapped and cages crushed, and the car keeps moving. At V1, use `walk.gardens` to make the bed at (−588.30, −92.69) tended and the bed at (−585.40, −91.60) unclaimed. Drive at 8 m/s from the lawn to the south into the south end of each: the struck boards break, soil spills up to 0.4 m and the car stops within its own length. Save, reload and compare the plant and board records. They are identical. Capture a player view, a wide view and the slow-motion contact.
14. **Milestone 5, repairs.** After check 13, use `clockQA.live().skip` to reach 15 June and then 29 June, 7 and 21 days after the damage and both before the 1 July limit. The tended plot is replanted at the first point and the relaxed plot by the second. An unclaimed plot has no crops, so judge it by its boards: the unclaimed V1 bed is still broken on 29 June, while the tended one has been whole since 22 June, 14 days after the damage. The forced class also stops the unclaimed bed being reassigned on 13 June. Skip to 2 May the next year and no old record remains for a plant.
15. **Milestone 6, home beds.** The test yard of `backyard-features` does not exist yet. If it is still missing, this milestone supplies its own fixture that calls `draw` with the same data, and the check is repeated in the real yard later. Supply one cedar bed, one steel bed and one ground row with fixed crops. Capture from the back door and from 20 m above on 1 June, 1 July, 20 August and 1 November. Dates, crop types and pieces match its state exactly. Remove one piece through its service and the same fruit disappears. Destroy the yard and no plants, batches or listeners remain. Each bed with its plants stays within that spec's 1,800, 500 and 120 triangles, using reduced crop shapes made for home beds.
16. **Milestone 7, city gardens.** These sites lie outside today's map, so this milestone delivers a detached test stage with flat ground. In it, load Country Hills, the two King Street East beds, the North Campus garden and Heasley Park. Capture each from its entrance and from 60 m above on 20 August. Outlines match the source within 0.1 m. North Campus has 35 plots, with traced and inferred ones distinguished in the data overlay, and visibly more weeds than V1. A test with one damaged file leaves that garden undrawn and loads the other three.
17. **Milestone 7, streaming.** Move a camera at 14 m/s past all four sites on that stage for 60 s. No plot appears or changes within view, no load is repeated, and after leaving, memory returns to within 1 MB of its starting value. Country Hills in full view stays below 180,000 triangles and 32 draws.

For each milestone also run `npm run check` and this item's tests. These checks were worked out from the code, data and aerials. None has been run in the game.

## Out of scope

- Planting, watering and weeding as a player hobby, and its skill and rewards. These belong to `hobby-gardening`.
- The motions of gardeners and volunteer schedules. These belong to `yard-and-driveway-work` and `volunteers-and-community-groups`.
- Bed boxes, compost bins and the choice of homes in backyards, which belong to `backyard-features`.
- Garden sheds, taps as working plumbing, picnic table design and fences around whole gardens. Use the items that own them and reserve their traced places. The V1 table uses the `Table` model in `public/assets/campus-bench.glb`, which `src/arts-furniture.ts` already loads, until `picnic-tables-and-firepits` replaces it.
- Farm fields, flower beds, fruit trees and greenhouses.
- Renting or applying for a plot, and exact copies of private gardeners' plants or belongings.
