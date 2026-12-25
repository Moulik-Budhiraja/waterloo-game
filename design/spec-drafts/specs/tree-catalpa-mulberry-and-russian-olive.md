# Catalpa, mulberry, Russian olive and Osage orange

## Summary

Four kinds of older park and yard tree each get their own look. A catalpa has huge heart-shaped leaves, white June flowers and long pods that hang through winter. A mulberry is low and round, and a fruiting one stains the sidewalk purple in late June and July. A Russian olive is a leaning silver tree. An Osage orange has glossy leaves, orange-brown bark and, on a large female, wrinkled green fruit. The four species cover 664 clear standing records in Waterloo and Kitchener. They share one texture set and use eight exported tree shapes.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field, ground-surfaces, surface-weather-layer and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory, fall-colour and spring-bloom-sequence are specs with no code, so every function of theirs named below is a promise. The game now draws all trees through `Woods` in `src/trees.ts`, which knows three kinds, turns a random 4.8 percent of broadleaf trees orange in every month and hides trees beyond 440 m. Build all three framework milestones and the inventory's catalogue and physical binding before milestone 1 here.

**The city data differs from the wishlist in one place.** There is no recorded Osage orange hedgerow. Waterloo's 74 clear records are scattered young trees, and no measured one is thicker than 10 cm. Kitchener's 8 are all White Shield, a male cultivar that never fruits. This item still builds the large fruiting tree, for the one mapped tree that may be big enough and for hedgerows added later.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. Take species, position, type and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. Take species, position, LOCATION and MAP_DBH_CM.
- `public/assets/campus.json`, `ground.bin` and `cover.bin`, read 24 December 2026. They supply roots, heights, ground and paving for the ten trees already on the map.

### Size

- [USDA Urban Tree Database](https://www.fs.usda.gov/rds/archive/catalog/RDS-2016-0005), 2016. Take 108 northern catalpas in Indianapolis and Boise, 48 mulberries in Indianapolis and 30 Russian olives in Albuquerque. The 38 mulberries in Longview, Washington, are left out because winters there are mild. It has no Osage orange.

### Form, leaves, bark and fruit

All four pages are undated and were read on 24 December 2026.

- [NC State, Catalpa speciosa](https://plants.ces.ncsu.edu/plants/catalpa-speciosa/). Leaves are 6 to 12 inches, whorled or opposite and heart-shaped. White bells stand in upright clusters. Pods reach 22 inches and turn dark brown. Bark has shallow fissures and scaly ridges.
- [NC State, Morus alba](https://plants.ces.ncsu.edu/plants/morus-alba/). The trunk is short and crooked and the crown round. Leaves are 3 to 6 inches, unlobed, mitten-shaped or three-lobed. Sexes are on separate trees. Fruit is up to 1 inch, white, pink, red or purple, and stains concrete.
- [NC State, Elaeagnus angustifolia](https://plants.ces.ncsu.edu/plants/elaeagnus-angustifolia/). A loose, thorny tree. Leaves are 1.5 to 4 inches by 2/3 to 1 inch, silvery on both sides, and stay late. Flowers are silvery to yellow. Fruit is silver, then red.
- [NC State, Maclura pomifera](https://plants.ces.ncsu.edu/plants/maclura-pomifera/). A short trunk under a low, irregular round crown, 25 to 70 feet tall and 20 to 60 feet wide. Bark is orange-brown and deeply furrowed with forked ridges. Leaves are 2.5 to 5 inches and glossy. Spines are 1/4 to 1 inch. The wrinkled yellow-green fruit is 4 to 6 inches across. White Shield is male and thornless.

### When it happens in Ontario

- [iNaturalist observations for Ontario](https://www.inaturalist.org/observations?place_id=6883), queried by species through its public interface on 24 December 2026. People marked each record as flowering or fruiting over many years, so the dates give a season and not a precise day.

| Records, count | 10 percent | 25 percent | Median | 75 percent | 90 percent |
|---|---|---|---|---|---|
| Catalpa flowering, 73 | 18 June | 22 June | 25 June | 28 June | 2 July |
| Mulberry fruiting, 121 | 10 June | 20 June | 30 June | 9 July | 21 July |
| Russian olive flowering, 23 | 9 June | 10 June | 13 June | 18 June | 21 June |
| Russian olive fruiting, 35 | 3 August | 27 August | 11 September | 30 September | 11 October |
| Osage orange fruiting, 46 | 24 August | 7 October | 30 October | 18 November | 6 December |

  Eight of the 41 catalpa records with pods fall between 15 January and 28 April, which supports pods that hang through winter.
- `src/things/seasonal-phenology/`, read 24 December 2026, for the present dates of `catalpa`, `white-mulberry`, `red-mulberry`, `russian-olive`, `osage-orange` and `white-shield`.

This item adds no player action, so no reference game footage was timed.

## Player experience

On Albert Street in July the player passes under a catalpa. Its leaves are as big as dinner plates and hang in threes. In June it carries upright white flower clusters. By August green pods as long as a forearm hang in bunches. They turn dark brown and still hang on the bare limbs in February.

A mulberry is low and broad. Plain, mitten-shaped and three-lobed leaves grow on one tree. At the end of June black-purple berries dot the ground under a fruiting female. Where the crown hangs over concrete the slab is blotched purple, darkest near the trunk. The stain is dull in August and gone by October. A male tree leaves the walk clean.

A Russian olive is a pale silver cloud among green trees. Close up it leans, its bark hangs in strips and its leaves are narrow.

A street Osage orange is a small glossy tree with short spines. A large female has a low tangled crown and, in October, grapefruit-sized green balls on the branches and the grass.

These results are bad:

- Maple-sized catalpa leaves, or brown pods in summer.
- Purple stains on grass, indoors, or under every mulberry.
- A stain with square edges or a visible grid.
- A Russian olive that is green or shines like metal.
- Osage fruit on a sapling or on White Shield.
- Any visible change with distance or in flight.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. A value without a named source is chosen, and the reason stands beside it or at the head of its table.

### Forms

| Form | Inventory species key | Phenology key given to the framework |
|---|---|---|
| Catalpa | `catalpa-speciosa` | `catalpa` |
| Mulberry | `morus-alba` | `white-mulberry` |
| Mulberry | `morus-rubra` | `red-mulberry` |
| Olive | `elaeagnus-angustifolia` | `russian-olive` |
| Osage | `maclura-pomifera` | `osage-orange` |
| Osage without spines or fruit | `maclura-pomifera`, cultivar `white-shield` | `white-shield` |

Keep this table in `profile.ts`. The framework receives the shared phenology key, so fall-colour and spring-bloom-sequence recognise every tree. An unlisted cultivar uses its species form and appears in `coverage` as unresolved. The four Waterloo trees recorded as red mulberry use the mulberry shapes with leaf roughness 0.80, and their fruit is always dark.

### Growth

The Urban Tree Database gives these medians.

| Species and d range (cm), trees | Median d | Height/crown radius/crown base |
|---|---|---|
| Catalpa 5–10, 4 trees | 8.4 | 5.5/1.80/1.5 |
| Catalpa 18–28, 9 | 22.1 | 8.5/2.60/1.5 |
| Catalpa 28–40, 11 | 31.0 | 13.5/3.85/2.0 |
| Catalpa 40–55, 18 | 46.4 | 14.8/4.18/2.5 |
| Catalpa 55–75, 24 | 63.9 | 17.8/5.05/2.8 |
| Catalpa above 75, 35 | 92.7 | 20.0/6.25/2.5 |
| Mulberry 10–18, 5 | 13.0 | 6.5/2.85/1.5 |
| Mulberry 28–40, 3 | 30.4 | 9.0/4.45/1.0 |
| Mulberry 40–55, 8 | 48.2 | 13.0/5.60/2.0 |
| Mulberry above 75, 16 | 98.4 | 16.5/7.70/2.0 |
| Olive 10–18, 4 | 14.4 | 4.8/2.45/1.3 |
| Olive 28–40, 5 | 33.0 | 8.5/4.55/2.5 |
| Olive 40–55, 8 | 47.9 | 10.3/5.35/1.8 |

Give the framework these knots. Each cell is height/crown radius/crown base. The first three species follow the medians while height keeps rising. Osage has no measured trees, so its curve is chosen, inside the ranges NC State gives. The framework requires a knot at 3 and at 90 cm and looks sizes up only between them, so every table ends at 90. The last two olive and Osage rows are equal, which keeps those crowns from growing past the evidence.

| d | Catalpa | d | Mulberry |
|---|---|---|---|
| 3 | 2.80/0.80/1.00 | 3 | 2.40/0.80/0.80 |
| 8 | 5.30/1.70/1.50 | 9 | 5.30/2.10/1.00 |
| 16 | 8.20/2.25/1.75 | 13 | 6.40/2.70/1.40 |
| 22 | 9.60/2.70/1.80 | 20 | 7.60/3.20/1.50 |
| 31 | 12.60/3.70/2.00 | 30 | 9.30/4.40/1.50 |
| 46 | 15.00/4.30/2.50 | 48 | 13.00/5.80/1.80 |
| 64 | 17.80/5.10/2.75 | 65 | 14.80/7.70/1.80 |
| 90 | 20.00/6.25/2.75 | 90 | 16.50/7.90/2.00 |

| d | Olive | d | Osage |
|---|---|---|---|
| 3 | 2.60/0.80/0.60 | 3 | 2.80/0.60/1.20 |
| 8 | 4.00/1.65/0.80 | 6 | 4.00/1.10/1.40 |
| 14 | 4.90/2.40/1.25 | 10 | 5.40/1.90/1.50 |
| 25 | 6.70/3.30/1.60 | 16 | 7.20/2.90/1.60 |
| 33 | 8.30/4.30/1.80 | 30 | 10.50/4.50/1.80 |
| 48 | 9.80/5.35/1.80 | 50 | 13.50/6.00/2.00 |
| 62 | 10.50/6.40/1.80 | 80 | 16.00/7.20/2.20 |
| 90 | 10.50/6.40/1.80 | 90 | 16.00/7.20/2.20 |

Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem, as the framework specifies.

### Which size a tree gets

1. A supplied diameter above 0 wins and is used unchanged. The range here is 1 to 116 cm, inside the 139.7 cm and 152.1 cm maxima of the measured catalpas and mulberries. If the tree also has a height on the present map, keep that height and scale the crown base with it.
2. With a map height and no diameter, invert the form's own height curve, held to 3 through 90 cm. On a flat part use the smallest diameter that reaches the height.
3. With neither, draw from the measured quantiles below.

For rule 3 compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and the label `catalpa-diameter`, `mulberry-diameter`, `olive-diameter` or `osage-diameter`, divided by 4294967296. Interpolate linearly.

| Population | Measured | d at u = 0/0.10/0.25/0.50/0.75/0.90/1 |
|---|---|---|
| Catalpa, Waterloo | 10 | 5/7.7/10/10/19/19.2/21 |
| Catalpa, Kitchener | 94 | 4/6.6/20.3/41/60.8/74/116 |
| Mulberry, Kitchener | 171 | 1/8/11.5/18/27/41/82 |
| Olive, Waterloo | 8 | 11/20.8/25/28/31/38.8/50 |
| Olive, Kitchener | 175 | 3/17/22/26/32/38.6/53 |
| Osage, both cities | 23 | 3/5/5/5/5/6/10 |

All 29 Waterloo mulberries are measured. For example, `w-10120554` is an olive with u = 0.616073, so it draws 28 + 3 × 0.116073/0.25 = 29.39 cm. Mark every inferred size `inferred` and never show it as a measurement.

### Trunk and limbs

Use the framework's stem ring at 1.3 m, foot flare, taper, collision, wood density and wind weights without change. Each variant has twelve limbs, numbered i = 0 to 11 from the bottom, each turned 137.5 degrees from the one below plus a fixed offset of up to 12 degrees. Take the offsets from the material hash of the variant name and limb index. Variant B starts 70 degrees around from A. Limbs start at a share of the live crown and an angle from vertical given here. The numbers are chosen to make the four outlines differ.

| Form | Limb start | Angle, degrees | Crown multipliers at 0, 0.25, 0.50, 0.75, 1 | Character |
|---|---|---|---|---|
| Catalpa | 0.04 + 0.70 (i/11) | 65 − 2.5i | 0.55, 0.90, 1, 0.85, 0 | Few heavy crooked limbs, tips turn up 15 degrees |
| Mulberry | 0.02 + 0.42 (i/11) | 80 − 3.5i | 0.75, 1, 0.98, 0.75, 0 | Leader lost in the crown, outer tips droop 20 degrees |
| Olive | 0.01 + 0.50 (i/11) | 72 − 2i | 0.80, 1, 0.90, 0.65, 0 | Leaning, crooked and uneven |
| Osage | 0.02 + 0.45 (i/11) | 78 − 3i | 0.80, 1, 0.95, 0.70, 0 | Arching, crossing, zigzag twigs |

- Each limb has three laterals, each lateral two shoots and each shoot four leaf sprays. This is 12 × 3 × 2 × 4 = 288 sprays, the framework's broadleaf count.
- The olive's stem stays upright to 1.6 m so that the round collider and the measuring ring fit it. Above that it leans 15 degrees in variant A and 9 degrees in variant B. The crown follows it and stays inside the fitted limits.
- In the database 7 of 48 mulberries and 4 of 30 olives have several stems. The inventories do not record this, so draw one stem.

### Bark and twigs

Blend from the young to the old surface by b = clamp((t − 6)/24, 0, 1), where t is the local thickness in centimetres. The limits are chosen so that street saplings are smooth and a 30 cm trunk is fully marked.

| Form | Young | Old crest, valley | Old pattern |
|---|---|---|---|
| Catalpa | #978f82 | #8a8074, #574e46 | Scaly ridges 25 to 45 mm wide, fissures 8 mm deep |
| Mulberry | #9a8468 | #8c7a64, #a8743f | Flat braided ridges, 10 mm deep, orange tint between them |
| Olive | #7a5a45 | #6b5344, #3d2f27 | Long loose strips 10 to 25 mm wide with lifted ends |
| Osage | #a07a4c | #94693d, #5c3c22 | Deep forked ridges, furrows 18 mm deep |

The orange mulberry tint comes from a search summary of the [Ontario Invasive Plant Council guide](https://www.ontarioinvasiveplants.ca/wp-content/uploads/2025/07/OIPC_BMP_WhiteMulberry_April2021_D6_WEB.pdf), April 2021. The file itself was not read. Catalpa twigs are 8 mm thick with round leaf scars. Mulberry twigs are brown with pale dots. Olive twigs are silver, with a 25 mm thorn on one twig in ten. Osage twigs carry one 15 mm spine at each leaf. White Shield has none.

### Leaves

| Property | Catalpa | Mulberry | Olive | Osage |
|---|---|---|---|---|
| Blade, length × width | 0.23 × 0.19 | 0.11 × 0.075 | 0.060 × 0.018 | 0.095 × 0.050 |
| Arrangement | Whorls of three | Alternate | Alternate | Alternate |
| Stalk | 0.12 | 0.03 | 0.007 | 0.03 |
| Roughness | 0.75 | 0.55 | 0.70 | 0.40 |
| Opening | #b4c86a | #a9c25e | #b7c0a6 | #a3bf55 |
| Summer | #7ea352 | #5f8f3e | #8d9a86 | #4f7f35 |
| Repeating patch side | 0.96 | 0.48 | 0.36 | 0.48 |

Blade sizes lie inside the NC State ranges. Mulberry blades are 60 percent plain, 25 percent mitten-shaped and 15 percent three-lobed, a chosen mix. Blade size never changes with d. A spray covers a radius of 0.18 of the crown radius, with a minimum of 0.12 m, or 0.30 m for the catalpa so that whole leaves fit. Tile the patch in physical units with explicit gradients and remove any blade cut by the spray edge. Use zero metalness everywhere. The framework makes the underside 1.18 times brighter, which turns olive #8d9a86 into #98a691, so both sides stay silver and no extra rule is needed.

### The calendar

Four of the present records do not fit the Ontario dates. Register four records of this item's own through seasonal-phenology's `register`, with owner `tree-catalpa-mulberry-and-russian-olive`. Leave the shared records unchanged. Fields not listed come from the base.

| Key | Base | Fields |
|---|---|---|
| `catalpa-pods` | `catalpa` | release 20 February, 10 March, 20 May |
| `mulberry-berries` | `white-mulberry` | release 10 June, 20 June, 25 July |
| `late-olive` | `russian-olive` | C 20 October, P 5 November, E 5 December, flowers 3, 13 and 23 June, release 1 September, 20 September, 15 December |
| `osage-fruit` | `osage-orange` | release 15 September, 7 October, 20 November |

- The berry window starts at the 10 percent date, falls from the 25 percent date and ends just after the 90 percent date. The Osage window peaks at the 25 percent date and ends just after the 75 percent date.
- The later olive leaves rest on NC State's words and four Ontario records from November and December. That is thin evidence, so the dates are chosen.
- `register` stores each key behind the owner. Call `plant` with `tree-catalpa-mulberry-and-russian-olive/catalpa-pods` and so on. The bare key throws a `RangeError`. The bases are shared keys and take no prefix.
- Give each record its own `name` and five `provenance` strings. Code would inherit both from the base, but the sources would be false, and `identify` stops matching a name that two keys share.
- `register` checks each window with a shift of 4 days either way. The present `resolveRecords` accepts all four.
- `register` returns a remover. Pass it to `ctx.onCleanup`.

`plant(key, snapshot, condition)` gives G, K, D, `flower`, `release` and `seeds`. Below, s is `seeds[0]`, which runs from 0 at noon on the middle release date to 1 at noon on the last. r is `release` + s, which runs from 0 to 1 between the first and middle dates and then stays 1 until the year ends.

Shared leaf dates with no annual shift are: opening 25 April, full 4 June, colour starts 1 October, fully turned 15 October, bare 20 November.

### Leaves through the year

- **Opening.** Draw floor(cover × 288) full sprays and grow the next one. Mix opening to summer colour by G in linear light. At G = 0.5 the catalpa is #9cb75f, the mulberry #8aab50 and the olive #a4ae97.
- **Autumn.** When fall-colour is built and publishes for a tree, its colour and cover replace this item's. The framework makes that choice. Until then mix summer to turning by 2K below K = 0.5, then turning to peak by 2K − 1, and draw floor((1 − D) × 288) sprays. Catalpa, mulberry and Osage use fall-colour's `tulip-tree` palette: turning #aeb048, peak #dfbe49, aged #92703e. The olive uses its own dull colours, turning #9a9f84 and peak #a79f7c.
- Fall-colour puts the olive in its `green-holder` palette, turning #80904e, on the shared October dates. Ask its owner to add a silver olive row that reads `late-olive`. No check here depends on it.

### Which trees bear

- **Catalpa:** d is 15 cm or more.
- **Mulberry:** d is 10 cm or more and the hash of ID and `mulberry-sex` is below 0.5.
- **Olive:** d is 8 cm or more.
- **Osage:** d is 15 cm or more, the hash of ID and `osage-sex` is below 0.5, and it is not White Shield.

Hashes are made as in rule 3. No source gave fruiting diameters or a sex ratio, so the limits and the even split are chosen. Pass `juvenile: true` below the limit, `sex: 'male'` for a male draw and `fertility: 'nonfruiting'` for White Shield. The shared `white-shield` record is not marked nonfruiting, so without that field `plant` gives it seed. A tree that cannot seed returns `seeds` of [0], which looks like a full crop, and still returns `flower`. So test bearing first for all fruit, pods and flowers. A future record of the real sex wins over the draw. A white mulberry has pale fruit when the hash of its ID and `mulberry-white` is below 0.25, a chosen share.

With the December 2026 data, 131 catalpas, 200 olives and 88 mulberries bear, 65 of them dark and 23 pale. One Osage orange does.

### Flowers

- **Catalpa.** Spring-bloom-sequence owns the bloom. Until it is built, this item draws its recipe so that nothing changes at the handover: upright clusters 0.20 m long of 40 mm flowers, #f8f5ee with throat #d9a441, on floor(288 × 0.35 × min(1, flower/0.7)) sprays of a bearing tree. That is 100 at full bloom. The bloom spec has no size limit, so ask its owner to read `bearing` from `form(id)`, or saplings will start to flower at the handover. The shared record blooms on 12, 19 and 26 June, six days before the Ontario median. Report this to the phenology owner and keep the shared date, so that both items agree.
- **Olive.** Show floor(flower × 144) sprays of 8 mm flowers, #d9cf9a, on bearing trees.
- **Mulberry.** Show floor(flower × 144) sprays of green 15 mm catkins, #a8b36b, on trees of 10 cm and more. The shared record puts them on 13 to 27 May.
- **Osage.** Its flowers are small, green and among the leaves. Draw none.

This item draws no fallen petals.

### Catalpa pods

A bearing tree has 96 pod clusters of three pods, 288 in all. A pod is 0.42 m long and 12 mm thick.

- New pods start when the flowers end, 26 June, and grow in a straight line to full length at noon on 15 August, moved by the snapshot's `spring` shift. On 16 July they are 0.40 × 0.42 = 0.168 m long.
- They are green, #7fa05a, and turn to #5a4030 by K.
- From 1 January to 20 May show last year's crop, brown and full size, as floor(96 × (1 − s)) clusters. All 96 hang until 10 March and none remains from 20 May. On both sides of new year the count is 96.

The shared `catalpa` record releases seed around 15 November. Seeds may leave a split pod then, while the husk hangs on. Give husk counts to litter owners from `podFall`.

### Mulberry fruit and stain

**On the tree.** A bearing tree has 144 fruit sprays of eight berries, 1,152 berries. A berry is 20 by 10 mm at full size. It grows from the end of flowering, 27 May, to 20 June. Dark fruit goes from #9fb06a to #b0303a as r goes from 0 to 0.5, then to #2e1430 at 1. Pale fruit goes from #9fb06a to #e9dfd0. Show floor(144 × (1 − s)) sprays.

**Berries on the ground.** Show the berries that fell in the last three days, floor(1152 × (s now − s three days ago)). In the middle of the season that is floor(1152 × 3/35) = 98. The three days are chosen, because soft fruit dries or is eaten quickly. The last berry goes at noon on 28 July. Give berry n a fixed place at radius R√u and angle 2πv, with R the crown radius and u, v from the hash of the text `radius` or `angle`, n, the year and the ID, joined by null bytes in that order. n counts all 1,152 berries in falling order. A berry that lands inside a building, a stem or water is not drawn and not replaced.

**Stain.** Only dark fruit stains purple, and only on paving: surface codes 3 (walk), 4 (pavers) and 5 (asphalt) from `ctx.ground.surfaces.groundAt(x, z)`. Its default level is the ground, so raised decks are left out. Code 2 is bare soil and gravel paths and never stains. A pale tree leaves its berries and no stain.

- Divide the ground into the 0.5 m squares of the cover grid. A square takes stain if its centre is within R of the stem and its four corners lie on one paved face within 3 mm of its plane. Leave out any square inside a building outline, under a roof or deck, in water, or within the stem.
- A repeating 2.0 m patch, fixed to the world and not to the square, holds irregular blots 15 to 45 mm across, each with a rank from 0 to 1. A point is stained where its rank is below s × 0.40 × (1 − 0.6 q) × (0.75 + 0.5 h). Here q is the distance from the stem divided by R, and h is a hash of the square. The covered share is therefore about 0.40 at the stem and 0.16 at the crown edge, chosen to look blotched and never painted over.
- Draw the stain by multiplying what is behind it, so light, shadow and wet shine still come from the paving. At full strength the multiplier is 1 − 0.8 × (1 − T) with T = (0.30, 0.12, 0.26) in linear red, green and blue. Walk of #b9b4aa becomes #7f6771.
- Strength is 1 until the last berry date, 25 July, then falls evenly to 0 at noon 67 days later, 30 September. On 16 August it is 45/67 = 0.672 and the same walk reads #958787. The time is chosen. No single storm washes the stain away.
- Lift the squares 2 mm and use polygon offset, so they never flicker. Blend the multiplier towards 1 by the fog share.
- Where two crowns overlap, each square uses the larger value. It is never darkened twice.
- Snow deeper than 2 mm would cover the stain, but none can lie in its season.

Stain and berries have no collision, sound, slip or footprints. Nothing is accumulated or saved.

### Olive fruit

A bearing tree has 144 fruit sprays of five fruits, each 12 by 9 mm. They grow from 23 June to 1 August, silver-green #a9b19a, and turn to #b9824a by r. Show floor(144 × (1 − s)) sprays. From 1 January show none. Draw none on the ground, because it is too small to matter.

### Osage fruit

A bearing tree carries N = 8 + floor(64 × clamp((d − 15)/45, 0, 1)) fruits, chosen so a small tree has a few and a 60 cm tree has 72. A fruit is 0.11 m across, wrinkled in folds 6 to 10 mm wide.

- It grows from 15 June to 1 September, #8fa34a, and turns to #a9bf3f by r.
- Until 31 December the tree keeps floor(N × (1 − s)) fruits and the others lie on the ground at the places made by the berry rule. Fruit n = 0 falls first.
- Ground fruit rots from noon on 1 December to noon on 28 February. With w running from 0 to 1 over those 89 days, show floor(N × (1 − w)) and move the colour to #6b5a32 by w. These dates ignore the annual shift, so nothing jumps at new year.
- A place in a building, a road or rail lane, a stem or water shows no fruit, and it is not replaced. Rest the fruit on the ground point with its lowest edge touching.
- Fruit on the ground lies still and has no collision. At 0.11 m it is below the 0.14 m that the present walking check already steps over.

## States and edge cases

**Seasons are computed, never accumulated.** The states are phenology's own: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets leaves, fruit, pods and stain in one published frame and replays nothing.

**New year.** Growth, colour and s reset at midnight on 31 December. In the same frame the January rules keep 96 brown pod clusters and the same count of rotting Osage fruit. Leaves, berries, stain and olives are already gone.

**Contradictory records.** `w-10253322` at 580 Manor Ridge Crescent and `w-10253431` at 428 Twinleaf Street have the common name Osage Orange and the Latin name Acer campestre, which is hedge maple. City-tree-inventory decides them. They are not in the 74.

**Weak evidence of size.** `w-10294266`, 143 Father David Bauer Drive, has no diameter, and the map height of 10.08 m gives 28.22 cm. It is the only Osage orange that bears. The height may belong to a neighbour's crown, so list it in `coverage` for review. `w-10247805` has a height of exactly 7 m, shared by 171 of the 16,206 mapped trees, which may be a default. Use any correction the inventory makes.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. Stain and ground fruit use the fitted crown radius on each side.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, flowers, pods and fruit with it. Fruit and stain already on the ground stay until their dates. A removed tree also removes its ground fruit and stain. A dead standing tree shows bark and bare wood only.

**Collision.** The trunk follows the framework's rule. Leaves, pods, fruit and twigs touch nothing.

**Ground not loaded.** `groundAt` returns null for a missing tile, and also for codes 6 and 8 on a loaded tile. Ask `surfaces.tiles.has(key)` first, with the key `floor(x/256)_floor(z/256)`. If the tile is missing, keep the point pending. A null on a loaded tile is a real rejection. A tile that arrives does not call `groundChanged`, so look for pending keys in this item's `update`. `groundChanged` passes a revision and the IDs of changed ground parts, such as `curb-317-0`, not tiles. On any call, compute every loaded square and fruit place again. `surfaces` can be undefined, and then nothing is stained.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. Hide a ground fruit when `snowDepthM` is more than its height. Surface-weather-layer gives it only through `sample(hit)`, with the hit from `groundAt`. If that returns null, show the fruit.

**Loading failure.** An error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. Load and check this item's files inside `setup`, before registering, and catch each error there. Allow each file 15 seconds, a chosen limit, then treat it as failed. The capture harness replaces `setTimeout`, so there the limit passes only when `__take.advance` runs.

- If a form's mesh fails, register that form with the framework's spreading template and this item's sizes and colours. Report it once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's leaf and bark cells with this item's colours, and show no flowers, pods, fruit or stain.
- If `register` refuses the four records, catch the error, use the dates above with no shift and report once.
- If phenology, the framework or the inventory is missing, the game does not start and no fallback here can run. If `plant` throws during play, catch it, use the dates above and report once.

**Stop, restart and late results.** Register every disposer with `ctx.onCleanup`: species, records, subscriptions, meshes, textures, ground fruit and stain. Pass `ctx.signal` to every load, and release any result that arrives after it aborts.

**Saving.** Save nothing. The instance ID, record and date reproduce everything.

## Interfaces

Put TypeScript in `src/things/tree-catalpa-mulberry-and-russian-olive/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `ground.ts` for berries, fruit and stain, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/` and exports in `public/assets/things/`, each in a folder with this item's name.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library`, `ground-surfaces`, `surface-weather-layer` and `capture-harness` in `requires`. `ctx.get` refuses a service that is not listed.

- **[tree-framework](tree-framework.md), not built.** This item calls `registerSpecies` and reads `tree` and `within`. The framework owns meshes at run time, wind, collision, detail choice, damage and flight.
- **[city-tree-inventory](city-tree-inventory.md), not built.** It stages the trees. This item reads `standing(rect, signal)`, whose handles must be released, and `resolveSpecies`.
- **[seasonal-phenology](seasonal-phenology.md), built.** `register`, `plant`, `at`, `current` and `subscribe`. Read `current()` once before subscribing, because subscribing makes no first call.
- **asset-pipeline and material-library, built.** `readAsset`, `loadLevel` and `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and rejects an id already in use.
- **ground-surfaces and surface-weather-layer, built.** `groundAt`, `tiles` and `groundChanged` are on `ctx.ground.surfaces`.

Three needs go beyond the framework spec. The Norway maple and hackberry specs have the same three. Whichever item is built first adds them.

1. **Species size rule, milestone 1.** An optional `infer(record)` in the species profile, which the inventory calls before it passes dimensions. It never changes a supplied, mapped or reviewed value.
2. **Spring tint, milestone 1.** A per-tree linear multiplier `leafTint` in the leaf finish, equal to the opening mix divided by the summer colour.
3. **Small spray cards, milestone 2.** A per-tree `spray` channel with counts, one size and one colour for flowers, fruit, pods and buds. Pods take priority over flowers and fruit, and those over buds.

### What it provides

`ctx.get('tree-catalpa-mulberry-and-russian-olive')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, recorded name, raw and drawn diameter, sex, fruit colour, bearing, and the evidence for each |
| `state(id, instant?)` | G, K, D, r, s, sprays, flower, pod and fruit counts, fruit size and colour, stain area and strength |
| `sizeFor(form, d)` | Height, crown radius and crown base |
| `groundFruit(id, instant?)` | Index, position, size and colour of each shown berry or Osage fruit |
| `podFall(id, from, through)` | Pod clusters shed between two instants |
| `claimGround(owner)` | Hands ground berries and fruit to one owner and returns a disposer |
| `addStain(owner, source)` | Adds another tree's stain with its root, radius, area, strength and multiplier, and returns a disposer |
| `coverage()` | Counts by city, form and size rule, with each record for review |

An unknown ID or form, or a diameter that is not a positive number, throws a `RangeError`. A second `claimGround` throws and changes nothing. On claim this item's ground fruit stops in the same frame, but the stain stays. The service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name with this item's ID and `/ready`.

The items below have no code today, and no check here depends on them.

- **fall-colour** and **spring-bloom-sequence** replace autumn values and the catalpa bloom through the framework.
- **fallen-leaves** needs catalpa leaves of 0.23 by 0.19 m. **Fallen-branches-and-tree-litter** uses `claimGround`, `groundFruit` and `podFall`.
- **tree-serviceberry** can call `addStain`.
- **private-and-woodlot-trees** can register yard catalpas and any sourced Osage hedgerow with the same keys.
- **songbirds**, **squirrels-and-chipmunks** and **winter-trees** can read `state(id)`.
- **young-planted-trees** uses `sizeFor` and owns stakes and unplanted sites.

### Existing code

Add one line to `src/main.ts`: a `heritageTreeQA` getter in the `walk` object beside `phenologyQA`. The build finds `thing.ts` by itself. Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. The framework owns the replacement of the old meshes. This item deletes no file, export, test or saved value.

### Test control

`walk.heritageTreeQA` works on loopback only, in memory. It is undefined between `walk.things.stop()` and the end of `restart()`. A restart also clears its settings, the clock and weather pins and the phenology dates, so a check must prepare its fixtures again. Keep `fail` and `hold` in module variables, so that they survive a restart. A reload clears them.

- `form(id, form, d)` replaces one tree at the same root with no map height or fit. `restore(id)` undoes it.
- `bear(id, value)` and `pale(id, value)` force those draws.
- `fail(stage, form?)` makes the next `mesh`, `texture` or `calendar` step fail. `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it.
- `enable(on)` disposes or renews the species registrations, so the framework's fallback can be timed in the same build.
- `observe(id)` returns `form` and `state`, the size before the site fit, the drawn ring radius, bark value b, stained squares with their surface codes, ground berries placed and not drawn, the level and the triangles.
- `census()` returns `coverage`.

Register a capture adapter whose `prepare` takes the same `form`, `bear` and `pale` settings from a case's `fixtures`. An unknown setting or ID throws.

## Coverage

Counts come from the two services as queried on 24 December 2026.

| Species | Waterloo/Kitchener/total | Measured/from map height/drawn |
|---|---|---|
| Catalpa | 15/156/171 | 104/3/64 |
| Mulberry | 29/179/208 | 200/0/8 |
| Russian olive | 17/186/203 | 183/1/19 |
| Osage orange | 74/8/82 | 23/2/57 |
| All | 135/529/664 | 510/6/148 |

Waterloo's mulberries are 25 white and 4 red. The rows have STATUS Existing in Waterloo and ACTIVE in Kitchener. Stumped, removed, planned or potential rows get no tree here.

- Kitchener's 94 measured catalpas average 42.17 cm, which matches the wishlist. The largest is 116 cm, on the Veterans' Park Greenway. Heritage Park has 17.
- Kitchener's mulberries average 21.45 cm and the largest is 82 cm. By the draw, 7 dark fruiting trees stand on boulevards and 34 on lawns, so stained sidewalks will be occasional.
- Budd Park at 1111 Homer Watson Boulevard has 59 of Kitchener's olives.
- Waterloo's 23 measured Osage oranges average 5.39 cm. Only `w-10256073` and `w-10256150` reach 10 cm.

Ten of these trees share a root with a tree already on the map. The mulberry diameters are measured and the others inferred.

| Row, ID | Form | Position | Height | d |
|---|---|---|---|---|
| 214, w-10106774 | Catalpa | (958.53, −243.83) | 12.62 | 31.13 |
| 501, w-10121710 | Catalpa | (−325.85, 997.73) | 8.85 | 18.79 |
| 622, w-10120407 | Catalpa | (−410.12, 659.96) | 10.22 | 23.86 |
| 774, w-10120632 | Olive | (−265.01, 950.52) | 7.55 | 29.25 |
| 938, w-10247805 | Osage | (−577.81, 182.01) | 7.00 | 15.33 |
| 1052, w-10294266 | Osage | (324.25, 731.79) | 10.08 | 28.22 |
| 1174, w-10305876 | Mulberry | (635.20, 204.51) | 5.02 | 8 |
| 1283, w-10306046 | Mulberry | (287.05, 461.27) | 6.14 | 12 |
| 1503, w-10306011 | Mulberry | (295.40, 700.61) | 5.12 | 14 |
| 2047, w-10306093 | Mulberry | (614.58, 233.67) | 6.68 | 13 |

None of the four mapped mulberries hangs over paving at its present size, so the present map shows no stain without a test override. City-tree-inventory may place others inside the present world. No Kitchener tree is inside yet. This item binds to every page as it arrives and invents no tree.

Milestone 1 adds `node tools/things/tree-catalpa-mulberry-and-russian-olive/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the size rule for each row and every record for review. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** In black silhouette the catalpa is a tall uneven oval on a clear trunk, the mulberry a low dome, the olive a leaning cloud and the Osage orange a low tangle with arching ends. In winter only the catalpa has pods.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a height mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB, and in uncompressed RGBA8 44.739240 MB. Each is divided into sixteen 512 pixel cells with 504 usable pixels.

| Cells | Content |
|---|---|
| 6 | Leaves: catalpa 2, mulberry 2, olive 1, Osage 1 |
| 5 | Bark: one old surface for each form, one shared young surface |
| 1 | Twigs and buds in four quarters |
| 1 | Catalpa flowers, olive flowers and mulberry catkins in quarters, one spare |
| 1 | Berries, olives, green pod and brown pod in quarters |
| 1 | Osage fruit with folded normals |
| 1 | Stain ranks |

A catalpa patch of 0.96 m across 504 pixels gives 1.90 mm per pixel, so a leaf is 121 pixels long. The 2.0 m stain patch gives 3.97 mm per pixel, so the smallest blot is about 4 pixels wide.

**Variants.** Export each form in A and B at three levels. That is 4 × 2 × 3 = 24 level files. Colour, bark stage, fruit, pods and spines are values on each tree.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| Leader 160, roots 144, limbs 576, laterals 576, shoots 864 | 2,320 | 600 |
| Leaf sprays | 288 × 16 = 4,608 | 72 × 16 = 1,152 |
| Flower, pod, fruit or bud cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 8,080 | 2,040 |

These counts are a design, since no model has been exported. The framework's ceilings are 8,192, 2,048 and 8. L2 is the framework's impostor of 8 triangles. An Osage fruit on the tree is a round cut-out card of 2 triangles that turns to face each camera or light and is shaded by its normals. At most 72 × 2 = 144 triangles replace that tree's other cards.

**Ground.** A berry has 8 triangles, so 98 berries use 784. An Osage fruit on the ground has 320, so 72 use 23,040 close to the camera, and level-of-detail switches them to the round card where its image rule passes. A stain square has 2 triangles. The widest crown, 7.9 m, covers π × 7.9²/0.25 = 784 squares, so limit one tree to 800 squares and 1,600 triangles. Use one batch each for berries, Osage fruit and stain. The most draws are 8 variants × 3 levels × 2 surfaces + 3 = 51 per pass. The 3 MB limit for mesh buffers is chosen, so measure the first export and correct it if needed.

**Reference.** Render each form beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Put the catalpa on Albert Street",
    "goal": "Export both catalpa variants with huge whorled leaves and scaly bark, register the species with the finished tree framework, add the size rule and spring tint hooks, apply the growth curve, handle failed files, and show the mapped catalpas with collision and test controls in the running game."
  },
  {
    "title": "Give the catalpa its June flowers and winter pods",
    "goal": "Register the pod calendar and drive the white bloom, green summer pods, brown hanging pods, spring pod fall and autumn leaves, including date jumps and new year."
  },
  {
    "title": "Grow mulberries that stain the sidewalk purple",
    "goal": "Export the mulberry variants, decide which trees are female and dark-fruited, ripen and drop the berries by date, and stain only paved ground under fruiting crowns, with the stain fading by the end of September."
  },
  {
    "title": "Add the silver Russian olive on McDougall Road",
    "goal": "Export the leaning olive variants with silver leaves and stripping bark, drive its June flowers, autumn fruit and late leaf fall, and show the mapped tree among green neighbours."
  },
  {
    "title": "Add the Osage orange and its green fruit",
    "goal": "Export the Osage variants with spines, ridged orange-brown bark and glossy leaves, keep saplings and White Shield without fruit, and hang, drop and rot the wrinkled green fruit on a large female."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every clear standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. Expected numbers come from the rules above, the present code and the map data. Positions, ground heights and surface codes were computed from `campus.json`, `ground.bin` and `cover.bin`. The loaded ground tiles decide in the game and can differ at an edge. The wide cameras were placed so that no mapped tree or building stands between them and the subject. Nobody has yet looked at the views.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player and reduced motion on. Start from the harness's `quad` case and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. The harness's `record` command can send only keys, pointer and look input. Milestone 1 therefore adds `check.mjs`, a driver like `tools/world/findings/spec-tree-framework/baseline.mjs`, which uses `prime`, `settle`, `boundary` and `draw` and makes the calls below between draws. After each restart it runs `settle` again. It restores the browser's own `setTimeout` for flights and load limits. Every date is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`. Unless a check says otherwise, use `when` 2026-07-16T12:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`. Dates in tables are at 12:00. Wait for `environment-state/published`, `tree-framework/ready` and this item's `ready`. Times are seconds after the first draw. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes from `observe` are before the site fit and must agree within 0.001 m. Unless fall-colour or spring-bloom-sequence is being tested, leave it out of the build. If it is installed, its own values decide colour, cover and bloom.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field.

| View | Position | Yaw, pitch |
|---|---|---|
| Albert, player | (956.72, −250.59), ground 9.815 | −3.0600, 0.10 |
| Albert Wide | (958.5, 19.6, −265.8) | −3.1416, 0 |
| McDougall, player | (−263.20, 957.28), ground 1.640 | 0.0820, 0.10 |
| McDougall Wide | (−249.5, 11.8, 966.1) | 0.7854, 0.22 |
| Bauer, player | (331.18, 727.79), ground −1.594 | 1.9140, 0.10 |
| Bauer Wide | (324.3, 8.8, 753.8) | 0, 0.22 |
| Path, player | (291.30, 705.20), ground −0.457 | −0.9090, 0.10 |
| Path Wide | (284.1, 9.6, 711.9) | 5.4978, 0.10 |

Albert shows row 214, McDougall row 774, Bauer row 1052 and Path row 1503. The camera for **Bark** at any tree is 1.5 m east of its stem and 1.3 m above its ground, at yaw 1.5708 and pitch 0. **Under** is the same place at 1.5 m with pitch −1.10. The ground at the four stems is 9.637, 1.780, −1.217 and −0.435 m.

### Checks

1. **Milestone 1, player view.** At Albert capture the player view, Bark and Under at 0 s. Row 214 reports the catalpa form, height 12.62 m and an inferred d of 31 + 15 × 0.02/2.4 = 31.125 cm. The ring radius is 0.1556 m, the crown radius 3.705 m and the base 2.0042 m. Leaves are #7ea352, 0.23 m long and in threes. Bark value b is 1. No tree in view is orange, no leaf card shows a cut edge and no root lies on the walk.

2. **Milestone 1, wide view and growth.** Capture Albert Wide at 0 s. At 1, 2, 3 and 4 s call `form` on row 214 with `catalpa` at 8, 42, 64 and 92 cm. Expect heights 5.30, 14.36, 17.80 and 20.00 m, radii 1.70, 4.14, 5.10 and 6.25 m, and b of 0.083, 1, 1 and 1. The blade stays 0.23 by 0.19 m. The crown stays in frame each time. At 5 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** Pass records to `infer`. `w-10104197` has u = 0.292198 and draws 10 cm. A supplied 116 cm stays 116 cm with a height of 20 m. The live collider of row 214 is the legacy one, 0.326 × 1.132 = 0.3690 m. With a 0.05 m probe 1 m above ground, expect contact at 0.418 m and clearance at 0.420 m from the axis. With wind pinned at [5,0] m/s, which removes gusts, sample 0, 0.5 and 1.35 s. Row 214's saved narrow scale is 0.86, so no point moves more than 0.86 × 0.034 × 5 = 0.146 m from branch bending, before leaf flutter, and the trunk is still. Then call `fail('mesh', 'catalpa')` and `walk.things.stop()`, await `walk.things.restart()` and settle again. Every feature starts, row 214 uses the framework's template at 12.62 m, there is one report, and a reload brings the catalpa back.

4. **Milestone 2, player view.** At Albert use one case for each date and capture the player view and Under.

   | Date | Expected on row 214 |
   |---|---|
   | 16 January 2026 | No leaves, 96 brown pod clusters |
   | 15 April 2026 | s = 36/71 = 0.507, 47 clusters |
   | 15 May 2026 | G = 0.5, 144 leaf sprays of #9cb75f, floor(96 × 5/71) = 6 old clusters |
   | 16 June 2026 | flower 4/7, floor(100.8 × 0.8163) = 82 white clusters, no pods |
   | 19 June 2026 | 100 white flower clusters |
   | 16 July 2026 | 96 green pod clusters, 0.168 m long |
   | 16 August 2026 | 96 green pod clusters, 0.42 m long |
   | 8 October 2026 | K = 0.5, leaves #aeb048, pods half turned |
   | 2 November 2026 | D = 0.5, 144 sprays of #dfbe49, brown pods |

5. **Milestone 2, wide view.** From Albert Wide capture 19 June, 16 July, 2 November and 16 January. The tree is white-dotted, plain green, thin and yellow, then bare with a fringe of pods. In a separate case at 21:30 on 19 June the flowers get no light of their own.

6. **Milestone 2, edge case.** At Albert pin 31 December 2026 at 23:59, then 1 January 2027 at 00:01. Expect 96 brown clusters and no leaves in both images. At noon on 20 May 2027 expect none. `podFall` from 1 January to 20 May 2027 gives 96. With `walk.phenologyQA.setDepartures(2, 0)`, `current().spring` is −4 days and pod fall starts at noon on 6 March instead of 10 March. A catalpa forced to 14 cm shows no flowers or pods.

7. **Milestone 3, player view.** At Albert set row 214 to `mulberry` at 30 cm with bearing on and pale off. Its crown radius is 4.40 m. By the cover map 54 square centres on the walk lie inside it, the nearest 1.53 m from the stem. Capture the player view and Under on these dates.

   | Date | On the tree | On the ground |
   |---|---|---|
   | 16 June 2026 | 144 sprays, #a02c38, size 20/24 = 0.833 | Nothing |
   | 1 July 2026 | s = 11/35, 98 sprays, #2e1430 | 98 berries, stain area 0.314 at full strength |
   | 16 July 2026 | s = 26/35, 37 sprays | 98 berries, stain area 0.743 |
   | 25 July 2026 | None | 98 berries, stain area 1 |
   | 16 August 2026 | None | No berries, stain strength 0.672 |
   | 1 October 2026 | None | No berries, no stain |

   The 98 are the berries placed. Any that land inside a building, stem or water are not drawn, and `observe` counts them separately. The stain is irregular, thins towards the crown edge and shows no square or repeat line. Purple appears on the walk and never on the lawn. A dry walk of #b9b4aa reads #7f6771 in a blot on 16 July.

8. **Milestone 3, wide view.** At Path, 16 July, no override. Row 1503 reports 14 cm, female (0.271518), dark (0.356444 by `mulberry-white`, above 0.25), 5.12 m tall, with a radius of 2.70 + 0.50/7 = 2.7714 m. Capture the player view and Path Wide. It bears 37 dark sprays and drops berries on grass and soil. The gravel path, code 2, is about 3.1 m from the stem, outside the crown, and there is no stained square. Leaves show all three shapes. Then set 13, 30, 48 and 98 cm at 1, 2, 3 and 4 s and expect heights 6.40, 9.30, 13.00 and 16.50 m with a rounded crown each time. The gravel stays unstained at every size. At 98 cm the 7.9 m crown also reaches an asphalt strip west of the path. By the cover map ten square centres there, the nearest 6.36 m from the stem, may take a thin stain. At the smaller sizes nothing is stained.

9. **Milestone 3, edge case.** Read `form` for the other three mapped mulberries. `w-10305876` is female (0.003607) but 8 cm and does not bear. `w-10306046` is female (0.364949) and pale, so it bears and leaves no stain. `w-10306093` is male (0.727670). At Albert, with the check 7 settings, jump from 16 June to 16 July and back. The stain appears whole, then vanishes, with no replay. Place a second forced mulberry whose crown overlaps the first by registering a source with `addStain` at the same root. No square becomes darker. Call `claimGround('test')`: berries stop in that frame, the stain stays, and a second claim throws. Release it and the 98 berries return in the same places. Removing the tree removes berries and stain. For an interrupted start, keep the release function from `hold('texture')`, stop, and call `restart()` without awaiting it. While its load is held, stop again. That first promise rejects with an `AbortError`, which the driver catches. Restart, release, await the second start and settle again. Expect one set of trees and no late change.

10. **Milestone 4, player view.** At McDougall capture the player view, Bark and Under at 0 s on 16 July. Row 774 reports the olive form, 25 + 8 × 0.85/1.6 = 29.25 cm, a radius of 3.3 + 0.53125 = 3.8312 m and a base of 1.7063 m. Leaves are #8d9a86 above and #98a691 below, with no metal shine. The stem is upright to 1.6 m, then leans. Bark shows lifted strips. Fruit is 144 silver-green sprays at 23/39 = 0.590 of full size.

11. **Milestone 4, wide view and year.** From McDougall Wide capture these dates. The tree is clearly paler than every green neighbour in July.

    | Date | Expected on row 774 |
    |---|---|
    | 13 June 2026 | 288 leaf sprays, 144 flower sprays |
    | 8 October 2026 | Leaves still #8d9a86, s = 18/86, floor(144 × 0.7907) = 113 fruit sprays |
    | 28 October 2026 | K = 0.5, leaves #9a9f84, floor(144 × 0.5581) = 80 fruit sprays |
    | 20 November 2026 | D = 0.5, 144 leaf sprays of #a79f7c, 41 fruit sprays |
    | 5 December 2026 | No leaves, 16 fruit sprays |

12. **Milestone 4, edge case.** Force the olive to 3, 14 and 62 cm in variants A and B. Heights are 2.60, 4.90 and 10.50 m. The leaning crown stays inside the site's fitted limits and never enters the building 13.44 m away. The collider does not lean. Call `fail('calendar')`, stop, await the restart, settle again, then pin 28 October. Expect the same image as in check 11 from the table dates, one report and every other feature running. At 21:30 under rain the leaves are wet and dark and give no light.

13. **Milestone 5, player view.** At Bauer row 1052 reports the Osage form, 16 + 14 × 2.88/3.3 = 28.218 cm, a radius of 4.2964 m, female (0.217908) and N = 8 + floor(64 × 13.218/45) = 26. Capture the player view, Bark and Under on 16 October 2026. s = 9/44 = 0.2045, so 20 fruits hang and 6 lie on the ground. By the cover map fruits 0, 3 and 5 lie on the paths and 1, 2 and 4 on lawn or soil. Fruit 0 is at (326.97, 732.71). Each is 0.11 m across, #a9bf3f and wrinkled, with a round outline from every side. Bark is orange-brown with forked ridges, and twigs have spines.

14. **Milestone 5, wide view.** From Bauer Wide capture 16 July, 1 November and 16 January 2027. On 16 July 26 green fruits hang. On 1 November s = 25/44, 11 hang and 15 lie below. On 16 January no leaves remain and floor(26 × 43/89) = 12 browning fruits lie on the ground. Set the tree to 60 cm and expect 72 fruits, a height of 14.33 m and a radius of 6.40 m.

15. **Milestone 5, edge case.** `w-10247805` is male (0.859194), 15.33 cm and never bears. `w-10256073` is female (0.275647) but 10 cm and does not bear. A White Shield record forced to 60 cm has no fruit and no spines, because this item passes `nonfruiting` and does not bear. At Bauer jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01. Expect floor(26 × (1 − 30.5/89)) = 17 ground fruits in the same places in both. Walk the player over fruit 0 at normal speed. The player is not stopped, lifted or slowed and the fruit does not move.

16. **Milestone 6, wide view and full coverage.** Run the census against the inventory's pinned releases. With the December data expect the Coverage table exactly: 135 in Waterloo, 529 in Kitchener, 664 in all, with 510 measured, 6 from map height and 148 drawn. Expect 131 bearing catalpas, 200 olives, 65 dark and 23 pale mulberries and one Osage orange. The two hedge maple records follow the inventory's decision. In the present world the ten mapped rows are bound, each once. Load every page in key order and in reverse and expect the same ID set. Capture all four wide views and tell the four species apart as black silhouettes with leaves on and off.

17. **Milestone 6, player and edge case, reduced against full detail.** From all eight views and the travel flight from the Albert to the Bauer position, capture the automatic image and the forced full-detail image from the same frozen state. The trip is 1,161.3 m and 370 + 0.16 × 1161.3 = 555.8 m, so the flight reaches its 545 m limit. For the flight alone turn reduced motion off. Repeat on 19 June, 16 July, 1 November and 16 January, with the mulberry of check 7 on 16 July. Require identical coverage and alpha at every pixel and at most 1 of 255 difference in any sRGB channel, including shadows and stain. At least one tree must use L1 and at least one L2 in the flight. Reject any reduced level that misses the limit and keep the finer one.

18. **Milestone 6, performance.** At Albert on 16 July with the check 7 mulberry, and at Bauer on 1 November with a 60 cm Osage orange, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Alternate three runs after `enable(false)` and three after `enable(true)` in the same build. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent, a chosen limit shared with the other tree specs. Trees use at most 8,080, 2,040 and 8 triangles at L0, L1 and L2, one stain at most 1,600, and all draws at most 51 per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, flight and the old meshes.
- **city-tree-inventory** owns positions, status, contradictory names and new trees.
- **seasonal-phenology** owns the shared dates, **fall-colour** autumn colour and **spring-bloom-sequence** the catalpa bloom and petals.
- **fallen-leaves** and **fallen-branches-and-tree-litter** own what leaves the tree, except berries and Osage fruit until claimed.
- **private-and-woodlot-trees** owns trees that no city lists.
- Picking, throwing or eating the fruit belongs to the player and wildlife items.
