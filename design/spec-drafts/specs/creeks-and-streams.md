# Creeks and streams

## Summary

Today a creek in the game is a strip of blue paint on a smooth hollow, with an invisible wall along each side. This item replaces that with the real channels of both cities. Every surveyed creek gets a bed, banks, riffles, pools and moving water, and the player, a dog or a car can go into it.

The work has three parts. An offline compiler turns the two cities' creek lines, the provincial elevation model, air photos and engineering reports into one record per reach, with a cross-section every 2 m. A runtime module cuts those sections into the terrain and adds stones, walls, gabion baskets and drop sills. A small flow model sets how much water runs in each month and after rain, using 21 years of gauge records.

The scope is 775 mapped rows, about 178 km once shared rows and stretches through ponds are taken out. Milestones 1 to 5 build places on today's map. The last finishes its 9.1 km and compiles the rest for later pages.

## References

I read or queried every source below on 24 December 2026. I did not run the game, a browser or Blender for this spec, and I timed no footage.

**Creek lines**

- [Waterloo creeks](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/WaterFeatures_Creeks/FeatureServer/0): 318 lines, 76,445 m, drawn from air photos at 1:500 and last edited 27 September 2017. By name: Laurel 94 rows and 27,487 m, Clair 37 and 11,021, Forwell 20 and 7,605, Colonial 16 and 4,701, Cedar 3 and 2,884, Maple Hill 3 and 2,743, Melitzer 12 and 2,118, Monastery 5 and 1,840, Beaver 1 and 1,577. Eight smaller named creeks add 26 rows and 3,423 m, and 101 rows have no name. 199 rows are perennial, 117 intermittent and 2 blank.
- [Kitchener stream reaches](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Storm_Stream_Reach/FeatureServer/0), with [metadata](https://app2.kitchener.ca/appdocs/GISImages/GIS_Web_External/GIS_Metadata_Open_Data//Storm_Stream_Reach.html): 466 rows, 135,229 m, edited 9 December 2026. The `CHANNEL` field gives natural or mixed 342 rows and 110,133 m, channelized 61 and 12,260, rehabilitated 28 and 7,538, concrete 31 and 4,907, and 4 rows and 391 m with none.
- Nine Kitchener rows, 32,183 m, are the Grand River, all recorded as natural. They belong to `grand-river-edge`. Kitchener's creeks are therefore 457 rows and 103,045 m, of which 77,950 m are natural.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) waterways, extracted at 08:30 UTC on 24 December 2026 under ODbL. Within 15 m of a city line, 4,140 m are tagged as tunnels or culverts, 118,773 m are open and 53,376 m have no match.

**Shape of the channel**

- [Ontario lidar terrain model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer), 0.5 m cells, mostly flown in 2018. I sampled 73,625 points on the 775 rows. The median grade of rows over 50 m is 0.76%, with 5% below 0.08% and 5% above 3.74%. The lowest ground lies a median 1 m and at most 5 m from the drawn line in 90% of sections. In 169 rows the line runs uphill, so its direction cannot be trusted. Its floor is near that day's water surface.
- [Waterloo Watercourse Erosion Master Plan](https://www.waterloo.ca/media/r5yncjjf/appendix-l-erosion-report.pdf), Aquafor Beech, 11 March 2019, walked April to June 2017. The table on report pages 73 to 96 gives bankfull width, depth, bed and bank material by reach. Laurel is 4 to 10 m wide and 0.4 to 1.6 m deep. Clair is 2 to 6 m wide in most reaches, with a concrete trapezoid 5 m wide and 0.8 m deep above Westmount Road North. The photos show gabion baskets that lean, slump and spill stone.
- [Schneider and Shoemaker Creeks naturalization study](https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/8417/3650/4846/a5753988dd95d7b9f037fb0aeab85f9f_rpt_schneider-esr_final_V2_aoda_20240423_UpdatedImages.pdf), Stantec, 24 April 2024. The concrete channels are 6 to 20 m wide, trapezoid or rectangular, flat, with no pools or riffles and several drops in the bed. The planned natural channel was not built in spring 2026, so the game builds the concrete.
- [Waterloo air photos, spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, and [Kitchener air photos 2026](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), both 0.1 m a pixel. At the Waterloo Park truss bridge near (376, 379) the photo shows armour stone at both ends, stone-edged banks, cobble bars and white water just north-east of the deck. At (141, 761) Clair Creek runs in pale sloping slabs with a dark bed about 3 to 4 m wide. At (0, 610) Laurel Creek runs against a vertical concrete wall with a railing beside University Avenue West. At (−717, 16) it is a natural channel 6 to 8 m wide with slumped grass banks and a worn path to the water. In Kitchener at (−280, 3640) a restored reach drops over three sills 8 to 9 m apart.
- [Silver Lake and Laurel Creek rehabilitation](https://www.waterloo.ca/news/posts/view-the-final-design-for-the-rehabilitation-of-silver-lake-laurel-creek-and-waterloo-park/): the city rebuilt the creek from the ION tracks to University Avenue. The lidar is older than that work, so the 2026 photo decides the banks there.
- [Alberta Transportation section 02374](https://www.alberta.ca/system/files/trans-section02374.pdf): gabions have an 80 × 100 mm hexagonal mesh and 1 m compartments.
- [Riffle and pool spacing](https://repository.lib.ncsu.edu/server/api/core/bitstreams/4fab23a0-d280-4afb-9741-e7f745b86643/content), a stream restoration thesis citing Leopold and Keller: riffles repeat every five to seven channel widths.

**Flow**

- [Water Survey of Canada daily means](https://api.weather.gc.ca/collections/hydrometric-daily-mean) for station 02GA024, Laurel Creek at Waterloo, draining 58.49 km². From 2005 to 2025, 7,422 days give a median of 0.366 m³/s, 90th percentile 1.37, 99th 3.96 and highest day 14.7. The monthly medians from January to December are 0.402, 0.394, 0.616, 0.514, 0.433, 0.286, 0.213, 0.168, 0.169, 0.366, 0.452 and 0.428. On 23 December 2026 the gauge rose from 0.386 to 2.35 m³/s in about 5 hours. Station 02GA037, Schneider Creek at Kitchener, 30.05 km², gives a median of 0.169 for 1971 to 1992.
- [Waterloo existing conditions report](https://www.waterloo.ca/media/uwdmdhg4/appendix-b-existing-conditions-report.pdf), January 2019, table 3.1.1: drainage areas inside the city of Clair 10.13 km², Forwell 5.09, Monastery 4.89, Colonial 4.37, Cedar 3.57, Maple Hill 3.47, Melitzer 1.35 and Beaver 0.86.

**Animals**

- [Northern clearwater crayfish screening](https://www.fws.gov/sites/default/files/documents/2025-12/ecological-risk-screening-summary-northern-clearwater-crayfish-sept-2025.pdf), US Fish and Wildlife Service, September 2025: shell 25 to 35 mm, brownish green with a dark saddle, orange-red claw tips with black rings, living under rock and gravel in fast water.
- [iNaturalist](https://www.inaturalist.org/observations?taxon_name=Cambaridae) has 38 crayfish records in the two cities from 2016 to 2026, all April to October, including the University of Waterloo, Environment 3 and Waterloo Park.
- [Cooke and Macmillan 1985](https://cob.silverchair.com/jeb/article-pdf/118/1/351/2637188/jexbio_118_1_351.pdf) measured crayfish tail flips. I read only an excerpt giving about 1.0 m/s backwards, so the game value is chosen from it.

## Player experience

**On campus.** I cross the arched footbridge on the west side of campus and look down. The creek is clear and olive over brown gravel. It wrinkles over stones and goes smooth and dark where it deepens. I walk down the grass and nothing stops me at the edge. My shoes go in, the water comes to my shins, and I wade out the other side.

**In Waterloo Park.** By the red truss bridge the water is slow and knee deep. A few steps downstream it breaks white over cobbles. I walk under the deck and out onto a gravel bar.

**The hard places.** Behind the townhouses near Westmount Road, Clair Creek is a concrete ditch. A thin sheet of water runs down the middle, weeds grow from the joints and I can walk up its sloping side. Beside University Avenue the other kind of wall is straight up and taller than I am. I cannot climb it, so I walk along the bed until the bank gets low.

**After rain.** It rains hard for an afternoon. The creek turns brown, covers the bars and grows loud. The next day it is down again. In August it is a trickle.

**Life.** On a warm July afternoon two children crouch in the riffle and turn stones over. One comes up with a crayfish held behind the claws, shows it round and lets it go. I press E beside a stone and try it. Sometimes there is nothing. Sometimes one shoots off backwards before my hand lands. A dog on a lead pulls its owner to the edge, stamps about in the shallows and shakes.

**A mistake at the wheel.** I take a bend too fast. The car goes over the edge, drops down the bank and stops nose-down with water round its wheels. I get out into the creek and climb the bank.

## Behaviour and numbers

Lengths are metres, x is east, z is south and y is up in game metres, where y = CGVD2013 height − 330. A station `s` runs downstream along a reach. An offset is positive to the right when facing downstream.

### From source rows to reaches

1. **Read** the 318 and 466 rows. Drop the nine named Grand River and hand them to `grand-river-edge`. That leaves 318 + 457 = 775.
2. **Join duplicates.** A Waterloo station within 20 m of a Kitchener line of the same name is the same water. This affects eight Laurel rows and 794 m. Keep the Kitchener geometry, because its source is newer, and keep the Waterloo row ID as an alias. No water is drawn twice.
3. **Orient** each row so that a line fitted through its lidar floor falls in the drawing direction. If the fall is under 0.05 m, take the direction from its neighbours at the shared ends. If that also fails, list the row as `direction unknown` and use still water there.
4. **Snap** each 2 m station to the lowest lidar point within 5 m, then smooth the line over 5 stations. A shift over 5 m is refused and listed. The 5 m limit is the 90th percentile of the measured offsets.
5. **Mark cover.** A station is `covered` when a waterway tagged as a tunnel or culvert runs within 15 m, or a report calls the reach piped, or the line passes under a road or building with no lidar trough 0.3 m deep. A mapped bridge other than the three park decks also counts as covered, because the game draws it on solid ground. There are seven over today's lines, near (−268, −101), (−885, −12), (−218, −26), (−111, 466), (−201, 189), (53, 873) and (−586, 772). Each gets a plain abutment face at both ends until `footbridges` or `road-bridges` opens it. Covered stations have no open channel. Their two ends go to `culverts` as sockets with position, direction, width, floor height and flow.
6. **Hand over ponds.** Stations inside a mapped pond or lake polygon, 1,025 m in all, belong to that water body. The reach stops at the shore and gives its flow across the join.

When sources disagree about a bank or wall, use the newest that shows it: 2026 air photo, then the Kitchener water polygons, then the erosion or naturalization report, then lidar, then the class table below. Every value stores its source and date. A value from the class table has the status `inferred`.

|Class|Rows and length|Bed|Banks|Manning n|
|---|---|---|---|---|
|Natural|Waterloo rows with no other evidence, and Kitchener natural or mixed, 342 − 9 = 333 rows, 77,950 m|gravel, cobble, sand and silt, with riffles and pools|the lidar section, soil and grass, undercut outside bends|0.045|
|Channelized|61, 12,260 m|even gravel or silt, no pools|straight grass sides at 1 up to 2 across|0.035|
|Concrete|31, 4,907 m, and Clair and Colonial spans|flat slab, silt and gravel patches|sloping slab or vertical wall|0.015|
|Restored|28, 7,538 m, and the rebuilt park reach|stone riffles and pools|boulder toe, armour stone, planted slope|0.050|

The n values are chosen inside the usual engineering ranges for those surfaces. The 4 Kitchener rows with no class become natural, status `inferred`.

### Cross-section

Each open station has 13 bank points, spread from the left bank top to the right bank top. The bank top is the first offset where the ground rises less than 0.10 m per metre for 2 m, searched to 14 m. If none is found, use 14 m.

- **Height.** Points take the lidar height. The shipped terrain is smoother and stands 0.4 to 0.6 m too high in the channels I sampled, so it cannot be used inside the banks. Beyond the bank top, blend from lidar to the shipped terrain over 4 m with a smoothstep. The 4 m is chosen to hide a 0.3 m difference on a slope under 12%.
- **Paving wins.** A road, walk, paver or floor cell keeps its present height. The bank in front of it steepens, and where it would pass 60° it becomes a wall.
- **Bed.** The bed is the smoothed lidar floor minus the depth that April's median flow gives at that station, because the flights were mostly in the leafless season. April is chosen, since I could not confirm the month for each tile. The bed then falls downstream or stays level at every station, except at a mapped drop.
- **Lattice.** Cut the terrain to 1 m facets, `fine` 2, inside the corridor. Use 0.5 m, `fine` 4, where the bed is under 3 m wide. Vertical walls, undercut lips, stones and baskets are separate meshes.

**Riffles and pools.** In natural and restored reaches, first use the riffles that lidar and photos show, where the floor drops faster than 1.5%. Between them add one every 6 bed widths, the middle of the published five to seven, and never closer than 8 m. For a 7 m bed that is every 42 m. A pool lies halfway between two riffles. It is lower than the bed by `clamp(0.05 × W, 0.08, 0.35)` m. That gives 0.08 m at W = 0.5 and 0.35 m from W = 7. The factor is chosen from the residual pools that a 4 to 10 m creek shows in the report photos.

In a bend with a radius under 5 widths, move the deepest point to 0.25 of the bed width from the outside bank, build a bar on the inside and cut a lip 0.15 to 0.35 m under the outside bank where it is soil.

**Bed and bar stones.** Riffles carry cobbles of 64 to 180 mm, 9 per m². Bars carry gravel and cobbles of 20 to 90 mm as a surface finish, with 3 loose cobbles per m². Pools have silt and sand and 0.5 stones per m². Restored toes have boulders of 0.6 to 1.2 m along both sides, one every 1.1 m. The counts are chosen to match the 0.1 m photos. Stones under 180 mm have no collision. Boulders do.

### Walls, slabs, baskets and sills

- **Sloping slab.** 0.20 m thick panels, 4.5 m long, with 12 mm joints, 75 mm weep holes every 3 m at 0.30 m above the bed, a dark algae band to 0.10 m above ordinary water, and weeds in 1 joint of 3. The sizes are chosen, the slope is from lidar.
- **Vertical wall.** The face stands at the steepest lidar step. The top follows the ground behind it. Above 1.0 m of drop beside a path, the existing railing or fence owner keeps its guard.
- **Gabion basket.** 1.0 × 1.0 × 2.0 m with a centre diaphragm, an 80 × 100 mm six-sided mesh, 2.7 mm wire and 100 to 200 mm stone. Stack at most three high, each course set back 0.30 m, chosen to stay near a 1 in 3 face. Condition by basket ID hash 0 to 99: 0 to 44 sound, 45 to 69 bulged by 0.08 to 0.15 m, 70 to 84 leaning 6 to 14° to the water, 85 to 94 torn at the toe with a third of its stone on the bed, 95 to 99 empty wire. The shares are chosen.
- **Where baskets go.** Use a seen span first. Where the erosion report names gabion for a reach but no span is visible, place them on outside bends and within 15 m of bridges and outlets, to 25% of the bank length, with status `inferred`. The named reaches are Laurel R1, R2, R4, R9 and R11, Clair R1, R4, R5, T1-R1 and T1-R3, Cedar R1, R2 and R4, Colonial R4 and R6 and Forwell R7.
- **Drop sill.** Water breaks over a sill where the bed falls at least 0.15 m within 1 m, chosen as the smallest drop that whitens. A sill has a 0.30 m wide crest, a nappe and a foam patch as long as 4 times the drop.

### Flow, depth and speed

Discharge at a station is

`Q = q(month) × A / 58.49 × F`, in m³/s.

`q(month)` is the monthly median listed in References, placed at the middle of each month and joined by straight lines. `A` is the drainage area in km².

**Drainage area.** Anchors are Laurel at the gauge 58.49, Laurel in Waterloo Park below the Clair confluence 55, Laurel above that confluence 55 − 10 = 45, and Schneider at its gauge 30.05. The 55 is chosen. At their mouths use the eight areas in References, and from the naturalization study Strasburg 15, Shoemaker 11, Montgomery 9, Balzer 3 and Doon South 3. Any other creek gets 1.56 km² for each mapped kilometre upstream, the median of five Kitchener ratios. Between anchors, area grows with mapped length upstream. Beaver and Monastery also drain land outside the city, so their figures are low estimates.

**Storm factor.** Rain fills a store P in mm that drains with a 6 hour time constant: `dP/dt = rain − P/6 h`. Then `F = 1 + 9.8 × clamp(P/30, 0, 1)`. For a constant rate R in mm/h over h hours, use the exact step `P = P × e^(−h/6) + 6R × (1 − e^(−h/6))`. Dry gives 1. A store of 15 mm gives 5.9. A store of 30 mm or more gives 10.8, which is the 99th percentile over the median, 3.96 / 0.366. Six hours is chosen from the live rise of six times in 5 hours. Until milestone 3, play uses October's flow and F = 1 all year.

**Depth.** For a wide channel Manning's equation gives

`d = (n × Q / (W × √S))^0.6` and `v = Q / (W × d)`,

with bed width W limited to 0.3 m or more and local bed slope S, over 10 m, limited to 0.0005 to 0.05. The smallest useful depth is 0.01 m. Below it, draw a damp bed. Cap `d` at the lower of bankfull depth and 0.75 m. With the deepest pool, 0.75 + 0.35 = 1.10 m, so no creek reaches swimming depth. `seasonal-water-levels` lifts the cap when it ships. Then sweep upstream from each outlet: the surface is the higher of `bed + d` and the surface just downstream. That fills the pools and keeps them level. A sill breaks the sweep.

|Place|A|W|S|n|August Q, d, v|October Q, d, v|Storm in October, F = 10.8|
|---|---|---|---|---|---|---|---|
|Park glide|55|7|0.0025|0.045|0.158, 0.097, 0.23|0.344, 0.154, 0.32|3.72, 0.64, 0.83|
|Park riffle|55|7|0.03|0.045|0.158, 0.046, 0.49|0.344, 0.073, 0.67|3.72, 0.31, 1.74|
|Natural west reach|44|6.5|0.0041|0.045|0.126, 0.076, 0.26|0.275, 0.121, 0.35|2.97, 0.51, 0.90|
|Clair concrete|9.6|3|0.0042|0.015|0.028, 0.025, 0.37|0.060, 0.040, 0.50|0.65, 0.17, 1.30|

In March the storm case at the park glide gives a wanted 0.88 m, so the 0.75 m cap applies.

Intermittent rows are dry when `Q × 1000 / A` is under 4 L/s for each km². In August the monthly median gives 2.9 and they are dry. In October it gives 6.3 and they run. The limit is chosen.

**Look of the water.** Clear water shows the bed to 0.8 m. Silt `t = clamp((F − 1.5)/4, 0, 1)` changes the colour from a dark olive, sRGB (62, 66, 48), to brown, (112, 92, 64), and cuts the visible depth to 0.08 m. After the rain, colour lags F by one hour. White water appears where `v / √(9.81 × d)` is above 0.75 and is full at 1.2. The park riffle in October gives 0.67 / √(9.81 × 0.073) = 0.79, so it has broken streaks. The Clair slab gives 0.50 / √(9.81 × 0.040) = 0.80. The colours and limits are chosen.

### Going in

- **Feet.** The invisible wall goes. A bank up to 40° can be walked, which is the limit in the player controller's `support.ts`. Steeper soil slides, once the bed has the ground face described under Dependencies. A vertical wall over the climb limit blocks.
- **Speed.** `wading-and-mud` owns slowing and splashes. Until it ships, cap speed at 1.93 m/s walking or 5.8 running, times `1 − 0.5 × clamp(h/0.9, 0, 1)` with h the water depth at the feet, and allow no run above 0.5 m. The factor is 1 at 0 m, 0.96 at 0.073 m, 0.72 at 0.5 m and 0.5 from 0.9 m. The controller's `coating` call accepts only two other owners. Milestone 1 adds this ID in `requests.ts` and sends the cap with traction 1 and acceleration 1, again after each change of contact part or revision. The player never drifts.
- **Cars.** The channel is ordinary ground to the solver. A car that leaves the road falls, rolls or slides by the forces on it, and the bed and banks do not move. Boulders over 0.6 m and gabion baskets, about 2 × 1.7 = 3.4 t each, are `static` bodies of the physics service, so an `impact` event names the one that was hit. A basket hit with a `closing` speed of 6 m/s or more becomes torn, the car takes the full solver impulse and twelve loose stones fall. Concrete keeps a scrape mark. `vehicles-in-water` owns floating, stalling and escape. Until it ships the car does not float, its engine still runs, and the driver may get out where water is at most 0.9 m deep.
- **Other bodies.** Dropped objects fall to the bed. Floating and drifting belong to `water-bodies-system`.

### Crayfish and children

A crayfish stone is a loose cobble of 120 to 180 mm in a riffle with 0.03 to 0.35 m of water. Mark up to 1 per 2 m² and at most 24 per riffle. The limits are chosen.

- **Player.** Within 1.1 m and facing the stone, E offers `Turn stone` through interaction arbitration. The hand reaches it at 0.45 s and lifts it by 0.80 s. A draw 0 to 99 decides: below `35 × season` there is a crayfish. Season is 1 from June to September, 0.6 in April, May and October, and 0 from November to March. The animal waits 0.8 to 2.2 s, from a second draw, then flips backwards at 1.0 m/s for 0.4 s and hides under another stone.
- **Catch.** While it waits, E offers `Catch`. The hand touches it 0.35 s after the press. If that is before the flip and the hand comes within 0.06 m, the player holds it. E again lets it go into the nearest water within 2 m. It is not sold, eaten or stored. After 60 s in the hand it wriggles free and falls.
- **In the hand.** `held-props-and-grips` accepts only inventory units, and a crayfish is not one. Draw it at the right hand with a `playLayer` request and add it to `city.propHands`, so other pickups see a full hand.
- **Reset.** A turned stone stays turned until its page has unloaded and 24 game hours have passed.
- **Children.** One group of two children and one adult may use a riffle that is within 40 m of a path, from May to September, 10:00 to 19:30, at 18 °C or more, with no rain and F under 1.5. Draw once an hour: 1 chance in 6 on weekdays and 1 in 3 on weekends. Allow one group within 150 m. They walk down, crouch, turn a stone every 12 to 30 s, show each catch for 4 s and release it. They stay 20 to 45 minutes and leave within 60 s if rain starts or F reaches 1.5. The chances and times are chosen. A child never enters water over 0.35 m.
- **Bodies.** Child bodies come from `children-and-toddlers`. Until that ships, two students and no child do the same actions at campus riffles. No crouch or stone-turning clip exists, so milestone 5 makes crouch, turn, show and release. These are `Person` models owned by this module, as in `yard-life.ts`. They are not in `crowd.selected`, so the player cannot talk to them, and they remember nothing and pass on no gossip.

### Dogs

A paddle place is a natural bank station with a slope of 25° or less, water of at most 0.35 m at its edge and a path within 6 m. On passing one from April to October at 10 °C or more, a dog has 1 chance in 5 of going in. On a lead it reaches no further than the lead allows, at most 2.4 m from its owner. It walks in, stamps and splashes for 4 to 9 s, comes out and shakes for 1.6 s. The owner waits. At most two dogs can be out, or one on touch, as now. The shares and times are chosen. Today a walked dog is fixed 0.76 m beside an owner who never pauses, and it has only walk and stand clips. Milestone 5 adds the pause, a free dog pose, and splash and shake clips. If F passes 3 or a car is within 15 m, it does not start.

### Sound

Give the creek source a value of 1 at a riffle, 1.3 at a sill, 0.35 at a pool and 0.6 on a smooth slab, multiplied by `clamp(F, 1, 4)^0.25`, which is 1 at F = 1 and 1.41 from F = 4. Today `Field.sample` in [`sound.ts`](../../src/sound.ts) knows only distance to a line. Milestone 3 adds one optional gain function that `sample` multiplies in for creek lines. The 0.183 level and the `creek` recording stay. The winter factor in the unbuilt `ambience-director` is also called F. It is a different number, and both apply.

## States and edge cases

|State|What it means|Ends when|
|---|---|---|
|`preview`|section exists, page is not playable|the page opens|
|`staged`|stones, walls and water are being built|commit, or cancel|
|`live`|channel, water and collision are all published|the page retires|
|`dry`|depth under 0.01 m or intermittent and low|flow returns|
|`covered`|no open channel here|never|
|`failed`|ground and water work, with plain stones and walls|the next page request|

- **All or nothing.** The cut ground, contact faces, wet mask and sections ship in the page's own files, which `world-streaming` commits or refuses together. If they fail, the player stays on the former area, as now. This module's provider adds stones, walls, baskets and water. A provider that throws rolls back the whole area, so it catches its own errors, publishes plain stones, walls and water, and reports the asset. It rejects only when the section revision does not match the ground. A player is never over a hole.
- **Startup.** One feature whose `setup` fails stops every feature. So setup catches a bad index, starts without dressing and reports it.
- **Player inside during a change.** The channel is part of the ground file, so it never changes under anyone. A claim or late part that adds collision waits until no body is within 3 m of it.
- **Saves from before.** The player's position is not saved. If an old save puts a car or an object inside the new channel, move it straight down to the bed if the drop is at most 1.5 m, or else to the nearest dry bank.
- **Page edges.** Stations, stones and water phase use reach distance, so both sides of a page edge get the same values. Bank points match within 0.001 m.
- **Confluence.** The larger reach keeps its section. The smaller one ends at its bank top line and its surface meets the larger surface within 0.01 m. Flow adds.
- **Lake mouth.** Within Silver Lake's backwater the surface is the higher of the creek surface and the lake level, now −6.267. Inside the lake outline the lake rules, including swimming, stay as they are.
- **Bridges.** Remove the soil that now fills the creek under the three park decks. The decks become separate supports, chosen by the height of whoever asks. A person can stand on the deck while another wades below, and neither touches the other. Water, stones and rain stop at walls and decks. No crayfish offer passes through a deck.
- **Buildings.** No reach is cut within 0.5 m of a building. Such stations count as covered.
- **Rain and frost.** One weather system serves both cities. Read rain as `liquidMm` from its `effectiveTotals`, which leaves out snow, so snow adds nothing to P. If the call fails, keep the last rate for an hour and then drain. Creeks stay open in winter. Melting snow belongs to `seasonal-water-levels` and ice at the edges to `lake-and-pond-ice`.
- **Time jumps.** Each update compares the saved instant with `now().instant` of `game-clock` and solves the gap in steps of at most 15 minutes, up to 72 hours. Older rain has decayed by e⁻¹² and is ignored. The weather system keeps no record of old manual choices, so the present one applies to the whole gap. If the clock goes back, keep P.
- **Interrupted turn or catch.** If the player moves, falls, is hit or opens a menu before the hand touches, nothing changes. After 0.80 s the stone is turned even if the animation is cut. A page that retires while a crayfish is held keeps it in the hand.
- **Storm during play.** If depth passes 0.35 m, the offer vanishes and children walk to the nearest dry bank. If blocked for 20 s they choose another bank. They never vanish in view.
- **Two actors on one stone.** Interaction arbitration serves only the player, so this module keeps the reservations. The first wins and the other gets no offer. It is released on success, on cancel or after 4 s.
- **Car over people or dogs.** The damage and vehicle owners decide injury. This module only ends the activity and frees the stone.
- **Restart.** Save the storm store with its game time, turned stones by ID and time, and torn baskets by ID. If `accepts` refuses the record, the feature host protects it and never overwrites it. Start with a dry store and sound baskets for that session and report it. Groups in progress are not saved.

## Interfaces

Put TypeScript in `src/things/creeks-and-streams/`, the compiler, checks and Blender scripts in `tools/things/creeks-and-streams/`, and exports in `public/assets/things/creeks-and-streams/`. `thing.ts` lists only shipped modules in `requires`, because a missing ID stops every feature. `ctx.get` returns only listed IDs, so it cannot look for optional ones. An unbuilt owner therefore connects from its side: it lists this item and calls `claim` or `takeWater`. If it ships first, its ID joins `requires` in the same change. Until then the fallbacks below apply.

### Provided

- `reachAt(x, z, radius)`: nearest reach ID, station, offset, distance, class, status and source.
- `section(id, s)`: bank points, bed width, bankfull depth, slope, wall types and evidence. `sections(bounds)` gives the same in station order.
- `bedAt(x, z)`: height, normal, finish and reach, or null outside a channel.
- `discharge(id, s, time)`: Q, A, F, silt, with the parts of the sum.
- `waterAt(x, z)`: surface, depth, flow direction in east and south, speed, foam and status. This is the fallback provider only.
- `features(kind, bounds)`: `riffle`, `pool`, `bar`, `sill`, `wall`, `gabion`, `boulder`, `paddle`, `crayfish`, `coveredEnd` and `pondEnd`, each with a stable ID, pose and size.
- `claim(kind, id, owner)`: another item takes one feature and this module removes its own mesh and body in the same step. Returns a release function.
- `takeWater(owner)`: `water-bodies-system` becomes the only source of surface, depth and flow. Returns a release function.
- Events `ready`, `changed`, `failed`, `flood`, `turned`, `caught`, `released`, `dogIn` and `dogOut`.

Reach IDs are `W<object id>` and `K<reach id>`. Feature IDs add the kind and the station in centimetres.

### Dependencies

- **`water-bodies-system`** has no spec yet. Hooks needed: `registerFlow({id, bounds, surface(x, z), bed(x, z), flow(x, z), silt, foam})`, `waterAt(x, z)` and `onReady`. It then owns the water. Until then this module draws a strip that follows the surface and answers `waterAt`. `lake()` in [`wind-field/water.ts`](../../src/things/wind-field/water.ts) moves ripples with the wind, so use its shader and write the creek's own velocity to its `waterFlow` attribute. The change happens in one step.
- **[`city-terrain-elevation`](city-terrain-elevation.md)** is specified and not built. Use its `terrainSection`, `terrainRegion`, `stageTerrain`, `terrainReady` and `terrainChanged`. Give it one part per page with owner, source, confidence, ordered stations, heights, breaks at bank tops and toes, joins and paved exclusions. Until it ships, add the live reaches as `Grade` entries where the `Plan` constructor in [`layout.ts`](../../src/layout.ts) now adds `creekGrades`. That call runs once, before any feature starts, and replaces every grade, so a module cannot add one later. The section heights must therefore be in the campus start data. Rebuild the pages with `tools/things/world-streaming/pack.mjs`, because the game throws `Missing height query` for a point the pack did not record. `Ground.grade` tests each 2 m cell in a box up to 81 times. That has not been timed for a creek, so measure it first in milestone 1. More than 100 ms of extra start on desktop, a chosen limit, means baking the heights into the pages instead.
- **[`ground-surfaces`](ground-surfaces.md)** owns final contact. Its `groundAt` returns null for water, code 6, so a bed has no face, slope or slide today. Return the face on a live channel and keep null for lakes. Keep code 6, which [`ground-material-behaviour`](ground-material-behaviour.md) turns into kind `bed` once it is built, and draw the gravel, silt or concrete finish there.
- **Park decks.** Add them to [`deckAt`](../../src/things/ground-surfaces/decks.ts) as levels `creek-deck-0` to `creek-deck-2`. `deckAt`, `Surfaces.deck` and `Plan.floor` each have a coordinate limit that admits only Silver Lake, so widen all three. `Plan.floor` keeps answering the deck, so residents, cycles and dogs cross as now. `Physics.height` picks by `walkY`, as it does for `deckWalk`: the deck when `walkY` is no more than 0.3 m below it, otherwise the bed. Wheels read `Plan.floor` through `pavement` in the physics `road.ts`, so pass the hub height there.
- **`material-library`**: `registerFinish` for creek cobble, silt, gabion fill and algae.
- **`placement-data`, `world-streaming`, `level-of-detail`**: a family `placements/creeks/`, one provider in layer `props` whose `stage` returns publish, rollback, snapshot and dispose, and `registerPart` for stones, walls and water.
- **`weather-system`, `game-clock`, `save-state`**: `effectiveTotals` with `snapshotOverrides`, `celsius`, the month of `now()` and the saved record. All three are built.
- **`interaction-arbitration`, `player-activity-state`, `localized-text-system`**: a provider with `query` and `begin`, an activity owner with `use` and the labels in `messages.ts`. Touch uses the interact button.
- **`performance-budget`**: `registerCost` with a control that hides this item.
- **[`animal-behaviour-framework`](animal-behaviour-framework.md)** is specified and not built. Offer paddle places and accept `claim`. Until then change [`dog-walk.ts`](../../src/dog-walk.ts). Its two `wet` refusals and its height limits of 0.15 and 0.17 m must allow a reserved paddle place and nothing else.

### Existing code to change

|Now|Change|
|---|---|
|`streams` and `wet` in [`physics.ts`](../../src/physics.ts)|`wet` stays true where a live channel has water, so placement code still avoids it. It reads the new wet mask on live pages and the old lines elsewhere. Add `wade(x, z)`, true on a live channel.|
|Edge stop at `physics.ts` lines 382 to 395 and `fence` in [`player-controller/sweep.ts`](../../src/things/player-controller/sweep.ts)|skip when `wade` is true. Silver Lake and ponds keep it.|
|`Walker.grab` at `physics.ts` line 483, which refuses a wet landing|allow `wade`, so the player can climb onto a boulder, sill or low bank|
|Probe at line 171 of [`driving.ts`](../../src/driving.ts), used only when a car has no physics body|allow `wade`|
|`landing` at line 83 of `driving.ts`, which wants dry ground within 0.40 m of the car's height, 1.61 m to its side|keep it first. If it finds nothing and the car is on `wade`, try 1.61, 2.1 and 2.6 m on both sides, then 3 m ahead and behind. Accept a clear standing place within 1.2 m of the car's height, on at most 40°, in at most 0.9 m of water. Give `nearby` the same 1.2 m there, so the car can be entered again.|
|`waterline` spans in [`physics-and-ragdoll/world.ts`](../../src/things/physics-and-ragdoll/world.ts)|omit for live channels, keep for lakes|
|`creekGrades` in [`park-plan.ts`](../../src/park-plan.ts)|split it. The deck plane becomes a function for planks, rails and supports. Only the 2.5 m aprons still grade the ground.|
|Stream lines from `tools/map.mjs` line 222 and blue paint in `tools/surfaces.mjs` lines 101 and 220|use the compiled lines. Paint the bank and bed finish. Covered spans get the surface above them.|

These callers use `wet` to avoid water and need no change: people in `encounters`, `cabins`, `driver-contact`, `trail-host`, `cycles`, `travel`, `crowd` and `navigation`, plants and furniture in `grass`, `site`, `streets`, `stalls` and `paths`, and held objects in `held-props-and-grips`. There `impact.ts` line 20 gives no ground in water and `loose.ts` line 73 offers no pickup, so allow both on a live bed.

These readers of the `stream` type keep working with the new lines: `districts`, `sound`, `reading`, `aerial` and `park-pavilions`. The `laurel-creek` travel point in `hud.ts` stays at (−217, −25.8), on a bike bridge, which is dry and unblocked. `walk.info().wet` keeps its meaning.

Tests to update in the same milestone: `tests/creek-deck.test.mjs` now requires soil to touch each deck along its whole length. Require that only at the end aprons, and require at least 1.8 m of clearance at the middle of the first deck. `tools/things/audio-system/check.mjs` line 584 requires at least 27 stream lines, so keep at least that many or record the new count. The fakes in `src/things/jump-and-landing/flight.test.mjs` line 569 and `src/things/physics-and-ragdoll/cars.test.mjs` line 182 replace `streams` and `wet`, so they need `wade`. Their assertions, the bridge tests at lines 138 and 155 of `tests/park.test.mjs`, `tests/sound.test.mjs`, `tests/world-streaming.test.mjs` and the player ownership test must stay as they are. Raise the `campus.json`, terrain tile and cover grid versions together so a cached blue tile is never shown on new ground.

### Items that build on this one

- `riparian-creek-vegetation`, `wildlife-population-and-habitat`, `ducks-and-waterfowl`, `herons-and-raptors`, `turtles-frogs-and-snakes`, `fish` and `wetland-mammals` read them.
- `culverts` and `storm-outlets-and-headwalls` take covered ends and place aprons with `claim`.
- `dams-and-weirs`, `clair-lake`, `waterloo-park-layout`, `victoria-park-kitchener`, `schneider-creek` and `kitchener-greenway-trails` read and may claim spans.
- `footbridges` and `road-bridges` own decks later and take the three supports. `retaining-walls` owns every wall in the city's list of 307. One within 1 m of a creek wall is claimed by its city ID.
- `wading-and-mud`, `water-entry-and-exit`, `vehicles-in-water`, `water-spray-and-splash-effects`, `seasonal-water-levels` and `lake-and-pond-ice` use depth, flow, bank slope and wall height, and replace the fallbacks above.
- `childrens-play`, `dog-behaviour`, `dog-ownership-life` and `event-earth-day-cleanup` use the events.

## Coverage

The compiler writes a ledger with one line for each of the 784 source rows: city, ID, name, class, length, status, owner and evidence. Totals must be 318 Waterloo rows, 457 Kitchener creek rows and 9 rows for `grand-river-edge`.

|Kitchener creek|Rows|Length m|Kitchener creek|Rows|Length m|
|---|---|---|---|---|---|
|Strasburg|84|18,334|Borden|10|2,175|
|Schneider|65|14,382|Voisin|9|2,077|
|Blair|32|10,627|Detweiler|13|2,041|
|Idlewood|41|7,604|Balzer|11|1,779|
|Other|21|7,369|Melitzer|10|1,285|
|Kolb|28|6,787|School|7|1,065|
|Henry Sturm|31|5,886|Westmount|4|901|
|Doon South|19|4,849|Freeport|3|738|
|Montgomery|25|3,666|Alder|1|257|
|Laurel|12|3,190|No name|2|66|
|Hidden Valley|4|2,810|Shoemaker|17|2,803|
|Sandrock|8|2,354||||

**Today's map.** 33 Waterloo rows cross 42 of the 141 playable pages, 9,083 m in all: Laurel 5,290, Clair 2,685, Maple Hill 944 and one unnamed 164. The present blue lines total 6,462 m. They lie a median of 0.5 to 6.5 m from the survey, and one, along Keats Way, runs on the road above a pipe. Remove that one.

**Rest of both cities.** The 775 rows touch 812 pages. No Kitchener creek is on today's map or within 1,500 m of it. Compile their channels now with status `preview`. The longest page has 908 m, at (−21, −3).

**Forms needed.** Natural, channelized grass, sloping and vertical concrete, restored riffle and pool, sills, gabion in five conditions, armour stone, boulder toe, cobble bar, silt pool, dry bed, confluence, lake mouth and covered end. Widths run from 0.5 m on Cuckoo Creek to 20 m on Schneider Creek.

**Seasons and weather.** Twelve months, dry, storm, silt, after rain and frost.

**What is weak.** The erosion plan walked about 40 of 74 km. Beaver, Monastery, Melitzer and Maple Hill have no reach table there, so their sections come from lidar and the class table. The Kitchener natural reaches have no published bed sizes.

## Art direction

Follow the 2026 photos: small, brown-green, half hidden, neglected creeks. Avoid blue water, even banks and tidy rows of stone.

**Models from Blender scripts.** Six cobbles, 96 triangles near and 24 far. Four rounded boulders and four armour blocks, 240 near and 60 far. One basket each for sound, bulged, leaning, torn and empty, at most 900 near and 60 far, with the mesh in a cut-out texture. Slab, wall, joint, weep hole and sill pieces that repeat along a line. One crayfish of 900 triangles with a body, two claws, eight legs in four groups and a tail with three joints. It is about 80 mm long, coloured as in References.

**Finishes.** Four sets, each with colour, normal and roughness maps: cobble bed, silt and sand, gabion fill with wire, and algae. At 1,024 pixels in KTX2 ASTC 4 × 4 or BC7, one map is 1 MiB, or 1.33 with smaller levels. Four sets of three give 16 MiB. At 512 pixels on touch they give 4 MiB. Stone colours are greys and tans from sRGB (96, 90, 80) to (168, 160, 146), wet stone at 0.55 of its dry brightness and a wet line 0.05 m above the water. These are chosen.

**Water.** One strip for each page. Ripples move at the local flow speed. Edges fade over 0.03 m of depth. Foam is a mask with moving streaks and has no particles.

**Cost.** The largest length of creek within 250 m of a sampled place on today's map is 913 m, at University Avenue. The corridor is 16 m wide.

|Part|Desktop triangles|Touch triangles|
|---|---|---|
|Extra ground at 2 per m² less the 0.5 already there: 913 × 16 × 1.5|21,912|21,912|
|Water, 16 or 8 per metre|14,608|7,304|
|Near cobbles, 250 or 100 at 96|24,000|9,600|
|Far cobbles, 600 or 200 at 24|14,400|4,800|
|Boulders, 200 or 60 at 60|12,000|3,600|
|Walls and baskets, 100 m at 24|2,400|2,400|
|Total|89,320|49,616|

These counts are estimates and nothing has been timed. The limits are the starting allowance for one owner in `tools/things/performance-budget/ledger.mjs`: 100,000 triangles, 32 draws, 32 MiB of graphics memory and 1 ms at the 95th percentile on desktop, and 50,000, 16, 16 MiB and 2 ms on touch. Textures take 16 and 4 MiB, leaving 16 and 12 MiB for geometry. The compiled sections take 48 bytes a station. 76,445 + 103,045 − 794 − 1,025 = 177,671 m, which at 2 m is about 88,800 stations and 4.3 MB over 812 pages.

**Detail levels.** In paired frames the coverage masks must be identical and no colour channel may differ by more than 1 of 255. The ground used for contact never changes with distance.

**Beside an approved asset.** Render a cobble, a boulder, a basket and a slab in the standard light 0.5 m from the shipped Arts Quad bench, `campus-bench.glb`. The [art reference set](art-reference-set.md) is not built, so no approved bench exists yet. Checks 3 and 6 compare the water with the photos.

## Milestones

```json
[
  {
    "title": "Laurel Creek in Waterloo Park, open to walk in",
    "goal": "Compile and build the reach from the first park truss bridge past the riffle with its real bed, banks, stones and moving water, free decks above it, and no invisible wall for the player."
  },
  {
    "title": "Concrete, walls, gabions and sills",
    "goal": "Add every hard channel form, with the Clair Creek slab channel and the University Avenue wall in place and the Kitchener concrete and restored drops in an isolated fixture."
  },
  {
    "title": "Months, storms and dry beds",
    "goal": "Drive depth, speed, colour, foam and sound from the gauge record, drainage area and rain, and save the storm store."
  },
  {
    "title": "Cars in the creek",
    "goal": "Let a car leave the road, fall down the bank on real contact, come to rest in the bed with a way out for its driver, and stay there after a reload."
  },
  {
    "title": "Crayfish, children and dogs",
    "goal": "Let the player and residents turn stones and catch crayfish in season, and let dogs paddle at reachable banks."
  },
  {
    "title": "Every creek in both cities",
    "goal": "Publish all 9.1 km on today's map, compile and check all 775 rows with a full ledger, connect the covered ends and prove streaming, detail and frame cost."
  }
]
```

## Acceptance checks

### Setup for every check

Milestone 1 supplies `node tools/things/creeks-and-streams/check.mjs --through N --out DIR` for N from 1 to 6, and `registerCapture('creeks-and-streams', adapter)` with prepare, ready, target, observe and dispose. On loopback only, `main.ts` exposes `walk.creeksQA` with `reset`, `advance`, `flow`, `rain`, `month`, `car`, `draws`, `dog`, `group`, `failAsset`, `restart`, `preview` and `trace`. None of this exists today. Each control calls production code and uses an isolated store.

Use a fresh desktop capture case with viewport 1280 × 720, `seed` 17, `sky` Clear and `when` `2026-10-06T13:00:00-04:00`, with 60 updates a second and two 1/120 s physics steps in each. Hold the month's October value of 0.366 and F = 1 unless a check changes them. Wait for `walk`, the body, the terrain, `walk.materialQA.settled()` and this module's `ready` event for the named page. `reset` removes other traffic and residents, because the harness cannot. With `?qa`, `walk.go` accepts a wet or sloping start such as U. Ordinary travel does not.

Every check records two views: the normal player camera, and an independent camera. Poses are east, south, yaw and pitch in radians. Forward is (−sin yaw, −cos yaw), and positive pitch looks down. I worked these places out from the map data and the lidar model. In today's collision data the lines from R, C, N and V are clear of obstacles.

- **R**, the park riffle: start at (376.34, 362.84), yaw −2.6726, pitch 0.15. The creek centre is 13 m ahead at (382.22, 374.44). Lidar gives −2.49 at the start and −5.22 at the centre. Independent camera at (394, 1.5, 366) towards (380, −5, 376).
- **C**, the Clair slab channel: start at (149.37, 766.94), yaw 0.9545, pitch 0.15. The lowest point is 13 m ahead at (138.76, 759.42), lidar −2.85. The far side at 20 m is (133.05, 755.38). Independent camera at (146, 4, 746) towards (139, −2.5, 761).
- **U**, the University Avenue wall: start in the bed at (7.61, 608.72), yaw 2.7299, pitch 0.10, lidar −3.07. The wall face is 2.5 m ahead. Independent camera at (−2, 1.5, 598) towards (7, −2.5, 611).
- **N**, the natural reach: start at (−710.97, 8.43), yaw 2.4689, pitch 0.15. The centre is 10 m ahead at (−717.20, 16.25), lidar −0.65. Independent camera at (−708, 5, 24) towards (−717, −0.5, 16).
- **V**, the run-off near Rev Road: car centre at (−899.80, −19.55), yaw −2.7357. The bank top is 5 m ahead at (−897.83, −14.95), lidar 2.06, and the creek centre is 14 m ahead at (−894.27, −6.68), lidar −0.64. Independent camera at (−884, 6, −22) towards (−895, 0, −9).

### Checks

1. Milestone 1 runs the compiler on the two saved source files. It reads 318 and 466 rows, hands 9 to the Grand River and keeps 775. The park row W194 is oriented to fall from 325.94 to 324.03 m, which is 1.91 m in 771 m, or 0.25%. Reverse that row in a copy and require the same result. Run it twice and require identical bytes and IDs. A row whose ends are level and that has no neighbours is listed as `direction unknown`.

2. Milestone 1 at R holds W from 0 s. The student walks down the bank and into the water without stopping. At 1.93 m/s with a 0.3 s start, 13 m takes 13 / 1.93 + 0.15 = 6.89 s on level ground. Accept the centre between 6.7 and 8.2 s, which allows for the slope and the wading factor. The old edge stop leaves no contact in the trace, so compare each step's wanted and actual move: none is cut short without a named contact. At the centre the feet are on the bed at −5.31 within 0.10 m, from −5.22 minus the April riffle depth of 0.090. Water depth is 0.073 m within 0.03. The steepest sampled metre of the south bank rises 0.83 m, or 39.7°, only 0.3° under the limit. So first read the finished facet slopes. If all are at most 40°, walk on and climb out. If not, require a slide back to the bed, then climb the lower bank 6 m upstream.

3. Milestone 1 at R films the riffle and the first pool upstream of it for 10 s with no input. Streaks on the riffle move north-east at 0.67 m/s within 0.10, and in the pool at less than 0.25 m/s. The pool is deeper than the riffle by at least 0.25 m. No blue paint remains in either view. Put an overhead frame at 0.1 m a pixel beside the 2026 photo: both water edges lie within 1.0 m of the photo's over 30 m.

4. Milestone 1 stands a second student on the first deck at (375.76, 379.45) while the player wades below. `reset` supplies that student as a `static` body with the player's capsule, because the game has only one controlled walker. The deck is at −2.55 within 0.05 m, and at least 1.8 m clears the bed there, since lidar gives −4.78. Neither body touches the other for 5 s. Walk the deck from end to end, 21.01 m, with no gap or step over 0.02 m. Run the updated `creek-deck` test. Repeat a short walk over the decks at (520.15, 326.74) and (798.94, 444.37).

5. Milestone 1 fails the stone model once. The channel and water still appear with plain stones, no other feature stops and the failure names the asset. Then give one page a wrong section revision and move towards it. The whole area request is refused, no loaded page is retired, the player keeps standing on the former area, and the next request succeeds. Compare forced full detail with automatic detail at R from 3, 10, 30 and 80 m and from the independent camera. Masks are identical and channels differ by at most 1 of 255, including just before and after each change.

6. Milestone 2 at C walks straight across. The lowest point is reached between 6.7 and 8.0 s and the far side is climbed, since the steepest sampled side rises 0.65 m in a metre, or 33°. The slab bed is at −2.90 within 0.10 m, from −2.85 minus 0.049, and the water is 0.040 m deep within 0.02. Joints repeat every 4.5 m within 0.02. Show it from above beside the photo.

7. Milestone 2 at U holds W for 4 s, then W and Space for 4 s. The student stops with the capsule centre 0.29 m from the wall face within 0.03 and never gains more than an ordinary jump. The wall is at least 2.4 m high from the bed. Turn right and walk 30 m upstream along the bed: water continues, and the wall has no gap at its panel joints up to its compiled end. Westmount Road covers the creek about 21 m the other way.

8. Milestone 2 in an isolated flat fixture builds the lidar sections of Schneider SC-9G at (5367, 3397), SC-10H at (4238, 3208), Henry Sturm HS-4C at (−261, 3629) and a 1 m channelized grass reach. SC-9G has a flat bed 7 to 8 m wide and sides 3.7 to 4.2 m high. SC-10H has walls of 4.1 to 4.4 m. HS-4C has three sills 8 to 9 m apart, each with a break in the surface and foam. These places are off today's map, so move each section to the fixture's own origin. Show all five basket conditions in a row next to `campus-bench.glb`. Hash 44 is sound, 45 bulged, 69 bulged, 70 leaning, 84 leaning, 85 torn, 94 torn and 95 empty.

9. Milestone 3 steps the twelve months at R and prints Q. `creeksQA.month` passes an instant to `discharge` and does not move the game date. August is 0.168 × 55 / 58.49 = 0.158 m³/s and gives 0.046 m on the riffle and 0.097 m on the glide. October gives 0.344, 0.073 and 0.154. Each depth matches within 0.005 m and the filmed shoreline moves with it. An intermittent row is dry in August at 0.168 × 1000 / 58.49 = 2.9 L/s per km² and runs in October at 6.3.

10. Milestone 3 at R adds rain of 30 mm in one step. F becomes 10.8. The glide wants (0.045 × 3.72 / (7 × 0.05))^0.6 = 0.643 m and gets it. With the store at 30 mm and no more rain, after 6 h P is 30 / e = 11.0 mm and F is 1 + 9.8 × 0.368 = 4.61. After 24 h P is 0.55 mm and F is 1.18. Water is fully brown while F is 5.5 or more and clear again below 1.5, one hour late. In March the wanted 0.88 m is cut to 0.75. Then clear the store, set `precipitation` to rain and `rateMmH` to 10 in `environment-state` and pass 3 game hours: P is 60 × (1 − e^−0.5) = 23.6 mm and F is 8.71. Repeat both at 30 and 120 updates a second and through a restart at 6 h. F differs by less than 0.01. Capture dry, peak and next day.

11. Milestone 4 at V starts a 1,480 kg family 0 car on the player's own driving path at 8 m/s along the yaw with no pedals. The car lab's `free` body has no gravity or wheels, so it cannot serve. Its front axle, 1.36 m ahead of the centre, passes the bank top after (5 − 1.36) / 8 = 0.46 s within 0.05. The drop is 2.06 + 0.64 = 2.70 m. Free fall over it takes √(2 × 2.70 / 9.81) = 0.74 s, and this bank is less than sheer. So the body first touches the bed or the lower bank between 0.7 and 2.5 s. At 10 s its centre is between 5 m before and 8 m past the creek centre line, below y = 1.0, no wheel or chassis part is more than 0.02 m inside the ground, and it moves slower than 0.05 m/s by 15 s. No part of the ground moves.

12. Milestone 4 drives a mapped parked car, moved to V by `creeksQA.car`, along the same line with W held, using production controls. The save finds a car by its parking key, so a made-up car would not come back. It is not stopped by an unseen edge. Release W. When it is still, E puts the driver on the bed or bank within 2 s, dry or in at most 0.9 m of water, and the student walks out on foot. Reload and return to V, because the game always starts at its usual place: the car has the same pose within 0.02 m and 0.5° and can be entered. Then hit a sound basket squarely at 5.9 and at 6.1 m/s in the fixture. The first leaves it sound. The second leaves it torn with twelve stones on the ground, and it is still torn after a restart.

13. Milestone 5 at R uses `draws` to force the values. In July with the first draw 34, E turns the stone and a crayfish is there. At 35 there is none. In October the limit is 35 × 0.6 = 21, so 20 finds one and 21 does not. In January 0 finds none. Force a wait of 1.0 s. A second press at 0.50 s after the reveal touches at 0.85 s and catches it. A press at 0.70 s would touch at 1.05 s, so it escapes backwards 0.40 m in 0.4 s, or stops earlier at a stone. Release it into the water and require it to hide. Walk away at 0.30 s into a turn, before contact, and the stone has not moved. Film the hand and the animal from 0.6 m.

14. Milestone 5 forces a group at the campus riffle nearest the bridge at (−217, −25.8), on Saturday 11 July 2026 at 14:00 and 24 °C. Two children and an adult walk down, turn stones every 12 to 30 s, show a catch for 4 s and release it. Without `children-and-toddlers`, two students do this. Start rain: they are out of the water within 60 s and nobody vanishes in view. At 17.9 °C, at 19:31 and in October no group starts. The bridge itself is a covered span, so the riffle lies outside it. Then force a dog on a 2.0 m lead on the path beside R. That path is about 5 m from the water, while N has no path within 38 m. It enters, splashes for 4 to 9 s, stays within 2.0 m of its owner, comes out and shakes. At F = 3.1 it does not start.

15. Milestone 6 prints the ledger. Its 784 lines are 318 + 457 + 9. Each of the seven bridges in step 5 is a covered span and can still be crossed. Kitchener creek lengths are 77,950 + 12,260 + 7,538 + 4,907 + 391 = 103,046 m, matching the source total of 103,045 within 2 m of rounding. The eight shared Laurel rows appear once. Walk or teleport to one place on each of the 33 rows on today's map and see its class. Follow Laurel from the west edge to the lake mouth. The surface never rises downstream and there is no crack over 0.001 m at a page edge. No water lies on Keats Way. Every covered end has a matching socket.

16. Milestone 6 opens the pages of SC-9G, SC-10H, HS-4C and (−21, −3) as isolated previews and films each from a wide camera. The game has no ground pages there and the harness refuses poses outside its map. So milestone 6 delivers preview pages built from the compiled sections, drawn by `creeksQA.preview` in their own scene and camera. No page opens for play. The two halves of a reach cut by a page edge have the same heights, stones and water phase.

17. Milestone 6 runs the performance budget procedure at R and U. Its `cases.mjs` has only the Quad and the shops, so this milestone adds both places, their baselines and the cost record. Use three runs, a control build without this item and no observer in the timed run, on desktop and on touch at 844 × 390. This item adds at most 32 draws, 100,000 triangles, 32 MiB and 1 ms at the 95th percentile on desktop, and 16, 50,000, 16 MiB and 2 ms on touch. Walk 200 m upstream from U during a storm and hold the same limits. Travel away and back ten times: meshes, bodies, listeners and memory return to the first visit's counts, with memory within 1 MiB.

At every milestone run `npm test`, which covers only `tests/`, and `node --test` on the test files in `src/things/player-controller`, `physics-and-ragdoll`, `ground-surfaces` and `jump-and-landing`.

## Out of scope

- The Grand River, its nine rows and its banks: `grand-river-edge`.
- Lakes, ponds and stormwater ponds: `major-lakes-and-dams`, `clair-lake`, `small-lakes-and-ponds` and `stormwater-ponds`. Dams, mapped weirs and spillways: `dams-and-weirs`.
- Pipes, box culverts, headwalls and outlets: `culverts` and `storm-outlets-and-headwalls`. Roadside ditches: `ditches-and-swales`.
- Shared water look, floating, drift and currents that push a body: `water-bodies-system`. Swimming: `surface-swimming`.
- Creeks above their banks, closed trails and spring floods: `seasonal-water-levels`. Ice: `lake-and-pond-ice`.
- Trees, dogwood, roots and flood debris: `riparian-creek-vegetation`. Fish, birds, frogs and mammals: their own items. Fallen leaves: `seasonal-phenology`.
- Bridges themselves, listed retaining walls, railings and guide rails.
- Cars floating, stalling and flooding, trapped occupants and recovery: `vehicles-in-water` and the towing items.
- The planned natural channel on Schneider Creek, until a dated photo shows it built.
- Water quality, fishing rules, eating crayfish and opening new map pages.
