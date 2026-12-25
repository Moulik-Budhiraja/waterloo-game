# Serviceberry

## Summary

Every serviceberry that the two cities record as standing appears at its surveyed position: 2,170 in Waterloo and 2,449 in Kitchener, 4,619 in total. Each is a small tree with smooth grey bark, and most rise from the ground as a clump of three or five stems. In late April the bare twigs fill with white blossom while the first small bronze or silvery leaves open. In June the berries turn from green to red to dark purple on the same cluster, then drop over the last week of the month and leave purple spots on the pavement under the crown. The spots fade over the following days, faster when it rains. In October the leaves turn orange, and by late November the fine grey branches are bare.

This item supplies the species profile, the Blender models, the berry track and a reusable fruit stain for [tree-framework](tree-framework.md). Positions come from [city-tree-inventory](city-tree-inventory.md), and dates come from [seasonal-phenology](seasonal-phenology.md).

## References

I queried the municipal services and iNaturalist in December 2026. Pages without a printed date are marked undated. I did not time any video, because this item has no player action.

- [Waterloo Street Tree Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. It gives positions, names, status, location type and trunk diameter. Take identity, position and diameter from it through city-tree-inventory.
- [Kitchener Tree Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. It gives the same fields, and it separates the cultivar 'Autumn Brilliance' and two named species from the general entry.
- [iNaturalist, genus Amelanchier near Waterloo](https://api.inaturalist.org/v1/observations?taxon_id=49230&lat=43.46&lng=-80.52&radius=40), 725 observations when queried. The 71 marked as flowering run from 23 April (2026) to 31 May (2019), with a median near 7 May by hand count. [One at the University of Waterloo](https://www.inaturalist.org/observations/359973085) is dated 9 May 2026. Fruit marked in the two cities runs from [12 June 2026 in Kitchener](https://www.inaturalist.org/observations/371016943) to 6 July. Use these photos for the look of local flowers and fruit.
- [NC State Extension, Amelanchier canadensis](https://plants.ces.ncsu.edu/plants/amelanchier-canadensis/), undated. It gives a height of 15 to 25 ft, a width of 15 to 20 ft, a multi-stemmed clump habit, smooth young bark that later forms ridges, drooping flower clusters of 1 to 3 inches, leaves of 1 to 3 inches, fruit that goes from green to red to dark purplish black in May to June, and orange-red autumn colour.
- [NC State Extension, Amelanchier laevis](https://plants.ces.ncsu.edu/plants/amelanchier-laevis/), undated. It gives the same size range, flower clusters up to 4 inches, flowers under 1 inch and bronze-purple new leaves.
- [Go Botany, Amelanchier laevis](https://gobotany.nativeplanttrust.org/species/amelanchier/laevis/), undated. It gives leaves of 40 to 80 by 25 to 40 mm, petals of 12 to 22 mm, and smooth grey bark with paler vertical stripes.
- [Illinois Wildflowers, Amelanchier arborea](https://www.illinoiswildflowers.info/trees/plants/dwn_service.html), undated. It gives a height of 10 to 30 ft, 6 to 14 flowers per cluster, five narrow petals, about 20 stamens, bloom lasting one to two weeks, fruit of ¼ to ½ inch, and young leaves that are woolly underneath.
- [Growers Guide, serviceberry in Ontario](https://growersguide.ca/blog/serviceberry-ontario), undated. It gives late April bloom in southern Ontario, ripe fruit from mid June to early July and cultivar heights of 5 to 8 m.
- [Ask Extension, serviceberry and sidewalk stains](https://ask.extension.org/kb/faq.php?id=830088), 15 May 2023. It states that serviceberries will stain pavement. It gives no duration, so the fading time below is chosen.

Two sources would not open: the Missouri Botanical Garden page for 'Autumn Brilliance' and [US plant patent 15,304](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/PP15304). No value here depends on them.

## Player experience

In late April the player walks through Waterloo Park and sees small trees that look white from across the lawn. Close up, the white breaks into loose hanging clusters of narrow petals, with grey twigs and sky showing between them. Small folded leaves, bronze on some trees and silver on others, are just opening at the tips. A week later the petals are gone and the tree is a light green clump.

In June the clusters carry berries. On 12 June one cluster shows green, red and purple berries together. By 22 June they are all purple. On a street tree beside a sidewalk the last week of June brings a scatter of dark purple spots on the concrete. The spots stop where the lawn starts, end near the edge of the crown and look flat, like dried juice. After two wet weeks they have gone. Rain here means the simulated weather. Choosing Rain as the sky by hand does not wash them away.

In mid October the whole crown is orange. Neighbouring trees differ slightly, from yellow-orange to red-orange. In January the player sees several slender stems rising together and a dense haze of fine twigs.

A good version reads as a serviceberry in every season. The stems meet the ground as separate trunks within one small clump, the blossom has gaps, the berries hang in clusters at the twig ends, and the stain follows the pavement edge. A bad version looks like a shrunken maple on one pole, a white ball, a green ball with purple dots painted on it, or a purple disk lying across grass and pavement alike. Stains that vanish as the player steps back, or that jump when the day changes, are also failures.

The player walks around the stems, which are solid, and passes through leaves, flowers and berries. This item adds no button, prompt, pickup, score or sound. Picking berries belongs to hobby-foraging. Footstep sounds stay with their present owner.

## Behaviour and numbers

### Identity

Register one framework species with the key `serviceberry` and the cultivar and species overrides below. The inventory decides which name a record has. This item never guesses a species from appearance.

| Record name | Standing trees | Calendar key | New leaf colour | Autumn colours |
|---|---:|---|---|---|
| Amelanchier canadensis | 2,036 Waterloo | canada-serviceberry | #a9b29a, silvery | #e39a2f to #cc5527 |
| Amelanchier laevis, including the misspelling Amelancheir | 134 Waterloo, 49 Kitchener | smooth-serviceberry | #8a5a44, bronze | #e39a2f to #cc5527 |
| Amelanchier arborea | 48 Kitchener | downy-serviceberry | #a9b29a, silvery | #e39a2f to #cc5527 |
| Amelanchier × grandiflora 'Autumn Brilliance' | 432 Kitchener | autumn-brilliance | #8a5a44, bronze | #dd6a24 to #b9391f |
| Amelanchier species, unnamed | 1,920 Kitchener | serviceberry | #a9b29a, silvery | #e39a2f to #cc5527 |

The rows sum to 2,036 + 134 + 49 + 48 + 432 + 1,920 = 4,619. The colours are chosen to match the descriptions in the references. Within a pair, mix in linear light by tone t, where t = hash(stable ID, 'serviceberry-autumn') / 4294967296 using the material library's `hash`. The result stays between the two listed colours because t is from 0 to below 1.

### Size

The framework needs height and crown radius ordered by trunk diameter. These knots are chosen to pass through the sourced range of 4.6 to 7.6 m (15 to 25 ft) for grown trees and to reach 9.1 m (30 ft) at the framework's required upper knot.

| Diameter, cm | Height, m | Both crown radii, m |
|---:|---:|---:|
| 3 | 2.6 | 0.70 |
| 8 | 4.2 | 1.55 |
| 14 | 5.6 | 2.20 |
| 23 | 6.9 | 2.80 |
| 35 | 8.0 | 3.20 |
| 90 | 9.1 | 3.60 |

Interpolate linearly between knots and hold the end values outside them. A 1 cm record therefore uses 2.6 m. The largest recorded trees are 23 cm in Waterloo and 35 cm in Kitchener, so the last interval is only a safety bound. All three columns increase, so a larger tree never shrinks.

A row with no diameter, or zero, uses the inventory's inferred 13.975904 cm. That gives a height of 4.2 + (5.975904 / 6) × 1.4 = 5.5944 m and a radius of 1.55 + 0.995984 × 0.65 = 2.1974 m. The framework's rule that knot height replaces an inventory estimate applies to these new rows. Keep the label "inferred".

Rows bound to an existing map tree keep the map height and any fitted crown, as the framework requires. For a bound row without a fit, the crown radius is the map height times the ratio of radius to height at its diameter. Row 2393 has a height of 6.34 m and 12 cm. The knots at 12 cm give 5.1333 m and 1.9833 m, a ratio of 0.38636, so its radius is 2.4495 m.

### Stems

The city records hold one diameter per tree and no stem count. The form is therefore inferred, and the record must say so. Use u = hash(stable ID, 'serviceberry-form') / 4294967296.

| Location | Three stems | Five stems | Single stem with a low fork |
|---|---|---|---|
| Street, Boulevard, Centre median | u < 0.45 | 0.45 ≤ u < 0.60 | u ≥ 0.60 |
| Every other location, or none | u < 0.50 | 0.50 ≤ u < 0.80 | u ≥ 0.80 |

These shares are chosen. The want line and the NC State page describe multi-stem clumps, so clumps are the majority everywhere. Single stems are more common on streets because crews need clearance there. If a dated photo or survey later shows a tree's form, that evidence replaces the draw for that ID.

Treat the recorded diameter as the combined diameter, which is the square root of the sum of the squared stem diameters. This is the framework's rule for low splits. Relative stem sizes are chosen as 1, 0.80 and 0.65 for three stems and 1, 0.85, 0.75, 0.65 and 0.55 for five. Divide by √2.0625 = 1.43614 and √3.01 = 1.73494 respectively.

- Three stems have 0.69631, 0.55705 and 0.45260 of the recorded diameter.
- Five stems have 0.57639, 0.48993, 0.43229, 0.37465 and 0.31701 of it.
- A single stem has all of it and forks at 0.6 m above ground into three limbs with the three-stem ratios, both chosen.

A 12 cm three-stem tree has stems of 8.356, 6.685 and 5.431 cm, and the squares sum to 144 within rounding.

Set the stems evenly around a circle, then move each by up to 12° in azimuth and 15% in distance from its stable hash. The circle radius at grade is 0.12 m + 0.008 m per cm of diameter, chosen so that stems are distinct. This gives 0.144 m at 3 cm and 0.400 m at 35 cm. For a bound row the radius is the smaller of that and the framework's `trunkRadius` minus the largest stem radius, never below zero. Row 2393 has a trunk radius of 0.346 × 0.634 × 0.897 = 0.19677 m and a largest stem radius of 0.04178 m, so its circle is 0.15499 m.

Lean each stem outward by 12° to 25° from vertical, chosen for a vase shape. For a bound row, reduce the lean below 1.8 m until each stem centre plus its radius stays within the existing collider radius plus 0.30 m. The walking body has a radius of 0.30 m, so a person stopped by the collider cannot have a stem through the middle of the body.

The lowest leaves start at 0.22 of the height on clumps and at 0.34 on single stems. The first is chosen to keep the clump leafy low down, and the second is the framework's value for an upright tree. Use 12 main branches in total so that the framework count of 12 × 3 × 2 × 4 = 288 leaf sprays is unchanged. Three stems carry 4 each, five stems carry 3, 3, 2, 2 and 2, and a single stem carries 12. Main branches rise at 35° and twigs are 0.20 m long and 3 mm thick, which matches the "small" form in [winter-trees](winter-trees.md). Wind weights stay at the framework's 0.16, 0.24, 0.32 and 0.28.

### Leaves

Leaf coverage follows the calendar's growth G and shedding D. A mature blade is 0.060 by 0.035 m, within the sourced ranges. Blade scale is 0.35 + 0.65 × G, chosen so that young leaves look folded and small. It is 0.35 at G = 0 and 1 at G = 1.

Summer colour is #5f7f4a on the front and #8fa07c on the back, chosen for a mid green leaf with a pale underside. The new leaf colour fades to the summer colour by min(1, G / 0.5). It is fully new at G = 0 and fully green from G = 0.5.

Autumn colour uses the calendar's K, from 0 on 1 October to 1 on 15 October at noon, so K is 0.5 on 8 October. Leaves then drop until 20 November. No dead leaves are retained.

### Blossom

Use the calendar's `flower` value I. It is 0 at noon on 22 April, 1 on 29 April and 0 on 6 May. The local iNaturalist dates centre about a week later than that peak. The wishlist asks for late April and seasonal-phenology owns the date, so keep 29 April.

Each spray has one flower card group that shows five drooping clusters. A cluster is 0.05 to 0.10 m long with 8 flowers, and a flower is 0.028 m across with five strap-shaped petals 13 mm long and 4 mm wide. These values lie within the references. Petals are #f7f6f0 and stamens #d8cf9a, chosen for a warm white.

Give every spray a fixed rank from 0 to 287 by sorting its path hashes. The number in full flower is round(288 × I). Before 29 April the other sprays show closed white buds once the date passes 22 April. After 29 April the other sprays show the green stalks without petals until 6 May. At I = 3/7, on 25 April, 123 sprays are open. At the peak 288 are open and G is 6/42 = 0.142857, so 41 leaf sprays are present. This keeps the tree mostly white.

### Berries

The calendar has a release window but no attached fruit. This item adds the attached track. Read `dates.flowers[0].end` and `dates.release[0]` from `plant(key, snapshot)` so that every date moves with the calendar's spring offset. Dates below are for zero offset, and all are at noon.

1. Fruit sets 4 days after flowering ends, on 10 May. Berry diameter grows linearly from 2 mm to 9 mm by the day ripening starts. The final size is within the sourced ¼ to ½ inch.
2. Ripening starts 11 days before the release window starts, on 5 June. Each berry has a fixed rank u from 0 to below 1. Its age in days is r = days since ripening started − 10 × u.
3. A berry is green #7f9a52 when r is below 0. It blends to red #b3263a from r = 0 to 3, then to purple #3b1a3f from r = 3 to 7, and stays purple. The colours and lengths are chosen so that one cluster shows all stages, as the references describe.
4. The last berry turns fully purple at 10 + 7 = 17 days, on 22 June. The calendar's fall starts a day later, so no green berry falls.
5. The attached share is 1 minus the calendar's `seeds[0]` counter. It is 1 until 23 June and 0 on 30 June. Remove berries in order of u, the ripest first.

On 12 June, 7 days in, r = 7 − 10u. Shares are 30% green, 30% between green and red and 40% between red and purple. On 19 June, 14 days in, 70% are purple and 30% are still turning.

Show 5 clusters of 6 berries on each fruiting spray, which is 288 × 5 × 6 = 8,640 berries in the art. A dead or removed tree, or a juvenile flagged by young-planted-trees, has none. Small diameter alone does not remove fruit, because nursery serviceberries fruit young. This is a chosen rule.

### Fallen berries and stains

One quarter of the crop reaches the ground. Birds and drying account for the rest. The share is chosen because the sources describe heavy bird feeding without a figure. Ground density is 121.333 berries per square metre under the crown at the end of the fall, which corresponds to a crop of 485.333 per square metre. The gameplay count of a tree's crop is that density times its crown area. The 8,640 in the art is a drawing density and must not be used as the crop.

A stain is a flat splat with a radius of 6 to 18 mm. The mean area is π × (6² + 6 × 18 + 18²) / 3 = 490.1 mm², so the spots cover 0.0595 of the surface before overlap. This is chosen to look clearly spotted without becoming a solid disk. One splat in five also has a wrinkled whole berry 8 mm across drawn in its normal and colour detail.

Divide the fall into seven cohorts. Cohort k, from 0 to 6, falls from noon on 23 + k June to noon on 24 + k June. Its opacity is:

`0.85 × fallen(k) × max(0, 1 − A(k) / 21)`

Here fallen(k) rises linearly from 0 to 1 over its day. A(k) is the days since the end of its day, never below zero, plus 0.5 for each millimetre of liquid that has fallen since then. The values 0.85, 21 days and 0.5 day per mm are chosen. A dry stain lasts three weeks. At the game's June mean of 80.5 mm in 30 days the age grows by 1 + 0.5 × 2.683 = 2.342 per day, so a stain lasts about 9 days.

At noon on 30 June with no rain the opacities from cohort 0 to 6 are 0.6071, 0.6476, 0.6881, 0.7286, 0.7690, 0.8095 and 0.8500. With 10 mm on every cohort, A rises by 5 and cohort 6 falls to 0.85 × 16/21 = 0.6476. The last dry stain reaches zero at noon on 21 July. Opacity never exceeds 0.85 and never goes negative.

Stain colour goes from #4a1a4d when A is 0 to #6b5560 when A reaches 21. Roughness is 0.55 when fresh and returns to the pavement's own value as the opacity falls. Combine cohorts with 1 − Π(1 − coverage × opacity) so that overlaps darken without exceeding one.

Place the stain inside the crown ellipse. Let ρ be distance from the stem divided by the crown radius in that direction. Strength is 1 for ρ up to 0.8 and falls smoothly to 0 at ρ = 1. Draw it where the ground code is 3 (concrete, and wood at ground level, which the map merges with concrete), 4 (block paving) or 5 (asphalt). Draw no stain on any other code, which covers turf, soil, water and sports surfaces, because grass and mulch hide it. Raised decks and bridges are not in the ground region, so they get no stain. The stain ignores parked vehicles and stays on the pavement below them.

## States and edge cases

The tree has these visible states in order: bare, buds, blossom, leafing with green fruit, ripening, dropping, summer, turning, shedding and bare. All are functions of the effective instant and the stable ID. Setting the clock forward, backward or across a year gives the same picture as waiting. Nothing about season, fruit or stain is saved.

- **Time.** Flowers, fruit and leaves change with the calendar's published snapshots. Stains use the same snapshot. There is no jump at midnight, because every ramp is linear between noon values.
- **Early or late spring.** An offset of −4 days puts the bloom peak on 25 April and the end of the fall on 26 June. An offset of +4 days gives 3 May and 4 July. Rain is measured from the shifted dates.
- **Rain.** Read `liquidMm` from weather-system `totals(from,through)`, the simulated weather history. Do not use `effectiveTotals`. When the player picks a sky by hand, that call multiplies the present rain rate by the whole interval, so choosing Rain or Clear would rewrite every past day and the stains would jump. The result is that a sky chosen by hand does not change the fading. Both instants must be integer milliseconds with `from` no later than `through`, or the call throws a RangeError. Query each noon-to-noon day once, share the daily sums between all trees and keep them for the current year and offset. If a call throws, use 2.683 mm per day, label the value inferred and keep drawing. The rain history depends on the save's own weather seed, so two saves fade differently.
- **Wind.** Flowers and berries move with their sprays through the framework. Petal flight belongs to airborne-seeds-and-petals. Until that exists, petals simply leave the spray.
- **Snow and winter.** The bare form and snow load come from the framework and winter-trees. Snow on the ground covers any stain by its own coating.
- **Night.** Flowers and stains take scene light only. Nothing glows.
- **Pruned limbs.** Removing a branch through the framework removes its leaves, flowers, berries and sockets together. Existing stains stay for that year, because the fruit had a chance to fall.
- **Removed or felled tree.** When the framework releases the tree, its stain sheet goes in the same commit.
- **Stem contact.** The person or vehicle stops and is pushed out, and the stem does not move. destructible-vegetation later decides breaking. Leaves, fruit, flowers and stains have no collision.
- **Walls, glass, doors and floors.** A stain follows the outdoor ground part only. It does not appear indoors, on a floor below or on a roof. Seeing berries through glass gives no reach, as the framework states.
- **Overlapping crowns.** Each tree draws its own sheet. Coincident records held by the inventory stay held and must not be scattered. The three known pairs are 10032571 with 190278, 173567 with 10058114 and 10049623 with 10049624.
- **Conflicting names.** Two Waterloo rows pair Amelanchier canadensis with Hackberry and with Locust, honey. The inventory resolves them to unknown, so this item does not dress them.
- **Load failure.** In the feature host, an error thrown from `setup` stops every feature, and the game does not start. So `setup` must catch a failed model or texture load itself. Load and check the model before calling `registerSpecies`. If it fails, do not register. The framework then treats the species as missing and draws its upright fallback at the same root, with the same collider. Report the asset once. If only the stain texture fails, draw the tree without a stain and report once. An error thrown from `update` is also serious, because the host releases this feature and every feature that requires it until the next start. Catch errors per tree there.
- **Missing dependency.** An ID in `requires` that is not installed stops startup, and `ctx.get` throws for an ID that is not listed. There is no quiet fallback for an absent service. Build this item after the services it lists.
- **Stop and restart.** The host can only stop and start all features together. On stop, abort the fetch, remove the species registration, sheets, readers and subscriptions, and release textures. A repeated stop does nothing. A restart uses a new generation number. A result from an older generation is discarded and its buffers freed.
- **Ground change.** When `groundChanged` names a part under a crown, rebuild that sheet off screen and swap it when ready. The event arrives after the ground commit, so the old sheet may show for the time of the rebuild. Keep the old sheet if the rebuild fails.
- **Slow work.** The calendar and ground services call listeners one after another and do not limit their time. The listener only marks trees as changed. Rebuild sheets later from `update`.

## Interfaces

### Files

Put code and tests in `src/things/tree-serviceberry/` with one `thing.ts`. Put the Blender script, the form audit and the count script in `tools/things/tree-serviceberry/`. Put exports in `public/assets/things/tree-serviceberry/`. Use the host's `setup(ctx)`, `ctx.signal` and `ctx.onCleanup`.

### What this item uses

List `feature-modules`, `tree-framework`, `city-tree-inventory`, `seasonal-phenology`, `weather-system`, `material-library`, `ground-surfaces`, `world-streaming` and `capture-harness` in `requires`, leaving out any that is not a registered feature ID in the build. As of this draft tree-framework, city-tree-inventory and winter-trees are specs only, with no folder in `src/things/`. Today `src/trees.ts` draws every tree from the map rows with no species and no season. Milestone 1 of this item therefore needs all three milestones of tree-framework and both of city-tree-inventory, because the binding of city records to map rows comes last in each.

- From `ctx.get('tree-framework')`, not built: `registerSpecies(profile)` and its disposer, `tree(id)`, `within(x,z,radius)`, `sockets(id,role)` with the roles flower and fruit, change receipts, and `walk.treeQA` for tests. The framework draws, moves, culls and collides the tree. Its spec does not say what happens to trees already published when a species registers. Register during `setup`. If trees are already published by then, ask the framework to resolve and publish those rows again.
- From `ctx.get('city-tree-inventory')`, not built: `standing(rect,signal)`, `species(key)` and `resolveSpecies(city,latin,common,genus)`. Release every handle that `standing` returns. That item stages the trees. This item adds none.
- From `ctx.get('seasonal-phenology')`, built: `current()`, `at(instant)`, `plant(key,snapshot,condition)` and `subscribe('tree-serviceberry',fn)`. Subscribing makes no first call, so read `current()` once at setup.
- From `ctx.get('weather-system')`: `totals(from,through)`, of which only `liquidMm` is used. This is built.
- From `ctx.get('material-library')`, built: `registerFinish(id,'vegetation',overrides)` for the bark and blades. It returns a disposer and throws on a duplicate ID, so pass the disposer to `ctx.onCleanup`. Import `hash` from `src/things/material-library/index.ts`.
- From `ctx.get('ground-surfaces')`: `groundReady(keys,revision)`, `groundRegion([x0,z0,x1,z1],'ground')`, `groundAt(x,z)` and `groundChanged(fn)`. All are built, in `src/things/ground-surfaces/index.ts` and `region.ts`. A tile key is `floor(x/256)_floor(z/256)`. The region lists clipped polygons with `part`, `code`, `rank` and 3D `points`. Four limits matter:
  - It reads loaded tiles only and returns an empty list for a missing one, which looks the same as unpaved ground. Await `groundReady` for every tile the crown touches first. It throws for a missing tile or a stale revision. In that case keep the sheet pending, never empty.
  - It lists every face, including one covered by a higher-ranked face. Keep a polygon only where `groundAt` at its centroid returns the same part.
  - It knows nothing about buildings. Subtract the building footprints in `ctx.plan` yourself.
  - `groundChanged` passes a revision and part IDs, not bounds, and fires for a staged ground change only. It does not fire when a tile loads or unloads. Tie the sheet to the tree's streaming page for that.

The framework's profile has blossom and fruit tracks, but its spec does not promise a colour per berry. If the profile cannot carry the ripeness shares, set them as a per-instance value on the foliage material and ask tree-framework to adopt the field. The framework also has no ground sheet for the moving flight view. In `src/aerial.ts` the flight has its own scene and paints its ground into textures through `paintPlans` in `src/things/ground-surfaces/flight.ts`. A sheet in the walking scene does not appear there. Stage the walking sheet through a world-streaming provider from `register(provider)`, and add a stain pass to the flight's `paint` from the same polygons, tile and opacities. Repaint when the stain revision changes.

### What this item provides

Expose the service through `ctx.get('tree-serviceberry')`.

- `fruit(id, instant?)` returns a frozen record with the crop count, the attached share, the shares that are green, turning and purple, the fallen share, the inferred flags and the revision. It returns null for an unknown ID.
- `stain(id, instant?)` returns the crown ellipse, seven cohort opacities, ages, the rain source and the ground parts covered.
- `contributeFruit(owner, reader)` lets another item remove berries. The reader takes a tree ID and spray path and returns a removed share from 0 to 1. Shares from several owners add up to at most 1. The tree's mean removed share also reduces its fallen count and stain strength. The owner saves its own picks. A duplicate owner throws. An invalid value is ignored and reported once with its owner. The call returns `changed(ids)`, which the owner calls after a pick so that the trees update, and `dispose()`.
- `registerFruitStain(profile)` lets another tree reuse the stain. The fields are key, species keys, texture, density per square metre, radius range, opacity, colours, dry life in days, days added per mm of rain and the calendar release window. The species keys say which framework trees get the stain. Split the time from its peak to its end into seven equal cohorts. An unknown species key, a missing field, a duplicate key or a species that already has a stain throws and changes nothing. It returns a disposer.
- `subscribe(owner, fn)` reports one committed change with IDs and revision. Catch and report an error from one listener so that the others still run.

These owners need the hooks:

- hobby-foraging reads `fruit` and writes picks through `contributeFruit`. songbirds and wildlife-population-and-habitat do the same for feeding and use the fruit sockets as perches.
- tree-catalpa-mulberry-and-russian-olive uses `registerFruitStain` for its July mulberries. tree-crabapple can use it for fallen fruit in autumn.
- pavement-grime-and-stains may read `stain` for wear, but it must not draw a second berry stain. This item decides every serviceberry stain.
- fallen-branches-and-tree-litter may take over loose whole berries. When it registers serviceberry fruit, this item stops drawing the whole-berry detail and keeps the splats.
- spring-bloom-sequence, fall-colour and winter-trees may publish values with the framework's `setSeason`. A published blossom, tint or skeleton value from those owners wins over this profile's default. They read the same calendar, so the dates agree. spring-bloom-sequence draws petals on sidewalks and cars.
- fallen-leaves uses the framework's leaf loss events with the colours from this profile.
- young-planted-trees owns stakes, guards and juvenile flags. destructible-vegetation and tree-climbing use the framework's stem and branch data.

My wishlist search found no item that lists tree-serviceberry as a dependency.

### Existing code

Keep `src/trees.ts`, `src/canopy.ts`, `src/physics.ts`, `campus.json` and all exports, tests and saves unchanged. The framework's own migration replaces the drawing of a bound row. The only shared source file this item edits is `src/aerial.ts`, for the stain pass in flight. `src/main.ts` needs one getter beside `phenologyQA` for `walk.serviceberryQA`. No present code draws serviceberry fruit or a fruit stain. Delete nothing. Keep the calendar entries in seasonal-phenology's `catalogue.ts` and `municipal.ts`. Do not register second copies.

## Coverage

The items to dress are the standing records whose species entry is Amelanchier or below it. I counted them from both services on the edit dates above.

| City | Raw matching rows | Standing | Removed by a name conflict | This item |
|---|---:|---:|---:|---:|
| Waterloo | 2,586 | 2,172 Existing | 2 | 2,170 |
| Kitchener | 3,256 | 2,449 ACTIVE | 0 | 2,449 |

The other rows are stumps, removals, proposals and planned or potential plantings. They get no tree. The trees occupy 1,022 cells of 256 m. The densest circle of 50 m radius holds 37 trees, near (2301.39, −5387.22) by Dorwood. The densest of 410 m holds 148.

Running the form rule over all IDs gives these counts. Waterloo IDs are `w-` plus ASSET_ID, and Kitchener IDs are `k-` plus GLOBALID_1 as printed by the service.

| Group | Three stems | Five stems | Single |
|---|---:|---:|---:|
| Waterloo streets | 577 | 180 | 529 |
| Waterloo elsewhere | 434 | 285 | 165 |
| Kitchener boulevards and medians | 866 | 287 | 756 |
| Kitchener elsewhere | 278 | 148 | 114 |
| Total | 2,155 | 900 | 1,564 |

The total is 2,155 + 900 + 1,564 = 4,619, and 66.1% are clumps. If the inventory build has a newer extract, recount with the same rule and list every added and removed ID.

Today's walkable world contains 125 of these trees, all from Waterloo, and 110 of them sit on an existing map tree at the same centimetre. No Kitchener record lies inside it, as city-tree-inventory reports for its whole survey. The remaining trees appear on foot only when city-terrain-elevation and world-streaming supply walkable ground there. Until then this item dresses their records and `census()` counts them. Trees on private lots have no species record and stay with private-and-woodlot-trees.

## Art direction

Build the models in Blender from one script with fixed seeds. Make three forms with the framework's variants A and B, which is six variants at three levels, or 18 level files. Colour differences between species are instance values, so species add no models.

The silhouette is an open vase that becomes a rounded, slightly irregular oval. Its width is roughly 0.54 to 0.82 of its height from the knots. Stems stay visible for at least the lowest fifth of a clump. Bark is smooth #8d8a86 with paler vertical streaks #aeaaa3, 4 to 10 mm wide. Shallow ridges appear from 15 cm in stem diameter and reach full strength at 35 cm. These values are chosen from the bark descriptions. There is no text or marking. Wear is limited to lichen specks of 5 to 15 mm on one stem in four.

Use the framework's limits of 8,192, 2,048 and 8 triangles and 2 draws per level per pass. At the nearest level spend at most 3,600 on wood, 288 × 8 = 2,304 on leaves and 288 × 6 = 1,728 on the flower or fruit cards. The sum is 7,632. Flowers and fruit are never present together, because fruit sets 4 days after flowering ends, so one range serves both. Twig sprays from winter-trees draw only where leaves are absent and must use the leaf allowance.

| Case | Trees | Nearest level | Middle level | Far level |
|---|---:|---:|---:|---:|
| 50 m circle at Dorwood | 37 | 303,104 | 75,776 | 296 |
| 410 m circle | 148 | 1,212,416 | 303,104 | 1,184 |
| All trees in flight | 4,619 | 37,838,848 | 9,459,712 | 36,952 |

These are products of the framework's chosen limits, not measurements. The Dorwood circle is outside today's walkable world, so its cost can only be calculated until that ground is built. The middle and far levels must be in use beyond the nearest trees. Instancing by variant, level and pass gives at most 6 × 3 × 2 = 36 calls per pass for this species.

Use one species atlas of three 1,024 px maps for colour with alpha, normal with roughness, and masks. Each map has 4 × 4 cells of 256 px with a 4 px border, which leaves 248 px inside. Twelve cells are used: two barks, two bark ridges, leaf front, leaf back, new leaf, bud, flower cluster, spent cluster, fruit cluster and twig. The mask map stores each berry's rank u. In BC7 or ASTC 4×4 with mips the three maps cost 1,024² × 4/3 × 3 = 4,194,304 bytes, or 4.194 MB.

The stain uses a repeating tile of 1.5 m at 1,024 px, or 1.46 mm per pixel. A splat of 6 mm radius is therefore 8 pixels across. Store seven layers of coverage in BC4, one per cohort with 39 splats each. 7 × 39 / 2.25 m² = 121.333 per square metre, as required. Seven layers cost 1,024² × 0.5 × 4/3 × 7 = 4.893 MB, and one BC5 normal map costs 1.398 MB. The total for the item is 4.194 + 4.893 + 1.398 = 10.485 MB, shared by every tree. If the platform lacks BC4, use EAC R11 at the same size. Rotate and offset the tile per tree from its hash so that neighbours do not repeat.

Storing coverage per cohort, not a threshold, lets mipmaps average the spots correctly at a distance. Draw one sheet per tree, clipped to the paved polygons, with depth writing off and a small depth offset so that it neither floats nor flickers. Merge the sheets of one streaming page into one draw. Allow at most 96 triangles per tree, which is 14,208 for 148 trees. This limit is chosen and has not been measured. The ground has two triangles in each 2 m cell before curbs and paving edges split them, so the box around a 5.11 by 4.16 m crown can touch 6 × 6 cells, or 72 triangles, on plain pavement. Before milestone 3 fixes the limit, count the clipped polygons at Rec. If a sheet needs more, raise the limit and report it. Do not drop pavement to fit. The sheet has no simplified version and no distance cutoff.

Render the tree beside the approved backed Arts Quad bench from the [reference set](art-reference-set.md). If the registry is absent, use `campus-bench.glb` for calibration only and report the missing approval. Any reduced tree must match the full tree within 1 of 255 per sRGB channel and with zero changed coverage bits, as the framework requires.

## Milestones

```json
[
  {
    "title": "Grow serviceberry clumps on the mapped trees",
    "goal": "Register the species with its size curve, three stem forms and bark, and show correct stems, crowns and collision at the park and recreation complex sites."
  },
  {
    "title": "Carry the tree through blossom, leaf, autumn and winter",
    "goal": "Drive white blossom, coloured new leaves, orange autumn colour and the bare form from the calendar, including early and late springs and pruned branches."
  },
  {
    "title": "Ripen the berries and stain the pavement",
    "goal": "Show berries turning from green to purple, drop them in late June, stain paved ground only, fade the stain with time and rain, and expose the fruit and stain hooks."
  },
  {
    "title": "Cover both cities at every distance",
    "goal": "Dress all 4,619 standing records in Waterloo and Kitchener, draw every one that has ground, prove identical near, reduced and flight views, and meet the triangle, memory and frame time limits."
  }
]
```

## Acceptance checks

### Shared setup

Use the framework's capture settings: 960 by 540 pixels, scale 1, seed 17, the quad case, ground level, a frozen idle player, no held keys and a 56° vertical field for fixed cameras. Positions are metres east and south, with absolute height for cameras. Angles are yaw and pitch in radians. Yaw 0 looks north and yaw π looks south. Positive pitch looks down. Unless a check says otherwise use 2027, 12:00 on the Toronto clock, Clear, wind [0,0] and calendar departures of 0 and 0 °C. These need three different controls:

- **Date.** A capture case has one `when`, so each date is its own case, for example `2027-04-29T12:00:00-04:00`, or `-05:00` for 20 November and 16 January. Where a check changes the date inside one take, call `walk.clockQA.pin(milliseconds,'Clear')` and then `walk.clockQA.unpin()` at the end. After each pin confirm that `phenologyQA.service.current().instant` equals the pinned time.
- **Departures.** Use the case fixture `seasonal-phenology` with `{march:0,september:0}`, or `walk.phenologyQA.setDepartures(0,0)` inside a take.
- **Wind.** A case has no wind field. Use the `environment-state` fixture with a global wind pin of [0,0] m/s, as the framework's checks do.

Wait for game, fonts, terrain, pose, environment-state/published, tree-framework/ready and tree-serviceberry/ready. The harness rejects a gate with no adapter, so milestone 1 must call `registerCapture('tree-serviceberry',adapter)` with `prepare`, `ready`, `observe` and `dispose`. Its ready gate resolves when the registration, the visible trees and, from milestone 3, their sheets are published. Never wait a number of frames. The case seed does not set the weather history. Fading checks use `setRain` for that.

The first two milestones of tree-framework supply the profile override, cut and repair in `walk.treeQA`. Its third supplies the forced levels and the flight recording. None exists today, and neither does any `walk.serviceberryQA`. `clockQA`, `phenologyQA` and the harness exist now.

The calendar measures each day from local midnight to local midnight, so its knots fall at 12:00 on the clock on every date used here. None of these dates has a clock change. Confirm that the fractional part of `current().position` is 0.5 before each capture.

Milestone 1 supplies the loopback control `walk.serviceberryQA` with `target(id)`, `setForm(id,form)`, `census()`, `fault(name)`, `restart()` and `reset()`. `fault('model')` removes the registration as a failed load would, and `restart()` loads and registers this item again. It does not restart the host. Milestone 3 adds `setRain(mm)`, which replaces the rain on every cohort and returns to natural rain when called with no value, `setPicked(id,share)` and `setStain(id,key)`, which gives one tree another registered stain. Milestone 4 adds `preview(id)`, which replaces w-10304243 with another inventory record at the same root, with no map height or fit. `reset()` clears all of these. They are never saved, so a reload clears them too.

- **Park** stands the player at (1121.34, 277.5), ground −3.993, yaw 0, pitch −0.10. The tree is w-10304243, map row 2393, 7.38 m north at (1121.34, 270.12). Park Wide looks from (1121.34, 5.863, 290) at yaw 0 and pitch 0.32.
- **Rec** stands the player at (779.63, 592.5), ground −3.842, yaw π, pitch 0.20, on the paved front of the Waterloo Recreation Complex. The tree is w-10352330, map row 2562, 7.9 m south at (779.63, 600.4), ground −3.49. Three more stand within 7.2 m of it. Rec Wide looks from (779.63, 7.786, 580) at yaw π and pitch 0.36. Pavement looks from (780.6, −2.5, 595) at yaw π and pitch 0.35. A bicycle rack at (778.84, 597.55) stands between the player and the tree and may cover part of the ground on the right of Pavement.

The heights come from `ground.bin` by the rule in `src/height.ts`. I read them and the points below from the map files and did not view these places in the game. Every cover sample within 1.5 m of w-10352330 is code 3, concrete. The recreation complex wall is 4.3 m from that stem, inside its 5.11 m crown radius, so the stain must be cut at the wall. The ground under the crown of w-10304243 is code 2, unpaved. Its nearest other tree is w-10304172, 4.25 m away.

1. Milestone 1. Take the Park player view and Park Wide on 16 July. Expect three stems on w-10304243, because u = 0.3712 is below 0.50. Expect stem diameters of 8.356, 6.685 and 5.431 cm at 1.3 m, a height of 6.34 m, and a crown radius of 6.34 × 0.38636 = 2.4495 m, each within 0.01 m. The stems must be separate at the ground, and the lowest leaves start at 0.22 × 6.34 = 1.395 m within one leaf length. w-10304172 at (1117.47, 271.87) also has three stems, since u = 0.0073.

2. Milestone 1. Take the Rec player view and Rec Wide on 16 July. w-10352330 has three stems (u = 0.2858) and w-10352387 has five (u = 0.5034). Row 2562 keeps its fitted radii of 8.15 × 0.51 = 4.1565 m and 8.15 × 0.627 = 5.1101 m and its height of 7 m. Query its one collider with a probe of 0.05 m radius, 1 m above ground. The collider radius is 0.346 × 0.627 = 0.216942 m, so expect contact at an offset of 0.2659 m and clearance at 0.2679 m. Call `fault('model')`, then `restart()`. During the fault the upright fallback stands at the same root with the same collider. After the restart there is one tree and one collider.

3. Milestone 1. At Park use `setForm` to show three, five and single in turn, and use `walk.treeQA` to replace the curve on this row with no fixed height at 1, 3, 8, 14, 23, 35 and 90 cm. Expect heights of 2.6, 2.6, 4.2, 5.6, 6.9, 8.0 and 9.1 m. The squared stem diameters must sum to the squared input within 0.5%. Every form keeps 288 sprays. Inspect the player view and Park Wide for cracks, hovering roots and stems crossing at the base. Reset and require the original tree.

4. Milestone 2. Take the Park player view and Park Wide on 22, 25 and 29 April, 2 May and 6 May. I is 0, 3/7, 1, 4/7 and 0, so 0, 123, 288, 165 and 0 sprays are in full flower. On 29 April, G = 6/42, so 41 sprays carry leaves at a scale of 0.35 + 0.65 × 0.142857 = 0.4429. The crown must read white in Park Wide with sky or background visible through it. In the player view individual narrow petals must be visible, and the new leaves are silvery because the record is Amelanchier canadensis.

5. Milestone 2. Take both Park views on 1, 8 and 15 October, 2 November, 20 November and 16 January. K is 0, 0.5, 1, 1, 1 and 0. Leaf sprays are 288, 288, 288, 144, 0 and 0, since shedding on 2 November is 18/36. On 15 October the blade base colour of w-10304243 is the linear mix of #e39a2f and #cc5527 at t = 0.1199, within three sRGB codes before lighting. Its neighbour w-10304172 uses t = 0.4331 and is visibly redder. In January the separate stems and fine twigs are visible with no leaf, flower or berry.

6. Milestone 2. At Park on 25 April set the departures to (2,2), then (−2,−2), then (0,0) °C. The spring moves by −4, +4 and 0 days, so the bloom peak is 25 April, 3 May and 29 April and I is 1, 0 and 3/7. In a second case on 29 April cut main branch zero through `walk.treeQA`. Its 288 / 12 = 24 sprays, flowers and sockets disappear together and 264 sprays remain, all in flower. Repair it and require 288. Check the player view and Park Wide after each step.

7. Milestone 3. Take the Park player view, Park Wide and a fixed close view 1 m from the nearest fruiting spray on 9 May, 5 June, 12 June, 19 June and 22 June. Berries are absent on 9 May and all green on 5 June. On 12 June `fruit()` reports 0.30 green and 0.70 turning. On 19 June it reports 0.70 purple and 0.30 turning. On 22 June it reports 1.00 purple. Allow 0.01 on each share. A capture camera is fixed before the take, so run once, read the spray position from `sockets(id,'fruit')` and use it in the close view's case. In the close view one cluster on 12 June shows green, red and purple berries.

8. Milestone 3. Call `setRain(0)`. Take the Rec player view, Rec Wide and Pavement at noon on 23, 27 and 30 June and 21 July. On 23 June there is no stain. On 27 June the attached share is 3/7, and cohorts 0 to 3 have opacities of 0.7286, 0.7690, 0.8095 and 0.8500 from ages of 3, 2, 1 and 0 days. On 30 June no berry remains attached and the seven opacities are 0.6071, 0.6476, 0.6881, 0.7286, 0.7690, 0.8095 and 0.8500. On 21 July all are 0. In Pavement the spots are flat, purple and 12 to 36 mm across. They must not cover the building or continue past the crown.

9. Milestone 3. On 30 June at Rec call `setRain(10)`. Cohort 6 falls to 0.85 × 16/21 = 0.6476 and cohort 0 to 0.85 × 10/21 = 0.4048. Call `setPicked` for w-10352330 with 1 and require no fruit, fallen count or stain on that tree only. Move to Park on the same date and require an empty list of covered parts for w-10304243, because the ground there is unpaved. Return to Rec, call `reset()` and then `setRain(0)`, because the natural rain differs between saves. Take Pavement, pin the clock to 29 April and then back to 30 June. The stain values must be equal and the Pavement image identical before and after. Then call `setRain` with no value to use the natural rain, and record `stain()` at the same instant under Clear and then Rain chosen by hand. The opacities must be equal. Call `fault('stain')` and require the trees to remain with one reported failure. Take the player view and Rec Wide at each site.

10. Milestone 3. Register a test profile through `registerFruitStain` with the peak on 10 July and the end on 24 July, with the species key of a test species that no city record uses, registered through the framework. Call `setStain` to give the profile to w-10352404 at (785.5, 604.48), and call `setRain(0)`. Each cohort lasts 2 days. On 17 July, 7 days in, cohorts 0 to 2 are complete, cohort 3 has fallen(3) = 0.5 and cohorts 4 to 6 are zero. View it from Rec and Rec Wide. A second registration with the same key throws and changes nothing, and so does one with an unknown species key. Dispose of it and require the original stain only.

11. Milestone 4. Run the count script and `census()` over all inventory cells in sorted order, then in reverse. `census()` reads `standing` and the form rule, not the drawn scene, because most cells have no walkable ground. It reports the drawn trees separately. Expect 2,170 Waterloo and 2,449 Kitchener IDs, 2,155 three-stem, 900 five-stem and 1,564 single trees for the extract dates in Coverage. No ID may be missing, repeated or changed by order. Held coincident records appear in the report by ID. For a newer extract, list each difference and require the sums to match its own standing rows. Take the Park player view and Park Wide after the reverse run.

12. Milestone 4. Read the Kitchener record k-5619fce7-8680-4139-a95d-42de239bb211, tree 197199, at (1718.89, 1641.04) through `standing`. That point is outside `insideWorld` in `src/geo.ts` and has no ground tile, and no Kitchener candidate is inside the walkable world today. So call `preview` with this ID at Park. Its diameter is 8 cm. Expect a height of 4.2 m, a radius of 1.55 m and five stems, because u = 0.5707. The stem diameters are 4.611, 3.919, 3.458, 2.997 and 2.536 cm, and all five colliders use the 0.085 m minimum. Take the Park player view and Park Wide on 29 April and 15 October. The new leaves are silvery, because the record has no species name, and the autumn mix uses t = 0.2925. Then call `reset()` and require w-10304243 as before. If a later build makes the real point walkable, also view the tree there from 6 m south at yaw 0.

13. Milestone 4. At Park on 29 April and at Rec on 30 June with `setRain(0)`, record the framework's flight between the two sites and the player and wide views. The distance is √(341.71² + 315²) = 464.75 m. For each recorded pose compare the full and automatic versions from the same frozen state. Require zero changed coverage bits and at most 1 of 255 difference in every sRGB channel at every pixel. Repeat for each forced level at its switching distance. The white blossom and the purple stain must be present in both versions at every height. A run that uses only the nearest level fails.

14. Milestone 4. Measure performance in the Park player view on 29 April and the Rec player view on 30 June. Time `walk.render` through a one-pixel `readPixels`, skip five warm draws and sort the next 30. Compare samples 15 and 29 with a paired run in which these IDs use the framework's upright fallback. Take the middle of three alternating pairs. Each may exceed its pair by at most 10%, the framework's allowance. Require at most 36 species calls per pass, one stain draw per visible page, 10.485 MB of item textures and the triangle limits above. Report the measured values in the result.

## Out of scope

- tree-framework owns branching, wind, drawing levels, collision, streaming and flight drawing.
- city-tree-inventory owns municipal positions, names, status, conflicts and updates. private-and-woodlot-trees and woodlots-and-understory own serviceberries on private or natural land.
- seasonal-phenology owns every date. spring-bloom-sequence owns fallen petals and the order of bloom. airborne-seeds-and-petals owns petals in the air. fall-colour owns the wider autumn. fallen-leaves owns leaf litter. winter-trees owns winter twigs and snow on branches.
- fallen-branches-and-tree-litter owns loose litter in general. pavement-grime-and-stains owns every other stain.
- hobby-foraging owns picking and eating. songbirds owns birds that feed on the fruit.
- young-planted-trees, tree-pruning-and-utility-clearance, tree-stumps-and-removals and destructible-vegetation own planting hardware, pruning, stumps and breakage.
- Footstep and berry squashing sounds stay with the footstep sound owner.
