# Bur, white, swamp white and shingle oak

## Summary

Native oaks in Waterloo and Kitchener look like native oaks, at the size recorded for each one. A few are giants: thick furrowed trunks with crooked limbs reaching out almost level. Most are recent plantings, thin and upright, with a small crown of very large leaves. Five species can be told apart by leaf, bark and acorn. All of them turn russet late and keep about a fifth of their leaves, brown and dry, until spring. The 2,933 standing records share one growth curve, four exported models and one texture set. The tree framework draws them, bends them in the wind and shows them in flight.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory and fall-colour are written specs with no code. The game now draws every tree through `Woods` in `src/trees.ts`, which knows three kinds and no species. Every framework or inventory function named below is therefore a promise in its spec. Build all three framework milestones, and the inventory's catalogue and physical binding, before milestone 1 here.

**Two corrections to the wishlist.** It gives every tree rounded lobes and a wide crown. Shingle oak has no lobes at all, and chinkapin oak has teeth. The median measured diameter is 3 cm in Waterloo and 10 cm in Kitchener, so wide crowns are right for only about one tree in eleven.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It holds 1,114 standing trees of these species. Take species, position and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It holds 1,819 active trees of these species. Take species, position and MAP_DBH_CM.
- `public/assets/campus.json`, read 24 December 2026. It gives the root, height and crown fit of the 42 trees that already stand in the walkable world.
- [Reep Green Solutions, Waterloo Old Oak Tree](https://reepgreen.ca/waterloo-old-oak-tree-2026-tree-of-the-year-finalist/), 2026. The page refused to open here, so only its search summary was read. It describes a bur oak on Laurel Creek on the west side of Waterloo Park, 21 m tall, 106 cm in diameter and more than 150 years old. Waterloo's `w-10304267`, 108 cm and 20.18 m on the present map, stands 8 m from the creek there and is probably this tree.
- [Reep Green Solutions, Tree of the Year 2023](https://reepgreen.ca/tree-of-the-year-2023-waterloo/) and [Waterloo Public Library, Celebrate the Library Oak](https://wpl.libnet.info/event/10612864). Again only search summaries were read. They name the big tree at 35 Albert Street a bur oak, 23 to 24.5 m tall. The city calls the 134 cm oak at that address a white oak.

### Size and shape

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016, with its [report PSW-GTR-253](https://www.fs.usda.gov/psw/publications/documents/psw_gtr253/psw_gtr_253.pdf). Take the height, crown diameter and crown height equations for 33 Quercus macrocarpa of 2.9 to 99.4 cm in the Northern Mountain and Prairie region. The adjusted R² values are 0.947, 0.967 and 0.917. Take only the crown diameter equation for 47 Quercus alba in the Piedmont region, R² 0.937. The database has no equations for the other three species.
- [NC State, Quercus macrocarpa](https://plants.ces.ncsu.edu/plants/quercus-macrocarpa/), read December 2026, undated. Open spreading crown, very deeply furrowed grey bark, stout twigs that are often slightly corky after the first year, leaves 6 to 12 by 3 to 6 inches with five to seven lobes and two middle gaps that nearly reach the midrib.
- [NC State, Quercus alba](https://plants.ces.ncsu.edu/plants/quercus-alba/), read December 2026, undated. Young trees are pyramidal and old crowns broad. Bark is light ashy grey in flat plates or blocks. Leaves are 4 to 9 by 2 to 4 inches with five to nine even lobes.
- [USFS Silvics, bur oak](https://research.fs.usda.gov/silvics/bur-oak) and [swamp white oak](https://research.fs.usda.gov/silvics/swamp-white-oak), read December 2026. Bur oak is slow growing with a broad open crown of stout branches, drops acorns from August to November and has a good crop every two to three years. Swamp white oak keeps its lower branches and carries paired acorns, 19 to 32 mm long, on stalks 3 to 8 cm long.

### Leaves, bark and winter

- [Go Botany, Quercus alba](https://gobotany.nativeplanttrust.org/species/quercus/alba/), [macrocarpa](https://gobotany.nativeplanttrust.org/species/quercus/macrocarpa/) and [muehlenbergii](https://gobotany.nativeplanttrust.org/species/quercus/muehlenbergii/), read December 2026, undated. Blade lengths are 79 to 230, 50 to 310 and 32 to 210 mm. Chinkapin has shallow teeth that turn up at the tip and grey, flaky bark without deep furrows. Go Botany records no wings on bur oak twigs, so use NC State's slight cork, not broad wings.
- [Morton Arboretum, swamp white oak](https://mortonarb.org/plant-and-protect/trees-and-plants/swamp-white-oak/), [shingle oak](https://mortonarb.org/plant-and-protect/trees-and-plants/shingle-oak/), [chinkapin oak](https://mortonarb.org/plant-and-protect/trees-and-plants/chinkapin-oak/) and [white oak](https://mortonarb.org/plant-and-protect/trees-and-plants/white-oak/), read December 2026, undated. Young swamp white bark peels to show orange inner bark, and its leaves are silvery white below. Shingle leaves are oblong, unlobed, up to 6 inches long, with one bristle at the tip, and persist all winter. Chinkapin leaves are 4 to 6 inches long. White oak leaves are pinkish when they emerge.
- [Clemson Extension, Winter Leaf Marcescence](https://hgic.clemson.edu/winter-leaf-marcescence/), read December 2026. Dead leaves stay mostly on young trees and on the lower, more juvenile limbs of old ones, until spring buds push them off.
- `src/things/seasonal-phenology/`, read 24 December 2026. It already holds dates for all five species.

This item adds no player action, so no reference game footage was timed.

## Player experience

In July the player crosses the grass beside Laurel Creek in Waterloo Park and comes to an oak too big to put two arms around. Its bark stands in long grey ridges with gaps deep enough for fingers. The lowest limbs leave the trunk almost level, bend, rise and bend again. Sky shows between separate clumps of leaves. Each leaf is as long as a hand, narrow in the middle and broad towards the end.

On a newer street the same species is a pole with a loose tuft of leaves. The leaves are as large as those on the giant, so the little tree looks oddly coarse. A swamp white oak has bark peeling in curls, and its leaves flash silver from below. A shingle oak has plain long leaves that a player might not take for an oak's.

In May the leaves open with thin yellow-green tassels among them. By September some trees carry many acorns and others almost none. The crowns stay green well into October, turn russet, then thin through November. In January a brown skirt of dry leaves still hangs on the low and inner branches, while the upper crown is bare against the sky. In May new leaves replace it.

These results are bad:

- Every oak drawn as a wide old tree, or the giants drawn as rounded balls.
- Leaves that shrink on small trees or grow on large ones.
- Lobed leaves on a shingle oak.
- Brown leaves spread evenly over an old crown, or leaves that fall and then come back.
- All oaks heavy with acorns every year.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason given beside them or at the head of their table.

### Species and habits

Register five species with the framework, using the inventory's keys. Read dates from phenology with its own keys.

| Inventory key | Phenology key | City names |
|---|---|---|
| `quercus-macrocarpa` | `bur-oak` | Oak, burr; Bur Oak |
| `quercus-alba` | `white-oak` | Oak, white; White Oak |
| `quercus-bicolor` | `swamp-white-oak` | Oak, swamp; Swamp White Oak |
| `quercus-imbricaria` | `shingle-oak` | Oak, shingle |
| `quercus-muehlenbergii` | `chinkapin-oak` | Oak, chinquapin; Chinkapin Oak |

Each species has two habits. Below 25 cm a tree uses the **young** habit, upright with a clear leader. From 25 cm it uses the **spreading** habit. The limit is chosen because the bur oak curve gives a crown 7.8 m wide there, about when a planted oak stops looking like a pole. Trees do not grow during play, so none changes habit while it is watched.

### Growth

The equations are

    height                = 2.22933 + 0.38596 d − 0.00179 d²
    crown height          = 1.56355 + 0.30396 d − 0.00111 d²
    crown base            = height − crown height
    crown diameter, bur   = exp(−1.29532 + 2.82571 ln(ln(d + 1) + 0.008775))
    crown diameter, white = 0.75315 + 0.3164 d − 0.00215 d² + 0.00001 d³

Use the bur oak height for all five species. The Piedmont equation for white oak reaches 32.1 m at 90 cm, far taller than the 21.48 m map height of the city's largest recorded white oak. Use the bur oak crown for swamp white, shingle and chinkapin, because no measured equation was found for them. No measured shingle or chinkapin oak here is larger than 10 cm, so the difference would be small. The height equation peaks at 0.38596/(2 × 0.00179) = 107.8 cm, beyond the range used.

Supply these knots to the framework, which interpolates between them.

| d (cm) | Height | Crown radius, bur and others | Crown radius, white | Crown base |
|---|---|---|---|---|
| 3 | 3.3711 | 0.3508 | 0.8416 | 0.9057 |
| 8 | 5.2024 | 1.2804 | 1.5759 | 1.2783 |
| 14 | 7.2819 | 2.3065 | 2.3944 | 1.6805 |
| 25 | 10.7596 | 3.8834 | 3.7378 | 2.2908 |
| 41 | 15.0447 | 5.7188 | 5.4003 | 2.8847 |
| 61 | 19.1123 | 7.5626 | 7.1616 | 3.1375 |
| 90 | 22.4667 | 9.7174 | 9.5521 | 2.5378 |

Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem, as the framework specifies. The records run from 1 to 134 cm, giving stem radii of 0.005 to 0.67 m. For the nine trees of 50 cm or more on the present map, the mean map height is 20.58 m and the curve gives 21.72 m, 5.5 percent more.

### Which size a tree gets

1. A usable inventory diameter, above 0 and at most 250 cm, is used unchanged. If the tree also has a height on the present map, keep that height.
2. With a map height and no diameter, invert the height curve: d = (0.38596 − sqrt(0.38596² − 0.00716 (H − 2.22933)))/0.00358, clamped to 3 through 90 cm. Use 90 for any H at or above 22.4667. Two trees need this. `w-10192515` at 7.66 m gives 15.133 cm and `w-10317334` at 5.22 m gives 8.049 cm.
3. With neither, draw a diameter from the table below.

For rule 3 compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `oak-diameter`, divided by 4294967296. Interpolate linearly between these measured quantiles in centimetres.

| Population | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| Waterloo bur, street | 1 | 3 | 3 | 3 | 5 | 8 | 18 | 30 | 37.8 | 120 |
| Waterloo bur, other | 1 | 2 | 3 | 3 | 3 | 4 | 11.3 | 22.6 | 86.7 | 128 |
| Waterloo white, street | 2 | 2.9 | 3.8 | 5 | 19 | 44 | 78.6 | 107.9 | 128.8 | 134 |
| Waterloo white, other | 3 | 3 | 3 | 3 | 8 | 20 | 34.7 | 54.7 | 92.6 | 114 |
| Waterloo swamp white | 1 | 2 | 3 | 3 | 3 | 3 | 10 | 10.1 | 18.8 | 22 |
| Waterloo shingle | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3.3 | 5 |
| Chinkapin, both cities | 2 | 2 | 3 | 3 | 3 | 3 | 6.6 | 10 | 10 | 10 |
| Kitchener bur, street | 1 | 4 | 5 | 6 | 9 | 12 | 17 | 22.1 | 32 | 40 |
| Kitchener bur, other | 1 | 4 | 5 | 8 | 14 | 23 | 33 | 58.6 | 95.2 | 119 |
| Kitchener white | 3 | 5 | 7 | 9 | 12 | 15 | 20 | 25.8 | 39.5 | 52 |
| Kitchener swamp white | 3 | 4 | 4 | 5 | 9 | 18 | 23.2 | 26.6 | 46.2 | 54 |

Kitchener street means boulevard, centre median, raised planter and hardscape. The Waterloo white street row rests on only 19 measured trees and serves 85 without a size, so treat it as weak. Kitchener has measured none of its 43 chinkapin oaks, so they borrow Waterloo's 58. Mark every result of rules 2 and 3 `inferred` and never show it as a measurement. As an example, `w-10192515` has u = 0.529695 and would draw 5 + 3 × 0.029695/0.25 = 5.356 cm if it had no map height.

### Trunk and limbs

- Use the framework's stem ring at 1.3 m, taper, foot flare and collision without change.
- Give every variant twelve primary limbs, set singly and turned 137.5 degrees from the one below. Oak branches alternate, so no two limbs may leave the same height. Variant B starts 68.75 degrees around from variant A. Add a fixed offset of up to 10 degrees to each limb, from the material hash of the variant name and limb index, so exports repeat.
- Give each limb three laterals, each lateral two shoots and each shoot four leaf sprays. This is 12 × 3 × 2 × 4 = 288 sprays, the framework's broadleaf count, so the autumn colour order works unchanged.
- Place the limbs at these fractions of the live crown and angles from vertical. They are chosen to give near-level low limbs on old trees and a narrow pyramid on young ones.

| Limb | Spreading: fraction, angle | Young: fraction, angle |
|---|---|---|
| 1 | 0.00, 88° | 0.02, 70° |
| 2 | 0.04, 82° | 0.08, 66° |
| 3 | 0.09, 78° | 0.15, 62° |
| 4 | 0.14, 73° | 0.22, 58° |
| 5 | 0.20, 68° | 0.30, 54° |
| 6 | 0.27, 62° | 0.38, 50° |
| 7 | 0.35, 56° | 0.46, 46° |
| 8 | 0.43, 50° | 0.54, 42° |
| 9 | 0.52, 43° | 0.62, 37° |
| 10 | 0.61, 36° | 0.70, 32° |
| 11 | 0.70, 28° | 0.78, 26° |
| 12 | 0.80, 20° | 0.86, 20° |

- Bend each spreading limb twice, at 35 and 70 percent of its length, by 15 to 25 degrees in opposite directions. The bends make the crooked outline. Young limbs are straight.
- End each limb at 80 percent of the local crown radius or where it meets 0.96 of the crown profile, whichever comes first.
- Give spreading limbs 1 to 6 a base radius of 0.55 of the stem beside them, and the rest 0.40. Give young limbs 0.35, the framework's own value.
- Use these crown profile multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1. Spreading is 0.70, 1, 0.96, 0.74 and 0. Young is 0.60, 1, 0.86, 0.52 and 0.
- Group the spreading sprays round their shoots so the crown reads as separate clumps. For trees of 25 cm and more, 15 to 30 percent of the leafed crown silhouette is sky in a side projection of the export. The range is chosen to look open beside a maple. If it falls outside, adjust spray extent between 0.13 and 0.20 of crown radius.
- Keep the framework's default wind weights 0.16, 0.24, 0.32 and 0.28.

### Bark and twigs

| Species | Young bark | Mature bark |
|---|---|---|
| Bur | #8a8072, slightly rough | #7a7268, ridges 40 to 70 mm apart and 15 to 25 mm deep, 200 to 500 mm long |
| White | #9b9488, scaly | #a19a8d, flat overlapping plates 60 to 100 mm wide, lifted 5 to 10 mm at one edge |
| Swamp white | #857a6b with curls 40 to 120 mm long showing #a8703f | #6f675c, flat blocky ridges 10 to 15 mm deep |
| Shingle | #91897c, smooth | #7f766a, shallow furrows 5 to 8 mm deep |
| Chinkapin | #9a9387, flaky | #a39c90, loose narrow plates, no deep furrows |

Blend from young to mature by clamp((d − 10)/40, 0, 1). This gives 0 at 10 cm, 0.5 at 30 cm and 1 at 50 cm and above. Limbs and twigs use their own thickness in the blend. Bur oak twigs are 6 mm thick with low corky ridges and the others are 4 mm. A cluster of three brown buds sits at each tip, each 4 mm long on bur and white oak and 5 mm on the others. The colours and depths are chosen inside the descriptions of the botanical sources.

### Leaves

| Species | Blade length by width | Outline | Underside |
|---|---|---|---|
| Bur | 0.20 × 0.11 | Seven rounded lobes, the two middle gaps reaching 0.85 of the way to the midrib, broad outer third | #93a582 |
| White | 0.16 × 0.09 | Seven even rounded lobes, gaps reaching 0.65 of the way | #90ab76 |
| Swamp white | 0.15 × 0.09 | Shallow rounded lobes, gaps reaching 0.25 of the way, widest beyond the middle | #aebba0 |
| Shingle | 0.12 × 0.045 | Unlobed and untoothed, with one 3 mm bristle at the tip | #90ab76 |
| Chinkapin | 0.125 × 0.06 | Ten curved teeth on each side, pointed tip | #9fb087 |

All sizes lie inside the sourced ranges, except that shingle width has no source and is chosen. The upper surface is #759856 for all five in summer, the same as [fall-colour](fall-colour.md).

Blade size never changes with d. A spray covers a radius of 0.17 of the crown radius, with a minimum of 0.15 m. It shows n = 1 + floor(8 × clamp((d − 3)/22, 0, 1)) blades, so n is 1 at 3 cm, 5 at 14 cm and 9 at 25 cm and above. A 3 cm sapling therefore has 288 full-size leaves and not hundreds of tiny ones. On large sprays repeat a patch of three by three blades in physical units. Sample it with explicit gradients so the repeat leaves no line, and remove any blade cut by the spray edge.

### Through the year

Read every date from `plant(key, snapshot, condition)`, where the snapshot comes from `current()` or `at(instant)`. Pass `juvenile: true` for trees below 20 cm. Phenology then sets `seedAvailable` to false but still reports flowers, so apply the 20 cm limit to catkins here. The limit is chosen because oaks fruit only when established. With no annual shift all five species have these dates.

| Event | Date |
|---|---|
| Leaves start to open, growth G = 0 | 25 April |
| Flowers | 13 to 27 May, strongest 20 May |
| Fully leafed, G = 1 | 4 June |
| Acorns fall | 28 September to 12 October, strongest 5 October |
| Colour starts, K = 0 | 10 October |
| Fully turned, K = 1, first leaves fall, D = 0 | 25 October |
| Only retained leaves left, D = 1 | 26 November |

- **One persistence order.** Rank all 288 sprays from the most to the least persistent. The first 57, which is floor(0.2 × 288), are the retained set. On a spreading tree the rank value is 0.55 × height in the live crown + 0.30 × distance from the stem as a share of the crown radius + 0.15 × a hash from 0 to 1. The lowest values come first, so brown leaves gather low and inside. On a young tree it is 0.20 × height + 0.80 × hash, so they appear over the whole crown. The weights are chosen to match Clemson's description.
- **Dead leaves.** Phenology's `dry` is 0.2 × (1 − G + D). The first floor(dry × 288) sprays in the order are dead and coloured #80603e, the aged colour of fall-colour. Curl their blades by 35 degrees. Between 1 January and 25 April there are 57.
- **Opening leaves.** New leaves fill floor(G × 288) sprays from the other end of the order. G + 0.2 × (1 − G) is never more than 1, so a spray is never both. Mix the opening colour to the summer colour by G in linear light. White oak opens at #c08d80 and is #a0936e at G = 0.5. The others open at #a9b05c and are #92a559.
- **Falling leaves.** From 25 October the first floor((1 − 0.8 D) × 288) sprays in the order stay attached, so the least persistent fall first. Of these, the first floor(0.2 D × 288) are dead and the rest coloured. At D = 0.5 that is 172 attached, 28 dead and 144 coloured. At D = 1 it is 57, all dead. Both counts move one way, so a fallen spray can never return, and every spray that stays to winter was attached all autumn. Do not take the coloured sprays from the far end of the order: the retained ones would then fall and come back dead.
- **Colour.** Once fall-colour publishes for a tree, its values decide colour, cover and the tree's own shift of up to 4 days. Without it use mix(#759856, #8c8444, 2K) for K below 0.5 and mix(#8c8444, #ac8141, 2K − 1) from 0.5. The last colour is the even linear mix of fall-colour's first oak pair, #a8743a and #b08c48.
- **Flowers.** Show floor(flower × 288) catkin cards, 0.12 m long and #b5b65a, on trees of 20 cm and more. Phenology marks them as not showy, so publish no petal fall.
- **Acorns.** Decide each year whether a tree has a heavy crop. Hash the ID, the calendar year in digits and `oak-mast`, in that order with null bytes between. Below 0.40 the crop is heavy, with 72 acorn cards. Otherwise it is light, with 14. The share follows a good crop every two to three years. Over 20 test years for the trees of 20 cm and more with a recorded diameter, 39.0 percent of draws were heavy, and 49.6 percent stayed in the same class the next year against 52 percent for independent draws. The year must not come last, because FNV-1a barely mixes its final byte.
- Acorns grow from nothing on 1 July to full size on 15 September, both chosen. Let s be phenology's `seeds[0]`, which rises from 0 on 5 October to 1 on 12 October. Where phenology's `seedAvailable` is true, show floor(count × (1 − s)) cards from 1 July. Where it is false show none. This test is needed because `curves.ts` returns 0 for `seeds[0]` on a juvenile, which would otherwise read as a full crop. None remain from 12 October until the next July.

| Acorn | Size, length by width | Cup |
|---|---|---|
| Bur | 32 × 28 mm | Covers half, with a fringe 5 mm long |
| White | 22 × 15 mm | Covers a quarter, warty |
| Swamp white | 25 × 16 mm | Covers 0.4, in pairs on a 50 mm stalk |
| Shingle | 14 × 14 mm | Covers a third, thin |
| Chinkapin | 15 × 11 mm | Covers half, thin; the nut is #3b2a20 when ripe |

The other nuts are #7f9150 in August and #8a6238 when ripe. Catkin, acorn and bud share one card for each spray, so an acorn replaces a bud and adds no draw.

## States and edge cases

**Seasons are computed, never accumulated.** The states are phenology's own names: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing. The annual shift of up to 4 days moves the phenology dates. The two acorn growth dates are fixed.

**New year.** Total cover is 0.2 on both sides of midnight, so the same 57 sprays stay in place. The crop class can change on 1 January, when no acorns are attached.

**The Albert Street oak.** `w-10120000` is recorded as white, while Reep and the library call the tree at that address a bur oak. City-tree-inventory owns this decision. Send it as a proposed correction with both sources. Draw a white oak until a person has approved it, then a bur oak, with no change in this item.

**Unnamed oaks.** Waterloo has 47 standing rows named only as Quercus and Kitchener has 103. Phenology gives them the generic `oak` dates. Do not guess a species. They keep the framework's fallback, and `coverage` counts them apart. Leave English oak and the red oak group to their own items.

**Map height against measured diameter.** Seven of the 40 trees with both have a map height more than 1.6 times the curve. For example, `w-10305410` is 26 cm and 19.25 m. Two, `w-10120954` and `w-10120955`, are below 0.6 of it, with 6.3 m for 30 and 28 cm. Keep both recorded values, as the framework requires, and list all nine in `coverage` as size conflicts for review.

**Stem wider than its old collision circle.** The framework keeps the present circle for mapped trees and fits the foot flare inside it. `w-10304267` has a circle of 0.5901 m and a stem of 0.54 m, so its flare is limited to 0.5901/0.54 = 1.093 times, not 1.3. Two measured stems do not fit at all: `w-10120000`, 0.67 m against 0.6281 m, and `w-10305002`, 0.415 m against 0.1910 m. The framework rejects such a change and keeps the previous tree. Report both. City-tree-inventory must supply a reviewed circle, or a reviewed root and crown fit, before their new shape appears.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over the curve. `w-10305002` is fitted to 4.63 by 4.78 m, against a curve radius of about 9.2 m. Narrow the crown and keep the stem.

**Wires.** Kitchener lists 25 of these trees under wires. Draw their natural shape. Tree-pruning-and-utility-clearance cuts any tree.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, dead leaves, catkins, acorns and buds with it. Do not fill the retained set again from other limbs. A dead standing tree shows bark and bare wood only.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. Physics decides what happens to the body that hits it. Leaves, twigs and acorns on the tree touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. Snow settles on limbs only when winter-trees supplies it.

**Loading failure.** An error thrown from `setup` stops every feature and the map in `src/things/feature-modules/index.ts`, and so does a required feature that is missing. This item can handle its own files failing, but not the framework, the inventory or phenology failing. Load and check this item's files inside `setup`, before registering, and catch each error there. Start all loads together. The host waits for `setup`, so a slow file delays the whole game. Allow 15 seconds in all, a chosen limit, then treat unfinished files as failed. Measure real load times before keeping it.

- If a habit's mesh fails, register that habit with the framework's spreading template and this item's sizes and colours. Report it once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's lobed leaf and bark cells with this item's colours. Shingle and chinkapin oaks then use its pointed oval blade.
- If a call to `plant` throws during play, catch it, use the dates in the table above with no shift and report it once.

**Stop, restart and late results.** Register every disposer with `ctx.onCleanup`: the species, the finishes from `registerFinish`, the phenology subscription, the capture adapter, meshes and textures. A finish left behind makes the next start throw, because a duplicate name is an error. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. A stop during `setup` rejects the pending start with an `AbortError`, which is expected.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-bur-and-white-oaks/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-bur-and-white-oaks/`, and exports in `public/assets/things/tree-bur-and-white-oaks/`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in the item's `requires`, because `ctx.get` refuses a service that is not listed.

- **[tree-framework](tree-framework.md), not built.** This item calls `registerSpecies` five times and reads `tree` and `within`. The framework owns meshes at run time, wind, collision, detail choice, damage and flight.
- **[city-tree-inventory](city-tree-inventory.md), not built.** It stages the trees. Use `standing(rect, signal)`, whose handles must be released, and `resolveSpecies`. IDs are `w-<ASSET_ID>` and `k-<GLOBALID_1>`. `byMunicipalId` is offline only.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` once before it. A second subscription with the same owner is an error. The listener runs whenever the published instant changes, and phenology discards any error it throws. Catch and report errors inside it, and return at once when no spray count or colour has changed. Change nothing there.
- **asset-pipeline, built.** Use `readAsset` and `loadLevel(asset, variant, level, signal)` with the recipe budget `section`. A manifest holds one set of bounds for each level, shared by all its variants and checked to 0.001 m. Young, spreading, A and B have different bounds, so export four models with one variant each.
- **material-library, built.** Use `registerFinish(id, 'vegetation', overrides)`, which returns its disposer. `loadLevel` uses a plain GLTF loader and cannot read compressed textures, so keep textures out of the GLB files. Load the shared pair separately, as `src/things/material-library/resources.ts` loads its own: check the file hash and KTX2 header, then upload the BC7 blocks. That loader accepts only its own files, so write a small one here and do not change it.
- **level-of-detail and wind-field, built**, through the framework.

Four needs go beyond the framework spec. The first three are the hooks that [Norway maple](tree-norway-maple.md) and other tree specs also ask for. Use them if a sibling has added them, and add them under the same names if not.

1. **`infer(record)`, milestone 1.** An optional function in the species profile that supplies rules 2 and 3. The inventory calls it before it passes dimensions, and only for values that came from the general formula. It never changes a supplied, mapped or reviewed value.
2. **`leafTint`, milestone 3.** A per-tree linear multiplier for spring colour, equal to the opening mix divided by the summer colour for each channel. The largest factor here is 2.963, for red on a white oak at G = 0. Clamp the resulting colour to 1, not the multiplier. It equals 1 from 4 June to 1 January.
3. **`spray`, milestone 3.** A per-tree channel with counts and one size for catkin, acorn and bud cards.
4. **`retain(cluster)`, milestone 3, new.** The framework orders shedding by a plain hash, which would scatter dead leaves evenly over an old crown. Let a species profile supply the persistence order above. The framework uses it for emergence, shedding and dead leaves in place of the hash. Without the function the hash order stays. In autumn, with published coverage c = 1 − D and dead fraction h = 0.2, attach the first floor((c + h(1 − c)) × 288) clusters and make the first floor(h(1 − c) × 288) of them dead. In spring, with c = G, fill floor(c × 288) from the other end. Both published values keep their meaning. Fall-colour says that dead leaves sit on clusters already shed, so with `retain` that sentence gives way to this order, though the totals are the same. Agree the wording with that spec's builder.

### What it provides

`ctx.get('tree-bur-and-white-oaks')` returns:

| Function | Result |
|---|---|
| `form(id)` | Species, habit, recorded name, diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, new, coloured and dead sprays, catkin and acorn cards, crop class and mean leaf colour |
| `sizeFor(species, d)` | Height, crown radius and crown base from the curves |
| `coverage()` | Counts by city, species, habit and size rule, with size conflicts, collision conflicts and unnamed oaks |

An unknown ID or species, or a diameter that is not a positive number, throws a `RangeError`. The service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-bur-and-white-oaks/ready`. Do not wait for it inside `setup`.

The items below have no code today. Winter-trees, fallen-leaves, squirrels-and-chipmunks, tree-climbing, young-planted-trees, tree-pruning-and-utility-clearance and tree-stumps-and-removals have no spec either. Each hook is an offer, and no check here depends on them.

- **fall-colour** reads 288 ordered sprays and decides colour and cover from 1 September to 1 January, and the dead fraction and aged colour until 9 June.
- **winter-trees** decides the dead fraction from 1 January when installed. The persistence order still chooses which sprays stay.
- **fallen-leaves** and **fallen-branches-and-tree-litter** read `state` and phenology's `leaf` and `seeds[0]`. They own leaves and acorns after they leave the tree.
- **squirrels-and-chipmunks** reads the crop class and acorn card positions through framework sockets.
- **tree-climbing** uses the framework's climb sockets on the low limbs. **Young-planted-trees** uses `sizeFor` below 14 cm.
- **tree-pruning-and-utility-clearance** cuts through `updateTree`, and **tree-stumps-and-removals** takes over a removed tree.
- **private-and-woodlot-trees**, **cemetery-trees-and-grounds** and **victoria-park-plantings** can register trees with the same keys.

### Existing code

Add one line to `src/main.ts`: an `oakQA` getter in the `walk` object, beside `phenologyQA`. It reads a `WeakMap` keyed by the city, exported from `thing.ts`, as phenology does. Fill it at the start of `setup`, before any load, only on a loopback page opened with `?qa`. Remove it on cleanup. Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.oakQA`. Overrides live in memory, and a page reload or feature restart clears them. Only `fail` and `hold` survive a restart, so keep those two in a module-level variable. Read `walk.oakQA` again after each restart, because the old object belongs to the stopped session.

- `form(id, species, d)` draws an oak at the root of any staged tree, with no map height or fit. `restore(id)` undoes it.
- `crop(id, 'heavy' | 'light')` forces the year's crop.
- `fail(stage)` makes the next `mesh` or `texture` load fail, or the next `calendar` read throw. `fail('mesh', habit)` picks one habit.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the species registrations, so the framework's fallback can be timed in the same build.
- `observe(id)` returns `form` and `state`, the size before the site fit, the drawn stem radius, blades per spray, the mean live crown height of dead sprays, the submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-bur-and-white-oaks', adapter)`. Its `prepare` takes lists of the same `form` and `crop` settings from the case's `fixtures`, and `dispose` undoes them. The harness prepares fixtures in alphabetical order, so this one runs before `tree-framework`'s. It must await `ready` and call the framework's service, not anything the framework's own fixture sets. It must return plain JSON data, since the harness rejects `undefined`. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Species | Waterloo | Kitchener | Total |
|---|---|---|---|
| Bur | 673 | 1,335 | 2,008 |
| White | 168 | 223 | 391 |
| Swamp white | 127 | 218 | 345 |
| Chinkapin | 61 | 43 | 104 |
| Shingle | 85 | 0 | 85 |
| All | 1,114 | 1,819 | 2,933 |

Waterloo rows have STATUS Existing and Kitchener rows ACTIVE. The wishlist's 1,100 and 1,780 were rounded from an earlier edit. Of the total, 883 + 1,164 = 2,047 have a usable diameter, 2 take one from the map height and 884 are drawn from the table. The rules give 1,013 + 1,663 = 2,676 young trees and 101 + 156 = 257 spreading trees. The spreading trees are 163 bur, 75 white and 19 swamp white oaks.

In Waterloo 692 are park trees, 392 street, 21 cemetery and 9 facility, and all 85 shingle oaks are in parks. In Kitchener 1,292 stand on boulevards and 320 in city parks. The largest groups are in Doon South (267), Rosenberg (261), Highland West (139) and Grand River South (121).

The present walkable world contains 48 of the Waterloo rows: 40 bur, 5 chinkapin and 3 white. Of these, 42 share a root with a tree already on the map: 34 bur, 5 chinkapin and 3 white. No swamp white, shingle or Kitchener tree is inside yet. City-tree-inventory places the other six and adds the rest as ground pages arrive. This item binds to every page and invents no tree.

Milestone 1 adds `node tools/things/tree-bur-and-white-oaks/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the size rule for each row and every conflict. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** An old bur oak is 0.86 as wide as it is tall, with a broken edge and visible crooked limbs. A 3 cm sapling is 0.21 as wide as it is tall. Both must be recognisable as black silhouettes, with leaves and without.

**Surfaces.** Register bark and leaves as overrides of the material library's `vegetation` recipe. Use roughness 0.88 for bark, 0.55 for the upper leaf, 0.85 for the underside and 0.90 for dead leaves. Oak leaves shine slightly above and dry ones are matt. Use zero metalness. Supply the underside colours from the Leaves table in each species profile, in place of the framework's default 1.18 multiplier. There is no text or marking. Wear is limited to bark detail and curled dead leaves.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In BC7 with full mips they use 2 × 5.592432 = 11.184864 MB. Where the browser lacks BC7, decode to RGBA8, which uses 44.739240 MB. The game has no ASTC path today. Divide each into sixteen 512 pixel cells with 504 usable pixels, and use all sixteen: five leaf patches, catkin, fringed acorn, plain acorn, bud twig, corky twig, smooth bark, peeling bark, ridged bark across two cells, plated bark and the cut face. A leaf patch is 0.60 m wide, so one pixel covers 1.19 mm. Store leaves as neutral values and tint them.

**Variants.** Export young and spreading habits in A and B as four models, each with one variant and three levels, which is 2 × 2 × 3 = 12 level files. Species, leaf cell, bark cell, colour and cards are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| Leader, 10 sides × 8 segments | 160 | |
| Roots, 6 × 24 | 144 | |
| Limbs, 12 × 6 sides × 6 segments | 864 | |
| Laterals, 36 × 4 sides × 2 segments | 576 | |
| Shoots, 72 × 3 sides × 1 segment | 432 | |
| All wood | 2,176 | 600 |
| Leaf sprays | 288 × 16 = 4,608 | 72 × 16 = 1,152 |
| Catkin, acorn or bud cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 7,936 | 2,040 |

These counts are a design, since no model has been exported. The framework spec's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 4 variants × 3 levels × 2 surfaces = 24 per pass. The mesh limit of 2 MB is chosen, so measure the first export and correct it if needed.

**Worst case.** If all 42 bound trees were visible at one level, one pass would draw 42 × 7,936 = 333,312 triangles at L0, 85,680 at L1 or 336 at L2.

**Distance.** Within 5 m the player sees single leaves, acorns and bark depth. At 30 m the crown breaks into clumps on heavy limbs. From the flight an old oak is a broad uneven crown, and a street of saplings is a row of small tufts. Merge detail only where the framework's image rule passes.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the great bur oak beside Laurel Creek",
    "goal": "Export the young and spreading habits with bur oak bark and leaves, register the species with the finished tree framework, add the size rules, handle failed files, and show the mapped bur oaks at their recorded sizes with collision and test controls in the running game. The other species keep the framework's fallback until milestone 2."
  },
  {
    "title": "Add white, swamp white, shingle and chinkapin oaks",
    "goal": "Give each species its own leaf outline, underside, bark and crown radius, resolve every city name to the right species, and show five young oaks side by side in Clair Lake Park."
  },
  {
    "title": "Carry the oaks through the year with brown winter leaves",
    "goal": "Drive opening leaves, catkins, acorns, russet colour, shedding and the retained brown leaves from the phenology dates, with dead leaves low and inside on old trees, including jumps, new year, failure and restart."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. Expected numbers come from the rules above, the present code and the map data. Positions and ground heights were read from `campus.json` and `ground.bin`, and nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the `quad` case in [capture-harness](capture-harness.md). Replace its `pose`, `when`, `sky`, `cameras` and `fixtures`, and empty its `inputs`, which otherwise walk the player forward. Each date is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`, where `instant` is epoch milliseconds. The harness runner takes no script calls, so drive these checks with a script that uses `prime`, `settle`, `boundary` and `draw` from `src/things/capture-harness/browser.mjs`. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, 1784221200000, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-bur-and-white-oaks/ready` to the `wait` list. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes from `observe` are before the site fit and must agree within 0.001 m.

`prime` replaces `Date`, `performance.now`, `setTimeout` and `clearTimeout`, so register an earlier init script that saves the native ones. Replaced timers fire only when `__take.advance` runs, so the 15 second load limit never passes by itself here.

**After a restart.** `walk.things.stop()` clears the clock pin, the environment pins, the phenology departures, `window.capture` and every adapter. After `await walk.things.restart()`, call `capture.prepare(case.fixtures, case.seed)` and `capture.ready(case.wait)` again before sampling.

Coordinates are metres east and south and camera heights are absolute. Yaw 0 faces north and positive yaw turns west. Negative pitch looks up. Fixed cameras have a 56 degree vertical field.

- **Creek.** The player stands at (471.81, 358.45), ground −3.079, yaw 0, pitch −0.30. Row 1891, `w-10304267`, stands 20 m ahead at (471.81, 338.45), ground −4.622.
- **Creek Wide.** The camera is at (474, 22, 374), yaw 0.0615, pitch 0.40.
- **Trunk.** The camera is at (471.81, −3.322, 340.95), yaw 0, pitch 0. It is 2.5 m south of the tree and 1.3 m above its ground.
- **Under.** The camera is at (474.81, −2.90, 342.00), yaw 0.7015, pitch −0.90, looking up into the crown.
- **Young.** The player stands on the path in Clair Lake Park at (−1000, 455), ground 13.415, yaw 0, pitch −0.15.
- **Young Wide.** The camera is at (−1000, 34, 462), yaw 0, pitch 0.78.

The Young view has five small map trees of other species, about 7 to 13 m ahead, that serve as places for test oaks. Their IDs and names were confirmed in the city's service on 24 December 2026.

| Row | ID | Recorded as | Position |
|---|---|---|---|
| 2870 | w-10398000 | Sugar maple | (−1004.33, 447.63) |
| 2916 | w-10398009 | Eastern redbud | (−1002.78, 444.25) |
| 2915 | w-10398008 | Eastern redbud | (−999.32, 445.72) |
| 2905 | w-10398012 | Kentucky coffeetree | (−995.45, 444.37) |
| 2903 | w-10398016 | Serviceberry | (−991.61, 442.23) |

### Checks

1. **Milestone 1, player view.** At Creek capture the player view, Trunk and Under at 0 s. Row 1891 reports bur oak, spreading habit, a supplied diameter of 108 cm, a stem radius of 108/200 = 0.54 m and its map height of 20.18 m. Above 90 cm the crown uses the end row, radius 9.7174 m and base 2.5378 m. The old map allows a radius of 8.15 × 20.18 × 0.0897 = 14.75 m, so no side is cut by that limit. Trunk shows ridges 40 to 70 mm apart at blend 1. Under shows single limbs leaving at different heights, the lowest close to level and bent twice. Leaves are 0.20 m long, narrow in the middle and #759856. No leaf card has a visible edge, and no root lies on the path.

2. **Milestone 1, wide view and growth.** Capture Creek Wide at 0 s. The crown is broad with a broken edge and is not a ball. At 1, 2, 3, 4 and 5 s call `walk.oakQA.form` on `w-10304267` with `quercus-macrocarpa` and 3, 14, 41, 61 and 90 cm, capturing Trunk and Creek Wide each time. Expect heights 3.3711, 7.2819, 15.0447, 19.1123 and 22.4667 m, stem radii 0.015, 0.070, 0.205, 0.305 and 0.450 m, and 1, 5, 9, 9 and 9 blades per spray. The first two are young and the others spreading. Blades stay 0.20 by 0.11 m. In the exported model at 41 cm, a side projection with the crown filled in shows 15 to 30 percent sky. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** Pass records straight to the profile's `infer`. `w-10192515` with a height of 7.66 m and no diameter gives 15.133 cm. With neither value and type Street it draws 5.356 cm. With a supplied 60 cm nothing changes. Then test the live collider of row 1891. The old rule gives 0.326 × 20.18 × 0.0897 = 0.5901 m. With a 0.05 m probe 1 m above ground on the east side, expect contact at 0.6391 m and clearance at 0.6411 m from the axis. The drawn foot stays inside 0.5901 m. In a second case with wind [5,0] m/s, sample 0, 0.5 and 1.35 s with `walk.treeQA.setTime`. No point moves more than 1.810146 × 0.034 × 5 = 0.3077 m before leaf flutter, and the trunk does not move. In a third case call `walk.oakQA.fail('mesh', 'spreading')`, `walk.things.stop()` and `await walk.things.restart()`, then prepare the fixtures again as in the setup. Row 1891 uses the framework's template at 20.18 m with a solid trunk, one error is reported and every other feature runs. A page reload brings the oak back.

4. **Milestone 2, player view.** At Young use `form` at 0 s to set rows 2870, 2916, 2915, 2905 and 2903 to bur, white, swamp white, shingle and chinkapin, all at 8 cm. Each is young, 5.2024 m tall with a crown base of 1.2783 m. The white oak has a crown radius of 1.5759 m and the others 1.2804 m. Each spray has 1 + floor(8 × 5/22) = 2 blades. In a close capture 1.5 m from each crown, the bur leaf has a deep waist, the white leaf has even lobes, the swamp white leaf is shallowly lobed, the shingle leaf has no lobe or tooth and the chinkapin leaf is toothed. The swamp white underside is #aebba0 and its bark has curls showing #a8703f.

5. **Milestone 2, wide view.** Repeat check 4 from Young Wide, then set all five to 41 cm and capture again. At 41 cm the white oak has a radius of 5.4003 m, the others 5.7188 m, and all five are 15.0447 m tall. The neighbours stand only 3.72 to 5.36 m apart, so these crowns overlap and no limb can be judged in that picture. Then set one tree at a time to 41 cm with the other four restored, hide its leaves and the other trees with the framework's milestone 3 masks, and expect alternate, bent limbs on each. Restore all five and expect their former species and the first image.

6. **Milestone 2, edge case.** Pass the nine city names in the species table to the inventory's resolver and then to this item. Each gives one of the five species. The 47 Waterloo and 103 Kitchener rows named only as oak give none, and neither do English, red, pin, scarlet or black oaks. `w-10120000` stays a white oak and appears with its proposed correction. After an approved test correction it becomes a bur oak with the same ID, root and diameter. `coverage` lists nine size conflicts, and lists `w-10120000` and `w-10305002` as collision conflicts. Both keep their previous solid tree until the inventory supplies a reviewed circle or fit.

7. **Milestone 3, player view through the year.** At Creek use a separate case at 12:00 on each date with fall-colour absent. The real crop draw for `w-10304267` in 2026 is 0.094375, which is heavy. Capture the player view, Under and Creek Wide.

   | Date | Expected on row 1891 |
   |---|---|
   | 16 January 2026 | 57 dead sprays, #80603e, no other leaves, buds |
   | 15 May 2026 | G = 20/40 = 0.5, 144 new sprays at #92a559, floor(28.8) = 28 dead, floor(2/7 × 288) = 82 catkin cards |
   | 20 September 2026 | 288 green sprays, none dead, 72 full-size fringed acorn cards |
   | 8 October 2026 | s = 3/7, floor(72 × 4/7) = 41 acorn cards, crown still green |
   | 18 October 2026 | K = 8/15, 288 sprays at #8e8444, no acorns |
   | 10 November 2026 | D = 16/32 = 0.5, 144 coloured sprays at #ac8141 and 28 dead |
   | 28 November 2026 | D = 1, 57 dead sprays |

   If fall-colour is installed, its own shift and colours decide the last three rows.

8. **Milestone 3, wide view.** From Creek Wide capture 16 January, 15 May, 10 November and 28 November at 12:00. In January the mean live crown height of the 57 dead sprays is below 0.35, and the top third of the crown has none. In another January case set row 2870 to a bur oak at 8 cm with `form` and capture Young Wide. Its dead sprays appear in every third of the crown. On 20 September `w-10304267`, `w-10305411` (0.393679) and `w-10305450` (0.094306) are heavy, while `w-10120000` (0.437830) would be light with 14 cards. A bur oak of 14 cm has no acorns.

9. **Milestone 3, edge case.** At Creek move between dates with `walk.clockQA.pin`. Step from 25 October to 28 November one day at a time, at 12:00 Toronto time, and record the attached spray IDs. A spray that has fallen never returns, and the 57 left on 28 November were attached on every earlier day. Jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect the same 57. Step from 25 April to 4 June and expect no spray to be new and dead together. Call `walk.phenologyQA.setDepartures(0, 2)`, a shift of +4 days, and expect K = 0 at noon on 12 October. With (0, 0) K is 2/15, and with (0, −2) K is 6/15 = 0.4. On a new page call `const release = walk.oakQA.hold('texture')` and `walk.things.stop()`. Call `walk.things.restart()` without awaiting it, keep its promise, and call `walk.things.stop()` again while the load waits. Expect that promise to reject with an `AbortError`. Call `release()`, `await walk.things.restart()`, prepare the fixtures again and wait for `ready`. Expect one set of trees, one collider each and no late change. Finally call `walk.oakQA.fail('calendar')` on the new object, pin 15 May at 12:00 and expect G = 0.5 from the table with one report.

10. **Milestone 4, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 673 + 168 + 127 + 61 + 85 = 1,114 in Waterloo, 1,335 + 223 + 218 + 43 = 1,819 in Kitchener and 2,933 in all. Expect 2,047 supplied, 2 map-height and 884 drawn diameters, and 2,676 young and 257 spreading trees. In the present world expect 42 records matched to old map rows, less any reported collision conflict still waiting. Report the other six as placed or waiting. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Creek Wide and expect the image from check 2 at 0 s. List Kitchener pages without walkable ground and check their records in a detached reader.

11. **Milestone 4, reduced against full detail.** From Creek, Creek Wide, Young Wide with the five oaks of check 4, and the recorded travel flight from Creek to (1072, −638), capture the automatic image and the forced full-detail image from the same frozen state. The trip is sqrt(600.19² + 996.45²) = 1,163.2 m, so 370 + 0.16 × 1,163.2 = 556.1 m is limited to 545 m. For the flight alone, turn reduced motion off before the call, restore the saved native `Date`, `performance.now` and timers, and call `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15, label: 'Hazel'})`. Repeat on 15 May, 10 November and 16 January. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. At least one oak must use L1 and one L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

12. **Milestone 4, performance.** At Creek, and at Young with the five oaks of check 4 at 41 cm, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the native `performance.now` saved by the earlier init script. Alternate three runs after `enable(false)` and three after `enable(true)` in the same build, and take the middle result of each set. The first set is the baseline, because no timing exists yet for these views. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Oaks use at most 7,936, 2,040 and 8 triangles per tree at L0, L1 and L2, and at most 24 draws per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 2 MB. There are no WebGL errors.

## Out of scope

- **tree-red-oak** owns red, pin, scarlet and black oaks, and **tree-english-oak** owns English oak and its columnar form.
- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, species corrections, unnamed oaks and new trees.
- **seasonal-phenology** owns every phenology date. **Fall-colour** owns autumn colour when installed, and **winter-trees** owns snow and the winter dead fraction.
- **fallen-leaves** and **fallen-branches-and-tree-litter** own leaves and acorns on the ground.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **young-planted-trees** own wire cuts, stumps, stakes and guards.
- **tree-climbing** and the wildlife items own what people and animals do in these trees.
- Oak diseases, hollow trunks and plaques for named trees are not included.
