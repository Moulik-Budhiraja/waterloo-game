# Multi-use trails

## Summary

Every trail recorded by the City of Waterloo and the City of Kitchener exists in the game as walkable, rideable ground, about 192 km in Waterloo and 276 km in Kitchener. Each run has its own surface, width, slope, crossfall and edges, from 3 m asphalt boulevard paths beside arterial roads to stone-dust paths through parks and 2 m links between back fences. Neighbouring trails, sidewalks, crossings and bridges join without a step, a gap or an abrupt change of colour. The runs form one connected network that the player and the navigation service can use to cross the city away from traffic. Residents, dogs and cyclists keep today's routes until their own items move them onto it. The named-trail, park, sign, footbridge and sport items all read and refine this one base instead of drawing their own.

## References

All pages, services and images were read on 23 and 24 December 2026. Counts below come from paging the services completely on those dates. No gameplay footage was timed, because this item is based on a place and introduces no action or timing of its own.

**Trail records**

- [Waterloo operations layer 31, Trails](https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/31), newest install date 1 September 2026. It returned 1,669 active rows and 191.69 km, with path type, composition, boulevard class, install and resurface dates, clearing crew and an occasional width. Take this as the primary Waterloo record.
- [Waterloo open data Trails](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Trails_and_Pathways/FeatureServer/0), last edited 15 June 2024. It returned 1,576 rows and 180.91 km, which is the 181 km in the wishlist. Take it as a second witness. It has no width.
- [Kitchener Trails](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Trails/FeatureServer/0), data edited 12 December 2024. It returned 4,325 active rows and 275.90 km with category, surface, width, structure type, condition, owner and winter crew. Take it as the primary Kitchener record.
- [OpenStreetMap surface tag](https://wiki.openstreetmap.org/wiki/Key:surface), read on the date above. `compacted` and `fine_gravel` are the tags used for stone dust. The game's `campus.json` of 13 December 2026 already carries these tags.

**What the ground looks like**

- [Waterloo imagery archive layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44), spring 2026, 10 cm per pixel. I exported eight 30 m squares at 600 by 600 pixels and measured the five described here. Take edges, widths, surface colour and the presence of centre lines from it.
  - Dust, centred at (366.90, 496.11): a pale trodden line through grass. The half-brightness edges on the centre row are 34.3 pixels apart. That is 34.3 × 0.05 m × 0.956 = 1.64 m across the path. The grass beside it is thin in patches up to about 1 m wide.
  - Laurel, centred at (−1240.88, −1060.94): a beige path with two lighter wheel tracks, 55.7 pixels or 2.78 m wide, with mown green shoulders. The city row says asphalt. OpenStreetMap says compacted. The picture agrees with OpenStreetMap. This point is 1,637 m from the map centre, outside the 1,300 m playable edge in `src/geo.ts`, so it only serves as a picture. The test pose uses the same row at (−983.09, −597.76), where 182 m of its 1,514 m lie inside the edge. There the 2026 image shows the same beige surface with lighter tracks, 2.5 m wide in five cross-sections (2.46 to 2.53 m), with mown grass to the north-east and rough growth to the south-west.
  - Fork, centred at (671.98, 200.16): a smooth grey main path with a yellowish loose branch leaving it to the south-west. Pale grit from the branch is spread across the grey path. The city records the main path here as stone dust, but it looks like asphalt.
  - Phillip Street, centred at (306.69, −497.92): a two-way asphalt path crosses a parking entrance between two rows of white squares about 3.0 m apart. A solid yellow centre line stops short of the entrance. A pale paved strip separates the path from the curb.
  - Westmount Road, centred at (−115.04, 548.01): asphalt about 2.7 m wide directly against the curb with grass only on the outer side, although the row says "Less Than 1.0m" of boulevard.

**How they are built**

- [Waterloo standard drawings 500](https://www.waterloo.ca/media/52edcua4/500-accesses-pathways-trails-and-gates.pdf), revision 1, May 2023. CW-501 gives 2% crossfall, asphalt edges tamped at 45°, a 1.0 m shoulder at 4%, side slopes no steeper than 4:1 (3:1 in naturalized areas) and 50 mm of compacted stone dust in place of asphalt on the stone-dust version. CW-502 gives a 3.0 m walkway block and a 6.0 m emergency access block with a 1.5 m black chain-link fence. CW-511 gives a 3.0 m curb cut and gates at least 6.0 m from the curb.
- [Waterloo manual volume 7](https://www.waterloo.ca/planning-and-development/manuals-guidelines-and-standards/engineering-and-landscape-manual/volume-7-landscape-architecture/), undated, section 3.2.5. Minimum path width 3.0 m, preferred slope 2 to 4%, maximum 8% with landings every 9.0 m, minimum bend radius 4.5 m and a 1.0 m mown strip on both sides.
- [Kitchener Complete Streets](https://www.kitchener.ca/media/33rljp1s/dsd_transport_complete_streets_guidelines_kitchener.pdf), 28 October 2019, section on boulevard multi-use trails. Desired width 3.6 to 4.0 m, lower limit 3.0 m, 2.4 m where constrained, 1.5 m buffer to the curb, no unpaved surface in a road boulevard, and a solid yellow centre line 100 mm wide. A path without a centre line gets one at street crossings.
- [Iron Horse Trail page](https://www.kitchener.ca/parks-and-trails/trails/iron-horse-trail/), undated. It gives the etiquette: keep right, keep dogs leashed and no motor vehicles.

## Player experience

**On asphalt.** I step off a sidewalk near Phillip Street onto a smooth dark path wide enough for a cyclist to pass me. The ground falls very slightly to one side. The asphalt ends in a low sloped edge, then mown grass, then the curb and the traffic. At a parking entrance the path stays level and the squares painted on the entrance carry me over it.

**On stone dust.** In Waterloo Park the path turns pale and my steps begin to crunch, once `ground-material-behaviour` supplies that sound. Two or three lighter lines show where people walk and ride. The edge wanders. Grass grows into it here and is worn away there, so I cannot point to one straight border. Where this path meets the asphalt, grit has been carried a few metres along the asphalt.

**Getting away.** I run between two back fences, come out in a crescent, cross it and pick up another path. A car would need a gap that is not there. Nothing tells me I found a shortcut. On the wide trails a car does fit, and I can drive on them, but I will meet people who have no curb to stand behind.

**A good version** can be read from the ground alone. The player can tell a commuter route from a park path by width, surface and edge. Hills follow the real land. Joins have a reason: a saw cut, a seam or spilled grit.

**A bad version** has grey ribbons of constant width laid over the grass. Its edges are razor straight on stone dust. A path stops 0.5 m short of the sidewalk, floats over a dip, or changes surface along a line with nothing to explain it. A wide road-like strip appears where a 1.6 m trodden line belongs. A prompt or a speed bonus tells the player this is a trail.

There is no new button, prompt, score or marker. Walking, running, riding and driving use their existing controls.

## Behaviour and numbers

"Chosen" marks a value set here, and its reason follows it.

### Which records are used

1. Page each layer in ascending OBJECTID order, 1,000 rows at a time, and lock the answer with its URL, edit date, field list, row count and digest. Request coordinates in EPSG:4326 and convert them with `point` in `tools/elevation.mjs`.
2. Waterloo identity is `ASSET_ID`. One ID, 10410429 on Beaver Creek Road, has two rows of 1,255.6 m and 141.4 m, so add the source path index to separate them. Kitchener identity is `ACTIVETRANSPORTID`. All 4,325 are distinct.
3. The live Waterloo layer wins over the 2024 layer. The 2024 layer has 59 rows, 5,137 m by its own length field, whose IDs are gone. For each one, look at layer 44. If a path is visible and no live row covers it, include it with confidence `interpreted`. Otherwise list it as retired. Never drop one silently.
4. Four Waterloo rows have `ENABLED` 0: 10136539, 10137050, 10287809 and 10317642. They are still active records, so keep them. The flag describes the city's routing tool.
5. Kitchener has 73 crossride rows, 1,206 m. They describe paint and permission on a road, so pass them to `crosswalks` and draw no trail surface for them. Three virtual links, 29 m, become network connections with no surface.
6. Kitchener also lists 23 rows, 1.32 km, that belong to Waterloo along Woolwich Street and Falconridge Drive. Where such a row lies within half a width of a Waterloo row for at least 80% of its length, build the Waterloo row once and keep the Kitchener ID as an alias. The 80% is chosen so that a short overlap at a junction does not merge two trails.
7. Apply the same overlap test inside each city only when layer 44 shows a single path. Parallel paths in Waterloo Park stay separate.

### Which value wins when sources disagree

For the centre line, width and surface, take the first source that answers:

1. An edge trace from dated imagery, or a measurement on site. Confidence `observed` where both edges are visible, `interpreted` where one edge or the surface has to be judged.
2. The city record, when it is not blank, zero, `Varies` or `UNKNOWN`.
3. The matching line in `campus.json`. A match is a `foot` or `bike` line within 3.0 m, with a direction within 20°, over at least half the run. Of the 273 city rows whose midpoint is in the current map, 232 have such a line within 3.0 m of the midpoint and 190 have one within 1.0 m.
4. The default in the next table. Confidence `inferred`.

When source 1 contradicts source 2 on surface, keep the city's value in the record as `recordedSurface`. Four places are settled here: Laurel (10134767) is stone dust, the grey main path at Fork, which is two rows, 10220454 to the north-west and 10205105 to the south-east, is asphalt as far as the imagery shows grey, Dust (10137412) and the branch at Fork (10142441) are stone dust, with Dust 1.65 m wide, and Westmount (10205083) is curb-faced where the picture shows no strip.

A width of 0 in Kitchener means unknown and affects 56 rows, 2.97 km. In Waterloo 1,544 rows have no width, so tracing matters most there. Install years before 1900 in Waterloo (238 rows) and before 1950 in Kitchener (1,005 rows, mostly the value 999) are placeholders for unknown.

### Classes and default sizes

|Class|Source values|Default width|Reason|
|---|---|---|---|
|`path`|Waterloo Multi-use Trail, Kitchener MUT|3.0 m|Volume 7 minimum. Also the length-weighted Kitchener median.|
|`boulevard`|Waterloo Multi-use Path, Kitchener BMUT|3.0 m|Lower limit in Kitchener. 70% of its asphalt length records exactly this.|
|`community`|Waterloo Recreational Trail, Kitchener MAJOR TRAIL|2.5 m|Chosen between the 3.0 m Kitchener median and the narrower park paths seen in imagery.|
|`link`|Waterloo Walkway|2.1 m|Chosen. The visible part of the Combermere walkway measures about 2.1 m.|
|`minor`|Kitchener MINOR TRAIL|1.5 m|Length-weighted Kitchener median.|

Traced widths may vary along a run. Record one wherever the change exceeds 0.20 m, which is two image pixels, and interpolate linearly between records. Keep a width between 0.5 m and 9.0 m, the smallest and largest positive values in the Kitchener layer. Report anything outside that range instead of clamping it.

### Surfaces

|Surface|Recorded as|Contact material|Ground code|Dry colour|Edge|
|---|---|---|---|---|---|
|Asphalt|Asphalt, ASPHALT|asphalt|5|library asphalt|structural, 45° face|
|Chip seal|TAR AND CHIP|asphalt|5|`#6E6A62`|structural|
|Concrete|Concrete, CONCRETE|concrete|3|library concrete|structural, square|
|Pavers|Brick, BRICK, COBBLESTONE|pavers|4|library pavers|structural|
|Stone dust|Stonedust, STONEDUST|stoneDust|2|`#9C9180`|diffuse|
|Gravel|GRAVEL|gravel|2|`#8E887C`|diffuse|
|Natural|NATURAL|dirt|2|`#6F5B45`|diffuse|
|Mulch|Mulch|litter|2|`#5E4632`|diffuse|
|Mown grass|Grass|grass|1|existing lawn|none|
|Wood, steel|WOOD, STEEL, Bridge, Wooden Structure|wood or steel|structure|owner's deck|structure's own|

The stone-dust colour keeps the warm balance of the Dust sample, whose mean is (167, 152, 131). It is darker because the same imagery shows road asphalt at 164 where the library uses 72, so the raw value would glow in the game. The other colours are chosen to keep gravel greyer than stone dust, soil browner and mulch darkest. The ground shader cannot draw these colours today; Interfaces says what must be added. `unpaved-ground` replaces these colours, stone sizes and wetness when it ships.

`Varies` (14 rows, 1.97 km) and blank surfaces (2 rows in Waterloo and 19 in Kitchener) are split by imagery. Where imagery cannot tell, use asphalt for `path`, `boulevard` and `link`, stone dust for `community` and natural for `minor`. These are the most common paved or unpaved surfaces in each class.

A boulevard run is never given an unpaved default, following Kitchener's guide.

### Slope and crossfall

Place stations at most 2 m apart, `ceil(length / 2)` intervals per run. Also place one at each vertex, join, width change and surface change.

At each regular station, average the surveyed centre heights of five stations with weights 1, 2, 3, 2, 1 divided by 9. At the second station from an end use weights 1, 2, 1 divided by 4. At an end use the surveyed or joined height. This removes survey noise and leaves a constant slope unchanged. The result may differ from the survey by at most 0.10 m on asphalt, concrete, chip seal and pavers and 0.05 m on every other surface. These limits are chosen, because a paved path was graded by machine and a trodden one follows the land. For example, a single 0.30 m bump becomes 0.10 m by averaging, which is 0.20 m below the survey, so the limit holds the paved path at 0.20 m. The next station becomes 0.30 × 2/9 = 0.067 m and the one after 0.30 × 1/9 = 0.033 m. On stone dust the same bump gives 0.250, 0.050 and 0.033 m, because the 0.05 m limit also cuts the 0.067 m.

Never flatten a real hill to meet the 8% standard. On the current 2 m height grid I sampled 5,301 five-metre intervals along the Waterloo rows. 10.5% are steeper than 5%, 3.5% are steeper than 8% and 0.6% are steeper than 12%. Record the slope, and list paved runs steeper than 12% for a check against imagery, because those are often a missing bridge or a displaced line.

|Surface|Crossfall|
|---|---|
|Asphalt, chip seal, concrete, pavers|2% towards the lower side of the land (CW-501)|
|Stone dust, gravel|2%, or a crown with 2% each way when the land across the path is within 1% of level|
|Natural, mulch, grass|the land's own crossfall, limited to 8% (chosen so a walker does not slide sideways)|

When the low side changes, turn the crossfall linearly over 6 m, which is chosen as twice the usual width. A 3.0 m path at 2% has edges 0.03 m above and below its centre. At the 9.0 m maximum they are 0.09 m above and below.

### Edges and shoulders

- **Paved edge.** The edge is a 45° face 40 mm wide and 40 mm deep, matching the top asphalt lift in CW-501. The ground meets it level at the top, so the face shows only where the shoulder has eroded. Exposed depth is `0.040 × wear` m.
- **Diffuse edge.** Use the ground-surfaces half-widths: 0.12 m against lawn, 0.20 m gravel to soil and 0.04 m for grit against hard paving. Shift the border sideways by smooth noise with a wavelength of 1.5 to 4.0 m and an amplitude of 0.10 m on `community` runs and 0.15 m on `minor` runs. These are chosen from the ragged edge at Dust. Limit the shift to 10% of the width, so a 0.5 m path moves at most 0.05 m.
- **Shoulder.** Beside an asphalt or concrete `path` lay a 1.0 m mown strip that falls away at 4%. On a 3.0 m path with 2% crossfall the outer edges of the two shoulders lie at +0.03 − 0.04 = −0.01 m and −0.03 − 0.04 = −0.07 m from the centre height. In naturalized areas use 0.5 m of rough grass. Beside stone dust use the traced mown strip, or 0.5 m when none can be seen. Natural and mulch runs have no built shoulder.
- **Side slope.** Beyond the shoulder, blend to the land over an 8 m tie band with weight `1 − t²(3 − 2t)`, where t is the distance divided by 8 m. This is the formula in the `city-terrain-elevation` spec, which is not built, so this item computes it. If the slope would exceed 1:4, or 1:3 in naturalized areas, keep the surveyed ground and record a retaining edge for its owner. The blend's steepest slope is 1.5 times the height difference divided by 8 m, so a difference up to 1.33 m stays within 1:4.
- **Obstacles.** A fence, wall, building, curb or water edge ends the shoulder at its face.

### Boulevard paths

|Recorded class|Rows and length|Strip between curb and path|
|---|---|---|
|Greater Than 1.0m|328, 45.38 km|traced width, otherwise 1.5 m of grass (Kitchener desired buffer)|
|Less Than 1.0m|22, 3.31 km|traced width, otherwise 0.6 m of concrete (chosen as the middle of the class, rounded up)|
|Curb Face|44, 4.38 km|none, the path starts at the back of the curb|
|not recorded, and all Kitchener BMUT|as recorded|traced width, otherwise 1.5 m of grass|

The curb keeps its own top. A curb-faced path meets the curb's back edge at the same height. Across a private driveway the path keeps its surface and height, and the driveway joins it on both sides. At a street or a signalled entrance the path stops at the curb or gutter line and hands over to the crossing.

### Centre line and crossing marks

Draw a solid yellow line 0.10 m wide on the centre where imagery or a street photograph shows one. Without evidence, draw it only on the last 10 m before a street crossing, and only on Kitchener BMUT asphalt installed in 2020 or later. The 10 m is chosen as about three seconds of cycling at 12 km/h. The line stops 1.0 m before the edge of the path, which is chosen to match the visible stop at Phillip Street. Never paint a centre line on stone dust, gravel, natural, mulch or concrete. White squares, crosswalk bars and symbols on roads belong to `crosswalks` and `lane-and-road-markings`.

### Wear

`wear` runs from 0 to 1. Kitchener GOOD, FAIR, POOR and UNUSABLE give 0.15, 0.45, 0.80 and 1.00. In Waterloo use `0.8 × clamp(age / 25 years, 0, 1)` from the resurface date, or from the install date when there is none. That gives 0 for new, 0.40 at 12.5 years and 0.80 from 25 years on. Unknown gives 0.45. The scale is chosen so that age alone never makes a trail unusable.

- Asphalt: transverse cracks every `12 − 8 × wear` m, so 12 m when new and 4 m at worst, each 3 to 12 mm wide. Offset each by a seeded amount up to 30% of the spacing.
- Asphalt within 3 m of a trunk: a root ridge across the path up to `25 mm × wear × (1 − distance / 3 m)` high and 0.40 m wide. This is at most 25 mm, so the walker steps over it without stopping.
- Stone dust: one trodden line on runs narrower than 2.0 m and two on wider ones, each 0.5 m wide and 8% lighter than the rest. Laurel shows two.
- Grit: where stone dust or gravel meets paving, spread loose grit along the paving for 4 m, falling smoothly from 35% cover to 0%. This is chosen from the spill at Fork.

Seeds come from the asset ID and the station in centimetres, so a page reload gives the same trail.

### Joins

- Two trails that meet share one height and one edge outline. Round the inside corner with a 1.5 m radius for `path` and `boulevard`, and with the traced shape when visible. The radius is chosen to let a bicycle turn without leaving the paving.
- Where two paved surfaces meet, use a structural seam across the narrower run. Where paved meets unpaved, use a diffuse edge and the grit rule.
- A trail end within 1.0 m of a sidewalk, driveway, curb opening or parking lot extends to it if imagery shows a connection. If no connection is visible, the end stays where the city drew it with a rounded, worn end 1.0 m long.
- Do not join ends by distance alone. With a 0.05 m tolerance the two layers have 7,326 end points, of which 3,984 touch no other end. Many touch the middle of another run, so test against whole lines before calling an end loose.

### Use as a network

Each run is a two-way route for walking. Navigation has only the modes `walk` and `drive`, so cycling access is published as data and no cycling route can be requested yet. It is open to cycling when its clear width is at least 1.2 m, unless it is a stair or a sign forbids it. Clear width is the paved or worn width less any post, fence or trunk inside it. Publish `passing: true` when it is at least 2.4 m, Kitchener's constrained width for two-way use. Everyone keeps right.

Ordinary traffic never routes along a trail, because no trail is given a drive lane. The surface does not stop a car physically. A car that fits through the opening can drive on it, and grip, drag and noise stay as the existing vehicle code gives them until the vehicle and ground-material items read the surface. Publish `serviceWidth`, the smallest clear width on the interval. `emergency` is true when that width is at least 3.0 m and no fixed post stands in it. `police-response` decides whether to use that. Officers on foot use the ordinary walking route, so a trail avoids patrol cars and does not make the player safe.

## States and edge cases

- **Loading.** Trails are baked into the ground pages, so a page's trails publish in the same ticket as its ground and cannot fail apart from it. `loadPlan` in `src/things/ground-surfaces/atlas.ts` stops a page after 45 s of real time, and one failed provider rejects the whole ticket. The previous ground then stays. While the player is moving, `Session.supported` in `src/things/world-streaming/ground.ts` starts at most two further attempts and holds the player at the edge of loaded ground. This item adds no timer and no retry of its own.
- **Cancel and late results.** The streaming ticket already discards a cancelled page. Section records carry the ground manifest date, and a build refuses to publish sections and pages with different dates.
- **Missing dependency.** The feature host has no optional services: a missing required ID, or one rejected setup, stops every feature and the map. So put every data check in the offline build, which must fail before it replaces any file. Setup only reads validated data. An unknown surface, class or part ID is a build error that names the row, never a silent skip. `city-terrain-elevation`, `sidewalks`, `ground-material-behaviour` and `lane-and-road-markings` have specs but no code, so do not list them in `requires` until they ship.
- **Between milestones.** A run that is not built yet keeps its present `campus.json` strip, height and navigation edges. Replace the strip and the edges of an interval in the same build, so that no interval has both or neither.
- **Bridges, boardwalks and overpasses.** The record marks the interval as a structure and gives the two end positions, headings and heights. Keep the bridges already in the game. Elsewhere, until `footbridges` or `boardwalks` supplies a deck, use a plain straight deck 0.20 m thick at the recorded width with a 1.40 m rail on both sides. Both sizes are chosen for a safe placeholder. The owner's deck replaces it by the same ID.
- **Underpasses and stairs.** The 27 underpass rows need an opening in the road above, and the two stair rows need steps. Until `underpasses-and-tunnels`, `road-bridges` or `outdoor-stairs` supplies it, publish a closed gap with a reason and list it. Never push the trail through the road.
- **Unusable trails.** Eight Kitchener rows are marked UNUSABLE. Draw them at wear 1.00. Their navigation edges are closed. Strolls that already use the line are changed only by the resident items. The player may.
- **Closures.** A closure from another item changes the route state only. Barriers and signs come from that item.
- **Weather.** Rain, puddles, snow and ice come from the surface weather items using the published slope and material. Each run publishes `winter`: `cleared`, `uncleared` or `unknown`, with the crew. In Waterloo, City Crews clear 952 rows (99.16 km) and 556 rows (74.09 km) have no winter maintenance.
- **Night.** The city's manual says trails are usually unlit. Add no lights here. Light owners place recorded lamps.
- **Season.** Stone dust and asphalt do not change with the season. Grass and leaf cover on the edges do, under their own items.
- **Damage and saves.** This item saves nothing. No item saves ground damage today. A future owner can key it by asset ID and station. On reload the same seeds give the same cracks.
- **Contacts.** A walker, wheel or paw rests on the drawn triangles. The trail does not move. Loose grit is only a visual layer and never lifts a foot. Trails do not pass through walls or doors. On overlapping levels a body stays on the level it is standing on.

## Interfaces

Put runtime code and `thing.ts` in `src/things/multi-use-trails/`, the importer, tracer and checks in `tools/things/multi-use-trails/` and compiled data in `public/assets/things/multi-use-trails/`. None of these folders exists yet. Milestone 1 provides `node tools/things/multi-use-trails/cli.mjs fetch`, `build`, `check --out DIR` and `fixture --out DIR`. The last writes a separate asset folder with the level patch described under Setup baked in, so the patch survives a reload and never enters the shipped map. There are no models, except the placeholder deck, which is generated geometry.

### Provided

All of these are new. The feature declares `requires` of `ground-surfaces`, `placement-data` and `world-streaming`.

- `trailRuns(bounds, level, revision)`, where the revision is that of the trail data, returns immutable runs in stable ID order: ID, city, aliases, name, class, surface, `recordedSurface`, width records, wear, dates, boulevard class, owner, winter state, structure intervals, evidence and confidence.
- `trailSection(run, s, revision)` returns the station in metres, centre, direction, left and right edges, heights, slope, crossfall, shoulders, clear width, `passing`, `serviceWidth` and `emergency`. It returns null for an unknown run, an out-of-range station or an old revision.
- `trailNear(x, z, level, radius)` returns the nearest run, station and side, or null. It considers only the same level.
- `trailRoute(name)` returns the ordered runs and gaps of a named trail.
- `trailLinks(run)` returns each end's connection: trail, sidewalk, crossing, structure, lot or loose end.
- `trailContact(x, z, level)` returns the run, station, surface and contact material, or null. It takes the `part` returned by the existing `Surfaces.groundAt` and looks it up in the trail table, so contact and picture use the same triangle.
- `stageTrailEdit(revision, parts)` is a build function in `tools/things/multi-use-trails/edit.mjs`, not a runtime call. It lets a more specific owner replace an interval by asset ID and returns commit and cancel. It rejects the whole batch if the revision is old, an ID is unknown or two owners claim one interval. After a commit, read the rows again before building the next batch.
- `trailReady(keys, revision)` follows the ground service method `groundReady`, and `trailChanged` follows its `groundChanged` subscription. Ground has no failure event, so `trailFailed` follows the world-streaming event `failed`. Listeners get page keys only and must defer their own work, so that one slow listener cannot hold up a publish.

### Used

- `placement-data` (built): keep the reconciled lines as `LineString` rows in `tools/things/multi-use-trails/placements/trails/family.json`. Compile with `node tools/things/placement-data/cli.mjs build multi-use-trails trails`; `inspect` and `check` take the same two names. Use the adapter `arcgis` and CRS 4326, and put width, surface and wear in `attributes`. Read with `query('multi-use-trails/trails', rect, signal)` and release the handle. `register` is only for changes made at runtime.
- **Height today.** `Ground.grade` in `src/height.ts` is the one existing way to change ground height at runtime. It is called once, in the `Plan` constructor in `src/layout.ts`, and replaces its whole list. Load the current map's sections with `campus.json` before that call and add one `Grade` per piece of run, at most 64 m long, whose `at` gives the crossfall, shoulder and tie band. `city-terrain-elevation` may later replace this through `stageTerrain`, `terrainAt`, `terrainRegion` and `terrainSection`, which exist only in its spec.
- `ground-surfaces` (built): trails enter **offline**. `stageGround` cannot be used, because it accepts only an owner, an ID and a blend for existing curb runs, and has no outline, material, height or marking. Add the parts in `tools/things/ground-surfaces/record.mjs` with its `add(id, ring, code, priority, holes, width, cap, clip)` and rebuild with `node tools/things/ground-surfaces/build.mjs OUT`. Name parts `trail-<city>-<asset>-<path>-<interval>`.
  - Use priority 45. That is above foot and bike lines (30) and service lines and roads (40), and below patches (60), local corrections (65 to 80) and visited building floors (100). Cut the outline at every curb and `road` carriageway first, so that the priority only wins across driveways and parking entrances. Today the parking entrance at Phillip, a `service` line, wins over the path.
  - Leave out the drawn strip of each matched interval, or it will show beside the narrower trail.
  - A page stores only code, rank, ID and rings. Keep surface, finish and contact in a table keyed by part ID in this item's own data.
- **Drawing the finishes.** The ground shader in `src/graphics.ts` blends a fixed set of materials by weight, and `src/things/ground-surfaces/flight.ts` colours the overview by ground code alone. Neither can show a new finish. Milestone 1 adds a trail finish index and wear value per ground vertex, read by both, without a new mesh or draw call.
- `material-library` (built): use its asphalt, concrete and pavers. `registerFinish(id, parent, overrides)` can hold `trail-stone-dust`, `trail-gravel`, `trail-natural`, `trail-mulch` and `trail-chip-seal`, with parent `asphalt` for chip seal and `concrete` for the others, the colours above, roughness 0.95 and no joints. It throws on a duplicate ID. Finishes reach only meshes passed to `bind`, so the placeholder deck can use them directly and the ground needs the shader addition above.
- `ground-material-behaviour` (spec only): when it ships, give it the contact material from `trailContact`, so its own rule 4 answers. Until then `floorType` in `src/sound.ts` gives only asphalt, grass or paving outdoors, and returns **grass** for code 2. Stone dust will therefore still sound like grass. Do not add a second footstep system.
- `navigation` (built): put trails into the page data, not into `registerNetwork`. Trips to distant pages read only page edges, and any registered batch turns off the quote cache. `partition` in `tools/things/navigation/pack.mjs` already makes a walking edge from each usable foot and bike row of `campus.streets`, two-way unless the row is marked one-way for walking. For a matched interval, change the width and add the trail ID on that edge. For a trail with no campus line, add an edge. Never add a second edge beside an existing one. Ends join when they agree to eight decimals.
  - Closures use `change(owner, revision, patches)` with `id` and `closed`. A trip with no other route ends as `unreachable`, and reopening does not revive it: the caller must call `plan` again.
  - A body of radius 0.30 m needs more than 0.60 m. The default pace is 1.33 m/s.
  - Residents stroll on lines built by `src/paths.ts`, dogs on `src/dog-walk.ts` and cyclists on fixed loops in `src/cycle-paths.ts`. None of them asks navigation for a route, so this item does not move them.
- `sidewalks` (spec only): its check 4 already treats asset 10302334 on Phillip Street as a 3 m asphalt path. This item owns that asset. When both supply it, the trail part replaces the sidewalk part in one ground build, and concrete asset 10135484 stays retired as that spec says.
- `lane-and-road-markings` (spec only): when it ships, submit the yellow line through `stageMarkings`. Until then draw the line as its own narrow ground part with a paint entry in the part table.

### Who decides

None of the named-trail or park items is built yet. They decide their own corridor once installed. Until then this item does. Crossings decide who may cross a road. This item only supplies the end points. Trail class never decides police, crowd or animal behaviour.

### Hooks for dependent items

|Items|Hook|
|---|---|
|laurel-trail, spurline-trail, iron-horse-trail-north, walter-bean-trail, kitchener-greenway-trails, nature-trails|`trailRoute`, and `stageTrailEdit` to refine their corridor|
|neighbourhood-walkways, campus-walkways|class `link`, `trailLinks` and clear width for gates and fences|
|waterloo-park-layout, rim-park-grounds, victoria-park-kitchener|`trailRuns` inside the park outline|
|footbridges, underpasses-and-tunnels|structure intervals with end positions, headings and heights|
|trailheads-and-trail-parking, park-and-trail-signs, bicycle-route-signs, trail-counters-and-markers|`trailLinks`, name, length, width, slope and stations for posts|
|sport-running, sport-cycling, sport-cross-country-skiing, hobby-hiking-trails, collect-trail-completion, exercise-and-fitness-actions|`trailRoute`, stations for distance and `trailNear` for progress|
|dog-ownership-life, cyclist-traffic-behaviour, coyotes-and-foxes|page edges with trail IDs, `passing`, cycling access, class and surface. Dog and cyclist items must first move their actors from the fixed lines named above|

### Existing code

Keep `campus.streets`, its 7,344 rows and their order. In `src/` these files read the rows: `aerial.ts`, `city-bridge.ts`, `districts.ts`, `dog-walk.ts`, `environment-studio.ts`, `grass.ts`, `hud.ts`, `layout.ts`, `links.ts`, `park-flora.ts`, `park-lights.ts`, `park-pavilions.ts`, `park-planting.ts`, `paths.ts`, `physics.ts`, `rail-line.ts`, `reading.ts`, `site.ts`, `sound.ts`, `stalls.ts`, `waterloop.ts`, `things/ground-surfaces/ring.ts` and `things/junction-control-and-signal-timing/plan.ts`. The builders `tools/surfaces.mjs`, `tools/path-grade.mjs`, `tools/things/ground-surfaces/record.mjs` and `pack.mjs`, `municipal.mjs` and `coverage.mjs` in `tools/things/navigation/` read them too. `src/path-key.ts` hashes their coordinates. Moving a line would change residents' routes and seeds. Attach a trail ID beside each matched line and replace only the drawn ground and contacts of the matched interval.

**Trails already built by hand.** `src/west-connector.ts` holds the Clair Lake part of the West Connector, assets 10135053 and 10137965: a 3.2 m asphalt path, a 2.9 m approach and a yellow line traced from the 2026 aerial. `tools/surfaces.mjs` draws it, together with `laurelApron` and `laurelFork`, and `src/waterloop.ts` paints the Waterloop line. Import these outlines as `observed` runs with their present shape, width and yellow line. The evidence rule for centre lines does not remove them. Milestone 1 works on the separate Waterloo Park stretch of the West Connector.

`tools/map.mjs`, `tools/walks.mjs`, `tools/park.mjs`, `tools/path-grade.mjs`, `tools/streets-detail.mjs` and `tools/streets-cycle.mjs` keep producing the lines. `tools/map.mjs` needs source files that are not in the repository, so do not plan on running it. A trail `Grade` overrides the height that `path-grade.mjs` baked into the map. `src/trail.ts`, `src/trail-host.ts` and `public/assets/trail.glb` are a scripted encounter near (780, 264). They depend on that location, so keep the height there within 0.02 m. Keep the Two Row Path and the park promenade with their owners. Delete nothing. After each milestone run `walkways`, `trail`, `two-row-path`, `dog-walk`, `terrain`, `park`, `west-connector` and `laurel-apron` in `tests/`, `ground`, `map` and `ring` in `src/things/ground-surfaces/`, and `navigation` in `tools/things/navigation/`. All are `.test.mjs` files.

## Coverage

|Waterloo surface|Rows|km|Kitchener surface|Rows|km|
|---|---|---|---|---|---|
|Asphalt|1,286|146.23|Asphalt|2,025|150.42|
|Mulch|86|19.09|Stone dust|887|80.00|
|Stone dust|115|18.58|Concrete|1,024|15.02|
|Concrete|116|4.25|Gravel|111|11.63|
|Varies|14|1.97|Natural|93|11.54|
|Bridge and wood|45|0.91|Chip seal|24|2.20|
|Grass|4|0.40|Unrecorded|19|2.10|
|Brick and unrecorded|3|0.24|Wood and steel|54|1.43|
| | | |Painted asphalt, pavers and virtual|88|1.56|
|**Total**|**1,669**|**191.69**|**Total**|**4,325**|**275.90**|

By class, Waterloo has 69.15 km of multi-use trail, 54.96 km of multi-use path, 48.82 km of recreational trail and 18.75 km of walkway. Kitchener has 96.04 km of major trail, 92.62 km of MUT, 74.96 km of BMUT, 11.02 km of minor trail, 1.21 km of crossride and 0.06 km of links. The wishlist's 181 km for Waterloo is the 2024 edition. Its other Kitchener figures match this table after rounding, except that natural surface is 11.54 km.

The rows occupy 1,698 map tiles of 256 m. The busiest is tile 3_1 in Waterloo Park with 1,960 m. Of the 141 tiles playable today, 280 Waterloo rows enter them with 27.60 km, and no Kitchener row does. The rest is compiled and checked offline, and appears when a later map build adds those tiles. The streaming service exists, but the map has pages for 141 tiles only.

Kitchener's named routes in the layer are Walter Bean (26.20 km), Iron Horse (5.33 km), Dominic Cardillo (3.87 km), Spurline (1.04 km) and Trillium (0.25 km). Waterloo's `TRAIL_NAME` includes the Trans Canada, Laurel, Waterloop, Iron Horse, University of Waterloo and West Connector trails.

## Art direction

- **Silhouette.** A trail lies in the land. From standing height the shoulder and the slight crossfall show, and no trail casts an outline above the grass.
- **Asphalt.** Use the library's used and worn states according to wear. Older trails are paler than roads and have more fine cracks. Do not add tyre-dark wheel paths.
- **Stone dust.** Use a fine, dense, matt surface with stones of 1 to 6 mm and occasional 10 mm stones towards the edge. Close up it reads as particles. At 10 m it is smooth and pale with lighter trodden lines.
- **Edges.** Show grass blades overlapping diffuse edges, short bare patches up to 1 m wide on `community` runs, and leaf litter only through its own item.
- **Text and markings.** There is none except the yellow line.
- **Reference to render beside.** Use the bench on the campus from the art reference set for scale, and the approved bay for asphalt and concrete. Compare stone dust with the Dust and Laurel aerial squares by layout and relative brightness, not by absolute colour.
- **Triangles.** Use six strips across, two shoulders and four across the surface, with two triangles per strip every 2 m. That is 6 triangles per metre. The busiest tile needs 1,960 × 6 = 11,760. Cap trails at 16,384 per tile, which leaves 4,624 for joins and is one quarter of the 65,536 that ground-surfaces allows. These are chosen limits, not measurements. The 65,536 is shared with everything else ground-surfaces adds, so first read `extra` for each tile from `walk.groundQA.stats()` and report what is free. The current 27.60 km needs about 165,600.
- **Draw calls.** Add none of its own. Trails stay inside the ground meshes, within the three submissions per tile that the ground-surfaces spec allows. Placeholder decks are the exception, with one call per visible deck.
- **Texture memory.** Zero private MB. The finishes use the library's shared ASTC 4 × 4 or BC7 arrays, 7 MB in total, already counted there.
- **Data.** Store at most 24 bytes per station. The two layers need 242,778 stations at 2 m, so 5.83 MB for both cities. Vertices and changes may add 25%, for a chosen limit of 7.3 MB. The current map alone needs about 13,800 stations, or 0.33 MB, before that addition, and loads at the start. Trail outlines also enlarge the ground pages, which hold 7,578,230 bytes in 141 files today. Record the new total; the growth has not been measured.
- **Distance.** Far tiles may merge flat strips of the same finish. Keep width, edge shape, colour and trodden lines. From the fast-travel flight the reduced and full versions must look the same.
- **Startup time.** `Ground.grade` tests every 2 m cell in each grade's box with 81 samples. A 64 m piece has a box of at most 64 × 64 m, or 1,024 cells, before the tie bands widen it. The current map needs 27,600 / 64, rounded up to 432 pieces, so this bound is 432 × 1,024 × 81 = 35.8 million samples. It has not been timed. Measure `Plan` construction before and after on the first ten runs. If the whole map would add more than 100 ms, a chosen limit of about six frames, use shorter pieces or save the tested cells in the build.

## Milestones

```json
[
  {"title":"Build the Waterloo Park West Connector and its asphalt join","goal":"Lock both city layers, reconcile the runs around Dust and Fork, and bake stone dust and asphalt with traced width, slope, crossfall, edges and grit into the ground pages, with finishes in the ground shader, trail contacts, the level fixture, QA controls and capture adapter."},
  {"title":"Connect boulevard paths, links and the network","goal":"Fit the Phillip Street, Westmount and Combermere runs to curbs, driveways, fences and crossings, and publish sections, links, cycling access and walking edges in the navigation pages without duplicating the campus lines."},
  {"title":"Finish every trail in the current map","goal":"Resolve all Waterloo rows that enter the playable tiles, including Laurel, with wear, structures, the hand-built Clair Lake and Laurel pieces, retained callers, streaming recovery and matching reduced detail."},
  {"title":"Finish both cities","goal":"Compile, reconcile and check every Waterloo and Kitchener row and tile, publish the named routes and list every unresolved structure or source conflict."}
]
```

## Acceptance checks

### Setup

No check has been performed, because nothing in this item is built. The six poses and the level patch were visited in the game at revision d59661e5. Each is on open, dry ground with the full 4.85 m camera arm clear, and the scripted walks over today's ground end within 0.01 m of the places given below. The Combermere walk works only with traffic removed: at this revision the physics clock stops, and the student cannot move, when every vehicle left in it stands in an unloaded area. From above, trees hide part of the path at Westmount and most of it at Combermere. Heights marked "grid" come from `ground.bin` alone, before finished surfaces.

Use Ralph in the capture harness (`tools/things/capture-harness/run.mjs`) with Chrome on Metal, viewport 1,440 by 900 and scale 1. Set `when` to `2026-10-06T13:00:00-04:00`, `sky` to `Clear`, `seed` to 713 and `wait` to `game`, `fonts`, `terrain`, `pose` and `multi-use-trails/ready`. The harness takes both the date and minute 780 from `when`, and answers live conditions with none. Replacing `Date.now` alone would not set the game's clock. The player camera has a 55° vertical lens. The harness's fixed cameras, used for Wide and Flight, have 56°. Remove traffic, residents and animals through the adapter unless a check adds them. By hand, open `?qa`, await `walk.go(x, z, yaw, pitch)`, which already loads the ground, updates and draws, then call `walk.freeze()`.

Milestone 1 delivers `walk.trailQA` with `reset`, `pose`, `section`, `contact`, `patch`, `wear`, `detail` and `stats`. It needs a getter in the `walk` object in `src/main.ts`, like the one for `groundQA`. `walk.trail` is already the scripted encounter, so leave that name alone. Milestone 1 also delivers `registerCapture('multi-use-trails', adapter)`. Milestone 2 adds `actor` and `gate`. Milestone 3 adds `scan`. The recording camera is separate from the player and stays at its starting position unless stated.

**Level patch.** Milestone 1's `fixture` command bakes a level lawn 64 m by 16 m centred at (404, 500), height 2.59 m, with test runs along its long, east-west axis. `patch` moves the player there. In the map data that area is all lawn, with no building, water or collision, and rises from 1.70 to 3.48 m. Serve the fixture folder in place of the shipped assets. The patch pose is (390, 500), yaw −1.570796, pitch 0.48, facing east, with its eye at (385.70, 500).

Player poses use pitch 0.48. The recording eye is 4.302 m behind the feet and 3.620 m above them.

|Name|Feet (east, south)|Yaw|Eye (east, south)|Grid height|
|---|---|---|---|---|
|Dust|366.90, 496.11|2.842961|368.17, 492.00|1.906 m|
|Fork|667.27, 206.63|−0.555907|665.00, 210.28|−2.300 m|
|Phillip|306.69, −497.92|−2.644265|304.64, −501.70|7.652 m|
|Westmount|−115.04, 548.01|1.001766|−111.42, 550.33|−0.190 m|
|Combermere|−1107.08, 729.01|−2.640817|−1109.15, 725.24|8.577 m|
|Laurel|−983.09, −597.76|0.695300|−980.33, −594.46|4.874 m|

"Wide" is 30 m above and 15 m south of the same feet, yaw 0 and pitch atan(2) = 1.107149. "Flight" is 150 m above and 75 m south with the same angles.

"Short walk" holds W from 0 to 1.5 s and records until 2.0 s. The controller reaches 1.93 m/s in 0.30 s and stops in 0.20 s, so level distance is 1.93 × T − 0.0965 = 2.799 m. "Long walk" holds W from 0 to 4.5 s and records until 5.0 s: 1.93 × 4.5 − 0.0965 = 8.589 m. "Entrance walk" holds W from 0 to 7.0 s and records until 7.5 s: 13.414 m. Horizontal distance on a slope is multiplied by its cosine. Harness ticks are 60 per second, so W goes up at ticks 90, 270 and 420.

1. Milestone 1. **Stone dust from the player camera.** At Dust, capture at 0 s, then do the short walk. Expect one pale path through grass, 1.65 ± 0.20 m wide at the feet, with uneven grass edges and one lighter trodden line. The feet end within 0.02 m of (366.078, 498.781), because the 5% slope gives 2.795 m and 496.11 + 0.9557 × 2.795 = 498.781. `trailQA.contact` gives `stoneDust` at every footstep inside the edges, and the ground hit there has code 2 and a `trail-` part. The footstep sound is still grass until `ground-material-behaviour` ships. The slope at the start is 5.0 ± 1.0% uphill in the walking direction, from the grid heights 2.5 m either side.

2. Milestone 1. **Wide view of the same path.** Capture Wide at Dust. Expect a path that varies in width along its length and is wider towards the north, as in the 2026 aerial. No straight ribbon edge longer than 4 m may appear, and no trace of today's 2.25 m strip, part `line-2435`, may show beneath or beside it. The bench-like object about 15 m to the south-east belongs to its own item and is not required.

3. Milestone 1. **Edge case: joining asphalt.** At Fork, do the long walk. The run starts on the branch, 8.0 m from the main path's centre line. The feet end within 0.05 m of (671.802, 199.335), from 667.27 + 0.5277 × 8.589 and 206.63 − 0.8494 × 8.589. In today's pages the asphalt lies from 4.85 to 9.00 m along this line, so the walk ends on it. Holding W for 5 s would cross it onto grass. Expect `trailQA.contact` to give `stoneDust`, then `asphalt`, with one change and no return. Beyond the slope itself, the height never steps by more than 0.005 m between neighbouring samples 0.05 m apart. Grit covers 35 ± 5% of the asphalt beside the join and none beyond 4 m. The records keep Stonedust as `recordedSurface` for both 10220454 and 10205105.

4. Milestone 1. **Section arithmetic.** Use a 60 m straight run of 3.0 m asphalt on the level patch. The bump and slope cases run in `cli.mjs check` on compiled sections and need no drawing. Expect 30 intervals and 31 stations. At 2% crossfall the edges are at +0.030 and −0.030 m, and the outer shoulder edges are at −0.010 and −0.070 m, each within 0.001 m. Raise the survey by 0.30 m at the middle station. Expect 0.200 m there, 0.067 m at the next station and 0.033 m at the one after. Change the surface to stone dust. Expect 0.30 − 0.05 = 0.250 m in the middle, 0.050 m at the next station, where the limit cuts 0.067 m, and 0.033 m at the one after. Give the run a constant 5% slope with no bump. Expect no change from the survey.

5. Milestone 2. **Boulevard path from the player camera.** At Phillip, capture at 0 s, then do the short walk. The feet end within 0.02 m of (308.025, −495.461). In the map data the parking entrance, service row 1463, covers this line only from 3.54 to 11.34 m, so the short walk stops before it. Reset and do the entrance walk, which ends within 0.05 m of (313.089, −486.131) on the far side. Expect a 3.0 ± 0.2 m asphalt path that stays on `trail-` parts of asset 10302334 for the whole walk, level across the entrance, with no grass, curb or driveway surface inside it. If the aerial trace moves the path or the entrance, record the new distances with the trace and use those. The yellow line is present north-west of the entrance and absent inside it. Exactly one surface owner answers for asset 10302334.

6. Milestone 2. **Wide view and curb-faced edge case.** Capture Wide at Phillip, then Wide at Westmount. At Phillip expect a separate strip between curb and path outside the entrance. Today's pages have about 1.2 m of lawn between the road and a 2.25 m path at Westmount. After this milestone expect asphalt 2.7 ± 0.2 m wide that meets the back of the curb with no strip and with grass only on the outer side. Sweep a 0.05 m probe across the back of the curb and expect no height step greater than 0.005 m.

7. Milestone 2. **Link between fences.** At Combermere, capture the player view and do the short walk. Expect a paved link 2.1 ± 0.3 m wide centred on asset 10137845, with the record marked `interpreted` or `inferred` because trees hide this point from above. The feet end within 0.02 m of (−1105.736, 731.466). The old concrete-coloured strip, part `line-815`, which today lies from 0.30 m left to 1.95 m right of the feet, must be gone.

8. Milestone 2. **Network edge cases.** Use the fixture's 20 m run from (394, 500) to (414, 500), as a page edge, and one walker with radius 0.30 m and `pace: 1`, moved by `trailQA.actor` through `navigation.plan`. The default pace of 1.33 m/s would arrive too early. With 3.0 m clear, expect arrival in 20 s within one tick. Use `gate` to place posts that leave 0.600 m and expect `unreachable`. Leave 0.601 m and expect a route. `passing` is false at 2.39 m and true at 2.40 m. `emergency` is false at 2.99 m and true at 3.00 m. Cycling access is false at 1.19 m and true at 1.20 m. Plan with mode `drive` between the same ends and expect no edge of this run in any answer. Close the edge with `change` while the walker is 5 m along it. The fixture has no other way round, so expect the trip to end as `unreachable` with the walker standing on the ground. Reopen it, call `plan` again and expect arrival. In the shipped pages, expect exactly one walking edge at each point of assets 10302334, 10205083 and 10137845.

9. Milestone 3. **Source conflict from the player camera.** At Laurel, capture and do the short walk. Expect beige stone dust 2.5 ± 0.2 m wide, two lighter lines and grass on both sides, mown on the north-east. The feet end within 0.02 m of (−984.883, −599.909). Expect `stoneDust` from `trailQA.contact` and `recordedSurface` Asphalt.

10. Milestone 3. **Everything in the current map.** Run `scan` over the 141 tiles. Expect all 280 entering Waterloo rows to be built, aliased or listed with a reason, for 27.60 km against the same data edition within 0.1%. Expect no trail surface inside a building, no overlap with a carriageway except at a declared crossing, identical vertices on both sides of every tile border, and contact heights within 0.001 m of the drawn triangles at the corners, edge midpoints and centre of each triangle. Capture Wide at Laurel, Fork and Dust. Confirm that the Clair Lake outline and yellow line equal the exports of `src/west-connector.ts`. Run the tests named under Existing code and expect the same results as before the change.

11. Milestone 3. **Failure and wear edge cases.** Run the failure part in an ordinary `?qa` page, because the 45 s limit is real time and the harness replaces timers. Stand at Laurel. Make the test browser hold the answer for `/assets/things/ground-surfaces/1_1.bin`, then call `walk.go` for Dust. Expect `walk.go` to reject, the player and ground at Laurel unchanged, and no `trailReady` for 1_1. Expect the page request to fail between 45 and 47 s after it began and not before. Let the page load and call `walk.go` again: expect arrival with one publication of 1_1. Answer the held request afterwards and expect it to be discarded. For wear, compile the fixture's asphalt run at 0, 0.5 and 1. Expect mean crack spacing of 12, 8 and 4 m within 10% over 240 m of compiled stations, and draw the first 60 m. Reload twice and expect identical crack positions. For a run installed on 1 January 2022, expect wear 0.8 × 4.76 / 25 = 0.15 on the test date.

12. Milestone 4. **Both cities.** Run `scan` offline over all rows in ascending and then descending order. With the editions named in References, expect 1,669 Waterloo and 4,325 Kitchener inputs, 73 crossrides passed on, 3 virtual links without surface, and identical digests from both orders. Every one of the 59 retired Waterloo IDs has a decision. Every structure, `Varies` row and unusable row appears in a report. A newer edition may change the counts, and each difference must then be listed by ID. Expect at most 16,384 trail triangles in any tile and at most 7.3 MB of data.

13. Milestone 4. **Kitchener player view, wide view and edge case.** Build two real Kitchener profiles as flat runs on the level patch. Row 397120 on Victoria Street North is 3.5 m BMUT asphalt, condition GOOD and installed in 2020. Expect edges at ±1.75 m with heights ±0.035 m, wear 0.15 and a yellow line on the last 10 m before a crossing. Row 5029 near Riverview Place is 3.0 m stone dust, condition FAIR. Expect wear 0.45, two trodden lines and no yellow line. Capture both from the patch pose and from Wide above it. As the edge case, compile stair row 49959 and expect a closed gap 11.19 ± 0.02 m long with a reason and no sloped surface. When Kitchener tiles are playable, repeat the first two at their own locations. Until then, list that as pending.

14. Milestones 1 to 4. **Reduced detail.** At every pose delivered so far, and at Flight above it, freeze the scene and use `trailQA.detail` to capture full detail and automatic detail from the same camera. The overview must take trail colours from the part table, because today it colours by ground code alone. Every pixel must differ by at most 2 of 255 in each colour channel. Move the camera from Wide to Flight and back over 2 s each way, with a pair every 0.1 s, giving 21 pairs per direction. The same limit applies to every pair.

15. Milestones 1 to 4. **Performance.** Do this in an ordinary `?qa` page, not in the harness, which replaces `performance.now()`. Build one asset folder with trails and one without, and open each in turn, three times each. At each delivered player pose and its Wide view, draw 5 warm-up frames, then time 20 with `performance.now()` around `walk.render()` followed by a one-pixel read at (720, 450). Use the 10th sorted value as the median and the 19th as the 95th percentile. Trails may add at most 0.3 ms to the median and 0.5 ms to the 95th percentile. These are chosen as small shares of the 2 ms and 4 ms that ground-surfaces allows itself, and trails have not been timed. Today's Dust view takes about 13.7 and 15.4 ms on another Mac. First compare the folder without trails against itself. If that difference exceeds 0.3 ms, use more frames before judging. Read `walk.info().calls` and `.triangles` straight after a draw. Expect no added calls, apart from placeholder decks, and no more than 16,384 added triangles per visible tile. Record the startup time and page bytes named in Art direction.

## Out of scope

- Stone size, mud, ruts, dust, wet darkening and final unpaved colours: `unpaved-ground` and `ground-material-behaviour`.
- Bridge, boardwalk, underpass and stair structures: `footbridges`, `boardwalks`, `underpasses-and-tunnels`, `road-bridges` and `outdoor-stairs`.
- Crossing paint, crossrides and who may cross: `crosswalks`, `lane-and-road-markings` and the street crossing items.
- Tactile plates and curb ramps: `curb-ramps-and-tactile`.
- Bollards, gates, fences, lamps, benches, counters and signs: their own items, placed with the stations supplied here.
- The detailed character of each named trail, woodland path and walkway: the named-trail items, `nature-trails` and `neighbourhood-walkways`.
- Sidewalks and on-road bike lanes or cycle tracks: `sidewalks` and `bike-lanes-and-cycle-tracks`.
- Snow depth and clearing: `snow-cover-accumulation` and `snow-clearing`, using the `winter` field.
- How many people use a trail and how they behave: `ambient-population-density`, `cyclist-traffic-behaviour`, `dog-ownership-life` and the sport items.
- Riding physics, police decisions and wanted levels: `bicycle-riding`, `police-response` and `wanted-level`.
