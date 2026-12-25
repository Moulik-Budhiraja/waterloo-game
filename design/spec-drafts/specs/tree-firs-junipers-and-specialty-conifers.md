# Firs, Douglas fir, false cypress, junipers, yews and dawn redwood

## Summary

This item draws the less common conifers in the two city inventories: 163 in Waterloo and 405 in Kitchener on 24 December 2026. They are balsam and white fir, Douglas fir, Nootka false cypress and its weeping form, eastern red cedar, common and unnamed junipers, yews and dawn redwood. Today those on the map are all drawn as the same tiered evergreen, or as a broadleaf in the case of the dawn redwoods. Each kind gets its own outline, foliage, bark and winter look, so that a player can tell a blue-grey white fir from a dark spire of balsam fir across a park. The dawn redwood turns rust-orange in late October, drops its leaves in November and stands bare and fluted all winter. Red cedars and common junipers turn bronze in the cold while the firs beside them stay green.

The work supplies eleven species profiles to tree-framework, one shared texture set, one winter colour rule, and the binding of the city records. It adds no player control.

## References

All pages were read on 24 December 2026. No photograph or video was viewed, so colours below that come from words are marked chosen. Two sources were seen only as search summaries and are labelled.

### Where the trees are

- [City of Waterloo Street_Tree_Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. It gives position, name, status and trunk diameter. Take the 163 standing trees.
- [City of Kitchener Tree_Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. It gives the same facts and the kind of place, such as park, lawn, centre median or cemetery. Take the 405 active trees.
- [City of Kitchener crown height model, 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif). It is a height raster of vegetation. For this spec it was sampled within 2 cells of every Kitchener tree. Take real local heights by trunk diameter. It cannot separate a tree from a taller neighbour, and it says nothing about trees planted since.

### What each kind looks like

- [Trees and Shrubs Online, Metasequoia glyptostroboides](https://www.treesandshrubsonline.org/articles/metasequoia/metasequoia-glyptostroboides/), 2021. Take the conical crown, the long ascending or nearly level limbs, leaf sprays 3 to 7 cm long and 1.5 to 4 cm wide, leaves 8 to 15 mm long, autumn colour that is bronzy yellow or more often orange or rust-red, cinnamon bark and a strongly but variably fluted base in winter.
- [Morton Arboretum, dawn redwood](https://mortonarb.org/plant-and-protect/trees-and-plants/dawn-redwood/). Take light green in spring, darker green in summer, russet-brown in autumn, reddish-brown bark peeling in long strips, and a mature width of 25 ft.
- [North Carolina State Extension, dawn redwood](https://plants.ces.ncsu.edu/plants/metasequoia-glyptostroboides/). Take branches that droop with age and a base that widens and flutes as the trunk matures.
- [Minnesota Wildflowers, balsam fir](https://www.minnesotawildflowers.info/tree-shrub/balsam-fir). Take the cone shape, flat needles 10 to 25 mm long that are dark above and striped whitish below, smooth grey bark with resin blisters, and erect purple-brown cones 5 to 8 cm long that fall apart on the tree.
- [Oregon State University, white fir](https://landscapeplants.oregonstate.edu/plants/abies-concolor). Take a crown branched to the ground, upper limbs pointing up and lower ones level or down, needles 4 to 6 cm long curving outward and upward, the same blue-green on both sides, and erect cones 8 to 13 cm long.
- [Oregon State University, Douglas fir](https://landscapeplants.oregonstate.edu/plants/pseudotsuga-menziesii). Take drooping lower limbs and rising upper ones, needles 2 to 3 cm long, and hanging cones to 10 cm with three-pointed bracts. A search summary of nursery and identification pages adds bark that starts smooth and blistered and becomes thick and deeply furrowed.
- [Morton Arboretum, Alaska cedar](https://mortonarb.org/plant-and-protect/trees-and-plants/alaska-cedar/) and [Oregon State University, weeping form](https://landscapeplants.oregonstate.edu/plants/callitropsis-nootkatensis-pendula). Take a weeping tree 25 to 30 ft high and 10 to 12 ft wide, hanging branchlets on spreading, upcurving limbs, grey-green foliage, shedding reddish-brown bark and round 12 mm cones. Ontario nursery pages, seen only as a search summary, say the foliage keeps its colour all winter.
- [Minnesota Wildflowers, eastern red cedar](https://www.minnesotawildflowers.info/tree-shrub/eastern-red-cedar). Take the cone shape, tiny scale leaves, a change to dark bronzy red from late summer through winter, bark that peels in long stringy strips, and waxy blue berry-like cones up to 6 mm wide.
- [Minnesota Wildflowers, common juniper](https://www.minnesotawildflowers.info/tree-shrub/common-juniper). Take several spreading stems, needles 6 to 13 mm long in threes with a whitish band above, and a bronze colour from late summer through winter.
- [Oregon State University, Chinese juniper](https://landscapeplants.oregonstate.edu/plants/juniperus-chinensis). Take the range from trees to wide shrubs, and the upright-spreading Hetz form at 10 by 10 ft or more with bluish-green leaves.
- [Oregon State University, Hicks yew](https://landscapeplants.oregonstate.edu/plants/taxus-media-hicksii). Take erect stems, a crown wider near the top than at the bottom, needles 25 to 30 mm long and 3 mm wide in two rows, glossy dark green above and light green below, and red fruit on female plants.

### What the project already decides

- [Curator guide](../guides/curator.md) and [direction](../direction.md).
- [Tree framework](tree-framework.md) owns the generator, bending, detail levels, collision and limits.
- [City tree inventory](city-tree-inventory.md) owns identity, position and size evidence.
- [Seasonal phenology](seasonal-phenology.md) owns growth, colour and leaf-drop timing.
- [White spruce](tree-white-spruce.md) and [eastern hemlock](tree-eastern-hemlock.md) set the conventions followed here for temporary bindings, checks and shared textures.

## Player experience

The player walks through Waterloo Park on a grey January afternoon. Two tall white firs stand near the west side, pale blue-green and full to the ground, with their upper limbs lifted. Further on is a small group of feathery trees with no leaves at all. Their trunks are cinnamon red, wide and ribbed at the foot, and their fine limbs rise in a neat cone. In late October the same group glows orange when most of the maples are already bare. By the middle of November the ground colour belongs to fallen-leaves and the crowns are open again.

A cluster of common junipers in the same park is ragged, many-stemmed and dull bronze in winter, then grey-green again by May. In newer Waterloo parks the red cedars are knee-to-chest-high saplings, because every recorded one is only 3 cm thick. In Kitchener, Victoria Green has a stand of Douglas firs with heavy skirts and lifted tops, and Victoria Park has drooping Nootka cypresses. These appear when the map reaches them.

**Good version.** With the labels hidden, a player can sort the trees by outline alone at 40 m. Spire, full cone, skirted cone, curtain, dense flame, vase, ragged oval and feathery open cone are all different. A bare dawn redwood looks alive and complete, not dead. A bronze red cedar looks like winter, not like a dying tree.

**Bad version.** All of them are one green cone in different tints. The dawn redwood stays green at Christmas, or loses its limbs together with its leaves. Yews look like small spruces with one trunk. A record that says only "Juniper" is presented to the player as a named species.

## Behaviour and numbers

### Which records belong here

| Record name | Waterloo | Kitchener | Profile | Phenology key |
|---|---:|---:|---|---|
| Abies balsamea | 14 | 47 | balsam | balsam-fir |
| Abies concolor | 5 | 44 | white | white-fir |
| Abies var, Abies species | 47 | 22 | fir, not named | fir |
| Pseudotsuga | 2 | 62 | douglas | douglas-fir |
| Chamaecyparis nootkatensis | 0 | 58 | nootka | nootka-false-cypress |
| the same, 'Pendula' | 0 | 1 | weeping | weeping-nootka-false-cypress |
| Juniperus virginiana | 74 | 36 | red cedar | eastern-red-cedar |
| Juniperus communis | 15 | 0 | common juniper | common-juniper |
| Juniperus species | 0 | 81 | juniper, not named | juniper |
| Taxus species | 0 | 31 | yew | yew |
| Metasequoia | 6 | 23 | dawn redwood | dawn-redwood |
| Total | 163 | 405 | 568 records | |

Twenty more Waterloo records say Abies var but have a broadleaf common name: 16 speckled alders, 3 oakleaf mountain ashes and 1 Kentucky coffeetree. They are never drawn as firs. The inventory resolves them.

For records that name only a genus, use the form below that is typical of plantings here and label the profile "species not recorded". Never write a species name for them in any inspector or label.

Two Kitchener junipers, k-d422113c and k-c0e2d1b0, share exactly the same point. Draw the one with a diameter of 15 cm and keep both IDs in its evidence, unless the inventory has already decided the pair. That leaves 567 drawn trees. Other close pairs stay as two trees. They include common junipers 0.73 m and 0.86 m apart in Waterloo Park and white firs 0.49 m apart in Kitchener.

### Size from trunk diameter

Each cell is diameter in cm, then height, then crown radius, in metres. Interpolate linearly between knots. The framework clamps the curve above 90 cm, keeps the real stem width and uses the 3 cm values below 3 cm.

| Profile | Knots | Crown base as a share of height |
|---|---|---:|
| balsam and fir, not named | 3: 2.2, 0.45; 10: 5.0, 1.1; 15: 7.0, 1.6; 22: 8.8, 2.2; 30: 10.0, 2.6; 37: 12.0, 3.0; 50: 16.0, 3.6; 90: 21.0, 4.5 | 0.05 |
| white | 3: 2.0, 0.5; 10: 3.6, 1.1; 17: 5.4, 1.7; 21: 7.1, 2.1; 30: 10.2, 2.8; 37: 11.9, 3.3; 50: 15.0, 4.1; 60: 16.0, 4.5; 90: 19.0, 5.2 | 0.04 |
| douglas | 3: 2.2, 0.5; 10: 6.0, 1.4; 15: 9.0, 2.0; 22: 12.5, 2.7; 30: 14.5, 3.3; 36: 16.5, 3.7; 53: 18.8, 4.7; 90: 23.0, 6.0 | 0.12 |
| nootka | 3: 1.8, 0.35; 8: 3.8, 0.8; 12: 5.2, 1.2; 19: 7.5, 1.8; 25: 8.2, 2.2; 30: 8.8, 2.5; 90: 14.0, 4.0 | 0.04 |
| weeping | the nootka heights, with 0.8 of the nootka radii | 0.03 |
| red cedar | 3: 1.6, 0.3; 8: 3.4, 0.7; 15: 5.3, 1.2; 20: 7.0, 1.6; 25: 8.0, 1.9; 33: 10.0, 2.3; 45: 13.5, 2.8; 90: 18.0, 4.0 | 0.05 |
| common juniper | 3: 1.2, 0.4; 14: 3.6, 1.2; 22: 5.3, 1.7; 29: 6.6, 2.1; 90: 8.0, 3.0 | 0.02 |
| juniper, not named | 3: 1.5, 0.5; 10: 4.0, 1.4; 16: 5.5, 2.0; 20: 6.5, 2.4; 30: 8.0, 3.0; 40: 8.5, 3.6; 90: 10.0, 4.5 | 0.03 |
| yew | 3: 1.3, 0.5; 5: 1.8, 0.8; 10: 2.9, 1.3; 15: 3.9, 1.6; 23: 4.8, 2.1; 30: 5.7, 2.6; 90: 9.0, 4.0 | 0.02 |
| dawn redwood | 3: 2.4, 0.4; 5: 3.2, 0.6; 21: 9.0, 1.8; 29: 11.5, 2.2; 37: 13.6, 2.7; 40: 14.2, 2.8; 55: 16.5, 3.4; 82: 18.0, 4.6; 90: 19.0, 4.8 | 0.14 |

**Where these come from.** The 2019 height model gives these middle heights for Kitchener, with the number of trees and their middle diameter.

| Kind | Middle readings |
|---|---|
| Firs together | 9.4 m at 15 cm (18), 8.8 m at 22 cm (14), 9.5 m at 30 cm (15), 11.9 m at 37 cm (15), 20.0 m at 45 cm (3) |
| White fir | 4.8 m at 17 cm (3), 7.1 m at 21 cm (3), 10.4 m at 30 cm (4), 11.9 m at 37 cm (11) |
| Douglas fir | 7.6 m at 9 cm (3), 11.3 m at 15 cm (10), 15.0 m at 22 cm (14), 12.7 m at 25 cm (11), 17.5 m at 36 cm (14), 18.8 m at 53 cm (4) |
| Nootka | 5.9 m at 12 cm (8), 7.8 m at 19.5 cm (10), 8.0 m at 25 cm (5) |
| Red cedar | 5.3 m at 15 cm (5), 8.3 m at 20 cm (13), 8.0 m at 24 cm (9), 10.4 m at 33.5 cm (4) |
| Unnamed juniper | 6.1 m at 10 cm (17), 5.9 m at 16 cm (9), 9.4 m at 20 cm (15), 9.9 m at 29 cm (12), 8.1 m at 34 cm (5) |
| Dawn redwood | 18.0 m at 82 cm (1) |

Small trees in this raster often show the height of a taller neighbour, so the curves sit at or below the middle value for thin stems and pass near it for thick ones. Yew readings are mostly of roofs and neighbours. The curve follows three low, isolated readings instead: 2.74 m at 8 cm, 3.99 m at 15 cm and 5.89 m at 30 cm. The crown radii, all values at 3 and 90 cm, and the dawn redwood values between 5 and 82 cm are chosen from the proportions in the references.

### Which height a mapped tree gets

Twenty-eight of these trees already have a row in public/assets/campus.json. A row's height is not always a measurement. tools/canopy.mjs starts from e = clamp(2.36 + 0.332d, 3.65, 22), or 7 without a diameter, and holds the surface reading between min(0.73e, 6.3) and 1.66e + 1.

1. Compare the row's height with e and both limits, within 0.006 m. If it matches one, it came from the formula. Discard it and use the curve.
2. Otherwise keep the row's height exactly. Scale nothing else. Radius still comes from the curve.
3. A fitted outline on the row always limits the crown on its own axis.

Eleven rows hold a reading and 17 do not. The readings are 15.35, 15.13, 10.84 and 11.09 m for white firs of 59, 58, 50 and 38 cm. Balsam firs of 50 and 38 cm have 12.93 and 13.61 m. Unnamed firs of 31, 36, 40 and 25 cm have 9.10, 7.89, 8.82 and 9.07 m. One common juniper of 29 cm has 6.79 m. All five mapped dawn redwoods are formula values. For example, the 55 cm tree w-10305859 has the 6.3 m floor, and the curve gives 16.5 m.

This is the same rule as in [ironwood and hornbeam](tree-ironwood-and-hornbeam.md). The framework's general rule is that a mapped height wins, because it assumes a measurement. Use the optional infer(record) hook that the ironwood spec adds to the framework's profile, listed under Interfaces.

A legacy row without a fitted outline also has a limit, spread × factor, taken from its own row height. For these rows it never cuts the curve. White allows 6.42 m against 4.46 m, w-10305307 allows 2.84 m against 2.1 m, w-10305859 allows 4.61 m against 3.4 m, and the smallest juniper row allows 1.94 m against 1.05 m.

### Missing diameters

Fifty-seven records have no positive diameter. A supplied diameter always wins. The value used is stored as inferred and never written back to the inventory.

| Records | Diameter used | Reason |
|---|---:|---|
| 3 dawn redwoods in Rockway Gardens, k-49590be8, k-15947c01, k-e8477e92 | 35 cm | Recorded since 2007, and 12.9 to 13.1 m tall in 2019. The curve gives 11.5 + (6/8) × 2.1 = 13.075 m |
| 18 other dawn redwoods in Kitchener | 6 cm, chosen | Records were created from 2023 to 2025. Fourteen show no height in 2019, and the other four readings are older than the record |
| 2 white firs in Rockway Gardens | 61 and 74 cm | Heights of 16.09 and 17.39 m in 2019, inverted on the curve |
| 5 unnamed firs in Waterloo | 12 cm | Middle value of the 42 measured ones |
| 5 common junipers in Waterloo | 15 cm | Middle value of the 10 measured ones |
| 7 Nootka | 13 cm | Middle value of the 51 measured ones |
| 6 unnamed junipers | 16 cm | Middle value of the 75 measured ones |
| 9 yews | 5 cm | Middle value of the 22 measured ones |
| 2 Douglas firs | 24 cm | Middle value of the 60 measured ones |

### Outline and limbs

The outline gives the crown radius as a share of the greatest radius at five heights within the crown, from its base to its top. Interpolate linearly. Limb angles are above or below level at the attachment, for the bottom, middle and top of the crown. All these numbers are chosen to express the words in the references.

| Profile | Outline at 0, 25, 50, 75, 100 percent | Limb angle, bottom / middle / top | Character |
|---|---|---|---|
| balsam and fir | 1, 0.76, 0.50, 0.25, 0.02 | −10 / +5 / +35 | Narrow dark spire in flat tiers |
| white | 1, 0.88, 0.66, 0.38, 0.03 | −10 / 0 / +30 | Full, pale cone to the ground |
| douglas | 0.85, 1, 0.78, 0.45, 0.04 | −20 / +5 / +40 | Heavy skirt, lifted top, side sprays hang 0.35 m |
| nootka | 1, 0.85, 0.60, 0.30, 0.02 | −15, tips turned up 20 | Loose pyramid, sprays hang at 60 degrees |
| weeping | 0.90, 1, 0.70, 0.35, 0.02 | −40, tips turned up 10 | Curtains 0.6 m long, trunk seen between limbs |
| red cedar | 0.80, 1, 0.90, 0.55, 0.05 | +55 / +62 / +70 | Dense flame shape, tip uneven |
| common juniper | 0.60, 0.95, 1, 0.75, 0.30 | +60 throughout | Ragged oval with several stems |
| juniper, not named | 0.55, 0.85, 1, 0.80, 0.25 | +45 throughout, tips nod 15 | Broad vase |
| yew | 0.70, 0.90, 1, 0.95, 0.50 | +65 throughout | Dense, wider near the top |
| dawn redwood | 1, 0.80, 0.55, 0.29, 0.02 | 0 / +20 / +45 | Open, even cone |

Attach limb j of n at base + (height − base) × (j + 0.5) / n, where whorls count as one level. Firs have 12 whorls of 5. Douglas fir has 11 whorls of 5, with each limb moved up or down by at most 0.3 of the spacing. Nootka has 48 limbs in a spiral and the weeping form 36. Red cedar has 60 in a spiral. Dawn redwood has 20 nearly opposite pairs, each pair turned 90 degrees from the last. Limb length varies by up to 8 percent for firs and dawn redwood, 15 percent for Douglas fir and Nootka and 25 percent for junipers and yew. Use the tree ID as the seed.

A limb tip must be at least 0.05 m above the ground below it. Turn a limb up about its attachment until this holds. If 55 degrees is not enough, shorten it. No leaf vertex may be under the ground. The stem stays vertical on a slope.

### Several stems

Common juniper and yew have 4 equal stems and the unnamed juniper has 3. Each stem is d / √n thick, so the sum of squares equals the recorded d². A 10 cm yew has four stems of 5 cm, and a 15 cm unnamed juniper has three of 8.66 cm. Their feet lie on a circle of 0.15 times the crown radius, and they lean outward 8 to 20 degrees by seed. Give the framework the list of axes and diameters. The records do not say how many stems a plant has, so this count is chosen and labelled inferred.

### Trunk and bark

Stem radius at 1.3 m is d / 200 m, the foot is 1.3 times that and the tip 0.06, as the framework sets. Blend bark from young to old by its clamp((d − 3) / 87, 0, 1).

| Profile | Young bark | Old bark |
|---|---|---|
| Firs | Smooth grey #8b8a84 with raised blisters 5 to 15 mm wide | Grey, shallow plates |
| Douglas fir | Smooth grey-brown with blisters | Dark brown #5a4638, corky furrows up to 40 mm deep in the normal map |
| Nootka, junipers | Red-brown #7d5a47 in thin strips | Grey-brown, long loose vertical strips |
| Yew | Red-brown #7a4a3a | Purple-brown flakes |
| Dawn redwood | Orange-brown #a3653f | Cinnamon #8f5a3d, deep strips |

The dawn redwood foot has eight rounded ridges. At the ground a ridge is 1 + 0.25f times the foot radius and a groove 1 − 0.10f, where f = clamp((d − 15) / 25, 0, 1). Both fade to nothing at 1.2 m for a 40 cm tree, and at 1.2 × d / 40 m for other sizes, with limits of 0.5 and 2.0 m. For the 55 cm tree the foot is 1.3 × 0.275 = 0.3575 m, a ridge is 0.4469 m and a groove 0.3218 m. The size of the ridges is chosen, because the sources say only that fluting is strong and variable.

### Foliage colours

These are base colours before light, all chosen from the words in the references.

| Profile | Upper side | Under side | New growth |
|---|---|---|---|
| balsam | #3f5f4a | #9fb3a6 | #8fae62 |
| fir, not named | #4f6f5c | #9fb3a6 | #8fae62 |
| white | #7f9a97 | #7f9a97 | #a6bd9c |
| douglas | #4a6a45 | #8fa58c | #93b35f |
| nootka, weeping | #5c7566 | #7f9384 | #7f9670 |
| red cedar | #5a7355 | #6b8264 | #7f9a68 |
| common juniper | #5f7a63 with a #a9bcb0 band | #5f7a63 | #86a06f |
| juniper, not named | #647c6c | #72897a | #86a06f |
| yew | #2f4a2e | #7f9560 | #8fae55 |
| dawn redwood | #7da653 in June, #5f8a47 from August | #8fb06a | #9fc36a |

Needles keep their real size on every tree: 18 mm on balsam, 50 mm on white fir, 25 mm on Douglas fir, 10 mm on common juniper, 28 mm on yew and 12 mm on dawn redwood. Scale leaves on Nootka and red cedar are drawn as flat or round sprays in the texture.

### Through the year

Read growth G, colour K and drop D from seasonal-phenology. Evergreen profiles keep full leaf cover all year. The outer 12 percent of each spray shows the new growth colour in proportion to G, and returns to the mature colour from 4 June to 15 July.

**Dawn redwood.** The phenology rule opens leaves from 25 April to 4 June, turns them from 12 to 26 October and drops them from 26 October to 12 November. Its yearly weather offset moves these by up to 4 days. Colour goes from the summer green at K = 0, through bronze-yellow #b98a3e at K = 0.5, to rust-orange #b5602c at K = 1. As D rises, the leaves still on the tree move toward #8a4a2a, reaching it at D = 1. Sprays drawn are floor(560 × cover), taken in the framework's fixed order. Phenology returns cover, which for this tree is G × (1 − D), because its retained share h is 0. Do not use 1 − D alone. On 1 January G, K and D all return to 0, so 1 − D would put every leaf back until spring. Read colour from K and D only while cover is above 0. Whole sprays fall, because the leafy branchlets are deciduous. Limbs, twigs and buds never change. In winter 560 bare twigs remain visible.

**Winter bronze.** Seasonal-phenology has no channel for this, so this item supplies one. Let s(x) = 3x² − 2x³. The seasonal amount B is s of the share of time from 1 October to 1 December, then 1 until 15 March, then 1 − s of the share of time from 15 March to 1 May. It is 0 from 1 May to 1 October. Dates are noon at the game's local time. The source says late summer through winter, and the exact dates are chosen so that the change is slow and belongs to the cold months.

The blend toward the winter colour is B × peak × (0.7 + 0.3u), where u is a fixed number from 0 to 1 made from the tree ID.

| Profile | Peak | Winter colour |
|---|---:|---|
| red cedar | 0.80 | #75604a |
| common juniper | 0.60 | #76674f |
| juniper, not named | 0.35 | #76674f |
| yew | 0.12 | #6a4a3c |
| all others | 0 | |

Example: at noon on 1 November, 31 of 61 days have passed, so x = 0.508 and B = 0.512. A red cedar with u = 0.5 blends 0.512 × 0.80 × 0.85 = 0.348. Yew sources disagree about winter bronze, so its peak is small.

**Cones and fruit.** These begin at a recorded or inferred diameter of 20 cm for firs, Douglas fir and dawn redwood, and at 8 cm for the rest. The counts are chosen.

- Firs carry 30 erect cones on the top fifth of the crown from 1 July. They crumble on the tree as the phenology counter seeds[0] rises from 0 on 15 November to 1 on 5 December, moved by the same yearly offset of up to 4 days. Draw 30 − floor(30 × seeds[0]) cones. The window's start on 26 October raises only the release intensity, so no cone breaks then. Bare upright spikes stay until 1 May. No fir ever drops a whole cone.
- Douglas fir carries up to 40 hanging cones with three-pointed bracts. They stay until 1 June of the next year.
- Dawn redwood carries up to 40 round cones 20 mm wide that show in the bare crown until 1 March.
- Half of the red cedars and junipers, by seed, carry 40 clusters of 6 mm blue fruit from 1 September to 15 March. Half of the yews carry 40 red fruits from 15 August to 31 October.

Between 1 January and 1 June ignore the release counter, because it returns to 0 at the new year.

### Wind and snow

The framework bends by weight × s × h² × (0.022 + 0.012 sin) × wind. Weights for trunk, limb and spray are chosen.

| Profile | Trunk | Limb | Spray |
|---|---:|---:|---:|
| Firs, Douglas fir | 0.35 | 0.40 | 0.25 |
| Nootka | 0.35 | 0.30 | 0.35 |
| Weeping | 0.30 | 0.25 | 0.45 |
| Red cedar | 0.55 | 0.30 | 0.15 |
| Junipers, yew | 0.40 | 0.40 | 0.20 |
| Dawn redwood | 0.35 | 0.35 | 0.30 |

Winter-trees decides snow load. Until it exists, use the framework's normal snow treatment. This item supplies the greatest downward turn of a limb under full snow: 12 degrees for firs, 14 for Douglas fir, 10 for Nootka, 4 for the weeping form, 15 for junipers and yew and 3 for dawn redwood. Snow on a bare dawn redwood lies only on limbs and twigs.

### Cost

One texture atlas serves every profile. It uses three 2,048 pixel maps with 4 × 4 cells of 512 pixels. Eight cells hold the foliage of balsam, white fir, Douglas fir, Nootka, red cedar, needle juniper, yew and dawn redwood. Five hold bark: smooth fir, old fir, Douglas fir, stripping and flaking. Two hold cones and fruit, and one is spare. The cost is 16.777296 MB in compressed form with mipmaps.

| Model at L0 | Foliage | Wood | Cones | Total, limit 8,192 |
|---|---|---|---|---:|
| Firs | 60 × 8 sprays × 12 = 5,760 | 192 + 60 × 12 + 16 = 928 | 30 × 8 = 240 | 6,928 |
| Douglas fir | 55 × 8 × 12 = 5,280 | 192 + 55 × 12 + 16 = 868 | 40 × 12 = 480 | 6,628 |
| Nootka | 48 × 9 × 12 = 5,184 | 192 + 48 × 12 + 16 = 784 | 0 | 5,968 |
| Weeping | 36 × 12 × 12 = 5,184 | 192 + 36 × 12 = 624 | 0 | 5,808 |
| Red cedar | 60 × 8 × 10 = 4,800 | 192 + 60 × 12 + 16 = 928 | 40 × 4 = 160 | 5,888 |
| Juniper, not named | 48 × 10 × 10 = 4,800 | 3 × 128 + 48 × 12 = 960 | 160 | 5,920 |
| Common juniper, yew | 48 × 10 × 10 = 4,800 | 4 × 128 + 48 × 12 = 1,088 | 160 | 6,048 |
| Dawn redwood | 40 × 14 × 8 = 4,480, and 560 twigs × 2 = 1,120 | 24 × 8 × 2 + 40 × 12 + 16 = 880 | 40 × 8 = 320 | 6,800 |

L1 is at most 2,048 triangles and L2 at most 8, as the framework sets. The densest place has 13 of these trees within 60 m, at Laurelwood Park, and 47 within 600 m, at Victoria Green. As a combined worst case draw 13 at L0, 34 at L1 and the other 520 of 567 at L2. That is 13 × 8,192 + 34 × 2,048 + 520 × 8 = 106,496 + 69,632 + 4,160 = 180,288 triangles per pass, and 360,576 with one shadow pass. The unnamed fir shares the balsam model, so there are ten models. With 2 draws at each of 3 levels, that is at most 6 per model and 60 per pass. A model with no visible tree costs none.

All limits here are chosen or calculated. No draw time, memory or draw count has been measured for these trees, because none exists. The builder measures the framework's fallback at Grove first, as check 17 says.

## States and edge cases

- **Bindings do not match.** If the digest of campus.json differs from the one in bindings.json, or the file fails to load, bind no tree and keep the framework's fallback. Log one warning. Handle this inside setup and return normally. A setup that throws or rejects stops every feature and the map, because src/things/feature-modules/index.ts stops the whole host on the first setup error. An error thrown later from update stops this feature and those that require it.
- **Framework refuses a profile.** Catch the error for that profile inside setup, log it with the profile key, leave its trees on the fallback and keep the other profiles. A missing required feature cannot be caught this way and stops the game.
- **Kind on the map is wrong.** The inventory's default gives Metasequoia, Taxus and Chamaecyparis a spreading broadleaf, because these names are not in its evergreen list. The exact profile decides the shape. While a profile is still loading, the fallback for all three is the tiered evergreen, never a broadleaf.
- **Tree not on the old map.** w-10305858, a 29 cm dawn redwood, has no row. The junipers w-10304870 and w-10305086 stand 0.73 m and 0.86 m from rows that belong to their neighbours. Milestone 5 adds all three as new trees. Never bind one row to two trees.
- **Fitted outline.** The 25 cm fir w-10352421 has a fit of 0.392 by 0.624. Its limits are 3.81 × 0.392 = 1.494 m and 3.81 × 0.624 = 2.377 m. The curve radius is 2.2 + (3/8) × 0.4 = 2.35 m, so only the narrow axis is cut. Shorten limbs, and never slide the trunk.
- **Trunk wider than its collision circle.** The row of w-10305859 gives 0.326 × 6.3 × 0.0897 = 0.184 m, but its stem radius is 0.275 m and its foot ridges reach 0.447 m. The framework says to fit a legacy foot inside that circle, limiting the flare first and an inferred diameter second. This diameter is supplied, so it may not shrink. As [white spruce](tree-white-spruce.md) does, ask for the measured foot through the hook under Interfaces. Until it exists keep the legacy circle, draw the full trunk and let a walker overlap its edge by up to 0.263 m. A four-stem juniper has the same problem. The feet of w-10305307 reach 0.15 × 2.1 + 1.3 × 0.0725 = 0.409 m from the centre, while its one circle is 0.204 m.
- **Very small plants.** Every Waterloo red cedar is 3 cm thick and is drawn 1.6 m tall. A yew of 2 or 3 cm is 1.3 m tall. End the stem at 0.9 of the height, so that no bare stem shows above the leaves.
- **Date jumps and reload.** Leaf cover, colour, bronze and cones depend only on the date, the tree ID and the phenology snapshot. A jump from July to January shows the bare dawn redwood at once. Going back shows the same leaves again.
- **New year.** Bronze is continuous over 1 January, and Douglas fir cones do not vanish on that day.
- **Interiors and pause.** Nothing here runs on its own clock, so nothing changes while the game is paused.
- **Removed, planned and potential records.** They are never drawn as standing trees.
- **Cut or damaged tree.** Use the framework's parts and sockets. A cut stem of a four-stem yew leaves the other three.

## Interfaces

### Uses

Tree-framework and city-tree-inventory have specs but no code today. Finish all three framework milestones first, and the inventory before milestone 5. List tree-framework, game-clock, seasonal-phenology and material-library in requires. Add city-tree-inventory only in milestone 5, because a missing required ID stops the game. Winter-trees has no spec or code, so never require it.

- From tree-framework: registerSpecies, stageTree, updateTree, setSeason, tree, within and sockets.
- From seasonal-phenology, which has code: plant(key, snapshot, condition) for G, K, D, cover and the release counter seeds[0]. Pass the snapshot from current() and juvenile: true below the cone size. An unknown condition field throws. All eleven keys in the first table exist.
- From game-clock, which has code: the instant and the local date.
- From city-tree-inventory: standing, sites, species and resolveSpecies, with IDs w- plus ASSET_ID and k- plus the GLOBALID_1 value.

Until milestone 5, bindings.json lists the 28 row indexes, IDs, profiles and diameters, together with the digest of the map they were matched to. Stage each through stageTree with its w- ID and an explicit replaces value naming the legacy row, so that the old tree is not drawn as well. Milestone 5 deletes the file and reads the inventory in the same change, so no milestone draws a tree twice or leaves it out.

Ask tree-framework for these additions. None exists today.

1. **infer(record), milestone 1.** An optional profile function that supplies a missing size and may replace a mapped height that equals the map formula or its limits. Ironwood and Norway maple ask for the same hook, so build it once. Until the inventory calls it, this item applies the rule itself before stageTree.
2. **section(theta, y, d), milestone 2.** An optional radius multiplier for stem rings, as in the ironwood spec. The dawn redwood ridges need it, and check 5 cannot pass without it.
3. **Measured foot for a legacy row, milestone 2.** One circle per stem from the measured foot, as new rows already get. If it is refused, the trunks still draw as described above and only the reported circle differs.
4. **leafTint, milestone 2.** A per-tree colour multiplier, as named in the Norway maple spec. Seasonal colour and bronze both use it, because bronze depends on the tree's own u.

Code goes in src/things/tree-firs-junipers-and-specialty-conifers/. Its thing.ts must have a literal id equal to the folder name, because tools/things/feature-modules/catalog.mjs finds features that way and no list needs editing. Blender sources go in tools/things/ and exports in public/assets/things/, each under the same ID. Edit src/main.ts only to add the walk.specialtyConifersQA getter beside phenologyQA. Put tests for sizes, bronze, cover and the 28 bindings beside the tool sources, and keep tests/aerial-trees.test.mjs and tests/camera-stem.test.mjs passing. Leave src/canopy.ts, src/trees.ts, tools/canopy.mjs and public/assets/campus.json alone. The framework owns changes to the first two.

### Provides

Publish the service under this item's ID.

- winterTint(id, instant) returns the blend from 0 to 1. Fall-colour and foundation-shrubs may use the same rule.
- profileOf(id) returns the profile, whether the species is recorded or inferred, and whether the diameter and height are recorded, read or inferred.
- droopLimit(id) returns the greatest snow turn for winter-trees.
- fruit(id, instant) returns the kind and count of cones or fruit for birds and squirrels.
- Fallen dawn redwood sprays are reported through the framework's normal leaf-drop share. Fallen-leaves draws them.

### Ownership and conflicts

- Winter-trees owns snow and may replace the droop. Winter-plant-protection owns burlap. Formal-hedges and foundation-shrubs own clipped yews and house-front junipers that are not in the inventory, and institutional-shrub-beds owns low juniper beds. They may reuse these textures.
- Cedar-hedges owns white cedar, which is a different genus from eastern red cedar.
- [Colorado and Norway spruce](tree-colorado-and-norway-spruce.md) says that this item owns Serbian, black and dwarf spruces and weeping garden forms. This item's wishlist entry does not name them. They stay on the inventory's fallback until an owner is chosen. The only weeping form here is the Nootka.
- Five Kitchener records say only "Conifer Evergreen". They stay on the fallback.

## Coverage

| Part of the wishlist entry | Where it is met |
|---|---|
| About 160 in Waterloo and 400 in Kitchener | 163 and 405 records, 567 trees resolved in milestone 5. Only 31 can be seen on today's map |
| Balsam and white fir, Douglas fir | Milestone 1 |
| Dawn redwood that turns rust-orange and drops its leaves | Milestone 2 |
| Nootka false cypress, eastern red cedar, junipers, yews | Milestone 3 |
| Its own silhouette for each | Outline table, checks 2 and 9 |
| Its own winter look | Bare fluted dawn redwood in milestone 2, bronze and cones in milestone 4 |
| Parks, cemeteries and older yards | Recorded places in both inventories, including 8 firs in Parkview Cemetery and 3 trees in Kitchener cemeteries. Trees in private yards that no inventory lists belong to private-and-woodlot-trees, which uses these profiles |

**Today's map.** Thirty-one of these trees stand inside the playable area, all in Waterloo: 11 unnamed firs, 7 common junipers, 6 dawn redwoods, 5 white firs and 2 balsam firs. No Douglas fir, Nootka, red cedar, unnamed juniper or yew is inside it yet. Build and check those kinds by temporary replacement in Waterloo Park.

## Art direction

The outline comes first. Test every model as a black shape at 40 m before adding any colour. These are ordinary park trees, so avoid perfect cones, but keep each limb pattern readable. Colours are muted and natural. The white fir is the palest, and the yew the darkest. The rust-orange dawn redwood is the only strong colour, and it lasts about three weeks.

Foliage uses real depth from folded sprays, not flat crossed cards that show their edges. Sky must show through the dawn redwood and the weeping Nootka, and hardly at all through red cedar and yew. Bark strips follow the trunk. The dawn redwood's ridges are geometry, not only a normal map.

Build the models and textures in Blender from original work. Copy no photograph. Render each kind beside the approved backed Arts Quad bench named by the [reference set](art-reference-set.md). If that approval is missing, use campus-bench.glb for scale and label the picture calibration only.

Make these sheets for review: the ten models at 25 cm in one row as black outlines, the same row in July and in January, the dawn redwood on five dates, and the base of a 55 cm dawn redwood at eye level.

## Milestones

```json
[
  {"title":"Balsam, white, unnamed and Douglas firs","goal":"Eighteen mapped firs in today's area show the right spire or full cone, foliage, bark and size from recorded evidence, and the Douglas fir model works by temporary replacement."},
  {"title":"Dawn redwoods through the year","goal":"The five mapped dawn redwoods grow, turn rust-orange, drop their leaves and stand bare with fluted cinnamon trunks on the dates given by seasonal phenology."},
  {"title":"Nootka cypress, junipers, red cedar and yew","goal":"The five common junipers with map rows and the replaceable Nootka, weeping, red cedar, unnamed juniper and yew models show distinct outlines and correct multiple stems."},
  {"title":"Winter bronze, cones, fruit, wind and snow droop","goal":"Red cedars and junipers bronze and recover smoothly, cones and fruit follow the calendar over the new year, and every kind moves and droops within its limits."},
  {"title":"City inventory binding, detail levels and cost","goal":"The 31 trees inside today's map come from the city inventory, all 567 resolve in a census with honest inferred sizes ready for a larger map, and reduced detail matches full detail within the triangle, texture and time limits."}
]
```

## Acceptance checks

### Shared setup

These checks were worked out from the code, the map file and the inventory data. None has been run. The camera points were compared by script with the mapped trees, buildings, water, colliders and ground heights, but nobody has looked through them. The builder first confirms each pose and records any correction.

Run on Ralph in headless Chrome with Metal at 960 × 540 pixels, device scale 1, seed 17, default avatar, no held keys and empty storage. Positions are metres east and south, and camera heights are absolute metres. Yaw and pitch are in radians, and a negative pitch looks up. Fixed cameras have a 56 degree vertical field and never move the player. Unless a check says otherwise, the case field when is 2027-01-20T13:00:00-05:00 and the sky is Overcast. The environment-state fixture is {global:{wind:[0,0],precipitation:'none',snowDepthM:0},local:[],points:[]}. The two snow pins matter, because a weather report or simulated weather can otherwise supply snow. The seasonal-phenology fixture is {march:0,september:0}, which removes the yearly offset. Wait for game, fonts, terrain, pose, environment-state/published and wind-field/published, which exist today, and for tree-framework/ready and tree-firs-junipers-and-specialty-conifers/ready, which their own milestone 1 delivers. Do not wait on seasonal-phenology. Its adapter has no ready function, so the harness would stop with an error. Never wait for a number of frames.

A harness case has one when, sky, seed and fixture set. A check that names several dates or winds needs one case for each, unless it says that a control changes them in one page. Start each check in a fresh page.

None of the checks can run today, because tree-framework has no code. Neither walk.treeQA nor walk.specialtyConifersQA exists yet. Milestone 1 adds this item's capture adapter through registerCapture, only when the page has __take, and a walk.specialtyConifersQA that exists only on localhost with qa in the address. It has ready, tree(id), parts(id), reset and bench(case), which draws production models in a detached scene. Milestone 2 adds pinSeason({G, K, D}). Milestone 4 adds pinDate(date) for bronze, cones and fruit. Milestone 5 adds census(). Unknown fields and IDs throw an error. Replacement means the framework's walk.treeQA temporary replacement at the same root.

| Name | Tree and ground height | Player position, ground | Player yaw, pitch | Fixed Wide camera, yaw, pitch |
|---|---|---|---|---|
| White | w-10306320, 59 cm, (413.79, 528.75), 4.09 | (413.79, 508.75), 2.96 | −2.8416, −0.20 | (413.79, 9, 498.75), 3.1416, 0 |
| Small | w-10306082, 5 cm, (972.50, 216.95), 4.15 | (972.50, 224.95), 4.72 | 0.28, −0.02 | (968.88, 5, 203.43), −2.880, 0 |
| Clip | w-10352421, 25 cm, (742.79, 684.97), −3.41 | (749.79, 697.09), −3.40 | 0.8036, −0.15 | (747.97, 1, 704.29), 0.262, 0 |
| Dawn | w-10305859, 55 cm, (653.66, 525.85), −3.72 | (653.66, 505.85), −3.41 | −2.8416, −0.22 | (653.66, 5, 495.85), 3.1416, 0 |
| Grove | six dawn redwoods, centre (649.20, 518.64) | the Dawn position | −2.8416, −0.22 | (614.56, 5, 498.64), −1.839, 0 |
| Juniper | w-10305307, 29 cm, (367.28, 411.40), −2.78 | (367.28, 425.40), −2.61 | 0.28, −0.10 | (367.28, 2, 431.40), 0, 0 |
| Cluster | five junipers, centre (282.55, 686.46), 0.1 | (282.55, 700.46), −0.06 | 0.28, −0.08 | (282.55, 3, 706.46), 0, 0 |

In White Wide the view is 2 × 30 × tan 28° = 31.9 m high, from −6.95 to 24.95 m, and the tree's top is at 4.09 + 15.35 = 19.44 m. Grove Wide is turned 0.26 radians away from the centre on purpose. By the positions of the six trees, all lie within 0.52 of the half width of the picture. Aimed at the centre, the nearest would fall at 0.90, close to the edge. The farthest trees partly overlap, so count them with tree(id) and not from the picture.

### Checks

1. Milestone 1, player and wide views. In White expect a height of 15.35 m, kept from the row. The crown radius is 4.1 + 0.9 × 0.4 = 4.46 m, the crown base 0.04 × 15.35 = 0.614 m and the stem radius at 1.3 m 59 / 200 = 0.295 m. Allow 0.01 m. The pictures show a full pale blue-green cone with no gap above the ground wider than the crown base.

2. Milestone 1, outline. In White use replacement to draw balsam, white and Douglas fir at 37 cm with no measured height. Expect heights of 12.0, 11.9 and 16.5 + (1/17) × 2.3 = 16.635 m. From Wide, as black shapes, the radius at half the crown height is 0.50, 0.66 and 0.78 of the greatest, within 0.04. Draw the framework's evergreen fallback in the same place. It gives 0.57 and is not used for any of the three.

3. Milestone 1, edge case. In Clip take both views. The crown reaches no more than 1.494 m on the narrow axis and 2.35 m on the wide axis, which is below that axis's limit of 2.377 m. The height stays 9.07 m, and the trunk stays at (742.79, 684.97) within 0.01 m.

4. Milestone 1, edge case. In Small take both views. The row height of 4.02 m equals 2.36 + 0.332 × 5, so it is discarded. Expect 2.0 + (2/7) × 1.6 = 2.457 m and a radius of 0.5 + (2/7) × 0.6 = 0.671 m. In bench put a 37 cm Douglas fir on a slope of 1 in 3. Every limb tip is at least 0.05 m above the ground, and no leaf vertex is below it.

5. Milestone 2, player and wide views. In Dawn on the shared January date phenology returns G = K = D = 0 and cover 0. With no pin expect 0 leaf sprays, 560 twigs, a height of 16.5 m, a crown radius of 3.4 m and a crown base of 0.14 × 16.5 = 2.31 m. The foot ridges reach 0.4469 m and the grooves 0.3218 m, within 0.005. The ridges need the section hook under Interfaces. The bare tree reads as a neat cone with a red-brown ribbed trunk. In Wide the crown of map row 2273, 26 m from the camera, crosses the right side of the lower tree, so take measurements from tree(id). The collision circle is 0.184 m while the framework keeps the legacy circle, and 0.4469 m once it takes the measured foot. Record which applies. Either passes.

6. Milestone 2, colour. In Grove pin G = 1 with (K, D) of (0, 0), (0.5, 0), (1, 0), (1, 0.5) and (1, 1), and take the player and Wide views each time. Remaining sprays are 560, 560, 560, 280 and 0. Before lighting the leaf colours are the summer green, #b98a3e and #b5602c within three sRGB codes. At (1, 0.5) they are halfway from #b5602c to #8a4a2a in linear light. The bare limbs are in the same place in all five.

7. Milestone 2, edge case. In Dawn clear the season pin. In one page call walk.clockQA.pin(instant, 'Overcast'), which exists today, for noon on 15 July 2026, 20 January 2027 and 15 July 2026 again. The first and third have identical lists of 560 sprays, and the second has none. Then pin local noon on 3 November 2026. With the shared zero temperature departures D is 8/17, so expect floor(560 × 9/17) = 296 sprays. At local noon on 15 May 2026 G is 20/40, so expect 280. Pin 31 December at 23:59 and 1 January at 00:01 and expect 0 both times. Unpin at the end.

8. Milestone 3, player and wide views. In Juniper expect a height of 6.79 m and four stems of 29 / 2 = 14.5 cm. The radius is 2.1 m. In Cluster the three trees with rows, w-10305514, w-10304825 and w-10305040, are 15, 14 and 12 cm. Their row heights of 5.36, 7.01 and 4.63 m are discarded, and the curve gives 3.6 + (1/8) × 1.7 = 3.813, 3.6 and 1.2 + (9/11) × 2.4 = 3.164 m. Allow 0.01 m.

9. Milestone 3, outline. In Juniper use replacement to draw Nootka, weeping, red cedar, unnamed juniper and yew at 20 cm with no measured height, and take both views of each. Expect heights of 7.617, 7.617, 7.0, 6.5 and 3.9 + (5/8) × 0.9 = 4.463 m. Nootka is 7.5 + (1/6) × 0.7 = 7.617 m. The radius of red cedar at half the crown height is 0.90 of its greatest and Nootka's is 0.60, within 0.05. Show the five black shapes without names to a reviewer who has read only the character column. The reviewer names all five.

10. Milestone 3, edge case. In bench draw a 10 cm yew, a 15 cm unnamed juniper and a 3 cm red cedar. Expect four stems of 5 cm, three of 8.66 cm and one of 3 cm. The sums of squares are 100, 225 and 9 cm². The red cedar is 1.6 m tall, and no bare stem shows above its leaves. In bench cut one yew stem. Three remain, with their leaves unchanged.

11. Milestone 4, bronze. In Juniper replace the tree with a 20 cm red cedar and use pinDate. At noon on 15 July, 1 November, 20 January, 8 April and 1 May expect B of 0, 0.512, 1, 0.484 and 0 within 0.005. For 8 April, 24 of 47 days have passed, so s = 0.516. The blend equals B × 0.80 × (0.7 + 0.3u) with the tree's own u. Take the player and Wide views on 15 July and 20 January. Repeat with a white fir and expect no change of mature colour.

12. Milestone 4, edge case over the new year. Pin 31 December at noon and 2 January at noon. B is 1 on both. A 25 cm Douglas fir keeps the same cones on both days and has none on 2 June. A 25 cm balsam fir has 30 erect cones at noon on 15 October and still 30 on 10 November. At noon on 25 November the counter is 10/20 and 15 remain. On 20 January it has only spikes. A 25 cm yew chosen by seed to be female has 40 fruits on 1 October and none on 15 November.

13. Milestone 4, wind and snow. Open White in fresh pages at winds of [0,0] and [10,0], set the framework's time to 0, 0.5 and 1.35 s, and record the player and Wide views. At [0,0] nothing moves. At 10 m/s the bend of any tip is at most 1.6854 × 0.034 × 10 = 0.573 m. Flutter adds at most 1.6854 × 0.108 = 0.182 m along x and 0.066 m along z. For snow use a third case with snowDepthM 0.05, the depth at which src/atmosphere.ts reaches full ground cover today, and pin the framework's snow load channel to 1. That channel is 0 by default, so without the pin nothing droops until winter-trees has code. No limb turns down more than its limit, 12 degrees here, and no leaf goes under the ground.

14. Milestone 5, census. On the frozen inventories of 24 December 2026 expect 163 Waterloo and 405 Kitchener records, 568 in all, with the eleven counts in the first table. This is a count of records in a detached adapter, because no Kitchener tree lies inside today's map. Expect 567 trees to draw once the map reaches them, 31 inside today's area, 28 bound to rows and 3 added. Expect 11 row heights kept and 17 discarded, 57 inferred diameters, no record with a broadleaf common name and no removed, planned or potential record. On a newer inventory explain every difference by ID.

15. Milestone 5, player, wide and edge views. In Grove the added tree w-10305858 stands at (648.03, 516.25), 11.5 m tall, and tree(id) returns all six dawn redwoods. In Cluster five junipers stand, and the added pairs are 0.73 and 0.86 m from their neighbours within 0.01 m. Then call walk.things.stop() and await walk.things.restart(). These exist today and restart every feature, not this one alone. The restart drops the capture fixtures, so apply them again and wait for the ready signals. Every tree appears once, with the same shape.

16. Milestone 5, detail comparison. In White, Dawn, Grove and Juniper, in July and January and at winds of [0,0] and [10,0], freeze the state and render the framework's full, automatic and forced candidate detail from the player and Wide poses. Repeat for a flight view from (600, 120, 510) with yaw 0 and pitch 1.5707. Compare before the interface is drawn. Coverage is identical, and every sRGB channel of every pixel is within 1 of 255. A level that fails is not used at that distance.

17. Milestone 5, performance. In Grove player and Wide views in July at [10,0], alternate three runs with these profiles and three with the framework's fallback. The harness freezes performance.now, so time with the original that was saved before prime ran, as framework check 7 does. Time one render together with a one pixel readPixels. Skip five warm draws, sort the next 30 durations and use samples 15 and 29, then take the middle of each set of three. Each may exceed the fallback by at most 10 percent, a chosen allowance for variation between runs. In a detached scene draw 13 trees at L0, 34 at L1 and 520 at L2 and expect no more than 180,288 triangles and 60 draw calls per pass. Textures use no more than 16.777296 MB.

## Out of scope

- Serbian, black and dwarf spruces, and any weeping form except the Nootka.
- Clipped hedges, house-front shrubs and low juniper beds, which belong to formal-hedges, foundation-shrubs and institutional-shrub-beds.
- Trees that no city inventory lists, which belong to private-and-woodlot-trees and the park and cemetery planting items.
- Snow on branches and falling clumps, which belong to winter-trees.
- Fallen sprays and litter, which belong to fallen-leaves and fallen-branches-and-tree-litter.
- Breakage, ice, pruning and wire clearance, which belong to windstorm-damage, ice-storm-glaze and tree-pruning-and-utility-clearance.
- The tree generator, collision rules and detail switching, which belong to tree-framework.
- Baldcypress, which has planned and potential records but no standing tree.
