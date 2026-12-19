# Wheel, suspension and tyre model with per-vehicle handling

## Summary

Every drivable vehicle becomes a rigid chassis on four raycast wheels with springs, anti-roll bars, tyre grip curves, an engine or motor, gears, brakes and drag, stepped at a fixed 120 Hz. One code path drives every vehicle; the archetypes differ only by a data row. The rare sports car reaches 300 km/h and rolls under 1.2° at its cornering limit, the aged hatchback needs about 8.6 s from 130 to 150 km/h, the electric crossover reaches 50 km/h in under 2.2 s, the loaded pickup bounces three times after a dip and the bus leans 9° per g. The player's car moves onto it from the kinematic model in `src/driving.ts` without breaking its callers, and all 6,549 parked cars resolve to a row.

## References

- Eddlm, "Handling.meta, understand how it all works", https://eddlm.github.io/Handling-Tools/guide, read 2026-12-19. GTA V measures grip, drive and braking in g, uses front brake bias 0.55 to 0.7, changes grip with suspension load, cuts drive during shifts and finds top speed where drive equals drag. Take all five.
- GTACars.net pages for the Blista, Bus, Bison and Adder, https://gtacars.net/gta5/blista, https://gtacars.net/gta5/bus, https://gtacars.net/gta5/bison, https://gtacars.net/gta5/adder, read 2026-12-19. Stock handling values and measured top speeds: Blista FWD 1,200 kg, traction 2.05 and 1.75, shift rate 1.7, 169 km/h; Bus 9,000 kg, traction 1.45 and 1.35, shift rate 1.0, no anti-roll bar, 106 km/h; Bison 2,100 kg, shift rate 1.3, soft springs, 160 km/h; Adder 1,800 kg, shift rate 3.0, 203 km/h. Take: class ordering of grip, roll and shift speed, slide-to-peak ratios, inertia multipliers, shift time inversely proportional to shift rate.
- Broughy1322, "Top Speed Testing Methodology", https://gtacars.net/gta5/topspeed, read 2026-12-19. Top speed is steady speed over a 0.2 mile run timed at 59.94 fps. Take: measure steady speed over distance.
- Captain GAMER 99, "GTA V online PS4 Acceleration speed test 0-100km/h Elegy RH8", https://www.youtube.com/watch?v=rtGeExP4qZM, uploaded 2015-08-23, 30 fps, 854×478. Stepped at 6 and 10 fps: the tachometer rises from 0:23.83 (frame 715) to a first upshift drop near 0:26.4 (frame 792), but the dials are too small to read speed, so no timing is taken from it.
- MathWorks, "Tire-Road Interaction (Magic Formula)", https://www.mathworks.com/help/sdl/ref/tireroadinteractionmagicformula.html, and X-engineer, "Tire model for longitudinal forces", https://x-engineer.org/automotive-engineering/chassis/vehicle-dynamics/tire-model-for-longitudinal-forces/, both read 2026-12-19. Dry tarmac B 10, C 1.9, D 1.0, E 0.97; wet D 0.82. Take: the rise-peak-fall grip shape and an 18% wet loss.
- Auto123, "2006 Toyota Yaris road test", https://www.auto123.com/en/news/2006-toyota-yaris-road-test/43087/?page=8, 2006: 106 hp, 1,043 to 1,052 kg, 0–100 km/h about 8.5 s new.
- Guide Auto, "Hyundai IONIQ 5 2026 Preferred AWD", https://www.guideautoweb.com/en/makes/hyundai/ioniq-5/2026/specifications/preferred-awd, read 2026-12-19: 0–100 km/h 5.2 s, limited to 185 km/h, 320 hp, 446 lb-ft; EVSpecifications, https://www.evspecifications.com/en/model/8220140: 2,025 kg.
- FastestLaps, "Chevrolet Corvette C8 Stingray", https://fastestlaps.com/models/chevrolet-corvette-c8-stingray, read 2026-12-19: 1,611 to 1,666 kg, 312 km/h, 0–60 mph 2.8 s, 1.11 g lateral.
- Ford, "2024 F-150 Technical Specifications", https://media.ford.com/content/dam/fordmedia/North%20America/US/product/2024/f150/2024%20Ford%20F-150%20Tech%20Specs.pdf, 2024: 2.7 L 325 hp and 400 lb-ft, 10-speed, payload up to 1,775 lb; KBB curb weights 4,134 to 4,638 lb.
- New Flyer Xcelsior brochure, https://www.gaz-mobilite.fr/docs/upload/doc_20150528221633.pdf, 2015, and https://en.wikipedia.org/wiki/New_Flyer_Xcelsior, read 2026-12-19: diesel curb about 11,113 kg, width 2.59 m, wheelbase 7.21 m, Cummins L9 and Allison B 400.

## Player experience

The player presses E at the University Shops Plaza and the car sinks a few millimetres onto its springs. Holding W lifts the nose by 0.5° to 1.5°, the car pulls away and each upshift gives a short cut in drive felt as a small forward nod. A or D turns the wheels within about 0.3 s, the body leans out of the turn and settles, and a hard turn at speed lets the front tyres reach their limit so the car pushes wide rather than spinning. Space locks the rear wheels and the tail steps out at 40 km/h, and the slide can be held with opposite steering. S brakes hard with the nose dipping and the car stopping straight; at rest, S reverses.

The rare sports car squats, spins its rear tyres for a moment, corners almost flat and is still pulling at 250 km/h on Columbia Street. The aged hatchback is willing to 100 km/h, then the speed creeps and it never feels settled above 150 km/h. The electric crossover shoves the player back at a green light and fades above 120 km/h. The loaded pickup keeps bobbing after a dip. The bus leans visibly in the Phillip Street bend at 30 km/h.

A good version is readable: slides build over a few tenths of a second and can be caught, kerbs bump the body rather than stopping it, and nothing jitters at rest. A bad version shakes when parked, spins at the first steer above 100 km/h, launches off a 15 cm kerb, sinks into the road, or makes every car feel alike with different top speeds.

## Behaviour and numbers

### Units, step and coordinates

Everything is SI, with radians in code and degrees only in rows. World +x is east and +z south (`src/weather.ts`); yaw a faces (−sin a, −cos a), as in `src/driving.ts`. The simulation steps at a fixed 1/120 s with an accumulator, at most 12 steps per frame with any leftover dropped, and the drawn pose interpolates between the last two steps. Chosen: 120 Hz keeps the stiffest term (bump stop, ω·dt = 0.41) stable with semi-implicit Euler, and 12 steps covers the game's 0.084 s frame cap.

### The handling rows

| Field | rare-sport | sport | sedan | hatch-2006 | crossover | ev-crossover | pickup | bus |
|---|---|---|---|---|---|---|---|---|
| Mass kg | 1660 | 1680 | 1330 | 1150 | 1640 | 2140 | 2750 | 13213 |
| Rear weight share | .60 | .47 | .40 | .38 | .45 | .50 | .58 | .65 |
| CoM, roll centre m | .44, .10 | .50, .10 | .52, .08 | .55, .08 | .62, .12 | .58, .12 | .80, .35 | 1.15, .45 |
| Wheelbase, track m | 2.72, 1.62 | 2.72, 1.60 | 2.70, 1.56 | 2.46, 1.46 | 2.69, 1.60 | 3.00, 1.64 | 3.68, 1.72 | 7.21, 2.10 |
| Wheel radius m | .345 | .34 | .32 | .30 | .36 | .36 | .40 | .50 |
| Front drive share | 0 | 0 | 1 | 1 | .6 | .4 | 0 | 0 |
| Power kW @ rpm | 369 @ 6450 | 235 @ 5500 | 118 @ 6500 | 70 @ 6000 | 151 @ 6600 | 239 | 242 @ 5000 | 209 @ 2100 |
| Torque N·m @ rpm | 637 @ 5150 | 475 @ 3000 | 187 @ 4200 | 124 @ 4200 | 252 @ 4800 | 605 @ 0 | 542 @ 3000 | 1220 @ 1300 |
| Idle, redline rpm | 900, 6600 | 800, 6500 | 750, 6800 | 800, 6400 | 700, 6800 | none | 700, 5600 | 600, 2300 |
| Gears | 3.10 2.05 1.48 1.15 .94 .80 .70 | 4.24 2.54 1.67 1.24 1.00 .85 | 3.10 1.90 1.30 1.00 .80 .68 | 3.55 1.90 1.31 1.03 .82 | 4.38 2.86 1.92 1.45 1.00 .75 .60 .53 | 1 | 4.70 2.99 2.15 1.77 1.52 1.28 1.00 .85 .69 .64 | 3.51 1.91 1.43 1.00 .75 .64 |
| Final drive, shift s | 4.09, .12 | 3.31, .17 | 4.10, .21 | 4.06, .21 | 3.20, .24 | 10.65, 0 | 3.55, .28 | 4.88, .36 |
| Governed km/h | none | 240 | 200 | none | 180 | 185 | 170 | 95 |
| CdA, ClA m² | .62, .30 | .68, .10 | .62, 0 | .70, 0 | .85, 0 | .80, 0 | 1.25, 0 | 6.0, 0 |
| Rolling coefficient | .011 | .011 | .011 | .012 | .011 | .010 | .013 | .008 |
| Peak μ, slide ratio | 1.15, .90 | 1.05, .90 | 1.00, .88 | .95, .85 | .95, .88 | .95, .88 | .85, .88 | .75, .93 |
| Peak slip angle ° | 7 | 8 | 9 | 9 | 9 | 9 | 10 | 8 |
| Ride Hz front, rear | 2.3, 2.5 | 1.9, 2.1 | 1.4, 1.55 | 1.35, 1.5 | 1.4, 1.5 | 1.45, 1.6 | 1.15, 1.05 | 1.0, 1.0 |
| Damping ζ bump, rebound | .35, .60 | .30, .50 | .25, .45 | .25, .40 | .25, .45 | .28, .48 | .18, .32 | .20, .35 |
| Travel up, down m | .06, .06 | .07, .07 | .09, .10 | .09, .10 | .10, .12 | .09, .11 | .11, .14 | .08, .10 |
| Roll gradient °/g | 0.9 | 1.8 | 3.5 | 4.5 | 4.0 | 3.0 | 6.5 | 9.0 |
| Steering lock ° | 34 | 34 | 35 | 36 | 35 | 35 | 36 | 45 |
| Brakes ×mg, front bias | 1.30, .60 | 1.25, .62 | 1.20, .65 | 1.15, .65 | 1.20, .65 | 1.20, .62 | 1.10, .60 | .50, .55 |
| Handbrake ×mg | .70 | .65 | .60 | .60 | .60 | .60 | .55 | 0 |

The rows model a C8 Stingray, a 2.3 L turbo coupe, a compact sedan, a 2006 Yaris, a RAV4-class crossover, an IONIQ 5 AWD, a loaded F-150 2.7 and an Xcelsior XD40; no name appears in the game. Masses, power, torque, governors and wheelbases come from References, plus 75 kg of driver, 700 kg of load (the pickup is rated 805 kg) and 2,100 kg of riders (chosen: 30 at 70 kg). The hatchback's 70 kW is 79 kW new times 0.88 for twenty years of wear (chosen so it struggles past 150 km/h). The bus's 209 kW and 1,220 N·m are chosen as a common rating for its engine family, since no sheet gave one. Gearing, drag, lift, rolling, roll centres, ride, damping, travel and roll gradients are chosen to give the measured performance below and GTA's class ordering. Shift time is 0.36 s divided by the GTA shift rate of the matching class (chosen constant: the bus's gap). Inertia is that of a solid box of the vehicle's size times GTA's multipliers for roll, pitch and yaw: 1.0, 1.3, 1.5 for the two sport rows, 1.6, 2.0, 2.4 for the bus and 1.2, 1.2, 1.3 for the rest.

Trims change the row, not the code: `worn` multiplies power and brakes by 0.85, μ by 0.95 and damping by 0.6; `electric` swaps the engine and gearbox for the ev-crossover motor, final drive and governor and multiplies mass by 1.16, as `handling()` does today; `rare` turns the sport body into rare-sport; `loaded` adds a point mass to the pickup (bed centre, 0.95 m high) or the bus.

### Suspension

Corner mass m_c = m × axle share / 2. Spring rate k = m_c (2πf)², force = max(0, m_c g + k (d − d₀)) where d is compression and d₀ rest compression, so ride height does not depend on frequency (a plain spring would sag the bus 0.25 m). Damping c = 2ζ√(k m_c), with ζ bump while compressing and ζ rebound while extending. Past the up travel a bump stop adds 10k and twice the damping; at 1.5 times the up travel the chassis is pushed out along the ground normal and the closing velocity removed.

Anti-roll bars: total roll stiffness K = m g (h_cg − h_rc) / φ_g with φ_g in rad per g. Springs give k t²/2 per axle; the front bar is max(0, 0.55K − k_f t_f²/2), the rear max(0, 0.45K − k_r t_r²/2), and each pushes its wheels by K_bar (d_left − d_right) / t². Evaluated: rare-sport needs 352,600 N·m/rad and gets bars of 100,700 front and 1,400 rear; hatch-2006 needs 67,500 and gets 9,400 and 10,000; the bus's springs alone give 575,000 of the 576,000 needed, so it has no bars, like GTA's bus; the pickup's rear bar clamps to 0 and it rolls 6.3° per g.

### Wheels and tyres

Each wheel casts a ray from its hardpoint down the chassis axis over up travel + down travel + radius, reading height from `phys.plan.floor(x, z)` as today's driving does and the normal from central differences 0.25 m apart. No hit means full droop.

Grip follows one curve in both directions: for slip s against its peak s_p, F/F_max = sin(π/2 · s/s_p) up to s_p, then falls linearly to the slide ratio at 2s_p and stays there. Lateral slip is α = atan2(v_lat, max(|v_long|, 2.5 m/s)) against the row's peak angle; longitudinal slip is κ = (ωr − v_long) / max(|v_long|, 1 m/s) against 0.10. F_max = μ_eff F_z × surface grip, with μ_eff = μ (1 − 0.10 (F_z/F_z0 − 1)) clamped to 0.75μ to 1.1μ (chosen: it gives gentle understeer at the limit). When √((F_x/F_x,max)² + (F_y/F_y,max)²) exceeds 1, both forces scale down by the same factor. The 2.5 m/s floor is chosen so the lateral rate stays under 0.4 per step.

Wheel spin integrates dω = (drive − brake − F_x r) / I_w with I_w 1.2 kg·m² for cars, 2.5 for the pickup and 12 for the bus (chosen). If a step would carry ω across the rolling value v_long/r, ω is set to it and F_x is the force needed, capped by F_max, Below 0.5 m/s with no throttle each contact removes its sideways velocity, and its forward velocity when braking or parked, with force capped by F_max, so a car stays put on the plaza's 7% grade.

Rolling resistance is C_rr F_z per wheel times tanh(v/0.5), so it never flips sign at rest. Drag is ½ρ CdA v² with ρ = 1.225 kg/m³; downforce ½ρ ClA v² is split 45% front and 55% rear.

Surface grip comes from `floorType(terrain, x, z)` in `src/sound.ts` until the ground-surfaces item exists: asphalt 1.0, paving 0.95, indoor tile or carpet 0.90, grass 0.55 with rolling coefficient 0.05 (chosen). Wetness from `gfx.air.wetness.value` multiplies asphalt and paving by 1 − 0.18 × wetness.

### Engine, gearbox and drive

Torque rises linearly from 0.7 × peak at idle to peak at its stated rpm, stays flat, and is capped by power / ω so peak power arrives at its stated rpm. Evaluated for rare-sport: 446 N·m at idle, 637 at 5,150 rpm, 546 at 6,450 (369 kW), 534 at 6,600; drive is 0 at redline. In first gear under throttle engine rpm is at least 0.55 × redline (clutch slip or converter stall). The bus multiplies first-gear torque by 1 + 0.8 × max(0, 1 − wheel rpm / engine rpm) for its converter. Drivetrain efficiency is 0.90 (chosen). The motor gives 605 N·m until it reaches 239 kW, then constant power.

The gearbox upshifts above (0.55 + 0.40 × throttle) × redline and downshifts only when the lower gear would sit at least 400 rpm below that threshold, never within 0.6 s of the last shift; every upshift in the rows drops rpm by at least 20%, so it cannot hunt. Throttle above 0.9 kicks down at once if the lower gear stays under 0.9 × redline. Drive is 0 for the shift time. Lifting in gear gives engine braking of 0.2 × peak torque × rpm/redline; electric rows regenerate 0.08 g, matching today's extra 0.76 m/s² coast. There is no idle creep, as in GTA V. Drive splits between axles by front share and equally between an axle's wheels. A governor cuts drive above its speed. Reverse uses first gear's ratio, stops at 36 km/h and is capped at 4.6 m/s², today's values.

### Brakes and inputs

Brake force is the row's capacity × m g, split by front bias and equally across an axle, as wheel torque. ABS on every row trims a wheel's brake torque to keep its slip above −0.10. The handbrake acts on the rear wheels without ABS. With the service brake on, or today's braking latch set, below 0.3 m/s the body goes to rest and speed reads exactly 0.

The body takes throttle 0 to 1, brake 0 to 1, steer −1 to 1 and a handbrake flag. Until the driving-controls-and-camera item replaces it, `Driving.step` maps W to throttle, S to brake when moving forward above 0.5 m/s and to reverse otherwise, A and D to steer, and Space to the handbrake. The front wheels move toward their target at lock per 0.30 s and recentre at lock per 0.20 s (chosen: quick without a one-frame snap). The steering assist caps the angle at δ_max(v) = min(lock, atan(L μ g / v²) + peak slip angle), the angle for a turn at the grip limit plus the tyres' peak slip, so full steer finds the limit without passing it. Evaluated: at rest the cap is the lock; rare-sport at 69.4 m/s gets 7.4°; the bus at 25 m/s gets 12.9° of its 45°.

### Measured performance

On flat dry asphalt with a straight-line input and the assist on, each row must meet these within ±12%. They come from a point-mass simulation of the rows with traction, load transfer, shift gaps, drag and rolling.

| Row | 0–50 s | 0–100 s | 130–150 s | Top km/h | Stop from 100 m |
|---|---|---|---|---|---|
| rare-sport | 1.6 | 3.4 | 1.4 | 300 (redline in 7th) | 36 |
| sport | 2.1 | 5.0 | 2.2 | 240 | 40 |
| sedan | 2.9 | 7.6 | 3.7 | 200 | 42 |
| hatch-2006 | 3.5 | 10.9 | 8.6 | 180 | 44 |
| hatch-2006 worn | 4.1 | 13.0 | 12.2 | 169 | 46 |
| crossover | 2.8 | 7.4 | 4.1 | 180 | 44 |
| ev-crossover | 1.9 | 4.9 | 2.6 | 185 | 44 |
| pickup loaded | 2.6 | 6.9 | 4.1 | 170 | 49 |
| bus | 8.9 | none | none | 95 | 79 |

Rare-sport reaches 250 km/h in 17.2 s and 778 m on the flat, and 18.1 s and 827 m on Columbia Street's 1.6% climb. Steady grip on a 40 m circle: rare-sport 1.05 g, hatch-2006 0.83 g, loaded pickup 0.75 g, bus 0.62 g, with roll of 0.95°, 3.7°, 4.7° and 5.6°. The bus's rollover threshold (half track over CoM height) is 0.91 g and the loaded pickup's 1.08 g, both above their grip, so nothing rolls on a flat road; a sideways kerb strike can still tip the bus.

## States and edge cases

A body is `asleep` (not integrated), `awake` (full step), `coarse` (30 Hz, wheel spin held at rolling speed), `airborne` (no wheel touching: gravity, drag and angular damping of 0.2 per second) or `held` (at rest under brake). It sleeps after 1.0 s below 0.05 m/s and 0.02 rad/s with four wheels touching and no input, and wakes on input, contact, a ground change over 0.02 m under a wheel, or `wake()`. The player's car never runs coarse.

A wheel landing with a closing speed above 2 m/s emits `handling:landed`; a hit past 1.5 times the up travel emits `handling:bottomed`. A body more than 100° from upright for 3 s under 1 m/s emits `handling:stuck` with reason `flipped`, and one with all wheels hanging for 2 s emits it with reason `beached`; recovery belongs to the vehicle-framework item.

Exiting keeps today's rule (below 0.55 m/s, or any speed when travelling) and the empty body coasts until it sleeps. Pause, map, lift and travel freeze it. A frame over 0.1 s runs 12 steps and drops the rest, so a returning background tab cannot launch the car. A NaN in pose or velocity resets the body to its last finite pose at rest and logs one warning naming the row.

This item saves nothing itself. `snapshot()` returns pose, velocities, wheel spins, gear, rpm and steering angle for the vehicle-framework item to keep; parked vehicles reload at rest and a moving player car is parked by today's `city.leave(true)`. Restoring an older snapshot ignores unknown fields and fills missing ones from the row. An unresolvable row (unknown body or catalogue id) falls back to sedan with one warning. A body removed mid-step is removed after the step, and late contact events for its id are dropped.

Grip follows wetness; nothing depends on time of day or season, and snow and ice arrive through the grip hook.

Traffic contacts use today's `overlap()` and impulse exchange from `src/driving.ts`, now applied at the contact point so an off-centre hit spins the player's car. Pedestrian contact calls `Driving.impact` as today. Parked cars stay static obstacles (their `parking.walls`) until the vehicle-framework item gives them entity state. With no engine running or no fuel, drive is 0.

## Interfaces

Provides, in `src/things/vehicle-handling-physics/`:

- `rows.ts`: `HandlingRow`, `ROWS` for the eight rows above, `rowFor(vehicle)` returning `{row, trim}` from a vehicle-framework definition or, until then, from today's `Car` using the same hash and draws as `handling()` in `src/road-contact.ts`, and `deriveRow(spec)` that builds a row from the vehicle-catalogue item's mass, power, torque, drive, segment, size and governor by scaling the nearest row of that segment.
- `body.ts`: `HandlingBody(row, pose, port)` with `setInputs`, `step`, `pose`, `velocity`, `angularVelocity`, a settable signed `speed` (setting gives that forward velocity with rolling wheels), `wheels[]` (`contact`, `compression`, `load`, `steer`, `spin`, `slipAngle`, `slipRatio`, `surface`), `engine` (`rpm`, `gear`, `shifting`, `throttle`, `load`), `applyImpulse`, `wake`, `sleep`, `snapshot`, `restore`, `dispose`.
- `world.ts`: `HandlingWorld` owning the step, tiers and sleep, with `add`, `remove` and `setGripSource((x, z) => ({grip, rolling}))` for winter-driving-traction.
- Events through feature-modules' hooks: `handling:slip` when a wheel starts or stops sliding (|α| over 1.5 × peak or |κ| over 0.2) with vehicle id, wheel, surface and slip speed, for vehicle-effects and vehicle-audio; `handling:shift`; `handling:landed`; `handling:bottomed`; `handling:stuck`.
- `assists {steer, abs}` for difficulty-and-assists.
- In `?qa` builds, `walk.handling`: `spawn(rowId, {x, z, yaw, speed, trim})` (cars drawn with `motorModels()` geometry from `src/motors.ts`, pickup and bus as boxes of their size), `drive(keys)` with keyframes `[t, throttle, brake, steer, handbrake]`, `laneKeep(name, firstX, firstZ)` steering by clamp(1.5 × heading error rad + 0.15 × offset m, −1, 1) along that drive record, `watch({x, y, z, yaw, pitch})` for a fixed recording camera, `telemetry()` and `clear()`.

Uses:

- physics-and-ragdoll has no spec; its wishlist entry promises rigid bodies for vehicles and impacts with mass and speed. Assumed: a `RigidBody` with `applyForceAt` and `applyImpulseAt`, a `raycast(from, dir, length)` and contact callbacks. Fallback now: `chassis.ts` (semi-implicit Euler, normalised quaternion) and `ground.ts` (rays against `phys.plan.floor`) behind a `PhysicsPort`, so switching changes one file. Static collision uses `phys.blocked` with today's ten-point chassis pattern, removing velocity into the blocked side and keeping today's single-axis slide and 0.18 bounce.
- vehicle-framework has no spec; its entry promises one definition per vehicle with wheel parts, engine and fuel state and a saved condition. Assumed: a `handling` field (row id plus multipliers from hobby-car-modding), wheel nodes `wheel_fl`, `wheel_fr`, `wheel_rl`, `wheel_rr` giving hardpoints and radius, `engineOn`, `fuel` and `condition`; it applies each wheel's `compression`, `steer` and `spin` to its parts. Fallback now: hardpoints from `distant()` in `src/motors.ts` (axles at ±0.29 × length, track = width − 0.2 m, radius 0.353 m), condition from the trim, the body pose drawn through the car's matrix and spin through its `wheel` field.

Code this item replaces:

- `Driving.step` in `src/driving.ts` keeps its signature and side effects (`c.x`, `c.y`, `c.z`, `c.a`, `c.matrix` now with full pitch and roll, `m.rx`, `m.rz`, `m.wheel`, `m.brake`, `p.teleport`, `p.vx`, `p.vz`, `distance`, the camera yaw follow), fed by a `HandlingBody`. `speed`, `braking`, `profile`, `impact`, `obstacles`, `nearby`, `unstore`, `enter`, `landing`, `park` and `store` keep their behaviour for `src/main.ts`, `src/connections.ts`, `src/cabins.ts` and the QA scripts `tests/play.mjs` and `tests/driver-*-play.mjs`.
- `handling()` in `src/road-contact.ts` is deleted once `rowFor` replaces it in `src/driving.ts` and `tests/free-roam.test.mjs`; `overlap`, `widths`, `lengths` and `roofs` stay.
- The old coast becomes rolling, drag and engine braking (0.3 to 0.9 m/s² at 50 km/h).
- In `tests/free-roam.test.mjs` the fleet test's bounds become: rare top over 75 m/s, worn hatch top under 50 m/s, an electric row at 50 km/h within 2.2 s, the same row for the same car twice. Its other tests, `tests/city-life.test.mjs`, `tests/driver-return.test.mjs` and `tests/phillip-exit.test.mjs` pass unchanged.

## Coverage

Every drivable vehicle on the map uses a row. Today that is the player's car and the 6,549 parked cars placed by `populate` in `src/stalls.ts` from OpenStreetMap parking data, which resolve with today's trim draws to: sedan 1,077, sedan worn 262, sedan electric 308, crossover 1,101, crossover worn 228, ev-crossover 321, hatch-2006 1,089, hatch worn 264, hatch electric 316, sport 1,137, sport electric 271, rare-sport 175. The pickup and bus rows serve the QA spawner now and the full-size-pickups and grt-bus-fleet models later; vehicle-catalogue later sets fleet shares through `deriveRow`. Traffic on the 41 drive records stays kinematic.

## Milestones

```json
[
  {"title": "Handling rows and fleet mapping", "goal": "rows.ts holds the eight rows and the trims, rowFor resolves any Car with the same draws as handling(), and the QA overlay names the row of the player's car."},
  {"title": "Chassis, fixed step and raycast suspension", "goal": "A HandlingBody sits on four sprung raycast wheels at 120 Hz with bump stops, anti-roll bars and sleep, settles without jitter, and the QA spawn and recording camera work."},
  {"title": "Tyre forces and wheel spin", "goal": "Grip curves, the friction ellipse, load sensitivity, the low-speed hold and clamped wheel spin let a pushed car roll, coast and corner with no drive yet."},
  {"title": "Engine, gearbox, drive split and drag", "goal": "Engine curves, shifts with power gaps, the electric motor, drive splits, governors, reverse, engine braking, rolling resistance, drag and downforce give each row its straight-line numbers."},
  {"title": "Brakes, handbrake, inputs and steering assist", "goal": "Brakes with ABS and bias, the handbrake slide, the held state, the key mapping and speed-limited steering work in the harness and the QA spawn."},
  {"title": "Player car on the new model", "goal": "Driving.step runs a HandlingBody with every public field and side effect kept, rowFor replaces handling(), and all driving tests and QA scripts pass."},
  {"title": "World contact and surface grip", "goal": "The suspension climbs kerbs, walls and parked cars stop the chassis with today's slide and bounce, traffic and pedestrian contacts keep their responses with off-centre spin, and grass and wet roads change grip."},
  {"title": "Tune the car rows", "goal": "rare-sport, sport, sedan and hatch-2006 with its worn trim meet their acceleration, top speed, braking, grip and roll targets in the harness and on Columbia Street."},
  {"title": "Tune the crossover, electric, pickup and bus rows", "goal": "crossover, ev-crossover, the loaded pickup and the bus meet their targets, including the electric launch, the pickup's bounce and the bus's lean on Phillip Street."},
  {"title": "Tiers, events, snapshots and performance", "goal": "Full and coarse tiers, sleep and wake, snapshot and restore, all events, and 40 awake bodies within the frame budget."},
  {"title": "Every vehicle on the map resolves to a row", "goal": "All 6,549 parked cars resolve with the stated counts, each body type is driven at five places across the map, and a fleet audit prints the distribution."}
]
```

## Acceptance checks

Common setup: a `?qa` build on localhost at 1280×720, `walk.freeze()`, `walk.waterloo.set({minute: 840, sky: 'Clear'})` (14:00, dry), `walk.traffic.cars = []` and every lane's `entering` set to 1e9. Time advances by `walk.update(1/60)`. Rows come from each car's key hash; there are no other random draws. "Player camera" is the driving chase camera, 7.15 m behind at pitch 0.31 rad. The flat harness is Node with the empty world from `tests/free-roam.test.mjs`. The Columbia start is the Columbia Street West record whose first point is (−1459.73, 22.64), at arc 300 m: (−1190.01 m east, −108.63 m south), ground 4.03 m, yaw −1.1209, eastbound. The Phillip approach is the Phillip Street record whose first point is (46.32, −1419.23), at arc 1180 m: (392.82, −350.52), yaw −2.6462; its right-hand bend runs from arc 1300 to 1320 near (450.1, −245.1).

1. Milestone 1, player camera: from (258.82, −246.92) facing 0.4904, press E at the plaza car with key 257.45/-246.19/1. The overlay reads "ev-crossover".
2. Milestone 1, wide: in Node, `rowFor` over every parked car from `tests/world.mjs` gives exactly the Coverage counts, and the same car twice gives the same row and trim.
3. Milestone 1, edge: `rowFor({body: 7, coat: 1})` returns sedan with one warning; a second call warns no more.
4. Milestone 2, player camera: `spawn('sedan', {x: -1190.01, z: -108.63, yaw: -1.1209})` and wait for state `asleep`. It sleeps within 1.5 s with four wheels touching, and its height then changes under 1 mm over 10 s.
5. Milestone 2, wide: `watch({x: -1170, y: 30, z: -60, yaw: -2.6, pitch: -0.6})`; spawn all eight rows 15 m apart along the Columbia start lane, 0.5 m up. Each drops and settles on the road.
6. Milestone 2, edge: in the harness drop the bus from 1.0 m. `handling:bottomed` fires once, the body is still within 2.0 s and no value is NaN.
7. Milestone 3, player camera: spawn hatch-2006 at the Columbia start with `speed: 20` and no input. It decelerates by 0.15 to 0.45 m/s² and drifts sideways under 0.5 m over 200 m.
8. Milestone 3, wide: in the harness give sedan 15 m/s and hold front steer at 3°. It settles on a circle at 0.30 to 0.47 g (0.45 g kinematic, less with understeer) with yaw wobble under 0.5°.
9. Milestone 3, edge: sedan at rest on a 7% harness slope with brake 1 moves under 5 mm in 60 s; side-on to the slope with no brake it moves under 5 cm.
10. Milestone 4, player camera: rare-sport at the Columbia start with `laneKeep('Columbia Street West', -1459.73, 22.64)` and throttle 1. Every upshift in telemetry shows a 0.12 ± 0.02 s drive gap, and it passes 250 km/h within 950 m.
11. Milestone 4, wide: in the harness at full throttle from rest every row meets its 0–50, 0–100 and top speed values within ±12%.
12. Milestone 4, edge: hatch-2006 at full throttle for 90 s in the harness never shifts within 0.6 s of a previous shift and never shifts down then up within 2 s.
13. Milestone 5, player camera: sedan spawned at the Columbia start at 100 km/h brakes fully from t = 1.0 s. It stops in 42 m ± 12% with under 2° of yaw, no wheel slip below −0.12, and speed exactly 0.
14. Milestone 5, wide: `watch({x: -1150, y: 12, z: -150, yaw: -2.2, pitch: -0.35})`; sport at 40 km/h from the Columbia start gets the handbrake from t = 0.5 s for 0.8 s with steer 0.6. The rear wheels lock, it yaws over 30° within 1.2 s, and steer −0.8 from t = 1.3 s stops the yaw rate within 1.0 s.
15. Milestone 5, edge: rare-sport at 69.4 m/s in the harness with steer 1 for 2 s keeps its front wheels under 7.5° and its yaw rate under 0.6 rad/s. With the assist off the wheels reach lock within 0.3 s.
16. Milestone 6, player camera: enter the plaza car as in check 1, hold S for 1.0 s with steer 0.18, then set `braking = true` for 1.0 s. It reverses over 1.9 m, its yaw increases, it stops with speed exactly 0, and E parks and exits.
17. Milestone 6, wide: `npm test` and `npm run verify` pass, including the four test files named in Interfaces.
18. Milestone 6, edge: at 30 km/h in the plaza car press E; the HUD shows "km/h · Brake", the car stops and E exits as today. `walk.go` while driving parks the car without error.
19. Milestone 7, player camera: sedan from the Phillip approach at 30 km/h steers right into the kerb at about 20°. The body rises under 0.25 m, does not stop dead and is never airborne for over 0.2 s.
20. Milestone 7, wide: `watch({x: 440, y: 25, z: -300, yaw: -0.6, pitch: -0.7})`; a traffic car spawned stopped 40 m ahead on the Phillip lane is hit by sedan at 30 km/h, 1 m off its centreline. The traffic car exceeds 2 m/s, the player's car yaws over 5°, and the two do not overlap afterwards.
21. Milestone 7, edge: with `sky: 'Rain'` and wetness above 0.9, sedan stops from 100 km/h on the Columbia start in 49 to 56 m. Spawned on the grass at (−1184.8, −97.8) with the same yaw, its 0–50 km/h takes at least 1.5 times its road time.
22. Milestone 8, player camera: rare-sport with `laneKeep` and throttle 1 from the Columbia start reaches 250 km/h within 950 m (827 m expected) and stays within 1 m of the lane; full brake then stops it within 260 m with under 3° of yaw.
23. Milestone 8, wide: `watch({x: -1100, y: 20, z: -200, yaw: -2.0, pitch: -0.4})`; hatch-2006 and rare-sport start side by side at the Columbia start with throttle 1. At 12.0 s rare-sport leads by over 180 m, and at 20.0 s the hatch is under 150 km/h.
24. Milestone 8, edge: each car row held at its limit on a 40 m harness circle gives steady grip within ±10% of the stated value, roll under 1.2° for rare-sport and 3° to 4.5° for hatch-2006.
25. Milestone 9, player camera: ev-crossover and hatch-2006 at rest side by side at the Columbia start get throttle 1 at t = 0. The electric reaches 50 km/h by 2.2 s and leads by at least 6 m then.
26. Milestone 9, wide: `watch({x: 470, y: 18, z: -280, yaw: -0.8, pitch: -0.5})`; the bus held at 30 km/h by `laneKeep` from the Phillip approach leans out 1.4° to 2.4° in the bend, while rare-sport on the same path leans under 0.4°.
27. Milestone 9, edge: in the harness the loaded pickup at 50 km/h drops off a 0.10 m step. Its body height shows at least three peaks over 5 mm and settles within 3.0 s; rare-sport shows at most two and settles within 1.0 s.
28. Milestone 10, player camera: drive the plaza car for 60 s with one fixed key timeline; average frame time is within 0.3 ms of the old model's on the same timeline.
29. Milestone 10, wide: 40 awake sedans spread over 400 m of the Columbia lane under a `watch` camera cost under 1.0 ms of update per frame at 60 fps; those over 120 m from the camera run at 30 Hz, and all sleep within 3 s of input stopping.
30. Milestone 10, edge: a sedan snapshotted at 80 km/h mid-corner and restored into a new body matches the original's next 2 s within 0.05 m. A body removed mid-step gets no later events.
31. Milestone 11, player camera: drive 200 m from each of the parked cars 257.45/-246.19/1, 272.20/-253.75/2, 262.32/-232.44/2 and 277.70/-193.74/3; the overlay shows ev-crossover, hatch worn, hatch-2006 and rare-sport.
32. Milestone 11, wide: the fleet audit prints the Coverage counts, and sedan runs for 30 s at the Columbia start, the Phillip approach, (75.5, 364.3) on Ring Road, (355.2, −150.3) on University Avenue West and (1332.8, 587.8) on Caroline Street North with no warning and never below the road.
33. Milestone 11, edge: a car whose saved definition names an unknown row id drives as sedan with one warning, and does so again after a reload.

## Out of scope

- Keys, touch controls and cameras: driving-controls-and-camera. AI drivers on this model: traffic-driver-ai.
- Damage, punctures and engine failure: vehicle-damage-and-deformation, tyres-wheels-and-mechanical-damage.
- Snow, slush and ice: winter-driving-traction. Sounds: vehicle-audio. Smoke, spray and skid marks: vehicle-effects.
- Motorcycles and bicycles, trailers, water and aircraft: their own items.
- Models, doors, seats, fuel, saved condition, righting flipped cars and pushing parked cars: vehicle-framework and physics-and-ragdoll. Tuning parts: hobby-car-modding, which writes the multipliers this item reads.
