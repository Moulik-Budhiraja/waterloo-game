# Wetlands and marsh ground

## Summary

This item turns the mapped wetlands of Waterloo and Kitchener into wet, uneven ground. Swamp floors get hummocks and hollows, marshes get soft beds, and pools rise in spring and after rain and are mostly gone by late August. Boots sink, walking slows, a careless runner can lose a shoe, and a car bogs down. In winter the muck freezes until it carries a person and, by mid-January, a car. Residents stay on paths and boardwalks. Plants, creeks, stormwater ponds and boardwalks belong to other items.

The wishlist's 240 mapped wetland areas for Waterloo come from a map of McCall, Idaho. This spec uses Ontario and city data instead.

## References

I read or queried every source below on 24 December 2026. I did not run the game or time any footage.

**The layer that must not be used**

- [The wetland layer named in the wishlist](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Wetlands/FeatureServer/0), last edited 21 January 2016, has 240 polygons. Its [item page](https://www.arcgis.com/sharing/rest/content/items/34174049d188440b8057e553f6b98ae2?f=json) says it shows wetlands in McCall, Idaho, for training only. Take nothing from it.

**Where the wetlands are**

- [Ontario wetlands](https://ws.lioservices.lrc.gov.on.ca/arcgis2/rest/services/LIO_OPEN_DATA/LIO_Open01/MapServer/15), Ontario Ministry of Natural Resources, Open Government Licence, row dates 2019 to 2022. Clipped to the city boundaries, Waterloo has 155 polygons and 399.24 ha, and Kitchener 352 and 642.93 ha. Five cross between them, so 502 are different. Nearly all state an accuracy of 10 m. Take: the main outlines, the type and the name of the wetland complex.
- [Kitchener ecological land classification](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Park_Natural_Area_Ecological_Land_Classification/FeatureServer/0), edited 9 December 2026. It has 625 polygons, of which 225 are wetland or open water. Take: finer outlines, the plant community, and whether the soil is mineral or organic.
- [Kitchener storm facilities](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Storm_Facilities/FeatureServer/0): 70 of 169 have the type `WETLAND`, 92.60 ha of outline. Take: the constructed wetlands, through [stormwater-ponds](stormwater-ponds.md).
- [OpenStreetMap](https://www.openstreetmap.org/copyright) areas tagged `natural=wetland`, extracted at 09:05 UTC on 24 December 2026 under ODbL: 92 in Waterloo and 133 in Kitchener, 224 different ones. Take: marsh and reed bed shapes that the province missed.
- [Waterloo air photos, spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, and [Kitchener air photos, 2026](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), both about 0.1 m a pixel. Waterloo Park has three pale cattail beds beside Laurel Creek, split by narrow dark gaps. In Huron Natural Area a boardwalk crosses a flooded swamp. Take: the outlines of beds and the look from above.
- [Ontario lidar terrain model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer), 0.5 m cells. I sampled five sites. Take: the shape of the ground.

**How the ground behaves**

- [Diamond and others, 2019](https://hess.copernicus.org/articles/23/5069/2019/), laser scans of ten black ash swamps in Minnesota. Hummocks stand 0.31 ± 0.06 m high and cover about 1 m² each. At wet sites they are about 1.5 m apart, and the wettest have the tallest. Take: size, height and spacing.
- [Mills, 2015](https://uwspace.uwaterloo.ca/handle/10012/9453), University of Waterloo thesis on Beverly Swamp near Hamilton. The water table rises at spring melt, is lowest near 25 August and rises again in autumn. Its figure 2.6 spans about 0.18 m above ground to 0.65 m below. Take: the yearly curve.
- [Marsh elevation mapping in Maryland](https://par.nsf.gov/servlets/purl/10316990), 20 May 2021, and [lidar correction in tidal marshes](https://repository.library.noaa.gov/view/noaa/48453/noaa_48453_DS1.pdf), Buffington and others. Lidar reads dense marsh plants as ground: 0.195 ± 0.114 m too high over 567 points in the first and 0.10 to 0.40 m in studies the second collects. I found no figure for a pure cattail bed. Take: lidar inside a cattail bed is not the soil.
- [US Army FM 4-30.31](https://archive.org/details/MManuals), 19 September 2006, paragraphs 2-23 to 2-26. A vehicle mired to the wheel hub needs a pull equal to its weight, and over the hub twice that. Pulling it out the way it came saves about 10%. Take: the resistance of a bogged car.
- [Bearing strength of frozen peatland](https://coldregionsresearch.tpub.com/CR95_01/CR95_010018.htm), US Army cold regions laboratory report 95-1, after Rummakainen 1984. Frozen peat with a wet top bears a horse at 0.05 m, an empty four-ton truck at 0.15 to 0.25 m and a ten-ton truck at 0.25 to 0.40 m. A [later report](https://coldregionsresearch.tpub.com/SR04-1/SR04-10072.htm) gives the rule: frost depth in metres is 0.10 times the root of the weight in tons. The web text lost the root sign, but only a root fits the table. Take: what the frozen crust carries.
- [Huron Natural Area](https://www.kitchener.ca/parks-and-trails/parks/huron-natural-area/), City of Kitchener, undated: visitors stay on the trails and dogs stay on a leash. Take: what residents do.

**The two games**

- [Red Dead Redemption 2 details, part 3](https://gamingbolt.com/15-tiny-but-amazing-red-dead-redemption-2-details-you-need-to-see/3), undated: Arthur's gait slows in deep swamp mud. [Part 11](https://gamingbolt.com/15-tiny-but-amazing-red-dead-redemption-2-details-you-need-to-see/11): a body thrown into swamp mud sinks slowly, and the mud closes when it is picked up. Take: mud that slows and closes again.
- [Running through a wet mud street in Red Dead Redemption 2](https://tenor.com/view/rdr2-running-man-gif-17972421), 1 August 2020. The frame count is in [ground-material-behaviour](ground-material-behaviour.md): one splash for each step, gone in 0.27 s. Take: one short, dark splash per step.

## Player experience

**On foot.** You leave the path behind the campus residences in April and walk down the bank into the trees. The first step on the flat goes in past the ankle with a dull squelch. You learn to go from hummock to hummock, because their tops are nearly firm. Each foot leaves a hole that fills with brown water and slowly closes. Back on the path you walk at full speed.

**A lost boot.** You run through a hollow and one step comes up light. The shoe is still in the hole, heel up, and you are standing in a sock. Press E to work it free, or find it there next week. It never happens on firm ground or twice in a row.

**In a car.** A car that drives into a swamp slows hard, throws mud and settles. Holding the accelerator only digs it deeper. The driver can always get out and walk. On drier meadow, speed carries a car through and stopping does not.

**Through the year.** The same hollow holds a pool in April, black mud in June, firm cracked soil in late August, new water after autumn storms and grey ice at Christmas. Early in December the crust lets a boot through. By February a car can cross, and at the end of March it cannot.

**Residents.** People keep to trails and boardwalks and nobody cuts across the marsh. Someone nearby may turn to look when you go in over the knee or a car bogs.

**Good:** the muck slows you while you are in it and never after. Pools lie flat in hollows, never on a slope or a hummock. You can see where the firm steps are.

**Bad:** a flat sheet of water with trees through it, feet hovering over mud, repeated bumps in rows, a message that says you are stuck, or a player trapped with no way out.

There is no meter, warning text or marker.

|Action|Result|
|---|---|
|Walk, run, stop or turn in muck|works, with the speed limit below|
|Jump|the jump keeps its height; the landing sinks to the firm layer; the speed limit holds in the air and for 0.4 s after a jump out of the muck, so hopping gains nothing|
|Crouch, aim, call, eat, trade|unchanged|
|Fall or be knocked down|the body comes to rest on the firm layer, half in the muck, and gets up by the usual rise|
|Drop or throw an object|it sinks at 0.01 m/s to the firm layer, and its owner's usual pick-up rule still applies|
|Dig, burn, build or fish|nothing new|
|Drive or push a car in|see Cars|
|Cycle in|the player cannot ride a bicycle today. Once `bicycle-riding` ships, the rider stops within 2 m and steps off|

## Behaviour and numbers

Lengths are metres. East is x, south is z, and y is height above sea level minus 330. "Chosen" marks a value I set, with the reason beside it.

### Which ground is wetland

Read four sources and give each point to the first one that covers it.

|Order|Source|Rows|Waterloo, ha|Kitchener, ha|
|---|---|---|---|---|
|1|Kitchener storm facilities of type `WETLAND`|70|0|92.60|
|2|Kitchener land classification, wetland codes|225|0|224.40|
|3|Ontario wetlands|502|399.24|431.22|
|4|OpenStreetMap wetlands|224|21.61|35.76|
| |Total|1,021|420.85|783.97|

The finer source comes first. Each area is what a source adds after those above it. Together they are 1,204.8 ha, 6.4% of Waterloo and 5.7% of Kitchener. The build tool must reproduce them within 0.5%.

Then subtract, in this order: buildings, paved ground, rail, mapped paths with 0.5 m on each side, lakes and ponds, creek channels from [creeks-and-streams](creeks-and-streams.md) with their banks, and any place where the 2026 photo shows new construction. Drop pieces under 25 m². Every one of the 1,021 source rows gets a line in a ledger with city, source, class, area kept, area removed and the reason, even if nothing is left.

The land classification codes contain typing errors, so remove white space, use capitals and match only the beginning. `SW` is swamp, `SWT` thicket swamp, `MAM` meadow marsh, `MAS` shallow marsh, `SA` shallow aquatic, and `OAO`, `OAW`, `OA` and `OW` open water. `OAGM1` is a crop field and is refused. In the `SW`, `MAM` and `MAS` codes the letter `O` or the digit `0` after the group letters means organic soil and `M` means mineral.

### Classes

|Class|From|Hummock height `a`|Share of sites filled|Muck depth `k` in hollows|
|---|---|---|---|---|
|Organic swamp|`SW…O`|0.31|0.70|0.25|
|Mineral swamp|`SW…M`, provincial swamp, unknown under trees|0.25|0.70|0.20|
|Thicket swamp|`SWT`|0.25|0.70|0.20|
|Meadow marsh|`MAM`, OSM wet meadow, unknown in the open|0.12|0.50|0.10|
|Shallow marsh|`MAS`, `SA`, provincial marsh, OSM marsh and reed bed, constructed wetland inside the pool|0.15|0.50|0.30|
|Mud flat|OSM tidal flat, drained pool margins|0|0|0.25|

0.31 is from Diamond and applies to the wettest class. The others are chosen lower, as hummocks grow with wetness. A provincial marsh inside a land classification polygon takes the finer class. The two "bog" polygons in OpenStreetMap become organic swamp until a dated photo shows open bog. "Under trees" means the point lies in a mapped wood or at least half the photo cell is tree crown.

Muck depth is how far an adult's shoe sinks. The depths are chosen: 0.10 covers a shoe, 0.20 passes the ankle, 0.30 reaches the lower calf. No published table gives them. On a hummock `k` is 0.03 at the crown and rises smoothly to the hollow's value at its foot.

**Constructed wetlands.** The pond owner supplies the outline, pool, bed and level. This item adds the muck of a shallow marsh inside the pool where water is at most 0.60 m deep, and of a meadow marsh in the band up to 0.15 m above the normal level. It does not reshape the bed.

### Shape of the ground

1. Take the survey height at 0.5 m spacing. Average it over 3.5 m, to remove lidar noise.
2. Lay a world grid of 1.5 m squares. Hash the square's two indices with the salt `wetland-ground/1`. A site is filled when its first draw is under the share in the table. Its centre moves by up to 0.375 m on each axis. Its height is `a × (0.8 to 1.2)` and its radius `R` is 1.04 m × (0.75 to 1.25).
3. The height above the hollow at distance `d` is `h × (1 − (d/R)²)²` inside `R`. At `R` = 1.04 this is over half its height across 1.0 m², as in Diamond. Where two overlap, take the higher.
4. A mapped tree pulls the nearest filled site within 1.5 m to its trunk, because trees grow on hummocks.
5. Subtract the 10 m average of the added height, so the wetland as a whole stays at its surveyed level.
6. Limit slopes to 35°, under the player's 40° limit, on the firm layer as well as the muck, by lowering any crown that is too steep. Fade the added height to zero over the last 1.5 m inside the outline.

On average the nearest other crown is 1.28 m away. That is a little under Diamond's 1.5 m, chosen so that a stride of 0.7 to 1.3 m reaches from one to the next.

The muck on a normal mineral swamp hummock is 1.54 × 0.25 / 1.04 = 0.37, or 20°, at its steepest. The firm layer under it also climbs from 0.20 to 0.03 below the muck, so it reaches 1.54 × 0.42 / 1.04, or 32°. A small, tall organic hummock would reach 49° there, so rule 6 names both layers. Run on the lidar at the campus swamp, these rules give a relief with a standard deviation of 0.14 m and 0.44 m between the 5th and 95th percentile. The raw lidar there has 0.16 m, creek banks included.

**Cattail beds beside a lake or creek.** Lidar there is unusable: at Waterloo Park it gives −5.63 for the bed, 0.6 m above the lake at −6.267, while the 2026 photo shows dark gaps between the clumps. Plants account for part of that, and the creek was rebuilt after the flight. Trace the bed from the photo. Inside it, set the floor to the owner's normal level minus 0.15, with clumps up to 0.05 above the level and gaps down to 0.25 below. Today's creek strip beside them is painted on ground at −5.5 to −6.1, up to 0.8 m above the lake. Until [creeks-and-streams](creeks-and-streams.md) cuts the real channel, this item also lowers that strip to the lake's level between south 306 and 420, with 8 m ramps at both ends. Outside the traced edge, blend to the surveyed ground over 4 m with a smoothstep. The drop there is at most 0.8 m, so the bank is at most `atan(1.5 × 0.8 / 4)` = 17°. The depths are chosen to fit the photo and the pond spec's 0.30 m limit for cattails.

The three beds in Waterloo Park, east then south:

- North-west: (711,306) (735,307) (745,321) (757,338) (761,350) (762,365) (750,370) (738,369) (728,365) (722,348) (722,338) (731,330) (718,320).
- South-west: (744,378) (752,371) (763,371) (763,409) (753,409) (750,392).
- East: (771,372) (783,371) (789,383) (791,408) (788,427) (776,418) (770,395).

### Two surfaces

Every wetland point has two heights. `G` is the drawn surface of the muck. `B = G − k'` is the firm layer that carries bodies, where `k'` is today's muck depth. A leg then disappears into the muck with no special animation.

- `Ground.at` returns `B` in wetland cells, through one `Grade` for each outline with four facets per 2 m cell. Bodies then stand on `B`.
- Grades must exist before `new Plan` in `src/main.ts`, because `Plan` hands the whole list to `terrain.grade` once. So one boot file, loaded beside `bootstrap`, holds the firm layer of every wetland in the present map.
- `Ground.grade` samples up to 81 points in each 2 m cell of a grade's box. Give long outlines several tight boxes. The added starting time is unmeasured, so milestone 1 measures it first.
- `Surfaces.compile` rebuilds each tile's index after `Terrain.shape`. At its end, move the triangles of wetland cells to the back of the index, with their face and side records, and note where they start. A tile stops drawing there only while this item's muck for it is on screen. Otherwise the terrain is drawn at `B`, so there is never a hole. `level-of-detail/ground.ts` sets its own draw range and must stop at the same place.
- This item draws the muck mesh at `G`, which meets the terrain's edge at the same points.

A dropped object would fall straight through the muck to `B`. While its centre is under `G` and nothing carries it, push up with `forceAt` by `mass × (9.81 + (−0.01 − v) / step)`, never downward, with `v` its vertical speed. It then sinks at 0.01 m/s.

`k'` changes with the season, so `B` is stored for the full `k`, and the difference is added by support pieces described under Winter.

### Water table and pools

`D` is the depth of the water table below the local median ground, taken over 10 m. Negative means above ground. Join these points with straight lines and repeat each year:

|1 Jan|1 Apr|15 May|1 Jul|25 Aug|15 Oct|1 Dec|
|---|---|---|---|---|---|---|
|0.05|−0.15|0.00|0.25|0.60|0.35|0.10|

The shape and the lowest date follow Mills. Both ends stay inside the measured range. Shallow marsh and mud flats that touch no lake, creek or pond use the same curve less 0.25 m, chosen because they are the wettest classes. Those that do touch one use the owner's level.

**Rain.** Keep a store `P` in mm. It gains the liquid rain and drains with `P = P × e^(−t / 5 days)`. The table rises by `P / 0.30`. A storm of 36 mm lifts it by 36 / 0.30 = 120 mm at once, and 44 mm of that remain after five days. The 0.30 is chosen as the share of a peaty soil that drains freely, and five days so that a wet week still shows the next weekend. Take `liquidMm` for each whole hour of the last 40 days from the weather owner's `effectiveTotals`, which also covers weather chosen by hand, and let each hour drain from its end. Keep finished hours. The first 960 calls have not been timed, so spread them over at least 20 frames.

**Pools are always flat.**

1. On the final `G`, fill the ground from its edges inward by priority flood. Each connected hollow gets its spill height `F`.
2. Its water level is `L = min(median ground of that hollow − D, F)`. Water that would rise higher runs off.
3. Water stands where `G < L`. Drop pools under 0.5 m² or nowhere 0.03 m deep.

The build tool computes hollows, medians and spill heights once. At run time only `D` changes. Redraw when a level has moved by 5 mm.

I ran these rules offline on the lidar with mineral swamp values. Share of ground under water:

|Place|Net area, m²|15 Apr, `D` −0.10|24 Dec, 0.06|10 Jun, 0.14|6 Oct, 0.39|25 Aug, 0.60|
|---|---|---|---|---|---|---|
|Campus swamp (−622, −12)|32,186|16.6%|11.3%|2.4%|0.1%|0%|
|Swamp by Columbia Lake (−1415, −640)|5,723|40.4%|20.9%|7.7%|0.1%|0%|
|Swamp by Columbia Lake (−1400, −545)|5,160|18.8%|11.3%|2.2%|0%|0%|
|Swamp with a footpath (−723, 1445)|17,178|8.2%|5.8%|0.9%|0%|0%|

The last site falls 4 m from end to end, so one level for each wetland would be wrong. The largest April pool on campus is 547 m² around (−602, 55), at −0.056 and up to 0.23 m deep. Other hash draws move these figures a little, so the checks allow ±4 points.

**Today's muck depth.** Let `t` be the height of the ground above the water at that point. Then `k' = k × clamp(1 − t / 0.60, 0.3, 1)`, and never under 0.03. In a campus hollow, about 0.08 m below the median, this gives 0.20 in April, 0.10 on 6 October (1 − 0.31/0.60 = 0.48) and 0.06 on 25 August. 0.60 is chosen so that the driest week can be run on.

### Walking and running

`f = clamp(1 − 0.5 × k'/0.30 − 0.3 × h/0.60, 0.35, 1)` with `h` the depth of standing water. The walking limit is `1.93 × f` and the running limit is `5.8 × f²`. The square is chosen because running in muck costs far more.

|Ground|`f`|Walk, m/s|Run, m/s|
|---|---|---|---|
|Hummock crown, 0.03|0.95|1.83|5.23|
|Meadow marsh, 0.10|0.83|1.61|4.03|
|Swamp hollow, 0.20|0.67|1.29|2.58|
|Swamp pool, 0.20 with 0.15 of water|0.59|1.14|2.03|
|Cattail bed, 0.30 with 0.15 of water|0.43|0.82|1.05|
|Lowest possible|0.35|0.68|0.71|

Use the deeper of the two feet. The limit eases in over 0.15 s, sent as falling caps, and has no ease coming out. Send it as a player controller `coating` with this item's ID, acceleration 0.6 and traction 0.7, both chosen to feel heavy without sliding. The controller multiplies them, to 0.42.

The controller has no call that removes a coating, and muck and lawn often share one ground part. So on the first tick with both feet on firm ground send a neutral one: cap 100, acceleration 1, traction 1. It acts one tick later, 1/120 s. The controller also drops every coating in the air, where a hop would reach 5.6 m/s. Add an optional `air` flag to the request, set it here, and keep flagged coatings until landing. Once `wading-and-mud` ships it reads `at()` from here and sends the coating itself.

**Each step.** The foot goes in within 0.12 s of contact. It leaves a hole as wide as the shoe. In ground with `k'` of 0.10 or more the hole fills with water over 3 s and closes to a 0.03 m dimple over 40 s. Keep the last 48 holes. The foot then lifts with a suction sound, and in water each step makes one splash up to 0.35 m high that ends within 0.27 s. Drying mud stays on the shoes and trouser legs up to the depth reached, through `mud-and-dust`. Until that ships, no mark is drawn.

### Losing a boot

- **When.** `k'` is at least 0.20 and the hollow is wet to the surface. The step is a running step, or the first step after standing for 3 s or longer. Neither foot lost a shoe in the last 10 game minutes, and the shoe is not laced above the ankle.
- **Chance.** One draw per such step, under 1 in 40. That is some 50 m of running, chosen so that a short crossing usually goes well. The draw uses the save seed and the count of such steps, so reloading does not change it.
- **What happens.** At lift-off the shoe stays. The next step lands on the sock. The body checks its stride for 0.35 s. The shoe stands in the hole, heel up, its top 0.04 m above the muck.
- **Getting it back.** Within 1.1 m and facing it, E offers `Pull out boot`. The hand reaches it at 0.45 s, it comes free at 1.10 s with a pop, and it is back on the foot at 2.40 s. Moving or being hit before 1.10 s cancels, and the shoe stays. After 1.10 s and before 2.40 s it is in the hand, and moving on keeps it there as a held object.
- **Without it.** The walk is unchanged, and the footstep is a soft slap. There is no limp.
- **Later.** The shoe stays where it is through saving and leaving. At most eight shoes are kept, and the oldest unseen one goes first. A shoe left for seven game days may be taken out by a trail walker to the nearest path end, once `lost-and-found` exists.

Residents lose none, because they do not go in.

### Cars

A wheel sinks deeper than a shoe. With `v` the wheel's speed over the ground in m/s, the sinkage is

`e = min(k' + 0.14, k' × (1 + 0.5 × (1 − clamp(v/8, 0, 1))) + dig)`.

`dig` grows by 0.03 m/s while the accelerator is over 0.3 and the car is under 0.5 m/s. This item saves it under the car's parking key until the car leaves, because the car's own save has no field for it. The limit of `k' + 0.14` keeps the car's underside, 0.16 m over the tyre's lowest point, just clear of the firm layer in a flat hollow. A hummock can ground the car, which slows it more. The wheel's ground in `Road.sample` is `G − e`.

The force against motion is `load × max(0.12, e / 0.34)`. The wheel radius is 0.34 m, so a car down to its hubs feels its own weight, as in the Army manual. 0.12 is the wet mud drag already set by the ground material table. Going back along its own ruts takes 0.9 of the force. Apply it at each wheel with the physics service's `forceAt`, never more than would stop the car within the step.

Grip is that table's wet mud value, 0.35 of dry. For today's built-in car, which drives all four wheels with 1.35, that is 0.47 of its weight. For the planned handling model it is 0.385 for four driven wheels and 0.23 for front drive.

|Muck|Resistance at 8 m/s and over|Resistance when slow|Today's car, 0.47|Front drive, 0.23|
|---|---|---|---|---|
|0.06, swamp in August|0.18|0.26|passes|passes if it keeps moving, digs in from rest|
|0.10, meadow marsh or swamp in October|0.29|0.44|passes, but digs in if started from rest|bogs after about 36 m from 30 km/h|
|0.20, swamp|0.59|0.88|bogs|bogs|
|0.25, organic swamp or mud flat|0.74|1.10|bogs|bogs|
|0.30, cattail bed|0.88|1.29|bogs|bogs|

On flat ground I stepped the formulas at 120 Hz for a car that enters at 8.33 m/s, 30 km/h. With no accelerator today's car also slows itself by 1.23 + 0.0015 v² m/s², so it stops after 4.4 m in swamp and 3.1 m in a cattail bed. At full accelerator an ordinary sedan stops after 19.3 m and 6.7 m, a worn one, whose engine is weaker than its grip, after 11.0 m and 5.4 m, and front drive after 8.1 m and 4.5 m. Entering at 13.89 m/s the sedan reaches 73.7 m and 22.0 m.

**Throwing mud.** A driven wheel that spins in muck throws clods for up to 6 m behind it, from the ground material item's throw pool. Each wheel cuts a rut 0.22 m wide and as deep as `e`, with 0.06 m ridges. Ruts fill with water where the table reaches them and fade over three game days. Keep 400 points of rut.

**Getting out.** The driver can always leave. `landing` in `src/driving.ts` already accepts muck and pools at either side where the firm layer is within 0.4 m of the car's height. Hummocks can block both, so in a wetland also try behind and in front, and allow 0.7 m.

**Getting the car out.** It stays where it is, saved like any parked car. A tow truck here can pull 25 kN, chosen as a light truck's winch. A 1,480 kg car dug into swamp at `e` = 0.34 needs 1,480 × 9.81 × 1.0 × 0.9 = 13.1 kN when pulled back the way it came, so one truck is enough. `tow-trucks` and `towing-and-impound` own the visit and its price. Until they ship, a bogged car that nobody has seen for 24 game hours returns to its own parking place, which its `car.parking` record keeps, clean and undamaged.

A resident's car that is pushed in follows the same rules. Today's drivers cannot leave a car, so the driver stays until [traffic-driver-ai](traffic-driver-ai.md) lets them out.

### Winter

Use the day's mean `T` of the low and high from `temperature-and-comfort`'s `anchors(date)`, starting from no ice on 1 November.

- Below 0 °C the frozen crust in muck grows by `h = √(h² + 100 × −T)`, in mm each day.
- Pools freeze by `h = √(h² + 225 × −T)`, the same as the ponds.
- Above 0 °C both lose `5 × T` mm a day, also the pond value.

100 is chosen. Bare wet peat would freeze about three times as fast as this root law gives, but snow, moss and dead leaves cover it. `anchors` is the ordinary seeded temperature, so weather chosen by hand does not change the crust.

**What it carries.** From `0.10 × √tons`, a crust of `h` mm carries `0.0907 × h²` kg. Standing or walking uses the body's mass. Running, landing from a jump or a moving car uses twice the mass for a person and 1.2 times for a car. Both factors are chosen.

|Load|Counts as|Needs|On muck, winter of 2026–27|
|---|---|---|---|
|Person of 80 kg walking|80 kg|30 mm|from 8 December|
|The same running|160 kg|42 mm|from 13 December|
|Car of 1,480 kg, stopped|1,480 kg|128 mm|from 13 January to 27 March|
|The same car rolling|1,776 kg|140 mm|from 18 January to 26 March|

I computed the dates from the project's temperature code. The crust is 77 mm on 24 December 2026, 175 mm on 5 February 2027 and gone on 5 April. Pool ice is thicker and carries by the same rule, chosen because these pools are shallow: 117 mm, 262 mm, and gone on 9 April.

**Too thin.** At 0.7 of its limit the crust creaks, and white cracks run 0.5 m from the foot. At the limit it breaks: a plate 0.35 m wide tips, and the leg goes to the firm layer in 0.15 s. For a car each wheel breaks its own hole. The fall is never deeper than muck plus pool, 0.90 m at most, so nobody drowns here. Refreezing starts from zero in that hole, by the same rule.

**How it is built.** While the crust carries, raise `B` to `G` with static bodies near the actors only: one low convex piece for each 0.5 m cell within 1.5 m of a person, or each 1 m cell within 1.5 m of a car, up to 40 per actor and 160 in all. The same pieces raise `B` for people and objects when `k'` is less than `k` in dry months. Register pieces for people with `accepts: ['actor', 'solid']` and crust for cars with `accepts: ['car']`. Leave out `world`: `registerBody` refuses a body more than 0.02 m deep in the ground. Wheels ignore the pieces for people, because `Road.sample` already uses today's `k'`.

A piece appears only where no body overlaps it. A broken piece is removed. A person can step up only 0.2 m, and a crust can stand 0.90 m over the firm layer, so a hole could trap them. Someone below the crust therefore breaks every piece within 0.5 m that is over 0.15 m above their feet. A piece that must sink under a person is replaced by one 0.04 m lower each 0.1 s. The controller follows a drop that small in one tick.

**Look.** Frozen muck is grey-brown and matt with lifted plates and frost needles. Pool ice hangs up to 0.06 m above a table that has dropped, with white air marks. Snow lies on it through the weather layer. Slipping belongs to `ice-and-snow-footing`, and ice on lakes, ponds and creeks to `lake-and-pond-ice`. Wetland pools stay with this item.

### Residents, dogs and cyclists

- Mark every wetland cell as closed to residents' routes, spawns, gathering places, fleeing, vehicles and placed props. Mapped paths through a wetland stay open at their own width. In `src/crowd.ts` the two moves that push residents aside, for the player and for each other, must refuse a closed point as they refuse water.
- Residents today follow fixed path lines and step up to 0.78 m aside, so this rule mainly guards later items. A resident who is pushed in walks to the nearest path point by the shortest way, at the speed limit above.
- A dog on a lead walks 0.76 m beside its owner. `dogClear` in `src/dog-walk.ts` must refuse a closed point, and the dog is then not drawn, as at a wall today.
- When the player goes in where `k' + h` is 0.40 or more, loses a boot, or a car bogs, the nearest resident of `crowd.selected` within 20 m who sees it turns their head and looks for 2 s, at most once each 60 s. Sight is perception's `probe`: within 55° of straight ahead, with nothing in between, and less than 22 m in full shade. Today heads follow the player only within 4.35 m, so `crowd.ts` needs a small `glance(id, x, z, until)`.

### Sound

Recorded sounds only, through the asset pipeline: eight squelches, six suction pulls, six splashes, four creaks, four breaks, one boot pop, one wheel spin loop. Loudness for listeners is that of a walking step on grass, and 1.3 times that in water, chosen because splashes carry.

## States and edge cases

|State|Seen|Changes when|
|---|---|---|
|Flooded|pools to their spill edge, holes full|`D` under 0|
|Wet|scattered pools, dark muck|`D` 0 to 0.25|
|Draining|black hollows, water only in holes|`D` 0.25 to 0.45|
|Dry|paler soil, 5 mm cracks in hollows, `k'` 0.06 to 0.10|`D` over 0.45|
|Crust, thin|grey skin that breaks under a person|crust 10 to 30 mm|
|Crust, firm|carries people|30 mm and over|
|Hard|carries cars|140 mm and over|
|Thaw|water on top of the crust, muck at the edges|mean over 0 °C with crust left|

- **Clock skips and sleep.** Levels and crusts come from the date and the weather record, so a skip gives the same answer as waiting.
- **A change under a body.** Levels move at most 5 mm in one redraw. If muck would soften under a standing person, the support piece stays until they move 0.5 m, then lowers in steps of 0.04 m. A parked car on a crust that falls under its limit breaks through at the next unseen moment, or within 60 s in view, with creaks first.
- **Saved while in muck.** The player loads at the same place, on `B`. If the ground is frozen by then, they load on top.
- **Shoe and car on a page that is not loaded.** They stay in the save and appear when the page does. A shoe under ice can be seen, but E offers nothing until the ice breaks or melts.
- **Late or failed data.** The firm layer comes with the start, or not at all for that session. The drawn muck comes page by page. Until a page has it, the bare terrain at `B` is drawn. Try a failed file again after 2, 4 and 8 s, then on the next visit. Catch the error and publish an empty batch, or the whole page move stops. Drop a file that arrives after its page has closed.
- **A page change with someone on it.** The firm layer never changes under anyone. Muck and hidden triangles swap in the same frame.
- **Restart.** Stopping the item removes meshes, support pieces, coatings, listeners and sounds, leaves the firm layer drawn as bare ground, and keeps saved shoes and cars. Anyone in muck stays on `B`. An error at start stops every feature in the game, so `setup` must catch its own.
- **Walls, doors and buildings.** A wetland stops 0.5 m from any wall or door sill.
- **Path edges.** The outline stops 0.5 m beside a path. Beyond it the muck deepens from 0 to `k` over 1.0 m.
- **Water of two owners.** The pond, lake or creek owner wins inside its outline. At the join both use the owner's level.
- **Heavy rain in summer.** 36 mm on 25 August gives `D` = 0.48. The muck softens and no pool appears.
- **Two people.** Each has a separate limit. Two on the same piece add their masses.
- **A crowd or an event.** Owners that place people ask `closed(x, z)` first.
- **Touch and low quality.** Only the mesh distances differ.
- **Escape.** Slopes stay under 40° and `f` never drops under 0.35, so every point can be walked out of. A flood fill over the build data must reach firm ground from every wetland cell. `stuck-recovery` treats deep muck as valid ground.

## Interfaces

Code goes in `src/things/wetland-ground/`, tools in `tools/things/wetland-ground/` and packed files in `public/assets/things/wetland-ground/`. Register through `thing.ts` with the [feature host](feature-modules.md).

**Provided**

- `at(x, z)` returns null or a frozen `{wetland, class, muck, water, level, crustMm, carriesKg, factor, revision}`. `muck` is `k'`.
- `wetlands(bounds)` returns outlines with ID, source, class, confidence and area.
- `closed(x, z)` is true where residents, props and vehicles must not go.
- `footing(x, z)` returns `G`, `B`, the largest yearly water height and the depth to firm soil, for the feet of boardwalk posts.
- `on(event, fn)` returns a remover and throws for an unknown name. Listeners run after the tick, and one that throws is logged and dropped. Events are `sink` (actor, foot, depth), `bootLost`, `bootFound`, `carBogged`, `carFree`, `crustBroke` and `levels`.

**What each item gets**

- `boardwalks`, the only item that names this one as a dependency: `footing` for posts and deck height, and `at` for the drop at the edge.
- `wetland-vegetation`: class, `level`, days wet, and hummock crowns for sedge and ferns. `kitchener-woodlots-and-wetlands`, `huron-natural-area` and `nature-trails`: outlines and paths.
- `wading-and-mud`: `at` for speed. `mud-and-dust`, `footprints-and-tracks` and `ground-scars`: `sink` and the ruts.
- `towing-and-impound`, `tow-trucks`: `carBogged` with position, pull needed in kN and the way it went in.
- `falling-through-ice` and `lake-and-pond-ice`: `crustBroke` and `carriesKg`.
- `seasonal-water-levels`: may replace the curve of `D` through `setTable(owner, reader)`, which refuses a second owner.
- `insects-and-small-creatures`, `turtles-frogs-and-snakes`, `ducks-and-waterfowl`: pools.

**Used, in the game today**

- [weather-system](weather-system.md) `effectiveTotals`, [temperature-and-comfort](temperature-and-comfort.md) for `anchors`, [environment-state](environment-state.md) for the date.
- [player-controller](player-controller.md) `coating`. Its owner list holds only `ice-and-snow-footing` and `wading-and-mud`, so add this item to the type and the list.
- [physics-and-ragdoll](physics-and-ragdoll.md): `registerBody`, `beforeStep`, `forceAt`, `cars.wheels`, `cars.handle`. Apply forces in `beforeStep`.
- [world-streaming](world-streaming.md): one provider in the existing layer `terrain`. [ground-surfaces](ground-surfaces.md) builds its contacts from its own copy of a tile, so another provider cannot change them.
- [material-library](material-library.md) `registerFinish`, [surface-weather-layer](surface-weather-layer.md) `sample` for snow and rain. Do not take its wetness channel: it allows one writer only.
- [interaction-arbitration](interaction-arbitration.md), [save-state](save-state.md), [perception](perception.md), [audio-system](audio-system.md), [navigation](navigation.md), [level-of-detail](level-of-detail.md), [performance-budget](performance-budget.md).

**Not in the game yet**

|Item|What it would give|Until then|
|---|---|---|
|`water-bodies-system`, no spec|shared water look, floating and sinking objects|this item draws its own pools and moves sinking objects itself|
|[city-terrain-elevation](city-terrain-elevation.md)|heights for both cities, `stageTerrain`|`Ground.grade`, inside the present map only; the rest waits in the preview|
|[ground-material-behaviour](ground-material-behaviour.md)|mud grip, drag, sound and clods through `refine`|this item gives `Road.sample` a grip factor of 0.35 and a drag of 0.12, and drops both when that service appears|
|[stormwater-ponds](stormwater-ponds.md), [creeks-and-streams](creeks-and-streams.md)|levels and outlines|Silver Lake's −6.267 for the park beds, today's stream lines with 2 m added on each side|
|`clothing-layer-system`, `footwear`|a shoe that can come off|I found no separate shoe in the code of today's body. Shrink and recolour the vertices bound to the foot bone as a sock, and place one of this item's own shoes|
|`wetland-vegetation`|cattails, sedges|today's bank foliage in `src/park-planting.ts`; the ground must be judged with plants hidden|

**Code that changes**

- `src/height.ts`: an optional `wetlands` list on `Ground`. `src/main.ts` loads the boot file and sets it before `new Plan`. `src/layout.ts` adds it to the `terrain.grade` list last, after `creekGrades`. It may overlap only today's creek strip.
- `tools/things/world-streaming/queries.mjs` sets the same list, and `pack.mjs` is run again. The live ground holds only the heights asked for when it was packed, and throws `Missing height query` for any other.
- `src/things/ground-surfaces/index.ts`: the triangle order and draw range above. `src/things/level-of-detail/ground.ts`: stop at that range.
- `src/things/physics-and-ragdoll/road.ts`: one optional reader for wheel sinkage and grip. `wheels.ts` multiplies `request.grip` by it. `cars.ts` `before` wakes a sleeping car when its wheel's ground differs from `plan.floor`, so it must ask the same reader or a bogged car never sleeps. Without a reader all results stay identical.
- `src/things/player-controller/requests.ts`: the owner and the `air` flag. `controller.ts` clears only unflagged coatings in the air.
- `src/driving.ts` `landing` and `src/crowd.ts`, `src/dog-walk.ts`: as written above.
- `src/physics.ts` `wet`: returns false in a wetland, as today, because it means "cannot be entered". Today's creek keeps its invisible wall, 3.3 m from its centre line. The readers that place things (`site`, `encounters`, `stalls`, `cabins`, `paths`, `dog-walk`, `travel`) ask `closed` as well. So does the walking test in `navigation/index.ts`. Its `prohibit` only bars one person from one link and cannot close an area.
- Grass and litter: `src/grass.ts` draws no lawn in a wetland.
- `src/main.ts`: `get wetlands()` and, on loopback only, `get wetlandQA()` on `walk`.

**Saved** under `wetland-ground`: lost shoes (place, side, wearer's shoe ID, date), rut points, `dig` and hours unseen for each bogged car, and the count of boot draws. Cars are saved by their present owner.

## Coverage

|Want|Where|
|---|---|
|"Waterloo's 240 mapped wetland areas"|False source. Replaced by 155 provincial and 92 OpenStreetMap areas, 420.85 ha|
|"Kitchener's marshes"|352 provincial, 225 land classification and 133 OpenStreetMap areas, with the 70 below, 783.97 ha|
|"Strasburg Creek wetland complex"|all 49 provincial polygons of that name in Kitchener, 150.49 ha|
|"Huron Natural Area"|every source polygon within the park, seen in the preview at its boardwalk (5548, 8345)|
|"the 70 constructed stormwater wetlands"|all 70, muck and margins here, water and bed with `stormwater-ponds`|
|"standing water", "hummocks"|Water table and pools, Shape of the ground|
|"muck that slows walking"|Walking and running|
|"swallows boots", "frozen surface in winter", "Cars bog down"|Losing a boot, Winter, Cars|
|"residents stay on the boardwalk"|Residents, dogs and cyclists. The decks are owned by `boardwalks`|

**Inside today's map** (east −1792 to 1792, south −1536 to 1792) lie parts of 13 provincial polygons, 161,654 m², and 25,211 m² that only OpenStreetMap has. By provincial ID, with area inside and one point: 68778840 campus swamp, 39,453 m² (−622, −12). 601447682, 21,459 (−1458, −1185). 602234796, 17,907 (−1173, 884). 602234802, 17,476 (−723, 1445). 602234785 Waterloo Park, 16,745 (759, 376). 602234793, about 11,800 (−1534, 751). 602234804, 8,495 (123, 1571). 601447776, 5,938 (−1300, −625). 601447771, 5,738 (−1415, −640). 601447790, 5,630 (−1400, −545). 68778836, about 4,500 (−1135, 1742). 602234666, 1,610 (−395, −1480). 68778818, 1,226 (−1497, −147). The small constructed wetland on campus, OpenStreetMap way 573764359, 106 m² at (−115, 170), is included.

All 1,021 source rows are built and listed. Those outside today's map are packed, checked in the preview page, and appear in play when their pages open.

## Art direction

A swamp floor in Waterloo is brown and quiet. Bare maples and cedars stand on mossy hummocks over hollows packed with flat, wet leaves. The water is black and still. In a cattail bed straw-coloured litter lies flat over dark mud and thin channels of water.

**Reference asset.** `public/assets/campus-bench.glb`, the approved Arts Quad bench, for finish and scale. Place it beside the swamp in review shots.

|Finish|Colour, sRGB|Roughness|Detail|
|---|---|---|---|
|Wet muck|52, 44, 36|0.35|fine wet sheen, leaf fragments, 1.2 m repeat broken by two offsets|
|Drained muck|74, 63, 50|0.7|thin crust, worm casts|
|Dry muck|98, 86, 70|0.9|5 mm cracks in 80 to 150 mm plates|
|Hummock|74, 82, 44 to 88, 74, 52|0.95|moss on the crown, needles and roots on the sides|
|Leaf mat|96, 72, 48|0.8|maple and ash leaves, flat, heavier in hollows from October to May|
|Cattail litter|168, 148, 112|0.85|flat broken stems, crossed|
|Frozen muck|112, 104, 94|0.75|lifted plates, frost needles|

The colours are chosen, a little darker than the bright 2026 photos. Wet ground is the same material under a darker, smoother layer, never a separate texture edge.

**Water.** Flat, with a transmission of 0.25 m, tea coloured at (58, 42, 24). Wind moves it only in pools over 40 m². The shore darkens for 0.10 m above the level. Leaves float on 5% of a pool in October and November.

**Meshes.** The muck mesh has 0.5 m cells near the camera, 1 m cells next and 2 m cells beyond. Coarser points are a subset of the finer ones, and shared edges follow the coarser side, so no crack can open. Normals always come from the 0.5 m surface, in a small normal map.

|Detail|Desktop|Touch|
|---|---|---|
|0.5 m cells|to 32 m|to 20 m|
|1 m cells|to 80 m|to 50 m|
|2 m cells|beyond|beyond|

Worst case on desktop, at the campus swamp: 25,700 + 33,800 + 9,700 triangles for the three sizes, 6,000 for water and 3,000 for holes, ruts and shoes, 78,200 in all.

**Budget.** Desktop 80,000 triangles, 14 draws, 12 MiB and 0.5 ms at the 95th percentile. Touch 35,000, 10, 8 MiB and 1 ms. A new owner's starting share is 100,000, 32, 32 MiB and 1 ms on a laptop and 50,000, 16, 16 MiB and 2 ms on a phone. The firm layer is extra. At the campus swamp it is 39,453 × 8 = 315,600 undrawn triangles, about 11.9 MB if every tile of it is loaded. That fits the laptop share but not the phone's. Milestone 1 measures it. If it is over the share, keep those triangles out of graphics memory until a tile has to draw them.

**Shoe.** One low shoe and one ankle boot, left and right, 0.29 m long, built in Blender, 1,200 triangles near and 200 far, in fabric or leather and the wearer's colour.

**Never:** a glossy brown plastic floor, green water, bubbles, fog that follows the player, hummocks of one size, or any mark of where it is firm except the ground itself.

## Milestones

```json
[
  {
    "title": "The campus swamp: hummocks, hollows and legs that sink",
    "goal": "Build the wetland behind the student residences at (-622, -12) from the lidar, with the firm layer in a boot file under a drawn muck surface, hidden contact triangles, foot holes and the walking and running limits, the repacked start data, the capture adapter and flat test strips."
  },
  {
    "title": "Flat pools that follow the season and the rain",
    "goal": "Compute hollows and spill heights in the build tool, drive every pool and muck depth from date and rain, and add the cattail beds in Waterloo Park at the lake's level."
  },
  {
    "title": "Lost boots, wet sounds and residents who keep to the path",
    "goal": "Add the boot that stays in the hole and can be pulled out, saved shoes, recorded steps and splashes, closed cells for residents and props, and the glance from someone on the path."
  },
  {
    "title": "Cars that bog down and can be left",
    "goal": "Add wheel sinkage, resistance, digging, ruts and thrown mud, let the driver out in muck and shallow water, keep the car through a reload and return an abandoned one."
  },
  {
    "title": "A winter crust that carries, creaks and breaks",
    "goal": "Freeze muck and pools from daily temperatures, carry people and later cars on support pieces, break under loads over the limit, and thaw in spring without moving anyone."
  },
  {
    "title": "Every wetland of both cities, with a ledger and a preview",
    "goal": "Build all 1,021 source rows, all 13 provincial polygons in today's map, the 70 constructed wetlands and the preview page, and prove streaming, matching detail and cost at the worst places."
  }
]
```

## Acceptance checks

Nothing below has been run, because nothing here is built. Heights, areas, dates and distances were computed from the project's data, lidar and code.

**Setup.** Milestone 1 supplies `node tools/things/wetland-ground/check.mjs --through N --out DIR` and `registerCapture('wetland-ground', adapter)`. Each capture case uses 1280 × 720, `sky` Clear, `seed` 17 and a `when` of 13:00 local time on 15 April 2027 unless the check says otherwise, when `D` = −0.15 + 0.15 × 14/44 = −0.102. The date comes from `when`, because a fixture cannot set it. Open with `?qa` and wait for `walk.materialQA.settled()` and this item's ready event. The fixture is `{rainMm, crustMm, plants}`. It replaces the rain of the last 40 days with one storm that ended at that moment, may override the crust, and hides trees and plants when `plants` is false. Unless a check says otherwise, rain is 0. A fixture is lost on reload, so give it again.

`strip(k, h)` is a Node test world: flat ground 12 × 150 m of one muck and water depth, with the real player controller and physics, built like the plans in `controller.test.mjs` and `cars.test.mjs`. On loopback only, `walk.wetlandQA` has `reset`, `draw(value)`, `car(pose, speed)`, `resident(pose)`, `advance(hours)` through the game clock, `detail(level)`, `failFile`, `restart` and `trace`. Each arrives with the milestone that first uses it. `trace` gives position, speed, `k'`, water depth, sinkage and coating for each tick.

Poses for `walk.go` are east, south, yaw and pitch. Yaw 0 looks north.

- **SP**, player view: (−600, 82.5, 0, 0.2), on the cycle path south of the campus swamp. Ground 2.60.
- **SW**, wide view: eye at east −600, height 24, south 110, yaw 0, pitch 0.45. Its centre meets the ground 24 / tan 0.45 = 49.7 m ahead.
- **MP**, player view: (757, 421.9, 0, 0.2), on the park path south of the cattails. Ground −5.26.
- **MW**, wide view: eye at east 757, height 16, south 440, yaw 0, pitch 0.42. Its centre meets the marsh 22.3 / tan 0.42 = 49.9 m ahead.
- **WP**, player view: (−667.4, 1430, π, 0.2), on the 2.25 m footpath inside the southern swamp.

### The campus swamp

1. Milestone 1 captures SP and SW, first with plants hidden. The flat floor starts between south 64 and 69, below a bank that falls from 2.38 at south 76. Hummocks of different sizes stand on it. SW shows no straight row of three or more equal hummocks, and no pale terrain through the muck. The path keeps its height within 0.001 m. A newcomer must be able to point to three places that look firm.
2. Milestone 1 measures the built ground in Node. The distance from a crown to the nearest other crown averages 1.15 to 1.45 m, against 1.28 in my run of the same rule. Height over the hollow is at most 0.25 m + 20%. The standard deviation against the 10 m average is 0.14 ± 0.03 m. No slope of the firm layer is over 35°, except where the survey itself is steeper. A flood fill at up to 40° reaches firm ground from every cell.
3. Milestone 1 walks and runs 10 m on five strips, starting at speed. Walking takes 10/1.61 = 6.2 s at 0.10, 10/1.29 = 7.8 s at 0.20 and 10/0.82 = 12.2 s at 0.30 with 0.15 of water. Running takes 10/2.58 = 3.9 s at 0.20 and 10/1.05 = 9.5 s at 0.30 with 0.15. All are within 5%. One tick after both feet are on firm ground the neutral coating is in force, and full running speed returns at the controller's usual acceleration.
4. Milestone 1, edge case. From SP hold W for 40 s. The player goes down the bank, sinks and slows, never stops and never falls through. On each planted foot in a hollow the sole is 0.20 ± 0.02 m under the drawn muck, and at a crown 0.03 ± 0.01. On the dry 0.20 strip, run and jump ten times: average speed is at most 2.58 m/s + 5%. Hold S and walk back to the path. Foot holes fill, close within 40 ± 2 s, and never number more than 48.
5. Milestone 1 stops and restarts the item while the player stands in a hollow. They stay at the same height on bare ground, then in muck again, with no leftover coating. Hold a page's muck file for 45 s and move there: the bare firm layer is drawn, the player walks on it, and the muck appears with no hole in any frame. Fail the boot file: the old ground is there and every other feature starts. Report the time the grades add to starting, the time to compile the slowest tile, and the memory of the firm layer.

### Water

6. Milestone 2 captures SP and SW on 15 April, 10 June, 25 August and 6 October 2027. Water covers 16.6, 2.4, 0 and 0.1% of the swamp's net 32,186 m², each within 4 points. In April the largest pool holds (−602, 55), is 547 ± 80 m² and lies at −0.056 ± 0.03. In SW it is one connected dark mirror. In August the hollows are pale and cracked.
7. Milestone 2, edge case. For every pool in the map on 24 dates, all surface points of a pool have one height within 0.001 m, no pool lies above its spill height, none is under 0.5 m², and none crosses a path. At the southern swamp, which falls 4 m, levels differ from pool to pool.
8. Milestone 2 tests rain in Node. 36 mm raises the table by 0.120 m at once and by 0.044 after five days. On 25 August `D` becomes 0.48 and no new pool appears. Asking for a date directly gives the same levels, within 0.0001 m, as stepping there by hours, after sleep and after a reload.
9. Milestone 2 captures MP and MW. Three cattail beds match the traced outlines within 0.5 m. Water stands between the clumps at −6.267 ± 0.005. The lowered creek strip between south 306 and 420 lies within 0.02 m of that. From MP hold W: the edge is at south 409, 12.9 m from the start, and a tree at (756, 414) is passed on the left. In gaps within 4 m after the edge the water is 0.10 to 0.25 deep, and walking speed is 0.70 to 0.95 m/s.

### Boots and residents

10. Milestone 3 sets the draw to 0.024 in Node and runs one step on a strip of 0.20: the shoe comes off, because 1/40 = 0.025. At 0.026 it stays. It also stays at 0.024 on a strip of 0.19, on a hummock, while walking without a stop, and within 10 minutes of the last loss. After standing 3.0 s the first walking step can take it, and after 2.9 s it cannot. In 100,000 seeded running steps between 2.3 and 2.7% take a shoe when the ten-minute rule is off.
11. Milestone 3 films the loss and the pull at SP's pool from the player camera and from 0.8 m. The shoe never passes through the leg. E brings it free at 1.10 s and on at 2.40 s. A step at 1.00 s cancels and leaves the shoe. A step at 1.20 s leaves it in the hand. Lose it, save, reload and return: it is in the same place within 0.01 m, and can be put on. In February it lies in the ice and gives no prompt.
12. Milestone 3 stands at WP and in a wide view 25 m above it for 600 s with ordinary residents. Everyone on the path stays within half its width plus 0.5 m. No one in `crowd.selected`, no drawn dog, bench, stall or parked car is in a closed cell, checked every 10 s, and a Node pass checks every placement and route in the map. Push a resident in with the control: they walk to the nearest path point and go on. For the glance use Waterloo Park, which is open and sunlit. Place a resident at (759.5, 421.9) facing north, with the player wading in the gap nearest (759.5, 404), about 18 m away, where `k' + h` is 0.40 or more: the head turns for 2 s, once. At (759.5, 398), 23.9 m, or with the resident facing south, nobody looks.

### Cars

13. Milestone 4 sends today's 1,480 kg car onto strips at 8.33 m/s. Use the body 0 car whose `handling` is neither worn, rare nor electric. Without the accelerator it stops in 4.4 m at 0.20 and 3.1 m at 0.30. At full accelerator it stops in 19.3 m at 0.20 and 6.7 m at 0.30. On 0.10 it crosses 120 m at full accelerator. Each is within 15%, because the suspension moves as well. From rest on 0.20 it digs from `e` 0.30 to 0.34 and moves less than 0.1 m, with its underside 0.02 ± 0.02 m clear of the firm layer. It then goes to sleep and stays asleep for 10 s. On dry asphalt all present stopping distances stay the same to the millimetre.
14. Milestone 4 uses `car` to send a sedan with the player in it north from (759.5, 421.9), clear of the tree at (756, 414), into the cattails at 8 m/s, seen from the player camera and from MW. It stops within 12 m of the edge at south 409, down to its hubs or grounded on a clump, with ruts behind it, and it does not shake, sink on or slide. E lets the driver out within 2 s, and they can walk back to the path.
15. Milestone 4, edge case. Reload and return to MP: the car has the same pose within 0.02 m and 0.5°. The reported pull is `mass × 9.81 × e/0.34 × 0.9`, 13.1 kN ± 5% for 1,480 kg at `e` 0.34. Use a mapped parked car. Advance 23 hours unseen and it is still there. At 25 hours it is in its own parking place. Look at it at hour 20 and the count starts again.

### Winter

16. Milestone 5 computes the winter of 2026–27 in Node. The muck crust is 24.2 mm on 7 December, 77.1 on 24 December, 174.6 on 5 February and 0 on 5 April, each within 0.5. Pool ice is 117 mm on 24 December, 262 on 5 February and 0 on 9 April. First check that `anchors` still gives a mean of −3.8 °C on 24 December.
17. Milestone 5 captures SP and SW on 24 December and 5 February. In December the player walks and runs from SP on top of the muck, and a sedan sent in with `car` at 2 m/s breaks through, because muck carries 0.0907 × 77.1² = 539 kg and pool ice 1,235. On 5 February the muck carries 2,765 kg, and the same car crosses the pool at (−602, 55) without breaking anything. On 28 March, at 125.7 mm and 1,433 kg, it breaks through muck again, while the pool ice, 233 mm, still holds.
18. Milestone 5, edge case. On 7 December the crust carries 53 kg, so an 80 kg player breaks it at the first step, sinks to the firm layer and walks on. With the crust set to 35 mm, 111 kg, walking holds with creaks, because 80 is over 0.7 × 111, and running breaks it. Two bodies of 80 kg on one piece break it as well. Leave the player standing while the date moves from February to May: they are lowered after moving 0.5 m, with no drop over 0.05 m in one tick except by a break. Set the crust to 35 mm and break it under a player in a hollow with 0.20 of water: they can walk out in every direction, breaking the edge as they go. Support pieces never pass 160.

### Both cities, detail and cost

19. Milestone 6 prints the ledger: 70 + 225 + 502 + 224 = 1,021 rows, none twice, none from the Idaho layer, and `OAGM1` refused. The areas by source match the table within 0.5%. A wide view 60 m above each of the 13 provincial polygons in the map shows no water on a slope and no wetland over a path or building.
20. Milestone 6 opens `tools/things/wetland-ground/preview.html` at Huron Natural Area (5548, 8345), the largest Strasburg Creek polygon, Idlewood Swamp, Roseville Swamp, a constructed wetland and a meadow marsh. View each from its nearest path and from 60 m above, beside the 2026 photo. A newcomer must tell swamp, cattail marsh and meadow marsh apart with plants hidden.
21. Milestone 6 compares automatic detail with full 0.5 m detail at SP, SW, MP and MW, at 13:00 and at 21:00 in rain, at the same moment. The mean difference per colour channel is at most 1.5 of 255, and at most 0.3% of pixels differ by more than 10. Walk from 100 m away into SP: no hummock changes shape between two frames by more than one pixel.
22. Milestone 6 measures cost at SP and SW in April, with one bogged car and 48 holes, over 300 frames after 60 to warm up. Without the firm layer, added work is at most 80,000 triangles, 14 draws, 12 MiB and 0.5 ms at the 95th percentile on desktop, and 35,000, 10, 8 MiB and 1 ms on touch. With the firm layer it stays inside the shares under Budget. Leave by 600 m and return five times: geometry and texture counts do not grow.

## Out of scope

- Plants: `wetland-vegetation`, `kitchener-woodlots-and-wetlands` and `huron-natural-area-vegetation`.
- Boardwalks: `boardwalks`. Trails: `nature-trails`.
- Stormwater facilities: `stormwater-ponds`. Creeks: `creeks-and-streams`. Lakes: `major-lakes-and-dams` and `small-lakes-and-ponds`. Floods from rivers: `seasonal-water-levels`.
- Puddles on lawns, paths and streets: `puddles-and-pooling`. Mud on clothes and cars: `mud-and-dust`.
- Slipping on ice and snow: `ice-and-snow-footing`. Lake ice, drowning and rescue: `lake-and-pond-ice` and `falling-through-ice`. Cold from wet feet: `weather-body-responses`.
- Shoes as clothing: `footwear`. Towing: `tow-trucks` and `towing-and-impound`.
- Cars that float or flood: `vehicles-in-water`. Peat fires, digging, hunting and foraging.
- Birds, frogs, turtles, mosquitoes and their sounds. Opening new map pages.
