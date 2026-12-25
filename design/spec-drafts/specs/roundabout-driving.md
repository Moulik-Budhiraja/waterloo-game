# Driving through roundabouts

## Summary

Every ordinary driver in Waterloo and Kitchener can use a roundabout. They slow down, stop short of the crosswalk for people, look left, wait for a gap, enter, go round counter-clockwise, signal right and leave. At two-lane roundabouts most drivers pick the correct lane, and a few do not. A driver in the wrong lane either takes an exit they did not want or cuts across the car beside them.

About one nervous driver in fifty freezes at the line and lets good gaps go by while the cars behind honk. A few stop inside the ring. Long trucks straddle both lanes. The item is a behaviour handler inside the existing driver service and adds no visible objects of its own.

## References

All web pages were read on 24 December 2026. No gameplay footage was watched or timed for this spec, because it was written on a computer that cannot play video. This item takes no timing from a reference game. GTA V has no yield-on-entry multi-lane roundabout traffic to copy, so real driving studies supply the timings.

- [Region of Waterloo, Roundabouts](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-safety/roundabouts/), undated. Yield to all traffic in the roundabout. Do not change lanes in it. Signal right for a right turn, nothing for straight on, left for a left or U-turn, and always right when leaving. Large trucks straddle the entry lanes. For an emergency vehicle, leave the ring first and then pull over. The three common crashes are failing to yield on entry, rear-end crashes at the entry, and turning from the wrong lane. It also reports a Regional study in which left-turn signals improved yielding.
- [Region of Waterloo design exceptions to the Canadian Roundabout Design Guide](https://www.regionofwaterloo.ca/media/e3mjp3jf/tac_-canadian_roundabout_guide_-_row_design_exceptions.pdf), effective 1 February 2019. The design vehicles are WB-17 and WB-20 tractor trailers. Single-lane rings have a truck apron at least 3.0 m wide. The crosswalk is 12 to 13 m back from the yield bar so that vehicles can wait between them. The Region does not use turbo roundabouts.
- [Region of Waterloo roundabout pedestrian safety pilot](https://www.regionofwaterloo.ca/programs-and-services/roads-and-transportation/road-construction/construction-projects/roundabout-pedestrian-safety-pilot/), 2025 to 2026. It names raised crosswalks or flashing lights at Homer Watson and Block Line, Franklin and Bishop, and Erb, Ira Needles and Erbsville. Use it to know which crossings have changed.
- [Highway Capacity Manual, 6th edition, roundabout headways, summarised by Mike on Traffic](https://www.mikeontraffic.com/hcm-6th-edition-roundabout/), page date not shown. It gives the critical and follow-up headways in the table below.
- [FHWA-SA-15-070, volume II](https://highways.dot.gov/media/11441), September 2015, updated October 2020. The single-lane critical headway has a mean of 4.7 s and a standard deviation of 1.6 s, and site averages run from 3.3 to 6.5 s. Use it for the spread between drivers.
- [MnDOT 2014-04, a two-lane roundabout in Richfield, Minnesota](https://mdl.mndot.gov/index.php/_flysystem/fedora/2023-01/201404.pdf), 2014, with observations from 2010 onward. Per entering vehicle, across three observation periods: failures to yield 0.85 to 1.36%, incorrect lane choice 0.92 to 1.96%, turning violations 0.60 to 1.16% and lane changes in the ring 2.44 to 3.10%. The lane choice and lane change figures were matched to the report's table from extracted text.
- [Turn signal use at two-lane roundabouts in Doha](https://qspace.qu.edu.qa/handle/10576/35550), about 2022, seen as a search extract only. 18% of drivers signalled when leaving. No Ontario rate was found.
- [OpenStreetMap](https://www.openstreetmap.org/#map=18/43.46488/-80.57401), data of 24 December 2026, 16:17 UTC. It gives the position, ring size, lanes and road names of every roundabout, used under Coverage.
- `public/assets/campus.json` and `tools/streets-graham.mjs` in this repository. They hold the ring geometry traced from the City's spring 2026 aerial, used for the test sites.

## Player experience

**Standing at a roundabout.** The player hears tyres and engines rise and fall as cars slow and pull away. A car comes down the leg, slows and stops before the crosswalk if someone is on it. It rolls up to the white line. If nothing is coming, it keeps rolling and enters without stopping. If a car is coming round from the left, it waits with its brake lamps on, and then pulls out behind that car.

Cars in the ring lean slightly, and most show a right indicator after the exit before their own. Some do not, and then the driver waiting at the next entry sits through a gap that turns out to have been free.

**The mistakes.** Every few minutes at a busy two-lane ring something goes wrong. A car in the right lane carries on past the straight-on exit, and the car on its inside has to brake to get out. A car in the left lane that wanted the first exit leaves by the second. A driver sits at the line with an empty ring in front of them. The car behind honks once, then twice, and the first car lurches into the next gap. Now and then a car stops dead inside the ring to let someone in.

**Driving through it.** The player's car counts as traffic like any other. Drivers at the line wait for the player to pass. If the player enters without yielding, cars in the ring brake and honk. If the player sits at the line through a clear gap, the driver behind honks. If the player goes round the wrong way, everybody at the lines stays put. There is no prompt, arrow, score or lane helper.

**Good and bad.** In a good version cars merge at different speeds and waiting times, queues move up one car at a time, and the ring never jams for long. In a bad version cars stop at the line when nothing is coming, take turns as at an all-way stop, let one car at a time use the whole ring, all signal at the same spot, or freeze so often that it looks like a fault.

## Behaviour and numbers

Traits are the ones `traffic-driver-ai` defines, each from 0 to 1: caution `c`, patience `p`, distraction `a` and nerve `n`. Its formulas for `A`, `b`, `T`, `s0`, bend speed, horn and following stay in force. "Middle driver" means 0.5 for all. A car is 4.737 m long, so its centre is 2.368 m behind its nose.

### Parts of a trip through the ring

| Phase | Starts | Ends |
|---|---|---|
| `approach` | 120 m before the entry line, the distance at which route lane changes start | The nose is at the hold point |
| `waiting` | The car rests at the hold point with no accepted gap | A gap is accepted |
| `entering` | A gap is accepted and the car can no longer stop comfortably before the line | The car reaches its merge station |
| `circulating` | The merge station | The diverge station of the chosen exit |
| `exiting` | The diverge station | 5 m past the exit crosswalk, or 20 m past the ring edge where there is none |

The **entry line** is the yield bar at the ring. The triangles painted upstream of a crosswalk are for people on foot and are not the entry line. At the Hagey and Wes Graham ring those triangles are about 58 m from the centre, and the white entry bars are arcs 38.42 m from it (`tools/streets-graham.mjs`). At Hagey and Frank Tompa the triangles lie between the crosswalk and the ring, so there the triangle row, 21.0 m from the centre on drive 5, is the entry line (`tools/streets-junctions.mjs`). The **hold point** puts the nose 0.59 m before the entry line, as at any stop line. The **merge station** is where the path comes within 0.5 m of its ring lane (chosen, because the car is then inside the lane).

### Speed

Ring speed is the smaller of the driver's own speed for that road and the existing bend limit, `√(3.04 × r)` on dry road, where `r` is the lane radius in metres.

| Ring | Lane radius | Bend speed |
|---|---|---|
| Hagey and Frank Tompa, inner and outer | 12.8 and 16.2 m | 6.2 and 7.0 m/s |
| Columbia and Bennington Gate | 17.2 m | 7.2 m/s |
| Ira Needles and Erb | 23.2 m | 8.4 m/s |
| Hagey and Wes Graham, inner and outer | 33.2 and 36.73 m | 10.0 and 10.6 m/s |

The smallest ring in the data has a radius of 6.7 m, which gives 4.5 m/s. The largest has 35.4 m, which gives 10.4 m/s. At the largest ring the driver's own speed usually decides: a middle driver on a 10.9 m/s lane drives 0.932 × 10.9 = 10.16 m/s.

Until a gap is accepted, approach speed is at most `√(2 × b × d)`, where `d` is the distance from the nose to the hold point. A driver may accept a gap once `d` is 25 m or less (chosen, because a middle driver at that distance may still do 12.3 m/s and so need not slow for an empty ring).

### Yielding on entry

A driver looks for the next car that will reach their conflict point and works out its **lag**: the time until its nose gets there at its present speed. An entry into the outer lane conflicts with the outer lane only. An entry into the inner lane conflicts with both, and both must be clear.

The driver accepts when every lag is at least

`need = max(H × (0.7 + 0.6c) − 0.5 − 0.3 × floor(w / 10), tin + 1)` seconds.

- `H` is the critical headway from the table.
- `0.5` s turns a headway, measured nose to nose, into a lag measured after the first car has gone by. A 4.737 m car takes 0.47 s to pass at 10.16 m/s.
- `w` is the time waited in seconds. The 0.3 s reduction for each 10 s and the "clearance time plus 1 s" floor are the existing rules of `traffic-driver-ai`.
- `tin` is the time to drive from the present position to the merge station. From rest it is `√(2D / A)`, where `D` is that distance. On a slippery road use `min(A, 0.5 × amax)` in place of `A` (chosen, to leave half the grip for steering).

| Entry | Critical headway `H` | Follow-up time `F` |
|---|---|---|
| One entry lane, one ring lane | 4.990 s | 2.609 s |
| Two entry lanes, one ring lane | 4.550 s | 2.536 s |
| One entry lane, two ring lanes | 4.320 s | 2.536 s |
| Two by two, left lane | 4.650 s | 2.667 s |
| Two by two, right lane | 4.320 s | 2.536 s |
| Bypass that joins one lane, or two lanes | 4.990 or 4.320 s | 2.609 or 2.536 s |

These are the capacity manual's values. The factor `0.7 + 0.6c` is chosen. It runs from 0.7 to 1.3, so the one-lane headway runs from 3.49 to 6.49 s, close to the 3.3 to 6.5 s range of site averages. A ring with three lanes uses the two-lane values for each pair of lanes.

**Checked at the limits.** At the south entry of the Hagey and Wes Graham ring, outer lane, `D` is 7.00 m. The table shows that every result leaves room behind the entering car.

| Caution | `A` | `tin + 1` | From `H` | `need` | Speed after `need` | Gap ahead of a car at 10.16 m/s |
|---|---|---|---|---|---|---|
| 0 | 2.44 m/s² | 3.40 s | 2.52 s | 3.40 s | 8.3 m/s | 4.7 m |
| 0.5 | 1.97 m/s² | 3.67 s | 3.82 s | 3.82 s | 7.5 m/s | 5.0 m |
| 1 | 1.50 m/s² | 4.06 s | 5.12 s | 5.12 s | 7.7 m/s | 10.3 m |

The gap is `A × need² / 2 − D − 2.368`. The circulating driver eases off instead of braking for the full following distance. For 4 s after a car enters ahead, braking is limited to the larger of 1.5 m/s² and `1.2 × Δv² / (2 × (gap − 1.5))`, up to the normal limit. In the worst row, the middle one, that formula gives 1.2 × 2.64² / 7.0 = 1.2 m/s², so 1.5 m/s² applies. If the gap is 1.5 m or less, the normal hard braking rule applies. The easing values are chosen.

**Order of cars.** Cars in the ring always go before cars at a line. Two entries never compete, because each only looks at its own conflict point. Consecutive cars from the same lane cross the line at least `F × (0.85 + 0.3c)` seconds apart. Each one must accept its own gap.

**Commitment.** The timeline runs from the decision to accept.

1. At 0 s the driver releases the brake. There is no added reaction time, because the critical headway already contains it.
2. Until the nose crosses the line, the driver cancels if a car they had not seen would arrive in less than `tin + 0.3` s and they can stop before the line at 4 m/s² or less. The event is `aborted`, and they return to `approach` or `waiting`.
3. Once the nose crosses the line the entry is final. The event is `entered`. The driver never stops to give way to an entering car after this, apart from the rare ring stop below.
4. At the merge station the event is `merged`.

**Seeing.** A driver uses the sight rules of `traffic-driver-ai`, and in `approach` or `waiting` also takes a second look with the same 55° half-angle, centred 90° to the left of the car (chosen). The two looks cover from 55° right to 145° left. One look centred 60° left would end at 115°. At the outer hold point of the south entry at Hagey and Wes Graham, worked out from the lane data, a car with a lag of 1.5 to 4 s is 119 to 128° to the left, so a single look would miss it. Each look is a `probe` with an observer pose whose `yaw` is turned. A mound, building or truck can hide part of the ring. The built probe sees through car windows but not through car bodies. If a vehicle in the next entry lane hides the upstream arc, the driver treats the hidden arc as occupied. A driver with `a` above 0.6 goes when that neighbour goes. That limit is chosen.

**Long waits.** After a driver has waited 45 s, the nearest circulating driver at least 2 s away with `p` of 0.5 or more slows to 70% of ring speed until the waiting car has entered. This happens once per waiting car. The values are chosen, so that no lawful wait reaches the 90 s limit of the traffic test.

**Failing to yield.** Each entry draws a failure with probability `0.002 + 0.03a²`. That is 0.2% at the least, 3.2% at the most and 1.2% on average over evenly spread `a`, inside the measured 0.85 to 1.36%. A failing driver does not notice the nearest circulating car. The driver of that car reacts by the normal hard braking and horn rules. See "Contacts" for the outcome.

### People at the crosswalks

People on foot are judged by the rules of `traffic-driver-ai`. This item adds where cars wait.

- On the way in, a driver deals with the crosswalk first and looks for a gap in the ring second.
- A driver enters the space between crosswalk and entry line only if the whole car plus 1 m fits, which is 5.74 m. With the Region's 12 to 13 m, one car fits, and a second waits before the crosswalk.
- On the way out, a driver checks the exit crosswalk before the diverge station. If someone is on it and the exit has 5.74 m free before the crosswalk, the car leaves the ring and waits there. Otherwise it waits in the ring, and the wait is lawful.

### Choosing a lane

The loop record says which exits each entry lane may use. Where no arrows are recorded, the rule at a two-lane entry is: the right lane may go right or straight on, and the left lane may go straight on, left or round to the start. If the ring or the exit has one lane, the record decides which lanes exist there.

A driver chooses at 120 m. If both lanes are allowed, they take the one with fewer cars, and the right lane on a tie. The change uses the existing lane change rule. From the crosswalk to the exit no planned lane change happens.

**Wrong lane.** At a two-lane entry where the lane matters, each driver draws a wrong choice with probability `0.005 + 0.03a²`. That is 0.5 to 3.5%, and 1.5% on average, inside the measured 0.92 to 1.96%. A driver forced into the wrong lane by a queue in the last 20 m counts the same way, without a draw.

What happens next depends on caution, and the driver decides at the merge station:

| Case | `c` of 0.5 or more | `c` below 0.5 |
|---|---|---|
| In the right lane, wants left or round | Takes the straight-on exit and gets a new route | Stays in the outer lane past the straight-on exit, crossing in front of any inner car that is leaving |
| In the left lane, wants the first exit | Takes the straight-on exit and gets a new route | Cuts across the outer lane to the first exit |

Before crossing, the driver checks beside and behind. They notice a car there with probability `1 − 0.5a`, which is 0.5 to 1. If they notice it, they slow by at most 2.0 m/s² and go behind it. If they do not, the other driver has to brake. The case is split at 0.5 (chosen), which makes about 0.75% of entering drivers turn from the wrong lane. The measured range is 0.60 to 1.16%.

**Lane changes in the ring.** Any other driver in a two-lane ring changes lane once with probability `0.01 + 0.045a²`. That is 1 to 5.5%, and 2.5% on average, against 2.44 to 3.10% measured. It uses the existing safe lane change test and never moves the driver out of a lane that serves their exit.

**Missed exit.** A driver whose lane may continue past their exit misses it with probability `0.005 + 0.015a²`, which is 0.5 to 2% (chosen). They go round once more. After two laps a driver takes the next exit their lane allows and gets a new route.

### Signals

| Movement | On approach | In the ring |
|---|---|---|
| First exit | Right from `max(30, 3v)` m before the line | Right until out |
| Straight on | None | Right for the exit |
| Left or round | Left from `max(30, 3v)` m before the line | Left, then right for the exit |

The exit signal starts at the diverge station of the exit before the driver's own. If that is less than 1.0 s ahead of their own diverge station, it starts at the merge station. It stops by the existing rule, once the heading is within 0.14 rad of the exit lane and the car is 5 m past.

Each signal is given with probability `0.85 − 0.35a − 0.15(1 − c)`. That is 0.35 for a distracted, careless driver, 0.85 for the opposite and 0.60 on average. The rates are chosen, because no Ontario count was found. They sit above the 18% measured in Doha because the Region teaches the signal and the handbook requires it. Approach and exit signals are drawn separately. One driver in 200 (chosen) leaves the right signal on by mistake and does not exit.

**Reading a signal.** A waiting driver with `c` of 0.7 or less treats a car as leaving when its right signal has been on for 0.8 s and its next exit comes before the waiting driver's conflict point. A more cautious driver waits until the car actually turns out, which means that it is 1.0 m outside its ring lane or 0.14 rad off the ring direction. Everybody uses that second test for a car with no signal. These limits are chosen.

### Freezing

**At the line.** A driver draws once per trip through a ring, on first reaching 10 m before the hold point. The probability is `0.10 × (1 − n)² × (0.25 + 0.75q) × m`. Here `m` is 1 at rings with two or more lanes and 0.5 at one-lane rings. Pressure is `q = 0.6 × min(1, N / 8) + 0.4h`, where `N` is the number of cars that passed the entry in the last 20 s and `h` is 1 if someone behind has honked in the last 5 s, otherwise 0.

The result is 0 for `n` = 1, 10% for `n` = 0 in a full, noisy two-lane ring, and 2.1% on average at `q` = 0.5. At 500 entries an hour that is about ten an hour, so a player who watches a busy ring sees one in about six minutes. No source gives a rate, so the constants are chosen for that result.

A frozen driver stops at the hold point and refuses every gap for `6 + 14(1 − n)` s, which is 6 to 20 s, counted from coming to rest. The brake lamps stay on. In four cases out of ten the car also lurches halfway through that time: it rolls 0.5 m in 1.4 s and stops again. Its nose is then still 0.09 m before the line.

The freeze ends in one of these ways:

1. **Time runs out.** The driver needs `need + 2` s for the next 25 s and then `need`.
2. **One honk from behind.** It adds 3 s, once.
3. **A second honk.** The freeze ends 1.0 s later, and the driver takes the first gap of `tin + 1` s or more.
4. **45 s after stopping.** The freeze ends whatever else has happened.

All these values are chosen. The driver behind honks by the existing times of `2.5 + 6p` s and then 4 s later, counted from the first acceptable gap the frozen driver refused. Those honks arrive with `traffic-driver-ai` milestone 5.

**In the ring.** One freeze in six (chosen) happens in the ring instead. The driver enters normally and then stops with braking `b`, with the nose 4 m before the next entry's conflict point, only if a car is waiting at that entry. They wait `2 + 3(1 − n)` s, which is 2 to 5 s, and drive on. The waiting driver may enter if the stopped car stays below 0.3 m/s for 1 s.

### Keeping the ring moving

- A driver does not enter if a stationary car stands within 7 m after the merge station in the same lane.
- A ring lane holds at most `floor(length / 8) − 1` cars, and at least one. The 208.6 m inner lane at Hagey and Wes Graham takes 25. The smallest ring is 42 m long and takes 4. The 8 m is chosen as one car, a 2.04 m gap and 1.2 m of margin.
- If every car in a ring stays below 0.3 m/s for 10 s, the car nearest a clear exit goes first. A driver whose exit has been blocked for 30 s takes the next exit that is clear and gets a new route. Both times are chosen.
- Nobody reverses, turns round or passes between the approach crosswalk and the exit crosswalk. The steps for getting unstuck in `traffic-driver-ai` start at 45 s for a car behind a frozen driver, and only outside that area. Its rule that the driver with the lowest ID reverses after a 6 s jam does not apply at a registered ring.

### Long vehicles

A vehicle over 9 m long uses both lanes of a two-lane entry and ring. It moves to the middle 40 m before the line. Other drivers do not pull up beside it from there to its exit and stay at least 5 m behind it. It adds 1.0 s to `need`. Its sideways limit is 1.5 m/s² instead of 3.04, which gives 7.2 m/s at 34.97 m radius. The lengths, distances and limit are chosen, and the straddling follows the Region's advice.

The rear wheels cut in by `(R − √(R² − K²)) × (1 − e^(−Rφ/K))`, where `R` is the front path radius, `φ` the angle travelled in radians, and `K²` the sum of the squared wheelbases. The wheels may use the apron at no more than 4 m/s (chosen). The body must stay 0.3 m outside the raised island. If it cannot, or if `R` is not larger than `K`, that movement is closed to the vehicle. `navigation.prohibit(actor, id)` bans one edge for one driver, whichever entry they use. So the handler bans the exit's turn edge only once the driver's entry is known, keeps the release function that `prohibit` returns, and calls it when the vehicle leaves the ring. It never asks twice for the same edge, because a duplicate throws an error.

A test truck with wheelbases of 5.5 and 12.0 m has `K` = 13.2 m. At Hagey and Frank Tompa its outer path is 16.2 m, so its full cut-in is 6.8 m. Going straight on, 1.73 rad, it cuts in 6.0 m. Its inner side, with a half width of 1.3 m, is then 8.9 m from the centre. The limit is 8.04 + 0.3 = 8.34 m, so it fits. Turning left, about 3.3 rad, it cuts in 6.7 m and reaches 8.2 m, so that movement is closed.

### Contacts

Two cars that touch are handled by the physics and crash rules that apply everywhere. Both bodies move, both drivers judge the crash, and the damage is recorded.

A failure to yield or an unnoticed neighbour must not cause crashes at an absurd rate. When the handler predicts that the other driver cannot stop in time, it asks `allowContact(event)`. By default that answers yes for 1 in 100 draws. Otherwise the driver at fault notices 1.2 s before contact and brakes as hard as the tyres allow. The other driver brakes as well. At 500 entries an hour, with a conflict present in three of ten, contact from failing to yield is allowed 500 × 0.012 × 0.3 × 0.01 = 0.018 times an hour, or once in 55 hours at one ring. The values are chosen until `resident-crash-rates-and-causes` supplies its own answer. The player never gets this protection: when the player pulls out in front of a car, only that car's own braking helps.

### Random draws

Each draw is `seed(residentId + '/' + tripId + '/' + loopId + '/' + visit + '/' + name) / 2³²`, using the existing `seed` function of `src/things/resident-model/index.ts`. `visit` counts rings on this trip. `tripId` must stay the same when the route is planned again. A route revision will not do, because `navigation` raises it on every new plan and a driver who took a wrong exit would then draw again. `traffic-driver-ai` does not name a trip ID yet, so milestone 1 agrees one with it. The same driver on the same trip always makes the same mistake, whatever the frame rate.

## States and edge cases

- **The driver is stunned, flees, chases or brakes hard.** Those states win, as in `traffic-driver-ai`. The handler drops its claim on the gap and its hold point. When the state ends, it works out the phase again from the car's position: before the line is `approach`, in the ring is `circulating`.
  Hard braking above today's 5.12 m/s² needs `traffic-driver-ai` milestone 3, and fleeing and chasing need its milestone 6.
- **A fleeing driver** may enter without yielding. Others react to them as to any car.
- **The player drives in the ring.** The car is judged by its position and speed. No signal from the player counts unless the player's car has a lamp on.
- **The player goes the wrong way.** A car moving against the ring at more than 2 m/s for 1 s closes the ring. Waiting drivers stay. Cars in the ring stop and use the hazard horn once. The ring opens 2 s after the car has left or stopped. The values are chosen.
- **The player or a parked car blocks the ring.** Cars stop behind it. In a two-lane ring they may change lane by the existing pass rule. In a one-lane ring they wait, and no more cars enter once the ring is at its limit.
- **The player waits at a line for no reason.** The driver behind honks by the freezing rule, counted from the first gap that a middle driver would have taken.
- **A person walks into the ring or onto the island.** The person rules apply. A person on the raised island is outside every lane and stops nobody.
- **A cyclist in the ring** counts as a circulating vehicle. Drivers follow and never pass inside the ring.
- **An emergency vehicle with its siren on within 60 m.** Drivers at a line do not enter. Drivers in the ring go on to their exit and stop 20 m beyond the exit crosswalk. The distances are chosen. `yielding-to-emergency-vehicles` takes over this rule when it is built.
- **Snow, ice and rain.** Bend speed, following distance and braking come from `traffic-driver-ai`. On ice `amax` is 1.47 m/s², so a middle driver accelerates at 0.735 m/s². `tin` at the 7.00 m entry becomes 4.36 s and `need` becomes 5.36 s.
- **Night.** Sight range falls as in `traffic-driver-ai`. Headlamps do not change a decision.
- **The route changes while circulating.** The new exit applies if its diverge station is still at least `v² / 4` m ahead. Otherwise the driver goes round again.
- **The route answer is late or missing.** The driver takes the straight-on exit and asks again. They never stop in the ring to wait for an answer.
- **An answer from an old route revision** is ignored.
- **The exit is closed or its page is not loaded.** The exit counts as blocked. The driver takes the next one.
- **A ring crosses the edge of a loaded page.** The ring belongs to the page that contains its centre. If any part of it is not loaded, no new car enters. Today no off-screen owner exists for ordinary cars: `Traffic.transfer` in `src/traffic.ts` freezes cars on unloaded 256 m areas and returns them unchanged. The handler keeps their phase, lane, exit and lap count with them. After `traffic-driver-ai` milestone 7, it hands these to the off-screen owner. The whole Hagey and Wes Graham ring lies in one streaming page, `-3_-5`.
- **The driver leaves the seat or is pulled out.** The claim is released at once, and the car becomes an obstacle.
- **A loop record is replaced while cars are in it.** Cars inside finish on the old record. New cars use the new one. The old record is freed when its last car leaves.
- **A loop record is invalid.** It is reported once in `stats()`, and the junction keeps the old `Crossings.reserve` behaviour. Other rings are not affected, but only if the handler catches the error itself. In `src/things/feature-modules/index.ts`, an error thrown in `setup` stops every feature and the map, and one thrown in `update` ends this feature and all that require it for the session. So each record is checked inside its own `try` and `catch`, in both places. If no record is valid, the feature starts with no rings.
- **Saving.** Nothing is saved. Traffic is made again on load, as today.
- **Pause and low frame rate.** All times use game time. A decision that is late is made once.

## Interfaces

### What this item provides

Code goes in `src/things/roundabout-driving/`, and tools in `tools/things/roundabout-driving/`. The service is `RoundaboutDriving`:

- `loops()` returns the loop records in use, with their source and any fault.
- `state(driverId)` returns the loop, phase, entry lane, exit, lap, wrong-lane flag, freeze time left and present `need`, or `undefined`.
- `circulating(loopId)` returns the cars in the ring in order, with lane, station and signal.
- `freeze(driverId, seconds)` makes a driver freeze at the next line, for `job-driving-instructor`. The 45 s limit still applies.
- `setContactRule(owner, fn)` replaces `allowContact`, for `resident-crash-rates-and-causes`.
- `on(name, handler)` reports `waiting`, `entered`, `aborted`, `merged`, `refused`, `failedToYield`, `wrongLane`, `frozen`, `lurched`, `unfrozen`, `ringStop`, `signalled`, `lapped`, `wrongExit`, `exited`, `blocked` and `leftRing`. `leftRing` fires when a car's centre passes the curb of the island or the outer curb, so that `roundabout-signs-and-islands` can tell a car that has missed the circle.
- `stats()` returns counts, faults and milliseconds.

No wishlist item lists this one as a dependency. The items named above are the ones whose entries mention roundabouts or crashes.

**Test controls** are on `walk.roundaboutQA`, which exists only on localhost with `?qa`, as `navigationQA` does today. The milestone that delivers each one is in brackets. Milestone 1 also calls `registerCapture('roundabout-driving', {prepare, ready, target, observe, dispose})`. Its `prepare` reads the case's fixture data once, calls the same controls and schedules later events in game time.

- `site(name)` builds a frozen private site from stored test data. It adds its own lanes to `traffic.lanes`, sets `traffic.junctions = new Crossings(traffic.lanes)`, and restores both when cleared (1).
- `enter({leg, lane, exit, traits, at, draws, length})` places a driver at a distance `at` in metres before the hold point. `draws` fixes any named draw (1).
- `trace(id)` records position, speed, phase, lamps and lags on every tick (1).
- `ring({lane, speed, headway, count, signal, exit})` places cars that circulate at a constant speed and do not react (2).
- `person({leg, side, at})` puts a person on a crosswalk (2).
- `sample(count)` makes that many sets of draws without a world and returns the totals (3 to 5, as each draw is added).
- `playerCar({lane, speed, reverse})` moves the player's car along the ring (6).

### What this item needs

| Item | What is used | State, and what to do meanwhile |
|---|---|---|
| `traffic-driver-ai` | `registerBehaviour`, `Drivers.get`, `near`, `on`, traits, lane changes, horn, braking, `walk.driversQA.route` | Specified, not built. Milestones 1 to 4 here need its milestones 1, 2 and 4, and its 3 for braking above 5.12 m/s². Milestone 5 here needs its 5, milestone 6 needs its 3 and 6, and milestone 7 needs its 7. |
| `roundabouts` | A loop record for each ring, described below | No spec yet. Use the fallback below. |
| `navigation` | Route, `project`, `prohibit`, turn edges into and out of each ring lane | Built. The driving graph has a lane each way on Wes Graham Way's east leg, but no turn edge joins it to the ring. It has no Frank Tompa Drive lane. `Traffic` has neither street. |
| `rules-of-the-road` | `evaluate` says that a circulating car goes first, and `observe` reports offences | Not built. Use the rule in this spec. |
| `perception` | `probe` with the `range` that `traffic-driver-ai` adds | Until then use distance and angle without sight lines. |
| `vehicle-lights` | Indicators | Current `blinker` field |

The handler receives a driver and the time and returns a speed limit, a hold station or none, an indicator, a lane request, a sideways offset, whether the wait is lawful, and an unstuck delay. The delay is separate because a lawful wait stops both honks and unstuck steps, while the car behind a frozen driver must honk but not reverse or pass before 45 s. `traffic-driver-ai` does not yet say what a handler returns. If the built `registerBehaviour` uses another shape, adapt to it and keep these meanings.

**Loop record.** It has an ID, the centre, a class (`yield` or `circle`), ring lanes with closed paths and widths, the radii of the apron and raised island, and the legs in counter-clockwise order. Each leg has its road name, entry lanes with path, entry line, merge station, crosswalk and permitted exits, exit lanes with diverge station and crosswalk, and any right-turn bypass. Each value is marked surveyed or inferred.

**Fallback.** `tools/things/roundabout-driving/loops.mjs` builds records for loaded rings from `campus.json` and stored OpenStreetMap ways. The repository holds no OpenStreetMap roundabout ways today, so milestone 1 first saves a dated snapshot of them. The tool takes painted bars as entry lines, or the triangle row where that lies at the ring, as at Hagey and Frank Tompa. Without paint, it puts the line 1.7 m outside the outer lane's centre line, the distance at Hagey and Wes Graham (38.42 − 36.73 = 1.69). It marks these values inferred. It never draws a path across the island. When `roundabouts` publishes a record with the same centre within 5 m, that record replaces the fallback.

The sources disagree about Hagey and Wes Graham. The game's aerial tracing has two concentric lanes and no dividing stripe. OpenStreetMap and the City's road table both say one lane. `roundabouts` decides. The rules here read the record, and the test site keeps its own frozen copy, so either answer works.

### Who decides

- **Entry.** This handler decides when to go. In `src/junctions.ts`, `Crossings.reserve` ranks a car by arrival time and priority today, so an entering car can win against one in the ring. At a registered ring, `queue` must not rank. It only confirms that the exit has room.
- **Merged zones.** `junctions()` joins conflict ranges that are less than 11.2 m apart into one reservation. In a ring that can lock the whole circle for one car. Ranges that belong to a registered ring are left out of that step, and the capacity rule above replaces it. All other junctions keep it. `Traffic` builds `Crossings` once, in its constructor, before any feature starts. So the handler builds a new `Crossings` and assigns it to `traffic.junctions` whenever the set of registered rings changes, and repeats the constructor's `entries` step for signalled arms. Grants are worked out again on every tick, so none are lost.
- **Signals.** Rings return no signal group. A signalled crosswalk on a leg, such as at Ira Needles and Erb, is still obeyed through `traffic.signals`.
- **People, horn, crash and flight.** `traffic-driver-ai` decides, with the additions above.

The callers of `Crossings` are the traffic loop, `tools/things/navigation/lanes.mjs` through `Traffic`, and `tests/traffic.test.mjs`. `Lane.line.stops` keeps its present codes, because entry lines are in the loop record and not in that list. `tests/graham.test.mjs` tests paint and curbs and must pass without change.

## Coverage

The OpenStreetMap data has 83 loops inside the two cities, 38 in Waterloo and 45 in Kitchener. Of these, 1 is proposed, 4 are service loops and 4 are tagged `circular`. The other **74 are public roundabouts**:

| Ring lanes | Loops |
|---|---|
| One lane all the way | 25 |
| Two or more lanes all the way | 28 |
| Two or more lanes on part of the ring | 5 |
| No lane tag | 16 |

So 33 of 74 have multi-lane sections, which is how the game reflects a region known for them. The claim that no other part of Ontario has more was not verified and changes no rule. Loops with no lane tag use one lane until `roundabouts` says otherwise. The four `circular` loops use the `circle` class: they have the same direction and speed, and a driver yields by this spec's rules only where a yield sign or bar is recorded.

**Named places.** Columbia Street West at Bennington Gate and Chancery Lane is centred at (−2590, 569), with a radius of 17.2 m, four legs, two-lane approaches and a ring that is two lanes for 57% of its length. Ira Needles Boulevard has seven two-lane rings from north to south:

| Cross street | Centre, metres east and south | Radius |
|---|---|---|
| Erb Street West and Erbsville Road | (−2360, 2630) | 23.2 m |
| Thorndale Drive | (−1887, 3136) | 20.3 m |
| University Avenue West | (−1458, 3663) | 20.8 m |
| The Boardwalk | (−1313, 3846) | 22.0 m |
| Victoria Street South | (−894, 4574) | 19.4 m |
| Highland Road West | (−868, 5219) | 20.5 m |
| Highview Drive and Trussler Road | (−879, 6141) | 21.4 m |

**Loaded today.** Three rings lie within the current ground data, which runs from −1792 to 1792 m east and −1536 to 1792 m south. The playable area is smaller, about 1300 m around (−21, 31) (`src/geo.ts`). The north-west half of Hagey and Wes Graham is outside it, so a player cannot drive that whole ring today. Hagey and Wes Graham is at (−640.35, −1110.24), and Hagey and Frank Tompa at (−495, −814). Laurelwood and Westmount is at (−1660, −727), outside the playable area, and the map has no road there yet. In `Traffic`, only Hagey Boulevard has lanes at the first two, so no two cars conflict in them today. Bennington Gate and Ira Needles are outside the map until it grows.

No place needs its own code. A ring starts working when its record and lanes load.

## Art direction

This item's budget is zero new models, triangles, draw calls and megabytes of texture. It shows only through parts that other items own: indicators, brake lamps, wheel angle, body lean and horn. The ring, apron, islands, paint and planting belong to `roundabouts`. Cars at any distance use the picture rules of the vehicle items, and no decision depends on the distance from the player.

## Milestones

```json
[
  {"title": "Drive round a ring correctly", "goal": "Loop records and the test sites exist, and a lone driver approaches, enters, goes round counter-clockwise at the bend speed and leaves by the right exit, with the old junction ranking switched off at registered rings."},
  {"title": "Yield on entry", "goal": "Drivers wait at the entry line for cars in the ring, accept gaps by caution and waiting time, follow each other in one at a time, deal with crosswalks first and sometimes fail to yield."},
  {"title": "Signal and read signals", "goal": "Drivers signal on approach and before their exit at the stated rates, and waiting drivers use those signals to decide when to go."},
  {"title": "Right and wrong lanes", "goal": "Drivers choose the lane for their exit at multi-lane rings, and a few choose wrongly and then take another exit, cut across, change lane in the ring or go round again."},
  {"title": "Freeze in panic", "goal": "Nervous drivers freeze at the line or stop in the ring, the cars behind honk, and the freeze always ends."},
  {"title": "Trucks, the player and blocked rings", "goal": "Long vehicles straddle lanes and use the apron, drivers cope with the player going the wrong way or blocking the ring, weather and sirens change behaviour, and a full ring clears itself."},
  {"title": "Every roundabout in both cities", "goal": "Every loaded public ring uses this behaviour in live traffic, rings outside the map are listed with their reason, and handover to off-screen traffic keeps each car's place in the ring."}
]
```

## Acceptance checks

None of these checks has been run, and none can be set up today: the handler, its fixture, `walk.roundaboutQA` and `traffic-driver-ai` do not exist. What exists now is the capture harness, `Traffic`, `Crossings`, the ground and the north and south lanes at both rings. Each check needs the test controls marked with its milestone or an earlier one. The expected values were worked out from the rules above and the lane data.

**Common setup.** Use capture harness cases on Ralph with `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, `viewport` [960, 540], 60 ticks a second and `wait` for game, fonts, terrain and pose. The `roundabout-driving` fixture clears other cars and residents. All traits are 0.5 unless stated. All draws are forced to "no mistake, signals given" unless stated. Positions are metres east and south. The harness rejects a player `pose` outside the playable area, so every case, including wide views, uses the player pose given for its site. A case cannot call test controls while it runs. The fixture schedules every later event, such as a person leaving or an exit opening. "Repeat" and "then" mean a further case or a further scheduled step.

**GRAHAM** is the frozen site at Hagey and Wes Graham, centre (−640.35, −1110.24). It has closed ring lanes at 33.2 and 36.73 m and a lane speed of 10.9 m/s. The south entry uses `campus.json` drives 6 (inner) and 7 (outer), and the north entry uses drives 4 and 5. The checks use the south entry, because the north-west half of the ring is outside the playable area. The builder adds an east exit, an east entry and a west exit through the painted marks listed in `tests/graham.test.mjs`. Stations on the south entry:

| Lane | Entry line | Car centre at the hold point | Merge station | `D` |
|---|---|---|---|---|
| Outer, drive 7 | 707.98 m | 707.98 − 0.59 − 2.368 = 705.02 m | 712.02 m | 7.00 m |
| Inner, drive 6 | 708.92 m | 705.96 m | 719.25 m | 13.29 m |

- **Player view:** the player stands on the grass at (−599.7, −1084.5), yaw 0.863, pitch 0, facing the south entry and the ring. The normal player camera follows. Ground height is 17.93 m. In the ground and collision data this point is dry and clear, and the ground does not hide the entry line.
- **Wide view:** a fixed camera `at` [−640.35, 93.1, −1035.24], `angles` [0, 0.779], looking north and down at the ring from 75 m above the ground.

**TOMPA** is the frozen site at Hagey and Frank Tompa, centre (−495, −814), with ring lanes at 12.8 and 16.2 m. The north entry, outer lane, is drive 5: entry line 466.95 m, hold 463.99 m, merge 475.20 m, `D` 11.21 m. The player stands on the grass at (−470, −800), ground height 14.81 m, in every TOMPA case.

1. **Milestone 1, player view, GRAHAM.** `enter` a driver in the south entry, outer lane, 60 m before the hold point, going to the north exit. The car does not stop. It passes to the player's left and curves away along the near side of the ring. It never exceeds 10.26 m/s (10.16 plus 0.1), and its sideways acceleration stays at or below 3.14 m/s².
2. **Milestone 1, wide view, GRAHAM.** Send one driver from the north entry, inner lane, to the south exit, and then one from the south entry to the north exit. Both go counter-clockwise. The first passes west of the centre and the second passes east. Neither centre comes within 32.7 m of the ring's centre.
3. **Milestone 1, edge case, TOMPA.** Send a driver round to the start in the inner lane. Speed in the ring stays at or below √(3.04 × 12.8) = 6.24 m/s plus 0.1. The car leaves by the north exit after less than one lap. Then start a case whose GRAHAM record has no merge station: startup finishes, `stats()` reports one fault, and the TOMPA driver still completes its trip.
4. **Milestone 2, player view, GRAHAM.** `ring` places outer cars at 10.16 m/s with a headway of 3.8 s. A driver waits in the outer lane at the hold point. When a car's tail has passed, the next lag is 3.8 − 0.47 = 3.33 s. The floor is `√(2 × 7.00 / 1.97) + 1` = 3.67 s. The driver never enters in 40 s, and the nose stays 0.59 to 1.04 m before the line.
5. **Milestone 2, player view, GRAHAM.** Repeat with a headway of 4.6 s and the driver released to decide just after a tail has passed. The lag is 4.13 s, above the needed 4.32 − 0.5 = 3.82 s. The driver starts within 0.2 s and nothing touches. Make the next car a normal middle driver at 10.16 m/s: it brakes at no more than 1.6 m/s² in the 4 s after `merged`.
6. **Milestone 2, wide view, GRAHAM.** Queue five drivers in the outer lane with an empty ring. They cross the line one at a time, 2.54 to 3.3 s apart. Then use outer ring cars 4.6 s apart, which leave a lag of 4.13 s. A driver alone in the outer lane enters. A driver alone in the inner lane does not, because it needs at least `√(2 × 13.29 / 1.97) + 1` = 4.67 s. Then place both side by side. The inner driver still waits. The outer driver enters only when `trace` shows that it saw the next ring car, because the inner car can hide the ring from it.
7. **Milestone 2, edge case, GRAHAM.** Set `c` to 0 and then 1, with one ring car. Release each driver to decide at a lag of 3.6 s. The first needs 3.40 s, or up to 3.47 s when resting 1.04 m from the line, and enters. The second needs 5.12 s and waits. Then put a `person` on the south entry crosswalk with a clear ring, and have the fixture remove them after 10 s: the driver stops before the crosswalk and enters only after the person has left. Then force a failure to yield with a ring car 1.5 s away and `allowContact` false: `failedToYield` fires, the ring car brakes, and nothing touches.
8. **Milestone 3, player view, GRAHAM.** A driver goes from the south entry, inner lane, to the north exit. No lamp shows on approach. The right lamp starts within 0.2 s of passing the east exit's diverge station, which `loops()` prints. The north diverge station is at −83.8°, measured from east towards south. If the builder puts the east one at 2.5°, the lamp is on for 86.3° × π / 180 × 33.2 = 50.0 m, or 5.0 s at 10.05 m/s, before the exit. Repeat with the signal draw forced to "none": no lamp lights.
9. **Milestone 3, wide view, TOMPA.** Camera `at` [−495, 60, −774], `angles` [0, 0.838]. One ring car travels in the outer lane at 7.0 m/s and leaves by the north exit. A driver waits at the north entry, outer lane, and is released to decide when the car's lag is 4.2 s, below the needed `√(2 × 11.21 / 1.97) + 1` = 4.37 s. If the car has signalled for 0.8 s, the driver starts within 0.2 s. If it has no signal, the driver starts at least 0.6 s later than that, once the car has turned out.
10. **Milestone 3, edge case, TOMPA.** Repeat the signalled case with `c` = 0.8: the driver waits for the car to turn out. Repeat with `c` = 0.5 and a car that signals and does not leave: the driver aborts before the line, or enters and the ring car brakes, and nothing touches. Then `sample(10000)` with evenly spread traits: 5,850 to 6,150 exit signals. The expected value is 0.60 × 10,000 = 6,000, and three standard deviations are 147.
11. **Milestone 4, player view, GRAHAM.** Send a driver with `c` = 0.8 from the south entry into the outer lane with the wrong-lane draw forced and the west exit as destination. The driver leaves by the north exit, `wrongExit` fires, and a new route is requested. The car never crosses the inner lane.
12. **Milestone 4, wide view, GRAHAM.** Repeat with `c` = 0.2. A second driver enters beside it in the inner lane, going to the north exit. With "noticed" forced, the outer driver slows by no more than 2.0 m/s², lets the inner car out ahead, and goes on to the west exit. With "not noticed" and `allowContact` false, the inner car brakes and nothing touches.
13. **Milestone 4, edge case, GRAHAM.** Force a missed exit for an inner-lane driver going from the south entry to the north exit. The driver makes one more lap of 2π × 33.2 = 208.6 m, which takes 20 to 24 s, and then leaves. Force it every time: the driver takes an allowed exit after two extra laps. Then `sample(10000)` with evenly spread traits: 113 to 187 wrong lanes, against 150 expected, and 87 to 153 failures to yield, against 120 expected.
14. **Milestone 5, player view, GRAHAM.** The ring is empty. Force a freeze at the line for a driver with `n` = 0.1 in the outer lane, with no lurch and nobody behind. The car rests for 6 + 14 × 0.9 = 18.6 s, within 0.3 s, with its brake lamps on, and then enters.
15. **Milestone 5, wide view, GRAHAM.** This check needs the queue honks of `traffic-driver-ai` milestone 5. Repeat with a middle driver stopped behind. The honks come 5.5 s and 9.5 s after the frozen car stops, each within 0.2 s. The frozen car starts at 10.5 s, within 0.3 s. The follower does not reverse or pass. Repeat with `p` = 0.9 behind: there is no honk, and the car starts at 18.6 s.
16. **Milestone 5, edge case, GRAHAM.** Force the lurch: the car rolls 0.5 m, within 0.1 m, and its nose stays behind the line. Force a ring stop with `n` = 0 and a driver waiting at the east entry: the car stops for 5 s, within 0.3 s, and drives on. With nobody waiting there, it does not stop. Call `freeze(id, 300)`: the freeze ends 45 s after the car stopped. Then `sample(10000)` with evenly spread traits, `q` = 0.5 and `m` = 1: 165 to 251 freezes, against 208 expected.
17. **Milestone 6, player view, GRAHAM.** `enter` a test body 16.5 m long and 2.6 m wide, with wheelbases of 5.5 and 12.0 m, from the south entry to the north exit. It takes the middle of the entry and holds a front radius of 34.97 m, within 0.4 m, at no more than 7.3 m/s. A car behind it stays at least 5 m back and does not pull up beside it. `loops()` shows the left turn closed to this body at TOMPA and open at GRAHAM.
18. **Milestone 6, wide view, GRAHAM.** `playerCar` drives the outer lane backwards round the ring at 5 m/s, with a driver waiting at the north and south entries. The fixture moves the car, because the north-west half of the ring is outside the playable area and a player cannot drive all of it today. Neither driver enters while the car moves. The fixture takes the car away, and the first driver enters 2 to 3 s later. Then park the player's car across the outer lane at the east side and send 40 drivers: the inner lane keeps moving, and no lane holds more cars than its limit of 25 inner and `floor(230.8 / 8) − 1` = 27 outer.
19. **Milestone 6, edge case, GRAHAM.** The fixture blocks every exit until all cars have stood for 10 s, and then opens one. The car nearest it leaves within 5 s, and the ring is empty within 120 s. Put the player on foot in the outer lane on the south side, inside the playable area: the next car stops short of them. Set ice with `amax` 1.47 m/s²: a driver at the outer hold point refuses a lag of 4.9 s and accepts one of 5.7 s, against 5.36 to 5.50 s needed. This last part waits for milestone 3 of `traffic-driver-ai`.
20. **Milestone 7, player view, live traffic.** Stand at the GRAHAM player position with the live record and normal traffic for 5 minutes, or 18,000 ticks. Every car that enters gives way to cars in the ring, unless `failedToYield` was reported for it. Nothing overlaps, and no wait exceeds 90 s. Today `Traffic` has only Hagey Boulevard's lanes here, so no two live cars conflict. If Wes Graham Way still has no lanes in `Traffic`, report that and repeat with test drivers entering from the east every 12 s.
21. **Milestone 7, wide view, whole map.** For each loaded public ring, send one driver from every entry to every permitted exit and capture the ring from 75 m above. Every trip ends at the chosen exit. The report lists all 74 public rings as loaded and passed, or not loaded with the reason. On the present map 2 are loaded with their Hagey Boulevard lanes only, 1 has no road and 71 are outside. A leg with no lanes is reported as missing, not passed. Bennington Gate and all seven Ira Needles rings must pass before the item is reported as covering the map.
22. **Milestone 7, edge case, reduced detail.** While five cars circulate at GRAHAM, the fixture calls `traffic.transfer` without the ring's 256 m areas and restores them 10 s later. Today that call freezes the cars and returns them unchanged, so this check can pass only after `traffic-driver-ai` milestone 7. Phase, lane, exit and lap are unchanged, and position differs by less than 0.5 m from a run that was never unloaded. Pictures from the wide view just before and after the car picture limit show no jump beyond one frame of travel. Until that milestone is built, report that and check only that the frozen cars come back with the same phase, lane, exit and lap, and that no new car enters the ring while it is part loaded.
23. **Milestone 7, performance.** Use live play, because the harness replaces `performance.now`. From the wide view, record 60 s with 40 cars using GRAHAM, with this handler off and then on. The median frame time rises by at most 0.2 ms, and `stats()` shows at most 0.2 ms per frame for the handler. Draw calls and triangles are the same for the same cars. The limit is chosen as part of the 0.5 ms that `traffic-driver-ai` allows. Nothing has been timed. The builder first records the same 60 s before this item starts, and keeps that recording as the baseline.
24. **Milestone 7, regression.** `tests/traffic.test.mjs`, `tests/free-roam.test.mjs` and `tests/graham.test.mjs` pass with the limits they have when this item starts.

Any failure keeps its milestone open. Record a player view and a wide view video for each milestone.

## Out of scope

- The ring, apron, islands, crosswalk layout, lane arrows and loop records: `roundabouts`, `intersection-layouts` and `road-network-geometry`.
- Yield signs, island signs and the damage when a car hits them: `regulatory-signs` and `roundabout-signs-and-islands`.
- Flashing crosswalk lights: `crossover-signs-and-beacons`. How people decide to cross: `street-crossing-behaviour`.
- Ordinary following, braking, horn, flight and crash reactions: `traffic-driver-ai` and `driver-reactions-after-crashes`.
- How many cars and trucks use each road: `traffic-population-mix` and `goods-movement-truck-trips`.
- How cyclists ride through a ring: `cyclist-traffic-behaviour`.
- Fines and police attention for failing to yield: `rules-of-the-road` and `traffic-enforcement`.
- Real crash rates at each ring: `resident-crash-rates-and-causes`, through `setContactRule`.
- The driving lesson in which a learner freezes: `job-driving-instructor`, through `freeze`.
