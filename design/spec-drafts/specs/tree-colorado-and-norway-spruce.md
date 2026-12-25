# Colorado blue spruce and Norway spruce

## Summary

This item gives 3,190 standing city spruces their own shapes, colours, new growth and cones. There are 884 in Waterloo and 2,306 in Kitchener. A Norway spruce is tall and dark green, with long arms that curve up at the ends and branchlets that hang from them like a fringe. A Colorado spruce is stiff, tiered and grey-blue, and older ones are often bare on the lower inside. Both keep their needles all year. The two cities recorded 502 of these trees only as spruce, so this item also gives each of those a marked, inferred species.

## References

All pages and data were read on 24 December 2026. No footage is used, because this item has no timed player action.

### Counts and sizes

- [Waterloo Street Trees layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0?f=json), last edited 16 September 2026. Take species, status, address, position and DBH_CM.
- [Kitchener Trees layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0?f=json), last edited 9 December 2026. Take the same facts. MAP_DBH_CM is a mapping field and not a survey measurement.
- [Kitchener Crown Height Model 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), one value for each metre. I took the highest of 5 by 5 cells at each inventory position. Take the median heights by diameter given below, and the crown radius of Norway spruces that stand alone. Small trees read too tall where a larger tree is close.
- [US Forest Service Urban Tree Database](https://doi.org/10.2737/RDS-2016-0005), McPherson and others, 2016. It has 98 measured Colorado spruces in and near Fort Collins, Indianapolis and Boise, and no Norway spruce. Take height, crown base and crown width. Its [report](https://research.fs.usda.gov/treesearch/52933) gives a wood density of 360 kg per cubic metre for Colorado spruce.

### Norway spruce

- [Go Botany](https://gobotany.nativeplanttrust.org/species/picea/abies/). Branches are horizontal and carry long hanging branchlets. Cones are 12 to 16 cm.
- [Ohio State University](https://hvp.osu.edu/pocketgardener/source/description/pi_abies.html). It reaches 80 by 30 feet in towns. Branches sweep down and turn up at the ends, and side branches hang as skirts. Needles are 0.5 to 1 inch. Cones hang in the upper crown of mature trees, light green with a purple cast and then tan-brown. Old trunks have thick grey scales.
- [NC State Extension](https://plants.ces.ncsu.edu/plants/picea-abies/). Main branches angle upward while secondary branches hang. It is used for windbreaks.
- [Illinois Wildflowers](https://www.illinoiswildflowers.info/trees/plants/nor_spruce.html) and [Wikipedia](https://en.wikipedia.org/wiki/Picea_abies). Needles are 13 to 25 mm, cones 9 to 20 cm and shoots orange-brown.
- [Bates College](https://www.bates.edu/canopy/species/norway-spruce). Bark is light grey to brown, often with resin drips.

### Colorado spruce

- [Iowa State University Extension](https://naturalresources.extension.iastate.edu/forestry/iowa_trees/trees/colorado_blue_spruce.html). Needles are 1 to 1¼ inches and the blue is strongest on new growth. Branches are rigid, horizontal and reach the ground. Bark is silvery grey-brown with thin scales in vertical ridges. Full cone crops come every two to three years after age 20.
- [Wikipedia](https://en.wikipedia.org/wiki/Blue_spruce). Needles are 16 to 30 mm and range from dull green to blue to pale white. Cones are usually 6 to 11 cm, light brown with thin papery scales. Seeds are shed in the autumn of the same year. Planted trees reach 9 to 18 m. Lower branches droop with age.
- [Purdue Arboretum](https://www.arboretum.purdue.edu/explorer/plants/477/). Colour runs from soft green to steely blue, at 30 to 60 feet by 10 to 20 feet.
- [Morton Arboretum on spruce diseases](https://mortonarb.org/plant-and-protect/tree-plant-care/plant-care-resources/spruce-diseases/). Needle cast starts on the lower branches, the inner needles turn purplish-brown and drop, and the damage moves up. Colorado spruce is very vulnerable and Norway spruce fairly resistant.

### Photographs

- [Norway spruce in snow](https://commons.wikimedia.org/wiki/File:Picea_abies.jpg), uploaded 3 December 2004. Take the upswept tips, the hanging fringe, the tan cones in the upper crown and foliage to the ground.
- [Blue spruce](https://commons.wikimedia.org/wiki/File:Picea_pungens_tree.jpg), 1996. Take the tiered cone, silver-blue tufts, dark gaps and open leader.
- [Blue spruces in Skaryszewski Park](https://commons.wikimedia.org/wiki/File:Picea_pungens_glauca.JPG), 25 April 2009. Take the bare lower trunks and uneven crowns of old trees.
- [A weeping Norway spruce at Dawes Arboretum](https://commons.wikimedia.org/wiki/File:Picea_abies_(Norway_spruce)_1_(24573491097).jpg), 5 July 2008. This shows what the item must not look like. Its arms hang down the trunk, while ordinary trees have wide arms with a short fringe.

The game sources are [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [fall-colour](fall-colour.md), [white spruce](tree-white-spruce.md), `src/trees.ts`, `src/canopy.ts`, `src/aerial.ts` and `src/things/seasonal-phenology/`.

### What exists on 24 December 2026

Built in `src/things/`: feature-modules, game-clock, environment-state, seasonal-phenology, material-library, level-of-detail, world-streaming, capture-harness, wind-field, placement-data and surface-weather-layer. Today `src/trees.ts` draws these trees with one general conifer shape. In flight `src/aerial.ts` draws a separate scene with one plain sphere for each map tree of any species. Framework milestone 3 replaces those spheres, so this item cannot be seen from the flight before then.

Not built: tree-framework, city-tree-inventory, fall-colour, winter-trees and every item that would use this one. The functions named below for them are planned names.

| Milestone | Needs |
|---|---|
| 1 and 2 | Framework milestone 1, and its milestone 2 for `cut` |
| 3 | Inventory milestone 1 records and the `infer` rule in the framework |
| 4 | Framework milestone 2 `setSeason`, with `leafTint` and `spray` |
| 5 | Framework milestone 3 and inventory milestone 2 |

## Player experience

You walk south across the grass in Waterloo Park towards a group of tall dark spruces. They are as high as an eight-storey building. Their lowest arms sweep out over your head, dip, and lift again at the ends. A fringe of thin branchlets hangs from every arm and stirs in the wind. Brown cones as long as your hand hang high in the crown. It is dim under the trees.

Farther west is a different spruce. It is a stiff cone of flat tiers, clearly blue beside the lawn. Up close its needles stand out on all sides of the twig like a bottle brush. An older one beside it has lost needles low down, so you see bare grey twigs near the trunk and blue only at the branch ends.

In the middle of May every twig of both trees ends in a pale soft tip. By August the tips have darkened. In January the maples and oaks around them are bare, and these trees stand out from a long way off.

Signs that it is wrong:

- Both species have the same outline in different colours.
- The Norway fringe hangs straight down the trunk like the weeping garden form, or sticks out sideways.
- Every Colorado spruce is the same bright blue.
- Needles get longer when the tree gets bigger.
- A tree 1 m tall has cones, a hanging fringe or scaly old bark.
- Cones stand upright on the branches, as they do on a fir.
- The trees turn yellow in October or thin out in winter.
- A thinning tree is bare at the branch tips and green inside.
- The game states a guessed species as a city record.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

Lengths are metres, trunk diameters d are centimetres at 1.3 m above the ground, and colours are sRGB. Colours mix in linear light. A value marked chosen has no direct source, and its reason is given beside it.

A draw u in this spec is the mixed hash of the named strings, joined by a null byte and divided by 4294967296. The mixed hash is written out in [fall-colour](fall-colour.md). It is FNV-1a followed by its final mixing steps. It is not `hash` in `src/things/material-library/catalog.ts`, which has no final mixing.

### Which species a tree is

| City record | Trees | Drawn as |
|---|---|---|
| Waterloo "Spruce, Colorado" | 293 | Colorado, any colour from green to blue |
| Waterloo "Spruce, blue" | 21 | Colorado, blue |
| Kitchener Picea pungens Glauca | 1,470 | Colorado, blue |
| Waterloo and Kitchener Norway spruce | 114 + 790 = 904 | Norway |
| Waterloo "Spruce, var" | 456 | Inferred by the rule below |
| Kitchener "Picea species" | 46 | Inferred by the rule below |

The 502 genus-only trees must be drawn as something, and the framework's general evergreen matches neither tree. For each one:

1. Take the species of the nearest named Colorado or Norway spruce in the same city, if one stands within 30 m. At equal distance the lower ID wins.
2. Otherwise draw u from the site and `spruce-species`. The site is `W|` and the address in Waterloo, and `K|` and the park name in Kitchener. Without a park name use the civic number, a space and the street. The tree is Colorado if u is below the city's own share, and Norway if not. The share is 314/428 = 0.7336 in Waterloo and 1470/2260 = 0.6504 in Kitchener.

One draw for each address keeps a row or windbreak in one species. Both the 30 m distance and the use of an address are chosen for that reason. The results are below.

| City | By neighbour | By site | Total |
|---|---|---|---|
| Waterloo | 32 Colorado, 6 Norway | 266 Colorado, 152 Norway | 456 |
| Kitchener | 10 Colorado, 16 Norway | 13 Colorado, 7 Norway | 46 |

So 321 become Colorado and 181 become Norway. The item draws 1,784 + 321 = 2,105 Colorado spruces and 904 + 181 = 1,085 Norway spruces. Some of the 502 may in truth be white, Serbian or another spruce. Mark each species `inferred`, keep the city's raw name, and let a better record replace the guess. The guess is a drawing choice only. The inventory's own key for these rows stays at the genus `picea`.

### Size by trunk diameter

Give `registerSpecies` these knots. Each cell is height, crown base height and crown radius. The radius includes the needles.

| d | Norway | d | Colorado |
|---|---|---|---|
| 3 | 2.2, 0.1, 0.7 | 3 | 1.8, 0.1, 0.7 |
| 8 | 4.6, 0.2, 1.4 | 8 | 3.7, 0.2, 1.3 |
| 15 | 7.3, 0.3, 2.2 | 15 | 6.0, 0.4, 1.9 |
| 28 | 11.5, 0.5, 3.2 | 28 | 9.0, 0.7, 2.6 |
| 44 | 15.5, 0.9, 4.6 | 43 | 12.0, 1.4, 3.6 |
| 66 | 19.5, 1.5, 5.7 | 64 | 15.0, 2.0, 4.6 |
| 90 | 22.0, 2.0, 6.5 | 90 | 18.0, 2.3, 5.3 |

- **Norway heights** follow the medians of the crown height model, smoothed: 7.33 m at 15 cm, 11.91 at 28, 15.54 at 44, 19.34 at 66 and 20.48 at 78.
- **Norway radii** follow the lower quartile of trees that stand alone: 3.25 m at 30 cm, 4.31 at 39, 5.00 at 49 and 5.50 at 60. Neighbours make the higher values unreliable. The published town width of 30 feet is a radius of 4.6 m.
- **Colorado heights** lie between two sources. Kitchener gives 6.99 m at 15 cm, 8.82 at 28, 12.00 at 43 and 14.56 at 63.5. The American measurements give 6.0 m at 19.3 cm, 9.5 at 30.6, 13.75 at 50.1 and 18.25 at 65.
- **Colorado radii and bases** follow the American medians: widths of 4.25 m at 19.3 cm, 5.30 at 30.6, 8.15 at 50.1 and 9.30 at 65, and bases of 0.5, 0.75, 1.5 and 2.0 m.
- **The 3 cm and 90 cm rows and the Norway bases** are chosen. The first two continue the curves. The bases follow the photograph with foliage to the ground.

Interpolate as the framework does. Below 3 cm use the 3 cm crown and the true stem. Above 90 cm use the 90 cm crown and the true stem. The largest record is a Norway spruce of 103 cm.

A height from the present map replaces the curve height and scales the crown base with it. It does not change the radius. At 51.33 cm, the mean of the measured Norway spruces in Victoria Park, the curve gives 15.5 + 4 × 7.33/22 = 16.8327 m by a radius of 4.9665 m. A Colorado spruce of the same size is 12 + 3 × 8.33/21 = 13.19 m by 3.9967 m.

### Which size a tree gets

1. A diameter above 0 and at most 250 cm wins. This covers 2,915 trees. Of these, 516 are 10 cm or less and 234 are over 50 cm.
2. With a map height H and no diameter, use the framework's inverse, d = clamp((H − 2.36)/0.332, 3, 90). This covers 14 trees.
3. With neither, draw u from the tree ID and `spruce-diameter`, and interpolate linearly in the measured quantiles below. This covers 261 trees.

| Trees | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 1 |
|---|---|---|---|---|---|---|---|---|---|
| Waterloo, genus only | 3 | 5 | 5 | 10 | 15 | 30 | 40 | 45 | 71 |
| Kitchener Colorado | 1 | 4 | 6 | 13 | 25 | 35 | 43 | 49 | 70 |
| Kitchener Norway | 1 | 12 | 16 | 25 | 35 | 45 | 57 | 66 | 98 |
| Kitchener, genus only | 1 | 2.7 | 3.3 | 10 | 12 | 19.8 | 21.7 | 43 | 60 |

Every named spruce in Waterloo has a diameter. Mark every result of rules 2 and 3 `inferred`, and never show it as a measurement.

### Branches

Both trees have one straight trunk to the tip. Arms leave it in whorls. The full tree has twelve whorls. Whorl i, counted from 0 at the bottom, starts at f = (i + 0.5)/12 of the live crown height. Successive whorls turn by 137.5 degrees, and each arm has a fixed offset of up to 8 degrees taken from the variant and arm number. Variant B adds 23 degrees and uses other offsets. Real spruces add one whorl each year and have many more than twelve. The number is limited by the framework's triangle ceiling.

| d | Norway whorls × arms × sprays = N | d | Colorado whorls × arms × sprays = N |
|---|---|---|---|
| 3 | 5 × 4 × 2 = 40 | 3 | 5 × 5 × 2 = 50 |
| 8 | 7 × 4 × 4 = 112 | 8 | 7 × 5 × 4 = 140 |
| 15 | 9 × 4 × 6 = 216 | 15 | 9 × 5 × 5 = 225 |
| 28 | 11 × 4 × 8 = 352 | 28 | 11 × 5 × 7 = 385 |
| 44 and more | 12 × 4 × 10 = 480 | 43 and more | 12 × 5 × 8 = 480 |

Whorls join in the order 0, 3, 6, 9, 11, then 4 and 8, then 2 and 10, then 1 and 7, then 5. A part that first appears in one row starts at zero length at the row above it and grows evenly to full length. Draw it once it is a tenth of the way between the rows. So a 4 cm Norway spruce is 0.2 of the way from 3 to 8 cm and has 112 sprays.

| f | Norway arm angle | Colorado arm angle |
|---|---|---|
| 0 | 20 degrees below level | 5 below |
| 0.35 | 5 below | 5 above |
| 0.7 | 20 above | 20 above |
| 1 | 50 above | 45 above |

| Fraction of live crown | 0 | 0.25 | 0.5 | 0.75 | 1 |
|---|---|---|---|---|---|
| Norway radius multiplier | 0.95 | 1 | 0.72 | 0.40 | 0.03 |
| Colorado radius multiplier | 1 | 0.86 | 0.60 | 0.32 | 0 |

- The outer third of a Norway arm turns up by 20 degrees at the bottom of the crown. The turn falls evenly to 0 at f = 0.7. This makes the lifted tips in the photograph.
- Colorado arms are straight and stiff. The lowest drop by a further 8 degrees as d rises from 43 to 64 cm, because lower branches droop with age.
- The angles and multipliers are chosen from the photographs. No source measured them.
- Keep the framework's wind weights of 0.16, 0.24, 0.32 and 0.28. Set wood density to 360 kg per cubic metre for both. For Norway spruce this is chosen, because I read no figure for it.

### The hanging fringe

Of the ten sprays on a full Norway arm, four lie along the top and six hang below it. In smaller trees take the same share and round to the nearest whole number. The hanging length is 0.9 × clamp((d − 12)/32, 0, 1). It is 0 at 12 cm, 0.0844 at 15 cm, 0.45 at 28 cm and 0.9 from 44 cm. Multiply it by 0.4 near the trunk, 1 at the middle of the arm and 0.5 at the tip, with linear steps between. The limit of 0.9 m is chosen so that the fringe reads from 30 m while the arms stay visible between whorls. In a tree too small for a fringe those sprays lie along the arm.

A hanging spray shows a thin orange-brown twig with needles on it. It swings with the framework's smallest wind part. Shorten any spray that would come closer than 0.10 m to the ground. Colorado spruce has no hanging sprays.

### Needles

- A spray that does not hang is clamp(0.26 × crown radius, 0.25, 1.2) long and half as wide. Repeat the needle picture every 0.6 m of length. A larger spray therefore has more needles, and a needle keeps its size.
- Norway needles are 20 mm long and 1.2 mm wide. They are blunt, and they lie forward along the twig.
- Colorado needles are 25 mm long and 1.5 mm wide. They are sharp and stand out all round the twig. Use two crossed strips for each spray so that it never looks flat from the side.
- The lengths are inside the sourced ranges. The widths are chosen so that a needle covers at least one pixel of the texture.
- On trees with d above 28 cm the sprays nearest the trunk use the merged cell, which shows more overlapping twigs. This hides the trunk behind foliage in the upper crown.

### Colour

| Part | Norway | Colorado |
|---|---|---|
| Needles | #40593a | from green #5f7a5c to blue #8ea6ad by the share b |
| New tips | #93ae5f | #b3c6c6 |
| Young bark | #9a6f50, smooth | #9c8b76 |
| Old bark | #7d756d, thin rounded grey scales, pale resin drips | #857d76, narrow scales in vertical ridges |

The blue share b comes from a draw u of the tree ID and `spruce-blue`. For the 1,491 trees recorded as Glauca or blue, b = 0.6 + 0.4u. For "Spruce, Colorado" and for inferred trees, b = u, because no record gives their colour. Purdue's range from soft green to steely blue supports this spread. The colours themselves are chosen from the photographs.

Bark blends by clamp((s − 10)/30, 0, 1), where s is the diameter in centimetres of the stem or arm at that point. At 28 cm the Norway bark is 0.6 of the way and is #8a7363. The limits are chosen, because the sources describe old and young bark without sizes.

### New growth

Phenology holds the dates for both trees. In a year with no shift the buds open on 25 April and the shoots finish on 4 June, so G rises over 40 days. Needle coverage stays 1 all year.

- A new shoot tip is 0.10 × G long at the end of each spray. The length is chosen. It is about a seventh of a spray on a 28 cm Colorado spruce, whose sprays are 0.26 × 2.6 = 0.676 long.
- The share of tip colour equals G until noon on 4 June. Then it falls evenly to 0 at noon on 1 August, 58 days later. That end date is chosen for the time when new needles harden.
- At noon on 15 May G = 20/40 = 0.5 and a Norway tip is #738c4f. At noon on 16 July the share is 1 − 42/58 = 0.2759 and the tip is #607847.
- When the share is 0 the shoot joins the spray and its length returns to 0. The change of length is hidden by moving the spray picture 0.10 outward in the same step, so the outline stays still.

Fall-colour publishes nothing for evergreens. If it asks for a palette, give none.

### Cones

Trees over 20 cm can bear cones. There are 1,130 such Colorado and 821 such Norway spruces. The size is chosen from the sourced age of 20 years.

- A crop belongs to the calendar year in which it grows. From noon on 1 June show this year's crop, and before that show last year's.
- Draw q from the tree ID, the crop year and `spruce-cones`. The crop factor is 1 if q is below 0.4 and 0.2 if not. The share 0.4 is 1/2.5, from full crops every two to three years. The small crop of 0.2 is chosen, because the source does not say that other years are empty.
- The tree carries M = floor(40 × p × crop factor) bunches of three cones, where p = clamp((d − 20)/30, 0, 1). The most is 40 bunches, or 120 cones.
- Bunches hang from arm tips in the upper half of the crown, at whorls 6 to 11. They always point down.
- A Norway cone is 0.14 long and 0.035 wide, a smooth cylinder with thin scales. A Colorado cone is 0.085 long and 0.030 wide, pale and papery with wavy scale edges.

| Time | Cone |
|---|---|
| Noon 1 June to noon 15 August | Grows evenly from nothing to full size, green #7f9156. At noon on 16 July it is 45/75 = 0.6 of full size |
| Noon 1 September to noon 15 October | Ripens evenly to Norway #8f6b48 or Colorado #b08a5e. At noon on 23 September they are #87804f and #9a8e5a |
| Noon 15 November to noon 5 December | Scales open with phenology's seed counter, which stays 0 until its 15 November peak |
| Noon 1 March to noon 31 May | Bunches fall evenly over 91 days, in ascending hash order of the bunch number |

At noon on 15 April the fallen share is 45/91 = 0.4945, so a tree with M = 40 shows floor(40 × 0.5055) = 20. The growing, ripening and falling dates are chosen and do not shift. They agree with green summer cones, brown autumn cones and the cones in the winter photograph.

### Thinning lower branches

Needle cast makes old Colorado spruces bare low down. It never affects Norway spruce here. A Colorado spruce of 20 cm or more is affected when a draw v of its ID and `spruce-thin` is above 0.75. This gives 306 of 1,231 trees. The quarter is chosen, because neither city records the disease. Without it every blue spruce would look freshly planted.

- The strength is t = (v − 0.75)/0.25.
- The affected zone is the lowest z = 0.10 + 0.30t of the live crown.
- On each arm that starts at f below z, remove round(6 × t × (1 − f/z)) sprays, nearest the trunk first. At least two sprays stay at the end.
- Show bare brown-grey twigs where sprays are gone. Tint the next remaining spray 0.3 of the way to purple-brown #6b4a45, a share chosen to be visible only from nearby.

For `w-10306322`, t = 0.7948 and z = 0.3384. The four lowest whorls lose 4, 3, 2 and 1 sprays on each of five arms. That is 10 × 5 = 50, so N = 480 − 50 = 430.

## States and edge cases

- **Date.** Compute every value from the date and never from the previous frame. A sleep, a date jump or time running backwards gives the same tree as arriving normally.
- **New Year.** The crop year changes on 1 June, so cones do not change at midnight on 31 December.
- **Annual shift.** Bud and shoot dates move by up to 4 days. Tip darkening uses the shifted end of growth and still finishes on 1 August. Cone dates do not move.
- **Neighbouring small tree.** Never let a sapling take the map height of a larger tree beside it. Bind a map row only when the inventory joins it to this ID.
- **Trees with no map row.** Sixteen spruces stand in the central 2,600 m square with no row in today's map. They come from the inventory and not from this item.
- **Bad sizes.** Null or zero is missing. A negative or non-finite diameter fails before publication, and the previous tree stays.
- **Changed record.** If the city later names a genus-only tree, use the new species in one revision. If it becomes white spruce, release it to that item with nothing left behind. Inferred neighbours are not used as evidence, so one change cannot spread along a row.
- **Cut arm.** Its laterals, sprays, fringe and cones go together. A full Norway spruce goes from 480 to 470 sprays and a full Colorado spruce from 480 to 472. Other arms keep their identity.
- **Dead or removed.** A dead standing tree shows wood, bark and bare twigs only. Removed trees, stumps and planned trees show nothing.
- **Large roots.** The drawn foot must stay inside the present collision circle. `w-10305654` is 103 cm, so the normal foot radius is 1.3 × 0.515 = 0.6695, but its circle is 0.6598. Limit the flare to 0.6598 and keep the ring at 1.3 m true.
- **Tight sites.** The framework's crown fit, walls and wire cuts win over the curve. Shorten arms and sprays and never scale needles.
- **Contact.** The framework's one trunk circle stops people and vehicles. Arms and fringe have no collision, so a player can walk under or into a low skirt. The camera rules of the framework apply there.
- **Weather.** Rain, frost and light change surfaces only. Winter-trees owns snow load. This item gives it a sag limit of 15 degrees for Norway arms and 8 degrees for Colorado arms at full load, chosen because one is flexible and the other rigid. With no load the sag is 0.
- **Startup errors.** An error thrown from any `setup` stops the map from starting. This item catches its own load, registration and calendar errors, reports them and returns normally. Its `requires` is a getter that lists only installed features, as in `src/things/seasonal-phenology/thing.ts`.
- **Missing mesh.** Use the framework's evergreen at the same root, size and collider with this item's needle colour. Report `spruce: fallback` once.
- **Missing textures.** Use the framework's needle and bark cells with this item's colours and hide cones. Report `spruce: textures` once.
- **Missing framework.** Draw nothing, report `spruce: no framework` once and leave the old trees in place.
- **Missing calendar.** Show mature needles with no new tips and no cones. Report `spruce: calendar` once.
- **Restart.** Remove the species registrations and the calendar subscription before adding new ones. Number each start and discard a late load whose number is old.
- **Save and reload.** Save nothing. The ID, the record and the date reproduce the tree. The damage owner saves cuts.

## Interfaces

Put code in `src/things/tree-colorado-and-norway-spruce/`, Blender scripts and the coverage script in `tools/things/tree-colorado-and-norway-spruce/` and exports in `public/assets/things/tree-colorado-and-norway-spruce/`. Register once through `thing.ts`, which the build finds by itself. Release everything through the host's cleanup.

### What it uses

- **tree-framework.** Call `registerSpecies` for `picea-abies` and for `picea-pungens` with the cultivar override `glauca`. Both use the evergreen template. Use `setSeason(id, revision, channels)`, which counts revisions separately for each owner and takes no owner argument. Use `sockets` for cones and test cameras. Real cuts come from the damage owner through `updateTree(id, revision, patch)` with a named removed subtree.
- **city-tree-inventory.** Read `standing` rows by species key. Add no second table of names or positions. If it is absent, bind only the check trees from a small test table.
- **seasonal-phenology.** Use `plant`, `current` and `subscribe`. The existing keys are `norway-spruce`, `colorado-spruce` for Waterloo's two Colorado names, `blue-spruce` for Kitchener's Glauca and `spruce` for genus-only rows. All four have the same dates. `subscribe` does not call the listener at once, so read `current()` first. Add no record.
- **material-library and level-of-detail.** Use the vegetation finish, `registerPart` and the framework's reduced levels.
- **tree-white-spruce.** Share its whorl and spray code if it is built first. Its spec says genus-only spruces stay with the inventory's fallback. The wishlist totals for this item include those 502 trees, so this item supplies their shape. The builder of the inventory should note this in one place.

Three needs go beyond the framework spec. [Honey locust](tree-honey-locust.md), [Norway maple](tree-norway-maple.md) and [Kentucky coffeetree](tree-kentucky-coffeetree.md) ask for the same three, so build each once in the framework.

1. A species size rule `infer(record)`, called before dimensions are passed on. Here it also returns the inferred species for the key `picea`.
2. A `leafTint` multiplier for each tree, used for the blue share.
3. A `spray` channel for each tree for new tips, bare twigs and cones, with its own count.

### What it provides

`ctx.get('tree-colorado-and-norway-spruce')` returns these functions.

| Function | Result |
|---|---|
| `describe(id)` | Species, raw city name, diameter, variant, blue share and thinning, each marked recorded or inferred |
| `season(id, instant)` | Tip length and colour share, cone bunches, cone size, colour and opening |
| `sizeFor(species, d)` | Height, crown base, crown radius and N |
| `coneRelease(id, from, to)` | Bunches that fell between two instants, with sockets and colour. Reversed instants throw |
| `cutTree(species, height)` | A detached tree with a flat cut butt and no roots, for heights from 1.2 to 3.0 m |
| `coverage()` | Counts by city, species, source of species and size rule |

For `cutTree` the butt diameter is 0.045 times the height, the crown radius 0.30 times and the lowest arms 0.10 m up. A 2.0 m tree has a 0.09 m butt and a 0.60 m radius. These are chosen to look like a full Christmas tree that one person can carry. It has no cones and takes the colour and new tips of the date given by its caller.

An unknown ID, species or non-finite value throws an error that names the value. Another feature must list this item in `requires` before `ctx.get` will return the service.

None of the items below is built. These lines are offers to them, not working connections.

- **christmas-trees** uses `cutTree` for lots, homes and trees left at the curb.
- **winter-trees** uses arm sockets and the two sag limits.
- **holiday-lights** uses the same arm sockets for strings on standing trees.
- **squirrels-and-chipmunks** and **songbirds** use limb sockets and `season` for cones.
- **fallen-branches-and-tree-litter** uses `coneRelease`. Until it exists, fallen cones vanish.

### Existing code to keep

Delete nothing. Keep the map tuples, `src/canopy.ts`, `src/trees.ts`, the phenology catalogue and all other trees. Bound trees leave the old generator through the framework.

### Test control

Milestone 1 adds `registerCapture('tree-colorado-and-norway-spruce', adapter)`, only when `'__take' in window`. It also exports `spruceQA(city)` from `thing.ts` and adds its import and one getter beside those of `phenologyQA` in `src/main.ts`, for loopback pages only. The adapter's `ready(name)` accepts `ready`, meaning that the named trees are drawn, and throws for any other name.

| Function of `walk.spruceQA` | Milestone | Effect |
|---|---|---|
| `bind(row, {id, species, diameter, height, status})` | 1 | Temporary replacement. No height means the curve height |
| `variant(id, value)`, `observe(id)`, `restore()` | 1 | Set a variant, read one tree, undo every change |
| `cut(id, arm)` | 1 | Finds the arm's path and calls `cut` of the framework's `walk.treeQA`, from framework milestone 2 |
| `fail(name)` | 1, 4 | Arms one failure for the next start: `mesh`, `texture`, and `calendar` from milestone 4 |
| `restart()`, `stop()`, `hold()` | 1 | Restart or stop this item only, with its own code, because the feature host starts and stops all features together. `hold` keeps the next loaded asset back after its fetch has finished, or the harness would wait for that fetch without end. It returns a release function |
| `published(after)` | 1 | Resolves when a revision above `after` is published. The driver stops the check after 10 real seconds, which is chosen. The page cannot time this, because the harness holds its timers |
| `blue(id, b)`, `thin(id, t)` | 2 | Force the blue share or the thinning strength |
| `at(instant)` | 4 | Set this item's season without moving the game clock |
| `timer(clock)` | 5 | Times season updates with a supplied native clock |

An unknown row, ID, name or value throws and changes nothing. `observe` returns the revision, species and its source, height, crown base, radius, N, fringe length, bark blend, blue share, thinning, tip share, cone bunches and size, variant, level, triangles, foot and collider radius, reports and the number of live registrations.

## Coverage

Only Waterloo status Existing and Kitchener status ACTIVE count. Waterloo has 293 + 21 + 114 + 456 = 884. Kitchener has 1,470 + 790 + 46 = 2,306. The wishlist figures of about 900 and 2,300 agree, and they include the genus-only trees. The wishlist's 1,470 Colorado spruces in Kitchener are confirmed.

| Place type | Colorado | Norway | Genus only |
|---|---|---|---|
| Waterloo | parks 290, cemeteries 24 | parks 101, cemeteries 13 | streets 204, parks 185, cemeteries 55, facilities 12 |
| Kitchener, main types | city parks 896, lawns 353, other city land 124, medians 41, boulevards 34 | city parks 664, lawns 81, cemeteries 17, boulevards 15 | 46 in all |

- **Victoria Park** has 62 named Norway spruces. The 55 with a diameter average 51.33 cm, from 14 to 98 cm, which confirms the wishlist's 51 cm. Of the 62, 33 stand within 60 m of one point, EPSG:26917 (540580, 4810450). The park also has 33 named Colorado spruces with a mean of 28.76 cm.
- **Other large Norway groups** are Kiwanis Park 51, Lions Park 35 and Pinedale Park 31 in Kitchener, and 41 at 50 Young Street West in Waterloo.
- **Large Colorado groups** are Rockway Gardens 49, Memorial Auditorium 49, Eby Park 44 and Idlewood Greenway 42.

Today's map draws 106 of these trees, all in Waterloo and all within 0.006 m of a map row of the conifer type. They are 50 named Norway, 21 named Colorado and 35 genus-only, and 92 have a diameter. After the species rule they are 65 Norway and 41 Colorado. The other 3,084 appear when their ground or their inventory page is installed, with no change to this item.

Private front yards, farm windbreaks and estates that are not in the two inventories belong to private-and-woodlot-trees. That item may ask for either species by key.

Write `tools/things/tree-colorado-and-norway-spruce/coverage.mjs` to print these totals from the inventory's pinned release, the source of each species, the size rule for each row and any row with two species or none.

## Art direction

**Outline.** Norway spruce is a tall cone with open air between its arms, lifted ends and a soft ragged lower edge. Colorado spruce is shorter for its trunk, with straight level tiers, dark gaps and a stiff edge. Each must be recognisable as a black shape.

**Distance.** From 2 m the viewer sees single needles, bark scales and cone scales. From 30 m the fringe of the Norway spruce and the tiers of the Colorado spruce are clear. From the flight one is a dark green point and the other a pale grey-blue one.

**Surfaces.** Use the vegetation family of [material-library](material-library.md) with no metal and a needle cutout of 0.43. Roughness is 0.62 for Norway needles, 0.78 for Colorado needles, 0.85 for bark and 0.70 for cones. These are chosen: the bloom on blue needles is matt, and Norway needles have a slight shine. There is no text or marking.

Build two species in variants A and B at three levels, which makes 2 × 2 × 3 = 12 level files. A tree bound to a map row keeps the seeded variant draw that `src/trees.ts` makes for it now. On today's ground this gives 37 A and 28 B Norway, and 21 A and 20 B Colorado. Other trees use the draw of their ID and `variant`, with A below 0.5. The nearest level has these triangles at full size.

| Part | Norway | Colorado |
|---|---|---|
| Trunk | 280 | 280 |
| Arms | 48 × 30 = 1,440 | 60 × 20 = 1,200 |
| Laterals | 96 × 12 = 1,152 | 120 × 12 = 1,440 |
| Sprays, two strips of two sections each | 480 × 8 = 3,840 | 480 × 8 = 3,840 |
| Root flare | 120 | 120 |
| Cone bunches | 40 × 24 = 960 | 40 × 24 = 960 |
| Bare twig cards | 48 × 4 = 192 | 60 × 4 = 240 |
| Total | 7,984 | 8,080 |

Both are under the framework's 8,192. The middle level is at most 60 for the trunk, 360 for arms, 120 merged sprays of 8 or 960, and 40 cone cards of 4 or 160. The total is 1,540, under 2,048. The farthest level is 8. If all 106 trees on today's map were drawn at the nearest level, one pass would hold 41 × 8,080 + 65 × 7,984 = 850,240 triangles.

- **Draw calls.** 2 for each model, level and pass. The upper limit is 4 × 3 × 2 = 24 for each pass, before any capacity split.
- **Textures.** One set of three 2,048 square maps in the framework's 16-cell layout. It costs 16.777296 MB in BC7 or ASTC, or 67.108860 MB uncompressed.
- **Cells.** Norway flat spray, Norway hanging spray, Norway new tip, Colorado spray, Colorado new tip, bare twig, young bark, old Norway bark, old Colorado bark, Norway cone, Colorado cone, root flare, cut wood, two merged sprays and one shared mask. A spray cell shows 0.6 m in 504 pixels, or 1.19 mm per pixel, so a 20 mm needle is about 17 pixels long.
- **Mips.** Keep the needle cover at the 0.43 cutoff within 2 percentage points of full size down to the 8 pixel mip. Without this, distant crowns become thin or solid.
- **Download.** At most 6 MB for models and compressed maps, chosen as 0.5 MB for each of the 12 level files.
- **Processor time.** At most 0.5 ms for one daily season update of all loaded trees, chosen because the date values are calculated once for each species.

The triangle counts are design budgets. The other limits are chosen, and nothing has been timed or built. Before milestone 1 is accepted, the builder must record the current draw calls, frame time and texture memory at Grove and Colorado on Ralph. Before milestone 5 the builder must record them with the framework's fallback trees.

The largest risk is a thin crown on the 25 m trees, since 480 sprays must cover a very large cone. If the trunk shows as an unbroken line above the lowest third of the crown from Grove Wide, use the merged cell on more of the inner sprays. Do not enlarge needles or pass the ceiling.

Render each species beside the approved backed Arts Quad bench from the reference set. Until that set exists use `public/assets/campus-bench.glb` for scale and exposure, and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Norway spruce grove in Waterloo Park",
    "goal": "Deliver the Norway spruce in two variants with lifted arm ends, a hanging fringe that grows with size, dark needles and scaly bark, bound to the real park grove, with fallback, restart and test control."
  },
  {
    "title": "Blue Colorado spruce with stiff tiers and thinning lower arms",
    "goal": "Deliver the Colorado spruce in two variants with level tiers, bristling needles, a colour range from green to blue that follows the record, and bare lower inner twigs on some older trees."
  },
  {
    "title": "A marked species and size for every record",
    "goal": "Resolve every named record, infer a species for the 502 genus-only trees by neighbour or address, size the 275 unmeasured trees, and mark every guess as inferred."
  },
  {
    "title": "New spring tips, cones and needles all year",
    "goal": "Open pale tips in May, grow and ripen hanging cones by crop year, drop them in spring, keep full needles in every season and report each cone release."
  },
  {
    "title": "All 3,190 spruces at every distance",
    "goal": "Bind every standing record in both cities, supply the middle and farthest levels with image parity from the ground and in flight, and meet the triangle, draw call, texture and time limits."
  }
]
```

## Acceptance checks

No check below has been run in the game. Expected numbers were worked out from the current code, the map file and the inventory rows read on 24 December 2026. Camera positions come from map data, and nobody has looked at these views yet. The standing points were tested in Node with the current collision code and are not blocked. The hidden shares below were estimated in Node from simple crown outlines. The camera sits up to 4.85 m behind the player, so trees behind the player matter too.

None of the checks can be run today, because the framework and this item do not exist. Each check needs the parts listed for its milestone under What exists.

### Shared setup

Use the capture setup of tree-framework: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, empty storage and reduced motion.

Milestone 1 writes the driver `tools/things/tree-colorado-and-norway-spruce/check.mjs`, modelled on `tools/world/findings/spec-tree-framework/baseline.mjs`. A capture case cannot call a service, so the driver makes every change after readiness. For each take it copies the `quad` case from [capture-harness](capture-harness.md), with seed 17, and replaces these fields.

- `pose`: the player position below as [x, z, yaw, pitch].
- `when`: the stated date and Toronto time with its offset, such as `2026-07-16T13:00:00-04:00`. Winter dates use `-05:00`.
- `sky`: Clear. `inputs`: empty, because `quad` holds keys. `ticks`: 2, the smallest valid count. `stills`: [0]. `level`: `ground`.
- `cameras`: `player` and the fixed cameras of that check.
- `fixtures`: `game-clock` {instant} in milliseconds, `environment-state` {global: {sky: 'Clear', wind: [0,0]}} and `seasonal-phenology` {march: 0, september: 0}.
- `wait`: the four standard gates, `environment-state/published`, `tree-framework/ready` and `tree-colorado-and-norway-spruce/ready`.

Use a separate take for each date, except where a check calls `at`. As `baseline.mjs` does, open the page with `?qa`, answer `**/conditions` with the case time and a null report, and save the native clock and timers before `prime`. After each change await `published(after)` with the revision before the change, then one draw. Times such as "at 1 s" only give the order of the driver's steps. The game stays frozen at tick 0 throughout.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field.

- **Grove.** The player stands at (1018.98, 172), ground −1.129, yaw π, pitch −0.25, and looks south. `w-10306076`, map row 1353, stands 30.71 m ahead at (1018.98, 202.71). This is the view of the whole group. Row 15361, a broadleaf, and row 1686, another Norway spruce, hide about 0.74 of the target, so judge the single tree in the other views. Grove Wide looks north-west from (1043.3, 20, 216.6) with yaw 1.05 and pitch 0.10, with about 0.20 hidden. Skirt looks at the low arms from (1027.91, 1, 195.78) with yaw 2.23 and pitch −0.20. Bark looks from (1018.98, 1.530, 201.51) with yaw π and pitch 0. It is 1.2 m north of the trunk axis and level with the ring, since the ground there is 0.230.
- **Colorado.** The player stands at (395, 560.4), ground 4.258, yaw −π/2, pitch −0.10, and looks east. `w-10306053`, map row 1607, stands 16.79 m ahead at (411.79, 560.40). Colorado Wide looks from (390, 12, 560.4) with yaw −π/2 and pitch 0.
- **Thin.** The player stands at (359.82, 548), ground 3.516, yaw 0, pitch −0.10, and looks north. `w-10306322`, map row 2337, stands 11.98 m ahead at (359.82, 536.02). `w-10306321`, row 2072, stands to its right at (367.86, 531.05). Row 1948 hides about 0.55 of it here and 0.26 in Thin Wide, so read its numbers with `observe`. Thin Wide looks from (359.82, 10, 560) with yaw 0 and pitch 0.
- **Small.** The player stands at (953.8, 503.5), ground −5.127, yaw −2.62, pitch −0.05, and looks south-east. `w-10309730`, row 2284, stands 6.09 m away at (957.21, 508.54). `w-10309732`, row 1125, stands 5.93 m away at (954.35, 509.40). Small Wide looks from (957.21, 6, 522) with yaw 0 and pitch 0.50.
- **Craigleith.** The player stands at (−956.9, 698), ground 7.058, yaw 1.96, pitch −0.20, and looks south-west. Three Colorado spruces of 50 cm stand 17 to 20 m ahead, and the first hides up to 0.28 of the others: `w-10309515`, row 2044, at (−972.78, 704.71), `w-10309519`, row 2029, at (−972.78, 709.03), and `w-10309509`, row 1746, at (−975.16, 701.03). Craigleith Wide looks from (−945, 14, 706.5) with yaw π/2 and pitch 0.10.

Measure colours before lighting, and require each sRGB channel within 3 codes. Sizes must agree within 0.001 m.

The check trees have these values with real bindings.

| ID | d | Height | Crown base | Radius | N | Variant |
|---|---|---|---|---|---|---|
| `w-10306076` Norway | 96 | 25 | 2.2727 | 6.5 | 480 | A |
| `w-10306079` Norway | 81 | 25 | 2.1513 | 6.2 | 480 | B |
| `w-10309730` Norway | 4 | 3.69 | 0.1652 | 0.84 | 112 | A |
| `w-10306053` Colorado | 69 | 15.4 | 2.0343 | 4.7346 | 480 | A |
| `w-10306322` Colorado | 56 | 12.74 | 1.6286 | 4.2190 | 430 | A |
| `w-10306321` Colorado | 45 | 12.72 | 1.5087 | 3.6952 | 475 | A |
| `w-10309515` Colorado | 50 | 10.76 | 1.3243 | 3.9333 | 475 | A |

### Checks

1. **Milestone 1, player view.** At Grove on 16 July 2026 at 13:00, capture Grove, Grove Wide, Skirt and Bark at 0 s. Expect `w-10306076` as in the table. The crown base is 2 × 25/22 = 2.2727 m. The ring is 0.96 m wide, the foot radius is 0.624 m and the bark is fully old, #7d756d. Low arms dip and turn up at the ends. The fringe hangs 0.9 m at the middle of each arm. Needles are 20 mm long and #40593a. In Grove Wide the trunk does not show as an unbroken line above the lowest third of the crown.

2. **Milestone 1, wide view and sizes.** From Grove and Grove Wide on the same date, bind row 1353 as Norway with no height at 8, 15, 28, 44 and 66 cm at 1, 2, 3, 4 and 5 s. Expect heights 4.6, 7.3, 11.5, 15.5 and 19.5 m, radii 1.4, 2.2, 3.2, 4.6 and 5.7 m, and N = 112, 216, 352, 480 and 480. The full fringe length is 0, 0.0844, 0.45, 0.9 and 0.9 m. The bark blend at the ring is 0, 0.1667, 0.6, 1 and 1. A needle keeps its size in all five. No arm hangs down the trunk as in the weeping form. Restore at 6 s and expect the image from 0 s.

3. **Milestone 1, edge case.** At Grove on 16 July 2026 at 13:00, cut arm 0 of `w-10306076` at 0 s. Expect 470 sprays and no moved arm. At 1 s call `restore()`, then bind the row with diameter −1. Expect one error and an unchanged tree with N = 480. At 2 s call `fail('mesh')` and `restart()`. Expect the framework's evergreen at the same root with collider radius 0.7521 m, the report `spruce: fallback` once, no page error, and `walk.info()` and `walk.phenologyQA` still answering. At 3 s call `hold()` and `restart()`, then `stop()`, then `restart()`, and last release the held load. Expect one live registration for each species and one tree. `w-10305654` has a foot radius of 0.6598 m and not 0.6695 m. Capture Grove and Grove Wide at each step.

4. **Milestone 2, player view.** At Colorado on 16 July 2026 at 13:00, capture the player view. Expect `w-10306053` as in the table, with blue share 0.9277 and needles #8ba3a9. Arms are straight, nearly level and in clear tiers. Needles stand out all round the twig and are 25 mm long. Nothing hangs. Then bind the row at 51.33 cm with no height, as Norway at 1 s and as Colorado at 2 s. Expect 16.8327 m by a radius of 4.9665 m, and 13.19 m by 3.9967 m. With all colour removed, the two outlines are still easy to tell apart.

5. **Milestone 2, wide view and colour range.** At Craigleith on 16 July 2026 at 13:00, capture the player view and Craigleith Wide. The three trees have blue shares 0.2229, 0.3771 and 0.0083 and needles #6c8575, #748d82 and #607a5d. They look like three different spruces and not one repeated tree. `w-10309515` has thinning 0.1396, so z = 0.1419. Its lowest whorl starts at f = 0.0417 and loses round(6 × 0.1396 × 0.7063) = 1 spray on each arm, and the second loses 0. N is 475. Then capture Colorado Wide, where `w-10306053` is clearly bluer than all three.

6. **Milestone 2, edge case.** At Thin on 16 July 2026 at 13:00, capture Thin and Thin Wide. `w-10306322` has N = 430. Its lowest four whorls lose 4, 3, 2 and 1 inner sprays on each arm. Bare twigs show near the trunk and the arm ends stay blue. `w-10306321` loses 5 sprays and has 475. Call `thin('w-10306322', 0)` at 1 s and expect 480. Call `thin('w-10306322', 1)` at 2 s and expect z = 0.40, losses of 5, 4, 3, 2 and 0 on the lowest five whorls and N = 480 − 70 = 410. Bind the row as Norway at 3 s and expect no thinning. Restore, cut arm 59 at the top and expect 422. Restore at 5 s and expect the first image again.

7. **Milestone 3, player view.** At Small on 16 July 2026 at 13:00, expect both trees at 4 cm, 3.69 m tall and 0.84 m in radius, with N = 112. They have smooth young bark, no fringe and no cones. They read as young Norway spruces and not as small copies of the grove. Real bindings from the inventory replace the test table here.

8. **Milestone 3, wide view and inferred trees.** From Grove Wide and Small Wide on the same date, compare the drawn trees with `describe`. Every named tree has species `recorded`. Then read these genus-only trees. `w-10147680` at 47 Combermere Crescent draws 0.6717, is Colorado and has no diameter. Its map height of 11.27 m gives d = (11.27 − 2.36)/0.332 = 26.8373 cm and radius 2.5374 m. `w-10131441` at 104 University Avenue West draws 0.9256, is Norway, and has d = 30.9036 cm and radius 3.4541 m. Both report species and diameter `inferred` and keep the raw name "Spruce, var". The seven genus-only trees at 95 McDougall Road all draw 0.9632 and are Norway.

9. **Milestone 3, edge case.** Capture Grove and Grove Wide before and after these detached tests, and expect no changed pixel. A Kitchener Colorado record with no diameter and u = 0.5 gives 25 cm. A Kitchener Norway record gives 35 cm. With u = 0.925 a Waterloo genus-only record gives 40 + 5 × 0.5 = 42.5 cm. A named Norway spruce exactly 30 m from a genus-only tree decides its species, and one at 30.01 m does not. Two inferred trees beside each other do not affect each other. A row with status Removed, Stump or planned gives nothing. A white spruce record is refused. Rename one genus-only record to white spruce and expect this item to release it. Load the rows in reverse order and expect the same species for all 502.

10. **Milestone 4, player view through the year.** Use `w-10306076` at Grove with Grove Wide and `w-10306053` at Colorado, at noon on these dates in 2026. Also capture a camera 1.5 m from one cone socket of each tree, at the height of the socket. The driver reads the socket from the framework and records the camera.

    | Date | New tips on both trees | Norway cone bunches | Colorado cone bunches |
    |---|---|---|---|
    | 16 January | none | 40, #8f6b48 | 8, #b08a5e |
    | 15 April | none | 20 | 4 |
    | 15 May | 0.05 m, #738c4f and #a1b6b8 | 7 | 1 |
    | 4 June | 0.10 m, #93ae5f and #b3c6c6 | 40, 3/75 = 0.04 of full size | 40, the same share |
    | 16 July | share 0.2759, #607847 and #97aeb2 | 40, 0.6 of full size, #7f9156 | 40, the same |
    | 23 September | none | 40, full size, #87804f | 40, #9a8e5a |
    | 6 December | none | 40, #8f6b48, scales fully open | 40, #b08a5e, scales fully open |

    On 15 May the fallen share is 75/91 = 0.8242, so 40 leaves floor(7.03) = 7 and 8 leaves floor(1.41) = 1. Needle coverage is 1 and N is 480 on every date.

11. **Milestone 4, wide view.** From Grove Wide and Colorado Wide, capture noon on 16 January, 15 May, 16 July and 23 October 2026. In January the spruces are the full dark or blue shapes among bare trees. In May the whole crown has a pale edge but does not turn yellow. In October no needle changes colour. Cones appear only in the upper half of the crowns and hang down.

12. **Milestone 4, edge case.** Use a case at Grove dated 16 January 2026 at 12:00 with the player view and Grove Wide. Call `at` for 31 December 2026 at 23:59 and 1 January 2027 at 00:01, both `-05:00`, and expect the same 40 bunches on `w-10306076`. Call `at` for noon on 31 May 2026 and expect 0. One minute after noon on 1 June expect 40 with almost no size. Ask `coneRelease` for noon on 1 March to noon on 31 May and expect 40. Split the request at 15 April and expect 20 + 20 = 40. Reversed instants throw. Bind the row at 20 cm and expect 0 bunches, then at 35 cm with the same ID and expect p = 0.5 and 20. Call `fail('calendar')` and `restart()`, and expect mature needles, no tips, no cones and `spruce: calendar` once. Check `cutTree('picea-pungens', 2.0)` and expect a butt of 0.09 m, a radius of 0.60 m, no roots and no cones. Heights 1.1 and 3.1 throw.

13. **Milestone 5, player view and totals.** Run `node tools/things/tree-colorado-and-norway-spruce/coverage.mjs`. Expect 884 + 2,306 = 3,190 trees, 2,105 Colorado and 1,085 Norway. Expect 502 inferred species, of which 64 come from a neighbour and 438 from the site. Expect 2,915, 14 and 261 trees under size rules 1, 2 and 3, and 306 thinning trees. If the pinned inventory is newer, print its counts and explain each difference by ID. On today's map rows expect 106. Then capture Grove, Colorado, Thin and Craigleith on 16 July 2026 at 13:00 with real bindings. First repeat them with the test table on the same build, and expect equal images.

14. **Milestone 5, wide view and reduced against full detail.** At Grove on 16 July 2026 at 13:00, start the existing map travel to Thin and record every presented camera matrix. This needs framework milestone 3, since today's flight shows only spheres. Reduced motion makes this travel instant. So first restore the page's native timers and call `page.emulateMedia({reducedMotion: 'no-preference'})`, then call `walk.travel(-1, {x: 359.82, z: 548, yaw: 0, pitch: -.10, label: 'Thin'})`. The distance is sqrt(659.16² + 376²) = 758.86 m and the peak is 370 + 0.16 × 758.86 = 491.42 m. Render each matrix and all five wide cameras twice from one frozen state, once automatically and once in forced full detail. Require no changed coverage or alpha and at most 1 of 255 difference in each sRGB channel at every pixel, with no alignment, masking or averaging. At least one frame must use the middle level and one the farthest level of this item. Repeat on 16 January 2026 at 12:00. The fringe and the blue colour must not change when the level changes. Keep the finer level wherever a reduced one fails.

15. **Milestone 5, performance.** At Grove on 16 July and on 16 January 2026, use the timing method of tree-framework check 7. Save the native `performance.now` before the harness replaces it, and pass it to `timer`. Time `walk.render` through one pixel read at (480,270), skip 5 draws, sort the next 30 and take samples 15 and 29. Alternate three runs with these species registered and three with the framework's fallback trees on the same rows. The middle result of each set may be at most 10 percent slower, the framework's allowance. No tree exceeds 8,192, 2,048 or 8 triangles at its level in a pass, and the built counts are reported beside the budgets of 7,984, 8,080 and 1,540. This item uses at most 24 draw calls in a pass, one texture set and 0.5 ms for a season update.

16. **Milestone 5, edge case.** Keep the player at Grove and capture Grove and Grove Wide before and after. Release and reload the page holding `w-10306076` ten times. Expect one tree, one collider, the same variant and no growth in textures. Load all pages in key order and in reverse and expect the same IDs with no duplicate. Then replay four Victoria Park records on row 1353, one after another, with no height.

    | ID | Species | d | Height | Variant |
    |---|---|---|---|---|
    | `k-9b56ec36-5375-4cab-8721-be11a483337f` | Norway | 74 | 20.3333 | A |
    | `k-c3c9858b-8afd-4838-af20-cf5771f987a7` | Norway | 71 | 20.0208 | B |
    | `k-54edd0b3-3bd5-4bc6-a3e9-f8c43b3d509b` | Norway | 52 | 16.9545 | A |
    | `k-ed85b53e-a326-4aa4-99ff-c8f311259afa` | Colorado | 44 | 12.1429 | B |

    A replay through `bind` uses the variant of the ID and not that of the row. Restore and expect the first images.

## Out of scope

- **tree-framework** owns wind, breakage, detail selection, collision and shared templates.
- **city-tree-inventory** owns positions, names, status and near-duplicate trees.
- **seasonal-phenology** owns the yearly shift and all existing dates.
- **tree-white-spruce** owns white spruce. **tree-firs-junipers-and-specialty-conifers** owns Serbian, black and dwarf spruces and weeping garden forms.
- **private-and-woodlot-trees** owns spruces that are not in the two city inventories, including farm windbreaks and private front yards.
- **winter-trees** owns snow and ice, and **holiday-lights** and **christmas-trees** own decoration, sale and disposal.
- **fallen-branches-and-tree-litter** owns cones and needles after they leave the tree.
- **tree-pruning-and-utility-clearance** owns lifted skirts and cuts near wires.
- Spread of disease between trees, spraying, scent, climbing and planting new trees are not included.
