# White, Austrian, red and Scots pine

## Summary

This item gives 2,459 standing city pines their own shapes, needles, bark, spring candles and cones. There are 719 in Waterloo and 1,740 in Kitchener. Austrian pine is dark and stiff, with needles in heavy round tufts. White pine is soft and blue-green, in wide level tiers. Scots pine has orange flaking bark high on its trunk, and red pine grows a straight pink-brown trunk. Pines in close groups lift their crowns and show bare trunks. The two cities recorded 337 of these trees only as pine, so this item also gives each of those a marked, inferred species.

## References

All pages and data were read on 24 December 2026. No footage is used, because this item has no timed player action.

### Counts and sizes

- [Waterloo Street Trees layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. Take species, status, address, position and DBH_CM.
- [Kitchener Trees layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. Take the same facts and the LOCATION and PARK fields.
- [Kitchener Crown Height Model 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), one value for each metre. Take the median heights by diameter given below. Trees in groups read too tall.
- [US Forest Service Urban Tree Database](https://doi.org/10.2737/RDS-2016-0005), McPherson and others, 2016. It has 61 measured Austrian, 71 white and 59 Scots pines in the towns used here, and none of the others. Take height, crown base and crown width. Its [report](https://research.fs.usda.gov/treesearch/52933) gives wood densities of 340 kg per cubic metre for white pine and 430 for Austrian and Scots pine.

### White pine

- [Ontario tree guide](https://www.ontario.ca/page/eastern-white-pine), [NC State Extension](https://plants.ces.ncsu.edu/plants/pinus-strobus/) and [Wikipedia](https://en.wikipedia.org/wiki/Pinus_strobus). Soft blue-green needles in fives, smooth young bark, ridged old bark and long hanging cones.
- [Silvics manual](https://research.fs.usda.gov/silvics/eastern-white-pine). Dead lower limbs stay on the trunk for more than 25 years. Good seed years come every three to five years. Cones ripen in August and September of their second year, and most seed leaves within the month after.

### Austrian pine

- [Wikipedia](https://en.wikipedia.org/wiki/Pinus_nigra). Needles in pairs, 10 to 18 cm long and 1.5 to 2 mm wide. Cones 5 to 10 cm in groups of two to four, opening from December to April. Old trees have a dome or a flat top.
- [Illinois Wildflowers](https://www.illinoiswildflowers.info/trees/plants/aust_pine.html), [Ohio State University](https://hvp.osu.edu/pocketgardener/source/description/pi_nigra.html) and [NC State Extension](https://plants.ces.ncsu.edu/plants/pinus-nigra/). Stiff dark needles, use as a screen, and tip blight, mostly after the tree is about 30 years old.

### Red, Scots, mugo and jack pine

- [Ontario tree guide](https://www.ontario.ca/page/red-pine) and [silvics manual](https://research.fs.usda.gov/silvics/red-pine) for red pine. It has stout level whorls, sheds lower branches from about 25 years in dense stands, and crops well every three to seven years.
- [NC State Extension](https://plants.ces.ncsu.edu/plants/pinus-sylvestris/) and [Wikipedia](https://en.wikipedia.org/wiki/Scots_pine) for Scots pine. Short twisted needles that turn darker yellow-green in winter, orange flaking upper bark, a rounded or flat top, and cones that open in spring.
- [Mugo pine](https://en.wikipedia.org/wiki/Pinus_mugo). Many stems, needles 3 to 6 cm and cones 2.5 to 6 cm.
- [Jack pine](https://en.wikipedia.org/wiki/Jack_pine). Yellow-green needles 2 to 4 cm long, and cones 3 to 5 cm that point forward and often stay closed for years.

### Autumn needle drop

- [Morton Arboretum](https://mortonarb.org/plant-and-protect/tree-plant-care/plant-care-resources/seasonal-needle-drop/). White pine sheds its two and three year old needles in autumn, yellow and then brown. Austrian and Scots pine keep needles for three years, and red pine sheds in the fourth.
- [Colorado State Forest Service](https://csfs.colostate.edu/2021/09/22/fading-off-color-pine-needles-normal-in-autumn/), 22 September 2021. The inner needles fade and the branch ends stay green.

### Photographs

- [White pine on Hoeferlin Trail](https://commons.wikimedia.org/wiki/File:2013-05-12_11_59_16_Large_White_Pine_along_the_Hoeferlin_Trail_in_Ramapo_Mountain_State_Forest.jpg), 12 May 2013. Take the level tiers, upswept ends and uneven crown.
- [Austrian pine trunk](https://commons.wikimedia.org/wiki/File:Austrian_Pine_Pinus_nigra_Trunk_1700px.jpg), 17 March 2007. Take the pale plates and dark fissures.
- [Pictures of Austrian pine](https://commons.wikimedia.org/wiki/Category:Pinus_nigra). Take the round tufts, and the candles and young cones of early May.
- [Red pine plantation in Ontario](https://commons.wikimedia.org/wiki/File:RedPinePlantation.JPG), 15 April 2007. Edge trees have leaves to the ground and the inside is bare trunks.
- [Red pine bark](https://commons.wikimedia.org/wiki/File:Red_Pine_2016-06-02_044.jpg), 2 June 2016. Take the pinkish-orange flakes.
- [Old Scots pines at Glen Lui](https://www.geograph.org.uk/photo/885934), 13 July 2008. Take the bare trunks and rounded tops.
- [Mugo pine in New York](https://commons.wikimedia.org/wiki/File:Pinus_mugo_at_the_New_York_Botanical_Garden.jpg), 8 August 2020. Take the wide mound of upcurved stems.

The game sources are [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [fall-colour](fall-colour.md), [Colorado and Norway spruce](tree-colorado-and-norway-spruce.md), `src/trees.ts`, `src/canopy.ts`, `src/aerial.ts` and `src/things/seasonal-phenology/`.

### What exists on 24 December 2026

Built in `src/things/`: feature-modules, game-clock, environment-state, seasonal-phenology, material-library, level-of-detail, world-streaming, capture-harness, wind-field, placement-data and surface-weather-layer. Today `src/trees.ts` draws every pine with one general conifer shape. In flight `src/aerial.ts` draws one rounded, slightly distorted icosahedron for each map tree. Framework milestone 3 replaces those shapes.

Not built: tree-framework, city-tree-inventory, fall-colour, winter-trees and every item that would use this one. Their functions named below are planned names.

Milestones 1 and 2 need framework milestone 1, and its milestone 2 for `cut`. Milestone 3 needs inventory milestone 1 and the framework's `infer` rule. Milestone 4 needs framework milestone 2 with `leafTint` and `spray`. Milestone 5 needs framework milestone 3 and inventory milestone 2.

## Player experience

You cross the grass in Waterloo Park towards a dark, heavy tree. Its needles are as long as your hand and stand in stiff round tufts. The trunk is pale grey, cut by deep black cracks. A few low branch tips are brown and dead.

A short walk away a white pine looks soft beside it. Its long arms lie in level tiers with sky between them, and the ends sweep up. Its needles stir in a wind that hardly moves the Austrian pine.

Farther on, a line of Scots pines has no branches at all below the height of a house. Their trunks are brown at the foot and bright orange above.

In the middle of May pale candles stand upright on every branch end. In early October the inner needles turn yellow while the ends stay green, and two weeks later they are gone.

Signs that it is wrong:

- All pines have one outline in different colours.
- A pine is a smooth cone like a spruce.
- Needles get longer when the tree gets bigger.
- Candles hang down or point sideways.
- The orange Scots bark is at the bottom of the trunk, or the whole trunk is orange.
- The branch ends turn yellow in October and the inside stays green.
- A tree 1 m tall has cones or plated bark.
- The game states a guessed species as a city record.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

Lengths are metres, trunk diameters d are centimetres at 1.3 m above the ground, and colours are sRGB. Colours mix in linear light. A value marked chosen has no direct source, and its reason is given beside it. Dates are Toronto local time. A share of a period counts local calendar days from noon to noon, so the clock changes in March and November have no effect. Work this out from the local date and wall clock time. Do not use the day position from phenology, which follows the true length of the day and is 13/25 at noon on 1 November 2026.

A draw u in this spec is the mixed hash of the named strings, joined by a null byte and divided by 4294967296. The mixed hash is written out in [fall-colour](fall-colour.md). It is FNV-1a followed by its final mixing steps. It is not `hash` in `src/things/material-library/catalog.ts`, which has no final mixing. The one exception is the A or B variant of a tree with no map row. The framework and the inventory choose that with the material hash, and this item keeps their choice.

### Which species a tree is

|City record|Trees|Drawn as|
|---|---|---|
|Pinus nigra, Waterloo and Kitchener|128 + 912 = 1,040|Austrian|
|Pinus strobus|189 + 517 = 706|White|
|Pinus sylvestris|76 + 237 = 313|Scots|
|Pinus resinosa, Kitchener only|33|Red|
|Pinus mugo, Kitchener only|29|Mugo|
|Pinus banksiana, Kitchener only|1|Jack|
|Waterloo "Pinus var"|326|Inferred by the rule below|
|Kitchener "Pinus species"|11|Inferred by the rule below|

The wishlist totals include mugo, jack and genus-only records, so this item draws all of them. For each genus-only tree:

1. Take the species of the nearest named pine in the same city, if one stands within 30 m. At equal distance the lower ID wins.
2. Otherwise draw u from the site and `pine-species`. The site is `W|` and the address in Waterloo, and `K|` and the park name in Kitchener. Without a park name use the civic number, a space and the street. Compare u with the city's own shares.

- **Waterloo**, of 393 named pines: Austrian below 128/393 = 0.3257, white below 317/393 = 0.8066, and Scots above that.
- **Kitchener**, of 1,699: Austrian below 912/1699 = 0.5368, white below 1429/1699 = 0.8411, Scots below 1666/1699 = 0.9806, and red above that.

Mugo and jack pine are left out of the Kitchener shares, because a shrub in place of a tree would be the more visible mistake. One draw for each site keeps a row in one species. The site and the 30 m distance are chosen for that.

|City|By neighbour|By site|Total|
|---|---|---|---|
|Waterloo|5 Austrian, 29 white, 4 Scots|67 Austrian, 177 white, 44 Scots|326|
|Kitchener|2 white, 1 mugo|3 Austrian, 3 white, 2 Scots|11|

So 41 come from a neighbour and 296 from the site. The item draws 1,115 Austrian, 917 white, 363 Scots, 33 red, 30 mugo and 1 jack pine, which is 2,459. Mark each guess `inferred`, keep the city's raw name, and let a better record replace it. The inventory's own key for these rows stays at the genus.

### Size by trunk diameter

Give `registerSpecies` these knots. Each cell is height, crown base height and crown radius. The radius includes the needles.

|d|White|Austrian|Red|Scots and jack|Mugo|
|---|---|---|---|---|---|
|3|2.2, 0.1, 0.7|1.7, 0.1, 0.7|2.0, 0.1, 0.7|1.8, 0.1, 0.7|1.0, 0.05, 0.6|
|8|4.3, 0.3, 1.2|3.6, 0.2, 1.2|4.6, 0.4, 1.2|3.6, 0.4, 1.05|2.8, 0.1, 1.5|
|15|7.5, 0.7, 2.4|6.2, 0.4, 1.9|8.6, 1.5, 1.7|6.3, 0.9, 1.8|4.1, 0.1, 2.0|
|28|11.3, 1.8, 3.7|9.5, 0.9, 3.0|11.5, 3.0, 2.7|9.4, 1.2, 3.1|6.0, 0.2, 2.4|
|44|15.2, 2.6, 4.9|11.8, 1.4, 4.4|13.5, 4.5, 3.6|11.0, 2.0, 4.5|7.5, 0.3, 3.0|
|64|19.0, 3.6, 6.4|13.6, 1.7, 5.3|16.0, 6.0, 4.5|13.0, 3.0, 5.4|8.5, 0.4, 3.4|
|90|22.0, 4.5, 7.8|16.0, 2.2, 6.0|18.0, 7.0, 5.2|15.0, 4.0, 6.5|9.0, 0.5, 3.6|

- **Austrian** heights follow the Kitchener medians of 10.16 m at 29 cm, 11.76 at 44 and 13.41 at 64. American widths of 6.1 m at 32.65 cm, 9.9 at 48.8 and 10.85 at 72.65, and bases of 1.0, 1.5 and 2.0 m, set the other columns.
- **White** heights lie between Kitchener, with 10.52 m at 29 cm, 14.48 at 44 and 18.26 at 67, and the American 12.5 m at 30 cm and 17.5 at 50.55. American widths there are 7.65 and 10.25 m, with bases of 2.5 and 2.75 m.
- **Scots** heights follow Kitchener's 9.63 m at 27 cm and 12.96 at 45, and the American 8 m at 30 cm and 9.5 at 52.1. American widths there are 6.7 and 9.5 m, with bases of 1.0 and 1.5 m.
- **Red** heights follow Kitchener, with 10.44 m at 15.5 cm, 11.43 at 28 and 11.90 at 36. Its radii and bases are chosen, narrower and higher than Austrian pine, because the photograph shows a narrow crown that sheds its lower limbs.
- **Mugo** heights follow Kitchener, with 3.45 m at 10 cm, 5.82 at 20.5 and 7.30 at 35. Its radii are chosen to keep a mound shape.
- **Jack** uses the Scots row, chosen because there is only one tree, of 7 cm. The 3 cm and 90 cm rows are chosen to continue the curves.

Interpolate as the framework does. Below 3 cm use the 3 cm crown and the true stem. Above 90 cm use the 90 cm crown and the true stem. The largest record is a white pine of 109 cm in Radcliffe.

A height from the present map replaces the curve height and scales the crown base with it. It does not change the radius. The framework also limits the radius of a map row to 3.81 × its present crown factor.

### Which size a tree gets

1. A diameter above 0 and at most 250 cm wins. This covers 2,290 trees. Of these, 316 are 10 cm or less and 191 are over 50 cm.
2. With a map height H and no diameter, use the framework's inverse, d = clamp((H − 2.36)/0.332, 3, 90). This covers 7 trees.
3. With neither, draw u from the tree ID and `pine-diameter`, and interpolate linearly in the measured quantiles below. This covers 162 trees.

|Trees|0|0.05|0.10|0.25|0.50|0.75|0.90|0.95|1|
|---|---|---|---|---|---|---|---|---|---|
|Waterloo, genus only|2|3|3|3|10|30|38.7|40.7|60|
|Kitchener Austrian|4|14|18|27|35|45|56|61|84|
|Kitchener white|1|4|6|12|22|32|46|53.6|109|
|Kitchener Scots|1|13|16|21|26|33|39|46|64|
|Kitchener mugo|5|8.4|9.7|11|15.5|25.8|30.8|35.9|41|
|Kitchener, genus only|2|3.2|4.4|9|19|42|44.6|45.8|47|

Use the row of the city record and not of the inferred species. Mark every result of rules 2 and 3 `inferred`, and never show it as a measurement.

### Stand form

Pines in close groups shade each other and lose their lower branches. A tree is in stand form when one of these is true:

- It is an Austrian, white or Scots pine of 25 cm or more, and at least 3 other city pines stand within 8 m of it.
- It is a red pine of 25 cm or more, because this species sheds its lower branches best.

In stand form the crown base becomes a fixed share of the height: 0.30 for Austrian and white, 0.45 for Scots and 0.55 for red. The crown radius is 0.75 of the table. Twenty dead stubs, each 0.15 to 0.45 long, stay on the bare trunk between 1.8 m and the crown base. Mugo and jack pines never take this form.

The size, the distance, the count and the shares are chosen so that rows and clumps read as groves while loose park trees keep low arms. The stubs follow the silvics record of dead limbs that stay for decades, and their sizes are chosen to clear a player's face.

This gives 313 trees: 180 Austrian, 63 Scots, 59 white and 11 red. Of these, 55 are in Waterloo and 258 in Kitchener. The largest group is Victoria Park, with 38. Measure distances between the inventory's positions, which are whole centimetres. One tree depends on this. The third neighbour of the Scots pine `k-32c2dd7c-e824-43d5-8481-69e5b3afb8ec` is 7.998 m away by those positions, and 8.002 m away by unrounded longitude and latitude, which would give 312.

### Branches

Every pine except mugo has one trunk to the tip. Arms leave it in whorls. Whorl i, counted from 0 at the bottom of W whorls, starts at f = (i + 0.5)/W of the live crown height. Successive whorls turn by 137.5 degrees, with a fixed offset of up to 8 degrees for each arm. Variant B adds 23 degrees and uses other offsets.

|d|White|Austrian and red|Scots and jack|Mugo|
|---|---|---|---|---|
|3|4×5×2 = 40|4×5×2 = 40|4×4×3 = 48|3×8×2 = 48|
|8|6×5×4 = 120|6×5×4 = 120|6×4×5 = 120|4×8×3 = 96|
|15|8×5×6 = 240|8×5×5 = 200|8×4×7 = 224|5×8×4 = 160|
|28|9×5×8 = 360|10×5×7 = 350|9×4×10 = 360|6×8×6 = 288|
|44 and more|10×5×9 = 450|12×5×8 = 480|10×4×12 = 480|288|

Each cell is whorls × arms × sprays = N. The counts are chosen to stay inside the framework's triangle ceiling, with fewer and wider tiers on white pine.

Whorls join in a fixed order: 0, 3, 6 and 9 first, and then the one that fills the largest remaining gap, the lower one if two are equal. In mugo they join in the order 0, 2, 4, 5, 1, 3. A part that first appears in one row starts at zero length at the row above it and grows evenly to full length. Draw it once it is a tenth of the way between the rows.

Young pines are cones and old pines are not. Blend from the young row to the old row by a = clamp((d − 20)/30, 0, 1). The limits are chosen, because no source gives a size.

|Radius multiplier at f|0|0.25|0.5|0.75|1|
|---|---|---|---|---|---|
|Young, all but mugo|1|0.85|0.62|0.34|0.03|
|Old white|0.75|1|0.95|0.70|0.25|
|Old Austrian|0.80|1|0.95|0.80|0.35|
|Old red|0.70|0.95|1|0.80|0.30|
|Old Scots and jack|0.60|0.90|1|0.90|0.45|
|Mugo at any age|0.95|1|0.90|0.65|0.30|

|Arm angle above level at f|0|0.35|0.7|1|
|---|---|---|---|---|
|White|0|5|20|45|
|Austrian|0|10|25|45|
|Red|0|5|15|40|
|Scots and jack|0|15|30|45|
|Mugo|35|50|60|75|

- Old white pines are uneven. Multiply each arm by a length factor between 0.70 and 1.0, taken from the variant and arm number and blended in by a. One arm always has 1.0, so the stated radius stays true.
- White arms are level for two thirds of their length and then turn up by 15 degrees.
- Mugo has six stems from the ground. The framework's ring at 1.3 m applies to the central stem, and the others start inside its collision circle.
- The multipliers and angles are chosen from the photographs.
- Keep the framework's wind weights of 0.16, 0.24, 0.32 and 0.28, but multiply the last by 1.4 for white pine and by 0.7 for Austrian pine. That is 0.392 and 0.196. The factors are chosen for soft and stiff needles.
- Set wood density to 340 kg per cubic metre for white and 430 for the others. For red, mugo and jack this is chosen, because I found no figure for them.

### Needles

|Species|In each bundle|Length|Width|Look|Colour|
|---|---|---|---|---|---|
|White|5|95 mm|0.8 mm|soft, slightly drooping|#6f8f7a|
|Austrian|2|130 mm|1.6 mm|stiff, in round tufts|#35502f|
|Red|2|140 mm|1.2 mm|straight, in open tufts|#5a6b38|
|Scots|2|50 mm|1.5 mm|twisted, dense|#6c8a7c|
|Mugo|2|45 mm|1.5 mm|curved, dense|#3b5a38|
|Jack|2|30 mm|1.5 mm|short, spread apart|#7d8f4a|

Lengths lie inside the sourced ranges. Colours are chosen from the photographs, and widths so that a needle covers about one pixel of its texture.

- A spray is clamp(0.22 × crown radius, 0.22, 1.0) long and half as wide. Repeat the needle picture every 0.5 m of length. A larger spray therefore has more needles, and a needle keeps its size.
- Austrian and red sprays use two crossed strips with the needles in a ball at the end. White sprays lie nearly flat. Scots sprays are short and full along their whole length.
- On trees above 28 cm the sprays nearest the trunk use a merged cell with more overlapping twigs.
- Scots needles turn yellower in winter. The share of #5f6f42 rises evenly from 0 at noon on 1 November to 0.6 at noon on 1 December. It returns to 0 from noon on 1 March to noon on 1 April. The full winter colour is #647b5f. The dates and share are chosen, since the source gives only the season.

### Bark

In these rules s is the diameter in centimetres of the stem or arm at that point, y is the height above the ground and H is the tree height.

|Species|Young or upper bark|Old or lower bark|Old share|
|---|---|---|---|
|White|#7d8577, smooth grey-green|#5c544c, dark lengthwise ridges|clamp((s − 10)/25, 0, 1)|
|Austrian|#8a7a66, rough brown|#a39c92, wide pale plates with #3b322b fissures|clamp((s − 10)/25, 0, 1)|
|Scots|#c07a4a, thin orange flakes|#7d5f4a, thick brown plates|c, below|
|Red|#b8714a, pink-orange flakes|#8d7b6e, flat grey-brown plates|c, below|
|Mugo and jack|#6f6257, small scales|the same|0|

For Scots and red pine c = clamp((s − 15)/15, 0, 1) × (1 − clamp((y/H − 0.25)/0.2, 0, 1)). A thick Scots trunk is therefore all brown plates up to a quarter of its height and all orange above 0.45 of it. The limits are chosen from the Glen Lui photograph. On stems under 15 cm the whole trunk is orange-brown.

### Spring candles

Phenology holds the shoot dates for all six pines. In a year with no shift the buds open on 25 April and the shoots finish on 4 June, so G rises over 40 days. Needle coverage from phenology stays 1 all year.

- One upright candle stands at the end of each spray. It is L × G long, where L is 0.20 m for white, 0.18 red, 0.15 Austrian, 0.10 Scots, 0.10 jack and 0.06 mugo. These are chosen to suit each needle length.
- Until noon on 4 June its colour runs from #cdbb93 to #9db56a by G. At noon on 15 May G = 20/40 = 0.5 and the colour is #b7b881.
- After that the share of new-needle colour falls evenly from 1 to 0 at noon on 1 August, 58 days later. That end date is chosen for the time when new needles harden. At noon on 16 July the share is 16/58 = 0.2759. The new shoots are then #7e9b76 on white, #617745 on Austrian, #72854a on red, #7c9777 on Scots and #637c4a on mugo.
- During the same 58 days the candle bends into line with its spray. At share 0 it joins the spray, and the spray picture moves outward by the same length, so the outline stays still.

Fall-colour publishes nothing for evergreens and leaves the autumn drop of pine needles to this item.

### Autumn drop of old needles

Only the inner sprays of each arm change. They are the 3 nearest the trunk of 9 on white, 3 of 8 on Austrian, 2 of 8 on red, 4 of 12 on Scots and jack, and 2 of 6 on mugo. In smaller trees take the same share and round to the nearest whole number. The old share o is the part of those needles that will fall: 0.6 on white and 0.4 on the others. The counts and shares are chosen, with more on white because it keeps needles for the shortest time.

|Time|Inner sprays|
|---|---|
|Noon 15 September to noon 5 October|The old needles turn to yellow #c9a83a by a share Y that rises evenly over 20 days|
|Noon 5 October to noon 25 October|The old needles turn evenly from yellow to brown #9c6a3a and fall evenly over 20 days|
|After noon 25 October|Cover is 1 − o, which is 0.4 on white and 0.6 on the others|
|25 April to 4 June|Cover returns to 1 by G|

The dates are chosen inside the sourced months of September and October. The number of sprays N does not change, and the outer sprays never yellow. The colour of an inner spray is the average of the needles still on it. On 15 October half the old needles have fallen, so the cover is 0.7 on white and 0.8 on the others.

|Noon in 2026|White|Austrian|Red|Scots|Mugo|
|---|---|---|---|---|---|
|25 September|#92976c|#6a6931|#7b7a38|#869172|#6d6f38|
|5 October|#ac9f5a|#8a7d34|#948839|#9a9768|#8b8139|
|15 October|#928e65|#696432|#797539|#838b70|#6b6a39|

### Cones

Trees over 20 cm can bear cones, and mugo pines over 5 cm. That is 938 Austrian, 391 white, 290 Scots, 18 red and 29 mugo pines. Both sizes are chosen, because sources give ages and not diameters.

- A crop belongs to the calendar year in which it ripens. From noon on 1 June show this year's crop, and before that show last year's. The small first-year cones are left out.
- Draw q from the tree ID, the crop year and `pine-cones`. The crop is full when q is below 1/4 for white, 1/5 for red and 1/3 for the others. The first two lie inside the sourced ranges, and the third is chosen. In other years the crop is 0.2 of full, chosen because no source says those years are empty.
- The tree carries M = floor(40 × p × crop) bunches, where p = clamp((d − 20)/30, 0, 1). A mugo carries floor(20 × p × crop), where p = clamp((d − 5)/15, 0, 1).
- White has 2 cones in a bunch and the others 3. Bunches sit at arm ends in the upper third of a white crown and the upper half of the others.

|Species|Cone length|Direction|Ripe colour|
|---|---|---|---|
|White|0.14, 0.03 wide closed and 0.045 open|hangs down|#8a6a4a|
|Austrian|0.07|straight out from the twig|#b08d5a|
|Red|0.05|straight out|#8d6242|
|Scots|0.055|back towards the trunk|#9a8a72|
|Mugo|0.04|out|#7a5438|
|Jack|0.04, curved|forward along the twig, never opens|#9a8a72|

|Stage, noon to noon|White|Austrian and mugo|Red|Scots|
|---|---|---|---|---|
|Grows from nothing to full size, green #7c8f4e|1 June to 15 August|the same|the same|the same|
|Ripens to its colour|15 August to 15 September|1 September to 15 October|1 September to 15 October|1 September to 15 October|
|Scales open|1 to 30 September|1 December to 31 March|1 to 31 October|1 March to 30 April|
|Bunches fall|1 December to 1 March|1 April to 31 May|1 April to 31 May|1 April to 31 May|

At noon on 16 July every cone is 45/75 = 0.6 of full size. At noon on 23 September an Austrian cone is 22/44 = 0.5 ripe and is #998e54, a Scots cone is #8c8d62 and a red cone is #857b48. White cones are then ripe and 22/29 = 0.7586 open. Bunches fall in ascending hash order of the bunch number.

The opening months are sourced. The exact days, the growing period and the falling dates are chosen and do not shift from year to year. Phenology has one seed release on 15 November for all evergreens, which does not fit any pine here. This item uses its own dates and changes nothing in phenology.

### Tip blight

Tip blight browns the low branch ends of older Austrian pines. An Austrian pine of 30 cm or more is affected when a draw v of its ID and `pine-blight` is above 0.7. That is 231 of 741 trees. The size stands for the sourced age of about 30 years. The share is chosen, because neither city records the disease.

- The strength is t = (v − 0.7)/0.3, and the zone is the lowest z = 0.15 + 0.35t of the live crown.
- On each arm that starts at f below z, turn round(3 × t × (1 − f/z)) sprays brown, starting at the tip. They become #7a5a3c and their needle cover is 0.5. They carry no candle or cone.
- N does not change.

For `w-10306062`, t = 0.8812 and z = 0.4584. The four lowest whorls have 2, 2, 1 and 1 brown sprays on each of five arms, and that is 6 × 5 = 30.

## States and edge cases

- **Date.** Compute every value from the date and never from the previous frame. A sleep or a date jump gives the same tree as arriving normally.
- **New Year.** The crop year changes on 1 June, so cones do not jump at midnight on 31 December.
- **Annual shift.** Bud and shoot dates move by up to 4 days. The candle colour uses the shifted end of growth and still finishes on 1 August. Needle drop, Scots winter colour and cone dates do not move.
- **Changed neighbours.** Stand form counts standing records in the inventory and not loaded or drawn trees. Loading a page never changes a crown. When the city removes a tree, recount its neighbours in the same inventory revision.
- **Neighbouring small tree.** Never let a sapling take the map height of a larger tree beside it. Bind a map row only when the inventory joins it to this ID.
- **Bad sizes.** Null or zero is missing. A negative or non-finite diameter fails before publication, and the previous tree stays.
- **Changed record.** If the city later names a genus-only tree, use the new species in one revision. Inferred neighbours are never used as evidence, so one change cannot spread along a row.
- **Cut arm.** Its laterals, sprays, candles and cones go together. A full Austrian pine goes from 480 to 472 sprays, a white from 450 to 441 and a Scots from 480 to 468. Other arms keep their identity.
- **Dead or removed.** A dead standing tree shows bare wood. Removed trees, stumps and planned trees show nothing.
- **Trunks too wide for the map.** Three measured stems are wider than their present collision circle. They are `w-10304625` on row 1290, with a stem radius of 0.250 and a circle of 0.2286, `w-10305496` on row 1337, 0.300 and 0.2533, and `w-10306015` on row 2081, 0.435 and 0.4025. The framework rejects such a tree and keeps the previous one. Report these three IDs. The inventory must supply a revised circle. Do not shrink the recorded trunk.
- **Tight sites and contact.** The framework's crown fit, walls and wire cuts win over the curve. Shorten arms and sprays and never scale needles. Its one trunk circle stops people and vehicles. Arms and stubs have no collision, so a player can walk into a low mugo crown.
- **Weather.** Rain, frost and light change surfaces only. Winter-trees owns snow load. This item gives it a sag limit at full load of 20 degrees for white arms, 10 for Scots and 8 for the others. These are chosen because white pine has the longest arms and the lightest wood.
- **Startup errors.** An error thrown from any `setup` stops the map from starting. This item catches its own load, registration and calendar errors, reports them and returns normally. Its `requires` is a getter that lists only installed features.
- **Missing parts.** Without the mesh, use the framework's evergreen at the same root, size and collider with this item's needle colour. Without the textures, use the framework's cells with this item's colours and hide cones and candles. Without the framework, draw nothing and leave the old trees in place. Without the calendar, show full mature needles with no candles, yellow or cones. Report `pine: fallback`, `pine: textures`, `pine: no framework` or `pine: calendar` once.
- **Restart.** Remove the species registrations and the calendar subscription before adding new ones. Discard a late load from an older start.
- **Save and reload.** Save nothing. The ID, the record and the date reproduce the tree. The damage owner saves cuts.

## Interfaces

Put code in `src/things/tree-pines/`, Blender scripts and the coverage script in `tools/things/tree-pines/` and exports in `public/assets/things/tree-pines/`. Register once through `thing.ts` and release everything through the host's cleanup.

### What it uses

- **tree-framework.** Call `registerSpecies` for `pinus-strobus`, `pinus-nigra`, `pinus-resinosa`, `pinus-sylvestris`, `pinus-mugo` and `pinus-banksiana`. All use the evergreen template. In milestone 3 also register the genus key `pinus`, whose only work is an `infer` that returns one of those six keys. Without it the framework finds no profile for the 337 genus-only rows and draws its general evergreen. Use `setSeason(id, revision, channels)` for season values and `sockets` for cones and test cameras. Give the crown base and radius of a stand tree as dimensions when it is staged. Do not call `updateTree` for this, because the framework keeps that for the owner of the placement or the damage. Real cuts come from the damage owner through `updateTree` with a named removed subtree.
- **city-tree-inventory.** Call `standing(rect, signal)`, keep the rows whose species key is a pine, and release every handle, even after an error. There is no query by species. For the neighbour and stand rules, widen the rectangle by 30 m on each side so that a page border changes nothing. Add no second table of names or positions. If it is absent, bind only the check trees from a small test table.
- **seasonal-phenology.** Use `plant`, `current` and `subscribe`. The existing keys are `white-pine`, `austrian-pine`, `red-pine`, `scots-pine`, `jack-pine`, `mugo-pine` and `pine` for genus-only rows. `subscribe` does not call the listener at once, so read `current()` first. It throws if this owner is already subscribed, and it hides errors thrown by a listener. Unsubscribe before subscribing again, and catch and report errors inside the listener. Add no record.
- **material-library and level-of-detail.** Use the vegetation finish, `registerPart` and the framework's reduced levels.
- **tree-colorado-and-norway-spruce.** Share its whorl and spray code if it is built first.

Three needs go beyond the framework spec. The spruce item and [honey locust](tree-honey-locust.md) ask for the same three, so build each once in the framework.

1. A species size rule `infer(record)`, called before dimensions are passed on. In honey locust it only replaces values from the general formula. Here it must also return the inferred species for the genus key and the stand form. Both need the pines nearby, which one record does not hold, so the inventory must finish the widened query first and pass those rows as a second argument. A recorded species or diameter is never replaced.
2. A `leafTint` multiplier for each tree, used for the Scots winter colour.
3. A `spray` channel for each tree for candles, inner-spray cover and colour, blight and cones.

### What it provides

`ctx.get('tree-pines')` returns these functions.

|Function|Result|
|---|---|
|`describe(id)`|Species, raw city name, diameter, variant, stand form and blight, each marked recorded or inferred|
|`season(id, instant)`|Candle length and colour, inner-spray cover and colour, winter share, cone bunches, size, colour and opening|
|`sizeFor(species, d, stand)`|Height, crown base, crown radius and N|
|`coneRelease(id, from, to)`|Bunches that fell between two instants, with sockets and colour. Reversed instants throw|
|`needleRelease(id, from, to)`|Share of all needles that fell between two instants, with species and colour. Reversed instants throw|
|`coverage()`|Counts by city, species, source of species, size rule and stand form|

For `needleRelease` the share over a whole autumn is the inner share of sprays times o. It is 3/9 × 0.6 = 0.20 on a full white pine and 3/8 × 0.4 = 0.15 on a full Austrian pine.

An unknown ID, species or non-finite value throws an error that names the value. Another feature must list this item in `requires` before `ctx.get` will return the service.

None of the items below is built. These lines are offers to them, not working connections.

- **homer-watson-park-forest**, **woodlots-and-understory**, **victoria-park-plantings** and **private-and-woodlot-trees** ask for a species and the stand form by key.
- **fallen-branches-and-tree-litter** uses `coneRelease` and `needleRelease`. Until it exists, fallen cones and needles vanish.
- **winter-trees** uses arm sockets and the sag limits, and **holiday-lights** uses the same sockets.
- **squirrels-and-chipmunks** and **songbirds** use limb sockets and `season` for cones.
- **tree-pruning-and-utility-clearance** and **job-arborist** use arm names for cuts and `describe` for blight.

### Existing code to keep

Delete nothing. Keep the map tuples, `src/canopy.ts`, `src/trees.ts`, the phenology catalogue and all other trees. Bound trees leave the old generator through the framework.

### Test control

Milestone 1 adds `registerCapture('tree-pines', adapter)`, only when `'__take' in window`. It also exports `pineQA(city)` from `thing.ts` and adds its import and one getter beside those of `phenologyQA` in `src/main.ts`, for loopback pages only. The adapter's `ready(name)` accepts `ready` and throws for any other name.

`walk.pineQA` has the functions `bind`, `variant`, `observe`, `restore`, `cut`, `fail`, `restart`, `stop`, `hold`, `published`, `at` and `timer`. They have the same arguments, effects and milestones as in the test control table of [Colorado and Norway spruce](tree-colorado-and-norway-spruce.md). In `bind` the ID stays that of the row unless one is given. This item adds `blight(id, t)` in milestone 1, which forces the blight strength, and `stand(id, on)` in milestone 2, which forces the stand form.

An unknown row, ID, name or value throws and changes nothing. `observe` returns the general values of the spruce version, and also brown sprays, stand form, stubs, bark share at the ring, candle length and inner cover.

## Coverage

Only Waterloo status Existing and Kitchener status ACTIVE count. Waterloo has 128 + 189 + 76 + 326 = 719. Kitchener has 912 + 517 + 237 + 33 + 29 + 1 + 11 = 1,740. The wishlist figures of about 720 and 1,740 agree. Its Austrian pines in Kitchener are also confirmed, since the 880 with a diameter average 36.10 cm.

In Kitchener most pines stand in city parks: 763 of the Austrian, 401 of the white, 180 of the Scots and 29 of the red. Lawns hold 57, 53, 42 and 3 of them. Only 11 Austrian pines stand on boulevards and 5 in medians. In Waterloo every named pine is in a park except one white pine in a cemetery. The genus-only trees there are 211 in parks, 102 on streets, 7 in cemeteries and 6 at facilities.

- **Austrian** groups in Kitchener include Idlewood Greenway 99, Breithaupt Park 62, Victoria Park 58 and Memorial Auditorium 55.
- **White** has 89 at 2001 University Avenue East in Waterloo.
- **Scots** has 33 at 90 Westmount Road North in Waterloo.
- **Red** has 13 in Breithaupt Park and 11 in Morgan Park, and **mugo** has 11 in Rockway Gardens.

The wishlist places red and Scots pine in natural areas. The records place nearly all of them in city parks and on lawns. Plantation pines in woodlots that neither city lists belong to homer-watson-park-forest, woodlots-and-understory and private-and-woodlot-trees. The same holds for pines along private parking lots.

Today's map draws 86 of these trees, all in Waterloo and all within 0.251 m of a map row of the conifer type. Of these, 79 have a diameter and 16 are genus only. After the species rule they are 46 Scots, 22 white and 18 Austrian. Seven are in stand form, all Scots, on rows 1447, 1501, 1658, 1737, 2138, 2235 and 2394. The other 2,373 appear when their ground or inventory page is installed.

Write `tools/things/tree-pines/coverage.mjs` to print these totals from the inventory's pinned release, the source of each species, the size rule and form of each row, any stem wider than its circle, and any row with two species or none.

## Art direction

**Outline.** Austrian pine is a dense dark dome on a thick trunk, with a bumpy edge of round tufts. White pine is wide and uneven, with level tiers, open gaps and upswept ends. Scots pine is an irregular rounded top on a visible trunk. Red pine is a narrow oval on a straight pole. Mugo is a low mound.

**Distance.** From 2 m the viewer sees single needles, bark plates and cone scales. From 30 m the tufts, the tiers and the orange trunks are clear. From the flight Austrian pine is a nearly black green point, and white and Scots pine are paler and bluer.

**Surfaces.** Use the vegetation family of [material-library](material-library.md) with no metal and a needle cutout of 0.43. Roughness is 0.55 for Austrian and red needles, 0.70 for the others, 0.88 for plated bark, 0.75 for flaking bark and 0.70 for cones. These are chosen, because stiff dark needles have a slight shine. There is no text or marking.

Build white, Austrian and Scots pine in variants A and B, and red and mugo as one mesh each, whose variant B is the same mesh turned by 23 degrees. Jack pine uses the Scots meshes with the short needle cell. That is 8 meshes at three levels, or 24 level files. A tree bound to a map row keeps the seeded variant draw that `src/trees.ts` makes for it now. Other trees use the framework's rule, the material hash of their ID and `variant` divided by 4294967296, with A below 0.5. The nearest level has these triangles at full size.

|Part|White|Austrian and red|Scots|Mugo|
|---|---|---|---|---|
|Stem 280, flare 120, stubs 80|480|480|480|400, no stubs|
|Arms|50×30 = 1,500|60×20 = 1,200|40×30 = 1,200|48×20 = 960|
|Laterals|100×12 = 1,200|120×12 = 1,440|120×12 = 1,440|96×12 = 1,152|
|Sprays with candles|450×8 = 3,600|480×8 = 3,840|480×8 = 3,840|288×8 = 2,304|
|Cone bunches|40×24 = 960|960|960|20×24 = 480|
|Total|7,740|7,920|7,920|5,296|

All are under the framework's 8,192. A candle is the outer section of its spray strip, so it adds no triangles. The middle level has at most 60 for the trunk, 360 for arms, 960 for 120 merged sprays and 160 for 40 cone cards. That is 1,540, under 2,048. The farthest level is 8.

- **Draw calls.** 2 for each mesh, level and pass. The upper limit is 8 × 3 × 2 = 48 for each pass, before any capacity split. Today's map has no red or mugo pine, so its limit is 6 × 3 × 2 = 36.
- **Textures.** One set of three 2,048 square maps in the framework's 16-cell layout. It costs 16.777296 MB in BC7 or ASTC, or 67.108860 MB uncompressed.
- **Cells.** White, Austrian, red, Scots and short needle sprays, candle, young bark, white old bark, Austrian plates, brown plates, orange flakes, white cone, short cone, long merged spray, short merged spray, and one cell shared by cut wood, bare twig and mask. A spray cell shows 0.5 m in 504 pixels, or 0.992 mm per pixel, so a 130 mm needle is about 131 pixels long.
- **Mips.** Keep needle cover at the 0.43 cutoff within 2 percentage points of full size down to the 8 pixel mip. White needles are under one pixel wide, so draw each bundle of five as one tapered group.
- **Download.** At most 12 MB for models and compressed maps, chosen as 0.5 MB for each of the 24 level files.
- **Processor time.** At most 0.5 ms for one daily season update, chosen because date values are calculated once for each species.

The triangle counts are design budgets, and nothing has been timed or built. Before milestone 1 is accepted, the builder must record the current draw calls, frame time and texture memory at Austrian and White on Ralph.

The largest risk is that all pines look like the same green ball, so judge each species first as a black outline beside the others. If white pine looks empty between its tiers, fill the inside with the merged cell before adding sprays, and never enlarge needles or pass the ceiling.

Render each species beside the approved backed Arts Quad bench from the reference set. Until that exists use `public/assets/campus-bench.glb`, and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Austrian pine in Waterloo Park",
    "goal": "Deliver the Austrian pine with stiff dark tufts, a domed old crown, pale plated bark and some blighted tips, bound to real park trees, with fallback, restart and test control."
  },
  {
    "title": "White, Scots, red, mugo and jack pine, and the bare-trunk stand form",
    "goal": "Deliver the other five pines with their own outlines, needles and bark, including orange upper bark on Scots pine, and lift the crowns of pines that grow in close groups."
  },
  {
    "title": "A marked species, size and form for every record",
    "goal": "Resolve every named record, infer a species for the 337 genus-only trees by neighbour or site, size the 169 unmeasured trees, find the 313 stand trees, and mark every guess as inferred."
  },
  {
    "title": "Spring candles, autumn needle drop, winter colour and cones",
    "goal": "Raise upright candles in May, yellow and drop the old inner needles in autumn, dull Scots pine in winter, and grow, open and drop cones on each species' own dates."
  },
  {
    "title": "All 2,459 pines at every distance",
    "goal": "Bind every standing record in both cities, supply the middle and farthest levels with image parity from the ground and in flight, and meet the triangle, draw call, texture and time limits."
  }
]
```

## Acceptance checks

No check below has been run in the game. Expected numbers were worked out from the current code, the map file and the inventory rows read on 24 December 2026. Camera positions come from map data, and nobody has looked at these views yet. The standing points were tested in Node with the current collision code and are not blocked. The hidden shares below were estimated in Node from simple crown outlines. The camera sits up to 4.85 m behind the player. None of the checks can be run today, because the framework and this item do not exist. Each check needs the parts listed for its milestone under What exists.

### Shared setup

Use headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, empty storage and reduced motion.

Milestone 1 writes the driver `tools/things/tree-pines/check.mjs`. Follow the Shared setup of [Colorado and Norway spruce](tree-colorado-and-norway-spruce.md) for the case fields, fixtures, page routes, saved native clock and timers, and the order of steps. Three things differ: the poses and cameras are those below, the last gate in `wait` is `tree-pines/ready`, and `published` comes from `walk.pineQA`. Each take copies the `quad` case from [capture-harness](capture-harness.md) with seed 17, a clear sky, no wind, no yearly shift, no inputs and 2 ticks.

Use a separate take for each date, except where a check calls `at`. Times such as "at 1 s" only give the order of the steps. The game stays frozen at tick 0 throughout.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field.

- **Austrian.** The player stands at (491, 526.3), ground 4.582, yaw −2.23, pitch −0.25. `w-10306062`, map row 1496, stands 12.02 m ahead at (502.09, 530.94), not hidden. Row 2081, a second Austrian pine, stands beside it at (498.99, 536.22), about 0.15 hidden. Austrian Wide looks from (484.7, 6, 521.3) with yaw −2.23 and pitch −0.10, with about 0.04 hidden.
- **White.** The player stands at (459.7, 484.8), ground 3.590, yaw −0.39, pitch −0.25. `w-10306324`, map row 1110, stands 10.01 m ahead at (463.48, 475.53), not hidden. A Scots pine, row 1340, is at the right. White Wide looks from (458.9, 8, 492.9) with yaw −0.26 and pitch 0.
- **Scots.** The player stands at (445.2, 559.2), ground 4.814, yaw 0.39, pitch −0.25. `w-10306045`, map row 2296, stands 10.01 m ahead at (441.41, 549.93), not hidden. Scots Wide looks from (436.2, 8, 530.6) with yaw −2.88 and pitch 0, with about 0.10 hidden.
- **Stand.** The player stands at (759.2, 227), ground −2.111, yaw −1.05, pitch −0.25. `w-10305863`, row 2138, stands 13.39 m ahead and is not hidden. `w-10305860`, row 1658, stands 16.01 m ahead at (773.05, 218.96), about 0.28 hidden. Row 2394 is hidden behind them, so read its numbers with `observe`. Stand Wide looks from (747.9, 20, 225.7) with yaw −1.31 and pitch −0.10, with about 0.18 of row 1658 hidden.
- **Small.** The player stands at (−411.8, −603.4), ground 11.870, yaw −0.44, pitch −0.10. `w-10355798`, row 2716, stands 4.00 m ahead at (−410.14, −607.04), with its base at 11.791. Small Wide looks from (−413, 15, −595.4), 3.0 m above the ground there, with yaw −0.24 and pitch 0. The only other map tree within 20 m is row 2800, 8.37 m from the pine on its far side, so it hides nothing.

Measure colours before lighting, and require each sRGB channel within 3 codes. Sizes must agree within 0.001 m.

The check trees have these values with real bindings.

|ID|Species|d|Height|Crown base|Radius|N|Variant|Cone bunches 2025, 2026|
|---|---|---|---|---|---|---|---|---|
|`w-10306062`|Austrian|48|12.96|1.5561|4.58|480|A|7, 37|
|`w-10306324`|White|44|12.43|2.1262|4.9|450|B|32, 6|
|`w-10306045`|Scots|51|12.98|2.6071|4.815|480|A|8, 40|
|`w-10305860`|Scots, stand|28|18.53|8.3385|2.325|360|B|2, 2|
|`w-10305862`, row 2394|Scots, stand|36|18.98|8.5410|2.85|480|A|4, 4|
|`w-10305863`|Scots, stand|40|11.61|5.2245|3.1125|480|A|5, 26|
|`w-10355798`|White, inferred|12|6.34|0.5468|1.8857|240|A|0, 0|

### Checks

1. **Milestone 1, player view.** At Austrian on 16 July 2026 at 13:00, capture the player view and Austrian Wide at 0 s. Expect `w-10306062` as in the table. The curve gives a base of 1.46 m and a height of 12.16 m at 48 cm, so the crown base is 1.46 × 12.96/12.16 = 1.5561 m. The ring is 0.48 m wide and the foot radius is 1.3 × 0.24 = 0.312 m. The bark is fully old, with pale #a39c92 plates. Needles are 130 mm long, #35502f, in stiff round tufts. The crown is a dome. Thirty low outer sprays are brown #7a5a3c.

2. **Milestone 1, wide view and sizes.** From Austrian and Austrian Wide on the same date, bind row 1496 as Austrian with no height at 8, 15, 28, 44 and 64 cm at 1, 2, 3, 4 and 5 s. Expect heights 3.6, 6.2, 9.5, 11.8 and 13.6 m, radii 1.2, 1.9, 3.0, 4.4 and 5.3 m, and N = 120, 200, 350, 480 and 480. The old-shape blend a is 0, 0, 0.2667, 0.8 and 1. The bark share at the ring is 0, 0.2, 0.72, 1 and 1. Brown sprays are 0, 0, 0, 30 and 30, because blight starts at 30 cm. Needles keep their size. Restore at 6 s and expect the first image.

3. **Milestone 1, edge case.** At Austrian on 16 July 2026 at 13:00, cut arm 0 of `w-10306062` at 0 s. Expect 472 sprays, 28 of them brown, and no moved arm. At 1 s call `restore()`, then bind the row with diameter −1. Expect one error and an unchanged tree with N = 480. At 2 s call `blight` with t = 0 and expect no brown spray, then t = 1 and expect z = 0.50, brown counts of 3, 2, 2, 1 and 1 on the lowest five whorls and 9 × 5 = 45 in all. At 3 s call `restore()`, `fail('mesh')` and `restart()`. Expect the framework's evergreen at the same root with collider radius 0.3899 m, the report `pine: fallback` once and no page error. At 4 s call `hold()` and `restart()`, then `stop()`, then `restart()`, and last release the held load. Expect one live registration for each species and one tree. Row 2081 has a stem radius of 0.435 m and a circle of 0.4025 m, so expect the previous tree there and its ID in the report. Capture both views at each step.

4. **Milestone 2, player view.** On 16 July 2026 at 13:00, capture the player views White and Scots. Expect `w-10306324` and `w-10306045` as in the table. The white pine has level tiers with sky between them, upswept ends, fine #6f8f7a needles 95 mm long and dark ridged bark. The Scots pine has needles 50 mm long, #6c8a7c. Its trunk is all brown plates below 0.25 × 12.98 = 3.245 m and all orange #c07a4a above 0.45 × 12.98 = 5.841 m. With colour removed, these two and the Austrian pine are easy to tell apart.

5. **Milestone 2, wide view and all species.** From White and White Wide on the same date, bind row 1110 with no height as red 28 cm, mugo 28 cm, jack 8 cm and white 28 cm at 1, 2, 3 and 4 s, with `stand` off for the red pine.

    |Species|Height|Crown base|Radius|N|
    |---|---|---|---|---|
    |Red|11.5|3.0|2.7|350|
    |Mugo|6.0|0.2|2.4|288|
    |Jack|3.6|0.4|1.05|120|
    |White|11.3|1.8|3.7|360|

    The red pine has a narrow crown on a straight trunk with pink-orange upper bark. The mugo is a mound of rising stems. The jack pine is yellow-green with 30 mm needles. Restore at 5 s and expect the first image. Capture Scots Wide as well, where orange bark shows on row 2296.

6. **Milestone 2, edge case.** At Stand on 16 July 2026 at 13:00, capture the player view and Stand Wide. Expect the three stand trees as in the table, with 20 stubs each and none below 1.8 m. On `w-10305860` the crown base is 0.45 × 18.53 = 8.3385 m, the height at which the bark becomes fully orange. Its radius is 0.75 × 3.1 = 2.325 m. At 1 s call `stand('w-10305860', false)` and expect a crown base of 1.2 × 18.53/9.4 = 2.3655 m, a radius of 3.1 m and no stubs. At 2 s bind the row as red at 28 cm with a height of 11.5 m and `stand` on, and expect a base of 0.55 × 11.5 = 6.325 m and a radius of 0.75 × 2.7 = 2.025 m. At 3 s bind it as mugo with `stand` on and expect an error. Restore, cut arm 0 of `w-10305863` and expect 468 sprays. Restore again and expect the first images.

7. **Milestone 3, player view.** At Small on 16 July 2026 at 13:00, expect `w-10355798` as in the table. It is a genus-only record. Its site draw is 0.4216, which lies between 0.3257 and 0.8066, so it is a white pine. It is a young cone with smooth grey-green bark, a bark share of (12 − 10)/25 = 0.08 and no cones. Real bindings from the inventory replace the test table here.

8. **Milestone 3, wide view and inferred trees.** From Small Wide, White Wide and Stand Wide on the same date, compare the drawn trees with `describe`. Every named tree has species `recorded`. Then read these genus-only trees. `w-10120400` at 303 Algonquin draws 0.1200, is Austrian and has no diameter. Its map height of 12.62 m gives d = (12.62 − 2.36)/0.332 = 30.9036 cm and a table radius of 3.2541 m. `w-10129708` at 284 Shakespeare draws 0.6697, is white, and has the same diameter and a table radius of 3.9178 m. Both report species and diameter `inferred` and keep the raw city name. `w-10305016` has a recorded diameter of 39 cm and is Scots because of its nearest neighbour.

9. **Milestone 3, edge case.** Capture White and White Wide before and after these detached tests, and expect no changed pixel. With u = 0.5 a Kitchener Austrian record with no diameter gives 35 cm, a white one 22 cm and a Scots one 26 cm. With u = 0.925 a Waterloo genus-only record gives 38.7 + 2 × 0.5 = 39.7 cm. A named pine exactly 30 m from a genus-only tree decides its species, and one at 30.01 m does not. An Austrian pine of 25 cm with 3 pines at exactly 8 m is in stand form. With 2 pines, with the third at 8.01 m, or at 24.9 cm, it is not. A single red pine of 25 cm is in stand form. A row with status Removed, Stump or planned gives nothing and is not counted as a neighbour. Load the rows in reverse order and expect the same species and form for all 2,459.

10. **Milestone 4, player view through the year.** Use `w-10306062` at Austrian, `w-10306324` at White and `w-10306045` at Scots, with their wide cameras, at noon on these dates in 2026. Also capture a camera level with one cone socket of each tree and 1.5 m from it.

    |Date|Candles and needles|Austrian bunches|White bunches|Scots bunches|
    |---|---|---|---|---|
    |16 January|no candles, inner cover 0.6 Austrian and Scots, 0.4 white, Scots #647b5f|7|15|8|
    |15 April|no candles, Scots #6c8a7c|5|0|6|
    |15 May|candles #b7b881, 0.075 m Austrian, 0.10 m white, 0.05 m Scots|1|0|2|
    |4 June|candles #9db56a, 0.15, 0.20 and 0.10 m, inner cover 1|37, 3/75 = 0.04 of full size|6, the same share|40, the same share|
    |16 July|new shoots #617745, #7e9b76 and #7c9777|37, 0.6 of full size|6, the same|40, the same|
    |23 September|Y = 8/20 = 0.4 on inner sprays only|37, #998e54, closed|6, #8a6a4a, 0.7586 open|40, #8c8d62, closed|
    |6 December|inner cover 0.6 and 0.4, Scots #647b5f|37, 5/120 = 0.0417 open|5, open|40, closed|

    On 16 January white has lost 46/90 of its bunches, and floor(32 × 0.4889) = 15. On 15 April the others have lost 14/60, and 7 leaves floor(5.37) = 5 and 8 leaves floor(6.13) = 6. On 15 May they have lost 44/60, and floor(1.87) = 1 and floor(2.13) = 2 remain. On 6 December floor(6 × 85/90) = 5. N does not change on any date.

11. **Milestone 4, wide view.** From Austrian Wide, White Wide and Scots Wide, capture noon on 16 January, 15 May, 25 September, 5 October, 15 October and 26 October 2026. In May pale candles stand upright over the whole crown. In autumn the inner sprays have the colours and covers in the needle drop table. On 26 October the cover is 0.6 on Austrian and Scots and 0.4 on white, with no yellow left. The changed sprays number 180 of 480, 150 of 450 and 160 of 480. The branch ends stay green on every date.

12. **Milestone 4, edge case.** Use a case at White dated 16 January 2026 at 12:00 with the player view and White Wide. Call `at` for 31 December 2026 at 23:59 and 1 January 2027 at 00:01, both `-05:00`. Expect 3 bunches on `w-10306324` both times, since floor(6 × 0.661) = 3. Call `at` for noon on 1 March 2026 and expect 0. One minute after noon on 1 June expect 6 with almost no size. Ask `coneRelease` on `w-10306062` for noon on 1 April to noon on 31 May 2026 and expect 7. Split it at 15 April and expect 2 + 5 = 7. Ask `needleRelease` for noon on 5 October to noon on 25 October. Expect 0.20 on the white pine and 0.15 on the Austrian pine. Reversed instants throw. Bind row 1496 at 20 cm at 16 July and expect 0 bunches, then at 35 cm with the same ID and expect p = 0.5 and 20. Call `fail('calendar')` and `restart()`, and expect full mature needles, no candles, no cones and `pine: calendar` once.

13. **Milestone 5, player view and totals.** Run `node tools/things/tree-pines/coverage.mjs`. Expect 719 + 1,740 = 2,459 trees: 1,115 Austrian, 917 white, 363 Scots, 33 red, 30 mugo and 1 jack. Expect 337 inferred species, of which 41 come from a neighbour and 296 from the site. Expect 2,290, 7 and 162 trees under size rules 1, 2 and 3, 313 stand trees, 231 blighted trees and the three stems wider than their circles. If the pinned inventory is newer, explain each difference by ID. On today's map rows expect 86. Then capture all five player views on 16 July 2026 at 13:00 with the test table and with real bindings, and expect equal images.

14. **Milestone 5, wide view and reduced against full detail.** At Austrian on 16 July 2026 at 13:00, start the existing map travel to Stand and record every presented camera matrix. This needs framework milestone 3. Reduced motion makes travel instant, so first restore the native timers and call `page.emulateMedia({reducedMotion: 'no-preference'})`. Then call `walk.travel(-1, {x: 759.2, z: 227, yaw: -1.05, pitch: -.25, label: 'Stand'})`. The distance is sqrt(268.2² + 299.3²) = 401.9 m and the peak is 370 + 0.16 × 401.9 = 434.3 m. Render each matrix and all five wide cameras twice from one frozen state, once automatically and once in forced full detail. Require no changed coverage or alpha and at most 1 of 255 difference in each sRGB channel at every pixel, with no alignment, masking or averaging. At least one frame must use the middle level and one the farthest. Repeat on 16 January 2026 at 12:00. Keep the finer level wherever a reduced one fails.

15. **Milestone 5, performance.** At White on 16 July and on 16 January 2026, use the timing method of tree-framework check 7 with the saved native clock. Time `walk.render` through one pixel read at (480,270), skip 5 draws, sort the next 30 and take samples 15 and 29. Alternate three runs with these species registered and three with the framework's fallback trees on the same rows. The middle result of each set may be at most 10 percent slower, the framework's allowance. No tree exceeds 8,192, 2,048 or 8 triangles at its level in a pass. This item uses at most 36 draw calls in a pass on today's map, one texture set and 0.5 ms for a season update.

16. **Milestone 5, edge case.** Keep the player at White and capture White and White Wide before and after. Release and reload the page holding `w-10306324` ten times. Expect one tree, one collider, the same variant and no growth in textures. Load all pages in both orders and expect the same IDs and stand trees with no duplicate. Then replay three Kitchener records on row 1110, one after another, with no height.

    |ID|Species|d|Height|Crown base|Radius|N|Variant|
    |---|---|---|---|---|---|---|---|
    |`k-b8ee3a9a-5d75-4bee-b777-ca155c807062`|Red, stand|34|12.25|6.7375|2.2781|480|A|
    |`k-5ab16fe7-0819-45b4-aa63-34ece8a60952`|Mugo|23|5.2692|0.1615|2.2462|288|A|
    |`k-f8ebe3e4-a227-45a9-93f8-45ae459fd3cc`|Jack|7|3.24|0.34|0.98|120|B|

    A replay through `bind` uses the variant of the given ID and not that of the row. The three material hash draws are 0.1785, 0.3126 and 0.8687. Read the two largest trees with `sizeFor`, because the row would limit them. Austrian at 84 cm gives 15.4462 m by a radius of 5.8385 m. White at 109 cm uses the 90 cm crown, 22 m by 7.8 m with a base of 4.5 m. Restore and expect the first images.

## Out of scope

- **tree-framework** owns wind, breakage, detail selection, collision and shared templates.
- **city-tree-inventory** owns positions, names, status, revised collision circles and near-duplicate trees.
- **seasonal-phenology** owns the yearly shift and all existing dates.
- **private-and-woodlot-trees**, **woodlots-and-understory** and **homer-watson-park-forest** own pines that are not in the two city inventories, including forest plantations and private parking lots.
- **tree-firs-junipers-and-specialty-conifers** owns other conifers and dwarf garden forms.
- **winter-trees** owns snow and ice, and **holiday-lights** owns decoration.
- **fallen-branches-and-tree-litter** owns cones and needles after they leave the tree.
- **tree-pruning-and-utility-clearance** owns pruned skirts and cuts near wires.
- Spread of disease, pollen, scent, climbing and planting are not included.
