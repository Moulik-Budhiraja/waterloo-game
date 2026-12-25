# Hackberry

## Summary

Hackberries in Waterloo and Kitchener look like hackberries, at the size and form recorded for each one. Most are young: a thin grey stem with its first corky warts, arching limbs, zigzag twigs and rough, lopsided, long-pointed leaves. Larger trees have broken corky ridges on the trunk, and a few trees are narrow columns. Small round fruit turns from green through orange-red to dark purple in September and hangs on the bare twigs into winter. All 4,251 clear standing records share one species profile, four exported variants and one small texture set. The tree framework draws them, moves them in the wind and hands them to the flight camera.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory and fall-colour are written specs with no code. The game now draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds, gives a random 4.8 percent of broadleaf trees orange leaves in every month, and hides trees beyond 440 m. Every framework or inventory function named below is therefore a promise in its spec. Build all three framework milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It holds 1,682 rows with STATUS Existing and a Latin name beginning Celtis occidentalis, 40 of them columnar. Take species, form, position and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It holds 2,569 ACTIVE Celtis occidentalis rows. Take position, MAP_DBH_CM and LOCATION.
- `public/assets/campus.json`, read 24 December 2026. It supplies the root and height of each of the 65 hackberries that already stand in the walkable world.
- [City of Waterloo, 22 July 2025](https://www.waterloo.ca/news/posts/city-of-waterloo-receives-19-million-grant-for-10-000-trees/). The city is planting 10,000 trees of more than 50 species over 2025 and 2026, for diversity after the emerald ash borer. It names hackberry for sites beside parking lots.

### Size and shape

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016, with its [report PSW-GTR-253](https://www.fs.usda.gov/psw/publications/documents/psw_gtr253/psw_gtr_253.pdf). Take the 171 measured hackberries with a height in Fort Collins, Minneapolis and Indianapolis, which have cold winters. The 37 trees in Sacramento are left out.
- [J. Frank Schmidt, Prairie Sentinel hackberry](https://jfschmidt.com/all-trees/introductions/prairie-sentinel-hackberry/), read 24 December 2026, undated. A tight column 45 feet tall and 12 feet wide, with medium green leaves and yellow autumn colour. The city does not name its columnar cultivar, so this supplies proportions only.
- [US Forest Service FEIS, Celtis occidentalis](https://research.fs.usda.gov/feis/species-reviews/celocc), read December 2026. A typical tree is 15 m tall and 50 cm through, and the largest reach 6 feet (183 cm).

### Bark, leaves, flowers and fruit

- [NC State Extension](https://plants.ces.ncsu.edu/plants/celtis-occidentalis/), read December 2026, undated. Bark is grey and generally smooth with corky warts or ridges. Twigs zigzag. Leaves are 2 to 5 inches, rough, uneven at the base and toothed from the middle to the tip. Branches arch from a straight central trunk. Fruit ripens to deep purple in September and often lasts through winter. Each tree carries male and female flowers.
- [FEIS](https://research.fs.usda.gov/feis/species-reviews/celocc) also gives single fruits 8 to 11 mm wide, three main veins from the leaf base, and witches' brooms caused by mites. In a Kansas study fruit was available from 21 August to 10 March.
- [Minnesota Wildflowers](https://www.minnesotawildflowers.info/tree/hackberry), read December 2026, undated. Fruit stalks are about 19 mm long. Old bark is deeply furrowed with corky ridges.
- [Friends of Eloise Butler](https://www.friendsofeloisebutler.org/pages/plants/hackberry.html), read December 2026, undated. Young bark is smooth grey or light brown, then grows corky warts, then irregular corky ridges. Leaves alternate in two rows. Fruit goes from orange-red to dark purple.
- [Wikipedia, Celtis occidentalis](https://en.wikipedia.org/wiki/Celtis_occidentalis), read December 2026. Leaves are 50 to 120 mm by 30 to 90 mm, the ridges look like layered cliffs, buds are flattened, 6 mm long and light brown, and autumn colour is light yellow.
- Hackberry nipple gall. Only search summaries were read, because the pages did not open here. [Moser, US Forest Service](https://www.srs.fs.usda.gov/pubs/ja/ja_moser054.pdf) gives galls 6 to 7 mm high and 4 to 5 mm wide on the leaf underside. The [University of Minnesota](https://trees.umn.edu/hackberry-celtis-occidentalis) says almost every hackberry has them.
- `src/things/seasonal-phenology/`, read 24 December 2026. It holds dates for `hackberry` and `columnar-hackberry`.

This item adds no player action, so no reference game footage was timed.

## Player experience

The player walks down the sidewalk of Lester Street in July. Between the sidewalk and the curb stands a row of young hackberries no thicker than a wrist. Close up, the stem is pale grey and mostly smooth, with a few hard warts the size of a fingernail. The crown is loose. Its limbs leave the stem one at a time, rise, then arch outwards, and the thin twigs change direction at every leaf. The leaves lie in two flat rows. Each has a long bent point and one side of its base sits lower than the other. They are dull, with no shine. From below, many carry small green knobs.

In an older park the trunk is as thick as a thigh. The warts have joined into short broken ridges of cork that cast small shadows, unlike the neat ridges of an ash or a maple.

In September single round fruits on thin stalks turn orange-red and then almost black-purple. In mid-October the leaves turn a quiet light yellow and are gone by late November. In January a few dark fruits still hang from the bare zigzag twigs.

These results are bad:

- Paired limbs, paired leaves or lobed leaves borrowed from a maple.
- Deep ridges on a 5 cm sapling, or a thick trunk with the smooth bark of a beech.
- Warts drawn as an even grid of dots.
- Glossy leaves, bright orange autumn crowns or fruit in cherry-like bunches.
- Every young tree on a street loaded with fruit.
- Every tree without a recorded diameter drawn as a mature tree.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason given beside them or at the head of their table.

### Forms

Register one species, `celtis-occidentalis`, with two forms. The keys below are phenology's own. The inventory instead gives the species key `celtis-occidentalis` and, for Waterloo's 40 columnar rows, the habit `columnar`. Keep one table in `profile.ts` from that species key and habit to a form and a phenology key. Do not use phenology's `identify` for this. It takes no habit and would return `hackberry` for a columnar tree. An unlisted cultivar or habit uses the spreading form and appears in `coverage` as unresolved.

| Form | Phenology key | Shape |
|---|---|---|
| Spreading | `hackberry` | Straight leader, open arching crown |
| Columnar | `columnar-hackberry` | Straight leader, tight steep limbs |

### Growth

The cold-winter trees in the Urban Tree Database have these medians.

| d range (cm) | Trees | Median d | Height | Crown radius | Crown base |
|---|---|---|---|---|---|
| 0 to 5 | 7 | 4.6 | 4.0 | 0.95 | 1.5 |
| 5 to 10 | 10 | 6.3 | 5.0 | 1.10 | 1.0 |
| 10 to 18 | 14 | 12.6 | 7.5 | 2.45 | 2.0 |
| 18 to 28 | 14 | 22.4 | 10.0 | 3.75 | 2.5 |
| 28 to 40 | 16 | 31.8 | 13.5 | 4.65 | 3.0 |
| 40 to 55 | 19 | 46.0 | 18.0 | 6.20 | 3.0 |
| 55 to 75 | 36 | 62.2 | 18.0 | 6.95 | 3.0 |
| 75 to 150 | 54 | 91.1 | 23.0 | 9.10 | 3.5 |

Supply the knots below to the framework, which interpolates between them. They are chosen to follow the medians while height keeps rising. The 46 cm height is 8 percent below its median and the 62 cm height is 6 percent above, because the two medians are equal at 18 m. The crown base at 6 cm is raised to 1.5 m so that sidewalk trees do not dip and rise again as they grow.

| d (cm) | Spreading: height / radius / base |
|---|---|
| 3 | 3.40 / 0.75 / 1.40 |
| 6 | 4.90 / 1.10 / 1.50 |
| 13 | 7.50 / 2.45 / 2.00 |
| 22 | 10.20 / 3.70 / 2.50 |
| 32 | 13.20 / 4.70 / 3.00 |
| 46 | 16.50 / 6.20 / 3.10 |
| 62 | 19.00 / 7.00 / 3.20 |
| 90 | 22.50 / 9.10 / 3.50 |

The columnar form uses the same heights up to 13.716 m (45 feet). Its radius is 6/45 = 0.13333 of height, from the Schmidt outline. Its crown base is 0.15 of height, chosen because tight columns branch low. The ceiling is reached at 32 + 14 × 0.516/3.3 = 34.189 cm, so add a knot there.

| d (cm) | Columnar: height / radius / base |
|---|---|
| 3 | 3.4000 / 0.4533 / 0.5100 |
| 6 | 4.9000 / 0.6533 / 0.7350 |
| 13 | 7.5000 / 1.0000 / 1.1250 |
| 22 | 10.2000 / 1.3600 / 1.5300 |
| 32 | 13.2000 / 1.7600 / 1.9800 |
| 34.189 to 90 | 13.7160 / 1.8288 / 2.0574 |

Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem, as the framework specifies.

### Which size a tree gets

1. A usable inventory diameter wins. Usable means above 0 and at most 183 cm, the largest in FEIS. Use it unchanged. If the tree also has a legacy height, keep that height, and the framework scales the crown base with it.
2. With a legacy height and no usable diameter, invert the form's own height curve, clamped to 3 through 90 cm. On the flat part of the columnar curve use 34.189 cm.
3. With neither, draw a diameter from the table below.

For the 21 bound legacy trees without a diameter, rule 2 gives 6.57 to 30.07 cm with a median of 11.65 cm. The other 44 have both readings, and there the rule has a mean error of −0.26 cm and a mean absolute error of 1.44 cm. Many of those 44 heights equal the framework's general formula applied to their diameter, for example 2.36 + 0.332 × 5 = 4.02 m, so this comparison is weak evidence. Mark every inferred size `inferred` and never show it as a measurement.

For rule 3 compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `hackberry-diameter`, divided by 4294967296. Interpolate linearly between these measured quantiles in centimetres.

| Population | Measured | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Waterloo type Street | 196 | 3 | 3 | 3 | 5 | 5 | 8 | 10 | 15 | 30 | 47 |
| Waterloo other types | 695 | 1 | 3 | 3 | 3 | 3 | 3 | 8 | 13 | 25 | 47 |
| Waterloo columnar | 14 | 2 | 2 | 2 | 2 | 3 | 8 | 9 | 9 | 9 | 9 |
| Kitchener roadside | 1,096 | 1 | 4 | 4 | 7 | 11 | 17 | 28 | 35 | 46 | 84 |
| Kitchener other | 709 | 2 | 5 | 5 | 9 | 15 | 25 | 36 | 44 | 65 | 95 |

Kitchener roadside means LOCATION of boulevard, centre median, lawn, raised planter or hardscape. All other and missing locations use the last row. For example, `w-10358053` has u = 0.972907. Without a diameter or height it would draw 15 + 15 × 0.022907/0.04 = 23.59 cm.

### Trunk and limbs

- Use the framework's stem ring at 1.3 m, foot flare, taper, collision, wood density of 600 kg/m³ and wind weights 0.16, 0.24, 0.32 and 0.28 without change. [The Wood Database](https://www.wood-database.com/hackberry/), read December 2026 and undated, gives 595 kg/m³ for dried hackberry, so the species needs no density of its own.
- Give every variant twelve limbs, numbered i = 0 to 11 from the bottom. Each is turned 137.5 degrees from the one below, so no two limbs form a pair. Add a fixed offset of up to 10 degrees per limb. Variant B starts 70 degrees around from variant A with other offsets. Take the offsets from the material hash of the variant name and limb index, so exports repeat.
- Set limb i at live crown fraction 0.02 + 0.72 (i/11)^1.2. Its angle from vertical is 72 − 4i degrees on the spreading form and 26 − i degrees on the columnar form. These run from 72 to 28 and from 26 to 15 degrees. They are chosen to give a wide low crown under a clear central leader, and a tight column.
- Arch each spreading limb. It leaves the stem at its angle, is 12 degrees steeper at 40 percent of its length and 20 degrees flatter than its start at the tip. Columnar limbs stay straight.
- End each limb at 75 percent of the local crown radius or at 0.96 of the crown profile, whichever comes first. Give each limb 0.35 of the parent radius at its base, the framework's value.
- Give each limb three laterals on alternate sides at 40, 62 and 84 percent of its length. Give each lateral two shoots, and each shoot four leaf sprays. This is 12 × 3 × 2 × 4 = 288 sprays, the framework's broadleaf count, so autumn ordering works unchanged.
- Bend each shoot 20 degrees left and right in turn. On the twig cards make the same bend every 30 mm, at each leaf.
- Use crown profile multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1. Spreading is 0.60, 0.98, 1, 0.78 and 0. Columnar is 0.60, 0.95, 1, 0.85 and 0.

### Bark

Bark depends on the local thickness t in centimetres, so a large tree keeps smooth young wood at the ends of its limbs.

    warts  = clamp((t − 4)/12, 0, 1)
    ridges = clamp((t − 12)/28, 0, 1)

| Property | Value |
|---|---|
| Smooth young bark | #918c7f, with fine pale lenticels |
| Warts | #a59f90, 5 to 15 mm wide and 3 to 8 mm high, up to 250 per square metre at warts = 1 |
| Ridges | Crest #a39d8e, side #79746a, valley #4f4a43, 40 to 150 mm long, broken, up to 15 mm high at ridges = 1 |
| Twigs | #6d5140, 2 to 4 mm thick, small white lenticels |
| Buds | #a58a68, 6 mm long, flat against the twig, none at the tip |

Warts sit in uneven groups, with bare patches at least 80 mm across between groups while ridges is below 0.5. Ridges grow from joined warts and never cross into regular diamonds. At 5 cm warts is 0.083, at 6 cm it is 0.167, and at 16 cm it is 1. Ridges is 0.357 at 22 cm and 1 from 40 cm. Sources give the order of these stages but no diameters, so the limits are chosen to give Lester Street its first warts and large park trees full cork.

### Leaves

- Draw blades 0.09 m long and 0.05 m wide on 12 mm stalks, inside the sourced ranges. The base is lopsided by 5 mm, three veins leave it together, and the tip is long and slightly bent. The lower 40 percent of each edge is smooth and the rest has 16 teeth a side.
- Set blades alternately in two flat rows, 30 mm apart along the twig.
- Blade size never changes with d. A spray covers a radius of 0.18 of the crown radius, with a minimum of 0.12 m. Tile a repeating 0.48 m square leaf patch across it in physical units, using explicit gradients so the repeat leaves no line. Remove any blade cut by the spray edge.
- In a side projection of a tree of 20 cm or more, 15 to 35 percent of the leafed crown outline is sky. This is chosen to be more open than the Norway maple's 5 to 20 percent. If it falls outside, adjust spray extent between 0.14 and 0.20 of crown radius.

| Colour | Value |
|---|---|
| Opening | #a9b85c |
| Summer | #6f8f4e |
| Turning | #a4a84e |
| Peak outer, inner | #cdbb50, #d2c46e |
| Aged | #948050 |

The autumn colours equal those in [fall-colour](fall-colour.md). Summer and opening are chosen, slightly duller than the framework's default leaf. Multiply the underside by 1.18 as the framework does.

### Fruit calendar

The existing `hackberry` profile releases all fruit from 8 to 22 October. The sources say it ripens in September and stays into winter. Register two records of this item's own through seasonal-phenology's `register`, with owner `tree-hackberry`. Leave the shared profiles unchanged.

| Key | Base | Release window |
|---|---|---|
| `hackberry-fruit` | `hackberry` | 1 September, 1 October, 20 December |
| `columnar-hackberry-fruit` | `columnar-hackberry` | 1 September, 1 October, 20 December |

They become `tree-hackberry/hackberry-fruit` and `tree-hackberry/columnar-hackberry-fruit` and inherit every other date. `register` checks each record in full and throws if one is wrong:

- `release` is a list of windows, each three month and day pairs: `[[[9,1],[10,1],[12,20]]]`.
- Fields replace the base record's whole. A new `provenance` must therefore supply all five strings, `growth`, `colour`, `shedding`, `flowers` and `release`. Copy the first four from the base and name the sources above in the last.
- Give each record its own name, because a name shared with the base makes lookups ambiguous.

`register` returns a remover. Pass it to `ctx.onCleanup`. The latest shift is 4 days, which ends the window on 24 December, inside the year as the validator requires.

Read these two values from `plant(key, snapshot, condition)`:

- s is `seeds[0]`, the counter for the one release window. It is 0 until 1 October at noon and 1 from 20 December at noon.
- r = `release` + s, where `release` is the intensity from 0 to 1. It rises from 0 on 1 September to 1 on 1 October and then stays 1 until the year ends. It drives ripening.

Both return to 0 at midnight on 31 December, so the winter rule below replaces them until 10 March.

### Through the year

Knots fall at noon. With no annual shift the dates are these.

| Event | Date |
|---|---|
| Leaves start to open, growth G = 0 | 25 April |
| Flowers | 13 to 27 May, strongest 20 May |
| Fully leafed, G = 1 | 4 June |
| Fruit ripens, r from 0 to 1 | 1 September to 1 October |
| Colour starts, K = 0 | 1 October |
| Fully turned, K = 1, first leaves fall | 15 October |
| Bare, D = 1 | 20 November |
| Autumn fruit fall, s from 0 to 1 | 1 October to 20 December |
| Winter fruit fall ends | 10 March |

- **Opening leaves.** Draw floor(cover × 288) full sprays and grow the next one. Mix the opening colour to the summer colour by G in linear light. At G = 0.5 the result is #90a555.
- **Flowers.** Show floor(flower intensity × 288) flower cards on trees of 8 cm and more. Each has four 3 mm yellow-green flowers, #b4c060. They are barely visible beyond 3 m. Publish no petal fall.
- **Which trees fruit.** Pass `juvenile: true` below 8 cm. At 8 cm and above a tree bears when the hash of its ID and `hackberry-fruit` is below 0.75. No source gave a first fruiting size, so 8 cm is chosen as past the newly planted stage. Of 2,710 usable diameters, 1,252 are below 8 cm. There are no male or female trees.
- **Fruit.** A bearing tree has 144 fruit sprays of six fruits. Fruits are 9 mm wide, one to a stalk, on 19 mm stalks. Size grows linearly from 0 at noon on 4 June to full at noon on 15 August, both moved by the snapshot's `spring` shift, and stays full to the end of the year. The end is chosen just before the 21 August availability in FEIS. Colour runs #8c9a55 to #b5532c as r goes from 0 to 0.5, then to #3b1f33 as r reaches 1.
- **Fruit fall.** From 1 September to 31 December show floor(144 × (1 − 0.8 s)) sprays. From 1 January to 10 March show floor(144 × 0.2 × (1 − w)), where w runs from 0 at noon on 1 January to 1 at noon on 10 March. Both give 28 sprays at midnight on 31 December. The split is chosen so that the end matches FEIS's 10 March. From 1 January to 10 March hold r at 1 and fruit at full size, whatever phenology and the size rule give, or the fruit would turn green and shrink to nothing at new year. In the same period wrinkle the fruit and darken its colour by 15 percent.
- **Galls.** Hash the ID, the calendar year in digits and `hackberry-gall`, in that order with null bytes between, as in rule 3. The year must not come last. FNV-1a barely mixes its final byte, and with the year last 98.7 percent of 1,685 Waterloo IDs kept the same class from 2026 to 2027. In this order 39.3 percent do, close to the 42 percent of independent draws. Below 0.10 the tree is clean, from 0.10 to below 0.60 it is light, and from 0.60 it is heavy. Light trees mark 10 percent of blades and heavy trees 45 percent. A marked blade has 1 to 5 knobs on its underside, 6 mm high and 4.5 mm wide, #a3ab6a, with a small #b5b860 spot above each. They grow from 1 June to 15 July. The shares and dates are chosen so that most trees have galls and neighbours differ.
- **Witches' brooms.** A tree of 14 cm or more has them when the hash of its ID and `hackberry-broom` is below 0.08. Replace 6 of its 288 twig cards with a dense tuft 0.15 m wide. The share is chosen to keep them an occasional find.
- **Autumn.** When fall-colour is built and publishes for a tree, its values replace this item's on the colour and cover channels. The framework makes that choice, so this item never requires or looks for fall-colour. Otherwise set the crown to mix(summer, turning, 2K) for K below 0.5 and mix(turning, peak, 2K − 1) from 0.5, with peak the even mix #d0c060. Then draw floor((1 − D) × 288) sprays, with no retained leaves.
- **Winter.** Show zigzag twigs and flat buds on the same small cards that carry flowers and fruit. A broom takes priority over fruit, fruit over flowers and flowers over buds.

## States and edge cases

**Seasons are computed, never accumulated.** The states are phenology's own `state` names: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing.

**New year.** Growth, colour, r and s reset at midnight on 31 December. The January rule takes over in the same frame, so the 28 fruit sprays stay, full size and ripe. A gall class may change then, when no leaves are attached.

**Impossible diameter.** Kitchener `k-f90c6066-7146-48f1-b02b-492677bf60dd` at 856 Fairway Crescent is recorded as 231 cm. The inventory accepts values up to 250 cm, but no hackberry exceeds 183 cm in FEIS. Keep the raw value in the record, list it in `coverage` for review and draw it by rule 3. Its u of 0.652103 gives 11 + 6 × 0.152103/0.25 = 14.65 cm. If a reviewer corrects the inventory, the corrected value wins.

**Contradictory records.** Three Waterloo rows have the common name Hackberry with another Latin name: 10162509 and 10162411 (Acer saccharum) and 10162751 (Amelanchier canadensis). City-tree-inventory decides them. Draw this item's art only when it resolves them to `celtis-occidentalis`.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. Narrow the crown on that side and keep the stem.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, fruit, galls and brooms with it. A dead standing tree shows bark and bare wood only.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. For small legacy trees that collider is wider than the drawn stem, and the framework owns any change to it. Leaves, fruit and twigs touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash.

**Loading failure.** One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` an error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. So load and check this item's files inside `setup`, before registering, and catch each error there. Allow each file 15 seconds, a chosen limit, then treat it as failed.

- If a form's mesh fails, register that form with the framework's spreading template and this item's sizes and colours. Report the form once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's leaf and bark cells with this item's colours.
- If `register` refuses the fruit records, catch the error, use the fruit dates in the tables above with no shift and report once. Leaves and flowers still read the shared records.
- Phenology, the framework and the inventory are required features. If one is missing or fails to start, the game does not start, and no fallback here can run. If a call to `plant` throws while the game is running, catch it, use the dates in the tables above with no shift and report it once. An error that escapes `update` makes the host release this item for the rest of the visit.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`: the species, the phenology records and subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released after an update error, the framework returns its trees to the fallback in the same frame, with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-hackberry/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-hackberry/`, and exports in `public/assets/things/tree-hackberry/`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in the item's `requires`. `ctx.get` refuses a service that is not listed.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast`, change receipts and `walk.treeQA`. It owns meshes at run time, wind, collision, detail choice, damage and flight. This item calls `registerSpecies` and reads `tree` and `within`. The inventory stages the trees.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `standing(rect, signal)`, whose handles must be released, and `resolveSpecies`, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`, the habit and the confidence of each dimension. `byMunicipalId` is offline only, so use it in the census and never in the game.
- **[seasonal-phenology](seasonal-phenology.md), built.** `register(owner, records)`, `plant`, `at`, `current` and `subscribe(owner, listener)`. Registering calls the current subscribers at once. Subscribing makes no first call, so read `current()` once before it. A second subscription with the same owner is an error.
- **asset-pipeline and material-library, built.** Use `readAsset` and `loadLevel(asset, variant, level, signal)`, with the recipe budget `section`, which allows 2,048 pixel textures. Use `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and rejects an id already in use.
- **level-of-detail and wind-field, built**, through the framework.

Three needs go beyond what the framework spec promises. The Norway maple spec has the same three, so build each once and share it. Whichever item is built first adds it, in the milestone named here at the latest.

1. **Species size rule, milestone 1.** The inventory passes its own size estimate to `stageTree`. This item is not in that call and cannot wrap it. Add an optional `infer(record)` function to the framework's species profile, which the inventory calls before passing dimensions. It may replace a value whose evidence says it came from the general formula. For hackberry it may also reject a supplied diameter above 183 cm, which the inventory allows up to 250 cm. It never changes any other supplied, mapped or reviewed value. Species must be registered before the first tree is staged, so the inventory waits for registration or stages its hackberries again when `infer` arrives. Checks 3 and 10 fail without this hook.
2. **Spring tint, milestone 3.** Supply the opening colour as a per-tree linear multiplier named `leafTint` in the framework's leaf finish, equal to the opening mix divided by the summer colour for each channel. The framework applies it after the leaf colour source and before the underside multiplier, and limits the resulting colour to 1, not the multiplier. It equals 1 from 4 June until 1 January, so it never touches autumn.
3. **Small spray cards, milestone 3.** Flowers, fruit, brooms and buds share one card per spray. The framework spec names tracks for bud, blossom and fruit but no card counts. If it has been built without them, add a per-tree `spray` channel with four counts, one size and one colour in its leaf finish.

### What it provides

`ctx.get('tree-hackberry')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, recorded name, raw diameter, drawn diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, r, sprays drawn, flower cards, fruit sprays, fruit colour, gall class, broom flag and mean leaf colour |
| `sizeFor(form, d)` | Height, crown radius and crown base from the curves |
| `fruitFall(id, from, through)` | Fruit sprays shed between two instants, including January to March |
| `coverage()` | Counts by city, form, size rule and unresolved record |

An unknown ID, form or diameter that is not a positive number throws a `RangeError`. The feature host has no event bus, so the service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-hackberry/ready`. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

Except for tree-framework, city-tree-inventory and seasonal-phenology, the items below have no code today. Each hook is an offer to them, and no check here depends on them.

- **fall-colour** gets matching colours and 288 ordered sprays. It decides colour while K is above 0 and cover from 1 September to 1 January.
- **spring-bloom-sequence** reads flower intensity and may replace the flower channel through `setSeason`.
- **fallen-leaves**, **airborne-seeds-and-petals** and **fallen-branches-and-tree-litter** own everything that has left the tree. They read `fruitFall` for hackberry instead of the shared October window.
- **winter-trees** gets bud, twig, fruit and broom cards and full limb geometry for snow.
- **songbirds** and **squirrels-and-chipmunks** can read `state(id).fruitSprays` to find winter food. They change nothing here.
- **young-planted-trees** uses `sizeFor` below 14 cm and owns stakes, guards and the 294 sites still to be planted.
- **tree-climbing** uses the framework's climb sockets, which young hackberries are too thin to offer.
- **tree-pruning-and-utility-clearance** cuts through `updateTree`. **Tree-stumps-and-removals** takes over a removed tree with its species and diameter.
- **private-and-woodlot-trees** and **cemetery-trees-and-grounds** can register trees with the same keys.

### Existing code

Add one line to `src/main.ts`: a `hackberryQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The build finds `thing.ts` by itself, so no feature list needs an entry.

Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes, the random orange crowns and the flight's painted trees. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.hackberryQA`. Its overrides live in memory only. A page reload or a feature restart clears them, except that `fail` and `hold` are kept in the module so that they survive a restart. All of this item's file loads happen in `setup`, so a forced failure needs `walk.things.stop()` and then `walk.things.restart()`, which restart every feature. That also clears the clock pin, the environment fixture and the phenology departures, so set them again before comparing.

- `form(id, key, d)` replaces one tree at the same root, with no legacy height or fit. `restore(id)` undoes it.
- `galls(id, class)`, `fruit(id, value)` and `broom(id, value)` force those draws.
- `fail(stage)` makes the next `mesh` or `texture` load fail, or the next `calendar` registration throw. `fail('mesh', form)` picks one form.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the species registration without a restart, so the framework's fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, the drawn ring radius, the bark values at 1.3 m, the submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-hackberry', adapter)`. Its `prepare` takes lists of the same `form`, `galls`, `fruit` and `broom` settings from the case's `fixtures`, `ready('ready')` returns the service's promise, `observe` returns the staged trees and `dispose` undoes every override. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Form | Waterloo | Kitchener | Total |
|---|---|---|---|
| Spreading | 1,642 | 2,569 | 4,211 |
| Columnar | 40 | 0 | 40 |
| All | 1,682 | 2,569 | 4,251 |

The Waterloo query is `STATUS='Existing' AND LATIN_NAME LIKE 'Celtis occidentalis%'`. The Kitchener query is `STATUS='ACTIVE' AND SPECIES_LATIN='Celtis occidentalis'`. The three contradictory Waterloo rows are not counted. The wishlist calls all of these young street trees, which is only partly right. In Waterloo 965 of the 1,682 are type Street, 700 stand in parks, 9 in cemeteries and 8 at facilities. In Kitchener 1,729 of 2,569 are roadside.

Waterloo has 905 measured diameters with a median of 3 cm, and 777 clear rows have none. Kitchener has 1,806 with a median of 12 cm, and 763 have none or zero. Largest groups are RIM Park (110) and the Bechtel reserve park (70) in Waterloo, and Doon South (389) and Laurentian West (237) in Kitchener. The largest believable tree is 95 cm, on the golf course at 500 Doon Valley Drive.

A further 294 hackberry sites are listed but not planted: 91 Proposed in Waterloo and 143 Planned Planting plus 60 Potential Planting in Kitchener. Draw no tree there. Waterloo also lists 101 Stumped, 8 To Be Removed and 2 To Be Stumped rows, and Kitchener 196 REMOVED. The inventory decides whether any of those still stands.

In the present world 65 Waterloo rows share a root with a tree already on the map: 60 spreading and 5 columnar. 44 have a diameter and 21 do not. 158 Existing rows fall inside the 3,584 m square covered by the ground-cover map, so up to 93 more could be placed by city-tree-inventory where walkable ground exists. No Kitchener tree is inside yet. This item binds to every page as it arrives and invents no tree.

Milestone 1 adds `node tools/things/tree-hackberry/census.mjs OUT`. It reads the inventory's pinned releases, which the inventory item must build first, and prints this table, the size rule used by each row and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** A young spreading tree is a loose upright oval on a clear stem. At 62 cm it is a broad open crown, 14/19 = 0.74 as wide as it is tall, with a leader still visible in winter. The columnar form is 0.27 as wide as it is tall. The two must be recognisable as black silhouettes.

**Surfaces.** Register bark and leaves as overrides of the material library's `vegetation` recipe. Use roughness 0.85 for bark, 0.80 for both leaf sides and 0.45 for ripe fruit. These are chosen for dry cork, a sandpaper leaf and a smooth fruit skin. Use zero metalness. There is no text or marking. Wear is limited to galls, curled tips on 5 percent of aged leaves and wrinkled winter fruit.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a height mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB. In uncompressed RGBA8 they use 44.739240 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels. Fourteen are used: two leaf patches, one gall mask, twig and buds, flowers, fresh fruit, wrinkled fruit, witches' broom, smooth bark, two of warted bark, two of ridged bark and the cut face. Two are spare. A 0.48 m leaf patch across 504 pixels gives 0.95 mm per pixel, so a blade is 95 pixels long. Use the height mask to darken the sides of warts and ridges.

**Variants.** Export spreading and columnar habits in A and B at three levels. That is 2 × 2 × 3 = 12 level files. Colour, bark stage, fruit, galls and brooms are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| Leader, 10 sides × 8 segments | 160 | |
| Roots, 6 × 24 | 144 | |
| Limbs, 12 × 6 sides × 4 segments | 576 | |
| Laterals, 36 × 4 sides × 2 segments | 576 | |
| Shoots, 72 × 3 sides × 2 segments | 864 | |
| All wood | 2,320 | 600 |
| Leaf sprays | 288 × 16 = 4,608 | 72 × 16 = 1,152 |
| Flower, fruit, broom or bud cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 8,080 | 2,040 |

These counts are a design, since no model has been exported. The framework spec's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 4 variants × 3 levels × 2 surfaces = 24 per pass. The 2 MB limit for mesh buffers is chosen and not measured, so measure the first export and correct it if needed.

**Worst case.** If all 65 bound trees were visible at one level, one pass would draw 65 × 8,080 = 525,200 triangles at L0, 132,600 at L1 or 520 at L2. The framework chooses the level, so the L0 figure is a limit and not a target. With both cities loaded, L2 costs 4,251 × 8 = 34,008 triangles.

**Distance.** Within 3 m the player sees single warts, teeth, galls and fruit. At 30 m the crown is loose, with visible sky and alternate limbs. From the flight a young row reads as small separate dull green crowns. Merge detail only where the framework's image rule passes.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the young hackberries on Lester Street",
    "goal": "Export the spreading variants with smooth, warted and ridged bark and rough alternate leaves, register the species with the finished tree framework, add the size rule hook, apply the growth curve, handle failed files, and show the mapped street trees with collision and test controls in the running game. Until milestone 2 columnar trees use the framework's fallback shape."
  },
  {
    "title": "Add the columnar form at the Recreation Complex",
    "goal": "Export the columnar variants, bind the mapped columnar rows, and show both forms from sapling to full size with the correct outline, fitted crowns and fallback."
  },
  {
    "title": "Carry the hackberry through the year",
    "goal": "Register the fruit calendar and drive opening leaves, small flowers, galls, ripening fruit, light yellow autumn colour, leaf drop and winter fruit, including jumps, new year, failure and restart. Until then the trees follow the framework's fallback calendar and carry no fruit."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. What works today is the capture harness, `walk.phenologyQA`, `walk.clockQA`, `walk.environmentQA`, travel and the old trees and colliders on the same rows. Expected numbers come from the rules above, the present code and the map data. The positions, ground heights and clear camera arms below were computed from the map files and the present physics code, and nobody has yet looked at the views.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case, as `tools/world/findings/spec-tree-framework/baseline.mjs` does, and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. A case holds one date, so every date below is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-hackberry/ready` to the case's `wait` list. The last two exist only once those items register their capture adapters. The harness empties its own capture queue. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Street.** The player stands on the walk beside Lester Street at (587.24, −446.47), ground 13.347, yaw 0.5003 facing north-west along the walk, pitch 0.12.
- **Street Wide.** The camera is at (592, 30, −420), yaw 0.5003, pitch 0.25.
- **Trunk.** The camera is at (580.377, 14.674, −455.840), yaw 2.0711, pitch 0. It is 1 m from the axis of row 2668 and 0.9 m above that tree's ground of 13.774.
- **Under.** The same camera at height 14.9 with pitch −1.10, looking up into the crown.
- **Recreation.** The player stands on the path at (826.5, 626.85), ground −3.889, yaw 3.6688 facing south-east along the path, pitch 0.12.
- **Recreation Wide.** The camera is at (850, 12, 630), yaw 2.2, pitch 0.22.

From Street, row 2751 is nearest, about 7 m from the camera on the left, and its top is outside the picture. It hides part of row 2668, and row 2668 hides part of row 2758. Judge whole crowns from Street Wide. From Recreation, row 2642 is nearest, on the right.

| Row | Asset ID | Form | Position | Height | d |
|---|---|---|---|---|---|
| 2751 | 10358099 | Spreading | (583.81, −447.92) | 7.28 | 6 |
| 2668 | 10358075 | Spreading | (579.50, −455.36) | 4.35 | 6 |
| 2758 | 10358096 | Spreading | (575.21, −463.03) | 4.35 | 6 |
| 2656 | 10358219 | Spreading | (572.45, −468.66) | 4.35 | 6 |
| 2682 | 10358062 | Spreading | (547.96, −513.59) | 4.15 | 10 |
| 2642 | 10352451 | Columnar | (824.47, 628.96) | 5.35 | 9 |
| 2658 | 10352357 | Columnar | (830.25, 638.09) | 5.02 | 8 |
| 2636 | 10352314 | Columnar | (836.95, 649.45) | 5.35 | 9 |
| 2826 | 10352356 | Columnar | (842.52, 658.47) | 5.02 | 8 |

### Checks

1. **Milestone 1, player view.** At Street capture the player view, Trunk and Under at 0 s. Row 2668 reports the spreading form, a supplied d of 6 cm, a ring radius of 0.030 m, a crown radius of 1.10 m and a crown base of 1.50 × 4.35/4.90 = 1.3316 m. Row 2751 keeps its height of 7.28 m, so its base is 1.50 × 7.28/4.90 = 2.2286 m. Trunk shows pale, mostly smooth bark with a few warts, reporting warts = 2/12 = 0.167 and ridges = 0. Under shows limbs leaving one at a time and lopsided, toothed leaves in two rows. The leaf colour is #6f8f4e. No tree is orange, no leaf card has a visible edge and no root lies on the walk.

2. **Milestone 1, wide view and growth.** Capture Street Wide at 0 s. Rows 2751, 2668, 2758 and 2656 stand in one line between the road and the walk, all inside the frame. At 1, 2, 3, 4 and 5 s call `walk.hackberryQA.form` on `w-10358075` with `hackberry` and 3, 13, 22, 62 and 90 cm, capturing Trunk and Street Wide each time. Expect heights 3.40, 7.50, 10.20, 19.00 and 22.50 m and ring radii 0.015, 0.065, 0.110, 0.310 and 0.450 m. The bark at 1.3 m, where the reported thickness is d, goes through these stages:

   | d | Warts | Ridges |
   |---|---|---|
   | 3 | 0 | 0 |
   | 13 | 0.750 | 0.036 |
   | 22 | 1 | 0.357 |
   | 62 and 90 | 1 | 1 |

   Blades stay 0.09 by 0.05 m each time. In the exported model at 22 cm, a side projection with the crown filled in shows 15 to 35 percent sky. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** Pass records straight to the profile's `infer` function, so the map does not change. `w-10311624` has no diameter and a height of 10.83 m, and gives 22 + 10 × 0.63/3 = 24.10 cm. A copy of `w-10358053` with its diameter and height removed and type Street draws 23.59 cm. The Kitchener record of 231 cm draws 14.65 cm, keeps 231 as its raw value and is listed for review. A supplied 60 cm stays 60 cm. Then test the live collider of row 2668. This circle exists today, and the framework keeps it for legacy rows. The legacy rule gives 0.326 × 4.35 × 0.1 × 0.669 = 0.09487 m. With a 0.05 m probe 1 m above ground on the east side, expect contact at 0.14387 m and clearance at 0.14587 m from the axis. In a second case with the environment fixture's wind at [5,0] m/s, sample 0, 0.5 and 1.35 s of animation time with the framework's `walk.treeQA.setTime`. No point moves more than 0.291015 × 0.034 × 5 = 0.0495 m from branch bending, before the framework's leaf flutter. The trunk does not move.

4. **Milestone 2, player view.** At Recreation capture the player view at 0 s. Rows 2642, 2658, 2636 and 2826 report the columnar form with their supplied diameters. Row 2642 has a crown radius of 0.6533 + (3/7) × 0.3467 = 0.8019 m. Its curve height is 6.0143 m and its curve base 0.9021 m, so its drawn base is 0.9021 × 5.35/6.0143 = 0.8025 m. Limbs rise steeply and one at a time from a straight leader. Bark is warted and the leaves match those on Lester Street.

5. **Milestone 2, wide view.** From Recreation Wide capture 0 s, where all four columnar trees are in frame. At 1, 2 and 3 s set row 2636 to `columnar-hackberry` at 13, 32 and 62 cm and row 2658 to `hackberry` at the same sizes. The columnar heights are 7.50, 13.20 and 13.716 m with radii 1.00, 1.76 and 1.8288 m. The spreading heights are 7.50, 13.20 and 19.00 m with radii 2.45, 4.70 and 7.00 m. Hide the leaves with the framework's mask, then draw the crowns in solid black. The two forms can be told apart in all three images at each size. In a separate case with `when` 2026-07-16T21:30:00-04:00, the crowns still show leaf shading and get no light of their own.

6. **Milestone 2, edge case.** Pass every distinct Latin and common name pair for the 4,251 rows and the three contradictory rows to the inventory's resolver, then to this item's table. The species key alone gives the spreading form, the species key with habit `columnar` gives the columnar form, none is left over, and the three rows follow the inventory's decision. Row 2642 stays inside its fitted crown, and rows with no fit are unchanged. At Recreation call `fail('mesh', 'columnar-hackberry')`, then `walk.things.stop()` and `walk.things.restart()`, and wait for `ready`. The restart must succeed with every other feature running. Expect every columnar tree on the framework's spreading template with this item's columnar sizes, row 2658 at 5.02 m, one report for the form, solid trunks and unchanged spreading trees. Reload the page, which clears the failure, and expect the columnar trees.

7. **Milestone 3, player view through the year.** At Street set rows 2668 and 2758 to `hackberry` at 22 cm. Force fruit on and galls heavy on row 2668, and fruit off and galls clean on row 2758. Put all of these in the `tree-hackberry` fixture and use a separate case at 12:00 on each date. Capture the player view, Under and Street Wide, because row 2668 hides much of row 2758 in the player view.

   | Date | Expected on row 2668 |
   |---|---|
   | 16 January 2026 | No leaves, floor(28.8 × 53/68) = 22 wrinkled fruit sprays, zigzag twigs and flat buds |
   | 15 May 2026 | G = 0.5, 144 leaf sprays, colour #90a555, floor(288 × 2/7) = 82 flower cards |
   | 20 May 2026 | G = 0.625, 180 leaf sprays, 288 flower cards |
   | 16 July 2026 | 288 leaf sprays, 144 green fruit sprays at 42/72 = 0.583 of full size, full galls |
   | 16 September 2026 | r = 0.5, 144 fruit sprays, fruit #b5532c |
   | 1 October 2026 | r = 1, 144 fruit sprays, fruit #3b1f33, leaves still #6f8f4e |
   | 8 October 2026 | K = 0.5, leaves #a4a84e without fall-colour, 133 fruit sprays |
   | 2 November 2026 | D = 0.5, 144 leaf sprays of #d0c060 without fall-colour, 97 fruit sprays |
   | 21 November 2026 | D = 1, no leaves, 70 fruit sprays |

   On 16 January the fruit is full size and #3b1f33 darkened by 15 percent, not green. Row 2758 has the same leaves and no fruit or galls. If fall-colour has been built by then, its own colours and cover decide on 8 October and 2 November.

8. **Milestone 3, wide view.** Use new cases without the `tree-hackberry` fixture. From Street Wide capture 15 May, 16 July, 8 October, 2 November and 21 November at 12:00. The row is light green, dull green, yellow-green, light yellow and thinner, then bare. No tree of 5 or 6 cm bears fruit. Then pass IDs straight to the draw functions in `season.ts`, which need no loaded tree. For 2026 `w-10358062` has a gall hash of 0.777780 and is heavy, `w-10358075` has 0.390303 and is light, and `w-10358029` has 0.004066 and is clean. For 2027 `w-10358075` has 0.628415 and becomes heavy. At 10 cm `w-10358062` has a fruit hash of 0.456696 and bears. `w-10352357` at 8 cm has 0.132305 and bears, and `w-10352356` at 8 cm has 0.827018 and does not. The broom hash of `w-10358062` is 0.059176, but the tree is below 14 cm, so it has none. At Street, `form` at 22 cm gives that tree six broom cards.

9. **Milestone 3, edge case.** At Street set row 2668 to `hackberry` at 22 cm with fruit on, and move between dates with `walk.clockQA.pin`. Call `walk.phenologyQA.setDepartures(0, 2)`, which shifts autumn by +4 days. At noon on 1 October K = 0, r = 26/30 = 0.867 and the fruit is #6e3331. On 24 December at noon s = 1 and 28 sprays remain. Set them to (0, −2) and expect r = 1 at noon on 27 September. With departures (0, 0), jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect 28 ripe, full-size fruit sprays on both sides and no leaves. At noon on 10 March 2027 expect none. The sum of `fruitFall` from 1 September 2026 to 10 March 2027 is 144 sprays. The shared `hackberry` profile still gives its own October window. Then, in a new case on 16 July, call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start is waiting, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, call `walk.things.restart()` and wait for `ready`. Expect one set of trees, one collider each, two registered fruit records and no late change. Finally call `fail('calendar')`, stop and restart again, set departures to (0, 0), set row 2668 as before and pin 16 September at 12:00. Expect r = 0.5 from the table dates, one report and every other feature running.

10. **Milestone 4, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 1,642 + 40 = 1,682 in Waterloo, 2,569 in Kitchener and 4,251 in all, with every row given one form. Waterloo has 905 supplied and 777 inferred diameters. Kitchener has 1,805 supplied, 1 rejected as impossible and 763 inferred. In the present world expect 65 bound legacy rows, 60 spreading and 5 columnar, 44 supplied and 21 inferred by rule 2. Load every page in key order and in reverse, and expect the same ID set with no duplicate. The 294 unplanted sites have no tree. Then return to Street Wide and expect the image from check 2 at 0 s. List Kitchener pages without walkable ground and check their records in a detached reader.

11. **Milestone 4, reduced against full detail.** From Street, Street Wide, Recreation Wide and the recorded travel flight from Street to (836, 646), capture the automatic image and the forced full-detail image from the same frozen state. The trip is sqrt(248.76² + 1092.47²) = 1,120.4 m. The present flight formula gives 370 + 0.16 × 1,120.4 = 549.3 m, so it rises to its 545 m limit. For the flight alone, turn reduced motion off and restore the native timers that the harness replaced, as the framework's probe does, then call `walk.travel(-1, {x: 836, z: 646, yaw: 0, pitch: -0.15, label: 'Recreation'})`. With reduced motion on the player arrives at once and no flight is drawn. Repeat with rows 2668, 2758 and 2658 at 22 and 62 cm on 16 July, 20 May, 2 November and 16 January. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. No crown may change size, colour or position when its level changes. At least one tree must use L1 and at least one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

12. **Milestone 4, performance.** At Street, 16 July, with the unchanged map trees, time the player render the way the framework's probe does: `walk.render` through a one-pixel `readPixels`, five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it, because the replacement does not advance. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build. The first set is the baseline, because no timing exists yet for this view. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. Hackberries use at most 8,080, 2,040 and 8 triangles per tree at L0, L1 and L2, and at most 24 draws per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 2 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and the removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, contradictory names, the 231 cm record and new trees.
- **seasonal-phenology** owns the shared dates. **Fall-colour** owns autumn colour within a crown when installed.
- **fallen-leaves**, **airborne-seeds-and-petals** and **fallen-branches-and-tree-litter** own leaves and fruit after they leave the tree.
- **young-planted-trees** owns stakes, guards and unplanted sites. **Tree-stumps-and-removals** and **tree-pruning-and-utility-clearance** own stumps and wire cuts.
- **private-and-woodlot-trees** owns hackberries that no city inventory lists.
- The wildlife items own birds and squirrels eating the fruit.
