# Ironwood, musclewood and pyramidal hornbeam

## Summary

Four small hardwoods in Waterloo and Kitchener look like themselves. Ironwood has bark that hangs in loose narrow strips and carries papery clusters like hops. Musclewood is a low, crooked tree with smooth grey bark over a trunk that bulges like a flexed arm. Pyramidal hornbeam is a tight upright flame of leaves that fits a narrow boulevard, and European hornbeam is a looser version of it. All 1,683 standing records share three exported shapes, two variants of each and one small texture set. Most of the trees in Waterloo are saplings 3 to 5 cm thick, so the saplings must be as convincing as the old trees.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory and fall-colour are written specs with no code. The game now draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds. Every framework, inventory or fall-colour function named below is a promise in its spec. Build the framework's milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026, queried 24 December 2026. It holds 1,371 rows of these species with STATUS Existing. Take species, position, TREE_TYPE and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026, queried 24 December 2026. It holds 312 ACTIVE rows. Take species, position, LOCATION, PARK, OVERHEAD_HYDRO and MAP_DBH_CM.
- [Kitchener Crown Height Model 2019](https://app2.kitchener.ca/appdocs/opendata/ORTHO/Crown_Height_Model_2019_Kitchener.tif), a 1 m height raster, sampled 24 December 2026 at every Kitchener row. Take the height curves. A taller neighbour can raise a sample, so the curves follow open boulevard trees.
- `public/assets/campus.json` and `tools/canopy.mjs`, read 24 December 2026. They give the position and height of the 66 trees of these species already on the map, and show which of those heights were measured.

### Shape, bark, leaves and fruit

- [NC State Extension, Ostrya virginiana](https://plants.ces.ncsu.edu/plants/ostrya-virginiana/), read December 2026, undated. Height 20 to 40 feet, spread 15 to 30.8 feet, horizontal drooping branches, alternate doubly toothed leaves, pods shown from summer into winter, undistinguished yellow autumn colour with leaves that often drop early.
- [Go Botany, Ostrya virginiana](https://gobotany.nativeplanttrust.org/species/ostrya/virginiana/), read December 2026, undated. Blades 80 to 100 mm by 40 to 50 mm. Adult bark is ridged or plated and peels or hangs off.
- [Wikipedia, Ostrya virginiana](https://en.wikipedia.org/wiki/Ostrya_virginiana), read December 2026. Trunk 20 to 50 cm, male catkins 20 to 50 mm, each papery sac 10 to 18 mm.
- [Trees Canadensis, ironwood](https://treescanadensis.ca/ostrya-virginiana-ironwood/), read December 2026, undated. Young bark is smooth, glossy and reddish brown. Bloom runs from late April to early May. Leaves fade from dull yellow to brown and some stay into late winter.
- [Photograph of ironwood bark](https://commons.wikimedia.org/wiki/File:Ostrya_virginiana_bark.jpg), Rob Duval, New Hampshire, December 2013 upload, viewed 24 December 2026. Take the bark: flat grey-green strips a few centimetres wide, broken across at uneven heights, lifted at the lower ends and showing red-brown wood colour between them.
- [Illinois Wildflowers, musclewood](https://www.illinoiswildflowers.info/trees/plants/musclewood.html), read December 2026, undated. Height to 35 feet, trunk to 1.5 feet, fluted and muscular, slate grey smooth bark that becomes finely fissured, crooked branches, blades 2.5 to 5 inches by 1 to 2 inches, bracts 1.5 by 1 inch, bloom as the leaves develop.
- [NC State Extension, Carpinus caroliniana](https://plants.ces.ncsu.edu/plants/carpinus-caroliniana/), read December 2026, undated. Height 20 to 30 feet, width 20 to 35 feet, one or more trunks, bluish-grey bark stretched over an irregularly ridged trunk, orange-red autumn colour.
- [Photograph of musclewood bark](https://commons.wikimedia.org/wiki/File:Carpinus_caroliniana_bark.jpg), same photographer and date, viewed 24 December 2026. Take the trunk section: four or five long rounded ridges of unequal width on the visible side, with narrow dark valleys that lean slightly around the stem, and pale lichen blotches.
- [NVK Nurseries, Carpinus betulus Fastigiata](https://www.nvknurseries.com/plant/Carpinus-betulus-Fastigiata), Dundas, Ontario, read December 2026. Height 12 to 15 m, spread 7 to 8 m, narrow with vertical branching, yellow-orange autumn colour, smooth grey fluted bark, suited to boulevards.
- [NC State Extension, Carpinus betulus](https://plants.ces.ncsu.edu/plants/carpinus-betulus/), read December 2026, undated. Height 40 to 60 feet, spread 30 to 40 feet, catkins in April and May before the leaves.
- [Wikipedia, Carpinus betulus](https://en.wikipedia.org/wiki/Carpinus_betulus), read December 2026. Blades 40 to 90 mm with corrugated veins, bracts 30 to 40 mm, bark smooth and greenish grey even in old trees.

### Wood

- [The Wood Database, hophornbeam](https://www.wood-database.com/hophornbeam/) and [American hornbeam](https://www.wood-database.com/american-hornbeam/), read December 2026. Basic specific gravity 0.63 and 0.58.
- [USDA Urban Tree Database report PSW-GTR-253](https://research.fs.usda.gov/treesearch/52933), 2016. It lists 598 kg/m³ for Carpinus betulus Fastigiata.

This item adds no player action, so no reference game footage was timed.

## Player experience

The player walks along Shakespeare Drive. In the strip of grass between the sidewalk and the curb, only about three metres wide, stands a young tree shaped like a candle flame. Its branches rise almost straight up and its small ribbed leaves are packed close. A person can pass without brushing it, and so can a car.

In a park planting the saplings are as thin as a broom handle. Some have a neat single stem with red-brown bark. Others lean, fork low and have cool grey bark. Their leaves are full size, so a small tree has few leaves and not tiny ones.

An old ironwood on a Kitchener boulevard has a trunk covered in hanging strips. The player can see the shaggy edge against the light from across the street. In July pale green clusters like hops hang at the ends of the twigs. An old musclewood nearby is wider than it is tall. Its trunk has long smooth ridges that catch the sun on one side and hold shadow on the other.

In late April yellow-green catkins hang from bare twigs. In October musclewoods turn orange, red or yellow while ironwoods go a plain dull yellow. In January the young hornbeams still hold some copper-brown dry leaves, and the ironwoods beside them hold a few.

These results are bad:

- A smooth round trunk with a picture of muscles painted on it.
- Ironwood bark that looks like maple bark.
- A pyramidal hornbeam drawn as a cone with a flat bottom, or a crown that covers the sidewalk.
- A 3 cm sapling with large branches, fruit or shaggy bark.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason beside them or at the head of their table.

### Kinds

Register three species with tree-framework: `ostrya-virginiana`, `carpinus-caroliniana` and `carpinus-betulus`, the last with a `fastigiata` cultivar override. Keep one table in `profile.ts` from the inventory key to a kind and a phenology key.

| Kind | Inventory key | Phenology key | Exported shape |
|---|---|---|---|
| Ironwood | `ostrya-virginiana` | `ironwood` | ironwood |
| Musclewood | `carpinus-caroliniana` | `american-hornbeam` | musclewood |
| Pyramidal hornbeam | `carpinus-betulus` with `fastigiata` | `pyramidal-hornbeam` | upright |
| European hornbeam | `carpinus-betulus` | `european-hornbeam` | upright, crown radius × 1.35 |

The 1.35 is chosen. It makes a 90 cm European hornbeam 10.8 m wide, inside NC State's 9.1 to 12.2 m, while the pyramidal tree stays at 8.0 m, NVK's upper figure. Kitchener's 15 cm European tree has a measured crown radius of only 1.0 m, so the plain species must also look upright when young.

### Growth

Supply these knots to the framework, which interpolates between them. Each cell is height / crown radius / crown base.

| d (cm) | Ironwood | Musclewood | Pyramidal hornbeam |
|---|---|---|---|
| 3 | 2.9 / 0.55 / 0.9 | 2.4 / 0.60 / 0.5 | 2.7 / 0.35 / 0.5 |
| 5 | 3.5 / 0.80 / 1.1 | 3.0 / 0.90 / 0.6 | 3.3 / 0.50 / 0.6 |
| 8 | 4.4 / 1.30 / 1.4 | 3.8 / 1.40 / 0.8 | 4.3 / 0.75 / 0.7 |
| 14 | 6.1 / 2.40 / 1.8 | 5.0 / 2.40 / 1.1 | 6.3 / 1.25 / 0.9 |
| 25 | 8.25 / 3.95 / 2.13 | 7.2 / 3.90 / 1.5 | 9.3 / 2.20 / 1.2 |
| 35 | 9.5 / 4.70 / 2.3 | 8.5 / 4.65 / 1.7 | 11.3 / 3.00 / 1.4 |
| 50 | 11.0 / 5.40 / 2.5 | 9.6 / 5.20 / 1.9 | 13.2 / 3.70 / 1.6 |
| 90 | 13.0 / 6.00 / 2.7 | 10.6 / 5.60 / 2.0 | 15.0 / 4.00 / 1.8 |

- **Ironwood** follows the height model. Kitchener's medians are 4.41 m at 8 cm, 6.28 m at 14 cm and 8.10 m at 23 cm. Against the 25 boulevard ironwoods of 14 cm and more with a usable sample, the curve has a mean absolute error of 1.24 m. The mature radius matches the 9.4 m upper spread from NC State.
- **Musclewood** follows open trees on Highpark Avenue and Hillmount Street, which are 4.8 to 8.9 m tall at 21 to 29 cm with radii of 3 to 4.75 m. The 90 cm row stays under the 10.7 m limit from Illinois Wildflowers.
- **Pyramidal hornbeam** has little local evidence. Its mature row uses NVK's 15 m by 8 m, and the young rows are chosen to keep the crown narrower than a boulevard. The only large local tree, 32 cm in Breithaupt Park, reads 15.34 m, but its crown merges with a neighbour.

Below 3 and above 90 cm use the end row for the crown and the true diameter for the stem.

**Grove form.** The 30 ironwoods of 14 cm and more in Highland Courts Park, Kitchener, grow as a closed wood. Their median height is 1.64 times the curve above. For these IDs multiply height by 1.6 and radius by 0.85, and set the crown base at 0.45 of the new height. A 35 cm grove tree is then 15.2 m tall with a radius of 3.995 m and a base at 6.84 m. The radius factor and base are chosen for a shaded trunk. Keep the reviewed ID list in `grove.json`. Later woodlot items can add IDs to it.

### Which size a tree gets

621 of the 1,683 rows have no positive diameter: 486 ironwoods, 24 musclewoods, 77 pyramidal and 34 European hornbeams. A mapped height is often not a measurement either. `tools/canopy.mjs` starts from an estimate e = clamp(2.36 + 0.332d, 3.65, 22), or e = 7 without a diameter. It then limits a laser height to between min(0.73e, 6.3) and 1.66e + 1. For a missing diameter those limits are 5.11 and 12.62 m, and for 3 cm they are 2.66 and 7.06 m. The tool uses a laser height only between 2.8 and 29 m, so the 2.66 m limit never appears in the map. A mapped height equal to e or to either limit is a product of that formula and says nothing exact about the tree. Of the 66 mapped trees, 42 have such a height and 24 have a real laser reading.

Use this order for each tree.

1. A diameter above 0 and at most 250 cm wins and is never changed.
2. Test a mapped height against e, the lower limit and the upper limit, within 0.006 m to allow for rounding. If it matches none, it is a reading, so keep it. Without a diameter, invert the kind's height curve at that height and clamp the result to 3 through 50 cm for ironwood, 34 cm for musclewood and 35 cm for both hornbeams. The upper values are the largest Kitchener records.
3. If the mapped height matches the formula, or there is none, discard it and use the kind's curve.
4. If a diameter is still missing, draw one from the table below.

For the draw, compute u as unsigned FNV-1a over the UTF-8 instance ID, a null byte and `hornbeam-diameter`, divided by 4294967296. Interpolate linearly between quantiles, in centimetres.

| Kind | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 1 |
|---|---|---|---|---|---|---|---|---|---|
| Ironwood | 3 | 5 | 5 | 7 | 19 | 32.5 | 38 | 42 | 50 |
| Musclewood | 2 | 3 | 4 | 5 | 8 | 21 | 27 | 27.7 | 34 |
| Pyramidal hornbeam | 3 | 5 | 5 | 5 | 5 | 5 | 8.4 | 10 | 10 |
| European hornbeam | 4 | 4 | 4 | 4 | 9.5 | 20 | 29 | 32 | 35 |

Ironwood uses the 123 measured Kitchener trees for both cities. Waterloo's own measured ironwoods are nearly all new saplings, but the 16 unmeasured ones with a laser reading invert to 12.7 through 74.8 cm with a middle value near 30, before the clamp. The unmeasured street trees are clearly older. Musclewood uses 54 Kitchener trees. Pyramidal uses 29 Waterloo street trees. European has only four measurements (4, 4, 15 and 35 cm), so treat its draw as a rough guess. Mark every drawn or inverted size `inferred`.

For example, `w-10121019` on Hiawatha Drive has a mapped height of 5.11 m, the lower limit. Its u is 0.281946, so d = 7 + 12 × 0.031946/0.25 = 8.533 cm and its height is 4.4 + (0.533/6) × 1.7 = 4.551 m. Its neighbour `w-10121022` has a reading of 5.74 m, so it keeps that height and gets d = 8 + 6 × 1.34/1.7 = 12.729 cm.

### Trunk

Keep the framework's ring at 1.3 m, its taper and its foot flare of 1.3. Ironwood has a round trunk. The other kinds have a trunk that is really lobed, because shading alone does not change the outline. At angle θ and height y the radius is

    r(θ, y) = R(y) × (1 + a (0.65 cos(5θ + φ) + 0.35 cos(3θ + 1.7φ + 0.9)))
    φ = φ0 + 0.35 y

R(y) is the framework's radius and φ is in radians, so the ridges lean 20 degrees around the stem for each metre of height. Take φ0 from the variant: 0 for A and 2.1 for B. The depth a is

- musclewood: 0.14 × clamp((d − 4)/12, 0, 1), so it is 0 at 3 cm, 0.07 at 10 cm and 0.14 from 16 cm.
- both hornbeams: 0.08 × clamp((d − 8)/22, 0, 1), so it is 0 at 8 cm and 0.08 from 30 cm.

The depths are chosen from the bark photograph, where valleys are about a tenth of the trunk's width, and from the milder fluting described for Carpinus betulus. Both cosines have odd frequencies, so the terms at θ and θ + 180 degrees cancel. Every diameter through the centre is therefore exactly 2R, and the ring still measures d. Fade the lobes to zero over the first 0.5 m of each limb.

Collision stays a circle. Legacy trees keep their present circle. For a new tree use the framework's rule of the largest exposed stem radius, which includes the lobes: 1.3 × 1.14 = 1.482 times the ring radius for a mature musclewood, with the usual minimum of 0.085 m.

### Branches

Use the framework's alternate broadleaf arrangement of 12 limbs, 36 laterals, 72 shoots and 288 leaf sprays, with rows turned 137.5 degrees. Its counts keep the autumn order unchanged. Override these values, which are chosen to match the described habits.

| Value | Ironwood | Musclewood | Upright |
|---|---|---|---|
| Lowest limb, angle from vertical | 85° | 70° | 24° |
| Highest limb, angle from vertical | 35° | 35° | 10° |
| Bend at midspan, share of limb length | 0.10 downward | 0.14 sideways, alternating | 0.06 inward |
| Limb base radius, share of parent | 0.35 | 0.45 | 0.30 |
| Crown profile at 0, 0.25, 0.5, 0.75, 1 | 0.55, 0.95, 1, 0.75, 0 | 0.70, 1, 0.95, 0.65, 0 | 0.60, 1, 0.92, 0.62, 0 |

Interpolate the angle linearly by limb row. A limb ends at the crown profile, so a steep limb is long and a flat one is short. Musclewood variant B splits into two leaders at 1.45 m, just above the ring, with the second leader at 0.7 of the first one's radius and leaning 18 degrees. On a tree under 2.9 m tall the split is at half its height. That gives the low, many-stemmed look without a second collision circle.

The upright profile is widest a quarter of the way up and then narrows, which gives a flame and not a cone.

Keep the framework's wind weights of 0.16, 0.24, 0.32 and 0.28. Give detached wood 630 kg/m³ for ironwood, 580 for musclewood and 598 for both hornbeams.

### Bark

| Property | Ironwood | Musclewood | Upright |
|---|---|---|---|
| Young bark | #7a5a48, smooth with fine pale dashes | #7d8184, smooth | #83827a, smooth |
| Mature bark | #857a69 strips over #7b5644 | #74787a with fissures up to 1 mm deep | #77776d with fissures up to 2 mm deep |
| Blend from young to mature | clamp((d − 8)/14, 0, 1) | clamp((d − 20)/20, 0, 1) | clamp((d − 25)/25, 0, 1) |
| Twigs | #6b4a3a, 2 mm | #6e4a3c, 2 mm | #6f5a45, 2 mm |

Colours are chosen by eye from the two photographs and the written descriptions. Ironwood strips are 15 to 35 mm wide and 80 to 250 mm long, stand 2 to 4 mm proud and run along the grain. Between 0.3 and 2.2 m above ground also model 40 loose strip ends as thin bent pieces, lifted 6 to 15 mm from the trunk. Scale the lift by the blend, so a tree of 8 cm or less has none. Musclewood gets pale patches #a3a79a over 12 percent of its surface.

### Leaves

- Draw ironwood blades 0.090 × 0.045 m, musclewood 0.090 × 0.038 m and hornbeam 0.070 × 0.040 m. The first two lie inside the listed ranges. The hornbeam length does too, and its width is chosen for an oval leaf.
- Every blade is a pointed oval with double teeth and straight parallel side veins: 12 pairs for ironwood and musclewood and 11 for hornbeam. Hornbeam veins are pressed in by 0.6 mm so the blade looks corrugated.
- Leaves alternate along a twig in two flat rows. Ironwood sprays tilt 15 degrees down at the tip. Upright sprays follow their steep shoots.
- Blade size never changes with d. A spray covers 0.18 of the crown radius with a minimum of 0.10 m. A sapling has 288 small sprays with a few whole blades each. Never scale a blade to fill a gap.
- For trees of 14 cm and more, sky shows through this share of the leafed crown in a side projection of the export: 10 to 25 percent for ironwood and musclewood and 3 to 12 percent for upright trees. The ranges are chosen so the upright form reads as dense.

| Colour | Ironwood | Musclewood | Both hornbeams |
|---|---|---|---|
| Opening | #a3b85c | #a5925a | #a9bf5e |
| Summer | #6b8d45 | #668a50 | #5f8746 |
| Turning | #a4a84e | #b0a048 | #a8aa48 |
| Peak colours | #cdbb50, #d2c46e | 45% #d98a34, #d9a84e; 30% #b8482c, #c8743a; 25% #cdbb50, #d2c46e | #d9b43c, #dcc25c |
| Dry | #948050 | #8a5c38 | #9a6a3e |

Ironwood's autumn row is the hackberry palette that [fall-colour](fall-colour.md) already assigns to it. The other two are new, because that spec gives them the same plain yellow while the sources describe orange-red musclewoods and yellow-orange hornbeams. Pass them to `registerPalette`. The shares are chosen from Illinois Wildflowers' yellow, orange or red.

### Through the year

Read G (growth), K (colour) and D (leaf drop) from `plant(phenologyKey, snapshot)`. All four keys share these dates when the annual shift is zero.

| Event | Date |
|---|---|
| Leaves start to open, G = 0 | 25 April |
| Fully leafed, G = 1 | 4 June |
| Colour starts, K = 0 | 1 October |
| Fully turned, K = 1, first leaves fall | 15 October |
| Last leaves fall, D = 1 | 20 November |

The built records have one generic flower window peaking on 20 May. Register four more with `register('tree-ironwood-and-hornbeam', records)`. Phenology stores each under the owner and key, so read them as `tree-ironwood-and-hornbeam/ironwood-yearly` and so on. Two rules in the built code matter:

- **The key must differ from its base.** A record looks for its `base` among this owner's own keys first. A record keyed `ironwood` with base `ironwood` finds itself and throws "missing or cyclic base".
- **Each record needs its own `name`, equal to its key.** An omitted name is inherited. Two profiles named `ironwood` make `identify` give up on the common name Ironwood and return the generic `deciduous` profile. Aliases are never inherited, so leave them out.

Read only `flower` and `seeds` from these records.

| Record key and name | Base | Flowers: start, peak, end | Fruit released: start, peak, end |
|---|---|---|---|
| `ironwood-yearly` | `ironwood` | 25 April, 3 May, 13 May | 1 October, 25 October, 20 December |
| `musclewood-yearly` | `american-hornbeam` | 27 April, 7 May, 17 May | inherited 8, 15, 22 October |
| `pyramidal-yearly` | `pyramidal-hornbeam` | 18 April, 28 April, 8 May | inherited 8, 15, 22 October |
| `european-yearly` | `european-hornbeam` | 18 April, 28 April, 8 May | inherited 8, 15, 22 October |

Flowers rise from the start to the peak and fall to the end. `seeds[0]` is 0 until the peak of the release and reaches 1 at its end, so no fruit falls before the peak.

Ironwood's bloom follows Trees Canadensis and its slow release follows NC State. The others are chosen to fit "as the leaves develop" and "before the leaves".

- **Living leaves.** Draw floor(288 × (G − D)) sprays. While K is 0, mix the opening colour to the summer colour by G in linear light. After that fall-colour decides the colour. If it is not built, use mix(summer, turning, 2K) below K = 0.5 and mix(turning, peak, 2K − 1) above it, where peak is the even linear mix of one listed pair. A musclewood picks its pair by the hash of its ID, a null byte and `hornbeam-palette`: below 0.45 orange, below 0.75 red and otherwise yellow.
- **Dry leaves kept in winter.** Draw floor(288 × h × (1 − G + D)) dry sprays. This is phenology's own retention formula with h chosen per tree, because young trees keep more dead leaves than old ones. h is the young value up to 6 cm, the mature value from 15 cm and linear between them. Use 0.20 and 0.05 for ironwood, 0.10 and 0 for musclewood and 0.35 and 0.10 for both hornbeams. The sources say only that ironwood keeps some leaves and that hornbeam retention is partial and strongest when young. Add 0.000001 before each floor to absorb rounding.
- **Which trees bear fruit.** A tree bears flowers and fruit when d is at least 8 cm and the hash of its ID, a null byte and `hornbeam-fruit`, made as in the diameter draw, is below 0.75. Only 152 rows have a recorded diameter that large, so most saplings bear none.
- **Catkins.** Show floor(144 × flower) sprays with hanging catkins, 40 mm long for ironwood and 35 mm for the others, coloured #b9b35a. Flowers are not showy, so publish no petal fall. On fruiting ironwoods also show 144 sprays with three stiff closed catkins, 15 mm long and #7a5f42, whenever D is 1 or G is 0 and no open catkin is drawn. The winter catkins come from general knowledge of the species, and no page read here confirms them. Check one winter photograph before exporting them.
- **Fruit.** Show floor(96 × (1 − s)) clusters at size clamp((G − 0.5)/0.5, 0, 1), where s is `seeds[0]`. An ironwood cluster is 50 mm long and 25 mm wide with overlapping sacs 14 mm long, #c5cf9a until 1 September and #b89f74 after. A hornbeam cluster is 70 mm long with leafy three-pointed bracts, 32 mm long on musclewood and 35 mm on the others, #8fa95a until 1 September and #a5814f after.

## States and edge cases

**Seasons are computed, never accumulated.** A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing. The annual shift of up to 4 days moves every date above.

**New year.** On 31 December D is 1 and on 1 January G, K and D are all 0. The dry formula gives h on both sides, so the leaves do not change. Fruit is gone from 20 December, plus any annual shift, so none disappears at midnight.

**Saplings.** 930 of the 1,062 measured trees are under 10 cm. At 3 cm the trunk is smooth and round, with a ring radius of 0.015 m, no strips, no lobes, no fruit and blades of full size. The framework's slender class keeps the camera from being pushed by the stem.

**Contradictory names.** Two Waterloo rows are called Ironwood but have the Latin names Acer saccharum and Sorbus aucuparia. City-tree-inventory holds them as unknown. Draw this item's art only if it resolves them to one of the three species.

**Persian ironwood.** Waterloo has 47 standing Parrotia persica listed as "Ironwood, Persian". It is a different species with its own phenology key and must not match on the word ironwood. No wishlist item found in this search owns it, so it keeps the framework's fallback and `coverage` lists it by name.

**Wrong broad type.** Waterloo `w-10257514`, a 10 cm pyramidal hornbeam, stands 0.216 m from map row 3626, which is drawn as an evergreen. The inventory decides whether they are the same tree. If they are, the species wins over the old type.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over the curves. Narrow the crown on that side and keep the stem.

**Overhead wires.** 6 ironwoods and 7 musclewoods in Kitchener stand under primary lines, and 3 ironwoods and 2 European hornbeams under house services. Draw their natural shape. Tree-pruning-and-utility-clearance cuts any tree.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, catkins, fruit and dry leaves with it. A cut trunk shows a lobed face with the same outline as the stem. A dead standing tree shows bark and bare wood only.

**Collision.** The trunk is fixed and stops people and vehicles under the framework's rule. Leaves, strips, catkins and fruit touch nothing. Walls and floors affect queries as the framework defines.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. Snow may rest on dry leaves, and winter-trees owns its amount.

**Loading failure.** An error thrown from `setup` stops every feature and the map, and a slow `setup` holds up every feature that starts after it. Load and check this item's files inside `setup`, before registering, and catch each error there. Load all files in parallel. Allow the whole set 15 seconds, a chosen limit, then treat what is missing as failed. The capture harness replaces `setTimeout` with simulated time that moves only with its ticks, so this limit cannot run out while a capture is loading.

- If a shape's mesh fails, register that species with the framework's upright template and this item's sizes and colours. Report it once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's pointed oval leaf and bark cells with this item's colours.
- If `plant` throws while the game runs, catch it, use the dates above with no shift and report it once.

**Stop, restart and late results.** Register every disposer with `ctx.onCleanup`: the three species, the phenology records, the palettes, the subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released, the framework returns its trees to the fallback in the same frame with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-ironwood-and-hornbeam/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `texture.ts` for the two maps, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, census and checks in `tools/things/tree-ironwood-and-hornbeam/`, and exports with `grove.json` in `public/assets/things/tree-ironwood-and-hornbeam/`.

### What it uses

Declare `requires` as a getter that lists `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness`, and adds `fall-colour` only when it is in `catalogue()`. Copy the `installed` test in `src/things/seasonal-phenology/thing.ts`. A listed feature that is not installed stops the whole game, and `ctx.get` throws for one that is not listed. Fall-colour does not require this item, so there is no cycle.

- **[tree-framework](tree-framework.md), not built.** `registerSpecies`, `tree`, `within`, `raycast` and `walk.treeQA`. It owns run-time meshes, wind, collision, detail choice, damage and flight.
- **[city-tree-inventory](city-tree-inventory.md), not built.** `standing(rect, signal)` and `resolveSpecies`, with IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`. It stages the trees.
- **[seasonal-phenology](seasonal-phenology.md), built.** `plant`, `at`, `current`, `subscribe` and `register(owner, records)`, which returns a disposer.
- **asset-pipeline, built.** Import `readAsset(manifest)` and `loadLevel(asset, variant, level, signal)` from its `index.ts`. It returns no service, so `ctx.get('asset-pipeline')` throws. The same is true of capture-harness, whose `registerCapture` is imported from its `thing.ts`.
- **material-library, built.** `registerFinish(id, 'vegetation', overrides)` returns a disposer and rejects an id already in use. Its `hash(...ids)` in `catalog.ts` is the FNV-1a hash used here.
- **fall-colour, not built and optional.** When it is present, call `registerPalette(owner, rows)` for `american-hornbeam`, `european-hornbeam` and `pyramidal-hornbeam`. It then draws each tree's pair with its own hash, so a musclewood may change between orange, red and yellow in the build that first adds fall-colour.

Four needs go beyond what those specs promise. Each is a small addition to another item, made in the milestone named.

1. **Species size rule, milestone 1.** Add an optional `infer(record)` function to the framework's species profile. The [Norway maple](tree-norway-maple.md) spec asks for the same hook, so build it once. The inventory calls it before staging. This item requires the inventory, so the inventory's `setup` ends before this one registers. The inventory must therefore stage these trees again when a profile with `infer` arrives, and `ready` waits for that. This item needs one more permission than that spec does: `infer` may also replace a mapped height that equals the map formula's estimate or limits, as defined above. It never changes a supplied diameter, a reviewed value or a laser reading.
2. **Trunk section, milestone 1.** Add an optional `section(theta, y, d)` multiplier to the profile, applied to stem rings and cut faces and included in the collision maximum. Without it the trunks are round and check 4 fails.
3. **Small spray cards and spring tint, milestone 3.** Catkins, fruit and winter twigs share one card per spray, and opening leaves need a per-tree colour multiplier. The Norway maple spec names these `spray` and `leafTint`. Use the same channels.
4. **Retained leaves, milestone 3.** Fall-colour publishes the dead share h from phenology, which is 0 for these keys, and it outranks a species from 1 September to 1 January. Add an optional `retain(record)` to the framework's species profile, returning h, and let fall-colour use it when present. Without it the dry leaves would vanish on 20 November and return on 1 January.

### What it provides

`ctx.get('tree-ironwood-and-hornbeam')` returns:

| Function | Result |
|---|---|
| `form(id)` | Kind, grove flag, diameter, height and the evidence for each |
| `state(id, instant?)` | G, K, D, h, living, dry, catkin and fruit counts, and mean leaf colour |
| `sizeFor(kind, d)` | Height, crown radius and crown base from the curves |
| `coverage()` | Counts by city, kind, size rule and unresolved record |
| `ready` | A promise that resolves once the loaded trees are bound |

An unknown ID or kind, or a diameter that is not a positive finite number, throws a `RangeError`. Do not wait for `ready` inside `setup`.

The items below have no code today except where stated. Each hook is an offer to them, and no check here depends on them.

- **fall-colour** gets two palettes, 288 ordered sprays and `retain`. It decides colour and cover in autumn.
- **winter-trees** gets `state().dry` and the twig cards. **spring-bloom-sequence** gets flower intensity.
- **fallen-leaves** and **airborne-seeds-and-petals** read `state` over an interval. They own everything that has left the tree.
- **young-planted-trees** uses `sizeFor` below 14 cm and the framework's guard sockets.
- **woodlots-and-understory** and **private-and-woodlot-trees** can register trees with the same keys and add grove IDs.
- **waterloo-park-plantings** and **victoria-park-plantings** place trees by species key.
- **tree-pruning-and-utility-clearance** and **tree-stumps-and-removals** cut and remove trees through the framework.

### Existing code

Add one line to `src/main.ts`: a `hornbeamQA` getter in the `walk` object, beside `phenologyQA`. The build finds `thing.ts` by itself. Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts`, `tools/canopy.mjs` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.hornbeamQA`. Like `walk.phenologyQA`, it is undefined while the features are stopped. Its overrides live in memory only, and `form`, `fruit` and `enable` settings end when the features stop.

- `form(id, kind, d, grove?)` replaces one tree at the same root with no legacy height or fit. `restore(id)` undoes it.
- `fruit(id, value)` forces the fruit draw.
- `fail(stage, shape?)` makes the next `mesh` or `texture` load fail, or the next `calendar` read throw. `hold(stage)` pauses the next load and returns a function that releases it. Keep both in module memory outside `setup`, so they survive `walk.things.stop()` and `restart()`. Both act before the file is requested, so a test never causes a failed or cancelled network request. The 15 second limit does not run during a hold.
- `enable(on)` disposes or renews the species registrations, so the fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, mean, least and greatest ring radius, the submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-ironwood-and-hornbeam', adapter)`. It accepts the same `form` and `fruit` settings from a case's `fixtures`, and its wait name is `tree-ironwood-and-hornbeam/ready`. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Kind | Waterloo | Kitchener | Total | With a diameter |
|---|---|---|---|---|
| Ironwood | 939 | 213 | 1,152 | 666 |
| Musclewood | 318 | 60 | 378 | 354 |
| Pyramidal hornbeam | 114 | 1 | 115 | 38 |
| European hornbeam | 0 | 38 | 38 | 4 |
| All | 1,371 | 312 | 1,683 | 1,062 |

The query takes STATUS Existing in Waterloo and ACTIVE in Kitchener, with the Latin name Ostrya virginiana, Carpinus caroliniana or Carpinus betulus. The wishlist's "about 1,400" probably also counted the 47 Persian ironwoods, since 1,371 + 47 = 1,418.

- **Waterloo ironwood.** 470 park, 467 street and 2 cemetery trees.
- **Waterloo musclewood.** 291 park, 16 street and 11 cemetery trees.
- **Waterloo pyramidal hornbeam.** 104 street and 10 park trees, on streets such as Penny Lane, Sundew Drive and Pelham Street.
- **Kitchener.** 137 ironwoods, 47 musclewoods and 33 European hornbeams stand on boulevards. Highland Courts Park has 31 ironwoods and Victoria Park has 6 ironwoods and 3 musclewoods.

The trees occupy 507 cells of 256 m. The densest 100 m circle holds 164 of them, 114 musclewoods and 50 ironwoods, centred at (3500.98, −1749.34), which is outside today's walkable ground.

On today's map 66 rows share a root with an existing tree within 0.02 m: 42 ironwoods, 23 musclewoods and 1 pyramidal hornbeam. 39 are park trees and 27 are street trees. City-tree-inventory places the other rows and adds the rest as ground pages arrive. This item binds to every page and invents no tree.

Rows marked stumped, proposed, to be removed, planned or potential are not standing and get no tree from this item.

Milestone 1 adds `node tools/things/tree-ironwood-and-hornbeam/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the size rule used by each row, the grove list and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** At 35 cm the ironwood is about as wide as it is tall (9.4 by 9.5 m), with level lower limbs. The musclewood is wider than tall (9.3 by 8.5 m), low and uneven. The pyramidal hornbeam is 0.53 as wide as it is tall. Each must be recognisable as a black silhouette.

**Surfaces.** Register bark and leaves as overrides of the `vegetation` recipe. Use roughness 0.80 for ironwood bark, 0.55 for musclewood and hornbeam bark, 0.60 for upper leaves and 0.80 for undersides, chosen so the smooth trunks show a soft highlight along each ridge. Use zero metalness. There is no text or marking.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In BC7 or ASTC 4×4 with full mips they use 2 × 5.592432 = 11.184864 MB. In uncompressed RGBA8 they use 44.739240 MB. Divide each into sixteen 512 pixel cells with 504 usable pixels. Fourteen are used: three leaf patches, one dry leaf patch, young ironwood bark, mature ironwood bark across two cells, smooth hornbeam bark, fissured hornbeam bark, ironwood fruit, bract fruit, catkins, winter twigs and a cut face. Two are spare. A leaf patch covers 0.36 m, so one pixel is 0.36/504 = 0.71 mm, fine enough for the teeth. Store leaves as neutral values and tint them.

**Loading the textures.** No shared loader can do this today. `loadLevel` reads GLB files with a plain `GLTFLoader` and cannot open compressed KTX2 images, and material-library loads only its own two files through a private function. Keep the maps out of the GLB files. Load them in this item's `texture.ts`, following `src/things/material-library/resources.ts`: check the size and digest, upload BC7 blocks when `EXT_texture_compression_bptc` exists, and otherwise unpack them with `decode` from that folder's `codec.ts` to RGBA8. An ASTC copy is optional and needs a second file and path. The memory figures above are arithmetic and have not been measured.

**Variants.** Export three shapes in A and B at three levels, which is 3 × 2 × 3 = 18 level files. Make each of the six a separate pipeline model. In asset-pipeline, all variants of one model share the same bounds at each level, and `loadLevel` rejects a file that differs by more than 0.001 m. The two-leader musclewood B cannot match A. Kind, grove form, colour, dry leaves and fruit are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | L0 | L1 |
|---|---|---|
| Leader, 20 sides × 10 segments | 400 | |
| Roots, 6 × 24 | 144 | |
| Limbs, 12 × 5 sides × 4 segments | 480 | |
| Laterals, 36 × 4 sides × 2 segments | 576 | |
| Shoots, 72 × 3 sides | 432 | |
| Loose bark, 40 × 4, ironwood only | 160 | |
| All wood | 2,192 | 560 |
| Leaf sprays, living or dry | 288 × 16 = 4,608 | 72 × 16 = 1,152 |
| Catkin, fruit or twig cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 7,952 | 2,000 |

Twenty sides give four points per ridge, and each point has an exact opposite for measuring the diameter. Musclewood variant B draws its second leader with the 160 triangles that ironwood uses for loose bark. The counts are a design, since no model has been exported. The framework's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes, 8 triangles, or the framework's impostor. The most draws are 6 variants × 3 levels × 2 surfaces = 36 per pass. Limit the mesh buffers to 3 MB, chosen to match the Norway maple. Measure the first export and correct the figure if needed.

**Worst case.** If all 66 mapped trees were at one level, one pass would draw 524,832 triangles at L0, 132,000 at L1 or 528 at L2. The densest circle of 164 trees would draw 1,304,128, 328,000 or 1,312. Every record in both cities at L2 costs 1,683 × 8 = 13,464.

**Distance.** Within 5 m the player sees teeth, veins, single fruit clusters, lifted bark strips and the trunk's ridges. At 30 m the shaggy or smooth trunk and the crown shape still tell the kinds apart. From the flight they are small crowns with the right width and colour.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the [art reference set](art-reference-set.md). If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the pyramidal hornbeam and musclewood with real fluted trunks",
    "goal": "Export the upright and musclewood shapes with bark and leaves, register them with the finished tree framework, add the size rule and trunk section hooks, handle failed files, and show the hornbeam on Shakespeare Drive and the musclewoods in Old Post Park with collision and test controls in the running game."
  },
  {
    "title": "Add shaggy ironwoods from sapling to grove",
    "goal": "Export the ironwood shape with loose bark strips, apply its size rule and grove form, and show the ironwoods on Hiawatha Drive and in the parks at their true size beside the musclewoods."
  },
  {
    "title": "Carry the four kinds through the year",
    "goal": "Drive opening leaves, catkins, fruit, autumn palettes, leaf drop and retained dry leaves from the phenology dates, including jumps, new year, calendar failure and restart. Until then the trees follow the framework's fallback calendar."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. Expected numbers come from the rules above, the present code and the map data. The yearly values in checks 9 to 11 were computed by running the built phenology code in Node with these records. Positions and ground heights were read from `campus.json` and `ground.bin`, and nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case and replace its `id`, `pose`, `when`, `sky`, `cameras`, `stills` and `fixtures`. Set `inputs` to an empty list, because `quad` walks the player forward and turns. Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `environment-state` with `{"global":{"wind":[0,0]}}` and `seasonal-phenology` with `{"march":0,"september":0}`. To the four standard waits add `environment-state/published`, `tree-framework/ready` and `tree-ironwood-and-hornbeam/ready`. The first wait and both fixtures exist today, and milestone 1 delivers the last wait.

The harness's own runner, `run.mjs`, replays only a case's keyboard and pointer input. It cannot call `walk` functions partway through, it ends the take on a page reload or a failed request, and it does not set reduced motion. Milestone 1 therefore adds `tools/things/tree-ironwood-and-hornbeam/probe.mjs`. It opens the private build as `run.mjs` does, uses `prime`, `settle`, `boundary` and `draw` from `src/things/capture-harness/browser.mjs`, turns reduced motion on with Playwright's `emulateMedia`, and makes the calls listed in each check. Between draws, time moves only through `__take.advance`, at 60 ticks a second.

Stopping the features also clears every harness fixture and clock pin. After each `walk.things.restart()`, await it, pass the case's fixtures to `capture.prepare(fixtures, seed)` again, repeat `walk.clockQA.pin(instant, sky)` and then `capture.ready(wait)`. After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Boulevard.** The player stands on the sidewalk of Shakespeare Drive at (−463.63, 748.41), ground 5.313, yaw 1.5708 facing west, pitch −0.05.
- **Boulevard Wide.** The camera is at (−466, 12, 766), yaw 0.343 facing a little west of north, pitch 0. It is 17.4 m from row 1065 and shows heights from 2.7 to 21.3 m there, so a 15 m tree fits. Row 7640, a 13.43 m tree at (−474, 766), stands to the left of the line of sight.
- **Trunk.** The camera is at (−471.85, 6.482, 751.11), yaw 0, pitch 0. It is 1.5 m south of row 1065 and 1.3 m above that tree's ground of 5.182.
- **Hiawatha.** The player stands on the sidewalk at (−648.84, 906.09), ground 8.564, yaw 2.167, pitch −0.05.
- **Hiawatha Wide.** The camera is at (−652, 19, 890), yaw 2.817, pitch 0.50.
- **Hiawatha Grove.** The same position and yaw with pitch 0.13. It fits a 15.2 m tree at row 361, whose top would be cut off in Hiawatha Wide.
- **Park.** The player stands in Old Post Park at (−1222, 456), ground 17.100, yaw 0, pitch 0.
- **Park Wide.** The camera is at (−1222, 26, 466), yaw 0, pitch 0.60.

| Row | ID | Kind | Position | Mapped height | Expected d and height |
|---|---|---|---|---|---|
| 1065 | w-10298386 | pyramidal | (−471.85, 749.61) | 5.02, formula | 8 cm, 4.300 |
| 361 | w-10121019 | ironwood | (−655.22, 907.37) | 5.11, limit | 8.533 cm, 4.551 |
| 360 | w-10121022 | ironwood | (−661.81, 911.31) | 5.74, reading | 12.729 cm, 5.740 |
| 3121 | w-10398623 | musclewood | (−1220.05, 441.19) | 4.22, reading | 3 cm, 4.220 |
| 3092 | w-10398504 | musclewood | (−1223.37, 448.14) | 3.65, formula | 3 cm, 2.400 |

### Checks

1. **Milestone 1, player view.** At Boulevard capture the player view and Trunk at 0 s. Row 1065 stands 8.22 m ahead and 1.20 m to the left. It is 4.300 m tall with a crown radius of 0.750 m, a crown base of 0.700 m and a ring radius of 0.040 m. The sidewalk runs 2.23 m from the stem and is 1.46 m wide, so its near edge is 2.23 − 0.73 = 1.50 m away and the crown leaves 0.75 m clear. The road edge is 5.65 − 3.9 = 1.75 m away and also clear. The crown is a narrow flame of small ribbed leaves, #5f8746. The trunk is smooth, grey and round, because the lobe depth at 8 cm is 0.

2. **Milestone 1, wide view and growth.** Capture Boulevard Wide at 0 s. At 1, 2, 3 and 4 s call `form` on `w-10298386` with `pyramidal` at 3, 14, 35 and 90 cm, capturing Trunk and Boulevard Wide. Expect heights of 2.7, 6.3, 11.3 and 15.0 m, crown radii of 0.35, 1.25, 3.00 and 4.00 m and mean ring radii of 0.015, 0.070, 0.175 and 0.450 m. At 5 s use `european` at 35 cm and expect 11.3 m and a radius of 3.0 × 1.35 = 4.05 m. At 6 s use `musclewood` at 35 cm and expect 8.5 / 4.65 / 1.7. Blades keep their listed size each time. In black silhouette the last two shapes cannot be confused. Restore at 7 s and expect the image from 0 s.

3. **Milestone 1, park saplings.** At Park and Park Wide capture 0 s. Row 3092 is 2.400 m tall and row 3121 keeps its reading of 4.220 m. Both have a ring radius of 0.015 m, a round smooth stem and whole blades 0.090 × 0.038 m. No sapling has a blade cut by a spray edge, and none carries fruit.

4. **Milestone 1, edge case for the trunk.** At Trunk set row 1065 to `musclewood` at 25 cm. The lobe depth is 0.14, so the greatest ring radius is at most 0.125 × 1.14 = 0.1425 m and the least at least 0.125 × 0.86 = 0.1075 m, and they differ by at least 0.02 m. Measure all ten pairs of opposite ring points in the export and in the posed mesh. Each pair is 0.250 m apart within 0.001 m. Ridges change the outline against the background and not only the shading. Repeat at 4, 10 and 16 cm and expect depths of 0, 0.07 and 0.14.

5. **Milestone 1, edge case for collision, wind and failure.** Restore row 1065 at Boulevard. Its legacy circle is 0.346 × 5.02 × 0.1 × 0.669 = 0.1162 m. With a 0.05 m probe 1 m above ground, expect contact at 0.1652 m from the axis and clearance at 0.1672 m. With wind at [5,0] m/s sample 0, 0.5 and 1.35 s of animation time with `walk.treeQA.setTime`. No point moves more than 0.33584 × 0.034 × 5 = 0.0571 m from branch bending, before leaf flutter, and the trunk does not move. Then call `fail('mesh', 'upright')`, `walk.things.stop()` and `walk.things.restart()`, and repeat the fixtures and waits as in Shared setup. `walk.things.ready` is true and `walk.phenologyQA` and `walk.clockQA` answer, the tree uses the framework's upright template at 4.300 m, its trunk is solid and one error is reported. Start a fresh page in the probe and expect the real tree.

6. **Milestone 2, player view.** At Hiawatha capture 0 s. Row 361 is 6.0 m ahead and 2.5 m to the right, and row 360 is 13.7 m ahead and 3.0 m to the right. Row 361 is 4.551 m tall with d = 8.533 cm. Row 360 keeps 5.740 m with d = 12.729 cm, a ring radius of 0.06365 m, a crown radius of 1.3 + 0.78824 × 1.1 = 2.1671 m and a base of 1.7153 m. Its bark blend is 4.729/14 = 0.338, so it has only a few short strips. Both report evidence `inferred`. At 1 s set row 361 to `ironwood` at 35 cm. The trunk is covered in hanging strips, and at least five loose ends break its outline in this view.

7. **Milestone 2, wide view.** From Hiawatha Wide set row 361 to `ironwood` and row 360 to `musclewood`, both at 35 cm, at 0 s. They are 9.5 and 8.5 m tall. Their stems are 7.68 m apart and their crown radii add to 4.70 + 4.65 = 9.35 m, so the crowns overlap and one joint silhouette could not separate them. Draw each tree's black silhouette alone with the framework's mask, first with leaves and then without. At 1 s restore row 360, set row 361 to the grove form and use Hiawatha Grove. It is 9.5 × 1.6 = 15.2 m tall with a radius of 4.7 × 0.85 = 3.995 m and a base at 6.84 m, so a long bare trunk shows. Draw it alone in the same two ways. The three shapes can be told apart with and without leaves.

8. **Milestone 2, edge case for sizes and names.** Import `infer` from `profile.ts` in Node and pass it detached records. An ironwood with no diameter gives a drawn size for mapped heights of 5.11, 7 and 12.62 m, and keeps heights of 5.10, 7.05 and 12.60 m as readings. The last inverts to 50 + 40 × 1.6/2 = 82 cm and is clamped to 50. A 5 cm tree at 4.02 or 7.67 m uses the curve height of 3.5 m, since 1.66 × 4.02 + 1 = 7.673 rounds to the mapped value. A supplied 60 cm is never changed. Pass every distinct name pair from the two queries through `resolveSpecies`. The 47 Parrotia rows, the Acer saccharum row and the Sorbus aucuparia row get no kind from this item.

9. **Milestone 3, player view through the year.** At Boulevard leave row 1065 at its real 8 cm. Its fruit hash is 0.005008, so it bears fruit. Its retained share is 0.35 − 0.25 × 2/9 = 0.29444. Use a separate case at 12:00 on each date.

   | Date in 2026 | Living sprays | Dry sprays | Catkin or fruit cards |
   |---|---|---|---|
   | 16 January | 0 | floor(84.8) = 84 | 0 |
   | 28 April | G = 0.075, 21 | floor(78.4) = 78 | 144 catkin |
   | 15 May | G = 0.5, 144 | floor(42.4) = 42 | 0 |
   | 16 July | 288 | 0 | 96 fruit, green |
   | 15 October | K = 1, D = 0, 288 yellow | 0 | 96 fruit, brown |
   | 1 November | D = 0.472778, floor(151.84) = 151 | floor(40.09) = 40 | 0 |
   | 20 November | D = 1, 0 | 84 | 0 |

   Clocks go back on 1 November 2026, so noon is 13 hours into a 25 hour day. The position is 13/25 = 0.52 of the day and not 0.5, and D = (17 + 0.02)/36. The harness `when` for that case is 2026-11-01T12:00:00-05:00. The dry leaves are copper, #9a6a3e. On 1 November and 20 November repeat with fall-colour installed, if it has been built, and expect the same dry counts.

10. **Milestone 3, wide view.** From Hiawatha Wide capture 3 May, 16 July, 10 October and 16 January at 12:00. Row 361 has a fruit hash of 0.355876 and bears catkins on 3 May and hop-like clusters on 16 July. Row 360 has 0.852879 and bears neither. On 16 January row 361 holds floor(288 × 0.15778) = 45 dry sprays and 144 winter catkin cards. From Park Wide on 15 October force five musclewoods to 25 cm with `form`. Take rows 3092 and 3121 and the three nearest other musclewoods that `form` reports, and record their IDs. They follow their own palette draws. The two known ones draw red, with hashes of 0.699695 and 0.637340. For the 1,000 IDs `w-0000` to `w-0999` the hash gives 436 orange, 309 red and 255 yellow, computed in Node on 24 December 2026. If fall-colour is installed it makes the draw, so then compare each tree with fall-colour's own answer.

11. **Milestone 3, edge case.** At Boulevard move from 31 December 2026 at 23:59 to 1 January 2027 at 00:01 with `walk.clockQA.pin(instant, 'Clear')`, where the instant is `Date.parse('2026-12-31T23:59:00-05:00')` and then `Date.parse('2027-01-01T00:01:00-05:00')`. Expect 84 dry sprays, no fruit, and the same submitted sprays and colours before lighting on both sides. Do not compare whole images, because the pin also moves the moon and the residents. Call `walk.phenologyQA.setDepartures(0, 2)`, a shift of +4 days, pin noon on 5 October 2026 and expect K = 0. Set them back to (0, 0). Call `hold('texture')` and keep the function it returns. Call `walk.things.stop()` and `walk.things.restart()`, then stop again while that start waits. Its promise rejects with an `AbortError`, which the probe must catch. Call the kept function to release the load, restart, and repeat the fixtures, pin and waits as in Shared setup. Expect one set of trees, one collider each, four keys beginning `tree-ironwood-and-hornbeam/` in `walk.phenologyQA.service.keys()` and no late change. Finally call `fail('calendar')`, pin 15 May 2026 at 12:00 and expect G = 0.5 from the table dates and one report.

12. **Milestone 4, full coverage and wide view.** Run the census against the inventory's pinned releases. With the 24 December data expect 939 + 318 + 114 = 1,371 in Waterloo, 213 + 60 + 38 + 1 = 312 in Kitchener and 1,683 in all, with 621 inferred diameters and 30 grove trees. In the present world expect 66 bound legacy rows, 24 with a height reading and 42 on their curves. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Capture Boulevard Wide before the replay and again after it, in the same build, and expect the same image. Check Kitchener pages without walkable ground in a detached reader and list them.

13. **Milestone 4, reduced against full detail.** From Boulevard, Boulevard Wide, Hiawatha Wide, Park Wide and the travel flight from Boulevard to (1072, −638), capture the automatic image and the forced full-detail image from the same frozen state. Repeat with rows 1065, 361 and 360 set to pyramidal, ironwood and musclewood at 35 cm, on 16 July, 15 October and 16 January. Turn reduced motion off for the flight alone, since otherwise the player arrives at once. Start it with `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15})`, the point the framework's own street view uses. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. At least one tree must use L1 and one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

14. **Milestone 4, performance.** At Park, 16 July, with the unchanged map trees, time `walk.render` through a one-pixel `readPixels`, with five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it. Alternate three runs after `enable(false)` and three after `enable(true)` in the same build, and take the middle result of each set. The first set is the baseline, because no timing exists yet. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. These trees use at most 7,952, 2,000 and 8 triangles each at L0, L1 and L2 and at most 36 draws per pass. Compressed textures use at most 11.184864 MB and mesh buffers at most 3 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, flight drawing and the removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, contradictory names and new trees.
- **seasonal-phenology** owns the leaf dates. **Fall-colour** owns autumn colour within a crown when installed.
- **fallen-leaves** and **airborne-seeds-and-petals** own leaves and fruit after they leave the tree. **Winter-trees** owns snow on branches.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **young-planted-trees** own wire cuts, stumps, stakes and guards.
- **woodlots-and-understory** and **private-and-woodlot-trees** own ironwoods and musclewoods that no city lists.
- Persian ironwood needs a wishlist owner before it gets its own art.
