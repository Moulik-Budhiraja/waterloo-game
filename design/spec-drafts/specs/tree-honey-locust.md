# Honey locust, including Shademaster, Skyline, Imperial and Sunburst

## Summary

Honey locusts in Waterloo and Kitchener have open, feathery crowns that let sunlight through to the ground. Each tree has the size and form recorded for it, from narrow Street Keepers to wide old park trees and golden Sunbursts. They leaf out late, turn gold in early October and are bare by the end of the month. Some older trees carry long twisted pods that drop through late autumn and winter and lie on the ground below. All 7,780 standing city records share one species profile, six exported variants and one small texture set. The tree framework draws them, moves them in the wind and hands them to the flight camera.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, ground-surfaces, surface-weather-layer, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory and fall-colour are written specs with no code, so every function of theirs named below is a promise. The game now draws every tree through `Woods` in `src/trees.ts`, which knows three kinds, turns a random 4.8 percent of broadleaf trees orange in every month and hides trees beyond 440 m. Build all three framework milestones and both inventory milestones before milestone 1 here.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It holds 3,590 rows with STATUS Existing and a Latin name containing Gleditsia. It names no cultivars. Take position, type and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It holds 4,190 ACTIVE Gleditsia rows in seven named forms. Take the form, position and MAP_DBH_CM.
- `public/assets/campus.json` and `public/assets/ground.bin`, read 24 December 2026. They give the root, height, crown fit and ground of the 103 honey locusts already on the walkable map.

### Size and shape

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016, with its [report PSW-GTR-253](https://research.fs.usda.gov/download/treesearch/52933.pdf). The Northeast region has 34 measured honey locusts from Queens, New York, from 2.5 to 94 cm. Take its height, crown diameter, crown height and leaf area equations. The adjusted R² values are 0.805, 0.969, 0.718 and 0.941.
- [Growth Habits of Five Honeylocust Cultivars](https://auf.isa-arbor.com/content/9/7/186), Arboriculture & Urban Forestry, July 1983. At age 15 in Ohio, Imperial was a globe 25 feet tall and 24 feet wide with branches at about 90 degrees. Skyline was the tallest at 35 feet and roughly pyramidal. Shademaster was pyramidal with several leaders. Sunburst was irregular.
- [NC State Extension, Gleditsia triacanthos](https://plants.ces.ncsu.edu/plants/gleditsia-triacanthos/) and [its thornless form](https://plants.ces.ncsu.edu/plants/gleditsia-triacanthos-var-inermis/), read December 2026, undated. Skyline reaches 40 to 45 feet and Imperial 30 to 40 feet, and both are nearly seedless. Sunburst bears no fruit.
- [J. Frank Schmidt, Street Keeper](https://jfschmidt.com/all-trees/trees/street-keeper-honeylocust/). Only a search summary was read. It gives 45 by 20 feet, narrow and tightly pyramidal.
- Nursery search summaries, pages not opened, give Shademaster 45 by 25 to 35 feet and Sunburst 35 to 45 by 30 to 40 feet.

### Leaves, shade, bark and pods

- The two NC State pages describe leaves 6 to 8 inches long with 20 to 30 leaflets of 1/3 to 1½ inches. Young leaves are divided twice and mature ones once. Bark is grey-brown and smooth with many lenticels, then breaks into long curling plates with orange-brown between them. Pods are 12 to 18 inches on the wild species and 7 to 8 inches on the thornless form, 1 inch wide, twisted and reddish-brown.
- [USDA Silvics of North America, honeylocust](https://dendro.cnre.vt.edu/dendrology/USDAFSSilvics/30.pdf), 1990. Pods are 15 to 41 cm long, ripen around mid-October in the north and keep falling into late winter. Trees bear mostly male or mostly female flowers. Flowering comes when the leaves are nearly full grown.
- [Van den Berk nursery](https://www.vdberk.com/trees/gleditsia-triacanthos-f-inermis/), read December 2026, undated. It describes a light, open crown, reddish-brown twigs and pods that hang on into winter.
- [Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/gleditsia/gleditsia-triacanthos/), read December 2026. Sunburst leaves open golden yellow and turn green later.
- [Transmissivity through single urban tree crowns](https://link.springer.com/article/10.1007/s00704-013-1000-3), 2014. Only a search summary was read. It reports that Gardner and Sydnor measured 44 percent of light passing through a thornless honey locust in leaf in 1984. Use that as the shade target.
- `src/things/seasonal-phenology/`, read 24 December 2026. It already holds dates for this species and all six named forms.

This item adds no player action, so no reference game footage was timed.

## Player experience

The player walks northwest on the paved trail through Waterloo Park beside the ION tracks in July. A row of honey locusts stands along the right side of the path ahead. Each has a grey-brown trunk broken into long loose plates and a wide, thin crown. Sky shows between the leaves, and sun dapples the grass below. Up close, each leaf is a feather of small oval leaflets on a thin stalk.

In mid-May, when the maples are already in leaf, these trees are still half bare. In early October they turn clear gold over about two weeks, and by Halloween the crown is empty. Brown pods as long as a forearm then hang on some trees like twisted leather straps. In December they lie on the grass and the sidewalk under those trees. In winter the twigs run in short zigzags with a swelling at each bend.

On a Kitchener street younger trees differ in shape. A Skyline is a neat pyramid, an Imperial a low round head, a Street Keeper a narrow column and a Sunburst is bright yellow in June.

These results are bad:

- A solid green crown, or a crown whose shade is as dark as a maple's.
- Large single leaves, or leaflets that grow bigger as the tree grows.
- Pods on every tree, or on a Sunburst.
- Thorns on a street tree.
- A crown that closes up, thins out or changes brightness when it becomes distant.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the trunk diameter at breast height in centimetres. Values without a named source are chosen, and the reason is given beside them or at the head of their table.

### Forms

Register one species, `gleditsia-triacanthos`, with the cultivar overrides below. The keys already exist in seasonal-phenology. Keep this table in `profile.ts` and pass its key straight to `plant`. Do not ask phenology's `identify` for `gleditsia-triacanthos` with a cultivar key: for all six named forms it answers `honey-locust` with the reason `unknown cultivar`, because its aliases use the full Latin names.

| Form | Keys | Shape mesh | Size against the species curve |
|---|---|---|---|
| Open | `honey-locust`, `prairie-silk` | Open | Unchanged |
| Shademaster | `shademaster` | Upright | Radius × 0.80, height at most 13.72, radius at most 5.34 |
| Skyline | `skyline` | Upright | Radius × 0.75, crown base × 0.90, height at most 13.72, radius at most 5.34 |
| Imperial | `imperial` | Round | Height × 0.85, radius × 0.95, base × 0.90, height at most 12.19, radius at most 5.34 |
| Sunburst | `sunburst` | Open | Height × 0.90, radius × 0.95, base × 0.95, height at most 13.72, radius at most 6.10 |
| Street Keeper | `street-keeper` | Upright | Radius × 0.50, base × 0.80, height at most 13.72, radius at most 3.05 |

The ceilings are the upper nursery sizes, 45, 40, 35, 40 and 20 feet converted to metres and halved for radii. The multipliers are chosen. No size was found for Prairie Silk, so its 13 trees use the open form.

Waterloo publishes no cultivar names. Draw all its trees in the open form and keep the cultivar `unknown`. Never guess one.

All the city's trees are drawn without thorns. City forms are the thornless variety, and no inventory row records a thorny tree.

### Growth

The species equations are

    height          = 2.72568 + 0.40207 d − 0.00231 d²
    crown diameter  = exp(−0.48922 + 2.32541 ln(ln(d + 1)) + 0.00767)
    crown height    = 2.40141 + 0.26137 d − 0.00119 d²
    crown base      = height − crown height

The height curve peaks at 0.40207/(2 × 0.00231) = 87.03 cm with 20.2214 m, so hold it there above that diameter. The crown base reaches a maximum near 60 cm and would then fall. Hold the base at its value in the 61 cm row for the open form and in the 41 cm row for the others, because a living tree's lowest limbs do not move down.

Supply these knots to the framework, which interpolates between them linearly. The tables are the definition. Each cell gives height / crown radius / crown base.

| d (cm) | Open | Shademaster | Skyline |
|---|---|---|---|
| 3 | 3.9111 / 0.6602 / 0.7363 | 3.9111 / 0.5282 / 0.7363 | 3.9111 / 0.4952 / 0.6627 |
| 8 | 5.7944 / 1.9268 / 1.3782 | 5.7944 / 1.5414 / 1.3782 | 5.7944 / 1.4451 / 1.2404 |
| 14 | 7.9019 / 3.1329 / 2.0746 | 7.9019 / 2.5063 / 2.0746 | 7.9019 / 2.3496 / 1.8671 |
| 25 | 11.3337 / 4.8160 / 3.1418 | 11.3337 / 3.8528 / 3.1418 | 11.3337 / 3.6120 / 2.8276 |
| 41 | 15.3274 / 6.6278 / 4.2103 | 13.7200 / 5.3022 / 3.7687 | 13.7200 / 4.9708 / 3.3918 |
| 61 | 18.6564 / 8.3459 / 4.7395 | 13.7200 / 5.3400 / 3.7687 | 13.7200 / 5.3400 / 3.3918 |
| 90 | 20.2214 / 10.2626 / 4.7395 | 13.7200 / 5.3400 / 3.7687 | 13.7200 / 5.3400 / 3.3918 |

| d (cm) | Imperial | Sunburst | Street Keeper |
|---|---|---|---|
| 3 | 3.3244 / 0.6272 / 0.5633 | 3.5200 / 0.6272 / 0.6295 | 3.9111 / 0.3301 / 0.5890 |
| 8 | 4.9252 / 1.8304 / 1.0543 | 5.2150 / 1.8304 / 1.1784 | 5.7944 / 0.9634 / 1.1026 |
| 14 | 6.7166 / 2.9762 / 1.5870 | 7.1117 / 2.9762 / 1.7737 | 7.9019 / 1.5664 / 1.6596 |
| 25 | 9.6336 / 4.5752 / 2.4035 | 10.2003 / 4.5752 / 2.6862 | 11.3337 / 2.4080 / 2.5134 |
| 41 | 12.1900 / 5.3400 / 3.0136 | 13.7200 / 6.1000 / 3.5803 | 13.7200 / 3.0500 / 3.0150 |
| 61, 90 | 12.1900 / 5.3400 / 3.0136 | 13.7200 / 6.1000 / 3.5803 | 13.7200 / 3.0500 / 3.0150 |

When a record supplies a height, that height wins. Multiply the crown base by supplied height divided by curve height, and keep the crown radius from d. Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem, as the framework specifies. The smallest record is 1 cm and the largest is 90 cm.

### Which size a tree gets

1. A usable inventory diameter wins. Usable means above 0 and at most 250 cm. If the tree also has a height from the present map, keep that height.
2. With a map height and no usable diameter, use the framework's inverse, d = clamp((H − 2.36)/0.332, 3, 90). For the 61 mapped honey locusts that have both, its mean absolute error is 5.19 cm, against 6.43 cm from inverting this species' own curve.
3. With neither, draw a diameter from the table below.

For rule 3 compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `honey-diameter`, divided by 4294967296. Interpolate linearly between these measured quantiles in centimetres.

| Population | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| Open, both cities | 1 | 7 | 9 | 15 | 26 | 35 | 44 | 50 | 62 | 88 |
| Shademaster | 1 | 4 | 4 | 5 | 7 | 10 | 14 | 17 | 51 | 63 |
| Imperial | 2 | 3 | 4 | 5 | 7 | 10 | 15 | 18 | 21 | 24 |
| Skyline | 4 | 4 | 4 | 5 | 7 | 10 | 13 | 15 | 33 | 37 |
| Sunburst | 5 | 5 | 6 | 10 | 30 | 36 | 45 | 51 | 56 | 59 |
| Street Keeper | 3 | 4 | 4 | 5 | 6 | 8 | 10 | 11 | 14 | 16 |

Waterloo has 2,920 rows without a diameter. Its 670 measured trees are mostly new plantings with a median of 10 cm, and drawing from them would turn mature streets into saplings. The open row therefore uses Kitchener's 2,906 measured trees. As an example, `w-10120730` has u = 0.907612 and draws 44 + 6 × 0.007612/0.05 = 44.91 cm. Mark every result of rules 2 and 3 `inferred` and never show it as a measurement.

### Trunk and limbs

- Use the framework's stem ring at 1.3 m, foot flare, taper and collision without change. Use its limb mass density of 600 kg/m³, which is also the USDA figure for this species.
- Give every variant twelve primary limbs, one at a time around the stem and never in pairs. Turn each limb 137.5 degrees from the one below, with a fixed offset of up to 12 degrees per limb. Variant B starts 70 degrees around from variant A and uses different offsets. Take both offset sets from the material hash of the variant name and limb index, so exports repeat.
- Give each limb four laterals, each lateral a fork of two shoots and each shoot three leaf sprays. This is 12 × 4 × 2 × 3 = 288 sprays, the count that [fall-colour](fall-colour.md) uses for its ordering.
- Place the limbs at the live crown fractions and angles from vertical below. They are chosen to match the outlines in the references. Interpolate evenly between rows for the limbs of a group.

| Limbs | Open: fraction, angle | Upright: fraction, angle | Round: fraction, angle |
|---|---|---|---|
| 1 to 3 | 0.02 to 0.10, 60° | 0.02 to 0.14, 66° | 0.00 to 0.08, 86° |
| 4 to 6 | 0.14 to 0.26, 50° | 0.20 to 0.34, 56° | 0.12 to 0.24, 72° |
| 7 to 9 | 0.30 to 0.44, 38° | 0.40 to 0.56, 44° | 0.28 to 0.40, 50° |
| 10 to 12 | 0.48 to 0.64, 26° | 0.62 to 0.78, 30° | 0.44 to 0.56, 26° |

- The open mesh divides into three rising leaders at 0.30 of the live crown. The upright mesh keeps one leader to the top, with two weaker ones beside it from 0.45. The round mesh divides into four at 0.20.
- Use these crown profile multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1. Open is 0.45, 0.85, 1, 0.88 and 0. Upright is 0.80, 1, 0.82, 0.48 and 0. Round is 0.70, 0.97, 1, 0.78 and 0.
- Arch the outer third of each open limb downward by 12 degrees. The angle is chosen.
- End each limb at 75 percent of the local crown radius or at 0.96 of the crown profile, whichever comes first.
- Give each limb 0.42 of the parent radius at its base, chosen between the framework's 0.35 and the heavy limbs of a maple.
- Bend twigs 25 degrees left and right in turn every 30 mm, with a node 1.4 times the twig thickness at each bend. The two numbers are chosen.
- Keep the framework's default wind weights 0.16, 0.24, 0.32 and 0.28.

### Bark

| Property | Value |
|---|---|
| Young bark | #85776a, smooth, with pale level lenticels 3 to 8 mm wide |
| Mature bark | #665b50, upright plates 60 to 120 mm wide and 200 to 500 mm long, side edges lifted 5 to 12 mm |
| Furrows between plates | #8a5a3a |
| Blend from young to mature | clamp((d − 10)/25, 0, 1), giving 0 at 10 cm, 0.4 at 20 cm and 1 at 35 cm and above |
| Twigs | #7a4f38, 3 to 5 mm thick |

The colours are chosen within the referenced range. Plate edges are relief in the normal map and never change the collider. Limbs use their own thickness in the blend, so old trees keep smooth young wood at their ends.

### Leaves and light shade

- Draw a leaf 0.17 m long with 24 leaflets in 12 pairs on a thin stalk. Each leaflet is an oval 25 mm long and 9 mm wide, set 65 degrees from the stalk. All three sizes lie inside the referenced ranges. Pairs stand 12.7 mm apart on 0.14 m of the stalk, so gaps of about 4 mm stay open between leaflets.
- For trees under 8 cm, and for the shoots on a cut limb, make 40 percent of leaves twice divided. Such a leaf is 0.20 m long and 0.12 m wide with four pairs of side stalks. The share is chosen from the note that young growth is twice divided.
- Leaf and leaflet size never changes with d. A spray covers a radius of 0.14 of the crown radius, with a minimum of 0.10 m.
- Fill sprays from a repeating patch 0.504 m square. It holds about ten whole leaves, each lying within 30 degrees of the spray plane, and covers 16 percent of its area with leaf. Sample it in physical units with explicit gradients so the repeat leaves no line. Remove any leaf cut by the spray edge.
- Where the minimum spray size applies, show only the share m = min(1, (0.14 R / 0.10)²) of the patch's leaves, where R is the crown radius. The smallest Street Keeper has R = 0.3301, so m = 0.2136. At R = 0.7143 and above, m = 1. Without this a sapling would be a dense ball.

The light target is the 44 percent measured by Gardner and Sydnor. The sprays give 288 × 0.14² = 5.645 layers over the crown disc at every size where m = 1. With sprays tilted up to 30 degrees, count 0.87 of each. The expected share of light passing is exp(−0.87 × 5.645 × 0.16) = 0.456, before the wood. Require a measured value from **0.34 to 0.54** for the finished open model, wood included, over the inner 0.8 of the crown radius, seen from straight above. The range is the target ±0.10 and is chosen to cover differences between trees. If the export falls outside, change the patch cover between 0.12 and 0.25. Upright and round forms may go down to 0.26, because their crowns are more compact.

Shadows use the same cutout leaves as the lens. Build texture mips that keep the cover of every patch at the 0.43 cutoff within 2 percentage points of the full-size cover, down to the 8 pixel mip.
| Colour | Open, Shademaster, Skyline, Imperial, Street Keeper | Sunburst |
|---|---|---|
| Opening | #b3c65a | #e3cc3c |
| Summer | #7c9d50 | #a9b440 |
| Turning | #a9ad45 | #a9ad45 |
| Peak outer, inner | #dfae2c, #e6c44e | #dfae2c, #e6c44e |
| Aged | #a5843e | #a5843e |

Autumn colours and the Sunburst summer equal those in fall-colour. The summer green is chosen to be fresher than the framework's #759856. Multiply the underside by 1.18 as the framework does.

### Through the year

Read every date from `plant(key, snapshot)` in seasonal-phenology, where the snapshot comes from `current()` or `at(instant)`. Each date takes effect at local noon. With no annual shift they are these.

| Event | Date |
|---|---|
| Leaves start to open, growth G = 0 | 5 May |
| Flowers | 13 to 27 May, strongest 20 May |
| Fully leafed, G = 1 | 4 June |
| Colour starts, K = 0 | 24 September |
| Fully turned, K = 1, first leaves fall | 8 October |
| Bare, D = 1 | 30 October |
| Pod release window | 26 October to 5 December, strongest 15 November. The counter used here starts at 15 November |

- **Opening leaves.** Draw floor(cover × 288) full sprays and grow the next one. Mix the opening colour to the summer colour by G in linear light. At G = 0.5 the green forms are #9bb355.
- **Sunburst.** Hold the opening gold until G = 1, then mix to its summer colour over the next 40 days. With no shift that runs from 4 June to 14 July, and halfway, on 24 June, it is #c9c03e. The length is chosen. Fall-colour's fixed summer colour is the end of this fade, so the two items agree.
- **Flowers.** Show floor(flower intensity × 288) small cards with two hanging clusters 60 mm long, coloured #b9bf6a. Phenology marks them as not showy, so publish no petal fall.
- **Autumn.** Once fall-colour is built, its values replace this item's colour and cover through the framework, so never require or look for it here. Otherwise mix(summer, turning, 2K) for K below 0.5 and mix(turning, peak, 2K − 1) from 0.5, with peak the even mix #e3b940. Draw floor((1 − D) × 288) sprays. No leaves are held into winter.
- **Winter.** Show zigzag twigs on the cards that carry flowers in May.

### Pods

The named city cultivars are sold as seedless or nearly so, so pods belong to a minority of trees, mainly older ones recorded only as honey locust.

- A tree can bear pods when d is at least 15 cm and the hash of its ID and `honey-fruit`, made in the same way as u above, is below the share for its form. The size is chosen to exclude new plantings.

| Form | Share of trees | Pod sprays on a bearing tree |
|---|---|---|
| Open | 0.25 | 96 |
| Shademaster, Skyline, Imperial | 0.05 | 12 |
| Sunburst, Street Keeper | 0 | 0 |

- No local count of bearing trees was found, so the shares are chosen. Mark each result `inferred`.
- Each pod spray holds two pods, so a full open tree carries 192. A pod is 0.20 to 0.36 m long and 28 mm wide, flat, with 0.5 to 1.5 turns of twist and a slight sickle curve. Length and twist come from the hash of the spray index.
- Pods grow from nothing on 4 June to full size on 15 August. They are #9aa05a until 10 September, then mix evenly to #5a2e22 by 15 October. The June and September dates are chosen, and the last follows the silvics date for ripening.
- Let s be `seeds[0]`, the only entry in phenology's `seeds` list for this species. It is 0 until 15 November at noon, 0.5 on 25 November at noon and 1 from 5 December at noon. The share still on the tree is 1 − 0.70 s until midnight on 31 December. From 1 January it is 0.30 × (1 − t/59), where t is days since 1 January, and it is 0 from 1 March. The 30 percent remainder is chosen from the notes that pods hang on and fall into late winter.
- Show floor(share × sprays) pod sprays. The first sprays to go are the first in the framework's material hash order.

### Pods on the ground

Fallen-branches-and-tree-litter owns ground litter, including these pods. It does not exist yet, so this item supplies the pods and a simple display that the other item can take over.

- Each bearing tree has 48 fixed ground places, or 6 for the forms with 12 sprays. Choose them by hash, evenly by area, within 1.1 times the crown radius. The numbers are chosen.
- Show floor(places × fallen × left) pods. Fallen is 1 minus the share still on the tree, so the first pods land after noon on 15 November. From 1 March to 15 April fallen stays 1, and after that no old pods remain. Left is 1 until 1 March, then falls evenly to 0 on 15 April as people clean up.
- Lay each pod on the point and normal from `ctx.ground.surfaces.groundAt(x, z)`, with its lowest edge touching. That call returns null where the ground tile is not loaded, so wait for the tile and never store the null as a rejection.
- Reject a place within half the width of a `road` or `rail` row in `ctx.plan.data.streets`, where `ctx.physics.wet(x, z)` is true, or inside a building outline in `ctx.plan.data.blocks`. Do not replace it. Do not use `ctx.physics.blocked`, because parked cars and furniture would also reject places.
- Pods lie still. They have no collision, no sound and no effect on walking or tires. Hide a pod when `snowDepthM` from surface-weather-layer's `sample` is more than its height. Sample when a tile loads and when that service reports a change, never every frame.

## States and edge cases

**Seasons are computed, never accumulated.** The leaf states are phenology's own: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right leaves, pods and ground pods in one published frame and replays nothing. The annual shift of up to 4 days moves the dates from phenology, including the start of the Sunburst fade. The fixed dates for pod growth and the winter remainder do not shift.

**New year.** The share on the tree is 0.30 on both sides of midnight, so nothing changes. Pods shown from January to April are last year's crop.

**Contradictory records.** Kitchener has 82 active rows named Skyline Locust with the Latin name Chionanthus virginicus, which is a fringe tree. Waterloo has two rows named honey locust with the Latin names Acer saccharum and Amelanchier canadensis. City-tree-inventory decides these 84. Draw this item's art only when it resolves them to `gleditsia-triacanthos`. They are not in the 7,780.

**Black locust is a different tree.** Nine Waterloo and 44 Kitchener rows are Robinia. They never use this profile and keep the framework fallback until an item claims them.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. Three of the 103 mapped trees have a fitted crown.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, flowers, twigs and pods with it. Pods already on the ground stay. A removed tree also removes its ground pods. A dead standing tree shows bark and bare wood only, with no pods.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. Physics decides what happens to the body that hits it. Leaves, twigs and pods touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. A bare tree casts only the shadow of its wood.

**Loading failure.** One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` an error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. So load and check this item's files inside `setup`, before registering, and catch each error there. Allow each file 15 seconds, a chosen limit, then treat it as failed.

- If a shape's mesh fails, register it with the framework's upright template and this item's sizes and colours. Report the shape once with `console.error` and retry on the next page load.
- If the texture set fails, use the framework's bark and leaf cells with this item's colours, and hide flowers and pods.
- Phenology, the framework and the inventory are required. If one is missing or fails to start, the game does not start and no fallback here can run. If a call to `plant` throws during play, catch it, use the dates in the table above with no shift and report it once. An error that escapes `update` makes the host release this item for the rest of the visit.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`: the species, subscriptions, meshes, textures and ground pods. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released after an update error, the framework returns its trees to the fallback in the same frame, with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree and pod.

## Interfaces

Put TypeScript in `src/things/tree-honey-locust/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `pods.ts` for pods on the tree and ground, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-honey-locust/`, and exports in `public/assets/things/tree-honey-locust/`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library`, `ground-surfaces`, `surface-weather-layer` and `capture-harness` in `requires`. `ctx.get` refuses a service that is not listed.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast`, change receipts and `walk.treeQA`. It owns meshes at run time, wind, collision, detail choice, damage and flight. The inventory stages the trees, not this item.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `resolveSpecies` and `standing(rect, signal)`, whose handles must be released, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`, the cultivar key and the confidence of each dimension. `byMunicipalId` is offline only, so use it in the census and never in the game.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` first. A second subscription with the same owner is an error. Change nothing there. Its `nonfruiting` option affects only the call that passes it, so another item must read bearing from this item's `state`.
- **asset-pipeline and material-library, built.** `readAsset`, `loadLevel(asset, variant, level, signal)` with the recipe budget `section`, which allows 2,048 pixel textures, and `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and rejects an ID in use.
- **ground-surfaces and surface-weather-layer, built**, for ground pods. **Level-of-detail and wind-field, built**, through the framework.

Three needs go beyond what the framework spec promises. [Norway maple](tree-norway-maple.md) asks for the same three, so build each once in the framework and share it.

1. **Species size rule, milestone 1.** An optional `infer(record)` function in the species profile. The inventory calls it before it passes dimensions, and only for values whose evidence says they came from the general formula. This item is not in the inventory's call to `stageTree` and cannot wrap it, so checks 1, 4 and 14 fail without this hook. The inventory must wait for registration or stage its honey locusts again when `infer` arrives.
2. **Spring tint, milestone 3.** A per-tree linear multiplier named `leafTint`, equal to the wanted colour divided by the summer colour for each channel. The framework applies it after the leaf colour source and before the underside multiplier, then clamps the product to 1. The largest factor here is 2.24, for red on the green forms at G = 0. It equals 1 from the end of opening, or from the end of the Sunburst fade, until 1 January.
3. **Small spray cards, milestone 3.** A per-tree `spray` channel for flowers and twigs. Milestone 4 adds a pod count and size to it.

### What it provides

`ctx.get('tree-honey-locust')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, cultivar key, recorded name, diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, sprays drawn, flower sprays, mean leaf colour, whether it bears, pod sprays, pod size and colour |
| `sizeFor(form, d)` | Height, crown radius and crown base from the tables |
| `groundPods(id, instant?)` | Each shown pod's stable index, position, rotation, length and colour |
| `claimGround(owner)` | Hands the ground display to one owner and returns a disposer |
| `coverage()` | Counts by city, form, size rule, bearing and unresolved record |

Only one owner can hold the ground at a time. A second `claimGround` throws and changes nothing. On claim, this item's ground pods stop in the same frame. On release they return for the current date. An unknown ID or form, or a diameter that is not a positive number, throws a `RangeError`.

The feature host has no event bus, so the service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-honey-locust/ready`. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

None of the items below has code today. Each hook is an offer, and no check depends on them.

- **fall-colour** gets matching colours and 288 ordered sprays. It decides colour while K is above 0 and cover from 1 September to 1 January.
- **fallen-branches-and-tree-litter** calls `claimGround` and reads `groundPods`.
- **fallen-leaves** reads the framework's release events and should use the leaflet size given here.
- **squirrels-and-chipmunks** and **songbirds** can read `state` for pods and use the framework's perch sockets.
- **winter-trees** gets the twig cards and full limb geometry for snow.
- **young-planted-trees** uses `sizeFor` below 14 cm and the framework's guard and tie sockets.
- **private-and-woodlot-trees** registers trees in private lots and plazas with the `honey-locust` key and its own stable IDs. **Surface-parking-lots** supplies the islands where they stand.

### Existing code

Add one line to `src/main.ts`: a `honeyQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The build finds `thing.ts` by itself.

Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes, the random orange crowns and the flight's painted trees. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.honeyQA`. Its overrides live in memory only. A reload or a feature restart clears them, except that `fail` and `hold` are kept in the module so that they survive a restart. All file loads happen in `setup`, so a forced failure needs `walk.things.stop()` and then `walk.things.restart()`, which restart every feature. That also clears the clock pin, the environment fixture and the phenology departures, so set them again before comparing.

- `form(id, key, d)` replaces one tree at the same root, with no map height or fit. `restore(id)` undoes it.
- `pods(id, value)` forces a tree to bear or not to bear.
- `place(x, z)` returns whether a ground pod may lie there, with the reason.
- `fail(stage)` makes the next `mesh` or `texture` load fail, or the next `calendar` read from phenology throw. `fail('mesh', shape)` picks one shape.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the species registration without a restart, so the framework's fallback can be timed in the same build.
- `light(id, level)` draws the tree alone, from straight above, in white on black at 1,024 by 1,024 pixels, and returns the open share over the inner 0.8 of the crown radius. It uses the shipped mesh, cutoff and mips.
- `observe(id)` returns `form` and `state` plus the drawn ring radius, crown, submitted level and triangles.
- `census()` returns `coverage`.

Register the adapter with `registerCapture('tree-honey-locust', adapter)`. Its `prepare` takes lists of `form` and `pods` settings from the case's `fixtures`, `ready('ready')` returns the service's promise, and `dispose` undoes every override. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Form | Waterloo | Kitchener | Total |
|---|---|---|---|
| Open, no cultivar recorded | 3,590 | 2,981 | 6,571 |
| Open, Prairie Silk | 0 | 13 | 13 |
| Shademaster | 0 | 664 | 664 |
| Imperial | 0 | 229 | 229 |
| Skyline | 0 | 115 | 115 |
| Sunburst | 0 | 94 | 94 |
| Street Keeper | 0 | 94 | 94 |
| All | 3,590 | 4,190 | 7,780 |

The Waterloo query is `STATUS='Existing' AND LATIN_NAME LIKE '%Gleditsia%'`. The Kitchener query is `STATUS='ACTIVE' AND SPECIES_LATIN LIKE 'Gleditsia%'`. The counts by name match `tools/world/findings/spec-seasonal-phenology/groups.ndjson`. Sizes are missing for 2,920 Waterloo and 411 Kitchener rows.

Waterloo types are Street 3,250, Park 315, Cemetery 18, Facility 5 and none 2. Kitchener has 2,696 on boulevards, 762 in city parks, 562 on lawns and the rest in medians, planters and paving. These records cover public land only. This item supplies the art for private trees and invents none.

The present walkable world contains 151 of the Waterloo rows and none from Kitchener. 103 share a root with a tree already on the map, 59 of them street trees and 44 park trees. 61 of the 103 have a diameter, and the other 42 have only a map height. City-tree-inventory places the other 48 and adds the rest as ground pages arrive. Until then, areas without walkable ground are checked as detached records.

By the rules above, seven mapped trees bear pods. Their asset IDs are 10102596, 10120860, 10121951, 10140866, 10305540, 10355694 and 10355714.

`node tools/things/tree-honey-locust/census.mjs OUT` reads the inventory's pinned releases and prints this table, the size rule used by each row, the bearing trees and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** The open form is wide, uneven and layered, 13.3 m wide on a 15.3 m tree at 41 cm. The upright form tapers to a point, the round form is a low globe, and the Street Keeper is about 0.44 as wide as it is tall. Each must be recognisable without leaves and as a black shape.

**Surfaces.** Register bark, leaves and pods as overrides of the material library's `vegetation` recipe. Use roughness 0.75 for bark, 0.60 for leaves, 0.80 for the underside and 0.45 for ripe pods, which have a leathery shine. These are chosen. Use zero metalness. There is no text or marking. Wear is limited to lifted bark plates and browned tips on 5 percent of aged leaves.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels. Eleven are used: two feather-leaf patches, one twice-divided patch, flowers, green pod, ripe pod, twig, young bark, mature bark across two cells, and the cut face. One leaf patch pixel covers 1 mm, so a leaflet is 25 by 9 pixels. Store leaves as neutral values and tint them, so every form shares the same maps.

**Variants.** Export open, upright and round shapes in A and B at three levels. That is 3 × 2 × 3 = 18 level files. Colour, flowers and pods are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| All wood | 2,224 | 600 |
| Leaf sprays | 288 × 12 = 3,456 | 72 × 12 = 864 |
| Flower or twig cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Pod sprays | 96 × 12 = 1,152 | 24 × 12 = 288 |
| Total | 7,984 | 2,040 |

L0 wood is leaders 160, roots 144, limbs 12 × 48 = 576, laterals 48 × 16 = 768 and shoots 96 × 6 = 576. A pod is a twisted strip of three quads, or 6 triangles, and a spray has two. The framework's ceilings are 8,192 and 2,048. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 6 variants × 3 levels × 2 surfaces = 36 per pass, plus one for ground pods. No model has been exported, so these counts are a design. The 3 MB limit for mesh buffers is chosen, so measure the first export and correct it.

A ground pod has 24 triangles so that it reads as solid, and a bearing tree has at most 48 × 24 = 1,152. The densest 450 m circle in either city has 217 honey locusts. If a quarter bear pods, that is 54 × 1,152 = 62,208.

**Worst case.** If all 103 mapped trees were visible at one level, one pass would draw 822,352 triangles at L0, 210,120 at L1 or 824 at L2. The L0 figure is a limit, not a target. With every record in both cities loaded, L2 costs 7,780 × 8 = 62,240 triangles and fits the framework's 16,384 impostor cells.

**Distance.** Within 5 m the player sees leaflets, plates and pod seams. At 30 m the crown is a fine haze over visible limbs. Merge detail only where the framework's image rule passes.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `public/assets/campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the open honey locust in Waterloo Park",
    "goal": "Export the open variants with plated bark and feathery leaves, register the species, apply its growth and size rules, reach the light shade target, and show the mapped park row with collision and test controls in the running game. Until later milestones other forms use the framework's fallback shape and all trees its fallback calendar."
  },
  {
    "title": "Add Shademaster, Skyline, Imperial, Sunburst and Street Keeper",
    "goal": "Export the upright and round variants, resolve every cultivar key to its form, and show all six forms at true size and summer colour along the same trail."
  },
  {
    "title": "Carry leaves and colour through the year",
    "goal": "Drive late opening leaves, small flowers, golden Sunburst growth, gold October colour, leaf drop and zigzag winter twigs from the phenology dates, including jumps, failure and restart."
  },
  {
    "title": "Hang the pods and drop them on winter ground",
    "goal": "Choose the bearing trees, show pods growing, ripening and falling, lay them on the ground until April, and let the litter item take the ground over."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver reduced levels and the flight view with matching images and equal shade, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. What works today is the capture harness, `walk.phenologyQA`, `walk.clockQA`, `walk.environmentQA`, travel, and the old trees and colliders on the same rows. Expected numbers come from the rules above, the present code and the map files, and nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case, as `tools/world/findings/spec-tree-framework/baseline.mjs` does, and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. A case holds one date, so every date below is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`. A case cannot call services partway through, so a driver script like that probe makes the timed calls. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-honey-locust/ready` to `wait`. The last two exist only once those items register their adapters. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes must agree within 0.001 m and angles within 0.1 degree.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Trail.** The player stands on the paved trail at (701.86, 225.34), ground −2.145, yaw 0.8607 facing northwest along it, pitch −0.12. Row 2136 stands 8.9 m behind the player, so judge it only from Trail Wide.
- **Trail Wide.** The camera is at (692.70, 26, 252), yaw 0 facing north, pitch 0.60.
- **Trunk.** The camera is at (692.70, −0.642, 214.27), yaw 0, pitch 0. It is 1.2 m south of row 2318 and 1.3 m above that tree's ground of −1.942.
- **Under.** The camera is at (694.20, −0.292, 213.07), yaw 1.5708, pitch −1.10, looking up into the crown of row 2318.
- **Pods.** The player stands in Waterloo Park at (393.53, 548.35), ground 4.371, yaw 0, pitch −0.10. Row 2080 is 10 m ahead on ground 4.431.
- **Pods Wide.** The camera is at (393.53, 32, 575), yaw 0, pitch 0.65.

| Row | Asset ID | Position | d | Map height |
|---|---|---|---|---|
| 2318 | 10303712 | (692.70, 213.07) | 34 | 8.07 |
| 1840 | 10303685 | (697.45, 217.43) | 35 | 8.05 |
| 2396 | 10303609 | (701.95, 220.79) | 34 | 8.80 |
| 2136 | 10303534 | (709.83, 229.76) | 35 | 8.35 |
| 2323 | 10303715 | (677.70, 198.99) | 35 | 8.59 |
| 1576 | 10303792 | (672.82, 195.88) | 33 | 9.08 |
| 2080 | 10305540 | (393.53, 538.35) | 50 | 11.04 |

### Checks

1. **Milestone 1, player view.** At Trail capture the player view, Trunk and Under at 0 s. Rows 2396, 1840 and 2318 stand 2.90, 8.50 and 14.95 m ahead and 3.51, 3.12 and 3.33 m to the right. Row 2318 reports the open form, a supplied diameter of 34 cm and a ring radius of 0.170 m. Between the 25 and 41 cm knots its radius is 4.8160 + (9/16) × 1.8118 = 5.8351 m. Its curve height is 13.5801 m and curve base 3.7428 m, so its base is 3.7428 × 8.07/13.5801 = 2.2242 m. The bark blend is (34 − 10)/25 = 0.96, and Trunk shows long upright plates with lifted edges. Under shows separate leaflets in pairs with sky between them, and limbs that leave the stem one at a time. The leaf colour is #7c9d50. There are no thorns and no visible card edges.

2. **Milestone 1, wide view and growth.** Capture Trail Wide at 0 s. By projection all six park rows in the table, 2318 to 1576, fall inside the frame. They are wide, thin crowns with grass visible through them. At 1, 2, 3, 4 and 5 s call `walk.honeyQA.form` on `w-10303712` with `honey-locust` and 3, 14, 41, 61 and 90 cm, capturing Trunk and Trail Wide each time. Expect heights 3.9111, 7.9019, 15.3274, 18.6564 and 20.2214 m, and ring radii 0.015, 0.070, 0.205, 0.305 and 0.450 m. Leaflets measure 25 by 9 mm each time. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, light shade.** With `w-10303712` set to 41 cm, call `walk.honeyQA.light` at L0 for variants A and B. Both open shares lie from 0.34 to 0.54. Repeat at 14 cm and at 3 cm. The 14 cm tree meets the same range. The 3 cm tree has a spray minimum share of (0.14 × 0.6602/0.10)² = 0.8543 and meets 0.30 to 0.60, a wider range chosen because a sapling has few leaves. Then sample every mip of the three leaf patches down to 8 pixels at the 0.43 cutoff. Each cover is within 0.02 of the full-size cover. In Trail at 13:00 the grass under row 2318 shows patches of direct sun.

4. **Milestone 1, edge case.** Pass records straight to the profile's `infer` function, so the map does not change. `w-10120730` with neither diameter nor height draws 44.91 cm. With a height of 12.62 m and no diameter it gives (12.62 − 2.36)/0.332 = 30.904 cm. `resolveSpecies` gives a Robinia row and a Chionanthus row another species. Then test the live collider of row 2318, which exists today and which the framework keeps for map rows. The present rule gives 0.346 × 8.07 × 0.1 × 0.897 = 0.25046 m. With a 0.05 m probe 1 m above ground on the east side, expect contact at 0.29946 m and clearance at 0.30146 m from the axis. The foot flare, 1.3 × 0.170 = 0.221 m, stays inside. In a second case with the environment fixture's wind at [5,0] m/s, sample 0, 0.5 and 1.35 s of animation time with the framework's `walk.treeQA.setTime`. No point moves more than 0.72388 × 0.034 × 5 = 0.1231 m from branch bending, before the framework's leaf flutter. The trunk does not move.

5. **Milestone 2, player view.** At Trail use `form` to set these trees at 0 s, then capture the player view and Trail Wide. The open tree is behind the player and shows only in Trail Wide.

   | ID | Key | d | Height / radius / base |
   |---|---|---|---|
   | w-10303609 | street-keeper | 14 | 7.9019 / 1.5664 / 1.6596 |
   | w-10303685 | sunburst | 25 | 10.2003 / 4.5752 / 2.6862 |
   | w-10303712 | skyline | 25 | 11.3337 / 3.6120 / 2.8276 |
   | w-10303715 | imperial | 41 | 12.1900 / 5.3400 / 3.0136 |
   | w-10303792 | shademaster | 41 | 13.7200 / 5.3022 / 3.7687 |
   | w-10303534 | honey-locust | 41 | 15.3274 / 6.6278 / 4.2103 |

   `observe` returns these sizes. On 16 July the Sunburst is #a9b440 and the others are #7c9d50. `light` on the upright and round forms gives 0.26 to 0.54.

6. **Milestone 2, wide view.** Repeat check 5 from Trail Wide, then hide the leaves with the framework's mask, then draw the crowns in solid black. The Street Keeper, Skyline, Imperial and open tree can be told apart in all three images. Shademaster is wider than Skyline at the same d, 5.3022 against 4.9708 m.

7. **Milestone 2, edge case.** Pass all distinct Latin and common name pairs for the 7,780 rows and the 84 contradictory rows to the inventory's resolver. The seven phenology keys map to the six forms with none left over. Every Waterloo row reports cultivar `unknown`. Call `fail('mesh', 'round')`, then `walk.things.stop()` and `walk.things.restart()`, and wait for `ready`. The restart must succeed with every other feature running. Set row 2318 to `imperial` at 41 cm with `form`. Expect an upright fallback of 12.1900 m, one report, a solid trunk and unchanged neighbours. Reload the page, call `form` again and expect the round tree.

8. **Milestone 3, player view through the year.** At Trail set row 2318 to `honey-locust` and row 1840 to `sunburst`, both at 41 cm. Put both in the `tree-honey-locust` fixture and use a separate case at 12:00 on each date. Pods do not exist until milestone 4.

   | Date | Expected on row 2318 |
   |---|---|
   | 16 January 2026 | No leaves, 288 zigzag twig cards |
   | 5 May 2026 | G = 0, no leaves |
   | 20 May 2026 | G = 15/30 = 0.5, 144 leaf sprays, 288 flower cards, colour #9bb355 |
   | 4 June 2026 | G = 1, 288 leaf sprays, no flowers, #7c9d50 |
   | 1 October 2026 | K = 7/14 = 0.5, 288 leaf sprays |
   | 15 October 2026 | K = 1, D = 7/22 = 0.318, floor(196.4) = 196 leaf sprays |
   | 30 October 2026 | D = 1, no leaves |

   On 20 May and 4 June row 1840 is #e3cc3c. On 24 June it is #c9c03e and on 14 July #a9b440. Without fall-colour, row 2318 is #a9ad45 on 1 October and #e3b940 on 15 October. If fall-colour has been built by then its own values decide. Its spec gives #d7b141 for 15 October with that tree's own date offset forced to 0. Offsets reach 4 days either way and would also change the spray count.

9. **Milestone 3, wide view.** From Trail Wide capture 20 May, 15 October and 30 October at 12:00. The crowns are half open and pale, then gold and thinning, then bare. Set row 1576 to `norway-maple` from its own item, if that item is installed. It is still green on 15 October.

10. **Milestone 3, edge case.** Set row 1840 to `sunburst` at 41 cm and move between dates with `walk.clockQA.pin`. Call `walk.phenologyQA.setDepartures(-2, 0)`, which shifts spring by +4 days. At noon on 9 May G = 0, and at noon on 8 June the Sunburst fade begins. Set (0, 0) again, jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 and expect no change. Then, in a new case on 16 July, call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start is waiting, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, call `walk.things.restart()` and wait for `ready`. Expect one set of trees, one collider each and no late change. Finally call `fail('calendar')`, pin 20 May at 12:00 and expect G = 0.5 from the table dates and one report. Pin 21 May and expect phenology's values again.

11. **Milestone 4, player view.** At Pods use the unchanged map tree in row 2080 and capture at 12:00 on each date. Its hash is 0.0050, below 0.25, and it is 50 cm, so it bears. Its crown radius is 6.6278 + 0.45 × 1.7181 = 7.4009 m and its base is 4.4484 × 11.04/16.8255 = 2.9188 m.

    | Date in 2026 | Share on the tree | Pod sprays | Ground pods before rejected places |
    |---|---|---|---|
    | 16 January | 0.30 × (1 − 15.5/59) = 0.2212 | floor(21.23) = 21 | floor(37.38) = 37 |
    | 16 July | 1, growing | 96, at 42.5/72.5 = 0.586 size | 0 |
    | 15 October | 1 | 96, #5a2e22 | 0 |
    | 25 November | 1 − 0.70 × 0.5 = 0.65 | floor(62.4) = 62 | floor(16.8) = 16 |
    | 5 December | 0.30 | floor(28.8) = 28 | floor(33.6) = 33 |

    Pod growth counts from midnight on 4 June to noon on 15 August, 72.5 days. Pods are flat, twisted and up to 0.36 m long. Each ground pod touches the grass and none floats or sinks by more than 0.005 m. Row 2318, with hash 0.724080, has no pods on any date.

12. **Milestone 4, wide view.** From Pods Wide capture 25 November and 16 January. Pods lie within 1.1 × 7.4009 = 8.1410 m of the trunk and nowhere else in view.

13. **Milestone 4, edge case.** At Pods on 16 January note each ground pod index. Set 1 March and expect 0 pod sprays and all accepted places filled. Set 23 March at 12:00 and expect floor(48 × (1 − 22.5/45)) = 24 before rejected places. Set 15 April and expect none. On 31 December at 23:59 and 1 January at 00:01 expect the same 28 sprays and 33 places. Force `w-10303712` to bear with `pods`, then set it to `sunburst`: the Sunburst has none, because a form with share 0 cannot be forced. Call `claimGround` and expect this item's ground pods to vanish in that frame while `groundPods` still lists them. A second claim throws. Release the claim and expect the first image. Walk over the pods and expect no change in height or speed. Remove the tree with the framework's `walk.treeQA` cut control and expect its ground pods to go too. At their mapped sizes no tree in the table reaches the rails, so test places directly at Trail: `place(701.86, 225.34)` on the trail is allowed, and `place(710.52, 212.73)` on the ION track is refused as rail.

14. **Milestone 5, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 3,590 in Waterloo, 2,981 + 664 + 229 + 115 + 94 + 94 + 13 = 4,190 in Kitchener and 7,780 in all, with every row given one form. In the present world expect 103 bound rows, 61 with supplied diameters and 42 inferred by rule 2, and the seven bearing trees listed in Coverage. Report the other 48 rows as placed or still awaiting the inventory. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Trail Wide and expect the image from check 2 at 0 s. Check Uptown and Kitchener records in a detached reader and list the pages without walkable ground.

15. **Milestone 5, reduced against full detail.** From Trail, Trail Wide, Pods, Pods Wide and the recorded travel flight from Trail to (393.53, 548.35), capture the automatic image and the forced full-detail image from the same frozen state. The trip is 446.5 m, so the present flight rises to 370 + 0.16 × 446.5 = 441.4 m. For the flight alone, turn reduced motion off and restore the native timers as the framework's probe does, then call `walk.travel(-1, {x: 393.53, z: 548.35, yaw: 0, pitch: -0.1, label: 'Pods'})`. With reduced motion on, no flight is drawn. Repeat with the forms of check 5 on 16 July, and with open trees on 20 May, 15 October and 25 November. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows and ground pods. No crown may change size, colour, position or shade when its level changes. `light` at L1 and L2 is within 0.02 of L0. At least one tree must use L1 and at least one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

16. **Milestone 5, performance.** At Trail on 16 July and at Pods on 5 December, with the unchanged map trees, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it, because the replacement does not advance. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build. The first set is the baseline, because no timing exists yet for these views. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. Honey locusts use at most 7,984, 2,040 and 8 triangles per tree at L0, L1 and L2, at most 36 tree draws and one ground pod draw per pass, and at most 1,152 ground pod triangles per bearing tree. Compressed textures use at most 11.184864 MB and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and removing the old tree meshes.
- **city-tree-inventory** owns positions, status, contradictory names and new trees.
- **private-and-woodlot-trees** owns honey locusts on private land. **Surface-parking-lots** owns the islands.
- **seasonal-phenology** owns its dates. **Fall-colour** owns autumn colour once built.
- **fallen-branches-and-tree-litter** owns ground pods once built, with any crunch, kicking or cleaning. **Fallen-leaves** owns fallen leaflets.
- **tree-pruning-and-utility-clearance**, **tree-grates-and-guards** and **young-planted-trees** own wire cuts, grates, stakes and guards.
- **tree-climbing** and the wildlife items own what people and animals do in these trees, including eating pods.
