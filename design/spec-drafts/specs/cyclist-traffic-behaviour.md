# Cyclists and scooter riders in traffic

## Summary

Residents ride bicycles for ordinary trips on Waterloo's bike lanes, cycle tracks, trails and roads. Each rider's stable temperament decides the route, the hand signals, the filtering at lights and how soon fear sends them onto the sidewalk. Each driver's caution and patience decide how much room they give. Riders can be passed too closely, cut off by a right turn or hit by an opening car door, and so can the player on a bicycle. This item adds the cycling network, the route choice, the rider's decisions and the driver's cyclist rules. The bicycle model, driver model and trail data come from their own items, which are not built yet.

## References

No footage was timed for this spec, because the computer used cannot play video. Every value called "chosen" is a design choice. The ones that matter most are listed under "Values to confirm from footage". All pages were read on 24 December 2026. "Search summary" means the page was blocked and only a search extract was read, so confirm those figures.

**Drivers passing riders**

- [University of Waterloo news, 13 November 2019](https://uwaterloo.ca/news/aiming-improve-cycling-safety-comfort-bike-lanes), measured in Kitchener-Waterloo. On two-lane roads, 12% of passes were under 1 m without a bike lane and 0.2% with one. On four-lane roads the shares were almost 6% and 0.5%.
- [Beck et al. 2019](https://pubmed.ncbi.nlm.nih.gov/30981377) (search summary). 18,527 passes: median 1.73 m, quartiles 1.37 and 2.24 m, 5.9% under 1 m.
- [Montréal passing study, 2022](https://www.mdpi.com/2313-576X/8/1/16). 3,591 passes: mean 1.76 m, minimum 0.47 m, 3.1% under 1 m.

**Riders**

- [Mereu thesis, University of Waterloo, 2015](https://dspacemainprd01.lib.uwaterloo.ca/server/api/core/bitstreams/3cb347ce-8296-46ae-867e-a44de352f13e/content). Desired speed has a mean of 22.8 km/h and a standard deviation of about 4.9 km/h. Many riders turn left in two stages, 28% at one intersection type.
- [Schleinitz et al.](https://tu-dresden.de/bu/verkehr/ivs/vpsy/ressourcen/dateien/publikationen/Schleinitz-et-al-2017-authors.pdf?lang=en). Riders average 13.3 km/h on the sidewalk and 16.4 km/h on the road.
- [Dill and McNeil, four types of cyclists](https://jenniferdill.net/types-of-cyclists/) (search summary). 4% strong and fearless, 9% enthused and confident, 56% interested but concerned, 31% not interested.
- [Rewa thesis, University of Waterloo](https://uwspace.uwaterloo.ca/items/2b064def-1f4b-4f68-a497-1c384b63a3cd/full). 415 regional riders: fear of cars is the largest barrier, and fewer ride in winter.
- [Johnson et al. 2011](https://www.researchgate.net/publication/49625544_Riding_through_red_lights_The_rate_characteristics_and_risk_factors_of_non-compliant_urban_commuter_cyclists) (search summary). About 7% of riders went through red lights.
- [Smart Cities Dive, 22 May 2023](https://www.smartcitiesdive.com/news/e-scooter-sidewalk-low-speed-restrictions-iihs/650802/). Two-thirds of scooter riders used the sidewalk where there was no bike lane. In Portland, 8% did where there was one.

**Doors and law**

- [University of Texas report 0-5755-1](https://library.ctr.utexas.edu/ctr-publications/0-5755-1.pdf), 2009. The door zone is 1.04 m wide, and riders pass about 0.67 m from parked vehicles.
- [Ontario Highway Traffic Act](https://www.ontario.ca/laws/statute/90h08). Drivers leave 1 m where practicable (section 148), riders signal by arm (section 142), and nobody opens a door into traffic (section 165).
- [Summary of local sidewalk by-laws, 19 November 2020](https://andrewsullivancant.ca/blog/2020-11-19-bikes-on-sidewalk-by-laws-in-waterloo-region/). Waterloo bars wheels over 50 cm from sidewalks and Kitchener bars bicycles, except on a driveway.
- [Ontario Regulation 389/19](https://www.canlii.org/en/on/laws/regu/o-reg-389-19/latest/o-reg-389-19.html) (search summary). E-scooter riders must be 16 or older, and the limit is 24 km/h.

**Games**

- The [Grand Theft Auto wiki](https://gta.fandom.com/wiki/Bicycles) (search summary) says pedestrians ride bicycles. No timings from it or from Red Dead Redemption 2 were found.

**Values to confirm from footage**

1. Arm signal: 0.35 s up, at least 1.0 s held, 0.30 s down.
2. Shoulder look: 0.60 s.
3. Filtering speeds: 2.5 m/s in a narrow gap and 4 m/s in a wide one.
4. Rider start after a green light: 0.8 s.
5. The rider's sideways flinch: 0.25 m in 0.5 s.
6. How long a driver waits behind a rider before pressing closer: 4 to 30 s.

## Player experience

The player walks along Columbia Street on an October afternoon. A student rides past in the painted lane, and cars go by with barely a move to the side. On Erb Street, which has no lane, the rider keeps a metre from the curb. One driver crosses well into the next lane to pass. The next sits behind for ten seconds until that lane is clear. A third squeezes by at arm's length. The rider flinches toward the curb and looks back. A nervous one turns up the next driveway, uses the sidewalk, slowing behind people on foot, and is back on the road a minute or two later.

At a red light a confident rider rolls up between the stopped cars and the curb and waits at the front. A cautious rider waits in line like a car. When the light changes, the rider in front is away before the first driver.

Before a left turn, a rider looks over the shoulder, puts the left arm out, takes it back in, and only then moves across. Many riders never signal. Nervous riders walk across.

A driver parks and gets out. Usually the driver looks and waits for the rider. Sometimes the door swings open anyway, and the rider stops short, bumps it or goes over it, depending on the distance.

The player is in the same system. On a bicycle, drivers give the player the room their temperament allows, and an occupant may open a door in the way. In a car, the player can scare a rider with a close pass, a horn or a door. Nothing on screen names a temperament or shows a fear value.

**Good version.** The shoulder look comes before the move, and the sidewalk escape follows the scare. Two drivers behind the same rider act differently, and the same driver acts the same way tomorrow.

**Bad version.** Every car gives the same gap. Riders slide sideways without looking, pass through queued cars, climb curbs or vanish. Cars trail a rider for a whole street with an empty lane beside them.

## Behaviour and numbers

### Who rides

A rider is one living resident, never a copy of somebody already present. No resident has a trip with an origin and a destination today: people on foot follow fixed strolls. `commute-mode-choice` will decide who cycles, and `traffic-population-mix` will decide how many. Until they exist, this item makes both the rider and the trip. `role('cyclist', slot)` in `resident-model` gives the same lasting resident for a slot each time. `bind(id, 'cyclist', body)` throws if that resident is present, absent or dead. This item catches that and drops the trip. The number of riders is:

`live riders = 24 × trafficDemand(hour, day) × month × weather`

This is the street table in `src/traffic-hours.ts`, not the campus one, and it reaches 1 at the busiest hour. The fallback counts riders within 274 m of the player, the distance at which traffic is drawn today. The fraction left after rounding down is the chance of one more rider, drawn from the hour and date. The cap of 24 is chosen and leaves room in the 40-rider budget.

The factors are all chosen, with less winter riding as in the Rewa thesis. By month from January they are 0.15, 0.15, 0.3, 0.6, 0.9, 1, 1, 1, 1, 0.8, 0.45 and 0.2. For weather they are 0.4 in rain, 0.2 with snow falling or snow or ice on the road, 0.3 below −10 °C, and otherwise 1. If several weather factors apply, use only the lowest. At full demand this gives 24 riders in June, 19.2 in October and 0.72 on a snowy January day, which means one rider in 72% of such hours.

A fallback rider starts at a bicycle rack or a building door with a rack within 60 m, outside the player's view, and ends at one. If no such start exists, the trip is not made. The University racks are in `src/rack-sites.ts`. The bicycles parked there are scenery and are not taken.

Riders are outside `crowd.selected`, so the player cannot talk to them. Gossip carries only the station shove story, so no rider spreads news of a pass or crash.

### Rider temperament

All draws use `seed()` from `src/things/resident-model/index.ts` on the resident ID and a trait name, so they never change between sessions.

| Class | Share of riders | Bar distance and route habit |
|---|---|---|
| Fearless | 16% | Uses any road, takes the lane when needed |
| Confident | 27% | Prefers lanes, accepts most roads, filters |
| Cautious | 57% | Avoids busy roads, may use the sidewalk |

The shares weight Dill and McNeil's 4%, 9% and 56% by a chosen riding frequency of 4, 3 and 1, which gives 16, 27 and 56 parts of 99. The rounding remainder goes to cautious.

Desired speed is a normal draw with a mean of 22.8 km/h and a standard deviation of 4.9 km/h, clamped to 12 to 33 km/h (chosen, about two standard deviations). On trails it is capped at 20 km/h (chosen for shared space). On snow or ice it is multiplied by 0.7 (chosen).
Residents accelerate at 0.69 m/s², brake normally at 1.08 m/s² and turn at up to 0.23 g. These are the resident values in `bicycle-riding`. An emergency stop uses both brakes at 4.41 m/s² on dry asphalt.

### The cycling network

`navigation` has only `walk` and `drive` modes today, and the trail item publishes data without a cycling route. This item builds a separate cycling graph from:

1. painted cycle lines and `bike` ways in `public/assets/campus.json`;
2. trail sections and links from `multi-use-trails`;
3. road lanes from `traffic.lanes`;
4. sidewalks, joined to roads only at driveways and curb ramps.

When `bike-lanes-and-cycle-tracks` exists, its centre lines, widths, directions, buffers, conflict zones and bike boxes replace source 1 for the same street. The hook is `cycleFacilities.subscribe`. The two sources are never both used on one side of one street.

Route cost is length in metres times a multiplier. All multipliers are chosen.

| Facility | Fearless | Confident | Cautious |
|---|---|---|---|
| Trail, raised track or separated lane | 1.0 | 0.9 | 0.7 |
| Painted lane | 1.0 | 1.0 | 1.2 |
| Two-lane road, limit 40 km/h or less | 1.0 | 1.1 | 1.5 |
| Two-lane road, higher limit | 1.0 | 1.3 | 2.6 |
| Road with four or more lanes, no bike facility | 1.0 | 1.6 | 4.0 |
| Sidewalk | Not used | 3.0 | 2.2 |

Trail sections need 1.2 m of clear width. Closed trails, wrong-way lanes and steps have no edge. The search uses the smallest multiplier, 0.7, for its distance estimate, so it never misses a cheaper route. If no route exists, the trip is refused with the reason `no-cycle-route`. A fallback trip is then dropped. A source added by `registerTripSource` receives the reason and may choose another mode.

The street data holds no posted limits. Until `rules-of-the-road` supplies them, a road counts as "40 km/h or less" when its `drives` speed is at most 11.1 m/s (chosen). That value is a driver's target speed, not a legal limit: Lester Street has 8.4 and Erb Street 12.65. The lane count is the number of `drives` lanes side by side with the same street name.

### Position on the road

- In a bike lane or track, the rider keeps to the middle. On Columbia Street that lane is 1.64 m wide, so a 0.62 m bicycle has 0.51 m on each side.
- On a road without a lane, the bicycle's centre is 1.0 m from the curb face (chosen, clear of gutters and drains).
- Beside parked cars, cautious riders keep their tyres 0.67 m from the cars, the study value, which is inside the 1.04 m door zone. Confident and fearless riders keep 1.45 m. Their handlebar edge is then 1.14 m out, just beyond a 1.129 m front door open at any angle.
- On trails, riders keep right. They pass only where the trail item says `passing: true`.
- A rider follows another rider at 1.0 m plus 1.2 s of travel (chosen). A rider at least 1 m/s faster passes on the left when the space to the left is clear for the whole pass.
- Riders go single file.

### Hand signals and turns

The order is fixed: look, signal, both hands back, move. `bicycle-riding` halves the steering and leaves only the rear brake during a signal, so a rider never signals while turning or braking hard.

| Time from decision | Event | Can still cancel |
|---|---|---|
| 0 to 0.60 s | Shoulder look | Yes |
| 0.60 to 0.95 s | Arm rises | Yes, the arm returns in 0.30 s |
| 0.95 to at least 1.95 s | Arm held straight out | Yes |
| 1.95 to 2.25 s | Arm returns to the bar | Yes |
| 2.25 s onward | Sideways move at up to 0.8 m/s | Until the front wheel crosses the lane line |

The direction is visible at 0.95 s. A rider who does not signal still makes the 0.60 s look and then moves.

- **Habit.** 50% of riders signal left turns and 30% signal right turns. Both are chosen, because no observed rate was found. The draw is per rider, not per turn.
- **Speed.** Signals happen only between 2 and 7 m/s (chosen, because one-handed riding is unsteady outside that range).
- **Interrupt.** A hazard, a jolt or a hard brake cancels the arm at once. Both hands take 0.30 s to return.

**Left turns.** A rider in the vehicle lane first moves to 0.3 m left of the lane centre. The distance needed before the turn is `v × (2.25 + w/0.8 + 1.65) + (v² − u²)/2.158`, where `v` is speed in m/s, `w` is the sideways move in metres and `u` is the turning speed. The 1.65 s is a second signal, just before the turn. For an 8 m radius, `u = √(0.23 × 9.81 × 8) = 4.25 m/s`. A rider at or below `u` needs no braking, so that term is zero.

The move starts only if no vehicle from behind reaches the rider within 4.5 s. If the start point passes without a gap, the rider gives up the vehicle left.

To cross oncoming traffic the rider needs the crossing time plus a margin of 1.0 s (fearless), 1.5 s (confident) or 2.5 s (cautious), all chosen. For a 3.3 m lane and a 1.84 m bicycle at 4.25 m/s, crossing takes 1.21 s, so the required gaps are 2.2, 2.7 and 3.7 s. From a stand, with 1.5 m to reach the lane, crossing takes 4.39 s, so the gaps are 5.4, 5.9 and 6.9 s.

Cautious riders never use the vehicle left on a road with four or more lanes or a limit above 40 km/h. They, and riders who gave up, use a cycle wait area if `intersection-layouts` marks one. Otherwise they stop, dismount and walk across on the crosswalks as pedestrians.

### Lights and filtering

A rider obeys a bicycle signal where one exists and otherwise the parallel traffic signal. Riders read both with `aspect(id, 'ride')` from `junction-control-and-signal-timing` and go only when `allowed` is true. `traffic.signals` is not usable here, because its `permit` needs a `Driver`. A walk signal alone never permits riding.

The rider reports waiting with `detect` and presence in the junction with `observe`. Both take a ticket with the role `ride`: support `lane:N` on a road, `ground` on a crossing marked `bike`. Without this the light can change under a rider. Where no controller is installed, the rider uses the lane's `stops` row and `trafficLight` in `src/streets.ts`. Group −1 there is a stop sign and −2 a rail crossing.

**Filtering.** Clear width is measured between the side of the queued car and the curb face, at the narrowest point ahead.

- Under 0.92 m, nobody filters.
- From 0.92 to under 1.30 m, confident and fearless riders filter at up to 2.5 m/s.
- At 1.30 m or more, everyone filters at up to 4.0 m/s.

0.92 m is the 0.62 m handlebar plus 0.15 m on each side. The other values are chosen. In a marked bike lane, only cars standing in the lane count as an obstacle.

A rider does not start to filter when the queue moves faster than 1.5 m/s, beside a vehicle 7 m or longer, or past a car with its right indicator on. The rider stops 1.5 m behind such a vehicle. A rider who does not filter waits 1.5 m behind the last car.

If the queue starts to move faster than 1.5 m/s while the rider is beside it, the rider slows to 1.5 m/s, stays by the curb and joins behind a car once there is a 3.84 m space (the bicycle plus 1 m at each end). The rider never rides on to the stop line beside moving cars.

At the front, the front wheel rests 0.3 m before the stop line, or in the bike box if one exists. The foot goes down as `bicycle-riding` describes.

**Starting.** The rider moves 0.8 s after green. A car whose nose is behind the rider's front wheel treats the rider as its leader. It starts when the rider's back wheel is its own standing gap ahead. For a nose 0.8 m before the line, the car starts 3.58 s after green for the least cautious driver, 3.93 s for a middle driver and 4.24 s for the most cautious.

**Red lights.** 7% of riders run red lights, drawn per rider. Such a rider first stops or slows to 1.5 m/s, and goes only if no vehicle or person reaches the crossing within 8 s (chosen). At all other times riders wait. All riders stop for closed rail gates, for school buses with flashing lights and for emergency vehicles.

### How drivers treat riders

Today `yieldWalk` in `src/traffic.ts` treats the player on a bicycle as a person crossing: a car in the same lane stops behind and never passes. It would do the same to any resident in its `people` list. Milestone 5 takes the player out of that test while a bicycle is ridden, and riders never enter `people`. `cycles.mounted` is also true on the plaza motorcycle, so test the vehicle row too. A dismounted rider is a pedestrian and does enter `people`.

These rules plug into the driver item with `registerBehaviour`. That spec gives only the name, so its milestone 1 must also accept: a name, a test of whether the rule applies to this driver and leader, and a function returning a speed limit, a sideways target and a horn request. Its own overtaking rule needs the car ahead to stand still for 3 s. That rule does not apply to a rider, and the tests below replace it.

The rules use the driver item's four stable traits: caution `c`, patience `p`, distraction `a` and temper `t`, each 0 to 1. They apply equally to a resident rider, the player on a bicycle and a scooter rider. The driver must have seen the rider under the driver item's sight rules.

**Wanted clearance `G`** is the space in metres between the rider's handlebar end and the side of the car. It is linear between these points.

| `c` | `G`, two-lane road | `G`, four or more lanes |
|---|---|---|
| 0 | 0.55 | 0.55 |
| 0.06 | 0.775 | 1.00 |
| 0.12 | 1.00 | 1.117 |
| 0.25 | 1.37 | 1.37 |
| 0.5 | 1.73 | 1.73 |
| 0.75 | 2.24 | 2.24 |
| 1 | 2.60 | 2.60 |

The middle points are Beck's quartiles. The 1.00 m points give the Waterloo shares of 12% and 6%, because `c` is evenly spread. The two ends are chosen near the observed extremes. The mean on a two-lane road is 1.74 m, against 1.76 m in Montréal.

A driver never moves toward a rider to reach `G`. If the lane centre already gives more room, the driver stays there, so few passes beside bike lanes are under 1 m, as the Waterloo study found.

**Making the pass.**

1. Work out the sideways shift: `G` minus the gap at the lane centre, never below zero.
2. If the shifted car stays inside its own lane, pass.
3. If it crosses into another lane in the same direction, that lane must be clear for the whole pass plus 2 s.
4. If it crosses into the oncoming lane, `rules-of-the-road` must also permit it.
5. If any test fails, follow the rider with the driver item's normal following rule.

The run-up is 3.6 times the shift, the driver item's rule. The speed over the rider is at most `3.5 + 6 × (1 − c)` m/s (chosen). The driver's normal target speed is also a limit. The car returns to its lane when its tail is 3 m past the rider's front wheel. If the space closes during a pass, the driver brakes and drops back while its nose is behind the rider's front wheel. After that it finishes the pass.

**Waiting.** A driver follows patiently for `4 + 26p` seconds. After that `G` falls by 0.05 m each second to a floor. The floor is 1.0 m for `c` of 0.25 or more and 0.55 m for a lower `c`. Waiting never raises `G`. `G` returns to its first value for the next rider.

**Punishing pass.** If `t` is above 0.9 and `p` is below 0.3, and the driver has waited more than 10 s, `G` drops a further 0.3 m, to no less than 0.25 m, with a 0.18 s horn tap as the nose draws level. That is 3% of drivers who wait that long. The pass never aims at contact.

**Right turns.** A driver turning right looks for a rider on the right side or due at the crossing point within 4 s, and lets the rider go first. A driver with `a` above 0.85 and `c` below 0.3 does not look, which is 4.5% of drivers. The rider brakes as soon as the car's nose starts to cross the rider's path.

**Which rule wins.** Emergency braking wins over everything. Signals and rail gates come next, then `rules-of-the-road`, then the clearance rules here, and last the driver's hurry. Drivers with wanted clearance under 1 m break the 1 m law. This item owns that draw and reports each such pass to `rules-of-the-road` through `observe`.

### Fear and the sidewalk

Each rider has a hidden fear value from 0 to 1 that halves every 90 s (chosen).

| Event | Fear added |
|---|---|
| Pass with clearance `g` under 1 m and speed difference `Δv` in m/s | `(1 − g) × clamp(Δv/8, 0, 1.5)` |
| Horn within 10 m from a driver who is following or passing this rider | 0.15 |
| Door opening within 2 m of the rider's path | 0.35 |
| Crash or contact | Set to 1 |

The most one pass can add is 0.75 × 1.5 = 1.13 at the 0.25 m floor, clamped to a total of 1. A heard horn tells `perception` listeners its kind, direction and distance band, but not its target. This item takes the target from the driver rule that sounded it. For a horn from the player's car, the target is the nearest rider ahead of it in the same lane.

- **A pass adding 0.05 or more.** The rider steers up to 0.25 m away over 0.5 s, stopping 0.2 m from a curb.
- **A single event of 0.3 or more.** A shoulder look, and a shout through the `resident-voice-barks` hook.
- **0.35 (cautious) or 0.7 (confident).** The rider leaves the road at the next driveway or ramp.
- **Below 0.15.** The rider returns to the road at the next driveway or ramp.

Fearless riders never leave the road for fear. A value of 0.40 falls below 0.15 after 127 s.

**Leaving the road.** The rider picks the first driveway or ramp at least 14 m ahead. That covers 1 s of thought and 8.7 m to slow from 5 to 2.5 m/s. The rider crosses the curb line at up to 2.5 m/s and never climbs a full curb. If none lies within 150 m, or the sidewalk is closed or under 1.2 m clear, the rider stays on the road. The rider then keeps 0.2 m nearer the curb until fear falls below 0.35.

**On the sidewalk.** Speed is at most 3.7 m/s, the measured sidewalk average. It is at most 2.0 m/s within 3 m of a person (chosen). The rider passes a person only with 0.6 m between them. Otherwise the rider follows at walking pace, and dismounts and walks after 20 s behind the same people. At each driveway the rider slows to 2.5 m/s and yields to a car that will reach the crossing within 3 s. At intersections the rider dismounts and walks over the crosswalk. People on foot keep right of way at all times.

Cautious riders can also begin on the sidewalk, because the route costs allow it. That is not a fear event and ends where the route returns to a road or trail.

### Doors

Before an occupant leaves a vehicle through `vehicle-enter-and-exit`, this item answers one question: will a rider reach the door's sweep within 3.5 s? If yes, the occupant waits until the rider's rear wheel has passed, then asks again. After 15 s of waiting the occupant uses the other side if it is free and otherwise keeps waiting. The vehicle item's own rule for a person inside the sweep still applies once the leaf moves.

The look is a `probe` from the occupant's eye with the yaw turned toward the rear, because sight covers only 55° each side of the way a person faces. At 5 m/s a rider 3.5 s away is 17.5 m off. Sight reaches 40 m in good light but a moving rider is seen only to 4 m in full darkness, so an occupant on an unlit street can miss a rider without lights. A rider's shoulder look uses a turned pose in the same way.

Some occupants do not look. The chance per exit is `0.01 + 0.09a²`, which is 1% at `a` = 0, 3.3% at 0.5 and 10% at 1. It is chosen so that most doors are safe and a missed look can still happen on any day. The draw uses the resident ID and the trip number. The player's own exit never waits for this check.

The leaf starts to move 0.15 s after the exit begins and is open at 0.45 s. The rider sees it when it starts to move, reacts for 0.7 s and then brakes at 4.41 m/s². At 5 m/s the rider needs 3.50 + 2.83 = 6.33 m.

| Front wheel to leaf when it starts to move, at 5 m/s | Result |
|---|---|
| Under 5.49 m | Contact above 2.73 m/s: the rider crashes |
| 5.49 to 6.33 m | Contact at 2.73 m/s or less: a bump and a foot down |
| Over 6.33 m | The rider stops, waits for the leaf to close or goes around |

The limit comes from the bicycle item: a fixed object changes the rider's speed by 1.1 times the contact speed, and 3.0 m/s is a crash. At 5.0 m the contact speed is 3.43 m/s and the change is 3.77 m/s. On other surfaces use that item's braking value in the same formula.

- **Rider's result.** Set by `bicycle-riding`, which throws the rider, and then by the ragdoll and injury items.
- **Door's result.** The leaf stays where it was at contact until the rider is clear. The contact speed goes to the vehicle damage owner. The leaf itself pushes nobody.
- **Occupant's result.** A seated occupant is unhurt. One already standing in the sweep is treated as a person hit by a bicycle, under the bicycle item's rule.
- **Rider already alongside.** The leaf stops when it touches the bicycle. The rider gets a jolt and 0.35 fear.
- **Going around.** The rider moves left only if the space there is clear for 2 s. A 0.9 m move at 0.23 g takes 1.26 s, so at 5 m/s the rider needs 9.8 m with the reaction. Closer than that, the rider brakes.

The vehicle item lets an exit be cancelled until 0.35 s. An occupant who did not look does not cancel, because they have not seen the rider. After a contact, the occupant finishes getting out once the rider is clear, and `driver-reactions-after-crashes` decides what they do next.

Rear doors use the same rules with that door's own leaf length. Sliding doors have no sweep.

### Scooter riders

`personal-e-scooters-and-e-bikes` and `shared-e-scooters-and-e-bikes` own the vehicles and register their rows with the bicycle item. Until a row exists, no scooter appears in play. Tests use a `?qa` stand-in row with a 0.50 m bar, a 1.15 m length, a 24 km/h assist limit and an existing bicycle mesh.

- Riders are 16 or older. Speed is at most 24 km/h on roads and 20 km/h on trails.
- 10% use hand signals (chosen, because one-handed scooter riding is harder).
- Two-thirds use the sidewalk where a road has no bike lane, and 8% where it has one. The draw is per rider. It replaces the sidewalk cost in the route table with 1.0 for those riders.
- Fear, filtering, doors and driver rules are the same. Narrower bars mean the filtering limit is 0.80 m instead of 0.92 m.

## States and edge cases

- **Riding** starts when mounted with a route and ends when any state below starts.
- **Preparing a move** starts when a turn or lane move is due and ends when it finishes or is cancelled.
- **Filtering** starts when the filter test passes and ends at the line or when the queue moves.
- **Waiting** starts at a red light, queue, gate or missing gap and ends when the way is clear.
- **Escaping** starts when fear passes the class limit and ends on the sidewalk, or with no exit within 150 m.
- **Sidewalk** starts at a driveway or ramp and ends with fear below 0.15 or where the route leaves it.
- **Walking the bicycle** starts at a crosswalk or blocked sidewalk and ends at the far side or with 5 m of clear width ahead.
- **Down** starts when the bicycle item reports `crash` and ends when the injury item returns control.

- **Order of decisions.** Down, then hazard braking, then signals and gates, then a move in progress, then escape, then filtering, then cruising. The first that applies sets the control record.
- **Late route.** Until a route arrives, the rider continues on the current edge and stops at its end, at the curb side. A route that arrives after the trip changed is ignored by its request number.
- **Route closed while riding.** The rider asks for a new route from the next node. If there is none, the rider dismounts and walks to the destination.
- **Failed mount.** If `mount` is refused, the resident walks and the bicycle stays where it was.
- **Lost control.** The control record expires after 0.5 s, so a fault here makes a rider coast, not hold the pedals.
- **Player takes the bicycle.** The rider's token ends, this item drops every pending move, and the resident's reaction belongs to the crime and reaction items.
- **Stopped too long.** A rider blocked for 30 s without a lawful reason walks the bicycle 10 m along the sidewalk and mounts again. After three attempts in one trip, the rider walks the rest.
- **Two riders and one gap.** The rider nearer the gap goes first. Equal distances go to the lower resident ID.
- **Driver changes lanes or turns off during a wait.** The waiting time and `G` for that rider are dropped.
- **Rider leaves the road during a pass.** The driver ends the pass and returns to the lane centre.
- **Several riders in a line.** A driver treats riders less than 8 m apart as one longer rider. If the whole line is too long for the available gap, the driver waits.
- **Night.** Drivers see riders at the distance in the driver item, which falls to 30 m. A driver at 12.65 m/s who first sees a rider at 30 m has time to slow, because the speed difference is about 8 m/s: 1.25 s of reaction uses 10 m and braking at 4 m/s² uses 8 m.
- **Wet or snowy road.** Every braking distance above uses the current grip. Drivers' clearances do not change.
- **Glass and walls.** A rider or occupant sees through clear glass but not through a wall, a van body or a snowbank. An occupant whose view is blocked acts as if no rider is coming.
- **Trail ends.** Riders leave a trail only at a published link. Where the Iron Horse and Spur Line trails lie outside the loaded map, no route uses them and `counts` lists them as pending.
- **Streaming.** Within loaded pages, riders are real actors. Beyond them, the trip continues as a unit in the driver item's `private` class at the route's planned speed. No rider appears or disappears in view.
- **Reduced rules.** Riders normally decide 10 times a second. Beyond 120 m from the camera, a rider with no turn, signal, queue, hazard or passing car within 30 m decides 5 times a second and skips sight checks. Any of those events restores the full rules at once, so fear and its results are never lost.
- **Save and load.** Fallback riders, their bicycles and trips are not saved, as today's drivers are not. After a load the fallback makes riders again from the hour and weather, at rest at a valid point outside the player's view, with no fear, signal or pass. `resident-model` saves the people themselves. A later trip source that saves trips gives this item the resident, the route request and the distance along it. That rider starts at rest at the nearest valid point, or the next free 2 m behind it.
- **Startup and faults.** An error in `setup` stops every feature and the map, so `setup` only checks its data and builds nothing that can fail alone. A bad source row is refused and listed by `counts()`. An error in `update` makes the host release this item. `teardown` then ends every token, unbinds every rider, removes the driver rules and clears its signal tickets, so no rider or closed light is left behind.
- **Roundabouts and sirens.** Riders enter a roundabout from the lane centre, single file, when no vehicle in the ring reaches the entry within 4.5 s. Cautious riders walk the crosswalks. On a siren within 60 m behind (chosen), a rider moves to the curb and stops until it has passed.
- **Player riding.** The player's own steering, signals and filtering are free. Only drivers, doors and other riders use these rules around the player.

## Interfaces

New code goes in `src/things/cyclist-traffic-behaviour/`, tools in `tools/things/cyclist-traffic-behaviour/` and tests in `tests/cyclist-traffic-behaviour.test.mjs`.

**Published service, `cyclists`**

- `get(id)`: class, state, edge, way, speed, lateral position and bicycle handle.
- `near(x, z, radius)`: riders in the area, including a mounted player.
- `route(from, to, options)`: sections, metres and seconds, or a refusal reason.
- `arrivals(line, seconds)`: riders due at a line, with arrival times. Doors, right turns and pedestrians use it.
- `registerTripSource(source)`: replaces the fallback population.
- `on(name, handler)`: `signal`, `filter`, `close-pass`, `scared`, `left-road`, `returned`, `doored`, `stopped`, `finished`.
- `stats()`: live count, refused trips and time used.

Each event carries its game time, both actors and the measured clearance or speed. An event is sent once, when the result is final. `close-pass` is sent when the car's tail clears the rider's front wheel, with the smallest clearance of the pass. Events are queued and delivered after the decisions of that step. A handler that throws is reported and removed, and cannot stop the others. `on`, `registerTripSource` and every QA control throw on an unknown name, class, row or state.

**Services used**

Built today:

- `junction-control-and-signal-timing`: `aspect`, `detect` and `observe`.
- `perception`: `track`, `probe`, and `emit` for horns. No code sounds a horn yet.
- `navigation`: `plan` in `walk` mode for dismounted riders. This item moves the body along the route, because the built-in guide moves only crowd members.
- `resident-model`: `seed`, `role` and `bind`.
- `offscreen-city-simulation`: units that walk or drive. Milestone 9 adds riding.

Not built, and required first:

- `bicycle-riding`: `mount`, `follow`, `control`, `read`, `eject` and `subscribe`. Its milestone 8 comes before milestone 2 here.
- `traffic-driver-ai`: `registerBehaviour`, `near`, `get`, `on` and `private` units. Its milestones 1 to 5 come before milestone 5 here, 6 (drivers getting out) before milestone 7, and 7 (`private` units) before milestone 9.

Not built, with what happens until then:

- `multi-use-trails`: `trailRuns`, `trailSection`, `trailNear`, `trailRoute` and `trailLinks`. Use the `bike` ways in `campus.json`.
- `bike-lanes-and-cycle-tracks`: `cycleFacilities.subscribe`, a name proposed here. Use the painted cycle lines.
- `vehicle-enter-and-exit`: `subscribe`, and a new hook, missing from that spec, that asks this item before `leave` starts and accepts "wait". Use a QA door leaf with the same timeline.
- `rules-of-the-road`: `evaluate` and `observe`. Oncoming-lane passes are refused.
- `resident-voice-barks`: the shout is silent.
- `struck-by-vehicle`: injury from a moving car. Use the bicycle item's crash result.

**How it runs.** The item is a feature module with its default export in `thing.ts`. The host finds it through the catalogue and creates it, so `src/main.ts` does not. `main.ts` moves the player's cycle, then traffic, then the crowd, and calls `host.update` last. Traffic therefore sees rider positions from the frame before, and a control record written in `update` acts at the next physics step, well inside its 0.5 s life. `ctx.get` throws for any item not in `requires`, so an optional owner that comes later registers itself with this service.

**Existing code touched.** `yieldWalk` in `src/traffic.ts` changes as described above. `src/main.ts` gains a `cyclistQA` getter in the `?qa` block and adds dismounted riders to the list of people it gives `traffic.tick`. `src/cycles.ts` handles the player's rental and stays with the bicycle item. `tests/traffic.test.mjs` and `tests/free-roam.test.mjs` build `Traffic` without any features, so they must pass unchanged but cannot hold riders. The same traffic runs with 24 riders go in this item's own test file. There is no save to convert.

**QA controls, `walk.cyclistQA`**, present only with `?qa`. The number is the milestone that delivers each.

- `network()`, `route()`, `view()`, `trace()`, `counts()` (1): read the graph, plan a route, place a camera by height above ground, record each step, and list the coverage of every source row.
- `rider({id, class, row, lane, s, offset, speed, habits, turn})` (2): place one rider with fixed traits.
- `signal()` (3): force a hand signal or a turn.
- `queue({lane, stop, cars, vehicles})` (4): build a stopped queue.
- `pass({driver, rider, meetAt})`, `clearances({lanes, width, curb, count})` (5): stage a pass, or draw many drivers without rendering.
- `fear(id, value)` (6): set or read fear.
- `door({vehicle, side, distance, looks})` (7): start an exit with the rider at a set distance.
- `scooter()` (8): register the stand-in row.
- `demand(value)`, `population(count)`, `bench()`, `detail(mode)` (9): force the demand factor or live count, measure time, and choose full or reduced rules.

## Coverage

These counts come from the shared source on 24 December 2026.

- Bicycle ways: 151, 21,500 m, including the Laurel Trail.
- Painted cycle lines: 264, 22,916 m.
- Asphalt road centre lines: 628, 56,432 m.
- Trail rows in Waterloo: 280, 27.60 km, from the trail item's data, which is not built.
- Iron Horse Trail: 5.33 km, outside the map. Pending, tested with a fixture.
- Spur Line Trail: 1.04 km in the Kitchener layer, mostly outside the map. Treated the same way.
- Mapped bays beside traffic lanes: 3 rows, all on Ring Road. Other door cases come from stopped cars and pick-ups.
- Resident cyclists: 0 today, up to 24 live.

The builder's `counts()` must account for every row: used, joined to a neighbour, or refused with a reason. It must also list every cycle facility piece that joins nothing. Acceptable refusals are closed, under 1.2 m clear, steps, and outside the map.

## Art direction

This item adds no asset. Its budget is 0 triangles, 0 textures and 0 sounds. Bicycles, riding poses and the raised arm come from `bicycle-riding`, clothes and bodies from the resident items, and car doors from the vehicle items. The behaviour must read from posture and position alone. Do not add icons, outlines, markers or text above riders.

## Milestones

```json
[
  {"title": "Cycling network and route choice", "goal": "Build the cycling graph from lanes, bike ways, trails, roads and sidewalks, and choose routes by rider class, with refusal reasons and coverage of every source row."},
  {"title": "Residents ride lanes, tracks, trails and roads", "goal": "Put residents on bicycles along those routes at their own speeds and lateral positions, following and passing each other, using the bicycle model."},
  {"title": "Hand signals and turns", "goal": "Add the look, signal and move sequence, vehicle left turns, gap choice, and the walked or two-stage left turn."},
  {"title": "Lights, filtering and starting", "goal": "Make riders obey signals, filter beside stopped queues, rejoin when the queue moves, and leave first on green, with the small share who run reds."},
  {"title": "Drivers give room or do not", "goal": "Register the driver rules for clearance, waiting, passing, punishing passes and right turns, for resident riders and the player."},
  {"title": "Fear and sidewalk riding", "goal": "Add fear from passes, horns, doors and crashes, the flinch, the escape at a driveway or ramp, careful sidewalk riding and the return to the road."},
  {"title": "Car doors", "goal": "Make occupants look for riders before opening, let some miss, and give the rider a stop, bump or crash from distance and speed."},
  {"title": "Scooter riders", "goal": "Apply the rules to scooter rows with their own speed, signal and sidewalk habits, tested with a stand-in row until the vehicle items supply real ones."},
  {"title": "Whole map, streaming and performance", "goal": "Run the seasonal population across the map through page changes and saves, within the time budget, with reduced rules that look the same."}
]
```

## Acceptance checks

None of these checks has been run. Their expected results come from the code, the map data and the formulas above.

**Common setup.** Use `?qa` on Ralph, the Apple silicon Mac mini, at 960 × 540 with `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, seed 713 and 60 steps a second. The road is dry. Other traffic is cleared by `walk.driversQA.route` unless a check asks for it. Cameras have a 56° field of view and are placed by `walk.cyclistQA.view(x, z, height, yaw, pitch)`, with height above the ground and positive pitch looking down. Player views use 1.65 m and pitch 0.05. Wide views use 9 m and pitch 0.30. "s" is distance along the lane in metres. A middle driver has every trait at 0.5. Unless stated, the bicycle is `hybrid` and times are within 0.15 s.

The capture harness sets the date and clock from `when` and the random draws from `seed`. Riders, cars and walkers come from a `cyclist-traffic-behaviour` fixture added with `registerCapture`. They vanish on a page reload, so a check that reloads must place them again. None of `walk.cyclistQA`, `walk.driversQA` and `walk.bikeLab` exists today. Each check can first run when its milestone and the milestones under "Services used" are built.

At ERB-STOP the lights belong to the controller whose `service.plan.site` is `CTR7093` in `walk.junctionQA.all`. Lane 35 is in its group 0, so `setPlan(1)` starts it on red and it turns green 36.0 s later.

**Places**

| Name | Location | Player camera (x, z, yaw) | Wide camera (x, z, yaw) |
|---|---|---|---|
| LANE | Columbia Street West bike lane from (−1223.92, −85.99) | −1221.99, −82.04, −0.970 | −1207.52, −120.73, −2.686 |
| ERB | Erb Street West, lane 35, from s = 700 | 736.73, 980.81, 2.283 | 728.44, 1021.37, 0.541 |
| ERB-STOP | The same lane, stop line at s = 1077.61 | 427.37, 1164.66, 2.521 | 442.37, 1190.64, 0.524 |
| LESTER | Lester Street, lane 27, from s = 170, turning left into Hickory Street West (lane 33) | 440.07, −685.15, −2.398 | 426.14, −700.35, −2.390 |
| PHILLIP | University Avenue, lane 9, stop line at s = 874.3 | 492, −259, 2.22 | The driver item's camera, `at` [508, 22, −265], `angles` [2.08, 0.45] |
| TRAIL | Laurel Trail at (−1309.17, −710.10) | 3 m behind the rider's start, yaw −1.920 | The bicycle item's TRAIL-WIDE view |
| LOT | Open lot at (−20, −952), facing east | −2, −948, yaw −1.35 | The bicycle item's LOT-WIDE view |

1. **Milestone 1, player view, LANE.** Plan a route along Columbia Street and draw it with the QA line. It lies in the painted lane, 0.49 m right of the LANE point, within 0.1 m. It does not touch the car lane or the curb.
2. **Milestone 1, wide view, LOT.** On a QA network, a four-lane road without a bike lane, with a sidewalk, runs 1,000 m between two points. A painted lane also joins them. At 1,400 m of lane, fearless riders take the road (1,000 against 1,400), confident riders the lane (1,400 against 1,600) and cautious riders the lane (1,680 against 2,200 for the sidewalk). At 1,700 m, confident riders take the road (1,600 against 1,700) and cautious riders the lane (2,040). At 2,000 m, cautious riders take the sidewalk (2,200 against 2,400).
3. **Milestone 1, edge case.** `counts()` accounts for all 151 bicycle ways and 264 painted lines, which `campus.json` holds today. Once `multi-use-trails` is built it also accounts for that item's 280 trail rows. Iron Horse and Spur Line rows outside the map are pending. Fixture copies of both trails give a route from end to end. A start surrounded by steps returns `no-cycle-route` and creates no rider. The same request twice gives the same route.
4. **Milestone 2, player view, LANE.** A confident rider starts at the LANE point at 5 m/s with a desired speed of 5 m/s. After 6 s the rider has covered 30 m within 1 m and is within 0.25 m of the lane's middle at every step.
5. **Milestone 2, wide view, TRAIL.** Two riders start 10 m apart with desired speeds of 3 and 5 m/s, the slower ahead. Their speed difference is 2 m/s, so they would meet after about 5 s. The mapped path is 2 m wide, under the trail item's 2.4 m limit for passing, so the fixture sets `passing` and a 3 m width here. With `passing` true the faster passes on the left without contact and both keep right afterwards. With `passing` forced false, the faster settles at 1.0 + 1.2 × 3 = 4.6 m behind, within 0.5 m.
6. **Milestone 2, edge case, ERB.** A rider with no bike lane keeps the bicycle's centre 1.0 m from the curb within 0.2 m from s = 700 to s = 900. The curb line has openings, for example at s = 745 and 800. The rider carries the line straight across them and does not swerve in. Refuse `mount` for a second resident: that resident walks, and the bicycle has not moved. Draw 1,000 resident IDs: 125 to 195 are fearless, 228 to 312 confident and 523 to 617 cautious, each within three standard deviations.
7. **Milestone 3, player view, LESTER.** A confident rider at 5 m/s starts at s = 170 with `habits` set to signal and a left turn of 8 m radius into Hickory Street West. The two lanes cross at s = 257.7 at 87°, so the turn starts 7.6 m earlier, at s = 250. The sideways move is 3.26 m. The distance needed is 5 × (2.25 + 4.075 + 1.65) + 3.2 = 43.1 m, so the look starts at s = 206.9, at 7.4 s. The arm is straight from 8.33 to 9.33 s and back on the bar at 9.63 s. The sideways move ends at 13.7 s, and the second signal ends at 15.4 s.
8. **Milestone 3, wide view, LESTER.** Record check 7 from the wide camera, which looks along the street from behind and covers about s = 190 to the turn at 250. The rider does not move sideways more than 0.15 m before 9.63 s. Repeat with signalling off: the look remains, no arm rises, and the sideways move starts 0.60 s after the look begins.
9. **Milestone 3, edge case, LESTER.** Repeat with a car behind that arrives in 3 s for as long as the rider waits: the rider never crosses the lane line, stops at the junction, dismounts and walks over. Repeat with a hazard at 8.5 s: both hands are on the bar by 8.80 s, before full braking. A stopped cautious rider refuses an oncoming gap of 6.5 s and takes one of 7.3 s, against a limit of 6.9 s.
10. **Milestone 4, player view, ERB-STOP.** `setPlan(1)` runs at time 0 and five sedans wait at the red with middle drivers. The queue's tail is about 32.65 m before the line. The clear width is 2.15 − 0.907 = 1.24 m. A confident rider starts at s = 1020 at 5 m/s. From the tail to rest takes 32.35 / 2.5 + 1.16 = 14.1 s, within 1.0 s. The front wheel stops 0.3 m before the line within 0.15 m, with no contact.
11. **Milestone 4, wide view, ERB-STOP.** Let the light turn green at 36.0 s. The rider moves 0.8 s after green. The first car, with its nose near 0.8 m before the line, moves 3.93 s after green, within 0.4 s. Repeat with a cautious rider: 1.24 m is below 1.30 m, so the rider waits 1.5 m behind the fifth car, within 0.3 m.
12. **Milestone 4, edge case.** At ERB-STOP, start the rider late enough to be beside the third car when the light turns green at 36.0 s. The rider drops to 1.5 m/s, joins a space of at least 3.84 m and never passes the first car. Put a 12 m bus third in the queue: the rider stops behind it. At PHILLIP with `walk.junctionQA.setPlan(1)`, a rider who obeys rests with the front wheel at s = 874.0 and starts at 36.0 + 0.8 = 36.8 s. A rider set to run reds stays when a crossing car is 5 s away and goes when the nearest is 9 s away.
13. **Milestone 5, player view, ERB.** A rider at 5 m/s is at s = 700. The lane centre gives no room: 2.10 − 1.0 − 0.31 − 0.907 = −0.12 m. A middle driver wants 1.73 m, so the car shifts 1.85 m, over a run-up of 6.7 m, into the empty next lane. The smallest clearance is 1.73 m, within 0.15 m. The speed over the rider is at most 6.5 m/s.
14. **Milestone 5, wide view, ERB.** Repeat with the next lane full of slow cars at 5 m/s. The middle driver follows at 9.7 m, bumper to rear wheel, within 1.0 m. Clear the next lane 10 s after the driver begins to follow: the pass clears the rider by 1.73 m, within 0.15 m. If the lane stays full for 60 s the driver never passes, because staying in the lane allows only 0.65 m and this driver's floor is 1.0 m. At LANE, the same driver moves only 0.28 m left (1.73 − 1.45), and a driver with `c` = 0 does not move at all.
15. **Milestone 5, edge case.** `clearances` draws 1,000 drivers for a two-lane road 3.35 m wide with a curb at 2.1 m. Between 89 and 151 want less than 1 m, and 453 to 547 want less than 1.73 m. With four lanes, 37 to 83 want less than 1 m. A driver with `t` = 0.95, `p` = 0.2 and `c` = 0.5 who waits 12 s behind the rider on ERB, until the next lane clears, taps the horn as the nose draws level. Patience ends at 9.2 s, so `G` is 1.73 − 2.8 × 0.05 − 0.3 = 1.29 m, and the clearance is 1.29 m within 0.15 m. A driver with `a` = 0.9 and `c` = 0.2 turns right across a rider at 5 m/s whose front wheel is 8.0 m from the car's path: the rider stops 8.0 − 6.33 = 1.67 m short, within 0.4 m. A middle driver in the same place lets the rider go first. Read the drawn traits of two resident IDs, reload and read them again: they are the same. The player on a bicycle in check 13's place gets the same clearance.
16. **Milestone 6, player view, ERB.** A cautious rider starts at s = 700 at 5 m/s. A driver with `c` = 0 at 13.18 m/s starts at s = 667.3 and draws level at s = 720 after 4.0 s. Clearance is 0.55 m within 0.1 m, so fear rises by 0.45 × 8.18 / 8 = 0.46, within 0.12. The rider flinches at most 0.25 m, looks back and crosses the curb line at the driveway at s = 745, between s = 742 and 748, at 2.5 m/s or less.
17. **Milestone 6, wide view, ERB.** Continue check 16 with the camera moved to (711.88, 1028.88), yaw 1.0, across the street and clear of the houses. It covers the sidewalk from about s = 742 to 790. The rider stays at or below 3.7 m/s on the sidewalk, and 2.0 m/s within 3 m of a walker placed at s = 790. From 0.46, fear falls below 0.15 after 146 s, within 5 s. The rider then returns only at a driveway or ramp. A fearless rider given the same pass stays on the road.
18. **Milestone 6, edge case, ERB.** Close every driveway and ramp for 150 m: the rider stays on the road and moves 0.2 m nearer the curb. Block the sidewalk with three walkers at 1.2 m/s: the rider follows, then walks after 20 s, and never touches them. A pass at 1.05 m adds no fear. At 2 m/s of speed difference and 0.55 m, it adds 0.11, and the rider stays on the road.
19. **Milestone 7, player view, LOT.** An empty road runs east along z = −952. A sedan stands at (10, −952), facing east, with one occupant set not to look. A cautious rider at 5 m/s passes on its left along z = −953.58, which is 0.907 + 0.67 m from the car's centre line. The left door starts to move when the front wheel is 5.0 m from the leaf. Contact is at 3.43 m/s, within 0.3 m/s. The rider crashes, and the occupant is unhurt.
20. **Milestone 7, wide view, LOT.** Repeat at 6.0 m: contact is at √(25 − 8.82 × 2.5) = 1.72 m/s, within 0.3 m/s, with a bump and no crash. At 7.0 m the rider stops 0.67 m short, within 0.3 m. A confident rider at 1.45 m passes the open door at 5 m/s without contact.
21. **Milestone 7, edge case, LOT.** Set the occupant to look, with the rider 3.0 s away: the door stays shut until the rear wheel is past. At 4.0 s away the exit begins at once. Hide the rider behind a parked van: the occupant opens. Draw 1,000 exits at `a` = 1: 72 to 128 miss the look. Open the player's own door at 5.0 m: the result matches check 19.
22. **Milestone 8, player view, LOT.** A stand-in scooter rider rides 60 m along a QA bike lane. Speed never passes 6.67 m/s, or 5.56 m/s when the edge is marked as a trail. No arm rises when the signal habit is off.
23. **Milestone 8, wide view, ERB.** Draw 1,000 scooter riders for a road with no lane: 622 to 712 choose the sidewalk. For the same road with a painted lane, 54 to 106 do. Show one of each on ERB. The sidewalk rider keeps the sidewalk speed limits.
24. **Milestone 8, edge case, LOT.** A scooter rider filters through a 0.85 m space and a bicycle rider does not. With no registered scooter row, the ordinary game at noon has no scooter and no error. A resident aged 15 is refused.
25. **Milestone 9, player view, PHILLIP.** Stand for 5 minutes with live traffic on 16 June 2026 at 17:00. Every rider has a resident ID, an origin and a destination. No resident is in two places. No rider appears or disappears in the picture. With `when` `2026-06-16T17:00:00-04:00` the street demand is 0.978, so the formula gives 23 or 24 riders. The live count matches within one.
26. **Milestone 9, wide view, LANE.** Capture 13:00 on 16 June, 6 October and 13 January 2026, with `when` offsets of −04:00, −04:00 and −05:00. For January, set the snow with `walk.environmentQA.replacePins('drivers', {global: {snowDepthM: 0.05}})`. With `demand(1)`, the targets are 24, 19 or 20, and 0 or 1 riders. Riders in all three keep to lanes, roads, trails or sidewalks at every step.
27. **Milestone 9, edge case.** Save and load during a signal, a filter, a pass and an escape. The old fallback riders are gone and new ones start at rest at valid points, within one of the formula's count. No arm is raised, fear is 0, and no resident or bicycle is duplicated. Repeat with a test trip source that saves its trip: that rider returns once, at rest, at the nearest valid point. Follow 20 riders across a 256 m page boundary: each has moved on by its planned speed, within 5 m. Delay every route by 2 s and refuse one in five: no rider stops inside a junction.
28. **Milestone 9, reduced detail comparison, LANE wide view.** Place 40 riders, half beyond 120 m from the camera. Beyond that distance the reduced rules under States and edge cases apply. Run the same 20 s with `detail('full')` and `detail('reduced')`. Every rider's position differs by less than 0.05 m, which is 0.21 pixels at 120 m. In frames at 5, 10 and 20 s, no more than 0.1% of pixels differ by more than 3 levels out of 255.
29. **Milestone 9, performance.** In live play on Ralph, use `walk.go(258.817325, −246.919818, 2.061, 0.3)` at noon for 60 s, first with no riders and then with 40. This item's decisions take at most 0.4 ms per frame on average and 1.0 ms at the 95th percentile (chosen, to leave room beside the bicycle item's 0.6 ms). Together with the bicycle model, the median frame time rises by at most 1.0 ms. A route takes at most 5 ms and never more than one runs per frame. The 1.0 ms and 5 ms limits are also chosen, and nothing here has been measured. Before milestone 1, the builder records today's median and 95th percentile frame time at this place. The harness replaces `performance.now`, so it cannot time this check.

## Out of scope

- Bicycle physics, poses, crashes and player controls: `bicycle-riding`.
- Paint, tracks, bike boxes and crossrides: `bike-lanes-and-cycle-tracks`, `lane-and-road-markings`, `intersection-layouts`.
- Trail data: `multi-use-trails`.
- Scooter and e-bike vehicles: `shared-e-scooters-and-e-bikes`, `personal-e-scooters-and-e-bikes`.
- Final rider choice and counts: `commute-mode-choice`, `traffic-population-mix`.
- Arguments and chases: `driver-personalities-and-road-rage`, `driver-reactions-after-crashes`.
- Injuries: `struck-by-vehicle`. Fines: `rules-of-the-road`.
- Parked and stopping cars: `on-street-parking`, `pickups-dropoffs-and-double-parking`.
- Riders on the snow-covered network, bicycle theft, racing and group rides.
