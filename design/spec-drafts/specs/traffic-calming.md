# Traffic calming

## Summary

Build the real speed humps, speed tables, cushions, raised crosswalks, raised intersections, lot bumps, bump-outs, chokers and road narrowings of Waterloo and Kitchener. Each raised device is part of the road surface, with its own length, height, ramps and paint, so wheels, feet and cycles all meet the same shape. Taken at 25 to 30 km/h a hump rocks the car gently. Taken faster it jolts, a heavily loaded car hits its bump stops and scrapes, and at 100 km/h the car leaves the ground and lands hard. Resident drivers brake before a device and speed up after it.

No road in the game is raised today. Ring Road is drawn flat across its four mapped humps, and the ten pairs of yellow speed cushions on the Luther Village drives are only paint. The first milestone puts one real hump in the road, and the last places every surveyed device in both cities.

## References

All pages were read on 23 and 24 December 2026.

**Where the devices are**

- [Kitchener Traffic_Calming](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Calming/FeatureServer/0), edited 14 December 2026: 425 active rows with a line across the road, a type, a street and sometimes an install year. The locked copy is in `tools/things/street-furniture-survey/placements/traffic-calming/`.
- [Kitchener Traffic_Markings](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Markings/FeatureServer/0): 568 active `SPEED HUMP` rows. Each is one painted triangle, traced along the direction of travel, with a median length of 1.05 m. They give the position and count of the paint.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL: 257 `traffic_calming` elements, 108 in Waterloo and 149 in Kitchener, from the same locked folder. Waterloo publishes no layer of its own.
- [Kitchener traffic calming](https://www.kitchener.ca/en/roads-and-cycling/traffic-calming.aspx) and [Waterloo traffic calming](https://www.waterloo.ca/roads-and-cycling/road-safety/traffic-calming/) name the tools each city uses. Neither gives a height or a length.
- [Kitchener Vision Zero update](https://www.kitchener.ca/news/posts/kitchener-s-streets-are-slower-safer-as-vision-zero-work-continues/): 18 hot spots were treated, with 30 raised measures. The layer marks these rows in `SUBCATEGORY`.

**What they look like here**

- [Kitchener aerial imagery, 2025 and 2026](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2026_Aerial_Imagery/MapServer), CC BY-NC-ND, for checking only and never shipped. I measured from 800-pixel exports. Kitchener's humps are flat-topped and 7.0 m long, not the common 4 m kind: Sims Estate Drive 7.0 m, Bankside Drive 7.04 m and Greenbrook Drive 7.0 m, with ramps of about 2.2 m. Its cushions are 6.7 to 7.2 m long and 2.9 to 3.2 m wide, one per lane. Each approach lane carries two solid white triangles.
- [Waterloo spring 2026 aerial](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer): Ring Road's hump at node 1585304159 is 3.7 to 3.9 m long with dark cut edges and small faded triangles. Lot humps beside Columbia Street West have two yellow ramp bands 3.3 m apart. A lot bump is one yellow band 1.0 m by 5.4 m. Woolwich Street has concrete tables 7.0 m long. Neilson Avenue at Ellis Crescent North is a whole raised concrete intersection.

**Heights and layout**

- [Kingston Traffic Calming Guidelines](https://www.cityofkingston.ca/media/iqjjsrru/transportation_guideline_trafficcalming.pdf), 15 July 2024, which quotes the Canadian Guide to Traffic Calming: tables 80 mm high with a 3.0 m flat top and 7.0 m overall, raised crosswalks 6.5 m long and 80 mm high with ramps of at least 1.5 m, raised intersections with 2.0 m ramps, bump-outs 5 to 7 m long at a corner and at least 7 m in midblock, and 3.0 m lanes beside them.
- [Toronto T-504.02](https://www.toronto.ca/wp-content/uploads/2026/09/9057-ecs-specs-roadwd-T-504.02-Rev5-Sep2026.pdf), September 2026: a sinusoidal hump 4.0 m long and 75 mm high, with a height for every 0.125 m, meant for 30 km/h. [T-504.03](https://www.toronto.ca/wp-content/uploads/2026/09/9860-ecs-specs-roadad-T-504.03-Rev0-Sep2024.pdf) gives cushions a 0.25 m side slope.
- [Toronto raised crosswalk guideline](https://www.toronto.ca/wp-content/uploads/2021/01/8f22-ecs-specs-roaddg-raised-crosswalk-intersection-guideline-Jan2020.pdf), January 2020: arrows on the ramps, zebra on the flat top, tactile plates at both ends.

**What happens to a car**

- [TRL LR597](https://www.trl.co.uk/uploads/trl/documents/LR597.pdf), 1973. High-speed film at 150 frames per second of a Mini at 32 km/h shows real wheels leaving the road: 0.09 s in front and 0.15 s behind over a hump 1.22 m long and 0.10 m high, 0.07 s in front over one 2.44 m long, and none over one 3.66 m long. Its Table 5 follows 133 cars over one hump: 45.6 km/h at 100 m before it, 37.4 at 50 m, 31.9 at 25 m, 18.5 on it, then 27.2, 32.8 and 40.6 at the same distances after. It also warns that short bumps at speed drive the suspension into its bump stops.
- [TRL417](https://www.trl.co.uk/uploads/trl/documents/TRL417.pdf), 1999. Figure 7b, read from the chart: over a sinusoidal hump 3.7 m long and 75 mm high a car passenger feels about 0.24 g at 24 km/h, 0.45 g at 48 and 0.6 g at 64. Over an 8 m flat-top with 1 m ramps it is about 0.3, 0.8 and 0.95 g. A midibus and a full-size bus grounded on some of the profiles.
- [TRL614](https://www.trl.co.uk/uploads/trl/documents/TRL614(1).pdf), 2004: occupants accept about 0.7 g at most.
- GTA V sets the feel of a landing. The clip counts belong to [vehicle handling](vehicle-handling-physics.md): a [police car jump](https://tenor.com/view/gta5-cop-car-stunt-spin-gif-20783248) of 17 March 2021 at 20 frames per second touches down at frame 116 and is level by frame 120, with no second bounce. Take that single, quick settle.

**In the game now**

- `src/things/physics-and-ragdoll/road.ts` finds the road under each wheel from the drawn ground triangles. A device that changes those triangles is felt with no extra wheel code.
- `src/things/ground-surfaces/index.ts` makes those triangles in `Surfaces.compile`, for a first load and for a later edit alike. Its `stageGround` only blends known kerb runs and throws `Unknown run` for anything else, so nothing today can raise a road.
- `src/streets-paint.ts` lays paint 0.02 m above `Ground.at`, not above the drawn triangles. The yellow line at the first hump would be buried under it.
- `src/west-villa-gardens.ts`, function `streets`, paints ten crossings at Luther Village. Each is a pair of yellow patches 0.79 m long and 2.35 m wide on flat road. A comment calls them shallow speed cushions. OpenStreetMap has no node within 490 m of them.
- `src/traffic.ts` gives each `Lane` a speed per segment. No driver, wheel or walker knows about humps. The survey tools hold the records, but `layersFor('traffic-calming')` throws, because that family is shared, and the published layer lacks 149 Kitchener rows and every OpenStreetMap element.

## Player experience

**Walking.** I walk up Ring Road and see a dark band across the lanes, cut into older, greyer asphalt, with worn white triangles pointing up its near slope. As I cross it my feet follow the rise. There is no step, no prompt and no change of pace. The gutter still runs past its end, so rain does not pond against it.

**Watching traffic.** A car comes at 29 km/h, its brake lamps glow, its nose rises, dips and rises again as the back wheels follow, and it pulls away. The next car does the same at a slightly different speed.

**Driving slowly.** At 25 km/h the car rocks once over the front axle and once over the rear. I keep steering the whole time.

**Driving too fast.** At 50 km/h I get two sharp thumps and the horizon jumps. With three passengers in an old sedan the back end hits its stops and I hear metal knock. A loaded pickup scrapes and throws a few sparks.

**Launching.** On an empty road I hold 100 km/h at a table. The road drops away, the engine note rises, and for a third of a second no wheel touches. I land about 9 m further on. The springs squash almost flat, the car settles once, and I can steer again at once.

**On a narrowed street.** Grass bulges out from both sides and the road pinches to two tight lanes. On foot it is a shorter crossing. In a car I either thread it or climb the kerb.

**The camera** is always the normal player camera. It follows the body through its own smoothing. Nothing in this item shakes, cuts or slows it, and no message appears.

**A good version** feels different at 25, 50 and 100 km/h with no visible switch between them, and the drawn hump and the felt hump are the same thing. **A bad version** shows any of these: paint on a flat road, a hump the car sinks into, a wheel that clips a vertical edge, a car stopped dead by its own underside, a gentle crossing that still jumps, a bus that flies, a car that bounces three times, traffic that brakes to a stop at a hump or ignores it, a hump that dams the gutter, or triangles that point the wrong way.

## Behaviour and numbers

### The shapes

Let `x` be distance along travel from the toe, `L` the length, `h` the height and `r` the length of one ramp. A ramp uses the raised cosine `h · (1 − cos(πx ÷ r)) ÷ 2`, so it leaves the road and meets the top with no corner. Its steepest slope is `πh ÷ 2r`.

|Kind|L m|h mm|r m|Flat top m|Steepest slope|Basis|
|---|---|---|---|---|---|---|
|`table`, Kitchener hump|7.0|80|2.0|3.0|6.3%|Length measured, height and ramps from the Canadian guide|
|`hump`, Waterloo road hump|4.0|75|2.0|0|5.9%|Toronto T-504.02|
|`hump` on Ring Road|3.8|75|1.9|0|6.2%|Length measured, height from Toronto|
|`cushion`|7.0 × 3.0 wide|80|2.0|3.0|6.3%|Plan size measured, height as `table`|
|`crosswalk`, raised|6.6|80|1.6|3.4|7.9%|Driftwood Drive measured, height from the Canadian guide|
|`intersection`, raised|whole junction|80|2.0|inside the crosswalk lines|6.3%|Canadian guide|
|`lot-hump`, painted ramps|4.1|75|0.8|2.5|14.7%|Bands measured, height chosen as the road hump|
|`lot-bump`|1.0|75|0.5|0|23.6%|Band measured, height chosen from the LR597 limit of about 76 mm for short bumps|

No published drawing gives a Kitchener or Waterloo height. Mark every height above `inferred`. A measured height for one device replaces it for that device alone.

Slope of a table: π × 0.080 ÷ (2 × 2.0) = 0.063. The lot hump's band centres sit 4.1 − 0.8 = 3.3 m apart, as measured.

**Across the road.** A hump or table ends at the inner edge of the drawn gutter, so water still passes. Its last 0.60 m falls in a straight line to the road (chosen, close to Toronto's 0.7 m). The record gives the station along the road and the kerbs give the middle: node 13647854006 lies 1.1 m off it. On Ring Road at node 1585304159 the kerb lines are 4.47 and 4.28 m from the centre, and `curbSections` draws the gutter out to 0.36 m from each. So the hump is 8.75 − 0.72 = 8.03 m wide and at full height for 8.03 − 1.20 = 6.83 m. When the kerb item brings its 0.30 m pan, these become 8.15 and 6.95 m. A road with no kerb ends the slope 0.15 m inside the asphalt edge (chosen, so the edge does not break). A cushion's sides slope over 0.25 m. A raised crosswalk runs from kerb to kerb and meets the ramp's lip with no step, except for a covered channel over each gutter, as wide as the gutter (chosen).

**On a slope or crown.** Add the profile to the road's own surface along the surface normal. Do not make the top level. A `cushion` keeps the crown between its two sides.

**Use the clean road, not the bumped survey.** The surveyed ground already holds a faint smear of real humps. I compared heights with a straight line between points 6 m before and after each centre. The largest leftover rise was 0.022 to 0.025 m at three of the four Ring Road humps and 0.023 to 0.034 m at the four lot humps. Adding a full profile on top would make those humps up to 109 mm high.

- For each strip of a device, take the road height 6 m beyond the centre on both sides, or 2.5 m beyond each toe if that is longer. Join them with a straight line, blend to the survey over the outer 1 m, and put the profile on that line. The correction also fades to nothing over the last 0.60 m at each side, so the road still meets the gutter.
- Decide once for the whole device, from its worst strip, or two strips side by side could take different rules and leave a step. If the survey departs from the line by more than 60 mm, treat it as real grade: keep the survey, add the profile, and list the device in the report. Two devices do this now: MidCampus Drive (0.106 m) and node 1863661141 (0.062 m). A builder must look at both, because their rise may be the device itself.
- The fourth Ring Road hump lies in a dip of 0.016 m on a 4.2% grade and follows the first rule.
- Work these heights out offline and store them with the record. A streamed page holds only a small margin past its border, and a height query outside it throws `Missing height query`.

### Raising the drawn road

Milestone 1 adds one relief pass inside `ground-surfaces`. It is the only path.

1. Import the records for the loaded map as code, as `survey.ts` is imported. `src/main.ts` asks for the first tiles before it starts any feature, so records loaded in `setup` could miss them.
2. Run the pass last in `Surfaces.compile`. `Terrain.shape`, `stageTile` and `stageGround` all go through it. An earlier cut would be undone, because `compile` joins pieces that have the same owner.
3. Cut only asphalt faces, code 5, and any crossing slab the record names. Move the points onto the clean line plus the profile, and work out new normals.
4. Replace the old entries in the tile's `Faces`, never add to them. `Faces.locate` returns the highest face, so an old one left above the clean line would win.
5. Let `stageGround` accept `{owner: 'traffic-calming', id, blend}` for a known device, with 0 for flat and 1 for raised. Its commit, cancel, stale check and `groundChanged` then serve devices too. An unknown ID still throws.

`Plan.floor`, wheels, feet and the solver's `terrain/` triangles all read `Faces`, so they need no edit. `Ground.at` stays flat, which is right for the kerbs. Do not use a `Grade` in `src/layout.ts`. Its cuts follow the 2 m map grid and not the road, and 0.125 m cuts would cost 512 triangles for every 2 m square it touches.

**Mesh.** Cut every ramp at most 0.125 m apart along travel, Toronto's own table spacing, and a `lot-bump` at most 0.0625 m. A flat top needs no cuts. A table's tightest curve is 0.040 × (π ÷ 2)² = 0.099 per metre, so the mesh misses it by at most 0.099 × 0.125² ÷ 8 = 0.0002 m. The worst shape is the `lot-hump`: 0.0375 × (π ÷ 0.8)² = 0.578, or 0.0011 m.

### Which shape a record gets

1. A device seen in an aerial image or a dated photograph takes its type, length and paint from that image.
2. Otherwise a Kitchener `SPEED HUMP` is a `table`, a `SPEED CUSHION` is a `cushion`, and a `RAISED CROSSWALK` is a `crosswalk`.
3. An OpenStreetMap `hump` or `table` that is also a crossing, or has one within 5 m (chosen), is a `crosswalk`. Otherwise a `table` is a `table`, and a `hump` is a `hump` on a public road and a `lot-hump` in a car park or on a private lane. A `bump` is a `lot-bump`.
4. The ten Luther Village pairs are `cushion` records with the source `game paint`. They stay in review with today's paint on flat road until an image or a site photograph shows their height.
5. A Kitchener municipal record beats an OpenStreetMap element within 15 m. The element stays as an alias.

The centre is the middle of the record's line. Travel is the nearest road's direction there. Swap a line's two points and nothing may change.

**Cushions.** Group cushion records whose centres are under 10 m apart. This gives 50 crossings from 102 records. A 6 m rule gives 90, because at many sites a narrow centre median holds the pair apart. Each cushion is centred in its lane. A Kitchener cushion is wider than a bus's 2.1 m track, so no vehicle straddles it.

**Is it really there?** Every record has a `built` state with a source.

|Evidence|State|
|---|---|
|Seen in the newest image|`built`|
|Active record, never checked against an image|`built`, marked unchecked|
|Install year is the image's year and the image shows nothing|`built`, because the image may be older than the work|
|Record has no year or an earlier year, and the newest image clearly shows nothing|`absent`, listed for review|
|Labelled planned, and the image shows it|`built`|
|Labelled planned, no image|`planned`, not drawn|
|Real device, but the game's map has no road there|`unplaced`, not drawn|
|The images disagree with the record|`review`, not raised|

The four planned Apple Ridge Drive humps are `built`, because the 2025 image shows the one I opened. Check the other three. Morrison Road's crosswalk 56918 is `absent`, because the 2025 image shows plain road.

### Paint

This item sends exact outlines to the markings owner, which will draw them. That owner and its `stageMarkings` are not built. Until they are, milestone 1 draws the paint over a device itself, as one extra mesh per tile laid 0.02 m above the raised faces and cut at the same stations. `marking` in `src/streets.ts` skips its old strips within 6 m of a device, and this mesh redraws them. Each of the four Ring Road humps has one yellow line to redraw. When `stageMarkings` arrives, send it the same outlines and delete the mesh.

- **White triangles.** On each approach lane, solid triangles sit on the up ramp with their base at the toe and their point towards the top. Kitchener's are 0.70 m wide and 0.90 m long, two per lane, 1.35 m apart (all read from images, within 0.15 m). Where a Traffic_Markings row lies within 12 m, use its line as the triangle's axis and keep its painted year. Otherwise place the pattern. The rows miss 74 cushions, 33 humps and 12 crosswalks, yet the images show triangles on cushions too.
- **Ring Road.** Use the same pattern at 0.55 m by 0.80 m with 70% of the paint worn away at node 1585304159 (chosen to match the faded image). Node 1675294015 has four fresher triangles 1.2 m long.
- **Centre line.** It carries on over a hump or table and stops at a raised crosswalk's lines.
- **Raised crosswalks.** The crosswalks item, not built, will supply ladder or paired lines. Until then draw what the image shows. Ramp triangles sit outside them. Yield triangles are separate and stand further back.
- **Lots.** No game paint crosses any lot device today. Two yellow bands 0.80 m wide cover a `lot-hump`'s ramps. One band covers a `lot-bump`.

### Bump-outs, chokers and narrowings

These are kerbs, not raised road. This item supplies each outline and its filling, and the kerb owner builds the kerb.

- Trace the outline from the newest image, to 0.15 m, wherever the image is clear.
- Otherwise generate it. The bulb comes out 2.0 m (chosen, about one parked car). Reduce that so that the road keeps 6.0 m between kerbs, or two 3.0 m lanes. On a street `W` wide with bulbs on both sides the depth is `min(2.0, (W − 6.0) ÷ 2)`, so a 9.0 m street gets 1.5 m each side. Never go below 5.5 m in total.
- The straight face is 6 m long at a corner and 7 m in midblock, both from the Canadian guide. Each end returns over 4 m, the middle of the 3 to 5 m I measured, as two equal arcs. With 2.0 m of depth their radius is (4² + 2²) ÷ (4 × 2) = 2.5 m.
- Fill with grass, or with paving where the image shows it. The kerb is the ordinary 150 mm barrier kerb. It drops to a ramp only where the crossing owner asks.
- A choker is two facing bulbs. A `ROAD NARROWING` row uses the same builder. An end-to-end narrowing follows its traced edge.
- Centre medians are records only here. Pass all 26 to `medians-and-islands`, which owns their shape.

### Slow, jolt, bottom out, launch

Today every car uses one of four built-in bodies on the same soft springs with 0.20 m of bump travel (`wheels.ts`). They already follow the new ground, so milestone 1 rocks a car. The [handling item](vehicle-handling-physics.md) will replace them with the rows below, but none of it is built. I ran its written rows, springs, dampers and stops as a two-axle model in Node, crossing each profile at a steady speed. This was a prototype and not the game. Peaks are for the body at its centre of gravity. "Travel" is the largest share of bump travel used by either axle. At 48 to 64 km/h over a sinusoidal hump the average of its up and down peaks was within 0.15 g of TRL417's chart.

|Vehicle over a `table`|20 km/h|30|50|80|100|120|
|---|---|---|---|---|---|---|
|`sedan`, peak up g|0.21|0.24|0.38|0.88|3.0|7.0|
|`sedan`, travel|29%|37%|51%|62%|95%|hard stop|
|`sedan`, all wheels off, s|0|0|0|0|0.31|0.39|
|`exotic`, all wheels off, s|0|0|0|0.08|0.33|0.41|
|`oldsedan` with 3 passengers, travel|69%|90%|98%|99%|hard stop|hard stop|
|`pickup` with 800 kg, travel|79%|89%|hard stop|hard stop|hard stop|hard stop|
|`bus`, travel|29%|51%|60%|58%|59%|61%|

|Other shapes, `sedan`|Speed km/h|Peak up g|Travel|
|---|---|---|---|
|Ring Road `hump`|25|0.26|40%|
|Ring Road `hump`|50|0.37|49%|
|`crosswalk`|25|0.24|38%|
|`lot-hump`|15|0.28|40%|
|`lot-bump`|10|0.29|42%|
|`lot-bump`|50|1.12|69%|

These come from the shapes and the springs alone up to 60 km/h. This item adds no force there.

**Bottoming out** is a report and not a new force. `soft` means an axle passes 80% of its bump travel, where the handling item's rubber stop will start. `hard` means it reaches full travel while still closing, or the drawn underside comes within 5 mm of the device. In the prototype a pickup with 800 kg reached −0.009 m at 40 km/h, so it scrapes. A `sedan` with one person does not bottom below about 90 km/h. The underside must not catch the device: the handling item's milestone 8 will ignore ground less than 0.30 m above the loaded wheels, and a device is at most 0.08 m. Before that, the built-in body box sits only about 0.16 m up, so a hard-squashed car may touch.

**Launching** needs one small, chosen addition called crest lift. With springs alone no vehicle I ran had all wheels off the ground for more than 0.05 s, even at 150 km/h, because the suspension soaks up a long, low ramp. That is realistic but no launch. Crest lift gives the body some of the upward speed it would have if it followed the ramp without soaking it up.

- It applies once per crossing, when the centre of gravity passes the end of the up ramp, only if a wheel was loaded on that ramp and `r` is at least 1.0 m. Short bumps jolt and never launch.
- Target speed is `b · min(2.2 m/s, slope · v)`, with `slope` the ramp's steepest slope. `b` rises smoothly from 0 at 60 km/h to 1 at 100 km/h, times `min(1, (2.72 ÷ wheelbase)²)`. The curve is `t²(3 − 2t)` with `t = (km/h − 60) ÷ 40`.
- The change is the target minus the body's present upward speed, never below 0. Spread it over 6 steps of 1/120 s as a force at the centre of gravity along the road's normal. It adds no spin, no forward speed and no sideways speed.
- Sum for a `sedan` on a table at 100 km/h: 0.063 × 27.8 = 1.75 m/s. It already rises at 0.34, so the change is 1.41 m/s, and the force is 1,305 × 1.41 ÷ 0.05 = 36.8 kN for 0.05 s.
- The 2.2 m/s cap keeps the longest flight near 0.5 s: the `exotic` over a `crosswalk` at 150 km/h stays up for 0.48 s. The wheelbase term gives a bus 0.19 of the effect, so it stays down.

The start is chosen at 60 km/h, 10 over the usual limit. Kerbs, medians and ordinary dips never use it.

**Timeline for one crossing**, `sedan`, 100 km/h, with 0 s when the front wheels reach the toe: the nose rises from 0 s. The centre of gravity passes the first crest at (2.0 + 1.09) ÷ 27.8 = 0.11 s and crest lift runs to 0.16 s. All wheels are off for 0.31 s, 8.6 m, in which steering and brakes do nothing. Touchdown comes at 0.47 s with the front wheels 13.1 m past the toe, falling at 1.3 m/s. The springs reach 95% of travel and the body is level again within 0.6 s of touchdown, with no second flight. If the player brakes before the toe the speed at the crest decides. Letting go of W in the air changes nothing until the wheels land.

### Resident drivers

Chosen crossing speeds, from the TRL measurements (18 to 29 km/h over 75 mm humps with steeper ramps) and Toronto's 30 km/h target:

|Kind|km/h|Kind|km/h|
|---|---|---|---|
|`table`, `cushion`|30|`lot-hump`|15|
|`hump`, `crosswalk`, `intersection`|25|`lot-bump`|10|
|Choker or narrowing|40|||

- Multiply by the driver's trait, 0.85 to 1.15. `Traffic.spawn` has no trait. It draws `ratio` from 0.822 to 1.042, so use 0.85 + 0.30 × (ratio − 0.822) ÷ 0.22, and the driver item's own trait later. Every driver then crosses a 25 km/h hump below their own free speed on Ring Road.
- Multiply by 0.8 for a bus or a truck over 5 t. `Traffic` has neither today. If the lane is slower than the result, nothing changes.
- Before the toe the limit is `√(v² + 2 · 1.0 · d)`. LR597's drivers slowed from 31.9 to 18.5 km/h over the last 25 m, which is (8.86² − 5.14²) ÷ 50 = 1.04 m/s².
- Hold the crossing speed from the front axle reaching the toe until the rear axle leaves the far toe. Then the limit is `√(v² + 2 · 0.6 · d)` for 25 m, from (7.56² − 5.14²) ÷ 50 = 0.61 m/s². `Traffic` would otherwise pull away at 1.5 to 2.44.
- `Traffic` steers speed with (desired − v) × 4.33, so a car trails a falling limit by 1.0 ÷ 4.33 = 0.23 m/s and a rising one by 0.6 ÷ 4.33 = 0.14 m/s. Its brake lamps come on above 0.44 m/s², so they glow here.
- On a 50 km/h street braking for a table starts (13.89² − 8.33²) ÷ 2 = 61.7 m before it. On Ring Road, at 8.0 m/s, it starts (8.0² − 6.94²) ÷ 2 = 7.9 m before it.
- A driver who is fleeing or chasing ignores the crossing speeds but keeps to 60 km/h, so residents never launch themselves. Nobody flees in `Traffic` today. The driver item's milestone 6 adds it.
- Two devices less than 62 m apart need no special rule. The lower of the two limits applies at each point.

### People and cycles

People walk at their own pace. The steepest slope is 7.9% on a street and 23.6%, or 13°, on a `lot-bump`. The player's controller walks up to 40° and steps up to 0.20 m. A raised crosswalk adds no waiting rule of its own. Cycles ride over all of it. The one bike route in the game (`src/cycles.ts`) passes no closer than 73 m to a device, and `Traffic` has no riders. When some arrive, they slow to 15 km/h for a `lot-bump` (chosen) and otherwise keep their speed.

## States and edge cases

|State|Shown|Felt|
|---|---|---|
|`built`|Profile, paint, edges|Profile|
|`planned`, `absent`, `unplaced`, `review`|Today's road|Today's road|
|`worn`|Same profile, faded paint, cracked edges|Same|
|`removed` by an event or by roadworks|Milled patch, flush|Flat road|

- **Loading.** The profile and its collision are part of the tile, so they appear with it. Until then `paceLimit` returns no limit. Its paint mesh joins the scene in the same frame as the tile.
- **A later edit** goes through `stageGround`. If a car or a person stands on the device, wait until no wheel or foot is within 1 m of it, or 10 s, then lift or lower every body on it by the change in height below it and keep its speed.
- **Edits and page loads.** Each commit raises the ground revision. A page that was staged before it then throws `Stale ground` and is rolled back. So hold an edit while any tile in `terrain.pending` loads, and hold no page for longer than one edit.
- **An unloaded tile.** `stageGround` throws `Missing neighbour` if a tile the device touches is not loaded. Keep the new state in the record and stage it again when that tile returns, so the two halves never differ.
- **Failure.** Check every new vertex before the pass returns. If one is not a finite number, keep that device's old faces, report its ID and try once more when the page next loads. The offline compiler skips and lists a bad record. Neither the import nor the pass may throw: an error in the first tiles stops the game at its retry screen. The feature's `setup` may not throw either, because one feature that fails to start stops every feature.
- **Late results.** A result for an older ground revision is dropped.
- **Tile edges.** A device on a 256 m tile line has one record and one ID. Each tile builds its own half from the same stations. A tile that is not loaded has no ground at all, so a half device never ends against flat road. None of the fifteen devices placed now touches a tile line.
- **Overlaps.** Where a device meets a manhole cover, a catch basin or a rail, keep that object level with the raised surface by asking its owner for a new height. If the owner cannot move it, cut a flat pocket 0.10 m larger than the frame, with ramps of the same shape 0.30 m long. Never place a device across a rail. Report it.
- **One side only.** With the left wheels on a cushion and the right ones off it, a car leans at most atan(0.080 ÷ 1.55) = 3.0°. This falls out of the shape.
- **Stopping on top.** The car rests on its springs. The handling item's hold, its milestone 4, keeps it still.
- **Crossing backwards** is the same as forwards. Crossing at an angle lifts one wheel at a time. Crest lift uses the slope along the direction of travel, so at 45° it has 0.71 of the slope.
- **Two devices in a row.** Crest lift needs a loaded wheel on the second up ramp. A car that flies over that ramp gets nothing.
- **Landing on something.** The shared solver resolves a car that lands on a person, a car or a kerb, for both bodies. This item adds nothing to the result. A wall in the way stops the car as anywhere else.
- **Death, arrest or leaving the car in flight** ends this item's part. The body flies on.
- **Pause and slow frames.** Everything runs in solver steps. The same crossing at 30 and 60 frames per second gives the same result.
- **Snow and ice.** Snow lies on the profile and never fills it in. Ploughs clear it like the road and leave a thin strip of packed snow 0.3 m long at each toe (chosen). Ice changes grip and not shape. At 0.10 m of snow the paint is hidden and drivers still slow, because the sign and the shape remain.
- **Rain.** The gutter gap stays open. A low side may hold a puddle if the puddle owner places one.
- **Night.** Paint reflects headlights through the markings owner. The hump casts a short shadow from low lamps.
- **Saving.** The feature's `save()` returns only the devices whose state or paint an event changed, by ID, with `version` 1. `accepts` checks the shape, and `setup` skips an unknown ID or state. After a change call `ctx.checkpoint()`. `setup` runs beside the first tile loads. It writes a saved state into the record, and makes one edit if the tile is already drawn, before the loading screen clears. A crossing in progress is not saved.
- **Roadworks** may cover or remove a device through `stageDevice`. Restoring it brings back the same record.
- **Private lots.** The same rules apply. Nobody checks the player's right to drive there.

## Interfaces

Code goes in `src/things/traffic-calming/`: `shapes.ts` (pure profiles), `records.ts` (written by the compiler, loaded map only), `pace.ts`, `crossing.ts`, `qa.ts` and `thing.ts`. The compiler and the full two-city report go in `tools/things/traffic-calming/`. There is no model, so there is no GLB.

### Provided

- `calmingIn(bounds, level, revision)`: read-only records in ID order. Each has `id`, `aliases`, `city`, `kind`, `centre`, `travel` (one or two directions), `level`, `length`, `width`, `height`, `ramp`, `outline`, `lanes`, `state`, `installed`, `evidence` per field, `street` and `private`. `calmingAt(id, revision)` returns one or null.
- `profileAt(id, x, z)`: height above the clean road, slope and part (`ramp`, `top`, `side`, `none`).
- `paceLimit(lane, s, row, trait, fleeing)`: the speed limit at a station, before, on or after a device, or infinity. It is pure, so a driver may ask for any distance ahead.
- `crestForce(handle, body, dt)`: the force for this step, or zero.
- `stageDevice(base, parts, signal)`: commit and cancel, for measured shapes, removal and restoring. An unknown ID, kind or state throws before anything is staged.
- `calmingReady(keys, revision)`, `calmingChanged` and `calmingFailed`. Each fires once per revision and is replayed to a late subscriber. `calmingFailed` is new here: `ground-surfaces` has `groundChanged` and `groundReady` and no failure event.
- `on('crossed' | 'bottomed' | 'launched' | 'landed')`: device, handle, speed, axle, `soft` or `hard`, peak travel, closing speed, point and step. One `bottomed` per axle and crossing, and at most one `launched` and one `landed`. The last two are the handling item's `takeoff` and `land` with a device added, so flight is judged in one place. `on` throws for any other name. Listeners run after the solver step, and one that throws is reported and does not stop the rest.

### Used, and who decides

|Item|Split|Until it is built|
|---|---|---|
|[Ground surfaces](ground-surfaces.md)|Owns the triangles and contact. This item supplies records and profiles|Built. Milestone 1 adds the relief pass and the device IDs in `stageGround`|
|[Kerbs and gutters](curbs-and-gutters.md)|Owns every kerb. This item sends bulb outlines through `stageCurbEdit` and reads `curbSection` for the pan|Neither call is built. Milestone 6 waits for them. Humps use the drawn kerbs|
|[Lane and road markings](lane-and-road-markings.md)|Owns all paint. Outlines go through `stageMarkings`. A supplied triangle replaces its inferred single V by ID|Not built. Milestone 1 draws its own paint until then|
|`local-residential-streets`|Owns lanes, widths and parking. It has no spec yet|Read `streets` and `drives` in `campus.json`|
|[Vehicle handling](vehicle-handling-physics.md)|Owns every force. It should add `crestForce` to the force at the centre of gravity that its `useWheels` result already carries, and give `read` the peak travel per axle|Not built, and neither are `walk.handling`, its rows or `useWheels`. Milestones 3 and 4 start after its milestone 2. Checks with a `pickup` or a `bus` need its milestone 9, and the underside rule needs 8|
|[Traffic drivers](traffic-driver-ai.md)|Owns speed choice. It takes the lowest of its limits and `paceLimit`|Not built. Milestone 5 takes the minimum in the private `Traffic.destination`, where `d.desired` is set from `l.speeds`|
|[Crosswalks](crosswalks.md)|Owns stages, lines and who goes first. This item owns the raised shape below|Keep the existing crossing|
|`medians-and-islands`, `roundabouts`|Own islands, and the raised crossings at roundabouts|Skip those IDs here|
|`curb-ramps-and-tactile`|Owns plates and the lip. It gets the raised crosswalk's end height|Use a flush lip with no plate|
|`material-library`, `surface-weather-layer`|Own asphalt, concrete, wetness and snow|Use `asphalt` and `concrete`. Asphalt faces carry only a `surface` code, so milestone 1 adds one byte per vertex for the tint|
|`vehicle-audio`, `vehicle-effects`|Own the thump, knock, scrape and sparks, from the events above|The repository has no thump recording. Send the events and stay silent|

Handling says humps supply only ground shape. Crest lift is the one exception and needs that item's agreement, so it is a separate milestone and function that returns zero when switched off. The medians item rejects a car "flicked into the air by a scripted push". Crest lift never exceeds the speed the ramp itself would give and never applies to a median.

### What dependants get

- `warning-signs`: ID, kind, centre, level, travel directions, state and dates. Its draft merges cushions within 6 m and counts 90 crossings and 265 raised sites. This item's records give 50 crossings and 142 + 50 + 37 = 229 sites, so it should read `calmingIn` and count again.
- `centreline-traffic-calming-signs`: choker outlines, the remaining lane widths, and a flag for sites that already have a device.
- `medians-and-islands`: the 26 median records and the gap between each cushion pair. `planters-and-hanging-baskets`: filled bulb areas. `speed-display-signs`: distance to the next device.
- `ring-road` and `private-roads-and-laneways`: their devices by ID. `collector-streets`: records by street.
- `navigation`: about 3 s of delay for a table on a 50 km/h street. Braking costs 61.7 ÷ 11.1 − 61.7 ÷ 13.9 = 1.1 s, crossing 9.7 ÷ 8.33 − 9.7 ÷ 13.9 = 0.5 s, and pulling away about 1.3 s. The road stays open.
- `tyres-wheels-and-mechanical-damage`: `hard` events. It decides the harm.

### Callers to keep working

`road.ts` and `wheels.ts` read the new triangles unchanged. `Plan.floor` must return the same height, because `src/driving.ts` and feet use it. `Driving.step` refuses a rise above 0.24 m plus 0.3 m per metre moved, and only when physics is off. The coach of `src/shift.ts` drives over all four Ring Road humps. It takes one height from `Ground.finished` and never pitches, so milestone 2 gives it a height at each axle. It keeps its timetable and does not read `paceLimit`. Keep the `traffic`, `traffic-clock`, `free-roam`, `fleet-grade`, `streets`, `west-villas`, `ring-curb` and `city-life` tests green.

## Coverage

A Node script read the locked files and printed:

```
Kitchener active 425: SPEED HUMP 142, BUMP-OUT 118, SPEED CUSHION 102, RAISED CROSSWALK 37, CENTRE MEDIAN 26
cushion crossings 50 records per crossing {"2":48,"3":2} with centre median within 8 m 26
Kitchener raised crossings 229
Waterloo raised elements 83 places after 8 m merge 75
Kitchener OSM raised 115 matched <15 m 59 extra 56 {"bump":36,"table":17,"hump":3}
```

- **Raised places in both cities:** 229 + 75 + 56 = 360 before review. The 56 extra Kitchener places are mostly car park bumps.
- **Kitchener streets:** the layer's 425 rows name 96 street spellings. 118 bump-outs lie on 18 of them, 12 labelled `ROAD NARROWING`. 111 bump-out lines have two points, so they mark a place and never an outline.
- **Vision Zero:** 9 humps, 20 cushions and 1 raised crosswalk carry a hot spot label, 30 in all, which equals the city's own count. Four of those humps say planned.
- **Waterloo:** 35 hump, 26 bump and 7 table points, and 1 hump, 7 bump and 7 table lines, make 83 elements. There are also 9 chokers and 16 islands. Ellis Crescent, Cornwall Street, Margaret Avenue South and Ladyslipper Drive have chokers. Ten concrete tables lie on Woolwich Street, edited in September 2026.
- **Bump-outs and chokers in both cities:** 118 + 9 Waterloo chokers + 4 Kitchener chokers that match no municipal row = 131.
- **Within 1,548 m of the map centre:** 10 humps, 8 bumps, 1 table and 3 islands. Of the 19 raised ones, 15 lie on a road the game draws, three have no road there and one is in review.
- **In the game's paint only:** ten Luther Village pairs, centred from (394.90, 778.22) to (538.80, 896.47).

|Place|OpenStreetMap nodes|Kind|
|---|---|---|
|Ring Road|1585304159, 13647854006, 1675294015|`hump`|
|Ring Road|11242534970|`crosswalk`, yellow edge lines 4.4 m apart|
|Lots just south of Columbia Street West|1863644586, 1863659046|`lot-hump`. 1863659046 is a darker band with no paint|
|Lots just north of it|1863661110, 1863661114|`lot-hump`|
|The same lots, further north|1863661127, 1863661132, 1863661136, 1863661141|`lot-bump`|
|MidCampus Drive|1283197001|`crosswalk` with a zebra|
|Lots off King Street North|1283092554, 4211166245|`lot-bump`. Drawn, but just outside the edge where walking stops|
|Roslin Avenue South|6661224599|`crosswalk` with a ladder. `unplaced`: the game has lawn there|
|Lots between Phillip Street and Bearinger Road|5669678899, 5669678900|`lot-bump`. `unplaced`: the game has lawn there|
|Seagram Drive|3165908186|Review: the image shows a flat ladder crossing|

If the map grows, rerun the compiler. The densest 256 m tile holds 8 raised places, and at most 19 lie within 300 m of one device. The report prints every record once with its state, kind, evidence and owner, and the totals must equal the lines above or explain the difference.

## Art direction

**Silhouette.** Low and long. From the player camera a device shows first as a change of tone and a bend in the painted lines, then as a soft swelling against the kerb. The kerb's straight top beside it makes the height readable.

**Asphalt devices.** The ramps are newer and darker than the road, about 15% darker at first and equal after 10 years (chosen). A Kitchener flat top is lighter than its ramps, because traffic polishes it. The outline has a saw-cut edge with a dark sealed joint 20 mm wide. Wheel paths are paler, with a few scrape lines across the crest and an oil spot just past it. Use the shared asphalt with a tint and a mask. Do not add a texture.

**Concrete devices.** Pale grey with joints every 3.5 m along travel (chosen, half a table), broom marks across the road, and rust only at joints.

**Lot devices.** Yellow paint with bare, dark tyre tracks through it, chipped ends and no crisp outline.

**Bump-outs.** Short boulevard grass, a dry strip 0.2 m wide along the kerb, and tyre rubber on the outer corner.

**Light.** At a low sun the ramp facing the sun brightens and the far ramp darkens. This comes from the surface normal. Do not paint it on.

**Budgets, all chosen and none timed.**

- I cut each shape into the game's real ground triangles in Node, at three angles. A table gives up to 1,013 triangles, a hump 905, one cushion 511, a crosswalk 669, a `lot-hump` 384, a `lot-bump` 371 and a 12 m intersection 4,714.
- Worst tile: 7 × 1,022 + 4,714 = 11,868, under a limit of 12,000. It uses the tile's existing draw call.
- The ground item allows 65,536 extra triangles per tile. The tiles that get devices now already use 12,210 to 56,131. Tile 0_-3 is the fullest, and its two lot humps add under 800.
- Within 300 m, 19 devices × 1,022 = 19,418 triangles, under a limit of 20,000.
- `Faces.locate` tests every triangle listed for a 2 m square. That list grows to 228 at one Ring Road hump and to 712 in an intersection. Time wheel and foot queries there before milestone 2 ends. If they miss the limit in check 24, split the list by strip.
- Paint: at most 16 triangles of paint per device, each cut into 8 strips of 2, or 16 × 16 = 256. Eight devices make 2,048 of the markings item's 16,384 per page.
- Textures: 0 MB. Extra draw calls: one per visible tile with device paint until the markings item takes it over, then 0.

**Distance.** Draw the same triangles at every distance, because a ground tile is one mesh with no coarser version. No device may fade, pop or lose its shape in view.

## Milestones

```json
[
 {"title":"One real hump on Ring Road","goal":"Add the relief pass to the ground, clean the survey smear and raise the hump at node 1585304159 with its paint, so walking and driving meet exactly the shape that is drawn."},
 {"title":"Every raised shape in the present map","goal":"Build tables, cushions, raised crosswalks, raised intersections, lot humps and bumps in a test yard, and place the fifteen confirmed devices that have a road in the game now."},
 {"title":"Jolts and bottoming out","goal":"Report crossings, soft and hard bottoming per axle from the handling model, so a light car rocks, a loaded one hits its stops, and nothing catches underneath."},
 {"title":"Launching off a table","goal":"Add crest lift through the handling model, so a car at 100 km/h leaves the ground, lands once and stays controllable, while a bus and any car under 60 km/h never use it."},
 {"title":"Drivers slow down for devices","goal":"Give every lane its device limits, so residents brake smoothly, cross at a believable speed with small differences, and pull away again."},
 {"title":"Bump-outs, chokers and narrowings","goal":"Send traced and generated bulb outlines to the kerb owner, fill them, and keep two safe lanes and a shorter walk across."},
 {"title":"Wear, weather and roadworks","goal":"Add ageing, snow, rain and night appearance, and let other items remove and restore a device without losing its record."},
 {"title":"Both cities, record by record","goal":"Compile all 360 raised places and 131 bump-outs and chokers with evidence and states, publish the review list, and place every one on each page the map loads."}
]
```

## Acceptance checks

**Setup.** None of these checks has been run in the game. Still and walking checks are cases for `tools/things/capture-harness/run.mjs`: `viewport` [1440, 900], `seed` 713, `sky` "Clear", `when` "2026-10-06T13:00:00-04:00", `wait` ["game", "fonts", "terrain", "pose", "traffic-calming/ready"]. Those fields set the date, clock and sky. Replacing `Date.now` alone does not. A side or wide camera is a `fixed` camera, which the harness always gives a 56° view, with `angles` worked out from the aim point. The road is dry, with no other traffic or people, and the player idle with empty hands, unless a check says otherwise. Any unexpected console error fails the check.

`registerCapture` and `walk.bodyLab` exist. Milestone 1 registers the `traffic-calming` adapter and supplies `walk.calmingQA` with `stage`, `clear`, `profile`, `stats`, `level` and `fail`. Milestone 3 adds `cross`, milestone 5 `pace` and milestone 7 `state`. A staged device goes through the same relief pass and lasts until `clear` or a reload.

Driving checks, 7 to 12, 17 and 18, use `walk.handling` and its `view`, `script`, `hold` and `line`. The handling item must deliver them first, and each check names what it needs. They run on its RUN place: `bodyLab.reset([-1309.12, -48.95, -1.1157, 0.31], 138)`, which sets noon and Clear. The date, 16 June 2026, comes from the `conditions` reply in `tools/things/physics-and-ragdoll/check.mjs`. The staged device has its toe at 160 m along the line, at (−1165.41, −119.28). It is 6.0 m wide and centred on the car's line, because a raised median starts 3.2 m to the left at station 167. The ground at the toe is 3.920 m, and the grade is under 0.4% from 140 to 180 m. A car starts at 100 m, `at: [89.82, -1.58, -43.95]`, with `seat: true`, `line: true` and `hold` at the test speed. RUN-SIDE is `view([-1148.52, 4.7, -107.51], [-1156.43, 4.3, -123.68], 60)`, 18 m to the side of station 170. Tolerance is 15% on accelerations, travel and times, because the prototype had two wheels and no tyres.

The H feet stand in lane 25. In checks 13, 14 and 19 use P instead, on the path beside the road: (−139.501, 0.348, 152.091), yaw 0.908. A resident car would stop for a player at H.

|Pose|Feet|Yaw|Side camera, aimed at the centre|Wide camera, aimed at the centre|
|---|---|---|---|---|
|H, Ring Road hump (−148.42, 0.195, 145.13)|(−144.524, 0.271, 158.756)|0.122658|(−140.480, 1.3, 144.151)|(−135.790, 8.5, 157.679)|
|L, lot hump (36.21, 6.847, −633.47)|(25.724, 6.903, −642.959)|−2.448185|(30.057, 8.0, −628.357)|(20.849, 15.0, −636.307)|
|B, lot bump (−69.14, 7.494, −862.61)|(−71.498, 7.825, −872.493)|−3.085463|(−69.477, 8.4, −868.600), on the road 6 m before it|(−79.797, 15.8, −874.030)|

Pitch is 0.22. A Node test against the shipped collision data found no obstacle at the feet or the player camera, and clear lines from every camera in this table, RUN-SIDE and the two LOT views. At P only the feet were tested. The test cannot see leaves, grass or parked traffic.

1. Milestone 1, player view. At H, capture at 0 s. A dark band crosses both lanes 14 m ahead with two faded triangles in the near lane pointing away from the camera, and the yellow line passes over it. Hold W until the player is 4 m past the hump. The player never enters a fall or a jump, the ground under the body climbs to 75 mm above the clean line and returns with no jump above 10 mm between frames, and speed stays within 1% of flat walking.
2. Milestone 1, wide view. The H side and wide cameras at 0 s. `profile` along the centre at 0, 0.475, 0.95, 1.9, 2.85 and 3.8 m from the toe gives 0, 37.5 × (1 − cos 45°) = 11.0, 37.5, 75.0, 37.5 and 0 mm above the clean line, within 1 mm. The rendered ground, `Plan.floor` and `Road.sample` agree within 1 mm at 50 points. The total rise above the line is 75 mm and not 97, which proves the 22 mm smear is gone. Then drive today's built-in player car over it with `bodyLab` at 25 km/h: no wheel leaves the ground. A Node sum for these springs gave compression from 0.16 to 0.23 m, against 0.20 at rest.
3. Milestone 1, edge case. At H, measure across the crest. Full height is 6.83 m wide and the drawn gutter, the last 0.36 m beside each kerb line, has not moved. Call `fail` for this device and stage it again: the old road stays, its yellow line is whole, no triangles show, one `calmingFailed` names the device, and the next try builds it once. `stageGround` with an unknown ID still throws `Unknown run`. The game starts normally with a broken record in the list. Reverse the source line's points: the output is identical byte for byte.
4. Milestone 2, player view. L and B at 0 s. L shows two yellow bands with a paler gap. B shows one worn yellow band. Hold W until 4 m past each one. No foot sinks more than 5 mm or floats more than 5 mm.
5. Milestone 2, wide view. `stage('yard')` at the LOT place, player pose (−20, −952, −1.5708, 0.31), seen from a fixed camera at (14, 34, −900) aimed at (14, 7.7, −945). Centres along z −952 are a table at x 0, a hump at 15, a lot hump at 26, a bump at 34 and a crosswalk at 44, each 8.75 m across. A cushion pair stands at (0, −930) and a raised intersection 12 m square at (30, −925). Lengths match the shape table within 10 mm. The two cushions are 3.0 m wide. No two ground faces overlap and no crack shows the sky from below.
6. Milestone 2, edge case. List the loaded devices. Exactly 19 raised OpenStreetMap records return: 10 humps, 8 bumps and 1 table by source type. Fifteen are `built`. 6661224599, 5669678899 and 5669678900 are `unplaced`, and 3165908186 is in `review` on its old road. The ten Luther Village pairs are also in review, with today's paint. Stage a table at (0, −896), across the tile line x 0: both halves meet within 1 mm. Drop one of those tiles and remove the table: `stageGround` throws `Missing neighbour`, the state waits in the record, and one edit flattens both halves when the tile returns.
7. Milestone 3, player view. Needs handling milestone 2. RUN, staged table, `sedan`, 30 km/h, then 50. Peak upward acceleration is 0.24 and 0.38 g and travel is 37% and 51%. Two separate pitch movements show for each run, about 2.72 ÷ 8.33 = 0.33 s apart at 30 km/h. No `bottomed` event fires and the car keeps within 0.3 m of its line.
8. Milestone 3, wide view. Needs handling milestones 8 and 9. RUN-SIDE, `oldsedan` with three 75 kg passengers, 30 km/h, then a `pickup` with the 800 kg reference load at 40 km/h. The first sends one `soft` event from the rear axle at 90% travel. The second sends one `hard` event from the rear. Neither loses more than 3 km/h, and no chassis contact with the ground is reported.
9. Milestone 3, edge case. Needs handling milestone 4. RUN, `sedan` at 20 km/h, with one staged cushion centred 1.4 m left of the car's line. It covers 2.9 m left to 0.1 m right, so the left wheels at 0.78 m cross it and the right ones miss. The body leans right by less than 3.5° and returns to level within 1 s. Stop with the front wheels on a table for 10 s: the car moves less than 5 mm. Then cross a staged `lot-bump` at 50 km/h in the `sedan`: about 1.1 g, no launch.
10. Milestone 4, player view. Needs handling milestone 7, for D. RUN, staged table, `sedan`, `hold: 100`. Exactly one `launched` and one `landed` fire. All wheels are off for 0.31 s, about 8.6 m. The front wheels touch about 13 m past the toe, at station 173. Peak travel is 95%. There is no second flight, and 0.5 s of D from 0.2 s after landing turns the car as it does on flat road at that speed, within 10%.
11. Milestone 4, wide view. Needs handling milestone 6, for the speed. RUN-SIDE, `exotic`, `hold: 120`. Daylight shows under all four tyres in at least 15 frames at 60 frames per second (0.41 s × 60 = 25 for the whole flight). The largest gap under the lowest tyre is 0.20 m. The nose rises about 3° and the car does not roll. Forward speed changes by under 2 km/h in the air.
12. Milestone 4, edge case. Needs handling milestone 9. RUN, table: at 60 km/h `crestForce` returns zero for all rows. A `bus` at 80 km/h keeps at least one axle loaded throughout. A staged `lot-bump` at 100 km/h gives no crest force. Turn crest lift off and run check 10 again: all four wheels are never off together for more than 0.05 s. Run check 10 at 30, 60 and 144 updates per second: landing points agree within 0.05 m.
13. Milestone 5, player view. Stand at P. With `pace`, spawn one resident car on traffic lane 25 at s = 600 with `ratio` 1, trait 1.0 and lane speed 8.0 m/s. The device centre is at s = 660.6. Running `Traffic`'s own speed formula in Node gave these: brake lamps light 10 m before the centre, near s = 651, the front axle meets the toe at 7.2 m/s, the car passes the centre at 6.97 m/s, within 0.05 of 25 km/h, and it is back above 7.9 m/s 13.7 m after its rear axle leaves. Allow 0.1 m/s and 1.5 m.
14. Milestone 5, wide view. The player at P, the H wide camera, for 180 s with normal traffic, seed 713. Every car passes the centre between 0.85 and 1.15 times 25 km/h, within 0.1 m/s, no two consecutive cars match to 0.01 m/s, none stops because of the hump, and no gap falls below the traffic item's own minimum.
15. Milestone 5, edge case. `paceLimit` in Node: a table on a 13.89 m/s lane returns no limit at 62 m, 13.0 m/s at 50 m from √(8.33² + 100), and 8.33 at the toe. A lane slower than the device is unchanged. A `bus` row gets 6.67. With `fleeing` true it gives 16.67. In a `Traffic` test, a person standing on the hump still stops the car.
16. Milestone 6, player view. Needs `stageCurbEdit` from the kerb item. LOT, staged street 9.0 m wide with two midblock bulbs centred at (10, −940), the player at (−4, 7.86, −940) facing east. Two grass bulbs pinch the road to 6.0 m. Walk across between them and then across the full width further on: 6.0 m against 9.0 m, so the first takes two thirds of the time within 5%.
17. Milestone 6, wide view. The same place from a camera at (10, 30, −915) aimed at (10, 7.7, −940). Each bulb projects 1.5 m, its face is 7.0 m long and its ends return over 4.0 m, 15.0 m in all, within 20 mm. Kerb, gutter and road have no gap. A `bus` on the centre of its lane at 20 km/h touches nothing, once handling milestone 9 supplies one.
18. Milestone 6, edge case. Try a 7.0 m street: depth is (7.0 − 6.0) ÷ 2 = 0.5 m each. A 5.8 m street gets no bulb and one report. Drive a `sedan` at a bulb at 40 km/h: it climbs the ordinary kerb (handling milestone 8) and gets no crest lift.
19. Milestone 7, player view. P at 22:00 with one resident car standing 12 m before the hump with its lamps on. Then at 13:00 with `sky` "Snow" and the `environment-state` fixture `{global: {snowDepthM: 0.05}}`, because the sky alone fixes no depth. Then with `sky` "Rain". The triangles brighten in the beam and are dark outside it. Snow follows the swelling. Water passes the end of the hump in the gutter gap. The crest height is the same in all three to 1 mm under the snow.
20. Milestone 7, wide view. The yard at ages 0, 5 and 10 years, one second apart. The patch goes from about 15% darker than the road to equal, paint fades, and no outline moves.
21. Milestone 7, edge case. Put the hump at H in state `removed` at 0 s while a car stands on it. The edit waits for the car, or 10 s, and then the car comes down with the road and does not drop or bounce. Save, reload: still removed. Restore: the same ID, shape and paint year return.
22. Milestone 8, player view and wide view. For each of the fifteen built devices in the Coverage table, capture the player camera 14 m before it and a camera 8 m to the side. The harness refuses a pose beyond the world edge, so 1283092554 and 4211166245 get the side camera only. Kind, paint and direction match the named image. No tree, lamp or sign stands in the road.
23. Milestone 8, edge case. Run the compiler twice with the inputs in opposite orders. The files are identical. The report gives 425 + 257 source records once each, 50 cushion crossings, 229 Kitchener raised sites, 75 Waterloo places, 56 extra Kitchener places and ten game pairs. Every one has a state and a reason, 56918 is `absent`, and every roundabout crossing names its other owner.
24. Milestone 8, performance. First measure the same scene without this item, because nothing here has been timed. Use the yard, 19 staged devices within 300 m of LOT, and 20 `carLab` cars on them. Time 20 updates after 5 warm ones, with and without. The median rises by at most 0.05 ms and the 95th percentile by 0.10 ms (chosen). `renderer.info` shows no more draw calls than the paint meshes allowed above, triangles rise by at most 20,000, texture memory does not rise, and preparing one page's devices takes at most 4 ms (chosen).
25. Milestone 8, detail. At H and in the yard, capture with the `level-of-detail` service's `full` true and then false, its two settings today, with the camera at 30, 60, 61 and 150 m, clock stopped. Every pixel matches within 2 of 255 per channel. Drive the camera from 80 to 40 m over 4 s: no frame shows a jump in shape, paint or shadow.

## Out of scope

- Signs, tabs and object markers: `warning-signs`. Seasonal flexible signs and posts: `centreline-traffic-calming-signs`. Speed displays: `speed-display-signs`.
- Medians, refuges and roundabout crossings: `medians-and-islands` and `roundabouts`.
- Who yields at a crossing, crossing lights and tactile plates: `crosswalks`, `crossover-signs-and-beacons` and `curb-ramps-and-tactile`.
- Paint chemistry, ageing and night reflection: `lane-and-road-markings`. Kerb shape: `curbs-and-gutters`.
- Tyre and suspension damage, injuries to passengers, sparks and recorded sound: their own items, from this item's events.
- Two-wheeled balance on a hump: `motorcycle-riding`.
- Rubber bolt-down bumps. I saw none in either city. Add the kind if a dated photograph shows one.
- Player-built humps, tickets for speeding, and any score for a jump.
