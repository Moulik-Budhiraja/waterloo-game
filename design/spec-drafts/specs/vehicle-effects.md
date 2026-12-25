# Exhaust, spray, tyre smoke and skid marks

## Summary

Vehicles leave traces in the air and on the ground. A car started on a January morning breathes white vapour that thins over a few minutes as the pipe warms. Tyres pull a mist tail off wet roads, throw slush in rooster tails, smoke when they spin and lay black rubber when they slide. Metal dragged over pavement throws sparks, and headlights draw visible beams in fog and falling snow. Rubber marks last months of game time, and tyre tracks stay in snow until more snow, a thaw or a plow removes them. Every effect follows the measured state of the vehicle, the weather and the road.

## References

I opened every page below on 24 December 2026 unless the entry says otherwise. This computer cannot play video, so I timed no footage. Every timing is derived from a source, counted by an earlier curator, or chosen, and each says which.

**Exhaust vapour**
- [Cars.com, "Why Do Car Exhausts Smoke in Cold Weather?", 26 November 2023](https://www.cars.com/articles/why-do-car-exhausts-smoke-in-cold-weather-473956). Take: thin, wispy and white, and normal when it goes away after a few minutes.
- [University of Kentucky physics page on exhaust puffs, undated](https://www.pa.uky.edu/~straley/THE/heat/puff.htm). Take: the cloud appears at the pipe, travels a few feet and disappears. A cold exhaust lets out saturated gas, and once the pipes are hot most of the cloud is gone.
- [University of Eastern Finland, "Car emissions vary during the drive", 13 April 2021](https://www.uef.fi/en/article/car-emissions-vary-during-the-drive). Take: at a cold start, water and unburned fuel condense into visible white smoke.

**Spray**
- [Spray benchmark for lidar, 24 August 2021](https://arxiv.org/abs/2108.10800), read as the [ar5iv page](https://ar5iv.labs.arxiv.org/html/2108.10800). Take: the tail behind a car is about 13.5 m long at 60 km/h and 22 m at 100 km/h. 13.5 / 16.67 = 0.81 s and 22 / 27.78 = 0.79 s, so a spray tail lasts about 0.8 s at any speed.
- [Viner and others, "Development of a prediction model for splash and spray", SURF 2012](https://vtechworks.lib.vt.edu/bitstream/10919/50471/1/SURF2012_0090.pdf). Take: splash is large water pushed aside, spray is fine drops flung off the tread. A car hides about one seventh as much of the view as a three-axle lorry.

**Tyre smoke, marks and tracks**
- [Wikipedia, "Skid mark", edited 18 April 2026](https://en.wikipedia.org/wiki/Skid_mark). Take: marks last months, and dark ones on quiet roads last one to two years. Marks from ABS braking are much fainter.
- [Michael Miranda, PInow, "Tire Marks", 8 January 2018](https://pinow.com/articles/2399/tire-marks-their-role-in-accident-reconstruction-investigations). Take: an acceleration mark starts very dark and gradually disappears.
- [Beauchamp and others, tire mark striations, SAE, April 2016](https://www.jsheld.com/uploads/The-Relationship-Between-Tire-Mark-Striations-and-Tire-Forces.pdf). Take: a yaw mark has fine lines square to the tyre's heading. A locked tyre draws lines along its travel. Below about 2° of slip angle no mark is likely. The tested tyre had 58 shoulder blocks around it.
- [Three.js forum thread on a GTA V style car game, 27 October 2026](https://discourse.threejs.org/t/aaa-gtav-style-car-game/95962). Take: GTA V smoke builds inside the wheel arch, spills out around the tyre and is carried back along the side, and puffs fade where they meet a surface.
- [Tyre mark rework page for GTA V, 9 February 2024](https://www.gta5-mods.com/misc/tire-skids-and-marks-rework-0-1). Take: the stock game wrongly uses a tread pattern for sliding tyres. We use a smear for sliding and a tread print only for rolling.
- [GamingBolt on GTA V details, 15 August 2018](https://gamingbolt.com/15-amazing-details-you-probably-missed-in-gta-5/10). Take: very long burnouts burst the rear tyres. That failure belongs to `tyres-wheels-and-mechanical-damage`.

**Sparks**
- [University of Washington, mechanical ignition sources in vehicle fires](https://depts.washington.edu/vehfire/ignition/mechanical/mechanical.html), undated. Take: steel dragged over concrete at 10 mph, 4.5 m/s, gave sparks hot enough to light petrol. Asphalt gives fewer than concrete.

**Beams**
- [Sun and others, "A Practical Analytic Single Scattering Model", SIGGRAPH 2005](https://cave.cs.columbia.edu/old/publications/pdfs/Sun_TOG05.pdf). Take: light scattered once towards the eye in even fog has a closed form, so no ray marching is needed.
- Koschmieder's rule, scattering β = 3.912 / visibility. I read this only as a search extract of [this thesis](https://core.ac.uk/download/226119304.pdf).

**Frame counts by earlier curators of this game,** taken from their specs. I did not open the clips.
- [GTA drift clip](https://tenor.com/view/grand-theft-auto-drift-gta-car-drive-gif-17582486), counted for `vehicle-handling-physics` at 0.06 s a frame: rotation starts at frames 12 to 14 and peaks at 22 to 24.
- [GTA V rallycross clip](https://tenor.com/view/rallycross-sarx-psykomatik-gta5-rallyx-gif-25746593), counted for `ground-material-behaviour`: wheel dust stops within 0.2 s of leaving sand. Our emission follows the wheel's contact with no longer delay.

**In the project.** I traced this spec through the code and did not run the game.
- **Built today** in `src/things`: `physics-and-ragdoll`, `environment-state`, `weather-system`, `surface-weather-layer`, `wind-field`, `game-clock`, `save-state`, `night-light-rendering` and `performance-budget`.
- **Specified but not built:** `vehicle-framework`, `vehicle-handling-physics`, `ground-material-behaviour`, `vehicle-lights`, `wheels-and-tyres`, `traffic-calming` and `snow-clearing-fleet`. `walk.handling` therefore does not exist yet.
- **On the wishlist with no spec:** `footprints-and-tracks`, `vehicle-headlight-lighting`, `tyres-wheels-and-mechanical-damage`, `winter-vehicle-routines`, `steam-and-breath`, `water-spray-and-splash-effects`, `vehicle-audio`, `vehicle-fire` and `photosensitivity-safeguards`. Anything said about them below is a hook, not a service that exists.

The game has no vehicle exhaust, spray, smoke, sparks, marks or tracks today. `src/vapour.ts` draws only the campus plant's plume. `Beams` in `src/streets-beams.ts` lights only the road, and hands its lamps to `night-light-rendering` while that feature runs.

## Player experience

**Good.** You unlock your car on a January morning and turn the key. A thick white puff rolls out by the right rear corner, drifts a metre or so and dissolves. Puffs differ and all lean with the wind. Two minutes later they are thin. Some passing cars still trail thick vapour because they have just set out, and electric cars trail none.

On a wet evening each car pulls a low grey tail behind it. It grows with speed, and it collapses in under a second when the car brakes. After a snowfall, the busy road has two dark lines in each lane while the side street is still white, and your own tracks show exactly where you turned round. When you hold the brake and the throttle in the coupe, smoke fills the rear arches before it spills out. The two black patches are there the next day.

**Bad.**
- Vapour in July, or from an electric car, or from a parked car that is off.
- Puffs that switch on or off, show square edges, cut a hard line into the road, or all look the same.
- Smoke that starts the instant a tyre slips, or tyre smoke on snow.
- Marks that float, flicker, end in beads where two pieces join, show tread while sliding, glow at night, or vanish while you look at them.
- Black marks drawn on top of snow.
- Beams that look like solid cones, appear on a clear night, or shine through a wall.
- A mist tail that hides the road from the chase camera. The player must always be able to drive.

## Behaviour and numbers

All lengths are metres and all rates are per second of game time. Vehicle axes are those of the present car matrix and of `vehicle-framework`: +X right, +Y up, −Z forward. `clamp01` limits a value to 0–1, and `ease(x)` is `clamp01(x)² · (3 − 2·clamp01(x))`.

Read the ground's state with `surface-weather-layer`'s `sample({x, y, z, normal, level, part})` at the wheel's contact point: `w` is wetness, `i` is ice, `c = clamp01(snowDepthM / 0.03)` and slush is `h = c·w`. These are the same definitions as `ground-material-behaviour`. `sample` returns null where no ground face is loaded. Sample each wheel at most ten times a second and keep the last value between samples.

In today's weather, melting snow gives no wetness. `w` rises only in drizzle, rain and freezing rain, so natural slush appears only when rain falls on snow that is still there. `slush-and-dirty-snow` may change that through the same sample.

**Time.** Puffs, sparks, tyre heat and warmth advance by the `dt` the feature host passes to `update`. In normal play the game clock also advances one second per second. When `game-clock` sends a receipt whose `reason` is not `tick`, such as sleep, add `reached − old` to cooling, mark age, track filling and lane wear, and remove puffs and sparks. A mark stores `GameClock.now().dayKey`. A pinned clock does not step, and the snow layer neither gains nor melts snow while it is pinned.

### Exhaust vapour

**Pipe warmth** `W` runs from 0 cold to 1 hot. While the engine runs, `dW/dt = (1 − W)/180` at idle and `(1 − W)/90` above 5 m/s. Off, `dW/dt = −W/2400`. The 180 s is chosen so `W` reaches 0.81 after 5 minutes, which fits "a few minutes" in the Cars.com article. The 40 minute cooling time is chosen so a car left for a 50 minute class keeps 0.29 of its warmth and a car left overnight starts cold.

**The gas** leaves at `Te = 35 + 115·W` °C with vapour pressure `ee = 5.61 + 6.39·W` kPa. The cold values are saturated air at 35 °C, as the Kentucky page describes. The hot values are 150 °C and 12 kPa, chosen near the 12 to 14% water that petrol makes when it burns.

**The mix.** Saturation pressure is `es(T) = 0.6112·exp(17.62·T/(243.12 + T))` kPa. Air at `Ta` with humidity `rh` holds `ea = rh/100·es(Ta)`. For exhaust diluted `d` times, the mix has temperature `Ta + (Te − Ta)/d` and pressure `ea + (ee − ea)/d`. The excess is that pressure minus `es` of that temperature. Test 401 values of `d` spaced evenly in logarithm from 1 to 1000. `D` is the largest `d` with positive excess and `X` is the largest excess. If none is positive there is no vapour. Compute this only when the air changes, for `W` = 0, 0.25, 0.5, 0.75 and 1, and interpolate between them.

**The puffs.** Flow is `Q = 0.005·(rpm/800)·(0.35 + 0.65·throttle)/0.35` m³/s, chosen as a two-litre engine's throttled idle. Cap it at 0.05. Without a reported rpm use `1300 − 500·W`, a cold fast idle that settles, and throttle 0. Emit 8 puffs a second, each with first radius `r0 = (3Q/(32π))^(1/3)`, so more throttle gives bigger puffs and not more of them. Radius grows at 0.16 m/s, chosen so the travel matches the "few feet" of the Kentucky page. A puff ends when its volume has grown `D` times: `life = r0·(D^(1/3) − 1)/0.16`, at most 3.5 s. Skip any puff that would live under 0.15 s. First opacity is `min(0.85, 0.5·X)`, falling as `(1 − age/life)²`.

The results, computed from these formulas at idle:

|Air|`W`|`D`|Life s|End radius m|Opacity|
|---|---:|---:|---:|---:|---:|
|−20 °C, 75%|0|155|1.70|0.33|0.85|
|−11.4 °C, 84%|0|106|1.45|0.30|0.79|
|−11.4 °C, 84%|1|201|1.61|0.31|0.28|
|0 °C, 80%|0|29|0.80|0.19|0.54|
|−11.4 °C, 84%|0.5|155|1.59|0.31|0.38|
|0 °C, 80%|0.5|31|0.78|0.18|0.08|
|3 °C, 93%|0|59|1.13|0.24|0.49|
|8 °C, 75%|0|10|0.45|0.13|0.34|
|8 °C, 75%|1|0|0|0|0|
|19 °C, 69%|0|2|0.10, skipped|none|none|

The −11.4 °C rows are 15 January 2027 at 08:00 from `curve()` in `src/things/temperature-and-comfort/curve.ts`, which I ran in Node: −11.36 °C and 84.0%. At freezing, vapour falls from 0.54 to 0.08 in 180·ln 2 = 125 s. Skip any puff below 0.03 opacity.

**Motion.** A puff leaves backwards at 2.5 m/s relative to the vehicle, tilted 10° down, and loses that speed with a 0.6 s time constant. It then moves with the wind from `wind-field` and rises at 0.25 m/s. At idle in still air a 1.45 s puff travels 2.5·0.6·(1 − e^(−1.45/0.6)) = 1.37 m. Above 8 m/s of road speed, multiply opacity by `1 − 0.7·ease((v − 8)/12)`, because the wake mixes the gas faster. This is chosen.

**Start.** `vehicle-framework` names five engine states: off, starting, running, stalled and disabled. On the change to `running`, emit one burst of 10 puffs over 0.5 s with radius ×1.3 at the same opacity. Chosen as the visible first cough. A restart with `W` above 0.5 has no burst. Every state other than `running` stops emission at once, and puffs already out finish their lives.

**Outlets** in the vehicle frame, until a vehicle's own model gives an `exhaust` part: sedan (0.52, 0.30, 2.36), SUV (0.58, 0.36, 2.40), hatch (0.48, 0.29, 2.13), coupe two at (±0.50, 0.30, 2.30), each with half the flow. They sit inside the built-in body half lengths of 2.368, 2.412, 2.145 and 2.313 m in `road-contact.ts`. Any other combustion row uses one at 0.6 of its half width to the right, 0.30 up and 0.02 inside its rear end, chosen.

**Electric.** A vehicle with an electric power unit, or the `ev` row, has no outlet. For built-in cars use `handling(car).electric` from `road-contact.ts` and keep the answer, because the call builds a new object each time. It hashes the coat colour and parking key. A traffic driver has no parking key, so the answer depends on colour alone: 3 of the 21 traffic colours are electric, `0x797e83`, `0x0c1420` and `0xf9f9f7`, or 14% of new cars.

### Spray from wet roads

The mist tail needs wetness, no snow and speed: `m = w·(1 − c)·(1 − i)·ease((v − 8)/14)`. Emit `40·m` puffs a second, half from each rear tyre. The 8 m/s start and 22 m/s full point are chosen so city streets show a modest tail and Columbia Street a strong one: `m` is 0.38 at 50 km/h, 0.68 at 60 and 1 at 80.

A puff lives 0.8 s from the spray paper. It starts at 0.25 m radius at the back of the tyre, ends at 0.95 m and has first opacity 0.22, falling as `1 − age/life`. It keeps 15% of the car's velocity at birth and loses it with a 0.3 s time constant, so it hangs in place while the car leaves. The tail is `0.8·v` less a carry of `0.15·v·0.3·(1 − e^(−0.8/0.3))`, which is `0.758·v`: 10.5 m at 50 km/h, 12.6 m at 60 and 21.1 m at 100. The paper measured 13.5 m and 22 m for the last two. For the `bus` and `boxtruck` rows, emit 3.5 times as many puffs at 1.41 times the radius. That covers 7 times the area, the ratio in the SURF paper.

Drops thrown by each tyre are short streaks. Emit `60·m` a second for each driven or rolling tyre. A drop leaves at `f·Rω`, backwards and up at a seeded 8–35°, in the vehicle's frame, with `f` 0.55 and the upward part capped at 6.5 m/s. It then falls at 9.81 m/s² and dies on the ground. At 50 km/h the highest drop rises (0.55·13.9·sin 35°)²/19.62 = 0.98 m.

### Slush and powder

- **Slush.** Each tyre throws `90·h·ease((v − 3)/10)` clots a second. A clot is a grey-brown lump 0.02 to 0.06 m wide.
- **Rooster tail.** When a driven tyre's `slip` is 1.2 or more, which the handling spec calls skidding, throw `160·h` clots a second and use `f` 0.9, because a spinning tread flings the load off whole. A spinning wheel at 10 m/s throws up to (0.9·10·sin 35°)²/19.62 = 1.36 m, above a sedan's boot lid. At the 6.5 m/s cap it reaches 2.15 m.
- **Dry powder.** For `c·(1 − w)`, emit `30·c·(1 − w)·ease((v − 5)/12)` white puffs a second from the rear tyres, life 1.4 s, radius 0.2 to 1.1 m, first opacity 0.30. Chosen.

### Tyre smoke

Smoke follows heat in the tread. For each tyre, friction power is `P = 0.9·load·slipSpeed·k·(1 − w)·(1 − c)·(1 − i)`. `slipSpeed` is the speed between tread and road, and `k = clamp01((slip − 1)/0.5)`. At or below the grip peak the wheel still turns and spreads its heat around the whole tread, so `k` is 0. Heat obeys `dE/dt = P − E/1.5`. Smoke strength is `q = clamp01((E − 12 kJ)/24 kJ)`. These constants are chosen to give a short, believable delay in the worked cases below.

`vehicle-handling-physics` reports no slip speed. Derive it from each wheel in its `read(handle)` and the body velocity from `service.read(handle)`. Along the wheel it is `omega·R` less the forward speed at the contact. Across the wheel it is the sideways speed there. Use the length of the two together.

- **Coupe burnout.** The `coupe` row is 1,770 kg with 46% on the rear, so each rear tyre carries 1,770·9.81·0.46/2 = 3,994 N. The burnout rule holds the tread at 36 km/h, so `P` is 0.9·3,994·10 = 35.9 kW and `E` heads for 53.9 kJ. `q` leaves 0 at −1.5·ln(1 − 12/53.9) = 0.38 s and reaches 1 at 1.65 s. After 3 s `E` is 46.6 kJ, and it falls below 12 kJ 2.04 s after the slip ends.
- **Handbrake slide at 60 km/h.** The sedan's rear tyres carry 2,560 N each at rest and about 2,140 N while they drag, because load moves forwards. `P` starts at 32 kW, and smoke starts 0.45 s after they lock.
- **ABS stop.** The model holds `slip` at 1, so `k` is 0 and an ABS stop never smokes at any speed.
- **Wet or snowy road.** `P` is 0 when `w`, `c` or `i` is 1. No smoke.

Emit `24·q` puffs a second for each tyre by adding `24·q·dt` to a counter and sending a puff at each whole number, life 2.2 s, radius 0.18 to 1.6 m, first opacity `0.55·q`. For the first 0.25 s a puff turns with the wheel inside the arch at 0.4 m radius. It then leaves backwards along the car's side at 25% of `slipSpeed`, slows with a 0.5 s constant, joins the wind and rises at 0.5 m/s. Its colour is linear (0.80, 0.81, 0.83).

### Skid marks

A tyre lays rubber on a paved surface when its load is above 200 N and its `slip` is above 0.9, where 1 is the grip peak. Darkness is

`d = 0.75·clamp01((slip − 0.9)/0.9)·min(1, load/2500)·(1 − 0.8·w)·(1 − c)·(1 − i)`.

ABS braking holds slip at 1 and gives 0.083 under a front tyre carrying 2,500 N or more. A locked or spinning tyre with slip 1.8 or more gives 0.75. A 2° slip angle is far below the peak, so ordinary corners leave nothing, which fits the SAE paper.

- **Width** is `tyre·|cos β| + 0.16·|sin β|`, with `tyre` from the wheel row, or 0.205 m, and β the slip angle. The 0.16 m is the patch length, chosen.
- **Pieces.** Add a point every 0.25 m of patch travel. Join two pieces when the middle point lies within 1 cm of the straight line, up to 2 m long. Neighbouring pieces share the same two corner points, so no gap or bead can form.
- **Pattern.** Sliding uses a smear. Its lines run square to the tyre's heading when the wheel turns and along the travel when it is locked. Line spacing is 2.136 / 58 = 0.037 m, one per shoulder block. Fade the lines out beyond 8 m, where they are smaller than a pixel. A tread print never appears on dry pavement.
- **Limit.** A 0.5 m grid stores how dark each cell is. A new piece adds only enough to reach 0.75, so ten circles in one spot are black rubber and not a hole.
- **Under snow.** Draw rubber at `darkness·(1 − S)`, with `S = clamp01(snowDepthM/0.05)` sampled at the piece. Refresh `S` once a second for pieces within 180 m. At 0.05 m the mark is hidden, and it returns when the snow goes.
- **Ends.** Darkness ramps over the first 0.15 m and the last 0.3 m. The start of an acceleration mark ramps in 0.05 m, because it starts very dark.

**Age.** Visible darkness is `d·2^(−days/30)` where a traffic lane covers the mark and `d·2^(−days/60)` elsewhere, in game-clock days. A 0.75 mark drops below 0.03, where it is removed, after 30·log₂ 25 = 139 days in a lane and 279 days in a parking lot. An ABS mark of 0.083 in a lane lasts 44 days.

### Tyre tracks in snow

**Single tracks.** A tyre rolling on snow leaves a strip when snow is at least 0.005 m deep. The player's vehicle always does this. Another vehicle does it when its centre is more than 0.5 m from its traffic lane. Live `Traffic` drivers normally stay on their lanes, so today this means a car pushed off its lane. Draw the rear pair, and the front pair only when it is more than 0.10 m to the side of the rear one. Straight pieces are up to 2 m, and curved ones follow the 1 cm rule.

The track multiplies the brightness of the ground by `1 − S·K·(1 − t)`. `S = clamp01(snowDepthM/0.05)` is the snow weight that `swWeights` in the layer's `shader.ts` draws. `K` is the track's strength, starting at 1. `t` rises evenly from 0.35 at 0.02 m or less, where the asphalt shows through, to 0.72 at 0.05 m or more, where the snow is only packed. The outer 15% of each side is 8% brighter, as a ridge. A rolling tyre prints tread and a sliding tyre smears.

**Filling.** The layer's depth cannot say how much snow fell on a track, because it stops rising at 0.05 m while snow still falls. Keep our own running total: while `precipitation` is `snow`, add `fall = min(1, 0.14 + snow)/12000` m/s, where `snow` is the 0 to 1 strength in `environment-state`. The 1/12,000 m/s is the layer's own deposit rate, 0.05 m in 600 s, and scaling it by strength is chosen. "Full snowfall" below means 3.68 mm/h of water or more, where the first term reaches 1. `K` falls by the snow added since the track was made, divided by 0.03 m. A track is therefore gone after 0.03·12,000 = 360 s of full snowfall. When the layer melts, 0.05 m in 1,800 s above 0 °C, `S` falls and the track goes with the snow. Remove a track when `S·K` stays below 0.03 for 10 s.

**Worn lanes.** Each traffic lane holds one wear value `R`, and draws two strips 0.35 m wide at ±0.745 m from its centre, half the sedan's track, in pieces up to 4 m long, or 5 m on phones.

`dR/dt = (1 − R)·p/6 − R·fall/0.03`

`p` is vehicles a second, `lane.line.speed · demand / lane.volume`, from the numbers `Traffic` places cars with. `demand` is `trafficDemand(hour, dayOfWeek)`, with its third argument true for lanes where `lane.campus` is true, and it differs on Saturday and Sunday. This is an estimate: arrivals also have a random spread. `fall` is the deposit defined above. Six passes to wear 63% of a lane is chosen. The equation has an exact solution for constant inputs, so solve it per hour of game time and not per frame. Worked values for a weekday:

|Lane|Time|Cars an hour|63% worn after|Steady value in full snowfall|
|---|---|---:|---:|---:|
|Columbia, 14 m/s|noon|377|57 s|0.86|
|Columbia|03:00|9|38 min|0.14|
|Hickory, 8.6 m/s|noon|132|164 s|0.69|
|Hickory|03:00|3.3|109 min|0.05|

The strips use the same brightness rule with `R` for `K`. Where two lanes overlap at a crossing, the lane later in the list leaves out any piece whose middle is within 0.35 m of an earlier lane's strip, so nothing is darkened twice. On loading a save, start `R` at its steady value for the hour. A closed lane has `p` 0.

### Sparks

Listen to `slide` events with `ctx.physics.bodies.on('slide', fn)`. An event has two bodies in no fixed order, their materials and parts, one point, a normal and `slip` in m/s. Use an event when exactly one body has owner `cars` and the other body's material is `road`, `hard` or, once `ground-material-behaviour` renames them, any `ground-` material for a paved kind. Terrain names its grass and soil triangles `turf`, and walls are `wall`, so neither sparks.

One roof touches several ground triangles at once, and each sends its own event in every 1/120 s step. Group the events by vehicle and step, and use the largest `slip` and its point. Sparks need a sliding speed of 4.5 m/s or more, from the Washington tests. The rate for one vehicle is `20·(slip − 4.5)` a second, at most 180, multiplied by 0.6 on `road`, which is asphalt, and by `(1 − 0.7·w)·(1 − c)`. An `impact` event on a car with a `slip` above 4.5 m/s adds one burst of 12, at most one burst for each vehicle in 0.2 s.

Tyres never send `slide`, because they are swept probes and not bodies. People and props have other owners. Today a whole car is one box part named `chassis`, so a plastic bumper cannot be told from steel and every scrape of the box counts as metal. When `vehicle-framework` gives real parts, leave out the parts it marks as plastic, rubber or glass.

A spark leaves at 40% of the slide speed, plus a seeded 1 to 3 m/s within 35° of the slide direction and 5° to 40° up. It falls at 9.81 m/s², bounces once at 30%, and lives 0.35 to 0.70 s, the values in `utility-cabinets-and-pedestals`. It is a line as long as it moves in 1/60 s, at most 0.25 m, and 0.004 m wide with a minimum of one pixel. Colour goes from linear (1, 0.62, 0.22) at 6 times white to (0.9, 0.2, 0.03) at half. Sparks do not light the scene, chosen for cost.

### Headlight beams

Beams are light scattered by the air. `β = 3.912 / max(20, visibilityM)`, because `visibilityM` may be 0. Draw beams only when a lamp is on and visibility is 4,500 m or less. In `weather-system` that covers fog, flurries, snow, blowing snow, freezing rain, rain and thunderstorms, but not drizzle at 8,000 m or haze at 5,000 m. Multiply `L` by `clamp01((4,500 − visibilityM)/500)`, chosen, so beams fade in as rain arrives. For the eye's ray, with `h` its closest distance to the lamp and `a` and `b` the signed distances from that closest point to where the ray enters and leaves the cone:

`L = I · β/(4π) · (atan(b/h) − atan(a/h))/h · exp(−β·(eye distance + lamp distance))`

`I` is the lamp's candela in that direction and the two distances are taken at the middle of the crossing. Limit `h` to 0.05 m or more, so the lamp itself never gives infinity. Scatter is equal in all directions.

Seen from the side, 5 m ahead of an 800 cd low beam with an 8° half angle, before fading with distance:

|Weather|Visibility m|β per m|`L` cd/m²|
|---|---:|---:|---:|
|Fog|150|0.0261|0.0927|
|Blowing snow|350|0.0112|0.0397|
|Snow|1,200|0.0033|0.0116|
|Rain|4,000|0.0010|0.0035|

Asphalt lit by the same lamp 10 m ahead is near 0.014 cd/m². Divide candela by 20 to get scene brightness, as `src/things/night-light-rendering/field.ts` does, so road and air always agree.

Read the lamps from the built `night-light-rendering` service with `query(bounds, 'waterloo')`. Take the sources whose `face` is `head` and whose `id` starts with `road/`. Each gives `position`, `axis`, `inner` 8° and `outer` 18° half angles, `effectiveCandela` up to 800 and `rangeM` 21. When `vehicle-lights` ships and feeds the same service, nothing here changes. That service dims these lamps by day to 16% and never turns them off, so daylight hides their beams. End each beam at its range, at the ground plane, or at the first solid thing along the lamp's axis, found with one physics `ray` for each lamp four times a second. In falling snow, multiply `L` by slow noise with 0.6 m cells moving down at 1.1 m/s, between 0.8 and 1.2.

### Lighting of puffs

A puff is lit by the sun and sky values the scene already has, plus its two strongest lamps within 12 m, found at the puff's emitter ten times a second with the same `query` and that service's `attenuation`, without a sight test. If the service is missing, use the sun and sky alone. Scene fog applies to every puff. A puff never shines by itself.

## States and edge cases

- **Vehicle appears.** Player starts read `W` from the saved cool-down. A new object in `Traffic.cars` starts at `W` 1. From 06:00 to 10:00 when it is 5 °C or colder, one in four new traffic cars starts at a seeded `W` between 0 and 0.6. Chosen. Keep traffic warmth in a WeakMap on the driver object. Drivers in areas that are not loaded emit nothing.
- **Vehicle leaves or is destroyed.** Emission ends that frame. Puffs in the air finish. Marks stay.
- **Teleport, tow, respawn or load.** If a wheel moves more than 5 m in one step, end its ribbon and start a new one. Never draw a line between two places.
- **In the air.** An unloaded wheel lays no mark, spray or smoke. Exhaust continues.
- **Overturned.** `held` or `overturned` wheels make no mark. The roof can spark.
- **Fire, rim and engine smoke.** Other items own these. If a tyre is flat to the rim, stop its smoke and marks and let `tyres-wheels-and-mechanical-damage` draw its own.
- **Tunnels, bridges and garages.** Marks keep the level of the ground they were made on. Wetness and snow come from the sample at that level, so a covered garage has dry floors in a storm.
- **Inside a building or the lift.** Do not draw outdoor puffs or beams. State keeps advancing.
- **Pause.** The host stops calling `update` while the game is paused, frozen, hidden or in fast travel, so no effect moves. Hide puffs, sparks and beams while a flight is on screen, and remove them on arrival. Sleep and other skips follow the Time rule and solve `R` hour by hour.
- **Pools full.** New puffs replace the oldest puff of the farthest vehicle. The player's vehicle is served first. If the mark ring is full, remove the faintest piece outside the view, or the oldest outside the view if all are equal. If everything is in view, stop adding for other vehicles.
- **Chase camera inside a puff.** Fade a puff from full to nothing between 1.5 m and 0.4 m from the camera. Cap the total opacity of this item's puffs on the centre third of the screen at 0.5 by scaling new ones down. The player can always see the road.
- **Hard edges.** `Lens.scenePass` draws the scene into the target that owns the depth texture, so a shader in the scene cannot read that depth. Fade each puff's lower part over 0.25 m above the ground height at its birth, and make puffs at an arch start behind the tyre.
- **Reduced motion.** When `matchMedia('(prefers-reduced-motion: reduce)')` matches, halve the spark rate, remove the start burst and hold beam noise still. Marks and vapour stay. Sparks never blink in step: births are spread evenly with a seed. `photosensitivity-safeguards` may later switch sparks off.
- **Missing data.** If `sample` returns null, use dry pavement for marks and emit no spray. `Ground.at` throws "Missing height query" outside loaded map pages, so catch that and leave the piece undrawn until its page loads. If temperature is missing, emit no vapour. Never guess winter.
- **Bad numbers.** Reject any speed, slip, load or rate that is not finite, and count it. One bad vehicle must not stop the rest.
- **Late results.** An outlet or lamp row that arrives after its vehicle is retired is dropped by comparing the handle's generation.
- **Failure and restart.** An error thrown by any feature's `setup` stops every feature, and the map never opens. So catch a failed texture, a bad save and lost graphics inside this item, report each once, and run without the affected part. An error thrown in `update` makes the host release this item and those that require it, while the game goes on. On teardown remove the five meshes, both textures and all subscriptions, and give `tyre-throws` back. After a restart, rebuild marks from the save. Puffs do not return. After the graphics context is lost and restored, upload both sheets and all pools again.

**Save.** Use the host's `version`, `accepts` and `save` with version 1. Keep the newest 4,096 rubber pieces and 2,048 single snow tracks, the warmth of up to 32 vehicles the player has driven, and the snow total. Save warmth by parking key with its clock instant. Never save a key that starts with `driver/`, because those numbers are reused. A piece is 16 bytes: x and z in centimetres 3 each, y in centimetres 2, heading 2, length 1, width 1, darkness 1, day 2, and 1 for kind, level and whether it joins the previous piece. Joined pieces rebuild their shared corners. That is (4,096 + 2,048) × 16 = 98,304 bytes, or 131,072 characters as text. Check lengths and ranges, and drop a bad piece, not the whole save. Call `ctx.checkpoint()` at most every 10 s while marks are being made. The host also saves when the page closes. Nobody has timed a save of this size, so the builder measures it in Milestone 5.

## Interfaces

**This item gives**, as service `vehicle-effects`:
- `warmth(handle)` returns `W`. A handle is the one from `Cars.handle(car)`. `vapour(air, W)` returns `D`, `X`, life and opacity. `steam-and-breath` must use `vapour` for its own car-related steam, and may call it with its own gas values for breath.
- `outlet(handle)` returns world position and direction for exhaust sound.
- `idle(handle, options)` runs exhaust for a parked car with a warm engine. `winter-vehicle-routines` decides which parked cars idle. Until it ships no empty parked car idles.
- `marks(bounds)` returns pieces with kind, age and darkness. `clear(bounds, kind)` removes them. `snow-clearing-fleet` calls it behind the blade, and road repair calls it for new asphalt.
- `wear(lane)` returns `R`. `contribute(handle, throws)` lets a plow feed slush into the same pools.
- `replace(part, owner)`, with `part` one of `beams`, `snow-tracks`, `lane-wear`, `spray` or `sparks`. It returns a release function, or null if somebody else holds the part, and throws for any other name. Release brings ours back at the next frame.
- `subscribe(owner, fn)` sends `smoke-start`, `smoke-end`, `scrape-start` and `scrape-end` for sound, after the update that caused them. A listener that throws is reported and the rest still run.

**Who decides**

|Overlap|Decision|
|---|---|
|`ground-material-behaviour`, small tyre throws|It decides what each ground throws. This item takes its `tyre-throws` part and draws all nine kinds from one set of pools. Its rates apply to dust, grit, sand, clods and blades. The rates here apply to drops, mist, slush and powder. Nothing is drawn twice. If this item stops, it draws its own again.|
|`vehicle-handling-physics`|It decides slip, load, lock and wheel speed. This item never changes grip. Its `slip` value is the only trigger for marks.|
|`footprints-and-tracks`|It will press real relief into snow and mud. When it takes `snow-tracks`, it reads our pieces and we stop drawing them. Tracks in mud, sand and grass are always its work.|
|`surface-weather-layer`|It decides depth and wetness. Marks never change them.|
|`water-spray-and-splash-effects`|It owns the sheet of water from a puddle and people getting wet. This item owns the mist from a wet film.|
|`vehicle-headlight-lighting`|It takes `beams` when it ships, and owns glare, lit flakes and beam shadows.|
|`vehicle-lights`|It decides which lamps are on and how strong they are.|
|`tyres-wheels-and-mechanical-damage`, `vehicle-fire`|Rim sparks, steam from a radiator, engine smoke and fire.|
|`traffic-calming`|It will send `bottomed` with `hard`. This item draws one burst of 12 sparks if speed is 4.5 m/s or more.|
|`vehicle-audio`|All sound.|

**What it requires.** List `physics-and-ragdoll`, `environment-state`, `surface-weather-layer`, `wind-field`, `game-clock`, `save-state`, `night-light-rendering` and `performance-budget` in `requires`. The host then runs this item after the solver, and `ctx.get` works only for listed names. A listed name that is not installed stops the whole game from starting. So add `vehicle-framework`, `vehicle-handling-physics` and `ground-material-behaviour` to the list only in a build that contains them.

- Air: `environment-state.at(point)` for `celsius`, `humidityPct`, `visibilityM`, `precipitation`, `rateMmH` and `snow`. `weather-system` feeds it.
- Wind: `wind-field.sample(point).wind`, `[east, south]` in m/s, the direction the air moves.
- Cars: `ctx.city.drive.car` and `.moving`, and `navigationTraffic.get(ctx.people).cars` from `src/things/navigation/thing.ts`.
- Bodies and wheels: `ctx.physics.bodies.cars.handle(car)` and `.wheels(car)`, and `ctx.physics.bodies.read(handle)`. Built-in wheels report `load`, `point`, `normal` and compression but no slip.
- `ctx.physics.bodies` is replaced by another object while `walk.bodyLab` runs. Compare it on every update and move all subscriptions when it changes, as `connect` in `src/things/damage-model/thing.ts` does.

**If a dependency has not shipped.**
- No framework: a driven or moving car is running, a parked one is off. Use `car.matrix` as identity, as `surface-weather-layer/vehicles.ts` does, because it survives a change from driver to parked car.
- No new handling: use `slip = |sideways speed at the wheel| / max(3, |v|) / 0.12`, with that speed from the body's velocity and spin, and at least 1 while its brake is held above 4 m/s. It cannot spin a wheel, so burnout smoke and rooster tails wait for the real thing.
- No `ground-material-behaviour`: draw no dust, grit, sand, clods or blades.

**Callers and code touched.** The new code lives in `src/things/vehicle-effects/` as one feature module, with its script in `tools/things/vehicle-effects/` and its textures in `public/assets/things/vehicle-effects/`. It adds reads only. `src/vapour.ts`, `src/atmosphere.ts` and `Beams` keep their behaviour and tests. Subscribing to `slide` makes the solver build a report for every touching pair, because `solver.ts` checks whether anybody listens. Subscribe only while an awake vehicle body moves at 4.5 m/s or more, and drop it 1 s after the last one slows down. Events arrive inside the solver step, so the listener only stores numbers.

Put the five meshes on render layer 3 and enable that layer on `ctx.camera` alone. No code uses that layer today. `motors.reflect` and the mirror passes draw the scene again with other cameras, and would otherwise draw and count every effect twice. Reflections therefore show no effects, chosen.

## Coverage

|Thing|Count|How it is known|
|---|---:|---|
|Parked cars with exhaust|5,437 of 6,663|6,663 less 1,226 electric, from the framework spec's count. They emit only when running|
|Built-in bodies with outlets|4 bodies, 5 outlets|Table above|
|Handling rows served|11|`vehicle-handling-physics`|
|Traffic lanes with wear|41 lanes, 68.2 km|My Node count of `drives` in `campus.json`|
|Lane metres within 120 m|1,909 at the start of RUN, 2,140 at the busiest lane point, (−355, −528)|Same script. Two strips in 4 m pieces make 1,070, and in 5 m pieces 856 for the phone's 1,024|
|New traffic cars that are electric|14%|3 of 21 colours, run through `handling` in Node|
|Weather with visible beams|fog, blowing snow, snow, flurries, freezing rain, rain, thunderstorm|`weather-system` visibilities at or below 4,500 m|
|Vehicle kinds with spray, smoke and marks|every wheeled vehicle with a handling row|Today: the player's car and `Traffic` cars. The route 13 and shift coaches move by their own code and join when `vehicle-framework` gives them handles. Bicycles, wheelchairs and ION vehicles make none here|

The full want line is covered as follows: cold-start vapour in milestones 1 and 2, slush and spray in 3, tyre smoke in 4, skid marks that stay in 5, tracks that stay in snow in 6, scraping sparks in 7 and headlight beams in 8.

## Art direction

**Silhouette.** Exhaust is a low, broken string of small puffs. Spray is a long wedge, low at the tyre and roof-high at its end, with a ragged top. Slush is lumps on clear arcs. Tyre smoke is thick and round at the arch and torn at its trailing edge. Beams are soft wedges that are brightest at the lamp and have no visible end.

**Materials.** `tools/things/vehicle-effects/puffs.py` renders 16 different puffs in Blender from noise-filled volumes, side lit, into one 512 × 512 sheet of 4 × 4. One channel is opacity and one is thickness for lighting. Each puff picks a picture and a turn from its seed, and blends between two pictures as it ages. A second 512 × 512 sheet holds smear, tread, slush edge and breakup in four channels. Both come from our own scripts. Copy no texture or shape from GTA V.

**Marks** multiply what is already there: the output is twice the source times the existing colour, so 0.5 changes nothing. They are therefore lit, shadowed and wet exactly like the road below, and cannot glow. The material must skip tone mapping and colour conversion, because its output is a factor and not a colour. Blend the factor to 0.5 as fog thickens. Put them 6 mm above the ground, with a polygon offset of −2, draw them after the ground and before puffs, and write no depth. Each of the four corners takes the ground height at its own position, so a mark follows camber and curbs.

**One draw each.** Puffs, streaks (drops, clots and sparks), marks (rubber, tracks and lanes), beams seen from outside, and beams with the camera inside. Puffs are sorted back to front in 16 distance bands.

|Part|Laptop most|Triangles|Phone most|Triangles|
|---|---:|---:|---:|---:|
|Puffs|1,024|2,048|512|1,024|
|Streaks|768|1,536|384|768|
|Mark pieces|22,528|45,056|11,264|22,528|
|Beams|32 lamps on 16 vehicles|2,304|16 lamps on 8 vehicles|1,152|
|**Total**| |**50,944**| |**25,472**|

Mark pieces are 8,192 rubber, 12,288 single tracks and 2,048 lane pieces on a laptop, and half of each on a phone. Each is 18 numbers or 72 bytes, so 22,528 of them use 1.55 MB. Puffs use 64 KB and streaks 36 KB. Two compressed sheets with mip levels are at most 0.35 MB each at one byte a texel. The item is under 3 MB of memory and 5 draw calls on both devices, inside the limits the `performance-budget` spec chooses for a new item: 1 ms, 32 calls, 100,000 triangles and 32 MiB, or 2 ms, 16, 50,000 and 16 MiB on phones. Downloads are under 0.5 MB. These are design sums. No draw or time cost of this item has been measured.

**Reduced detail.** Beyond 45 m a vehicle emits half the puffs at 1.41 times the radius, which covers the same area. Beyond 45 m its streaks stop, because a 4 cm clot is under 1 pixel at 1080 pixels high and 50° beyond 46 m. Beyond 150 m a vehicle emits nothing except at night in fog, where beams stay to 200 m. Marks fade between 140 and 180 m, where a 0.2 m line is about 1.3 pixels wide. Blend every change over 10 m, so no line shows where detail ends.

**Compare beside.** Show the burnout beside the campus plant plume from `src/vapour.ts` in the same light. A pavement seam must stay visible through the rubber.

## Milestones

```json
[
 {"title":"Exhaust vapour from the car you drive","goal":"Deliver the feature module, seeded puff pool, puff sheet and walk.vehicleEffects lab, with the player's car making vapour from real air temperature, humidity, wind and pipe warmth."},
 {"title":"Cold starts, warm engines and electric cars in traffic","goal":"Give every running vehicle its own outlet and warmth, with start bursts, morning traffic that is still cold, saved cool-down and no vapour from electric or parked cars."},
 {"title":"Mist tails, slush rooster tails and snow powder","goal":"Draw every tyre throw from one pool, with a tail that lasts 0.8 s, clots on real arcs, lorry-sized spray and the hand-over with ground-material-behaviour."},
 {"title":"Tyre smoke that builds from heat","goal":"Track heat in each tyre so burnouts and locked slides smoke after a short delay from inside the arch, while ABS stops, wet roads and snow give none."},
 {"title":"Skid marks that stay for months","goal":"Lay joined rubber ribbons from slip, load and direction, limit repeated passes, age them by game days, hide them under snow and restore them from the save."},
 {"title":"Tyre tracks and worn lanes in snow","goal":"Leave single tracks where vehicles go, wear two lines into each busy lane from real traffic numbers, and fill, melt or plow them away with the snow layer."},
 {"title":"Sparks from scraping metal","goal":"Turn real sliding contacts above 4.5 m/s into sparks that fall and bounce, with reduced motion support and a listener that runs only while a vehicle is moving fast."},
 {"title":"Headlight beams in fog, rain and snow","goal":"Scatter each lit headlamp's light in the air from measured visibility, clipped at ground and walls and matched in brightness to the lit road."},
 {"title":"Whole streets of effects at full speed","goal":"Bring all effects together in heavy traffic with invisible reduced detail, clear view for the driver, safe failure and restart, and the laptop and phone limits met."}
]
```

## Acceptance checks

I ran no check, because this computer cannot run the game. Every expected value comes from the formulas above. The poses LOT, RUN, PLAZA and their views come from `vehicle-handling-physics`, whose curator loaded them in the game. In `ground.bin` and `cover.bin` every LOT and RUN point below is asphalt.

**Poses.** LOT is x −20, z −952, yaw −1.5708, facing east, ground 8.00 m, with clear asphalt from x −25 to 60. LOT-WIDE is `view([14, 34, −900], [14, 0, −945], 55)`. RUN is Columbia Street West at x −1309.12, z −48.95, yaw −1.1157, and RUN-START is `view([−1270, 8, −76], [−1295, 0, −56], 50)`. RUN-SIDE, 800 m along, is `view([−578.8, 20, −422], [−590.5, 15.7, −400.6], 60)`. PLAZA is `walk.go(258.817325, −246.919818, 2.061, 0.3)`. CHASE is the game's own driving camera, 7.15 m behind at pitch 0.31. REAR is `view([−25.2, 9.3, −948.6], [−22.4, 8.4, −951.4], 45)`, a low view of the sedan's outlet at (−22.36, 8.30, −951.48). BACK is `view([−28, 9.2, −946], [−22, 8.6, −952], 50)`.

**What exists now**, with `?qa` on localhost: `walk.bodyLab`, `walk.environmentQA`, `walk.clockQA`, `walk.waterloo`, `walk.go`, `walk.freeze`, `walk.update`, `walk.render`, `walk.info` and `walk.things`. `vehicle-handling-physics` Milestone 1 will deliver `walk.handling`, which places rows and runs scripts. If it is not installed, checks that need only a rolling `sedan` may use `walk.bodyLab.place({id: 'cold', car: 'player', family: 0, position: [0, 0, 0], yaw: −1.5708, speed})`. Use that id: `sedan` and `coupe` as ids make the built-in car electric. Checks 10, 12 to 16 and 29 need the handling item.

**Lab setup.** Await `walk.bodyLab.reset([x, z, yaw, 0.31], 138)`, which sets Clear and 12:00 and hides residents and traffic. Then place cars, call `walk.handling.surface(null)` so that pins reach the tyres, and move time with `walk.bodyLab.advance(seconds, 60)`. Force the air with `walk.environmentQA.replacePins('vehicle-effects', {global: {…}})` and end with `clearPins('vehicle-effects')`. For night, call `walk.waterloo.set({sky: 'Clear', minute: 1260})` after the reset, then `walk.update(0, true)` to redraw the sky.

**Street setup.** The lab stops live traffic. For checks marked STREET call `walk.bodyLab.clear()`, `walk.freeze()`, `walk.go`, then `walk.clockQA.pin(Date.parse('2027-01-15T08:00:00-05:00'), 'Clear')` with the time the check names, and call `walk.update(1/60)` for each step. 15 January 2027 is a Friday. Never replace `Date.now` alone.

**Pins.** JANUARY `{celsius: −11.4, humidityPct: 84}`, WET `{wetness: 1}`, SNOW `{snowDepthM: 0.05, celsius: −6}`, SLUSH `{snowDepthM: 0.05, wetness: 1, celsius: 0}`, FALLING is SNOW with `{precipitation: 'snow', rateMmH: 4, visibilityM: 1200}`. Pin `wind: [0, 0]` unless a check names it. A pinned depth never fills or melts, so checks change the pin to show a thaw.

**This item delivers** `walk.vehicleEffects`, only with `?qa` on localhost. Milestone 1: `engine(id, state, rpm)`, `warmth(id, W)`, `elapse(seconds)`, which applies the skip rule without stepping physics, `view(position, target, fov)`, `only(part)` to draw one part on black, `enable(on)`, which releases or rebuilds only this item, `counts()`, `trace()` and `clear()`. Milestone 3: `wheels(id, rows)` to feed recorded wheel values. Milestone 5: `fill(n)`. Milestone 7: `scrape(id, {at, velocity})`, which registers the sedan's `chassis` from `wheels.ts` upside down with owner `cars`. Milestone 8: `lamps(id, [left, right])`. Milestone 9: `detail('full', 'reduced' or null)`.

1. Milestone 1, player view. LOT, `sedan`, JANUARY, REAR. Start the engine at `W` 0 and capture 0.2, 1, 3 and 10 s. Puffs leave the right rear outlet, reach between 1.2 and 1.6 m from it and are gone, with no square edge or hard line on the road. The trace gives a life of 1.45 s and opacity 0.79 at the first puff, within 3%. In CHASE the vapour shows and never covers the car.
2. Milestone 1, wide view. As check 1 from LOT-WIDE at 10 s. Vapour is a small white trace by the car. Live exhaust puffs are 8 × 1.45 = 11.6, so 11 to 13 once the start burst has gone.
3. Milestone 1, edge case. In Node, compute `vapour` for every row of the vapour table and match `D` within 2% and life within 0.02 s. Then use −35, 0 and 39 °C with humidity 0 and 100. All results are finite, no life passes 3.5 s, and 19 °C and 69% gives no puff. In the game, make the puff sheet fail to load: the map still opens and one error is reported.
4. Milestone 1, wind. Repeat check 1 with `wind: [0, 4]`, towards the south, then `[0, −4]`. By the end of its 1.45 s life a puff has moved 4 × (1.45 − 0.6 × (1 − e^(−1.45/0.6))) = 3.6 m downwind, within 10%. Two runs with one seed give equal positions.
5. Milestone 2, player view. LOT, JANUARY, `sedan`, with `W` set to 0, 0.5 and 1 in turn. Opacity in the trace is 0.79, 0.38 and 0.28 within 0.02, and the captures are clearly in that order. Then run from cold at 0 °C and 80% for 125 s: opacity falls from 0.54 to 0.08 within 0.02.
6. Milestone 2, wide view, STREET. `walk.go` to RUN, RUN-START, JANUARY, 08:00, 60 s. Every moving combustion car has vapour, and no car in the three electric colours does. The share of new traffic cars with `W` below 0.6 is 25% within 8 points over 200 seeded spawns in Node. No two neighbouring cars puff in step.
7. Milestone 2, edge case. With `engine`, start and stop 5 times in 3 s, stall it, then remove the vehicle with vapour in the air. Emission follows the state in the same frame, old puffs finish, and `counts()` returns to 0. Set `W` 1, call `walk.things.flush()`, reload, then `walk.clockQA.live().skip({owner: 'effects-check', id: '1', durationMs: 2400000, reason: 'check'})`. Place the same id and read `W` as e^(−2400/2400) = 0.37 within 0.01. An `ev` row at `W` 0 emits nothing in 30 s.
8. Milestone 3, player view. RUN, `sedan`, WET, at 60 km/h in CHASE for 4 s. The tail is there, the lane ahead is always readable, and total puff opacity in the centre third stays at or below 0.5. Brake to a stop. No mist puff is born below 8 m/s, and none is left 0.8 s after the last birth.
9. Milestone 3, wide view. RUN-SIDE, WET, the sedan passing at 60 and then 100 km/h. The tail is 12.6 m and 21.1 m long within 20%, measured from the rear axle to the oldest living puff. Then pass a `bus` at 60 km/h: summed puff area in the trace is 7 times the sedan's within 10%.
10. Milestone 3, slush. LOT, `coupe`, SLUSH, BACK. Throttle 1 from rest for 2 s. The 160·h rate runs only while `slip` is 1.2 or more. The tallest clot follows `(0.9·Rω·sin θ)²/19.62` within 5%, and none goes higher than 2.2 m above its start.
11. Milestone 3, edge case. Drive LOT with wetness 0, then snow with wetness 0, then `{ice: 1}`. The three give no mist, white powder only, and nothing. If `ground-material-behaviour` is installed, its own tyre pool shows 0 live items, and `enable(false)` brings its throws back at the next contact. If not, report that part as not run.
12. Milestone 4, player view. LOT, `coupe`, dry. First feed both rear wheels 3,994 N, `slip` 9 and 10 m/s of slip speed for 3 s with `wheels`. `q` leaves 0 at 0.38 s and reaches 1 at 1.65 s, each within 0.05 s, and the first puff is born by 0.70 s. Then hold throttle and brake at 1 for 3 s in CHASE and BACK. Smoke fills the arch before it leaves it, and the road ahead stays clear.
13. Milestone 4, wide view. The same burnout from LOT-WIDE to 8 s. Smoke spreads, drifts and thins with no repeating shapes and no pop. With the fed wheels `q` returns to 0 at 2.04 s after the slip ends, within 0.05 s. The last puff is born in the 0.7 s before that and lives 2.2 s. Live smoke puffs never pass 24 × 2 × 2.2 = 106.
14. Milestone 4, edge case. `sedan` full brake from 50 and from 100 km/h with ABS: no smoke. Handbrake held at 60 km/h: smoke from both rear tyres between 0.3 and 0.7 s after lock. Repeat both with WET and with SNOW: none. Feed a wheel infinite slip: it is rejected and counted, and the other three still work.
15. Milestone 5, player view. LOT, `sedan`, 60 km/h, handbrake from 0.5 s and steer 0.5. Stop, then use `view` at 1.6 m above the marks at 12:00 and 21:00. Two curved smears start where the wheels locked, follow each wheel's path within 3 cm, show no beads, gaps, floating or tread, and at night are never brighter than the asphalt beside them.
16. Milestone 5, wide view. LOT-WIDE after check 15, with a 3 s coupe burnout placed 12 m north and an ABS stop from 50 km/h 12 m south. The marks read as a pair of arcs, two short black patches and a pair of faint lines. Traced darkness is 0.75 for the burnout and between 0.05 and 0.15 for the front tyres in the ABS stop. Ten more burnouts on the same spot never take a cell above 0.75.
17. Milestone 5, edge case. Flush and reload: every piece returns within 1 cm and 1% darkness, and joined pieces still share corners. Report the save's length and the time of one checkpoint. `elapse` 60 days off a lane halves darkness, and 140 days in a lane removes a 0.75 mark. SNOW hides the marks completely, and removing the pin brings them back. Feed a 50 m jump with `wheels` during a slide: no piece crosses the gap. `fill(20000)`: nothing in view disappears.
18. Milestone 6, player view. LOT, `sedan`, SNOW, drive a U-turn at 15 km/h, then view it from 1.6 m above the ground. There are two rear tracks, plus the front pair in the bend, with tread in the straight parts, at the right place within 3 cm. The stopped car stands exactly at the end of its tracks.
19. Milestone 6, wide view, STREET. `walk.go` to RUN, RUN-START, SNOW, 12:00, lane wear set to 0, then `elapse(57)`. Columbia's `R` is 0.63 within 0.02, seen as two dark lines in each lane. Pin 03:00 and FALLING, then `elapse(3600)`: `R` is 0.14 within 0.02 and the road is nearly white. No strip leaves the road or shows a dark square where two lanes cross.
20. Milestone 6, edge case. After check 18 pin FALLING and call `elapse(36)` ten times: the tracks fade evenly to nothing at 360 s. Make new tracks and pin depth 0.05, 0.025 and 0: they go with the snow. In Node, run `Winter` from the layer through a real thaw at 1 °C: 0.05 m is gone after 1,800 s, and `S` follows it. `clear(bounds)` removes only pieces inside. One 9 hour skip and nine one-hour skips give the same `R` within 0.001.
21. Milestone 7, player view. LOT, dry. `scrape` the chassis on its roof east at 15 m/s, seen from `view([−8, 9.2, −945], [−5, 7.9, −952], 50)`. Sparks leave along the slide, bounce once and stop when speed falls to 4.5 m/s. At friction 0.7 that is (15 − 4.5)/6.87 = 1.53 s and 14.9 m, within 25%.
22. Milestone 7, wide view. The same slide from LOT-WIDE at 21:00. The sparks are small bright lines and not discs, and light nothing. On asphalt at most 180 × 0.6 = 108 are born each second, and no more than 108 × 0.70 = 76 live at once, however many ground triangles the roof touches.
23. Milestone 7, edge case. `scrape` at 4 m/s, on the soccer pitch at x 588.2, z 172.3 (`turf`), and on SNOW, then roll normally at 100 km/h: no spark. With reduced motion emulated the rate is half. With every vehicle under 4.5 m/s for 1 s, `trace()` says this item has no `slide` listener. The lab keeps its own, so read ours. Compare a 10 s run with `enable` on and off: body poses are equal.
24. Milestone 8, player view. LOT, 21:00, `visibilityM: 150`, `sedan`, low beams, in CHASE and from the driver's height. Two soft wedges start at the lamps, end without an edge and leave the road readable. Place a static box from `walk.bodyLab.place` 2 m ahead of the lamps: the light stops at it.
25. Milestone 8, wide view. LOT, 21:00, `view([−8, 9.6, −940], [−10, 8.5, −952], 50)`, one lamp on through `lamps`, everything else hidden with `only('beams')`. Read linear brightness, before exposure, on the ray that crosses the beam 5 m ahead of the lamp at visibilities of 150, 350, 1,200 and 4,000 m. Each value matches the formula in Node within 5% and falls in that order. With distance fading divided out, 150 m is 8 times as bright as 1,200 m. Then STREET at RUN-START, 21:00, FALLING: soft beams show on every car.
26. Milestone 8, edge case. At 30,000 m visibility, or with lamps off, no beam is drawn. Repeat at visibility 0. Put the camera inside a beam, and exactly at a lamp: no cut line, no white screen, no invalid number. With `beams` taken by a test owner nothing is drawn twice, and release returns them at the next frame.
27. Milestone 9, player view and detail. Place a wet `sedan` at 60 km/h, a smoking `coupe` and an idling `sedan` in JANUARY air at 45 m from the camera, then at 60 and 100 m, in separate captures at 1920 × 1080 and 50°. Capture `detail('full')` and `detail('reduced')` from the same pose, time and seed. Inside the changed area, the mean difference is at most 2 of 255 for each colour channel and no pixel differs by more than 10. Then move the camera from 40 to 60 m in 0.5 m steps: no step makes a visible line or pop.
28. Milestone 9, wide view, STREET. RUN-START and PLAZA, 17:00, first WET, then SNOW, then `visibilityM: 150` at 21:00. Every effect belongs to a vehicle, and nothing looks like a stage smoke machine. Step 10 minutes: `counts()` stays within the limits and `walk.info()` geometries and textures do not grow after minute 2.
29. Milestone 9, performance. On Ralph, use the 20 groups of 30 calls of `walk.update(1/60)` from `vehicle-handling-physics` at LOT, with 16 sedans circling at 50 km/h, WET at 21:00 in 150 m visibility, one burnout, and `fill(22528)`. Compare `enable` on and off in one session, because today's cost in this scene has not been measured. The added update time is at most 1 ms at the 95th percentile on the laptop setting and 2 ms on the phone setting. It adds at most 5 draws, 50,944 triangles and 3 MB, or 25,472 triangles on the phone setting, read from `walk.info()`. The repository has no graphics timer. Time 60 calls of `walk.render()`, each followed by a one-pixel read that waits for the graphics card, with puffs covering the view: this item adds at most 1.5 ms to the median, chosen.
30. Milestone 9, edge case. During a burnout call `enable(false)` and `enable(true)` 10 times. Then clear the lab and call `walk.things.stop()` and `walk.things.restart()` once, which restarts every feature. Lose and restore the graphics context once through `walk.renderer`. No mesh, texture, listener or `tyre-throws` holder is left over, marks return and puffs start clean. Throw inside this item's `update`: it is released and the car still drives. Freeze for 30 s: no puff moves. Fast travel during a burnout leaves no puff hanging.

## Out of scope

- Sound of exhaust, tyres, spray and scraping: `vehicle-audio`.
- Breath, building vents and drain steam: `steam-and-breath`. It uses our vapour formula.
- Which parked cars warm up: `winter-vehicle-routines`.
- Pressed relief in snow and all tracks in mud, sand and grass: `footprints-and-tracks`.
- Snow, slush and puddles themselves, and dirt on bodies: `surface-weather-layer`, `slush-and-dirty-snow`, `puddles-and-pooling` and `vehicle-condition-and-wear`.
- Water sheets from puddles and wet clothes: `water-spray-and-splash-effects`.
- Glare, lit flakes, shadows in beams and any change to light on the road: `vehicle-headlight-lighting`.
- Burst tyres, rim sparks, engine smoke, steam and fire: `tyres-wheels-and-mechanical-damage` and `vehicle-fire`.
- Grip, braking and vehicle movement: `vehicle-handling-physics`.
- Police or residents reacting to burnouts: `crime-street-racing`.
