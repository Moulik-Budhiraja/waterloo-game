# What drivers do after a crash

## Summary

After a collision each driver makes one choice, based on who they are, what they are hiding and how hard they were hit. Most stop, put on the hazard lights, get out, look, talk or argue, and swap insurance details. Others sit shaken, call the police, leave because they are drunk or in a stolen car, or chase and even ram a player who drives off. Bystanders film and passing drivers slow to look. Every scene has a time limit, so no crash blocks a street for good. This item replaces the short pause that `traffic-driver-ai` uses as a placeholder.

## References

"Fetched" means the page was opened through a tool that summarises it. "Search extract" means only a search result's text was read. No footage was watched or timed.

- [Waterloo Regional Police, report a traffic collision](https://wrps.ca/report-traffic-collision), fetched, no date on the page. Police are called for injury, a crime such as impaired driving or a stolen car, damage to other property, a pedestrian or cyclist, an uncooperative driver, or a hit-and-run. Above $5,000 in damage without those, drivers go to the Collision Reporting Centre. This gives the call rule and the swap of names and insurance details.
- [Collision Repair Magazine on the $5,000 threshold](https://www.collisionrepairmag.com/news/collision-repair/article/15735112/reporting-rises-ontario-collision-reporting-threshold-increases-from-2000-to-5000), search extract. The combined damage limit rose from $2,000 on 1 January 2025.
- [Failing to remain at the scene](https://www.otdlegal.ca/practice-areas/failing-to-remain/), a law firm's page, search extract. Drivers must stay, help and give their details.
- [Ontario Fault Determination Rules](https://faultchecker.ca/fault-rules), search extract; the official page refused the fetch. The rear car, the car changing lanes and the car that hits a parked car are each 100% at fault. This decides whom a driver blames.
- [AAA Foundation on hit-and-run](https://newsroom.aaa.com/2026/03/fatal-hit-and-run-crashes-reach-record-high-aaa-foundation-study-finds/), March 2026, search extract. A driver fled in 15% of US police-reported crashes in 2023, and impairment is the most cited factor. This sets the size of panic flight.
- Knoop and others on [rubbernecking](https://www.victorknoop.eu/research/papers/2013tgfsha_full.pdf), search extract. About 10% of accidents slowed the opposite direction, where capacity fell by half. This gives the direction of the effect, not the numbers used here.
- [Crash Encounters](https://www.gta5-mods.com/scripts/crash-encounters), a mod for GTA V, version 0.4.1 of 4 May 2026, fetched. Drivers get types after a crash and a shock pause before they get out. Used for structure only; nothing is copied.
- [GTA Myths, Aggressive Driver](https://gta-myths.fandom.com/wiki/Aggressive_Driver), search extract. In GTA V some drivers chase after a bump and fight when confronted. No timing was found.
- Project sources: `design/specs/traffic-driver-ai.md`, `perception.md`, `moods-and-emotions.md`, `fight-or-flight-response.md` and `driver-personalities-and-road-rage.md`; `src/cabins.ts`, `src/traffic.ts` and `src/things/physics-and-ragdoll/cars.ts`.

## Player experience

I clip a sedan at a light. Its hazard lights come on. Soon a woman gets out, bends to look at her bumper, and comes over to my window. I can swap details, say sorry, argue, pay her cash, or drive away.

If I am polite it is over in under a minute. If I argue with a hot-headed driver, it can become a fist fight. If I leave, she may write down my plate and call the police, or she may get back in and come after me with her horn going. A very angry driver who catches up honks and then hits my bumper.

After a hard crash one driver sits with both hands on the wheel and does not move. I can go to the window and ask if they are all right. Another is already on the phone to 911. Late at night a swerving car hits a parked one and drives off, or its driver gets out and runs.

People on the sidewalk hold up phones. Cars crawl past with faces turned toward us, then speed up again. The walk, the voice and the hands show me which kind of driver I have hit.

## Behaviour and numbers

Every value without a named source is chosen, and the reason is beside it. Times are simulation seconds, distances are metres and speeds are metres per second.

### The crash record

A crash begins when a moving vehicle with a driver touches another vehicle, a person or a fixed object and the driver's own speed changes by `Δv` of at least 0.75 m/s. That is the floor in `traffic-driver-ai`, which stores the speed before the solver step. The closing speed in `cars.ts` is about twice `Δv` for equal cars, so it is not used.

Contacts between the same two vehicles within 10 s are one crash with the largest `Δv`. Other vehicles touched within 10 s and 15 m join the same scene, up to six. A seventh uses the plain 12 to 20 s pause of `traffic-driver-ai`. Six is chosen.

| Level | Own `Δv` | Reads as |
|---|---|---|
| Touch | 0.75 to below 1.5 | A nudge |
| Minor | 1.5 to below 4 | A dented bumper |
| Serious | 4 to below 8 | Bent panels |
| Severe | 8 and above | A wreck |

The level rises by one, to Severe at most, if the driver's car can no longer drive. It is at least Serious if anyone is hurt. The bounds are chosen. Each driver has their own level, so a truck's driver can feel a touch while the small car's driver feels a serious crash. The scene uses the highest level.

### Who is blamed

The first matching line decides, for both drivers. The road owner's data gives lanes and signals.

1. The car that struck a parked or empty car is at fault.
2. The car that struck another from behind, within 45° of its heading, is at fault.
3. The car that was changing lanes, reversing or leaving a parking space is at fault.
4. The car that entered against a red light or stop sign is at fault.
5. Otherwise each driver blames the other.

This is only what drivers believe. Legal fault belongs to `collision-handling`.

### The choice

The driver chooses once, `1.0 + 0.4Δv` seconds after the end of contact, and never later than 6 s. That is 1.3 s at 0.75 m/s, 2.2 s at 3 and 6 s from 12.5 upward. The delay is chosen as a shock phase. Flight and chase in the table keep the 0.7 s start of `traffic-driver-ai` instead. The existing stun of at most 1.6 s still holds the car, and flight and chase wait for it.

Draws are `random(seed(JSON.stringify(['driver-reactions-after-crashes', 1, id, crash, name])))()`, with `seed` from `resident-model` and `random` from `src/geo.ts`. `crash` is a whole number from a counter in this item's own save, which goes up by one per crash and never restarts. A number counted per day would repeat after a reload. `t` is temper and `n` is nerve from `traffic-driver-ai`, with any shifts from the road rage item.

The first matching row wins.

| Order | Choice | When |
|---|---|---|
| 1 | Cannot act | `crash-occupant-injuries` says the driver is unconscious or trapped |
| 2 | Flee, stolen | The driver does not hold the car lawfully |
| 3 | Flee, impaired | Over the limit, and draw `run` is below `0.2 + 0.6i`, with strength `i` from 0.462 to 1 |
| 4 | Stay by the victim | A person on foot or on a bicycle was hit |
| 5 | Flee, panic | `min(0.5, Δv / 10)` is above `0.35 + 0.6n`, and draw `panic` is below 0.60 |
| 6 | Ram | As row 7, with `t` above 0.90 and `n` above 0.65 |
| 7 | Chase | `Δv` at least 2, `t` above 0.80, `n` above 0.50, the car drives, and the other car is leaving |
| 8 | Sit shaken | Row 5 passed its first test but not its draw, or draw `shock` is below `clamp((Δv − 3) / 10, 0, 1) × (1.2 − 0.7n)` |
| 9 | Drive on | A Touch, and `t` is 0.80 or less |
| 10 | Get out | Everyone else |

"Leaving" means the other car is more than 15 m from the contact point, or has moved above 3 m/s for 1 s while going away. A driver who has already chosen to get out may change to row 6 or 7 once, when the other car leaves before the swap is done. They must first walk back and get in. No other choice is reopened, except by a new crash.

Impaired flight runs from 48% to 80%. The shock chance is zero up to 3 m/s, and at 8 m/s it is 25% with `n` 1 and 60% with `n` 0. Row 5 needs `n` below 0.25 from 5 m/s up. Its 0.60 is chosen so that panic flight lands near the AAA figure of 15%.

A script applied rows 5 to 10 to the 2,021 residents aged 16 or older in `public/assets/population.json`, with no impaired or stolen trips and stand-in uniform draws for temper and nerve:

| `Δv` | Other car | Drive on | Get out | Sit shaken | Panic flight | Chase | Ram |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | stays | 1,614 | 407 | 0 | 0 | 0 | 0 |
| 3 | stays | 0 | 2,021 | 0 | 0 | 0 | 0 |
| 6 | stays | 0 | 1,140 | 563 | 318 | 0 | 0 |
| 10 | stays | 0 | 676 | 1,027 | 318 | 0 | 0 |
| 3 | leaves | 0 | 1,836 | 0 | 0 | 108 | 77 |
| 10 | leaves | 0 | 579 | 939 | 318 | 108 | 77 |

Panic flight is 15.7% at 6 m/s, and 9% of drivers chase or ram a player who leaves.

The choice sends the mood event `crash` for every driver and passenger, with scale 0.25 for a Touch, 0.5 for Minor, 0.8 for Serious and 1 for Severe. A car that braked hard to avoid the crash without touching sends `near-miss`.

### Stopping and clearing the lane

Hazard lights go on 0.5 s after contact for every choice except flight and chase. The driver holds the car through `Drivers.request('hold')`.

At Touch and Minor level, if every car in the scene drives, each resident driver first asks for `pullOver` to the nearest legal edge or parking space within 40 m ahead. They have 10 s to reach it, and the steps below start there. If there is none, or the other car is the player's, they stay where they stopped. At Serious level and above nobody moves a car until the swap is done. The 40 m is chosen.

### Getting out and looking

The motion is the shipped one in `src/cabins.ts`. Today `exit` moves only the player's car, with one slot each for an exit, a return and a pull. Milestone 1 makes these records per driver, so several drivers can be out at once.

A driver on foot uses the handover in `driver-personalities-and-road-rage` milestone 5. Whichever item is built first delivers it, so milestone 1 here does if road rage has not:

- At 0.26 s the car is copied under the key `driver/<id>` and stored with `drive.store`, the driver leaves both traffic lists, and the pair is recorded in `displaced`. Other cars then see the empty car as an obstacle, `resume` lets the player take it, and no seated body is drawn in it.
- From 0.92 s the driver is a row in `crowd.guidance` with city ID 800000 + driver ID. That puts them in `crowd.selected`, so they are drawn, seen and hit, and can be spoken to. They are never also in `encounters.active`.
- Getting back in reverses this and returns the driver to traffic.

| Time from the choice | What happens |
|---|---|
| 0 | The door starts to open. The exit can still be cancelled |
| 0.26 | Final. Before this, a passing car or a scene that moves off shuts the door in 0.34 s, a new motion that milestone 1 adds |
| 0.26 to 0.92 | The body leaves the seat. From 0.92 the person can be hit |
| 0.92 to 1.30 | The door shuts |
| 1.30 | Walks to the damage at 1.45 m/s |
| Arrival | Looks for 3 s, trunk bent 25° toward the contact point, one hand pointing at it for the last 1 s |

Each driver stands 1.0 m outside the shell of their own car, 0.7 m along it from the contact point. The side is that of the driver's door, unless that stand is in a lane with a car due within 3 s or has no clear path. Then it is the other side. Nobody stands between touching cars. After a rear hit the two stands are about 1.5 m apart when they are on one side. The exit needs a clear door sweep and no car due on that side within 3 s. If that fails for 6 s they try the passenger door. If that fails too they stay seated, lower the window and talk from the seat. At Touch level the look lasts 1.5 s.

The driver looks at the worst crushed panel if the damage item is built, and otherwise at the contact point.

### Meeting the other driver

After looking, the driver walks to the other driver: 1.0 m outside the front door if that person is seated, or 1.1 m away if they are on foot. Two resident drivers whose stands are at most 2.0 m apart turn to face each other and talk from there. Otherwise the more annoyed one walks to 1.1 m from the other. The path is at most 15 m. Farther away, the driver waits beside their own car for 20 s.

Annoyance `R` uses the road rage scale, so that item's thresholds and voices still fit:

`R = clamp(0.45t + 0.06 × min(Δv, 8) + blame + 0.20 × angry + again, 0, 2)`

- `blame` is +0.25 if the other driver is at fault, −0.35 if this driver is, and 0 if nobody clearly is.
- `angry` is the anger from `readMood`, 0 to 1, read before this crash is added, so the crash does not count twice.
- `again` is +0.30 if the same car hit them in an earlier crash within 60 s.

| `t` | `Δv` | Own fault | Unclear | Other's fault |
|---:|---:|---:|---:|---:|
| 0 | 0.75 | 0 | 0.045 | 0.295 |
| 0.5 | 3 | 0.055 | 0.405 | 0.655 |
| 1 | 3 | 0.280 | 0.630 | 0.880 |
| 1 | 8 | 0.580 | 0.930 | 1.180 |

The highest starting value is 1.180 + 0.20 + 0.30 = 1.68. There are three bands:

- **Calm, below 0.60.** Walks at 1.45 m/s, asks if the other is all right, talks for 4 s, then offers to swap.
- **Annoyed, 0.60 to below 0.90.** Walks at 1.9 m/s, complains for 8 s, then offers to swap.
- **Furious, 0.90 and above.** Walks at 1.9 m/s and argues for 12 s, the road rage length. If `R` is still 0.90 or more, the driver refuses to swap, photographs the plate, calls the police and waits by their own car.

In heavy rain, snow or below −15 °C any talk is at most 8 s. In the script above, 63% of drivers hit at 3 m/s by someone else are at least annoyed and none starts furious.

Two resident drivers use the same bands. If both are at 0.60 or more, each adds 0.10 to the other every 4 s, at most three times. At the end the one at fault, or the one with the lower `R` if nobody clearly is, gives way, which takes 0.50 off the other's `R`, and offers the swap.

### What the player can do

The choices use `show` in `src/connections.ts`. The shipped `talk` cannot serve: it refuses a player in a car, and a seated driver is not in `crowd.selected`. Milestone 2 adds both ways in:

- **On foot.** An E offer appears within 2.0 m of a driver in a scene, on foot or at their window. The 2.0 m is chosen; ordinary talk reaches 3 m. Ordinary `talk` is refused for that driver until the scene ends.
- **In a car.** E already means brake or get out there, so the panel opens by itself, once, when the driver starts talking beside the player's stopped car. Closing it counts as saying nothing.

Each spoken line can be used again after 3 s. A choice is final when it is selected. On foot, closing the panel before that changes nothing and E opens it again.

| Player action | Result |
|---|---|
| **Swap details** | Allowed below `R` 0.90. Starts the swap below |
| **"Sorry about that"** | `R` −0.50. From 1.68 it takes two: 1.18, then 0.68 |
| **"Watch where you're going"** | `R` +0.20 |
| **Pay cash** | Touch and Minor only, `R` below 0.90, nobody hurt. See below |
| **"I'm calling the police"** | The driver waits by their car. An impaired driver now flees if the same `run` draw is below the old limit plus 0.20. The player's call itself belongs to `emergency-dispatch`; until it is built the line only marks the scene as reported |
| **"Are you OK?"** | Only for a shaken driver. Halves the time left, but leaves at least 5 s. Works once |
| **Say or do nothing** | The driver finishes the talk and offers the swap for 20 s, then treats it as a refusal |
| **Refuse, or walk more than 8 m from the driver after they have arrived** | The driver photographs the plate and calls the police |
| **Drive away** | Rows 6 and 7 are tested once. Otherwise the driver notes the plate and calls the police |
| **Blow the horn at them** | `R` +0.20, at most once every 4 s |
| **Hit them or show a weapon** | `fight-or-flight-response` decides. The swap ends |
| **Take the driver's car** | Vehicle theft under the existing rules. The scene ends as `robbed` |

**Pay cash.** The price is `200 + 250Δv` dollars, rounded to $10. `quote(vehicle)` in the damage spec lists parts but no money, so it cannot replace this yet. The formula gives $390 at 0.75 m/s and $1,200 at the top of Minor. The slope is chosen so that two equal cars together pass Ontario's $5,000 at 9.2 m/s, close to the Severe bound. The panel shows the price. With too little cash the driver refuses and nothing is taken. Payment is `city.state.record(text, -amount, party, 'crash/<crash ID>/cash')`, which posts to the economy ledger once per event. It returns false both for too little cash and for a repeated event, so the balance is checked first. When it succeeds the driver counts it for 2 s and leaves, and no report is made. Resident drivers settle only through insurance.

**A fight.** The driver may start one at `R` 1.30 with `t` above 0.80, never in the first 4 s after arrival, and only with the player on foot within 2.0 m. They square up for 0.6 s with fists raised. If the player leaves the 2.0 m circle in that time, the fists go down and the argument goes on. After it, `decide` in `fight-or-flight-response` owns everything, including what each blow does to both bodies. A player inside a car is never punched.
### The swap

| Time from the choice | What happens |
|---|---|
| 0 to 0.6 | Both take out a phone |
| 0.6 to 4.6 | The driver photographs the other plate, then the damage |
| 4.6 to 8.6 | They hold the phones side by side and read out names and insurers |
| 8.6 to 11.4 | They type. At 11.4 the swap is final |
| 11.4 to 12.0 | Phones away |

Twelve seconds is chosen to look real without holding up play. The player keeps the camera and can walk away at any time. Leaving before 11.4 s counts as a refusal. A driver without a phone writes on paper with the same timing.

At 11.4 s the item emits `swapped` with both people, both vehicles, levels, blame and place, and saves one fact for each resident driver. If the other driver is the player, the same commit sets `met` on the relationship to the player, so the driver recognises them later. The game stores no player name. If the combined price is above $5,000, the driver says they will go to the reporting centre, and `collision-handling` takes it from there.

The driver then walks back at 1.45 m/s, gets in over the shipped 1.46 s and drives on 2.0 s later. A calm Minor scene between two residents takes about 2.2 + 1.3 + 1.1 + 3 + 0.5 + 4 + 12 + 0.9 + 1.5 + 2 = 28.5 s, plus any move to the edge.

### Calling the police

A driver calls when any of these is true, after the look and before the talk:

- the scene is Severe, or anyone is hurt or does not answer;
- a car can no longer drive;
- a person or a cyclist was hit;
- a pole, sign, building or other property was hit at Serious level or above;
- the other driver fled or refused to swap;
- the driver saw `weaving` before the crash, or stood within 2 m of a driver who is over the limit.

This follows the police service's list, plus Severe. Until milestone 3 adds calls, a driver who would call waits by their car instead.

One driver calls per scene: the able one with the lowest `R`, then the lowest ID. An impaired driver or a thief never calls. The call uses the clock and phone ownership draws of `fight-or-flight-response`: phone out at 0.50 s, answered at 9.85, place given at 17.85, complete at 23.85. It is cut if the caller is hit, falls or drops the phone. The next able person then starts again, once. If no driver has started a call 20 s after a Severe crash, the nearest adult witness does, until `witness-reporting` decides that.

Nothing emits a car-against-car crash today. Milestone 1 emits it as a perception event, so people who perceive it get an account. A completed call emits `reported` and uses perception's `relay` with kind `report` to pass the caller's account to the public safety resident that `resident-model` links as `response`, `unit`. `relay` returns nothing if the caller has no account, and then the report says only that a crash happened and where. A driver who fled is described only by what the caller saw: each plate character within its sight range and within 60° of the plate's face, otherwise colour and body. Until `emergency-dispatch` is built no police car comes. The driver waits 90 s after the call, says they will report it at the station, and leaves. Once it is built, they wait for the officer to release them, for at most 15 minutes.

Ordinary residents carry no phone unit, and `begin` in `held-props-and-grips` needs one. Milestone 2 issues a temporary unit to each person who uses a phone here, and removes it afterwards.

### Sitting shaken

The driver keeps both hands on the wheel, looks straight ahead and breathes visibly, with the hazard lights on. This lasts `min(90, 20 + 6Δv)` s from the choice: 50 s at 5 m/s, 68 s at 8 and 90 s from 11.7 up. Nobody at the window gets an answer for the first 5 s.

At the end the driver gets out slowly, at `rate` 0.6 where `vehicle-enter-and-exit` is built and at normal speed otherwise. They then follow the ordinary steps with `R` lowered by 0.30. If the car cannot drive, they wait on the nearest sidewalk within 10 m. The other driver does not argue with a shaken driver. They look in, ask once, and call the police.

### Staying by a victim

After hitting a person, the driver gets out without the damage look, goes to 1.5 m from the victim and calls 911. `struck-by-vehicle` and `onlookers-and-helpers` own help for the victim. The driver does not argue, chase or swap. Impaired and stolen flight still come first.

### Leaving the scene

Impaired, stolen and panic flight use the flight rule in `traffic-driver-ai`: start at 0.7 s, up to 1.6 times the lane speed and 25 m/s, ending 120 m away and unseen for 8 s, or after 45 s. Three things differ:

- An impaired driver is held to 1.2 times the lane speed and keeps weaving, so the player can follow.
- If the car cannot drive or is boxed in for 3 s, the driver gets out and runs away from the nearest person. An impaired one runs at 0.7 of their speed.
- A stolen car stays where its driver leaves it, open, for `vehicle-theft-and-security`. The driver never returns to it.

A panicked driver who gets away pulls over, sits for 20 s and carries on with the trip. All flight emits `left-scene` with a reason that only tests and the later case file may read.

### Chasing and ramming

A chase uses the rule in `traffic-driver-ai`: a 6 m gap, a honk every 3 to 5 s, `20 + 20t` s, at most two chases at once, and the same endings. A third angry driver calls the police instead. If the player stops, the driver stops 5 to 8 m away, gets out and starts the argument with `R` raised by 0.20.

A ramming driver is a chaser who also asks for `contact`. This item adds that setting to the `chase` request as `{closing: 4, count: 2, gap: 8}`: closing speed in m/s, number of hits, and seconds between them. It lifts collision avoidance against the player's car only. The rammer must hold one of the full-control places of `traffic-driver-ai`, because a guided car speeds up at no more than 2.44 m/s² and never leaves its route. Without a place the driver only follows. The driver first follows for 4 s with the gap below 8 m. Then, for each hit, starting from a 6 m gap:

| Time | What happens |
|---|---|
| 0 | High beams flash twice and a 1.0 s horn sounds. This is the warning |
| 1.0 | Final. Speeds up at 2.5 m/s² |
| 2.6 | Is 4 m/s faster than the player and 3.2 m closer. Holds that speed |
| 3.3 | Touches the rear bumper |
| 3.3 to 5.3 | Brakes and falls back. The shipped stun of 0.12 × 4 = 0.48 s comes first, then 3 m/s² |
| 11.3 | The second and last hit may begin |

Cars use a bounce of 0.14 in `impulses.ts`. With equal masses the player's car gains 4 × 1.14 / 2 = 2.3 m/s. From the 1,980 kg body into the 1,150 kg one it is 2.9 m/s, and the other way round 1.7. So a ram is Minor, and the closing speed is chosen for that. After the second hit the driver only follows.

At 0 and at 1.0 all of these must hold: the player is aboard and moving at 3 to 20 m/s, the road bends less than 10° over the next 80 m, no junction or marked crossing lies within 80 m, no person is within 6 m of the path, there is no snow or ice on it, no police car is within 60 m, and the needed speed is within the chase limit. At 20 m/s the 3.3 s take 66 m of road. If a condition fails at 1.0 s, the horn is all that happens. If the person or speed condition fails after it, the driver brakes at once. A miss, because the player turned or sped up, counts as one of the two hits.

Nobody ever rams a player on foot, a bicycle, a bus or an emergency vehicle. The rammer's own contact does not start a new choice for the rammer. The rammer is at fault, witnesses may report it, and the player is never blamed.

### Witnesses who film

People on foot within 25 m who saw the crash or its result through `perception.probe` may film. The chance is 10% at Touch, 20% at Minor, 40% at Serious and 60% at Severe, with 20 points more for a fight. Only people aged 12 to 64 film. At most three people film one scene, because the larger crowd belongs to `onlookers-and-helpers`.

A witness stops 1 to 3 s after noticing, moves at most 6 m to a clear spot on the sidewalk, at least 4 m from any car in the scene, and holds up a phone for 10 to 25 s. They keep the lens on the most dramatic thing: a fight, then an argument, then a hurt person, then the damage. They lower the phone at once if threatened or hit, or if a car comes toward them. They never step into the road. A finished clip emits `filmed` with the person, the times and what the lens could see.

### Passing drivers who look

A scene has a slow zone in each lane that passes within 15 m of it, from 40 m before the scene to 10 m after. A driver looks if draw `look` is below `0.3 + 0.4a`, where `a` is distraction. That is 30% to 70% of drivers. Nobody looks at a Touch.

| Drivers who look | Same direction | Opposite direction |
|---|---|---|
| Speed | 0.60 of their own, at least 5 m/s | 0.75 of their own, at least 5 m/s |
| Time for the 50 m at 14 m/s, 3.57 s without looking | 5.95 s | 4.76 s |
| Extra time gap | 0.5 s | 0.3 s |

They slow at no more than 2 m/s², starting before the zone. The head turns to the scene for at most 1.5 s at a time, with 1 s forward between looks. Nobody looks away while the car ahead is braking. Drivers who do not look are held back only by the car in front.

Looking stops in a lane when more than eight cars queue behind the zone, and starts again below four. Getting past a stopped car stays with `traffic-driver-ai`. Emergency vehicles, buses in service and drivers who are fleeing or chasing do not look.

### How a scene ends

A scene ends when no driver has a step left. Its limit is 90 s for Touch and Minor and 240 s for Serious and Severe, or 15 minutes once officers can come. At the limit each driver finishes the current step and returns to the car. A fight finishes first. A chase leaves the scene and has its own limit.

A car that cannot drive keeps its hazard lights on. When `tow-trucks` is built it is told at the end of the scene. Until then the car is removed once the scene has ended and the car has been unseen and more than 80 m from the player for 20 s. Its driver walks away as an ordinary resident.

### Lines

Text goes through `localized-text-system` and subtitles. That system decides when a driver speaks French. The road rage voices supply the remaining furious lines.

| Moment | English | French |
|---|---|---|
| Calm arrival | "You okay? That gave me a scare." | « Ça va? Vous m'avez fait peur. » |
| Annoyed | "Were you even looking?" | « Regardiez-vous au moins? » |
| Furious | "Look what you did to my car!" | « Regarde ce que t'as fait à mon char! » |
| Own fault | "That one's on me. I'm sorry." | « C'est ma faute. Je suis désolé. » |
| Offers the swap | "Let's trade insurance." | « On échange nos assurances. » |
| Refused | "Fine. I've got your plate." | « Correct. J'ai votre plaque. » |
| Cash accepted | "All right. We're square." | « D'accord. On est quittes. » |
| Shaken | "I'm… give me a minute." | « Je… donnez-moi une minute. » |
| Police wait over | "I'll report it at the station." | « Je vais le signaler au poste. » |

## States and edge cases

A driver is in one state: stunned, deciding, clearing the lane, exiting, looking, talking, swapping, calling, waiting, shaken, fighting, fleeing, chasing, ramming, returning or done. These rules apply in order when two could: hurt or unconscious, fight or threat, flight, chase, police call, talk, looking.

- **A second crash.** A new hit after 10 s on a seated driver starts a new choice. A driver on foot who is hit follows the shipped collision and `struck-by-vehicle` rules, and their steps end.
- **The driver's car is taken or moved while they are out.** The scene ends as `robbed`. The handover has already recorded the pair in `displaced`, which today covers only pulled drivers. The driver walks away as a guided person.
- **Gunshots or another threat.** `decide` answers for people on foot and `traffic-driver-ai` for people seated. The scene is dropped and no one resumes the swap.
- **The other driver dies or cannot answer.** No talk. The able driver calls the police and waits.
- **The player dies, is arrested, is loaded elsewhere or fast travels.** The scene goes on without them to its limit, with "drives away" as the player's last action.
- **Both drivers flee.** Only the slow zone and witnesses are left, for 20 s.
- **A single car hits a fixed object.** There is no talk. The driver looks, calls if the property rule applies, and drives on.
- **A resident hits an empty parked car.** The driver looks, writes for 6 s and leaves a note under the wiper, unless they flee. The note is an event with no model until a later item gives it one. A player who hits a parked car meets nobody, and witnesses may still film.
- **Buses, taxis, delivery and emergency drivers.** They never flee in panic, chase, ram or fight for a crash. They look, swap and call. A bus driver stays aboard with passengers and talks from the seat.
- **Children, learners and passengers.** A driver with a child or instructor aboard never chases or rams. Passengers stay seated and only get the mood event.
- **Walls, fences, rails and floors.** Paths and stands use `navigation`. A scene never joins cars on two parkade levels or on a bridge and the road under it. If a wall blocks the way to the other driver, they talk from where they can stand, up to 6 m away, or skip to the plate photo. Glass lets people see and be filmed. Voices through a closed window lose loudness by the perception rule. Nobody goes indoors to continue. If the player does, that counts as walking away.
- **Water, rail tracks and live lanes.** Nobody stands on tracks or in a lane with a car due within 3 s. If the only stand is there, the driver stays seated.
- **Weather.** On snow and ice walking follows the shipped speeds. Nobody rams.
- **Late results.** A path or damage answer that takes more than 1 s is replaced by its fallback. A late answer is ignored.
- **Traffic behind.** Horns and passing stay with `traffic-driver-ai`. Drivers must brake for guided people, which `yieldWalk` does not do today. See "Changes to other code".
- **Leaving the loaded area.** The scene ends quietly at its last completed step. A swap that did not reach 11.4 s did not happen.
- **Save and load.** Traffic is made again on load, so scenes are not saved. The item's save holds only its version, the crash counter and its commit serial. The facts from a finished swap, cash payment or report are saved, and none can happen twice for one crash ID.

## Interfaces

### What this item offers

The code lives in `src/things/driver-reactions-after-crashes/`. The service is `CrashScenes`.

- `scene(id)` and `near(x, z, radius)` return the place, start time, level, vehicles, people, blame, blocked lanes, slow zones and state of each scene.
- `read(driverId)` returns the choice as an onlooker sees it, `R` as `calm`, `annoyed` or `furious`, and the current step. It never gives the hidden reason for a flight.
- `release(sceneId, by)` ends the waiting. `police-response` calls it when an officer is done.
- `suppress(vehicleId, reason, until)` stops this item for a staged crash, for a heist or a quest.
- `on(name, handler)` reports `crashed`, `chose`, `exited`, `looked`, `argued`, `apologised`, `swapped`, `paid`, `refused`, `reported`, `call-cut`, `left-scene`, `chased`, `rammed`, `filmed`, `slowed`, `robbed` and `ended`. Each carries the scene, person, vehicle, place and instant, and fires once. An unknown name throws, as does an unknown vehicle in `suppress`. Handlers are queued and run after the tick's own work, and one that throws is logged and does not stop the others.

A full scene runs `crashed`, `chose`, `exited`, `looked`, `argued` if there was a talk, one of `swapped`, `paid` or `refused`, and `ended`. `reported` comes whenever a call completes.

Saved facts use `commit` in `resident-model` with provider `driver-reactions-after-crashes`, version 1 and value `{crash, at, other, vehicle, level, blame, outcome}`. A fact cannot be deleted, so each resident has five reusable keys, `crash/0` to `crash/4`, and a new crash overwrites the one with the oldest `at`. Before writing, the item looks for the same `crash` number and stops if it is there. `commit` can answer `stale`: the item then reads the revisions again and tries once more with the next serial. It answers `invalid` while listeners are being told of another commit, so writes wait for the item's own tick.

### What this item uses

Only features already in the catalogue may be named in `requires`: a missing ID stops startup for every feature and the map, and `ctx.get` throws for an ID that is not listed. So each unbuilt item below attaches through an adapter that it registers with `CrashScenes`, and the last column applies while no adapter is registered. An error in this item's `setup` also stops every feature, so `setup` only registers the service and never calls an adapter. An adapter that throws later is dropped, logged once, and replaced by its fallback.

Rows not marked "Built" are specs only.

| Dependency | Used for | If it is missing |
|---|---|---|
| `traffic-driver-ai` | `Drivers`, traits, flight, chase, the exit, `Δv` | Required. This item starts after its milestone 6 |
| `perception` | Who saw, heard and can describe what | Built |
| `moods-and-emotions` | `feel` with `crash` and `near-miss`; `readMood` | `angry` is 0 and no event is sent |
| `fight-or-flight-response` | `decide`, the call clock, blows | Milestone 2 adds one public call to `src/encounters.ts` that starts a `fight` or `run` for a named person against the player, because `respond` is private. It drops the guidance row first. There `run` is only away from the player, and residents never fight each other |
| `driver-personalities-and-road-rage` | Trait shifts, trip state, voices, `signs`, `confront` | Plain traits, no impaired trips, the lines above |
| `intoxication-states` | `overLimit`, `read(id).strength` | The road rage trip state |
| `vehicle-theft-and-security`, `vehicle-registry-and-plates` | Is the car stolen; plates | Nobody drives a stolen car; the vehicle ID stands for the plate |
| `vehicle-damage-and-deformation` | `drive` for a disabled engine, the length of the `deltaV` vector, the crushed panel | The car drives below 12 m/s of `Δv`; `Δv` from `traffic-driver-ai`; the contact point |
| `crash-occupant-injuries` | Hurt, trapped, unconscious | Nobody aboard is hurt |
| `vehicle-enter-and-exit` | Slow and passenger side exits | The `cabins.ts` exit; if the driver's side is blocked, talk from the seat |
| `held-props-and-grips`, `character-animation` | Phone in hand through the `phone` profile; leaning and pointing through `playLayer` | Built, but the temporary phone unit and the lean and point clips are new here |
| `economy` | Cash payment | Built |
| `emergency-dispatch`, `police-response` | Officers | Event only, and the 90 s wait |

The 12 m/s fallback is chosen.

### Changes to other code

- `traffic-driver-ai` hands over its 12 to 20 s pause and its choice after a crash. Its code asks this item first and keeps the pause as the answer for a seventh vehicle or a suppressed scene. Choices after guns, shots and pulled doors stay there. Its check 19 must force draw `panic` to 0 for the crash part.
- `traffic-driver-ai` gains the `contact` setting on `chase`. Without it a chase never touches, so its check 18 is unchanged.
- `driver-personalities-and-road-rage` stops giving crash points, as its spec says. An argument over a crash belongs here and uses its panel choices.
- `src/things/physics-and-ragdoll/cars.ts` and `src/driving.ts` keep the stun and also publish the contact with both vehicle IDs, the point and the force direction. The physics `impact` event carries no vehicle IDs, so `cars.ts` adds them from its own rows. `contactEnd` gives the end of contact. Their callers do not change.
- `src/cabins.ts` gains the per-driver records, handover and cancelled-exit shut described above, and in milestone 6 a head-turn input, because seated drivers only face forward today. A pulled driver keeps the current code and tests.
- `yieldWalk` in `src/traffic.ts` counts only people with a `route` or `mode`, and guided people have neither. Milestone 1 adds them, unless `traffic-driver-ai` already has.
- `src/connections.ts` gains the choices above for a driver in a scene, and `src/main.ts` gains the E offer. `talk` returns early for that driver. Its `collision` code for a person hit by a car, with the $45 and $160 incidents, is not changed. No fine is added for car against car, which belongs to `collision-handling`.

### Hooks for later items

`collision-handling` listens to `swapped`, `paid`, `refused`, `reported` and `left-scene`. `insurance` reads `swapped` through it. `incident-scenes` and `onlookers-and-helpers` use `scene`. `emergency-dispatch`, `police-response` and `witness-reporting` use `reported`. `social-media-feed` uses `filmed`. `tow-trucks` uses `ended`. `resident-crash-rates-and-causes` needs no hook, because any contact starts a scene.

### Test controls

Nothing here exists yet. Milestone 1 adds `walk.crashQA`, on the `?qa` page only, and registers the same setup with `registerCapture('driver-reactions-after-crashes', …)`, so a capture case can ask for a scene in its `fixtures`. The case sets the date and random numbers with `when` and `seed`. Replacing `Date.now` alone does not. `ticks` must be even. Milestone 1 delivers `crash({drivers, dv, level, blame, place})`, which sets two cars at rest after a crash with chosen speed changes and can name the player as one driver, `force(id, {traits, nerve, draws, state})`, `choose(input)`, `audit(dv, leaving)`, `trace()`, `cost()` and `reset()`. Milestone 2 adds `reply(choice)` and `annoy(id, R)`. Milestone 3 adds `call(cutAt)`. Milestone 4 adds `state` values `impaired` with `i`, and `stolen`. Milestone 5 adds `playerCar({v, script})`. Milestone 6 adds `witness(positions)` and `traffic(spacing, speed)`.

## Coverage

The item covers every crash between road vehicles with at least one driver, on every published road, parking lot, drive and parkade level in Waterloo and Kitchener. Nothing is placed by hand. All four current car bodies work, and later bodies need only their own seat and door data. Every driver aged 16 or older is covered. Crashes on unloaded pages make no scene. `resident-crash-rates-and-causes` records those as facts.

Trains, light rail vehicles, boats and snow machines are not covered. A car hit by a train follows the train's own item, and its driver uses the shaken and witness rules only.

## Art direction

This item adds zero models and zero textures. It does add drawing while a scene runs: about four meshes, and so about four draw calls, for each open door, plus each driver on foot and each phone. Milestone 1 must measure these on the view of check 19 before setting a limit. It shows itself through hazard lights, doors, body poses, phones and faces that other items own. The three bands must be told apart from 10 m without sound: calm has hands low and an upright trunk, annoyed has one open hand toward the damage, and furious leans 6° forward with both hands moving below the shoulders. A shaken driver must read through the windshield from 6 m: both hands high on the wheel, head still.

## Milestones

```json
[
  {"title": "One choice per driver, then out to look", "goal": "Every crash makes one scene, each driver chooses once from the table, and those who stop use hazard lights, clear the lane, get out, look at the damage and return."},
  {"title": "Talking, arguing, swapping and paying", "goal": "Drivers meet each other or the player, talk by how annoyed they are, swap insurance or take cash, answer every player choice, and may start a fight."},
  {"title": "Shaken drivers and calls to the police", "goal": "Badly hit drivers sit shaken and can be helped, one driver calls the police by the listed rules, and every scene ends inside its time limit."},
  {"title": "Drivers who leave the scene", "goal": "Impaired drivers, drivers of stolen cars and panicked drivers leave by car or on foot, and those left behind describe only what they saw."},
  {"title": "Chasing and ramming the player", "goal": "Hot-tempered drivers chase a player who leaves, and the angriest and boldest ram at most twice, with a warning and never near people on foot."},
  {"title": "People who film and drivers who look", "goal": "Up to three bystanders film from the sidewalk, and passing drivers in both directions slow down and look without causing a lasting jam."},
  {"title": "Every road, lot and kind of weather", "goal": "Scenes work on all published roads, lots and parkade levels, in every season and beside every built neighbour item, within the time budget, and the old pause is used only as the fallback."}
]
```

## Acceptance checks

None of these checks has been run, and none can be set up today: each needs `traffic-driver-ai` milestone 6 and the test controls of its own milestone. Each expected value is worked out from the rules above.

**Common setup.** `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 713, `viewport` [960, 540], 60 ticks a second, on Ralph. Sites are those of `traffic-driver-ai`, and other traffic is kept away unless a check asks for it. A middle driver has every trait at 0.5. "Not fired" draws are forced to 1. Times count from the end of contact.

- **LOT**, asphalt round (−20, −952), clear from x −25 to 60 and z −970 to −900. The hit sedan stands at (3.2, −952) facing east, on the QA road. It is 4.74 m long, so its rear is at x 0.83. The striking sedan stands behind it with its centre at (−1.64, −952). The cars nearly touch, 0.10 m apart. The hit driver's door is on the north side, so their stand is about (1.5, −953.9). The player stands at (3, −948), yaw 0, pitch 0, unless a check says otherwise. The QA road has no legal edge unless a check adds one. The wide camera is `at` [14, 34, −900], `angles` [0, 0.647].
- **RUN-200**, Columbia Street West. The road point is (−1129.50, −136.93), the player stands at (−1126.86, −131.54), yaw 2.026, pitch 0. The wide camera is over (−1116.30, −109.99), 20 m above the road, `angles` [0.456, 0.588].

1. **Milestone 1, player view, LOT.** `crash` with `Δv` 3 for a middle driver, struck from behind. The striking car's driver is forced to stay seated. Hazard lights start at 0.5 s. The door opens at 1.0 + 1.2 = 2.2 s, the body is out at 3.12 and the door is shut at 3.50, each within 0.05 s. The walk to the stand is about 1.5 m, or 1.1 s, so the look runs from 4.6 to 7.6 s, within 0.4 s. The driver bends toward the bumper, points for the last second and walks back in about 0.9 s. The car moves at about 7.6 + 0.9 + 1.5 + 2.0 = 11.9 s, within 0.8 s, because nobody talks before milestone 2. Later runs hold the talk off with `force`. The bend is on the far side of the car, so a second capture from (−1, −957), yaw −2.46, facing the stand, shows it. Nobody passes through a car.
2. **Milestone 1, wide view, LOT.** Two resident drivers have a Minor crash, with a QA legal edge starting 20 m ahead. Both cars reach it within 10 s and the lane is clear before any door opens. Repeat at `Δv` 5 with draw `shock` forced to 1: neither car moves before both drivers are back in.
3. **Milestone 1, edge case, Node test.** `choose` gives: `Δv` 0.74, no scene; 0.75 with `t` 0.80, drive on; 0.75 with `t` 0.81, get out. At 5 with `n` 0.2, `panic` 0.59 flees and 0.60 sits shaken. At 3 with a leaving car, `t` 0.90 and `n` 0.60 chases, and `t` 0.91 and `n` 0.66 rams; if the car stays, both get out. At 8 with `n` 1, `shock` 0.24 sits shaken and 0.26 gets out. The delay is 1.3 s at 0.75 and 6 s at 13. `audit(6, false)` counts all 2,021 residents once, with 12% to 20% in panic flight. Until milestones 3 to 5 are built, their choices are returned here but played as the old pause.
4. **Milestone 2, player view, LOT.** Check 1 with the player as the striking driver, now on foot at the common pose. `R` is 0.225 + 0.18 + 0.25 = 0.655, so the driver walks round the front of their car at 1.9 m/s, about 10 m in about 5 s, stops 1.1 m away and complains for 8 s. The E offer appears within 2.0 m and opens the choices. Choose the swap: `swapped` fires 11.4 s after the choice, within 0.05 s, and the phones are away at 12.0. After a save and reload, `edge(driver, 'player').met` is true and one crash fact exists. In a second run the player sits in the stopped striking car: the panel opens by itself once, and after it is closed E still gets out.
5. **Milestone 2, wide view, LOT.** Two residents, both `t` 1, `Δv` 3, blame unclear. Each starts at 0.45 + 0.18 = 0.63. After 12 s both are at 0.93. One gives way, the other falls to 0.43, and they swap. They talk from their own stands on the north side, about 1.5 m apart and 1.0 m clear of both cars, and nobody swings.
6. **Milestone 2, edge case, LOT.** With `t` 1, `Δv` 3 and the player at fault, `R` is 0.88. Two rude replies give 1.28 and no fight. The third gives 1.48, and the fists go up for 0.6 s before the first swing. Run out of the 2.0 m circle by 0.4 s: no swing. From 1.1 m that is 0.9 m at 2.25 m/s, faster than the 1.93 m/s walk but well below the 5.8 m/s run. With `annoy(id, 1.68)`, one apology gives 1.18 and the swap is still refused; the second gives 0.68 and it is allowed. Leave a swap at 11.3 s: `refused` fires and `swapped` does not. Cash at `Δv` 3 costs $950 by the fallback price. With $949 nothing is taken. With $950 exactly $950 is taken once.
7. **Milestone 3, player view, LOT.** `Δv` 8, `shock` 0, middle driver, car still drives. The choice falls at 4.2 s and the driver sits for 68 s, to 72.2 s. In a second run the player stands 1.0 m from the driver's window at (3.0, −953.9), asks "Are you OK?" at 14.2 s and then steps back 3 m, so the door sweep is clear. There are 58 s left, which become 29, so the door opens at 43.2 s, within 0.1 s. Both hands are seen on the wheel until then.
8. **Milestone 3, wide view, LOT.** `Δv` 8 for two residents, one shaken and one not. The able one looks, checks the other window and makes the only call. `reported` fires 23.85 s after the call starts, within 0.05 s. The caller leaves 90 s later, and the scene ends before 240 s.
9. **Milestone 3, edge case, LOT.** Cut the call at 17 s: `call-cut` fires, nothing is reported, and the next able person starts from 0. Cut that too: no driver calls a third time. A Serious crash between two calm residents with no property hit makes no call. Make one car undrivable in a Minor crash: the level becomes Serious and one call is made. That car stays while seen, and is gone once the player has been out of sight and more than 80 m away for 20 s.
10. **Milestone 4, player view, RUN-200.** An impaired driver with `i` 1 and `run` 0.79 hits a parked sedan at the road point at `Δv` 3 and leaves, once the stun of at most 1.6 s ends. The limit is 0.2 + 0.6 = 0.80. The speed never passes 1.2 times the lane speed. With `run` 0.81 the same driver gets out. With `i` 0.462 the limit is 0.477.
11. **Milestone 4, wide view, LOT.** The driver of a stolen car crashes at `Δv` 5 with cars 1 m ahead and behind. After 3 s boxed in, the driver gets out and runs away from the nearest person. The car stays open. The other driver calls, and the account holds no reason for the flight.
12. **Milestone 4, edge case, LOT.** In clear daylight with sight quality 1 and the plate facing the caller, a caller 4.5 m away reports the whole plate. One 12 m away reports only colour and body. Between 5 and 10 m only the last two characters can be read. A person on foot is hit at `Δv` 5 by a driver with `n` 0 and `panic` 0: the driver stays, because row 4 comes before row 5. The same driver in a stolen car flees.
13. **Milestone 5, player view, RUN-200.** `playerCar` hits a driver with `t` 0.95 and `n` 0.8 at `Δv` 3, then drives at 12 m/s on a private QA route along RUN with no junction or crossing. The chase lasts 20 + 19 = 39 s, within 1 s. Each hit comes 3.3 s after its flash and horn, within 0.2 s. For equal masses the player's car gains 2.3 m/s, within 0.4 m/s. There are exactly two hits, at least 8 s apart, and the player can steer throughout.
14. **Milestone 5, wide view, RUN-200.** The same run from above with `t` 0.85: the driver chases for 37 s, within 1 s, and never touches. In a second run the player stops after 15 s: the driver stops 5 to 8 m away, gets out and argues, with `R` 0.20 higher than without a chase.
15. **Milestone 5, edge case, RUN-200.** Put a person 5.5 m from the path before the flash: no warning and no hit. Put one there 0.5 s after the flash: only the horn is heard. Get out of the car: no hit follows. Repeat with snow on the road, at 21 m/s, and with a marked crossing 70 m ahead: no hit in any. With three drivers fit to chase, two chase and the third calls the police.
16. **Milestone 6, player view, LOT.** A Serious crash with five witnesses 10 m away and every film draw 0: exactly three raise a phone, 1 to 3 s after noticing, for 10 to 25 s each. All stay at least 4 m from the cars. Drive a car at one of them: the phone goes down and they move away. A witness behind an opaque wall does not film.
17. **Milestone 6, wide view, RUN-200.** A Minor scene stands at the road edge. Single cars at 14 m/s pass with `look` 0. In the same direction they cross the 50 m zone at 8.4 m/s in 5.95 s, and in the other at 10.5 m/s in 4.76 s, each within 0.4 s. With `look` 1 they take 3.57 s. Heads turn for at most 1.5 s at a time.
18. **Milestone 6, edge case, RUN-200.** Queue nine cars behind the zone: looking stops in that lane and starts again only when three are left. A car that wanted 6 m/s slows to 5 and not to 3.6. A bus and a fleeing car do not slow. At Touch level nobody does.
19. **Milestone 7, player view.** From `walk.go(258.817325, -246.919818, 2.061, 0.3)`, play for 5 minutes with one Minor crash between two residents forced on University Avenue. Both finish within 90 s plus the step in progress, traffic passes, and no car waits more than 90 s because of the scene.
20. **Milestone 7, wide view.** Force one crash on each of ten sites: two main streets, two side streets, a bridge, two parkade levels, two parking lots and a drive. The builder records the coordinates. Every scene ends inside its limit. No stand is inside a wall, on tracks, in a live lane or on another level.
21. **Milestone 7, edge case.** Repeat check 4 with `walk.environmentQA.replacePins` holding `celsius` −20, `precipitation` `snow`, `rateMmH` 1 and `snowDepthM` 0.05, because `sky` alone does not fix snow depth: the talk is at most 8 s and nobody slides. Save during a swap at 8 s and load: no scene and no fact. Save after it and load: one fact. In a Node test, leave out each adapter in turn: its fallback from the table is used and no error is logged. Make one adapter throw: one error is logged and its fallback is used. Crash seven vehicles together: six join and the seventh pauses for 12 to 20 s.
22. **Milestone 7, performance.** From the view in check 19, run four scenes with six witnesses and thirty passing cars for 60 s of live play, because the harness replaces `performance.now`. `cost()` reports a mean of at most 0.10 ms and a maximum of at most 0.5 ms per tick for this item. With no scene the mean is at most 0.01 ms. These limits are chosen, the mean as under 1% of a 16.7 ms frame, and nothing has been timed. Before milestone 1 the builder records frame time and draw calls on this view without the item. The added draw calls are then at most four per open door plus the bodies and phones in the scenes, and none with no scene.

**Values to compare with footage or play.** The shock delay, swap, talk and shaken times, ram timing and speed, filming chances and slow zone speeds are all chosen. Someone who can watch GTA V and real crash scenes should confirm them.

## Out of scope

- Legal fault, the reporting centre visit, charges for leaving the scene and higher premiums: `collision-handling`, `insurance`, `traffic-enforcement`.
- Police, ambulances and tow trucks arriving: `emergency-dispatch`, `police-response`, `paramedic-response`, `tow-trucks`.
- Tape, investigators and clean-up: `incident-scenes`.
- Injuries to people in the cars or hit by them: `crash-occupant-injuries`, `struck-by-vehicle`.
- Crowds, first aid and who reports a crime: `onlookers-and-helpers`, `witness-reporting`.
- Dents and broken lamps: `vehicle-damage-and-deformation`. A real repair price has no owner yet, because that spec's `quote` gives parts and no money.
- Posting the clips: `social-media-feed`.
- How often residents crash by themselves: `resident-crash-rates-and-causes`.
- Rage that starts without a collision: `driver-personalities-and-road-rage`.
