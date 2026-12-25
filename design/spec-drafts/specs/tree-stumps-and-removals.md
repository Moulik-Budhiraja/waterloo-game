# Stumps, removal scars and empty tree spots

## Summary

Waterloo and Kitchener have cut down tens of thousands of city trees, and the ground keeps the evidence for a while. A low stump waits for the grinder, fresh sawdust circles the place where one was ground out, and a square of new sod or a thin green ring marks an older loss. Trees that are next to go carry red paint dots. This item draws each of those signs at its recorded position, from the record's own species, diameter and date. Neither city publishes the day a stump was ground, so that date is inferred by a fixed rule and labelled as inferred. Most old losses have healed or been replanted, and those places show only a gap in the row or a younger tree.

## References

All sources were read on 24 December 2026. A line says so when only a search summary was read.

**City records**

- [City of Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. Take the ID, position, species, status, diameter, removal date, removal reason and location type.
- [City of Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. Take the removed rows with their status date, diameter and location type. Many status dates are office edits, so the rules below filter them.

**How the cities work**

- [Waterloo, Get help with a city tree](https://www.waterloo.ca/home-and-property/trees-weeds-and-yards/get-help-with-a-city-tree/), undated. A tree that must go is marked with red paint and recorded in the inventory. The stump is removed later and the site is prepared for a new tree.
- [Waterloo news, 4 June 2020](https://www.waterloo.ca/news/posts/covid-19-impacts-to-parks-and-forestry-services-this-summer/). One crew leaves the stump and another returns for it, typically within 12 months.
- [Kitchener, Tree planting and maintenance](https://www.kitchener.ca/water-and-environment/trees-and-natural-areas/tree-planting-and-maintenance/), undated. Stump removal typically happens 12 months after the tree is removed, and the goal is to replant within two years. Crews mark trees in advance, but the page gives no colour.
- [CBC on Waterloo ash trees](https://www.cbc.ca/news/canada/kitchener-waterloo/waterloo-wards-1-and-4-most-at-risk-from-emerald-ash-borer-1.3052351), search summary only. Trees to be removed carry red dots. Take two dots.

**What a ground-out stump looks like**

- [Burlington Standard Specifications, February 2022](https://www.burlington.ca/en/building-and-renovating/resources/Standard-Specifications-By-Year/City-of-Burlington-Standard-Specifications---2022.pdf), search summary only. The ground area is at least 75 by 75 cm, flares and surface roots go too, and soil and turf follow. Take the smallest scar size.
- [Lawnsguide, stump grinding before and after](https://lawnsguide.com/tree-care/stump-grinding-before-after-costs-lawn-recovery), 25 August 2026. Chips swell, the mound stands 2 to 3 inches above grade and the ground settles over 6 to 12 months. Take the mound height and the length of settling.
- [Stump Sniper, stump grinding cleanup](https://stumpsniper.com/stump-grinding-cleanup/), undated. Sawdust scatters through the grass around the hole. Take the ragged sawdust ring.

**Local evidence**

- Waterloo's spring 2026 aerial, layer 44 of the Public Imagery Archive on [gis.waterloo.ca](https://gis.waterloo.ca/), 0.10 m per pixel. Still crops were viewed. Two stumps cut in September 2025, `w-10305357` and `w-10305405`, each show as a small pale spot in the grass. At `w-10305523`, a sugar maple marked for removal, bare upright stems still stand at the recorded point with cut wood around the foot. Leafless crowns also stand near `w-10304742` and `w-10304790`, but the crop does not match either trunk to its record.

**Project references**

- [Ash](tree-ash-survivors-and-snags.md) sets the shape and collision of a stump, and supplies the art for ash stumps.
- [Tree framework](tree-framework.md), [City tree inventory](city-tree-inventory.md) and [Seasonal phenology](seasonal-phenology.md) supply the trees, the records and the growing season.

## Player experience

**Good.** You walk through Waterloo Park and pass two low maple stumps in the grass, one shin-high and one ankle-high, both wide enough to show their rings. On Shakespeare Drive in September four neighbouring lawns each have a tan circle of chips, ragged at the edge, where Norway maples stood until August. A month later one circle is a neat square of brighter sod with visible seams and the others are dark soil. By the next summer you notice them only as greener rings. Near the creek an old maple has two red dots at chest height, and you know what is coming.

**Bad.** Every lost tree has an identical stump, or thousands of clean brown discs dot the lawns forever. Sawdust lies in a perfect circle over a sidewalk. A stump sits underneath a healthy young tree. Paint dots float off the bark. Grass blades poke through a fresh mound, or stumps vanish overnight because the clock moved on.

## Behaviour and numbers

### What each record shows

Counts come from the two services as read on 24 December 2026.

| Record | Rows | In today's world | Shown as |
|---|---|---|---|
| Waterloo To Be Stumped | 649 | 58 | A stump. 122 are ash and use the ash item's art |
| Waterloo Stump | 10 | 0 | A stump, all in a cemetery and undated |
| Waterloo Stumped | 11,764 | 771 | A ground-out scar that heals, then an empty spot |
| Waterloo To Be Removed | 366 | 22 | A standing tree with paint, once an observation confirms it |
| Waterloo Peg | 15 | 2 | Nothing from this item. The status is not explained, so report it. An old map tree beside the point stays |
| Kitchener REMOVED | 18,194 | 0 | A scar, an inferred stump or an empty spot |

"In today's world" uses `insideWorld` in `src/geo.ts`.

**The hash.** Join `stumps`, a purpose and the record ID with null bytes. Take 32-bit FNV-1a of the UTF-8 bytes, with basis 0x811c9dc5 and prime 0x01000193. Then finish it modulo 2^32: `v ^= v>>>16; v *= 0x85ebca6b; v ^= v>>>13; v *= 0xc2b2ae35; v ^= v>>>16`. This is the finaliser in the fall-colour spec, which has no code yet, so `rules.ts` holds its own copy. Divide by 4294967296. The result is at least 0 and below 1. The same record always gives the same result.

**Diameter d.** Use the recorded value when it is above 0 and at most 250 cm. Otherwise interpolate the hash of `diameter` between these quantiles of the 9,020 measured Stumped rows. Values above 0.99 give 80 cm.

| Hash | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 0.99 |
|---|---|---|---|---|---|---|---|---|---|
| d in cm | 1 | 5 | 5 | 10 | 20 | 34 | 46 | 57 | 80 |

Six removed Kitchener rows are above 250 cm, and one says 5,556 cm. They get a drawn diameter and an entry in the review report. Mark every drawn diameter as inferred.

### Stumps

There are 537 stumps that are not ash, and 48 of them are in today's world.

- **Height h** = 0.10 + 0.20 × hash of `stump-height`, in metres. This is the ash rule, so mixed stumps match.
- **Radius** at height y = d/200 × (1 + 0.3 × (1 − y/1.3)²). At grade it is 1.3 × d/200, the tree framework's root flare. The cut face uses y = h.
- **Face.** Flat within 10 mm and tilted by at most 4 degrees, with a torn hinge strip 20 mm wide. Rings number floor(d × 5/6). All are ash item values.
- **Depth.** The mesh runs to 0.065 m below grade, like the framework's trunk, so a slope never shows a gap.
- **Ageing.** Fresh wood fades to #9a958a over 24 months. An undated stump counts as 12 months old. If the game date is before the cut date, age is 0 and the stump still shows, because the record describes the present city.
- **Sprouts.** Only linden and basswood sprout here, using the shoots in [Linden and basswood](tree-linden-and-basswood.md) when that item is built. Until then they have none. There are 49 such stumps, too few to justify separate art.
- **Sawdust.** A new cut leaves a sawdust ring from the stump out to the cut radius + 0.8 + 0.4 × hash of `sawdust` metres. Coverage is 0.8 × (1 − age/90) and reaches 0 at 90 days. These sizes are chosen: saw dust lands within about a metre of the bar, and one season of rain and mowing clears it. Undated stumps have none.

A stump stays until someone removes it. Time alone never grinds one, because the record says that the work has not happened.

### When a stump was ground

Work in whole days from midnight UTC.

- **Waterloo Stumped.** Grind day = removal day + floor(hash of `grind` × min(365, snapshot day − removal day)). The snapshot day is 16 September 2026. The limit of 365 days follows Waterloo's own statement, and the snapshot is a limit because the record already says the work is finished.
- **Undated Waterloo rows.** 1,796 rows have no date and 101 are dated 1899 or 1999, which are placeholders. All 1,897 count as healed. The other 9,867 get a grind day.
- **Kitchener batches.** A UTC day with 50 or more REMOVED rows is an office edit and not a day of felling. Fifty is chosen as far more trees than crews fell in a day. There are 49 such days covering 8,096 rows. These and 4 undated rows count as healed.
- **Kitchener, the other 10,094 rows.** Grind day = status day + 300 + floor(130 × hash of `wait`). That is 300 to 429 days, chosen to centre on the city's 12 months. If the grind day is later than the Kitchener snapshot of 9 December 2026, the stump is still there. That gives 108 rows. Drop the 54 with a live tree within 3 m, since a replanted site has no stump. The other 54 show an inferred stump, 2 of them ash. The remaining 9,986 get a scar.

These choices are fixed at the snapshot. Moving the game clock never turns an inferred stump into a scar.

### Scars

The ground radius is R = max(0.375, 1.3 × d/200 + 0.15) metres. The minimum is half of Burlington's 75 cm. The extra 0.15 m is chosen to cover the roots that the grinder follows. The smallest scar is 0.75 m across. The largest accepted diameter among the removed rows is 240 cm, which gives R = 1.71 m.

Let a be the days since grinding, never below 0. The **dressing day** is the first day at least 21 days after grinding that falls from 1 May to 15 October. These are chosen: crews tidy up within about three weeks, but sod and seed need the growing season. A stump ground in November stays as chips until May. Let b be the days since dressing.

| Stage | When | Look |
|---|---|---|
| `fresh` | Before dressing, a below 21 | Mound of pale chips with a sawdust ring |
| `settled` | Before dressing, a of 21 or more, and pits until 730 | Lower, greyer mound with no ring |
| `sod-new` | Sod, b below 21 | Bright square of sod with seams |
| `seedling` | Seed, b below 42 | Dark soil, then thin new grass |
| `chips` | Chips left in place, b of 0 or more | Thinning chips with grass growing through |
| `greener` | After `sod-new` or `seedling` | Flat turf with a faint greener patch |
| `healed` | a of 730 or more, or undated | No mark |

- **Mound.** Height is 0.06 × (1 − 0.5 × min(1, a/180)) m at the centre and falls smoothly to 0 at R + 0.10 m. The 0.06 m is the middle of the published 2 to 3 inches, and 180 days is the start of the published settling time. Colour moves from #d8bd8c to #8f7a5f over the same 180 days.
- **Sawdust ring.** From the mound edge out another 1.0 m, with coverage 0.8 × (1 − a/21) at the inner edge and 0 at the outer edge. The outline varies by ±20 percent so it never looks like a compass circle. All chosen to match scattered sawdust.
- **Finish.** On streets, lawns, cemeteries, medians and facilities use sod when the hash of `finish` is below 0.35 and seed otherwise. In parks, golf courses, natural areas and unmaintained places leave chips when it is below 0.50 and use seed otherwise. The shares are chosen, because neither city publishes them. Sod suits a visible boulevard and chips suit a park edge.
- **Sod.** The patch is a square with side 2R + 0.20 m, rounded up to whole strips 0.41 m wide, lined up with the nearest street. The strip width is chosen from the common 16 inch roll. Seams are 8 mm wide and their strength is 1 − b/21. This matches the 21 days in [Boulevards and verges](boulevards-and-verges.md).
- **Seed.** Soil is #5b4636. Grass cover is 0 for ten days and then (b − 10)/32 up to 1. Chosen from the usual 10 to 21 days for lawn seed to come up.
- **Chips.** Coverage falls evenly from 1 on the dressing day to 0 when a = 730.
- **Greener patch.** The tint strength is 0.25 × (1 − a/730), multiplied by the field `V` that seasonal phenology's `ground('turf', ...)` returns. `V` is 0 when turf is inactive, so the patch then disappears. Drought does not lower `V`. It is in the separate fields `S` and `dry`, and the lawn's own colour shows it. The 730 days is chosen as twice the longest published settling time.
- **Hard places.** 385 removed Kitchener rows are in hardscape or raised planters. Show an open soil pit of radius R, clipped to the mapped opening, until a = 730 or until planting. After that the mapped paving shows. A pit is never dressed, so its stage stays `fresh` and then `settled` until it is `healed` at 730 days. It has no mound and no sawdust ring. On 24 December 2026, 304 of the 385 are not replaced: 4 are `settled` and 300 are `healed`. Tree grates belong to tree-grates-and-guards.

Clip every scar to mapped soft ground. Sawdust may cross a curb or sidewalk by at most 0.30 m and lasts 2 days there, a chosen allowance for sweeping.

**Replaced sites.** If any standing tree has its stem within min(3, R + 0.5) m, draw no scar. The young tree owns its own mulch. This hides 7,470 Waterloo and 5,595 Kitchener rows. Include old map trees that have not been retired. Today 239 of them stand exactly on a Stumped point.

The remaining rows fall into these stages at 12:00 Toronto time.

| Stage | Waterloo 16 July 2026 | Waterloo 24 December 2026 | Kitchener 24 December 2026 |
|---|---|---|---|
| `fresh` | 626 | 0 | 4 |
| `settled` | 0 | 0 | 28 |
| `sod-new` | 15 | 0 | 0 |
| `seedling` | 73 | 0 | 0 |
| `chips` | 120 | 169 | 19 |
| `greener` | 490 | 1,022 | 140 |
| `healed` | 2,970 | 3,103 | 12,339 |
| Total | 4,294 | 4,294 | 12,530 |

Kitchener's total also leaves out 69 of its 108 recent rows. The other 39 of those are already among the 5,595 replaced sites: 18,194 − 5,595 − 69 = 12,530. July shows many fresh scars because trees cut later in 2026 count as age 0 before their own date.

### Paint marks

A tree marked To Be Removed has two round red dots, #b3261e, at 1.40 m above its root. One faces the nearest point on a mapped way and the other faces the opposite way, so a crew finds it from either side. `plan.data.streets` also holds streams, fences, rail, hedges, aisles, driveways and walls. Accept only the types `road`, `foot`, `service`, `bike` and `steps`. The dot is 0.10 m across, or 0.6 × the stem diameter when that is smaller. Height, size and shade are chosen for a quick spray at chest height. The edge is soft over 10 mm, two or three short runs hang 20 to 60 mm below it, and the paint follows the bark ridges. It fades by 30 percent over 24 months.

The city inventory keeps these 366 trees out of the live set until a dated observation shows that they stand. This item supplies the review as a static ledger file that the inventory's compile step reads. It is not a runtime call, because the inventory cannot depend on this item while this item depends on the inventory.

1. For each row cut a 20 m square from the newest public aerial.
2. A reviewer records `standing`, `gone` or `unclear`, with the image date, a note and the crop's hash.
3. `standing` becomes the dated observation that lets the inventory stage the tree. Then paint it.
4. `gone` with no newer evidence shows an undated stump, because the record says the work is not complete.
5. `unclear` shows nothing and stays on the list.

Seven rows already have a removal date. Treat these as `gone` with that date. Sixty-six rows are ash, and the ash item decides their condition. Never infer that a tree stands from its status alone. Kitchener publishes no pending status, so no Kitchener tree is painted by default.

### Work done during the game

Other items move a site forward through one service call. The order is `mark`, `cut`, `grind`, `dress`, `plant`. A step may be skipped forward and never backward. `cut` makes a fresh stump with that day's sawdust. `grind` removes the stump and starts a = 0. `dress` starts b = 0 and may name the finish. `plant` clears the site for the new tree. In this item nothing starts these steps by itself, and no caller exists yet, so until one is built only QA can call `work`.

## States and edge cases

**Ownership of a point.** Several old records can share one position. Show only the newest unfinished sign, in the order stump, then youngest scar, then larger d, then smaller ID. Report the rest as covered. Two overlapping scars from different points draw once, with the younger on top.

**Stump beside a live tree.** Two stumps have a live tree within 0.6 m, at 0.16 and 0.27 m. Keep a stump when the distance is at least the cut radius + the live stem radius + 0.05 m. Both pass. Otherwise hide the stump and report it.

**Collision.** Each stump has one fixed cylinder with its cut-face radius and height. `Bounds` in `src/physics.ts` has `circle` but no way to remove one. Put each page's stumps in a private `Bounds`, merge it into `phys.outdoor`, and keep the function that takes it out again. `walls` in `src/things/world-streaming/local.ts` already does this but is not exported, so export it or repeat it. Like the old trunks, start the circle 1 m below the ground and add 1 m to its height. The framework spec gives new trunks their widest exposed radius, which is larger than the cut face. Ask it to take a radius and height for kind `stump`. Until it does, it must add no stump collider and this item adds its own.

`Physics.move` tests barriers 0.14 m above the player's feet, so on level ground a lower stump does not stop anyone and a taller one blocks like a trunk. Nobody can stand on a stump. 105 of the 537 are under 0.14 m tall. Do not change the character controller. The player's car in `src/driving.ts` tests 0.16 m above its ground: a taller stump makes it slide or bounce back slowly and a lower one passes under it. Traffic in `src/traffic.ts` tests at 0.18 m. Loose bodies in `physics-and-ragdoll` read `phys.outdoor` live, so they hit a stump of any height, and stop hitting it once its circle is taken out. No stump moves or takes damage. Mounds, sod and sawdust have no collision, and feet stay on the terrain. A mound is at most 0.06 m high, so shoes sink into the chips by at most that much.

**Cutting while someone is near.** The trunk collider leaves and the stump collider arrives in the same frame. A cut face is no wider than the trunk's root flare, so a normal cut does not reach a player who was outside the trunk. A stump can still arrive on top of the player when a page loads, a tree with a thin old collider is cut, or QA places one. Then hold the cylinder back until the player's centre is farther away than its radius + 0.30 m, the player's radius, and report it as `waiting`.

**A failed step.** Prepare the new mesh, turf and collider first and then publish them together. For a cut, one `stageTree` call names the old tree in `replaces`, and its single `publish` swaps the tree and the stump. Never remove the tree in one publication and add the stump in another. If any part fails, call the turf ticket's `cancel`, keep the old state, reject the promise and save nothing. A call with an old revision, an unknown step or a backward step rejects with a `RangeError` and changes nothing. If the page unloads during preparation, drop the late result.

**Time jumps.** Every look is computed from the date. A jump, sleep or reload shows the correct stage in one frame. Take date changes from the phenology subscription, because `update` does not run while the game is paused. `subscribe` makes no first call, so read `current()` first. A step done during the game keeps its game date. If the clock moves before it, age is 0.

**Weather and season.** Snow, frost and wetness come from `surface-weather-layer`, which finds visible meshes in the scene and patches Lambert, Phong and Standard materials. Use one of these types, because it does not cover a custom shader material. The material library only stores weather values. Snow settles on the stump face and hides scars. Rain darkens chips. Mowing owners skip `fresh`, `settled`, `sod-new` and `seedling` patches.

**Terrain.** Scars drape over the terrain. Where the slope exceeds 30 degrees or the point is wet, inside a building or under a mapped deck, draw nothing and report it.

**Loading failure.** An error in `setup`, or a missing ID in `requires`, stops every feature. Start all loads together, catch each error and give the group 15 seconds, a chosen limit, with `AbortSignal.any([ctx.signal, AbortSignal.timeout(15000)])`. If the stump mesh fails, use a plain cylinder with the same size and collider. If scar textures fail, use flat colours. If paint fails, leave the tree unpainted. Report each failure once with `console.error` and try again on the next page load. An abort is a stop and not a failure.

**Stop and restart.** Register each disposer with `ctx.onCleanup`, including the one from `registerFinish`, because a second registration throws "Duplicate finish". `walk.things.stop()` and `walk.things.restart()` act on every feature together. After a stop no mesh, collider or turf patch from this item remains. A restart brings back one of each.

**Saving.** Save only the steps done during the game: record ID, step, game instant and finish. Use the feature's `save`, `version: 1` and `accepts`. The storage key is `waterloo.thing.1.tree-stumps-and-removals`. Call `ctx.checkpoint()` after each publication. It returns nothing and does not report a failed write, so then read `snapshot('tree-stumps-and-removals').status` from save state. If the status is not `durable` or `pending`, the step stays visible for this session, and `work` resolves with `saved: false` and the status. Keep at most 1,000 sites, a chosen cap that stays near 100 KB. When full, drop the oldest healed site first. If none is healed, reject the new step with a clear reason. A later city release wins over a saved step only when its own date is newer. A saved ID that no longer exists stays in the save and draws nothing.

**Corrupt saved data.** `accepts` returns false, the save service protects the old bytes and this item starts from the city records. While the bytes are protected, writes are skipped without an error. New steps still work, but report `saved: false` and are gone after a reload.

## Interfaces

Put TypeScript in `src/things/tree-stumps-and-removals/`: `rules.ts` for hashes, dates and stages, `stump.ts`, `scar.ts`, `paint.ts`, `index.ts` for the service and `thing.ts` for the entry. Put the Blender recipe, census, review tool and ledger in `tools/things/tree-stumps-and-removals/`. Put exports in `public/assets/things/tree-stumps-and-removals/`. Builds run on Ralph.

### What this item needs

Built today: `feature-modules`, `game-clock`, `seasonal-phenology`, `ground-surfaces`, `material-library`, `save-state`, `world-streaming`, `surface-weather-layer`, `level-of-detail`, `performance-budget` and `capture-harness`. Not built: the tree framework, city tree inventory, ash, linden, lawn grass, fall colour and boulevards items.

`requires` lists every feature read with `ctx.get`: `game-clock`, `seasonal-phenology`, `save-state`, `material-library`, `world-streaming`, `level-of-detail`, `tree-framework` and `city-tree-inventory`. One missing ID stops every feature, so do not install this item before the last two exist. Add ash, linden and lawn grass only when they are installed, with the `catalogue()` getter pattern in `src/things/seasonal-phenology/thing.ts`. Those items must not require this one.

- **City tree inventory.** Read `sites(rect, signal)` for history and `standing(rect, signal)` for replacements, and release both handles with the page. Use its IDs, `w-<ASSET_ID>` and `k-<GLOBALID_1>` in lowercase. Its spec does not yet read this item's review ledger. Ask it to read the static file in its compile step as dated observations. It pins one release per session and saves nothing, so a runtime review never goes through it.
- **Tree framework.** Stage each stump with `stageTree` as an explicit successor record, `<tree ID>#stump`, kind `stump`, with the old tree's ID in `replaces`, d, height and date. One `publish` then swaps both. Use `updateTree` only to remove a tree that leaves no stump. Read `sockets(id, 'bark')` to place paint, and `within` to find a standing tree. If the bark socket is missing, project the dot onto the trunk mesh.
- **Ash.** Call `stumpArt(record, signal)` for all 122 Waterloo ash stumps and the 2 inferred Kitchener ones. The ash item then stages none. That call arrives in ash milestone 4. Until it does, draw ash stumps with this item's own mesh and report `art: 'plain'`.
- **Seasonal phenology.** Read `current()`, then `subscribe(owner, fn)` once with this item's ID, because a second use of the same owner is rejected. Read field `V` from `ground`.
- **Lawn grass system.** Publish each scar as a patch through `stageTurf(owner, revision, patches)`, with coverage, tint, bare fraction and cut ceiling. It returns `commit` and `cancel`, and rejects an old or repeated revision. Each patch also needs a stable ID, support, level, rings, priority evidence, profile, source, and a date or the label `inferred`. That item is not built. Until it is, add one `scarGround(x, z)` test to `lawnAt` in `src/grass.ts`, beside `onWorn`, so blades do not grow through a mound, and draw the patch as a draped mesh. `meadow.update` rebuilds blades only when the player enters another 3 m cell or `terrain.surfaces.revision` changes. Add a scar revision to that comparison, or a new mound keeps its old blades until the player moves. Stumps need no such test: `lawnAt` already keeps blades 0.17 m clear of anything in `phys.outdoor`, but the same revision must change when a stump comes or goes. Remove the scar test when `stageTurf` arrives.
- **World streaming.** Call `register({id, layer, stage})`. `stage(page, signal, local)` returns `publish`, `rollback`, `snapshot` and `dispose`. It refuses points outside `insideWorld`, so Kitchener pages cannot load until the boundary grows.
- **Level of detail and performance budget.** Register each asset's levels with `registerPart`, which needs a level 0, and the cost with `registerCost`.
- **Material library.** Register `stump-wood`, `stump-chips`, `stump-soil` and `stump-paint` with `registerFinish(id, parent, overrides)`. Use parent `wood` for wood and chips and `plastics` for paint. There is no soil family, so use `vegetation` and override its colour and roughness. Colours are linear, so convert the sRGB values in this spec. Call `bind` on a mesh after `open()` is ready.

### What this item offers

Get the service with `ctx.get('tree-stumps-and-removals')`.

| Call | Result |
|---|---|
| `site(id, instant?)` | State, stage, d, h, R, dates, evidence for each, and the reason when nothing shows |
| `within(x, z, radius)` | Sites sorted by ID, with their state |
| `work(id, step, options)` | Promise of `{revision, saved, status}`. `options` holds the instant, expected revision and finish |
| `mark(id)` | Dot positions, facing yaw and size, or a reason |
| `changed(fn)` | Old and new state, bounds and revision after each publication. Returns a remover |
| `coverage()` | Counts by status, city, stage, evidence and reason |

An unknown ID or step throws a `RangeError`, or rejects with one from `work`. Call `changed` listeners after the frame's publication is complete. Catch and report an error from each, and never wait for a listener's promise, so one bad listener cannot undo or delay a change. The service also holds `ready`, a promise for the loaded pages. Do not wait for it in `setup`.

### Who uses it

None of these callers has code yet. Only **residential-lawns** and **boulevards-and-verges** have a spec. The others are wishlist entries.

- **job-arborist** and **municipal-service-fleet** call `work`. Chipping sounds and machines are theirs.
- **young-planted-trees** calls `work(id, 'plant')` and reads empty sites.
- **destructible-vegetation** may ask for a broken stump with `work(id, 'cut')`.
- **mushrooms-moss-and-lichen** reads stump age and the `cut` socket.
- **residential-lawns** and **boulevards-and-verges** skip unfinished patches when mowing or repairing.

### Tests and QA

Add `tests/tree-stumps.test.mjs` for hashes, dates, stages, sizes, ownership and saves. Rerun `trees`, `streets-trees`, `verges`, `coleridge-verge`, `camera-stem`, `hazel-trees`, `aerial-trees` and `wind-field` in `tests/`, the ash tests once they exist, and the tests in the `world-streaming`, `ground-surfaces` and `save-state` folders under `src/things/`. While `scarGround` exists, also rerun every test that calls `lawnAt`.

`window.walk` exists only on loopback with `?qa`. Add a `stumpsQA` getter to it in `src/main.ts`, beside `phenologyQA`, that reads a `WeakMap` keyed by `city`. Keep QA overrides at module level and not inside `setup`, so they survive `walk.things.stop()` and `restart()`. A page reload clears all of them. It has these calls.

- `observe(id)` returns what is drawn: state, sizes, colours, coverage, level, triangles and collider.
- `review(id, result, date)` adds an observation in memory and stages the tree or stump through the framework itself. `restore(id)` removes all overrides for that ID.
- `fail(stage)` makes the next `mesh`, `texture`, `paint` or `commit` fail. `hold(stage)` pauses one after its fetch has finished and returns its release. It must not hold a fetch, because the harness's `drain` waits for every open fetch.
- `enable(false)` removes this item alone with its colliders. `full(true)` forces full detail.
- `fixture(record)` adds a detached record at a chosen position inside `insideWorld`. It may give d and h directly.
- `fill(count)` puts that many unhealed sites in the save, for the limit test.

Register a capture adapter named `tree-stumps-and-removals`. Its `ready('ready')` returns the service's promise.

## Coverage

| Place | Stumps | Marked trees | Scars and gaps |
|---|---|---|---|
| Waterloo | 659, of which 122 are ash | 366 awaiting review | 11,764 |
| Kitchener | 54 inferred, of which 2 are ash | None published | 18,140 others |
| Today's world | 58 | 22 | 771 |

Every row gets a result from `coverage`, even when it draws nothing. The empty spots in new areas appear as world streaming adds their ground. The densest scar group is around `w-10183288` at (3832.73, −1983.65), with 104 visible scars within 100 m on 16 July 2026. The densest within 410 m has 350. For stumps the highest counts are 19 within 100 m and 42 within 410 m. For marked trees the highest is 29 within 410 m. The point at `w-10183288` is outside `insideWorld`. In today's world the densest scar groups on that date are 13 within 100 m, around `w-10303528` at (873.17, 227.83), and 42 within 410 m, around `w-10305395` at (844.66, 280.42). Budgets use the 410 m numbers, because that is the present terrain radius.

Private trees have no city record and are not included. Woodlot stumps belong to woodlots-and-understory.

## Art direction

**Stumps.** Low, blunt and slightly uneven, with a clear pale face and a dark ring of bark. The species' own bark comes from its framework profile. End grain uses the framework's cell, tinted by group.

| Group | Fresh face | Centre |
|---|---|---|
| Maple, linden, birch and unlisted | #e0c9a0 | #b8976a |
| Elm, honey locust, walnut and mulberry | #cfa878 | #8a5f3c |
| Oak | #cdae80 | #9a7448 |
| Cherry, pear, crab apple and serviceberry | #d6ab84 | #a5694a |
| Conifers | #dcb888 | #b07a48 |

The colours are chosen from the usual look of these woods, because the city records hold no photographs. The rings, face and saw marks must read at 2 m. At 20 m the stump must read as cut wood and not as a rock.

**Scars.** Ground chips are shredded, 10 to 60 mm long, in mixed light and dark tan. The mound has a soft shoulder and an irregular edge that breaks up among the grass. Sod strips differ slightly in shade. The final greener patch must be hard to notice unless you look for it.

**Paint.** Sprayed by hand: solid in the middle, soft at the edge, thin over deep bark. No letters, numbers or arrows.

**Finish.** Zero metalness. Roughness is 0.80 for fresh wood, 0.90 for weathered wood, 0.95 for chips and soil and 0.55 for paint. These are chosen so that wet paint is the only slightly shiny part. Judge the assets in the [art reference set](art-reference-set.md) rig beside the backed Arts Quad bench. If the bench has no recorded approval, label the comparison as calibration only.

**Budgets.**

| Asset | Full | Middle | Far | Worst case at full |
|---|---|---|---|---|
| Stump | 320 triangles | 40 | 8 | 42 × 320 = 13,440 |
| Scar | 192 triangles | 48 | 8 | 350 × 192 = 67,200 |
| Paint | 32 triangles | 8 | 2 | 29 × 2 dots × 32 = 1,856 |

Use instancing, with at most 2 draws per asset level per pass. One 1024 pixel atlas holds chips, soil, sod and paint. Its colour, normal and packed roughness maps in BC7 or ASTC 4×4 use 3 × 1,048,576 × 4/3 = 4,194,304 bytes with mips. Mesh and instance buffers use at most 1 MB. These limits are chosen from the ash stump budget and have not been measured. The builder must first measure the same views without this item, after the tree framework is in, and record that baseline. Reduced detail must look identical to full detail at the distance where it is used.

## Milestones

```json
[
  {
    "title": "Stand the recorded stumps in the grass",
    "goal": "Draw every loaded stump that waits for the grinder with its own size, species colours, rings, sawdust and collision. Draw ash stumps with the same plain mesh until the ash item's art hook exists, then use the hook."
  },
  {
    "title": "Show where stumps were ground out",
    "goal": "Give each removed tree its inferred grind date and show chips, sawdust, sod, new grass and healing by game date, with nothing under replacement trees."
  },
  {
    "title": "Paint the trees that are next to go",
    "goal": "Build the aerial review ledger for the pending trees, let the inventory stage the confirmed ones, and spray two red dots on each."
  },
  {
    "title": "Let crews cut, grind, dress and plant a site",
    "goal": "Publish each work step as one change with its collider and turf, save it, and recover cleanly from failure, late results, stop and restart."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Give every removed, stumped and pending record in Waterloo and Kitchener a result, and prove the counts, streaming, reduced detail and cost across the map."
  }
]
```

## Acceptance checks

None of these checks has been run, and none can run today, because the tree framework, the inventory and this item do not exist. The harness, clock, phenology and collision code they use does. The expected numbers were worked out from the rules above, the city data and the project's terrain and collision code. Camera lines were traced against terrain, buildings and trunks, but not against leaves. Nobody has looked at these views in the game.

### Shared setup

Milestones 1 to 4 need the tree framework's milestones 1 and 2 and the inventory's milestone 1. Milestone 5 needs the framework's milestone 3 and the inventory's milestone 2. Until live rows are bound, load the named rows as fixture records. Ash art needs ash milestone 4. Views in Kitchener or at `w-10183288` also need `insideWorld` to grow and ground to be streamed there, because the harness rejects a player `pose` outside it. Checks 13 and 14 say what to run before that.

Use the tree framework's capture setup: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, seed 17, empty storage, an idle player and reduced motion on. Start from the `quad` case that the framework's shared setup describes. It is not a file in the harness folder, so write the case out. Use these fields unless a check changes them.

- `when:'2026-07-16T13:00:00-04:00'`. For another date make a new take at 13:00 with another `when`. The harness rejects a wrong Toronto offset: use −04:00 for the July to October dates and −05:00 for December and January.
- `sky:'Clear'`, a separate field from the fixtures.
- `fixtures`: `'seasonal-phenology':{march:0,september:0}` and `'environment-state':{global:{sky:'Clear',wind:[0,0]}}`.
- `wait`: the harness's base gates for game, fonts, terrain and pose, then `environment-state/published`, `tree-framework/ready`, and `tree-stumps-and-removals/ready`. Then allow one draw.

A harness case is one page load. Checks that reload, stop, restart or call `walk.stumpsQA` are scripts that drive the same page with Playwright. Apply fixtures and reviews again after each reload, because only the built ledger and saved steps survive one.

Positions are metres east and south, and camera heights are absolute. Yaw and downward pitch are in radians. Yaw 0 faces north. Fixed cameras have a 56 degree vertical field and do not follow the player. Lengths must agree within 0.001 m and colours before lighting within 3 of 255.

- **Hill.** The player stands at (904, 143), ground 3.825, yaw −2.00, pitch 0.15.
- **Hill Wide.** Fixed camera at (900, 12, 134), yaw 3.14, pitch 0.60.
- **Drive.** The player stands at (−817.5, 554), ground 10.508, yaw 0.10, pitch 0.15.
- **Drive Close.** Fixed camera at (−820.07, 12.321, 549.02), yaw 0, pitch 0.64.
- **Drive Wide.** Fixed camera at (−820, 26, 520), yaw 3.14, pitch 0.55.
- **Creek.** The player stands at (203, 503), ground −2.655, yaw 0, pitch −0.12.
- **Creek Wide.** Fixed camera at (205, 26, 521), yaw 0, pitch 0.70.

| Record | Position | Tree | d | Dates and size |
|---|---|---|---|---|
| `w-10305357` | (911.24, 149.63) | Sugar maple stump | 45 | Cut 9 September 2025, h 0.2311, face radius 0.2706 |
| `w-10305405` | (908.49, 146.27) | Sugar maple stump | 54 | Cut 9 September 2025, h 0.1080, face radius 0.3381 |
| `w-10305573` | (902.86, 142.16) | Sugar maple stump | 6 | Cut 14 November 2024, h 0.1838, face radius 0.0366 |
| `w-10120092` | (−820.07, 547.02) | Norway maple, ground out | 41 | Ground 6 September 2026, dressed 27 September, seed |
| `w-10120091` | (−817.86, 538.56) | Norway maple, ground out | 17.96 drawn | Ground 9 September 2026, dressed 30 September, seed |
| `w-10120367` | (−831.81, 563.94) | Norway maple, ground out | 40.00 drawn | Ground 12 September 2026, dressed 3 October, sod |

### Checks

1. **Milestone 1, player view.** At Hill, `w-10305405` stands 5.6 m away and `w-10305357` 9.8 m away, both as pale cut wood in the grass. `observe` gives heights 0.10 + 0.20 × 0.039975 = 0.1080 m and 0.10 + 0.20 × 0.655546 = 0.2311 m. Rings are floor(54 × 5/6) = 45 and floor(45 × 5/6) = 37. Neither has sawdust, because both were cut 310 days earlier.

2. **Milestone 1, wide view.** Hill Wide shows five stumps: the three above, `w-10305339` at (900.19, 154.06) and `w-10305282` at (895.81, 145.47). They differ in width and height, and the larger ones read as cut wood and not as rocks. The nearest crowns may hide part of the view in July, so repeat on 16 January 2027 with clear sky and no snow.

3. **Milestone 1, edge case.** Push a 0.05 m probe toward `w-10305357` at 0.05 m above its ground. Contact is at 0.2706 + 0.05 = 0.3206 m from the axis. At 0.30 m there is no contact. Walk the player at it from the north, east, south and west. Its top is 0.21 to 0.25 m above their feet and it blocks every time. Do the same at `w-10305405`. From the north, east and south its top is 0.073 to 0.109 m above the feet and it does not block. From the west the top is 0.143 m above the feet, so it blocks. That is only 3 mm over the limit. If the ground there has changed, read the ground height and work out the expected result again. `w-10121608` at (−744.03, 304.85) was cut 8 days before 16 July. Its sawdust coverage is 0.8 × (1 − 8/90) = 0.729 and it reaches 0.0884 + 0.8 + 0.4 × 0.150046 = 0.948 m. On 7 October 2026 it has none. The 38 cm white ash `w-10353309` at (1163.26, 312.28) is staged once, with `art: 'plain'` before ash milestone 4 and the ash item's art after it.

4. **Milestone 2, player view through the healing.** At Drive and Drive Close make one take per date and read `w-10120092`. R is 1.3 × 41/200 + 0.15 = 0.4165 m.

   | Date | Stage | Expected |
   |---|---|---|
   | 10 September 2026 | `fresh`, a = 4 | Mound 0.06 × (1 − 0.5 × 4/180) = 0.0593 m, ring coverage 0.8 × (1 − 4/21) = 0.648 |
   | 5 October 2026 | `seedling`, b = 8 | Bare soil, cover 0 |
   | 20 October 2026 | `seedling`, b = 23 | Grass cover (23 − 10)/32 = 0.406 |
   | 1 December 2026 | `greener`, a = 86 | Tint 0.25 × (1 − 86/730) = 0.221 before vigour |
   | 5 September 2028 | `healed`, a = 730 | No mark |

   No grass blade crosses the mound on 10 September. In a script on that date, publish a fixture scar 3 m from an idle player. Its blades clear without the player moving, which proves that the scar revision reaches `meadow.update`.

5. **Milestone 2, wide view.** From Drive Wide on 10 September three separate chip circles lie along the drive, at 092, 091 and 367. Their outlines differ. On 5 October 092 and 091 are dark soil and 367 is a square of sod. Its side is 2 × 0.410 + 0.20 = 1.02 m, rounded up to three strips, or 1.23 m. Seam strength is 1 − 2/21 = 0.905. Sawdust crosses no curb by more than 0.30 m.

6. **Milestone 2, edge case.** `w-10107072` at (829, 772.36) shows no scar, because the live magnolia `w-10378902` stands on the same point. A row dated 1899 is `healed`. In a detached reader `k-45e0c3ce-9325-46f3-8f48-4f3912e72ff7`, dated 22 December 2025, is `healed` with the reason `batch date`, because 324 rows share its day. `k-fbe09f88-1bd5-4e7b-a99f-fdfbf4589e3c`, dated 18 November 2025, waits 300 + floor(130 × 0.8168) = 406 days, so it is an inferred stump. It is still a stump when the clock moves to 2030. The 200 cm willow `w-10305755` has R = 1.45 m. A fixture ground out on 1 November is `settled` on 30 April and dressed on 1 May.

7. **Milestone 3, player view.** At Creek nothing stands at `w-10305523`, (204.16, 492.71), until the ledger is loaded. With its spring 2026 `standing` entry, one 44 cm sugar maple stands 10.4 m away. Read `mark('w-10305523')`. The nearest accepted way is a foot path 79.93 m away at (129.65, 463.78), so the dots face yaw 1.200 and −1.941, which are 180 degrees apart. The creek is nearer, at 15.75 m, and is not used. Place fixed cameras 3 m from the bark, 1.40 m above the root and facing the trunk: one at (201.16, 491.54) and one at (207.16, 493.88). Each view shows one red dot 0.10 m across that sits on the bark with no gap. From Creek itself the dots are nearly edge-on, so do not judge them there.

8. **Milestone 3, wide view.** From Creek Wide the marked maple stands among the live trees at its recorded point. The paint does not glow or change the tree's outline. With the `standing` entry in the built ledger and not in `review`, load the game twice and expect one tree, two dots and one trunk collider each time.

9. **Milestone 3, edge case.** Call `review` on `w-10305523` with `unclear` and expect no tree, no stump and one entry in `coverage`. With `gone` expect one undated stump, with no sawdust. Its height is 0.10 + 0.20 × 0.132132 = 0.1264 m. Call `restore` and the painted tree returns. A detached 5 cm fixture tree has dots 0.6 × 0.05 = 0.03 m across. Peg record `w-10107346` at (643.57, 873.54) gets nothing from this item and is reported. The old map tree 0.63 m away still stands.

10. **Milestone 4, player view.** At Creek call `work('w-10305523', 'cut')`. In one frame the tree, dots and trunk collider leave and a 0.1264 m stump with fresh sawdust and one collider appears. Call `grind`, then `dress` with `sod`, then `plant`. Each shows its new state in one frame, and only the stump state has a collider. After `plant` there is no patch.

11. **Milestone 4, wide view.** From Hill Wide grind `w-10305357` and leave the other four. One chip mound replaces one stump and nothing else in the image changes outside its sawdust ring and shadow. `work` resolves with `saved: true`, and `snapshot('tree-stumps-and-removals').status` is `durable` after `walk.things.flush()`. Reload with the same case, storage kept and the same fixtures applied, and expect the same image. The save holds one site. Then store broken bytes under the item's key, reload, and grind again: the mound appears, `saved` is false and the broken bytes are unchanged.

12. **Milestone 4, edge case.** Call `fail('commit')` and grind `w-10305405`. The promise rejects, the stump and collider remain and the save is unchanged. Repeat with `hold('mesh')`, call `walk.things.stop()` and then release. Nothing appears late. After `await walk.things.restart()` there is one stump. Calling `cut` on a ground site rejects with a `RangeError`, and so does an unknown step. With the player at Hill, publish a fixture stump at (904, 143) with d 45 and h 0.2311, so its face radius is 0.2706 m. The player is not pushed and can walk away, and `observe` reports the collider as `waiting`. Once the player's centre is more than 0.2706 + 0.30 = 0.5706 m away, the stump is solid and blocks the way back. Call `fail('mesh')`, then `walk.things.restart()`, and expect plain cylinders of the same size. Call `fill(1000)` and expect site 1,001 to be rejected.

13. **Milestone 5, player view.** The Kitchener row `k-0928b199-a00c-4909-818c-c76ecf15b0d0` is at (−769.03, 4033.83), outside `insideWorld`. Until ground is streamed there, add its record with `fixture` at (904, 139), open lawn at ground 3.820. Stand at (904, 143), 4 m south, on 24 December 2026 with yaw 0.25, so the stump is a little to one side. One 6 cm maple stump shows, 0.266 m tall and marked `inferred`. Its sawdust is 80 days old, with coverage 0.8 × (1 − 80/90) = 0.089. When Kitchener ground exists, repeat at the real point from 4 m south.

14. **Milestone 5, wide view and full coverage.** Run the census as a Node script, without the game, on the 24 December releases. Expect 649 + 10 = 659 Waterloo stumps, 54 Kitchener stumps, 366 pending trees and 15 Peg rows. Expect the stage counts in the table above for each date. All 30,998 rows return one result: 11,764 + 649 + 366 + 10 + 15 + 18,194 = 30,998. In the game on 16 July, put a fixed camera 60 m above ground over (873.17, 227.83). `within` lists 13 visible scars within 100 m, and those in view show no repeated pattern. When ground is streamed at (3832.73, −1983.65), repeat there and expect 104.

15. **Milestone 5, edge case.** Load every page in key order and then in reverse. Expect the same IDs and no duplicate. Abort a page halfway in a detached reader and expect no mesh, collider or turf patch. Use a fixture that changes `w-10305357` from To Be Stumped to Stumped with a grind date before the game date, and apply it before the page is staged. The stump becomes a scar. Add a live tree on the point and the scar goes.

16. **Milestone 5, reduced against full detail.** At Hill, Hill Wide, Drive, Drive Wide, Creek and Creek Wide on 16 July, 10 September and 16 January, capture the automatic image and the `full(true)` image from the same frozen state. Do the same for a recorded flight from Hill to Creek with reduced motion off. Every pixel must have the same coverage and differ by at most 1 of 255 in any sRGB channel, including shadows. At least one stump and one scar must use each reduced level, or the check fails. If a level misses the limit, keep the finer one.

17. **Milestone 5, performance.** At Hill on 16 July time `walk.render` through a one-pixel `readPixels`. Keep the real `performance.now` before the harness's `prime` script replaces it, because the replacement returns simulated time. Skip five warm draws and sort the next 30. Alternate three runs with `enable(false)` and three with `enable(true)`, and take the middle result of each set. The median and the 95th percentile may each rise by at most 5 percent, a chosen limit for small ground details. No baseline has been measured for these views, so record the `enable(false)` times with the result. Repeat with the player at (873.17, 231.83), facing north, among the 13 scars of check 14. That is lighter than the worst case, so also place 350 fixture scars and 42 fixture stumps within 410 m of Hill and repeat. Triangles, draws, texture bytes and buffers stay within the budget table. There are no WebGL errors.

## Out of scope

- **tree-ash-survivors-and-snags** owns the look of ash stumps and the condition of pending ash.
- **city-tree-inventory** decides which trees stand, and **tree-framework** draws them.
- **job-arborist**, **municipal-service-fleet** and **seasonal-machine-sounds** own crews, grinders, chippers, sounds and Waterloo's notice signs.
- **young-planted-trees** owns new trees, stakes and mulch rings, and **tree-grates-and-guards** owns grates.
- **utility-locate-paint** owns coloured locate marks and flags on the ground.
- **fallen-branches-and-tree-litter** owns logs, twigs and storm debris.
- Private and woodlot stumps, sitting on stumps and digging are not part of this item.
