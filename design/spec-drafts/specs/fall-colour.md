# Autumn colour by species

## Summary

Every deciduous tree in Waterloo and Kitchener turns the colour its species really turns, at the time that species really turns in this region. Sugar maples go orange, scarlet and gold in mid-October, red maples go crimson a few days earlier, honey locusts go gold, and ginkgos go bright yellow at the end of the month. Oaks turn russet late and hold some dead leaves, and Norway maples, the commonest street tree in both cities, stay green into November. Colour starts on the outer and upper leaves and moves inward, and neighbouring trees of one species differ by up to four days, so a street never changes all at once. The same colour function drives near trees, distant trees and the fast-travel flight, and other items can query it.

## References

The web pages below were read on 24 December 2026. The two city inventory layers were not opened for this spec, and their addresses and edit dates come from the dependency specs. No video was watched.

- [Harvard Forest HF003, mean autumn dates by species](https://harvardforest1.fas.harvard.edu/data/p00/hf003/hf003-08-fall-mean-spp.csv), observations from 1991 to 2023 at 42.53 degrees north and 335 to 365 m. It gives a mean day of year for leaf colour and for leaf fall for each species. I averaged each species over all its years, which gives sugar maple 280.9 and 293.0, red maple 271.9 and 282.2, red oak 290.6 and 304.4, and beech 291.5 and 304.2. The other averages are in the Basis column of the refined dates. Hawthorn has 11 years, and trembling aspen 10 and 11. Take the order of species and the refined dates.
- [Archetti and others, PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0057373), 8 March 2013. It analyses the same forest from 1993 to 2010, observed every three to seven days. Red oak reaches half leaf fall 23 days after red maple on average. Take the spread between early and late species.
- [Ontario fall colours progression report](https://todoontario.com/ontario-fall-colours-progression-report/), updated 9 November 2026. It reports Kitchener and Waterloo fully changed, with yellow dominant and 70 to 80 percent of leaves down. Take the November state.
- [Ontario Fall, when leaves change](https://ontariofall.com/guides/when-do-leaves-change-in-ontario), 21 October 2026. Southern Ontario peaks from the middle to the end of October. Take the peak window.
- [Explore Waterloo, leaf-peeping spots](https://explorewaterloo.ca/2024/09/7-epic-spots-in-waterloo-region-for-leaf-peeping-season/), updated September 2026. It names mid-October as best and describes gold, red, burgundy and orange maples. Take the mixture of colours.
- [University of Maryland Extension, Norway maple](https://extension.umd.edu/resource/norway-maple), 3 November 2026. Norway maple turns yellow while sugar maple turns more orange. Take the difference between the two.
- [North Carolina State Extension, Acer saccharum](https://plants.ces.ncsu.edu/plants/acer-saccharum/), undated page. Sugar maple turns yellow, orange and red. Take the three sugar maple variants.
- [Waterloo tree inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026, and the [Kitchener street tree inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. The authoritative layer addresses are those pinned by [city-tree-inventory](city-tree-inventory.md). Take species and cultivar for 124,470 standing candidates, through the grouped file `tools/world/findings/spec-seasonal-phenology/groups.ndjson`.
- [Seasonal phenology](seasonal-phenology.md) and its built code in `src/things/seasonal-phenology/`. Take the calendar, the annual shift and every formula for K and D.
- [Tree framework](tree-framework.md), which has a spec and no code yet: `src/things/tree-framework` does not exist. Take clusters, seasonal channels, detail levels, parity rule and budgets.

The exact colours are chosen. The sources above name hues and do not publish measured values.

## Player experience

On 15 October the player walks along Sunshine Avenue in Westmount. A sugar maple on the right glows orange at its crown edge and gold inside. A red maple past it is crimson, with some of its leaves already gone. Across the road a Norway maple is still completely green, and a red oak beside it has rust-coloured tips over a green interior. A ginkgo farther along is still green. On 28 October the ginkgo is a clear yellow and the red maple is almost bare. On 10 November the Norway maples are yellow and the oaks are brown.

The player does nothing to cause this. There is no prompt, display, sound or grade.

A good version has these properties.

- The player can name common species from their colour and date.
- Colour moves through a crown from the outer and upper leaves inward, so a half-turned tree shows green inside orange.
- Two sugar maples side by side differ in hue and in how far they have turned.
- Green street maples stand beside bright ones in mid-October.

A bad version has any of these faults.

- Random orange trees appear in July or January, as they do in the current game.
- The entire city switches colour on one day.
- A crown fades evenly from green to orange through a flat brown.
- Every tree is orange, with no yellow, crimson, russet or green.
- A tree changes colour when the camera moves away, or the flight shows a green city in October.

## Behaviour and numbers

### Who decides the date

`seasonal-phenology` decides the date. It gives each species five annual dates. B and F are spring dates. C is the start of colour, P is full colour and E is the end of leaf fall. It shifts C, P and E by a whole number of days from -4 to +4, depending on how warm early September was. This item never computes that annual shift itself.

Write `ramp(a,b)` for `(position - a)/(b - a)` clamped to the range 0 to 1, where `position` is the phenology day position. Then K = ramp(C,P) is progress of colour and D = ramp(P,E) is progress of leaf fall.

Keep these existing dates. All are for a year with zero temperature departure.

| Species | C | P | E |
|---|---|---|---|
| Sugar maple, linden, basswood, hackberry, elm and every unrefined key | 1 October | 15 October | 20 November |
| Red and Freeman maple | 25 September | 10 October | 31 October |
| Honey locust | 24 September | 8 October | 30 October |
| Black walnut | 20 September | 4 October | 25 October |
| Oaks and beeches, which keep 20 percent of leaves | 10 October | 25 October | 26 November |
| Tamarack, larches, dawn redwood | 12 October | 26 October | 12 November |
| Ornamental pear | 15 October | 1 November | 24 November |
| Ginkgo | 16 October | 28 October | 30 October |
| Norway maple, all cultivars | 5 November | 12 November | 27 November |

### Refined dates

Forty species keys now inherit the generic row although better evidence exists. The existing midpoint between C and P matches the Harvard mean colour day within one day for sugar maple (281 against 280.9), red oak (290.5 against 290.6) and beech (290.5 against 291.5). The existing midpoint between P and E is later than the Harvard mean leaf-fall day by 13.0 days for sugar maple, 11.3 for red maple, 9.6 for red oak and 9.8 for beech. The mean of those four is 10.9, so use 11.

The C to P midpoint equals the Harvard colour day and the P to E midpoint equals the Harvard leaf-fall day plus 11. C to P is 14 or 15 days, as in the existing rows. Rounded to whole dates this gives the first eight rows. The last three rows have no measured source and are chosen.

| Refined keys | C | P | E | Basis |
|---|---|---|---|---|
| `ash`, `green-ash`, `black-ash`, `blue-ash`, `european-ash`, `white-ash`, `autumn-purple` | 23 September | 7 October | 5 November | White ash, 273.2 and 283.5 |
| `yellow-birch`, `river-birch` | 24 September | 8 October | 3 November | Yellow birch, 274.2 and 283.3 |
| `birch`, `paper-birch`, `european-white-birch`, `weeping-birch` | 27 September | 11 October | 4 November | Paper birch, 276.8 and 285.1 |
| `black-cherry` | 4 October | 18 October | 10 November | Black cherry, 284.5 and 291.5 |
| `trembling-aspen`, `bigtooth-aspen` | 11 October | 25 October | 20 November | Trembling aspen, 291.1 and 300.3 |
| `black-gum` | 23 September | 8 October | 4 November | Black gum, 273.7 and 283.6 |
| `serviceberry`, `autumn-brilliance`, `canada-serviceberry`, `downy-serviceberry`, `smooth-serviceberry` | 26 September | 10 October | 4 November | Serviceberry, 275.7 and 284.4 |
| `hawthorn`, `crimson-cloud`, `morden-hawthorn`, `thornless-cockspur-hawthorn`, `winter-king` | 25 September | 9 October | 31 October | Hawthorn, 274.7 and 281.8 |
| `willow`, `black-willow`, `crack-willow`, `weeping-willow`, `white-willow`, `shrub-willow` | 20 October | 5 November | 26 November | Chosen, because willows are among the last street and shoreline trees to turn |
| `siberian-elm`, `london-plane`, `bloodgood`, `exclamation`, `american-sycamore` | 15 October | 1 November | 28 November | Chosen, because these hold leaves later than native elms |
| `katsura`, `hannas-heart` | 22 September | 6 October | 28 October | Chosen, because katsura turns with the earliest maples |

For example, white ash has (266 + 280)/2 = 273 and (280 + 309)/2 = 294.5 = 283.5 + 11. The 40 keys cover 10,092 of the 124,470 inventory trees.

White oak is a known difference. Harvard gives colour day 281.3, nine days before the shared oak row. Keep the oak row, because the wishlist asks for late oaks.

### Differences between trees

Give each tree a fixed offset in days, delta = 4 x (r1 + r2 - 1). This is a triangular distribution from -4 to +4 with mean 0, chosen. Half of the trees are within 1.2 days of the mean, and one in four is more than 2 days from it.

Compute every random value from this UTF-8 string hash. Start with the unsigned 32-bit FNV-1a hash (offset basis 0x811c9dc5, prime 0x01000193). Then apply `v ^= v>>>16; v *= 0x85ebca6b; v ^= v>>>13; v *= 0xc2b2ae35; v ^= v>>>16`, each product modulo 2^32. Join strings with a null byte.

- `fall-colour`, `offset`, tree ID gives v. Set r1 = (v AND 65535)/65535 and r2 = (v >>> 16)/65535.
- `fall-colour`, `variant`, tree ID gives a value divided by 2^32, which selects the colour variant by cumulative weight in table order.
- `fall-colour`, `order`, tree ID modulo 8 selects one of eight turning orders.
- `fall-colour`, `species`, tree ID divided by 2^32 selects a species only for a tree with no known species.

For tree `w-10305528`, the sugar maple in Waterloo Park, these give delta 3.222889 days, variant draw 0.287795 and order 3.

The tree uses C + delta, P + delta and E + delta for its own K and D. The whole-city mean date does not move. The offset never applies to spring dates.

At the extremes, a Norway maple with delta -4 in a zero-departure year starts at C on 1 November at day position 0.5, so no Norway maple shows colour in October. Daylight saving time ends on that date in 2026, so the local day has 25 hours and position 0.5 falls at 11:30 EST, not at noon. In the game's own 2026 season the annual shift is +1, so the first starts on 2 November. That shift comes from the installed `temperature-and-comfort` anchors, whose mean September departure for 2026 is 16/28 = 0.571, and floor(2 x 0.571 + 0.5) = 1. In the coldest possible September the annual shift is -4 and the first Norway maple starts on 28 October. Accept that. The latest leaf fall is London plane at 28 November + 8 = 6 December. The earliest colour is black walnut at 20 September - 8 = 12 September.

### How colour moves through a crown

The tree framework builds each crown from N clusters, with N = 288 for the shared broadleaf templates and 768 for needle templates. Give every cluster a rank from 0 to N - 1 and set u = (rank + 0.5)/N. Low u turns first.

Compute the rank by sorting clusters by this score, lowest first, with ties broken by cluster index.

`score = 0.60 x (1 - e) + 0.25 x limb + 0.15 x leaf`

- e is exposure, `0.5 x height + 0.5 x radius`. Height is the cluster's height between the lowest and highest cluster of that variant, from 0 to 1. Radius is its horizontal distance from the stem divided by the largest such distance.
- limb is a hash in the range 0 to 1 of variant key, order index 0 to 7 and primary limb path. It makes some whole limbs turn early.
- leaf is a hash in the range 0 to 1 of variant key, order index and cluster index.

The weights are chosen. Compute eight orders for each tree variant when it loads, never one for each tree.

Turn progress of a cluster is `t(u,K) = clamp(2 x (x(K) - u), 0, 1)`, where x(K) is

- the square root of K for K up to 0.25,
- K + 0.25 for K from 0.25 to 0.75,
- 1.5 - the square root of (1 - K) for K from 0.75 to 1.

At K = 0 every cluster has t = 0. At K = 1 every cluster has t = 1. The mean of t over a crown equals K, so the crown agrees with the calendar's coloured share. For 288 and 768 clusters the largest error of that mean is 0.000003.

Ageing of a turned cluster is `a(u,D) = clamp(2 x (x(D) - u), 0, 1)`.

### Colour of one cluster

Do all mixing in linear light, then let the renderer convert. `mix(A,B,f)` is A + f x (B - A).

1. Peak colour is `mix(outer, inner, u)`, so the outer crown is richer than the shaded interior.
2. If t is below 0.5, the colour is `mix(summer, turning, 2t)`. Otherwise it is `mix(turning, peak, 2t - 1)`.
3. A living leaf then becomes `mix(colour, aged, 0.7 x a)`. The 0.7 is chosen so that attached leaves fade without all turning brown.
4. A retained dead leaf uses the aged colour alone, in every month.
5. Multiply by `1 + 0.16 x t x (j - 0.5)`, where j is the cluster's leaf hash. This is at most 8 percent lighter or darker, chosen to separate clusters, and is zero in summer.
6. Clamp each channel to the range 0 to 1. The framework's 1.18 underside multiplier, frost, wetness and light come after this and apply once.

The turning colour prevents a green to red mixture from passing through grey-brown.

### Palette

Summer is the species profile's own leaf colour, or #759856 from the framework if it has none. Three rows override it because their leaves are not green. Colours are sRGB surface colours before lighting. All are chosen from the hues named in the references and in the species entries of the nature wishlist. In the variants column each entry gives weight, outer colour and inner colour.

| Group | Turning | Variants | Aged |
|---|---|---|---|
| sugar-maple | #b3a33c | 35 scarlet #c9401c #e0922e; 45 orange #dd6a1f #e6b03a; 20 gold #e3a52f #e8c655 | #8f5a34 |
| black-maple | #aca640 | 100 #e0ae30 #e5c452 | #8d6a38 |
| red-maple | #8f6a38 | 70 crimson #a81c22 #c4452a; 20 orange-red #cf4a20 #dd8a32; 10 yellow #dcae3c #e2c45c | #6f3a2c |
| freeman-maple | #9c7838 | 60 #c8351f #dc7a2c; 40 #dc7426 #e3a83e | #7f4a30 |
| silver-maple | #a9b050 | 80 #d9c354 #dfd07a; 20 #d9983e #ddc060 | #96804a |
| norway-maple | #a7a844 | 80 #dcb732 #dfc659; 20 #d99a2e #dcbc48 | #8a6a3a |
| purple-norway | #5a3428 | 60 #7a3a26 #6a3a2c; 40 #97532a #7a4a2e | #5a3a2a |
| hybrid-maple | #9a7a38 | 60 #d0562a #dd9438; 40 #b83826 #d07030 | #80503a |
| small-red-maple | #97683a | 70 #b8281f #cf5a2a; 30 #d8742a #dfa040 | #74402e |
| yellow-maple | #a6a748 | 100 #cdb140 #d3bf62 | #8c7440 |
| ginkgo | #b9bd45 | 100 #f0cc2c #f2d64e | #c9a645 |
| honey-locust | #a9ad45 | 100 #dfae2c #e6c44e | #a5843e |
| red-oak | #8a7a3c | 55 #8e3a24 #a5602f; 45 #a0552a #ab7a3c | #7a5233 |
| white-oak | #8c8444 | 60 #a8743a #b08c48; 40 #96583a #a67c44 | #80603e |
| beech | #a09a48 | 100 #c48a38 #d0a850 | #b08a5c |
| linden | #a8ab48 | 100 #d2b440 #d8c464 | #94794a |
| ash | #a8a744 | 100 #d8b23a #dcc25a | #8c7040 |
| white-ash | #94803f | 55 purple #6e2f3f #b5703a; 45 gold #cf9a36 #d9b850 | #80603a |
| birch | #b0b048 | 100 #e2bc36 #e6cc5c | #a08348 |
| poplar | #adb048 | 85 #e4b830 #e6c852; 15 #dd9430 #e2b848 | #8a7040 |
| elm | #9fa048 | 100 #c9a83c #cfb85a | #8a6e42 |
| hackberry | #a4a84e | 100 #cdbb50 #d2c46e | #948050 |
| tree-lilac | #8e9c50 | 100 #aeac50 #a8ac5a | #82764a |
| serviceberry | #a07c3a | 65 #cf5a28 #dc8f38; 35 #b23a2a #cf7434 | #7e4a30 |
| pear | #7a5a38 | 65 #7e2430 #a04430; 35 #b04a28 #c67e34 | #5c3028 |
| cherry | #a8923e | 60 #d88e34 #deb04a; 40 #c4522e #d8903c | #845838 |
| purple-cherry | #6a3a30 | 100 #8a3a2c #7e4030 | #5e3a2e |
| crabapple | #a29a46 | 65 #cfa63c #d5b858; 35 #c4683a #d09a48 | #866440 |
| larch | #aab04a | 100 #dca832 #e0b84c | #b08440 |
| dawn-redwood | #a0884a | 100 #b8662e #c48440 | #8e5634 |
| yellow-pinnate | #aeb04a | 100 #dab83a #dec860 | #98804a |
| tulip-tree | #aeb048 | 100 #ddb636 #e1c658 | #92703e |
| scarlet | #8e5a34 | 70 #b41e20 #cc4a28; 30 #7a2a3a #a83c34 | #6a3230 |
| dogwood | #83583c | 100 #8c2f38 #a45240 | #683c34 |
| mountain-ash | #a08a3e | 60 #d4742c #dc9c40; 40 #cfa238 #d6b654 | #86583a |
| katsura | #b0a24a | 100 #e2a044 #e6b860 | #a07848 |
| willow | #a2ac50 | 100 #c9bc4c #cfc66a | #958a54 |
| plane | #9c9448 | 100 #b89644 #bca458 | #8c6c42 |
| buckeye | #a0883c | 100 #c4823a #cc9e4c | #7c5434 |
| green-holder | #80904e | 100 #98984c #929850 | #787048 |
| generic | #a7a545 | 60 #d6b03c #dac25c; 40 #cf8a38 #d8ac4a | #8c6a40 |

Summer overrides, all chosen, are #4a2a30 for `crimson-king`, `royal-red`, `purple-norway-maple`, `shubert`, `purpleleaf-sand-cherry` and `cherry-plum`, #55502e for `schwedleri` and #a9b440 for `sunburst`.

Cultivars change only the variant weights, in the order listed in the group row.

| Key | Weights |
|---|---|
| `green-mountain` | 20, 55, 25 |
| `legacy` | 55, 45, 0 |
| `bonfire` | 50, 50, 0 |
| `fall-fiesta` | 25, 65, 10 |
| `red-sunset`, `october-glory`, `armstrong-red`, `bowhall`, `columnar-red-maple` | 100, 0, 0 |
| `autumn-blaze` | 100, 0 |
| `armstrong-freeman` | 0, 100 |
| `autumn-purple` | 100, 0 |
| `scarlet-oak`, `pin-oak`, `shumard-oak` | 100, 0 |

Skip a weight of 0 during selection. A draw exactly on a boundary takes the next variant. For the sugar maple `w-10305528`, 0.287795 is below 0.35, so it is scarlet.

### Which key belongs to which group

Each of the 256 deciduous keys now in `seasonal-phenology` belongs to exactly one of these 41 groups. A group whose own name is a key contains it.

- sugar-maple also has columnar-sugar-maple, apollo, endowment, green-mountain, legacy, bonfire, fall-fiesta.
- black-maple also has greencolumn.
- red-maple also has armstrong-red, bowhall, columnar-red-maple, october-glory, red-sunset.
- freeman-maple also has autumn-blaze, armstrong-freeman.
- silver-maple also has soft-maple.
- norway-maple also has columnar-norway-maple, columnare, emerald-queen, globe-norway-maple.
- purple-norway has purple-norway-maple, crimson-king, royal-red, schwedleri.
- hybrid-maple has crimson-sunset, norwegian-sunset, pacific-sunset.
- small-red-maple has amur-maple, flame, japanese-maple, paperbark-maple, tatarian-maple, rugged-charm.
- yellow-maple has maple, manitoba-maple, hedge-maple, sycamore-maple, esk-sunset, state-street-maple.
- ginkgo also has columnar-ginkgo, princeton-sentry, autumn-gold.
- honey-locust also has imperial, shademaster, skyline, street-keeper, prairie-silk, sunburst.
- red-oak also has black-oak, northern-pin-oak, pin-oak, scarlet-oak, shumard-oak.
- white-oak also has oak, bur-oak, swamp-white-oak, chinkapin-oak, english-oak, columnar-english-oak, shingle-oak.
- beech also has american-beech, european-beech, weeping-beech.
- linden also has corinthian, glenleven, greenspire, basswood, boulevard-basswood, redmond.
- ash also has green-ash, black-ash, blue-ash, european-ash. white-ash also has autumn-purple.
- birch also has paper-birch, european-white-birch, weeping-birch, yellow-birch, river-birch.
- poplar also has trembling-aspen, bigtooth-aspen, balsam-poplar, black-poplar, lombardy-poplar, white-poplar, cottonwood.
- elm also has american-elm, princeton-elm, valley-forge, accolade, chinese-elm, frontier, homestead, northern-empress, pioneer, triumph, siberian-elm, slippery-elm, zelkova, wireless.
- hackberry also has columnar-hackberry, ironwood, american-hornbeam, european-hornbeam, pyramidal-hornbeam, turkish-hazel, hop-tree, hardy-rubber-tree, amur-corktree.
- tree-lilac also has ivory-silk.
- serviceberry also has autumn-brilliance, canada-serviceberry, downy-serviceberry, smooth-serviceberry.
- pear has ornamental-pear, capital, chanticleer, redspire, unspecified-pear, common-pear.
- cherry also has black-cherry, pin-cherry, sweet-cherry, japanese-cherry, kwanzan, chokecherry, plum, american-plum, canadian-plum.
- purple-cherry has shubert, purpleleaf-sand-cherry, cherry-plum.
- crabapple also has harvest-gold, prairifire, paradise-apple, hawthorn, crimson-cloud, morden-hawthorn, thornless-cockspur-hawthorn, winter-king.
- larch also has tamarack, european-larch. dawn-redwood stands alone.
- yellow-pinnate has black-walnut, butternut, english-walnut, hickory, bitternut-hickory, shagbark-hickory, shellbark-hickory, kentucky-coffeetree, espresso, amur-maackia, japanese-pagoda-tree, yellowwood, golden-raintree, tree-of-heaven.
- tulip-tree also has columnar-tulip-tree, catalpa, magnolia, cucumbertree, redbud, mulberry, red-mulberry, white-mulberry, pawpaw, osage-orange, white-shield.
- scarlet has black-gum, staghorn-sumac, smooth-sumac, sumac, sweetgum, burning-bush, sassafras, persian-ironwood.
- dogwood also has flowering-dogwood, grey-dogwood, kousa-dogwood, pagoda-dogwood, red-osier-dogwood, nannyberry.
- mountain-ash also has american-mountain-ash, european-mountain-ash, columnar-european-mountain-ash, fastigiata-mountain-ash, oakleaf-mountain-ash, showy-mountain-ash.
- katsura also has hannas-heart.
- willow also has black-willow, crack-willow, weeping-willow, white-willow, shrub-willow.
- plane has london-plane, bloodgood, exclamation, american-sycamore.
- buckeye has horse-chestnut, red-horse-chestnut, ohio-buckeye, yellow-buckeye, american-chestnut, chinese-chestnut.
- green-holder has black-locust, european-alder, speckled-alder, alder, buckthorn, common-buckthorn, glossy-buckthorn, russian-olive, common-lilac, lilac, privet.
- generic has deciduous, shrub, fringetree, silverbell, seven-son-flower, witch-hazel, forsythia, ninebark, spirea, hydrangea, rose-of-sharon, potentilla, barberry.

A deciduous key registered later and missing from the list uses generic. Report it by name in the coverage query.

### Trees with no known species

The current map stores only a broad type for its trees. When `identify` returns evidence `type` or `default` and the form is deciduous, draw a palette key by tree ID from this mix. The weights follow the largest inventory groups, whose shares of their combined 79,809 trees round to these numbers, with walnut reduced from 4 to 3 so that the sum is 100.

norway-maple 22, linden 13, sugar-maple 11, honey-locust 10, hackberry 8, red-maple 6, oak 6, purple-norway-maple 5, silver-maple 5, red-oak 4, elm 4, freeman-maple 3, black-walnut 3.

This rule also covers inventory rows whose name is blank or unusable. In the grouped file `identify` returns `default` for 3,360 of the 124,470 trees, and all of them resolve to the key `deciduous`. Rows with evidence `inventory`, `latin` or `common` keep their own key, even when that key is `deciduous`.

The drawn key decides only autumn dates and colour. Keep the framework's summer colour, including for the purple entry. Mark the tree `inferred`. Never write the drawn key back as its species. Once an inventory item supplies a species, it replaces the draw at the next publication.

### Leaf coverage

From 1 September 00:00 to 1 January 00:00 Toronto time, publish leaf coverage 1 - D and retained dead fraction h, using the tree's own offset. The framework applies the dead fraction to clusters already shed, so the visible total is (1 - D) + hD. This equals the phenology formula for total cover. D stays 0 until P, so no tree sheds before it has fully turned. No tree drops green leaves.

The framework chooses which clusters fall by its own hash order, not by the turning order in this spec. Mean crown colour, here and in the checks, is therefore the mean over all N clusters of the variant, whether or not each is still attached.

### Update rate

Round the phenology position down to a step of 1/288 day before computing K and D. That is five game minutes on an ordinary day and 5.2 minutes on the 25-hour day when daylight saving time ends. Every camera and detail level reads the same rounded value. Phenology publishes a new snapshot whenever its instant changes, so ignore a snapshot whose rounded position, year and autumn shift are all unchanged. The fastest turning is the Norway maple, in 7 days. K moves by 1/(7 x 288) = 0.000496 in a step, so x moves by at most the square root of that, 0.0223, and t by 0.0446, less than one twentieth of the way to full colour. The fastest leaf fall is the ginkgo, in 2 days. D moves by 1/(2 x 288) = 0.00174 in a step, which drops 0.5 of its 288 clusters and moves a by at most 0.0833.

## States and edge cases

A tree has five autumn states. It is summer while K = 0, turning while K is between 0 and 1, peak while K = 1 and D = 0, shedding while D is between 0 and 1, and finished when D = 1. All are computed directly from the date, so jumping, sleeping, loading a save or travelling gives the same result as waiting.

**Time jumps.** Apply a jump to every visible tree in the same published frame, without animation or replayed leaf fall.

**New year.** On 1 January the calendar uses the new year's dates, so K = D = 0 and spring growth G = 0. A maple has cover 0 on both sides of midnight, and an oak has 0.2 on both sides. This is why coverage is handed back at that moment. Keep publishing the retained dead fraction and its aged colour for oaks and beeches until 9 June, when growth is complete at the latest annual shift (4 June + 4 days). When winter-trees is installed, it decides the dead fraction from 1 January and calls `agedColour` for its colour. Neither winter-trees nor fallen-leaves is built today.

**Evergreens.** K is 0 in the calendar for evergreen forms. Publish nothing for them. Larches and dawn redwood are deciduous.

**Damage and removal.** Ranks are fixed for the variant. Cutting a limb removes its clusters and leaves the colour and rank of the rest unchanged. A removed tree is released. A replacement has a new ID and therefore new draws. A dead standing tree gets no leaves and no colour.

**Young trees.** Use the same rules. A small crown has the same number of clusters.

**Weather and time of day.** Rain, frost, snow and sun change the lighting and surface through the material library. They never change K, D or a draw. If fallen-leaves later removes leaves early in high wind, it publishes its own coverage through `setSeason`, and the framework must apply the lower of the two values. The framework spec has no such rule yet, so fallen-leaves owns adding it.

**Annual shift changes.** If the temperature item changes the September reading, phenology publishes a new snapshot at the same instant. Recompute everything from it.

**Load failure.** The feature host has no fallback for one failed feature. In `src/things/feature-modules/index.ts`, an error thrown by any `setup` stops every feature and the map, an unknown name in `requires` does the same, and an error thrown by `update` releases that feature and everything depending on it. This item must therefore catch the failures below itself. Phenology swallows listener errors without a report, so this item's listener reports its own.

- If the refined dates cannot be registered, use the base keys, report `fall-colour: base calendar` once and continue.
- If an order table fails for one variant, use cluster index order for that variant and report its key.
- If the framework reports that the cluster colour program did not link, tint each whole crown with its mean colour through the whole-crown colour channel and report `fall-colour: crown tint` once. A link failure in three.js does not throw, so the framework must check the program's link status during its warm draw, as `src/things/room-plates/render.ts` does, and call the source's `failed` function.

The game keeps running in these three cases. If a required feature fails to start, the host stops and this item has no fallback.

**Stop and restart.** On stop, withdraw the leaf colour source, all channel publications and the registered dates, and free both textures. The framework then returns to its own species tracks. The host can only stop and start all features together, so keep a generation inside this item's service that the loopback `restart` control can replace on its own. A restart creates a new generation. Discard any result carrying an older generation. A stopped handle throws `AbortError`, as phenology does.

**Persistence.** Save nothing. Tree ID and date reproduce the state after a reload.

**Contact.** This item adds no collision.

## Interfaces

Put all code in `src/things/fall-colour/`, with the palette, groups and refined dates in `palette.ts`, the formulas in `curve.ts`, the service in `index.ts` and the feature entry in `thing.ts`. Put tests and the coverage query in `tools/things/fall-colour/`. This item needs no Blender source or GLB.

### What it uses

**From seasonal-phenology.** Use `service.current()`, `at`, `plant`, `profile`, `keys`, `identify`, `register` and `subscribe`. Read `dates.C`, `dates.P`, `dates.E` and `h` from one `plant(key, snapshot)` call for each distinct key, then compute each tree from those knots. Do not call `at` or `plant` for each tree, because historical queries keep only one cached sample.

`keys()` returns every profile, 368 today, including evergreens, turf and crops. After this item registers, it also returns the 40 refined keys. To list the 256 deciduous keys, keep those whose `profile(key).form` is `deciduous` and whose name does not start with `fall-colour/`.

Register the refined dates in one call with owner `fall-colour`, before calling `subscribe`, because `register` publishes a new snapshot to every listener at once. Three rules of the existing code matter, confirmed by running it in Node.

- The record key must differ from its base. A record `ash` with base `ash` resolves to itself and throws `missing or cyclic base`. Use key `autumn-ash` with base `ash`, which becomes `fall-colour/autumn-ash`.
- Give each record its own `name`, such as `fall-colour ash`. An inherited name becomes a duplicate alias and makes the original lookup fail.
- Supply no aliases. A record replaces the whole `provenance` object, and all five of its fields must be filled, so copy `growth`, `flowers` and `release` from the base profile and set `colour` and `shedding` to this spec.

With those rules all 40 records register, and `identify` returns the same answer as before for all 256 deciduous keys and all 438 inventory name pairs. Other items must reach the refined dates through `calendarKey`.

**From tree-framework.** Nothing here can be shown without it. This item's milestones 1 and 2 need framework milestone 2, which delivers `setSeason`, cutting and channel pins. Milestone 3 needs framework milestone 3, which delivers reduced levels, impostors and the flight. Use `tree`, `within`, `setSeason(id, revision, channels)` and its change receipts, with revisions counted for owner `fall-colour`.

The framework spec leaves three gaps. If the built framework still has them, add the hook in `src/things/tree-framework/` in the milestone named here.

1. **Milestone 1, whole-crown colour.** The framework's `tint` channel is a number from 0 to 1 toward its own fixed autumn colour, so it cannot carry a crimson or a gold. Add a channel `colour`, three linear numbers from 0 to 1, that replaces the leaf colour of every cluster before the underside multiplier.
2. **Milestone 1, withdrawal.** Its spec does not say how an owner gives a channel back. A channel set to `null` withdraws that owner's value, and the species track applies again.
3. **Milestone 2, cluster colour.** Add `registerLeafColour(owner, source)`, returning a disposer. The source supplies a shader function from cluster index, tree slot and variant to a linear colour, its textures, a CPU version of the same function and a `failed` function. The framework calls the shader function before the underside multiplier in every pass and detail level. Only one source may be registered. A second registration throws.

Until milestone 2, publish the mean crown colour through `colour` and leave coverage alone. In that interval the framework's fallback sheds every broadleaf crown between 21 October and 10 November, so Norway maples stand bare too early in live play. Milestone 2 ends that.

**From city-tree-inventory and private-and-woodlot-trees.** Use the stable ID, `speciesKey` and `cultivarKey` of each standing row. Neither is built today. While neither is installed, use the framework's legacy row identity and the mix for unknown species.

**From feature-modules, game-clock, environment-state and capture-harness.** Use the existing host, dates and capture registration. Declare `requires` as a getter that lists `feature-modules`, `game-clock`, `environment-state`, `seasonal-phenology` and `tree-framework`, and adds each of the two inventories only when it is in `catalogue()`. Copy the `installed` test in `src/things/seasonal-phenology/thing.ts`. Listing an item that is not installed stops the whole game at startup.

### What it provides

`ctx.get('fall-colour')` returns these functions.

| Function | Result |
|---|---|
| `calendarKey(key)` | The refined key, or the same key |
| `keyFor(treeId)` | `{key, calendarKey, inferred}`. This and every function below that takes a tree ID throws `RangeError` for an unknown ID |
| `offset(treeId)` | Offset in days |
| `state(treeId, instant?)` | `{K, D, coverage, dead, state, variant, meanColour, revision}` |
| `clusterColour(treeId, cluster, instant?)` | Linear colour of one cluster |
| `release(treeId, from, through)` | Fraction of the crown that fell and its mean linear colour |
| `agedColour(key)` | Linear colour of dead leaves |
| `paletteFor(key)` | Frozen palette row, for reviews and species authors |
| `subscribe(owner, fn)` | Called once after each published revision |

`release` evaluates the phenology leaf amount hG + (1 - h)D at both instants. It uses the tree offset for D and adds whole years exactly as `between` does. Reversed instants throw.

A listener that throws is caught and reported once by owner, and the other listeners still run. A second subscription by the same owner throws.

The hooks serve these items. None is built today or lists this item as a dependency, so each hook is an offer.

- **fallen-leaves** uses `release` and `calendarKey`, so leaves reach the ground on the day and in the colour they left the tree.
- **winter-trees** uses `agedColour` and `state`.
- **spring-bloom-sequence** owns blossom and spring coverage. The periods do not overlap, since this item publishes coverage only from 1 September to 1 January.
- **The 43 species items** may call `registerPalette(owner, rows)` with a more specific palette for their keys. It returns a disposer, rejects a duplicate key and never changes dates. A species palette outranks this table. Dates still come from phenology.
- **Waterloo-park-plantings, victoria-park-plantings, woodlots-and-understory, kitchener-woodlots-and-wetlands, cemetery-trees-and-grounds and young-planted-trees** need only place trees with a species key.
- **Hedges, vines and shrubs** drawn outside the tree framework can call `paletteFor`, and `calendarKey` for their dates. `state` accepts only tree IDs.

Autumn coverage comes from this item, then from the framework's species track.

### Existing code

Keep `seasonal-phenology`, its dates and its tests unchanged. Today a line in `src/trees.ts` picks `autumn` for a random 4.8 percent of crowns in every month. Tree-framework plans to stop using it for bound trees. This item removes the `autumn` array and that branch in milestone 4, for unbound `Woods` too, which then use `greens`. The line makes one random draw to choose the array and a second to choose the entry, and conifer rows (type 2) make only the second. Keep exactly those draws, so later trees do not change position or size. No test under `tests/` names `autumn` or checks a `Woods` colour, but `tests/hazel-trees.test.mjs`, `tests/tree-survey.mjs`, `tests/trees.test.mjs`, `tests/streets-trees.test.mjs` and `tests/wind-field.test.mjs` build `Woods` or its meshes and must still pass.

`src/aerial.ts` paints flight trees as spheres in 0x537540 and 0x627e46, so the flight ignores the season. Tree-framework deletes those. Do not recolour them here. `src/main.ts` needs one import and one getter, `get fallColourQA()`, beside `phenologyQA` in the `walk` object.

`src/things/surface-weather-layer/film.ts` already has an optional `foliage` number on each crown, which decides how much rain the crown keeps off the ground. `Woods` never sets it, so a bare tree shelters like a full one. Tree-framework replaces those crown rows, so it must set `foliage` to the total cover it draws. The fallback tints #d96d23 and #d99d2f in tree-framework remain for a game without this item.

### Test control

None of this exists today. Milestone 1 delivers all of it. On loopback with QA enabled, provide `walk.fallColourQA` with these functions, behind the same two tests that `phenologyQA` uses.

- `assign(row or id, key or null, drawId?)` forces a species key, and with `drawId` takes the tree's draws from that ID instead of its own.
- `resolve({id, type, speciesKey?, cultivarKey?, latin?, common?})` returns what `keyFor` and `offset` would return for a tree that is not on the map.
- `offset(id, days or null)`, `variant(id, index or null)` and `order(id, index or null)` force each draw.
- `at(instant or null)` pins the date used by this item without moving the game clock or sun. The framework's own track still reads the game clock, so while a date is pinned publish coverage and dead fraction for every date of the year, taking total cover from phenology's `cover` at the pinned date. This starts in milestone 2. Without it, a pinned January would show the leaves of the clock's October.
- `bypass(true or false)` replaces cluster colour by the mean crown tint and leaves coverage unchanged.
- `fail('calendar' | 'order' | 'shader')` makes the next start fail at that stage.
- `restart()` stops this item's generation and starts a new one without touching the host, and resolves after its first publication. `stop()` does the first half only.
- `hold()` makes the next start wait before its order tables are published and returns the function that lets them through.
- `published(after)` resolves when a revision greater than `after` has been published, and rejects after 10 seconds, chosen.
- `timer(clock or null)` sets the clock function read by this item's cost counters. The capture harness replaces `performance.now`, so counters read zero there without it.
- `observe(id)` returns the rounded position, K, D, numbers of started, fully turned and drawn clusters, mean colour, key, variant, revision and the cost counters in milliseconds.

Register the capture adapter `fall-colour` when `'__take' in window`, as phenology does. Its `prepare` takes an optional list of assignments and forced draws. The harness prepares fixtures in alphabetical order, so this adapter runs before those of `seasonal-phenology` and `tree-framework`. It must store its settings and apply them when trees and dates arrive. Its `ready('ready')` resolves after the first complete publication that follows both of those fixtures, which serves the wait name `fall-colour/ready`. The harness awaits that name once, before the first picture, and cannot script service calls, so later steps use a driver and `published`. Report each revision in the `events` of `observe`.

## Coverage

This item places no trees. It colours every deciduous tree that another item places, across both cities. The existing `identify` function resolves the inventory's 438 name pairs, 124,470 standing candidates, to 114,922 deciduous and 9,548 others.

| Group | Waterloo | Kitchener | Total |
|---|---|---|---|
| norway-maple | 5,897 | 11,894 | 17,791 |
| linden | 3,432 | 7,072 | 10,504 |
| sugar-maple | 3,960 | 4,984 | 8,944 |
| honey-locust | 3,590 | 4,190 | 7,780 |
| hackberry | 3,428 | 2,916 | 6,344 |
| tree-lilac | 1,281 | 4,028 | 5,309 |
| serviceberry | 2,172 | 2,449 | 4,621 |
| white-oak | 1,697 | 2,798 | 4,495 |
| red-maple | 3,457 | 951 | 4,408 |
| purple-norway | 0 | 4,053 | 4,053 |
| generic | 226 | 3,657 | 3,883 |
| silver-maple | 460 | 3,380 | 3,840 |
| red-oak | 944 | 2,207 | 3,151 |
| yellow-pinnate | 1,889 | 1,221 | 3,110 |
| elm | 1,276 | 1,728 | 3,004 |
| plane | 847 | 1,641 | 2,488 |
| tulip-tree | 1,268 | 1,181 | 2,449 |
| pear | 1,003 | 1,430 | 2,433 |
| freeman-maple | 701 | 1,684 | 2,385 |
| ginkgo | 958 | 1,349 | 2,307 |

The other 21 groups hold the remaining 11,623 trees. These totals are counted before the draw for unknown species, so `generic` includes the 3,360 trees that use the mix.

The citywide result at noon in a zero-departure year, including the mix and the spread of tree offsets, is below. Every tree counts equally.

| Date | Coloured or dead leaf | Green leaf | Leaves still up |
|---|---|---|---|
| 1 October | 11.0% | 89.0% | 100.0% |
| 8 October | 40.3% | 59.3% | 99.6% |
| 15 October | 60.0% | 33.8% | 93.9% |
| 16 October, the peak | 60.4% | 31.8% | 92.2% |
| 28 October | 44.5% | 21.1% | 65.6% |
| 10 November | 34.0% | 5.9% | 39.9% |
| 20 November | 13.8% | 0.0% | 13.8% |

The peak on 16 October agrees with the regional sources that name mid-October. In the game's own 2026 season it falls on 17 October. The green third on 15 October is mostly Norway maple. On 10 November 60.1 percent of leaves are down, against 70 to 80 percent reported on 9 November 2026. Keep this difference, which comes mostly from the dependency's Norway maple dates.

The ground grid spans 1,824 m each way from the origin. Its 16,206 surveyed trees lie between x -1,360 and 1,498 and z -1,278 and 1,330, and the framework binds 16,190. Within 150 m there are 594 at the Waterloo Park pose and 214 at the Westmount pose used below. Victoria Park, near (3641, 2611), and Homer Watson Park, near (8537, 6833), have no ground yet. Once city-tree-inventory is built, their trees resolve as detached records. They appear when their ground and planting items arrive.

## Art direction

This item supplies surface colour and coverage only.

From 5 m, a crown shows distinct clusters, and the framework's underside multiplier gives a pale flash in wind. From 30 m, a turning tree reads as patches of colour on whole limbs over a green interior. From the flight, the city reads as separate green, gold, orange and dark red crowns. Crimson King and the red Norway maples stay dark, and never become orange street trees.

Use the vegetation family of [material-library](material-library.md) with its existing roughness, normal and leaf cutout. Do not add gloss, glow, bloom or a colour filter. Colour must hold up under overcast light without raising exposure.

At distance, generate merged sprays and impostors from the colours of the clusters they represent. Include the rounded position, palette revision and tree slot in the impostor cache key.

The budgets are chosen or calculated from sizes. None has been timed or measured. Before milestone 3 tunes anything, measure one step, one jump and one settled draw on Ralph with cluster colour bypassed and on.

- **Triangles.** 0 added, for all 16,190 bound trees.
- **Draw calls.** 0 added in every pass. Colour must not split a framework batch.
- **Order textures.** One 16-bit rank for each cluster and order, stored as uncompressed RG8. A broadleaf variant takes 8 x 288 x 2 = 4,608 bytes and a needle variant 8 x 768 x 2 = 12,288 bytes. The four shared broadleaf templates take 18,432 bytes. If all 43 species items supply two needle-sized variants the total is 43 x 2 x 12,288 = 1,056,768 bytes. The limit is 1.10 MB.
- **Palette texture.** 256 by 32 texels in RGBA16F, uncompressed, is 256 x 32 x 8 = 65,536 bytes or 0.066 MB. Each deciduous key has one column. Summer, turning and aged colours, up to eight variants with two colours each, and weights use 3 + 16 + 2 = 21 of the 32 rows. Keys added later use a second page.
- **Tree data.** 16 bytes for each bound tree, holding offset, key, variant and order. 16,190 x 16 = 259,040 bytes or 0.259 MB.
- **Total.** 1.10 + 0.13 + 0.26 = 1.49 MB with two palette pages. The limit is 1.50 MB.
- **Processor time.** At most 1.0 ms in a frame for an ordinary five-minute step and at most 20 ms once for a date jump over all bound trees, both chosen. Work beyond 1.0 ms in an ordinary step continues next frame, and the new revision is published only when complete.
- **Download.** Code and palette only, at most 30 kB compressed, chosen.

Render it beside the framework's approved reference tree, or `public/assets/campus-bench.glb`, labelled calibration, until one is approved.

## Milestones

```json
[
  {
    "title": "Species palettes and dates colour whole crowns",
    "goal": "Deliver the palette and group tables, refined calendar records, stable tree draws, the service, the loopback test control, the capture adapter and the check driver, and colour live framework trees through a whole-crown colour channel so each assigned species shows its real hue on its real date."
  },
  {
    "title": "Colour moves through each crown and leaves thin out",
    "goal": "Add the framework's cluster colour hook with turning orders, publish autumn coverage and retained dead leaves with each tree's own offset, and handle jumps, new year, damage, failure and restart."
  },
  {
    "title": "Distant trees, shadows and the flight match full detail",
    "goal": "Drive every reduced level, impostor, shadow and flight view from the same colour function, refresh cached images when colour changes, and prove image parity and the stated budgets."
  },
  {
    "title": "Autumn across both cities",
    "goal": "Resolve every standing inventory tree and every mapped tree to a palette and date, replace the random orange crowns, serve the falling-leaf and winter hooks, and verify Waterloo Park, Westmount, Victoria Park and Homer Watson Park with the citywide totals."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can run today, because tree-framework, this item and its controls do not exist. What exists is phenology with its `phenologyQA`, the capture harness, the map rows and the poses below, which were traced in code and not seen. Each check names the milestone that delivers the rest. Interfaces gives the framework milestones needed. Expected numbers were computed from the current code, map data and the rules above.

Milestone 1 delivers the driver `tools/things/fall-colour/check.mjs`, modelled on `tools/things/seasonal-phenology/check.mjs` and `tools/world/findings/spec-tree-framework/baseline.mjs`. Use tree-framework's capture setup, which is headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, the `quad` case with seed 17, empty storage, an idle player, sky Clear and wind [0,0] m/s. Set `when` to the stated Toronto time and use `fixtures` with `seasonal-phenology` {march 0, september 0}, so the annual shift is 0. Unless a check says otherwise, force offset 0, variant 0 and order 0 on the named trees. Wait for `environment-state/published`, `tree-framework/ready`, `fall-colour/ready` and an empty capture queue.

A time such as 1 s is a driver step in that order, not a wall-clock promise. After each step await `published(after)` and one draw. Read colours before lighting from the framework's `observe` material inputs, and allow 3 codes in each sRGB channel, which is the material library's tolerance.

Use these poses. Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field and do not follow the player.

- **Street.** The player stands on Sunshine Avenue in Westmount at (700.77, 829.08), ground -2.74, yaw -1.0432, pitch -0.08. Street Wide looks from (683.49, 21.10, 839.15) with yaw -1.0432 and pitch 0.45. This is 20 m behind the player and 24 m above ground of -2.90.
- **Park.** The player stands in Waterloo Park at (203, 503), ground -2.655, yaw 0, pitch -0.12. Park Wide looks from (205, 26, 521) with yaw 0 and pitch 0.7.

On the street, assign species to these survey rows, given by zero-based row number and position. All are broadleaf rows in the current map. Other trees keep their own keys.

| Row | Position | Assigned key |
|---|---|---|
| 7265 | (722.00, 830.00) | sugar-maple, variant 1 |
| 1073 | (726.91, 823.84) | red-maple |
| 949 | (713.54, 831.19) | honey-locust |
| 11203 | (714.00, 814.00) | norway-maple |
| 10940 | (726.00, 808.00) | red-oak |
| 8871 | (734.00, 800.00) | ginkgo |
| 12095 | (708.00, 818.00) | white-ash |

1. **Milestone 1, player view.** At Street on 15 October 2026 at 12:00, capture the player view at 0 s. Expect these mean crown colours. The sugar maple has K = (15-1)/14 = 1 and D = 0 and is #e2922f. The red maple has D = 5/21 = 0.238 and is #af3828. The honey locust has D = 7/22 = 0.318 and is #d7b141. The Norway maple and ginkgo have K = 0 and are #759856. The red oak has K = 5/15 = 0.333 and is #818448. The white ash has D = 8/29 = 0.276 and is #975c3c.

2. **Milestone 1, wide view.** From Street Wide at the same time, call `at` for noon on 20 September, 15 October, 28 October and 10 November 2026 at 0, 1, 2 and 3 s, capturing after each. On 20 September all seven trees are #759856. On 15 October they match check 1. On 28 October the ginkgo has K = 12/12 = 1 and D = 0 and is #f1d140, while the Norway maple is still #759856. On 10 November the Norway maple has K = 5/7 = 0.714 and is #c4b245. `at` does not move the game clock, so the framework's own leaf cover, the sun and the shadows stay as they are on 15 October.

3. **Milestone 1, edge case.** At Park on 15 October at 12:00, run the service checks and capture both Park views before and after. Expect 256 deciduous keys in 41 groups, with none missing and none repeated, after leaving out names that start with `fall-colour/`. Expect 40 refined records, and `identify` results for all 438 inventory pairs identical with this item on and off. Expect `offset('w-10305528')` = 3.222889, within 0.000001. For a Norway maple with offset -4, expect K = 0 at 11:30 EST on 1 November, the middle of that 25-hour day, and 1/7 at noon on 2 November. Then call `walk.phenologyQA.setDepartures(0,-2)`, which gives shift -4, and expect K = 0 at noon on 28 October and 1/7 one day later. Set the departures back to (0,0). At 1 s call `fail('calendar')` and `restart()`. Expect one report, white ash dates of 1 and 15 October and 20 November, and a running game. At 2 s restart normally and expect the first images again.

4. **Milestone 2, player view.** At Street on 15 October at 12:00, remove the forced offset, variant and order from row 7265 and call `assign(7265, 'sugar-maple', 'w-10305528')`. This row is used because its whole crown is in the player's frame. That inventory tree itself stands at Park, too close for its upper crown to fit. Expect K = (14 - 3.222889)/14 = 0.769794, variant 0 (scarlet) and order 3. x = 1.5 - sqrt(1 - 0.769794) = 1.020202, so all 288 clusters have started. Fully turned clusters satisfy (rank + 0.5)/288 <= 0.520202, which gives ranks 0 to 149, or 150 clusters. In the player view the outer and upper crown is red-orange and the interior is yellower and partly green. The mean colour is #c27e32 before the cluster lightness step. At 1 s set `bypass(true)` and expect one flat colour, then restore it at 2 s. Capture Street Wide at each step too.

5. **Milestone 2, wide view.** From Street Wide on 15 October at 12:00, read `observe` for the seven trees at 0 s. The red oak has x = 0.333 + 0.25 = 0.583. Its started clusters satisfy rank + 0.5 < 168, giving 168, and its fully turned clusters satisfy rank + 0.5 <= 24, giving 24. The other 120 are summer green. Drawn whole clusters are floor(288 x 16/21) = 219 for the red maple, floor(288 x 15/22) = 196 for the honey locust, floor(288 x 21/29) = 208 for the white ash and 288 for the other four. At 1 s call `at` for 10 November at 12:00. The Norway maple has x = 0.964, with 278 clusters started, 134 fully turned and 288 drawn. The red oak has D = 16/32 = 0.5 and total cover 0.5 + 0.2 x 0.5 = 0.6. The sugar maple has D = 26/36, so floor(288 x 10/36) = 80 clusters are drawn. The red maple, honey locust, ginkgo and white ash have none. In both captures some limbs turn before others, and no crown has a flat horizontal or spherical colour boundary.

6. **Milestone 2, edge case.** At Street, at 0 s call `at` for 31 December 2026 at 23:59 and at 1 s for 1 January 2027 at 00:01. Expect cover 0 for the sugar maple and 0.2 for the red oak at both, with the oak's leaves at its aged colour #7a5233. Both come from the pinned date, not the clock's October. The two images are identical under the fixed sun. At 2 s call 15 October 2026 and expect the image of check 5. At 3 s cut primary limb 0 of the sugar maple through the framework control. Expect 24 fewer clusters, and unchanged colours on the other 264. At 4 s call `hold()`, `restart()`, `stop()` and `restart()`, then the function that `hold` returned, so the first start's result arrives late. Expect `AbortError` from the first restart, one registered source, two textures and no colour from the discarded start. At 5 s call `fail('shader')` and `restart()` and expect mean crown tints with a running game. Capture the player view and Street Wide after each step.

7. **Milestone 3, player view and performance.** At Street on 15 October at 12:00, time 35 settled player draws as tree-framework check 7 does, discard five and sort 30. Alternate three runs with `bypass(true)` and three with full cluster colour, and compare the middle result of each set. Samples 15 and 29 may be at most 10 percent slower with cluster colour. The 10 percent is the framework's allowance for shared-host variation. Draw calls and triangles read from `renderer.info.render` right after the draw must be equal. Allocated textures and tree data are at most 1.50 MB. The harness replaces `performance.now`, so save the native function before `prime` and use it for the draws and through `timer(clock)` for this item's counters. The time budgets are chosen. One five-minute step takes at most 1.0 ms in any frame and one jump from 15 October to 10 November at most 20 ms.

8. **Milestone 3, wide view and flight.** At Park on 15 October at 12:00, record Park Wide at 0 s. Harness pages ask for reduced motion, which makes travel instant. The driver must therefore call `page.emulateMedia({reducedMotion:'no-preference'})` and restore the native timers, as `baseline.mjs` does. At 1 s call `walk.travel(-1,{x:700.77,z:829.08,yaw:-1.0432,pitch:-.08,label:'Street'})` and record every presented camera matrix until arrival. The distance is 595.08 m, so the flight peaks at 370 + 0.16 x 595.08 = 465.2 m. For each matrix render the automatic result and a forced full-detail result from the same frozen state. Require equal coverage and alpha and at most 1 code in 255 difference in each sRGB channel at every pixel, with no alignment, masking or averaging. Compare at least one frame drawn with reduced geometry and one with an impostor, forcing either with the framework's candidate control if the flight does not present it. Both must contain trees with K above 0. The highest flight frame shows no uniformly green city and no painted tree disks.

9. **Milestone 3, edge case.** Hold the highest recorded flight matrix from check 8. At 0 s use 15 October at 12:00. At 1 s call `at` for 12:05 and at 2 s for 28 October at 12:00. At each step compare the automatic and full-detail images with the limit in check 8. No cached impostor may keep an earlier revision. At 3 s return to 15 October and expect the first image again, bit for bit. Then set the game clock to 17:30 on 15 October, repeat the three pinned dates from the Street player view, and check that crown shadows thin with coverage.

10. **Milestone 4, inventory totals.** At Park on 15 October at 12:00, run `node tools/things/fall-colour/coverage.mjs` over `groups.ndjson`. Expect 124,470 = 114,922 deciduous + 9,548 others, and the 20 group totals in Coverage, with the other 21 groups summing to 11,623, all counted before the draw. Then spread the 3,360 `default` trees over the mix by weight and integrate the triangular offset in 41 equal steps from -4 to +4. Expect a coloured share of 0.6005 and a green share of 0.3380, each within 0.0005. If city-tree-inventory is installed, run the same query on its individual standing records with their real IDs and expect both shares within 0.01 of those, provided it has the same 124,470 candidates. If the count differs, print it and recompute from its groups. If it is not installed, report this part as not available. Capture both Park views as evidence of the live state.

11. **Milestone 4, player and wide views of real plantings.** Clear all forced values. Use 15 October 2026 at 12:00, still with annual shift 0. Capture Park and Street from the player and wide cameras at 0 s. Every deciduous tree in view has a palette, a revision and a key matching its inventory row, or the flag `inferred`. If city-tree-inventory is not installed, use `assign` to give rows 2132, 1851 and 1430 the keys and draw IDs of `w-10305528` (sugar maple), `w-10305476` and `w-10304839` (basswoods), and expect `inferred` on the rest. The sugar maple matches the numbers of check 4. The basswoods have offsets 0.159365 and 2.275669, so K is (14 - 0.159365)/14 = 0.988617 and (14 - 2.275669)/14 = 0.837452, and both are yellow. At 1 s call `at` for 16 July at 12:00 and expect no tree in an autumn colour in any of the four views. At 2 s call 16 January 2027 and expect the same, apart from aged leaves on oaks and beeches. Report trees owned by items that are not installed as a list.

12. **Milestone 4, edge case and places without ground.** Keep the player at Park on 15 October at 12:00 and capture both views before and after. Read detached standing inventory rows for Victoria Park in x [3491, 3791) and z [2461, 2761), and Homer Watson Park in x [8237, 8837) and z [6533, 7133). These rectangles are chosen around the approximate park centres. Print counts by key, and expect each deciduous row to have one palette and finite dates. Pass each row through `resolve`. Report a rectangle with no rows as empty, and both as not available if city-tree-inventory is not installed. Neither is a failure. Sum `release` for row 7265 as a sugar maple with offset forced to 0 from 15 October 12:00 to 10 November 12:00 (EST) and expect 26/36 = 0.722222. Split the interval at 28 October and expect 13/36 + 13/36, the same total. For 100,000 sequential test IDs `w-10300000` to `w-10399999` with type 0 and no species, passed through `resolve` because they are not on the map, expect every ID to receive one of the 13 mixed keys, with Norway maple between 21 and 23 percent. After a reload expect identical keys, offsets and images.

## Out of scope

- **seasonal-phenology** owns the annual shift, spring dates and the dates in the first table.
- **tree-framework** owns geometry, leaf shape, wind, damage, detail selection and the painted flight trees.
- **The 43 species items** own shape, bark, fruit and more specific palettes.
- **city-tree-inventory and private-and-woodlot-trees** own tree positions and species.
- **fallen-leaves** owns leaves in the air and on the ground, and early loss in high wind.
- **winter-trees** owns bare crowns, snow on branches and the loss of retained leaves after 1 January. **spring-bloom-sequence** owns blossom.
- **The planting and woodlot items** own planting the named parks and the Grand River bluffs.
- Vines, garden beds, crops, lawns and the autumn needle drop of pines and cedars belong to their own plant items.
