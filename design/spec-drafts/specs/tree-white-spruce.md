# White spruce

## Summary

Every white spruce in both city inventories stands in the game as a white spruce, 562 in Waterloo and 1,330 in Kitchener. It is a narrow, dark, dense cone with branches almost to the ground, short stiff needles, flaky grey bark and small smooth cones hanging near the top. Where the cities planted them a few metres apart, the lower branches meet and the row reads as a dark wall with a sawtooth top. Each tree sits on the real ground, so a row on a berm follows the slope without floating or buried branches. During a snowfall the branches collect white pads and sag a little, and the pads thin over the next hours as wind and mild air clear them. The same tree is seen from the ground, from a distance and from the fast-travel flight.

## References

Municipal data was queried on 24 December 2026. Web pages were read the same day. No gameplay footage was timed for this item, because its basis is place and it adds no player action.

- [Waterloo Street_Tree_Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. It gives 562 Existing white spruces with positions, tree type and trunk diameter. Take placement and diameter from it.
- [Kitchener Tree_Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. It gives 1,330 ACTIVE white spruces with park names, location class, overhead wires and mapping diameter. Take placement and diameter from it.
- [Trees and Shrubs Online, Picea glauca](https://www.treesandshrubsonline.org/articles/picea/picea-glauca/), Tom Christian, 2025. It describes a narrowly conical crown branched to the ground, short slender branches that spread level or hang, needles 8 to 20 mm by 1 to 1.5 mm, cones 3 to 7 cm by 1.5 to 3.5 cm, and grey-brown bark that turns scaly. Take the form and the sizes from it.
- [Minnesota Wildflowers, white spruce](https://www.minnesotawildflowers.info/tree/white-spruce), undated. It gives heights of 60 to 80 ft, trunks to 36 in, dark green or bluish needles kept for up to ten years, yellowish-brown twigs turning grey, thin flaky grey bark, and brown cones with smooth rounded scale edges hanging from twig tips. It separates the species from Norway spruce, which has drooping branchlets and larger cones, and Colorado spruce, which has sharper needles. Take the colours and the differences.
- [University of Minnesota, white spruce](https://trees.umn.edu/white-spruce-picea-glauca), undated, seen only as a search summary. It gives a crown 10 to 20 ft wide, branches to the ground in the open and bark plates 5 to 10 cm across. Take the crown width.
- [USFS Silvics, white spruce](https://research.fs.usda.gov/silvics/white-spruce), undated web edition. It says the tree keeps one strong leader, that cones ripen in August and September and stay on the tree for one to two years after the seed falls. Take the single leader and the lasting cones.
- [Designing and Caring for Windbreaks](https://grca.on.ca/wp-content/uploads/2023/08/Designing-Caring-For-Windbreaks.pdf), LandOwner Resource Centre, 1995, hosted by the Grand River Conservation Authority. It rates white spruce as medium density in summer and winter, defines medium as light showing through about half of the face, and calls a single row of white or Norway spruce ideal for sheltering buildings. It says two rows 3 m apart make a good snow fence. Take the half-open face.
- [Snow interception review](https://wires.onlinelibrary.wiley.com/doi/10.1002/wat2.70010), Cebulski and Pomeroy, WIREs Water, 2025. It reports the unloading rule of Roesch and others, 2001, in which snow leaves a canopy at (T − 270.15 K) / 187,000 per second above −3 °C, plus wind speed / 156,000 per second. It also reports a study that found no such link in cold northern forest. The spruce capacity coefficient of 5.9 kg/m² from Hedstrom and Pomeroy, 1998, was seen in a search summary. Take the unloading rule and the coefficient.

No source was found that confirms which municipal spruces stand on a berm. The builder settles that from ground heights, as described under Behaviour and numbers.

## Player experience

I walk through Waterloo Park on a grey January afternoon. The maples are bare, and ahead stands a loose line of dark green spires. Up close each one is a solid cone. The lowest branches start near my knees on the older trees and brush the grass on the young ones. I cannot see the trunk until I am almost touching the needles.

It starts to snow. At first only a few branches turn white. After two hours of heavy snow every branch carries a thick pad on its upper side, the tips hang lower, and the needles below the pads look nearly black. When the snow stops the wind works on the trees. By late evening the pads are thinner, and by the next noon most branches are dark again while the lawn is still white.

At a planted row the trees stand about three metres apart. Their lower branches have grown into each other, so the wall is solid at my height and opens into notches of sky between the tops. On a sloping bank every tree is upright and every skirt follows the slope.

In May the tips of all the branches are pale green for a few weeks. In October small brown cones hang in the top quarter of the big trees. The tree itself looks the same all year.

A good version is darker than the trees around it, narrow, dense and full to the ground. A bad version is a wide festive triangle with visible stacked tiers, a bare pole under the crown, or the blue-grey of a Colorado spruce. Other bad signs are a white tint spread over the whole tree, snow on the undersides, pads that pop on and off, a windbreak padded out with invented trees, skirts that float above a slope, and a crown that turns lighter or thinner as the camera pulls away.

## Behaviour and numbers

### Identity and diameter

Register one profile with key picea-glauca, botanical alias Picea glauca, fallback kind 2 and seasonal key white-spruce. Accept only records that [city-tree-inventory](city-tree-inventory.md) resolves to picea-glauca, or before milestone 4 the rows listed in bindings.json. Both Waterloo spellings, Spruce, White (530) and Spruce, white (32), are included. Waterloo's 456 Picea var records and Kitchener's 46 Picea species records are known only to genus, so they never use this profile.

Use a positive recorded diameter unchanged for the trunk. Kitchener's 56 trees with a null or zero diameter use that city's median, 23 cm, labelled inferred. Waterloo has no missing value today. If one appears, use its median of 20 cm.

### Size curve

The height knots are chosen from this region's own trees. Of the 59 white spruces that match a row in the current map, 13 carry the map's formula height. The other 46 have a separate height. Against those 46 this curve has a median error of −0.53 m and a mean error of −0.47 m, so real trees are slightly shorter than it, and the middle half lies between −1.71 and +0.38 m. A paired row keeps its own height, so the curve decides only new trees. Crown radii are chosen inside the 1.5 to 3 m half-width in the references, with a little more for the oldest trees. Crown bases are chosen to put branches at the ground on young trees.

| Diameter, cm | Height, m | Crown radius, m | Crown base as a share of height |
|---:|---:|---:|---:|
| 3 | 2.2 | 0.45 | 0.02 |
| 10 | 4.6 | 1.0 | 0.02 |
| 20 | 7.2 | 1.6 | 0.03 |
| 30 | 9.2 | 2.1 | 0.03 |
| 45 | 11.9 | 2.7 | 0.04 |
| 60 | 13.7 | 3.0 | 0.06 |
| 75 | 15.2 | 3.2 | 0.06 |
| 90 | 16.4 | 3.4 | 0.06 |

Interpolate as [tree-framework](tree-framework.md) defines. Above 90 cm the height and crown stay at the last knot while the trunk keeps its real thickness. Below 3 cm the size stays at the first knot. At 23 cm the height is 7.2 + 0.3 × 2 = 7.8 m and the radius is 1.6 + 0.3 × 0.5 = 1.75 m. On a paired row the crown radius is the smaller of the curve and the framework's outline limit.

The crown outline multiplies the radius by 1, 0.85, 0.62, 0.35 and 0 at 0, 25, 50, 75 and 100 percent of the way from the crown base to the top, joined by straight lines. These chosen values make a fuller body and a sharper spire than the fallback evergreen. Their mean is 0.25 × (0.925 + 0.735 + 0.485 + 0.175) = 0.58.

### Trunk, arms and sprays

All values in this part are chosen to give the short, level, dense branching in the references.

- There is one straight stem to the top. Its radius at 1.3 m is diameter / 200 m, the foot is 1.3 times that and the top 0.06 times that.
- There are 12 whorls. Whorl k sits at (k − 0.5) / 12 of the way from the crown base to the top. Each has 5 arms at 72 degree steps. Each whorl is turned 137.5 degrees from the one below, with a seeded offset of up to 8 degrees per arm, so tiers do not line up.
- An arm leaves the stem at −10 degrees from level at the crown base, changing linearly to +35 degrees at the top. Its last 20 percent bends up by 15 degrees. Its horizontal reach ends on the crown outline.
- Each arm has 8 sprays. The first seven leave it at 30, 40, 50, 60, 70, 80 and 90 percent of its length, alternating left and right at 50 degrees to the arm. The eighth lies along the end of the arm and finishes at its tip.
- A spray is 0.45 times its arm's reach long, between 0.12 and 1.5 m, and 0.8 times as wide as it is long. It is one bent fan of needles, dense on top and thin below. No spray may pass the arm's own reach, measured from the stem axis. After the length limits, shorten any that would. At 70, 80 and 90 percent this leaves at most 0.39, 0.28 and 0.15 of the reach.
- The tree therefore has 12 × 5 = 60 arms and 60 × 8 = 480 sprays at every size. Part names are whorl-1 to whorl-12, arm-1 to arm-5 and spray-1 to spray-8, joined with a slash. They never change with size, season or damage.

The needles are 13 mm long and 1.2 mm wide, inside the sourced ranges, at every tree size.

The gaps inside one crown must show 15 percent sky, within 5 points, measured inside its outline from the side in calm air without snow. This is chosen so one tree looks solid while a row stays half open.

### Standing on a slope or a berm

The stem is always vertical. The root anchor uses the ground height at the recorded position. Each arm in the lowest three whorls is raised about its attachment when needed so that its tip is at least 0.05 m above the ground beneath it and no needle or pad on it is below the ground. A side spray that still meets the ground is turned up about its own base. An arm is never lowered to follow a falling slope.

Example: a 23 cm tree on a slope of 1 in 3. The crown base is at 0.03 × 7.8 = 0.234 m. Whorl 1 is at 0.234 + 7.566 / 24 = 0.549 m. Its reach is 1.75 × (1 − 0.6 × 0.0417) = 1.706 m. The uphill ground at the tip is 1.706 / 3 = 0.569 m, so the tip must be at 0.619 m. A line from the attachment to the tip rises by atan((0.619 − 0.549) / 1.706) = 2.3 degrees in place of its usual fall. That is the least rise. The needle rule may add more.

[Earth-berms](../wishlist/streets-and-ground.json) owns the shape of the ground. When it changes the terrain under a tree, seat the same tree again through updateTree. Never add a mound under a tree to make a berm.

### Windbreaks

A windbreak is made only of recorded trees. Never add a tree to close a gap and never move one. Two crowns touch when the distance between stems is no more than the sum of their radii. Where they overlap, both keep their full shape. Between crowns the nearest arms simply cross.

Group white spruces that stand within 8 m of another, a chosen link that is just over twice the largest crown radius. Groups of five or more are windbreaks for this item. The inventory has 73 of them with 534 trees, 30 with 216 trees in Waterloo and 43 with 318 in Kitchener.

The open share of a windbreak's face is the share of sky in the rectangle from the ground to the mean tree height, between the first and last stems, seen square on in calm air without snow. For equal 23 cm trees the arithmetic is as follows.

| Spacing, m | Outline filled above the crown base | Open share |
|---:|---:|---:|
| 3.5, just touching | 0.58 | 1 − 0.97 × 0.58 × 0.85 = 0.522 |
| 3.0, overlapping | 0.657 | 1 − 0.97 × 0.657 × 0.85 = 0.458 |

Both are close to the half-open face that the windbreak guide calls medium. At 3 m the outline is filled wherever the multiplier exceeds 1.5 / 1.75 = 0.857, which is the lowest 23.8 percent of the crown.

For each of the 73 groups the builder records one of three states from the terrain and the newest city elevation data.

- Berm means the ground at the row is at least 0.5 m higher than the ground 15 m away on both sides. Those two limits are chosen.
- Level or slope means it is not.
- No evidence means the terrain there has not been loaded into the game yet.

This list goes to earth-berms. This item changes no ground.

### Snow on the branches

Winter-trees is the final owner of snow on conifers and of the clumps that fall. Until it exists, this item runs the rule below. Winter-trees then takes over through the claim under Interfaces and may keep these pads.

One load value W, in millimetres of water per square metre of crown, serves every white spruce in both cities. A single value keeps an unloaded tree and a watched tree equal. Update it once per whole game hour with that hour's new snow S in mm of water, the temperature T in °C and the citywide mean wind u in m/s, both read at the middle of the hour.

    C = 12.9
    A = W + (C − W) × (1 − exp(−S / C))
    k = max(0, T + 3) / 187000 + u / 156000
    W = A × exp(−3600 × k)

One centimetre of new snow is 1 mm of water in this game, so S is numerically the newSnowCm of the hour. C comes from the spruce coefficient, 5.9 × (0.27 + 46 / 100) × 3 = 12.9, with snow at 100 kg/m³ and a chosen leaf area index of 3. W starts at 0 and can never reach C. Between hours draw a straight line between the two hourly values.

For any instant, start from W = 0 at 240 hours earlier and replay the hours. After 240 hours at 1 m/s only exp(−5.54) = 0.4 percent of an old load remains, so the start does not matter in ordinary weather. The result depends only on the weather plan and never on frame rate, loading or where the player was.

| Case | Load after, mm |
|---|---:|
| 10 mm in one hour from bare, −8 °C, no wind | 6.96 |
| Then 6 hours, −8 °C, 5 m/s | 3.48 |
| Then 6 hours, +2 °C, no wind | 1.95 |
| Any load, −3 °C or colder, no wind | unchanged |

A trace of the game's own weather code with seed 17 gives this for the 13.6 cm storm of 31 January 2027, in Eastern Standard Time.

| Hour | Load, mm |
|---|---:|
| 13:00, before the storm | 0.09 |
| 15:00 | 4.06 |
| 16:00, highest | 5.36 |
| 17:00, last snow | 5.31 |
| 23:00 | 2.51 |
| 1 February, 06:00 | 1.21 |
| 1 February, 12:00 | 0.65 |

Over 1 January to 31 March 2027 with that seed, W is at least 1 mm for 127 of 2,160 hours and at least 2.5 mm for 39. Full white trees are therefore an event that follows a storm and not the winter default.

### What the snow looks like

Every spray has its own pad on its upper side. Its size p follows from the load and a fixed number for the spray.

    q = FNV1a32(treeID + NUL + sprayPath) / 2^32
    p = clamp((W / 2.5 − 0.6 × q) / 0.4, 0, 1)

The hash is unsigned FNV-1a over UTF-8. Sprays of the same arm have close values, so whole arms whiten and clear together. The pad covers p of the spray's upper surface, growing from its middle, and is 0.01 × W × p metres thick. The 2.5 mm for a full cover and both slopes are chosen. On tree w-10306308 the counts are exact.

| Load, mm | Sprays with some snow | Sprays fully covered | Mean p |
|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 1 | 288 | 0 | 0.270 |
| 1.25 | 399 | 58 | 0.438 |
| 2 | 480 | 288 | 0.910 |
| 2.5 | 480 | 480 | 1 |

At 5.31 mm each pad is 5.3 cm thick. The underside of a spray never carries snow. Arms also sag by 12 × W / 12.9 degrees about the stem, which is 4.9 degrees at 5.31 mm and is chosen. A sagging tip stops 0.02 m above the ground. The sag stays inside the crown outline.

The pads replace the frost tint that src/trees.ts applies today from gfx.air.snowpack, and the framework's own snow treatment of leaves, for this species only. Snow must never be counted twice. Snow-cover-accumulation plans to change what drives gfx.air.snowpack, and this species ignores that value both before and after the change. Snow on the trunk foot and the ground stays with [snow-cover-accumulation](snow-cover-accumulation.md).

### Wind

Set the framework wind weights for primary, lateral, shoot and leaf to 0.10, 0.20, 0.30 and 0.40, which sum to 1. They are chosen so stiff arms barely move while the tips shiver. Snow does not change them.

### New shoots and cones

Take dates from [seasonal-phenology](seasonal-phenology.md) under the key white-spruce. Its growth G rises from 0 on 25 April to 1 on 4 June before the annual offset. The outer 12 percent of each spray blends from the needle colour toward #a9c77a by G. From 4 June to 15 July, a chosen span, it blends back linearly. The needles are never shed as a crown.

Cones hang in whorls 10, 11 and 12 of trees above 30 cm of diameter. The count is round(40 × clamp((d − 30) / 15, 0, 1)), a chosen rule that gives 0 at 30 cm, 20 at 37.5 cm and 40 from 45 cm. A cone is 50 mm long and 20 mm wide. New cones appear on 1 June in green #7d8a55 and ripen to brown #8a6844 by 1 September. From then to 31 December draw round(count × (1 − 0.5 × seeds)), where seeds is the calendar's cone release. It goes from 0 on 15 November to 1 on 5 December, before the annual offset. The calendar's value covers one calendar year and returns to 0 on 1 January. From 1 January until 1 June therefore draw round(count × 0.5) and ignore it, or the dropped cones would jump back at new year. On 1 June the old half falls and the new green cones replace it. Half of the cones thus stay through winter, following the source that they last beyond the seed fall.

## States and edge cases

- **Loading and failure.** A tree is absent, staged, active or retired as the framework defines. If a model or texture fails, the previous complete tree stays. Catch a failed registerSpecies call inside setup, report it once and still publish the service, because an error that escapes setup stops every feature. All rows then keep the framework's evergreen fallback. The framework's spec does not say what happens to a tree staged before its species registers. Ask its owner to resolve such rows again on registration. Until that is agreed, this item stages its bound rows again after registering.
- **First snow value.** Run the first replay of 240 hours in one go inside setup. It cannot be spread over frames, because the feature host calls update only with a positive time step and no frame runs before startup ends. Under Node on this computer the 240 hours took about 95 ms. The cost in the game is not measured, so the builder measures it on Ralph first. Catch a failure inside setup and use W = 0, because an escaped error stops every feature. No tree draws a guessed load while a replay can still succeed.
- **Clock jumps.** A wait, sleep or fast travel that ends in the same hour does nothing. A later hour replays only the missing hours, up to 240. A backward jump replays from the start. These replays do at most 6 hours per frame, a chosen limit, so they take at most 40 frames. The old load stays on screen until the replay ends, then the picture goes straight to the new load without playing the hours between. In a capture no frame loop runs, so the adapter's ready finishes any hours that are left at once.
- **Weather failure.** This item requires the weather and temperature services, so the host stops it with them and a failure of either at startup stops the whole game. If a call to one of them throws while both are running, report it once and keep the last load. If the first replay throws, use W = 0. The weather plan refuses instants before 1 January 2000, so count those hours as bringing no snow and start from W = 0 at that date.
- **Pinned weather.** A manual sky or a QA pin changes the view but not the load, which is the same rule as snow-cover-accumulation. Tests set the load directly.
- **Pause.** The load and wind motion stop with the game clock and the animation clock.
- **Save.** Nothing is saved. The load follows from the weather seed and the instant.
- **Stop and restart.** Stopping unregisters the profile, ends the replay, removes subscriptions, and releases the material finishes, the capture adapter and whiteSpruceQA. A finish or adapter left behind makes the next start throw a duplicate error. The game's stop and restart controls act on every feature together, so a test's pins, fixtures and claims are lost too. A late load from an earlier start is discarded by its generation number. A restart gives the same load for the same weather seed and instant.
- **Walking into a skirt.** Only the stem is solid. The player, residents and animals pass through needles. The existing camera fade of conifer boughs still applies. Snow pads fade with the spray they lie on.
- **Vehicles, shots and blows.** Destructible-vegetation decides those outcomes. Until it exists the stem is a fixed solid and the branches ignore hits.
- **Shaken trees.** Hitting or climbing a tree drops no snow until winter-trees supplies that.
- **Rain and thaw.** Rain adds nothing to W. Mild air clears it by the rule above. Glaze belongs to ice-storm-glaze.
- **Raised crowns.** Where a photograph shows that the city has removed low branches, tree-pruning-and-utility-clearance removes the named arms. Their sprays then carry no pad and no cone. In Kitchener 64 trees stand under single-phase and 60 under three-phase wires, and that item reviews them first.
- **Very small trees.** Nineteen measured trees are below 3 cm. They are 2.2 m tall with the full set of parts. No diameter may give a negative or zero length.
- **Trees very close together.** Four trees stand within 1 m of another. Keep both at their recorded points.
- **Removed trees.** Kitchener's 112 REMOVED white spruces and 10 POTENTIAL PLANTING points are never drawn.

## Interfaces

### What this item uses

Tree-framework, city-tree-inventory and snow-cover-accumulation have specs but no code today. The conifers in the game now are the Woods class in src/trees.ts with sizes in src/canopy.ts. Finish all three framework milestones first, and finish city-tree-inventory before milestone 4. List in this item's requires tree-framework, game-clock, weather-system, temperature-and-comfort, seasonal-phenology and material-library, because ctx.get throws for an unlisted ID. RegisterCapture is imported from src/things/capture-harness/thing.ts and called only when __take is in window, as material-library does. Add city-tree-inventory only in milestone 4. A required ID that is not installed stops the whole game at startup.

Until milestone 4 nothing in the game says which map rows are white spruces or how thick they are, because a row in campus.json has only a position, a height, a kind and sometimes a measured outline. Milestone 1 therefore ships bindings.json with 59 entries of row index, w- ID and diameter in cm, made from the inventory query, together with a digest of the campus.json they were matched to. If the digest differs or the file fails to load, bind none of them and keep the fallback. Milestone 4 removes this file and reads the inventory instead.

- From tree-framework: registerSpecies, stageTree, updateTree, tree, within and sockets.
- From city-tree-inventory: standing, sites, species and resolveSpecies, with its IDs, w- plus ASSET_ID and k- plus GLOBALID_1.
- From weather-system: totals(from, through).newSnowCm and at(instant).wind, which is a pair of x and z speeds, so u is their hypotenuse. From temperature-and-comfort: curve(instant).celsius. Do not use effectiveTotals.
- From seasonal-phenology: plant('white-spruce', snapshot, condition), whose G is the growth and whose seeds is a list with the release share as its first entry, and between, whose seed covers a span over the new year.
- From the feature host: ctx.signal and ctx.onCleanup.

The framework accepts a snow channel per tree through setSeason. Sending 1,892 equal messages every hour is waste. Ask its owner for one channel value per species. Until that is agreed, bind W as a single shared material input of this species, in the full, distant, shadow and mask paths alike.

The framework keeps the old collision circle on a paired map row. For the 100 cm tree w-10306308 it is 0.274 × 16.96 × 0.1098 = 0.510 m, around a 0.500 m stem. The full foot of 0.65 m is therefore drawn at 0.510 m. Report every stem wider than its circle to the framework's owner and never shrink a measured stem. A new row uses its measured foot, with a minimum of 0.085 m.

### What this item provides

Publish the service as ctx.get('tree-white-spruce').

- snowLoad(instant) returns {waterMm, share, revision}, where share is W / 12.9.
- pads(id) returns each spray path with its p, thickness and upper-side pose. Winter-trees uses it to choose where clumps leave.
- claimSnow(owner, source) returns a release function. While it is held, the built-in rule stops and source(treeID, sprayPath, instant) returns the water in mm on that spray, which replaces W in the pad and sag formulas. Only one owner may hold it. A release returns to the built-in value for the present instant.
- windbreaks(rect) returns each group of five or more with its tree IDs, ordered stem line, mean height, open share and berm state.
- conesReleased(id, from, to) returns the number of cones dropped between two instants. It counts the autumn half and the old half that falls on 1 June, so a 45 cm tree drops 20 and then 20 in a full year. It covers a span over the new year and adds nothing on 1 January.

### Who uses it and who decides

- Winter-trees decides snow on conifers and falling clumps once it holds claimSnow. Snow-on-objects never adds snow to these branches.
- Snow-cover-accumulation and surface-weather-layer decide snow and wetness on the ground under a tree. They read the crown radius from the framework.
- Wind-field owns shelter and today uses buildings only. Blowing-snow-and-drifts owns drifts. Both may read windbreaks and its open share. This item changes no wind.
- Earth-berms owns ground shape and receives the berm list.
- Fallen-branches-and-tree-litter reads conesReleased and owns cones and needles on the ground.
- Tree-colorado-and-norway-spruce owns the other spruces. It may reuse the pad and whorl code, with its own numbers.
- Private-and-woodlot-trees, waterloo-park-plantings, victoria-park-plantings, cemetery-trees-and-grounds and house-farmhouse-and-estate place trees with this profile key and their own stable IDs.
- Squirrels-and-chipmunks, songbirds, animal-signs-and-nests and tree-climbing read the framework's sockets. Holiday-lights and christmas-trees hang things on the same sockets.
- Windstorm-damage, ice-storm-glaze, destructible-vegetation and job-arborist decide breakage and cuts through updateTree.

### Existing code

Keep src/canopy.ts and the current rows in public/assets/campus.json. The registered path in src/trees.ts is replaced by tree-framework, not by this item. Keep the white-spruce row in src/things/seasonal-phenology/catalogue.ts. Add a whiteSpruceQA getter to the loopback walk object in src/main.ts beside windQA. No existing file is deleted. Put runtime code in src/things/tree-white-spruce/, the Blender source in tools/things/tree-white-spruce/, and exports, bindings.json and the berm list in public/assets/things/tree-white-spruce/.

## Coverage

City records place every tree. Nothing is placed at random. The counts come from the queries of 24 December 2026.

| | Waterloo | Kitchener | Both |
|---|---:|---:|---:|
| Standing white spruces | 562 | 1,330 | 1,892 |
| With a positive diameter | 562 | 1,274 | 1,836 |
| Null or zero diameter | 0 | 56 | 56 |
| Mean diameter, cm | 21.57 | 22.64 | 22.31 |
| Median diameter, cm | 20 | 23 | 20 |
| Largest diameter, cm | 100 | 70 | 100 |

The 23 cm average in the wishlist is Kitchener's own mean, rounded.

| Diameter, cm | Below 10 | 10 to below 20 | 20 to below 30 | 30 to below 45 | 45 to below 60 | 60 and above |
|---|---:|---:|---:|---:|---:|---:|
| Trees | 301 | 485 | 551 | 396 | 79 | 24 |

These sum to 1,836. Waterloo's trees are 554 park and 8 cemetery trees, and 306 of them are at RIM Park, 2001 University Avenue East. In Kitchener 1,029 are in city parks, 175 on lawns, 76 on other maintained land, 19 on boulevards, 13 in centre medians, and the other 18 are natural, cemetery, golf, unmaintained or unclassified. The largest park counts there are Montgomery 39, Kiwanis 37, Deer Ridge 34, Victoria 33 and Morrison 32.

The longest clear windbreak is at Deer Ridge Park, with 27 trees over 80 m between (10322, 7301) and (10402, 7286). Their mean diameter is 19.5 cm, and most stand 2.7 to 3.6 m from their nearest neighbour. Others are two groups of 17 and 16 at RIM Park, 17 at the Memorial Auditorium and 16 at Montgomery Park.

Today's playable map contains 60 of the Waterloo trees and none from Kitchener. Fifty-nine match an existing map row exactly, and one, w-10306085, has no row. Bind the 59 without adding a second tree and add the one through the city adapter. No RIM Park or Kitchener windbreak can be visited yet. The remaining 502 Waterloo and 1,330 Kitchener trees use the same adapter as their map pages arrive, and the checks use a detached copy of the Deer Ridge row until then.

## Art direction

The silhouette is a narrow dense cone with one sharp tip, a slightly rough edge and no visible flat tiers. Next to the fallback evergreen it must look fuller at mid-height. Next to a Colorado spruce it must look green and not blue-grey, and next to a Norway spruce its twigs must not hang like curtains.

Use the vegetation recipe of the [material library](material-library.md). All colours are chosen from the descriptions in the references.

| Part | sRGB colour |
|---|---|
| Needles, upper side | #48665a |
| Needles, underside | #5a7a6c |
| Twigs, last 0.3 m | #b08d5f |
| Young bark, smooth | #8f867a |
| Mature bark, flaky plates 50 to 100 mm across | #7b7068 |
| Snow pad | #eef2f6 |

Blend young and mature bark with the framework's clamp((diameter − 3) / 87, 0, 1). In linear light the needle colour has a luminance of about 0.116, half of the silver maple leaf's 0.23. That is what makes the row look dark beside other trees. There is no text or marking.

Build one Blender source with two seeded variants, A and B, chosen equally by the framework's variant seed. Each level must fit these limits for one tree and one pass.

| Level | Sprays | Snow pads | Cones | Wood and leader tip | Total | Limit |
|---|---:|---:|---:|---:|---:|---:|
| L0 | 480 × 12 = 5,760 | 480 × 2 = 960 | 40 × 8 = 320 | 192 + 60 × 12 + 16 = 928 | 7,968 | 8,192 |
| L1 | 240 pairs × 4 = 960 | 240 × 2 = 480 | 0 | 32 + 60 × 4 + 8 = 280 | 1,720 | 2,048 |
| L2 | up to four depth cards | in the cards | 0 | 0 | 8 | 8 |

At L1 two neighbouring sprays share a card, and each half keeps its own pad size. The L2 cards store q for each pixel, so they whiten in the same places. L1 omits cones and L2 omits single arms, so each may be used only where the image test passes.

These limits, the texture size and the draw count below are chosen and not measured in the game. The densest place holds 34 white spruces within 60 m of one tree, at Deer Ridge Park, and 208 within 600 m, at RIM Park. Both counts include the tree itself. As a combined worst case draw 34 at L0, 174 at L1 and the other 1,684 at L2. That is 34 × 8,192 + 174 × 2,048 + 1,684 × 8 = 278,528 + 356,352 + 13,472 = 648,352 triangles per pass, and 1,296,704 with one shadow pass. Instancing gives at most 2 variants × 3 levels × 2 draws = 12 draw calls per pass.

Use one shared set of three 2,048 pixel square maps in BC7 or ASTC 4×4, 16.777296 MB with mips. The 4 by 4 grid of 512 pixel cells uses 4 cells for sprays, 2 for pads, 4 for bark, 1 for cones, 1 for new shoots and 4 for the depth cards. A 1.5 m spray over 504 usable pixels gives 3 mm per pixel, so a needle is about 4 pixels long on the largest spray and longer on others.

Render the tree beside the approved backed Arts Quad bench named by the [reference set](art-reference-set.md), once bare and once at a load of 5.31 mm. If that approval is missing, use campus-bench.glb for scale and label the picture calibration only.

## Milestones

```json
[
  {
    "title": "Grow a dense, dark white spruce at every trunk size",
    "goal": "Export the model, register the species profile and bind the 59 matched map rows from bindings.json so the Waterloo Park trees show the measured stem, narrow cone, low skirt, flaky bark and correct needle colour from sapling to veteran, on level ground and on a slope."
  },
  {
    "title": "Carry snow on the branches and let it go",
    "goal": "Compute one repeatable load from the hourly weather, draw a pad on each spray with the stated formula in every view and shadow, sag the arms, and publish the load, pads and claim for winter-trees."
  },
  {
    "title": "Follow spring shoots, cones and wind",
    "goal": "Drive pale new tips and hanging cones from the shared calendar, use the stiff wind weights and publish the number of cones released."
  },
  {
    "title": "Place all 1,892 trees and their windbreaks",
    "goal": "Replace bindings.json with the exact inventory in both cities without duplicates or invented trees, publish the 73 windbreak groups with their berm states and prove matching images and cost near, far and in flight."
  }
]
```

## Acceptance checks

### Shared setup

These checks were worked out from the code, the map files and the inventory data. None of them has been run in the game, and none can be set up until tree-framework exists. The poses were compared with the mapped trees, buildings, water and ground heights, but nobody has looked through them. The builder first confirms each pose and corrects any camera that is blocked, recording the change.

Run on Ralph in headless Chrome with Metal at 960 × 540 pixels, device scale 1, seed 17, default avatar, no held keys and empty storage. Positions are metres east and south, and camera heights are absolute metres. Yaw and downward pitch are in radians, so a negative pitch looks up. Fixed cameras have a 56 degree vertical field and never move the player. Unless a check says otherwise the case field when is 2027-01-20T13:00:00-05:00, the sky is Overcast, the environment-state fixture is {global:{wind:[0,0]},local:[],points:[]} and this item's own fixture is {loadMm:0}. The harness accepts only Clear, Partly cloudy, Overcast, Fog, Rain and Snow. Where a check uses the live weather, add the weather-system fixture {seed:17}, because otherwise its seed comes from the save or is random. Wait for game, fonts, terrain, pose, environment-state/published, wind-field/published, tree-framework/ready and tree-white-spruce/ready, never for a number of frames. The last two waits do not exist until the framework and milestone 1 are built. Start each check in a fresh page.

A harness case can only set a starting state. Every change after that, such as another load, a replaced tree or a claim, is made by a page script that calls walk.whiteSpruceQA or the framework's walk.treeQA once the case has settled. The game is then frozen, so time moves only when the script calls walk.step(seconds).

Milestone 1 delivers registerCapture('tree-white-spruce', adapter) and walk.whiteSpruceQA on loopback only, with ready, tree(id), parts(id), setLoad(mm or null), reset and bench(case). Bench draws production trees in a detached scene on a plane of a given slope. It needs no map page. SetLoad(null) returns to the weather rule. In milestone 1 a load only has to accept 0. Milestone 2 adds step(list), which applies rows of snow, temperature, wind and hours to a detached load. It also adds replay(seed, instant, options), which runs the 240 hour rule on a detached clock and weather, with optional hours per piece and an earlier instant to continue from. A seed of null reads the running weather service instead, because weather-system does not publish its seed to the page. Its restartReplay() clears the live load and queues all 240 hours at 6 per frame, and progress() returns the hours done, the start generation and the number of ready announcements. Milestone 3 adds pinSeason({growth, seeds, date}), because seasonal-phenology has no pin for its growth or cone release. Milestone 4 adds census() and groups(). An unknown fixture field, control, tree ID or value outside its range throws an error and is never ignored.

| Name | Player position, ground height | Player yaw, pitch | Fixed camera and yaw, pitch |
|---|---|---|---|
| Big, tree w-10306308 at (455.28, 386.56), ground −0.294, 100 cm, 16.96 m | (455.28, 366.56), −2.120 | −2.8416, −0.22 | Wide (455.28, 9, 351.56), 3.1416, 0 |
| Small, tree w-10309727 at (963.01, 511.04), ground −4.377, 5 cm, 4.02 m | (963.01, 517.04), −4.134 | 0.25, −0.05 | Wide (951.01, −2.5, 511.04), −1.5708, 0 |
| Line, seven trees from w-10306232 to w-10306279, centre near (522, 407) | (550.49, 403.44), −1.545 | 1.6964, −0.15 | Wide (537.39, 4, 432.74), 0.5388, 0 |
| Added, tree w-10306085 at (883.47, 322.77), ground −0.640, 45 cm | (883.47, 336.77), −1.475 | 0.30, −0.15 | Wide (863.47, 5, 322.77), −1.5708, 0 |

The Line trees are w-10306232, w-10305690, w-10305645, w-10305644, w-10305643, w-10305638 and w-10306279. One broadleaf, map row 1801, stands in the line and hides part of it from both Line views. From the player view the nearest crown runs off the top of the picture and w-10305638 and w-10306279 partly overlap others, so count stems with tree(id) and not from the picture. The chase camera follows straight behind the player, so in Big, Small and Added the player is turned until the tree stands about 8 to 14 degrees right of the avatar. Traced from the code, the whole tree then fits in the frame. The north side of the Small tree is not used, because an outdoor collider covers the point 6 m north of it and the harness refuses a blocked pose. At 30 m the Wide view shows 2 × 30 × 0.945 = 56.7 m across, and the line is about 47 m long.

### Checks

1. Milestone 1. In Big take the player and Wide views. Expect a height of 16.96 m, a stem radius of 100 / 200 = 0.500 m at 1.3 m, 12 whorls, 60 arms and 480 sprays. The crown radius is 3.4 m, because the framework's limit of 3.81 × 1.862 = 7.09 m is larger. The crown base is at 0.06 × 16.96 = 1.018 m and whorl 1 at 1.018 + 15.942 / 24 = 1.682 m above the root. Allow 0.01 m on lengths. The pictures must show one narrow dark cone with a sharp tip, no flat tiers and flaky bark under the skirt.

2. Milestone 1. In Big render the tree as a black outline from Wide, then the framework's kind 2 fallback with the same height, radius and crown base. At 50 percent of the crown the white spruce outline is 0.62 of its greatest radius and at 75 percent it is 0.35, within 0.04. The fallback gives 0.57 and 0.30. Sky inside the white spruce outline is between 10 and 20 percent of its pixels.

3. Milestone 1. In Big, after ready, use the temporary replacement in the framework's treeQA to redraw this one tree with diameters of 1, 3, 23, 45 and 100 cm in turn, with no measured height and no fitted outline. Wait for each to become active. Take the player and Wide views each time. Expect heights of 2.2, 2.2, 7.8, 11.9 and 16.4 m, crown radii of 0.45, 0.45, 1.75, 2.7 and 3.4 m, and stem radii of 0.005, 0.015, 0.115, 0.225 and 0.500 m. Every size has 480 sprays, and needles stay 13 mm long.

4. Milestone 1, edge case. In bench draw a 23 cm tree on level ground and on a plane rising 1 in 3 toward one of its whorl-1 arms. Take a view from 1.6 m above the ground at 8 m, and a side view from 20 m. On the slope the stem is vertical within 0.1 degrees. Whorl 1 is 0.549 m above the root. The uphill arm tip is at least 0.569 + 0.05 = 0.619 m above the root, less an allowance of 0.01 m, and no needle or arm vertex is below the plane. On both planes the middle line of every whorl-1 spray ends no more than 1.706 + 0.01 m from the stem axis. On level ground the same arm keeps its usual fall.

5. Milestone 1. In Small take the player and Wide views. Expect the row height of 4.02 m, a stem radius of 0.025 m, a crown radius of 0.45 + (2 / 7) × 0.55 = 0.607 m and a crown base 0.080 m above the root. The skirt hides the stem from the player. Then in Big move a 0.05 m radius probe toward the stem at 1 m above the root from the north. The circle is 0.5102 m, so it touches at 0.5592 m from the axis and is clear at 0.5612 m. If the framework's owner has accepted the measured foot, it touches at 0.699 m and is clear at 0.701 m. State which rule was installed.

6. Milestone 1. In Big read the material inputs before lighting. The needle upper side is #48665a within three sRGB codes, with a linear luminance of 0.116 within 0.01. In bench stand it beside the framework's kind 0 tree in full leaf under the same light, and take a near view at 8 m and a side view at 40 m. The mean linear luminance of the spruce pixels is lower than that of the broadleaf pixels.

7. Milestone 2. In Big set the load to 0, 1, 1.25, 2, 2.5 and 5.31 mm in turn and take the player and Wide views of each. Sprays with some snow number 0, 288, 399, 480, 480 and 480. Fully covered ones number 0, 0, 58, 288, 480 and 480. The mean p is 0, 0.270, 0.438, 0.910, 1 and 1 within 0.001. At 5.31 mm the pads are 0.0531 m thick and the arms sag 12 × 5.31 / 12.9 = 4.94 degrees, within 0.1. No pad vertex faces downward, and the frost tint input for these leaves is 0 at every load.

8. Milestone 2. Use step on a detached load, then show each result in Big with setLoad and take the player and Wide views. From 0, add 10 mm in one hour at −8 °C and no wind and expect 6.958. Continue 6 hours at −8 °C and 5 m/s and expect 3.482. Continue 6 hours at +2 °C and no wind and expect 1.954. Two hours of 5 mm each at −8 °C and no wind also give 6.958. Allow 0.001.

9. Milestone 2, edge cases. Use step. At exactly −3 °C with no wind a load of 5 mm is still 5 mm after 24 hours. At −2 °C it falls to 5 × exp(−86,400 / 187,000) = 3.150. With 100 mm in one hour at −8 °C and no wind the load is 12.9 × (1 − exp(−7.752)) = 12.894, below 12.9. With no snow and a load of 0 it stays 0. Set 12.894 in Small and take the player and Wide views. No drooping tip is below 0.02 m above the ground.

10. Milestone 2. Call replay(17, instant) for 31 January 2027 at 13:00, 15:00, 17:00 and 23:00 and for 1 February at 06:00 and 12:00, all at −05:00. Expect 0.09, 4.06, 5.31, 2.51, 1.21 and 0.65 mm within 0.02. Show the 17:00 and 12:00 results in Line from the player and Wide views. The first is a white row with dark undersides and the second is mostly green. Run the replay in one call, in pieces of 6 hours and continued from a finished replay at 10:00 on 31 January, and expect the loads to agree within 0.001 mm.

11. Milestone 2, ownership and restart. In Big at a load of 2.5 mm hold claimSnow from a test owner whose source returns 0 for whorl-1 and 2.5 for every other whorl. Expect 440 covered sprays and 40 bare ones, because whorl-1 has 5 × 8 = 40. A second owner is refused. Release the claim and expect 480 again. Take the player and Wide views before the claim, during it and after the release. Then call setLoad(null) and restartReplay(), and walk.step(1/60) ten times, so that progress() shows 60 of 240 hours. Call walk.things.stop(), then await walk.things.restart(). This restarts every feature and drops the claim, the pins and the fixtures, which is expected. Get whiteSpruceQA again. Expect a new generation, one ready announcement in it and 240 hours done, with nothing arriving later from the old one. No duplicate finish or capture adapter error is thrown. The live load equals replay(null, instant) within 0.001 mm, where instant is the game clock's after the restart.

12. Milestone 3. In Big use pinSeason with the date 15 May and growth of 0, 0.5 and 1, and take the player and Wide views. The outer 12 percent of a spray is #48665a at 0, halfway in linear light at 0.5 and #a9c77a at 1. With growth 1 and the date 24 June at 12:00, the midpoint of 4 June and 15 July, it is halfway back. With the date 25 November and seeds of 0, 0.5 and 1 expect 40, 30 and 20 cones, all in whorls 10 to 12. With seeds of 0, expect 20 brown cones on 1 February and 40 green ones on 1 June. Clear the pin. For this tree conesReleased then returns 20 from 1 October to 1 February, 20 from 1 February to 2 June and 0 from 31 December to 2 January. In bench, trees of 30, 37.5 and 45 cm carry 0, 20 and 40 cones.

13. Milestone 3. Open Big in three fresh pages with the environment-state wind at [0,0], [5,0] and [10,0]. In each, set the framework's setTime to 0, 0.5 and 1.35 s and record the player and Wide views. At [0,0] nothing moves. At 10 m/s the bend of a top spray's tip is no more than 1.862 × 0.034 × 10 = 0.633 m, and the part carried by its arm alone no more than 0.10 of that, 0.0633 m. The framework adds flutter on top of the bend, up to 1.862 × 0.108 = 0.201 m along x and 1.862 × 0.039 = 0.073 m along z. The whole movement of the tip is therefore at most 0.834 m along x and 0.073 m along z. At a load of 5.31 mm the pads stay fixed to their sprays within 0.001 m.

14. Milestone 4. Run census() on the frozen inventory of 24 December 2026. Expect 562 w- trees and 1,330 k- trees, 1,892 distinct IDs, 60 in today's playable map, 59 bound to existing rows and one added, w-10306085. Expect no Picea var, Picea species, REMOVED or POTENTIAL PLANTING record. On a newer inventory explain each difference by ID. In Added take the player and Wide views. One tree stands there, 11.9 m tall with a 2.7 m crown radius.

15. Milestone 4. Run groups(). Expect 73 groups with 534 trees, 30 with 216 in Waterloo and 43 with 318 in Kitchener, each with a berm state and its evidence or reason. In bench draw the 27 Deer Ridge trees at their recorded spacing. Take a view from 1.6 m above the ground at 12 m and a view of the whole face from 60 m. There are 27 stems and none is added. Then draw a row of ten 23 cm trees, first 3.5 m and then 3.0 m apart. Seen square on through a parallel camera, the open share between the first and last stems, from the ground to 7.8 m, is 0.522 and 0.458, each within 0.06.

16. Milestone 4. In Big, Small and Line, at loads of 0, 1.25 and 5.31 mm and winds of [0,0] and [10,0], with a fresh page for each wind, freeze the state and render the framework's full, automatic and forced candidate detail from the player and Wide poses. Do the same from (522, 545, 407) with yaw 0 and pitch 1.5707 for the flight. Compare them before the interface is drawn. Coverage must be identical and every sRGB channel of every pixel must be within 1 of 255. A level that fails is not used at that distance.

17. Milestone 4, performance. In the Line player and Wide views at 5.31 mm and [10,0] measure alternating runs with this profile enabled and with the framework's fallback in its place, three of each. Skip five warm draws, sort the next 30 durations and use samples 15 and 29, then take the middle of each set of three. Use the framework's own timing method, which reads one pixel back after the render. Each result may exceed its paired fallback by at most 10 percent, a chosen allowance for variation between runs. White spruces use no more than 12 draw calls per pass and 16.777296 MB of textures. In a detached scene draw 34 trees at L0, 174 at L1 and 1,684 at L2, and expect no more than 648,352 triangles per pass.

## Out of scope

- Trees that are not in the city inventories belong to private-and-woodlot-trees and the planting items named above.
- The shared tree generator, bending and level selection belong to tree-framework and level-of-detail.
- Other spruces belong to tree-colorado-and-norway-spruce, and genus-only records stay with the inventory's fallback.
- The shape of berms belongs to earth-berms.
- Clumps of falling snow, snow shaken from branches and the final conifer load belong to winter-trees.
- Snow on the ground, drifts and wind shelter belong to snow-cover-accumulation, blowing-snow-and-drifts and wind-field.
- Breakage, uprooting, ice and wire clearance belong to windstorm-damage, destructible-vegetation, ice-storm-glaze and tree-pruning-and-utility-clearance.
- Fallen cones and needles belong to fallen-branches-and-tree-litter.
