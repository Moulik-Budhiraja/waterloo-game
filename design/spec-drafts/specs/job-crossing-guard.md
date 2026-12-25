# School crossing guard

## Summary

The player can be hired as a school crossing guard, put on an orange vest, and work a marked elementary school crossing with a hand-held stop paddle. The morning block runs from 08:00 to 08:30 with its busiest group at 08:15. The afternoon block runs from 15:00 to 15:30 with its busiest group at 15:15. Raising the paddle makes drivers who can see it stop, walking to the middle holds both directions, and a wave sends the waiting children across. A few drivers refuse to stop, and the guard can read their plates aloud, write them in a pocket notebook and send the page to the supervisor. Residents who hold the same job follow the same rules. The first playable post is Keats Way in front of Keatsway Public School, and one data row per guard adds every published post in Waterloo and Kitchener.

## References

No footage was timed for this spec. Every motion timing is chosen or taken from a dependency's spec. Check 4 compares the paddle timing with counted footage.

* [City of Waterloo, Find a crossing guard](https://www.waterloo.ca/roads-and-cycling/road-safety/find-a-crossing-guard/), read December 2026. Take the 29 posts and the hours, which 28 of them have. The Keatsway Public School post works 8:50 to 9:20 and 3:40 to 4:05.
* [Kitchener Traffic Crossing Guards layer](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Crossing_Guards/FeatureServer/0), edited 14 December 2026. It has 292 points, of which 282 are active. Take where each guard stands and works in the road, the hours and the facing.
* [Ontario Traffic Council, School Crossing Guard Guide](https://otc.org/wp-content/uploads/2023/07/School-Crossing-Guard-Guide-2023.pdf), 2023. Take the working procedure, the safe gap formula, the paddle and vest rules from Regulation 615, and the details to record about drivers who disobey (section 14.6.1).
* [Highway Traffic Act, section 176](https://www.ontariohighwaytrafficact.com/part-rules-the-road/school-crossings-section-176-t39.html), text read December 2026, and the [official statute](https://www.ontario.ca/laws/statute/90h08). Take the legal rules: the guard shows the sign upright before entering and until everyone, including the guard, has cleared. Drivers stay stopped until then. Nobody else may show the sign, and a guard may not show it for any other purpose.
* [OpenStreetMap node 8023536130](https://www.openstreetmap.org/node/8023536130), read December 2026. It is the Keats Way crossing, with paired lines and a refuge island. Keats Way is tagged with a 40 km/h limit, two lanes and bicycle lanes.
* [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer), image dated 2 June 2025 at 0.5 m resolution. Take the measured widths, paired white lines, concrete refuge, painted tapers and curb ramps.
* [CTV News Kitchener](https://www.ctvnews.ca/kitchener/article/police-remind-drivers-to-stop-for-crossing-guards-after-waterloo-incident/), 26 September 2025. A motorist was caught on camera in Waterloo, so refusal happens here and a record of it matters.
* [Ford Authority](https://fordauthority.com/2025/04/ford-maverick-driver-powers-through-school-crossing-video/), 6 April 2025, search extract only. Take the driver who goes straight through a guarded crossing.
* [Crossing Guard Joe](https://store.steampowered.com/app/1701950/Crossing_Guard_Joe/), September Games, 4 March 2022, store page only. Take its pair of actions, a stop sign in one hand and an arm signal with the other. Reject its combos and speed scores.

Grand Theft Auto V is the reference for how traffic reacts, through [traffic-driver-ai](traffic-driver-ai.md).

## Player experience

At 07:58 the player stands on the sidewalk opposite the school with the vest on and the paddle lowered beside the leg. Children arrive in ones and twos, gather one step behind the curb and look up at the guard. Cars pass at about 36 km/h.

The player looks for a space in the traffic and left clicks. The paddle comes up, its faces turn along the road, and the nearest driver begins to slow. The player walks to the middle, both lanes come to rest, and the player looks at the children and presses E. The free arm swings out, the guard calls, and they walk across two abreast. When the last one is on the far curb, the player walks back and left clicks to lower the paddle. The cars leave half a second later.

Now and then a car does not slow. The children have not been sent yet, so they stay on the curb. If the player looks at the car, the guard murmurs the plate and a caption shows it. Off the road, the player takes out the notebook, finds the car and marks what it did. After the block the page goes by phone to the supervisor, who says some days later that a warning letter went out.

A good version feels like holding back something heavy with a small sign. Drivers respond to what they can see, at the distance their speed needs.

A bad version stops every car at the instant of the click, freezes the player in an animation, sends children automatically, marks refusers with an icon, counts a score on the screen, lets a car pass through a person, or stages a near miss every shift.

The player judges their work from smooth or hard braking, horns when a wait has no purpose, and children who walk, hesitate or cross alone. The supervisor says at sign-out which of these happened.

Two presses are not in the reference game: the notebook mark, because the want asks the guard to note drivers, and the second E press, because a real guard can hold back a group already called.

## Behaviour and numbers

### The Keats Way post

The crossing line starts at the north-west curb point A = (−369.55, 1053.68) and runs south-east toward the school in direction d = (0.7088, 0.7054). Distance along it is called `s`, in metres. The road runs in direction o = (−0.7054, 0.7088) toward the south-west. Positions are metres east and south of the map origin.

The present road data disagrees with the aerial photo. `public/assets/campus.json` already holds the refuge as concrete path 4033 (s 5.53 to 8.60) between painted footways 2696 and 4032, but the uncorrected north-east-bound lane runs across it at s 5.71. A refuge record therefore does not show that the road is corrected. Use the corrected column only when both lane centres lie outside the refuge and the south-east curb is within 0.5 m of s 14.49. Until then use the present column, where the paint from s 9.28 to 14.49 lies on the south-east verge.

| Measure | Present data, one stage | Corrected data, with refuge |
|---|---|---|
| North-west curb, s | −1.74 m | 0.00 m |
| South-east curb, s | 9.28 m | 14.49 m |
| Walking distance curb to curb | 11.02 m | 14.49 m |
| Refuge used by the guard, s | none | 5.53 to 8.60 m |
| South-west-bound lane centre, s | 1.93 m | read from corrected lane |
| North-east-bound lane centre, s | 5.71 m | read from corrected lane |
| Guard waiting place, 1.0 m behind the curb, s | −2.74 m | −1.00 m |
| Guard centre place, s | 3.82 m | 7.06 m |
| Walk from waiting place to centre | 6.56 m | 8.06 m |
| Time at 1.93 m/s | 3.4 s | 4.2 s |

The present centre place is the midpoint of the two lane centres, (1.93 + 5.71) / 2 = 3.82 m. The corrected one is the middle of the refuge, 7.06 m. This item never moves a curb, line or lane. In world coordinates the present waiting place is (−371.49, 1051.75) and the present centre place is (−366.84, 1056.37).

The near line is 1.5 m from the crossing's centre line on each side (chosen, half of a 3.0 m crossing) unless the crosswalk record gives its own half width. The hold line is 2.0 m before the near line (chosen, to leave a clear step in front of the children) until the crosswalk record publishes an approach hold.

### Duty times and groups

The two blocks are 08:00 to 08:30 and 15:00 to 15:30 on school days, as [job-catalogue](job-catalogue.md) defines. One game second is one real second.

The want fixes 08:15 and 15:15, so the Keats Way row uses those hours and records the city's later ones as `publishedHours`. Every other post uses its published hours. Until `school-enrolment-k12` supplies bells, this row uses entry at 08:25 and dismissal at 15:10 (chosen, so both peaks fall inside a sensible walk to or from the door).

| Morning, toward the school | People | Afternoon, away from the school | People |
|---|---|---|---|
| 08:03 | 1 child, 1 parent | 15:02 | 1 adult walking to the school |
| 08:07 | 2 children | 15:12 | 3 children |
| 08:11 | 3 children | 15:15 | 6 children |
| 08:15 | 5 children, 1 adult | 15:17 | 4 children |
| 08:17 | 2 children | 15:20 | 2 children |
| 08:20 | 2 children | 15:24 | 1 child |
| 08:24 | 1 child | 15:28 | 1 child |
| 08:27 | 1 late child, running | | |

All of these are chosen to build to the two required peaks. The same 17 children appear both ways, with 2 adults in the morning and 1 in the afternoon. Times are when the first member reaches the curb. When residents have real school trips, `school-enrolment-k12` supplies arrivals and this table becomes the fallback.

People wait 1.0 to 2.5 m behind the curb and at least 0.6 m apart (chosen). Each row closes up to the 1.0 m mark before its turn, so a crossing covers that 1.0 m and then the road. Children walk across at 1.0 m/s, the guide's walking speed. The late child runs at 2.9 m/s, the running speed in [fight-or-flight-response](fight-or-flight-response.md). Groups cross two abreast with rows 2.0 s apart, the guide's allowance.

### Raising and lowering the paddle

Left click, or the item button on touch, raises the paddle if it is down and lowers it if it is up. It is a toggle because one crossing keeps the sign up for about 30 s (chosen). Today `src/main.ts` offers `fists/swing` on the same button at priority 0, so the paddle's own `primary` offer uses priority 200 (chosen). Otherwise the guard would punch.

| Time after the press | Raise | Lower |
|---|---|---|
| 0 s | `begin`; the arm starts | `begin`; the arm starts |
| 0.10 s | the sign leaves the leg | display ends; `lowered` fires |
| 0.35 s | display begins; `raised` fires | `finish`; the arm is at rest |
| 0.45 s | `finish`; the sign is at full height | |

These times are chosen. Display begins when the sign's centre passes 1.45 m, a standing adult's shoulder height, because the guide requires it. The centre is 2.02 m above the ground at full height.

* Pressing starts the action. Holding and releasing do nothing.
* A press during a motion is ignored and is not stored. The button must be released before the next press.
* Being struck, falling, or entering a vehicle cancels the motion. The display ends at once and `cancel` fires.
* Movement, sprint and camera stay live. Sprinting with the paddle up keeps it up.
* The wrist turns the sign over 0.20 s so that its faces look along the nearest road axis. It turns at most 90° from the body.
* The sign moves as a swept solid. If it meets a wall, pole, vehicle or person, it stops 0.02 m short, `miss` fires, and it returns to the leg over 0.35 s. The other body receives no impulse or damage, and a person leans away.

The display state is final, and others can observe it, from 0.35 s on a raise and 0.10 s on a lower.

### How drivers respond

Each approaching driver looks for the sign through [perception](../../src/things/perception/) using `probe` with the driver's eye pose, the sign centre and the driver's sight range. That range is 60 − 30 × twilight metres within 55° each side, from traffic-driver-ai. Today `probe` stops at 40 m, or about 33 m through a windscreen by day. If traffic-driver-ai Milestone 2 has not yet added its optional `range` to the observer pose, Milestone 1 of this item adds the same option, for drivers only. The sign is 3.5 m past the hold line and the eye is about 2 m behind the bumper (chosen), so the first visible instant comes with at most 60 − 5.5 = 54.5 m to the hold line.

Only solids in the physics grids that perception reads, such as walls and vehicles, hide the sign. Leaves, hedges and snowbanks hide nothing until their items register solids there. People and clear glass hide nothing.

After the first visible instant the driver takes 0.7 s to react if already tracking the guard and 1.25 s otherwise. A tracked guard is one the driver has seen for at least 1.0 s (chosen). The driver then brakes at their own comfortable rate and rests with the front bumper 0.59 to 1.04 m before the hold line, as traffic-driver-ai defines. A following driver stops behind them by ordinary traffic rules.

The distance a middle driver needs is

D(v) = 1.25 v + v² / (2b), with b the comfortable braking of traffic-driver-ai in m/s²: 3.05 for a middle driver on a dry or wet road, 1.5435 on snow and 0.6615 on ice.

Weather does not affect cars today, so snow and ice exist only through `surface` until traffic-driver-ai supplies them.

| Speed | Dry or wet, b = 3.05 | Snow, b = 1.5435 | Ice, b = 0.6615 |
|---|---|---|---|
| 0 m/s | 0 m | 0 m | 0 m |
| 8.33 m/s (30 km/h) | 21.8 m | 32.9 m | 62.9 m |
| 10 m/s (36 km/h) | 28.9 m | 44.9 m | 88.1 m |
| 11.11 m/s (40 km/h) | 34.1 m | 53.9 m | 107.2 m |
| 13.89 m/s (50 km/h) | 49.0 m | 79.9 m | 163.2 m |

Let `d` be the distance from the front bumper to the hold line at the driver's first visible instant.

* If d ≥ D(v), the driver could stop. Equality counts as could stop.
* If d < D(v), the driver was caught out. This is never a refusal. The driver continues if nobody is on the roadway or moving toward it within 1.5 m of the curb. Otherwise the driver brakes at the rate that stops the car at the hold line, up to 8 m/s² or the surface limit. `src/traffic.ts` clamps braking at 5.12 m/s² today, and the 8 m/s² limit arrives with traffic-driver-ai Milestone 3. Until then 5.12 applies and the car may stop past the hold line.

On ice, any speed above 7.70 m/s needs more than the 54.5 m available, so such a driver is always caught out. On snow the same limit is 11.2 m/s. The guard must then wait for a real gap.

Drivers stay stopped until the display has ended and the whole roadway, including both halves of a divided road, is clear of the group and the guard, plus 0.5 s.

### Who refuses

The chance that a driver who could stop refuses is

P = 0.005 + 0.25 × t² × (1 − c)

where t is temper and c is caution, each from 0 to 1. It runs from 0.005 to 0.255. A middle driver gives 0.005 + 0.25 × 0.25 × 0.5 = 0.036. The mean over evenly spread traits is 0.005 + 0.25 × 1/3 × 1/2 = 0.047. The formula is chosen because no survey of refusal rates was found. At 16 stopping encounters in a block (chosen), 0.75 refusals are expected, and 0.953¹⁶ = 46% of blocks have none.

There is one draw for each driver, date and post, taken from `random(seed('job-crossing-guard|' + driver + '|' + date + '|' + post))()`, with `seed` from resident-model and `random` from `src/geo.ts`. Raising the paddle again cannot change it. Today's `Driver` has no traits or lasting identity, and `src/city-state.ts` drops driver records on load. Until traffic-driver-ai supplies persistent drivers, traits are seeded from the current driver ID, and only drivers made by `guardQA.driver` with a fixed ID return after a reload. A refuser follows one of three patterns.

1. If patience is below 0.4, the driver stops, then leaves 2.0 s after the last person has left the driver's own half, while the paddle is still up. This is "left before clear".
2. Otherwise, if temper is at least 0.5, the driver keeps their speed. This is "drove through".
3. Otherwise the driver slows and rolls past at 3.0 m/s. This is "rolled through".

The 2.0 s and 3.0 m/s are chosen so a guard can tell the patterns apart.

A refuser will not endanger a child. The driver stops like any other driver if a child is on the driver's half, or if any child's predicted position over the next 2.0 s comes within 2.0 m of the vehicle's path. The driver also stops unless at least 0.5 m remains between the vehicle's side and the guard or any adult. Today's four car bodies are 1.76 to 1.93 m wide. At the present centre place, with a 0.30 m body radius, the room is 1.89 − 0.88 − 0.30 = 0.71 m down to 1.89 − 0.965 − 0.30 = 0.625 m, so a car on its lane centre may pass. The guard, 1.89 m to the side, is also outside the 1.52 m band in which `src/traffic.ts` stops cars for people. All three limits are chosen.

Collision avoidance and the rule for people in the road always win over this refusal rule when they ask for more braking.

A refusal is recorded when d ≥ D(v) and the front bumper crosses the near line while the sign is displayed or anyone from the group, or the guard, is still on the roadway. An emergency vehicle with lights on is never recorded.

### Waits without purpose

A wait is lawful while a child or accompanied group is within 3.0 m of the curb at the crossing or anyone being crossed, or the guard, is on the roadway. If neither has been true for 10 s with the paddle up, the wait stops being lawful. The impatience and horn rules of traffic-driver-ai then apply. The 10 s is chosen to forgive a look back for late arrivals. Standing in the road for more than 30 s with nobody to cross (chosen, longer than any normal clearing) also ends the lawful wait.

### Sending the children

The player looks at the waiting group from at most 12 m away (chosen, longer than the present 6.56 m walk) and presses E. The prompt says "Wave across". The view needs a clear line to one member. This `interact` offer and "Hold back" use priority 200 (chosen), above the priority 100 talk offer on residents within 2.95 m.

* At 0 s the free arm begins to move and `begin` fires.
* At 0.30 s the arm is out at shoulder height, the call sounds and `signal` fires. This moment is final (chosen, the same free-hand reach as [work-task-kit](work-task-kit.md)).
* At 0.60 s the arm has returned to rest and `finish` fires.
* Each row's first child starts 0.5 to 1.0 s after `signal`, from a seeded draw. Later rows follow at 2.0 s intervals.

Releasing E does nothing. A cancel before 0.30 s sends no signal. No press is stored.

If the paddle is down, the children stay and one says that the sign is down. Children under 7 years go as soon as they are signalled. Children 9 or older stop at the curb if a vehicle would reach the crossing in under 4.0 s and is not braking. For ages 7 and 8 a seeded draw chooses between these with equal chance. All of this is chosen.

While a group is crossing or about to start, the prompt on that group says "Hold back". It uses the same three times. Anyone still on the curb stays. Anyone on the road in the first half of the crossing returns at 1.2 m/s, and anyone past it finishes at walking speed. Late arrivals who reach the curb while the paddle is up wait for a new wave.

A lane is ready when its next vehicle is stopped at or before the hold line, or when that vehicle's front is at least D(v) away. The game records whether both lanes were ready at `signal`.

For the 08:15 group of six, there are three rows. On present data the last person is clear at most 1.0 (delay) + 2 × 2.0 (rows) + 1.0 (to the curb) + 11.02 = 17.0 s after `signal`. On corrected data it is 1.0 + 4.0 + 1.0 + 14.49 = 20.5 s. For one child the figures are 13.0 s and 16.5 s. The late runner needs 12.02 / 2.9 = 4.1 s or 15.49 / 2.9 = 5.3 s after starting.

If a group has waited 60 s without being signalled (chosen), it uses `street-crossing-behaviour` to find its own gap. Until that item exists, the group crosses when both lanes have had no vehicle within 60 m for 1.0 s, and turns back to the sidewalk if none comes within a further 120 s.

### Reading a plate

The guard reads a plate while it is within 20 m, its face is turned at most 60° from the line of sight, the view to it is clear, and it is within 10° of the crosshair. In the dark it must also be lit by a lamp. Each character takes 0.15 s, so seven take 1.05 s. Front and rear plates both count, and progress on the same vehicle carries over. These are chosen so a guard who looks at the car usually succeeds. This rule is for guards only. Perception's own `plate` rule reaches 5 m by day and stays unchanged for everyone else. Cars have no plate geometry today, so the reading point is the middle of the bumper, 0.5 m above the road (chosen), until plate models exist.

| Quantity | Present data | Corrected data, lane 3.44 m away |
|---|---|---|
| Sideways distance to the plate | 1.89 m | 3.44 m |
| Readable length | 19.91 − 1.09 = 18.82 m | 19.70 − 1.99 = 17.71 m |
| Time at 10 m/s | 1.88 s | 1.77 s |
| Time at 13.89 m/s | 1.35 s | 1.28 s |
| Fastest full reading | 17.9 m/s | 16.9 m/s |

The 3.44 m value is an example until the corrected lane exists. Each character is murmured and captioned as it is read. Unread characters, or ones that another item covers with snow, show as a dash in the caption and stay blank in the notebook.

### The notebook

The notebook is a held item chosen through [held-item-use](held-item-use.md). Taking it out needs the paddle lowered. The guard tucks the paddle under the left arm, holds the notebook in the left hand and the pen in the right. Inventory has no underarm slot, so the paddle's definition names a new `socket`, `underarm-left`, and this item registers its grip profile. If the player asks for it while standing on a roadway, the guard says they should get off the road first and nothing changes.

The open page lists the last five vehicles that crossed the near line or stopped at the hold line since the block began, newest first. Each line has the time, colour, body type, direction and the characters that were read. The page never says who refused.

The player looks at a line and left clicks to mark it, then looks at one of three words on the lower edge and clicks: "drove through", "rolled through" or "left before clear". Each mark uses the work-task-kit inspect sequence. The reach takes 0.300 s, the mark shows 2/30 s after contact, and the hand withdraws in 0.100 s. A second mark on the same line crosses it out and leaves a correction line. A miss outside any line makes no mark. Movement stays live. Stepping onto a roadway puts the notebook away over 0.35 s and keeps every finished mark. An unfinished mark is dropped.

### Reports and what follows

The supervisor is a voice on the phone, because `talk` in `src/crowd.ts` works only on a selected resident and no supervisor exists. Sign-out sends all marked lines, and the supervisor's words arrive as a captioned line and a `city.notify` note. The report then goes to `traffic-enforcement`. Until that exists, this item resolves it.

A report finds a vehicle if all seven characters match, or if at least five match and only one registered vehicle in the region fits them with the noted colour and body type. A matched driver receives a warning letter 3 days later (chosen, a short office delay) and refuses at 0.25 times the earlier chance for 90 days. The largest chance falls from 0.255 to 0.064. A partial plate that finds no single vehicle is filed without a letter. "Registered" means the plates this item has issued until `vehicle-registry-and-plates` exists, and only a driver with a lasting ID can receive a letter.

If the marked vehicle did not refuse, which includes caught-out drivers, its driver complains about the letter, and the supervisor tells the player at the next sign-in.

A player who drives past a resident guard is judged by the same distance rule, read by the same plate rule and reported in the same way. `rules-of-the-road` holds the charge: section 176(3), $300 or $600 in the doubled case, and 4 points. Only `traffic-enforcement` or `police-response` may issue it.

### Grades and pay

Each group that reaches the curb is one task. Each refusal the guard could have read in full is one task.

| Grade | Group | Refusal |
|---|---|---|
| 100 | The sign was displayed before the guard or group entered, both lanes were ready at the signal, and the sign stayed up until everyone, including the guard, was clear. | The right line and the right conduct were handed in. |
| 50 | One mistake was repaired: children were held back before anyone stepped off, or a sign lowered early was raised again within 2.0 s. | A wrong mark was corrected before sign-out. |
| 0 | A signal into a lane that was not ready made a vehicle brake at more than 4 m/s², the sign was down for more than 2.0 s with a child on the road, or the group crossed alone after 60 s. | Nothing or the wrong vehicle was handed in. |

If several rows fit, the lowest grade counts. A refusal is a task only if the plate was readable for at least 1.05 s from where the guard stood, with the crosshair condition ignored. If a fire engine, a train hold or a collision caused by others stops a group, its task is cancelled and left out of the mean. Marking a vehicle that did not refuse adds a separate task graded 0. These grades go to [work-shifts-and-pay](work-shifts-and-pay.md) through `result`.

The wage is 2,130 cents an hour, the bottom of the city's posted range of $21.30 to $22.70 (read from a search extract of the posting, December 2026). A fully attended block accrues 2,130 × 1,800 / 3,600 = 1,065 cents and a day accrues 2,130 cents. Work-shifts-and-pay pays it out on its biweekly payday. The posting also promises two paid hours a day, which this item passes to it as contract data.

### Equipment and signing in

Hiring lends the player one vest and one paddle until the job ends. Both are inventory units with registered grip profiles. To start a block the player must be within 15 m of the waiting place with both items and press E on the curb ramp, whose prompt says "Start shift". The 15 m is chosen to cover both curbs. The map has no pole within 40 m of the crossing. The vest goes on over 1.2 s while the player can still walk (chosen). It stays on until sign-out.

A guard without the kit can go home for it. Under work-shifts-and-pay 60 s counts as late, and at 900 s a relief guard covers the post.

Between groups the player may choose "Wait for the next group" at the curb ramp. `Work until` in `src/shifts.ts` belongs to the Aunty's Kitchen till, so this choice calls the game clock's `skip({owner,id,untilMs,reason})` for 20 s before the next group. The skipped minutes count as attended. The choice is unavailable while the paddle is up or anyone is crossing, and a refused skip changes nothing.

## States and edge cases

* `off` becomes `ready` when a guard signs in.
* `ready` becomes `displayed` at `raised`.
* `displayed` becomes `holding` when both lanes are ready.
* `displayed` or `holding` becomes `signalled` at `signal`, then `crossing` when the first foot is on the road.
* `crossing` becomes `clearing` when the last person is on the far curb.
* `clearing` becomes `ready` when the paddle is lowered and the guard is off the road.
* A lower in any earlier state fires `lowered` at once and leaves the group's state unchanged. Drivers then see people in the road and wait by their ordinary rule.

**Normal event sequence.** `raised`, `lane-stopped` for each lane, `holding`, `signal`, `entered`, `cleared`, `lowered`, `result`.

**Refusal sequence.** `raised`, `seen` for that driver, `refused`, then `plate` with the characters read. `noted` follows only if the player marks it, and `reported` follows at sign-out.

**Hold back.** `signal`, `held`, then either `returned` or `cleared` for each person.

**Emergency vehicle.** Traffic has none today, so this rule waits for a vehicle that carries the flag. When one with lights on is within 100 m (chosen, ten seconds at 10 m/s), waiting children will not start, and children on the road finish to the nearer curb. A child or parent warns the guard aloud.

**Train hold.** An active train hold from [crosswalks](crosswalks.md) wins over the paddle. Children will not start.

**The guard leaves or is hurt.** Leaving the 15 m area closes the paid interval, as work-shifts-and-pay says. If the guard falls, the display ends, drivers obey the people-in-road rule, and the waiting group stays on the curb. A relief guard arrives after 900 s, or the block ends.

**Vehicle contact with the guard.** The normal collision owner decides injury and slows or stops the vehicle. This item adds no damage, and only the distance rule makes the driver a refuser.

**Contact with children.** This item adds no way to hurt a child, and `children-and-toddlers` owns contact. A player who walks into a child stops against them, and the child steps back.

**Using the sign off duty.** Drivers cannot know that the shift is over, so they still stop. The law does not allow it, so the event carries `lawful: false`, no task or pay is produced, and horns begin after 10 s. `rules-of-the-road` and `police-response` own any further response.

**Second guard at a post.** Each guard owns one direction or one half, as the data row states. The road counts as displayed for an approach when any paddle facing it is up. It clears only when both guards and the group are clear.

**Snow, rain and dark.** The surface changes D(v) and the sight range changes with twilight. Group times do not change. If the school is closed by a snow day, holiday or weekend, no block or group exists. A closure announced during a block cancels groups that have not arrived and excuses the rest of the block, and only attended time accrues pay. The events calendar holds no school days, so until `school-enrolment-k12` exists a school day is a Monday to Friday that is not a statutory holiday, 21 December to 1 January or July to August (chosen), and a test can force a day open or closed.

**Daylight saving.** Blocks use local wall time, so a block is always 30 minutes.

**Loading a save.** Saved between groups, the block resumes in `ready` with the paddle down. Saved with people on the road, they load on the nearer curb, the paddle is down and the group must be signalled again. Its task keeps the lowest grade reached before the save. The notebook, sent reports, letter dates and reduced refusal chances persist. Driver draws are recomputed from the seed and give the same answers for drivers whose IDs persist.

**Failure while starting.** The feature loader stops every feature and the map when any `setup` throws. This item's `setup` therefore registers its services, then loads assets and catches every load error itself. If the crosswalk record, paddle model or group provider fails to load, the post stays `off`, sign-in says the post is closed today, and the absence is excused without pay. Partial driver holds are released through their owner name. Every start has a number, and a late load from an older number is dropped. Each hold's own `before` call ends it 5 s after its last renewal, so a crash in this item cannot stop traffic for longer.

**Streaming.** When the player is more than 150 m away, resident guards run as schedule records. Groups are counted as crossed and no driver draw is taken. On return, a block in progress starts from the current table row in `ready`.

**Doors, floors and walls.** The wave, the plate reading and the drivers' sight all need a clear line. The post works only from the road level. Glass lets sight through but blocks reach.

## Interfaces

### What this item provides

* `CrossingGuard.post(id)` returns the state, guard, geometry row, hours, display and people on the road.
* `CrossingGuard.posts(bounds)` lists posts and today's blocks.
* `CrossingGuard.display(post)` returns whether the sign is displayed, its centre, facing, revision and `lawful`.
* `CrossingGuard.on(name, fn)` publishes the events named under States and edge cases. Each carries the post, tick, actor and driver where they apply, and each is sent once. An unknown name or post ID throws. Listeners run after the step from a queue, and one that throws is logged and removed.
* `CrossingGuard.report(id)` returns the marked lines with their characters, conduct, time and direction.
* Saved state is `waterloo.thing.1.job-crossing-guard` through the [save service](../../src/things/save-state/), with version, open block, group results, notebook, reports, letters and reduced chances. Reports older than 90 days are removed.
* `rules-of-the-road` receives display, duty and clearance facts. `school-zone-signs-and-beacons` may replace the paddle model by registering one with the same grip and sign centre. `school-enrolment-k12` can replace the group table through `CrossingGuard.registerGroups(post, provider)`.

No wishlist item depends on this one.

### What this item uses

Work-task-kit, work-shifts-and-pay, job-catalogue, crosswalks, traffic-driver-ai and held-item-use have specs but no code today. Each fallback below ships inside this item and is deleted when the real service arrives.

* [work-task-kit](work-task-kit.md): `register`, `open`, `observe`, `attempt`, `interrupt`, `resume` and the inspect sequence. A `registerSpecialist` provider handles groups. If it is not built, this item times the raise, wave and mark itself from the tables above and grades its own tasks.
* [work-shifts-and-pay](work-shifts-and-pay.md): `report`, `current`, `leave`, `resume`, `assign`, `result` and `subscribe`. If it is not built, `block` supplies one hired guard, the two blocks and a printed result, and no money is paid.
* [job-catalogue](job-catalogue.md): the guard role, its two blocks and the off-duty gap. If it is not built, the post row supplies the same hours.
* [crosswalks](crosswalks.md): `crosswalksIn`, `crosswalkAt`, `walkBands`, `crosswalkOccupancy` and `requestCrossing`. It promises this item school stages, approach holds, stopped and passing actor IDs and a scoped control request. If it is not built, use the present-data column of the Keats Way table.
* [traffic-driver-ai](traffic-driver-ai.md): `Drivers.near`, `get`, `on`, `request` with `hold` and `release`, and `registerBehaviour` for refusers. That spec does not list this item for `registerBehaviour`, so if it refuses, a refuser is a driver who gets no hold. Every request names owner `job-crossing-guard`, is renewed each second and expires after 5 s. If it is not built, an adapter uses the per-driver `guidance` map in `src/traffic.ts`, whose `before(time)` limits speed so the car stops at a point. It must not replace the single `pedestrianLimit`, which navigation already uses. Today's `yieldWalk` counts residents only while they have a `route` or `mode`, so the adapter also stops cars for every group member on the road. Horns have no sound today, so the adapter reports `horn` in `trace()` 2.5 + 6 × patience s after a wait stops being lawful.
* `children-and-toddlers` has no spec yet. This item needs from it a child body with an age and height, walk and run at a given speed, a wait pose, a look target, a stop within 0.4 s and a hand-holding pair with an adult. Every body in `src/crowd.ts` is an adult today. Until that item is built, this item scales an adult body to 1.15 m, 1.30 m or 1.45 m in tests and trials. The finished job may not ship with that fallback visible.
* `Grips`, inventory-and-ownership, interaction-arbitration, player-activity-state, perception, subtitles-and-captions, game-clock, events-calendar and resident-model exist and are used as their code stands. The item registers itself as an activity owner, and the notebook as an inventory unit too. The paddle's tool name is `stop-paddle`, because `paddle` in `src/gestures.ts` is the table-tennis paddle. Without `HeldUse`, the paddle and notebook make their own `primary` offers at priority 200, and "Take out notebook" and "Put away notebook" are `interact` self offers at priority 90 (chosen).
* `vehicle-registry-and-plates` and `ontario-licence-plates` supply plates. Until then a seven-character plate comes from the vehicle's seed and appears as text only in the caption and the notebook.

### Which rule decides

The order is collision avoidance first, a train or emergency hold second, the people-in-road rule third, this item's refusal rule fourth and the paddle's hold last. The paddle also overrides the priority of an uncontrolled crossing. At a signal, drivers obey both the signal and the paddle, so the stricter one wins.

### Existing code

There is no guard, stop paddle or vest in the game today, so nothing is deleted or moved. Traffic without a paddle, the counter jobs, the bus duty and `Work until` keep their behaviour. New code, Blender sources and exports go in `src/things/`, `tools/things/` and `public/assets/things/`, each under `job-crossing-guard/`.

### Test controls

`walk.guardQA` appears only with `?qa`. The number in brackets is the milestone that delivers each control.

* `site(post)` clears other traffic and residents from the site, places a guard at the waiting place and freezes the group table (1).
* `driver(options)` spawns one car in a named lane at a given bumper distance from the hold line, with speed, traits, plate and a forced obey or refusal pattern (1). It uses `walk.driversQA.spawn` when that exists.
* `paddle(up)`, `move(s)` and `aim(target)` send real inputs or a path at 1.93 m/s (1).
* `trace()` returns every event with its tick, the driver distances and speeds, and the geometry column in use (1).
* `rig(name)` places the paddle, vest or notebook beside the reference bench (1).
* `group(options)` places people with ages, start delays and direction (2).
* `surface(name)` forces dry, wet, snow or ice braking (3).
* `occlude(line)` places a solid van on a named sight line, and `pole(distance)` places a solid pole beside the paddle (1).
* `page(lines)` fills the notebook, `deliver()` hands it in and `days(n)` moves this item's report dates on (4).
* `block(date, start, options)` runs a block with the table and a seeded traffic list, `fail(part)` makes one load fail or finish late in memory, and `bench()` fills the worst case (5).

`site`, `driver`, `group` and `block` are written to this item's save while `?qa` is on, so their actors and fixed IDs return after a reload.

## Coverage

One row in `src/things/job-crossing-guard/posts.ts` describes one guard at one post: ID, city, position, facing, half of the road, crosswalk ID, school, hours, source and source date.

* Waterloo publishes 29 posts. Union at Moore has no hours, so 28 posts are staffed, each with one guard.
* Kitchener has 282 active points. Grouping points within 40 m of each other gives 82 posts, with 111 guard positions and 171 road positions. By post, 57 have one guard, 22 have two, 2 have three and 1 has four. The road positions give each guard's centre place. At 22 posts the hours differ between points, so hours belong to the guard row.
* The total is 28 + 82 = 110 staffed posts and 28 + 111 = 139 guards.

Of the 28 Waterloo posts, 12 are on duty at 08:15 and 5 at 15:15. Of the 82 Kitchener posts, 18 are on duty at 08:15 and 37 at 15:15. The rest work their published times. Posts at secondary schools keep their guards, but the player's job is offered only at elementary schools, as the want asks.

Today's playable world has a radius of 1,300 m, and the Keats Way crossing is about 1,083 m from its centre. It is the only published post found inside. Rows outside the built map are stored as inactive and turn on when their crosswalk ID resolves. The build tool lists any row with no crossing within 40 m and never places it by guesswork.

Every guard has the same paddle and the same vest, in regular for 70% of guards and large for 30% (chosen). Resident guards are chosen from adults without a conflicting shift. There is one player post at a time.

## Art direction

From a car the silhouette should read as an upright person with a red eight-sided sign above the head and an orange torso.

**Paddle.** The octagon is 450 mm across its flat sides on a 350 mm handle, for 800 mm in total (chosen, above the 300 mm legal minimum so it reads in game). The plate is 6 mm thick with a rounded edge. STOP is white, 150 mm high, above the 125 mm legal minimum. The smallest STOP in sign-face-generator is `ra-1-600`, whose 200 mm word is 501.2 mm wide and whose back is blank. This item adds a new 450 mm two-sided entry with the word scaled to 501.2 × 150 / 200 = 376 mm, which leaves 37 mm on each side. A 10 mm white border sits 8 mm from the edge and leaves 19 mm beside the word. Do not use `tc-22-en-450-450`, which is the road worker's stop and slow paddle. Both faces are the same.

Use the sheeting colours of `ra-1-600`, white `#fffdf3` and red `#b31c19`. Its red and white return headlight light. The handle is pale varnished wood, darker where the hand holds it. The edge has a few chips and the lower face has light road dust.

**Vest.** Fluorescent orange cloth, #FF5A1F (chosen as a screen match for fluorescent orange), with silver bands 50 mm wide and yellow edges. GUARD is printed on the back in a 330 × 105 mm black block. The cloth folds at the waist, is slightly faded on the shoulders and clears a winter coat by 20 mm.

**Notebook.** A 90 × 140 mm coil notebook with a dark cover, cream ruled paper and a black pen. Five 16 mm lines, a 20 mm heading and 20 mm for the conduct words use 120 mm and leave 20 mm for margins.

**Sound.** The paddle makes a light cloth and wood sound. The guard has six short original calls for sending, four for holding back and a murmured voice for each letter and digit. All are captioned.

| Object | Near triangles | Far triangles | Draw calls | Texture |
|---|---|---|---|---|
| Paddle | 600 | 120 beyond 25 m | 1 | 1024 × 512, 0.67 MB |
| Vest | 1,800 | 500 beyond 25 m | 1 | 1024 × 1024, 1.33 MB |
| Notebook and pen | 500 | hidden when stowed | 2 | 512 × 512, 0.33 MB |

Textures are KTX2, transcoded to BC7 or ASTC 4×4 at 8 bits a pixel, and the sizes include mip levels. These budgets are chosen and nothing has been measured. At 25 m the paddle is 18.3 pixels wide on a 1080-pixel-high picture with the harness's 56° field of view. The worst case is the Kitchener post with four guards. It has 4 × 600 + 4 × 1,800 + 500 = 10,100 triangles, 4 + 4 + 2 = 10 draw calls and 2.33 MB of shared textures. The far model keeps the word STOP and both reflective bands.

Render each object beside the approved Arts Quad bench, `public/assets/campus-bench.glb`, at true scale and under the same light, and compare wear, edges and colour strength.

## Milestones

From Milestone 1 the Keats Way curb ramp lends any player the vest and paddle for an unpaid trial, so each milestone can be reached in ordinary play. Milestone 5 replaces the trial with hiring.

```json
[
  {
    "title": "Raise the paddle and stop traffic at Keats Way",
    "goal": "Finish the paddle and vest, the raise and lower timeline, driver sight with the perception range option, the traffic adapter, the stopping distance rule, holds and releases at the Keatsway crossing."
  },
  {
    "title": "Send, hold back and clear groups of children",
    "goal": "Deliver waiting groups, the wave, hold back, lane readiness, the 08:15 and 15:15 crossings, late runners and groups that cross alone."
  },
  {
    "title": "Drivers who refuse and drivers who were caught out",
    "goal": "Add the seeded refusal draw, its three patterns, the limits that protect children and adults, and wet, snow and ice stopping distances."
  },
  {
    "title": "Read plates, write the notebook and report drivers",
    "goal": "Deliver plate reading, the held notebook, marks and corrections, the supervisor handover, warning letters and wrongly accused drivers."
  },
  {
    "title": "Work full shifts at every published post",
    "goal": "Join hiring, blocks, grades, pay, resident guards, saving and all 139 guard rows in both cities, with performance and reduced detail verified."
  }
]
```

## Acceptance checks

No check below has been run. They were only traced through the code and data.

**Common setup.** Use a capture harness case on Ralph with date 6 October 2026 at 08:15:00 −04:00, sky Clear, dry road, seed 713 and picture size 960 × 540, unless a check says otherwise. Wait for the game, fonts, terrain, pose and `job-crossing-guard/ready`, a capture gate that Milestone 1 registers. Fixtures call `walk.guardQA.site('keatsway')` and the other controls, none of which exists before its milestone. Time zero is the first press. Tolerance is one 1/60 s tick for events and 0.05 m for positions unless stated.

The harness pins the game clock, stops on any page error or failed request, and refuses a second page load. Timers in this item therefore count simulation seconds, and only the block schedule reads the clock. Checks marked **page script** run instead in a normal page opened with `?qa`, where the script calls `walk.clockQA.unpin()` after setting the date and may reload.

The expected numbers use the present-data column. If `trace().geometry` says `refuge`, use the corrected-data column and the second figure where two are given.

* **CURB** is a recording camera at (−373.80, 1049.45), height 5.36 m, yaw −2.3538, pitch 0.10, field of view 56°, which the harness fixes. It looks from behind the guard toward the school.
* **WIDE** is a recording camera at (−375.15, 1076.32), height 15.4 m, yaw −0.5408, pitch 0.490, field of view 56°. It shows both curbs and the south-west-bound approach. The north-east-bound car starts behind this camera, so its approach is read from `trace()`.
* **FACE** is a recording camera at (−375.02, 1055.29), height 5.15 m, yaw −0.7830, pitch 0, 5 m along the road from the waiting place. It looks straight at the sign.
* **PLAYER** is the normal following camera behind the guard.

1. **Milestone 1, player view, paddle.** Record PLAYER, CURB and FACE. Left click at 0 s, hold until 2 s and release, then click at 3 s. `raised` fires at 0.35 s and the arm is still by 0.45 s. The release changes nothing. `lowered` fires at 3.10 s and the arm is still by 3.35 s. Click at 5.00 s and again at 5.20 s: the second click is ignored and the paddle stays up. FACE shows a readable STOP. CURB, which looks across the road, shows the sign edge-on. Repeat while holding W: the times are the same and the guard keeps moving.
2. **Milestone 1, wide view, two lanes stop.** In WIDE, spawn one middle driver in each lane at 10 m/s with the bumper 60 m from its hold line. Raise at 0 s, then walk to the centre place. Each driver first sees the sign with about 54.5 m left, more than D(10) = 12.5 + 100 / 6.1 = 28.9 m. Both stop with the bumper 0.5 to 1.1 m before the hold line, no earlier than 6 s and no later than 14 s, and never brake above 4 m/s². The guard arrives 6.56 / 1.93 = 3.4 s after starting to walk (8.06 / 1.93 = 4.2 s). Walk back and lower. The cars leave no sooner than 0.5 s after both the display has ended and the guard is off the road.
3. **Milestone 1, edge case, hidden and too late.** Use `occlude` to put a van between the sign and a car that is 45 m away. The trace shows no `seen` event until the van is removed. Next, raise with a car's bumper 20 m from the hold line at 10 m/s, with the guard on the curb. 20 is less than 28.9, so the driver is `caught out`, continues at no more than 10 m/s and is not `refused`. Call `pole(0.10)`, because the site has no pole, and press raise: `miss` fires, the sign stops 0.02 m short and nothing is displayed.
4. **Milestone 1, model and footage.** Call `rig('paddle')` and `rig('vest')`. Beside the bench, the octagon measures 450 ± 2 mm, the letters 150 ± 1 mm and the whole paddle 800 ± 2 mm. Then count three raises by working guards in public video, quoting each link, timestamp, frame rate, first arm movement and first full height. If the median differs from 0.45 s by more than 0.15 s, set the raise to it and display begin to 0.35 / 0.45 = 78% of it. If no footage is usable, record that and keep the chosen value.
5. **Milestone 2, player view, the 08:15 group.** Place 5 children and 1 adult at the north-west curb, with every row's start delay forced to 1.0 s, and hold both lanes with stopped cars. From the centre place, look at the group and press E. `signal` fires at 0.30 s. The first row starts at 1.30 s and the third at 5.30 s. The last person is on the far curb 0.30 + 1.0 + 4.0 + 1.0 + 11.02 = 17.3 s after the press (20.8 s), within 0.5 s. PLAYER shows three rows of two, and nobody passes through the guard.
6. **Milestone 2, wide view, the 15:15 group.** Set the time to 15:15 on the same day. Place 6 children at the school curb, walking away from the school, and repeat check 5 in WIDE. The same 17.3 s (20.8 s) applies, because there are again three rows. All 6 reach the north-west curb, both cars stay still until the guard has also cleared, and the trace follows the normal event sequence in order.
7. **Milestone 2, edge case, held back.** Place one child aged 6 with the start delay forced to 1.0 s. Raise the paddle and send the group with E. On the tick `signal` fires, spawn a south-west-bound car at 10 m/s with its bumper 22 m from the hold line. The lane is not ready, because 22 is less than 28.9. Press E again as soon as the first motion finishes, at 0.60 s. `held` fires at 0.90 s, which is before the child's start at 1.30 s. The child never enters the road, and the group is graded 50 once it later crosses correctly.
8. **Milestone 2, edge case, sent too early.** Repeat check 7 with the start delay forced to 0.5 s, `raised` and `signal` on the same tick, and no second press. The driver reacts after 1.25 s, with 22 − 12.5 = 9.5 m left. Stopping at the hold line needs 100 / 19 = 5.3 m/s². Under today's 5.12 m/s² clamp the car stops 100 / 10.24 − 9.5 = 0.27 m past it. The peak lies between 5.0 and 7.0 m/s², the car stops before the near line and touches nobody, and the group is graded 0. With the paddle down, E gives a spoken refusal and no child moves.
9. **Milestone 3, player view, drove through.** Stand at the centre place with the paddle displayed and the group waiting on the curb, unsent. Spawn a north-east-bound car that first sees the sign at 45 m, at 10 m/s, forced to `drove through`. 45 is more than 28.9, so it could stop. Its bumper crosses the near line 47 / 10 = 4.7 s after that first sight, within 0.1 s, and `refused` fires once on that tick. PLAYER shows it pass with at least 0.5 m between its side and the guard's body. No icon marks it.
10. **Milestone 3, wide view, three patterns.** In WIDE run one driver of each pattern. The first keeps 10 m/s. The second crosses the near line at 3.0 ± 0.2 m/s. The third stops, then moves off 2.0 s after the last person leaves its half while the paddle is still up. Then run 10,000 draws with t and c evenly spread. The refusal share is 0.047 ± 0.007. With both traits 0.5 it is 0.036 ± 0.006.
11. **Milestone 3, edge case, a child and the surface.** Repeat check 9 with one child already on the car's half. The forced refuser stops before the near line and no `refused` event fires. Then call `surface` for each condition with a car first seeing the sign at 10 m/s. At 30 m, dry gives `could stop` and snow gives `caught out`, because the limits are 28.9 m and 44.9 m. At 50 m, ice gives `caught out`, because it needs 88.1 m.
12. **Milestone 4, player view, reading and noting.** Repeat check 9 with plate `CKWG 482` and the crosshair following the car. Seven characters appear in the caption in order, 0.15 s apart, and the last is complete 1.05 s after the first begins. The plate is readable for 18.82 / 10 = 1.88 s, so there is time. Return to the curb, lower the paddle, take out the notebook, and mark the car's line and then "drove through". Each mark appears 0.300 + 0.067 = 0.367 s after its press. The page does not say which cars refused.
13. **Milestone 4, wide view, notebook and road.** In WIDE, ask for the notebook at the centre place: nothing opens and the spoken reminder is captioned. On the sidewalk it opens with the paddle under the left arm and nothing cutting through the body. Walk onto the road: the notebook is put away in 0.35 s and finished marks remain when it is reopened.
14. **Milestone 4, edge case, partial and wrong reports.** Page script. Make the drivers and their issued plates with `driver` and fixed IDs, then call `page` with four cases and `deliver`. Seven correct characters find the driver, and so do five with one matching colour and body. Five characters with two possible vehicles find nobody. A complete plate of a caught-out driver sends a letter to the wrong person, gives a task graded 0 and brings a comment at the next sign-in. Call `days(3)`: the first two drivers have letters. A driver with t = 1 and c = 0 now has a chance of 0.25 × 0.255 = 0.064.
15. **Milestone 5, player view, a whole morning.** Page script. Force an open school day on Monday 21 December 2026 with a dry road, and call `block` at 08:00 with 16 seeded drivers and no refusers. Work all 8 groups without mistakes, using "Wait for the next group" between groups. 17 children and 2 adults cross. Eight results of 100 are sent once each, and the block accrues 1,065 cents, printed by the fixture if work-shifts-and-pay is not built. The afternoon block sends 7 results, and the day accrues 2,130 cents. At noon the guard is off duty. Force the school closed, and no block, group or resident guard appears.
16. **Milestone 5, wide view, resident guard and all posts.** Page script. In WIDE a resident guard works 08:14 to 08:19 without player input, and both groups cross with no `caught out` child event. Drive the player's car past the displayed sign from 45 m at 10 m/s without braking: one refusal with the player's plate is reported. The post tool prints 28 Waterloo and 111 Kitchener guard rows, 139 in total, at 110 posts, and lists every unmatched crossing. Every built crossing has its guard within 1.0 m of the published place, or of the curb place for Waterloo rows.
17. **Milestone 5, edge case, save and failure.** Page script. With drivers from `driver` and two children on the road, call `walk.things.flush()` and reload the page. The children stand on the nearer curb, the paddle is down, the notebook is unchanged, and the same drivers draw the same answers. Then call `fail('groups')`, `walk.things.stop()` and `walk.things.restart()`. The map and every other feature still start, the post is closed, no driver hold remains after 5 s, and the absence is excused without pay. Finish the old load late: it changes nothing.
18. **Milestone 5, performance.** At the WIDE pose with live play, not the harness clock, record 60 s of frame times with the four-guard `bench()` scene and again with this item disabled. The median rises by at most 0.3 ms and the 95th percentile by at most 0.6 ms (chosen as small shares of a 16.7 ms frame). No baseline exists for this view, so the builder first records three disabled runs and reports their spread. If the spread exceeds a limit, compare medians of five runs each way. `walk.info()` read directly after a render rises by at most 10 calls and 10,100 triangles, not counting people or extra shadow passes, which are reported separately. The item's textures use at most 2.33 MB.
19. **Milestone 5, reduced detail.** From one frozen pose 25 m from a guard with the paddle raised, on a 1920 × 1080 picture with the harness's 56° field of view, capture the near models and then the far models. Do this from the front, the side and the back, at noon and at 08:00 on 21 December. Within the box around the guard, the mean difference is at most 4 of 255 per colour channel and no more than 1% of pixels differ by more than 24. The word STOP is readable in both or in neither.

## Out of scope

* `school-zone-signs-and-beacons` owns school area signs, flashing beacons and any later paddle standard.
* `school-enrolment-k12` owns bells, enrolment, walking routes and snow days. `elementary-schools` and `school-children-and-teachers` own the school.
* `children-and-toddlers` owns child bodies, movement and contact rules. `parents-and-young-children` owns family behaviour elsewhere.
* `school-drop-off-loops` owns cars that stop to let children out.
* `traffic-enforcement`, `police-response` and `rules-of-the-road` own tickets, arrests and the law.
* `vehicle-registry-and-plates` and `ontario-licence-plates` own plates.
* `road-network-geometry`, `crosswalks` and `curbs-and-gutters` own the correction of Keats Way's lanes, refuge and curbs.
* `street-crossing-behaviour` and `pedestrian-yielding-and-near-misses` own crossings without a guard.
* `job-construction-flagger` owns the stop and slow paddle used at road works.
* `work-shifts-and-pay` owns wages, lateness, dismissal and the two-hour daily minimum.
* Whistles are left out, because no source shows that Waterloo uses them.
