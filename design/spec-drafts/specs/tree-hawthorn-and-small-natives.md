# Hawthorn, witch hazel, pawpaw, nannyberry and alder

## Summary

Eight kinds of small tree in Waterloo and Kitchener look like themselves. Hawthorns are low and tangled, with real thorns, May blossom and red autumn fruit. Witch hazels open yellow ribbons in late October. Pawpaws hang very long leaves. Nannyberries, speckled alders and hop trees grow as clumps, and European alders and Turkish hazels as neat cones. All 766 standing records share four exported shapes, two variants of each and one texture set. Most of the park trees are saplings about 3 cm thick, so the saplings matter more than the old trees.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory, fall-colour and spring-bloom-sequence are written specs with no code. The game now draws mapped trees through `Woods` in `src/trees.ts`, which knows only three kinds, and `src/aerial.ts` paints them as spheres in flight. Their functions named below are promises. Build all of the framework's milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

Web pages and photographs were read in December 2026. Pages without a date here are undated.

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. Take species, position, TREE_TYPE and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. Take species, position, LOCATION, PARK, OVERHEAD_HYDRO, CREATE_DATE and MAP_DBH_CM.
- [Kitchener Crown Height Model 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), a 1 m raster, sampled 24 December 2026 at every Kitchener row. Take heights. A taller neighbour can raise a sample, and trees planted after 2019 have none.
- `public/assets/campus.json` and `tools/canopy.mjs`, read 24 December 2026. They show the 34 trees of these kinds already on the map and how each height was made.

### Hawthorns

- [Photograph of thorns on a dotted hawthorn trunk](https://commons.wikimedia.org/wiki/File:Crataegus_punctata,_branched_thorns_on_trunk.jpg), Nadiatalent, Toronto, 14 November 2012. Take the narrow lifting grey-brown plates and the pale branched thorns.
- [Photograph of a dotted hawthorn's shape](https://commons.wikimedia.org/wiki/File:Crataegus_punctata,_growth_habit.jpg), same source. Take the short leaning trunks, wide level branches and dense zigzag twigs.
- [Go Botany, Crataegus punctata](https://gobotany.nativeplanttrust.org/species/crataegus/punctata/). Blades 30 to 60 mm by 15 to 45 mm, white flowers in flat-topped clusters.
- [NC State Extension, Crataegus crus-galli](https://plants.ces.ncsu.edu/plants/crataegus-crus-galli/). Thorns to 4 inches, flower clusters 2 to 3 inches wide, bark in thin narrow scales.
- [NVK Nurseries, thornless cockspur hawthorn](https://www.nvknurseries.com/plant/Crataegus-crus-galli-Inermis), Dundas, Ontario. Height and spread 4 to 5 m, thornless, red fruit that can last into winter, bronze-red-purple autumn leaves.
- [Ohio State, Winter King hawthorn](https://plantfacts.osu.edu/tmi/Plantlist/cr_ridis.html). Fruit 3/8 inch wide, orange by October, orange-red in November, often lasting into early February. Few thorns, on young trees only. Silvery bark.
- [Oregon State, Crimson Cloud](https://landscapeplants.oregonstate.edu/plants/crataegus-laevigata-crimson-cloud). Thornless, rounded, to 20 feet, single bright red flowers with a white star in the centre.
- [NVK Nurseries, Snowbird hawthorn](https://www.nvknurseries.com/plant/Crataegus-mordenensis-Snowbird). A form of Crataegus x mordenensis: 5 to 6 m by 4 to 5 m, thorny, double white flowers, sparse fruit, yellow in autumn.

### The other kinds

- [NC State Extension, Hamamelis virginiana](https://plants.ces.ncsu.edu/plants/hamamelis-virginiana/). Many stems, 15 to 30 feet tall, smooth light bark, leaves 3 to 6 inches, gold in autumn, four-petalled flowers from October to December.
- [Photograph of witch hazel flowers](https://commons.wikimedia.org/wiki/File:2016-10-17_17_11_49_American_witch-hazel_blossoms_along_Tranquility_Court_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg), Virginia, 17 October 2016. Take the twisted yellow ribbons, bunched tight against red-brown twigs among leaves.
- [NC State Extension, Asimina triloba](https://plants.ces.ncsu.edu/plants/asimina-triloba/). A pyramid 15 to 30 feet tall, hanging leaves 6 to 12 inches long, maroon flowers 1 to 1.5 inches wide before the leaves, fruit 2.5 to 6 inches long from August to October, golden autumn colour.
- [Photograph of pawpaw bark](https://commons.wikimedia.org/wiki/File:PawPaw_bark.jpg), Celerylady, Asheville, February 2011. Take the smooth grey bark with raised brown dots.
- [NC State Extension, Viburnum lentago](https://plants.ces.ncsu.edu/plants/viburnum-lentago/). Height 15 to 18 feet, width 8 to 10 feet, opposite glossy leaves, fruit from pale green through pink to blue-black, orange to purplish-red autumn colour.
- [Minnesota Seasons, nannyberry](https://minnesotaseasons.com/Plants/nannyberry.html). Blooms from mid-May to early June, ripens from late August to late September, and some fruit stays through winter.
- [Wikipedia, Viburnum lentago](https://en.wikipedia.org/wiki/Viburnum_lentago). To 9 m with a 25 cm trunk, flower clusters 5 to 12 cm wide, fruit 8 to 16 mm, specific gravity 0.7303.
- [Go Botany, Alnus incana](https://gobotany.nativeplanttrust.org/species/alnus/incana/). A shrub of many stems, thin bark speckled with pale pores, leaves 40 to 90 mm by 30 to 75 mm, flowers before the leaves.
- [NC State Extension, Alnus glutinosa](https://plants.ces.ncsu.edu/plants/alnus-glutinosa/). A pyramid 40 to 60 feet tall, flat bark plates between shallow furrows, leaves up to 5 by 4 inches, catkins 2 to 3 inches, cones 3/4 inch that stay through winter. Autumn leaves brown or still green.
- [NC State Extension, Ptelea trifoliata](https://plants.ces.ncsu.edu/plants/ptelea-trifoliata/). Height and width 10 to 20 feet with low branches, three leaflets 2.5 to 4 inches long, round papery fruit 1 inch wide that stays through winter.
- [NC State Extension, Corylus colurna](https://plants.ces.ncsu.edu/plants/corylus-colurna/). A dense pyramid, corky grey-brown bark with orange-brown inner layers, leaves about 5 inches, yellow catkins in February or March.
- [Photograph of Turkish hazel bark](https://commons.wikimedia.org/wiki/File:CorylusColurnaBark.jpg), Chhe, July 2009. Take the thick grey flakes and orange patches.
- [Wikipedia, Corylus colurna](https://en.wikipedia.org/wiki/Corylus_colurna). Blades 7 to 13 cm by 6 to 14 cm, catkins 5 to 10 cm, bristly husks 3 cm wide in groups of 3 to 8.

### Wood

- [Basic specific gravity table](https://www.spikevm.com/list/Basic-Specific-Gravity.php): 0.62 for a hawthorn and 0.56 for witch hazel. A search summary of the same site gave 0.517 for European hazel.
- [Wikipedia, Asimina triloba](https://en.wikipedia.org/wiki/Asimina_triloba) and [Ptelea trifoliata](https://en.wikipedia.org/wiki/Ptelea_trifoliata): 0.3969 and 0.8319.
- [The Wood Database, European alder](https://www.wood-database.com/european-alder/): 0.41.

This item adds no player action, so no reference game footage was timed.

## Player experience

Close to the sidewalk of Avondale Avenue stands an old, low hawthorn with level branches and tangled twigs. Up close, pale branched thorns as long as a finger stick out of the flaky trunk. In late May the whole tree is white. In November red berries hang in the nearly bare mesh.

In Clair Lake Park young nannyberries stand about head height, each a few thin stems, with blue-black berries in September.

In late October a witch hazel flowers as its gold leaves fall. Two weeks later yellow ribbons still cling to bare twigs. A pawpaw sapling stands out in summer by its huge hanging leaves.

These results are bad:

- A hawthorn with a smooth trunk, or thorns that are only painted on.
- Thorns on a thornless cockspur or Crimson Cloud.
- A 3 cm pawpaw with tiny leaves, or one so full that no stem shows.
- Witch hazel in flower in April, or flowers floating beside the twigs.
- A shrub planting that looks like one tree copied many times.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score. Thorns look sharp but do not hurt or slow the player.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason beside them or at the head of their table.

### Kinds

Register the species below with tree-framework. Keep one table in `profile.ts` from the inventory key to a kind and a phenology key.

|Kind |Inventory species |Phenology key |Shape |Thorns|
|---|---|---|---|---|
|Hawthorn |`Crataegus`, species not named |`hawthorn` |thorn |full|
|Morden hawthorn |`Crataegus x mordenensis` |`morden-hawthorn` |thorn |full|
|Thornless cockspur |`Crataegus crus-galli var. inermis` |`thornless-cockspur-hawthorn` |thorn |none|
|Crimson Cloud |`Crataegus laevigata 'Crimson Cloud'` |`crimson-cloud` |thorn |none|
|Winter King |`Crataegus viridis 'Winter King'` |`winter-king` |thorn |few, below 14 cm|
|Witch hazel |`Hamamelis virginiana` |`witch-hazel` |clump |none|
|Nannyberry |`Viburnum lentago` |`nannyberry` |clump |none|
|Speckled alder |`Alnus rugosa` |`speckled-alder` |clump |none|
|Hop tree |`Ptelea trifoliata` |`hop-tree` |clump |none|
|Pawpaw |`Asimina triloba` |`pawpaw` |pawpaw |none|
|European alder |`Alnus glutinosa` |`european-alder` |cone |none|
|Turkish hazel |`Corylus colurna` |`turkish-hazel` |cone |none|

Draw unnamed hawthorns as dotted hawthorn, which is thorny, reaches Ontario and has local photographs. The census must label this species a guess.

### Growth

Supply these knots to the framework, which interpolates between them. Each cell is height / crown radius / crown base.

|d (cm) |Hawthorn |Witch hazel |Pawpaw |Nannyberry|
|---|---|---|---|---|
|3 |1.9/0.45/0.5 |1.8/0.6/0.2 |2.2/0.5/0.7 |1.9/0.5/0.3|
|5 |2.5/0.75/0.6 |2.4/0.9/0.3 |3.0/0.8/0.9 |2.6/0.75/0.4|
|8 |3.4/1.25/0.8 |3.1/1.4/0.4 |3.9/1.2/1.1 |3.4/1.0/0.5|
|14 |4.9/2.2/1.1 |3.9/2.0/0.5 |5.6/1.8/1.4 |4.6/1.4/0.8|
|25 |6.6/3.4/1.4 |5.4/2.8/0.6 |8.0/2.7/1.8 |6.5/2.0/1.1|
|35 |7.8/4.3/1.6 |7.2/3.5/0.7 |9.1/3.3/2.0 |7.6/2.4/1.3|
|50 |9.2/5.2/1.7 |8.3/3.9/0.8 |10.0/3.9/2.2 |8.6/2.7/1.4|
|90 |10.0/5.6/1.8 |9.1/4.1/0.9 |11.0/4.3/2.3 |9.0/2.9/1.5|

|d (cm) |Speckled alder |European alder |Hop tree |Turkish hazel|
|---|---|---|---|---|
|3 |2.4/0.6/0.3 |2.9/0.55/0.6 |2.0/0.6/0.4 |2.4/0.4/0.7|
|5 |3.1/0.9/0.4 |3.8/0.85/0.8 |2.6/0.9/0.5 |3.0/0.6/0.9|
|8 |3.9/1.3/0.5 |5.3/1.4/1.0 |3.4/1.3/0.6 |3.9/0.9/1.1|
|14 |5.2/1.9/0.7 |7.6/2.5/1.4 |4.6/1.9/0.8 |5.1/1.5/1.5|
|25 |6.8/2.7/1.0 |9.6/4.0/1.9 |5.8/2.6/1.0 |8.2/2.6/2.0|
|35 |7.6/3.1/1.2 |11.5/4.6/2.3 |6.3/2.9/1.1 |10.2/3.3/2.3|
|50 |8.4/3.4/1.3 |14.0/5.2/2.8 |7.0/3.2/1.2 |12.5/4.2/2.6|
|90 |9.0/3.6/1.4 |18.0/6.1/3.5 |7.5/3.4/1.3 |17.0/5.8/3.2|

- **Hawthorn** follows 22 open Kitchener trees in the height model, with a mean absolute error of 1.231 m.
- **European alder** follows samples of 8.5 m at 18 cm, 8.9 m at 23 cm, 7.5 to 10.0 m at 27 cm and 9.8 m at 28 cm. A 9 cm tree reading 11.2 m is not used, because its crown merges with taller ones.
- **Turkish hazel** follows samples of 4.7 and 5.3 m at 14 cm, 5.6 m at 16 cm, 14.2 m at 30 cm and 11.1 m at 57 cm.
- **Witch hazel** follows samples of 3.6 m at 15 cm, 5.4 m at 21 cm and 7.8 m at 39 cm.
- **Pawpaw, nannyberry, speckled alder and hop tree** have no usable local height. Their curves are chosen inside the sizes in References.

Crown bases are chosen. Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem.

**Garden forms.** Multiply the hawthorn curve's height and radius by a factor that grows with age. The share t is clamp((d − 5)/20, 0, 1), and the multiplier is 1 + t × (factor − 1).

|Kind |Height factor |Radius factor |Reason|
|---|---|---|---|
|Thornless cockspur |0.60 |0.50 |NVK's 4 to 5 m by 4 to 5 m|
|Crimson Cloud |0.65 |0.65 |Oregon State's 20 feet|
|Morden |0.65 |0.50 |NVK's 5 to 6 m by 4 to 5 m|
|Winter King |1 |1 |No factor needed|

### Which size a tree gets

182 of the 766 rows have no positive diameter. `tools/canopy.mjs` starts from an estimate e = clamp(2.36 + 0.332d, 3.65, 22), or e = 7 without a diameter, and limits a laser height to between min(0.73e, 6.3) and 1.66e + 1. A mapped height equal to e or to either limit is a formula product, not a measurement. So a 3 cm sapling is now drawn 3.65 m tall. Of the 34 mapped trees, 32 have such a height. Use this order for each tree.

1. A diameter above 0 and at most 250 cm wins and is never changed.
2. If a mapped height matches e or a limit within 0.006 m, discard it and use the kind's curve.
3. Any other mapped height is a laser reading. Discard it too when it must belong to a taller neighbour: when it is more than twice the kind's curve at a known d, or above the curve's 90 cm height when d is unknown. Otherwise keep it, and invert the curve for a missing d, clamped to 3 through 50 cm.
4. If a diameter is still missing, draw one from the table below.

The inventory passes a diameter it inferred from the legacy height. Treat any diameter whose evidence says inferred as missing in all four rules, or rule 1 would accept it.

Rule 3 rejects the other two. Row 2549 reads 11.27 m, above the hawthorn's 10.0 m limit, and a 12.62 m walnut stands 4.61 m away. Row 2992 is 5.11 m tall but 3 cm thick, with a curve height of 1.9 m. Since 5.11 = 0.73 × 7, it is probably an older formula product. All 34 trees therefore use curves today.

**Collision after a false height.** The present collision circle, `trunkRadius` in `src/canopy.ts`, comes from the mapped height. For row 2549 it is 0.350 m around a stem of ring radius 0.149 m. When rule 2 or 3 discards the height, use the framework's rules for a new tree instead: a circle of 1.3 times the ring radius, at least 0.085 m, and a wind scale of height/10 in place of the legacy crown scale.

**The draw.** Compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `smallnative-diameter`, divided by 4294967296. Interpolate linearly between quantiles, in centimetres.

|Kind |Missing |0 |0.05 |0.10 |0.25 |0.50 |0.75 |0.90 |0.95 |1|
|---|---|---|---|---|---|---|---|---|---|---|
|Hawthorn |68 |1 |3 |3 |3 |5 |18 |29 |30 |47|
|Turkish hazel |25 |9 |11.6 |12 |16 |24 |27 |29.4 |30 |57|

The quantiles come from the measured trees of each kind in both cities. The other kinds have too few.

- **Morden, 8 missing:** 15 + 9u, because its two measurements are 22 and 24 cm.
- **Cockspur, Crimson Cloud and Winter King, 54, 5 and 8 missing:** 3 + 2u. Most rows date from 2024 and 2025, and the thickest measured is 5 cm.
- **Pawpaw, speckled alder and hop tree, 3, 4 and 7 missing:** 3 cm, the usual planting size.

Mark every drawn size `inferred`. For example, row 2549 has u = 0.936550, so d = 29 + 1 × 0.036550/0.05 = 29.731 cm. Its height is 6.6 + 0.4731 × 1.2 = 7.168 m.

### Stems and branches

Keep the framework's ring at 1.3 m, its taper, its foot flare of 1.3 and a round section. Use its broadleaf arrangement of 12 limbs, 36 laterals, 72 shoots and 288 leaf sprays. Override these values, which are chosen to match the described habits.

|Value |Thorn |Clump |Pawpaw |Cone|
|---|---|---|---|---|
|Lowest limb, angle from vertical |88° |45° |65° |80°|
|Highest limb, angle from vertical |40° |15° |30° |40°|
|Sideways bend at each twig joint |25° |8° |5° |5°|
|Limb base radius, share of parent |0.45 |0.70 for side stems, else 0.35 |0.30 |0.28|
|Crown profile at 0, 0.25, 0.5, 0.75, 1 |0.80, 1, 0.95, 0.65, 0 |0.60, 0.85, 1, 0.85, 0 |0.90, 1, 0.75, 0.42, 0 |1, 0.92, 0.66, 0.35, 0|

- **Thorn, variant B** splits into three leaning trunks at 1.45 m, just above the ring, or at half the height of a tree under 2.9 m. This follows the Toronto photograph with one collision circle.
- **Clump.** The recorded diameter belongs to the main stem. Four side stems are framework limbs that leave it 0.25 m above ground, with 0.7 or 0.5 of its radius in turn. Only the main stem collides. Just four recorded clumps are 10 cm or thicker.
- **Nannyberry** leaves and twigs stand in opposite pairs. The other kinds alternate.

Keep the framework's wind weights of 0.16, 0.24, 0.32 and 0.28. Give detached wood these densities in kg/m³: hawthorn 620, witch hazel 560, pawpaw 396, nannyberry 730, hop tree 832, European alder 410 and Turkish hazel 517. Speckled alder borrows the European figure and Turkish hazel borrows the common hazel's.

### Thorns

Model 96 spines as real geometry, each a thin three-sided cone without a base, so 3 triangles.

- **On wood.** 40 spines form 10 clusters on the trunk and lower limbs, between 0.4 and 2.2 m above ground. Each cluster is one spine 40 to 70 mm long with three side spines a third as long. Show them from d = 8 cm.
- **On twigs.** 56 single spines stand on shoots, 40 mm long and 2 mm thick at the base, at 60 to 90 degrees to the twig. Show them at every size.
- **By kind.** Unnamed and Morden hawthorns have all of them. Winter King has 16 twig spines while d is below 14 cm. Thornless cockspur and Crimson Cloud have none.
- **Colour.** #a79c8c on wood and #6a4a3c on twigs, from the thorn photograph.

The lengths are chosen inside NC State's 4 inches for a related species. `state().thorny` tells climbing and hiding items to refuse the tree if they wish.

### Bark

Colours are chosen by eye from the photographs and written descriptions. Relief is chosen for each texture.

|Kind |Young |Mature |Mature surface |Blend from young to mature|
|---|---|---|---|---|
|Hawthorns |#8a8177 |#8b8478 |narrow lifting plates 10 to 25 mm wide, 3 mm deep |clamp((d − 8)/14, 0, 1)|
|Winter King |#9a9a92 |#a3a29a |the same plates with orange #a5714a between |clamp((d − 8)/14, 0, 1)|
|Witch hazel |#8f867a |#8f867a |smooth, with faint pale pores |0|
|Pawpaw |#8d8278 |#8d8278 |smooth, with brown dots 2 to 4 mm wide, raised 0.5 mm |0|
|Nannyberry |#6f655c |#5a524c |small square blocks 8 to 15 mm wide, 2 mm deep |clamp((d − 6)/9, 0, 1)|
|Speckled alder |#6b4f43 |#6b5a50 |smooth, with level pale dashes #b7a894, 4 to 10 mm long |0|
|European alder |#6f6a56 |#5e574c |flat plates between furrows 5 mm deep |clamp((d − 10)/20, 0, 1)|
|Hop tree |#857465 |#857465 |the witch hazel cell, tinted |0|
|Turkish hazel |#9a8f80 |#978c7c |thick flakes 10 to 30 mm wide, 5 mm deep, with patches #a8683c over 8 percent |clamp((d − 6)/14, 0, 1)|

### Leaves

Blade sizes are in metres, inside the listed ranges where References gives one, and the rest are chosen.

|Kind |Length × width |Shape |Opening |Summer|
|---|---|---|---|---|
|Unnamed, Crimson Cloud, Winter King and Morden |0.050×0.040 |wedge base, shallow lobes, toothed |#a5b862 |#5f8344|
|Thornless cockspur |0.055×0.025 |narrow, widest near the tip, glossy |#9fb55a |#3f6b38|
|Witch hazel |0.100×0.070 |lopsided base, wavy edge |#a9b866 |#64874a|
|Pawpaw |0.250×0.110 |plain edge, widest past the middle, hanging |#b0bd62 |#6c9148|
|Nannyberry |0.075×0.038 |fine teeth, short tip, glossy |#a8a75a |#55803f|
|Speckled alder |0.075×0.055 |double teeth, pressed veins |#a0ae5c |#5a7d47|
|European alder |0.085×0.075 |round, with a notched tip, glossy |#9db058 |#48703a|
|Hop tree |3 leaflets, each 0.090×0.038 |plain edge, glossy |#abbb60 |#568040|
|Turkish hazel |0.110×0.100 |heart-shaped, double teeth |#a6b762 |#587f42|

- Blade size never changes with d. A spray covers 0.18 of the crown radius, but at least 0.10 m and 1.2 times the blade length, so a sapling's small sprays hold a few whole blades.
- **Thin young pawpaws.** Use only N = floor(288 × clamp(d/14, 0.3, 1)) spray positions, spread evenly through the framework's order. N is 86 at 3 cm and 288 from 14 cm. N is 288 for every other kind.
- Pawpaw sprays hang so that each blade points 60 to 80 degrees below level.
- For trees of 14 cm and more, sky shows through this share of the leafed crown in a side view of the export: 10 to 25 percent for thorn, clump and pawpaw shapes and 4 to 14 percent for cones. The ranges are chosen so cones read as dense.

**Autumn.** Pass `registerPalette` three rows. Thornless cockspur gets #8e3b2e and #6e3446, Morden gets #cfae3e and #d8bd5a, and witch hazel gets #d9b338 and #e0c154. The other kinds keep the palettes that [fall-colour](fall-colour.md) already assigns. Without fall-colour, use mix(summer, turning, 2K) below K = 0.5 and mix(turning, peak, 2K − 1) above it. Turning is #a9a64c and peak is the even linear mix of the pair. For kinds with no pair here, use these single fallback peaks: hawthorn, Crimson Cloud and Winter King #b5703a, nannyberry #9a4236, both alders #7a7a42, hop tree and Turkish hazel #cdbb50, pawpaw #d6b63c.

### Through the year

Read G (growth), K (colour) and D (leaf drop) from `plant(phenologyKey, snapshot)`. With no annual shift, every key here opens on 25 April, is fully leafed on 4 June, starts to colour on 1 October, turns fully on 15 October and is bare on 20 November. When fall-colour is installed its autumn answer wins. Its spec moves the five hawthorn keys to 25 September, 9 October and 31 October, and shifts every tree by its own offset of up to 4 days.

**Living leaves.** Draw floor(N × (G − D)) sprays. Add 0.000001 before this floor and every floor below, to absorb rounding. These kinds keep no dry leaves in winter.

**Records to register.** The built records have generic flower windows. Register seven more with `register('tree-hawthorn-and-small-natives', records)` and `showy: true`. Read them as `tree-hawthorn-and-small-natives/hawthorn-yearly` and so on. A key must differ from its base, because a record looks for its base among this owner's keys first. Give each its own `name`, equal to its key, because an inherited name makes `identify` ambiguous. Leave aliases out.

|Record key and name |Base |Flowers: start, peak, end |Fruit released: start, peak, end|
|---|---|---|---|
|`hawthorn-yearly` |`hawthorn` |16 May, 26 May, 6 June |1 October, 25 October, 20 December|
|`witch-hazel-yearly` |`witch-hazel` |10 October, 28 October, 25 November |1 October, 15 October, 10 November|
|`pawpaw-yearly` |`pawpaw` |1 May, 12 May, 24 May |5 September, 20 September, 10 October|
|`nannyberry-yearly` |`nannyberry` |18 May, 28 May, 8 June |20 September, 20 October, 15 December|
|`alder-yearly` |`speckled-alder` |20 March, 3 April, 18 April |1 October, 20 October, 10 December|
|`hop-tree-yearly` |`hop-tree` |1 June, 12 June, 24 June |1 October, 20 October, 20 December|
|`turkish-hazel-yearly` |`turkish-hazel` |14 March, 28 March, 12 April |1 September, 20 September, 15 October|

All five hawthorn kinds read `hawthorn-yearly` and both alders read `alder-yearly`. Flowers rise from the start to the peak and fall to the end. s is `seeds[0]`, which is 0 until the release peak and 1 at its end.

The hawthorn window fits Toronto photographs of flowers from 29 May to 2 June. Nannyberry follows Minnesota Seasons. Witch hazel is wider than the built 21 October to 4 November, so flowers outlast the leaves. Turkish hazel follows NC State, moved later for a colder spring. The rest are chosen.

**Cards.** Each of the 288 spray positions can carry one card besides its leaves. Positions 0 to 191 carry flowers or catkins and 192 to 287 carry fruit. Let a = clamp(d/8, 0.4, 1), so young trees carry less.

- Flowers: floor(192 × flower × a) cards.
- Fruit: floor(96 × a × (1 − s)) clusters.
- A tree bears only if the hash of its ID, a null byte and `smallnative-fruit`, made as in the diameter draw, is below 0.75, and d reaches the kind's minimum. The minimum is 2 cm for witch hazel, 3 for nannyberry, speckled alder and hop tree, 5 for hawthorns and pawpaw, and 9 for European alder and Turkish hazel. The minimums are chosen.

|Kind |Flower card |Fruit card|
|---|---|---|
|Unnamed hawthorn, cockspur, Winter King |flat white clusters 50 to 75 mm wide, #f3f0e6 |5 to 8 round fruits, 13 mm; 9.5 mm on Winter King|
|Crimson Cloud |single flowers 15 mm wide, #b8283c with a white star |as hawthorn|
|Morden |double white flowers |one or two fruits, since NVK calls it sparse|
|Witch hazel |bunches of flowers, each with four twisted ribbons 14×1.5 mm, #e3b93c |tan two-part capsules 12 mm long, #a08a68|
|Pawpaw |one hanging cup, 25 to 38 mm wide, #5e2a30 |one to three lobed fruits 65 to 120 mm long|
|Nannyberry |domed creamy clusters 50 to 120 mm wide, #efe9d2 |hanging bunches of oval fruits 12 mm long|
|Speckled alder |hanging catkins 50 to 75 mm long, #b59a48 |woody cones 14 mm long|
|European alder |the same catkins |woody cones 19 mm long|
|Hop tree |small greenish-white clusters 60 mm wide, #d5d9b0 |round papery discs 25 mm wide|
|Turkish hazel |catkins 50 to 100 mm long, #cdb850 |bristly husks 30 mm wide in groups of 3 to 8|

Sizes without a source are chosen to match the same plant's leaves.

**Fruit growth and ripening.** Fruit grows in a straight line to full size over 60 days from the start date. It then blends in linear light between the two dates.

|Kind |Growth starts |Green to ripe |Dates|
|---|---|---|---|
|Hawthorns except Winter King |6 June |#8fa05a to #a8342c |1 to 25 September|
|Winter King |6 June |#8fa05a to #c4482a |1 October to 10 November|
|Nannyberry |8 June |#b9bf7a, then #c9707a halfway, then #2a3048 |15 August to 20 September|
|Pawpaw |24 May |#9db06a to #b5a052 |5 to 20 September|
|Alders |4 June |#7f9450 to #5a4334 |20 September to 15 October|
|Hop tree |24 June |#b4c07a to #b79f72 |20 August to 20 September|
|Turkish hazel |1 June |#98a860 to #8a6a48 |25 August to 20 September|
|Witch hazel |4 June |#8f9c62 to #a08a68 |1 to 20 September|

**Fruit that lasts.** Three rules replace 1 − s in the fruit count.

- Thornless cockspur, Winter King and hop tree keep fruit into winter. Their share falls in a straight line from 1 at the middle of 1 November to 0 at the middle of 1 March, measured in phenology day positions, where the middle is .5. Clock noon on 1 November 2026 is .52, because that day has 25 hours. 1 March is chosen to pass the Winter King source's early February.
- Alder cones and witch hazel capsules stay after their seed is gone. Their share is 1 all year, except that old ones fall in a straight line to 0 from 1 May to 4 June, when the new crop starts.
- From 1 January until the old crop is gone, these fruits, cones and capsules keep last year's full size and ripe colour. All other kinds show no fruit before their growth starts.
- A leap year puts 121 days in the first line, so divide by the true number of days.

**Closed winter catkins.** From 1 October until the flower window opens, bearing alders and Turkish hazels show floor(192 × a) cards of stiff closed catkins, 20 mm long and #7b5a48. From the opening date to the peak they open in position order: the flower rule gives the open cards and the rest stay closed. From the peak onward draw no closed cards.

**Who draws blossom.** This item draws every flower on its own trees. [Spring-bloom-sequence](spring-bloom-sequence.md) must skip these keys, or a tree would carry two sets. Its witch hazel recipe stays for witch hazels that no city lists.

## States and edge cases

**Seasons are computed, never accumulated.** A jump, sleep, reload or fast travel sets the right state in one published frame. The annual shift of up to 4 days moves every phenology date above, but not fruit growth, ripening or lasting fruit.

**New year.** On 31 December D is 1 and on 1 January G, K and D are all 0, so every tree is bare on both sides. Lasting fruit has the same count on both sides of midnight. Witch hazel flowers and all fruit under the s rule are gone before then, even with a shift of 4 days.
**Saplings.** At 3 cm the ring radius is 0.015 m. The framework's slender class keeps the camera from being pushed by the stem. A 3 cm hawthorn has 56 twig spines, whole blades, smooth bark and no fruit.

**Contradictory names.** 28 Waterloo rows pair one of these names with another plant's Latin name: 16 "Abies var" with speckled alder, 5 "Acer campestre" with speckled alder, 5 "Pyrus calleryana" with speckled alder, 1 "Acer saccharum" with hawthorn and 1 "Cladrastis kentukea" with hawthorn. City-tree-inventory holds them as unknown. Draw this item's art only if it resolves them to one of these kinds. Phenology's `identify` calls the Abies rows alder and flags a conflict, so never use its answer to choose the art. Map row 23, `w-10162838`, is one of these rows.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over the curves. Narrow the crown on that side and keep the stem. Remove any thorn that would reach over a sidewalk below 2.2 m, a chosen height that clears a tall person.

**Overhead wires.** In Kitchener 36 of these trees stand under single phase lines, 33 under three phase lines and 4 under house services. Draw their natural shape. Tree-pruning-and-utility-clearance cuts any tree.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, flowers, fruit and thorns with it. If the main stem of a clump is cut below 0.25 m, the whole clump comes down. A dead standing tree shows bark, thorns and bare wood only.

**Collision.** The main trunk is fixed and stops people and vehicles under the framework's rule. Side stems, thorns, leaves, flowers and fruit touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash.

**Loading failure.** An error thrown from `setup` stops every feature and the map, and a slow `setup` holds up every feature that starts after it. Load and check this item's files inside `setup`, before registering, and catch each error there. Load all files in parallel. Allow the whole set 15 seconds, a chosen limit, then treat what is missing as failed. In the capture harness `setTimeout` runs only when `__take.advance` moves time, so this limit never expires during a harness start.
- If a shape's mesh fails, register its kinds with the framework's matching template and this item's sizes and colours. Report it once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's pointed oval leaf and bark cells with this item's colours.
- If `plant` throws while the game runs, catch it, use the dates above with no shift and report it once.

**Stop, restart and late results.** Register every disposer with `ctx.onCleanup`: the kinds, phenology records, palettes, subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released, the framework returns its trees to the fallback in the same frame with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-hawthorn-and-small-natives/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `texture.ts` for the four maps, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, census and checks in `tools/things/tree-hawthorn-and-small-natives/`, and exports in `public/assets/things/tree-hawthorn-and-small-natives/`.

### What it uses

Declare `requires` as a getter that lists `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness`. Add `fall-colour` and `spring-bloom-sequence` only when they are in `catalogue()`. Copy the `installed` test in `src/things/seasonal-phenology/thing.ts`. A listed feature that is not installed stops the whole game, and `ctx.get` throws for one that is not listed.

- **[tree-framework](tree-framework.md), not built.** `registerSpecies`, `tree`, `within`, `raycast` and `walk.treeQA`. It owns run-time meshes, wind, collision, detail choice, damage and flight.
- **[city-tree-inventory](city-tree-inventory.md), not built.** `standing(rect, signal)` and `resolveSpecies`, with IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`. It stages the trees.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current`, `subscribe` and `register(owner, records)`, which returns a disposer.
- **asset-pipeline, built.** Import `readAsset(manifest)` and `loadLevel(asset, variant, level, signal)` from its `index.ts`. It returns no service, so `ctx.get('asset-pipeline')` throws. The same is true of capture-harness, whose `registerCapture` is imported from its `thing.ts`.
- **material-library, built.** `registerFinish(id, 'vegetation', overrides)` returns a disposer and rejects an id already in use. Its `hash(...ids)` in `catalog.ts` is the FNV-1a hash used here.
- **fall-colour, not built and optional.** When it is present, call `registerPalette(owner, rows)` for the three kinds listed above.

Four needs go beyond what those specs promise. Each is a small addition to another item, made in the milestone named.

1. **Size rule, milestone 1.** Add the optional `infer(record)` function to the framework's species profile. The [Norway maple](tree-norway-maple.md) and [ironwood](tree-ironwood-and-hornbeam.md) specs ask for the same hook, so build it once. The inventory must stage these trees again when a profile with `infer` arrives, and `ready` waits for that. This item needs two permissions: `infer` may replace a mapped height that rules 2 and 3 discard, and may then replace the collision circle and wind scale made from that height. It never changes a supplied diameter or a reviewed value.
2. **Active spray positions, milestone 2.** Add an optional `sprays(record)` count to the profile, returning N. Fall-colour and the framework use it in place of 288. Without it a pawpaw sapling is a solid ball of leaves.
3. **Small spray cards and spring tint, milestone 3.** Flowers, fruit and closed catkins share one card per spray, and opening leaves need a colour multiplier for each tree. The Norway maple spec names these `spray` and `leafTint`. Use the same channels.
4. **Blossom skip list, milestone 3.** Add `skipBlossom(owner, keys, state)` to spring-bloom-sequence. It draws no flowers on city trees with those keys, may shed petals from `state`, rejects an unknown key and returns a disposer. This item calls it with `ownsBlossom`. The call must go this way, because this item requires that one. A read the other way would need a circular `requires`.

### What it provides

`ctx.get('tree-hawthorn-and-small-natives')` returns:

|Function |Result|
|---|---|
|`form(id)` |Kind, diameter, height, whether the species was guessed, and the evidence for each|
|`state(id, instant?)` |G, K, D, living, flower and fruit counts, fruit size and colour, `thorny` and mean leaf colour|
|`sizeFor(kind, d)` |Height, crown radius and crown base, with the garden factor applied|
|`coverage()` |Counts by city, kind, size rule and unresolved record|
|`ownsBlossom` |The phenology keys whose flowers this item draws|
|`ready` |A promise that resolves once the loaded trees are bound|

An unknown ID or kind, or a diameter that is not a positive finite number, throws a `RangeError`. Do not wait for `ready` inside `setup`.

Later items may use it: **winter-trees**, **fallen-leaves** and **airborne-seeds-and-petals** read `state`, **young-planted-trees** uses `sizeFor`, and **woodlots-and-understory**, **private-and-woodlot-trees**, **waterloo-park-plantings** and **victoria-park-plantings** place more of these kinds. No check here depends on them.

### Existing code

Add one line to `src/main.ts`: a `smallNativeQA` getter in the `walk` object, beside `phenologyQA`. The build finds `thing.ts` by itself. Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts`, `tools/canopy.mjs` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.smallNativeQA`. Like `walk.phenologyQA`, it is undefined while the features are stopped. Its overrides live in memory only, and `form`, `fruit` and `enable` settings end when the features stop.

- `form(id, kind, d)` replaces one tree at the same root with no legacy height or fit. `restore(id)` undoes it.
- `fruit(id, value)` forces the fruit draw.
- `fail(stage, shape?)` makes the next `mesh` or `texture` load fail, or the next `calendar` read throw. `hold(stage)` pauses the next load and returns a function that releases it. Keep both in module memory outside `setup`, so they survive `walk.things.stop()` and `restart()`. Both act before the file is requested, so a test never causes a failed or cancelled network request. The 15 second limit does not run during a hold. `expire()` ends that limit for the next start, which treats every unfinished load as failed.
- `enable(on)` disposes or renews the species registrations, so the fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, ring radius, spine count, submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-hawthorn-and-small-natives', adapter)`. It accepts the same `form` and `fruit` settings from a case's `fixtures`, and its wait name is `tree-hawthorn-and-small-natives/ready`. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

|Kind |Waterloo |Kitchener |Total |With a diameter|
|---|---|---|---|---|
|Hawthorn, species not named |123 |36 |159 |91|
|Morden hawthorn |10 |0 |10 |2|
|Thornless cockspur |0 |54 |54 |0|
|Crimson Cloud |0 |6 |6 |1|
|Winter King |0 |12 |12 |4|
|Witch hazel |141 |3 |144 |144|
|Pawpaw |118 |1 |119 |116|
|Nannyberry |125 |0 |125 |125|
|Speckled alder |47 |0 |47 |43|
|European alder |0 |10 |10 |10|
|Hop tree |10 |8 |18 |11|
|Turkish hazel |52 |10 |62 |37|
|All |626 |140 |766 |584|

The query takes STATUS Existing in Waterloo and ACTIVE in Kitchener. The wishlist's "about 650" matches 626 plus the 28 contradictory rows, which is 654.

Where they stand:

- **Hawthorn.** 79 street and 44 park trees in Waterloo.
- **Clumps and pawpaw.** Mostly Waterloo park trees, including 46 witch hazels in Bechtel Reserve, 48 pawpaws in Pinebrooke, 37 nannyberries in Moses Springer and 21 in Clair Lake.
- **European alder.** Three Kitchener parks.
- **Turkish hazel.** 28 along University Avenue East.

The densest 100 m circle holds 49 trees, 28 witch hazels and 21 pawpaws in RIM Park, centred at (3017.03, −5271.34), outside today's walkable ground.

On today's map 34 rows share a root with an existing tree: 27 nannyberries, 5 unnamed hawthorns, 1 Morden hawthorn and 1 pawpaw. City-tree-inventory adds the other rows as ground pages arrive. This item binds to every page and invents no tree. Until then witch hazel, alder, hop tree and Turkish hazel can be seen only through `form`.

Milestone 1 adds `node tools/things/tree-hawthorn-and-small-natives/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the size rule used by each row, the count of guessed hawthorn species and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** At 35 cm the hawthorn is wider than tall (8.6 by 7.8 m), flat-topped and tangled. The witch hazel is a loose vase, the pawpaw a slim drooping pyramid, and the cones upright and dense. Each must be recognisable as a black silhouette, with and without leaves.

**Surfaces.** Register bark and leaves as overrides of the `vegetation` recipe with zero metalness. Use roughness 0.85 for plated and flaky bark, 0.60 for smooth bark, 0.45 for the glossy leaves named above, 0.65 for the other upper leaves and 0.80 for undersides. Fruit uses 0.40. These are chosen. There is no text or marking.

**Textures.** Use one leaf sheet 2,048 pixels square and one bark sheet 2,048 by 1,024. Each has a colour map with alpha and a normal map with a mask. In BC7 with full mips they use 2 × 5.592432 + 2 × 2.796240 = 16.777344 MB. In uncompressed RGBA8 they use 67.108864 MB.

- Divide both sheets into 512 pixel cells with 504 usable pixels. The leaf sheet has 16 cells: 9 leaf patches, and 4 cells each split into quarters for 9 flower and catkin cards and 7 fruit cards. Three cells are spare.
- The flower quarters are white hawthorn, Crimson Cloud, Morden, witch hazel, pawpaw, nannyberry, hop tree, open catkins and closed catkins. The fruit quarters are red haws, capsules, pawpaw, nannyberry, cones, papery discs and husks.
- The bark sheet has 8 cells: hawthorn plates, smooth bark, pawpaw, nannyberry, speckled alder, European alder, Turkish hazel and a cut face. Young bark uses the smooth cell, tinted.
- A leaf patch covers 0.36 m, so one pixel is 0.36/504 = 0.71 mm, fine enough for teeth. Store leaves as neutral values and tint them.

**Loading the textures.** `loadLevel` cannot open compressed images, so keep the maps out of the GLB files. Load them in `texture.ts`, following the steps in `src/things/material-library/resources.ts`: check the size and digest, upload BC7 blocks when `EXT_texture_compression_bptc` exists, and otherwise unpack them to RGBA8. Do not call that folder's loaders: `resources.ts` accepts only 512 pixel arrays of ten layers, and `decode` in `codec.ts` always unpacks ten square layers. Write a decoder for one layer of any size. It may import `weights` and, like `decode`, reads BC7 mode 6 only, so export every block in mode 6. The memory figures are arithmetic, not measured.

**Variants.** Export four shapes in A and B at three levels, which is 4 × 2 × 3 = 24 level files. Make each of the eight a separate pipeline model, because `loadLevel` rejects a variant whose bounds differ from its model's by more than 0.001 m. The extra trunks of thorn B are its two lowest limbs, made thicker, so they add no triangles. Kind, garden form, colour, thorns, flowers and fruit are values on each tree and create no extra draw.

**Triangles per tree per pass.**

|Part |L0 |L1|
|---|---|---|
|Leader, 20 sides × 10 segments |400 ||
|Roots, 6×24 |144 ||
|Limbs, 12×5 sides × 4 segments |480 ||
|Laterals, 36×4 sides × 2 segments |576 ||
|Shoots, 72×3 sides |432 ||
|Thorns, 96×3, thorn shape only |288 ||
|All wood |2,320 |560|
|Leaf sprays |288×16 = 4,608 |72×16 = 1,152|
|Flower and fruit cards |288×4 = 1,152 |72×4 = 288|
|Total |8,080 |2,000|

No model has been exported, so these counts are a design. The framework's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes, 8 triangles, or the framework's impostor. The most draws are 8 models × 3 levels × 2 surfaces = 48 per pass. Limit mesh buffers to 3 MB, a chosen figure to correct after measuring the first export.

**Worst case.** If all 34 mapped trees were at one level, one pass would draw 274,720 triangles at L0, 68,000 at L1 or 272 at L2. The densest circle of 49 trees would draw 395,920, 98,000 or 392. Every record in both cities at L2 costs 766 × 8 = 6,128.

**Distance.** Thorns, teeth, berries and ribbons read within 5 m. At 30 m the outline, bloom and fruit still tell the kinds apart. From the flight the crowns keep their width and colour.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the [art reference set](art-reference-set.md). If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow real hawthorns with thorns on Avondale Avenue",
    "goal": "Export the thorn shape with bark, leaves and modelled spines, register the five hawthorn kinds with the finished tree framework, add the size rule and corrected collision circle, handle failed files, and show the hawthorn on Avondale Avenue with test controls in the running game."
  },
  {
    "title": "Add the clumps, pawpaws and cones",
    "goal": "Export the clump, pawpaw and cone shapes, register the other seven kinds with their bark, leaves and young-tree leaf counts, and show the nannyberries of Clair Lake Park at their true size with the other kinds beside them through the test control."
  },
  {
    "title": "Carry the small trees through the year",
    "goal": "Drive opening leaves, blossom, witch hazel ribbons, catkins, ripening and lasting fruit, and autumn palettes from the dates, including jumps, new year, calendar failure and restart. Until then the trees follow the framework's fallback calendar."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. The yearly values came from running the built phenology code in Node with these records, and positions and ground heights from `campus.json` and `ground.bin`. Nobody has seen the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case in `design/specs/capture-harness.md` and replace its `id`, `pose`, `when`, `cameras`, `ticks` and `stills`, and add `fixtures`. Make `ticks` even and no smaller than the last still. Set `inputs` to an empty list, because `quad` walks the player forward and turns. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `environment-state` with `{"global":{"wind":[0,0]}}` and `seasonal-phenology` with `{"march":0,"september":0}`. To the four standard waits add `environment-state/published`, `tree-framework/ready` and `tree-hawthorn-and-small-natives/ready`. The first wait and both fixtures exist today, and milestone 1 delivers the last wait.

The harness's `run.mjs` cannot call `walk` functions mid-case, reload the page or set reduced motion, so milestone 1 adds `tools/things/tree-hawthorn-and-small-natives/probe.mjs`. It opens the private build as `run.mjs` does, uses `prime`, `settle`, `boundary` and `draw` from `src/things/capture-harness/browser.mjs`, turns reduced motion on with Playwright's `emulateMedia`, and makes the calls listed in each check. Between draws, time moves only through `__take.advance`, at 60 ticks a second. Before `prime` runs, the probe keeps the native `setTimeout`, `clearTimeout` and `performance.now`, as `tools/world/findings/spec-tree-framework/baseline.mjs` does.

Trunk and Clair Lake Close stand inside the crowns of larger trees. When a check reads bark, thorns or stems there, hide leaves, flowers and fruit with the framework's mask. If fall-colour is installed, use `walk.fallColourQA` to force every offset to 0, and use its dates wherever a check gives a second count.

Stopping the features also clears every harness fixture and clock pin. After each `walk.things.restart()`, await it, pass the case's fixtures to `capture.prepare(fixtures, seed)` again, repeat `walk.clockQA.pin(instant, sky)` and then `capture.ready(wait)`. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Avondale.** The player stands on the sidewalk at (1010.65, 898.63), ground 1.236, yaw −2.5991, pitch −0.05.
- **Avondale Wide.** The camera is at (1024.68, 8, 900.69), yaw 2.1132, pitch 0. It is 13 m from row 2549 and shows heights from 1.1 to 14.9 m there.
- **Trunk.** The camera is at (1014.83, 2.772, 906.63), yaw 2.1132, pitch 0. It is 1.5 m from row 2549 and 1.3 m above that tree's ground of 1.472.
- **Clair Lake.** The player stands in Clair Lake Park at (−930.71, 852), ground 8.581, yaw 0, pitch 0.
- **Clair Lake Wide.** The camera is at (−930.71, 20, 866), yaw 0, pitch 0.45.
- **Clair Lake Close.** The camera is at (−930.71, 9.239, 847.18), yaw 0, pitch 0. It is 1.5 m from row 3047 and 1.3 m above that tree's ground of 7.939.

Row 2549, the hawthorn, becomes 29.731 cm thick and 7.168 m tall. The five nannyberries are 3 cm thick with a mapped height of 3.65 m, a formula product, and become 1.900 m tall.

|Row |ID |Position|
|---|---|---|
|2549 |w-10318243 |(1013.55, 907.40)|
|3047 |w-10397784 |(−930.71, 845.68)|
|2910 |w-10397786 |(−932.56, 840.02)|
|2949 |w-10397787 |(−921.79, 840.08)|
|2907 |w-10397963 |(−924.68, 836.13)|
|2971 |w-10397966 |(−938.18, 835.37)|

### Checks

1. **Milestone 1, player view.** At Avondale capture the player view and Trunk at 0 s. Row 2549 stands 9.01 m ahead and 2.04 m to the right. It is 7.168 m tall with a crown radius of 3.826 m, a crown base of 1.495 m and a ring radius of 0.1487 m, all marked `inferred`, and its species is marked a guess. The sidewalk's near edge is 1.05 m from the stem and an unnamed service lane's edge is 6.29 − 2.80 = 3.49 m away. Both are inside the crown radius, so the framework must lift or trim the crown there. The road edge, 5.00 m away, is clear. In Trunk, with leaves hidden, the bark is in lifting plates and at least five of the export's 40 wood and 56 twig spines break the trunk's outline. No thorn reaches over the sidewalk below 2.2 m.

2. **Milestone 1, wide view and growth.** Capture Avondale Wide at 0 s. At 1, 2, 3 and 4 s call `form` on `w-10318243` with `hawthorn` at 3, 14, 35 and 90 cm, capturing Trunk and Avondale Wide. Expect heights of 1.9, 4.9, 7.8 and 10.0 m, crown radii of 0.45, 2.2, 4.3 and 5.6 m and ring radii of 0.015, 0.070, 0.175 and 0.450 m. At 5 s use `cockspur` at 35 cm: 7.8 × 0.60 = 4.68 m, radius 4.3 × 0.50 = 2.15 m, no spine. At 6 s use `crimson-cloud` at 35 cm: 5.07 m, 2.795 m, no spine. At 7 s use `morden` at 14 cm, where t is 0.45: 4.9 × 0.8425 = 4.128 m, 2.2 × 0.775 = 1.705 m, 96 spines. At 8 s use `winter-king` at 10 cm, then 14 cm: 16 spines, then none. Blades keep their listed size. Restore at 9 s and expect the image from 0 s.

3. **Milestone 1, edge case for sizes and names.** Import `infer` from `profile.ts` in Node and pass it detached records. An unnamed hawthorn with no diameter, or one marked inferred, gives a drawn size for mapped heights of 5.11, 7 and 12.62 m, which are formula products, and for 11.27 m, which is above 10.0. At 6.00 m it keeps the height and gets d = 14 + 11 × 1.1/1.7 = 21.118 cm. A 3 cm nannyberry at 5.11 m uses its curve height of 1.9 m, because 5.11 is more than 3.8, but keeps a reading of 3.70 m. A supplied 60 cm is never changed. Pass every distinct name pair from the two queries through `resolveSpecies`. The 28 contradictory Waterloo rows get no kind from this item unless the inventory has a reviewed answer for them.

4. **Milestone 1, edge case for collision, wind and failure.** At Avondale read the circle of row 2549. It is 0.29731/2 × 1.3 = 0.1933 m and not the old 0.3498 m. With a 0.05 m probe 1 m above ground, expect contact at 0.2423 m from the axis and clearance at 0.2443 m. A probe that touches only a thorn passes. With wind at [5,0] m/s sample 0, 0.5 and 1.35 s of animation time with `walk.treeQA.setTime`. Branch bending moves no point more than 0.71677 × 0.034 × 5 = 0.1219 m, before leaf flutter, and the trunk does not move. Then call `fail('mesh', 'thorn')`, stop and restart as in Shared setup. `walk.things.ready` is true and `walk.phenologyQA` and `walk.clockQA` answer, the tree uses the framework's template at 7.168 m, its trunk is solid and one error is reported. Repeat with `fail('texture')` and expect real branches with the framework's leaf cells. Repeat with `expire()` and expect the template, the framework's cells and a finished start. Start a fresh page in the probe and expect the real tree.

5. **Milestone 2, player view.** At Clair Lake capture the player view and Clair Lake Close at 0 s. Row 3047 is 6.32 m ahead and rows 2910 and 2949 are about 12 m ahead, 1.85 m to the left and 8.92 m to the right. Each has several thin stems, 1.900 m tall with a crown radius of 0.500 m and a base of 0.300 m, not the 3.65 m drawn today. Whole blades stand in opposite pairs, 0.075 × 0.038 m, and no spray edge cuts one. Neighbours do not look like turned copies.

6. **Milestone 2, wide view.** From Clair Lake Wide at 0 s set rows 3047, 2910, 2949, 2907 and 2971 to `witch-hazel`, `pawpaw`, `speckled-alder`, `hop-tree` and `turkish-hazel` at 25 cm. Expect heights of 5.4, 8.0, 6.8, 5.8 and 8.2 m and crown radii of 2.8, 2.7, 2.7, 2.6 and 2.6 m. Crowns may overlap, so draw each tree's black silhouette alone with the framework's mask, with leaves and then without. Do the same with row 3047 as `european-alder` at 35 cm, 11.5 m tall, at 1 s and `nannyberry` at 35 cm, 7.6 m tall, at 2 s. Clump, pawpaw and cone can be told apart both ways. Set row 3047 to each kind in turn and compare its bark from Clair Lake Close, leaves hidden, with the bark table. Restore at 3 s and expect the image from before the first change.

7. **Milestone 2, edge case for young trees.** At Clair Lake Close set row 3047 to `pawpaw` at 3, 8 and 14 cm at 0, 1 and 2 s. Expect 86, floor(288 × 8/14) = 164 and 288 leaf sprays. At 3 cm the stem shows between the hanging leaves and each whole blade is still 0.250 × 0.110 m. At 3 s set it to `witch-hazel` at 39 cm. Exactly one circle exists, with radius 0.195 × 1.3 = 0.2535 m, and the four side stems collide with nothing. Call `form` with an unknown kind and with d = 0. Both throw a `RangeError` and change nothing.

8. **Milestone 3, player view through the year.** At Avondale leave row 2549 at its own size. Its fruit hash is 0.263405, so it bears. Use a separate case at 12:00 on each date.

   |Date in 2026 |Leaf sprays |Flower cards |Fruit clusters|
   |---|---|---|---|
   |15 January |0 |0 |0|
   |26 May |G = 0.775, 223 |192 white |0|
   |16 July |288 |0 |96 at size 0.667, green|
   |15 October |K = 1, 288 |0 |96, red|
   |10 November |D = 0.72222, 80 |0 |s = 0.28571, 68 red|
   |15 December |0 |0 |s = 0.91071, 8 red|

   Every flower card touches a twig. With fall-colour installed, 15 October has 288 × (1 − 6/22) = 209 sprays and 10 November has none. Flowers and fruit do not change.

9. **Milestone 3, witch hazel.** At Clair Lake Close set row 3047 to `witch-hazel` at 3 cm and use 12:00 on each date. Its fruit hash is 0.024903, so it bears. On 15 October expect 288 gold sprays and floor(192 × 0.27778 × 0.4) = 21 ribbon cards. On 28 October expect 184 and 76. On 15 November expect 40 and 27, and on 25 November 0 and 0. In April expect no flower. Repeat 28 October at 8 cm and expect 192 ribbon cards. Repeat 1 November with `walk.phenologyQA.setDepartures(0, 2)`, a shift of 4 days, and expect 183 and 76. Noon that day is .52, since the day has 25 hours, so D is 13.02/36 and not the 13/36 of 28 October.

10. **Milestone 3, wide view.** From Clair Lake Wide leave the five nannyberries at 3 cm. Rows 3047, 2949, 2907 and 2971 bear and row 2910, with a hash of 0.850854, does not. At 12:00 on 28 May each bearing tree has 237 leaf sprays and 76 flower cards. On 20 September it has 288 and 38 blue-black clusters. On 10 November it has 80 and 24. Then set the five rows as in check 6 and capture 28 March, 3 April, 12 May, 12 June, 30 September and 15 October. The Turkish hazel is at its catkin peak with no leaves on 28 March, and the speckled alder on 3 April. The pawpaw row does not bear, so use `fruit` to force a draw of 0. It is in maroon flower on 12 May and has half its fruit, 48 clusters, on 30 September. The hop tree flowers on 12 June. On 15 October the witch hazel is gold and the alder still green or brown. For the 1,000 IDs `w-0000` to `w-0999` the fruit hash lets 736 bear, computed in Node.

11. **Milestone 3, edge case for the new year, failure and restart.** At Avondale set row 2549 to `winter-king` at 25 cm. Move from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 with `walk.clockQA.pin(instant, 'Clear')`, where the instant is `Date.parse('2026-12-31T23:59:00-05:00')` and then `Date.parse('2027-01-01T00:01:00-05:00')`. Expect 47 fruit clusters, no leaves and the same submitted cards and unlit colours on both sides. Do not compare whole images, because the moon and residents move. At noon on 15 January 2027 the share is 1 − 75/120 = 0.375, so expect 36, and at noon on 1 March expect 0. Call `hold('texture')` and keep the function it returns. Stop and restart, then stop again while that start waits. Its promise rejects with an `AbortError`, which the probe must catch. Release the load and restart as in Shared setup. Expect one set of trees, one collider each, seven keys beginning `tree-hawthorn-and-small-natives/` in `walk.phenologyQA.service.keys()` and no late change. Finally call `fail('calendar')`, pin 26 May 2026 at 12:00 and expect G = 0.775 from the table dates and one report. If spring-bloom-sequence is installed, expect one set of flowers and not two.

12. **Milestone 4, full coverage and wide view.** Run the census against the inventory's pinned releases. With the 24 December data expect the Coverage table: 626 in Waterloo, 140 in Kitchener and 766 in all, with 182 drawn diameters, 159 guessed hawthorns and 28 contradictory rows listed by ID. In the present world expect 34 bound legacy rows, all on their curves: 32 with a formula height and rows 2549 and 2992 with a rejected reading. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Capture Avondale Wide and Clair Lake Wide before the replay and again after it, in the same build, and expect the same images. Check Kitchener pages without walkable ground in a detached reader and list them.

13. **Milestone 4, reduced against full detail.** From Avondale, Avondale Wide, Clair Lake, Clair Lake Wide and the travel flight from Avondale to (1072, −638), capture the automatic image and the forced full-detail image from the same frozen state. Repeat with the Clair Lake rows set as in check 6, on 26 May, 16 July, 28 October and 15 January. For the flight alone, turn reduced motion off, or the player arrives at once, and put the native `setTimeout` and `clearTimeout` back, or the flight's pauses never end. Start it with `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15, label: 'Hazel'})`, the call in `baseline.mjs`. Require identical coverage and alpha and at most 1 of 255 difference in any sRGB channel, including shadows. The flight must use L1 and L2 at least once each. Where a reduced level misses the limit, keep the finer one.

14. **Milestone 4, performance.** At Clair Lake, 16 July, with the unchanged map trees, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it. Alternate three runs after `enable(false)`, the baseline, and three after `enable(true)` in the same build, and take the middle result of each set. No timing exists yet. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. These trees use at most 8,080, 2,000 and 8 triangles each at L0, L1 and L2 and at most 48 draws per pass. Compressed textures use at most 16.777344 MB and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework:** wind, collision, detail choice, cuts, flight drawing and removal of the old tree meshes.
- **city-tree-inventory:** positions, status, contradictory names and new trees.
- **seasonal-phenology** and **fall-colour:** leaf dates and autumn colour.
- **spring-bloom-sequence:** fallen petals and blossom on other trees.
- **fallen-leaves**, **airborne-seeds-and-petals** and **winter-trees:** what has left the tree, and snow on branches.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **young-planted-trees:** wire cuts, stumps, stakes and guards.
- **woodlots-and-understory** and **private-and-woodlot-trees:** trees that no city lists.
- Picking fruit, thorn injuries and birds eating berries.

