# Ivory Silk Japanese tree lilac

## Summary

Ivory Silk tree lilacs stand along Waterloo and Kitchener streets at the size recorded for each one. They are small oval trees with a short trunk, paired branches and shiny red-brown bark marked with pale horizontal lines, like a cherry. In late June large creamy plumes cover the outside of the crown for about two weeks. The plumes turn brown and become loose bunches of small capsules, which stay on the bare twigs through winter and make the tree easy to name in January. All 5,309 standing records share one species profile, two exported habits and one small texture set. The tree framework draws them, moves them in the wind and hands them to the flight camera.

**What exists today.** Seasonal-phenology, asset-pipeline, material-library, level-of-detail, world-streaming, wind-field and capture-harness are in `src/things/`. Tree-framework, city-tree-inventory, fall-colour and spring-bloom-sequence are written specs with no code. The game now draws every tree through `Woods` in `src/trees.ts`, which knows only three kinds, gives a random 4.8 percent of broadleaf trees orange leaves in every month, and hides trees beyond 440 m. Every framework or inventory function named below is therefore a promise in its spec. Build all three framework milestones and the inventory's catalogue and physical binding before milestone 1 here.

## References

All web pages were read on 24 December 2026. Where no page date is given, the page shows none.

### Where the trees are

- [Waterloo Street Trees, layer 0](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last data edit 16 September 2026. It holds 1,281 rows with STATUS Existing and the common name "Lilac, Ivory Silk". Take species, position, type and DBH_CM through city-tree-inventory.
- [Kitchener Trees, layer 0](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last data edit 9 December 2026. It holds 4,028 ACTIVE rows named Ivory Silk. Take position, LOCATION, MAP_DBH_CM and OVERHEAD_HYDRO.
- `public/assets/campus.json`, read 24 December 2026. It supplies the root, height and crown fit of the 31 Ivory Silks that already stand in the walkable world.

The Kitchener data supports the wishlist's first claim. Ivory Silk is 4,028 of the 7,003 active records in the Small Tree class, and the next species, serviceberry, has 1,920. The second claim needs care. 1,148 Ivory Silks stand under single phase or three phase wires, which is 28.5 percent of them, against 13.0 percent of all trees. Norway maple still has the most standing trees under those wires, with 2,559. Among under-wire records created since 2015, Ivory Silk leads with 377. It is the usual recent choice under wires.

### Size and shape

- [Tree Lilac Cultivars Tested as Street Trees: Second Report](https://auf.isa-arbor.com/content/33/3/182), Arboriculture and Urban Forestry 33(3), May 2007. Ivory Silk was planted under electric conductors in 13 Pennsylvania and New York communities. Take the 13 pairs of mean diameter with mean height and width in the table under Growth. The paper does not state the height at which the later diameters were measured, so treating them as breast-height values is an assumption.
- [First report of the same trial](https://auf.isa-arbor.com/content/27/2/57), March 2001. Five Ivory Silk groups of 5.08 to 7.36 cm were 4.42 to 5.00 m tall.
- [Van den Berk, Ivory Silk](https://www.vdberk.com/trees/syringa-reticulata-ivory-silk/). Take the mature size of about 10 by 8 m, the oval half-open crown, plumes up to 300 mm, flowers from late June to mid-July, red-brown flaking twigs and dark grey-brown old bark with broad horizontal lenticels.
- [Morton Arboretum, Japanese tree lilac](https://mortonarb.org/plant-and-protect/trees-and-plants/japanese-tree-lilac/). It gives 20 to 25 feet for Ivory Silk, clusters of 6 to 12 inches, yellow-green autumn leaves, cherry-like bark and many capsules in late summer.
- [University of Florida ENH-769](https://journals.flvc.org/edis/article/download/142990/148557), November 1993, reviewed February 2014. The tree is oval when young and rounder with age, 20 to 30 feet by 15 to 18 feet, flowers for about two weeks, is typically multi-trunked and has no showy autumn colour.

### Leaves, bark, flowers and fruit

- [NC State Extension, Syringa reticulata](https://plants.ces.ncsu.edu/plants/syringa-reticulata/). Leaves are 2 to 5.5 inches by 1 to 3 inches with stalks of 0.5 to 1 inch and a grey-green underside. Capsules are about 0.75 inch, green then yellow, and can last through winter. Bark is smooth, reddish brown and peeling, then grey and scaly with age.
- [Virginia Tech Dendrology](https://dendro.cnre.vt.edu/dendrology/syllabus/factsheet.cfm?ID=323). Leaves are opposite. Twigs are stout and shiny with clear lenticels, and buds are large, ovate and orange-brown.
- [Oregon State Landscape Plants](https://landscapeplants.oregonstate.edu/plants/syringa-reticulata). Leaves are 50 to 150 mm long and about half as wide. Capsules are 20 mm.
- [Wikipedia, Syringa reticulata](https://en.wikipedia.org/wiki/Syringa_reticulata). Panicles are 50 to 300 mm long and 30 to 200 mm wide. A capsule splits in two and releases two winged seeds.
- `src/things/seasonal-phenology/`, read 24 December 2026. It already holds every date used here. The [spring bloom spec](spring-bloom-sequence.md) records a median Ontario flowering date of 24 June from 12 iNaturalist observations, which agrees with the peak of 25 June.

This item adds no player action, so no reference game footage was timed.

## Player experience

The player walks up Keats Way Place in July. The small trees on the verge are about three times a person's height, with a trunk a little thicker than a forearm. Branches leave the trunk in pairs from about head height and rise at a steep angle, so the crown is an upright oval. It is dense, but the sky shows between the branch groups. Close up the bark is a glossy red-brown with short pale dashes running around the stem, and thin curls of bark lift at the edges. The leaves are plain pointed ovals, in pairs, and they hang down slightly.

In the last week of June the street changes. Each crown carries loose cream plumes as long as a forearm, held above and outside the leaves. Two weeks later they are tan, then gone. In August small green capsules hang in bunches in the same places. In October the leaves turn a quiet yellow-green, with no strong colour, and fall by late November. The brown capsule bunches remain, so in January these trees look rough and tufted beside the clean twigs of a maple. Most bunches have gone by spring.

In open parks and cemeteries some trees split into three stems near the ground. Old trees have grey, scaly bark, with the horizontal marks still visible.

These results are bad:

- A round shrub, a purple lilac, or a white ball of flowers with no leaves showing.
- Plumes drawn as flat white spots, or bright enough to glow at dusk.
- A new sapling buried in flowers or capsules.
- Bark with vertical ridges like a maple's.
- Orange or gold autumn leaves.
- Every tree drawn as a sapling because its diameter is missing.
- Any visible change when a tree becomes distant or the flight camera rises.

The item adds no prompt, button, wait or score.

## Behaviour and numbers

All lengths are in metres unless stated. d is the diameter at breast height in centimetres. Values without a named source are chosen, with the reason given beside them.

### Species and forms

Register one species, `syringa-reticulata`, with the cultivar `ivory-silk`. Phenology has the keys `tree-lilac` and `ivory-silk` with the same dates, so use `ivory-silk` when the record names it. Keep the mapping from inventory key to phenology key in `profile.ts`. The keys `common-lilac` and `lilac` are garden shrubs and never use this art.

| Form | Shape | Used by |
|---|---|---|
| `street` | One stem | Every tree not listed below |
| `low-fork` | Three stems splitting at 0.45 m | Any tree above 41 cm, and a quarter of open-ground trees |

Open ground means Waterloo types Park and Cemetery, and Kitchener locations CITY PARK, LAWN, OTHER MAINTAINED and OTHER UN-MAINTAINED. There, use `low-fork` when H(ID, `lilac-form`) is below 0.25. H is the 32-bit FNV-1a hash of the instance ID, a zero byte and the named word, divided by 4,294,967,296. The inventories do not record stem counts. The Florida sheet calls the species typically multi-trunked, while street trees are trained to one stem, so one quarter is a chosen middle. A single measured stem above 41 cm is unlikely for a tree whose trunk rarely passes 30 cm, so those nine records are drawn as forks.

The 31 trees already on the map always use `street`, because their existing collider is one circle.

### Growth

Interpolate linearly between these rows. Below 3 cm keep the first row's crown and the true stem. Above 68 cm keep the last row. The framework requires a knot at 90 cm, so register the last row's values again there.

| d | Height | Crown radius | Crown base |
|---|---|---|---|
| 3 | 2.6 | 0.55 | 0.95 |
| 5 | 3.45 | 0.82 | 1.2 |
| 8 | 4.3 | 1.25 | 1.4 |
| 12 | 5.4 | 1.8 | 1.6 |
| 18 | 6.6 | 2.35 | 1.75 |
| 25 | 7.6 | 2.8 | 1.85 |
| 41 | 9.0 | 3.5 | 2.0 |
| 68 | 10.0 | 4.0 | 2.1 |

The rows up to 12 cm are fitted to the trial. The upper rows are chosen to pass through its long-term height of about 7.6 m and end at Van den Berk's 10 by 8 m. Crown bases are chosen from the usual clear stem of a street tree. The 13 trial means are below, as diameter in centimetres, then height and width in metres.

| d | Height | Width | d | Height | Width |
|---|---|---|---|---|---|
| 4.77 | 3.38 | 1.56 | 10.33 | 4.64 | 3.17 |
| 4.77 | 3.48 | 1.62 | 10.54 | 4.58 | 3.11 |
| 6.57 | 3.57 | 2.35 | 10.98 | 4.41 | 3.50 |
| 8.64 | 4.48 | 2.47 | 10.98 | 6.44 | 4.03 |
| 9.30 | 5.25 | 3.69 | 12.02 | 5.80 | 3.51 |
| 9.60 | 4.88 | 3.57 | 12.02 | 5.40 | 3.57 |
| 10.23 | 4.37 | 2.53 | | | |

Against these the curve is on average 0.02 m low in height and 0.13 m narrow in width. The mean absolute errors are 0.38 m and 0.29 m. The USDA urban tree equations have no Syringa, so there is no second regression to compare.

### Which size a tree gets

Apply the first rule that fits.

1. **Recorded diameter.** Use a value above 0 and up to 250 cm. Keep a mapped height if there is one.
2. **Mapped height, no diameter.** Read the height curve backwards and limit the result to 3 to 28 cm. The upper limit is Kitchener's 95th percentile. It is needed because a mapped height may belong to a taller neighbour's crown.
3. **Neither.** Draw d from Kitchener's measured trees, with u = H(ID, `lilac-diameter`), interpolating between these points.

| u | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| d | 1 | 4 | 5 | 8 | 12 | 18 | 25 | 28 | 37 | 68 |

Use the Kitchener points in both cities. Kitchener has 3,787 usable diameters with a median of 12 cm. Waterloo has only 167 usable street diameters with a median of 5 cm, and those are mostly recent plantings, so they do not describe the 986 trees it left blank. Rule 3 applies to 964 trees in Waterloo and 241 in Kitchener.

Rule 2 is approximate. Nine mapped trees have both a height and a diameter. On those the rule is 6.32 cm too large on average, with a mean absolute error of 8.62 cm. The framework's general formula scores 5.68 cm there. Four of the nine have mapped heights above 1.5 times the curve, such as 7.67 m for a 5 cm stem, so those heights probably belong to other trees. On the other five this rule scores 2.35 cm against 2.66 cm. Keep the mapped heights, and list any height above 1.5 times the curve in `coverage` as a height conflict for the inventory to review.

When a mapped height is kept, take crown radius and base from a shape diameter instead of d. It is the larger of d and the diameter rule 2 would give. This stops a tall mapped crown from becoming a pole. The stem ring always uses the true d.

### Trunk and limbs

The stem ring at 1.3 m has radius d/200. The foot flares to 1.3 times that by the ground, chosen because the species has little root flare. In `low-fork` each of the three stems has diameter d/√3, which keeps the total stem area. The stems lean outward 14 degrees from the split at 0.45 m, so at 1.3 m each axis is 0.85 × tan 14° = 0.212 m from the centre. At d = 18 each stem is 10.39 cm thick with a ring of 0.052 m.

There are 12 main limbs in six opposite pairs, each pair turned 90 degrees from the pair below. The table gives their place along the crown and their angle from vertical, chosen to give the oval crown that the references describe.

| Pair | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Fraction of crown height | 0.02 | 0.10 | 0.20 | 0.32 | 0.47 | 0.64 |
| Angle | 48° | 44° | 40° | 35° | 28° | 20° |

In `low-fork` each stem carries two of the six pairs. Every limb has four side branches in opposite pairs at 45 and 80 percent of its length. Each side branch has two shoots and each shoot has three sprays, so a tree has 12 × 4 × 2 × 3 = 288 sprays. The crown outline multiplies the crown radius by 0.55, 0.95, 1, 0.78 and 0 at five equal steps from base to top. The framework's defaults apply to child branch thickness and wind.

Export habits `street` and `low-fork`, each in variants A and B with different side-branch angles and lengths. Choose the variant, the turn about the vertical axis and the small lean from the framework's instance hash.

### Bark

| Bark | Colour | Marks |
|---|---|---|
| Young | #7a4a35, roughness 0.50 | Pale lenticels #b89a7c, 5 to 25 mm wide and 2 mm high, running around the stem, with thin curled peels |
| Mature | #7d7268, roughness 0.75 | Small grey-brown scales, with the horizontal lenticels still visible |

The colours are chosen from the descriptions above. Blend from young to mature by clamp((d − 12)/20, 0, 1). Each limb uses its own thickness in the same formula, so an old grey trunk still has shiny red-brown branches. Bark marks keep their real size and never stretch with the stem.

### Leaves

A blade is 0.11 long and 0.06 wide, inside every published range. It is ovate with a smooth edge and a pointed tip, sits opposite its partner on a 15 mm stalk and hangs about 15 degrees below its twig. Blade size never changes with d.

| Stage | Outer | Inner |
|---|---|---|
| Opening | #93ad58 | same |
| Summer | #67884d | same |
| Turning | #8e9c50 | same |
| Peak autumn | #aeac50 | #a8ac5a |
| Aged | #82764a | same |

The underside is 1.18 times lighter, the framework's default, which gives the greyish green described by NC State. Summer is chosen slightly darker than the framework's default because the leaf is described as dark green. Turning, peak and aged are fall-colour's own values. Mix all colours in linear light.

### Through the year

These are phenology's dates, at local noon, before its annual shift of up to 4 days. G is leaf opening, K is colour change, D is the share of leaves dropped and F is flowering.

| Value | Start | End |
|---|---|---|
| G, 0 to 1 | 25 April | 4 June |
| K, 0 to 1 | 1 October | 15 October |
| D, 0 to 1 | 15 October | 20 November |
| F, 0 to 1 to 0 | 18 June | 2 July, peak 25 June |
| Seed release | 8 October | 22 October, peak 15 October |

Draw floor(288 × G × (1 − D)) leaf sprays, taken in the framework's fixed spray order. The colour runs from opening to summer by G. From K = 0 to 0.5 it runs from summer to turning, and from 0.5 to 1 from turning to peak. It then runs from peak to aged by D.

Each spray has one small card. It shows a plume, a capsule bunch or a bud, and never two of these at once. The size factor m = clamp((d − 2)/10, 0.1, 1) keeps young trees from being covered in flowers. A 3 cm tree has at most floor(129.6 × 0.1) = 12 plumes, and a tree of 12 cm or more has 129. The 129.6 is 288 × 0.45, the share used by spring-bloom-sequence.

**Plumes.** Each is 0.30 long, cone-shaped and on the outer crown, made of cream flowers #f3ecd2 with buds #dfe2b8.

- Bud plumes grow to full size over the 5 days before 18 June, and M = floor(129.6 × m) are shown.
- From 18 June to the peak, V = min(1, F/0.7) and floor(129.6 × m × V) of them are open.
- After the peak all M stay. A share 1 − F of them is brown, so all are brown on 2 July.
- They then disappear evenly over 14 days and the last is gone on 16 July.

When spring-bloom-sequence is installed, it owns these values. The rules above match it except in two ways. It has no m, which this item offers to it as an improvement, and it shifts each tree by −2 to 2 days, which this item does not. Fall-colour likewise shifts each tree's autumn by up to 4 days.

**Capsules.** A tree has N = floor(129.6 × m × k) bunches, with k = 0.4 + 0.6 × H(ID, `lilac-seed`). The spread is chosen because fruiting varies between trees but Morton describes it as heavy.

- They start 14 days after flowering ends, on 16 July, and grow evenly to full size on 15 August.
- They are green #8c9a58 until 15 September and brown #8b6b45 by 15 October.
- As phenology's `seeds[0]` runs from 0 to 1 between 15 and 22 October they split open and turn #7a5c3c. The seeds leave, but the empty capsules stay. Phenology works by calendar year, so `seeds[0]` returns to 0 on 1 January. From then until the last old capsule falls, ignore it and use a split of 1.
- The number shown is floor(N × A). A is 1 from 16 July to 1 December, falls evenly to 0.5 over 90 days, then to 0 on 1 May, and stays 0 until the new crop on 16 July. That last part takes 61 days, or 62 in a leap year. The fall is chosen from the statement that capsules can last through winter.

The fixed dates in this list are also at local noon, like phenology's.

A bunch is 0.18 long and each capsule is 20 mm. Buds are ovate, 6 mm long and orange-brown #9a5f35, and use every card with no plume or capsules. The strong lilac scent is not simulated.

## States and edge cases

**Seasons are computed, never accumulated.** The states are phenology's own `state` names: dormant, expanding, full, turning and shedding. A jump, sleep, reload or fast travel sets the right state in one published frame and replays nothing.

**New year.** The number of capsule bunches does not change at midnight on 31 December, because A is counted from the latest 1 December. The hash k has no year in it, for the same reason. Phenology's G, K, D and `seeds[0]` all return to 0 at that moment. Leaves stay at none because G is 0, and capsules stay split and #7a5c3c by the rule above.

**Annual shift.** Phenology's spring shift moves leaves, plumes and the capsule start together. Its autumn shift moves colour, leaf drop and splitting. The dates 15 August, 15 September, 1 December and 1 May stay fixed.

**Very small and very large trees.** Kitchener holds diameters from 1 to 68 cm. A 1 cm tree is a whip with the first row's crown. A tree above 41 cm is a fork, and its crown never passes the last row's radius of 4.0.

**Tight sites.** The framework's fitted crown limits, walls and lanes always win over this item's curve. Narrow the crown on that side and keep the stem.

**Overhead wires.** 1,148 Kitchener trees stand under wires. Of the 1,014 with a diameter there, 94 are above 25 cm, so taller than 7.6 m on this curve. Draw their natural shape. Tree-pruning-and-utility-clearance cuts any tree that reaches a line.

**Damage and removal.** Use the framework's cut, repair and removal rules. A cut limb takes its leaves, plumes, capsules and buds with it. Cutting one stem of a fork leaves the other two standing. A dead standing tree shows bark and bare wood only.

**Collision.** Trunks are fixed and stop people and vehicles under the framework's rule. A tree already on the map keeps its present circle. A new single tree gets one circle at its largest exposed stem radius. A fork gets one circle for each stem, centred on that stem's axis at 1.3 m, because circles in the present code are upright and cannot lean. No circle is smaller than 0.085, the smallest the present code uses. Physics decides what happens to the body that hits a tree. Leaves, plumes, capsules and twigs touch nothing.

**Weather and light.** Frost, wetness, snow and night light come from the material library. They change no size, count or hash. Plumes are lit like any other surface and give no light of their own.

**Loading failure.** One feature cannot fail alone at startup. In `src/things/feature-modules/index.ts` an error thrown from `setup` stops every feature, and `src/main.ts` then stops the page from opening. So load and check this item's files inside `setup`, before registering, and catch each error there. Allow each file 15 seconds, a chosen limit, then treat it as failed. Use `AbortSignal.timeout(15000)` joined to `ctx.signal`, not `setTimeout`, because the capture harness replaces `setTimeout` with a timer that moves only when a test advances it. If `ctx.signal` itself has aborted, rethrow instead of using a fallback.

- If a habit's mesh fails, register that habit with the framework's upright template and this item's sizes and colours. Report it once with `console.error` and try again on the next page load.
- If the texture set fails, use the framework's oval leaf and bark cells with this item's colours.
- Phenology, the framework and the inventory are required features. If one is missing, the game does not start, and no fallback here can run. If a call to `plant` throws while the game is running, catch it, use the dates above with no shift and report it once. An error that escapes `update` makes the host release this item for the rest of the visit.

**Stop, restart and late results.** The host starts and stops all features together. Register every disposer with `ctx.onCleanup`: the species, the phenology subscription, meshes and textures. Pass `ctx.signal` to every load, and release any result that arrives after it aborts. If only this item is released after an update error, the framework returns its trees to the fallback in the same frame, with their trunks still solid.

**Saving.** Save nothing. The instance ID, record and date reproduce every tree.

## Interfaces

Put TypeScript in `src/things/tree-tree-lilac/`, with `profile.ts` for tables, `season.ts` for the yearly rules, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, checks and census in `tools/things/tree-tree-lilac/`, and exports in `public/assets/things/tree-tree-lilac/`.

### What it uses

List `feature-modules`, `game-clock`, `seasonal-phenology`, `tree-framework`, `city-tree-inventory`, `asset-pipeline`, `material-library` and `capture-harness` in the item's `requires`. `ctx.get` refuses a service that is not listed, and it also throws for a listed feature that returns no service. `asset-pipeline` and `capture-harness` return none, so import their functions as named below.

- **[tree-framework](tree-framework.md), not built.** Its spec promises `registerSpecies`, `stageTree`, `updateTree`, `setSeason`, `tree`, `within`, `sockets`, `raycast` and `walk.treeQA`. It owns meshes at run time, wind, collision, detail choice, damage and flight. This item calls `registerSpecies` and reads `tree` and `within`. The inventory stages the trees.
- **[city-tree-inventory](city-tree-inventory.md), not built.** Its spec promises `standing(rect, signal)`, whose handles must be released, and `resolveSpecies`, with stable IDs `w-<ASSET_ID>` and `k-<GLOBALID_1>` and the confidence of each dimension.
- **[seasonal-phenology](seasonal-phenology.md), built.** Use `plant`, `at`, `current` and `subscribe(owner, listener)`. Subscribing makes no first call, so read `current()` once before it. A second subscription with the same owner is an error. Change nothing there. It has three habits to allow for:
  - It calls its listeners on every running frame, because the clock moves on every frame. Call `plant` once per key, not once per tree, and touch a tree only when a drawn count, size or 8-bit colour changes.
  - It swallows an error thrown by a listener without a report. Catch and report errors inside the listener.
  - It still publishes after a clock pin in a frozen capture. The host's `update` does not run there, because `src/things/feature-modules/index.ts` skips it when `dt` is 0. Do all seasonal work from the subscription and QA calls, never from `update`.
- **asset-pipeline, built.** Import `readAsset` and `loadLevel(asset, variant, level, signal)` from `src/things/asset-pipeline/index.ts`. Use the recipe budget `section`, which allows 2,048 pixel textures. Variant names must be lowercase, such as `street-a`. `loadLevel` uses a plain `GLTFLoader` with no KTX2 decoder, and it gives each level file its own textures. So export the level files without images and load the two shared maps separately.
- **material-library, built.** Its service has `registerFinish(id, 'vegetation', overrides)`, which returns a disposer and rejects an id already in use.
- **capture-harness, built.** Import `registerCapture` from `src/things/capture-harness/thing.ts`.
- **level-of-detail and wind-field, built**, through the framework.

Three small additions to the framework go beyond its spec. The [Norway maple spec](tree-norway-maple.md) asks for the same three. Share one implementation, and add it here only if that item has not been built first.

1. **Species size rule, milestone 1.** An optional `infer(record)` function on the species profile. The inventory calls it before passing dimensions, and only for values whose evidence says they came from the general formula. It never changes a supplied, mapped or reviewed value. This item requires the inventory, so the host always sets the inventory up first and trees may already be staged. The inventory must therefore stage these trees again when a profile with `infer` is registered or removed.
2. **Spring tint, milestone 3.** A per-tree linear multiplier named `leafTint`, equal to the opening mix divided by the summer colour for each channel. The framework applies it after the leaf colour source and before the underside multiplier, then clamps the resulting colour to 1. The largest values, on 25 April, are 2.15 red, 1.70 green and 1.31 blue. It equals 1 from 4 June to 1 January, so it never touches autumn.
3. **Small spray cards, milestone 3.** A per-tree `spray` channel with three counts and one size, used if the framework was built without card counts. Here the counts are plumes, capsules and buds.

### What it provides

`ctx.get('tree-tree-lilac')` returns:

| Function | Result |
|---|---|
| `form(id)` | Form, recorded name, diameter, shape diameter, and the evidence for each |
| `state(id, instant?)` | G, K, D, F, leaf sprays, plumes by stage, capsule bunches with size and colour, and mean leaf colour |
| `sizeFor(form, d)` | Height, crown radius and crown base from the curves |
| `coverage()` | Counts by city, form and size rule, height conflicts and unresolved records |

An unknown ID, form or diameter that is not a positive number throws a `RangeError`. The feature host has no event bus, so the service also holds `ready`, a promise that resolves once the loaded trees are bound. The capture adapter returns it for the wait name `tree-tree-lilac/ready`. Do not wait for it inside `setup`, because that could hold up the start that binds the trees.

The items below have no code today. Each hook is an offer to them, and no check here depends on them.

- **spring-bloom-sequence** may replace the plume channel through `setSeason`, and then its values decide. It can use this item's plume model under its own key.
- **fall-colour** gets this summer colour, matching autumn colours and 288 ordered sprays. It decides colour and cover from 1 September to 1 January.
- **fallen-leaves** and **airborne-seeds-and-petals** read `state` and phenology's `seeds[0]`. They own everything that has left the tree.
- **winter-trees** gets the capsule, bud and twig cards and full limb geometry for snow.
- **young-planted-trees** uses `sizeFor` for new trees and the framework's guard and tie sockets.
- **tree-pruning-and-utility-clearance** cuts through `updateTree`. **Tree-stumps-and-removals** takes over a removed tree with its species and diameter. Waterloo lists 281 Ivory Silks as Stumped.
- **cemetery-trees-and-grounds** and **private-and-woodlot-trees** can register trees with the same key.

### Existing code

Add one line to `src/main.ts`: a `lilacQA` getter in the `walk` object, beside `phenologyQA`. Export the function it calls from `thing.ts`, reading a `WeakMap` keyed by the city as phenology does. The build finds `thing.ts` by itself, so no feature list needs an entry.

Keep `src/data.ts`, `src/canopy.ts`, `src/trees.ts`, `src/aerial.ts` and the phenology modules unchanged. The framework owns the replacement of the old tree meshes, the random orange crowns and the flight's painted trees. This item deletes no file, export, test or saved value.

### Test control

Extend loopback QA with `walk.lilacQA`. Its overrides live in memory only. A page reload or a feature restart clears them, except that `fail` and `hold` are kept in the module so that they survive a restart. File loads happen in `setup`, so a forced load failure needs `walk.things.stop()` and then `walk.things.restart()`. That also clears the clock pin, the environment fixture and the phenology departures, so set them again before comparing.

- `form(id, key, d)` replaces one tree at the same root, with no legacy height or fit. `restore(id)` undoes it.
- `seeds(id, value)` forces the capsule hash.
- `fail(stage)` makes the next `mesh` or `texture` load fail. `fail('mesh', habit)` picks one habit. `fail('calendar')` makes every read of `plant` throw until `fail('none')`, because one date change can cause several reads.
- `hold(stage)` pauses the next `mesh` or `texture` load and returns a function that releases it. The 15 second limit does not run while a load is held.
- `enable(on)` disposes or renews the species registration without a restart, so the framework's fallback can be timed in the same build.
- `observe(id)` returns `form` and `state` plus the size before the site fit, the stem axes and ring radii, the bark blend, the submitted level and triangles.
- `census()` returns `coverage`.

Register the capture adapter with `registerCapture('tree-tree-lilac', adapter)`. Its `prepare` takes lists of the same `form` and `seeds` settings from the case's `fixtures`, `ready('ready')` returns the service's promise, `observe` returns the staged trees and `dispose` undoes every override. The harness rejects a result that contains an undefined value, a function or a number that is not finite, so leave absent fields out. An unknown setting, stage or ID throws.

## Coverage

These counts come from the two services as queried on 24 December 2026.

| Group | Waterloo | Kitchener | Total |
|---|---|---|---|
| All standing | 1,281 | 4,028 | 5,309 |
| `street` form | 1,252 | 3,843 | 5,095 |
| `low-fork` form | 29 | 185 | 214 |
| Rule 1, recorded diameter | 295 | 3,787 | 4,082 |
| Rule 2, mapped height | 22 | 0 | 22 |
| Rule 3, drawn | 964 | 241 | 1,205 |

The Waterloo filter is STATUS Existing with the common name "Lilac, Ivory Silk". Its types are Street 1,152, Cemetery 99 and Park 30. University Avenue East has the most, with 102. The Kitchener filter is STATUS ACTIVE with an Ivory Silk species name. Its locations are Boulevard 3,318, Lawn 569, City Park 71, Other maintained 38, Centre median 24, Hardscape 6, Other un-maintained 1 and one blank. Misty Crescent has the most, with 53, and Forest Heights leads the communities with 288.

The present walkable world contains 82 of the Waterloo rows and no Kitchener row. 31 share a root with a tree already on the map, 26 of them street trees and 5 park trees. The spring bloom spec counts 30 for the same match, so the census must list the 31 by ID. Nine of the 31 have a diameter. The inventory places the other 51 and adds the rest as ground pages arrive. This item binds to every page and invents no tree.

Not included are Waterloo's 62 rows recorded only as Syringa and Kitchener's 65 common lilacs. They are shrubs or unidentified, and they keep the framework fallback until another item owns them.

Milestone 1 adds `node tools/things/tree-tree-lilac/census.mjs OUT`. It reads the inventory's pinned releases and prints this table, the rule used by each row, height conflicts and every unresolved record. If the city data has changed, explain each difference by ID and use the new counts.

## Art direction

**Outline.** The street form is an upright oval, widest at the middle of the crown and 0.67 times as wide as it is tall at 12 cm. Old trees are rounder, 0.8 times at 68 cm. The fork is a low vase of three stems below the same crown. Plumes and capsules break the outline of the outer crown.

**Surfaces.** Register bark and leaves as overrides of the material library's `vegetation` recipe. Use the bark roughness values above, 0.50 for the upper leaf, 0.80 for its underside, 0.85 for plumes and 0.70 for capsules, with zero metalness. The bark should catch a narrow highlight like a young cherry and never look wet. There is no text or marking.

**Textures.** Use two 2,048 square maps, one for colour value with alpha and one for normal with a mask. In uncompressed RGBA8 with full mips they use 44.739240 MB, and this is the budget until compression is proven. In BC7 or ASTC 4×4 they would use 2 × 5.592432 = 11.184864 MB. The only compressed textures in the game today are the material library's own BC7 arrays, read by its private decoder, so a compressed tree map needs a loader that milestone 4 would have to add. Divide each into sixteen 512 pixel cells with 504 usable pixels. Thirteen are used: two leaf patches, open plume, bud plume, brown plume, green capsules, dry capsules, twig and bud, young bark across two cells, mature bark across two cells, and the cut face. Three are spare. Store leaves as neutral values and tint them.

**Variants.** Two habits in A and B at three levels make 2 × 2 × 3 = 12 level files. Colour, plumes and capsules are values on each tree and create no extra draw.

**Triangles per tree per pass.**

| Part | Street L0 | Low-fork L0 | L1 |
|---|---|---|---|
| Leader, 10 sides × 8 segments, or 3 stems × 8 × 8 | 160 | 384 | |
| Limbs, 12 × 6 sides × 4 segments | 576 | 576 | |
| Side branches, 48 × 4 sides × 2 segments | 768 | 768 | |
| Shoots, 96 × 3 sides | 576 | 576 | |
| All wood | 2,080 | 2,304 | 560 |
| Leaf sprays, 288 × 16 or 72 × 16 | 4,608 | 4,608 | 1,152 |
| Plume, capsule or bud cards, 288 × 4 or 72 × 4 | 1,152 | 1,152 | 288 |
| Total | 7,840 | 8,064 | 2,000 |

These counts are a design, since no model has been exported. The framework spec's ceilings are 8,192, 2,048 and 8. L2 is four crossed planes with depth, 8 triangles, or the framework's impostor. The most draws are 4 variants × 3 levels × 2 surfaces = 24 per pass. The mesh buffer limit of 2 MB is chosen, so measure the first export and correct it.

**Worst case.** If all 31 mapped trees were visible at one level, one pass would draw at most 31 × 8,064 = 249,984 triangles at L0, 62,000 at L1 or 248 at L2. With every record in both cities loaded, L2 costs 5,309 × 8 = 42,472 triangles.

**Distance.** Within 5 m the player sees single leaves, small flowers, capsules and lenticels. At 30 m the crown is an oval mass with small sky holes, and in June it is cream over green. From the flight a street of these trees is a row of small dots, pale for two weeks. Merge detail only where the framework's image rule passes.

**Reference.** Render the tree beside the approved backed Arts Quad bench from the art reference set. If it is absent, use `campus-bench.glb` and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Grow the Ivory Silk street tree on Keats Way Place",
    "goal": "Export the street habit with young bark and leaves, register the species with the finished tree framework, add the size rule hook, apply the growth curve, handle failed files, and show the mapped trees with their collision and test controls in the running game. Until later milestones, forks use the street habit and all trees follow the framework's fallback calendar."
  },
  {
    "title": "Add low forks and bark that ages",
    "goal": "Export the low-fork habit with one collider per stem, choose it by the open-ground and large-diameter rules, and blend shiny red-brown bark into grey scaly bark by the thickness of each stem and limb."
  },
  {
    "title": "Carry the tree through the year with plumes and capsules",
    "goal": "Drive opening leaves, cream plumes, capsules, quiet autumn colour, leaf drop and winter buds from the phenology dates, including jumps, new year, failure and restart."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Bind every standing record in both inventories, deliver the reduced levels and flight view with matching images, and prove the counts, streaming and cost."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can be run today. Each needs tree-framework, city-tree-inventory and this item's own milestone. What works today is the capture harness, `walk.phenologyQA`, `walk.clockQA`, `walk.environmentQA`, travel and the old trees and colliders on the same rows. Expected numbers come from the rules above, the present code and the map data. The positions, ground heights and clear standing room were worked out from `campus.json`, `ground.bin` and the collision code, and nobody has yet looked at the views in the game.

### Shared setup

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player, no held keys and reduced motion on. Start from the harness's `quad` case, as `tools/world/findings/spec-tree-framework/baseline.mjs` does, and replace its `pose`, `when`, `sky`, `cameras` and `fixtures`. A case holds one date, so every date below is a separate case unless the check jumps the clock with `walk.clockQA.pin(instant, sky)`.

Unless a check says otherwise, use `when` 2026-07-16T13:00:00-04:00, sky Clear and these fixtures: `game-clock` with the same `instant`, `environment-state` with `global: {sky, wind: [0,0]}`, and `seasonal-phenology` with `march: 0, september: 0`, which removes the annual shift. Add `environment-state/published`, `tree-framework/ready` and `tree-tree-lilac/ready` to the case's `wait` list. The last two exist only once those items register their capture adapters.

After each change wait for the next publication and one draw. Times are seconds after that. Compare surface colours before lighting, within 3 sRGB codes per channel. Sizes read from `observe` are before the site fit and must agree within 0.001 m.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field and never follow the player.

- **Street.** The player stands on the east side of Keats Way Place at (−402, 994), ground 2.720, yaw 0 facing north, pitch −0.08.
- **Street Wide.** The camera is at (−402, 22, 1012), yaw 0, pitch 0.55.
- **Trunk.** The camera is at (−405.27, 4.153, 984.94), yaw 0, pitch 0. It is 1 m south of row 136 and 1.3 m above that tree's ground of 2.853.
- **Under.** The camera is at (−404.27, 4.55, 983.94), yaw 1.5708, pitch −1.10, looking up into the crown of row 136.

These rows are Ivory Silks already on the map with no recorded diameter. The last three columns use rule 2, the growth table and the capsule hash.

| Row | Asset ID | Position | Height | d | Crown radius / base | Capsules N |
|---|---|---|---|---|---|---|
| 136 | 10121713 | (−405.27, 983.94) | 5.80 | 14.000 | 1.9833 / 1.6500 | 64 |
| 512 | 10121712 | (−398.56, 977.68) | 5.37 | 11.891 | 1.7850 / 1.5945 | 114 |
| 435 | 10119281 | (−397.40, 990.42) | 5.19 | 11.236 | 1.6950 / 1.5618 | 101 |
| 520 | 10121711 | (−386.23, 967.53) | 5.11 | 10.945 | 1.6550 / 1.5473 | 108 |

From Street, row 136 is on the left and rows 435, 512 and 520 are on the right at growing distance. Two other broadleaf trees, rows 11196 and 12060, also stand on the right and are not this item's. Row 12419, another broadleaf at (−398, 998), stands 5.7 m behind the player's right shoulder. It is in the foreground of Street Wide, just in front of row 435, and row 183 at (−416.45, 992.79) is on that view's left. Neither is in this item's table, so do not judge them.

### Checks

1. **Milestone 1, player view.** At Street capture the player view, Trunk and Under at 0 s. Row 136 stands 994 − 983.94 = 10.06 m ahead and 405.27 − 402 = 3.27 m to the left. It reports the `street` form, evidence `inferred`, and d = 12 + 6 × (5.80 − 5.40)/1.20 = 14.000 cm. Its crown radius is 1.8 + (2/6) × 0.55 = 1.9833 m, its crown base is 1.6 + (2/6) × 0.15 = 1.6500 m and its ring radius is 0.070 m. Trunk shows glossy red-brown bark with pale marks running across the stem and none running up it. Under shows paired limbs and paired pointed leaves of 0.11 by 0.06 m. The leaf colour is #67884d. No tree is orange, no leaf card has a visible edge and no root lies on the sidewalk.

2. **Milestone 1, wide view and growth.** Capture Street Wide at 0 s. Every row in the table is an upright oval of its listed height. At 1, 2, 3, 4 and 5 s call `walk.lilacQA.form` on `w-10121713` with `street` and 3, 8, 14, 28 and 41 cm, capturing Trunk and Street Wide each time. Expect heights of 2.6, 4.3, 5.8, 7.8625 and 9.0 m, crown radii of 0.55, 1.25, 1.9833, 2.9313 and 3.5 m, and ring radii of 0.015, 0.040, 0.070, 0.140 and 0.205 m. Blades measure 0.11 by 0.06 m each time. At 6 s restore the tree and expect the image from 0 s.

3. **Milestone 1, edge case.** At Street, pass detached records to the profile's `infer` and size rules, so the map does not change.

   | `w-10121713` record | Expected |
   |---|---|
   | Height 5.80, supplied 60 cm | Both kept, radius 3.5 + (19/27) × 0.5 = 3.8519 |
   | No height, no diameter | u = 0.181000, so d = 5 + 3 × 0.081/0.15 = 6.620 |
   | Height 14 m, no diameter | d = 28, the upper limit |
   | Height 7.67 m, supplied 5 cm | Both kept, ring 0.025, listed as a height conflict because 7.67/3.45 = 2.22 |

   In the last case the shape diameter is 25 + 16 × 0.07/1.4 = 25.8 cm, so the crown radius is 2.8 + 0.7 × 0.05 = 2.835 m. Then test the live collider of row 136. Its present circle is 0.346 × 5.80 × 0.1 × 0.669 = 0.13426 m. With a 0.05 m probe 1 m above ground on the east side, expect contact at 0.18326 m and clearance at 0.18526 m from the axis. The foot flare, 1.3 × 0.070 = 0.091 m, stays inside. In a second case with the environment fixture's wind at [5,0] m/s, sample 0, 0.5 and 1.35 s with the framework's `walk.treeQA.setTime`. No point moves more than 0.38802 × 0.034 × 5 = 0.0660 m from branch bending, before the framework's leaf flutter. The trunk does not move.

4. **Milestone 2, player view.** At Street use `form` at 0 s to set `w-10121713` to `low-fork` at 18 cm, `w-10121712` to `street` at 41 cm and `w-10119281` to `street` at 8 cm. Capture the player view and Trunk. Row 136 is 6.6 m tall and splits at 0.45 m into three stems. Each is 18/√3 = 10.39 cm thick with a ring radius of 0.052 m, and its axis at 1.3 m is 0.85 × tan 14° = 0.212 m from the root. The bark blend is 0 on those stems, 1 on row 512's trunk and 0 on row 435's. Row 512 has a grey-brown scaly trunk with horizontal marks and red-brown shoots. At 1 s set row 136 to `street` at 22 cm and capture Trunk. The blend is (22 − 12)/20 = 0.5 and shows patches of both barks, not one flat average.

5. **Milestone 2, wide view.** At Street Wide set `w-10121713` to `low-fork` at 68 cm and `w-10121712` to `street` at 28 cm. Capture at 0 s, then with leaves hidden by the framework's mask at 1 s, then with the crowns in solid black at 2 s. The sizes are 10.0 / 4.0 / 2.1 and 7.8625 / 2.9313 / 1.8781 m for height, radius and base. The fork's three stems can be counted with leaves hidden. Both crowns remain upright ovals in black, and neither looks like a shrub.

6. **Milestone 2, edge case.** Run the form rule over all 5,309 records. Expect 29 forks in Waterloo and 185 in Kitchener, 214 in all, including the nine Kitchener trees above 41 cm. None of the 31 mapped trees is a fork. At Street set `w-10121713` to `low-fork` at 18 cm. Expect three collision circles of 0.085 m, because the stem foot of 1.3 × 0.052 = 0.0676 m is under the minimum. Their centres are 0.212 × √3 = 0.367 m apart, which leaves gaps of 0.197 m. The walker's body is 0.6 m wide, so a player walked into it for 3 s from each side never stands between the stems. Call `fail('mesh', 'low-fork')`, then `walk.things.stop()` and `walk.things.restart()`, and wait for `ready`. The restart must succeed with every other feature running. Set the fork again and expect the framework's upright template at 6.6 m, one report, a solid trunk and unchanged neighbours. Reload the page, set it once more and expect the real fork.

7. **Milestone 3, player view through the year.** Use a separate case at 12:00 on each date. Capture the player view, Under and Street Wide. The counts are for row 136, where m = 1, k = 0.4 + 0.6 × 0.160157 = 0.4961 and N = floor(129.6 × 0.4961) = 64.

   | Date in 2026 | Expected on row 136 |
   |---|---|
   | 16 January | No leaves, A = 1 − 0.5 × 46/90 = 0.7444, floor(47.6) = 47 dry, split capsule bunches of #7a5c3c, buds on the other 241 cards |
   | 15 May | G = 20/40 = 0.5, 144 leaf sprays, colour #7f9c53 |
   | 20 June | F = 2/7, V = 0.408, floor(52.9) = 52 open plumes and 77 in bud |
   | 25 June | F = 1, 129 open cream plumes, 288 leaf sprays |
   | 29 June | 129 plumes, 4/7 of them brown |
   | 9 July | Half the plumes left, floor(64.5) = 64, all brown |
   | 31 July | No plumes, 64 green capsule bunches at half size |
   | 8 October | K = 0.5, 288 sprays of #8e9c50 |
   | 15 October | K = 1, 288 sprays with mean colour #abac55, 64 brown bunches |
   | 2 November | D = 18/36 = 0.5, 144 leaf sprays, colour #989450 |
   | 20 November | No leaves, 64 open dry bunches |

   If spring-bloom-sequence or fall-colour is installed by then, its own values decide for plumes or autumn colour.

8. **Milestone 3, wide view.** From Street Wide capture 25 June, 15 October and 16 January at 12:00. On 25 June rows 136, 512, 435 and 520 carry 129, 128, 119 and 115 plumes, and green leaves still show between them. On 15 October they are yellow-green, with no orange or gold. On 16 January they carry 47, 84, 75 and 80 bunches, so the trees do not match each other. In a separate case with `when` 2026-06-25T22:30:00-04:00, the plumes are no brighter than a matte cream surface in the same light.

9. **Milestone 3, edge case.** At Street move between dates with `walk.clockQA.pin`. Set row 136 to `street` at 3 cm and pin noon on 25 June. Expect floor(129.6 × 0.1) = 12 plumes, then restore it. Call `walk.phenologyQA.setDepartures(2, 0)`, which moves spring 4 days earlier, and pin noon on 21 June. Expect F = 1 and 129 plumes. Call `setDepartures(0, 2)`, which moves autumn 4 days later, and pin noon on 15 October. Expect K = 10/14 and D = 0. Set both back to 0. Jump from 31 December 2026 at 23:59 to 1 January 2027 at 00:01. A is 1 − 0.5 × 30.5/90 = 0.8306, so expect floor(53.2) = 53 bunches, all split and #7a5c3c, and no leaves on both sides. Phenology's own `seeds[0]` goes from 1 to 0 across that jump, so a tree that reads it directly fails here.

   Then, in a new case on 16 July, call `hold('texture')`, `walk.things.stop()` and `walk.things.restart()`. While that start is waiting, call `walk.things.stop()` again, which rejects it with an `AbortError`. Release the held load, call `walk.things.restart()` and wait for `ready`. Expect one set of trees, one collider each and no late change. Finally call `fail('calendar')`, pin noon on 15 May and expect G = 0.5 from the table dates and one report. Call `fail('none')`, pin noon on 16 May and expect phenology's G = 21/40 = 0.525.

10. **Milestone 4, wide view and full coverage.** Run the census against the inventory's pinned releases. With the 24 December data expect 1,281 in Waterloo, 4,028 in Kitchener and 5,309 in all. The size rules give 295 + 22 + 964 = 1,281 and 3,787 + 0 + 241 = 4,028. In the present world expect 31 bound legacy trees, 9 with supplied diameters and 22 inferred by rule 2, and report the other 51 rows as placed or still awaiting the inventory. Load every page in key order and in reverse, and expect the same ID set with no duplicate. Then return to Street Wide on 16 July and expect the image from check 2 at 0 s, apart from the bark blend of 0.10 that milestone 2 adds to row 136. List Kitchener pages without walkable ground and check their records in a detached reader.

11. **Milestone 4, reduced against full detail.** From Street, Street Wide and the recorded travel flight to (1072, −638), capture the automatic image and the forced full-detail image from the same frozen state. The trip is sqrt(1474² + 1632²) = 2,199.1 m, so the present flight rises to its 545 m limit. For the flight alone, turn reduced motion off and restore the native timers that the harness replaced, as the framework's probe does, then call `walk.travel(-1, {x: 1072, z: -638, yaw: 0, pitch: -0.15, label: 'Hazel'})`. Repeat on 25 June, 15 October and 16 January, and on 16 July with the forms of check 4. Require identical coverage and alpha at every pixel and no more than 1 of 255 difference in any sRGB channel, including shadows. No crown may change size, colour or position when its level changes. At least one tree must use L1 and at least one must use L2 in the flight, or the check fails. Reject any reduced level that misses the limit and keep the finer one.

12. **Milestone 4, performance.** At Street, on 25 June at 13:00 with the unchanged map trees, time the player render the way the framework's probe does: `walk.render` through a one-pixel `readPixels`, five warm draws skipped and the next 30 sorted. Use the `performance.now` saved before the harness replaces it, because the replacement does not advance. Alternate three runs after `enable(false)` and three after `enable(true)`, in the same build. The first set is the baseline, because no timing exists yet for this view. Take the middle result of each set. The median (sample 15) and 95th percentile (sample 29) may each rise by at most 10 percent. Read `renderer.info.render` after the lens draw. These trees use at most 8,064, 2,000 and 8 triangles each at L0, L1 and L2, and at most 24 draws per pass. The two maps are loaded once and use at most 44.739240 MB uncompressed, or 11.184864 MB if a compressed loader has been added. Mesh buffers use at most 2 MB. There are no WebGL errors.

## Out of scope

- **tree-framework** owns wind, collision, detail choice, cuts, sockets, flight drawing and the removal of the old tree meshes.
- **city-tree-inventory** owns positions, status, height conflicts and new trees.
- **seasonal-phenology** owns every date. **Spring-bloom-sequence** owns plumes and **fall-colour** owns autumn colour when installed.
- **fallen-leaves** and **airborne-seeds-and-petals** own leaves, petals and seeds after they leave the tree.
- **tree-pruning-and-utility-clearance**, **tree-stumps-and-removals** and **young-planted-trees** own wire cuts, stumps, stakes and guards.
- Common lilac, other Syringa shrubs and garden hedges are not this tree. Private and woodlot specimens belong to **private-and-woodlot-trees**.
- The scent of the flowers, and what birds and insects do in the tree, belong to other items.
