# Tyre punctures, bent wheels and engine damage

## Summary

A damaged vehicle keeps moving, gets worse in stages and shows each stage before it dies. Tyres lose air, sag, drag and pull the steering, then shred down to a sparking rim. Hard curb strikes, landings and crashes bend wheels, and a badly bent wheel comes off. A crushed radiator leaks, steams and overheats the engine, a worn-down engine smokes, misfires, stalls and finally stops for good, and a holed tank drains fuel onto the road. All of it is saved per vehicle, works on every road vehicle in Waterloo and Kitchener, and stays until someone repairs it.

This item owns tyre pressure and tread, wheel bend, coolant, engine temperature, engine failure stages and fuel leak rate. Dents belong to `vehicle-damage-and-deformation`, tyre forces to `vehicle-handling-physics`, condition points (CP) to `damage-model`, and flames to `vehicle-fire`.

## References

All pages were read on 24 December 2026. **I found no usable GTA V footage of a tyre burst, a smoking engine or a stall, so no timing below was counted from GTA V.** The three clips marked "counted" are other footage whose decoded frames I counted. "Counts the builder owes" says what to measure.

What GTA V does:

- [SetVehicleEngineHealth](https://raw.githubusercontent.com/citizenfx/natives/master/VEHICLE/SetVehicleEngineHealth.md), undated community documentation: 1000 is a perfect engine, 300 is "smoking and losing functionality", and at 0 the engine catches fire. Take 30% as the smoke threshold and 0% as death.
- [SetVehiclePetrolTankHealth](https://raw.githubusercontent.com/citizenfx/natives/master/VEHICLE/SetVehiclePetrolTankHealth.md), undated: the maximum is 1000 and leaks begin at about 650. Take 65%.
- [SetVehicleTyreBurst](https://raw.githubusercontent.com/citizenfx/natives/master/VEHICLE/SetVehicleTyreBurst.md), undated: each wheel has its own state, a flat amount from 0 to 1000, and a separate flag for running on the rim. Take flat and on-rim as two stages.
- [Grand Theft Wiki, Vehicle Damage](https://www.grandtheftwiki.com/Vehicle_Damage), last edited 2 July 2015. In GTA IV flat tyres break apart at speed and leave a bare rim, and damaged engines clunk and may cut off. In GTA V hard hits break wheels off, and a tank can leak a trail that burns back to the car. No timing is given.
- [GTAHash handling guide](https://gtahash.com/guides/handling), updated 2 September 2026: engine damage has its own multiplier, separate from collision damage. Engine CP is likewise separate from dents here.

Real behaviour:

- [Tyre blow-out study, Sensors 21(24) 8328](https://www.mdpi.com/1424-8220/21/24/8328), 13 December 2021: a blow-out completes within 0.1 s, rolling resistance rises from 0.014 to 0.42, and cornering stiffness falls to 28%. Take the 0.1 s and soften the other two.
- [SAE 970954](https://www.sae.org/publications/technical-papers/content/970954/), 1997, read only as a search extract: drivers of six vehicles easily regained control after losing a tyre at up to 45 mph, so the pull must be easy to hold.
- [Spike strip](https://en.wikipedia.org/wiki/Spike_strip), edited 12 December 2026: hollow spikes let the air out at a steady rate, so a strip never bursts a tyre here.
- [Truck tyre blow-out](https://tenor.com/view/blow-out-tire-gif-9534421), 20 August 2017, 12.5 fps, 67 frames, counted: first cloud at frame 52 (4.16 s), fullest at 53 to 54, still thinning at 58 (4.64 s). The burst shows in one frame and its cloud lasts at least 0.48 s.
- [Trailer tyre on a highway](https://tenor.com/view/goodyear-tire-tire-explode-fuck-goodyear-bad-tire-gif-25751710), 23 May 2022, 20 fps, 80 frames, counted: first dust at frame 38 (1.90 s), rubber in the air at 39 to 41, full dust at 42 (2.10 s), dust still present at 48 (2.40 s).
- [Pickup driving on a front rim at night](https://tenor.com/view/grinding-driving-on-the-rim-sparks-flat-tire-wont-stop-gif-15837638), 19 December 2019, 20 fps, 121 frames, counted: sparks show in each of the first ten frames, in a low, narrow, yellow-white stream from the contact point to past the rear wheel, about 3.6 m.

Project sources: [vehicle-damage-and-deformation.md](vehicle-damage-and-deformation.md), [vehicle-handling-physics.md](vehicle-handling-physics.md), [vehicle-framework.md](vehicle-framework.md) and [vehicle-audio.md](vehicle-audio.md) are specs and are not built. The first three and `breakage-and-debris` are prerequisites, finished before this item starts. `vehicle-audio`, `vehicle-fire` and `traffic-driver-ai` may be missing then. [damage-model.md](damage-model.md) is built in `src/things/damage-model/`. The code has no puncture, leak, smoke or engine wear today.

## Player experience

**A burst.** A tyre pops in a single frame with a grey-white puff. That corner sinks 45 mm, a flapping sound starts at wheel speed, and the car drifts towards the flat side. A little opposite steering holds it, so a chase on three tyres is slower but possible.

**A spike strip or a nail.** Air hisses out and the corner sinks over about 5 seconds for a strip, or over days for a nail. The player hears it before feeling it.

**On the rim.** On a flat at 50 km/h, chunks of rubber fly up behind the wheel. After about 34 seconds the tyre is gone, the wheel grinds, and sparks stream back past the rear wheel, except on grass and snow.

**A bent wheel.** After a hard curb strike the car no longer tracks straight, the wheel wobbles and the steering trembles with it. A worse hit takes the wheel off, and it rolls away.

**A leaking radiator.** After a front crash, white steam comes from the grille or hood gap within a second, and green coolant drips under the nose. The engine pulls normally for minutes. Then the steam thickens, power fades, and the steam stops when no water is left.

**A dying engine.** With thin grey smoke the engine starts to hesitate. With black smoke it cuts out, and while the player holds W the starter cranks until it catches. At last there is a clunk, a dense black cloud and silence, and the car rolls to a stop. Steering and brakes still work.

**A leaking tank.** Fuel leaves a dark wet line behind the car or a growing puddle under it, until the car runs dry.

A good version can be read from outside with the sound off: white steam, grey smoke, black smoke, wet line, sagging corner and sparks all differ. A bad version turns every fault into the same smoke, kills the car without warning, makes a flat car impossible to steer, bursts tyres on ordinary curbs, or shows a message instead. No new key, press or prompt is added.

## Behaviour and numbers

Every number without a link or a named spec is chosen. "Side" means the side of the affected wheel. Sedan figures use mass 1,305 kg, wheelbase 2.72 m, track 1.49 m, tyre radius 0.34 m, and static wheel loads of 3,840 N in front and 2,560 N behind, all from the handling spec.

### Tyre pressure

Each tyre stores `p`, its pressure above the atmosphere as a share of normal, from 0 to 1. Normal is 240 kPa and the atmosphere is 101 kPa. Holes add up. A hole of diameter `d` in mm lets absolute pressure fall as `exp(−k·t)`, with `k = 0.003126·d²` per second. That is sonic flow at 199 m/s with a discharge factor of 0.6 out of 30 L of air. Therefore:

`p = clamp((341·exp(−k·t) − 101) / 240, 0, 1)` from a full tyre. From any other start, replace 341 with 240·p₀ + 101.

| Cause | Hole | k per s | to p 0.5 | to p 0.25 | to p 0 |
|---|---|---|---|---|---|
| Nail or screw, still in the tread | leak of 2 psi a day | 0.00000048 | 10.5 days | 18.1 days | 29.3 days |
| 1 mm hole | 1 mm | 0.00313 | 139 s | 240 s | 389 s |
| One 5 mm spike | 5 mm | 0.0782 | 5.55 s | 9.60 s | 15.57 s |
| Spike strip, 2 spikes per tyre | 7.07 mm | 0.156 | 2.77 s | 4.80 s | 7.79 s |
| Knife slash | 20 mm | 1.25 | 0.35 s | 0.60 s | 0.97 s |
| Burst | 62.4 mm | 12.17 | 0.036 s | 0.062 s | 0.100 s |

A bullet that hits a tyre is a burst, so a good shot has an immediate result. A strip leaves 2 spikes in each tyre that crosses it, which gives the player about 5 seconds to react. The nail rate is chosen.

Nothing punctures at random during normal driving. Punctures come only from a named cause: `nail`, `spike`, `slash`, `bullet`, `curb`, `landing`, `crush`, `heat` or `service`.

Bands with names for other items: `sound` at p of 0.75 and more, `low` from 0.25 to below 0.75, `flat` below 0.25, `shredding` when flat with tread below 0.5, and `rim` when tread is 0.

### What a soft tyre does

Let `f = 1 − min(1, p/0.75)`. It is 0 at p 0.75 and above, 0.667 at p 0.25, and 1 at p 0. A tyre with tread uses these values:

| Effect | Formula | p 0.75 | p 0.25 | p 0 | On the rim |
|---|---|---|---|---|---|
| Grip factor | 1 − 0.5·f | 1 | 0.667 | 0.5 | 0.35 |
| Extra rolling drag, share of wheel load | 0.14·f² | 0 | 0.062 | 0.14 | 0.05 |
| Smaller rolling radius | 0.045·f m | 0 | 0.030 m | 0.045 m | 0.08 m |
| Steering pull at a front wheel, towards its side | 0.6°·f | 0 | 0.4° | 0.6° | 0.6° |

- A rear wheel pulls 0.3 times as much as a front wheel.
- The measured drag of 0.42 would hold back four flat tyres with 4.1 m/s² and stop most cars. At 0.14 it is 1.37 m/s², so the car crawls on. One flat front tyre costs 0.14 × 3,840 = 538 N, or 0.41 m/s².
- The drag of a front flat turns the sedan with 401 Nm. Holding it needs 147 N of side force, 3.5% of what one sound front tyre can give.
- As tread falls from 0.5 to 0, blend all four values in a straight line from the p 0 column to the rim column.
- While the driver holds the throttle, total extra drag is limited to 60% of the drive force the engine can give in that step, so a weak engine still moves four flat tyres. The limit does not apply when coasting or braking.

### Tread and rubber

`tread` is 1 for a whole tyre and 0 when nothing is left. It falls only while the tyre is flat (p below 0.25) and the wheel is loaded and turning or sliding:

`tread lost per metre = 1/L`, with `L = 600 − 450·clamp((v − 8.33)/19.44, 0, 1)` metres and v in m/s.

| Speed | L | Time to the rim |
|---|---|---|
| 30 km/h and below | 600 m | 72 s at 30 km/h |
| 50 km/h | 471 m | 33.9 s |
| 80 km/h | 279 m | 12.5 s |
| 100 km/h and above | 150 m | 5.4 s at 100 km/h |

Distance is the larger of the car's travel and the tyre surface's travel, so spinning a flat wheel on the spot also shreds it. When the handling `slip` is 1.2 or more, tread falls 4 times faster. A wheel off the ground loses none.

From tread 0.5 to 0 the wheel throws 12 pieces, one at each fall of 1/24. Each is 0.08 to 0.30 m long and leaves the top rear of the tyre at 0.3 to 0.6 of road speed, between 15° and 45° above the ground. At 0 the remaining ring comes off in one piece 0.9 m long.

### Running on the rim

- The rim has the grip, drag and radius given above. Four rims on dry asphalt brake at 3.78 m/s² plus 0.49 m/s² of drag, so 50 km/h to 0 takes 22.6 m, against 10.0 m on good tyres.
- Sparks need a loaded rim, asphalt, concrete, paver or steel under it, and a speed over 2.0 m/s. The rate is `min(240, 12·v)` sparks per second per rim: 24 at 2 m/s, 167 at 50 km/h, and 240 from 20 m/s. A locked rim uses the same rule.
- Each spark starts at the contact point and leaves backwards at 0.3 to 0.7 of road speed, 2° to 15° above the road and within 8° to each side. It falls at 9.81 m/s², lasts 0.25 to 0.45 s and bounces once at 0.3 of its speed. The stream looks continuous and 3 to 4 m long.
- Wetness of 0.3 or more halves the rate. Ice, snow deeper than 5 mm, grass, gravel and soil give no sparks. On soil and grass the rim cuts a mark, which `footprints-and-tracks` draws.
- While at least one rim sparks, one light moves with the nearest rim: colour #FFC27A, range 4 m, intensity flickering by ±25% at 20 Hz. Only the two rims nearest the camera get a light.

### Bent wheels

Each wheel stores `bend` in degrees, from 0 to 6. It is the sum of a crush part and a hit part, with 6 as the limit.

- **Crush.** `20 × |u|` degrees, where u in metres is `crushAt` at the wheel. At the sedan's front limit of 0.161 m this is 3.2°. It follows the present crush and shrinks when the body is repaired.
- **Curb.** When a wheel's contact point, `wheels[i].point` in the handling reading, rises by `h` of at least 0.08 m within 0.25 m of travel, the strike is `S = vₙ × h / 0.148`. vₙ is the horizontal speed in m/s from the hub towards the new contact point, and 0.148 m is the measured Columbia Street curb. S is limited to 40. At S of 13 or less nothing happens. Above 13, add `0.25 × (S − 13)` degrees. At S of 22 or more, the tyre also bursts.
- **Landing.** After at least 0.30 s with all wheels off the ground, take the downward speed w in m/s at touchdown. Above 6 m/s add `0.4 × (w − 6)` degrees to each wheel that lands in the first 0.10 s, and burst those tyres at 9 m/s or more. 6 m/s is a fall of 1.83 m and 9 m/s one of 4.13 m.
- **Crush burst.** If u at a wheel reaches 0.15 m the tyre bursts.

| Curb of 0.148 m, square on | S | Bend added | Tyre |
|---|---|---|---|
| 40 km/h | 11.1 | 0 | sound |
| 60 km/h | 16.7 | 0.92° | sound |
| 80 km/h | 22.2 | 2.31° | burst |

The limits are chosen so that everyday curb hopping costs nothing. Front and rear wheels are judged separately as each arrives. The same edge cannot count twice for one wheel within 0.5 s.

Effects of a bend of β degrees:

- Steering pull of 0.25°·β towards the wheel's side, times 0.3 for a rear wheel. At 3.2° this is 0.8°.
- Grip factor 1 − 0.04·β: 0.87 at 3.2° and 0.76 at 6°.
- Steering tremble of ±0.05°·β at the turning rate of the wheel, v ÷ (2π·0.34): 6.5 Hz at 50 km/h. The visible front wheels move with it. The camera does not shake.
- Drawn camber of 1.5·β and toe of β, so 3.2° is clearly visible from behind.

At 6° the wheel comes off at the next step. Set `loose` for it, hand the wheel to physics with the velocity of its hub, and let the car run with the handling spec's values for a missing wheel. A detached wheel weighs 18 kg.

**Total pull.** Add the signed pull of all wheels, right positive. Limit it to ±2.0° and to 30% of the steering angle available at the present speed. Full steering at 50 km/h is 15.0°, so 30% is 4.5° and the limit is 2.0°, which leaves at least 13° in hand. At 0.6° and 50 km/h a neutral car drifts `½·v·(v·δ/L)·t²` = 1.49 m in 2 s. The real sedan understeers, so expect 0.5 to 1.6 m. Pull is zero at rest, and grows from 0 to its full value between 0 and 3 m/s.

### Radiator and heat

The radiator is a new `metal` part with 100 CP, `radiator`. A front hit takes `floor(100 × clamp((D − 0.15)/0.40, 0, 1))` CP, where D is the new crush depth in metres at the radiator. Only the increase since the last hit counts. Shots and tools hit the part directly.

| Crash from the deformation spec | D | Radiator CP |
|---|---|---|
| 30 km/h into a resting car | 0.074 m | 100 |
| Wall at 30 km/h | 0.257 m | 74 |
| Wall at 56.3 km/h | 0.579 m | 0 |

The system holds 6.0 L. `C` is the share left. A radiator at r CP leaks nothing at 90 and above, and otherwise `3.0·(1 − r/90) + 0.2` L/min: 0.23 at 89, 0.73 at 74 and 3.2 at 0. Below 60 °C the leak runs at 0.2 of that, because the system is not under pressure.

Engine temperature θ starts at 90 °C in a running car, whatever the weather. While running, θ moves towards `90 + 90·(1 − min(1, C/0.5))` with a time constant of 60 s, so it aims at 90 °C with half the coolant or more and at 180 °C when dry. With the engine off it moves towards the air temperature with a time constant of 600 s.

- **110 °C:** warning lamp state `hot`.
- **120 °C and above:** power is multiplied by `1 − 0.4·clamp((θ − 120)/60, 0, 1)`, down to 0.6. The engine loses `(θ − 120)/180` CP per second, at most one CP every 3 s at 180 °C.

Calculated with these rules and the engine wear below, for an engine that starts at 100 CP and keeps running:

| Radiator CP | Half empty | 110 °C | Dry | Engine 30 CP | Engine dead |
|---|---|---|---|---|---|
| 89 | 771 s | 1,002 s | 1,543 s | 1,553 s | 1,614 s |
| 74 | 245 s | 349 s | 491 s | 687 s | 746 s |
| 50 | 117 s | 184 s | 235 s | 478 s | 537 s |
| 0 | 56 s | 100 s | 112 s | 380 s | 439 s |

Switching off, cooling down and refilling stops the loss at any stage.

**Steam.** Its strength is `max(leak ÷ 3.2, 1.0 × clamp((θ − 105)/25, 0, 1))` when C is above 0 and θ is 80 °C or more, and 0 otherwise. When C reaches 0 the steam ends within 2 s. Steam sprites leave at `16 × strength` per second, last 1.6 s, start 0.15 m wide and end 1.2 m wide, and rise at 1.2 m/s. Below 0 °C air temperature they last 2.4 s.

**Coolant on the ground.** Drops fall under the radiator, and a puddle with colour #5E8F5A at 35% opacity grows under a standing car.

### Engine

The damage model's existing `engine` part gives c, from 0 to 100 CP. Nothing harms it today, because the model's `panel()` never answers `engine`; the deformation item's shared doses and heat will. This item adds wear while the engine runs: 1 CP every 8 s from 30 down to above 15, and 1 CP every 4 s from 15 to 0. From 30 CP that takes 15 × 8 + 15 × 4 = 180 s, chosen so the player can still reach a garage.

| Engine CP | Name | Looks and sounds | Power factor |
|---|---|---|---|
| 51 to 100 | `sound` | normal | 1 |
| 31 to 50 | `warning` | uneven idle, lamp state `engine` | 1 |
| 16 to 30 | `smoking` | grey smoke, short misfires | 0.5 + 0.5·c/30: 1.00 at 30, 0.77 at 16 |
| 1 to 15 | `failing` | black smoke, misfires that can stall | same formula: 0.75 at 15, 0.52 at 1 |
| 0 | `dead` | clunk, black cloud, silence | 0 |

- The engine value given to handling is the product of E from `drive(vehicle)`, this factor and the heat factor, with a floor of 0.25 while the engine is not dead. The smallest raw product is 0.5 × 0.52 × 0.6 = 0.155. The floor lets the car climb the 4° HILL.
- **Smoke.** Sprites leave at `4 + 8·(1 − c/30)` per second, 4 at 30 CP and 12 at 0, and last 2.5 s. They start 0.25 m wide, end 1.8 m wide and rise at 1.0 m/s. The colour runs in a straight line from grey #8C8F92 at 30% opacity at 30 CP to black #1E1D1C at 55% opacity at 15 CP, and stays there. Smoke needs a running or cranking engine, except after death.
- **Misfire.** The next misfire comes after a mean of `3 + 9·(c − 1)/29` s, 12 s at 30 CP and 3 s at 1 CP, multiplied by a random number from 0.5 to 1.5. Torque is 0 for a random 0.25 to 0.60 s, with one cough and one dark puff of 3 sprites. Misfires only occur while the engine runs.
- **Stall.** At 15 CP and below, each misfire becomes a stall with a chance of 1 in 4. The engine state becomes `stalled`, torque and lift-off drag are 0, and steering and brakes work.
- **Death.** At 0 CP the engine state becomes `disabled`. Smoke runs at 12 sprites per second for 60 s and then fades to 0 over 240 s. Send `engineFailed` once. `vehicle-fire` decides whether it burns. Until it exists nothing burns.

**Restart, one timeline.**

1. At 0 s the engine stalls. The state is final and `stalled` is sent in the same step.
2. If W or S has been held for at least 0.10 s after 0.20 s from the stall, cranking begins. With W held throughout that is 0.30 s after the stall.
3. Each crank lasts 0.7 s, as in the audio spec. At its end the engine catches with a chance of `0.35 + 0.5·(c − 1)/14`: 0.35 at 1 CP and 0.85 at 15 CP. Above 15 CP it always catches. The fourth crank in a row always catches.
4. After a failure there is a 0.4 s pause and the next crank starts, if the key is still held.
5. Catching sets `running` and drive returns over 0.15 s. The longest wait is 4.3 s.

Releasing the key lets the present crank finish and starts no other; pressing it again continues the count. Leaving the car, death or an empty tank cancels the crank and drops its late result. An empty tank cranks for 2.0 s once per press and never catches.

The damage model limits one dose to 200, which is 50 engine CP, so one hit cannot kill a sound engine. A hit that takes the last CP skips the remaining stages. Every slow death shows 120 s of grey and 60 s of black smoke without heat, and about 59 s of smoke in total when a dry engine also overheats.

### Fuel tank

The tank is a new `plastic` part, `fuel-tank`. A rear hit takes `floor(100 × clamp((D − 0.20)/0.25, 0, 1))` CP from the rear crush depth at the tank, again only for the increase. The deformation spec caps rear depth at 0.45 m. At 0.336 m, an equal car hitting it at 73 km/h, that is 54, leaving 46. A landing at 9 m/s or more takes 30 CP. Shots take CP directly.

At t CP the tank leaks nothing at 65 and above, and otherwise `2 + 40·(65 − t)/65` mL/s: 2.6 at 64, 13.7 at 46, and 42 at 0. The present `Fleet` car starts with 5,000 mL and would last 119 s at the worst rate, a full 50,000 mL tank 1,190 s. The leak continues with the engine off.

- Take whole millilitres from the framework's fuel store and carry the fraction to the next step. Only the amount the store returns reaches the ground.
- A moving car over 1 m/s leaves one trail piece every 2 m, 0.15 m wide, holding the fuel lost over that distance. Pieces last 60 s. At 50 km/h that is 833 m, or 417 pieces.
- A standing car makes one puddle 1 mm deep, with radius `sqrt(V/(π·0.001))` for V in m³: 0.18 m for 0.1 L and 0.56 m for 1 L. The largest radius is 1.5 m, reached at 7.07 L, and the rest runs off. A puddle dries in 600 s of game time after the last drop.
- Rain above 0.5 mm/h makes both vanish 3 times faster.
- At zero fuel the framework stalls the engine. Normal fuel use belongs to `fuel-and-refuelling`.

### Electric cars

Cars on the `ev` row have no tank, engine smoke, misfire or stall. The same `engine` CP describes the motor. Power uses the same factor, with a floor of 0.25, and the motor dies at 0 CP. At c of 30 and below it gives a chime every 10 s and the lamp state `engine`. The coolant loop leaks like a radiator but never steams, since it runs at 60 °C. When C is below 0.25 the power is limited to half. There is no wear from heat.

### Sounds

Play all of them through `audio-system` at the part's position. The whole game shares 48 voices, so only the 12 loops nearest the camera play (chosen). Levels are chosen relative to that car's engine at idle.

| Sound | Length and rate | Level |
|---|---|---|
| Burst | 0.25 s crack with a 0.5 s rush of air | +18 dB |
| Hiss | while a hole of 1 mm or more drains a tyre with p above 0.02, pitch falling with p | −3 dB |
| Flap | once per wheel turn, 7.5 Hz at 50 km/h on the 0.295 m flat radius | +3 dB |
| Rim grind | continuous, pitch rising 1.5 times from 2 to 28 m/s | +9 dB |
| Radiator | hiss that follows steam strength | −6 dB at 0.23, +3 dB at 1 |
| Misfire | one cough per misfire | +6 dB |
| Death | 0.4 s clunk | +12 dB |
| Fuel drip | patter that follows the leak rate | −9 dB |

`vehicle-audio` owns the starter and engine sounds and follows the engine state.

### Counts the builder owes

Before tuning, capture GTA V at 60 fps, count each interval three times, record the frames in the pull request and replace the chosen value if the median differs by more than 20%: shot tyre to lowest corner; flat tyre at 50 km/h to bare rim; first smoke to first cut-out; cut-out to restart with the throttle held; death to first flame. Without the game, record the chosen values as unconfirmed.

## States and edge cases

**States.** A tyre goes `sound`, `low`, `flat`, `shredding`, `rim`. A wheel is `straight`, `bent` or `off`. An engine follows the CP table and the framework states `off`, `starting`, `running`, `stalled` and `disabled`. Air, coolant and tread only return through a service. A tyre inflated without a repair leaks again.

- **Both bodies.** A strike on a curb or wall only harms the vehicle. A detached wheel pushes other cars and people with its 18 kg; rubber pieces under 0.5 kg push nothing. A spike strip stays in place and usable.
- **Hits need a clear path.** Shots, knives and tools reach a tyre, radiator or tank only through a real contact. Walls, closed doors, floors and other cars in between stop them. Today a car is one box from 0.16 m above the road and its tyres have no shape. Milestone 1 extends the part lookup: a contact on the box's side inside a wheel's circle is that tyre, on the nose the radiator, and low at the rear the tank. A shot below 0.16 m passes under. No gun or knife exists yet, so checks call `puncture`.
- **Closed garage.** A sprite is removed when its centre meets a wall or ceiling, so steam and smoke stay in the room.
- **Overturned car.** The engine stalls after 3 s on its roof and does not crank. Leaks go on. Electric cars are exempt.
- **Entering and leaving.** The engine stops on leaving, as the framework says. Tyres, leaks and cooling go on. An engine at 0 CP makes a car not `operable`, so `Driving.enter` and `src/connections.ts` refuse it, as today. A stalled car can be entered. If the engine dies under the driver, `src/driving.ts` today brakes fully and ignores W and S. Milestone 5 changes that so only drive torque is lost.
- **Never trapped.** No fault blocks leaving, steering or braking.
- **Traffic.** Until `traffic-driver-ai` handles it, a guided car with a flat tyre, a bend of 2° or more or an engine at 30 CP or less goes at most 30 km/h. The guided driver corrects the pull. With a dead engine it stops in its lane and the cars behind queue; none passes it. When it has stood for 300 s and is more than 150 m from the player and out of view, traffic retires it. `Traffic.guidance` gives a stopping distance, not a speed, so milestone 7 limits `d.desired` in `Traffic.advance`. Today a driver retires only at its lane end, so it also adds `Traffic.retire(driver)`, which covers the private `away` list too.
- **Parked and far away.** Vehicles without a body are not simulated; each record keeps the clock instant of its last update. When a vehicle returns, or `clock.subscribe` reports a jump (`reason` other than `tick`), work out pressure, coolant, temperature and fuel for the elapsed game time, `reached − old` ms for a jump, from the formulas. A pinned clock adds nothing. Show the result at once with no burst, hiss or puddle growth. Tread, wear, misfires and bend do not change while away. A parked engine is off.
- **Many effects.** The 18 smoking or steaming vehicles nearest the camera emit. When one drops out, its emission fades over 2 s. Condition continues for all.
- **Weather.** Wind from `wind-field` moves steam and smoke. Snow and ice change grip through handling and multiply with the factors here. Cold, time of day and season cause no faults.
- **Pause.** All timers follow physics time and stop with it.
- **Saving.** Save per vehicle id: p, hole size and tread per tyre, hit bend per wheel, wheel off, C, θ, the time stamp, and the fuel remainder. CP is saved by the damage model and fuel by the framework. Only vehicles that differ from new are saved, at most 2,048 of 200 bytes each, or 409,600 bytes. All features share one browser storage quota, and deformation alone may take 1.23 MB, so the builder must measure the total first. `checkpoint()` writes the whole record, so call it at most every 5 s (chosen); the host also saves on `pagehide`. Above the limit, drop the least damaged, farthest vehicle that the player does not own. Traffic cars, trails, puddles, sparks and thrown rubber are not saved.
- **Save during a burst or crank.** Store the present pressure and `stalled`. After loading, the tyre drains on and holding W cranks again.
- **Bad data.** If `accepts` returns false, the feature starts empty and cannot save for the session. So it checks only the outer shape, and `setup` replaces each bad value by that of a new part, with one warning per vehicle.
- **Failed start, stop and restart.** If `setup` throws, every feature and the map stop, so bad data or a missing texture must not throw. An error in `update` releases this item and all features that require it, and nothing else. Errors in the solver callback are caught and thrown again from `update`. On release this item removes effects and timers and gives `setCondition` back to `vehicle-damage-and-deformation`, which sends its own values. Only a restart of the whole host reads the save and takes the call over again. Results with an old run number are dropped.
- **Repair during use.** A service needs a speed below 0.1 m/s and the engine off, or it is refused. Unfinished steps of an interrupted job change nothing.
- **Repeated hits.** This item takes CP from one part once per incident id and keeps that list itself, because the damage model does not. A second `crushed` event for the same incident only adds the extra depth.
- **Burnt cars.** `vehicle-fire` calls `puncture(vehicle, wheel, 'heat')`, which bursts the tyre and sets tread to 0 after 60 s.

## Interfaces

Code goes to `src/things/tyres-wheels-and-mechanical-damage/`: `state.ts` holds the pure rules and also runs in Node, `effects.ts` the drawing, `sounds.ts`, `lab.ts` and `thing.ts`. Tests go to `state.test.mjs` beside them.

### Provided

`ctx.get('tyres-wheels-and-mechanical-damage')` offers:

- `read(vehicle)`: per tyre `{key, p, band, tread, hole, bend, off}`, `coolant`, `temperature`, `engineBand`, `powerFactor`, `leak` in mL/s, `pull` in degrees and a revision.
- `warnings(vehicle)`: a list of `{kind, wheel?, level}` with kinds `tyreLow`, `tyreFlat`, `rim`, `wheelOff`, `hot`, `engine`, `fuelLeak`.
- `puncture(vehicle, wheel, cause, contact?)`: returns false for a tyre that is already on the rim. A second hole adds to the first.
- `factor(owner, vehicle, {engine?, brake?, grip?[4]})`: other items register multipliers from 0 to 1.2. This item multiplies them all and is the only caller of `setCondition`. `null` removes them.
- `service(vehicle, job)` with jobs `plug`, `inflate`, `fitTyre`, `straightenWheel`, `fitWheel`, `refillCoolant`, `fitRadiator` and `patchTank`. Each changes only its own values. `plug` works on holes up to 6 mm, refuses a slash or burst, and leaves p unchanged. `fitTyre` gives p 1, tread 1, no hole and the tyre part 100 CP. `straightenWheel` clears the hit part of the bend only. CP goes through `beginRepair` to `finishRepair` of the damage model.
- `quote(vehicle)`: the jobs needed.
- `spills(area)`: fuel pieces with position, millilitres, kind (`petrol` or `diesel`) and age, and `ignite(spill)`, which removes the piece when fire takes it over.
- `on(kind, listener)`: `puncture`, `band`, `rim`, `spark`, `bent`, `wheelOff`, `overheat`, `misfire`, `stalled`, `started`, `engineFailed {vehicle, cause, temperature, fuel}`, `leak`, `dry`, `serviced`. Listeners run after the state is stored; their errors are caught, and slow work must wait for a later frame.

An unknown vehicle, wheel, cause, job or event kind is refused with a named reason, never ignored. `contact` holds the point and the `actor`.

Event order for a shot tyre is `puncture`, `band: low`, `band: flat`, and later `band: shredding`, `rim`, also within one step.

### Used

| Owner | Use | Today |
|---|---|---|
| vehicle-damage-and-deformation | `drive(vehicle)`, `crushAt`, `crushed`, `repaired` events, damage texture row, part lookup | spec only |
| vehicle-handling-physics | `setCondition`, `setEngine`, `read`, `land` event, surface at each wheel (asphalt when unknown) | spec only |
| vehicle-framework | unit id, wheel and part keys, energy store with leak flag, engine state | spec only |
| breakage-and-debris | takes thrown rubber and wheels | spec only |
| damage-model | `engine` part, `registerPart` for `radiator`, `fuel-tank` and one plastic part per tyre, `applyBatch`, `resolved` events, repair jobs, `operable` | built |
| game-clock, wind-field, environment-state, audio-system, physics-and-ragdoll | clock, wind, rain and air temperature, sounds, detached wheels | built |

All are hard `requires`: `ctx.get` throws for an undeclared id, and a missing required one stops the whole game, so there is no runtime fallback. Never `ctx.get` `vehicle-audio`, `vehicle-fire` or `traffic-driver-ai`: they call this item. Take fuel from the framework store only, never from `state.ml` of `src/fleet.ts`, which changes only through `settle`.

**Hook that handling does not promise.** `cond` has no drag, radius or pull. Milestone 1 adds an optional field to the handling model, `cond.wheels[4] = {drag, radius}` and `cond.pull` in degrees. Drag is a share of wheel load against the rolling direction and never reverses it. `radius` is subtracted from R. `pull` is added to the steering angle after the rack. Omitted fields mean 0 and change nothing, bit for bit, which the handling bench must confirm.

**Who decides.** The damage model alone changes CP. The tyre part's CP only records hits: a `projectile` dose of 10 or more is a burst, and any other dose does nothing to the air. A `tool` dose does not say whether the tool is sharp, so a knife must call `puncture(…, 'slash', contact)`. Tread never follows CP. Deformation gives up `setCondition` when this item starts. If deformation says that the engine is disabled, it is disabled, whatever its CP. Doses found inside a damage listener are sent in the next `beforeStep`, because the model refuses a batch inside a listener. Heat and wear of all vehicles go in one batch at most once a second, since every accepted batch writes the damage save. One stale row refuses the whole batch: read revisions and serial again and retry next step. One radiator CP needs a dose of 2, one tank CP a dose of 1 and one engine CP a dose of 4.

### For dependents

- `vehicle-fire`: `engineFailed`, `spark`, `spills`, `ignite`, `puncture(…, 'heat')`.
- `job-tow-truck-driver`: `read` for a dead engine and wheels that cannot roll.
- `quest-car-trouble`: `puncture(…, 'nail')`, `fitWheel`, `inflate`, and the `stalled` state.
- `job-auto-mechanic`, `vehicle-repair-shops`, `auto-repair-and-tire-shops`, `job-used-car-flipping`: `warnings`, `quote`, `service`.
- `crime-vandalism`: a knife contact on a tyre and the `puncture` event with its actor.
- `vehicle-hud`: `warnings`. `wanted-level`: `puncture(…, 'spike')`. `road-wear-and-repair`: potholes appear as ground steps and use the curb rule. `winter-driving-traction` and `vehicle-condition-and-wear`: `factor`. If `vehicle-effects` draws sparks from `spark`, this item stops drawing them.

### Existing code and tests

- `src/driving.ts`, `src/connections.ts`, `src/traffic.ts` and `src/motors.ts` keep their behaviour for undamaged cars. `Motors.update` rebuilds only when the player moves, so request a rebuild when a band, tread or bend changes.
- Nothing is deleted. `Fleet`'s `wear` and `damage` are money values and stay.
- No normal play lowers `engine` CP today, so old saves gain no smoking cars.
- Milestone 5 edits the line in `Driving.step` that turns a car that is not `operable` into `forward: 0, jump: true`. No present test covers it, so add one.
- Keep these green: `src/things/physics-and-ragdoll/cars.test.mjs`, `src/things/damage-model/parts.test.mjs`, `src/things/damage-model/population.test.mjs`, `src/things/surface-weather-layer/winter.test.mjs`, `tests/traffic.test.mjs`, `tests/traffic-clock.test.mjs`, `tests/driver-return.test.mjs`, `tests/free-roam.test.mjs`, `tests/phillip-exit.test.mjs` and `tests/driver-opening-play.mjs`.

### Test control

`walk.breakdown` will exist on localhost with `?qa`, on top of `walk.handling` and `walk.damageLab`. None of the three exists today: milestone 1 of handling and of deformation deliver the last two before this item starts. Milestone 1 here delivers `walk.breakdown`; later ones extend it. `walk.bodyLab`, `walk.environmentQA` and `walk.city` exist now.

- `set(id, {p:[…], hole:[…], tread:[…], bend:[…], radiator, coolant, temperature, engine, tank, fuel})` sets state directly without events from this item. CP cannot be written, so it repairs the part to 100 and applies exact doses of at most 200, which still send damage-model events. `clear()` restores the damage save. Wheel order is FL, FR, RL, RR.
- `puncture(id, wheel, cause)`, `service(id, job)`, `curb({ahead, height, side})` puts a straight edge across the path of the `left`, `right` or `both` wheels, as temporary terrain triangles because the handling clearance rule ignores bodies, `strip({ahead})`, `drop(id, height)` releases the car level with its tyres that far above the ground.
- `draws(list)` replaces the next random numbers, each from 0 to 1, in order. When the list is empty the seed 419 generator continues.
- `trace(id)` records per step the time, `read`, events and the values sent to handling.
- `reload()` passes this item's lab records through JSON and `accepts`, drops the live state and restores it, because lab cars are never saved. `fail()` throws in the next `update`. `restart()` stops and starts the whole host, as the QA helpers in `src/main.ts` do.
- `convoy({speed, gap})` puts two guided sedans on one lane (milestone 7). `unload(id)` and `load(id)` do what leaving and entering a loaded map cell does.
- `effects()` gives the live number of sprites, sparks, ground pieces and lights. `full(true)` forces the full drawing path of this item only. `freeze(true)` holds all effects and poses for captures.
- `bench(state, script, seconds)` runs `state.ts` in Node.

## Coverage

Every road vehicle with wheels gets a record when something first happens to it. Counts come from the dependency specs:

- 6,663 parked vehicles, of which 6,553 have a key of their own. By handling row these are 2,172 `sedan`, 1,327 `suv`, 1,216 `ev`, 1,138 `coupe`, 264 `hatch06`, 262 `oldsedan` and 174 `exotic`, which sum to 6,553. The `ev` cars use the electric rules and the other 5,337 the engine rules. The 110 deck cars get records from deformation milestone 6.
- All traffic cars, the player's cars and the 1,595 household vehicles.
- Buses, vans, pickups and the box truck by their rows. The coolant volume is 6 L for cars, 12 L for `boxtruck` and 30 L for `bus`, and leak rates scale with volume, so the times stay the same. A paired rear wheel has two tyres. One flat tyre of a pair gives half of every effect, and the sparks start only when both are gone.

A new game starts with every vehicle sound. Faults from age belong to `vehicle-condition-and-wear`, which can use `puncture` and `factor`.

A row without a radiator position, tank position or wheel keys fails the coverage query by name.

## Art direction

The approved reference is the present `sedan.glb` with sound tyres. An undamaged car must look exactly as it does now.

- **Flat tyre.** In the vertex shader the lowest 25% flattens against the ground, and the sidewall bulges by up to 25 mm at p 0. The bulge does not turn with the wheel.
- **Shredding.** From tread 0.5 the outline is torn by a mask in 24 parts that disappear in a fixed order per vehicle. Rubber is #1B1B1C with roughness 0.9.
- **Bare rim.** One steel rim of 600 triangles and radius 0.26 m, with a bright ground edge 12 mm wide and scratches around it. The hub face of the car stays as it is.
- **State data.** Use one RGBA32F texture with 2,416 rows, the damage item's row numbers, and 4 texels per row for the four wheels: 2,416 × 4 × 16 = 154,624 bytes.
- **Steam and smoke.** Soft lit sprites from one 512 × 512 sheet with 4 × 4 frames of 128 pixels. They take sun, sky and night colour and fade over 0.3 m where they meet a surface. Steam is #F2F5F6 at 35% opacity.
- **Sparks.** Stretched quads, white-yellow #FFE6B0 when new and orange #FF8A2A at the end, 4 mm wide and 0.05 to 0.35 m long.
- **Spills.** Fuel is a dark, glossy wet patch with roughness 0.15 and a faint rainbow edge 20 mm wide on wet ground only. One 256 × 256 mask serves fuel and coolant.

**Textures.** KTX2 with Basis compression at 1 byte per pixel with mip levels: 349,525 bytes for the sprite sheet and 87,381 for the mask. With the state texture the total is 591,530 bytes, 0.56 MiB.

**Worst visible case**

| Item | Most at once | Triangles | Draw calls |
|---|---|---|---|
| Steam and smoke | 18 cars × 55.6 = 1,001 sprites, pool 1,024 | 2,048 | 1 |
| Sparks | 4 rims × 240 × 0.45 = 432 for one car, pool 1,024 | 2,048 | 1 |
| Fuel and coolant pieces | pool 512 | 1,024 | 1 |
| Bare rims | 64 | 38,400 | 1, plus 1 for shadows |
| Flying rubber | 64 pieces × 60 | 3,840 | 1 |
| Total | | 47,360 | 6 |

When a pool is full the oldest entry is replaced. In freezing air steam lasts 2.4 s, so only the nearest 14 vehicles emit (958 sprites).

**Distance.** Nothing here has a reduced version. Today parked cars are drawn to 206 m and traffic to 274 m, and the far shells have no separate wheels. A vehicle with a fault here therefore keeps the deformation item's near or middle body to its draw limit. Its wheels, rims, smoke and ground pieces fade to 0 over the last 20 m before that limit. At 960 × 600 and a 55° field of view the focal length is 576 pixels: a 1.8 m puff covers 5.0 pixels at 206 m and 3.8 at 274 m, and a 45 mm sag half a pixel at 52 m. A later level-of-detail system must keep flat, rim and wheel-off states in its silhouette.

## Milestones

```json
[
  {"title":"Puncture a tyre and drive on the flat","goal":"Deliver the tyre pressure rules, the handling extension for drag, radius and pull, single control of setCondition, flat tyre drawing and sound, saving, and the walk.breakdown test control."},
  {"title":"Shred to a sparking rim","goal":"Wear a flat tyre down by distance and speed, throw rubber, then run on a bare rim with grinding sound, sparks and light on hard ground only."},
  {"title":"Bend and lose wheels","goal":"Bend wheels from crush, curbs and landings, pull and shake the steering, burst tyres at the hard limits, and release a wheel as a physics body at six degrees."},
  {"title":"Leak coolant and overheat","goal":"Damage the radiator from front crush, leak coolant, raise engine temperature, show steam that follows the leak and stops when dry, and turn heat into power loss and engine damage."},
  {"title":"Smoke, misfire, stall and die","goal":"Take the engine through warning, grey smoke, black smoke, misfires, stalls with automatic cranking, and a final failure that hands over to vehicle fire."},
  {"title":"Leak fuel onto the road","goal":"Hole the tank by rear crush, landing or shot, drain the real fuel store, and leave trails and puddles that can be read and ignited by the fire item."},
  {"title":"Every vehicle in both cities","goal":"Cover all rows including electric cars, buses and paired wheels, traffic behaviour, far-away updates and repair services, and meet the frame budget."}
]
```

## Acceptance checks

None of these checks has been run. Expected values come from the rules above. None can be set up today; each can once its milestone and the prerequisites under Test control exist. Unless a check says otherwise it opens `?qa` in the headless Chrome setup of `tools/things/physics-and-ragdoll/check.mjs` at 960 × 600, scale 1, 55° field of view, with the harness case field `when: '2026-06-16T12:00:00-04:00'`, dry asphalt and no wind. `bodyLab.reset` sets Clear, 12:00 and its own seed 138; seed 419 belongs to this item's generator. The clock advances with `bodyLab.advance(seconds, 60)` and vehicles settle for 1 s before script time 0. The vehicle is `sedan` with four sound tyres. The places and cameras named in capitals are those of the handling spec: LOT is x −20 m, z −952 m, yaw −1.5708, and RUN is x −1309.12 m, z −48.95 m, yaw −1.1157, both with pitch 0.31. LOT-WIDE is `view([14,34,-900],[14,0,-945],55)` and RUN-SIDE is `view([-578.8,20,-422],[-590.5,15.7,-400.6],60)`. CHASE is the normal player camera. Tolerance is ±5% for state values and ±10% for motion. Load named assets fully before any capture.

1. **Milestone 1, player view, burst.** LOT, CHASE, start at 50 km/h with `hold: 50` and no steering. At 1.0 s call `puncture(id, 0, 'bullet')`. p is 0.5 at 1.036 s, 0.25 at 1.062 s and 0 at 1.100 s, within one step each. The front left hub sinks by 45 ± 5 mm within 0.5 s. Grip is 0.5, drag 0.14 and pull −0.6°. At 3.0 s the car is 0.5 to 1.6 m left of its starting line, still over 40 km/h. The puff shows in the first frame after the call.
2. **Milestone 1, wide view, four flats.** LOT, LOT-WIDE. `set` p to 0 on all wheels, at rest. All four corners are 45 ± 5 mm lower than in a capture of the sound car. Hold full throttle for 6 s. The car passes 30 km/h between 3 and 6 s. Front grip allows 3.24 m/s², less 1.37 m/s² of drag, which gives 4.5 s. The total pull is 0.
3. **Milestone 1, edge case, spike strip and reload.** LOT, CHASE, 30 km/h, `strip({ahead: 10})`. After crossing, all four tyres have two 5 mm holes. Front tyres reach p 0.25 at 4.80 s after their own contact and 0 at 7.79 s, and there is no `puncture` with cause `bullet`. Call `walk.breakdown.reload()` 2.0 s after the front contact: p is 0.619 before and after, and draining continues. In Node, a nail for 10.46 days gives p 0.5, and a second 5 mm hole added to the first gives k 0.156.
4. **Milestone 1, handling unchanged.** In Node, run the whole handling bench with no `wheels` and no `pull`, and again with all of them 0. Every output number is identical to the run made before the extension.
5. **Milestone 2, player view, to the rim.** RUN, CHASE, `set` front right p to 0, 50 km/h with `hold: 50` and `line: true` for 40 s. `shredding` comes after 236 m (17.0 s) and `rim` after 471 m (33.9 s). 12 pieces have left the wheel, then one ring. After `rim`, grip is 0.35, drag 0.05 and the radius 0.26 m. The car stays within 1.5 m of its line. 40 s is 556 m of the 1,100 m that are clear.
6. **Milestone 2, wide view, sparks at night.** RUN, RUN-SIDE. After the reset call `walk.waterloo.set({sky:'Clear', minute:1320})` for 22:00. Place the car at x −698.3 m, z −347.9 m, 120 m before the camera target, with the front left tread at 0, at 50 km/h with `line: true`. At 8.6 s it passes the target. `trace` shows 167 ± 9 sparks per second. In ten captures in a row, 1/20 s apart, the stream has no gap at the wheel and is 2.5 to 4.5 m long. One light is active.
7. **Milestone 2, edge case, surfaces and braking.** LOT, four bare rims. With `surface({kind:'grass'})` and again with 20 mm of snow, 50 km/h gives 0 sparks. At wetness 0.5 it gives 83 ± 5 per second per rim. On dry asphalt, full braking from 50 km/h stops in 20 to 29 m. At 1.9 m/s there are no sparks.
8. **Milestone 3, player view, curb.** LOT, CHASE, `curb({ahead: 25, height: 0.148, side: 'left'})`, no steering. At 40 km/h S is 11.1 and nothing changes. Reset and repeat at 60 km/h: S is 16.67 and both left wheels have a bend of 0.92° and sound tyres. The pull is −0.30°, and the left front wheel wobbles at 7.8 Hz.
9. **Milestone 3, wide view, landing.** LOT, LOT-WIDE, `drop` from 1.0, 2.5 and 4.5 m. Touchdown speeds are 4.43, 7.00 and 9.40 m/s. Bends per wheel are 0, 0.40° and 1.36°. Only the last drop bursts tyres, all four.
10. **Milestone 3, edge case, crush and lost wheel.** At F, `crash({family:0, speed:15, into:'wall', overlap:0.4})` with the left front struck, `view('detail')`. u at the front left wheel is 0.161 m, so the bend is 3.2°, the tyre has burst, and the grip is 0.516 × 0.871 × 0.5 = 0.225. The other wheels are straight. Now `clearObstacle()`, and `set` the front left bend to 5.9 and the engine to 100. Drive over a 0.148 m curb at 60 km/h. The bend reaches 6°, `wheelOff` is sent once, one 18 kg body leaves with the hub's velocity, and the car can still be driven, steered and left. Curb contact at 80 km/h on a fresh car gives S 22.2, a burst and 2.31°.
11. **Milestone 4, player view, radiator hit.** At F, `crash({family:0, speed:8.333, into:'wall', overlap:1})`, `view('player')`. D is 0.257 m, so the radiator has 74 CP. The leak is 0.733 L/min. Thin white steam appears at the front within 1.0 s with a strength of 0.23, 3.7 sprites per second. The engine keeps full power. A green puddle is visible under the nose after 60 s.
12. **Milestone 4, wide view, full steam.** LOT, LOT-WIDE, `set` radiator 0, coolant 0.4, temperature 130, engine running. Set a west wind with `walk.environmentQA.replacePins('steam-check', {global:{wind:[4,0]}})`. The strength is 1 and 25 or 26 sprites are alive. The plume leans east. The 2.4 L of coolant is gone after 45 s, and within 2 s after that no steam is alive while the engine still runs.
13. **Milestone 4, edge case, timeline and rescue.** In Node with the engine running, compare all 20 times in the radiator table, within 2 s each. Then in LOT `set` radiator 100, coolant 0 and temperature 150, and call `service(id, 'refillCoolant')` with the engine off, then start it. Temperature follows 90 + 60·exp(−t/60): below 120 °C after 41.6 s and below 110 °C after 65.9 s. The engine loses no CP after 41.6 s.
14. **Milestone 5, player view, smoke stages.** LOT, CHASE, engine running at rest. `set` engine to 51, 31, 30, 15 and 1 in turn for 3 s each, with `draws` full of 1 so that the first misfire at 1 CP waits 3 × 1.5 = 4.5 s, and `freeze` for each capture. Wear takes its first CP after 4 s, so CP stays as set. There is no smoke at 51 and 31. The rate is 4 per second and grey at 30, 8 and black at 15, and 11.7 at 1. The power factors are 1, 1, 1, 0.75 and 0.517. A stranger can put the three smoke pictures in order.
15. **Milestone 5, wide view, stall and restart.** RUN, `view([-1270,8,-76],[-1295,0,-56],50)`, engine 8, 30 km/h, W held. `draws([0.0, 0.5, 0.1, 0.9, 0.9, 0.1])` in the order misfire delay, cut length, stall, and three cranks. The delay is 2.59 s. The draw 0.1 is below 0.25, so the engine stalls. The chance to catch is 0.60, so 0.9, 0.9 and 0.1 fail, fail and catch. `started` comes 3.20 s after `stalled`. Steering and brakes respond in between.
16. **Milestone 5, edge case, death.** In Node, an engine at 30 CP with no other damage reaches 15 after 120 s and 0 after 180 s. In RUN at 50 km/h with W held, `set` engine 1 and `draws([0.0, 0.5, 0.1, 0.9])`. The engine stalls 1.5 s later and cranks from 1.8 to 2.5 s. Apply a dose of 4 to the engine at 2.1 s. `engineFailed` is sent once, the crank's result is dropped, and W gives no torque. The car coasts without the full braking that `src/driving.ts` forces today, S brakes it, the player gets out below 0.55 m/s, and `walk.city.drive.enter` then returns false. There is no flame. Smoke is 12 per second for 60 s and 0 after 300 s. After `walk.breakdown.reload()` the engine is still dead and no second event is sent.
17. **Milestone 6, player view, puddle.** LOT, player on foot 3 m behind the car at eye height 1.65 m, looking at the ground below the tank. `set` tank 46 and fuel 5,000, engine off. The leak is 13.69 mL/s. After 60 s the store has 5,000 − 821 = 4,179 mL, ±1, and the puddle radius is 0.51 m. The fluid is dark and glossy, not green.
18. **Milestone 6, wide view, trail.** RUN, RUN-SIDE. Place the car as in check 6 with tank 46 and fuel 5,000 at 50 km/h. After 8 s there are 111 ÷ 2 = 55 or 56 pieces holding 110 mL in total, ±2. They lie without gaps, and the first is gone 60 s after it was laid.
19. **Milestone 6, edge case, dry tank and limits.** LOT, `set` tank 0 and fuel 100, engine running. After 2.4 s exactly 100 mL are on the ground, `dry` is sent once and the engine stalls. Holding W cranks for 2.0 s and does not catch. With tank 65 nothing leaks, and with 64 the leak is 2.6 mL/s. In Node a rear depth of 0.336 m leaves 46 CP, and depths of 0.20 and 0.45 m leave 100 and 0.
20. **Milestone 7, coverage.** The coverage query over all packed pages reports 6,663 parked vehicles, 6,553 keyed cars with the seven row counts in Coverage, 1,216 with electric rules, and 0 rows without radiator or motor loop, tank or battery, and wheel keys. If the packs have changed, print the new counts and the changed source.
21. **Milestone 7, player view, electric car.** Pose A of the framework spec, x 255.994 m, y 7.439 m, z −245.413 m, yaw −1.0804, pitch 0.18, faces utility `257.45/-246.19/1`, an `ev`. Place a copy at LOT with engine 15, coolant 0.2 and tank unset. Power is 0.5 (0.75 from CP, limited to half by coolant). There is no smoke, steam, misfire, stall or spill in 60 s, and 6 chimes. At 0 CP it stops, and `engineFailed` has `fuel: 0`.
22. **Milestone 7, wide view, traffic and paired tyres.** RUN, RUN-START camera, `convoy({speed: 50, gap: 20})`. Puncture the first guided sedan with `'bullet'`. It slows to 30 km/h or less within 5 s and stays in its lane within 0.5 m. Kill its engine: it stops, and the second stops behind it without touching. Move the camera 200 m away facing the other way: it is retired after 300 s. In `bench`, for a `bus` with paired rear wheels, one flat tyre gives grip 0.75 and drag 0.07 at that position, half of the effect.
23. **Milestone 7, edge case, away, services and restart.** Leave a parked sedan with a 1 mm hole, coolant 0.8, radiator 50 and tank 46 with 50,000 mL. Call `unload(id)`, `walk.city.elapse(4, 'away')`, which skips 240 s of game time, and `load(id)`. Then p is 0.25, the tank has lost 3,286 ± 2 mL, and no sound or burst plays. Run `plug`, `inflate`, `fitRadiator`, `refillCoolant` and `patchTank`: each changes only its own values, and `warnings` ends empty. `plug` refuses a slash. Call `fail()` during a crank: the game runs on, all effects of this item are gone, and the damage item's values reach handling in the next step. After `restart()` there is one caller of `setCondition`, a record saved from a real parked car is the same, and no late `started` arrives.
24. **Milestone 7, same picture at every distance.** LOT, `freeze(true)`, one car with a flat, one on a rim, one smoking at 15 CP, seen from 10, 60, 120 and 180 m at 3 m height looking at the cars. The last is inside the 186 m where the effects start to fade. Capture the normal path and `full(true)` from the same pose, with the same car body level in both. No channel of any pixel differs by more than 1 of 255. Repeat for an undamaged car before and after `fail()`, with the same limit.
25. **Milestone 7, performance.** PLAZA at 12:00 with normal traffic, on Ralph. Measure 20 groups of 30 calls of `walk.update(1/60)` as in `tools/things/physics-and-ragdoll/cars.mjs`, first without damage. Then damage the 64 nearest vehicles: 18 smoking at 1 CP and steaming at strength 1, 64 bare rims, and one car driving on four rims at 72 km/h. The median rises by at most 0.40 ms and the slowest group by at most 0.80 ms. `effects()` never exceeds 1,024 sprites, 1,024 sparks, 512 ground pieces and 2 lights. The renderer reports at most 6 more draw calls and 47,360 more triangles. The limits are chosen as about 2.5% and 5% of a 16.7 ms frame and were not measured. PLAZA already took a median of 30.7 ms, so noise may hide them: also time this item's own work inside one session.

## Out of scope

- Dents, panels, glass, lamps: `vehicle-damage-and-deformation`. Tyre force curves: `vehicle-handling-physics`.
- Flames, battery fires, explosions: `vehicle-fire`, `fire-ignition-and-spread`, `explosions-and-blasts`.
- Age, worn brakes, dead batteries, cold starting: `vehicle-condition-and-wear`. Fuel use and filling: `fuel-and-refuelling`.
- Burnout smoke, skid marks, spray: `vehicle-effects`. Ruts and prints: `footprints-and-tracks`.
- Dashboard lamps: `vehicle-hud`. Starter and engine sound: `vehicle-audio`.
- Prices, staff, repair time: `vehicle-repair-shops`, `auto-repair-and-tire-shops`, `job-auto-mechanic`. Placing spike strips: `wanted-level`. Knives and guns: `crime-vandalism`, `firearms`.
- Drivers who pull over or change a wheel: `traffic-driver-ai`, `quest-car-trouble`, `tow-trucks`.
- Bicycles, scooters and rail vehicles.
