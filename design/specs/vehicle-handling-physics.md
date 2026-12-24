# Wheel, suspension and tyre model with per-vehicle handling

## Summary

Every road vehicle runs on one model: a rigid body from `physics-and-ragdoll` standing on four swept wheels, each with a spring, a damper, a share of an anti-roll bar and a tyre grip curve. An engine or motor, a gearbox, brakes and air drag act through those tyres. A vehicle is one row of numbers and no vehicle has its own code. Eleven rows and two reference loads ship. The rare sports car reaches 250 km/h in 17 s and corners with under 2° of roll, the 2006 hatchback needs 48 s to reach 150 km/h and stops gaining at 165, the electric crossover reaches 50 km/h in 1.9 s from a light, the loaded pickup rolls 5.7° and rocks back past level, and the city bus leans about 4° in a turn. The player's car stops using the acceleration and yaw request in `Cars.request`. Traffic keeps its lane steering and stands on the same springs, so it leans and dives with the numbers of its own row.

## References

"Prototype" means a throwaway JavaScript version of this model, run for this spec on 23 December 2026 on an analytic pad at the solver's 1/120 s step. "Counted" means I decoded the clip and counted frames. Pages without a date were read on 23 December 2026. Anything not tied to a source below is chosen.

GTA V clips:

- [GTA drift with on-screen speed](https://tenor.com/view/grand-theft-auto-drift-gta-car-drive-gif-17582486), 22 June 2020, 120 frames at 0.06 s. Frame 5 reads 113 mph and frame 13 reads 86 mph: 12.07 m/s in 0.48 s, or 25 m/s². Frames 24 to 64 fall from 72 to 27 mph while sliding: 20.1 m/s in 2.4 s, or 8.4 m/s². Frames 97 to 117 climb from about 25 to 44 mph on the exit. Rotation shows from frame 12 to 14 and the slide angle peaks at frames 22 to 24, which is 0.48 to 0.72 s later. Take the shape: hard braking first, a slide that costs less speed than braking, then drive out. The speed display is part of the clip and its update delay is unknown.
- [Police car corner](https://tenor.com/view/gta5-gta-v-police-car-drift-gif-22112729), 26 June 2021, 20 fps. Rotation starts at frame 28 (1.40 s), the slide peaks at frames 40 to 44 (2.0 to 2.2 s) and the car is straight at frames 62 to 64 (3.1 to 3.2 s). Take 0.6 to 0.8 s from first rotation to peak and about 1.7 s for the whole slide.
- [Taxi corner](https://tenor.com/view/gta5-taxi-drift-cd02gifs-gif-27654335), 6 March 2023, 20 fps. Rotation starts at frame 24 (1.20 s), peaks near frame 36 (1.80 s) and ends at frames 56 to 58 (2.8 to 2.9 s). It agrees with the police car. The clips show no pad or key display, so they do not give the delay from press to rotation, and either car may be modified.
- [Police car jump](https://tenor.com/view/gta5-cop-car-stunt-spin-gif-20783248), 17 March 2021, 20 fps. The car touches down at frame 116 tilted about 25° and is level by frame 120 (0.20 to 0.25 s). No second bounce shows through frame 142. Take the single, quick settle.

GTA V handling data and guides:

- [GTACars](https://gtacars.net/gta5/blista) lists the game's handling values per vehicle. I read [Adder](https://gtacars.net/gta5/adder), [Zentorno](https://gtacars.net/gta5/zentorno), [Futo](https://gtacars.net/gta5/futo), [Baller](https://gtacars.net/gta5/baller), [Bison](https://gtacars.net/gta5/bison), [Raiden](https://gtacars.net/gta5/raiden) and [Bus](https://gtacars.net/gta5/bus) as well. Peak grip runs from 1.45 (Bus) to 2.65 (Zentorno), sliding grip is 0.82 to 0.96 of peak, front brake share is 0.45 to 0.65, and the electric Raiden has one gear. Take the spread between classes and the high sliding grip. Do not take the grip values, which are about twice real ones.
- [GTACars glossary](https://gtacars.net/gta5/glossary): a gear change lasts 0.9 s divided by the shift rate. Rates of 6, 1.7, 1.3 and 1 give 0.15 s (Zentorno), 0.53 s (Blista), 0.69 s (Bison, Boxville) and 0.90 s (Bus). Take these gaps. They are derived from data, not counted.
- [Handling tools guide](https://eddlm.github.io/Handling-Tools/guide): no power during a shift, drag grows with the square of speed, and grip falls as load on a tyre rises.
- [Handling guide by ikt](https://ikt32.github.io/scripts-updates/handling-guide), © 2026: the stock slip angles of about 20° make steering vague and late. Take the lesson and peak at 7 to 8°.

Real vehicles, for the rows:

- [Porsche 911 GT3 (992)](https://www.auto-data.net/en/porsche-911-992-gt3-4.0-510hp-pdk-42482), 2021 to 2024: 1,435 kg, 470 Nm, 9,000 rpm, drag coefficient 0.34, 0–100 km/h in 3.4 s, 318 km/h. [Car and Driver](https://autos.yahoo.com/2022-porsche-911-gt3-leaves-220100613.html), 1 June 2021, measured 1.11 g. Basis of `exotic`.
- [Chevrolet Aveo hatchback 1.6](https://www.auto-data.net/en/chevrolet-aveo-hatchback-1.6-i-16v-106hp-14423), 2003 to 2007: 1,090 kg, 145 Nm, 106 hp, 175 km/h new. Basis of `hatch06`.
- [Honda Civic sedan 1.8 automatic](https://www.auto-data.net/en/honda-civic-viii-sedan-1.8-i-vtec-16v-140hp-automatic-12216), 2006 to 2011: 1,228 kg, 174 Nm, 0–100 in 9.3 s, 200 km/h. Basis of `sedan`.
- [Toyota RAV4 2.5 AWD](https://www.auto-data.net/en/toyota-rav4-v-2.5-200hp-awd-automatic-37812), 2019 to 2021: 1,680 kg, 243 Nm, 0–100 in 8.5 s, 200 km/h. Basis of `suv`.
- [Ford Mustang GT automatic](https://www.auto-data.net/en/ford-mustang-vi-facelift-2017-gt-5.0-ti-vct-v8-460hp-selectshift-32137), 2017 to 2021: 1,693 kg, 569 Nm. Basis of `coupe`.
- [Dodge Caravan 3.6](https://www.auto-data.net/en/dodge-caravan-v-facelift-2011-3.6-v6-287hp-automatic-30987), 2011 to 2020: 2,050 kg, wheelbase 3.078 m, 353 Nm, 6 gears. Basis of `minivan`.
- [Ford F-150 5.0 4×4 test](https://autos.yahoo.com/2018-ford-f-150-5-214000434.html), 2 February 2018: 5,284 lb (2,397 kg), wheelbase 145 in (3.683 m), 542 Nm, 0–60 mph in 5.9 s, governor at 107 mph (172 km/h), 0.80 g. Basis of `pickup`.
- [Tesla Model Y test](https://news.yahoo.com/tested-2020-tesla-model-y-154300730.html), 2020: 4,439 lb (2,013 kg), 0.94 g. Basis of the mass and grip of `ev`.
- [Nova Bus LFS](https://en.wikipedia.org/wiki/Nova_Bus_LFS): wheelbase 244 in (6.20 m), length 40 ft, width 102 in, height 124 in. Basis of the size of `bus`. I found no page that states its engine torque or diesel weight, so both are chosen.

Current game: `src/things/physics-and-ragdoll/` (`cars.ts`, `wheels.ts`, `road.ts`, `car-lab.ts`), `src/driving.ts`, `src/road-contact.ts` and `src/motors.ts`, read and run at shared revision 184390a0.

## Player experience

**Pulling away.** The player presses W in an ordinary sedan. The nose rises about 1.4° and the car moves in the same frame. At 69 km/h the pull stops for half a second while the gearbox changes up. The electric crossover gives one hard shove with no gaps and is 14 m ahead of the sedan after three seconds.

**Turning.** A 0.1 s tap of D at 50 km/h turns the nose about 4°. Holding D brings the car to its grip limit, and the body leans to the outside and stays there. The sports car stays level. The old sedan heels over 5° and pushes wide. The loaded pickup leans almost 6°, and when the player lets go it swings back past level once before it settles.

**Braking.** S pitches the nose down. The car still steers under full braking. At rest the nose comes up once, and the car stands still, including on a hill.

**Sliding.** Space pulls the handbrake. With full steer at 60 km/h the tail starts to come round after half a second and the slide peaks a second after the press. Releasing Space at 0.8 s leaves a sedan pointing about 75° to the right and rolling out of the corner.

**Landing.** The wheels reach the ground first, the body sinks onto its stops and comes up once.

**In a good version** the player knows within one corner which vehicle they are in. Grip fades past the limit and never vanishes, so every slide can be caught. **A bad version** shows any of these: the car pivots about its centre like a tank; the body never leans, or leans into the turn; it bounces two or three times after a curb; it creeps on slopes or shivers at rest; it flips from steering alone on flat road; a front-drive car swings its tail under power; the wheels do not turn with the steering; the car jumps in height when the player gets in.

## Behaviour and numbers

### Conventions

Units are metres, kilograms, seconds and radians unless a column says otherwise. x is east, z is south and y is up. A vehicle faces its local −Z, and yaw `a` faces (−sin a, −cos a). `steer` +1 is right and lowers yaw. g is 9.81 m/s² and air density is 1.2 kg/m³. Wheels are numbered 0 front left, 1 front right, 2 rear left, 3 rear right, as in `wheels.ts`. `clamp` and `lerp` have their usual meaning.

### Step

The model runs once per wheeled body in each 1/120 s solver step, at the point where `Cars.before` calls `suspension` and `tyreForces` today. It never has its own clock. The order within a step is: read the control, release the rest hold, move the rack, run the gearbox, sweep four wheels, find four loads, solve four wheel speeds and tyre forces, add air forces and slide catch, then test for rest. Every wheel reads the other wheels' speeds from the start of the step, because updating them in turn makes a straight launch drift.

### Body

- `wb` is the wheelbase and `front` the static share of weight on the front axle. The centre of gravity (CG) is `A = wb·(1 − front)` behind the front axle, `B = wb·front` ahead of the rear axle and `h` above the ground.
- Inertia about the CG: pitch `m·A·B`, yaw `1.05·m·A·B`, roll `m·(0.39·track)²`. For `sedan`, A = 2.72 × 0.40 = 1.088 m, B = 1.632 m, pitch 1,305 × 1.088 × 1.632 = 2,317 kg·m², yaw 2,433 and roll 1,305 × (0.39 × 1.49)² = 441.
- The mesh origin is the ground point halfway between the axles, so the CG sits at (0, h, A − wb/2) in vehicle axes. For `sedan` that is 0.272 m ahead of the origin.
- The collision box stays as `chassis()` builds it. Only the mass properties change. The box centre is 0.83 m up in the current sedan, which is why the CG must be set separately. With that high centre the current game rolls its sport body onto its roof when I hold full right from 50 km/h on open asphalt.
- `m` is kerb weight plus one 75 kg person. An empty parked car keeps the same mass (chosen, so that getting in never moves the body).

### Suspension

- Sweep each wheel with `Road.sample`, from full bump to full droop. `z` is compression from the static ride height, positive upwards. The value passed on is `0.2 + z`, which is what `Cars` and the shader already expect.
- With corner mass `mc` equal to the axle's static load divided by 2g, the spring is `k = (2πf)²·mc` and the damper is `c = 2ζ√(k·mc)`, times 0.8 in compression and 1.2 in extension. For `sedan` front: mc = 1,305 × 0.60 / 2 = 391.5 kg, k = 32.5 kN/m, c = 2.35 kN·s/m.
- Load `N = N0 + k·z + c·ż + bar·(z − z of the opposite wheel) + stop`, then clamp to 0 to 5·N0. `N0` is the static load. The clamp at 0 comes after every term, so a wheel never pulls the car down.
- Anti-roll: the `roll` column is steady roll in degrees per g. Total roll stiffness is `m·g·h·(1/roll + 1)` with roll in radians. The springs supply `(kF + kR)·track²/2`, and the bars supply the rest, never below 0. Divide bar stiffness by track² and give 58% to the front.
- Stop: past 80% of `bump` add `12·k·excess` while compressing and 10% of that while extending, which removes the second bounce. At full `bump` with the wheel still closing at speed `u`, raise the load to `u·mc/dt`, limited to 12·N0. This is the hard stop.
- A wheel beyond `droop` carries no load. An opposite wheel in the air counts as `−droop` in the bar term.

### Tyres

For each loaded wheel take ground-relative speed along (`vl`) and across (`vs`) the wheel's own heading, projected on the contact plane. If a body supports the wheel, subtract that body's velocity at the contact.

- `V = max(|vl|, 3)`. Slip along is `sx = (ωR − vl)/(V·srPeak)`. Slip across is `sy = −vs/(V·tan(saPeak))`. Combined `s = √(sx² + sy²)`. If s is below 1e−9, both forces are 0.
- Grip curve: `G = 1.5s − 0.5s³` up to s = 1, then `slide + (1 − slide)/(1 + ((s − 1)/1.5)²)`. G(0) = 0, G(1) = 1, G(2.5) = 0.93 with `slide` 0.86, and it approaches 0.86. It never exceeds 1 and never reaches 0 in a slide.
- Force is `μ·rear·cond·surface·load·N·G`, shared between the two directions in proportion to sx and sy. For the split only, clamp sx to ±2.5, or to −5 on a rear wheel under the handbrake. A locked wheel therefore keeps some side grip.
- `load = clamp(1 − 0.08·(N/N0 − 1), 0.7, 1.15)`. `rear` applies to rear wheels only and makes the front let go first.
- Rolling resistance is `0.012·N` on asphalt and paving, 0.03 on gravel, 0.04 on snow and 0.05 on grass, times `clamp(vl/0.5, −1, 1)`.
- Wheel speed is solved implicitly: find ω with `ω = ω0 + dt/I·(T − R·Fx(ω) − brake)`. Bracket ω between −400 and 1,400 rad/s and bisect 24 times (error below 0.0002 rad/s). The difference of the two sides is continuous and changes sign inside the bracket, because Fx is limited by grip and `dt·R·μN/I` is at most a few tens of rad/s, so a root always exists. `I` is wheel inertia, plus `Ie·ratio²/driven wheels` on a driven wheel while the clutch is closed.
- Brakes oppose motion. If the brake torque can hold ω at 0 for this step, ω is 0. Otherwise solve with the brake torque pointing against the rotation. At zero slip with no torque the solve returns ω0 unchanged.

### Surface grip

Kind comes from `floorType()` in `src/sound.ts`; wetness, snow depth and ice come from the environment sample at the contact point. `ground-material-behaviour` replaces this table when it ships.

|Kind|Dry|Wetness 1|
|---|---|---|
|asphalt|1.00|0.75|
|paving, concrete|0.95|0.70|
|gravel|0.65|0.58|
|grass|0.55|0.38|
|any other|0.80|0.60|

Interpolate by wetness, then move towards 0.30 by `clamp(snowDepthM/0.03, 0, 1)`, then towards 0.12 by `ice`. There are no thresholds. Clamp to 0.05 to 1.2. Sample each wheel every 12 steps, and let the value in use move by at most 4 per second, so crossing from asphalt to grass takes 0.11 s. All are chosen from the prototype's stopping distances: `sedan` stops from 50 km/h in 9.9 m dry, 11.7 wet, 15.7 on grass, 28.1 on snow and 65.8 on ice.

### Steering

- The full-steer angle is `min(lock, atan(wb·0.95·μ·g/v²) + 0.85·saPeak)`, with v the forward speed. It equals `lock` at rest. For `sedan` it is 28.7° at 30 km/h, 15.0° at 50, 10.0° at 80 and 8.0° at 130. Full steer therefore reaches the grip limit at any speed without going far past it.
- The rack moves the steer fraction at `1/rack` per second towards the input.
- Drawn front wheels turn by the same angle.

### Drivetrain

- `drive` is the front share of torque: 1 front, 0 rear, between is all-wheel. Left and right share equally, with a coupling of `0.006·|axle torque|` Nm per rad/s of speed difference, never more than the wheel's own torque plus 50 Nm.
- Torque is `throttle·curve(rpm/redline)·T·conv·gear·final·eff`. Curves are fraction of redline : fraction of T, joined by straight lines. `na` 0:.45 .25:.68 .5:.88 .7:1 .88:.95 1:.85. `ice` 0:.55 .25:.80 .5:.96 .62:1 .8:.97 1:.86. `diesel` 0:.55 .3:.9 .5:1 .65:1 .85:.86 1:.70. From 1.00 to 1.02 of redline, torque falls linearly to 0. That is the limiter.
- Wheel rpm is the driven wheels' mean speed, weighted by `drive`, times gear, final and 30/π. Engine rpm is the larger of wheel rpm and `lerp(idle, launch, throttle)`. `conv` applies in full at zero wheel rpm and falls linearly to 1 when wheel rpm reaches that launch value.
- Shifts use road rpm, which is forward speed over R times the ratio, so wheelspin cannot cause one. Change up above `lerp(0.42, 0.97, throttle)·redline`. At throttle 0.9 or more, also require that the next gear beats air drag plus `0.012·m·g`. Change down when the lower gear would sit below 0.8 of the change-up value and below 0.9 of redline. Torque is 0 for `shift` seconds, or 0.6 of that on a change down.
- Reverse uses ratio 3.3 in every combustion row and 0.6 of forward torque in `ev`. Reverse torque is 0 above 45 km/h, bus 15.
- `ev`: torque is `min(660 Nm, 300 kW/ω)` through 9.0:1 with one gear.
- Drive slip is capped at `spin·srPeak`, a built-in traction control.
- With throttle under 5% and the engine running, drag the driven wheels by 0.07·m·g·R in total, `ev` 0.10, scaled by `clamp(v/3, −1, 1)`.
- Burnout: with throttle and brake both above 0.5, below 1.5 m/s, in a combustion row with `drive` 0 and `front` of 0.50 or more, only the front wheels brake and the slip cap is 30·srPeak. The `coupe` creeps 0.57 m in 3 s with its rear wheels at 36 km/h. In every other case a brake above 5% cuts the throttle.

### Brakes, handbrake and rest

- `brake` is braking torque expressed as deceleration in g of the row's own mass, split by `split` to the front. ABS holds slip at `−srPeak` above 1.5 m/s.
- The handbrake puts `2·μ·N0·R` Nm on each rear wheel with no ABS, and opens the clutch to the rear axle. For `sedan` that is 2 × 1.1 × 2,560 × 0.34 = 1,915 Nm. At 60 km/h the wheel turns at 49 rad/s with inertia 1.3, so it stops in at least 1.3 × 49 / 1,915 = 0.033 s with no tyre torque, and in at most 1.3 × 49 / (1,915 − 1,005) = 0.070 s against peak grip. The prototype gives 0.067 s.
- Rest hold: when total speed and spin are both below 0.15 (m/s, rad/s) with a brake or the handbrake on, throttle under 5% and at least three wheels loaded for 0.1 s, set all ω to 0. Each tyre then supplies `N/g·(g_up − 0.5·vp/dt)` projected on the ground plane and limited to its grip, where `vp` is the contact velocity. This cancels gravity along a slope exactly. Reported speed reads 0 below 0.005 m/s. Throttle of 5% or more, or releasing every brake, ends the hold before any force is computed in that step.
- With no pedals pressed, the player's car on ground flatter than 3% also uses the hold, so it does not wander. On steeper ground it rolls.

### Air, slide catch and righting

- Air drag is `0.6·CdA·|va|·va`, with `va` the velocity relative to the wind, applied at the CG. Only `exotic` has downforce: `0.6·0.8·v²` N, applied 40% of the wheelbase behind the front axle.
- Slide catch: with three wheels loaded above 4 m/s, add yaw torque `−3·Iyaw·yaw rate·clamp((β − limit)/10°, 0, 1)`. β is the angle between heading and travel, and `limit` is 14°, or 60° with the handbrake on.
- Righting: with roll past 60° and speed under 2 m/s, holding A or D adds roll torque of 1.3·m·g·half width towards that side until roll is under 45° (chosen, so nobody is stranded; tipping a box off its roof needs 1.0·m·g·half width, and off its side less). It works with the engine off.
- Air control input is accepted but nothing sends it: `air {pitch, roll}` from −1 to 1 adds up to 2 rad/s² with no wheel loaded. `driving-controls-and-camera` decides whether a key uses it.

### Loads

A load is `{id, kg, at:[x, y, z]}` in vehicle axes from the mesh origin. The model combines loads with the row by the parallel-axis rule, giving a new mass, CG and inertia. Springs, dampers, bars and brakes keep their empty values, so a loaded truck sags, wallows and stops later. Each occupant after the first is 75 kg at their seat. Loads are clamped to 40% of row mass in total and refused if not finite or negative. Two reference loads exist: pickup, 800 kg at 3.4 m behind the front axle and 1.15 m up; bus, 3,000 kg (40 people) at 3.3 m and 1.45 m.

### The rows

The seven rows that the current four car meshes use take their wheelbase, track and radius from those meshes: axles at ±1.36 m, track twice (half width − 0.16), radius 0.34. `vehicle-framework` replaces them with its own wheel centres when it ships a body. Units are kg, m, degrees (`sa`, `roll` per g, `lock`), Hz (`f` front/rear), g (`brake`), m² (`CdA`), km/h (`gov`).

|Row|m|wb|front|h|track|R|μ|slide|sa|sr|rear|f|ζ|roll|bump/droop|brake|split|CdA|gov|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`exotic`|1510|2.72|0.41|0.45|1.52|0.34|1.5|0.9|7|0.1|1.1|2.2/2.4|0.45|1.3|0.08/0.09|1.4|0.62|0.7|-|
|`coupe`|1770|2.72|0.54|0.5|1.52|0.34|1.2|0.86|8|0.11|1.06|1.75/1.85|0.35|2.4|0.1/0.1|1.18|0.66|0.78|250|
|`sedan`|1305|2.72|0.6|0.54|1.49|0.34|1.1|0.86|8|0.11|1.05|1.45/1.5|0.33|3.8|0.1/0.1|1.08|0.68|0.65|-|
|`oldsedan`|1650|2.72|0.62|0.57|1.49|0.34|0.96|0.86|8|0.11|1.05|1.15/1.2|0.22|6|0.11/0.11|0.9|0.7|0.75|-|
|`hatch06`|1165|2.72|0.61|0.56|1.44|0.34|1|0.86|8|0.11|1.05|1.35/1.4|0.26|5|0.1/0.1|0.95|0.7|0.8|-|
|`ev`|2090|2.72|0.48|0.53|1.61|0.34|1.12|0.86|8|0.11|1.05|1.6/1.65|0.35|3|0.1/0.1|1.1|0.62|0.62|217|
|`suv`|1755|2.72|0.58|0.65|1.61|0.34|1|0.86|8|0.11|1.05|1.4/1.45|0.32|4.8|0.1/0.11|0.98|0.68|0.86|-|
|`minivan`|2125|3.078|0.57|0.68|1.656|0.35|0.95|0.86|8|0.11|1.05|1.25/1.35|0.28|5.2|0.1/0.11|0.93|0.68|0.95|180|
|`pickup`|2475|3.683|0.57|0.76|1.72|0.4|0.92|0.86|8|0.11|1.12|1.3/1.6|0.14|6.2|0.13/0.14|0.95|0.66|1.25|172|
|`boxtruck`|4300|4|0.42|0.95|1.75|0.385|0.78|0.86|8|0.11|1.08|1.25/1.45|0.24|6.5|0.12/0.12|0.74|0.55|3.6|137|
|`bus`|13000|6.2|0.34|1.1|2.1|0.48|0.74|0.86|8|0.11|1.1|1.15/1.2|0.2|7|0.12/0.12|0.68|0.45|5.2|100|

|Row|drive|curve|T (Nm)|redline|idle|launch|conv|shift (s)|eff|spin|final|gears|I / Ie|lock|rack (s)|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`exotic`|0|na|470|9000|900|5500|1|0.15|0.92|1.2|4.19|3.75/2.38/1.72/1.34/1.11/0.96/0.84|1.3/0.11|35|0.15|
|`coupe`|0|ice|569|7400|750|3200|1|0.3|0.88|2.2|3.55|3.66/2.43/1.69/1.32/1/0.65|1.3/0.16|35|0.15|
|`sedan`|1|ice|174|6800|750|2600|1.8|0.5|0.9|2|4.6|2.67/1.53/1.02/0.72/0.53|1.3/0.16|35|0.15|
|`oldsedan`|1|ice|270|5800|700|2200|1.8|0.56|0.8|2|3.1|2.92/1.57/1/0.7|1.3/0.16|35|0.15|
|`hatch06`|1|ice|128|6200|800|2600|1.8|0.53|0.78|2|4.5|2.875/1.568/1/0.697|1.3/0.16|35|0.15|
|`ev`|0.42|motor|660|-|-|0|1|0|0.93|1.2|9|1|1.3/0.05|35|0.15|
|`suv`|0.75|ice|243|6600|700|2400|1.8|0.45|0.89|2|3.33|5.25/3.03/1.95/1.46/1.22/1/0.81/0.67|1.3/0.16|35|0.15|
|`minivan`|1|ice|353|6400|700|2200|1.7|0.6|0.84|2|3.16|4.13/2.84/2.28/1.45/1/0.69|1.3/0.16|35|0.15|
|`pickup`|0.35|ice|542|6500|650|2300|1.6|0.45|0.85|1.8|3.31|4.7/2.99/2.15/1.77/1.52/1.28/1/0.85/0.69/0.64|2.6/0.16|35|0.15|
|`boxtruck`|0|ice|600|4800|650|1900|1.6|0.69|0.83|2|4.1|4.17/2.34/1.52/1.14/0.86/0.69|5/0.16|40|0.22|
|`bus`|0|diesel|1220|2200|650|1300|1.8|0.9|0.82|2|5.13|3.49/1.86/1.41/1/0.75/0.65|22/1.6|40|0.3|

Masses, wheelbases of the last four rows, torques, redlines, governors and gear counts follow the vehicles in References. `hatch06` has 0.88 of its engine's torque for wear, and `oldsedan` is a generic worn front-drive sedan. Peak grip is set about a quarter above the real skidpad results, because a keyboard is all or nothing and GTA's own values are about double. Everything else is chosen so that the results below match the wishlist line.

### Results the rows must give

Dry flat pad, driver only, from the prototype. Corner is full steer for 8 s from 50 km/h with throttle `clamp(0.6·speed error + 0.15, 0, 1)`, averaged over the last 3 s. Response is the time to 63% of the steady yaw rate at 50 km/h with steer 0.3. Settle is the time after a 1 m drop until the body stays within 2 cm of ride height.

|Row|0–50 s|0–100 s|Top km/h|50–0 m|100–0 m|Corner g|Roll °|Dive °|Response s|Settle s|
|---|---|---|---|---|---|---|---|---|---|---|
|`exotic`|1.33|3.20|324|7.1|27.8|1.24|1.6|1.2|0.10|0.17|
|`coupe`|2.13|4.73|250|8.9|35.2|1.02|2.4|1.7|0.14|0.42|
|`sedan`|3.72|10.30|205|10.0|38.3|0.95|3.5|2.6|0.15|0.51|
|`oldsedan`|4.20|11.59|209|11.2|44.0|0.83|4.7|4.2|0.17|1.34|
|`hatch06`|5.10|15.77|165|10.6|41.9|0.87|4.2|3.1|0.16|0.88|
|`ev`|1.89|4.33|217|9.2|36.2|0.97|2.8|2.2|0.14|0.46|
|`suv`|3.48|9.69|210|10.8|42.1|0.85|3.9|3.0|0.16|0.77|
|`minivan`|3.37|9.47|180|10.8|42.2|0.81|4.0|3.1|0.16|0.92|
|`pickup`|2.19|6.65|172|11.0|43.0|0.83|4.9|2.2|0.16|1.20|
|`pickup` + 800 kg|2.81|8.35|172|12.9|50.2|0.77|5.7|2.1|0.16|1.99|
|`boxtruck`|4.36|13.78|137|13.1|51.2|0.65|4.0|2.1|0.20|0.89|
|`bus`|12.27|58.0|100|13.5|52.1|0.58|3.9|1.4|0.23|1.39|
|`bus` + 3,000 kg|14.73|75.9|100|15.8|61.7|0.54|4.1|1.2|0.19|1.50|

The exotic also reaches 200 km/h in 10.4 s and 250 in 17.1 s, after 785 m, and stops from 250 in 167 m. The hatchback reaches 150 km/h in 48 s. The bus cannot hold 50 km/h at full steer and falls to 41.

### Response timeline

Times start at the frame the key is read. An input lasts at least one step and nothing is buffered.

|Input|First effect|Full effect|On release|
|---|---|---|---|
|W|drive torque in the first step|90% of peak acceleration within 0.12 s|lift-off drag in the next step|
|S, moving forward|brake torque in the first step|ABS limit within 0.1 s|brake torque 0 in the next step|
|S, at 0.5 m/s or less|reverse torque in the first step|−2 m/s about 0.4 s later|lift-off drag|
|A or D|wheels turn in the first step|full rack in 0.15 s, bus 0.30|rack centres in the same time|
|Space with full steer, 60 km/h|rears lock in 0.03 to 0.08 s|5° of slide at 0.38 to 0.54 s, peak of 26 to 38° at 0.9 to 1.15 s for cars|rear grip returns as slip falls; `sedan` is straight 2.0 s after the press|

From 5° of slide to peak takes 0.55 to 0.67 s, against 0.6 to 0.8 s counted in the two corner clips. Holding Space to a stop turns a car 90 to 100°. Steering from one side to the other at 70 km/h with 0.6 steer reverses the turn in 0.17 s (`exotic`), 0.20 s (`sedan`) and 0.50 s (loaded `pickup`).

## States and edge cases

|State|Enter|Leave|
|---|---|---|
|Stored|parked and asleep; the model does not run|a contact, `enter`, or a changed support wakes the body|
|Held|the rest hold above|throttle, all brakes released on a slope of 3% or more, or a contact that moves the body faster than 0.15 m/s|
|Rolling|at least one wheel loaded|no wheel loaded, or held|
|Airborne|no wheel loaded|first contact; tyre force, slide catch and hold are 0 until then|
|Overturned|roll past 60°|roll under 45°|

- **Engine states** come from the power state in `vehicle-framework`. Running: as above. Off, starting, stalled and disabled: no drive torque, no lift-off drag, gearbox in neutral, rpm 0, with steering, both brakes and righting still working. A car that loses power at speed coasts: the `sedan` slows from 50 to 30 km/h in 7.2 s with its engine running and 37 s with it off. Returning to running picks the gear for the current road speed with no shift gap. Until that item ships, a car with a driver is running and a car without one is off. Fuel, battery and stall causes belong to their own items.
- **No driver.** The control is all zero and the engine is off, so a car left at speed rolls on and slows by itself. `bail-from-moving-vehicle` relies on this. When Cabins stores a car, its brake is on, as now.
- **Seated at rest.** The held body may go to sleep. Any pedal, or a changed support, wakes it before the model runs in that step.
- **Reversing direction.** S brakes above 0.5 m/s forward and drives backwards at or below it. W brakes when moving backwards faster than 0.5 m/s. The held state ignores the sign of the last movement, so W or S always starts the car in the first step.
- **Curbs.** At 40 km/h over a 0.145 m curb strip, `sedan` pitches 7° and is off the ground for 0.11 s, the `exotic` 8° and 0.20 s, and the pickup and bus never leave it. Today the collision box, whose underside is 0.16 m up, catches real curbs: driving a sedan across Columbia Street West at 40 km/h, I recorded scrapes on both median curbs and then a dead stop from 12.9 m/s against the far curb. So while at least two wheels are loaded, ignore contacts between the chassis part and terrain that lie less than 0.30 m above the plane through the loaded wheels' contact points. That is the 0.15 m curb plus 0.10 m of bump and 0.05 m of dive. The wheels and stops carry the car there. Higher terrain, every other body, and any car with fewer than two loaded wheels collide as before.
- **Contacts.** The shared solver resolves every collision with walls, cars, people and props and moves both bodies. The model only sees the changed velocity in the next step. The wheels' ω are not changed by an impact, so a stopped car spins its wheels until the tyres slow them. A supporting body, such as a plate or another car's roof, receives the equal and opposite wheel force through the existing wheel path.
- **Missing ground.** While the region under a body is loading, the solver suspends the body and the model does not run. Its state is kept and it continues from the same gear, rack and wheel speeds when the ground arrives. A sweep that finds nothing means the wheel is airborne.
- **Bad numbers.** If a control, load, surface or wheel force is not finite, return no result for that step. `Cars` then uses its built-in wheels for that step, `faults` rises by 1 and the state resets to the gear and wheel speeds that match the current road speed. If it happens in 12 consecutive steps, that vehicle stays on the built-in wheels until it is next entered. An unknown row name uses `sedan` and counts one fault.
- **Failed start or restart.** If this item fails to load or is stopped, it removes its wheel model and every car returns to the built-in wheels at its current pose and velocity. Restarting registers again, and vehicles rebuild their state from road speed. A registration that finishes after a stop is dropped. One wheel model may be registered at a time.
- **Entering and leaving.** The static compression is 0.2 m in both the stored and the driven car, so the body does not move when the player gets in. Leaving stays allowed below 0.55 m/s through `exitSpeed`, which already counts sideways speed. It is allowed in an overturned car.
- **Takeover.** A traffic car that the player takes keeps its row, because the row is stored on the `Car` object and copied where `Cars.attach` swaps a driver for a parked car. Its gear starts from the current speed.
- **Persistence.** Pose, velocity and spin are saved by `Cars` as now. Gear, rack, wheel speeds and rest state are rebuilt and not saved. Saved positions are body centres, and this item moves that centre. Add `cg: 2` to each saved row, and convert a row without it by subtracting the old centre height `centre(body)` and adding the new CG offset, both rotated by the saved orientation.
- **Weather and time.** Weather acts only through surface grip and wind. Time of day and season have no effect of their own.
- **Condition.** `cond` holds `engine`, `brake` and `grip[4]`, each 0 to 1.2, default 1, plus `loose[4]` flags for missing wheels. Multiply the row value by the seeded trim first, then by `cond`, then clamp to 0 to 1.2 of the row value. A missing wheel has grip 0.3 and radius R − 0.1. The items that set these values save them.
- **Paused or hidden tab.** The solver does not advance, so nothing changes.

## Interfaces

All code goes in `src/things/vehicle-handling-physics/`: `rows.ts`, `model.ts` (pure, runs in Node), `bench.ts`, `lab.ts` and `thing.ts`. The item id is `vehicle-handling-physics`.

### Provided

- `rows`, typed as `HandlingRow` and frozen, and `register(row, values)` for `vehicle-catalogue`. Registration checks that every value is finite, that `front` is 0.2 to 0.8, gears fall, bump plus droop is at most 0.36 m and each of them at most 0.2, and rejects the row with a reason otherwise.
- `rowFor(car)`: the row name stored on the car, or the one from the table in Coverage, stored on first use.
- `read(handle)`: `{row, speed, rpm, redline, gear, shifting, throttle, brake, hand, steerAngle, held, airborne, slideAngle, engine, faults, wheels[4]}`, and each wheel `{load, z, slip, slipAlong, slipAcross, omega, surface, point, locked}`. `slip` is the `s` above. `vehicle-effects`, `footprints-and-tracks` and `vehicle-audio` should treat 1.2 and more as skidding.
- `control(handle, {throttle −1…1, brake 0…1, steer −1…1, hand 0…1, air?})`, clamped, held until the next call and cleared when the driver leaves.
- `setLoads(handle, loads)`, `setCondition(handle, cond)`, `setEngine(handle, state)`, `assist(handle, {abs, traction, catch})` with three booleans, default true, for `difficulty-and-assists`.
- `modify(handle, multipliers)` for `hobby-car-modding`, `vehicle-builds-and-mods` and `vehicle-modification-shops`: multipliers of 0.5 to 2 on `μ`, `T`, `brake`, `f`, `ζ`, `roll`, `final`, `CdA` and `mass`. They apply before condition and take effect at the next step without moving the body by more than its springs do.
- Events after the step: `shift {from, to}`, `takeoff`, `land {speed}`, `lock {wheel}`, `held`, `overturned`. Each is sent once per change.
- `attitude(rowName, state, ax, ay, dt)`: roll and pitch for a vehicle that something else moves. See Coverage.

What dependents use: `crime-street-racing` and `comp-driving-time-trials` read `speed` and force rows through `rowFor`. `traffic-driver-ai` calls `control` to give any car the player's physics. `tyres-wheels-and-mechanical-damage` and `vehicle-condition-and-wear` use `setCondition`. `winter-driving-traction` multiplies the snow and ice values per wheel through `cond.grip`. `crash-occupant-injuries` and `struck-by-vehicle` read impacts from the shared solver. `trailers-and-towing` joins bodies with the solver's joints and sets a load for tongue weight. `vehicles-in-water` and `flyable-light-aircraft` add forces with `forceAt`; the wheels go airborne by themselves. `golf-carts-and-go-karts` registers rows. `motorcycle-riding` needs a two-wheel balance model of its own and can reuse the tyre curve and drivetrain functions from `model.ts`. `traffic-calming` and `curbs-and-gutters` only supply ground shape.

### Used

- **physics-and-ragdoll** promises wheel sweeps, forces and mass properties on `registerBody`. In the current code `Definition` has no mass-property field. Add an optional `massProperties {centre, inertia}` there, checked for finite positive values, and a setter that keeps the origin pose and velocity when loads change. That spec stays the owner of the field.
- **The wheel hook.** `Cars.supplyWheels(handle, samples)` exists for this item and takes one complete set of four forces for one step. Its path skips the request law. Add `Cars.useWheels(model)`, which `Cars.before` calls for each awake body where it now calls `suspension` and `tyreForces`. It passes the body state, `sample(hub)` and the existing request, and sends the result through the same `wheelSet` checks. The result also carries a force at the CG and a torque, added to the body's loads for that step. The same change adds an optional `clearance` to a chassis part for the curb rule in States, read where the solver pairs that part with a terrain triangle. If the hook cannot be added, call `supplyWheels` from `service.beforeStep`, and use `forceAt` and `torque` for the rest.
- `reference`, `pose` and `project` in `cars.ts` use `centre(family)` as a vertical offset. Replace it there with the row's CG offset vector. `Road.sample` gains the wheel radius as an argument, default 0.34.
- **vehicle-framework** (specified, not built) gives wheel centres, radii, dry mass, seats, loads and the power state. Fallback now: the four meshes, the row table, one occupant and the engine rule above. This item is the handling owner whose load convention that spec refers to: `{id, kg, at}` as defined under Loads.
- **environment-state** gives wetness, ice, snow depth and wind at a point. If a sample is unavailable, use the last value for that wheel, or dry.

### Input

Today W and S held together cancel to 0 in `Controls.tick`. Add optional `drive: {throttle, brake}` to `Input`, holding the two keys or the two halves of the stick separately. `Driving.step` turns input into `control` as follows, until `driving-controls-and-camera` takes over: steer is `right`; hand is `jumpHeld`; W and S act as in Reversing direction. With both held, S wins unless the burnout rule applies. Shift stays unused, because a full touch stick also sets `run`.

### Existing code

|Old behaviour|New owner|
|---|---|
|`Cars.request` for the player: coast, power, brake and yaw formulas|this model; the built-in formulas stay as the fallback|
|`Cars.request` for traffic: `steer()` yaw and planned acceleration, `progress()`|kept; this item supplies springs, bars and `μ` (Coverage)|
|`suspension`, `spring`, `tyreForces` in `wheels.ts`|kept as the fallback; existing tests of them stay|
|`Driving.step` arithmetic when no physics service exists|kept, because Node tests use it|
|`Driving.profile` from `handling()`|kept; with a row, `mass` and `top` come from the row and its results|
|Space edge sets `braking = true`|Space held is the handbrake; the latch is removed for Space only|
|`braking` set by E above 0.55 m/s (`main.ts`) and by `connections.ts`|kept: full brake until held|
|`moving.brake`|on for the pedal and the latch, off for the handbrake|
|`speed`, `distance`, `moving`, `obstacles`, `impact`, `cabins.ts` writing `speed = 0`|kept, written by `Cars.after` as now|
|Camera yaw follow at 5 s⁻¹ in `Cars.finish`, distance 7.15, pitch 0.31|kept until `driving-controls-and-camera`|

Callers that need no edit: `cabins.ts`, `connections.ts`, `traffic.ts`, `fleet-grade.ts`. `car-lab.ts` keeps working for its own fixtures, which stay on the built-in wheels unless `walk.handling` gives them a row.

Keep these green: `cars.test.mjs`, `city-life`, `free-roam`, `phillip-exit`, `driver-return`, `traffic`, `traffic-clock`, `fleet-grade`, `recovery`, and the replays `tools/things/physics-and-ragdoll/check.mjs`, `cars.mjs` and the driver scripts beside `play.mjs`. The check in `cars.mjs` that a seated sedan loads each wheel with 3,629.7 N describes the built-in wheels and stays with them. Tests that stop the car with one Space edge must hold Space or set `braking`. No other assertion is loosened.

### QA control

`walk.handling` exists only with `?qa` on localhost and works on top of `walk.bodyLab`. `bodyLab.reset` already sets Clear, 12:00 noon and seed 138, freezes live updates, hides residents and traffic, and returns after the ground has loaded. It leaves the walls of live traffic in `phys.vehicles`, and a test car hit one of them on Columbia Street, so `walk.handling` empties that grid after each reset and `clear()` refreshes it. Milestone 1 delivers all of these:

- `place({id, row, load, at, yaw, speed, seat, up})`: `at` is east, up and south of the reset origin. `seat: true` uses the existing player fixture and the chase camera. A row without a mesh shows a box of its size with four cylinders: `minivan` 5.15 × 2.00 × 1.73 m, `pickup` 5.89 × 2.03 × 1.96, `boxtruck` 7.0 × 2.4 × 3.1, `bus` 12.19 × 2.59 × 3.15. Vehicles start with the brake on, at static height, in the gear for their speed and with ω = v/R.
- `script(id, [[from, to, control]])` in seconds after `start()`. `hold: kmh` sets throttle by the corner rule in Results. `line: true` steers by `clamp(−4·heading error − 0.08·metres right of the line, −1, 1)` along the starting heading.
- `guide(id, [[from, to, {acceleration, yaw}]])` feeds a guided car its lane request, and `coach([ax, ay] or null)` feeds both buses' `attitude` in m/s².
- `trace(id)`: one `read` per solver step, with pose, and all events.
- `surface({kind, wetness, snowDepthM, ice} or null)`: replaces the sampled surface, `setWind([x, z])`, and `wheelsOff()` to switch to the built-in wheels.
- `view([x, y, z], [target], fov)` renders one frame and restores the camera, as `bodyLab.record` does.
- `bench(row, {load, surface})`: the results table on an analytic pad. `tests/vehicle-handling.test.mjs` calls the same function in Node.
- `clear()` removes everything and restores the live game.

## Coverage

Every road vehicle on the map has a row. Until `vehicle-catalogue` assigns them, take the row from the body and the seeded trim that `handling()` already returns. Counts are unique parked cars from `site.cars`, which holds 6,663 entries and 6,553 different parking keys. I ran `handling()` over those keys at the revision named in References.

|Body|Electric|Worn|Rare|Rest|
|---|---|---|---|---|
|0 sedan|`ev` 308|`oldsedan` 262|–|`sedan` 1,080|
|1 utility|`ev` 321|`suv` with engine 0.8, 228|–|`suv` 1,099|
|2 hatch|`ev` 316|`hatch06` 264|–|`sedan` 1,092|
|3 sport|`ev` 271|–|`exotic` 174|`coupe` 1,138|

That is 1,216 `ev`, 262 `oldsedan`, 2,172 `sedan`, 1,327 `suv`, 264 `hatch06`, 174 `exotic` and 1,138 `coupe`, 6,553 in total. The seed's condition factor of 0.93 to 1.07 scales torque and brakes, so two sedans take 9.7 to 11.1 s to reach 100 km/h. `ev` and `sedan` use the wheel track of the mesh they are on. A live driver has no parking key, so its row comes from its body and coat alone and is then stored on the car.

`minivan`, `pickup`, `boxtruck` and `bus` have no enterable mesh today. They ship tested through the bench and the lab box, and wait for `vehicle-catalogue`.

|Vehicle|What runs|
|---|---|
|The player's car, always, and any car that `control` is called for|the full model|
|Every awake traffic driver in `Cars` (149 car bodies were awake around PLAZA at noon)|guided: the row's springs, dampers, bars, stops, CG and `μ`; the tyre force along and across the road still comes from `tyreForces` with the lane's requested acceleration and yaw. Cars therefore keep their lanes and timing and lean by themselves|
|Parked cars|asleep, no cost|
|The two moving buses: the route 13 coach in `src/buses.ts` (`site.coachGroup`) and the shift coach in `src/shift.ts` (`coach`)|`attitude('bus', …)`, because timetables move them|
|ION trains and other rail|nothing; rail has its own items|

**Attitude.** Forward and sideways acceleration come from the change in the coach's position and heading, smoothed over 0.15 s and clamped to ±0.6 g. Target roll is the row's `roll` per g towards the outside. Target pitch is 1.36° per g for the bus, from `m·g·h/(2(kF·A² + kR·B²) − m·g·h)`. Each follows a spring at the row's mean `f` with damping `ζ`, changing to critical damping below 1 m/s, so the floor is within 0.1° of level 0.8 s after a gentle stop and before the doors open. Rotate the group about its long axis at ground level after its owner sets position and heading. Draw the output of `tyre()` into a separate batch that does not rotate.

The model works on every street, lot, lawn and trail and needs no placement data.

## Art direction

This item has no new model, texture or material. What shows is motion, and every part of it comes from the solved body.

- The shader in `src/motors.ts` already moves wheels by `_travel` and spins them by `_cruise`. Add one instanced attribute `_steer` of two floats: angle, and half the wheel track. Rotate front-wheel vertices (`_axle.x > 0`, `_axle.y < 0`) and their normals about the vertical line through the wheel centre, after spin and before travel. It is 0 for cars that do not set it. This adds no draw call and 8 bytes per instance slot.
- Wheels turn at every distance the car mesh is drawn, so there is no reduced version to compare.
- The two coach wheel batches add at most 2 draw calls and no triangles. There is no texture memory.
- Tyres touch the ground within 2 cm at rest. As a reference, render beside a parked car posed by `fleet-grade.ts`.
- Lab boxes for rows without a mesh are plain grey, appear only under `?qa`, and are removed by `clear()`.

## Milestones

```json
[
 {"title":"Rows, mass properties, wheel hook and QA control","goal":"Type and check the eleven rows, add mass properties and the useWheels hook to the shared physics code, and deliver walk.handling, shown by a sedan that spins about its real centre of gravity."},
 {"title":"Springs, dampers, anti-roll bars and stops","goal":"Carry the player's car on its own row's suspension, with the old request law still moving it, so it lands once, leans by its row and sits still at the same height as when parked."},
 {"title":"Tyre grip curve, steering limit and turning front wheels","goal":"Replace sideways force with slip and the grip curve, add the rack and steering limit, and turn the drawn front wheels, so each car corners at its own limit."},
 {"title":"Brakes, ABS, handbrake and rest hold","goal":"Add braking with ABS, rear lock under the handbrake, dive, and standing exactly still on flat ground and hills."},
 {"title":"Engines, gearbox, motor and driven wheels","goal":"Add torque curves, launch, shifts, reverse, drive split and slip caps, so launches and shift gaps match the results table."},
 {"title":"Air drag, governors, slide catch and handbrake turns","goal":"Add drag, downforce, governors, lift-off drag and yaw damping, so top speeds match and a handbrake turn swings round and recovers."},
 {"title":"Player input, engine states and takeover","goal":"Map the keys to throttle, brake and handbrake, add engine states, righting, saved-pose conversion and fallback, and keep every listed test green."},
 {"title":"Surface grip, weather, wind and curbs","goal":"Connect ground kind, wetness, snow, ice and wind to each wheel, and let cars cross real curbs without catching their underside."},
 {"title":"All rows, loads and modifiers","goal":"Finish the minivan, pickup, box truck and bus with their loads, and pass the whole results table in one Node test."},
 {"title":"Every vehicle on the map","goal":"Give every parked, driven and guided car a row, lean traffic and the two moving buses, and meet the frame budget."}
]
```

## Acceptance checks

**Places**, as `bodyLab.reset([x, z, yaw, pitch], 138)` with pitch 0.31. I loaded each in the current game on 23 December 2026, placed or entered a car there and rendered every camera below.

- LOT: x −20, z −952, yaw −1.5708, facing east on asphalt, ground 8.00 m falling to 7.58 m over the first 30 m. My scan found clear asphalt from x −25 to 60 and z −970 to −900. LOT-WIDE: `view([14, 34, −900], [14, 0, −945], 55)`.
- RUN: Columbia Street West, x −1309.12, z −48.95, yaw −1.1157. RUN-START: `view([−1270, 8, −76], [−1295, 0, −56], 50)`. I sampled it every 5 m for 1,100 m and found nothing in the way and no grade above 3.6%. RUN-SIDE, 800 m along: `view([−578.8, 20, −422], [−590.5, 15.7, −400.6], 60)`.
- HILL: Hickory Street West, x 705.8, z −758.2, yaw 2.0592, facing up a slope that rises 1.055 m in the first 15 m, 7.0% or 4.0°. HILL-SIDE: `view([699, 13.5, −747], [705.8, 8, −758], 50)`.
- CROSS: the northern carriageway of Columbia Street West, x −1035.3, z −198.7, yaw −2.6865, facing across the raised grass median. Beside this line the first median curb steps from 5.007 to 5.155 m and the second from 5.210 to 5.055, and the far road curb is met with the nose at x −1027.3, z −180.8. CROSS-WIDE: `view([−1025, 8, −186.4], [−1031, 5.2, −191.4], 55)`.
- F: the soccer pitch pose built into `bodyLab`, grass, level. F-SIDE: `view([600, 8, 185], [588, −2, 170], 55)`.
- PLAZA: `walk.go(258.817325, −246.919818, 2.061, 0.3)` beside the parked utility `257.45/-246.19/1`.

**Every check** opens `?qa` in the headless Chrome setup of `tools/things/physics-and-ragdoll/check.mjs` (960 × 600, scale 1, 55° field of view), resets to the named place, and calls `surface({kind:'asphalt', wetness:0, snowDepthM:0, ice:0})` and `setWind([0, 0])` unless it names something else. That gives 16 June 2026, 12:00, Clear. Vehicles are placed at the reset origin facing its yaw with `seat: true` and settle for 1 s before script time 0. Those with a speed start at script time 0. The clock advances with `bodyLab.advance(seconds, 60)`. CHASE is the normal player camera. "Bench" checks run in Node on the analytic pad. The model has no random draws. Tolerance is ±5% on the bench, ±10% in the game because real ground is not level, and ±0.6° on angles, unless a check says otherwise. Values without arithmetic are prototype results from the tables above.

1. Milestone 1, wide view. F, F-SIDE. Place an unseated `sedan` at (0, 1.5, −4) with yaw 0, gravity off and no wheels. At 0 s apply an impulse of 2,000 N·s east at a point 2.0 m ahead of the mesh origin, at CG height. In the next step it moves east at 2,000/1,305 = 1.533 m/s and turns right at 2,000 × (2.0 − 0.272)/2,433 = 1.420 rad/s, within 1%. After 1 s its CG has moved 1.53 m east and the nose has turned 81°. The current game accepts the same push: its 1,480 kg box moved at 1.351 m/s and kept a constant spin.
2. Milestone 1, player view. LOT, CHASE, `sedan` with `wheelsOff()`. Hold W for 2 s. The car reaches 11.1 m/s within 2%, which is what I measured with the current built-in wheels, and the picture shows the ordinary car and driver.
3. Milestone 1, edge case. `register` refuses, with a reason, a copy of `sedan` with `front` 1.2, one with a NaN mass and one with gears that rise. Placing the row name `none` gives a `sedan` and `faults` 1. Stop and restart the item while the car of check 2 rolls: it keeps its pose and velocity to 0.001 at both changes.
4. Milestone 2, player view. LOT, CHASE, `sedan` with `up: 1` and the brake on. It rebounds once, by at most 0.08 m, and stays within 2 cm of ride height from 0.7 s after first contact. From 3 s after contact it moves less than 1 mm in 5 s.
5. Milestone 2, wide view. F, `view([588.2, 0, 162], [588.2, −1.5, 172], 40)`, brake on. Push east at the CG for 2 s with half the vehicle's weight: `exotic` 7,407 N, `sedan` 6,401 N, `oldsedan` 8,093 N, one run each. Roll in the last 0.5 s is half the `roll` column: 0.65°, 1.9° and 3.0° towards the east, within 0.3°. The wheels stay in place.
6. Milestone 2, edge case. HILL, HILL-SIDE, `sedan`. The nose settles 4.0° up. Front loads are 3,744 N and rear loads 2,642 N each, within 3%, and they add up to 1,305 × 9.81 × cos 4.0° = 12,770 N within 1%. Compare a stored sedan with the same one after `enter`: no wheel or body moves by more than 5 mm.
7. Milestone 3, wide view. LOT, LOT-WIDE, 50 km/h, engine off, `steer: 1` for 1 s. `exotic` peaks at 1.35 g and turns 49°, `sedan` 1.15 g and 39°, `oldsedan` less than `sedan` on both. All lean left, and none lifts more than one wheel or leaves the asphalt. For comparison, the current game rolls its sport body onto its roof when I hold full right from 50 km/h here for 2.5 s.
8. Milestone 3, player view. LOT, `sedan`, `view([−14.6, 8.8, −950], [−18.6, 8.3, −951.2], 40)`. At rest with `steer: 1` both front wheels turn 35° right within 0.15 s, the rears stay straight, and every tyre meets the ground within 2 cm. Then, in CHASE at `hold: 50`, `steer: 1` for 0.1 s and 0 after it turns the nose 4.4° right within 1°, and the car then runs straight with under 0.5°/s after 1 s.
9. Milestone 3, edge case, bench. `sedan` at `hold: 50` with no steer drifts less than 1 cm sideways in 10 s. A square-wave steer of ±1 with half periods of 0.6, 1.0 and 1.6 s at 60, 80 and 100 km/h never rolls `sedan` past 6° or leaves it on fewer than two wheels.
10. Milestone 4, player view. LOT, CHASE, 50 km/h, full brake from 0 s. `exotic` stops in 7.1 m, `sedan` in 10.0 m and `hatch06` in 10.6 m. The sedan's nose dips 2.6° at most (2.05° per g × 1.07 g = 2.2° steady, plus overshoot) and returns once. Speed reads exactly 0 within 0.4 s of stopping, and the brake lights are lit until then.
11. Milestone 4, wide view. HILL, HILL-SIDE, `sedan` with `hand: 1`. In 10 s it moves less than 5 mm. Release it with the engine off: after 5 s it rolls backwards at 10.1 km/h within 1.0. Slope pull is 9.81 × sin 4.0° = 0.687 m/s² and rolling resistance 0.118, so 0.569 m/s² less 3% for the wheels gives 2.8 m/s.
12. Milestone 4, edge case, bench. `sedan` at 80 km/h with full brake and `steer: 0.5` for 1 s: no front `slipAlong` goes below −1.05, the heading turns 19° right within 4°, and it ends near 48 km/h. A handbrake pull at 60 km/h locks both rears in 0.03 to 0.08 s, and `lock` is sent once per wheel.
13. Milestone 5, wide view. LOT, LOT-WIDE, full throttle for 3 s, one run each. `ev` covers 33 m and reaches 77 km/h, `sedan` 19 m and 41 km/h, `hatch06` 15 m and 32 km/h.
14. Milestone 5, player view. RUN, CHASE, `sedan`, `line: true`, full throttle for 10 s. One `shift` event comes at 5.2 s and 69 km/h, followed by 0.50 s with no drive torque, and the car reaches 100 km/h at 9.9 s. The same run in `ev` has no gap and passes 100 km/h at 4.2 s. The prototype used the real floor heights of RUN for these, which fall from 5.82 m to 3.92 m over the first 165 m.
15. Milestone 5, edge case, bench. `sedan` rolls forward at 20 km/h and S is held for 20 s, sent as brake above 0.5 m/s and reverse below. It passes 0.5 m/s at 0.58 s, reaches −2 m/s at 0.99 s, and never passes −46 km/h. `coupe` with throttle and brake both 1 for 3 s creeps under 0.8 m with its rear wheels at 36 km/h within 3.
16. Milestone 6, wide view. RUN, RUN-SIDE, `exotic`, `line: true`, full throttle. It reaches 200 km/h at 10.5 s and 250 km/h at 17.7 s, 827 m from the start. Capture it as it passes the camera. Brake fully from 250 km/h: it stops 169 m later within 10%, 996 m from the start, and within 0.5 m of the line.
17. Milestone 6, player view. LOT, CHASE, `sedan` at 60 km/h, `hand: 1, steer: 1` for 0.8 s, then nothing until 3 s. The slide passes 5° at 0.51 s and peaks at 30° within 6° at 1.1 s within 0.2. The heading ends 76° right within 10°, and the car rolls straight at 25 km/h within 5.
18. Milestone 6, edge case, bench. After 90 s at full throttle `exotic` does 324 km/h, `hatch06` 165 and `ev` 217. The hatchback passes 150 km/h at 48 s. With no input `sedan` slows from 50 to 30 km/h in 7.2 s.
19. Milestone 7, player view. `bodyLab.clear()`, then PLAZA with live updates still frozen and stepped. Enter the utility, an `ev`, with E and "Get keys" through the existing `play.mjs` flow, hold S for 1.2 s, release, press Space for 1 s, press E. The car reverses over 1 m, stops, and the player gets out. The body does not jump on entry. While moving, hold W and S together: `read` shows brake 1 and throttle 0.
20. Milestone 7, wide view. LOT, LOT-WIDE, `sedan` placed upside down with the engine disabled. Holding D brings roll under 45° within 6 s and it settles on its wheels. Then at 50 km/h with the engine disabled, S still stops it in 10.0 m and W gives no torque.
21. Milestone 7, edge case. Restore a saved parked car written by the current game, without `cg`: its mesh stands within 5 mm of its old pose. Take over a guided `oldsedan`: its row stays `oldsedan`. Return NaN from one wheel force: `faults` rises by 1, that step uses the built-in wheels, and the car drives on. The listed tests pass.
22. Milestone 8, wide view. CROSS, CROSS-WIDE, `sedan`, `hold: 40`, for 1.9 s. It crosses both median curbs and mounts the far curb, about 20 m from the start, where the current game stops the car dead. Speed never falls below 30 km/h and no chassis contact with terrain is reported. Pitch stays within 9° and no more than 24 steps in a row pass with every wheel unloaded. Between the median and the far curb the body returns to within 3 cm of ride height.
23. Milestone 8, player view. LOT, CHASE, `sedan` from 50 km/h, full brake: 11.7 m with wetness 1, 15.7 m on dry grass and 28.1 m with 0.05 m of snow. Repeat the wet run with the override off and `walk.environmentQA.replacePins('grip-check', {global: {wetness: 1}})`, which I confirmed sets the sample at LOT to 1: the distance matches the first within 2%. Do the same for snow with `{snowDepthM: 0.05}`.
24. Milestone 8, edge case. RUN, `sedan` at 50 km/h. With `ice: 1` it stops in 74 m within 8, against 65.8 m on the level pad, because RUN falls here. On the bench, change the surface from asphalt to ice under a braking car: no wheel's value moves by more than 4/120 = 0.033 in a step, and the change takes (1.00 − 0.12)/4 = 0.22 s.
25. Milestone 9, wide view. LOT, LOT-WIDE, `hold: 50`, `steer: 1` for 6 s, boxes for `boxtruck`, `bus` and the loaded `pickup`, one run each, placed 14 m north of the reset origin so that the widest circle, about 52 m across, stays on asphalt. Mean roll over the last 2 s is 4.0°, 3.9° and 5.7°, outwards. The bus slows to about 43 km/h in that time.
26. Milestone 9, player view. LOT, CHASE, 60 km/h, `steer: 1` for 2 s, then 0. The loaded `pickup` starts from 6.0° of roll, swings 0.5° past level about 1.0 s after release and is under 0.3° after 1.2 s. The empty one passes level by at most 0.2°. The `exotic` never passes level and is under 0.3° after 0.5 s.
27. Milestone 9, edge case. `node --test tests/vehicle-handling.test.mjs` passes all 13 lines of the results table within 5%. It also confirms that a 60% load is clamped to 40%, that `modify` with `μ` 1.2 shortens the sedan's stop, that no row rolls past 10.5° in the slalom of check 9 at up to 80 km/h for the bus, and that results are identical when `advance` is called at 30, 60 and 144 Hz.
28. Milestone 10, wide view. F, `view([582, −1, 166], [588.2, −1.4, 162], 50)`, guided cars placed as `bodyLab` places its `traffic` fixture at 8 m/s. Request −5.12 m/s² for 1 s: `sedan` dives 2.05 × 0.522 = 1.1° and `oldsedan` 3.54 × 0.522 = 1.8°, within 0.4°. Request a yaw rate of 0.5 rad/s for 2 s: sideways acceleration is 8 × 0.5 = 4 m/s² or 0.408 g, and they lean out by 3.8 × 0.408 = 1.6° and 6 × 0.408 = 2.4°.
29. Milestone 10, player view. PLAZA with live traffic for 20 s at 12:00. Every traffic car in `Cars` has a row, every car near the player has the same row in a repeat, and no body jumps when it wakes. Running the count over `site.cars` prints the table in Coverage exactly. Then `walk.go(81.67, −427.77, 0.785, 0.2)` and `view([58.7, 10.9, −444.8], [72.7, 7.9, −436.8], 55)`, which shows the route 13 coach at Platform 3: feed `attitude` for it 0.3 g sideways for 2 s. The body leans 7 × 0.3 = 2.1° and its wheels stay on the ground. After the push it is within 0.1° of level in 0.8 s.
30. Milestone 10, edge case and performance. On Ralph, measured as `cars.mjs` measures it: 20 groups of 30 calls of `walk.update(1/60)`, median and 95th percentile per call. At LOT with one seated, held `sedan`, this machine gave 0.30 ms and 0.48 ms on 23 December 2026. This item may add at most 0.10 ms to the median Ralph measures before the change. With 12 full-model sedans circling at LOT at `hold: 30`, the model itself takes at most 1.0 ms per call: 12 cars × 2 steps × 23 µs in the unoptimised prototype is 0.55 ms. At PLAZA with live traffic, this item adds at most 1.5 ms per call (chosen, 5 µs for each step of the 149 car bodies that were awake there). My median there was 30.7 ms with other jobs running, so measure before and after in one session. Draw calls rise by at most 2, and memory does not grow after the first 10 s.

## Out of scope

- Key shaping, speed-sensitive steering help, cameras, touch pedals and which key pulls the handbrake: `driving-controls-and-camera`. Assist settings: `difficulty-and-assists`.
- Where traffic goes and how it drives: `traffic-driver-ai`. Which vehicles exist and their numbers: `vehicle-catalogue`. Bodies, seats and occupants: `vehicle-framework`.
- Grip per material and winter tyres: `ground-material-behaviour`, `winter-driving-traction`. Curb and hump shapes: `curbs-and-gutters`, `traffic-calming`.
- Smoke, marks and spray: `vehicle-effects`, `footprints-and-tracks`. Sound: `vehicle-audio`. Speedometer: `vehicle-hud`.
- Dents, punctures and wear: `vehicle-damage-and-deformation`, `tyres-wheels-and-mechanical-damage`, `vehicle-condition-and-wear`. Fuel: `fuel-and-refuelling`.
- People who are hit or hurt: `struck-by-vehicle`, `crash-occupant-injuries`.
- Two-wheelers, trailers, boats, aircraft and rail: `motorcycle-riding`, `bicycle-riding`, `trailers-and-towing`, `vehicles-in-water`, `flyable-light-aircraft` and the transit items.
- Saving a car between sessions beyond what `Cars` saves now: `player-vehicle-persistence`.
