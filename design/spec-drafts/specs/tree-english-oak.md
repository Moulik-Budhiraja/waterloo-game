# English oak and columnar English oak

## Summary

Every English oak in both city inventories stands in the game as an English oak, 534 in Waterloo and 876 in Kitchener. The common form has a short thick trunk, crooked heavy limbs and a broad rounded crown, and its small leaves have rounded lobes. The columnar form is a tall narrow plume that branches almost from the ground and fits a tight boulevard. Acorns hang on long stalks and drop in early October. In winter the common form keeps a few brown leaves inside its crown, while most columns stay rust-brown until spring. Both forms share one species profile, one texture set and one budget, from a sapling to the 118 cm giant.

## References

City data was queried and web pages were read on 24 December 2026. This item adds no player action, so no gameplay footage was timed.

### Where the trees are

- [Waterloo Street_Tree_Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. It gives 434 common and 100 columnar English oaks with status Existing, with positions, tree type and some trunk diameters. Take placement, form and diameter from it.
- [Kitchener Tree_Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. It gives 609 common and 267 columnar ACTIVE English oaks with location class, overhead wires and mapping diameter. Take placement, form and diameter from it.
- [Waterloo Public_Imagery_Archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, spring 2026, 10 cm pixels. I looked at seven crops of 40 m. Take the rough widths listed under Size from it.

### Size and form

- [Handbook of UK Urban Tree Allometric Equations, version 1.4](https://www.clayresearchgroup.co.uk/resources/Tree%20Allometrics.pdf), Fennell and Fay, December 2024. It fits height and crown radius to trunk diameter for measured urban Quercus robur of 10 cm and more. Take both growth curves of the common form.
- [Missouri Botanical Garden, forma fastigiata](https://plantfinder.mobot.org/PlantFinderDetails.aspx?kempercode=c138), undated. The column is 50 to 60 ft tall and 10 to 20 ft wide, with dense upright branching at a sharp angle, and seed-grown trees vary in form. The species is typically 40 to 70 ft tall with a short trunk and a broad rounded crown. Take the height limits, the form and the mildew.
- [Van den Berk, 'Fastigiata'](https://www.vdberk.com/trees/quercus-robur-fastigiata/), undated. It gives 15 to 20 m by 5 to 6 m, strongly ascending branches, deeply grooved dark grey bark and suitability for narrow streets. Take the proportions of the column.
- [Trees and Shrubs Online, Quercus robur](https://www.treesandshrubsonline.org/articles/quercus/quercus-robur/), undated. Trees in open ground become wider than high with rugged branches. The fastigiate form comes only partly true from seed, so some specimens are broader. Take the crooked limbs and the variation in width.

### Leaves, bark and acorns

- [Oaks of the World, Quercus robur](https://oaksoftheworld.fr/quercus_robur.htm), undated. Leaves are 5 to 12 cm by 3 to 8 cm with 2 to 5 pairs of rounded lobes on stalks of 4 to 7 mm. They are dull dark green above and pale bluish beneath. Buds are 5 mm long and crowd the twig end. Acorns are 1.5 to 4 cm long on stalks of 4 to 10 cm.
- [Canadian Tree Tours, English oak](https://canadiantreetours.org/species-pages/English_oak.html), undated. It shows Toronto trees with broad dark grey bark plates between deep furrows, and says that leaves turn light brown and may remain in winter. Take the bark and the winter look.
- [NC State Extension, Quercus robur](https://plants.ces.ncsu.edu/plants/quercus-robur/), undated. It gives deeply fissured grey-brown to black bark, yellow and brown autumn colour and foliage that persists through winter.
- [UF/IFAS, Quercus robur 'Fastigiata'](https://edis.ifas.ufl.edu/publication/ST559). The page did not open here, so only its search summary was read. It says that dried leaves usually persist on the column all winter and fall as the buds expand. Take the difference in winter between the two forms.

## Player experience

It is a July afternoon on Old Post Crossing. I walk toward an oak at the edge of the walk. The trunk is dark, rough and shorter than I expect. Heavy limbs leave it almost level, bend, and bend again. The crown is a wide dome of small dull leaves in tufts. Close up each leaf has soft rounded lobes, almost no stalk and a paler, bluish underside.

On a narrow boulevard the other form stands like a feather stuck in the grass. Its branches start near my knee and all climb beside the trunk. The crown is hardly wider than a parked car is long, and I can walk past it without ducking.

At the end of September pairs of acorns hang on thin stalks as long as my finger. They turn from green to tan, and within a week they are gone. In November the domes thin out to bare crooked limbs with a little brown foliage inside. The columns do not. In January they are still packed with dry brown leaves, and I can pick them out from the far end of the street. In May the old leaves drop away as yellow-green new ones open.

These results are bad:

- A column made by squeezing the wide tree sideways, with flattened leaves or level limbs.
- Pointed lobes borrowed from a red oak, or leaves with long stalks.
- A straight smooth trunk running to the top of an old wide tree.
- Columns that are all exactly the same width.
- A bright orange autumn, or a column that is bare in January.
- Acorns sitting directly on the twig, or acorns on a sapling.
- An invented giant where the city recorded no diameter.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

Lengths are in metres unless stated. d is trunk diameter at breast height in centimetres. A value without a named source is chosen, with its reason beside it or at the head of its table.

### Forms and identity

Register one species, `quercus-robur`, with two forms.

| Form | Seasonal key | Shape |
|---|---|---|
| Common | `english-oak` | Short trunk, crooked spreading limbs, broad dome |
| Columnar | `columnar-english-oak` | Straight leader, steep limbs from near the ground |

Accept only records that [city-tree-inventory](city-tree-inventory.md) resolves to `quercus-robur`. Its cultivar key `fastigiata` selects the columnar form, and every other record is common. Waterloo spells the species "Quercus robar", which the inventory's reviewed crosswalk must correct. Two Waterloo rows pair "Quercus robar" with the common name "Oak, red". The inventory holds those at genus Quercus, so this item does not draw them.

### Size

The handbook gives these two equations for the common form.

    height       = exp(0.66413) × d^0.5476 × exp(0.03029) = 2.0026 × d^0.5476
    crown radius = exp(−0.513) × d^0.5907 × exp(0.04127) = 0.6239 × d^0.5907

At 30 cm they give 12.90 m and 4.65 m. Their fits are loose, with R² of 0.41 and 0.58, so they set typical trees and not exact ones. At 75 cm the height is 21.30 m, which is 70 ft, the top of the Missouri range. Hold the height there. The 3 cm row lies below the handbook's data. Its height follows the equation, and its radius is reduced from 1.19 to 0.70 because a newly planted tree has a small crown. Crown bases are chosen to keep the trunk short.

| d (cm) | Common: height / radius / base | Columnar: height / radius / base |
|---:|---|---|
| 3 | 3.65 / 0.70 / 1.50 | 3.65 / 0.5475 / 0.438 |
| 10 | 7.07 / 2.43 / 2.40 | 7.07 / 1.0605 / 0.8484 |
| 20 | 10.33 / 3.66 / 2.90 | 10.33 / 1.5495 / 1.2396 |
| 30 | 12.90 / 4.65 / 3.10 | 12.90 / 1.935 / 1.548 |
| 45 | 16.10 / 5.91 / 3.30 | 16.10 / 2.415 / 1.932 |
| 57 | | 18.30 / 2.745 / 2.196 |
| 60 | 18.85 / 7.00 / 3.50 | 18.30 / 2.745 / 2.196 |
| 75 | 21.30 / 7.99 / 3.60 | 18.30 / 2.745 / 2.196 |
| 90 | 21.30 / 8.90 / 3.60 | 18.30 / 2.745 / 2.196 |

No source gives a height curve for the column, so it uses the common heights up to 18.30 m, which is 60 ft. That is reached at 45 + 15 × 2.20/2.75 = 57 cm. Its radius is 0.15 of its height, chosen because the resulting 5.49 m width lies inside both the 5 to 6 m of Van den Berk and the 10 to 20 ft of Missouri. Its crown base is 0.12 of its height, chosen because the form branches low.

Columns vary in width. Compute u as unsigned FNV-1a over the UTF-8 tree ID, a null byte and `english-oak-width`, divided by 4294967296. Multiply the columnar radius by w = 0.70 + 0.70u. The range is chosen for seed-grown trees. The largest columns are therefore 3.84 to 7.69 m wide.

The aerial crops give rough widths, read from crowns and shadows by eye. The common trees of 118 and 69 cm are about 19 and 12 m wide, against 17.8 and 15.2 m from the table. The 25 cm tree at the Recreation Complex is about 5 m wide against 8.3 m. Columns of 47, 45 and 60 cm are about 3, 5 and 9.7 m wide, against 4.0, 6.3 and 6.2 m from the rule. The last lies outside the rule and may include a neighbouring crown. A builder who can see street photographs should correct any tree that is clearly wrong through a reviewed override in the inventory.

Interpolate between knots as [tree-framework](tree-framework.md) defines. Outside 3 to 90 cm keep the end row and the true trunk diameter, so the 118 cm tree has a 0.59 m stem radius under a 21.30 m crown.

### Which size a tree gets

1. A positive city diameter wins and is used unchanged. If the tree also has a height from the existing map, keep that height and let the framework scale the crown base with it.
2. With a map height and no diameter, invert the form's height curve and clamp to 3 through 90 cm. A 10.56 m row gives 20 + 10 × 0.23/2.57 = 20.89 cm.
3. With neither, draw a diameter between the quartiles of measured trees of the same city and form. Take u from the tree ID and `english-oak-diameter`. Below 0.5 use low + (middle − low) × 2u. From 0.5 use middle + (high − middle) × (2u − 1).

| Population | Measured trees | Low | Middle | High |
|---|---:|---:|---:|---:|
| Waterloo common | 104 | 19.5 | 37 | 49 |
| Waterloo columnar | 52 | 6 | 10 | 27.5 |
| Kitchener common | 572 | 19 | 28 | 38 |
| Kitchener columnar | 216 | 16.75 | 26.5 | 40 |

Drawing only from the middle half is chosen so that no missing record becomes an invented giant. Mark every size from rule 2 or 3 `inferred` and never show it as a measurement.

### Trunk and limbs

These values are chosen to give the rugged dome and the tight column that the references describe.

- Use the framework's 1.3 m reference ring, 1.3 times foot flare, taper and collision rule. A tree from the existing map keeps its present collider, `trunkRadius` in `src/canopy.ts`, and the flare is trimmed to fit inside it. Any other tree has a collider of max(0.085, 1.3 × ring radius).
- The framework may shrink only an inferred diameter to fit an old collider, never a city one. `w-10306666` is the one oak where this matters: its 0.395 m ring is 0.0081 m wider than its 0.3869 m collider. Keep the city diameter and draw no flare. The tree stands 5.8 m beyond the edge of the walk, so nobody can touch it.
- Give each form twelve limbs numbered i = 0 to 11 from the bottom, each turned 137.5 degrees from the one below, with a fixed offset of up to 10 degrees. Variant B starts 70 degrees around from variant A. Take the offsets from a hash of the variant name and limb index, so exports repeat. These placements, and the lateral positions below, replace the framework template's evenly spaced arms for this species.
- Place limb i at live crown fraction 0.02 + 0.70 × (i/11)^1.1.
- A common limb leaves at 80 − 4i degrees from vertical, which runs from 80 to 36. It has three elbows at 25, 50 and 75 percent of its length. They bend 15 to 25 degrees, alternately up and down and turned to alternate sides. The leader has two elbows of 12 degrees above half height and is no thicker than the limbs near the top.
- On common trees the lowest four limbs start at 0.35 of the local trunk radius at 20 cm and grow linearly to 0.55 at 60 cm. All other limbs stay at the framework's 0.35.
- A columnar limb leaves at 20 − i degrees from vertical, from 20 to 9. It curves to within 6 degrees of vertical over its outer half. The leader stays straight.
- Give each limb three laterals at 40, 62 and 84 percent of its length on alternate sides, each lateral two shoots and each shoot four leaf clusters. That is 12 × 3 × 2 × 4 = 288 clusters, the framework's broadleaf count, so autumn ordering works without change. Columnar laterals and shoots leave their parent at no more than 25 degrees.
- Crown outline multipliers at live crown fractions 0, 0.25, 0.50, 0.75 and 1 are 0.70, 1, 0.98, 0.78 and 0 for common trees, and 0.45, 0.85, 1, 0.80 and 0 for columns.
- Wind weights for primary, lateral, shoot and leaf are 0.10, 0.20, 0.34 and 0.36, which sum to 1. They keep the heavy limbs steadier than the framework's default. Columns use the same weights.

Never make a column by scaling the common mesh.

### Bark

Bark follows the local thickness t in centimetres, so an old tree keeps smooth young twigs. Let r = clamp((t − 8)/32, 0, 1). It is 0 at 8 cm, 0.531 at 25 cm and 1 from 40 cm. No source gives diameters for the stages, so the limits are chosen to make a street tree of average size clearly furrowed.

| Property | Value |
|---|---|
| Young bark | #7d776b, smooth with a slight sheen |
| Mature plate | #615b51, 40 to 60 mm wide and 80 to 200 mm long, broken across |
| Furrow | #37322c, up to 25 mm deep at r = 1 |
| Twig | #6f6a55, 3 mm thick |
| Bud | #8a6444, 5 mm long, three to five crowded at the twig end |

### Leaves

- Draw blades 0.10 m long and 0.06 m wide on 5 mm stalks, widest beyond the middle, with four pairs of rounded lobes and two small ears at the base. These sizes lie inside the sourced ranges.
- Set blades in tufts of five to seven at the shoot ends, not in flat rows.
- Blade size never changes with d. A cluster covers a radius of 0.18 of the crown radius on common trees and 0.30 on columns, with a minimum of 0.12 m. Repeat a leaf patch of 0.48 m across it in physical units and remove any blade cut by the edge.
- In a side projection of a leafed tree of 20 cm or more, 10 to 25 percent of a common crown outline is sky and at most 10 percent of a column. Adjust the cluster shares by up to 0.04 to reach this. The shares are chosen from the words broad and dense in the references.

| Colour | Value |
|---|---|
| Opening | #b0a658 |
| Summer, upper side | #5f7d45 |
| Summer, underside | #93a88c |
| Autumn and dead leaves | From [fall-colour](fall-colour.md), white-oak group |

The underside colour replaces the framework's 1.18 multiplier for this species. When the upper side turns, mix the underside toward the same turned colour by K.

Some trees get powdery mildew, which Missouri calls a real problem in humid summers. A tree is affected when the hash of its ID and `english-oak-mildew` is below 0.30, a chosen share. Mix its upper leaf colour toward #c9cdc0 by an amount that rises from 0 at noon on 15 July to 0.25 at noon on 31 August, then stays until the leaf turns. At full strength the summer colour becomes #849675.

### Through the year

Read `plant(key, snapshot, condition)` from [seasonal-phenology](seasonal-phenology.md). G is growth, K is colour and D is leaf fall. Without an annual shift the shared dates for both keys are these, at noon.

| Event | Date |
|---|---|
| Leaves open, G from 0 to 1 | 25 April to 4 June |
| Acorns ripen | 28 September to 5 October |
| Acorns fall | 5 to 12 October |
| Leaves turn, K from 0 to 1 | 10 to 25 October |
| Leaves fall, D from 0 to 1 | 25 October to 26 November |

Both keys now keep 0.2 of their leaves in winter. Keep that for the common form. For the column register one record with owner `tree-english-oak`, key `columnar-held`, base `columnar-english-oak`, its own name and h = 0.7. It becomes `tree-english-oak/columnar-held`. A record's provenance replaces the base's whole, so copy all five fields (growth, colour, shedding, flowers and release) from `profile('columnar-english-oak')` and change only shedding, to name this spec. Aliases are not inherited, so `identify` still returns the shared key. The sources say only that the leaves usually persist, so 0.7 is chosen as clearly full from across a street with some gaps.

- **Leaves.** Total cover is G(1 − D) + h(1 − G + D). Draw floor(288 × cover) clusters and grow the next one. In spring the held brown clusters give way to green as G rises.
- **Opening colour.** Mix #b0a658 to the summer colour by G in linear light. At G = 0.5 it is #8f934f.
- **Flowers.** The catkins of mid-May are inconspicuous and are not drawn.
- **Acorns.** Trees of 25 cm and more bear them. That size is chosen as past the young street-tree stage. Pass `juvenile: true` below it. A bearing tree has 144 fruit sprays, each with two acorns 25 mm long and 14 mm wide on one 60 mm stalk, with a cup over the top third. Size grows linearly from 0 at noon on 1 July to full at noon on 15 September, both chosen and moved by the autumn shift.
- **Ripening and drop.** Let s be the release counter and p = release intensity + s. Colour runs from #8ea05a at p = 0 to #9c6f3c at p = 1. Show floor(144 × (1 − s)) sprays. The cup stays on the acorn.
- **Winter.** Show twigs with crowded end buds, and the held dead clusters.

## States and edge cases

- **Seasons are computed.** The states are dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing.
- **New year.** Cover is h on both sides of midnight, so the 57 or 201 dead clusters stay in place. Acorns were already gone on 12 October, and none reappear when the counter resets, because acorns are drawn only from 1 July to the end of the release window.
- **Missing diameter.** Kitchener has three rows with zero and 85 with none, and Waterloo has 378 with none. All follow rules 2 and 3.
- **Tight sites.** The framework's fitted outline, walls and lanes win over the curves. Narrow the crown on that side and keep the stem. Overhead wires do not cut a crown here. That belongs to tree-pruning-and-utility-clearance.
- **Other statuses.** Never draw a Waterloo tree marked Stumped or a Kitchener site marked REMOVED, PLANNED or POTENTIAL.
- **Damage and removal.** Use the framework's cut, repair and removal. A cut limb takes its leaves and acorns with it. A dead standing tree shows bark and bare wood only, with no held leaves.
- **Weather and light.** Frost, wetness, snow and night light come from the material library. Snow lying on held leaves belongs to winter-trees.
- **Walls and glass.** A crown seen through a window is the same as outside. The item makes no sound.
- **Loading failure.** If the columnar mesh fails, keep the last complete tree. If there is none, use the framework's upright fallback with this item's size and colours, still with a solid trunk. A common tree uses the spreading fallback. If the texture set fails, use the framework's leaf and bark cells. Report each failure once and retry on the next page load. If the phenology record is refused, use h = 0.7 in this item's own formula and report once.
- **Setup errors.** When one setup throws, or `requires` names an item that is not installed, the feature host stops every feature and the game does not start. So setup only registers and starts loading. Catch asset, record and species errors there, report each once and leave the rows on the framework's fallback. An error thrown from `update` would stop this feature and everything that requires it, so catch those too.
- **Listener errors.** The calendar discards an error thrown by a subscriber without a report. Catch and report inside this item's own listener, and keep the last published state.
- **Stop, restart and late results.** The host only stops and starts all features together. On stop, dispose the species registration, the phenology record, the material finishes, subscriptions, meshes and textures. The framework returns the trees to its fallback in the same frame with their trunks solid. Each start takes a new generation number, and any load that finishes with an older number is released and ignored. The test control can also stop and start this item's own generation inside the running feature.
- **Changed inventory.** A new diameter keeps the tree ID and all hashed traits.
- **Saving.** Save nothing. The ID, the record and the date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-english-oak/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender source, export script and census in `tools/things/tree-english-oak/`, and exports in `public/assets/things/tree-english-oak/`.

### What it uses

Tree-framework, city-tree-inventory and fall-colour have specs but no code today. Seasonal-phenology, game-clock, environment-state, material-library and capture-harness are built. Nothing here can start until the framework's first milestone exists.

| Milestone here | Needs |
|---|---|
| 1 | Framework milestone 1, and the `infer` hook below |
| 2 | Framework milestone 1 |
| 3 | Framework milestone 2, with `leafTint` and `spray` |
| 4 | Framework milestone 3 and city-tree-inventory milestone 2 |

Until milestone 4 the inventory may be missing. Milestones 1 to 3 therefore bind trees from a small table in `profile.ts`, `mapped`, with the ID, row number, position, form and city diameter of the twelve oaks that already have a row in `campus.json`. Refuse a row whose position has changed, and report it. Milestone 4 deletes the table and takes the same twelve from the inventory, so no tree is bound twice. If the inventory is installed earlier, use it and ignore the table.

`ctx.get` throws for any item not in `requires`. Always list feature-modules, game-clock, environment-state, seasonal-phenology, material-library and tree-framework. Add fall-colour, and city-tree-inventory before milestone 4, only when installed, through a `requires` getter that looks in `catalogue()`, as `src/things/seasonal-phenology/thing.ts` does for the weather. From milestone 4 always list the inventory.

- **tree-framework.** `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, change receipts and `walk.treeQA`. It owns wind, collision, detail choice, damage and flight.
- **city-tree-inventory.** `standing`, `species` and `resolveSpecies`, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>`.
- **seasonal-phenology.** `register`, `profile`, `plant`, `current`, `at`, `between` and `subscribe`. `register` publishes to every subscriber at once, so register the column record first, then subscribe under the owner `tree-english-oak`, then read `current()`. The calendar publishes whenever the game instant changes, which is most frames while the clock runs. Compute each form's curve once per publication and call `setSeason` only for trees whose drawn state changed.
- **fall-colour.** Optional, listed only when installed. It moves each tree's autumn by its own offset of up to 4 days, so K and D then differ from the dates above. When it is installed `state` reports its K, D and cover and names it as the source. Without it use turning #8c8444, peak #a8743a and dead #80603e, which are its own white-oak values. Go from summer to turning over K 0 to 0.5 and to peak from 0.5 to 1.

Three needs go beyond the framework spec, and none exists yet. The hackberry and Norway maple specs ask for the same three, so build each once and share it. Whichever item comes first adds it.

1. An optional `infer(record)` function on the species profile, for sizes that have no supplied value. It returns diameter, height, crown radius with w applied, and crown base. The inventory calls it before `stageTree`. Until then this item calls it for its own twelve rows. Setup here runs after the inventory's, so the inventory must stage its oaks again when the species registers. Milestone 1 needs this hook, and milestone 3 needs the other two.
2. A per-tree linear colour multiplier named `leafTint`, for the opening colour and the mildew. The framework applies it after the leaf colour source.
3. A per-tree `spray` channel with count, size and colour, for acorns and buds on shared small cards.

One need goes beyond the fall-colour spec. That item decides cover from 1 September to 1 January and the dead share until 9 June, and it reads the shared 0.2. Ask its owner to accept an optional calendar key with a species palette, and pass `tree-english-oak/columnar-held` for columns. Until that is accepted, fall-colour's cover wins, columns keep only 57 dead clusters, and the build report must name this as an open conflict. Never publish a second competing cover.

### What it provides

`ctx.get('tree-english-oak')` returns these functions.

| Function | Result |
|---|---|
| `form(id)` | Form, raw and drawn diameter, w, and the evidence for each |
| `state(id, instant?)` | G, K, D, cover, green and dead clusters, acorn sprays, acorn size and colour, mildew amount |
| `sizeFor(form, d)` | Height, crown radius and crown base before w |
| `calendarKey(form)` | `english-oak` or `tree-english-oak/columnar-held` |
| `acornFall(id, from, through)` | Acorns shed between two instants |
| `coverage()` | Counts by city, form, size rule and unresolved record |

An unknown ID or form throws `RangeError`. The service also has `ready()`, a promise that settles when the loaded trees are bound or on their fallback, and `published(after)`, which settles when a publication newer than that revision has been drawn. `acornFall` is 288 times the seed result of the calendar's `between`, which already handles several years.

These hooks serve other items, none of which is built yet. None of them lists this item as a dependency.

- **fallen-leaves** uses `calendarKey`, so leaves from columns reach the ground mostly in May. **Fallen-branches-and-tree-litter** uses `acornFall` and owns acorns on the ground. Until it exists, an acorn simply leaves the tree.
- **winter-trees** reads `state` for the dead share, and reads the full limb geometry for snow.
- **squirrels-and-chipmunks** and **songbirds** read `state(id).acornSprays` and the framework's sockets. Eating changes nothing here.
- **tree-climbing** uses the framework's climb sockets. The low limbs of large common trees are good ones. Columns offer none below 0.08 m of limb diameter, a chosen safe limit.
- **tree-pruning-and-utility-clearance**, **destructible-vegetation** and the storm items cut through `updateTree`.
- **young-planted-trees** uses `sizeFor` and owns stakes and guards.
- **victoria-park-plantings**, **waterloo-park-plantings**, **cemetery-trees-and-grounds** and **private-and-woodlot-trees** place trees with the same species and form keys. A tree outside the inventory passes its own stable ID.

### Existing code

Keep `src/canopy.ts`, the rows in `public/assets/campus.json` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes in `src/trees.ts` and the painted flight trees in `src/aerial.ts`. This item deletes nothing. Add one `englishOakQA` getter to the loopback `walk` object in `src/main.ts`, beside `phenologyQA`.

### Test control

Neither control exists today. Milestone 1 delivers `registerCapture('tree-english-oak', adapter)` and `walk.englishOakQA`, on loopback with the test clock only, as phenology does.

The harness prepares adapters in ID order, so this one runs before `tree-framework`. Its `prepare` only checks and stores the fixture. Its `ready('ready')` waits for `tree-framework` and then applies it, so a case lists `tree-english-oak/ready` in `wait`. That name is a call to the adapter, not an event. An unknown ready name or fixture field throws.

- `form(id, form, d, w?)` replaces one tree at the same root with no map height or fitted outline, and a collider by the rule for new trees. `restore(id)` undoes it.
- `stop()`, `restart()` and `generation()` act on this item only. `published(after)` is the service's.
- `view('leafless' | 'outline' | null)` hides leaves or fills one tree black.
- `observe(id)` returns `form` and `state` plus height, crown radius, crown base, ring radius, bark value r at 1.3 m, collider radius, submitted level and triangles.
- `infer(record)` evaluates the size rules for a record that is not on the map.
- `mildew(id, true or false or null)` forces that draw. Milestone 3 adds it.
- `fail('mesh' | 'texture' | 'calendar')` makes the next `restart` fail at that stage, and `hold()` delays the next load and returns its release. Any other stage throws. Milestone 3 adds `'calendar'`. `reports()` lists what this item has reported.
- `census()` returns `coverage`. Milestone 4 adds it.

## Coverage

City records place every tree, and nothing is placed at random. The counts come from the queries of 24 December 2026.

| | Waterloo common | Waterloo columnar | Kitchener common | Kitchener columnar | All |
|---|---:|---:|---:|---:|---:|
| Standing | 434 | 100 | 609 | 267 | 1,410 |
| With a positive diameter | 104 | 52 | 572 | 216 | 944 |
| Missing or zero | 330 | 48 | 37 | 51 | 466 |
| Mean diameter, cm | 36.89 | 21.87 | 28.93 | 28.28 | 29.27 |
| Largest, cm | 118 | 88 | 70 | 98 | 118 |

The wishlist's 530, 880 and 30 cm are these 534, 876 and 29.27 cm. Of the 944 measured trees, 164 are under 15 cm, 350 from 15 to under 30, 271 from 30 to under 45, 120 from 45 to under 60, and 39 are 60 cm or more.

The large old specimens are recorded individually. The biggest is `w-10106219`, a common oak of 118 cm at (3281.98, 93.22). `w-10114557` has 97 cm, and `w-10306666` and `w-10306667` have 79 and 69 cm at 50 University Avenue West. The biggest Waterloo column is `w-10306923` with 88 cm. Columns stand on tight ground: 84 of Waterloo's 100 are street trees, and 126 of Kitchener's 267 are on boulevards and 11 on medians. The longest Waterloo row is 16 on University Avenue East.

Kitchener's PARK field places 34 common English oaks in Victoria Park. They use this profile there.

Today's map holds 15 of the trees, all common and in Waterloo. Thirteen stand inside the walk. The last two in this table stand 5.8 m beyond its edge, but they have rows in `campus.json` and are drawn, so a player near the edge can see them.

| ID | Position | d | Map height |
|---|---|---:|---:|
| `w-10107078` | (943.24, 802.45) | none | 5.11 |
| `w-10120949` | (−693.50, 343.13) | 30 | 6.30 |
| `w-10120975` | (−215.24, 579.91) | none | 10.56 |
| `w-10104610` | (765.58, 556.47) | none | 5.11 |
| `w-10104611` | (777.94, 555.24) | none | 6.36 |
| `w-10102478` | (720.29, 988.96) | none | 8.91 |
| `w-10121611` | (−772.02, 273.45) | 27 | 6.30 |
| `w-10121858` | (−1103.29, 384.27) | 40 | 11.99 |
| `w-10305211` | (1198.93, 222.73) | 12 | 6.34 |
| `w-10352399` | (716.59, 604.68) | 25 | 6.30 |
| `w-10102585` | (1044.19, 800.11) | none | no row |
| `w-10102589` | (1049.70, 796.83) | none | no row |
| `w-10102591` | (1037.74, 804.37) | none | no row |
| `w-10306666` | (1100.54, −637.93) | 79 | 13.23 |
| `w-10306667` | (1106.69, −627.50) | 69 | 13.55 |

Bind the twelve with a map height to their existing rows without adding a second trunk. In table order their row numbers are 45, 87, 163, 745, 746, 760, 877, 1023, 2370, 2617, 1156 and 1887. Add the three without a row, on Erb Street West, through the city adapter. The other 519 Waterloo and 876 Kitchener trees arrive with their map pages. No real column can be visited until then, so columns are first tested by temporary replacement.

Milestone 4 adds `node tools/things/tree-english-oak/census.mjs OUT`, which prints these tables from the inventory's pinned releases, with the size rule of each row. If the city data has changed, explain each difference by ID.

## Art direction

**Outline.** At 60 cm the common tree is 14.0/18.85 = 0.74 as wide as it is tall, with its widest part low. At 57 cm an average column is 5.49/18.30 = 0.30 as wide as it is tall and widest at mid-height. The two must be recognisable as black outlines with and without leaves.

**Surfaces.** Register bark and leaves as overrides of the `vegetation` recipe in the [material library](material-library.md). Use roughness 0.90 for bark, 0.70 for the upper leaf, 0.85 for the underside and dead leaves, and 0.40 for ripe acorns. These are chosen for dry bark, a dull leaf and a polished nut. There is no metalness, text or marking. Wear is limited to mildew, curled dead leaves and broken bark plates.

**Textures.** Use one shared set of three 2,048 pixel square maps in BC7 or ASTC 4×4, 16.777296 MB with mips. Of the sixteen 512 pixel cells, with 504 usable, use two for green leaf patches, two for dead leaf patches, one for twigs and buds, one for acorns, one for smooth bark, two for half-furrowed bark, two for plated bark and one for the cut face. Four are spare. A 0.48 m patch over 504 pixels gives 0.95 mm per pixel, so a blade is 105 pixels long.

**Variants.** Export common and columnar forms in A and B at three levels, which is 2 × 2 × 3 = 12 level files. Colour, bark stage, acorns, mildew and w are values on each tree.

**Triangles for one tree in one pass.**

| Part | L0 | L1 |
|---|---:|---:|
| Trunk and leader, 10 sides × 8 segments | 160 | |
| Root flare | 144 | |
| Limbs, 12 × 6 sides × 4 segments | 576 | |
| Laterals, 36 × 4 sides × 2 segments | 576 | |
| Shoots, 72 × 3 sides × 2 segments | 864 | |
| All wood | 2,320 | 600 |
| Leaf clusters | 288 × 16 = 4,608 | 72 × 16 = 1,152 |
| Acorn or bud cards | 288 × 4 = 1,152 | 72 × 4 = 288 |
| Total | 8,080 | 2,040 |

The framework's limits are 8,192, 2,048 and 8. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 4 variants × 3 levels × 2 surfaces = 24 per pass.

**Worst case.** At most 18 English oaks stand within 60 m of any one of them, on the Idlewood Greenway in Kitchener. At most 99 stand within 600 m, near 501 Keats Way in Waterloo. Combine the two and draw 18 at L0, 81 at L1 and the other 1,311 at L2. That is 18 × 8,192 + 81 × 2,048 + 1,311 × 8 = 147,456 + 165,888 + 10,488 = 323,832 triangles in one pass. These triangle, draw and texture figures are calculated from the budgets, not measured. Nothing has been timed, and the builder must time the framework's fallback in the same view first.

**Distance.** Within 3 m the player sees lobes, ears, buds and bark plates. At 30 m the common crown shows tufts and crooked limbs against the sky. From the flight a columnar row reads as small separate dots and a common oak as a broad dull dome.

**Reference.** Render both forms beside the approved backed Arts Quad bench named by the [reference set](art-reference-set.md). If that approval is missing, use `campus-bench.glb` for scale and label the picture calibration only.

## Milestones

```json
[
  {
    "title": "Grow the broad English oak at every trunk size",
    "goal": "Export the common form with its short trunk, crooked limbs, plated bark and round-lobed leaves, register the species with its growth curve and size rules, and show the mapped oaks with collision and test controls in the running game."
  },
  {
    "title": "Add the narrow columnar oak",
    "goal": "Export a separate columnar mesh with steep limbs from near the ground, give each tree its own width, and show it from sapling to full size beside the broad form, including fitted crowns and the load fallback."
  },
  {
    "title": "Carry both oaks through the year",
    "goal": "Drive opening leaves, mildew, ripening and falling acorns, late brown colour and held winter leaves from the shared calendar, with the column keeping far more leaves, including jumps, new year, failure and restart."
  },
  {
    "title": "Place all 1,410 trees at every distance",
    "goal": "Bind every standing record in both cities without duplicates, deliver reduced levels and the flight view with matching images, and prove the counts and the cost."
  }
]
```

## Acceptance checks

None of these checks can be run today, because the framework, the species and the test control are not built. Each names the milestone that makes it possible. Expected numbers were worked out from the rules above, the present code and the city data. Ground heights and clear lines to the cameras were computed from the map files and the present physics code, and nobody has yet looked through the views. The builder confirms each view first and records any correction.

### Shared setup

Use headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player and no held keys. Unless a check says otherwise the time is 16 July 2026 at 13:00 in Toronto, the sky is Clear and wind is [0,0] m/s. Set the date and sky with the harness case's `when` and `sky`, never by replacing `Date.now` alone. Pin the wind with the existing fixture `environment-state`, {global: {wind: [0, 0]}}. Force annual shifts to 0 with the existing fixture `seasonal-phenology`, {march: 0, september: 0}. List `tree-framework/ready` and `tree-english-oak/ready` in the case's `wait`.

A harness case takes stills but cannot call a control between them. Milestone 1 therefore adds `tools/things/tree-english-oak/check.mjs`, which drives every check with more than one state. Model it on `tools/things/seasonal-phenology/check.mjs`: travel with `walk.go`, wait for `walk.terrain.loadStart` and `walk.streaming.drain`, call `walk.phenologyQA.setDepartures(0, 0)`, and pin the same wind with `walk.environmentQA.replacePins('tree-english-oak', {wind: [0, 0]})`. Set each date with `walk.clockQA.pin(instant, 'Clear')` followed by `walk.update(0, true)`. Check both views against the poses below.

After each change wait for `published(after)` and one draw. Times are seconds after the first such draw, and only order the steps. Lengths must agree within 0.01 m and surface colours, compared before lighting, within 3 sRGB codes per channel.

Coordinates are metres east and south, camera heights are absolute, and yaw and downward pitch are in radians. Yaw 0 looks north and a negative pitch looks up. Fixed cameras have a 56 degree vertical field.

| Name | Tree and ground height | Player, ground height, yaw, pitch | Fixed wide camera, yaw, pitch |
|---|---|---|---|
| Crossing | `w-10121858`, 12.152 | (−1103.29, 372.27), 11.561, 3.1416, −0.10 | (−1103.29, 22, 350.27), 3.1416, 0 |
| Centre | `w-10352399`, −3.441 | (716.59, 592.68), −4.007, 3.1416, −0.05 | (716.59, 1.6, 582.00), 3.1416, 0.08 |
| Park | `w-10305211`, −1.422 | (1193.27, 228.39), −1.499, 5.4978, 0 | (1186.20, 2, 235.46), 5.4978, 0.02 |

Trunk is a fixed camera at (−1103.29, 13.45, 381.27) with yaw 3.1416 and pitch 0, 3 m from the Crossing tree at breast height.

### Checks

1. **Milestone 1, player and wide view.** At Crossing capture the player view, Wide and Trunk at 0 s. The tree has a supplied 40 cm and keeps its map height of 11.99 m. The ring radius is 40/200 = 0.200 m. The crown radius is 4.65 + 1.26 × 10/15 = 5.49 m, inside the fitted limits of 8.15 × 1.026 = 8.36 and 8.15 × 1.075 = 8.76 m. The curve height is 12.90 + 3.20 × 10/15 = 15.03 m and the curve base 3.233 m, so the drawn base is 3.233 × 11.99/15.03 = 2.58 m. Bark r is 1. The pictures show dark plates between furrows, heavy limbs with visible elbows and round-lobed leaves in tufts of dull green #5f7d45. No limb pair is opposite and no card edge shows.

2. **Milestone 1, growth.** At 1, 2, 3, 4 and 5 s call `form('w-10121858', 'english-oak', d)` with 3, 20, 45, 75 and 118 cm. Capture the player view and Wide each time. Expect heights of 3.65, 10.33, 16.10, 21.30 and 21.30 m, crown radii of 0.70, 3.66, 5.91, 7.99 and 8.90 m, and ring radii of 0.015, 0.100, 0.225, 0.375 and 0.590 m. Bark r is 0, 0.375, 1, 1 and 1. Blades stay 0.10 by 0.06 m. At 6 s call `restore` and expect the image from 0 s.

3. **Milestone 1, edge cases.** At Centre capture both views. The tree has 25 cm and a map height of 6.30 m. Its curve radius is (3.66 + 4.65)/2 = 4.155 m, but the fitted outline allows only 8.15 × 0.429 = 3.50 m along one axis, so the crown is narrowed there to 3.50 m and does not enter the building. Bark r is 17/32 = 0.531. At Park capture both views. The tree has 12 cm, a ring radius of 0.060 m, a crown radius of 2.43 + 0.2 × 1.23 = 2.68 m and a base of 2.50 × 6.34/7.722 = 2.05 m, with bark r of 0.125. Then test the live collider at Crossing. The legacy circle is 0.326 × 1.075 = 0.35045 m. A probe of 0.05 m radius moving in from the north 1 m above ground touches at 0.3994 m from the axis and is clear at 0.4015 m.

4. **Milestone 1, missing sizes.** Pass detached records to `infer` without changing the map. This needs no inventory: each record holds only an ID, city, form, height and diameter. The three Erb Street trees are not drawn until milestone 4. A common Waterloo record with a height of 10.56 m (row 163) gives 20.89 cm, and 5.11 m (row 45) gives 3 + 7 × 1.46/3.42 = 5.99 cm. With neither value `w-10102585` has u = 0.992124 and gives 37 + 12 × 0.984248 = 48.81 cm. `w-10102589` has u = 0.122594 and gives 19.5 + 17.5 × 0.245188 = 23.79 cm. `w-10102591` has u = 0.074754 and gives 22.12 cm. Each is marked `inferred`. Then at Crossing capture the player view and Wide and confirm nothing changed.

5. **Milestone 2, player and wide view.** At Crossing call `form('w-10121858', 'columnar-english-oak', d, 1)` with 10, 30, 57 and 88 cm at 0, 1, 2 and 3 s, and capture both views each time. Expect heights of 7.07, 12.90, 18.30 and 18.30 m, radii of 1.06, 1.94, 2.75 and 2.75 m, bases of 0.85, 1.55, 2.20 and 2.20 m, and ring radii of 0.050, 0.150, 0.285 and 0.440 m. No limb is more than 20 degrees from vertical. Leaf blades have the same size and proportions as on the common form. At 4 s set the common form at 57 cm. Repeat both forms at 57 cm with `view('outline')`, then with `view('leafless')`, then `view(null)`. The two forms can be told apart in both views, with and without leaves.

6. **Milestone 2, width edge case.** At Crossing call `form` for the column at 57 cm with w of 0.70, 1 and 1.40 at 0, 1 and 2 s. Expect total widths of 3.84, 5.49 and 7.69 m at the same height of 18.30 m, in the player view and Wide. In detached records `w-10107497` has u = 0.153663 and w = 0.808, so at 47 cm it is 16.47 m tall with a radius of 2.470 × 0.808 = 1.99 m. `w-10306923` has u = 0.244927 and w = 0.871, so its radius is 2.745 × 0.871 = 2.39 m. Then call `fail('mesh')` and `restart()`, wait for `ready()`, and set the column at 57 cm again, because a restart drops temporary replacements. Expect the framework's upright fallback at 18.30 m, a trunk with a collider of 1.3 × 0.285 = 0.3705 m, one entry in `reports()` and unchanged neighbours. Call `restart()` once more, set the column again and expect the real one.

7. **Milestone 3, player view through the year.** Do this without fall-colour installed, which is the state of the game today. At Crossing pin the clock to 12:00 on each date and capture the player view, first with the common form at 45 cm and then with the column at 45 cm and w = 1.

   | Date in 2026 | Common | Columnar |
   |---|---|---|
   | 16 January | 57 dead clusters | 201 dead clusters |
   | 15 May | G = 0.5, 172 clusters, 144 green | 244 clusters, 144 green |
   | 16 July | 288 green, acorns at 15/76 = 0.197 of full size | the same |
   | 1 October | 144 tan-green acorn sprays, p = 0.429 | the same |
   | 5 October | 144 sprays, acorns #9c6f3c | the same |
   | 8 October | s = 0.429, 82 sprays | the same |
   | 18 October | K = 0.533, no acorns, 288 clusters | the same |
   | 10 November | D = 0.5, 172 brown clusters | 244 brown clusters |
   | 27 November | 57 dead clusters | 201 dead clusters |

   On 15 May the opening colour is #8f934f. The cover on 10 November is 0.5 + 0.2 × 0.5 = 0.60 against 0.5 + 0.7 × 0.5 = 0.85. A tree of 24 cm shows no acorns on any date.

8. **Milestone 3, wide view.** Repeat 16 January, 15 May, 5 October and 10 November from Wide with both forms at 57 cm. In January the common tree reads as bare crooked limbs with a little brown inside, and the column as a solid brown plume. The rest waits until fall-colour is built. In a build that includes it, call its planned control `walk.fallColourQA.offset('w-10121858', 0)`, because the tree's own offset would otherwise move D, and repeat 10 November. If it has accepted the calendar key, expect the same counts and its white-oak colours. If not, expect 172 clusters on the column and the named conflict in the report.

9. **Milestone 3, edge cases.** At Crossing with the column at 45 cm, jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01. Expect 201 dead clusters in the same places and no acorns, in the player view and Wide. Force mildew on and expect #849675 at noon on 31 August and #5f7d45 at noon on 15 July. `acornFall` from noon on 1 January 2026 to noon on 1 January 2027 is 288. In `walk.phenologyQA.service`, `profile('columnar-english-oak').h` is still 0.2 and `profile('tree-english-oak/columnar-held').h` is 0.7. Then call `hold()`, `restart()`, `stop()` and `restart()`, wait for `ready()`, and release the held load. Expect one tree, one collider, `keys()` listing `tree-english-oak/columnar-held` once, and no change after the late load. Call `fail('calendar')` and `restart()`, set the column at 45 cm again and expect 201 dead clusters on 16 January and one new entry in `reports()`.

10. **Milestone 4, coverage.** Run the census on the inventory's releases of 24 December 2026. Expect 434 and 100 in Waterloo, 609 and 267 in Kitchener, 1,410 distinct IDs, 944 supplied diameters and 466 inferred. The two rows named "Oak, red" are absent. In today's map expect 15 trees, all common: twelve bound rows, of which seven have a supplied diameter and five an inferred one, and three added trees. `w-10306666` keeps its 0.395 m ring and 0.3869 m collider. Load every page in key order and in reverse and expect the same set. Capture the player view and Wide at Crossing, Centre and Park, and confirm one trunk at each anchor.

11. **Milestone 4, reduced against full detail.** At Crossing, Centre and Park, and at Crossing with the column at 57 cm, freeze the state on 16 July, 5 October and 16 January. Render automatic and forced full detail, using the framework's milestone 3 controls, from the player view, Wide, and an overhead fixed camera at (−1103.29, 545, 384.27) with yaw 0 and pitch 1.5707. That camera uses the normal walking renderer, so also travel from Crossing to Centre and compare the frames of the framework's flight recording, which covers the separate flight scene in `src/aerial.ts`. Require identical coverage at every pixel and no sRGB channel more than 1 of 255 apart, shadows included. At least one oak must use L2 in the overhead view and in the flight. A level that fails is not used at that distance. No crown may change size, colour or position when its level changes.

12. **Milestone 4, performance.** In the Crossing player view on 16 July time `walk.render` followed by a one-pixel `readPixels`. Save the browser's own `performance.now` before the harness's `prime` replaces it, or every time reads 0. Skip five warm draws, sort the next 30 and use samples 15 and 29. Alternate three runs with this species registered and three with the framework's fallback, and take the middle of each set. Each result may be at most 10 percent above its fallback. That allowance is chosen, and is the framework's own. In a detached scene draw 18 trees at L0, 81 at L1 and 1,311 at L2. Expect at most 323,832 triangles and 24 draws in one pass, and 16.777296 MB of textures.

## Out of scope

- Other oaks belong to tree-red-oak and tree-bur-and-white-oaks. The two contradictory rows belong to city-tree-inventory.
- Wind, bending, collision, level choice, cuts and flight drawing belong to tree-framework.
- Shared dates belong to seasonal-phenology, and colour patterns within a crown to fall-colour.
- Leaves and acorns after they leave the tree belong to fallen-leaves and fallen-branches-and-tree-litter.
- Snow on limbs belongs to winter-trees, and wire clearance to tree-pruning-and-utility-clearance.
- Oaks that no city inventory lists belong to private-and-woodlot-trees.
- Storm failures, stumps and removals belong to windstorm-damage and tree-stumps-and-removals.
