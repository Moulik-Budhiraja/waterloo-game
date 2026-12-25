# Mud, wet dirt and dust

## Summary

Bare soil in the game remembers the weather of the past weeks. Rain and melting snow soak dirt paths, stone-dust paths, gravel lots and building sites until they darken and turn to mud, and warm, sunny or windy days dry them again over two to eleven days. Mud sticks to the shoes of the player and nearby residents and to car tyres, shows on them, and comes off as fading prints and tyre tracks on the pavement or floor beyond. Dry soil turns pale, puffs under each step and trails behind cars, and a gusty dry day lifts dust off the Mathematics 4 building site and drifts it downwind. One service, `mud-and-dust`, answers how wet, muddy or dusty the soil is at any point and how much mud each foot and wheel carries, so clothes, car washes, wading, site and grime items all read the same state.

## References

The writer opened the web pages below on 24 December 2026, except three. The climate normals page showed no station data, so its figures come from the game's `climate.ts`. The two Tenor clips were not played, and their frame counts are quoted from another spec. The game was not run.

**How soil wets, dries and lifts**

- [FAO Irrigation and Drainage Paper 56, chapter 7](http://www.fao.org/4/x0490e/x0490e0c.htm), 1998. Table 19 gives sandy loam 15–20 mm of total evaporable water and 6–10 mm that leaves at the full rate, with a surface layer 0.10–0.15 m deep. Equation 74 slows drying as `(TEW − De)/(TEW − REW)`. Take: a store of 18 mm that dries at the full rate down to 10 mm and then ever more slowly.
- [EPA AP-42 section 13.2.2, Unpaved Roads](https://www.epa.gov/sites/default/files/2020-10/documents/13.2.2_unpaved_roads.pdf), November 2006. Between the dry moisture and twice that value, a small gain in moisture removes most of the dust. Mean silt is 8.5% on construction scraper routes. Take: dust stops at slight dampness, long before the soil is muddy, and a building site is the dustiest surface.
- [Environment and Climate Change Canada, stockpile and exposed area wind erosion guide](https://www.canada.ca/en/environment-climate-change/services/national-pollutant-release-inventory/report/tools-calculating-emissions/stockpiles-exposed-area-wind-erosion-calculator.html), 1 March 2023. Wind erosion is counted when the unobstructed wind exceeds 19.3 km/h, and days with at least 0.254 mm of precipitation or with snow on the ground are excluded. Take: dust lifts above 19.3/3.6 = 5.36 m/s, rounded to 5.4 m/s, and never from wet or snow-covered soil.
- Kitchener/Waterloo climate normals 1991–2020 from [Environment Canada](https://climate.weather.gc.ca/climate_normals/results_1991_2020_e.html?climate_id=6144239), read through `src/things/weather-system/climate.ts`, which records them as checked on 20 December 2026. April has 81.2 mm on 13.5 wet days at 5.9 °C, and July has 96.2 mm on 13.2 wet days at 20.2 °C with a mean wind of 10.7 km/h. Take: April is the muddy month and July dries fast between storms.

**How mud travels**

- [NCDOT project 2023-13, Management of Mud](https://connect.ncdot.gov/projects/research/RNAProjDocs/RP2023-13_Final%20Report.pdf), July 2025. After four tyre contacts a stone exit pad removed 58.4% of the mud from sandy loam, and doubling the contacts usually removed less than twice as much. Take: 58.4% in four contacts is `1 − 0.416^(1/4)` = 19.7% per contact, so each contact removes a fixed share of what is left.
- [EPA mud and dirt carryout study](https://cfpub.epa.gov/si/si_public_record_report.cfm?Lab=NRMRL&dirEntryId=80624), 23 February 2003, abstract only. It measured a paved road at several distances from a site's access point. Take: tracked mud lies thickest at the exit, thins with distance and turns to dust again under traffic.
- [City of Waterloo Site Alteration By-law 2010-066](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/site-alteration-bylaw/), 17 May 2010. It requires a mud tracking prevention programme and road clean-up, and allows no mud on municipal highways. Take: tracks near a site are cleaned and do not build up for weeks.
- [University of Waterloo Daily Bulletin](https://uwaterloo.ca/daily-bulletin/2026-05-11), 11 May 2026. The Mathematics 4 structure is complete and its tower crane comes down on 12 May. Take: the site is still active, with open ground inside its fence.

**How games play it**

- [Red Dead Redemption 2, running through a wet street](https://tenor.com/view/rdr2-running-man-gif-17972421), 1 August 2020, 30 frames/s. The author of [ground-material-behaviour](ground-material-behaviour.md) counted two steps in 16 frames (0.53 s) and one splash lasting 8 frames (0.27 s). Take: mud answers on the contact frame and never delays the runner.
- [GTA V rallycross](https://tenor.com/view/rallycross-sarx-psykomatik-gta5-rallyx-gif-25746593), 22 May 2022, 20 frames/s. The same author counted the car reaching asphalt at frames 19–20 and its dust stopping by frame 23, which is 3–4 frames or 0.15–0.20 s. Take: a car stops making dust within 0.2 s of leaving soil, while dust already in the air drifts on.

## Player experience

**After rain.** You cross the East Campus gravel lot the morning after a storm. The earth lanes are dark and slick with glossy hollows, and the higher ground between them is already duller. Your shoes come away brown. On the concrete walk beyond, each foot leaves thinner and thinner prints, until after 17 there is nothing to see. A car leaves the lot ahead of you and lays two brown lines down the road that fade over about 130 m.

**Drying.** The next day the raised soil has gone pale while the hollows still hold mud. The old prints on the walk are light tan crusts. A shower that evening washes them off.

**Dry summer.** After several hot days a dirt path is pale and loose. A small puff rises from each step and drifts with the wind. In a dry spell in April, when gusts are strongest, tan dust rises from the open ground south of the Mathematics 4 building, comes over the fence panels and thins out across the path beside them. When the gust drops the dust stops rising within a second, and what is in the air settles in 6 s.

**Spring.** Snow melts off a path and leaves dark wet soil. On an April night the mud freezes hard, and by noon it is soft again.

**Good and bad.** In a good version hollows stay muddy longest, trees slow the drying, the edge between mud and dry soil is ragged, and the mud on your shoes matches the ground you just crossed. In a bad version all dirt switches to a mud texture when it rains and back minutes later, prints are identical stickers, dust rises from damp soil, and mud slows the player after leaving it. This item has no prompt, meter or button.

## Behaviour and numbers

### Soil kinds

Each soil point has one kind. `mudMax` and `dustMax` scale the results below. They are chosen, ordered by how much fine soil each surface has.

|Kind|Source of the kind|mudMax|dustMax|
|---|---|---|---|
|`dirt`|surface `dirt`, `ground`, `unpaved`; worn grass when that item ships|1.00|0.80|
|`site`|building site ground|1.00|1.00|
|`stoneDust`|surface `compacted`, `fine_gravel`|0.35|0.90|
|`gravel`|surface `gravel`, `pebblestone`|0.60|0.60|

Gravel gets 0.60 for mud because the lots in the game are drawn with brown earth lanes. Garden beds, litter, mulch, sand, lawn and every paved kind are not soil here and return zero for mud and dust. A tagged row painted as concrete (code 3) is finished paving and is not soil.

### The water store

The surface film from `surface-weather-layer` dries in 120–600 s, too fast for mud. This item keeps three slower values, once for open ground and once for ground under tree crowns:

- `S`, water in the top 0.10–0.15 m, from 0 to 18 mm. 18 mm is inside the FAO sandy loam range of 15–20 mm.
- `K`, water in the loose top skin, from 0 to 0.6 mm (chosen, so ten minutes of ordinary rain makes the surface slick).
- `F`, frozen share, from 0 to 1.

Over a step of `h` hours, where `h` is at most 1:

```
water = liquid rain (mm) × cover + melted snow (mm)
S = min(18, S + water)              the rest runs off
K = min(0.6, K + water)
loss = E × dry × h                  E in mm/h, zero while F > 0.5 or snow lies deeper than 0.01 m
S = S − loss × min(1, S / 10)       full rate above 10 mm, then slowing (FAO equation 74: 18 − 8 = 10)
K = max(0, K − loss)
F = clamp(F ± h / 3, 0, 1)          up below −1 °C, down above +1 °C, unchanged between
```

`cover` is 1 in the open and 0.7 under crowns, and `dry` is 1 in the open and 0.5 under crowns (both chosen, so shade stays muddy about twice as long). A roofed point receives neither, starts at 0 and stays dry unless a caller adds water. Freezing takes 3 h from soft to hard (chosen, so one cold night does it).

Evaporation is a short form of the FAO energy and wind terms, with constants chosen to give a summer day of 5–7 mm:

```
es    = 0.6108 × exp(17.27 T / (T + 237.3))        kPa, T in °C
slope = 4098 es / (T + 237.3)²                      kPa per °C
sun   = max(0, sin(altitude)) × (1 − 0.75 × cloud^3.4)
E     = 0.80 × slope / (slope + 0.066) × sun + 0.02 × wind × es × (1 − humidity / 100)
E     = min(1.2, E), and 0 when T ≤ 0
```

`wind` is the mean speed in m/s, `cloud` is 0–1 and `humidity` is in percent.

|Case|T °C|Humidity|Cloud|sin altitude|Wind m/s|E mm/h|
|---|---|---|---|---|---|---|
|July noon, clear|26|45%|0.04|0.93|3|0.669|
|July noon, overcast|20|90%|1|0.93|3|0.142|
|Summer night|15|80%|0|0|2|0.014|
|January noon, overcast|1|80%|1|0.4|4|0.044|
|Desert gale, tests the cap|40|10%|0|1|25|4.004, capped to 1.2|
|Frost|0|any|any|any|any|0|

Integrated over whole days at 43.47° north and starting from `S` = 18:

|Weather|E per day|To 8 mm (half mud)|To 5 mm (no mud)|To 4 mm (first dust)|To 1 mm (full dust)|
|---|---|---|---|---|---|
|Clear July, 24 °C, 50%|7.15 mm|1.4 days|2.1 days|2.4 days|4.3 days|
|Broken cloud (0.68) July, 20.2 °C, 68%|4.84 mm|2.1 days|3.1 days|3.6 days|6.4 days|
|Clear April, 8 °C, 45%|4.15 mm|2.5 days|3.6 days|4.1 days|7.5 days|
|Broken cloud (0.68) April, 5.9 °C, 68%|2.81 mm|3.7 days|5.3 days|6.1 days|11.0 days|

April brings a wet day about every 30/13.5 = 2.2 days, so an April path is usually muddy. July reaches dust only in dry spells.

**Rain.** The Rain setting falls at 3.679 mm/h. From `S` = 1 mm the ground reaches 5 mm after 4/3.679 = 1.09 h, 8 mm after 1.90 h and 11 mm after 2.72 h. The skin fills in 0.6/3.679 × 60 = 9.8 minutes.

**Melt.** `surface-weather-layer` lays at most 0.05 m of snow, gaining it in 600 s of snowfall and losing it in 1,800 s above 0 °C. It gives no meltwater, restarts its history on every load, and drops the depth at once when a snow pin is released. So its `snowDepthM` must not be read as melt. This item runs its own pack with that layer's exported pure functions `winter` and `settle` (`winter.ts`), both live and in replay, and adds 100 mm of water per metre its own pack loses while the air is above 0 °C. That is the ratio `weather-system` uses when it turns 1 mm of water into 1 cm of snow. Losing 0.05 m therefore adds 5 mm. `sample().snowDepthM` only decides whether a point is covered now. Where its `provenance.snowDepthM` is `durable`, the snow was cleared through `surface-weather-layer.correct`, so no melt is added there: joined cleared cells become one of the local regions of `wet` below.

### From water to look

At a point, `S' = clamp(S + 3 × (n − 0.5), 0, 18)`, where `n` is a fixed 0–1 noise of the ground position, made of two octaves with wavelengths of 1.7 m and 0.45 m at weights 0.7 and 0.3. The spread of ±1.5 mm is chosen to make hollows and rises differ by a day or so. `smooth(a, b, x)` is `t²(3 − 2t)` with `t = clamp((x − a)/(b − a), 0, 1)`.

```
damp = smooth(2, 10, S')
mud  = mudMax  × (1 − F) × snowFree × max(smooth(5, 11, S'), 0.45 × smooth(0.1, 0.6, K))
dust = dustMax × (1 − F) × snowFree × (1 − smooth(1, 4, S')) × (1 − smooth(0, 0.1, K))
snowFree = 1 − clamp(snowDepthM / 0.05, 0, 1)
```

|S' mm, K = 0|0|2|3|4|5|6|8|10|11–18|
|---|---|---|---|---|---|---|---|---|---|
|damp|0|0|0.04|0.16|0.32|0.50|0.84|1|1|
|mud for dirt|0|0|0|0|0|0.07|0.50|0.93|1|
|dust for site|1|0.74|0.26|0|0|0|0|0|0|

The store never gives mud and dust together, because one starts at 5 mm and the other ends at 4 mm. Any skin above 0.1 mm removes all dust.

**Colour and finish**, chosen as sRGB values and used as linear in the shader:

- Damp soil: the drawn soil colour times `1 − 0.45 × damp`. The film already multiplies wet ground by `1 − 0.37 W`. Use the darker of the two and never their product: this item multiplies by `min(1, (1 − 0.45 damp)/(1 − 0.37 W))` just before the weather coat, where `W` is already known. With both at 1 the total is 0.55, and with a wet film on dry soil it is 0.63.
- Mud: mix to `#3A2B1E` by `0.85 × mud`. Roughness goes from 0.92 dry to 0.38 at full mud, and the film may lower it further to its own 0.18.
- Dust: mix to `#B79D7C` by `0.55 × dust`, roughness 0.96.
- Frozen soil keeps the damp colour with mud's shape and a roughness of 0.80.
- At 0.669 mm/h, the steepest part of the mud curve moves by at most 1.5/6 × 0.669 = 0.17 per hour, so nothing visibly switches.

### How mud feels underfoot

`ground-material-behaviour` owns grip, pace, sound and thrown clods. It is a spec with no code yet. Once it is built, this item tells it the state of the soil through `refine('mud-and-dust', 20, reader)`. Until then mud has no effect on feel. The reader returns:

- `kind`: `mud` once `mud` reaches 0.50, until it falls below 0.40. Otherwise nothing, which keeps that item's own kind.
- `soft`: the value of `mud`.
- `wetness`: `max(film wetness, 0.9 × mud)`, so mud stays slick after the film has dried.
- `dust`: the value of `dust`, so damp soil never puffs.

That spec has these as fields of its feel record (`kind`, `soft`, `wetness`, `dust`, `cap`). Whichever item is built second makes its reader accept `wetness` and `dust`, where a missing field keeps that item's own value. By its rules full mud caps a run at 5.8 − 1.6 = 4.2 m/s until the first step off the soil, and never caps walking. This item adds no other slowing, slip or stumble, and mud on the shoes never changes speed or grip.

### Mud on shoes

Each foot of the player and of the 24 nearest residents in `crowd.selected` (at most 43 are drawn as people, 26 on phones) holds a load `L` from 0 to 1 and a dry share `A` from 0 to 1. The order at each footstep contact is: read the ground, draw the mark from the load before the step, then change the load.

|Ground at the contact|Mark|Load after the step|
|---|---|---|
|Soil with mud above `L`|pressed print|`L + 0.5 × (mud − L)`, and `A = 0`|
|Soil with mud at or below `L`|none|`0.90 L`|
|Paving, tile, wood, steel|smear, alpha `0.75 L`|`0.82 L`|
|Same, film wetness above 0.5|smear, alpha `0.55 L`|`0.70 L`|
|Carpet|smear, alpha `0.60 L`|`0.88 L`|
|Grass, turf, bed, litter, sand, snow|none|`0.70 L`|
|Water deeper than 0.05 m, or swimming|none|0 after 3 s in the water|

- From zero in full mud, the load is 0.50, 0.75 and 0.88 after one, two and three steps of that foot.
- The 0.82 on paving is chosen from the NCDOT loss of 19.7% per contact for sandy loam on stone.
- A mark is drawn only at `L` of 0.04 or more. From 1.00 the loads at each print are 1, 0.82, 0.67, 0.55, 0.45, 0.37, 0.30, 0.25, 0.20, 0.17, 0.14, 0.11, 0.09, 0.08, 0.06, 0.05, 0.042 and 0.034, so a foot leaves 17 visible prints.
- `A` rises from 0 to 1 over 1,200 s of game time off the mud. Dry mud on the shoe is paler, and at `A` = 1 a step removes 6% instead of 18% on paving and leaves a mark at half alpha.
- A landing counts as one step of both feet. A foot in the air changes nothing.
- Walking into water is blocked today and only Silver Lake can be swum in, so the depth rule waits for `wading-and-mud`.
- Test for soil first. `floorType` in `src/sound.ts` calls soil `grass` or `asphalt`, and calls every floor outside the library `tile` or `paving`.

On the shoe, mud covers from the sole up to `0.02 + 0.10 L` m, so 0.12 m at full load, with a noisy upper edge. It has the mud colour, or `#A08A6C` when dry. The surface is pushed out by up to 0.004 m. Dry soil also leaves a pale film: it grows by `0.05 × dust` per step to a maximum of 0.6, mixes the shoe towards the dust colour by up to `0.35 × film`, leaves no marks, and is removed by any step on ground with a film above 0.5.

### Mud on tyres

Each wheel of the player's vehicle and of every traffic car within 120 m of the camera holds its own load. For a wheel that travels `d` metres:

- On soil with mud above the load: `L = mud − (mud − L) × exp(−d/3)`. After 3 m it has 63% of the difference and after 9 m 95%.
- On paving: `L = L × exp(−d/40)` for a car and `exp(−d/60)` for a truck or bus. From a full load the marks reach 0.04 after 40 × ln 25 = 129 m for a car and 193 m for a truck.
- On paving with film above 0.5, use half of those distances.
- On grass or snow, use 10 m. A wheel off the ground changes nothing.

The 40 m and 60 m are chosen, since the EPA abstract gives no decay length.

The track is a ribbon as wide as the tyre (0.20 m for a car, 0.28 m for a truck) with alpha `0.75 L` and a broken tread pattern. When wheels follow the same line, the later stamp raises the earlier one to the greater alpha instead of adding to it. A locked or spinning wheel smears the tread into streaks and sheds twice as fast. That is a contact slip speed above 1.5 m/s (chosen), the length of the `slip` vector that `Cars.wheels` reports in m/s.

Traffic today has four car bodies and no trucks, so the truck values serve transit buses and later items.

On the car, mud shows on the tread and sidewall by the wheel's load, and on the sills up to 0.35 m above the ground by `0.6 ×` the greatest load reached since the last wash or rain. It is the same colour as shoe mud and dries in the same 1,200 s. Rain of 4 mm in the open clears it. `car-washes` clears it at once.

### Marks on the ground

- **Prints on paving** are 0.29 × 0.11 m for adults, scaled by body height for others (chosen for a common adult shoe). Four print shapes, mirrored for each foot, are picked by a seed made from the actor, foot and step number. The toe-out, foot position and direction come from the footstep event.
- **Pressed prints and tracks in mud** use the same stamps with a normal that sinks by 0.02 × `mud` m and a 10% darker floor. They are drawn when `mud` is at least 0.30 and soften to nothing over 3 h of game time in rain or 24 h without.
- **Drying.** A mark on paving goes from the mud colour to `#A08A6C` at half alpha over 1,800 s.
- **Removal.** Outdoors a mark fades in proportion to rain and is gone after 4 mm, which takes 4/3.679 = 1.09 h at the Rain setting. Each tyre that crosses it removes 10% and each shoe 3%. It is gone after 72 h in any case. Indoors marks last until the next 05:00, when cleaning is assumed. All are chosen.
- **Limit.** One pool of 4,096 stamps covers the game. A print is one stamp and a tyre track is one stamp per metre for each side of the car. A full pool reuses the faintest stamp more than 30 m from the camera, then the oldest.
- **Fit.** Each corner of a stamp takes the height of the ground below it plus a depth offset. A stamp is skipped if a corner is more than 0.04 m off the plane of the others, so marks never bridge a curb, step or grate. `groundAt` returns null indoors and on unloaded pages. Indoors use the room's floor height. On an unloaded page draw no mark.

**Tracks from traffic the player did not see.** At the 14 paved ends of soil lanes (see Coverage) a joint strength `J` runs from 0 to 1. Each hour `J = J + 0.15 × mud × (1 − J)`, then `J = max(0, J − rain/4)`, then `J = J × exp(−1/72)`. Six muddy hours without rain give 1 − 0.85⁶ = 0.62 before the small decay. When the player comes within 200 m, each joint with `J` above 0.05 gets two pairs of wheel tracks 40 m long with alpha `0.75 J × exp(−d/40)`, following the lane's own line and drawn from a seed of the joint and the day. That is 160 stamps a joint. They are placed only while the joint is out of view or more than 120 m away.

### Dust underfoot and behind tyres

The puffs use the numbers of the `ground-material-behaviour` spec, in this item's own pool until that item is built: one puff per step, growing from 0.15 to 0.8 m in 1.2 s at an opacity of 0.25, and up to 12 puffs per second from each rear wheel. Their amount follows the `dust` value above. The colour is the drawn dry soil. Emission stops on the first contact off the soil, which at 60 updates per second is inside the 0.15–0.20 s counted from GTA V. Puffs already in the air drift at 0.6 of the local wind.

A step runs in one update: contact, ground read, `onStep`, then sound, mark and puff, then the load change. A jump or stop after the contact cancels nothing.

### Dust in the wind

Every open patch of `site`, `dirt`, `stoneDust` and `gravel` can lift dust when its `dust` value is above 0. With `U` as the local speed from `wind-field`, gusts and shelter included:

`lift = clamp((U² − 5.4²) / (12² − 5.4²), 0, 1)`

|U m/s|5.4 or less|5.78|7|8|8.48|10|12 or more|
|---|---|---|---|---|---|---|---|
|lift|0|0.04|0.17|0.30|0.37|0.62|1|

No month's mean wind lifts anything. The largest gust in `wind-field/field.ts` is 1.944 times the mean: 5.78 m/s in an average July and 8.48 m/s in March and April. So dust blows mostly in dry spring spells, and in the half hour before a July thunderstorm, when gusts pass 12 m/s. The upper end of 12 m/s is chosen as a strong gust. A Clear sky picked by hand has a mean of 2.5 m/s and never lifts dust.

- **Where.** Divide soil within 120 m of the camera into 4 m squares. Rows from `site` get weight 1 and all other soil 0.15 (chosen, because a trodden path has a crust and little loose soil). A square's rate is proportional to its weight × `dust` × `lift`.
- **How much.** The total is at most 20 puffs per second from sites and 5 from other soil. It reaches the maximum when 60 squares (960 m²) are at full strength, and is lower in proportion below that.
- **Each puff** starts 0.2 m above the soil at a random point in its square, moves at 0.6 of the wind, rises at 0.5 m/s, grows from 0.6 to 5 m and lives 6 s. Its opacity rises to 0.16 in 0.6 s, holds until 3 s and falls to 0 at 6 s. In a 10 m/s wind it travels 0.6 × 10 × 6 = 36 m and ends 3.2 m up. The most in the air is (20 + 5) × 6 = 150.
- **Walls.** When a puff starts, trace its path once against outdoor collision. If it meets a wall it fades over the 0.4 s before contact. Where it crosses the site fence it passes if its centre is above 2.1 m, the top of the panels, and fades there if lower. The fence collision reaches 6.9 m, so this rule reads the 2.1 m panel height and not the collision line. A puff started within 23 m upwind of the fence in a 10 m/s wind is lower than 2.1 m there ((2.1 − 0.2)/0.5 = 3.8 s at 6 m/s), and one from beyond 36 m dies first, so dust seen outside comes from the band 23–36 m upwind.
- **People.** Dust never hurts, blinds or slows the player. A plume over the camera adds at most 0.25 of the dust colour to the view.
- **Light.** Puffs take sun and sky light and the scene fog. At night they show only in lamp and head light.

## States and edge cases

**A stretch of soil** moves through dry and dusty, damp, muddy, frozen and snow-covered. All are readings of `S`, `K`, `F` and snow depth, so there is no state to get stuck in. Snow hides mud and dust but keeps the store. Under snow nothing evaporates.

|Event|Result|
|---|---|
|Rain starts on dusty soil|Dust stops once the skin holds 0.1 mm, after 1.6 minutes at 3.679 mm/h. The skin reaches its share of mud in 9.8 minutes.|
|Rain stops|Mud stays. The film and its gloss fade in 120–600 s and the soil dries over days.|
|Hard frost|Mud stiffens over 3 h, stops sticking and gives no softness. Loads already on shoes stay.|
|Thaw|Soft again over 3 h above +1 °C, wetter by the melted snow.|
|Freezing rain or snow|Freezing rain adds water. Falling snow adds none until it melts.|
|Night|Same rules. Drying almost stops (0.014 mm/h).|
|The player picks another sky|The store keeps its value and follows the new weather from that moment. Nothing jumps.|
|The clock moves forward (sleep, wait)|Replay the hours passed in steps of up to 1 h: water from `weather-system.effectiveTotals(from, through, snapshotOverrides())`, air and wind from `at`. Marks and loads age by the same time.|
|The clock moves back|Rebuild the store from the weather history for that date. Remove marks made after that instant.|
|Fast travel|Loads stay on the shoes. Marks at both ends stay in the pool.|

**Starting value.** With no save, start at `S` = 9 mm, `K` = 0 and `F` = 0, 45 days before the present moment, or at 1 January 2000 if later, and replay hour by hour (1,080 steps). Each hour takes `weather-system.at(t)` for temperature, humidity, cloud and wind, `totals(from, to).liquidMm` for rain (it includes freezing rain), and `waterlooSun(t).up` in `src/weather.ts` for the sun. Instants are whole milliseconds. `between` lists only wet segments, so it cannot dry the soil. Snow follows the pack rule under Melt. Use these natural functions here and not `effectiveTotals`, since a Rain sky picked by hand would then rain for all 45 days. Any two starts agree once a storm fills the store or it dries out, so the guess rarely matters by the present day. The replay runs in slices of at most 2 ms per frame (chosen). Its full cost has not been timed, so the builder measures it first. Until it ends, `ready` is false and the soil shows its present look.

**Save.** Version 1 under `waterloo.thing.1.mud-and-dust` holds the instant, the open and tree stores, the player's two shoe loads, dry shares and dust films, the wheel loads of the player's own vehicle, the joint strengths and the newest 512 stamps of the pool. A stamp takes 16 bytes, so the stamps take 8,192 bytes, or 10,924 characters in base64, and the record stays under 16 KB. It is plain JSON, checked by an `accepts` guard and written through `ctx.checkpoint`. On load, replay from the saved instant to the present. A broken record gives one console warning and no saved value, so the starting value is used. `save-state` then protects the broken bytes and refuses new writes, so that session's mud is not saved. Residents' and traffic loads are not saved, nor are rows given to `soil`, whose owners register them again at each start.

**Failures.** If a page's soil mask fails to load, that page keeps its present look and its points report zero mud and dust with `ready: false`. It is asked for again after 30 s and on the next visit. The item must catch these load errors itself, because in `feature-modules` any error in `setup` stops every feature and the map, and an error in `update` releases this item and all that need it. There is no fallback for a missing built service: startup has already failed. If the mark texture fails, no marks are drawn while loads and shoe mud still work. A mask that arrives after its page was dropped, or after the item stopped, is disposed of without being attached.

**Stopping and restarting.** On stop, release `refine`, the shader hooks, event listeners, pool and textures, and write the save once. The ground returns to its present look. The host stops features only together, so milestone 7 adds `walk.mudDust.restart()`, which releases and rebuilds this item's own resources from its save. A hook that is no longer the outermost cannot be unhooked, so it must switch itself off by a uniform and stay harmless in any detach order.

**Interruptions of an action.** A car wreck, a ragdoll or an arrest does not change loads. A body that lies on soil with mud above 0.30 raises a `smear` event for each touching part once per second. A car that crosses mud above 0.30 faster than 5 m/s within 1.5 m of a person raises a `splash` event of size `mud × clamp((v − 5)/10, 0, 1) × (1 − distance/1.5)`. Neither moves the person. Walls between them block a splash.

**Indoors.** Shoes keep shedding on indoor floors through doors, stairs and lifts, by the floor's own kind. Soil inside a covered structure stays dry. No dust is lifted indoors.

**Both sides of a contact.** The soil keeps its store when a shoe or tyre picks mud up, since the amount is tiny. This item adds no force to either.

**Animals and bicycles.** One that sends step or roll events gets loads by the same rules, with a stamp size from its own item. Others leave nothing.

## Interfaces

### Service

`ctx.get('mud-and-dust')` provides the calls below. An unknown kind, part or target throws an error that names the allowed values.

- `at({x, y, z, level?})` returns a frozen `{ready, soil, S, K, F, damp, mud, dust, treed, revision}`. `soil` is a kind from the table or null.
- `load(actor)` returns `{left, right, dryLeft, dryRight, film}` and `wheels(vehicle)` returns four loads, their dry shares and the sill value.
- `clean(target, {parts?, amount})` lowers loads on a person or vehicle. `amount` runs from 0 to 1, where 1 removes all.
- `wet(region, mm)` adds water to a ring, for hoses, a water truck and a broken main. Up to 64 local regions are kept, each with its own store until it returns to within 0.2 mm of the area's.
- `soil(owner, rows)` registers rings as `{ring, kind, strength, edge}`. `strength` from 0 to 1 scales mud and dust and `edge` is the fade width in metres. An owner replaces its whole list. The highest strength wins, then the owner's name in alphabetical order.
- `marks.add(row)`, `marks.near(point, radius)` and `marks.clear(region, share)`.
- `replace(part, owner)`, with `part` one of `pressed`, `floor-marks`, `vehicle-mud`, `shoe-mud` or `wind-dust`. One holder at a time. A second is refused, and release restores this item's version from the next contact.
- `subscribe(owner, fn)` for `state` (when any store crosses a mud or dust value of 0.05, 0.50 or 0.95), `pickup`, `clean`, `smear` and `splash`, each with `{type, actor or vehicle, part, amount, point, time}`. Events go out after the update from a queue of 256 (chosen, oldest dropped and counted in `stats()`). A listener that throws is removed with one warning and does not stop the others.

### What it uses

|Need|From|State today|
|---|---|---|
|Film, snow cover, `winter`, `settle`|`surface-weather-layer`: `sample`, `subscribe`|built|
|Past and present weather|`weather-system`: `at`, `totals`, `effectiveTotals`, `snapshotOverrides`|built|
|Temperature, humidity, cloud, sun|`environment-state`: `current`, `at`|built|
|Game time|`game-clock`: `now().instant`|built|
|Wind|`wind-field`: `batch`|built|
|Part and contact|`ground-surfaces`: `groundAt`, `contactAt`, `groundReady`|built|
|Shaders and save|`material-library`, `save-state`|built|
|Player-car wheel contacts|`physics-and-ragdoll`: `Cars.wheels(car)`|built|
|Footstep and wheel events, `refine`|`ground-material-behaviour`: `onStep`, `rolling`, `onTyre`, `refine`|not built, see below|
|Worn soil on lawns|`worn-grass-and-desire-lines`|not built, no worn soil until it ships|

Put every built service in the module's `requires`: `ctx.get` throws for any ID not listed there. Never list an unbuilt one, since a missing entry rejects startup. Add its ID in the change that connects it. `contactAt` needs a height within 0.001 m, so fall back to `groundAt`.

`ground-material-behaviour` has no code in `src/things` yet. Until it does, this item finds steps itself:

- **Player.** A step is a change of `floor(phase / π)` while grounded and faster than 0.275 m/s. The foot is `step % 2`, 0.15 m to that side. `src/sound.ts` uses the same rule but only while audio runs, so keep a separate counter. One full cycle is 1.62 m walking and 3.79 m running.
- **Residents.** Their phase is a local value inside `Crowd.update`. Add one small call there that reports actor, step and position. It changes nothing else.
- **Wheels.** Use `Cars.wheels(car)` for the player's car. Traffic uses the route position with the wheel radius and axle spacing in `rolling` of `src/motors.ts`.

Soil then has no effect on grip or pace. When that item arrives, its events and puffs take over and the two never run together.

`worn-grass-and-desire-lines` has no spec yet. Its wishlist entry promises bare dirt shortcuts that turn to mud after rain. It calls `soil('worn-grass-and-desire-lines', rows)` with kind `dirt` and its wear as `strength`. It draws the bare soil, and this item decides how wet, muddy or dusty that is.

### Who decides where items overlap

- `unpaved-ground` decides the dry colour and stone size of gravel, dirt and mulch. This item darkens, muddies and pales what it draws.
- `footprints-and-tracks` decides prints pressed into snow, mud and wet sand, and wet footprints on lobby floors. When it ships it takes `pressed`. Muddy prints on hard ground stay here unless it also takes `floor-marks`.
- `ground-scars` decides ruts torn in lawns, and calls `soil` for the bare earth they expose.
- `ground-material-behaviour` decides grip, pace, sound, clods and step puffs from the values this item gives. `wading-and-mud` decides slowing and slippery turns once it ships.
- `puddles-and-pooling` decides standing water. Soil under a puddle uses `S` = 18.
- `spring-melt` and `snow-cover-accumulation` decide where meltwater goes. When either supplies water for a point through `wet`, the melt rule above is off for that point.
- `vehicle-effects` decides spray and skid marks.

### What other items take from here

- `clothing-wear-dirt-and-wetness` (a direct dependent): `load(actor)`, `splash`, `smear` and `clean`. It draws dirt on trousers and other clothes, and may take `shoe-mud`.
- `wading-and-mud` (a direct dependent): `at().mud` and `at().F`.
- `vehicle-paint-dirt-and-salt`: `wheels`, `splash`, and `replace('vehicle-mud')` for the body. `car-washes` and `wetness-dirt-and-washing`: `clean`.
- `construction-projects-and-detours` and `excavations-and-site-grading`: `soil` with kind `site` when a site opens, changes or closes, `wet` for dust control and `marks.clear` for street sweeping.
- `summer-heat-and-drought`: `at().dust` for its dusty paths. `footwear`: its sole pattern through the stamp row.

### Code touched

Code lives in `src/things/mud-and-dust/`, tools in `tools/things/mud-and-dust/` and assets in `public/assets/things/mud-and-dust/`. The ground hook chains `onBeforeCompile` and extends `customProgramCacheKey`, as `src/things/ambient-light-and-occlusion/shader.ts` does. Each terrain page has its own material from `gfx.material()`, made and disposed with the page, so hook every new one and give it uniforms for its own mask. The weather hook is attached there first, so this later hook sees its text already in the shader. Insert the soil code just before `vec3 coat=swColour(value,swK,swWater);`, where `swWater.x` is `W`, and change `value` and `city.rough` there. Fail this item's own load, not the shader, if that line is missing. The shoe hook applies to the `fabric` role and the car hook to `motor`, with an instanced attribute added as `surface-weather-layer/vehicles.ts` adds `swRide`. Apart from the report call in `src/crowd.ts`, no existing function changes, and none changes its name or arguments. No existing save or cache changes.

## Coverage

The current map has 141 ground pages. The figures come from reading every page in `public/assets/things/ground-surfaces/` and matching its parts to rows of `public/assets/campus.json`. One row can have pieces of two codes, so it can count in two lines:

```
dirt code 2:      46 rows,  6,200 m²
stoneDust code 2: 64 rows, 12,884 m²
gravel code 2:    23 rows,  7,233 m²
gravel code 5:     2 rows,  1,351 m²
stoneDust code 5:  1 row,   2,142 m²
dirt, gravel and stoneDust on code 3: 11 rows, 382 m² (finished paving, not soil)
survey-10327 code 2: 4,055 m² (Mathematics 4 site)
pages with soil: 50, at most 18 of them within the 410 m terrain radius of any point on a 64 m grid
```

- Areas are drawn surface counted on a 1 m grid, so narrow paths are approximate.
- The one gravel lot drawn is `area-176`, the East Campus Gravel Lot: 1,317 m² of gravel (code 5, so tags and not codes choose the kind) and 1,358 m² of earth lanes `line-1049`. `area-169` is tagged gravel but drawn under asphalt lanes and grass, and `area-952` shows only 108 m² of its stone dust.
- `streets[3854]`, William Tutte Way, is tagged `mud` from the building works but drawn as finished asphalt and concrete. It is not soil.
- Nineteen rows of soil are lanes for vehicles, 11 of type `service` and 8 of type `aisle`. (`bike` row 2134 is soil too, but no car uses it.) Of their 38 ends, 14 lie within 3 m of a paved line. Those 14 are the joints for traffic tracks.

**The building site.** Mathematics 4 is the only site drawn now. `src/construction.ts` draws two open fence lines, `works` and `quad`, in Davis Centre coordinates. Both end at the building. Closed by a straight line, they hold 2,018 m² and 1,085 m² of `survey-10327` on a 0.5 m grid. But the building (`m4Plan` in `src/davis-plan.ts`, 22 m high) covers most of the first, leaving 326 m² open there and 1,085 m² in the quad on its south side. Less the five site boxes, 1,326 m² is open: about 83 squares of 4 m, enough for the full dust rate of 60. The lines have no gate. Register the site as `soil('mud-and-dust', …)` with kind `site`, clipped to the two closed outlines minus the building and boxes. When `construction-projects-and-detours` lists Mathematics 4, its row replaces this one.

**Kitchener and later pages.** There are no Kitchener ground pages yet. The mask tool runs over every page that exists, so new pages get soil when added.

`tools/things/mud-and-dust/masks.mjs` writes one mask of 512 × 512 pixels (0.5 m each) for each page with soil: red is dirt and site weight, green is gravel, blue is stone dust and alpha is tree shade from the crowns. Weights fall from 1 to 0 across 0.6 m centred on the drawn edge, broken by the noise, so mud ends raggedly. It fails if an uncovered soil part has no pixels or a page's hash is stale.

## Art direction

**Ground.** Wet mud is smooth and sticky, with soft ridges 10–20 mm high that are duller than the hollows, and small stones standing out. Dry soil is pale and matte with fine grains and small cracks where it was mud. Gravel keeps its stones: mud fills between them and dust lies on top. Keep the drawn dirt and gravel as the dry base. The new material is one tileable mud set 2 m across, made in Blender from a sculpted surface and sampled twice, at 2 m and 5.3 m with a 37° turn, so no repeat shows.

**Marks.** Eight print shapes (four soles, wet and dry) and four tyre treads (car, winter car, truck, bicycle) share one atlas. The heel and ball hold most mud, the arch is often missing, and a falling load cuts away the lightest parts of the pattern as well as lowering the alpha. No print carries a brand or text.

**Shoes, cars and dust.** Mud sits thickest at the welt and in the tread and loses its gloss as it dries. Car mud fans out from the wheels along the sills. Puffs are soft and uneven, lit from one side, never a flat brown fog.

**Budget.**

|Item|Triangles|Draw calls|Texture memory|
|---|---|---|---|
|Ground state, 18 pages, four 512² masks to a layer|0|0|5 layers of 1024² × 1.4 = 7.0 MB, ASTC 4×4 or BC7 from KTX2|
|Mud set, 2 layers of 1024²|0|0|2 × 1.4 = 2.8 MB, in the same array|
|Marks, 4,096 stamps|8,192|1|atlas 1024 × 512, 0.7 MB, same formats|
|Wind puffs, 160|320|1|256², 0.09 MB, same formats|
|Shoes and cars|0|0|0, noise and uniforms|
|Total|8,512|2|10.6 MB|

**Texture units.** The terrain shader already uses all 16 fragment texture units, by the note in `src/things/ambient-light-and-occlusion/shader.ts`. So masks and mud share one linear `sampler2DArray`, with colour decoded in the shader. Before drawing any art, the builder of milestone 1 counts the samplers in the compiled terrain program. If none is free, add the masks and mud to that item's `ambientSoil` array, whose layers are 512² RGBA, and recompute the memory. A separate texture for each would not compile.

The atlas holds 8 prints of 128 × 256 pixels in its top half and 4 treads of 256 × 256 below, filling 1,024 × 512. A print of 0.29 m on 256 pixels has 1.1 mm detail. The download is at most 6 MB for all 50 masks and textures. Processor time is at most 0.4 ms per frame on the performance laptop, and graphics time at most 0.8 ms. These limits and the memory total are chosen or calculated, not timed. The builder measures the `off` state first.

**Distance.** The ground uses one shader everywhere, and its detail fades through mip levels. At 600 pixels high and a 55° view, prints fade between 100 and 140 m, where 0.11 m covers 576 × 0.11/100 = 0.6 of a pixel, and tyre tracks between 160 and 200 m, where 0.20 m covers 0.7. Shoe mud mixes into the shoe's average colour over 50–60 m, where 0.12 m covers 1.2 pixels. The flight and aerial views use the same store values.

**Reference.** Render the mud patch, a loaded shoe and a loaded tyre beside the approved compact sedan and adult on foot from `art-reference-set`. Until those are approved, use `public/assets/sedan.glb` and `student.glb`, labelled provisional.

## Milestones

```json
[
 {"title":"Soil that remembers rain and sun","goal":"Build the water store, weather replay, soil masks, service and walk.mudDust test control, and make soil darken when damp and turn pale when dry."},
 {"title":"Mud you can see and feel","goal":"Add the mud surface with ragged hollows, skin, snowmelt and frost, and pass kind, softness, wetness and dust to the ground behaviour service."},
 {"title":"Mud on shoes and prints beyond it","goal":"Load each foot from the mud, show it on the shoe, and leave fading prints on paving and indoor floors that dry, wash off and wear away."},
 {"title":"Mud on tyres and tracks down the road","goal":"Load each wheel of the player's car and nearby traffic, show it on the car, and lay tracks that thin with distance, with tracks from unseen traffic at lane ends."},
 {"title":"Dust under feet and wheels","goal":"Make step and tyre puffs follow the soil's dryness, leave a pale film on shoes, and stop at once on damp or paved ground."},
 {"title":"Dust off the building site","goal":"Lift drifting dust from the Mathematics 4 site and other bare soil in gusts, sheltered by walls and the fence and stopped by damp, frost and snow."},
 {"title":"Whole map, save and budget","goal":"Cover every soil page, save and restore the state and marks, connect the hooks for other items and meet the memory and frame budgets."}
]
```

## Acceptance checks

**Common setup.** Headless Chrome at 960 × 600, pixel ratio 1, `?qa`, time zone America/Toronto, empty storage. Open the page through the capture harness (`src/things/capture-harness/browser.mjs`) with case fields `when` set to JULY or APRIL and `seed` 138, because it sets the date, timers and random numbers. Under `?qa` the game clock is pinned, so `walk.update` alone does not move game time. Travel with `walk.go(x, z, yaw, pitch)`, then await `walk.terrain.loadStart(x, z, 200)`, `walk.things.ready` and `walk.mudDust.ready()`. Positions are metres east and south, yaw and pitch are radians, yaw 0 faces north and positive yaw turns west. PLAYER is the game's own following camera. WIDE is a fixed camera `[position] → [target]` with a 55° field of view that ignores the player's aim. JULY is 15 July 2026 at 13:00 and APRIL is 15 April 2026 at 13:00.

|Name|East, south, yaw, pitch|What is there|WIDE camera|
|---|---|---|---|
|LOT|−20, −952, −1.5708, 0.18|asphalt `area-301`, level lot, y 8.00|[14, 34, −900] → [14, 8, −945]|
|GRAVEL|244, −482, 0, 0.18|gravel `area-176`, lanes `line-1049` 8.0–16.8 m north, y 5.98|[232, 15, −462] → [244, 6, −484]|
|DIRT|391, 355.9, −1.4, 0.18|dirt path `line-2433`, y −2.89|[383, −0.4, 360] → [391, −2.2, 355.9]|
|M4|−121.8, −268.8, −1.107, 0|concrete path `survey-1887`, facing the west fence of the quad and the open site beyond|[−81.6, g + 22, −250.9] → [−113.8, g + 1, −270.6], with g the ground height at each point|

Milestone 1 delivers `walk.mudDust`, on loopback with `?qa` only: `ready()`, `at(point)`, `soil({S, K, F})` which sets both stores once, `advance(seconds)` in 1/60 s updates for steps and puffs, `skip(hours)` which moves the game clock with the existing `walk.clockQA.live().skip` and so ages the store, marks and loads, taking each hour's weather from the pins because `effectiveTotals` does not see them, `replay(from, to, hourly rows)`, `patch({x, z, w, d, kind})` which lays a rectangle of test soil on paving, `reset(pose, seed)` which freezes the live game, hides residents and traffic and clears loads and marks, `view(position, target, fov)`, `mode('full' | 'reduced' | 'off')`, `stats()` and `trace()`. Later milestones add `load(actor, {left, right, dry})`, `wheels(vehicle, [four])`, `walkLine(from, to, pace)`, `rollLine(from, to, speed)` which moves a test car with real wheel contacts, `marks()`, `wind([east, south])` in m/s and `puffs()`. Weather is pinned with `walk.environmentQA.replacePins('mud-dust', {global: {…}})` and released with `clearPins('mud-dust')`. Point values below use `n` = 0.5 unless a check says otherwise, by asking `at` for `{flat: true}`. Tolerance is ±0.01 on shares and ±2% on other numbers.

**Soil that remembers**

1. Milestone 1, player view. At DIRT in JULY, dry film, `reset(DIRT, 1)`. Take PLAYER captures with `S` = 0, 4 and 10, each after `advance(1)`. `at` gives damp 0, 0.16 and 1.00 and dust 0.80, 0 and 0. Path pixels darken from the first capture to the last, and pixels on the wood `area-911` beside it do not change by more than 2/255.
2. Milestone 1, wide view. At GRAVEL WIDE with `S` = 0 and then 10. The lot and its earth lanes change. The concrete edge `survey-227` and the grass `area-540` stay within 2/255. The boundary of the change is ragged and has no straight run longer than 1 m that is not a drawn edge of the lot.
3. Milestone 1, drying numbers. Pin temperature 26 °C, humidity 45%, cloud 0.04, sin altitude 0.93 (the second component of the `sun` vector in `environment-state`), wind 3 m/s, no rain. From `S` = 18, `skip(1)` gives 18 − 0.669 = 17.33. From `S` = 5, `skip(1)` gives 5 − 0.669 × 0.5 = 4.67. Under crowns the first gives 18 − 0.335 = 17.67. At 40 °C, 10%, cloud 0, sin altitude 1 and 25 m/s, one hour from 18 gives 18 − 1.2 = 16.8. At 0 °C nothing changes.
4. Milestone 1, rain numbers. Pin rain at 3.679 mm/h, humidity 100%, sin altitude 0. From `S` = 1 and `K` = 0, `skip(1.9027)` gives 1 + 7.00 = 8.00 and `K` = 0.6. From `S` = 17, `skip(1)` gives 18 and never more.
5. Milestone 1, edge case. Block the mask request for the DIRT page, travel there and run timers for 5 s. The path keeps its present look, `at` reports `ready: false` with zero mud and dust, and no error stops the game. Unblock it and run timers for 31 s: the state appears. Repeat, leaving the page before the late mask arrives. `stats()` then shows no attached mask for that page.

**Mud**

6. Milestone 2, player view. At DIRT in APRIL with `S` = 8 and then 14. `at` gives mud 0.50 and 1.00. In the first PLAYER capture both dark slick patches and duller raised soil are visible within 5 m. In the second the path is mud from edge to edge.
7. Milestone 2, wide view. At GRAVEL WIDE with `S` = 14. The lanes and the gravel both darken, and `at` gives 0.60 on each. No repeat of the 2 m mud pattern stands out: in a 20 m square of the lot, the autocorrelation of brightness at offsets of 2.0 and 5.3 m is at most 0.25.
8. Milestone 2, feel. If `ground-material-behaviour` is present, at DIRT with `S` = 14 and film 0, its `at` reports `kind` mud, `soft` 1.00, `wetness` 0.90, `cap` 4.2 m/s and `dust` 0. If it is absent, as today, the check records that and tests the reader's own row, without `cap`. Raise `S` from 0 to 14 by 0.1 and back: the kind changes once up at mud 0.50 and once down at 0.40.
9. Milestone 2, melt and frost edge case. Set `S` = 9 and `F` = 0. Pin precipitation `snow` at 3.679 mm/h, −5 °C and humidity 100%, sin altitude 0, then `skip(1/6)`: this item's pack is 0.05 m. Pin precipitation `none` and `skip(3)`: `F` = 1 and mud is 0. Pin +3 °C and `skip(0.5)`: the pack is gone and `S` has risen by 5 to 14. After a further `skip(3)`, `F` = 0 and mud is 1.00. Repeat to the frozen state, then clear the snow at DIRT with `surface-weather-layer.correct` on its sampled half-metre cell and thaw: `S` read there stays 9. Reloading the page with snow lying adds nothing.
10. Milestone 2, short shower edge case. From `S` = 0 pin rain as in check 4 for 0.1631 h (9.8 minutes). `K` = 0.6, `S` = 0.6 and mud is 0.45 from the skin alone. After 1.6 minutes of the same rain `K` is 0.1 and dust is 0.

**Shoes and prints**

11. Milestone 3, player view. At LOT, `patch({x: −20, z: −952, w: 10, d: 6, kind: 'dirt'})`, `S` = 14, `reset(LOT, 1)`. `walkLine([−20, −952], [28, −952], 'walk')`. The 5 m to the patch edge at x = −15 takes about six steps of 0.81 m, so both loads reach at least 0.75 there. PLAYER captures on the patch and 3 m after it show mud on both shoes and prints behind. Each foot's successive marks fall by a factor of 0.82, and the number of marks a foot leaves at 0.04 or more equals `floor(ln(L/0.04)/0.1985) + 1` for its load `L` at the first paved step. For `L` = 1 that is `floor(16.2) + 1` = 17.
12. Milestone 3, wide view. After check 11, LOT WIDE plus a second fixed camera `[−8, 14, −946] → [−8, 8, −952]`. The second shows the trail fading eastwards with left and right prints alternating. No two neighbouring prints of one foot use the same pixels when overlaid (mean difference at least 8/255).
13. Milestone 3, drying and washing. Take one mark with alpha 0.75. After `skip(0.5)` without rain its alpha is 0.375 and its colour `#A08A6C`. Pin rain at 3.679 mm/h: after 0.544 h (2 mm) the alpha is half of that, 0.19, and after 1.09 h the mark is gone.
14. Milestone 3, edge cases. With `load` at 1 for both feet: one step onto grass leaves 0.70 and no mark. A step on a curb edge with corners 0.10 m apart leaves no stamp and still lowers the load. Three seconds of swimming in Silver Lake leaves 0, since no shallow water can be entered today. A run on LOT with both feet at 1 reaches 5.8 m/s, the same as with 0.
15. Milestone 3, indoors. Enter Davis Centre from any public door with loads at 1. Prints appear on the hard floor inside, none cross a wall, and they are gone after the clock passes 05:00.

**Tyres**

16. Milestone 4, numbers. At LOT lay a patch from x = −58 to −50 at z = −952 (`x: −54, w: 8, d: 6`) with `S` = 14, clear parked cars with `reset`, and `rollLine([−58, −952], [58, −952], 8)`. The asphalt on this line ends at x = 61. A wheel leaves the patch with 1 − exp(−8/3) = 0.93. At 10, 50 and 100 m beyond the edge it holds 0.93 × 0.779 = 0.72, 0.93 × 0.287 = 0.27 and 0.93 × 0.082 = 0.076. Then `reset`, set all four `wheels` to 0.5 and roll from x = −50 to 58 without a patch: the last mark at 0.04 lies 40 × ln(0.5/0.04) = 101 m on, at x = 51.
17. Milestone 4, player and wide views. After the first roll of check 16, stand at −45, −949, yaw −1.5708 for the PLAYER capture and use LOT WIDE. Two unbroken tracks 0.20 m wide run east and fade. The car shows mud on its tyres, and on its sills no higher than 0.35 m.
18. Milestone 4, unseen traffic. Set every joint strength to 0.62 and travel to GRAVEL. `marks()` lists 160 stamps for each joint within 200 m, with alpha 0.75 × 0.62 = 0.47 at the lane's end. Turn away and back: none appears or vanishes in view. Set the strengths to 0.04: no stamps.
19. Milestone 4, edge cases. Lift one wheel off the ground for 10 m of travel: its load is unchanged and it leaves no track. Roll a second car along the same tracks: no stamp's alpha exceeds the greater of the two. `clean(vehicle, {amount: 1})` clears tyres and sills in the next frame.

**Dust from feet and wheels**

20. Milestone 5, player view. At DIRT in JULY with `S` = 0, wind 0 and film 0, `walkLine([391, 355.9], [398, 355.3], 'walk')`. Each step makes one puff on its contact frame. The PLAYER capture 0.4 s after a step shows it. With `S` = 4 there are none.
21. Milestone 5, wide view. At LOT lay a dirt patch 40 m long (`x: −30, w: 40, d: 6`), `S` = 0, and `rollLine([−50, −952], [40, −952], 14)`. LOT WIDE shows a pale trail that starts at the rear wheels. The last puff starts no later than 0.2 s after the rear wheels cross x = −10.
22. Milestone 5, edge case. After check 20 pin rain as in check 4 and `skip(1.7/60)`: `K` is above 0.1 and further steps make no puffs. Then at LOT lay a dry dirt patch 12 m long and walk 12 steps on it, six for each foot, and one step of each foot on asphalt with film 1: the pale film on each shoe goes from 6 × 0.05 × 0.8 = 0.24 to 0.

**Dust off the site**

23. Milestone 6, wide view. M4 in JULY, `S` = 0, `wind([−8.95, 4.47])`, which is 10 m/s from the quad towards the viewer. A pinned wind has no gusts and no shelter. After `advance(12)` the lift is 0.62 and sites emit 20 × 0.62 = 12.4 puffs per second. `stats()` counts 74 ± 4 site puffs started in the last 6 s, and `puffs()` lists those not yet stopped by a fence or wall. The WIDE capture shows dust rising inside the fence and crossing it.
24. Milestone 6, player view. Same state at M4, PLAYER camera. Dust is visible above the panels, none passes through them below 2.1 m, and the player's health, speed and control do not change in the plume.
25. Milestone 6, edge cases. With the same setup and seed: wind 5.4 gives no puffs. Wind 12 gives 20 per second and wind 25 also 20. `S` = 4, `K` = 0.1, `F` = 1 and 0.05 m of snow each give none. Stop the wind after 12 s: no new puff starts, and all are gone within 6 s. For shelter, give the harness case `fixtures` a `wind-field` entry with `base` [−8.95, 4.47] and no pin: squares in the lee of a building emit less than open ones, and no puff is found inside a building footprint.

**Whole map, save and budget**

26. Milestone 7, coverage. Run `node tools/things/mud-and-dust/masks.mjs --check`. It reports 50 pages with soil and every one of the code 2 and code 5 rows counted in Coverage (46 dirt, 65 stone dust, 25 gravel) and `survey-10327`, or lists by name any part fully covered by another. It reports no soil on `line-3854`. Then visit GRAVEL, DIRT, M4 and 552, 862 (stone dust `area-952`) with `S` = 14 and take a PLAYER and a high view 30 m up of each. Mud follows the drawn soil at all four.
27. Milestone 7, history. Give `replay` two starts of `S` = 0 and 18 and 45 days of rows: 30 dry days with E of 4.84 mm per day, then 20 mm of rain in one day, then 14 dry days. Both end within 0.1 mm of each other, because the rain fills both to 18 mm.
28. Milestone 7, save. With loads 0.6 and 0.3, 700 marks and `S` = 12.5, reload the page with the same storage and `when`. `S` and both loads return within 0.01, and the newest 512 marks return in place. The record is under 16 KB. Replace it with broken text and reload: one warning, a rebuilt store, the broken text still stored unchanged, and no other item's save touched.
29. Milestone 7, reduced detail. At GRAVEL WIDE, at LOT WIDE after check 16, and from 150 m above GRAVEL looking down, capture `mode('reduced')` and `mode('full')`, where full draws all marks and shoe mud at every distance. In each pair no channel of any pixel differs by more than 6/255 and the mean difference is at most 0.3/255.
30. Milestone 7, budget. At GRAVEL, PLAYER, with `S` = 14, 4,096 marks and 160 puffs in view, compare `mode('off')` and `mode('full')` in the same session, 20 groups of 30 `walk.update(1/60)` calls each. The harness freezes `performance.now`, so open this page without it and set the date with `walk.clockQA.pin`. After one `walk.render` in each mode, the increase is at most 2 draw calls and 8,512 triangles in `renderer.info`, and at most 0.4 ms per update in the median group. `stats()` reports at most 10.6 MB of textures. Record the `off` figures beside the 239 draw calls and 1,730,574 triangles that the author of `ground-material-behaviour` measured here.
31. Milestone 7, stop and restart. Call `restart()` 5 times at DIRT with mud, pausing between its release and rebuild. After each release the ground matches the `off` capture within 2/255, and `stats()` shows no textures, listeners or `refine` rows. After each rebuild the mud returns. All other features keep running.

## Out of scope

Everything the overlap list above gives to another item, and also:

- Marshes and shorelines: `wetland-ground`.
- Washing clothes and what people say about mud: `clothing-wear-dirt-and-wetness` and `wetness-dirt-and-washing`.
- Salt, old grime, rust and dust on car bodies: `vehicle-paint-dirt-and-salt`. Washing cars: `car-washes`.
- New building sites, pits, gates and machines, and the tracks their trucks make: `construction-projects-and-detours`, `excavations-and-site-grading` and `construction-site-equipment`.
- Brown lawns and heat haze: `summer-heat-and-drought`.
