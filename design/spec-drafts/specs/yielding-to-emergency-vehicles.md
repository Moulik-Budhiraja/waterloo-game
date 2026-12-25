# Traffic pulling over for emergency vehicles

## Summary

Drivers in Waterloo and Kitchener make way for an ambulance, fire truck or police car that is responding with lights or a siren. Each driver notices at their own moment, because a closed window, a loud radio or a tall truck can hide it. A driver signals right, moves to the right edge, stops clear of the intersection, waits, and merges back. A few react late, freeze, panic or carry on. The responding vehicle uses the gap that opens, slows to suit its width, and stops at a red light before it crosses. Traffic also slows and moves over for police, tow and service vehicles that are stopped with their lights flashing.

## References

No game footage was timed. The values come from Ontario law, published studies and road data. "Search extract" means that the page would not open, and only the text shown by the search service was read.

- [Highway Traffic Act, R.S.O. 1990, c. H.8](https://www.ontario.ca/laws/statute/90h08), and [its section 159 on a mirror site](https://www.ontariohighwaytrafficact.com/rules-the-road/fire-department-vehicles-etc-approaching-section-159-t58.html), consolidated law, read as a search extract in December 2026. A driver approached by a responding emergency vehicle must stop as near as practicable to the right-hand curb or edge, parallel to it and clear of any intersection. On a one-way road with more than two lanes the nearest edge is used. Drivers must slow for a stopped emergency vehicle or tow truck with flashing lamps, and move over a lane if it is safe. Nobody may follow a responding fire vehicle within 150 m. Take all four rules.
- [Speeding and aggressive driving](https://www.ontario.ca/page/speeding-and-aggressive-driving), Government of Ontario, undated, the wishlist source. The page refused to open. Take nothing numerical from it.
- [Official MTO Driver's Handbook, dealing with particular situations](https://www.ontario.ca/document/official-mto-drivers-handbook/dealing-particular-situations) and [Driving near emergency vehicles](https://www.ontario.ca/page/driving-near-emergency-vehicles), Government of Ontario, undated, search extracts. The rule applies to a vehicle coming from any direction. A driver inside an intersection does not turn left, but goes straight through, pulls right and stops. A driver in a roundabout leaves at the intended exit and pulls over past the island, and one who has not entered waits. Drivers check before merging back. Take all of these.
- [Every second counts, CTV News Kitchener](https://www.ctvnews.ca/kitchener/article/every-second-counts-drivers-reminded-to-make-way-for-emergency-vehicles-in-waterloo-region/), 22 October 2025, page read. Local crews say that more drivers fail to pull over. Take visible failures.
- [Region of Waterloo case study, EMTRAC](https://www.emtracsystems.com/news/case-study-region-of-waterloo-ontario/), December 2019, page read. The Region began fitting ambulance signal pre-emption in 2012. No list of intersections is given. Take the hook for pre-emption.
- [Waterloo fire truck delayed at an ION gate on Northfield Drive, Global News](https://globalnews.ca/news/6162967/waterloo-fire-truck-delay-northfield), 13 November 2019, page read. A fire truck waited at a lowered gate, and dispatch sent another unit. Take the rule that a closed rail gate stops everyone.
- [Howard and others, siren audibility, Acoustics Australia 39(2)](https://www.acoustics.asn.au/journal/2011/2011_39_2_Howard.pdf), August 2011, text read. With closed windows and typical noise, a siren is effective at only 8 to 12 m at urban intersections. It is about 12 dB weaker at 90° to its axis, and drivers struggle to tell its direction. Take the hearing model.
- [Lenné and others, Human Factors 50(1), 135 to 144](https://research.monash.edu/en/publications/detection-of-emergency-vehicles-driver-responses-to-advance-warni/), 2008, search extract. Advance warning lowers speed and quickens the response. Take the shorter reaction of a driver who sees others yielding.
- Field reaction times of 0.9 to 5.7 s with a mean of 3.4 s, and siren audibility of about 100 m at 60 km/h with no radio or fan and about 30 m with a low radio and air conditioning. Both came from search extracts whose papers were not identified, so they are weak evidence, used because nothing better was found.
- [AAA, one in three drivers ignore move-over laws](https://newsroom.acg.aaa.com/1-in-3-drivers-ignore-move-over-laws/), search extract. Observers saw 64% of drivers move over or slow, 66% for police and 58% for tow trucks, and slowing alone was rare. Take the compliance rates.
- [AAA Foundation national survey](https://aaafoundation.org/research/slow-down-move-over-laws-national-survey-of-drivers-knowledge-attitudes-and-behaviors-2025/), 2025, page read. More than 90% of drivers claim to comply. Take observed behaviour instead.
- [Demers MX 164 Type III ambulance](https://www.demers-ambulances.com/us/ambulances/mx164/), current product page, search extract. It is 95 inches (2.41 m) wide and 272 to 278 inches (6.91 to 7.06 m) long. Take 2.41 m and 7.0 m for the stand-in vehicle.
- [Trucks Actually Pull Over](https://www.gta5-mods.com/misc/trucks-actually-pull-over), a GTA V modification page, 30 August 2016, page read. It says that trucks in GTA V do not make way for sirens. Take the requirement that every class yields, and copy nothing.
- Project files read: `public/assets/campus.json`, `tools/things/navigation/roads.json`, `src/traffic.ts`, and the junction, perception and capture harness code in `src/things`.

## Player experience

**On the sidewalk on King Street.** I hear a siren behind the rush-hour traffic. Then one brake light comes on, a right indicator starts, and that car edges to the curb. The car behind copies it. Across the street, cars pull to their own curb. A lane opens down the middle, and the ambulance comes through at the speed of a slow bicycle where it is tight and faster where it is wide. One car sits still in the lane for several seconds before its driver works out what to do. Afterwards the cars signal left and leave one at a time.

**At a red light.** The cars at the front do not shoot into the crossing. The ambulance comes up beside the queue, stops at the line, and creeps out when the cross traffic has stopped. If no gap exists, it waits until the light changes, and the queue then drives through and pulls over beyond.

**Driving an ordinary car.** I hear the siren and see the lights in the mirror or behind me. Nothing takes the wheel from me and no prompt appears. If I pull over, the ambulance passes. If I block it, the driver sounds the air horn and looks for another way. Any ticket comes from an officer who saw it.

**Driving an emergency vehicle.** With lights or siren on, traffic parts for me as it does for a resident crew. With everything off, I am another vehicle in the queue.

**Passing a tow truck.** Most cars change lane or slow down before the amber lights. Some rush past close to the operator.

**Good and bad.** In a good version the wave of brake lights runs along the road unevenly, wheels steer, cars roll forward as they move sideways, and no one stops in the crossing. In a bad version every car reacts at once, slides sideways, drives onto the sidewalk or stays at the curb forever, or the ambulance passes through cars.

## Behaviour and numbers

Traits `c` (caution), `a` (distraction), `t` (temper) and `n` (nerve) run from 0 to 1 and come from `traffic-driver-ai`. A middle driver has 0.5 for each. All decisions run at that item's 10 Hz.

### Which vehicles count

A **responding** vehicle is a police, fire, ambulance or public utility emergency vehicle that is moving, or has been still for less than 20 s, with its warning lights or siren on. A **stopped working** vehicle is a police, fire, ambulance, tow or service vehicle that has been still for at least 20 s, or was reported parked at a scene, with warning lights flashing. The 20 s is chosen. Time spent waiting at a signal, gate or blocked corridor does not count towards it, because check 11 needs a wait of more than 20 s. The status depends on the vehicle and its equipment, never on who drives it.

Amber lights never make moving traffic pull over. A volunteer firefighter's flashing green light is treated as a request: 30% of drivers, a chosen rate, move right by up to 0.5 m and slow by 2.8 m/s, and nobody stops.

### Noticing

A driver notices by hearing or by sight, whichever comes first.

**Hearing.** The siren uses the existing 128 m range of `perception`. The driver hears it when `distance × axis + losses ≤ 128`.

- `axis` is `1 + |sin θ|` where θ is the angle between the siren's forward direction and the line to the listener, for θ up to 90°. It is 2 behind that. This is a softened form of the 12 dB loss measured by Howard, chosen because buildings reflect sound on real streets.
- Outside losses use the values in `senses.ts`: door 8, wall 16, floor or terrain 24, rain 2, snow 1. `probe` returns only `visible` and a loudness band. Its fourth, debug argument lists the layers and their total, but that total also counts every car shell on the line, including the listener's own (glass 4, panel 8). Milestone 1 therefore adds a `perception` read that returns building and weather loss without `car/` layers. The table below replaces the listener's shell, so nothing counts twice.

| Loss inside the car | Value | When |
|---|---|---|
| Closed windows | 16 | Default |
| Open windows | 4 | One car in three when it is dry, 18 to 26 °C and the car moves below 16.7 m/s |
| Road noise | 12 × speed / 16.7, at most 12 | Always |
| Fan or air conditioning | 20 | Below 5 °C or above 24 °C |
| Radio off, low, loud | 0, 50, 80 | 35%, 45% and 20% of drivers |

Temperature, rain and snow come from `environment-state` `current()`. The losses and shares are chosen so that the results match the sources. At 16.7 m/s with windows closed and no radio or fan, the range is 128 − 16 − 12 = 100 m, against about 100 m reported. With a low radio and fan it is 128 − 16 − 12 − 50 − 20 = 30 m, against about 30 m. When stopped at an intersection with the siren side-on, a low radio and fan give (128 − 86) / 2 = 21 m and a loud radio and fan give (128 − 116) / 2 = 6 m, which bracket the reported 8 to 12 m. A result below 0 counts as 0, so that driver can notice only by sight. An air horn removes up to 25 from the radio and fan losses together, and never makes them negative. The 25 is chosen.

**Sight.** Flashing lights are visible ahead within the driver's 55° to each side at up to 150 m by day and 250 m when twilight is 1, with a straight blend between. In the mirrors they are visible within 15° of straight behind at up to 80 m by day and 150 m at night. These distances are chosen, and twilight is `gfx.air.twilight`. A driver glances in the mirrors every `4 + 6a` s, from 4 to 10 s, with a start offset from the driver's ID, and every 1 s once a siren has been heard. Every sight needs a clear `perception.probe`. Walls and vehicles block it, and glass does not.

`probe` stops at 40 m today. The `range` option of `traffic-driver-ai` milestone 2 is planned for people ahead at 60 m, and it clears only the driver's forward rays. Milestone 1 here must let it reach 250 m, and must add a list of ignored bodies holding the driver's own car and the responder. Otherwise the driver's own roof hides a lamp 2.4 m up when it is nearer than about 29 m. A mirror glance is a second pose turned 180° with `horizontal` 15. The lamp point is 2.4 m above the road, chosen. A sedan driver's eye is about 1.30 m up, so halfway along the line the ray is 1.85 m up, and a taller body there blocks it. The four current car bodies are at most 1.81 m tall.

**Reaction.** The delay from noticing to the first control change is `0.9 + 4.8a` s. It runs from 0.9 s to 5.7 s and is 3.3 s for a middle driver, against a reported mean of 3.4 s. If another car within 40 m ahead or alongside is already yielding, subtract 1.0 s, but never go below 0.9 s. The 1.0 s and 40 m are chosen from the direction of Lenné's result.

A driver who has only heard the siren and cannot place it goes to **alert** after the delay. That driver lifts off (0.5 m/s² of slowing, down to 70% of lane speed) and does not enter an intersection. If the sound is still getting closer 2 s later, the driver pulls over anyway. The 2 s is chosen.

### Who must yield

A driver yields when the vehicle is closing on them and is either within 60 m or due to reach them within 10 s. Both limits are chosen. At 18.2 m/s towards stopped cars, 10 s is 182 m, so noticing is the usual limit.

- Vehicles on the same road yield in both directions.
- Across a raised median or a separate roadway, drivers keep right and slow by 20% but do not stop, unless the responding vehicle signals towards their side or crosses the median. This is chosen, because stopping there opens no space.
- On a road that crosses its path, drivers stop at their own line. They do not pull over in the middle of the block.
- A driver whose car is parked, stunned, disabled or empty does nothing.

### Pulling over

The driver's **edge** is the right-hand curb or pavement edge. On a one-way road with more than two lanes it is the nearest edge, and the middle lane of three uses the right. Take it from `road-network-geometry` or `curbs-and-gutters` once they are built. Until then, use the drawn street polygon's half width from its centreline.

- The gap to the edge is 0.30 m for cars and 0.20 m for buses and trucks, whose drivers are trained. Both are chosen. The body ends parallel to the edge within 2°.
- Snow narrows the road. Move the edge inward by the windrow width that the snow item reports, or by 0.60 m, chosen, when snow depth is at least 0.10 m and no width is reported.
- A painted bike lane may be used after a check for a cyclist within 15 m behind and 5 m ahead. A curbed cycle track, sidewalk, streetcar bed, fire route bay in use or crosswalk may not. On a paved shoulder outside town, drivers stay on the travelled part, because the Handbook says not to stop on the shoulder.
- On a road with several lanes in one direction, a driver in an inner lane changes to the curb lane if the lane-change rule of `traffic-driver-ai` accepts a gap. If it does not, the driver moves right until 0.60 m remains to the neighbour and stops there. The 0.60 m is chosen.

One timeline covers the action. Time 0 is the moment of noticing, and `R` is the reaction delay.

| Time | What happens | What others can observe |
|---|---|---|
| 0 | The encounter is recorded and the response is drawn. | Nothing |
| `R` | The driver lifts off and turns the right indicator on. | `indicator` event and light |
| `R` + 1.0 s | Mirror and side check. If the side is clear, steering and braking begin. If not, the driver brakes and checks again every 0.1 s. | `yielding` event, brake lights |
| Stop | Speed is 0. The brake is held and the indicator stays on. | `yielded` event |
| Passed | The vehicle is 25 m past, and no other is due within 10 s. | Nothing |
| Passed + `1.5 + 2c` s | Left indicator on, mirror check. | `indicator` event |
| 2.0 s later | The driver pulls out once the lane-change rule accepts the gap. | `resumed` event |

The 1.0 s of signalling is half the usual 2 s, chosen because the move is urgent. Cars leave from the front of a group, because each one needs a gap and must not close on the car ahead. A driver going the same way as a fire vehicle waits until it is 150 m ahead or 12 s have passed, whichever is first. The 12 s is chosen.

**Sideways movement.** A car never moves sideways without rolling forward. For a shift of `w` metres starting at speed `v`, the path length is `L = max(11, v × sqrt(2π × w / 2))`. The 11 m is today's lane shift length and 2 m/s² is the chosen sideways comfort limit. The car stops over `D = max(v² / (2b), L + 3)`, so it is parallel for the last 3 m.

Check 4 works an example. At `v` = 0 the formula gives 11 m, which a queued car does not have, so queued cars use the next rule.

**A car that is already stopped** can roll only `d`, which is the gap ahead less 0.59 m. With a turning radius of 3.86 m (a 2.7 m wheelbase at 35°, chosen as a typical car) the possible shift is `7.72 × (1 − cos(d / 7.72))`. A gap of 2.04 m gives `d` = 1.45 m and a shift of 0.136 m. A gap of 0.59 m gives 0. For `d` above 11 m, use the moving rule. Rolling speed is at most 1.5 m/s. When the car ahead moves up, the next car may move again, so a queue opens from the front.

**When stopping would block the road.** Before stopping, the driver works out the corridor that would remain if everyone stopped at the edge. If it is under the responding vehicle's width plus 0.50 m, drivers ahead of it going the same way do not stop. They keep driving at lane speed or below to the first place within 150 m that is wide enough, such as past an intersection or a wider section, and pull over there. Oncoming drivers still stop. If two buses or trucks would stop opposite each other, the one going the same way as the responding vehicle rolls on until their nearest ends are 12 m apart, a chosen length that lets a 7 m ambulance steer between them. If no wide place exists within 150 m, drivers lead the vehicle along the road until there is one.

### Intersections, gates and roundabouts

- A driver who has not crossed the stop line stops at it, on any colour, if the needed braking is at most `b`. Otherwise the driver goes through.
- A driver inside the intersection leaves it at up to 8 m/s, a chosen speed, and pulls over with the rear at least 6 m past the far crosswalk or junction edge. The 6 m is chosen as one car length plus space.
- A driver waiting inside to turn left goes straight instead when the lane map has that movement and its exit is clear. If the map has only the turn, the driver finishes the turn and then pulls over.
- The first car at a red light may roll up to its line. It never crosses on red to make room. It may turn right on red if `rules-of-the-road` allows the turn, and then it pulls over round the corner.
- When the light turns green, queued cars ahead of the responding vehicle drive through and pull over beyond the intersection.
- At a roundabout, a driver on the circle takes the planned exit and pulls over at least 6 m past the splitter island. A driver who has not entered stops at the yield line.
- Nobody stops on a rail crossing. A driver on one drives clear first, and one before it holds at its line. A closed gate holds the responding vehicle too.

### The responding vehicle

Dispatch decides where the vehicle goes and when its lights are on. This item supplies the driving profile `responding`.

**Choosing a corridor.** Ten times a second, the driver looks 60 m ahead at the clear widths across the paved road, less all bodies and their planned stopping places. The driver takes the widest continuous corridor, and stays in the current one unless another is at least 0.40 m wider. This stops weaving. The corridor may use the centre turn lane, or the oncoming side when the view is clear for 100 m, at no more than 8 m/s. It may use embedded, paved streetcar track only when no train is due there within 20 s. It never uses sidewalks, cycle tracks or a raised median. The 60 m, 0.40 m, 100 m, 8 m/s and 20 s are chosen.

**Speed.** On clear road the target is the lane's speed limit plus 4.2 m/s (15 km/h), chosen. Beside any vehicle or person within 1.0 m, the limit depends on `k`, the clearance on the tighter side in metres.

- Below 0.25 m the vehicle does not enter the gap.
- From 0.25 to 1.0 m the speed is `2.2 + 11.87 × (k − 0.25)` m/s.
- From 1.0 to 1.5 m it stays at 11.1 m/s beside stopped traffic. Above 1.5 m only the road target applies.

The endpoints are chosen. The collision and grip limits of `traffic-driver-ai` always apply on top.

**King Street worked out.** Cars 1.814 m wide at 0.30 m from each curb leave 7.8 − 2 × 2.114 = 3.57 m. A 2.41 m ambulance has 0.58 m on each side and passes at 6.1 m/s. If its own side is a stopped queue in the lane centre with 2.04 m gaps, the corridor is (3.9 − 2.114) + (1.95 − 0.907) + 0.136 = 2.97 m, the clearance is 0.28 m and the speed is 2.5 m/s. If both sides are such queues, the corridor is 2 × (1.043 + 0.136) = 2.36 m, under the 2.91 m needed, and the ambulance waits. A bus 2.55 m wide opposite a car leaves 7.8 − 2.75 − 2.114 = 2.94 m, passed at 2.4 m/s.

**Red lights and stop signs.** The vehicle stops with its front behind the line for at least 1.0 s, chosen, as section 144(20) of the Act requires a stop. It then crosses at up to 4.2 m/s once its swept path has been empty for 1.0 s and every approaching car has stopped or can stop at braking of `b` or less. On green it slows to 8.3 m/s and crosses without stopping. People on foot always have priority over its path.

**Air horn.** It sounds for 0.8 s when a vehicle ahead has blocked the corridor for 4 s, and repeats every 6 s, five times in all. These are chosen. After that the driver calls `navigation.prohibit(actor, edge)` for the blocked edge and plans again. If no other route exists, it waits and reports `responderBlocked`. The prohibition is removed when the edge clears.

### Stopped vehicles with flashing lights

A driver sees the lights at up to 150 m through a clear probe and responds after the same reaction delay `R`. One draw per driver and stopped vehicle decides whether the driver complies. The chance is `base + 0.4 × (c − 0.5)`, where the base is 0.66 for police, fire and ambulance and 0.58 for tow and service vehicles. It runs from 0.46 to 0.86 and from 0.38 to 0.78. The bases are the observed police and tow rates, and the other vehicles take them by likeness, which is chosen. The law text found does not cover other amber service vehicles, so there this is courtesy.

- On a road with a second lane in the same direction, a complying driver completes a lane change at least 30 m before the vehicle and passes 2.8 m/s below their usual speed.
- With no second lane or no safe gap, the driver slows to `max(5.56, usual speed − 5.56)` m/s by 20 m before the vehicle. The driver may also shift left by up to 0.50 m if at least 1.0 m remains to oncoming traffic. A middle driver on Columbia Street slows from 13.05 to 7.49 m/s. A driver whose usual speed is already below 5.56 m/s does not speed up.
- The driver returns to the lane and speed when the rear is 15 m past the last vehicle of the scene.
- A driver who does not comply keeps the usual speed and still leaves at least 0.60 m of side space, stopping if that is not possible.

All speeds and distances in this list are chosen.

### Mistakes

After noticing, one random number `u` from the world seed, the resident ID and the encounter ID decides the response. The parts are laid end to end in this order.

| Response | Chance | Middle driver | Range | What the driver does |
|---|---|---|---|---|
| Freeze | 0.08 × (1 − n) | 0.040 | 0 to 0.08 | Brakes at 3 m/s² to a stop in the lane, waits 3 to 8 s, then pulls over |
| Panic | 0.04 × (1 − n) | 0.020 | 0 to 0.04 | One of three equal cases below, then pulls over after 2 to 6 s |
| Ignore | 0.06 × t × (1 − c) | 0.015 | 0 to 0.06 | Drives on until the air horn sounds within 15 m, then pulls over |
| Late | 0.2 × a | 0.100 | 0 to 0.20 | Waits until the vehicle is within 25 m or 2 s, then pulls over |
| Prompt | The rest | 0.825 | 0.62 to 1.00 | Pulls over at once |

The chances are chosen, and no source gives a rate. The largest total for mistakes is 0.08 + 0.04 + 0.06 + 0.20 = 0.38. The three panic cases are a hard stop in the lane, stopping halfway across an intersection when already in one (otherwise a hard stop), and swerving up to 1.0 m left into empty road before stopping. Hard stops use the limit of `traffic-driver-ai`: 8 m/s² from its milestone 3, and today's 5.12 m/s² before it. No case steers at a person or into an occupied space. A driver makes a mistake at most once per encounter, so nobody blocks a responder forever.

## States and edge cases

A driver is in one state per encounter: `unaware`, `noticed`, `alert`, `yielding`, `yielded`, `waiting` or `resuming`. The mistakes are variants of `noticed` and `yielding`.

- **Lights and siren go off.** After 3 s, `noticed` and `alert` drivers forget the encounter. A `yielding` driver finishes the stop if speed is below 2 m/s, and otherwise returns to the lane. A `yielded` driver resumes.
- **The vehicle passes before the driver stops.** The driver finishes the manoeuvre already begun, then resumes in the normal way. This keeps cars from swerving back behind it.
- **The vehicle turns off or stops.** Drivers resume when it has moved away for 3 s, is more than 150 m away, or has become a stopped working vehicle. After that the move-over rule decides.
- **Two or more responders.** Each has an encounter ID. A driver stays at the edge until none is due within 10 s, and makes only one response draw in 30 s. Between two responders, fire goes before ambulance and ambulance before police at a shared crossing, chosen by size and stopping distance, and equal ones go by arrival and then ID. The second waits at its line.
- **Police stop one driver.** `traffic-enforcement` sends that driver `pullOver` with its own owner and a higher priority. The other drivers follow this item. When the police car has passed the others they leave, and the stopped driver stays.
- **Order of rules.** The order is stunned, fleeing or chasing, hard braking, yielding, move over, ordinary. A fleeing or chasing driver does not yield. The chase rule already ends a chase when a siren is within 60 m, and that driver then yields.
- **Waiting is lawful.** While `yielded`, `waiting` or held at a line by this item, the driver reports the reason `emergency`. The stuck rules, honking and passing rules must not run. Drivers behind do not honk or pass.
- **No space at the edge.** Parked cars count as the edge. A hydrant, driveway or bus stop may be used, because the stop is brief. Drivers do not stop on a crosswalk.
- **People and cyclists.** A person or cyclist in the space stops the sideways movement. The driver holds position with the indicator on. A cyclist keeps riding or stops under their own item.
- **Contact.** If two bodies touch, the physics and crash items decide the damage and both drivers' reactions. A yielding driver who is hit becomes stunned under the present rule, and this item cancels the encounter. A resident crew stops for a crash with a person or one above 2 m/s of speed change, and reports `responderBlocked` so that dispatch can send another unit.
- **The player's car.** It is never steered, slowed or stopped by this item. It is a body in the corridor calculation, with no assumed stopping place. A player in a passenger seat does not change how the resident driver behaves.
- **The player on foot in the road.** The person rule wins and the responder stops.
- **A stolen emergency vehicle.** Traffic yields while its lights or siren are on.
- **Trains and buses.** Trains never yield. Today's two buses follow a timetable with no driver, so they are only bodies in the corridor until the transit item registers bus drivers. After that, a bus pulls to the edge, does not open its doors for this reason, and does not count the wait as a stop. A bus already at a stop stays there.
- **Night.** Lights are seen from further away. Hearing does not change.
- **Rain, snow and ice.** Braking and sideways limits scale with the grip values of `traffic-driver-ai`, which exist only from its milestone 3. Until then they stay at the dry values. Stopping distance grows, so drivers at speed pass the first place and stop at a later one.
- **Tunnels, bridges and floors.** A responder on another level more than 3 m above or below does not count, even when it is heard.
- **Fast travel and streaming.** An encounter belongs to loaded cars. If a car unloads, its encounter ends and the off-screen owner receives its position, speed and side offset. If the responder unloads, its drivers resume after 3 s. A car that loads beside a responder starts as `unaware`, with its glance due at once.
- **Save and load.** Nothing from this item is saved. Traffic is made again on load, and drivers notice a restored responder afresh. The random draw may repeat, because it depends on the same IDs.
- **Failure and restart.** On stop, the item releases every command it owns by its owner name, removes its profile and listeners, and frees crossing claims. Cars at the edge then merge under the ordinary rules. A second start adopts nothing. A perception or navigation answer with an old encounter number is dropped. There is no fallback for a missing service: `feature-modules` stops every feature and the map when one cannot start, and an error thrown from an update stops that feature and its dependents until restart. So list every service in `requires`, and check data before use. `probe` returns an empty answer when it has no scene. Treat that as not seen, and use distance and cabin losses for hearing. If the responder's data is missing for 1 s, treat its lights as off.

## Interfaces

### What this item provides

Code lives in `src/things/yielding-to-emergency-vehicles/`, and tools in `tools/things/yielding-to-emergency-vehicles/`. The service is `Yielding`.

- `state(driverId)` returns the encounter ID, state, response, notice time, cause (`heard`, `seen` or `cue`) and target edge gap.
- `corridor(vehicleId)` returns the chosen path, its narrowest width, `k`, the speed limit from it, and the ID of a blocking body.
- `claims(site)` returns crossing claims with vehicle, movement, state and expiry.
- `on(name, handler)` reports `noticed`, `yielding`, `yielded`, `resumed`, `movedOver`, `didNotYield`, `responderBlocked`, `responderPassed` and `crossingClaimed`. Each has the game time, IDs and position. `didNotYield` fires once when a responder has been within 25 m behind for 4 s with no response, for the player as well as residents.
- `stats()` returns counts by state and response, probes used, and mean and worst milliseconds over the last 600 ticks.

`walk.yieldingQA` does not exist today. Its controls belong to milestones: `responder`, `sense`, `cabin`, `trace`, `draw`, `queue` and `clear` (1), `corridor` (3), `cross` (4), `scene` and the compliance part of `rates` (5), `player` and the mistake part of `rates` (6), and `king` and `audit` (7).

- `responder({service, route, s, speed, lights, siren})` places a stand-in with its own footprint, 2.41 m wide and 7.0 m long, and a height of 2.4 m, chosen. No game body has that size: the four car bodies are at most 1.93 m wide and 4.82 m long. The stand-in is therefore a plain box for corridor, contact and sight, and draws the largest car body. `cabin` sets a driver's windows, radio and fan. `sense` returns each hearing term, can turn hearing, sight or the cue off, and can place an opaque box. `draw` forces `u`.
- `queue` places stopped cars with a stated gap. `cross` reads the claim log. `scene` places a stopped working vehicle. `rates` runs draws for a stated count of generated trait sets. `player` seats the player in a placed car or the stand-in through `Driving.enter`.
- `king` builds the temporary King Street lanes described under Coverage. `clear` removes everything the controls made.

Harness cases reach these through a `registerCapture` adapter. Its `prepare` runs once, before the first tick, and a case cannot call a control later. So every timed change, such as a siren going off or a vehicle being removed, is a tick and an action in the fixture parameters, which the adapter carries out.

### What this item needs

| Item | What is used | State, and what to do meanwhile |
|---|---|---|
| `traffic-driver-ai` | `registerBehaviour`, `registerProfile`, `request`, `near`, `on`, traits, lane changes, `driversQA` | Specified, not built. Milestones 1 to 5 here need its milestone 2. Milestone 6 here needs its 6, and milestone 7 here needs its 7. Guided cars are enough for milestones 1 to 4. Its spec does not say what a behaviour returns, so ask for a side offset and a stop point. |
| `emergency-lights-and-sirens` | For each vehicle: service, warning lights on, siren mode, air horn, position and heading, and an event when any changes | No spec yet. It owns the lights, the sounds and one `perception.begin` stream for each siren. Repeated `emit` calls would write a memory for every resident in earshot each time. Until it exists, `responder` supplies the same record and opens that stream, with no audible siren and no light bar. The record is the only thing read here, so the change is one adapter. |
| `perception` | `probe`, `begin`, siren range | Built. Milestone 1 adds the loss read, the ignored bodies and the longer `range` given under Noticing. |
| `environment-state` | `current()` for temperature, rain, snow and snow depth | Built. |
| `junction-control-and-signal-timing` | `occupancy`, `aspect`, `controllerAt` | Built, but only for its installed junctions, such as Phillip and Westmount. Other lights use the 66 s `trafficLight` cycle and have no occupancy. See below. |
| `rules-of-the-road` | `evaluate`, `observe`, section 159(1) row | Specified, not built. It owns breaches and tickets. It has no row for the move-over duty of section 159(2) and (3), so that row is a request to its owner. This item only reports events. |
| `navigation` | `plan`, `project`, `prohibit`, gate state | Built. It gives no emergency exemption, so the responder follows a legal route. Going against a one-way street is not used. |
| `vehicle-lights`, `vehicle-audio` | Indicators, brake lights, horn | Specified, not built. Use the `blinker` and `brake` fields and the present horn. |
| `emergency-dispatch` | Route, destination, lights and siren wishes | Not built. The stand-in does this for checks. |
| `road-network-geometry`, `curbs-and-gutters` | Edge, median, lanes | Specified, not built. Use street polygons and lanes in `campus.json`. |

**Crossing on red.** The junction item keeps its signals and its occupancy. This item keeps a claim for one vehicle, one movement and one site. The claim is `asked` when the vehicle is within 60 m, `held` while cross traffic is told to stay behind its line, `crossing` after the 1.0 s of empty path, and `released` when the rear has left. Drivers treat a claim as an occupied crossing. A car already past its line finishes. Before crossing, the vehicle tests its own swept path against nearby bodies, and also calls `occupancy(site)` at an installed junction. It does not call `requestEntry` against a red signal, because a refusal is correct there. `traffic.signals.permit` and `Traffic` hold any driver at a red light, so milestone 4 must let the `responding` profile past that one line while its claim is `crossing`.

The junction's road adapter reads the cars in `traffic.cars` on surveyed lanes. It will record the crossing vehicle as inside, refuse conflicting entries, and emit `violation`. The rules item must excuse a vehicle that holds a claim. A body still inside at the end of all-red delays the next green unless its own movement is the one turning green. A claim ends after 20 s without progress and may be asked for again after 5 s.

**Signal pre-emption.** The signal items can listen for `crossingClaimed`, which carries the movement and expected arrival. Until they do, every vehicle uses the stop and creep rule. A signal that turns green ends the need to stop.

**Which rule decides.** This item decides that a driver yields and where the car stops. `traffic-driver-ai` decides how the car gets there and always avoids collisions. The junction item decides colours, and the rules item decides guilt. `driver-personalities-and-road-rage` may not make a driver crowd or cut in during an encounter.

### Items that use this one

A wishlist query found no item that names this one as a dependency. The `roundabout-driving` spec has a temporary siren rule (stop 20 m past the exit crosswalk) that this item replaces. These items are likely users, and each has a hook.

- `emergency-dispatch`, `paramedic-response`, `fire-response` and `police-response` use the `responding` profile, `responderBlocked` and `corridor`.
- `traffic-enforcement` uses `didNotYield` and `movedOver`.
- `towing-and-impound`, `municipal-service-fleet` and `incident-scenes` switch on their lights to get move-over.
- `roundabout-driving` and `cyclist-traffic-behaviour` read `state`.
- `pedestrian-yielding-and-near-misses` can read `claims`.

### Existing code

Nothing in `src/traffic.ts` reacts to an emergency vehicle today, so no behaviour is replaced and no file is deleted. `offset`, `change` and `avoid` move to `traffic-driver-ai`, and this item must not write them directly. `src/response.ts` drives one police car on lane 24 without a siren. It keeps working, and traffic does not yield to it until `police-response` turns its lights on. `tests/traffic.test.mjs`, `tests/free-roam.test.mjs` and `tests/response.test.mjs` contain no responder and must pass unchanged. Add `tests/yielding-to-emergency-vehicles.test.mjs` for the formulas, because `npm test` runs only `tests/*.test.mjs`. There is no cache or saved value.

## Coverage

The rules apply on every public road and parking lot with driver lanes in both cities. No location list is needed. A script counted the current data. `campus.json` has 41 lanes with a total length of 68.2 km, 125 signal stop lines, 25 stop-sign lines and 17 rail gate lines. `roads.json` has 583 municipal road rows in its area. Of these, 30 are one-way and 11 of those have more than two lanes, so the nearest-edge rule applies there. The rest include 415 two-way rows with two lanes and 75 with four. Kitchener is outside both files and is covered when `road-network-geometry` publishes its lanes.

**King Street has no traffic lanes in the game today.** The municipal data gives it two lanes in Uptown and four from about z = 262 northwards, at 50 km/h. The published lanes come from `road-network-geometry` and milestone 7 of `traffic-driver-ai`. Until then, `walk.yieldingQA.king()` builds one lane each way on the drawn street. It follows the drawn King Street North centreline from (1577.53, 480.92) through (1542.38, 309.30) and (1533.60, 261.99) to (1503.73, 113.71). That is about 374 m. The lanes sit 1.95 m to each side of the centre, at 13.9 m/s. The street is 7.8 m wide except for an 11.15 m section between z = 309.30 and z = 261.99. A cycle track runs along each side and is not used by cars. On the west side its drawn 3.3 m band overlaps the drawn pavement by up to 0.8 m, so here the pavement edge is the limit, and only the part of the track outside it counts as track. The fixture removes its lanes afterwards and is never present in ordinary play. When real lanes arrive, it uses them and builds nothing.

How often the player sees this depends on the number of emergency calls, which `emergency-dispatch` owns. This item never starts a siren by itself.

`audit` walks every lane at 25 m steps. It records the edge, median, usable width, and the width left when everyone stops for a 2.41 m and a 2.55 m responder. It lists places with no edge, and places where the drive-on rule applies. The list is written to the test output, not to the repository.

## Art direction

This item draws nothing, so its budget is 0 triangles, 0 draw calls and 0 MB of texture memory in any format. The player sees the ordinary movement of car bodies, wheels, indicators and brake lights. Wheels must steer during a shift and roll by the distance travelled. The stand-in appears only in checks. Distant cars use the same positions as near ones, so there is no reduced version. The approved reference is the ordinary sedan of the fleet, rendered beside a yielding one in check 5.

## Milestones

```json
[
  {"title": "Drivers notice a responding vehicle", "goal": "Each driver hears or sees a stand-in responder by the cabin, siren angle and mirror rules, reacts after their own delay and goes alert, with trace and cabin controls."},
  {"title": "Pull right, stop, wait and merge back", "goal": "Drivers on open road and in queues signal, move to the right edge while rolling, stop parallel, wait until the vehicle has passed and leave one at a time."},
  {"title": "The responder threads through", "goal": "A responding vehicle picks the widest corridor, sets its speed from the side clearance, waits when the gap is too small and uses its air horn on a blocker."},
  {"title": "Intersections, roundabouts and rail gates", "goal": "Traffic clears or stays out of junctions, and the responder stops at red, claims the crossing and goes when its path is empty, without changing the signals."},
  {"title": "Move over for stopped vehicles", "goal": "Drivers change lane or slow for stopped police, fire, ambulance, tow and service vehicles with flashing lights, at the observed compliance rates."},
  {"title": "Mistakes and the player", "goal": "Some drivers are late, freeze, panic or carry on, and the player can block, yield or drive the responder without losing control of the car."},
  {"title": "King Street and the whole map", "goal": "An ambulance passes along a busy King Street in dry weather and snow, every published lane in both cities is audited, and the cost stays within budget."}
]
```

## Acceptance checks

None of these checks has been run. Every expected value is worked out from the rules and data above.

**Common setup.** Use capture harness cases on Ralph with `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, `viewport` [960, 540], and `wait` for game, fonts, terrain and pose. The harness runs 60 ticks a second. None of the fixtures exists today: each control is delivered by its milestone, and every timed action is written in the fixture parameters. Wide views are `fixed` cameras with a 56° field of view, an absolute height read from the road height by the tool, and a positive pitch looking down. The fixtures remove other traffic and people from the site. Unless a check says otherwise, drivers are middle drivers with `u` forced to 0.5 (prompt), windows closed, radio low, fan off, and sight turned off so that hearing decides. Positions are metres east and south. Time 0 is the first tick after `wait` finishes.

**Sites.**

- RUN is the `traffic-driver-ai` site on Columbia Street West, from (−1309.12, −48.95) with forward (0.8981, −0.4399). RUN-200 is the point (−1129.50, −136.93). The player stands at (−1126.86, −131.54), yaw 2.026, pitch 0. The wide camera is at (−1116.30, −109.99), road height plus 20 m, `angles` [0.456, 0.588]. Eastbound lanes 2 and 3 lie 0.83 m left and 2.50 m right of this point. The drawn right-hand pavement edge is about 5.7 m to the right, so it is 3.2 m from the centre of lane 3. A car in lane 3 therefore shifts 3.2 − 0.907 − 0.30 = 2.0 m.
- PHILLIP is lane 9 of University Avenue, westbound, with its stop line at s = 874.3. The player stands at (492, −259), yaw 2.22, pitch 0.14. The wide camera is `at` [508, 22, −265], `angles` [2.08, 0.45]. The fixture's `prepare` calls the existing `walk.junctionQA.setPlan(1)`. Do not add the junction item's own fixture, because it freezes actors. The plan gives Phillip Street 30 s of green, 4 s of amber and 2 s of all-red, so University Avenue turns green at 36.0 s.
- KING is the `king` fixture. The player stands on the east sidewalk at (1569.95, 395.75), yaw 3.0, pitch 0. The wide camera is at (1568.2, 442.0), road height plus 22 m, `angles` [0.202, 0.455], looking north along the street.

1. **Milestone 1, player view, RUN-200.** A sedan drives in lane 3 at a constant 13.05 m/s. A responder follows at 18.2 m/s in lane 2, starting 60 m behind, with its siren on. The allowance is 128 − 16 − 9.4 − 50 = 52.6 m. The lanes are 3.33 m apart, so `distance × axis` is the distance plus 3.33 m. Expect `noticed` with cause `heard` at a distance of 49.3 m, within 0.6 m. That is (60 − 49.2) / 5.15 = 2.1 s after the start, within 0.2 s. Expect the lift-off 3.3 s after that, within 0.1 s. Start the sedan at RUN + 115 m. It notices at about 142 m and lifts off at about 185 m, both before the player at 200 m.
2. **Milestone 1, wide view, RUN-200.** Place four stopped sedans in lane 3, 8 m apart from centre to centre, with `a` of 0, 0.25, 0.5 and 1 from front to back. Use `sense` to turn off the cue from other cars, and make each notice at 0 s. The first control change is recorded at 0.9, 2.1, 3.3 and 5.7 s, each within 0.1 s. Repeat with the cue on and a fifth car, 15 m ahead of the first, already yielding. The four are then 15, 23, 31 and 39 m from it, all within 40 m. Expect 0.9, 1.1, 2.3 and 4.7 s.
3. **Milestone 1, edge case, RUN-200, player view.** Read `sense` for a stopped car. With windows open and no radio, straight ahead of the siren, the range is 124 m. With the siren side-on it is 62 m. With closed windows, loud radio and fan, side-on, it is 6 m. At 16.7 m/s with loud radio, fan and 2 of rain it is 0. Then turn sight on and hearing off, with the responder 50 m straight behind. Put an opaque box 2.0 m tall and 2.0 m wide halfway, where the sight line is 1.85 m up. No `noticed` event occurs in 10 s. The fixture then removes the box, and the event occurs at the next glance, within 7 s for a middle driver.
4. **Milestone 2, player view, RUN-200.** A sedan in lane 3 at 13.05 m/s is made to notice at 0 s at RUN + 100 m. The indicator starts at 3.3 s and braking at 4.3 s. Lifting off for 1 s leaves 12.55 m/s, so `D` is 12.55 × 2.507 + 3 = 34.5 m and takes 69 / 12.55 = 5.5 s. The car stops at 9.8 s, within 0.2 s, after 43.1 + 12.8 + 34.5 = 90.4 m, within 2 m. That is about 10 m before the player. Braking never exceeds 3.05 m/s². The body ends 0.30 m from the edge within 0.05 m and parallel within 2°, and the wheels steer during the move.
5. **Milestone 2, wide view, RUN-200.** Six cars in lane 3 and four in lane 2, 25 m apart, drive at 11 m/s, with an unmoved reference sedan parked at the edge. A responder passes in the oncoming centre area on a scripted path. Every lane 3 car stops at the edge. Each lane 2 car is either in lane 3 or at least 0.60 m from its neighbour. After it is 25 m past each car, that car signals left 2.5 s later (1.5 + 2 × 0.5) and does not move sideways for a further 2.0 s. No bodies overlap, and no two cars of the same lane start to pull out in the same tick.
6. **Milestone 2, edge case, RUN-200.** Five stopped sedans stand with gaps of 2.04 m behind a held car. When they yield, no car behind the first moves sideways by more than 0.14 m until the car ahead moves. With gaps of 0.59 m, sideways movement is 0. No car moves sideways in a tick in which its forward movement is 0. In a second case, the fixture turns the siren and lights off while a single car is yielding at more than 2 m/s. The car must still be above 2 m/s 3 s later, so use a start of 13.05 m/s and turn them off 0.2 s after braking begins. It returns to its lane after 3 s.
7. **Milestone 3, player view, RUN-200.** Two rows of stopped cars leave a corridor of 3.57 m, set by the `corridor` control. The ambulance stand-in passes at 6.1 m/s, within 0.3 m/s, with 0.58 m on each side, within 0.05 m. With a 4.41 m corridor the clearance is 1.0 m and the speed is 11.1 m/s, within 0.3 m/s.
8. **Milestone 3, wide view, RUN-200.** Two corridors are offered, 3.2 m and 3.5 m wide. The vehicle keeps the first one it is in, because the difference is 0.3 m. With 3.2 m and 3.7 m it changes, because the difference is 0.5 m. It never crosses the pavement edge.
9. **Milestone 3, edge case, RUN-200.** With a corridor of 2.90 m the ambulance stops before the gap, because 2.41 + 0.50 = 2.91 m is needed. The air horn sounds at 4 s of blockage and then at 10, 16, 22 and 28 s. After the fifth, the trace shows one `prohibit` call and one new `plan`. With no other road on the test route, `responderBlocked` follows. With 2.92 m it enters at 2.2 to 2.4 m/s.
10. **Milestone 4, player view, PHILLIP.** Start the ambulance in lane 9 at s = 754.3 and 12.4 m/s, on an otherwise empty avenue, at the start of the Phillip Street green. Two cars approach on lane 17, the only Phillip Street lane that enters here, at s = 1265.8 and 1235.8. That is 40 m and 70 m from its line at s = 1305.8, at 9 m/s. The first crosses at about 4.4 s, before the claim, which is asked at (120 − 60) / 12.4 = 4.8 s. It turns right onto lane 9 at s = 903.3, as the lane map requires, and pulls over beyond the junction. The second stops. The ambulance front stops 0 to 1.5 m before s = 874.3 and stays at 0 for at least 1.0 s. It enters only after its path has been empty for 1.0 s, at up to 4.2 m/s, and before University Avenue turns green at 36.0 s. No car enters while the claim is `crossing`, and the signals keep their plan. The junction trace holds one `violation` for the ambulance.
11. **Milestone 4, wide view, PHILLIP.** Repeat with four queued sedans in each of lanes 8 and 9 and the ambulance behind them, with the oncoming side filled so that no corridor of 2.91 m exists. No queued car crosses its line before 36.0 s. After that, the queue drives through, and each car stops with its rear at least 6 m past the far junction edge. The ambulance then passes them.
12. **Milestone 4, edge case, PHILLIP.** Place a sedan inside the junction when it notices. It leaves at up to 8 m/s and stops only when it is at least 6 m clear. In a second case, the fixture removes the responder while its claim is `crossing`. The claim is released within 3 s and the cars on lane 17 move again. In a unit test of a roundabout lane with a splitter island, a car on the circle stops at least 6 m past the island, and one at the yield line does not enter. In a unit test with a closed rail gate, the responder holds behind the gate line until it opens.
13. **Milestone 5, player view, RUN-200.** Place a stopped tow truck stand-in with amber lights in lane 3 at RUN-200. Send one sedan along lane 3 at 13.05 m/s from RUN, with the compliance draw forced to 0. Its lane change is complete at least 30 m before the truck, and it passes at 13.05 − 2.8 = 10.25 m/s, within 0.3 m/s. With the draw forced to 0.99 it does not comply, and it still leaves at least 0.60 m.
14. **Milestone 5, wide view, RUN-200.** Repeat with a line of cars in lane 2 that leaves no safe gap. The complying car stays in its lane and slows to 7.49 m/s, within 0.3 m/s, by 20 m before the truck. If the truck blocks the lane, it then stops behind it and waits for a gap. Put the truck half on the edge so that 1.0 m remains, and the car passes at 7.49 m/s or less.
15. **Milestone 5, edge case, any place.** Call `rates` with 1,000 generated drivers whose traits are independent and even from 0 to 1, with seed 713. Police compliance is 660, within 45. Tow compliance is 580, within 47. These are three standard deviations. A tow truck with its lights off causes no change in lane or speed beyond ordinary driving.
16. **Milestone 6, player view, RUN-200.** Force `u` to 0.02, and a middle driver brakes at 3 m/s² in the lane, waits 3 to 8 s and then pulls over. Force 0.05 and the driver panics. Force 0.07 and the driver carries on until the air horn sounds within 15 m. Force 0.10 and the driver starts when the vehicle is within 25 m or 2 s. Force 0.175 and the driver is prompt. The first four fall inside the bands 0 to 0.04, 0.04 to 0.06, 0.06 to 0.075 and 0.075 to 0.175.
17. **Milestone 6, wide view, RUN-200.** The `player` control seats the player in a car standing across lane 3, with no input for 30 s, while a responder comes from behind, and other cars stand in lane 2 so that no corridor exists. The player's car receives no steering, throttle or brake from this item. `didNotYield` fires once, after 4 s within 25 m, and the air horn sounds. Repeat with the player driving the stand-in with lights on. Traffic ahead yields as in check 5. With the lights off, nobody yields.
18. **Milestone 6, edge case, any place.** Call `rates` for 1,000 independent, even trait sets. Expect 40 freezes within 19, 20 panics within 14, 15 ignores within 12 and 100 late responses within 29. Those limits are three standard deviations, rounded up. With `n` 0, `t` 1, `c` 0 and `a` 1, mistakes total 0.38. With `n` 1, `t` 0 and `a` 0 they total 0.
19. **Milestone 7, player view, KING.** At 17:15 on 6 October 2026, use `king` with northbound and southbound cars 20 m apart at 8 m/s and natural draws from seed 713. An ambulance enters northbound at z = 480.92 and drives to z = 113.71. It arrives. No bodies overlap, no car leaves the pavement or enters the cycle track, and every car is moving again within 60 s of its passing. Where cars stand fully parted on the 7.8 m section, its speed is 6.1 m/s or less.
20. **Milestone 7, wide view, KING.** Place ten stopped northbound sedans with 2.04 m gaps in the lane centre, a held car in front, and moving southbound cars that are forced to be prompt. The corridor is 2.97 m, within 0.05 m, once the southbound cars have stopped at the curb. The ambulance passes the queue at 2.5 m/s, within 0.3 m/s. The queue is 10 × 6.78 = 67.8 m long, so this takes 67.8 / 2.53 = 26.8 s, within 4 s.
21. **Milestone 7, edge case, KING.** Set snow depth to 0.12 m with the existing `environment-state` fixture, `{global: {snowDepthM: 0.12}}`, and add `environment-state/published` to `wait`. The curbs move in by 0.60 m each, and the fully parted corridor is 7.8 − 1.2 − 4.23 = 2.37 m, below 2.91 m. Northbound cars ahead of the ambulance therefore keep driving. They pull over in the 11.15 m section, where the corridor is 11.15 − 1.2 − 4.23 = 5.72 m, if it is within 150 m, and otherwise they drive on. Nobody stops for good in the narrow part ahead of the ambulance.
22. **Milestone 7, coverage.** Run `audit` on every published lane, and compare the lane count with the count in the map data. In the current data that is 41 lanes and 68.2 km. No lane point is skipped. Places without an edge are listed by road name and position, and the drive-on rule is used there. Then place a responder in turn on 20 lanes chosen by seed 713. Each travels 300 m or reaches its lane end, and no driver remains `yielded` 60 s after it has gone.
23. **Milestone 7, performance.** In live play, not in the harness, because the harness replaces `performance.now`, call `walk.go(258.817325, -246.919818, 2.061, 0.3)` at noon with ordinary traffic. Record `stats()` over 600 ticks with no responder and then with four on University Avenue. Without one, this item costs at most 0.02 ms a tick on average. With four, it costs at most 0.15 ms on average and 1.0 ms at worst, and uses at most 8 perception probes a tick. It adds 0 draw calls and 0 textures.

The performance limits are chosen to fit beside the driver model inside a 16.7 ms frame. Nothing was timed for them. Before milestone 1, the builder measures one `probe` along 128 m and along 250 m on University Avenue, and lowers the limit of 8 if they do not fit. If a limit on probes delays a sight test, the driver is tested in the next tick, oldest first.

## Out of scope

- Light bars, siren and air horn sounds: `emergency-lights-and-sirens`. Light on buildings: `emergency-light-washes`. Flash limits: `photosensitivity-safeguards`.
- Vehicle models: `paramedic-vehicles`, `fire-apparatus`, `tow-trucks` and `municipal-service-fleet`.
- Calls, units and routes: `emergency-dispatch` and the three response items.
- Police stops, chases and tickets: `traffic-enforcement`, `police-response` and `rules-of-the-road`. Hand signals: `police-traffic-direction`.
- Signal pre-emption: `traffic-signal-cabinets-and-detectors` and `junction-control-and-signal-timing`.
- Ordinary driving: `traffic-driver-ai` and `roundabout-driving`.
- What people on foot and cyclists do at a siren: `pedestrian-yielding-and-near-misses` and `cyclist-traffic-behaviour`.
