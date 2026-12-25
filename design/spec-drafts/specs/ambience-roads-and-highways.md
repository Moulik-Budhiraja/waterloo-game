# Road and highway ambience

## Summary

The sound of distant traffic follows the traffic that the game simulates. Every car, truck and bus within 400 m of the player adds sound according to its speed, its size and whether it is pulling away. Beyond that distance, each arterial and expressway adds sound according to the number of vehicles it carries in that hour. The Conestoga Parkway is a low roar that carries across neighbourhoods on still, clear nights and fades under a midday sun. Rain gives the whole bed a hiss and snow muffles it. The item replaces the single looping road recording, adds nothing to see, and gives Highway 8, Highway 401, noise walls and snow clearing one place to connect.

## References

No footage was timed for this spec, because the computer it was written on cannot play video. No recording was listened to either. For entries marked "search extract" only the passage shown by a search engine was read.

Benchmark game:

- [The Sound of Grand Theft Auto V](https://gdcvault.com/play/1020587/The-Sound-of-Grand-Theft), Alastair MacGregor, GDC 2014, with [slides](https://media.gdcvault.com/GDC2014/Presentations/MacGregor_Alastair_The_Sound_of.pdf) read as text. Slide 15 lists vehicle layers by distance, then "Highways" and "Distant one-shots". Take the three distances, a separate highway layer, and single distant events on top of the beds.

The real roads:

- [Conestoga Parkway](https://en.wikipedia.org/wiki/Conestoga_Parkway), Wikipedia, last edited 16 December 2026. The road is 20.7 km long with a 90 km/h limit throughout and four to eight lanes. Take the length, the limit and the order of the interchanges.
- [OpenStreetMap](https://www.openstreetmap.org/copyright), through Overpass, snapshot of 24 December 2026, 10:14:51 UTC. The box runs from latitude 43.36 to 43.55 and longitude −80.62 to −80.38. It holds 219 motorway ways and 2,803 primary and secondary ways. Conestoga Parkway ways total 46.0 km counted one way, with a mapped limit of 90 km/h. Only two noise barriers are mapped. Take the road lines.
- [Highway 85](https://asphaltplanet.ca/ON/highway_85.htm), asphaltplanet, search extract. Daily traffic in 2002 was at most 93,700, or 46,850 each way. It supports the 48,900 that `traffic-population-mix` infers.

How traffic makes noise:

- [CNOSSOS-EU road coefficients, 2020 table](https://github.com/Universite-Gustave-Eiffel/NoiseModelling), file `RoadCnossos_2020.json`, last changed 1 December 2026. It gives tyre and engine sound power for four vehicle classes in eight octave bands. Take all coefficients and the gain in engine sound near traffic lights, 5.5 dB for cars and 9 dB for heavy vehicles. The formulas are in the [2015 text](https://www.parlament.gv.at/dokument/XXV/EU/52347/imfname_10522800.pdf).
- [Traffic Noise Changes Due to Water on Porous and Dense Asphalt Surfaces](https://core.ac.uk/download/55614999.pdf), Freitas and others, search extract. Water adds about 4 dB(A), mostly at medium and high frequencies. Take 4 dB(A) and the frequency range.
- [Car noise test on snow-covered roads](https://www.jstage.jst.go.jp/article/seppyo1941/43/3/43_3_163/_article/-char/en), Shimoda, Ishibashi and Oshima, 30 September 1981, abstract. Sound outside the car was lower on packed snow over the whole frequency range. Take the direction.
- [Paper hosted by TUM](https://mediatum.ub.tum.de/doc/980015/980015.pdf), search extract. A snow cover on the ground lowers traffic sound by about 2 dB(A), by 4 dB at 1 kHz and by 7 dB at 4 kHz. Take the loss at high frequencies.

How far it carries:

- [Atmospheric Effects Associated With Highway Noise Propagation](https://rosap.ntl.bts.gov/view/dot/40318), Arizona Department of Transportation report FHWA-AZ-05-555, 1 October 2005, abstract. Night inversions raised levels by 5 to 8 dB beyond a quarter of a mile. Bending of the sound can begin at 200 to 300 m. Take 8 dB as the largest gain and 200 m as its start.
- [NCHRP report on weather and highway noise](https://www.nap.edu/read/25226/chapter/2), search extract. Traffic noise can change by more than 10 dB within an hour through weather alone. Take the size of the whole swing.

Recordings, with the licence shown on each Freesound page on 24 December 2026:

| Recording | Licence and length | Possible use |
| --- | --- | --- |
| [715692, TRP](https://freesound.org/people/TRP/sounds/715692/), Don Valley Parkway overpass, Toronto | CC0, 4:02.5 | Dry tyres. The game's present `road.mp3` comes from it. |
| [208502, monotraum](https://freesound.org/people/monotraum/sounds/208502/), distant highway | CC0, 1:25.1 | Roar |
| [573836, joedeshon](https://freesound.org/people/joedeshon/sounds/573836/), highway about a mile from a back yard | CC BY 4.0, 14:39.7 | Roar, first choice |
| [262276, VlatkoBlazek](https://freesound.org/people/VlatkoBlazek/sounds/262276/), light traffic on a wet road, 96 kHz | CC BY 4.0, 3:34.0 | Wet hiss, first choice |
| [66048, Bidone](https://freesound.org/people/Bidone/sounds/66048/), cars driving slowly on a wet snowy road | CC0, 1:33.7 | Snow, first choice |

[361546, "Bus, Air Brake, A"](https://freesound.org/people/InspectorJ/sounds/361546/) is made with a mouth and plastic bags, so do not use it. No suitable set of real bus or truck recordings was found.

## Player experience

Good:

- Beside University Avenue at 8:00 the bed swells as a group of cars comes from the lights and falls when the road is empty for a moment.
- At 3:00 on a clear, still night a player on Lester Street hears the Parkway as a low, wide roar from the north-east, although it is 1.95 km away.
- The same corner at midday gives only the nearer streets, although the Parkway then carries far more cars.
- When the light turns green, engines rise first and tyre noise follows.
- On a collector street such as Hickory Street the traffic is silent until a car turns in.
- Rain makes every road hiss at once, and the first cars after fresh snow are dull and soft.
- When a bus stops 100 m away, its brakes are heard from the point where it stopped.

Bad:

- The same loop plays at the same level at 8:00 and at 3:00.
- Traffic is heard on a road where no car has passed for a minute.
- A car is heard twice, once as itself and once in the bed.
- A bus hisses where there is no bus.
- The roar jumps in level when the player crosses the edge of a map page.

## Behaviour and numbers

All distances are in metres, speeds in km/h in the formulas, and levels in dB(A) re 20 µPa unless another unit is named. `smooth(a,b,x)` is 3t² − 2t³ with t = (x − a)/(b − a) kept between 0 and 1.

### What exists today

Installed and used here: `audio-system`, `sound-asset-pipeline`, `environment-state`, `game-clock`, `navigation`, `junction-control-and-signal-timing` and the cars of `src/traffic.ts`. `ambience-director`, `traffic-driver-ai` and `traffic-population-mix` have a spec but no code. This item cannot start before all three are installed, because the host stops on an unknown ID. It needs the director through its milestone 4, the first milestone of the driver item, and the population item through its milestone 5, which compiles the expressway sections. Statements about these three describe their specs.

### Two groups of sources

**Real vehicles, up to 400 m.** Read every vehicle within 400 m from `Traffic.cars`, moving or standing. The driver item keeps that list as a view, while its `near` returns no position or body. Parked vehicles are not in the list, and `src/cabins.ts` takes the car out when the player enters it. Each has the weight 1 − smooth(300, 400, d), so it is 1 at 300 m, 0.5 at 350 m and 0 at 400 m. World streaming loads at least 512 m on each side of the player, so 400 m is inside it once the pages have arrived.

**Road sections, beyond 300 m.** Arterials and expressways are cut into straight pieces of at most 100 m. A piece with simulated cars has the weight smooth(300, 400, d), which is the exact complement of the vehicle weight. A piece has them when its centre lies within 20 m of a line in `drives` of `public/assets/campus.json`. All other pieces have the weight 1 at any distance, because no car would be heard there. The 41 lanes of today end about 170 to 200 m outside the playable circle, so without this rule the outer parts of five arterials would be silent at the edge. In Kitchener no arterial has simulated cars yet. An arterial also fades out by 1 − smooth(1200, 1500, d), and an expressway by 1 − smooth(5000, 6000, d). These end distances are chosen.

Collectors and local streets are never added as sections. A car there is only heard when it exists.

For an endless straight road with 1,376 cars per hour at 44.6 km/h, a Node prototype compared all real vehicles with the split at 300 to 400 m. The two agreed within 0.1 dB with the road 13, 100, 250, 350 and 450 m away, averaged over 20 positions of the row of cars.

**No vehicle counted twice.** A vehicle that has its own nearby sound also gets the weight smooth(30.75, 41, d). Today `Stage.road` in `src/sound.ts` gives up to four cars their own sound within 41 m, and their level falls from full at 30.75 m to 0 at 41 m. `driver` in each entry of `sound.engine.cars` is the number of that car in `Traffic.cars`, or −1 when the entry is free. When `vehicle-audio` is installed it reports its own IDs through `voiced`, described under Interfaces.

### Sound of one vehicle

Sound power has a tyre part and an engine part in three bands:

| Band | Octaves joined |
| --- | --- |
| Low | 63, 125 and 250 Hz |
| Mid | 500 and 1,000 Hz |
| High | 2,000, 4,000 and 8,000 Hz |

For each octave, tyre level = A + B × log10(v/70) and engine level = A + B × (v − 70)/70, with the 2020 coefficients. Add the A-weighting for the octave (−26.2, −16.1, −8.6, −3.2, 0, 1.2, 1.0, −1.1 dB) and add the energies within the band. Compute the table once at start for each class and each whole km/h from 20 to 130.

- **Class by body.** The body that is drawn decides, so a truck trip that the population item shows as a car sounds like a car. All four bodies in today's traffic are light. Light vehicles, vans and pickups use class 1. Two-axle trucks and all buses use class 2. Trucks with three or more axles, and all `trucks` in a road section, use class 3. Motorcycles use class 4b.
- **Speed limits of the formula.** Keep v between 20 and 130 km/h. Below 20 km/h multiply tyre energy by (v/20)² and engine energy by 0.4 + 0.6 × v/20. Both are chosen so that a standing car makes no tyre sound but still idles.
- **Pulling away.** Add 5.5 dB (class 1 and 4b) or 9 dB (class 2 and 3) × clamp(a/1.5, 0, 1) to the engine part, where a is the change of `velocity` over the last 0.25 s in m/s². `Driver.acceleration` is the most that driver can do and not the present value. The 1.5 m/s² is chosen as a normal start from a light.
- **Braking.** While `braking` is set, the engine factor is 0.4 at every speed, chosen for an engine that no longer pulls. It replaces the low-speed factor and is not multiplied by it, because cars held at a red light also have `braking` set and must idle at 83.4 dB. Brakes themselves are one-shots.
- **Battery-electric vehicles.** Multiply engine energy by 0.1, chosen, when the catalogue marks the vehicle as electric.

Results at the source:

| Vehicle | Tyre low/mid/high, dB(A) | Engine low/mid/high, dB(A) | Total |
| --- | --- | --- | --- |
| Car standing | none | 74.9 / 77.7 / 81.2 | 83.4 |
| Car 20 km/h | 58.7 / 83.3 / 78.0 | 78.9 / 81.7 / 85.1 | 89.2 |
| Car 45 km/h | 72.5 / 94.4 / 91.2 | 81.0 / 84.5 / 88.0 | 97.1 |
| Car 90 km/h | 84.4 / 104.0 / 102.4 | 85.5 / 89.7 / 93.1 | 106.6 |
| Car 130 km/h and above | 90.7 / 109.1 / 108.4 | 89.7 / 94.2 / 97.7 | 112.1 |
| Bus standing | none | 84.9 / 93.5 / 91.3 | 95.9 |
| Bus 50 km/h | 82.7 / 99.0 / 91.8 | 91.1 / 100.2 / 98.1 | 104.5 |
| Large truck 50 km/h | 85.5 / 102.4 / 95.0 | 94.8 / 103.0 / 99.6 | 107.2 |
| Large truck 90 km/h | 93.5 / 110.0 / 104.6 | 97.1 / 105.8 / 102.5 | 112.8 |

A car at 18 km/h gives 88.7 dB at steady speed, 90.8 dB at 0.75 m/s² and 93.1 dB at 1.5 m/s² or more.

### Sound of a road section

`traffic-population-mix` returns `volume(section, epochMs)` in vehicles per hour: the total and the rates of light vehicles, trucks, motorcycles and convertibles. Convertibles are light vehicles and must not be added a second time. Sound energy per metre is Q/(1000 × v) times the energy of one vehicle, added over classes. Q is the hourly rate and v the mean speed from `observed(section)`. Without an observation, use 90 km/h on expressways and 0.9 × the limit on arterials, chosen because arterial traffic stops at lights.

Expected Parkway rates on Tuesday 6 October 2026, each way, worked out with the population spec's formula (day factor 1.073, month factor 1.04):

| Hour | Highway 85, light + trucks | Highways 7 and 8, light + trucks |
| --- | --- | --- |
| 3:00 | 63 + 29 | 76 + 35 |
| 8:00 | 3,626 + 88 | 4,352 + 106 |
| 22:00 | 1,019 + 29 | 1,223 + 35 |

The population spec has no count for the part signed Highway 7 between Highway 8 and Victoria Street. Use its Highway 7 and 8 row there. A closed section has rate 0 and makes no sound. A section with rate 0 or speed 0 is skipped, so the division cannot fail. A queue with observed speed below 10 km/h uses 10 km/h in the division, chosen to limit the number of vehicles per metre.

### Travel from the road to the ear

For each vehicle or piece at distance d, with d never below 7.5 m:

`E = weight × W / (2π d²) × 10^(gain/10)`, where W is sound energy at the source and gain in dB is the sum of these parts for each band:

| Part | Low | Mid | High |
| --- | --- | --- | --- |
| Air, per km | −1.0 | −2.8 | −9.7 |
| Houses, × smooth(60, 400, d) | −4 | −8 | −10 |
| Snow on the ground, × min(1, depth/0.05 m) × smooth(50, 200, d) | 0 | −2 | −6 |
| Weather, M′ = M × smooth(200, 800, d) | same in all bands | | |

The air values were calculated with the ISO 9613-1 formula at 10 °C and 70% humidity. The house values are chosen, with 10 dB as the most that rows of buildings may remove. The snow values are chosen from the TUM figures.

**Weather, M in dB.** Read sun altitude in degrees, cloud from 0 to 1 and the wind vector from `environment-state`:

- N = 1 − smooth(−4, 6, altitude) is night.
- S = 1 − smooth(2, 5, wind speed in m/s) is still air.
- P = smooth(10, 40, altitude) is sun-heated ground.
- C = 1 − 0.7 × cloud is open sky.
- U is the wind speed from the source toward the listener in m/s, negative when it blows the other way. The environment vector points where the air goes.
- V = 3 × min(1, U/5) for U above 0 and 6 × max(−1, U/5) otherwise.

`M = clamp(8·N·S·C − 6·P·C + V, −9, 8)`

The 8 dB comes from the Arizona report. All other constants are chosen, for a swing of 14 dB between a sunny day and a still night.

| Case | M |
| --- | --- |
| Clear night, no wind | 8 |
| Clear dusk with the sun at 1°, no wind | 4 |
| Overcast night, no wind | 2.4 |
| Clear night, 3.5 m/s across the path | 4 |
| Clear night, 5 m/s toward the listener | 3 |
| Clear night, 5 m/s away from the listener | −6 |
| Clear day, sun at 25°, no wind | −3 |
| Clear day, sun at 45°, no wind | −6 |
| The same day, 5 m/s away from the listener | −9, limited |

The game's default wind is 2.5 m/s from 257°. It leaves 7.4 of the 8 dB on a clear night, less the loss for blowing away from Lester Street toward the highway.

**Noise walls.** `noise-walls` supplies wall lines with a height above the road. When the plan line from a piece to the ear crosses a wall and the wall top is above the sight line (source 0.5 m, ear at its real height), find the extra path δ over the top. The wall loss is min(20, 10 × log10(3 + 20 × 2δ/λ)) dB, with λ = 340/f for f = 250, 800 and 2,500 Hz. Multiply it by 1 − 0.5 × max(0, M′)/8, because downward bending carries sound over a wall. Use the larger of the wall loss and the house loss, not their sum. The halving and the maximum are chosen. Ground heights exist only for pages near the player, so take the listener's ground height as the road surface. A 4 m wall 20 m from the road and a listener 500 m away give δ = 0.309 m and losses of 10.8, 15.1 and 19.7 dB. No walls ship with this item.

### Wet and snowy tyres

Weather changes only the tyre part. Read wetness and snow depth on the road surface from `environment-state.at`, with one road point for all vehicles in a 64 m square. The director's spec measured 0.27 ms for one read on new ground, so read at most one square in each evaluation, new and then oldest first. Until a square is read, or while its page is not loaded, use `wetness` and `snowDepth` of the director's context. Do not use `current().wetness`, which is 0 as soon as the rain stops.

- s = min(1, snow depth on the road/0.03 m), w = wetness × (1 − s), and dry = 1 − s − w.
- Wet tyre energy gains 0, 2 and 8 dB in the low, mid and high band.
- Tyre energy on snow gains 0, −3 and −6 dB. These are chosen, because the Japanese abstract gives no number.
- Energy is split between dry, wet and snow by these three shares.

A car at 45 km/h and 100 m gives 48.2 dB dry, 52.2 dB on a wet road and 44.8 dB with 5 cm of snow on road and ground. The wet gain of 4.0 dB matches the Freitas figure.

For road sections beyond the vehicles, plows keep the surface bare. Their snow share is 0 when no snow is falling and 0.5 × min(1, depth/0.03) while it falls, chosen. Snow is falling when the context's `precipitation` is snow. Their wetness is the context's `wetness`, read at the road nearest to the player. When `snow-clearing` is installed, its state for a section replaces this rule. The ground loss from snow stays in either case.

### From level to bed gain

Add E over all sources and bands to get the total T and the level L = 10 × log10(T). Then:

`g = 0 when L < 22, otherwise min(0.244, 0.174 × 10^(0.6 × (L − 69.5)/20))`

- 0.174 is the present road gain beside an arterial, and 0.244 is the largest road gain in `ambience-director`.
- 69.5 dB is the modelled level 13 m from University Avenue at 8:00 with 1,376 vehicles per hour, before nearby cars are taken out.
- 0.6 is chosen. Real streets span about 50 dB, and laptop speakers cannot play that range.
- 22 dB is chosen as the level where traffic is lost in a quiet bedroom.

| L | 21.9 | 22 | 30 | 40 | 50 | 60 | 69.5 | 74.4 and above |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| g | 0 | 0.0065 | 0.0114 | 0.0227 | 0.0452 | 0.0903 | 0.1740 | 0.2440 |

**Five layers.** Real vehicles feed `wash` (dry tyres), `engine`, `wet` and `snow`. All road sections feed `roar`, including their wet share. Each layer plays at g × √(layer energy/T), so the powers of the layers always add up to g².

**Filter.** Each layer is low-passed at 8000/(1 + D/300) Hz, kept between 500 and 12,000 Hz. D is the energy-weighted distance of that layer. It gives 6,000 Hz at 100 m, 1,846 Hz at 1,000 m and 1,043 Hz at 2,000 m.

**Direction.** For each layer add the unit vectors toward its sources, weighted by energy, and divide by its energy. The result has length 1 for a single car and is shorter for a road that surrounds the player. Pan is 0.56 × its part along the listener's right, (cos yaw, −sin yaw) in east and south, which is the scale and convention in `src/sound.ts` today. Smooth pan with a time constant of 0.266 s and the filter with 0.5 s. The second is chosen.

### Expected levels at real places

These come from a Node prototype of the formulas on the snapshots, with every arterial at the population spec's median of 16,241 vehicles a day and no real vehicles. They are calculations, not measurements, and the arterial column will change with real counts.

| Place and time, 6 October 2026 | Weather | Parkway alone | Arterials alone | Both | g |
| --- | --- | --- | --- | --- | --- |
| 308 Lester Street, 3:00 | clear, still | 37.6 | 34.9 | 39.5 | 0.0218 |
| 308 Lester Street, 3:00 | overcast, still | | | 34.4 | 0.0154 |
| 308 Lester Street, 22:00 | clear, still | 44.5 | 47.0 | 48.9 | 0.0420 |
| 308 Lester Street, 8:00 | sun at 40° | 35.9 | 43.5 | 44.2 | 0.0303 |
| Arts Quad, 3:00 | clear, still | 33.5 | 35.6 | 37.7 | 0.0193 |
| University and Westmount, 3:00 | clear, still | 31.4 | 35.2 | 36.7 | 0.0181 |
| Kitchener City Hall (4006, 2044), 3:00 | clear, still | 41.2 | 44.8 | 46.3 | 0.0351 |
| Victoria Park, Kitchener (3682, 2611), 3:00 | clear, still | 40.0 | 37.5 | 42.0 | 0.0259 |

The sun at 40° at 8:00 is a test input, not the real October sun.

### When values are worked out

- Real vehicles: when the director first calls `live` with a new context, every 0.25 s. All five layers then use the same result.
- Road sections: every 1 s, after 8 m of movement, or when a rate, screen or weather input changes. Work through at most 150 pieces per frame and publish the sum only when all are done.
- Rates: every 10 s from the game clock.
- The director smooths levels with its own 1.2 s constant. It stops 0.001 from the target, which is 1.2 dB at the smallest roar, so layered beds use 0.0001.

### Distant events

Beds cannot give a single bus stopping. Four emitters use the director's `trigger`, only for a vehicle that exists and only at its position. Their `points` list the vehicles with an event due, and the point ID is the vehicle ID:

| Event | Cause | Gain |
| --- | --- | --- |
| `bus-release`, brake air | A bus or a truck with three or more axles drops below 0.3 m/s after being above 3 m/s in the last 10 s | 0.5 |
| `bus-pull`, bus pulls away | A bus passes 1 m/s with at least 0.5 m/s² after standing for at least 1 s | 0.5 |
| `truck-pull`, truck pulls away | The same for a truck of class 2 or 3 | 0.5 |
| `brake-squeal` | A vehicle slows by at least 3.0 m/s², and its ID gives hash mod 8 = 0 | 0.35 |

The thresholds, gains and the one vehicle in eight are chosen. A vehicle with bad brakes keeps them, because the choice uses its ID.

Use r = 8 m and R = 250 m. The audio system then gives r/d × clamp(4 × (1 − d/R), 0, 1). At 100 m that is 0.08, times 0.5 is 0.04. At 200 m it is 0.04 × 0.8 × 0.5 = 0.016, and at 250 m it is 0. This holds with a clear path. The audio system divides by 4 for each unit of obstruction, so a bus behind a building is much quieter.

An event needs d from 41 to 250 m when `vehicle-audio` is installed, because closer sounds are its own. Without it the lower limit is 8 m. One vehicle may trigger the same event once in 6 s, and at most two of these events sound together, which this item enforces because the director allows six. Causes are looked for every 0.25 s and the director starts one event per evaluation, so an event comes up to 0.25 s after its cause. A second waits for the next evaluation, and one more than 0.5 s late is dropped. No bus or truck body runs in the open traffic today, only the player's shift bus. Until `grt-bus-fleet` and a truck body arrive, only the squeal can occur, and that is correct. All four are silent until recordings are reviewed.

### Recordings

| Layer | Content | Form |
| --- | --- | --- |
| `wash` | Steady dry tyres at 40 to 60 km/h, no horns or voices | mono, 24 to 60 s loop |
| `engine` | Idling and pulling away, several vehicles, no single clear engine | mono, 24 to 60 s loop |
| `wet` | Tyres on wet asphalt without falling rain | mono, 24 to 60 s loop |
| `snow` | Slow cars on snow | mono, 24 to 60 s loop |
| `roar` | Expressway from at least 1 km, no birds or insects | stereo, 45 to 60 s loop |
| Four event sets | 4 to 8 different takes each | mono, at most 4 s each |

Beds are −21 LUFS ±1 and at most −2 dBTP, vehicle events −23 LUFS, as `sound-asset-pipeline` requires. Project recordings on local streets are best. The engine layer and the four event sets need them.

**Working without reviewed recordings.** The rights list is still pending, so the pipeline refuses every new recording today. All five layers must work now from the core `road.mp3`, whose decoded buffer the director will read from `Stage`. Each layer starts at a different point in the 29 s file, 0, 5.8, 11.6, 17.4 and 23.2 s, and passes a band filter:

| Layer | Band of the core recording |
| --- | --- |
| `wash` | 150 Hz to the distance limit |
| `engine` | 60 to 400 Hz |
| `wet` | 2,000 to 12,000 Hz |
| `snow` | 80 to 700 Hz |
| `roar` | 60 Hz to the distance limit |

The upper end is always the lower of the band limit and the distance limit. If the distance limit falls below the band start, set it to the band start × 1.5. A build tool measures each filtered layer and stores a trim that returns it to −21 LUFS, limited to 4 times. 0.244 × 4 = 0.976 stays below the gain limit of 1. Each layer registers a core bed and, once its asset is reviewed, a second bed of higher priority, so the change uses the director's 3 s crossfade.

### Cost limits

All limits are chosen and must be measured on Ralph:

- Real vehicle pass: at most 0.3 ms at the 95th percentile with 150 vehicles within 400 m, without the surface read, which may add 0.4 ms. In Node the present traffic had at most 58 cars within 400 m on a Tuesday at 10:00. The director's limit of 0.5 ms for an evaluation does not include this pass.
- Section pass: at most 0.5 ms in any frame and 2 ms for the whole pass.
- Voices: at most 5 beds, which is 4 more than the one road bed they replace, and 2 events. The director's settled total becomes 14 beds and its total becomes at most 26 voices out of 48.
- Decoded audio: at most two 4 s chunks for each layer. Four mono layers use 4 × 2 × 768,000 bytes and the stereo roar 2 × 1,536,000, so 9,216,000 of the pipeline's 32,000,000 bytes.
- Road file: at most 400,000 bytes.

## States and edge cases

- **Pause, mute and hidden page:** the director stops the beds and event times do not run on. After a pause, no missed event plays.
- **Clock jump or fast travel:** recompute sections and vehicles before the first new target and use the director's 0.3 s fade. Forget the speed history of every vehicle, so a car that was moved does not trigger an event.
- **Vehicle appears or disappears:** its share changes and the 1.2 s smoothing covers it. A disappearing vehicle triggers nothing.
- **Traffic frozen in an unloaded page:** such cars are not in `Traffic.cars`, so no frozen car is heard.
- **Empty road at night:** the four vehicle layers have target 0. The roar may remain, and silence below 22 dB is valid.
- **Indoors:** the director applies its indoor factor X to the `road` slot. This item does not apply it again. At X = 0.088 a roar of 0.0219 becomes 0.0019, and an open door raises it.
- **Player in a vehicle:** the player's own vehicle is left out. Other traffic stays. `vehicle-interior-perspective` later dampens the ambience bus.
- **Tunnel or underpass:** no special rule here. A tunnel item can add a screen.
- **Rain starts:** the wet share follows surface wetness and not the rainfall, so hiss builds up as the road gets wet and remains after the rain stops.
- **Rain on snow:** s wins over wetness, so 3 cm of slush sounds like snow until it is cleared or melts.
- **Snow plowed from a street:** the bed changes from snow to wet while the ground loss stays.
- **Road closed or in a jam:** the closed section is silent, and stopped real cars idle.
- **Invalid input:** a vehicle or piece with a value that is not finite is skipped and named once in `audit()`. If the sum itself is not finite, keep the last good targets.
- **A service missing at start:** the host does not start the game at all, so there is nothing to fall back to here. For the same reason `setup` must never throw. Do not wait for the road file in it, and catch every failed read or lease.
- **A required item fails while running:** the host releases this item with it. The director's built-in road bed returns, unless the director itself failed. `Stage.layers` then plays its old beds again.
- **A read throws while its service still runs:** catch it in this item and keep the last good list for 2 s, chosen. Then make all five layers not ready, so the built-in road bed returns. Try again every 5 s. Never let an error leave `update` or `live`.
- **No count for a section, or `status` is `degraded`:** use the population spec's hourly shares and its median by class, copied into the road file by the build tool. Mark the source `fallback` in `audit()`.
- **Road file fails to load:** play without the roar, try once more after 30 s of active play, and record the refusal.
- **Recording refused or late:** the core recording continues. A recording that arrives after teardown or after a newer audio restart is released without starting.
- **Audio restart:** `sound.engine` is new. Register the layers again and read the core buffer again. No level is saved.
- **Restart of the game:** nothing is saved.
- **Item removed while running:** its return functions remove its beds, emitters, screens and corridors. The built-in road bed fades in over 3 s.

## Interfaces

Code lives in `src/things/ambience-roads-and-highways/`, tools and checks in `tools/things/ambience-roads-and-highways/`, and the road file and recordings in `public/assets/things/ambience-roads-and-highways/`.

The Thing has ID `ambience-roads-and-highways` and requires `ambience-director`, `sound-asset-pipeline`, `traffic-driver-ai`, `traffic-population-mix`, `navigation`, `environment-state`, `game-clock` and `audio-system`. The host's context has no traffic field. Get it with `navigationTraffic.get(ctx.people)` from `src/things/navigation/thing.ts`, and use `String(driver.id)` as the vehicle ID. Do not list later items such as `noise-walls`, which are not installed.

```ts
type Kind='light'|'medium'|'heavy'|'motorcycle'
type Vehicle={id:string,kind:Kind,bus?:boolean,electric?:boolean,x:number,z:number,
  speed:number,accel:number,braking:boolean}            // m, m/s, m/s²
type Section={id:string,class:'arterial'|'expressway',points:[number,number][],speedKmh:number,
  simulated?:boolean}                                   // real cars drive here, so fade below 400 m
type Layer='wash'|'engine'|'wet'|'snow'|'roar'
type Level={total:number,bands:[number,number,number],gain:number,distance:number,
  direction:[number,number],layers:Record<Layer,number>,sources:Record<string,number>}
interface RoadAmbience{
  level(x:number,z:number,instant?:number):Level
  registerCorridor(owner:string,c:{sections:Section[],
    rates?:(id:string,instant:number)=>Partial<Record<Kind,number>>,
    trimDb?:(id:string)=>[number,number,number]}):()=>void
  addScreen(owner:string,s:{id:string,line:[number,number][],top:number}):()=>void
  voiced(owner:string,read:()=>readonly string[]):()=>void
  surface(owner:string,read:(sectionId:string)=>{wetness:number,snowDepth:number}|undefined):()=>void
  audit():{sections:number,vehicles:number,sources:object[],refused:{id:string,reason:string}[],events:object[]}
}
```

- `level` can be called for any point in either city, also outside the loaded map. There it counts sections only. `sources` gives the level in dB(A) for each named road, so a check can separate the Parkway from the arterials.
- `top` is metres above the road surface. `trimDb` changes the tyre part of a section by band, for example for concrete.
- Registering the same ID twice, an unknown class, an empty line or a value that is not finite throws and changes nothing. A rate for an unknown kind is skipped and named in `audit()`. Every returned function may be called twice.
- For each section, the last registered `rates` wins over `volume`. When its owner leaves, `volume` counts again.

### Change to `ambience-director`

The director chooses one bed for each slot, and pack beds have no pan or filter of their own. Milestone 1 adds five optional fields to its `Bed` type, unless it already has them:

- `layer?:string`. The choice of the winning bed runs once for each pair of slot and layer. A bed without a layer uses the layer `main`. While at least one ready bed with a layer wins in the `road` slot, the built-in road bed of that slot does not play.
- `pan?:(c)=>number`, from −1 to 1. The context has no view direction, so this item takes the right axis from `sound.service.pose.right`.
- `band?:(c)=>[number,number]`, the high-pass and low-pass frequency in Hz, each a second-order filter.
- `core?:'road'`, which plays the decoded core recording instead of an asset, so `assetId` and `revision` become optional with it.
- `offset?:number`, the start in the core recording in seconds.

Beds without these fields must behave exactly as before. The director still applies X, its smoothing, its crossfade and its limits. It must not apply its road factors for class, distance, hour, weekday, wetness or snow to these beds, because the traffic already contains them. The exception is its wet and snow factors, which stay on these beds in milestones 1 and 2, with 0.244 as the limit. Otherwise rain would change nothing until milestone 3 brings the `wet` and `snow` layers and removes them. `gain` is 1 and `live` returns the layer gain times its trim. Its limits of ten settled beds, 16 in fades and 22 voices become 14, 20 and 26. Its check 21 needs that new number.

All five beds carry the condition `test:()=>ready`. The director lets a bed with a condition win over its built-in bed.

### Existing callers and their owners

| Existing code | What happens |
| --- | --- |
| `Stage.layers` road layer, `Acoustics.streets` and `sound.field` in `src/sound.ts` | Unchanged. They are the fallback when the director stops, and tests read them. |
| The director's built-in road bed | Stays as fallback when this item is not ready. |
| `Stage.road` and `sound.engine.cars` | Unchanged and only read, for the IDs of cars with their own sound. |
| `Traffic.cars` | Only read. It is the source of all real vehicles. |
| `tests/sound.test.mjs`, `tests/play.mjs`, `tests/audio-system.test.mjs`, `tests/audio-mix-and-priorities.test.mjs`, `tests/sound-asset-pipeline.test.mjs`, `tests/environment-state.test.mjs` | Must pass unchanged. |
| The director's own checks of the built-in road bed | Run them with this item removed, and again with it installed for all other slots. |

### What this item uses

| Item | Use | If it offers less than this spec needs |
| --- | --- | --- |
| `traffic-driver-ai` | The view `Traffic.cars` with `id`, `x`, `z`, `velocity`, `body` and `braking` | The same fields exist in today's `Driver`. |
| `traffic-population-mix` | `volume`, `observed` | Hourly shares and class medians in the road file |
| `ambience-director` | `register`, `trigger`, context every 0.25 s | Milestone 1 adds the five fields |
| `sound-asset-pipeline` | `prepare`, `programme`, sets, all through the director | Core recording |
| `environment-state` | Sun, cloud, wind, wetness, snow depth | It is installed and has all of them |

### Hooks for later items

| Item | Hook |
| --- | --- |
| `ambience-freeway-corridors`, the one direct dependant | `registerCorridor` for Highway 8 and Highway 401 with their lanes, `trimDb` for pavement, `level` for its 3:00 hum, and its own beds and emitters in the director for engine braking and expansion joints |
| `noise-walls` | `addScreen` with line and height |
| `freeway-traffic-volumes` | Its rows arrive through `replaceSections` of `traffic-population-mix` |
| `road-network-geometry`, `conestoga-parkway` | Their lines replace the road file through `registerCorridor` with the same section IDs |
| `vehicle-audio` | `voiced` returns the vehicles that have their own sound |
| `grt-bus-fleet` | Its buses join `Traffic.cars`, or it adds a reader that returns `Vehicle` rows with `bus:true` |
| `snow-clearing` | `surface` returns wetness and snow depth by section |
| `weather-audio` | Falling rain and thunder are its beds. This item owns only tyres |
| `night-soundscape` | Reads `level` to leave room for the roar |
| `event-traffic-surges` | Its changes arrive through `volume` and real vehicles |

**Who decides.** Other items own the vehicles, the counts, the weather and whether a bed may play. This item only turns those facts into levels. Within 41 m `vehicle-audio` decides, beyond it this item does. If a corridor owner and the road file name the same section, the corridor owner wins.

### Road file

`tools/things/ambience-roads-and-highways/roads.mjs` builds `roads.json` from a saved Overpass answer and never at run time. It keeps motorways whose number contains 7 or 85, and all primary and secondary roads, in the box named under References. It converts them with the map's own projection, x = (longitude + 80.542) × 80,920 and z = (43.47 − latitude) × 111,110, removes points that lie within 5 m of a straight line, joins each piece to a section of the population table, marks the pieces with simulated cars, and records the snapshot time and the OpenStreetMap credit. Run it again whenever `drives` changes. The two directions of a divided road stay separate and each has half of an arterial's volume. The tool fails when a primary or secondary road has no section and no class median.

## Coverage

- **Expressway:** all of the Conestoga Parkway through Kitchener and Waterloo, with Highways 7 and 8 west to Trussler Road and beyond to the edge of the box, Highway 7 to Victoria Street, and Highway 85 to its north end. Highway 8 and Highway 401 come from `ambience-freeway-corridors`.
- **Arterials:** every primary and secondary road in the box. Fischer-Hallman Road and Homer Watson Boulevard alone have 17.7 and 19.3 km of mapped ways.
- **Collectors and local streets:** all of them through real vehicles.
- **Vehicles:** light, medium, heavy, motorcycle, bus and electric, standing, steady, pulling away and braking.
- **Time and weather:** all hours and days through the counts. Dry, wet, snow on the road, snow on the ground, falling snow, wind from any side, cloud and sun height.
- **Playable today:** a circle of about 1,300 m around campus. The nearest point inside the boundary to the Parkway, near (440, −1210), is 1,441 m from it, and the farthest is about 4,050 m away.
- **Kitchener:** no Kitchener map page exists yet. `level(x,z)` works there now, and the beds play when a page becomes playable, without a change here.
- **Final audit:** evaluate `level` on a 250 m grid over the whole box at 3:00, 8:00, 17:00 and 22:00. Report the loudest road for each point, any value that is not finite, and all named arterials with no contribution anywhere. The last two lists must be empty.

## Art direction

This item has nothing to see. It adds 0 meshes, 0 triangles, 0 draw calls and 0 textures, and no text, icon or meter. The beds make no captions.

By ear, the bed should be plain and wide. No horn, voice, bird or single engine may repeat with the loop.

## Milestones

```json
[
  {"title":"Simulated vehicles near the player shape the road bed","goal":"Add layer, pan, band and core fields to the director, compute tyre and engine sound from every vehicle within 400 m, avoid double counting near cars, play it from the core recording, and give the road back to the built-in bed on any failure."},
  {"title":"Parkway and arterials carry across neighbourhoods on still nights","goal":"Build the road file, turn hourly volumes into a distant roar with distance, houses, wind, cloud and night inversion, and join it to the real vehicles without a seam."},
  {"title":"Rain and snow change the tyre sound of the whole bed","goal":"Split tyre energy into dry, wet and snow layers from the real road surface, and apply snow on the ground and plowed main roads to distant traffic."},
  {"title":"Buses, trucks and brakes at the lights are heard from afar","goal":"Trigger single air brake, pull-away and squeal events from real vehicles at their own positions, with limits, ownership by distance and no event without a cause."},
  {"title":"Both cities, dependant hooks, recordings and budget","goal":"Audit all roads of Waterloo and Kitchener, prove corridor, screen, surface and voiced hooks, switch to reviewed recordings safely, and hold cost limits in a long moving test."}
]
```

## Acceptance checks

Supply `node tools/things/ambience-roads-and-highways/check.mjs --through N --out DIR` for Ralph. Use Chrome with Metal at 960 × 540, ratio 1, muted device output and fresh storage. Pure formula checks also run in Node through `node --test` without a browser.

Neither the tool nor the control below exists today. Milestone 1 delivers that tool and a loopback-only `walk.roadAmbienceQA` with:

- `vehicles(list)`, which replaces the live vehicles. Positions are east and south offsets in metres from the player.
- `fail('vehicles'|'item'|null)`, which makes every vehicle read throw, removes this item's beds and hooks as its teardown does, or ends both. The host has no way to stop one Thing.
- `voiced(ids)`, which replaces the IDs from `sound.engine.cars`, `advance(seconds)` in steps of 1/60 s, `levels()` with targets before trim, `audit()` and `bench()`.
- `air({altitude,cloud,wind})`, which replaces sun altitude in degrees, cloud, and the wind vector in m/s east and south.

Milestone 2 adds `sections(list)`, which replaces all road sections and their rates, with offsets from the player at the moment of the call and no simulated cars unless a row says so, and `clear()` to restore the real ones. Until then no sections exist. Milestone 3 adds `road({wetness,snowDepth,snowing})`. Milestone 4 adds `drive(id, track)`, which moves a supplied vehicle along timed positions, and `nearOwner(true)`, which acts as if `vehicle-audio` were installed. Milestone 5 uses the public hooks and adds `asset(layer, id)`, which gives the second bed of a layer a test asset and with null takes it away.

Common setup, unless a check says otherwise: harness `seed:12345`, `sky:'Clear'`, `when:'2026-10-06T10:00:00-04:00'`. Wait for `body.ready`, a hidden loading screen and a running audio engine, then call `walk.audioQA.fixture(true)`, which freezes the traffic, and `voiced([])`, because the frozen cars may still hold entries in `sound.engine.cars`. Checks 7, 12 and 19 need live traffic and call `fixture(false)`. Minutes in these checks are simulated time, which the harness advances. "Neutral air" is altitude 8°, cloud 0, wind 0, so N = 0, P = 0 and M = 0. "Still night" is altitude −30°, cloud 0, wind 0, so M = 8. Road dry and no snow. Use `sections([])` from milestone 2 on when a check supplies only vehicles. After any input change, `advance(10)` lets a 1.2 s smoothing settle to exp(−10/1.2) = 0.0002 of the step. Levels agree within 0.1 dB, gain targets within 0.0005, pans within 0.005 and frequencies within 1%.

Poses give east and south in metres, then yaw and downward pitch in radians. Wide cameras use a 56° vertical field of view:

| Name | Normal player pose | Wide camera |
| --- | --- | --- |
| U, University and Westmount | (12.9, 675.3), −0.395, 0.2 | Eye (12.9, 10.2165, 687.3), yaw 0, pitch 0.695 |
| L, 308 Lester Street | (461.62, −688.55), −0.32, 0.17 | Eye (461.62, 21.429, −676.55), yaw 0, pitch 0.695 |
| P, Dana Porter Library level 2 | (−22.71, 39.35), 1.54, 0.14 | not used |

The wide camera must leave the player and the ear in place. All gains must equal the normal view.

1. **Milestone 1, one vehicle.** In Node, compute the source table. Expect 83.4, 89.2, 97.1 and 106.6 dB for a car at 0, 20, 45 and 90 km/h, 112.1 dB at 130 and at 200 km/h, 95.9 and 104.5 dB for a bus at 0 and 50 km/h, and 107.2 and 112.8 dB for a large truck at 50 and 90 km/h. At 18 km/h with 0, 0.75, 1.5 and 3 m/s², a car gives 88.7, 90.8, 93.1 and 93.1 dB.
2. **Milestone 1, normal view at U.** Neutral air. Supply one car at offset (100, 0) with 12.4 m/s. Expect L = 48.15 dB, g = 0.174 × 10^(0.6 × (48.15 − 69.5)/20) = 0.0398, `wash` 0.0356, `engine` 0.0178, filter 8000/(1 + 100/300) = 6,000 Hz and pan 0.56 × cos(−0.395) = 0.517. Turn the player by π without moving. Pan becomes −0.517 and no gain changes. Play for 10 s and save the normal frame.
3. **Milestone 1, wide view at U.** Supply 24 cars at 12.4 m/s with east offsets −368, −336 and so on to 368, and south offsets −14 and −10 in turn. Take the normal frame and then the wide camera. In both expect L = 66.92 dB, g = 0.1456, `wash` 0.1298, `engine` 0.0658 and pan 0.56 × (−0.111 × 0.923 − 0.504 × 0.385) = −0.166.
4. **Milestone 1, no double counting.** Neutral air at U, one car east with its ID in `voiced`. At 20 and 30.75 m the four layers are 0. At 35.9 m expect g = 0.0627, and at 41 m 0.0710. Without `voiced`, 20 m gives 0.1101. Then use the 24 cars of check 3 and mark the two within 41 m. Expect L = 60.10 dB and g = 0.0909.
5. **Milestone 1, edge of the circle.** Neutral air at U, one car east. At 300, 350 and 401 m expect g = 0.0126, 0.0084 and 0. At 390 m, L = 11.6 dB is below 22 and g is 0. Move the car from 300 to 420 m in 10 s. No step of the smoothed gain between two frames is above 0.0005. Supply an empty list and advance 10 s. All four layers are exactly 0 and hold no voice.
6. **Milestone 1, at the light.** Neutral air at U, six cars at 50, 58, 66, 74, 82 and 90 m east. Expect these values of g: standing 0.0353 with `wash` 0, moving at 5 m/s with 1.5 m/s² 0.0691 with `engine` 0.0651, at 9 m/s with 1.5 m/s² 0.0846, steady at 12.4 m/s 0.0905, and braking at 8 m/s 0.0590. At 5 and at 9 m/s in the start, `engine` is louder than `wash`. At a steady 12.4 m/s, `wash` is louder.
7. **Milestone 1, live traffic and fallback.** At U call `fixture(false)`, clear all supplied values, set 8:30 on the same date and run for 120 s. Record L and the list of vehicles every 0.25 s. Recompute L in Node from the recorded lists. Every pair agrees within 0.2 dB. Then call `fail('vehicles')`. The targets keep their last values for 2 s, then the built-in road bed returns with a 3 s fade and its gain equals the director's formula. Call `fail(null)`, and the layers are back within 5 s plus the fade. Repeat with `fail('item')`. No error reaches the host, and every other Thing keeps running. `npm test` passes, and the tests named under Existing callers are unchanged.
8. **Milestone 2, weather of the path.** In Node, compute all nine cases of the M table. Expect 8, 4, 2.4, 4, 3, −6, −3, −6 and −9 dB.
9. **Milestone 2, normal and wide view at L with a test highway.** Supply one expressway in 80 pieces of 100 m, from east offset −4,000 to 4,000, at south offset −2,000. It carries 126 light vehicles and 58 trucks per hour in total at 90 km/h, twice the 3:00 rates of Highway 85. Use the still night at `when:'2026-10-06T03:00:00-04:00'`, no vehicles. Expect L = 37.67 dB, `roar` 0.0193, filter 8000/(1 + 2422/300) = 882 Hz and pan 0.56 × (−0.856 × 0.3146) = −0.151. Neutral air gives 29.67 dB and 0.0111. Sun at 45° gives 23.67 dB and 0.0073. The first and last differ by exactly 14 dB. A cloud of 1 at night gives 32.07 dB, which is 5.6 dB less. The wide camera leaves all values as they are.
10. **Milestone 2, wind and distance.** With the same highway at night, wind [0, 5] blows south toward the player and gives 32.26 dB. Wind [0, −5] gives 24.63 dB. Without wind, move the highway to 500, 1,000, 3,000 and 5,000 m north. Expect 47.60, 44.13, 32.89 and 23.66 dB, and gains 0.0383, 0.0302, 0.0139 and 0.0073. In neutral air at 5,000 m the level is 15.66 dB and the gain is 0. Set both rates to 0. The roar is exactly 0 and nothing is infinite.
11. **Milestone 2, real Parkway at L.** Call `clear()`, supply no vehicles, and use the still night at 3:00. The rates are within 1 of 63 light and 29 trucks on each side of Highway 85. In `sources`, the Parkway gives 37.6 dB within 1 dB, and its direction points between north and east. At 22:00 it gives 44.5 dB within 1 dB. In daylight, with altitude 40° at 8:00, it gives 35.9 dB within 1 dB and the arterials together are louder than the Parkway. At 3:00 the whole roar is between 0.0192 and 0.0300, against 0.0187 for the July air bed. Save the numbers of each road. The arterial value depends on real counts and has no fixed target.
12. **Milestone 2, seam and page edge.** In Node, put 1,376 cars per hour at 44.6 km/h, which is one every 32.41 m, on a straight road at 13, 100, 250, 350 and 450 m from the listener. Average the energy over 20 equal shifts of the row by 1/20 of that gap. The level with all cars real to 1,500 m and the level with the split at 300 to 400 m agree within 0.1 dB. Expect 67.36, 56.02, 46.00, 42.31 and 40.49 dB with all cars real. Then walk at L across the nearest 256 m page border with live traffic. The target of the roar changes by less than 0.3 dB between two evaluations.
13. **Milestone 2, clock jump.** At L, still night fixed, jump from 22:00 to 3:00 with `walk.clockQA.pin(instant, 'Clear')` and the real roads. New targets are present at the first evaluation, the 0.3 s fade runs once, and no event plays. Load the page again with the request for `roads.json` blocked. The game starts, vehicle layers work, one new request follows after 30 s, and `audit()` names the failure.
14. **Milestone 3, normal and wide view at U, wet and snow.** Neutral air and the 24 cars of check 3. Wetness 0, 0.5 and 1 gives L of 66.92, 69.50 and 71.10 dB. At wetness 1, `wash` is 0, `wet` is 0.1866 and `engine` 0.0543. Snow depth 0.05 m on road and ground with wetness 0 gives 64.20 dB, `snow` 0.0954 and `wet` 0. Wetness 1 with the same snow gives the same values, because s = 1 leaves no wet share. Take both cameras in each state.
15. **Milestone 3, edge cases.** One car at 100 m east gives 48.15 dB dry, 52.19 dB wet and 44.75 dB with 0.05 m of snow. For snow of 0, 0.015, 0.03 and 0.1 m, the snow share is 0, 0.5, 1 and 1. Change wetness from 0 to 1 in one step. The smoothed gains of `wash` and `wet` move without a jump above 0.005 between two frames at 60 frames per second.
16. **Milestone 3, distant roads in winter.** Use L, the test highway of check 9 and the still night. Dry gives 37.67 dB and wet 39.06 dB. Wet with 0.05 m of snow on the ground and no snowfall gives 37.42 dB. The same while snow falls gives 36.34 dB. The four `wash`, `engine`, `wet` and `snow` layers stay 0, because no vehicle is supplied.
17. **Milestone 4, a bus stops, normal and wide view at U.** Supply a bus at 12.4 m/s that slows at 1.2 m/s² and stops 100 m east of the player, waits 10 s and starts with 1.0 m/s². Expect one `bus-release` within 0.25 s after speed falls below 0.3 m/s and one `bus-pull` within 0.25 s after it passes 1 m/s. Both are at the position of the bus. The point gain is 8/100 × 1 × 0.5 = 0.04. At 200 m it is 8/200 × 0.8 × 0.5 = 0.016. If `walk.audioQA.geometry(point)` reports an obstruction strength k there, multiply by 4^−k. Repeat with the wide camera and compare the event records. Use generated buffers through the director's `walk.ambienceQA.buffer`.
18. **Milestone 4, no false events.** Repeat with a car in place of the bus. No air event occurs. Place the bus at 300 m, remove it while it brakes, move it by a clock jump, and pause for 60 s in the middle of its stop. None of these gives an event that was not caused in play, and none is played late. With `nearOwner(true)`, a bus stopping at 30 m gives no event here, and at 45 m it gives one. Without it, 30 m gives one. Stop three buses in the same frame. Two events start in two evaluations in a row, and `audit()` names the third as refused.
19. **Milestone 4, signal at Phillip Street.** Put the player at (492, −259), yaw 2.22, pitch 0.14 and use `walk.junctionQA.setPlan(1)` with live traffic, neutral air, no sections and `voiced([])`, because the westbound stop line at (474, −239) and its queue are within 41 m. University Avenue turns green at 36.0 s and then every 80 s. Compare the 5 s before each green with the time from 2 to 7 s after it over ten cycles, which end at 763 s. In every cycle with at least three waiting vehicles within 90 m, the mean `engine` target rises. Save the normal frame and a wide frame with eye (508, 22, −265) and angles 2.08 and 0.45.
20. **Milestone 5, Kitchener.** In Node with real sections, evaluate `level(4006, 2044)`, Kitchener City Hall. The Parkway alone gives 41.2 dB on the still night at 3:00, 45.5 dB in neutral air at 8:00 and 48.1 dB on the still night at 22:00, each within 1 dB. At 3:00 its direction is mostly east. Run the 250 m grid audit under Coverage. Both error lists are empty, and Fischer-Hallman Road, Homer Watson Boulevard, Victoria Street, Weber Street, King Street and University Avenue each contribute somewhere.
21. **Milestone 5, screen hook.** At L in neutral air put the test highway 500 m north and add a wall 480 m north of the player, 4 m high, from offset −4,000 to 4,000. L falls from 41.24 to 35.51 dB, which is 5.7 dB. A wall only on the west half gives 39.26 dB and turns the mean direction east. A wall 0.4 m high changes nothing. On the still night the full wall changes 47.60 to 46.76 dB. Remove the wall and the first value returns. The ear is 1.6 m high on flat test ground.
22. **Milestone 5, other hooks and failures.** Register a second corridor with its own rates, a `surface` reader and a `voiced` reader, and compare each with the matching supplied input of the earlier checks. Remove each owner twice. A duplicate ID, an empty line and a rate that is not finite are refused or skipped as described, and other roads continue. Give the second `wet` bed a generated buffer through `walk.ambienceQA.buffer` and `asset`. It fades in over 3 s. Take it away with `asset('wet', null)`, and the core recording returns. The synthetic pack in `tools/things/sound-asset-pipeline/fixture.mjs` runs only in Node, and no reviewed recording exists, so a real withdrawal must be checked with the first one. Restart the audio engine and confirm five beds and no second copy.
23. **Milestone 5, indoors.** At P with the doors shut, the still night and the test highway of check 9, the audible roar is 0.0193 × 0.088 = 0.0017. Outside at U, with the highway supplied again, it is 0.0193. The factor is applied once.
24. **Milestone 5, performance on Ralph.** Use a plain `?qa` page, because the harness freezes the page clock. With 150 supplied vehicles within 400 m and all real sections, run 1,000 evaluations. The 95th percentile of the vehicle pass is at most 0.3 ms, a surface read at most 0.4 ms, a section step at most 0.5 ms per frame, and a full section pass at most 2 ms. Then make the run of the director's check 21, holding W and Shift from (170.55, 123.83) round the closed Ring Road, for 600 s with changing weather. Its spec measured 695 m in 120 s. There are never more than 5 road beds, 2 events and 26 director voices, the local decoded pool stays below 32,000,000 bytes, and nothing is left after removal. Draw calls and triangles are the same with and without the item.
25. **Milestone 5, listening.** A person listens on laptop speakers and on headphones to U at 8:30, L at 3:00 on the still night, L at 8:00, U wet and U with snow, 60 s each. The clips must be told apart without a picture. No loop point, repeating car or horn can be heard. Record trims and any change of the constant 0.6 within 0.5 to 0.8.

## Out of scope

- Engines, tyres, horns, sirens and doors of vehicles within 41 m belong to `vehicle-audio`.
- The road surface, bridges, signs and lanes of the Parkway belong to `conestoga-parkway` and `road-network-geometry`.
- Highway 8 and Highway 401, engine braking, ramps, pavement types and expansion joints belong to `ambience-freeway-corridors`.
- Falling rain, wind and thunder belong to `weather-audio`. Snowplows belong to `snow-clearing`.
- Trains, ION trams and aircraft belong to their own items.
- Traffic counts, routes and driver behaviour belong to `traffic-population-mix` and `traffic-driver-ai`.
- The levels serve only the game and are no legal noise assessment.
