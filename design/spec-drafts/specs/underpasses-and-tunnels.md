# Underpasses and pedestrian tunnels

## Summary

This item makes the ways under roads, highways and railways into places the player can use. It covers 47 crossings in Waterloo and Kitchener with 58 walking lines: four real tunnels, ten walled rail underpasses, seventeen streets under decks, fifteen trail crossings, and the ION tunnel, which has no walking line. It adds what the bridge and culvert items leave out: the walking line and its level, lamps, wall finish, drains and standing water, echo, and what residents think of the place.

By day an underpass is the short way and a dry place to wait. After dark its lamps decide who still uses it. Each resident weighs the darkest ten metres, the length and their own nerve against the time the other way takes.

Every one of these places lies outside today's playable map, so each milestone proves its work in fixtures. No player meets any of it until the map area ships.

## References

Read on 24 December 2026. No footage was played or timed.

**Where the crossings are**

- [Kitchener Active Transportation layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Active_Transportation/FeatureServer/0), edited 9 December 2026. `FEATURE_TYPE='UNDERPASS'` returns 74 rows: 52 for walking and 22 bike lanes and paved shoulders.
- [Kitchener Trails layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Trails/FeatureServer/0), edited 12 December 2024. It holds the wishlist's 27 underpass rows. It notes "silt build up at entry" at Westmount.
- [Kitchener Bridge layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Bridge/FeatureServer/0). Row 912 is the Henry Sturm Greenway box culvert: precast concrete, 2.40 m wide, "42.3M LOWER (1), 31M UPPER (2)". Row 874 gives 4.90 m over the Iron Horse Trail. It also has Park, Belmont and Wellington.
- [Waterloo Trails and Pathways](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Trails_and_Pathways/FeatureServer/0), edited 15 June 2024, and the City of Waterloo bridge layer, where RS-45 on Lexington Road is a concrete arch culvert of 2004, 11.3 m by 30 m, without winter maintenance.
- OpenStreetMap, snapshot of 19 December 2026 and live tags. [Westmount tunnel, way 34106846](https://www.openstreetmap.org/way/34106846): 3 m wide, `tunnel:height=1.9 m`, `lit=limited`, concrete. [Graffiti Tunnel, way 26763850](https://www.openstreetmap.org/way/26763850). [Lexington Road, way 145657546](https://www.openstreetmap.org/way/145657546): `lit=no`, `winter_service=no`. [Balzer Creek Trail, way 957655927](https://www.openstreetmap.org/way/957655927).
- [Kitchener's 2026 aerial photographs](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), Waterloo's spring 2026 aerial, and the [Ontario lidar terrain](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer). They show the pipes, ramps and levels used below.

**Light, height and drainage**

- [Ontario Traffic Manual Book 18](https://altago.com/wp-content/uploads/cwug-OTM-Book-18-Oct-5-2021-Digital-final-1.pdf), June 2021, pages 227 to 232 and 257 to 258. It recommends 3.6 m of clearance, 2.7 m at least. It asks for daytime light in tunnels, 0.5 m to the walls and drains that stop pooling.
- [Fotios, Lighting Research and Technology 58, 2026](https://eprints.whiterose.ac.uk/id/eprint/239851/). Pedestrians feel no safer above a mean of 8.76 lx, and the least useful mean is 1.54 lx.
- [TxDOT Highway Illumination Manual](https://www.txdot.gov/manuals/trf/hwi/lighting_design_and_layout/illumination_levels-i1004163/pedestrian_areas-i1027243.html), undated, after ANSI/IES RP-8-14. It asks for about 43 lx in a pedestrian underpass at night. Local records say "limited" and "no".
- [Kitchener's flooding page](https://www.kitchener.ca/living-in-kitchener/kitchener-fire-department/emergency-planning/flooding/): one foot of water can push a car off the road and two feet can float one.

**Walls**

- [The Record, 30 October 2017](https://www.pressreader.com/canada/waterloo-region-record/20171030/281505046476740), read only as a search excerpt. Weber Street has sealed art panels from which paint can be cleaned.

**In this repository:** [road bridges](road-bridges.md), [culverts](culverts.md), [ION dedicated corridor](ion-dedicated-corridor.md), [navigation](navigation.md), [phone network](phone-network-and-numbers.md), [bike lanes](bike-lanes-and-cycle-tracks.md) and [night lights](night-light-rendering.md). `multi-use-trails` has no spec yet.

## Player experience

**Good.** The student jogs along the Henry Sturm Trail in the rain and the path dips between two concrete walls. Rain stops at the mouth. Footsteps ring. Every panel is thick with paint. Three people wait along one wall for the shower to pass. At eleven at night five small lamps show the whole length, and somebody walks past with groceries. A week later the middle lamp is dead. Steps sound in the black gap before anyone is seen, and most people take the street.

**Good.** After a cloudburst the dip on Park Street holds a brown pool. Cars creep through it. The sidewalk goes under next and walkers turn back. The pool shrinks once the rain ends.

**Bad.** The road above has a wall of earth below it. The tunnel is a black box, or as bright as a shop. Rain falls inside. The sound does not change at the mouth. Residents use a pitch-dark pipe at three in the morning as they do at noon, or nobody ever does. An icon says that the place is scary.

What the player can do:

- **Walk, run, jump, ride or drive through.**
- **Use it as a shortcut.** The line joins the walking network, so anything that asks `navigation` for a route on foot can use it. Today that is only a resident walking to a meeting arranged by message. Everyone else follows fixed paths until `daily-routine-planner` exists.
- **Wait out the rain.**
- **Break a lamp.** Only food can be thrown today, and it is too soft.
- **Hide in the dark.** The senses read the real light, so a broken lamp hides the player.
- **Wade, or drive into the pool.**
- **Paint or clean a wall.** This item names the panels. The painting action belongs to `graffiti-stickers-and-wear`.
- **Hear the space.**
- **Lose the phone signal** inside a tunnel.

There is no prompt, marker or message. The player never loses control.

## Behaviour and numbers

Lengths are in metres. x is east, z is south and y is height in game units. "Chosen" values have no source. "Inferred" means worked out from a source that does not state it.

### Passages

A **site** is one crossing. A **passage** is one walking line through a site. A **bay** is a stretch of passage under one unbroken roof. Each passage has a centre line, floor heights, clear width and height, two portals, a class, a finish, drains, a lamp circuit or none, and a source for every field.

IDs are `under/<source>`. The source is the city row number with `k` or the OSM way with `o`, such as `under/k7836`. Where a city row and an OSM way describe one line, keep the city row as the ID and the way as an alias. The three Westmount rows become one passage, `under/k88142`, with the other two as aliases.

| Class | Sites | Shape | Enclosure `e` |
|---|---:|---|---:|
| `tunnel` | 5 | closed on all sides | 1.00 |
| `trough` | 10 | a street or trail between two walls below a rail deck | 0.60 |
| `deck` | 17 | a street below a highway or road deck, with a slope or wall on each side | 0.35 |
| `trail` | 15 | a trail beside water below a short deck | 0.20 |

`e` scales the echo. The values are chosen by the open part of each cross-section.

### Passage shapes

`road-bridges` builds decks, piers, abutments and slopes. `culverts` builds barrels. This item builds two shells that neither does.

| Place | Length × width × clear height | Source and confidence |
|---|---|---|
| Graffiti Tunnel, k7836, under the Guelph Subdivision | 31.0 × 2.40 × 2.40 | Length and width from row 912, the upper barrel. The height is inferred from the width, as no record gives it. |
| Westmount tunnel, k88142, Henry Sturm Trail | 72.3 × 3.00 × 2.39 | Length from the city rows. A steel arch 5.05 × 3.33 of 1981. |
| Lexington Road, o145657546, Forwell Trail | 32.6 × 3.00 × 2.40 | Length from OSM. Height inferred from lidar: road at −7.45, less 1.25 of cover and 0.25 of slab, leaves −8.95 over a path at −11.35. |
| Balzer Creek Trail, k92873, under Homer Watson Boulevard | 29.5 × 3.00 × 3.00 | Length from OSM. No structure record exists. The frame is inferred from the aerial, and the height is Book 18's 2.7 m rounded up. |
| Park Street, both sidewalks | 7 × 1.80 × 3.45 | City record, posted at 3.4 m. |
| Belmont Avenue, both sidewalks | 6 × 1.80 × 4.80 | City record. |
| Wellington Street, one sidewalk | 17 × 1.80 × 4.29 | City record, on a 21° skew. |
| Iron Horse Trail, k54501 | 5 × 2.60 × 4.90 | City record, row 874. |

Every other passage takes its length and width from its row and its height from `clearanceAlong` of `road-bridges`, whose default is 5.0 m over a road and 3.0 m over a trail. A street sidewalk without a width is 1.80 m wide, chosen as a common city width.

**Graffiti Tunnel.** Lidar puts the top of the rail embankment about 4.6 m above the path. The creek runs beside it in the lower barrel of 42.3 m, which belongs to `culverts`. This item builds the upper one, which settles row 912. The floor runs from 28.30 at the northeast mouth to 28.76 at the southwest, a fall of 0.46 m or 1.5 percent, from lidar outside each mouth. The box is 13 precast units of 31.0 / 13 = 2.385 m with 0.25 m walls, both chosen for ordinary precast work. Each end has two wingwalls, and a concrete ramp with a railing on the creek side. The city records a steepest slope of 39 percent here, which is probably the bank. The ramps get at most 12 percent, chosen.

**Westmount tunnel.** Three steel arches lie side by side. The trail uses the southernmost and longest, city pipe 3026920. The barrel is 3.33 m high, but OSM gives a height of 1.9 m. This spec reads that as the headroom at the edge of the 3.0 m path. An arch of radius 2.525 m drops 2.525 − √(2.525² − 1.5²) = 0.494 m at 1.5 m from the middle. So the middle is 1.90 + 0.494 = 2.39 m clear and the concrete floor is 0.94 m above the bottom of the pipe. Lidar at both mouths supports this interpretation. A student 1.74 m tall walks upright anywhere on the path. The arch itself stops the body, about 1.57 m from the middle, so add no barrier line at the path's edge. A jump needs 2.05 m above the whole capsule (`headroom` in the player controller), so it works within 1.18 m of the middle and is refused beyond that.

**Lexington Road.** The trail sits on the north side of the arch on a bench and Forwell Creek takes the south side. This item adds the bench, 0.60 m above the bed with a 0.10 m kerb, both chosen. The barrel and the water are the culvert item's.

**Balzer Creek Trail.** This item builds a plain concrete frame, 4.0 m wide with the creek on a lower bed beside the path.

**ION tunnel.** Adopt the box of `ion-dedicated-corridor` by its ID. It is 50 m long, trespass ground, and has no recorded lamp or walking line. Its own echo of 18 ms, 1.1 s and 0.28 stays.

### Joining the network

Each passage becomes one navigation edge per bay and gap, with ID `under/<source>/<n>`, support level `under/<source>` and floor heights `y0` and `y1`. Search nodes are keyed by support, so two edges of 0.5 m, one at each portal, carry a `to` that joins `ground` to that level. It never joins the road above. Each covered edge has `shelter: true`, which `search` already reads for walkers who prefer shelter. Width is the clear width less 0.30 m on each side with a wall, the least gap Book 18 allows.

`registerNetwork` alone is not enough. When a trip starts or ends on an unloaded page, the search worker reads only packed pages and never sees a registered edge. So `tools/things/navigation/pack.mjs` must pack these edges too. Fixtures register theirs and keep both ends of every trip on loaded pages.

On the 22 bike rows, `bike-lanes-and-cycle-tracks` owns the lane. This item only gives it the roof, light and echo.

### Lamps

A lamp is a real object with a housing, a lens and a source in `night-light-rendering`.

| Kind | Where | Mounting | Axis intensity | Range | Spacing |
|---|---|---|---:|---:|---:|
| `bulkhead` | Graffiti Tunnel | on the ceiling, 2.30 above the path | 90 cd | 12 | 6.2 |
| `bulkhead`, sparse | Westmount | at the crown, 2.25 above the path | 90 cd | 12 | 12.05 |
| `wall` | troughs and decks beside a street | on the nearest wall or column, 3.60 up or 0.35 below the soffit if lower | 300 cd | 16 | about 10 |

All are spots aimed straight down with half angles of 55° and 85° and a colour of 3,000 K. The renderer already uses these for a lamp without a photometric file. The intensities are chosen so that a passage with every lamp working passes 8.76 lx on its darkest stretch. Westmount is the exception, because OSM calls it "limited". A `wall` lamp hangs 0.75 m beside the middle of a 1.80 m walk, and 2.06 m beside it at King Street North, where it is on a column.

A bay of length L has `max(1, round(L / spacing))` lamps at the middle of equal parts. The Graffiti Tunnel has five and Westmount six.

**Which passages have lamps.** 37 of 58. OSM tags the walk at Bridgeport Road and the streets at King Street North, Homer Watson, Krug, Fairway and Sportsworld as lit, Westmount as limited, and Lexington and the Walter Bean Trail under Highway 8 as unlit. Without a record, a sidewalk beside a street is lit, because its street is, and a trail is unlit, because two of the three trails with a record are. The Graffiti Tunnel has no record. Its lamps are chosen. Every inferred lamp is flagged.

**When they burn.** `bulkhead` lamps burn day and night, since Book 18 asks for daytime light in tunnels. `wall` lamps follow the automatic twilight gate.

**Failure.** One lamp in twenty is out at any time, chosen. For each lamp and each 14-day block of game time, draw one number from `random` in `src/geo.ts`, seeded by a hash of the lamp ID and the block number. Below 0.05 the lamp is out for that block. So it needs no save. Checks turn it off unless they name it. Fourteen days is chosen as a slow city repair.

**Breaking.** A lamp breaks at 20 J or more, the impact energy of the common IK10 rating for a vandal-resistant housing. A 0.4 kg stone at 10 m/s carries 20.0 J and breaks it. At 9.9 m/s it carries 19.6 J and leaves a mark. The lens cracks, the light stops on that tick, and at most 12 pieces fall. Read hits from the `impact` events of `physics-and-ragdoll`. A `paper` body, which is all thrown food today, only leaves a stain, since a cup of 0.35 kg thrown at a run would otherwise carry 39.9 J. Stones come with `throw-objects`. A broken lamp stays broken for 14 days unless `city-service-requests`, not built yet, sends someone sooner. This state is saved.

### How bright it is

Measure on the path, facing up, on a grid of 0.5 m along and five points across, with the renderer's own `resolve`. Add daylight as `10,000 × daylight × D`, where `daylight` is the environment's light on open ground outside, without lamps, from 0 to 1. 10,000 lx is chosen as an overcast midday. `D` is the culvert item's rule: the sum over open ends of `a / (a + 2π s²)`, at most 1, with `a` the clear area of the mouth and `s` the distance to it.

`E` is the lowest mean over any 10 m of the passage, or over the whole passage if it is shorter. Ten metres is chosen so that a small shadow does not count and one dead lamp does.

`r = clamp((E − 1.54) / (8.76 − 1.54), 0, 1)` turns it into comfort. Both limits are from Fotios.

These values come from running the shipped photometry function offline. Nothing was rendered, and no shadow was counted.

| Passage at night | Mean lx | `E` | `r` |
|---|---:|---:|---:|
| Graffiti Tunnel, five lamps | 10.40 | 9.84 | 1.00 |
| the same, an end lamp out | 8.41 | 4.41 | 0.40 |
| the same, the middle lamp out | 8.26 | 3.41 | 0.26 |
| the same, all out | 0 | 0 | 0 |
| Westmount, six lamps | 5.36 | 3.65 | 0.29 |
| Park Street sidewalk, one lamp | 18.81 | 18.81 | 1.00 |
| King Street North, one 21.65 m bay, two lamps | 9.70 | 9.84 | 1.00 |
| the same, one lamp out | 4.85 | 0.42 | 0 |
| Homer Watson, 64 m, six lamps | 13.20 | 12.86 | 1.00 |

At noon the middle 10 m of the unlit Graffiti Tunnel gets 84.7 lx and the same stretch of Westmount 23.7 lx, so nobody avoids either by day. When daylight falls to 0.05 the unlit Graffiti Tunnel has 4.24 lx and `r` = 0.37. At 0.02 it has 1.69 lx and `r` = 0.02. So dislike comes on during dusk.

### Who walks through

Each resident has a dislike of a passage, in seconds of extra walking they would accept to avoid it:

`U = 240 × (1 − r) × clamp(L / 30, 0.25, 2) × (1.5 − t) × c × k`

- `t` is the resident's nerve from 0 to 1, from `temper` in `personality-traits`. Without a record use 0.5.
- `L` is the covered length.
- `c` is 1 alone and 0.6 with company. A group decides together with the lowest `t` among them.
- `k` is 1, or up to 3 when another item has registered a concern, such as a recent robbery there.

The 240 s, the limits on length and the two factors are chosen. They make a dark 30 m tunnel worth a four-minute detour to an ordinary person. The most is 240 × 1 × 2 × 1.5 × 1 × 3 = 2,160 s. Do not use age, sex or appearance.

The choice: ask `navigation` for the best route. If it uses a passage with U above 0, ask again with that passage closed to this person. Let `Δ` be the extra seconds of the second route. Walk through if `U ≤ Δ`. Otherwise go around. If there is no other way, walk through. This item never cancels a trip.

`prohibit(actor, id)` closes one edge to one actor name, and on a live trip it plans again at once. So ask the second quote under its own name, `<person>#around`, with every covered edge of the passage prohibited, and release those when it answers. For somebody who goes around, prohibit the same edges under their real name before `plan` and hold them until the trip ends, or a later new plan would lead back inside.

A route may cross more than one passage. Test the two with the highest U, highest first, so one trip needs at most three searches. `quote` has no time limit and starts a worker each time. If the second has not answered in 2 s, abort it and use the first route. Both limits are chosen.

Take a tunnel route of 100 m, 75.2 s at 1.33 m/s, and a street route of 325 m, 244.4 s. Then Δ = 169.2 s.

| Graffiti Tunnel at night | t = 0.2 | t = 0.5 | t = 0.9 | Share through, if `t` is spread evenly |
|---|---:|---:|---:|---:|
| five lamps | 0 s, through | 0 s, through | 0 s, through | 100% |
| an end lamp out | 194.5 s, around | 149.6 s, through | 89.8 s, through | 63% |
| the middle lamp out | 238.7 s, around | 183.6 s, around | 110.2 s, through | 42% |
| all out | 322.4 s, around | 248.0 s, around | 148.8 s, through | 18% |

The share is `1 − clamp(1.5 − Δ / (240 × (1 − r) × 31/30), 0, 1)`.

**When the light changes on the way.** A person more than 10 m from the mouth compares the new U with the Δ already found. If U is now higher, prohibit the edges under their name. `navigation` plans again from the spot where they stand, so they turn round there. A person inside, or within 10 m, keeps going. Someone with no other way never turns.

**How it looks.** A person who goes in with U above 120 s walks at 1.2 times their pace, 1.60 m/s instead of 1.33. The 120 s and the factor are chosen. An edge's `limit` can only slow a walker, so set the trip's `request.profile.pace` while the current section is ours, and restore it after.

Police, searchers, city workers and cyclists with a lamp ignore U. `navigation` already cancels the trip of anyone who flees. The player is never steered.

### Shelter

Rain drifts in at the mouth. The game cuts every drop at the roof edge, straight down, so draw the wet floor here. The strip is `clear height × wind / 8` metres deep, where the wind is the part blowing into that mouth in m/s and 8 m/s is chosen as the fall speed of a large drop. It is 1.5 m at 5 m/s with 2.4 m of height. Limit it to half the bay.

Offer standing places along one wall, 1.2 m apart, from the wet strip inward, at most eight a passage. Each takes 0.60 m of width, so a 2.40 m tunnel keeps 1.80 m clear. A passage narrower than 1.80 m offers none. Under a deck, return the `shelterSpots` of `road-bridges` instead.

`weather-reactions` will decide who shelters. It does not exist, and nobody seeks shelter today. Until it does, use this rule, whose numbers are chosen for a short shower. Move the person with `nav.plan` and `nav.guide`, and never one who already has a guided trip. A resident on foot, outdoors, within 60 m of a free place, stops there when rain passes 2.0 mm/h. They leave when it has stayed under 0.5 mm/h for 60 s, or after 600 s. The game's ordinary rain is 3.68 mm/h. They take a place only if their U there is 120 s or less.

### Echo

Register one sound profile per bay, starting 0.5 m inside each mouth.

- Delay is `clamp(2 × clear height / 343, 0.001, 0.1)` s.
- Decay is `clamp((0.4 + L / 40) × e, 0.05, 2.5)` s.
- The wet share is `0.35 × e`.

With `e` = 1 this is the culvert item's rule. The factor `e` is chosen: an open side returns no sound.

| Bay | Delay | Decay | Wet |
|---|---:|---:|---:|
| Graffiti Tunnel, 31 m | 0.0140 | 1.175 | 0.350 |
| Westmount, 72.3 m | 0.0139 | 2.208 | 0.350 |
| Lexington, 32.6 m | 0.0140 | 1.215 | 0.350 |
| Balzer Creek, 29.5 m | 0.0175 | 1.138 | 0.350 |
| Park Street, 7 m | 0.0201 | 0.345 | 0.210 |
| King Street North, one bay | 0.0292 | 0.329 | 0.123 |

At Westmount and Lexington use priority 1, so this profile wins over the culvert's. The raised floor changes the height there. A repeated key throws. Everywhere else the priority is 0. A drip falls from each joint that `runoff-and-drips` marks. Until that item exists, a wet tunnel plays one drip every 4 to 9 s from a joint drawn from the seed, during rain and for one hour after, all chosen.

### Water

Each passage or street dip has one low point, a grate or french drain there, a catchment and a drain rate. Kitchener's storm layer shows two drains at King Street West and four at Weber Street West, and the Iron Horse underpass has a french drain. Every other street gets two and every other trail one.

`inflow = 0.9 × area × rain / 3,600,000` m³/s, with area in m² and rain in mm/h. The 0.9 is chosen for paving. The street catchment is 2,500 m², a trail's is 200 m², one street drain takes 0.020 m³/s and one trail drain 0.005, all chosen. Leaves cut that by half from 15 October to 30 November.

Add `(inflow − drains) × time` to the volume V and never go below 0. A dip has two sides of slope s and a width W, so its depth is `d = √(V × s / W)`.

For Park Street, W = 14 m and s = 0.05, chosen as an ordinary underpass grade. Two clean drains keep up with 64 mm/h, two half-blocked ones with 32. The game's ordinary rain brings 0.0023 m³/s and leaves only a wet road. A cloudburst of 100 mm/h brings 0.0625.

| After 600 s at 100 mm/h | Clean | Half blocked |
|---|---:|---:|
| Net flow | 0.0225 m³/s | 0.0425 m³/s |
| Volume | 13.5 m³ | 25.5 m³ |
| Depth at the low point | 0.220 m | 0.302 m |
| Sidewalk closes, at 0.20 | 497.8 s | 263.5 s |
| Road closes, at 0.30 | not reached | 592.9 s |

The sidewalk sits 0.15 m above the road. Residents stop using it when 0.05 m of water covers it, chosen as the height of a shoe, so at d = 0.20. They return at 0.15. Cars slow to 20 km/h from 0.05 and stop using the road at 0.30, after Kitchener's one foot. They return at 0.20. The gaps are chosen so that nobody flickers between the two. The player can always go in. `vehicles-in-water` decides what the car does.

The city lists the walks at Weber Street West and King Street West as raised multi-use paths. They are 0.90 m above the road, chosen because they have a railing, so they stay open in every case above.

Creek water that rises into a trail crossing belongs to `seasonal-water-levels`. This item gives it the floor heights and closes the edge on its order.

### Walls

Each wall is divided into panels at most 2.4 m long, with a stable ID, its own flat coordinates and a finish.

| Finish | Where | Look |
|---|---|---|
| `precast` | Graffiti Tunnel | joints every 2.385 m, a lifting mark in each unit |
| `steel` | Westmount | ribbed plate, bolts in rows, rust below 0.5 m, silt 0.02 m deep over the first 4 m at each mouth |
| `cast` | Lexington, Balzer Creek, most walls | board marks, a joint every 6 m, run-off stains |
| `art` | Weber Street West | sealed painted panels on both long walls |
| `slope` | decks with a paved slope | concrete slabs, weeds in the joints |

These dimensions are chosen.

**Paint.** In the Graffiti Tunnel, 24 of 26 panels carry paint, chosen because the tunnel is named for it. In other tunnels and troughs one panel in four does, and one in four of those shows a flat grey patch where paint was covered. Other crossings have one in eight. Copy no real tag or name. The `art` panels are cleaned within 7 days, chosen because of their sealer.

## States and edge cases

- **Bridge or culvert not built.** The passage keeps its record with the state `waiting for structure`, joins no network and draws nothing. The two shells of this item do not wait.
- **Map area not shipped.** The state is `waiting for ground`.
- **Model fails or arrives late.** Draw a plain shell from the record, with the same floor, walls and roof, at once. After 45 active seconds, as in world streaming, report `failed` and keep the plain one.
- **Our setup fails.** Catch it, log it and remove what was added. An uncaught throw stops every feature and the map.
- **A feature we need is missing.** This cannot happen alone. A missing ID in `requires` stops everything at the start. If one of them throws in `update` later, the host releases it and then us, so our cleanup must leave nothing behind. Only `night-light-rendering` differs: without a renderer it offers no service and `ctx.get` throws. Catch that, draw the lamps dark and count them as out. A stopped personality service gives no `temper`, so `t` is 0.5.
- **All lamps broken.** The same rule as failed lamps.
- **A lamp breaks above somebody.** They finish. Pieces do no harm.
- **Somebody's trip starts inside.** They walk to the nearer mouth on their route. No choice is made.
- **Both ways need a passage.** The second search keeps both out. If nothing is left, take the first route.
- **A trip under way.** `prohibit` makes `navigation` plan it again from where the person stands. So use it during a trip only for the turn-off rule. A second `prohibit` of the same edge and actor throws.
- **A crowd.** A passage never refuses people. Passing in a narrow line is `navigation`'s job.
- **Two levels at one point.** Height, roof, water, sight and drops must use the body's own height.
- **Portals.** At the exact edge of the roof the point is outside. The echo starts 0.5 m further in and the phone signal ends 3 m further in.
- **A vehicle that is too tall.** `road-bridges` stops it and reports `bridgeStruck`. The lamps on that face take the energy too.
- **A car in a trail tunnel.** A 1.8 m wide sedan fits the 2.40 m box. It may enter and leave. No driver of the traffic system does it.
- **Rain, snow and ice.** No drops or snow inside the wet strip's line. Lexington and Westmount have no winter care, so snow lies up to the mouth.
- **Long time jumps.** Water adds up in steps of at most 60 s over a jump of up to 24 hours, and beyond that starts empty, chosen because every pool here empties in under an hour. Lamp blocks come from the date.
- **Save.** Store broken lamps with their time, water volumes above 0.1 m³ and cleaned or painted panels, with `version: 1` and an `accepts` check in `thing.ts`. On a bad entry drop that entry and keep the rest. Fixture lamps never enter the player's save.
- **Restart and page change.** Release edges, prohibitions, lights, profiles, bodies and both plain-module hooks.
- **Records that disagree.** Keep each claim, rank city structure row, city path row, OSM, inferred, and flag the field.

## Interfaces

Put code in `src/things/underpasses-and-tunnels/`, tools and Blender scripts in `tools/things/underpasses-and-tunnels/` and exports in `public/assets/things/underpasses-and-tunnels/`. `thing.ts` requires `placement-data`, `physics-and-ragdoll`, `navigation`, `perception`, `environment-state`, `night-light-rendering`, `audio-system`, `material-library`, `level-of-detail`, `personality-traits`, `phone-network-and-numbers`, `save-state`, `world-streaming` and `performance-budget`. All exist today. `road-bridges`, `culverts`, `ion-dedicated-corridor` and `multi-use-trails` are only plans, and an unbuilt ID in `requires` stops everything. Add each to the list in the change that ships it, and read it through one small adapter until then.

`navigation`, `physics`, `perception`, `environment-state`, the phone and the messages must ask this item questions, but this item requires them, and a circle in `requires` stops everything. So they read two plain modules, empty until filled:

- `src/levels.ts` has `registerLevel(owner, prefix, heightAt, roofAt, wetAt)`. `road-bridges` and `culverts` need the same, so whichever ships first adds it.
- `src/underpasses.ts` holds `passageAt` and `route`. Our setup fills it and our cleanup empties it. While empty, callers behave as today.

### What it provides

The service is `Underpasses`.

- `passages(bounds)` gives sorted IDs. `passage(id)` gives the full record, its sources and state. `passageAt(p)` gives the passage, bay, station and distance to the nearer mouth, or null.
- `light(id)` gives mean lux, `E` and `r`, and the revision of the lamps used. `lamps(id)` gives each lamp and its state: on, off, out or broken.
- `strikeLamp(id, joules, revision)`, `repairLamp(id, revision)`.
- `dislike(person, id, company)` gives U.
- `route(request, company)` returns the chosen itinerary, whether it went through or around, `Δ`, and a `release` to call when the trip ends. The caller still calls `plan`.
- `concern(owner, id, factor, until)` sets `k` from 1 to 3 and returns a release function. The highest one counts.
- `shelter(id)` gives free standing places. `claim(place, person)` returns a release function.
- `water(id)` gives volume, depth, wet length and whether walk and road are open. `clearDrain(id, share)` sets the blocked share. `closeFor(owner, id)` closes an edge and returns a release function.
- `panels(id)` gives corners, normal, size, finish and present mark. `paint(panel, owner, revision, texture)` and `clean(panel, owner)` change it.
- Events are `ready`, `changed`, `entered`, `left`, `lampChanged`, `flooded`, `drained`, `painted` and `failed`. Send them after the change from a copied list and catch each listener's error. Calls are synchronous, so a listener must queue slow work.

Return frozen copies. Throw on unknown IDs, kinds, old revisions and numbers that are not finite, and change nothing.

### What it uses, and who decides

- **`road-bridges`** decides the deck, headroom, columns and slope. Use `underAt`, `clearanceAlong`, `shelterSpots` and its wall faces.
- **`culverts`** decides the barrels at Westmount and Lexington, including water. Use `claimEnd` for the trail mouth only. Its panels stay under its IDs, and `panels` here forwards them. Record there that the upper barrel of row 912 comes here.
- **`ion-dedicated-corridor`** decides its box. Read its planned `ionTunnel()`. **`multi-use-trails`** will decide the trail outside the portals. Until then the fixture draws 20 m of plain path at each mouth.
- **`navigation`**: `registerNetwork`, `quote`, `plan`, `guide`, `prohibit` and `change`. Two things must change. `clear` tests every outdoor edge against `plan.floor`, water and roof at ground level, and `project` accepts only ground and rooms. Both must ask `src/levels.ts` first. `registerNetwork` throws for an owner it already has, so register once per page as `underpasses-and-tunnels/<page>`. Close and reopen edges with `change`, whose revision must rise.
- **`physics-and-ragdoll`** and `src/physics.ts`: walls as outdoor lines with a base and a top, since sight, camera and `blocked` read only those, and floor and roof as one static body per shell. Leave `world` out of the body's `accepts`. `registerBody` refuses a body that overlaps another by more than 20 mm, so leave the ground triangles out of the mouth in `world.ts`. `Physics.height`, `roof` and `wet` ask the level first.
- **`perception`**: `underground` in `scene.ts` treats every line below the ground as blocked. Ask the lower-level hook first. Walls and roof count as `wall`.
- **`environment-state`**: add the shells to the roof groups, so points inside read `covered`. That halves daylight today and stops rain. Return `D` from `site()` as a new optional value, and use it in `at` in place of the half, on daylight only, as the culvert spec plans. Lamps are merged there already. Until the level is known, `perception` finds every lamp below the bank buried and gives 0.
- **`night-light-rendering`**: one owner handle, `register('underpasses-and-tunnels')`, with `replace` and `patch`.
- **`audio-system`**: `profile` for each bay and `surface` for the shell.
- **`phone-network-and-numbers`**: its `signal` gives 0 bars to a place with `tunnel: true`, but 4 to anyone `'outside'` before it reads a registered volume. So `registerCoverage` alone does nothing outdoors. Where `position()` in its `thing.ts` returns `'outside'`, first ask `passageAt` and return a full place with `tunnel: true` in the four walking tunnels, 3 m or more from each mouth. A trough or deck keeps its bars. The 3 m is chosen so that a person sheltering at the mouth can still call.
- **`material-library`**: `bind`, with registered finishes `underpass-precast` and `underpass-cast`. **`level-of-detail`**: `registerPart` per shell end, shell middle and lamp group, each with a `proof` for every lower level. **`performance-budget`**: `registerCost`.
- **`personality-traits`**: `temper` decides nerve.

Who moves whom: `navigation` moves people. This item picks the route before a trip and starts one only for shelter. `weather-reactions` overrides the shelter rule when it ships. `seasonal-water-levels` and `puddles-and-pooling` take over the water, using our low points, drains and catchments. `street-lights` and `pedestrian-scale-lights` never place a lamp inside a portal.

### Existing code to change

- New `src/levels.ts` and `src/underpasses.ts`.
- `src/things/navigation/index.ts`, `src/physics.ts`, `src/things/player-controller/sweep.ts` (`fence` asks `wet`), `src/things/physics-and-ragdoll/world.ts`, `src/things/perception/scene.ts`, `src/response.ts` (officers compare heights with `Plan.floor`), and `service.ts` and `geometry.ts` of `src/things/environment-state/`: the lower level and `D`.
- `src/things/phone-network-and-numbers/thing.ts`: `position()`, as above.
- `src/things/messaging-backend/travel.ts` calls `nav.quote` in `prepare`, and later `nav.plan` and `nav.guide` in `depart`. Ask `route` in `prepare`, so the promised time is that of the chosen way, and release it in `release`. Leave `src/things/offscreen-city-simulation/index.ts` alone. It quotes for vehicles and crews.
- `src/main.ts`: add the shell group to the roof map and expose `walk.underpassQA`.
- `tools/things/world-streaming/pack.mjs` packs the passage records, and `tools/things/navigation/pack.mjs` their edges. `tools/things/performance-budget/cases.mjs` gets our two views.
- `tools/things/navigation/navigation.test.mjs` and `rooms.test.mjs`, `tools/things/perception/perception.test.mjs`, `tests/environment-state.test.mjs`, `tests/environment.test.mjs`, `tests/night-light-rendering.test.mjs`, `tests/audio-system.test.mjs`, `tests/travel.test.mjs`, `src/things/messaging-backend/messaging.test.mjs`, and the tests beside `player-controller` and `physics-and-ragdoll` must pass unchanged, since nobody is on a lower level in them.

### What others take from it

None of these exists yet.

- `hobby-urban-exploration` and `quest-urban-legend` read `passages`, `light` and `entered`.
- `crime-street-robbery` reads `light` and sets `concern`. `police-response` reads the two mouths.
- `graffiti-stickers-and-wear` and `crime-graffiti` read `panels`. `poster-surfaces-and-flyers` may use the `cast` walls.
- `people-experiencing-homelessness` and `homelessness-and-outreach` read `shelter`. `truck-route-and-load-signs` takes recorded heights only.
- `daily-routine-planner` will call `route`. `handheld-light` counts in the senses, but not in `r`.
- `landmark-acoustic-profiles`, `surface-footstep-foley`, `icicles`, `urban-birds` and `city-service-requests` read bays, floor finish, joints, ledges and lamp states.

## Coverage

47 sites and 59 records: 58 walking lines and the ION box. 52 Kitchener rows give 50 lines, since three are Westmount. OSM adds four in Waterloo, three elsewhere, and the Grand Valley Trail at Fairway Road North. 50 + 4 + 3 + 1 = 58. Three sites are in Waterloo. 41 sites have a walking line. Trussler, Huron, Victoria North, King East at Highway 8, the service road at Highway 401 and the ION tunnel do not.

Each place below is the site's centre as (x, z).

| Class | Sites |
|---|---|
| `tunnel` | Graffiti Tunnel (−432, 3669); Westmount (2074, 3713); Lexington (1909, −1723), Waterloo; Balzer Creek (6071, 6096); ION (5553, 4438) |
| `trough` | Westmount Road West (1543, 2684); Belmont (2200, 2384); Iron Horse Trail (2273, 2350); Park (3047, 2281); King West (3404, 1841); Weber West (3858, 1623); Wellington (4927, 893); Manitou (7268, 5823); Victoria North (9262, −799); Sportsworld at the railway (12324, 6301) |
| `deck` | Trussler (−501, 6759); King North (1085, −2577), Waterloo; Westmount Road East (3174, 5195); Bridgeport (3907, −459), Waterloo; Homer Watson (4662, 4683); Ottawa (4912, 4604); Guelph (5537, 177); Courtland (5822, 4382); Krug (5974, 1768); Eckert (6820, 3988); Weber East (6918, 3573); Huron (7125, 7913); Fairway South (8774, 4935); King East at Highway 8 (11089, 6130); Sportsworld at Highway 8 (12157, 6612); service road at Highway 401 (12518, 8065); King East at Highway 401 (13189, 7572) |
| `trail` | Ira Needles (−1099, 4168); Fischer-Hallman (893, 3531); Bridge East (4937, −1279); Strasburg (6112, 9643); Block Line (6333, 5430); Manitou (7500, 6167); Bleams (7649, 6309); Homer Watson at Schneider Creek (8610, 7989); Homer Watson, two trails (9663, 8891); Highway 8 at the Grand River (10200, 5557); Victoria North at the Grand River (9614, −1032); the railway at the Grand River (9638, −914); King East at the Grand River (10621, 5264) and (10674, 5398); Fairway North (11795, 2548) |

The Ira Needles path and the footway at King East and Highway 401 are informal in OSM. Draw both as worn ground.

37 lines are lit, with about 133 lamps: 11 in the two tunnels and about 122 beside streets. 21 are unlit.

Variants: two lamp housings with four states, five finishes, eight painted pictures, two grates and a french drain, and three portal kits. Vary them by ID, so a reload changes nothing.

**The tunnels mapped in Waterloo that belong to others.** OSM has pedestrian tunnels on campus at (94, −57) for Engineering 2, (−5, 200) between EV1 and Hagey Hall, (111, 2), (−113, −231) and (−86, 30). They go to `engineering-science-tunnels-bridges` and `south-campus-tunnels`. The one at Keats Way, (23, 826), is inside an apartment garage and goes to that building.

## Art direction

Each place is a dark mouth with daylight at the far end. All four walking tunnels are straight, so the far mouth shows from the near one. The ceiling is darker than the floor.

Build every part from Blender scripts and export GLB. Concrete edges have 25 mm chamfers. Precast joints are 10 to 20 mm wide. The bulkhead lamp is a cast oval 0.26 × 0.16 × 0.08 m with a cage. The wall lamp is a 0.30 × 0.22 × 0.12 m box with a bird spike strip. Dead lamps have a dark lens, and broken ones a jagged edge. These sizes are chosen.

**Colours,** chosen to match the culvert item: old concrete sRGB (148, 143, 132), wet concrete (84, 82, 74), slime (42, 48, 34), rust (112, 70, 44) and grey cover paint (134, 136, 135).

**Wear needs a cause.** Dark fans hang below joints. A tide line runs around a dip at 0.05 and 0.20 m. Salt splash reaches 0.8 m beside a street. Handlebar scrapes run along narrow walls at 1.0 m. Leaves collect at grates. Soot sits only below rail decks. Paint is thick at arm height and thin above 2.1 m.

**Text.** None on walls. Clearance signs belong to `truck-route-and-load-signs`.

**Distance.** Full shape to 25 m. From 25 to 100 m a flat shell with normal maps, lamps as boxes and the real opening depth. From 100 to 410 m a dark mouth with its wall and the lit lens dots.

| Part, chosen | Full | Middle | Far |
|---|---:|---:|---:|
| Shell or wall finish | 2,100 | 600 | 100 |
| Two ends with ramps and rails | 3,600 | 900 | 150 |
| Lamps, 5 | 1,200 | 300 | 40 |
| Drains, silt and litter | 1,100 | 200 | 10 |
| Triangles for a site | 8,000 | 2,000 | 300 |
| Colour draws for a site | 5 | 3 | 1 |
| Shadow draws for a site | 2 | 1 | 0 |

At most three sites lie within 410 m of any one: the three around Victoria Street North. So the worst case is 3 × 8,000 = 24,000 triangles, 15 colour and 6 shadow draws, all at full detail. The most lamps together are 12 + 10 = 22, at Homer Watson and Ottawa.

Textures: one picture sheet of 2,048 × 1,024 and one stain mask of 1,024 × 1,024. In BC7 or ASTC 4 × 4 with mipmaps they take 2.67 + 1.33 = 4.0 MiB. Geometry gets 2 MiB, so the limit is 6 MiB, chosen. Concrete and steel come from the material library.

**Side by side.** Render the mouth beside the approved compact sedan of the [art reference set](art-reference-set.md), as in check 2.

## Milestones

```json
[
  {
    "title": "Walk through the Graffiti Tunnel by day and by night",
    "goal": "Build the 31 m precast tunnel in an isolated scene, complete with ramps, walls, paint, five working lamps, collision on its own level, camera, echo, drain and distance models, with the shared level module, the records and the service behind it."
  },
  {
    "title": "Let the lamps decide who uses it after dark, and let rain bring people in",
    "goal": "Add lamp failure, breaking and repair, the measured light, each resident's choice between the tunnel and the street, the turn-off when the light changes, hurried walking and shelter, and connect them to the trips people make to meetings."
  },
  {
    "title": "Finish the other tunnels and their silence on the phone",
    "goal": "Build the raised floor, lamps, silt and echo at Westmount, the bench at Lexington and the frame at Balzer Creek, adopt the ION box without a second one, and end the phone signal inside the four walking tunnels."
  },
  {
    "title": "Build the ten rail underpasses with walls, drains and water",
    "goal": "Finish the ten walled underpasses with lamps, wall finishes and art panels, and make their dips fill, close and drain by the stated numbers."
  },
  {
    "title": "Finish both cities",
    "goal": "Complete the remaining 32 sites, load all 47 sites and 59 records with their sources, pass the densest views and the frame budget, and serve every item that reads this one."
  }
]
```

## Acceptance checks

### Shared setup

No check has been run. Milestone 1 delivers `node tools/things/underpasses-and-tunnels/check.mjs --through N --out DIR`, and later milestones extend it. It uses the capture harness on Ralph, the Apple silicon Mac mini, in headless Chrome with Metal at 960 × 540 pixels and scale 1. Unless a check says otherwise, `seed` is 713, `sky` is Clear, "day" is `when` 2026-10-06T13:00:00-04:00 and "night" is 2026-10-06T23:00:00-04:00.

`registerCapture('underpasses-and-tunnels')` prepares one fixture at a time. Its origin is game (320, 300), in Lot C. The bridge plan's (−21.24, 30.51) lies inside Dana Porter Library, where rooms answer for the light and the senses. At Lot C the map has no building within 254 m or tree within 51 m. The fixture hides the live world, replaces ground, roof and water there, keeps every route on loaded pages, and puts all back on `dispose`. The harness places the player on `Plan.floor`, so `ready` moves them to the given feet. If `road-bridges` or `culverts` has not shipped, the fixture uses a plain stand-in of the recorded size and says so in its report. Fixtures lay each path level. Fixture coordinates are (X, Y, Z): Z runs along the passage, X across it and Y is 0 on the path. The passage's middle is at Z = 0. Yaw 0 looks toward −Z. As in the harness, a positive pitch looks down. `walk.underpassQA`, new in Milestone 1, offers `lamp`, `people` (with a given nerve, since the trait tables cannot give an exact one), `rain`, `light` (daylight only, because an environment pin of `light` also overrides the lamps), `level`, `strike`, `load` and `mode`. Wind is a `fixtures` pin of `environment-state`. The player starts from rest, walks at 1.93 m/s and runs at 5.8, with a lag of 1/12 s. Player views use the normal chase camera at pitch 0.22: field 55°, eye 4.733 m behind and 2.438 m above the feet until a roof lowers it. Wide views use the harness camera with a field of 56°.

1. **Milestone 1, the player's view.** Graffiti Tunnel, day. Feet at (0, 0, 27.5), yaw 0, pitch 0.22, eye at (0, 2.438, 32.233). The mouth is 2.40 × 2.40 m, two wingwalls and a railing lead to it, and daylight shows at the far end. The embankment is unbroken above. No earth, grass or sky shows through a wall. At night from the same pose five separate lamp pools are visible in the tunnel.
2. **Milestone 1, wide view.** Day, eye (18, 9, 34), yaw 0.772, pitch 0.283, looking at (0, 1.5, 15.5). The ramp, wings, mouth and the bank top at Y 4.6 are one shape, with no gap where they meet. Render the approved sedan at (5.5, 0, 22) in the same frame.
3. **Milestone 1, running through.** Day, from check 1's pose hold W and Shift for 9 s. The player passes the mouth at Z = 15.5 after 12 / 5.8 + 0.083 = 2.15 s and leaves at Z = −15.5 after 43 / 5.8 + 0.083 = 7.50 s, each within 0.10 s. Walking takes 6.30 and 22.36 s. The feet stay within 0.03 m of the floor. The camera stays at least 0.2 m below the 2.40 m ceiling and never leaves the box. Press jump at Z = 0: the feet rise at most 2.40 − 1.74 = 0.66 m and the head does not pass the ceiling.
4. **Milestone 1, light.** Night. Read `light`. The mean is 10.40 lx and `E` is 9.84, each within 5 percent. Read the renderer at Y 0, Z 0 on the bank above, at Y 4.6: it is 0 lx, because every lamp hangs below it and points down. Read QA `light` at noon in the middle: `D` is 0.0076 within 0.0005.
5. **Milestone 1, echo and rain.** Move the player along X = 0, whose ear is 1.6 m above the feet. At Z = 15.2 the outdoor response is active. At Z = 14.9 the delay is 0.0140, the decay 1.175 and the wet share 0.35, each within 0.001. With sky Rain and `windSouth` −5, which blows in from +Z, the floor is wet to Z = 15.5 − 2.4 × 5 / 8 = 14.0 within 0.25 m and dry at Z = 0. No drop falls inside Z = 15.2, since the rain cover has pixels of 0.21 m.
6. **Milestone 1, edge case: two levels and failure.** Put a walker on the bank at (0, 4.6, 5) and one inside at (0, 0, 5). Walk both 10 m toward −Z. Neither changes level. Push the one inside against each wall for 3 s: it stops 0.89 to 0.95 m from the middle, the 1.20 m half width less its radius. Now hold back the model. The plain shell carries both at once, and `failed` comes at 45.0 active seconds and not at 44.9. Restart the feature twice through QA. Counts of edges, lights, profiles and bodies return to their first values.
7. **Milestone 1, distance and cost.** From the poses of checks 1 and 2, day and night, compare automatic with full detail. No pixel differs by more than 2 of 255 in any channel. The site draws at most 8,000 triangles in 5 colour and 2 shadow draws. The median added time at check 1's pose is at most 0.4 ms, chosen as 2 percent of a 20 ms frame. No time has been measured. `performance-budget` knows only its own two scenes, so first add this view to its `cases.mjs`, run `calibrate --baseline` on the build before ours, and then `check --build`. The harness replaces the clock and cannot time anything.
8. **Milestone 2, three people choose.** Night. The fixture joins the tunnel route of 100 m to a street route of 325 m, so Δ is 225 / 1.33 = 169.2 s. Three people with nerve 0.2, 0.5 and 0.9 each ask `route` alone, then walk by `plan` and `guide`. With five lamps, lamp 1 out, lamp 3 out and all out, U and the choices match the table under Who walks through, U within 5 percent. At noon with all out everybody goes through. View it from feet (1.0, 0, 27.5), yaw 0, with the lit and unlit frames side by side.
9. **Milestone 2, a thousand people.** Same scene. Search the two routes once, then apply the choice to 1,000 nerves of (n + 0.5) / 1000. These are decisions and not bodies: every `quote` starts a worker. The shares through are 1.000, 0.631, 0.421 and 0.182 for five lamps, the end lamp out, the middle out and all out, each within 0.04. With company, all out, `c` is 0.6 and the share is 1 − (1.5 − 169.2 / 148.8) = 0.637. A second run gives the same people. Send 20 of them through the real `route`, one after another, with the same answers. Remove the street route: all go through and no trip is cancelled.
10. **Milestone 2, dusk.** All lamps out. Set daylight with QA `light` to 0.05: `E` is 4.24, and a person of nerve 0.5 has U = 155 s and goes through. At 0.02: `E` is 1.69, U is 243 s and they go around.
11. **Milestone 2, edge case: breaking a lamp.** Night. Strike lamp 3 with 19.6 J: it stays on with a mark. Strike it with 20.0 J: it is dark on that tick, `lampChanged` arrives once and at most 12 pieces fall. A person of nerve 0.5 who is 30 m from the mouth turns round there and takes the street. One who is 8 m from it, and one inside, go on at 1.33 × 1.2 = 1.60 m/s, since U is 183.6. For the save, `check.mjs` opens its own browser, because the harness opens a new one for each case. Save, reload, prepare the fixture again and advance 14 days: it is broken, then working.
12. **Milestone 2, hiding.** Night, with `perception.probe` in the live scene. An observer stands with the eye at (0, 1.58, 15.5), looking at a moving point at (0, 1.2, 3.1), 12.4 m away. With five lamps the light there is 0.395 and movement shows to 4 + 36 × 0.395 = 18.2 m, so it is seen. With lamp 3 out the light is 0.198 and the limit 11.1 m, so it is not.
13. **Milestone 2, wide view of a shower.** Day, eye (18, 9, 34) as in check 2, sky Rain at 3.68 mm/h. Ten fixture walkers start 40 m from the mouth on guided trips. Eight take the eight places, 1.2 m apart along one wall, and two walk on. At least 1.80 m stays clear and a jogger passes them all. End the rain: they leave after 60 s and not before. Keep it raining: they leave at 600 s. At night with all lamps out, the walkers with nerve 0.5 take no place, because their U of 248 s is above 120.
14. **Milestone 3, Westmount from the path.** Day and night. Mouths at Z = ±36.15. Feet at (0, 0, 48.15), yaw 0. The steel arch, raised floor, silt and far daylight are visible. Run: the player enters at 2.15 s and leaves at 84.3 / 5.8 + 0.083 = 14.62 s, within 0.10 s. The clear height is 2.39 m at X = 0 and 1.90 m at X = ±1.5, within 0.02. A jump works at X = 0 and is refused at X = 1.4, where 1.97 m is clear. `E` is 3.65 lx within 5 percent. For nerve 0.2, 0.5 and 0.9, U is 442, 340 and 204 s.
15. **Milestone 3, wide view of three pipes.** Day, eye (22, 12, 60), yaw 0.745, pitch 0.327, looking at (0, 1, 36.15). Three sloped steel mouths sit in one concrete collar. Creek water leaves two, and the trail enters the third. There is one shell in the list of bodies, from `culverts` or its stand-in.
16. **Milestone 3, Lexington and Balzer Creek.** From 12 m outside each mouth, day, then night. Lexington has the trail on a bench on the north side, creek to the south and no lamp. At night its `E` is 0. Its decay is 1.215 and Balzer Creek's 1.138, within 0.001. A walker pushed toward Lexington's creek for 3 s steps down the kerb into the shallow side and can climb back.
17. **Milestone 3, edge case: phone and ION.** Day. At Westmount the phone has 4 bars at Z = 33.4 and none at Z = 33.0, since the silence starts at 36.15 − 3 = 33.15. An unfinished call follows the phone item's own rule. The ION box appears once in the world and once in our list, with no lamp and no walking edge, and its echo is still 0.018, 1.1 and 0.28.
18. **Milestone 4, Park Street from the sidewalk.** Feet (6.1, 0.15, 15.5), yaw 0, day and night. Two walls stand 14 m apart and the soffit is 3.45 m above the road within 0.02. One lamp lights each sidewalk, `E` is 18.8 lx within 5 percent, and U is 0. The echo is 0.0201, 0.345 and 0.21.
19. **Milestone 4, wide view of a flood.** Park Street, day, eye (26, 14, 34), yaw 0.706, pitch 0.336, looking at (0, 0, 3.5). Pin `rateMmH` at 100 with half-blocked drains. The sidewalk closes at 263.5 s and the road at 592.9 s, each within 2 s. At 600 s stop the rain. The depth is 0.302 m within 0.005 and the pool is 2 × 0.302 / 0.05 = 12.1 m long. The road opens (25.5 − 11.2) / 0.020 = 715 s later, the sidewalk 960 s later, and the pool is gone at 1,275 s. Residents and cars turn back only while it is closed.
20. **Milestone 4, edge case: clean drains and ordinary rain.** With clean drains and the same storm the depth at 600 s is 0.220 m, the sidewalk closes at 497.8 s and the road stays open. At 63 mm/h nothing collects and at 65 mm/h it does. At 3.68 mm/h the road is only wet. The player and a car can enter the pool at any time.
21. **Milestone 4, the other nine.** Load each, day, from 12 m outside on its walking line, or on the shoulder at Victoria Street North, and from (26, 14, 34). Belmont is 4.80, Wellington 4.29 on a 21° skew and the Iron Horse Trail 4.90 m clear, within 0.02. Weber Street West has art panels on both long walls and a raised walk with a railing. During check 19's storm its walk stays open.
22. **Milestone 5, King Street North by night.** Use the bridge item's overpass shape, or our stand-in, at our origin. Feet (19.2, 0, 40), yaw 0. Hold W and Shift for 12 s. The player enters the first deck at 2.52 s, leaves at 6.26 s, enters the second at 7.70 s and leaves at 11.44 s, within 0.10 s. Each bay has two lamps on this side and `E` is 9.84 lx within 5 percent. The echo is on in each bay and off in the gap. In Rain the gap is wet.
23. **Milestone 5, wide view of the densest places.** Eye (70, 30, 70), yaw 0.785, pitch 0.266 at King Street North. Then the three sites around Victoria Street North at the Grand River, and Homer Watson with Ottawa, from 60 m up and 80 m south of their middle, day and night. At most 24,000 triangles, 15 colour draws, 6 shadow draws and 22 lamps are ours, in 6 MiB. Compared with full detail no channel differs by more than 2 of 255. The median added time is at most 1.0 ms, chosen as 5 percent of a 20 ms frame and measured as in check 7.
24. **Milestone 5, the whole list.** Expect 47 sites, 59 records and 58 walking lines, with classes 5, 10, 17 and 15, and 12 rail, 18 highway and 17 road. Each of the 74 Kitchener rows has one owner: 52 rows on 50 lines here, and 22 for bikes. 37 lines are lit and 21 are not. Every inferred field is flagged. Load the sites forward and backward. The digests match, and a walker crosses all 58 lines in both directions without a fall or a stop.
25. **Milestone 5, edge case: the readers.** Install a test reader for each item under "What others take from it". Make one throw and one queue work that ends 5 s later. The others get each event on the same tick. Set a concern of 3 at the Graffiti Tunnel with the middle lamp out: a person of nerve 0.9 now has U = 330.7 s and goes around. Release it and they go through. Repeat checks 1 to 7 in the finished build.

## Out of scope

- Decks, piers, abutments, slopes and struck bridges: `road-bridges`. Barrels, creek water and culvert mouths: `culverts`. The ION box, tracks and trains: `ion-dedicated-corridor`.
- Trails outside the portals: `multi-use-trails`. Bike lanes: `bike-lanes-and-cycle-tracks`. Bridges for walkers: `footbridges`.
- Campus tunnels: as under Coverage. Building passages and garages: their buildings.
- Highway lanes below local streets: `conestoga-parkway` and `freeport-diversion-highway-8`.
- Creek floods: `seasonal-water-levels`. Cars in deep water: `vehicles-in-water`. Standing water elsewhere: `puddles-and-pooling`.
- Painting, posters, robberies, searches, people who sleep outdoors, birds and signs: their own items.
