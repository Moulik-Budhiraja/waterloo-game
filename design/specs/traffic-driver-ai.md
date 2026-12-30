# Resident drivers who follow lanes, signals and each other

## Summary

Every moving car in Waterloo and Kitchener is driven by a named resident who is going from one place to another. One driver model replaces the campus traffic loop in `src/traffic.ts` for the whole map. A driver keeps a lane, follows the car ahead, signals turns, obeys lights and stop signs, waits for people on foot, and finds a way past a blockage. Honking, braking, swerving, fleeing and chasing follow from what that person could see and who they are. The car moves through the same springs, tyres and collisions as the player's car. The target is Grand Theft Auto V (GTA V) traffic, with fewer stuck drivers.

## References

No footage was timed for this spec, because the computer that wrote it cannot play video. "Search extract" means that only a web search extract was read, so check those values before another item relies on them.

| Source | Date | What it shows | What to take |
|---|---|---|---|
| [GTA V driving style flags](https://github.com/citizenfx/natives/blob/master/TASK/SetDriveTaskDrivingStyle.md) | Undated, read December 2026 | One driving task with separate permissions: stop for vehicles 1, stop for people 2, swerve round all vehicles 4, steer round stationary vehicles 8, steer round people 16, steer round objects 32, stop at lights 128, allow the wrong way 512, change lanes round obstructions 524288. | One model with different permissions. |
| [Vehicles in GTA V](https://www.grandtheftwiki.com/Vehicles_in_GTA_V) | Undated, wishlist link, not opened | Its traffic vehicles. | The model must accept any vehicle row. |
| [Aggressive Driver, GTA Myths Wiki](https://gta-myths.fandom.com/wiki/Aggressive_Driver) | Undated, search extract | Some drivers chase the player after a bump. Drivers threatened from the front drive forward. Bus drivers reverse out of danger. | Chasing after a hit, and flight away from the threat. |
| [Treiber and Helbing, Intelligent Driver Model](https://arxiv.org/html/cond-mat/0210096) | 4 October 2002, read | The car following formula, with time gap 1.5 s, minimum gap 2 m and exponent 4. | The formula and those values. |
| [Treiber, MOBIL lane changes](https://mtreiber.de/MicroApplet/MOBIL.html) | 15 September 2010, read | Lane change rule with politeness 0 to 0.5, safe braking 4 m/s² and threshold 0.2 m/s². | The rule and its limits. |
| [Queue discharge study, Applied Sciences 16(4) 2081](https://www.mdpi.com/2076-3417/16/4/2081) | 20 February 2026, read | First drivers at a green start after a mean of 2.05 s, standard deviation 0.9 s. Headways for positions 1 to 6 are 3.01, 3.43, 2.92, 2.68, 2.56 and 2.54 s. | The green reaction and the start wave. |
| [Highway Capacity Manual chapter 17](https://pessoas.feb.unesp.br/barbara/files/2011/04/17-Unsignalized-Intersections.pdf) | 2000, search extract | A left turn from a major road needs a gap of 4.1 s, and following cars need 2.2 s each. | The opposing gap for left turns. |
| [Green, How Long Does It Take to Stop?](https://www.semanticscholar.org/paper/%22How-Long-Does-It-Take-to-Stop%22-Methodological-of-Green/e74a11f76889544fdb18a5b1e08f952baa29120a) | September 2000, search extract | Brake reaction near 0.7 s when expected, 1.25 s for an ordinary unexpected signal and 1.5 s for a surprise. | Reaction times. |
| [Gates, dilemma zones](https://files.topslab.wisc.edu/publications/2006/Gates%20-%20dilemma%20zones.pdf) | 2006, search extract | First cars to stop at a light brake at 2.19, 3.02 and 3.93 m/s² at the 15th, 50th and 85th percentiles. | The comfortable braking range. |
| [Study citing Doob and Gross on honking](https://www.sciencedirect.com/science/article/abs/pii/S1369847800000231) | 2000, describing a 1968 experiment, search extract | A car blocked a green light. Half of the drivers never honked at an expensive car, and 16% never honked at a cheap one. | Some people never honk. |
| [MTO Driver's Handbook](https://www.ontario.ca/document/official-mto-drivers-handbook/driving-along) | Undated, search extract | Follow at two seconds or more in good conditions. Signal before turns, lane changes and leaving the curb. | When indicators are used. |

Built systems used are `navigation`, `perception`, `resident-model`, `offscreen-city-simulation`, `physics-and-ragdoll`, `junction-control-and-signal-timing`, `capture-harness` and milestone 1 of `personality-traits`. These have a spec but no code yet: `vehicle-handling-physics`, `ground-material-behaviour`, `rules-of-the-road`, `vehicle-lights`, `vehicle-framework`, `fight-or-flight-response`, `moods-and-emotions` and `grt-network-and-timetables`. Today's code was traced on one computer without the game, then checked in the running game on another on 24 December 2026.

## Player experience

The player stands on the sidewalk of University Avenue at noon, about 4 m from the curb. Cars pass in their lanes, and each keeps a gap that grows with its speed. A car that will turn right starts to blink about 30 m before the corner, slows, and turns. At a red light the first car stops just short of the line. At the green it waits about two seconds and moves, and the others follow one after another.

In the bad version cars stop as if they hit a wall, all start in the same frame, or sit behind a parked van for ever.

Each action of the player has its own rule:

- **Walk out far ahead of a car.** The driver brakes smoothly, stops, taps the horn if the player stays, and goes when the road is clear.
- **Step out close to a car.** The driver brakes hard after a human reaction time. If that is not enough, the car swerves where there is room.
- **Stand in front of a stopped car.** The driver waits, honks, and later drives round slowly if the next lane is clear, but never pushes through the player.
- **Park across a lane.** The queue stops, someone honks, and the first driver reverses for room, then passes when the other lane is empty.
- **Drive slowly.** An impatient driver honks and changes lane.
- **Bump a car.** Most drivers stop with hazard lights on. A nervous one leaves. A hot-tempered one follows the player's car, honking.
- **Aim a gun at a driver.** The driver reverses away if the threat is in front and the road behind is clear, and otherwise accelerates away.
- **Shoot nearby.** Drivers who hear it within 40 m react by their nerve.

The player never sees a meter. Lamps, front wheel angle or horn always show the state that controls the next event.

## Behaviour and numbers

### Who is driving

Every driver is a resident from `resident-model`. A driver has five traits between 0 and 1: caution `c`, patience `p`, distraction `a`, heat `h` (how easily they anger) and nerve `n`. Nerve is not a new draw. It is `residents.get(id).personality.resolve`, the value that already decides whether a person fights or runs, or `temper(id)` from `personality-traits` once its milestone 2 uses it for fights. That item's temper is this item's nerve, not its heat. The other four come from the exported `seed()` hash of the resident ID and the trait name, never from the shared traffic random stream, so a person drives the same way every day and after every load.

Today no driver returns. `Traffic.spawn` calls `residentSpawn`, which makes a new `["traffic", n]` role from a saved counter for each new car. Milestone 1 replaces that with an existing resident chosen by the trip source. It must skip anyone dead, absent or already present, because `bind` throws for them. The alias 800000 plus driver ID stays.

| Value | Formula | At 0 | At 1 | Source |
|---|---|---|---|---|
| Time gap `T` | 1.1 + 0.8c s | 1.1 s | 1.9 s | Mean 1.5 s from the Intelligent Driver Model paper |
| Standstill gap `s0` | 1.332 + 1.42c m | 1.33 m | 2.75 m | Current `gap` range, mean 2.04 m |
| Acceleration `A` | 2.44 − 0.94c m/s² | 2.44 | 1.50 | Current `acceleration` range |
| Speed ratio | 1.042 − 0.22c | 1.042 | 0.822 | Current `ratio` range |
| Comfortable braking `b` | 3.9 − 1.7c m/s² | 3.9 | 2.2 | Gates 85th and 15th percentiles |
| Green reaction, first car | 1.1 + 1.8a s | 1.1 s | 2.9 s | Mean 2.0 s, from the 2.05 s queue study |
| Start delay, following car | 0.4 + 0.6a s after the car ahead is released | 0.4 s | 1.0 s | Chosen |
| First horn delay | 2.5 + 6p s | 2.5 s | See below | Chosen |
| Stop sign dwell | 0.818 + 0.644 × priority s | 0.82 s | 1.46 s | Current value |

A resident with `p` above 0.84 never honks from impatience. With even traits that is 16% of drivers, the lower share in the 1968 experiment. The longest delay is therefore 7.54 s. Hazard honks ignore `p`. The stop sign `priority` is a sixth value from the same hash.

### Following a car

The desired gap is `s* = s0 + max(0, vT + vΔv / (2√(Ab)))`, where `v` is the driver's speed and `Δv` is the closing speed. The acceleration is `A[1 − (v/v0)⁴ − (s*/s)²]`, where `s` is the gap between bumpers and `v0` is the lane speed times the speed ratio. The floor for `v0` is 0.5 m/s, so the division is always valid. A gap of zero or less means full braking.

- At 10 m/s behind a car at the same speed, `s*` is 12.33 m for `c` = 0 and 21.75 m for `c` = 1.
- The settled gap is `(s0 + vT) / √(1 − (v/v0)⁴)`.
- Braking is limited to 8 m/s² on dry pavement from milestone 3. The sedan row of the handling spec stops from 50 km/h in 9.9 to 10.0 m, an average of 9.7 m/s², so the tyres keep a margin. Today both `Traffic.advance` and `Cars.request` stop at 5.12 m/s², and milestone 3 raises both together.

A driver looks ahead `max(38, v²/6 + 2v)` m, up to 120 m. That is 50.4 m at 12.4 m/s. Today it is 38 m, and the other terms are chosen.

Stop lines, closed gates and blocked junction exits act as a standing car. The target for the nose is 0.59 m before the line, the current value. A driver sets the brake once speed is below 0.3 m/s and the nose is within 0.45 m of the target, so the nose rests 0.59 to 1.04 m from the line. While the brake is set, `velocity` must read exactly 0, because the approach tests and `response.ts` compare it with zero. In the game today a guided car rests 0.23 to 0.27 m past the point it aims for, at Phillip Street and at RUN-200. The new driver must allow for that lag. If the area that the junction reserves reaches further back, the car's centre holds 0.8 m before it, as today, because `Lane.entries` is measured for the centre. On University Avenue east of Phillip Street the area starts at s = 869.23, so the nose rests 3.5 to 3.9 m from the line.

Speed never jumps. The current code can stop a car in one step when no physics service is present, as in the Node tests. The new model only asks for acceleration, which it integrates directly without physics, so it also runs with no physics, perception, navigation or resident service.

### Weather

`amax` is the braking that the tyre model gives for the current surface and car. For a sedan it averages 9.7 m/s² dry, 8.24 wet, 3.43 on snow and 1.47 on ice, worked out from the stopping distances in `vehicle-handling-physics`. `ground-material-behaviour` keeps those tyre values and will supply them per contact. Today `src/things/physics-and-ragdoll/cars.ts` gives every car a grip of 1.35 in all weather. Until milestone 8 of the handling item, `amax` stays dry.

| Value | Rule | Wet | Snow | Ice |
|---|---|---|---|---|
| Hardest braking requested | min(8, 0.9 amax) | 7.42 m/s² | 3.09 m/s² | 1.32 m/s² |
| Comfortable braking | min(b, 0.45 amax) | Up to 3.71 m/s² | Up to 1.54 m/s² | 0.66 m/s² |
| Time gap multiplier | clamp(8/amax, 1, 2.5) | 1.0 | 2.33 | 2.5 |
| Speed multiplier | clamp(√(amax/8), 0.45, 1) | 1.0 | 0.655 | 0.45 |
| Sideways limit in bends | 3.04 × min(1, amax/8) | 3.04 m/s² | 1.30 m/s² | 0.56 m/s² |

These are chosen.

### Steering and lanes

Drivers steer toward a point on the lane `clamp(2 + 0.62v, 3, 12)` m ahead, which is the current rule. If `e` is the angle to that point and `L` the distance, the requested curvature is `2 sin(e) / L`. Bend speed comes from the sideways limit above and is passed back along the lane, as it is today. The turn speed cap also stays: `√(21 + 5.555 × max(0, distance to turn − 2))` for a turn sharper than 0.32 rad.

A driver changes lane for the route, for a blockage, or for speed. It happens only if neither the new follower nor the driver would brake at 4 m/s² or more. A change for speed also needs a gain of 0.2 m/s² plus politeness times the loss to other drivers. Politeness is `0.5p`. Changes for speed are at least 8 s apart. Route changes start 120 m before the turn. A driver who has not got across by the last 20 m takes the wrong turn and gets a new route. All three are chosen. Navigation has only `drive` and `turn` edges for cars today. Milestone 1 adds a `change` edge every 50 m (chosen) between neighbouring lanes of the same road and direction to `tools/things/navigation/lanes.mjs`. Eleven lane pairs qualify, with centres 2.5 to 4.2 m apart. `allowed`, `quote` and `drive` know only `drive` and `turn` for a car, so all three must learn the new kind.

### Trips

Each driver has a resident, a vehicle, an origin, a destination and a reason. The trip comes from a `TripSource`. `traffic-population-mix` will supply the full set of real trips. Until then the built-in source works like this:

1. It keeps today's metering: one car per 96 to 201 m of lane by road, scaled by `trafficDemand(localHour, dayOfWeek, campus)`. Campus lanes keep their separate profile.
2. It picks an adult resident who is not present elsewhere. Its own table of resident, body and coat is the permission to drive until `vehicle-registry-and-plates` replaces it.
3. The origin is a road portal at least 93 m from the player with 16 m clear, as today, and out of view, which is new. From milestone 7 it can be a parking stall.
4. The destination is a portal that a route can reach, weighted by that road's volume. The 23 entries reach only 1 to 4 of the 23 exits each today, and 2 to 10 with the change edges. From milestone 7, one trip in ten (chosen) ends at a free stall.
5. `navigation` plans the route, and the driver holds that route handle until the trip ends. Every `plan` starts its own browser worker and copies the loaded edges to it. On a busy computer one plan took 0.39 s, and 20 together took 2.0 s and 35 ms of the main thread. At most four plans run at once (chosen), nearest the player first. A driver without a route yet follows the `Traffic.choose` rules.

Navigation has no stall edges or lot roads for cars today. Milestone 7 adds them for the lots it lists.

A car leaves the world only at a portal out of view or by handover off screen. A driver who parks becomes a resident on foot. `src/cabins.ts` starts an exit only when the player opens the door, so milestone 6 adds an entry for a driver who leaves by choice. Leaving a stall means reversing at no more than 1.5 m/s with the swept area clear.

### Indicators

A turn sharper than 0.14 rad needs an indicator from `max(30, 3v)` m before the turn. A lane change or leaving the curb needs 2 s of indicator before the car moves sideways. The indicator stops when the heading is within 0.14 rad of the new lane and the car is 5 m past the turn. Today the lamp starts 32 m before the turn at every speed. The signed `blinker` field shows one side only, so milestone 5 adds a hazard value that lights both until `vehicle-lights` owns the blink. These lead times are chosen.

### Signals, stop signs and gaps

`junction-control-and-signal-timing` installs `traffic.signals` for its surveyed junctions, and throws if a second one is installed. `signals.permit(driver, index, gap, time)` is asked first. Only when it returns undefined does the old 66 s `trafficLight(p.elapsed, group, offset)` cycle apply.

- **Red:** stop at the line.
- **Amber:** let `gap` be the distance from the nose to its target 0.59 m before the line. Continue only if `gap` is below `v² / (2 × min(3.81, 0.9 amax)) + 1.1` m, and `gap + 0.59` is below `v` times the amber time left less 0.084 s. Both are current rules. On dry road at 12.4 m/s the first gives 21.28 m. A controller's `permit` answer already contains both tests for dry road.
- **Green:** wait for the reaction time, then go only if the junction exit has room for the whole car.
- **Stop sign:** the nose reaches the line, speed falls below 0.3 m/s, the dwell passes, and then the driver takes a turn by the priority rules.
- **Left across traffic:** go when the opposing gap is at least 4.1 s and the clearance time plus 1 s.
- **From a minor road:** 6.2 s to turn right and 7.1 s to turn left. Both are chosen.
- **Waiting drivers accept less:** the needed gap shrinks by 0.3 s for each 10 s waited, but never below clearance time plus 1 s. This is chosen.
- **Right on red:** only where the rules item says that the junction allows it. Otherwise the driver holds.
- **Rail gates, dark signals, school buses and emergency vehicles:** the driver obeys the rules item. Today `transit.closed(id)` closes rail gates, the controller runs a dark junction as an all-way stop, and the other two have no rule.

### People on foot

Drivers keep the current measurements. A person counts if they are at least 0.05 m ahead, within the look-ahead, and inside the car's side band of 1.52 to 1.59 m, or will be there within 1.31 s. The car stops 1.363 m short. Milestone 2 adds residents who stand still in the road to the player and walking residents of today.

Drivers react only to people they can see, 55° to each side and up to 60 m by day. The range is `60 − 30 × twilight` m, where `twilight` is `gfx.air.twilight`, so it falls to 30 m at night. A wall, a parked van or a bus blocks the view, and clear window glass does not.

`perception` cannot do this today. `probe(observer, sample, time)` stops at 40 m, and through a windscreen reaches a walking person at only about 33 m in full daylight, 18 m if that person is in shade, and 4 m in the dark. Milestone 2 adds an optional `range` to its observer pose that replaces those limits for drivers only. Occlusion and the 55° angle stay in perception. The driver's own body, pillars and passengers must not block the forward rays. The 60 m is chosen to cover a stop from 14.5 m/s, and the 30 m the 26.34 m emergency stop below. Rays are cast only to people who already pass the distance and side band test.

### Hard braking

A driver brakes hard when stopping in the room left would need more than half of the hardest braking for the surface. That is 4 m/s² on dry road, the safe limit from the lane change source, and 1.55 m/s² on snow. Below that, the following formula gives a normal stop. The reaction time is 0.7 s for a person tracked for at least 1 s and 1.25 s for one newly seen. Braking then builds to 8 m/s² in 0.2 s. At 12.4 m/s the car covers 2.43 m during the build and 8.41 m afterwards, so it needs 10.84 m. With the reaction it needs 19.52 m for a tracked person and 26.34 m for a new one.

The horn starts 0.25 s after the brake and lasts 0.6 to 1.2 s. If the hazard leaves, the brake is released over 0.3 s. A stopped driver waits until the way is clear and then 0.5 s more. The times after the reaction are chosen.

### Swerving

A driver swerves only if all of these are true at the moment the brake starts:

1. Full braking would still hit at more than 2 m/s.
2. The sideways move needed is within reach. Reach is `1.25t²` m, where `t` is the time to impact. The car pushes sideways at 5 m/s² for half the time and straightens for the other half, while braking at 4 m/s². Together that is 6.4 m/s².
3. The side is clear for 1.5 s, with no oncoming car within 3 s, no other person, and no curb with people behind it.

The move needed is half the car width (0.907 m) plus 0.30 m for the person plus 0.40 m of room, less the person's distance from the centre line. On snow and ice both accelerations scale with `amax / 8`. The driver returns once 3 m past, along the current 11 m curve. The limits are chosen to stay inside 8 m/s². Milestone 4 adds the sideways path to the lane request in `lane.ts`, within the 1.3 rad/s yaw limit of `Cars.request`. A push of 5 m/s² at 12.4 m/s needs 0.40 rad/s.

### Horn

| Horn | Length | Used for |
|---|---|---|
| Tap | 0.18 s | A car ahead that has not moved at a green, or a person who stays in the road |
| Double | 0.18 s, 0.14 s pause, 0.18 s | Second honk, 4 s later |
| Long | 0.9 to 2.0 s | Third honk, 4 s later, and chasing |
| Hazard | 0.6 to 1.2 s | Hard braking or a swerve |

All lengths are chosen. A driver honks at most three times at one blockage, and never impatiently in a lawful wait. Each honk goes to `perception.emit` as kind `horn`, which already carries 64 m less losses through walls, and to the subtitles service under its existing `horn` category. The game has no horn sound today, so this item plays a chosen two-tone at 410 and 510 Hz until `vehicle-audio` replaces it.

### Passing

The current same-direction pass stays, with its shift of up to 3.5 m, its speed of 4.2 m/s and its check for fast cars behind. It needs a parallel lane of the same road and a gap of 7 to 14 m that is also at least `3.6 × shift`. New here is the use of the oncoming lane. It needs three things: the car ahead has been still for 3 s with no lawful reason, the rules item allows crossing the line, and the next oncoming car arrives later than the pass time plus 2 s. A 30 m pass at 4.2 m/s takes 7.1 s, so the oncoming lane must be clear for 9.1 s. Until the rules item is built, crossing is allowed only where the road has one lane each way and the opposing lane centre is within 4.2 m, as on Ring Road, Lester Street, Sunview Street and most of Seagram Drive. No driver crosses a raised divider. A driver who sees an empty car or hazard lights from far away stops `3.6 × shift` m behind, leaving room to steer out.

A person who stays in the road is passed at no more than 3 m/s with 1.0 m of room. If there is no room, the driver waits.

### Getting unstuck

Only the first car in a queue acts, and only without a lawful reason to wait. Times count from when it first stopped here. The clock pauses during a pass or reverse, and resets once the car is 5 m past.

| Time | Action |
|---|---|
| 3 s | Look for a pass, then again every 1 s |
| 2.5 + 6p s | First honk |
| 10 s | Reverse `3.6 × shift − gap` m, up to 8 m, at no more than 1.5 m/s, if the area behind plus 1 m is clear |
| 20 s | Ask `navigation` for a new route that avoids this piece of road |
| 45 s | Turn round in three moves if the road is at least 7 m wide and clear for 12 s |
| 90 s | Hand over to the off-screen owner if the car is more than 64 m away and unseen for 5 s. Otherwise turn on the hazard lights and keep trying. Handover starts with milestone 7 |

The times are chosen, 90 s from the current test limit. If a ring of drivers wait on each other for 6 s, the lowest driver ID with room behind reverses 3 m. A car pushed more than 1.5 m or 0.6 rad off its lane drives back when the turning circle allows. It reverses first if the error is above 1.2 rad or something is within 2.5 m of the nose. An overturned car stays where it is with its hazard lights on.

### Fear and anger

Each event has a severity. A gun aimed at the driver is 1.0. A gunshot heard within 40 m is 0.8. A door pulled or a car struck by hand is 0.4. A crash is `min(0.5, Δv / 10)`, where `Δv` is the change in the driver's own speed in m/s, and changes below 0.75 m/s are ignored. The current `Cars` impact code gives closing speed, about twice as much for equal cars that stay together. Milestone 6 therefore stores the car's velocity before the solver step and compares it once contact ends.

No gun, aiming state or shot emitter exists today. Perception's `heard` returns only a sector and a distance band of 4, 16 or 64 m, so once it confirms a sound the 40 m rule measures from the event's own position. The later weapon item calls the same entry as QA `threat`.

- **Flee** if severity is above `0.35 + 0.6n`. The limit runs from 0.35 to 0.95. Everyone flees an aimed gun. `n` below 0.75 flees a gunshot, and `n` below 0.25 a crash of 5 m/s or more.
- **Chase** if a crash or a strike has severity of at least 0.2, `h` is above 0.8, `n` is above 0.5, and the car still drives. With even traits that is one driver in ten.
- **Otherwise** a driver who was hit stops within 3 s, turns on the hazard lights, and drives on after 12 to 20 s. `driver-reactions-after-crashes` will replace this pause. A driver who only heard a gunshot drives on.

All of these limits are chosen.

**Fleeing.** The driver starts 0.7 s after the threat. The target speed is 1.6 times the lane speed, up to 25 m/s, with a time gap of 0.5 s. The driver ignores signals but still avoids people and cars. If the threat is ahead within 45° and 8 m behind is clear, the driver reverses at up to 5 m/s until the threat is 20 m away or the clear road ends, then turns and leaves. If the car is boxed in for 3 s, the driver gets out by the new cabin entry and runs through the current displaced driver code. From then on `fight-or-flight-response` decides, through its `threaten` with kind `gun` or `vehicle`. Flight ends when the threat is 120 m away and unseen for 8 s, or after 45 s. The trip then resumes. A person almost hit gets a `near-miss` event for `moods-and-emotions`. If the driver saw a crime, the `fled` event carries `sawCrime` and the resident ID for `police-response`.

**Chasing.** The driver follows the player's car with a 6 m gap, honks every 3 to 5 s, and drives at up to 1.6 times the lane speed for `20 + 20h` s, or 36 to 40 s. The chase stops if the player is unseen for 5 s, is 90 m away, a siren is within 60 m, the car is disabled, or the player leaves the road on foot. Then the car stops 5 to 8 m away. At most two drivers chase at once. They never ram on purpose.

**Order of rules.** Stunned, fleeing, chasing, hard braking, then everything ordinary. Collision avoidance applies in every state except stunned.

### Same physics as the player

Drivers decide 10 times a second, spread across frames by driver ID, and control the car in every physics step. Each decision requests acceleration, curvature and gear, carried out in one of two ways:

- **Full control** calls `control(handle, {throttle, brake, steer, hand})` from `vehicle-handling-physics`, exactly like the player's car. Today's `Cars.control(car, input)` reads the player's keys. Places go first to a car in contact with the player, then to fleeing or chasing, then to reversing, swerving or recovering, and then to the nearest cars. At most 12 cars use it.
- **Guided** gives acceleration and yaw rate to the same springs and tyre forces. `Traffic.tick` already does this for every loaded traffic car through `bodies.cars`.

A car stays in one mode for at least 1 s. Guided cars cannot reverse, so reversing needs a full control place. Twelve full control cars cost 0.55 ms in two steps by the prototype figures in the handling spec, within its limit of 1.0 ms.

## States and edge cases

- **The threatening person blocks a fleeing driver.** The driver steers round if there is room and otherwise brakes.
- **The player pulls the driver out.** When `src/cabins.ts` claims the car, this item stops deciding and releases the route handle. The person becomes a displaced driver.
- **The displaced driver comes back.** The driver asks for a new route from the car's current pose.
- **The player steals a car with a trip.** The trip ends as "vehicle taken". The resident keeps the destination for `commute-mode-choice`.
- **Two threats at once.** The higher severity wins, then the nearer. A second threat during flight restarts the 45 s limit once only.
- **A crash during a chase.** The driver is stunned by the current rule, and gives up if the car no longer drives.
- **Both cars in a crash.** Each driver judges it from their own speed change. An empty car does nothing. Bus drivers, once the transit item registers them, follow the "otherwise" rule and never chase.
- **All 12 full control places are taken.** Fleeing and chasing cars continue in guided mode without reversing. A stuck driver waits for a place.
- **Navigation returns no route.** The driver keeps the lane and asks again every 5 s. After three failures the destination becomes the nearest portal.
- **A new route while moving.** Today `plan` cancels the driver's old handle, `guidance.before` returns 0 until the new one is ready, which would stop the car dead, and `drive` refuses a car more than 1 mm from the handle's start. Milestone 1 therefore plans under a second actor name from the point on the lane centre 3 s ahead, keeps the old handle meanwhile, and adds `adopt(driver, handle)`, which takes over once the car's lane position reaches that point and measures the gap along the lane.
- **A route answer arrives late.** Each request carries a revision number. An answer with an old one is released and ignored.
- **A road closes ahead.** The driver replans, and a driver already on the closed part drives out of it.
- **Perception is late or missing.** The driver keeps the last known position for 1 s, then uses the current distance and side band check without sight lines.
- **No owner answers for a junction with a stop line.** If the controller, the rules item and `trafficLight` all give nothing, the driver treats it as an all-way stop. A junction with no surveyed stop line keeps the current `Crossings.reserve` priority.
- **Signals change while a car is over the line.** The driver clears the junction.
- **The player lies on the road, dead or ragdolled.** The body counts as a person. Drivers stop, or pass under the 3 m/s rule.
- **The player stands on a car roof, in a bus or on a train.** The person rule skips riders, as it does today.
- **The player is in a building or on a bridge.** The player counts only within 3.1 m of the road surface in height, and anyone else within 2.419 m, as today.
- **Pause, sleep and loading.** All timers use game time. On load, drivers and trips are made again from demand, as today.
- **Streaming.** From milestone 7, a car whose road is not loaded belongs to the off-screen owner. Until then `Traffic.transfer` freezes it in place and returns it, with the same resident, when its 256 m area loads again. Where ground is missing ahead, the edge acts as a stop line.
- **Fast travel.** Nearby cars hand over. New ones are placed at least 93 m away before the picture returns.
- **Low frame rate.** Decisions are caught up once, not repeated.

## Interfaces

### What this item provides

The code lives in `src/things/traffic-driver-ai/`, with tools in `tools/things/traffic-driver-ai/`. The public service is `Drivers`:

- `get(id)` and `near(x, z, radius)` return the resident ID, vehicle, trip, state, intent, traits, speed and time at rest.
- `request(command)` accepts `pullOver`, `hold`, `follow`, `convoy`, `chase`, `flee`, `park`, `setSpeed` and `release`. Each command has an owner, a priority and an expiry in seconds. The higher priority wins, and collision avoidance always applies.
- `registerTripSource`, `registerProfile` and `registerBehaviour` let later items supply trips, traits and special manoeuvres.
- `on(name, handler)` reports `spawned`, `yielding`, `horn`, `indicator`, `braking`, `swerved`, `fled`, `chased`, `stuck`, `recovered`, `crashed`, `parked` and `retired`.
- `playerHorn(x, z)` is the hook for the player's own horn. Only a driver who has headed a blockage for 3 s looks for a way to move.
- `stats()` returns counts, milliseconds and rows without connections.

The QA controls are on `walk.driversQA`. Each belongs to the milestone in brackets: `route`, `spawn` with fixed traits, `trace` and `bench` (1), `signal` and `person` (2), `mode` (3), `hazard` (4), `block` (5), `threat` (6), and `trips` (7). `route` builds a private navigation network and a matching `Lane` in `traffic.lanes` for one test, as `car-lab.ts` of `physics-and-ragdoll` does, clears other cars from the site, and removes it all afterwards. `threat` creates an aimed gun, a shot, a strike or a crash of a given speed change, and `hazard` can also place an opaque box. The item registers a capture adapter with `registerCapture`, so a harness case can call the same controls through its `fixtures` field.

### What this item needs

| Item | What is used | State today, and what to do meanwhile |
|---|---|---|
| `vehicle-handling-physics` | `control`, `read`, `rowFor`, tyre limits by surface | Not built. Guided mode only. Milestone 3 waits for its milestones 7 and 8. |
| `navigation` | `plan`, `drive(driver, handle)`, `cancel`, `project`, `prohibit`, gates | Built. `drive` needs a ready handle in mode `drive`, supported on the car's lane and within 1 mm of the car. Milestone 1 adds `change` edges and `adopt`. `plan` needs a browser worker, so Node tests use the `Traffic.choose` rules. |
| `rules-of-the-road` | `evaluate`, `observe` | Not built. `signals.permit`, `trafficLight` and the current stop sign rule |
| `junction-control-and-signal-timing` | `traffic.signals` | Built. Kept as the only signal owner |
| `perception` | `probe` with the new `range`, `emit` | Built, without `range`. Distance and side band check where the service is missing |
| `resident-model` | `get`, `resolve`, `bind`, `fact` | Built. A generated `traffic` role in Node tests |
| `offscreen-city-simulation` | One owner per car, handover with pose, speed and route distance | Built for service vehicles only. See below |
| `vehicle-lights` | `request` for brake, indicator, hazard | Not built. Current `blinker` and `brake` fields |
| `vehicle-audio` | Horn and tyre sounds | Not built. The two-tone horn |

**Ordinary cars off screen.** `registerOperator` takes a fixed list of units, checks each against seven service classes, and saves its orders. Units cannot be added or removed later. Milestone 7 adds a `private` class and `addUnit` and `removeUnit` for an operator that is already registered, with ordinary cars left out of the save. The adapter uses the existing `stageLive`, `snapshotLive` and `releaseLive`. Handover happens when a 256 m page loads or unloads.

Navigation owns the legal route, the rules item permission, this item when and how the car moves, and the handling item what the tyres do.

### What replaces the old loop

| Old behaviour in `src/traffic.ts` | New owner |
|---|---|
| `spawn`, perimeter metering in `advance`, `clock`, `residentSpawn` | Built-in `TripSource` |
| `choose` | `navigation.drive` with the driver's handle |
| `destination`, stop line approach | Signal and stop rules of the driver |
| `follow` | Car following formula |
| `avoid`, `yieldMerge` | Passing and lane change rules |
| `yieldWalk` | People on foot |
| `junctions` and `Crossings.reserve` | Kept as the check that the exit has room |
| `guidance`, `signals`, `pedestrianLimit` | Kept as the inputs of navigation and the junction controller |
| `handoff`, `transfer`, `parkDistant`, `isDistant` | Off-screen handover and `request` |
| `bus`, `playerCar`, `obstacles` | Registered as bodies that every driver can see |
| `cells`, `visible`, `routes`, `lanes`, `cars` | Kept as read-only views on `Drivers` |
| `refreshVehicles` | Kept until `vehicle-framework` takes it over |

These callers must move or be checked in the same milestone that changes their field:

- **Core source that reads `Traffic` or its drivers:** `main.ts`, `shift.ts`, `sound.ts`, `motors.ts`, `driving.ts`, `cabins.ts`, `response.ts`, `neighbours.ts` and `junctions.ts`. `encounters.ts` receives drivers only through `cabins.ts`, as ID 800000 plus driver ID.
- **Core source to check, which shares rules or keys only:** `fleet-world.ts` and `streets.ts` for `trafficLight`, `connections.ts` and `city-state.ts` for `trafficKey`, `physics.ts` for the `traffic` barrier flag, and `boarding.ts`, whose coach rules `shift.ts` applies to traffic. `traffic-hours.ts` stays as it is.
- **Things:** `navigation`, `offscreen-city-simulation`, `resident-model`, `perception`, `physics-and-ragdoll`, `junction-control-and-signal-timing`, `world-streaming`, `exposure-and-tonemapping`, `sign-face-generator` and `capture-harness`. Also check `damage-model`, `street-furniture-survey`, `inventory-and-ownership` and `events-calendar`.
- **Tests:** `traffic`, `traffic-clock`, `free-roam`, `streets`, `driver-return`, `phillip-exit`, `response`, `world-streaming`, `albert-university`, `junction-control-and-signal-timing`, `src/things/physics-and-ragdoll/cars.test.mjs`, `tools/things/navigation/drive.test.mjs`, and `live.test.mjs` and `rail.test.mjs` in the junction tools. All 166 tests in these files and the `traffic` test pass today. The play scripts are `driver-return-play`, `driver-opening-play`, `driver-interrupt-play`, `driver-contact-play` and `household-play`.
- **Tools:** the audits in `tools/world/findings` that import `Traffic`, `tools/things/physics-and-ragdoll/cars.mjs`, the `municipal`, `lanes`, `city` and `check` tools of `navigation`, `queries.mjs` of `world-streaming`, the `traffic`, `fleet`, `check` and `work` tools of `offscreen-city-simulation`, the `check` and `frames` tools of `junction-control-and-signal-timing`, and `tools/streets-hours.mjs`.
- **Saved values:** `city-state.ts` drops every `driver/` key on load, because traffic is made again. `response.ts` takes a car on lane 24 as `traffic.handoff` and waits until it is past s = 685.9 with a velocity of exactly 0 for 2 s. It must use `request` with `follow` and `hold` in place of setting fields, and `hold` must end at that exact zero.

During the change, one driver is ticked by the old code or by the new code, never both.

### Hooks for later items

| Hook | Items that use it |
|---|---|
| `registerTripSource` | `traffic-population-mix`, `commute-mode-choice`, `goods-movement-truck-trips`, `taxi-fleet-and-stands`, `school-buses`, `event-move-in`, `job-bus-driver-routes` |
| `registerProfile` | `driver-personalities-and-road-rage`, `resident-crash-rates-and-causes`, `job-driving-instructor` |
| `registerBehaviour` | `stop-signs-and-crossovers`, `roundabout-driving`, `cyclist-traffic-behaviour`, `highway-and-merging`, `yielding-to-emergency-vehicles`, `parking-manoeuvres`, `drive-thru-queues`, `pickups-dropoffs-and-double-parking`, `pedestrian-yielding-and-near-misses` |
| `request` | `job-taxi-rideshare-driver`, `rideshare-and-taxi-backend`, `job-paramedic`, `crime-street-racing`, `job-construction-flagger`, `job-crossing-guard`, `heist-uptown-bank`, `heist-armoured-truck`, `quest-random-street-events`, `police-response`, `traffic-enforcement`, `processions-and-convoys` |
| `on` and `near` | `street-crossing-behaviour`, `struck-by-vehicle`, `pull-driver-out`, `driver-reactions-after-crashes`, `ambience-roads-and-highways`, `radio-news-and-traffic-reports`, `vehicle-audio` |

## Coverage

The model covers every public road lane that `navigation` connects to a portal, and every parking lot with a route edge. Today `plan.data.drives` holds 41 lanes on 15 streets, 68.2 km with 31 turns. They include University Avenue, Columbia Street West, Westmount Road and Ring Road.

`navigation` also publishes 214 municipal carriageways on 71 other streets, 44.7 km in all, King Street among them. They have no turns or stop lines, so a car on one would appear and vanish at the ends of a block. A lane gets trips only once turns connect it to an entry and an exit. `road-network-geometry` and `intersection-layouts` own those turns. Milestone 7 creates the `Lane` for such a row from its page edges.

All four current car bodies use it, and any later row in the vehicle list works through `rowFor`. Buses can use the following, stopping and person rules once registered.

Every car on a loaded 256 m page uses the full decision rules, including cars past the 274 m picture limit. From milestone 7 the off-screen owner moves cars on unloaded pages along the same routes at the same speeds.

## Art direction

This item adds no models, triangles, draw calls or textures. Its state shows only through parts that other items own: lamps, front wheel angle, body pitch and roll, and the person in the seat. The fallback horn is generated in code.

## Milestones

```json
[
  {"title": "One driver model with trips, lanes and following", "goal": "Residents from the built-in trip source drive navigation routes on the current streets, keep their own gap and speed, and change lane for their route over new navigation change edges, while the old stop and avoid rules still serve them."},
  {"title": "Signals, stop signs, indicators, gaps and people on foot", "goal": "Drivers stop at lines and gates, start as a wave after a green, signal turns, accept safe gaps and stop for every person they can see, including the player, using a new driver range in perception."},
  {"title": "The same physics as the player's car", "goal": "Once vehicle-handling-physics supplies its controls and surface grip, up to twelve drivers use them and the rest use guided cars on the same tyres, with an 8 m/s² brake limit and braking, gaps and speed that follow the weather."},
  {"title": "Horn, hard braking and swerving", "goal": "A driver surprised by a person reacts after a human delay, brakes at the tyre limit, honks, and swerves only when braking is not enough and the side is clear."},
  {"title": "Passing and getting unstuck", "goal": "The first driver in a blocked queue honks, reverses for room, passes through a clear oncoming lane, replans or turns round, and never acts while the wait is lawful."},
  {"title": "Fleeing, chasing and stopping after a hit", "goal": "Threats and crashes make drivers flee, chase or stop with hazard lights according to their traits and what they saw or heard."},
  {"title": "The whole map on one driver model", "goal": "Every connected lane and portal uses the model, listed parking lots gain navigation edges, the off-screen service gains ordinary cars and takes them over without a visible change, and the old traffic loop is deleted."}
]
```

## Acceptance checks

None of these checks has been run, because the model does not exist. Each expected value is worked out from the formulas and data above. The sites, cameras, signal plan, stopped cars and weather pin were tried in the game on 24 December 2026. The `walk.driversQA` controls and the fixture arrive with the milestones named under Interfaces.

**Common setup.** Capture harness cases with `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, `viewport` [960, 540] and `wait` game, fonts, terrain and pose, on Ralph. The harness replaces `Date`, runs 60 ticks a second and needs an even `ticks`. Wide views are `fixed` cameras with an absolute height, a positive pitch looking down, and a 56° field of view. The `traffic-driver-ai` fixture sets test cars, people and signals, and keeps others off the site unless a check asks for them. Positions are metres east (x) and south (z). "Middle driver" means traits of 0.5, giving `T` 1.5 s, `s0` 2.042 m, `A` 1.97 m/s² and `b` 3.05 m/s². `walk.driversQA.route` sets the lane speed so that `v0` has the value given.

**Sites.**

- RUN is Columbia Street West from (−1309.12, −48.95), yaw −1.1157. Forward is (0.8981, −0.4399) and right is (0.4399, 0.8981). The start lies inside the Westmount Road junction, and the next signal line is 1,043 m on. `vehicle-handling-physics` records 1,100 m sampled in the game with nothing in the way and no grade above 3.6%.
- RUN-200 is the point 200 m along, at (−1129.50, −136.93). The player stands 6 m to its right at (−1126.86, −131.54), yaw 2.026, pitch 0, facing the oncoming cars. The wide camera is 26 m to the left, `at` [−1140.94, 22.08, −160.28], `angles` [−2.686, 0.55], 18 m above the road. Trees hide the road from the right side. The raised median starts about 3 m left of RUN.
- RUN-400 is at (−949.88, −224.91), and the player stands at (−947.24, −219.52) with the same yaw.
- LOT is the asphalt round (−20, −952), clear from x −25 to 60 and z −970 to −900, ground 7.6 to 8.7 m. The player stands at (3, −942), yaw 0, pitch 0. The wide camera is `at` [14, 34, −900], `angles` [0, 0.647].
- PHILLIP is lane 9 of University Avenue, westbound, with its stop line at s = 874.3. The player stands at (492, −259), yaw 2.22, pitch 0.14. The wide camera is `at` [508, 22, −265], `angles` [2.08, 0.45]. Setting `p.elapsed` does not change this light, and the live controller rests on green for University Avenue. The fixture calls `walk.junctionQA.setPlan(1)`, which starts a fixed plan with 30 s of green, 4 s of amber and 2 s of all-red for Phillip Street. University Avenue turns green at 36.0 s. Do not call `freezeActors(true)`, which stops the plan.

1. **Milestone 1, player view, RUN-400.** A leader holds 10 m/s. A middle driver with `v0` 14 m/s starts 40 m behind its bumper at 10 m/s. `s*` is 2.042 + 15 = 17.04 m, and `√(1 − (10/14)⁴)` is 0.860. After 40 s the gap is 19.8 m within 0.5 m, or 1.98 s. The player sees about four car lengths between them.
2. **Milestone 1, wide view, RUN-200.** From the settled state of check 1, the leader brakes at 5 m/s² to rest, inside today's limit of 5.12. It covers 10² / 10 = 10 m. The follower never touches it and rests 2.04 to 2.49 m behind. Speed never changes by more than 5.12 m/s² × the step time.
3. **Milestone 1, edge case, RUN.** Repeat check 1 with `c` = 0 and then `c` = 1, keeping `v0` at 14 m/s. The gaps are 12.33 / 0.860 = 14.3 m and 21.75 / 0.860 = 25.3 m, within 0.7 m. A middle driver alone reaches 13.8 to 14.0 m/s within 30 s of a standing start. Reload and call `spawn` with the same resident ID: all five traits and the stop sign priority are identical, and nerve equals `personality.resolve`.
4. **Milestone 2, player view, PHILLIP.** The light is red for 36.0 s. A middle driver starts with the plan at s = 760 m, at 12.4 m/s, with a right branch to lane 16 at s = 875.45. The indicator starts at s = 838.25 to 845.45, which is 37.2 to 30 m before the branch. The centre of the car rests at s = 867.98 to 868.43. It holds through the red, because the controller allows no right on red here. It moves off at 38.0 s, 2.0 s after the green, within 0.1 s, and reaches lane 16 with no overlap. Nobody may be on the Phillip crosswalk, because the controller holds the turn for them.
5. **Milestone 2, wide view, PHILLIP.** Five middle drivers queue in lane 9 with a straight route, placed before the plan starts. After the green at 36.0 s the trace releases them at 2.0, 2.7, 3.4, 4.1 and 4.8 s, each within 0.15 s. A car moves only as its gap opens, so speed passes 0.05 m/s at 2.0, 2.8, 3.6, 4.4 and 5.3 s, within 0.3 s. A separate integration gave 2.83, 2.66 and 2.57 s between noses at the line for positions 3 to 5, and the study 2.92, 2.68 and 2.56 s. The mean must be 2.4 to 3.0 s. Today all five start within 0.6 s of the green.
6. **Milestone 2, player view, RUN-200.** The player walks to the lane centre when a middle driver at 12.4 m/s is 80 m away, and stays. The driver stops without hard braking, with its nose 1.36 to 1.82 m from the player. The player leaves, and within 5 s the car is more than 8 m past and above 6 m/s, as in the current test.
7. **Milestone 2, edge case.** The sign is on Hagey Boulevard, lane 4, s = 880.42, at (−329.43, −460.76). The gate is on Columbia Street West, lane 0, s = 1080.13, at (−66.53, −666.08). They are the first of each in lane order. At the sign, a driver with priority 0 waits 0.82 s and one with priority 1 waits 1.46 s, within 0.1 s. At a closed gate the nose rests 0.59 to 1.04 m from the line, and the driver starts only after the gate opens. Four limits in the two approach tests of `tests/traffic.test.mjs` change. The gate stop limit goes from 0.72 to 1.04 m, the person stop limit from 1.74 to 1.82 m, and the time to come to rest from 7 to 12 s. The same integration rests after 7.0 to 9.6 s, 0.82 to 0.96 m from the gate and 1.59 to 1.73 m from the person. The time to drive away goes from 5 to 8 s, because the slowest driver reacts in 2.9 s and needs 4.1 s more to reach 6 m/s. Both tests still require a velocity of exactly 0, with none of the optional services.
8. **Milestone 3, player view, RUN-200.** A sedan under full control stops from 12.4 m/s behind an invisible stop line at RUN-200. The nose dips and returns, all four wheels turn at road speed, and braking stays below 8 m/s². No frame shows a speed drop larger than the braking allows.
9. **Milestone 3, wide view, LOT.** Run the same 5 s script twice from (−20, −952), facing east: accelerate at 1.5 m/s² for 3 s, then brake at 3 m/s² for 1.5 s. The first run uses full control, the second guided mode. The car reaches 4.5 m/s, covers 6.75 m and then 3.38 m, and ends at 10.1 m. The two paths stay within 0.25 m of each other.
10. **Milestone 3, edge case, RUN.** Needs surface grip from milestone 8 of the handling item. Set the snow with `walk.environmentQA.replacePins('drivers', {global: {snowDepthM: 0.05}})`, because `sky` `Snow` alone does not fix a depth. A middle driver uses a time gap of 1.5 × 2.33 = 3.5 s and a target of 14 × 0.655 = 9.2 m/s. Hard braking stays at or below 3.09 m/s². Then ask for 13 full control cars: `stats()` shows 12 in full control and one guided, and no car changes mode twice within 1 s.
11. **Milestone 4, player view, RUN-200.** A middle driver travels at 12.4 m/s. `hazard` puts the player in the lane centre, newly seen, 30 m from the nose. The car needs 26.34 m, so it stops 3.7 m short, within 1.0 m. Times count from the first decision that sees the player, and `hazard` places the player on that tick, because decisions are 0.1 s apart and 0.1 s is 1.24 m of travel. The brake lamps light at 1.25 s and the horn starts at 1.50 s, each within 0.05 s. At 22 m, with the player tracked for 1 s already, it needs 19.52 m and stops 2.5 m short, within 1.0 m.
12. **Milestone 4, wide view, RUN-200.** The player is newly seen 24.5 m from the nose and stands 0.9 m right of the lane centre. After 15.5 m of reaction, 9 m is left. Braking alone would hit at 5.4 m/s. Time to impact is 0.84 s, so reach is 0.88 m, and the move needed is 1.607 − 0.9 = 0.707 m. The car swerves left, misses, and is back in its lane. Repeat with the driver's lane 2.5 m to the right of RUN, a second QA lane 3.3 m to its left, and an oncoming car on it 2 s away: the driver only brakes.
13. **Milestone 4, edge case, RUN-200.** Repeat check 12 with the player in the lane centre. The move needed is 1.607 m, which is more than 0.88 m. The driver brakes straight and hits at 5.4 m/s, within 0.8 m/s. Then newly seen at 22 m in the lane centre: 4.07 m is left after the build, and the impact is at 8.3 m/s, within 0.8 m/s. Then step out from behind an opaque QA box, 7.0 m long, 2.4 m wide and 3.1 m high, beside the lane: the reaction clock starts in the first decision with a clear sight line, never earlier.
14. **Milestone 5, player view, LOT.** A QA road runs east along z = −952 with an oncoming lane at z = −955.3. An empty sedan stands at (10, −952). A middle driver is stopped behind it at (3.2, −952). The driver honks at 5.5 s and 9.5 s and starts to reverse at 10 s, each within 0.15 s. The shift is 2 × 0.907 + 0.66 = 2.474 m, and 3.6 × 2.474 = 8.91 m. With 2.06 m of gap already there, it reverses 6.8 m within 0.3 m, in at least 4.6 s. Today a car sent at the same sedan waits for ever.
15. **Milestone 5, wide view, LOT.** Continue check 14. The car indicates left for 2 s, passes at no more than 4.2 m/s without touching the parked car, and is back at z = −952 within 0.5 m by 35 s. Repeat with an oncoming car that arrives 6 s after the indicator starts: the driver lets it by first.
16. **Milestone 5, edge case, LOT.** Put another car 1.0 m behind the driver: no reverse happens and the cars never touch. Then hold a lawful red for 60 s in front of a driver with `p` = 0: there are no honks, no reverse and no pass. Then use a driver with `p` = 0.9 behind the empty car: there are no impatient honks, but the reverse still starts at 10 s.
17. **Milestone 6, player view, LOT.** A middle driver is stopped at (3.2, −952), facing east. The player stands at (11, −952), yaw 1.5708, and `threat` reports a gun aimed at the driver from there. The empty sedan of check 14 is removed. Severity 1.0 is above 0.35 + 0.3 = 0.65. The car starts to reverse at 0.7 s within 0.1 s. At 2.0 s its speed is 1.3 × 1.97 = 2.6 m/s backwards, within 0.8 m/s. It never passes 5 m/s in reverse.
18. **Milestone 6, wide view, RUN-200.** The player's car taps a driver with `h` = 0.9 and `n` = 0.6, changing the driver's speed by 3 m/s, then leaves along RUN at 12 m/s, held by `hold: 43.2` and `line: true` of `walk.handling`. Severity is 0.3, below the flight limit of 0.71. The driver chases for 20 + 18 = 38 s, within 1 s. The settled gap is 6 m within 1.5 m. There are 7 to 13 honks and no second contact.
19. **Milestone 6, edge case, LOT.** `threat` makes a shot 30 m from two drivers, with nothing between. The one with `n` = 0.7 has a limit of 0.77 and flees. The one with `n` = 0.8 has a limit of 0.83 and drives on. A shot at 41 m moves neither, although both hear it in the same 64 m band. A crash that changes the driver's speed by 5 m/s makes `n` = 0.2 flee (limit 0.47), and `n` = 0.3 with `h` = 0.5 stop with hazard lights (limit 0.53). With three drivers fit to chase, only two do.
20. **Milestone 7, player view, PHILLIP.** With normal live traffic, stand for 5 minutes, or 18,000 ticks, and record each car that passes. Every one has a resident ID, a permitted vehicle, an origin, a destination and a reason in `get`. No resident drives two cars. No car appears or disappears in the picture.
21. **Milestone 7, reduced detail comparison.** Record 20 cars from RUN-200, some as they cross the 274 m picture limit and at least 5 as their 256 m page unloads and loads again. Move the player away and back to cause that. Compare each with a full rules run of the same trip. A car must have moved on while its page was unloaded, which today's frozen cars would fail. Position differs by less than 0.5 m and speed by less than 0.3 m/s across each handover. Pictures one frame before and after show no jump beyond one frame of travel.
22. **Milestone 7, wide view, whole map.** Run `tests/traffic.test.mjs` for 4 minutes on the new model. There are no red lights, closed gates or stop signs ignored and no overlaps. There are more than 320 stop lines, 24 gates and 10 stop signs passed per minute, more than 24 transfers per minute, 300 to 780 cars, and no wait above 90 s. These limits are for today's 41 lanes, so the test keeps later lanes out of them. The current loop gave 723 stop lines and 56 transfers per minute, a peak of 615 cars and a longest wait of 39.9 s on 24 December 2026. All behaviours in `tests/free-roam.test.mjs` also pass. That file sets driver fields directly, so port each setup without loosening what it asserts. If the stop line count falls short, first change the time gap to 0.9 + 0.8c and update checks 1, 3 and 10.
23. **Milestone 7, edge case.** Save and load during a pass, a flight and a parking move. Those actions end on load. No car starts inside another, no resident is bound twice, no `driver/` key survives, and the car that was parking is neither lost nor duplicated. Delay every route answer by 2 s and reject one in five: no car stops in a junction for more than 5 s because of it. A search finds no remaining import of the old decision functions.
24. **Milestone 7, performance.** Before milestone 1, record the median and 95th percentile frame time of the current loop at the PHILLIP player pose at noon for 60 s on an idle computer. Use live play, because the capture harness replaces `performance.now`. Call `walk.freeze()` before `walk.go` and `walk.freeze(false)` after it, because the frame loop cancels the travel otherwise. The computer used for this spec was too busy for a baseline. `Traffic.advance` alone took 0.21 ms per frame with 122 cars. With the new model the median rises by at most 0.5 ms. The full control cars cost at most 1.0 ms per frame. Repeat with 12 full control cars that all flee. Draw calls and triangles do not change for the same cars.

A failed check keeps its milestone open. Record a player view and a wide view video for each milestone.

## Out of scope

- `traffic-population-mix`: the true number, mix and timing of trips.
- `driver-reactions-after-crashes`: arguments, insurance, reports and repairs.
- `driver-personalities-and-road-rage`: getting out to fight, and richer personalities.
- Their own items, through `registerBehaviour`: roundabouts, highway merging, parallel parking and drive-through queues.
- `police-response`: pursuit tactics.
- `vehicle-audio`: recorded horn, tyre and engine sounds.
- `vehicle-lights`: lamp models and blink timing.
- Bicycles, scooters, trains and walkers' paths.
