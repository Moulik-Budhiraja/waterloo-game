# Tulip tree

## Summary

The tulip tree is a tall, very straight tree with a leaf that looks as if its tip was cut off. In the second week of June it opens green cups with an orange band, high in the crown. The two cities have 1,094 standing records: 497 in Waterloo and 597 in Kitchener, 24 of them a narrow columnar form. Most are young, with a stem of about 5 cm. One species module supplies three shapes, the leaves, the flower cups and the upright seed cones that stay on bare twigs all winter. The tree framework draws them and moves them in the wind.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, wind-field, level-of-detail and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory, fall-colour and spring-bloom-sequence are written specs with no code, so every function of theirs named below is a promise. The game now draws every tree through `Woods` in `src/trees.ts`, which knows three kinds and no species. Build all three framework milestones and both inventory milestones before milestone 1 here.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It has 497 rows with STATUS Existing and a Latin name starting with Liriodendron. Take position, type and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It has 597 ACTIVE Liriodendron rows. Take position, place and MAP_DBH_CM. Of these rows, 357 were created from 2022 to 2026.
- `public/assets/campus.json` and `public/assets/ground.bin`, read 24 December 2026. They give the root, height and ground of the 23 tulip trees already on the walkable map.

### Size and shape

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016, with its [report PSW-GTR-253](https://research.fs.usda.gov/download/treesearch/52933.pdf). It has 135 measured tulip trees: 34 in Berkeley, 37 in Claremont and 64 in Sacramento, California. Take the Berkeley height, crown diameter and leaf area equations, with adjusted R² of 0.892, 0.918 and 0.832. Take crown base from the raw measurements. The dry wood density is 400 kg/m³.
- Kitchener's [2019 Crown Height Model](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), a 1 m raster of height above ground. It was sampled at the Kitchener records on 24 December 2026 and is used to choose between the three USDA cities.
- [Morton Arboretum, tuliptree](https://mortonarb.org/plant-and-protect/trees-and-plants/tuliptree/), read 24 December 2026, undated. Young bark is smooth and grey with shallow white fissures, and old bark is deeply furrowed. Flowers are 2 inches tall and often hidden by leaves. Fruit is brown by October and stays through winter.
- [J. Frank Schmidt, Columnar Tulip Tree](https://jfschmidt.com/all-trees/trees/columnar-tulip-tree/), read 24 December 2026, undated. The grower that introduced the form gives it as 50 feet high and 15 feet wide.

### Leaves, flowers and cones

- [NC State Extension](https://plants.ces.ncsu.edu/plants/liriodendron-tulipifera/), read 24 December 2026, undated. Leaves are 5 to 6 inches with a cut-off tip, on stalks of 2 to 4 inches. Flowers are upright cups of 1.5 to 2 inches with six petals. Fruit is 2 to 3 inches long and 3/4 inch wide. Old bark has flat ridges and pale furrows in diamonds. Buds reach 1/2 inch.
- [US Forest Service silvics, yellow-poplar](https://research.fs.usda.gov/silvics/yellow-poplar), 1990. The text was read in a PDF copy of the printed chapter. First flowers come at 15 to 20 years. In North Carolina a 25 cm tree made 750 cones and a 51 cm tree 3,250. Seed falls from mid-October, most of it in early November, and goes on to mid-March.
- [US Forest Service species review](https://research.fs.usda.gov/feis/species-reviews/lirtul), read December 2026. The trunk is very straight, and winged seeds sit around a central spike.
- Four dated photographs on Wikimedia Commons, viewed 24 December 2026. The [tree in bloom, 18 May 2015](https://commons.wikimedia.org/wiki/File:2015-05-18_12_42_54_Tulip_Tree_in_bloom_along_Terrace_Boulevard_in_Ewing,_New_Jersey.jpg) shows a tall ragged oval with small pale dots. The [winter tree, 9 February 2020](https://commons.wikimedia.org/wiki/File:2020-02-09_15_47_12_A_Tulip_Tree_in_winter_along_Hidden_Meadow_Court_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg) shows one leader to the top and pale cups on the twig ends. The [leaves, 20 July 2020](https://commons.wikimedia.org/wiki/File:2020-07-20_14_34_05_Leaves_in_mid-summer_on_a_Tulip_Tree_along_Tranquility_Court_in_the_Franklin_Farm_section_of_Oak_Hill,_Fairfax_County,_Virginia.jpg) show the outline. The [cones in snow, 15 December 2025](https://commons.wikimedia.org/wiki/File:2025-12-15_14_45_33_Tulip_Tree_fruit_along_a_trail_one_day_after_a_heavy_snowfall_within_Ann_M._Banchoff_Park_in_the_Mountainview_section_of_Ewing_Township,_Mercer_County,_New_Jersey.jpg) show an open cup of outer blades, some with the bare spike in the middle.
- `src/things/seasonal-phenology/` already holds both calendar keys.

This item adds no player action, so no game footage was timed.

## Player experience

In July the player stands on a lawn beside Westmount Road North and looks up at a straight grey trunk that runs unbroken to the top of the crown. The leaves are broad and bright, with two lobes on each side and a flat, notched end. No other street tree has that outline.

In the second week of June the same tree is in flower. At first it looks merely green. Then the player notices pale cups standing upright in the upper half, each with an orange ring inside. They are easier to see from a balcony than from the ground.

In October the crown turns clear gold. By late November it is bare, and brown cones stand upright on the twig ends. Through the winter they open like small wooden tulips. By the middle of May they have fallen.

On newer streets most trees are young, slim and pale-stemmed, with full-sized leaves that look too big for them, and neither flowers nor cones. On Larch Street two columnar trees stand like green posts.

These results are bad:

- A maple leaf, a pointed leaf tip, or leaves that grow bigger with the tree.
- Flowers on a sapling, flowers on the lowest branches, or a crown that turns orange in June.
- Cones that hang down, or that vanish in October.
- A trunk that forks low, or a columnar tree drawn as a squeezed wide one.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the trunk diameter at breast height in centimetres. Values without a named source are chosen, and the reason is given beside them or at the head of their table.

### Forms and shapes

Keep this table in `profile.ts` and pass its calendar key straight to `plant`.

| Form | Species and cultivar | Calendar key | Shape below 20 cm | Shape from 20 cm |
|---|---|---|---|---|
| Tulip tree | liriodendron-tulipifera, none | `tulip-tree` | Young | Tall |
| Columnar tulip tree | liriodendron-tulipifera, fastigiata | `columnar-tulip-tree` | Columnar | Columnar |

- The 20 cm limit is chosen, because Morton calls the tree both pyramidal and oval.
- Waterloo writes the columnar form as `Liriodendron tulipifera Columnar` and Kitchener as `Liriodendron tulipifera 'Fastigiata'`. Both mean 'Fastigiatum', also sold as 'Arnold'. Show that name, but use the cultivar key `fastigiata`, because phenology's `identify` knows `fastigiata` and `columnar` and would send `fastigiatum` to the plain tree. The inventory spec treats "Columnar" as a habit, so its reviewed list needs an entry that sends Waterloo's name to `fastigiata`.

### Growth

The Berkeley equations are

    height          = 2.98011 + 0.35071 d − 0.00194 d²
    crown diameter  = 1.76138 + 0.20441 d − 0.00083 d²

They come closest to Kitchener's own trees. This table compares them with the 2019 crown height model, using median trees.

| Median d (cm) | Trees | Kitchener height / radius | Berkeley | Claremont |
|---|---|---|---|---|
| 20 | 17 | 7.5 / 2.5 | 9.2 / 2.8 | 9.5 / 4.2 |
| 38 | 11 | 12.3 / 4.0 | 13.5 / 4.2 | 14.3 / 6.4 |
| 56 | 6 | 16.6 / 4.5 | 16.5 / 5.3 | 17.8 / 8.1 |

Many diameters were recorded after 2019, so the model's heights should be a little low. Never copy a sampled height onto a record.

Two changes are chosen. At 3 cm the Berkeley crown is 2.37 m wide, which is too wide for a newly planted whip, so that row uses the Sacramento equation, exp(−0.82122 + 2.42335 ln(ln(d + 1) + 0.016795)) = 0.9995 m. Crown base uses rounded medians from all 135 raw measurements, because the Berkeley crown height equation would lift a street tree's crown to 6 m.

The columnar form keeps the height, multiplies the radius by 0.48 and the base by 0.60, then limits height to 15.24 m and radius to 2.286 m, which are Schmidt's 50 feet and half of 15 feet. When the height limit applies, the base shrinks by the same ratio. The 0.48 is chosen so that a tree of 41 cm is 0.30 as wide as it is tall, as Schmidt's sizes are (15/50).

Supply these knots to the framework, which interpolates between them linearly. The table is the definition. Each cell gives height / crown radius / crown base.

| d (cm) | Tulip tree | Columnar tulip tree |
|---|---|---|
| 3 | 4.0148 / 0.4998 / 1.5000 | 4.0148 / 0.2399 / 0.9000 |
| 8 | 5.6616 / 1.6718 / 1.9000 | 5.6616 / 0.8025 / 1.1400 |
| 14 | 7.5098 / 2.2302 / 2.1000 | 7.5098 / 1.0705 / 1.2600 |
| 20 | 9.2183 / 2.7588 / 2.5000 | 9.2183 / 1.3242 / 1.5000 |
| 25 | 10.5354 / 3.1764 / 2.8000 | 10.5354 / 1.5247 / 1.6800 |
| 41 | 14.0981 / 4.3735 / 3.5000 | 14.0981 / 2.0993 / 2.1000 |
| 61 | 17.1547 / 5.5710 / 3.6000 | 15.2400 / 2.2860 / 1.9189 |
| 90 | 18.8300 / 6.7176 / 3.7000 | 15.2400 / 2.2860 / 1.7967 |

When a record supplies a height, that height wins. Multiply the crown base by supplied height divided by curve height, and keep the crown radius from d. Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem, as the framework specifies. The largest record is 58 cm, at 18 Eastwood Drive in Kitchener.

### Which size a tree gets

1. A usable inventory diameter wins. Usable means above 0 and at most 250 cm. If the tree also has a height from the present map, keep that height. This covers 616 trees.
2. With a map height and no usable diameter, use the framework's inverse, d = clamp((H − 2.36)/0.332, 3, 90). This covers 11 trees.
3. With neither, draw a diameter from the table below. This covers 467 trees.

For rule 3 compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `tulip-diameter`, divided by 4294967296. Interpolate linearly between these measured quantiles in centimetres.

| Population, measured trees | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 1 |
|---|---|---|---|---|---|---|---|---|---|
| Kitchener, records created since 2022, 73 | 3 | 4 | 4 | 5 | 5 | 8 | 9.8 | 10 | 23 |
| Waterloo, street trees, 50 | 3 | 3 | 4.8 | 5 | 5 | 10 | 10 | 12.7 | 46 |
| Columnar, both cities, 8 | 3 | 3 | 3 | 3.8 | 5 | 5 | 5 | 5 | 5 |

These groups match the trees that lack a size: 283 of Kitchener's 297 were created since 2022, and 166 of Waterloo's 170 are street trees. The columnar sample is weak evidence. For example, `w-10114027` has u = 0.173171 and draws 4.8 + 0.2 × 0.073171/0.15 = 4.898 cm. `w-10358027`, at 200 Copper Street, has a recorded diameter of 2023, which is probably a year. It counts as missing, has u = 0.392527 and draws 5 cm. Mark every result of rules 2 and 3 `inferred` and never show it as a measurement.

### Trunk and limbs

- Use the framework's stem ring at 1.3 m, foot flare, taper and collision without change. Supply 400 kg/m³ as the limb density.
- Every shape keeps one straight leader to the top of the crown. It never divides, and leans by no more than 1 degree, a chosen limit.
- Give every variant twelve primary limbs, one at a time around the stem. Turn each 137.5 degrees from the one below, with a fixed offset of up to 12 degrees. Variant B starts 70 degrees around from variant A and uses other offsets. Take both sets from the material hash of the variant name and limb index, so exports repeat.
- Give each limb four laterals, each lateral two shoots and each shoot three leaf sprays. This is 12 × 4 × 2 × 3 = 288 sprays, the count that [fall-colour](fall-colour.md) and [spring-bloom-sequence](spring-bloom-sequence.md) use.
- Place the limbs at these live crown fractions and angles from vertical, chosen to match the photographs and spread evenly within a group.

| Limbs | Young: fraction, angle | Tall: fraction, angle | Columnar: fraction, angle |
|---|---|---|---|
| 1 to 3 | 0.02 to 0.16, 62° | 0.00 to 0.12, 80° | 0.00 to 0.14, 28° |
| 4 to 6 | 0.22 to 0.38, 52° | 0.16 to 0.32, 66° | 0.20 to 0.36, 24° |
| 7 to 9 | 0.44 to 0.60, 42° | 0.40 to 0.56, 48° | 0.42 to 0.60, 20° |
| 10 to 12 | 0.66 to 0.84, 28° | 0.62 to 0.80, 28° | 0.66 to 0.84, 14° |

- Use these crown profile multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1. Young is 0.70, 1, 0.78, 0.46 and 0. Tall is 0.80, 1, 0.94, 0.66 and 0. Columnar is 0.80, 1, 0.95, 0.70 and 0. On the tall shape multiply each limb's length by 0.80 to 1.00 from its hash, so the outline is ragged.
- The lowest three limbs of the tall shape sink 15 degrees over their middle third and turn up at the tip. Give each limb 0.36 of the parent radius at its base, because the photographs show light limbs. Keep the framework's default wind weights 0.16, 0.24, 0.32 and 0.28.

### Bark

| Property | Young bark | Old bark |
|---|---|---|
| Colour | #8c8a80 | #756f64, furrows #a29c8e |
| Surface | Smooth, with white upright cracks 2 mm wide and 30 to 80 mm long | Flat ridges 20 to 40 mm wide that join and part in long diamonds |
| Furrow depth | Under 2 mm | 20 mm on a stem of 50 cm, scaled by d/50 and limited to 30 mm |

Mix from young to old by clamp((t − 12)/18, 0, 1), where t is the local thickness in centimetres of the stem or limb. A 12 cm stem is all young, 21 cm is half and 30 cm is all old. The upper stem of an old tree therefore stays pale and smooth. Colours, sizes and limits are chosen within Morton's and NC State's descriptions. Draw the pattern in physical units repeating every 1.00 m, wrapped a whole number of times around the stem, and offset it by a hash of the instance ID. Relief never changes the collider.

### Leaves and shade

- The leaf blade is 0.14 long and 0.15 wide on a stalk of 0.08. It has one pair of lobes near the base and one pair at the end. The end is cut almost straight across with a shallow notch of 0.08 of the length, and the gap between the side lobes reaches 0.30 of the way in. The sizes lie inside NC State's range and the shape follows the July photograph. Leaf size never changes with d.
- A spray covers a radius of 0.14 of the crown radius R, with a minimum of 0.10. Show a share m = min(1, (0.14 R/0.10)²) of the sprays. The smallest tulip tree has R = 0.4998, so m = 0.4896. The smallest columnar tree has R = 0.2399 and m = 0.1128. From R = 0.7143 up, m = 1.
- Fill sprays from a repeating patch 0.504 square with leaves at true size. A mask gives every leaf a number and a centre. Show a leaf whole when its centre lies inside the spray radius and hide it when it does not. The card reaches 0.08 beyond the spray radius so that no leaf is cut.
- Tilt each spray up to 30 degrees and hang the leaves a further 25 degrees below it. Both are chosen.

**Shade.** The Berkeley equation gives 215.5 m² of leaf on a 41 cm tree. Over its crown disc of 60.09 m² that is 3.586 layers. With leaves facing every way, count half of each layer. The light passing is then exp(−0.5 × 3.586) = 0.166. The sprays give 288 × 0.14² = 5.645 layers over the disc, or 0.87 × 5.645 = 4.911 after tilt. A patch cover of 0.365 gives exp(−4.911 × 0.365) = 0.167. Require a measured open share of **0.09 to 0.25**, wood included, over the inner 0.8 of the crown radius, seen from straight above. The range is the target ±0.08, chosen. If an export falls outside, change its patch cover by at most 0.08. The same range applies to both forms.

Shadows use the same cutout leaves as the lens. Build texture mips that keep the cover of every patch at the framework's 0.43 cutoff within 2 percentage points of full size, down to the 8 pixel mip.

| Leaf stage | Colour |
|---|---|
| Opening | #a9bf5a |
| Summer | #6f9d4a |
| Turning | #aeb048 |
| Peak outer, inner | #ddb636, #e1c658 |
| Aged | #92703e |

Autumn colours equal those in fall-colour. The greens are chosen from the photographs. Multiply the underside by the framework's 1.18.

### Through the year

Read every leaf and flower date from `plant(key, snapshot)`, where the snapshot comes from `current()` or `at(instant)`. Both keys have the same dates, and each takes effect at local noon. With no annual shift they are these.

| Event | Date |
|---|---|
| Leaves start to open, growth G = 0 | 25 April |
| Fully leafed, G = 1 | 4 June |
| Flowers, F = 0, 1 and 0 | 6, 13 and 20 June |
| Colour starts, K = 0 | 1 October |
| Fully turned, K = 1, first leaves fall | 15 October |
| Bare, D = 1 | 20 November |

- **Opening leaves.** Draw floor(m × G × 288) full sprays and grow the next one. Mix the opening colour to the summer colour by G in linear light. On 15 May G = 20/40 = 0.5, which gives 144 sprays at m = 1 and the colour #90af52.
- **Autumn.** Once fall-colour is built, its values replace this item's colour and cover through the framework. It keeps these dates but moves each tree by up to 4 days. Until then use mix(summer, turning, 2K) for K below 0.5 and mix(turning, peak, 2K − 1) from 0.5, with peak the even mix #dfbe49. Draw floor(m × (1 − D) × 288) sprays. No leaves are held into winter.
- **Winter.** Show stout twigs with one flat, blunt bud 12 mm long at each tip.

### Flowers

**Who decides.** Phenology decides the dates. [Spring-bloom-sequence](spring-bloom-sequence.md) decides colours, the number of open sprays and the fallen petals. This item decides which trees flower, where in the crown the flowers sit, and the cup model. Look that service up as an optional one, with the `installed(id)` pattern in `src/things/seasonal-phenology/thing.ts`. If it is present, give it the model, the flowering trees and the positions, and draw no flowers here. If it is absent, draw them here by the same rules, without its offset of up to 2 days for each tree and without petal fall.

- **Which trees.** A tree flowers when d is at least 16 cm. Silvics gives the first flowers at 15 to 20 years, and the Berkeley age equation, 2.84107 + 0.89367 × age, gives 16.2 cm at 15 years. Phenology's juvenile condition does not remove flowers, so this rule must do it. By the rules above 80 of the 1,094 trees are large enough: 17 in Waterloo and 63 in Kitchener. No columnar tree is.
- **Where.** Flowers use only the sprays of limbs 7 to 12, which start at 0.40 of the live crown or higher on every shape. That is 144 positions. Take them in the framework's cluster order.
- **How many.** V = min(1, F/0.7) and the number of flower sprays is floor(28.8 × V), because spring-bloom-sequence sets a share of 0.10 of 288. The most is 28. A tree below 30 cm has one cup in each spray and a larger tree has three, 150 to 250 mm apart. The 30 cm limit is chosen so that old trees flower more.
- **The cup.** Six petals 50 mm long and 25 mm wide make an upright cup 50 mm wide on the twig end, clear of the nearest leaf by 30 mm. Petals are #cfd68a with a band #e58a3c between 0.15 and 0.45 of their length. Three pale green sepals bend down below. Inside stand a green cone 25 mm tall and a ring of cream stamens.
- **Opening.** q = F/V runs from 0.7 to 1. The petals lean out from vertical by 35 degrees × q, a chosen angle. From 5 days before F leaves zero, show the same 28 sprays as closed buds 30 mm long in #8fa35c. Each bud is replaced by its cup when that spray opens. After 13 June, a spray that is no longer counted stays empty until cones start on 20 June. It never shows a bud again.

### Cones

**The calendar's seed date is wrong for this item.** Phenology gives both keys the default release window of 8 to 22 October, peaking on 15 October. Silvics has seed falling from mid-October to mid-March, and Morton says the fruit stays through winter. Do not read `seeds`, `release` or `between().seed` for these keys, and do not change phenology. Use the fixed dates below, and let other items read `state` here. Each date means the start of that day, and changes between dates are even.

- A tree bears cones when it is large enough to flower. It has round(96 × clamp((d − 16)/24, 0.25, 1)) cone sprays, from 24 at 22 cm or less to 96 from 40 cm. They use the same 144 positions and the same order as the flowers. Each spray has three upright cones on twig ends. Silvics counted 750 cones on a 25 cm tree. The 288 cones drawn on the largest tree are a chosen limit for cost.
- A cone is 65 mm long and 19 mm wide. It grows from nothing on 20 June to full size on 1 September. It is #9fae5e until then and #b08d5b by 15 October. It weathers from 15 November to #c2a376 on 1 January.
- The share of winged seeds still on a cone is 1 until 15 October, falls to 0.40 on 15 November and to 0.15 on 15 March, then stays. The steep first part matches the early November peak. While the share is above 0.75 draw a closed cone. At or below it draw an open cup of 12 outer blades, 50 mm tall and 55 mm wide, around a bare spike.
- All cones stay until 1 March. Then their number falls to 0 on 15 May. Show floor(share left × sprays). The first to go are the first in cluster order. The dates are chosen so that cups last through winter, as Morton says.

## States and edge cases

**Seasons are computed, never accumulated.** The leaf states are phenology's own: dormant, expanding, full, turning and shedding. A cone is absent, growing, closed or open. A jump, sleep or reload sets the right leaves, flowers and cones in one published frame. The annual shift of up to 4 days moves leaf and flower dates. The cone dates do not shift, so in a late spring a flower can share its spray with a cone under 7 percent of full size. Hide the cone there while the cup shows.

**New year.** The seed share is 0.40 − 0.25 × 47/120 = 0.302 on both sides of midnight, so nothing changes. Cones seen from January to May are last year's crop.

**Two records at one point.** `w-10102462`, 35 cm, and `w-10294186`, with no diameter, share one position at 560 Buckingham Boulevard. City-tree-inventory decides which one stands. Until it does, both are in the counts here.

**Trees that are not standing.** Waterloo has 47 stumped rows, 5 marked for removal and 53 proposed. Kitchener has 81 removed, 143 planned and 78 possible. None of these is drawn here. When the inventory moves a planned tree to standing, it appears by itself with a size from rule 1 or 3.

**A tree that grows past a limit.** When a new release raises d past 16, 20 or 30 cm, the change happens at the next load and never while the player watches.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. Twelve Kitchener trees stand under recorded wires. Draw their natural shape, and tree-pruning-and-utility-clearance cuts them.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, flowers, twigs and cones with it. A cut face shows cream sapwood #d9cfb0 around a yellow-green heart #a9a878, both chosen. A dead standing tree shows bark and bare wood only.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. Leaves, flowers, twigs and cones touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. Flowers do not close at night or in rain.

**Loading failure.** One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` an error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. So load and check this item's files inside `setup`, before registering, and catch each error there. Load them in parallel and treat any not finished after 15 seconds, a chosen limit, as failed, so the start waits no longer than that. In the harness this limit passes only when the driver advances 900 ticks.

- If a shape's mesh fails, register it with the framework's upright template and this item's sizes and colours. Report the shape once with `console.error` and retry on the next page load.
- If the texture set fails, use the framework's bark and leaf cells with this item's colours, and hide flowers and cones.
- Phenology, the framework and the inventory are required. If one is missing or fails to start, the game does not start and no fallback here can run. If a call to `plant` throws during play, catch it, use the dates in the table above with no shift and report it once. An error that escapes `update` makes the host release this item for the rest of the visit.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`: the species, subscriptions, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released after an update error, the framework returns its trees to the fallback in the same frame, with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree, flower and cone.

## Interfaces

Put TypeScript in `src/things/tree-tulip-tree/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-tulip-tree/`, and exports in `public/assets/things/tree-tulip-tree/<model>/`, where the pipeline expects files named `<variant>-l<level>.glb`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in `requires`. Make it a getter, as phenology does, that adds `spring-bloom-sequence` only when that item is installed. That item must not require this one, or the start order has a cycle. Use `ctx.get` only for the clock, phenology, the framework, the inventory and spring-bloom-sequence. It throws for an unlisted feature and for one without a service, such as asset-pipeline.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast`, change receipts and `walk.treeQA`. The inventory stages the trees, not this item.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `resolveSpecies` and `standing(rect, signal)`, whose handles must be released, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`, the cultivar key and the confidence of each dimension. `byMunicipalId` is offline only, so use it in the census and never in the game.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` first. A second subscription with the same owner is an error. Phenology swallows an error thrown by a listener, so catch and report it inside the listener.
- **asset-pipeline, material-library and capture-harness, built.** Import their functions, because they are module exports. `src/things/asset-pipeline/index.ts` has `readAsset` and `loadLevel(asset, variant, level, signal)`, with the budget `section`, which allows 2,048 pixel textures. `src/things/material-library/index.ts` has `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and rejects an ID in use. `src/things/capture-harness/thing.ts` has `registerCapture`.
- **Level-of-detail and wind-field, built**, through the framework.

Three needs go beyond what the framework spec promises. The [plane and sycamore](tree-plane-and-sycamore.md) spec asks for the same three, so build each once in the framework and share it.

1. **Species size rule, milestone 1.** An optional `infer(record)` function in the species profile. The inventory calls it before it passes dimensions, and only for values that came from the general formula. Here its result also names the shape, because the shape depends on d. The inventory starts before this item, so it must wait for the registration or stage these trees again when `infer` arrives.
2. **Spring tint, milestone 3.** A per-tree linear multiplier named `leafTint`, equal to the wanted colour divided by the summer colour for each channel. The largest factor here is 2.50, for red at G = 0.
3. **Small spray cards, milestone 3.** A per-tree `spray` channel for twigs and flowers. Milestone 4 adds a cone count, stage and size to it.

One need goes to spring-bloom-sequence. Its spec lets a species item replace the model of the `tulip-tree` recipe. It must also accept the list of flowering trees and the 144 allowed positions, and then choose its floor(288 × S × V) sprays inside that list. Without this, saplings would flower. Its petal-fall calculation must skip the trees that do not flower.

### What it provides

`ctx.get('tree-tulip-tree')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, shape, calendar key, recorded name, diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, date source (`phenology` or `table`), leaf sprays drawn, mean leaf colour, whether it flowers, open flower sprays, buds, q, cone sprays, cone stage, size and colour, and the seed share |
| `sizeFor(form, d)` | Height, crown radius, crown base and shape from the tables |
| `flowering(id)` | Whether the tree flowers, cups in each spray, and the 144 positions in order |
| `coverage()` | Counts by city, form, shape, size rule, flowering and unresolved record |

An unknown ID or form, or a diameter that is not a positive number, throws a `RangeError`. The service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-tulip-tree/ready`. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

None of the items below has code today. Each hook is an offer, and no check depends on them.

- **spring-bloom-sequence** gets the cup model and `flowering`.
- **fall-colour** gets matching colours and 288 ordered sprays.
- **fallen-leaves** reads the framework's release events and should use the leaf size given here.
- **fallen-branches-and-tree-litter** reads the seed share and the cones left in `state`, for blades and cones on the ground.
- **winter-trees** gets the twigs, cups and full limb geometry for snow.
- **young-planted-trees** uses `sizeFor` below 14 cm and the framework's guard and tie sockets.
- **private-and-woodlot-trees** places trees on private land under its own stable IDs and the `liriodendron-tulipifera` key. None is in the 1,094.

### Existing code

Add one line to `src/main.ts`: a `tulipQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The build finds `thing.ts` by itself.

Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.tulipQA`. Its overrides live in memory only. A reload or a feature restart clears them, except that `fail` and `hold` are kept in the module so that they survive a restart. All file loads happen in `setup`, so a forced failure needs `walk.things.stop()` and then `walk.things.restart()`, which restart every feature. That also clears the clock pin, the environment fixture and the phenology departures.

- `form(id, key, d)` replaces one tree at the same root, with no map height or fit. `restore(id)` undoes it.
- `fail(stage)` makes every `mesh` or `texture` load fail, or every `calendar` read throw, until `fail(null)`. `fail('mesh', shape)` picks one shape.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the species registration without a restart, so the framework's fallback can be timed in the same build.
- `light(id, level)` draws the tree alone, from straight above, in white on black at 1,024 by 1,024 pixels, and returns the open share over the inner 0.8 of the crown radius.
- `observe(id)` returns `form` and `state` plus the drawn ring radius, crown, submitted level, triangles and the live crown fraction of each flower and cone.
- `census()` returns `coverage`.

Register the adapter with `registerCapture('tree-tulip-tree', adapter)`. Its `prepare` takes a list of `form` settings from the case's `fixtures`, `ready('ready')` returns the service's promise, and `dispose` undoes every override. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Form | Waterloo | Kitchener | Total |
|---|---|---|---|
| Tulip tree | 474 | 596 | 1,070 |
| Columnar tulip tree | 23 | 1 | 24 |
| All | 497 | 597 | 1,094 |

The Waterloo query is `STATUS='Existing' AND LATIN_NAME LIKE 'Liriodendron%'`. The Kitchener query is `STATUS='ACTIVE' AND SPECIES_LATIN LIKE 'Liriodendron%'`. Sizes are missing or unusable for 181 Waterloo and 297 Kitchener rows. Of the 616 measured trees, 353 are 5 cm or less, 171 are over 5 and up to 10, 53 are over 10 and up to 20, and 39 are over 20.

By the size rules, 53 trees use the tall shape, 1,017 the young shape and 24 the columnar shape. 80 flower and bear cones.

Waterloo's types are Park 255, Street 230 and Cemetery 12. Kitchener has 338 on boulevards, 129 in city parks, 73 on lawns and 57 in medians, other places or no recorded place. These records cover public land only.

Inside the present walkable boundary lie 25 of the Waterloo rows. 23 of them share a root with a tree already on the map, 21 of the species and 2 columnar. 12 of the 23 have a diameter, and the other 11 have only a map height. City-tree-inventory places the other two, `w-10358190` and `w-10358049`, both 5 cm in Waterloo East Park. It adds the rest as ground pages arrive. Until then, areas without walkable ground are checked as detached records.

Five mapped trees flower and bear cones:

| Row | ID | Position | d | How known | Map height |
|---|---|---|---|---|---|
| 1314 | w-10305257 | (297.36, 681.21) | 20 | Recorded | 9.00 |
| 919 | w-10206148 | (−1047.41, 601.70) | 19.819 | Inferred | 8.94 |
| 973 | w-10257405 | (−1245.57, 93.01) | 19.458 | Inferred | 8.82 |
| 2446 | w-10312684 | (−153.74, 1084.96) | 18.705 | Inferred | 8.57 |
| 855 | w-10192381 | (399.70, 673.63) | 16.024 | Inferred | 7.68 |

Only row 1314 uses the tall shape today.

`node tools/things/tree-tulip-tree/census.mjs OUT` reads the inventory's pinned releases and prints these tables, the size rule and shape used by each row, the flowering trees and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** The tall shape is a ragged oval on a long bare stem, 8.7 m wide on a 14.1 m tree at 41 cm. The young shape is a slim pyramid with open gaps between its limbs. The columnar shape is a narrow post, 4.2 m wide at 41 cm.

**The leaf carries the item.** A single leaf at 3 m must read as a tulip in outline. Seen from below against the sky, the crown shows many square-ended leaves and no points.

**Flowers are a quiet find.** The cups sit a little proud of the leaves, and the orange ring shows only from the side or above. At 10 m a cup is a small pale dot. Do not brighten it to make it easier to see.

**Surfaces.** Register bark, leaves, petals and cones as overrides of the material library's `vegetation` recipe. Use roughness 0.85 for bark, 0.45 for the glossy upper leaf, 0.85 for the underside, 0.60 for petals and 0.90 for cones. These are chosen. Use zero metalness. Wear is limited to brown edges on 5 percent of aged leaves and broken blades on one open cone in four.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels. Eleven are used: two leaf patches, opening leaves, petal, cup interior, twig with bud, closed cone, open cone, young bark, old bark and the cut face. One leaf patch pixel covers 1 mm, so a leaf is 140 by 150 pixels. Store leaves and bark as neutral values and tint them, so both forms share the same maps.

**Variants.** Export young, tall and columnar shapes in A and B at three levels. That is 3 × 2 × 3 = 18 level files. Colour, bark mix, flowers and cones create no extra draw.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| All wood | 2,224 | 600 |
| Leaf sprays | 288 × 12 = 3,456 | 72 × 12 = 864 |
| Twig cards or flowers | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Cone sprays | 96 × 12 = 1,152 | 24 × 12 = 288 |
| Total | 7,984 | 2,040 |

L0 wood is one leader 160, roots 144, limbs 12 × 48 = 576, laterals 48 × 16 = 768 and shoots 96 × 6 = 576. Twig cards are hidden while flowers show. The most flowers are 28 × 3 = 84 cups, at 12 triangles each 1,008 at L0 and at 3 each 252 at L1, so they fit the twig budget. A cone is two crossed cards, or 4 triangles, and a spray has three. The framework's ceilings are 8,192 and 2,048. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 6 variants × 3 levels × 2 surfaces = 36 per pass. No model has been exported, so these counts are a design. The 3 MB limit for mesh buffers is chosen, so measure the first export and correct it.

**Worst case.** If all 23 mapped trees were visible at one level, one pass would draw 183,632 triangles at L0, 46,920 at L1 or 184 at L2. The densest 450 m circle in either city, in the Bechtel park in Waterloo, has 77 of these trees, or 614,768 triangles at L0. With every record in both cities loaded, L2 costs 1,094 × 8 = 8,752 triangles and fits the framework's 16,384 impostor cells.

**Distance.** Within 5 m leaf veins, petal bands and cone blades show. At 30 m the stem is a clear line and winter cones are pale dots.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `public/assets/campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the straight tulip tree beside Westmount Road",
    "goal": "Export the tall variants with one straight leader, two bark stages and four-lobed flat-ended leaves, register the species, apply its growth and size rules, reach the shade target, and show the mapped trees with collision and test controls in the running game. Until later milestones other shapes use the framework's upright template and all trees its fallback calendar."
  },
  {
    "title": "Add young street trees and the columnar form",
    "goal": "Export the young and columnar variants, resolve every record to its form, and show saplings in Waterloo East Park and the two columnar trees on Larch Street at true size."
  },
  {
    "title": "Carry leaves and June flowers through the year",
    "goal": "Drive opening leaves, gold autumn colour, leaf drop and budded winter twigs from the phenology dates, and open the green and orange cups in the upper crown of trees large enough to flower."
  },
  {
    "title": "Stand the cones on bare winter twigs",
    "goal": "Grow, brown and open the upright seed cones on every flowering tree, keep the cups through winter, and drop them between March and the middle of May."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver reduced levels and the flight view with matching images and shade, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. Expected numbers come from the rules above, the present code and the map files. The player positions were traced through the present map code for blocked ground and water, and the wide cameras' sightlines against its trees and buildings. The four close cameras were only placed by arithmetic. Nobody has looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. A case holds one date, so every date below is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`. The harness's `run.mjs` cannot make a call partway through a case, and it aborts on any page error, failed request or second navigation. So drive these checks as `tools/world/findings/spec-tree-framework/baseline.mjs` does: open the page with `reducedMotion: 'reduce'`, answer `/conditions` with a route, save the native timers and `performance.now` before `prime`, then call `settle`, `boundary` and `draw` directly. `draw` protects only the arrays of `Woods` today, so it must also save and restore the framework's batches. After every restart or reload run `capture.prepare(c.fixtures, c.seed)` and pin the clock again. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant` in epoch milliseconds, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-tulip-tree/ready` to `wait`. After each change wait for the next publication and one draw. Times are seconds after that. Surface colours before lighting agree within 3 sRGB codes per channel, sizes within 0.001 m and angles within 0.1 degree.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and pitch in radians. A positive pitch looks down and a negative pitch looks up, for the player and the fixed cameras. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Westmount.** The player stands on the lawn at (292.86, 689.00), ground −0.142, yaw 5.7596 facing north-east, pitch −0.25. The lawn shortens the camera arm to about 4.5 m. Row 1314 stands 9.00 m ahead on ground −0.200.
- **Westmount Wide.** The camera is at (297.36, 20, 703), yaw 0, pitch 0.50.
- **Trunk.** The camera is at (297.36, 1.10, 682.41), yaw 0, pitch 0. It is 1.2 m south of row 1314 and 1.3 m above that tree's ground.
- **Under.** The camera is at (297.36, 1.45, 682.71), yaw 0, pitch −1.10, looking up into the crown.
- **Crown.** The camera is at (297.36, 6.80, 686.21), yaw 0, pitch 0, level with the upper crown of the 9 m tree and 5 m south of the stem.
- **Crown High.** The camera is at (297.36, 12.50, 685.71), yaw 0, pitch 0.35. It is for the 41 cm tree, whose flower limbs start at 3.5 + 0.40 × 10.598 = 7.74 m above ground. It looks down into the cups from 12.70 m above ground and 4.5 m south of the stem.
- **Larch.** The player stands on the asphalt at (820.33, −802.42), ground 5.747, yaw 3.1416 facing south, pitch −0.10. Row 2817 stands 10.00 m ahead. Row 2819 stands 12.33 m ahead and 8.31 m to the right.
- **Larch Wide.** The camera is at (816, 24, −814), yaw 3.1416, pitch 0.55.
- **East.** The player stands on the grass of Waterloo East Park at (1044.17, 360.67), ground −2.082, yaw 0 facing north, pitch −0.10. Row 2822 stands 9.00 m ahead, and row 2614 stands 4.45 m ahead and 4.48 m to the left.
- **East Wide.** The camera is at (1041.90, 12, 374), yaw 0, pitch 0.50.

### Checks

1. **Milestone 1, player view.** At Westmount capture the player view, Trunk and Under at 0 s. Row 1314 reports the tulip tree form, the tall shape, a recorded diameter of 20 cm, a ring radius of 0.100 m, a height of 9 m and a crown radius of 2.7588 m. Its base is 2.5 × 9/9.2183 = 2.4408 m. One straight stem runs to the top. Trunk shows bark that is (20 − 12)/18 = 0.44 of the way to the old pattern. Under shows whole leaves with four lobes and flat ends, none cut or stretched. The leaf colour is #6f9d4a.

2. **Milestone 1, wide view and growth.** Capture Westmount Wide at 0 s. At 1, 2, 3, 4 and 5 s call `walk.tulipQA.form` on `w-10305257` with `tulip-tree` and 3, 14, 41, 61 and 90 cm, capturing Trunk and Westmount Wide each time. Expect heights 4.0148, 7.5098, 14.0981, 17.1547 and 18.8300 m, and ring radii 0.015, 0.070, 0.205, 0.305 and 0.450 m. The first two use the framework's upright template until milestone 2. Leaves measure 140 by 150 mm each time. The whole tree stays inside the wide frame. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, shade.** With `w-10305257` set to 41 cm, call `walk.tulipQA.light` at L0 for variants A and B, and repeat at 20 cm. Every open share lies from 0.09 to 0.25. Then sample every mip of the two leaf patches down to 8 pixels at the 0.43 cutoff. Each cover is within 0.02 of the full-size cover.

4. **Milestone 1, edge case.** Pass records straight to the profile's `infer` function, so the map does not change. `w-10114027`, with neither diameter nor height, draws 4.898 cm. `w-10358027`, with a diameter of 2023, counts as missing and draws 5 cm. A record with a height of 7.68 m and no diameter gives (7.68 − 2.36)/0.332 = 16.024 cm. Then test the live collider of row 1314, which exists today and which the framework keeps for map rows. The present rule gives 0.326 × 9 × 0.1 × 0.897 = 0.2632 m. With `walk.phys.blocked(297.36 − r, 0.8003, 681.21, 0.05, 0.1)`, a 0.05 m probe 1 m above ground on the west side, expect contact at 0.3122 m and clearance at 0.3142 m from the axis. The foot flare, 1.3 × 0.100 = 0.130 m, stays inside. In a second case with the environment fixture's wind at [5,0] m/s, sample 0, 0.5 and 1.35 s of animation time with the framework's `walk.treeQA.setTime`. No point moves more than 9 × 0.1 × 0.897 × 0.034 × 5 = 0.1372 m from branch bending, before the framework's leaf flutter. The trunk does not move.

5. **Milestone 2, player view.** At Larch capture the player view at 0 s. Rows 2817 and 2819 both report the columnar form and shape, an inferred diameter of (7 − 2.36)/0.332 = 13.976 cm and a height of 7 m. Their radius is 0.8025 + 0.996 × 0.2680 = 1.0694 m and their base is 1.2595 × 7/7.5024 = 1.1752 m. Then at East, rows 2822 and 2614 report the young shape, 5 cm and 3.846 m. Their radius is 0.4998 + 0.4 × 1.1720 = 0.9686 m and their base is 1.66 × 3.846/4.6735 = 1.3661 m. The leaves are as large as those at Westmount, and the stems are smooth and pale.

6. **Milestone 2, wide view.** Capture Larch Wide and East Wide. Then at Westmount Wide set `w-10305257` to `tulip-tree` at 41 cm, `columnar-tulip-tree` at 41 cm and `tulip-tree` at 14 cm in turn, at 0, 1 and 2 s. Capture each with leaves, with leaves hidden by the framework's mask, and in solid black. The three shapes can be told apart in all three images. The columnar tree is 2 × 2.0993 = 4.199 m wide and the plain one 8.747 m. Every shape shows one leader to the top.

7. **Milestone 2, edge case.** Pass every distinct Latin and common name pair of the 1,094 rows to the inventory's resolver. They give 1,070 tulip trees and 24 columnar ones, with none left over. `sizeFor('tulip-tree', 19.9)` gives young, and at 20 it gives tall. `sizeFor('columnar-tulip-tree', 61)` gives 15.24, 2.286 and 1.9189 m. Call `fail('mesh', 'columnar')`, then `walk.things.stop()` and `walk.things.restart()`, and wait for `ready`. The restart must succeed with every other feature running. At Larch expect the framework's upright template at 7 m, one report, solid trunks and unchanged neighbours. Reload the page and expect the columnar shape.

8. **Milestone 3, player view through the year.** At Westmount set row 1314 to `tulip-tree` at 41 cm in the `tree-tulip-tree` fixture. Use a separate case at 12:00 on each date and capture the player view and Crown High. Cones do not exist until milestone 4.

   | Date in 2026 | Expected |
   |---|---|
   | 16 January | No leaves, budded twigs |
   | 25 April | G = 0, no leaves |
   | 15 May | G = 20/40 = 0.5, 144 leaf sprays, #90af52 |
   | 4 June | G = 1, 288 leaf sprays, #6f9d4a, 28 bud sprays, no open cup |
   | 8 June | F = 2/7, V = 0.408, 11 open sprays, q = 0.7 |
   | 10 June | F = 4/7, V = 0.816, 23 open sprays, q = 0.7 |
   | 13 June | F = 1, 28 open sprays, 84 cups, q = 1 |
   | 18 June | F = 2/7, 11 open sprays, no buds |
   | 20 June | F = 0, no flowers |
   | 8 October | K = 7/14 = 0.5, 288 leaf sprays, #aeb048 |
   | 2 November | K = 1, D = 18/36 = 0.5, 144 leaf sprays, #dfbe49 |
   | 20 November | D = 1, no leaves |

   On 13 June `observe` reports every cup upright at a live crown fraction of at least 0.40, and the unhidden cups below the lens in Crown High show their orange band. If fall-colour has been built by then, its own values decide the autumn rows, and they match this table only with that tree's date offset forced to 0. If spring-bloom-sequence has been built, force its offset to 0 as well and expect one set of flowers, not two.

9. **Milestone 3, wide view.** From Westmount Wide capture 15 May, 13 June, 2 November and 16 January at 12:00. The crown is half open and pale, then green with faint pale dots in its upper half, then thin and gold, then bare.

10. **Milestone 3, edge case.** On 13 June with the unchanged map tree, row 1314 has 28 single cups because it is 20 cm. Set it to 15.9 cm and expect none, and to 16 cm and expect 28. At East no tree has a cup. Set row 1314 back to 41 cm and move between dates with `walk.clockQA.pin`. Call `walk.phenologyQA.setDepartures(-2, 0)`, which shifts spring by +4 days. At noon on 13 June F = 3/7 and 17 sprays are open, and at noon on 17 June 28 are. Set (0, 0) again. Then, in a new case on 16 July, call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start is waiting, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, call `walk.things.restart()` and wait for `ready`. Expect one set of trees, one collider each and no late change. Prepare the fixtures again. Call `setDepartures(-2, 0)`, pin 15 May at 12:00 and expect G = 16/40 = 0.4 and 115 leaf sprays from phenology. Call `fail('calendar')`, pin 14 May and then 15 May again so that phenology publishes, and expect G = 0.5, 144 sprays, the date source `table` and one report. Call `fail(null)` and `setDepartures(0, 0)`. Set a 3 cm `tulip-tree` on 16 July and expect floor(0.4896 × 288) = 141 leaf sprays.

11. **Milestone 4, player view.** At Westmount capture the player view at 12:00 on each date, first with the unchanged map tree of 20 cm and Crown, then at 41 cm and Crown High.

    | Date in 2026 | Seed share | Cone | Sprays at 20 cm | Sprays at 41 cm |
    |---|---|---|---|---|
    | 16 January | 0.40 − 0.25 × 62.5/120 = 0.270 | Open cup, #c2a376 | 24 | 96 |
    | 15 March | 0.15 | Open cup | floor(24 × 0.807) = 19 | floor(96 × 0.807) = 77 |
    | 1 April | 0.15 | Open cup | floor(24 × 0.58) = 13 | floor(96 × 0.58) = 55 |
    | 15 May | None | None | 0 | 0 |
    | 16 July | 1 | Closed, #9fae5e, 26.5/73 = 0.363 of full size | 24 | 96 |
    | 25 October | 1 − 0.60 × 10.5/31 = 0.797 | Closed, #b08d5b | 24 | 96 |
    | 2 November | 1 − 0.60 × 18.5/31 = 0.642 | Open cup | 24 | 96 |

    Every cone stands upright on a twig end. On 16 January the cups show clearly against the sky. Phenology's own `seeds` value has reached 1 by 2 November while every cone here stays on the tree.

12. **Milestone 4, wide view.** From Westmount Wide with the 41 cm tree capture 16 January and 1 April at 12:00. Pale dots cover the upper part of the bare crown, and about four in ten are gone in the second image. From East Wide on 16 January no tree has a cone.

13. **Milestone 4, edge case.** At Westmount step from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect 24 sprays both times, with the same positions and the same open cups. Set the tree to `columnar-tulip-tree` at 25 cm and expect round(96 × 9/24) = 36 sprays, all inside its narrow crown. Cut one of limbs 7 to 12 with `walk.treeQA.cut`, where the framework numbers them 6 to 11, and expect its cones to go with it, and only those. Call `fail('texture')`, restart, prepare the fixtures, pin 16 January at 12:00, and expect no cones, the framework's bark and one report.

14. **Milestone 5, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 474 + 23 = 497 in Waterloo, 596 + 1 = 597 in Kitchener and 1,094 in all. Expect 616 + 11 + 467 = 1,094 by size rule, 53 + 1,017 + 24 = 1,094 by shape, and 80 flowering trees. If the inventory removes one of the two trees at 560 Buckingham Boulevard, expect one fewer in the matching rows. In the present world expect 23 bound rows, 12 with recorded diameters and 11 inferred by rule 2, and the five flowering trees listed in Coverage. Report `w-10358190` and `w-10358049` as placed or still awaiting the inventory. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Westmount Wide and expect the image from check 2 at 0 s. Check Kitchener records in a detached reader and list the pages without walkable ground.

15. **Milestone 5, reduced against full detail.** From Westmount, Westmount Wide, Larch, Larch Wide, East Wide and the recorded travel flight from Westmount to Larch, capture the automatic image and the forced full-detail image from the same frozen state. The trip is √(527.47² + 1491.42²) = 1,581.9 m, so the present flight rises to min(545, 370 + 0.16 × 1581.9) = 545 m. For the flight alone, turn reduced motion off and restore the native timers as the framework's probe does, then call `walk.travel(-1, {x: 820.33, z: -802.42, yaw: 3.1416, pitch: -0.10, label: 'Larch'})`. It returns nothing, so read the arrival from `walk.info()`. Repeat on 16 July, 16 January, 13 June and 2 November, with row 1314 at 41 cm. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. No crown may change size, position or shade when its level changes, and no flower or cone may appear or vanish. `light` at L1 and L2 is within 0.02 of L0. At least one tree must use L1 and at least one must use L2 in the flight, or the check fails.

16. **Milestone 5, performance.** At Westmount on 13 June and on 16 January, with row 1314 at 41 cm, and at East on 16 July, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it, because the replacement does not advance. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build. The first set is the baseline. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent, a chosen limit. No time, memory or draw count has been measured for these views, so record the baseline first. Read `renderer.info.render` after the lens draw. These trees use at most 7,984, 2,040 and 8 triangles each at L0, L1 and L2, and at most 36 draws per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and removing the old tree meshes.
- **city-tree-inventory** owns positions, status, rows at the same point and stumps. **private-and-woodlot-trees** owns private land.
- **seasonal-phenology** owns its dates. **Fall-colour** owns autumn colour and **spring-bloom-sequence** owns flower colours, counts and fallen petals, once built.
- **fallen-leaves** and **fallen-branches-and-tree-litter** own everything on the ground.
- **tree-pruning-and-utility-clearance**, **tree-grates-and-guards** and **young-planted-trees** own wire cuts, grates, stakes and guards.
- Magnolias and the cucumber tree never use this profile.
- Flower visitors belong to the wildlife items, and climbing to **tree-climbing**.
