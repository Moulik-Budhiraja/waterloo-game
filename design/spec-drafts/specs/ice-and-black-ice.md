# Ice patches, black ice and freezing rain glaze

## Summary

This item decides where thin ice lies in Waterloo, how thick it is, how it looks and what happens when someone meets it. It keeps a small hourly water and ice record for six kinds of place: sunny road, shaded road, walk, bridge deck, downspout patch and puddle. It draws the result inside the existing surface weather layer, so glaze, black ice and downspout ice need no new models. Puddle ice cracks under a foot or a wheel. The player and residents slip and catch themselves, residents shuffle over ice they can see, and cars slide until the vehicle items take that over.

The ice comes from the same seeded weather as everything else, so the same date and seed always give the same ice.

## References

Items marked "search summary" were read only as a search result, because the page refused the request or was not opened. Clip counts come from another spec in this project, as stated. No footage was timed for this spec.

|Source|Date|What it shows|What to take|
|---|---|---|---|
|[Black ice, Wikipedia](https://en.wikipedia.org/wiki/Black_ice)|read December 2026|Black ice is clear, so the road shows through. Bridges freeze first because air cools them above and below. Road salt works down to about −18 °C.|Clear ice with no white tint. A separate, colder bridge row.|
|[Why bridges ice before roads](https://biologyinsights.com/why-do-bridges-ice-before-roads-the-science-explained/)|read December 2026|With air at 1 °C a road can be at 1 to 2 °C while a bridge deck is at −1 °C.|The bridge row sits 2 °C below the road row.|
|[Road surface readings](https://road511.com/blog/black-ice-road-surface-temperature-api.html)|October 2026|One road read −2.2 °C under air at +0.6 °C. By day the median road was 3.5 °C warmer than the air across 1,462 stations.|A clear-night loss of 2 °C and a midday sun gain of up to 5 °C.|
|[Crunchy puddles](https://fwni.org/2024/01/10/crunchy-puddles/)|10 January 2024, search summary|Water drains from under a frozen skin and leaves hollow ice that crunches.|White, hollow puddle ice that breaks.|
|[The puddle gets its grooves](https://www.storyofsnow.com/blog1.php/the-puddle-gets-its-grooves)|undated, search summary|Curved lines and white air pockets in puddle ice.|The ring pattern of the white pockets.|
|[Walking on ice](https://www.tandfonline.com/doi/full/10.1080/23249935.2022.2122760)|2022, search summary|Steps averaged 64 cm on ice and 78 cm on asphalt, at a slightly higher step rate.|Shorter steps at a slightly higher rate, not slow motion.|
|[Shuffling gait study](https://www.nature.com/articles/s41598-021-91683-5)|2021, search summary|How people change their gait when they shuffle.|Low, flat feet and a small stride.|
|[Winter boots on ice](https://doi.org/10.1016/j.apergo.2025.104678)|2025, cited from `ground-material-behaviour`|Boots rated 0° slipped on 36% of steps. Boots rated 9 to 10° slipped on 4 to 5%.|Slips are common on ice but most steps hold.|
|[Pedestrian slip clip](https://tenor.com/view/walking-on-a-slippery-road-viralhog-slip-down-fall-down-trip-gif-27345358)|4 January 2023, counts from `ground-material-behaviour`|First slip at frame 22 and upright at frame 52, at 25 frames per second, so 1.2 s.|The 1.2 s slip and catch.|
|[Kitchener-Waterloo ice storm](https://www.cbc.ca/news/canada/kitchener-waterloo/ice-storm-hits-kitchener-waterloo-guelph-wellington-1.4620175)|April 2018, search summary|Up to 25 mm of ice, with slippery roads and sidewalks.|The upper end for local glaze.|
|[Boxing Day freezing rain](https://www.cbc.ca/news/canada/kitchener-waterloo/messy-boxing-day-storm-could-bring-5-mm-of-freezing-rain-to-waterloo-region-guelph-9.7028291)|December 2025, search summary|A forecast of up to 5 mm in Waterloo Region.|An ordinary event is a few millimetres.|

Map facts come from `public/assets/campus.json`, dated 13 December 2026. Shade shares were calculated for this spec with a Node script from building outlines and the sun on 21 January. They leave out trees and hills, and treat a building with no recorded height as 6 m tall.

Ice amounts quoted below were calculated in Node with the project's own weather, temperature and sun functions and the rules in this spec. The game was not run, so no pose, look or frame time here has been seen or measured in it.

## Player experience

It rained lightly at 0 °C before dawn. The player steps outside and the whole sidewalk has a thin wet shine that does not move like water. A resident ahead has shortened her steps and keeps her feet flat. The player runs, turns at the corner, and one foot shoots out. Arms fly up, the body dips, and the player is upright again within 1.2 s, still moving the way they were steering.

By late morning the glaze is gone from the sunny side. It lasts longest on the shaded side and on the bridge. On another cold morning the streets are dry, but the footbridge over the creek is slick and nothing marks it. By the front corner of a house, a pale lumpy tongue of ice runs out from the downspout and stays for weeks. In a parking lot a white-skinned puddle crunches underfoot. The second step breaks it into plates over dark water.

**Good version.** Ice is where water and cold would put it. The player can learn it: bridges, shade, downspouts and dips. Black ice is fair, because a low view towards the light shows a faint smooth shine. A slip is quick and funny, and it never takes the controls away.

**Bad version.** Every winter road is a white rink. Patches are blue discs with hard edges. The player falls every few metres, or a slip locks the keys. Residents skate in slow motion or slip together. Ice appears indoors, under a canopy or on a hot afternoon.

There are no prompts, warnings, meters or messages about ice.

## Behaviour and numbers

Values marked "chosen" have no direct source, and the reason follows them.

### The six rows

Each row holds `iceMm` and `liquidMm`, and is stepped once per game hour.

|Row|g, °C|f|Liquid cap|Ice cap|Wear, mm/h|
|---|---:|---:|---:|---:|---:|
|road|1|1|0.5 mm|30 mm|0.06|
|shade|0|0|0.5 mm|30 mm|0.06|
|walk|0.5|1|0.5 mm|30 mm|0.02|
|bridge|−1|1|0.5 mm|30 mm|0.06|
|spout|0.5|0.5|4 mm|30 mm|0.02|
|puddle|0.5|1|20 mm shared with ice|20 mm|0.02|

- `g` is how much warmer than the air the surface is without sun. The road and bridge values follow the bridge source. The others are chosen to fall between them, because walks are thinner than roads and open to the air on one side only.
- `f` is the share of direct sun that reaches the surface. Downspouts get half, chosen because a house wall blocks half the sky.
- The liquid caps are chosen: a sloped road sheds all but a thin film, and 20 mm is an ordinary sidewalk puddle.
- The 30 mm ice cap is chosen so that a downspout patch stays a patch and does not become a mound that needs its own shape.
- Wear is chosen. Tyres remove ice about three times as fast as feet, and an unsalted glaze still lasts for hours.

**Contact temperature.** With air temperature `T` in °C, cloud share `c` from 0 to 1, and `sun` as the sine of the sun's height:

`C = T + g − 2·night·(1 − c) + 5·max(0, sun)·f·(1 − 0.8·c)`

`night` is 1 when the sun is below the horizon and 0 otherwise. During freezing rain use `C = min(−2, C)`, because the drops freeze as they land. The 0.8 cloud factor is chosen so that a fully overcast noon still gives a fifth of the sun's warmth.

Extremes: a clear night at T = 0 °C gives −1 on road and −3 on a bridge. Full cloud at night gives +1 and −1, which matches the bridge source. With the sun straight overhead and no cloud the road is 6 °C above the air. The sun never reaches that height in Waterloo.

**Water added each hour**, in mm. `rain` is all liquid that fell, including freezing rain. `melt` is melted snow.

|Row|Water added|
|---|---|
|walk|`rain`|
|road, shade, bridge|`rain + 0.5·melt`|
|spout|`10·(rain + melt)`|
|puddle|`8·(rain + 0.5·melt)`|

The factors are chosen. A roof sends water from a large area to one small patch, and a dip collects from the paving around it. Half of the melt reaches a road because the other half drains from the bank into the ground.

`melt` is `meltMm` from `snow-cover-accumulation`. Until that item ships, use the fallback, limited to the water left in the snow:

`melt = 0.25·max(0, T) + (T > −5 ? 0.5·max(0, sun)·(1 − 0.8·c) : 0)`

The fallback keeps one store of snow water in mm for the whole city. Each hour, first add that hour's `waterMm − liquidMm`, then take away `melt`. The store starts at 0 on 1 September and is stepped with the rows.

**When to sample.** Take the hour's amounts from `totals(start, end)`. Take temperature, cloud and sun at the middle of the hour. Apply the game's precipitation limits to the temperature: snow at most 1 °C, freezing rain −5 to 0 °C, rain at least 0.5 °C. The function that does this, `constrain` in `air.ts`, is not exported from the feature's index today, so milestone 1 exports it. The numbers in this spec depend on this choice, mostly near sunrise.

**Order inside one hour:**

1. Add the water.
2. Call `film(sample, {contactC: C, liquidMm, iceMm, hours: 1})` from `temperature-and-comfort`. It freezes or thaws at most 0.25 mm per °C per hour. In an hour without precipitation it also dries some liquid when `C` is above 0 °C. It needs a complete environment sample (temperature, humidity, wind, precipitation and origins), not only the contact temperature, and refuses liquid and ice above 1,000 mm together. Skip this call in an hour when treatment is working.
3. Apply the caps. Extra water drains away.
4. Drain. Liquid halves in every row except puddle. A puddle loses 0.3 mm when `C > 0`.
5. Apply treatment, described below.
6. Take away wear, stopping at 0.

**Ice value.** `I = min(1, iceMm / 0.25)`. So 0 mm gives 0, 0.125 mm gives 0.5, and 0.25 mm or more gives 1. A quarter of a millimetre is chosen because it is enough to cover the grain of asphalt. All rules for feet and tyres use `I`. Looks and cracking use `iceMm`.

**Between hours**, blend each amount in a straight line from the last hour's end value to the next, so ice grows and melts without a jump.

**Season start.** Every row starts empty on 1 September at 05:00 UTC and is stepped to the present hour. A saved game stores no rows. It replays them from the weather seed, which `weather-system` saves. A new game has a random seed. A replay to 15 March is 4,680 hours. Behind a loading screen step 48 hours per frame, so that replay takes 98 frames. In play step 3 hours per frame, which takes 1,560 frames, or 26 s at 60 frames per second. In Node on the writing computer, one hour of weather, `film` and all six rows took about 0.37 ms, so 3 hours cost about 1.1 ms and 48 hours about 18 ms. This was not timed in the game. The builder must time it on Ralph first and lower the hours per frame if a frame spends more than 2 ms in play. Share those samples with snow when it is present.

**Which weather.** The rows always follow the seeded plan, through `totals` and `curve`. They never use `effectiveTotals`, because a sky chosen by hand or a live report has no history to freeze. While `snapshotOverrides().simulated` is false, the reader returns null, the layer's own estimate shows, and there are no slips, cracks or slides from this item. The rows keep stepping, and return when automatic weather does. QA replays ignore this rule.

### What the weather gives

These are hours with `I` of at least 0.5, from 1 September 2026 to 15 March 2027, with treatment off.

|Seed|Road|Shade|Walk|Bridge|Bridge but not road|Shade but not road|
|---:|---:|---:|---:|---:|---:|---:|
|17|40|85|104|127|87|45|
|5|97|198|197|315|218|101|
|99|94|167|155|319|225|73|
|1|119|207|208|349|230|88|
|2|44|87|95|185|141|43|
|3|141|254|311|413|272|113|

Seed 17 also has 2,116 hours of downspout ice and 2,530 hours of puddle ice. Slippery roads are therefore a few days a winter, while downspout ice is an ordinary sight.

### Where each row applies

A build tool, `tools/things/ice-and-black-ice/places.mjs`, bakes the places from the map.

- **Base.** Every outdoor ground contact uses the walk row unless a place below covers it.
- **Roads.** `road`, `service` and `aisle` records use the road row.
- **Shade.** For each 4 m of road, find the share `s` of the 21 January sun that reaches it. The shade weight is `w = clamp((0.65 − s) / 0.30, 0, 1)`. Thickness is `mix(road, shade, w)`. So `s` of 0.35 or less is fully shaded and 0.65 or more is fully sunny. If snow's baked `fj` shade is present, use it as `s`. For a path, use the same weight between walk and shade.
- **Bridges.** Use the bridge row on the 24 street records with `bridge: true` and without `sky: true`: 20 footpaths, 2 bike paths and 2 service roads. The 15 with `sky: true` are enclosed walkways and stay dry.
- **Downspouts.** Until `roof-kit` supplies its outlets, infer them on `city.style: 'home'` buildings. Put one 0.3 m in from a front corner and one more at a corner for each further 12 m of eave, to a limit of four. Mark them `inferred`.
- **Puddles.** Until `puddles-and-pooling` supplies them, infer the lowest ground point in every 40 m of path and parking edge. Skip it if it is less than 0.02 m below its surroundings. The radius is 0.4 to 1.2 m, chosen by a hash of the place number. Mark it `inferred`.

The shade calculation found 737 of 15,470 road samples in shade, and 5,505 of 39,181 footpath samples. Good examples are Ezra Avenue from (1269.6, −165.5) to (1345, −202.4), and Barrel Yards Boulevard from (955.6, 536.6) to (963.5, 616.5).

**Overlaps.** Where two street places overlap, use the thinner ice, because traffic keeps a crossing clearer. Then compare with any downspout or puddle there and use the thicker. A place applies only within 1.5 m of its own height, so a bridge does not ice the path beneath it.

**Downspout patch shape.** The patch starts at the outlet, 0.4 m wide, and spreads to 1.4 m at 2.4 m downhill. On flat ground it runs straight out from the wall. Its length is `2.4·min(1, iceMm / 6)`, so it creeps outward as it thickens. The edge is broken by 0.12 m of noise. These sizes are chosen to match a sidewalk-width tongue of ice.

### Treatment

`snow-clearing` will own salt. Until it registers, use this default.

- Treated places are arterial and collector roads from the snow spec's name list, Ring Road, and campus footpaths at least 3 m wide. Local streets, house walks and the 24 mapped bridges are not treated.
- When a treated place ends an hour with `I ≥ 0.5`, treatment starts at the beginning of the hour that is 2 h later.
- For the next 24 h, while `C ≥ −12 °C`, nothing freezes there and ice melts by 1 mm/h. Below −12 °C treatment does nothing. The black ice source gives about −18 °C as the limit of salt. The −12 °C limit is chosen because salt slows down well before that. The delay, the 24 h and the melt rate are also chosen, so that a main road clears within a morning.
- If ice returns after 24 h, the cycle starts again.

Worked example, seed 17, 15 November 2026. The road row ends the 04:00 hour at 0.44 mm, so treatment begins at 07:00. The road has 1.32 mm by then. The 07:00 hour gives 1.32 − 1.00 − 0.06 = 0.26 mm. The 08:00 hour ends at 0. An untreated road still has 1.34 mm.

### Look

|Kind|When|Appearance|
|---|---|---|
|`black`|road, shade, walk or bridge ice with no freezing rain since it formed|Clear. Asphalt grain fades by 70%. Roughness 0.12, and reflection strength 0.30. No tint and no visible edge.|
|`glaze`|the same four rows after freezing rain, until that ice has gone. Downspouts and puddles always keep their own kind.|Clear and brighter. Roughness 0.06 with fine bumps 4 to 8 mm across.|
|`spout`|downspout patch|Pale grey-white, in overlapping lobes. Opacity rises to 0.65 at 10 mm.|
|`puddle`|puddle place|Dark clear ice with white air pockets in curved rings.|

Reflection strength is multiplied by `I`. The numbers are chosen so that black ice is fainter than the layer's present ice look, and can be found only by its shine.

White share of a puddle is `clamp((20 − iceMm − liquidMm) / 10, 0, 1)`. A full puddle is dark at 0. When 10 mm or more has drained away it is fully white. A puddle that froze solid at 19.68 mm gives 0.03, so it is dark and hard.

Snow deeper than 0.02 m hides ice completely, and hiding starts at 0.005 m. The ice remains underneath, and it returns to view when the snow goes. Read the depth from the layer's `snowDepthM` at the contact. With seed 17 the fallback snow store holds 2.6 mm of water on 15 January, 14.3 mm on 23 January and 12.4 mm on 26 January, so lying snow can hide the ice in all the January checks unless they pin the depth to 0.

### Puddle cracking

|Ice|One person's step|Car wheel|
|---|---|---|
|under 2 mm|breaks at once|breaks|
|2 to under 8 mm|cracks, and a second step within 0.35 m breaks it|breaks|
|8 to under 20 mm|cracks but holds|breaks|
|20 mm, or no liquid and white share below 0.1|holds with no mark|holds|

The limits are chosen. A thin skin should always give, and a puddle that has frozen to the bottom has no hollow to break into.

A crack is 7 radial lines and 2 rings within 0.35 m, turned by a hash of the place and impact number. Breaking replaces the ice within that circle by 5 to 9 plates, with dark water or bare wet ground between them.

|Time|Event|
|---|---|
|0 s|Foot or wheel touches. The result is decided from the thickness now.|
|by 0.05 s|Lines show and the crack sound starts.|
|0.05 to 0.20 s|If it breaks, plates tilt by up to 6° and water shows.|
|0.20 s|Still. No loose pieces are created.|

A step that lands outside the ice, or while the player is in the air, does nothing. A landing from a jump counts as two steps. Feet use the `plant` markers described under Player slip. For wheels, read `cars.wheels(car)` after physics, within 60 m of the player. A wheel counts once, when it enters a puddle circle with load on it. An impact heals when 1 mm of new ice has formed since it was made, or when the puddle has melted. Keep the 256 newest impacts in the save. When full, drop the oldest beyond 60 m, or the oldest of all if none is that far. An impact stores the place id, position, time, thickness, whether it broke and its number. On load, drop an impact whose place no longer exists or whose time is after the present.

A broken circle counts as `I = 0` for slips and as water for footstep sound.

### Player slip

This item owns the upright slip and catch only. Falls belong to `ice-and-snow-footing`.

Test once each time a foot lands, when `I ≥ 0.5`, the player is upright outdoors, and at least 4 s have passed since the last slip.

A landing is a `plant` marker from `character-animation`, received through `subscribeBody(body, listener)` in its `rig.ts`. The marker gives side, position, ground part and a sequence number. Markers arrive at the end of the frame, after the pose. None arrive while the body is in the air or controlled by another owner. The controller's `onMotion` has no landing event: its `step` kind means a change of height. The present step sound uses a different rule in `src/sound.ts`, so sound and landing can differ by a frame or more. `subscribeBody` throws on a released body, so subscribe again when the player's body is rebuilt.

|Movement|Chance per landing|
|---|---:|
|Below 1.0 m/s|a quarter of the chance below|
|Walking straight|0.01|
|Running straight|0.04|
|Turned more than 45° within 0.4 s|0.50|
|Stopping from above 2.5 m/s|0.50|

Use the highest matching row. The draw is a hash of the weather seed, this item's own landing count and the place. The marker's sequence restarts when the body resets, so do not use it as the count. The chances are chosen. A walking landing comes every 0.81 m, so walking straight over 24 m is 30 landings and slips 26% of the time. A running landing comes about every 1.9 m. A careless running turn slips about half the time.

|Time|Slip|
|---|---|
|0 s|Foot lands and the draw succeeds. A scuff sound plays.|
|0 to 0.25 s|That foot slides up to 0.25 m along the direction of travel. The hips drop 0.10 m and the arms go out.|
|0.25 to 0.70 s|The other foot plants. The body leans up to 14° against the slide.|
|0.70 to 1.20 s|Return to the normal walk or stand.|

From 0 to 1.2 s apply a coating with `traction: 0.2`, `acceleration: 1` and a cap of 10 m/s, which is above every gait. The player keeps their speed, and the direction of movement changes at a fifth of its usual rate. The body still faces the steered way at once, because the controller applies a coating to velocity and not to heading. Speed is never set to zero. The controller drops a coating as soon as the ground part or its revision changes, so while the slip lasts, send it again with the current part, revision and step, and a new token each time. A coating cannot be removed by its owner today. Milestone 4 adds that, as described in Interfaces, or the low traction would stay after the slip for as long as the player remained on the same ground part. Look, steer, jump and use all still work, and a jump ends the slip pose in 0.10 s. There is no injury, no slowdown afterwards and no failure.

**Obstacles.** Cast the foot's path first. The foot stops 0.05 m short of a wall, glass, door, rail or person. If less than 0.05 m is free, play only the arm and body movement. On steps the foot slides at most 0.10 m and stays on its tread. The body itself is moved only by the player controller, so a slip cannot push it through anything or off a deck.

**Precedence.** A fall, vehicle entry, seat or knockdown ends the slip at once. If the player runs off the ice, the coating ends and the pose finishes. If `ice-and-snow-footing` claims the player, it receives the landing and this item makes no draw. The old slip in `src/recovery.ts` near (−315.73, −50.42) remains. It needs snowy weather, running and a turn of more than 60° within 0.4 s, and it does injure the player. This item makes no draw within its 1.2 m radius.

### Residents

**Shuffle.** Residents shuffle on `glaze`, `spout` and `puddle` ice with `I ≥ 0.5`. They look 1.5 m ahead and blend in and out over 0.6 s.

|Quantity|Normal|Shuffle|
|---|---:|---:|
|Speed|1.11 to 1.644 m/s|× 0.70, so 0.78 to 1.15 m/s|
|Step length|0.81 m × body scale|× 0.66, so 0.53 m × body scale|
|Step rate|1|0.70 / 0.66 = 1.06|
|Foot lift|1|× 0.35|
|Arms|1|swing × 0.4, held 12° out|

The measured difference in the walking study is smaller. A stronger change is chosen because the shuffle must be readable from across a street.

Residents are placed by route time. Hold a walker back with `m.time -= 0.30·dt·blend`, which is how crossings already slow them. Do it in `crossingUsers(transit, elapsed, dt)` in `src/crowd.ts`, because `Crowd.tick` receives no `dt`. `src/main.ts` calls it before the features update, so it uses the blend from the frame before. The time lost is never given back, so a walker who has crossed ice stays a few seconds behind their old route time, as after a crossing.

`m.phase` is distance in metres, and the pose turns it into an angle with `2π / (1.62 × body scale)`. So add `0.515·distance·blend` to a running offset of `m.phase` (1 / 0.66 − 1 = 0.515). The foot planting in `feet.ts` has its own fixed stride and lift, so it must receive the same step factors or planted feet will slide.

Only residents in the crowd's selected list are shown: at most 43, within 107 m on desktop. The list is chosen again every 0.228 s. Key the blend and offset by resident, not by list position.

**Black ice.** They cannot see it, so they walk normally. Each landing on black ice has a 0.02 chance of a slip. Each shuffled landing has 0.002. Landings are the same `plant` markers as the player's. The slip uses the player's timeline, with route speed at half from 0.25 to 1.2 s.

**Witnesses.** Anyone within 12 m who sees the slip then shuffles for 60 s, on any ground, because they now know. Ask `perception.probe(observer, sample)` once, 0.3 s after the foot lands, with a `motion` sample at the slipping resident's chest. It needs a clear line and a point within 55° to the side and 45° up or down of where the observer faces. Its range is `4 + 36q` metres, where `q` is the light, times 0.75 in rain or snow and 0.5 in fog. Seeing at 12 m needs `q` of at least 0.22, and in darkness nobody sees beyond 4 m. `probe` creates no memory, and nothing is passed on: gossip carries only the station shove story today.

**Limits.** Only one resident slips at a time within any 20 m circle, with at least 6 s between slips for one person. One slip in eight becomes a fall through `residentDown`. On a road, crossing or rail track it always stays a catch. If `residentDown` returns false, it also stays a catch. It does so for a resident without a live body, seated, controlled by another owner or already falling. It returns true for someone already lying down, so check that first. Residents beyond 60 m or without a full body shuffle by speed only. No resident slips while talking, seated, carrying another person or already hurt.

A fall uses the normal injury and recovery rules, so a resident may stay hurt afterwards. Nothing here decides injury.

### Cars

When `ground-material-behaviour` or `vehicle-handling-physics` is present, cars slide because those items read the published `ice` value. This item then does nothing to cars.

Today the physics solver moves the player's car. `Drive.step` in `src/driving.ts` hands over to it before any of its own speed, steering or contact code runs, and carries on alone only when a car cannot get a physics body. Grip is one constant, 1.35, in the private `request` in `src/things/physics-and-ragdoll/cars.ts`. `tyreForces` in `wheels.ts` limits the combined driving, braking and cornering force of each tyre to its load times that grip. So the fallback belongs in `request`, for the player's car only. `I` is the mean at the front and rear axles, sampled every 12 physics steps, which is 0.1 s. It does nothing below `I = 0.1`.

- **Grip** is `mix(1.35, 0.162, I)`. At `I = 1` the tyres can give 0.162 × 9.81 = 1.59 m/s² in all directions together. From 13.89 m/s the car takes 13.89² / (2 × 1.59) = 60.7 m to stop, the same as `ground-material-behaviour`. An ordinary car's dry 10.8 m/s² takes 8.9 m. That is below what the dry grip allows, 13.2 m/s², so dry driving does not change.
- **Pulling away** is limited to `mix(power, 1.2, I)` m/s². The value is chosen to be a little lower than braking, because only two wheels drive.
- **Turning** shares the same grip. At 8.33 m/s and `I = 1` the direction of travel turns by at most 1.59 / 8.33 = 0.19 rad/s, or 10.9° each second, and by less while braking. Limit the requested turn rate so that the heading stays within 0.35 rad of the direction of travel. The limit is chosen to prevent a spin. How it feels must be judged in the game.
- **Leaving the car.** A parked car asks to stop at once. If the player gets out of a sliding car, keep the reduced grip until it is below 0.1 m/s, so it does not halt suddenly.

Contacts with walls, cars and people are the solver's own and do not change. The driver can always steer, brake or get out by the existing rules. A car without a physics body uses the old code in `Drive.step` and stays dry. Count these in `stats()`.

**Traffic.** Drivers go 0.75 times as fast on visible glaze. When one brakes on `I ≥ 0.5`, one time in ten its body swings by up to 3° and 0.12 m sideways for 1.2 s. This is for show: move only the drawn car, after physics has written its position for the frame, and never its body. The people drawn inside move with it. Traffic keeps a grip of 1.35 and its present braking, so crossings stay as safe as today. Sliding through intersections belongs to `winter-driving-traction`.

### Sound

Register four short sounds with `AudioService`, made from synthesised instruments: a thin crack, a deep crack, a crunch and a trickle under broken ice. They are heard to 18 m. `register` refuses a key already in use, and `start` returns false when the sound cannot play, which is not an error. Slip scuffs use `scuff(actor, side, strength)` from `surface-footstep-foley` when it exists. Until then use the present step sound at 1.3 times its speed. `foot` in `src/sound.ts` has no speed setting today, so milestone 4 adds an optional last argument, `rate`, with a default of 1.

## States and edge cases

|State|Rule|
|---|---|
|Indoors, under a canopy or in a tunnel|No ice. Multiply by the layer's exposure. The upward factor is `clamp(0.25 + 0.75·up)`.|
|Covered bridge or parkade|The covered part stays dry. The entrance follows exposure.|
|Summer|All rows are 0. The layer skips the ice branch.|
|Air above 0 °C, bridge below|Bridge ice only. This is correct.|
|Very cold and dry, −25 °C|No new ice, because there is no water. Old ice wears but does not melt.|
|Rain on ice|Ice stays until thawed. The published wetness makes it wet ice for grip.|
|Rain at −0.1 °C contact|Freezes at 0.025 mm/h. Wear removes most or all of that, so `I` stays below 0.5 for more than 5 h.|
|Exactly 0 °C contact|Neither freezes nor thaws.|
|Clock moves back, seed changes or a new year starts|Clear the rows and replay from 1 September. Clear cracks.|
|Clock jumps forward|Replay the missing hours in slices. Show the old state until the new one is ready, then blend for 1 s.|
|Replay not finished on load|Publish null, so the layer uses its own estimate. No slips or cracks.|
|Place file missing or damaged|Use the walk row everywhere with roads on the road row by surface class. Report once and retry when the area loads again. Load the file after `setup` has returned and catch every failure, because an error in `setup` stops every feature and the map.|
|Manual sky or live report|The reader returns null and the layer's estimate shows. No slips, cracks or slides.|
|Saved impacts damaged or from a newer version|`accepts` refuses them, and the feature starts with no impacts. The host keeps the refused record and ignores later saves, so new cracks then last only until reload.|
|`film` missing or returning a bad number|Keep the last good hour and report once.|
|Two places at one spot|Follow the overlap rule. Ties take the lower place number.|
|Player stands still on ice|No draw. A foot must land.|
|Two feet land on one puddle in the same step|One impact for each foot. The second can break it.|
|Ice breaks while someone else stands there|Their foot keeps its position. No push and no slip.|
|Save during a slip|Load upright at the same position, with no coating.|
|A resident's actor is removed during a slip|End the slip and free the 20 m slot.|
|Vehicle, bicycle or sled on ice|They read the published value. This item adds no rule except the car fallback.|
|Roof, car, window or tree contact|The reader returns null, so the layer's own estimate stays there.|
|This item throws in `update`|The feature host releases it, and it stays off until the page reloads. `onCleanup` removes the reader, coatings, holds and listeners, and the layer's estimate returns. Walkers keep the few seconds they lost. Catch expected errors inside `update`, so that one bad place does not end the feature.|
|QA restart|Only `iceQA.restart()` restarts the item in place. It cleans up in the same way, then replays.|

## Interfaces

Code goes in `src/things/ice-and-black-ice/`, the tool in `tools/things/ice-and-black-ice/` and baked data in `public/assets/things/ice-and-black-ice/`. None of these exist yet.

`thing.ts` lists every service it reads in `requires`, including `weather-system`, `temperature-and-comfort`, `sun-moon-ephemeris`, `environment-state`, `surface-weather-layer`, `game-clock`, `player-controller`, `character-animation`, `physics-and-ragdoll`, `perception` and `audio-system`. The builder must check each one's id and that the list makes no cycle, because either error stops the whole map. To save impacts it also declares `version: 1`, `accepts` and `save()`. `accepts` takes only an array of at most 256 complete impacts with finite numbers.

These items have specs or plans but no code today: `snow-cover-accumulation`, `ground-material-behaviour`, `vehicle-handling-physics`, `snow-clearing`, `roof-kit`, `puddles-and-pooling`, `ice-and-snow-footing`, `surface-footstep-foley`, `winter-driving-traction`, `weather-reactions` and `icicles`. This item must work without all of them, and must not list any in `requires` until it is built.

### What this item publishes

- `sample(hit)` returns `{iceMm, liquidMm, value, kind, treated, place, inferred, revision}` or null. `value` is `I` after exposure.
- `treat(owner, area, {hours, meltMmPerHour})` returns a function that ends it.
- `ownTreatment(owner)` turns the default treatment off. One owner at a time. It returns a release function.
- `replace('downspouts' | 'puddles' | 'bridges', owner, rows)` replaces inferred places. Rows have an id, position, direction, size and height.
- `claim('player-slip' | 'resident-slip' | 'shuffle' | 'car-slide', owner)` hands over that behaviour. It returns a release function, after which this item resumes.
- `onCrack(owner, fn)` and `onSlip(owner, fn)` report events once each and return a function that stops them. Queue events and deliver them at the end of `update`. Catch and report an error from one listener without stopping the others.

`treat`, `ownTreatment`, `replace` and `claim` throw a `RangeError` for an unknown kind, an empty owner or a second owner. They never ignore a wrong name silently.

### What it uses

- **`surface-weather-layer`.** Call `contribute('ice-and-black-ice', 'ice', reader)`. The reader must be synchronous and must not call `sample`. It returns 0 to 1, or null while loading and for contacts this item does not cover. Today `contribute` returns only a function that removes the reader, and a contribution is drawn only in the nearest 24 edit cells of 0.5 m, so this item must supply its own drawing input. That needs changes to the layer which the snow spec plans but nobody has made: the option `display: false`, an `invalidate()` on the returned function, and counting this item in `swNeeded`, `needsShelter()` and `commit()`. Milestone 1 makes them if snow has not. Whichever item is built second reuses the first one's change. The program key now ends in `-surface-2-` and the role. Add `-ice-1`.
- Order of precedence stays: QA pin, durable change, this item, then the layer's estimate.
- **`temperature-and-comfort`** supplies `film` and `curve`. **`weather-system`** supplies `totals`, `at`, `snapshotOverrides` and `subscribe`. The live `weather-system` has already taken its owner name on the clock and environment, so a second one made by `createWeather` is refused there. QA replays must run it on a detached clock and environment, as `sandbox.ts` in `weather-system` does.
- **`snow-cover-accumulation`** supplies `meltMm`, `fj` and its road list. It has a fallback above.
- **Player coating.** `src/things/player-controller/requests.ts` accepts only `ice-and-snow-footing` and `wading-and-mud`. Add `ice-and-black-ice` to the owner type on line 9 and the test on line 33. Send it with `controller.coating(...)`, giving owner, token, session, generation and step as well as the coating. A stale step, a used token or a ground part that has changed is refused, so check the result and try again on the next step. The lowest traction wins if several apply, and the lowest cap always applies. `Profiles` can only clear every coating at once. Add `remove(owner, id)` to it and `uncoat(request, id)` to the controller, which removes only the caller's own coating. Add tests to `ownership.test.mjs` for both owners' coatings surviving it.
- **Residents.** `src/crowd.ts` holds `m.time` and adds the phase offset. `npc.pose` in `src/people.ts` receives a new optional `stride` object with length, lift and arm factors, and passes it on to `Feet.fit` in `src/things/character-animation/feet.ts`. Default factors of 1 must leave today's pose unchanged.
- **Cars.** The fallback goes in `request` in `src/things/physics-and-ragdoll/cars.ts`, for the player's row only, through one optional reader that this item sets and clears. It turns itself off when `car-slide` is claimed. A provider given to `supplyWheels` replaces `request` completely, so the fallback also ends by itself when `vehicle-handling-physics` uses that.

### Items that depend on this one

|Item|Hook|
|---|---|
|`icicles`|Downspout and roof melt through `sample`, plus hour changes.|
|`ice-storm-glaze`|Total freezing rain ice in the walk row. It owns twigs, wires and parked cars.|
|`weather-reactions`|`claim('shuffle')` and `claim('resident-slip')`.|
|`ice-and-snow-footing`|`claim('player-slip')`, with each landing, `value` and speed.|
|`winter-driving-traction`|`claim('car-slide')` and `sample` for each wheel.|
|`snow-clearing`|`ownTreatment` and `treat`.|
|`puddles-and-pooling`, `roof-kit`|`replace` for puddles and downspouts.|

### QA control

`walk.iceQA` offers `replay({seed, through, treatment})`, `rows()`, `probe(east, south)`, `force({row: mm}, 'glaze' | 'black')`, `walkers()`, `mode('on' | 'off' | 'full')`, `place(kind, east, south, size)`, `step(east, south, load)`, `slip('player' | residentId, 'catch' | 'fall' | 'none')`, `treat`, `stats()`, `ready()`, `fault(name)`, `restart()` and `reset()`. Milestone 1 delivers `replay`, `rows`, `probe`, `force`, `mode`, `treat`, `stats`, `ready`, `fault`, `restart` and `reset`. Milestone 3 adds `place` and `step`, and milestone 4 adds `slip` and `walkers`, which lists the selected residents with id, position, facing, route speed, body scale and present state. An unknown name or kind throws.

Add it as a getter beside `weatherQA` in `src/main.ts`, backed by a `WeakMap` in this item's `thing.ts`, and only where the page already offers its other QA controls. `replay` works on a detached clock and environment, and shows its rows in the live scene until `reset()`. It does not move the game's date, sun or sky. `reset()` restores the live rows and clears QA places, impacts and slips.

## Coverage

|Part of the want|Where it is met|
|---|---|
|Refrozen meltwater under downspouts|spout row, inferred outlets, `roof-kit` hook|
|Glazed sidewalks after freezing rain|walk row and `glaze` look|
|Black ice on bridges|bridge row on 24 mapped records|
|Black ice on shaded roads|shade row from baked sun shares|
|Frozen puddles that crack when stepped on|puddle row and impacts|
|Players slip|player slip here, falls in `ice-and-snow-footing`|
|Residents slip and shuffle|residents here, wider reactions in `weather-reactions`|
|Cars slide|published value and the fallback, tyres in `winter-driving-traction`|

The final pass covers the whole mapped area: 633 road, 604 service, 477 aisle, 2,976 foot, 151 bike, 191 steps, 1,658 approach and 516 driveway records, and 1,474 home-style buildings. The two service bridges are Rev Road at (−884.65, −11.95) and the road at (53.23, 872.95). The place tool prints a count for each kind, every place it skipped and why. An area with no nearby water source or shade still gets the base row, so nowhere outdoors is left out.

## Art direction

The ice should look like something a person might miss and then recognise. Use real light, not colour, to show it. No blue tint, sparkles, outline or frost border. The player sees black ice best by looking low towards the sky or a street lamp. From above it looks like dry, slightly dark asphalt.

Downspout ice is the most visible. It has overlapping frozen lobes, trapped bits of grit and a wet edge on a thawing afternoon. Puddle ice has curved white bands that follow its shoreline.

Compare materials beside the campus bench, `public/assets/campus-bench.glb`, in the asset pipeline rig. Treat the bench as provisional until `art-reference-set` approves it.

**Budget**

|Resource|Limit|
|---|---|
|New triangles|0, at any number of patches|
|New draws|0|
|Texture|one 256 × 321 RGBA32F, 256 × 321 × 16 bytes = 1,314,816 bytes, or 1.31 MB|
|Texture units|1|
|Place file|1.5 MB compressed with Brotli, chosen as a small share of a normal area load|
|Added frame time|0.4 ms median on Ralph, chosen to leave room for snow|

The texture holds exact numbers, so it must stay uncompressed and use nearest sampling. Its first 256 rows are a grid of 4 m cells around the camera, covering 1,024 m. Each cell names up to four places. The next 64 rows hold 4,096 places of four texels each. The last row holds 256 cracks. One texture serves the whole view, so the worst visible total is still 1.31 MB.

Store only places that differ from the base row. Sections are up to 24 m long. Join neighbours with equal values, up to 48 m, if any window would need more than 4,096 places. The tool fails if a window is still too full or a cell needs more than four. Move the window after 64 m of travel. Fade local places to the base row from 448 to 512 m, where they are too small to notice.

Another spec counted 16 texture units already in use in the ground shader. Count the free units on Ralph before building. If none is free, pass the nearest 32 places as uniforms, report `reduced: 'units'` in `stats()`, and do not count milestone 6 as finished.

At reduced detail keep the same positions, thickness and brightness. Only the fine bumps may be simplified beyond 40 m.

## Milestones

```json
[
  {"title": "Freezing rain glaze on every walk and road", "goal": "Step the six rows by hour from the seeded weather, publish ice to the surface weather layer and draw glaze outdoors with correct shelter, treatment, melting and replay. Downspout and puddle rows are stepped but not yet shown."},
  {"title": "Black ice on bridges and shaded roads", "goal": "Bake bridge and shade places from the map and draw clear black ice there while nearby sunny roads stay dry, using one texture and no new draws."},
  {"title": "Downspout ice and puddles that crack", "goal": "Add downspout patches and frozen puddles with their looks, and make puddles crack, break, sound and heal under feet and wheels."},
  {"title": "Player and resident slips and shuffled steps", "goal": "Give the player a 1.2 second slip and catch that keeps control, and make residents shuffle on visible ice and sometimes slip on black ice."},
  {"title": "Cars slide on ice", "goal": "Lower the tyre grip of the player's car on ice, so braking, pulling away and turning all slide, and add the traffic response, with a clean handover to the vehicle items."},
  {"title": "Whole map, performance and matching detail", "goal": "Cover all mapped streets, bridges, homes and puddle places, meet the budget and make reduced detail match full detail."}
]
```

## Acceptance checks

Run every check on Ralph in Chrome at 960 × 540, scale 1, seed 17, with treatment off, unless a check says otherwise. Times are station time, UTC−5. Positions are east, up, south in metres. Yaw and pitch are in radians. "Ground" means the terrain height at that point. PLAYER uses the normal player camera. WIDE and side views use a separate fixed 56° camera, recorded independently of the player. "End of 07:00" means the end of the hour that begins at 07:00.

**Setup.** None of these checks can run today, because `walk.iceQA` does not exist. Each works from the milestone it names. Replacing `Date.now` alone does not set the game's date. For a capture, set the harness case fields `when` to the end of the named hour, for example `2026-11-15T08:00:00-05:00`, `sky` to `Clear` and `seed` to 17. Then call `iceQA.replay({seed: 17, through, treatment})` with the same instant, because the case seed does not reach the weather. A manual Clear sky gives no estimated snow, so the January ice is not hidden. Before each capture, confirm that the layer's `sample` gives `snowDepthM` 0 at the pose. For one run of check 1 also use the live path: the fixture `{"weather-system": {"seed": 17, "automatic": true}}` with the wait `weather-system/published`. The harness freezes `performance.now`, so take frame times only on a normal local page opened with `?qa`.

|Pose|Position|Yaw, pitch|Use|
|---|---|---|---|
|Q player|(46.24, 5.4864, 44.16)|0.644, 0.19|campus walk|
|Q wide|(46.24, 11.4864, 53.16)|0, 0.5|campus walk|
|REV player|(−877.06, ground, 4.22)|0.439, 0.16|Rev Road bridge|
|REV wide|(−871.96, ground + 14, 15.08)|0.439, 0.45|Rev Road bridge|
|EZRA player|(1266.0, ground, −163.7)|−1.115, 0.16|shaded road|
|EZRA wide|(1251.6, ground + 14, −156.7)|−1.115, 0.34|shaded road|
|HOUSE player|(−711.1, ground, 865.6)|3.1416, 0.5|downspout at (−711.09, 869.62)|
|HOUSE wide|(−721, 22, 851)|3.1416, 0.35|front of the house|
|LOT player|(−20, ground, −952)|−1.5708, 0.18|puddle at (−16, −952)|

1. **Milestone 1, hourly numbers.** Call `replay` through the end of 07:00 on 15 November 2026. `iceMm` for road, shade, walk, bridge, spout and puddle is 1.76, 1.76, 1.95, 2.15, 2.47 and 3.46, each ± 0.02. At the end of 11:00 all six are 0. Repeat the replay in slices of 1, 48 and all hours. The results are identical. The live path gives the same six numbers once `ready()` resolves.
2. **Milestone 1, player view.** Q player, 15 November at the end of 07:00. Capture with `mode('on')` and `mode('off')`. The open walk shows glaze, with `probe` giving `kind: 'glaze'` and `value` 1 ± 0.01. No ice shows on walls facing sideways beyond the upward factor of 0.25.
3. **Milestone 1, wide view.** Q wide at the end of 07:00, 09:00 and 11:00. Untreated walk ice is 1.95, 0.88 and 0 mm, ± 0.02. The shine is full, full and gone, because 0.88 mm is above 0.25 mm.
4. **Milestone 1, edge case for shelter and treatment.** At the end of 07:00 the covered bicycle pad at (160.98, 5.90, −378.75) has `value` 0. With treatment on, the treated road row in `rows()` gives 0.26 ± 0.02 mm at the end of 07:00 and 0 at the end of 08:00. The untreated road row gives 1.76 and 1.34 mm. Which streets are treated is baked in milestone 2 and tested in check 8.
5. **Milestone 2, bridge numbers.** Replay through the end of 03:00 on 26 January 2027. The Rev Road deck has 0.52 ± 0.02 mm and `value` 1. Marlowe Drive at (−743, 850) has 0. At the end of 08:00 the deck has 0.37 mm and the road still has 0.
6. **Milestone 2, player view.** REV player at the end of 08:00 on 26 January. Capture `on` and `off`. The deck differs only by a faint smooth shine. The road before the deck is unchanged. No line marks the edge of the ice.
7. **Milestone 2, wide view.** REV wide at the same time. The deck shows full black ice. `probe` on the creek bank below gives the base walk row, 0.10 ± 0.02 mm, and not the 0.37 mm of the bridge row. The road at either end reads 0.
8. **Milestone 2, shaded road and treated road.** Replay through the end of 22:00 on 23 January 2027 with treatment on. The middle of the shaded run on Ezra Avenue has 0.48 ± 0.02 mm. Its `kind` is `glaze`, because freezing rain made it that morning. Marlowe Drive has 0. Ring Road at (−325, −448) has 0, because it was treated after that rain. For the black look on a shaded road, call `force({shade: 0.48}, 'black')` and capture again. Capture EZRA player and EZRA wide under street light.
9. **Milestone 2, edge case for shade and sky bridges.** Shares of 0.35, 0.50 and 0.65 give weights of 1, 0.5 and 0. With 0.40 mm shade ice and no road ice, thickness is 0.40, 0.20 and 0 mm. All 15 `sky` bridge records return no bridge ice.
10. **Milestone 3, player view of a downspout.** HOUSE player at the end of 07:00 on 15 January 2027. The patch is 25.10 ± 0.1 mm thick and 2.4 m long. It begins at the wall corner, widens away from the house, looks pale and lumpy, and follows the ground.
11. **Milestone 3, wide view.** HOUSE wide at the end of 04:00 on 15 November and at the time in check 10. The patch is 1.03 mm, so 2.4 × 1.03 / 6 = 0.41 m long, and then 2.4 m long. It never enters the wall.
12. **Milestone 3, crack and break.** Replay through the end of 07:00 on 16 November. Add a 0.8 m puddle at LOT. It has 3.98 mm ice and 10.11 mm liquid, so the white share is (20 − 3.98 − 10.11) / 10 = 0.59 ± 0.02. Call `step` at 0 s and again 0.2 m away at 1.0 s. Lines show by 0.05 s. Plates and water show between 1.05 and 1.20 s. Record LOT player and a side camera 2 m south of the puddle and 1 m high, facing it. Each step makes one sound.
13. **Milestone 3, edge case for thickness.** With forced ice of 1.9, 2, 7.9, 8 and 19.9 mm and 0.05 mm liquid, one step gives break, crack, crack, crack and crack. A second step gives break for 2 and 7.9, and hold for 8 and 19.9. At 19.68 mm with no liquid it leaves no mark. Make 257 impacts: 256 remain. Add 1 mm of new ice: the older cracks are gone.
14. **Milestone 4, player view of a slip.** Force walk ice to 1 mm at Q player. Walk forward from 0 s. Call `slip('player', 'catch')` at 1.0 s, which makes the next `plant` marker slip. The foot moves no more than 0.25 m, the pose ends 1.2 ± 0.05 s after contact, and the speed never reaches 0. Hold right from 0.3 s after contact: the travel direction changes before the slip ends. Repeat with a jump at 0.4 s. The jump starts. After each slip ends, the controller's acceleration is back to its normal value while the player is still on the same ground part.
15. **Milestone 4, wide view of residents.** Use Q wide at 13:00 under a Clear sky. From `walkers()` pick a resident who is walking outdoors on a straight part of a route and read their speed `v` and body scale `k`. If none is near, aim the fixed camera at one who is, and record the pose. Force walk ice to 1 mm as `glaze`. After the 0.6 s blend, over 5 s, the resident covers `v × 0.70 × 5` ± 0.2 m, so 4.9 m at 1.4 m/s, with a mean step of 0.53 × `k` ± 0.03 m. No planted foot moves more than 0.03 m. Repeat with `black`. The resident covers `v × 5` ± 0.2 m, so 7.0 m at 1.4 m/s, when no slip happens. Then force a slip. Each resident within 12 m for whom `perception.probe` returns the slip point as visible shuffles for 60 ± 1 s. One facing away does not. If the scene has no such pair, give `probe` two made-up observers 8 m away, one facing the slip and one facing away, and check the rule through them. No memory or gossip record is added.
16. **Milestone 4, chances.** Draw 100,000 hashed landings for each player row. Rates are 0.01, 0.04 and 0.50, each within 0.005. At 0.9 m/s the first gives 0.0025 ± 0.001. No draws occur at `I = 0.49`, in the 4 s wait, indoors or while seated.
17. **Milestone 4, edge case at walls and on roads.** Force a slip facing a glass wall with 0.12 m free. The foot moves at most 0.07 m and nothing passes through. Record which wall was used. In a Node test, ask for ten slips at once from ten residents inside one 20 m circle. Only one is allowed. In the game, repeat with two or more residents from `walkers()` who are within 20 m of each other. Force `fall` for a resident on a crossing. They catch themselves and `residentDown` is not called.
18. **Milestone 5, wide view of braking.** Put an ordinary sedan at (−780, ground, 850.4) on Marlowe Drive, yaw −1.5708, with road ice at 1 mm. Set 8.33 m/s and hold the brake from 0 s. It stops in 8.33² / 3.18 = 21.8 ± 0.7 m and 8.33 / 1.59 = 5.2 ± 0.2 s. With no ice it stops in 3.2 ± 0.3 m. First measure the slope of the road there, because it was not known when this was written. On a slope, replace 1.59 by 1.59 plus 9.81 × the rise per metre in the direction of travel, and work out both ice values again. Confirm that the car has a physics body. Record from (−768, ground + 14, 875), yaw 0, pitch 0.5.
19. **Milestone 5, player view of a turn.** Same place at 8.33 m/s, full right for 1.0 s from the driver's camera. All tyre forces together change the velocity by at most 1.59 m/s in that second, so the travel direction turns at most asin(1.59 / 8.33) = 0.192 rad, or 11.0°. Allow up to 11.5°, with the heading no more than 0.35 rad ahead of it. Release. The car straightens and never turns by itself.
20. **Milestone 5, edge case for contact and handover.** Slide into a parked car at 4 m/s. The physics solver stops or pushes it as it does on a dry road, without overlap growing. Claim `car-slide` during a slide. Grip is 1.35 again at the next physics step, with no jump in position. Release it and the fallback returns. At `I = 0.09` every value matches a run without this item. A traffic car braking on full ice stops in the same distance as on a dry road. Get out during a slide: the empty car keeps sliding until it stops.
21. **Milestone 6, whole map.** The place report accounts for every record in Coverage. It lists 24 bridge places and 15 skipped sky bridges. No 1,024 m window, moved in 64 m steps, needs more than 4,096 places. At 2,000 seeded outdoor points, the drawn and sampled thickness differ by at most 0.01 mm.
22. **Milestone 6, player and wide views of full and reduced detail.** Take all nine poses at the end of 07:00 on 15 November, in normal and `full` modes. The mean difference is at most 1 of 255 per channel, and at most 0.5% of pixels differ by more than 8 of 255. A 10 s walk across the 40 m detail edge shows no visible jump.
23. **Milestone 6, performance.** Use a normal local page opened with `?qa`, not the harness. At Q wide, force all rows to 1 mm. Alternate `off`, `on`, `on`, `off`, with 600 frames each after 120 warm-up frames. Median frame time rises by no more than 0.4 ms and the 95th percentile by no more than 0.8 ms. New draws and triangles are 0, texture memory is 1,314,816 bytes, and one unit is used. Repeat while driving 200 m. No frame spends more than 2 ms on window or replay work. These limits are chosen. Nothing has been timed in the game yet, so record the figures before this item is added as well.
24. **Milestone 6, edge case for faults.** Use `fault('places')` and `fault('film')`, replay to an instant one week earlier, and call `restart()` during a slip. Each falls back as stated and reports at most once. With the place file missing from the start, the page still loads the map and every other feature. Use `fault('update')` to throw once in `update`: the item stops, the layer's estimate returns and the game continues. Reload to go on. Choose a sky by hand: the reader returns null. Choose automatic weather again: the rows return. After `reset()`, no reader, coating, resident hold or crack remains.

## Out of scope

- Player falls and sliding when standing up again: `ice-and-snow-footing`.
- Winter tyres, slides through intersections and crashes between traffic cars on ice: `winter-driving-traction`.
- Snow depth, packed snow and slush: `snow-cover-accumulation` and `slush-and-dirty-snow`.
- Salt trucks, salt grains and shovelling: `snow-clearing`.
- Ice on twigs, wires and parked cars: `ice-storm-glaze`. Icicles: `icicles`. Frost: `frost-and-dew`.
- Lakes, ponds and creeks: `lake-and-pond-ice`.
- Downspout models: `roof-kit`. Puddle water before it freezes: `puddles-and-pooling`.
- Sleds and skates. They may read `ice`, but their movement belongs to their own items.
