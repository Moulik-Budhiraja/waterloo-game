# Silver maple

## Summary

Every silver maple in both city inventories stands in the game as a silver maple, 460 in Waterloo and 1,230 in Kitchener. A mature one has a short thick trunk that splits low into several rising leaders, long arching limbs, drooping branchlets that turn up at the tips, shaggy grey bark and deeply cut leaves. The leaves are dull green on top and silver-white underneath, so a gust makes the crown flash pale and calm air lets it settle back to green. Old trees carry weak limbs, and in a windstorm a few of them crack and drop onto the grass, leaving a torn stub. Thick surface roots spread over the soil and stop at the edge of a sidewalk, and the sidewalks item receives documented evidence for each panel that a root has lifted. The same tree is seen from the ground, from a distance and from the fast-travel flight.

## References

Municipal data was queried on 24 December 2026. Web pages were read the same day. No gameplay footage was timed for this item, because its basis is place and it adds no player action.

- [Waterloo Street_Tree_Inventory](https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0), last edited 16 September 2026. It gives the 460 Existing silver maples with positions, tree type, trunk diameter where measured and removal reasons. Take placement and diameter from it.
- [Kitchener Tree_Inventory](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Tree_Inventory/FeatureServer/0), last edited 9 December 2026. It gives the 1,230 ACTIVE silver maples, their park names, location class, overhead wires and mapping diameter. Take placement and diameter from it.
- [USDA NRCS plant guide for silver maple](https://eec.ky.gov/Natural-Resources/Forestry/ky-champion-trees/Documents/Maple%20silver.pdf), edited 24 May 2006. It describes the short thick trunk, the open irregular crown of long curving branches, pendulous branchlets turning up at the ends, thin grey bark that becomes long shaggy ridges, opposite leaves 8 to 15 cm long with five deep lobes, silvery-white undersides, keys 4 to 6 cm long, brittle branches in wind and winter storms, and shallow roots that damage sidewalks. Take the form, the surfaces and the weaknesses from it.
- [Urban Tree Database, PSW-GTR-253](https://research.fs.usda.gov/download/treesearch/52933.pdf), McPherson, van Doorn and Peper, 2016. Table 12 on page 84 lists diameter against height for measured city silver maples in seven regions. Take the height curve from its Lower Midwest and Midwest columns.
- [Minnesota Wildflowers, silver maple](https://minnesotawildflowers.info/tree/silver-maple), undated. It shows leaves, twigs, bark and paired keys with wings at about 90 degrees. Take the twig colour and the key shape.
- [Wikipedia, Acer saccharinum](https://en.wikipedia.org/wiki/Acer_saccharinum), undated. It gives leaves of 8 to 16 by 6 to 12 cm on slender stalks of 5 to 12 cm and says the long stalks let even a gentle breeze show the silver undersides. Take the stalk length and the cause of the flash.
- [Purdue Arboretum, silver maple](https://www.arboretum.purdue.edu/explorer/plants/42/), undated. It gives 50 to 70 ft of height and 40 to 50 ft of spread, and warns of weak wood and roots that break sidewalks.
- [USFS Silvics, silver maple](https://research.fs.usda.gov/silvics/silver-maple), undated web edition. It gives trunks of 91 to 122 cm on mature trees, shallow fibrous roots and high susceptibility to ice damage.
- [Rochester ice storm study](https://auf.isa-arbor.com/content/21/3/156/tab-article-info), May 1995, on the storm of March 1991. Of the damaged silver maples, 82.3 percent were thicker than 18 in (45.7 cm). Take the rule that large trees fail far more often than small ones.
- [Boulevard Tree Failures During Wind Loading Events](https://auf.isa-arbor.com/content/45/6/259), November 2019. It says damage to urban trees can begin at 25 mph, which is 11.18 m/s, and that sidewalk replacement beside a tree raised failures. Take the wind speed at which damage starts.
- [Tree Trust, two silver maples in Kitchener](https://treetrust.ca/two-silver-maples-cared-for-in-kitchener/), December 2024. Two local trees about 80 years old had large dead central stems cut back to stubs above the main unions. Take the look of a veteran tree.

## Player experience

I come up from the lake in Waterloo Park on a July afternoon. A huge tree stands on the lawn ahead. Its trunk is as wide as my outstretched arm and splits just above my head into five thick stems that lean apart. The lower bark is grey and hangs in long loose strips. Limbs arch out over the grass, and their thin ends hang down and then curl up.

The air is still and the crown is a plain, slightly dull green. A gust crosses the lawn. On the windward side bunches of leaves flick over and show white, the pale patch runs through the crown with the gust, and two seconds later it is green again. In a stronger wind more than half the crown shimmers silver.

At my feet roots as thick as a wrist run out from the trunk and sink into the soil. On a street the roots stop at the sidewalk. Where a photograph shows that a root has pushed up a slab, one corner of that slab stands higher than its neighbour.

In a windstorm I hear one sharp crack above me. A limb hangs for a moment, drops and thuds onto the grass with its leaves still on. The tree keeps a pale torn stub. The limb is still there when I come back the next day.

In early June pairs of tan keys hang under the leaves and then come loose over about a week. In October the crown turns a soft pale yellow. In winter I can still name the tree by its low split, its arching limbs and its upturned tips.

A good version is recognisable with the leaves off. Its flash is made of leaves that really turn over, moves with the gust and stops in calm air. A bad version is the generic round tree with a brighter tint. Other bad signs are a crown that pulses all at once, white leaves in still air, one straight central trunk, roots lying on concrete, a limb that vanishes when it breaks, storms that strip every tree, and a crown that changes shape as the camera pulls away.

## Behaviour and numbers

### Identity and diameter

Register one profile with key acer-saccharinum, botanical alias Acer saccharinum, fallback kind 0 and seasonal key silver-maple. Accept only records that [city-tree-inventory](city-tree-inventory.md) resolves to acer-saccharinum. Its interpreted Kitchener records, where the species field says SPECIES NOT FOUND and the name says Silver Maple, are included. The Kitchener group acer-soft-maple stays unidentified and never uses this profile. Freeman maple, acer-x-freemanii, belongs to its own item.

Use a positive recorded diameter unchanged for the trunk. For a missing or zero diameter, infer it and label it inferred. When the tree is paired with a row of the existing map, find the diameter whose curve height equals the row height, clamped to 3 and 90 cm. A 12.62 m row gives 30 + 15 × (12.62 − 12.45) / (15.76 − 12.45) = 30.77 cm. A 3.65 m row gives 3 + 7 × (3.65 − 2.82) / (6.37 − 2.82) = 4.64 cm. Without a paired row use the median of that city's measured silver maples, 19 cm in Waterloo and 35 cm in Kitchener.

### Size curve

The height knots are the mean of the Lower Midwest and Midwest columns of Table 12, each interpolated linearly at the knot diameter. Those columns are chosen because they are the two inland regions with cold winters closest to Waterloo's. For example, at 45 cm they give 15.22 and 16.31 m, and the mean is 15.76 m after rounding. Crown radius and crown base are chosen. The radii approach the measured crown outlines of the 57, 66, 78 and 122 cm trees in the current map, whose mean half-widths are 12.1, 9.0, 9.1 and 14.1 m, while staying below the largest because neighbouring crowns can merge in an outline.

| Diameter, cm | Height, m | Crown radius, m | Crown base as a share of height |
|---:|---:|---:|---:|
| 3 | 2.82 | 0.6 | 0.45 |
| 10 | 6.37 | 1.7 | 0.35 |
| 20 | 9.79 | 3.1 | 0.28 |
| 30 | 12.45 | 4.3 | 0.25 |
| 45 | 15.76 | 5.9 | 0.22 |
| 60 | 18.30 | 7.8 | 0.22 |
| 75 | 20.19 | 8.9 | 0.22 |
| 90 | 21.53 | 10.0 | 0.22 |

Interpolate as [tree-framework](tree-framework.md) defines. Above 90 cm the height and crown stay at the last knot while the trunk keeps its real thickness, so the 156 cm tree has a 0.78 m stem radius under a 21.53 m crown. Below 3 cm the size stays at the first knot. A paired map row keeps its own height, and its crown radius is the smaller of the curve and the framework's outline limit.

The crown outline multiplies the radius by 0.35, 0.80, 1, 0.82 and 0 at 0, 25, 50, 75 and 100 percent of the way from the crown base to the top. These chosen values make an open vase that is widest at mid-height.

### Trunk, leaders and limbs

All values in this part are chosen to produce the short trunk and the arching, drooping form in the plant guide.

- The stem radius is diameter / 200 m at 1.3 m and stays constant from there to the fork. The foot is 1.3 times that radius at grade.
- The fork height is 0.12 times the tree height, clamped to 1.6 to 2.6 m, so it always stays above the measuring ring. At heights of 8.08, 21.21 and 23.63 m the results are 1.6, 2.545 and 2.6 m.
- Five leader slots exist on every tree. Leader 1 is always active. Leaders 2 and 3 start at 15 cm, leader 4 at 45 cm and leader 5 at 75 cm. A new leader grows from zero length at its start to full length 10 cm of diameter later, so a tree at exactly 15 cm shows one leader and a tree at 25 cm shows three full ones.
- Leader azimuths clockwise from local north are 0, 140, 260, 70 and 200 degrees, each with a seeded offset of up to 12 degrees either way. Their angles from vertical at the fork are 10, 22, 28, 32 and 36 degrees, bending to half that angle at the top. They reach 100, 94, 90, 86 and 82 percent of tree height. Height along a leader is linear in its arc fraction.
- Leader cross-sections share the trunk's area with weights 1, 0.8, 0.65, 0.5 and 0.4 among the active leaders. Multiply the weight of a growing leader by its share of full length, so the others never jump in thickness. With five full leaders the weights sum to 3.35, and leader 1 has √(1/3.35) = 0.546 of the trunk radius. With one leader it keeps all of it. Each leader tapers linearly to 0.06 of its base radius.
- Each leader carries three opposite pairs of laterals at 35, 60 and 82 percent of its arc. Lateral-1a points 90 degrees clockwise from its leader's own azimuth and lateral-1b points the opposite way. Each pair is turned 90 degrees clockwise from the pair below, because maple branching is opposite. Lateral lengths are 0.42, 0.34 and 0.24 of the crown radius. A lateral starts at 0.35 of the local leader radius and tapers to 0.2 of its own base.
- A lateral leaves its leader 35 degrees above horizontal, bends to 15 degrees below horizontal at 80 percent of its length, and turns up to 25 degrees above horizontal at the tip.
- Each lateral ends in one opposite pair of shoots at 65 percent of its length, turned 40 degrees to each side. Each shoot carries five leaf clusters at 30, 50, 70, 85 and 100 percent.
- Foliage may hang below the crown base by 0.08 of tree height for trees of 30 cm and more. The allowance falls linearly to zero at 15 cm. On the 21.21 m tree the lowest leaves are therefore 0.22 × 21.21 − 0.08 × 21.21 = 2.97 m above grade.

One full leader has 6 laterals, 12 shoots and 60 clusters. The full tree has 5 × 60 = 300 clusters, and the counts with one, three and four leaders are 60, 180 and 240.

Name parts leader-1 to leader-5, lateral-1a to lateral-3b, shoot-1 and shoot-2, and join them with a slash. Cluster indices run from 0 to 4 within each shoot. These names never change with size, season or damage.

### Leaves

The blade is 0.12 m long and 0.11 m wide, inside the sourced ranges, with five lobes and V-shaped gaps reaching 60 percent of the way to the midrib. The stalk is 0.09 m. A cluster is four bent cards. Its extent is 0.45, 0.8, 1.1 and 1.5 m at diameters of 3, 10, 20 and 30 cm and stays at 1.5 m above that. Smaller clusters show fewer leaves at the same leaf size.

The front is #6f8e54 and the back is #cdd3c8 in sRGB, chosen to match a dull green and a silvery white. In linear light their luminances are about 0.23 and 0.64, a ratio of about 2.7. The back colour replaces the framework's 1.18 underside multiplier for this species. When [fall-colour](fall-colour.md) supplies a turned front colour, the back moves with the same tint toward an equal linear mix of that front colour and #cdd3c8.

### The flash in wind

Set the framework wind weights for primary, lateral, shoot and leaf to 0.12, 0.22, 0.32 and 0.34, which sum to 1. They are chosen so stout leaders move less and hanging tips move more than on the default tree.

Then turn whole clusters about their stalk axis. Let v be the horizontal wind speed in m/s that the framework already reads for the tree and let a be its animation age in seconds. Every value here is chosen, because no source measures the turning.

    f = 0.70 × clamp((v − 1.5) / 8.5, 0, 1)
    u = FNV1a32(treeID + NUL + shootPath + NUL + clusterIndex) / 2^32
    r = | 2 × frac(0.8 × a + u) − 1 |
    turn = 150 degrees × clamp((f − r) / 0.2, 0, 1)

The hash is unsigned FNV-1a over UTF-8, with the index written as a decimal digit. Clusters on the same shoot have nearly equal u, so a spray turns together. A turn takes 0.2 / 1.6 = 0.125 s, which reads as a flick. The leeward edge lifts first. At 150 degrees the pale side faces most viewers without the cluster becoming a flat upside-down copy.

| Wind, m/s | f | Expected mean turn as a share of 150 degrees | Expected share fully turned |
|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 1.5 | 0 | 0 | 0 |
| 2.5 | 0.0824 | 0.0170 | 0 |
| 5 | 0.2882 | 0.1882 | 0.0882 |
| 10 | 0.70 | 0.60 | 0.50 |
| 25 | 0.70 | 0.60 | 0.50 |

The expected mean is f² / 0.4 up to f = 0.2 and f − 0.1 above it, and both give 0.1 at the boundary. It never falls as the wind rises. A gust changes v through [wind-field](wind-field.md), so the flash rises over that item's 0.5 s and fades over its 1.7 s. This item adds no second gust. A turned cluster stays inside the framework's outline limit. With no active leaves nothing turns. The same angles drive every detail level and the shadow.

### Weak limbs and storm drops

Each active leader is one risk unit. Its condition is fixed by its own identity. Let c = clamp((diameter − 15) / 75, 0, 1). A leader is defective when FNV1a32(treeID + NUL + leaderPath + NUL + "defect") / 2^32 is below 0.10 + 0.30c. The chosen share rises from 10 percent on small trees to 40 percent on old ones. A defective leader shows a dark cavity or a dead stub 0.3 to 0.8 m long, so the weakness can be seen before it fails.

The chance that a leader fails during one storm depends on v, the highest storm speed so far in that storm. The storm speed is one value for the whole city, so a tree gets the same result whether its area was loaded or not. Take it from wind-field's current() frame. It is m while the frame is still, which includes any pinned wind, and otherwise min(25, m + headroom), the strongest gust the field can produce over open ground. The field has no single gust value for the city, because its gusts differ from place to place, so never sample them for this.

    g = clamp((v − 11.18) / 13.82, 0, 1)
    P = 0.02 × (0.10 + 0.90c) × (6 if defective, otherwise 1) × g³

The start speed comes from the boulevard study. The span ends at the game's 25 m/s wind limit. The other numbers are chosen so an ordinary thunderstorm costs the two cities a limb or two and only an extreme wind costs many. In the game's own simulated weather a July thunderstorm has a mean of 7.43 m/s and a storm speed of about 14.45 m/s, which gives 1.65 expected drops over all 1,690 trees. January blowing snow has a mean of 13.75 m/s and reaches the 25 m/s limit.

| Diameter, cm | Leader | 11.18 m/s | 19.444 m/s | 25 m/s |
|---:|---|---:|---:|---:|
| 15 or less | sound | 0 | 0.000428 | 0.002 |
| 45 | sound | 0 | 0.001967 | 0.0092 |
| 90 or more | sound | 0 | 0.004276 | 0.02 |
| 90 or more | defective | 0 | 0.025658 | 0.12 |

P never exceeds 0.12. Over all 1,690 trees, with missing diameters set to each city's mean for this estimate, the expected drops are 5.08 in Waterloo and 21.55 in Kitchener when every tree feels 19.444 m/s, and 23.78 and 100.80 when every tree feels 25 m/s.

A storm starts when the storm speed first exceeds 11.18 m/s, which needs a mean above 5.75 m/s when the wind is not pinned. It ends after 3 game hours at or below that speed. The 3 hours are chosen so one passing front counts once. Its ID is its start instant in whole seconds, saved at that moment and never worked out again. Read the storm speed whenever the environment publishes a new revision. Each leader makes one draw per storm, FNV1a32(treeID + NUL + leaderPath + NUL + stormID) / 2^32, and fails the first time the draw is below P. Once a storm is saved, its failures depend only on its ID and peak, not on frame rate or load order. Nothing is watched while the game is closed, and hours skipped by a wait or by sleep are not searched, so a storm wholly inside them causes no drops. That limit is chosen.

A second draw, with "size" added to the same text, chooses the piece. Below 0.15 the whole leader tears off at the fork. Otherwise one lateral falls, chosen by the third draw with "part" added, times 6, rounded down, in the order 1a, 1b, 2a, 2b, 3a and 3b. If that part is already gone, take the next intact one in that order, wrapping at the end.

Wood density is 720 kg/m³, chosen for green maple wood. For the 122 cm tree at 21.21 m, lateral-1a on leader-1 is 0.42 × 10 = 4.2 m long. Its base radius is 0.61 × 0.5464 × (1 − 0.94 × 0.35) × 0.35 = 0.0783 m. Its volume is π × 4.2 × 0.0783² × (1 + 0.2 + 0.04) / 3 = 0.0334 m³, and its mass without shoots is 24 kg.

One drop follows this chosen timeline from the decision.

1. At 0 s the crack plays at the break, through a source registered with a point in the audio system, and the part sags 8 degrees about its attachment over 0.40 s. The part is still attached.
2. At 0.40 s the framework's updateTree removes the part. The tree revision, sockets and shadows change in one step, the torn stub appears, and other items can observe the drop from now on.
3. The part then falls for √(2h / 9.81) s, where h is the height of the break above grade in metres. Heights of 1.6, 4, 10 and 18 m take 0.571, 0.903, 1.428 and 1.916 s. It drifts by the smaller of 2 m and 0.1 × v × fall time, in the direction chosen below.
4. At contact a thud plays and the part settles for 0.30 s. Its collision turns on at the end of the settle.

Until another item takes over, a drop needs a landing footprint wholly on lawn or soil. The footprint is the part's outline seen from above, moved by the drift. Try the downwind direction first and then seven more in 45 degree steps clockwise. Test points every 0.25 m, a chosen spacing, with the existing lawnAt in src/grass.ts for lawn, or terrain.surface codes 2 and 7 where there is no lawn. Those two codes and lawn's code 1 are the ones src/sound.ts already treats as soft ground. Test Physics.blocked for walls, trunks and parked vehicles, Physics.wet for water and Physics.roof for anything overhead. If all eight directions fail, that leader does not drop in this storm, and the save records it as lapsed.

While a person, animal or moving vehicle is within 1 m of the footprint, the drop waits, and it lapses when the storm ends. No single list of bodies exists today. Read the player, crowd.selected, the visible dogs, pets, cyclists and traffic.visible through one occupancy reader each. An activity's own bodies are not in crowd.selected, so an activity must add a reader through registerOccupancy. If someone enters during the fall, or was missed by the readers, the limb passes without contact and its collision stays off until the space is clear. Nobody is therefore hit by this built-in version. At most four parts fall at once in the loaded area, and later ones wait in tree ID order.

A landed part is a fixed solid in the outdoor collision Bounds that tree trunks use. It stops the player and the camera and does not move. Residents walking a mapped route and traffic in its lane do not test that grid today, which is safe here because no part may land on a path or road. It stays for 48 game hours, chosen so it is still there the next day, and is then removed while nobody is within 30 m or looking at it.

### Roots and sidewalks

Six surface roots leave the foot at 60 degree steps with seeded offsets of up to 20 degrees. They are hidden below 30 cm of diameter and grow linearly to full size at 45 cm. A full root is 0.5 + 0.04 × diameter in centimetres, in metres long. That gives 2.3, 4.1 and 5.38 m at 45, 90 and 122 cm. Its exposed height at the foot is 0.06 × min(1, diameter / 90) m, and it dips under the soil at 40 and 75 percent of its length and at the tip. All of these are chosen from the shallow, spreading habit in the references.

Roots follow the ground and end at the first path, curb, wall or road edge. They have no collision. Shoes stay on the soil surface, because the highest root is only 0.06 m and lies close to a trunk that already stops the player.

[Sidewalks](sidewalks.md) owns the paved surface. It lifts a panel by 18, 12 and 6 mm along the joint only where a root has visibly intruded or damage is documented, and never for a nearby tree alone. This item supplies that evidence in a ledger. The builder lists every silver maple whose stem is within 2 m of a paved edge, looks at the newest street-level or aerial photograph of each, and records one of three states.

- Confirmed means a dated photograph shows a lifted slab or a root in the joint. The record names the tree, the panel point, the source and its date, and sidewalks raises the joint.
- Not visible means a usable photograph shows a flat walk. The pavement stays flat.
- No evidence means no usable photograph exists. The pavement stays flat, and the soil beside it shows a root ridge.

### Seasons

Take all dates from [seasonal-phenology](seasonal-phenology.md) under the key silver-maple. Without the annual offset, leaves open on 20 April and are full on 4 June, colour starts on 1 October and peaks on 15 October, and the crown is bare on 20 November. The flowers of 29 March to 12 April are inconspicuous and are not drawn.

Paired keys 0.05 m long with wings 90 degrees apart hang on trees of 15 cm and more. They are green #9aa860 from 10 May and turn tan #b59a6c by the start of release, both chosen. The calendar's release window starts on 26 May, peaks on 2 June and ends on 9 June. Its intensity rises before the peak, but its seeds counter stays at 0 until 2 June and then climbs linearly to 1 on 9 June. Draw 1 − seeds[0] of the keys. All of them therefore hang until 2 June, half are left midway between the peak and the end, and none remain on 9 June. Pass juvenile true for trees under 15 cm so the calendar gives them no keys. Each active cluster carries 12 keys, a chosen count that gives a full tree 3,600.

## States and edge cases

- **Loading and failure.** A tree is absent, staged, active or retired as the framework defines. The profile registers during setup. If a model or texture fails, the framework's own failure rule applies and the previous complete tree stays. An error that escapes this item's setup stops every feature and the map, because the feature host stops all items when one setup fails. So catch a failed registerSpecies call inside setup, report it once and still publish the service with no trees of its own. All rows then keep the framework's inferred broadleaf. Do the same inside update, because an error there releases this item and everything that depends on it.
- **Stop and restart.** The host stops and starts all features together and has no control for one item. Stopping unregisters the profile, ends falling parts, removes sounds and saves. A part stopped before 0.40 s stays attached and is decided again on restart from the same draw, giving the same answer. A part stopped after 0.40 s resumes lying at its landing place. A late load from an earlier start is discarded by its generation number.
- **Save.** The item needs version 1, an accepts function and a save function. The record holds the current storm ID with its peak speed and direction, the last four finished storms with the same, the leaders that lapsed in those five storms, and each drop with its tree ID, part path, instant, landing position and yaw. Without the lapsed list a reload would drop a limb that the storm had already spared. Keep at most 256 lying parts, a chosen limit, and retire the oldest first. A removed part stays removed from the tree permanently, so its tree ID and path stay in the save after the lying part is gone. The framework saves nothing, so pass these removals to it before a tree is first published. The size of a save with many removals has not been measured. Call ctx.checkpoint at 0.40 s, once the host is ready. A corrupt, newer or unsupported record is kept as it is by save-state and later writes are refused, so this item then starts with whole trees and its new drops last only until the page closes.
- **Unloaded areas.** When a page loads, evaluate its trees against the saved storms with those peaks. A tree whose area is not loaded until more than four later storms have finished misses the older ones, which is a chosen limit. Parts from storms that ended less than 48 hours ago appear already lying down, with no sound or fall.
- **Pause and travel.** A pause freezes the fall, the flash and the sounds. Fast travel completes a fall in progress at its resting place.
- **Calm and shelter.** In calm air, or at a tree that the wind field reports as sheltered, the flash uses that local speed. The storm risk uses the city's storm speed even at a sheltered tree, so that a tree which was not loaded gets the same answer. A pinned wind turns off the field's gusts and shelter, so every tree then feels exactly the pin. The observer's own room or position never matters.
- **Walls, glass and floors.** A crown seen through a window behaves exactly as outside. The crack and thud pass through the audio system's own occlusion. That system refuses a one-shot sound whose buffer has not loaded, or while sound is off or the page is away, so load both sounds when a storm starts. A refused sound never delays the drop. No part can land inside a building or on an upper floor.
- **Rain, snow and ice.** Rain changes no rule here. Snow on limbs belongs to winter-trees. Ice changes the risk only through the load value described under Interfaces.
- **Winter.** A bare tree can still drop limbs, and the wind rule is the same.
- **Pruned or dead trees.** Removed leaders make no draw. A tree marked Stumped, Peg or REMOVED is never drawn by this profile.
- **Changed inventory.** A diameter change keeps the tree ID, seeds and earlier damage. A tree removed from the inventory loses its saved drops as well.
- **Vehicles and shots.** This item does not respond to them. Destructible-vegetation decides those outcomes, and until it exists the trunk is a fixed solid and limbs ignore hits.

## Interfaces

### What this item uses

Tree-framework, city-tree-inventory, fall-colour and sidewalks have specs but no code today. The trees in the game now are the Woods class in src/trees.ts with the sizes in src/canopy.ts. The feature host, audio, physics, game clock, save, environment, wind and calendar features below are built. Finish all three framework milestones before milestone 1 here, because check 2 needs the channel pins of its second milestone and check 15 the forced detail levels of its third. Finish city-tree-inventory before milestone 4. List every built feature that is read through ctx.get in this item's requires, because ctx.get throws for an unlisted ID. Those are tree-framework, game-clock, environment-state, wind-field, seasonal-phenology and audio-system. Fall-colour and sidewalks may be absent, so never require them.

- From tree-framework: registerSpecies, stageTree, updateTree, setSeason, tree, within, branch and sockets, through ctx.get('tree-framework'). It keeps one collision circle per tree. Its spec keeps the old trunkRadius for a paired map row and limits the drawn foot to that circle, the flare first. Only a new row uses the measured foot radius with a 0.085 m minimum. The legacy circle is 0.326 × 1.902 = 0.620 m for the Park tree, so its 0.793 m foot is cut to 0.620 m around a 0.610 m stem. The Street tree's circle is 0.413 m, so its measured 0.465 m stem has no flare and stands 0.052 m outside. Ask the framework's owner to use the measured foot radius for any paired row with a positive municipal diameter. That gives 0.793 and 0.6045 m. Until that is agreed, keep the legacy circle, never shrink the measured stem, and report each stem that is wider than its circle.
- The framework has no hook for turning a cluster. Add an optional function clusterPose(instance, cluster, wind, age) to the species profile, returning an angle about the stalk. Until its owner accepts the hook, bind the same formula in this species' own leaf shader and in the framework's posed-vertex reader.
- From city-tree-inventory: standing, sites, species and resolveSpecies. Use its stable IDs, w- plus ASSET_ID and k- plus GLOBALID_1.
- From seasonal-phenology: plant('silver-maple', snapshot, condition). From fall-colour: the silver-maple pigments through setSeason. Until fall-colour is installed, use #d9c354 for every tree, which its spec gives as the outer colour of 80 percent of silver maples.
- From wind-field: current(), for the city storm speed only. The framework supplies the local wind for motion.
- From audio-system: register for the crack and thud, each with a point. From the game clock: the current instant. From environment-state: its revision and wind.
- From existing code that is not a feature: Physics.blocked, wet and roof, the outdoor Bounds, terrain.surface, lawnAt in src/grass.ts, and the player, crowd.selected and traffic.visible for the occupancy readers.
- From the feature host: ctx.saved, ctx.checkpoint, ctx.signal and ctx.onCleanup.

### What this item provides

Publish the service as ctx.get('tree-silver-maple').

- limbRisk(id, path, load) returns the condition, c, P and mass without changing anything. The load is {wind in m/s, ice in mm of radial glaze}. With ice, g is the larger of the wind value and clamp(ice / 25, 0, 1). The 25 mm limit is chosen as a severe glaze.
- drawLimb(id, path, eventId) returns the three fixed draws and the chosen part.
- claimDrops(owner) returns a release function. While it is held, the built-in storm drop stops and the owner decides. Only one owner may hold it.
- onLimbDropped(listener) reports the tree ID, part path, instant, break height, mass, landing pose and storm ID once per drop, at 0.40 s.
- clearLimb(dropId) removes a lying part for a cleanup crew and reports whether it existed.
- registerOccupancy(owner, reader) adds a list of bodies that a falling part must wait for and returns a function that removes it. The reader returns positions and radii in metres. A second reader under the same owner is an error.
- rootEvidence(rect) returns the ledger records. The sidewalks spec names no reader for tree evidence, so its owner must agree to take confirmed records through stageSidewalkEdit. roots(id) returns the root lines, their radii and the points where they met paving.
- keysReleased(id, from, to) returns the number of keys released between two instants. Multiply the tree's key count by the seed value of the calendar's between('silver-maple', from, to, condition), which already handles a span over the new year.

### Who decides

- Windstorm-damage decides all wind failures, roads blocked and uprooted trees once it calls claimDrops. It should keep limbRisk so old silver maples fail first. Until then the built-in version decides.
- Ice-storm-glaze passes its ice load to limbRisk, holds the same claim during its storm and decides ice failures.
- Destructible-vegetation decides breaks from cars, shots and blows, and uses the mass and part path. Breakage-and-debris takes the detached pose and owns the pieces when it is installed.
- Fallen-branches-and-tree-litter reads onLimbDropped and keysReleased and owns twigs and keys on the ground. Airborne-seeds-and-petals owns keys in the air. Until they exist the keys simply disappear from the tree.
- Tree-pruning-and-utility-clearance and job-arborist cut parts through updateTree and clear lying limbs through clearLimb.
- Tree-climbing, squirrels-and-chipmunks and animal-signs-and-nests read the framework's sockets. Defective leaders offer a nest socket at the cavity.
- Victoria-park-plantings and grand-river-valley-woodlands place trees by using this profile key. They need no separate model. Woodland trees outside the inventory use the same diameter curve and must pass their own stable ID.

### Existing code

Keep src/canopy.ts and the current rows in public/assets/campus.json. The registered path in src/trees.ts is replaced by tree-framework, not by this item. Keep the silver-maple row in src/things/seasonal-phenology/catalogue.ts unchanged. Add a silverMapleQA getter to the loopback walk object in src/main.ts beside windQA and phenologyQA. Nothing is deleted. Put runtime code in src/things/tree-silver-maple/, the Blender source in tools/things/tree-silver-maple/ and exports and the evidence ledger in public/assets/things/tree-silver-maple/.

## Coverage

The city records place every tree, and nothing is placed at random. The counts below come from the queries of 24 December 2026. The later check of this spec against the code could not reach the city services, so it did not repeat these counts, the pairing with map rows, the 26 trees near paths or the crowding figures. The builder repeats them at milestone 4.

| | Waterloo | Kitchener | Both |
|---|---:|---:|---:|
| Standing silver maples | 460 | 1,230 | 1,690 |
| With a positive diameter | 292 | 1,200 | 1,492 |
| Missing or zero diameter | 168 | 30 | 198 |
| Mean diameter, cm | 31.76 | 40.90 | 39.11 |
| Median diameter, cm | 19 | 35 | 32 |
| Largest diameter, cm | 156 | 147 | 156 |

The 41 cm average in the wishlist is Kitchener's own mean. Kitchener's total is 1,016 records named Acer saccharinum plus 214 interpreted ones. Its 2,150 ACTIVE Soft Maple records are excluded and stay with the inventory's fallback. Waterloo's 460 are 262 park, 192 street, 3 cemetery and 3 facility trees. In Kitchener 666 are in city parks and 322 on boulevards.

By size, 403 trees are below 15 cm with one leader, 542 are from 15 to below 45 cm with up to three, 319 are from 45 to below 75 cm with up to four, and 228 are 75 cm or more with up to five. The sum is 1,492.

Kitchener's PARK field gives 96 trees for Victoria Park, with a mean of 67.16 cm, a range of 14 to 147 cm and 19 trees above 90 cm. One of the 96, TREEID 10036194 with 98 cm, is mapped at (5600.32, 3660.15) on a golf course. Keep it at its mapped position and report the conflict.

Today's playable map contains 100 of the Waterloo trees and none from Kitchener, so Victoria Park cannot yet be visited. Of the 100, 93 match an existing map row exactly and seven have no row. Bind the 93 without adding a second tree, and add the seven through the city adapter. The remaining 360 Waterloo and 1,230 Kitchener trees go through the same adapter as their map pages arrive.

Of the 93 paired trees, 26 stand with the stem centre within 2 m of the edge of a mapped path. They are the first list for the root evidence review. The number confirmed is unknown until the photographs are reviewed. Record it in the build report, and accept zero.

## Art direction

The silhouette is an open, uneven vase with a low split, clear sky gaps between leaders, and hanging branchlets with upturned tips. It must differ from the framework's spreading broadleaf in a black outline without leaves.

Use the vegetation recipe of the [material library](material-library.md). Young bark is smooth silver-grey #a09e96. Mature bark is #7d7a72 and hangs in strips 0.3 to 0.6 m long and 0.03 to 0.06 m wide, with free ends lifting 5 to 15 mm. Blend the two with the framework's clamp((diameter − 3) / 87, 0, 1). Young twigs are #8a5a45 for the last 0.4 m. A fresh tear is #d8bf94 and weathers to #8d8578 over 30 game days. Cavities are #2b2621. These colours are chosen from the descriptions in the references. There is no text or marking.

Build one Blender source with two seeded variants, A and B, chosen equally by the framework's variant seed. Each level must fit these per-tree limits for one pass.

| Level | Leaves | Wood and roots | Total | Limit |
|---|---:|---:|---:|---:|
| L0 | 300 × 16 = 4,800 | 3,216 | 8,016 | 8,192 |
| L1 | 300 × 4 = 1,200 | 704 | 1,904 | 2,048 |
| L2 | up to four depth cards | 0 | 8 | 8 |

At L0 the wood is a 112 triangle trunk, 5 leaders of 160, 30 laterals of 48, 60 shoots of 12 and 144 triangles of root. The sum is 112 + 800 + 1,440 + 720 + 144 = 3,216. At L1 it is 32 + 5 × 48 + 30 × 12 + 72 = 704. L1 omits the shoot wood, so it may be used only where the image test passes.

The densest place holds 113 silver maples within 600 m, in Victoria Park. The most within 60 m of any one tree is 24, at (8268.1, 10059.25). As a combined worst case, draw 24 at L0, 89 at L1 and the other 1,577 at L2. That is 24 × 8,192 + 89 × 2,048 + 1,577 × 8 = 196,608 + 182,272 + 12,616 = 391,496 triangles per pass, and 782,992 with one shadow pass. Instancing by variant, level and pass gives at most 2 variants × 3 levels × 2 draws = 12 draw calls per pass.

Use one shared set of three 2,048 pixel square maps in BC7 or ASTC 4×4, 16.777296 MB with mips for the set. The 4 by 4 grid of 512 pixel cells uses 4 cells for leaf clusters, 4 for bark, 1 for keys, 1 for tears and cavities and leaves 6 empty. A 1.5 m cluster over 504 usable pixels gives 3 mm per pixel, so a 0.12 m leaf covers 40 pixels.

Render the tree beside the approved backed Arts Quad bench named by the [reference set](art-reference-set.md). If that approval is missing, use campus-bench.glb for scale and label the picture calibration only.

## Milestones

```json
[
  {
    "title": "Grow a recognisable silver maple at every trunk size",
    "goal": "Export the model and register the species profile so the Waterloo Park trees show the measured stem, low fork, arching limbs, shaggy bark, two-sided leaves and soil roots from sapling to veteran."
  },
  {
    "title": "Flash silver in the wind and follow the seasons",
    "goal": "Turn leaf clusters from the local wind with the stated formula in every view and shadow, and drive leaves, colour and keys from the shared calendar."
  },
  {
    "title": "Drop weak limbs in storms and keep them",
    "goal": "Decide storm failures from fixed draws, play one crack, fall and landing on open ground, save the result and publish the risk and drop hooks for the damage items."
  },
  {
    "title": "Place all 1,690 trees and hand over root evidence",
    "goal": "Bind the exact inventory in both cities without duplicates, publish the reviewed root ledger to sidewalks and prove matching images and cost near, far and in flight."
  }
]
```

## Acceptance checks

### Shared setup

These checks were worked out from the code, the map files and the inventory data. None of them has been run in the game, and none can be set up until tree-framework exists. The poses were compared with the mapped trees, paths, steps, buildings, water and ground heights, but nobody has looked through them. The builder first confirms each pose below and corrects any camera that is blocked, recording the change.

Run on Ralph in headless Chrome with Metal at 960 × 540 pixels, device scale 1, seed 17, default avatar, no held keys and empty storage. Positions are metres east and south, and camera heights are absolute metres. Yaw and downward pitch are in radians, so a negative pitch looks up. Fixed cameras have a 56 degree vertical field and never move the player. Unless a check says otherwise the case field when is 2026-07-16T13:00:00-04:00, the sky is Clear and wind is pinned to [0,0]. Set the date through when, never by replacing Date.now. Wait for game, fonts, terrain, pose, environment-state/published, wind-field/published, tree-framework/ready and tree-silver-maple/ready, never for a number of frames. Start each check in a fresh page. The controls walk.things.stop() and walk.things.restart() stop and start every feature together, because there is no control for one item.

Milestone 1 delivers registerCapture('tree-silver-maple', adapter) and walk.silverMapleQA on loopback only, with ready, tree(id), parts(id) and reset. It uses walk.treeQA from the framework for size changes and channel pins. Milestone 2 adds clusters(id, age), which returns each turn angle. Milestone 3 adds storm(id, peak, direction), forceDraw(id, path, draw, size, part), advance(seconds), drops(), hold(positions), which registers a test occupancy reader and returns its release, and block(boxes), which adds temporary solids to the footprint test and returns their removal. A storm made by storm() is saved like a real one. Milestone 4 adds census() and evidence(record).

| Name | Player position, ground height | Player yaw, pitch | Fixed camera and yaw, pitch |
|---|---|---|---|
| Park, tree w-10304746 at (1000.20, 318.46), ground 2.470 | (1008.65, 300.33), 2.369 | 2.7053, −0.25 | Wide (1000.20, 14.47, 363.46), 0, 0 |
| Street, tree w-10108222 at (702.16, 837.44), ground −2.306 | (708.20, 831.94), −2.389 | 2.3099, −0.10 | Wide (719.07, 8, 843.60), 1.2217, 0.15 |
| Sapling, tree w-10303673 at (438.65, 378.83), ground −1.643 | (438.65, 384.83), −1.264 | 0, 0 | Wide (445.65, 1, 378.83), 1.5708, 0.15 |

Two more fixed cameras look at the Park tree. Ring is at (1000.20, 3.77, 321.46) with yaw 0 and pitch 0. Crown is at (1000.20, 8, 335.46) with yaw 0 and pitch −0.30. The Park player stands on lawn 20 m from the trunk and looks roughly south at it. The lawn is wide to the north, but paved service roads pass about 4 to 5 m from the trunk to the south-east.

### Checks

1. Milestone 1. In Park take the player, Wide and Ring views. The tree is 21.21 m tall and its recorded diameter is 122 cm. Expect a stem radius of 122 / 200 = 0.610 m at 1.3 m, a fork at 0.12 × 21.21 = 2.545 m, five leaders, 30 laterals, 60 shoots and 300 clusters. Leader 1 has a radius of 0.546 × 0.610 = 0.333 m at the fork. The crown radius is 10.0 m, inside the outline limits of 8.15 × 1.564 = 12.75 m and 8.15 × 1.902 = 15.50 m. The lowest leaf is no lower than 2.97 m above local grade. Allow 0.01 m on every length. The pictures must show the low split, loose bark strips and drooping branchlets with upturned tips.

2. Milestone 1. In Park with leaf coverage pinned to 0, render the tree as a black outline from Wide, then the framework's kind 0 fallback with the same height and diameter. In the silver maple at least three separate stems cross a horizontal line 6 m above grade. The fallback shows one. This confirms the species can be recognised in winter.

3. Milestone 1. In Park replace this one tree at 1, 2, 3, 4, 5 and 6 s after ready with diameters of 3, 15, 25, 45, 90 and 156 cm, with no measured height or outline. Take the player and Wide views each time. Expect heights of 2.82, 8.08, 11.12, 15.76, 21.53 and 21.53 m. The 15 cm value is (6.37 + 9.79) / 2 = 8.08 and the 25 cm value is (9.79 + 12.45) / 2 = 11.12. Expect stem radii of 0.015, 0.075, 0.125, 0.225, 0.45 and 0.78 m. Expect 1, 1, 3, 3, 5 and 5 leaders with nonzero length. Leaf blades stay 0.12 m long at every size.

4. Milestone 1, edge case. In Sapling take the player and Wide views. The recorded diameter is 1 cm. Expect the row height of 3.65 m, a stem radius of 0.005 m at 1.3 m, a crown radius of 0.6 m, one leader, 60 clusters, no visible roots and a collider radius of 0.085 m.

5. Milestone 1. In Street take the player and Wide views. The diameter is 93 cm, so the measured stem radius is 0.465 m and the full foot radius is 0.465 × 1.3 = 0.6045 m. The path centre line is 1.66 m from the stem and the path is 1.69 m wide, so its near edge is 1.66 − 0.845 = 0.815 m from the stem. Every root point must lie on soil, and roots heading for the path must end at or before 0.815 m. No root vertex may lie above paving. Move a 0.05 m radius probe toward the stem from the east at 1 m above grade. Under the framework's rule for paired rows the circle is 0.4129 m, so the probe touches at 0.4619 m from the axis and is clear at 0.4639 m, 0.001 m either side of 0.4129 + 0.05, and the report names this stem as 0.052 m wider than its circle. If the framework's owner has accepted the measured rule, it touches at 0.6535 m and is clear at 0.6555 m, either side of 0.6045 + 0.05. State in the report which rule was installed.

6. Milestone 2. In Park pin the wind to [0,0], [1.5,0], [2.5,0], [5,0] and [10,0] m/s in turn. At each, read clusters('w-10304746', age) at ages 0 and 0.5 s and take the player, Wide and Crown views. The formula gives these exact counts of partly or fully turned clusters, then fully turned clusters, out of 300.

   | Wind, m/s | Age 0 s | Age 0.5 s |
   |---:|---:|---:|
   | 0 | 0, 0 | 0, 0 |
   | 1.5 | 0, 0 | 0, 0 |
   | 2.5 | 23, 0 | 24, 0 |
   | 5 | 95, 24 | 62, 26 |
   | 10 | 208, 167 | 218, 163 |

   At 10 m/s the mean turn at age 0 is 0.603 of 150 degrees, within 0.001. The Crown view shows separate pale sprays among green ones. At 0 and 1.5 m/s it shows no turned spray.

7. Milestone 2. In Park remove the shared wind pin, because a pinned wind turns pulses off. Set the case's fixtures['wind-field'] to base [5,0] and a pulse with origin [1000.20, 318.46], amplitude 1 and startMs equal to the case instant. The headroom is 17 × 5 / 18 = 4.722 m/s, so the crest is 9.722 m/s times the field's local gain. Record the player view and Crown from 0 to 2.5 s. The cluster angles must equal the formula evaluated with the wind speed that the framework reports for the tree at each recorded instant, within 0.5 degrees. The mean of f must be highest at the 0.5 s crest and back to its starting value by 2.2 s. The pulse fixture exists today. If it cannot be used with the framework's animation time, pin 5, 10 and 5 m/s at 0, 0.5 and 2.2 s, and report the substitute.

8. Milestone 2. In Park pin the season channels rather than waiting for dates. With coverage 0.5 expect 150 clusters. With coverage 1 and full autumn tint expect the silver-maple colours of fall-colour, or #d9c354 if it is absent. With the seeds counter pinned to 0, 0.5 and 1, expect 300 × 12 = 3,600 keys, then 1,800, then zero. In a detached reader of the calendar, expect the counter to be 0 at the release peak, 0.5 midway between dates.release[0].peak and dates.release[0].end, and 1 at the end. In winter, coverage 0 with a pin of [10,0] turns no cluster. Take the player and Wide views of each state.

9. Milestone 3. In Park call storm('test-1', 25, [0,−1]), a wind blowing north toward the lawn behind the trunk, with sound enabled and both sounds loaded, and force leader-1's three draws to 0.0199, 0.5 and 0. Leader-1's own defect draw is 0.9718, which is above 0.40, so it is sound and P = 0.02. The part is lateral-1a. Record the player view, Wide and a fixed camera at (1012.20, 6, 330.46) with yaw 0.7854 and pitch −0.10. The break is at 2.545 + 0.35 × (21.21 − 2.545) = 9.078 m, so the fall lasts √(2 × 9.078 / 9.81) = 1.360 s. The drift is the smaller of 2 m and 0.1 × 25 × 1.360 = 3.40 m, so it is 2 m north. Lateral-1a points roughly east, so it lies about between x 1000.8 and 1004.4 near z 316.4, which the map data marks as lawn. Observe both sounds through the audio system's observe function. Expect the crack at 0 s, removal and one onLimbDropped event at 0.40 s, contact at 1.760 s and collision on at 2.060 s, each within one simulation step. The tree then has 290 clusters, a pale stub and one lying limb wholly on grass. The reported mass is 24 kg within 0.5 kg.

10. Milestone 3, edge cases. Repeat check 9 in fresh pages with these changes. With the draw at exactly 0.02 nothing falls. With a peak of 11.18 m/s and a draw of 0 nothing falls, because P is 0. With a size draw of 0.1499 the whole leader falls and 240 clusters remain. With the player standing at (1002.60, 316.40) for 5 s the limb stays up, and it falls after walk.go returns the player to the Park pose. Repeat with hold() at the same point in place of a resident, because the harness has no control that keeps a chosen resident there. With all eight footprints blocked through block() nothing falls and the leader is listed as lapsed. Take the player view and Wide after each.

11. Milestone 3. After check 9 reload the page. The stub and the limb are in the same place within 0.001 m, and no sound plays. Use walk.clockQA.live().skip with an owner, a new id, a reason and durationMs to reach 47 hours after the drop, and the limb is still there. Move the player 40 m away facing away, skip 2 more hours to 49 and it is gone while the stub remains. A skip clears the pinned time, and an event can interrupt it, so read the clock after each one and skip the remainder with another id. In another run call walk.freeze(true), use walk.step to reach 0.20 s, then call walk.things.stop() and await walk.things.restart(). All features restart. The part is still attached after the restart and then drops once, with one saved record and no duplicate. Hold claimDrops from a test owner and repeat the storm. Expect no built-in drop.

12. Milestone 3. For each of the 1,690 inventory trees evaluate limbRisk at 11.18, 19.444 and 25 m/s and add P over all active leaders, using 31.76 and 40.90 cm for missing diameters in Waterloo and Kitchener and the 10 to 40 percent defect share as an expectation. For this estimate count 1, 3, 4 and 5 leaders from 0, 15, 45 and 75 cm. The sums are 0, 26.63 and 124.58 within 0.05. No value of P is above 0.12, and none falls when the wind or the diameter rises.

13. Milestone 4. Run census() on the frozen inventory of 24 December 2026. Expect 460 w- trees and 1,230 k- trees, 1,690 distinct IDs, 100 in today's playable map, 93 bound to existing rows and seven added. Expect no tree from acer-soft-maple or acer-x-freemanii. Expect 96 trees in Victoria Park with a mean of 67.16 cm. On a newer inventory explain each difference by ID. Take the Park player view and Wide, and confirm there is one trunk at the anchor.

14. Milestone 4. In Street submit a test evidence record that marks the path edge nearest to w-10108222 as confirmed. Sidewalks has no code today, so the result that applies now is that rootEvidence returns the record and reports the missing consumer. Once sidewalks is installed and its owner reads the ledger, expect 18, 12 and 6 mm at the lifted joint within 1 mm, then remove the record and expect zero lift. In both cases a record marked no evidence produces zero lift. Check that every one of the 26 reviewed trees has a state and a source or a reason. Take the player view and Wide.

15. Milestone 4. In Park, Street and Sapling, at winds of [0,0] and [10,0], freeze the state and render the framework's full, automatic and forced candidate detail from the player and Wide poses. Do the same from (1000.20, 545, 318.46) with yaw 0 and pitch 1.5707 for the flight, because the harness rejects a pitch above π/2. Compare them before the interface is drawn. Coverage must be identical and every sRGB channel of every pixel must be within 1 of 255. The turned clusters must be the same ones. A level that fails is not used at that distance.

16. Milestone 4, performance. In the Park player view at [10,0] measure alternating runs with this profile enabled and with the framework's fallback in its place, three of each. Skip five warm draws, sort the next 30 durations and use samples 15 and 29, then take the middle of each set of three. Use the framework's own timing method, which reads one pixel back after the render. Each result may exceed its paired fallback by at most 10 percent, a chosen allowance for variation between runs. Silver maples use no more than 12 draw calls per pass and 16.777296 MB of textures. In a detached scene draw 24 trees at L0, 89 at L1 and 1,577 at L2, and expect no more than 391,496 triangles per pass.

## Out of scope

- Placing trees that are not in the city inventories belongs to private-and-woodlot-trees.
- The shared tree generator, bending and level selection belong to tree-framework and level-of-detail.
- Soft Maple records and other maples belong to city-tree-inventory and their own species items.
- Paving geometry and trip edges belong to sidewalks.
- Uprooting, blocked roads, injury, crews and chippers belong to windstorm-damage, destructible-vegetation, damage-model and damage-repair-crews.
- Ice belongs to ice-storm-glaze. Keys and twigs on the ground or in the air belong to fallen-branches-and-tree-litter and airborne-seeds-and-petals.
- Wire clearance cuts belong to tree-pruning-and-utility-clearance.
- The rest of Victoria Park belongs to victoria-park-plantings.
