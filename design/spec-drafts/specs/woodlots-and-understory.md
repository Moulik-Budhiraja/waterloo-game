# Woodlots and forest understory

## Summary

The woods in the game are mature trees standing on one flat soil texture. This item adds young trees, shrubs, ferns, spring flowers, fallen logs, leaf litter and the wall of buckthorn that closes most local wood edges. It sorts every wood into six stand types, each with its own floor. A fixed rule run offline places every plant and log, so a wood is the same on every visit. The built season service moves the plants through the year. Mature trees stay with the tree items, and this item never adds a second canopy.

## References

All pages and layers were read on 24 December 2026. Dates in brackets are the date of the source.

**The places**

- [Kitchener Park Natural Area Ecological Land Classification](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Park_Natural_Area_Ecological_Land_Classification/FeatureServer/0) (last data edit 9 December 2026). It has 625 polygons, 828.23 ha in 48 parks, but none for Natchez Woods.
- [UW Urban Forest](https://uwaterloo.ca/ecology-lab/learning-spaces/uw-urban-forest) and [the University's news item on it](https://uwaterloo.ca/news/environment/waterloos-urban-forest-receives-national-healing-forest) (24 October 2023). 5 ha with a creek bed and moist forest of sugar maple, ironwood and black cherry. It is wood 21 in the game map.
- [University grounds](https://uwaterloo.ca/sustainability/operations/grounds) for the Environmental Reserve. Only a search summary was read, so no rule uses it.
- [Laurel Creek Conservation Area management plan](https://www.grandriver.ca/media/aqohbnr1/managementplan_laurel.pdf) (draft, 14 September 2004). About 10% is naturally wooded and 75% is planted conifers and parkland groves. It lists buckthorn.
- [Steckle Woods, Waterloo Region Nature](https://ecoposts.waterlooregionnature.ca/steckle-woods-thingstodo/) (undated). Maple and beech on the east, white oak on the west, a white pine plantation, and both white and red trillium.
- [Erbsville consultant report](https://www.waterloo.ca/media/eodb3bud/section-3.pdf) (11 May 2018). Sugar maple and hemlock with beech, basswood, black cherry and hop-hornbeam. Sensitive, royal, ostrich and marsh ferns grow in the wet ground.
- [Trail notes by T. Grignon](http://www3.sympatico.ca/tgrignon/) for Hillside Park and Natchez Woods (undated). The page timed out, so only a search summary was read. Hillside has beech, maple, oak and moist cedar. Natchez has maple, beech, ash, basswood and hemlocks.
- [iNaturalist observations](https://api.inaturalist.org/v1/docs/), counted by map box. Counts depend on visitor numbers, so they show presence and only coarse differences.

**Numbers for the plants and logs**

- [Sapling densities in sugar maple stands of eastern Canada](https://pmc.ncbi.nlm.nih.gov/articles/PMC12081324/) (2025). Mean 692 stems/ha, 61% sugar maple and 8% beech.
- [Downed wood in Adirondack northern hardwoods](https://cdnsciencepub.com/doi/10.1139/x00-053) (2000). 48 ± 11 m³/ha in stands 90 to 100 years old and 108 ± 18 m³/ha in old growth. Only the abstract was read.
- [Common buckthorn, USDA Fire Effects Information System](https://research.fs.usda.gov/feis/species-reviews/rhaspp). Sites dominated by buckthorn have 4,244 living stems/ha, and sugar maple communities have 70.7. Plants reach about 6 m and hold leaves until early November.
- [Ontario best practice guide for buckthorn](https://kettlecreekconservation.on.ca/wp-content/uploads/2022/03/OIPC_BMP_Buckthorn_May282012_D61.pdf) (May 2012). Buckthorn leafs out weeks before native shrubs.
- NC State Extension plant sizes: [white trillium](https://plants.ces.ncsu.edu/plants/trillium-grandiflorum/), [mayapple](https://plants.ces.ncsu.edu/plants/podophyllum-peltatum/), [ostrich fern](https://plants.ces.ncsu.edu/plants/matteuccia-struthiopteris/) and [Christmas fern](https://plants.ces.ncsu.edu/plants/polystichum-acrostichoides/).
- [Litterfall in an old sugar maple forest in central Ontario](https://www.mdpi.com/1999-4907/12/5/613) (2021). 3,730 ± 294 kg/ha each year.

No measured density of trilliums or mayapples in the Region was found, so those are chosen.

**Look references.** Build a contact sheet from openly licensed iNaturalist photographs of the Urban Forest, Steckle Woods and Homer Watson Park. It needs a maple floor in early May, mayapples in late May, ostrich ferns in July, a buckthorn edge in late October and a log in snow. Record the photographer, licence, date and observation number of each.

## Player experience

In early May the player walks into the Urban Forest behind Health Services. The canopy is mostly bare. White trilliums stand in patches, with trout lilies between them and mayapples opening like small umbrellas. By late May the mayapples carry one white flower under their leaves. By late July both have gone and the floor is ferns, saplings and brown litter.

Under the maples there are many thin young trees, mostly sugar maple. The few beeches keep pale dead leaves through the winter. Logs lie between them. The player walks through the small ones without noticing, steps over a mid-sized one on level ground, and has to jump onto a big old one or go around it.

Under hemlocks the floor is dark, brown and nearly empty. Under cedars it is wet and mossy with a few ferns. Beside a creek the ferns are waist high. A pine plantation has a flat carpet of needles.

At the edge of the wood, buckthorn makes a hedge that hides the inside. The player can push straight through it. Stems bend aside, leaves rustle, and the hedge closes again. In late October it is still green when the maples above are yellow.

Leaves crunch when dry and go quiet when wet. In winter, logs and stems stand out of the snow. A car driven into the edge flattens shrubs, which stay flat until spring.

## Behaviour and numbers

### Stand types

Every wood is split into stands of six kinds.

| Kind | What it is |
|---|---|
| maple | Upland sugar maple, beech, oak and mixed hardwoods |
| hemlock | Hemlock slopes and hemlock mixed forest |
| cedar | White cedar ravines and swamps |
| creek | Lowland, floodplain and swamp forest beside water |
| pine | Pine, spruce and larch plantations |
| thicket | Shrub thickets, including buckthorn thicket |

In Kitchener the kind comes from the start of `ELC_CODE`. Use the first row that matches.

| Order | Code starts with | Kind |
|---|---|---|
| 1 | FOCM3, FOMM3, FOMM6, SWCO3, SWCM2 | hemlock |
| 2 | FOCM2, FOCM4, FOMM4, FOMM7, SWCO1, SWCM1, SWMO1, SWMM1 | cedar |
| 3 | TAGM1, TAGM2, TAGM3, FOCM1, FOCM6, FOMM2, CUP | pine |
| 4 | THD, TAGM5 | thicket |
| 5 | FODM7, FODM8, FODM9, SWD, SWM, SWC, FOMM5, FOMM8, FOMM9, WODM5, FOMM1 | creek |
| 6 | Any other FO or WO | maple |
| 7 | Anything else | open, not part of this item |

Waterloo publishes no such layer. There, a point within 15 m of the bank of a mapped stream is creek and every other point is maple. The 15 m width is chosen. A reviewed polygon in the site ledger overrides this default. Hillside Park's moist cedar, the plantations at Laurel Creek Conservation Area and any hemlock or cedar group confirmed in the leaf-off imagery need such polygons.

The hemlock item supplies `crowns(rect)`. Where two or more of its forest crowns overlap, treat the point as hemlock whatever the polygon says.

### The placement hash

All placement uses one hash of a text ID. It is 32-bit FNV-1a followed by the Murmur3 finaliser, and it returns a number from 0 up to but not including 1.

```ts
const H=(s:string)=>{
  let h=0x811c9dc5
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193)
  h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16
  return (h>>>0)/4294967296
}
```
### Placing single plants and logs

Each layer has a square grid anchored at the world origin, not at the wood. For cell (a, b) of a layer with spacing s, the ID is `layer/a/b` and the candidate point is

x = (a + H(ID + '/x')) × s and z = (b + H(ID + '/z')) × s, in metres east and south.
Accept the candidate when all of these are true:

1. It is inside the wood's outer ring and outside its holes.
2. The ground code at the point, read from `cover.bin`, is 2, which the map paints for wood floor.
3. It is at least the way clearance from the side of every street row of type foot, bike, steps, approach, service, road, driveway or aisle. The side is half the row's width from its centre line, or 0.75 m when the row has no width.
4. It is at least the trunk clearance from the centre of every tree.
5. H(ID + '/p') is less than the probability for its stand.
6. It keeps the log clearance given below.

| Layer | Spacing | Way clearance | Trunk clearance | Log clearance |
|---|---|---|---|---|
| log | 8.1 m | 1.2 m | 0.4 m | see fitting |
| sapling | 3.8 m | 1.2 m | 0.8 m | 0.3 m |
| whip | 2.0 m | 0.6 m | 0.4 m | 0.1 m |
| fern | 3.2 m | 0.6 m | 0.4 m | 0.1 m |
| buckthorn | 3.07 m | 1.0 m | 0.6 m | 0.3 m |

A sapling is a tree of 3 to 9 cm diameter at 1.3 m. A whip is a seedling or shrub 0.4 to 1.6 m tall. Sapling spacing comes from the reference, since 10,000 / 3.8² = 692.5 stems/ha. Whip and fern spacing and all clearances are chosen. A sapling closer than 0.6 m to one already accepted, taking cells in ascending a and then b, is dropped so that two solid stems never touch.

Probabilities by stand:

| Layer | maple | hemlock | cedar | creek | pine | thicket |
|---|---|---|---|---|---|---|
| log | 1 | 1 | 1 | 0.8 | 0.4 | 0.2 |
| sapling | 1 | 0.25 | 0.4 | 0.6 | 0.3 | 0.3 |
| whip | 0.9 | 0.1 | 0.3 | 0.6 | 0.3 | 0.6 |
| fern | 0.35 | 0.08 | 0.3 | 0.7 | 0.15 | 0.1 |

The maple sapling value is the reference density. The other values are chosen.

**Buckthorn** uses distance e in metres from the nearest wood edge, counting holes as edges.

q = 1 for e ≤ 6, q = (12 − e) / 6 for 6 < e < 12, and never less than 0.0167.

At e = 9 it is 0.5. At e = 11.9 the line reaches the floor of 0.0167, which holds to the middle of the wood. One clump has four stems, so the edge has 4 × 10,000 / 3.07² = 4,244 stems/ha, the measured density for buckthorn sites. The floor is 70.7 / 4,244 = 0.0167, the measured density in maple woods. The 6 m and 12 m widths are chosen. In a thicket stand use q = 1 only for the buckthorn code THDM2-6 and 0.35 for other thickets, whose other shrubs come from the whip layer. Multiply q by the site's buckthorn factor.

### Fitting logs

Take logs in the order old, stem, pole, and by ID inside each class. H(ID + '/size') sets the class.

| Class | Share | Radius | Full length | Shortest |
|---|---|---|---|---|
| pole | below 0.70 | 0.07 m | 4 m | 2 m |
| stem | 0.70 up to 0.95 | 0.15 m | 8 m | 4 m |
| old | 0.95 and above | 0.275 m | 11 m | 4 m |

IDs sort as ASCII text, so `log/9/1` comes after `log/67/33`. The volume of each class is π × radius² × length, which gives 0.0616, 0.5655 and 2.6135 m³ and a mean of 0.3152 m³. At 10,000 / 8.1² = 152.4 logs/ha that is 48.0 m³/ha, matching the measured 48 ± 11. The class shares are chosen to reach that total.

The log is centred on its point. Its first bearing is H(ID + '/yaw') × π radians, measured from east towards south. For each length from full to shortest in 1 m steps, try eight bearings, adding π/8 each time and wrapping at π. Accept the first that passes all three tests:

- Its axis stays at least 0.4 m plus its radius from every trunk centre.
- Its axis stays at least the two radii plus 0.05 m from every log already placed.
- Points along the axis no more than 0.5 m apart, including both ends, are inside the wood, on code 2 and at least its radius plus 0.3 m from every way.

If nothing passes, drop the log. An end within 2 m of a way has a flat saw cut, which is chosen. Other ends are broken.

A log is rigid. When the page loads, set its height from `ground.finished(x, z)` at the two ends and then lower it by a sink depth of 0.07 m for a pole, 0.12 m for a stem and 0.10 m for an old log. If the ground between the ends rises above the axis, lift the log until the axis is level with the highest point. The tops then stand 0.07 m, 0.18 m and 0.45 m above level ground. The player controller steps up at most 0.20 m (`stepLimit` in `src/things/player-controller/`), so a stem leaves 0.02 m to spare.

H(ID + '/decay') sets one of three decay looks. Below 0.3 the bark is whole, below 0.7 it is half gone with moss on top, and above that the log is soft, sunken and mostly moss. These shares are chosen.

### Spring flower colonies

Trilliums, mayapples and the mixed spring carpet grow in patches. A coarse grid makes the patch and a fine grid makes the stems.

| Patch | Patch grid | Probability | Patch radius | Stem grid | Stands |
|---|---|---|---|---|---|
| trillium | 9 m | 0.45 | 1.2 to 3.6 m | 0.42 m | maple |
| mayapple | 24 m | 0.35 | 1.5 to 4.0 m | 0.30 m | maple |
| carpet | 12 m | 0.35 | 1.5 to 4.0 m | 0.50 m | maple, creek |

All of these values are chosen.

A patch centre follows the point rule above with layer names `trillium`, `mayapple` and `carpet`. It needs a way clearance of 0.6 m and at least 6 m to the edge, but no trunk or log clearance. Only the centre is tested against the stands, so a patch may cross into the next one. Multiply the probability by the site factor. The radius is R = shortest + (longest − shortest) × H(ID + '/size').

Stem cell (c, d) has ID `patchID/c/d` and its point uses the same formula with the stem grid. Let r be its distance from the patch centre. Keep it when r < R, H(ID + '/p') < 1 − (r/R)², and it is on code 2, 0.6 m from ways, 6 m from the edge, 0.4 m from trunks and 0.1 m outside every log. So patches fade out at the rim.

A trillium stem flowers when H(ID + '/bloom') < 0.4 and a mayapple when it is below 0.25. Both are chosen. Where the ledger lists red trillium, a flowering stem is red when H(ID + '/red') < 0.18, from 7 red and 32 white records in the Urban Forest. The carpet is 50% trout lily, 25% bloodroot and 25% jack-in-the-pulpit, also chosen.

### Site factors

These factors are chosen from the iNaturalist counts.

| Site | White trillium, mayapple and buckthorn records | Trillium | Mayapple | Buckthorn |
|---|---|---|---|---|
| Urban Forest, wood 21 | 32, 23, 75 | 1 | 1 | 1 |
| Waterloo Park west, wood 911 | 4, 16, 74 | 0.15 | 1.5 | 1 |
| Environmental Reserve | 17, 12, 85 | 0.6 | 0.6 | 1 |
| Laurel Creek Conservation Area | 23, 9, 82 | 0.7 | 0.4 | 1 |
| Steckle Woods | 27, 1, 2 | 1 | 0.15 | 0.3 |
| Homer Watson Park | 12, 3, 25 | 0.6 | 0.4 | 1 |
| Tilt's Bush | 1, 1, 3 | 0.3 | 0.3 | 0.6 |
| Natchez Woods | 3, 1, 3 | 0.5 | 0.3 | 0.6 |
| Hillside Park | 0, 0, 2 | 0.15 | 0.15 | 0.6 |
| Any other wood | not counted | 0.3 | 0.6 | 1 |

The largest product is 0.35 × 1.5 = 0.525, so no probability passes 1.

### What grows in each stand

| Stand | Saplings | Whips | Ferns |
|---|---|---|---|
| maple | sugar maple 0.61, beech 0.08, ironwood 0.16, basswood 0.08, black cherry 0.07 | sugar maple 0.50, beech 0.10, chokecherry 0.20, dogwood 0.20 | wood fern 0.6, Christmas fern 0.4 |
| hemlock | eastern hemlock 0.7, sugar maple 0.15, yellow birch 0.15 | hemlock 0.7, beech 0.3 | wood fern 0.7, Christmas fern 0.3 |
| cedar | eastern white cedar 0.8, yellow birch 0.2 | cedar 0.5, dogwood 0.5 | sensitive fern 0.5, wood fern 0.5 |
| creek | silver maple 0.4, green ash 0.3, basswood 0.3 | dogwood 0.5, chokecherry 0.5 | ostrich fern 0.5, sensitive fern 0.5 |
| pine | sugar maple 0.6, black cherry 0.4 | chokecherry 0.6, sugar maple 0.4 | wood fern 1 |
| thicket | black cherry 0.5, green ash 0.5 | dogwood 0.6, chokecherry 0.4 | sensitive fern 1 |

The sugar maple and beech sapling shares in maple stands are from the reference. The others are chosen. Pick with H(ID + '/kind') against the running total in the order shown.

Sapling diameter is 3 + 6 × H(ID + '/size')² cm. The tree framework's height rule 2.36 + 0.332 × diameter is held at its 3.65 m minimum until 3.89 cm and reaches 5.35 m at 9 cm. Forest saplings carry their crown in the top 40% of their height, which is chosen.

| Plant | Height | Other size |
|---|---|---|
| Whip | 0.4 to 1.6 m | crown 0.3 to 0.8 m wide |
| White and red trillium | 0.20 to 0.40 m | three leaves 76 to 152 mm, flower 51 to 102 mm |
| Mayapple | 0.30 to 0.46 m | leaf 0.20 to 0.30 m, flower 76 mm |
| Trout lily, bloodroot, jack-in-the-pulpit | 0.10 to 0.40 m | |
| Ostrich fern | 0.9 to 1.5 m | 0.6 to 1.2 m wide |
| Christmas fern | 0.3 to 0.9 m | 0.4 to 0.8 m wide |
| Wood fern | 0.5 to 0.9 m | 0.5 to 0.9 m wide |
| Sensitive fern | 0.3 to 0.6 m | 0.3 to 0.6 m wide |
| Buckthorn clump | 2.0 to 6.0 m | four stems of 20 to 60 mm, crown 1.2 to 2.2 m wide |

Trillium, mayapple, ostrich and Christmas fern heights and the 6 m buckthorn limit are sourced. The rest are chosen. Interpolate each range with H(ID + '/size').

A buckthorn clump carries wild grapevine when H(ID + '/vine') < 1/12, which is chosen.

### The year

Read `seasonal-phenology` with `plant(key)` and use its values directly. Every date in it falls at 12:00 local time. Its values cover one calendar year, so on 1 January G and D both return to 0 until spring growth starts.

- Trillium and the carpet use key `trillium`, mayapple uses `mayapple`, all ferns use `fern`, and woody plants use their own species keys. `plant` throws a RangeError for a key it does not have, so look each key up in `keys()` once at setup and store `deciduous` for a missing one. Today only wild grapevine is missing.
- Low plants rise with G. Height is full height × G, and a plant with G = 0 or D = 1 is not drawn. Leaves tint by `coloured`, then shrink with D.
- A flower's scale is `flower` for its key. Trillium petals turn from #f4f3ea to #dba9b4 over the second half of the flower window.
- Christmas fern stays green and visible all year. When D of `fern` is 1 or G is 0 it lies flat, 0.10 m high. From there it rises to 0.10 m + G × (full height − 0.10 m).
- Ostrich fern keeps its stiff brown fertile fronds, 0.15 to 0.30 m tall, through the winter.
- Beech saplings and whips keep dead leaves in colour #c2a67f through the `dry` value.
- Buckthorn reads its spring values 14 days ahead, using `at(instant + 14 days)` while G is below 1. The service keeps only one looked-up date, so make this lookup once for the whole item when the hour changes, never for each clump. The 14 days are chosen from the guide's "weeks". In autumn it uses the normal date but draws `coloured` leaves green, because it does not turn.

Values at 12:00 with no temperature offset, worked from the catalogue dates:

| Date | Trillium | Mayapple flower | Fern G | Buckthorn G | Maple |
|---|---|---|---|---|---|
| 5 May | G 1, flower 1 | 0 | 15/42 = 0.357 | 24/40 = 0.60 | G 10/40 = 0.25 |
| 20 May | G 1, flower 0 | 1 | 30/42 = 0.714 | 39/40 = 0.975 | G 25/40 = 0.625 |
| 10 July | fully yellow, cover 1 | 0 | 1 | 1 | 1 |
| 17 July | cover 1 − 7/15 = 0.533 | 0 | 1 | 1 | 1 |
| 28 October | gone | 0 | D 13/17 = 0.765 | cover 23/36 = 0.639, green | cover 0.639, yellow |

### Leaf litter

Litter covers all code 2 ground inside a wood. Its depth L in centimetres in a maple stand uses D, the shed fraction of `sugar-maple`, and its dates P, when shedding starts, and E, when it ends. The service moves both by up to 4 days for a warm or cool September. With no offset they are 15 October and 20 November. T is the days since the last E, and S is the days from that E to 1 June. From 1 January, read E from last year's record with `at()`, once a day.

- From E to 1 June, L = 6 − 3 × T / S, going from 6 to 3. With no offset S is 193, or 194 when it spans 29 February.
- From 1 June to 25 September (116 days), L falls in a straight line from 3 to 1.5.
- From 25 September until P, L = 1.5.
- From P to E, L = 1.5 + 4.5 × D, going from 1.5 to 6.

All dates are at 12:00. The depths are chosen. A fresh fall of 3,730 kg/ha is 0.373 kg/m², and at a chosen loose leaf density of 6 kg/m³ it is 6.2 cm deep. On 5 May L = 6 − 3 × 166/193 = 3.42 cm. On 28 October D is 13/36, so L = 3.125 cm.

Multiply L by 1 in maple, 0.6 in creek and 0.4 in thicket. Cedar has a constant 1.5 cm, hemlock 2 cm and pine 3 cm of needles. These are chosen.

Depth is for drawing only. It raises the relief of the floor and hides that much of each plant's base. It never moves the collision ground. Feet sink into it by half its depth, up to 3 cm. Blend litter into a path, lawn or another stand over 0.6 m with a smooth step broken up by noise. Scatter single leaves up to 1 m onto a trail, one per square metre at L = 6 and in proportion below it.

When `fallen-leaves` exists it owns falling, wind and drifts, and reads `litter(x, z)` for the settled amount.

### Walking, pushing and bumping

- **Trilliums, mayapples, carpet, ferns and whips** never block anything. Let d be the distance in metres from a body's centre line to the plant's base. The plant leans away by 65° × clamp((0.45 − d) / 0.15, 0, 1). It springs back with a time constant of 0.5 s, so 1.5 s after the body leaves, 65° × e⁻³ = 3.2° remain. These are chosen.
- **Buckthorn** never blocks a person, an animal or a bicycle. Stems lean up to 35° with a reach of clamp((0.80 − d) / 0.50, 0, 1) and a time constant of 0.35 s, so 1.05 s later 1.7° remain. Walking stays at 1.93 m/s and running at 5.8 m/s. Play one rustle when a body enters a clump's reach, no more than one every 0.4 s for each body.
- **Saplings** are solid with a radius of 0.085 m, the smallest trunk collider in the game. The player slides around them. Until the tree framework exists, add each one with `physics.outdoor.circle(x, z, 0.085, y − 1, height)` and set `slender = true` on the barrier it returns, so the camera passes it. Do not use the rule `young` in `src/canopy.ts`, which leaves the tallest saplings blocking the camera. `Bounds` cannot remove a barrier, so set `breached = true` when a page unloads, which every collision test skips, and false when it returns.
- **Poles** have no collider. **Stems and old logs** are static bodies registered with `PhysicsService.registerBody`. They must not be barriers in `physics.outdoor`, because the controller never stands on those.
- **A stem** collides as a box as long as the log and 0.20 m wide, with its flat top at the drawn top and its base 0.10 m under the lower side. The controller steps only onto a face within 40° of level that continues for 0.08 m, so it would refuse a round stem. The width is chosen to pass that test. The player walks over the stem where its top is at most 0.20 m above the ground on the side they come from. On a cross slope the lower side can exceed that. There the stem stops a walk from below, and the player jumps it or goes round. In the five woods under Coverage, 364 of 639 stems have such a place somewhere and 287 have it along more than half of their length.
- **An old log** collides as a capsule of its drawn radius. Its 0.45 m top stops a walk. A standing jump rises 5.55² / (2 × 15.8) = 0.975 m, so the player can land on it, walk along it and step down. The top is within 40° of level for 0.275 × sin 40° = 0.177 m each side of the axis, and further out the player slides off.
- **Registering logs.** Give each body the owner `woodlots-and-understory`, mode `static`, and an `accepts` list without `world`. With `world` in the list the service refuses any body more than 0.02 m inside the terrain, and every log is sunk deeper. Check `ok` in the result, and try a refusal, such as `deep overlap` with a person, again once a second. Every sweep reads every registered body, so register only the logs whose axis is within 30 m of the player or of the car they drive, and remove them beyond 34 m. Both distances are chosen. In wood 911 at most 21 solid logs have centres within 30 m of any log.
- The log never moves when hit, and a player on foot takes no damage.
- **Vehicles.** A vehicle of 300 kg or more moving at 2 m/s or faster flattens every whip, fern, flower and buckthorn clump under its body. Flattened plants lie at 80°. For each clump the vehicle loses 600 J or 10% of its kinetic energy, whichever is less. Both are chosen. A 1,500 kg car at 5 m/s has 18,750 J, so one clump leaves √(2 × 18,150 / 1,500) = 4.92 m/s. The lightest case, 300 kg at 2 m/s, has 600 J and keeps √(2 × 540 / 300) = 1.90 m/s. Apply the loss as one `impulseAt` against the direction of travel. Below 2 m/s, plants bend as they do for a person. A stem or old log gives the vehicle a normal static collision through the physics service, and the vehicle's owner applies damage.
- Flattened clumps, whips and ferns stay flat until the next 10 April. Flowers lie flat until they next die back.

### Sound and touch

Give code 2 in a wood the leaf footstep set, with dryness equal to 1 minus the `wetness` read from surface weather. Dry leaves crunch at 1 and are silent at 0. Needle floors use the soil set at half volume. Until `surface-footstep-foley` exists, keep today's grass footstep for code 2.

### Snow and rain

Snow depth is `snowDepthM` from the surface weather `sample`, in metres. Hide the part of every plant and log below the snow surface, and whiten upward surfaces above it with the coverage from surface weather. At 0.10 m of snow, a pole disappears, a stem shows about 0.08 m and an old log about 0.35 m. Wet litter and bark darken through the shared wet film. Wind moves leaves through the `plants` function of `wind-field`, which works out the wind for every instance on the processor. So give it only saplings and clumps within 30 m, up to 309 instances by the counts under Detail and limits, and sway the low plants in their own shader from one wind sample at the player. The split is chosen. Logs and litter do not move.

### Wood from logs

Each stem and old log offers `yield(id)` with its species group, decay and volume in cubic metres. Whole logs give all of it as usable wood, half-rotten logs half and soft logs none. Poles have no yield, and `yield` throws for an unknown ID. When a log is marked as taken, its drawing and collider go together. The built `crafting-system` does not read logs. The later item crafting-materials will connect them.

## States and edge cases

- **Loading.** Register one `world-streaming` provider during `setup`, because `register` throws while an area ticket is pending. A 256 m page is prepared in full before it is shown, and its plants, logs and colliders appear together. If a log would overlap the player, delay only that log until they are 1 m clear.
- **Leaving and returning.** The streaming service releases pages. Returning rebuilds the same rows. When the signal is aborted, dispose what was made and discard late results.
- **Failure.** A provider that rejects fails the area ticket for every provider, and a `setup` that rejects stops the whole game. So this item catches its own load errors in both places. If a page file is missing, too short or fails its digest, return an empty batch, keep the present soil texture and mature trees, and try once more after 5 active seconds, filling the same batch. After a second failure, wait until the page is next loaded. If the model file fails but the rows load, show no plants and add no log colliders, so nothing invisible blocks the player. Report each failure through `observe`.
- **Trees change.** When a mature tree is added, moved or removed, the next data release recomputes the wood. Falling trees belong to the tree items.
- **Pause, sleep and time jumps.** Bending stops while paused. After a time jump, set every plant to its new state at once.
- **Two bodies at one plant.** Use the larger lean.
- **Saving.** The built `save-state` stores what the feature host collects. Give this item `version: 1`, an `accepts` guard and a `save` function, read the old state in `setup`, and call `ctx.checkpoint()` after a change. Save the sorted IDs of flattened plants and taken logs with the date of each change. Loading after the next 10 April drops the flattened entries. If storage is unavailable, corrupt or held by another tab, the changes last for the session only. An unknown ID in a save is ignored and kept.
- **Walls, glass and interiors.** Code 2 is never painted inside a building footprint, so no plant stands there. Inside a room do no bending. Through a window, plants draw as usual.
- **Water.** Code 6 is water, so nothing is placed in it, and no log crosses a stream. Bridge decks belong to ways and stay clear.
- **Bad data.** A wood with an open ring, fewer than three points or no code 2 ground is listed in the coverage report and gets nothing. A repeated ID stops the build.
- **Wood painted as lawn.** Row 695 is wood in the map but has no code 2 ground. Row 290 has code 2 on 707 of 5,305 points of a 2 m grid, and its centre is outside the playable world. Hold both, with no plants, until site photographs settle which is right.
- **Steep ground.** Plants stand upright. Logs keep the bearing from the fitting rule and lie along the slope.
- **Reduced motion.** Plants still lean out of the way, without the spring sway.

## Interfaces

Put code in `src/things/woodlots-and-understory/`, tools and Blender sources in `tools/things/woodlots-and-understory/` and exports in `public/assets/things/woodlots-and-understory/`.

### What it needs

List built features in `requires`: `feature-modules`, `game-clock`, `seasonal-phenology`, `material-library`, `asset-pipeline`, `level-of-detail`, `world-streaming`, `wind-field`, `ground-surfaces`, `placement-data`, `surface-weather-layer`, `physics-and-ragdoll`, `player-controller`, `environment-state`, `save-state` and `capture-harness`. Naming an absent feature stops the game at startup, and `ctx.get` throws for any ID not in `requires`. Make `requires` a getter that adds each feature below only when `catalogue()` lists it.

| Dependency | Use | Until it exists |
|---|---|---|
| tree-framework | `stageTree` for saplings, with form `young` and the limits under Art direction | Draw saplings with this item's own mesh and add the 0.085 m collider |
| city-tree-inventory | `standing(rect, signal)` for trunk positions | Tree rows in `campus.json` |
| private-and-woodlot-trees | Wood outlines, holes, stand tags, heights and trunk IDs from its handles. Corrections go through its ledger | The 51 wood areas in `campus.json` and the present random trees |
| ground-cover-and-mulch (no spec yet) | Moss patches on logs and cedar floors, and planted periwinkle where a garden meets a wood | A moss layer in the log material. No periwinkle |
| tree-buckthorn-and-invasives (no spec yet) | The plant's own model, bark and berries for each clump ID | The thicket mesh here, without berries |
| tree-eastern-hemlock | `crowns(rect)` | Stand polygons only |
| ground-material-behaviour | Its spec already defines a `litter` ground for code 2. Use it for steps and grip | The code 2 ground as it is today |
| fallen-leaves, surface-footstep-foley | As described above | This item supplies all litter. The grass step stays |

**Where the rows are kept.** Publish the stand polygons and their evidence through `placement-data`, with IDs such as `woodlot-911-maple-1`. Do not publish plants and logs there. It refuses IDs with a slash, and its rows of published street furniture and buildings take 2,531 bytes or more each. At that size the 161,950 rows of the 42 woods centred in the playable world would be about 410 MB of JSON. Put them in this item's own binary file for each 256 m page, with a manifest that gives the version, row count and SHA-256 of each page. A row takes 20 bytes:

- layer, kind, size and flags, 1 byte each
- the grid cell a, b, and for a colony stem c, d, as four signed 16-bit numbers
- x and z in centimetres inside the page, as two unsigned 16-bit numbers
- for a log, bearing in 2 bytes, length in 1 and decay in 1

That is 3.24 MB for all of them. The largest page of woods 21 and 911 has 12,224 rows, or 244 kB. The ID is rebuilt from the layer and cells.

This item and the woodlot tree item join by canonical tree ID, and neither scatters extra mature trees. This item owns saplings under 10 cm, including beech root suckers.

### What it offers

The service `woodlots-and-understory` provides:

- `standAt(x, z)`, returning the kind, wood ID and distance to the edge, or null outside a wood. It answers at once from loaded pages.
- `litter(x, z)`, returning depth in centimetres, kind (leaf or needle) and dryness.
- `rows(layer, rect, signal)`, returning a releasable handle with ID, position, kind, size, condition and revision, read from the page files. An unknown layer throws.
- `logs(rect)`, with axis ends, radius, class and decay, and `yield(id)`.
- `setCondition(id, 'flat' | 'taken' | 'standing', revision)`. Each row has its own revision, which rises by one with each change. An old revision returns `{ok: false, reason: 'revision'}` and changes nothing. An unknown ID or state throws. To change many rows, read each row's current revision first.
- `subscribe(fn)` for changes to conditions and loaded pages. It returns a function that stops it. Listeners run once per frame with all finished changes in one list. An error in one is caught and reported, and the others still run. Listeners must do slow work later.

Who uses it:

- **laurel-creek-natural-area, huron-natural-area-vegetation, homer-watson-park-forest, grand-river-valley-woodlands and kitchener-woodlots-and-wetlands** add stand polygons and site factors to the ledger.
- **uw-ecology-gardens** takes the fern, trillium and mayapple models and places them itself.
- **mushrooms-moss-and-lichen** reads `logs` and decay. **poison-ivy-and-nettles** reads `standAt`, with distance to the edge.
- **hobby-foraging** reads `rows` and sets a picked plant to `taken`.
- **Wildlife items**, including deer, coyotes and foxes, read `standAt` for cover and `logs` for dens.
- **crafting-materials** reads `yield`. **nature-trails** changes ways, and the next data release moves plants off them.

### Existing code

- Keep the `wood` areas made in `tools/map.mjs`, and the ground code 2 painted for them in `tools/surfaces.mjs`.
- The random 6.4 m tree fill in `tools/map.mjs` is replaced by private-and-woodlot-trees.
- In `src/graphics.ts`, code 2 blends one `earthTex` sample. The shader cannot tell a wood from a planting bed, since both are code 2. Add a stand mask, one 1,024² single-byte texture at 1 m per texel that follows the player, holding the stand kind or 0. Where it is not 0, draw litter instead of soil. Its size is chosen. The South Campus Hall court patch (x 108.5 to 124.6, y 112.4 to 131.6) must look unchanged.
- Keep `src/grass.ts`. Its lawn test needs code 1, so no grass grows on wood floors.
- Keep `Woods` in `src/trees.ts`. This item does not call it.
- `src/sound.ts` gives codes 1, 2 and 7 the grass step. Change it only through the foley item.

### Tests

`registerCapture('woodlots-and-understory', adapter)` takes `prepare`, `ready`, `target`, `observe` and `dispose`. Prepare can set detail to `auto` or `full`, turn each layer off, force a page or model file to fail, set a plant flat, place a test body or vehicle body, and advance bending by an exact time. Fixtures vanish on reload, so prepare must set them again. Observe reports the loaded pages, row counts by layer, stand at the player, litter depth, each named plant's lean, submitted triangles and draws. A fixed harness camera refreshes only trees, terrain and atmosphere, so the adapter must also refresh this item's culling and detail for that camera. The tool is `node tools/things/woodlots-and-understory/check.mjs N OUT`, where N is the milestone.

## Coverage

These counts come from node scripts run on 24 December 2026 against `public/assets/campus.json`, `ground.bin` and `cover.bin`. The SHA-256 of `campus.json` is `d50ecf9f08decc5c77a0ddeab234850ead8b37afe7be1d9bd7eb2c1cf4390804`, of `ground.bin` `e50c44cbcbc4ab3217792d84059c6f37e664b191c1588c249c945926c23c2960` and of `cover.bin` `09d254d1188c31bacccea1321c641a45b43684da0d2d143fc1aef401cc66bf7b`.

**In the game's ground today.** There are 51 wood areas with 546,861 m² inside their outer rings. 42 have the centre of their bounding box inside the playable world. 5,141 of 16,206 tree rows stand inside a wood. A 4 m sample of all woods found 28,849 points on code 2, 2,497 on lawn, 1,272 on water, 1,166 unmapped and 252 on paths, roads, pitches or pavers.

The five largest woods checked, using today's trees and the placement rule above:

```
21 log 513, sapling 2002, whip 7240, fern 1861, buckthorn 916, trillium 4592, mayapple 1312, carpet 4071
911 log 814, sapling 3237, whip 11708, fern 2392, buckthorn 1712, trillium 1586, mayapple 3291, carpet 5264
155 log 607, sapling 2449, whip 8641, fern 1778, buckthorn 1408, trillium 2190, mayapple 706, carpet 4940
76 log 210, sapling 878, whip 3034, fern 451, buckthorn 568, trillium 313, mayapple 599, carpet 1223
629 log 356, sapling 1423, whip 5075, fern 987, buckthorn 726, trillium 919, mayapple 597, carpet 1902
```

Woods 155, 76 and 629 use the factors for other woods. The totals change when real trees replace the random ones.

**Kitchener.** The same script sorted the 625 land classification polygons:

| Kind | Polygons | Area |
|---|---|---|
| maple | 127 | 263.11 ha |
| creek | 130 | 217.25 ha |
| pine | 39 | 63.71 ha |
| cedar | 38 | 51.59 ha |
| hemlock | 14 | 21.05 ha |
| thicket | 27 | 11.92 ha |
| open | 250 | 199.59 ha |

So 375 polygons and 628.63 ha belong to this item.

**The named places.**

| Place | Evidence | Stands | In today's ground |
|---|---|---|---|
| Laurel Creek Conservation Area | Management plan, imagery | maple, pine and creek polygons to be traced in milestone 1 | No |
| Hillside Park | Trail notes, imagery | maple and creek, with the cedar group to be traced | No |
| Environmental Reserve | University pages, imagery | maple and creek by the 15 m rule | In part, wood 18 has its centre outside |
| Steckle Woods | Classification | maple 24.58 ha, pine 1.72, creek 1.13 | No |
| Tilt's Bush | Classification | cedar 11.87 ha, creek 8.75, hemlock 5.87, thicket 1.41, maple 1.39 | No |
| Natchez Woods | Trail notes, imagery. No classification polygon | maple slope, creek and cedar at the two streams, hemlock group | No |
| Homer Watson Park | Classification | maple 31.69 ha, pine 10.98, cedar 8.16, creek 7.51. Its hemlocks come from `crowns` | No |

Places outside today's ground are prepared as data, and fill when `city-map-data` adds their pages.

**Changing data.** The ledger pins the classification layer by its edit time. A newer edit is compared by polygon ID and applied only after review. Credit the City of Kitchener, OpenStreetMap contributors and iNaturalist photographers on the credits page.

## Art direction

The floor should read as matte litter, low plants, thin stems and a closed edge, never planted in rows.

**Silhouettes.** Trillium has three leaves in a flat whorl and one flower above them. Mayapple is an umbrella with the flower in the fork below. Ostrich fern is a shuttlecock and Christmas fern a low spray. Buckthorn is several crooked stems from one base, with leaves down to the ground at the edge. A forest sapling is a bare thin pole with a small flat crown.

**Materials.** Use the vegetation and wood recipes of the material library, plus finishes registered here with `registerFinish` as `woodlot-litter-leaf`, `woodlot-litter-needle` and `woodlot-log`. A finish only adjusts values such as tint and roughness on a family that exists. It cannot add textures, so this item brings its own litter and log maps, sampled in its own shaders and in the ground shader.

| Part | sRGB |
|---|---|
| Fresh maple litter, November | #a8733c |
| Old litter, May | #7a624a |
| Needle litter | #6b4a33 |
| Trillium leaf | #4d7a3a |
| Mayapple leaf | #6a9a4a |
| Fern, July | #5f8f3c |
| Buckthorn leaf | #3f6630 |
| Buckthorn bark, with pale marks | #5b5048 |
| Log bark, whole | #6e645a |
| Log wood, bare and soft | #8a6b4c |
| Moss | #5d7a34 |

Colours are chosen. Compare them with the contact sheet. Vary each plant's lightness by up to 8%.

**No repeating floor.** The litter tile covers 2.4 m. Blend three turned and shifted samples on a hexagonal grid, and vary colour with noise at 7 m and 31 m. Within 6 m of the camera, add curled leaves as real shapes, 40 per square metre.

**Wear.** Within 1 m of a trail, litter is thinner and crushed. Buckthorn at a trail has a few clipped stem ends. One log in five within 3 m of a way has a top worn by sitting.

**Detail and limits.** The counts are the largest around any point on a 12 m grid in the five woods above. Each level is multiplied by all plants inside its outer radius, which overstates the total.

| Layer | Triangles at 0 to 12, 12 to 30, 30 to 60 and 60 to 120 m | Largest count within 12, 30, 60 and 120 m | Total |
|---|---|---|---|
| sapling | 1,024 / 256 / 32 / 8 | 36 / 190 / 617 / 1,483 | 117,112 |
| whip | 240 / 60 / 16 / 4 | 109 / 621 / 2,143 / 5,399 | 119,304 |
| fern | 360 / 72 / 12 / none | 34 / 160 / 554 | 30,408 |
| log | 1,200 / 300 / 60 / 12 | 10 / 48 / 155 / 375 | 40,200 |
| buckthorn clump | 1,800 / 450 / 96 / 24 | 34 / 119 / 317 / 719 | 162,438 |
| trillium | 96 / 24 / 6 / none | 292 / 1,093 / 2,115 | 66,954 |
| mayapple | 72 / 20 / 6 / none | 326 / 612 / 1,004 | 41,736 |
| carpet | 48 / 12 / 4 / none | 247 / 663 / 1,500 | 25,812 |
| near leaves | 2 each within 6 m | 4,524 | 9,048 |

The full circle is 613,012 triangles. The camera sees about a quarter of it, and culling by 16 m cells roughly doubles that, so allow half, or 306,506. From 120 to 410 m, each 16 m cell has one 16-triangle strip of distant shrubs. That is 2,063 cells or 33,008 triangles, and half is 16,504. The sum is 323,010.

| Limit for the whole item | Value |
|---|---|
| Main view triangles | 330,000 |
| Shadow triangles, saplings, whips, clumps and logs within 30 m at their second level | 155,000 |
| Main view draws | 34 |
| Shadow draws | 6 |
| Textures in ASTC 4×4 or BC7, and the stand mask | 26.3 MB |
| Geometry and instance memory | 6 MB |

The shadow count is 190 × 256 + 621 × 60 + 119 × 450 + 48 × 300 = 153,850. Main draws are 4 for each of whips, logs and clumps, 3 for each of ferns, trilliums, mayapples and carpet, 1 for leaves, 1 for the distant strip and 8 for saplings, which is 34. Shadow draws are 2 for saplings and 1 for each other layer, which is 5. Kinds within a layer have equal vertex counts, so they share one draw.

Textures are one shared set of three 2,048² maps, 3 × 2,048² × 4/3 = 16.78 MB, and two litter sets of three 1,024² maps, 6 × 1,024² × 4/3 = 8.39 MB. Both include smaller levels, 25.17 MB in all. The stand mask adds 1,024² bytes, 1.05 MB, for 26.21 MB.

All these limits are chosen from counts, and nothing in this item has been timed. The busiest measured scene leaves 1,326,631 triangles and 469 draws on a laptop, and 684,837 and 241 on a phone. This item uses at most 485,000 and 40. That scene is not a wood, so the builder must first measure Forest and Trail without this item, and time page decoding, the wind for 309 plants and the bodies of 21 logs.

**Change with distance.** Cross-fade between levels over 15% of the distance using a fixed screen pattern, with a 0.9 factor on the way back. Low plants fade into the floor between 50 and 60 m, and the floor takes on their average colour. At 60 m in a 1,080-pixel-high view with a 56° field, an 80 mm flower is 1.4 pixels wide. Fade whips and saplings into the distant strip between 105 and 120 m.

**Reference asset.** Put each model beside the approved Arts Quad bench, `campus-bench.glb`, in the light of the art reference set. At 2 m, leaves must hold a clean edge and bark must be as finely detailed as the bench's wood.

## Milestones

```json
[
  {"title":"Woodlot ledger and repeatable placement in both cities","goal":"Build the offline tool that sorts woods into six stands, holds site factors, and places every plant and log with the fixed hash rule. Publish the stands through placement-data and the rows in this item's own page files, with the service that reads them and a coverage report."},
  {"title":"Leaf litter and the spring floor in the Urban Forest and Waterloo Park","goal":"Replace the soil texture inside woods 21 and 911 with seasonal leaf and needle litter, and draw trilliums, mayapples, the spring carpet and ferns through the full year, with bending around bodies and smooth detail changes."},
  {"title":"Saplings, whips and fallen logs with collision","goal":"Add young trees, seedlings and shrubs by stand, and fitted logs in three sizes and three decay looks, which the player can step over, stand on or walk around. Expose log volume for crafting."},
  {"title":"Buckthorn edges, snow, sound and lasting damage","goal":"Close the wood edges with buckthorn that greens early and stays green late, bends around people and is flattened by vehicles. Add snow burial, leaf footsteps, saving of flattened plants and their return in spring."},
  {"title":"Every wood on the map, within the performance limits","goal":"Fill all eligible woods in the playable ground, and check the prepared Kitchener and Waterloo sites as data so they fill when their ground arrives. Meet the item limits and frame time on desktop and phone settings."}
]
```

## Acceptance checks

### Setup for every check

These checks are traced in code only and have not been run. Each needs what its milestone delivers. Today the woods have only mature trees and soil.

Run on Ralph in desktop Chrome at 960 × 540 pixels through the capture harness, which uses device scale 1 and the America/Toronto time zone. Every case gives its date in `when`, `seed` 17, `sky` `Clear` and the start in `pose`. Every time is 12:00, when the season dates change. The harness has no field for wind, snow, wetness or temperature, so set them in `fixtures`:

```json
{"seasonal-phenology":{"march":0,"september":0},
 "environment-state":{"global":{"wind":[0,0],"wetness":0,"snowDepthM":0,"ice":0},"local":[],"points":[]}}
```

Each date is its own case. A case must finish within 90 seconds, and it runs 60 ticks for each second of play. Block outside requests. Nothing holds residents, animals and traffic away, so repeat any still in which one shows. Wait for `game`, `fonts`, `terrain`, `pose` and `woodlots-and-understory/ready` before the first still. Never wait for a number of frames.

Positions are metres east and south. Yaw 0 looks north and positive pitch looks down, both in radians. `Player` is the normal chase camera at the case's `pose`, [x, z, yaw, pitch]. `Wide` is a camera of type `fixed`, given as (east, height, south) in `at` and (yaw, pitch) in `angles`.

| Name | Player | Ground | Wide |
|---|---|---|---|
| Forest, in the Urban Forest | (−633.66, 50.67), 0.3, 0.18 | 0.190 m | (−631.30, 4.83, 58.31), (0.3, 0.30) |
| Trail, in Waterloo Park west | (533, 303.7), −0.49, 0.18 | −4.775 m | (528.29, −0.25, 312.52), (−0.49, 0.22) |
| Edge, on the lawn 9 m outside wood 911 | (255.9, 593.1), 2.276, 0.10 | −0.228 m | (265.04, 6.20, 585.32), (2.276, 0.25) |

Counts at these places with today's trees, from the placement script:

```
Forest, 15 m: trillium 457 (193 flowering), mayapple 194 (47 flowering), carpet 53, fern 14, sapling 45, whip 145, log 10, buckthorn 4
Trail, 15 m: trillium 68 (26 flowering), mayapple 75 (27 flowering), carpet 32, fern 10, sapling 31, whip 112, log 9, buckthorn 1
Edge, 20 m: buckthorn 41, sapling 27, whip 105, fern 10, log 5
```

If the trees have changed since, rerun the script and use the new numbers. Check 2 always uses the frozen files.

### Checks

1. **Milestone 1, Kitchener sorting.** Run the tool on the pinned classification layer. Expect 625 polygons with the counts in the table under Coverage. Expect Steckle Woods to have 24.58 ha of maple and Tilt's Bush 5.87 ha of hemlock. Change one code to `SWCO3-1` and expect hemlock. Change it to an unknown `ZZZ` and expect open with a line in the report. A box query for Natchez Woods must report no polygon and use the ledger outline instead.

2. **Milestone 1, frozen placement.** Run the rule on the three files whose digests are under Coverage. For woods 21, 911, 155, 76 and 629 expect the five rows of counts printed there. Write one line per row as `ID x z`, in whole centimetres from `Math.round(100 × metres)`, and add the length in metres and `Math.round(100 × bearing)` for logs. Order layers by name and rows by ID in ASCII order, and join with a line feed and no final one. The SHA-256 must start with `9d8fecc19d5cf0c3`, `bb113532f3df4681`, `55cd818b121f488c`, `bceb373268c445bf` and `4b7f9d47caa2fe80` in that order. Build again with the wood order reversed and expect the same digests. Read the page files back through `rows()` and expect the same counts and IDs, with positions within 0.01 m. A file cut short by one byte must fail its digest.

3. **Milestone 1, density and clearance.** From the same output, wood 911 has 42 old, 211 stem and 561 pole logs, 814 in all, with 258.5 m³. Its plantable area is 5.92 ha, so expect 43.7 m³/ha, within the reference range of 37 to 59. Scan every row independently. Expect none off code 2, none inside its way or trunk clearance and no two solid logs or saplings overlapping. Feed the buckthorn rule distances of 0, 6, 9, 11.9 and 40 m and expect 1, 1, 0.5, 0.0167 and 0.0167. A wood with an open ring gives no rows and one report line.

4. **Milestone 1, views unchanged.** Capture Player and Wide at Forest and Trail on 5 May 2027 before and after the page files and their reading service are installed, with nothing drawn. Expect identical pixels. Then make one page file fail and expect the game to start and the same pixels again.

5. **Milestone 2, early May.** At Forest on 5 May 2027, capture Player and Wide. Expect trillium G = 1 and flower = 1, mayapple flower = 0 and fern G = 0.357. Observe must report 457 trillium stems within 15 m with 193 in flower, and litter at the player of 3.42 ± 0.01 cm. In Player, the nearest white flowers must show three petals. In Wide, the patches must fade at their rims with no rows visible. Compare both with the contact sheet.

6. **Milestone 2, the year.** Stay at Forest and capture both cameras on 20 May, 10 July, 17 July and 28 October 2027 and 20 January 2028, one case each. Expect mayapple flower 1 and trillium flower 0 on 20 May, trillium cover 1 and fully yellow on 10 July, 0.533 on 17 July and no trillium after 25 July. Litter must be 3.125 cm on 28 October. On 20 January, 61 days after 20 November, it is 6 − 183/194 = 5.06 cm, because 2028 is a leap year. Then, in a separate run, use `walk.clockQA` to advance the clock from 1 May to 12 May in 1-hour steps. No flower may change size by more than 1/168 in one step, since each side of the peak lasts 7 days.

7. **Milestone 2, floor joins.** At Trail on 5 May 2027, capture Player, Wide and a fixed camera at (533, −3.2, 303.7) with angles (−0.49, 1.2). The litter must meet the 4.15 m path over 0.6 m with no straight line and no visible tile. Then use pose [116, 122, 0, 0.6] at the South Campus Hall court before and after, and expect the soil patch to have identical pixels.

8. **Milestone 2, bending.** At Forest with movement frozen, choose the trillium stem nearest the player. Place the test body with its centre line 0.30 m from the stem and expect a lean of 65°. At 0.375 m expect 32.5° and at 0.45 m expect 0°. From 0.30 m, remove the body and advance 1.5 s. Expect 3.2 ± 0.2°. Put two bodies on opposite sides at 0.30 m and 0.375 m and expect 65°, not 97.5°. Capture Player and Wide with the body in place, and expect no stem to pass through the feet.

9. **Milestone 3, layers of the wood.** At Trail on 5 May 2027, capture Player and Wide. Expect 31 saplings, 112 whips and 9 logs within 15 m, and none on the path. At 20 January 2028, beech saplings hold pale leaves and maple saplings are bare. A sapling must read as a thin pole with a high crown.

10. **Milestone 3, small log.** Log `log/19/77` in wood 911 is a stem at (159.951, 623.853), 6 m long, bearing 2.9064. Use pose [159.252, 620.936, −2.9064, 0.18], which is 3 m from its axis on the higher side and faces it. Hold KeyW from tick 0 to 240. The ground falls about 0.085 m per metre here, so the top is about 0.12 m above the ground where the player steps up and 0.18 m where they step down. Both are under the 0.20 m step, so the player must cross without a jump. Expect the player beyond the axis by tick 240, with a highest rise of 0.12 to 0.20 m over the local ground. No other solid log is within 0.84 m of the route. Record Player and a fixed side camera at (164, −0.5, 618), angles (2.54, 0.36).

11. **Milestone 3, big log.** Log `log/67/33` in wood 911 is old, at (545.017, 271.258), 11 m long, bearing 0.5862, on ground at −4.639 m. Use pose [543.358, 273.757, −0.5862, 0.18], 3 m from its axis. Hold KeyW from tick 0 to 180. The player's 0.29 m capsule meets the log's 0.275 m one, whose centre is 0.134 m from it in height, so the player must stop √(0.565² − 0.134²) = 0.55 m from the axis, within 0.03 m, having moved about 2.45 m. The log must not move and the player must take no damage. In a second case, press KeyW at tick 0, Space at 68, release Space at 72 and KeyW at 92. Expect the player to land on the log at 0.45 ± 0.04 m above the ground and to stand within 0.177 m of the axis. If the timing misses, change only the ticks and record them. Record Player and a fixed camera at (540, −2.2, 268), angles (−2.15, 0.34).

12. **Milestone 3, log failure and yield.** At the big log, start a case whose fixture for this item makes the model file fail. Expect no log, no collider and an unobstructed walk across the place. Run it again without the failure. Expect the log and its collider in the same update. `yield` for a full old log with whole bark returns 2.61 m³, and for a soft one returns no usable wood. Set it to `taken` twice with the same revision. The second call must be refused. An unknown ID must throw. With one listener that throws, a second listener must still hear the change. Capture Player and Wide from Trail with the file missing and expect no floating parts.

13. **Milestone 4, green edge.** At Edge on 28 October 2027, capture Player and Wide. Expect 41 clumps within 20 m, buckthorn cover of 0.639 drawn green, and maple cover of 0.639 drawn yellow. The hedge must hide most of the floor behind it. Repeat on 5 May 2027 and expect buckthorn G = 0.60 against maple 0.25, so the edge is greener than the trees. Repeat on 20 January 2028 and expect bare stems with the wood visible through them.

14. **Milestone 4, pushing through.** Clump `buckthorn/59/167` is at (181.324, 513.867) in wood 911. Use pose [184.324, 513.867, 1.5708, 0.18], 3 m east of it and facing it, on 10 July 2027. Hold KeyW from tick 0 to 180. No trunk or sapling is within 1.8 m of the route. The speed through the clump must match a second run with buckthorn off within 0.02 m/s. Its stems must reach 35° as the player's centre passes. Then advance 1.05 s after the player leaves its reach and expect 1.7 ± 0.2°. Expect one rustle for the entry and no two closer than 0.4 s. Record Player and a fixed camera at (182.5, −1.6, 518), angles (0.28, 0.26).

15. **Milestone 4, vehicle and saving.** With a body from this item's adapter, on flat ground with no drag, move 1,500 kg at 5 m/s through one clump. Expect 4.92 ± 0.01 m/s after it and the clump at 80°. With 300 kg at 2 m/s expect 1.90 ± 0.01 m/s. Repeat with 1,500 kg at 1.9 m/s and 80 kg at 5 m/s, and expect bending only. Next, outside a harness case, flatten one clump at Edge on 28 October 2027 through `setCondition`, wait for the checkpoint and reload the page in the same browser profile. It must still be flat in Player and Wide, and also after leaving until its page unloads. Load at 12:00 on 10 April 2028 and expect it standing. With browser storage unavailable, expect the flat state to last for the session and the game to start as usual.

16. **Milestone 4, snow and sound.** At Trail on 20 January 2028, set `snowDepthM` to 0.10 in the `environment-state` fixture. Expect no poles visible, stems showing 0.08 ± 0.03 m and old logs 0.35 ± 0.03 m on level ground. Capture Player and Wide. In two more cases set the snow to 0 and `wetness` to 0 and then 1. Expect the reported leaf dryness to be 1 and then 0. With the foley item absent, expect the present grass step and no error.

17. **Milestone 5, detail steps.** At Forest and Trail on 5 May 2027 and at Edge on 10 July 2027, capture Player and Wide once with detail `auto` and once with `full`, with everything else frozen. For each pair the mean difference must be at most 2/255 per channel. At least 99.5% of pixels must differ by at most 16/255, and no connected group over 24 pixels may exceed that. These limits are chosen. Then record a walk along Trail from (532.1, 305.49) to (541.45, 289), a distance of 19.0 m, at yaw −0.516 for 10 s. Watch for any pop or flicker.

18. **Milestone 5, cost.** At the three places, on 5 May, 10 July and 28 October 2027, read submitted triangles and draws with the item on and off. The difference must be at most 330,000 main and 155,000 shadow triangles, and 34 main and 6 shadow draws. Texture memory may rise by at most 26.3 MB. Run `node tools/things/performance-budget/run.mjs check --build PATH --out DIR`, which must still pass. It visits only the Arts Quad and the shops, so this item's tool must also time the three places with the same frame meter at laptop and phone settings. There, the 95th percentile frame must stay within 20 ms and 35 ms, no interval may exceed 50 ms and 70 ms, and total calls and triangles must stay under 1,500 and 5,000,000 on the laptop and 1,200 and 4,000,000 on the phone setting.

19. **Milestone 5, the whole map.** Print a line for each of the 51 wood areas with its site, stand areas, row counts and digest. Rows 290 and 695 must show as held until their photographs are reviewed. Every other wood with code 2 ground in the world must have rows. For wood 18 and the seven named places, run the rule on their outlines as detached data. On a flat test square with x and z from 0 to 100 m, with no trees or ways and no edge near, expect exactly 692 saplings and 147 logs before the fitting and log clearances. The average for logs is 152. Capture wood 629, not used above, on 10 July 2027: Player at pose [−1167.66, −85.95, 1.9635, 0.18] on ground at 0.991 m, and Wide at (−1160.27, 3.6, −89.01) with angles (1.9635, 0.25). Also capture woods 21, 911 and 629 from fixed cameras at (−571, 60, −21), (336, 59, 448) and (−1114, 65, −21) with angles (0, 1.2). No wood may end in a straight cut at a page border.

20. **Milestone 5, streaming.** In the item's own tool, outside a harness case, use `walk.go` from Trail to Forest, 1,194 m away, and back three times, waiting for ready each time. Expect the same row IDs each time, no page shown in part, no log collider left behind, and memory within 1 MB of the first return. Cancel a page while it loads and release its result late. Nothing from it may appear. Capture Player and Wide at Trail before and after, and expect the same pixels.

## Out of scope

- Mature trees: tree-framework, the species items, city-tree-inventory and private-and-woodlot-trees.
- The detailed buckthorn model, berries, other invasive trees and the Nature Stewards volunteers: tree-buckthorn-and-invasives.
- Falling leaves, drifts and curbside collection: fallen-leaves. Seeds, cones, twigs and storm branches: fallen-branches-and-tree-litter.
- Streamside and wetland plants: riparian-creek-vegetation and wetland-vegetation. The 250 open polygons go to them and to the meadow items.
- Trail surfaces, signs, boardwalks and footbridges: nature-trails, multi-use-trails and footbridges.
- Mushrooms, lichen, poison ivy, nettles, picking, crafting and animals: the items that use the hooks above.
- Breaking or cutting saplings: destructible-vegetation. Stumps: tree-stumps-and-removals.
