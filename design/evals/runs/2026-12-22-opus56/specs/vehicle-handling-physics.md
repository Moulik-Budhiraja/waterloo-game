# Wheel, suspension and tyre model with per-vehicle handling

## Summary

Every road vehicle runs on one model: a rigid body on four swept wheels, with springs, dampers, anti-roll bars, a tyre grip curve, an engine or motor, gears, brakes and air drag. A vehicle is one row of numbers, and no vehicle has its own code. Twelve rows ship, plus a load that can be added to any row. A rare sports car reaches 250 km/h in 17 s and corners with under 2° of roll, a 2006 hatchback runs out of pull at 159 km/h, an electric crossover reaches 50 km/h in 1.9 s, a loaded pickup rolls and keeps rocking, and a city bus leans 4.7° in a fast turn. The player's car stops using the point-mass arithmetic in `src/driving.ts` and uses this model. Traffic gets matching body lean and pitch from the same rows through a cheap tier.

## References

GTA V timings below were counted frame by frame from the linked videos. "Prototype" means a throwaway JavaScript version of this model, run on 2026-12-22 to check the numbers here.

- [FriendlyBaron, Brakeboosting and Short-Shifting](https://www.youtube.com/watch?v=AwsezpFOk7g), 2019-03-12, 60 fps. Upshift at 7:17.7: the needle falls for 15–16 frames (0.26 s) and rises again about 27 frames after its peak. The next, at 7:19.5, falls for 13 frames (0.22 s). Steering reversal at 0:28.27: the car's rotation reverses 10 frames (0.17 s) after the stick crosses centre. Crest landing at 0:26.9: level within 6–8 frames of touchdown, with no second bounce. Take all three timings.
- [VVaby, How to Handbrake & Drift](https://www.youtube.com/watch?v=NVPMv8tJZKY), 2024-01-07, 30 fps. Corner at 0:06.1: rotation shows 8 frames (0.27 s) after the brake lights, the slide peaks at frames 27–33 (0.9–1.1 s), and the car is straight at frames 51–54 (1.7 s) after about 90° of turn. Take the handbrake turn's shape.
- [Broughy1322, Fastest Compacts](https://www.youtube.com/watch?v=XBuz2e-CIw4), 2026-09-24, 60 fps. Tested top speeds of slow cars run from 85.75 mph (138 km/h) to 105.5 mph (170 km/h). Take the gap between slow and fast cars.
- [GTACars glossary](https://gtacars.net/gta5/glossary) and [eddlm's handling guide](https://eddlm.github.io/Handling-Tools/guide), read 2026-12-22. Take the short data row: drive bias, shift rate, peak and sliding grip. [ikt32's guide](https://ikt32.github.io/scripts-updates/handling-guide) (© 2026) says the default slip angles are high and make steering vague, so this spec peaks at 7–8°.
- [Porsche 911 GT3 data](https://www.auto-data.net/en/porsche-911-992-gt3-4.0-510hp-pdk-42482): 1,435 kg, wheelbase 2.457 m, 470 Nm, 9,000 rpm, 0–100 in 3.4 s, 0–200 in 10.8 s, 318 km/h. [Car and Driver test](https://autos.yahoo.com/2022-porsche-911-gt3-leaves-220100613.html), 2021-06-01: 1.11 g. Basis for `exotic`.
- [Chevrolet Aveo hatchback 2003–2007 data](https://www.auto-data.net/en/chevrolet-aveo-hatchback-1.6-i-16v-106hp-14423): 1,090 kg, 145 Nm, 175 km/h when new, wheelbase 2.48 m, front drive. Basis for `oldhatch`, which then loses 8% torque to wear.
- [Car and Driver 2018 F-150 5.0 4x4 test](https://autos.yahoo.com/2018-ford-f-150-5-214000434.html): 5,284 lb, wheelbase 145 in, 0–60 mph in 5.9 s, governor 107 mph, 0.80 g, 70–0 mph in 180 ft. Basis for `pickup`.
- [Car and Driver 2020 Model Y test](https://news.yahoo.com/tested-2020-tesla-model-y-154300730.html): 4,439 lb, 0.94 g. Basis for `ev`.
- [Nova Bus LFS](https://us.novabus.com/blog/bus/lfs_diesel/nova_lfs_diesel_en/): 12.19 m × 2.59 m, wheelbase 244 in, turning radius 12.45 m. Basis for `bus`. Its engine torque and 13,000 kg mass are chosen, because the page gives neither.

## Player experience

**Pulling away.** The player presses W in a compact. The nose rises a degree, the car moves in the next frame, and 0.3 s of lost pull marks each gear. The electric crossover gives a hard shove with no gaps.

**Turning.** A tap of A at 50 km/h for 0.1 s moves the nose about 5°. Holding A swings the car to its grip limit, and the body leans outwards and stays there. The sports car stays level. The old sedan heels over 5° and pushes wide. When the player lets go, the sports car is upright in 0.4 s, while the loaded pickup rocks back through level once before it settles.

**Braking.** S pitches the nose down. The car still steers under full braking. At rest the nose lifts once and the car stands still, including on a hill.

**Sliding.** The handbrake with full steer at 60 km/h breaks the tail loose in half a second, turns the car about 75° in a compact and leaves it pointing down the next street.

**In a good version** the player knows within one corner which vehicle they are in. Grip fades past the limit instead of vanishing, so every slide can be caught. **A bad version** has these faults: the car pivots about its centre like a tank; the body never leans; it leans into the turn; it bounces two or three times after a kerb; it creeps on slopes; it shakes at rest; it flips from steering alone on flat road; a front-drive car drifts under power; results change with the frame rate.

## Behaviour and numbers

### Conventions

Metres, kilograms, seconds. x is east, z is south, y is up. Yaw `a` faces (−sin a, −cos a). `steer` +1 is right and lowers yaw. g is 9.81 m/s². Air density is 1.2 kg/m³.

### Step

The model runs at a fixed 120 Hz (chosen: 60, 120 and 240 Hz agree within 1% in the prototype). An accumulator takes any caller time. The drawn pose is interpolated between the last two steps. Work per frame is capped at 12 steps; older time is dropped (`main.ts` already clamps a frame to 0.084 s, or 10.1 steps).

Order in one step: read inputs, steering rack, drivetrain, wheel sweep, suspension load, wheel speed and tyre force, air, assists, integrate, rest latch. Every wheel reads the wheel speeds stored at the start of the step. Updating them in turn makes a straight launch drift.

### Body

Let `wb` be the wheelbase and `front` the static front weight share. The centre of gravity (CG) is `A = wb·(1−front)` behind the front axle and `B = wb·front` ahead of the rear. Inertias: pitch `m·A·B`, yaw `1.05·m·A·B`, roll `m·(0.39·track)²`. Integrate with semi-implicit Euler.

### Suspension

- Corner mass `mc` is the axle's static load divided by two. Spring `k = (2πf)²·mc`. Damper `c = 2ζ√(k·mc)`, times 0.8 in compression and 1.2 in rebound. Compression 0 means the static ride height, so the spring force at rest equals the static load.
- Wheel sweep: sample the ground at five points along the wheel, at 0, ±0.35R and ±0.7R from the hub. The contact height is the largest of `h − (R − √(R²−d²))`. The normal comes from height differences 0.15 m either side.
- The wheel leaves the ground beyond the droop length and carries no load.
- Bump stop: past 80% of bump travel add `12·k·(excess)`. While the wheel extends, use 15% of that force, which removes the second bounce. Cap the load of one wheel at 6 times its static load.
- Anti-roll: the row gives steady roll in degrees per g. Total bar stiffness is `max(0, m·g·(h−hrc)/roll − (kF+kR)·track²/2)` with roll in radians. The front takes 58%. Each wheel gets `share·total/track² · (c − c of the opposite wheel)`.
- Tyre side force acts at the roll-centre height `hrc` above the ground: 0.10 m, box truck 0.20, bus 0.25. Drive and brake force act at 0.12, 0.30 and 0.40 m. These are chosen to match the results table.

### Tyres

- Slip ratio `sx = (ωR − vx)/max(|vx|,3)/srPeak`. Slip angle `sy = −vy/max(|vx|,3)/tan(saPeak)`. `s = √(sx²+sy²)`.
- Grip curve `G(s)`: for s ≤ 1, `1.5s − 0.5s³`. Beyond it, `slide + (1−slide)/(1+((s−1)/1.5)²)`. G(0) = 0, G(1) = 1, G(2.5) = 0.89, and it approaches `slide`, so force never exceeds the peak or vanishes in a slide.
- `srPeak` 0.11, `saPeak` 8°, `slide` 0.78. The exotic uses 0.10, 7° and 0.82, and the bus uses 7°.
- Force = `μ · rear · surface · load · N · G(s)`, split between the two directions by sx and sy. For the split only, clamp sx to ±2.5, so a locked or spinning wheel keeps some side grip.
- `load = clamp(1 − 0.08·(N/N0 − 1), 0.7, 1.15)`. `rear` is 1.04 on rear wheels (exotic 1.10, bus 1.10, pickup 1.09) and 1 on front wheels. This makes the front let go first.
- Rolling resistance is 0.012·N on hard ground and 0.05·N on grass (chosen). It fades to zero below 0.5 m/s.
- Solve each wheel's speed implicitly, so stiff tyres cannot oscillate: 18 bisections of `ω = ω0 + dt/I·(drive − R·Fx(ω) ∓ brake)`. Wheel inertia is 1.3 kg·m² (pickup 2.6, box truck 5, bus 22), plus engine inertia times total ratio squared on driven wheels (0.18, exotic 0.11, bus 1.6; motor 0.05).

### Surface grip

Until `ground-material-behaviour` ships, take the kind from `floorType()` in `src/sound.ts` and wetness and snowpack (0–1) from `gfx.air`:

|Kind|Dry|Wet = 1|
|---|---|---|
|asphalt|1.00|0.75|
|paving|0.95|0.70|
|grass|0.55|0.38|

Blend linearly with wetness. If snowpack is above 0.2, use 0.30 on every kind. All are chosen from the prototype's stopping distances. The multiplier is clamped to 0.05–1.2.

### Steering

Wheel angle is `steer · min(lock, atan(wb·0.95·μ·g/v²) + 0.85·saPeak)`. At rest it equals the lock. At 250 km/h it is still 6.3° in the exotic, so full steer reaches the grip limit at any speed. The rack takes 0.15 s from centre to full (box truck 0.22, bus 0.30). Lock is 35°, exotic 33°, box truck and bus 40°.

### Drivetrain

- `drive` is the front share of torque: 1 front, 0 rear, between is all-wheel. Left and right wheels are coupled: `0.02·lsd·|axle torque|` Nm per rad/s of difference, with lsd 0.3 (ev 0.1).
- Torque curves as fraction of redline : fraction of peak, joined by straight lines. `ice` 0:.55 .25:.80 .5:.96 .62:1 .8:.97 1:.86. `na` 0:.45 .25:.68 .5:.88 .7:1 .88:.95 1:.85. `diesel` 0:.55 .3:.9 .5:1 .65:1 .85:.86 1:.70. Torque is 0 above 1.02 of redline.
- Launch: in first and reverse, engine speed is at least `launch·throttle`. The converter multiplies torque by `conv`, falling linearly to 1 as the wheels catch up.
- Upshift when road rpm passes `lerp(0.42, 0.97, throttle)·redline`. At throttle 0.9 or more, also require that the next gear can beat drag and rolling resistance. Downshift when the lower gear would sit below 80% of the upshift rpm. Torque is 0 for `shift` seconds, or 0.6 of that on a downshift.
- Motor (`ev`): torque is `min(660 Nm, 300 kW/ω)` through 9.0:1, one gear.
- Drive slip is capped at `spin` times `srPeak`, a built-in traction limit. Reverse is limited to 45 km/h, bus 15.
- Lift-off drag is 0.07 g at the driven wheels, `ev` 0.10 g, fading below 3 m/s.
- Air drag `0.6·CdA·v²`. Only the exotic has downforce: `0.6·0.9·v²` N, 40% on the front axle.

### Brakes and assists

- `brake` is peak deceleration in g at full pedal on the empty vehicle. ABS holds slip at `−srPeak` above 1.5 m/s.
- Any brake above 5% cuts the throttle. Exception, the burnout: throttle and brake both above 0.5, below 1.5 m/s, in a rear-drive combustion row with front share 0.50 or more. Then only the front wheels brake and the slip cap is 30. The car creeps about 0.5 m in 3 s with the rear wheels at 36 km/h.
- Handbrake: rear brake torque of at least 1.2·N·R, no ABS, so the rears lock.
- Slide catch: when the body slides more than 14° (35° with the handbrake) with at least three wheels down above 4 m/s, damp yaw at 3 s⁻¹, fading in over the next 10°.
- Rest latch: below 0.12 m/s with throttle under 5% for 0.25 s, and either a brake held or a slope under 3%, set velocity to 0. Any throttle releases it in the same step. Reported speed is then exactly 0.
- Roll-over: if roll passes 60° below 2 m/s, holding A or D adds a roll torque of `1.3·m·g·width/2`, so a player can rock the vehicle upright (chosen, so nobody is stranded).

### Load

A load is `{kg, back, up}`: mass, metres behind the front axle and metres above ground. It changes mass, CG and inertia. Springs, dampers, bars and brakes keep their empty values, so a loaded truck sags, wallows and stops later. Reference loads: pickup 800 kg at 3.4 m back, 1.15 m up; bus 3,000 kg (40 people) at 3.3 m back, 1.45 m up. Load is clamped to 0–40% of row mass.

### The twelve rows

Units: kg, m, Hz (`f` front/rear), degrees per g (`roll`), g (`brake`), m² (`CdA`), km/h (`gov`, the governor), Nm (`T`), rpm, s (`shift`). `split` is the front brake share. `cond` multiplies `T`.

|Row|mass|wb|front|h|track|R|L×W×H|μ|f|ζ|roll|bump/droop|brake|split|CdA|gov|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`exotic`|1515|2.457|0.40|0.45|1.58|0.350|4.57x1.85x1.28|1.35|2.2/2.4|0.45|1.4|0.07/0.07|1.45|0.60|0.72|-|
|`coupe`|1700|2.72|0.53|0.50|1.60|0.345|4.79x1.92x1.38|1.12|1.75/1.85|0.35|2.6|0.10/0.10|1.20|0.64|0.80|-|
|`roadster`|1090|2.31|0.52|0.46|1.50|0.306|3.92x1.74x1.24|1.05|1.65/1.7|0.35|3.1|0.10/0.10|1.10|0.64|0.65|-|
|`compact`|1420|2.70|0.60|0.54|1.54|0.318|4.64x1.80x1.42|1.00|1.45/1.5|0.35|4.2|0.10/0.10|1.00|0.64|0.63|-|
|`oldhatch`|1170|2.48|0.61|0.55|1.43|0.288|3.88x1.67x1.50|0.90|1.35/1.4|0.26|5.5|0.10/0.10|0.88|0.70|0.80|-|
|`oldsedan`|1650|2.80|0.62|0.56|1.56|0.325|5.07x1.86x1.45|0.88|1.15/1.2|0.22|6.5|0.10/0.10|0.85|0.70|0.75|-|
|`ev`|2060|2.89|0.48|0.52|1.636|0.352|4.75x1.92x1.62|1.05|1.6/1.65|0.35|3.2|0.10/0.10|1.05|0.64|0.62|217|
|`crossover`|1680|2.69|0.58|0.65|1.60|0.348|4.60x1.86x1.69|0.95|1.4/1.45|0.35|5.0|0.10/0.10|0.95|0.64|0.86|-|
|`minivan`|2050|3.06|0.56|0.68|1.72|0.355|5.18x1.99x1.75|0.90|1.25/1.35|0.28|5.5|0.10/0.10|0.90|0.64|0.95|180|
|`pickup`|2480|3.683|0.57|0.76|1.72|0.400|5.89x2.03x1.96|0.90|1.3/1.6|0.20|5.5|0.12/0.14|0.95|0.64|1.25|172|
|`boxtruck`|4300|4.00|0.42|1.05|1.75|0.385|7.00x2.40x3.10|0.78|1.25/1.45|0.24|7.0|0.12/0.12|0.72|0.55|3.6|137|
|`bus`|13000|6.20|0.34|1.10|2.10|0.480|12.19x2.59x3.2|0.72|1.15/1.2|0.22|7.5|0.12/0.12|0.68|0.45|5.2|100|

|Row|drive|curve|T|cond|redline|launch|conv|shift|eff|spin|final|gears|
|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`exotic`|0|na|470|1|9000|5500|1|0.10|0.92|1.4|4.19|3.75/2.38/1.72/1.34/1.11/0.96/0.84|
|`coupe`|0|ice|569|1|7400|3200|1|0.22|0.88|2.2|3.55|3.66/2.43/1.69/1.32/1/0.65|
|`roadster`|0|na|205|1|7500|3500|1|0.25|0.90|1.8|2.87|5.09/2.99/2.04/1.59/1.29/1|
|`compact`|1|ice|187|1|6700|2600|1.8|0.30|0.85|2|4.9|2.65/1.52/1/0.73/0.56/0.45|
|`oldhatch`|1|ice|145|0.92|6300|2600|1.9|0.45|0.80|2|4.2|2.875/1.568/1/0.697|
|`oldsedan`|1|ice|290|0.88|5800|2200|1.8|0.50|0.80|2|3.05|2.92/1.57/1/0.70|
|`ev`|0.42|motor|660|1|-|-|-|-|0.93|1.2|9.0|1|
|`crossover`|0.75|ice|249|1|6600|2400|1.6|0.30|0.84|2|3.33|5.25/3.03/1.95/1.46/1.22/1/0.81/0.67|
|`minivan`|1|ice|355|1|6400|2200|1.6|0.35|0.84|2|3.25|4.71/3.14/2.10/1.67/1.29/1/0.84/0.67|
|`pickup`|0.35|ice|542|1|6500|2300|1.6|0.30|0.85|1.8|3.31|4.70/2.99/2.15/1.77/1.52/1.28/1/0.85/0.69/0.64|
|`boxtruck`|0|ice|600|1|4800|1900|1.6|0.45|0.83|2|4.10|4.17/2.34/1.52/1.14/0.86/0.69|
|`bus`|0|diesel|1220|1|2200|1300|1.8|0.55|0.82|2|5.13|3.49/1.86/1.41/1/0.75/0.65|

Reverse ratio is 3.3 times `final` in every combustion row. Idle is 800 rpm, exotic 950, bus 650. Values that differ from the referenced cars are chosen so the results match the wishlist.

### Results the rows must give

Dry flat pad, driver only, from the prototype. Seconds and metres. Corner is full steer at a held 80 km/h (bus rows 60).

|Row|0–50|0–100|Top km/h|100–0|50–0|Corner g|Steady roll|Brake dive|
|---|---|---|---|---|---|---|---|---|
|exotic|1.37|3.22|326|28.3|7.5|1.23|1.7°|1.1°|
|coupe|2.55|5.40|289|34.6|8.8|0.81*|2.1°|1.3°|
|roadster|2.85|7.35|228|37.3|9.6|0.77*|2.5°|1.7°|
|compact|3.74|10.40|217|40.7|10.4|0.89|3.7°|1.9°|
|oldhatch|4.68|14.27|159|44.1|11.3|0.80|4.4°|2.7°|
|oldsedan|4.39|12.18|209|44.6|11.5|0.79|5.1°|3.1°|
|ev|1.92|4.35|217|36.9|9.3|0.95|3.0°|1.4°|
|crossover|3.38|9.47|208|43.2|11.1|0.84|4.2°|2.4°|
|minivan|3.57|9.28|180|43.3|11.1|0.79|4.3°|2.5°|
|pickup|2.22|6.38|172|43.1|11.0|0.81|4.5°|1.7°|
|pickup + 800 kg|2.83|8.08|172|51.4|13.1|0.80|5.1°|1.3°|
|boxtruck|4.17|13.32|137|50.8|13.0|0.62|4.6°|1.7°|
|bus|11.5|56.2|100|53.0|13.4|0.63|4.7°|0.9°|
|bus + 3,000 kg|13.95|74.0|100|64.3|16.1|0.60|4.6°|0.9°|

*These two slide under power and scrub speed. At 50 km/h they hold 0.98 g and 0.93 g.

The exotic also reaches 200 km/h in 10.2 s and 250 in 17.0 s, after 784 m.

### Response timeline

All times start at the frame the key is read.

|Input|First effect|Full effect|On release|
|---|---|---|---|
|W|drive torque in the first 1/120 s step|90% of peak acceleration within 0.13 s|lift-off drag next step|
|S, moving forward|brake torque in the first step|90% within 0.08 s|brake torque 0 next step|
|S, at 0.5 m/s or less|reverse torque in the first step|−2 m/s within 0.9 s|lift-off drag|
|A or D at 50 km/h|wheels turn in the first step|63% of steady yaw rate in 0.13–0.20 s for cars, 0.26 box truck, 0.36 bus|rack centres in 0.15 s|
|Full handbrake turn at 60 km/h|rears lock in the first step|5° slide in 0.40–0.54 s for cars, peak at 1.0–1.3 s|grip returns as slip falls|

A press always applies for at least one step. Inputs are not buffered. When W and S are both held, S wins, except in the burnout. Steering from A to D at 70 km/h reverses the turn in 0.17 s (exotic), 0.28 s (compact) and 0.38 s (loaded pickup).

## States and edge cases

|State|Enter|Leave|
|---|---|---|
|Parked|`store()` or never spawned; costs nothing|`spawn()`|
|Resting|rest latch|throttle, a contact above 0.3 m/s, or a released brake on a slope of 3% or more|
|Rolling|any wheel on the ground|all wheels off, or rest|
|Airborne|no wheel touches|first contact|
|Overturned|roll past 60°|roll below 45°|

- **Airborne.** There is no air control. After a 1 m drop at 60 km/h the body stays within 2 cm of ride height after 0.35 s (exotic), 0.82 s (compact) and 1.77 s (loaded pickup). It rebounds once, by at most 13 cm.
- **Kerbs.** Climbing 0.15 m at 40 km/h pitches a car by 2–5° and never lifts all four wheels. A step taller than 0.75R within 0.35 m counts as a wall.
- **Ground.** `phys.plan.floor` is the drawn ground, and today it has no sharp kerb edges: Columbia Street's median rises 5 cm over a metre. `curbs-and-gutters` can add real profiles without changing the sweep.
- **Slopes.** Hickory Street West, at 6.8%, was the steepest driven stretch over 25 m that I found in the map data. With the handbrake, a vehicle moves less than 0.15 m in 10 s. Released in neutral, it rolls.
- **Overturned.** Box corners rest on the ground with stiffness `3·kF` and friction 0.5.
- **Bad numbers.** If any state value is not finite, restore the last good pose with zero velocity, count it in `faults` and continue. If the ground returns a non-finite height, use the last height for that wheel.
- **Leaving.** Exit is allowed below 0.55 m/s, as now. `store()` during a slide, as fast travel does, drops the velocity and keeps the pose upright on the ground plane fitted under four wheels.
- **Entering.** `spawn()` fits the same plane, so the body does not jump. A second `spawn()` returns the live vehicle.
- **Paused or hidden tab.** No time is added.
- **Streaming and reload.** `snapshot()` holds the row id, load, pose, velocities, wheel speeds and gear, 25 numbers. `vehicle-framework` stores it when a vehicle streams out. A snapshot with an unknown row falls back to `compact`; one with bad numbers is spawned at rest. Saving a moving car across a reload, which the game does not do today, belongs to `player-vehicle-persistence`.
- **Time of day** has no effect. **Weather** acts only through surface grip. The multiplier moves by at most 0.5 per second, so a weather change cannot snap a car out of a corner.
- **Condition.** `cond` runs from 0.4 to 1 and scales torque. `grip` and `brake` scales per wheel run from 0 to 1. The wear and damage items set them. A missing wheel has grip 0 and touches at the hub.

## Interfaces

### Provided

In `src/things/vehicle-handling-physics/`, testable in Node:

- `rows: Record<string, HandlingRow>`: the two tables above, typed and frozen.
- `spawn(id, row, {x,z,yaw,speed?,load?,cond?}, world): Vehicle` and `store(id)`.
- `Vehicle.control = {throttle −1…1, brake 0…1, steer −1…1, hand 0…1}`. Negative throttle is reverse.
- `Vehicle.advance(dt)`; `pose`, `velocity`, `spin`, `speed` (signed, forward), `roll`, `pitch`, `rpm`, `gear`, `load01` (engine load 0–1), `shifting`, `resting`, `faults`.
- `Vehicle.wheels[4]`, order front-left, front-right, rear-left, rear-right: `{position, steer, angle, travel, load, slip, slipAngle, contact, surface}`. `vehicle-effects` and `vehicle-audio` read these. A tyre squeals or marks the road when `slip` (the `s` above) passes 1.2.
- `Vehicle.impulse(point, J)` for collisions, and `push(point, F)` for towing and wind.
- Events, sent after the step: `shift`, `land {speed}`, `takeoff`, `lock`, `rest`.
- `attitude(rowId, state, ax, ay, dt)`: the traffic tier, described under Coverage.

### Used

Neither dependency has a spec yet, so their wishlist lines are the contract.

- **vehicle-framework**. Assumption: its data row carries a `handling` row id, places named wheels from `wheels[i]`, and stores the snapshot. Fallback now: the seed mapping under Coverage and the existing `Car` and `RoadCar` objects.
- **physics-and-ragdoll**. Assumption: its rigid bodies offer mass, inertia, force at a point, impulse and a fixed step. Fallback now: `body.ts` in this item, a 6-degree body behind the same calls. The shared body later replaces `body.ts`.
- **World hook**: `{height(x,z), grip(x,z), blocked(), wet()}`. Today they come from `phys.plan.floor`, the surface table, `phys.blocked` and `phys.wet`.

### Existing code

`Driving` stays as the shell for entering, leaving and parking. Only the arithmetic in `step` is replaced.

|Old behaviour|New owner|
|---|---|
|Coast, power, brake and yaw formulas in `Driving.step`|this model|
|`speed` field, written by `cabins.ts:34` and tests|accessor: reads forward speed, writing sets body velocity along the heading|
|`braking` latch from Space, E above 0.55 m/s and `connections.ts:266`|kept: `brake = 1` until `resting`|
|Handbrake|read `input.hand` if present; until `driving-controls-and-camera` adds it, held Shift (`input.run`) is the handbrake|
|`distance`, `moving`, `obstacles`, `impact`|kept; `moving.brake` drives the brake light; `moving.wheel` takes the front-left wheel angle and must fall while driving forward, as in `traffic.ts` (`driving.ts` adds, so the player's wheels spin backwards today)|
|`profile`|kept, with `top` taken from the chosen row's result. `handling()` stays exported for its seeded trim until `vehicle-catalogue` replaces it|
|Ten-point probe against walls, water and buildings|kept as contact points (below)|
|Pedestrian test and `impact` callback|kept, same box and velocity arguments; a hit multiplies velocity by 0.91; without a callback the body stops|
|Traffic contact with `overlap()`|kept; the impulse is applied to the body at the contact point, and `velocity`, `stunned` and `brake` of the other driver change as now|
|Camera yaw follow, 5 s⁻¹|kept until `driving-controls-and-camera`|
|Player teleport to the car each step|kept, once per call, after the last substep|

**Wall contact.** For each probe circle, `Bounds.adjust` returns the pushed-out position. That gives normal and depth. Apply an impulse with bounce 0.15 and friction 0.4, then move the body out by the depth. For water and building footprints, which have no normal, return to the last clear pose and remove the velocity along the line of travel, keeping 18% as rebound, as now.

**Callers that need no edit** because the fields above survive: `cabins.ts`, `connections.ts`, `learning.ts`, `neighbours.ts`, `picnic-view.ts`, `recovery.ts`, `repairs.ts`, `streets-beams.ts`, `traffic.ts`, and the prompt and exit code in `main.ts`. `fleet-world.ts` and `fleet-grade.ts` pose parked cars and stay as they are.

**Tests that must stay green**: `free-roam`, `city-life`, `phillip-exit`, `driver-return`, `traffic`, `traffic-clock`, `fleet-grade`, and the scripts `play.mjs`, `driver-return-play.mjs` and `driver-interrupt-play.mjs`. They step at 1/72 s, which the accumulator accepts. In `free-roam`, the top-speed assertion compares with `drive.profile.top`, which now comes from the row. Loosen no other assertion. No saved value or cache depends on the old arithmetic.

### QA tools

Milestone 1 adds `walk.handling`, only on pages opened with `?qa`. `capture-harness` replaces it later.

- `clear()`: empties `traffic.cars`, sets each lane's `entering` to 1000 and hides residents.
- `spawn(row, {x,z,yaw,lift,speed,velocity,load,seat,lock})`: `lift` is metres above ride height, `lock` stops horizontal motion, and `seat: true` puts the player in the vehicle with the normal chase camera (distance 7.15, pitch 0.31). Rows without a mesh use the closest existing body plus a wireframe box of the row's size.
- `play(id, script, seconds)`: script lines are `[from, to, control]`. `line: {x,z,yaw}` steers by `clamp(−4·heading error − 0.08·metres right of the line, −1, 1)`; `hold: km/h` sets throttle to `clamp(0.6·error in m/s + 0.15, 0, 1)`.
- `log(id)`: one sample per 1/120 s step, and events with times.
- `view({x,y,z,yaw,down,fov} | null)`: a fixed camera. `down` is degrees below level.
- `grip(value | null)`: forces the surface multiplier.
- `bench(row, load)`: runs the results table on an analytic flat pad. The same function runs in `tests/vehicle-handling.test.mjs`.

## Coverage

All vehicles on the map use a row. Until `vehicle-catalogue` assigns them, take the row from the existing body and seeded `handling()` trim:

|Body|Electric, 18%|Worn, 16%|Rare|Rest|
|---|---|---|---|---|
|0 sedan|`ev`|`oldsedan`|–|`compact`, 66%|
|1 utility|`ev`|`crossover`, cond 0.8|–|`crossover`, 66%|
|2 hatch|`ev`|`oldhatch`|–|`compact`, 66%|
|3 sport|`ev`|–|`exotic`, 12%|`coupe`, 70%|

The seed's 0.93–1.07 condition factor scales torque and brake, so two cars of one row still differ. `roadster`, `minivan`, `pickup`, `boxtruck` and `bus` have no enterable vehicle in the current game. They ship tested and wait for the catalogue.

**Tiers.**

- Full model: the player's vehicle, always, and up to 11 more that ask for it. `traffic-driver-ai` will use it for cars near the player; nothing else asks today.
- Attitude tier: every driver in `traffic.visible` (up to 38 cars were live while I checked the places below). It never changes where cars go. It measures forward and sideways acceleration from the driver's motion, smoothed over 0.15 s and clamped to ±1.2 g, and drives two damped springs. Target roll is the row's `roll` per g, outwards. Target pitch is `m·g·(h − hp)/(2·(kF·A² + kR·B²))` radians per g, where `hp` is the drive-force height; for the compact that is 1.6° per g. Frequency is the mean of the front and rear values, damping is `zeta`. They rotate `driver.matrix` about the CG before `motors.drive`.
- Parked cars: no cost.

The model works on every street, lot and lawn, and needs no placement data.

## Art direction

This item has no model, texture or material. What shows is motion. In `src/motors.ts` the shader already finds wheel vertices through `_axle`. Add two instanced attributes, `_travel` (four values, metres) and `_steer` (radians), zero for every car that does not set them. This adds no draw calls and at most 20 bytes per instance. `Car.x/z` is the mesh centre, so put the middle of the row's wheelbase there, not the CG. Mesh axles then differ from row axles by up to 0.2 m, so interpolate travel along the body. The wireframe box appears only under `?qa`. As a reference, render beside parked cars posed by `fleet-grade.ts`: tyres touch the ground within 2 cm.

## Milestones

```json
[
 {"title":"Handling rows, rigid body, fixed step and QA tools","goal":"Type the row schema with the exotic, compact and bus rows, add the fallback body with its 120 Hz accumulator, and add walk.handling, shown by a wireframe box thrown over the lot."},
 {"title":"Swept wheels, springs, dampers and anti-roll bars","goal":"Carry the body on four swept wheels over the real ground, so a dropped vehicle lands once and settles at ride height."},
 {"title":"Tyre grip curve and steering","goal":"Add combined slip, load sensitivity, the wheel speed solve, the steering limit and the rack, so a vehicle spawned at speed corners at its grip limit and leans outwards."},
 {"title":"Brakes, ABS, handbrake and the rest latch","goal":"Add braking with ABS, handbrake lock, dive, and standing still on flat ground and slopes at exactly zero speed."},
 {"title":"Engines, gearbox, motor and driven wheels","goal":"Add torque curves, launch, shifts, reverse, drive split, slip caps, the burnout and the ev row, so launches match the results table."},
 {"title":"Air drag, top speed, lift-off drag and slide catch","goal":"Add drag, downforce, governors, lift-off drag and yaw damping, so top speeds match and a handbrake turn swings and recovers."},
 {"title":"Player car runs on the model","goal":"Replace the arithmetic in Driving.step, keep its public fields, port wall, traffic and pedestrian contacts, and keep every listed test green."},
 {"title":"All twelve rows and loads","goal":"Enter the remaining rows and the load transform and pass the whole results table in one Node test."},
 {"title":"Surfaces, kerbs, visible wheels and roll-over","goal":"Connect surface and weather grip, kerb and wall steps, steered and travelling wheels in the motors shader, and rocking upright."},
 {"title":"Every vehicle on the map, traffic lean and performance","goal":"Map every existing car to a row, give visible traffic lean and pitch from its row, and meet the frame budget with twelve full vehicles."}
]
```

## Acceptance checks

**Places**, all visited in the current game on 2026-12-22 (metres east x, south z, yaw in radians):

- LOT: open asphalt, start x −20, z −952, yaw −1.5708 (facing east). Clear asphalt for 46 m around (14, −940).
- RUN: Columbia Street West, start x −1309.12, z −48.95, yaw −1.1157. Clear for 1,370 m. Use `line` with these values.
- HILL: Hickory Street West, x 705.8, z −758.2, yaw 2.0592, facing uphill at 6–7%.
- MEDIAN: grass on Columbia Street West, x −1040.8, z −187.1, yaw −1.1157.
- PLAZA: beside a parked car at `walk.go(258.817325, −246.919818, 2.061, 0.3)`.

**Cameras** (x, y, z; yaw; down; field of view):

- CHASE: the normal player camera through `seat: true`.
- LOT-WIDE: 14, 38, −880; 0; 28.6°; 60°. LOT-LOW: −8, 9.6, −934; −0.615; 2.8°; 45°.
- RUN-START: −1270, 8, −76; 2.176; 1.8°; 50°. RUN-SIDE: −868, 11, −249; 1.571; 3.6°; 55°.
- HILL-SIDE: 699, 13.5, −747; −0.546; 7.4°; 50°. MEDIAN-WIDE: −1022, 10, −180; 1.571; 10.9°; 55°.

**Every check** starts with `?qa`, waits for `body.ready` and the terrain promise returned by `walk.go`, then calls `walk.freeze()`, `walk.waterloo.set({sky:'Clear', minute:780})` (13:00) and `clear()`, unless it names other weather or time. Frames advance by 1/60 s. Vehicles without a spawn speed settle for 1 s with the brake on before script time 0. The model has no random draws. Tolerance is ±6%, and ±0.5° on angles, unless a check says otherwise.

1. Milestone 1, wide view. LOT, LOT-WIDE. Spawn `compact` at (14, −940) as a box 1 m above ride height with velocity 10 m/s east and 5 m/s up. It returns to its launch height after 1.02 s, 10.2 m further east, and peaks 1.27 m above launch, each within 0.04.
2. Milestone 1, player view. Repeat check 1 with `seat: true` and CHASE. The box stays in frame and moves at most 0.20 m per 1/60 s frame.
3. Milestone 1, edge case. Repeat check 1 advancing by 1/30, 1/60, then alternating 0.004 and 0.080 s. After 120 simulated steps the three poses agree to 0.001 m. Then set one velocity to NaN: `faults` becomes 1 and the box holds its last pose.
4. Milestone 2, player view. LOT, CHASE. Spawn `compact` with `lift: 1, lock: true`. The body rebounds once, by at most 0.13 m, and is within 2 cm of ride height 1.0 s after contact. From 3 s after contact it moves under 1 mm in 5 s.
5. Milestone 2, wide view. LOT-LOW. Drop `exotic`, `compact` and `bus` as in check 4 at x 4, z −951, facing south, one run each. They stay within 2 cm after at most 0.5, 1.0 and 1.8 s, in that order.
6. Milestone 2, edge case. HILL, HILL-SIDE. Spawn `compact` with `lock: true`. Its pitch settles at 3.8° nose up, each tyre is within 2 cm of the ground, and the four loads sum to its weight within 1%.
7. Milestone 3, wide view. LOT, LOT-WIDE. Spawn at 50 km/h, straight for 1 s, then `steer: 1` for 8 s, no engine. `exotic` peaks at 1.2–1.4 g and `compact` at 0.95–1.15 g. Both curve right (south), lean left and stay on asphalt.
8. Milestone 3, player view. The same `compact` run in CHASE. The body visibly leans away from the turn, and yaw rate reaches 63% of its steady value 0.10–0.20 s after steering starts.
9. Milestone 3, edge case. On the bench pad, `compact` at 50 km/h, full steer for 0.1 s then centred: heading changes 4–6° and the car then runs straight, with yaw rate under 0.5°/s after 1 s. With `steer: 0` for 10 s, sideways drift is under 1 cm.
10. Milestone 4, player view. LOT, CHASE. Spawn at 50 km/h and brake fully at once. `compact` stops in 11.1 m and `exotic` in 8.0 m. The nose dips and returns once. Speed reads exactly 0 within 0.4 s of stopping.
11. Milestone 4, wide view. HILL, HILL-SIDE. `compact` holds with `hand: 1` for 10 s and moves under 0.15 m. Released, it rolls backwards at 4.5–6.5 km/h after 5 s.
12. Milestone 4, edge case. Bench pad, 80 km/h, full brake and `steer: 0.5` together for 1 s. No front wheel slip ratio goes below −0.12, and heading changes by more than 12° to the right.
13. Milestone 5, wide view. LOT-LOW. From x −10, z −951, yaw −1.5708, full throttle for 2 s, one run each: `ev` reaches 53 km/h, `exotic` 73 and `bus` 20, squatting in view.
14. Milestone 5, player view. RUN, CHASE. `compact`, full throttle for 10 s: 50 km/h at 3.6 s and 100 km/h at 10.0 s. Each `shift` event starts a gap of 0.30 s with no forward pull. The same run in `ev` has no gap and passes 100 km/h at 4.3 s.
15. Milestone 5, edge case. Roll `compact` forward at 20 km/h and hold S for 20 s, sent as brake above 0.5 m/s and reverse below, on the bench pad: it stops within 0.8 s, reaches −2 m/s within a further 0.5 s, and never passes −45 km/h.
16. Milestone 6, wide view. RUN, RUN-SIDE. `exotic`, full throttle. It reaches 200 km/h at 10.2 s and 250 km/h at 17.7 s, 827 m from the start, then brakes from the 1,000 m mark and stops by 1,200 m, within 0.5 m of the line.
17. Milestone 6, player view. LOT from z −925, CHASE, 60 km/h. `compact`, `hand: 1, steer: 1` for 0.9 s, then nothing until 3 s. Heading changes 65–90° to the right, the slide peaks at 25–40° between 1.0 and 1.4 s, and the car ends rolling straight at 20–32 km/h.
18. Milestone 6, edge case. Bench pad for 120 s at full throttle: `exotic` ends at 326 km/h, `ev` holds 217 within 2, `bus` 100 within 2. With no input, `compact` slows from 50 to 30 km/h in 7.1 s.
19. Milestone 7, player view. PLAZA. Press E, choose "Get keys", hold S for 84 frames of 1/72 s, release, press E, wait 48 frames, press E. The car reverses over 1 m, brakes to 0, and the player gets out. `play.mjs` passes unchanged.
20. Milestone 7, wide view. RUN, RUN-START. Park a second car 60 m along the line, sideways, as a `traffic.obstacles` driver with velocity 0. Drive `compact` into it at full throttle. The bodies never overlap by more than 0.05 m, the player's car slows by at least 40% in one step, and S then backs it away by more than 2 m in 2 s.
21. Milestone 7, edge case. LOT, CHASE. Drive at 30 km/h into the row of parked cars near (−46, −950), from (−20, −945) with yaw 1.79. The car stops or slides along, never enters another car, and `drive.speed` never jumps by more than 40 km/h. Fast travel from mid-slide leaves `drive.car` undefined and the car parked upright.
22. Milestone 8, wide view. LOT, LOT-WIDE. `hold: 50`, straight 1 s, then `steer: 1` for 8 s. Mean roll after 4 s: `exotic` 1.5°, `compact` 3.6°, `oldhatch` 4.2°, `pickup` 3.9°, `pickup` with 800 kg 4.6°, `bus` 4.5°.
23. Milestone 8, player view. LOT, CHASE, `pickup` with 800 kg at 60 km/h: `steer: 0.6` for 0.5 s, `−0.6` for 0.5 s, then 0. After release the body rocks back past level once, with a second peak of 1.5–2.7°, and is under 0.3° after 0.8 s. The `exotic` is under 0.3° after 0.4 s with no visible second peak.
24. Milestone 8, edge case. `node --test tests/vehicle-handling.test.mjs` passes the results table for all 14 lines within 6%, repeats four of them at 60 and 240 Hz within 2%, and confirms that no row lifts a wheel under full steer on the flat pad.
25. Milestone 9, wide view. MEDIAN, MEDIAN-WIDE. `compact` at 50 km/h, full brake on grass, stops in 16 m, against 11.1 m in check 10, and stays within 5° of its heading.
26. Milestone 9, player view. LOT, CHASE, sky `Rain`, 21:00, after `gfx.air.wetness` reaches 0.95. `compact` stops from 50 km/h in 14 m and corners at 0.67 g at `hold: 50`. With `grip(0.3)` it stops in 34 m.
27. Milestone 9, edge case. Bench pad with a 0.15 m step 10 m ahead, 40 km/h. Every row climbs it, pitches 2–5°, and never has four wheels off the ground. A 0.30 m step stops `compact` as a wall. Spawned on its roof at LOT, holding D rights the car within 6 s.
28. Milestone 9, player view. LOT, camera at −14, 8.6, −948, yaw 0.98, down 4°, field of view 45°. `compact` stands with `steer: 1`: the front wheels turn 35° right, the rears stay straight and all tyres touch the ground within 2 cm.
29. Milestone 10, wide view. RUN, RUN-START, without `clear()`, for 60 s at 13:00. Traffic noses dip when cars brake and lean outwards in turns. Positions match a run with the attitude tier off to 0.001 m.
30. Milestone 10, player view. For the 200 seeded cars used in `free-roam.test.mjs`, every car gets a row, all rows in the Coverage table appear, and a repeat gives the same rows. At PLAZA, enter the car and drive with CHASE: the speed prompt still works.
31. Milestone 10, edge case and performance. LOT, 12 full vehicles driving circles at `hold: 40`, on an Apple M1 with 8 GB at 1440 × 900. Handling takes at most 0.8 ms per 1/60 s frame on average and 2 ms at the 99th percentile over 60 s. The attitude tier for 120 vehicles takes at most 0.1 ms. No draw calls are added, and memory does not grow after the first 10 s. The prototype measured 17.4 µs per vehicle step, or 0.42 ms for this load.

## Out of scope

- Key shaping, cameras, touch pedals, handbrake key: `driving-controls-and-camera`. Assist settings: `difficulty-and-assists`.
- Traffic decisions: `traffic-driver-ai`. Names, shares and more rows: `vehicle-catalogue`. Tuning: `vehicle-modification-shops`.
- Grip per material and winter tyres: `ground-material-behaviour`, `winter-driving-traction`. Kerb shapes: `curbs-and-gutters`.
- Smoke, marks and spray: `vehicle-effects`. Sound: `vehicle-audio`. Speedometer: `vehicle-hud`.
- Damage and wear: `vehicle-damage-and-deformation`, `tyres-wheels-and-mechanical-damage`, `vehicle-condition-and-wear`.
- Struck people and objects: `struck-by-vehicle`, `vehicle-impacts-with-street-objects`.
- Other vehicle kinds: `motorcycle-riding`, `bicycle-riding`, `trailers-and-towing`, `vehicles-in-water`.
- Fuel: `fuel-and-refuelling`. Saving the player's car: `player-vehicle-persistence`.
