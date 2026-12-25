# Black walnut

## Summary

This item gives 591 standing city trees, 185 in Waterloo and 406 in Kitchener, their own shape, bark, leaves and nuts. A grown tree has a short, dark, ridged trunk and a wide, airy crown of long leaves made of many leaflets. It opens its leaves late in May and is bare again by the end of October. From September green nuts the size of a small lime drop on lawns and sidewalks, roll when a foot catches them, turn black and disappear by the end of November.

## References

All pages and data were read on 24 December 2026. No footage was used. The motion here is falling and rolling, and those times come from the game's own physics code.

### Counts and sizes

- [Waterloo Street Trees layer](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0?f=json), last edited 16 September 2026. Take species, status, position and diameter.
- [Kitchener Trees layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0?f=json), last edited 9 December 2026. Take the same facts.
- [US Forest Service Urban Tree Database](https://doi.org/10.2737/RDS-2016-0005), McPherson and others, 2016. It has 91 measured black walnuts, 34 in Indianapolis and 57 in Boise. Take height, crown base, crown width and age by trunk diameter, and a wood density of 510 kg per cubic metre.
- Kitchener's 2019 crown height model, sampled at the inventory positions. Median heights were 10.7 m at 15 cm, 17.4 m at 35 cm and 20.2 m at 82 cm. Of the 35 Kitchener trees with no diameter, 34 stood 2 m or taller, with a median near 16.7 m. Small trees may pick up a taller neighbour, so use this only as a cross-check.

### Look and season

- [Long Point Basin Land Trust](https://longpointlandtrust.ca/black-walnut/), southern Ontario. "The leaves do not grow back fully until June". Leaves drop from late September to the middle of October, earlier than on other trees. Trees bear from about 15 years and best from about 30. Fruit is 4 to 7 cm across. Bark is brown or dark grey with deep interlacing ridges.
- [US National Park Service phenology page](https://www.nps.gov/articles/000/cny-treephenology-blackwalnut.htm). It leafs out later than many trees, turns yellow and sheds relatively early.
- [Iowa State University Extension](https://naturalresources.extension.iastate.edu/forestry/iowa_trees/trees/black_walnut.html). Leaves are 1 to 2 feet long with up to 23 leaflets of 2.5 to 4 inches, and the end leaflet is absent or much smaller. Twigs are stout. Fruit is 1.5 to 2 inches with a green husk that turns black. Trees are 50 to 75 feet tall and 50 to 70 feet wide.
- [Wikipedia](https://en.wikipedia.org/wiki/Juglans_nigra). An open-grown tree has a short trunk and broad crown. Bark ridges make a diamond pattern. Pith is chambered and light brown. The end bud is 8 mm, pale and silky. Male catkins are 8 to 10 cm. Crops vary from year to year.
- [Grow It Build It](https://growitbuildit.com/black-walnut-tree-facts-juglans-nigra/). Nuts fall in September and October, and the tree is among the first to turn.
- [Ellis Textiles](https://blog.ellistextiles.com/2016/09/11/black-walnut-season/), 11 September 2016. A fresh nut in its husk weighs about 90 g and a dry one about 30 g. The writer was collecting them on that date.
- [Wikimedia Commons category](https://commons.wikimedia.org/wiki/Category:Juglans_nigra). It lists a Guelph photograph of 29 July 2020, a winter tree and an autumn tree. Only file names were read. The modeller must view all three before milestone 1.

The game sources are [tree-framework](tree-framework.md), [city-tree-inventory](city-tree-inventory.md), [seasonal-phenology](seasonal-phenology.md), [fall-colour](fall-colour.md), `src/canopy.ts`, `src/trees.ts` and `src/things/physics-and-ragdoll/`.

### What exists on 24 December 2026

Built in `src/things/`: game-clock, environment-state, seasonal-phenology, material-library, level-of-detail, world-streaming, ground-surfaces, surface-weather-layer, physics-and-ragdoll, audio-system, sound-asset-pipeline and capture-harness. `src/trees.ts` draws the rows named below as general broadleaf trees.

Not built: tree-framework, city-tree-inventory, fall-colour and kick-objects. They have specs, so their functions below are planned names.

| Milestone | Needs first |
|---|---|
| 1 | Framework milestone 1, and its milestone 2 for `cut` |
| 2 | Inventory milestone 1, and the `infer` rule in the framework |
| 3 | Framework milestone 2 `setSeason`, with `leafTint` and `spray` |
| 4 | The same as milestone 3 |
| 5 | Milestone 4 of this item. Physics, ground and audio exist, but the two sound recordings do not |
| 6 | Framework milestone 3 and inventory milestone 2 |

## Player experience

It is the end of May. The maples along the trail are full, but one tree with nearly black, ridged bark still has only small yellow-green leaves. By June its long leaves hang in loose layers and coins of light reach the grass below.

In the second week of September you walk down Albert Street. Green balls lie on the lawn and one or two on the concrete. Your shoe catches one, and it rolls ahead for a few metres and stops in the grass. If you linger, another drops behind you with a thud. By the end of the month the older ones have gone black. The tree is already yellow while the oaks are green. In the last week of October it is bare, and only a few black husks remain.

Signs that it is wrong:

- The crown is a solid green ball with no sky through it.
- A leaf is one small blade, or leaflets grow with the trunk.
- The bark is pale or smooth on a grown tree.
- The tree is in full leaf in the middle of May, or still green in the middle of October.
- A sapling has nuts, or every tree carries the same number.
- Nuts lie in a neat ring, float, sink, or sit on a road or in a building.
- A nut rolls like a marble across a level sidewalk, trips the player or stops them.
- All nuts turn black or vanish on one day.

The item adds no prompt, button, score or wait.

## Behaviour and numbers

Lengths are metres, trunk diameters d are centimetres at 1.3 m above the ground, and colours are sRGB. A value marked chosen has no direct source, and its reason is given beside it.

Every random choice uses `u(...)`. This is the mixed hash written out in [fall-colour](fall-colour.md), FNV-1a with its final mixing steps, of the listed values joined by a null byte, divided by 4294967296. It is not `hash` in `src/things/material-library/catalog.ts`.

### Size by trunk diameter

| d | Height | Crown base | Crown radius |
|---|---|---|---|
| 3 | 2.8 | 1.0 | 0.60 |
| 8 | 5.2 | 1.5 | 2.20 |
| 14 | 8.0 | 2.0 | 2.90 |
| 25 | 12.5 | 2.5 | 4.20 |
| 41 | 16.0 | 2.8 | 6.00 |
| 61 | 18.0 | 2.8 | 7.20 |
| 90 | 21.0 | 3.0 | 8.60 |

These are smoothed from the Urban Tree Database medians. Those are 5 m tall by 4.5 m wide at 7.4 cm, 9.5 by 6.5 at 17.5, 13 by 7.3 at 25.4, 16 by 12.4 at 35.3, 16 by 14 at 58.4 and 21.5 by 17.6 at 94.5 cm. The 3 cm row is raised from 1.5 m to 2.8 m, chosen because planted saplings are taller than seedlings.

Interpolate between rows. Below 3 cm and above 90 cm keep the end row's crown and use the true stem. A height from the present map replaces the curve height and scales the crown base with it. It does not change the radius.

### Which size a tree gets

1. A recorded diameter above 0 wins. This covers 508 trees, 137 in Waterloo and 371 in Kitchener.
2. With a map height H and no diameter, use the framework's inverse, d = clamp((H − 2.36)/0.332, 3, 90). This covers 9 trees, all in Waterloo.
3. With neither, draw d from the table below at `u(id, 'walnut-diameter')`, with linear interpolation. This covers 74 trees, 39 in Waterloo and 35 in Kitchener.

| Share | 0 | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 | 1 |
|---|---|---|---|---|---|---|---|---|---|
| d | 2 | 4 | 9 | 19 | 34 | 56 | 73 | 81 | 109 |

The table holds Kitchener's measured quantiles and serves both cities. All 48 unmeasured Waterloo trees stand on streets, while its measured ones are mostly young park plantings, so using the table there is an inference. Mark every result of rules 2 and 3 `inferred`.

After the rules, 152 trees are under 15 cm, 204 are from 15 to under 35 cm and 235 are 35 cm or more. That adds to 591.

### Branches

| d | Limbs | Side branches on each | Shoots on each | Leaf clusters N |
|---|---|---|---|---|
| 3 | 3 | 1 | 1 | 9 |
| 8 | 5 | 2 | 2 | 60 |
| 14 | 6 | 4 | 2 | 144 |
| 25 | 8 | 5 | 2 | 240 |
| 41 and more | 8 | 6 | 2 | 288 |

Each shoot carries 3 clusters, so the last row is 8 × 6 × 2 × 3 = 288. A part that first appears in one row grows evenly from the row above. Draw it once it is a tenth of the way between the rows. These counts are chosen to give an open crown inside the framework's triangle limit.

- Limbs alternate, each turned 137.5 degrees from the one below. Limb i, counted from 0 at the bottom, starts at 0.7 × (i + 0.5)/L of the live crown height, where L is the number of limbs. Variant B adds 70 degrees and uses other small offsets of up to 10 degrees.
- Angles from vertical run from 65 degrees at the lowest limb to 25 degrees at the top one. Crown radius multipliers are 0.70, 1, 0.95, 0.70 and 0.15 at 0, 0.25, 0.5, 0.75 and 1 of the live crown. Both sets are chosen for a broad round top on a short trunk.
- Shoots are 0.008 m thick at the tip. This is chosen for a stout twig and does not change with d.
- Keep the framework's wind weights of 0.16, 0.24, 0.32 and 0.28, and its root flare. Set wood density to 510 kg per cubic metre.

### Bark and twigs

Young bark is #8f887e. Old bark is #5a5149, with deep dark furrows between ridges that join in long diamonds. A diamond is 0.10 to 0.20 m tall and the furrows are up to 0.02 m deep on a stem of 40 cm, chosen so the pattern reads from 5 m. Mix the two in linear light by clamp((s − 6)/19, 0, 1), where s is the stem diameter in centimetres at that point. The mix is 0 at 3 cm, 0.1053 at 8 cm, 0.4211 at 14 cm with #7c756c, and 1 from 25 cm.

Twigs are #8a7a63 with large pale leaf scars and a pale silky end bud 8 mm long. Chambered pith shows only on the end of a broken twig.

### Leaves

A leaf is 0.45 m long with 17 leaflets. There are 8 pairs, each leaflet 85 mm by 28 mm with a finely toothed edge and a drawn-out tip, and one end leaflet of 40 mm. All sizes but the last lie in the referenced ranges, and the last is chosen as "much smaller".

Each cluster is 3 folded spray cards 0.9 m wide, with 7 whole leaves on each. The full tree has 288 × 3 × 7 = 6,048 leaves of about 0.0255 m². That is 154 m² over a crown disc of 113.1 m², or 1.36 layers, so light comes through. Leaf size never changes with d.

Summer colour is #6f9150 and opening colour is #a9b65a. Both are chosen as a yellow-leaning green beside the framework's #759856.

### Calendar

All dates are for a year with no temperature shift.

| Event | Date | Owner |
|---|---|---|
| Leaves start to open, G = 0 | 10 May | existing record |
| Catkins start, peak, end | 13, 20 and 27 May | existing record |
| Full leaf, G = 1 | 4 June | existing record |
| Colour starts, K = 0 | 20 September | existing record |
| Fully turned, K = 1, and leaf fall starts, D = 0 | 4 October | existing record |
| Bare, D = 1 | 25 October | existing record |
| Nuts start to fall | 5 September | new record |
| Last nut down | 15 October | new record |

The existing record already gives late leaves and an early drop. It lets nuts fall only from 24 September to 1 October, which misses most of the September in the wish. So register one record of this item's own and change no existing one.

- Owner `tree-black-walnut`, key `long-nut-drop`, base `black-walnut`, name `Black walnut with a six week nut drop`, no aliases.
- Release `[[[8,30],[9,5],[10,15]]]`, and all five provenance fields filled.

The first release date has no visible effect. Nuts fall from the second date to the third. The end date matches the sourced end of leaf fall, and the start is chosen just before the dated collecting page. The existing `resolveRecords` accepted this record in Node. Pass the full key `tree-black-walnut/long-nut-drop` to `plant` and `profile`. `identify` still returns `black-walnut`, so map that to the new key.

### Opening, autumn and winter

This item publishes leaf cover from 1 January to 1 September. Fall-colour does so from 1 September to 1 January. If fall-colour is absent, this item does so all year.

- **Opening.** Show floor(G × N) clusters with blades at 0.4 + 0.6G of full size. The opening colour has a share of clamp(1 − G/0.6, 0, 1), mixed in linear light. At noon on 20 May G = 10/25 = 0.4. A tree of N = 288 shows 115 clusters at 0.64 of full size in #869f53.
- **Autumn.** [fall-colour](fall-colour.md) places this tree in its yellow-pinnate group. If it is absent, mix summer to #aeb04a while K rises to 0.5, then to #dab83a at K = 1, and show floor((1 − D) × N). At noon on 14 October D = 10/21, so 150 of 288 clusters remain.
- **Winter.** Show twig cards with buds and scars on every cluster position. Snow belongs to winter-trees.
- **Catkins.** Trees of 15 cm or more show hanging catkins of 90 mm in #a9b45a, at most one on each shoot. Show floor(flower value × N/3). For N = 288 that is 0 on 13 May, 54 on 17 May, 96 on 20 May and 0 on 27 May.

### Nuts on the tree

- The bearing share is p = clamp((d − 15)/20, 0, 1). It starts at 15 cm and is full at 35 cm. Trees of 15 and 30 years measured about 17.5 and 35 cm, and those are the sourced ages for first and best crops.
- The yearly crop is y = 0.4 + 0.6 × `u(id, 'crop', year)`. This range is chosen so that crops vary but no large tree is empty.
- The tree carries Q = floor(96 × p × y) nuts, in pairs. Nut j uses pair socket floor(j/2), on limb floor(j/2) mod L. The limit of 96 is chosen for the triangle budget. A real large tree can bear many more.
- A nut is a slightly long ball 0.056 m across, with a mass of 0.090 kg. Length varies by up to 5 percent. It has a dull, finely dotted green skin and no visible seam.
- Nuts grow evenly from noon on 5 June to noon on 1 August. At noon on 16 July they are 41/57 = 0.7193 of full size, or 0.0403 m. They are #7d9b4b until noon on 10 August and mix to #a2ad4f by noon on 5 September. These growth and colour dates are chosen, do not shift, and fit fruit that is ripe in September.

In 2026, 428 trees bear 22,352 nuts and 163 bear none.

### Which nut falls when

Sort nuts by `u(id, 'fall', j)`, then by j. The k-th nut in that order, counted from 0, falls (k + 0.5)/Q of the way through the 40 days from noon on 5 September to noon on 15 October. Half are down by 25 September. If the annual shift moves the season, every fall time moves with it.

### Where a nut lies

1. Its first place is at angle a = 2π × `u(id, 'angle', j)` and distance r = R × sqrt(`u(id, 'radius', j)`), where R is the crown radius. That is x = trunk x + r cos a and z = trunk z + r sin a. This spreads nuts evenly under the crown.
2. Reject the place if it is within 0.3 m of the trunk axis, in water, in a building, on ground code 5 (vehicle pavement) or within half the width of a road, service, aisle, driveway, approach or rail row. Sidewalks, trails and grass are allowed. A rejected nut falls but is not drawn on the ground.
3. On a sidewalk, which is ground code 3, steeper than 4 percent, step 0.25 m along the horizontal part of the `groundAt` normal, which points downhill. Stop when the slope is 4 percent or less, after the first step that leaves code 3, when the next step would be rejected, or after 12 steps. `slope` is in degrees, so 4 percent is 2.291. Nuts on trails, code 2, do not step, because they get the grass resistance below.
4. Rest it on the height and normal from `ctx.ground.surfaces.groundAt(x, z)`, with a fixed turn from `u(id, 'turn', j)`.

A nut stays for 14 + 28 × `u(id, 'life', j)` days. This is chosen to cover squirrels, people and mowing, none of which is simulated here. The last one is gone by 26 November, or 30 November in the latest year. The husk keeps #a2ad4f until it is 2 days old, then mixes evenly to #2e251c by 12 days. At 7 days it is #7a813c. Both ages are chosen from the sourced change from green to black. After 12 days the skin is also dull and slightly sunken.

### Rolling

Nuts on the ground are drawn as instances. When a person comes within 1.5 m, the nearest nuts become real bodies in `ctx.physics.bodies`. At most 12 are live. Once a body is asleep and every person is over 3 m away, it returns to the instances at its new place. The game keeps that place until the page is reloaded.

A person here is the player on foot, or a resident in `crowd.selected`, the list of at most 43 drawn residents (26 on mobile) in `src/crowd.ts`. Those rows give a position and no speed, so take speed and direction from the change of x and z between two updates, and ignore a step over 1 m as a jump.

| Setting | Value | Why |
|---|---|---|
| Shape | sphere, radius 0.028 m | the nut size |
| Mass | 0.090 kg | sourced |
| Material `husk` | friction 0.6, rebound 0.20 | chosen for a soft husk over a hard shell |
| Accepts | `['world']` only | it meets ground and walls and never blocks a person |
| Resistance on ground code 3 | 35 rad/s² | slows by 35 × 0.028 × 2/7 = 0.28 m/s² |
| Resistance on every other code | 140 rad/s² | slows by 1.12 m/s² |

Both resistances are chosen so that a nut goes a short way on concrete and hardly moves in grass. Choose them by `groundAt(...).code`, because physics itself treats lawn (1) and park trail (2) alike as `turf`. Resistance is fixed when a body is registered. When a nut crosses between surfaces, register it again with the same position, velocity and spin and the other value. Do this in the feature's `update`: remove the old body first, because the same ID is refused inside a physics step or event. `registerBody`, `material`, `impulseAt` and `remove` return `{ok: false, reason}` instead of throwing, so check `ok` each time. If a body is refused, draw that nut as an instance.

Physics has no water barrier for these bodies. If `ctx.physics.wet` is true at a rolling nut, remove it as sunk until reload.

I ran the existing solver in Node with these values. This was not a run of the game.

| Case | Result |
|---|---|
| At rest on a hard slope of 0, 2 or 3.5 percent | stays within 0.003 m, asleep after 0.508 s |
| At rest on a hard slope of 4.5 percent | rolls 0.47 m in 5 s |
| At rest on a hard slope of 8 percent | rolls 3.50 m in 5 s |
| Pushed at 1.4 m/s on level pavement | 1.810 m, asleep at 4.05 s |
| Pushed at 0.6 m/s on level pavement | 0.336 m |
| Pushed at 1.5 m/s down 2 percent | 4.149 m, asleep at 8.12 s |
| Pushed at 1.4 m/s on level grass | 0.471 m, asleep at 1.375 s |
| Dropped 6 m on road | lands at 10.85 m/s after 1.106 s, bounces 0.117 m |
| Dropped 6 m on grass | lands at 10.85 m/s, bounces 0.060 m |

**A foot meets a nut.** When a person moving at 0.30 m/s or more comes within 0.29 + 0.028 = 0.318 m of a nut's centre, measured on the ground, the nut gets min(1.5, their speed) m/s. The direction is the unit sum of the walking direction and the direction from the person to the nut, so it rolls ahead and to the side. If that sum is zero, use the walking direction. A nut can be pushed once every 0.35 s, chosen as about half a walking cycle. The 1.5 m/s cap is the one in [kick-objects](kick-objects.md). When that item is built it owns this push and this item's rule is removed. That handover needs a change here too: its bodies use the physics group `thrown` with no `accepts` list, and its search does not see world-only bodies. The person's own speed never changes.

**A nut falls in view.** The game clock runs at real speed, and a tree of 96 nuts drops only about 2.4 a day. So two things start a visible fall while the player is within 40 m of the tree.

- **On time.** The clock passes a fall time in ordinary ticks, not in a skip, sleep or date jump.
- **Brought forward.** Between noon on 5 September and noon on 15 October, once the player has stayed within 40 m of trees with nuts for 60 s, and then at most every 90 s, the next nut in the fall order of the nearest such tree falls now. Measure this with the host frame's `elapsed`, so it also works while the clock is held. The nut counts as fallen, with age 0 at that moment, until reload. The times are chosen so that a passer-by sees none and someone who lingers sees a few.

In both cases the nut leaves its own socket as a body and lies where it stops. It waits while anyone is within 0.4 m of its path, so it never passes through a head. If the first place of that nut is rejected by rule 2, it uses the same drop and is removed as soon as it sleeps. After sleep, a date jump or a reload, nuts are placed at their computed places without a fall.

**Sound.** Play a dull thud on grass and a short hard knock on pavement for an impact above 0.5 m/s. Each is one recorded cue of 0.3 s or less with three takes. Scale the level by speed/12, capped at 1. Play them with `sound.service.register` on the `effects` bus and a loader from `sound.assets.loader`. No such recordings exist. The shipped sound manifest is `pending` and holds only creek, feet, hall, park and road, and the game plays a clip only once its delivery and the manifest are `reviewed`. So milestone 5 must add both cues through `tools/things/sound-asset-pipeline/` and have them reviewed. Until then falls are silent and `walnut: sound` is reported once. Rolling itself is silent. The speed limit is chosen so that a pushed nut does not click at every small bounce.

## States and edge cases

- **Computed, not accumulated.** Leaves, catkins, nuts on the tree and nuts on the ground come from the date. A sleep or a date jump gives the same scene as arriving normally. Only pushed places and nuts that fell in view, on time or brought forward, differ, and only until a reload. A nut brought forward does not fall again at its own time.
- **Frequent updates.** Phenology publishes whenever the game time changes. Recompute only when its value has moved by 1/288 of a day, the step fall-colour uses, or a fall time or an age limit has passed.
- **New year.** Phenology's seed value stays at 1 until 31 December and returns to 0 on 1 January. Show nuts on the tree only from 5 June to the end of the fall, so none appear in January. No ground nut lives past 30 November.
- **The game's own year.** Phenology works out a yearly shift from the weather. By the fall-colour spec it is +1 day for autumn 2026, so in normal play every autumn and nut date here is a day later. The checks force it to 0. The 2026 spring shift is not worked out here. Fall-colour also gives each tree its own fixed offset of up to 4 days for colour and leaf fall, never for nuts.
- **Annual shift.** The nut dates move by up to 4 days with the autumn shift, because the middle date of the record is in September. The spring dates move with the spring shift.
- **Other walnuts.** The inventories also hold 11 standing butternuts and 13 English walnuts. This item does not draw them.
- **Neighbouring records.** `w-10352334` and `w-10352437` are both nearest to map row 2785, but neither is that row. They must not take its height.
- **Bad sizes.** Null or zero is missing. A negative or non-finite diameter fails before publication and the previous tree stays.
- **Cut limb.** Its shoots, leaves, catkins and hanging nuts go together. Nuts already on the ground stay. Fall times of the other nuts do not change.
- **Dead or removed.** A dead standing tree shows wood and bark and bears nothing. Stumps, removed and planned trees show nothing. Their ground nuts go at the same time.
- **Trees under wires.** At least 44 Kitchener trees have a wire recorded, 23 single phase and 21 three phase. The framework's crown fit and wire cuts win over the curve. Shorten shoots and keep whole leaves.
- **Contact.** The framework's one trunk circle stops people and vehicles. On some old trees the drawn foot is wider than that circle. Report those trees to the framework owner and do not add a second collider.
- **Vehicles.** Nuts do not touch tires, dent cars or cause skids. None is drawn on a road.
- **Falling on people.** Nuts cause no damage and no slip. The existing damage formula gives 0 points even for an 8 m drop.
- **Ground not loaded.** `groundAt` returns null when the tile is missing from `tiles`. Leave the nut pending and try again on `groundChanged`. If the tile is loaded and the result is still null, reject the place.
- **Snow.** Hide a nut when `snowDepthM` from surface-weather-layer is above 0.056 m, its own height.
- **Too many nuts nearby.** If more than 12 lie within 1.5 m, the nearest 12 are live and the others stay still until one is freed.
- **Ground handed over.** `claimGround(owner)` gives the display to fallen-branches-and-tree-litter. Instances and bodies of this item go in the same frame. A second claim throws. The disposer gives the display back.
- **Startup errors.** An error from any `setup`, or a `requires` name that is not installed, stops the whole game from starting. So catch load, registration and calendar errors inside `setup`, report them and return normally. Catch inside `update` as well, because an error thrown there makes the host release this item and everything that requires it. Make `requires` a getter that lists only installed features, tested with `installed(id)`.
- **Missing parts.** If a mesh fails, use the framework's spreading broadleaf at the same root, size and collider and report `walnut: fallback` once. If the textures fail, use the framework's cells with this item's colours, and hide catkins and nuts. Without tree-framework, draw nothing and report `walnut: no framework` once.
- **Missing calendar record.** If `register` throws, use the existing `black-walnut` key and its dates for the leaves, hide the nuts and report `walnut: base calendar` once.
- **Missing physics or sound.** Without physics, nuts lie still and falls are not shown. Without sound, nothing else changes. Report each once.
- **Restart.** Remove the subscription, all bodies, the material, the record and the species, in that order, before adding new ones. Physics refuses to remove a material that a body still uses. Number each start and discard a late load whose number is old.
- **Save and reload.** Save nothing.

## Interfaces

Put code in `src/things/tree-black-walnut/`, Blender scripts and the coverage script in `tools/things/tree-black-walnut/` and exports in `public/assets/things/tree-black-walnut/`. Register once through `thing.ts` and release everything through the host's cleanup.

### What it uses

- **tree-framework.** `registerSpecies` for `juglans-nigra`, `setSeason(id, revision, channels)`, which counts revisions for each owner and takes no owner argument, and `sockets(id, role)` for nuts and test cameras. Read removed limbs from its change receipts. The game itself cuts with `updateTree`. `cut` is only a test control on `walk.treeQA`.
- **city-tree-inventory.** `standing(rect, signal)`, whose handles must be released, filtered here by species key. If it is absent, bind only the check trees from a small test table.
- **seasonal-phenology.** `identify`, `plant`, `current`, `at`, `subscribe` and one `register` call. `subscribe` does not call the listener at once, so read `current()` first. Its listener errors are swallowed, so catch and report them here.
- **fall-colour.** Leaf colour and cover from 1 September to 1 January.
- **ground-surfaces and surface-weather-layer.** `groundAt`, `tiles`, `groundChanged` and `snowDepthM`. `ctx.plan` gives streets and buildings, and `ctx.physics.wet` gives water.
- **physics-and-ragdoll.** One material and at most 12 bodies in `ctx.physics.bodies`. List it in `requires`, so that `bodies` is set before this item starts.
- **audio-system and sound-asset-pipeline.** Two new cues, not yet recorded.
- **material-library and level-of-detail.** The vegetation finish through `registerFinish`, and `registerPart`.

Three needs go beyond the framework spec. Sibling tree specs ask for the same ones, so build each once in the framework.

1. A species size rule `infer(record)`, which holds rules 2 and 3.
2. A `leafTint` multiplier for each tree. The largest factor here is 2.50, for red at G = 0.
3. A `spray` channel for each tree with its own count, size and colour, for twig cards, catkins and nuts.

### What it provides

`ctx.get('tree-black-walnut')` returns these functions.

| Function | Result |
|---|---|
| `describe(id)` | Raw name, diameter, variant and size rule, each marked recorded or inferred |
| `season(id, instant)` | Leaf, catkin and hanging nut counts, blade share, nut size and colour |
| `sizeFor(d)` | Height, crown base, crown radius and N |
| `groundNuts(id, instant)` | Nut number, place, age and colour of each nut on the ground |
| `nutRelease(id, from, to)` | Nuts that fell between two instants, with sockets. Reversed instants throw |
| `claimGround(owner)` | Hands the ground display to one owner and returns a disposer |
| `coverage()` | Counts by city, size rule and nut bearing |

An unknown ID or non-finite instant throws and names the value. These are offers, not working connections. **Fallen-branches-and-tree-litter** can take the ground nuts. **Squirrels-and-chipmunks** can read `groundNuts` and the framework's sockets. **Kick-objects** can take the push.

### Existing code to keep

Delete nothing. Keep the map rows, `src/canopy.ts`, `src/trees.ts`, the phenology catalogue and all other trees. Bound trees leave the old generator through the framework.

### Test control

Milestone 1 adds `registerCapture('tree-black-walnut', adapter)`, only when `'__take' in window`. It also adds one getter, `walnutQA`, beside `phenologyQA` in `src/main.ts`, for loopback pages only. `ready('ready')` means the named trees are drawn, and any other name throws. It must not wait for a feature `update`, because none runs before the first tick.

| Function of `walk.walnutQA` | Milestone | Effect |
|---|---|---|
| `bind(row, {id, diameter, height, species, status})` | 1 | Temporary replacement. No height means the curve height |
| `variant(id, value)`, `observe(id)`, `restore()` | 1 | Set a variant, read one tree, undo every change |
| `cut(id, limb)` | 1 | Calls `walk.treeQA.cut`, from framework milestone 2 |
| `fail(name)` | 1, 3, 5 | Arms one failure for the next start: `mesh`, `texture`, `calendar`, `physics` or `sound` |
| `restart()`, `stop()`, `hold()` | 1 | Restart or stop only this item, inside its own code, because `walk.things.restart` restarts every feature. `hold` keeps the next asset load back and returns its release function |
| `published(after)` | 1 | Resolves when a revision above `after` is drawn, and rejects after 600 ticks, because the harness replaces `setTimeout` |
| `wood(on)` | 2 | Hides leaves, catkins and nuts |
| `at(instant)` | 3 | Sets this item's season without moving the game clock |
| `nuts(id)` | 4 | Hanging nuts with sockets, and ground nuts with places, ages and colours |
| `place(id, j, x, z)` | 5 | Puts one ground nut at a test place until `restore()` |
| `push(id, j, vx, vz)`, `bodies()` | 5 | Push one nut, and list live bodies with position, speed and sleep state, plus the visible falls and requested cues since readiness with their ticks |
| `timer(clock)` | 6 | Times season updates with a supplied native clock |

An unknown row, ID, name or value throws and changes nothing. `at` passes the same instant to fall-colour's test control when that item is installed. `observe` returns the revision, height, crown base, radius, N, counts, bark mix, variant, calendar key, level, triangles, collider radius, reports and number of live registrations.

## Coverage

Only Waterloo status Existing and Kitchener status ACTIVE count.

| | Waterloo | Kitchener | Both |
|---|---|---|---|
| Standing trees | 185 | 406 | 591 |
| Diameter recorded | 137 | 371 | 508 |
| Mean recorded diameter, cm | 18.34 | 38.46 | 33.03 |
| Median recorded diameter, cm | 14 | 34 | 29 |
| Largest, cm | 130 | 109 | 130 |

The wish's average of 38 cm is right for Kitchener only.

Waterloo has 122 park, 59 street, 3 facility and 1 cemetery trees. Bechtel Reserve Park has 40. In Kitchener 271 stand in city parks, 71 on lawns and 21 on boulevards. Hofstetter Park has 34, Eby Park 29 and Charles Best Park 26.

| Clause of the wish | Where it is covered |
|---|---|
| City trees and sizes | Milestones 1, 2 and 6 |
| Late leaves and early drop | Milestone 3 |
| Green husked nuts in September | Milestone 4 |
| Nuts rolling on sidewalks | Milestones 4 and 5 |
| Old yard trees | private-and-woodlot-trees places them. It uses this species, `sizeFor` and the nut rules |

Today's walkable ground holds 40 of these trees, all in Waterloo, 16 on streets, 21 in parks and 3 at facilities. Of these, 37 have a map row. The other three are `w-10121725`, `w-10352334` and `w-10352437`. In 2026, 31 of the 40 bear 1,306 nuts. The ground there holds 610 nuts at 13:00 on 25 September and about 895 at the peak on 14 October. The other 551 trees appear when their ground is installed, with no change to this item.

Write `tools/things/tree-black-walnut/coverage.mjs` to print these totals from the inventory's pinned release, with the size rule and crop of each tree.

## Art direction

**Outline.** A grown tree is broad and round on a short dark trunk, with sky between its layers. A sapling is a thin stem with a few very long leaves. In winter stout twigs curve up at the ends.

**Distance.** From 2 m the viewer sees leaflets, bark ridges and pairs of nuts. From 30 m the crown looks feathery and the trunk nearly black. From the flight the crown is light yellow-green, and turns yellow and bare before the maples.

**Surfaces.** Use the vegetation family of [material-library](material-library.md) with no metal and a leaf cutout of 0.43. Roughness is 0.66 for leaves, 0.90 for bark, 0.75 for a fresh husk and 0.90 for a black one, chosen for matte bark and a slightly waxy fresh husk. Wear is limited to bark cracks, a few torn leaflets and dents in black husks. There is no text.

Build variants A and B at three levels, which makes 6 level files. The framework chooses the variant. The nearest level has these triangles at full size.

| Part | Count | Triangles |
|---|---|---|
| Trunk | 12 sides, 12 sections | 288 |
| Limbs | 8, with 8 sides and 4 sections | 512 |
| Side branches | 48, with 5 sides and 2 sections | 960 |
| Shoots | 96, with 3 sides and 1 section | 576 |
| Fork collars and root flare | 8 × 16 and 200 | 328 |
| Leaves | 288 × 3 folded cards of 4 | 3,456 |
| Twig or catkin cards | 288 × 2 | 576 |
| Hanging nuts | 96 × 12 | 1,152 |

The total is 7,848, under the framework's 8,192. The middle level has 640 for wood, 96 × 8 = 768 for leaf sprays, 96 × 2 = 192 for twigs and 48 × 4 = 192 for nut pairs. The total is 1,792, under 2,048. The farthest level is 8. A ground nut has 80 triangles near and 20 far, so the peak of 895 costs at most 71,600. All 40 trees at the nearest level would cost 40 × 7,848 = 313,920 triangles in a pass.

- **Draw calls.** At most 2 variants × 3 levels × 2 = 12 for the trees in each pass, and one for each of the two nut levels, so 14.
- **Textures.** One set of three 2,048 square maps in the framework's 16-cell layout. It costs 16.777296 MB in BC7 or ASTC, or 67.108860 MB uncompressed. The cells are two leaf sprays, one opening spray, one underside, budded twig, catkin, young bark, ridged bark in two cells, root flare, cut wood, green husk, black husk, two merged sprays and one shared mask. A card 0.9 m wide over 504 pixels gives 1.79 mm per pixel, so a leaflet is about 47 by 16 pixels.
- **Mips.** Keep leaf cover at the 0.43 cutoff within 2 percentage points of full size down to the 8 pixel mip.
- **Download.** At most 3 MB for models and compressed maps, chosen as 0.5 MB for each level file. The two sound cues add at most 0.1 MB, chosen for six short mono takes.
- **Processor time.** At most 0.5 ms for one season update of all loaded trees and nuts, chosen to stay a small part of a 16.7 ms frame. At most 12 live bodies.

These are design budgets. Nothing has been built or timed. Before milestone 1 is accepted, the builder must record the current draw calls, frame time and texture memory at Trail and Albert on Ralph.

Render each variant and one green and one black nut beside the approved backed Arts Quad bench from the reference set. Until that set exists use `public/assets/campus-bench.glb`, and label the image calibration only.

## Milestones

```json
[
  {
    "title": "Open black walnut beside the trail",
    "goal": "Deliver the species in two variants with a short ridged dark trunk, broad airy crown, long leaves with many leaflets and the size table, bound to the real trail tree, with fallback, restart and test control."
  },
  {
    "title": "Honest sizes from sapling to old tree",
    "goal": "Resolve every inventory name, give unmeasured trees a marked size from their map height or the measured quantiles, and make saplings, middle trees and old trees look their age."
  },
  {
    "title": "Late leaves, catkins and early bare crown",
    "goal": "Register the calendar record, open small yellow-green leaves in late May, hang catkins on grown trees, follow the shared yellow autumn and be bare by 25 October."
  },
  {
    "title": "Green husked nuts on trees, lawns and sidewalks",
    "goal": "Grow a seeded crop on trees of 15 cm and more, drop it through September and early October, place nuts on real ground, darken them and clear them by the end of November."
  },
  {
    "title": "Nuts that drop, thud and roll underfoot",
    "goal": "Turn nearby nuts into light physics bodies that roll from a foot and down steep pavement, show falls from their real sockets with sound, and never block or trip anyone."
  },
  {
    "title": "All 591 trees at every distance",
    "goal": "Bind every standing record in both cities, supply the middle and farthest levels with image parity from the ground and in flight, and meet the triangle, draw call, texture and time limits."
  }
]
```

## Acceptance checks

No check below has been run in the game, because the framework and this item do not exist. Expected numbers were worked out in Node from the current code, the map file and the inventory rows read on 24 December 2026. The places were tested there with the current collision code. They are dry, unblocked and outside buildings. Nobody has looked at these views in the game.

### Shared setup

Use the capture setup of tree-framework: headless Chrome with Metal on Ralph, 960 by 540 pixels at scale 1, empty storage and reduced motion. Milestone 1 writes the driver `tools/things/tree-black-walnut/check.mjs`, modelled on `tools/world/findings/spec-tree-framework/baseline.mjs`. For each take it copies the `quad` case from [capture-harness](capture-harness.md), with seed 17, and replaces these fields.

- `pose`: the player position below as [x, z, yaw, pitch].
- `when`: the date and Toronto time, with `-04:00` in summer time and `-05:00` in winter. The harness accepts whole minutes only.
- `sky`: Clear. `inputs`: empty unless a check names a key, with every key released before the end. `ticks`: an even number, enough for the last step at 60 each second.
- `cameras`: `player` and the fixed cameras of that check.
- `fixtures`: `game-clock` with the same instant, `environment-state` with sky Clear and wind [0,0] m/s, and `seasonal-phenology` {march 0, september 0}.
- `wait`: the four standard gates, `environment-state/published`, `tree-framework/ready` and `tree-black-walnut/ready`.

A case has one date, so use a separate take for each date unless a check says `at`. The driver makes changes after readiness. After each one it awaits `published(after)` and one draw. Times are seconds after readiness.

Nothing moves by itself in a take. The driver must call `boundary({tick, views})` for every tick, 60 to a second, also while it waits for `published`. Preparing a case draws a still state without running any feature's `update`. The `game-clock` fixture also holds the game date still, so ticks move the player and bodies but not the calendar. Check 14 shows how to start the clock.

`fixtures` cannot set the offset fall-colour gives each tree, which is +0.33 days for `w-10305262` and +0.68 days for `w-10129901`. When that item is installed, call `walk.fallColourQA.offset(id, 0)` for both trees after readiness in every check from 1 September to 31 December.

Coordinates are metres east and south, camera heights are absolute, and angles are yaw and downward pitch in radians. Fixed cameras have a 56 degree vertical field.

- **Trail.** The player stands at (286.81, 677.21), ground 0.251, yaw 1.25, pitch −0.12. `w-10305262`, map row 1331, stands 12 m ahead at (275.72, 672.62), ground 0.671. It is 37 cm with a map height of 11.46 m. The avatar covers part of the low trunk.
- **Trail Wide.** A camera at (290, 14, 690), yaw 0.70, pitch 0.32.
- **Bark.** A camera at (275.72, 1.971, 674.12), yaw 0, pitch 0. It is 1.5 m south of that trunk and 1.3 m above its ground.
- **Albert.** The player stands on the sidewalk at (1131.61, 9.40), ground 3.493, yaw 2.072, pitch 0.10. `w-10129901`, map row 624, stands at (1128.09, 13.37), 119 Albert Street. It has no diameter and a map height of 12.54 m. Its top is out of frame.
- **Albert Tree.** The player stands on vehicle pavement at (1119.60, 4.88), ground 3.165, yaw −2.356, pitch −0.10. The crowns of map rows 572 and 32 may cover part of the upper crown.
- **Albert Wide.** A camera at (1128.09, 20, 40), yaw 0, pitch 0.50.

Measure colours before lighting, and require each sRGB channel within 3 codes. Sizes must agree within 0.001 m, and nut places within 0.01 m.

### Checks

1. **Milestone 1, player view.** At Trail on 16 July 2026 at 13:00, capture Trail and Bark at 0 s. Expect height 11.46 m, crown radius 4.20 + 1.80 × 12/16 = 5.55 m and N = 288. The curve gives height 15.125 m and base 2.725 m, so the drawn base is 2.725 × 11.46/15.125 = 2.0647 m. The collider radius is 0.3351 m. Bark is fully old, #5a5149, with ridges that join in diamonds. Leaves are 0.45 m long with 8 pairs of leaflets. No card edge shows and sky is visible through the crown.

2. **Milestone 1, wide view.** From Trail Wide on the same date, bind row 1331 with no height at 3, 8, 14, 25 and 41 cm at 1, 2, 3, 4 and 5 s. Expect heights 2.8, 5.2, 8.0, 12.5 and 16.0 m, radii 0.60, 2.20, 2.90, 4.20 and 6.00 m, N = 9, 60, 144, 240 and 288, and bark mixes 0, 0.1053, 0.4211, 1 and 1. A leaf keeps its size in all five. Restore at 6 s and expect the image from 0 s.

3. **Milestone 1, edge case.** At Trail on the same date, cut limb 0 at 0 s. Expect 288 − 36 = 252 clusters and no moved limb. At 1 s restore, then bind diameter −1. Expect one error and an unchanged tree. At 2 s call `fail('mesh')` and `restart()`. Expect the framework's spreading tree at the same root, collider radius 0.3351 m, the report `walnut: fallback` once and a player who can still walk. At 3 s call `hold()`, `restart()`, `stop()` and `restart()`, then release the held load. Expect one live registration and one tree. Capture Trail and Trail Wide at each step.

4. **Milestone 2, player view.** At Albert Tree on 16 July 2026 at 13:00, expect d = (12.54 − 2.36)/0.332 = 30.663 cm, marked inferred. Expect crown radius 4.20 + 1.80 × 5.663/16 = 4.837 m, N = 288 and a drawn base of 2.3787 m. `describe` names rule 2.

5. **Milestone 2, wide view.** From Trail Wide on the same date, bind row 1331 at 3, 20, 61 and 130 cm with no height at 1, 2, 3 and 4 s. Expect heights 2.8, 10.4545, 18.0 and 21.0 m and radii 0.60, 3.6091, 7.20 and 8.60 m. The last tree keeps a 1.30 m ring at 1.3 m with the 90 cm crown. Call `wood(true)` at each size and expect more limbs with age and stout separate shoots, not a haze.

6. **Milestone 2, edge case.** Capture Trail and Trail Wide before and after these detached tests, and expect no changed pixel. A record with neither size and u = 0.5 gives 34 cm. With u = 0.925 it gives 73 + 8 × 0.5 = 77 cm. `w-10352334` stays 19 cm and `w-10352437` stays 7 cm, and neither takes the height of row 2785. Butternut and English walnut names give no tree here. A null and a zero diameter are both treated as missing.

7. **Milestone 3, player view through the year.** At Trail, take `w-10305262` at noon on these dates in 2026.

   | Date | Expected |
   |---|---|
   | 16 January | 0 leaf clusters, 288 twig cards with end buds, no nuts |
   | 10 May | G = 0, still bare |
   | 20 May | 115 clusters, blades at 0.64, #869f53, 96 catkins |
   | 4 June | 288 clusters, #6f9150, no catkins |
   | 27 September | K = 0.5, 288 clusters |
   | 4 October | K = 1, D = 0, 288 clusters |
   | 14 October | D = 10/21, 150 clusters |
   | 25 October | 0 clusters |

   Autumn colour is the value fall-colour publishes. Without that item it is #aeb04a on 27 September and #dab83a on 4 and 14 October.

8. **Milestone 3, wide view.** From Trail Wide at noon on 28 May 2026 expect G = 0.72 and 207 clusters. From the same camera on 14 October the crown is thin and yellow. From Albert Wide on 25 October `w-10129901` is bare.

9. **Milestone 3, edge case.** Use a case dated 16 January 2026 at 12:00 with Trail and Trail Wide. Call `at` for noon on 16 January, 4 June and 16 January. The first and last images are equal. Call `setDepartures(-2, 0)` on `walk.phenologyQA`, which gives a spring shift of +4 days, and expect G = 0 at noon on 14 May. Then call `setDepartures(0, 0)`, which removes the shift, `fail('calendar')` and `restart()`, and call `at` for noon on 25 September. Expect the same leaves as before, no nuts, `walnut: base calendar` once and a running game.

10. **Milestone 4, player view.** At Albert and Trail at 13:00 on these dates in 2026, call `nuts(id)`. Each tree has Q = 59. The numbers in brackets lie on ground code 2, the trail, for row 1331 and on code 3, the sidewalk, for row 624, after the downhill rule. Most of this sidewalk is steeper than 4 percent, so it moves most nuts to the lawn.

    | Date | Fallen | On the tree | Ground, row 1331 | Ground, row 624 |
    |---|---|---|---|---|
    | 4 September | 0 | 59 | 0 | 0 |
    | 10 September | 7 | 52 | 7 (4) | 7 (1) |
    | 25 September | 30 | 29 | 29 (15) | 29 (1) |
    | 5 October | 44 | 15 | 38 (17) | 38 (1) |
    | 15 October | 59 | 0 | 42 (14) | 41 (3) |
    | 25 October | 59 | 0 | 30 (7) | 29 (3) |
    | 15 November | 59 | 0 | 3 | 6 (1) |
    | 1 December | 59 | 0 | 0 | 0 |

    On 25 September, 3 nuts at each tree are still #a2ad4f and 11 are #2e251c. Row 624 nut 19 lies on the sidewalk at (1127.37, 11.97), ground 3.399, and touches it. The fallen and ground counts differ because some places are rejected and some nuts are already gone.

11. **Milestone 4, wide view.** From Trail Wide and Albert Wide on 25 September 2026 at 13:00, nuts are spread unevenly under each crown, with none on the road or inside a building. On 16 July at noon the hanging nuts are 0.0403 m across and #7d9b4b, and the ground is empty.

12. **Milestone 4, edge case.** At Trail and Trail Wide, start on 25 September 2026 at 13:00.
    - Row 1331 nut 36 has its place at (281.01, 672.44), inside a vehicle row. It is not drawn on the ground after it falls.
    - Row 624 nut 27 is moved from (1130.15, 10.88) to (1128.38, 9.99) by the downhill rule, in 8 steps.
    - Cut limb 0 of row 1331. The hanging nuts go from 29 to 25 and the ground nuts stay at 29. Restore.
    - Call `setDepartures(0, 2)`, an autumn shift of +4 days. Expect 24 fallen and 35 on the tree. Set (0, 0) again.
    - Bind row 1331 at 14.9 cm and expect no nuts. At 20 cm expect at most 24.
    - Call `at` for 31 December 2026 at 23:59 and 1 January 2027 at 00:01, both `-05:00`. Expect no nuts either time. For the 2027 crop expect 61 on row 1331 and 54 on row 624.
    - Call `claimGround('test')`. The ground nuts go. A second claim throws. Dispose and expect the same 29.

13. **Milestone 5, player view.** At Albert on 25 September 2026 at 13:00, hold the forward key from 0 s to 5 s and run 15 s. The player walks along the sidewalk at 1.93 m/s and meets nut 19, which lies 0.216 m off the walking line, after about 4.72 m, near 2.4 s. The nut leaves at 1.5 m/s, ahead and to one side. The sidewalk rises 4.3 percent that way, which is too steep for a nut to rest on. A simple slope calculation on the real ground, not the physics solver, has it climb for about 2 s, turn back down the sidewalk and stop in the grass near (1123.7, 12.3) after 7 s, 3.7 m from its start. Expect one push, a stop on ground code 1 between 1 and 6 m from the start, and sleep before 15 s. Record the solver's own path when this milestone is built and hold later builds to it. The player's speed and path are the same as in a take where `place` first moves that nut 5 m away from the line.

14. **Milestone 5, wide view and a real fall.** Use Albert and Albert Wide in a case with `when` 27 September 2026 at 12:48, and run 20 s. After readiness take `const clock = walk.clockQA.live()` and call `clock.skip({owner: 'walnut-check', id: '1', reason: 'check', untilMs: Date.parse('2026-09-27T12:48:40-04:00')})`. This releases the held clock, which then runs with the ticks. Row 624 nut 54 is due 32.5/59 × 40 = 22.0339 days after noon on 5 September, which is 12:48:48.8, or 8.8 s after the skip. Before it 32 nuts have fallen and after it 33. The nut leaves its own hanging socket and lands on the ground. With a socket h metres above the ground it lands sqrt(2h/9.81) s later, within one 1/120 s step for each second of fall. `bodies()` lists one cue request at the first impact, a thud on grass or a knock on code 3. Judge the sound itself by ear in a normal session once the two recordings are reviewed. The nut sleeps within 5 s. In a new take that starts at 12:49 it is at its computed place, (1131.68, 12.80).

    In another take at Albert on 25 September 2026 at 13:00, leave the clock held and the player still for 155 s, or 9,300 ticks. Expect exactly two brought-forward falls from row 624, nut 52 at 60 s and nut 44 at 150 s, and 27 nuts left on the tree.

15. **Milestone 5, edge case.** At Albert and Albert Wide on 25 September 2026 at 13:00, use `place` and `push` in separate takes.
    - A detached solver test on level hard ground at 1.4 m/s gives 1.810 m and sleep at 4.05 s. The same push on level grass gives 0.471 m. Allow 0.02 m and 0.05 s.
    - In the same test a nut at rest on a 3.5 percent hard slope moves at most 0.003 m, and one on 8 percent rolls 3.50 m in 5 s.
    - Place 16 nuts within 1.5 m of the player. `bodies()` never lists more than 12, and no nut disappears.
    - Read the socket of nut 54 with `nuts(id)`. Repeat the first take of check 14 with the player's `pose` directly under it, and hold the forward key from 12 s to 14 s. The nut does not fall at 8.8 s. It falls once the player is 0.4 m clear of its path.
    - Call `fail('physics')` and `restart()`. Nuts lie still at their computed places, with one report and a running game.

16. **Milestone 6, player view and totals.** Run `node tools/things/tree-black-walnut/coverage.mjs`. Expect 185 + 406 = 591 trees, 508, 9 and 74 under size rules 1, 2 and 3, and 428 trees with 22,352 nuts in 2026. On today's ground expect 40 trees, 31 of them bearing 1,306 nuts. If the pinned inventory is newer, print its counts and explain each difference by ID. Then capture Trail and Albert on 25 September 2026 at 13:00 with real bindings and with the test table on the same build, and expect equal images.

17. **Milestone 6, wide view and reduced against full detail.** At Trail on 25 September 2026 at 13:00, restore the page's native timers and call `page.emulateMedia({reducedMotion: 'no-preference'})`. Then call `walk.travel(-1, {x: 1131.61, z: 9.40, yaw: 2.072, pitch: .10, label: 'Albert'})` and record every presented camera matrix. The distance is sqrt(844.80² + 667.81²) = 1,076.87 m and the peak is 370 + 0.16 × 1,076.87 = 542.30 m. Render each matrix, Trail Wide and Albert Wide twice from one frozen state, once automatically and once in forced full detail. Require no changed coverage or alpha and at most 1 of 255 difference in each sRGB channel at every pixel, with no alignment, masking or averaging. At least one frame must use the middle level and one the farthest level. Repeat on 16 January at 12:00 and 14 October at 12:00. Keep the finer level wherever a reduced one fails.

18. **Milestone 6, performance.** At Albert on 16 July and on 14 October 2026 at 13:00, use the timing method of tree-framework check 7. Save the native `performance.now` before the harness replaces it. Time `walk.render` through one pixel read at (480,270), skip 5 draws, sort the next 30 and take samples 15 and 29. Alternate three runs with this species and three with the framework's fallback trees on the same rows. The middle result of each set may be at most 10 percent slower. No tree exceeds 7,848, 1,792 or 8 triangles at its level in a pass. This item uses at most 14 draw calls in a pass, one texture set, 12 live bodies and 0.5 ms for a season update.

19. **Milestone 6, edge case.** Keep the player at Trail and capture Trail and Trail Wide before and after. Release and reload the page holding `w-10305262` ten times. Expect one tree, one collider, the same variant, the same 29 ground nuts and no growth in textures or bodies. Load all pages in key order and in reverse and expect the same IDs with no duplicate. Change one record's inventory key to butternut and expect this item to release its tree and nuts with nothing left behind.

## Out of scope

- **tree-framework** owns wind, breakage, detail selection, collision and shared templates.
- **city-tree-inventory** owns positions, names, status and near-duplicate trees.
- **seasonal-phenology** owns the yearly shift and all existing dates. **fall-colour** owns autumn colour and leaf fall.
- **private-and-woodlot-trees** owns the old yard trees and woodland walnuts, using this species.
- **fallen-leaves** owns leaflets and leaf stalks on the ground. **fallen-branches-and-tree-litter** may take over the nuts.
- **squirrels-and-chipmunks** owns carrying, burying and gnawing nuts.
- **kick-objects** owns real kicks and, once built, the push from a walking foot.
- **young-planted-trees** owns stakes and guards. **tree-pruning-and-utility-clearance** owns cuts near wires. **winter-trees** owns snow and ice on branches.
- Stains, damage to nearby plants, collecting or eating nuts, slipping on them and planting trees are not included.
