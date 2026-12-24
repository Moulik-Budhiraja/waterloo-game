# How each ground surface feels underfoot and under tyres

## Summary

This item gives the game one answer to the question "what am I standing or driving on, and how does it behave right now?". It names the material at any ground contact, combines it with the wetness, snow, slush and ice already on that spot, and reports grip for tyres and feet, rolling drag, footstep and tyre sound, loudness, and the dust, grit, splash or snow the contact throws. It connects those answers to the player's feet, to the cars that use the shared wheel code, and to a small pool of thrown particles. The player should be able to look away from the screen and tell gravel from boardwalk by ear, and should lose a car on January ice without any prompt. Other items read the same numbers through one service called `ground-material-behaviour`.

## References

Every page below was opened on 23 December 2026. Times come from counting frames of the downloaded clip at the stated rate.

**Friction and drag tables**

- [Tire friction and rolling resistance coefficients](https://hpwizard.com/tire-friction-coefficient.html), undated, quoting Wong, *Theory of Ground Vehicles* (1993) and the Bosch handbook (1996). Peak / sliding grip: dry asphalt and concrete 0.80–0.90 / 0.75, wet asphalt 0.50–0.70 / 0.45–0.60, gravel 0.60 / 0.55, dry earth 0.68 / 0.65, wet earth 0.55 / 0.40–0.50, packed snow 0.20 / 0.15, ice 0.10 / 0.07. Rolling resistance: concrete 0.015, rolled gravel 0.02, unpaved road 0.05, medium-hard soil 0.08, sand 0.30. Take the order of the materials and the size of the gaps.
- [Rolling resistance](https://en.wikipedia.org/wiki/Rolling_resistance), read as it stood that day. Repeats 0.3 for car tyres on sand.
- [Black ice](https://en.wikipedia.org/wiki/Black_ice), read as it stood that day. The ice is clear, so the road shows through, and it forms first on bridges and by refreezing before dawn. Take: black ice gets no visual cue from this item. The first sign is the slide.
- [Slips on level ice, 11 boots](https://doi.org/10.1016/j.apergo.2025.104678), 31 October 2025, abstract read through Europe PMC. 27 people and 8,503 steps. Boots rated 0° slipped on 36% of steps and boots rated 9–10° on 4–5%. tan 10° is 0.176. Take: walking on ice needs a friction of roughly 0.18, and ordinary shoes do not have it.
- [Energy cost of walking and running on sand](https://europepmc.org/article/MED/1327762), 1 January 1992, abstract. Walking on sand costs about 1.8 times as much as on firm ground and running about 1.2 times. Take: sand slows a runner a little and a walker is left alone.
- [OpenStreetMap surface tag](https://wiki.openstreetmap.org/wiki/Key:surface), read as it stood that day. `compacted` is rolled gravel and sand, the best grade below paving, which is what Waterloo's stone dust trails are.

**Games**

- [Red Dead Redemption 2, running through a wet mud street](https://tenor.com/view/rdr2-running-man-gif-17972421), 1 August 2020, 30 fps, 103 frames. The same pose returns at frames 24, 40, 56 and 72, so two steps take 16 frames, 0.53 s. A bright splash appears behind the planted foot at frame 40, is brightest at 42–44 and is gone by 48: 8 / 30 = 0.27 s. Take: one splash per step, on the contact frame, over before the next step.
- [Fifteen Red Dead Redemption 2 details](https://gamingbolt.com/15-tiny-but-amazing-red-dead-redemption-2-details-you-need-to-see/3), undated. Deep mud and deep snow shorten the gait, and ice makes animals slip.
- [Grand Theft Auto V rallycross, sand to asphalt and back](https://tenor.com/view/rallycross-sarx-psykomatik-gta5-rallyx-gif-25746593), 22 May 2022, 20 fps, 40 frames. Dust leaves the rear tyres while they are on sand. The car reaches asphalt at about frame 19–20 and the dust has stopped by 23. It is still visible for at least 3 frames after a later crossing at 36. Take: throwing follows the tyre's own contact and trails off within 0.2 s.
- [Grand Theft Auto V modified materials file](https://www.gta5-mods.com/misc/modified-materials-dat), undated. The shipped game holds tyre grip and drag per ground material in one table, and players change how sand, mud, snow and ice drive by editing it. Take: one table of materials that every vehicle reads.

**Real footage**

- [Car spinning on an icy street](https://tenor.com/view/sliding-in-snow-gif-13272056), 14 January 2019, 20 fps, 71 frames. Brake lights are on by frame 8, the car is side-on at about frame 10 and side-on the other way by about 58: roughly 180° in 2.4 s. Take: a car on ice keeps travelling along its old line while it turns.
- [Person slipping twice on ice](https://tenor.com/view/walking-on-a-slippery-road-viralhog-slip-down-fall-down-trip-gif-27345358), 4 January 2023, 25 fps, 111 frames. First slip at frame 22, upright again at 52: 1.2 s.
- [Van through a kerbside puddle](https://tenor.com/view/puddle-car-splashing-pedestrian-wet-gif-10008405), 16 October 2017, 14.3 fps, 26 frames. The plume is fullest at frames 5–9 and gone by 16–17, about 1.1 s.
- [Boots in snow](https://tenor.com/view/snow-boots-walking-winter-country-living-country-living-gif-gif-12764310), 26 October 2018, 16.7 fps, 75 frames, probably slowed. Snow is lifted by the toe as the boot leaves, not by the heel landing. Use the shape only.
- [Fixed-gear bicycle skid](https://tenor.com/view/fixie-fixed-gear-skid-gif-22414398), 21 July 2021, 10 fps, 20 frames, on concrete. The rear wheel steps out at frames 3–4 and slides to about 14, close to 1.0 s. I found no usable clip of a bicycle skidding on gravel, so the gravel figures below are worked out from friction and labelled so.

## Player experience

**Good.** You run off the asphalt into the East Campus gravel lot. The first step on stones crunches, the next is a different crunch, and a little grit kicks back from your heel. On the Silver Lake boardwalk each step has a hollow knock under it. In March the dirt path beside the lake sucks at your shoes and throws brown flecks. On a clear January morning the car park looks merely damp. You brake from 50 km/h, the car keeps going, turns slowly sideways, and stops 60 m later. You get out, try to run, and your feet take over a second to stop you.

**Bad.** Stepping on gravel sounds like stepping on a pavement. The sound changes a step late, or flips back and forth along a path edge. Every step plays the same crunch. Dust rises from wet ground or through a boardwalk. The player walks slowly for a while after leaving sand. A car grips ice until some number is crossed, then loses all grip in one frame. A floating word tells the player the road is icy.

## Behaviour and numbers

"Chosen" means I set the value. The reason follows in one sentence. Values with a source name it.

### Which material is it?

`resolve(contact)` returns one of 18 kinds: `asphalt, concrete, pavers, gravel, stoneDust, dirt, mud, grass, sand, wood, steel, ice, snow` from the want line, and `turf, litter, tile, carpet, bed` for places the map also has. The first rule that answers wins.

1. A forced value from the QA control.
2. A row from an item that registered through `refine` (for example `wetland-ground`). Highest priority wins, then owner ID in alphabetical order.
3. Indoors: the present rule, `carpet` in LIB and `tile` elsewhere, unless the floor part supplies `material`.
4. The contact's own `material`. `park-boardwalk` decks already supply `wood`.
5. The contact's `part`. `ground-surfaces` names parts after their source rows: `line-N` is `campus.streets[N]`, `area-N` is `campus.areas[N]` and `patch-N` is `campus.streetPlan.patches[N]`. Read that row's `surface` tag and convert it with the tag table. I confirmed the numbering in the running game: standing at (244, −482) the part is `area-176`, and `areas[176]` is the "East Campus Gravel Lot" with `surface: gravel`.
6. A `survey-N` part has no row, and mapped bridges return no part at all. For a survey part of code 1, 2 or 7, use the smallest tagged area whose ring contains the point. Survey parts of other codes go to rule 7, so a concrete island in an asphalt lot stays concrete. For a bridge, use the tagged `bridge` line nearest the point within half its width. The sand court at (−718, −540) is `survey-10719` and is found this way.
7. The ground code: 1 `grass`, 2 `litter` (or `dirt` inside a `garden` area), 3 `concrete`, 4 `pavers`, 5 `asphalt`, 6 `bed`, 7 `turf` when tagged `artificial_turf` and otherwise `grass`, 8 `tile`, 0 `concrete`.

|Tag in campus.json|Kind|
|---|---|
|asphalt, parking|asphalt|
|concrete, concrete:plates|concrete|
|paving_stones, sett, brick|pavers|
|paved|settled by code, because the tag only says "some hard surface"|
|gravel, pebblestone|gravel|
|compacted, fine_gravel|stoneDust|
|dirt, ground, unpaved|dirt|
|mud|mud|
|grass|grass|
|sand|sand|
|wood, boardwalk|wood|
|metal|steel|
|artificial_turf|turf|

**A tag must agree with what is drawn.** On code 5, only `gravel`, `pebblestone`, `compacted`, `metal` and `wood` tags count, and any other tag gives `asphalt`. On code 4, `metal` gives `pavers`: `line-1154`, for example, crosses the South Court paving and is drawn as paving. William Tutte Way (`line-3854`) is tagged `mud`, probably from its building years, but is drawn as a finished road, and I confirmed code 5 at (−100, −344). Another 21 rows tagged `grass` are painted as code 5 and drawn as asphalt. On codes 3 and 4, `mud`, `grass`, `sand`, `dirt`, `ground` and `unpaved` are ignored. The gravel lots are drawn as grey broken paving today. They still sound and drive as gravel, because the lot is really gravel, and `unpaved-ground` owns changing the look.

**Edges.** A foot is resolved at the foot, 0.15 m to the side of the player's centre as `Sound.tick` places it now. A tyre is resolved at its own contact point. Nothing is blended across an edge, because each contact lies on one side of it. Two steps 0.3 m apart may therefore differ, which is right.

`snow` and `ice` are also conditions. A contact whose part is itself snow or ice (a rink, a pile) reports the kind. Its numbers are those of the formulas below with cover 1 or ice 1, whatever the weather says. Any other contact keeps its own kind and reports how much snow or ice covers it.

### Condition

Read `surface-weather-layer.sample(contact)` at the contact: `wetness` w, `snowDepthM`, `ice` i, `celsius`. From them:

- Snow cover `c = clamp(snowDepthM / 0.03, 0, 1)`. This is the ramp `vehicle-handling-physics` uses.
- Slush `h = c·w`. The weather layer reports no slush, but it does report wetness and snow depth together. With both pinned at (−20, −952) it returned wetness 1 and depth 0.05. Chosen: water in snow is slush.
- Softness `s`. For `dirt`, `s = 0.5·smooth(0.5, 0.9, w)`. For `mud`, `s = smooth(0.2, 0.6, w)`. Otherwise 0. `smooth(a, b, x)` is `t²(3 − 2t)` with `t = clamp((x − a)/(b − a), 0, 1)`. Chosen: a dirt path stays firm in light rain and is half mud when soaked, and tagged mud bakes hard when dry.
- Dustiness `d = (1 − smooth(0.1, 0.4, w))·(1 − c)·(1 − i)`. Chosen: damp ground raises no dust.

Every condition is continuous. No sound, grip or particle switches on at a threshold.

### Tyre and foot grip

Tyre values are relative to dry asphalt and multiply the vehicle's own tyre. Foot values are absolute friction for an ordinary shoe.

|Kind|Tyre dry|Tyre wet|Foot dry|Foot wet|Added rolling drag|Loose|
|---|---|---|---|---|---|---|
|asphalt|1.00|0.75|0.90|0.75|0|0|
|concrete|0.95|0.70|0.85|0.65|0|0|
|pavers|0.95|0.70|0.80|0.60|0|0|
|gravel|0.65|0.58|0.60|0.55|0.018|1|
|stoneDust|0.75|0.62|0.65|0.55|0.008|0.5|
|dirt|0.80|0.60|0.65|0.40|0.018 + 0.05·s|0.4|
|mud|0.80|0.35|0.65|0.30|0.018 + 0.09·s|0.6|
|grass|0.55|0.38|0.60|0.35|0.038|0.2|
|litter|0.55|0.38|0.55|0.40|0.038|0.4|
|sand|0.45|0.50|0.50|0.55|0.138|1|
|wood|0.80|0.45|0.70|0.35|0.003|0|
|steel|0.75|0.40|0.60|0.30|0|0|
|turf|0.80|0.60|0.85|0.65|0.008|0|
|tile|0.80|0.60|0.60|0.30|0|0|
|carpet|0.80|0.60|0.90|0.70|0.008|0|
|bed|0.65|0.58|0.50|0.40|0.018|1|

Reasons. Asphalt, concrete, pavers, gravel and grass tyre values are the accepted ones in [vehicle-handling-physics](vehicle-handling-physics.md), kept so its checks still pass. Dirt is its "any other" row and agrees with Wong: 0.65/0.75 = 0.87 dry and 0.45/0.75 = 0.60 wet. Wet mud at 0.35 is chosen to sit just above snow. Sand is chosen a little firmer wet, because damp sand packs. Wood and steel wet are chosen at 0.45 and 0.40, because both are smooth and hold a water film. Stone dust is chosen between gravel and dirt. Foot values are chosen in the same order as the tyre values, kept above the 0.18 that level walking needs. Drag is what is added to handling's 0.012, so gravel totals 0.030 and grass 0.050 as in its spec. Sand totals 0.15, half of Wong's 0.30, chosen so that a front-wheel-drive sedan can still climb out: with 60% of its weight on driven wheels it can pull 1.1 × 0.45 × 0.6 = 0.30 of its weight against 0.15 of drag. Wet mud totals 0.012 + 0.018 + 0.09 = 0.12 against 1.1 × 0.35 × 0.6 = 0.23, so a car struggles but is never trapped by this item. `loose` says how readily the material rolls out from under a narrow tyre, for `bicycle-riding`.

The combination, with `mix(a, b, t) = a + (b − a)·t`:

```
base  = mix(dry, wet, kind is mud ? s : w)
snowy = mix(base, mix(0.30, 0.38, h), c)
tyre  = clamp(mix(snowy, mix(0.12, 0.08, w), i), 0.05, 1.2)
foot: the same with snow 0.35, slush 0.25, ice 0.10, wet ice 0.05, clamped 0.05–1.2
drag  = kind row·(1 − c) + c·(0.028 + 0.8·clamp(snowDepthM − 0.05, 0, 0.10))
```

Snow 0.30 and ice 0.12 are handling's values. Slush 0.38 is chosen between packed snow and wet asphalt, because tread squeezes it out at town speed. Wet ice 0.08 is chosen because a water film is the worst case. Snow drag is 0.04 in total up to 0.05 m deep, as handling has it, and rises to 0.012 + 0.028 + 0.08 = 0.12 at 0.15 m.

At the extremes on asphalt:

|Condition|Tyre|Foot|
|---|---|---|
|dry|1.00|0.90|
|wetness 1|0.75|0.75|
|0.015 m dry snow|(1.00 + 0.30)/2 = 0.65|(0.90 + 0.35)/2 = 0.625|
|0.05 m dry snow|0.30|0.35|
|0.05 m snow, wetness 1|0.38|0.25|
|ice 1|0.12|0.10|
|ice 1, wetness 1|0.08|0.05|

With wetness 0.5, snow 0.015 m and ice 0.5: base 0.875, cover 0.5, slush 0.25, snow target 0.32, snowy 0.5975, ice target 0.10, tyre (0.5975 + 0.10)/2 = 0.349.

### What the feet do

The controller speeds up to a run (5.8 m/s) in 0.3 s and stops in 0.2 s, both divided by `acceleration`. The response is `r = clamp(foot / 0.5, 0.15, 1)`, sent as `acceleration: r, traction: 1`.

|Foot grip|r|Rest to run|Run to stop|Distance to stop|
|---|---|---|---|---|
|0.50 or more|1|0.30 s|0.20 s|0.58 m|
|0.35, dry snow|0.70|0.43 s|0.29 s|0.83 m|
|0.30, wet mud|0.60|0.50 s|0.33 s|0.97 m|
|0.25, slush|0.50|0.60 s|0.40 s|1.16 m|
|0.10, ice|0.20|1.50 s|1.00 s|2.90 m|
|0.05, wet ice|0.15|2.00 s|1.33 s|3.87 m|

Distance is 5.8 × time / 2. The threshold 0.5 is chosen so that every firm dry surface, and wet asphalt, feels exactly as it does today. The floor of 0.15 is chosen so that input always has some effect.

Running pace is capped at 4.8 m/s on sand and at `5.8 − 1.6·s` on dirt and mud, so 5.0 on a soaked path and 4.2 in deep wet mud. Chosen from the 1.2 times running cost on sand: 5.8/1.2 = 4.83. The cap is an attribute of the contact, so it ends on the first step off the surface. Walking (1.93 m/s) is never capped. This item causes no slip, stumble or fall.

### Footsteps

One footstep is one change of `floor(phase / π)` while grounded above 0.275 m/s, plus one per landing, exactly as `Sound.tick` and `Sound.landing` decide now. The two recorded sets stay as the shoe's own sound, and a synthesised layer built from short grains is added for the ground. Each grain is noise through one band-pass filter with an exponential decay, scattered over the spread. Values are chosen by the character each surface should have.

|Kind|Recording|Low-pass Hz|Recording gain|Layer|Grains|Centre Hz|Q|Decay ms|Spread ms|Layer gain|Loudness|
|---|---|---|---|---|---|---|---|---|---|---|---|
|asphalt|hard|3843|1.0|none|0|–|–|–|–|0|1.0|
|concrete|hard|4300|1.0|none|0|–|–|–|–|0|1.0|
|pavers|hard|4000|1.0|joint tick|1|2200|3|8|20|0.20|1.0|
|gravel|hard|3200|0.6|crunch|14|2600|1.2|18|130|0.90|1.5|
|stoneDust|hard|2600|0.6|scuff|9|3400|1.2|12|110|0.45|1.1|
|dirt|soft|1500|0.8|crumble|4|900|1.5|20|70|0.25|0.8|
|mud|soft|900|0.5|squelch|6|600|2|45|160|0.80|1.0|
|grass|soft|5570|1.0|swish|6|4200|0.8|25|120|0.20|0.7|
|litter|soft|4000|0.8|rustle|10|3600|1.0|16|150|0.50|1.1|
|sand|soft|1100|0.5|shuffle|10|5200|1.2|9|140|0.35|0.5|
|wood|hard|2400|0.7|knock|tones 118 and 236 Hz|–|–|140|0|0.90|1.3|
|steel|hard|5000|0.8|ring|tones 410, 905, 1580 Hz|–|–|320|0|0.35|1.5|
|turf|soft|3000|0.8|swish|4|3000|0.8|20|90|0.15|0.7|
|tile|hard|5678|1.0|none|0|–|–|–|–|0|1.0|
|carpet|hard|1212|0.62|none|0|–|–|–|–|0|0.4|
|bed|hard|3000|0.5|crunch|8|1800|1.2|20|120|0.50|1.2|

- Second tones have 0.3 of the first tone's gain, and third tones 0.15.
- Dirt and mud cross from their dry layer to the squelch by `s`. Dry mud uses the dirt row.
- **Snow** replaces the kind's layer by `c`: recording at 1400 Hz and gain 0.35, 18 grains at 1500 Hz, Q 2.5, decay 22 ms, spread 190 ms, gain 0.75, loudness 1.1. Below −10 °C the centre is 2200 Hz, moving linearly from −2 °C, because cold snow squeaks.
- **Slush** replaces snow by `h`: 8 grains at 1000 Hz, Q 1.2, decay 35 ms, spread 150 ms, gain 0.70, loudness 1.2.
- **Ice** mixes in by `i`: recording at 5200 Hz and gain 0.7, 3 grains at 3800 Hz, Q 3, decay 10 ms, spread 60 ms, gain 0.30, loudness 0.9.
- **Wet** adds, on top of the above except carpet, a splash of 5 grains at 2400 Hz, Q 0.8, decay 30 ms, spread 120 ms, gain `0.5·w·(1 − c)·(1 − i)`.
- Each step draws grain times, ±20% centre frequency, ±15% gain and the recording slot from a generator seeded by session seed and step number. No two neighbouring steps are identical and a replay is.
- Layer gain is multiplied by the recording's own gain, which already grows with running and landing. Landing uses 1.5 times as many grains, rounded up.
- The layer and recording form one cue in the `footsteps` family, on the `effects` bus, at the foot. Reach stays at 32 m.

Loudness multiplies the 6 m walking and 12 m running reach in `src/things/perception`: gravel 9 and 18 m, sand 3 and 6 m, carpet 2.4 and 4.8 m. Conditions mix it the same way as the layers. Wet adds nothing.

### Tyre sound

For the player's vehicle and the four nearest audible traffic cars, which is what `Stage.road` plays now, this item sets the tread part of the existing loop. The motor part is untouched. `v` is ground speed in m/s.

|Kind|Tread gain|Low-pass Hz|Grit grains per metre|Skid sound|
|---|---|---|---|---|
|asphalt|1.0|731|0|squeal 900 Hz|
|concrete|1.15|900|0|squeal 1050 Hz|
|pavers|1.3|650|5|squeal 800 Hz|
|gravel, bed|1.4|520|12|scrape 1800 Hz|
|stoneDust|1.1|600|6|scrape 2200 Hz|
|dirt, litter|0.9|420|2|scrape 700 Hz|
|mud|0.8|300|3|squelch 500 Hz|
|grass, turf|0.6|350|1|tear 1200 Hz|
|sand|0.7|300|1|hiss 2500 Hz|
|wood|1.3|480|7|squeal 600 Hz|
|steel|1.4|1100|0|squeal 1300 Hz|
|tile, carpet|0.8|700|0|squeal 1000 Hz|
|snow|0.7|380|4|hiss 1400 Hz|
|slush|1.1|1500|0|hiss 2000 Hz|
|ice|0.5|600|0|hiss 3200 Hz, gain halved|

The 5 per metre on pavers is a 0.2 m stone, and 7 on wood is a 0.14 m plank, both chosen as common sizes. Grains are capped at 60 per second. Above that the grain gain rises by `min(2.5, √(rate/60))`. Gravel at 14 m/s wants 168 per second, so it plays 60 at 1.67 times the gain. Wetness adds a high-passed hiss above 3 kHz at gain `0.8·w·(1 − c)·min(1, (v/14)²)`. Skid sound gain is `clamp((slip − 1.2)/1.8, 0, 1)`, where slip is the value handling reports. A loop moves to a new row over 0.08 s, chosen as long enough to avoid a click and shorter than a step.

### Dust, grit, splash and spray

One pool of 512 specks and 128 puffs serves the whole game. Specks are small lit quads that fall. Puffs are soft camera-facing quads that spread and slow.

|Throw|From|Shape|Size m|Life s|Per step|Per second per wheel at full|
|---|---|---|---|---|---|---|
|dust|gravel, stoneDust, dirt, sand, dry mud, times d|puff|0.15 growing to 0.8|1.2|1|12, rear wheels only|
|grit|gravel, stoneDust, bed, times loose|speck|0.008–0.020|0.7|4|40|
|sand|sand|speck|0.004–0.010|0.5|6|40|
|clods|dirt and mud, times s|speck|0.010–0.030|0.7|5|30|
|blades|grass, turf, litter|speck|0.010–0.025|0.6|1|15|
|drops|any, times w(1 − c)(1 − i)|speck|0.006–0.015|0.27|6|40|
|mist|same as drops|puff|0.2 growing to 0.9|0.8|0|12, rear wheels only|
|slush|h|speck|0.010–0.035|0.6|6|40|
|powder|c(1 − w)|speck and 1 puff|0.006–0.020|0.6|5|30|

- **Colour** is the ground's own drawn colour at the contact, darkened by 0.6 when wet. Drops and mist take the sky colour at 0.35 opacity. Dust opacity starts at 0.25.
- **Step.** Specks leave behind the foot at 0.6–1.6 m/s when walking and 1.2–3.0 m/s when running, at 25–55° up. At 3.0 m/s and 55° the height is (3.0 × sin 55°)²/19.62 = 0.31 m. Snow powder is released when the foot lifts, which is the next step change, as in the boot clip. Everything else is released on contact.
- **Tyre.** The rate is the full rate times `q = clamp(0.3·clamp((v − 4)/10, 0, 1) + 0.7·clamp((slipSpeed − 1)/6, 0, 1), 0, 1)`, with `slipSpeed` in m/s at the contact. Cruising at 14 m/s without slip gives 0.3, a full slide at 7 m/s of slip or more gives at least 0.7. Direction is the backward velocity of the tyre surface against the ground, at `min(0.35·max(v, slipSpeed), 7)` m/s and 15–45° up. At 7 m/s and 45° the height is (7 × 0.707)²/19.62 = 1.25 m, in keeping with the van clip, whose plume is about as tall as the van.
- **Carry-over.** A tyre that leaves loose ground keeps throwing for 0.2 s, falling linearly to 0, from the rallycross clip.
- **Contact.** Specks end on the support they fall onto, tested once at launch against that contact's plane. They push nothing, wet nothing and are not seen or heard by residents.
- **Pool.** One vehicle on gravel at `q = 1` needs 40 × 0.7 × 4 = 112 specks and 12 × 1.2 × 2 = 29 puffs. Four need 448 and 116, which leaves room for feet. With more than four emitting vehicles on screen each rate is multiplied by 4/n, so none is cut off. A full pool reuses its oldest entry. Player footsteps have 48 specks and 8 puffs reserved.
- **Distance.** A speck is skipped when its projected width is under 0.15 pixels at the current field of view. At 55° and 600 pixels high, a 0.02 m speck crosses that at 0.02 × 600/(2 × tan 27.5° × 0.15) = 77 m. Puffs are never skipped. There is no other reduced version.
- **Weather.** Puffs move with the wind from `wind-field` at 0.6 of its speed.

### Bodies and props

Terrain triangles all use `hard` today. Register `ground-<kind>` materials with `service.material` and let `world.ts` name a triangle's material from the same resolver. The service combines two materials as the square root of the friction product and the lower restitution. Friction / restitution, chosen beside the present `turf` 0.8/0.1 and `hard` 0.6/0.2: asphalt, concrete and pavers 0.7/0.2 (the present `road` is 0.7/0.14); gravel and bed 0.7/0.08; stoneDust and dirt 0.7/0.10; mud 0.8/0.02; grass, turf and litter 0.8/0.10; sand 0.8/0.02; wood 0.5/0.30; steel 0.4/0.35; tile 0.5/0.25; carpet 0.8/0.10; snow 0.35/0.03; ice 0.08/0.25. A thrown ball loses the energy. The ground body never moves. Conditions change these through the same `c` and `i` mixes, refreshed when the triangle page is built or when the weather layer reports a change of more than 0.1.

## States and edge cases

**One step, one timeline.**

1. Phase crosses a multiple of π on a grounded step. The foot, contact, kind and condition are fixed at this instant.
2. In the same frame: `onStep` fires, the sound starts, the reach used by perception is updated, and specks and dust leave.
3. The coating for the new contact is sent to the controller. It affects the next physics step. The controller drops a coating when its part or revision changes, so it is also sent again on every such change and whenever `r` moves by more than 0.02.
4. Next phase change: snow powder leaves the old foot position, and a new step begins at 1.

Releasing the keys between steps gives no extra step. The coating still governs braking. A jump clears coatings at take-off, as `controller.ts` already does. Landing fires one step event with `landing` set and does not also fire a phase step on that frame. A buffered jump consumed on the landing frame still gives the landing one event. Teleport, `snap` and entering a vehicle give none.

**One skid, one timeline.** `slip` rises through 1.2 for 3 samples in a row: `onTyre` fires `skid-start` with the wheel, kind and point. While it stays above 1.0 the sound and throwing follow it each frame. Below 1.0 for 0.1 s: `skid-end`. Leaving the ground ends a skid at once. The gap between 1.2 and 1.0 stops chatter.

**Other cases**

- Mid-air: no kind, no grip, no sound. A wheel off the ground keeps no carry-over.
- **Built-in car.** Rolling drag acts against the wheel's forward motion as `drag × load`, inside the same grip limit. A locked or fully sliding wheel gets none, because its friction is already spent.
- In water deep enough to swim or wade: kind `bed`, wetness 1. Resistance and splash there belong to `wading-and-mud` and `water-spray-and-splash-effects`. Until they ship the step uses the `bed` row plus drops.
- Bridges and decks: the player's `level` picks the deck. Dust and drops from a deck stay on its top.
- Doorways: each foot uses the room it is in. Snow and rain stop where the weather layer says the point is covered.
- Walls and glass do not change what is underfoot. They muffle the step through the audio service and shorten its reach through perception, as today.
- Stairs use the kind of the tread. A kerb face is `concrete`.
- Seated, climbing, lying or carried: no steps and no coating.
- Residents: they use the same resolver for their step sound when `surface-footstep-foley` gives them steps. Today only the player has footsteps.
- Time paused: no events, and particles hold still. Time skipped or travelled: the pool empties.

**Failure and restart**

- Missing contact: `contactAt` returned nothing at the engineering plaza (165.01, −371.31) and at the Warrior Field turf (−625, −479) although the player stands there, and for the first 3 or 4 frames after setting off on the boardwalk. `groundAt` did name the first two, `line-2296` and `area-159`. So ask `groundAt` next, and in motion keep the last contact for up to 0.1 s. Use rule 6 on the point itself, then `ground.surface(x, z)`. That call throws "Missing cover query" when its map page is not loaded. Catch it and return `concrete` with `ready: false`. Never pass an error to a caller.
- Weather not ready or throwing: treat the contact as dry, `ready: false`, and ask again next contact.
- Audio off or not yet unlocked (a browser needs one click, then `walk.sound.enable(true)`, which I confirmed gives a running context in the headless harness): events, grip and particles still run. Nothing is queued to play later.
- Stop: release both audio leases and all loops, clear our coatings, restore `grip` 1.35, empty the pool and dispose its two materials. The original `foot` and `wheels` paths then work as before.
- Restart: raise a generation number. A weather answer, audio load or controller reply from an older generation is dropped.
- A listener that throws is removed and reported once. Others still run.

## Interfaces

**Provided** in `src/things/ground-material-behaviour/`, service ID `ground-material-behaviour`:

- `at(contact | {x, y, z, level?, room?})` returns a frozen `Feel`: `{kind, source, part, revision, ready, wetness, snowDepthM, cover, slush, ice, soft, dust, tyre, foot, drag, loose, response, cap, loudness, soundSet, throws}`. `source` is `forced`, `refined`, `room`, `face`, `row`, `area`, `bridge` or `code`, one for each way a rule can answer.
- `kinds` is the table itself, read-only.
- `onStep(owner, fn)` gives `{actor, foot, point, feel, gait, landing, seed, time}`. `onTyre(owner, fn)` gives `{vehicle, wheel, phase, point, feel, slip, slipSpeed, speed}` for `skid-start` and `skid-end`. `rolling(vehicle)` returns the latest four wheel feels.
- `refine(owner, priority, reader)` lets an item replace the kind, softness or drag at a contact. The reader must return at once.
- `replace(part, owner)` with `part` one of `foot-layer`, `tyre-layer`, `foot-throws`, `tyre-throws`. One holder at a time. A second gets a refusal. Release restores ours from the next contact.

**Used**

|Need|From|If it is missing or refuses|
|---|---|---|
|Contact, part, code, level|`ground-surfaces`: `contactAt`, `groundAt`, `deckAt`, `groundContactChanged`|`ground.surface(x, z)`|
|Condition|`surface-weather-layer`: `sample`, `subscribe`|dry|
|Colour|`material-library` colour of the drawn family|fixed colour per kind|
|Footstep and tyre voices|`audio-system`: `register`, and a new internal hook in `Stage.foot` and `Stage.wheels` that takes a row|present recordings alone|
|Foot response|`player-controller`: `coating`. Its owner list accepts only `ice-and-snow-footing` and `wading-and-mud`, so this item adds its own ID in `requests.ts`|present movement|
|Wheel grip|`physics-and-ragdoll`: `cars.ts` `request().grip` becomes a value per wheel|constant 1.35|
|Reach of a step|`perception/actions.ts` `following()`, whose `sound` entry says only `walk` or `run`. Add `R` with the reach|present 6 and 12 m|
|Wind|`wind-field`|still air|

**Who decides where items overlap**

- `vehicle-handling-physics` decides tyre forces, slip, suspension, the 12-step sampling and the limit of 4 per second on change. This item decides the per-material number and the combination formula above, and so replaces its "Surface grip" table, as that spec says. If handling ships first, its table calls `at(contact).tyre` and `.drag` in place of its own. If this item ships first, the built-in car multiplies 1.35 by `tyre` for each wheel, sampled and limited in the same way, and `useWheels` later takes that over. The two are never both applied.
- `ice-and-snow-footing` decides foot response, slips and falls on ice, snow and slush once it ships. `wading-and-mud` decides them in mud and water. This item then sends no coating for a contact where theirs applies. The controller already takes the lowest grip instead of multiplying.
- `ice-and-black-ice`, `snow-cover-accumulation`, `slush-and-dirty-snow` and `snow-clearing` decide how much ice, snow and slush lies where, through the weather layer.

**What the other items take from here**

- `noise-and-visibility-profile`: `loudness`. `wetland-ground`: `refine`. `hills-and-slopes`: `tyre` and `foot`, and it owns gravity along slopes.
- `unpaved-ground` and `ground-scars`: `onStep`, `onTyre`, `throws` and `soft` for prints, ruts and marks. Their look is theirs. `footprints-and-tracks` and `mud-and-dust` read the same events.
- `surface-footstep-foley`: `replace('foot-layer')`, `soundSet` and `seed`. `vehicle-audio`: `replace('tyre-layer')`. `vehicle-effects` and `water-spray-and-splash-effects`: `replace('tyre-throws')` and `foot-throws`.
- `bicycle-riding`: `tyre`, `drag` and `loose`. `winter-driving-traction`: `tyre`, and it owns winter tyres. `footwear`: multiplies `foot`. `material-impact-sounds` and `sports-equipment-physics`: `kind`.

**Code this replaces.** `floorType(terrain, x, z, room)` in `src/sound.ts` keeps its name, arguments and five return values, because twelve test files call it: `tatham-court`, `old-post-apron`, `porter-forks`, `e3-returns`, `larch-entrance`, `south-campus-garden-joint`, `arts-apron`, `albert-princess`, `bike-cage`, `tatham-lot`, `lazaridis-walk` and `sound`, with `ground-surfaces/ground.test.mjs`, `map.test.mjs` and `thing.ts:130`. It stays as it is and becomes rule 7's outdoor fallback for the special courts it lists. `Stage.foot` keeps its signature for `src/stc-foyer.ts`, `jump-and-landing/thing.ts` and the QA scripts `world-streaming/check.mjs`, `jump-and-landing/landings.mjs`, `high-falls.mjs` and `sound-asset-pipeline/live.mjs`. A call without a feel plays exactly the present sound. The 97 Hz landing tone stays. No saved value or build cache changes. This item saves nothing.

## Coverage

I ran `record(campus)` from `tools/things/ground-surfaces/record.mjs` over the current `public/assets/campus.json`. It gives 11,072 painted parts: 7,570 `line`, 1,055 `area`, 663 `patch`, 1,443 `survey`, 211 `floor` and 130 local ones. Number of source rows by tag and ground code:

|Tag|Rows by code|Kind|
|---|---|---|
|asphalt|3: 404, 4: 10, 5: 2,404, 7: 2|asphalt|
|parking (street plan patches)|5: 354|asphalt|
|concrete, plates|3: 3,096, 5: 1, 7: 8|concrete, asphalt on code 5|
|paving_stones, sett|3: 4, 4: 295, 5: 1|pavers, asphalt on code 5|
|paved|4: 20, 5: 59, 7: 1|by code|
|gravel, pebblestone|2: 25, 3: 6, 5: 3|gravel|
|compacted, fine_gravel|2: 66, 3: 4, 5: 1|stoneDust|
|dirt, ground, unpaved|2: 48, 3: 1|dirt, concrete on code 3|
|grass|1: 23, 5: 21, 7: 6|grass, asphalt on code 5|
|sand|2: 6, 7: 10|sand|
|wood|3: 6, 7: 2|wood|
|metal|4: 2, 5: 3|pavers on 4, steel on 5. Four more are bridges. Two of those join the boardwalk, whose decks already say `wood`|
|artificial_turf|7: 4|turf|
|mud|3: 1, 5: 1|concrete, asphalt|
|garden|2: 3|dirt|
|none|1: 276, 2: 160, 3: 1,031, 4: 88, 5: 699, 6: 81, 7: 43|by code|

By size, tagged walkable and drivable lines hold 151.3 km of asphalt, 90.5 km of concrete, 8.2 km of pavers, 5.4 km of stone dust, 3.1 km of dirt, 2.1 km of gravel, 0.44 km of wood and 0.15 km of steel. Untagged lines are 73.8 km and are settled by code. Twelve sand areas cover 4,744 m². No place in the current map ends up as `mud` when dry or wet, because both tagged rows are finished paving. Mud arises on 3.1 km of soaked dirt, through `s`, and from `wetland-ground`. Its row is still delivered and tested by the forced control. Snow and ice arise from weather anywhere outdoors. A rink or pile will supply the kind.

Vehicles covered: the player's car, the traffic and parked cars the wheel code moves. The motorcycle in `src/cycles.ts` follows a route and takes only sound and throwing. There is no bicycle physics in the game yet, so the bicycle is proved with the test roller below.

## Art direction

The style is that of the ground it comes from: small, sharp, matte flecks and faint dust in the ground's own colour, as in the rallycross clip. No glow, no outline, no comic cloud. A single walking step on dry gravel should be just noticeable from the normal camera. A sliding car should leave a readable trail that is gone 1.2 s after it stops.

- Black ice is never marked. The road looks as the weather layer draws it. ICE pinned at LOT leaves the asphalt looking bare in the current game, as black ice should.
- Budget: 640 quads, 1,280 triangles, 2 draw calls and one 256 × 256 texture with four soft shapes, 0.34 MB with mipmaps. No shadow maps are drawn for particles. They receive light and fog through the normal scene path.
- No new sound files. The layers are synthesised, 0 MB.
- Reference to render beside: the `football ball` at pose F, 0.22 m across, to judge the size of specks and puffs in the same light.

## Milestones

```json
[
 {"title":"Name the material at every contact","goal":"Build the resolver, tag table, fallbacks and the walk.groundFeel test control, so any point on the map reports the right kind and says which rule gave it."},
 {"title":"Grip, drag and condition numbers","goal":"Combine each kind with wetness, snow, slush and ice into one frozen Feel through the service, with the tables, refine and replace hooks tested at their extremes."},
 {"title":"Footsteps that change with the ground","goal":"Add the synthesised ground layer to the recorded steps for every kind and condition, varied by step and starting on the contact frame."},
 {"title":"Feet that slide and steps that carry","goal":"Send foot response and pace caps to the player controller, and scale how far each step is heard, ending the moment the player leaves the surface."},
 {"title":"Tyres and props on every surface","goal":"Give each wheel its own grip and drag, connect to the handling model when present, report skids, add the bicycle roller and give props ground friction."},
 {"title":"Tyre roll and skid sounds","goal":"Change tread tone, grit rattle, wet hiss and skid sound by surface for the player's car and the nearest traffic."},
 {"title":"Dust, grit and splash from feet","goal":"Build the shared particle pool and throw the right material from each step in dry, wet, snowy and slushy states."},
 {"title":"Tyre spray, whole-map sweep and budget","goal":"Throw material from rolling and sliding tyres, prove the distance rule is invisible, resolve every tagged row on the map and meet the frame budget."}
]
```

## Acceptance checks

**Common setup.** Headless Chrome at 960 × 600, pixel ratio 1, `?qa`, time zone America/Toronto, seed 138, with `/conditions` answered by a fixed clock. JUNE is 16 June 2026 12:00 and JANUARY is 15 January 2027 09:00, both sky Clear. `walk.bodyLab.reset` sets the clock to 12:00 on the same date, so checks that use it are lit at noon. A forced clear sky reports 19 °C in January too, so a check that needs cold pins `celsius`. Travel with `walk.go(x, z, yaw, pitch)`, then await `walk.terrain.loadStart(x, z, 200)` and `walk.things.ready`. Positions are metres east and south. Yaw and pitch are radians. PLAYER is the game's own following camera at that pose. WIDE is a fixed camera `[position] → [target]` with a 55° field of view that ignores the player's aim.

|Name|Pose east, south, yaw, pitch|What is there|WIDE camera|
|---|---|---|---|
|LOT|−20, −952, −1.5708, 0.18|asphalt, `area-301`, y 8.00|[14, 34, −900] → [14, 8, −945]|
|GRAVEL|244, −482, 0, 0.18|gravel, `area-176`, y 5.98|[232, 15, −462] → [244, 6, −484]|
|SAND|−706, −525.5, 0.4426, 0.18|sand, `survey-10719`, y 15.24|[−690, 23, −505] → [−707, 15, −528]|
|WOOD|1006.8, 473.7, −1.163, 0.18|boardwalk, `deck-0`, y −4.54|[1000, 4, 448] → [1010, −4.5, 471.5]|
|DIRT|391, 355.9, −1.4, 0.18|dirt path, `line-2433`, y −2.89|[383, −0.4, 360] → [391, −2.2, 355.9]|
|PAVERS|21, −21, 0, 0.18|pavers, `line-1154`, code 4, y 3.59|[32, 13, 0] → [21, 3.6, −21]|
|STEEL|375.8, 379.5, −2.5, 0.18|footbridge tagged metal, `streets[186]`, no part, y −2.55|[388, 4, 372] → [375.8, −2.5, 379.5]|
|F|588.2, 172.3, 0, 0.18|grass pitch, `survey-10502`, y −2.14|[600, 8, 185] → [588, −2, 170]|

Weather is forced with `walk.environmentQA.replacePins('ground-feel', {global: {…}})`: WET `{wetness: 1}`, SNOW `{snowDepthM: 0.05}`, SLUSH both, ICE `{ice: 1}`, WETICE `{ice: 1, wetness: 1}`, and removed with `clearPins('ground-feel')`. Milestone 1 delivers `walk.groundFeel` with `at`, `force({kind})`, `reset(pose, seed)` which freezes the live game, hides residents and traffic and zeroes the step count, `script([{t, forward, right, run, jump}])`, `advance(seconds)` in 1/60 s calls, `trace()`, `view(position, target, fov)`, `dots(points)` which marks each point with the colour of its kind, and `clear()`. Later milestones add the calls named in their checks. Times are measured on `advance` time.

1. Milestone 1, PLAYER view. JUNE. Visit all eight poses in table order and call `at` on the player's contact. Expected kinds: asphalt, gravel, sand, wood, dirt, pavers, steel, grass. Expected `source`: `row, row, area, face, row, row, bridge, code`. The PLAYER picture at each pose shows the player standing on the named ground. GRAVEL shows grey broken paving, and the lanes between the bays are drawn as brown earth, which is accepted here.
2. Milestone 1, WIDE view. JUNE, GRAVEL, WIDE. Call `at` on a grid from east 236 to 252 and south −490 to −474 at 1 m spacing, 17 × 17 = 289 points, and draw a coloured dot at each. All 289 read `gravel`: in the current data 146 of them lie on `area-176` and 143 on `line-1049`, a parking lane also tagged gravel.
3. Milestone 1, edge case. JUNE. `at` at William Tutte Way (−100, −344) returns `asphalt` from `code`, although `streets[3854].surface` is `mud`. At the engineering plaza (165.0124, −371.311, yaw 1.4, pitch 0.16), where `contactAt` gives nothing today, `at` returns `pavers` from `row` (`line-2296`, `paving_stones`). At Warrior Field (−625, −479, yaw 0, pitch 0.18) it returns `turf` from `area-159`. `at` with `x: 99999` returns `concrete` and does not throw. The twelve test files that call `floorType` still pass.
4. Milestone 2, PLAYER view. JUNE, LOT, seven pins in turn: none, WET, `{snowDepthM: 0.015}`, SNOW, SLUSH, ICE, WETICE. Expected `tyre`: 1.00, 0.75, 0.65, 0.30, 0.38, 0.12, 0.08. Expected `foot`: 0.90, 0.75, 0.625, 0.35, 0.25, 0.10, 0.05. All ± 0.001. With `{wetness: 0.5, snowDepthM: 0.015, ice: 0.5}`, `tyre` is 0.349 ± 0.001. The PLAYER picture is saved for each. This item adds nothing to it.
5. Milestone 2, WIDE view. JANUARY, LOT, WIDE, ICE. Call `at` at 100 points, east −20 to 25 and south −965 to −920 at 5 m spacing. All 100 points read `tyre` 0.12 and `kind` asphalt. In the current game 48 of them lie on `area-301` and the rest on the parking lanes drawn across it, such as `line-1027`. The picture shows an open car park with nothing drawn to mark ice.
6. Milestone 2, edge case. Step wetness from 0 to 1 by 0.01 for every kind with `force`. `tyre` and `foot` never change by more than 0.02 between neighbours, `soft` by 0.04 and `dust` by 0.055 (its steepest is 0.01 × 1.5/0.3 = 0.05). Largest expected: mud `tyre` 0.45 × 0.01 × (1.5/0.4) = 0.017 and mud `foot` 0.35 × 0.0375 = 0.013. Snow depth from 0 to 0.05 m by 0.0005 m changes `tyre` by at most 0.70 × 0.0005/0.03 = 0.012. A second `replace('foot-layer')` is refused, and after release our layer returns on the next step.
7. Milestone 3, PLAYER view. JUNE, `reset(WOOD, 138)`, `script([{t: 0, forward: 1}, {t: 3, forward: 0}])`, `advance(4)`. `trace()` holds one step per change of `floor(phase/π)`, all of kind `wood`, each with a sound start in the same frame. Repeat at GRAVEL and F. The recordings are made with `renderWalk(trace)`, which plays the traced steps, recorded sets included, into an offline audio context at 48 kHz. A listener who is told only the three names matches them. Repeating a run with seed 138 gives the same grain times.
8. Milestone 3, WIDE view. JUNE, WIDE at SAND. `reset(SAND, 138)`, walk forward 3 s. The fixed camera shows the player walking on the court beside the net. Every step in the trace has kind `sand` and a position within 0.2 m of the player's track.
9. Milestone 3, edge case. `renderStep({kind, pins, seed: 138, recording: false})` returns 1 s of the layer alone at 48 kHz. Share of energy: wood below 400 Hz at least 0.90, since its tones are 118 and 236 Hz. Gravel from 1,300 to 5,200 Hz at least 0.65 (the filter alone gives 0.72 of white noise). Snow at −2 °C from 750 to 3,000 Hz at least 0.75 (filter 0.85). Asphalt dry is silent. Steps 1 and 2 of one run differ in every grain time. With sound off, as the harness starts (`walk.sound.engine` is absent), a 3 s walk gives the same step trace and queues no sound.
10. Milestone 4, PLAYER view. JANUARY, `reset(LOT, 138)`, `script([{t: 0, forward: 1, run: 1}, {t: 3, forward: 0}])`, `advance(6)`. Dry: reaches 5.8 m/s at 0.30 s and stops 0.20 s and 0.58 m after release. ICE: 1.50 s, then 1.00 s and 2.90 m. WETICE: 0.3/0.15 = 2.00 s, then 1.33 s and 3.87 m. SNOW: 0.43 s, then 0.29 s and 0.83 m. All ± 0.05 s and ± 0.15 m. The player never falls.
11. Milestone 4, WIDE view. JUNE, SAND, WIDE, run forward 2 s. Speed settles at 4.8 ± 0.05 m/s. Then `force({kind: 'concrete'})` during the run: speed is back to 5.8 m/s within 0.3 s, so no slowness is carried off the sand. Walking on sand holds 1.93 m/s.
12. Milestone 4, edge case. JUNE. With `force`, after one running step the `sound.R` handed to `perception.probe` is 12 × 1.5 = 18 m on gravel, 12 × 0.5 = 6 m on sand and 12 × 0.4 = 4.8 m on carpet. Jump on ICE at t 1.0 while running: no coating applies in the air, and one landing step fires on touchdown. A test owner registered as `ice-and-snow-footing` with traction 0.1 wins on ICE, and this item sends nothing for that contact.
13. Milestone 5, PLAYER view. JANUARY, `walk.bodyLab.reset(LOT pose, 138)`, then `place({id: 'sedan', car: 'player', family: 0, position: [4, 0, 0], yaw: −1.5708, speed: 13.89})` and `cars.input(0, 0, true)`, with the built-in car. Dry it stops in 11.6 ± 0.3 m, which I measured in the current game (from east −16.00 to −4.40) and which must not change. SNOW: 13.89²/(2 × 1.35 × 0.30 × 9.81) = 24.3 m. ICE: 13.89²/(2 × 1.35 × 0.12 × 9.81) = 60.7 m, ending near east 44.7. Both ± 6%. If `useWheels` is installed, use handling's own expected values, 9.9, 28.1 and 65.8 m, instead.
14. Milestone 5, WIDE view. JANUARY, LOT, WIDE. The same sedan, ICE, with `cars.input(0, 1, true)`: after 2.0 s its velocity has turned by less than 15° from east. The tyres can change its velocity by at most 1.35 × 0.12 × 9.81 × 2.0 = 3.18 m/s in total, and asin(3.18/13.89) = 13.2° is the largest turn that allows. The picture shows the car still inside the lot. Dry, the same input had turned the path by 21.5° after only 0.8 s in the current game.
15. Milestone 5, edge case. `roller({kind, speed: 6.94, locked: 'rear', seed: 138})` slides a 90 kg wheel pair with a tyre value of 0.8 (chosen from Wong's 0.80–0.90) and all of its weight on the locked wheel. Stopping distance `6.94²/(2 × 9.81 × 0.8 × tyre)`: asphalt 3.07 m in 0.88 s, gravel 4.72 m in 1.36 s, ice 25.6 m in 7.4 s, all ± 3%. Each gives one `skid-start` and one `skid-end`. With wheels on both sides of a forced asphalt and ice line, left and right grip read 1.00 and 0.12 in the same sample. `bodyLab.place({id: 'ball', position: [2, 1.11, 0], mass: 0.43, material: 'rubber', parts: [{id: 'ball', shape: {kind: 'sphere', radius: 0.11}}]})` drops a ball 1 m. Rebound height is restitution² × 1 m with the lower restitution of the pair: 0.09 m on `ground-wood` (0.30 against rubber's 0.80), and under 0.01 m on `ground-sand` (0.02), both ± 0.03 m. The ground does not move.
16. Milestone 6, PLAYER view. JUNE, `bodyLab.reset(LOT pose, 138)`, the player sedan placed as in check 13 at speed 0, then `tyreLayer({kind, speed: 10, slip: 0, seconds: 1})`, which drives this car's tread sound at a fixed speed, for each kind in table order. The tread filter reads the table's low-pass value within 0.08 s of each change, and the grit count over the second at 10 m/s is 50 on pavers and 60 on gravel (120 wanted, capped), ± 3. Save the recording, made with an offline audio context.
17. Milestone 6, WIDE view. JUNE, LOT, WIDE. `bodyLab.reset(LOT pose, 138)`, then `place({id: 't', car: 'traffic', family: 0, position: [25, 0, 20], yaw: 0, speed: 8})`, which drives north across the lot for 3 s, dry and then WET. In the wet run the hiss gain is 0.8 × (8/14)² = 0.26 ± 0.02 and it is 0 in the dry run. The motor's frequency is the same in both.
18. Milestone 6, edge case. Click the page once and await `walk.sound.enable(true)`. ICE at LOT with the sedan braking from 13.89 m/s: the skid sound begins with `skid-start` and ends within 0.1 s of `skid-end`. Take the `road` family away with a test holder: our tread layer stops, and it returns when the holder lets go. Leaving the car during a skid ends every loop within 0.1 s.
19. Milestone 7, PLAYER view. JUNE, `reset(GRAVEL, 138)`, run forward 2 s, pictures at the third step's contact and 0.1, 0.3 and 0.8 s later. Four grit specks and one puff leave behind the planted foot on the contact frame. At 0.8 s that step's specks (life 0.7 s) are gone and its puff is still fading. Repeat WET: 4 grit and 6 drops, no puff, since dustiness is 0, and the drops are gone 0.27 s later.
20. Milestone 7, WIDE view. JANUARY, F, WIDE, SNOW with `celsius: −8`, run forward 2 s. Five powder specks leave as each foot lifts, at the old foot position, and none on contact. They rise less than 0.35 m. A global snow pin whitens the player and the trees too, so judge the specks in the picture by their place against the player's shadow, and count them in the trace.
21. Milestone 7, edge case. JUNE, WOOD, run 2 s dry: no speck or puff at all. WET: 6 drops per step, and none is drawn below the deck at y −4.54 minus 0.02 m. DIRT with WET: 5 × 0.5 = 2.5, so 2 or 3 clods a step by the seeded draw. Stop and restart the item in mid-run: the pool is empty at once, and one step gives one set of specks afterwards.
22. Milestone 8, PLAYER view. JUNE, LOT, `force({kind: 'gravel'})`, the player sedan at 13.89 m/s braking. Grit leaves all four wheels and dust only the rear. `force({kind: 'asphalt'})` at 0.5 s: throwing falls to 0 over 0.2 s, and the last puff is gone 1.2 s after that. The driver's view stays readable.
23. Milestone 8, WIDE view. JUNE, LOT, WIDE, WET, the same car. Drops and mist trail behind the car and rise less than 1.3 m. The same with SLUSH throws slush and no mist.
24. Milestone 8, reduced detail. JUNE, LOT, camera [14, 10, −860] → [14, 8, −945], frozen 0.4 s into check 22 with `force({kind: 'gravel'})`. Capture once with the 0.15 pixel rule and once with every speck drawn. At 85 m, a 0.02 m speck is 0.02 × 600/(2 × tan 27.5° × 85) = 0.14 pixels, so the rule removes all grit and leaves the dust. No colour channel of any pixel may differ by more than 6 of 255.
25. Milestone 8, edge case and map sweep. Run the resolver over every `line`, `area` and `patch` row, at an inside point whose winning part is that row, in Node, with the page for each point loaded. Every row with a tag in the Coverage table gives the kind listed there, and no row gives `undefined`. Rows wholly covered by later paint have no such point and are printed as a list. Print the count per kind and per `source`. Then `emit({vehicles: 6, kind: 'gravel', q: 1, seconds: 2})` runs six four-wheel emitters 6 m apart at LOT, without cars: the pool holds at most 512 specks and 128 puffs, all six throw, each at 4/6 of its rate, and a player step still shows its 4 grit.
26. Milestone 8, performance. On Ralph, before and after the change in one session, at LOT with the player sedan placed as in check 13: 20 groups of 30 calls of `walk.update(1/60)`, median and 95th percentile per call. On this machine, with other jobs running, the current game gave 0.223 ms and 0.653 ms with the sedan at rest, and 0.137 ms and 0.357 ms in the empty lab, on 23 December 2026. This item may add at most 0.25 ms to the median while one car slides on forced gravel, and 0.05 ms with nobody moving. In the PLAYER view at GRAVEL during a run, draw calls rise by at most 2 and triangles by at most 1,280, from 239 calls and 1,730,574 triangles there today. Textures rise by one, and memory does not grow after the first 10 s.

## Out of scope

- How wet, snowy or icy a place is, and how it looks: `surface-weather-layer`, `ice-and-black-ice`, `snow-cover-accumulation`, `slush-and-dirty-snow`, `puddles-and-pooling`, `snow-clearing`.
- Slipping, falling and wading: `ice-and-snow-footing`, `wading-and-mud`.
- Tyre forces, slip, suspension and steering: `vehicle-handling-physics`. Winter tyres and stuck cars: `winter-driving-traction`.
- Riding a bicycle: `bicycle-riding`.
- The look of gravel, dirt and paths, prints and ruts: `unpaved-ground`, `footprints-and-tracks`, `ground-scars`. Dirt that sticks to shoes and cars: `mud-and-dust`.
- Recorded footstep sets, shoes, clothing and residents' steps: `surface-footstep-foley`, `footwear`. Engine sound: `vehicle-audio`. Tyre smoke, skid marks and large plumes: `vehicle-effects`, `water-spray-and-splash-effects`.
- Sounds of things hitting the ground: `material-impact-sounds`.
- Who hears a step and what they do about it: `noise-and-visibility-profile`, `perception`.
