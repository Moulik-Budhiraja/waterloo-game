# Driver personalities, horns and road rage

## Summary

Every driver in Waterloo and Kitchener drives like a particular person. Cautious seniors leave long gaps, new drivers hesitate, aggressive drivers tailgate and cut in, and some drivers are looking at a phone, are lost in a strange city, or are impaired after the bars close at 2:00. A driver's mood shifts these habits for the day.

When the player cuts a driver off, blocks them or brakes in front of them, the driver honks, gestures, crowds the player's car, follows it, or stops and gets out to argue. What happens depends on that driver's temper, courage and mood and on the offence. An argument can end with an apology, with the player driving away, or in a fist fight. The driver remembers it.

## References

No page below was read in full. "Search extract" means that only the text shown by a web search on 24 December 2026 was read. No game footage was timed, because the writing computer cannot play video. The end of the acceptance checks lists the values to compare with footage.

| Source | Date | What it shows | What to take |
|---|---|---|---|
| [Canadian Underwriter, road rage](https://canadianunderwriter.ca/news/claims/why-road-rage-is-the-summer-hit-of-2025/) | 2025, search extract | 56% of Canadian drivers admit road rage behaviour, 63% under 55 and 47% from 55. Urban drivers report being cut off (58%), tailgating (57%) and horns (52%). | Honking and crowding are common, and age lowers them. |
| [CAA survey, Ontario](https://cknewstoday.ca/midwestern/news/2026/07/28/96-per-cent-of-drivers-see-dangerous-driving-only-57-per-cent-admit-to-it-says-caa) | 28 July 2026, search extract | 57% admit at least one dangerous habit, 62% of those aged 18 to 34. | The bad driver is often an ordinary resident. |
| [AAA Foundation](https://newsroom.aaa.com/2025/09/study-finds-almost-all-drivers-experience-road-rage-but-it-can-be-stopped/) | September 2025, search extract | 96% admit aggression in a year. 11% admit violent acts such as bumping a car or confronting a driver. | About one driver in nine can be provoked into getting out. |
| [Drews and others, texting](https://appliedcognition.psych.utah.edu/publications/texting.pdf) | Date not shown in the extract, search extract | Texting drivers react 30% later at the median, and their following distance is larger and varies more. | Reaction × 1.30. |
| [CCMTA device survey](https://www.ccmta.ca/web/default/files/PDF/2016_Urban_ECD_Use_Survey_Report_-_JUNE_2018.pdf) | June 2018 report of a 2016 survey, search extract | Texting was seen in 1.2% of Ontario drivers at any moment. | The share of drivers looking down. |
| [Ontario roadside survey slides, Beirness](https://www.ccmta.ca/web/default/files/public/events/2019-Ottawa/Beirness-CCMTA-Roadside.pdf) | 2017 survey, 2019 slides, search extract | From Wednesday to Saturday, 21:00 to 03:00, 4.4% of drivers had been drinking. No hourly figures could be read. | The size of the 2:00 share. |
| [Pooled on-road driving tests](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5306436/) and [Mets and others](https://onlinelibrary.wiley.com/doi/10.1002/hup.1226) | Date not shown, and 2011, search extracts | Alcohol adds about 2.5 cm to the spread of lane position at 0.05%, 4.1 cm at 0.08% and 5.3 cm at 0.10%. | Impairment shows as weaving that grows with the dose. The real size is too small to see in a game. |
| [WRPS, one hour](https://wrps.ca/news/wrps-officers-arrest-four-impaired-drivers-area-roadways-one-hour) and [one weekend](https://wrps.ca/news/waterloo-regional-police-respond-spike-impaired-driving-calls-over-weekend) | April and November 2025, search extracts | Four impaired drivers were arrested in one hour, and 14 calls came in over 21 to 23 November. | Impaired drivers are few but real here. |
| [Aggressive Driver, GTA Myths Wiki](https://gta-myths.fandom.com/wiki/Aggressive_Driver) | Undated, search extract | In GTA V some drivers chase a player who bumps them and fight if confronted. | Most drivers let it go and a few do not. This is not evidence of timing. |
| [GTAForums, road rage](https://gtaforums.com/topic/724133-road-rage-npcs/) | Undated, search extract | Players report that provoked drivers drive off, run, or get out and hit them. | One offence has several outcomes. |

In-repository sources are the specs `traffic-driver-ai`, `resident-model`, `personality-traits`, `moods-and-emotions`, `fight-or-flight-response`, `intoxication-states`, `vehicle-enter-and-exit`, `vehicle-audio` and `everyday-motion-library`, and the code in `src/cabins.ts`, `src/encounters.ts`, `src/traffic.ts` and `src/traffic-hours.ts`. Statements about today's code come from reading it. "Shipped" below means a value that code already uses.

**What exists today.** `traffic-driver-ai` has a spec but no code. Traffic cars today have no traits, horn, chase, `request` or lasting driver, and every new car gets a new driver role. No milestone here can start before the milestone of that item named under Interfaces. The player has no horn and no indicator control: `moving.blinker` stays 0. No code emits a siren, and no traffic car carries a drawn passenger, child or instructor.

## Player experience

I drive along Columbia Street West behind the chase camera. The car ahead crawls and leaves half a block to the next car, and its driver is an old man. A car sits one length off my bumper, because I am slower than its driver wants to go. It swings out, passes, drops in just ahead of me and taps its brakes.

I pull out in front of someone. Their nose dips, and a quarter of a second later I hear a long horn. An arm comes up behind the windshield. Most of the time that is all. A driver with a short temper follows me through the next turn. When I stop at the light, they walk up to my window and shout. If I get out and argue with the wrong person, they swing.

At 2:10 on a Saturday morning the road is almost empty. The one car coming drifts slowly from side to side in its lane.

**The good version** always has a cause I can point to. The anger fits what I did, and the same driver is the same person tomorrow. **The bad version** honks at random, sends every driver after me, teleports a driver onto the road, or leaves an empty car blocking a lane for ever.

Each player action has its own rule:

- **Cut a driver off.** They brake and honk, and may gesture, crowd, follow or get out.
- **Signal first.** 2 s of indicator halves the offence.
- **Drive slowly or block someone.** Irritation builds in steps, but alone never makes anyone get out.
- **Brake hard for no reason.** This is an offence, and a tailgater may hit the player.
- **Step into the road.** The driver honks and gestures. Repeating it can bring a hot-tempered driver out.
- **Blow the horn at someone.** An aggressive driver honks back.
- **Drive away from an angry driver on foot.** They gesture and walk back to their car.
- **Stay in the car.** They shout for 12 s and leave.
- **Get out and apologise, argue, walk away or hit them.** Each has its own result below.

There is no anger meter. The horn, arm, gap and face show the level.

## Behaviour and numbers

Every value here without a named source is chosen, and the reason is beside it. Times are seconds of simulation time, distances are metres and gaps are measured between bumpers.

### Traits

`traffic-driver-ai` gives each driver caution `c`, patience `p`, distraction `a`, temper `t` and nerve `n`, each from 0 to 1. This item adds shifts to the first four and holds each result between 0 and 1. It never changes `n`.

`final = clamp(base + style + personality + mood + trip, 0, 1)`

Base values must be `seed(id + word) ÷ 2³²`, with `seed` from `resident-model` and the whole trait words `caution`, `patience`, `distraction` and `temper`. Passing that hash through `random` as well changes the counts below, for example 247 aggressive drivers instead of 289. A script over `public/assets/population.json` showed no correlation above 0.04 between them. Single letters gave strongly linked values.

This item's own lasting draws are `random(seed(JSON.stringify(['driver-personalities-and-road-rage', 1, id, name])))()`, using `seed` from `resident-model` and `random` from `src/geo.ts`. The number 1 is the version of these rules.

### Lasting styles

The first matching row wins.

| Style | Who | c | p | a | t | Share |
|---|---|---:|---:|---:|---:|---:|
| Senior | 75 or older, or 65 to 74 with draw `senior` below 0.60 | +0.35 | +0.20 | +0.15 | −0.20 | 13.9% |
| Nervous new driver | 16 to 19 with draw `new` below 0.50, or 20 to 24 with it below 0.20 | +0.30 | +0.30 | +0.20 | −0.30 | 5.6% |
| Aggressive | base `t` at least 0.60 and base `c` at most 0.50 | −0.40 | −0.40 | 0 | +0.30 | 16.4% |
| Ordinary | everyone else | 0 | 0 | 0 | 0 | 64.0% |

The shares are 245, 99, 289 and 1,127 of the 1,760 residents who may drive a car in the population file. A script applied these rules to that file. The shifts are chosen so that styles differ clearly at 10 m/s but still overlap. With the script's draws the mean time gap of a senior is 1.1 + 0.8 × 0.81 = 1.75 s, and of an ordinary driver 1.55 s.

Extra rules by style:

- **Senior.** The indicator starts 1 s earlier than the driver rule. Horns are single taps.
- **Nervous.** After a stop, the start is 0.8 s later. Accepted gaps in crossing traffic are × 1.3, so 4.1 s becomes 5.3 s and 7.1 s becomes 9.2 s. The driver never overtakes over the oncoming lane.
- **Aggressive.** If the car ahead is slower than 0.9 of the speed this driver wants, the time gap is 0.7 s with a standstill gap of 1.332 m. Otherwise the usual 1.1 s applies. The driver looks for a lane change every 2 s.

At 12.4 m/s a 0.7 s gap is 8.68 + 1.33 = 10.0 m. If the leader stops at 8 m/s² the follower needs 19.52 m against the leader's 9.61 m, a difference of 9.91 m. So a tailgater on dry pavement just avoids a crash. The wet and snow multiplier of `traffic-driver-ai` applies to 0.7 s too.

### Personality and mood

| Source | Shift |
|---|---|
| Trait hot-headed | `t` +0.30 |
| Trait calm | `t` −0.20 |
| Trait patient, impatient | `p` +0.20, `p` −0.20 |
| Trait scatterbrained | `a` +0.20 |
| `modifiers(id).risk`, −40 to 40 | `c` − risk ÷ 200, so +0.20 to −0.20 |
| Angry `A`, 0 to 1 | `c` −0.25A, `p` −0.30A, `t` +0.25A |
| Stressed `S`, 0 to 1 | `p` −0.20S, `a` +0.15S |

`courage` already reaches `n` through `temper(id)`, so it is not used twice. Moods are read every 5 s. A middle driver with every trait at 0.5 and full anger has `c` 0.25, `p` 0.20 and `t` 0.75. The first impatient honk then comes after 2.5 + 1.2 = 3.7 s instead of 5.5 s. Style is decided from base values only, so a mood never changes a person's style.

### Trip states

A trip has at most one state. It is drawn when the trip starts, and the order is impaired, lost, texting. The draw name includes the trip ID, so the same trip always gives the same answer.

**Texting.** An ordinary or aggressive driver under 65 with final `a` above 0.60 texts on 17% of trips. That group is 510 of 1,760 drivers, or 29%. The driver looks down for 5 s in every 20 s, which is chosen as long enough to notice. The share seen at any moment is 0.29 × 0.17 × 0.25 = 1.2%, the Ontario figure.

- While looking down, reactions take 1.30 times as long: 0.91 s for something already tracked and 1.63 s for something new. The time gap is × 1.25, chosen to match the larger distance in the study. The car drifts up to 0.15 m.
- At a red light the driver may look down at any time. When the light turns green, the usual start delay counts from the moment they look up. A horn from behind makes them look up 0.4 s later.
- The driver does not look down while turning, in a junction, with a person in the road ahead, or while following or being angry at someone.
- The head tilts down 25° in 0.3 s and one hand leaves the wheel. A phone appears in the hand only when `phone-in-hand` or `phone-use-behaviours` supplies it.

**Lost visitor.** The trip source marks visitors. Until `traffic-population-mix` does so, 1.5% of trips whose destination is neither home nor workplace are treated as lost, chosen so that an attentive player meets one now and then. The driver goes at 0.75 of their usual speed. At each junction within 400 m of the destination there is a 25% chance of an indicator that starts and is cancelled after 3 s. Once per trip the driver passes a turn and asks `navigation` for a new route. Once per trip they pull over legally with `request('pullOver')` for 20 s, looking down. `a` rises by 0.20.

**Impaired.** The share of trips depends on local time. "Bar nights" begin on Thursday, Friday and Saturday evenings and last until 05:00.

| Local time | Bar night | Other night |
|---|---:|---:|
| 23:00 to 01:59 | 1.5% | 0.6% |
| 02:00 to 02:59 | 4.0% | 1.6% |
| 03:00 to 04:59 | 2.0% | 0.8% |
| 05:00 to 22:59 | 0.1% | 0.1% |

The 4.0% is chosen near the survey's 4.4% for any alcohol. `trafficDemand` blends the hours, so at 02:30 on a Saturday it gives 0.0146 of the peak, and 0.0178 at 02:00. If the peak is the 780 cars allowed by the traffic test, that is about 11 and 14 cars, so about 0.5 impaired drivers are loaded at once.

When `intoxication-states` is built, the table picks only among residents for whom `overLimit(id)` is true, and strength `i` is `read(id).strength`. If nobody qualifies, nobody is impaired. Until then `i` is drawn evenly from 0.462 to 1, which are that spec's values at 0.08 and 0.15.

- **Weaving.** The target line shifts by `W × [0.7 sin(2πt ÷ 6) + 0.3 sin(2πt ÷ 9.7 + φ)]`, with `W = 0.15 + 0.45i` m. That is 0.36 m at 0.462 and 0.60 m at 1. The real effect is about 0.05 m, so this is exaggerated on purpose to be visible from the chase camera. `W` is also at most half the lane width − 0.907 − 0.10, which is 0.64 m in a 3.3 m lane and 0.39 m in a 2.8 m lane. The car stays in its lane.
- Weaving fades to zero over 1 s below 3 m/s and when a car or person is within 1.0 m of the side of its path.
- Reactions take 1 + 0.5i times as long, 1.23 to 1.5. The wanted speed swings by ±10% over 14 s. `c` falls by 0.20, `a` rises by 0.40 and `t` rises by 0.20i.
- An impaired driver still obeys signals and signs. Crashes they cause belong to `resident-crash-rates-and-causes`.

### What offends a driver

An offence counts only if the driver perceived it. `perception.probe` allows 55° to each side, 45° up or down and at most 40 m, less in poor light. Sight lines pass through car glass but not panels. The `range` option of `traffic-driver-ai` milestone 2 is for people ahead and is not needed here. A texting driver who is looking down notices a cut-off only after the longer reaction.

**A cut-off** is judged when another vehicle's body enters the driver's lane ahead, while the driver moves faster than 3 m/s. `s` is the gap, `v` the driver's speed and `Δv` the closing speed.

- Needed braking is `b = Δv² ÷ (2 × max(0.1, s − 1.332))` when `Δv` is positive, otherwise 0.
- Time gap is `h = s ÷ v`.
- Severity is `S = clamp(max((b − 1) ÷ 3, 0.6 × (0.8 − h) ÷ 0.8), 0, 1)`.
- `S` is halved if the other car showed the right indicator for at least 2 s. The player cannot signal until `vehicle-lights` supplies a control. Until then only other drivers and the test control earn this.
- If `S` is below 0.10, nothing happens. Otherwise the offence has `g = 0.25 + 0.75S` points.

The braking term reaches 1 at 4 m/s², which `traffic-driver-ai` calls hard. The gap term is at most 0.6, so merging close at equal speed is rude but not dangerous.

| Offence by the player | Points `g` |
|---|---|
| Cut-off | 0.25 + 0.75S, so 0.325 to 1 |
| Braking above 4 m/s² with nothing ahead within 40 m, driver less than 2 s behind | 0.50 |
| A crash that changes the driver's speed by `Δv` | min(1, 2 × severity), with severity = min(0.5, `Δv` ÷ 10) |
| Driving below 60% of the speed the driver wants | 0.15 for each full 15 s, at most three times |
| Blocking a driver with no lawful reason | 0.08 for each impatient honk, at most three |
| Stepping into the road and forcing braking above 4 m/s² | 0.25 |
| Player's horn within 15 m, aimed within 45°, held for 1 s | 0.20, at most once in 10 s |

A wait that is lawful is never an offence. The same event counts once: a crash within 2 s of a cut-off gives the larger of the two.

### Rage

Each driver holds one rage value `R` against one target.

`R = min(2, R + g × (0.5 + t) × (1 + 0.5A))`

`A` is the anger read just before the offence, so the anger caused by it does not count twice. The value halves every 30 + 60`t` s, which is 30 to 90 s. Below 0.05 it is cleared. A new target replaces the old one only if its offence gives a higher value.

| Level | Condition | What the driver does |
|---|---|---|
| 0 | `R` below 0.15 | nothing new |
| 1 Honk | 0.15 or more | rage horn and a look |
| 2 Gesture | 0.35 or more | also a gesture |
| 3 Crowd | 0.60 or more and `t` at least 0.60 | also tailgates or cuts in |
| 4 Confront | 0.90 or more and every gate below | follows, then gets out |

The gates for level 4 are: age 18 to 64, neither senior nor nervous, `t` at least 0.65, `n` above 0.47, no child or instructor aboard, a car of their own (not a bus or a working vehicle) and a target that is the player. In the population script 262 of 1,760 drivers pass the fixed gates, or 15%. The rage threshold makes the real share smaller. The level is decided at the offence and is not taken back by the slow fall of `R`.

Worked cases at 12 m/s, with `A` = 0:

| Move | S | g | R at `t` 0 | R at `t` 0.5 | R at `t` 1 |
|---|---:|---:|---:|---:|---:|
| `s` 12 m, same speed | 0 | none | 0 | 0 | 0 |
| `s` 6 m, 3 m/s slower | 0.225 | 0.419 | 0.21 honk | 0.42 gesture | 0.63 crowd |
| `s` 8 m, 6 m/s slower | 0.566 | 0.675 | 0.34 honk | 0.67 gesture | 1.01 confront |
| as above with an indicator | 0.283 | 0.462 | 0.23 honk | 0.46 gesture | 0.69 crowd |

Slow driving and blocking can raise a driver to level 3 at most, whatever `R` is, unless another kind of offence by the same target happened within the last 60 s. Without the cap, three slow-driving offences could reach about 0.91 in the angriest driver.

Drivers also offend each other. The same rules apply, but levels 3 and 4 are used only against the player, which keeps traffic flowing.

### Horns

| Pattern | When | Length |
|---|---|---|
| Impatient taps | waiting without a lawful reason | the rules of `traffic-driver-ai` |
| Hazard | hard braking | 0.6 to 1.2 s, from the same item |
| Rage | level 1 or higher | 0.9 + 1.1 × min(1, `R`) s, so 1.07 to 2.0 s |
| Answer | an aggressive driver honked at by the player | a double tap 0.6 s after the player's horn starts |

A rage horn replaces the hazard horn of the same event and keeps its start, 0.25 s after the brakes. If there was no hard braking it starts 0.95 s after the offence, which is the same total. A senior's rage horn is one 0.18 s tap. A nervous driver uses none. A person whose `p` is above 0.84 still never honks from impatience but does honk at a cut-off.

One driver leaves 4 s between horns. Within 64 m of the player at most three rage horns start in any 10 s, so a jam does not become noise. Every horn goes to `perception.emit`, the subtitles and `vehicle-audio` through the path `traffic-driver-ai` milestone 4 builds. Today `emit` commits one memory for every resident who hears the horn, within 64 m. The event list in `resident-model` is never trimmed, and each commit asks for a save. So the three-horn limit also limits saved data. Before milestone 3 is accepted, the builder must measure the save growth and commit time of ten minutes of horns. Hearing gives only the kind, sector and distance band, so a listener does not learn who honked.

### Gestures

A gesture starts 1.2 s after the offence and lasts 1.5 s: 0.25 s up, 0.90 s held and 0.35 s down. The total equals the 45 frames of `point` in `everyday-motion-library` at 30 frames a second. The driver turns the head to the target, at most 70°.

| Gesture | Who |
|---|---|
| Open palm raised, "what was that?" | `t` below 0.65 |
| Fist shaken twice | `t` from 0.65 to 0.80 |
| Middle finger | `t` above 0.80. The fist is used if the hand has no separate fingers |
| Small raised hand, "sorry" | a nervous driver who made the player brake above 4 m/s² |

One hand stays on the wheel. Seniors use only the open palm. A gesture is skipped if the target is more than 40 m away, or 15 m in the dark, because nobody could see it.

### Crowding and cutting in

Crowding lasts 15 s from the offence. The time gap is 0.5 s, the same as a fleeing driver uses, and the standstill gap is 1.332 m. At 10 m/s with a wanted speed of 14 m/s the settled gap is (1.332 + 5) ÷ 0.860 = 7.4 m. At this gap a full stop by the player can cause a rear-end crash: at 12.4 m/s the gap is 7.5 m and 9.9 m is needed. That is the risk the player takes. The driver never steers into the player.

**Cutting in** needs a parallel lane in the same direction, the player at 5 m/s or more and at least 2 m/s below 1.2 times the lane speed. The driver indicates for 0.5 s, passes 2 m/s faster than the player and returns when the gap behind them is the larger of 4.0 m and 0.35 s of the player's speed. At 12 m/s that is 4.2 m. After returning, the driver brakes at 2 m/s² for 0.6 s with the brake lamps on. They lose 1.2 m/s and are still 0.8 m/s faster than the player, so the gap keeps growing. It happens once per offence, never on snow or ice, never within 40 m of a stop line or crosswalk, and never over the oncoming lane. An aggressive driver may also cut in without rage, at most once in 120 s, when held behind any slower car. That version leaves out the brake tap.

### Following

A driver at level 4 follows for 20 + 20`t` s, which is 33 to 40 s. The time gap is 0.9 s, the top speed is 1.2 times the lane speed, and signals and signs are obeyed. The driver honks every 3 to 5 s. Following ends with the chase limits of `traffic-driver-ai`: the player unseen for 5 s, 90 m away, a siren within 60 m, or a disabled car. At most two drivers follow or chase at once. A third stays at level 3.

`traffic-driver-ai` decides first after a crash. If it chooses flight, this item does nothing. If it chooses to chase, its longer top speed applies and this item takes over when the player stops.

### Getting out

The driver gets out only when all of this is true: the player's car has been below 0.5 m/s for 1.0 s, or the player is on foot in the road, the driver's car is at rest, the walking path is at most 15 m, the cabin sweep beside the door is clear, no car will pass that side within 3 s, and nobody else is already confronting the player. If the sweep or traffic does not clear in 6 s, the driver shouts from the seat instead, with the lines of the argument, and drives on.

| Time from the decision | What happens |
|---|---|
| 0 | Final. The car is held by `request('hold')` and the hazard lights go on |
| 0.26 | The car is handed to the stored-car path, as described below |
| 0 to 0.34 | The door opens |
| 0.26 to 0.92 | The body leaves the seat. From 0.92 the person can be hit |
| 0.92 to 1.30 | The door shuts |
| 1.30 | Walks to the player at 1.9 m/s |
| 3 m from the player | First line |
| Arrival | Argument clock starts |

The door and body times are the shipped exit in `src/cabins.ts`. The walking speed is chosen between the shipped return walk of 1.45 m/s and attack approach of 2.55 m/s.

**The empty car.** Holding the car is not enough. While a driver stays in `traffic.cars` and `traffic.visible`, `Cabins.update` draws them in the seat and `eligibleDoors` offers "Pull driver out". So at 0.26 s the exit does what the shipped pull does, without the strike or the incident:

1. Copy the car with key `driver/` plus the driver ID.
2. Remove the driver from both lists.
3. Record the pair in `displaced`.
4. Call `drive.store(copy)`.

Other cars then see it through `drive.obstacles`, and the shipped `resume` lets the player take it. `Motors.update` draws stored cars with no brake or indicator lamps, and `blinker` can light only one side. Milestone 5 therefore draws this one car through `motors.drive`, with the left indicator flashing until `vehicle-lights` supplies hazards.

**The person on foot.** From 0.92 s the driver is a row in `crowd.guidance`, with numeric ID 800000 plus driver ID, and `crowd.next` is set to 0. This is the hook `navigation` uses today. `Crowd.find` then puts them in `crowd.selected`, so they are drawn, can be seen and hit, and can be spoken to. They must not be in `encounters.active`, because `talk` and `facing` refuse anyone there.

Beside a car the driver stands at the player's front door, 1.0 m outside the shell, facing the glass. On foot they stop 1.1 m from the player. If the player moves off before 0.26 s, the door shuts again in 0.34 s and nobody gets out. After 0.26 s the exit finishes first.

### The argument

It lasts 12 s from arrival. Lines come at 3 m, then 4 and 8 s after arrival, with small hand movements. `R` does not fall during it.

| What the player does | Result |
|---|---|
| Nothing, in the car | At 12 s the driver leaves. If `t` is above 0.80 they first slap the roof with an open palm. Contact is 0.35 s after the slap starts, with a thud and no damage |
| Horn, in the car | `R` +0.20, once every 4 s |
| Drives away more than 6 m | The driver steps back, gestures for 1.5 s and walks back. They do not follow again for this offence |
| Gets out | The driver first steps back 0.6 m in 0.41 s, from 1.91 to 2.51 m from the car's centre line. Then the shipped exit starts. Its sweep needs 2.28 m clear and today checks only `encounters.active`, so milestone 5 adds this driver to it |
| "Sorry about that" | `R` −0.50. Below 0.90 the driver accepts, says a line and leaves. Otherwise the argument goes on |
| "Watch your own driving" | `R` +0.20 |
| Walks away more than 5 m | The driver shouts once and walks back |
| Swings or hits | `fight-or-flight-response` decides, as for anyone |
| Shows a weapon | The same item decides |

The two spoken choices use the ordinary E conversation panel. It opens within 2.4 m of a person the player faces, and only when the player is on foot. The choices are available again after 3 s. The panel's existing Apologize choice, shown when trust is below 0, is hidden during an argument so that there are not two apologies. From the highest `R` of 2, three apologies are needed: 1.5, 1.0, 0.5.

**Fight.** The driver starts one when `R` reaches 1.30, `t` is above 0.80, the player is on foot within 2.0 m, and `fight-or-flight-response` says this person can fight. In the population script 214 of 1,760 drivers, 12%, pass the fixed conditions. The driver squares up for 0.6 s with fists raised, a warning chosen to be longer than the shipped 0.32 s swing window, and then enters the ordinary `fight` mode. `Encounters.respond` is private and `strike` needs a real contact, so without `fight-or-flight-response` this item writes the `Reaction` itself. In one update it removes the `guidance` row and adds the row to the public `encounters.active` map. That row has every required field, with `hits` 0, `bodyKey` from `encounters.register`, `vehicle` set to the stored car, `home` at (−1.53, 0.29) in the car's axes, `until` the fight length, and `impact` at least 0.34 s in the past so that no recoil plays. All blows, limits and endings belong to that item and `src/encounters.ts`: 20 damage points per counter, 8 + 7 × resolve s, and a 20 m limit. From an ordinary confrontation at 1.01, arguing back gives 1.21 and then 1.41, so the second reply starts the fight. A player inside the car is never punched.

If the player leaves the 2.0 m circle during the 0.6 s, the driver lowers their fists and the argument continues.

### Going back

The driver walks to their own door at 1.45 m/s and gets in with the shipped 1.46 s re-entry, which calls `drive.unstore`, clears `displaced` and puts the driver back in `traffic.cars`. The shipped `returnDriver` handles only `encounters.active` and does nothing while the player is in a car, which is the usual case here. Milestone 5 therefore starts the same re-entry for a `guidance` driver, and lets it run while the player drives. Milestone 6 does the same for a driver after a fight. The hazard lights go off, and the car moves 2.0 s later when the lane is clear. After the 6.8 m walk used in the checks this is 4.69 + 1.46 + 2.0 = 8.2 s. `R` is set to 0.10, and this driver cannot reach level 4 again for 120 s unless they are hit.

### Lines

Lines play through the subtitles with any available voice. One person leaves 4 s between lines.

| Moment | English | French |
|---|---|---|
| Walking up | "Are you blind? You cut me off!" | « T'es aveugle? Tu m'as coupé! » |
| Walking up after a crash | "Look what you did to my car!" | « Regarde ce que t'as fait à mon char! » |
| Walking up, player on foot | "Get out of the road!" | « Enlève-toi du chemin! » |
| Second line | "You could have killed somebody!" | « T'aurais pu tuer quelqu'un! » |
| Third line | "Learn how to drive!" | « Apprends à conduire! » |
| Accepts | "Fine. Just look next time." | « Correct. Regarde, la prochaine fois. » |
| Refuses an apology | "Sorry doesn't cut it." | « Désolé, c'est pas assez. » |
| Leaves | "Not worth my time." | « Tu vaux pas la peine. » |
| Before a fight | "You want to go? Let's go." | « Tu veux te battre? Viens-t'en. » |

### Memory and mood

At level 2 or higher the driver receives the mood event `near-miss` with scale `S`, or 0.5 for other offences. At level 2 or higher one fact per driver and local day is saved. If `probe` returned the player's face, they know who it was. Otherwise they remember only the vehicle. The face limit is 10 m in full light with nothing between, 8 m through one car window and 6.4 m through two, and the face must be turned within 60° of the driver. So a cut-off seen from behind identifies only the car, and an argument at the window usually identifies the player.

An identified player loses 1 trust after a confrontation, or none after an accepted apology. This is the `trust` of the resident's edge to `player` in `resident-model`. The city code copies it to its numeric row, so later talk with that person is wary and offers the shipped Apologize choice. Damage or a blow by the player still costs what the shipped incident code takes. None of this spreads: gossip today carries only the station shove story. For seven days, an unsettled grievance adds 0.20 to `R` at the next offence by the same identified player or the same vehicle.

## States and edge cases

The states are calm, irritated (levels 1 and 2), crowding, following, exiting, arguing, squaring up, fighting, returning and calm again. Only one driver may be in the states from exiting to returning.

- **Two offences at once.** Points are added in time order, checking the level after each.
- **The player changes cars or walks off.** Rage belongs to the person if the driver saw the change, and to the empty car if not. A driver does not confront an empty car.
- **The player is a passenger or on a bus.** Offences belong to that vehicle's driver.
- **The light turns green while the driver is out.** The argument goes on. Cars behind use their ordinary horn and passing rules. If the player drives off, the return rule applies.
- **The empty car is stolen or hit.** The player takes it through the shipped `resume`, which sets the walk-away only for an owner in `encounters.active`. Milestone 5 gives a `guidance` owner the same 24 s walk-away, also used if the car is wrecked. The thief becomes the rage target.
- **The way back is blocked.** The driver waits beside the door and tries again every 0.5 s. After 30 s they get in from any other clear front door. After 60 s the car is released to the shipped abandoned car path.
- **The driver is knocked down.** Damage and recovery own them. When they can walk they return to the car.
- **The player is knocked out.** The fight ends by its own rules. The driver leaves without hitting again.
- **Contact between bodies.** The exit sweep refuses a door that would hit anyone, and the driver stays in the seat.
- **Walls, glass, floors and doors.** Shouts pass through a closed car window with the normal loss. A driver never enters a building, a parkade level above or below, or a drive with a closed gate to continue an argument. If the player goes indoors, they walk back.
- **Another door is moving.** `cabins.ts` has one `openDoor` slot, shared by the player's exit, a pull and a re-entry. The driver waits for it, inside the 6 s limit before leaving and beside the door on return.
- **Children aboard.** The driver may honk and gesture but never gets out. No car carries a child today.
- **Police near.** A siren within 60 m, or a visible officer within 40 m, ends levels 3 and 4. Today officers exist only in the `src/response.ts` scene and the station, and nothing emits a siren, so a test control stands in.
- **Weather.** In heavy rain, snow or below −15 °C the driver still gets out, but the argument lasts 8 s and the last line is dropped, which is chosen. On snow or ice nobody cuts in.
- **Night.** Gestures need 15 m. An impaired driver may be angry, and `fight-or-flight-response` counts the drink.
- **Seasons.** The trip source owns seasonal demand.
- **Conflict with ordinary driving.** Collision avoidance always wins. Being stunned, then fleeing, then hard braking come before any action here.
- **Streaming and distance.** Drivers beyond 274 m keep their traits and trip state but make no gestures. If a car's page unloads during levels 3 or 4, the level ends and a driver on foot is put back in the seat out of sight.
- **Pause, sleep and fast travel.** Clocks stop with simulation time. Sleep and fast travel clear every rage value and put any driver on foot back in their seat out of sight.
- **Save and reload.** Style and draws come from the person and need no save. Grievance facts and trust are saved. `R`, levels, trip states and arguments are not, because traffic is made again on load.
- **Start, stop and late answers.** Starting registers one profile and one behaviour. An error in `setup` stops every feature and the map, so `setup` must do nothing that can fail for an optional item. An error in `update` releases only this item and its dependents, and drivers keep their base traits. Cleanup cannot wait for a walk: it puts any driver on foot back in the seat at once and releases every `request`. Each exit, route and line carries a serial number, and an answer with an old one is ignored.
- **Low frame rate.** An event inside a long step is emitted once, and timers are not skipped.

## Interfaces

### What this item provides

The code lives in `src/things/driver-personalities-and-road-rage/`: `profile.ts`, `trips.ts`, `offence.ts`, `rage.ts`, `confront.ts`, `lines.ts` and `thing.ts`. The first four are pure and run in Node. Tools go in `tools/things/driver-personalities-and-road-rage/`. The service is `driver-personalities-and-road-rage`:

- `profile(residentId)` returns the frozen style, base traits, each shift, final traits and trip state.
- `read(driverId)` returns `R`, level, target, state and the last offence.
- `offend(driverId, {kind, by, S, instant})` lets another item report an offence. It returns `recorded`, `unseen`, `merged`, or `unknown` for a driver who is not loaded. An unknown `kind` throws.
- `confront(driverId, targetId, reason)` starts the walk-up directly, under the same gates except rage.
- `assign(residentId, style, {instructor, until})` replaces the style and returns an undo.
- `signs(driverId)` returns what an observer could see: `weaving`, `lookingDown`, `lost` or nothing. It never says "impaired".
- `on(name, handler)` reports `offended`, `level`, `gestured`, `cut-in`, `following`, `exited`, `argued`, `apologised`, `squared-up`, `fight`, `returned` and `released`, each once with driver, resident, target, place and instant. An unknown name throws. Handlers run after this item's update, and one that throws is logged without stopping the others.
- `stats()` returns counts and milliseconds.

A full confrontation emits `offended`, `level`, `following`, `exited`, `argued`, then `apologised` or `squared-up` and `fight`, then `returned`. An interruption emits `released` with the reason instead.

The saved fact uses `commit` in `resident-model` with provider `driver-personalities-and-road-rage`, key `grievance/player`, version 1 and value `{at, level, vehicle, identified, settled}`. A newer day replaces it. The trust loss is a `relationship` change to `player` with `delta` −1 in the same commit. On `stale`, read fresh revisions and commit once more with the next serial. `duplicate` counts as done, and `invalid` is logged. `committed` means held in memory: `save-state` writes it to disk later.

### Changes to other code

- `registerProfile` in `traffic-driver-ai` returns traits. Milestone 1 extends its result with optional `timeGap`, `gapScale`, `reactionScale`, `speedScale`, `startDelay`, `lineOffset` and `eyes`. When a field is missing, that item's formula stays as it is, so its own checks do not change.
- `src/cabins.ts` has a player-only `exiting` state. Milestone 6 of `traffic-driver-ai` adds an exit for a driver who chooses to leave, and this item calls it. Milestone 5 here adds the handover to a stored car, the return and walk-away of a `guidance` driver, and this driver in the player's exit sweep. The pull and re-entry of a dragged driver keep their code and tests.
- `src/connections.ts` gains the two spoken choices for a person in `arguing`. All other talk with that person is refused until they return.
- `src/encounters.ts` is not changed. A fight begins through `fight-or-flight-response`, or by the `Reaction` row described above if that item is missing. `crowd.guidance` and `motors.drive` are used as they are.
- Nothing is deleted. There is no shipped horn, gesture or driver anger to replace.

### What this item needs

| Item | Use | Until it is built |
|---|---|---|
| `traffic-driver-ai` | `registerProfile`, `registerBehaviour`, `request`, `on`, `near`, horn path | Not built, required. Milestones 1 to 3 need its milestones 1 to 5, and milestones 4 to 7 need its milestone 6 |
| `resident-model` | `get`, `seed`, `commit`, `facts` | Built, required |
| `perception` | `probe`, `emit` | Built, required |
| `character-animation` | `playLayer`, `owns` for arm and head | Built |
| `personality-traits` | `has`, `modifiers`, `temper` | Shifts of 0, and `n` is `personality.resolve` |
| `moods-and-emotions` | `readMood`, `feel` | `A` and `S` are 0, and nothing is sent |
| `intoxication-states` | `overLimit`, `read` | The fallback draw of `i` |
| `fight-or-flight-response` | `decide`, `threaten`, `subscribe` | Shipped `resolve` above 0.47 and `Encounters` |
| `vehicle-audio` | Horn sound, player's horn on N | The two-tone horn of `traffic-driver-ai`. The player's horn rules wait for that item, and a test control stands in |
| `vehicle-lights` | Hazard, brake and indicator lamps, player's indicator | The `blinker` (one side only) and `brake` fields. A test control sets the player's `blinker` |
| `facial-expression-and-speech` | Angry face from `read` | No face change |
| `localized-text-system` | The lines above | Built. French review follows its normal path |

### Who decides

`traffic-driver-ai` owns how a car moves, flight and the first choice after a crash. This item owns style, rage and the choice to get out. `fight-or-flight-response` owns every blow and any answer to a threat. When `driver-reactions-after-crashes` is built, it owns the argument after a collision and may call `confront`. Crash points in this item then stop.

### Hooks for later items

- `driving-school-cars` and `job-driving-instructor` call `assign(id, 'nervous', {instructor: true})`. The driver then keeps `c` at 0.80 or more and never gestures or gets out. The slow car irritates others through the slow-driving rule, at half points because of the roof sign.
- `resident-crash-rates-and-causes` reads trip state and `signs` for its causes.
- `witness-reporting` and `traffic-enforcement` read `signs` and `on`, so the player can report a weaving car once 911 calls exist.
- `police-response` and `crime-catalogue` receive `fight` with who started it. A driver who starts a fight is the offender, and the player is not charged for that first blow.
- `ambient-resident-crime` may use trip states for impaired driving and must not draw its own.
- `traffic-population-mix` marks visitors. `social-gestures-and-greetings` and `resident-voice-barks` may replace poses and lines.

## Coverage

The rules apply to every resident driver on every public road and parking lot that `traffic-driver-ai` covers in Waterloo and Kitchener. No place needs its own data. Bus drivers, emergency crews and working drivers keep a style and may honk and gesture, but never crowd, cut in, follow or get out.

The style counts under Lasting styles come from the fallback without `personality-traits`. Texting is on about 4.9% of trips. Lost trips are at most 1.5%.

Drivers outside the loaded area keep their style and trip state but run no offence rules. The off-screen owner uses only their speed ratio and time gap.

## Art direction

This item adds no model, texture or sound file: 0 triangles, 0 draw calls and 0 bytes of textures. Drivers use the current resident and car bodies.

The arm must be readable through the windshield from the chase camera at 10 m. The hand rises to the height of the head, inside the glass, and never passes through the roof or door. The angry walk leans the trunk 6° forward with arms swinging, and the argument keeps both hands below the shoulders until the driver squares up. Player views use the ordinary walking or chase camera. Wide views use the fixed cameras named in the checks.

## Milestones

```json
[
  {"title": "Personal driving styles and moods", "goal": "Every driver has a lasting style with personality and mood shifts that visibly change gaps, speed, starts and impatience, plus the audit and test controls."},
  {"title": "Texting, lost and impaired trips", "goal": "Some trips have a driver who looks at a phone, is lost or is impaired, at the stated shares by time of day and with visible signs."},
  {"title": "Offences, rage horns and gestures", "goal": "Drivers judge cut-offs and other offences, build rage, and answer with a horn and a gesture that fit the offence and the person."},
  {"title": "Tailgating, cutting in and following", "goal": "Angry drivers crowd the player, cut in ahead and follow within safe limits, and give up by clear rules."},
  {"title": "Getting out to argue", "goal": "A provoked driver stops, gets out, walks up, argues, reacts to an apology or a departure, and returns to the car and the trip."},
  {"title": "Fights and memory", "goal": "Arguments can turn into a fight through the shared encounter rules, and drivers remember who wronged them after a reload."},
  {"title": "Whole-city traffic and cost", "goal": "All styles, trip states and rage rules run in normal traffic everywhere, with the hooks for later items and within the frame budget."}
]
```

## Acceptance checks

None of these checks has been run. Every expected value was worked out from the formulas above.

**Common setup.** Use the setup and sites of `traffic-driver-ai`: harness `when` 2026-10-06T13:00:00-04:00, `sky` `Clear`, `seed` 713, viewport [960, 540], 60 ticks a second, on Ralph. Positions are metres east (x) and south (z).

- RUN is Columbia Street West from (−1309.12, −48.95), yaw −1.1157. At RUN-200 the player on foot stands at (−1126.86, −131.54), yaw 2.026, pitch 0, and the wide camera is at (−1116.30, −109.99), 20 m above the road, angles [0.456, 0.588]. At RUN-400 the player stands at (−947.24, −219.52) with the same yaw.
- LOT is the asphalt round (−20, −952), with a QA road running east along z = −952. The wide camera is at [14, 34, −900], angles [0, 0.647].
- PHILLIP is lane 9 of University Avenue with its stop line at s = 874.3. The player stands at (492, −259), yaw 2.22, pitch 0.14. The wide camera is at [508, 22, −265], angles [2.08, 0.45]. `walk.junctionQA.setPlan(1)` gives green at 36.0 s.

None of the controls below exists today, and the QA cars and roads belong to `traffic-driver-ai`. `walk.rageQA` stays on the `?qa` page. Milestone 1 delivers `force(id, {style, traits, nerve, age, mood})`, `audit()`, `trace()`, `cost()` and `reset()`, and calls `registerCapture`, without which the harness stops with "Missing fixture". Milestone 2 adds `trip(id, state, {i, phase})` and `night(instant, trips)`. Milestone 3 adds `playerCar({x, z, v, script})`, which seats the player in a real `drive.car`, moves it on a fixed path and can set its `blinker`; `horn(seconds)`; and `offend(id, kind, S, instant)`. Milestone 4 adds `siren(x, z)`. Milestone 5 adds `argue(id, R)`. Forced traits are final values with no further shift. "Middle" means every trait is 0.5.

Each harness case opens a new browser context. Checks that save and load need a script that waits for `save-state` status `durable` and reloads the same context.

1. **Milestone 1, player view, RUN-400.** A leader holds 10 m/s. An aggressive driver with `c` 0 and a wanted speed of 14 m/s follows. 10 is below 0.9 × 14 = 12.6, so the 0.7 s gap applies. After 40 s the gap is (1.332 + 7) ÷ 0.860 = 9.7 m within 0.5 m. Repeat with a senior at `c` 0.80: (2.468 + 17.4) ÷ 0.860 = 23.1 m within 0.7 m. The player can tell the two apart at a glance.
2. **Milestone 1, wide view, PHILLIP.** Three middle-trait cars queue at the red light, led by a nervous driver. The leader moves 2.0 + 0.8 = 2.8 s after the green, at 38.8 s within 0.1 s. With an ordinary leader it is 38.0 s.
3. **Milestone 1, edge case, Node test.** `audit()` prints 1,127 ordinary, 289 aggressive, 245 senior and 99 nervous drivers without `personality-traits`, if base values are `seed(id + word) ÷ 2³²`. If `traffic-driver-ai` built them differently, each share must be within 3 percentage points. A middle driver with anger 1 has `c` 0.25, `p` 0.20, `t` 0.75 and first honks at 3.7 s. With stress 1 as well, `p` is 0 and the honk is at 2.5 s. No trait leaves 0 to 1 at any extreme. Two loads give the same style for every resident.
4. **Milestone 2, player view, PHILLIP.** A texting driver with `a` 0.70 is first at the red and is forced to look down from 33.0 to 38.0 s. The start delay is 1.1 + 1.26 = 2.36 s, so the car moves at 40.36 s within 0.1 s. Repeat with a horn from behind at 37.0 s: they look up at 37.4 s and move at 39.76 s. The head is visibly down before that.
5. **Milestone 2, wide view, RUN-200.** An impaired driver with `i` 1 passes at 12.4 m/s for 20 s. The largest shift of the target line is at most 0.60 m, and the car's own shift reaches 0.40 to 0.65 m and never leaves the 3.3 m lane. A sober car in the same place stays within 0.10 m. The weaving is visible in the video without being told.
6. **Milestone 2, player view, RUN-200.** The player stands still in the lane centre, newly seen by a texting driver at 35 m and 12.4 m/s, with the driver forced to keep looking down. The distance needed is 1.625 × 12.4 + 2.43 + 8.41 = 31.0 m, so the car stops 4.0 m short within 1.0 m. The horn starts 0.25 s after the brakes.
7. **Milestone 2, edge case, Node test.** `night` makes 10,000 trips for 02:30 on Saturday 10 October 2026, which belongs to Friday's bar night. Expect 400 impaired trips, within 60. For 02:30 on Tuesday 6 October expect 160, within 40. At 13:00 expect 10, within 10. With an `intoxication-states` stand-in where nobody is over the limit, expect 0. In a 2.8 m lane the weave limit is 0.39 m.
8. **Milestone 3, player view, RUN.** `playerCar` moves from a second QA lane, 3.3 m to the left, into the lane of a driver at 12 m/s. At entry the gap is 8.0 m and the player's car does 6 m/s, with no indicator. Force `t` 1 and `n` 0.3, so nobody gets out. Expect `S` 0.566, `g` 0.675 and `R` 1.01, each within 0.05. Brakes start at 0.70 s, the horn at 0.95 s for 2.0 s, and the arm rises at 1.2 s and is down by 2.7 s, each within 0.05 s. The cars do not touch. The arm is seen from the chase camera looking back.
9. **Milestone 3, wide view, RUN-200.** Repeat with `t` 0.5. `R` is 0.675, the horn lasts 1.64 s, the open palm is used and nothing further happens. Repeat with `playerCar` setting the indicator for 2 s before the move: `R` is 0.46.
10. **Milestone 3, edge case, RUN.** A gap of 12 m at equal speed gives no offence. A gap of 6 m at 3 m/s slower gives `R` 0.21 for `t` 0: a horn and no gesture. If an opaque QA box hides the player's car from the driver for the whole move, nothing is recorded. Ten offended drivers within 64 m start at most three rage horns in 10 s. A 60 s wait at a lawful red gives no points.
11. **Milestone 4, player view, RUN.** The player's car holds 10 m/s and a driver with `c` 0, `t` 0.7, `n` 0.3 and a wanted speed of 14 m/s is given `offend` with `S` 0.6. `g` is 0.70 and `R` is 0.84. Starting from the 9.7 m gap of check 1, the driver closes to 7.4 m within 0.8 m, and after 15 s opens up to 9.7 m again.
12. **Milestone 4, wide view, RUN-200.** With a second QA lane in the same direction and lane speed 14 m/s, the player's car holds 12 m/s. The angry driver may go up to 16.8 m/s, passes at 14 m/s, and returns when 4.2 m clear within 0.5 m. The brake lamps light for 0.6 s and the speed falls from 14 to 12.8 m/s. The gap never shrinks after the return, and the player does not need to brake.
13. **Milestone 4, edge case, RUN.** With 0.05 m of snow nobody cuts in. With `t` 1 and `n` 0.6 a driver at `R` 1.01 follows for 40 s within 1 s and then stops following. The `siren` control at 59 m ends it at once. With three such drivers, two follow. When the player brakes at 8 m/s² from 12.4 m/s in front of a crowding car, a crash may occur, and the trace shows no steering towards the player.
14. **Milestone 5, player view, LOT.** The player's sedan stands at (10, −952), facing east, and the driver's at (3.2, −952) behind it, which leaves 2.06 m. `argue(id, 1.01)` starts with both at rest, `t` 1 and `n` 0.6. The door starts at 1.0 s, the driver is out at 1.92 s and the door is shut at 2.30 s. The walk is about 6.8 m, so arrival is at 2.30 + 3.58 = 5.9 s within 0.5 s. The player does nothing. The palm meets the roof 12.35 s after arrival, and the car has no new damage.
15. **Milestone 5, wide view, LOT.** Continue check 14. After the slap the driver walks back, gets in and turns off the hazard lights. The time from the start of the walk to the car moving off is 8.2 s within 0.7 s. The driver's body never passes through a car. In every frame this person is drawn once, and the car is in exactly one of `traffic.cars` and the stored cars. The left indicator flashes while they are out, or all hazards once `vehicle-lights` exists.
16. **Milestone 5, player view, LOT.** Repeat, get out, face the driver within 2.4 m, press E and choose the apology. Only one apology is offered. `R` falls to 0.51, below 0.90. The driver says the accepting line and leaves, and `apologised` fires once. Repeat with `R` 2: the first and second apologies leave 1.5 and 1.0 and are refused, and the third leaves 0.5 and is accepted.
17. **Milestone 5, edge case, LOT.** Drive off at 0.20 s after the decision: the door closes and nobody gets out. Drive off at 0.50 s: the exit completes, and the driver gestures and returns. Put a QA box 0.5 m from the driver's door: they shout from the seat after 6 s. Force age 70: no exit. Get out and take the driver's empty car during the argument: `resume` runs, the owner walks away after 24 s and no error is logged. Save and load during the argument: the driver and their car are both gone, because `driver/` cars are dropped on load, and nobody is left standing.
18. **Milestone 6, player view, LOT.** From check 14, get out and argue back twice, 3 s apart. `R` goes 1.21 and 1.41. At the second reply the driver squares up for 0.6 s and then fights by the shipped rules. With `t` 0.80 no fight starts, because the limit is above 0.80.
19. **Milestone 6, wide view, LOT.** Step 2.5 m back during the 0.6 s: the fists go down and no blow lands. Then fight and run 21 m: the driver stops, walks back and drives on. A second angry driver in the queue stays in their car the whole time.
20. **Milestone 6, edge case.** After check 18, wait for `durable`, reload the same context and read the facts of that resident. There is one `grievance/player` with `identified` true and `settled` false. The commit from this item took 1 from the trust of their edge to `player`; blows cost more separately. Traffic is new after a reload, so load a QA car driven by the same resident ID. `offend` with `S` 0.225, `t` 0.5 and an instant two days later gives `R` 0.42 + 0.20 = 0.62. After `reset()`, which clears `R` but not facts, an instant eight days later gives 0.42.
21. **Milestone 7, player view, PHILLIP.** Watch normal live traffic for 5 minutes, or 18,000 ticks, without offending anyone. No driver gets out, follows or crowds the player. Every horn in the trace has a cause.
22. **Milestone 7, wide view, whole map.** `tests/traffic.test.mjs` builds a bare `Traffic` with no features or clock, so today it would test no styles. Milestone 7 attaches the profiles and trip states to it with a fixed instant, 13:00 on 6 October 2026. Run it for its usual 4 minutes. All its limits still hold, including no ignored red lights and no wait above 90 s. If the stop line count falls short, lower the senior and nervous `c` shifts by 0.10 each before changing anything else, and update check 1.
23. **Milestone 7, edge case.** `assign` with an instructor holds `c` at 0.80 or more, and `offend` with `S` 1 produces no gesture and no exit. Undo restores the old style. Stop and restart the feature during a follow and during an argument: no `request`, animation layer or listener remains, and the driver is back in a car.
24. **Milestone 7, performance.** At `walk.go(258.817325, −246.919818, 2.061, 0.3)` with the game time set to noon, record 60 s of live play with the item off and on. Do not use the harness, which replaces `performance.now`. The targets, chosen and not timed, are a median frame time at most 0.10 ms higher and `cost()` at most 0.10 ms per frame with 780 drivers. Draw calls and triangles are the same for the same cars.

During milestones 3 to 6, compare the horn delay of 0.95 s, the gesture length of 1.5 s, the walk of 1.9 m/s, the 12 s argument and the 0.6 s warning with GTA V footage, counting frames. Keep each value within 25% of what is counted, record the video and frames beside it, and update the matching check. Record a player view and a wide view video for each milestone.

## Out of scope

- How cars follow, change lanes, brake and avoid people: `traffic-driver-ai`.
- Swapping insurance, calling the police and ramming after a crash: `driver-reactions-after-crashes`.
- Dragging a driver out, locks and broken windows: `pull-driver-out`.
- Punches, counters, fleeing and 911 calls: `melee-punching`, `fight-or-flight-response` and `witness-reporting`.
- The number of crashes caused by texting or drink: `resident-crash-rates-and-causes`.
- Drinking, gait and blood alcohol: `intoxication-states`. The player's own impairment: `impairment-effects`.
- Traffic stops, RIDE checks and tickets: `traffic-enforcement`.
- Rude gestures made by the player: `emotes-and-gestures`, which can call `offend`.
