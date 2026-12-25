# Kentucky coffeetree

## Summary

This item gives 1,698 standing city trees their own shape, bark, leaves, flowers and pods. There are 998 in Waterloo and 700 in Kitchener, and 482 of the Kitchener trees are recorded as the seedless cultivar Espresso. Most are young, so the usual sight is a thin stem with a few thick branches and very large divided leaves. They open late in May. In winter the tree is a coarse frame with no fine twigs. A few older trees hold dark leathery pods until spring.

## References

All pages and data were read on 24 December 2026. No footage is used, because this item has no timed player action.

### Counts and sizes

- [Waterloo Street Trees layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0?f=json), last edited 16 September 2026. Take species, status, position and DBH_CM.
- [Kitchener Trees layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0?f=json), last edited 9 December 2026. Take the same facts and the cultivar. MAP_DBH_CM is a mapping field and not a survey measurement.
- [US Forest Service Urban Tree Database](https://doi.org/10.2737/RDS-2016-0005), McPherson and others, 2016. It has 31 measured Kentucky coffeetrees in Fort Collins, Colorado. Take height, crown base, crown width and age by trunk diameter, and a wood density of 530 kg per cubic metre.
- Kitchener's 2019 crown height model, one value for each metre. I sampled it at the inventory positions. The nine trees of 20 cm and more had a median height of 10.2 m, and 28 trees from 13 to 19 cm had a median of 5.1 m. The trees have grown since 2019, so these are low limits and not a curve.

### Look and season

- [Illinois Wildflowers](https://www.illinoiswildflowers.info/trees/plants/ky_coffee.html). The crown is open with ascending to wide branches. Bark is grey to grey-brown with irregular furrows and flat scales that curl at the edges. Leaves are divided twice, up to 3 by 2 feet, with 5 to 9 pairs of side stalks. Flowers are greenish white and open after the leaves develop, for two to three weeks. Pods persist through winter.
- [Iowa State University Extension](https://naturalresources.extension.iastate.edu/forestry/iowa_trees/trees/kentucky_coffeetree.html), reviewed 1 March 2019. Leaves are 1 to 3 feet long with 40 or more leaflets of 2 to 3 inches. Winter twigs are very stout, dark reddish brown to green-brown, with no end bud. Female flower clusters are 8 to 12 inches and male ones about half that. Pods are thick, woody and 4 to 6 inches long.
- [Government of Canada recovery strategy](https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/recovery-strategies/kentucky-coffee-tree-2014.html), 2014. In Ontario the flowers appear in May and June after the new leaves emerge. Male and female flowers are generally on separate trees. Pods are 12 to 20 cm and stay on the tree through the winter.
- [Ontario evaluation report](https://cossaroagency.ca/wp-content/uploads/2022/04/COSSARO-Kentucky-Coffee-Tree-November-2021-final.pdf), November 2021. Trees reach sexual maturity at 25 to 50 years.
- [NC State Extension](https://plants.ces.ncsu.edu/plants/gymnocladus-dioicus/). New leaves are pinkish bronze, then bluish green. Stems zigzag and have heart-shaped leaf scars.
- [Wikipedia](https://en.wikipedia.org/wiki/Kentucky_coffeetree). A grown tree is 18 to 21 m tall and 12 to 15 m wide. The trunk usually divides 3 to 4.5 m up into three or four limbs.
- [Prides Corner Farms, Espresso](https://www.pridescorner.com/plant-name/GYMNOCLADUS-DIOICUS--ESPRESSO). It is male and seedless, 40 to 50 feet tall and 30 to 45 feet wide, an upright vase with arching branches.
- Photographs show [a whole tree in June](https://commons.wikimedia.org/wiki/File:Kentucky_coffee_tree_full.JPG), 17 June 2007, [trees in Quebec with leaves held in layers over bare rising limbs](https://commons.wikimedia.org/wiki/File:Gymnocladus_dioicus_Plains_of_Abraham_01.jpg), 7 September 2026, [grey pods among leaves that are half green and half gold](https://commons.wikimedia.org/wiki/File:Gymnocladus_dioicus,_Chicago_01.jpg), 4 October 2011, [green pods in June](https://commons.wikimedia.org/wiki/File:Gymnocladus_dioicus_seed_pods_and_leaves2.jpg), 24 June 2007, and [an open pod in a hand](https://commons.wikimedia.org/wiki/File:Kentucky_Coffeetree_(Gymnocladus_dioicus)_seed_pod_01.jpg), 30 March 2024.

The game sources are [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [fall-colour](fall-colour.md), `src/canopy.ts` and `src/things/seasonal-phenology/`.

### What exists on 24 December 2026

Built in `src/things/`: feature-modules, game-clock, environment-state, seasonal-phenology, material-library, level-of-detail, world-streaming and capture-harness. Today `src/trees.ts` draws the rows named below as general broadleaf trees.

Not built: tree-framework, city-tree-inventory, fall-colour, honey locust, Norway maple and every item that would use this one. The first five have specs, so their functions below are planned names. Each milestone here needs these parts first.

| Milestone | Needs |
|---|---|
| 1 | Framework milestone 1: templates, temporary replacement and `walk.treeQA`. Its milestone 2 for `cut` |
| 2 | Inventory milestone 1 records, and the `infer` rule in the framework |
| 3 | Framework milestone 2 `setSeason`, with `leafTint` and `spray` |
| 4 | The same as milestone 3 |
| 5 | Framework milestone 3 and inventory milestone 2 |

## Player experience

In the middle of May you walk through Waterloo Park. The maples are in leaf, but one tree beside the grass still looks dead. It has a handful of thick grey branches and blunt twigs. A week later small pinkish-bronze leaves appear at the twig ends. By June each leaf is longer than your forearm and carries rows of oval leaflets. The crown is layered and open, and you can follow every limb through it.

In October the tree turns yellow. In winter you can tell it from its neighbours by its twigs, because they are few, as thick as a finger and bent in zigzags. One tree near the trail has broad brown pods hanging in pairs from the bare wood. They are still there in March.

On a newer Kitchener street a line of young Espresso trees rises in narrow vases. None of them ever has pods.

Signs that it is wrong:

- The winter crown is a haze of fine twigs like a maple.
- A leaf is drawn as one small blade, or the leaflets grow when the trunk grows.
- A new street tree has scaly old bark, flowers or pods.
- Every tree has pods, or an Espresso has any.
- Flowers appear before the leaves.
- The tree is in full leaf in early May.
- A Waterloo tree is labelled Espresso, although the city records no cultivar.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

Lengths are metres, trunk diameters d are centimetres at 1.3 m above the ground, and colours are sRGB. A value marked chosen has no direct source, and its reason is given beside it.

### Two forms

| Form | Inventory records | Trees |
|---|---|---|
| Open | Waterloo Gymnocladus dioicus 858 and the misspelled Gymnodladus dioicus 140. Kitchener Gymnocladus dioicus 218 | 1,216 |
| Vase | Kitchener Gymnocladus dioicus 'Espresso' | 482 |

The sum is 1,216 + 482 = 1,698. Waterloo publishes no cultivar, so its trees use the open form and report cultivar `unknown`. Many may be seedless selections, but no record says which. The size limit for pods below already leaves nearly all of them without pods, so a guess would change nothing visible.

### Size by trunk diameter

Give `registerSpecies` these knots. Each cell is height, crown base height and crown radius. The crown radius includes the leaves.

| d | Open | Vase |
|---|---|---|
| 3 | 3.0, 1.4, 0.60 | 3.0, 1.4, 0.55 |
| 8 | 4.7, 1.5, 1.70 | 4.7, 1.6, 1.40 |
| 14 | 7.5, 1.8, 3.00 | 7.5, 2.0, 2.30 |
| 25 | 12.0, 2.4, 4.60 | 12.0, 2.6, 3.50 |
| 41 | 14.5, 2.5, 5.90 | 14.5, 2.7, 4.60 |
| 61 | 17.3, 2.5, 7.00 | 16.0, 2.7, 5.50 |
| 90 | 20.0, 2.5, 8.00 | 16.8, 2.7, 6.10 |

The open column follows the Fort Collins medians, smoothed. Those are 4.5 m tall by 3.3 m wide at 6.9 cm, 6.5 by 5.1 at 11.5 cm, 9 by 8.6 at 16.4 cm, 12 by 9 at 23.2 cm, 13 by 10.3 at 29.3 cm, 16 by 13 at 52.7 cm and 18 by 14.6 at 67.3 cm. Median crown bases run from 1.5 to 2.5 m. The 3 cm row is chosen, because no tree under 5 cm has a height there. The 90 cm row is 20 m by 16 m, near the published 18 to 21 m by 12 to 15 m. The vase column is chosen. It is about four fifths as wide, and its largest rows stay near the nursery size of 50 feet, or 15.2 m, by 30 to 45 feet. No recorded Espresso is larger than 10 cm.

Interpolate between knots as the framework does. Below 3 cm use the 3 cm crown and the true stem. A height from the present map replaces the curve height and scales the crown base with it. It does not change the radius.

### Which size a tree gets

1. A diameter above 0 and at most 250 cm wins. This covers 799 trees. The median is 3 cm in Waterloo, 10 cm for plain Kitchener trees and 5 cm for Espresso. The largest is 31 cm.
2. With a map height H and no diameter, use the framework's inverse, d = clamp((H − 2.36)/0.332, 3, 90). This covers 24 trees.
3. With neither, draw d from the table below. This covers 875 trees. The framework's general fallback of 13.975904 cm would turn hundreds of new plantings into trees 7 m tall.

For rule 3 let u be the mixed hash of the tree ID, a null byte and `coffeetree-diameter`, divided by 4294967296. The mixed hash is the function written out in [fall-colour](fall-colour.md): FNV-1a followed by its final mixing steps. It is not `hash` in `src/things/material-library/catalog.ts`, which has no final mixing and gives other trees. Interpolate linearly between these measured quantiles.

| Trees | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 1 |
|---|---|---|---|---|---|---|---|---|---|
| Open, both cities | 2 | 5 | 5.5 | 8 | 10 | 13 | 17 | 20.5 | 31 |
| Espresso | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 |

The open row uses the 166 measured plain Kitchener trees for both cities. Waterloo's own measurements are mostly of new park plantings, while 431 of its 447 unmeasured trees are street trees. That choice is an inference. Mark every result of rules 2 and 3 `inferred`, and never show it as a measurement.

### Few and heavy branches

The full tree has 10 limbs, 4 side branches on each limb, 2 shoots on each side branch and 3 leaf clusters on each shoot. That is 10 × 4 × 2 × 3 = 240 clusters. The framework spec plans 256 clusters on 128 shoots for its general broadleaf, and this tree has only 80 shoots. The small number of thick shoots makes the winter outline coarse.

Limbs leave the trunk one at a time, each turned 137.5 degrees from the one below, with a fixed offset of up to 10 degrees taken from the variant and limb number. Limb i, counted from 0 at the bottom, starts at 0.8 × (i + 0.5)/10 of the live crown height. Variant B adds 70 degrees and uses other offsets. These numbers are chosen to give alternate branches and an open top.

| d | Limbs | Side branches on each | Shoots on each | Clusters N |
|---|---|---|---|---|
| 3 | 3 | 1 | 1 | 9 |
| 8 | 5 | 2 | 2 | 60 |
| 14 | 7 | 3 | 2 | 126 |
| 25 | 9 | 4 | 2 | 216 |
| 41 and more | 10 | 4 | 2 | 240 |

Limbs join in the order 0, 4, 8, 2, 6, 1, 5, 3, 7, 9. A part that first appears in one row starts at zero length at the row above it and grows evenly to full length. Draw it and its clusters once it is a tenth of the way between the rows. So a 5 cm tree is 0.4 of the way from 3 to 8 cm and has 60 clusters, and a 16 cm tree is 2/11 of the way from 14 to 25 cm and has 216.

| Form | Angle from vertical, lowest to highest limb | Crown radius multipliers at 0, 0.25, 0.5, 0.75 and 1 of live crown |
|---|---|---|
| Open | 60 to 25 degrees | 0.55, 0.90, 1, 0.80, 0.10 |
| Vase | 40 to 18 degrees | 0.35, 0.65, 0.90, 1, 0.15 |

- End the wood 0.45 m inside the crown radius, and never closer than 0.15 m to the stem. Leaves fill the rest. At 3 cm the wood reaches 0.60 − 0.45 = 0.15 m.
- From 25 cm, limbs 0, 4 and 8 of the open form have 0.60 of the parent radius at the base and rise as three heavy leaders. Other limbs have 0.42. These values are chosen to show the divided trunk in the reference.
- Bend the outer third of each limb outward by 12 degrees, chosen for the arching noted for Espresso.
- Shoots are 0.010 m thick at the tip, bend 20 degrees left and right at each leaf scar and end bluntly. The thickness is chosen for a twig that the sources call very stout. It does not change with d.
- Keep the framework's wind weights of 0.16, 0.24, 0.32 and 0.28, and set wood density to 530 kg per cubic metre.

### Bark and twigs

Young bark is smooth grey-brown #8d8780. Old bark is #6b625a, with irregular furrows and hard flat scales 20 to 60 mm wide whose long edges lift 3 to 8 mm. Blend them in linear light by clamp((s − 8)/22, 0, 1), where s is the diameter in centimetres of the stem or limb at that point. The blend is 0 at 8 cm, 0.5 at 19 cm and 1 at 30 cm. At the 1.3 m ring of a 16 cm tree it is 8/22 = 0.3636 and the colour is #827b74. Scale sizes and blend limits are chosen, because the sources describe the bark without measurements.

Twigs are #6f5344, with pale lenticels, heart-shaped scars #b39a80 up to 12 mm wide and small bronze buds #7a5a3a. There is no bud at the end of a twig.

### Leaves

Each cluster holds three whole leaves that alternate around the shoot. Each leaf is divided twice and is 0.65 m long and 0.45 m wide. It has 6 pairs of side stalks with 6 pairs of leaflets each, or 6 × 2 × 6 × 2 = 144 leaflets. A leaflet is a pointed oval with a smooth edge, 45 mm by 22 mm. All four sizes lie inside the referenced ranges. Leaves leave the shoot nearly level and droop 20 degrees at the tip, which is chosen to give the layered look in the photographs.

Leaf size never changes with d. A leaflet covers about 0.7 of its rectangle, so a leaf has 144 × 0.045 × 0.022 × 0.7 = 0.0998 m². A 25 cm tree then has 216 × 3 × 0.0998 = 64.7 m² of leaf over a crown disc of 66.5 m². This keeps the crown open.

Front colour is #668a5c, a blue-leaning green chosen beside the framework's #759856. The back is #93a98b, given directly, so do not multiply it by the framework's 1.18.

### Calendar

All dates come from `seasonal-phenology` for a year with no temperature shift. This item adds two records and changes none.

| Event | Date | Owner |
|---|---|---|
| Leaves start to open, G = 0 | 12 May | existing record |
| Flowers start, peak and end | 28 May, 5 June, 15 June | new record |
| Full leaf, G = 1 | 4 June | existing record |
| Colour starts, K = 0 | 1 October | existing record |
| Fully turned, K = 1, and leaf fall starts | 15 October | existing record |
| Bare, D = 1 | 20 November | existing record |
| Pods start to fall, peak rate reached, all down | 1 March, 20 March, 30 April | new record |

Register both records in one call with owner `tree-kentucky-coffeetree`.

- `coffeetree-late-flowers`, base `kentucky-coffeetree`.
- `espresso-late-flowers`, base `espresso`. It stays nonfruiting.

The new flower dates are needed because the existing record inherits 13 to 27 May. On 20 May its leaves are only a third grown, while every source puts the flowers after the leaves. The length of 18 days sits inside the sourced two to three weeks. The new pod dates are needed because the existing record drops all pods by 5 December, and four sources say they stay through winter. The spring dates are chosen as the end of winter here. Give each record its own name and no aliases, and fill all five provenance fields. I registered both records with the existing service in Node, and it accepted them and gave the dates above.

The service stores them under the owner name. Pass the full keys `tree-kentucky-coffeetree/coffeetree-late-flowers` and `tree-kentucky-coffeetree/espresso-late-flowers` to `plant` and `profile`. The short names are unknown to it. `identify` still returns the old keys `kentucky-coffeetree` and `espresso`, so this item maps those two to its own.

The first of the three pod dates has no visible effect. Pods leave evenly from the second date to the third.

### Opening, autumn and winter

Leaf counts in this spec are complete clusters. The framework also grows the next cluster by the remainder, so a coverage of 75.13 clusters draws 75 whole and one at 0.13. `observe` reports both.

One owner publishes leaf coverage at a time. This item does so from 1 January to 1 September, and fall-colour from 1 September to 1 January. If fall-colour is absent, this item does so all year.

- **Opening.** Show floor(cover × N) clusters. Blades have 0.4 + 0.6G of full size. The bronze share is clamp(1 − G/0.6, 0, 1) of #a4705c, mixed in linear light. At noon on 20 May G = 8/23 = 0.3478. A tree with N = 216 shows floor(75.13) = 75 clusters at 0.6087 of full size. The bronze share is 0.4203 and the colour is #85805c.
- **Autumn.** [fall-colour](fall-colour.md) already places both keys in its yellow-pinnate group and decides colour and leaf fall. Do not call `registerPalette`. If it is absent, mix summer to #aeb04a while K rises to 0.5, then to #dab83a at K = 1, and show floor((1 − D) × N). At noon on 2 November D = 18/36 = 0.5, so N = 216 leaves 108.
- **Winter.** Show the twig cards with buds and scars on every cluster position. The winter-trees item owns snow.

Illinois Wildflowers says leaves drop in early autumn, which is earlier than the existing 20 November. The dates belong to seasonal-phenology, and fall-colour's checks depend on them. Report this difference to that owner and do not change it here.

### Flowers

Trees of 20 cm and more can flower. That size is chosen from the sourced maturity age of 25 years, because trees of 15 to 19 years in Fort Collins measured about 11 to 29 cm. There are 42 such trees after the size rules, and 12 have a recorded diameter.

A flowering tree shows one cluster at the end of each shoot, so the most is N/3. Show floor(flower value × N/3). For N = 216 the numbers at noon are 0 on 28 May, 72 on 5 June, 36 on 10 June and 0 on 15 June. A male cluster is 0.09 m long and a female one 0.22 m. Both are upright, open and greenish white #d5dbbd, with small star flowers 12 mm across, chosen to read as separate stars from 2 m. Phenology marks them as not showy, so publish no petal fall.

### Male and female trees

An unnamed tree is female when the mixed hash of its ID, a null byte and `sex`, divided by 4294967296, is below 0.5. Half is chosen, because no source gives a ratio. The rule makes 595 of the 1,216 unnamed trees female. Every Espresso is male. Mark the drawn sex `inferred`. Pass `sex: 'male'` to phenology for males and `juvenile: true` for trees under 20 cm.

Those two flags remove seeds only. In the service a juvenile still has flower value 1 on 5 June, so this item must apply the 20 cm flower rule itself. The conditions are not stored for anyone else either. Another item must read this item's `season` and `podRelease`, and not call `plant` for these trees.

### Pods

A female tree of 20 cm or more bears pods. The rules give 20 such trees. Five have a recorded diameter, all in Kitchener. Four stand on today's walkable ground.

- Each side branch can carry one pod cluster of two pods. The number of side branches is N/6. A tree has M = floor(p × N/6) pod clusters, where p = clamp((d − 10)/20, 0, 1). The rising share is chosen because young trees bear lightly.
- `w-10352016` has a map height of 9.04 m, so d = 20.1205. Then p = 0.5060 and M = floor(0.5060 × 36) = 18, which is 36 pods. At 30 cm and more M is the full 40, or 80 pods.
- A pod is 0.15 m long, 0.045 m wide and 0.012 m thick, a flat closed shell with a slightly curved outline, a thick edge seam and faint bumps over 4 to 6 seeds. It hangs on a stout stalk 0.03 m long. Length varies by up to 0.02 m from the cluster number.
- Pods grow evenly from nothing at noon on 15 June to full size at noon on 15 August. They are #8f9a58 until noon on 1 September, then mix evenly in linear light to #4a2c25 at noon on 15 October. Halfway, on 23 September, they are #737444. Ripe pods have a thin grey bloom on the high parts. The growth and colour dates are chosen and do not shift. They agree with green pods in June and dark pods on 4 October in the photographs.
- Let r be phenology's seed counter. From 1 January until 15 June show floor(M × (1 − r)) clusters. From 15 June to 31 December show M. For M = 18 the noon values are 18 on 16 January and 20 March, 8 on 10 April, since r = 21/41 = 0.5122, and 0 from 30 April. The counter r stays at 1 from 30 April to 31 December, so it must not be used alone after 15 June.
- Pods leave in ascending order of `hash(id, 'pod', cluster number)` from material-library, then cluster number. This is the framework's plain order for leaf clusters, used here for pods. Fallen pods belong to fallen-branches-and-tree-litter. This item only reports what fell.

## States and edge cases

- **Dormant, opening, full, flowering, turning, shedding, bare.** Compute every value from the date and never from the previous frame. A sleep, a date jump or time running backwards gives the same tree as arriving normally.
- **New year.** On 31 December M clusters hang, and on 1 January r = 0, so M still hang. Nothing changes at midnight. Pods seen from January to April are last year's crop.
- **Annual shift.** The leaf, flower and pod-fall dates move by up to 4 days with the spring shift. Flowers start 16 days after the leaves in every year. In the latest year pods finish falling on 4 May, before new pods start on 15 June.
- **Conflicting names.** Ten standing Waterloo rows have the common name Kentucky Coffeetree with another Latin name. They are Acer campestre 7, Acer platanoides 1, Acer saccharum 1 and Abies 1. City-tree-inventory decides them. Draw this item's art only when it resolves them to `gymnocladus-dioicus`. They are not in the 1,698. Do not trust the key from `identify` alone. It gives a maple key for the nine maples, but for `Abies var` it gives `kentucky-coffeetree` with `conflict: true` and `inferred: true`. Reject every result with `conflict: true` unless the inventory has approved that row.
- **Two records near one map tree.** `w-10304210` is a 2 cm tree 1.32 m from map row 957, which belongs to `w-10254527`. They are two trees unless the inventory says otherwise. Never let the sapling take the 12.62 m height of its neighbour.
- **Bad sizes.** Null or zero is missing. A negative or non-finite diameter fails before publication, and the previous tree stays.
- **Cut limb.** Its shoots, leaves, flowers and pods go together. Removing one limb of a tree with N = 216 leaves 216 − 24 = 192, and all counts then use 192. Other limbs keep their identity.
- **Dead or removed.** A dead standing tree shows wood and bark only. Removed trees, stumps, planned and proposed trees show nothing.
- **Tight sites.** The framework's crown fit, walls and wire cuts win over the curve. Shorten shoots and keep whole leaves. Never scale a leaf to fit.
- **Contact.** The framework's one trunk circle stops people and vehicles. Leaves, twigs and pods have no collision. The present rule gives `w-10305309` a radius of 0.326 × 7.67 × 0.1 × 0.897 = 0.2243 m. The drawn foot of 1.3 × 0.08 = 0.104 m fits inside.
- **Weather.** Rain, frost, snow and light change surfaces through the material library. They never change a count or a date.
- **Startup errors.** The feature host has no partial start. An error thrown from any `setup`, or a `requires` name that is not installed, releases every feature and stops the map from starting. So this item catches its own load, registration and calendar errors inside `setup`, reports them and returns normally. Its `requires` is a getter that lists only installed features, tested with `installed(id)` as in `src/things/seasonal-phenology/thing.ts`.
- **Missing asset.** If a mesh fails, use the framework's spreading broadleaf at the same root, size and collider, and report `coffeetree: fallback` once. If the textures fail, use the framework's bark and leaf cells with this item's colours, and hide flowers and pods.
- **Missing framework.** Without tree-framework this item draws nothing, reports `coffeetree: no framework` once and leaves the old trees in place.
- **Missing calendar record.** If `register` throws, for example because the owner name is already registered, catch it, use the existing keys, hide flowers and pods, and report `coffeetree: base calendar` once.
- **Calendar listener.** Phenology swallows errors thrown by its listeners without a report. Catch errors in this item's own listener, keep the previous season and report `coffeetree: season` once.
- **Restart.** `walk.things.restart()` restarts every feature. This item also needs its own restart, which removes the species registration, both records and the subscription before it adds new ones. Number each start and discard a late load whose number is old.
- **Save and reload.** Save nothing. The ID, the record and the date reproduce the tree. The damage owner saves cuts.

## Interfaces

Put code in `src/things/tree-kentucky-coffeetree/`, Blender scripts and the coverage script in `tools/things/tree-kentucky-coffeetree/` and exports in `public/assets/things/tree-kentucky-coffeetree/`. Register once through `thing.ts`, which the build finds by itself. Release everything through the host's cleanup.

### What it uses

Only seasonal-phenology, material-library, level-of-detail and the capture harness in this list exist today.

- **tree-framework.** Call `registerSpecies` for `gymnocladus-dioicus` with the cultivar override `espresso` for the vase form. Use `setSeason` with owner `tree-kentucky-coffeetree` for spring leaves, flowers and pods, and `sockets` for test cameras.
- **city-tree-inventory.** Read `standing` rows by species and cultivar key. Add no second table of names or positions. If it is absent, bind only the check trees from a small test table.
- **seasonal-phenology.** Use `identify({latin, common})`, `plant(key, sample, condition)`, `current`, `subscribe` and one `register` call. `subscribe` does not call the listener at once, so read `current()` first. For each key and date, calculate the adult female, male and juvenile results once and share them, because the service remembers only the last condition for a key.
- **fall-colour.** From 1 September to 1 January it owns leaf colour and coverage. Use this item's records for flowers and pods only in that period.
- **material-library and level-of-detail.** Use the vegetation finish, `registerPart` and the framework's reduced levels.

Three needs go beyond the framework spec. [Honey locust](tree-honey-locust.md) and [Norway maple](tree-norway-maple.md) ask for the same three, so build each once in the framework.

1. A species size rule `infer(record)`, which the inventory calls before it passes dimensions. It holds rules 2 and 3. The inventory's planned general estimates would otherwise reach the framework first.
2. A `leafTint` multiplier for each tree for spring colour. The largest factor here is 2.79, for red at G = 0.
3. A `spray` channel for each tree for twig, flower and pod cards, with its own count.

### What it provides

`ctx.get('tree-kentucky-coffeetree')` returns these functions.

| Function | Result |
|---|---|
| `describe(id)` | Form, raw name, cultivar or `unknown`, diameter, variant and sex, each marked recorded or inferred |
| `season(id, instant)` | Leaf, flower and pod cluster counts, blade share, pod size and pod colour |
| `sizeFor(form, d)` | Height, crown base, crown radius and N |
| `podRelease(id, from, to)` | Pod clusters that fell between two instants, with sockets and colour. It is 0 for male, small, dead and removed trees. Reversed instants throw |
| `coverage()` | Counts by city, form, size rule, sex and pod bearing |

An unknown ID, form or non-finite instant throws an error that names the value. Another feature must list `tree-kentucky-coffeetree` in `requires` before `ctx.get` will return the service.

None of the items below exists yet, and only spring-bloom-sequence has a spec. These lines are offers to them, not working connections.

- **fallen-branches-and-tree-litter** uses `podRelease` for pods on the ground. Until it exists, fallen pods vanish.
- **winter-trees**, **squirrels-and-chipmunks** and **songbirds** use the framework's sockets on limbs and shoots.
- **young-planted-trees** uses `sizeFor` for stakes and guards. This item has many trees for it, since 704 recorded diameters are 10 cm or less.
- **spring-bloom-sequence** may take over the flower and spring leaf channels. This item then supplies shapes and colours only.

### Existing code to keep

Delete nothing. Keep the map tuples, `src/canopy.ts`, `src/trees.ts`, the phenology catalogue and all other trees. Bound trees leave the old generator through the framework.

### Test control

Milestone 1 adds `registerCapture('tree-kentucky-coffeetree', adapter)`, only when `'__take' in window`. It also adds one getter line, `coffeetreeQA`, beside `phenologyQA` in `src/main.ts`, for loopback pages only. The capture adapter's `prepare` stores its settings until trees and dates arrive. Its `ready(name)` accepts `ready`, meaning that the named trees are drawn, and throws for any other name.

| Function of `walk.coffeetreeQA` | Milestone | Effect |
|---|---|---|
| `bind(row, {id, form, diameter, height, species, status})` | 1 | Temporary replacement. No height means the curve height. `status` is `standing` or `dead` |
| `variant(id, value)`, `observe(id)`, `restore()` | 1 | Set a variant, read one tree, undo every change |
| `cut(id, limb)` | 1 | Calls the framework's `cut`, from its milestone 2 |
| `fail(name)` | 1, 3 | Arms one failure for the next start: `mesh` or `texture`, and `calendar` from milestone 3 |
| `restart()`, `stop()`, `hold()` | 1 | Restart or stop this item only. `hold` keeps the next asset load back and returns its release function |
| `published(after)` | 1 | Resolves when a revision above `after` is drawn. It rejects after 10 seconds, which is chosen |
| `wood(on)` | 2 | Hides leaves, flowers and pods of this item |
| `at(instant)`, `sex(id, value)` | 3 | Set this item's season from an instant without moving the game clock, or force a sex |
| `podRelease(id, from, to)` | 4 | The service function |
| `timer(clock)` | 5 | Times season updates with a supplied native clock |

An unknown row, ID, name or value throws and changes nothing. `at` samples phenology with its own `at(epoch)` and passes the same instant to fall-colour's test control when that item is installed. `observe` returns the revision, form, height, crown base, radius, N, complete and partial counts, bark blend, variant, sex, calendar key, level, triangles, collider radius, reports and the number of live registrations.

## Coverage

Only Waterloo status Existing and Kitchener status ACTIVE count. Waterloo has 858 + 140 = 998 and Kitchener has 482 + 218 = 700. The wishlist figures of about 1,000 and 700 agree. Espresso is recorded on 482 of 700 trees in Kitchener and on none in Waterloo. The wish that most trees are Espresso is therefore confirmed by records in Kitchener only.

Trees are young. Of the 799 recorded diameters, 551 + 82 + 166 = 799 come from Waterloo, Espresso and plain Kitchener rows. Then 704 are 10 cm or less, 83 are over 10 and up to 20 cm, and 12 are over 20 cm. Diameters are missing on 447 + 400 + 52 = 899 trees.

Waterloo has 579 street, 411 park, 6 facility and 2 cemetery trees. RIM Park has the most, with 49. In Kitchener 391 of the Espresso trees and 158 of the plain trees stand on boulevards. Rosenberg has 108, Forest Heights 65 and Laurentian West 52. Amand Drive is a good street test, with 21 plain trees from 6 to 15 cm.

Today's walkable ground holds 50 of these trees, all in Waterloo, 28 on streets and 22 in parks. Of these, 26 have a diameter. All but `w-10304210` share a position with a map row. The other 1,648 appear when their ground is installed, with no change to this item. The four that bear pods there are `w-10162674`, `w-10146601`, `w-10289526` and `w-10352016`.

Write `tools/things/tree-kentucky-coffeetree/coverage.mjs` to print these totals from the inventory's pinned release, the size rule for each row, the pod-bearing trees and any row with two forms or none.

## Art direction

**Outline.** The open form is broad and uneven, with leaves in flat layers and sky between them. The vase form is narrow at the base and widest near three quarters of its crown. In winter both show a few heavy limbs that end in blunt stubs. Each form must be recognisable as a black shape with no leaves.

**Distance.** From 2 m the viewer sees single leaflets, scars on the twigs, lifted bark scales and pod seams. From 30 m the crown looks feathery and the limbs stay visible. From the flight it is a loose blue-green crown, and in winter it is thinner than any maple.

**Surfaces.** Use the vegetation family of [material-library](material-library.md) with no metal and a leaf cutout of 0.43. Roughness is 0.68 for leaves, 0.80 for bark and 0.50 for ripe pods, chosen for a leathery shine. There is no text or marking. Wear is limited to lifted scales and a few torn leaflets.

Build two shapes, open and vase, each in variants A and B. Three levels make 2 × 2 × 3 = 12 level files. The framework chooses the variant. A tree bound to a map row keeps the seeded draw that `src/trees.ts` makes for it now, which gives 25 A and 24 B on the 49 map rows of today's ground. Only a tree with no map row uses the framework's hash of its ID and `variant`, with A below 0.5. The nearest level has these triangles at full size.

| Part | Count | Triangles |
|---|---|---|
| Trunk | 12 sides, 12 sections | 288 |
| Limbs | 10, with 8 sides and 4 sections | 640 |
| Side branches | 40, with 5 sides and 2 sections | 800 |
| Shoots | 80, with 4 sides and 2 sections | 1,280 |
| Fork collars and root flare | 10 × 16 and 200 | 360 |
| Leaves | 240 × 3, each a folded strip of 4 | 2,880 |
| Twig and flower cards | 240 × 4 | 960 |
| Pods | 40 × 2, each a closed shell of 12 | 960 |

The total is 8,168, under the framework's 8,192. The middle level has 640 for wood. It has 80 merged shoot sprays with 8 leaf and 4 twig triangles, which is 960, and 40 pod cards of 8, which is 320. The total is 1,920, under 2,048. The farthest level is 8. If all 50 trees on today's ground were drawn at the nearest level, one pass would hold 50 × 8,168 = 408,400 triangles.

- **Draw calls.** 2 for each model, level and pass. The upper limit is 4 × 3 × 2 = 24 for each pass, before any capacity split.
- **Textures.** One set of three 2,048 square maps in the framework's 16-cell layout. It costs 16.777296 MB in BC7 or ASTC, or 67.108860 MB uncompressed. The cells are whole leaf, opening leaf, underside, budded twig, male flower, female flower, young bark, scaly bark in two cells, root flare, cut wood, green pod, ripe pod, two merged sprays and one shared mask. A leaf 0.65 m long across 504 pixels gives 1.29 mm per pixel, so a leaflet is about 35 by 17 pixels.
- **Mips.** Keep the leaf cover at the 0.43 cutoff within 2 percentage points of full size down to the 8 pixel mip. Without this, distant crowns become thin or solid.
- **Download.** At most 6 MB for models and compressed maps, chosen as 0.5 MB for each of the 12 level files.
- **Processor time.** At most 0.5 ms for one daily season update of all loaded trees. This is chosen because it needs three calculations for each calendar key and one lookup for each tree.

The triangle counts are design budgets. The download, processor and draw limits are chosen, and nothing has been timed or built. Before milestone 1 is accepted, the builder must record the current draw calls, frame time and texture memory at Park and Pods on Ralph. Before milestone 5 the builder must record them with the framework's fallback trees.

Render each form beside the approved backed Arts Quad bench from the reference set. Until that set exists use `public/assets/campus-bench.glb` for scale and exposure, and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Open coffeetree in Waterloo Park",
    "goal": "Deliver the open form in two variants with few heavy limbs, stout twigs, whole divided leaves, scaly bark and the size knots, bound to the real Waterloo Park tree, with fallback, restart and test control."
  },
  {
    "title": "Espresso vase form and honest sizes",
    "goal": "Add the vase form for recorded Espresso trees, resolve every inventory name to one form, and give unmeasured trees a marked size from their map height or the measured quantiles."
  },
  {
    "title": "Late leaves, flowers, autumn and bare winter twigs",
    "goal": "Register the two calendar records, open bronze leaves in late May, show flowers after the leaves on mature trees, follow the shared autumn colour and leave a coarse bare crown in winter."
  },
  {
    "title": "Leathery pods that hang through winter",
    "goal": "Choose the seeded trees, grow and ripen their pods, hold them on bare wood until March, drop them by the end of April and report each release to the litter item."
  },
  {
    "title": "All 1,698 trees at every distance",
    "goal": "Bind every standing record in both cities, supply the middle and farthest levels with image parity from the ground and in flight, and meet the triangle, draw call, texture and time limits."
  }
]
```

## Acceptance checks

No check below has been run in the game. Expected numbers were worked out from the current code, the map file and the inventory rows read on 24 December 2026. Camera positions come from map data, and nobody has looked at these views yet. The four standing points were tested in Node with the current collision code. They are dry lawn, clear of buildings, trunks and other blocks, and a player sent there is not moved.

None of the checks can be run today, because the framework and this item do not exist. The capture harness, the calendar service, the map travel and the four places do exist. Each check needs the parts listed for its milestone under What exists.

### Shared setup

Use the capture setup of tree-framework: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, empty storage and reduced motion.

Milestone 1 writes the driver `tools/things/tree-kentucky-coffeetree/check.mjs`, modelled on `tools/world/findings/spec-tree-framework/baseline.mjs`. A capture case cannot call a service, so the driver makes every change after readiness. For each take it copies the `quad` case from [capture-harness](capture-harness.md), with seed 17, and replaces these fields.

- `pose`: the player position below as [x, z, yaw, pitch].
- `when`: the stated date and Toronto time with its offset, such as `2026-07-16T13:00:00-04:00`. Winter dates use `-05:00`.
- `sky`: Clear. `inputs`: empty, because `quad` holds keys. `ticks`: enough for the last step at 60 ticks each second.
- `cameras`: `player` and the fixed cameras of that check.
- `fixtures`: `game-clock` with the same instant, `environment-state` with sky Clear and wind [0,0] m/s, and `seasonal-phenology` {march 0, september 0}. From milestone 3, if fall-colour is installed, force its offset to 0 on the named trees.
- `wait`: the four standard gates, `environment-state/published`, `tree-framework/ready` and `tree-kentucky-coffeetree/ready`.

A case has one date. Use a separate take for each date in checks 7, 8, 10, 14 and 15. In checks 9 and 12, where one take changes date, use `at(instant)`. After each change await `published(after)` with the revision before the change, then one draw. Times are seconds after readiness.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field.

- **Park.** The player stands on the grass at (320.52, 673.71), ground −0.468, yaw 0, pitch −0.15. `w-10305309`, map row 1513, stands 10 m ahead at (320.52, 663.71), ground −0.196. It is 16 cm with a map height of 7.67 m, male, variant A. Park Wide looks from (320.52, 26, 690) with yaw 0 and pitch 0.65.
- **Bark.** A camera at (320.52, 1.104, 664.91), yaw 0, pitch 0. It is 1.2 m south of that trunk and level with its ring, since −0.196 + 1.3 = 1.104.
- **Pods.** The player stands at (651.33, 208.91), ground −2.436, yaw 0, pitch −0.20. `w-10352016`, map row 2742, stands 10 m ahead at (651.33, 198.91), ground −2.363. It has no diameter, a map height of 9.04 m, is female and is variant A. Pods Wide looks from (651.33, 22, 228) with yaw 0 and pitch 0.60. Two neighbours may cover part of the player view: row 1696 at (646.83, 209.62) and row 2012 at (657.08, 206.13), whose crowns can reach the line to the tree. Row 2694 at (653.33, 194.92) stands behind it. Pods Wide passes above the first two.
- **Pods Close.** A camera 1.5 m south of one active pod or flower socket of `w-10352016`, at the socket's height, yaw 0, pitch 0. The driver reads the socket from the framework, picks the most southern one and records the camera. Take it in a second case once the socket is known.
- **Grove.** The player stands at (1093.50, 350.00), ground −4.317, yaw 0, pitch 0. Saplings of 5 cm and 3.846 m stand ahead at map rows 2873 (1093.50, 336.53), 2857 (1088.70, 333.70) and 2871 (1097.93, 345.74). They are `w-10376821`, `w-10376822` and `w-10376820`, with variants B, A and A. Grove Wide looks from (1093.50, 14, 372) with yaw 0 and pitch 0.50.

Measure colours before lighting, and require each sRGB channel within 3 codes. Sizes must agree within 0.001 m.

### Checks

1. **Milestone 1, player view.** At Park on 16 July 2026 at 13:00, capture Park and Bark at 0 s. Expect height 7.67 m, radius 3.2909 m and N = 216. The curve gives height 8.3182 m and base 1.9091 m, so the drawn base is 1.9091 × 7.67/8.3182 = 1.7603 m. The ring is 0.16 m wide with bark blend 0.3636. Limbs leave the trunk one at a time. Each leaf is 0.65 m long with leaflets of 45 by 22 mm in pairs on side stalks, and no card edge shows. Sky is visible through the crown. Leaves are #668a5c in front.

2. **Milestone 1, wide view and sizes.** From Park Wide on the same date, bind row 1513 as open with no height at 3, 8, 14, 25 and 41 cm at 1, 2, 3, 4 and 5 s, and capture Park and Park Wide each time. Expect heights 3.0, 4.7, 7.5, 12.0 and 14.5 m, radii 0.60, 1.70, 3.00, 4.60 and 5.90 m, and N = 9, 60, 126, 216 and 240. The bark blend at the ring is 0, 0, 0.2727, 0.7727 and 1. A leaf keeps its size in all five. Restore at 6 s and expect the image from 0 s.

3. **Milestone 1, edge case.** This check needs the framework's milestone 2 for `cut`. At Park on 16 July 2026 at 13:00, cut limb 0 at 0 s. Expect 192 clusters and no moved limb. At 1 s call `restore()`, then bind the row with diameter −1. Expect one error and an unchanged tree with N = 216. At 2 s call `fail('mesh')` and `restart()`. Expect the framework's spreading tree at the same root, collider radius 0.2243 m, the report `coffeetree: fallback` once, a walking player and every other feature still running. At 3 s call `hold()` and `restart()`, then `stop()` before publication, then `restart()`, and last release the held load. Expect `observe` to show one live registration, the real mesh and one tree. Capture Park and Park Wide at each step.

4. **Milestone 2, player view.** At Park on 16 July 2026 at 13:00, bind row 1513 at 25 cm with no height as open at 0 s and as vase at 1 s. Expect radii 4.60 and 3.50 m and bases 2.40 and 2.60 m at the same height of 12.0 m. The vase is narrow at the bottom and widest near three quarters of its crown. The leaves are the same size. For the vase, bind with species `Gymnocladus dioicus 'Espresso'`. `describe` gives cultivar `espresso`, sex male for the vase and `unknown` for the real Waterloo tree after a restore.

5. **Milestone 2, wide view.** At Grove on 16 July 2026 at 13:00, capture Grove and Grove Wide. Rows 2873, 2857 and 2871 have height 3.846 m, base 1.44 × 3.846/3.68 = 1.5050 m, radius 1.04 m and N = 60. Their bark is fully smooth. They read as thin saplings with a few very large leaves, not as small copies of the park tree. Each collider radius is the present minimum of 0.085 m. Call `wood(true)` to hide the leaves and expect separate thick shoots.

6. **Milestone 2, edge case.** Capture Park before and after these detached tests, and expect no changed pixel. `w-10352016` with H = 9.04 gives d = (9.04 − 2.36)/0.332 = 20.1205 cm. A record with no height and u = 0.5 gives 10 cm as open and 5 cm as Espresso. With u = 0.925 they give 17 + 3.5 × 0.5 = 18.75 cm and 7.5 cm. `w-10304210` stays 2 cm and 3.0 m tall and does not take the height of row 957. Both spellings of the Latin name give the open form. The ten conflicting rows give no form here. Nine get a maple key from `identify`. `Abies var` gets `kentucky-coffeetree` with `conflict: true` and must be rejected for that reason. A duplicate alias fails and changes nothing.

7. **Milestone 3, player view through the year.** At Park, use `w-10305309` at noon on these dates in 2026.

   | Date | Expected |
   |---|---|
   | 16 January | 0 leaf clusters, 216 twig cards with blunt ends and no end buds |
   | 12 May | G = 0, still bare |
   | 20 May | 75 clusters, blades at 0.6087 of full size, #85805c |
   | 5 June | 216 clusters, no bronze, no flowers because the tree is 16 cm |
   | 8 October | K = 0.5, 216 clusters |
   | 2 November | D = 0.5, 108 clusters |
   | 20 November | 0 clusters |

   Autumn colour is the value that fall-colour publishes. Without that item the tree is #aeb04a on 8 October and #dab83a on 2 November.

8. **Milestone 3, wide view and flowers.** From Pods Wide with the player at Pods, set noon on 28 May, 5 June, 10 June and 15 June 2026. Expect 150, 216, 216 and 216 leaf clusters and 0, 72, 36 and 0 flower clusters on `w-10352016`. On 28 May 0.6957 × 216 = 150.26, so the 151st cluster is partly grown. On 5 June also capture Pods Close at an active flower socket. The flowers are upright, greenish white and 0.22 m long. Call `sex(id, 'male')` and expect 0.09 m. From the wide camera the crown stays green, not white.

9. **Milestone 3, edge case.** Use a case dated 16 January 2026 at 12:00 with cameras at Park and Park Wide. Call `at` for noon on 16 January, 5 June and 16 January at 0, 1 and 2 s. The first and last images are equal. The light stays that of January, since `at` does not move the game clock. Then call `setDepartures(-2, 0)` on `walk.phenologyQA`, which gives a spring shift of +4 days. On `w-10352016` G = 0 at noon on 16 May. Its flower value is 0 at noon on 1 June and 0.0052 at 13:00. Phenology's seed counter for it reaches 1 at noon on 4 May. Call `setDepartures(0, 0)` to remove the shift. Capture noon on 5 June, call `fail('calendar')` and `restart()`, and call `at` for noon on 5 June again. Expect the same leaves as before, no flowers on `w-10352016`, the report `coffeetree: base calendar` once and a running game.

10. **Milestone 4, player view.** At Pods with the unchanged tree, expect d = 20.1205 cm, height 9.04 m, radius 3.8903 m, N = 216 and M = 18. Capture at noon on each date.

    | Date in 2026 | Pod clusters | Look |
    |---|---|---|
    | 16 January | 18 | full size, #4a2c25, on bare wood |
    | 20 March | 18 | the same |
    | 10 April | floor(18 × 20/41) = 8 | the same |
    | 30 April | 0 | |
    | 16 July | 18 | 31/61 = 0.5082 of full size, #8f9a58 |
    | 23 September | 18 | full size, #737444 |
    | 15 October | 18 | full size, #4a2c25 |

    On 16 January and 23 September also capture Pods Close, because neighbours may cover part of the player view. Each cluster is two thick flat pods on a short stalk. They look solid from the side, not like paper.

11. **Milestone 4, wide view.** From Pods Wide on 16 January 2026 at 12:00, only `w-10352016` shows coffeetree pods. They are visible as dark marks on the bare crown. Take Park on the same date and expect none on `w-10305309`, which is male and 16 cm.

12. **Milestone 4, edge case.** Use a case at Pods dated 16 January 2026 at 12:00. Call `at` for 31 December 2026 at 23:59 and for 1 January 2027 at 00:01, both `-05:00`, and expect the same 18 clusters, although phenology's own seed counter changes from 1 to 0. Ask `podRelease` from noon on 20 March to noon on 30 April and expect 18. Split the request at 10 April and expect 10 + 8 = 18. Bind the row as Espresso, as a female at 19.9 cm and with status `dead`, and expect 0 pods each time. Bind a female at 31 cm and expect 40 clusters. That size is 6/16 of the way from 25 to 41 cm, so the tenth limb is drawn, N = 240 and p = 1. Call `restore()` and return to 16 January. Cut a limb of the real tree. N becomes 192 and M becomes floor(0.5060 × 32) = 16, and the cut limb keeps no floating pods. Capture Pods and Pods Wide after the cut.

13. **Milestone 5, player view and totals.** Run `node tools/things/tree-kentucky-coffeetree/coverage.mjs`. Expect 998 + 700 = 1,698 trees, 1,216 open and 482 vase. Expect 799, 24 and 875 trees under size rules 1, 2 and 3, 595 females among the unnamed trees and 20 trees with pods. If the pinned inventory is newer, print its counts and explain each difference by ID. On today's ground expect 50 rows. Then capture Park, Pods and Grove on 16 July 2026 at 13:00 with real bindings. First repeat the captures of checks 1 and 5 with the test table on the same build, and expect equal images. Images kept from milestones 1 and 2 are not a valid reference, because the framework, inventory and fall-colour may have changed since.

14. **Milestone 5, wide view and reduced against full detail.** At Park on 16 July 2026 at 13:00, start the existing map travel to Pods and record every presented camera matrix. Reduced motion makes this travel instant. So first restore the page's native timers and call `page.emulateMedia({reducedMotion: 'no-preference'})`, then call `walk.travel(-1, {x: 651.33, z: 208.91, yaw: 0, pitch: -.20, label: 'Pods'})`. The distance is sqrt(330.81² + 464.80²) = 570.50 m and the peak is 370 + 0.16 × 570.50 = 461.28 m. Render each matrix, Park Wide, Pods Wide and Grove Wide twice from one frozen state, once automatically and once in forced full detail. Require no changed coverage or alpha and at most 1 of 255 difference in each sRGB channel at every pixel, with no alignment, masking or averaging. At least one frame must use the middle level and one the farthest level of this item. Repeat on 16 January and 2 November at 12:00. Pods must not vanish from the crown when the level changes. Keep the finer level wherever a reduced one fails.

15. **Milestone 5, performance.** At Pods on 16 July and on 16 January 2026, use the timing method of tree-framework check 7. Save the native `performance.now` before the harness replaces it, and pass it to `timer`. Time `walk.render` through one pixel read at (480,270), skip 5 draws, sort the next 30 and take samples 15 and 29. Alternate three runs with this species registered and three with the framework's fallback trees on the same rows. The middle result of each set may be at most 10 percent slower, the framework's allowance. No tree exceeds 8,168, 1,920 or 8 triangles at its level in a pass. This item uses at most 24 draw calls in a pass, one texture set and 0.5 ms for a season update.

16. **Milestone 5, edge case.** Keep the player at Park and capture Park and Park Wide before and after. Release and reload the page holding `w-10305309` ten times. Expect one tree, one collider, the same variant and no growth in textures. Load all pages in key order and in reverse and expect the same IDs with no duplicate. Replay the first four Amand Drive rows by TREEID, 10045275, 10045276, 10045277 and 10045284, on row 1513 one after another with diameters 8, 9, 8 and 11 cm and no height. Expect heights 4.7, 5.1667, 4.7 and 6.1 m and N = 60, 126, 60 and 126. Change one record's inventory key to honey locust and expect this item to release it with nothing left behind.

## Out of scope

- **tree-framework** owns wind, breakage, detail selection, collision and shared templates.
- **city-tree-inventory** owns positions, names, status, conflicting rows and near-duplicate trees.
- **seasonal-phenology** owns the yearly shift and all existing dates. **fall-colour** owns autumn colour and leaf fall.
- **fallen-branches-and-tree-litter** and **fallen-leaves** own pods, leaf stalks and leaflets after they leave the tree.
- **young-planted-trees** owns stakes, watering bags and guards. **tree-pruning-and-utility-clearance** owns cuts near wires.
- **winter-trees** owns snow and ice on branches.
- **private-and-woodlot-trees** owns coffeetrees that are not in the two city inventories.
- Roasting or eating the seeds, scent, root suckers and planting new trees are not included.
