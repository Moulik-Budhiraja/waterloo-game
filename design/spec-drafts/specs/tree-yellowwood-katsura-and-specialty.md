# Yellowwood, katsura, Amur maackia, hardy rubber tree, zelkova and black gum

## Summary

The newer streets of Waterloo and Kitchener are planted with trees that older streets do not have. This item gives eleven of them their own look: yellowwood, katsura, Amur maackia, hardy rubber tree, zelkova, black gum, sweetgum, magnolia, fringetree, seven-son flower and one cucumbertree. Each has its own leaf shape, bark, flowers or fruit, and autumn colour. All 1,697 standing records share five exported tree shapes in two variants and one set of textures.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory, fall-colour and spring-bloom-sequence are written specs with no code, so their functions named below are promises. The game now draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds. Build the framework's milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. Take species, position, TREE_TYPE and DBH_CM for rows with STATUS Existing, through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. Take species, position, LOCATION, OVERHEAD_HYDRO and MAP_DBH_CM for ACTIVE rows.
- [Kitchener Crown Height Model 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), a 1 m height raster, sampled 24 December 2026 at every Kitchener row. Take the height curves from open trees.
- `public/assets/campus.json` and `tools/canopy.mjs`, read 24 December 2026. They give the positions and heights of the 39 trees already on the map.

### Shape, leaves, flowers and fruit

All pages were read in December 2026 and are undated.

- NC State Extension Plant Toolbox. Take mature sizes, leaf sizes, bark, fruit and autumn colours from its pages on [yellowwood](https://plants.ces.ncsu.edu/plants/cladrastis-kentukea/), [katsura](https://plants.ces.ncsu.edu/plants/cercidiphyllum-japonicum/), [Amur maackia](https://plants.ces.ncsu.edu/plants/maackia-amurensis/), [hardy rubber tree](https://plants.ces.ncsu.edu/plants/eucommia-ulmoides/), [zelkova](https://plants.ces.ncsu.edu/plants/zelkova-serrata/), [black gum](https://plants.ces.ncsu.edu/plants/nyssa-sylvatica/), [sweetgum](https://plants.ces.ncsu.edu/plants/liquidambar-styraciflua/), [fringetree](https://plants.ces.ncsu.edu/plants/chionanthus-virginicus/), [seven-son flower](https://plants.ces.ncsu.edu/plants/heptacodium-miconioides/) and [saucer magnolia](https://plants.ces.ncsu.edu/plants/magnolia-x-soulangeana/).
- [Trees and Shrubs Online, Maackia amurensis](https://www.treesandshrubsonline.org/articles/maackia/maackia-amurensis/). Leaves 8 to 12 inches with 7 to 11 opposite leaflets of 1.5 to 3 inches, bloom in July and August, pods 2 to 3 inches.
- [Go Botany, black gum](https://gobotany.nativeplanttrust.org/species/nyssa/sylvatica/) and [yellowwood](https://gobotany.nativeplanttrust.org/species/cladrastis/kentukea/). Black gum blades 30 to 150 mm by 20 to 60 mm. Yellowwood leaflets 40 to 200 mm and thin smooth bark.
- [Wikipedia, Cladrastis kentukea](https://en.wikipedia.org/wiki/Cladrastis_kentukea). June bloom, heavy only every second or third year, height 10 to 15 m, specific gravity 0.6278.
- [Wikipedia, Heptacodium](https://en.wikipedia.org/wiki/Heptacodium). Leaves 80 to 100 mm by 50 to 60 mm, height 4 to 9 m, and a red calyx that lasts into November.
- Morton Arboretum on [katsura](https://mortonarb.org/plant-and-protect/trees-and-plants/katsura-tree/), [seven-son flower](https://mortonarb.org/plant-and-protect/trees-and-plants/seven-son-flower/), [fringetree](https://mortonarb.org/plant-and-protect/trees-and-plants/fringe-tree/) and [hardy rubber tree](https://mortonarb.org/plant-and-protect/trees-and-plants/hardy-rubber-tree/). Katsura opens reddish purple, is blue-green in summer and turns yellow or apricot. Seven-son sepals turn rosy pink in October. Fringetree blooms in late May to early June.
- [J. Frank Schmidt, Wireless zelkova](https://jfschmidt.com/all-trees/introductions/wireless-zelkova/). 24 feet tall, 36 feet wide, red in autumn.
- [The Wood Database, sweetgum](https://www.wood-database.com/sweetgum/) and [black tupelo](https://www.wood-database.com/black-tupelo/). Basic specific gravity 0.46 for both.

### Photographs

All are on Wikimedia Commons and were viewed on 24 December 2026.

- [Maackia bark](https://commons.wikimedia.org/wiki/File:MaackiaAmurensisBark.jpg), Chhe, 25 July 2009. Dark brown with thin orange-brown upright splits and grey patches.
- [Zelkova bark](https://commons.wikimedia.org/wiki/File:Japanese_Zelkova_serrata_(81-502-L)_Lower_Trunk_Bark.JPG), Derek Ramsey, 26 December 2014. Olive-grey plates outlined by cracks and dotted with orange-red pores.
- [Seven-son trunk](https://commons.wikimedia.org/wiki/File:Heptacodium_miconioides_-_trunk.JPG), Daderot, 10 May 2008. Several leaning stems with pale tan bark in fine upright strips and loose curls.
- [Black gum bark](https://commons.wikimedia.org/wiki/File:Nyssa_sylvatica_bark.jpg), Keith Kanoti. Dark grey ridges broken into small blocks.
- [Sweetgum bark](https://commons.wikimedia.org/wiki/File:Liquidambar_styraciflua_bark.jpg), Gmihail, 8 April 2012. Rounded grey-pink corky ridges.
- [Zelkova in autumn](https://commons.wikimedia.org/wiki/File:Zelkova_serrata_Autumn.jpg), Luck097, 16 October 2020. Limbs spread from one zone like a vase, with a red outer crown over a green inner crown.
- [Hardy rubber tree](https://commons.wikimedia.org/wiki/File:11_05_2021_McKibbinSt_Eucommia_ulmoides_Hardy_Rubber_Tree.jpg), Wil Fyfordy, 5 November 2021. Still green in November, with dark drooping leaves.
- [Katsura bark](https://commons.wikimedia.org/wiki/File:2023-07-12_11_07_55_Bark_on_a_Katsura_tree_along_Willis_Drive_in_the_Mountainview_section_of_Ewing_Township,_Mercer_County,_New_Jersey.jpg), Famartin, 12 July 2023. Long shaggy grey-buff strips, lifted at the lower ends, with red-brown between them.
- [Seven-son fruit](https://commons.wikimedia.org/wiki/File:Achaenenfrucht_mit_rosafarbenen_Kelchblaettern.JPG), Velotopist, 28 September 2025. Four or five narrow pink-red lobes above a green fruit.

This item adds no player action, prompt or score, so no reference game footage was timed.

## Player experience

The player turns into a street built in the last twenty years. A young zelkova opens upward like a vase. The next tree has large leaves made of leaflets, and the next has glossy dark leaves that hang down.
In Waterloo Park two katsuras stand on the grass. Their small heart-shaped leaves sit in pairs, and the crown looks blue-green and dense.

Each kind has its moment. Magnolias open pink and white cups in early May. Yellowwoods hang white flower chains in early June, but only some of them are heavy with flowers in any one year. Maackias hold up pale spikes in July. Seven-son flowers bloom in September and then turn rosy red as if they had bloomed again. In October the black gums go scarlet, sweetgums show several colours, katsuras turn apricot and zelkovas gold, rust or burgundy. The hardy rubber trees stay green and drop their leaves late. In January spiky brown balls still hang from the large sweetgums.

These results are bad:

- Kinds that differ only in tint.
- Small leaves on small trees, or a compound leaf cut in half by the edge of its spray.
- A sapling with flowers, fruit or old bark.
- A seven-son flower or magnolia drawn as a small maple with one trunk.
- Any visible change when a tree becomes distant.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason beside them or at the head of their table.

### Kinds

Register these species keys with tree-framework. Wireless zelkova and Hanna's Heart katsura are cultivar overrides with their own phenology keys, `wireless` and `hannas-heart`.

| Kind | Inventory key | Phenology key | Shape |
|---|---|---|---|
| Zelkova | `zelkova-serrata` | `zelkova` | vase |
| Yellowwood | `cladrastis-kentukea` | `yellowwood` | round |
| Amur maackia | `maackia-amurensis` | `amur-maackia` | round |
| Hardy rubber tree | `eucommia-ulmoides` | `hardy-rubber-tree` | round |
| Katsura | `cercidiphyllum-japonicum` | `katsura` | oval |
| Black gum | `nyssa-sylvatica` | `black-gum` | cone |
| Sweetgum | `liquidambar-styraciflua` | `sweetgum` | cone |
| Cucumbertree | `magnolia-acuminata` | `cucumbertree` | cone |
| Magnolia | `magnolia-x-soulangeana` and any magnolia with no species | `magnolia` | low |
| Fringetree | `chionanthus-virginicus` | `fringetree` | low |
| Seven-son flower | `heptacodium-miconioides` | `seven-son-flower` | low |

The cities misspell several names. Phenology already recognises these in `municipal.ts`. Pass them to city-tree-inventory as aliases too: Heptacodium miconoides, Liquidamber Styraciflua, Zelkova serrata 'Schmidtlow' (the registered name of Wireless), Katsura 'Hanna's heart' and Magnolia var.

### Growth

Each cell is height / crown radius. The crown base is a fixed share of height. Supply these knots to the framework, which interpolates between them.

| Kind | 3 cm | 5 | 10 | 20 | 35 | 55 | 90 | Base share |
|---|---|---|---|---|---|---|---|---|
| Zelkova | 3/0.5 | 3.5/0.7 | 4.7/1.2 | 6.7/2.9 | 10/4.8 | 14/6.8 | 18/8.5 | 0.32 |
| Wireless | 2.7/0.55 | 3.1/0.8 | 4/1.5 | 5.4/3.2 | 6.6/4.8 | 7.3/5.5 | 7.3/5.5 | 0.32 |
| Yellowwood | 2.8/0.6 | 3.4/0.8 | 4.3/1.2 | 6.2/2.9 | 9.5/5.5 | 11.5/6.3 | 13.5/6.7 | 0.22 |
| Maackia | 2.5/0.5 | 3/0.7 | 4/1.4 | 5.8/2.7 | 7.6/3.8 | 8.7/4.4 | 9.1/4.6 | 0.28 |
| Hardy rubber | 2.7/0.5 | 3.3/0.75 | 4.5/1.4 | 7/2.8 | 10/4.5 | 13/6 | 16/7.2 | 0.28 |
| Katsura | 2.9/0.5 | 3.5/0.7 | 4.6/1.2 | 6.6/2.1 | 9.4/3.4 | 14/5 | 17/6.5 | 0.15 |
| Black gum | 2.8/0.45 | 3.4/0.7 | 5.3/1.6 | 9.2/3.4 | 12/4.3 | 14.5/4.9 | 17/5.3 | 0.18 |
| Sweetgum, cucumbertree | 2.9/0.5 | 3.5/0.7 | 5.5/1.4 | 10/3.4 | 14/5 | 17.5/6.1 | 20/7 | 0.18 |
| Magnolia | 2/0.5 | 2.4/0.8 | 3.2/1.5 | 4.9/2.7 | 6.8/4.3 | 8.3/5.6 | 9/6.2 | 0.12 |
| Fringetree | 2/0.6 | 2.4/0.9 | 3.4/1.6 | 4.8/2.5 | 6/3 | 6.1/3.05 | 6.1/3.05 | 0.12 |
| Seven-son | 2.2/0.5 | 2.7/0.7 | 3.8/1.1 | 5.2/1.6 | 6.1/1.8 | 6.1/1.83 | 6.1/1.83 | 0.15 |

The young and middle columns are chosen, then compared with the 2019 height raster. The last columns stay at or below the published mature sizes, except that magnolia's width follows the clear local trees, which reach a radius of 6 m or more. The base shares are chosen from the described habits.

Against open Kitchener trees, the mean absolute height error is 1.04 m for 18 zelkovas of 9 cm and more, 0.62 m for 4 yellowwoods of 12 cm and more, 1.66 m for 4 katsuras of 24 cm and more, 1.21 m for 2 sweetgums, 0.35 m for 1 black gum and 4.28 m for 5 magnolias of 20 cm and more. Some magnolia samples pick up taller neighbours. Four magnolias that stand clear read 7.9 m at 63 cm, 8.7 m at 42 cm, 6.4 m at 33 cm and 4.9 m at 21 cm, and the curve follows them. No usable local sample exists for maackia, hardy rubber, fringetree or seven-son flower, so those rows rest on the published sizes alone.

Below 3 and above 90 cm use the end column for the crown and the true diameter for the stem.

### Which size a tree gets

1,198 of the 1,697 rows have no diameter. A mapped height is often not a measurement either. `tools/canopy.mjs` starts from an estimate e = clamp(2.36 + 0.332d, 3.65, 22), or e = 7 without a diameter, and limits a laser height to between min(0.73e, 6.3) and 1.66e + 1. A mapped height equal to e or either limit is a product of that formula. Without a diameter those three values are 7, 5.11 and 12.62 m.

Use this order for each tree.

1. A diameter above 0 and at most 250 cm wins and is never changed.
2. Test a mapped height against e and both limits, within 0.006 m to allow for rounding. If it matches one, or there is no mapped height, there is no reading. Otherwise it is a reading. Without a diameter, invert the kind's curve at that height and clamp the result to 3 through 35 cm. The upper value is chosen because these are mostly recent plantings.
3. Divide the reading by the curve height at the diameter now known. Keep the reading if the result is from 0.6 to 1.6. Otherwise discard it, because a taller neighbour probably raised it, and discard any diameter that was inverted from it. The range is chosen.
4. If a diameter is still missing, draw one. Without a kept reading, take height from the curve.

For the draw, compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `specialty-diameter`, divided by 4294967296. Interpolate linearly between these quantiles.

| Quantile | 0 | 0.25 | 0.50 | 0.75 | 0.90 | 1 |
|---|---|---|---|---|---|---|
| Drawn d (cm) | 3 | 5 | 7 | 12 | 20 | 30 |

One table serves all kinds because most have too few measurements for their own. It is chosen slightly larger than the measured rows, whose middle value is 5 cm and 90 percent value 18 cm, because newly planted trees are the most likely to have been measured. Mark every drawn or inverted size `inferred`.

Of the 39 trees on today's map, 10 keep a reading, 2 have a reading that is rejected and 27 have only the formula. For example:

- Zelkova `w-10352264` has a mapped height of 7 m, the estimate. Its u is 0.526293, so d = 7 + 5 × 0.026293/0.25 = 7.526 cm, and its height is 3.5 + (2.526/5) × 1.2 = 4.106 m.
- Black gum rows 3081 and 2929 have 3 cm, for a curve height of 2.8 m. Row 3081 has a reading of 6.55 m, which is 2.34 times that, so it is rejected. Row 2929 has 4.34 m, which is 1.55 times, so it is kept.

### Trunks and branches

Keep the framework's ring at 1.3 m, its taper, its foot flare of 1.3, its wind weights of 0.16, 0.24, 0.32 and 0.28, and its arrangement of 12 limbs, 36 laterals, 72 shoots and 288 leaf sprays. Override these values, which are chosen from the described habits and the photographs.

| Value | Vase | Round | Oval | Cone | Low |
|---|---|---|---|---|---|
| Limb angle from vertical, lowest to highest | 40° to 20° | 65° to 25° | 45° to 18° | 88° to 45° | 60° to 25° |
| Limb base radius, share of parent | 0.45 | 0.38 | 0.30 | 0.28 | 0.40 |
| Zone where limbs start, share of height | 0.12, just above the crown base | whole crown | whole crown | whole crown | whole crown |
| Crown radius at 0, 0.25, 0.5, 0.75 and 1 of crown height | 0.18, 0.50, 0.80, 1, 0 | 0.60, 0.95, 1, 0.78, 0 | 0.75, 1, 0.90, 0.60, 0 | 0.85, 1, 0.74, 0.42, 0 | 0.55, 0.90, 1, 0.80, 0 |

Interpolate the angle linearly by limb row. Between 0.75 and 1 the crown closes in a rounded cap.
Variants A and B differ in limb turns and small bends. A tree already on the map keeps the variant drawn in `src/trees.ts`, and a new tree uses the framework's hash. Variant B of the oval shape also splits into two leaders at 1.45 m, just above the ring, because katsura often forks low.

**The low shape has three stems.** They divide 0.4 m above ground, 120 degrees apart, and each leans outward 18 degrees up to 1.5 m, then 8 degrees above that. Each has a radius at 1.3 m of R/√3, where R = d/200. Together they have the cross-section area of one stem of diameter d. The framework installs one collision circle per distinct stem. Place each at the stem's axis 1 m above ground, which is 0.6 × tan 18° = 0.195 m from the centre. Each uses its own largest exposed radius with the framework's 0.085 m minimum. Neither city says how it measures a multi-stem tree, so equal area is chosen.

Give detached wood 460 kg/m³ for black gum and sweetgum and 628 for yellowwood, from the sources. Use 640 for zelkova, 650 for maackia, 600 for hardy rubber, fringetree and seven-son flower, 430 for katsura and 450 for magnolia and cucumbertree. Those figures are chosen from general knowledge and only affect fallen pieces.

### Bark

| Kind | Young bark | Mature bark | Diameters over which it changes |
|---|---|---|---|
| Zelkova | #7f7a70, smooth with fine pale dashes | #7b7a66 plates with cracks to 3 mm and pores #a8603c | 20 to 45 cm |
| Yellowwood | #8f8d86, smooth | #85837c, finely pebbled to 1 mm | 25 to 55 cm |
| Maackia | #7a5638 with a dull bronze sheen, peeling edges | #5d4a3a with splits #a56a3c in a loose diamond net | 8 to 22 cm |
| Hardy rubber | #857a6b, shallow lines | #766e62 ridges, 6 mm deep | 10 to 30 cm |
| Katsura | #7c6f61, shallow lines | #8d8270 long strips over #7a5540 | 15 to 35 cm |
| Black gum | #7d776e, shallow lines | #5f5c57 small blocks, 10 mm deep | 12 to 35 cm |
| Sweetgum | #8a7f73, shallow lines | #857872 corky ridges, 10 mm deep | 10 to 30 cm |
| Magnolia, cucumbertree | #8e8c87, smooth | #85837d with small warts | 20 to 50 cm |
| Fringetree | #857b6e, smooth | #796f63 with thin scales | 8 to 20 cm |
| Seven-son | #b59d7d with fine strips | #b8a589 strips over #8a6a4c | 4 to 12 cm |

Colours are chosen by eye from the photographs and descriptions. Depths and diameter ranges are chosen. The blend is 0 at the first diameter, 1 at the second and linear between them. For katsura and seven-son flower also model 40 loose strip ends between 0.3 and 2.2 m above ground as thin bent pieces, lifted 6 to 15 mm. Scale the lift by the blend.

### Leaves

| Kind | Shape | Blade, length × width | Arrangement | Opening | Summer |
|---|---|---|---|---|---|
| Zelkova | narrow oval with even single teeth | 55 × 25 mm | alternate, in flat rows | #a7b763 | #5b8244 |
| Yellowwood | compound, 7 to 9 smooth leaflets, the end one largest | leaf 250 mm, leaflet 95 × 50 mm | alternate, leaflets alternate | #b3c56e | #74a04e |
| Maackia | compound, 7 to 11 smooth leaflets | leaf 250 mm, leaflet 57 × 30 mm | alternate, leaflets opposite | #b4bfa0 | #64894c |
| Hardy rubber | long pointed oval, toothed, glossy, hanging | 140 × 65 mm | alternate | #a3bb62 | #4a7438 |
| Katsura | heart with round fine teeth | 70 × 60 mm | opposite pairs | #a5707a | #6f9478 |
| Black gum | smooth-edged oval widest past the middle, glossy | 100 × 45 mm | alternate, crowded at tips | #a8b45c | #4d7a3a |
| Sweetgum | star with 5 pointed lobes, some with 7 | 140 × 140 mm | alternate | #a9bd62 | #5e8c45 |
| Magnolia, cucumbertree | smooth-edged oval widest past the middle | 130 × 75 mm | alternate | #b0bf72 | #6a8f4c |
| Fringetree | smooth-edged oval | 130 × 60 mm | opposite pairs | #a9bb66 | #5f8a45 |
| Seven-son | long heart with three deep parallel veins, drooping | 95 × 55 mm | opposite pairs | #a6ba62 | #56823f |

Lengths lie inside the listed sources, and other widths are chosen. Cucumbertree shares the magnolia blade because the only one is 3 cm thick.

- Blade size never changes with d. A spray covers 0.18 of the crown radius, with a minimum of 0.10 m, or 0.25 m for the two compound kinds so that one whole leaf fits. A sapling has few whole blades. Never scale a blade to fill a gap, and remove any blade that the spray edge would cut.
- Hang hardy rubber and seven-son blades 35 degrees below their twig. Tilt the others by at most 15 degrees.
- For trees of 20 cm and more, sky shows through this share of the leafed crown in a side projection of the export: 3 to 12 percent for katsura, 15 to 30 percent for maackia and yellowwood, and 8 to 20 percent for the rest. The ranges are chosen so that katsura looks dense and compound leaves look light.

The leaf colours are chosen.
### Autumn colours

Pass these rows to `registerPalette` when fall-colour is installed. Each variant is weight, outer colour, inner colour.

| Phenology key | Turning | Variants | Aged |
|---|---|---|---|
| `yellowwood` | #b0b24c | 80 #e0b53a #e6c866; 20 #dba048 #e3bc62 | #98804a |
| `amur-maackia` | #93a05a | 100 #a9ad62 #b4b56c | #857a50 |
| `hardy-rubber-tree` | #8fa05a | 100 #9fab66 #a9b274 | #7d7a52 |
| `zelkova` | #9fa048 | 45 #d2a63e #d9bc5c; 30 #b5623a #c98a4c; 25 #8c3436 #a8563e | #8a6e42 |
| `wireless` | #a8703c | 100 #b03228 #c8503a | #7c4634 |
| `black-gum` | #8e5a34 | 75 #b41e20 #cc4a28; 25 #d9762c #dfa046 | #6a3230 |
| `sweetgum` | #8e5a34 | 30 #b3312c #c9583a; 25 #7b2f4a #99465a; 25 #d98332 #dfa24c; 20 #d8b53a #e0c85e | #6a3230 |
| `magnolia`, `cucumbertree` | #aeb048 | 100 #c4a04a #ccb06a | #8a6a42 |
| `fringetree` | #a7a545 | 100 #d8bf48 #dfcc6c | #8c6a40 |
| `seven-son-flower` | #8c9a50 | 100 #a4a35a #b0aa6c | #7d7048 |

Keep the row that [fall-colour](fall-colour.md) already gives katsura and Hanna's Heart: turning #b0a24a, peak #e2a044 and #e6b860, aged #a07848. The hues follow the sources. The codes and weights are chosen.
If fall-colour is not built, this item draws the colour. A tree picks its variant with the hash of its ID, a null byte and `specialty-palette`, reading the weights in the order listed. For a zelkova, below 0.45 is gold, below 0.75 is rust and the rest is burgundy. Use mix(summer, turning, 2K) while K is below 0.5 and mix(turning, peak, 2K − 1) above it, where peak is the even mix of the pair. Mix in linear light.

### Through the year

Read G (growth), K (colour) and D (leaf drop) from `plant(phenologyKey, snapshot)`. With no annual shift, all keys share these dates in the built records: leaves open from 25 April to 4 June, colour runs from 1 to 15 October, and leaves fall from 15 October to 20 November. Fall-colour's spec moves black gum to 23 September, 8 October and 4 November and katsura to 22 September, 6 October and 28 October. When it is built, use its dates.

Draw floor(288 × (G − D)) living sprays, adding 0.000001 before each floor in this section to absorb rounding. While K is 0, mix the opening colour to the summer colour by G in linear light. None of these kinds holds dead leaves through winter, so h is 0.

The built records have one generic flower window. Register nine more with `register('tree-yellowwood-katsura-and-specialty', records)`. They are stored under the owner and key, for example `tree-yellowwood-katsura-and-specialty/yellowwood-yearly`. In the built code a key equal to its base throws "missing or cyclic base". Each record also needs its own `name`, equal to its key, or `identify` becomes ambiguous for the common name. Leave aliases out.

Read only `flower` and `seeds` from these records.

| Key and name | Base | Flowers: start, peak, end | First `release` window | Second `release` window |
|---|---|---|---|---|
| `yellowwood-yearly` | `yellowwood` | 28 May, 5 June, 14 June | 20 September, 10 October, 20 November | 5 June, 14 June, 1 August |
| `maackia-yearly` | `amur-maackia` | 5 July, 18 July, 5 August | 20 September, 10 October, 20 November | 18 July, 5 August, 5 September |
| `fringetree-yearly` | `fringetree` | 25 May, 3 June, 12 June | 5 September, 20 September, 5 October | 3 June, 12 June, 1 August |
| `seven-son-yearly` | `seven-son-flower` | 25 August, 12 September, 1 October | 5 September, 12 September, 1 October | 5 November, 15 November, 1 December |
| `sweetgum-yearly` | `sweetgum` | 5 May, 12 May, 20 May | 15 January, 1 February, 15 April | 12 May, 20 May, 1 July |
| `gum-yearly` | `black-gum` | inherited, not drawn | 10 September, 25 September, 20 October | 20 May, 1 June, 15 August |
| `katsura-yearly` | `katsura` | 12 April, 20 April, 28 April | 1 October, 20 October, 15 December | 20 April, 28 April, 15 July |
| `rubber-yearly` | `hardy-rubber-tree` | inherited, not drawn | 20 September, 10 October, 15 November | 5 May, 20 May, 15 July |
| `magnolia-yearly` | `magnolia` | inherited 28 April, 5 May, 12 May | 10 September, 25 September, 15 October | 5 May, 12 May, 15 August |

A flower value rises from its start to its peak and falls to its end. A `seeds` value is 0 until the peak of its window and reaches 1 at the end. Call the two values s0 and s1. Except for seven-son flower, the second window is not a release. It shows how far the fruit has grown. Bloom and fruit dates are chosen to fit the months the sources give. All nine records were resolved with the built phenology code in Node without an error.

**Cards.** Each spray can carry one small card. Show floor(N × value) of them.

| Kind | Flower cards, N × flower | Fruit cards | Smallest d |
|---|---|---|---|
| Yellowwood | 144 hanging white chains, 250 mm, #f4f1e4 | 72 × s1 × (1 − s0) flat brown pods, 80 mm, #8b7a55 | 20 cm |
| Maackia | 144 upright spikes, 125 mm, #e6e3c4 | 96 × s1 × (1 − s0) flat pods, 60 mm, #8a7a58 | 8 cm |
| Katsura | 144 tiny red tufts, 8 mm, #a8485a | 96 × s1 × (1 − s0) clusters of 3 pods, 18 mm, #8a9a5c | 12 cm |
| Hardy rubber | none | 96 × s1 × (1 − s0) flat winged seeds, 32 mm, #a9a563 | 15 cm |
| Black gum | none | 96 × s1 × (1 − s0) pairs of berries, 11 mm, #2f3550 | 8 cm |
| Sweetgum | 48 upright green clusters, 50 mm, #b5b568 | 120 hanging spiked balls, 32 mm, see below | 15 cm |
| Magnolia | 100 cups, 120 mm, #f3e3e6 with base #c9718f | 24 × s1 × (1 − s0) knobbly pods, 80 mm, #a0605a | 5 cm |
| Fringetree | 192 loose hanging clusters of strap petals, 150 mm, #f6f5ec | 96 × s1 × (1 − s0) berries, 14 mm, #2c3350 | 5 cm |
| Seven-son | 144 clusters of small white flowers, 120 mm, #f3efe2 | 144 × s0 × (1 − s1) clusters of red calyx lobes, 120 mm, #b8465c | 4 cm |

Counts, colours and smallest diameters are chosen. Zelkova and cucumbertree get no cards, because zelkova flowers and fruit are too small to see and the only cucumbertree is 3 cm.

- **Separate male and female trees.** Katsura, hardy rubber, black gum and fringetree bear fruit only when the hash of the ID, a null byte and `specialty-fruit` is below 0.5. The half share is chosen. Both sexes flower.
- **Yellowwood's heavy years.** Compute p = floor(3 × u) with the word `specialty-year`. A tree blooms fully when (year + p) mod 3 is 0. In the other two years multiply its flower and pod counts by 0.15. The 0.15 is chosen.
- **Sweetgum balls last through winter.** Last year's brown balls number 120 × (1 − s0) and this year's 120 × s1, green #7f9450 until 1 October and brown #5d4a35 after. On 31 December s0 and s1 are both 1 and on 1 January both are 0, so 120 brown balls hang on the same sprays on both sides of midnight.
- **Magnolia cups.** Spring-bloom-sequence draws these when it is installed. Then this item draws no magnolia flowers. Otherwise it uses the same size, colour and share, 0.35 of 288 sprays.

## States and edge cases

**Seasons are computed, never accumulated.** A jump, sleep or reload sets the right state in one published frame and replays nothing. The annual shift of up to 4 days moves every date above.

**Saplings.** 373 of the 499 measured trees are under 10 cm. At 3 cm a tree has a ring radius of 0.015 m, young bark, no cards and full-size blades.

**Legacy circles are larger than the drawn stem.** Existing map trees keep the collision circle they have today. The Amos Avenue zelkova keeps a radius of 0.205 m around a stem drawn at 0.038 m.
**Contradictory names.** City-tree-inventory holds these as unknown. Draw this item's art only if it resolves them to one of these kinds.

- 82 standing Kitchener rows have the Latin name Chionanthus virginicus and the common name Skyline Locust. They are probably honey locusts.
- Waterloo has a yellowwood called "Hawthorn," (`w-10162838`, map row 23), a katsura called "Maackia, amur", two sugar maples called "Maackia, amur" and one sugar maple called "Katsura".

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over the curves. Narrow the crown on that side and keep the stem.

**Overhead wires.** All 15 seven-son flowers in Kitchener stand under wires. Draw every tree in its natural shape. Tree-pruning-and-utility-clearance cuts any tree.

**Damage.** A cut limb takes its leaves and cards with it. Leaves, cards and loose bark touch nothing. Cutting one stem of a low tree leaves the other two and removes only its own circle.

**Loading failure.** An error thrown from `setup` stops every feature and the map. Load and check this item's files inside `setup`, before registering, and catch each error there. Load all files in parallel. Allow the whole set 15 seconds, a chosen limit, then treat what is missing as failed.

- If a shape's mesh fails, register its kinds with the framework's upright template and this item's sizes and colours. Low trees then have one stem and one circle. Report it once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's pointed oval leaf and bark cells with this item's colours.
- If `plant` throws while the game runs, catch it, use the dates above with no shift and report it once. Phenology silently discards errors thrown by its subscribers, so catch them inside this item's listener.

**Stop, restart and late results.** Register every disposer with `ctx.onCleanup`: species, phenology records, palettes, subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts.

**Saving.** Save nothing.

## Interfaces

Put TypeScript in `src/things/tree-yellowwood-katsura-and-specialty/`, with `profile.ts` for tables and `infer`, `season.ts` for the yearly rules, `texture.ts` for the two maps, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, census and checks in `tools/things/tree-yellowwood-katsura-and-specialty/` and exports in `public/assets/things/tree-yellowwood-katsura-and-specialty/`.

### What it uses

Declare `requires` as a getter that lists `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness`, and adds `fall-colour` and `spring-bloom-sequence` only when each is in `catalogue()`. Copy the `installed` test in `src/things/seasonal-phenology/thing.ts`. A listed feature that is not installed stops the whole game.

- **[tree-framework](tree-framework.md), not built.** `registerSpecies`, `tree` and `walk.treeQA`.
- **[city-tree-inventory](city-tree-inventory.md), not built.** `standing(rect, signal)` and `resolveSpecies`, with IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`. It stages the trees.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current`, `subscribe` and `register(owner, records)`, which returns a disposer.
- **asset-pipeline, built.** Import `readAsset` and `loadLevel` from its `index.ts`. It returns no service. The same is true of capture-harness, whose `registerCapture` is imported from its `thing.ts`.
- **material-library, built.** `registerFinish(id, 'vegetation', overrides)` returns a disposer and rejects an id already in use. Its `hash(...ids)` in `catalog.ts` is the FNV-1a hash used here.
- **fall-colour, not built and optional.** `registerPalette(owner, rows)`. It then draws each tree's variant with its own hash.
- **[spring-bloom-sequence](spring-bloom-sequence.md), not built and optional.** It draws the magnolia cups when present.

Two needs go beyond those specs. The [Norway maple](tree-norway-maple.md) and [hornbeam](tree-ironwood-and-hornbeam.md) specs ask for the same hooks, so build each once.

1. **Species size rule, milestone 1.** An optional `infer(record)` function on the framework's species profile. The inventory calls it before staging, and stages these trees again when a profile with `infer` registers later. It may replace a mapped height that equals the map formula. This item also needs it to reject a reading outside the 0.6 to 1.6 range. It never changes a supplied diameter or a reviewed value.
2. **Small spray cards and spring tint, milestone 4.** The per-tree `spray` channel, with counts for each card type, and the `leafTint` multiplier. This item needs up to two card types on one tree at once, such as old and new sweetgum balls or white and red seven-son clusters. Their total never exceeds 288, the number of sprays.

### What it provides

`ctx.get('tree-yellowwood-katsura-and-specialty')` returns:

| Function | Result |
|---|---|
| `form(id)` | Kind, cultivar, shape, variant, diameter, height and the evidence for each |
| `state(id, instant?)` | G, K, D, living sprays, flower and fruit cards, sex, heavy year and mean leaf colour |
| `sizeFor(kind, d)` | Height, crown radius and crown base from the curves |
| `coverage()` | Counts by city, kind, size rule and unresolved record |
| `ready` | A promise that resolves once the loaded trees are bound |

An unknown ID or kind, or a diameter that is not a positive finite number, throws a `RangeError`. Do not wait for `ready` inside `setup`.

These items have no code today, and no check here depends on them.

- **winter-trees** gets the sweetgum balls through `state()`.
- **fallen-leaves** and **airborne-seeds-and-petals** read `state` over an interval. They must not treat the second window as a release, except for seven-son flower.
- **young-planted-trees** uses `sizeFor` below 14 cm and the framework's guard sockets.

### Existing code

Add two lines to `src/main.ts`: an import and a `specialtyTreeQA` getter in the `walk` object, beside `phenologyQA`. Keep `src/canopy.ts`, `src/trees.ts`, `tools/canopy.mjs` and the phenology modules unchanged. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.specialtyTreeQA`. Like `walk.phenologyQA`, it is undefined while the features are stopped. Its overrides live in memory only.

- `form(id, kind, d)` replaces one tree at the same root, with no legacy height or fit and with the collider a new tree of that kind would have. `restore(id)` undoes it.
- `fruit(id, value)` forces the fruit draw.
- `fail(stage, shape?)` makes the next `mesh` or `texture` load fail, or the next `calendar` read throw. `hold(stage)` pauses the next load and returns a function that releases it. Keep both in module memory outside `setup`, so they survive a restart. Both act before the file is requested, so a test never causes a failed network request. The 15 second limit does not run during a hold. It never elapses under the harness, which replaces `setTimeout`, so test it in Node.
- `enable(on)` disposes or renews the species registrations, so the fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, each stem's ring radius and circle, the submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-yellowwood-katsura-and-specialty', adapter)`. It accepts the same `form` and `fruit` settings from a case's `fixtures`. `prepare` and `observe` must return plain JSON values, with `observe` returning null until prepared. Its wait name is `tree-yellowwood-katsura-and-specialty/ready`.

## Coverage

These counts come from the two services as queried on 24 December 2026, without the contradictory rows above.

| Kind | Waterloo | Kitchener | Total | With a diameter |
|---|---|---|---|---|
| Yellowwood | 245 | 50 | 295 | 64 |
| Katsura | 159 | 65, with 6 Hanna's Heart | 224 | 51 |
| Amur maackia | 198 | 6 | 204 | 33 |
| Hardy rubber tree | 285 | 0 | 285 | 53 |
| Zelkova | 124 | 118, with 19 Wireless | 242 | 105 |
| Black gum | 127 | 69 | 196 | 124 |
| Sweetgum | 44 | 73 | 117 | 21 |
| Magnolia | 54 | 33 | 87 | 36 |
| Cucumbertree | 0 | 1 | 1 | 1 |
| Fringetree | 31 | 0 | 31 | 11 |
| Seven-son flower | 0 | 15 | 15 | 0 |
| All | 1,267 | 430 | 1,697 | 499 |

Use these counts, not the wishlist's 1,350 and 420.

Waterloo has 1,090 of its trees on streets, 164 in parks, of which 112 are black gums, and 13 in cemeteries. Kitchener has 261 on boulevards.

The trees occupy 648 cells of 256 m. The densest 100 m circle holds 21 of them, 19 black gums, a sweetgum and a yellowwood, centred at (3447.35, −1789.56), outside today's walkable ground.

On today's map 39 rows match an existing tree: 11 black gums, 8 katsuras, 5 hardy rubber trees, 5 maackias, 5 sweetgums, 4 yellowwoods and 1 zelkova. Seven more stand inside today's world with no map tree: `w-10103218` and `w-10314439` (yellowwood), `w-10149317` (hardy rubber), `w-10254268` and `w-10306535` (katsura), `w-10300628` (maackia) and `w-10378902` (magnolia). The inventory adds those and places the rest as ground pages arrive. Fringetree, seven-son flower and cucumbertree are not in today's world, so the checks show them with `form`.

Milestone 1 adds `node tools/things/tree-yellowwood-katsura-and-specialty/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the size rule used by each row and every unresolved record. If the city data has changed, explain each difference by ID.

## Art direction

**Outline.** Each shape must be recognisable as a black silhouette. At 35 cm the zelkova is a vase, and Wireless is as wide but lower. The yellowwood is a broad round crown, the katsura a dense upright oval, the black gum a tiered cone with level branches and the magnolia a low spreading crown on three stems.

**Surfaces.** Register bark and leaves as overrides of the `vegetation` recipe. Use roughness 0.85 for bark, except 0.60 for the smooth bark of yellowwood and magnolia. Use 0.42 for the upper leaves of hardy rubber and black gum, which the sources call glossy, 0.60 for the other upper leaves and 0.80 for undersides. Use zero metalness.

**Textures.** Use two maps of 4,096 × 2,048, one for colour value with alpha and one for normal with a mask. In BC7 with full mips they use 2 × 11,184,848 bytes = 22.369696 MB. In uncompressed RGBA8 they use 89.478488 MB. Divide each into 32 cells of 512 pixels with 504 usable.

- **10 leaf patches.** One for each kind, with cucumbertree using magnolia's and Wireless using zelkova's.
- **10 barks.** Nine mature barks, with yellowwood and magnolia sharing one, and one young bark tinted for each kind.
- **7 flowers.** Yellowwood, maackia, sweetgum with katsura, magnolia, fringetree, seven-son white and seven-son red.
- **3 fruits.** Pods with winged seeds, berries, and spiked balls with magnolia pods.
- **2 others.** A cut face and a spare.

A leaf patch covers 0.36 m for zelkova and katsura, so one pixel is 0.36/504 = 0.71 mm, fine enough for their teeth. The others cover 0.50 m at 0.99 mm. Store leaves as neutral values and tint them.

**Loading the textures.** `loadLevel` cannot open compressed KTX2 images. Material-library's loader is private, and its `decode` in `codec.ts` accepts only ten square layers. Write a loader in this item's `texture.ts`, using `src/things/material-library/resources.ts` as a pattern only. Check the size and digest, upload BC7 blocks when `EXT_texture_compression_bptc` exists, and otherwise unpack them with a new decoder for one rectangular layer. It may reuse the exported `weights`. Export only BC7 mode 6 blocks, so that it needs one mode.

**Exports.** Export five shapes in A and B at three levels, which is 5 × 2 × 3 = 30 level files. Make each of the ten a separate pipeline model, because asset-pipeline requires all variants of one model to share bounds within 0.001 m. Kinds that share a shape share its position, normal and wind-weight buffers. Store texture coordinates inside one cell and let the loader write one coordinate buffer per kind that points at that kind's cells. Colour, cards and cultivar are values on each tree.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| All wood, with loose bark or extra stems | 2,192 | 560 |
| Leaf sprays | 288 × 16 = 4,608 | 72 × 16 = 1,152 |
| Flower, fruit or twig cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 7,952 | 2,000 |

L2 is four crossed planes, 8 triangles, or the framework's impostor. The low shape gives each stem 12 sides and shares the same wood total. These counts are a design. The framework's ceilings are 8,192, 2,048 and 8.

**Draws and memory.** Eleven species keys have their own coordinate buffers, so the most draws in one pass is 11 × 2 variants × 3 levels × 2 surfaces = 132. Today's world has 8 of the keys, so the most is 96. Limit mesh buffers to 6 MB. This is chosen as twice the hornbeam's 3 MB. Measure the first export and correct it if needed.

**Worst case.** Today's world has 39 + 7 = 46 of these trees. At one level, one pass would draw 46 × 7,952 = 365,792 triangles at L0, 92,000 at L1 or 368 at L2. The densest circle of 21 would draw 166,992, 42,000 or 168.
**Reference.** Render each kind beside the approved backed Arts Quad bench from the [art reference set](art-reference-set.md). If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the zelkova vase and the round street trees",
    "goal": "Export the vase and round shapes with their bark and leaves, register zelkova, Wireless, yellowwood, Amur maackia and hardy rubber tree with the finished tree framework, add the size rule, handle failed files, and show them on Amos Avenue and Old Post Road with collision and test controls in the running game."
  },
  {
    "title": "Add katsura, black gum and sweetgum",
    "goal": "Export the oval and cone shapes, register katsura, black gum, sweetgum and cucumbertree, and show the two park katsuras, the black gum saplings in Clair Lake Park and the sweetgum on Sunshine Avenue at their true sizes."
  },
  {
    "title": "Add the low trees with three stems",
    "goal": "Export the low shape and register magnolia, fringetree and seven-son flower with three leaning stems, one collision circle for each stem, and correct cutting and fallback."
  },
  {
    "title": "Carry every kind through its own year",
    "goal": "Drive opening leaves, flowers, fruit, red calyces, heavy and light yellowwood years and autumn palettes from the phenology dates, including jumps, new year, calendar failure and restart. Until then the trees follow the framework's fallback calendar."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run. Each needs tree-framework, city-tree-inventory and this item's own milestone. The yearly values were computed by running the built phenology code in Node with these records. Positions and ground heights come from the map files, and nobody has yet looked at the views.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case and replace its `id`, `pose`, `when`, `sky`, `cameras`, `stills` and `fixtures`. Set `inputs` to an empty list. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `environment-state` with `{"global":{"wind":[0,0]}}` and `seasonal-phenology` with `{"march":0,"september":0}`. To the four standard waits add `environment-state/published`, `tree-framework/ready` and `tree-yellowwood-katsura-and-specialty/ready`.

The harness's `run.mjs` cannot call `walk` functions partway through or reload the page. Milestone 1 therefore adds `tools/things/tree-yellowwood-katsura-and-specialty/probe.mjs`. It opens the private build as `run.mjs` does, uses `prime`, `settle`, `boundary` and `draw` from `src/things/capture-harness/browser.mjs`, turns reduced motion on with Playwright's `emulateMedia`, and makes the calls listed in each check. Its init script saves the real `performance.now`, `setTimeout` and `clearTimeout` before `prime` replaces them, as `tools/world/findings/spec-tree-framework/baseline.mjs` does. `run.mjs` fails on any failed request. The probe must accept requests aborted by a deliberate stop, and no others.

`walk.things.restart()` does nothing while the features run, so "restart" below always means `walk.things.stop()` first. Await the new start, pass the case's fixtures to `capture.prepare(fixtures, seed)` again, repeat `walk.clockQA.pin(instant, sky)` and then `capture.ready(wait)`. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Yaw 0 faces north and 1.571 faces west. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Amos.** The player stands on the sidewalk of Amos Avenue at (−659.39, 1088.43), ground 7.204, yaw 0.674, pitch 0. Row 2606 is 8.0 m ahead and 2.84 m to the left.
- **Amos Wide.** The camera is at (−660.91, 16.5, 1105.20), yaw 0.262, pitch 0. It is 22 m from row 2606 and shows heights from 4.8 to 28.2 m there, so an 18 m tree on ground at 7.628 fits.
- **Amos Trunk.** The camera is at (−666.6, 8.928, 1085.45), yaw 0, pitch 0. It is 1.5 m from row 2606 at ring height.
- **Old Post.** The player stands on the footpath at (−1041.39, 370.01), ground 11.284, yaw 1.412, pitch 0. Row 910 is 8.0 m ahead and 2.77 m to the left. The trunk of row 615 is 2.8 m clear of the camera's path behind the player.
- **Katsura Park.** The player stands on the grass in Waterloo Park at (1193.39, 125.71), ground 1.842, yaw 1.571, pitch 0. Row 2271 is 14.0 m ahead. Row 2404 is 19.6 m ahead and 9.8 m to the right.
- **Katsura Wide.** The camera is at (1201.39, 9, 125.71), yaw 1.571, pitch 0, 22 m from row 2271.
- **Gum Park.** The player stands on the grass in Clair Lake Park at (−957.49, 514.30), ground 12.437, yaw −1.603, pitch 0. Row 2928 is 8.7 m ahead.
- **Gum Wide.** The camera is at (−952, 22, 523), yaw 0, pitch 0.60. From here tree row 2988 does not cover row 2924.
- **Sunshine.** The player stands on the footpath of Sunshine Avenue at (696.08, 839.10), ground −2.502, yaw 2.105, pitch 0. Row 955 is 6.0 m ahead and 2.1 m to the left.

| Row | ID | Kind | Position | Mapped height | Expected d, height, crown radius |
|---|---|---|---|---|---|
| 2606 | w-10352264 | zelkova | (−666.60, 1083.95) | 7, formula | 7.526 cm, 4.106, 0.953 |
| 910 | w-10184327 | hardy rubber | (−1049.73, 371.48) | 7, formula | 20.468 cm, 7.094, 2.853 |
| 2271 | w-10305153 | katsura | (1179.39, 125.71) | 13.45, reading | 42 cm, 13.450, 3.960 |
| 2404 | w-10305147 | katsura | (1173.77, 115.87) | 8.00, reading | 29 cm, 8.000, 2.880 |
| 2928 | w-10398262 | black gum | (−948.76, 514.58) | 3.65, formula | 3 cm, 2.800, 0.450 |
| 2924 | w-10398239 | black gum | (−945.12, 513.11) | 7.06, formula | 3 cm, 2.800, 0.450 |
| 955 | w-10254581 | sweetgum | (691.98, 843.97) | 7.67, formula | 5 cm, 3.500, 0.700 |

### Checks

1. **Milestone 1, player view.** At Amos capture the player view and Amos Trunk at 0 s. Row 2606 is 4.106 m tall with a crown base of 0.32 × 4.106 = 1.314 m and a ring radius of 0.0376 m. Its near sidewalk edge is 1.84 m from the stem, so a crown radius of 0.953 m leaves 0.89 m clear. The limbs leave the trunk within about 0.5 m of height and spread upward. The bark is smooth and young. At Old Post capture 0 s. Row 910 is a round tree with large dark glossy leaves that hang down, and it reports `inferred`.

2. **Milestone 1, wide view and growth.** Capture Amos Wide at 0 s. From 1 s, one second apart, call `form` on `w-10352264` with each kind at 35 cm: `zelkova`, `wireless`, `yellowwood`, `maackia` and `rubber`. Expect heights of 10, 6.6, 9.5, 7.6 and 10 m and crown radii of 4.8, 4.8, 5.5, 3.8 and 4.5 m. Then set `zelkova` at 3 and 90 cm and expect 3.0/0.5 m and 18.0/8.5 m. Blades keep their listed size each time. In black silhouette the vase cannot be confused with the round shape. At Amos, yellowwood, maackia and hardy rubber can be told apart by leaf and bark. Restore and expect the first image.

3. **Milestone 1, edge case for sizes and names.** Import `infer` from `profile.ts` in Node and pass it detached records. A zelkova with no diameter gives a drawn size for mapped heights of 5.11, 7 and 12.62 m. Maackia row 2677 has a reading of 12.47 m, which inverts beyond the curve and is clamped to 35 cm. 12.47/7.6 = 1.64, so it is rejected and draws 22.023 cm and 6.043 m. Black gum row 3081 is rejected at 2.34 and becomes 2.8 m. Row 2929 keeps 4.34 m at 1.55. Sweetgum row 955 has 1.66 × 4.02 + 1 = 7.673, which rounds to its mapped 7.67, so it uses 3.5 m. A supplied 60 cm is never changed. Pass every distinct name pair from the two queries through `resolveSpecies`. The 82 Skyline Locust rows and the five contradictory Waterloo rows get no kind from this item, and all five misspelled names resolve.

4. **Milestone 1, edge case for collision, wind and failure.** At Amos the legacy circle of row 2606 is 0.326 × 7 × 0.1 × 0.897 = 0.2047 m. With a 0.05 m probe 1 m above ground, expect contact at 0.2537 m from the axis and clearance at 0.2557 m. With wind at [5,0] m/s sample 0, 0.5 and 1.35 s of animation time with `walk.treeQA.setTime`. The trunk does not move and every spray stays joined to its shoot. Then call `fail('mesh', 'vase')`, `walk.things.stop()` and `walk.things.restart()`. `walk.things.ready` is true, `walk.phenologyQA` and `walk.clockQA` answer, the tree uses the framework's upright template at 4.106 m, its trunk is solid and one error is reported. Row 910 still has its real shape. Repeat with `fail('texture')` and expect the real shape with the framework's leaf cells.

5. **Milestone 2, player view.** At Katsura Park capture 0 s. Row 2271 keeps its reading of 13.450 m, with a base of 0.15 × 13.45 = 2.018 m and a ring radius of 0.210 m. It is variant B, with two leaders from 1.45 m. Its bark blend is 1, so loose strips break the trunk's edge. Row 2404 is 8.000 m tall and variant A, with one leader and a blend of 14/20 = 0.70. Leaves are heart-shaped, in pairs and blue-green. At Sunshine capture 0 s. Row 955 is 3.500 m tall with whole star-shaped leaves 140 mm wide and no balls. At Gum Park rows 2928 and 2924 are 2.800 m tall with a ring radius of 0.015 m and oval leaves crowded at the tips.

6. **Milestone 2, wide view.** Capture Katsura Wide and Gum Wide at 0 s. The katsuras are dense ovals. At Amos Wide set row 2606 to `katsura`, `gum` and `sweetgum` at 35 cm in turn. Expect 9.4/3.4, 12.0/4.3 and 14.0/5.0 m. In black silhouette the katsura and the black gum cannot be confused with each other, the vase or the round shape. The black gum's lowest limbs are within 5 degrees of level.

7. **Milestone 2, edge case for small and large trees.** At Amos Trunk set row 2606 to `sweetgum` at 3, 10, 20 and 30 cm. The bark blend is 0, 0, 0.5 and 1. Then use `cucumbertree` at 3 cm and expect 2.9/0.5 m, magnolia blades and no cards. For each kind at 3 cm, no blade is cut by a spray edge and at least one whole leaf shows on each drawn spray. In a side projection of the 35 cm exports, the share of sky lies inside the range for each kind.

8. **Milestone 3, player view.** At Amos set row 2606 to `magnolia`, `fringetree` and `seven-son` at 20 cm in turn. Expect 4.9/2.7, 4.8/2.5 and 5.2/1.6 m. Each has three stems that divide 0.4 m above ground. Each stem has a ring radius of 0.100/√3 = 0.0577 m. The seven-son flower has pale peeling bark, and the magnolia is smooth and grey.

9. **Milestone 3, wide view.** From Amos Wide capture the same three at 35 cm. Expect 6.8/4.3, 6.0/3.0 and 6.1/1.8 m. In silhouette the magnolia is wider than tall and the seven-son flower is narrow, and all three show more than one stem.

10. **Milestone 3, edge case.** With `magnolia` at 20 cm read the circles from `observe`. There are three, each 0.195 m from the centre and 120 degrees apart. The largest exposed radius of each stem is at most 1.3 × 0.0577 = 0.0751 m, so each circle has the minimum 0.085 m. The circle centres are 0.195 × √3 = 0.338 m apart. With a 0.05 m probe expect contact at 0.134 m from a circle centre and clearance at 0.136 m, approaching from outside. Cut one stem with `walk.treeQA`. Its leaves and circle go, and the other two stay. Repair it. Then call `fail('mesh', 'low')`, stop, restart, set the same form again, and expect one solid upright stem and one report.

11. **Milestone 4, player view through the year.** Use a separate case at 12:00 on each date in 2026. At Amos set row 2606 to the kind given, at 35 cm. At Old Post leave row 910 as it is, or set the kind given at 35 cm. Row 910 has a fruit hash of 0.4607 and is female. Row 2404 has 0.4023 and is female. Row 2271 has 0.7335 and bears no fruit.

    | Tree and kind | Date | Expected cards |
    |---|---|---|
    | 2606, magnolia | 5 May, G = 0.25, 72 living sprays | 100 cups, or drawn by spring-bloom-sequence |
    | 2606, yellowwood | 5 June | 144 white chains |
    | 2606, yellowwood | 16 July | 72 × 0.6667 = 48 pods |
    | 910, fringetree | 3 June | 192 white clusters, no berries |
    | 910, fringetree | 16 July | floor(96 × 0.68) = 65 berries |
    | 2606, maackia | 18 July | 144 upright spikes |
    | 2606, seven-son | 12 September | 144 white |
    | 2606, seven-son | 20 September | floor(83.4) = 83 white and floor(60.6) = 60 red |
    | 2606, seven-son | 8 October | 144 red |
    | 2606, seven-son | 20 November | 144 × 0.6875 = 99 red, no leaves |
    | 2606, sweetgum | 16 January | 120 brown balls |
    | 2606, sweetgum | 1 March | floor(120 × 0.6164) = 73 brown balls |
    | 2606, sweetgum | 16 July | 120 green balls |
    | 910, real hardy rubber | 1 November | floor(96 × 0.3883) = 37 seeds, 151 living sprays |
    | 2404, real katsura | 20 April | 144 red tufts, no leaves |
    | 2404, real katsura | 1 November | floor(96 × 0.7854) = 75 pod clusters |

    Clocks go back on 1 November 2026, so noon is 13/25 = 0.52 of the day and D = (17 + 0.02)/36 = 0.472778. The living count is floor(288 × 0.527222) = 151. That case's `when` is 2026-11-01T12:00:00-05:00. If fall-colour is installed, katsura and black gum use its later dates for leaves, so compare those counts with its own answer.

12. **Milestone 4, wide view of autumn.** At 12:00 on 15 October K is 1 and D is 0 without fall-colour. From Amos Wide set row 2606 to each kind at 35 cm. Its palette hash is 0.8066, so expect burgundy for zelkova, orange-yellow for yellowwood, orange for black gum and yellow for sweetgum. Maackia and hardy rubber are a dull green-yellow. From Katsura Wide both katsuras are apricot. From Gum Wide row 2928, hash 0.0151, is scarlet and row 2924, hash 0.8922, is orange. For the 1,000 IDs `w-0000` to `w-0999` the hash gives 459 gold, 293 rust and 248 burgundy zelkovas, computed in Node. If fall-colour is installed it makes the draw, so then compare each tree with its answer.

13. **Milestone 4, edge case.** Row 2606 has a year hash of 0.7058, so p = 2 and (2026 + 2) mod 3 = 0. As a 35 cm yellowwood it shows 144 chains on 5 June 2026 and floor(144 × 0.15) = 21 on 5 June 2027. Set it to `sweetgum` at 35 cm and move from 23:59 on 31 December 2026 to 00:01 on 1 January 2027 with `walk.clockQA.pin(instant, 'Clear')`. Expect 120 brown balls with the same positions and colours before lighting on both sides. Do not compare whole images, because the moon and residents also move. Call `walk.phenologyQA.setDepartures(0, 2)`, a shift of +4 days, pin noon on 5 October 2026 and expect K = 0 without fall-colour. Set it back to (0, 0). Call `hold('texture')`, stop, restart, and stop again while that start waits. Its promise rejects with an `AbortError`, which the probe must catch. Release the hold and restart. Expect one set of trees, one set of colliders, nine keys beginning `tree-yellowwood-katsura-and-specialty/` in `walk.phenologyQA.service.keys()` and no late change. Finally call `fail('calendar')`, pin noon on 15 May 2026 and expect G = 0.5 from the table dates and one report.

14. **Milestone 5, full coverage and wide view.** Run the census against the inventory's pinned releases. With the 24 December data expect 1,267 in Waterloo and 430 in Kitchener, 1,697 in all, with 1,198 inferred diameters, before counting any contradictory row the inventory resolves to these kinds. In the present world expect 39 bound legacy rows, 10 with a kept reading, 2 with a rejected one and 27 on their curves, plus the seven new trees. Load every page, including Kitchener's through a detached reader, in key order and in reverse, and expect the same ID set with no duplicate. Capture Amos Wide before the replay and again after it, in the same build, and expect the same image.

15. **Milestone 5, reduced against full detail.** From Amos, Amos Wide, Katsura Wide, Gum Wide and the travel flight from Amos to (1072, −638), capture the automatic image and the forced full-detail image from the same frozen state. Repeat Amos Wide with one kind of each shape at 35 cm: zelkova, yellowwood, katsura, black gum and magnolia. Use 5 May, 16 July, 15 October and 16 January. Turn reduced motion off for the flight alone. First restore the saved native timers, because the flight waits on `setTimeout` in `src/aerial.ts` and would never end under the harness. Start it with `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15, label: 'Hazel'})`. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. At least one tree must use L1 and one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

16. **Milestone 5, performance.** At Gum Park, 16 July, with the unchanged map trees, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it. Alternate three runs after `enable(false)` and three after `enable(true)` in the same build, and take the middle result of each set. The first set is the baseline. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent, a chosen limit that nobody has timed. Read `renderer.info.render` after the lens draw. These trees use at most 7,952, 2,000 and 8 triangles each at L0, L1 and L2, and at most 96 draws per pass in today's world. Compressed textures use at most 22.369696 MB and mesh buffers at most 6 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, flight drawing and the removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, contradictory names and new trees.
- **seasonal-phenology** owns the leaf dates. **Fall-colour** owns autumn colour within a crown, and **spring-bloom-sequence** owns magnolia flowers, when installed.
- **fallen-leaves** and **airborne-seeds-and-petals** own leaves, petals and fruit after they leave the tree. **Winter-trees** owns snow on branches.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **young-planted-trees** own wire cuts, stumps, stakes and guards.
- **private-and-woodlot-trees** owns trees that no city lists, including most garden magnolias.
