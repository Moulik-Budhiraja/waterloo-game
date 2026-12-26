# Where residents look

## Summary

Residents turn their heads and eyes towards whatever is most interesting near them: a loud car, a dog, a person in a costume, trouble in the street, or the player standing too close. Each look has a reason, a delay, a length and an end. Some people meet the player's eyes, some give one glance and some look away. That depends on their own character and on a looking habit learned at home, never on a guess about their background. A shy resident who is approached looks down at a phone. This replaces the single head turn that walking and serving residents give the player today. Other systems can read or request a look through one service.

## References

Every web page below was opened on 24 December 2026 unless its row says otherwise. I wrote this on a computer that cannot run the game or play video, so I timed no footage. Game timings below are frame counts published in accepted specs, and each row names the spec.

**Real people**

- [Gallup and others, Visual attention and the acquisition of information in human crowds, PNAS](https://www.pnas.org/doi/full/10.1073/pnas.1116141109), 23 April 2012. Of 3,325 pedestrians, a walker copied the look of a group with probability `m × N^k ÷ (T^k + N^k)`, with m 0.66, T 7.0 and k 1.38 for N people looking up. Copied looks averaged 2 s. Take the formula and the 2 s.
- [Arminen and Heino, Civil inattention, Frontiers in Sociology](https://www.frontiersin.org/journals/sociology/articles/10.3389/fsoc.2023.1212090/full), 5 September 2023. In 100 passings in ordinary clothes, 49% of strangers did not look, 46% gave one very short glance, 2% gave two short glances, 2% looked for longer and 1% stared. With an outfit that covered the face, the shares were 28% no look, 18% one short glance, 9% two short glances, 14% a longer look, 17% a long look from the side and 14% a long look at the face. Median lengths were 0.71 s for the longer look, 1.92 s from the side and 1.94 s at the face. Take both sets of shares.
- [Binetti and others, Pupil dilation as an index of preferred mutual gaze duration, Royal Society Open Science](https://royalsocietypublishing.org/doi/10.1098/rsos.160086), 2016. Across 498 people the comfortable length of eye contact averaged 3.3 s, whatever their gender or personality scores. Take 3.3 s for everyone.
- [Haensel and others, Culture modulates face scanning during dyadic social interactions, Scientific Reports](https://www.nature.com/articles/s41598-020-58802-0), 6 February 2020. While speaking, the median share of time spent on the partner's face was 43.95% in the Japanese group and 63.89% in the British and Irish group. While listening it was 84.14% and 91.02%. The spread inside each group was large. Take the two ends as the width of ordinary habits. Do not take the group labels.
- [Hessels and others, Looking behavior and potential human interactions, Journal of Vision](https://pmc.ncbi.nlm.nih.gov/articles/PMC7545070), 2 October 2020. A walker using a phone was looked at least just before passing, and each participant's looking style was stable. Take the stable style and the phone as a real way to avoid contact.
- [Social anxiety and gaze, PLoS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0259007), 25 October 2021. In 30 participants, higher social anxiety went with a shorter first look at a stranger and fewer looks. A [2020 waiting-room study of 71 people](https://doi.org/10.1016/j.jbtep.2020.101600) found no such link, so shyness here is a choice for play and not a claim about every shy person.
- [Smartphone use among pedestrians, JMIR mHealth and uHealth](https://mhealth.jmir.org/2020/8/e19350), 14 August 2020. Of 3,301 walkers, 29.7% used a phone and 10.9% looked at its screen.
- [Preferred distances in Croatia, Frontiers in Psychology](https://www.frontiersin.org/articles/10.3389/fpsyg.2021.647586/full), 30 April 2021. Before the pandemic, 614 people placed a stranger 108.86 cm away on average. Take 1.10 m as too close. I found no Canadian figure that I could open in full.
- [Large eye-head gaze shifts, Behavior Research Methods](https://doi.org/10.3758/s13428-023-02316-w), 10 January 2024. For an unexpected target the eyes start 25 to 40 ms before the head. In its example a 90° head turn took about 400 ms. Take both.

**Games**

- [Red Dead Redemption 2 non-playable characters](https://www.rdr2.org/wiki/nonplayable-characters-npcs/), 2 November 2018, updated 9 January 2023. People respond to the player's clothing, stains, location and actions. Take a look as the first sign of having noticed something.
- Red Dead Redemption 2 eye shift, counted in the accepted [facial expression spec](facial-expression-and-speech.md) from [this clip](https://tenor.com/view/red-dead-redemption2-chameleon-rdr2-blink-look-up-gif-15750092), 81 frames at 20 fps: frames 58 to 59 (00:02.900 to 00:02.950) for the shift and 59 to 74 (00:03.700) for the dwell. That gives 50 ms and 750 ms. The eyes stay with that spec.
- Grand Theft Auto V brow and head drop, counted in the same spec from [this clip](https://tenor.com/view/gtav-gta5-grand-theft-auto-michael-therapist-gif-3393205), 23 frames at 10 fps: frame 0 (00:00.000) to frame 3 (00:00.300), or 300 ms. Take a quick but visible head movement.
- The Sims 4 startled head turn, counted in the accepted [moods spec](moods-and-emotions.md) from [this clip](https://tenor.com/view/the-sims-sims-the-sims4-sims4-the-sims4paranormal-gif-20019795), 31 frames at 50/3 fps: frame 4 (00:00.240) to frame 7 (00:00.420), or 0.18 s. Take 0.18 s as the shortest turn.

**Limits of this reading.** I read some papers through Europe PMC or the authors' copy, and only the abstract of the waiting-room study. That small shifts go to the eyes and large ones to the head comes from summaries of [Freedman's review](https://link.springer.com/article/10.1007/s00221-008-1504-8), which I could not open in full.

**The project today**

- [crowd.ts](../../src/crowd.ts), read at revision 89bf1f55. When the player is within 4.35 m, every walking, serving or browsing resident adds up to 0.65 rad of head yaw towards the player, with no delay, pitch, sight test or ending. Seated residents and those in the standing `talk` pose, such as Alex and Kiran, never look. This item replaces it.
- [perception](perception.md) is built. It answers what a resident could see or hear, from the direction the head points: 55° to each side and 45° up and down. [facial-expression-and-speech](facial-expression-and-speech.md) is accepted but has no code in `src/things`, so eyes cannot move yet.
- [population.json](../../public/assets/population.json) holds 2,493 people. It has no field for culture, ancestry or birthplace, and this item must not invent one.

## Player experience

I cross the Arts Quad behind a woman walking a dog. A man on a bench looks up at the dog, follows it for two seconds and goes back to his notes. His friend never looks up. Later, on Lester Street, a car with a loud exhaust passes. Heads turn one after another, not together, and turn back once it has gone.

I walk up to two people talking. One meets my eyes, holds them for a moment and looks back at her friend. The other gives me one glance and then studies the ground beside my feet. I step closer than I should. Both now look at me, look away and look again. A third person sees me coming, takes out a phone and becomes very interested in it.

Good: I can tell what somebody is looking at by following their head. I can tell who likes company without a word or an icon. When I stand still in an empty street, nobody watches me. When something loud happens behind me, the faces ahead tell me where.

Bad: a whole crowd rotates like sunflowers; a head spins to its limit and sticks; somebody stares through a wall; a head snaps in one frame; a resident follows the player all the way round a circle; everybody from one background behaves the same; the person I am speaking to stares without a break or never looks at me.

There is no marker, meter, sound cue or prompt, and the player loses no control.

## Behaviour and numbers

Values marked "chosen" have no source and need play testing. Times are simulation seconds from `player.elapsed`, never frames. Angles are radians. Yaw follows the game: positive turns left. Pitch is positive upwards. Distances are metres between the resident's head and the target point unless a row says otherwise.

All chance below comes from `draw(...parts)`: the first number from `random` in `src/geo.ts`, seeded by the resident-model `seed` of `JSON.stringify(['gaze-and-attention', 1, ...parts])`. The 1 is the table version. Nothing uses `Math.random`.

### Who takes part

The look runs for every drawn resident body, nearest first, up to 48 on desktop and 30 on mobile. The crowd draws at most 43 and 26 today. That already includes visible Lester Street neighbours, because `crowd.reserved` gives up a crowd place for each. The further places (chosen) are for bodies drawn outside the crowd: extra district bodies, station staff, yard workers and people in the residence kitchen. Bodies past the limit keep their activity's head pose.

Each participant decides once every 0.25 s (chosen: faster than a person changes interest, and cheap). Participants are spread by `index modulo 15` across 60 fps frames, so 48 participants give at most ⌈48 ÷ 15⌉ = 4 decisions in a frame. Overdue decisions are taken oldest first, still at most 4 in a frame.

A feature's `update` runs after the crowd has posed its bodies. Decisions are made there, and the pose hook draws them one frame later. Timings below start from the first drawn frame.

### What can be looked at

|Kind|Pull|Full within, m|Nothing at, m|Chance|Look length, s|Rest before the same target again, s|
|---|---|---|---|---|---|---|
|`danger`: crash, fight, blow, somebody falling|100|40|64|1|2.4, renewed while it continues, up to 8|4|
|`talk`: the person they are speaking with|90 with the player, 40 between residents|3|5|1|see Conversation|0|
|`close`: the player or another person too close|70|1.1|1.4|1|see Too close|0|
|`loud`: a loud vehicle|60|20|45|0.80|1.2 + 1.4u|30|
|`odd`: a costume or other notable appearance|55 × n|6|14|see Costumes|see Costumes|20|
|`animal`: a dog or other animal|45 + dog feeling|5|14|see Dogs|see Dogs|20|
|`follow`: what several other people are looking at|40|8|12|the PNAS formula|1.5 + 1.0u|8|
|`pass`: a person or the player going by|30|2.4|4.35|see Eye contact|see Eye contact|once in an encounter|

The pulls are chosen as a rank: safety, then manners, then surprise, then curiosity. The game has no shot or explosion yet. Its owner can offer one as `danger`. Residents in conversation pull each other at only 40, so somebody too close or a loud car can interrupt. The `loud` lengths average 1.9 s, near the Finnish study's 1.92 s. The `follow` lengths average the PNAS 2.0 s. `u` is a fresh draw for that look.

Score of a target:

`score = pull × near × fresh × busy`, where `near = 1 − smooth(full, nothing, distance)`, with `smooth` from `src/geo.ts`.

- `fresh` is 0 when a look at that target ends and rises in a straight line to 1 over the rest time. A new target has 1.
- `busy` is 1 for walking, standing, talking and sitting idle, 0.5 for studying, dining, reading, serving and playing an instrument or game, and 0 for a person who is running, evacuating, fighting, sleeping, unconscious, down or dead. `danger`, `talk` and `close` ignore the 0.5 and obey the 0.

A target needs a score of at least 20 to win a look (chosen so that `pass` works only at close range). With `fresh` and `busy` at 1, the greatest distances are 35.3 m for `loud`, 10.7 m for `odd` with n 1, 9.8 m for `animal` with no feeling about dogs and 3.2 m for `pass`. With `busy` 0.5 a dog scores at most 22.5 and `pass` at most 15, so a student at a book may look at a dog but not at a passer.

The highest score wins. Ties go to the nearer target, then the lower ID. While a look is running, a new target must score 1.25 times as much as the current one (chosen to prevent flicker), and it waits for the current turn to finish. A `danger` target interrupts at once.

The chance is drawn once for each resident, target and arrival, with the key `[personId, targetId, kind, n]`. `n` counts that target's arrivals inside its outer distance since the resident became drawn. After a failed draw the target is ignored until it leaves that distance for 2 s (chosen).

A look starts after a delay of `0.15 + 0.40u` s, and `0.10 + 0.15u` s for `danger`. Both are chosen: near human reaction time, with enough spread that heads turn one after another.

### Seeing before looking

Before a look starts, call `perception.probe` with the resident's current head pose and one sample for the winning target. Pass the pose from perception's `observer`, so that sleep and blindness count, and not an ID, which rebuilds the whole population list. The sample is `{world: 'waterloo', revision: 0, points, sound?}`. It holds one `motion` point for a moving target or one `appearance` point for a still one, and the target's sound. A person who is walking or running carries the `walk` (6 m) or `run` (12 m) sound. If the probe fails, that target is skipped until the next decision and the runner-up waits until then too. So each decision makes at most one probe.

- If the target is visible, look at it.
- If it is only heard, look towards the middle of the reported 45° sector for at most 0.8 s (chosen). If the turned head then sees it, the look continues as a normal one.
- If neither, do nothing. A silent target more than 0.96 rad (55°) from where the head points is never seen, so the wider reach below serves sounds and heads that are already turned.

The point must not lie inside the target's own shell. A point inside a car is hidden by that car's own panels. Put it 0.15 m outside the nearest side at 0.90 m height. People never hide each other in perception. Indoor light can read 0, which leaves sight of movement at 4 m.

Probe again every 0.5 s during a look, in every second decision slot of that person. That check takes the slot's one probe. A first miss is forgiven, because a lamp post may hide the target. Two misses in a row, or 0.5 to 1.0 s, end the look. A target that leaves the world ends it at once.

### Head and eyes

Let `e` be the yaw from the body's facing to the target and `f` the pitch, both measured in the frame of the Chest bone after the activity pose, so a leaning body still aims correctly.

- Reach is |e| ≤ 1.30 with working eyes and |e| ≤ 1.05 with the head alone.
- Head yaw is at most 0.90, or 51.6°. The ragdoll already limits the head to 55° of twist. Head pitch runs from −0.45 to +0.35. The lower limit comes from [phone-in-hand](phone-in-hand.md). The upper one is chosen.
- With the eyes available, the head turns `H = min(0.90, 1.2 × max(0, |e| − 0.26))` in the direction of `e`, and the eyes take the rest. 0.26 rad is 15°, chosen from the small-shift range. At |e| = 1.30 they turn 0.90 and 0.40, which is the facial spec's eye limit. Check 3 lists more values.
- Without eyes, `H = clamp(e, −0.90, 0.90)`.
- Pitch uses the same division with a chosen 0.12 share for the eyes: `clamp(1.2 × max(0, |f| − 0.12), 0, limit)`. Without eyes the head takes `f` up to its limit.
- Between the reach and 1.92 rad (110°), only a heard `danger`, `loud` or `close` target turns the head to its limit, for at most 0.8 s. Beyond 1.92 rad nobody turns. This item never turns, moves or slows a body. Two existing turns stay: the resident in `crowd.hold` and any Lester Street neighbour standing within 5 m turn their whole body to the player. Their `e` is then near 0.

A turn lasts `T = 0.18 + 0.25 × |ΔH|` s, where ΔH is the change of head angle, and follows `smooth(0, T, t)`. A turn of 0.90 takes 0.405 s, in line with the measured 400 ms. The largest change, 1.80, takes 0.63 s. `danger` multiplies T by 0.6, with 0.12 s as the least. The return to the activity pose multiplies it by 1.5 (chosen). During a turn the end point follows the moving target. The eyes start at once, and the head starts 0.03 s later, inside the measured 25 to 40 ms. Without eyes the head starts at once.

The look replaces the activity's own head rotation by weight: `head = activity × (1 − w) + look × w`, where `w` is the same eased 0 to 1 value. The idle pose sways the head by up to 0.12 rad and the chest by up to 0.088, so `e` is measured afresh each frame. A retarget starts from the angles drawn in the last frame.

### Loud vehicles

The game has no loudness value or horn for traffic. The sound code plays every road car at a level of `0.042 + 0.156 × min(1, speed ÷ 14)`. Divided by its maximum, 0.198, that is `0.21 + 0.79 × min(1, v ÷ 14)`. This item uses:

`S = E × (0.21 + 0.79 × min(1, v ÷ 14)) + 0.35 × clamp(a ÷ 8, 0, 1)`

`v` is the vehicle's actual speed in m/s: `velocity` for traffic and the size of `drive.speed` for the player. `a` is forward acceleration in m/s², and for the player's car it is also the braking rate when that is above 6. `E` is the exhaust factor. A vehicle is loud when S ≥ 1.15. Its hearing radius is `min(64, 32 × S)` m, chosen so that S 2 equals perception's 64 m horn.

- Ordinary traffic has E 1 and accelerates at 1.5 to 2.44 m/s², so its greatest S is 1 + 0.35 × 2.44 ÷ 8 = 1.107. It never turns heads.
- One traffic car in 24 has a loud exhaust with E 2, or 6 dB more. Both are chosen. It is loud when `draw('exhaust', driverId) < 1 ÷ 24`. By script, 29 of the IDs 0 to 599 qualify, starting with 39, 49 and 83. A car keeps E 1 when `handling` in `src/road-contact.ts` calls it electric. By script that is 3 of the 21 traffic colours.
- Such a car is loud above 6.47 m/s. Lester Street is an 8.4 m/s lane, and drivers keep 0.822 to 1.042 of that, or 6.90 to 8.75 m/s. At 8.4 m/s S = 2 × (0.21 + 0.79 × 0.6) = 1.368 and the radius is 43.8 m. Over the whole range S is 1.199 to 1.408. At rest S is 0.42 and nobody looks.
- The player must hear what the residents hear. In `road` in `src/sound.ts`, multiply that car's `level` by E before `gain` is worked out. `level` then sets both the loudness and which four cars are heard. That code plays cars within 41 m of the player, and by the score rule no resident turns to a car beyond 35.3 m.
- The player's car is loud when driven hard. With 5.16 m/s² at 14 m/s, S = 1 + 0.35 × 0.645 = 1.226. At a steady 14 m/s, S is 1 and nobody turns. Every full brake is above 6 m/s², so braking is loud from 10.46 m/s upwards. The player's own car makes no engine sound in the game today. Until an engine-sound item adds one, send its sample without a sound, so only people who see it look.

A resident follows the loud car's nearest side. The look ends on time, or when the car leaves the reach. A horn, siren or skid from another owner enters as a sound through `offer`, with the hearing radius perception gives it.

Vehicle items can register an exhaust factor for a vehicle, and theirs wins. Accept 0.5 to 4 and ignore anything else.

### Dogs and other animals

Every visible animal is a target: walkers' dogs in `crowd.dogs.visible`, park dogs, the player's pet and any animal published by animal-behaviour-framework. The look point is the animal's head. `crowd.dogs.visible` gives only a ground position, so for those dogs aim 0.60 m above it (chosen: the model's head is 0.57 to 0.71 m up).

Let `D` be the `dogs` modifier from [personality-traits](personality-traits.md), from −60 to 60, and 0 while that item is unbuilt. For other species use 0.

- Pull is `45 + |D| ÷ 2`, from 45 to 75.
- Chance is `0.55 + |D| ÷ 200`, from 0.55 to 0.85. The base is chosen, slightly above the 51% who look at a person.
- With D ≥ 0 the look lasts `1.6 + 1.6u` s (chosen). With D < 0 it lasts 0.7 s and may repeat after 6 s, which reads as checking.
- A walker looks at their own dog with chance 0.10.

### Costumes and notable people

A provider gives each person a notability `n` from 0 to 1. festival-and-party-costumes and wardrobe owners supply it for clothes. Until one exists every person has 0 and only the test control can set it. Another owner's reason, such as blood on clothes, uses the same call.

For `n` above 0, blend the two published tables. The share who do not look is `0.49 − 0.21n`. The other outcomes at `n` = 1 are one 0.35 s glance 18%, two 0.35 s glances 0.5 s apart 9%, a 0.71 s look 14%, a 1.92 s look at the clothes 17% and a 1.94 s look at the face 14%. At `n` = 0 they are 46, 2, 2, 1 and 0%. Mix each row linearly. The 0.35 s glance is the median of the 1983 elevator study quoted there. The street study's own 0.06 s is under 4 frames and would look like a fault.

### Following other people's eyes

For a decision with no target of its own above 20, count `N`: residents inside 12 m whom this resident can see and who are looking, for their own reasons, at one same target. Someone who is only following does not count, so a chain cannot spread. The chance is `0.66 × N^1.38 ÷ (7^1.38 + N^1.38)`. N 1 gives 4.2% and 10 gives 41.0%. The new look aims in the same direction even if the follower cannot yet see the target. If the target is still unseen after 0.8 s, the look ends.

### The looking habit

People learn at home how much looking is polite. That is the cultural part of this item.

Every resident has one habit: `open`, `brief` or `lowered`. "Lowered" means that looking down before a stranger is good manners in that home. It is not sadness, guilt or dishonesty, and nothing may treat it so.

- Draw `h = draw(key, 'habit')`. Below 0.30 is `open`, below 0.80 is `brief` and the rest is `lowered`. The shares are chosen: a short glance is the usual behaviour in the study.
- `key` is the household ID for partners, parents, children and grandparents, so a family shares its habit. It is the person's own ID for housemates, lodgers and people recorded only as residents.
- By script, over 2,493 people this gives 715 `open`, 1,256 `brief` and 522 `lowered`.
- The shares are the same for everybody. The code must never read a name, language, appearance, clothing, address, workplace, faith or birthplace.
- When newcomer-and-cultural-community-life or another owner records a person's own habit, that record wins for that one person. It never spreads.

### Contact style

`c = clamp(I + A, 0, 1)`, where `I` is `personality-traits.interest(personId)` and falls back to the resident-model's base `personality.interest`. `A` is +0.08 for `open`, 0 for `brief` and −0.12 for `lowered` (chosen: a habit nudges a person).

- **avoid**: c < 0.25.
- **brief**: 0.25 ≤ c < 0.75.
- **meet**: c ≥ 0.75.

By script, with the base interest, 604 people avoid, 1,309 are brief and 580 meet. Of the 647 families with at least two related members, 478 contain more than one style. All three habits occur in all three styles.

|Person|I|Habit|c|Style|
|---|---|---|---|---|
|Nora, p0003|0.766562|brief|0.766562|meet|
|Alex, city 100064|0.737482|brief|0.737482|brief|
|Kiran, city 100063|0.599615|lowered|0.479615|brief|

### Eye contact in passing

The `pass` target covers the player and other residents. The chance that a resident looks is 0.20 for avoid, 0.50 for brief and 0.85 for meet. Weighted by the counts above it is 50.9%, against 51% in the study.

- **avoid**: one 0.35 s glance. If the player comes within 2.4 m, the head then turns 0.35 rad away from them and 0.15 down until they have passed.
- **brief**: one 0.35 s glance. In 1 case of 13 there is a second one 0.5 s later.
- **meet**: one 0.35 s glance. In 15% of cases it is a look of 0.71 s instead. That is 3.0% of all passings, equal to the study's 2% longer looks and 1% stares.

With eyes available, a 0.35 s glance uses the eyes alone up to 0.40 rad and adds the head only beyond that. Without eyes the head turns by at most 0.20 rad, so the glance stays small.

An encounter begins when the other person comes within 4.35 m and ends when they have been beyond 6 m for 5 s (chosen, so that circling earns no look each lap).

### Somebody too close

`close` begins when the player, or another person who is not with them, has stayed within 1.10 m horizontally and 1.56 m vertically for 1.0 s without a conversation. The 1.56 m is the current game's limit. The 1.0 s is chosen so that brushing past does not count: a pass 0.60 m to the side crosses 1.84 m of that circle, or 0.95 s at the player's 1.93 m/s walk. It ends when the distance has been above 1.40 m for 0.5 s. Members of one household do not trigger it in each other.

First everyone looks at the person's face. Then:

|Style|First look, s|Then|After 12 s|
|---|---|---|---|
|meet|3.3|away 1.0, back 3.3, repeating|away 4.0, back 1.0|
|brief|1.0|away 2.5, back 1.0, repeating|away 5.0, back 0.35|
|avoid|0.35|away 4.0, back 0.35, repeating|stays away|

"Away" is 0.35 rad from the person towards the front of the resident's own body, or to a drawn side when |e| is under 0.10. `lowered` and `avoid` also look 0.15 rad down. The 3.3 s is the measured comfortable length. The other values are chosen to show three different people within five seconds.

The resident does not step back, speak or call for help here. `watch` reports `close` with its duration, and reactions-to-player decides.

### Conversation

`talk` covers the resident in `crowd.hold`, the Lester Street household conversation, and pairs of residents. `city.talk` accepts only residents in `crowd.selected`, never bodies drawn by an activity. Until the facial item's `setTurn` names groups, a pair is two still crowd residents in the `talk` pose within 2 m of each other (chosen: the three standing pairs in `crowd.ts` are 1.3 to 1.5 m apart). The lower ID speaks first, and the speaker changes every `4 + 4u` s (chosen).

The share of time spent on the partner's face is:

|Habit|While speaking|While listening|
|---|---|---|
|open|0.64|0.91|
|brief|0.54|0.875|
|lowered|0.44|0.84|

The ends are Haensel's medians and the middle row is their average. Add `0.2 × (c − 0.5)`, then clamp to 0.30 to 0.95.

Each look at the face lasts `L = 3.3 × (0.8 + 0.4u)` s, from 2.64 to 3.96 with a mean of 3.3. Each look away lasts `L × (1 − share) ÷ share`. Looks away use a random side from a fresh draw, 0.30 rad across and 0.10 down. A look away that would last under 0.35 s is skipped and its time is added to the next one.

A resident talking with the player is speaking between the `started` and `ended` notices of the built voice-pipeline for their ID (`subscribe`). With sound off, or for a line with no recording, no `started` notice comes. Then count from the moment the line appears: words ÷ 2.5 s, chosen near a normal 150 words a minute, and at least 1 s. After that they are listening.

### Shy people and their phones

A resident is shy when `personality-traits.has(id, 'shy')` is true. The accepted spec counts 149 such people. Until it is built, use a base interest below 0.06, which by script is 138 people, 117 of them aged 13 or older.

When the player comes within 2.4 m of a shy resident, has been seen by them and is not talking to them, the resident takes refuge in a phone. The refuge starts once in an encounter.

1. The person gives one 0.35 s glance.
2. The phone comes up over 0.30 s, as in the phone-in-hand spec, in the right hand, at the pose of the held-props `phone` profile. The head goes down to −0.45 and stays centred.
3. Every 5 to 8 s (`5 + 3u`, chosen) there is one 0.35 s glance at the player if they are still within 4.35 m. The head returns to the phone.
4. The phone goes away over 0.30 s once the player has been beyond 4.35 m for 1.5 s, or 20 s after it came out (chosen).

This replaces `pass` and `close` for that person. If the player starts a conversation, the phone goes away first, and the resident then uses the `talk` rules with their own low share.

The phone is a display prop and not an item. `Grips.begin` accepts only a unit from the inventory, and residents own no phone units, so this item must not create any. Clone the `Mobile` mesh from `ctx.city.devices.mobile` once it has loaded. Reach with `playLayer` (kind `held`, right-arm mask) and `setTargets`, using the profile's patch. At most 4 refuge phones exist at once on desktop and 2 on mobile (chosen: 6% of 43 is 2.6 people). The person must be 13 or older, as 2,189 of the 2,493 are, and have a free right hand: nothing in `Grips.inspect(id)`, and `owns(body, 'HandR')` false. Dog leashes and satchels use the left.

If the hand is busy, the person is too young, the model has not loaded, the layer is refused or the limit is reached, use the plain form: look down 0.45 rad and 0.35 rad away from the player for the same time.

A walking resident keeps the same speed and route. When phone-use-behaviours is built, ask it for the refuge with the reason `shy`. It then owns the phone, the hand and the walking speed, and this item only supplies the glances.

## States and edge cases

A participant is in one of these states:

|State|Leaves when|
|---|---|
|`idle`|a target wins a decision|
|`noticing`|the delay ends, or the target fails its probe|
|`turning`|T has passed|
|`holding`|the length ends, sight is lost twice, or a stronger target wins|
|`returning`|1.5 T has passed|
|`refuge`|the phone rules end it, or `danger` or `talk` begins|
|`owned`|another system releases the head|

**Who wins the head.** From strongest to weakest: physics and falling; fights, blows, flight and evacuation; paired and held actions, door use and tool use; personality tells and mood gestures while they play; this item; the activity pose. Before writing, check `owns(body, 'Head')` from the character-animation layers and the `controlled` flag. `owns` is true for a layer of any kind, including the lowest, `personal`. This item therefore writes the head bone directly and registers no layer of its own. When another system has the head, stop writing at once and go to `owned`. Afterwards start a new decision from the drawn pose. The moods spec's embarrassed turn and scared look-around count as owners.

**Greeting wave.** Keep the existing 1.72 s wave. During it the waved-at player is a `talk` target, and the wave's own head yaw of up to 0.364 rad is removed so the two do not add.

**Losing the target.**

- A target that goes behind a wall or a closed door ends the look within 1.0 s.
- A target that crosses behind the resident is dropped at the reach of 1.05 or 1.30. The head returns past the front.
- When a dog, car or resident is recycled for another, its ID or generation changes and the look ends.
- When the target person falls, `danger` replaces the old look.

**The player.**

- In a car the player is not a `pass` or `close` target. The car can be `loud`.
- Invisible, in a cutscene, asleep or in a reduced aerial view: the player is no target.
- Lying down, crouching or on another floor: use the real head point. The 1.56 m vertical limit still applies to `close`.
- Two or more people too close: look at the one who came closer first, and switch at the next look away.

**Light and weather.** Perception already shortens sight in the dark, rain, snow and fog. A loud car is still heard.

**Crowds.** For `pass`, consider only the 3 nearest people.

**Children.** A child aged 12 or under uses the same rules with every `animal` and `odd` chance raised by 0.15, to at most 0.95 (chosen).

**Blind residents.** A person whose perception pose says `blind` never looks at a face or follows a look. They turn towards a sound for up to 0.8 s only when an owner has marked that as their habit.

**Time.**

- A pause freezes every timer, because they use simulation time.
- After a step longer than 0.5 s, a place change or a time skip, finish or drop running looks without playing them.
- A resident who becomes drawn starts in `idle` with a delay of `0.5u` s.
- Hidden behind the camera: keep the state, make no probes and draw nothing.

**Saving.** Nothing is saved. Style, habit and exhaust are recomputed from the same keys, and a loaded game starts everybody in `idle`.

**Failures.**

- A probe that throws counts as not seen. Never fall back to seeing through walls.
- No facial item: use the head-only rules.
- A provider that throws or returns a value out of range is ignored for that call and reported once. A `watch` listener that throws is removed. Listeners are called after all heads are decided.
- The feature host has no partial start. An error in any feature's `setup`, or a `requires` ID that is not installed, stops every feature and the game does not load. `setup` must therefore catch its own errors, remove what it installed and return a service whose calls answer `undefined` or `missing`. The crowd's 4.35 m look then stays.
- An error in `update` stops only this feature and those that require it. If perception stops, the host stops this item too. In both cases the old look returns, and every hook, look and phone is gone within one frame.

## Interfaces

Code goes in `src/things/gaze-and-attention/`: `thing.ts` for the feature, `targets.ts` for the table and scores, `style.ts` for habits and styles, `aim.ts` for angles and timing, and `refuge.ts` for the phone. Tools and checks go in `tools/things/gaze-and-attention/`.

**Uses**

|Item|State|Call|Without it|
|---|---|---|---|
|perception|built|`probe(pose, sample, time)`; `listen(id, filter, fn)` for danger notices|cannot run|
|resident-model|built|`resolve('city', n)`, `forBody(body)`, `get(id)` for age, household, role and interest|a person who cannot be resolved uses style brief|
|character-animation|built|`owns`, `playLayer`, `setTargets`|cannot run|
|held-props-and-grips|built|the `phone` profile, `Grips.inspect`|cannot run|
|voice-pipeline|built|`subscribe` for `started` and `ended`|cannot run; silence uses line length|
|facial-expression-and-speech|spec only|`setGaze(id, request)` with an owner token, serial, target or avoidance, and expiry; `release(token)`; turns from `setTurn`|head only, pairs as above|
|personality-traits|spec only|`interest`, `has(id, 'shy')`, `modifiers(id).dogs`|base interest and the fallbacks above|
|phone-use-behaviours|no spec|refuge request|this item's own phone rule|

Put the five built items in `requires`. Never list an unbuilt one, because an unknown ID stops the whole game, and `ctx.get` reads only required IDs. Whoever builds one of the last three adds its ID and connects the call.

A danger notice from perception holds a time, what was seen, and the kind and 45° sector of what was heard, but no position and no source ID. Aim at the nearest entry of `crowd.encounters.active` that the resident can see, or else at the heard sector. Ignore notices of door sounds.

**Provides**, through the feature service that others read with `ctx.get('gaze-and-attention')`:

- `look(id)`: state, kind, target ID, head yaw and pitch, time since the start, and whether it is at the player. animal-behaviour-framework needs the yaw. Return `undefined` for a person who is not drawn.
- `watch(id, fn)`: start and end of each look, for noise-and-visibility-profile and reactions-to-player. It returns a removal function.
- `offer({id, kind, world, point(time), sound?, pull?, until})`: adds something to look at, such as a street performer, a horn or a firework. An unknown kind, world or number returns `invalid` and is reported once. `pull` is limited to 0 to 100 and `until` to 60 s ahead. It returns `{update, withdraw}`.
- `request(id, {owner, serial, target | avoid, seconds, rank})`: asks one person to look, for the 0.84 s look in door-handling, the 0.56 s turn in property-access-and-keys and the 0.300 s one in the tour guide job. `rank` is `task`, scoring 80, or `talk`. The normal reach and head limits apply. Each owner's serial must be its last one plus 1. It returns accepted with a token, or `stale`, `busy`, `missing` or `invalid` with no change. An unknown `rank` is `invalid`. The owner vouches for the target, so a request needs no sight test, and other residents may follow it.
- `style(id)`: habit, contact value and style, for greetings.
- `registerNotable(fn)`, `registerLoudness(fn)`, `registerHabit(fn)`: providers described above. Each returns a removal function. A habit provider answers for one exact person ID and never for a household or group.

A look caused by sound alone gives only the direction, never who made it.

**Existing code that changes**

|Place|Change|
|---|---|
|`src/crowd.ts`, pose pass|Add an optional `look` hook after `npc.pose` and `reactionPose`. Bodies with `controlled` set are skipped before that point, as now. From milestone 3, when the hook is set, skip the block that adds up to 0.65 rad of yaw and the wave's head yaw. Until then the old look stays for anybody without a look of this item. Both blocks stay as the fallback. The moods spec asks for its own hook at the same place: call this one first.|
|`src/crowd.ts`, everything else|Unchanged: routes, stepping aside at 2.71 m, body turn for `hold`, selection and dogs.|
|`src/things/level-of-detail/residents.ts`|Call the same hook in its `update` for the extra district bodies inside the participant limit.|
|`src/neighbours.ts`, `src/home-life.ts`, `src/yard-life.ts`, `src/response-view.ts`|Call the hook after each person's pose and after the lines that then set `Head.rotation.x`.|
|`src/sound.ts`, `road`|Multiply `level` by an optional `traffic.exhaust?.(driver)`. The factor sits on `Traffic`, because the sound stage can be rebuilt. Reach traffic through `worlds.get(crowd)` in `src/things/resident-model/live.ts`, as perception does.|
|Counter staff, game partners, instructors and drivers with staged head movements|Unchanged while their own action runs. They count as owners of the head.|

A search for `Head.rotation` finds no other look at the player. `tests/city-life.test.mjs`, `dog-walk.test.mjs`, `campus-lamp.test.mjs` and `park-transit.test.mjs` build a crowd with no hook and must keep every result. `tests/audio-system.test.mjs` must pass with no exhaust set.

**Test controls.** On localhost with `?qa`, expose `walk.gaze`. Nothing in it is saved, so a reload clears it and each check sets its own values. An unknown name or ID throws.

- Milestone 1: `spawn(kind, x, z, {sound?})` places a plain target at head height and returns `move` and `remove`. `only(ids)` limits decisions to these residents, and a pair then needs both. `force(id, {delay, draw, chance})` overrides inputs for one person: `draw` replaces every draw and `chance` only the chance of looking. `eyes(mode)` is `head` or `fixture`, where the fixture records each `setGaze` call and returns ideal eyes. `sight('live' | 'fixture')` chooses between the installed perception service and `walk.perception.service()`, because walls added with `walk.perception.scene` exist only in the second. `state(id)` and `trace(on)` give states, scores, probes and angles. `enable(on)` switches between this item and the old look. `view(from, to, degrees)` renders from a separate camera.
- Milestone 2 adds `force` fields `dogs` and `busy`, `notable(id, n)`, `exhaust(driverId, E)`, `sound(kind, x, y, z)`, which emits an event with a sound and no visible point through the installed service, and `bodies(places)`, which stands up to 12 test residents at given places and facings.
- Milestone 3 adds `force` fields `style`, `habit` and `speaking`. Milestone 4 adds `shy`, `age` and `hand`. Milestone 5 adds `cost()`, the time and probes for each frame.

Remove all of it from the public build.

## Coverage

|Group|Where|How it is reached|
|---|---|---|
|Crowd walkers, talkers, seated, dining, counter and browsing residents|all streets, paths, plazas, shops and rooms|crowd pose hook, up to 43 on desktop and 26 on mobile|
|Station and train riders|platforms and trains|the same hook; angles are measured from the seat, and glass uses perception's rules|
|Household actors: Ivo, Maya, Nora and Bea|Lester Street homes and yard|neighbour hook; they are not crowd residents|
|Extra district bodies|two circles of 76 m radius, centred on (18, 67) and (165, −352)|level-of-detail hook, inside the limit|
|Yard workers, residence kitchen and party, station staff|their own places|yard-life, home-life and response-view hooks, inside the limit|
|Staff and players of games|labs, cafés, gym, west lawn|their activity owns the head; between actions they use the hook where they are crowd residents|
|Drivers|traffic and parked cars|driver-and-passenger-animations. This item only reads the vehicle.|

|Target|Source now|Later source|
|---|---|---|
|Loud vehicles|1 in 24 traffic cars and the player's own hard driving|vehicle items|
|Animals|walkers' dogs, park dogs and the player's pet|animal framework species|
|Costumes|none; the test control only|festival-and-party-costumes and wardrobe owners|
|Danger|strikes, shoves, thrown objects, crashes and falls from perception and encounters|shots, explosions and fires from their owners|
|People|the player and every participant|the same|

All 2,493 population members and every generated city resident get a habit and a style from the same formula. The look works wherever the crowd draws a person.

## Art direction

This item adds no model, texture or asset file, so 0 MB. Only a refuge phone draws anything: the existing phone model and materials, at most 4 at a time.

The head turns about the neck with the hair, hat and glasses attached. The chin does not enter the collar or a scarf at pitch −0.45, and no gap opens at the neck at yaw 0.90. If a garment clips there, lower the limit for that garment through its owner.

Every detail level shows the same head yaw and pitch. The unbuilt crowd-rendering spec carries gaze in its samples.

## Milestones

```json
[
  {"title": "Heads turn to a target and back", "goal": "Add the attention service, the crowd hook, sight tests, aiming, limits and timing, with one test target and requests. The crowd's old look stays for everybody else."},
  {"title": "Loud cars, dogs, costumes and trouble draw looks", "goal": "Score real targets, add loud exhausts that the player also hears, follow other people's looks, and stagger and end every look."},
  {"title": "Eye contact depends on the person", "goal": "Give every resident a household looking habit and a contact style, and use them in passing, in conversation and when somebody stands too close, in place of the old look."},
  {"title": "Shy residents hide in their phones", "goal": "Shy people take out a phone or look down when the player approaches, glance now and then, and put it away afterwards."},
  {"title": "Every resident in every place, within budget", "goal": "Cover households, riders, staff, extra bodies and both cities, keep all detail levels alike, and prove the cost, the clean fallback and the long run."}
]
```

## Acceptance checks

I worked out every number here from the code and data, and tested the named points against the collision map by script. I ran no check and saw no place. Every `walk.gaze` control arrives with the milestone named under Test controls. Other `walk` calls exist today.

**Common setup**

- The runner is `node tools/things/gaze-and-attention/check.mjs --case N --out DIR`, delivered by milestone 1. It uses `prime` and `settle` from `src/things/capture-harness/browser.mjs`, with the case fields `when: '2026-09-17T17:03:00-04:00'`, `seed: 12345` and `sky: 'Clear'`. Do not replace only `Date.now`: the harness also fixes the other clocks, timers and saved weather. Load `?qa` at 960 × 540 with a device scale of 1.
- Step with `walk.step(1/60)`. One step is 16.67 ms, and a timing passes within one step. `walk.go` accepts a blocked point in `?qa`, so fail the check if `walk.info()` then says `blocked` or `wet`. Save a PNG for each view and a JSON file of the trace.
- Place F, Arts Quad: `walk.go(45.899, 42.648, 5.341593, 0.22)`. Alex, 100064, stands at (46.57, 42.16) facing yaw 2.2. Kiran, 100063, stands at (45.34, 42.96) facing yaw −1.06.
- Place T, beside Alex: player at (46.57 − sin 2.8, 42.16 − cos 2.8) = (46.235, 43.102), facing Alex with yaw −0.341593. The distance to Alex is 1.000 m and Alex's e is +0.600. Kiran is 0.906 m away with e = −0.668.
- Place G: `walk.go(48.9, 45.2, 1.13989, 0.2)`, chase distance 2.7 m. The two talk about 4 m ahead.
- Place R, open grass in the same quad: `walk.go(52, 46, 0, 0.2)`. Rings of 2 m and 3 m round it are clear.
- Place L, Lester Street: `walk.go(461.62, −688.55, −0.32, 0.17)`. Nora is at (462.8, −689.15). The nearest lane passes (452.49, −683.79), 10.29 m from the player.
- Wide view W: `view` from (53.57, 10.54, 49.16) to (46.57, 6.54, 42.16), 72° vertical field.

1. **Milestone 1, player camera: one clear turn.** At T, use `only` for Alex, `force` with delay 0, and eyes `head`. Place a `loud` target at Alex's head height, 3 m away at e = +0.60, which is (46.57 − 3 sin 2.8, 42.16 − 3 cos 2.8) = (45.565, 44.987). The trace gives the measured e, the activity yaw and w. With an activity yaw of 0, T is 0.18 + 0.25 × 0.60 = 0.33 s, w is `smooth(0.1667 ÷ 0.33)` = 0.508 after 10 steps, which gives 0.305 rad, and 1 after 20 steps. At every step the drawn yaw must equal activity × (1 − w) + e × w within 0.005, with T worked out from the traced ΔH. At step 20 the head must point within 0.05 rad of the target. Capture steps 0, 10 and 20. From the last one a reviewer must be able to point to the target.
2. **Milestone 1, wide view: the look ends.** From W, remove the target of check 1. The return takes 1.5 × 0.33 = 0.495 s, or 30 steps. After 31 steps the head must equal the activity pose within 0.001 rad. Alex's root position and heading and the walkers' routes must be equal, to the bit, to a run with `enable(false)`.
3. **Milestone 1, edge cases: limits and walls.** (a) Call the aim function by itself with e = 0, 0.26, 1.00, 1.05, 1.06, 1.92, 1.93 and π and a heard `loud` target. Head-only yaw must be 0, 0.26, 0.90, 0.90, then 0.90 for at most 0.8 s at 1.06 and 1.92, and no turn at 1.93 and π. With eyes, e = 0.26, 0.60, 1.00 and 1.30 must give head and eye pairs of (0, 0.26), (0.408, 0.192), (0.888, 0.112) and (0.90, 0.40). (b) At T, a silent `loud` target 3 m from Alex at e = 1.25 must earn no look. It is outside the 0.96 rad field of view even when the idle pose sways towards it. With a sound it must earn one. (c) Call `sight('fixture')` and `walk.perception.scene({layers: [{id: 'wall', kind: 'wall', axis: 'z', at: 43.6}]})`, which puts a wall between Alex and the target of check 1. Made silent, that target must start no look. Add the wall during a look: the look must end within 1.0 s. (d) Move a sounding target round Alex at 1 rad/s for three turns: the yaw must never leave ±0.90 and must never change by more than 0.10 in a step.
4. **Milestone 1, ownership.** During a held look, start a blow, a `gesture` layer on the head and a ragdoll, one in each run. The look must stop writing on the same step. Send `request` with an old serial, a missing person, a non-finite point and an unknown rank: expect `stale`, `missing`, `invalid` and `invalid` with no movement. With `enable(false)`, 30 s at L must give the same head angles for every walker as revision 89bf1f55. Load with `?qa&gaze=fail`, which makes `setup` throw: the game must load with the old look.
5. **Milestone 2, player camera: a loud car.** At L, wait for the first car in the near lane within 60 m along the road that is not electric. The lane's spacing gives one about every 20 s. Call `exhaust(id, 2)` and force `chance` to 1 for all residents. From the traced `velocity`, S must equal the formula, between 1.199 and 1.408 while the car keeps its lane speed. Each participant within 35.3 m who can see or hear it must start a turn 0.15 to 0.55 s after their first eligible decision, follow the car and turn back. If no crowd resident is in range, place three with `bodies`. The `level` that `road` passes to `setGain` must be 2.00 times its E 1 value at that speed. With E 1, S is at most 1.107 and no resident may look at the car.
6. **Milestone 2, wide view: a dog and a costume.** View from W. Place a test animal at (45.565, 44.987), 3 m from Alex, and then a person target with notability 1 at the same point. Use Alex alone with `dogs` 0, and run each 200 times with arrival counts 0 to 199. Expect 200 × 0.55 = 110 looks at the animal, within ±21, and 200 × 0.72 = 144 looks at the costume, within ±19. Both margins are three standard deviations. Save a W picture of each.
7. **Milestone 2, choosing.** Run the scoring function by itself. Expect a greatest distance of 35.3, 10.7, 9.8 and 3.2 m (±0.05) for `loud`, `odd`, `animal` and `pass`. A look at a dog at 3 m, scoring 45, switches to a loud car at 12 m, scoring 60, after the current turn, because 45 × 1.25 = 56.25. A look at a costume at 55 does not, because 55 × 1.25 = 68.75. With `busy` 0.5 the dog scores 22.5 and a passer 15. Danger at 100 interrupts in the middle of a turn. `offer` with the kind `ghost` must return `invalid`.
8. **Milestone 2, edge case: following without a chain.** Use the pure function with N = 0, 1, 5, 10 and 43 and expect 0, 0.042, 0.255, 0.410 and 0.610 (±0.001). Then, with the player at F, use `bodies` to stand one test resident at R and 11 on the 3 m ring, all facing the middle. Use `request` to make the middle one look at a point behind a wall in `sight('fixture')`. With `draw` 0 for everybody, the 11 may follow. The trace must show N = 1 for each of them and never more. All 11 must return within 0.8 s of the end of their turn, because the target stays unseen.
9. **Milestone 2, trouble behind the player.** At G, call `sound('crash', 68.57, 7.6, 42.16)` with `only` for Alex and Kiran. The point is 19.9 m from the player and behind the camera. Both residents hear it due east, in sector 2, whose middle is 90°. Kiran must turn to −0.51 ± 0.10 rad, starting 0.10 to 0.25 s after the notice plus one decision period of 0.25 s, and must return within 0.8 s of the turn's end. For Alex that sector is 2.512 rad away, beyond 1.92, so Alex must not turn. No name, position or handle of the source may appear in `look`.
10. **Milestone 3, player camera: three people, three ways.** At T, use Alex alone with delay 0 and force the styles meet, brief and avoid in three runs. The look begins after 1.00 s, plus at most 0.25 s for a decision. Measure from the end of the turn. Expect first looks of 3.3, 1.0 and 0.35 s and looks away of 1.0, 2.5 and 4.0 s, each ±1 step. During the look away the yaw is 0.60 − 0.35 = 0.25. Record 12 s of video for each run at 60 fps. A reviewer who has not read this spec must put the unlabelled videos in order from most to least comfortable with the player.
11. **Milestone 3, wide view: two people at once.** At T with no forcing, view from W. Alex and Kiran both have style brief, with c 0.737482 and 0.479615. Both must look at the player, Alex with e +0.600 and Kiran with e −0.668. Kiran's looks away must include 0.15 rad down and Alex's must not. Then step back along the same line to 2.40 m from Alex, (45.766, 44.421), which is 1.52 m from Kiran. No `close` look may remain after 0.5 s plus the return time.
12. **Milestone 3, counts and fairness.** Over all 2,493 people, expect 715, 1,256 and 522 for open, brief and lowered, and 604, 1,309 and 580 for avoid, brief and meet. Nora must get c 0.766562 and meet. Every related member of a household must share one habit. Then give everybody a random other name, language, appearance, workplace and address, and keep the ID, household ID, role and base interest: all 2,493 results must be identical. Register one personal habit and check that exactly one person changes.
13. **Milestone 3, passing.** Run the decision function for 1,000 passers at 2 m for each of the three styles, with arrival counts 0 to 999. Expect 200 ± 38, 500 ± 48 and 850 ± 34 looks, which are three standard deviations. Then stand still 3 m from Alex at (45.852, 45.073) for 120 s with `only` for Alex: at most one encounter look may happen.
14. **Milestone 3, conversation.** At F, open a real conversation with `walk.city.talk` and Alex's entry in `walk.crowd.selected`. Alex's body turns to the player, so e is near 0. Alex's speaking share is 0.54 + 0.2 × 0.237482 = 0.5875 and the listening share is 0.875 + 0.0475 = 0.9225. Hold each condition for 600 s of simulated time with `force` `speaking`. The measured share must be within 0.05 of each, single looks at the face must last 2.64 to 3.96 s, and speaking must have the lower share. Close the conversation: the player's `talk` look ends within one step. Then watch the pair from G for 60 s: Alex must look at Kiran at e = −0.053 and Kiran at Alex at e = +0.066.
15. **Milestone 4, player camera: a phone comes out.** Force `shy` on Alex and start 5 m away at e = +0.70, (46.57 − 5 sin 2.9, 42.16 − 5 cos 2.9) = (45.374, 47.015). That line is clear for 8 m. The one at +0.60 is blocked from 4.35 m. Walk towards Alex. Inside 2.4 m expect one 0.35 s glance, then a phone in the right hand over 0.30 s and head pitch −0.45 ± 0.02. In pictures before, during and after, the phone must touch the palm and the face must point at it. Glances must come 5 to 8 s apart. Step back beyond 4.35 m: 1.5 s later the phone goes away in 0.30 s and nothing is left in the hand. The inventory must hold no new unit.
16. **Milestone 4, wide view: a crowd with shy people.** Use `bodies` to stand six residents on the 2 m ring round R, facing the player at R, all forced to `shy` and age 30. Five seconds after the first glance, 4 phones must be out on desktop, and 2 with the mobile setting. The others must look down 0.45 and away 0.35. Walkers must keep the same positions as without the rule. View from W.
17. **Milestone 4, edge cases.** Repeat check 15 with `hand` busy, age 12, a refused layer, a `danger` event while the phone is up, a conversation started while it is up, and the resident removed while it is up. The first three must give the plain form. The danger look must start within 0.25 s plus one decision. After each of the last three, no phone, layer or cloned mesh may remain.
18. **Milestone 5, every kind of place.** Visit F, L, the UW station at `walk.go(44, −425, −0.96, 0.19)`, Waterloo Park at `walk.go(388.976, 421.801, 1.570796, 0.2)`, the east side at `walk.go(1404, 415, 0, 0.17)`, and one shop with counter staff. Add downtown Kitchener at `walk.go(3840, 2050, 0, 0.17)` if it loads by then. If it fails with "Unavailable destination", report that. For each, save a player view, a wide view and 60 s of trace. Every drawn resident inside the limit must have a state. At L that includes Nora. Nobody may be in `turning` for more than 0.63 s. No look other than `danger`, `talk`, `close` or `refuge` may last longer than 3.2 s plus its turns.
19. **Milestone 5, detail levels.** Hold Alex at yaw 0.60 and stop time. Move the player to 10, 20 and 40 m, because the crowd uses a cheaper pose beyond 19 m. The head yaw read from the drawn matrices must stay within 0.01 rad. Repeat with full detail forced. In cropped pictures of each pair a reviewer must see the head point the same way.
20. **Milestone 5, cost.** Run outside the capture harness, which replaces `performance.now`. First measure on the reference laptop: one probe, and one frame with 48 participants at G and in the busiest place from check 18, for 60 s with moving crowd and traffic. The chosen limits are 0.60 ms at the 95th percentile and 0.35 ms on average, with at most 4 probes in a frame. They are not measured. The perception spec measured 0.05 ms at the median and 0.10 ms at the 95th percentile for an older pair of probes, and allows 0.40 ms for a pair. If four probes alone pass 0.40 ms, probe fewer in a frame and lengthen the 0.25 s period. Draw calls and triangles must be equal with the item on and off when no refuge phone is out. The whole frame must stay within the project's 20 ms at the 95th percentile.
21. **Milestone 5, long run and clean exit.** Run 30 minutes of simulated time at G with random walking from seed 12,345. The stored state must not grow after the first 5 minutes, no head value may be non-finite, and no resident may look at the same `pass` or `loud` target twice within its rest time. Then, with 3 looks and 1 phone active, call `enable(false)`: within one frame all looks and phones must be gone and the old look must be back. Call `walk.things.restart()`: states begin at `idle`, styles are the same as before and no hook is installed twice.

**What still needs the running game**

- Run all 21 checks. Only 7 and 12, and parts of 3, 8 and 13, need no live game.
- Count pedestrians' head turns, delays and glance lengths in Red Dead Redemption 2 and Grand Theft Auto V footage, frame by frame. Adjust the start delay and the 1.5 return factor if they differ by more than a third.
- Listen for how often a loud car passes. By script 535 cars start at 17:03, so about 22 are loud.
- Look at yaw 0.90 and pitch −0.45 on every hairstyle, hat, scarf and hood for clipping.
- Judge by eye the chosen 0.20 rad head glance, 1.25 switching factor and threshold of 20.

## Out of scope

- What a resident says or does after looking: reactions-to-player, onlookers-and-helpers and residents-reactions-to-animals.
- Eyes, eyelids, brows and mouth: facial-expression-and-speech.
- What a person can see or hear: perception.
- The player's own head: head-look-at. A sign that the player has been noticed: noise-and-visibility-profile.
- Greetings, nods, bows and smiles: social-gestures-and-greetings.
- Phones used for their own sake: phone-use-behaviours.
- Costumes, new car models, horns and engine sounds: their own items.
- Drivers' and passengers' heads: driver-and-passenger-animations.
- Stepping aside, stopping to look, and near misses: pedestrian-yielding-and-near-misses and the crowd items.
