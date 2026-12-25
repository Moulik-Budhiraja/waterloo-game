# Twigs, branches, cones, seeds and fruit on the ground

## Summary

The ground under each tree carries what that tree drops, at the time of year it drops it. Maple keys spin down in early June, linden bracts and serviceberries follow in summer, acorns, walnuts and crabapples lie there in autumn, and cones and pods last through winter into spring. After a windstorm the lawns are strewn with twigs and broken branches, and roads and walkways are cleared first. The pieces age, vanish under snow, crunch or squash underfoot, roll, and can be picked up. Everything is computed from the date, the weather history and each tree's identity, so skipping a week or reloading gives the litter that waiting would have given. The item covers all 16,190 trees the game draws today.

## References

All web pages were read on 24 December 2026. No video was timed.

### Storms and cleanup

- [City of Kitchener, storm cleanup response](https://www.kitchener.ca/news/posts/storm-cleanup-response-september-3/), 3 September 2026. Take the order of clearing: roads, driveways, sidewalks.
- [CKWR, recovery ongoing](https://ckwr.com/2026/09/03/recovery-still-ongoing-from-wednesdays-severe-storm-system/), 3 September 2026. Damage came mostly from straight-line winds. Take one downwind direction per storm.
- [CBC, southern Ontario storm damage](https://www.cbc.ca/news/canada/kitchener-waterloo/southern-ontario-storm-damage-9.7330661), September 2026, search excerpt only. Cleanup took two to three weeks. Take the two-week mean life of twigs on lawns.
- [Environment Canada, Beaufort table](https://www.canada.ca/en/environment-climate-change/services/general-marine-weather-information/understanding-forecasts/beaufort-wind-scale-table.html), 7 March 2017. Force 8 "breaks twigs off trees". Take its lower limit, 62 km/h or 17.2 m/s, as the speed where branches begin to fall.
- [Hauer and others, ice storm damage to urban trees](https://auf.isa-arbor.com/custom-print/55800), 2011. Take the reduced wind yield of leafless broadleaf trees.

### Pieces and motion

- [Nave and others, the physics of maple samaras](https://arxiv.org/html/2010.12553v1), 2020. Norway maple keys fall at 1.10 ± 0.24 m/s, turn at 81.4 ± 27.6 rad/s, and are 5.65 cm long and 102.4 mg. Printed silver maple keys fall at 1.36 ± 0.22 m/s and turn at 138.6 ± 17.7 rad/s. Take the means.
- [Silver maple key on the ground](https://etc.usf.edu/clippix/picture/silver-maple-samara-on-the-ground.html), 29 April 2012, and [silver maple samaras](https://commons.wikimedia.org/wiki/File:Acer_saccharinum_samaras_Churchill_Woods_Glen_Ellyn_Illinois.jpg), 28 May 2010. Take the resting pose, ribbed tan wing and darker seed.
- [Morton Arboretum crabapple cultivars](https://mortonarb.org/plant-and-protect/trees-and-plants/crabapple-cultivars/), undated. Take the fruit of under half an inch.
- [Ohio State BYGL, Kentucky coffeetree](https://bygl.osu.edu/node/2248), undated. Pods are 4 to 8 inches long and hang through winter. Take the spring fall.
- [Fallen ginkgo fruit in grass](https://commons.wikimedia.org/wiki/File:2023-11-23_14_27_08_Fallen_fruit_underneath_a_female_Ginkgo_tree_along_Mercer_County_Route_643_(Lower_Ferry_Road)_in_Ewing_Township,_Mercer_County,_New_Jersey.jpg), 23 November 2023. Take the wrinkled fruit and split cream shells.
- [Tree Canada, eastern white pine](https://treecanada.ca/resources/canadas-arboreal-emblems/eastern-white-pine/), undated, search excerpt only. Cones are 8 to 20 cm long.

### Where the trees are

- [City of Waterloo street tree inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), queried 24 December 2026. Take species, trunk diameter and position.
- [City of Kitchener tree inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026 and queried 24 December 2026.
- `public/assets/campus.json` in this project, map date 13 December 2026, with 16,206 tree rows.

## Player experience

In the first week of June the player walks under a big silver maple. Every few seconds a key drops from the crown, tumbles, catches the air and spins to the grass as a small tan blur. Hundreds lie on the lawn, and the dry ones crackle softly underfoot.

In October the ground under a red oak holds acorns and loose caps. Stepping on one on the walkway can crack it. A walnut or crabapple caught by the shoe rolls up to a metre on pavement and a third of that on grass. Fallen crabapples soften and brown, and some on a walkway are trodden flat. A female ginkgo leaves a carpet of pale-orange fruit. In winter, cones and twisted pods lie on the lawn until snow covers them, and reappear when it melts.

During a windstorm twigs come down out of the crowns, and now and then a branch. Afterwards they litter the grass, mostly on the lee side of each tree. Roads clear first, then sidewalks, while lawns keep their twigs for about two weeks. The player can pick up any sound piece up to 1.2 m long, the longest thing the inventory lets a hand hold.

In a good version the kind matches the tree overhead, the amount matches the tree's size and the date, pieces lie at different angles, and the same acorn is in the same place when the player returns. A bad version puts acorns under maples, floats pieces above the grass, pushes them through walls, pops them in as the player approaches, or changes them when the player looks away.

Nothing here needs a new button. Picking up uses the normal E interaction.

## Behaviour and numbers

### One rule for everything on the ground

The set of pieces at an instant is a pure function of the instant, the tree's ID, species, trunk diameter and position, the weather history, and a short saved list of pieces that somebody changed.

`H(...)` is the unsigned 32-bit FNV-1a hash of its arguments, converted to text, joined by null bytes, encoded as UTF-8 and divided by 2^32. The last argument is always a word, because FNV-1a mixes a trailing digit poorly.

A piece ID is `tree/kind/year/index` for a seasonal piece, `tree/stormID/twig/index` or `tree/stormID/branch/slot` for a storm piece, and `tree/base/cycle/index` for a background twig.

### Which tree drops what

Each tree has an identity made of an ID, a species, and a trunk diameter `d` in centimetres.

1. If `city-tree-inventory` is installed, its record gives the identity.
2. Otherwise use `identity.json`, which this item builds by matching each map row to the nearest standing Waterloo record within 0.5 m. A matched row has the ID `w-` followed by the city's ASSET_ID.
3. An unmatched row has the ID `m-` followed by its row number, no species, and `d = (H − 2.36) / 0.332`, where `H` is the row's height in metres and `d` is at least 3 cm. This inverts tree-framework's height rule.

A row the game does not draw drops nothing. `Woods` skips a row when `plan.nearEntrance(x, z, 0.55)` or `cleared(x, z)` from `src/edge-stones.ts` is true. Today that is 16 rows, one by an entrance and 15 cleared.

An unmatched evergreen row drops spruce cones, labelled `inferred` in the data, because both inventories hold 5,112 spruces against 2,459 pines and 157 hemlocks. An unmatched broadleaf row drops twigs and branches only.

### Seasonal kinds

For each tree and kind, the size factor `s` is 0 below the bearing diameter `d0` and otherwise `clamp((d − d0) / (60 − d0), 0.1, 1)`. The tree bears in year `y` when `H(treeID, y, kind, 'bears')` is below the bearing share. A bearing tree drops `N = round(Nmax × s)` pieces.

Real trees drop far more, but these limits cover the ground well within the budget. Trunk thresholds, `Nmax` and lives come from the species specs where these exist and are otherwise chosen.

|Kind|Species|d0, cm|Nmax|Share bearing|Falls from peak to end|Life on lawn, days|
|---|---|---|---|---|---|---|
|silver-key|Silver maple|15|900|1|2 to 9 June|21|
|red-key|Red and Freeman maple|15|600|0.5|2 to 9 June|14|
|hard-key|Norway, sugar and black maple|25|300|0.5|8 to 15 October|45|
|serviceberry|Serviceberry|5|60|1|23 to 30 June|5|
|mulberry|Mulberry, bearing trees only|15|120|0.5|18 to 25 July|3|
|linden|Lindens and basswood|15|200|1|14 to 21 July|21|
|walnut|Black walnut|15|96|1|5 September to 15 October|28|
|pear|Ornamental and common pear|15|60|0.5|1 to 31 October|28|
|acorn-red|Red, pin, northern pin, scarlet, black and Shumard oak|20|160|0.8|5 to 12 October|90|
|acorn-white|All other oaks|20|72|0.8|5 to 12 October|60|
|osage|Osage orange, bearing trees only|15|10|0.5|1 to 31 October|60|
|crabapple|Crabapples and apples|8|240|0.7|25 October to 1 November|35|
|ginkgo|Ginkgo recorded as female, never inferred|15|576|1|10 to 17 November|28|
|locust-pod|Honey locust recorded without a cultivar or `inermis`|15|48|0.25|15 November to 5 December|110|
|pine-cone|Pines|20|60|0.6|15 November to 5 December|150|
|spruce-cone|Spruces and unmatched evergreens|20|80|0.6|15 November to 5 December|150|
|hemlock-cone|Hemlock|20|60|0.6|15 November to 5 December|150|
|plane-ball|Plane and sycamore|25|30|1|1 February to 15 April|60|
|coffee-pod|Coffeetree|20|36|0.5|1 March to 30 April|30|
|tulip-cone|Tulip tree|20|30|1|1 March to 15 May|45|
|catalpa-pod|Catalpa|15|40|1|1 March to 30 April|60|

Every date is noon, Toronto time. Two rules move the dates from year to year, by up to 4 days either way:

- For silver-key, red-key, hard-key, serviceberry, mulberry, linden, both acorn kinds, crabapple, ginkgo, locust-pod and the three cone kinds, use the `peak` and `end` of `dates.release[0]` from `seasonal-phenology`. Red-key always reads the `red-maple` profile, because the Freeman maple profile has no June seed date and falls back to October.
- Walnut, pear, osage, plane-ball, coffee-pod, tulip-cone and catalpa-pod keep the table's dates, moved by the snapshot's `spring` offset before September and its `autumn` offset from September. Never read `release` for these, because the built catalogue's windows for them do not match this table.

An installed species item decides:

1. If it has a ground reader, such as `groundPods` or `groundAcorns`, call its `claimGround('fallen-branches-and-tree-litter')`, or `takeFruit(id, 'fallen-branches-and-tree-litter')` for ginkgo, and draw exactly the pieces the reader returns.
2. If it only has a release count or a list of released bunches, take the released share of its season's total and show that share of `N`.
3. If neither exists, the table applies.

### When each piece lands and disappears

Piece `i` of `N` lands at `f = peak + (i + 0.5) / N × (end − peak)`. A piece keeps the year it was released in, even after New Year.

A piece's life is `L × (0.75 + 0.5 × H(pieceID, 'life'))` days, where `L` is the table's life, multiplied by a surface factor: 1 on lawn, 2 on soil and mulch, 0.5 on walkways and pavers, and 0.15 on roads (chosen, because people and cars scatter litter). The surface is the `code` that `ctx.ground.surfaces.groundAt(x, z)` returns at the resting point. A silver key therefore lasts 15.75 to 26.25 days on lawn and 2.4 to 3.9 days on a road.

A piece disappears at the first 04:00 local time after its life ends. If it is then within 20 m of the player and in view, it stays drawn until neither is true.

### Where each piece lies

Take the tree's crown radius `R`, which is 0.38, 0.28 or 0.21 of the height for spreading, upright and evergreen trees until tree-framework supplies the real one. Drawn twigs can reach 0.73 of the height for broadleaf trees and 0.42 for evergreens by the bounds in `src/canopy.ts`, so litter may stop inside the drawn edge. The distance from the trunk centre is `sqrt(r0² + u × (r1² − r0²))`, with `u = H(pieceID, 'radius')`, `r0` the trunk radius plus 0.05 m, and `r1 = 1.1 × R`. The bearing is `2π × H(pieceID, 'bearing')`.

A point is good when it passes the static test that `lawnAt` in `src/grass.ts` uses, on every surface: `!physics.wet(x, z) && !physics.plan.at(x, z) && !physics.outdoor.blocked(x, y + 0.1, z, 0.17, 0.18)`, with `y` the ground height. Do not use `Physics.blocked`, because it also reports parked cars, doors and parcels, so the same acorn would move between visits. `groundAt` returns null for ground codes 6 and 8, and such a point is rejected too.

A rejected piece tries again up to four times by adding `retry1` to `retry4` to the hash words. If all five points fail, the piece does not exist. If the ground tile is not loaded, the piece waits and is placed when `groundChanged` reports it. The tile is `floor(x / 256)_floor(z / 256)`, and it is loaded when `surfaces.tiles.has` that name.

Each piece takes the ground height and slope at its centre. Its heading is `2π × H(pieceID, 'heading')`, and it tilts by up to 12° (chosen). On hard ground and soil the lowest point touches the surface to within 2 mm.

On lawn, round pieces and branches rest on the ground between the blades. Keys, bracts, twigs and pods rest 30 mm up in the grass (chosen, below the shortest drawn blade of 56 mm). The game draws blades only within 15 m of the camera, or 9 m on a phone, shrinks them over the last 5 m, and hides them under snow. Multiply the 30 mm by that same fade for the camera being drawn, so nothing floats.

### Size, mass and colour

|Piece|Size, m|Mass, kg|Fresh colour|Old colour|
|---|---|---|---|---|
|Silver key, single|0.050 × 0.016|0.00025|#b59a6c|#8b7350|
|Red key|0.022 × 0.008|0.00002|#a8785a|#7e6248|
|Hard key|0.0565 × 0.015|0.0001|#a88f5e|#7a6546|
|Serviceberry|0.009|0.0005|#4a2440|#2c1a24|
|Mulberry|0.022 × 0.010|0.0015|#2b1424|#1d1218|
|Linden bract with nutlets|0.080 × 0.015|0.0003|#b79a63|#86704a|
|Walnut in its husk|0.056|0.090|#a2ad4f|#2e251c|
|Pear, Callery or common|0.012 or 0.060 × 0.045|0.001 or 0.060|#8a7440|#4d3a24|
|Acorn, red group|0.013 to 0.025 long|0.004|#7a4f2c|#4f3420|
|Acorn, white group|0.020 to 0.030 long|0.005|#8a6236|#553a22|
|Loose acorn cap|0.016 wide|0.0005|#7d6245|#55432f|
|Osage orange|0.100|0.450|#a9b548|#4a3b22|
|Crabapple|0.012|0.001|#9c2f26|#4b2a1c|
|Ginkgo fruit|0.022|0.006|#dfae7c|#b9854f|
|Locust pod|0.250 × 0.028 × 0.004|0.012|#4d2c22|#33211b|
|Coffeetree pod|0.150 × 0.045 × 0.012|0.030|#4a2c25|#33201b|
|White pine cone|0.140 × 0.045|0.018|#8b6a48|#5f4c39|
|Other pine cone|0.055 × 0.040|0.010|#80613f|#594633|
|Norway spruce cone|0.140 × 0.035|0.025|#9a7046|#6b5038|
|Colorado spruce cone|0.085 × 0.030|0.010|#b08d5f|#7a6146|
|White spruce and unmatched cone|0.050 × 0.020|0.004|#8a6844|#604a34|
|Hemlock cone|0.018 × 0.011|0.0005|#82603f|#594331|
|Plane ball|0.028|0.004|#8c7048|#66523a|
|Tulip cone|0.065 × 0.018|0.003|#b0935f|#80694a|
|Catalpa pod|0.350 × 0.009|0.006|#5d4432|#3e2f25|

Sizes and colours come from the species specs where one exists. Masses without a source are chosen from the size at 200 to 1,000 kg/m³. Length varies by 12 percent either way through `H(pieceID, 'size')`. Red-group acorn lengths are 25 mm for red and Shumard oak, 20 for scarlet, 18 for black, 15 for northern pin and 13 for pin. Red-group pieces with `index mod 4 = 3` are empty caps.

Colour moves in linear light from fresh to old over the first 60 percent of the life. Walnut husks instead blacken over days 2 to 12. Soft fruit is walnut husk, serviceberry, mulberry, pear, crabapple and ginkgo. From 30 percent of its life, soft fruit wrinkles and flattens to 75 percent of its height by the end.

Some soft fruit is already trodden flat when first seen: for ginkgo 0.60 on paving and 0.20 on grass, from its spec, and for crabapple, pear, serviceberry and mulberry 0.35 on paving and 0 on grass (chosen). A trodden fruit is a patch 1.55 times its diameter.

### Falling keys and other visible falls

First, any piece that lands while time runs normally within 60 m of the player is seen to fall. The game clock runs in real time, so the fall starts early enough to end at `f`, at the resting point. Dry and round pieces fall at `v = vt × tanh(9.81 × t / vt)` from a height between 0.35 and 0.85 of the tree's height, picked by `H(pieceID, 'height')`. The final speed `vt` is 2 m/s for bracts, 5 m/s for twigs, 9 m/s for pods and cones, 12 m/s for branches and 15 m/s for nuts and fruit, chosen from their weight for their area. A twig from 10 m lands after 2.35 s and a branch after 1.59 s.

Second, 900 keys over seven days is only one every 11 minutes. During a tree's key release, extra display keys therefore launch from it while it is within 40 m of the player. Launches and flights count `frame.dt` seconds, so they also run while a test pins the clock. The rate per second is `0.25 × N / 900 × q × w`. The factor `q` is 1 from 10:00 to 18:00 local and 0.3 otherwise. The factor `w` is `clamp(m / 3, 0.3, 2)`, where `m` is the wind speed in m/s. By day a full silver maple drops one key every 4 s in a 3 m/s breeze, every 2 s from 6 m/s upward, and every 13 s in still air (chosen). At most 64 keys are in the air. Extra launches are dropped, not queued.

A key first tumbles for 0.5 m at 2.0 m/s, which takes 0.25 s. It then spins up for 0.5 s, while its descent changes evenly from 2.0 m/s to its steady speed. The steady values are 1.36 m/s and 138.6 rad/s for silver, red and Freeman maple keys, and 1.10 m/s and 81.4 rad/s for hard maple keys. A silver key from 10 m takes 0.25 + 0.5 + (10 − 0.5 − 0.84) / 1.36 = 7.12 s. A hard maple key takes 0.25 + 0.5 + (10 − 0.5 − 0.775) / 1.10 = 8.68 s. Launch heights are at least 2.5 m, more than the 1.34 m that tumbling and spinning up need.

At 60 frames a second a silver key turns 132° in each frame, so a sharp blade would seem to jump or run backwards. Draw the wing as an arc swept over the angle turned in half a frame, with its opacity shared evenly across the arc.

A steady key drifts along the wind direction at `0.4 × m`, chosen because air moves more slowly below a crown. The landing point is known at launch. If it fails the rules in "Where each piece lies", or a wall crosses the path, redraw the launch up to four times and then drop it.

A landed display key joins a ring of 256 keys on the ground. The oldest is removed once it is out of view or more than 60 m away. If none can be removed, no new key launches. Display keys are never saved and never counted in `N`.

A time skip, a fast-travel flight, a paused game and a load show no falls. The landed pieces are simply there.

### Storm twigs and branches

A litter storm is one weather phase from `weather-system` whose storm speed `v` is above 11.18 m/s, the limit the silver maple spec uses. Take the largest steady wind at the phase's `peakStart`, its middle and `peakEnd − 1 ms`, and `v = min(25, steady × 35 / 18)`, which is the gust peak `wind-field` uses. The steady wind itself never passes 13.75 m/s, so it cannot serve as `v`. A steady wind above 5.75 m/s makes a storm.

The storm ID is the phase's `id`. Its direction is the wind direction at the instant that gave `v`. A phase that crosses midnight is in the plans of both days, so count each ID once. Past storms are found by looking back 80 days in the plan and are never saved.

The strength for twigs is `g = clamp((v − 11.18) / 13.82, 0, 1)`, and for branches `b = clamp((v − 17.2) / 7.8, 0, 1)`. Both reach 1 at 25 m/s, the strongest gust the game makes. At 17.2 m/s, `g` is 0.436 and `b` is 0, so twigs come before branches.

Each tree has:

- a storm size factor `z = clamp(d / 60, 0.1, 1.5)`
- a brittleness factor `k` of 2 for silver maple, willow, poplar, Siberian elm and dead or dying ash, 0.5 for oak, ginkgo and hornbeam, and 1 for everything else
- a leaf factor `c` of 1 for evergreens and `1/3 + 2/3 × leaf cover` for broadleaf trees, where leaf cover from 0 to 1 comes from `seasonal-phenology`

The factor values are chosen.

A tree drops `round(40 × z × k × c × g)` twigs per storm, at most 120. It also has 12 branch slots. Slot `i` drops a branch when `H(treeID, stormID, i, 'branch')` is below `min(0.75, 0.25 × z × k × c × b)`. The largest tree in the strongest storm drops nine branches on average and never more than 12.

With seed 17, the planned weather for 2026 to 2035 has 43.1 storms a year above 11.18 m/s, 6.1 above 17.2 m/s and 3.8 at 25 m/s. Each save draws its own seed.

A twig is 0.15 to 0.60 m long and 3 to 10 mm thick at the base. A branch is 0.6 to 2.0 m long and 10 to 50 mm thick at the butt. `H(pieceID, 'size')` sets the length evenly over the range. Thickness is the length divided by 50 for twigs and by 40 for branches, held inside those limits. The mass is half that of a full cylinder at the species' density, or at 600 kg/m³ when none is known, so the largest branch weighs 1.18 kg.

Storm pieces use the same ring as seasonal ones and then shift downwind by `min(4, 0.15 × v)` metres, from 1.68 m at 11.18 m/s to 3.75 m at 25 m/s. A rejected point retries like any other.

`H(pieceID, 'time')` spreads the landings evenly from `peakStart` to `peakEnd`. While time runs normally, a branch falls only when no person, animal or vehicle is within 1 m of its resting outline. Otherwise it tries again every 5 s. After 120 s it appears on the ground the next time its place is out of view. It never strikes anyone.

While a broadleaf tree is in leaf, its twigs carry 3 to 8 leaves and its branches 10 to 30, in the tree's current leaf colour. These leaves brown over 3 days and are gone after 10 days (chosen).

### Background twigs

Every tree of 10 cm or more always has `round(6 × z)` old twigs under it, from 1 to 9. Each moves to a new place every 28 days, starting at a hashed offset. Both numbers are chosen.

### How storm wood goes away

- On a road, twigs and branches go at the first 07:00 local after the storm ends.
- On walkways and pavers, they go at the first 07:00 that is at least 24 hours after the storm ends.
- On lawn, they last `14 × (0.75 + 0.5 × H(pieceID, 'life'))` days, which is 10.5 to 17.5 days, and go at the next 04:00.
- On soil and in woods, the same formula with 60 days gives 45 to 75 days. The 80-day look-back covers this.

From then, pieces go once out of view. An installed cleaning item calls `clear` and shows the work.

### Snow, rain and frost

A piece rests at `clamp(depth − newSnow / 100, 0, depth)` metres above the ground. Here `depth` is the `snowDepthM` that surface-weather-layer reports at that point, and `newSnow` is the snow in centimetres that has fallen since the piece landed, as `weather.totals(landed, now).newSnowCm` counts it. Do not call `totals` for each piece. Keep the new snow of each of the last 190 days, which covers the longest cone life of 187.5 days, and add the part days at each end. A piece that landed on bare ground is thus buried by later snow, and a twig that falls on old snow lies on top of it until more comes. Melting uncovers buried pieces.

Today the snow depth history starts when the game loads, so a midwinter load can show bare ground and uncovered litter. That matches the ground the player sees.

Pieces take wetness, frost and snow dusting from the material library's shared environment. Rain does not move litter.

### Feet, wheels and rolling

Litter has no collision and never changes the speed, height or balance of a person, animal or vehicle. Feet and wheels only change the litter.

A foot affects the pieces within 0.12 m of the centre of the sole. Contacts come from `onStep` in surface-footstep-foley. Until that item exists, the player's contacts are inferred every 0.75 m of ground travelled while walking and every 1.2 m while running, alternating 0.10 m left and right of the path (chosen). Residents make none until then.

- **Crush.** Soft fruit becomes a trodden patch. An acorn on hard ground cracks when `H(pieceID, 'crack')` is below 0.5 (chosen) and is unharmed otherwise. Trodden and cracked pieces are saved.
- **Snap.** A twig on any ground breaks into two halves on its first contact. The halves stay together at an angle of 20°. A branch only creaks. Snapped twigs are saved.
- **Roll.** Walnuts, Osage oranges, pears, plane balls, cones and crabapples in the first half of their life roll. The starting speed is the smaller of 1.5 m/s and the foot's speed, along the direction of travel turned up to 25° either way by `H(pieceID, 'roll')`. The piece slows at 1.2 m/s² on hard ground and 4.0 m/s² on lawn and soil. From 1.5 m/s it goes 1.5² / (2 × 1.2) = 0.94 m on paving and 1.5² / (2 × 4) = 0.28 m on lawn. It stops at walls and raised kerb faces, and drops over a kerb edge. At most 12 pieces roll at once, and further contacts only sound. The new place is saved.
- **Wheels.** A wheel crushes soft fruit and cracks acorns in its track. It moves nothing.

A piece that could be crushed or rolled is crushed within 0.06 m of the sole's centre and rolls from 0.06 to 0.12 m. When kick-objects is installed, it decides a deliberate kick, and this item supplies the piece and accepts its new place.

### Sounds

Each contact makes at most one sound, from the most prominent piece in this order: branch, acorn, cone or pod, twig, dry key, soft fruit. Dry keys and bracts are heard only when at least three lie within 0.12 m. Levels are relative to the game's own footstep on the same surface: twig snap and acorn crack +3 dB, branch creak and cone or pod crunch 0 dB, keys −8 dB, soft fruit −10 dB. These are chosen. Each sound has four variants of 60 to 220 ms and never repeats a variant twice in a row. Wet pieces play 6 dB quieter through a low-pass filter at 2.5 kHz. Pieces under more than 20 mm of snow are silent.

A branch landing within 40 m makes a thud and rustle of 0.4 to 0.8 s, as loud at 5 m as a footstep. A nut landing on hard ground ticks at −6 dB. A script in `tools/things/fallen-branches-and-tree-litter/` synthesises them all offline.

### Taking a piece

With empty hands, meaning `view.item === 'fists'`, looking at a piece within 2 m offers `Pick up acorn`, `Pick up branch` and so on through the normal E prompt. Register these offers with interaction-arbitration as `slot: 'interact'`, `intent: 'pickup'`, `directOnly: true` and priority 70, below the lowest priority in use today, which is 80. A door, person or item that is also aimed at then wins, but a door that is only nearby loses, because the resolver ranks direct aim first. Between pieces, the resolver takes the smaller screen error, then the shorter distance, then the lower key, which is the piece ID. Walls and closed doors block the offer.

Pressing E takes one piece at once. A piece that fits goes in the main bin of the player's pack, which is 400 × 260 × 150 mm and holds 12 items and 10 kg. A longer piece goes in the right hand. The inventory refuses anything over 1,200 mm in a hand, so a longer branch gets no offer. If the inventory refuses a piece, nothing changes and the item shows `Your pack is full` for `capacity` or `Your hands are full` for `occupied`. Trodden fruit, cracked acorns and display keys cannot be taken.

The game has no way to put a held branch down, so this item adds one. A held branch is drawn level in the right hand, and a `self` offer, which every aimed or nearby offer beats, shows `Put down branch` on E. On touch it uses the `primary` slot, because the resolver drops other `self` offers there. The branch then lies 0.6 m ahead of the player and its new place is saved.

The inventory counts whole grams and whole millimetres, each at least 1. Round up, so a silver key weighs 1 g there.

## States and edge cases

### The life of one piece

A piece is in exactly one state:

- **Not yet landed**, until its landing time.
- **Falling**, while its fall is shown, until it lands or time skips.
- **Waiting for ground**, landed on a tile that is not loaded, until the tile arrives.
- **Lying**, until it is changed, taken, cleared or expires.
- **Changed**, meaning trodden, cracked, snapped or moved, until it is taken, cleared or expires.
- **Gone**, for good, except that a branch put down becomes changed.

### What a contact, press or fall commits

- **Step.** The crush, snap or roll is decided at contact, and the sound plays in the same frame. The new state is saved and `changed` is sent once, at contact, or when a roll stops.
- **Roll interrupted.** A save, load, jump or unload during a roll places the piece at its computed stopping point.
- **Take.** The piece is reserved on the press, and `inventory.commit` answers in the same call. On `committed` the piece is removed, its record is saved and `taken` is sent. On `refused` the reservation ends. Releasing E does nothing. If the piece is already gone, the press finds no target.
- **Put down.** On `committed` the held unit is retired, the piece's record changes from taken to moved, and `changed` is sent.
- **Fall.** `landed` is sent once, at the landing time. A time skip during a fall lands the piece without sound. A key interrupted in the air by a skip is removed.

### Saved state

Save only what the calculation cannot know:

- up to 512 changed or taken pieces, each with its ID, new state, place if moved, and the time its record expires, which is the piece's own expiry
- up to 16 cleared areas with their shape, kinds, time and the actor that cleared them
- up to 8 storms made by manual weather, and up to 16 intervals of manual weather

The save is one JSON value under this item's ID, with `version: 1` and an `accepts` check. At 512 records one is dropped: expired pieces first, then the oldest trodden, snapped and moved ones, and taken ones last, because a dropped taken piece may reappear.

If the save cannot be read, the save store keeps the old bytes, warns, and ignores later writes. The item then starts with no records, and that session's changes are not kept.

Commit to the inventory first, then save the taken record. On load, also treat every piece found by `inventory.byProvider('fallen-branches-and-tree-litter')` as taken, so a crash between the two saves cannot duplicate a piece.

### Weather, clock and season

- **Manual weather.** While the player has set the weather by hand, `effectiveAt` decides. A manual gust peak above 11.18 m/s that lasts at least 10 minutes of game time makes one storm with the ID `manual/` followed by its start time. It ends when the peak drops below the limit or manual weather ends. The weather menu cannot do this today: its windiest choice, Rain, peaks at 9.72 m/s. The rule serves test pins and later wind controls. Natural storms inside a manual interval do not count.
- **Skips.** Waiting, sleeping and choosing a time recalculate the set for the new instant. Only the test pin moves the clock back, and the same recalculation covers that.
- **Autumn leaves.** Litter lies below the `fallen-leaves` layer where leaf cover exceeds half, and on top otherwise.

### Trees that change

- A felled, uprooted or removed tree keeps the litter that has landed and drops nothing afterwards. A new tree starts dropping at its planting date.
- A tree whose identity improves, for example when `city-tree-inventory` is installed, gets a new set at the next load. Records under the old ID expire normally.
- A dead tree sheds twigs with `k = 2` and no seeds.

### Loading, failure and restart

- **Start.** The host waits for `setup`, and an error thrown there stops every feature and the map. `setup` therefore starts its loads without waiting for them and catches every error itself. Until they are ready the ground is bare.
- **Dependencies.** A required ID that is missing from the catalogue also stops everything. Require only built items, and add optional ones through a `get requires()` filtered by `catalogue()`, as `src/things/seasonal-phenology/thing.ts` does.
- **Update error.** An error thrown from `update` makes the host release this item and everything that requires it. Catch errors per tree.
- **A file fails.** A failed identity file leaves twigs and inferred cones, using `m-` IDs. A failed mesh pack or atlas leaves the ground bare, while `pieces` still answers. Each failure is reported once and retried after 5, 15 and 60 s, then at the next load.
- **Late results.** Each start has a generation number. A file, tile or species answer from an earlier generation is discarded.
- **Stop.** Stopping removes meshes, sounds, targets, subscriptions, species claims and flights through `ctx.onCleanup`.
- **A species reader throws.** Release its claim, use the table for that tree, and report once per species.
- **Missing ground.** A null from `groundAt` means a pending tile only when `surfaces.tiles` lacks that tile. Otherwise the point is rejected.

### Places

- Litter lies only outdoors at ground level, on both sides of any wall or fence inside a crown's ring.
- Overlapping crowns each drop their own litter.
- Contacts and offers are off indoors, below ground and on a fast-travel flight.

## Interfaces

### Provides

`ctx.get('fallen-branches-and-tree-litter')` returns a frozen service:

- `pieces(area, instant?)` lists the pieces in a circle or rectangle, up to 4,096, ordered by ID. Each has an ID, kind, species, tree ID, position, heading, size, mass, state and landing and expiry times.
- `at(id)` returns one piece or null.
- `take(id, actor)` removes and returns the piece with an `undo` function, valid until the caller's own commit settles in the same call, or returns null.
- `takeNearest(point, radius, kinds, actor)` does the same for the nearest piece. The radius is at most 20 m.
- `clear(area, kinds, actor)` removes the pieces landed so far in the area and returns their count and total mass by kind.
- `move(id, position)` saves a new place.
- `claimFlight(owner)` hands the drawing of falling maple keys to another item, and `claimBranches(owner)` hands over storm branches. Each returns a function that ends the claim. A claim by a second owner throws.
- `suspend(reason)` stops new falls and rolls until its returned function is called.
- `subscribe(name, listener)` sends `landed`, `changed`, `taken` and `cleared`, each once per piece or area, with the piece and the actor. Events are queued and sent in the next `update`, at most 32 a frame (chosen), and a listener that throws is reported and skipped.

An unknown kind, area, actor or event name throws.

### Hooks for other items

No wishlist item depends on this one. These unbuilt neighbours need it.

|Item|Hook|
|---|---|
|airborne-seeds-and-petals|`claimFlight`. This item still owns landed keys.|
|fallen-leaves|`pieces` gives heights for layering.|
|windstorm-damage|`claimBranches` to place all branches itself. By default it owns only larger limbs.|
|wind-blown-debris|`move`. Litter does not blow along the ground until then.|
|street-cleaning-and-litter, yard-and-driveway-work, damage-repair-crews|`clear`, with the mass for the bag or chipper.|
|squirrels-and-chipmunks, animal senses|`takeNearest` for acorns, walnuts and cones.|
|crafting-materials|`take` gives species, mass, length and thickness, including branches too long to hold.|
|activity-leaf-piles|`clear` with twig and cone kinds when a pile is raked.|
|kick-objects|This item registers rolling kinds with `kickObjects.register`.|
|ice-storm-glaze|It may call `claimBranches`.|

### Uses

- **tree-framework** (spec only): `tree(id)`, `within(x, z, r)`, its changed receipts and the crown radius. Fallback: rows from `campus.json` as read by `Woods` in `src/trees.ts`, where a row is `[x, z, height, kind, …]`.
- **city-tree-inventory** (spec only): `standing(rect, signal)` and `species(key)`. Fallback: `identity.json`.
- **seasonal-phenology** (built): `plant(key, snapshot, condition)` for `dates.release`, an array of `{start, peak, end}`, and `cover`, and `subscribe`. Fallback if a call fails: the table's dates, and full leaf cover from 15 May to 31 October.
- **Species items** (specs only): `claimGround` with `groundPods` in tree-honey-locust, `groundAcorns` in tree-red-oak, `groundNuts` in tree-black-walnut and `groundFruit` in tree-catalpa-mulberry-and-russian-olive. `takeFruit` and `fruitPatch` in tree-ginkgo, which has no `claimGround`. `acornFall` in tree-english-oak. `keysReleased` in tree-silver-maple, `keyRelease` in tree-red-and-freeman-maple, `podRelease` in tree-kentucky-coffeetree, `coneRelease` in the pine and two-spruce specs, `conesReleased` in the white spruce and hemlock specs, `fruitRelease` in the linden spec and `fruitFall` in the hackberry spec. The `keyRelease`, `podRelease`, `coneRelease` and `fruitRelease` readers return bunches, so use only their released share. Fallback: the table above. Hackberry fruit has no table row and appears only if that item supplies it.
- **weather-system** and **wind-field** (built): `at`, `effectiveAt(t, snapshot)` with the value from `snapshotOverrides()`, `plan`, `totals`, `current`. The plan cache holds 10 days, so read the last 190 days once at load, one day per idle slice, then add each new day. In node on the writing computer, 190 single-day `totals` calls took 220 ms, about 1.2 ms a slice. Measure it on Ralph.
- **surface-weather-layer** (built): `sample()` for snow depth and wetness.
- **Ground** (built): `ctx.ground.surfaces.groundAt` and `groundChanged(fn)`, which calls `fn(revision, ids)`, and `ctx.physics` for the static test. Ground codes are 1 lawn, 2 and 7 soil, 3 walkway, 4 pavers, 5 road, 0 unknown, and 6 and 8 rejected. Treat unknown as lawn.
- **surface-footstep-foley** (spec only): `onStep(owner, fn)`. Fallback: the inferred contacts above.
- **interaction-arbitration** (built): offers as described in "Taking a piece", with `space`, `generation`, `revision` and `context`.
- **inventory-and-ownership** (built): on take, one `commit` with producer `fallen-branches-and-tree-litter`, actor `player`, the producer's next `serial`, the game minute, `expected: {}` and one `issue` change. The change holds `id: itemId(producer, pieceID + '/' + n, 1)`, owner `player`, the place and the definition, where `n` counts earlier put-downs, because a retired ID cannot be reissued. The place is `{parent: itemId('city-property', 'pack'), slot: 'main'}` or `{actor: 'player', slot: 'right'}`. Put-down is one `retire` change with cause `put-down`. Never `register` nearby pieces, since every registered batch is kept for good.
- **material-library** (built): `openMaterials`, `registerFinish(id, parent, overrides)` and `bind`, which throws until the pack has loaded.
- **performance-budget** (built): `registerCost`, `scope` and `bind`.
- **Host:** `ctx.saved`, `ctx.checkpoint`, which does nothing until the host is ready, `ctx.signal`, `ctx.onCleanup`.

This item uses no resident memory, perception, conversation or gossip.

### Existing code

Nothing draws litter today, so there is nothing to delete or migrate. Keep `Woods` and its rows unchanged. In existing source, the only edit is one import and one getter, `litterQA`, beside the other QA getters on `walk` in `src/main.ts`. `tools/things/seasonal-phenology/readers.mjs` already has a case with this item's name, which tests phenology's spruce release and stays as it is.

### Test controls

Milestone 1 adds `walk.litterQA`, available only on the local test address with the capture harness, and `registerCapture('fallen-branches-and-tree-litter', adapter)` with the readiness name `ready`.

- `sources('fallback')` ignores installed species items and uses the table. `sources('live')` restores them.
- `setIdentity(row, {species, dbh, bears, count})` replaces a map row's identity. `bears` forces the yearly draw.
- `pieces({row, kind, storm, state, surface})` returns matching pieces. The state `landed` means every piece whose landing time has passed, even if it has expired.
- `detail('auto' | 'close' | 'middle' | 'strip' | 'off')` forces a level or hides all litter.
- Milestone 2 adds `reader(row, fn)`, a test species reader.
- Milestone 3 adds `launch(row, kind, count, seed, height)`, `freezeFlights(true)` and `flights()`.
- Milestone 4 adds `storm({id, startMs, endMs, peak, dir})`, where `peak` is `v` and no real wind is needed, and `resetStorms()`.
- Milestone 5 adds `step(x, z, dir, speed)`, which makes one contact.
- `stats()` returns draws, triangles, instances, texture bytes, calculation time and failures. `fault('identity' | 'mesh' | 'reader' | 'save')` makes that part fail once at the next load, or read as empty for `save`.

## Coverage

Litter lies under every qualifying tree on the map. The figures below come from a script run on 24 December 2026 that applies this spec's rules and hashes to the 2026 season.

The map has 16,206 tree rows, of which the game draws 16,190: 9,646 spreading, 4,855 upright and 1,689 evergreen. Of these, 3,160 match a standing Waterloo record within 0.5 m. The script printed these counts for matched rows:

|Kind|Trees|Bearing in 2026|Pieces over the season|
|---|---|---|---|
|Silver key|94|66|37,921|
|Red key|297|49|10,342|
|Hard key|840|214|23,310|
|Linden|151|94|6,500|
|Serviceberry|114|75|734|
|Red-group acorn|160|58|3,024|
|White-group acorn|57|18|746|
|Walnut|39|30|1,149|
|Pear|48|13|83|
|Crabapple|55|36|2,857|
|Honey locust pod|107|11|121|
|Coffeetree pod|44|4|34|
|Pine cone|86|52|1,751|
|Spruce cone|165|80|3,778|
|Hemlock cone|10|1|17|
|Plane ball|63|21|118|
|Tulip cone|23|1|3|
|Catalpa pod|3|3|26|
|Mulberry|4|0|0|
|Osage orange|2|0|0|

A further 1,428 evergreen rows have no species. Under the inferred rule, 607 of them drop 18,053 spruce cones. No female ginkgo stands on today's map. Kitchener's inventory records nine, so until the map reaches them the checks use `setIdentity`.

Background twigs number 43,437 under 14,583 trees. A 25 m/s storm drops about 122,000 twigs and 9,200 branches when broadleaf trees are bare, and 298,000 and 22,400 when they are in leaf.

As the map grows, the same rules cover the 124,470 standing trees in both cities' inventories.

## Art direction

The player should read each kind from its outline.

**Reference asset.** Render each kind on grass and on concrete beside the approved Arts Quad bench, `campus-bench.glb`, under the same light, and match its surface detail and edge softness.

**Shape and wear.** Keys have raised veins on the wing and a thicker seed at one end. Every shape in the size table has three mesh variants. Twigs and branches have six each, with side stubs, bends of 5° to 25° and pale splintered ends. Bark is grey or brown by species. Honey locust pods curl along their length by 90° to 270°, and coffeetree pods stay nearly flat. Pieces carry no text.

**Materials.** Use the material library's `vegetation` family through `registerFinish`, with the finishes dry wing, pod leather, nut shell, cone scale, wet fruit, bark and fresh wood. Roughness, all chosen, is 0.85 for wings, cones and bark, 0.45 for pods, 0.35 for acorns, and 0.30 for soft and trodden fruit. No piece is metallic. Wings let through 30 percent of the light behind them. The library has no transmission setting, so this item adds it in its own shader.

### Detail with distance

At 1080 lines and the game's 56° view, one metre at distance `D` metres covers `1015 / D` pixels. The level depends on the projected size for the camera being drawn, since the harness swaps its fixed cameras in at draw time:

- **Close**, at most 240 triangles, while the piece is at least 40 pixels long. That is up to 0.6 m for an acorn, 1.3 m for a silver key, 6.3 m for a locust pod and 33 m for a 1.3 m branch.
- **Middle**, at most 40 triangles, while the piece is at least 1 pixel wide.
- **Strip**, 4 triangles bent along the piece, beyond that. A strip is never drawn narrower than 1 pixel. Its opacity is the share of that pixel the piece really covers, so thin twigs do not sparkle. Strips test depth but do not write it.

A piece is left out only when it would cover less than 0.013 of a pixel, which at a contrast of 0.3 changes it by less than one step in 255. The distance is `8900 × √(area in m²)`: about 162 m for an acorn, 199 m for a silver key, 408 m for a mean twig, 511 m for a Norway spruce cone and 1,690 m for a mean branch.

Switching level may change no pixel by more than 3 of 255 in any sRGB channel (chosen). If a switch exceeds this, halve the size at which it happens until it passes. There is no cross-fade.

Pieces cast shadows within 15 m and receive shadows everywhere.

### Budgets

|Budget|Limit|Worst case and arithmetic|
|---|---|---|
|Instances|131,072|The worst natural case is 46,285 pieces in range, on 1 November after a 25 m/s storm, at (803.19, 277.04), 10.5 m from the Dense subject. The worst forced case, in full leaf, is 90,360 at (438.10, 410.08).|
|Instance memory|6.3 MB|131,072 × 48 bytes = 6,291,456 bytes|
|Triangles, ordinary day|100,000|Measured in the view|
|Triangles, natural worst|500,000|46,285 strips × 4 = 185,140. About 2,000 middle meshes × 40 = 80,000. About 150 close meshes × 240 = 36,000. Total 301,140. The rest is for leaves and shadows.|
|Triangles, forced worst|700,000|90,360 × 4 = 361,440, plus the same 116,000, is 477,440.|
|Draw calls|8|Two batched meshes, strips, trodden patches, keys in the air and one shadow draw make six. Two are spare.|
|Texture memory|4.2 MB|One 1024 × 1024 atlas with three maps (colour, normal, roughness and thickness) in BC7 or ASTC 4×4 at 1 byte per pixel: 3 × 1,048,576 × 4/3 for mipmaps = 4,194,304 bytes|
|Mesh memory|3 MB|26 shapes × 3 variants + 2 wood shapes × 6 = 90 variants, each 280 triangles over two levels at about 100 bytes per triangle: 2.5 MB|
|Calculation|2 ms per frame|A full recalculation after a jump finishes within 1.5 s.|
|Added frame time|1.0 ms processor, 1.5 ms graphics, 95th percentile|A small part of the 20 ms frame ceiling|

The atlas has 16 cells of 256 × 256, four on each side: maple key, locust pod, coffeetree pod, acorn, acorn cap, pine cone, spruce cone, green husk, black husk, crabapple skin, ginkgo, linden bract, grey bark, brown bark, broken wood, and one shared by the small kinds. Each keeps an 8-pixel border so mipmaps do not bleed.

Every time and triangle limit here is chosen, and none has been measured. The whole frame stays inside the `performance-budget` laptop ceilings: 20 ms at the 95th percentile, 1,500 draw calls, 5,000,000 triangles and 2,048 MiB. That item allows a new item 32 calls, 100,000 triangles, 1 ms and 32 MiB. The storm triangles and graphics time exceed that, so before Milestone 6 the builder must measure Dense and submit a new ledger version. The busiest measured view left 1,326,631 triangles free.

## Milestones

```json
[
  {"title": "Seasonal litter from tree identity on the ground", "goal": "Build the identity file, the piece calculation and the test controls. Show silver maple keys, acorns with caps, crabapples, walnuts and spruce cones under the right trees at all three detail levels."},
  {"title": "All kinds, ageing, surfaces, snow and species claims", "goal": "Add every remaining seasonal kind, colour and shape ageing, trodden fruit, surface lifetimes, snow layering, wetness, and the order in which species items and the fallback table decide."},
  {"title": "Maple keys spinning down and other visible falls", "goal": "Show maple keys tumbling, spinning up and landing at the measured speeds, plus nuts, cones, pods and fruit landing at their calculated times, with the flight hand-over for the airborne seeds item."},
  {"title": "Twigs and branches after windstorms", "goal": "Derive storms from the weather history, drop twigs and branches by tree size, species, leaf cover and wind, shift them downwind, keep background twigs, and clear roads, walkways and lawns on schedule."},
  {"title": "Stepping, rolling, taking and saving", "goal": "Make feet and wheels crush, snap, crack and roll litter with sounds, let the player take pieces and put branches down, add the take, clear and move hooks, and save only changed pieces."},
  {"title": "Whole map within budget", "goal": "Cover all 16,190 drawn tree rows, match full detail in walking, wide and fast-travel views, recover from failures and restarts, and stay inside every budget."}
]
```

## Acceptance checks

### Shared setup

None of these checks has been run. They were traced in code and map data only.

Harness cases cannot call page functions, so Milestone 1 adds `tools/things/fallen-branches-and-tree-litter/check.mjs`, which imports `prime`, `settle`, `boundary` and `draw` from the capture harness and makes the `walk` calls below between them. Run it on Ralph with the private build, empty storage, headless Chrome with Metal, 960 by 540 pixels, device scale 1, seed 17, a frozen idle default student and no inputs.

Start a fresh take for each date, with the case's `when` as given in the table. The `wait` list is `game`, `fonts`, `terrain`, `pose`, `environment-state/published` and `fallen-branches-and-tree-litter/ready`. Unless a check says otherwise, pin Clear weather, 15 °C, no precipitation and [0, 0] m/s wind through the `environment-state` fixture, then call `walk.phenologyQA.setDepartures(0, 0)` and `walk.litterQA.sources('fallback')`. To change the time inside a take, call `walk.clockQA.pin(epochMs, 'Clear')`. Do not replace `Date.now`.

Positions are metres east and south, and heights are absolute. Yaw 0 looks north, positive yaw turns west, and positive pitch looks down, in radians. Fixed cameras have a 56° vertical field, and the player stays at the player pose while they record.

|Name|Subject|Player camera|Fixed camera|
|---|---|---|---|
|Maple|Row 1160, `w-10305221`, silver maple, 131 cm, (916.61, 409.38), ground −4.31|`walk.go(913.6, 413.4, -0.643, 0.45)`|Wide: (916.61, 3, 433.38), yaw 0, pitch 0.30|
|Oak|Row 718, `w-10119656`, red oak, 101 cm, (−649.94, 494.15), ground 19.78|`walk.go(-649.94, 500.15, 0, 0.45)`|Low: (−649.94, 21.2, 498.2), yaw 0, pitch 0.60|
|Crabapple|Row 2261, `w-10305264`, 48 cm, (890.99, 351.98), ground −2.10|`walk.go(890.99, 355.98, 0, 0.5)`|none|
|Walnut|Row 1760, `w-10308716`, 72 cm, (−925.68, 736.72), ground 6.32|`walk.go(-925.68, 741.72, 0, 0.5)`|none|
|Spruce|Row 1218, white spruce, 100 cm, (455.28, 386.56), ground −0.29|`walk.go(455.28, 392.56, 0, 0.45)`|none|
|Mixed|Row 957, coffeetree, (640.3, 59.28), about 28% walkway and 39% road below its crown|`walk.go(640.3, 64.28, 0, 0.5)`|Wide: (640.3, 8, 79.28), yaw 0, pitch 0.38|
|Dense|Densest area, (792.76, 275.78)|`walk.go(792.76, 300, 0, 0.3)`|High: (792.76, 27.28, 300), yaw 0, pitch 0.60|

|Case `when`|Epoch, ms|
|---|---|
|2026-06-05T12:00:00-04:00|1780675200000|
|2026-06-09T12:00:00-04:00|1781020800000|
|2026-07-12T12:00:00-04:00|1783872000000|
|2026-07-16T13:00:00-04:00|1784221200000|
|2026-09-25T12:00:00-04:00|1790352000000|
|2026-10-12T12:00:00-04:00|1791820800000|
|2026-10-29T12:00:00-04:00|1793289600000|
|2026-11-01T12:00:00-05:00|1793552400000|
|2026-11-17T12:00:00-05:00|1794934800000|
|2026-12-05T12:00:00-05:00|1796490000000|
|2026-12-17T12:00:00-05:00|1797526800000|
|2026-12-26T12:00:00-05:00|1798304400000|

"Landed" is the length of `pieces({row, kind, state: 'landed'})`. "Lying" uses `state: 'lying'`.

### Checks

1. Milestone 1, player view. At Maple, read silver keys on 5 June, 9 June and 12 July. On 5 June 386 have landed, since `(i + 0.5) / 900 ≤ 3/7`. On 9 June 900 have. On 12 July no key lies on lawn, because the longest lawn life ends 26.25 days after 9 June. The player view on 9 June shows separate tan keys lying in the grass, none floating.
2. Milestone 1, player view. At Oak on 12 October, 160 pieces have landed: 120 acorns and the 40 loose caps where `index mod 4 = 3`. In the Oak player view and Low camera, both are recognisable, and each lies within 6.07 m of the trunk centre, which is 1.1 × 5.52 m. At Crabapple on 29 October, 106 of 185 fruit have landed, since 4/7 of the period has passed. At Walnut on 25 September, 48 of 96 have landed, since 20 of 40 days have passed. At Spruce on 5 December, 80 cones have landed.
3. Milestone 1, wide view. From Maple Wide on 9 June, capture `detail('auto')` and `detail('close')`. No pixel differs by more than 3 of 255 in any channel. No key lies more than 8.95 m from the trunk centre, which is 1.1 × `R`.
4. Milestone 1, edge case. On 9 June, set row 1160 to species null, and expect no keys. Restore it, then start a fresh take on the same date and compare all 900 IDs and positions. They are equal to within 0.001 m. For Oak on 12 October, all 160 pieces pass the static test in "Where each piece lies".
5. Milestone 2, player view. For each of the 21 kinds in the seasonal table, call `setIdentity(957, {species, dbh: 60, bears: true})` with a species from its row, and set the date to noon on the end date of its fall. The number landed is that kind's `Nmax`. The Mixed player view shows the kind with the right outline and the colour in the size table, to within 12 of 255 in each channel under neutral light.
6. Milestone 2, wide view. Set row 957 to a female ginkgo of 60 cm on 17 November. 576 fruit have landed. Of those on walkway, between 0.45 and 0.75 are trodden. The expected share is 0.60 of about 160 pieces, and three standard deviations are 0.12. From Mixed Wide, `auto` and `close` captures differ by at most 3 of 255.
7. Milestone 2, edge case: snow. On 26 December, use the `weather-system` fixture `{seed: 17, automatic: true}`, wait for `weather-system/published`, and set `global: {snowDepthM: 0.25}` in the `environment-state` fixture, because the natural depth history starts at load. At Spruce, read the first five and last five cones to land. By the game's weather plan, 32.40 cm of snow has fallen since 15 November and 18.08 cm since 5 December. The first cones therefore rest at 0 m and the last ones near 0.25 − 0.1808 = 0.069 m, each within 5 mm of the formula. In the player view, a cone whose top is below the snow surface is not visible.
8. Milestone 2, edge case: claims. On 12 October, call `reader(718, fn)` with a function that returns three acorns at known places. With `sources('live')`, exactly those three are drawn. Make the reader throw, and the 160 fallback pieces return with one reported failure. At Crabapple on 17 December, no fruit lies on lawn, because 1 November plus 43.75 days is 15 December.
9. Milestone 3, player view. At Maple on 5 June, launch one silver key from 10 m with seed 1. It lands after 7.12 s, within 0.05 s, and turns at 138.6 rad/s once steady, within 1 percent. Launch one hard-key from 10 m on row 957 set to Norway maple, and it lands after 8.68 s. Recorded at 60 frames a second, the wing shows as a blurred disc, never as a still blade or one turning backwards.
10. Milestone 3, wide view. From Maple Wide on 5 June at 12:00, pin the wind to [3, 0] m/s and run for 120 s. Row 1160 launches between 14 and 46 keys: 0.25 × 120 = 30, with a standard deviation of 5.5. Keys drift east, and never more than 64 are in the air.
11. Milestone 3, edge case. On 5 June, launch 20 keys at Maple, freeze them, then pin the clock one hour later, at 1780678800000. No key stays in the air, no landing sound plays, and the landed count matches the formula. Call `claimFlight('test')`, and no key launches for 60 s. End the claim, and launches resume.
12. Milestone 4, player view. On 16 July at 13:00, call `storm({id: 'fbl-1', startMs: 1784217600000, endMs: 1784219400000, peak: 25, dir: [1, 0]})`. Row 1160 drops 40 × 1.5 × 2 × 1 × 1 = 120 twigs and nine branches, in slots 1, 3, 5, 6, 7, 8, 9, 10 and 11. Row 718 drops 40 × 1.5 × 0.5 = 30 twigs and four branches, in slots 0, 3, 5 and 6. The Maple player view shows leafy twigs and branches lying flat on the lawn.
13. Milestone 4, wide view. From Maple Wide after the same storm, the mean position of the 120 twigs is between 2.5 and 5.0 m east of the trunk. The shift is 3.75 m, and three standard errors of the ring are about 1.2 m. `auto` and `close` captures differ by at most 3 of 255.
14. Milestone 4, natural weather. On 26 December with the `weather-system` fixture `{seed: 17, automatic: true}` and its readiness `weather-system/published`, row 1160 has 40 landed twigs from storm `1/17/2026-12-25/snow`, since 40 × 1.5 × 2 × 1/3 × 1 = 40. It has five branches, in slots 2, 4, 5, 6 and 9. The storms of 20 and 21 December at 13.13 m/s give 40 × 1.5 × 2 × 1/3 × 0.141 = 5.6, so six twigs each. There are also round(6 × 1.5) = 9 background twigs. No piece from the 7 December storm lies on lawn.
15. Milestone 4, edge case: clearing. Set row 957 to a coffeetree of 90 cm and make a storm `fbl-2` from 14 July 12:00 (1784044800000) to 14:00 (1784052000000) with peak 25 and direction [1, 0]. It drops 60 twigs. Pin the clock at each instant and read the lying twigs by surface:
    - 15 July 06:59 (1784113140000): at least one on road and one on walkway.
    - 15 July 07:01 (1784113260000): none on road, and the walkway count is unchanged.
    - 16 July 06:59 (1784199540000): the walkway count is unchanged, because 24 hours after the end is 15 July 14:00.
    - 16 July 07:01 (1784199660000): none on walkway, and the lawn count is unchanged since the storm.
    - 1 August 05:00 (1785574800000): none on lawn, since 17.5 days after the end is 1 August 02:00.
16. Milestone 5, player view. Set row 957 to a 60 cm black walnut on 25 September and choose the lowest-ID lying nut on a walkway with 1.2 m of clear, level walkway to its north. Call `step` 0.08 m south of it, heading north at 1.5 m/s. It stops 0.94 m away, within 0.05 m, and within 25° of north. Repeat at Walnut on lawn, and it stops after 0.28 m, within 0.03 m.
17. Milestone 5, wide view. At Oak on 12 October, make the player walk from (−648.44, 500.15) to (−648.44, 488.15) and back, 1.5 m east of the trunk centre, first with litter and then with `detail('off')`. The map has no tree or building on this line. The player's positions match to within 0.001 m at every step. From a fixed camera at (−649.94, 24, 510), yaw 0, pitch 0.3, cracked acorns and snapped twigs appear only within 0.25 m of the path.
18. Milestone 5, edge case: taking and saving. At Oak on 12 October, take one acorn with E. The pack gains one red oak acorn, `taken` is sent once, and 159 pieces remain. Reload, and the acorn is still gone and all others are unchanged. Reload with `fault('save')`, and it is still gone, because the inventory lists it. Take acorns until the pack holds 12 items and press E at another. It stays, `Your pack is full` shows, and nothing is saved. At Maple with the date and storm of check 12, a branch over 1.2 m gives no offer. One between 0.6 and 1.2 m goes to the right hand, and putting it down leaves it 0.6 m ahead, where it stays after a reload. Make 600 changes through `step` and `take`, and the save holds 512 records or fewer, with every taken piece kept while any other record could be dropped.
19. Milestone 6, coverage. On fallback sources, count every kind over the 2026 season for all 16,190 drawn rows without `setIdentity`. The counts equal the coverage table, plus 18,053 inferred spruce cones on 607 rows and 43,437 background twigs on 14,583 trees. The 16 undrawn rows give none. If the map data has changed since 24 December 2026, compare with a new run of the coverage script.
20. Milestone 6, performance. At Dense on 1 November, make a storm `fbl-3` from 1793538000000 to 1793545200000 with peak 25 and direction [1, 0]. Hold the player view for 60 s. Then start at `walk.go(794.6, 300, 0, 0.3)`, a line at least 1 m from every trunk and clear of buildings, and walk 100 m north at normal speed. Measure once with litter and once with `detail('off')`, using the `performance-budget` meter and recorded owner costs. The capture harness replaces `performance.now`, so do not time inside a take. Litter adds at most 8 draw calls, 500,000 triangles, 1.0 ms of processor time and 1.5 ms of graphics time at the 95th percentile. The whole frame stays within 20 ms, 1,500 calls and 5,000,000 triangles.
21. Milestone 6, wide view. From Dense High on the same date and storm, and from 12 evenly spaced frames of the fast-travel flight over the same place, compare `auto` with `close`. No pixel differs by more than 3 of 255. In a slow pan of 0.1 rad/s over 10 s, no twig flickers on and off.
22. Milestone 6, edge case: failure. Load once with each of `fault('identity')` and `fault('mesh')`. The game starts, reports one failure, and recovers at the first retry after 5 s. Load with `fault('reader')`, `sources('live')` and the check 8 reader, and row 718 shows its table pieces with one report. Stop and restart the item ten times during a load. The final pieces equal those of a clean start, and draws, instances and texture bytes do not grow.

## Out of scope

- fallen-leaves: leaves and needles on the ground. activity-leaf-piles: raking and jumping in piles.
- airborne-seeds-and-petals: seeds, petals and fluff in the air, including maple keys once it claims them.
- windstorm-damage, destructible-vegetation and damage-repair-crews: limbs over 2.0 m long or 50 mm thick, uprooted trees and their crews.
- wind-blown-debris: litter blowing along streets. street-cleaning-and-litter: human rubbish and street sweeping.
- ice-storm-glaze: ice-broken branches. woodlots-and-understory: fallen logs in woods.
- Each species item: whatever is still on the tree, lasting berry stains and the smell of ginkgo.
- squirrels-and-chipmunks: animals eating or storing nuts. The crafting items: turning wood into things.
