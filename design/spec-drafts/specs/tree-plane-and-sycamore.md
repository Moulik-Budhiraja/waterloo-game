# London plane and American sycamore

## Summary

London planes and American sycamores in Waterloo and Kitchener are known by their bark. Brown and olive plates fall away in patches and leave cream or white wood showing, like camouflage. The leaves look like large maple leaves, and round seed balls hang on bare twigs through the winter. All 2,488 standing city records share this art: 847 in Waterloo and 1,641 in Kitchener. Most are young, so a narrow pyramid is the usual shape, and only trees of 20 cm and more open into a broad crown. One species module supplies three shapes, two bark patterns and one small texture set, and the tree framework draws them, moves them in the wind and hands them to the flight camera.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory and fall-colour are written specs with no code, so every function of theirs named below is a promise. The game now draws every tree through `Woods` in `src/trees.ts`, which knows three kinds, turns a random 4.8 percent of broadleaf trees orange in every month and hides trees beyond 440 m. Build all three framework milestones and both inventory milestones before milestone 1 here.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It has 847 rows with STATUS Existing and a Latin name starting with Platanus. Take position, type and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It has 1,641 ACTIVE Platanus rows in four named kinds. Take the kind, position and MAP_DBH_CM.
- `public/assets/campus.json` and `public/assets/ground.bin`, read 24 December 2026. They give the root, height, crown fit and ground of the 62 trees already on the walkable map.

### Size and shape

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016, with its [report PSW-GTR-253](https://research.fs.usda.gov/download/treesearch/52933.pdf). It has 53 measured London planes from Queens, New York, 5.8 to 164.6 cm, and 48 American sycamores from Indianapolis, 4.6 to 122.7 cm. Take the height, crown diameter, crown height and leaf area equations. The adjusted R² values are 0.892, 0.942, 0.820 and 0.890 for the plane and 0.924, 0.933, 0.926 and 0.888 for the sycamore. The report lists dry wood densities of 500 and 480 kg/m³.
- [Morton Arboretum, Exclamation](https://mortonarb.org/plant-and-protect/trees-and-plants/exclamation-london-planetree/), read December 2026, undated. The breeder's page: pyramidal, 55 to 65 feet tall and 40 to 50 feet wide, with green, tan and brown mottled bark, leaves of 6 to 10 inches, and some fruit drop.
- [Nursery Management on Exclamation](https://www.nurserymag.com/article/nm1109-green-guide-platanus-acerifolia/). Only a search summary was read. It gives a strong leader, early peeling bark and little fruit.
- [NC State Extension, Platanus x acerifolia](https://plants.ces.ncsu.edu/plants/platanus-x-acerifolia/), read December 2026, undated. Bloodgood reaches 60 feet. Leaves are 6 to 7 inches long and 8 to 10 inches wide with stalks of 2 to 4 inches. Fruit balls are 1 to 1.5 inches and usually hang two to a stalk.

### Bark, leaves and seed balls

- [Morton Arboretum, sycamore](https://mortonarb.org/plant-and-protect/trees-and-plants/sycamore/), read December 2026, undated. Grey-brown scales fall and expose patches of white, grey and green. Leaves have 3 to 5 lobes and turn brown in fall.
- [NC State Extension, Platanus occidentalis](https://plants.ces.ncsu.edu/plants/platanus-occidentalis/), read December 2026. The base is scaly and red-brown to grey, and the upper bark is white to cream. Fruit balls usually hang alone on stalks of 3 to 6 inches.
- [US Forest Service species review, Platanus occidentalis](https://research.fs.usda.gov/feis/species-reviews/plaocc), read December 2026. Old trunks are furrowed at the base and peel in patches above. Fruit balls are 2 to 5 cm across, usually stay on over winter, and break up or fall from February through April.
- [US Forest Service silvics, sycamore](https://research.fs.usda.gov/silvics/sycamore), read December 2026. Open-grown trees bear seed from 6 or 7 years. Flowers come in May in the north, and fruit ripens by September or October.
- [Wikipedia, Platanus × hispanica](https://en.wikipedia.org/wiki/Platanus_%C3%97_hispanica), read December 2026. The leaf blade is 10 to 20 cm long and 12 to 25 cm wide, with deeper lobes than the American sycamore. Balls are 2 to 3 cm, one to three on a stem, and break up slowly over winter.
- [Go Botany, Platanus occidentalis](https://gobotany.nativeplanttrust.org/species/platanus/occidentalis/), read December 2026. Blades are 50 to 200 mm long and 50 to 250 mm wide. Flowers open with the leaves.
- `src/things/seasonal-phenology/`, read 24 December 2026. It already holds the four calendar keys used here.

This item adds no player action, so no reference game footage was timed.

## Player experience

The player walks north on the asphalt trail through Waterloo Park in July and turns to the right. A loose group of planes stands on the grass. The nearest trunk is patched in brown, olive and cream, with the pale patches spreading over the limbs. The leaves are as wide as a hand with the fingers spread, and they shade the grass well.

By December the leaves are gone and the bark is brighter than anything else in the park. Pairs of brown balls hang on long threads from the outer twigs. In March some are ragged, and by May they are gone.

Kitchener's newer streets mostly have young trees. A Bloodgood is a slim pyramid with its first pale patches. An Exclamation is tighter, with one straight leader. In Waterloo Park near Young Street West, an American sycamore has rough brown bark at its foot and nearly white limbs above it.

These results are bad:

- A repeated spot pattern, a painted zebra trunk, or the same patches on neighbouring trees.
- Brown mottling on a thin twig or a finger-thick sapling.
- Leaves that grow bigger as the tree grows, or a maple's paired branches.
- Seed balls that drop in October, hang on a new sapling, or show through full summer leaves as large brown dots.
- A bright trunk that darkens or shimmers when it becomes distant.

## Behaviour and numbers

All lengths are in metres unless stated. d is the trunk diameter at breast height in centimetres. Values without a named source are chosen, and the reason is given beside them or at the head of their table.

### Forms and shapes

Keep this table in `profile.ts` and pass its calendar key straight to `plant`.

| Form | Species and cultivar | Calendar key | Shape below 20 cm | Shape from 20 cm |
|---|---|---|---|---|
| London plane | platanus-x-acerifolia, none | `london-plane` | Upright | Broad |
| Bloodgood | platanus-x-acerifolia, Bloodgood | `bloodgood` | Upright | Broad |
| Exclamation | platanus-x-acerifolia, Morton Circle | `exclamation` | Upright | Upright |
| American sycamore | platanus-occidentalis, none | `american-sycamore` | Upright | Sycamore |

- The 20 cm limit is chosen, because nursery notes call young planes pyramidal and old ones spreading.
- Kitchener's `Platanus hybrida` is an old name for the London plane. Its Exclamation rows misspell the Latin name as "acerfolia". The inventory's reviewed list must send both to `platanus-x-acerifolia`.
- Waterloo publishes no cultivar names. Draw its planes in the London plane form and keep the cultivar `unknown`. Never guess one.
- Do not ask phenology's `identify` for the cultivar `exclamation`. It answers `london-plane` with the reason `unknown cultivar`, because its alias is `morton-circle`. The table above avoids that call.

### Growth

The London plane equations are

    height          = 3.29515 + 0.30021 d − 0.00109 d²
    crown diameter  = exp(−0.75195 + 2.41418 ln(ln(d + 1) + 0.009885))
    crown height    = 1.79463 + 0.22161 d − 0.00068 d²

and the American sycamore equations are

    height          = exp(0.12526 + 2.07458 ln(ln(d + 1) + 0.008015))
    crown diameter  = −0.37142 + 0.42079 d − 0.00356 d² + 0.00001 d³
    crown height    = exp(−0.1309 + 2.11387 ln(ln(d + 1) + 0.008265))

Crown base is height minus crown height. Bloodgood uses the plane curve unchanged. Exclamation multiplies the plane radius by 0.90 and base by 0.80, then limits height to 19.81 m and radius to 7.62 m, the upper Morton sizes of 65 feet and half of 50 feet. When the height limit applies, the base shrinks by the same ratio. The 0.90 is chosen so that a grown tree is about 0.75 as wide as it is tall, as Morton's middle sizes are (45/60).

Supply these knots to the framework, which interpolates between them linearly. The tables are the definition. Each cell gives height / crown radius / crown base.

| d (cm) | London plane and Bloodgood | Exclamation | American sycamore |
|---|---|---|---|
| 3 | 4.1860 / 0.5276 / 1.7326 | 4.1860 / 0.4748 / 1.3861 | 2.2588 / 0.4296 / 0.4868 |
| 8 | 5.6271 / 1.5939 / 2.1031 | 5.6271 / 1.4345 / 1.6825 | 5.8469 / 1.3861 / 1.1773 |
| 14 | 7.2844 / 2.6347 / 2.5206 | 7.2844 / 2.3712 / 2.0164 | 9.0083 / 2.4247 / 1.7551 |
| 25 | 10.1191 / 4.1112 / 3.2093 | 10.1191 / 3.7001 / 2.5674 | 13.2068 / 4.0398 / 2.4962 |
| 41 | 13.7715 / 5.7218 / 4.0339 | 13.7715 / 5.1496 / 3.2271 | 17.5483 / 5.7929 / 3.2402 |
| 61 | 17.5521 / 7.2644 / 4.7695 | 17.5521 / 6.5380 / 3.8156 | 21.5457 / 7.1599 / 3.9101 |
| 90 | 21.4850 / 8.9991 / 5.2535 | 19.8100 / 7.6200 / 3.8751 | 25.9008 / 7.9768 / 4.6267 |

When a record supplies a height, that height wins. Multiply the crown base by supplied height divided by curve height, and keep the crown radius from d. Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem, as the framework specifies. The largest record is a 129 cm plane at 5 Agnes Street, Kitchener. Its stem ring radius is 0.645 m, and its crown uses the 90 cm row.

### Which size a tree gets

1. A usable inventory diameter wins. Usable means above 0 and at most 250 cm. If the tree also has a height from the present map, keep that height.
2. With a map height and no usable diameter, use the framework's inverse, d = clamp((H − 2.36)/0.332, 3, 90). For the 51 mapped trees that have both, its mean absolute error is 3.46 cm, against 6.29 cm from inverting this item's own curves.
3. With neither, draw a diameter from the table below.

For rule 3 compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `plane-diameter`, divided by 4294967296. Interpolate linearly between these measured Kitchener quantiles in centimetres.

| Population, measured trees | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| London plane, 423 | 2 | 4 | 5 | 7 | 14 | 23 | 38 | 45 | 69 | 129 |
| Bloodgood, 412 | 3 | 4 | 4 | 5 | 7 | 9 | 13 | 16 | 24 | 39 |
| Exclamation, 61 | 3 | 3 | 3 | 4 | 5 | 6 | 10 | 14 | 15 | 16 |
| American sycamore, 29 | 6 | 6 | 9 | 16 | 23 | 31 | 46 | 53 | 60 | 60 |

Waterloo has 583 rows without a diameter, 578 of them on streets. Its measured sycamores are mostly park saplings with a median of 3 cm, but the map heights of its five mapped sycamores without a diameter give a median of 22.3 cm. That is close to Kitchener's 23, so both cities use the Kitchener rows. The sycamore sample is small, so report it as weak evidence. For example, `w-10199550` has u = 0.533150 and draws 14 + 9 × 0.033150/0.25 = 15.193 cm. Mark every result of rules 2 and 3 `inferred` and never show it as a measurement.

### Trunk and limbs

- Use the framework's stem ring at 1.3 m, foot flare, taper and collision without change. Supply 500 kg/m³ as the limb density for planes and 480 for sycamores, from the USDA report.
- Give every variant twelve primary limbs, one at a time around the stem and never in pairs. Turn each limb 137.5 degrees from the one below, with a fixed offset of up to 12 degrees. Variant B starts 70 degrees around from variant A and uses other offsets. Take both offset sets from the material hash of the variant name and limb index, so exports repeat.
- Give each limb four laterals, each lateral a fork of two shoots and each shoot three leaf sprays. This is 12 × 4 × 2 × 3 = 288 sprays, the count that [fall-colour](fall-colour.md) uses for its ordering.
- Place the limbs at these live crown fractions and angles from vertical. They are chosen to match the outlines in the references. Interpolate evenly for the limbs of a group.

| Limbs | Upright: fraction, angle | Broad: fraction, angle | Sycamore: fraction, angle |
|---|---|---|---|
| 1 to 3 | 0.02 to 0.14, 68° | 0.00 to 0.10, 78° | 0.00 to 0.12, 82° |
| 4 to 6 | 0.20 to 0.34, 58° | 0.15 to 0.28, 64° | 0.18 to 0.30, 60° |
| 7 to 9 | 0.40 to 0.56, 46° | 0.34 to 0.48, 46° | 0.36 to 0.54, 48° |
| 10 to 12 | 0.62 to 0.80, 30° | 0.52 to 0.68, 28° | 0.60 to 0.76, 26° |

- The upright mesh keeps one leader to the top. The broad mesh divides into three at 0.45 of the live crown. The sycamore mesh divides into two heavy leaders at 0.35, set 30 degrees apart.
- Use these crown profile multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1. Upright is 0.85, 1, 0.78, 0.44 and 0. Broad is 0.72, 1, 0.98, 0.74 and 0. Sycamore is 0.60, 0.92, 1, 0.80 and 0, with each limb's length then multiplied by 0.80 to 1.00 from its hash.
- Limbs of the broad and sycamore meshes rise for two thirds of their length and then arch down by 15 degrees. Give each limb 0.42 of the parent radius at its base.
- Bend twigs 18 degrees left and right in turn every 45 mm. Keep the framework's default wind weights 0.16, 0.24, 0.32 and 0.28.

### Bark

Bark is three stacked layers: outer plates, a middle layer that shows where a plate has fallen, and pale inner bark that shows where both are gone. The colours are chosen within the referenced range.

| Property | London plane, Bloodgood and Exclamation | American sycamore |
|---|---|---|
| Outer plates | #857460 | #7d6a58 |
| Middle layer | #8e9068 | #a7a78f |
| Inner bark | #d8ceae | #e8e3d3 |
| Share showing outer, middle, inner | 0.42, 0.33, 0.25 | See the height rule below |
| Plate size | 40 to 180 mm across, longer upright than wide | 40 to 150 mm across |
| Plate edge | Lifted 2 to 5 mm | Lifted 3 to 8 mm |
| Unpeeled young bark | #8b7d69, smooth | #8f806b, smooth |

- **Where peeling starts.** Use the local thickness t in centimetres of the stem or limb, not d. Mottling is clamp((t − 4)/8, 0, 1), which is 0 at 4 cm, 0.5 at 8 cm and 1 at 12 cm. Exclamation uses clamp((t − 3)/5, 0, 1), because it peels from a young age. Multiply the middle and inner shares by this value and give the rest to the outer layer. The limits are chosen.
- **Sycamore height rule.** On stems of 25 cm and more, bark below 0.18 of tree height is the base: long scaly plates with furrows up to 30 mm deep on a stem of 90 cm, scaled by d/90, and shares of 0.85, 0.10 and 0.05. Above 0.40 of tree height the shares are 0.10, 0.18 and 0.72. Mix evenly between the two heights. On thinner stems use 0.45, 0.30 and 0.25 over the whole stem. The heights are chosen from the note that the lower bark stays dark and the upper bark is nearly white.
- **No visible repeat.** Draw the outer and middle layers from separate masks in physical units, one repeating every 1.00 m and the other every 1.37 m. Offset each by two hashes of the instance ID and turn the second by 90 degrees. The two repeats coincide only after 137 m. Wrap the mask around the stem a whole number of times, changing the repeat length by up to 20 percent, so no seam shows. On stems below 0.27 m around, use one wrap with a repeat of 0.27 m at the least.
- **Wrong contrast at a distance.** Store the exact shares of the three layers in each mip, so a distant trunk has the average colour of a near one.
- Plate relief never changes the collider. Bark does not fall during play.

### Leaves and shade

- A London plane leaf is a blade 0.16 long and 0.20 wide on a stalk of 0.07, with five lobes, coarse teeth and gaps between the lobes reaching 0.40 of the way in. A sycamore leaf is 0.17 by 0.21 on a stalk of 0.07, with three main lobes, small outer lobes and gaps reaching 0.20 of the way in. All sizes lie inside the referenced ranges. Leaf size never changes with d.
- A spray covers a radius of 0.14 of the crown radius R, with a minimum of 0.10. Show a share m = min(1, (0.14 R/0.10)²) of the sprays. The smallest London plane has R = 0.5276 and m = 0.5456, the smallest Exclamation 0.4419 and the smallest sycamore 0.3617. From R = 0.7143 up, m = 1.
- Fill sprays from a repeating patch 0.504 square with leaves at true size. A mask gives every leaf a number and a centre. Show a leaf whole when its centre lies inside the spray radius and hide it when it does not. The card reaches 0.11 beyond the spray radius so that no leaf is cut.
- Tilt each spray up to 30 degrees and hang the leaves a further 20 degrees below it.

**Shade.** The USDA equations give 318 m² of leaf on a 41 cm plane and 404 m² on a 41 cm sycamore. Over their crown discs that is 3.09 and 3.83 layers of leaf. With leaves facing every way, count half of each layer. The light passing is then exp(−0.5 × 3.09) = 0.213 and exp(−0.5 × 3.83) = 0.147. The sprays give 288 × 0.14² = 5.645 layers over the disc, or 0.87 × 5.645 = 4.911 after tilt. A patch cover of 0.32 gives exp(−4.911 × 0.32) = 0.208 for planes, and 0.39 gives 0.147 for sycamores. Require a measured open share of **0.13 to 0.29** for planes and **0.07 to 0.23** for sycamores, wood included, over the inner 0.8 of the crown radius, seen from straight above. The range is the target ±0.08 and is chosen to cover differences between trees. If an export falls outside, change its patch cover by at most 0.08.

Shadows use the same cutout leaves as the lens. Build texture mips that keep the cover of every patch at the framework's 0.43 cutoff within 2 percentage points of full size, down to the 8 pixel mip.

| Colour | London plane, Bloodgood and Exclamation | American sycamore |
|---|---|---|
| Opening | #aeb287 | #b4b58e |
| Summer | #6f8d49 | #7a9852 |
| Turning | #9c9448 | #9c9448 |
| Peak outer, inner | #b89644, #bca458 | #b89644, #bca458 |
| Aged | #8c6c42 | #8c6c42 |

Autumn colours equal those in fall-colour. Young leaves are pale with hair. The summer greens are chosen so that the sycamore is the brighter one, as NC State describes. Multiply the underside by the framework's 1.18.

### Through the year

Read every leaf date from `plant(key, snapshot)`, where the snapshot comes from `current()` or `at(instant)`. All four keys have the same dates. Each takes effect at local noon. With no annual shift they are these.

| Event | Date |
|---|---|
| Leaves start to open, growth G = 0 | 25 April |
| Flowers | 13 to 27 May, strongest 20 May |
| Fully leafed, G = 1 | 4 June |
| Colour starts, K = 0 | 1 October, or 15 October once fall-colour is built |
| Fully turned, K = 1, first leaves fall | 15 October, or 1 November once fall-colour is built |
| Bare, D = 1 | 20 November, or 28 November once fall-colour is built |

- **Opening leaves.** Draw floor(m × cover × 288) full sprays and grow the next one. Mix the opening colour to the summer colour by G in linear light. On 20 May G = 25/40 = 0.625, which gives 180 sprays at m = 1 and the plane colour #8b9c66.
- **Flowers.** Show floor(m × flower intensity × 288) small cards with one or two round heads 10 mm wide on threads, coloured #a3a05c. Publish no petal fall.
- **Autumn.** Once fall-colour is built, its values replace this item's colour and cover through the framework, so never require or look for it here. Otherwise mix(summer, turning, 2K) for K below 0.5 and mix(turning, peak, 2K − 1) from 0.5, with peak the even mix #ba9d4f. Draw floor(m × (1 − D) × 288) sprays. No leaves are held into winter.
- **Winter.** Show bent twigs with one bud at each bend on the cards that carry flowers in May.

### Seed balls

**The calendar's seed date is wrong for this item.** Phenology gives all four keys the default release window that peaks on 15 October. The Forest Service sources say the balls stay on over winter and break up from February. Do not read `seeds`, `release` or `between().seed` for these keys, and do not change phenology. Use the fixed dates below, and let other items read `state` here.

- A tree bears when d is at least 15 cm and v is below 0.90. v is made like u above with the text `plane-fruit`. Forest Service silvics says open-grown trees bear from 6 or 7 years, and the USDA equations put a 7-year plane near 11 cm and a 7-year sycamore near 12 cm. The 15 cm limit is chosen a little higher so that new street trees stay clean. The 0.90 is chosen, because good crops come nearly every year.
- A bearing tree has round(96 × clamp((d − 15)/25, 0.25, 1)) ball sprays, from 24 below 21.25 cm to 96 from 40 cm. Exclamation has a quarter of that, 6 to 24, because the sources disagree on whether it fruits much. The counts are chosen.
- Each London plane spray is a thread 90 mm long with two balls 28 mm wide, 40 mm apart. Each sycamore spray is a thread 110 mm long with one ball 32 mm wide. All lie inside the referenced ranges. Balls hang straight down and sway up to 20 degrees with the framework's leaf flutter.
- Balls grow evenly from nothing at the start of 4 June to full size at the start of 1 September, 89 days. They are #8fa05a until then and mix evenly to #8a6842 by 1 October. The dates are chosen to end at the referenced ripening month.
- The share still on the tree is 1 until 1 December. It then falls evenly to 0.90 on 1 February, and evenly to 0 on 1 May. Each date means the start of that day.
- Show floor(share × sprays). From 1 December to 1 May, floor(0.10 × shown) of them use the broken ball, with a bare core on one side and loose brown down. The first sprays to go, and the broken ones, are the first in the framework's material hash order.

## States and edge cases

**Seasons are computed, never accumulated.** The leaf states are phenology's own: dormant, expanding, full, turning and shedding. A jump, sleep or reload sets the right leaves and balls in one published frame. The annual shift of up to 4 days moves the leaf and flower dates. The seed ball dates do not shift.

**New year.** The share is 1 − 0.10 × 31/62 = 0.95 on both sides of midnight, so nothing changes. Balls seen from January to April are last year's crop.

**Contradictory records.** Three Waterloo rows with the Latin name Platanus occidentalis are called "Maple, sycamore" and one is called "Plane, london". One Platanus x acerifolia row is called "Sycamore, american". Phenology follows the Latin name for all five and reports a conflict. City-tree-inventory decides them, and they are in the counts here by Latin name. Four more Waterloo rows are called "Sycamore, american" but have the Latin name Acer saccharum. They are not in the 847. Draw this item's art for them only if the inventory resolves them to `platanus-occidentalis`.

**Sycamore maple is a different tree.** The 19 Waterloo and 29 Kitchener Acer pseudoplatanus rows are maples and never use this profile. Three of Kitchener's are 'Esk Sunset' rows wrongly called "Slippery Elm".

**Two records at one point.** Nine groups of rows share one position exactly, including a plane and a sycamore at 687 Rhine Fall Drive. City-tree-inventory decides which one stands.

**Trees that are not standing.** Waterloo has 97 stumped Platanus rows. Kitchener plans 238 more trees and lists 166 possible ones. None of these is drawn here.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. One of the 62 mapped trees, row 970, has a fitted crown. Twenty Kitchener trees stand under recorded wires. Draw their natural shape, and tree-pruning-and-utility-clearance cuts them.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, flowers, twigs and balls with it, and a cut face shows pale wood. A dead standing tree shows bark and bare wood only.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. Leaves, twigs, balls and bark plates touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. Wet bark darkens under the library's rule, and the pale patches stay the palest.

**Loading failure.** One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` an error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. So load and check this item's files inside `setup`, before registering, and catch each error there. Allow each file 15 seconds, a chosen limit, then treat it as failed.

- If a shape's mesh fails, register it with the framework's upright template and this item's sizes and colours. Report the shape once with `console.error` and retry on the next page load.
- If the texture set fails, use the framework's bark and leaf cells with this item's colours, and hide flowers and balls. Give the bark the average of the three layers.
- Phenology, the framework and the inventory are required. If one is missing or fails to start, the game does not start and no fallback here can run. If a call to `plant` throws during play, catch it, use the dates in the table above with no shift and report it once. An error that escapes `update` makes the host release this item for the rest of the visit.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`: the species, subscriptions, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released after an update error, the framework returns its trees to the fallback in the same frame, with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree, patch and ball.

## Interfaces

Put TypeScript in `src/things/tree-plane-and-sycamore/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `bark.ts` for the layer rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-plane-and-sycamore/`, and exports in `public/assets/things/tree-plane-and-sycamore/`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in `requires`. `ctx.get` refuses a service that is not listed.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast`, change receipts and `walk.treeQA`. The inventory stages the trees, not this item.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `resolveSpecies` and `standing(rect, signal)`, whose handles must be released, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`, the cultivar key and the confidence of each dimension. `byMunicipalId` is offline only, so use it in the census and never in the game.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` first. A second subscription with the same owner is an error.
- **asset-pipeline, built, with no service.** `ctx.get('asset-pipeline')` throws. Import `readAsset` and `loadLevel(asset, variant, level, signal)` from `../asset-pipeline/index.ts`, and `registerCapture` from `../capture-harness/thing.ts`. The recipe budget `section` allows 2,048 pixel textures. `loadLevel` cannot read compressed textures and gives each file its own copies, so use it for meshes only.
- **material-library, built.** `registerFinish(id, 'vegetation', overrides)` returns a disposer and rejects an ID in use. A finish holds one colour and one roughness, with no texture, mask or layers.
- **Level-of-detail and wind-field, built**, through the framework.

Four needs go beyond what the framework spec promises. The [honey locust](tree-honey-locust.md) and [Norway maple](tree-norway-maple.md) specs ask for the first three, so build each once in the framework and share it.

1. **Species size rule, milestone 1.** An optional `infer(record)` function in the species profile. The inventory calls it before it passes dimensions, and only for values whose evidence says they came from the general formula. The inventory must wait for registration or stage these trees again when `infer` arrives. Here its result also names the shape, because the shape depends on d.
2. **Spring tint, milestone 3.** A per-tree linear multiplier named `leafTint`, equal to the wanted colour divided by the summer colour for each channel. The largest factor here is 3.64, for blue on planes at G = 0. It equals 1 from the end of opening until 1 January.
3. **Small spray cards, milestone 3.** A per-tree `spray` channel for flowers and twigs. Milestone 4 adds a ball count, broken count and size to it.
4. **Bark layers, milestone 1.** The framework's bark shader must mix three colours and roughness values by mask, from local thickness, height as a share of tree height, and the instance hash. Its leaf shader needs a separate underside roughness. Share the thickness input with the [English oak](tree-english-oak.md).

### What it provides

`ctx.get('tree-plane-and-sycamore')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, shape, calendar key, recorded name, diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, sprays drawn, flower sprays, mean leaf colour, whether it bears, ball sprays, broken sprays, ball size and colour, and the share of balls already fallen |
| `sizeFor(form, d)` | Height, crown radius, crown base and shape from the tables |
| `barkAt(form, d, t, y)` | The three layer shares for local thickness t in centimetres at share y of tree height |
| `coverage()` | Counts by city, form, shape, size rule, bearing and unresolved record |

An unknown ID or form, or a diameter that is not a positive number, throws a `RangeError`. The feature host has no event bus, so the service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-plane-and-sycamore/ready`. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

None of the items below has code today. Each hook is an offer, and no check depends on them.

- **fall-colour** gets matching colours and 288 ordered sprays. It decides colour while K is above 0 and cover from 1 September to 1 January.
- **fallen-branches-and-tree-litter** reads the fallen share in `state` for balls, and can use the three bark colours for plates on the ground in summer.
- **fallen-leaves** reads the framework's release events and should use the leaf sizes given here.
- **winter-trees** gets the twig cards, winter bark and full limb geometry for snow.
- **young-planted-trees** uses `sizeFor` below 14 cm and the framework's guard and tie sockets.
- **[seagram-lofts-and-barrel-warehouse-park](seagram-lofts-and-barrel-warehouse-park.md)** places London planes in its park, and **private-and-woodlot-trees** places trees on private land. Both register with their own stable IDs and the `platanus-x-acerifolia` key. Neither is in the 2,488.

### Existing code

Add one line to `src/main.ts`: a `planeQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The build finds `thing.ts` by itself.

Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.planeQA`. Its overrides live in memory only. A reload or a feature restart clears them, except that `fail` and `hold` are kept in the module so that they survive a restart. All file loads happen in `setup`, so a forced failure needs `walk.things.stop()` and then `walk.things.restart()`, which restart every feature. That also clears the clock pin, the environment fixture and the phenology departures, and replaces `window.capture`. After every restart call the new `capture.prepare(fixtures, 17)` and `capture.ready(wait)` with the case's own lists before comparing.

- `form(id, key, d)` replaces one tree at the same root, with no map height or fit. The key is a calendar key from the forms table. `restore(id)` undoes it.
- `balls(id, value)` forces a tree to bear or not to bear.
- `fail(stage)` makes the next `mesh` or `texture` load fail, or the next `calendar` read throw. `fail('mesh', shape)` picks one shape.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the species registration without a restart, so the framework's fallback can be timed in the same build.
- `light(id, level)` draws the tree alone, from straight above, in white on black at 1,024 by 1,024 pixels, and returns the open share over the inner 0.8 of the crown radius.
- `bark(id, level)` draws the unwrapped stem from 0.5 to 2.5 m in layer colours and returns the image and the three measured shares.
- `observe(id)` returns `form` and `state` plus the drawn ring radius, crown, submitted level and triangles.
- `census()` returns `coverage`.

Register the adapter with `registerCapture('tree-plane-and-sycamore', adapter)`. Its `prepare` takes lists of `form` and `balls` settings from the case's `fixtures`, `ready('ready')` returns the service's promise, and `dispose` undoes every override. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Form | Waterloo | Kitchener | Total |
|---|---|---|---|
| London plane, no cultivar recorded | 436 | 505 | 941 |
| Bloodgood | 0 | 873 | 873 |
| Exclamation | 0 | 219 | 219 |
| American sycamore | 411 | 44 | 455 |
| All | 847 | 1,641 | 2,488 |

The Waterloo query is `STATUS='Existing' AND LATIN_NAME LIKE 'Platanus%'`. The Kitchener query is `STATUS='ACTIVE' AND SPECIES_LATIN LIKE 'Platan%'`. Sizes are missing for 583 Waterloo and 716 Kitchener rows. Of the 1,189 measured trees, 197 are 20 cm or more, so about five in six are drawn upright.

Waterloo types are Street 661, Park 181, Cemetery 4 and Facility 1. Kitchener has 1,256 on boulevards, 218 in city parks, 104 on lawns and 63 in medians, cemeteries, planters, other places or no recorded place. These records cover public land only.

The present map square contains 133 of the Waterloo rows and 2 from Kitchener. 62 of the Waterloo rows share a root with a tree already on the map, 11 of them street trees and 51 park trees. 51 of the 62 have a diameter, and the other 11 have only a map height. City-tree-inventory places the other 73 and adds the rest as ground pages arrive. Until then, areas without walkable ground are checked as detached records.

By the rules above, 23 mapped trees bear seed balls. Their asset IDs are 10119218, 10121527, 10162593, 10304360, 10304786, 10304819, 10304830, 10304844, 10304983, 10304999, 10305017, 10305019, 10305035, 10305216, 10305232, 10305265, 10305456, 10305457, 10317313, 10317331, 10351894, 10353302 and 10358058. Three more are large enough but have v of 0.90 or more: 10106533, 10305426 and 10305469.

`node tools/things/tree-plane-and-sycamore/census.mjs OUT` reads the inventory's pinned releases and prints this table, the size rule and shape used by each row, the bearing trees and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** The upright form tapers to a point on one leader. The broad form is a high dome on a clear trunk, 11.4 m wide on a 13.8 m tree at 41 cm. The sycamore is taller, uneven and open in places, 11.6 m wide on a 17.5 m tree.

**The bark carries the item.** At 10 m the trunk reads as three flat colours in rounded, uneven patches with crisp edges. At 1 m the plates have thin shadows on one side and faint lines inside.
**Surfaces.** Register one finish each for bark, leaves and balls on the material library's `vegetation` recipe, with roughness 0.80, 0.55 and 0.90. Need 4 supplies what a finish cannot: 0.80 for the outer and middle layers, 0.65 for the inner bark and 0.85 for the leaf underside. These are chosen. Use zero metalness. Give 5 percent of aged leaves brown tips.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB. Load them once, outside the level files, as `src/things/material-library/resources.ts` does. Without compression support they decode to RGBA8 at four times that, 44.739456 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels. Thirteen are used: two plane leaf patches, one sycamore leaf patch, opening leaves, flowers, twig, whole ball, broken ball, young bark, outer plate mask, middle layer mask, sycamore base bark and the cut face. One leaf patch pixel covers 1 mm, so a plane leaf is 160 by 200 pixels. Bark masks cover 1.00 and 1.37 m, or about 2.0 and 2.7 mm a pixel. Store leaves and bark as neutral values and tint them, so every form shares the same maps.

**Variants.** Export upright, broad and sycamore shapes in A and B at three levels. That is 3 × 2 × 3 = 18 level files. Colour, bark shares, flowers and balls are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| All wood | 2,224 | 600 |
| Leaf sprays | 288 × 12 = 3,456 | 72 × 12 = 864 |
| Flower or twig cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Ball sprays | 96 × 12 = 1,152 | 24 × 12 = 288 |
| Total | 7,984 | 2,040 |

L0 wood is leaders 160, roots 144, limbs 12 × 48 = 576, laterals 48 × 16 = 768 and shoots 96 × 6 = 576. A ball is two crossed cards, or 4 triangles, and a thread is two crossed strips, or 4. A plane spray is 2 × 4 + 4 = 12 and a sycamore spray is 8. The framework's ceilings are 8,192 and 2,048. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 6 variants × 3 levels × 2 surfaces = 36 per pass. No model has been exported, so these counts are a design. The 3 MB limit for mesh buffers is chosen, so measure the first export and correct it.

**Worst case.** If all 62 mapped trees were visible at one level, one pass would draw 495,008 triangles at L0, 126,480 at L1 or 496 at L2. The densest 450 m circle in either city has 74 of these trees, or 590,816 triangles at L0. With every record in both cities loaded, L2 costs 2,488 × 8 = 19,904 triangles and fits the framework's 16,384 impostor cells.

**Distance.** At 30 m the trunk is still patched and the balls are dots.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `public/assets/campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the broad London plane with camouflage bark in Waterloo Park",
    "goal": "Export the broad variants with layered peeling bark and large lobed leaves, register the species, apply its growth and size rules, reach the shade target, and show the mapped park trees with collision and test controls in the running game. Until later milestones other shapes use the framework's upright template and all trees its fallback calendar."
  },
  {
    "title": "Add young planes, Exclamation and American sycamore",
    "goal": "Export the upright and sycamore variants, add the sycamore's dark base and white limbs, resolve every record to its form, and show all four forms at true size and summer colour in the park."
  },
  {
    "title": "Carry leaves and colour through the year",
    "goal": "Drive pale opening leaves, small flowers, yellow-brown autumn colour, leaf drop and bare winter twigs from the phenology dates, including jumps, failure and restart."
  },
  {
    "title": "Hang the seed balls through winter",
    "goal": "Choose the bearing trees, show balls growing, browning and hanging in pairs or singly on bare twigs, and break them up from February to the end of April."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver reduced levels and the flight view with matching images, bark and shade, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. Expected numbers come from the rules above, the present code and the map files, and nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case, as `tools/world/findings/spec-tree-framework/baseline.mjs` does, and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. A case holds one date, so every date below is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`. A case cannot call services partway through, so a driver script like that probe makes the timed calls. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-plane-and-sycamore/ready` to `wait`. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes must agree within 0.001 m and angles within 0.1 degree.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and pitch in radians. A positive pitch looks down for the player and for fixed cameras. Fixed cameras have a 56 degree vertical field. The player camera follows up to 4.85 m behind the body, which hides whatever is straight ahead, so both views keep key trees off-centre.

- **Park.** The player stands on the asphalt trail at (849.12, 209.03), ground −0.390, yaw −1.20 facing east-north-east, pitch −0.08.
- **Park Wide.** The camera is at (838, 26, 192), yaw −2.00, pitch 0.50.
- **Trunk.** The camera is at (867.09, 1.349, 207.29), yaw −1.5708, pitch 0. It is 1.2 m west of row 1879 and 1.3 m above that tree's ground of 0.049.
- **Under.** The camera is at (869.79, 1.699, 207.29), yaw 1.5708, pitch −1.10, looking up into the crown of row 1879.
- **Sycamore.** The player stands on the path near Young Street West at (1176.32, 301.40), ground −0.992, yaw 2.75 facing south-south-west, pitch −0.05. Row 2784 stands 8.18 m ahead and 1.64 m left on ground −1.361.
- **Sycamore Wide.** The camera is at (1180, 20, 288), yaw 2.90, pitch 0.65.

| Row | Asset ID | Position | d | Map height |
|---|---|---|---|---|
| 1966 | 10304830 | (860.44, 206.68) | 21 | 14.44 |
| 1879 | 10304786 | (868.29, 207.29) | 27 | 13.00 |
| 1312 | 10304781 | (868.90, 211.59) | 14 | 9.53 |
| 2201 | 10305035 | (865.49, 216.14) | 30 | 14.00 |
| 2390 | 10304844 | (860.29, 197.79) | 25 | 6.30 |
| 1163 | 10304983 | (883.39, 201.58) | 31 | 14.96 |
| 2784 | 10353302 | (1174.71, 309.59) | 32 | 6.30 |

Row 2784 is a sycamore. The rest are recorded as London planes.

### Checks

1. **Milestone 1, player view.** At Park capture the player view, Trunk and Under at 0 s. Rows 1966, 1879 and 2201 stand 11.40, 18.50 and 12.68 m ahead and 1.91, 5.33 and 12.56 m right. Row 1879 reports the London plane form, the broad shape, a supplied diameter of 27 cm and a ring radius of 0.135 m. Between the 25 and 41 cm knots its radius is 4.1112 + (2/16) × 1.6106 = 4.3125 m. Its curve height is 10.5756 m and curve base 3.3124 m, so its base is 3.3124 × 13/10.5756 = 4.0717 m. Trunk shows brown, olive and cream patches with crisp edges. Under shows whole five-lobed leaves with no cut or stretched leaf, and limbs that leave the stem one at a time. The leaf colour is #6f8d49.

2. **Milestone 1, wide view and growth.** Capture Park Wide at 0 s. By projection the first six rows in the table fall inside the frame. A 24.45 m tree that is not a plane, row 4602, stands to the right and may overlap the edge of row 2201. At 1, 2, 3, 4 and 5 s call `walk.planeQA.form` on `w-10304786` with `london-plane` and 3, 14, 41, 61 and 90 cm, capturing Trunk and Park Wide each time. Expect heights 4.1860, 7.2844, 13.7715, 17.5521 and 21.4850 m, and ring radii 0.015, 0.070, 0.205, 0.305 and 0.450 m. The first two use the framework's upright template until milestone 2. Leaves measure 160 by 200 mm each time. The 3 cm stem has no patches. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, bark.** Call `walk.planeQA.bark` at L0 on rows 1879 and 2201. Between 0.5 and 2.5 m each measured share is within 0.05 of 0.42, 0.33 and 0.25. No seam runs up the stem. Compare the two images at every whole-pixel turn around the stem: they never match in more than 60 percent of pixels. Unrelated patterns match in about 34.8 percent, and the 60 leaves room for chance. `barkAt('bloodgood', 27, 4, 0.5)` gives 1, 0, 0. At t = 8 it gives 0.71, 0.165 and 0.125.

4. **Milestone 1, shade.** With `w-10304786` set to 41 cm, call `walk.planeQA.light` at L0 for variants A and B. Both open shares lie from 0.13 to 0.29. Repeat at 25 cm with the same range. Then sample every mip of the two plane leaf patches down to 8 pixels at the 0.43 cutoff. Each cover is within 0.02 of the full-size cover.

5. **Milestone 1, edge case.** Pass records straight to the profile's `infer` function, so the map does not change. `w-10199550`, with neither diameter nor height, draws 15.193 cm and the upright shape. With a height of 12.62 m and no diameter, a record gives (12.62 − 2.36)/0.332 = 30.904 cm and the broad shape. A diameter of 0 counts as missing and 129 cm gives a height of 21.4850 m with a ring radius of 0.645 m. Then test the live collider of row 1879, which exists today and which the framework keeps for map rows. The present rule gives 0.326 × 13 × 0.1 × 0.897 = 0.38015 m. With a 0.05 m probe 1 m above ground on the west side, expect contact at 0.42915 m and clearance at 0.43115 m from the axis. The foot flare, 1.3 × 0.135 = 0.1755 m, stays inside. In a second case with the environment fixture's wind at [5,0] m/s, sample 0, 0.5 and 1.35 s of animation time with the framework's `walk.treeQA.setTime`. No point moves more than 1.1661 × 0.034 × 5 = 0.1982 m from branch bending, before the framework's leaf flutter. The trunk does not move.

6. **Milestone 2, player view.** At Park use `form` to set these trees at 0 s, then capture the player view and Park Wide.

   | ID | Key | d | Shape | Height / radius / base |
   |---|---|---|---|---|
   | w-10304830 | exclamation | 14 | Upright | 7.2844 / 2.3712 / 2.0164 |
   | w-10304781 | bloodgood | 8 | Upright | 5.6271 / 1.5939 / 2.1031 |
   | w-10304844 | american-sycamore | 14 | Upright | 9.0083 / 2.4247 / 1.7551 |
   | w-10304786 | bloodgood | 41 | Broad | 13.7715 / 5.7218 / 4.0339 |
   | w-10305035 | american-sycamore | 41 | Sycamore | 17.5483 / 5.7929 / 3.2402 |
   | w-10304983 | exclamation | 41 | Upright | 13.7715 / 5.1496 / 3.2271 |

   `observe` returns these sizes and shapes. Sycamore leaves are #7a9852 and the others #6f8d49. Then at Sycamore, with the map tree unchanged, row 2784 reports a radius of 4.8068 m and a base of 2.8217 × 6.30/15.1062 = 1.1768 m. Its trunk is dark and scaly at the foot. Set it to 41 cm with `form`: the limbs above 0.40 × 17.5483 = 7.02 m are mostly white. `light` gives 0.07 to 0.23 for it and 0.13 to 0.29 for the 41 cm Exclamation.

7. **Milestone 2, wide view.** Repeat check 6 from Park Wide and Sycamore Wide, then hide the leaves with the framework's mask, then draw the crowns in solid black. The 41 cm Exclamation, Bloodgood and sycamore can be told apart in all three images. The sycamore's bare limbs are the palest thing on the lawn.

8. **Milestone 2, edge case.** Pass all distinct Latin and common name pairs for the 2,488 rows, the four contradictory Acer saccharum rows and the 48 Acer pseudoplatanus rows to the inventory's resolver. The 2,488 map to four forms with none left over, the 48 to another species, and the four are reported as conflicts. Every Waterloo row reports cultivar `unknown`. `sizeFor('exclamation', 19.9)` and `sizeFor('exclamation', 20)` both give upright, while `bloodgood` changes from upright to broad. Call `fail('mesh', 'sycamore')`, then `walk.things.stop()` and `walk.things.restart()`, and wait for `ready`. The restart must succeed with every other feature running. Set `w-10305035` to `american-sycamore` at 41 cm. Expect the framework's upright template at 17.5483 m, one report, a solid trunk and unchanged neighbours. Reload the page, call `form` again and expect the sycamore shape.

9. **Milestone 3, player view through the year.** At Park set row 1966 to `american-sycamore` and row 1879 to `bloodgood`, both at 41 cm. Put both in the `tree-plane-and-sycamore` fixture and use a separate case at 12:00 on each date. Balls do not exist until milestone 4.

   | Date | Expected on row 1879 |
   |---|---|
   | 16 January 2026 | No leaves, 288 twig cards |
   | 25 April 2026 | G = 0, no leaves |
   | 20 May 2026 | G = 25/40 = 0.625, 180 leaf sprays, 288 flower cards, colour #8b9c66 |
   | 4 June 2026 | G = 1, 288 leaf sprays, no flowers, #6f8d49 |
   | 8 October 2026 | K = 7/14 = 0.5, 288 leaf sprays, #9c9448 |
   | 2 November 2026 | K = 1, D = 18/36 = 0.5, 144 leaf sprays, #ba9d4f |
   | 20 November 2026 | D = 1, no leaves |

   The dates and factors in this table were computed with the present phenology code. The autumn rows hold only without fall-colour. Once it is built, its own dates and values decide.

10. **Milestone 3, wide view.** From Park Wide capture 20 May, 2 November and 16 January at 12:00. The crowns are half open and pale, then yellow-brown and thin, then bare.

11. **Milestone 3, edge case.** Set row 1879 to `bloodgood` at 41 cm and move between dates with `walk.clockQA.pin`. Call `walk.phenologyQA.setDepartures(-2, 0)`, which shifts spring by +4 days. At noon on 29 April G = 0, and at noon on 8 June G = 1. Set (0, 0) again. Then, in a new case on 16 July, call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start is waiting, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, call `walk.things.restart()` and wait for `ready`. Expect one set of trees, one collider each and no late change. Finally call `fail('calendar')`, pin 20 May at 12:00 and expect G = 0.625 from the table dates and one report. Pin 21 May and expect phenology's values again. Set a 3 cm `bloodgood` on 16 July and expect floor(0.5456 × 288) = 157 sprays.

12. **Milestone 4, player view.** At Sycamore use the unchanged map tree in row 2784 and at Park the unchanged row 2201, and capture at 12:00 on each date. Row 2784 has v = 0.669797 and 32 cm, so it bears round(96 × 17/25) = 65 sprays. Row 2201 has v = 0.392201 and 30 cm, so it bears round(96 × 15/25) = 58.

    | Date in 2026 | Share on the tree | Row 2784, single balls | Row 2201, pairs | Broken |
    |---|---|---|---|---|
    | 16 January | 1 − 0.10 × 46.5/62 = 0.925 | floor(60.1) = 60 | floor(53.7) = 53 | 6 and 5 |
    | 15 March | 0.90 × (1 − 42.5/89) = 0.4702 | floor(30.6) = 30 | floor(27.3) = 27 | 3 and 2 |
    | 1 May | 0 | 0 | 0 | 0 |
    | 16 July | 1, at 42.5/89 = 0.4775 size, #8fa05a | 65 | 58 | 0 |
    | 15 October | 1, #8a6842 | 65 | 58 | 0 |
    | 25 November | 1 | 65 | 58 | 0 |

    On 16 January the balls hang straight down on visible threads against the sky, singly on the sycamore and in pairs on the plane. On 16 July they are hard to find among the leaves. On 15 October phenology's own `seeds` value is still 0, and by 2 November it is 1 while every ball here stays on the tree.

13. **Milestone 4, wide view.** From Sycamore Wide and Park Wide capture 25 November and 15 March at 12:00. Balls appear in the outer crowns of rows 2784, 1966, 1879, 2201, 2390 and 1163. Row 1312 has none, because it is 14 cm.

14. **Milestone 4, edge case.** At Sycamore step from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect floor(0.95 × 65) = 61 sprays both times, with the same indices. Set row 2784 to `exclamation` at 41 cm and expect 24 sprays of pairs on 25 November. Set it to `american-sycamore` at 14 cm and expect none. Force `balls('w-10304781', true)` on the 14 cm row 1312 and expect 24 sprays, then undo it. Cut one limb with the framework's `walk.treeQA` cut control and expect its balls to go with it, and only those. Call `fail('texture')`, restart, and expect no balls, plain averaged bark and one report.

15. **Milestone 5, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 436 + 411 = 847 in Waterloo, 505 + 873 + 219 + 44 = 1,641 in Kitchener and 2,488 in all, with every row given one form and one shape. In the present world expect 62 bound rows, 51 with supplied diameters and 11 inferred by rule 2, and the 23 bearing trees listed in Coverage. Report the other 73 rows in the map square as placed or still awaiting the inventory. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Park Wide and expect the image from check 2 at 0 s. Check Kitchener records in a detached reader and list the pages without walkable ground.

16. **Milestone 5, reduced against full detail.** From Park, Park Wide, Sycamore, Sycamore Wide and the recorded travel flight from Park to Sycamore, capture the automatic image and the forced full-detail image from the same frozen state. The trip is √(327.20² + 92.37²) = 340.0 m, so the present flight rises to 370 + 0.16 × 340.0 = 424.4 m. For the flight alone, turn reduced motion off and restore the native timers as the framework's probe does, then call `walk.travel(-1, {x: 1176.32, z: 301.40, yaw: 2.75, pitch: -0.05, label: 'Sycamore'})`. Repeat with the forms of check 6 on 16 July, and with the map trees on 16 January, 20 May and 2 November. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. No crown may change size, position or shade when its level changes, and no trunk may change its patches. `light` and each `bark` share at L1 and L2 are within 0.02 of L0. At least one tree must use L1 and at least one must use L2 in the flight, or the check fails.

17. **Milestone 5, performance.** At Park on 16 July and at Sycamore on 16 January, with the unchanged map trees, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it, because the replacement does not advance. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build. The first set is the baseline. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. These trees use at most 7,984, 2,040 and 8 triangles each at L0, L1 and L2, and at most 36 draws per pass. Textures use at most 11.184864 MB compressed, or 44.739456 MB where the browser lacks support, and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and removing the old tree meshes.
- **city-tree-inventory** owns positions, status, contradictory names, rows at the same point, stumps and new trees.
- **private-and-woodlot-trees** and **seagram-lofts-and-barrel-warehouse-park** own planes and sycamores on their own land.
- **seasonal-phenology** owns its dates, including its October seed window. **Fall-colour** owns autumn colour once built.
- **fallen-branches-and-tree-litter** owns balls, bark plates and twigs on the ground. **Fallen-leaves** owns fallen leaves.
- **tree-pruning-and-utility-clearance**, **tree-grates-and-guards** and **young-planted-trees** own wire cuts, grates, stakes and guards.
- Leaf disease is left out, because no city record says which trees have it.
- **tree-climbing** and the wildlife items own what happens in these trees.
