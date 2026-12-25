# Oakleaf and European mountain ash

## Summary

This item gives five mountain ashes their own shape, bark, leaves, flowers and berries. They are oakleaf, European, columnar European, American and showy. The city inventories hold 1,727 standing rows, 1,068 in Waterloo and 659 in Kitchener, and oakleaf makes up more than three quarters of them. The berries are the point of the tree. They ripen in late summer, stay on after the leaves fall and thin out until April, and birds can eat them. The tree framework draws and collides each tree, the inventory places it, and this item supplies the profiles, the models and the record of what fruit is left.

## References

All pages and data were read on 24 December 2026. No photographs were opened. Where only a search extract could be read, the entry says so.

- **City counts.** [Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026, and [Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. Take the counts, names, diameters and places under Coverage from these rows.
- **Oakleaf, as sold here.** [Paterno Nurseries](http://plants.paternonurseries.com/11110002/Plant/551/Oakleaf_Mountain_Ash/) near Hamilton gives about 30 ft by 20 ft (9.1 by 6.1 m), a pyramidal form with 4 ft of clear trunk, lobed leaves with silver undersides, smooth grey bark, white flower clusters, yellow to gold autumn colour and abundant orange fruit. Take the mature size and the silver underside.
- **Oakleaf 'Fastigiata'.** [Bruns nursery](https://online.bruns.de/en-us/article/2075) gives 5–7 m by 2.5–3.5 (4.5) m, a compact cone that turns broadly egg-shaped, stiff olive to brown shoots, leaves of 12–26 cm with 1–4 leaflets at the base and a lobed middle, grey woolly undersides, reddish stalks, yellow or orange-red autumn colour, and orange-red fruit of 1.1–1.4 cm that stays into late autumn. Take the outline, leaf and fruit size. [Wikipedia](https://en.wikipedia.org/wiki/Hedlundia_thuringiaca) gives smaller leaves of 10–15 by 6–9 cm, flowers of 1.2 cm and fruit of 10–12 mm.
- **European.** [Trees and Shrubs Online](https://www.treesandshrubsonline.org/articles/sorbus/sorbus-aucuparia/) gives heights to 15 m and rarely 28 m, leaves of 12–25 cm with 6–9 pairs of leaflets of 50–60 by 15–18 mm, flower heads 3–5 in wide, orange-red fruit up to 9 mm, dark woolly buds and a smooth grey trunk. A search extract of [Raspé and others, 2000](https://besjournals.onlinelibrary.wiley.com/doi/full/10.1046/j.1365-2745.2000.00502.x) gives 80–100 fruits in a cluster.
- **American.** [Wikipedia](https://en.wikipedia.org/wiki/Sorbus_americana) gives up to 12 m, light grey smooth bark, flowers in May and June after the leaves are full, bright red fruit of a quarter inch (6 mm) that stays on the tree all winter, clear yellow autumn leaves, and robins, waxwings and grouse feeding on it. A search extract of [Ontario's page](https://www.ontario.ca/page/american-mountain-ash) gives 13–17 leaflets of 5–10 cm and fruit that matures in August. Wikipedia says October, so this spec ripens it between the two.
- **Showy.** A search extract of [Ontario's page](https://www.ontario.ca/page/showy-mountain-ash) gives fruit in August and September and sticky, shiny buds. Its size here is chosen beside the American species.
- **Birds.** [Discover Wildlife](https://www.discoverwildlife.com/animal-facts/birds/waxwing-winter) quotes the British Trust for Ornithology that a waxwing eats 800–1,000 berries a day in winter. A search extract of [Collingwood Today](https://www.collingwoodtoday.ca/local-news/column-dazzling-winter-visitors-make-rare-winter-appearance-in-area-11675421) describes Ontario flocks that try to strip a tree in one visit. [Natural Crooks](https://naturalcrooks.com/rambles/do-robins-stay-winter-southern-ontario/), also a search extract, has robins wintering in southern Ontario on mountain ash fruit.
- **Project rules.** [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [winter-trees](winter-trees.md) and the sibling [tree-small-maples](tree-small-maples.md).

## Player experience

I walk down Karen Walk in July and pass a row of small, tidy trees shaped like eggs. The leaves look like oak leaves until the wind turns them and the whole crown flashes silver. In the last week of May the same trees were covered in flat white flower heads.

By the middle of September the row is dotted with orange-red bunches. The leaves turn gold and drop in early November, and the berries stay. In January the trees are bare grey wood, and the berries are the only colour on the street. One tree still has plenty. Its neighbour was stripped last week and has only stalks. By the middle of April nothing is left.

On another street I can tell a European mountain ash from an oakleaf by its feathery leaves and looser crown.

It fails if the berries look like red dots painted on the crown, if they vanish at midnight on New Year's Eve, if every tree on a street carries the same amount, or if the oakleaf tree has feathery leaves all over.

There are no new controls, prompts, scores or sounds.

## Behaviour and numbers

Lengths are in metres, diameters at breast height (d) in centimetres, and north is negative z. "Hash" means the framework's unsigned material hash of the permanent tree ID and a literal, divided by 4,294,967,296, which gives u from 0 up to but not including 1. Values without a named source are chosen, with the reason beside them.

### Which tree gets which model

| Model | Inventory species key | Rows it covers |
|---|---|---|
| Oakleaf | `sorbus-thuringiaca` with cultivar `fastigiata`, and `sorbus-x-hybrida` | both cities' oakleaf rows |
| European | `sorbus-aucuparia` | European rows |
| Columnar | `sorbus-aucuparia` with cultivar `fastigiata` | Waterloo's columnar rows |
| American | `sorbus-americana` | American rows |
| Showy | `sorbus-decora` | Waterloo's showy rows |

Waterloo and Kitchener use different Latin names for the tree that both call oakleaf. They share one model, because nurseries here sell one tree under that name and neither inventory records a difference.

A row known only as `sorbus` uses the European model and is marked inferred. Both cities name the oakleaf when they mean it, so an unnamed mountain ash is more likely to have feathery leaves. Its displayed name stays "Mountain ash".

### Size

Each cell gives height / crown radius / crown base. The framework interpolates each dimension between columns.

| Model | d = 3 | d = 10 | d = 25 | d = 45 | d = 90 |
|---|---|---|---|---|---|
| Oakleaf | 2.6 / 0.5 / 1.2 | 5.0 / 1.2 / 1.5 | 7.6 / 2.2 / 1.8 | 9.5 / 3.3 / 2.0 | 12.0 / 4.6 / 2.2 |
| European | 2.8 / 0.6 / 1.2 | 5.2 / 1.5 / 1.5 | 8.5 / 3.0 / 1.8 | 11.5 / 4.2 / 2.1 | 15.0 / 5.2 / 2.4 |
| Columnar | 2.8 / 0.35 / 1.0 | 5.2 / 0.7 / 1.2 | 8.0 / 1.3 / 1.4 | 10.0 / 1.8 / 1.6 | 12.0 / 2.2 / 1.8 |
| American | 2.4 / 0.6 / 1.0 | 4.4 / 1.5 / 1.2 | 7.0 / 2.6 / 1.4 | 9.0 / 3.5 / 1.6 | 12.0 / 4.2 / 1.8 |
| Showy | 2.4 / 0.6 / 0.9 | 4.4 / 1.4 / 1.1 | 6.8 / 2.4 / 1.3 | 8.6 / 3.2 / 1.5 | 10.0 / 3.8 / 1.7 |

The sources give mature sizes but no diameters, so the columns are chosen to pass through them. Kitchener's median oakleaf is 35 cm. The table gives it 8.55 m by 5.5 m, close to the 9.1 by 6.1 m sold as mature. The largest listed oakleaf, 81 cm, comes to 11.5 m. Below 3 cm and above 90 cm the framework uses the end columns.

The framework's order of evidence still applies. A measured height, or the kept height of a legacy tree, wins over the table and scales the crown base in proportion. The crown radius stays at the table value and is clipped by the legacy crown ellipse.

Most trees on today's map have no diameter, so the framework infers one from the legacy height as (H − 2.36)/0.332. An oakleaf at H = 5.11 m gets d = 8.283 cm. The table then gives a height of 4.411 m, a radius of 1.028 m and a base of 1.426 m, and the base is scaled to 1.426 × 5.11/4.411 = 1.652 m. That legacy height is the lower limit of the old height estimate and was not measured. A real diameter from the inventory replaces the inferred one.

### Branches

All five use the framework's broadleaf graph of 12 main branches, 3 side branches on each, 2 shoots on each and 4 leaf clusters on each. That is 12 × 3 × 2 × 4 = 288 clusters. Mountain ashes have alternate branches, so each main branch turns 137.5° from the one below, the common spiral angle.

| Model | Main branch angle from vertical | Turn | Length scale | Outline |
|---|---|---|---|---|
| Oakleaf | 30° | ±6° | 0.92–1.00 | dense, smooth egg |
| European | 45° | ±12° | 0.75–1.00 | open, rounded, gaps |
| Columnar | 15° | ±5° | 0.90–1.00 | narrow column |
| American | 50° | ±14° | 0.75–1.00 | low, open, spreading |
| Showy | 45° | ±10° | 0.80–1.00 | rounded, denser than American |

Angles are chosen from the outlines in the sources. Turn and length use hashes of the branch path, so two trees of one form differ. Every tree has one trunk within 3° of vertical. These angles replace the 35° that winter-trees gives its general small tree, as its spec allows. Wind weights are the framework's defaults.

### Leaves

| Model | Leaf | Size | Front / back | Autumn |
|---|---|---|---|---|
| Oakleaf | toothed and lobed blade with 2 free leaflets at the base | 0.13 × 0.075 | #4e6b3d / #b3b9a6 | #d6a336 on 7 in 10 trees, #c8642f on the rest |
| European, Columnar | 13 narrow leaflets | leaf 0.18, leaflet 0.055 × 0.016 | #54743f / #8ea07f | #d1923a |
| American | 15 long pointed leaflets | leaf 0.23, leaflet 0.075 × 0.018 | #5a7c40 / #93a583 | #e0b83c |
| Showy | 15 broad leaflets | leaf 0.20, leaflet 0.06 × 0.022 | #45663f / #9aa892 | #cf6a2e |

Sizes lie inside the published ranges. Colours are chosen from the descriptions. An oakleaf is gold when the hash of `autumn` is below 0.7, because both sources put yellow first. The pale oakleaf underside must show when the wind lifts the leaves.

### Leaf and flower dates

Register these with seasonal-phenology under the owner `tree-mountain-ash`. The columns are bud break, full leaf, first colour, peak colour and bare, then the start, peak and end of flowering. Every record uses the base `deciduous`, has `h` 0, `showy` true and an empty `release` list.

| Local key | B | F | C | P | E | Flowers |
|---|---|---|---|---|---|---|
| `oakleaf` | 26 Apr | 2 Jun | 5 Oct | 22 Oct | 14 Nov | 16, 24, 31 May |
| `european` | 20 Apr | 28 May | 25 Sep | 10 Oct | 1 Nov | 14, 21, 29 May |
| `american` | 24 Apr | 1 Jun | 22 Sep | 6 Oct | 26 Oct | 25 May, 2, 10 Jun |
| `showy` | 22 Apr | 30 May | 25 Sep | 8 Oct | 28 Oct | 22, 29 May, 6 Jun |

`european-columnar` inherits from `european`. The exact days are chosen inside the months the sources give. The service adds its own yearly shift.

Each record needs an explicit name that no other profile uses, such as "oakleaf mountain ash model", and no aliases. The service drops any name that two keys share, so a second "oakleaf mountain ash" would stop it from recognizing these trees. I ran this table through the project's own code. All five records were accepted, and the service still identified all 1,074 of its built-in names and aliases exactly as before.

### Flower heads and berry bunches

Every shoot tip has one bunch socket, 12 × 3 × 2 = 72 in all. The same socket carries a flower head in spring and berries afterwards.

- **How many sockets bear.** N = floor(72 × a × y). Age gives a = (d − 5)/15, limited to 0–1, so a tree under 5 cm has none and one of 20 cm or more can use all 72. The crop of each year gives y = 0.6 + 0.4u, using the hash of `crop-` and the flowering year. A full-size tree therefore bears 43 to 71 bunches, or 72 when a check forces y = 1. The spread is chosen so neighbours differ. Bearing sockets are the first N in the framework's hash order.
- **Flowers.** Flat heads 0.10 m across, #f3efe0. Show floor(N × flower intensity) of them.
- **Growing.** From the last flower date, berries grow to full size over 45 days in green #8a9a4e.
- **Ripening.** Colour then blends evenly from green to ripe between two dates, at local noon: European and Columnar 25 July to 25 August, showy 5 August to 5 September, American 10 August to 10 September, oakleaf 20 August to 20 September. These move with the service's spring shift. The later oakleaf date is chosen to follow its later flowers.

| Model | Bunch width | Berry | Berries in a full bunch | Ripe colour |
|---|---|---|---|---|
| Oakleaf | 0.09 | 12 mm | 25 | #c9401f |
| European, Columnar | 0.11 | 9 mm | 80 | #d9501f |
| American | 0.10 | 6 mm | 60 | #c92a1c |
| Showy | 0.11 | 8 mm | 40 | #cf2f1f |

The European count is the low end of the published range. The others are chosen so that larger berries come in smaller numbers.

### How long the berries last

This item owns the fruit from flowering until the following spring. Seasonal-phenology cannot hold it, because its windows must end inside one calendar year.

**Natural fall.** The share s left by weather alone runs in straight lines between these points, each at 00:00 local time. It uses whole local dates plus the fraction of the day, so the hour change in November adds no jump.

| Date | 1 October | 1 December | 1 March | 15 April |
|---|---|---|---|---|
| s | 1.00 | 0.70 | 0.25 | 0 |

The sources say berries last into or through winter but publish no share, so these points are chosen. They do not move with the yearly shift. The crop keeps the year it flowered in, so on 1 January the crop of the year before carries on. At 23:59 on 31 December and 00:00 on 1 January s is 0.545 both times.

Show floor(N × s) bunches before any feeding. Natural fall takes the last bunches in the hash order first. A full tree of 72 at noon on 16 January has s = 0.70 − 0.45 × 46.5/90 = 0.4675, so 33 bunches hang.

**Ageing.** From 1 December to 1 March the ripe colour blends evenly to a wrinkled dark red, #7a2b1d, and the berries shrink to 0.85 of their width.

**Feeding.** Animals and people take berries through the call under Interfaces. A bunch draws full above half its berries, sparse from one berry to half, and as a bare brown stalk at zero. Stalks fall on 15 April.

**When no bird owner is installed.** Something must still empty some trees. A tree whose hash of `visit-` and the crop year is below 0.5 gets one visit. The date is 15 November plus floor(106 × u) days, with u from the hash of `visitday-` and the crop year, which gives 15 November to 28 February. Let h = floor(N × s) at 09:00 that day, the natural count before any eating. The visit removes floor(0.9 × h × t) bunches, last in the order first, where t runs from 0 at 09:00 to 1 at 16:00. After that the tree shows the smaller of the remainder and floor(N × s). Apply the eaten record on top of that result. Keeping it out of h means the same saved data always gives the same tree, in whatever order it is worked out. Half the trees and nine tenths of the fruit are chosen so a street shows full and stripped trees side by side in January.

This pace is realistic. A European tree with 33 full bunches holds 33 × 80 = 2,640 berries. Thirty waxwings eating 900 each a day would clear that in 2,640/27,000 of a day, about 2.3 hours.

## States and edge cases

- **Unclear names.** Twelve Waterloo rows pair the common name oakleaf mountain ash with the Latin name of another tree, nine with Acer campestre and three with Abies. One pairs Sorbus aucuparia with Ironwood. The inventory owner resolves these 13. Until then they keep the generic tree. One more row disagrees only about which Sorbus it is, so it uses the genus rule above.
- **Missing or strange diameters.** Null and zero are missing, and the framework's fallback applies. Of Waterloo's 1,068 rows, 992 have none. A row with no size and no legacy tree becomes 7 m tall with d = 13.976 cm, and a = 0.598.
- **Other statuses.** Stumped, To Be Stumped, To Be Removed and REMOVED rows get no tree here.
- **Dead trees and lost branches.** A tree marked dead has no leaves, flowers or berries. A cut or broken branch takes its shoots, leaves and bunches with it. A cut main branch removes 3 side branches, 6 shoots, 24 clusters and up to 6 bunches. Its berries are no longer available to birds.
- **A date jump, pause or reload.** The date, the tree ID and the saved record of eaten berries and stopped visits decide everything. Jumping from July to January shows the same tree as waiting would, apart from berries that birds would have eaten live. Pausing changes nothing.
- **Going back in time.** If the clock moves earlier, natural fall follows the date. Eaten berries stay eaten for that crop.
- **A bird owner that starts mid-winter.** Fallback visits stop at that moment. Bunches already removed by a visit stay removed, and a visit in progress keeps only what it had taken. To survive a reload this needs a saved value: for each crop year keep 106 visit limits, one per possible visit day, each starting at 1. t can never pass the limit for its day. A claim already held at 09:00 sets that day's limit to 0. A claim taken between 09:00 and 16:00 sets it to the t of that moment. A date jump made under a claim sets every day whose 09:00 it crosses to 0. A limit never rises again.
- **A bird owner that leaves or a closed game.** Releasing the claim lets later visit days run normally. The time while the game is closed counts as unclaimed, so visits on those days happen in full.
- **Two feeders at once.** Requests are handled in order. The second gets only what is left, possibly zero. A repeated request with the same operation ID returns the first answer and takes nothing more.
- **A failed model or profile.** Any error thrown from this feature's `setup` stops every feature and the map, because the feature host rejects startup. So catch each model's own load and registration error inside `setup`, dispose what that model had registered, and report the failed key by name. Its trees then have no matching species and take the framework's inferred fallback, and the other models still work. Do not register a profile whose file failed, since the framework treats a known corrupt asset as not ready. A missing required feature or a rejected phenology table cannot be survived this way and must be found before release. An error thrown from `update` releases this feature and everything that requires it. A late result from a cancelled load is discarded.
- **Contact.** The trunk never moves. The player stops at its circle, slides round it and loses no health. Leaves, shoots and berries do not push the player. Vehicles use the existing tree contact. Walls, glass, closed doors and floors block reach to a bunch, as the framework says.
- **Snow and ice.** winter-trees owns the snow on branches. A berry bunch takes snow from the shared surface state and must not be whitened a second time.
- **Saves.** Eaten berries, the visit limits and each feeder's last request are saved. Trees, dates and natural fall are worked out again. A temporary test tree is not saved, but its eaten record is, under its fixed ID.
- **Residents.** Nobody notices, remembers or talks about these trees. This item adds no perception target, observation, conversation line or gossip.

## Interfaces

Put TypeScript in `src/things/tree-mountain-ash/`, Blender scripts and tests in `tools/things/tree-mountain-ash/`, and exports in `public/assets/things/tree-mountain-ash/`.

Add `thing.ts` there with the ID `tree-mountain-ash` and `requires` of `feature-modules`, `game-clock`, `save-state`, `seasonal-phenology`, `tree-framework` and `city-tree-inventory`. The host gives a feature only the services it lists. The last two are specified but not built, so nothing here can start today. Build on this order:

| This item | Needs first |
|---|---|
| Milestone 1 | tree-framework 1 for shape and collision, 2 for wind, and city-tree-inventory 1 for species keys |
| Milestone 2 | tree-framework 2 for `setSeason` |
| Milestone 3 | tree-framework 2 for `cut` and perch sockets |
| Milestone 4 | tree-framework 3 and city-tree-inventory 2 |

**Uses**

- `tree-framework`: call `registerSpecies(profile)` for `sorbus-thuringiaca`, `sorbus-aucuparia`, `sorbus-americana` and `sorbus-decora`, with `sorbus-x-hybrida` as an alias of the first, `sorbus` as an alias of the second and `fastigiata` as the columnar override of the second. Keep each disposer for cleanup. Use `setSeason` for leaf cover and tint. The framework spec names only `fall-colour`, `spring-bloom-sequence` and `winter-trees` as its season owners, so agree there that a species owner supplies the base layer under those three. Draw flower heads and berries at `sockets(id,'flower')` and `sockets(id,'fruit')`, and leave the framework's own blossom and fruit tracks at 0 so nothing draws twice. This dependency is specified but not built. A missing required feature stops the whole map, so add this item to the feature list only after the framework is installed.
- `city-tree-inventory`: read species keys, diameters and conflict flags. Never stage a city tree here.
- `seasonal-phenology`, which is built: call `register('tree-mountain-ash', records)`, then `plant('tree-mountain-ash/oakleaf', snapshot, condition)` and the other local keys. Update through `subscribe('tree-mountain-ash', fn)`, which refuses a second listener with the same owner name. Registering publishes to every listener at once, so register all five records in one call. `identify` keeps returning its built-in keys, so the profile names its own key directly.
- `save-state`, which is built: declare `version: 1`, an `accepts(data)` guard and a `save()` that returns plain JSON. The host hands the old data back as `ctx.saved`. For each tree and crop year hold one byte per bunch socket for berries taken, as a base64 string. All 1,727 trees fully used need 1,727 × 72 = 124,344 bytes, or 1,727 × 96 = 165,792 characters encoded, plus the IDs, the 106 visit limits and one last request per feeder. The game keeps this in localStorage beside every other feature's save, and how much of that space is in use has not been measured. Delete a crop at the start of 15 April, or at startup if that date has passed.
- **When to save.** `ctx.checkpoint()` writes the whole record at once, so do not call it for every peck. Call it at most once every 5 seconds of real time while there are changes, a chosen limit. The host also saves when it stops and when the page is hidden. A crash can lose the last 5 seconds.
- **When saving fails.** `ctx.checkpoint()` returns nothing and never throws to this feature. Read the result from `save-state` with `snapshot('tree-mountain-ash').status`, or `watch`. Report `pending`, `unavailable`, `conflict` or any other status except `empty`, `durable` and `upgraded`, and keep playing from memory.
- `winter-trees`: its snow, ice and `shake` work unchanged. If it is absent, berries show without snow.

**Offers**

- `mountainAsh(id)` returns the model, inferred flags, N, crop year, s, ripeness and the state of each bunch.
- `feeding(rect, instant)` returns trees with ripe berries, sorted by ID, each with the total left, the socket positions and the framework's perch sockets. Reject a rectangle with nonfinite or reversed edges. This is how the tree attracts birds. The bird items decide which species come, when, and how they move.
- `subscribe(owner, fn)` reports the IDs of changed trees and returns a disposer. Refuse a repeated owner name. Call listeners once per frame after all changes, never inside `takeBerries`, and catch each one's errors, so a slow or failing listener cannot delay or undo a bite.
- `claimFeeding(owner)` tells this item that live birds now eat the crop, and returns a disposer. While it is held, no fallback visits happen. Refuse a second claim until the first is released.
- `takeBerries({owner, sequence, tree, crop, socket, count, instant})` returns the number taken, from 0 to `count`. The owner and sequence together are the operation ID. Each owner numbers its requests upwards from 1. Repeating the latest number returns the saved first answer, also after a reload, and a lower number is rejected. Reject with a `RangeError` a negative, fractional or nonfinite count, an unknown tree or socket, any crop except the one now on the tree, and an instant later than the game clock. A rejected request changes nothing and uses no number. Unripe berries and fallen, cut or empty bunches return 0.
- `fallen(id, from, to)` returns how many bunches fell naturally between two instants. Reject a reversed interval.

**Expected callers.** `songbirds`, `urban-birds`, `wildlife-population-and-habitat` and `squirrels-and-chipmunks` read `feeding` and call `takeBerries`. `hobby-foraging` uses the same call, and owns any prompt, item and advice about eating them. `fallen-branches-and-tree-litter` reads `fallen`. Until it exists, a fallen bunch disappears. `spring-bloom-sequence` and `fall-colour` read dates and can override a channel through the framework. None of these is built yet, so the fallback visits and a test feeder stand in for them.

**Collision.** A tree bound to a legacy row keeps its current circle, unchanged. A new row follows the framework rule, a circle of the largest stem radius at grade with a minimum of 0.085 m.

**Existing callers.** This item edits none of `src/trees.ts`, `src/canopy.ts`, `src/physics.ts` or `src/aerial.ts`. The framework replaces the legacy drawing and keeps its own list of callers. The one edit to existing code is in `src/main.ts`: import `mountainAshQA` from this item's `thing.ts` and add `get mountainAshQA(){return mountainAshQA(city)}` beside `phenologyQA`. Import `registerFinish(id, parent, overrides)` from `src/things/material-library/index.ts` for the leaf, bark and berry finishes, with `vegetation` as the parent. It throws on a repeated ID, so prefix each with `tree-mountain-ash/` and call the returned function on cleanup.

## Coverage

These are standing rows, Existing in Waterloo and ACTIVE in Kitchener.

| Model | Waterloo | Kitchener | Rows with a diameter | Mean d, Waterloo / Kitchener |
|---|---|---|---|---|
| Oakleaf | 926 | 425 | 38 / 424 | 14 / 36 cm |
| European | 79 | 166 | 12 / 161 | 11 / 21 cm |
| Columnar | 9 | 0 | 2 / 0 | 27 cm / none |
| American | 7 | 68 | 5 / 68 | 23 / 18 cm |
| Showy | 14 | 0 | 8 / 0 | 6 cm / none |
| Genus only, European model | 20 | 0 | 11 / 0 | 13 cm / none |
| Held for the inventory owner | 13 | 0 | 0 / 0 | none |
| Total | 1,068 | 659 | 76 / 653 | 13 / 31 cm |

The genus line has 19 rows named only Sorbus and one whose two names disagree within Sorbus. The models cover 1,055 + 659 = 1,714 rows today, and 13 wait.

The wishlist says the trees average 31 cm. That is true of Kitchener, at 30.72 cm over 653 rows. Waterloo's 76 measured trees average 13.32 cm, and the city has no size for the rest. Do not give those trees 31 cm.

In Waterloo 1,040 of the rows are street trees, 21 stand in parks, 6 in cemeteries and 1 at a facility. In Kitchener 491 are on boulevards, 87 on lawns, 73 in parks and 8 elsewhere.

Today's walkable area holds 41 Waterloo rows: 30 oakleaf, 9 genus only, 1 European and 1 American. Most stand on or beside a legacy tree, and the inventory owner decides the matches. It holds no Kitchener rows, columnar trees or showy trees. Until that ground exists, test them on staged records. I converted Kitchener's grid positions with my own formula, checked against two points in the inventory spec, because the project's converter could not load here.

## Art direction

Build every model from one reproducible Blender script. The 12 forms are oakleaf 4, European 3, columnar 1, American 2 and showy 2. With three detail levels each, that is 36 level files.

**Wood**

| Model | Young bark | Mature bark | Shoots and buds |
|---|---|---|---|
| Oakleaf | #8a8073 | #77706a | thick, olive-brown #6f6a4c, pale dots, white woolly buds |
| European, Columnar | #99958c | #827e78 | grey-brown, dark buds 15 mm long with white hairs |
| American | #a19d95 | #87837b | reddish brown #7a5444, small surface scales on the trunk |
| Showy | #9b968d | #827d75 | reddish brown, shiny dark buds |

Blend young to mature between 3 and 45 cm. Bark stays smooth, with short horizontal pores 5–15 mm long. Trunks over 45 cm get shallow cracks near the base. Do not use deep ridges.

**Berries.** Each berry must read as a round, glossy bead with a small dark star at its end, on a branching stalk that droops under the weight. Bunches sit at the outside of the crown. Use roughness 0.35 when ripe and 0.6 when wrinkled, chosen for a waxy skin that dulls. Berries cast shadows. They must read as separate bunches from across a street and never as one red haze.

**Triangle budget** for one tree at full detail: stem 72, main branches 12 × 36 = 432, side branches 36 × 16 = 576, shoots 72 × 6 = 432, clusters 288 × 8 = 2,304, bunches 72 × 24 = 1,728, and foot and roots 200. The total is 5,744, under the framework's 8,192. In winter winter-trees may add 4,320 of snow and ice once the leaves are gone. That makes 72 + 432 + 576 + 432 + 200 + 1,728 + 4,320 = 7,760, still under 8,192. Limit the middle level to 1,800 and the far level to 8, inside the framework's 2,048 and 8. A far tree in January must still show red where the berries are.

| Case | Trees | Triangles per pass at full detail |
|---|---|---|
| Walkable area today | 41 | 235,504 |
| Densest 440 m circle, near Auburn Drive in Waterloo | 151 | 867,344 |
| Every tree the models cover | 1,714 | 9,845,216 |

Double each for one shadow pass. The framework batches by form, level and surface, so with all three levels in view the worst case is 12 forms × 3 levels × 2 surfaces = 72 draws per pass. Draw all flower heads and bunches as one shared batch at the full level and one at the middle level, and build them into the far model. The limit is then 72 + 2 = 74. These are chosen limits. Nothing has been timed for this item.

**Textures.** Use one shared set of three 2,048 maps with 16 cells: four leaf, four bark, one flower, one bare stalk, and full, sparse and wrinkled bunches for both the large oakleaf berry and the smaller berries. That is 4 + 4 + 1 + 1 + 6 = 16. In BC7 or ASTC 4×4 with mips that is 3 × 5.592432 = 16.777296 MB however many trees are drawn. Until compression is proven to work here, count them as uncompressed at 67.108860 MB, as the framework does.

Compare close-up quality with the approved Arts Quad bench, `campus-bench.glb`, as the framework does. There must be no floating bunches, no open joints between stem and branch, and no identical neighbours of the same size and form.

## Milestones

```json
[
  {
    "title": "Five mountain ashes in summer",
    "goal": "Register the oakleaf, European, columnar, American and showy models with their sizes, branches, bark and summer leaves, and show them on Karen Walk, Shakespeare Place and the test field with correct collision."
  },
  {
    "title": "White flowers, autumn colour and berries that hold into winter",
    "goal": "Show each model leafing, flowering, ripening and turning on its own dates, with berries that stay on bare branches past New Year and thin out until the middle of April."
  },
  {
    "title": "Berries that birds and people can eat",
    "goal": "Offer the berries, perches and counts to birds and other feeders, take berries bunch by bunch exactly once, and keep the result across a reload."
  },
  {
    "title": "Every listed mountain ash in both cities at a steady cost",
    "goal": "Match all inventory rows in both cities to the right model, and prove that reduced detail looks identical and that the frame cost stays within budget."
  }
]
```

## Acceptance checks

### Shared setup

Nothing in this section has been run, and none of it can be until the framework and inventory milestones listed under Interfaces are merged. Today only the harness, the clock, seasonal-phenology, the environment pins and the map rows exist. Expected values were worked out from the project's code, map and terrain files.

Use the framework's capture setup: Ralph, headless Chrome, 960 × 540 pixels, seed 17 and no player input unless stated. Set the date and time through the capture case field `when`, for example `2026-07-16T13:00:00-04:00`. Replacing `Date.now` alone does not set the game's clock. `when` accepts only whole minutes, so use the `game-clock` fixture for seconds. Unless a check says otherwise, use that `when`, `sky` Clear, and these fixtures:

- `seasonal-phenology: {march: 0, september: 0}`
- `environment-state: {global: {wind: [0, 0]}}`, in metres a second towards the east and south

Wait for `game`, `fonts`, `terrain`, `pose`, `environment-state/published`, `tree-framework/ready` and this item's new `tree-mountain-ash/ready`. The harness starts with empty storage and fails if the page navigates. Checks with several steps therefore run in a script that uses the harness functions `prime`, `settle`, `boundary` and `draw`, as the framework's `baseline.mjs` does, and calls `walk` between frames. For a reload, such a script calls `walk.things.stop()` and then awaits `walk.things.restart()`. That saves, shuts every feature down and starts them again from storage. Move the clock with `walk.clockQA.pin(instant, sky)`.

Milestone 1 calls `registerCapture('tree-mountain-ash', adapter)` with `prepare`, `ready`, `observe` and `dispose`. It also adds a test control, `walk.mountainAshQA`, available only on this computer's own address with `?qa`. It has `stage({id, x, z, model, d})`, `observe(id)` and `restore()`. `stage` adds one temporary tree with no measured height, so the size table applies. The caller chooses the ID. A staged tree disappears on any reload, so stage it again with the same ID, place and forced values before comparing. Milestone 2 adds `draws(id, {crop, visit, day})`, which forces the three u values. "Full crop" forces u = 1 for the crop, which only this control can do, so y = 1, and forces no visit. Milestone 3 adds `feeder(owner)`, a test caller with no body.

The table's species for rows 507, 617 and 256 come from comparing the city rows with the map by position. The inventory owner has not confirmed them. For these checks give each row its model, and no diameter, through the row and profile overrides of the framework's own fixture.

Leaves and berries are too small to judge in the player and wide views. A 56° lens at 540 pixels shows about 508 pixels per metre at 1 m. The player camera trails 4.85 m behind, so a tree 10 m from the player gets about 34 pixels per metre, a leaf about 4 pixels and a bunch about 3. The wide camera at Row gets about 13. Use a third fixed camera, Near, for detail. It stands about 1 m outside the crown:

| Near camera | Position | Yaw and pitch |
|---|---|---|
| Row 617 | (−322.81, 9.18, 1277.86) | 3.1416, 0 |
| Row 507 | (−328.22, 9.14, 1271.17) | 3.1416, 0 |
| Shakespeare | (−575.35, 21.72, 408.45) | 3.1416, 0 |
| Field, tree staged alone at x = −707 | (−707, 19.06, −610 + crown radius + 1) | 0, 0 |

There a 0.016 m leaflet is about 8 pixels wide and a 12 mm berry about 6. In the next table "up" is a negative pitch in the case file and "down" a positive one. Yaw 0 looks north and a positive yaw turns west.

| Place | Trees | Player feet, yaw and pitch | Wide camera, yaw and pitch |
|---|---|---|---|
| Row | oakleaf rows 507 (−328.22, 1273.17) and 617 (−322.81, 1279.86), both H 5.11 m | (−318.5, 5.665, 1270.9), 2.246, up 0.15 | (−300, 28.08, 1256), 2.246, down 0.55 |
| Shakespeare | European row 256 (−575.35, 412.85), H 12.62 m | (−575.35, 16.312, 398.85), 3.1416, up 0.25 | (−575.35, 34.32, 388), 3.1416, down 0.35 |
| Field | staged trees at z = −610 on open grass, ground 15.66 at x = −707 | (−707, 15.610, −600), 0, up 0.15 | (−707, 33.69, −584), 0, down 0.45 |

At Row the player stands on the road and both trees are 9.9 to 10.0 m away. No mapped building crosses the player's line to any tree in the table.

### Checks

1. **Milestone 1, player and wide views, Karen Walk.** At Row expect two oakleaf trees with d = 8.283 cm, a height of 5.11 m, a crown radius of 1.028 m and a crown base of 1.652 m, each within 0.01 m. Each has 288 clusters and at most 5,744 triangles. In the Near view of each row the leaves must read as lobed oak-like blades with two small leaflets at the base. In the player and wide views the two crowns must be egg-shaped and not identical. Repeat with the wind fixture at [10, 0], a 10 m/s wind from the west, and look in the Near and player views for the silver undersides. This step needs the framework's milestone 2.

2. **Milestone 1, player and wide views, European tree.** At Shakespeare expect the European model with d = (12.62 − 2.36)/0.332 = 30.904 cm, a crown radius of 3.354 m and a base of 1.889 × 12.62/9.386 = 2.539 m, each within 0.01 m. In the Near view the leaves have 13 separate leaflets. In the player view sky shows through the crown.

3. **Milestone 1, player and wide views, five models.** At Field stage oakleaf, European, columnar, American and showy trees with d = 25 at x = −721, −714, −707, −700 and −693 for the wide view. Then stage each alone at x = −707 for the player and Near views. Expect heights of 7.6, 8.5, 8.0, 7.0 and 6.8 m and radii of 2.2, 3.0, 1.3, 2.6 and 2.4 m within 0.01 m. A viewer who has not seen the labels must match all five pairs of pictures to the leaf and outline descriptions.

4. **Milestone 1, edge case, collision.** At Row keep the legacy circle of row 617, 0.326 × 5.11 × 0.1 × 0.669 = 0.11145 m. With that circle alone enabled, move a probe of 0.05 m radius in from the east. At 0.16045 m from the stem it touches, and at 0.16245 m it is clear, 0.001 m each side of 0.16145. Then restore the other circles, start the player 1.5 m north of the trunk at (−322.81, 1278.36) with yaw 3.1416, and hold KeyW from tick 0 to tick 180, which is 3 s. The usual Row position is 9.9 m away, too far to be sure of contact in that time. The player stops, the tree does not move and health is unchanged.

5. **Milestone 1, edge case, names and sizes.** Submit these on detached records. The two oakleaf Latin names both give the oakleaf model. The cultivar `fastigiata` of `sorbus-aucuparia` gives the columnar model. `sorbus` gives the European model marked inferred. A row with Acer campestre and oakleaf mountain ash gives the generic tree. Null and zero diameters give 13.976 cm with 7 m height, 2 cm gives the 3 cm column, 95 cm gives the 90 cm column, and −1 is refused. After registration, seasonal-phenology's `identify` returns the same answer as before for all seven of its mountain ash keys.

6. **Milestone 2, player and wide views, flowers.** At Field on 28 May 2026 at 13:00, stage the models with d = 25 and a full crop, so N = 72. I obtained the cover and flower values by running the project's curve code on the date table.

   | Model | Clusters | Flower intensity | Flower heads |
   |---|---|---|---|
   | Oakleaf | 249 | 0.4226 | 30 |
   | European | 288 | 0.1198 | 8 |
   | American | 258 | 0.3802 | 27 |
   | Showy | 273 | 0.8631 | 62 |

   Tolerance is 0.001 on values and none on counts. In the Near view the heads must read as flat white plates. An oakleaf with d = 5 has no flowers. With d = 20 and u = 0 for the crop, N is floor(72 × 0.6) = 43.

7. **Milestone 2, player view, growing and ripening.** At Field with d = 25 and a full crop, read size on 16 July at 13:00. The American crop is at (36.0417/45) = 0.801 of full size, the showy crop at 40.0417/45 = 0.890, and the other two at 1. All are green. On 25 August at 13:00 ripeness is 1 for European, 20.0417/31 = 0.647 for showy, 15.0417/31 = 0.485 for American and 5.0417/31 = 0.163 for oakleaf, within 0.001. All have 72 bunches. Judge the colours in the Near view.

8. **Milestone 2, player and wide views, autumn.** At Field with d = 25 and a full crop, on 16 October at 13:00 s = 1 − 0.3 × 15.5417/61 = 0.9236, so 66 bunches hang on every model. Expect 288 clusters on oakleaf, 208 on European, 143 on American and 172 on showy. On 8 November at 13:00 the oakleaf keeps 74 gold or orange clusters, the others are bare, and 58 bunches hang, since s = 1 − 0.3 × 38.5417/61 = 0.8105.

9. **Milestone 2, player and wide views, berries on bare wood.** At Row on 16 January 2026 at 12:00, sky Overcast, give both trees a full crop. Here a = (8.283 − 5)/15 = 0.2189 and N = floor(15.76) = 15. With s = 0.4675 each tree shows floor(7.0125) = 7 bunches and no leaves. Then force a visit on row 617 only, with a day value of 0.533, which is 15 November + 56 days = 10 January. At 09:00 that day s is 0.4981 and h = floor(7.472) = 7, and floor(6.3) = 6 are taken, so 1 bunch is left on 16 January. The difference between the neighbours must be plain in the two Near views, and red must still show on row 507 in the player view, where a bunch is about 3 pixels wide. In the wide view a bunch is only about 1 pixel wide, so do not judge it by eye. Capture that view again with the bunches of row 507 hidden. At least one pixel inside its crown must differ.

10. **Milestone 2, edge case, dates.** At Field use an oakleaf with d = 25 and a full crop. For the first time below use the fixture `game-clock: {date: "2025-12-31", minute: 1439, second: 59}`. At 23:59:59 on 31 December 2025 and 00:00 on 1 January 2026 expect 39 bunches both times, all from the 2025 crop. Expect 33 at 12:00 on 16 January, 18 at 00:00 on 1 March, 12 at 13:00 on 15 March and 0 at 00:00 on 15 April. Force a visit on 10 January. Expect 35 bunches at 09:00, 35 − floor(15.75) = 20 at 12:30, and 35 − 31 = 4 at 16:00 and on 16 January. Pin the clock to 16 July 2025, then straight to 16 January 2026, and compare with a separate run started at that date with the same tree ID and forced values. Counts and pictures must be identical. Mark the tree dead and expect no bunches.

11. **Milestone 3, player and wide views, feeding.** At Field on 16 January 2026 at 12:00, stage a European tree with d = 25 and a full crop. `feeding` over a 20 m square round it returns one tree with 33 × 80 = 2,640 berries and its perch sockets. Hold `claimFeeding`, then let the feeder take 40 berries from the first bunch and expect a return of 40 and a sparse bunch. Take 100 more and expect 40 and a bare stalk. Repeat the last request with the same owner and sequence and expect 40 again with the total still 2,560. Empty the next 16 bunches and expect 1,280 berries left. The Near view must show full bunches and stalks side by side, and the player view must show less red than before feeding.

12. **Milestone 3, edge case, limits and saves.** Continue from check 11. Requests for −1, 1.5 and NaN berries, for an unknown socket, and for the 2024 crop are rejected and change nothing. Two feeders with different owner names asking for 50 each from one full bunch of 80 get 50 and 30, which leaves 1,200 berries. Reload with `walk.things`, stage the same tree again with the same ID, and expect the same bunches and 1,200 berries. Repeat the second feeder's request and expect 30 again.

    For storage failure, make the page's `Storage.prototype.setItem` throw and take one more berry. After the next save expect the status `pending`, a report from this item, and 1,199 berries in the running game. Put `setItem` back.

    For the claim, use fresh runs with a visit forced on 20 January, a day value of 0.627, since floor(106 × 0.627) = 66 days after 15 November. Hold the claim from 19 January, pin the clock to 21 January and expect no visit. Reload, stage again and expect no visit still. In another run release the claim at 08:00 on 20 January and expect the full visit on 21 January. In a third, first claim at 12:30 on 20 January and expect t to stay at 0.5.

    Pin the clock to 15 April and expect the 2025 record to be gone from the next save. In a fresh run on 16 January, cut a main branch through the framework's test control and expect its bunches to leave `feeding` in the same update.

13. **Milestone 4, coverage.** Run the matching offline over both pinned inventory releases. In the order of the Coverage table expect 926, 79, 9, 7, 14, 20 and 13 in Waterloo and 425, 166, 0, 68, 0, 0 and 0 in Kitchener. The sums are 1,068 and 659. The 13 held rows must not get a mountain ash unless the inventory has resolved them. Stage one record of each Kitchener model at Field and compare its size with the table. If a newer city release is pinned, explain every difference by ID.

14. **Milestone 4, player and wide views, full against reduced detail.** At Row, Shakespeare and Field on 16 July, 16 October and 16 January, capture the same frozen frame at full and automatic detail before the HUD is drawn. Cover all 12 forms by staging them at Field. The limit is 1 of 255 in each colour channel at every pixel, with identical leaf, berry, shadow and sky coverage. Record the map flight from Row to Field and compare each frame in the same way. The run fails if the reduced levels were never used.

15. **Milestone 4, performance.** Nothing has been timed for this item, so first record this scene with the framework and without this item, and keep the numbers. Two framework runs of one unchanged view gave 8.1 and 6.2 ms, a spread wider than the allowance below, so only compare runs made side by side. At Row, player view, on 16 July and again on 16 January, time 30 settled frames after 5 warm ones, as the framework's probe does. Alternate three runs without this item and three with it on the same build. Take the middle median and the middle 95th percentile. Neither may rise by more than 10%, the framework's own allowance. Repeat with the densest real case in a separate test scene that this milestone builds: flat ground at height 0, the 151 records at their real spacing, the same renderer, lens and light, and a camera 1.7 m above the edge of the circle looking at its centre. For the run without this item, draw the same 151 trees with the framework's fallback. Expect at most 74 draws per pass from this item, at most 16.777296 MB of new textures, or 67.108860 MB if they are not compressed, and no WebGL errors. Any stricter project budget applies.

## Out of scope

- City rows, name conflicts and positions belong to city-tree-inventory.
- Bird bodies, flocks, calls and choices belong to songbirds, urban-birds and wildlife-population-and-habitat.
- Picking, eating and recipes belong to hobby-foraging and the food items.
- Fallen berries, stains and droppings belong to fallen-branches-and-tree-litter and vehicle-paint-dirt-and-salt.
- Snow, ice glaze, storm damage, pruning, climbing and stumps belong to their own items.
- Fire blight and other disease are not drawn. Waterloo gives fire blight as the reason for 14 removals, but no standing row records it.
- Saplings with stakes and watering bags belong to young-planted-trees.
- True ash trees are a different genus and belong to their own species item.
