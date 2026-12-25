# Small pranks on neighbours, strangers and roommates

## Summary

The player can ring a doorbell and run before the door opens, light every button in a full elevator, or change a roommate's alarm. Each prank uses the ordinary control, and the game never offers it as a prank. The victim laughs, shrugs, shouts, chases or gets even later, according to personality and cost. A video doorbell records the player's face when its lens sees it. A house hit three nights running has someone behind the door on the fourth. The bell, elevator, alarm, stored footage and long-term grudges stay with their own items.

## References

No footage was timed for this spec, because its computer cannot play video. Check 3 has the builder count reference footage before the feel values are locked.

- [The Sims Wiki, Prank](https://sims.fandom.com/wiki/Prank), undated, read only as a search extract on 23 December 2026. In The Sims 3, victims of Ding-Dong Ditch get a bad mood unless they have a good sense of humour. Take the rule that personality decides.
- [Carl's Sims 3 Guide, Generations pranks](https://www.carls-sims-3-guide.com/generations/pranks.php), undated, read on 23 December 2026. Being caught at teen pranks brings escalating trouble. Take the escalation.
- [Game Developer, Road to the IGF: Untitled Goose Game](https://www.gamedeveloper.com/game-platforms/road-to-the-igf-house-house-s-i-untitled-goose-game-i-), 17 February 2020. Mischief is enjoyable because no one gets hurt. Take harmless stakes, limited sight and a visible reaction.
- [Red Dead Redemption 2 PC manual, Crime](https://media-rockstargames-com.akamaized.net/rockstargames-newsite/img/manuals/en_us/RDR2-PC-MANUAL-EN.pdf#page=26), 2019, already used by [perception](perception.md). It separates being witnessed from being identified. Take that for a runner seen from behind.
- [Global News, Surrey door-knocking prank](https://globalnews.ca/news/10629641/surrey-door-knock-prank-crime), 17 July 2024. The prank is "nicky nicky nine doors" here. Property was damaged and police recommended charges. Take the name and the line between ringing and damage.
- [US patent 3616874A, Nuisance car call detection](https://patents.google.com/patent/US3616874A/en), published 2 November 1971. It cancels car calls after "two or three" stops without a transfer. The [EC controller specification](https://www.vantageelevation.com/wp-content/uploads/2024/08/EC_Specifications.pdf) of 16 February 2005, read only as a search extract, has a lightly loaded car with too many calls cancel them all. Take that light-load method.
- [US Access Board, ADA Standards chapter 4](https://www.access-board.gov/ada/chapter/ch04/), 2010 Standards, read on 23 December 2026. Elevator doors stay fully open at least 3 seconds for a car call. This United States rule stands in for local ones.
- [Ring Battery Doorbell product page](https://ring.com/products/battery-doorbell-plus), read on 23 December 2026. 140° by 140° view, 147 by 53.5 by 34 mm.
- [Engadget, video doorbell detection distance](https://www.engadget.com/2287906/video-doorbell-distance-stop-detecting-motion/), 19 October 2026. It gives about 9 m as Ring's standard maximum motion range and 2.4 to 4.9 m for several others. Take 9 m.
- [Ring, Pre-Roll](https://ring.com/blog/products-innovation/ring-introduces-a-breakthrough-in-battery-powered-video-doorbells-pre-roll), 11 March 2020. The device keeps 4 seconds of video from before the motion.
- [Parks Associates](https://www.parksassociates.com/blogs/press-releases/parks-associates-30-of-internet-households-own-either-a-smart-camera-or-a-smart-video-doorbell), 30 April 2024. 30% of United States internet households own a smart camera or a video doorbell. No Canadian figure was found.

## Player experience

I walk up to a house on Shakespeare Drive and push the bell. It chimes inside. If I wait, somebody comes and says hello. If I sprint, I hear the latch behind me, then a voice. From the road I look back and a man is on his step in his socks, looking left and right at nobody. One neighbour laughs and shakes her head. Another shouts down the street. If I dawdled on the driveway, a hot-headed one comes after me.

A small ring of light around some bells means a camera. It brightens when it sees me. If I ring facing the lens, the owner has my face. In a mask, only my jacket.

After three nights at the same house, the porch light is on, the hall is dark, and a pair of feet breaks the line of light under the door. If I ring anyway, the door flies open and I have a few metres' head start.

In an elevator with seven other people I press every floor. By the third needless one somebody says "Seriously?" The doors open on an empty hall, close, and do it again. One student laughs. The man going to twelve does not. Alone in the car the trick fails, because the panel clears when the doors close.

At home I move my roommate's alarm an hour. In the morning I hear a door bang. She looks at the clock and then at me.

A good version has these qualities.

- The prank follows from ordinary actions, not a prompt, meter, score or banner.
- The delay between bell and door depends on a person walking a real distance, not a fixed timer, and an empty house stays empty.
- The reaction can be seen and heard from where the player ends up, not read in a text box.
- Being caught is a conversation, not a beating or lost control.

## Behaviour and numbers

### One press, one ordinary control

All three pranks start with the press specified in [reach-and-press](reach-and-press.md), which is not built. The fallback under Interfaces gives the same times. E starts the reach. The finger makes contact at Tc, 0.30 s in place and at most 0.60 s with a step. The hand is free 0.26 s later. Holding E gives one ring. Releasing E early does not cancel. Leaving 1.20 m before Tc cancels with no ring. Presses during the reach are discarded. A miss makes no sound or record.

This item never adds a verb, hold or confirmation. An episode begins at contact, time 0 in every timeline below. Its classification is final when the door opens for a doorbell, when the last affected rider has left for an elevator, and at `discovered` for an alarm.

### Ringing and answering

The chime sounds at contact as a perception sound with `R` 48 m, a chosen range, from the hall of each storey. Distance is measured in three dimensions from the hall point to the head. An awake person behind one wall and one door pays 16 + 8 = 24 m plus distance and hears it in a house up to 24 m long. A sleeper behind one closed door pays 32 + 8 = 40 m plus distance, so one within 8 m wakes. Ordinary houses have no interior or people in the game today. There, call the exported `resolve` in `src/things/perception/senses.ts` with a small scene whose `hits` returns the stated wall and door layers. Outdoors the chime plays at the level the closed door leaves.

The person who answers is the one present who heard the bell, is aged 13 or over and has the shortest time to the door. Children under 13 never open it. Residents who are away, out of earshot, in the shower or in an emergency do not answer. If nobody qualifies, nobody comes and only a video doorbell keeps anything.

Milestone 1 creates the answerer's body, tracks it with `perception.track` while it exists, and offers it through the `crowd.guests` hook, because `connections.talk` accepts only people in `crowd.selected`. The body stays until the episode closes.

The time from contact until the leaf is half open, when the resident can first see out, is:

`answer = notice + rise + route ÷ walk + leaf`

|Term|Value|Source|
|---|---|---|
|notice|0.80 s, or 0.35 s for someone waiting behind the door|chosen; a waiting person is already listening|
|rise|0 s standing, 1.50 s seated or busy, 10.0 s woken|chosen; a sleeper has to wake, stand and find a robe|
|route|path length in metres from the person to the inside of the door|from the interior; without one, 4 + 10r m with a seeded draw r in 0 ≤ r < 1|
|walk|1.42 m/s, or 0.90 m/s for a frail person|1.42 is the shipped resident walk; 0.90 is chosen|
|leaf|0.54 s to half open, 0.78 s to fully open|a 0.30 s reach, then half or all of the 0.48 s stroke of [exterior-door-family](exterior-door-family.md)|
|storm door|0 s without one, otherwise 0.78 s more|the same reach and stroke, after the main leaf is open|

For a seated person the shortest fallback route gives 0.80 + 1.50 + 4 ÷ 1.42 + 0.54 = 5.66 s, 7 m gives 7.77 s and 14 m gives 12.70 s. A woken person on a 7 m route takes 16.27 s, and a waiting person 0.35 + 0.54 = 0.89 s. An answer over 45 s is abandoned, a chosen limit.

These examples have no storm door. The player's hand is free at 0.26 s, and `player-controller/drive.ts` takes 0.30 s to reach full speed, which costs 0.15 s. Running at 5.8 m/s the player covers (5.66 − 0.41) × 5.8 = 30.5 m before the fastest ordinary answer, and 2.8 m before a waiting person opens. Walking at 1.93 m/s covers 10.1 m and 0.9 m. So a runner escapes an ordinary house, and a waiting house is a contest.

A second press before the door opens rings again and adds cost, but does not restart the answer. After eight rings in 10 s, a chosen limit, there is no chime until 10 s after the first.

### When a ring becomes a prank

At half open the opener looks out. Let d be the horizontal distance from the centre of the threshold to the player's root.

1. If d ≤ 4.0 m and the player is not moving away faster than 2.5 m/s, it is a visit. The opener greets the player through resident-dialogue and nothing is recorded here. Both limits are chosen: 4 m covers a porch and its steps, and 2.5 m/s lies between walk and run.
2. If the player stayed within 4.0 m for at least 20 s after contact and then left, it is a missed visit and nothing is recorded.
3. Otherwise it is a ditch.

Exactly 4.0 m standing still is a visit and 4.001 m is a ditch. The opener learns only what perception allows. At light Q = 1 motion is visible to 4 + 36Q = 40 m, clothing to 20Q = 20 m and a face to 10Q = 10 m if it is turned within 60° of the opener. Name the result `unseen`, `glimpsed`, `described` or `faced` for nothing, motion, clothing and face. Probe from an eye 0.35 m outside the wall line, because the wall barrier itself would block a point inside it. The opener scans for 3.0 s, turning 50° left and then 50° right, a chosen sweep. The best result is kept.

**Light at night.** The built live scene uses daylight only and ignores every lamp, so after dark Q is 0: motion shows within 4 m, and clothing and faces never. Milestone 1 therefore calls `registerScene` for its own world key `everyday-pranks`. Its scene takes `hits` and weather from `liveScene` and gives a point the larger of the daylight value and output × (1 − distance ÷ radius) for each unblocked lamp. The porch lamp is at the bell-side trim, 2.0 m above the step, with output 1 and radius 10 m, both chosen. Openers, chasers and lenses probe in this world. Probes store no memory.

If another person stands at d ≤ 4.0 m, the opener treats them as the caller. A wrongly accused resident denies it and the incident stays without a culprit.

### What it cost them

Cost C runs from 0 to 100 and is fixed at classification.

|Prank|Cost|
|---|---|
|Doorbell|10, plus 10 if they got up or left an activity, or 50 if they were woken, plus 5 for each extra ring up to 15, plus 15 if they had been waiting|
|Elevator|0.75 × delay in seconds, up to 75, plus 25 if it makes them late for a scheduled event|
|Alarm|20 plus one per minute late, up to 80, or 30 if it was set earlier|
|History|plus 10 for each earlier prank this person noticed in the past 14 days, up to 40|

Clamp the total to 100. All values are chosen.

### Who they are

Tolerance T starts at 50. Add the trait values below from [personality-traits](personality-traits.md), then three points for each point of liking the person has for the player when they know it was the player, limited to 15 either way. Clamp T to between 5 and 95. All values are chosen.

|Trait|Add|Trait|Add|
|---|---|---|---|
|playful, goofy|+25|hot-headed|−30|
|easygoing|+20|grumpy|−25|
|cheerful, patient|+15|serious|−20|
|calm, kind|+10|mean, impatient|−15|
|||suspicious, anxious|−10|

Let m = C − T.

|m|Reaction|What it looks like|
|---|---|---|
|m ≤ −40|laugh|Laughs for 1.6 s, shakes head, says one line at conversation volume, goes in|
|−40 < m ≤ 0|shrug|Looks both ways, sighs or mutters, goes in|
|0 < m ≤ 10|shout|One shouted line with a 32 m range, arm out, stays 4.0 s, goes in|
|m > 10|chase|If the chase conditions below hold; otherwise shout|

An ordinary neighbour who got up scores 20 − 50 = −30 and shrugs, or 60 − 50 = 10 and shouts if woken. A playful one scores 20 − 75 = −55 and laughs. An impatient, hot-headed one scores 20 − 5 = 15 and gives chase.

The laugh and shout durations are chosen. Write at least 12 original lines per reaction and repeat none within the last four heard. The specified `feel()` in moods-and-emotions accepts only events in its table and has none for a prank, so send nothing until its owner adds one. Before milestone 2, a chase result plays as a shout. Bystanders within 10 m who saw both the prank and the reaction and whose own T is 60 or more laugh too, up to three of them.

### The chase

A chase from a door needs all of these at full opening: age 16 to 64, not frail, no child or patient in their care outdoors, temper above 0.47 by the [personality-traits](personality-traits.md) rule (until that is built, `resolve` from `character(id)` in `src/encounters.ts`), the player visible within 25 m, and an air temperature of at least 5 °C without snow underfoot. The 5 °C limit is chosen, because they wear socks. Anyone else shouts from the step.

The chaser starts when the leaf is fully open, 0.24 s after the half-open look, and runs at the speed in [fight-or-flight-response](fight-or-flight-response.md), at most 3.55 m/s, the flee speed shipped in `src/encounters.ts`. That file has no chase: its `run` mode flees and `fight` approaches to strike. Milestone 2 therefore delivers its own mover, which follows the player's trail around barriers. A player running at 5.8 m/s gains 2.25 m/s, so the chase catches people who stop, get stuck or pick a dead end. It ends with a shouted line when any of these happens first.

- 12 s have passed.
- The chaser is 30 m from the threshold in a straight line.
- The gap exceeds 30 m.
- The player has been out of sight for 3.0 s, probed at 10 Hz. Outside the porch light at night this means more than 4 m ahead.
- A vehicle on a crossing course would arrive within 4 s. The chaser stops at the kerb.

These limits are chosen. The chaser walks home at 1.42 m/s and closes the door. If the chaser is removed from the world, the door closes after 20 s.

A catch happens when the chaser's root is within 1.2 m with no wall, glass or closed door between. The chaser stops at 0.9 m or more, so neither body is pushed. There is no grab and the player keeps full control. The chaser speaks and can be talked to through `crowd.guests`. Walking away ends it. An apology in that conversation lowers this incident's cost by 15 once. If the player hits the chaser, the chase is cancelled at once and `src/encounters.ts`, later fight-or-flight-response, takes over. A chaser never strikes, blocks a doorway or follows the player indoors.

### Getting even

A person can get even only if they know who did it: a face or video they recognise, a catch, a confession or a neighbour's word. Recognition belongs to resident-recognition-and-disguise. Without it, only a resident who already has a relationship record with the player recognises a clear face.

- Playful, goofy, sneaky and competitive people return the prank at any m.
- Anyone else with m > 30 passes the incident to grudges-and-revenge. That item then decides what happens.
- Everyone else lets it go.

A return prank happens after 1 + floor(4r) days for a seeded draw r in 0 ≤ r < 1, so 1 to 4 days, at a time between 19:00 and 21:30 when both people are free. It is one of these, in this order of preference.

1. A roommate moves the player's own alarm 30 minutes later through the `set` operation in alarm-clocks, never on a day with a court date, exam or paid shift for the player.
2. Someone who knows the player's home rings the bell and runs along the street at their own running speed, laughing. Coming within 1.5 m of the runner ends it with both laughing.
3. Someone who shares an elevator with the player lights three extra floors as they step out.

If none is possible within 14 days, the plan expires. At most one reaches the player per 72 hours and one is pending per resident, both chosen. A return prank creates no new incident.

For doorbells and elevators the relationship result is final with the reaction and is applied once if the person knows it was the player. It uses the outcomes built in [relationships](relationships.md). A laugh is `warm`, +1 liking at most once per pair per day. A shrug gives nothing. A shout or chase with m up to 30 is a `witness` wrong, −1 liking and −1 trust, which also caps trust at −1 until it is retracted. Above 30 it is an `insult`, −2 liking and −1 trust. The built `retract` reverses `witness` but not `warm` or `insult`. For those two this item commits one opposite `relationship` change, limited to what it applied. For alarms this item applies no relationship result, because alarm-clocks applies its own.

### The video doorbell

The lens sits 1.22 m above the step, a chosen height, and faces straight out from the wall. It probes at 10 Hz, a chosen rate, when a person is within 9 m, and at the exact contact of every press.

It calls `perception.probe` with a pose whose `horizontal` and `vertical` half angles are 70°, half of the sourced 140°, `max` is 9 and `camera` is true. Without `mic` it hears nothing. The eye is 0.05 m in front of the lens and outside every wall barrier. In the `everyday-pranks` scene the lens has an infrared lamp of output 0.5 and radius 5 m, chosen, which only the lens's own probes count. In direct clear daylight Q is 1 and the 10 m face limit is capped by the 9 m range. Shade halves Q, giving 5 m. In rain Q is at most 0.75 and the limit is 7.5 m. In full darkness the lamp gives 0.5 × (1 − d ÷ 5), so the face limit is 5 − d, and d ≤ 5 − d gives 2.5 m. A mask or a face turned more than 60° away removes the face. The game has no wearable mask yet, so the test control sets the point's `mask` flag. Clothing uses the 20Q rule.

A clip starts 4.0 s before the first detection, from a rolling buffer of probes, and ends 5.0 s after the last, with a maximum of 60 s. It keeps only the captured facts, their times and the best face sample, never pixels. The ring light around the button is dim white when idle, brightens over 0.15 s when a person is within 9 m and pulses once at contact.

The owner sees the clip at contact if they are awake and not busy, and otherwise at their next free waking minute. If nobody is home and the owner is awake, the owner may speak through the bell at 5.0 s with conversation range, for example "Hello? Nobody's home." A recognised face names the culprit. When m > 0 the owner can show an unknown face to at most three neighbours living within 60 m, and any who recognises it gives the name. `perception.relay` cannot carry this, because it passes on only an account that perception stored, and gossip carries only the station shove. This item commits one resident-model observation per person told, with producer `everyday-pranks`, channel `retelling`, the teller as `source`, event `prank`, and `actor` set to `player` only when named. Clips survive the loss of the device.

### Several nights running

A night runs from 18:00 to 05:59 and carries the date of its evening. A ditch at 01:30 on 7 October belongs to 6 October. A house is hit on a night if at least one resident noticed a ditch or saw one on video. Several ditches on one night count once. Daytime ditches add to the history cost but not to the streak.

The streak is the number of consecutive hit nights up to the previous evening. At a streak of 3, a chosen number, the house waits on the next night.

- The wait runs from 20 minutes before to 40 minutes after the mean time of the three hits, counted in minutes after 18:00 and clamped to 0 to 720. Hits at 21:00 are minute 180, so the wait runs from 20:40 to 21:40. A mean of 0 gives 18:00 to 18:40.
- The person who waits is the resident aged 16 to 74 who is home, has no duty in that window and has the highest temper. They stand 0.70 m behind the door. Any emergency interrupts the wait.
- If nobody qualifies, a handwritten note reading "We know. Please stop." is taped to the inside of the glass or to the door face, and the ordinary answer rule applies.
- During the window the porch light is on, the hall light is off, and the shadow of two feet shows under the door.
- The waiting person opens on the contact, not on the approach. Footsteps on the step make the shadow move once.

If the player does not come, the house waits on one more night and then gives up, and the streak returns to 0. If the player rings and escapes, the house waits again on the next night, up to three waiting nights in total. After the third, or after a catch, the house switches its chime off for 7 days: the button only clicks and nobody comes. The streak then restarts at 0, while the 14-day history cost still applies.

At the fifth noticed ditch within 14 nights the item publishes `nuisance` once. Reporting it belongs to witness-reporting and crime-catalogue. This item never calls the police.

### Every button in the elevator

Building-elevators, not yet specified, owns the car, the calls and the lamps. Pressing each next button as soon as the hand is free takes 0.30 + 0.26 = 0.56 s, so eight buttons take 4.48 s. A lit button does not go out when pressed again.

A floor is needless when the player lit it, no other occupant asked for it and no hall call exists there at the time of the stop. Each needless stop costs 10 s: the sourced 3 s fully open plus a chosen 7 s for slowing, door movement and starting. Use actual times once building-elevators reports them. A rider's delay is the sum of the needless stops before their own floor.

For the prank to work the car must carry at least 20% of its rated load. Below that, the car cancels every call when its doors close with more than four calls lit. Both values are chosen. A player alone in a ten-person car is at 10%, so five lit floors clear and four do not.

People respond in the car as it happens. At the third needless button the nearest awake adult who can see the panel speaks one line at conversation range, fitted to their projected m. At each needless stop one different rider may sigh, laugh or look at the player, with at least 4.0 s between lines. A rider whose remaining projected delay is at least 60 s, whose floor is at most three floors away and who has no mobility limit gets out and takes the stairs. The final reaction plays when the rider reaches their floor or the player leaves. There is no chase inside a car. If the player steps out and the rider scores m > 10, the rider follows for at most 10 m and 5 s, both chosen, under the same catch rule.

A rider blames the player only if they saw the hand at a button.

### A roommate's alarm

[Alarm-clocks](alarm-clocks.md), specified but not built, owns the clock, the hand contact, waking, lateness, noticing the change and working out who did it. This item adds only the cost, how the roommate says it and whether they get even.

It reads two public events, never the private `changed` event, which names the real actor.

- **`discovered`** opens the incident and fixes the cost. An alarm found later than intended, or off, costs 20 plus the late minutes in the event, limited to 80. An alarm found earlier than intended costs 20 + 10 = 30, chosen because the person can correct it and sleep again.
- **`blamed`** is the only source of a culprit.

A clock put back before its owner looks produces no `discovered` event and no incident. Two changes before one look are one incident.

Alarm-clocks decides what is said: an accusation at 80 points with a lead of 20, a question at 40 points and a complaint about the clock below that. The reaction table decides how. Alarm-clocks milestone 5 delivers the owner's approach, line and answers, with no hook for replacing them. Milestone 6 here must add one, `presentation(caseId)`, to alarm-clocks, so that nothing is said twice.

At m > 10 the chase becomes a confrontation with the person they accuse or ask, whatever the roommate's temper. With nobody to face, they shout where they stand. Otherwise they stop 1.2 m from the player and speak, or speak from outside a locked room. They leave within 20 s, chosen.

The worked case in alarm-clocks is Kai, whose first ring is 05:56 and whose shift starts at 07:00.

|Kai's alarm|Minutes late|Cost|m at T = 50|Reaction|
|---|---|---|---|---|
|Moved to 06:56|36.1|56.1|6.1|shout|
|Moved to 07:56|96.1, limited to 80|100|50|confrontation|
|Switched off|101, limited to 80|100|50|confrontation|
|Moved to 04:00|0|30|−20|shrug|

The player can admit it, deny it or walk away in the ordinary conversation. An admission lowers the cost by 15 once and is saved here as culprit knowledge. It cannot go through `perception.relay`, because the player has no resident memory to relay from. Alarm-clocks has no evidence row for an admission, so its points stay unchanged until its owner adds one. On `withdrawn`, this item cancels the pending return prank and withdraws the grudge claim against that person.

### Limits on harm

These rules override every other rule here.

- This item never injures, robs or fires anybody. Lateness goes to the planner and job owners.
- A resident in a medical emergency, at a funeral, caring for a patient or fighting is never a target. The object still works, without a prank reaction.
- A person aged 75 or over or with a mobility limit answers more slowly and never chases. At m > 0 only their neighbour may speak to the player.
- An open or damaged door, a forced lock or a kicked panel belongs to the damage, access and crime items from that contact.

## States and edge cases

Doorbell states are `rung`, `answering`, `open`, then `visit`, `missed` or `ditch`, then `reacting`, optionally `chasing`, and `closed`. Elevator states are `pressing`, `riding`, `settling` and `closed`. Alarm states are `discovered`, `questioning` and `closed`. House states are `quiet`, `hit`, `waiting` and `disconnected`.

- **The answerer is interrupted before half open.** The next eligible person answers, counting the elapsed time. With nobody, the episode ends as `unanswered`.
- **The door is blocked, jammed or locked from outside.** The resident tries the handle once, knocks on the inside and shouts at m > 0. There is no chase.
- **The player enters the house.** The episode ends at the threshold and property-access-and-keys takes over.
- **The player hides.** Behind a car or wall the result is `unseen`. Today tree crowns and hedges do not block sight.
- **Two bells within a minute.** Episodes are separate by house. At most eight run in full, and further ones settle from the same formulas without a visible person.
- **Fast travel, sleep or a time skip.** Travel ends any chase with the last known evidence. A skip settles open episodes at their computed times first. Skipped nights without a hit break a streak.
- **Apartment doors.** A corridor door uses the same rules with its own unit key. Building-access-and-locks owns lobby intercoms.
- **Weather.** Rain adds the perception loss. Snow and cold below 5 °C keep people on the step.
- **Halloween.** On 31 October from 17:00 to 21:00 a ring is a trick-or-treat call: T rises by 20 and the night does not count towards a streak.
- **Power cut.** Wired chimes and elevators stop. The press gives a click and no episode. A battery bell still records.
- **The elevator stops or is evacuated.** Needless stops so far are settled. Trapped time is never charged to the prank.
- **The player or roommate moves out.** Pending alarm returns switch to the bell or expire.

**Failure and restart.** Each episode has a generation. Stopping the feature cancels chases, sends residents back to their plans, closes doors this item opened, removes the waiting signs and drops probes within the same update. Restarting opens no old episode. A late answer, voice load or footage result with an old generation is ignored. If a voice line fails to load, the gesture and subtitle still play. An error in any `setup`, or a missing `requires` entry, stops every feature and the map. So setup only registers, and models and voices load later behind their own error handlers. An error in `update` releases this feature and those that require it. Nothing restarts one feature alone.

**Saving.** Save version 1 holds, per house, the hit nights of the last 14 days, streak, wait state, waiting nights used and chime-off date, and per incident the serial, person, kind, minute, cost, m, evidence, culprit knowledge and any pending return. Keep at most 300 incidents and drop the oldest settled ones first. Do not save a reach, body position or elevator ride. At contact write an `open` row and call `ctx.checkpoint()`, and update it when evidence improves. After a reload, an `open` row settles with its saved evidence, the resident is indoors and the door is closed. Alarm-clocks saves the clock, remembered setting and open case. Unknown or damaged data is kept untouched and the feature starts empty for the session.

## Interfaces

Place the code in `src/things/everyday-pranks/`, the asset recipe and checks in `tools/things/everyday-pranks/`, and exports in `public/assets/things/everyday-pranks/`. Its `thing.ts` exports one Thing with `id: 'everyday-pranks'`, version 1, world scope and `requires` of `resident-model`, `perception`, `relationships`, `interaction-arbitration`, `exterior-door-family` and `game-clock`. `ctx.get` throws for any ID not listed, and an uninstalled ID in the list stops the game. So an owner marked "spec only" or "no spec" below must register itself with this service when it is built. Read time only from `ctx.clock.current()`, which follows the test clock.

### Provided

- `incident(id)`, `house(key)` and `history(person, sinceMinute)` return immutable records.
- `subscribe(filter, listener)` publishes `rung`, `opened`, `classified`, `reacted`, `chase-started`, `chase-ended`, `caught`, `clip`, `waiting`, `nuisance`, `return-planned` and `return-done`, each once with its incident ID, generation and time. Listeners are called at the end of this item's update, each in its own error handler, and never inside a resident-model commit.
- `offer(kind, facts)` lets a later item add another small prank with its own cost from 0 to 100 and use the same reaction table. The kind must first be registered with `define(kind)`. An unknown kind returns `unknown-kind` and logs once. No wishlist item depends on this one.
- `retract(incidentId, producer, serial)` handles a corrected accusation. It reverses only the relationship change this item applied, as described under Getting even.

### Used, with the fallback until each exists

|Owner|What is used|Fallback now|
|---|---|---|
|house-numbers-and-mailboxes (no spec)|A bell control and its video flag per door. Exterior-door-family's spec only names a reserved mount, and its code has none|This item's own bells, placed from the door frame in `door-handling/mounts.ts`, removed for a door as soon as the owner registers one|
|[reach-and-press](reach-and-press.md) (spec only)|`register(control)`, `begin` for residents, `activate`|An interaction-arbitration provider with contact fixed at 0.30 s and the hand free at 0.56 s|
|building-elevators (no spec)|Car occupants, load, lit calls with who lit them, stops, door times, boarding|The test car only. The picker in `src/lift.ts` teleports and carries no riders, so no live elevator prank exists yet|
|[alarm-clocks](alarm-clocks.md) (spec only)|`subscribe` for `discovered`, `blamed` and `withdrawn`, and `set` for a return prank|Its events fed by a test owner. No live alarm prank exists yet|
|social-roommates (no spec)|Household members and who was home|`Residents.household` and housing-registry|
|grudges-and-revenge (no spec)|`claim(incident)` for m > 30|Save the incident as unclaimed and offer it when the owner registers. The resident greets coldly for 14 days|
|[perception](perception.md) (built)|`probe`, `track`, `registerScene`, and `emit` for the chime|None needed|
|reactions-to-player (no spec)|Shared gestures and voice barks|This item plays its own reaction with the character-animation layers|
|[exterior-door-family](exterior-door-family.md) (service built, no live house bound)|`request` and `subscribe` for the leaf|Only its test bay opens. At every live house the front door is a fixed, painted panel, so the bell rings and nobody comes|
|[housing-registry](housing-registry.md) (spec only)|`door`, `occupants`, `home`|The two bound households, plus test people|
|[daily-routine-planner](daily-routine-planner.md) (spec only)|`current`, `next`, `interrupt`, lateness|Shifts from `population.json`|
|cctv-and-recorded-evidence (no spec)|Takes ownership of each `clip` record|At most 50 local clip records kept for 30 days|
|relationships and resident-model (built)|`apply`, and `commit` with the current revision of every changed ID, read just before the call and retried once on `stale`|None needed|
|[personality-traits](personality-traits.md), moods-and-emotions (spec only)|Traits and temper, a prank event|T = 50 plus liking, and `resolve` for temper. No mood|

### Which rule decides

- During a chase this item owns the resident's movement. A blow, threat, fire, siren or medical event takes it away at once.
- Reactions-to-player checks for an incident ID before reacting. If both start in one update, this item wins.
- Grudges-and-revenge owns every consequence once it accepts a claim, and this item makes no return prank.

### Existing code touched

`src/lift.ts`, `src/interiors.ts`, `src/household.ts` and `src/neighbours.ts` need no caller changes. Nora's book request and the `waterloo.households.v1` save keep their behaviour. Nora and Ivo do not answer bells here while `neighbours.ts` runs their errand. The following warning in `src/connections.ts` needs no change, because it covers only selected people with a `route`.

`src/crowd.ts` needs the optional `guests` hook specified in [personal-records](personal-records.md), which is not built. Whichever item comes first adds it, and the second appends to its list instead of replacing it. Bind each guest's numeric ID with `residents.alias`, using 9,200,000,000 upwards to stay clear of that spec's numbers.

## Coverage

Doorbells apply to every ground-level dwelling door. In `public/assets/campus.json`, the `blocks` with `city.style` in the four house styles of `src/city-homes.ts` and a `city.front` point are 1,471 `home`, 191 `garage`, 96 `terrace` and 32 `courtyards`, or 1,790 fallback bells, one per building. Kitchener houses are not in this file and receive bells from housing-registry's doors when their area is loaded.

Until house-numbers-and-mailboxes supplies devices, a bell is a video bell when the 32-bit FNV-1a hash of `everyday-pranks/bell/` followed by the building ID, modulo 100, is below 20. The 20% is chosen below the sourced 30%, which includes cameras. Running this over the file gave 294 + 39 + 18 + 12 = 363 video bells, or 20.3%. Before milestone 3 they appear as plain bells. House 220675428, used in the checks, gives 53, 219956329 on Lester Street 49 and 220675427 exactly 20, so all three are plain.

Only two of the 1,000 exported households have a mapped home, both on Lester Street, and no live house has a working front door. So today a live bell brings nobody, and answers play only in the exterior-door test bay. The audit reports each door as `unbound` until housing-registry gives it residents and exterior-door-family a leaf. Ordinary play needs both.

Elevator pranks cover every car that building-elevators registers, and alarm pranks every clock in the player's home. The audit lists both and any missing owner.

## Art direction

This item adds two small models, which house-numbers-and-mailboxes later replaces, and no new character art.

- **Plain bell.** A 45 by 90 by 18 mm plate with a 16 mm button that travels 2 mm. White plastic, black plastic or brushed brass, by hash in equal shares. At most 160 triangles.
- **Video bell.** A 53.5 by 147 by 34 mm body, the sourced size, with our own shape and no maker's mark. A 20 mm dark lens window at the top, a 28 mm button below it and a 2 mm light ring. Dark grey or silver. At most 400 triangles.
- **Placing.** The centre is 1.22 m above the step and 0.25 m beyond the latch-side trim, measured from the door frame. Where that spot is glass or less than 0.10 m wide, use the hinge side. Seat the plate on the actual siding or brick with no gap over 1 mm.
- **Wear.** A touch-polished button and light edge dirt from the material library. No new texture.
- **Note.** One 120 by 90 mm sheet with four strips of tape, 20 triangles, with text from the sign tools.
- **Light ring.** Emissive only, visible at 9 m. The infrared lamp shows no light.

Within 60 m use the full model. Beyond it use one two-triangle face with the averaged colour of the same bell. At 960 by 540 and a vertical field of 59.55°, one metre at 60 m covers 270 ÷ tan(29.775°) ÷ 60 = 7.9 pixels, so the taller bell covers 1.2 pixels. The change must be invisible. At most 50 house fronts lie within 60 m of any one front in the current data. The worst case is 50 × 400 + 1,740 × 2 = 23,480 triangles, in at most four instanced draws: plain, video, light rings and far faces. The bells cast no shadows, because an 18 to 34 mm plate casts no readable one at 2.7 m.

The service budget is 0.10 ms on average and 0.30 ms at the 95th percentile per update on Ralph with eight full episodes. It is chosen and nothing has been timed. Before milestone 1 is accepted, the builder times one probe and one update with no episode. Render the bells beside the approved brick window `bay` in [art-reference-set](art-reference-set.md).

## Milestones

```json
[
  {
    "title": "Ring, run and be laughed at",
    "goal": "A bell press brings a present resident to the door in the computed time, tells a visit from a ditch, and gives the laugh, shrug or shout that cost and personality decide. Delivers plain fallback bells, answerer bodies the player can talk to, the lamp-aware sight world, the test control and saved incidents."
  },
  {
    "title": "Chases and getting even",
    "goal": "Annoyed residents chase a player they can see, stop by the stated limits and talk on a catch, and known culprits receive one return prank or a grudge claim."
  },
  {
    "title": "Video doorbells",
    "goal": "Video bells record only the face, clothing and motion the lens really sees, show that they are recording, and give the owner evidence that can name the player."
  },
  {
    "title": "Someone behind the door",
    "goal": "Houses count consecutive hit nights, post a person behind the door on the fourth with visible signs, and stop after the stated waiting nights or a catch."
  },
  {
    "title": "Every button in a full elevator",
    "goal": "Needless floors lit by the player delay each rider by the stops actually made, riders respond in the car according to their own delay, and a nearly empty car clears its panel."
  },
  {
    "title": "A roommate's alarm",
    "goal": "A roommate who discovers a changed alarm reacts by lost minutes and personality, and gets even only with the person alarm-clocks lets them blame."
  },
  {
    "title": "Cover the map",
    "goal": "Every eligible dwelling door, registered elevator and shared home follows these rules in both cities, with matching distant detail, stable saves, measured cost and a report of missing owners."
  }
]
```

## Acceptance checks

### Common setup

None of these checks can run today. Milestone 1 delivers `node tools/things/everyday-pranks/check.mjs N DIR` and `window.prankTest`, which this item's setup installs only on loopback with `?qa`, as exterior-door-family does. It has `reset`, `person`, `household`, `bell`, `stand`, `steer`, `force`, `light`, `date`, `advanceTo`, `weather`, `trace`, `inspect`, `capturePair`, `fault`, `reload` and `dispose`. Milestone 2 adds `wall` and `vehicle`, and milestone 5 adds `car`. Milestone 6 uses `walk.alarmQA` from alarm-clocks. `person` sets age, traits, tolerance, temper, activity, route length and recognition. `force` sets each named draw or cost. `light` sets Q before lamps. `steer(points, speed)` drives the real W, Shift and view inputs along the points and holds still at the last one.

Copy the page setup of `tools/things/exterior-door-family/check.mjs`: Chrome at 960 × 540, scale 1, empty storage, a fixed browser clock, `/conditions` answered with a null report and `Math.random` seeded with 12345. Do not use the capture harness, because it aborts on a reload. Wait for `walk.things.ready`, the body class `ready` and a loading opacity of 0, then freeze. A fixed browser clock does not set the game clock, so also call `walk.clockQA.pin(time, 'Clear')`. A pinned clock stands still, so `date` and `advanceTo` pin each new time. The date is Tuesday 6 October 2026, clear, 12 °C and dry, at 13:00 Toronto time, minute 780, which is 17:00 UTC, unless a check says otherwise. Advance at 1/120 s. Freeze all residents, traffic and animals that a check does not name.

**The door.** No live house door opens, so `reset` installs the built test bay at H with `exteriorDoorsQA.reset({host: true, actor: true, storm: false})`, puts a bell on it and closes the leaf. The bay hides the real house, levels the ground beside it and vanishes on reload. `prankTest.reload` reloads the page, repeats the setup and rebuilds the bay without clearing saved data. Checks 23 and 24 use the real houses without the bay.

House H is footprint 220675428, civic number 264. Call `walk.go(-626.195355, 705.733436, -0.587558, 0.095)` and place the chase camera with the same yaw and pitch at 2.7 m. The feet are at 6.0155 m. The threshold centre is (−625.50, 704.96). The exterior-door-family check uses the same values. The recording cameras are fixed.

- **Wide W1** is at (−623.5, 12.0, 716.0) and looks at (−625.5, 7.3, 704.96), with a vertical field of 60°.
- **Wide W2** is at (−636, 12.0, 712.0) and looks at (−627, 7.3, 719.0), with a vertical field of 76°. It covers the driveway and street. The door is outside its frame.

Route E runs from the start through A (−622.51, 708.80), B (−625.14, 717.525) and C (−630.50, 726.28) to D (−633.11, 730.55). It follows the mapped approach and driveway. Its legs are 4.794, 9.113, 10.265 and 5.004 m, 29.18 m in all, and A, B, C and D lie 4.87, 12.57, 21.90 and 26.70 m from the threshold. The nearest mapped tree is 2.9 m from it. Starting at 0.26 s and losing 0.15 s to acceleration, the player reaches D at 0.41 + 29.18 ÷ 5.8 = 5.44 s, with a little more lost at the corners.

The household is one test adult, Rowan, aged 35, temper 0.60, seated, route 7.0 m, with tolerance 50 and no relationship. Times are from the `contact` event. Allow ±0.10 s on event times and ±0.60 m on positions of moving people unless stated. Every check waits on the named event with a 30 s limit.

### Checks

1. **Milestone 1, normal view.** At H look at the bell and tap E for 0.05 s. After `contact` steer route E at 5.8 m/s and turn to face the door at D. Expect one chime, `opened` at 0.80 + 1.50 + 7 ÷ 1.42 + 0.54 = 7.77 s, and the player at D, 26.70 m away. With `light` 1 this is over 20 m and under 40 m, so the evidence is `glimpsed`. The result is `ditch`, C = 10 + 10 = 20, m = 20 − 50 = −30 and Rowan shrugs. No text on screen names a prank.

2. **Milestone 1, wide view from W1.** Repeat check 1 with tolerance forced to 75, 60, 59.9, 20 and 15 in fresh runs. The values of m are −55, −40, −39.9, 0 and 5. Expect laugh, laugh, shrug, shrug and shout. Rowan stands on the step, scans for 3.0 s to both sides and closes the door. The laugh and the shout differ clearly without sound.

3. **Milestone 1, reference timing.** On a computer that plays video, use at least one clip each of a resident opening a door in The Sims, and of a pedestrian shouting at and chasing the player in GTA V or Red Dead Redemption 2. Count frames from the trigger to the first visible response, its peak and its end, and print the link, timestamp, frame rate and frames. Compare them with the 0.80 s notice, 1.6 s laugh and 4.0 s shout. Recording the counts passes. List differences over 0.30 s for the spec's owner instead of changing values.

4. **Milestone 1, edge case, visits.** At H ring and stand still. At 7.77 s expect `visit`, one greeting and no incident. In fresh runs `stand` the player at rest 4.000 m and 4.001 m from the threshold when the door opens, the first at (−623.195, 708.230). Set the distance itself in the classifier, since rounded coordinates miss it by up to 1 mm. Expect a visit and a ditch. Ring with a 14 m route on a frail person, which takes 0.80 + 1.50 + 14 ÷ 0.90 + 0.54 = 18.40 s, and leave at 10 s: expect a ditch. Force an unanswerable house, wait 21 s and leave: expect no incident.

5. **Milestone 1, who hears it.** At 02:00, minute 120, put Rowan asleep on the hall's storey behind one closed door. The bay has no bedroom, so the test supplies the door layer and head point to the item's own hearing scene. At 8.0 m the cost is 32 + 8 + 8 = 48 m and Rowan wakes. At 8.001 m Rowan does not. For the first case with a 7 m route expect `opened` at 0.80 + 10 + 4.93 + 0.54 = 16.27 s, C = 60, m = 10 and a shout. With only a child aged 12 at home nobody opens.

6. **Milestone 1, cancel and reload.** Step back beyond 1.20 m before Tc: expect no chime. Tap E three times 0.60 s apart: expect three chimes, one answer and C = 20 + 10 = 30. Reload 3 s after contact: expect a closed door, Rowan indoors and one settled incident. Fail the voice load: the shrug and the subtitle still play. Stop the feature during an answer and release the old result: expect no late resident.

7. **Milestone 2, normal view, caught.** At H set route length 2.0 m and tolerance 5. Ring and steer route E at 5.8 m/s, then stand at D. Expect `opened` at 0.80 + 1.50 + 1.41 + 0.54 = 4.25 s, with the player 20.1 m from the threshold. C = 20 and m = 15. The chase starts at 4.49 s with the player 21.4 m away, inside 25 m. Rowan's path is 4.87 + 9.11 + 10.27 + 5.00 = 29.25 m, and stopping 1.2 m short takes 28.05 ÷ 3.55 = 7.90 s, so `caught` comes at 12.39 s ± 0.40 s. Rowan speaks, no blow lands and the player can walk away at once.

8. **Milestone 2, wide view from W2, escape.** Repeat check 7, but steer on from D along the mapped street through (−627.53, 732.26), (−611.81, 741.21), (−600.07, 747.19) and towards (−584.33, 749.46), 40 m in all. The street bends back past the house, so the straight gap grows slowly: 21.4 m at 4.49 s and 30 m at about 10.6 s, with Rowan 19.4 m from the threshold. Expect the chase to end for the gap at 10.6 s ± 0.50 s with a shout, and Rowan to walk home and close the door, recorded from W1. Repeat at 4.9 °C and at 5.0 °C: the first has no chase.

9. **Milestone 2, edge case, limits.** Force temper 0.47, then age 65, then the frail flag, each with m = 15. Expect a shout from the step each time. Put a closed test wall between the player and Rowan at 1.0 m: no catch. Send a test car across C to arrive in 3.9 s: Rowan waits at the kerb. Hit Rowan during a chase: `encounters.ts`, or fight-or-flight-response once built, receives the event and this item publishes one `chase-ended`.

10. **Milestone 2, getting even.** Give Rowan the playful trait, recognition of the player and a home for the player at H's test household. Force the day draw to 0, 0.5 and 0.999. Expect 1 + 0 = 1, 1 + 2 = 3 and 1 + 3 = 4 days. At the planned minute the player's bell rings and Rowan runs away at 3.55 m/s, laughing. Come within 1.5 m and expect one friendly end and no new incident. Without recognition expect no plan. For an untraited person with m = 31 expect one grudge claim, and at m = 30 none. Reload between plan and return: it happens once.

11. **Milestone 3, normal view.** At H install a video bell and ring facing it. Daylight Q is 1. The bell's ring light brightens on approach and pulses at contact. Expect one clip with a face sample at contact and a start 4.0 s before the first detection. Repeat with the mask flag: the clip has clothing and no face. With `stand`, face directly away from the lens 3 m in front of it for 2 s: expect clothing and no face.
12. **Milestone 3, wide view from W1, darkness and distance.** At 21:00, minute 1260, switch the porch lamp off and force `light` to 0. Put the face point 2.500 m and then 2.501 m from the lens eye, in three dimensions, turned towards it. Expect a face, since 10 × 0.5 × (1 − 2.5 ÷ 5) = 2.5 m, and then none. With `light` 1 test 9.000 m and 9.001 m, and in rain 7.500 m and 7.501 m. Expect the face only at the first of each pair.

13. **Milestone 3, edge case, who learns what.** With nobody home and the owner awake, ring and expect the owner's voice from the bell at 5.0 s. Force the owner not to recognise the face with m = 5 and one of three neighbours to recognise it. Expect at most three `retelling` observations out, one back and one named culprit. With m = 0 expect none. Destroy the device after the clip: the clip stays and no new one is made. Fail the sensor query once: the bell still rings.

14. **Milestone 4, normal view.** Seed noticed ditches at H at 21:00 on 6, 7 and 8 October. Set 9 October, 21:00, tolerance 40. The mean is minute 180, so the wait runs from 20:40 to 21:40. Before pressing, expect the porch light on, the hall dark and a foot shadow under the door. Ring, run the first leg at 5.8 m/s and stop at A, in the porch light. Expect `opened` at 0.89 s with the player 2.8 m along the route, 2.9 m from the threshold and moving away faster than 2.5 m/s, so a ditch. C = 10 + 15 + 30 = 55 and m = 15. The chase starts at 1.13 s with a gap of 4.3 m, where Q is about 0.57 and motion shows to 24 m. Rowan runs 4.87 − 1.2 = 3.67 m in 1.03 s, so `caught` comes at 2.16 s ± 0.40 s. In a fresh run steer all of route E with no other lamp. The player leaves Rowan's sight at about 2.2 s, 9.4 m from the threshold, so the chase ends at about 5.2 s ± 0.60 s with a shout.

15. **Milestone 4, wide view from W1.** On 9 October capture at 20:39, 20:40, 21:39 and 21:40. Expect the signs only in the second and third. Capture the same times with a streak of 2 and expect no signs. Ring at 20:39 with a streak of 3 and expect the ordinary 7.77 s answer.

16. **Milestone 4, edge case, counting nights.** Ditch at 23:50 on 6 October and at 01:30 on 7 October: one hit night. Hits on 6, 7 and 9 October: no wait on 10 October. Hits at 18:00 on three nights: the wait is 18:00 to 18:40. Let two waiting nights pass unused: the house returns to quiet. Escape on three waiting nights: the chime is off for 7 days and the button only clicks. Force no eligible person: expect the note and no waiting. Reload during a wait: the person and signs return once.

17. **Milestone 5, normal view.** Place the test car, 2.0 m wide by 1.7 m deep inside, with a ten-person rating and twelve floors, at (−625.14, 717.525) on the driveway, facing the street. Eight bodies of 0.30 m radius fit in rows of 3, 2 and 3, which need 1.64 m of depth. It stays in place and changes its floor display. Put the player and seven riders in it at floor 1, three going to 5, two to 9 and two to 12, with those floors lit. Press 2, 3, 4, 6, 7, 8, 10 and 11 in turn. Expect eight lit lamps in about 8 × 0.56 = 4.48 s plus any extra reach, and one rider's line after the third.

18. **Milestone 5, wide view.** Record check 17 from (−628.8, 9.5, 723.5), 7 m along the driveway in front of the car and looking at it, with its front wall hidden for the recording only. Let the car run with 10 s for each needless stop. The riders to 5, 9 and 12 lose 3, 6 and 8 stops, so 30, 60 and 80 s, and cost 22.5, 45 and 60. With tolerance 50 the values of m are −27.5, −5 and 10. Expect shrug, shrug and shout. Force tolerance 85 on one rider to 5: m = −62.5 and that rider laughs.

19. **Milestone 5, edge case.** Alone in the car, at 1 ÷ 10 = 10% load, light four floors: they stay lit when the doors close. Light five: all clear. With two people, 20% load, five stay lit. Put a hall call on floor 3 in check 17: it is no longer needless and the riders lose one stop fewer. Block one rider's view of the panel: that rider has no culprit. Stop the car after two needless stops and hold it for 5 minutes: each remaining rider is charged 20 s.

20. **Milestone 6, normal view.** Checks 20 to 22 use the fixture bedroom F, Kai (`p0143`), the views N and W, the date 17 to 18 September 2026 and the `walk.alarmQA` controls defined in [alarm-clocks](alarm-clocks.md). Kai has tolerance 50, no traits from the table and no earlier incidents. If alarm-clocks is not built, room F does not exist either, so feed the three events with the same values from a test owner standing in the bay at H. At N at 21:00 let Kai see the player's hand move the alarm to 07:56, and force him not to correct it. At the discovery expect C = 20 + 80 = 100 and m = 50. At the next meeting expect one shouted accusation from 1.2 m, one grudge claim and one relationship outcome, the −4 liking and −2 trust of alarm-clocks. Kai leaves within 20 s.

21. **Milestone 6, wide view from W.** With the same evidence record fresh mornings for 06:56, 07:56, off and 04:00. Expect costs of 20 + 36.1 = 56.1, 100, 100 and 30, and m of 6.1, 50, 50 and −20. Expect a shout, two confrontations and a shrug, with a grudge claim only in the second and third. Force tolerance 75 and repeat the first and last. Expect 56.1 − 75 = −18.9 and a shrug, then 30 − 75 = −45 and a laugh.

22. **Milestone 6, edge case.** At N restore 05:56 before Kai looks: expect no incident. For the 07:56 case give Kai only a sight of the player in the bedroom, 40 points: expect a question, no culprit and no claim. Give no evidence: expect a complaint about the clock. Blame the player and then publish `withdrawn`: the claim and any planned return are gone. Lock the player's door: Kai speaks from outside. Reload after `discovered` and after `blamed`: expect one incident, one reaction and one claim.

23. **Milestone 7, normal view and coverage.** Run the coverage query. On the present map file expect 1,790 fallback bells, 363 of them video, with 1,471, 191, 96 and 32 by style. If the map file has changed, print the new file date and counts and require one bell per eligible door. Walk to H, to 220675427 and to 219956329, and expect plain bells seated on the wall at each. List every unbound door, registered car, registered clock and missing owner in both cities. No missing owner may appear as covered.

24. **Milestone 7, wide view and distant detail.** Put the camera on the mapped street at (−686.4, 704.4), 60.9 m from H's door, 1.6 m above the ground and looking at the bell. No building footprint crosses that line. House 220675440 blocks the straight outward line. If a tree or fence hides the bell, use the next clear street point beyond 60 m and print it. Capture the far face and the forced full model from the same pose and light. Require a difference of at most 2 out of 255 in every colour channel of every pixel. Repeat for a flight view 202 m above H. Approach slowly from 65 to 55 m: no visible change.

25. **Milestone 7, performance and long run.** In the view of check 14 run eight simultaneous episodes, one car and one waiting house. The bay has one door, so seven episodes use a stand-in leaf with the same times. After 120 warm-up updates measure 600 updates. Browser time steps are about 0.1 ms, so time each in a batch of 20 identical service updates and divide by 20. Require at most 0.10 ms on average and 0.30 ms at the 95th percentile. With no episode running, compare `walk.info()` straight after rendering with the bells shown and hidden: at most four more draws and 23,480 more triangles. Print the extra cost of answerer bodies separately. Then use `date` to run 60 seeded days with a ditch every night at three houses. Require at most 300 saved incidents, no return pranks less than 72 hours apart, no unowned open door and the same final record after a reload.

## Out of scope

- Final bell models and their survey: house-numbers-and-mailboxes.
- Elevator cars, panels and being trapped: building-elevators.
- Setting and ringing alarms: alarm-clocks. Living together: social-roommates.
- Lasting grudges: grudges-and-revenge.
- Police access to footage and smashing recorders: cctv-and-recorded-evidence. Calling the police: witness-reporting. Offences: crime-catalogue.
- Faculty stunts: crime-campus-pranks. Porch theft: crime-package-theft. False fire alarms: building-fire-alarms.
- Damage, food tampering and any prank that can injure someone.
