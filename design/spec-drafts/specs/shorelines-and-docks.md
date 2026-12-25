# Shorelines, beaches and docks

## Summary

This item builds the edge where land meets standing water and the Grand River in both cities: armour stone, the block wall of Victoria Park Lake, concrete walls, riprap, the sand beach at Laurel Creek, reed banks, soil banks, gravel bars, docks and canoe launches. Every edge is a measured cross-section from dry ground down to the bed, so the water meets it without a seam. The same section decides whether a player can walk out, climb out, or must swim to a lower place. Every lake and pond keeps at least one way out, so nobody is trapped. Lakes, rivers, boats, swimming, fishing, ice and wildlife all read the same answer about each shore.

## References

All sources were read on 24 December 2026. No footage was timed. Movement numbers come from the game's own code.

**Places**

- [City of Kitchener, Walter Bean Grand River Trail](https://www.kitchener.ca/parks-and-trails/trails/walter-bean-grand-river-trail). Take the four public canoe launches: Stanley Park Natural Area, Otterbein Road, Woolner Trail and Schneider Park. It also names river access at Kolb Park and Riverbend.
- [City of Kitchener, Kiwanis Park](https://www.kitchener.ca/parks-and-trails/parks/kiwanis-park/). Take its canoe launch as a fifth place on the Grand.
- [Grand River Conservation Authority, Laurel Creek](https://www.grandriver.ca/en/outdoor-recreation/Laurel-Creek.aspx) and its [2025 park map](https://grandriver-001-ca.govstack.com/media/5lbi1kk1/laureltearoff-2025-web.pdf). Take the sandy beach that nobody patrols, and the gravel launch for boats without motors, open from 1 May to 15 October.
- [Laurel Creek Conservation Area master plan](https://grandriver.ca/media/aqohbnr1/managementplan_laurel.pdf), about 2003. Take the 121 m beach, the launch just west of it, wetland plants on both sides of the beach and launch, a summer level of 342.4 m, and a late fall level of 339.2 m that lasts until the spring flood danger passes. Depth is 1.5 to 3 m in 40% of the reservoir and less in the rest.
- [AECOM inventory of Victoria Park for Kitchener](https://www.kitchener.ca/media/1fqlhktw/ins_parkcem_vpmp-iapp-aecom-report.pdf). Take "concrete and armourstone blocks along the shoreline to serve as a retaining wall" from the 2011 restoration, and limestone armour stones 0.90 to 1.2 m long elsewhere in the park.
- [Stantec, Victoria Park Lake improvements](https://www.stantec.com/en/projects/canada-projects/v/victoria-park-lake-improvements.html) and [Municipal World on the same project](https://municipalworld.com/articles/preserving-urban-water-sources-innovation-in-restoring-kitcheners-crown-jewel). Take over 4,000 concrete blocks, nearly 2,000 natural stones, a 2.2 km edge and a depth of about 3 m. These come from search extracts, because neither page opened, so treat them as probable.
- [Waterloo air photos, spring 2026](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), layer 44, and [Kitchener air photos, 2026](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer). Take block size, stone bands, reeds, docks and the state of each launch.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), credit OpenStreetMap contributors. Take access points, piers, groynes, the beach outline and rock bars.

**Data**

- [Waterloo water bodies](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/WaterFeatures_WaterBodies/FeatureServer/0), 187 rows, edited 27 September 2017.
- [Kitchener rivers, creeks, ponds and lakes](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/River_Creeks_Ponds_and_Lakes/FeatureServer/0), 125 rows, edited 14 December 2026.
- [Ontario lidar terrain model](https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/Elevation/Ontario_DTM_LidarDerived/ImageServer). Take bank shape and water level. It does not see under water.
- [Waterloo retaining walls](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Retaining_Wall/FeatureServer/2), 307 rows. The nearest one is 34.7 m from any shore in this item.

**Standards and games**

- [US National Park Service, Logical Lasting Launches](https://npgallery.nps.gov/RTCA/GetAsset/86bb0d45-8417-4904-97ae-771c8eba5a42/original). Take a launch deck 9 inches to 2 feet (0.23 to 0.61 m) above the water, at least 5 feet (1.52 m) wide and 25 feet (7.6 m) long, with ramps at 8.33% where possible and hard to use above 15%.
- The [direction page](../direction.md) sets the bar. Take GTA V for shores with no hard line where the water starts, and Fortnite for swimming and the quick pull-up onto a ledge.

## Player experience

A student walks down the west bank of Silver Lake. The grass thins, gets dark and wet, then stones show under clear shallow water, with no line where the lake begins. The student slows as the water rises and starts to swim at chest depth. Nothing invisible stops them.

At the east path the lake is held by a row of pale limestone blocks as long as a small table. The student steps off, swims back and pulls up onto the stone in under a second. Below the Clay and Glass Gallery the wall is taller. Their hands slap the wet stone, and they slide along it until they reach a place they can use.

**What good looks like from the player camera**

- From 5 m away the edge reads as separate blocks with dark gaps, loose stones, a smooth sand curve or ragged reeds.
- Wet ground above the water is darker and shinier, and the band moves with small waves.
- Stones and sand continue under the water and fade with depth.
- A low broken edge can be climbed. A tall smooth face cannot.

**What bad looks like**

- A straight bright line, a gap of sky, flicker, or a thin sheet of water lying on dry grass.
- Blue paint on flat ground, which is what every lake except Silver Lake is today.
- An unseen wall at the water, or a player who can get in and never get out.
- One stone model repeated so the pattern shows, a dock that hangs in the air, or water drawn on its boards.

**What each action does**

|Action|Result|
|---|---|
|Walk into water from a beach, bank, bar or ramp|The player keeps control and wades. Speed falls with depth. Swimming starts at 1.29 m.|
|Walk or run off a wall or dock|The player drops in, like stepping off any ledge. In water at least 1.29 m deep they swim at once. In less they land on the bed under the ordinary landing rules, with the drop measured to the water plus half the depth.|
|Swim at a `walk` edge|Feet touch the bed at 1.20 m of depth and the player walks out.|
|Swim or wade at a `climb` edge|Space, or holding W into the edge for 0.25 s, pulls the player up.|
|Press Space while swimming in open water|The short dolphin dive the game has today. It needs 1.8 m of water, because it dips 0.46 m. Within 0.6 m of an edge Space climbs, or slips at a `stuck` edge, and never dives.|
|Push at a `stuck` edge|Hands touch the face and slip. The body slides along it at swimming speed times the part of the push that runs along the wall. No climb starts.|
|Keep pushing at a `stuck` edge|After 3 s in total, one short line in the HUD's status rows gives the way: "Too high to climb here. Lower edge 15 m to the left." It shows at most once a minute.|
|Jump up from shallow water|Allowed where the water is at most 0.5 m deep. The ordinary ledge grab then applies.|
|Walk along the block tops|The tops are ground. Gaps are narrower than the foot and never catch it.|
|Walk on riprap|Each stone is a step. Faces steeper than 40° slide the player to the next stone, as elsewhere.|
|Walk on a floating dock|It dips and tilts slightly under the weight. The player keeps their footing.|
|Hit, shoot or drive into a block, stone or dock|Stone and concrete do not move and the other body takes the full impulse. A bullet leaves a chip of pale dust. A dock rocks and returns.|
|Drive at a lake|The car stops at the water's edge, as it does today, until `vehicles-in-water` ships.|

## Behaviour and numbers

### The shore section

A **body** is one lake, pond or stretch of river. Each body has shore lines, one per bank or island. A **station** is a cross-section every 2 m along a shore line, or every 1 m where a wall changes height. Offset 0 is the waterline at the normal level. Positive offsets go onto land and negative offsets go into the water.

Each station stores 19 heights: every metre from +6 to +2, every half metre from +1.5 to −1.5, and every metre from −2 to −8. Land heights come from lidar. Bed heights come from the first source that exists: a survey supplied by the owner of the body, then lidar taken when the water was lower, then the class slope below. The last 2 m on land blend into the surveyed ground with a smooth curve, so the strip has no lip.

At offset 0 the section passes exactly through the normal water level. City outlines sit a median of 1 m inside the lidar water edge, and the middle 80% are between −3 and +4 m from it. So the compiler moves each outline point along its normal to the lidar edge, by at most a chosen 6 m. A larger move is listed for a person to check.

A `wall` section has two heights at one offset: the top of the face and the toe. It never becomes a steep triangle in the ground mesh. The ground stops 0.10 m behind the face, under the blocks. The face is also a collision line in `physics.outdoor`, because that is all that stops a swimmer.

### Edge classes

Bed slopes are used only where nothing better exists. Lidar cannot see them, so all are chosen.

|Class|Face and top|Toe depth|Bed slope|Source for the look|
|---|---|---|---|---|
|`armour`|limestone blocks 1.2 to 1.5 m long, 0.7 to 1.0 m deep, 0.45 to 0.60 m high, gaps 30 to 80 mm|0.60 m|1:4|2026 photo, east shore of Silver Lake, one visible row|
|`block`|concrete blocks 0.8 to 1.5 m long, 0.60 m deep and high, with one natural stone for every two blocks|0.60 m|1:4|2026 photo and AECOM at Victoria Park Lake|
|`concrete`|cast wall, 0.30 m thick at the top, panel joint each 4.5 m|0.80 m|1:4|chosen; the joint matches the creek walls in `creeks-and-streams`|
|`riprap`|loose rounded or broken stones 0.3 to 0.6 m, band 2 to 3 m wide|none|1:2|2026 photo, south shore of Silver Lake|
|`sand`|fine sand, no step|none|lidar, then 1:12|2026 photo and lidar at Laurel Creek|
|`mud`|dark silt with reeds from +2 to −2 m|none|1:12|2026 photo, Columbia Lake and Laurel Lake|
|`soil`|grass, roots and bare earth|none|1:6|lidar bank shape|
|`gravel`|rounded cobbles 40 to 150 mm in pale sand|none|1:10|2026 photo, Grand River at Bridgeport|
|`ramp`|concrete, packed gravel or worn earth|none|same as the ramp|2026 photos of the launches|
|`dock`|deck edge over open water|body bed|body bed|2026 photo, Laurel Creek|

Bed slopes run until the body's own depth. Beyond −8 m the body's bed carries on at the same slope, or on the lidar bed at the beach, until the owner of the body supplies a real one. Until `major-lakes-and-dams`, `small-lakes-and-ponds` and `victoria-park-lake` give real depths, use these: Silver Lake 1.8 m, Columbia Lake 1.8 m, Laurel Creek Reservoir 2.2 m, Victoria Park Lake 3.0 m, Clair Lake 1.0 m, Strauss Lake 0.8 m, Laurel Lake 0.6 m and every other pond 1.2 m. The reservoir figure sits inside the master plan's range and Victoria Park's is the search extract above. The rest are chosen, because no published depth was found. Laurel Lake's photo shows bare mud in the middle.

### Water levels

Normal levels are in game height, which is metres above sea level minus 330.

|Body|Level|Source|
|---|---|---|
|Silver Lake|−6.267|`silverLevel` in [`park-lake-plan.ts`](../../src/park-lake-plan.ts), kept|
|Columbia Lake|2.60|median of today's ground file inside the outline|
|Laurel Lake|−2.75|same|
|Strauss Lake|−1.62|same|
|Clair Lake|5.87|same|
|Victoria Park Lake|−8.10|lidar; the south-west basin reads −7.74|
|Laurel Creek Reservoir, summer|12.0|chosen from 342.4 m in the plan, see below|
|Laurel Creek Reservoir, winter|8.8|same, 3.2 m lower|
|Grand River|−29.9 to −54.2 along its length|lidar, middle 80% of stations, made to fall downstream|

The master plan uses an older height system than the lidar. Its figure would be 12.4, which would flood the launch ground at 12.0 to 12.3. So use 12.0 until the exact offset is looked up. The seasonal drop of 3.2 m is not affected.

The reservoir holds 12.0 from 1 May to 30 September. It falls in a straight line to 8.8 by 30 November, holds until 15 March and rises in a straight line to 12.0 by 1 May. These dates are chosen inside the plan's seasons. `seasonal-water-levels` replaces this rule when it ships.

### Who can get out where

For a body in the water at depth h beside an edge, with F the height of the edge top above the present water surface:

1. **`walk`**: every step between the place where the feet stand and dry land is at most 0.20 m high, and every slope is at most 40°. These are `stepLimit` and `walkable` in [`support.ts`](../../src/things/player-controller/support.ts).
2. **`climb`**: not `walk`, and F is at most the larger of 1.00 m and 1.84 − h. The landing needs 0.35 m of depth, a slope of at most 40° and 1.9 m of headroom.
3. **`stuck`**: anything else.

A swimmer's feet hang 1.29 m below the surface, in [`physics.ts`](../../src/physics.ts). A top 1.00 m above the water is therefore 2.29 m above the feet. That is just inside the 2.3 m planned for `ledge-grab-and-mantle`. The 1.84 m is today's grab limit from the feet, and today no grab starts from swimming at all. The two limits meet at h = 0.84 m.

F is worked out from the live water level, so an edge can change class. A lip that is under water, with F below 0, is `walk` or open water. The climb takes 0.75 s. That is chosen, a little longer than the dry mantle, whose 0.52 s is fixed in two files today and ignores every key. Letting go of W and Space or pressing S in the first 0.25 s drops the player back. After that the climb finishes.

**The sand cove keeps its ramp.** The four sand terraces at the north-east of Silver Lake already lift a swimmer up the sand as they near it. That motion, its camera and its tests stay as they are, and the exit rule does not apply there.

**Nobody is trapped.** The build tool proves that every body has at least one `walk` or `climb` span that joins dry, connected ground, at every level it can have. It also prints the longest run of `stuck` edge. In the lidar survey every one of the 221 bodies has `walk` stations and the longest `stuck` run is 40 m, on the Grand. That does not yet prove they join dry ground. If a body fails, the tool stops and names it. Nobody adds a hidden ladder.

### Wading and swimming

`surface-swimming`, `wading-and-mud` and `water-entry-and-exit` own these motions. Until they ship, extend today's Silver Lake swimming to every body in this item, with these values:

- Swimming starts when h reaches 1.29 m and stops when h falls to 1.20 m. The 0.09 m between them stops flicker and is chosen. So `swimmable` must be told whether the body already swims. Outside the cove a swimmer's feet are at the higher of the bed and the level minus 1.29 m, with today's bob of 0.032 m, so they never sink into the bed.
- Wading speed is the ordinary 1.93 m/s walk or 5.8 m/s run times 1 − 0.5 × clamp(h / 0.9, 0, 1). No run is allowed above 0.5 m. `creeks-and-streams` uses the same rule.
- Swimming keeps 2.75 m/s, or 4.65 m/s with Shift.

### The water join

- The water surface is drawn 0.5 m past the waterline into the bank. The ground hides the extra part, so there is no gap at any level.
- Water is fully clear at zero depth and reaches its full colour at 0.25 m of depth on mud and soil, 0.40 m on stone and 0.60 m on sand. The values are chosen.
- Fade uses the true depth from the section, not the screen's depth picture, which smears at low angles.
- Wind waves lap by 0.004 m of height for each metre per second of wind, up to 0.04 m, with one lap every 2.2 s. At a beach slope of 1:25 a 0.02 m lap moves the edge 0.5 m. On a wall it only moves the wet line. Both values are chosen. At zero wind nothing moves.
- Ground is wet up to 0.15 m above the highest lap, and up to 0.5 m along the slope on sand. Wet ground has 0.6 of its dry brightness and a roughness of 0.25, and dries to normal over 0.10 m. On walls a green-black stain covers the 0.10 m above normal water.
- A thin line of foam follows the lap only when wind is above 4 m/s. It is never a solid white outline.

### Docks and launches

**Laurel Creek launch dock.** It is a straight floating dock of grey boards, 11.5 × 1.5 m by the photo, running south-west from (−2691.4, −1338.6) to (−2699.5, −1330.5). Its deck is 0.40 m above the water, a chosen height inside the Park Service range of 0.23 to 0.61 m. It meets the bank with a hinged plate 1.2 m long.

**Motion.** A person of 75 kg in the middle sinks it by 75 / (1,000 × 11.5 × 1.5) = 0.004 m. At one end, 5 m from the middle, the tilt is 75 × 5 / (1,000 × 1.5 × 11.5³ / 12) = 0.0020 rad, or 0.11°. At one side, 0.6 m from the middle, it is 75 × 0.6 / (1,000 × 11.5 × 1.5³ / 12) = 0.014 rad, or 0.8°. Cap tilt at 3° for a crowd. The dock follows changes with a 0.6 s settling time and rocks 0.3° at 5 m/s of wind. The cap, the settling time and the rocking are chosen. Its deck stays level with the water through every season.

**The four Kitchener launches** and Kiwanis Park follow the photos.

|Launch|Water point|What is there|
|---|---|---|
|Stanley Park|(9358, −1249)|a worn grass path from a gravel lay-by to a gap about 3 m wide in the reeds|
|Otterbein Road|(9904, 1071)|a gravel loop that ends at a gravel and earth landing about 6 m wide|
|Woolner Trail|(11312, 2957)|a paved switchback that ends in a pale concrete ramp about 3 m wide|
|Schneider Park|(10590, 5292)|a gravel loop that ends at worn earth beside the King Street bridge, facing gravel bars|
|Kiwanis Park|(5569, −2122)|a gravel landing between rough stones|

Widths are read from photos at 0.1 m a pixel, so they are good to about 0.5 m. Each launch is a `walk` edge at its normal level, and none has a dock.

**Season.** Floating docks are in the water from 1 May to 15 October, which are the dates of the Laurel Creek launch. Out of season they rest in two stacked sections on the bank, 6 m from the water, a chosen place. Other docks copy these dates because none are published.

**Swim line at Laurel Creek.** Use white and orange floats of 0.15 m radius every 3 m on a dark rope, in the same season as the docks. The photographed line lies 8 to 12 m out, where the summer water is only 0.2 to 0.4 m deep, so place the line where the bed is 1.5 m deep, about 26 m out. That move is chosen. A float that a swimmer touches moves aside and returns, and does not block them.

## States and edge cases

- **Level rises or falls.** The waterline, wet band, F and exits follow the live level each game minute. A player standing still is lifted into a swim only when h reaches 1.29 m under their feet.
- **Reservoir in winter.** At 8.8 the water leaves the beach and shows cracked silt. The body's own bed takes over beyond −8 m. The launch dock is ashore.
- **Gravel bars.** A bar is a `walk` island. The Bridgeport bar stands about 0.45 m above the surveyed river. When the river rises more than that, the bar is under water and stops being an exit.
- **Level change during a climb.** The climb keeps the top it started with, even if that top is under shallow water at the end.
- **Climb blocked.** If a person, a dog or an object is on the landing, try 0.4 m to each side. If all three are blocked, the player stays in the water and may try again.
- **Two bodies at one edge.** Only the player climbs. Residents never enter the water here, and later owners decide for them.
- **Falling in while unconscious or ragdolling.** The physics owner hands the body to the water at the surface, as `acceptSwim` does now. Then the rule above applies.
- **Dock moves in or out.** It moves only when no player, resident or animal is on it or within 60 m and no camera sees it. If it is still blocked it waits for the next game day.
- **Water that has no level yet.** Keep today's flat paint and today's edge stop. The edge model still draws. The feature reports `level missing` for that body.
- **Missing or failed page.** Until `city-terrain-elevation` ships, heights, levels and exits come from the start data, so contact is there before any page. If a page's meshes are late or fail, draw one flat sheet of water from the body's outline at its level over the plain bank. Catch the failure inside the provider's `stage`, because an error there fails every layer of the area, not one page. A failed stone or reed model shows the plain section with its finish.
- **Page border.** Stations at a border are shared by both pages, byte for byte. A block that crosses a border belongs to the page that holds its centre.
- **Player on an edge while a page changes.** Only meshes change, so the player does not move. Once `city-terrain-elevation` streams the ground, new contact waits until no body is within 3 m, as in the creek spec.
- **Failure at startup.** An error in `setup` stops every feature and the map, as for all features today. So a missing or damaged shore table is caught where it is read, reported once, and leaves today's ground, paint and edge stop everywhere.
- **Reload.** There is no save record. The dock season and the level come from the date. The game starts at its usual place on every load, so nobody is restored in water.
- **Rain, snow and ice.** Rain wets the whole edge through the weather layer. Snow lies on dry tops and stops 0.15 m above the water. `lake-and-pond-ice` owns ice, and until it ships the water stays open.
- **Night.** The edge has no light of its own, but wet stone reflects nearby lamps.
- **Autumn.** Leaves gather in a strip a chosen 0.1 to 0.3 m wide on the shore that faces the wind, if a tree stands within 15 m.
- **Fast entry.** At 5.8 m/s the player crosses a 2 m shallow zone in 0.34 s. Sweep the whole step against the section so a fast body cannot jump past the toe or end up behind a wall.
- **Touch.** The jump button does the climb, by the same rules.

## Interfaces

None of this exists today. Put TypeScript, tools and exports in `shorelines-and-docks/` under `src/things/`, `tools/things/` and `public/assets/things/`. `thing.ts` lists only shipped modules in `requires`, because one missing ID stops every feature. An owner that ships later lists this item and calls it. If it ships first, its ID joins `requires`. Level, depth and exit lookups live in a plain `water.ts` that `physics.ts` imports, because `Physics` is built before any feature starts and many tests use it alone.

### Provided

- `edgeAt(x, z, radius)`: body, shore line, station in metres, offset, class, top, F, toe depth, slope, finish, evidence and exit.
- `exitAt(body, s, level)`: `walk`, `climb` or `stuck`, with the landing point.
- `nearestExit(x, z)`: point, kind, swimming distance along open water, and side as seen by the player.
- `sections(bounds)`: stations in order, for terrain, ice and tools.
- `depthAt(x, z)`: depth, surface height and bed height inside the strip, or null.
- `features(kind, bounds)`: `reed`, `bar`, `groyne`, `boulder`, `launch`, `dock`, `swimLine`, `beach` and `leafLine`, each with a stable ID, pose and size.
- `docks()` and `deckAt(x, z)`: deck height, tilt, velocity and season state.
- `launches()`: water point, land point, heading, clear width, surface and depth 3 m out.
- `claim(id, owner)` and `claimBody(body, owner)`: another item takes over a feature, a span or a whole edge. This module removes its own mesh and contact in the same step. Both return a release function.
- `takeWater(owner)`: `water-bodies-system` becomes the only source of level, bed and water drawing.
- Events `ready`, `changed`, `failed`, `entered`, `climbed`, `refused`, `dockIn` and `dockOut`, sent after the physics step. A listener that throws is caught and reported.

An unknown body, kind, class or owner throws an error and changes nothing. Body IDs are `W` or `K` with the city's object number. Feature IDs add the kind and the station in centimetres.

### Who decides when two items disagree

The body's owner decides the water level and the bed beyond −8 m. This item decides the shape between −8 and +6 m, the edge class and the exit. `city-terrain-elevation` decides everything further inland and publishes the final ground. A wall's owner decides its height when a survey exists. If the water level and the outline disagree, the level wins and the waterline moves along the section.

### Dependencies

- **`water-bodies-system`** has no spec. It needs one body from each owner with `outline`, `levelAt(time)`, `bed(x, z)` and `flow(x, z)`, and should provide `waterAt(x, z)`, `onReady` and the drawing. Until it ships, this module answers `waterAt` for its own bodies from the tables above. It draws them with the Silver Lake shader and the wind from `lake()` in [`wind-field/water.ts`](../../src/things/wind-field/water.ts), and reflects the sky only. The mirror in [`park-water.ts`](../../src/park-water.ts) stays with Silver Lake, because each mirror draws the scene a second time.
- **[`city-terrain-elevation`](city-terrain-elevation.md)** is specified and not built. Give it one `terrainRegion` for each page, with stations, breaks at tops and toes, source and confidence. Until it ships, write the stations in play into `campus.json` and add them as `Grade` entries to the one `terrain.grade` call in the `Plan` constructor in [`layout.ts`](../../src/layout.ts). A later call would replace every grade. Then repack with `tools/things/world-streaming/pack.mjs`, or the game stops on a missing height. About 3,920 m in play is 1,960 stations, or 110 KB before it becomes JSON text. The added start time has not been measured, so milestone 1 measures it first. `creeks-and-streams` uses the same fallback.
- **[`ground-surfaces`](ground-surfaces.md)**: `groundAt` returns null for water, code 6, so a bed has no slope or slide today. Return the bed face inside these strips, with the finish `sand`, `mud`, `gravel`, `riprap` or `concrete`. [`decks.ts`](../../src/things/ground-surfaces/decks.ts) serves only the Silver Lake boardwalks. Leave it alone, because docks are moving bodies and piers are fixed ones.
- **[`ground-material-behaviour`](ground-material-behaviour.md)** is specified and not built. It takes the finishes above and decides grip. Until then all finishes grip like today's ground.
- **[`material-library`](material-library.md)**: `registerFinish` for wet limestone, block concrete, lake sand, silt, river cobble and grey dock board. It has no stone, sand or mud family, so use `concrete` as the parent for stone and blocks and `wood` for boards. Add a plain rough parent for sand, silt and cobble.
- **`placement-data`, `world-streaming`, `level-of-detail`, `performance-budget`, `capture-harness`**: a family `shores`, one streaming provider, `registerPart`, `registerCost` and `registerCapture`. All five are built. Streaming refuses any place outside the playable edge.
- **`wind-field`, `weather-system`, `surface-weather-layer`, `game-clock`, `localized-text-system`**: wind speed, rain, snow, the date and the words of the hint. **`hud-core-readouts`** shows the hint as a `status` row that fades by itself. All six are built.
- **`wetland-vegetation`** has no spec. Offer it every `reed` feature with width, depth range and density. Until it ships, draw one plain reed clump in three sizes.
- **`moving-platform-riding`** has no spec. Until it ships, register each dock as a `driven` body with [`physics-and-ragdoll`](physics-and-ragdoll.md). The controller's [`moving.ts`](../../src/things/player-controller/moving.ts) already carries a player on such a body. Do not also move the player by hand, or they move twice.

### Existing code to change

|Now|Change|
|---|---|
|`wet` in [`physics.ts`](../../src/physics.ts) line 283|Keep it true wherever there is water, because placement and residents use it. Read the strip's waterline where a strip exists. It stays false within 0.25 m of a boardwalk, whose deck, 1.72 m above the water, is `stuck`.|
|`swimmable` at line 293, true only in Silver Lake|True from 1.29 m of depth in any body of this item, or from 1.20 m when an optional `already` argument is true.|
|`wade(x, z)`, planned by `creeks-and-streams`|True where water is under 1.29 m in a body of this item. If creeks has not shipped, add it here.|
|Edge stop at `physics.ts` lines 382 to 395 and `fence` in [`sweep.ts`](../../src/things/player-controller/sweep.ts)|Skip it for the player where `wade` or `swimmable` is true.|
|`Walker.tick` at lines 554 to 640 and `Walker.grab` at line 475|`grab` never runs while swimming, so add a climb branch to the swimming part, before the dive at line 580. The branch also serves a wader. Allow a wet landing in `grab` where `wade` is true.|
|Mantle time 0.52 s in `physics.ts` line 560 and [`life.ts`](../../src/life.ts) line 559|Store the time in the mantle, so a water climb takes 0.75 s and can be cancelled in the first 0.25 s.|
|`silverLevel` in `swimSurface`, `acceptSwim` and `tick`, and `swimDepth` in [`step.ts`](../../src/things/player-controller/step.ts) lines 128 to 153|Use the level and bed at the swimmer's position, which `swimSurface` must now be given. Falls and transfers follow through `acceptSwim`. Outside the cove `swimDepth` is 1, because the stroke and the dive need exactly 1. Inside it keep `coveClearance`.|
|Line 610, which refuses ground more than 1.1 m above Silver Lake|Use the body's level and the exit rule.|
|[`camera.ts`](../../src/camera.ts) lines 47 to 50 and 187 to 207|Use the body's level. They hold the lens near `silverLevel`, which at Columbia Lake is 8.9 m too low. Keep the cove part.|
|`Coating` type and `Profiles.apply` in the player controller's [`requests.ts`](../../src/things/player-controller/requests.ts)|Both name two owners. Add this ID. A coating is one speed ceiling for one ground part and revision, so send 1.93 or 5.8 times the factor, by the gait held, again whenever depth, gait, part or revision changes. Acceleration and traction are 1.|
|`submerged` in [`audio-mix-and-priorities`](../../src/things/audio-mix-and-priorities/index.ts) line 34|Use the body's level.|
|`northBeach` in [`park-beaches.ts`](../../src/park-beaches.ts)|Keep the sand, stairs, ramps, parasols and benches. Its two block courses come from this item's block set at the same places.|
|Water patch in `tools/map.mjs` line 214 and blue paint in `tools/surfaces.mjs` line 94|Paint the bank and bed finish out to −8 m.|
|`waterline` in [`physics-and-ragdoll/world.ts`](../../src/things/physics-and-ragdoll/world.ts)|Keep it. It still stops cars. Move it to the new waterline and rebuild it when a level changes by 0.05 m.|

The other readers of `wet` are residents, plants, furniture, cycles, dogs, navigation, fast travel, driving and held objects. They only avoid water, so they need no change.

Tests that touch this code are `park-lake`, `park-spillway`, `free-roam` and `silver-stroke` in `tests/`, `controller` and `ownership` in `player-controller`, `flight` in `jump-and-landing`, and `falls` and `cars` in `physics-and-ragdoll`. The last five replace `wet` or `swimmable` with stand-ins, which need the new argument. The `lake-return` course in `movement-test-courses/sites.ts` and `tools/park-lake.mjs` read the same functions. What they check about decks, stairs, ramps, parasols and the lake mirror must stay. Update only those that expect a swimmer at Silver Lake's outline where the water is now shallow.

### Hooks for items that build on this one

|Item|What it reads or takes|
|---|---|
|`major-lakes-and-dams`, `small-lakes-and-ponds`, `victoria-park-lake`|give level, bed and dams, or take a whole edge with `claimBody`|
|`grand-river-edge`|gives channel, current, islands and flood, and reads banks, bars and launches|
|`water-entry-and-exit`, `surface-swimming`, `ledge-grab-and-mantle`|`exitAt`, `depthAt`, the events, then replace the motions|
|`wading-and-mud`, `unpaved-ground`|finish, slope and depth for prints, splashes and slips|
|`job-lifeguard`, `sport-open-water-swimming`|`beach`, `swimLine` and `depthAt`|
|`small-watercraft`, `sport-paddling`, `hobby-fishing`|`launches`, `docks`, and `edgeAt` for a place to stand|
|`lake-and-pond-ice`, `falling-through-ice`|`sections` for shelf ice, and exits for the climb out|
|`canada-geese`, `ducks-and-waterfowl`, `wetland-vegetation`|`walk` spans and reed features|
|`vehicles-in-water`|slope, F and launches, then takes over `waterline`|
|`silver-lake-waterfront`, `laurel-creek-conservation-area`, `kiwanis-park-kitchener`, `walter-bean-trail`|place their own furniture and paths against the edge, and may claim spans|
|`diving-and-breath`|dock undersides and wall faces as solid|

**Split with `retaining-walls`.** This item owns the line, height, toe, blocks and exits of every wall that stands in standing water or in the Grand. `retaining-walls` owns the city's 307 walls and all dry walls.

**Split with creeks and ponds.** `creeks-and-streams` owns creek banks up to a lake mouth. `stormwater-ponds` owns 255 facilities and their banks. Sections meet at a shared station with one height.

## Coverage

This item covers 225 bodies. They come from both city layers without creeks and storm facilities. "Storm" means that most of the outline lies inside a facility of `stormwater-ponds`.

|Group|Bodies|Shore m|
|---|---|---|
|Waterloo ponds|127|28,600|
|Waterloo reservoirs|3|7,298|
|Waterloo lakes|7|5,151|
|Kitchener ponds|61|15,616|
|Victoria Park Lake|1|2,154|
|Grand River in Kitchener's layer|26 parts|73,296|
|Total|225|132,115|
|Left to storm ponds|57|15,017|

Neither layer has the Grand beside Waterloo. OpenStreetMap's centre line runs 2,122 m inside Waterloo and 4,490 m within 60 m of its boundary. That adds about 6,612 m of near bank. The far bank belongs to Woolwich and is drawn plain.

**Bank shapes.** I sampled lidar across the shore at 9,543 stations, every 10 m, or 20 m on the Grand. That is 162,231 points with none missing, over 221 bodies. The table sorts them by the steepest metre near the water.

|Group|Flat, under 9.6°|Slope, to 20°|Bank, to 40°|Steep, over 40°|
|---|---|---|---|---|
|Waterloo ponds|11,440 m|9,480|7,160|520|
|Kitchener ponds|4,910|6,510|4,030|150|
|Victoria Park Lake|0|470|1,490|190|
|Grand River|8,660|21,680|39,160|3,780|
|All surveyed|28,750|43,820|54,780|4,720|

By the exit rule those stations give 127,350 m `walk`, 4,310 m `climb` and 410 m `stuck`. The stuck parts are 280 m on the Grand, 80 m at Victoria Park Lake, 30 m on the reservoirs and 20 m on ponds. Lidar rounds off low walls. At Victoria Park Lake the rise in the first metre is a median of 0.40 m. It is at most 0.20 m at 370 m of shore, between 0.20 and 1.00 m at about 1,700 m, and higher at 80 m.

**Today's map file** has 9,988 m of mapped water edge, counting pools and storm ponds. The player can reach all of Silver Lake at 845 m, Laurel Lake at 440 m and Strauss Lake at 215 m, about 480 of 510 m at Clair Lake, and about 1,650 of 2,801 m at Columbia Lake plus its 286 m island. The rest lies past the playable edge, 1,300 m from the centre. Both Columbia groynes lie past it too, the nearer one by 11 m, so they can be seen and never touched. Using today's ground file at Silver Lake, 800 m is `walk`, 24 m `climb` and 22 m `stuck`. The other four are all `walk`. The Laurel Creek beach, all Kitchener places and the Grand lie past that edge as well. So the groynes and milestones 3 to 6 use test courses, and players reach those shores only when the playable map grows.

**How each span gets its class.** Use the first rule that fits:

1. A span read by eye from the 2026 photos. This covers Silver Lake, the two Columbia Lake groynes, Victoria Park Lake, the Laurel Creek beach and launch, the five river launches and the Doon stone bank.
2. An OpenStreetMap beach, groyne, pier or bare rock area.
3. A `walk` shore in the flat class is `mud`. Slope and bank classes are `soil`.
4. A steep station is `soil` with a bare face, unless the photo shows stone.

Rules 3 and 4 mark the span `inferred`. In milestone 7 a person compares each inferred span over 40 m with the photo and records the result.

**Docks and launches.** OpenStreetMap has 14 canoe access points in Kitchener and 2 in Waterloo. The photo of Laurel Creek adds one landing near (−2330, −1562), for 17 in all. Four of the 14 are the named launches and two are at Kiwanis Park. The others, such as Bridgeport (4924.6, −1303.2) and the two portage points at the Freeport weir, become plain worn landings. There are four dock objects:

- the Laurel Creek launch dock, from the photo;
- a 12 m pier at (−3553, −1023) in Waterloo;
- a 4 m pier at (10800, 5275) in Kitchener;
- a floating T-shaped dock at (10035, 10912) in Kitchener, with a stem of about 11 × 1.5 m and a head of about 6.5 × 2 m.

The old asphalt slip on Victoria Park Lake at (3232, 2778.5), about 3 × 19 m, is a `ramp`. Silver Lake's boardwalk and mill pier stay with `silver-lake-waterfront`.

**Data size.** 132,070 surveyed metres plus 6,612 give 138,682 m, or 69,341 stations at 2 m. At 56 bytes each, 38 for heights and 18 for the rest, that is 3,883,096 bytes, or 3.7 MiB for both cities, over at least 445 pages. The longest page is (38, 3) with 1,640 m, which is 820 stations and 46 KB.

## Art direction

**Silhouette.** Give each block its own length, up to 3° of turn, up to 60 mm of forward or back shift and up to 50 mm of height difference. Riprap looks poured, with large stones low and small ones in the gaps. Sand is one smooth curve. Reeds are uneven and break the waterline.

**Forms needed.** Straight, inside curve, outside curve, end and stair-side pieces for walls. Riprap band, groyne tip, boulders, sand, sand to reed, reed to mud, soil with roots, undercut soil, two bars, four ramp finishes, floating dock, T-shaped dock, fixed pier, stacked winter dock and swim line.

**Models from Blender scripts.** Eight armour and six concrete blocks, at 60 triangles near and 24 middle. Ten riprap stones at 96 near and 20 far. Five cobbles at 48. Three reed clumps at 80 near and 16 far. One dock section, 3 m long, at 900 near and 120 far, with boards, floats, cleats and a hinge plate. One float of 48 triangles. The far wall is one strip that follows the real tops and gaps.

**Materials.** All come from the shared library. Colours are dry values.

|Finish|Dry colour|Roughness|Wear|
|---|---|---|---|
|limestone|`#b2a693`, as in `park-beaches.ts`|0.85|grey lichen on top, green-black stain at water, rounded front edge|
|block concrete|`#b9b5aa`|0.90|small pits, pale lime streaks at joints|
|lake sand|`#c9b48d`|0.95|rain rills, darker wet band, few pebbles|
|silt|`#5a4c3a`|0.80 dry, 0.30 wet|cracks when dry for 3 days, leaf bits|
|river cobble|mix of `#8d8678`, `#a79c88`, `#6f6a63`|0.80|dry silt film above water|
|dock board|`#8f8a80`|0.85|grey split ends, rust round screws, algae below deck|

The limestone colour is sourced. The others are chosen and must be compared with the photos in milestones 3 and 5.

**Textures.** Four sets, for stone, concrete, sand and silt with cobble, each hold a colour map and a normal and roughness map. A 1,024 × 1,024 map in KTX2 with ASTC 4×4 or BC7 is 1 MiB, or 1.33 MiB with mips. Desktop needs 4 × 2 × 1.33 = 10.7 MiB. One 512 × 512 sheet pair for reeds, boards and leaves adds 0.7 MiB, for 11.4 MiB. Touch uses 512 × 512 for all: 4 × 2 × 0.33 + 0.7 = 3.3 MiB.

**Cost.** Two worst places set the budget. On today's map the most edge at any reachable point is 275 m within 40 m, 1,158 m within 120 m and 5,137 m within 410 m, all near Columbia Lake. That counts every mapped pond and both sides of the groynes, and the three counts fall at different points, so it is an upper limit. Victoria Park Lake has 300, 970 and 2,150 m.

|Part|Columbia desktop|Columbia touch|Victoria Park desktop|Victoria Park touch|
|---|---|---|---|---|
|Ground strip at 36, 10 and 2 triangles per metre near, middle and far; touch 18, 6 and 1|26,688|14,227|19,860|10,600|
|Water edge at 8, 3 and 1; touch 4, 2 and 0.5|8,828|4,856|5,590|3,130|
|Blocks, two courses near and one after|0|0|54,396|23,928|
|Stones, near and far|42,000|17,600|5,760|2,400|
|Reeds|18,400|8,000|0|0|
|Total|95,916|44,683|85,606|40,058|

At Columbia the desktop stones are 250 at 96 and 900 at 20, and the reeds are 150 at 80 and 400 at 16. Touch has 100 and 400 stones, and 60 and 200 clumps. At Victoria Park, desktop blocks are 545 at 60, 609 at 24 and 1,180 m of strip at 6. Touch blocks are 545 at 24, 609 at 12 and 1,180 m at 3.

The limits are one owner's starting allowance in `tools/things/performance-budget/ledger.mjs`: 100,000 triangles, 32 draws, 32 MiB of graphics memory and 1 ms at the 95th percentile on desktop, and 50,000, 16, 16 MiB and 2 ms on touch. Plan 9 ground, 9 water, 6 repeated-piece and 6 shadow draws on desktop, which is 30. Touch joins pages into 4 ground, 4 water, 6 repeated and 2 shadow draws, which is 16. These are estimates. Nothing has been timed.

**Detail levels.** Contact never changes with distance. The line at the water is sampled more coarsely only where the error is under half a pixel. Check 6 compares full and automatic detail.

**Beside an approved asset.** The [art reference set](art-reference-set.md) is not built, so no approved asset exists. Render one of each block, a riprap stone and a dock section in the standard light, 0.5 m from the shipped Arts Quad bench, `campus-bench.glb`.

## Milestones

```json
[
  {
    "title": "Silver Lake edges you can read, enter and leave",
    "goal": "Build the section compiler, the water join and the exit rule on Silver Lake's natural bank, armour row, riprap, sand terraces and tall north-east wall, and replace its fixed swim boundary."
  },
  {
    "title": "Mud, reeds and stone groynes on the other campus lakes",
    "goal": "Turn the painted edges of Columbia, Laurel, Strauss and Clair lakes into real banks with water and reeds that the player can wade and swim, and build the two rubble groynes, which are climbed in a test course because they lie just past the playable edge."
  },
  {
    "title": "Laurel Creek beach and its seasons",
    "goal": "Build the sand beach, its reed ends, swim line and seasonal water level from lidar and photos in a test course that uses the real player and camera."
  },
  {
    "title": "Docks and canoe launches",
    "goal": "Build the floating Laurel Creek dock, the four Kitchener launches and the Kiwanis Park landing, with dock motion, climbing out and the winter store."
  },
  {
    "title": "The block wall of Victoria Park Lake",
    "goal": "Build all 2.2 km of concrete and stone blocks round the lake and islands, with its low, climbable and too-high parts and its natural south-west bank."
  },
  {
    "title": "Grand River banks, bars and stone",
    "goal": "Build the soil banks, gravel bars, stone revetment and landings of the Grand, with bars that drown when the river rises."
  },
  {
    "title": "Every shore in both cities",
    "goal": "Compile all 225 bodies and the Waterloo bank of the Grand with a full ledger, prove a way out of each one, and pass the streaming, image match and cost checks."
  }
]
```

## Acceptance checks

### Setup for every check

Milestone 1 supplies `node tools/things/shorelines-and-docks/check.mjs --through N --out DIR` for N from 1 to 7, and `registerCapture('shorelines-and-docks', adapter)`. On loopback only, `main.ts` exposes `walk.shoresQA` with `reset`, `level(body, y)`, `wind(speed)`, `date`, `edge`, `exits`, `place`, `block`, `failAsset`, `holdPage`, `course` and `trace`. None of this exists today. Milestone 2 adds `course(name)` for places past the playable edge, where streaming, travel, the harness and the edge stop all refuse to go. It builds the compiled strip and lidar ground as a separate stage with its own scene, ground, physics, walker, controller and camera, made from the game's own classes. It takes and reports true world positions. `check.mjs` steps and draws it, and the live player stays untouched.

Use a fresh desktop capture case with viewport 1280 × 720, `seed` 17, `sky` Clear and `when` `2026-10-06T13:00:00-04:00`. A check on another date is another case with its own `when`. `date` moves the clock inside a run. Run 60 updates a second with two 1/120 s physics steps in each, and wind at 0 unless a check sets it. Poses are east, south, yaw and pitch in radians. Forward is (−sin yaw, −cos yaw), and positive pitch looks down. The player camera has a 56° vertical view, sits about 4.76 m behind the feet and 2.25 m above them at pitch 0.18. The player walks at 1.93 m/s with a 0.3 s start, so a distance d takes d / 1.93 + 0.15 s on flat dry ground. The distance to the water is the one `edge` reports, so work the expected times out from it. Every check records the player camera and one independent wide camera, given as eye and target.

|Place|Feet or body|Yaw|What the data says|Wide camera|
|---|---|---|---|---|
|**N**, natural west bank, Silver Lake|(959.81, 428.31)|−1.837|ground −5.88, outline 10 m ahead at (969.48, 430.95), today's ground meets the level at 8.2 m|(957, −1, 444) to (969, −6.2, 431)|
|**B**, east armour row|(1273.80, 435.30)|1.633|ground −5.50, face 4.1 m ahead at x 1269.7, lidar top −5.87|(1262, −2.5, 448) to (1270, −6, 436)|
|**J**, tall north-east wall|in the water at (1150.00, 354.20)|0|wall line at z 351.96, top about −4.98 at 1.5 m inland|(1150, −2, 372) to (1150, −5.5, 352)|
|**R**, riprap behind the boardwalk|(1198.39, 460.85), deck −4.549|3.1416|stone band from z 463.9 to about 467|(1188, −1, 455) to (1200, −5.8, 465)|
|**M**, Laurel Lake mud|(−193.27, 367.43)|−0.414|ground −1.78, outline 8.0 m ahead at (−190.04, 360.09), ground meets the level at 9.2 m|(−206, 3, 352) to (−190, −2.7, 360)|
|**C**, Columbia Lake east|(−928.01, −438.16)|1.483|ground 3.92, outline 10 m ahead at (−938.0, −439.0), ground 2.65 there|(−931, 8, −424) to (−940, 2.6, −440)|
|**P**, nearest dry ground to a groyne|(−1198, −520)|1.255|ground 3.78, groyne starts 11.5 m ahead at (−1208.9, −523.6)|(−1186, 12, −505) to (−1212, 2.6, −560)|
|**S**, Laurel Creek beach|(−2566.3, −1494.3)|−2.356|lidar 12.89, summer edge 8.3 m ahead at (−2560.5, −1488.5)|(−2560, 19, −1512) to (−2558, 12, −1486)|
|**D**, Laurel Creek dock|(−2687.2, −1342.8)|2.356|ground 12.2, dock starts 6 m ahead|(−2684, 16, −1324) to (−2695, 12.2, −1335)|
|**V**, Victoria Park north wall|(3552.0, 2546.3)|−2.858|ground about −7.1, face 6 m ahead, water −8.10, rise 0.55|(3570, −3, 2562) to (3553, −8, 2552)|
|**T**, Victoria Park tall wall|in the water at (3186.0, 2748.2)|2.278|water −7.73, rise 2.96 at (3184.3, 2749.6)|(3200, −3, 2740) to (3184, −6.5, 2748)|
|**G**, Bridgeport gravel bar|(4912.4, −1369.6)|−1.5708|top −31.99, river edge 10 m ahead at x 4922.4, water −32.54|(4930, −27, −1352) to (4912, −32.2, −1370)|

On today's collision data the walking lines at N, B, M and C are clear. S, D, V, T and G are past the playable edge and exist only in courses. Lines of sight from the wide cameras have not been seen. The deck rail at R blocks a step south, so R is a view only.

### Checks

1. Milestone 1 at N holds W from 0 s. With the water 8.2 m away the player reaches it in 8.2 / 1.93 + 0.15 = 4.4 s. The bed falls 1:6, so h is 0.9 m after 5.4 m, which takes (5.4 / 1.93) × 2 × ln 2 = 3.88 s with the wading rule, and 1.29 m after 2.34 m more at half speed, which takes 2.42 s. Swimming starts at 10.7 s and 15.9 m from the start, within 0.7 s and 0.4 m of the values for the distance `edge` reports. Turn round and hold W: the feet touch at h = 1.20 m within 0.03 and the player walks out. No step is cut short without a named contact.

2. Milestone 1 at N takes the player view at 0, 4.4 and 8 s, and the wide view. Along the waterline the ground and water heights differ by at most 0.005 m where depth is zero. No pixel shows sky, clear colour or flicker over 60 frames. Between samples 0.05 m apart along the section the mean colour moves by at most a chosen 12 of 255. Set wind to 5 m/s. The lap is 5 × 0.004 = 0.020 m high with 2.2 s between laps, within 0.2 s.

3. Milestone 1 at B holds W. The player steps off the block after 4.1 / 1.93 + 0.15 = 2.3 s, within 0.3, and stands in 0.60 m of water within 0.05. F is −5.87 + 6.267 = 0.40 m within 0.05, so the edge is `climb`. Turn round and press Space at the wall: the player stands on top 0.75 s later within 0.05. Repeat by holding W for 0.25 s. Repeat and press S at 0.2 s: the player is back in the water. Swim out to 1.8 m of water and press Space: today's dive runs. The wide view shows one row of separate blocks 1.2 to 1.5 m long with gaps of 30 to 80 mm.

4. Milestone 1 at J holds W for 4 s, then holds W and Space for 4 s. F is −4.98 + 6.267 = 1.29 m, over the limit of 1.00. The body never dives and stays in the water with the capsule outside the face, never more than 0.02 m into it, and hands touch the stone. The hint shows once in the status row, at 3 s of pushing within 0.1, with the distance and side from `nearestExit`. Then swim west along the wall. By today's ground, the edge at x 1142 has F of 0.97 m and becomes `climb`. That is 8 m, or 2.9 s at 2.75 m/s, and Space works there. `exits` for Silver Lake prints 800 `walk`, 24 `climb` and 22 `stuck` metres from the old ground, each within 20 m after the new sections replace it.

5. Milestone 1 at R looks south from the boardwalk. The band of loose stones fills the bank behind the deck, and some stand in the water. Then run `park-lake`, `park-spillway`, `free-roam` and `silver-stroke`. All eight boardwalk spans, four sand stairs, the ramps and 12 parasols still pass. A swimmer who meets the sand terrace is lifted up it as today, and `lake-return` passes. Check the rule itself with a table: h of 0, 0.5, 0.84 and 1.29 m gives limits of 1.84, 1.34, 1.00 and 1.00 m.

6. Milestone 1 fails the block model once. The bank, water and contact stay, and the failure names the asset. Hold one page: contact stays, its flat water sheet and plain bank show, and no other feature stops. Start once with a damaged shore table: the map loads with today's edges and one report. Compare full and automatic detail at N and B from 3, 10, 40, 41, 120 and 121 m. Masks are identical and every channel differs by at most 1 of 255.

7. Milestone 2 at M holds W. The player reaches the water after 9.2 / 1.93 + 0.15 = 4.9 s, within 0.4 of the value for the reported distance. The bed falls 1:12 to 0.60 m and stays there, so they never swim and never go slower than 1.93 × (1 − 0.5 × 0.60 / 0.9) = 1.29 m/s within 0.05. They cross to the far bank on foot, about 61 m by the map. The player view shows reeds on both sides, dark wet silt and no blue paint. In the wide view the water's edge is within 1.0 m of the 2026 photo's over 30 m.

8. Milestone 2 at C walks down the bank. Swimming starts where the mud reaches 1.29 m, 1.29 × 12 = 15.5 m past the edge within 0.5. The swimming camera stays above the water at 2.60. At P both views show the groynes from the playable side. Then open `course('columbia-groynes')` and put the player in the water at (−1204, −535), yaw 1.571, facing the groyne that runs north from (−1208.9, −523.6). They climb onto it, walk along its stones for 20 m and slide on any face over 40° without losing control. The wide view shows both groynes, 104 and 87 m long within 5 m.

9. Milestone 2 runs `exits` for Columbia, Laurel, Strauss and Clair lakes. Every one has a way out and no `stuck` span. As an edge case set Laurel Lake 0.30 m higher and lower with the player standing in it. The waterline moves along the section, the player never jumps by more than the level change, and depth equals level minus bed within 0.005 m. Use `place` to set a car 8 m from the water at C, moving towards it at 8 m/s: it stops at the new waterline and the bank does not move.

10. Milestone 3 opens `course('laurel-beach')` with date 15 July 2026 at 13:00, so the level is 12.0. At S hold W. The player crosses 8.3 m of sand to the water in 4.5 s within 0.4. Lidar gives a bed of 11.44 at 15 m out, a depth of 0.56 m. At 1:12 it reaches 1.29 m after 8.8 m more, so swimming starts 23.8 m from the edge within 0.5. The swim line is 26 m out within 0.5, where the bed is 1.5 m deep. Swim through it: a float moves aside and is back within 0.05 m after 3 s.

11. Milestone 3 records S at 13:00 in Clear, at 07:30 and in Rain. The player view shows wet sand 0.6 as bright as dry within 0.05, with no line at the water. The wide view shows a curved beach 121 m long within 5, with reeds at both ends, beside the photo. As an edge case step the date. On 6 October at 13:00 the level is 12.0 − 3.2 × 5.54 / 61 = 11.71. On 15 January it is 8.8. On 7 April at 13:00, 23.54 of 47 days into the rise, it is 8.8 + 3.2 × 23.54 / 47 = 10.40. Each is within 0.02. In January the beach ends in cracked silt and the swim line is gone.

12. Milestone 4 opens `course('laurel-launch')` on 15 July. At D hold W. The player crosses the plate onto the dock after 6 / 1.93 + 0.15 = 3.3 s within 0.3, and walks to its end 11.5 m further. No step is over 0.02 m. At the end the deck tilts by 0.11° within 0.05 along its length. At the side it tilts by 0.8° within 0.2. It settles within 0.05° after 3 s. The player view shows grey boards with gaps and water visible beside them, and no water on top.

13. Milestone 4 jumps off the dock end. Swim back and press Space at the side: F is 0.40 m and the player climbs out anywhere along it. Swim at the underside: the body does not pass through the boards or floats. Set the date to 16 October with the player on the dock: it does not move. Move the player 61 m away and look away: at the next check the dock lies in two stacked sections 6 m from the water, and `dockOut` fires once. On 1 May it returns.

14. Milestone 4 opens the five river launches one after another. In each, the player walks from the land point into the river and back out with no stop, slide or jump, because each is a `walk` edge. Both views show the surface in the launch table, and each clear width is within 0.5 m of it. `launches()` returns five river launches and the Laurel Creek launch.

15. Milestone 5 opens `course('victoria-park-lake')`. At V hold W. The player crosses 6 m in 3.3 s within 0.4 and steps off a top 0.55 m above the water, within 0.10, and stands in 0.60 m of water. They turn and climb out. Walk 30 m along the block tops at the edge: no gap catches the foot and no step is over 0.20 m. The player view shows a single pale row of uneven blocks with one natural stone for every two concrete blocks within 10%. The wide view matches the photo's shore within 1.0 m over 50 m.

16. Milestone 5 at T holds W and Space for 4 s. The rise is 2.96 m within 0.15 and the player stays in the water. The nearest exit in the survey is at (3191.7, 2754.2), where the rise is 0.89 m. That is 8.7 m from the tall station, or 3.2 s at 2.75 m/s. Then list the whole lake's exits from the compiled data. From the lidar rises, about 370 m is low, 1,700 m is `climb` and 80 m is `stuck`, each within 60 m, plus the natural south-west bank and the asphalt slip as `walk`. Count the visible course: 2,154 m at a mean length of 1.1 m is about 1,960 pieces, within 5%.

17. Milestone 6 opens `course('bridgeport-bar')`. At G the player walks over cobbles 10 m to the river in 5.3 s within 0.4 and wades in. Raise the river by 0.30 m: the bar is smaller and still an exit. Raise it by 0.60 m: the bar is under water, `nearestExit` no longer returns it, and a player standing there is in about 0.05 to 0.15 m of water and keeps control. The player view shows rounded stones of 40 to 150 mm with a dry silt film above the water.

18. Milestone 6 opens `course('doon-stone')` at (10558, 8484), looking from the river to the bank. Lidar rises from −54.67 at z 8482 to −49.93 at z 8491, which is 4.74 m in 9 m, or 28°. One metre rises 0.87 m, or 41°. Climb from the water: the player gets up on the stones, slides only on faces over 40°, and never sinks into a gap. The player view stands at (10558, 8490), yaw 0, looking down at the river. The wide view from (10558, −46, 8455) to (10558, −52, 8487) shows one continuous grey stone band. A steep soil bank on the Grand with a rise over 1.00 m is `stuck`, and the longest such run in the survey is 40 m.

19. Milestone 7 prints the ledger: 127 + 3 + 7 + 61 + 1 + 26 = 225 bodies with no duplicate, 57 left to storm ponds, 17 landings and 4 docks. Every line has an owner, a class total, evidence and an exit count. No body has zero exits at its lowest and highest level. Shared stations at all page borders are equal byte for byte. Inferred spans over 40 m each have a recorded photo comparison. Views at the player camera and one wide camera for ten bodies picked by seed 17 show no floating water, bare paint or crack. Bodies out of play use their courses.

20. Milestone 7 adds cases at P and N to `tools/things/performance-budget/cases.mjs`, and reads the same four figures from the renderer in the course at V, with three runs each and a control build without this item. On desktop it adds at most 100,000 triangles, 32 draws, 32 MiB and 1 ms at the 95th percentile. On touch at 844 × 390 it adds at most 50,000, 16, 16 MiB and 2 ms. Travel from C to B and back ten times with `walk.go`. Mesh, body and listener counts return to the first visit's and memory is within 1 MiB. As an edge case hold a page for 45 s while the player waits at its border: the plain bank and flat sheet show together, and contact works.

At every milestone run `npm test`, and `node --test` on the test files in `src/things/player-controller`, `physics-and-ragdoll`, `ground-surfaces` and `jump-and-landing`.

## Out of scope

- Shared water look, currents and floating objects: `water-bodies-system`.
- Real depths, dams, booms and spillways: `major-lakes-and-dams`, `dams-and-weirs` and `small-lakes-and-ponds`.
- The islands, bridges, forebay and boats of Victoria Park Lake: `victoria-park-lake`.
- The channel, current, islands and floods of the Grand: `grand-river-edge` and `seasonal-water-levels`.
- Creek banks: `creeks-and-streams`. Storm pond banks: `stormwater-ponds`.
- Strokes, splashes and pool ladders: `surface-swimming`, `water-spray-and-splash-effects` and `water-entry-and-exit`.
- Dry retaining walls and the city's list of 307: `retaining-walls`.
- Boardwalks, lookouts and terraces: `silver-lake-waterfront` and `boardwalks`.
- Reed species and growth: `wetland-vegetation`. Footprints and tyre marks: `unpaved-ground`.
- Boats and paddling: `small-watercraft` and `sport-paddling`. Cars in water: `vehicles-in-water`.
- Signs: `park-and-trail-signs`. Picnic tables: `picnic-tables-and-firepits`.
- Ice: `lake-and-pond-ice` and `falling-through-ice`. Swimming pools: `public-swimming-pools`.
