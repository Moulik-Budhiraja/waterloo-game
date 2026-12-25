# Hills, slopes and toboggan hills

## Summary

The ground of both cities already has its measured shape. This item makes that shape matter. A car strains up Algonquin Drive and creeps back down it when nobody holds the brake, a bike gathers speed down Path 3 West, and a dropped ball rolls away over asphalt but dies in deep snow. It also keeps the record of every real hill in Waterloo and Kitchener, with its true gradient, and says which ones people sled on. On every snowy day residents carry sleds up those hills, wait their turn at the top, ride down one at a time and walk back up beside the run. Kitchener's three designated hills open and close for the same reasons the city gives in its notices.

## References

I opened the web pages below on 24 December 2026. This computer cannot play video, so I timed no footage. The motion values come from physics, measured sled speeds and the game's own code.

**Hills people sled on**

- [City of Kitchener, tobogganing hills](https://www.kitchener.ca/parks-and-trails/tobogganing-hills/), undated. The three designated hills are Foxglove Park at 28 Foxglove Crescent, McLennan Park at 901 Ottawa Street South and Hillside Park at 15 Hill Street. Staff inspect them regularly, close them when too icy, and do not supervise them. The rules are one person on a run at a time, wait for others to clear, walk up outside the run and avoid obstacles. Take the hills and the rules. The page gives no inspection hour, lighting or sign wording.
- Kitchener's notices from the winter of 2025–26: [19 December](https://www.kitchener.ca/news/posts/toboggan-hill-closures-december-19-2025/), Foxglove and Hillside closed for pooled water; [22 December](https://www.kitchener.ca/news/posts/toboggan-hills-open-december-22-2025/), all open; [30 December](https://www.kitchener.ca/news/posts/toboggan-hill-closures-december-30-2025/), McLennan closed for hard ice and bare grass; [8 January 2026](https://www.kitchener.ca/news/posts/toboggan-hill-closures-january-8-2026/), all closed for flooding; [18 February](https://www.kitchener.ca/news/posts/toboggan-hill-and-outdoor-rink-closures-february-18-2026/), all closed for ice and puddles. Two more notices, on 31 December and 15 January, reopened every hill. Take the reasons. One hill can close while another stays open.
- [CTV, McLennan made safer](https://www.ctvnews.ca/kitchener/article/sledding-hill-to-be-made-safer-after-injuries/), 4 January 2013. A child hit the chain-link fence by the parking lot. The city added small hay bales and sand. [CTV, slowing sledders at McLennan](https://www.ctvnews.ca/kitchener/article/kitchener-trying-to-slow-down-tobogganers-at-mclennan-park/), 2 December 2019, shows fencing across the middle to shorten the run. I could not confirm that either is still there. Take the bales and leave out the fencing.
- [CTV, Sandowne Park](https://www.ctvnews.ca/kitchener/article/waterloo-residents-rally-to-save-beloved-sledding-spot/), 14 September 2026. A neighbour says up to 50 people are on the hill at peak times, that people wait at the top to go down, and that the street fills with cars. Take 50 as the peak for a busy hill and the queue at the top.
- [Local list of sledding hills](https://www.letslivealife.com/post/top-tobogganing-and-snow-tubing-hills-in-kitchener-and-waterloo-ontario), 2025, a blog and a weak source. It names Westvale Park, Columbia Lake and Waterloo Park. I found no official list for the City of Waterloo, and its [parks bylaw 2014-077](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/city-parks-bylaw/), amended 11 September 2023, does not mention sleds. So Waterloo's hills are `informal`.
- [OpenStreetMap way 1092225880](https://www.openstreetmap.org/way/1092225880), one of three mapped sled runs at McLennan Park, tagged unlit. [Way 149186175](https://www.openstreetmap.org/way/149186175) is the Hillside Park hill.

**Shape of the ground**

- [Ontario lidar terrain model](https://www.arcgis.com/home/item.html?id=776819a7a0de42f3b75e40527cc36a0a), revised 11 June 2026, 0.5 m cells from flights in 2017, 2018 and 2025. I sampled it for every hill profile and city total below. My spot heights fall within 0.5 m of the measured points in the [city terrain spec](city-terrain-elevation.md).
- [City of Waterloo 2026 spring imagery, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44?f=json), 0.10 m per pixel. It shows open grass on the bank beside Playing Field 2 and on the east side of the Sandowne Park valley, but not on its wooded west side.
- [Arnaud, glacial deposits of Waterloo Region](https://studio.m-anage.com/gsa/2005AM/webprogram/Paper96852.html), 18 October 2005, calls the Waterloo Moraine "a complex interlobate or kame moraine". Take the many separate mounds of the west side, unlike the single long wall of the Grand River valley.

**How things move on a slope**

- [Cimpello and others, sledding speeds measured by radar](https://pubmed.ncbi.nlm.nih.gov/19276723/), 2009. In 145 rides by single sledders the mean top speed was 19 mph (8.5 m/s) and the range 14 to 25 mph (6.3 to 11.2 m/s). Tubes averaged 20.3 mph and plastic or foam sleds 18.3 mph. Take the range as the test of our hills.
- [Scher and others, snow tube friction](https://www.mdpi.com/2076-3417/11/21/10501), 2021. Friction between a tube and snow was 0.08 ± 0.03. I found no value for plastic sleds. Take 0.08 as the middle of our range.
- [Lee and others, tobogganing injuries in Ottawa](https://pubmed.ncbi.nlm.nih.gov/10518267/), 1999. Adults supervised at 86% of the hills observed. [Ortega and others](https://pubmed.ncbi.nlm.nih.gov/16340760/), 2005, found 3.0% of sledders in helmets. Take adults standing at the top and very few helmets.
- [Tire friction and rolling resistance](https://hpwizard.com/tire-friction-coefficient.html), undated, quoting Wong and the Bosch handbook. Rolling resistance on concrete is about 0.015. Take 0.012 for the car, the value the [vehicle handling spec](vehicle-handling-physics.md) already uses.

**The current game**

- [`tyreForces`](../../src/things/physics-and-ragdoll/wheels.ts) adds a tyre force that cancels gravity along any grade, so a built-in car climbs and descends as on the flat. The private [`Cars.request`](../../src/things/physics-and-ragdoll/cars.ts) is where the slope belongs. [`cycles.ts`](../../src/cycles.ts) has no slope term. Its e-bike and motorcycle, the two the player can ride, follow fixed routes, and no resident rides. The [solver](../../src/things/physics-and-ragdoll/solver.ts) already lets loose bodies roll, against each body's own `resistance`, 3 rad/s² unless its definition says otherwise.
- [`traffic.ts`](../../src/traffic.ts) drives only the 41 lanes in `data.drives` of `campus.json`. Algonquin Drive is not one, so no resident ever drives it. The steepest lanes without a stop nearby are Hickory Street West, lane 33 at 7.5% down and lane 32 at 6.5% up.
- For feel, compare a steep Vinewood Hills climb in Grand Theft Auto V, the benchmark on the [direction page](../direction.md). It is not timed, so it sets no number here.

## Player experience

I turn my car up Algonquin Drive from the bottom and hold the throttle. The engine works harder and the car gathers speed noticeably more slowly than it did on the flat. Halfway up I let go. The car slows, stops and starts to creep backwards. I tap the brake and it stays. Coming down, I only have to let go for it to pull away on its own.

On a bike the same slope is work. At the top of Path 3 West I stop pedalling and the path carries me down, faster and faster, until it levels out by the creek. I drop a ball on the road and it rolls off down the gutter. I drop it in deep snow on a gentle bank and it stays put.

On a Saturday in January there is fresh snow. On the bank beside Playing Field 2 a line of people waits at the top with plastic sleds. One sits down, pushes off with both hands and drops away. The next one waits until the field is clear. Those who have finished drag their sleds back up at the side, never across the run. The snow on the run turns smooth and grooved as the afternoon goes on, and later riders go farther out onto the field than the first ones did. When it gets dark they go home.

Kitchener's three hills are busier. After rain and a hard freeze a closed sign stands at the foot of McLennan. A few people sled there anyway.

In a good version I can feel the grade before I look for it. In a bad version the car behaves as if every road were level, slides away while parked, or a bike climbs a 12% bank at full speed. A bad sled run has riders gliding along a fixed path at one speed, several people launching into each other, sleds passing through trees, or a crowd that appears all at once. Nothing on a slope ever takes the controls away. There is no prompt, meter, score or warning on screen.

## Behaviour and numbers

All distances are metres, x east, y up and z south. Gradient means rise over run, so 12% is 6.8°. Gravity `g` is 9.81 m/s². "Chosen" marks a value with no source, with the reason beside it.

### Reading the slope

`slopeAt(x, z, level)` returns `{valid, east, south, gradient, down: [x, z], normal, kind, revision}`. `east` and `south` are signed rises per metre.

1. When `city-terrain-elevation` is installed, the values come from its `terrainAt(x, z, level, revision, kind)`. A status of `water`, `opening`, `outside`, `unavailable` or `stale` returns `valid: false` with a zero slope.
2. Until then they come from the current [`Ground`](../../src/height.ts): `east = (raw(x+2, z) − raw(x−2, z)) / 4` and `south = (raw(x, z+2) − raw(x, z−2)) / 4`. The height grid has 2 m cells. The 2 m half width is chosen so curbs and single bad cells do not read as hills.
3. `gradeAt(x, z, dx, dz, level)` is `east·dx + south·dz` for a unit direction. It is positive uphill.

A moving body never uses this lookup for its own force. A car uses the mean normal of its touching wheels, and a loose body uses its contact normals. That keeps ramps, decks and trailers correct without a second height query. The lookup serves planning: residents, bikes on rails, crowds, plows and hill records.

The pull along the direction of travel is `a_s = −g·sin θ`, where θ is the slope angle along that direction. It is negative going uphill.

### Cars

`vehicle-handling-physics`, not built, will replace the built-in tyre rules with a real drivetrain in which gravity acts by itself, through a new hook, `Cars.useWheels`. For a car that uses that hook, or the existing `Cars.supplyWheels`, everything in this subsection is off, so gravity is never counted twice. For all other cars `request`, which returns the acceleration the tyres should give the car, changes as follows. `tyreForces` already cancels gravity along the slope, so adding `a_s` gives the missing pull.

|State|Requested acceleration along the car|
|---|---|
|Throttle past 0.05|today's `power`, with the top speed limiting only the engine, plus `a_s`. Above the top speed the engine adds nothing and the "no pedal" resistance applies|
|Braking, by Space or the opposite pedal|today's braking, unchanged, up to the car's own limit|
|No pedal, slope under 3%|today's coasting, 1.23 + 0.0015·v² m/s² plus 0.76 for an electric car, and it holds at rest|
|No pedal, slope 3% or more|`a_s − sign(v)·(0.118 + min(1, abs(v)/3)·(1.112 + e) + 0.0015·v²)`, where `e` is 0.76 for an electric car|
|`held`: stopped with Space, or just entered|holds on any slope the tyres can grip, until the throttle passes 0.05|
|Parked, or no driver|holds, as today|
|Driven by a resident|today's demand, limited to at most `max(0.3, driver.acceleration + a_s)` and at least `−5.12 + a_s`|

`held` is new. Today one press of Space sets `Driving.braking`, and `Cars.after` clears it as soon as the car is below 0.005 m/s, so without `held` the car would creep the moment it stopped. A body at rest also falls asleep, and `Cars.before` skips it. It must wake a car that is not held when the slope is 3% or more, and any car when the grip under a wheel changes. The traffic planner keeps its own speed targets, so resident cars pull away more slowly uphill and no faster downhill.

0.118 is rolling resistance, 0.012 × 9.81. At 3 m/s and above the sum is 0.118 + 1.112 = 1.23, as today. Below 3 m/s engine braking fades to nothing, which lets a car creep. The 3% threshold is the one in the vehicle handling spec. It keeps a car still on ordinary streets, 65.3% of which are under 2% in the current map. The resident floor of 0.3 m/s² is chosen so traffic always gets over a crest and never stalls a street. The tyre limit still applies last. Today it is a constant 1.35 on every surface. `ground-material-behaviour` will multiply it by the grip under each wheel. On ice (0.12) a car then holds up to a gradient of 1.35 × 0.12 = 0.162 and slides beyond it. Algonquin Drive at 11.2% holds and Cedar Street South in Kitchener at 14.7% just holds. On wet ice (0.08) the limit is 0.108, so both slide, Algonquin Drive only slowly.

`cars.load(id)` reports the drive demand from 0 to 1: `clamp((a_requested − a_s + drag) / tune.acceleration, 0, 1)`. It is there for `vehicle-audio`. On an 11.2% climb at full throttle it stays within 0.01 of 1. Holding 8 m/s it reads (1.092 + 0.118 + 0.096) / 5.211 = 0.25 against 0.04 on the flat.

The older path in [`Driving.step`](../../src/driving.ts), used when a car has no physics body, adds the same `a_s` and `held`, using `gradeAt`.

Worked example on Algonquin Drive. A car's power depends on its key and coat through `handling`, so the test car must be named: ID `car-58`, family 0, coat 0x285986, gives 5.211 m/s² and a top of 47.46 m/s. ID `sedan` gives an electric car with 8.59. I ran the real `Cars`, `Driving` and solver classes in Node over the current height data, with the present rule and a scratch copy of the new one, not in the running game.

|Case|Today|New rule|
|---|---|---|
|Full throttle uphill from rest, 3 s|22.7 m, 14.9 m/s|17.9 m, 11.8 m/s|
|Full throttle downhill from rest, 3 s|22.9 m, 15.1 m/s|27.3 m, 18.0 m/s|
|No pedals facing downhill from rest, not held, 5 s|0 m|6.45 m, 2.06 m/s|
|No pedals uphill from 8 m/s|stops after 24.6 m|stops after 13.5 m at 3.8 s, then rolls back, 1.94 m/s at 7 s|

### Bikes

One function, `bikeStep(state, power, gradient, drag, dt)`, serves every pedal bike. Mass is 90 kg for rider and bike (chosen: a 75 kg adult on a 15 kg city bike), air drag area 0.5 m² (chosen, upright), rolling resistance 0.008 on asphalt (chosen, a common commuter tyre) plus the added drag of the ground kind from `ground-material-behaviour`.

`a = min(P / max(v, 0.8), 220) / 90 + a_s − (0.008 + drag)·g·cos θ − 0.6·0.5·v² / 90`

220 N caps the push at a standstill (chosen, about a rider's weight on one pedal). Steady speeds that follow from it:

|Gradient|120 W, a resident riding easily|250 W, hard effort|Coasting downhill, steady|
|---|---|---|---|
|0%|6.31 m/s|8.58 m/s|slows to a stop|
|3%|3.27|5.75|8.0 m/s|
|5%|2.28|4.39|11.1|
|8%|1.53|3.11|14.5|
|10%|1.26|2.58|16.4|
|12%|1.07|2.20|18.1|

- A resident brakes on a descent to keep to 7 m/s, 25 km/h (chosen, a relaxed pace).
- A resident gets off and pushes when the steady speed at 120 W falls below 1.5 m/s for the next 15 m. That happens above about 8.3%. They walk at 1.2 m/s and mount again when the gradient ahead stays under 6% for 15 m. The gap stops them hopping on and off.
- `bicycle-riding`, not built and without a spec, will own the player's bike and residents who cycle, and calls this function. Until then no resident rides in ordinary play, and the two resident rules above run only in a `hillsQA` ride.
- The rental e-bike keeps its route in `Cycles.step`. With the pedals on, its present 1.6 m/s² gains `a_s`. The steepest 10 m of its route is 7%, so it always moves off. With the pedals released on a descent of 3% or more it coasts by `bikeStep` with no power. Elsewhere it keeps today's 4 m/s² slowing. Its speed limits stay.
- The motorcycle's 3 m/s², or 2.12 with a passenger, gains `a_s` in the same place, as does its 4 m/s² slowing. Its limit and brake stay. It is not a `Cars` body.
- A slope never forces the player off a bike.

### Dropped things

Loose bodies already feel gravity on a slope, but a ball rolls as freely over grass and snow as over asphalt. The solver takes one provider, `service.connectRolling((point, material, support) → rad/s²)`, called once for each new or moved support contact, and uses the highest value among the body's supports. The ground spec already plans a method named `rolling`. The physics world knows only `turf`, `road` and `hard` terrain, so the provider reads the kind from `ground-material-behaviour`, or `Ground.surface` and `snowDepthM` before it exists. A body whose definition states its own `resistance` keeps it. `Body` turns a missing value into 3 today, so it must also remember that none was given.

|Ground|Rolling resistance|
|---|---|
|Ice|1|
|Asphalt, concrete, pavers, tile, wood, steel|3, as today|
|Gravel, stone dust, dry dirt|6|
|Grass|12|
|Sand, mud, snow of 0.03 m or more|45|

1, 3, 12 and 45 are the values the [sports equipment spec](sports-equipment-physics.md) uses for its balls, and 6 is its value for clay. Its own registrations win for its own balls.

For a solid ball of radius `r` the result is `a = (g·sin θ − 0.4·r·R) / 1.4`, and it starts to roll when `sin θ > 0.4·r·R / g`. For `r` = 0.11 m that is 1.3% on asphalt, 5.4% on grass and 20.6% in snow. A box or anything else with flat faces stays until the slope passes the friction between the two materials. A hard box on a road needs `√(0.6 × 0.7)` = 0.65, or 65%, so boxes stay put on every street. A drink can rolls if it lies across the slope and stays if it lies along it.

A small object that rolls out of the loaded area is saved where it was last simulated, by the item that owns it.

### The real hills

I measured the whole of both cities from the lidar model at a cell of 10.0 × 13.7 m.

|Share of land by gradient|0–2%|2–5%|5–8%|8–12%|12–20%|20–33%|over 33%|
|---|---|---|---|---|---|---|---|
|Waterloo, 65.4 km²|29.97|40.15|15.60|8.09|4.56|1.43|0.20|
|Kitchener, 138.3 km²|27.85|36.98|16.32|9.59|6.25|2.35|0.66|
|Current playable map, 4 m baseline|28.94|32.26|15.82|10.41|8.15|3.44|0.97|

The highest ground is 418.0 m at (−2525, 3510), on the regional landfill, and the lowest 271.9 m at (12595, 8069), on the Grand River. City streets measured over 40 m are mostly gentle: 6.0 km of 435 km in Waterloo and 15.8 km of 797 km in Kitchener lie between 6 and 8%, and 1.0 km and 5.1 km lie above 8%. Steep streets I trust are Cedar Street South 14.7%, Pinnacle Drive 14.3%, Hidden Valley Road 13.9%, Block Line Road 13.3%, Doon Mills Drive 12.9%, Peter Street 12.3% and Hebel Place 12.1% in Kitchener, and Algonquin Drive 12.0% in Waterloo. Bleams, Rosenberg, Wilmot Line, Rockcliffe, Strasburg, Guelph and Otterbein also give results over 20%. Those cross bridges, embankments or new construction, so check each one against imagery before recording it.

A **hill** is a connected patch where the gradient is at least 12%, covering at least 1,000 m², with at least 5 m of relief. 12% is chosen because it separates ground that a person notices from ordinary lawns. In both cities 799 patches pass at the coarse cell size. These are the largest.

|Hill|Centre|Steep area|Relief|Origin|
|---|---|---|---|---|
|Deer Ridge, Grand River valley side|(9113, 7360)|58.6 ha|56.2 m|natural|
|Regional landfill, Erb Street West|(−2422, 3737)|51.5 ha|49.0 m|landfill|
|Natchez Woods, valley side|(10126, 1515)|39.2 ha|65.9 m|natural|
|Chicopee|(9716, 3992)|34.3 ha|58.8 m|natural|
|Columbia Forest, Waterloo Moraine|(−4793, 510)|33.4 ha|52.2 m|natural|
|Pinnacle Hill, Doon|(10401, 9640)|30.3 ha|57.5 m|natural|
|Joe Thompson and Tyson parks|(5034, −1253)|13.0 ha|24.9 m|natural|
|McLennan Park, a closed landfill|(4145, 5561)|9.1 ha|31.9 m|landfill|

Each record holds `id, name, city, centre, footprint, crest, toe, relief, meanGradient, maxGradient, aspect, origin, sled, runs, climbs, hazards, evidence, revision`. `origin` is `natural`, `landfill` or `engineered`. `sled` is `designated`, `informal` or `none`. Hills without a known name keep `name: null`. Never invent one.

### The sled hills

Runs are fall lines, the way a sled goes by itself. The lengths and gradients come from the lidar profile, or from the game's ground for the first row.

|Hill|Status|Top|Direction|Steep part|Peak people|
|---|---|---|---|---|---|
|Playing Field 2 bank (`playing-field-2-bank`), Columbia Street West|informal|(−705, −397.5), y 15.62|253°|5.1 m in 15 m, 34%|10|
|McLennan Park, Kitchener|designated|43.420579, −80.490839, 356.5 m|about 60°|13.8 m in 122 m, 11.3%, steepest 10 m 21%|50|
|Hillside Park, Kitchener|designated|43.463546, −80.486184, 340.6 m|about 175°|8.5 m in 40 m, 21.2%, steepest 26%|25|
|Foxglove Park, Kitchener|designated|43.413727, −80.525926, 363.6 m|about 230°|6.8 m in 24 m, 28.4%, steepest 33%|20|
|Sandowne Park, Waterloo|informal|(3310, −2210), 329.1 m|270°|5.4 m in 30 m, 18%, steepest 5 m 28%|50|
|Westvale Park, Waterloo|informal|43.446704, −80.557221, 368.3 m|about 125°|7.8 m in 24 m, 32.6%, steepest 38%|12|

Peak people at Sandowne is sourced. McLennan takes the same number as the city's largest hill with its own lot. The other peaks are chosen by the width of the slope, at about one group of five for every 8 m of crest. The Sandowne line is the open east bank of the valley in the 2026 imagery. The news story does not say which bank people use. Westvale rests on the blog alone. The build must check both against current imagery.

The Playing Field 2 bank is the hill the player can visit today. It is grass from top to bottom, its nearest tree is 7.0 m from the run, and it ends on a flat playing field. The launch point is not a flat lip. The ground there slopes 39% and keeps rising behind it to 17.8 m, where a gravel service road crosses about 12 m back. The blog names Columbia Lake, whose own fall lines end in trees or at the shore. I followed the fall line from grass every 5 m across the current map and dropped every start that met a road, a building, a tree or water. Of the 220 left with at least 3.5 m of drop, this gave the fastest run that keeps 7 m from trees.

### How a sled moves

`sledStep(state, input, dt)` moves one sled with its riders as a point on the ground surface, at 120 steps a second. Every sled uses it, whoever rides.

- Gravity pulls along the true fall line, `−g·gradient / (1 + gradient²)` on each horizontal axis. The sled is not on a rail, so it drifts toward the steepest way down.
- Friction is `μ·g·cos θ` against the motion. On fresh snow μ is 0.12. On a packed run it is 0.06. `μ = 0.12 − 0.06·p`, where `p` is how packed the snow is, from 0 to 1. Both ends are chosen from the published 0.08 ± 0.03, widened by 0.01 for loose snow. On ice of 0.5 or more μ is 0.03 (chosen: the sled no longer sinks in).
- Air drag is `0.6·A·v² / m`, with `A` 0.5 m² and `m` 73 kg for an adult, and 0.3 m² and 38 kg for a child of nine. The adult is chosen at 70 kg with a 3 kg sled, the child at 35 kg with the same sled.
- The rider pushes off at 1.2 m/s (chosen: two pushes with the hands).
- `input.lean` from −1 to 1 turns the direction of travel by up to 25° a second (chosen: enough to miss a person 10 m ahead at 6 m/s, too little for a sharp turn). `input.drag` from 0 to 1 adds up to 0.25 to μ (chosen: two boots pressed into snow, below the 0.35 that the ground spec gives a planted boot).
- On bare ground μ is 0.45, so a sled stops within 2 or 3 m of the end of the snow.
- When the ground falls away faster than the sled can follow, it leaves the ground and falls under gravity. Landing at more than 3.0 m/s into the surface, or hitting anything solid at more than 2.5 m/s, throws the rider off (both chosen: a knee-high drop and a jogging bump). The physics item then owns the fall, and the empty sled keeps sliding as a loose body.
- Before the push-off the rider holds the sled with their boots, and it does not move. Without that it would slide away, because the launch point's 39% is more than the 0.12 + 0.25 = 0.37 that fresh snow and dragging boots give.
- A sled with no rider stays on slopes under its own friction and slides on steeper ones.

Packing is stored per run in 1 m cells. Each ride adds 0.05 to `p` in the cells it crosses, up to 1, so a run is fully packed after 20 rides. New snow of depth `d` multiplies `p` by `1 − min(1, d / 0.05)`. A thaw above 2 °C for an hour multiplies it by 0.8. All three are chosen so a busy hill changes visibly in an afternoon and fresh snow resets it.

Results on the real profiles, integrated outside the game:

|Run|Rider|μ 0.06, packed|μ 0.08|μ 0.12, fresh|
|---|---|---|---|---|
|Playing Field 2 bank|adult|8.16 m/s, stops at 65.8 m|7.86 m/s, 51.3 m in 12.5 s|7.25 m/s, 36.6 m in 9.3 s|
|McLennan|child|9.64 m/s, 132.8 m|8.74 m/s, 125.9 m in 20.8 s|7.01 m/s, 94.5 m|
|Hillside, from the lip|child|9.56 m/s|8.97 m/s|7.68 m/s|
|Foxglove, from the lip|child|9.23 m/s|8.80 m/s|7.86 m/s|
|Sandowne|child|8.07 m/s|7.54 m/s|6.52 m/s|

Every top speed falls inside the measured 6.3 to 11.2 m/s, and McLennan at μ 0.08 is close to the measured mean of 8.5.

### A day on the hill

**When it is good enough to sled.** A hill is `rideable` when `snowDepthM` averaged over the run is at least 0.05 and no cell of the run is under 0.03. 0.03 is the depth at which the ground spec treats the ground as fully covered.

**Opening and closing.** Designated hills are inspected at 09:00 on every day of the season, 1 December to 31 March (both chosen). An inspection sets `closed` with a reason when any of these holds: ice of 0.5 or more on 20% of the run, water pooled on the run or its run-out, or less than 0.03 m of snow on 20% of the run. Otherwise it sets `open`. The game has no water depth, only `wetness` from 0 to 1. Pooled means `wetness` of 0.9 or more on ground under 2% while it is above 0 °C (a chosen stand-in). If a thaw makes water pool during the day the hill closes at the next full hour. Informal hills are never closed. Nobody comes to a hill that is not rideable.

**How many people.** `n = round(peak × time × snow × cold)`.

|Factor|Value|
|---|---|
|time, Saturday, Sunday, `calendar().holidays` or announced snow day|0 before 09:30, 0.3 at 10:00, 0.6 at 12:00, 1.0 from 14:00 to 15:30, 0.6 at 16:30, 0 at the end of civil twilight, straight lines between|
|time, any other day|0 before 15:30, 0.6 at 16:15, 0 at the end of civil twilight. Informal hills beside the campus also get 0.1 from 11:00 to 15:30, for students between classes|
|snow|1.0 for two days after the hill's own hourly record of `snowDepthM` rose by 0.05 m in 24 hours, otherwise 0.5|
|cold|1.0 at −12 °C and above, 0.3 at −20 °C and below, straight line between|
|closed designated hill|the whole result × 0.1|

The curves are chosen, since no source gives counts by hour. The hills have no lights, so everyone leaves by dark. On 16 January 2027 the sun sets at 17:11 and civil twilight ends at 17:43. No service keeps past snowfall, so this item samples each sled hill hourly and saves 72 hours. The game clock knows the university term, not school breaks. `closures-and-snow-days`, not built, will announce snow days.

**Who comes.** In the end people come from the city's own population through `daily-routine-planner`, as a leisure visit. Until that is built, this item takes numeric city residents from the crowd's walks through `crowd.guidance`, the map that navigation already uses to lead one. `Crowd.find` then drops their stroll and keeps them in `crowd.selected`, so the player can talk to them as usual. That list holds 43 people on a desktop and 26 on a phone, less any reserved, for the whole view. Guidance carries only a position, a heading and a walk, so Milestone 4 adds an optional sled pose and tilt to it. People arrive on foot, in groups of 1 to 5, from beyond the 107 m (78 m on a phone) at which the crowd is drawn, so nobody appears in view. At a neighbourhood hill 60% are under 15, 25% are adults with them and 15% are teenagers. At the Playing Field 2 bank 70% are students and 30% come from the families nearby. These splits are chosen around the published 86%. The game has no child figure until `human-body-generator` supplies one. Only teenagers and adults come until then, and `report()` lists the missing children by hill. Never shrink an adult body to stand in for a child. 3% wear a helmet once a helmet prop exists.

**What each person does.** The routine is a loop that can be left at any step.

1. Walk to the foot, then climb beside the run, at least 3 m from its edge. Climbing speed is 0.9 m/s on slopes over 12% (chosen, a slow uphill walk in snow). A sled trails 1.5 m behind on its rope or is carried under one arm.
2. Join the line at the top. Places in line are 1.2 m apart, along the contour and clear of the launch spot.
3. Wait until `reserveRun` grants the run. It is granted when no rider is on it, nobody stands within 3 m of its centre line and the last rider has moved off. There is one rider or one shared toboggan on a run at a time.
4. Sit, settle for 1.5 to 3 s with boots dug in, push off and ride. While riding, look 10 m ahead. For a person or object there, lean away, then drag both feet. Trees and bales are avoided the same way.
5. Stop, sit for 1 to 3 s, stand, take the sled and leave the run sideways within 4 s.
6. Go again. Each person makes 4 to 12 rides and rests 1 to 4 minutes after every third. Adults who are not riding stand at the crest or the foot, face their own group and sometimes help pull a sled up.

One person in 40 rides falls off (chosen: often enough to see in ten minutes at a full hill). They roll, lie for 1 to 2 s and get up through the built `falls.residentDown`. They are never seriously hurt. A hill offers one run for every 10 people at its peak, with centre lines at least 6 m apart, so McLennan has 5 and the Playing Field 2 bank 1.

**The player on the hill.** The player can walk anywhere on it, stand in the run and stand in line. A rider who cannot miss the player bumps them as a body of its own mass and speed, under the usual falling rules. Nobody asks the player to join in. `sledding` gives the player a sled and uses the same runs, packing and `reserveRun`. The player may ignore the queue.

**McLennan bales.** Twelve hay bales, each 0.9 × 0.46 × 0.36 m, stand in one line along the fence by the parking lot from 1 December to 31 March. Twelve is chosen: 10.8 m covers the run-outs that point at the lot. Each is a 16 kg movable body that takes a hit (chosen, a usual small bale).

## States and edge cases

- **Hill states.** `unavailable` (terrain not loaded or not yet playable), `bare`, `rideable`, `open`, `closed`. Only designated hills use `open` and `closed`. A change of state never removes people in view. They finish their ride and walk away.
- **Terrain missing.** `slopeAt` returns `valid: false` and a zero slope. Cars and bikes fall back to their level rules, and no crowd is planned. Nothing throws.
- **Hill data missing or broken.** A feature whose `setup` throws stops every feature and the map, and one whose `update` throws takes its dependents down. So a failed load of the hill rows, sled models or sign face is caught inside `setup`: the slope rules still run, `available` is false for every hill and `report()` gives the reason.
- **Terrain replaced under a run.** New launches stop. Riders finish on the revision they started with, then the run is read again.
- **Car on two surfaces or over a crest.** The slope is the mean of the touching wheels. With fewer than two wheels touching, `a_s` is zero because gravity already acts on the airborne body.
- **Car across the slope.** `a_s` uses only the slope along the car. Side pull is handled by the tyres as today, so a car parked across a hill does not creep sideways.
- **Player leaves a rolling car.** `Driving.park` already refuses above 0.55 m/s. Below that the car is parked and holds, so nobody loses a car by accident. Entering it again starts `held`.
- **Traffic queue on a hill.** Residents hold with the brake at rest, as today, and their gap does not shrink.
- **Ice.** The tyre limit applies after the slope. A held car on too steep a sheet of ice slides, and the brake lights stay on.
- **Two requests for one run.** The first by game time wins, ties by lowest person ID. A reservation lapses 20 s after it was granted if the rider has not pushed off.
- **Run blocked for a long time**, for example by the player's car. The line waits 60 s, then riders use the next run. If there is none they leave.
- **Rider passes the end of the loaded area.** The sled stops at the last loaded cell and the rider stands up.
- **Closure while people are riding.** Reservations stop at once. The sign is placed by a city worker when `city-works` exists. Until then it appears only while no camera can see the spot.
- **Player far away, then returns.** Attendance is computed from the seed, date, hill, time and saved snow record, so the same people are on the hill after a save, a load or a trip across town. `save()` returns the snow record, packed cells and designated states. A ride in progress when the hill is unloaded counts as finished.
- **Summer.** No sleds, no signs, no bales and no packed tracks. The hill stays a hill for bikes, cars and balls.
- **Dog, bird or deer on the run.** An object to avoid.

## Interfaces

**Provided by `src/things/hills-and-slopes/thing.ts`:**

- `slopeAt(x, z, level)`, `gradeAt(x, z, dx, dz, level)` and the pure functions `slopePull(gradient)`, `bikeStep` and `sledStep`.
- `hills({city?, sled?, bounds?})`, `hill(id)`, `runs(hillId)`, `available(hillId)` and `report()`.
- `steepRoads(minGradient, bounds)`, each with street row, stations and gradient. `snow-clearing` uses it to plow hills after the main routes. `traffic-driver-ai` may use it to leave a longer gap downhill.
- `banks(minGradient, maxGradient, bounds)`: grassy slopes for `groundhogs`.
- `state(hillId)`: `{state, reason, since, snowDepthM, packed}`, and `subscribe(owner, fn)`, which returns a remover. The game has no event bus, so changes reach other items only this way, after the frame's changes are complete. A listener that throws is dropped and reported. Unknown hill, run or rider IDs throw instead of doing nothing.
- `reserveRun(runId, riderId)`, `releaseRun(runId, riderId)`, `packed(runId, station)` and `addRide(runId, stations)` for `sledding`, `sport-tobogganing`, `winter-recreation-actions` and `skiing-and-snowboarding`.
- `cars.load(id)`, new on `Cars`, for `vehicle-audio`.
- `registerCapture('hills-and-slopes', …)` with the readiness name `assets`.

**Needed from others:**

|Item|What is used|If it is not there yet|
|---|---|---|
|`city-terrain-elevation`, not built|`terrainAt`, `terrainSection`, `terrainReady`, `terrainChanged`, `terrainFailed`, `previewPage`|`Ground.raw`, current map only|
|`ground-material-behaviour`, not built|`at(contact)` for drag, tyre and foot grip, kind and snow cover|`Ground.surface` codes, `snowDepthM` and the constant 1.35|
|`physics-and-ragdoll`, built|wheel normals, bodies, falls, the new `connectRolling`|always there|
|`surface-weather-layer` and `environment-state`, built|`snowDepthM`, `ice`, `wetness`, `celsius`|always there|
|`placement-data`, built|family `hills-and-slopes/hills`|always there|
|`sign-face-generator`, built|the closed sign's face. Its catalogue has none, so add one entry to `entries.mjs` for each reason and rebuild|always there|
|`game-clock` and `events-calendar`, built|date, time, holidays|always there|
|`daily-routine-planner`, `ambient-population-density`, `crowd-rendering`, not built|real visits, more people and cheap distant figures|crowd residents by `guidance`, at most 10 on a hill|
|`human-body-generator`, not built|child and teenage bodies|adults and teenagers only, reported|
|`sleds-and-toboggans`, not built|the sled models and their own friction|two fallback sleds, below|
|`closures-and-snow-days`, not built|announced snow days|weekends and holidays only|
|`vehicle-handling-physics`, `bicycle-riding`, not built|take over the car and the player's bike|the built-in rules above|

**Test controls.** `walk.hillsQA`, only under `?qa`, has `slope(x, z)`, `reset(pose, seed)`, `ride({path, station, speed, power, direction, resident?})`, where `path` is the row in `data.streets` of `campus.json`, `sled({hill, mass, area, packed})`, `drop({shape, position})`, `crowd({hill, count})`, `props(rows)`, `detail('full' | 'reduced' | null)`, `setPacked(hill, value)`, `snowed(metres, hoursAgo)`, which writes the snow record, `inspect(hill, conditions)`, `hold(on)` for the driven car, `traffic({lane, station, speed})`, `grip(value)`, which forces the surface grip under every tyre until `clear()`, `advance(seconds)`, `trace()`, `view(position, target)`, `shade(minGradient)` and `clear()`. `advance` runs the game's own 120 steps a second. Milestone 1 delivers `slope`, `reset`, `view`, `shade` and `clear`, and each later milestone adds what its checks call.

The built `walk.bodyLab` places the player's car. Its `reset` sets a clear sky and 12:00, hides the crowd and traffic, and needs the `football ball` mesh in the scene. `place` sets the car level, and on Algonquin Drive the solver refuses it as a deep overlap unless it starts about 0.2 m above the road. Its traffic fixture only faces north on its own 50 m lane, so `traffic` is new and spawns on a real lane. The lab builds its own physics service, so `create` in the physics item's `thing.ts` must attach the rolling provider there too.

**Existing code and tests touched.** `cars.ts`, `solver.ts`, `body.ts` and `service.ts` of the physics item, `driving.ts`, `cycles.ts` and `crowd.ts`. `traffic.ts` needs no change, because `Cars.request` limits its demand. The builder must run and, where a test sits on sloping ground, update with the new expected value: `src/things/physics-and-ragdoll/cars.test.mjs`, `physics.test.mjs`, `streaming.test.mjs`, `falls.test.mjs` and `throws.test.mjs` in the same folder, `tests/traffic.test.mjs`, `tests/traffic-clock.test.mjs`, `tests/city-life.test.mjs`, `tests/recovery.test.mjs`, `tests/cycle-ride.mjs`, `tests/cycle-contact.mjs`, `tests/cycle-geometry.mjs`, `tests/free-roam.test.mjs`, `tests/phillip-exit.test.mjs`, `tests/driver-return.test.mjs`, `tests/fleet-grade.test.mjs`, and the check scripts `cars.mjs`, `falls.mjs`, `throws.mjs` and `check.mjs` in `tools/things/physics-and-ragdoll/`. A test on level ground must pass without a change. New tests go in `src/things/hills-and-slopes/`, since `tests/hills.test.mjs` already exists and covers building entrances.

**Files.** Code in `src/things/hills-and-slopes/`, sources in `tools/things/hills-and-slopes/`, exports in `public/assets/things/hills-and-slopes/`. Hill inputs sit in `tools/things/hills-and-slopes/placements/hills/` and are built with `node tools/things/placement-data/cli.mjs build hills-and-slopes hills`.

## Coverage

- **Slope rules** apply everywhere there is ground. They do not wait for hill records.
- **Current playable map.** On a 4 m grid from (−1320, −1290), joining all eight neighbours and using `slopeAt`, 97 patches at 12% or more cover at least 1,000 m² with at least 3 m of relief, and 46 of them reach the 5 m that makes a hill. The largest is the wooded slope by Algonquin Drive at (−340, 656), 4.92 ha and 25.3 m. The Playing Field 2 bank belongs to a 1.87 ha patch of 9.1 m centred on (−652, −499). One sled hill lies in this map.
- **Both cities.** All 799 patches are recorded in one build, with the six sled hills above, the peaks in OpenStreetMap and the checked list of steep streets. `available(id)` stays false until `terrainReady` accepts every terrain key the hill touches. A hill opens by itself when the playable area reaches it.
- **Designated hills before their streets exist.** McLennan, Hillside and Foxglove are built and checked offline through `previewPage` on isolated terrain pages. The final milestone lists the ones whose pages are not playable yet, and the item stays open while that list is not empty.
- **Kept separate.** The regional landfill is a working site and is recorded with `sled: none`. Chicopee's tube park has its own item.

Every part of the wish has its own subsection above. Two parts wait on other items: hills outside the current map on `city-terrain-elevation`, and children on sleds on `human-body-generator`.

## Art direction

Other items draw the terrain, grass and snow. This item adds only what sledding leaves on them.

- **Packed run.** One decal strip per run, 2.2 m wide at the top and widening to 4 m at the foot, laid on the snow. The material library has no packed snow, so this item supplies the texture. It is smoother and slightly darker than fresh snow, by 6 to 10% in brightness, with grooves 0.03 m deep along the direction of travel and boot prints on the climbing line. It fades in with `p` in four steps, at 0.05, 0.25, 0.5 and 0.8. At the foot it ends in a ragged fan where sleds stopped. The edge blends over 0.4 m. It is never a clean ribbon.
- **Fallback sleds**, used only until `sleds-and-toboggans` ships. One is a round saucer 0.66 m across and 0.11 m deep. The other is a moulded plastic sled 1.20 × 0.45 × 0.16 m with two runners, a raised front lip and a 1.5 m rope. Colours are red, blue, orange and faded purple. Both are scuffed white along the bottom edge, with packed snow in the corners. No brand names.
- **Hay bale.** 0.90 × 0.46 × 0.36 m with two strings, loose straw at the ends and snow on top. Six rotations and two stages of wear keep a row of twelve from repeating.
- **Closed sign.** An aluminium panel 0.60 × 0.45 m on a post, its lower edge 1.2 m above the ground, made by `sign-face-generator`. The words are "HILL CLOSED" with the reason in smaller type, for example "Icy conditions". I found no photograph of Kitchener's own sign, so the wording is chosen and it carries no city logo. Replace it if a photograph turns up.
- **People.** Winter clothing comes from the clothing items. Riders sit with knees bent and lean back, holding the rope or the rim. Heads and shoulders react to bumps, never frozen in one pose.

|Asset|Near triangles|Reduced triangles|Reduced from|Most at once|Worst total|
|---|---|---|---|---|---|
|Sled|600|120|40 m|50|30,000|
|Hay bale|220|44|30 m|12|2,640|
|Closed sign with post|180|60|30 m|2|360|
|Packed run strip|2 per metre of length|the same|never|5 runs × 126 m|1,260|

The worst total is 34,260 triangles. Draw calls: 4 for sleds (2 shapes × 2 detail levels, instanced), 2 for bales, 1 for signs, 1 for strips, and 3 more for shadows, 11 in all. Textures: one 1024 × 1024 sheet for sleds, bales and posts in BC7 with colour, normal and roughness, 3 × 1.33 MB = 4.0 MB with mipmaps, and one 512 × 1024 packed snow strip set, 3 × 0.67 MB = 2.0 MB. That makes 6.0 MB. On phones the same sheets in ASTC 6×6 take 2.7 MB. These sums fit the chosen first share of a new item in the [performance budget](performance-budget.md): 100,000 triangles, 32 calls, 32 MiB and 1 ms on a laptop, and half the first three with 2 ms on a phone. Nothing has been measured. People count against the crowd items.

At 40 m in a 600 pixel high view with the player's 55° lens one metre covers 600 / (2 × 40 × tan 27.5°) = 14.4 pixels, so a 1.2 m sled is 17 pixels long and its rope is below one pixel. The reduced sled drops the rope and the runner detail and keeps the lip and the outline.

Reference asset: render the sleds and bales beside the built `carton` and `tall` cup from [food and drink items](food-and-drink-items.md), in `public/assets/things/food-and-drink-items/`, under the same light, to match edge softness, wear and texture density. 

Sound uses recordings through the sound pipeline: a plastic hiss whose loudness follows speed from 1 to 9 m/s, a scrape on ice, a dull thump into a bale and voices from the crowd items. Nothing is synthesized.

## Milestones

```json
[
  {"title":"Read the true slope anywhere and record the current map's hills","goal":"slopeAt and gradeAt answer from the terrain, the current map's hills and steep streets are recorded, and a shaded QA view shows every bank of 12% or more on the real ground."},
  {"title":"Cars strain uphill, creep and roll back","goal":"The player's car loses and gains speed on Algonquin Drive by its measured gradient, resident cars pull away more slowly up Hickory Street West, all hold when braked or parked, and level streets behave as before."},
  {"title":"Bikes coast down and dropped things roll away","goal":"A bike gathers speed down Path 3 West and slows on the way up, a test resident walks a bike up a steep climb, and balls roll by surface on asphalt, grass and snow."},
  {"title":"One resident sleds the bank beside Playing Field 2","goal":"A resident climbs beside the run, pushes off, rides the real fall line with the sled rules, stops on the field and goes again, and the snow packs into a visible run."},
  {"title":"Snow day crowds, turns, closures, signs and bales","goal":"The right number of people come for the date, hour, snow and cold, take turns on the run, obey inspections and leave by dark, with the closed sign and hay bales built."},
  {"title":"Every hill and sled hill in Waterloo and Kitchener","goal":"All hill records, checked steep streets and the six sled hills are built for both cities, the designated Kitchener hills run on their real terrain, and every hill opens when its pages become playable."}
]
```

## Acceptance checks

**Setup.** Run each scene as a [capture harness](capture-harness.md) case on Ralph, the Apple silicon Mac mini: `device` desktop, `viewport` [960, 600], `sky` Clear, `seed` 138, and `wait` for game, fonts, terrain, pose and, from Milestone 4, `hills-and-slopes/assets`. The case's `when` sets the date and clock. Replacing `Date.now` alone does not. JUNE is `2026-06-16T12:00:00-04:00`. SATURDAY is `2027-01-16T14:00:00-05:00`. FRIDAY is 15 January 2027, `-05:00`. Each other hour is its own case. SNOW is `walk.environmentQA.replacePins('hills', {global: {snowDepthM: 0.15, celsius: −5, ice: 0, wetness: 0}})`. `clearPins('hills')` removes it. Pins are not saved, so set them again after a reload. Times are `advance` times. PLAYER is the game's own following camera. WIDE is a fixed harness camera, whose lens is 56°.

|Name|Pose east, south, yaw, pitch|WIDE camera|
|---|---|---|
|HILL UP|−304.3, 613.5, 2.3717, 0.18|[−283, 11.6, 592] → [−314.1, 13.3, 623.5]|
|HILL DOWN|−325.2, 635.0, −0.7697, 0.18|the same|
|PATH|−423.2, −284.4, −1.210, 0.18|[−400, 12.5, −330] → [−411, 9.2, −289]|
|BANK TOP|−705, −397.5, 1.8675, 0.18|[−738, 13.2, −432] → [−726, 11.3, −391]|
|BANK FOOT|−760, −381, −1.279, 0.10|the same|

TEST CAR is `walk.bodyLab.reset(pose, 138)`, then `place({car: 'player', id: 'car-58', family: 0, position, yaw, speed: 0})`, with position [−1.39, 0.42, 1.43] at HILL UP and [1.39, −0.01, −1.43] at HILL DOWN. That is 2 m ahead and 0.2 m above the road. Call `cars.input(0, 0, true)` and advance 3 s to settle, then start timing.

In the height, tree and collision data these poses are on open ground and the camera lines are clear. Nobody has looked through them yet. The expected numbers were worked out from the code and data outside the game.

1. **Milestone 1, player view.** JUNE, HILL UP. The road climbs away. `slope(−314.1, 623.5)` gives east −0.1062, south 0.0614 and gradient √(0.1062² + 0.0614²) = 12.27%, each within 1.0 percentage point. Along the uphill direction (−0.697, 0.717) the grade is 0.1062 × 0.697 + 0.0614 × 0.717 = 11.8%. At (−710.7, −395.7) on the bank the gradient is √(0.4229² + 0.1553²) = 45.1% ± 2. At (−745, −385) on the field it is 0.25% ± 0.5.
2. **Milestone 1, wide view.** JUNE, HILL UP, WIDE and then a view from [−340, 120, 480] to [−340, 15, 656], with `shade(0.12)`. The shading covers the wooded slope and leaves the houses' flat lots clear. The build report counts 97 patches of at least 1,000 m² and 3 m of relief in the current map, and 46 with 5 m or more, each ± 3. The largest is centred within 15 m of (−340, 656).
3. **Milestone 1, edge case.** `slope(99999, 0)` returns `valid: false` with gradient 0 and throws nothing. `steepRoads(0.10)`, measured over 40 m, includes Algonquin Drive at 11.5% and lists Barrel Yards Boulevard, whose 15.7% is a step in the terrain grid, as rejected with that reason. With the hill rows' request blocked, the game still starts, `slope` answers and `report()` says why no hill is available.
4. **Milestone 2, player view.** JUNE, TEST CAR at HILL UP, then `cars.input(1)` for 3.00 s. It covers 17.9 m ± 1.0 and reaches 11.8 m/s ± 0.6. At HILL DOWN it covers 27.3 m ± 1.4 and reaches 18.0 m/s ± 0.9. The present code gives 22.7 and 22.9 m, so either fails if the slope is missing. The car, the road and the horizon tilt together.
5. **Milestone 2, wide view.** JUNE, HILL DOWN, WIDE, TEST CAR. After `hold(false)` and 5.00 s with no input it has rolled 6.5 m ± 0.8 and reaches 2.1 m/s ± 0.25. Then place it at HILL UP with `speed` 8, skip the settling and give no input. It stops after 13.7 m ± 1.0 at 3.8 s ± 0.3 and is moving backwards at 1.9 m/s ± 0.3 at 7.0 s.
6. **Milestone 2, edge cases.** JUNE.
   - At HILL DOWN call `hold(false)`, let the TEST CAR roll for 2 s, then hold Space for 0.50 s and release it. It moves less than 0.05 m in the next 20 s. It moves no more after `walk.city.drive.park(walk.p, walk.chase)` parks it there.
   - With `grip(0.12)` the held car stays, because 1.35 × 0.12 = 0.162 is more than the 0.118 gradient. With `grip(0.06)` it wakes and slides at least 1 m in 5 s, because 1.35 × 0.06 = 0.081 is less.
   - In the flat fixture of `cars.test.mjs` the full throttle trace is the same as before this milestone within 0.01 m after 3 s.
   - `traffic({lane: 32, station: 416, speed: 0})` fixes the driver's acceleration at 2.44, the most a resident car has. The car climbs Hickory Street West at 6.3% and reaches 1.84 m/s ± 0.15 after 1.00 s, against 2.44 today. On lane 33 from station 228, downhill, it still reaches 2.44.
   - A car fed by `supplyWheels` gets no slope term. The same must hold for `useWheels` once that hook exists.
7. **Milestone 3, player view.** JUNE, PATH. `ride({path: 502, station: 65, speed: 2, power: 0, direction: 1})`. After 3 s the bike is at station 74.9 at 4.9 m/s, after 5 s at 87.1 at 7.4 m/s. It peaks at 7.8 m/s at 5.9 s and is at 123.1 at 6.7 m/s after 10 s. Distances ± 1.5 m, speeds ± 0.4 m/s. With the slope set to zero it never passes 2 m/s and reaches station 84.5 at 14 s. The bike is a copy of the rental e-bike's model with a test rider.
8. **Milestone 3, wide view.** JUNE, PATH, WIDE. `ride` a resident, held by `crowd.guidance`, uphill from station 105 at 4 m/s with 120 W. The path averages 9.4% between stations 60 and 100, where the steady speed is about 1.3 m/s, below the 1.5 m/s limit. They get off once, push the bike at 1.2 m/s ± 0.15 past station 65 and get back on once. There is no second change within 15 m.
9. **Milestone 3, edge cases.** `drop({shape: 'ball', position: [−318.2, 627.8]})` with radius 0.11 m on Algonquin Drive in JUNE. In 3.0 s it moves 3.5 m ± 0.5 and reaches 2.2 m/s ± 0.3. By the formula at the local 13.2%, (9.81 × 0.131 − 0.4 × 0.11 × 3) / 1.4 = 0.82 m/s², which gives 3.7 m before the road flattens. A 0.3 m cube there moves less than 0.05 m. On the bank at (−708.8, −396.3) the ball on grass moves 10.4 m ± 1.5 in 3.0 s, against 11.5 m today. With SNOW it moves 6.6 m ± 1.0 in 3.0 s and stops by itself within 9 s, after 16.6 m ± 3. On the flat field at (−724.1, −391.7) it stays in both. The solver gave these figures with the new resistances set on the ball by hand.
10. **Milestone 4, player view.** SATURDAY with SNOW, BANK TOP, `sled({hill: 'playing-field-2-bank', mass: 73, area: 0.5, packed: 0.667})`, so μ = 0.12 − 0.06 × 0.667 = 0.08. Stand 3 m to the side and watch the rider leave. At 1 s the sled has gone 2.6 m, at 3 s 15.6 m, and at 5 s 29.4 m. The top speed is 7.9 m/s ± 0.4 after 13.8 m. It stops 51.3 m ± 3 from the start after 12.5 s ± 0.8, near (−753.5, −381.1). It passes through no tree and stays within 0.03 m of the snow surface while it is sliding.
11. **Milestone 4, wide view.** The same place, BANK FOOT, WIDE. Run the same rider with `packed` 0 and then 1. The first stops at 36.6 m ± 2.5 and the second at 65.8 m ± 4, a difference of 29.2 m ± 4. After 20 rides from `packed` 0 the run reads 20 × 0.05 = 1.0, and pictures after 0, 5, 10 and 20 rides show the track getting clearer, with no hard edge.
12. **Milestone 4, edge cases.** The player stands in the run at (−726.8, −390.1). The rider is there after 4.0 s at 6.9 m/s if nothing turns it, so it must lean or drag and either miss the player or reach them at under 6.9 m/s. The bump follows the normal falling rules and control returns. In JUNE no resident starts and `sled` stops within 3 m at μ 0.45 on level ground. While the player's camera watches, no person or sled appears or vanishes. The waiting sledders are in `crowd.selected`, and the player can talk to one.
13. **Milestone 5, player view.** SATURDAY with SNOW and `snowed(0.15, 20)`, BANK FOOT. The expected number is round(10 × 1.0 × 1.0 × 1.0) = 10 people. Stay for 300 s. Never more than one rider is on the run, nobody climbs within 3 m of its centre line, and between 8 and 20 rides finish. One turn takes about 12 + 5 + 57 + 10 = 84 s to ride, leave, climb 51 m at 0.9 m/s and wait. Ten people, a third of them resting, could make 6.7 × 300 / 84 = 24 rides, so the single run sets the limit: 300 / (12.5 + 7) = 15 rides, or 20 with the shortest waits. The lower bound of 8 allows for a slow start.
14. **Milestone 5, wide view.** The same bank, WIDE, SNOW and `snowed(0.15, 20)`, in five SATURDAY cases at 10:00, 12:00, 14:00, 16:30 and 17:45. The counts are 3, 6, 10, 6 and 0, each ± 1 while people walk in and out. On FRIDAY at 14:00 it is round(10 × 0.1) = 1, and at 16:15 it is 6. At −20 °C on SATURDAY at 14:00 it is round(10 × 0.3) = 3. Without `snowed` it is round(10 × 0.5) = 5. The same date and seed give the same people twice, and again after a save, a reload and the pins set again.
15. **Milestone 5, edge case.** Call `inspect` on the McLennan, Hillside and Foxglove records with seven sets of conditions that match the city's notices. Pooled water at Foxglove and Hillside closes those two and leaves McLennan open. Ice 0.8 and bare patches on 30% of McLennan closes only McLennan. Pooled water everywhere closes all three, ice 0.6 with water closes all three, and three sets with 0.10 m of clean snow open all three. A closed hill with peak 50 gets round(50 × 0.1) = 5 people. The closed sign reads "HILL CLOSED" with the right reason and never appears in view. An unknown hill ID throws.
16. **Milestone 5, detail.** SATURDAY with SNOW, WIDE camera 40 m from a row of all sled shapes, 12 bales and 2 signs that `props` puts on the bank. Capture once with `detail('full')` and once with `detail('reduced')`, with the same pose, light and frame. At least 99% of pixels differ by no more than 8 of 255 in any channel and none by more than 40. Walk from 60 m to 20 m. No change of shape is visible in the recording.
17. **Milestone 5, performance.** On Ralph, SATURDAY with SNOW, BANK FOOT facing the hill, with 10 people from `crowd` and 50 sleds, 12 bales, 2 signs and 126 m of track from `props`, measured for 60 s after 10 s of warm-up. Fifty sleds is the McLennan and Sandowne peak. Fifty people cannot be shown today, because the crowd list stops at 43, so repeat with 50 when the crowd items lift that. This item adds at most 34,260 triangles, 11 draw calls, 6.0 MB of textures and 0.5 ms of processor time a frame at the 95th percentile. The 0.5 ms is chosen. First measure the frame at this pose without the item. The whole frame stays within 20 ms at the 95th percentile, or the measured baseline plus 0.5 ms if that is already higher.
18. **Milestone 6, player view.** For McLennan, Hillside and Foxglove, on isolated terrain from `previewPage`, which `city-terrain-elevation` must deliver first, or on the playable map once it reaches them, stand at the top and ride one 38 kg child-weight test sled at μ 0.08. Top speeds are 8.7, 9.0 and 8.8 m/s, each ± 0.5, and all lie between 6.3 and 11.2. McLennan stops 126 m ± 8 from the start, before the rise at 130 m.
19. **Milestone 6, wide view.** For each of the six sled hills take one fixed view across the slope and one map drawing over 2026 imagery. Each run starts and ends on open ground, no run comes within 3 m of a mapped tree, wall, fence or road, and McLennan shows 12 bales between the runs and the parking lot. The report lists 799 hills ± 5% at the 10.0 × 13.7 m cell size. The measured relief is within 1.0 m of 56.2 at Deer Ridge, 65.9 at Natchez Woods, 58.8 at Chicopee and 31.9 at McLennan.
20. **Milestone 6, edge case.** Every designated hill whose terrain pages are not playable has `available` false, no people, no props and no loaded textures. Load one of its pages and then the rest. It becomes available only after the last one, without a reload. The report names every hill still waiting and every steep street that was rejected, with its reason. On Cedar Street South, 14.7%, dry, the TEST CAR at full throttle from rest gets 5.211 − 9.81 × 0.1454 = 3.78 m/s² in the first 0.25 s, ± 0.3.

### What still needs a running game

Nothing in this spec has been run in the game, so all twenty checks remain. These need the most care:

- whether the climb on Algonquin Drive feels like effort and not like a weak engine, compared with a Grand Theft Auto V hill climb filmed and counted frame by frame;
- whether creeping starts at the right slope, 3%, or surprises players who stop on a hill;
- the clear view of each WIDE camera, with leaves and buildings drawn;
- whether `walk.bodyLab.reset` finds the park's `football ball` mesh at HILL UP and HILL DOWN;
- the sled's look and speed against real footage of a plastic sled on a short bank;
- the chosen values for push-off, leaning, foot drag, packing per ride and falls;
- the crowd curve, the wait at the top over a whole afternoon and the frame time.

## Out of scope

- The shape of the ground, its earthworks and its accuracy: `city-terrain-elevation`. Berms and retaining walls have their own items.
- Grip, drag, sounds and marks of each ground kind: `ground-material-behaviour`. Snow falling, lying, drifting and melting: `snow-cover-accumulation`.
- Full vehicle physics: `vehicle-handling-physics`. Engine sound: `vehicle-audio`. Riding a bike as the player: `bicycle-riding`.
- Walking up and slipping on slopes: `player-controller`, `slope-slide` and `ice-and-snow-footing`.
- The player's own sledding, with its camera and controls: `sledding`. Organized play and the Chicopee tube park: `sport-tobogganing`. Skiing: `skiing-and-snowboarding` and `chicopee-ski-and-summer-resort`.
- Final sled models: `sleds-and-toboggans`. The rest of the park: `mclennan-park`.
- Plowing and salting hills: `snow-clearing`. Announcing snow days: `closures-and-snow-days`.
- Landslides, erosion and digging.
