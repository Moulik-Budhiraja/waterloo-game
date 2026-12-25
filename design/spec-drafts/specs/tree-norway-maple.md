# Norway maple, including Crimson King and columnar forms

## Summary

Norway maples in Waterloo and Kitchener look like Norway maples, at the size, form and colour recorded for each one. Older streets have broad, dense crowns on short ridged trunks. Dark purple crowns stand among the green ones, and narrow columnar trees and small grafted globes appear where the inventories list them. The trees flower yellow-green before their leaves open, carry flat paired keys, pick up black tar spots in late summer, stay green into November and drop their leaves late in the month. All 21,844 standing records share one species profile, six exported variants and one small texture set. The tree framework draws them, moves them in the wind and hands them to the flight camera.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory and fall-colour are written specs with no code. The game now draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds, gives a random 4.8 percent of broadleaf trees orange leaves in every month, and hides trees beyond 440 m. Every framework or inventory function named below is therefore a promise in its spec. Build all three framework milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It holds 5,897 rows with STATUS Existing and a Latin name containing platanoides. Take species, form, position and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It holds 15,947 ACTIVE Acer platanoides rows in eight named forms. Take the form, position, MAP_DBH_CM and OVERHEAD_HYDRO.
- `public/assets/campus.json`, read 24 December 2026. It supplies the root, height and crown fit of each of the 403 Norway maples that already stand in the walkable world.

### Size and shape

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016, with its [report PSW-GTR-253](https://www.fs.usda.gov/psw/publications/documents/psw_gtr253/psw_gtr_253.pdf). The Northeast region has 42 measured Acer platanoides from 2.7 to 120.7 cm. Take its height, crown diameter and crown height equations. The adjusted R² values are 0.882, 0.921 and 0.821.
- [UK urban crown allometry study](https://www.forestalmaderero.com/wp-content/uploads/2019/08/Defining-the-allometry-of-stem-and-crown-diameter-or-urban-trees.pdf), copy uploaded in August 2019. Fifty Norway maples average a crown diameter 25.98 times the stem diameter. At 41 cm that is 10.65 m, against 10.06 m from the USDA equation, so the two agree within 6 percent.
- [HortGuide, Acer platanoides](https://hortguide.com/library/plants/acer-platanoides/), read 24 December 2026, no page date recorded. It gives height by spread in feet: Columnare 35 × 15, Crimson King 40 × 35, Royal Red 40 × 30, Globosum 15 × 18 and Emerald Queen 50 × 40. It describes Schwedleri as purplish red becoming dark green. Crimson King and Royal Red turn maroon to reddish bronze in autumn, and Emerald Queen has a reddish tint in spring.
- [Cornell Woody Plants, Crimson King](https://woodyplants.cals.cornell.edu/cultivar/1912) and [Globosum](https://woodyplants.cals.cornell.edu/cultivar/1908), read December 2026, undated. Crimson King opens bright crimson, deepens to maroon and stays maroon all season. Globosum is a compact round crown to 18 feet, usually grafted at about 6 feet (1.83 m).
- [University of Florida, Columnare](https://ask.ifas.ufl.edu/publication/ST031). Only a search summary was read, because the page did not open here. It gives 50 to 60 feet by 15 to 20 feet and short side branches that grow almost level. Nursery figures in the same results run from 35 to 40 feet by about 15 feet.

### Leaves, flowers, fruit and dates

- [Go Botany, Acer platanoides](https://gobotany.nativeplanttrust.org/species/acer/platanoides/), read December 2026, undated. Blades are 100 to 150 mm long and 100 to 180 mm wide, bark is grey and ridged, flowers are yellow to green corymbs, and the two fruit wings open to 170 to 180 degrees.
- [Wikipedia, Acer platanoides](https://en.wikipedia.org/wiki/Acer_platanoides), read December 2026. Leaves have five lobes and stalks of 80 to 200 mm. Corymbs hold 15 to 30 flowers, wings are 30 to 50 mm long, buds are shiny red-brown and the grey-brown bark is shallowly grooved.
- [University of Maryland Extension, Norway maple](https://extension.umd.edu/resource/norway-maple), updated 3 November 2026. Leaves are opposite with five to seven pointed lobes, flowers come before the leaves expand, the crown is rounded to somewhat broad, autumn colour is yellow, and the keys often stay on into winter.
- [Ohio Plants, Norway maple](https://dendro.ohioplants.org/norway-maple/), read December 2026, undated. Flowers are about 8 mm wide and buds are plump and purple.
- [Cornell Tree IPM, tar spot](https://blogs.cornell.edu/treeipm/2015/09/02/tar-spot-of-norway-maple), 2 September 2015. The spots are noticed from midsummer, are clear by late summer and do not harm the tree.
- [Tar spot of maple, Hsiang, Tian and Sopher, Guelph](https://canadiantreefund.org/wp-content/uploads/2018/08/2008-Maple-Tar-Spot.pdf), 2008. Infection happens from late May to late June. Large black blotches show on yellowing Norway maple leaves in southern Ontario, and a spot can be several centimetres across.
- `src/things/seasonal-phenology/`, read 24 December 2026. It already holds dates for every form listed here.

This item adds no player action, so no reference game footage was timed.

## Player experience

The player walks along Shakespeare Drive in July. Each front lawn has a maple with a trunk as thick as a thigh. The trunk is clear to a little above head height, then splits into several strong limbs that rise at an angle. The crown above is a broad dome, so dense that only small chips of sky show through, and the shade below is deep. Close up, the bark has shallow ridges that cross into long diamonds. A leaf is wider than it is long, with pointed lobes, and leaves and twigs sit in pairs.

On some streets one crown in four is dark maroon among green neighbours. A columnar maple looks like a tall closed umbrella. A globe maple is a ball of leaves on a straight pole, with a visible swelling where the two were grafted.

In the last days of April the bare twigs are covered in small yellow-green flower clusters, and the whole crown looks lime against the sky. In summer flat paired keys hang below the leaves. By September many leaves carry black spots the size of a coin. In mid-October, when sugar maples are orange, these maples are still completely green. They turn yellow in the second week of November and are bare by the end of the month. Purple trees turn a dull bronze-maroon. In January the paired twigs and plump red-brown buds stand out against the sky.

A good version can be recognised by its outline before the leaves are visible. These results are bad:

- A round green ball on a stick, or a crown open enough to see the houses through it.
- Leaves that grow larger as the tree grows, or a sapling with giant leaves.
- Every street maple drawn as a sapling because its diameter is missing.
- Purple trees that are green in July, orange in October or black at dusk.
- Every crown on a street with the same black spots.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason given beside them or at the head of their table.

### Forms

Register one species, `acer-platanoides`, with the cultivar overrides below. The keys are those already in seasonal-phenology. They differ from the inventory's, which hold `acer-platanoides` plus an optional cultivar key and an optional habit. Keep one table in `profile.ts` from the inventory's cultivar key and habit to a form and a phenology key. Phenology's `identify` resolves the pair for `red-variety`, `crimson-king`, `royal-red`, `schwedleri`, `columnare`, `globosum` and `emerald-queen`. It takes no habit, so Waterloo's columnar trees would come back as `norway-maple`, with the right dates and the wrong form. The table must map that habit to `columnar-norway-maple`. An unlisted cultivar uses the green form and appears in `coverage` as unresolved.

| Form | Keys | Shape |
|---|---|---|
| Green | `norway-maple` | Species curve, spreading |
| Emerald Queen | `emerald-queen` | Species height, crown radius × 0.90, arms 8 degrees steeper |
| Purple | `purple-norway-maple`, `crimson-king`, `royal-red` | Species height, radius and crown base × 0.90 |
| Schwedleri | `schwedleri` | Species curve, spreading |
| Columnar | `columnar-norway-maple`, `columnare` | Narrow curve |
| Globe | `globe-norway-maple` | Grafted curve |

The Emerald Queen factor follows its 50 × 40 foot outline, narrower than the species. The purple factor is chosen because the listed 40 foot height is reached at (12.19/0.9 − 3.16827)/0.19507 = 53.2 cm, a normal mature diameter here. Kitchener records 3,862 trees only as Red Variety. Draw them with the purple form and keep the recorded name. Never relabel them Crimson King.

### Growth

The species equations are

    height          = 3.16827 + 0.19507 d
    crown diameter  = 1.05784 + 0.25365 d − 0.00083 d²
    crown height    = 2.1127 + 0.09666 d + 0.00067 d²
    crown base      = height − crown height

They rise throughout the range used, since the crown diameter would peak only at 0.25365/(2 × 0.00083) = 152.8 cm. Supply these knots to the framework, which interpolates between them. Each cell gives height / crown radius / crown base.

| d (cm) | Species | Purple |
|---|---|---|
| 3 | 3.7535 / 0.9057 / 1.3448 | 3.3781 / 0.8151 / 1.2103 |
| 8 | 4.7288 / 1.5170 / 1.8000 | 4.2559 / 1.3653 / 1.6200 |
| 14 | 5.8993 / 2.2231 / 2.3020 | 5.3093 / 2.0008 / 2.0718 |
| 25 | 8.0450 / 3.4402 / 3.0971 | 7.2405 / 3.0962 / 2.7874 |
| 41 | 11.1661 / 5.0311 / 3.9641 | 10.0495 / 4.5280 / 3.5677 |
| 61 | 15.0675 / 6.7210 / 4.5655 | 13.5608 / 6.0489 / 4.1090 |
| 90 | 20.7246 / 8.5817 / 4.4855 | 18.6521 / 7.7235 / 4.0369 |

The columnar form uses the species height with a ceiling of 15.0 m, a radius of 0.214 of height and a crown base at 0.22 of height. The radius is half of 15/35 from HortGuide. The ceiling lies between the nursery and Florida figures and is chosen. Use the species knot diameters plus an added knot at 60.65 cm, where the ceiling begins, since (15 − 3.16827)/0.19507 = 60.65.

| d (cm) | Columnar height / radius / base |
|---|---|
| 3 | 3.7535 / 0.8032 / 0.8258 |
| 14 | 5.8993 / 1.2624 / 1.2978 |
| 41 | 11.1661 / 2.3896 / 2.4566 |
| 61 and 90 | 15.0000 / 3.2100 / 3.3000 |

The globe form is grafted at 1.83 m, so its trunk stays short and its crown stops growing at Cornell's 18 feet. The mature row matches HortGuide's 15 × 18 feet. The other rows are chosen to lead up to it.

| d (cm) | Globe height / radius / base |
|---|---|
| 3 | 2.60 / 0.45 / 1.75 |
| 14 | 3.50 / 1.35 / 1.75 |
| 29 | 4.57 / 2.74 / 1.75 |
| 41 | 5.10 / 2.90 / 1.75 |
| 61 and 90 | 5.49 / 3.00 / 1.75 |

Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem, as the framework specifies. The smallest Kitchener record is 1 cm and the largest is 216 cm, giving ring radii of 0.005 and 1.08 m.

### Which size a tree gets

Nearly all Waterloo street rows have no diameter. Only 195 of 5,359 have one, so 5,164 do not. The framework's general rule for missing sizes would make many of these mature trees thin, because it was written for no particular species. Use this order for each Norway maple.

1. A usable inventory diameter wins. Usable means above 0 and at most 250 cm. Use it unchanged. If the tree also has a legacy height, keep that height.
2. With a legacy height and no usable diameter, invert the form's own height curve. For the green form this is d = (H − 3.16827)/0.19507, clamped to 3 through 90 cm. For the purple form divide H by 0.90 first. On a flat part of a curve use the smallest diameter that reaches the height.
3. With neither, draw a diameter from the table below.

For the 403 legacy trees rule 2 gives 7.75 to 82.24 cm with a median of 34.05 cm, and never reaches a clamp. The 106 trees with both readings test the rule. Its mean error is −7.6 cm and its mean absolute error is 17.8 cm. The general rule scores −20.0 and 22.4 cm. Mark every result `inferred` and never show it as a measurement.

For rule 3 compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `norway-diameter`, divided by 4294967296. Interpolate linearly between these measured quantiles in centimetres.

| Population | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| Waterloo street, green | 5 | 12 | 20 | 30 | 44 | 58 | 72 | 82 | 97 | 109 |
| Waterloo other, green | 3 | 14 | 20 | 29 | 37 | 47 | 59 | 67 | 80 | 90 |
| Kitchener green, Schwedleri | 1 | 16 | 21 | 29 | 38 | 49 | 60 | 67 | 80 | 216 |
| Purple forms | 1 | 13 | 17 | 25 | 33 | 40 | 48 | 52 | 61 | 110 |
| Columnar, both cities | 4 | 12 | 16 | 23 | 31 | 39 | 45 | 49 | 57 | 196 |
| Globe | 2 | 12 | 14 | 19 | 25 | 29 | 34 | 37 | 42 | 53 |
| Emerald Queen | 4 | 4 | 4 | 5 | 5 | 8 | 9 | 10 | 10 | 11 |

The Waterloo street row comes from 175 measured trees and averages 45.2 cm. Waterloo has only 21 measured columnar trees and 12 of them are 5 cm, so use Kitchener's 702 instead. For example, `w-10120762` has u = 0.282296 and would draw 30 + 14 × 0.032296/0.25 = 31.81 cm if it had no legacy height.

### Trunk and limbs

- Use the framework's stem ring at 1.3 m, foot flare, taper and collision without change.
- Give every variant twelve primary limbs in six opposite pairs. Each pair is turned 90 degrees from the pair below, with a fixed offset of up to 8 degrees per limb. Variant B starts 45 degrees around from variant A and uses different offsets. Take both offset sets from the material hash of the variant name and limb index, so exports repeat.
- Give each limb four laterals in two opposite pairs at 45 and 80 percent of its length. Give each lateral a fork of two shoots at its tip and each shoot three leaf sprays. This is 12 × 4 × 2 × 3 = 288 sprays, the framework's broadleaf count, so autumn ordering works unchanged.
- Place the six pairs at the live crown fractions and angles from vertical below. They are chosen to match each outline.

| Pair | Spreading: fraction, angle | Columnar: fraction, angle | Globe: fraction, angle |
|---|---|---|---|
| 1 | 0.02, 62° | 0.02, 24° | 0.00, 78° |
| 2 | 0.10, 56° | 0.12, 23° | 0.02, 64° |
| 3 | 0.20, 50° | 0.24, 22° | 0.04, 50° |
| 4 | 0.32, 44° | 0.38, 20° | 0.06, 38° |
| 5 | 0.47, 36° | 0.54, 18° | 0.08, 26° |
| 6 | 0.64, 28° | 0.70, 16° | 0.10, 12° |

- End each limb at 75 percent of the local crown radius or where it meets 0.96 of the crown profile, whichever comes first. At 41 cm the steepest spreading pair meets the profile at about 0.93 of the live crown, so no limb leaves the top.
- Give each limb 0.45 of the parent radius at its base. The framework's 0.35 is too thin for the heavy low limbs of this species. At 41 cm and the crown base this gives a limb about 0.14 m thick, strong enough for tree-climbing to accept.
- Columnar laterals are short and stand at 80 degrees from vertical, following the Florida description. Spreading laterals leave the limb at 45 degrees and globe laterals at 40 degrees.
- Give the globe a graft collar centred at 1.83 m, 1.25 times the local stem radius and 0.12 m tall, so it runs from 1.77 to 1.89 m. Measure the globe's limb fractions from 1.89 m to the top, not from the 1.75 m crown base. Every limb then grows from the grafted head, and only the leaf sprays hang down to 1.75 m.
- Use these crown profile multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1. Spreading is 0.55, 0.96, 1, 0.80 and 0. Columnar is 0.55, 0.92, 1, 0.80 and 0. Globe is 0.60, 0.95, 1, 0.80 and 0.
- Keep the framework's default wind weights 0.16, 0.24, 0.32 and 0.28.

### Bark

| Property | Value |
|---|---|
| Young bark | #8b7f70, smooth |
| Mature bark | #6f6558, ridges 20 to 35 mm apart and 4 to 8 mm deep, crossing into diamonds 80 to 200 mm long |
| Blend from young to mature | clamp((d − 8)/22, 0, 1), giving 0 at 3 cm, 0.5 at 19 cm and 1 at 30 cm and above |
| Twigs | #7b6a55, 3 to 5 mm thick |
| Buds | #6a3030, 6 mm long, one at the tip and one on each side |

These are chosen within the grey to grey-brown and shallow grooving of the botanical sources. Limbs and twigs use their own thickness in the blend, so a mature tree keeps smooth young wood at the ends.

### Leaves

- Draw blades 0.12 m long and 0.14 m wide with five main lobes and two small basal lobes, each ending in a few slender points. Both sizes lie inside Go Botany's range. The stalk is 0.10 m, and leaves sit in opposite pairs.
- Blade size never changes with d. A spray covers a radius of 0.18 of the crown radius, with a minimum of 0.12 m.
- Tile a repeating patch of four by four blades across the spray in physical units, 0.56 by 0.48 m, so a large crown does not stretch its leaves. Sample it with explicit gradients so the repeat leaves no line. Remove any blade cut by the spray edge.
- For trees of 20 cm and more, 5 to 20 percent of the leafed crown silhouette is sky in a side projection of the export. This range is chosen to be visibly denser than an ordinary street tree while leaving some holes. If it falls outside, adjust spray extent between 0.14 and 0.20 of crown radius.

| Colour | Green, Emerald Queen, columnar, globe | Purple | Schwedleri |
|---|---|---|---|
| Opening | #9db355 (Emerald Queen #a08a4c) | #8e2a35 | #7d2c36 |
| Summer | #759856 | #4a2a30 | #55502e |
| Turning | #a7a844 | #5a3428 | #5a3428 |
| Peak outer, inner | #dcb732, #dfc659 | #7a3a26, #6a3a2c | #7a3a26, #6a3a2c |
| Aged | #8a6a3a | #5a3a2a | #5a3a2a |

Summer and autumn colours equal those in [fall-colour](fall-colour.md), so the two items agree. The dark look of the green form comes from its dense shade and not from a darker leaf. Multiply the underside by 1.18 as the framework does.

### Through the year

Read every date from `plant(key, snapshot)` in seasonal-phenology, where the snapshot comes from `current()` or `at(instant)`. G, K, D, `cover` and `flower` are numbers from 0 to 1. `seeds` is a list with one number for each release window, and these keys have one window. All nine keys inherit the same dates. With no annual shift they are these.

| Event | Date |
|---|---|
| Leaves start to open, growth G = 0 | 25 April |
| Flowers | 26 April to 10 May, strongest 3 May |
| Fully leafed, G = 1 | 4 June |
| Colour starts, K = 0 | 5 November |
| Fully turned, K = 1, first leaves fall | 12 November |
| Bare, D = 1 | 27 November |
| Keys released | 1 to 15 October, strongest 8 October |

- **Opening leaves.** Draw floor(cover × 288) full sprays and grow the next one. For green and purple forms mix the opening colour to the summer colour by G in linear light. At G = 0.5 the results are #8ba656 and #722a33. Schwedleri holds its opening colour until G reaches 1, then mixes to its summer colour over the next 27 days. With no shift that ends on 1 July, matching the description that it turns green in summer. Halfway through it is #6b4132.
- **Flowers.** Show floor(flower intensity × 288) flower sprays, each a card 0.30 m square with four corymbs 60 mm wide. Colour them #c3cf4a. All forms flower. Phenology marks them as not showy, so publish no petal fall.
- **Keys.** A tree bears keys when the hash of its ID, a null byte and `norway-fruit`, made as in rule 3, is below 0.60. Globes never do. Use up to 144 key sprays per tree. Let size = clamp((G − 0.5)/0.5, 0, 1) and let s be phenology's `seeds[0]`, which is 0 until 8 October at noon and reaches 1 on 15 October at noon. Show floor(144 × (0.10 + 0.90 (1 − s))) sprays at that size while G is above 0. The 10 percent that remain follow Maryland's note that keys persist. Because G and s return to 0 on 1 January, show exactly 14 full-size dry sprays from 1 January to 1 March. Trees release no others. Each pair has two 40 mm wings opening to 175 degrees, #8fa05a in summer and #a98b5c from 1 October.
- **Tar spot.** Hash the ID, the calendar year in digits and `norway-tar-spot`, in that order with null bytes between. The year must not come last. FNV-1a barely mixes its final byte, and with the year last 98.9 percent of 20,000 test IDs kept the same class from 2026 to 2027. In this order 40.8 percent do, close to the 38 percent of independent draws. Below 0.20 the tree is clean, from 0.20 to below 0.70 it is light and from 0.70 it is heavy. Light trees mark 10 percent of blades and heavy trees 45 percent. A marked blade has 1 to 5 raised black spots, 10 to 20 mm wide, coloured #1b1815. Spots grow from nothing on 15 July to full size on 10 September. Dates follow Cornell. The shares are chosen so that neighbours differ.
- **Autumn.** When fall-colour is built and publishes for a tree, its values replace this item's on the colour and cover channels. The framework makes that choice, so this item never requires or looks for fall-colour. Otherwise set the whole crown to mix(summer, turning, 2K) for K below 0.5 and mix(turning, peak, 2K − 1) from 0.5, with peak the even mix of its two colours. On 10 November K = 5/7, giving #c1b246 for green and #653728 for purple. Then draw floor((1 − D) × 288) sprays, with no retained leaves.
- **Winter.** Show paired twigs and buds on the same small cards that carry flowers and keys. A flower or key spray replaces its bud card.

## States and edge cases

**Seasons are computed, never accumulated.** The states are phenology's own `state` names: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing. The annual shift of up to 4 days moves the dates above.

**New year.** Growth, colour and shedding all reset at midnight on 31 December. Cover is 0 on both sides, so the tree stays bare. Key sprays stay at 14 because of the winter rule. A tar spot class may change on 1 January, when no leaves are attached.

**Contradictory records.** Four Waterloo rows have the Latin name Acer platanoides with another common name: 10162657 (red maple columnar), 10162604 (sugar maple), 10192392 (Kentucky coffeetree) and 10112271 (pear). Another row is Acer rubrum called columnar Norway maple. City-tree-inventory decides these five. Draw this item's art only when it resolves them to `acer-platanoides`.

**Impossible diameter.** Waterloo 10121614 is recorded as 495 cm. The inventory holds it for review, so rule 2 applies. Its legacy height of 6.3 m gives (6.3 − 3.16827)/0.19507 = 16.05 cm.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. Five of the 403 legacy trees have a narrow crown fit that is smaller than their curve radius. Narrow the crown on that side and keep the stem.

**Overhead wires.** 424 of the 573 Kitchener globes stand under wires. Draw their natural shape. Tree-pruning-and-utility-clearance cuts any tree.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, flowers, keys, buds and spots with it. A globe cut below 1.83 m loses its whole crown. A dead standing tree shows bark and bare wood only.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. The tree does not move, and physics decides what happens to the body that hits it. Leaves, keys and twigs touch nothing. Walls, glass and floors affect queries as the framework defines.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. A purple crown at night is lit like any other surface and gets no added brightness.

**Loading failure.** One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` an error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. So load and check this item's files inside `setup`, before registering, and catch each error there. Allow each file 15 seconds, a chosen limit, then treat it as failed.

- If a habit's mesh fails, register that habit with the framework's spreading template and this item's sizes and colours. Report the habit once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's lobed leaf and bark cells with this item's colours.
- Phenology, the framework and the inventory are required features. If one is missing or fails to start, the game does not start, and no fallback here can run. If a call to `plant` throws while the game is running, catch it, use the dates in the table above with no shift and report it once. An error that escapes `update` makes the host release this item for the rest of the visit.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`: the species, the phenology subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released after an update error, the framework returns its trees to the fallback in the same frame, with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-norway-maple/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-norway-maple/`, and exports in `public/assets/things/tree-norway-maple/`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in the item's `requires`. `ctx.get` refuses a service that is not listed.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast`, change receipts and `walk.treeQA`. It owns meshes at run time, wind, collision, detail choice, damage and flight. This item calls `registerSpecies` and reads `tree` and `within`. The inventory stages the trees.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `standing(rect, signal)`, whose handles must be released, and `resolveSpecies`, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`, the cultivar key, the habit and the confidence of each dimension. `byMunicipalId` is offline only, so use it in the census and never in the game.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` once before it. A second subscription with the same owner is an error. Change nothing there.
- **asset-pipeline and material-library, built.** Use `readAsset` and `loadLevel(asset, variant, level, signal)`, with the recipe budget `section`, which allows 2,048 pixel textures. Use `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and rejects an id already in use.
- **level-of-detail and wind-field, built**, through the framework.

Three needs go beyond what the framework spec promises. Each is a small addition to another item, made in the milestone named.

1. **Species size rule, milestone 1.** The framework and inventory both estimate missing sizes with a general formula, and the inventory passes its estimate to `stageTree` itself. This item is not in that call and cannot wrap it. Add an optional `infer(record)` function to the framework's species profile. The inventory calls it before passing dimensions, and only for values whose evidence says they came from the general formula. It never changes a supplied, mapped or reviewed value. Species must be registered before the first tree is staged, so the inventory waits for registration or stages its Norway maples again when `infer` arrives. Checks 1 and 10 fail without this hook.
2. **Spring tint, milestone 3.** Fall-colour treats summer colour as constant. Supply the opening colour as a per-tree linear multiplier, equal to opening mix divided by summer colour for each channel. The framework applies it after the leaf colour source and before the underside multiplier, then clamps the resulting colour to 1. The multiplier itself can pass 1, and reaches 3.95 in red for a purple tree on 25 April. It equals 1 from 4 June, or 1 July for Schwedleri, until 1 January, so it never touches autumn. Add it to the framework's leaf finish under the name `leafTint`.
3. **Small spray cards, milestone 3.** Flowers, keys and buds share one card per spray. The framework spec names tracks for bud, blossom and fruit but no card counts. If it has been built without them, add a per-tree `spray` channel with three counts and one size in its leaf finish.

### What it provides

`ctx.get('tree-norway-maple')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, cultivar key, recorded name, diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, sprays drawn, flower sprays, key sprays, spot class, spot growth and mean leaf colour |
| `sizeFor(form, d)` | Height, crown radius and crown base from the curves |
| `coverage()` | Counts by city, form, size rule and unresolved record |

An unknown ID, form or diameter that is not a positive number throws a `RangeError`. The feature host has no event bus, so the service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-norway-maple/ready`. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

Except for tree-framework, city-tree-inventory and seasonal-phenology, the items below have no code today. Each hook is an offer to them, and no check here depends on them.

- **fall-colour** gets matching colours and 288 ordered sprays. It decides colour while K is above 0 and cover from 1 September to 1 January.
- **spring-bloom-sequence** reads flower intensity. It may replace the flower channel through `setSeason`, and then its value decides.
- **fallen-leaves** and **airborne-seeds-and-petals** read `state` and phenology's `seeds[0]`. They own everything that has left the tree. Airborne seeds multiply that number by 0.90 of 144 sprays on fruiting trees.
- **winter-trees** gets bud and twig cards and full limb geometry for snow.
- **young-planted-trees** uses `sizeFor` below 14 cm and the framework's guard and tie sockets.
- **tree-climbing** uses the framework's climb sockets on the thicker low limbs.
- **tree-pruning-and-utility-clearance** cuts through `updateTree`. **Tree-stumps-and-removals** takes over a removed tree with its species and diameter.
- **private-and-woodlot-trees** and **cemetery-trees-and-grounds** can register trees with the same keys.

### Existing code

Add one line to `src/main.ts`: a `norwayQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The build finds `thing.ts` by itself, so no feature list needs an entry.

Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes, the random orange crowns and the flight's painted trees. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.norwayQA`. Its overrides live in memory only. A page reload or a feature restart clears them, except that `fail` and `hold` are kept in the module so that they survive a restart. All of this item's file loads happen in `setup`, so a forced failure needs `walk.things.stop()` and then `walk.things.restart()`, which restart every feature. That also clears the clock pin, the environment fixture and the phenology departures, so set them again before comparing.

- `form(id, key, d)` replaces one tree at the same root, with no legacy height or fit. `restore(id)` undoes it.
- `spots(id, class)` and `fruit(id, value)` force those draws.
- `fail(stage)` makes the next `mesh` or `texture` load fail, or the next `calendar` read from phenology throw. `fail('mesh', habit)` picks one habit.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the species registration without a restart, so the framework's fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, the drawn ring radius, the submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-norway-maple', adapter)`. Its `prepare` takes lists of the same `form`, `spots` and `fruit` settings from the case's `fixtures`, `ready('ready')` returns the service's promise, `observe` returns the staged trees and `dispose` undoes every override. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Form | Waterloo | Kitchener | Total |
|---|---|---|---|
| Green | 5,602 | 10,541 | 16,143 |
| Purple, Red Variety | 0 | 3,862 | 3,862 |
| Purple, Crimson King | 0 | 154 | 154 |
| Purple, Royal Red | 0 | 4 | 4 |
| Schwedleri | 0 | 33 | 33 |
| Columnar | 295 | 705 | 1,000 |
| Globe | 0 | 573 | 573 |
| Emerald Queen | 0 | 75 | 75 |
| All | 5,897 | 15,947 | 21,844 |

The Waterloo query is `STATUS='Existing' AND LATIN_NAME LIKE '%platanoides%'`. The Kitchener query is `STATUS='ACTIVE' AND SPECIES_LATIN LIKE 'Acer platanoides%'`. Waterloo types are Street 5,359, Park 393, Cemetery 139 and Facility 6. Four Waterloo rows are the contradictory ones above, leaving 5,893 clear rows there and 21,840 in all. The wishlist's average of 41 cm for Waterloo includes the 495 cm entry. The 709 usable green diameters average 40.1 cm.

Kitchener's purple trees gather in Forest Heights (657), Stanley Park (243), Pioneer Park (243) and Vanier (235). East Avenue has the most Norway maples of any form, with 153, then Forest Hill Drive with 130.

The present walkable world contains 447 of the Waterloo rows. 403 share a root with a tree already on the map. All 403 are green, 306 of them street trees, 91 park trees and 6 facility trees. 106 have a diameter. No columnar tree and no Kitchener tree is inside yet. City-tree-inventory places the other 44 and adds the rest as ground pages arrive. This item binds to every page and invents no tree.

Kitchener also has 81 active Acer truncatum hybrids: Pacific Sunset 76, Norwegian Sunset 4 and Crimson Sunset 1. They are a different species group and keep the framework fallback. No wishlist item owns them, so `coverage` lists them by name.

Milestone 1 adds `node tools/things/tree-norway-maple/census.mjs OUT`. It reads the inventory's pinned releases, which the inventory item must build first, and prints this table, the size rule used by each row and every unresolved record. The counts by name match `tools/world/findings/spec-seasonal-phenology/groups.ndjson`. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** The spreading form is a broad dome, widest at the middle of the crown, with heavy limbs starting low. Its width is 0.90 of its height at 41 cm. The columnar form is 0.43 as wide as it is tall. The globe is 1.2 times as wide as its total height when mature. Each must be recognisable as a black silhouette.

**Surfaces.** Register bark and leaves as overrides of the material library's `vegetation` recipe. Use roughness 0.68 for bark, 0.55 for the upper leaf and 0.80 for the underside, chosen because Norway maple leaves have a slight shine above. Use zero metalness. There is no text or marking. Wear is limited to bark ridges, tar spots and curled tips on 5 percent of aged leaves.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB. In uncompressed RGBA8 they use 44.739240 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels. Twelve are used: two leaf patches, one spot mask, flowers, green keys, dry keys, twig and bud, young bark, mature bark across two cells, the graft collar and the cut face. Four are spare. A leaf patch holds four blades across 504 pixels, so a blade is 126 pixels wide and one pixel covers 1.1 mm. Store leaves as neutral values and tint them, so every form shares the same maps.

**Variants.** Export spreading, columnar and globe habits in A and B at three levels. That is 3 × 2 × 3 = 18 level files. Colour, spots, flowers and keys are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| Leader, 10 sides × 8 segments | 160 | |
| Roots, 6 × 24 | 144 | |
| Limbs, 12 × 6 sides × 4 segments | 576 | |
| Laterals, 48 × 4 sides × 2 segments | 768 | |
| Shoots, 96 × 3 sides | 576 | |
| All wood | 2,224 | 600 |
| Leaf sprays | 288 × 16 = 4,608 | 72 × 16 = 1,152 |
| Flower, key or bud cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 7,984 | 2,040 |

These counts are a design, since no model has been exported. The framework spec's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 6 variants × 3 levels × 2 surfaces = 36 per pass. The mesh buffers are estimated at 2.6 MB. The 3 MB limit is chosen, so measure the first export and correct both figures.

**Worst case.** If all 403 bound trees were visible at one level, one pass would draw 403 × 7,984 = 3,217,552 triangles at L0, 822,120 at L1 or 3,224 at L2. The framework chooses the level, so the L0 figure is a limit and not a target. With every record loaded in both cities, L2 costs 21,844 × 8 = 174,752 triangles. That exceeds the 16,384 cells of the framework's impostor cache, so use the crossed planes when the cache is full.

**Distance.** Within 5 m the player sees single leaves, spots, keys and bark ridges. At 30 m the crown is a dense mass with small sky holes and visible limbs. From the flight a green street has a scatter of dark maroon crowns. Merge detail only where the framework's image rule passes.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the green Norway maple on Shakespeare Drive",
    "goal": "Export the spreading variants with bark and leaves, register the species with the finished tree framework, add the size rule hook, apply the growth curve, handle failed files, and show the mapped street trees with their collision and test controls in the running game. Until milestone 2 the other forms use the framework's fallback shape."
  },
  {
    "title": "Add the purple, Schwedleri, Emerald Queen, columnar and globe forms",
    "goal": "Export the columnar and globe variants, resolve every cultivar key to its form, and show all forms at true size and colour beside the green trees on one street."
  },
  {
    "title": "Carry each form through the year",
    "goal": "Drive opening leaves, flowers, keys, tar spot, late yellow or bronze colour, leaf drop and winter buds from the phenology dates, including jumps, new year, failure and restart. Until then the green trees follow the framework's fallback calendar."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. What works today is the capture harness, `walk.phenologyQA`, `walk.clockQA`, `walk.environmentQA`, travel and the old trees and colliders on the same rows. Expected numbers come from the rules above, the present code and the map data. The positions and ground heights below were read from `campus.json` and `ground.bin`, and nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case, as `tools/world/findings/spec-tree-framework/baseline.mjs` does, and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. A case holds one date, so every date below is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-norway-maple/ready` to the case's `wait` list. The last two exist only once those items register their capture adapters. The harness empties its own capture queue. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Street.** The player stands on the north sidewalk of Shakespeare Drive at (−736, 696.35), ground 5.476, yaw 1.5708 facing west, pitch −0.12.
- **Street Wide.** The camera is at (−736, 26, 732), yaw 0 facing north, pitch 0.60.
- **Trunk.** The camera is at (−744.39, 6.798, 699.30), yaw 0, pitch 0. It is 1 m south of row 207 and 1.3 m above that tree's ground of 5.498.
- **Under.** The camera is at (−742.39, 7.20, 698.30), yaw 1.5708, pitch −1.10, looking up into the crown of row 207.
- **Graft.** The camera is at (−744.39, 6.798, 699.80), yaw 0, pitch −0.34. It is 1.5 m south of row 207 and looks up at the collar height of 5.498 + 1.83 = 7.328.

From Street, row 207 is nearest and on the left. Rows 206 and 211 stand almost directly behind it. Row 333 is near the left edge of the picture, about 38 degrees from the centre against a limit of 43. Rows 124 and 204 are behind the player's camera, so judge those two only from Street Wide.

These legacy rows are green Norway maples without a diameter. Their names and empty diameters were confirmed in the city's service on 24 December 2026.

| Row | Asset ID | Position | Height | Inferred d by rule 2 |
|---|---|---|---|---|
| 207 | 10120762 | (−744.39, 698.30) | 7.17 | 20.514 |
| 206 | 10120758 | (−750.39, 698.27) | 9.72 | 33.587 |
| 211 | 10120767 | (−760.72, 698.05) | 7.53 | 22.360 |
| 204 | 10120760 | (−725.89, 698.07) | 11.48 | 42.609 |
| 124 | 10131387 | (−730.57, 710.22) | 11.95 | 45.018 |
| 333 | 10119889 | (−748.95, 710.37) | 10.61 | 38.149 |
| 314 | 10119890 | (−754.91, 710.67) | 9.68 | 33.382 |

### Checks

1. **Milestone 1, player view.** At Street capture the player view, Trunk and Under at 0 s. Row 207 stands (−736) − (−744.39) = 8.39 m ahead and 698.30 − 696.35 = 1.95 m to the left. It reports the green form, evidence `inferred`, d = (7.17 − 3.16827)/0.19507 = 20.514 cm and a ring radius of 0.10257 m. Its crown radius between the 14 and 25 cm knots is 2.2231 + (6.514/11) × 1.2171 = 2.9439 m and its crown base is 2.3020 + 0.5922 × 0.7951 = 2.7729 m. Trunk shows ridged bark with blend (20.514 − 8)/22 = 0.569. Under shows paired limbs, and leaves wider than long. The leaf colour is #759856. No tree is orange, no leaf card has a visible edge and no root lies on the sidewalk.

2. **Milestone 1, wide view and growth.** Capture Street Wide at 0 s. Every row in the table is a broad dome of its listed height. At 1, 2, 3, 4 and 5 s call `walk.norwayQA.form` on `w-10120762` with `norway-maple` and 3, 14, 41, 61 and 90 cm, capturing Trunk and Street Wide each time. Expect the species table's heights 3.7535, 5.8993, 11.1661, 15.0675 and 20.7246 m, and ring radii 0.015, 0.070, 0.205, 0.305 and 0.450 m. Blades measure 0.12 by 0.14 m each time. In the exported model at 41 cm, a side projection with the crown filled in shows 5 to 20 percent sky. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** Pass records straight to the profile's `infer` function, so the map does not change. A green `w-10120762` record with a height of 7.17 m and a supplied 60 cm keeps both values. With neither value and type Street it draws 31.81 cm. With 495 cm and a height of 6.3 m it gives 16.05 cm. Then test the live collider of row 207 at Street. This circle exists today, and the framework keeps it for legacy rows. The legacy rule gives 0.326 × 7.17 × 0.1 × 0.897 = 0.20967 m. With a 0.05 m probe 1 m above ground on the east side, expect contact at 0.25867 m and clearance at 0.26067 m from the axis. The foot flare, 1.3 × 0.10257 = 0.1333 m, stays inside. In a second case with the environment fixture's wind at [5,0] m/s, sample 0, 0.5 and 1.35 s of animation time with the framework's `walk.treeQA.setTime`. No point moves more than 0.643149 × 0.034 × 5 = 0.1093 m from branch bending, before the framework's leaf flutter. The trunk does not move.

4. **Milestone 2, player view.** At Street use `form` to set these trees at 0 s, then capture the player view, Graft and Street Wide. The low globe is in front, so the columnar tree shows above it.

   | ID | Key | d | Height / radius / base |
   |---|---|---|---|
   | w-10120762 | globe-norway-maple | 29 | 4.5700 / 2.7400 / 1.7500 |
   | w-10120758 | columnare | 41 | 11.1661 / 2.3896 / 2.4566 |
   | w-10120767 | schwedleri | 41 | 11.1661 / 5.0311 / 3.9641 |
   | w-10119889 | purple-norway-maple | 41 | 10.0495 / 4.5280 / 3.5677 |
   | w-10119890 | crimson-king | 25 | 7.2405 / 3.0962 / 2.7874 |
   | w-10131387 | emerald-queen | 14 | 5.8993 / 2.0008 / 2.3020 |

   `observe` returns these sizes. The two purple trees are #4a2a30, Schwedleri is #55502e and the others are #759856. `form` changes only the key and size, so the recorded name stays Maple, norway. A detached Kitchener record with the names Acer platanoides Red Variety and Norway Maple Red Variety, passed to `resolveSpecies`, gives the purple form and keeps that name. Graft shows the globe's collar centred at 1.83 m, with every limb leaving above it.

5. **Milestone 2, wide view.** Repeat check 4 from Street Wide, then hide the leaves with the framework's mask, then draw the crowns in solid black. The columnar, globe and spreading trees can be told apart in all three images. The purple trees read as dark maroon beside green row 204. In a separate case with `when` 2026-07-16T21:30:00-04:00, the purple crowns still show leaf shading and get no extra light of their own.

6. **Milestone 2, edge case.** Pass all distinct Latin and common name pairs for the 21,844 rows, and the one contradictory Acer rubrum row, to the inventory's resolver, then to this item's table. All nine phenology keys are used and map to the six forms. `columnar-norway-maple` comes only from Waterloo's habit and `columnare` only from Kitchener. The five contradictory rows follow the inventory's decision and appear in `coverage` as reviewed or unresolved. The 81 truncatum hybrids get no form from this item. Call `fail('mesh', 'columnar')`, then `walk.things.stop()` and `walk.things.restart()`, and wait for `ready`. The restart must succeed with every other feature running. Set row 207 to `columnare` at 41 cm with `form`. Expect the framework's spreading template at 11.1661 m, one report, a solid trunk and unchanged neighbours. Reload the page, which clears both the failure and the override, call `form` again and expect the columnar tree.

7. **Milestone 3, player view through the year.** At Street set row 207 to `norway-maple` and row 333 to `purple-norway-maple`, both at 41 cm. Force fruit on and spots heavy on row 207. Put all of these in the `tree-norway-maple` fixture and use a separate case at 12:00 on each date. Capture the player view, Under and Street Wide, because row 333 is cut by the left edge of the player view.

   | Date | Expected on row 207 |
   |---|---|
   | 16 January 2026 | No leaves, 14 dry key sprays, buds on the other cards |
   | 3 May 2026 | G = 8/40 = 0.2, floor(57.6) = 57 leaf sprays, 288 flower sprays |
   | 15 May 2026 | G = 20/40 = 0.5, 144 leaf sprays, no flowers, colour #8ba656 |
   | 15 September 2026 | 288 leaf sprays, 144 key sprays, spots at full size on 45 percent of blades |
   | 15 October 2026 | K = 0, 288 green leaf sprays, floor(14.4) = 14 key sprays |
   | 10 November 2026 | K = 5/7, D = 0, 288 yellow sprays |
   | 20 November 2026 | D = 8/15, floor(134.4) = 134 leaf sprays |
   | 28 November 2026 | D = 1, no leaves, 14 key sprays |

   On 15 May row 333 is #722a33. On 10 November the mean colours without fall-colour are #c1b246 and #653728. If fall-colour has been built by then its own values decide, and its spec gives #c4b245 for the green tree.

8. **Milestone 3, wide view.** From Street Wide capture 3 May, 15 October, 10 November and 28 November at 12:00. The crowns are lime with flowers, fully green, yellow, then bare. On 15 September compare spots on real draws for 2026. `w-10120758` hashes to 0.011104 and is clean, `w-10120762` to 0.855046 and is heavy, and `w-10120760` to 0.330015 and is light. Their fruit hashes 0.232851, 0.761678 and 0.265580 make the first and third bear keys and the second not.

9. **Milestone 3, edge case.** At Street set row 207 to `schwedleri` at 41 cm, and move between dates with `walk.clockQA.pin`. On 15 May at 12:00 it has 144 sprays of #7d2c36. At noon on 4 June it is still #7d2c36, and at noon on 1 July it is #55502e. Call `walk.phenologyQA.setDepartures(0, 2)`, which shifts autumn by +4 days, and check 9 November at noon: K = 0 and the tree is green. Set them to (0, −2), a shift of −4 days, and check 1 November at noon: K = 0, and at noon on 2 November K = 1/7. Set them back to (0, 0). Force fruit on, jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect no leaves and 14 key sprays on both sides. Then, in a new case on 16 July, call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start is waiting, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, call `walk.things.restart()` and wait for `ready`. Expect one set of trees, one collider each and no late change. Finally call `fail('calendar')`, pin 15 May at 12:00 and expect G = 0.5 from the table dates and one report. Pin 16 May and expect phenology's values again.

10. **Milestone 4, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 5,602 + 295 = 5,897 in Waterloo, 10,541 + 3,862 + 705 + 573 + 154 + 75 + 33 + 4 = 15,947 in Kitchener and 21,844 in all, with every row given one form or listed as unresolved. In the present world expect 403 bound legacy rows, all green, 106 with supplied diameters and 297 inferred by rule 2. Report the other 44 rows as placed or still awaiting the inventory. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Street Wide and expect the image from check 2 at 0 s. List Kitchener pages without walkable ground and check their records in a detached reader.

11. **Milestone 4, reduced against full detail.** From Street, Street Wide and the recorded travel flight to (1072, −638), capture the automatic image and the forced full-detail image from the same frozen state. The trip is sqrt(1808² + 1334.35²) = 2,247.1 m, so the present flight rises to its 545 m limit. For the flight alone, turn reduced motion off and restore the native timers that the harness replaced, as the framework's probe does, then call `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15, label: 'Hazel'})`. With reduced motion on the player arrives at once and no flight is drawn. Repeat with the forms of check 4 on 16 July, and with green trees on 3 May, 10 November and 16 January. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. No crown may change size, colour or position when its level changes. At least one tree must use L1 and at least one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

12. **Milestone 4, performance.** At Street, 16 July, with the unchanged map trees, time the player render the way the framework's probe does: `walk.render` through a one-pixel `readPixels`, five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it, because the replacement does not advance. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build. The first set is the baseline, because no timing exists yet for this view. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. Norway maples use at most 7,984, 2,040 and 8 triangles per tree at L0, L1 and L2, and at most 36 draws per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and the removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, contradictory names and new trees.
- **seasonal-phenology** owns every date. **Fall-colour** owns autumn colour within a crown when installed.
- **fallen-leaves** and **airborne-seeds-and-petals** own leaves and keys after they leave the tree.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **young-planted-trees** own wire cuts, stumps, stakes and guards.
- **tree-buckthorn-and-invasives** owns Norway maple seedlings in woodlots.
- **tree-climbing** and the wildlife items own what people and animals do in these trees.
- The 81 Acer truncatum hybrids have no owner yet and keep the framework fallback.
