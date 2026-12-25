# Pagoda, kousa and flowering dogwood

## Summary

This item gives the dogwoods of Waterloo and Kitchener their own shapes, bark, leaves, flowers and fruit. Pagoda, kousa and flowering dogwood each get a model, and two smaller models cover the 26 grey and red osier dogwoods in the same city list. The inventories hold 597 standing dogwoods in Waterloo and 36 in Kitchener. Pagoda dogwood shows flat layers of branches with sky between them, and kousa dogwood is covered in pointed white bracts in the middle of June. The three trees do not flower or fruit alike, so each has its own dates and fruit. The tree framework draws and collides each tree, the inventory places it, and this item supplies the profiles, the models and the record of picked fruit.

## References

All pages and data were read on 24 December 2026. No photographs were opened. Where only a search extract could be read, the entry says so.

- **City counts.** [Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026, and [Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. Take the counts, names, diameters and places under Coverage.
- **Pagoda, size and layers.** [Wikipedia](https://en.wikipedia.org/wiki/Cornus_alternifolia) gives 15–25 ft tall (4.6–7.6 m), 20–32 ft wide, a trunk up to 6 in (15 cm), horizontal layers separated by gaps, a flat-topped crown and fruit 0.3 in across. [NC State](https://plants.ces.ncsu.edu/plants/cornus-alternifolia/) gives branches that turn up at the ends, alternate leaves of 2–5 by 1–2.5 in crowded at the twig ends, flat cream clusters of 2–3.5 in, and blue-black fruit on orange-red stalks in July and August. Take the outline, leaf arrangement and fruit.
- **Pagoda, bark and shade.** [Morton Arboretum](https://mortonarb.org/plant-and-protect/trees-and-plants/pagoda-dogwood/) gives wine-purple to brown bark with upright tan pores, 2 in flower clusters in May and June, reddish-purple autumn leaves, and a preference for part shade.
- **Kousa.** [NC State](https://plants.ces.ncsu.edu/plants/cornus-kousa/) gives 30 ft by 15–30 ft (9.1 by 4.6–9.1 m), a vase shape when young and horizontal branches later, bark that flakes in tan and brown patches, leaves of 2.5–4 by 2–2.5 in, and reddish-purple to scarlet autumn colour. [Wikipedia](https://en.wikipedia.org/wiki/Cornus_kousa) gives pointed bracts, flowering about a month after flowering dogwood, and a round pink to red fruit about 2 cm wide. A search extract of the [Missouri Botanical Garden page](https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderDetails.aspx?kempercode=j910) gives flowers 3–5 in across with bracts 1–2 in long and 0.5–0.75 in wide.
- **Flowering dogwood.** [NC State](https://plants.ces.ncsu.edu/plants/cornus-florida/) gives 15–25 ft by 15–30 ft, four notched bracts 2 in long, dark bark in small blocks, flattened grey-green buds, and shiny red oval fruit of 0.5 in in tight groups of 3 or 4. The [University of Guelph Arboretum](https://arboretum.uoguelph.ca/thingstosee/trees/easternfloweringdogwood) gives up to 10 m and 20 cm in trunk diameter, leaves of 8–15 cm that turn red, and bark in square plates. The [COSEWIC report](https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/cosewic-assessments-status-reports/eastern-fowering-dogwood/chapter-2.html) says it flowers in mid-spring as the leaves begin to open.
- **Grey dogwood.** [Minnesota Seasons](https://www.minnesotaseasons.com/Plants/gray_dogwood.html) gives 6–16 ft (1.8–4.9 m), stems up to 1.5 in, leaves of 2–3.5 by 0.75–1.75 in, flower clusters 1.25–2 in wide, white fruit of 3/16–5/16 in, and bright red stalks that last well into winter.
- **Local dates.** [iNaturalist](https://api.inaturalist.org/v1/observations?taxon_name=Cornus%20kousa&lat=43.46&lng=-80.52&radius=150&term_id=12&term_value_id=13&per_page=200) records marked flowering or fruiting around 43.46° N, 80.52° W. The radius was 150 km for kousa and flowering dogwood and 40 km for the rest. The table gives the number of records and the middle date. Observers choose when to look, so take these as a guide to the peak only.

| Species | Flowering | Middle 80% | Fruiting | Middle 80% |
|---|---|---|---|---|
| Pagoda | 28, 4 June | 31 May–9 June | 85, 4 August | 29 June–24 August |
| Kousa | 19, 19 June | 8–30 June | 34, 13 September | 16 August–4 October |
| Flowering | 91, 20 May | 8–30 May | 10, 16 September | 12 September–9 October |
| Grey | 13, 20 June | 11–23 June | 89, 10 September | 29 July–17 October |
| Red osier | 28, 4 June | 26 May–1 September | 78, 20 July | 21 June–27 September |

- **Project rules.** [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [winter-trees](winter-trees.md) and the sibling [tree-mountain-ash](tree-mountain-ash.md).

## Player experience

I walk down McDougall Road in July and pass a small tree that looks like a stack of green plates. Each layer of branches lies almost flat, turns up at its tips, and leaves a gap where I can see the house behind.

In the middle of June a kousa dogwood on Avondale Avenue is so covered in white that the leaves are hard to see. Up close each flower is four pointed bracts round a small green button, held above the leaf. In September the same tree is hung with pinkish-red balls on long stalks.

In a park in the third week of May I find flowering dogwoods with notched white bracts among leaves that have only begun to open. They are over before the kousa starts. By October they have tight groups of shiny red berries and dark red leaves. In January the pagoda's bare layers are easier to see than ever.

It fails if all the dogwoods flower on one day, if the pagoda's layers close into a ball, if its fruit is red instead of blue-black, or if the white bracts look like scraps of paper scattered over a generic tree.

There are no new controls, prompts, scores or sounds.

## Behaviour and numbers

Lengths are in metres, diameters at breast height (d) in centimetres, and north is negative z. "Hash" means the framework's unsigned material hash of the permanent tree ID and a literal, divided by 4,294,967,296, which gives u from 0 up to but not including 1. Values without a named source are chosen, with the reason beside them.

### Where the wishlist line needs care

The wishlist asks for layered branches, white bracts in June and red fruit. No single species has all three in the way a reader might expect.

| Feature | Pagoda | Kousa | Flowering |
|---|---|---|---|
| Layered branches | strongest, clear gaps | in older trees | low and spreading |
| White show | small cream clusters, no showy bracts, about 4 June | pointed bracts, about 17 June | notched bracts, about 20 May |
| Fruit | blue-black on red stalks, August | pinkish-red balls, September | glossy red ovals, September to November |

Follow the species. Do not move the flowering dogwood into June or paint the pagoda's fruit red to fit the line.

### Which tree gets which model

| Model | Inventory species key |
|---|---|
| Pagoda | `cornus-alternifolia` |
| Kousa | `cornus-kousa`, and `cornus` (genus only) marked inferred |
| Flowering | `cornus-florida` |
| Grey | `cornus-racemosa` |
| Red osier | `cornus-sericea` |

Kitchener names 29 of its 36 trees only "Cornus species". They use the kousa model, because 24 of the 29 stand on boulevards, medians, lawns and other maintained ground, and kousa is the usual street dogwood next door: 196 of Waterloo's 204 kousas are street trees, against 22 of its 265 pagodas. The displayed name stays "Dogwood".

### Size

Each cell gives height / crown radius / crown base. The framework interpolates each dimension between columns.

| Model | d = 3 | d = 5 | d = 10 | d = 20 | d = 90 |
|---|---|---|---|---|---|
| Pagoda | 2.4 / 0.9 / 0.5 | 3.4 / 1.5 / 0.7 | 5.2 / 2.7 / 1.0 | 7.0 / 4.0 / 1.3 | 7.6 / 4.6 / 1.4 |
| Kousa | 2.3 / 0.6 / 0.8 | 3.0 / 0.9 / 0.9 | 4.8 / 1.7 / 1.2 | 7.2 / 3.0 / 1.5 | 9.1 / 4.4 / 1.8 |
| Flowering | 2.2 / 0.7 / 0.7 | 3.0 / 1.1 / 0.9 | 4.8 / 2.1 / 1.2 | 6.8 / 3.4 / 1.6 | 7.6 / 4.4 / 1.8 |
| Grey | 1.6 / 0.7 / 0.1 | 2.2 / 1.0 / 0.1 | 3.0 / 1.4 / 0.2 | 3.8 / 1.8 / 0.3 | 4.9 / 2.2 / 0.3 |
| Red osier | 1.3 / 0.7 / 0.05 | 1.7 / 1.0 / 0.05 | 2.2 / 1.3 / 0.1 | 2.6 / 1.6 / 0.1 | 3.0 / 1.8 / 0.1 |

The sources give mature sizes but no height for each diameter. The columns are chosen to reach those mature sizes near the largest trunks the sources give. Red osier has no size source here and is chosen a little smaller than grey. Below 3 cm and above 90 cm the framework uses the end columns.

**These are mostly young trees.** Of the 449 rows with a diameter, 445 are 10 cm or less, and most of Waterloo's park trees are listed at 3 cm. A 3 cm pagoda is a 2.4 m sapling with a few layers. Do not enlarge it to look impressive.

**Legacy trees.** The framework keeps the height of a tree already on the map. That height wins over the table and scales the crown base in proportion. The crown radius stays at the table value for d and is clipped by the legacy crown ellipse. Where a legacy tree has no diameter, the framework infers d = (H − 2.36)/0.332.

**Trees with neither size nor legacy height.** The framework falls back to 7 m and 13.976 cm. That is taller than any grey dogwood in the sources and well above Waterloo's measured kousas, which average 4.95 cm. Give each profile an optional `missingDbh`: kousa 5, pagoda 3 and flowering 3, which are the Waterloo medians, and grey 8 and red osier 8. Grey's 8 is chosen as seven 3 cm stems, 3 × √7 = 7.94, and red osier's 8 is its only measured row. When the inventory passes the 7 m fallback marked as inferred, the framework uses the profile's value for d and reads the height from the table. The result stays marked inferred. This field is new, so milestone 1 adds it to the framework's profile type. A profile without it keeps today's fallback.

### Branches

| Model | Main branches | Side × shoots × clusters | Clusters | Angle from vertical | Turn between rows |
|---|---|---|---|---|---|
| Pagoda | 5 layers of 4 | 3 × 2 × 2 | 240 | 88°, the last 5% of the reach rising to 60° | 45° |
| Kousa | 6 opposite pairs | 3 × 2 × 4 | 288 | 35° at d = 3 to 70° at d = 20 | 90° |
| Flowering | 6 opposite pairs | 3 × 2 × 4 | 288 | 65°, tips rising to 45° | 90° |
| Grey | 7 stems of 4 | 2 × 2 × 2 | 224 | 35° | 137.5° |
| Red osier | 7 stems of 4 | 2 × 2 × 2 | 224 | 30° | 137.5° |

Kousa and flowering dogwoods have opposite branches, so each pair turns 90° from the one below. Pagoda dogwood's branches are alternate but gather in layers, so use the framework's whorl rule with four per layer. Outside these values the framework's rules for branch joints, taper and wind weights apply. Angles are chosen from the forms in the sources. Kousa's angle changes evenly with d because the sources describe a vase that opens with age. Every angle varies by up to ±6°, except on the pagoda, where the angle from vertical varies by only ±1°. Every length varies by 0.85–1.00. Both come from hashes of the branch path, so neighbours differ.

**The pagoda's gaps.** All leaves of a layer stay within 0.22 of the layer spacing above or below it. Layer spacing is the live crown height divided by 5. On a d = 10 tree this is (5.2 − 1.0)/5 = 0.84, so leaves fill 2 × 0.22 × 0.84 = 0.370 m and leave a clear gap of 0.470 m. At d = 3 the spacing is 0.38 and the gap 0.213 m. The share is chosen so the gap is wider than the leaf layer. Layer radii from the bottom are 0.85, 1.00, 0.95, 0.80 and 0.60 of the crown radius, for a flat top.

The branches must fit inside that band, so do not use the framework's default tip rise or midspan bend here. Each main branch leaves the trunk at the bottom of its band. At its steepest, 87° from vertical, a layer that reaches the full crown radius R rises 0.95R × tan 3° + 0.05R × tan 30° = 0.0787R. That is 0.212 m of the 0.370 m band at d = 10 and leaves 0.157 m for the leaves. Over the five columns of the size table the least room left is 0.096 m, at d = 3. Side branches and shoots stay in the plane of their branch, and blades lie within 30° of level, so a 0.10 m blade needs 0.05 m. On a short legacy tree with less room than that, flatten the branch until it fits.

Layer i, counted from 0, is centred (i + 0.5)/5 of the way up the live crown, the framework's row rule. The central leader ends in one short bare shoot at the tree's full height, 0.28 of the spacing above the top leaves, so the measured height is kept.

**Many stems.** Grey and red osier divide d into seven equal stems by the framework's square rule, so each is d/√7. At d = 8 each stem is 3.02 cm. Bases stand on a ring of 0.12 of the crown radius. The one Waterloo grey row listed at 25 cm gives 9.45 cm stems, more than twice the source's largest. Draw what the city recorded and flag the row for the inventory owner. The other three models have one trunk within 5° of vertical.

### Leaves

| Model | Size | Front / back | Autumn |
|---|---|---|---|
| Pagoda | 0.10 × 0.050, wavy edge | #587a3f / #a3b394 | #8e3f45 |
| Kousa | 0.08 × 0.045, glossy | #3f6136 / #8da07a | #a83a32 |
| Flowering | 0.11 × 0.060 | #55773f / #a0ad8e | #9c2f3a |
| Grey | 0.07 × 0.032 | #5d7a4c / #9dab90 | #7c3f55 |
| Red osier | 0.09 × 0.050 | #55753f / #a3b09a | #93403f |

Sizes lie inside the published ranges, and red osier's is chosen beside them. Colours are chosen from the descriptions. On every model the side veins curve along the edge toward the leaf tip, the mark of a dogwood. Pagoda leaves crowd into a fan at each twig end. The others sit in opposite pairs.

### Leaf and flower dates

Register these with seasonal-phenology under the owner `tree-dogwoods`. The columns are bud break, full leaf, first colour, peak colour and bare, then the start, peak and end of flowering. Every record uses the base `deciduous`, has `h` 0, `showy` true and an empty `release` list.

| Local key | B | F | C | P | E | Flowers |
|---|---|---|---|---|---|---|
| `pagoda` | 24 Apr | 1 Jun | 10 Sep | 1 Oct | 25 Oct | 26 May, 4, 14 Jun |
| `kousa` | 1 May | 8 Jun | 28 Sep | 15 Oct | 10 Nov | 3, 17 Jun, 8 Jul |
| `flowering` | 12 May | 10 Jun | 15 Sep | 10 Oct | 5 Nov | 6, 20 May, 3 Jun |
| `grey` | 1 May | 5 Jun | 20 Sep | 10 Oct | 5 Nov | 8, 19 Jun, 1 Jul |
| `red-osier` | 25 Apr | 1 Jun | 15 Sep | 5 Oct | 31 Oct | 24 May, 5, 18 Jun |

Flower peaks are set within two days of the local records. Leaf dates are chosen, since no local record was found. Flowering dogwood leafs late so its bracts show against small leaves. The service adds its own yearly shift.

The service's built-in `dogwood` peaks on 6 June for every species. Leave it and its five dogwood relatives unchanged, because a test and other items use them. Each profile here names its own key directly.

Every record needs an explicit unique name, such as "kousa dogwood model", and no aliases. The service drops a name that two keys share. This table was run through the project's own profile and curve code. All five records were accepted, and all 1,074 built-in names and aliases were still identified exactly as before.

### Flowers

Each shoot tip has one socket. The same socket carries flowers and then fruit.

| Model | Sockets | What one socket shows | Colour |
|---|---|---|---|
| Pagoda | 5 × 4 × 3 × 2 = 120 | one flat cluster, 0.07 wide | #f1ecd6 |
| Kousa | 12 × 3 × 2 = 72 | 4 heads 0.09 wide, 4 pointed bracts of 0.045 × 0.018 each | #f5f3e8 |
| Flowering | 72 | 4 heads 0.10 wide, 4 notched bracts of 0.050 × 0.035 each | #f7f5ee |
| Grey | 28 × 2 × 2 = 112 | one domed cluster, 0.04 wide | #efecdc |
| Red osier | 112 | one flat cluster, 0.05 wide | #f0eee0 |

- **How many bear.** N = floor(sockets × a × y). Age gives a = (d − 2)/8, limited to 0–1, so a tree of 2 cm or less has none and one of 10 cm can use all. This is chosen so Waterloo's many 3 cm trees carry a few flowers. The year gives y = 0.7 + 0.3u, using the hash of `crop-` and the flowering year, so neighbours differ. Bearing sockets are the first N in the framework's hash order.
- **How many show.** Show floor(N × flower intensity).
- **Kousa's change of colour.** Bracts open pale green, #d3dba9, and reach white at the peak. From the peak to the end they blend to a pink-tinged #ecd3cd. The heads stand upright 0.05 above the leaves on stalks. All of this is chosen from "creamy, white or pink" in the source.

### Fruit

Dates are at local noon and move with the service's spring shift. Growth runs evenly from the last flower date to the start of ripening, in green #7f944e. Colour then blends evenly to ripe. The share s left on the tree falls in a straight line from 1 at "falls from" to 0 at "gone".

| Model | Ripens | Falls from | Gone | One socket | Ripe colour |
|---|---|---|---|---|---|
| Pagoda | 5 Jul–4 Aug | 10 Aug | 20 Sep | 15 berries of 8 mm on red stalks | #27304a |
| Kousa | 10 Aug–13 Sep | 20 Sep | 25 Oct | 4 bumpy balls of 22 mm on 0.05 stalks | #c2455a |
| Flowering | 20 Aug–16 Sep | 1 Oct | 30 Nov | 4 ovals of 12 mm, no stalk | #c8201f |
| Grey | 20 Jul–25 Aug | 10 Sep | 25 Oct | 12 berries of 6 mm on red stalks | #e9ece6 |
| Red osier | 25 Jun–20 Jul | 10 Aug | 5 Oct | 12 berries of 7 mm | #e6eae4 |

Ripening ends within a day of the middle local fruiting date for pagoda, kousa, flowering and red osier. For grey it ends 16 days earlier, so that the middle date falls at full crop. The falling dates are chosen to cover the later records. Show floor(N × s) sockets of fruit. Natural fall takes the last sockets in the order first.

**Red stalks.** Where pagoda and grey fruit has gone, the empty red stalk stays, #b8432f on pagoda and #c23a32 on grey. Pagoda stalks drop when the tree is bare. Grey stalks stay until noon on 1 March of the next year, a chosen end to "well into winter". In January and February they use the crop of the year before, so nothing changes at midnight on New Year's Eve.

## States and edge cases

- **Missing diameters.** Null and zero are missing. In Waterloo 183 dogwoods have none: 140 kousa, 24 grey and 19 pagoda. In Kitchener one flowering dogwood has none.
- **Map heights that do not fit.** Five pagodas in Clair Lake Park are listed at 3 cm and stand 7.06 m tall on today's map. The framework keeps the 7.06 m, which gives a thin pole with a 0.9 m crown. This item cannot overrule that, so report the five IDs to the inventory owner, who treats such heights as estimates: `w-10398231`, `w-10398232`, `w-10398237`, `w-10398240` and `w-10398241`. If the height is released, the table gives 2.4 m.
- **Tall kousas.** Six legacy kousas stand 10.45 to 12.62 m tall on today's map, above the 9.1 m in the source. They keep that height for the same reason and go in the same report: `w-10318167`, `w-10312555`, `w-10317318`, `w-10317782`, `w-10317876` and `w-10356935`.
- **Other statuses.** Stumped, To Be Removed, Proposed, REMOVED, PLANNED and POTENTIAL rows get no tree here. Twenty-seven Existing flowering dogwoods also carry a removal date. They stand, because the inventory spec lets the current status decide.
- **Dead trees and lost branches.** A dead tree has no leaves, flowers, fruit or stalks. A cut main branch takes all its shoots with it: on a pagoda 3 side branches, 6 shoots, 12 clusters and up to 6 sockets. The layer keeps its other three branches, and the gap stays open.
- **A date jump, pause or reload.** The date, the tree ID and the saved record of picked fruit decide everything, so a jump from May to September shows the same tree as waiting. Pausing changes nothing.
- **Going back in time.** Natural fall follows the date. Picked sockets stay picked for that crop.
- **Two pickers at once.** Requests are handled in order. The second gets false for a socket already taken.
- **A failed model or profile.** An error thrown from this feature's `setup` stops every feature and the map. Catch each model's own load and registration error inside `setup`, dispose what that model had registered, and report its key by name. Its trees then take the framework's inferred fallback and the other models still work. Do not register a profile whose file failed. A missing required feature or a rejected phenology table cannot be survived this way and must be found before release. An error thrown from `update` releases this feature and everything that requires it.
- **Stopping and late results.** On stop, call every disposer, abort loads and discard any load that finishes later.
- **Contact.** Trunks and stems never move. The player stops at the circle, slides round it and loses no health. Leaves, shoots, flowers and fruit push nobody. Vehicles use the existing tree contact.
- **Walls, glass, doors and floors.** They block reach to a socket and sight of the tree as the framework says. A crown never passes through a wall, because the framework fits it first.
- **Low branches.** The pagoda's lowest layer starts at 0.5–1.4 m, so it can cover the player or the camera. Use the framework's fade near the lens and add no collision.
- **Snow and ice.** winter-trees owns both. The pagoda's flat layers give it large upward surfaces to fill, and this item adds no white of its own.
- **Residents.** Nobody notices or talks about these trees. This item adds no perception target, observation or conversation line.

## Interfaces

Put TypeScript in `src/things/tree-dogwoods/`, Blender scripts and tests in `tools/things/tree-dogwoods/`, and exports in `public/assets/things/tree-dogwoods/`.

Add `thing.ts` there with the ID `tree-dogwoods` and `requires` of `feature-modules`, `game-clock`, `environment-state`, `save-state`, `seasonal-phenology`, `tree-framework` and `city-tree-inventory`. `ctx.get` throws for any ID not listed. The last two are specified but not built, so nothing here can start today. An ID in `requires` that is not installed stops the whole map, so add this item to the feature list only after both.

| This item | Needs first |
|---|---|
| Milestone 1 | tree-framework 1 for shape and collision, and city-tree-inventory 1 for species keys |
| Milestone 2 | tree-framework 2 for `setSeason` |
| Milestone 3 | tree-framework 2 for sockets that follow a cut |
| Milestone 4 | tree-framework 3 and city-tree-inventory 2 |

**Uses**

- `tree-framework`: call `registerSpecies(profile)` for the five keys, with `cornus` as an alias of kousa. Keep each disposer. Use `setSeason` for leaf cover and tint as the base layer under `fall-colour`, `spring-bloom-sequence` and `winter-trees`. The framework names only those three as season owners, so agree there that a species owner supplies the base. Draw flowers and fruit at `sockets(id,'flower')` and `sockets(id,'fruit')`, and leave the framework's own blossom and fruit tracks at 0 so nothing draws twice.
- `city-tree-inventory`: read species keys, diameters and flags. Never stage a city tree here.
- `seasonal-phenology`, which is built: call `register('tree-dogwoods', records)` once with all five records, because each call publishes to every listener. Then use `plant('tree-dogwoods/kousa', snapshot, condition)` and the other keys. Update through `subscribe('tree-dogwoods', fn)`, and compute once at the start, because it makes no first call.
- `environment-state`, which is built: `current().instant` is "now" everywhere in this spec. It follows a pinned or previewed time, as seasonal-phenology does. `game-clock`'s own `now()` does not move with a pin, so use that service only for `resolve`.
- `material-library`, which is built: call `registerFinish(id, 'vegetation', overrides)` from `src/things/material-library/index.ts` for leaf, bark, bract and fruit finishes. Prefix each ID with `tree-dogwoods/`, since a repeated ID throws. The list of finishes outlives a restart, so call every returned disposer on stop, or the next `setup` throws and stops the map.
- `save-state`, which is built: declare `version: 1`, an `accepts(data)` guard and a `save()` that returns plain JSON. For each picked tree and crop year keep one bit per socket, at most 120 bits or 15 bytes. All 633 trees need at most 633 × 15 = 9,495 bytes before encoding. Delete a crop on 1 March of the next year. Until then keep the record of a tree ID that is not present, because a staged or late tree may return after a reload. Call `ctx.checkpoint()` at most once every 5 seconds of real time while there are changes, a chosen limit. It returns nothing, and a failed save does not throw. After it, read `snapshot('tree-dogwoods').status`. Report any status except `empty`, `durable` and `upgraded`, and keep playing from memory. A normal stop also saves.

**Offers**

- `dogwood(id)` returns the model, inferred flags, N, crop year, flower intensity, s, ripeness and the state of each socket.
- `fruiting(rect, instant)` returns trees with ripe fruit, sorted by ID, with free sockets and the framework's perch sockets. Ripe means a ripeness of 1. Reject a rectangle with nonfinite or reversed edges.
- `takeFruit({tree, crop, socket, instant})` returns true once for a ripe socket and false for one that is empty, unripe, cut or taken. Reject with a `RangeError` an unknown tree or socket, another crop year, or an instant later than `environment-state`'s current instant. A repeated call returns false and changes nothing, so no operation number is needed.
- `fallen(id, from, to)` returns how many sockets of fruit fell naturally between two instants, leaving out those picked. Reject a reversed interval.
- `subscribe(owner, fn)` reports the IDs of changed trees once per frame and returns a disposer. Refuse a repeated owner name, and catch each listener's errors.

**Expected callers.** `songbirds` and `wildlife-population-and-habitat` read `fruiting` and call `takeFruit`. `hobby-foraging` uses the same call for kousa fruit and owns any prompt, item and advice about eating. `fallen-branches-and-tree-litter` reads `fallen`. Until it exists, fallen fruit disappears. `spring-bloom-sequence` and `fall-colour` read the dates and can override a channel through the framework. `private-and-woodlot-trees` uses the same profiles for yard and campus trees. None of these is built, so a test picker stands in.

**Collision.** A legacy tree keeps its current circle, unchanged. A new tree gets one circle for each stem, the largest exposed radius with a minimum of 0.085 m. Grey and red osier therefore have seven circles, placed at the stems.

**Existing callers.** This item edits none of `src/trees.ts`, `src/canopy.ts`, `src/physics.ts` or `src/aerial.ts`, and deletes nothing. The framework replaces the legacy drawing and keeps its own list of callers. This item makes two edits outside its folders: the optional `missingDbh` field in the framework's profile type, and `get dogwoodQA(){return dogwoodQA(city)}` beside `phenologyQA` in `src/main.ts`.

## Coverage

These are standing rows, Existing in Waterloo and ACTIVE in Kitchener.

| Model | Waterloo | Kitchener | Rows with a diameter | Mean d, Waterloo / Kitchener |
|---|---|---|---|---|
| Pagoda | 265 | 1 | 246 / 1 | 3.00 / 3.00 cm |
| Kousa | 204 | 0 | 64 / 0 | 4.95 cm / none |
| Flowering | 102 | 6 | 102 / 5 | 2.96 / 6.40 cm |
| Grey | 25 | 0 | 1 / 0 | 25 cm / none |
| Red osier | 1 | 0 | 1 / 0 | 8 cm / none |
| Genus only, kousa model | 0 | 29 | 0 / 29 | none / 7.48 cm |
| Total | 597 | 36 | 414 / 35 | |

The three named species make 571 of Waterloo's 597.

**Where they stand.** The wishlist says shady yards and campus beds. The city lists cover only city trees, and they show 230 of 265 pagodas and all 102 flowering dogwoods in parks, and 196 of 204 kousas on streets. Bechtel Park alone has 124 dogwoods and RIM Park 56. Yard and campus trees come from `private-and-woodlot-trees`, which should favour pagoda in shade. No survey of dogwoods in campus beds was found, so this item places none there.

**Today's walkable area** holds 29 rows, all in Waterloo: 13 kousa and 16 pagoda. Of these, 27 coincide with a legacy tree within a centimetre. Kousas `w-10357300` and `w-10352838` do not, and the inventory owner decides whether to add them. Flowering, grey, red osier and every Kitchener tree stand outside the walkable area, so test them on staged records. Kitchener's grid positions were converted with a separate formula that matches a control point in the inventory spec, because the project's converter could not load here.

## Art direction

Build every model from one reproducible Blender script. The 11 forms are pagoda 3, kousa 3, flowering 2, grey 2 and red osier 1. With three detail levels each, that is 33 level files.

| Model | Young bark | Older bark | Shoots and buds |
|---|---|---|---|
| Pagoda | wine-brown #5d4a45, upright tan pores | grey #7d7770, shallow furrows | green to red-purple #6e4a4c |
| Kousa | smooth brown #8c7a66 | flaking patches of #a08c72, #6f6253 and #b5a58c | brown, pointed buds |
| Flowering | grey-brown #6f655c | #4f4844 in square plates about 12 mm wide | green-purple, flat round grey-green flower buds at the tips |
| Grey | smooth grey #8b857c | grey-brown #7a7168, thin plates | tan-grey |
| Red osier | red #9d2f33 | brown-red #7a4038 at the base | #a3262c from November to March, #7d5a45 in summer |

Blend young to older between 5 and 15 cm. Kousa patches begin at 8 cm. These limits are chosen because the source trunks are only 15–20 cm when old. Most city trees here will show young bark.

**Silhouette comes first.** In January a viewer must be able to pick out the pagoda from its layers alone. Keep sky visible through every gap. Bracts are thin, slightly cupped and lit through from behind. They must read as four-part flowers in the close view and as separate white dots in lines along the branches from across a street, never as one white shell. Kousa fruit has a bumpy surface like a raspberry and hangs clear of the leaves. Use roughness 0.3 on flowering dogwood's fruit, 0.6 on kousa's and 0.5 on the rest, chosen from glossy and matt descriptions.

**Triangle budget** for one tree at full detail:

| Part | Pagoda | Kousa and flowering | Grey and red osier |
|---|---|---|---|
| Stems | 72 | 72 | 7 × 24 = 168 |
| Main branches | 20 × 36 = 720 | 12 × 36 = 432 | 28 × 16 = 448 |
| Side branches | 60 × 16 = 960 | 36 × 16 = 576 | 56 × 16 = 896 |
| Shoots | 120 × 6 = 720 | 72 × 6 = 432 | 112 × 6 = 672 |
| Leaf clusters | 240 × 8 = 1,920 | 288 × 8 = 2,304 | 224 × 8 = 1,792 |
| Foot and roots | 200 | 200 | 200 |
| Flowers | 120 × 24 = 2,880 | 72 × 48 = 3,456 | 112 × 24 = 2,688 |
| Total | 7,472 | 7,472 | 6,864 |

All are under the framework's 8,192. Fruit uses 24 triangles a socket and an empty stalk 8.

Once the leaves are gone, winter-trees may add 8 triangles for each leaf cluster, 24 for each snow patch and 352 for thin twigs within 8 m. It gives every main branch three patches, every side branch one and every main fork one. That suits kousa and flowering, with 36 + 36 + 12 = 84 patches. It gives pagoda 60 + 60 + 20 = 140 and grey and red osier 84 + 56 + 28 = 168, which break the 8,192 limit: 8,304 for pagoda, 9,456 for grey with red stalks and 8,560 for red osier. Use these patch counts instead, chosen to fit.

| Model in winter | Wood and foot | Fruit or stalks | Twig clusters | Patches | Total | With thin twigs |
|---|---|---|---|---|---|---|
| Pagoda | 2,672 | 0 | 1,920 | 3 a branch, 1 a side branch, no fork: 120 × 24 = 2,880 | 7,472 | 7,824 |
| Kousa | 1,712 | 0 | 2,304 | 84 × 24 = 2,016 | 6,032 | 6,384 |
| Flowering, fruit in late November | 1,712 | 1,728 | 2,304 | 2,016 | 7,760 | 8,112 |
| Grey, red stalks | 2,384 | 896 | 1,792 | 2 a branch, 1 a side branch, no fork: 112 × 24 = 2,688 | 7,760 | 8,112 |
| Red osier | 2,384 | 0 | 1,792 | 2,688 | 6,864 | 7,216 |

The winter-trees spec has no patch count for a species yet. Agree one with its owner before its milestone 3 draws snow on these trees. If that is refused, use its own rule and simplify the hidden inner twigs until the tree fits.

Limit the middle level to 2,048 and the far level to 8, the framework's own limits. A far kousa in June must still show white.

| Case | Trees | Triangles per pass, at most, all at full detail |
|---|---|---|
| Walkable area today | 29 | 235,248 |
| Densest 410 m circle, near 335 University Avenue East | 125 | 1,014,000 |
| Every row in both cities | 633 | 5,134,896 |

These use the largest total above, 8,112. Double each for one shadow pass. The framework batches by form, level and surface, so the worst case is 11 forms × 3 levels × 2 surfaces = 66 draws per pass. Draw all flowers and fruit as one shared batch at the full level and one at the middle level, and build them into the far model. The limit is then 68. These are chosen limits and nothing has been timed.

**Textures.** Use one shared set of three 2,048 maps: colour with cutout, normal, and roughness with light passing through. Divide each into 4 × 4 cells of 512 pixels, a chosen layout that fits exactly: 10 cells for young and older bark of the five models, 5 for leaves with the front and back side by side, and 1 split into quarters for pointed bracts, notched bracts, small flower clusters, and fruit with stalks. Keep an 8-pixel gutter in every cell and quarter, and repeat bark inside its cell in the shader. In BC7 or ASTC 4×4 with mips that is 16.777296 MB however many trees are drawn. Until compression is proven to work here, count 67.108860 MB uncompressed, as the framework does.

Compare close-up quality with the approved Arts Quad bench, `campus-bench.glb`, as the framework does. There must be no floating flowers, no open joints, and no identical neighbours of the same size and form.

## Milestones

```json
[
  {
    "title": "Layered dogwoods in summer leaf",
    "goal": "Register the pagoda, kousa, flowering, grey and red osier models with their sizes, layered branches, bark and summer leaves, and show them on McDougall Road, Avondale Avenue, The Lion's Gate and the test field with correct collision."
  },
  {
    "title": "White bracts, red autumn leaves and fruit on each species' own dates",
    "goal": "Show flowering dogwood in May, pagoda in early June and kousa in mid June, followed by blue-black, red and white fruit, autumn colour, and bare winter layers with red stalks."
  },
  {
    "title": "Fruit that birds and foragers can take",
    "goal": "Offer ripe fruit and perches to other features, let each socket be picked exactly once, and keep the result across a reload."
  },
  {
    "title": "Every listed dogwood in both cities at a steady cost",
    "goal": "Match all 633 standing rows to the right model, and prove that reduced detail looks identical and that the frame cost stays within budget."
  }
]
```

## Acceptance checks

### Shared setup

Nothing in this section has been run in the game, and none of it can be until the framework and inventory milestones listed under Interfaces are merged. Expected values were worked out from the project's code, map and terrain files.

Use the framework's capture setup: Ralph, headless Chrome, 960 × 540 pixels, 56° vertical lens, seed 17 and no player input unless stated. Set the time through the capture case field `when`, for example `2026-07-16T13:00:00-04:00`. Unless a check says otherwise, use that `when`, `sky` Clear, and these fixtures:

- `seasonal-phenology: {march: 0, september: 0}`
- `environment-state: {global: {wind: [0, 0]}}`, in metres a second towards the east and south

Wait for `game`, `fonts`, `terrain`, `pose`, `environment-state/published`, `tree-framework/ready` and this item's new `tree-dogwoods/ready`. Move the clock with `walk.clockQA.pin(instant, sky)`.

The harness starts with empty storage and fails if the page navigates. A case file cannot call `walk`, so a check with several steps runs in a script that uses the harness functions `prime`, `settle`, `boundary` and `draw` and calls `walk` between frames. For a reload, that script calls `walk.things.stop()`, which saves, and then awaits `walk.things.restart()`. The restart drops the clock pin, the two departures, the calm wind, forced crops and staged trees. After it, always restore them in this order:

1. `walk.clockQA.pin(instant, sky)`
2. `walk.phenologyQA.setDepartures(0, 0)`
3. `walk.environmentQA.replacePins('dogwood-check', {wind: [0, 0]})`
4. `stage` and `crop` with the same IDs and values

The harness also replaces the page's timers. Real-time limits pass only as ticks are advanced, at 60 a second, so the 5-second save limit needs 300 ticks.

Milestone 1 calls `registerCapture('tree-dogwoods', adapter)` with `prepare`, `ready`, `observe` and `dispose`, and adds a test control, `walk.dogwoodQA`, available only on this computer's own address with `?qa`. It has `stage({id, x, z, model, d})`, `observe(id)` and `restore()`. `stage` adds one temporary tree with no measured height, so the size table applies. A staged tree disappears on a reload, so stage it again with the same values. Milestone 2 adds `crop(id, u)`, which forces the yearly draw. "Full crop" forces u = 1, so y = 1. Milestone 3 adds `picker()`, a test caller with no body.

The species of the legacy rows below come from matching positions to a centimetre, and the inventory owner has not confirmed them. Give each row its model through the framework's own fixture, with a diameter only where the table shows one.

"Up" is a negative pitch in the case file and "down" a positive one. Yaw 0 looks north and a positive yaw turns west. The player camera trails about 4.85 m behind the player, so a tree 9 m away gets about 37 pixels per metre, a kousa flower about 3 pixels. Judge flowers, leaves and fruit in the Near view, about 1 m outside the crown, where a kousa bract is about 23 pixels long.

| Place | Tree | Player feet, yaw and pitch | Wide camera, yaw and pitch | Near camera, yaw and pitch |
|---|---|---|---|---|
| McDougall | pagoda, legacy row 979 (−307.89, 875.54), H 7.9 m, no d | (−307.89, 3.205, 884.54), 0, up 0.15 | (−307.89, 15.65, 895.54), 0, down 0.38 | (−307.89, 8.34, 880.11), 0, 0 |
| Avondale | kousa, row 2547 (953.04, 789.79), H 10.45 m, no d | (957.54, 0.871, 797.58), 0.5236, up 0.20 | (963.04, 12.98, 807.11), 0.5236, down 0.33 | (955.08, 7.28, 793.33), 0.5236, 0 |
| Lion's Gate | kousa, row 2878 (−775.36, 261.83), H 3.61 m, d = 5 | (−781.72, 6.844, 268.19), −0.7854, up 0.05 | (−789.50, 18.74, 275.97), −0.7854, down 0.47 | (−776.70, 9.04, 263.17), −0.7854, 0 |
| Old Post | pagoda, row 3136 (−1212.21, 445.21), H 3.65 m, d = 3 | (−1207.71, 17.293, 453.00), 0.5236, up 0.05 | (−1202.21, 29.23, 462.53), 0.5236, down 0.47 | (−1211.26, 19.43, 446.86), 0.5236, 0 |
| Field | staged at z = −610 on open grass, ground 15.66 at x = −707 | (−707, 15.610, −600), 0, up 0.10 | (−707, 33.69, −584), 0, down 0.45 | (−707, 18.7, −610 + crown radius + 1), 0, 0 |

No mapped building crosses the line from the player or wide camera to any tree in the table, and no other mapped trunk comes within 3.8 m of it. At Avondale, Lion's Gate, Old Post and Field no other mapped crown reaches the line either. McDougall is tighter. A 25 m tree, row 4519, stands 10.1 m from the wide line. The framework's crown for it is 9.5 m in radius and just clears the line, but today's model may spread up to 18.3 m. If it hides the pagoda in the wide view, move that camera along the line toward the tree and record the new point.

### Checks

1. **Milestone 1, player and wide views, pagoda.** At McDougall expect d = (7.9 − 2.36)/0.332 = 16.687 cm. The table gives a height of 6.404 m, a radius of 3.569 m and a base of 1.201 m, so the base becomes 1.201 × 7.9/6.404 = 1.481 m. The height stays 7.9 m. Tolerance is 0.01 m. Expect 240 clusters in 5 layers. The layer spacing is (7.9 − 1.481)/5 = 1.284 m and each clear gap at least 0.56 × 1.284 = 0.719 m. Sky or background must show through at least four gaps in the player view. In the Near view the leaves fan out at the twig ends and their veins curve toward the tip.

2. **Milestone 1, player and wide views, kousa young and old.** At Avondale expect d = 24.367 cm, a radius of 3.087 m and a base of 1.519 × 10.45/7.319 = 2.168 m. At Lion's Gate expect d = 5 cm, a radius of 0.9 m and a base of 0.9 × 3.61/3.0 = 1.083 m. Tolerance is 0.01 m. The main branches stand at 70° from vertical at Avondale and 35 + 35 × 2/17 = 39.1° at Lion's Gate, each ±6°. The older tree must look rounded with flaking bark in the Near view, and the younger one like a vase with smooth bark.

3. **Milestone 1, player and wide views, five models.** At Field stage pagoda, kousa, flowering, grey and red osier with d = 10 at x = −721, −714, −707, −700 and −693 for the wide view. Then stage each alone at x = −707 for the player and Near views. Expect heights of 5.2, 4.8, 4.8, 3.0 and 2.2 m and radii of 2.7, 1.7, 2.1, 1.4 and 1.3 m within 0.01 m. Grey and red osier each show seven stems. A viewer who has not seen the labels must match all five pictures to the outline descriptions.

4. **Milestone 1, edge case, collision.** At McDougall the legacy circle is 0.326 × 7.9 × 0.1 × 0.897 = 0.231013 m. With that circle alone enabled, move a probe of 0.05 m radius in from the east. At 0.280013 m from the stem it touches, and at 0.282013 m it is clear. At Old Post the same rule gives 0.326 × 0.244185 = 0.0796 m, so the 0.085 m minimum applies. A staged grey dogwood of d = 8 has seven circles of 0.085 m. Restore the circles, start the player at (−307.89, 877.04) with yaw 0, and hold KeyW from tick 0 to tick 180, which is 3 s. The player stops, the tree does not move and health is unchanged.

5. **Milestone 1, edge case, names, sizes and failure.** Submit these on detached records. Each of the five keys gives its own model, and `cornus` gives kousa marked inferred. With neither diameter nor height, kousa becomes d = 5 and 3.0 m, pagoda d = 3 and 2.4 m, flowering d = 3 and 2.2 m, and grey d = 8 and 2.2 + 0.8 × 3/5 = 2.68 m. A species without `missingDbh` still becomes 7 m. A 1 cm tree uses the 3 cm column and −1 is refused. Make the kousa file fail to load and expect the map to start, its key to be reported, the framework's fallback at Avondale and an unchanged pagoda at McDougall in the player and wide views.

6. **Milestone 2, player and wide views, three flowering times.** At Field in 2026 at 13:00, stage the models with d = 10 and a full crop, so N equals the number of sockets. Cover and intensity come from running the project's curve code on the date table.

   | Date | Model | Leaf clusters | Flower intensity | Sockets in flower |
   |---|---|---|---|---|
   | 20 May | Flowering | 79 of 288 | 0.9970 | 71 of 72 |
   | 20 May | Pagoda, kousa, grey, red osier | 164, 144, 121, 151 | 0 | 0 |
   | 4 June | Pagoda | 240 of 240 | 0.9958 | 119 of 120 |
   | 4 June | Kousa | 258 of 288 | 0.0744 | 5 of 72 |
   | 4 June | Red osier | 224 of 224 | 0.9201 | 103 of 112 |
   | 17 June | Kousa | 288 of 288 | 0.9980 | 71 of 72 |
   | 17 June | Grey | 224 of 224 | 0.8220 | 92 of 112 |
   | 17 June | Pagoda and flowering | 240, 288 | 0 | 0 |

   Tolerance is 0.001 on values and none on counts. In the Near view kousa bracts are pointed, flowering bracts are notched, and pagoda has flat clusters without large bracts.

7. **Milestone 2, player and wide views, white kousa in June.** At Avondale on 17 June at 13:00 with a full crop, a = 1 and 71 sockets show 71 × 4 = 284 flower heads. At Lion's Gate a = (5 − 2)/8 = 0.375 and N = 27, so floor(27 × 0.998) = 26 sockets flower. At Avondale white must be the first thing a viewer names in the player view, while green still shows between the flowers. Repeat with the crop forced to u = 0 and expect N = floor(72 × 0.7) = 50 and 49 sockets in flower.

8. **Milestone 2, player and wide views, fruit.** At Field with d = 10 and a full crop, read these at 13:00, within 0.001 on values.

   | Date | Pagoda | Kousa | Flowering | Grey | Red osier |
   |---|---|---|---|---|---|
   | 16 July, ripeness | 0.368 | 0 | 0 | 0 | 0.842 |
   | 13 September, ripeness | 1 | 1 | 0.890 | 1 | 1 |
   | 13 September, sockets with fruit | 20 | 72 | 72 | 104 | 43 |
   | 10 October, sockets with fruit | 0 | 30 | 61 | 37 | 0 |

   For example, kousa on 10 October has s = 1 − 20.0417/35 = 0.4274, and 72 × 0.4274 is 30.8. In the Near view on 13 September the kousa balls hang on stalks and are pinkish-red, the pagoda's few berries are blue-black beside 100 empty red stalks, and the grey berries are white.

9. **Milestone 2, player and wide views, autumn and winter.** At Field with d = 10 on 10 October at 13:00 expect 149 clusters on pagoda, 288 on kousa, 287 on flowering, 223 on grey and 180 on red osier. On 1 November, a 25-hour day because the clocks go back, 13:00 is 14/25 of the day, so expect 0, 99, 43, 33 and 0. At McDougall on 16 January at 12:00, sky Overcast, the tree is bare, has no red stalks, and all five layers can be counted in the player view.

10. **Milestone 2, edge case, dates.** At Field stage a grey dogwood with d = 10 and a full crop. Use the fixture `game-clock: {date: "2025-12-31", minute: 1439, second: 59}`. Expect 112 red stalks then and at 00:00 on 1 January 2026, 112 at 11:59 on 1 March and 0 at 12:00. A tree with d = 2 has no flowers or fruit in any month, and one with d = 3 and a full crop has N = floor(112/8) = 14. Pin the clock to 20 May, then straight to 13 September, and compare with a separate run started there. Counts and pictures must be identical. Mark the tree dead and expect no flowers, fruit or stalks. After registration, `identify({latin})` still returns the built-in `pagoda-dogwood`, `kousa-dogwood`, `flowering-dogwood`, `grey-dogwood` and `red-osier-dogwood` for their Latin names. Built-in `dogwood` still gives 6/7 of its flower on 5 June at noon.

11. **Milestone 3, player and wide views, picking.** At Field on 14 September 2026 at 13:00 stage a kousa with d = 10 and a full crop. `fruiting` over a 20 m square round it returns one tree with 72 sockets. Take 20 and expect true each time and 52 left. Repeat one and expect false with 52 left. In the Near view the picked places are empty, and the player and wide views show less red than before. Pin to 10 October. Of the first 30 sockets in the order, only those not picked still show. Pick the first 20 in the order, so exactly 10 remain.

12. **Milestone 3, edge case, limits and saves.** Continue from check 11 and pin the clock back to 14 September at 13:00, where 52 sockets still have fruit. An unknown socket, the 2025 crop and an instant one minute ahead of the clock are each rejected with a `RangeError`. An instant on 16 July returns false for a socket not yet picked, because the fruit was unripe. Reload, restore the setup as described above and expect the same 52 sockets. Two pickers then ask for one socket in the same frame and get true and false, which leaves 51. Make the page's `Storage.prototype.setItem` throw, take one more and advance 300 ticks. Expect 50 in the running game, the status `pending` from `snapshot('tree-dogwoods')` and a report from this item. Put `setItem` back. In a fresh run cut one main branch through the framework's test control and expect its 6 sockets to leave `fruiting` in the same update.

13. **Milestone 4, coverage.** Run the matching offline over both pinned inventory releases. In the order of the Coverage table expect 265, 204, 102, 25, 1 and 0 in Waterloo and 1, 0, 6, 0, 0 and 29 in Kitchener. The sums are 597 and 36. Expect 29 rows in today's walkable area, 27 of them matched to legacy trees. The report must list the five Clair Lake pagodas, the six tall kousas and the 25 cm grey dogwood by ID. If a newer city release is pinned, explain every difference by ID.

14. **Milestone 4, player and wide views, full against reduced detail.** At McDougall, Avondale and Field on 17 June, 13 September, 10 October and 16 January, capture the same frozen frame at full and automatic detail before the HUD is drawn. Cover all 11 forms by staging them at Field. The limit is 1 of 255 in each colour channel at every pixel, with identical leaf, bract, fruit, shadow and sky coverage. Record the map flight from McDougall to Avondale and compare each frame in the same way. The run fails if the reduced levels were never used.

15. **Milestone 4, performance.** First record each scene with the framework and without this item. At McDougall and Avondale, player view, on 17 June and 16 January, time 30 settled frames after 5 warm ones, as the framework's probe does. Alternate three runs without this item and three with it on the same build. Take the middle median and the middle 95th percentile. Neither may rise by more than 10%, the framework's own allowance. Repeat with the densest real case in a separate test scene that this milestone builds: flat ground at height 0, the 125 records at their real spacing, and a camera 1.7 m above the edge of the 410 m circle looking at its centre. For the run without this item, draw the same trees with the framework's fallback. Expect at most 68 draws per pass from this item, at most 16.777296 MB of new textures, or 67.108860 MB if they are not compressed, and no WebGL errors.

## Out of scope

- City rows, name conflicts, positions and kept map heights belong to city-tree-inventory.
- Dogwoods in private yards, woods and campus beds are placed by private-and-woodlot-trees, using these profiles.
- Clipped red osier beds belong to institutional-shrub-beds, and creek thickets to riparian-creek-vegetation. Both may reuse the grey and red osier models.
- Bird bodies and choices belong to songbirds and wildlife-population-and-habitat. Picking and eating belong to hobby-foraging.
- Fallen bracts, leaves and fruit belong to fallen-leaves and fallen-branches-and-tree-litter.
- Snow, ice, pruning, storm damage and stumps belong to their own items.
- Dogwood anthracnose is not drawn, because no standing row records it.
- Pink and variegated garden forms are not modelled, because neither city lists one.
- Saplings with stakes and watering bags belong to young-planted-trees.
- Cornelian cherry has no standing row in either city.
