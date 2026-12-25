# American beech

## Summary

Beeches in Waterloo and Kitchener look like beeches. Their bark stays smooth and grey for life. Young trees hold papery dead leaves through the winter, which bleach from copper to straw before they fall in spring. A few old trunks carry initials that have stretched as the tree grew. The item covers wild American beech, European beech and weeping beech. All 326 standing records share three exported shapes, two variants of each and one small texture set. More than half of the measured trees are saplings only 2 to 9 cm thick, so the saplings matter as much as the giants.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory and fall-colour are written specs with no code. The game draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds, so the 32 beeches on today's map look like any other broadleaf tree. Every framework, inventory or fall-colour function named below is a promise in its spec. Build the framework's milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

All pages were read and all data was queried on 24 December 2026. Pages without a date are undated.

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026. It holds 213 beeches with STATUS Existing. Take species, position, TREE_TYPE and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026. It holds 113 ACTIVE beeches. Take species, position, LOCATION, PARK, OVERHEAD_HYDRO and MAP_DBH_CM.
- [Kitchener Crown Height Model 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), a 1 m height raster sampled at every Kitchener row. Take the height curves. A taller neighbour can raise a sample.
- `public/assets/campus.json` and `tools/canopy.mjs`. They give the position and height of the 32 beeches already on the map, and show which heights were measured.

### Shape, bark, leaves and fruit

- [Trees and Shrubs Online, Fagus grandifolia](https://www.treesandshrubsonline.org/articles/fagus/fagus-grandifolia/). Smooth pale grey bark, blades 6 to 12 cm by 2.5 to 7.5 cm with 9 to 14 pairs of veins and sparse clear teeth, buds to 1.5 or 2 cm, burs 1.5 to 2 cm, straw-coloured autumn leaves, and dead leaves kept on young trees and lower branches.
- [NC State Extension, Fagus grandifolia](https://plants.ces.ncsu.edu/plants/fagus-grandifolia/). Height 60 to 80 feet, spread 40 to 80 feet, golden bronze autumn colour, nuts in September and October, leaves lasting into winter.
- [NC State Extension, Fagus sylvatica](https://plants.ces.ncsu.edu/plants/fagus-sylvatica/). Height 50 to 60 feet, spread 35 to 50 feet, darker grey bark that becomes like elephant hide, blades 2 to 4 inches with wavy toothless edges and 7 to 9 pairs of veins.
- [Wikipedia, Fagus grandifolia](https://en.wikipedia.org/wiki/Fagus_grandifolia). Slender buds 15 to 20 mm long and 2 to 3 mm wide. Few nuts before the tree is about 40 years old. The smooth bark attracts carvers.
- [Wikipedia, weeping beech](https://en.wikipedia.org/wiki/Weeping_beech) and [Van den Berk Nurseries, Pendula](https://www.vdberk.com/trees/fagus-sylvatica-pendula/). Up to 25 m, usually wider than high, with rising limbs whose branches hang straight down almost to the ground.
- [Photograph of a young stem in winter](https://commons.wikimedia.org/wiki/File:Fagus_grandifolia_young_tree_trunk_with_winter_leaves_and_buds.jpg). Take the pale curled leaves, the long copper buds and the smooth grey stem with small dark pores.
- [Photograph of American beech, Wyckoff, New Jersey](https://commons.wikimedia.org/wiki/File:American_Beech_(Fagus_grandifolia)_-_Wyckoff,_New_Jersey_2023-01-15.jpg), 15 January 2023. Take the copper-tan leaves on level lower branches.
- Photographs of weeping beech [in leaf](https://commons.wikimedia.org/wiki/File:FagPendulaBeckedorf072005.jpg) and [bare](https://commons.wikimedia.org/wiki/File:Fagus_sylvatica_-_leafless.JPG). Take the broad curtain, the arching leaders and the uneven hem just above the grass. The bare tree has almost no dead leaves.

### Winter leaves

- [Heberling and Muzika, Ecosphere, 2023](https://par.nsf.gov/servlets/purl/10486461). A survey of 62 American beeches in Pennsylvania in January and February 2021. Dead leaves were far more common on trees under 5 m, and on large trees were almost only on lower branches. Equal neighbours could have many or none. On saplings most stayed well into spring, and half of the watched leaves fell within two weeks in early April.
- [Clemson HGIC on marcescence](https://hgic.clemson.edu/when-leaves-dont-let-go-marcescence/) and [Botany Karen, January 2021](https://botanykaren.net/2021/01/17/a-deciduous-tree-that-keeps-its-leaves-in-winter/). Copper winter leaves on young trees stay until spring.

### Carvings and wood

- [Wikipedia, Arborglyph](https://en.wikipedia.org/wiki/Arborglyph). Carved letters stretch as the tree grows.
- [Photograph of scarred beech bark](https://commons.wikimedia.org/wiki/File:Scarred_American_Beech_Bark.JPG). Dark corky floors, raised pale lips, and upright strokes far wider than level ones.
- [Photograph of a carved trunk](https://commons.wikimedia.org/wiki/File:Beech_Tree_Trunk_with_Carving.jpg). Take the scattered initials and one heart. Copy no real name from either photograph.
- [The Wood Database, American beech](https://www.wood-database.com/american-beech/) and [European beech](https://www.wood-database.com/european-beech/). Basic specific gravity 0.54 and 0.53.
- [Invasive Species Centre, beech leaf disease](https://www.invasivespeciescentre.ca/invasive-species/meet-the-species/invasive-pathogens/beech-leaf-disease/). The Ontario counties it lists do not include Waterloo Region, so do not draw the disease.

This item adds no player action, so no reference game footage was timed.

## Player experience

It is January. Most trees are bare, but near the path a thin young tree is still full of dry, curled leaves, pale as paper. The sapling beside it is the same size and quite bare.

Further on stands an old beech. Its trunk is one smooth grey column with a few eye-shaped scars where branches once grew. At chest height someone long ago cut a pair of initials, now wide and dark with swollen pale edges. Only the lowest branches still hold some copper leaves.

In May the pointed buds open into yellow-green leaves. In July some old trees carry small prickly burs. In late October the crown turns gold and bronze. Then most leaves fall and the young trees keep theirs.

In an older Kitchener park a weeping beech stands like a green tent. The player can walk through its hanging curtain and stand beside the trunk.

These results are bad:

- Bark with ridges, plates or deep cracks, at any size.
- A 3 cm sapling with old-looking bark, burs or a carving.
- An old beech covered in dead leaves from top to bottom, or every sapling holding the same amount.
- Carvings that look like a clean printed font, float off the bark or repeat side by side.
- A weeping beech drawn as a willow, a mushroom cap or a normal tree with drooping tips.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score. The player cannot carve a tree.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres, H is the tree's height and "hash(a, b)" is the `hash` function in material-library's `catalog.ts`: FNV-1a over the parts joined by null bytes. It returns an unsigned 32-bit integer, so divide it by 4294967296 here. Values without a named source are chosen, with the reason beside them or at the head of their table. "Mix" always means a mix in linear light.

### Kinds

Register `fagus-grandifolia` and `fagus-sylvatica` with tree-framework, the second with a `pendula` cultivar override, and the genus key `fagus`. Keep one table in `profile.ts` from the inventory key to a kind and a phenology key.

| Kind | Inventory key | Phenology key | Exported shape |
|---|---|---|---|
| American | `fagus-grandifolia` | `american-beech` | american |
| European | `fagus-sylvatica` | `european-beech` | european |
| Weeping | `fagus-sylvatica` with `pendula` | `weeping-beech` | weeping |
| Unnamed | `fagus` | `beech` | american, reported as `unnamed` |

22 records say only "beech". They get the American shape because American beech is the more common of the two in the lists. `coverage` counts them apart and claims no species. No record names a copper or purple cultivar, so draw none.

### Growth

Supply these knots to the framework, which interpolates between them. Each cell is height / crown radius / crown base.

| d (cm) | American | European | Weeping |
|---|---|---|---|
| 3 | 2.9 / 0.50 / 0.80 | 2.6 / 0.45 / 0.60 | 2.0 / 0.45 / 0.50 |
| 5 | 3.7 / 0.80 / 1.00 | 3.2 / 0.70 / 0.70 | 2.5 / 0.70 / 0.50 |
| 8 | 5.2 / 1.30 / 1.20 | 4.2 / 1.10 / 0.80 | 3.3 / 1.10 / 0.45 |
| 14 | 8.0 / 2.20 / 1.60 | 5.6 / 1.80 / 1.00 | 4.6 / 1.90 / 0.40 |
| 25 | 11.7 / 3.60 / 2.00 | 7.2 / 2.80 / 1.30 | 6.7 / 3.10 / 0.35 |
| 40 | 14.4 / 5.20 / 2.30 | 9.6 / 4.30 / 1.60 | 10.2 / 5.40 / 0.30 |
| 60 | 17.4 / 7.00 / 2.60 | 13.0 / 6.20 / 1.90 | 12.8 / 7.60 / 0.30 |
| 90 | 20.5 / 9.50 / 2.80 | 16.5 / 8.00 / 2.10 | 15.5 / 10.00 / 0.30 |

- **Heights** follow the Kitchener height model for trees of 10 cm and more. The mean absolute error is 3.44 m over 39 American, 2.55 m over 37 European and 1.07 m over 4 weeping trees. For example, American beeches with a median of 53 cm have a median sample of 16.63 m, and the curve gives 16.35 m. The samples read 0.88 m above the American curve and 0.76 m above the European one on average. The curves stay a little low because taller neighbours raise some samples.
- **Crown radii and bases** are chosen. Mature American trees reach 14 to 19 m wide, inside NC State's 12.2 to 24.4 m. The 60 cm European tree is 12.4 m wide, inside NC State's 10.7 to 15.2 m.
- **Weeping beech** is wider than high from 40 cm, as the sources describe. The best local tree, `k-54b5ae89-5dcc-4ac5-b144-edcd1efc2dd3` at 42 cm, measures 11.03 m tall with a radius of about 6 m. The curve gives 10.46 and 5.62 m.

Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem. When a mapped height replaces the curve's, the framework scales the crown base by the same ratio. The radius stays.

**Woods form.** 27 American beeches of 14 cm and more in Breithaupt Park and Highland Courts Park, Kitchener, grow in closed woods. Keep their height, multiply the radius by 0.8 and set the crown base at 0.35 H. The factors are chosen for shaded trunks, which lose their low branches. A 60 cm tree is then 17.4 m tall with a radius of 5.6 m and a base at 6.09 m. Keep the reviewed ID list in `woods.json`. Later woodlot items can add IDs. None of the 27 is on today's map.

### Which size a tree gets

37 of the 326 records have no diameter. A mapped height is not always a measurement either. `tools/canopy.mjs` starts from an estimate e = clamp(2.36 + 0.332d, 3.65, 22), or e = 7 without a diameter. It limits a laser height to between min(0.73e, 6.3) and 1.66e + 1. Without a diameter the limits are 5.11 and 12.62 m. Of the 32 mapped beeches, 14 have a real laser reading, 7 have the estimate and 11 sit at the upper limit.

Use this order for each tree.

1. A diameter above 0 and at most 250 cm wins and is never changed.
2. A mapped height that matches none of e and the two limits, within 0.006 m for rounding, is a reading. Keep it.
3. With a diameter, a height that matches one of the three says nothing exact. Discard it and use the curve.
4. Without a diameter, exactly 7 m means the laser gave nothing, so discard it. Keep 5.11 or 12.62 m. A tree cut off at 12.62 m is at least that tall, so this is the closest height known.
5. If a height was kept and the diameter is missing, invert the kind's height curve. Clamp to 3 cm and to the largest recorded tree: 77 cm for American and unnamed, 99 cm for European and 42 cm for weeping.
6. If nothing is left, draw d from the table below at u = hash(ID, `beech-diameter`), interpolating linearly between quantiles.

| Kind | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 1 |
|---|---|---|---|---|---|---|---|---|---|
| American, unnamed | 2 | 3 | 3 | 3 | 3 | 12.5 | 50.9 | 61.15 | 77 |
| European | 2 | 5 | 8.8 | 16 | 25 | 45 | 70.4 | 77.6 | 99 |

The rows come from the 198 measured American and 65 measured European trees of both cities. All six weeping trees have a diameter, so a later one without gets the European draw clamped to 42 cm. The result is 289 recorded, 11 inverted and 26 drawn sizes. Mark every inverted or drawn size `inferred`.

For example, nine European beeches, among them five in a clump on Mohawk Avenue, are mapped at 12.62 m. They invert to 40 + 20 × (12.62 − 9.6)/3.4 = 57.765 cm. The clump's stems stand only 1.28 to 5.39 m apart, so that size may be too large. Check it against a street photograph and correct it in the inventory if one shows thinner trees.

### Trunk and branches

Keep the framework's ring at 1.3 m, its taper and its foot flare of 1.3. The trunk is round, and no lobes are added. Use its 12 limbs, 36 laterals, 72 shoots and 288 leaf sprays with rows turned 137.5 degrees. Override these values, chosen to match the described habits.

| Value | American | European | Weeping |
|---|---|---|---|
| Lowest limb, angle from vertical | 80° | 65° | 50° |
| Highest limb, angle from vertical | 30° | 25° | 35° |
| Bend at midspan, share of limb length | 0.05 downward | 0.05 upward | 0.25 upward, then over |
| Limb base radius, share of parent | 0.35 | 0.38 | 0.42 |
| Crown profile at 0, 0.25, 0.5, 0.75, 1 | 0.75, 1, 0.95, 0.70, 0 | 0.80, 1, 0.98, 0.72, 0 | 1, 1, 0.90, 0.65, 0 |
| Sprays | level flat tiers | level, denser | hang along the shoots |

Weeping limbs leave the stem between 0.28 and 0.92 of H, rise, arch over and carry shoots that hang vertically. The hem is uneven: each shoot ends between the crown base and 0.9 m above it, by a hash of its index. The stem shows through gaps in the curtain. Keep the framework's wind weights of 0.16, 0.24, 0.32 and 0.28. Detached wood weighs 540 kg/m³ for American and unnamed trees and 530 for European and weeping, from the specific gravities above.

### Bark

Beech bark never becomes rough. Relief is at most 0.5 mm at any age, so the outline of the trunk stays clean.

| Property | American | European and weeping |
|---|---|---|
| Young, up to 8 cm | #a3a39b | #8b8d88 |
| Mature, from 40 cm | #9c9d97 | #7f827e |
| Dark pores, 1 to 3 mm wide | 40 per m² | 40 per m² |
| Eye-shaped branch scars, 60 to 150 mm wide | 1 per metre of trunk from 25 cm | 1 per metre from 25 cm |
| Pale lichen patches, #b9bdae | 8 percent of mature bark | 4 percent of mature bark |
| Folds like elephant hide at limb collars | none | from 40 cm |
| Twigs | #6f5d4c, 2 mm | #6f5d4c, 2 mm |

Mix young to mature linearly in d. Colours and densities are chosen by eye from the photographs.

### Carvings

Only trunks wide enough to tempt a carver get one. A tree is eligible when it is not weeping and d is at least 30. It is carved when hash(ID, `beech-carving`) is below 0.60 in a park or cemetery and below 0.20 elsewhere. The two chances are chosen to meet the wish that beeches are often carved, mostly where people linger. With the sizes above, 88 trees are eligible and 35 are carved.

For a carved tree:

- **Count.** 1 + floor(3 × hash(ID, `beech-carving-count`)) marks, so one to three.
- **Age.** a = 5 + hash(ID, `beech-carving-age`) × (min(60, (d − 20)/0.6) − 5) years. This assumes 0.6 cm of diameter growth a year and that nobody carves a trunk under 20 cm. Both are chosen.
- **Stretch.** s = d/(d − 0.6a). Bark grows around the trunk and hardly along it, so the mark is 0.14 × s wide and keeps its height.
- **Stroke.** Level strokes are 5 + 0.1a mm wide. Upright strokes are that times s, as in the photograph.
- **Place.** The angle is 360° × hash(ID, `beech-carving-angle`), from south turning through east. The centre is 1.1 + 0.5 × hash(ID, `beech-carving-height`) above ground.
- **Design.** Cell floor(8 × hash(ID, `beech-carving-mark`)) of eight.
- **More marks.** For the second and third (j = 1, 2) add 110° and 230° to the angle, use the height hash plus j/3 modulo 1, the cell plus 3j modulo 8 and the age × 0.7^j. Marks on one tree therefore never touch or repeat.

The eight designs are invented: two pairs of initials, two of "pair + pair", two hearts with initials and two pairs with a two-digit year. Use only the letters A B C D E G H L M N P R T W, no pair of equal letters, no year 69 or 88 and no real person's name. Draw them as uneven knife cuts. Check each finished design for an unwanted meaning before export.

The floor of a cut is corky #3b3a33 and its raised lip is #b4b3aa. The relief is 2 to 4 mm and is shading only. At 1.5 m a 540 pixel test camera with a 56° field has 507.8/1.5 = 338.5 pixels per metre, so 3 mm is one pixel and real depth would not show. Store each design as a signed distance, so the stroke can widen without another texture.

As an example, `w-10304176` is 59 cm thick with carving hash 0.365418. It has two marks. The first is cell 4, 33.458 years old with s = 59/(59 − 20.075) = 1.51573. It is 0.2122 m wide with strokes of 8.35 mm level and 12.65 mm upright, centred 1.3576 m above ground at 348.2°, almost due south.

### Leaves

- American blades are 0.100 × 0.050 m with 11 pairs of straight veins, each ending in a small tooth. European and weeping blades are 0.080 × 0.055 m with 8 pairs and a wavy, softly fringed edge without teeth. Both lie inside the listed ranges.
- Blade size never changes with d. A spray covers 0.18 of the crown radius with a minimum of 0.10 m. Never scale a blade to fill a gap.
- For trees of 14 cm and more, sky shows through 6 to 18 percent of the leafed crown in a side projection of the export. The range is chosen so that beech reads as dense shade.

| Colour | American, unnamed | European, weeping |
|---|---|---|
| Opening | #b9c97a | #b4c86e |
| Summer | #4f7a3c | #3f6a34 |
| Turning | #a09a48 | #a09a48 |
| Peak | #ca9a45 | #ca9a45 |
| Dead, fresh | #b08a5c | #b08a5c |
| Dead, bleached | #dcc9a6 | #dcc9a6 |

Turning, peak and fresh dead are [fall-colour](fall-colour.md)'s beech palette, where the peak is the even mix of #c48a38 and #d0a850. Register no palette. The other colours are chosen from the photographs.

### Through the year

Read G (growth), K (colour), D (leaf drop), `flower`, `seeds` and `seedAvailable` from `plant(phenologyKey, snapshot)`. The built records already suit beech, so register none. All four keys share these dates when the annual shift is zero.

| Event | Date |
|---|---|
| Leaves start to open, G = 0 | 25 April |
| Flowers start, peak and end | 13, 20 and 27 May |
| Fully leafed, G = 1 | 4 June |
| Nuts released: start, peak, end | 8, 15 and 22 October |
| Colour starts, K = 0 | 10 October |
| Fully turned, first leaves fall | 25 October |
| Only retained leaves left, D = 1 | 26 November |

**How many dead leaves a tree keeps.** Let u = hash(ID, `beech-dry`). If u is below 0.15 the tree keeps none, h = 0. Otherwise h = min(1, y × (0.5 + (u − 0.15)/0.85)). y is 0.70 up to 8 cm, 0.12 from 40 cm and linear between them. Multiply h by 0.4 for a weeping beech, because the bare photograph shows almost no leaves. The numbers are chosen to follow the survey: young trees keep many, old ones few, and equal neighbours differ. 49 of the 326 IDs keep none.

**Which leaves they are.** Rank all 288 sprays once, lowest first. The rank value is w × (height in the live crown, 0 to 1) + (1 − w) × (a hash from 0 to 1). w is 0.20 up to 8 cm, 0.80 from 40 cm and linear between. A sapling is dressed all over and an old tree keeps a low skirt.

- **Spring and summer.** Draw floor(288h(1 − G)) dead sprays from the low end and floor(288G) new ones from the high end. The dead ones are pushed out as the new ones open.
- **Autumn.** floor(288(1 − D + hD)) sprays stay attached. The first floor(288hD) of them are dead and the rest are living. Both counts move one way, so no fallen spray returns.
- Add 0.000001 before each floor to absorb rounding.
- **Living colour.** While K is 0, mix opening to summer by G. After that fall-colour decides. If it is not built, use mix(summer, turning, 2K) below K = 0.5 and mix(turning, peak, 2K − 1) above.
- **Bleaching.** Dead leaves are mix(fresh, bleached, b), where b runs linearly, by calendar day, from 0 on 1 December to 1 on 1 April and then stays 1 until they fall. Always measure from the latest 1 December, so nothing jumps on 1 January. The dates are chosen: the survey saw the main fall in April. At noon b is 0.1198 on 15 December, #b69369, and 0.3843 on 16 January, #c2a67f.

The survey's saplings lost half of their leaves in early April. The built calendar holds them until new growth pushes them off from 25 April. Keep the calendar's rule, because one owner for leaf dates matters more than two or three weeks.

**Buds, flowers and burs.**

- When G is 0 or D is 1, every spray shows a twig card with slender pointed copper buds, 20 × 3 mm, #a5713f.
- A tree of 25 cm or more shows floor(144 × flower) sprays with small hanging flower heads, 20 mm wide and #b8b070. They are not showy, so publish no petal fall.
- The same trees bear burs. The size limit is chosen because beeches bear few nuts before about 40 years. A tree has a heavy crop of 96 cards when hash(ID, year, `beech-mast`) is below 0.30 and a light crop of 12 otherwise. The chance is chosen, for a heavy crop about one year in three.
- Burs start on 4 June and grow linearly, by calendar day, to 20 mm on 1 September. Show none before 4 June. They mix from green #8f9a5a on 1 September to brown #8a6a42 on 1 October. Show floor(crop × (1 − `seeds[0]`)), and none when `seedAvailable` is false. All have fallen by 22 October, plus any annual shift.

## States and edge cases

**Seasons are computed, never accumulated.** A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing. The annual shift of up to 4 days moves the phenology dates. It does not move the bleaching or bur dates.

**New year.** On 31 December D is 1 and on 1 January G, K and D are 0. The dead count is floor(288h) on both sides and b runs on, so nothing changes at midnight.

**Saplings.** 153 trees are under 10 cm, and 135 of them are American saplings in Waterloo. At 3 cm the stem is smooth with a ring radius of 0.015 m, no scars, burs or carving, and whole blades of full size. The framework's slender class keeps the camera from being pushed by the stem.

**Contradictory name.** Waterloo `w-10113788` has the Latin name Fagus grandifolia and the common name "Beech, european". The inventory decides. This spec counts it as American.

**Near matches.** `w-10119564` lies 0.911 m from map row 149 and `w-10254959` lies 0.976 m from row 959. Another record matches each of those rows exactly. The inventory decides whether these two are extra trees.

**A stem wider than its old collision circle.** Row 1120, `w-10305975`, is 97 cm thick, so its stem radius is 0.485 m. Its mapped height of 13.70 m gives an old circle of only 0.4006 m. The framework rejects such a tree and keeps its fallback. Report it in `coverage`, and have the inventory supply a reviewed circle. Do not shrink the tree.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over the curves. Narrow the crown on that side and keep the stem. For a weeping beech over a path, lift the hem to the framework's clearance on that side only.

**Overhead wires.** Four American and one unnamed beech in Kitchener stand under single-phase lines, and one European and one weeping beech under three-phase lines. Draw their natural shape. Tree-pruning-and-utility-clearance cuts any tree.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. Leaves, burs and carvings touch nothing. The weeping curtain touches nothing either, so a player walks through it.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, dead leaves, buds and burs with it. Do not fill the retained set again from other limbs. A cut through a carving removes the part above the cut. A dead standing tree shows bark, carvings and bare wood only.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. Wind does not remove dead leaves, because the survey found that shaking did not dislodge them.

**Loading failure.** An error thrown from `setup` stops every feature and the map, and a slow `setup` holds up every later feature. Load all of this item's files in parallel inside `setup`, before registering, and catch each error there. Allow the whole set 15 seconds, a chosen limit, then treat what is missing as failed. The capture harness replaces `setTimeout` with simulated time, so this limit cannot run out while a capture loads.

- If a shape's mesh fails, register that kind with the framework's upright template and this item's sizes and colours. Report it once with `console.error` and try again on the next page load.
- If the textures fail, use the framework's pointed oval leaf and bark cells with this item's colours, and draw no carving.
- If `plant` throws while the game runs, catch it, use the dates above with no shift and report it once.

**Stop, restart and late results.** Register every disposer with `ctx.onCleanup`: the species, the finishes, the subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released, the framework returns its trees to the fallback in the same frame with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree and carving.

## Interfaces

Put TypeScript in `src/things/tree-beech/`, with `profile.ts` for tables and sizes, `season.ts` for the yearly rules, `carving.ts` for marks, `texture.ts` for the two maps, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, census and checks in `tools/things/tree-beech/`, and exports with `woods.json` in `public/assets/things/tree-beech/`.

### What it uses

Declare `requires` as a getter that lists `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness`, and adds `fall-colour` only when it is in `catalogue()`. Copy the `installed` test in `src/things/seasonal-phenology/thing.ts`. A listed feature that is not installed stops the whole game, and `ctx.get` throws for one that is not listed.

- **[tree-framework](tree-framework.md), not built.** `registerSpecies`, `tree`, `within`, `raycast` and `walk.treeQA`. It owns run-time meshes, wind, collision, detail choice, damage and flight.
- **[city-tree-inventory](city-tree-inventory.md), not built.** `standing(rect, signal)` and `resolveSpecies`, with IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`. It stages the trees.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` once before it.
- **asset-pipeline, built.** Import `readAsset(manifest)` and `loadLevel(asset, variant, level, signal)` from its `index.ts`. It returns no service, and neither does capture-harness, whose `registerCapture` is imported from its `thing.ts`.
- **material-library, built.** `registerFinish(id, 'vegetation', overrides)` returns a disposer and rejects an id already in use. Import `hash` from its `catalog.ts`.
- **fall-colour, not built and optional.** It already covers beech, so this item only supplies the hooks below.

Five needs go beyond what those specs promise. Each is a small addition to another item, made in the milestone named. The first four are shared with sibling tree specs, so build each one once.

1. **Size rule, milestone 1.** The optional `infer(record)` in the framework's species profile, which the [Norway maple](tree-norway-maple.md) and [ironwood](tree-ironwood-and-hornbeam.md) specs also ask for. As the ironwood spec explains, it may replace a mapped height that equals the map formula's estimate or limits, and the inventory stages these trees again when the profile arrives. It never changes a supplied diameter, a reviewed value or a laser reading.
2. **Spray cards and spring tint, milestone 3.** The channels `spray` and `leafTint`, named in the Norway maple spec.
3. **Share and order of retained leaves, milestone 3.** Two sibling specs use one name for two different things. Ironwood's `retain(record)` returns the share h. The [bur and white oak](tree-bur-and-white-oaks.md) spec's `retain(cluster)` returns a cluster's place in the persistence order. Beech needs both. Name them `retention(record)` and `persistence(cluster)`, and have whichever tree is built first add both. Fall-colour uses `retention` in place of phenology's fixed 0.2 for beech, and the framework uses `persistence` in place of its plain hash with the counts given above.
4. **Winter owner.** When winter-trees is built it decides the dead share from 1 January. It must call `retention` too, or a sapling would change at midnight.
5. **Bleaching, milestone 3, new.** Fall-colour's `agedColour(key)` returns one colour for every month. Add an optional second argument, `agedColour(key, instant)`, and let a species profile supply the function. Without the argument it returns the fresh colour as now.

This item also adds a **`mark` channel** to its own bark material in milestone 2: cell, height, angle, width, height of the mark and stroke, for up to three marks on each tree. The shader reads them from the tree's instance data, so carvings add no draw.

### What it provides

`ctx.get('tree-beech')` returns:

| Function | Result |
|---|---|
| `form(id)` | Kind, woods flag, diameter, height, the evidence for each and the list of marks |
| `state(id, instant?)` | G, K, D, h, living, dry, flower and bur counts, crop, b and mean leaf colour |
| `sizeFor(kind, d)` | Height, crown radius and crown base from the curves |
| `coverage()` | Counts by city, kind, size rule, carving and unresolved record |
| `ready` | A promise that resolves once the loaded trees are bound |

An unknown ID or kind, or a diameter that is not a positive finite number, throws a `RangeError`. Do not wait for `ready` inside `setup`.

The items below have no code today. Each hook is an offer to them, and no check here depends on them.

- **fall-colour** and **winter-trees** get `retention`, `persistence` and the bleaching colour. **spring-bloom-sequence** gets flower intensity.
- **fallen-leaves** and **airborne-seeds-and-petals** read `state` over an interval. They own everything that has left the tree.
- **woodlots-and-understory** and **private-and-woodlot-trees** can register trees with the same keys and add woods IDs.
- **victoria-park-plantings**, **waterloo-park-plantings** and **cemetery-trees-and-grounds** place trees by species key.
- **young-planted-trees** uses `sizeFor` below 14 cm. **tree-climbing** uses the framework's limb queries.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **destructible-vegetation** cut and remove trees through the framework.
- Wildlife items can read the bur crop as food.

### Existing code

Add an import and a `beechQA` getter to `src/main.ts`, beside `phenologyQA` in the `walk` object. The build finds `thing.ts` by itself. Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts`, `tools/canopy.mjs` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.beechQA`. Like `walk.phenologyQA`, it is undefined while the features are stopped. Its overrides live in memory only and end when the features stop.

- `form(id, kind, d, woods?)` replaces one tree at the same root with no legacy height or fit. `restore(id)` undoes every override on that tree.
- `mast(id, value)`, `carve(id, value)` and `dry(id, value)` force that tree's draw of the same name.
- `fail(stage, shape?)` makes the next `mesh` or `texture` load fail, or the next `calendar` read throw. `hold(stage)` pauses the next load and returns a function that releases it. Keep both in module memory outside `setup`, so they survive a stop and restart. Both act before the file is requested, so a test causes no failed network request. The 15 second limit does not run during a hold.
- `enable(on)` disposes or renews the species registrations, so the fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, least and greatest ring radius, the ranks of the dead sprays, the submitted level and triangles.
- `census()` returns `coverage`.

When `'__take' in window`, register the capture adapter with `registerCapture('tree-beech', adapter)`. It accepts `form`, `mast`, `carve` and `dry` settings from a case's `fixtures`, and its wait name is `tree-beech/ready`. Adapters run in alphabetical order, so this one runs before `tree-framework`: store the settings, apply them when the trees bind, and return plain JSON data. An unknown setting, stage or ID throws.

## Coverage

| Kind | Waterloo | Kitchener | Total | With a diameter |
|---|---|---|---|---|
| American | 161 | 45 | 206 | 198 |
| European | 42 | 50 | 92 | 65 |
| Weeping | 0 | 6 | 6 | 6 |
| Unnamed | 10 | 12 | 22 | 20 |
| All | 213 | 113 | 326 | 289 |

The totals agree with the wishlist's "about 210" and "110".

- **Waterloo American.** 153 park and 8 street trees. The largest groups of beeches are the 50 at the Bechtel reserve, 38 in Laurelwood park and 14 in Cornerbrook park.
- **Waterloo European.** 26 street, 10 park and 6 cemetery trees, on older streets such as Mohawk Avenue and Young Street West.
- **Kitchener.** 35 American, 31 European and 5 weeping beeches stand in parks. Victoria Park has 21 beeches, Breithaupt Park 17, Highland Courts Park 11, Speakers Corner 9 and Rockway Gardens 6. Eight American, nine European and one weeping beech stand on lawns.
- **Largest.** The thickest is the 99 cm European beech `k-81e78642-c24e-4eb5-99fc-04f1f419cb32`. 68 trees are 30 cm or more.

The trees occupy 107 cells of 256 m. The densest circle of 50 m radius holds 28 American saplings around `w-10395446` at (3518.73, −1777.30), which is outside today's walkable ground.

On today's map 32 records share a root with an existing tree: 14 American, 14 European and 4 unnamed. City-tree-inventory places the others as ground pages arrive. All Kitchener trees, and so every weeping beech, lie outside today's map. This item binds to every page and invents no tree. Beeches in woodlots that no city lists belong to the woodlot items.

Rows that are stumped, removed, planned, potential or to be removed are not standing and get no tree from this item.

Milestone 1 adds `node tools/things/tree-beech/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the size rule used by each row, the woods list, the carved trees and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** An open American beech at 60 cm is broad and round, 14.0 m wide and 17.4 m tall, with level lower limbs in clear tiers. The European beech is lower and denser, 12.4 by 13.0 m. The weeping beech at 60 cm is a wide uneven tent, 15.2 by 12.8 m, with vertical lines down to the grass. It must be recognisable as a black silhouette.

**Surfaces.** Register bark and leaves as overrides of the `vegetation` recipe. Use roughness 0.55 for bark, 0.85 for carved floors, 0.50 for living upper leaves, 0.75 for undersides and 0.85 for dead leaves. They are chosen so the smooth trunk shows a soft highlight and dead leaves look papery. Use zero metalness. A finish holds one roughness and tint for its whole material, so differences within one surface come from the mask map and differences between trees from instance data. No recipe or `Descriptor` field lets light through a leaf. Give dead leaves a chosen transmission of 0.35 in this item's leaf shader in milestone 3. The carved initials are the only text.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In BC7 with full mips they use 2 × 5.592432 = 11.184864 MB. In uncompressed RGBA8 they use 44.739240 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels. All are used: two American leaf patches, two European, two dead leaf, one young bark, two mature American bark, one mature European bark, two carving, one bur, one flower, one winter twig and one cut face. A leaf patch covers 0.36 m, so one pixel is 0.36/504 = 0.71 mm. Each carving cell holds four designs of 252 pixels across 0.24 m, or 0.95 mm a pixel. Store leaves as neutral values and tint them.

**Loading the textures.** `loadLevel` reads GLB files with a plain `GLTFLoader` and cannot open compressed KTX2 images, and material-library loads only its own files. Keep the maps out of the GLB files. Load them in `texture.ts`, following `src/things/material-library/resources.ts`: check the size and digest, upload BC7 blocks when `EXT_texture_compression_bptc` exists, and otherwise unpack them. `decode` in that folder's `codec.ts` reads only the library's own ten-layer pack, so write a single-map decoder here, reusing its exported `weights`. Encode every block in BC7 mode 6, the only mode it handles. The memory figures are arithmetic and have not been measured.

**Variants.** Export three shapes in A and B at three levels, which is 3 × 2 × 3 = 18 level files. The framework uses A when the hash of the ID is below 0.5. Make each of the six a separate pipeline model, because all variants of one model must share the same bounds. Kind, woods form, colour, dead leaves, burs and carvings are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | L0 American, European | L0 weeping | L1 |
|---|---|---|---|
| Leader | 400 | 320 | |
| Roots, 6 × 24 | 144 | 144 | |
| Limbs, 12 × 5 sides × 4 segments | 480 | 480 | |
| Laterals, 36 × 4 sides × 2 segments | 576 | 576 | |
| Shoots, 72 × 3 sides | 432 | 864 | |
| All wood | 2,032 | 2,384 | 560 |
| Leaf sprays, living or dead | 288 × 16 = 4,608 | 4,608 | 72 × 16 = 1,152 |
| Twig, flower or bur cards | 288 × 4 = 1,152 | 1,152 | 72 × 4 = 288 |
| Total | 7,792 | 8,144 | 2,000 |

The leader has 20 sides, or 16 on the weeping tree, over 10 segments. The weeping shoots have twice the segments so that they can bend and hang. The framework's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes, 8 triangles, or the framework's impostor. The most draws are 6 variants × 3 levels × 2 surfaces = 36 per pass. Limit the mesh buffers to 3 MB, chosen to match the sibling trees. The counts are a design, since no model has been exported.

**Worst case.** All 32 mapped trees at L0 draw at most 32 × 8,144 = 260,608 triangles in one pass. The densest circle of 28 saplings draws 218,176 at L0, 56,000 at L1 or 224 at L2. Every record in both cities at L2 costs 326 × 8 = 2,608.

**Distance.** Within 5 m the player sees veins, buds, burs, scars and carved strokes. At 30 m the pale trunk, the tiers and the winter leaves still tell a beech from a maple. From the flight, January saplings are small tan dots.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the [art reference set](art-reference-set.md). If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow American and European beeches with smooth grey trunks",
    "goal": "Export the American and European shapes with smooth bark and true leaves, register them with the finished tree framework, add the size rule, handle failed files, and show the mapped park trees and the Mohawk Avenue clump at the right size with collision and test controls in the running game."
  },
  {
    "title": "Add the weeping beech and the carved initials",
    "goal": "Export the weeping shape with its hanging curtain that a player can walk through, and draw stretched, healed carvings on the chosen old trunks through the bark mark channel without extra draws."
  },
  {
    "title": "Carry the beeches through the year with pale winter leaves",
    "goal": "Drive opening leaves, flowers, burs, autumn colour, shedding and the bleaching dead leaves from the calendar, with full saplings and low skirts on old trees, including jumps, new year, calendar failure and restart."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, add the woods form, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. Expected numbers come from the rules above, the present code and the map data. The yearly values were computed by running the built phenology code in Node. Positions and ground heights were read from `campus.json` and `ground.bin`, and nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case and replace its `id`, `pose`, `when`, `sky`, `cameras`, `stills` and `fixtures`. Set `inputs` to an empty list, because `quad` walks the player forward. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `environment-state` with `{"global":{"wind":[0,0]}}` and `seasonal-phenology` with `{"march":0,"september":0}`. To the four standard waits add `environment-state/published`, `tree-framework/ready` and `tree-beech/ready`.

The harness's runner, `run.mjs`, cannot call `walk` functions partway through a take. Milestone 1 therefore adds `tools/things/tree-beech/probe.mjs`. It opens the private build as `run.mjs` does, uses `prime`, `settle`, `boundary` and `draw` from `src/things/capture-harness/browser.mjs`, turns reduced motion on with Playwright's `emulateMedia`, and makes the calls listed in each check. If a sibling tree has already added such a probe, share it.

Stopping the features clears every harness fixture and clock pin. After each `walk.things.restart()`, await it, pass the case's fixtures to `capture.prepare(fixtures, seed)` again, repeat `walk.clockQA.pin(instant, sky)` and then `capture.ready(wait)`. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Yaw 0 faces north and positive yaw turns west. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Park.** The player stands at (885.78, 276.50), ground 0.834, yaw −0.2, pitch −0.15. Row 1249 is 6.36 m north. The turn keeps the player's body from hiding it from the chase camera.
- **Park Wide.** The camera is at (881, 12.5, 296), yaw −0.183, pitch 0, about 26.3 m from row 1249. Its neighbours overlap it, so use the framework's mask to see it alone.
- **Bark.** The camera is at (885.78, 2.507, 271.24), yaw 0, pitch 0. It is 0.805 m from row 1249's bark, at the height of its first mark.
- **Field.** The player stands at (−1207, 438.3), ground 16.883, yaw −0.107, pitch 0. Row 3119 is 9.2 m away to the left and row 3076 is 7.6 m away to the right.
- **Field Wide.** The camera is at (−1211.04, 24, 456), yaw 0, pitch 0. It is 26 m from row 3119, whose ground is 16.184, and shows heights from about 10.2 to 37.8 m there.
- **Mohawk.** The player stands at (−582.17, 639.86), ground 11.494, yaw −0.549, pitch 0. Row 173 is 6.0 m away, slightly left of centre and clear of the other trunks.
- **Mohawk Wide.** The camera is at (−590, 18, 658), yaw −0.402, pitch 0, about 25.5 m from the clump.

| Row | ID | Kind | Position | Mapped height | Expected d and height |
|---|---|---|---|---|---|
| 1249 | w-10304176 | American | (885.78, 270.14) | 22.03, reading | 59 cm, 22.030 |
| 2355 | w-10304224 | American | (861.90, 272.69) | 6.68, formula | 13 cm, 7.533 |
| 2380 | w-10304056 | American | (874.76, 277.96) | 12.63, limit | 14 cm, 8.000 |
| 3119 | w-10398434 | American | (−1211.04, 429.99) | 3.65, formula | 3 cm, 2.900 |
| 3076 | w-10398440 | American | (−1202.30, 432.33) | 3.65, formula | 3 cm, 2.900 |
| 173 | w-10119566 | European | (−580.12, 634.22) | 12.62, limit | 57.765 cm, 12.620 |

### Checks

1. **Milestone 1, player view.** At Park capture the player view and Bark at 0 s. Row 1249 is 22.030 m tall with a crown radius of 6.910 m, a crown base of 2.585 × 22.03/17.25 = 3.301 m and a ring radius of 0.295 m. The trunk is a clean, round, pale grey column with small dark pores and a few eye-shaped scars. No plate, ridge or crack breaks its outline. The leaves are #4f7a3c with straight veins and small teeth. At Mohawk the player stands under the edge of the clump. Row 173 is 12.620 m tall with a radius of 5.988 m and a base of 1.866 m, its bark is darker grey, its leaf edges have no teeth and its size evidence is `inferred`.

2. **Milestone 1, wide view and growth.** Capture Park Wide, Mohawk Wide and Field Wide at 0 s. At 1, 2, 3 and 4 s call `form` on `w-10398434` with `american` at 14, 40, 60 and 90 cm, capturing Field and Field Wide. Expect heights of 8.0, 14.4, 17.4 and 20.5 m, crown radii of 2.2, 5.2, 7.0 and 9.5 m and ring radii of 0.070, 0.200, 0.300 and 0.450 m. At 5 s use `european` at 60 cm and expect 13.0 / 6.2 / 1.9. Bark stays smooth and blades keep their listed size each time. Restore at 6 s and expect the image from 0 s.

3. **Milestone 1, edge case for sizes and names.** Import `infer` from `profile.ts` in Node and pass it detached records. A 14 cm American beech at 12.63 m uses the curve height of 8.0 m, since 1.66 × (2.36 + 0.332 × 14) + 1 = 12.633. A European beech without a diameter at 12.62 m keeps that height and gets 57.765 cm, and at 10.70 m it gets 40 + 20 × 1.1/3.4 = 46.471 cm. An American one at 11.84 m gets 25 + 15 × 0.14/2.7 = 25.778 cm. At exactly 7 m the height is dropped and the size is drawn. For `w-10110357` the draw is u = 0.659830, so d = 25 + 20 × 0.159830/0.25 = 37.786 cm. A supplied 60 cm is never changed. `census` lists row 1120 as rejected by the stem rule until a reviewed circle exists.

4. **Milestone 1, edge case for collision and wind.** Row 1249's old circle is 0.6442 m. With a 0.05 m probe 1 m above ground on open sides, expect contact at 0.6932 m from the axis and clearance at 0.6952 m. Row 3119's circle is the minimum of 0.085 m, so expect contact at 0.134 m and clearance at 0.136 m. With wind at [5,0] m/s sample 0, 0.5 and 1.35 s of animation time with `walk.treeQA.setTime`, from the framework's milestone 2. The framework's bending limit is 0.034 × 5 × s, with s the old tree's horizontal scale: 22.03 × 0.0897 = 1.976 for row 1249 and 3.65 × 0.0669 = 0.244 for row 3119. Before leaf flutter no point moves more than 0.336 m and 0.0415 m in turn, and the trunk does not move.

5. **Milestone 1, edge case for failure.** At Park call `fail('mesh', 'american')`, `walk.things.stop()` and `walk.things.restart()`, and repeat the fixtures and waits as in Shared setup. The other features answer, row 1249 uses the framework's upright template at 22.030 m, its trunk is solid and one error is reported. Repeat with `fail('texture')` and expect the framework's leaf and bark cells in this item's colours. Start a fresh page and expect the real tree.

6. **Milestone 2, player view of the weeping beech.** At Field set row 3119 to `weeping` at 42 cm at 0 s. It is 10.2 + (2/20) × 2.6 = 10.460 m tall with a radius of 5.620 m and a base of 0.300 m. Limbs rise, arch over and hang straight down. The hem is uneven and ends between about 0.3 and 1.2 m above the ground. Walk the player from (−1211.04, 438) north to 0.6 m from the stem. The curtain does not stop or slow the player, and only the stem blocks the way.

7. **Milestone 2, player view of a carving.** At Bark capture row 1249 at 0 s. Its first mark is cell 4, 0.2122 m wide, centred 1.3576 m above the ground and 11.8° west of due south. At 507.8/0.805 = 631 pixels per metre it is about 134 pixels wide. Its upright strokes are 12.65 mm, or 8 pixels, and its level ones 8.35 mm, or 5. The floors are dark, the lips are pale and slightly raised, and the mark follows the curve of the trunk. The second mark is cell 7, at 98.2° and 1.1 + 0.5 × 0.84844 = 1.5242 m, so it is hidden from here. From Park the chase camera, with its 55° field, is 10.55 m from the bark, so the mark is about 518.7 × 0.2122/10.55 = 10 pixels wide and can be noticed but not read.

8. **Milestone 2, wide view.** At Field Wide set row 3119 in turn to `american`, `european` and `weeping` at 60 cm at 0, 1 and 2 s, with sizes of 17.4 / 7.0, 13.0 / 6.2 and 12.8 / 7.6 m. Draw each black silhouette alone with the framework's mask, with leaves and without. The weeping tree is plain at once in both. In Park Wide with carvings forced on and then off with `carve`, the draw count and triangle count do not change.

9. **Milestone 2, edge case for carvings.** Rows 1723, 1952 and 1400 have carving hashes of 0.893735, 0.745884 and 0.770626 and stay plain, although they are 70, 69 and 39 cm thick. Set row 1249 to `american` at 29.9 cm with `carve` at 0 and expect no mark. At 30 cm expect marks no older than 10/0.6 = 16.7 years. Set it to `weeping` at 60 cm and expect none. In Node run `carving.ts` over the whole census and expect 88 eligible and 35 carved trees, no repeated cell on one tree and no mark outside 1.1 to 1.6 m. A reviewer reads all eight designs and finds no real name, equal pair or unwanted meaning.

10. **Milestone 3, player view through the year.** At Field and Park use a separate case at 12:00 on each date. Row 1249 has h = 0.12 × (0.5 + 0.048852/0.85) = 0.06690, row 3119 has h = 0.70 × (0.5 + 0.442358/0.85) = 0.71429 and row 3076 has a hash of 0.068481, so h = 0.

    | Date in 2026 | G, K, D | Row 1249 living / dead | Row 3119 living / dead | Row 3076 living / dead |
    |---|---|---|---|---|
    | 16 January | 0, 0, 0 | 0 / 19 | 0 / 205 | 0 / 0 |
    | 10 May | 0.375, 0, 0 | 108 / 12 | 108 / 128 | 108 / 0 |
    | 15 May | 0.5, 0, 0 | 144 / 9 | 144 / 102 | 144 / 0 |
    | 16 July | 1, 0, 0 | 288 / 0 | 288 / 0 | 288 / 0 |
    | 25 October | 1, 1, 0 | 288 / 0 | 288 / 0 | 288 / 0 |
    | 1 November | 1, 1, 0.21938 | 225 / 4 | 224 / 45 | 224 / 0 |
    | 10 November | 1, 1, 0.5 | 144 / 9 | 144 / 102 | 144 / 0 |
    | 26 November | 1, 1, 1 | 0 / 19 | 0 / 205 | 0 / 0 |

    In January, at Field, one sapling is dressed in pale tan leaves, #c2a67f, and its twin is bare. Row 1249's 19 dead sprays are the 19 lowest ranks, and their mean height is below the middle of its crown. New leaves on 15 May are #91a861. The crown on 25 October is #ca9a45. Clocks go back on 1 November, so noon is 13/25 = 0.52 of that day and its `when` is 2026-11-01T12:00:00-05:00. Dead leaves then are #b08a5c.

11. **Milestone 3, wide view.** From Park Wide capture 16 January, 20 May, 16 July, 17 October and 10 November at 12:00. On 20 May row 1249 has 144 flower cards. On 16 July it has 12 burs, because its 2026 crop hash is 0.984732, and they are green at 42.5/89 = 0.4775 of full size. Row 1723 has 0.219219 and bears 96. On 17 October `seeds[0]` is 0.2857 and row 1723 shows floor(96 × 0.7143) = 68 brown burs. Without fall-colour American leaves are #9c9847 that day, since K = 0.46667. With fall-colour installed, compare with its own answer. From Field Wide on 16 January set row 3119 to 60 cm with `dry` at 0.592358. Expect h = 0.12 × 1.02042 = 0.12245 and 35 dead sprays in a low skirt. At 3 cm they were spread over the whole crown.

12. **Milestone 3, edge case.** At Field move from `Date.parse('2026-12-31T23:59:00-05:00')` to `Date.parse('2027-01-01T00:01:00-05:00')` with `walk.clockQA.pin(instant, 'Clear')`. Expect 205 dead sprays on row 3119 with the same IDs and a colour change of at most 1 code on any channel. Do not compare whole images, because the moon and residents move. On 25 April at 12:00 expect b = 1 and #dcc9a6. Call `walk.phenologyQA.setDepartures(0, 2)`, a shift of +4 days, pin noon on 12 October 2026 and expect K = 0. Set it back. Call `hold('texture')`, stop, restart, and stop again while that start waits. Its promise rejects with an `AbortError`, which the probe must catch. Release the load, restart and repeat the setup. Expect one set of trees, one collider each and no late change. Finally call `fail('calendar')`, pin 15 May 2026 at 12:00 and expect G = 0.5 from the table dates and one report.

13. **Milestone 4, full coverage in player and wide views.** Run the census against the inventory's pinned releases. With the 24 December data expect 161 + 42 + 10 = 213 in Waterloo, 45 + 50 + 6 + 12 = 113 in Kitchener and 326 in all. Expect 289 recorded, 11 inverted and 26 drawn sizes and 27 woods trees. In the present world expect 32 bound legacy rows: 23 keep their mapped height and 9 use the curve. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Capture Park and Mohawk Wide before the replay and again after it, and expect the same images. At Field Wide set row 3119 to the woods form at 60 cm and expect 17.4 / 5.6 / 6.09 with a long bare trunk. Check Kitchener pages without walkable ground in a detached reader and list them.

14. **Milestone 4, reduced against full detail.** From Park, Park Wide, Field Wide, Mohawk Wide and a travel flight, capture the automatic image and the forced full-detail image from the same frozen state. Repeat with row 3119 set to each shape at 60 cm, on 16 July, 25 October and 16 January. Turn reduced motion off for the flight alone, since otherwise the player arrives at once. `src/aerial.ts` waits on `setTimeout`, which `prime` freezes, so the probe saves the native `setTimeout` and `clearTimeout` before `prime` and puts them back for the flight, as `tools/world/findings/spec-tree-framework/baseline.mjs` does. Start it from Mohawk with `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15})`. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows and carvings. At least one beech must use L1 and one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

15. **Milestone 4, performance.** At Park, 16 July, with the unchanged map trees, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it. Alternate three runs after `enable(false)` and three after `enable(true)` in the same build, and take the middle result of each set. The first set is the baseline, because no timing exists yet. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Repeat on 16 January. Each beech uses at most 8,144, 2,000 and 8 triangles at L0, L1 and L2, and together they use at most 36 draws per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, flight drawing and the removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, contradictory names, reviewed circles and new trees.
- **seasonal-phenology** owns the leaf dates. **Fall-colour** owns autumn colour within a crown when installed.
- **fallen-leaves** and **airborne-seeds-and-petals** own leaves and nuts after they leave the tree. **Winter-trees** owns snow on branches.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **young-planted-trees** own wire cuts, stumps, stakes and guards.
- **woodlots-and-understory** and **private-and-woodlot-trees** own beeches that no city lists, and the root suckers that form groves.
- Carving by the player is not part of this item. An owner of that action could use the `mark` channel.
- Beech leaf disease and beech bark disease are not drawn. Copper and purple beeches wait for a record that names one.
