# Red, Freeman, columnar and soft maples

## Summary

This item gives 8,943 standing city trees their own shape, bark, flowers, keys and leaves. They are 4,158 trees in Waterloo and 4,785 in Kitchener. In April the bare crowns carry a red haze of flowers before any leaf opens. In summer the leaves show a pale back in the wind, and in October the red maples turn crimson. Most of these trees are young, so the usual sight is a slim smooth grey stem beside a newer street. The largest old stems have ridged bark at the foot and smooth bark on the limbs above.

## References

All pages and data were read on 24 December 2026. No footage is used, because this item has no timed player action.

### Counts and sizes

- [Waterloo Street Trees layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0?f=json), last edited 16 September 2026 UTC. Take species, status, position and DBH_CM.
- [Kitchener Trees layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0?f=json), last edited 9 December 2026 UTC. Take the same facts. MAP_DBH_CM is a mapping field and is not a survey measurement.
- [US Forest Service Urban Tree Database](https://doi.org/10.2737/RDS-2016-0005), McPherson and others, 2016. It has 302 measured red maples in seven cities. I took medians of height, crown base and crown width by trunk diameter after leaving out Charleston, Charlotte and Orlando, which are much warmer than Waterloo. It has no Freeman maples.

### Look and season

- [USDA Silvics of North America, red maple](https://dendro.cnre.vt.edu/dendrology/USDAFSSilvics/1.pdf). Flowers open several weeks before the buds break into leaf. They are red or rarely yellowish. Trees can be all male, all female or mixed. Keys ripen before the leaves are fully grown and fall for one to two weeks. Trees 5 to 20 cm across already bear seed.
- [US Forest Service FEIS, red maple](https://research.fs.usda.gov/feis/species-reviews/acerub). Young bark is smooth and grey, and becomes darker with narrow ridges. A key is 1.9 cm long and red, pink or yellow.
- [NC State Extension, red maple](https://plants.ces.ncsu.edu/plants/acer-rubrum/). Leaves have three to five lobes and red stalks of 2 to 4 inches. Flowers are under 1 inch and hang in clusters. Old bark forms vertical ridges and plates.
- [Wikipedia, Acer rubrum](https://en.wikipedia.org/wiki/Acer_rubrum). Leaves on a grown tree are usually 9 to 11 cm. Key wings are 15 to 25 mm long and spread at 50 to 60 degrees. Flower stalks are 1 to 5 cm.
- [PlantWatch, red maple](https://www.naturewatch.ca/plantwatch/red-maple/). Canadian trees flower in March and April before the leaves. Male flowers are red in dense short clusters, and leaves are bright red in autumn.
- [University of Florida, 'Armstrong'](https://ask.ifas.ufl.edu/publication/ST042/pdf), 1993. It is a narrow column 50 to 60 feet tall and 15 to 25 feet wide, with silver-grey bark. Wood specific gravity is 0.54.
- [Leafy Place, Autumn Blaze](https://leafyplace.com/autumn-blaze-maple/). Leaves are 7.5 to 15 cm with five deep lobes and open reddish. Flowers and fruit are rare. A grown tree is 15 to 18 m tall and about 12 m wide.
- [Wikipedia, Freeman maple](https://en.wikipedia.org/wiki/Acer_%C3%97_freemanii). It is a cross of red and silver maple, and its cultivars are usually infertile.

The game sources are [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [fall-colour](fall-colour.md) and the current code in `src/canopy.ts` and `src/things/seasonal-phenology/`.

## Player experience

In early April you walk through Waterloo Park. Most trees are bare. Two maples beside the path have a red haze over the twigs. Up close it is made of small hanging tufts, with no leaves among them. A week later the tufts are gone. By the middle of May small folded leaves with a bronze tint have opened, and some trees also hang bunches of red keys. Other trees have none.

In summer you stand under the larger tree. The foot of the trunk is dark and ridged. Follow the trunk up and the bark becomes smooth and pale grey. Limbs leave the trunk in facing pairs. Wind lifts the leaves and shows whitish backs.

Behind the recreation complex five slim columns stand close together. Their branches rise steeply and stay narrow. On a newer Kitchener street the Autumn Blaze trees are oval and evenly spaced, with stems no thicker than an arm. In October they are orange-red while the red maples are crimson.

Signs that it is wrong:

- The April crown is pink and solid, like a cherry in bloom.
- Flowers and grown leaves appear together.
- A 5 cm street tree has the ridged bark or the full crown of an old tree.
- Every maple bears keys, or Autumn Blaze does.
- Limbs alternate up the trunk instead of leaving in pairs.
- Columnar trees look like a wide tree that has been squeezed, with stretched leaves.
- A record that says only soft maple is shown to the player as a confirmed species.

## Behaviour and numbers

Lengths are metres, trunk diameters are centimetres at 1.3 m above the ground, and colours are sRGB. A value marked chosen has no direct source, and its reason is given beside it.

### Four forms

Every tree takes one of four forms from its inventory key. No tree changes form with the camera, the season or a reload.

| Form | Inventory records | Trees |
|---|---|---|
| Red, spreading | Waterloo Acer rubrum 3,132 and one row with a conflicting common name. Kitchener Acer rubrum 910, 'Red Sunset' 22, 'October Glory' 4 | 4,069 |
| Freeman, oval | Waterloo Acer x freemanii 701. Kitchener Autumn Blaze 1,598, unnamed Freeman 19 | 2,318 |
| Columnar | Waterloo Acer rubrum columnar 324. Kitchener Freeman 'Armstrong' 67, 'Bowhall' 13, red 'Armstrong' 2 | 406 |
| Soft maple | Kitchener Acer cf. saccharinum, Soft Maple | 2,150 |

The sum is 4,069 + 2,318 + 406 + 2,150 = 8,943.

A soft maple may be a red maple, a silver maple or their cross. Use the Freeman shape and leaf for it, because the cross lies between both parents and so gives the smallest likely error. That is a chosen rule. Keep the raw name, the key `acer-soft-maple` and the flag `certainty: 'group'` on the record. Any label or field guide must say "soft maple", never red, silver or Freeman.

### Size by trunk diameter

Give `registerSpecies` these knots. Each cell is height, crown base height and crown radius. Both crown radii are equal unless the placement supplies measured axes.

| Diameter | Red | Freeman and soft | Columnar |
|---|---|---|---|
| 3 | 3.0, 1.5, 0.75 | 3.2, 1.4, 0.70 | 3.4, 0.6, 0.40 |
| 8 | 5.0, 2.0, 1.70 | 5.6, 1.8, 1.50 | 6.0, 0.8, 0.80 |
| 14 | 6.5, 2.5, 2.45 | 7.4, 2.1, 2.20 | 8.0, 1.0, 1.15 |
| 23 | 10.5, 2.5, 3.60 | 10.8, 2.4, 3.30 | 11.2, 1.2, 1.60 |
| 35 | 13.0, 3.0, 5.00 | 13.6, 2.7, 4.50 | 14.0, 1.4, 2.10 |
| 46 | 14.5, 3.0, 6.40 | 15.2, 3.0, 5.30 | 15.5, 1.5, 2.50 |
| 65 | 17.5, 3.4, 7.00 | 17.0, 3.2, 6.00 | 17.0, 1.6, 3.00 |
| 90 | 21.0, 3.4, 8.20 | 18.0, 3.4, 6.60 | 18.0, 1.8, 3.50 |

The red column follows the Urban Tree Database medians, smoothed so that no dimension shrinks as the trunk grows. Those median heights are 3.0 m at 3.8 cm, 5.0 m at 7.3 cm, 6.5 m at 14 cm, 11 m at 22.4 cm, 13 m at 34.5 cm, 14.5 m at 45.9 cm, 17.5 m at 64.7 cm and 21 m at 88.4 cm. Median crown widths at the same diameters are 1.5, 3.3, 4.9, 7.1, 10, 12.8, 14.1 and 16.5 m. The Freeman and columnar columns are chosen so that a grown tree falls inside the published sizes. A Freeman of 65 cm is 17 m by 12 m, against 15 to 18 m by 12 m. A columnar tree of 65 cm is 17 m by 6 m, against 15 to 18 m by 4.6 to 7.6 m.

Interpolate between knots along diameter as the framework does. Clamp the lookup to 3 and 90 cm but draw the stem at its recorded diameter. In the live records 39 trees are under 3 cm and 16 are over 90 cm. The largest is 156 cm and is a soft maple, so its stem radius is 0.78 m and its crown stays at the 90 cm row. A diameter is missing on 3,606 trees. Those use the inventory's marked estimate of 13.975904 cm and 7 m.

A measured or mapped height replaces the curve height and scales the crown base with it. It does not change the crown radius. For example, red maple `w-10305077` has 55 cm and map height 14.82 m. The curve gives 15.9211 m, base 3.1895 m and radius 6.6842 m. The drawn base is 3.1895 x 14.82/15.9211 = 2.9689 m. Its radius is inside the map limit of 8.15 x 0.1 x 0.897 x 14.82 = 10.8342 m.

### Branches in pairs

Maple buds sit opposite each other, so use pairs in place of the framework's spiral. The full tree has these parts, chosen to fit the framework's triangle limit.

- 8 pairs of main limbs make 16 limbs. Pair i, counted from 0 at the bottom, starts at (i + 0.5)/8 of the crown height. The first and last start at 1/16 and 15/16.
- Each pair is turned 90 degrees from the pair below, plus a fixed offset between -8 and 8 degrees from the tree ID. Variant B adds 23 degrees to the whole crown.
- Each limb has 2 facing pairs of side branches at 55 and 90 percent of its length, making 4.
- Each side branch ends in 1 facing pair of shoots, and each shoot carries 2 leaf clusters.

This gives 16 x 4 x 2 x 2 = 256 clusters. One main limb carries 4 x 2 x 2 = 16.

Limbs leave the trunk at these angles in degrees from vertical, interpolated from the lowest pair to the highest. They are chosen to give a rounded, an oval and a narrow outline.

| Form | Lowest pair | Highest pair | Crown radius multipliers at 0, 0.25, 0.5, 0.75 and 1 of crown height |
|---|---|---|---|
| Red | 60 | 35 | 0.55, 0.95, 1, 0.75, 0 |
| Freeman and soft | 48 | 28 | 0.40, 0.85, 1, 0.80, 0 |
| Columnar | 25 | 15 | 0.70, 0.95, 1, 0.85, 0 |

A limb tip rises by its horizontal reach divided by the tangent of its angle, up to 0.97 of tree height. At 60, 35 and 15 degrees the rise is 0.577, 1.428 and 3.732 times the reach. When the height limit applies, shorten the reach and keep the angle.

Young trees have fewer limbs. Pairs 0, 3 and 6 exist from 3 cm. Pairs 1 and 5 grow from zero length at 3 cm to full length at 8 cm. Pair 4 grows from 8 to 14 cm, pair 2 from 14 to 23 cm and pair 7 from 23 to 35 cm. Draw a growing pair and its clusters once its limb is at least 0.10 m long, which is one leaf length. The cluster count N is therefore 96 at 3 cm, 160 at 8 cm, 192 at 14 cm, 224 at 23 cm and 256 from 35 cm. Between knots the next pair is counted as soon as it passes 0.10 m. A 10 cm columnar tree has pair 4 a third grown, so N = 192.

### Bark and twigs

Use smooth pale grey #9b9890 on young wood and ridged dark grey #5f5a54 on old wood. Blend them by the diameter of the stem or limb at that point, not by the diameter of the whole tree. The ridged share is clamp((d - 20)/30, 0, 1). At 20 cm and below it is 0, at 35 cm it is 0.5 and at 50 cm and above it is 1. The limits are chosen. References call young bark smooth but give no diameter, and 4,254 of the 5,337 recorded diameters are 20 cm or less, which are mostly recent plantings.

The framework tapers a trunk from its full diameter at 1.3 m to 0.06 of it at the top. On `w-10305077` the trunk is 50 cm wide at 1.3 + 13.52 x (5/55)/0.94 = 2.6075 m, 35 cm at 6.5302 m and 20 cm at 10.4528 m. So the foot is fully ridged, the middle is mixed and the top is smooth. Ridges run along the trunk, 12 to 30 mm apart and at most 8 mm deep, all chosen for reading at arm's length. A 14 cm tree has no ridges.

Twigs are red-brown #7a3b34 and winter buds are dark red #8a2b2b, following the sourced red twigs and buds.

### Leaves

| Leaf | Blade length and width | Lobes | Front | Back |
|---|---|---|---|---|
| Red and red columnar | 0.10 by 0.10 | 3 main, 2 small | #6f9152 | #a9b8a0 |
| Freeman, Freeman 'Armstrong' and soft | 0.11 by 0.11 | 5 deep | #6d934c | #b4c0ae |

Sizes sit inside the sourced ranges of 9 to 11 cm and 7.5 to 15 cm. Colours are chosen near the framework's #759856, with paler backs to give the flash seen in wind. Supply the back colour directly and do not multiply it again by the framework's 1.18. Leaf stalks are #a84a3c and 0.07 m long. Leaves sit in facing pairs on the shoot.

Leaf size does not change with tree size. Wind uses the framework's default weights and leaf flutter.

### Calendar

All dates come from `seasonal-phenology`, for a year with no temperature shift. This item adds two records and changes none. Phenology puts the owner before every registered key, so the two new keys are read as `tree-red-and-freeman-maple/freeman-early-keys` and `tree-red-and-freeman-maple/soft-maple-group`. The table shows the short names. `plant('freeman-early-keys')` without the owner throws.

| Trees | Calendar key | Flowers start, peak and end | Leaves open and full | Key window start, peak and end |
|---|---|---|---|---|
| Red and its cultivars | the existing `red-maple` keys | 5, 12, 19 April | 24 April, 4 June | 26 May, 2 June, 9 June |
| Autumn Blaze | the existing `autumn-blaze` | 5, 12, 19 April | 24 April, 4 June | none, sterile |
| Other Freeman | new `freeman-early-keys`, base `freeman-maple` | 5, 12, 19 April | 24 April, 4 June | 26 May, 2 June, 9 June |
| Soft maple | new `soft-maple-group`, base `soft-maple` | 1, 8, 15 April | 22 April, 4 June | 26 May, 2 June, 9 June |

The new Freeman record is needed because the existing one has no key date and inherits 15 October, although both parents drop keys in early June. The new soft maple record is needed because the existing one inherits hidden flowers on 20 May, after the leaves open. Its flower peak of 8 April is chosen between silver maple on 5 April and red maple on 12 April. Its leaf date of 22 April is chosen between 20 and 24 April. Its autumn dates are unchanged, so [fall-colour](fall-colour.md) is not affected.

### Flowers

The phenology flower value rises from 0 to 1 at the peak and returns to 0. Multiply it by a share for the tree. The share is 1 for red maple, 0.7 for soft maple, 0.5 for unnamed Freeman and Freeman 'Armstrong' and 0.1 for Autumn Blaze. The shares are chosen, because sources call Autumn Blaze flowers rare without a number. Show floor(share x value x N) clusters. At noon on 12 April a 55 cm red maple shows 256, and an Autumn Blaze of the same size shows floor(25.6) = 25. At noon on 8 April the value is 3/7 = 0.4286 and the red maple shows floor(109.71) = 109. On 5 and 19 April it shows 0.

Each flower cluster is a twig with 4 to 7 tufts. A tuft is 0.022 m across. Stalks are 0.010 to 0.015 m on male trees and 0.02 to 0.04 m on female trees. Male flowers are #b3342f with yellow anthers #d8b04a, and female flowers are #8f2430. One tree in 20 has yellowish flowers #c2a04a, chosen to show the rare yellowish form. At least 60 percent of a flower card stays empty, chosen so that sky shows through and the crown never looks solid.

### Male and female trees

Draw a tree as female when the material hash of its ID and the word `sex`, divided by 4294967296, is below 0.5. Half is chosen, because no source read gives a ratio. Mixed trees count as female, since both can bear keys. A named cultivar is a clone, so use its cultivar key in place of the tree ID and all its trees match. Pass male trees to phenology with `sex: 'male'`, which gives no keys. Pass Autumn Blaze with `fertility: 'sterile'`. Pass a tree under 5 cm as `juvenile`, which gives flowers but no keys. The limit of 5 cm is the smallest seed-bearing size in the Silvics source.

### Keys

Phenology's own `release` value cannot be used as the number of keys on the tree. It is 0 until the window starts, 1 at the peak and 0 at the end, so it describes falling and not growing. Compute the key value here from the record's dates, and show none when phenology's `seedAvailable` is false. The value is ramp(flower end, key window start) x (1 - share already fallen). Keys fall evenly from the window's peak to its end. For a female red maple the value is 0 on 19 April, 26/37 = 0.7027 on 15 May, 1 from 26 May to 2 June, 4/7 = 0.5714 on 5 June and 0 from 9 June, all at noon. Show floor(value x N) bunches, giving 179 on 15 May and 146 on 5 June for N = 256.

A bunch has 6 to 10 paired keys. Each wing is 0.019 m long, the pair spreads at 55 degrees, and stalks are 0.03 to 0.05 m. Colour runs from #a8433a at the wing edge to #c58a5a.

### Opening leaves, autumn and winter

Leaf coverage is the phenology cover value. Blades grow from 0.4 to full size as 0.4 + 0.6G, where G is leaf growth from 0 to 1. Their bronze share is clamp(1 - G/0.6, 0, 1) of #8f5a3c. At G = 0, 0.3 and 0.6 it is 1, 0.5 and 0. These are chosen from the sourced reddish opening leaf. At noon on 15 May a red maple has G = 21/41 = 0.5122, 131 leaf clusters, blades at 0.7073 of full size and a bronze share of 0.1463.

[fall-colour](fall-colour.md) has a spec but no code yet. Once built it decides autumn colour and leaf fall, and publishes leaf coverage from 1 September 00:00 to 1 January 00:00 Toronto time. This item publishes leaf coverage for the rest of the year only. Until fall-colour is installed, this item publishes the phenology cover value all year, which gives the same counts. Do not call its `registerPalette`. Its table already gives crimson #a81c22 to 70 percent of red maples and to all red cultivars, and orange-red #c8351f to all Autumn Blaze. Freeman 'Armstrong' is orange to yellow, as sources describe. Soft maples use the silver maple palette, mostly yellow, which agrees with Kitchener's Latin entry. At noon on 15 October red, Autumn Blaze and other Freeman trees have leaf fall 5/21 = 0.2381, so floor(256 x 16/21) = 195 clusters remain. A soft maple still has 256.

In winter no leaves, flowers or keys remain. The twigs and buds stay drawn. The winter-trees item owns snow on them.

## States and edge cases

- **Bare, flowering, setting keys, opening, full, turning, bare.** Compute each channel from the date and never from the previous frame. A date jump, a pause or running time backwards gives the same tree as arriving normally.
- **Flowers and leaves never overlap.** Red maple flowers end on 19 April and leaves start on 24 April. Both use the same spring shift, so the gap of 5 days holds in every year. The gap for soft maple is 7 days.
- **Cut or broken limb.** Its flowers, keys, leaves and twigs go together. Cutting one main limb of a full tree leaves 256 - 16 = 240 clusters. Counts then use N = 240, and the remaining limbs keep their identity.
- **Dead but standing.** Show wood only, with the bark for its size. Removed trees, stumps, pegs and planned trees show nothing.
- **Bad and missing sizes.** Null or zero diameter is missing. A negative or non-finite diameter fails before publication and the previous tree stays.
- **Conflicting names.** Waterloo's one Acer rubrum row called "Maple, norway columnar" stays a red maple of the red form. The one Acer platanoides columnar row called "Maple, red" stays a Norway maple and is not in this item.
- **Very small tree.** At 3 cm the stem is 0.03 m wide at the ring, has 3 limb pairs and still uses full-size leaves.
- **Trees near paths and buildings.** The framework trims the crown to the mapped limits. Shorten outer shoots and keep the pairs. Never widen a columnar crown to fill a mapped limit.
- **Missing asset.** An error that escapes this item's `setup` stops every feature and the map, because the feature host rolls back all of them. So load and check the files inside a `try` before calling `registerSpecies`. If a form fails, register that form with the framework's own template, spreading broadleaf for red, Freeman and soft and upright broadleaf for columnar, and keep this item's knots. Name the template in the profile. The map marks all five columnar trees as kind 0, so choosing by map kind would give a spreading tree. Position, diameter and collider stay the same. Report `red maple: fallback` once with the form name.
- **Missing calendar record.** `register` throws on a duplicate key or an unknown base. Catch it inside `setup`. Then use `freeman-maple` with keys hidden, and `red-maple` spring dates for soft maple. Report `red maple: base calendar` once.
- **Restart.** The host can only stop and start all features together. Keep a generation inside this item's service, so the test control can replace this item alone. A new generation removes the old species registration, both calendar records and all published channels before adding new ones. Discard a late load from an older generation. `walk.things.stop()` followed by `walk.things.restart()` restarts everything and must also leave one registration.
- **Save and reload.** Nothing is saved. Form, variant, sex and offsets come from the stable ID. The damage owner saves damage.

## Interfaces

Put code in `src/things/tree-red-and-freeman-maple/`, Blender scripts and the coverage script in `tools/things/tree-red-and-freeman-maple/` and exports in `public/assets/things/tree-red-and-freeman-maple/`. Register once through `thing.ts`, which the build finds by itself.

### What exists today

On 24 December 2026 the code has `seasonal-phenology`, `game-clock`, `environment-state`, `capture-harness`, `material-library`, `level-of-detail` and `asset-pipeline`. It does not have tree-framework, city-tree-inventory or fall-colour. Those are specs only, so `registerSpecies`, `setSeason`, `standing` and `walk.treeQA` do not exist yet. Today the class `Woods` in `src/trees.ts` draws every map tree from three shared shapes, by map kind, and gives 4.8 percent of broadleaf trees an autumn colour at random. This item cannot start before the framework's milestone 1.

| This item's milestone | Needs first |
|---|---|
| 1 | tree-framework milestone 1 for the models, and its milestone 2 for `setSeason`, cutting, delay and restart |
| 2 | the same. The inventory is not needed, because checks bind rows by hand |
| 3 | the same, and seasonal-phenology, which is built. The colours of 15 October need fall-colour milestone 2 |
| 4 | tree-framework milestone 3 for reduced levels and trees in the flight |
| 5 | city-tree-inventory with both cities published |

List `tree-framework` and `seasonal-phenology` in `requires`. A missing required ID stops the whole game, and `ctx.get` throws for an ID that is not listed. So add `city-tree-inventory`, `fall-colour` and `spring-bloom-sequence` only when the catalogue contains them. The `requires` getter in `src/things/seasonal-phenology/thing.ts` shows how.

### What it uses

- **tree-framework.** Call `registerSpecies` for `acer-rubrum`, `acer-x-freemanii` and `acer-soft-maple`. The framework matches a cultivar, then a Latin name, then the map kind. It never looks at habit, so a habit override alone would give a wide tree. Give the first two species columnar cultivar overrides under the full names `acer rubrum 'armstrong'`, `acer rubrum 'bowhall'` and `acer x freemanii 'armstrong'`, since the short name Armstrong would be a duplicate alias. Add one override named `acer rubrum columnar` for Waterloo's 324 rows, which hold a habit and no cultivar. Bind those rows with that override name. Use `setSeason` with owner `tree-red-and-freeman-maple` for flowers, fruit and spring leaves. The framework spec names three other owners for that call, so its builder must also accept this one. Read a tree's current revision before every call, because an equal or older revision is rejected. Use the change receipts for damage and `sockets` for the test cameras. Set wood density to 540 kg per cubic metre, from specific gravity 0.54, so a 0.01 cubic metre limb is 5.4 kg.
- **city-tree-inventory.** Read `standing` rows by `speciesKey`, `cultivarKey` and habit, and release each handle. IDs are `w-<ASSET_ID>` and `k-<GLOBALID_1>`. Add no second table of names and no positions. If it is absent, bind only the check trees listed below from a small test table and leave other rows as they are.
- **seasonal-phenology.** Use `identify`, `plant`, `at`, `subscribe` and one `register` call with both new records. Call `register` before `subscribe`, because it sends a new snapshot to every subscriber at once. A record key must differ from its base, needs its own name and must have no aliases. I resolved both records with the existing `resolveRecords` function in Node, and it accepted them. `identify` takes no habit, but the Latin name `Acer rubrum columnar` already resolves to `columnar-red-maple`.
- **fall-colour.** Read autumn dates through its `calendarKey`, giving it the existing phenology key and not this item's new keys. Use this item's records for the spring channels only. If it is absent, publish the phenology colour value through the framework's `tint` channel. That channel is one number toward the framework's own autumn colour, so it cannot show crimson. Crimson, orange-red and yellow start when fall-colour is installed.
- **material-library and level-of-detail.** Use the `vegetation` finish through `registerFinish`, with the cutout and colours given here. The framework calls `registerPart` for each tree. Do not call it again, because a duplicate part throws.

### What it provides

`ctx.get('tree-red-and-freeman-maple')` returns these functions.

| Function | Result |
|---|---|
| `describe(id)` | Form, raw name, certainty, variant and sex, each marked recorded or inferred |
| `season(id, instant)` | Whole flower, key and leaf cluster counts |
| `keyRelease(id, from, to)` | Bunches released between two instants, with sockets and colour. It is 0 for male, sterile, juvenile, dead and removed trees |

- **airborne-seeds-and-petals** uses `keyRelease` for spinning keys, and **fallen-branches-and-tree-litter** uses it for keys on the ground.
- **spring-bloom-sequence** is not built. Its spec writes the blossom channel and never the leaf channel. The framework spec does not say which of two owners wins on one channel, so stop publishing blossom here when spring-bloom-sequence is installed. This item then supplies flower shapes, shares and colours, and still publishes keys and spring leaves. That spec counts 288 flower positions on the framework's broadleaf. These models have N, at most 256, so it must read the count from the tree.
- **winter-trees**, **squirrels-and-chipmunks** and **songbirds** use the framework's sockets on buds, keys and limbs.
- **tree-silver-maple** owns confirmed silver maples only. If a survey later identifies a soft maple, the inventory changes its key and this item releases it.

### Existing code to keep

Add one getter, `redMapleQA`, to the `walk` object in `src/main.ts`, beside `phenologyQA`. Delete nothing. Keep the map tuples, `src/canopy.ts`, `src/trees.ts`, the shared bark and leaf images and all other trees. Bound trees leave the old generator through the framework, not through a new branch in those files. Collision stays the framework's one trunk circle, and the walking and driving bodies both meet it. Leaves, flowers, keys and twigs have no collision. For `w-10305077` the existing collider radius is 0.326 x 1.329354 = 0.4334 m, and the drawn foot of 1.3 x 0.275 = 0.3575 m fits inside it.

## Coverage

The live layers give 4,158 trees in Waterloo, which is 3,132 + 701 + 324 + 1. They give 4,785 in Kitchener, which is 2,150 + 1,598 + 910 + 67 + 22 + 19 + 13 + 4 + 2. Only Waterloo status Existing and Kitchener status ACTIVE count. The wishlist figure of 4,850 for Kitchener is 65 higher than the active count, so use 4,785.

Trunks are small. The median recorded diameter is 8 cm for Waterloo red maple, 10 cm for Waterloo Freeman, 5 cm for Waterloo columnar, 8 cm for Autumn Blaze, 11 cm for Kitchener red maple and 14 cm for soft maple. Of the 5,337 recorded diameters, 4,254 are 20 cm or less, 943 are between 20 and 50 cm and 140 are 50 cm or more.

In Waterloo 3,426 of the 4,159 rows matched by name are street trees and 665 are park trees. That count includes the Norway maple row left out above. In Kitchener 2,921 of 4,785 are on boulevards and 1,278 in city parks. Eden Oak Trail is a good newer street, with 42 trees made of 36 Autumn Blaze, 5 red maples and 1 soft maple, from 5 to 18 cm.

Today's walkable ground holds 309 of these trees, 212 red, 80 Freeman and 17 columnar, all in Waterloo. Of these 295 share a position with a row already in the map. The other 14 need the inventory owner to reconcile them. Trees outside today's ground appear when their pages are installed, with no change to this item.

Write `tools/things/tree-red-and-freeman-maple/coverage.mjs` to print these totals by form, city and status from the inventory, and to list any row with two forms or none.

## Art direction

From 2 m the viewer sees separate flower tufts, red buds, leaf stalks and the change from ridged to smooth bark. From 30 m in April the crown is a thin red haze with dark limbs visible through it. From 30 m in summer the red form is round, the Freeman form is a neat oval and the columnar form is a tall slim spindle. From the flight these remain three different outlines. Today they would not, because the high part of a flight in `src/aerial.ts` draws a separate scene with one round crown for every map row. The framework's milestone 3 replaces those crowns.

Use the vegetation family of [material-library](material-library.md) with roughness 0.68, no metal, and a leaf cutout of 0.43. Bark has no gloss. Do not add glow to flowers or autumn leaves. Nothing has text or markings.

Build three shapes, red, Freeman and columnar, each with variants A and B. Soft maple reuses Freeman. That is 3 x 2 = 6 models at three levels, or 18 level files. The nearest level has these triangles at full size.

| Part | Count | Triangles |
|---|---|---|
| Trunk | 12 sides, 12 sections | 288 |
| Main limbs | 16, with 8 sides and 4 sections | 1,024 |
| Side branches | 64, with 5 sides and 2 sections | 1,280 |
| Shoots | 128, with 3 sides and 1 section | 768 |
| Fork collars and root flare | 16 x 16 and 200 | 456 |
| Twig cards, which also carry buds and flowers | 256 x 4 | 1,024 |
| Leaf clusters | 256 x 8 | 2,048 |
| Key bunches | 256 x 4 | 1,024 |

The total is 7,912, under the framework's 8,192. The middle level has 700 for wood and 64 merged sprays with 8 leaf, 4 twig and 4 key triangles each. That is 700 + 64 x 16 = 1,724, under 2,048. The farthest level is 8. If all 309 trees were drawn at the nearest level at once, one pass would hold 309 x 7,912 = 2,444,808 triangles.

- **Draw calls.** 2 for each model, level and pass. The upper limit is 6 x 3 x 2 = 36 for each pass, before any capacity split.
- **Textures.** One set of three 2,048 square maps for colour with cutout, normals and masks, using the framework's 16-cell layout. It costs 16.777296 MB in BC7 or ASTC, or 67.108860 MB uncompressed. Its cells are red leaf spray, Freeman leaf spray, opening leaves, budded twig, male flower twig, female flower twig, key bunch, young bark, ridged bark, root flare, cut wood, single leaf pair, three merged sprays for the middle level and one shared mask.
- **Download.** At most 8 MB for models and compressed maps together, chosen as less than 0.5 MB for each of the 18 levels.
- **Processor time.** At most 0.5 ms for one daily season update of all loaded trees, chosen because it needs one calculation per calendar key and one lookup per tree. It has not been timed. The builder must time it with all 309 of today's trees bound before treating it as a limit.

Render each form beside the approved backed Arts Quad bench from the reference set. Until that set exists use `public/assets/campus-bench.glb` for scale and exposure and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Red maples of every size in summer and winter",
    "goal": "Deliver the spreading red maple in two variants with paired limbs, size knots, smooth and ridged bark, lobed leaves and winter twigs, bound to the two large Waterloo Park trees, with the fallback, restart and test control."
  },
  {
    "title": "Freeman, columnar and soft maple forms",
    "goal": "Add the oval Freeman and narrow columnar shapes and leaves, resolve every inventory name to one form, keep soft maple marked as uncertain, and bind the columnar group behind the recreation complex."
  },
  {
    "title": "Red spring flowers, keys and opening leaves",
    "goal": "Register the two calendar records and show male and female flowers before the leaves, key bunches on seed-bearing trees, bronze opening leaves and the shared autumn colours, with key release for other items."
  },
  {
    "title": "Distant trees and the flight keep the same image",
    "goal": "Supply the middle and farthest levels in every season, prove image parity with full detail from the street and in flight, and meet the triangle, draw call, texture and time limits."
  },
  {
    "title": "All 8,943 trees in both cities",
    "goal": "Bind every standing red, Freeman, columnar and soft maple record from both cities, verify the totals and shares, and replay a newer Kitchener street from its real rows."
  }
]
```

## Acceptance checks

No check below has been run in the game. Expected numbers were worked out from the current code, the map file and the inventory rows read on 24 December 2026.

### Shared setup

Nothing in these checks can run until the framework milestone listed under Interfaces is built. The game clock, sky, wind and yearly shift controls below exist today.

Use the capture setup of tree-framework. That is headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, empty storage and an idle player with no held keys. Start from the `quad` case in [capture-harness](capture-harness.md) and replace its `pose`, `when`, `sky`, `wait`, `cameras`, `inputs` and `fixtures`. Set `seed` 17, `sky` Clear, no inputs, and `when` to the check's first Toronto time with its offset, such as `2026-04-12T12:00:00-04:00`. `when` must end in :00 seconds. Use these fixtures: `game-clock` {instant}, `environment-state` {global {sky Clear, wind [0,0]}} and `seasonal-phenology` {march 0, september 0}, so the yearly shift is 0. Add to `wait` the names `environment-state/published`, which exists today, `tree-framework/ready` and `tree-red-and-freeman-maple/ready`. A case takes at most 8 cameras.

One case holds one `when`. To change the date during a check, call `walk.clockQA.pin(Date.parse(time), 'Clear')`, then `walk.update(0, true)`. This exists today. It moves the game clock, the sun, environment-state and phenology together, and the yearly shift stays at 0. Replacing `Date.now` does not. Every date in the checks below is set this way. Do not use the separate date pin of fall-colour, because it leaves the other channels at the old date.

`wait` runs once at the start, so it cannot wait for later changes. Each control below therefore returns a promise that resolves after the change is published. Draw once after it resolves, then capture. Times are nominal seconds after readiness and set the order of the steps.

Milestone 1 adds `registerCapture('tree-red-and-freeman-maple', adapter)` and the loopback control `walk.redMapleQA`, present only with `?qa`. It has these functions, and an unknown name, row or ID throws.

- `bind(row, {id, key, diameter, height})` replaces one tree at the same root. A bind with no height uses the curve height. A key outside this item releases the tree to the framework.
- `variant(id, value)`, `sex(id, value)` and `flowerColour(id, value)` force those draws. `yaw(id, value)` turns the crown so that limb pair 0 has the given heading.
- `observe(id)` returns form, height, crown base, radius, N, drawn counts, bark share at a given height, sex, variant, revision and the full calendar key.
- `cut(id, limb)` passes one removal to the framework.
- `fail('asset')`, `fail('calendar')` and `fail('middle')` make the next load of that kind fail. `hold('asset')` pauses the next load and returns a function that releases it.
- `enable(on)` removes or renews the species registration, so the framework's fallback can be timed in the same build.
- `restart()` replaces this item's generation only. `restore()` undoes every override.

Overrides are kept in memory. A page reload clears them. All later milestones use this control. Force sex female and flower colour red on every named tree unless a check says otherwise. Where fall-colour is installed, force its offset to 0 on every named tree with `walk.fallColourQA.offset`. Force variant A on `w-10305077` and B on `w-10305319`, and turn limb pair 0 of both to run east and west.

Use these poses. Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field.

- **Park.** The player stands on asphalt at the north edge of a small mapped parking lot in Waterloo Park, at (397.10, 585.11), ground 4.121, yaw 0, pitch -0.35. The follow camera normally sits 4.85 m behind, over the lot, where a row of 8 stalls is mapped. If a parked car pushes the camera forward, remove the car for the check and record that. Park Wide looks from (397.10, 28.12, 605.00) with yaw 0 and pitch 0.5. Two real red maples stand ahead. `w-10305077` is map row 1660 at (391.16, 572.86), ground 4.361, 55 cm, height 14.82 m. `w-10305319` is map row 1517 at (403.04, 573.36), ground 4.385, 50 cm, height 14.16 m.
- **Bark.** A fixed camera at (391.16, 5.661, 574.06) with yaw 0 and pitch 0. It is 1.2 m south of the first trunk and level with its 1.3 m ring, since 4.361 + 1.3 = 5.661.
- **Fork.** A fixed camera at (391.16, 8.10, 575.86) with yaw 0 and pitch 0, near the lowest limb pair. It looks square at the pair, because pair 0 is turned east and west. Pin leaf coverage to 0 while this camera is drawn, through the framework's channel pin, so leaves do not hide the fork. The framework delivers that pin in its milestone 2. That pair starts at 4.361 + 2.9689 + (14.82 - 2.9689)/16 = 8.0706 m.
- **Columns.** The player stands on grass, 10.3 m from the Waterloo Memorial Recreation Complex, at (773.31, 577.89), ground -4.242, yaw 2.2689, pitch -0.10. Columns Wide looks from (787.10, 16.50, 566.33) with yaw 2.2689 and pitch 0.58. Five real columnar red maples of 10 cm and 5.68 m stand ahead, map rows 980 to 984, `w-10278768`, `w-10278799`, `w-10278742`, `w-10278756` and `w-10278761` in that order. The trunks stand 2.5 to 4.1 m from the building wall, which is behind them in both views. Row 981 is 48 degrees from the player's heading, near the left edge of the follow view, so judge it from Columns Wide.

Measure colours before lighting and require each sRGB channel within 3 codes, the material library's tolerance. Positions must agree within 0.001 m.

### Checks

1. **Milestone 1, player view.** At Park on 16 July 2026 at 13:00, capture Park, Bark and Fork at 0 s. For `w-10305077` expect height 14.82 m, crown base 2.9689 m, radius 6.6842 m, ring diameter 0.55 m, foot diameter 0.715 m and N = 256. For `w-10305319` expect crown base 3.0842 x 14.16/15.1316 = 2.8862 m, radius 6.5263 m and ring diameter 0.50 m. The ridged share is 1 at the ring, 0.5 at 6.5302 m and 0 at 10.4528 m above ground on the first tree. Bark shows vertical ridges with no stretching. Fork shows two limbs leaving on opposite sides at one height. Leaves have pointed lobes and measure 0.10 m.

2. **Milestone 1, wide view and sizes.** From Park Wide at the same time, bind row 1660 with no height at 3, 8, 14, 35 and 90 cm at 1, 2, 3, 4 and 5 s. Capture Park, Bark and Park Wide after each. Expect heights 3.0, 5.0, 6.5, 13.0 and 21.0 m, crown radii 0.75, 1.70, 2.45, 5.00 and 8.20 m and N = 96, 160, 192, 256 and 256. The ridged share at the ring is 0, 0, 0, 0.5 and 1. A leaf keeps the same size in all five. No limb floats and the player can see sky below the crown each time. Restore at 6 s and expect the first images again.

3. **Milestone 1, edge case.** At Park at 0 s, set 16 January 2027 at 12:00. Expect 0 leaf clusters, 256 twig cards and red buds, with every fork closed. At 1 s return to 16 July and cut limb 0 of `w-10305077`. Expect 240 clusters and no moved limb. At 2 s bind row 1517 with diameter -1. Expect one report and an unchanged tree. At 3 s call `fail('asset')`, then `restart()`. Expect the framework's spreading tree at both roots with this item's sizes, collider radii 0.4334 and 0.4141 m, one report, and `walk.things.ready` still true. At 4 s call `hold('asset')` and `restart()`, call `restart()` again while the first load is held, then release the first load late. Expect one registration and both real trees. Capture Park and Park Wide after each step.

4. **Milestone 2, player view.** At Park on 16 July 2026 at 13:00, bind row 1517 at 50 cm with no height as a red maple at 0 s, Freeman at 1 s, columnar at 2 s and soft maple at 3 s. Expect heights 15.1316, 15.5789, 15.8158 and 15.5789 m and radii 6.5263, 5.4474, 2.6053 and 5.4474 m. The outlines are round, oval, a slim column and the same oval. Freeman leaves have five deep lobes and measure 0.11 m. The columnar leaf is still 0.10 m. `describe` returns certainty `group` and the raw name Soft Maple for the last one only. Capture Park and Park Wide at each step.

5. **Milestone 2, wide view.** At Columns on 16 July 2026 at 13:00, bind map rows 980 to 984 as columnar red maples of 10 cm, keeping their map height, and capture the player view and Columns Wide at 0 s. All five trees have height 5.68 m, crown base 0.8667 x 5.68/6.6667 = 0.7384 m, radius 0.9167 m and N = 192. Their smallest mapped limit is 8.15 x 0.288 = 2.3472 m, so none is trimmed or widened. There is a visible gap between neighbouring crowns, because the closest two roots are 3.60 m apart and 3.60 - 2 x 0.9167 = 1.77 m. All five trunks are fully smooth, since 10 cm is below 20 cm.

6. **Milestone 2, edge case.** At Columns on 16 July 2026 at 13:00, capture both views before and after resolving every distinct name pair in `tools/world/findings/spec-seasonal-phenology/groups.ndjson`. That file exists today and holds the city, Latin name, common name and count of each pair, so this check does not need the inventory. Expect the four forms of Behaviour and numbers with no pair in two forms. Expect Acer rubrum with "Maple, norway columnar" to give the red form, and Acer platanoides columnar with "Maple, red" to give no form here. Expect Acer saccharinum to give no form here. Submit a duplicate alias and expect a failure that changes no pixel.

7. **Milestone 3, player view.** At Park on 12 April 2026 at 12:00, make `w-10305319` male. At 0 s expect 256 flower clusters and 0 leaves on both trees, with short brighter tufts and yellow anthers on the male and longer darker tufts on the female. Capture Park and one camera 1.5 m from an active flower socket on each tree, looking at the socket, and record that camera in the evidence. At 1 s bind row 1517 as Autumn Blaze at 50 cm and expect 25 flower clusters. At 2 s bind it as a soft maple and expect floor(0.7 x 0.4286 x 256) = 76. Between twigs the sky is visible in every crown.

8. **Milestone 3, wide view through the year.** From Park Wide with the player at Park, set noon on these dates in 2026 at 0 to 7 s and read `w-10305077`, female.

   | Date | Flowers | Keys | Leaves |
   |---|---|---|---|
   | 5 April | 0 | 0 | 0 |
   | 8 April | 109 | 0 | 0 |
   | 12 April | 256 | 0 | 0 |
   | 19 April | 0 | 0 | 0 |
   | 15 May | 0 | 179 | 131 |
   | 5 June | 0 | 146 | 256 |
   | 15 October | 0 | 0 | 195 |
   | 2 November | 0 | 0 | 0 |

   On 15 May blades are at 0.7073 of full size with a bronze share of 0.1463. On 15 October bind row 1517 as Autumn Blaze and expect 195 clusters on it too. The colours of that date need fall-colour milestone 2, which is not built. With it, force its variant 0 and expect a crimson red maple with a mean of #af3828, the value fall-colour gives for this date, and an orange-red Autumn Blaze that is clearly lighter. Without it, check the counts only and record the colour part as not yet checkable. Capture the player view at each date too.

9. **Milestone 3, edge case.** At Park at noon on 5 June 2026, capture both views at each step. At 0 s make `w-10305077` male and expect 0 keys. At 1 s bind it female at 4.9 cm and expect 0 keys, then at 5 cm and expect keys. At 2 s restore it. Ask `keyRelease` from 2 June to 9 June at noon and expect 256, then in two parts split at 5 June and expect 110 + 146 = 256, since 256 - 146 = 110. At 3 s ask the same of an Autumn Blaze and expect 0. At 4 s set 15 October, bind row 1517 as an unnamed Freeman at 50 cm, female, and ask `keyRelease` from 8 to 22 October. Expect 0. The existing `freeman-maple` record would release keys from 15 to 22 October, so this proves that the new record is in use. `observe` must return the calendar key `tree-red-and-freeman-maple/freeman-early-keys`. At 5 s jump from 5 June to 12 April and expect the image of check 7 for the same settings. At 6 s set 5 June, call `fail('calendar')` and `restart()`. Expect one report, no keys on the Freeman tree and `walk.things.ready` still true.

10. **Milestone 4, player view and performance.** At Park on 16 July 2026 at 13:00, use the timing method of tree-framework check 7. Time `walk.render` through one pixel read at (480,270), skip 5 draws, sort the next 30 and take samples 15 and 29. Alternate three runs with these maples bound and three after `enable(false)`, which leaves the framework's own fallback trees on the same rows. With the maples, the middle result of each set may be at most 10 percent slower, the framework's allowance for a shared computer. No time has been measured for either yet, so record the fallback times first and keep them as the baseline. No instance exceeds 7,912, 1,724 or 8 triangles at its level in a pass. This item uses at most 36 draw calls in a pass, one texture set and 0.5 ms for a season update of the loaded trees. Repeat on 12 April at 12:00.

11. **Milestone 4, wide view and flight.** At Park on 12 April 2026 at 12:00, capture the player view and Park Wide at 0 s. At 1 s restore the browser's native timers and normal motion, as tree-framework check 6 does, because with reduced motion the trip has no flight. Call `walk.travel(-1, {x: 773.31, z: 577.89, yaw: 2.2689, pitch: -0.10, label: 'Columns'})` and record every presented camera matrix until arrival. The distance is sqrt(376.21 x 376.21 + 7.22 x 7.22) = 376.28 m, so this is not one of the low flights used under 100 m, and the peak is 370 + 0.16 x 376.28 = 430.20 m. The upper part of the flight draws the separate scene of `src/aerial.ts`, so this check needs the framework's milestone 3 trees there. A map trip lands only where `landing` in `src/travel.ts` finds the exact point clear. If it does not at Columns, use the nearest clear point and recompute both numbers. Render each matrix twice from the same frozen state, once automatically and once in forced full detail. Require no changed coverage or alpha and at most 1 code in 255 of difference in each sRGB channel at every pixel, with no alignment, masking or averaging. Require at least one frame with a middle level and one with a farthest level of this item. Repeat for 16 July at 13:00 and 15 October at 12:00.

12. **Milestone 4, edge case.** Hold the highest matrix from check 11. At 0, 1, 2 and 3 s set noon on 12 April, 19 April, 15 May and 12 April again, and compare automatic with full detail at the same limit. No distant tree may keep flowers after 19 April. The last image equals the first exactly. At 4 s cut limb 0 of `w-10305077` and expect the distant outline and shadow to change on the next published frame. At 5 s call `fail('middle')` and `restart()`, then expect full detail in its place, with the same limit met. Capture the Park player view after each step.

13. **Milestone 5, totals and player view.** At Park on 16 July 2026 at 13:00, capture Park and Columns from the player and wide cameras with real bindings and no forced values. Then run `node tools/things/tree-red-and-freeman-maple/coverage.mjs`. Expect 4,158 + 4,785 = 8,943 trees, in forms 4,069, 2,318, 406 and 2,150, with none repeated. Expect 3,606 missing diameters. If the pinned inventory is newer, print its counts and explain each difference by ID. On today's ground expect 309 rows, 295 of them matched to map rows and 14 listed for the inventory owner.

14. **Milestone 5, wide view of a newer street.** Read the 42 Eden Oak Trail rows from the inventory. If their ground is installed, capture the street from a player position on its sidewalk and from 24 m above, and record both poses. It is not installed today, because all of today's walkable trees of this item are in Waterloo. In that case replay the first four rows on Park. Their TREEIDs are 10045836, 10045837, 10045838 and 10045840. TREEID is not the inventory ID, which is `k-<GLOBALID_1>`. Look each one up offline with the inventory's `byMunicipalId`, which returns a list, and require one ACTIVE row in each list. Bind them on Park rows 1660, 1517, 3549 and 3550 with recorded diameters 5, 5, 7 and 8 cm and no height. The last two rows are at (389.78, 568.26) and (402.06, 568.74), behind the first two. Expect heights 4.16, 4.16, 5.12 and 5.60 m and N = 160 for all four. Capture Park and Park Wide on 15 October at 12:00. All four are slim and smooth, with floor(160 x 16/21) = 121 clusters each. They are orange-red when fall-colour milestone 2 is installed.

15. **Milestone 5, edge case.** Keep the player at Park on 16 July at 13:00 and capture both views before and after. In a detached reader, count the sex draw over the 7,237 trees that are not a named cultivar. Expect between 47 and 53 percent female, which is five standard deviations of 0.59 percent either side of half. Expect each of the six named cultivars to have one sex throughout. Release and reload the pages holding `w-10305077` ten times through the framework's page replay, without reloading the browser, and expect one tree, one collider, the same variant and no growth in textures. Bind row 1517 as a soft maple, then bind it again with key `acer-saccharinum`, and expect this item to release it with no duplicate left behind.

## Out of scope

- **tree-framework** owns wind, breakage, detail selection, collision and the shared templates.
- **city-tree-inventory** owns positions, names, status and the 14 unmatched trees.
- **seasonal-phenology** owns the yearly shift and all existing dates. **fall-colour** owns autumn colour, order and leaf fall.
- **tree-silver-maple, tree-norway-maple and tree-sugar-maple** own those species.
- **airborne-seeds-and-petals, fallen-leaves and fallen-branches-and-tree-litter** own anything after it leaves the tree.
- **young-planted-trees** owns stakes, watering bags and trunk guards. **tree-pruning-and-utility-clearance** owns cuts near wires.
- **winter-trees** owns snow and ice on branches.
- Sap, syrup, scent, pests and planting new trees are not included.

