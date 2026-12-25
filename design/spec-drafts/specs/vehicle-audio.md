# Engines, tyres, horns, doors and impacts

## Summary

Every road vehicle in the game gets its own voice. Engine pitch follows crankshaft speed and engine colour follows load, for four-cylinder, V6, V8, diesel and turbocharged engines, and electric cars whine and give the legal low-speed warning hum. Tyres roll, hiss and squeal by surface, wetness and slush, and horns, doors, starters, indicators, belt chimes, crashes and breaking glass come from the events of the items that own those things. A busy street layers up to 14 separately heard vehicles over the existing distant road bed, so Columbia Street West at 17:00 sounds crowded and at 03:00 sounds nearly empty. It replaces the single synthesized motor tone of today's road sound. None of the other vehicle items is built, so each has a fallback here.

## References

This spec was written on 23 December 2026 on a computer that could not run the game, a browser or any video or audio playback. No footage was timed and no recording was heard. Numbers come from published measurements, standards, source code and calculation. Values without a source are marked "chosen".

### Benchmark

- GTA V is the benchmark for feel. [Alastair MacGregor's GDC 2014 talk, "The Sound of Grand Theft Auto V"](https://www.gdcvault.com/play/1020587/The-Sound-of-Grand-Theft) is the reference already used by the audio specs. Take its aims: every car type is recognizable by ear and the street is a sum of real sources.

### Engines

- [Mike Caviezel, "The car engine sound primer", BOOM Library, 19 January 2026](https://www.boomlibrary.com/blog/the-car-engine-sound-primer-mike-caviezel/). Take loops about every 500 rpm, closer at low speed, crossfaded over about 250 rpm, with on-throttle and off-throttle versions. Pitching a loop beyond about 500 rpm sounds stretched. Off throttle, the intake disappears and treble drops. Engine speed equals firing frequency × 60 ÷ cylinders × 2.
- [Harald af Malmborg, engine sound thesis, 2021](https://www.diva-portal.org/smash/get/diva2:1557027/FULLTEXT01.pdf). Its 16 listeners preferred recordings cut into grains and liked a live physical model least. So the design uses short phase-aligned loops, not a live physical model.

### Road noise levels

- CNOSSOS-EU, the European road noise method, Table F-1 as replaced by Directive (EU) 2021/1226, read from [the roadnoise_sdk transcription](https://gitlab.com/geophilo1/roadnoise_sdk/-/raw/main/src/roadnoise/tables.py). I summed its octave bands with A-weighting. Take the balance between tyres and engine and its change with speed. The method starts at 20 km/h.

|Speed, km/h|Car tyres, dB(A) power|Car engine, dB(A) power|Car total|Heavy vehicle tyres|Heavy vehicle engine|
|---|---|---|---|---|---|
|20|84.4|87.4|89.2|91.3|103.0|
|30|90.2|88.5|92.5|96.5|103.7|
|50|97.6|90.7|98.4|103.2|105.1|
|110|109.3|97.5|109.6|not computed|not computed|

- Wet asphalt raises car noise by 1.8 dB at 50 km/h and 2.8 dB at 90 km/h ([Vilnius study](https://journals.vilniustech.lt/index.php/Transport/article/download/18666/11614/73830)), and its high bands by 4 to 6 dB ([Institute of Acoustics paper](https://www.ioa.org.uk/system/files/proceedings/sj_butler_rn_vasudevan_the_effect_of_road_surfaces_on_vehicle_noise_in_dry_and_wet_conditions.pdf)). Search extracts only.
- Tyre squeal has a fundamental near 800 Hz and a harmonic near 1,600 Hz ([stick and slip study](https://www.researchgate.net/publication/338375049_Tire_BrakingCornering_Noise_Analysis_StickSlip_Mechanism)), search extract only.

### Warning sounds, horns and doors

- [United States rule 49 CFR 571.141](https://www.law.cornell.edu/cfr/text/49/571.141). Electric cars make an alert sound while stationary in gear, in reverse and moving up to 32 km/h. The two-band option totals 44 dB(A) from rest to 10 km/h, 51 to 20 km/h, 57 to 30 km/h, 62 at 30 km/h, and 48 in reverse. The bands lie between 315 and 5,000 Hz, and each speed step must be at least 3 dB louder.
- [Canada Gazette, SOR/2022-254, 21 December 2022](https://gazette.gc.ca/rp-pr/p2/2022/2022-12-21/html/sor-dors254-eng.html). Canada accepts the American rule or United Nations Regulation 138, for vehicles up to 4,536 kg.
- [Vehicle horn, Wikipedia](https://en.wikipedia.org/wiki/Vehicle_horn) and [JS Auto Horn pairing guide](https://www.jsautohorn.com/blog/high-low-horn-pairing). Take pairs of 400 with 300 Hz and 500 with 400 Hz for cars, 107 to 112 dB, and 125 to 180 Hz at 117 to 118 dB for truck and bus air horns.
- Car door slam, from search extracts of [a BeBeC 2016 paper](https://www.bebec.eu/fileadmin/bebec/downloads/bebec-2016/papers/BeBeC-2016-D10.pdf) and [a KTH thesis](https://www.diva-portal.org/smash/get/diva2:1595616/FULLTEXT01.pdf). The latch strikes first, later pressure rises come near 80 and 140 ms, and the whole sound lasts 0.5 to 0.6 s.
- [Euro NCAP safety assist protocol 9.1](https://cdn.euroncap.com/cars/assets/euro_ncap_assessment_protocol_sa_v91_8fb0d7c983.pdf), search extract only. Take a second, louder belt reminder above 25 km/h lasting at least 90 s. The older North American reminder lasts 4 to 8 s.
- [Grand River Transit, Wikipedia](https://en.wikipedia.org/wiki/Grand_River_Transit). The fleet is mostly Nova LFS and New Flyer diesel or hybrid buses, so local buses use the heavy diesel engine.

### Recordings that may be used

I opened each Freesound page and read its licence on 23 December 2026. Listen before accepting one.

|Recording|Licence|Use|
|---|---|---|
|[overmedium 651534](https://freesound.org/people/overmedium/sounds/651534/), V8 idle and revs, 8.53 s|CC0|Fit the V8|
|[Pixanaut 238965](https://freesound.org/people/Pixanaut/sounds/238965/), city bus pulling away, 53.349 s|CC0|Fit the heavy diesel|
|[kyles 454420](https://freesound.org/people/kyles/sounds/454420/), coach stop, air brake and idle, 47.588 s|CC0|Air brake and diesel idle|
|[Ultra-Edward 819669](https://freesound.org/people/Ultra-Edward/sounds/819669/), car door, 14.797 s|CC0|Handle, latch and slam|
|[magnuswaker 592388](https://freesound.org/people/magnuswaker/sounds/592388/), metal and glass crash, 2.564 s|CC0|Crash|
|[smmassuda 136629](https://freesound.org/people/smmassuda/sounds/136629/), crash with glass, 16.042 s|CC0|Crash and glass|

Reject [cdltbz 144007](https://freesound.org/people/cdltbz/sounds/144007/), non-commercial only, and [HoBoTrails 426021](https://freesound.org/people/HoBoTrails/sounds/426021/), keyboard effects.

## Player experience

Good: the player stands at the kerb on Columbia Street West at 17:00. A small car approaches as a rising tyre rush, its engine appears at close range, its pitch drops as it passes, and the next car is already audible. A pickup burbles at the light. An electric car creeps by with a soft two-note hum and no engine. After rain every pass has a bright hiss. In a car the player hears the handle, the slam, the starter and a settling idle, then load before speed. The revs climb, drop at the gear change and climb again. The indicator ticks exactly with its lamp. A hard stop squeals on dry asphalt and hardly at all on wet. A light bump is a plastic tap. A serious crash is a deep crunch, then glass, then falling pieces.

Bad: every car plays the same tone at a different pitch, engine pitch follows road speed without gear changes, cars pop in and out, a parking tap sounds like a wreck, or electric cars idle.

## Behaviour and numbers

### Voice structure

One vehicle is one loop voice in the shared `AudioService`, made with an `{instrument}` source. It contains that vehicle's engine, tyre, whine, hum and squeal parts. Horns, doors, starts, crashes and glass are separate handles with their own bus, rank and position.

- Selection runs every 0.10 s (chosen, faster than a car crosses one car length at 50 km/h, 13.9 × 0.10 = 1.4 m). It ranks vehicles by the gain they would have at the ear, including distance and obstruction.
- A vehicle that is already heard gets a 2 dB advantage and keeps its voice for at least 0.35 s. Joining and leaving fade over 0.12 s through `setGain`, before release, because the service itself only ramps for 20 ms. A voice lost to the shared limit ends in 20 ms. The service calls the instrument again on each admission, so it rebuilds from held state. The times are chosen.
- With the 48-voice policy there are at most 14 vehicle voices, 4 full and 10 reduced. With the 32-voice policy there are 9, of which 3 are full and 6 reduced. These chosen counts leave 34 and 23 voices for other sounds. Today only `walk.mixQA.capacity(32)` selects 32 voices. No player setting does.
- The occupied vehicle always has a full voice. Vehicles that rank below the limit are represented by the road bed that already exists.
- Parameters update every host update with a time constant of 0.03 s. Wrap all `move` and `setGain` calls in one `service.batchLevels`, because each unbatched call reallocates every voice.
- Doppler is the rate 343/(343 − closing), with closing speed in m/s limited to ±80. At −80 it is 0.8109, at 0 it is 1 and at 80 it is 1.3042. The audio graph has no Doppler, so this item applies it to every pitched part, including horns. For the occupied vehicle closing is 0.

A full voice uses four engine loops, two neighbouring speeds in both load versions. A reduced voice uses two loops, the nearest speed in both load versions, and omits turbo and cabin-only parts. Tyres, horn, warning hum and Doppler are the same in both. A voice may only become reduced when its rank is fifth or lower (fourth or lower under the 32-voice policy).

### Levels

All parts share one scale. L is decibels relative to a car's tyres at 50 km/h, which is 97.6 dB(A) sound power in the table above. Gain = 0.198 × 10^(0.6 × L ÷ 20), limited to 1. The 0.198 is today's gain at 14 m/s, 0.042 + 0.156, so ordinary traffic keeps its present loudness. The mix then applies its own factors, such as vehicles 0.5 indoors and effects 0.8 while seated in a car. The factor 0.6 is chosen, so that an idle and a motorway both fit on small speakers.

|L, dB|−30|−10.5|0|9.5|20|23.44 and above|
|---|---|---|---|---|---|---|
|Gain|0.0249|0.0959|0.1980|0.3816|0.7883|1|

- Tyres on dry asphalt: L = 33.5 × log10(speed ÷ 50 km/h). It gives −13.3 at 20 km/h and +11.5 at 110 km/h, matching the table's differences of −13.2 and +11.7. Below 1 km/h the tyre part is 0.
- Engine: L = −7 + 14 × (n − 0.25) + 6 × load, where n = (rpm − idle) ÷ (redline − idle), limited to 0 to 1. At idle with no load it is −10.5. At redline and full load it is +9.5.
- Added to the engine: V8 +3, sport body +4, light diesel +3, box truck +10, bus and coach +12. The table gives 105.1 − 90.7 = 14.4 dB for a heavy engine at 50 km/h, and +12 is chosen so that a bus does not mask the street. Bus, coach and heavy truck tyres add +6, from 103.2 − 97.6 = 5.6, rounded, and box truck tyres +2 (chosen).
- The whole voice's gain is the square root of the sum of squared part gains, and parts keep their ratio inside the voice.

Worked example for a sedan at steady speed, using the fallback gearbox below.

|Speed|Load|Gear|rpm|Firing, Hz|Engine gain|Tyre gain|Voice gain|
|---|---|---|---|---|---|---|---|
|0 km/h|0.027|1|750|25.0|0.097|0|0.097|
|30 km/h|0.035|2|1,647|54.9|see note|0.118|see note|
|50 km/h|0.051|2|2,745|91.5|0.135|0.198|0.239|
|110 km/h|0.180|4|2,842|94.7|0.144|0.437|0.461|

Note: at 30 km/h first gear would turn 2,875 rpm, below the upshift point of 2,987 rpm at this load, so a car that accelerated gently from rest is still in first with gain 0.137 and voice gain 0.181. A car slowing from 50 km/h is in second as shown, with engine L −8.21, gain 0.112 and voice gain 0.163. Both are correct.

Reference and outer distances, using the service's law r ÷ max(r, d) with its fade over the last quarter:

|Source|r, m|R, m|Bus|
|---|---|---|---|
|Car, motorcycle|4|80|vehicles|
|Stationary idling car|4|80, faded to 0 by 40|vehicles|
|Truck, bus, coach|4|140|vehicles|
|Horn|4|256|effects|
|Door, handle, refusal|2|32|effects|
|Starter|3|48|vehicles|
|Crash grade 1, 2, 3, 4|4|64, 96, 160, 256|effects|
|Glass|3|64|effects|
|Cabin ticks and chimes|bed, own cabin only|none|vehicles|

The service fixes r and R at registration, so every car registers R = 80. A stationary car multiplies its gain by a factor falling from 1 at 30 m to 0 at 40 m, which eases in or out over 1.0 s when it stops or moves off (chosen). A moving car has its full value at 4 m or less, half at 8 m, 0.1 at 40 m and 0 at 80 m.

### Ranks

The occupied vehicle uses 25, other vehicles 10, and horns, doors of the player's car, crashes and glass 15. A horn or crash belonging to a vehicle that will reach the player within 2 s uses 40. Doors of other vehicles use 10.

### Drivetrain

When `vehicle-handling-physics` exists, use its `rpm`, `redline`, `gear`, `shifting`, `throttle`, `speed` and wheel fields and calculate none of this. Until then use the following fallback, which has the same gears and redlines as that spec.

- The sedan and hatch have gears 2.67, 1.53, 1.02, 0.72 and 0.53, final ratio 4.6 and wheel radius 0.34 m. The bus has gears 3.49, 1.86, 1.41, 1, 0.75 and 0.65, final 5.13 and radius 0.48 m. Other bodies use the handling spec's row for idle and redline and the sedan's gears.
- Wheel-driven rpm = speed ÷ radius × gear × final × 30 ÷ π. Engine rpm is the larger of that and idle, limited to redline.
- Load = (a + 0.15 + 0.0006 × v²) ÷ A(v), limited to 0 to 1. Here a is forward acceleration in m/s², v is in m/s and A(v) = maximum acceleration × (1 − 0.71 × (v ÷ top speed)^1.7). For the player use throttle input when it is larger. While braking, load is 0. A is limited to at least 0.5 m/s².
- Shift up when rpm exceeds redline × (0.42 + 0.55 × load). For a sedan that is 2,856 rpm at no load and 6,596 at full load. Shift down when the lower gear would turn slower than 0.75 times the upshift value. That is 2,142 rpm at no load, 6.21 m/s from second to first. The minimum time between shifts is 0.6 s (chosen).
- During a shift rpm glides to the new value in 0.25 s and load is held at 0.2 (chosen). A sedan at full throttle from rest leaves first gear at 19.13 m/s, where rpm falls from 6,599 to 3,781. Stepping the acceleration rule at 1/60 s reaches that speed after 3.60 s. These figures are for condition 1: top speed 51 m/s, acceleration 5.6 m/s² and brake 10.8 m/s². `handling()` scales real cars by condition, and worn ones are much slower.
- In reverse, use first gear and the size of the speed.
- When the player holds the throttle against the brake or a wall, rpm rises to at most 2,000 (chosen), because an automatic car cannot rev freely in gear.

### Engine type

Use `vehicle-catalogue` when it exists. Electric gives the electric voice and diesel gives a diesel. Petrol gives four cylinders up to 150 kW; from 151 to 210 kW a turbo four from model year 2012 or a V6 before it; from 211 to 300 kW a V6; above 300 kW a V8. A hybrid is a four that stops below 30 km/h when load is below 0.35 and starts again above either limit after 0.4 s. It plays the warning hum while stopped or below 32 km/h.

Until then use the flags from `handling()`, read once per vehicle. Its result depends on the parking key, which becomes `driver/<id>` when a car is taken, so keep the first engine type across that change. Electric cars are electric. A rare sport car is a V8 and other sport cars are turbo fours. A utility body draws from a hash of its stable key: 0 to 0.299 V6, 0.300 to 0.449 V8, 0.450 to 0.499 light diesel, 0.500 to 0.999 turbo four. Sedans and hatches are fours. Buses, coaches and box trucks are heavy diesels. Motorcycles use the four bank with idle 1,200 and redline 9,000, limited to the bank's last loop with its rate extended by up to 1.22, plus 3 dB. The bicycle has tyres only, 20 dB below a car's.

### Engine loops

Each loop holds whole engine cycles, starts at the same crank position and lasts about 0.6 s. One cycle is two turns. The count is C = max(4, round(0.6 × rpm ÷ 120)) and the frame count is N = round(C × 120 ÷ rpm × 48,000). The loop's true rpm is C × 120 × 48,000 ÷ N, and playback rate always uses that value. Overlapped loops stay aligned only when their rates are exact.

|Bank|Lowest to highest rpm|Loops per load version|Step|
|---|---|---|---|
|Four|750 to 7,400|12|1.2313|
|V6|700 to 6,600|12|1.2263|
|V8|650 to 6,500|12|1.2328|
|Heavy diesel|650 to 2,200|7|1.2253|
|Light diesel|the heavy diesel loops to 2,200, then up to 4,000|3 more|1.2205|

Loop speeds are lowest × step^i. The four has 750, 924, 1,137, 1,400, 1,724, 2,123, 2,614, 3,219, 3,964, 4,881, 6,010 and 7,400. The worst stretch for a reduced voice is √1.2328 = 1.110, inside the primer's 500 rpm rule up to about 4,500 rpm.

Two neighbouring speeds crossfade linearly by the logarithm of rpm, and the two load versions crossfade linearly by load. Linear is correct here because aligned loops add in phase. A new loop starts at the crank angle of the loops already playing. Above the last loop, its rate extends by at most 1.39, which carries the V8 to the handling spec's highest redline, 9,000 ÷ 6,500 = 1.385.

**The game renders these loops from code when it loads them.** This is the default, because the asset pipeline rejects any recording whose review is pending. Rendered loops are not pipeline assets, so its memory limit does not count them. Rendering uses seeded numbers only, so results repeat. For each cylinder firing, evenly spaced in the cycle, add a pulse lasting 60 ms made of three decaying sine waves:

|Bank|Wave 1: Hz, decay ms, size|Wave 2|Wave 3|Size of each firing|
|---|---|---|---|---|
|Four|95, 9, 1|240, 5, 0.6|620, 2.2, 0.3|1, 0.97, 1.03, 0.98|
|V6|110, 8, 1|290, 4.5, 0.55|760, 2, 0.3|1, 0.94, 1.02, 0.95, 1.03, 0.96|
|V8|70, 12, 1|165, 7, 0.7|430, 3, 0.3|1, 0.8, 0.8, 1, 0.8, 1, 1, 0.8|
|Diesels|60, 12, 1|180, 6, 0.6|2,100, 1.2, 0.35|1, 0.93, 1.04, 0.95, 1.03, 0.97|

The V8's uneven sizes follow the banks of firing order 1-8-4-3-6-5-7-2 and make its burble. Add noise shaped by each pulse at 8% of its size, or 20% for diesels between 1,500 and 3,000 Hz, which is diesel clatter. The off-load version halves the pulses, passes them through a 1,200 Hz low-pass and has 3% noise. Normalize each loop to the same root-mean-square level, so only the level rule sets loudness. All these values are chosen starting points. The builder fits them to the accepted recordings by comparing spectra, and may change them while the checks hold.

I calculated the four main banks from this table without the noise. They take 10,072,344 bytes decoded in both load versions, and building them took 340 ms in Node on this computer. Energy off the firing multiples was at most −14.3 dB relative to energy on them for the four, V6 and diesel at the speeds I sampled, and −21.5 to −2.5 dB for the V8.

Load a bank when a vehicle using it comes within 256 m and release it after 60 s without one. Render at most 4 ms of work per frame, which at 340 ms takes about 85 frames. The four-cylinder bank loads first and stands in for any bank that is not ready.

A recorded bank replaces a rendered bank only when the pipeline accepts its rights record. It must cover the same speeds and pass the same checks.

### Turbo, electric and hybrid

- Turbo spool S is between 0 and 1 and follows load × min(1, rpm ÷ 2,500) with a time constant of 0.45 s rising and 0.8 s falling. The whistle is a sine at 2,500 + 6,500 × S Hz, 26 dB below the engine at S = 1, with gain proportional to S². When load falls from 0.6 or more to 0.1 or less within 0.2 s and S is at least 0.6, play a 0.28 s falling noise burst 14 dB below the engine. The burst cannot repeat within 1.0 s. All values are chosen.
- Electric motor turns per second = v ÷ (2π × 0.34) × 9. At 13.889 m/s that is 58.5. The whine has two sines at 24 and 48 times that, 1,404 and 2,809 Hz. L = −20 + 8 × load + 6 × regeneration, where regeneration is braking ÷ 3 m/s² limited to 1. Each sine fades out from 7,000 to 9,000 Hz. The whine is 0 at rest.
- The warning hum has two bands, a pair of sines at 420 and 630 Hz and noise 200 Hz wide at 1,600 Hz, all scaled in pitch by 1 + 0.01 × km/h. It plays in gear from 0 to 32 km/h and fades to 0 at 35. L is −30 from 0 to under 10 km/h, −23 from 10, −17 from 20 and −12 from 30, and −26 in reverse. The steps of 7, 6 and 5 dB are the rule's 44, 51, 57 and 62. After the 0.6 factor they are 4.2, 3.6 and 3.0 dB, still at least the rule's 3 dB. The overall level is chosen 10 dB above the legal minimum. It is off in Park, and a parked or unoccupied car is in Park.

### Tyres

The tyre part is looped noise through a band-pass at 600 + 25 × v Hz, a low part below 250 Hz and a high part above 2,000 Hz. Each vehicle starts the shared noise at a different offset from its stable key.

|Surface|Change in L|Character|
|---|---|---|
|Asphalt|0|base|
|Paving, concrete|+3|joint tick every 4.5 m of travel, 6 dB below the tyres|
|Gravel|+6|random stone clicks, 2 per metre up to 40 per second|
|Grass, soil|−4|band-pass halved in frequency, no high part|

- Wet: with wetness w from 0 to 1, add 1.8 × w × (v ÷ 13.889)^0.75 dB overall, which gives 1.8 at 50 km/h and 2.8 at 90 km/h. Raise the high part by a further 5 × w dB. This is the hiss.
- Slush is snow from 0.002 to 0.06 m deep at −1 °C or warmer, or any such snow with wetness of 0.3 or more. It adds +3 dB with an irregular spray, noise from 1,200 to 6,000 Hz whose level varies by ±4 dB at 5 to 12 changes per second. It replaces the wet hiss and does not add to it.
- Dry snow deeper than 0.002 m is −5 dB with no high part. Below −10 °C and 8 m/s it adds a quiet creak at 900 to 1,400 Hz, 12 dB below the tyres.
- Ice without snow is −3 dB with no squeal.
- Surface changes crossfade over 0.10 s. Use each wheel's surface when handling supplies it. Otherwise use `floorType` under the vehicle's centre, as footsteps do. Outdoors it returns only asphalt, grass or paving, so gravel, soil and concrete need handling's wheel surface or `force()`.

Squeal uses slip from handling, where 1.2 or more means skidding. The fallback slip is the length of forward and sideways acceleration ÷ 8.34 m/s². The strength is q = (slip − 0.9) ÷ 0.6, limited to 0 to 1, which gives 0 at 0.9, 0.5 at 1.2 and 1 at 1.5. The tone is 700 + 250 × q Hz with a second harmonic 6 dB lower, 3% random pitch movement and L = 4 + 8 × q. Multiply its gain by q × (1 − 0.9 × w) and by speed ÷ 2 limited to 1. There is none on gravel, grass, snow, slush or ice. Instead, slip above 1.2 there adds 4 dB to the tyre part. Today's traffic brakes at up to 5.12 m/s², slip 0.61, so ordinary traffic never squeals. A condition 1 sedan's 10.8 m/s² stop has slip 1.295, q 0.658 and 865 Hz.

### Horns

Horns are additive tones rendered from code, each with six harmonics falling by 4 dB per step. Attack is 15 ms, release 40 ms and the shortest horn 0.12 s. Pitch differs by up to ±1.5% per vehicle from its stable key.

|Vehicle|Notes, Hz|Gain|
|---|---|---|
|Hatch|400 and 500|0.75|
|Sedan|405 and 500|0.80|
|Utility, minivan, pickup|340 and 420|0.85|
|Sport|425 and 530|0.85|
|Box truck|300 and 400|0.90|
|Bus|310 and 370|0.90|
|Coach and heavy truck air horn|140 and 175|1.00|
|Motorcycle|440 only|0.65|
|Bicycle|bell at 2,100 and 3,150 with 0.6 s decay|0.30|

The player holds **N** to sound the horn. N is unused in every current source file and spec. Read `KeyN` from `controls.keys` in `src/input.ts`, and ignore it while a text field has focus, which that file does not do for N. A controller or touch action named "Horn" belongs to `driving-controls-and-camera`.

- Press: the horn starts on the next frame. The start is final and is announced to other items on that frame.
- Hold: the sound sustains with no limit, and `on('horn')` repeats every 1.0 s. Perception gets one event per press, because each writes a memory record for every resident who hears it.
- Release: the 40 ms fade begins at release, or at 0.12 s from the press if that is later.
- Cancel: losing window focus, pausing, opening a menu, leaving the seat, becoming ragdolled or the horn being disabled each count as release. Leaving the seat does not clear the key in `controls.keys`, so the item latches it: only a new press while seated starts a horn.
- Pressing N when not in a driver's seat does nothing and is not remembered.
- On a bicycle one press is one ring.

Drivers in traffic use the patterns of `traffic-driver-ai`: tap 0.18 s, double 0.18, 0.14 and 0.18 s, long 0.9 to 2.0 s and hazard 0.6 to 1.2 s. Until that item is built, traffic stays without horns. It plays a temporary tone at 410 and 510 Hz, which must be switched off in the change that connects these horns.

### Doors, starting and cabin sounds

|Event from its owner|Sound|
|---|---|
|`grip`|Handle click, 0.09 s, gain 0.15|
|Leaf starts to open|Latch release and soft hinge, 0.25 s, gain 0.15|
|`latch`|Slam, 0.55 s: latch click at 0 ms, body thump at 35 ms, rattles at 80 and 140 ms|
|`refusal`|Locked handle clack, twice in 0.18 s, gain 0.2|

Slam gain is 0.15 + 0.35 × leaf speed ÷ 2.5 rad/s, limited to 0.5. Without a leaf speed use 0.35. The thump is a decaying sine at 95 Hz for a sedan and hatch, 80 for a utility and 110 for a sport car, and 65 for a truck. A sliding door replaces the hinge with a 0.7 s roll. Four different takes play in turn per class, made by changing the seed, the rattle times by ±10 ms and the levels by ±1.5 dB. A closed door between the ear and the source is the audio system's obstruction rule. A fast exit has no `latch`, so it has no slam.

Until `vehicle-enter-and-exit` exists, use the times in `src/cabins.ts`: on leaving open at 0 and slam at 1.30 s; on returning open at 0 and slam at 1.46 s; on pulling a driver out open at 0 and slam at 1.05 s of the `enter` phase. For today's immediate entry to a parked car, play handle at 0, open at 0.05 and slam at 0.45 s after the player is seated.

- Engine start: 0.7 s of starter at 11 pulses per second, then rpm rises to 1.6 × idle and settles to idle in 0.6 s. Heavy diesels crank for 1.1 s. Electric cars play a two-note chime of 0.5 s at 660 and 880 Hz, in the cabin only. When the engine stops, rpm falls to 0 in 0.5 s with a soft shudder. A stalled engine uses the stop without the ignition click.
- These follow the framework's power states. Until it exists, the engine starts 0.6 s after the player takes the seat and stops when the player leaves.
- The indicator ticks when the lamp lights and tocks when it goes out: phase 0 and 420 ms of the 846 ms cycle, from the lamp's own phase. Tick is a 9 ms click at 2,400 Hz and tock at 1,900 Hz, gain 0.12. Only the player's own cabin has it. Until `vehicle-lights` exists the player's `blinker` is always 0, so it is silent in play.
- The seatbelt chime is 740 Hz with 0.5 s decay, once per second for 6 s, when power is on and the player's belt is off. Cars from model year 2010, or of unknown year, start a second stage above 25 km/h, twice per second at +4 dB, for up to 90 s. Fastening the belt stops it at once with a 0.12 s click.
- No current spec owns a belt. This item exposes `belt(vehicle, fastened)`. Without a caller, the player fastens it 3.0 s after sitting (chosen), so ordinary entry gives two or three chimes and a click. Motorcycles, buses and bicycles have none.
- A door open with power on in the player's car plays one low 520 Hz chime every 1.2 s.
- In the cabin, the player's own engine and tyres pass through a low-pass at 1,800 Hz with all windows closed, 5,000 Hz with any opening and none on a motorcycle. `vehicle-interior-perspective` replaces this.

### Impacts and glass

Severity b is the vehicle's change in velocity in m/s, from `deltaV` in `vehicle-damage-and-deformation`. Until it exists b = impulse ÷ mass of the lighter vehicle, or of the vehicle when the other body cannot move. Masses come from the physics service's `read(handle).mass`.

|Grade|b, m/s|Gain|Length|Content|
|---|---|---|---|---|
|None|closing below 0.75|0|0|silent|
|1|below 2.5|0.25|0.25 s|plastic knock, bumper creak|
|2|2.5 to below 6|0.45|0.7 s|panel crunch, trim rattle|
|3|6 to below 12|0.70|1.3 s|deep crunch, tearing, debris|
|4|12 and above|1.00|2.2 s|low boom, long tearing, falling debris|

Each crash is built in code from a thump (120, 80, 60 and 45 Hz by grade), four to twelve metal resonances between 180 and 2,600 Hz, shaped noise and debris clicks with seeded times. There are four takes per grade.

- Two equal cars closing at 10 m/s each change velocity by 5.00 m/s, so the crash is grade 2. At 2, 20 and 30 m/s closing, b is 1, 10 and 15, grades 1, 3 and 4.
- Both bodies share one crash sound at the contact point, using the larger b. Physics sends one `impact` per contact episode, so one episode gives one sound. Another episode between the same bodies within 0.12 s joins it, and a higher grade upgrades it by crossfading in 0.03 s. Physics `slide` events drive a scrape, noise between 700 and 3,000 Hz with gain 0.04 × slip speed, limited to 0.3. It ends 0.08 s after `contactEnd`.
- The other body's material changes the colour. A person or animal removes metal and debris and uses only the thump at half gain. A pole, wall or tree lowers the resonances by 15%. Water, snowbanks and shrubs remove the metal resonances for grades 1 and 2.
- Glass sounds only when a pane really breaks. A laminated windshield gives a 0.12 s crack at each new damage stage, and a dull 0.5 s sheet sound when it leaves the frame. Tempered side and rear glass gives a burst in the same frame, 0.25 s, then granules for 0.9 s. A mirror cracks for 0.15 s. At most three glass sounds start per incident within 0.25 s, the nearest first.
- Until the damage item exists, subscribe to the built damage model. A `partChanged` whose `after.cp` is 0 is a break. Cars have three panes, `cars:<id>/body/windscreen` (laminated), `left` and `right` (tempered), and no rear glass or mirror. `<id>` is the parking key. A traffic car's id is private to `src/things/damage-model/world.ts`, so milestone 6 adds a small reader there.
- A hanging part above 5 m/s adds a scrape at gain 0.12.

### Buses and trucks

Neither of today's coaches publishes a speed, so difference the positions of `route13` in `src/buses.ts` and `traffic.bus`, the shift coach. `route13.closed` gives its doors. The shift coach's door state needs a new reader. Buses, coaches and trucks add an air-brake release of 0.6 s when they come to rest and 0.35 s when they move off, gain 0.3. A bus door hisses for 0.8 s at opening and closing. An idling bus holds 650 rpm, 32.5 Hz firing. Hydraulics, plows and reversing alarms of municipal trucks belong to `municipal-service-sounds`.

## States and edge cases

|State|Engine|Tyres|Cabin sounds|
|---|---|---|---|
|Parked, off|silent, no voice|silent|belt and door chimes off|
|Starting|starter, then flare|silent|yes|
|Idle in Drive|idle, or hum|silent|yes|
|Moving|full rules|full rules|yes|
|Stalled, disabled|stop, then silent|rolls while moving|indicator only|
|Airborne wheels|rpm rises toward 0.9 × redline under throttle|tyres and squeal fade in 0.05 s|yes|
|In water above the axle|engine through 600 Hz low-pass|tyres replaced by the water item's splash|yes|

- **Sound switched off or audio restarted.** Switching off only closes the output gate. Handles, loops and the `road` lease stay, so nothing is registered again. A new stage appears only after a load failure or a host restart. Then the item registers again from cached samples at current rpm with a 0.12 s fade. Past one-shots are not replayed.
- **Late results.** Each registration carries a generation number. A bank or registration that finishes after teardown or restart is disposed and never starts.
- **Partial failure.** An exception in any Thing's `setup` stops every feature and the map, and one in `update` stops this item and its dependents. So `setup` starts bank rendering without waiting, every bank, provider and voice error is caught inside the item, and `onCleanup` returns the lease. If one bank fails, its vehicles use the four bank and the item retries after 5, 15 and 45 s. If the four bank fails, the item gives back its `road` lease and today's road sound returns. A failed one-shot is skipped and logged once per session.
- **Fast travel, teleport and streaming.** Moving the ear more than 20 m in one frame stops all vehicle voices with a 20 ms ramp, selects again and sets Doppler to 1 for that update. The host skips the travel frame itself, so this happens on the next one. Vehicles streamed in with existing damage make no crash or glass sound.
- **Pause.** Mix gain is 0, and rpm, indicator and chime times stop. After resuming nothing catches up.
- **Low frame rate.** The game limits a frame to 0.084 s. A longer step, possible only through `walk.step`, uses 0.10 s for rpm and spool. A late one-shot plays if it is at most 0.15 s late, otherwise it is dropped. Loops are never dropped for lateness.
- **Indoors.** Vehicles outside use the audio system's wall and glass obstruction and the mix's indoor factor 0.5. Open doors and windows let sound through by the same rules. The vehicle's own body never blocks its own sources.
- **Vehicle removed while sounding.** The voice fades in 0.12 s. A horn stops in 40 ms. A crash that already began finishes where it happened.
- **Driver knocked out.** The horn releases. The engine continues at idle until the power owner changes it.
- **Many horns.** At most four horn voices sound at once, chosen by gain at the ear. A replaced horn fades in 40 ms.
- **Same vehicle in two providers.** The framework's vehicle id wins. Key voices by that id, or by the driver or parking key today, so a car never sounds twice when it changes from parked to driven.
- **Save and load.** Nothing is saved. Loading rebuilds from current vehicle state.

## Interfaces

### Provides

Code is in `src/things/vehicle-audio/`. The Thing has id `vehicle-audio`. The host has no optional providers: `ctx.get` throws for an id missing from `requires`, and a missing requirement stops startup. Require the built ones: `audio-system`, `audio-mix-and-priorities`, `environment-state`, `perception`, `subtitles-and-captions`, `physics-and-ragdoll` and `damage-model`. A provider built later is added to `requires` in the change that connects it, without a cycle. The service is new and has:

- `read(id)` returns `{family, rpm, load, gear, slip, detail, gain}` or nothing.
- `horn(id, on, cause)` starts or ends a horn, and `ring(id)` rings a bicycle bell.
- `belt(id, fastened)` sets the belt state.
- `cabin(profile)` replaces the simple cabin filter. It is not the built `Mix.cabin(owner, sample)`, which names the seat. `vehicle-interior-perspective` takes this, with separate engine, tyre and outside inputs.
- `layer(id, {key, source, gain})` attaches another loop or one-shot to a vehicle and returns a release function. `emergency-lights-and-sirens` uses it for sirens and air horns, and `municipal-service-sounds` for hydraulics and plows.
- `doppler(id)` returns the current rate for those layers.
- `tyre(surface, speed, wetness, snowDepthM, celsius)` returns L and filter values. `ambience-freeway-corridors` uses it so its tyre roar agrees with single cars.
- `on('horn' | 'start' | 'stop' | 'shift' | 'squeal' | 'crash' | 'glass', fn)` reports what became audible, with time, vehicle, position and gain.

### Uses

|Provider|What is read|Until it exists|
|---|---|---|
|`audio-system`, built|`register`, `replace('road')`, `surface`, `observe`, policy|required|
|`audio-mix-and-priorities`, built|buses and ranks|required|
|`sound-asset-pipeline`, built|rights records and loading|required only from the first accepted recording|
|`vehicle-framework`|identity, sockets, power, part and door events, occupants|`traffic.visible`, `driving`, cycles and buses|
|`vehicle-handling-physics`|rpm, gear, slip, wheel surface|the fallback drivetrain|
|`vehicle-catalogue`|`rowOf(car).power` and year|`handling()` flags|
|`vehicle-enter-and-exit`|`grip`, `latch`, `refusal`|the cabin times|
|`vehicle-lights`|indicator phase|silent for the player|
|`traffic-driver-ai`|`on('horn')`, and its `playerHorn(x, z)` is called on N|traffic does not honk|
|`vehicle-damage-and-deformation`|`deltaV`, pane, mirror and attachment events|physics `impact` events and damage-model panes|
|`environment-state`, built|wetness, ice and snowDepthM from `sample`, celsius from the published reading|required|
|`perception` and `subtitles-and-captions`, built|`horn` range 64 m, `[Horn]` captions|required|
|`physics-and-ragdoll` and `damage-model`, built|`impact`, `slide`, `contactEnd`, `partChanged`|required|

Emit the player's horn to perception with exactly `{owner:'vehicle-audio', serial, time, world:'waterloo', revision:0, actor:'player', points:[], sound:{x, y, z, kind:'horn'}}`. Serial counts up from 1 without gaps, and time is `frame.elapsed`. For the caption, call `attach` with the sound's own owner and key and `{category:'horn', eventId}`. An effect without a category is silently uncaptioned. Crash and glass sounds use `collision` and `glass`. Horns from `traffic-driver-ai` are emitted by that item and only played here. `vehicleImpact` is emitted today only when a vehicle hits a resident (`src/connections.ts`). Residents do not hear other crashes, as today.

The framework will send individual events and then `committed`. Collect them and play on `committed`, so a cancelled entry never slams a door that did not shut.

### Replacing today's road sound

|Today|After this item|
|---|---|
|`Stage.road` in `src/sound.ts`, top 4 cars in 41 m|The item holds the `road` lease. The method stays, because it is the fallback|
|Call at `src/main.ts` line 882|Still called every frame, silent while the lease is held. The item runs earlier, in the host update, only when `dt` is above 0, and may read car positions one frame old|
|`Stage.wheels('rail')` and `train`|Unchanged|
|Road surface bed, gain 0.174|Unchanged here. `ambience-director` owns it|
|Player's car, parked cars, buses and cycles silent|Voices from this item|

These tools and tests take the `road` lease or call `road` themselves: `tests/audio-system.test.mjs`, `tools/things/audio-system/check.mjs` and `tools/things/audio-mix-and-priorities/milestone.mjs`. A second lease throws. So `walk.audioQA.fixture(true)` must also release this item's lease and stop its voices, and `fixture(false)` takes it back. Extend the fixture callback at `src/main.ts` line 1318. `tools/things/subtitles-and-captions/inventory.mjs` throws "Unclassified source" for a new sound call, so milestone 1 adds a classification for `src/things/vehicle-audio/` there. Delete nothing.

## Coverage

- Every private car the traffic system can spawn: sedan, utility, hatch and sport bodies, petrol, hybrid, diesel and electric.
- The player's car of any kind, the rental motorcycle and the bicycle.
- The route 13 coach, the shift coach and every later bus or truck, chosen by framework row. A row with no mapping uses the four bank and is listed by the coverage tool.
- Every road, lot, trail and bridge in Waterloo and Kitchener, through shared surface and weather functions.
- Trains and light rail stay with today's rail sound.

## Art direction

This item adds nothing visible. Tyres carry the street, engines give character at close range, and horns and crashes stand out.

- Two cars of one kind differ by up to ±2% in pitch and ±1 dB in level, from the stable key.
- Rendered loops and recordings follow the pipeline's −23 LUFS for vehicles and −24 for effects, with true peaks at most −2 dBTP.
- Copy no sound from any game, film or commercial library.

## Milestones

```json
[
 {"title":"Every moving vehicle has an engine and tyres","goal":"Replace the legacy road tone with the vehicle voice pool, fallback drivetrain, four-cylinder bank, asphalt tyres, levels, Doppler and detail tiers for traffic, the player's car, buses and cycles, and deliver the walk.vehicleAudio test controls and check tool. Until milestone 2, electric cars have tyres only and all others use the four bank."},
 {"title":"Six, eight, diesel, turbo and electric voices","goal":"Add the V6, V8, heavy and light diesel banks, turbo whistle and blow-off, hybrid stopping, electric whine and the pedestrian-warning hum, with engine type chosen from the catalogue or the fallback flags."},
 {"title":"Tyres by surface, water and slush","goal":"Add paving, gravel, grass, wet hiss, slush, dry snow and ice tyre sounds and the slip-driven squeal, taken from the shared surface and environment readings."},
 {"title":"Horns by vehicle type","goal":"Add all horn voices, the held N key with its cancel rules, perception and caption events, bicycle bell and the hook that plays traffic driver horns."},
 {"title":"Doors, starting, ticks and chimes","goal":"Add door handles, slams, locked refusal, engine start and stop, indicator ticks, seatbelt and door chimes and the simple cabin filter, driven by owner events with today's cabin timings as fallback."},
 {"title":"Crashes and breaking glass","goal":"Add four crash grades, scrapes, both-body coalescing and laminated, tempered and mirror glass sounds from physics and damage events."},
 {"title":"Rush hour across the whole map","goal":"Balance buses, trucks and dense traffic, add air brakes and bus doors, prove the performance budget, restart safety and mapping of every vehicle kind across Waterloo and Kitchener."}
]
```

## Acceptance checks

### Shared setup

Milestone 1 delivers `node tools/things/vehicle-audio/check.mjs K ../proof`, which runs the checks for milestone K on Ralph in localhost Chrome with Metal at 960 × 600 pixels, with fresh storage and device output muted outside the page. It follows `tools/things/audio-system/check.mjs`, not the capture harness, because the harness replaces `performance.now` while audio time stays real. It writes its output outside the source folder. None of the checks below has been run. Their expected numbers are calculated.

The loopback-only `walk.vehicleAudio` does not exist today. Milestone 1 delivers it with these controls. `reset()` removes scripted vehicles and seeds random numbers with 317, using state × 1,664,525 + 1,013,904,223 modulo 2^32. `put({id, body, engine, year, east, south, heading, speed, accel, rpm, load, power})` places a scripted vehicle with condition 1 values that ordinary traffic cannot affect. It draws the four car bodies with `motors`, and other kinds as a plain box until milestone 7 draws buses with `bus()`. `path(id, keys)` sets its position over time. `event(kind, data)` sends an owner event through the same subscriber the real owner uses. `force({surface, wetness, snowDepthM, ice, celsius})` overrides readings. `live(on)` turns ordinary traffic off or on by emptying `traffic.cars` and holding each lane's `entering`, as `tests/traffic.test.mjs` does. It must not use `audioFixture`, which also stops car physics, transit and residents. `detail(mode)` forces full or reduced. `render(seconds)` runs the same instruments offline at 48 kHz and returns stereo samples. `trace()` returns timed values and events. `bench()` reports update time.

Unless a check says otherwise, the local time is 2026-06-16T12:00:00-04:00, Clear, dry and 20 °C, with `live(false)`. Replacing `Date.now` alone does not set it. Answer `/conditions` with that instant as `clock`, call `walk.clockQA.pin(epochMs, 'Clear')`, and hold weather with `walk.environmentQA.replacePins`. A picture taken by the capture harness needs this local `when` with its offset, because the harness rejects a `Z` time here. Click `#audio`, wait for `walk.things.ready`, the four bank and a running audio context, freeze the game and advance it with `walk.step`, starting at 0 s. Simulation steps are 1/60 s. Tolerances are 0.5% for frequency, 0.2 dB for traced gains, 1 dB for rendered band levels and one step for times. These are chosen.

The places are:

- **RUN-200**, on Columbia Street West, 172 m from the nearest Westmount Road line in the map data. The point is 0.83 m from the mapped eastbound lane line. The player stands on the verge, about 0.3 m outside the mapped road edge. The player stands at (−1126.86, −131.54) metres east and south, yaw 2.026, pitch 0, facing the oncoming cars. The lane point is (−1129.50, −136.93), √(2.64² + 5.39²) = 6.00 m away. With the ear 1.60 m and the source 0.50 m above a level road, the nearest distance is √(6.00² + 1.10²) = 6.10 m. The tool reads the true road heights and corrects the expected values with the same formula.
- **RUN-200 wide**, a camera at (−1116.30, −109.99), 20 m above the road, angles [0.456, 0.588]. The ear stays at the player.
- **Lot A**, at (255.994, −245.413), elevation 7.439 m, yaw −1.0804, pitch 0.18, facing the white utility `257.45/-246.19/1`. `handling()` makes it electric, 2,311 kg. `vehicle-catalogue` will make it a hybrid, so checks that need an engine type use `put`.
- **Lot C**, at (254.025, −244.020), elevation 7.381 m, yaw 2.0573, pitch 0.18, facing the dark sedan `252.57/-243.25/0`. `handling()` makes it a worn petrol car, 1,525 kg, top speed 35.3 m/s and brake 8.95 m/s².
- **Lot wide**, a camera at (262.0, −236.0), 6 m above the ground, looking at (255.0, −245.0). If anything blocks both cars, the tool moves it along that line and records the place.

Audio is measured from the trace and offline render, never the speakers.

### Checks

1. **Milestone 1, player view, RUN-200.** Put a four-cylinder sedan 80 m before the lane point at 12.4 m/s and start at 0 s. It is abreast at 80 ÷ 12.4 = 6.45 s. Load is (0.15 + 0.0006 × 12.4²) ÷ 5.241 = 0.0462. Second gear turns 2,451 rpm, firing at 81.7 Hz. Engine L is −6.29 and gain 0.1283. Tyre L is −1.65 and gain 0.1767. Voice gain is √(0.1283² + 0.1767²) = 0.2183. Require 0.2183 × 4 ÷ 6.102 = 0.1431 at the ear when abreast. At 40 m before and after, distance is 40.46 m, gain 0.0216 and the rate 1.0371 then 0.9655. No sample-to-sample gain target may jump by more than 2 dB in one step.

2. **Milestone 1, wide view, RUN-200.** Put 20 sedans at 12.4 m/s, 15 m apart, with the lane point midway between numbers 10 and 11 at 0 s. Hold their positions with speed still reported for 2 s. Cars within 80 m are at 7.5, 22.5, 37.5, 52.5 and 67.5 m on each side, so require 10 voices with the 48-voice policy, 4 full and 6 reduced. Call `walk.mixQA.capacity(32)`. Require 9 voices, 3 full and 6 reduced, and that the missing one is at 67.5 m. The power lost is 0.013 dB, from its distance gain of 0.0361. Release the positions for 30 s and require no voice shorter than 0.35 s except for cars leaving range.

3. **Milestone 1, edge case, RUN-200.** Put a sedan at rest at the lane point and drive it at full throttle. Require first gear until 3.60 s, then a fall from 6,599 to 3,781 rpm in 0.25 s at 19.13 m/s, within one step and 20 rpm. Reset at 13.889 m/s in second gear with accel −5.12 m/s². Require load 0, and second to first at 6.21 m/s, after (13.889 − 6.21) ÷ 5.12 = 1.50 s. Require no second shift within 0.6 s. Then switch sound off and on at 2 s intervals five times. Require the same one voice and handle each time, one `road` lease and no replayed events. Call `walk.audioQA.reset()`, which restarts the host, and put the sedan again. Require one voice and one lease.

4. **Milestone 1, reduced and full detail, RUN-200.** Render check 1 from 5 to 8 s twice, forced full and forced reduced, with the same seed. Require total level within 1 dB and every third-octave band from 63 to 8,000 Hz within 3 dB in each 0.25 s window whose level is above −60 dB of full scale. Repeat with 1,400, 1,554 and 1,724 rpm held, where √(1,400 × 1,724) = 1,554 is the worst point between loops. The pictures must be identical, a per-pixel difference of 0.

5. **Milestone 1, listening and fit, Lot C.** Render idle, a steady 3,000 rpm, a full-throttle pull and a lift-off for the four bank, and save them beside a graph of their spectra. Require autocorrelation at the firing period, 1 ÷ 25 = 40 ms at 750 rpm, to be the highest peak between 30 and 60 ms. For every loop, energy off the firing multiples must be at least 10 dB below energy on them. My calculation gave −20.4 to −32.6 dB at four of the twelve speeds.

6. **Milestone 2, player view, Lot C.** Make the dark sedan sound in turn as a four, V6, V8 and heavy diesel at 1,800 rpm with load 0, then 1, for 2 s each, starting at 0, 4, 8 and 12 s. Firing is rpm ÷ 120 × cylinders: 60, 90, 120 and, for six cylinders, 90 Hz. Require those frequencies within 0.5%. The full-load version must be 6 dB higher in L, 0.6 × 6 = 3.6 dB in gain. The V8 must have between −25 and 0 dB of energy off its firing multiples relative to on them, while the other three have at most −10. The diesel must have at least 6 dB more in the 1,500 to 3,000 Hz band than the V6, relative to each total.

7. **Milestone 2, wide view, RUN-200 wide.** An electric utility passes the lane point at 13.889 m/s and constant speed. Its whine must be at 1,404 and 2,809 Hz before Doppler, and no engine loop may start. Then hold it at the lane point reporting 5, 15, 25 and 31 km/h for 2 s each. Require hum L of −30, −23, −17 and −12, gains 0.0249, 0.0404, 0.0612 and 0.0864, before distance. At 34 km/h require 1 − 2 ÷ 3 = one third of the 31 km/h gain, and at 35 km/h 0.

8. **Milestone 2, edge case, Lot A.** Put the electric utility in Park, Drive, then reverse at 1 m/s, 2 s each. Require 0, 0.0249 and 0.0329. Replace it with a turbo four and hold 3,000 rpm at load 1 for 3 s. Spool is 1 − e^(−3 ÷ 0.45) = 0.9987, and the whistle 2,500 + 6,500 × 0.9987 = 8,992 Hz. Cut load to 0 in one step and require one 0.28 s burst. Restore load for 0.3 s and cut again within 1.0 s of the first burst. Require no second burst. Make the V8 bank fail to load. Require the four bank for that car and a retry at 5 s.

9. **Milestone 3, player view, RUN-200.** Hold a sedan at the lane point reporting 13.889 m/s. Force dry asphalt, paving, gravel and grass, then fully wet asphalt, for 2 s each. Require tyre gains of 0.1980, 0.2436, 0.2997, 0.1502 and 0.2242. On wet asphalt the band above 2,000 Hz must rise by 0.6 × (1.8 + 5) = 4.1 dB relative to dry. No change may finish in less than 0.10 s.

10. **Milestone 3, wide view, RUN-200 wide.** Force 0.03 m of snow at 0 °C and pass a sedan at 12.4 m/s. Require the slush part, a +3 dB change in L and no wet hiss. Force the same depth at −15 °C with wetness 0 and 5 m/s. Require dry snow at −5 dB and the creak. Test 0.001, 0.002, 0.060 and 0.061 m at 0 °C. Require bare, slush, slush and dry snow.

11. **Milestone 3, edge case, RUN-200.** Send a sedan from 13.889 m/s to rest at −10.8 m/s², which takes 1.29 s. Slip is 10.8 ÷ 8.34 = 1.295 and q is 0.658, so squeal is at 700 + 250 × 0.658 = 865 Hz with its harmonic at 1,729 Hz, each ±3%. Repeat with −5.12 m/s². Slip is 0.614 and there must be no squeal. Repeat the hard stop fully wet and require the squeal gain to be 0.10 of the dry gain. Repeat on gravel and snow and require none.

12. **Milestone 4, player view, Lot C.** Turn sound captions on. Press E at the dark sedan and choose "Get keys", which takes $12 of a fresh save's $45. Press N at 0 s and release at 0.05 s. Require 405 and 500 Hz within 1.5% and a fade that begins at 0.12 s and is silent at 0.16 s. Hold N from 1.0 to 3.5 s. Require `on('horn')` at 1.0, 2.0 and 3.0 s, a `[Horn]` caption, and one committed perception event of kind `horn` for each press. Perception's table gives that kind 64 m. Hold N at 5.0 s and blur the window at 5.5 s. Require a release within 40 ms and one step, and silence after focus returns until N is pressed again.

13. **Milestone 4, wide view, RUN-200 wide.** Put one vehicle of each horn row at the lane point in turn and sound each for 0.5 s, once per second. Require the table's notes within 1.5%. For the sedan at 20 m from the ear require 0.80 × 4 ÷ 20 = 0.16, and at 256 m require 0. A sedan approaching directly at 13.889 m/s must sound at 1.0422 times its notes, and leaving at 0.9611.

14. **Milestone 4, edge case, RUN-200.** Send tap, double and long patterns through the driver horn event. Require on-times of 0.18 s, then 0.18, 0.14 off and 0.18 s, then the requested 1.5 s. Start six horns together at 5, 10, 15, 20, 25 and 30 m. Require the nearest four. Remove the nearest vehicle and require its horn to end in 40 ms. With no `traffic-driver-ai`, run ordinary traffic for 60 s and require no horns.

15. **Milestone 5, player view, Lot C.** Put a sedan and send it `begin, grip, cross, seated, latch, finish` at 0, 0.3, 0.6, 1.2, 1.7 and 1.8 s, then power on at 2.0 s. Require a handle at 0.3 and one slam at 1.7 s, with latch, thump and rattles at 0, 35, 80 and 140 ms, each within 10 ms. The starter runs from 2.0 to 2.7 s and idle settles at 750 rpm by 3.3 s. The belt fastens 3.0 s after sitting, at 4.2 s. Chimes start with power at 2.0 s, so require three, at 2.0, 3.0 and 4.0 s, and the click at 4.2 s. Repeat today's real entry with E and "Get keys" on the dark sedan and, from the frame the player is seated, require the fallback order handle, open and slam at 0, 0.05 and 0.45 s.

16. **Milestone 5, wide view, Lot wide.** Set an indicator phase for the player's car for 8.46 s. Require 10 ticks and 10 tocks, each tock 420 ms after its tick, and none for a second car with its indicator on. Pause for 3 s halfway and require the same total and no catch-up. Leave the car, entered as in check 12. Require the open sound at 0, the slam at 1.30 s and the engine at 0 rpm 0.5 s after leaving.

17. **Milestone 5, edge case, Lot A.** Send a locked entry and require the refusal clack and no slam. Send `begin, grip, cancel, latch` and require one slam at `latch`. Send a fast exit and require no slam. Call `belt(id, false)` in a car put with `year` 2020 and drive at 26 km/h. Require six chimes in the first 6 s, then two per second until fastened, stopping within one step. Repeat with model year 2005 and require only the first six.

18. **Milestone 6, player view, RUN-200.** Send crashes between two 1,480 kg cars at the lane point with closing speeds of 0.7, 2, 10, 20 and 30 m/s, 4 s apart. With equal masses b is half the closing speed: 0.35, 1, 5, 10 and 15. Require silence, then grades 1, 2, 3 and 4 with gains 0.25, 0.45, 0.70 and 1.00, lengths 0.25, 0.7, 1.3 and 2.2 s, and one sound per crash. The rendered level must rise with each grade.

19. **Milestone 6, wide view, Lot wide.** Keep car physics running. Take the white utility with E and "Get keys", and drive it straight at the dark parked sedan from the nearest clear 15 m in the lot, using throttle until contact. The tool chooses and records the path from the built parking data. Require exactly one crash sound for the contact episode at the reported contact point, with the grade that the recorded impulse and masses give. Require glass only if a pane part reached 0 in the trace, and both cars to keep their physical response with sound on and off.

20. **Milestone 6, edge case, Lot C.** Send a grade 2 and a grade 4 crash between the same bodies as two episodes 0.08 s apart. Require one sound upgraded to grade 4. At 0.20 s apart require two. Send b of 2.499, 2.5, 5.999, 6, 11.999 and 12, and require grades 1, 2, 2, 3, 3 and 4. Break five side windows, `left` and `right` on three cars, in one incident and require three bursts. Move a windshield through two damage stages and then 0, and require two cracks and one sheet sound. Put a car whose panes are already at 0 and require silence.

21. **Milestone 7, player view, RUN-200.** Turn live traffic on with the normal seed. Load the page afresh for each hour, because the first traffic is spawned from the starting clock. Record 120 s from the player at 2026-06-16T17:00:00-04:00, a Tuesday, and at 2026-06-16T03:00:00-04:00. The city demand function gives 0.97798 and 0.01815, a ratio of 1.86%, or 10 × log10(53.9) = 17.3 dB in expected traffic power. Require mean vehicle power at least 8 dB higher at 17:00. The margin is chosen. At 17:00 a vehicle voice must be audible for at least 90% of the time. Report the count of voices at both hours. If live traffic cannot meet the 90%, report the measured flow to `traffic-driver-ai` and pass this part with the 20-car line of check 2, moving in a loop.

22. **Milestone 7, wide view, RUN-200 wide.** Put a bus in the line of check 2, in the place of car 10, at the same speed. Require the bus to be the loudest single voice at the ear. Bring it to rest and require one 0.6 s air-brake release, an idle of 650 rpm, firing at 650 ÷ 60 × 3 = 32.5 Hz, and door hisses on opening and closing. A listener must pick out the bus without the picture.

23. **Milestone 7, edge case and coverage.** Run the coverage tool over every spawn body, catalogue row, bus and cycle present in the build. It must print each kind with its engine, horn and thump, and list no unmapped kind. Fast travel from RUN-200 to Lot A and to Lot C ten times. Require no Doppler outside 0.8109 to 1.3042, all old voices gone within 20 ms and one step, and no growth in registered sources or decoded bytes after the third trip. Make the four bank fail and require today's road sound to return.

24. **Milestone 7, performance, RUN-200.** Hold the 20-car line with 14 voices forced by placing cars 10 m apart, at the 48-voice policy. On Ralph take 5 runs of 600 updates after 120 warm-up updates, with the item on and then with its lease released. Require `bench()` to report a median update of at most 0.6 ms and a 99th percentile of at most 1.5 ms for this item, and median frame time to rise by at most 0.5 ms. These budgets are chosen, and nothing has been timed. Record today's `Stage.road` cost and frame time on Ralph first. `walk.audioQA.bench()` times the sound field, not vehicles. The four main banks must take at most 10,200,000 decoded bytes, above the calculated 10,072,344. With light diesel the limit is 11,000,000. No loading step may exceed 4 ms in a frame.

## Out of scope

- Muffling, wind, rain on the roof and dash radio in the cabin: `vehicle-interior-perspective`.
- Freeway roar, engine braking, expansion joints and distant beds: `ambience-freeway-corridors` and `ambience-director`.
- Sirens and emergency air horns: `emergency-lights-and-sirens`.
- Plows, spreaders, sweepers, hydraulics and reversing alarms: `municipal-service-sounds`.
- Why a driver honks: `traffic-driver-ai`. The indicator's timing: `vehicle-lights`. Door movement and belt animation: `vehicle-enter-and-exit`.
- Crash damage and which pane breaks: `vehicle-damage-and-deformation`.
- Trains, light rail, aircraft and boats.
