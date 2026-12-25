# Drunk and high residents

## Summary

Every resident aged 19 or over can be sober, loosened, tipsy, drunk, very drunk, high or hung over. The state comes from drinks and cannabis that the resident really had, or from a repeatable plan for their evening where no bar or party item supplies drinks yet. It changes how they stand, walk, balance, talk, judge risk, fight and flirt. The number of affected people peaks on Thursday, Friday and Saturday nights, is higher close to bars and student housing, and falls to almost nobody by 09:00. The heaviest drinkers of the night then carry a hangover, which is visible at 9:00 lectures. The player's own drunkenness belongs to other items.

## References

I could not play video or run the game here. The game timings below come from GIF files that I decoded into still frames and read by eye, so each is accurate to about two frames. Compare them with the finished motion in the running game.

- [Arthur swinging his arms beside Lenny, Red Dead Redemption 2](https://tenor.com/view/arthur-morgan-jumping-arthur-morgan-lenny-summers-arthur-morgan-drunk-gif-9792857615036059894), 8 February 2024, 39 frames at 25 fps. The fist crosses the belt at frame 14 (00:00.560) and again at frame 30 (00:01.200), which is one large arm swing in 0.64 s. The widest reach is at about frame 19 (00:00.760), 0.20 s after the first crossing. Take the size and pace of loose arms.
- [Arthur and Lenny in the bar, Red Dead Redemption 2](https://tenor.com/en-AU/view/rdr-rdr-2-red-dead-redemption-arthur-lenny-gif-18123645824449840946), 4 October 2024, 271 frames at an average of 30 fps, of which I viewed every second frame. Arthur is upright at frame 88 (about 00:02.93) and leans furthest at frame 124 (about 00:04.13), where the shot ends. The lean therefore lasts at least 1.2 s in one direction. Take a slow sway.
- [Arthur lurching, Red Dead Redemption 2](https://tenor.com/view/rdr2-arthur-morgan-youll-never-take-me-alive-drunk-you-will-never-catch-me-gif-23756354), 11 November 2021, 40 frames at 10 fps. He is last upright at about frame 9 (00:00.900) and lowest at about frame 15 (00:01.500), a drop of 0.6 s. He stays low until at least frame 31 and no recovery is shown, so the recovery below is chosen.
- [Blood alcohol content](https://en.wikipedia.org/wiki/Blood_alcohol_content), read 24 December 2026. It gives the Widmark estimate, distribution volumes of 0.71 L/kg for men and 0.58 L/kg for women, and elimination of 0.015 to 0.020 g/dL per hour. Take the whole blood alcohol model.
- [Canadian standard drink poster, CCSA](https://www.ccsa.ca/sites/default/files/2025-05/CGAH-Standard-Drinks-Poster-en.pdf), May 2025, known from a search summary. A standard drink holds 13.45 g of alcohol, as in 341 ml of 5% beer.
- [Annual alcohol assessment, Penn State](https://bpb-us-e1.wpmucdn.com/sites.psu.edu/dist/2/1872/files/2025/11/2024-2025-Annual-Alcohol-and-Drug-Assessment-Report.pdf), 27 October 2025, known from a search summary. It gives 31.5% of students drinking on Thursday, 54.4% on Friday and 56.7% on Saturday, with means of 3.45, 4.77 and 5.14 drinks. The summary does not say whether non-drinkers are in the percentage. Take the shape of the week.
- [Drinking patterns of first-year students](https://pmc.ncbi.nlm.nih.gov/articles/PMC3364328/), 1 July 2012, abstract read. Of 588 students, 53% were in two low-drinking groups. Take a wide spread between people.
- [Canadian Cannabis Survey 2024](https://www.canada.ca/en/health-canada/services/drugs-medication/cannabis/research-data/canadian-cannabis-survey-2024-summary.html), known from a search summary. Cannabis was used in the past 30 days by 17% of people. Take the share of users.
- [Gait at 0.11% breath alcohol](https://pmc.ncbi.nlm.nih.gov/articles/PMC9637089/), 5 November 2022, abstract read, 100 people. Men turned their feet out more and women took wider steps. Take both changes. Resident records hold no sex, so everybody gets half of each.
- [Obstacle avoidance after drinking](https://pmc.ncbi.nlm.nih.gov/articles/PMC2955582/), 23 September 2010, abstract read, 13 people. Reactions were 180 ± 20 ms slower after the last drink. Take the 180 ms delay.
- [Alcohol and speech, Hollien and others](https://doi.org/10.1121/1.1413751), 1 December 2001, abstract read. Speech slows and has more repeats and breaks as intoxication rises. Loudness is not among the main changes, so the louder voice below is chosen.
- [Alcohol hangover and sleep](https://pmc.ncbi.nlm.nih.gov/articles/PMC5499928/), 29 June 2017, 578 students. Hangovers ended a mean of 18.4 hours after the last drink. Take that.

## Player experience

At 23:30 on a Friday outside a bar, one person walks an ordinary line and another drifts slowly from one side of the sidewalk to the other. The second person's arms swing wide. Every so often they tip, catch themselves with two quick steps and carry on as if nothing had happened. Someone standing beside a wall rocks gently. If the player speaks to them, they take a moment to turn, answer too loudly, repeat themselves and lose the thread. Someone who is high does not lurch. They walk slowly, look at things for too long and answer quietly after a gap.

The player learns who is drunk only by looking and listening. No icon, name tag, meter or colour appears. If the player bumps a drunk person, that person lurches. If the player hits one, a normally timid person may swing back, and the swing starts late. Somebody who is slightly drunk is friendlier and may pay a compliment. Somebody who is very drunk is not a romantic option, and the game does not offer one.

At 9:00 the next morning, almost nobody sways. Some students sit with their heads down, rub a temple and ask the player to keep their voice down.

A good version is restrained: people are slightly off, each at their own rhythm, and most of the street is sober. A bad version has a street rocking in time, comic hiccups, people sliding with planted feet, lurches into traffic, or a drunk person at 10:00 on a Tuesday for no reason.

## Behaviour and numbers

### Alcohol in the blood

Blood alcohol `B` is in grams per decilitre (g/dL). It is computed from doses and the game clock. It is never stepped frame by frame, so a wait, a jump or a reload gives the same result as living through the time.

- One dose of `A` grams raises `B` by `A ÷ (10 × 0.645 × mass)`. The 0.645 L/kg is the mean of the two published volumes, because residents have no recorded sex.
- Mass by the record's build is slight 58 kg, narrow 64, medium 74, broad 84 and full 90. A record without a build uses 74 kg. The masses are chosen as ordinary adult weights.
- A dose enters evenly over 30 minutes (chosen). Elimination is 0.018 g/dL per hour, inside the published range, and stops at 0.
- One standard drink of 13.45 g raises `B` before elimination by 0.0360 for slight, 0.0326 narrow, 0.0282 medium, 0.0248 broad and 0.0232 full.
- `B` is clamped to 0–0.30 g/dL for storage. Everything visible is already at its strongest at 0.15.

Solve `B` minute by minute from the first dose, adding the part absorbed in that minute, subtracting 0.0003 and clamping at 0. Interpolate linearly inside a minute. Cache the curve for a resident until a dose is added.

Grams in a drink are `ml × strength × 0.789`. The shipped recipes leave `abv` as null for alcohol, so use this table when it is null. The strengths are chosen as common label values.

|Recipe|Drink|Strength|Grams in the whole serving|
|---|---|---:|---:|
|`tall-1`|Lager, 473 ml|5.0%|18.66|
|`tall-2`|Dark beer, 473 ml|5.5%|20.53|
|`tall-3`|Cider, 473 ml|5.0%|18.66|
|`tall-4`|Pale ale, 473 ml|5.5%|20.53|
|`pint-1`|Light lager, 568 ml|4.0%|17.93|
|`pint-2`|Amber ale, 568 ml|5.0%|22.41|
|`pint-3`|Stout, 568 ml|4.2%|18.82|

A food `Dose` carries the volume of the whole serving in `ml`, so multiply by `numerator ÷ denominator`. Its `grams` field is the mass of drink swallowed and must never be used as grams of alcohol. A strength of exactly 0 is not alcohol. A dose is alcoholic when its `profile` is `alcohol`, and water when it is `water`. The dose does not name its recipe, but the `portion` notice that carries it does, in `key`. An unknown recipe with the `alcohol` profile and a null strength counts as 5.0% and is reported once in the log.

### Levels

|Level|Name|`B` from|to below|
|---:|---|---:|---:|
|0|sober|0|0.02|
|1|loosened|0.02|0.05|
|2|tipsy|0.05|0.08|
|3|drunk|0.08|0.13|
|4|very drunk|0.13|no upper limit|

A value on a boundary belongs to the higher level. The limits are chosen, guided by published stage ranges that I read only in a search summary, and 0.08 is also the Canadian criminal driving limit. Levels are used for yes or no rules. Everything visible follows the smooth strength `i = clamp((B − 0.02) ÷ 0.13, 0, 1)`, so crossing a level never makes a visible jump. `i` is 0 at 0.02, 0.231 at 0.05, 0.462 at 0.08, 0.846 at 0.13 and 1 at 0.15.

### Cannabis

Cannabis strength `c` runs from 0 to 1. Each session has a peak of 0.5, 0.75 or 1.0.

- **Smoked or vaped:** rises linearly from 0 to its peak over 20 minutes, holds to 45 minutes and falls linearly to 0 at 3 hours.
- **Edible:** stays at 0 for 45 minutes, rises to its peak at 2 hours 15 minutes, holds to 3 hours and falls to 0 at 6 hours.

These times are chosen inside ranges from search summaries: for smoking, a peak at 15 to 30 minutes and an end at 1 to 3 hours; for edibles, a start at 30 minutes to 2 hours and an end at 4 to 8 hours. Sessions add and clamp at 1. Below 0.10 a person is not high, from 0.10 they are mildly high, from 0.50 high and from 0.85 very high.

### Hangover

Let `P` be the highest `B` of the night. The starting severity is `clamp((P − 0.06) ÷ 0.09, 0, 1)`, and it is 0 when `P` is below 0.08. It is therefore 0.222 at a peak of 0.08 and 1 at 0.15. The hangover shows only after `B` drops below 0.02. It holds its starting severity until 12 hours after the last drink and falls linearly to 0 at 18.4 hours. The 12 hours are chosen.

Each full serving of water drunk after the last alcoholic drink multiplies the severity by 0.85, for at most three servings, so the lowest factor is 0.614. Call the current value `h`.

### What changes on the body and in behaviour

`i` is alcohol strength, `c` is cannabis strength and `h` is hangover severity. Unless a source is named, the values are chosen so that level 1 is barely visible and level 4 is plain from 15 m.

|Property|Rule|At `i` = 1|At `c` = 1|At `h` = 1|
|---|---|---:|---:|---:|
|Side-to-side sway of the trunk|±(0.09 `i` + 0.02 `c`) rad over 2.4 s|0.09|0.02|0|
|Front-to-back sway|half the side sway over 3.8 s|0.045|0.01|0|
|Walking speed factor|(1 − 0.20 `i`)(1 − 0.12 `c`)(1 − 0.12 `h`), never below 0.70|0.80|0.88|0.88|
|Drift from the route|±0.35 `i` m over 6.4 m of walking|0.35|0|0|
|Extra step width|0.05 `i` m|0.05|0|0|
|Extra foot turn-out|0.07 `i` rad each|0.07|0|0|
|Arm swing size|× (1 + 0.5 `i`)|1.5|1|1|
|Head pitch, forward|0.06 `c` + 0.30 `h` rad|0|0.06|0.30|
|Chest pitch, forward|0.12 `h` rad|0|0|0.12|
|Delay before reacting|0.18 `i` + 0.12 `c` s|0.18|0.12|0|
|Speech pace|(1 − 0.20 `i`)(1 − 0.15 `c`)|0.80|0.85|1|
|Loudness|+6 `i` − 2 `c` − 4 `h` dB|+6|−2|−4|
|Judgement|1 − 0.60 `i` − 0.25 `c`, never below 0.30|0.40|0.75|1|

The 2.4 s sway is twice the 1.2 s lean counted in the bar scene. The doubling is chosen, because the shot ends before he returns. The 0.18 s delay is the published value. With alcohol and cannabis both at 1 the speed product is 0.704, which stays above the floor, and judgement would be 0.15, which the floor raises to 0.30.

Each person gets a fixed sway phase and drift phase from the seeded draws below, so neighbours never rock together. Drift follows distance walked and not time, so a stopped person does not slide.

The fastest sway is 0.09 × 2π ÷ 2.4 = 0.236 rad/s, or 0.0039 rad in a 1/60 s frame. The fastest lurch below adds 0.0125 rad. The total of 0.0164 rad stays under the limit of 0.05 rad per frame in moods-and-emotions. That limit covers ordinary motion. It does not cover the 0.1 s fade after a blow, where a full lurch and sway of 0.39 rad eased out over six frames moves up to about 0.10 rad in one frame under the blow's own stagger.

### Lurches

A walking person at level 3 or 4 lurches after a distance walked, not after a time. The mean distance falls linearly from 25 m at `i` = 0.462 to 10 m at `i` = 1. Each gap is the mean multiplied by a seeded value from 0.7 to 1.3. A person who is only high never lurches.

|Time from the decision|What happens|
|---|---|
|0 s|The side is final. The trunk starts to tip, eased in and out. The event `lurch` is sent.|
|0.60 s|The trunk reaches 0.30 rad to that side and the body is 0.25 m off its line. The fall of 0.6 s is counted from the lurch reference.|
|0.60–0.75 s|The outer foot catches the weight and the pose holds.|
|0.75–1.65 s|Two quick steps bring the body and trunk back. The 0.90 s is chosen.|

Route speed is halved for the whole 1.65 s. A lurch cannot be cancelled by the person. A blow or a held pose cancels it and fades it out over 0.1 s. A fall or vehicle that takes control of the body ends it at once, because a controlled body stops being posed. A level 3 or 4 person who is touched by the player or a jogger starts a lurch away from the contact at once, unless one is already running. This applies to standing people too. Touch means a gap of 0.72 m or less (chosen), just outside the 0.69 m at which `separateContacts` in `src/crowd.ts` already moves the player out of a standing resident. The lurch adds no push of its own. If the player has stepped into the space, the body's return waits at 0.69 m from the player. This item never knocks anybody to the ground. It sends the event with `strength` equal to `i`, and stumble-and-balance may turn it into a fall.

**Safe ground.** Before a drift or a lurch, test the offset position with the same barrier and floor checks the crowd already uses for avoidance. The offset is allowed only when the whole path to it is free, the floor differs by less than 0.23 m, and it is at least 0.50 m from a traffic lane, water, a stair or a platform edge. If it fails, try the other side for a lurch, and halve the drift until it passes. If neither works, only the trunk moves. Walls, glass and closed doors block the offset. On stairs and in doorways drift is 0 and lurches wait.

### Manner and speech

From level 2, or from `c` 0.50, or from `h` 0.35, the person's answer to "What are you up to?" keeps today's sentence and adds one line below. Today that choice exists only when the resident's trust in the player is 0 or more. Nora and the other three Lester Street residents use the separate household conversation in `src/neighbours.ts`, which has no such choice, so they get no added line. Which of the three lines is used comes from a seeded draw for that person and night. If several apply, the order is very drunk, drunk, high, tipsy, hung over.

|State|Lines|
|---|---|
|Tipsy|"We only meant to have one." / "I love this song. Is there a song?" / "Good night so far. Really good."|
|Drunk|"Hey. Hey! Do I know you?" / "Sorry, sorry. What was the question?" / "I'm walking home. I think it's this way."|
|Very drunk|"I'm fine. The ground is doing a thing." / "Wait. Wait. I had a point." / "Don't, don't tell my roommate."|
|High|"Sorry, I was looking at that light." / "Give me a second. What did you say?" / "Have you ever really looked at a streetcar? A train. Whatever it is."|
|Hung over|"Could you talk a bit quieter?" / "Never again. I say that every week." / "I just need water and a dark room."|

Slurring is never spelled into the text. It comes from pace, pauses and repeats in the wording. The head turns to the player after the reaction delay. Today only people walking a route, or with the action `counter` or `browse`, look at a player within 4.35 m. The delay applies to that look, and to the turn that a held walker or standing talker makes when a conversation opens. A high person holds their gaze on whatever they were looking at for 1.5 s more before turning, at `c` 0.50 or above. A hung-over person with `h` of at least 0.35 lifts one free hand to a temple every 20 to 40 s: 0.4 s up, 1.6 s held and 0.5 s down (chosen).

### Judgement

`judgement(id)` is 1 for a sober person. Other items multiply their caution by it, for example the smallest traffic gap a person accepts. `overLimit(id)` is true when `B` is at least 0.08 or `c` is at least 0.50. This item makes no crossing, driving or crime decision itself. In this item judgement shows as the slower reaction and the lines.

### Fighting

Willingness to fight changes by a number of points on the 0–100 scale that fight-or-flight-response uses.

- Alcohol adds `25 × i ÷ 0.6` up to `i` = 0.6, then falls linearly to 0 at `i` = 1. It is 0 when sober, 25 at its peak, and 0 for somebody too drunk to square up.
- Cannabis subtracts `15 × c`.
- A hangover subtracts `10 × h`.

The sum runs from −25 to +25. The shape and sizes are chosen. Until fight-or-flight-response is built, add points ÷ 100 to the person's `resolve` only where `respond` in `src/encounters.ts` compares it with 0.47. `respond` runs for a blow, a vehicle and a saved injury being restored, so read the points only when its `blow` argument is true. The other uses of `resolve`, the 0.55 + 0.3 × `resolve` s wait and the length of the fight, keep the unchanged value. The counter-punch starts later by the reaction delay. Its contact window, reach and damage do not change. Drinking never makes a resident attack the player without a cause.

### Flirting and consent

`flirt(id)` is a multiplier for willingness to flirt. It rises linearly from 1 at `i` = 0 to 1.6 at `i` = 0.40, stays at 1.6 to `i` = 0.462 and is 0 from level 3. For a person who is only high it is 1 up to `c` = 0.50 and 0 from there. For a hung-over person it is `1 − 0.5 h`.

`canConsent(id)` is false at level 3 and above, at `c` of 0.50 or more, or at level 2 together with `c` of 0.25 or more. This is stricter than the "strongest level" that dating-and-romance asks for, and that is intended. When it is false, `flirt` is 0 for every asker and an open romantic exchange ends politely. A person under 19 always returns `flirt` 0 from this item.

Until dating-and-romance is built, the only visible effect is that a level 2 person with `flirt` above 1.3 and an `interest` above 0.5 adds "I like your jacket, by the way." once per night to a friendly or returning conversation. It opens no choice and changes no relationship.

### The plan for an evening

Bars and parties do not serve residents yet. Until an owner supplies real drinks, each eligible resident has a plan for the night. A night is named by its evening date and runs from 12:00 to 12:00.

All draws are the first `random` value from `src/geo.ts`, seeded by resident-model `seed` of `JSON.stringify(['intoxication-states', 1, personId, night, name])`. The draw for never drinking uses `'always'` as its night. A person below 0.22 on that draw, named `abstain`, never drinks (chosen). `personId` is the resident-model ID and never the crowd's number. A crowd number such as 100063 is only an alias. `resolve('city', 100063)` gives the real ID, which for a bench or standing talker is built from `seat`, its position and its angle in `src/things/resident-model/sources.ts`. Every function here also accepts a crowd number and resolves it first.

|Group|Who|Sun|Mon|Tue|Wed|Thu|Fri|Sat|
|---|---|---:|---:|---:|---:|---:|---:|---:|
|Student|19 or over with duty `student`, or 19–29 in a `nonFamilyShared` household|0.08|0.05|0.07|0.10|0.30|0.50|0.52|
|Young|other people of 19–34|0.08|0.04|0.05|0.07|0.14|0.30|0.32|
|Middle|35–54|0.07|0.03|0.04|0.05|0.09|0.20|0.22|
|Older|55 or over|0.06|0.03|0.03|0.04|0.06|0.13|0.14|

|Mean drinks|Sun–Wed|Thu|Fri|Sat|
|---|---:|---:|---:|---:|
|Student|2.5|3.5|4.8|5.1|
|Young|2.0|2.8|3.8|4.1|
|Middle|1.6|2.0|2.6|2.8|
|Older|1.4|1.5|1.8|1.9|

The student row follows the Penn State shape. The other rows are chosen to be lower. The rules run in this order.

1. Stop if the person is under 19, never drinks, or has a duty other than `student` and a shift that ends after 18:00. Shifts are minutes from midnight, and a night shift is stored past 1,440, for example 1,320 to 1,800, so it counts. A worker in a shared household uses the student row but still obeys this rule. A shift is taken as every day, because the record names no days.
2. The chance is the table value ÷ 0.78, multiplied by the place factor below and capped at 0.90. Halve it on Sunday to Thursday when a shift starts before 08:00. The person drinks if the draw `go` is below the chance.
3. The number of standard drinks is `round(mean × (0.4 + 1.2 × count))`, at least 1.
4. A student starts at 20:30 plus 120 minutes × `start` and drinks every 30 minutes. Anyone else starts at 18:00 plus 150 minutes × `start` and drinks every 45 minutes. Round the start down to a whole minute.
5. Leave out any drink after 01:00, and stop before a drink that would take the peak above 0.15 g/dL.

The last drink is fully absorbed by 01:30. From 0.15 g/dL it takes 7.5 hours to fall by 0.135, which gives 0.015 at 09:00. A planned drinker is therefore always at level 0 by 09:00. A resident with real drinks beyond the plan may still be drunk then, and that is correct.

**Place factor.** On Thursday, Friday and Saturday it is 1.6 for a walker whose route passes within 120 m of a licensed bar or pub, a student residence or a licensed student lodging house. Otherwise it is 1. It is decided once from the whole route, never from the walker's current position, so nobody changes state by walking past a bar.

**Cannabis plan.** The draw `user` decides once for all nights: 0.28 of the student and young groups, 0.17 of the middle group and 0.08 of the older group. A user has a session with probability 0.30 on Sunday to Wednesday and 0.45 on Thursday to Saturday. It starts at 19:00 plus 240 minutes × `cannabis-start`. It is smoked when `kind` is below 0.70 and edible otherwise. The draw `strength` gives a peak of 0.5, 0.75 or 1.0 in equal thirds. Shares are chosen around the survey's 17%. The rule against shifts applies here too.

**Placeholders.** A crowd walker without a full record uses the age in the resident-model placeholder, which is 18 to 65, or 5 to 17 for duty `school`. The other placeholder values are the same for nearly everyone: duty `office`, work `offsite`, no shift and no build. A person aged 19 to 29 counts as a student if their duty is `student`, or if their work is `offsite` and their route or seat lies within 600 m of (46.57, 42.16). The audit lists them as inferred.

## States and edge cases

- **Transitions.** The states change only with the clock and with doses. The visible strength moves toward a new value over 2 s after a jump or a forced state, so nothing snaps.
- **Both states at once.** Alcohol and cannabis are computed separately and combined by the table. A hangover shows only when `B` is below 0.02. A person who starts drinking again loses the visible hangover from 0.02.
- **Real drinks replace the plan.** When a real dose arrives, planned drinks after that instant are dropped for that night. Planned drinks before it stay. An owner such as a bar or party can call `supply(id, night)` in advance to remove the whole plan for that person. An owner that stops early returns its undo and the plan resumes from that moment without the drinks already in the past.
- **Duplicates and late results.** Dose keys are unique, so a repeated key is ignored. A dose with an instant in the past is inserted at that instant. A dose more than 24 hours old or later than the current instant is refused and logged once.
- **Under 19.** The plan never gives a minor alcohol or cannabis. A real dose from another item still counts, because crime-fake-ids needs it.
- **Clock.** A wait or a sleep recomputes from the doses. Moving the clock backward in a test does the same. On the nights when daylight saving changes, intervals use instants, so elimination uses the real hours.
- **Encounters.** While an encounter, fall, ride, seat transfer or controlled body owns a person, sway, drift and lurches stop within 0.1 s, or at once if the body is controlled, because then the crowd poses nothing. They return over 0.5 s afterwards. The fight points and the delay are read once, when `respond` decides on a blow.
- **Sitting and leaning.** A seated person sways with chest and head at half size and never drifts. A person holding a cup or a leash keeps that hand. The temple gesture needs a free hand and otherwise does not start.
- **Conversation.** State is read when the greeting is made. A line on screen does not change while the panel is open. The wary greeting always wins and gets no added line. A first meeting keeps its introduction.
- **Weather and season.** Cold, rain and snow do not change any value here. Those items add their own posture and speed. The plan does not change by season. On 31 December every group uses its Saturday row (chosen).
- **Death and injury.** A dead, critical or unconscious resident has no visible effect. Their curve still runs.
- **Saving.** Save only real doses as `{key, person, instant, grams or cannabis, water}` in this feature's own store. Drop entries older than 48 hours. Keep at most 4,000 and drop the oldest first (chosen). save-state sets no size limit that I found, so milestone 1 must measure the size and write time of a full store. Plans are never saved, because the same date gives the same plan. `accepts` checks only that the data is `{doses: [...]}`. The feature then drops invalid entries one by one as it loads. If `accepts` checked each entry, the feature host would refuse the whole record and protect it, and nothing new would be saved. A record with an unknown version is protected in the same way: the game starts with no real doses, and new doses last only for that session.
- **Failure.** In the feature host, one feature that throws in `setup` stops every feature, and a missing required feature does the same. `setup` here must therefore catch its own errors, remove every hook it has installed, log the error once and return a service for which everybody is sober. The crowd then behaves as today. An error in `update` stops this feature and the features that require it, and no others. The test switches in `source` stand in for a missing food service or clock: without food, plans still work, and without a clock, everyone is sober. Stopping the feature removes sway and speed within 0.1 s and undoes mood changes. A result from a stopped run is ignored by its run number.

## Interfaces

### Module

Code goes in `src/things/intoxication-states/`: `curve.ts` for the pure formulas, `plan.ts`, `places.ts`, `motion.ts`, `lines.ts` and `thing.ts`. Tools go in `tools/things/intoxication-states/`. There are no exported assets. The feature requires `resident-model`, `game-clock`, `character-animation` and `food-and-drink-items`, which are all built. The host has no optional requirement: `ctx.get` throws for any ID that is not in `requires`. Add moods-and-emotions, fight-or-flight-response and the others only when they are built, or let them read this item.

**Which time.** Compute "now" from `ctx.clock.current()`, as `Date.UTC(year, month − 1, day) + (minute − offset) × 60,000`. This is the time the player sees. Do not use `now()` of the `game-clock` service for it: a test pin moves only the displayed time and leaves the service where it was. Food doses are stamped with the service time. The two agree in ordinary play. Use `at(instant)` of the service for the date, `phase` and `teachingWeekday`.

### What it provides

- `read(id)` returns frozen `{alcohol, level, strength, cannabis, hangover, inferred}`. An unknown ID returns the sober value.
- `visiblyDrunk(id)` is true from level 3. Staff refuse service on it.
- `judgement(id)`, `overLimit(id)`, `flirt(id)`, `canConsent(id)` and `fightPoints(id)` return the values above.
- `speech(id)` returns the pace factor and loudness change. When moods-and-emotions is present, pace factors multiply and decibels add.
- `gait(id)` returns `strength`, `cannabis`, step width, turn-out, arm size, sway and drift for state-driven-gaits.
- `dose(id, {key, instant, grams})`, `dose(id, {key, instant, cannabis, kind})` and `dose(id, {key, instant, water})` record a real intake. `grams` is alcohol, `cannabis` is the session's peak, `kind` is `smoked` or `edible`, and `water` is a number of full servings. The answer is `recorded`, `duplicate`, `stale`, `future`, `unknown` for a person it cannot resolve, or `refused` for any other shape or kind. Each refusal is logged once.
- `places.add(id, position, hours)` registers a licensed place for the place factor and returns an undo.
- `supply(id, night)` removes the plan and returns an undo.
- `attend(id)` returns `1 − 0.4 h`, a multiplier for going to a morning class.
- `forecast(placeId, instant)` returns the expected number at each level among people whose route passes that place.
- `subscribe(event, listener)` delivers `level`, `lurch` and `hangover` once each with the person and instant. A listener that throws is caught and logged, and the others still run. An unknown event name throws at registration.

### What it uses

|Need|Source|Fallback now|
|---|---|---|
|Drunk stride, wider steps, arm size|state-driven-gaits reads `gait(id)`. It has only a wishlist entry|this item adds sway and arm size as a `personal` layer and leaves the leg stride unchanged. Step width and turn-out wait for that item|
|Mood changes|moods-and-emotions `modify(id, owner, multipliers)`: excited × (1 + 0.6 `i`), embarrassed × (1 − 0.7 `i`), angry × (1 + 0.4 `i`), scared × (1 − 0.5 `c`). It has a spec and no code|no mood change|
|Real drinks|food-and-drink-items `subscribe({}, listener)`, keeping `portion` notices whose `dose.actor` is a resident. The service is built, but today only the player eats or drinks through it, so no resident dose ever arrives|the plan, and `dose` in tests|
|Bars and house staff|pub-and-bar-interiors, by wishlist entry, gives place, opening hours and door staff|the two places listed under Coverage|
|Shop sales|liquor-beer-and-cannabis-stores drink records. It has a spec and no code. A sale is not an intake, so it adds nothing until the drink is taken|none needed|
|Cannabis intake|no owner exists for residents. eat-and-drink or food-and-drink-effects should call `dose`|the cannabis plan|
|9:00 lectures|uw-course-timetable is built, but its release is marked `ready: false`, so it holds no classes. campus-room-registry is built too, but its release has no revision, so its status is `unavailable` and it cannot name teaching rooms|08:30 to 10:20 on days when the clock's `teachingWeekday` is not null, in a fixed list in `places.ts`. The list starts with MC 2065 and MC 2066, whose bounds are in `src/math-theatres.ts`. Seated people of 19 to 29 there count as students|
|Fight decision|fight-or-flight-response, which has a spec and no code. It needs one extra named part in its nerve sum, `drink`, read from `fightPoints(id)`|the comparison in `respond`|

### Who decides

- fight-or-flight-response decides what a threatened person does. This item supplies points only.
- An active encounter, damage or ragdoll always owns the body. state-driven-gaits owns the legs once it exists, and this item then stops adding arm size and sway while the person walks.
- Moods multiply route speed as well. The two factors multiply and the final product is held at 0.70 or above by this item. Drunk posture is added to a mood posture up to level 2. From level 3 this item claims `posture` from moods. Two layers cannot add on the same joint, because the later one is refused as `occupied`. Whichever of the two items is built second must therefore put both postures in one shared trunk layer.
- Ordinary avoidance runs after the drift and has the last word on position.
- The player is never affected. food-and-drink-effects and impairment-effects own the player.

### Hooks in shipped code

- `src/crowd.ts` `tick` gets three optional hooks. One before `sample` changes route time by `(factor − 1) × dt`, as moods-and-emotions describes. One after `sample` and before avoidance adds the side offset to the position everyone reads, so punches, talking and shadows use the drawn body. One after `npc.pose` starts or updates the layer, which first shows on the next frame. moods-and-emotions, which is not built, plans the first and third as well. If they exist by then, share them.
  - Only selected people get these hooks. Route time feeds the stride, so slowing it slows the steps as well.
  - A standing person keeps the same `x` and `z` between two runs of `find`. Add the offset to a stored base position, or it grows every frame.
  - The route itself is not moved. A dog on a leash, the trail host and `crossingUsers` still read the route line, so an owner walking a dog gets no drift or lurch offset, only the trunk motion.
- `src/neighbours.ts` `update` gets the same optional hook after each Lester Street resident is posed. Nora and the other three are never in `crowd.selected`, so no crowd hook reaches them. They stand still, so they need the layer only.
- `src/things/level-of-detail/residents.ts` draws the people beyond the crowd's limit inside its district, with its own bodies and route samples. It gets the same position and layer hooks in milestone 6. Until then those people look sober.
- `src/encounters.ts` `respond` gets an optional function that returns points and delay. With no function it decides as today, so the tests that build `Encounters`, `Crowd` or `Connections` keep their results. These are `campus-lamp`, `city-life`, `dog-walk`, `driver-return`, `encounters`, `free-roam`, `park-transit`, `phillip-exit` and `recovery` in `tests/`, and the tests in `damage-model`, `door-handling`, `held-props-and-grips` and `physics-and-ragdoll` in `src/things/`. `character()` is not changed.
- `src/connections.ts` `ask` gets an optional extra line after today's reply, passed to `show` as a second entry. The voice still speaks only today's sentence, because `turn` takes one line. The jacket line joins the greeting in `talk` in the same way.
- **Layers.** character-animation refuses a second layer with the same token on one body, and lets only one layer drive a joint. Use one `personal` layer, `intoxication-states/trunk`, on Spine, Chest and Head. Its `sample` adds sway, lurch, head pitch and chest pitch together. Use a separate `gesture` layer, `intoxication-states/temple`, for the arm, and `intoxication-states/arms` for the arm swing. The trunk total is shared over the three joints.
  - `sample` returns the final joint rotation and not a difference. Read the joint's present rotation inside `sample` and multiply this item's angle onto it.
  - Layer time is the actor's own pose time, which is `p.elapsed` plus an offset per resident. Take the phase from it.
  - A refused layer is tried again on the next frame. Do the 0.1 s fade inside `sample` and then stop the layer.

Nothing is deleted or moved. New English text goes through localized-text-system. Untranslated French goes in `tools/things/localized-text-system/fr-CA-pending.json`.

### Hooks for the items that depend on this one

|Item|What it uses|
|---|---|
|social-house-party, social-bar-night, event-oktoberfest-festhallen, event-kitchener-ribfest|`supply`, `dose`, `read`, `forecast`|
|job-bartender, bar-counters-and-taps, liquor-beer-and-cannabis-stores|`visiblyDrunk` before a sale|
|huether-hotel, abe-erb-15-king-south, king-north-47-49-nightlife, the-pub-on-king, phils-grandsons-place|register the place with `places.add(id, position, hours)` for the place factor|
|game-beer-pong|`dose` for each losing drink and `judgement` to widen a throw|
|crime-fake-ids|`dose` for a minor and `read`|
|nightlife-behaviour, event-crowd-behaviour|`forecast`, `subscribe`, `speech`|
|dating-and-romance|`canConsent` and `flirt`|
|street-crossing-behaviour, ambient-resident-crime, traffic-driver-ai|`judgement` and `overLimit`|

### Test controls

Milestone 1 delivers `walk.intox` in the `?qa` page. Later milestones extend it.

- `force(id, {alcohol, cannabis, hangover} | null)` sets the values for one resident at once, without the 2 s easing. `dose` calls the service's own function. Forced values last until `reset()` or a reload, and are never saved.
- `phase(id, 0)` sets the sway, drift and lurch phases to zero. `lurch(id, side)` starts one lurch. `noLurch(id, on)` blocks them.
- `resolve(id, value | null)` replaces the encounter's `resolve` for one resident.
- `plan(id, night)`, `curve(id, instant)` and `trace()` report without changing anything.
- `source(name, on)` switches `clock`, `food`, `moods`, `places` or `plan`. Any other name throws. With `plan` off, nobody has planned drinks or cannabis.
- `failNext()` stores a mark in session storage, so that the next start or reload fails once after its first hook. `state()` returns `running` or `inert`, and the hooks installed.
- `view(position, target, fov)` renders once from a separate recording camera. `detail('auto' | 'full')` sets the existing `window.courtDetail.full`. `cost()` returns the feature's own summed milliseconds in an ordinary page. `enable(on)` and `reset()` do what they say. `reset()` also removes test doses.

## Coverage

The item covers every resident-model person of 19 or over, on the streets, in rooms and on terraces, across the whole map. No object is placed. Residents who are not drawn cost nothing until they are read.

I ran a script with the rules above over `public/assets/population.json` on 24 December 2026, with the place factor at 1. The file has 2,493 people, of whom 1,899 are 19 or over: 251 student, 403 young, 810 middle and 435 older. A second, separate script gave the same table. Crowd walkers, seated people and room visitors are not in this file, so the table does not count them. This is one drawn week in September 2026. The five numbers in a cell are people at levels 0 to 4 among that night's drinkers.

|Night|Drinkers|Standard drinks|21:00|23:30|03:00|09:00|Hung over at 09:00|
|---|---:|---:|---|---|---|---|---:|
|Sun 13|77|136|54, 22, 1, 0, 0|66, 6, 4, 1, 0|76, 1, 0, 0, 0|77, 0, 0, 0, 0|3|
|Mon 14|40|80|28, 12, 0, 0, 0|31, 6, 1, 2, 0|38, 2, 0, 0, 0|40, 0, 0, 0, 0|2|
|Tue 15|58|124|43, 15, 0, 0, 0|42, 10, 5, 1, 0|56, 1, 1, 0, 0|58, 0, 0, 0, 0|3|
|Wed 16|80|148|64, 16, 0, 0, 0|63, 13, 4, 0, 0|80, 0, 0, 0, 0|80, 0, 0, 0, 0|1|
|Thu 17|138|375|99, 34, 4, 1, 0|77, 29, 18, 13, 1|115, 12, 8, 3, 0|138, 0, 0, 0, 0|23|
|Fri 18|337|1,169|194, 111, 28, 4, 0|162, 73, 59, 36, 7|257, 29, 32, 19, 0|337, 0, 0, 0, 0|92|
|Sat 19|349|1,275|201, 114, 33, 1, 0|161, 59, 75, 48, 6|251, 33, 40, 25, 0|349, 0, 0, 0, 0|115|

Of the 23 people hung over on Friday 18 September, 20 are in the student group. Friday is the main morning for hangovers at 9:00 lectures, because Saturday and Sunday have none.

**Places.** The current map names two licensed places that this item can use: Molly Bloom's Irish Pub, block 39606016, at about (377, −324), and the Huether Hotel, block 150152669, at about (1496, 356). Molly Bloom's is stored as a `retail` block and the Huether as a `hotel`, so a search by building kind finds neither. List them by block number. Measure the 120 m from the block's outline. `campus.json` holds 38 blocks of kind `dormitory`. The licensed student lodging houses come from student-lodging-houses when it is built. The rest of the 32 bars and 22 pubs in the pub-and-bar-interiors entry are not in the current map data. They and Kitchener's bars join through `places.add` as their items arrive. The tool prints how many walker routes fall inside 120 m of each place, which is not counted yet.

## Art direction

There is no new mesh, texture, sound or text on any surface. The only visible result is motion on existing residents, so the added budget is 0 triangles, 0 draw calls and 0 MB of textures.

The silhouette must do the work. At 15 m a very drunk person shows a slow side sway, wide arms and a wandering path. A high person shows slow steps and a head that lingers. A hung-over person shows a lowered head and rounded chest. Avoid any comic pose, red nose, bubbles or stars.

The same motion runs at every distance at which the crowd draws a person. Nothing is simplified with distance. The approved reference to render beside it is the same resident, sober, in the same frame.

The crowd holds at most 43 residents on desktop and 26 on mobile, less the places it reserves for the Lester Street residents. The feature may use 0.20 ms of CPU time per frame for 43 people on Ralph, which is about 0.0047 ms each. This is chosen as about 1% of a 16.7 ms frame and has not been timed. Milestone 1 must measure one curve, one plan and one layer update first and report them, together with the time to solve a full store of 4,000 doses.

## Milestones

```json
[
  {"title": "Curves, levels and a standing sway", "goal": "Alcohol, cannabis and hangover values follow the clock from doses and nightly plans, survive a reload, and make a standing resident sway by the stated amount."},
  {"title": "Walking, balance and lurches", "goal": "Affected residents slow down, drift, swing their arms and lurch and recover on safe ground, and blows and falls take over cleanly."},
  {"title": "Speech, manner and judgement", "goal": "Affected residents react late, answer with their own lines, and expose pace, loudness, judgement and refusal of service to other items."},
  {"title": "Fighting, flirting and consent", "goal": "Willingness to fight and flirt rises and falls with the stated curves, counters start late, and consent is refused from level 3."},
  {"title": "Mornings and hangovers", "goal": "People sober up by morning, and hung-over students are visible in teaching rooms at 9:00 on teaching weekdays, with water easing the hangover."},
  {"title": "Thursday to Saturday across the map", "goal": "Every selected resident in the city has a state, routes near bars and student housing are weighted, later bars can register, and the performance and detail limits hold."}
]
```

## Acceptance checks

Milestone 1 delivers `node tools/things/intoxication-states/check.mjs --case N --out DIR`, which runs one numbered check in a fresh page and saves captures and values. Every case starts as follows unless it says otherwise.

- Load `?qa` on localhost at 960 × 540 with a device scale of 1, started as `tools/things/capture-harness/run.mjs` starts a case, with `when` `2026-09-17T17:03:00-04:00`, `sky` `Clear` and `seed` 12,345. The harness then replaces `Date`, `Math.random`, `performance.now` and timers, stores the matching sky and minute, and answers `/conditions`. Milestone 1 also registers an `intoxication-states` fixture with `registerCapture`.
- Wait for `walk.things.ready`, the `ready` class on the body and the loading cover at opacity 0. Call `walk.residents.pin()`, which freezes the game, then `walk.intox.reset()` and `source('plan', false)`. Checks 3, 17 and 19 to 22 turn the plan on. Advance only with `walk.step(1/60)`.
- Set a date with `walk.clockQA.pin(Date.parse(...), 'Clear')` and step 10 frames. Time then stands still at that instant while motion goes on. The pin moves the displayed time that this item reads, and not `now()` of the `game-clock` service.
- Fixed cameras recorded by the harness always use 56°. Take every view with another angle through `walk.intox.view`.
- **Place L**, Lester Street: `walk.go(461.62, -688.55, -0.32, 0.17)`, chase distance 2.7 m, set with `walk.chase.distance = 2.7`, `walk.chase.place(yaw, pitch)` and `walk.update(0, true)`. Nora, `p0003`, aged 28, medium build, stands at (462.8, −689.15) at every hour. She turns to face a player within 5 m. She cannot be greeted while the time is set by hand, as it is here, so no check talks to her.
- **Place G**, Arts Quad: `walk.go(48.9, 45.2, 1.13989, 0.2)`, chase distance 2.7 m. Alex, 100064, and Kiran, 100063, stand about 3.8 and 4.2 m ahead. Both stand still with the action `talk` and have no route. Their placeholder ages are 42 and 45.
- **Place F**: `walk.go(46.57 − sin(2.2) × 0.83, 42.16 − cos(2.2) × 0.83, 2.2 + π, 0.22)`, within reach of Alex.
- **Recording cameras.** Wide L looks from (459, 15.229, −685) to (462.8, 12.429, −689.15) at 72°. Wide Q looks from (53.57, 10.54, 49.16) to (46.57, 6.54, 42.16) at 72°. Both are separate from the player's camera.

The moods-and-emotions author recorded these places, cameras and residents as working in the game by day and evening on 23 December 2026. I did not run them. Night and 09:00 views need confirming.

1. **Milestone 1, one drink.** Give Nora 13.45 g at 20:00 through `dose`. At 20:30 expect 13.45 ÷ (10 × 0.645 × 74) − 0.018 × 0.5 = 0.028179 − 0.009 = 0.019179, level 0. At 22:00 expect 0. Send the same key again and expect `duplicate` and no change. Allow 0.0002.
2. **Milestone 1, boundaries.** Force alcohol to 0.0199, 0.02, 0.05, 0.08, 0.13, 0.15 and 0.30. Expect levels 0, 1, 2, 3, 4, 4, 4 and strengths 0, 0, 0.2308, 0.4615, 0.8462, 1, 1. A smoked session of peak 1.0 must read 0.5 at 10 minutes, 1 at 20 and 45 minutes and 0 at 180. An edible of peak 1.0 must read 0 at 45 minutes, 1 at 135 and 0 at 360.
3. **Milestone 1, one planned night.** For night 2026-09-17 Nora's plan must have five drinks, the first at 22:11 and the last at 00:11. Expect 0.0505 at 23:30, 0.0697 at 00:00, 0.0889 at 00:30, a peak of 0.0959 at 00:41, 0.0542 at 03:00 and 0 at 09:00. Allow 0.0005. Kiran, crowd number 100063, has a resident ID that `resolve('city', 100063)` returns, built from `seat` and the position (45.34, 42.96) at angle −1.06. That ID draws 0.1797 for `abstain`, below 0.22, so Kiran must have no drinks on any night. The text `["city",100063]` is not the ID and gives a different draw. Run the coverage script and expect the table under Coverage.
4. **Milestone 1, normal view of a sway.** At L from the player camera, force Nora to 0.15 and, once she has finished turning to face the player, call `phase(id, 0)`, which makes the present moment of her own pose time the start of the sway. Record 4.8 s. Measure the trunk as the difference from the same frames with the feature off, because her idle pose moves as well. It must reach +0.09 rad at 0.6 s and −0.09 rad at 1.8 s and repeat every 2.4 s, within 0.005 rad. Her feet must be where they are with the feature off. Force 0.0889 and expect 0.09 × 0.53 = 0.0477 rad. Force 0 and expect a capture identical to `enable(false)`.
5. **Milestone 1, wide view.** From wide Q force Alex and Kiran to 0.15 without setting phases. Record 10 s. Their side sways share one period, so the gap between their peaks must stay the same and must equal the gap between their two seeded phases, which must not be 0. The plan is off, so nobody else may change from the run with the feature off.
6. **Milestone 1, saving and failure.** Give Nora 40 g through `dose`, call `walk.things.flush()`, reload and pin the same instant. The curve must be the same to 0.000001. Put one invalid entry beside her dose in the stored record, reload, and expect only that entry dropped, one log line and the game ready. Store a record with an unknown version, reload, and expect the game ready, no real doses and that record unchanged. Call `failNext()`, then `walk.things.stop()` and `walk.things.restart()`, which restart every feature. Expect `state()` to be `inert` with no hook left, every other feature running, and a capture equal to the feature off. Turn off the clock with `source` and expect everyone sober.
7. **Milestone 2, normal view of a walk.** At G follow walker 0, `walk.crowd.walks.paths[0]`, with `noLurch` on, for 600 frames. His route is 75.2 m long, his speed is 1.46 m/s, and he stands for 2.7 s at each end, so measure only while he walks. Measure speed along the route, and read the drift from `gait`, because ordinary avoidance also moves him sideways near the player. Use a fresh page for each run. Force 0 and expect 1.46 m/s along the route. Force 0.15 and expect 1.46 × 0.80 = 1.168 m/s and a side drift between −0.35 and +0.35 m that repeats every 6.4 m where the ground is free. Force cannabis 1 alone and expect 1.46 × 0.88 = 1.285 m/s and no drift. Allow 0.01 m/s and 0.02 m.
8. **Milestone 2, wide view of a lurch.** From wide Q call `lurch` on walker 0 at 0.15 where the path is free on that side. The trunk's lurch part must be 0.30 rad at 0.60 s and 0 at 1.65 s, and the offset 0.25 m and 0 m at the same times. No joint may move more than 0.05 rad in one frame. Without `noLurch`, record 100 m of walking, which includes a turn at one end of his route, and expect each gap to be 7 to 13 m, which is 10 × 0.7 to 10 × 1.3.
9. **Milestone 2, edges and contact.** The harness finds from the loaded map a walker route point within 0.60 m of a wall and one within 0.60 m of a traffic lane, and prints both. If the map has no such point, the check says so and tests that case with the pure functions in `motion.ts` against a made-up wall or lane. At each, force 0.15 and start a lurch toward it. The body must lurch the other way or only tip. It must never enter the wall or the lane, or come closer to the lane than 0.50 m or the route itself, whichever is less. At F force Alex to 0.10 and hold W for 0.5 s. The player starts 0.83 m from him, so contact comes at 0.72 m. Exactly one lurch must start away from the player. `separateContacts` already keeps the player 0.69 m from the drawn body, and it must stay the only thing that moves him: the gap must never fall below 0.68 m, and the player must never move backward or sideways by more than in the run with the feature off.
10. **Milestone 2, blows win.** At F start a lurch on Alex at 0.10. At 0.3 s click once at pixel (600, 360). After the blow lands, the lurch must fade within 0.1 s and the stagger must match the run with the feature off until his counter-punch. In a fresh page repeat with `walk.crowd.encounters.vehicleHit(resident, walk.p.elapsed, 6, 0)`, where `resident` is his row in `walk.crowd.selected`. A speed of 6 m/s is above the 3.2 m/s that knocks a person down. No sway may show while he is down, and it must return over 0.5 s after he is back.
11. **Milestone 3, normal view of a conversation.** At F, in a fresh page for each case, press E with Alex forced to each of 0, 0.06, 0.10 and 0.14, then to cannabis 0.75, then to hangover 0.6. His trust starts at 0, so the choice "What are you up to?" is present. Choose it. At 0 the text must be today's. In every other case it must be today's sentence and one line from the matching row. The text must fit the panel at 960 × 540 and 390 × 844. `speech` at 0.15 must return 0.80 and +6 dB.
12. **Milestone 3, wide view of a late reaction.** Alex stands with the action `talk`, so he never looks at a passing player. Use walker 0. In separate pages put the player at G and hold walker 0 at 0, 0.15 and cannabis 1 as he walks into the 4.35 m look range, and view him from wide Q. `trace()` must give the frame when he came within range and the frame when his head began to turn. The second must follow the first by 0 s, 0.18 s and 0.12 + 1.5 = 1.62 s, within one frame. If he leaves the range before 1.62 s have passed, he must not look at all. Then at F press E with Alex at 0.15 and expect his body to start turning 0.18 s after the panel opens. No icon, bar or label may appear.
13. **Milestone 3, edge cases of manner.** Set Alex's trust to −1 with `walk.city.state.remember(100064).trust = -1`, force 0.10 and expect the wary greeting with no added line. The choice "What are you up to?" must be absent and "Apologize" present, as today. In a fresh page open his reply with trust 0. Change his state while the panel is open and expect the line to stay. `visiblyDrunk` must be false at 0.0799 and true at 0.08. `judgement` must be 0.40 at 0.15, 0.75 at cannabis 1 and 0.30 with both.
14. **Milestone 4, normal view of a fight.** At F call `resolve` with 0.30 for Alex and click once at pixel (600, 360). Sober, 0.30 is below 0.47 and he must run. In a fresh page force 0.098, where `i` is 0.6 and the points are 25. Then 0.30 + 0.25 = 0.55 is above 0.47 and he must fight. At 0.15 the points are 0 and he must run. With his own resolve of 0.566840 and cannabis 1, 0.566840 − 0.15 = 0.416840 and he must run.
15. **Milestone 4, wide view of a late counter.** From wide Q hit Alex once with his own resolve. Sober, his counter must be due 0.55 + 0.3 × 0.566840 = 0.720 s after contact. At 0.098 it must be due 0.18 × 0.6 = 0.108 s later, at 0.828 s. The contact window must still open 0.08 s after that and close at 0.27 s. Allow one frame.
16. **Milestone 4, flirting and consent.** Force alcohol to 0.02, 0.072, 0.0799 and 0.08. Expect `flirt` 1, 1.6, 1.6 and 0 and `canConsent` true, true, true and false. Cannabis 0.50 must give false. Alcohol 0.06 with cannabis 0.25 must give false. Alex's `interest` is 0.737, above 0.5. At F and 0.072, talk to him, close the panel and talk again. The first conversation is his introduction and must have no jacket line. The second is a returning greeting and must have it. A third that night must not. In a fresh page at 0.08 it must never appear.
17. **Milestone 5, normal view of a morning.** Pin Friday 18 September 2026 at 09:00 (`2026-09-18T09:00-04:00`) and go to L. Nora's peak of 0.0959 gives (0.0959 − 0.06) ÷ 0.09 = 0.3989. Her last drink was 8.8 hours ago, so `h` must be 0.399 within 0.006. From the player camera her head must be 0.30 × 0.399 = 0.120 rad lower than with the feature off, and there must be no sway. At 15:00, 14.82 hours after the last drink, expect 0.3989 × (18.4 − 14.817) ÷ 6.4 = 0.223. At 19:00 expect 0.
18. **Milestone 5, wide view of a 9:00 lecture.** At the same instant call `walk.go` to (−131.44527, −206.92355), load building 43250630 level 2 with `walk.rooms.load`, wait for the room's `ready` promise, call `walk.rooms.enter` and teleport the walker to (−131.44527, 3.973, −206.92355). This is the MC 2065 setup of uw-course-timetable. The people there are today's room visitors, placed on about one chair in ten with a `study` pose, and not students of a real class. List them from `walk.crowd.selected` and force the lowest ID with a free hand to hangover 1. From a camera at (−132, 6.38, −207.6) looking at (−131.4, 3.84, −203) at 85°, that person's head must be 0.30 rad and chest 0.12 rad further forward than with the feature off. Within 40 s a free hand must rise to a temple in 0.4 s, hold 1.6 s and lower in 0.5 s. If the room has no seated resident with a free hand, the check prints that and repeats the steps in MC 2066, the other room in the fixed list. If neither has one, the check fails and says so.
19. **Milestone 5, water and holidays.** Pin 08:00 on 18 September 2026 and give Nora one, two, three and four full servings with `dose(id, {key, instant, water})`, in separate runs with a new page each. Pin 09:00 and expect 0.3989 multiplied by 0.85, 0.7225, 0.6141 and 0.6141. Pin a Friday in reading week, 16 October 2026, at 09:00. The clock's `teachingWeekday` is null then, so `trace()` must show that nobody in MC 2065 counts as a student because of the lecture list, while hangovers elsewhere still follow the plan. Every planned drinker must be at level 0 at 09:00 on all seven mornings of the coverage table.
20. **Milestone 6, normal view of the week.** For every walker route within 120 m of the Huether Hotel, print the number at each level at 23:30 on Tuesday 15 and Saturday 19 September 2026. The harness must compute both from the rules independently and match them exactly. Then go to the nearest standing point the game accepts beside the hotel, print it, and capture the player camera on both nights. Every selected resident's motion must match their printed state.
21. **Milestone 6, wide view across the map.** At L, at G, in Waterloo Park at `walk.go(388.976, 421.801, atan2(2.2, 0), 0.2)` and on the east side at `walk.go(1404, 415, 0, 0.17)`, force every selected adult to 0.15 and capture from 6 m behind and 4 m above the player. Every visible free adult in `walk.crowd.selected` must sway. In the level-of-detail district also force the extra people that `src/things/level-of-detail/residents.ts` draws, and expect the same of them through this milestone's hook. Nobody under 19 may have a plan. If a place in downtown Kitchener can be reached by then, add it. If it answers "Unavailable destination", report that and pass.
22. **Milestone 6, a bar arrives later.** Call `places.add` with a test place on a known walker route, and expect that route's factor to become 1.6 from the next night and not during the current one. Use its undo and expect 1 again. Call `supply` for Nora for 2026-09-17 and expect no drinks. Undo it before 22:11 and expect the five drinks.
23. **Milestone 6, performance.** Use an ordinary `?qa` page on Ralph and not the harness, because the harness replaces `performance.now` and every measured time would be wrong. At G force all selected residents to 0.15 and compare 600 frames with the feature on and off in the same session. `cost()` over the 600 frames must be 120 ms or less (600 × 0.20). `walk.info()` must report equal textures in both runs. In one frozen frame with the pose forced sober, calls and triangles must be equal too.
24. **Milestone 6, reduced detail.** Force Alex to 0.15 with phase 0 and stop at 0.6 s, where the sway is widest. Capture `detail('auto')` and `detail('full')` from the same recording camera at 3, 12, 25 and 44 m from Alex along the line of wide Q. Whether 25 and 44 m have a clear view is not known. If Alex is hidden, turn the line around him in steps of 15° until he is visible, and print the angle used. Every colour channel of every pixel must differ by at most 1 out of 255. A difference that also exists with the feature off goes to level-of-detail and does not count here.

## Out of scope

- The player being drunk, high or hung over: food-and-drink-effects and impairment-effects.
- The drinking and smoking motions: eat-and-drink. The full set of drunk leg motion: state-driven-gaits. Falls from a lurch: stumble-and-balance.
- Bars, door staff, serving and refusal scenes: pub-and-bar-interiors, bar-counters-and-taps and job-bartender. Age, hours and purchase limits: alcohol-cannabis-and-age-rules.
- Groups moving between bars, queues, singing and closing time: nightlife-behaviour. House parties: social-house-party.
- Crossing decisions, impaired driving and fights that residents start: street-crossing-behaviour, traffic-driver-ai and ambient-resident-crime.
- Romance itself: dating-and-romance. Lecture attendance and seating: uw-course-timetable and the enrolment owner.
- Alcohol poisoning, addiction and drugs other than legal cannabis. No wishlist item was found to own them, and this item shows none of them.
