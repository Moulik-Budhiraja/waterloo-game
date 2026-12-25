# Red oak

## Summary

Red oak is the big oak of Waterloo and Kitchener. It has a straight trunk marked with long pale stripes, a broad rounded crown, and large leaves with pointed lobes. It stays green until most maples have turned, goes russet and red at the end of October, and holds some brown leaves through winter. This item supplies that tree, its close relatives the pin, scarlet, black, northern pin and Shumard oaks, and the taller, narrower form that red oak takes inside a wood. It also grows acorns, drops them in October and leaves some on the ground into winter.

The two city inventories list 3,151 of these trees, 944 in Waterloo and 2,207 in Kitchener. The wishlist calls Waterloo's 950 street trees, but only 517 of the 944 are recorded as street trees. The rest stand in parks, cemeteries and city sites. Today 161 of the Waterloo records match a tree in the walkable world, where they are drawn as generic trees.

This item depends on [tree-framework](tree-framework.md) and [city-tree-inventory](city-tree-inventory.md), which have specs but no code, and on [seasonal-phenology](seasonal-phenology.md), which is built. Every milestone needs the first two finished.

## References

I read the pages below on 24 December 2026, except where a line says otherwise. No photograph or footage was measured, and nobody has seen the poses in this spec in the running game.

**Local data**

- [Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. It gives species, diameter, status and site type.
- [Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. It gives the same facts plus overhead wires.
- [Kitchener Crown Height Model, 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), a 1 m grid of tree height. I read it at each Kitchener oak to get local heights and crown radii. It has two limits. Many diameters were measured after 2019, from 2021 to 2026, and touching crowns merge into one.
- `public/assets/campus.json` and `public/assets/ground.bin` give the mapped trees, their heights and the ground under the poses.

**Growth**

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005) and [its report, GTR-253](https://research.fs.usda.gov/download/treesearch/52933.pdf). They give measured equations for red oak and pin oak street trees in Queens, New York, and wood densities of 560 kg/m³ for red oak and 580 kg/m³ for pin oak.

**Botany**

- [USDA Silvics of North America, northern red oak](https://dendro.cnre.vt.edu/dendrology/USDAFSSilvics/38.pdf). Trees first bear acorns at about 25 years and bear heavily from about 50. Good crops come every 2 to 5 years. Some trees are always poor producers. Animals and insects take more than 80 percent of the crop in most years. Forest trees have tall straight trunks, and open-grown trees have short trunks and spreading crowns.
- [USDA Fire Effects Information System, Quercus rubra](https://research.fs.usda.gov/feis/species-reviews/querub). Acorns are 20 to 33 mm long with a saucer cap. A tree carries from 100 to more than 4,100. Leaves often stay on in winter.
- [Illinois Wildflowers, red oak](https://www.illinoiswildflowers.info/trees/plants/red_oak.html). Leaves are 5 to 8 inches long with 5 to 11 lobes cut less than half way to the middle, on a stalk of 1 to 3 inches that is often red. Catkins are 2 to 4 inches long. The cap covers a quarter of the acorn.
- [Wikipedia, Quercus rubra](https://en.wikipedia.org/wiki/Quercus_rubra). The bark ridges have shiny stripes down their centres, and red oak is the oak where the stripes run all the way down the trunk.
- NC State Extension pages for [red](https://plants.ces.ncsu.edu/plants/quercus-rubra/), [pin](https://plants.ces.ncsu.edu/plants/quercus-palustris/), [scarlet](https://plants.ces.ncsu.edu/plants/quercus-coccinea/) and [black](https://plants.ces.ncsu.edu/plants/quercus-velutina/) oak. Red oak grows about as wide as it is tall. Pin oak's lower limbs hang, its middle limbs are level and its upper limbs rise. Black oak has nearly black bark.
- [Minnesota Wildflowers, northern pin oak](https://www.minnesotawildflowers.info/tree/northern-pin-oak), for its deep-cut leaves and pin oak outline.
- The pinkish, downy look of opening leaves comes from search summaries only. I did not open a page that shows it, so compare the first render with a dated photograph.

**Project sources.** [Fall-colour](fall-colour.md) gives the autumn palette. `src/things/seasonal-phenology/` gives every date and share below, which I computed by calling the module.

## Player experience

In July the player walks the Laurel Trail in Waterloo Park past a row of ten young red oaks. The leaves are dark green and large enough to see their pointed lobes from the path. The trunks are grey and still mostly smooth, with flat pale stripes beginning to show.

By the East swings the player finds old red oaks more than half a metre thick. Their crowns are wide domes on a few heavy limbs. The bark is dark and grooved, and the pale stripes shine down the length of the trunk like ski tracks.

In mid-October the maples are orange and gold, but the oaks are only dull olive. Acorns already lie in the grass under the old trees, some without their caps. Under the young trees by the trail there are few or none. By the end of the month the oaks are the last strong colour in the park, brick red on one tree and russet on the next. In December a fifth of the leaves still hang, brown and curled, over fallen acorns. By the middle of April the last acorns are gone.

In Kitchener a pin oak on a boulevard looks different from across the street. Its lowest limbs droop, its top is a narrow point and its leaves are cut almost to the middle. In a woodlot, red oaks are tall poles with small high crowns.

Nothing here needs a button or a label. The player learns the tree by its bark, outline, leaf and season.

## Behaviour and numbers

Lengths are in metres unless stated. d is trunk diameter at breast height in centimetres, H is height and R is crown radius. A value without a named source is chosen, and the reason is beside it.

### Species and shapes

Register the six species keys below. They are the botanical keys that city-tree-inventory gives. Seasonal-phenology is built and uses other names, so keep this table in `profile.ts` and pass the phenology key to `plant`. An inventory key passed straight to `plant` is unknown. All six phenology keys share one row of dates. Later sections use the common names.

| Species key | Phenology key | Shape in the open | Growth table | Leaf | Bark |
|---|---|---|---|---|---|
| `quercus-rubra` | `red-oak` | Open | Red | Shallow lobes | Striped |
| `quercus-velutina` | `black-oak` | Open | Red | Deep cut | Dark and blocky |
| `quercus-coccinea` | `scarlet-oak` | Open | Red | Deep cut | Striped |
| `quercus-shumardii` | `shumard-oak` | Open | Red | Deep cut | Striped |
| `quercus-palustris` | `pin-oak` | Pin | Pin | Deep cut | Smoother |
| `quercus-ellipsoidalis` | `northern-pin-oak` | Pin | Pin | Deep cut | Smoother |

Scarlet, black and Shumard oak total only 26 trees, so they borrow red oak's growth. Northern pin oak borrows pin oak's.

There are three shape meshes, each with an A and a B variant.

- **Open** has a short trunk, a few heavy limbs and a rounded crown.
- **Pin** has one straight leader to the top. The upper third of the limbs rise, the middle third are level and the lower third droop.
- **Forest** has a tall straight trunk and a small high crown. Any of the six keys can use it.

Use the forest shape when the record says `growth: 'forest'`. The framework's record does not list that field, and [sugar maple](tree-sugar-maple.md) asks for it too, so add it once. No inventory field marks the interior of a woodlot. Do not use the map's `wood` areas for this: 19 of the 161 matched trees stand in one, including the old open-grown oaks by the East swings. Also use the forest shape when d is at least 15 and a supplied height is at least 1.40 times the table height, because only a crowded tree grows that thin. In the present map that rule picks two trees, `w-10304820` at 22 cm and 13.64 m, and `w-10305287` at 18 cm and 10.29 m.

### Growth

The framework interpolates between these knots linearly. Each cell gives height / crown radius / crown base.

| d (cm) | Red | d (cm) | Pin |
|---|---|---|---|
| 3 | 3.4 / 0.6 / 1.5 | 3 | 3.4 / 0.5 / 1.1 |
| 8 | 4.8 / 1.0 / 1.8 | 12 | 5.2 / 1.5 / 1.6 |
| 12 | 5.2 / 1.5 / 1.8 | 18 | 6.5 / 2.5 / 2.0 |
| 17 | 6.8 / 2.5 / 2.1 | 24 | 8.5 / 3.5 / 2.5 |
| 24 | 8.3 / 3.5 / 2.4 | 35 | 11.7 / 4.6 / 3.5 |
| 34 | 10.4 / 5.0 / 2.8 | 63 | 17.5 / 8.2 / 5.1 |
| 44 | 12.8 / 6.4 / 3.3 | 72 | 20.0 / 9.0 / 5.8 |
| 58 | 14.8 / 7.4 / 3.7 | 90 | 20.0 / 9.0 / 5.8 |
| 90 | 18.7 / 9.35 / 4.7 | | |

The heights are rounded local medians. The table below shows the Kitchener red oaks behind them. From 8 cm up, the USDA curve gives trees 12 to 26 percent taller than these. The local figures win.

| Diameter band | Trees | Median d | Median height | Median radius |
|---|---|---|---|---|
| 6 to 10 | 191 | 8 | 4.8 | 1.0 |
| 10 to 15 | 297 | 12 | 5.17 | 1.5 |
| 15 to 20 | 164 | 17 | 6.77 | 2.5 |
| 20 to 30 | 235 | 24 | 8.29 | 3.5 |
| 30 to 40 | 139 | 34 | 10.4 | 5.0 |
| 40 to 50 | 51 | 44 | 12.82 | 7.0 |
| 50 to 70 | 50 | 58 | 14.78 | 8.75 |
| 70 and up | 22 | 96 | 18.69 | 10.25 |

From 44 cm the red radius is held to half the height. Merged crowns inflate the measured radius there, and NC State describes the tree as about as wide as it is tall. Each crown base is the USDA base, scaled by local height over USDA height. Pin oak rests on far fewer trees, 82 in all and only one at 72 cm. Its crown base marks where the drooping limb tips hang, so those limbs join the trunk higher up. The 3 cm rows are chosen to match a new planting.

For the forest shape multiply table height by 1.35 when no height is supplied, multiply radius by 0.70, and set the base at 0.45 of the final height. These match the forest form of [sugar maple](tree-sugar-maple.md), so mixed woods look consistent.

### Which size a tree gets

1. **A usable diameter wins.** Usable means above 0 and at most 250 cm. If the map also gives a height, keep that height. Multiply the table base by map height over table height, and use R = min(table radius, H/2). For the forest shape keep the 0.45 base.
2. **Height only.** Invert the red height table, or the pin table for pin and northern pin oak. Hold 3 cm below 3.4 m and hold the largest knot above the top height, which is 90 cm for red and 72 cm for pin. On the 152 mapped red oaks with both values the mean error is −1.10 cm and the mean absolute error 7.50 cm. The framework's general formula gives −6.16 and 8.31.
3. **Neither.** Compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `red-oak-diameter`, divided by 4294967296. Interpolate linearly in this table of diameters.

| Population | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| Red, black | 1 | 4 | 5 | 7 | 11 | 22 | 35 | 46 | 77 | 90 |
| Pin | 3 | 5 | 8 | 12 | 19 | 26 | 38 | 52 | 69 | 72 |

The red row comes from Kitchener's 1,743 measured red and black oaks, with the top end capped at 90 cm. Waterloo's own measured street trees are mostly new plantings and would make every unmeasured street too young. The pin row comes from 107 measured trees in both cities. For scarlet, northern pin and Shumard oak use 3 + 2u, from 3 to 5 cm. The scarlet and Shumard records were created between November 2023 and December 2025, and all eight northern pin oaks measure 2 to 3 cm.

For example, `w-10106736` has u = 0.755250 and gets 22 + 13 × 0.005250/0.15 = 22.455 cm. `w-10103995` has u = 0.441707 and gets 7 + 4 × 0.191707/0.25 = 10.067 cm.

Rule 2 or 3 applies to 683 of the 3,151 records, which is 317 in Waterloo and 366 in Kitchener. Six of Kitchener's are recorded as 0. Mark each result `inferred` and never show it as a measurement. Above 90 cm use the end row for the crown and the real diameter for the trunk. Fifteen trees are that big, and the largest is 155 cm.

### Trunk and limbs

- Use the framework's trunk ring at 1.3 m with radius d/200, its 1.3 times foot flare, its taper and its collider without change. Set limb density to 560 kg/m³, or 580 for the pin shape.
- Give each variant twelve primary limbs, one at a time around the trunk and never in pairs. Turn each limb 137.5 degrees from the one below, with a fixed offset of up to 14 degrees. Variant B starts 70 degrees around from A and has its own offsets. Take the offsets from the material hash of variant name and limb index so that exports repeat.
- Give each limb three laterals, each lateral two shoots and each shoot four leaf clusters. That is 12 × 3 × 2 × 4 = 288 clusters, the count that fall-colour orders.
- Place limbs at these fractions of the live crown and angles from straight up. They are chosen to match the described outlines. Interpolate evenly inside each group.

| Limbs | Open | Pin | Forest |
|---|---|---|---|
| 1 to 4 | 0.00 to 0.16, 74° | 0.06 to 0.28, 112° | 0.02 to 0.22, 62° |
| 5 to 8 | 0.20 to 0.42, 60° | 0.34 to 0.56, 88° | 0.28 to 0.52, 50° |
| 9 to 12 | 0.46 to 0.66, 36° | 0.62 to 0.84, 52° | 0.58 to 0.80, 32° |

- The open trunk divides into two to four rising leaders at 0.35 of the live crown, two in A and three in B. Pin and forest keep one leader to the top.
- Use these crown widths at live crown fractions 0, 0.25, 0.50, 0.75 and 1. Open is 0.62, 0.94, 1, 0.80 and 0. Pin is 0.92, 1, 0.74, 0.40 and 0. Forest is 0.50, 0.90, 1, 0.76 and 0.
- Give open limbs 0.45 of the parent radius at the base, because old red oaks carry few and heavy limbs. Give pin limbs 0.28, because pin oak limbs are thin and many. Forest limbs use the framework's 0.35.
- Crowd three to five buds at each twig end. This is the winter mark of an oak.
- Keep the framework's wind weights 0.16, 0.24, 0.32 and 0.28.

### Bark

| Property | Value |
|---|---|
| Young | #7d776c, smooth |
| Mature | Flat pale ridges #8f8a80, 25 to 50 mm wide, with furrows #4a453e up to 18 mm deep |
| Blend from young to mature | clamp((d − 12)/28, 0, 1) |
| Stripes | Smooth ridge faces 0.4 to 1.5 m long, roughness 0.50, from the foot to the main limbs |
| Trunk foot | Below 0.6 m on trees over 60 cm, ridges break into rough pieces |
| Pin and northern pin | The same, with furrow depth × 0.5 |
| Black | Ridges #57514a and furrows #2b2825, broken into blocks 30 to 60 mm long, with no shine |

The colours and sizes are chosen from the descriptions, not measured. The blend is 0 at 12 cm, 12/28 = 0.4286 at 24 cm and 1 from 40 cm. Limbs use their own thickness in the blend, so old trees keep smooth, striped upper limbs. Ridges are relief in the normal map and never change the collider.

### Leaves

| Property | Shallow lobes | Deep cut |
|---|---|---|
| Blade | 0.17 long, 0.11 wide | 0.12 long, 0.10 wide |
| Lobes | 9, each ending in one to three bristles | 7, each ending in one to three bristles |
| Gap depth, as a share of the way to the midrib | 0.40 | 0.70 |
| Stalk | 40 mm, red | 35 mm, yellow-green |
| Roughness | 0.60 | 0.45 |

The lobes must be pointed. Rounded lobes belong to the white oaks, which are another item.

- Leaf size never changes with d. A small tree has fewer leaves, not smaller ones.
- A cluster is four crossed square cards, or 8 triangles. Each card is e = max(0.18, 0.145 R) wide.
- Fill cards from a repeating patch 0.54 m square with 42 percent of its area covered by leaf. Sample it in metres with explicit gradients so the repeat leaves no seam. Drop any leaf that the card edge would cut.
- Below R = 0.18/0.145 = 1.241 m the minimum card size applies, so draw only floor(288 × (0.145 R/0.18)²) clusters at full cover. At R = 0.6 that is floor(67.28) = 67. Multiply this by the seasonal share below for a small tree.
- This gives 288 × 4 × 0.145² × 0.42/π = 3.24 layers of leaf over the ground under the crown. The USDA equations for red oak give about 3.2 at 24, 34 and 58 cm, so the shade is as deep as a real one's.
- Shadows use the same cutouts as the lens. Build mips that keep each patch's cover at the 0.43 cutoff within 2 percentage points of full size, down to the 8 pixel mip.

| Colour | Value |
|---|---|
| Opening | #b98a72, pinkish and downy |
| Summer | #5f8440 |
| Turning | #8a7a3c, from fall-colour |
| Peak, 55 of 100 red, black and northern pin oaks | #8e3a24 outside, #a5602f inside |
| Peak, the other 45 | #a0552a outside, #ab7a3c inside |
| Peak, scarlet, pin and Shumard | Always the first pair |
| Held dead leaves | #7a5233 |

The summer colour is chosen, darker than the framework's #759856. Fall-colour lets a species set its own. The underside uses the framework's 1.18 multiplier.

### Through the year

Read every value from `plant(phenologyKey, snapshot)`. These are its dates with no annual shift, each at local noon. The shift moves them by up to 4 days either way.

| Event | Date |
|---|---|
| Leaves start to open, growth G = 0 | 25 April |
| Catkins | 13 to 27 May, strongest 20 May |
| Fully leafed, G = 1 | 4 June |
| Acorns fall, `seeds[0]` from 0 to 1 | 5 to 12 October |
| Colour starts, K = 0 | 10 October |
| Fully turned, K = 1, leaves start to fall, D = 0 | 25 October |
| Only held leaves remain, D = 1 | 26 November |

- **Leaves drawn.** Draw floor(cover × 288) clusters. Of these, the held dead ones are floor(dry × 288) and always come first in the framework's material hash order.
- **Opening.** Mix the opening colour to the summer colour in linear light as G goes from 0 to 0.6. At G = 0.25 the leaves are #9c8861 and at G = 0.5 #74854b. New leaves are folded, so use the opening patch until G = 0.4.
- **Old leaves in spring.** The dead leaves from last year fall as the new ones open. Their share is 0.2 × (1 − G), so the last goes on 4 June.
- **Catkins.** Show floor(flower × 288) small cards of hanging strings, 50 to 100 mm long, coloured #b3b45c.
- **Autumn.** When fall-colour is installed its colour and cover values win from 1 September to 1 January. Never require it. Without it, mix summer to turning by 2K up to K = 0.5, then turning to the tree's peak by 2K − 1. On 15 October, K = 5/15 = 0.333 and the leaves are #7e7d3d. The two peak pairs average #9a502a and #a66a34. Without fall-colour take the first pair when the FNV-1a hash of the ID and `red-oak-peak` is below 0.55 and the second pair otherwise. This covers red, black and northern pin oak.
- **Winter.** A fifth of the clusters, floor(0.2 × 288) = 57, stay as curled brown leaves. Show bud clusters on the spray cards. When winter-trees is installed it decides the held leaves from 1 January.

### Acorns on the tree

Each tree has a yearly crop q = c × b × y, from 0 to 1.

- **Size, c.** Zero below 25 cm, then min(1, 0.25 + 0.75 (d − 25)/25), reaching 1 at 50 cm. The USDA age equation puts a red oak at 25.7 cm at 25 years and 48.5 cm at 50 years, which are the silvics ages for first and heavy crops.
- **Tree, b.** Some trees always bear poorly. Use 0.25 when the hash of the ID and `red-oak-bearer` is below 0.25, and 1 otherwise. The quarter is chosen.
- **Year, y.** Use n = (year − 2026) mod 9, taken as 0 to 8. Years 0, 3 and 5 are good with y = 1. Years 1, 4 and 6 follow a good one and have y = 0.15. Years 2, 7 and 8 have y = 0.40. Good years are then 3, 2 and 4 years apart, inside the silvics range. All oaks here share the year, because neighbouring oaks tend to crop together. The pattern itself is chosen, not a forecast. The year 2026 is good, 2025 has 0.40 and 2027 has 0.15.

Show floor(144 × q × (1 − `seeds[0]`)) sprays of two acorns from 4 June. They grow evenly to full size by 1 September. They are #8a9a4e until 10 September and #7a4f2c from 28 September, with an even mix between. From 1 January until 4 June there are none on the tree, whatever `seeds[0]` says.

| Key | Acorn length | Cap |
|---|---|---|
| Red | 25 mm | Shallow saucer over a quarter |
| Pin, northern pin | 13 mm, 15 mm | Thin saucer over a quarter |
| Scarlet, black | 20 mm, 18 mm | Deep bowl over half |
| Shumard | 25 mm | Shallow saucer over a quarter |

### Acorns on the ground

Fallen-branches-and-tree-litter owns ground litter. It is not built, so this item provides a simple display that it can take over.

- Each tree has 160 fixed places, spread evenly by area within 1.0 crown radius. They come from hashes of the ID and place index. The number is chosen to read as scattered acorns, about one per square metre under a 7 m crown.
- From the start of the drop to 31 December show floor(160 × q × `seeds[0]` × left). From 1 January to 15 April use last year's q and treat the seeds value as 1.
- Left is 1 until noon on 15 October. It then falls evenly over 47 days to 0.2 × y at noon on 1 December, and evenly to 0 at noon on 15 April, which is 135 days later, or 136 when that February has 29 days. Count local calendar days so that clock changes do not matter. Squirrels, deer and insects take the rest. In a poor year they take nearly everything, which is why the remainder also uses y.
- One place in four shows a loose cap instead of an acorn. Fill places in hash order, so an acorn never moves between dates.
- Lay each on the height and normal from `ctx.ground.surfaces.groundAt(x, z)`, touching the surface. That call returns null in two cases. If `tiles` has no entry for the 256 m tile, named `floor(x/256)_floor(z/256)`, the ground is not loaded, so leave the place pending and try again on `groundChanged`. If the tile is loaded, there is no usable ground there, so reject the place. Place acorns again when `groundChanged` names their tile.
- Reject a place within half the width of a `road`, `service`, `aisle`, `driveway`, `approach` or `rail` row of `ctx.plan.data.streets`, in water by `ctx.physics.wet(x, z)`, or inside a building, where `ctx.plan.at(x, z)` returns a layout. Do not replace it. Sidewalks, trails and grass are allowed. Paved parking lots are areas, not street rows, and are allowed too. Leaving vehicle lanes clear is chosen, because traffic would crush the acorns.
- Acorns have no collision and no sound, and they do not affect walking or tires. Hide one when `snowDepthM` from the surface weather layer's `sample({x, y, z})` is more than its height. That call can return null, which counts as no snow. Sample when a tile loads and when the layer's `subscribe` notice lists `snowDepthM` or `geometry` in `changed`, never every frame.

## States and edge cases

**Dates are computed, never accumulated.** A jump, sleep, reload or fast travel sets leaves and acorns in one published frame and replays nothing.

**New year.** Held leaves stay at 0.2 on both sides of midnight. Ground acorns switch from this year's crop to last year's, which is the same crop, so the count does not change. `seeds[0]` itself falls from 1 to 0 at the new year, so using it directly would clear the ground wrongly.

**Year before 2026.** Use a remainder that is never negative. The year 2025 is class 8.

**Conflicting names.** Two Waterloo rows read "Quercus robar / Oak, red". City-tree-inventory decides them. Draw this item only if it resolves them to one of the six keys. They are not in the 3,151.

**Unidentified oaks.** Waterloo has 47 rows and Kitchener 103 that say only oak. They never use this profile.

**Same position.** `w-10305334` at 5 cm and `w-10305117` at 25 cm are both recorded at (749.8, 233.49). Two Kitchener pairs also share a point. The inventory decides which is drawn. This item draws one tree for each record it is given and never moves one.

**Tight sites and wires.** The framework's fitted crown, walls and lanes win over the table. One mapped red oak, row 2043, has a fitted crown. In Kitchener 90 of these trees stand under or beside overhead lines, and tree-pruning-and-utility-clearance owns their cuts.

**Damage and removal.** Use the framework's rules. A cut limb takes its leaves, catkins, buds and acorns with it. Acorns already on the ground stay. A removed tree also removes its ground acorns. A dead standing tree shows bark and wood only and bears nothing.

**Collision.** The trunk is solid under the framework's rule. Leaves, limbs above the trunk collider and acorns touch nothing.

**Loading failure.** An error thrown from `setup` stops every feature and keeps the page from opening. So load this item's files inside `setup`, all at once and before registering, and catch each error there. Treat a file as failed after 15 seconds, a chosen limit. The page waits for `setup`, so a slow file can delay opening by up to that long. The capture harness replaces `setTimeout` and fires it only when its clock advances, so no check may rely on this limit running out. If tree-framework or city-tree-inventory itself fails in `setup`, the page does not open, and nothing here can prevent that.

- If a shape's mesh fails, register that shape with the framework's template and this item's sizes and colours. Report it once with `console.error` and retry on the next page load.
- If the textures fail, use the framework's bark and leaf cells with this item's colours, and hide catkins, buds and acorns.
- If `plant` throws during play, catch it, use the dates in the table above with no shift, and report it once. An error that escapes `update` releases this item and everything that requires it.

**Stop, restart and late results.** The host starts and stops all features together. A stop also ends any ground claim, so the owner claims again after a restart. Register every disposer with `ctx.onCleanup` and pass `ctx.signal` to every load. Release any result that arrives after the signal aborts. If only this item is released, the framework returns its trees to the fallback shape in the same frame with their trunks still solid.

**Saving.** Save nothing. The ID, the record and the date reproduce every tree and acorn.

## Interfaces

Put TypeScript in `src/things/tree-red-oak/`, with `profile.ts` for tables, `season.ts` for the year, `acorns.ts` for the crop and ground places, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-red-oak/`, and exports in `public/assets/things/tree-red-oak/`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library`, `ground-surfaces`, `surface-weather-layer` and `capture-harness` in `requires`.

- **tree-framework, not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast`, change receipts and `walk.treeQA`. It owns meshes at run time, wind, collision, detail choice, damage and the flight view. The inventory stages the trees, not this item.
- **city-tree-inventory, not built.** Its spec promises `resolveSpecies(city, latin, common, genus)`, which gives a botanical `speciesKey` such as `quercus-rubra`, and `standing(rect, signal)`, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>` in lower case.
- **seasonal-phenology, built.** `plant`, `at`, `current` and `subscribe`. Subscribing makes no first call, so read `current()` first. Use `seeds[0]`, not `release`, which rises and then falls. Do not pass a tree ID as the `id` of the condition, because `plant` throws on a field it does not know. Change nothing there.
- **asset-pipeline, built.** Call `loadLevel(manifest, key, level, signal)`. The budget is a manifest field, so set `budget: 'section'` there. Export the 18 models without images, and load the two maps once in this item's own code. Releasing a loaded model disposes its textures, so a map inside a model could not be shared.
- **material-library, built.** `registerFinish(id, 'vegetation', overrides)` changes tint, roughness and similar values but takes no texture. The leaf and bark maps therefore go through the framework's own material.
- **ground-surfaces and surface-weather-layer, built.** `groundAt`, `tiles` and `groundChanged` are on `ctx.ground.surfaces`. `sample` and `subscribe` come from `ctx.get('surface-weather-layer')`.

Three more needs go beyond the framework's spec, besides the `growth` field above. [Norway maple](tree-norway-maple.md) and [honey locust](tree-honey-locust.md) ask for the same three, so build each once and share it.

1. **`infer(record)`, milestone 1.** An optional size function in the species profile. The inventory calls it for values that would otherwise come from the general formula.
2. **`leafTint`, milestone 3.** A per-tree linear multiplier, equal to the wanted colour over the summer colour. The framework applies it after the leaf colour source and before the underside multiplier, then clamps to 1. At G = 0 it is (4.240, 1.101, 3.282). It must not touch held dead clusters.
3. **`spray`, milestone 3.** A per-tree channel for small cards. Catkins, acorns and buds share it, and they never overlap in date. Milestone 4 adds an acorn count, size and colour.

### What it provides

`ctx.get('tree-red-oak')` returns:

| Function | Result |
|---|---|
| `form(id)` | Species key, shape, diameter, and the evidence for each |
| `sizeFor(key, d, growth?)` | Height, crown radius and crown base |
| `state(id, instant?)` | G, K, D, clusters drawn, dead clusters, catkins, mean colour, crop q, acorn sprays |
| `groundAcorns(id, instant?)` | Each shown acorn's stable index, position, rotation, length and whether it is a loose cap |
| `claimGround(owner)` | Hands the ground display to one owner and returns a disposer |
| `coverage()` | Counts by city, key, shape, size rule and bearing |

Only one owner can hold the ground at a time. A second claim throws and changes nothing. On claim this item's ground acorns stop in the same frame, and on release they return for the current date. `groundAcorns` keeps answering during a claim. An unknown ID or key, or a diameter that is not positive, throws a `RangeError`. The service also holds `ready`, a promise that resolves when the loaded trees are bound. The capture adapter offers it as `tree-red-oak/ready`.

Each hook below is an offer. None of these items has code today and no check depends on them.

- **fall-colour** gets matching colours and 288 ordered clusters.
- **winter-trees** gets the held dead share, bud cards and full limb geometry for snow.
- **fallen-branches-and-tree-litter** calls `claimGround` and reads `groundAcorns`. **Fallen-leaves** uses the leaf sizes here.
- **squirrels-and-chipmunks** and **songbirds** read `state` and `groundAcorns` for food and use the framework's perch sockets.
- **private-and-woodlot-trees** and **woodlots-and-understory** place woodland oaks with the same six keys, their own IDs and `growth: 'forest'`.
- **victoria-park-plantings** and **cemetery-trees-and-grounds** use the same trees by inventory ID.
- **young-planted-trees** calls `sizeFor` for small trees. **Tree-pruning-and-utility-clearance** and **tree-stumps-and-removals** use the framework's cuts and the end-grain cell.

### Existing code

Add one line to `src/main.ts`, a `redOakQA` getter in the `walk` object beside `phenologyQA`. Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts` and the phenology modules unchanged. The framework replaces the old meshes.

### Test control

Extend loopback QA with `walk.redOakQA`. Its overrides stay in memory. A reload or a feature restart clears them, except that `fail` and `hold` live in the module and survive a restart. A forced load failure needs `walk.things.stop()` and then `await walk.things.restart()`, which stop and start every feature. That also clears the clock pin, the environment pins and the phenology departures, so set them again before comparing anything.

- `form(id, key, d, growth?)` takes one of the six species keys and replaces one tree at the same root with table sizes. `restore(id)` undoes it.
- `crop(id, q)` forces the crop, and `crop(id)` clears it.
- `place(x, z)` says whether a ground acorn may lie there, with the reason.
- `fail(stage, shape?)` fails the next `mesh` load, of the named shape if one is given, the next `texture` load, or the next `calendar` read. `hold(stage)` pauses the next `mesh` or `texture` load and returns its release function. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the registration, so the fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus drawn ring radius, crown, level and triangles. `census()` returns `coverage`.

Register the same settings with `registerCapture('tree-red-oak', adapter)`. An unknown setting throws.

## Coverage

These counts are standing trees in the two services on 24 December 2026. They leave out stumps, trees marked for removal and planned plantings.

| Species | Waterloo | Kitchener | Total |
|---|---|---|---|
| Red, Quercus rubra | 926 | 2,080 | 3,006 |
| Pin, Q. palustris | 10 | 101 | 111 |
| Scarlet, Q. coccinea | 0 | 16 | 16 |
| Northern pin, Q. ellipsoidalis | 8 | 0 | 8 |
| Black, Q. velutina | 0 | 7 | 7 |
| Shumard, Q. shumardii | 0 | 3 | 3 |
| All | 944 | 2,207 | 3,151 |

Waterloo types are Street 517, Park 331, Cemetery 65 and Facility 31. In Kitchener 1,239 stand on boulevards, 524 in city parks and 296 on lawns, and the other 148 are in medians, cemeteries, natural areas and elsewhere. These are public trees only. Private and woodlot oaks come from their own items through the same six keys, and this item invents none.

By recorded diameter, 576 trees are 25 cm or more and can bear acorns. Victoria Park in Kitchener has 77 of the 3,151, and 17 of those are at least 50 cm.

The walkable world contains 186 Waterloo red oaks and none of the other five species. No Kitchener tree is inside it. Of the 186, 161 match a mapped tree, 100 in parks, 35 on streets and 26 at facilities. They share 160 mapped trees because of the pair at one position. 152 of the 161 have a diameter. The inventory places the other 25. By the rules above 53 of the 161 bear acorns, and 13 of those are poor bearers.

`node tools/things/tree-red-oak/census.mjs OUT` reads the inventory's pinned releases and prints these counts, the size rule for each row and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** An old open red oak is a broad dome, about as wide as it is tall, on a few thick limbs. A young one is a loose upright oval. A pin oak is a narrow pyramid with a drooping skirt. A forest oak is a pole with a high crown. Each must be recognisable without leaves and as a black shape.

**The marks to get right.** First, pale smooth stripes run down between dark furrows for the length of the trunk. Second, leaf lobes are pointed with fine bristles. Third, buds crowd at twig ends. Fourth, late colour is brick, rust and tan, never bright orange.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a roughness mask. In uncompressed RGBA8 with full mips they take 2 × 22.369620 = 44.739240 MB, which is the limit here. In BC7 they would take 2 × 5.592432 = 11.184864 MB. The asset pipeline cannot load BC7 today. Material-library has a BC7 loader, but only for its own texture pack. Move to BC7 only when a loader for these maps exists and the images match. Split each into sixteen 512 pixel cells with 504 usable pixels. Fifteen are used: shallow leaf patch, deep-cut leaf patch, opening patch, dead leaf patch, catkins, buds, shallow-cap acorn, deep-cap acorn, loose cap, young bark, striped bark across two cells, black oak bark across two cells, and end grain. A patch pixel covers 540/504 = 1.07 mm, so a red oak leaf is about 159 pixels long. Store leaves as neutral values and tint them.

**Variants.** Three shapes, two variants and three levels make 18 files. Species, colour, leaf patch, bark and crop are values on each tree and add no draw.

**Triangles per tree per pass**

| Part | L0 | L1 |
|---|---|---|
| Wood | 2,688 | 700 |
| Leaf clusters | 288 × 8 = 2,304 | 72 × 8 = 576 |
| Catkin, acorn or bud cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 6,144 | 1,564 |

L0 wood is leaders 240, roots 144, limbs 576, laterals 36 × 24 = 864 and shoots 72 × 12 = 864. The framework allows 8,192 and 2,048. L2 is 8 triangles or the framework's impostor. The most tree draws are 6 variants × 3 levels × 2 surfaces = 36 per pass, plus one for ground acorns. A ground acorn has 32 triangles near and 8 far, so one tree has at most 160 × 32 = 5,120. Mesh buffers may use 3 MB. No model exists, so these are design limits. Measure the first export and correct them.

**Worst case.** If all 161 bound trees were visible at one level, a pass would draw 989,184 triangles at L0, 251,804 at L1 or 1,288 at L2. The first figure is a limit, not a target. Every record in both cities at L2 costs 3,151 × 8 = 25,208. The most trees of 25 cm or more within 450 m of any oak is 38, so ground acorns there need at most 38 × 5,120 = 194,560 near triangles, or 48,640 far ones.

**Distance.** Within 5 m the player sees lobes, bristles, stripes and acorn caps. At 30 m the crown is a textured mass over visible limbs. Merge detail only where the framework's image rule passes.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If that bench is absent, use `public/assets/campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the open red oak in Waterloo Park",
    "goal": "Export the open variants with striped bark and pointed-lobed leaves, register the species, apply its growth and size rules, and show the mapped trail row and old grove with collision and test controls. Other keys use the framework's fallback until milestone 2."
  },
  {
    "title": "Add pin, scarlet, black, northern pin, Shumard and woodland oaks",
    "goal": "Export the pin and forest shapes, the deep-cut leaf and the black oak bark, resolve all six keys, and show each at true size beside the red oak."
  },
  {
    "title": "Carry leaves through spring, late colour and winter",
    "goal": "Drive pinkish opening leaves, catkins, late russet and red colour, slow leaf drop, held brown leaves and winter buds from the phenology dates, including jumps, failure and restart."
  },
  {
    "title": "Grow acorns, drop them and clear the ground by spring",
    "goal": "Choose bearing trees and good years, show acorns growing and falling, lay them on the ground until April, and let the litter item take the ground over."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver reduced levels and the flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. What works today is the capture harness, `walk.phenologyQA`, `walk.clockQA`, `walk.environmentQA`, travel, and the old trees and colliders on the same rows. The expected numbers come from the rules above, the phenology module and the map files. Nobody has looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player and reduced motion on. Start from the harness's `quad` case, as `tools/world/findings/spec-tree-framework/baseline.mjs` does, and replace its `pose`, `when`, `sky`, `inputs`, `cameras` and `fixtures`. Unless a check says otherwise use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant` in epoch milliseconds, here 1784221200000, `environment-state` with `global: {sky: 'Clear', wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`. Add `environment-state/published`, `tree-framework/ready` and `tree-red-oak/ready` to `wait`. The last two exist only once those items register their adapters. Dates without a time mean 12:00. A case holds one date and cannot call a service partway through, so use one case for each date, or a driver script like that probe that calls `walk.clockQA.pin(instant, sky)`. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Yaw 0 faces north. Fixed cameras have a 56 degree vertical field.

- **Trail.** The player stands on the Laurel Trail in Waterloo Park at (744.0, 222.2), ground −2.722, yaw 0.760 facing northwest, pitch −0.12.
- **Trail Wide.** The camera is at (751.4, 24, 238), yaw 0.7216, pitch 0.583.
- **Grove.** The player stands near the East swings at (953, 268), ground 6.330, yaw 0, pitch −0.12.
- **Grove Wide.** The camera is at (953, 34, 295), yaw 0, pitch 0.60.
- **Trunk.** The camera is at (953.69, 8.126, 259.84), yaw 0, pitch 0. It is 1.5 m south of row 1806 and 1.3 m above that tree's ground.

| View | Row | ID | Position | d | Map height | R | Base |
|---|---|---|---|---|---|---|---|
| Grove | 1806 | w-10304311 | (953.69, 258.34) | 61 | 14.55 | 7.2750 | 3.6397 |
| Grove | 1165 | w-10304313 | (957.82, 247.12) | 59 | 18.38 | 7.4609 | 4.5960 |
| Grove | 1627 | w-10304317 | (944.44, 243.26) | 70 | 15.93 | 7.9650 | 3.9917 |
| Grove | 1981 | w-10304319 | (944.32, 237.41) | 64 | 19.44 | 7.7656 | 4.8659 |
| Grove Wide | 2043 | w-10304997 | (988.80, 250.01) | 32 | 9.32 | 4.6600 | 2.5401 |
| Trail | 1711 | w-10305122 | (737.95, 221.07) | 24 | 7.94 | 3.5000 | 2.2959 |
| Trail | 1634 | w-10305277 | (733.49, 216.47) | 26 | 7.73 | 3.8000 | 2.1984 |
| Trail | 2244 | w-10305174 | (728.57, 211.72) | 28 | 7.57 | 3.7850 | 2.1203 |
| Trail | 1167 | w-10305179 | (723.95, 206.66) | 21 | 6.30 | 3.0714 | 1.8688 |
| Trail | 2326 | w-10305137 | (718.41, 200.68) | 24 | 7.26 | 3.5000 | 2.0993 |

Row 2043 also has a fitted crown, and the framework's fit may make it smaller than the table says.

Other map trees stand in these views. From Grove, row 13793 stands almost in line with row 1165 and 5.6 m nearer, so it hides much of that tree. From Grove Wide it hides the lower crown of row 1165. From Trail, row 11632 is only 2.7 m to the left of the player and its crown may cover part of row 1711. Judge whole crowns from the wide cameras. The five trail trees stand in line there, one above another in the image.

### Checks

1. **Milestone 1, player view.** Capture Grove, Trunk and Trail at 0 s. In Grove, rows 1806, 1165 and 1627 stand 9.66, 20.88 and 24.74 m ahead, at 0.69 m right, 4.82 m right and 8.56 m left. Row 1806 reports the open shape, a supplied diameter of 61 cm and a ring radius of 0.305 m. Its table height is 14.8 + 3.9 × 3/32 = 15.1656 m and table radius 7.5828 m, so its radius is held to 14.55/2 = 7.2750 m and its base is 3.7938 × 14.55/15.1656 = 3.6397 m. Trunk shows pale smooth stripes between dark furrows from the bottom to the top of the image. In Trail, rows 1711 and 1634 stand 4.99 and 11.39 m ahead and 3.61 and 3.67 m left. Row 1711 has a bark blend of 0.4286. Its leaves show pointed lobes, their summer colour is #5f8440, and no card edge is visible.

2. **Milestone 1, wide view and growth.** Capture Grove Wide and Trail Wide at 0 s. All five trees of each view fall inside the frame by projection. The grove trees are broad domes. At 1, 2, 3, 4 and 5 s call `walk.redOakQA.form` on `w-10305122` with `quercus-rubra` and 3, 12, 24, 44 and 90 cm, and capture Trail Wide. Expect heights 3.4, 5.2, 8.3, 12.8 and 18.7 m, radii 0.6, 1.5, 3.5, 6.4 and 9.35 m, and ring radii 0.015, 0.060, 0.120, 0.220 and 0.450 m. The 3 cm tree draws 67 clusters and the others 288. A leaf blade is 0.17 by 0.11 m each time. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** Pass records straight to `infer`. `w-10106736` with no diameter or height gives 22.455 cm, and `w-10103995` gives 10.067 cm. With a height of 9.35 m and no diameter, a red oak gives 24 + 10 × 1.05/2.1 = 29.0 cm. A diameter of 0 counts as missing. Then test the collider of row 1806. The present rule gives 0.326 × 14.55 × 0.1 × 0.897 = 0.42547 m. A 0.05 m probe 1 m above the ground on the east side touches at 0.47447 m from the axis and is clear at 0.47647 m. The foot flare, 1.3 × 0.305 = 0.3965 m, stays inside. In a second case use fixture `wind: [5, 0]` and sample 0, 0.5 and 1.35 s with the framework's time control. No branch moves more than 14.55 × 0.0897 × 0.034 × 5 = 0.2219 m before leaf flutter, and the trunk does not move.

4. **Milestone 2, player view.** At Trail use `form` to set these trees at 0 s, then capture the player view and Trail Wide.

   | ID | Key and shape | d | Height / radius / base |
   |---|---|---|---|
   | w-10305122 | quercus-palustris | 35 | 11.7 / 4.6 / 3.5 |
   | w-10305277 | quercus-coccinea | 34 | 10.4 / 5.0 / 2.8 |
   | w-10305174 | quercus-velutina | 44 | 12.8 / 6.4 / 3.3 |
   | w-10305179 | quercus-rubra, forest | 44 | 17.28 / 4.48 / 7.776 |
   | w-10305137 | quercus-rubra | 44 | 12.8 / 6.4 / 3.3 |

   `observe` returns these sizes. The pin and scarlet oaks have leaves cut 0.70 of the way to the midrib. The black oak's bark is dark and blocky without shine. The pin oak's lowest four limbs point below level.

5. **Milestone 2, wide view.** Set each key and shape in turn on `w-10305122` at 44 cm, alone, and capture Trail Wide with leaves, without leaves, and in solid black. The open, pin and forest outlines can be told apart in all three images. The pin oak at 44 cm is 11.7 + 5.8 × 9/28 = 13.5643 m tall with a radius of 4.6 + 3.6 × 9/28 = 5.7571 m.

6. **Milestone 2, edge case.** The 3,151 rows hold eight distinct name pairs, three in Waterloo and five in Kitchener. Pass each to the inventory's `resolveSpecies`, then to the table in `profile.ts`. The results are the six species keys with none left over, and `plant` accepts all six phenology keys. Bur, white, swamp white and English oak names, and names that say only oak, resolve to none of them. `w-10304820` and `w-10305287` report the forest shape and every other bound tree the open shape, including the four Grove rows that stand in a mapped `wood` area. Then call `fail('mesh', 'pin')`, `walk.things.stop()` and `await walk.things.restart()`, wait for `ready` and set the clock pin, environment pins and departures again. The restart must succeed with every other feature running. Set `w-10305122` to `quercus-palustris` at 35 cm with `form`. It shows the framework's template 11.7 m tall with a solid trunk, one error is reported, and neighbours do not change. Reload the page, call `form` again and expect the pin shape.

7. **Milestone 3, player view through the year.** Capture Grove on each date and read row 1806. Total clusters are floor(cover × 288) and dead clusters floor(dry × 288).

   | Date in 2026 | G, K, D | Clusters | Dead | Expected look |
   |---|---|---|---|---|
   | 16 January | 0, 0, 0 | 57 | 57 | Curled brown leaves #7a5233 and bud clusters |
   | 5 May | 0.25, 0, 0 | 115 | 43 | New leaves #9c8861 among old brown ones |
   | 20 May | 0.625, 0, 0 | 201 | 21 | Green #5f8440 with 288 catkin cards |
   | 4 June | 1, 0, 0 | 288 | 0 | Full summer green |
   | 5 October | 1, 0, 0 | 288 | 0 | Still summer green |
   | 15 October | 1, 0.333, 0 | 288 | 0 | Olive #7e7d3d without fall-colour |
   | 25 October | 1, 1, 0 | 288 | 0 | Peak russet or red |
   | 10 November | 1, 1, 0.5 | 172 | 28 | Thinning, some leaves brown |
   | 5 December | 1, 1, 1 | 57 | 57 | Only held brown leaves |

   If fall-colour is installed, its own values decide colour and cover on the autumn dates, with its per-tree date offset forced to 0.

8. **Milestone 3, wide view.** Capture Grove Wide on 20 May, 15 October, 25 October and 5 December. The crowns go from thin fresh green to olive, then to brick and russet, then to bare limbs with brown remnants. No crown is bright orange. On 15 October also read `plant('sugar-maple')` and `plant('red-oak')`. K is 1 for the maple and 0.333 for the oak, so the oak turns later. This item draws no maple. If sugar maple's own item is installed, put its 15 October capture beside this one: its trees are orange while the oaks are olive.

9. **Milestone 3, edge case.** At Grove jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect 57 dead clusters and an identical tree. Call `walk.phenologyQA.setDepartures(-2, 0)`, which moves spring 4 days later. At noon on 9 May G = 0.25, the value of 5 May. Reset to (0, 0). Then call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start waits, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, call `walk.things.restart()`, wait for `ready` and set the clock pin, environment pins and departures again. Expect one set of trees, one collider each and no late change. Finally call `fail('calendar')`, pin noon on 15 May and expect G = 20/40 = 0.5 and 172 clusters from the table dates, with one report.

10. **Milestone 4, player view.** Capture Grove on each date. Row 1806 has bearer hash 0.57445, so b = 1. It is over 50 cm, so c = 1. Ground counts are before rejected places.

    | Date | Acorn sprays | Ground acorns |
    |---|---|---|
    | 16 January 2026, crop of 2025 with y = 0.40 | 0 | left 0.08 × (1 − 46/135) = 0.0527, floor(3.37) = 3 |
    | 16 July 2026 | 144, growing | 0 |
    | 5 October 2026 | 144, #7a4f2c | 0 |
    | 8 October 2026 | floor(144 × 4/7) = 82 | floor(160 × 3/7) = 68 |
    | 15 October 2026 | 0 | 160 |
    | 10 November 2026 | 0 | left 1 − 0.8 × 26/47 = 0.5574, floor(89.19) = 89 |
    | 5 December 2026 | 0 | left 0.2 × (1 − 4/135) = 0.1941, floor(31.05) = 31 |

    Row 1165 has bearer hash 0.12817 and is a poor bearer, with 36 sprays on 5 October and 40 ground acorns on 15 October. Each acorn touches the grass within 0.003 m. About a quarter of the places show loose caps.

11. **Milestone 4, wide view.** From Grove Wide capture 15 October and 5 December. Acorns lie only inside the crown circles, at most 7.2750 m from row 1806. At Trail on 15 October rows 1711, 1167 and 2326 have none because they are under 25 cm. Row 1634, at 26 cm, has c = 0.25 + 0.75/25 = 0.28 and floor(44.8) = 44.

12. **Milestone 4, edge case.** At Grove compare 31 December 2026 at 23:59 with 1 January 2027 at 00:01. Row 1806 shows floor(160 × 0.2 × (1 − 30.5/135)) = 24 acorns both times, in the same places. At noon on 15 April 2027 there are none. On 5 October 2027 y = 0.15 and the tree has floor(21.6) = 21 sprays. Return to 15 October 2026 and claim the ground. The acorns vanish in that frame while `groundAcorns` still lists them. A second claim throws. Release it and expect the first image. Walk over the acorns and expect no change in speed or height. With their tiles loaded, `place` refuses Seagram Drive at (674.70, 19.25), the park service road at (987.525, 260.15), the ION track at (727.40, 221.945), Silver Lake at (1128.62, 434.87) and the park washroom at (952.77, 285.97), each with its own reason. It allows the trail at (744.0, 222.2). On a tile that is not loaded it answers pending, not refused. Call `walk.environmentQA.capture({sky: 'Clear', wind: [0, 0], snowDepthM: 0.10})` and then its `refresh()`, and expect no acorn visible. Capture again with a depth of 0 and expect them back. Remove the tree through the framework and expect its acorns to go too.

13. **Milestone 5, wide view and full coverage.** Run the census on the pinned releases. With the 24 December data expect 926 + 10 + 8 = 944 in Waterloo, 2,080 + 101 + 16 + 7 + 3 = 2,207 in Kitchener and 3,151 in all, each with one key and one shape. Expect 161 bound rows, 152 with supplied diameters and 9 inferred from height, and 53 bearing trees with 13 poor bearers. Report the other 25 rows in the walkable world as placed or awaiting the inventory. Load every page in key order and in reverse and expect the same ID set with no duplicate ID. Return to Grove Wide and expect the image from check 2.

14. **Milestone 5, reduced against full detail.** From Trail, Trail Wide, Grove, Grove Wide and the travel flight from Trail to Grove, capture the automatic image and the forced full-detail image from the same frozen state. The trip is 213.96 m, so the flight rises to 370 + 0.16 × 213.96 = 404.2 m. For the flight only, the driver calls Playwright's `page.emulateMedia({reducedMotion: 'no-preference'})`, because the flight is not drawn otherwise, and restores the native timers as `baseline.mjs` does. From Trail it calls `walk.travel(-1, {x: 953, z: 268, yaw: 0, pitch: -0.12, label: 'Grove'})`. That call is refused if `landing` in `src/travel.ts` would move the player off the point, so first confirm that it returns an offset of 0 at Grove. Repeat on 16 July, 20 May, 15 October and 5 December, and with the trees of check 4. Require identical coverage and alpha at every pixel and at most 1 of 255 difference in any sRGB channel, including shadows and ground acorns. Do not align, blur, mask or average the images. At least one tree must use L1 and one L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

15. **Milestone 5, performance and edge case.** At Grove on 15 October and at Trail on 16 July, time `walk.render` through a one-pixel `readPixels`, skipping five warm draws and sorting the next 30. Use the native `performance.now` saved before the harness replaces it, because the replacement does not advance. Alternate three runs after `enable(false)` with three after `enable(true)` and take the middle result of each. The first set is the baseline, because no timing exists yet for these views. The median and 95th percentile may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. Trees use at most 6,144, 1,564 and 8 triangles at L0, L1 and L2, with at most 36 tree draws and one ground acorn draw per pass. Textures use at most 44.739240 MB in RGBA8 and mesh buffers 3 MB. Then toggle `enable` ten more times. Buffer, texture and collider counts return to their first values, and there are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets and the flight view.
- **city-tree-inventory** owns positions, status, conflicting names and new trees.
- **tree-bur-and-white-oaks** owns bur, white, swamp white, shingle and chinkapin oak. **Tree-english-oak** owns English oak and its columnar form.
- **private-and-woodlot-trees** and **woodlots-and-understory** own where private and woodland oaks stand.
- **seasonal-phenology** owns the dates. **Fall-colour** owns autumn colour, and **winter-trees** owns held leaves after 1 January.
- **fallen-branches-and-tree-litter** owns ground acorns once built, with any crunch, rolling or sweeping. **Fallen-leaves** owns leaves on the ground.
- **squirrels-and-chipmunks** and the other wildlife items own eating and burying acorns.
- Oak seedlings, oak wilt and other disease, and picking up acorns are not part of this item.
