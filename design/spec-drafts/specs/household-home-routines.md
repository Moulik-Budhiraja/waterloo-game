# Life at home for every household

## Summary

Every household in Waterloo and Kitchener lives a full day at home, from waking and packed lunches to dinner, dishes, laundry, homework, television, video games, arguments, bedtime stories and sleep. A couple with kids, roommates, a person living alone and three generations each keep a different day, and each home has its own habits. The day is worked out from the household and the date, so what the player sees through a window or an open door is already under way and fits the hour. Finished chores, meals and quarrels leave facts for other items to use.

## References

The pages below were opened on 24 December 2026. This computer cannot play video or run the game, so no footage was timed. The game timings were counted in the specs named here. Other motion intervals are chosen, and the builder must compare them with footage.

### Everyday life

- [American Time Use Survey, Table A-3, 2024](https://www.bls.gov/tus/tables/a3-2024.htm), US Bureau of Labor Statistics. Percentage of people aged 15 and over doing each activity in each hour. Sleep is 95.7% at 03:00 and 72.2% at 23:00. Eating peaks at 16.6% at 12:00 and 16.3% at 18:00, food work at 10.5% at 18:00 and television at 33.0% at 20:00. No Canadian table by hour was found.
- [Statistics Canada, table 45-10-0104-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=4510010401), released 5 June 2024 from 2022 diaries, Ontario rows. The share of people who on a given day watch television or video, use other technology for leisure, read or listen to music, and do hobbies. The leisure weights below are its shares by age, multiplied by ten.
- [Canadian 24-Hour Movement Guidelines, ages 5 to 17](https://csepguidelines.ca/guidelines/children-youth/) and [ages 0 to 4](https://csepguidelines.ca/guidelines/early-years/), undated pages. Sleep is 12 to 16 hours at 4 to 11 months, 11 to 14 at 1 to 2 years, 10 to 13 at 3 to 4, 9 to 11 at 5 to 13 and 8 to 10 at 14 to 17. The [adult guideline](https://www.gov.nl.ca/tcar/files/24HMovementGuidelinesAdults.pdf) gives 7 to 9 at 18 to 64 and 7 to 8 from 65.
- [Waterloo Catholic District School Board, bell times 2026/2027](https://www.wcdsb.ca/wp-content/uploads/sites/36/2026/07/Bell-Times-2026-2027.pdf), July 2026. These stand in until the school item supplies each school.
- [Statistics Canada, The Daily, 26 August 2025](https://www150.statcan.gc.ca/n1/daily-quotidien/250826/t004a-eng.htm). The average local commute was 24.3 minutes in May 2025.
- [Residential water use in the US and Canada](https://en.wikipedia.org/wiki/Residential_water_use_in_the_U.S._and_Canada), from a 2016 study. A shower lasts 7.7 minutes. A home of 2.65 people takes 12.4 showers and washes 5.4 loads of laundry a week.
- [Enova Power residential rates](https://enovapower.com/wp-content/uploads/2026/01/Residential-Electricity-Rates-for-Properties-in-Kitchener-and-Wilmot.pdf), effective 1 January 2026. Electricity is cheapest from 19:00 to 07:00 on weekdays and all weekend.
- [City of Waterloo noise bylaw 2025-028](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/noise-bylaw/), effective 1 June 2025. Shouting is prohibited from 23:00 to 07:00.
- [YouGov, 1,114 US adults, 29 January to 1 February 2026](https://yougov.com/en-us/articles/54096-what-do-couples-argue-about-tone-of-voice-communication-styles-and-money-top-the-list). Couples argue weekly or more in 21% of cases, a few times a month in 22%, monthly in 10%, a few times a year in 22% and less often in 22%. The topic weights below are its shares.
- [Scholastic Canada reading report](https://www.scholastic.ca/readingreport/reading-aloud.php), 2017. Children are read to on 5 to 7 days a week in 61% of homes at ages 0 to 5, 41% at 6 to 8 and 16% at 9 to 11.

### Reference games

- [Concurrent Interactions in The Sims 4](https://www.gdcvault.com/play/1020190/Concurrent-Interactions-in-The-Sims), GDC 2014. Sims eat, watch television and talk at once when the postures allow it.
- [Red Dead Redemption 2 resident followed for a day](https://mein-mmo.de/en/3-npcs-red-dead-redemption-2-einen-tag,286499), 6 November 2018. The resident leaves for work at 08:00 and is home around midnight.
- [Furniture interactions](furniture-interactions.md) names three Sims clips by date and frame. Going to bed takes 480 ms to lift the covers and 660 ms to settle. Cooking takes a 480 ms lift and 960 ms to pour and lower. A shower scrub repeats every 1,000 ms.
- [Moods and emotions](moods-and-emotions.md) counted a Sims 4 argument clip dated 24 February 2022 at 20 fps. The gesture repeats every 17 frames, or 0.85 s.

### This project

The sources are the [game direction](../direction.md), the [population extract](../../public/assets/population.json) of 1,000 households and 2,493 people, and the specs and code named under Interfaces. The rules below were run as a scratch calculation on the extract for 14 to 20 September 2026, then rebuilt from the rules as written and corrected. No count comes from the running game.

## Player experience

It is 19:00 on a Thursday in September and the player walks along a residential street. In one house four people sit around a table, one talking and the others looking at her. Next door a man eats alone, with a covered plate on the counter for his partner. In the student house one roommate cooks while another studies. Farther along a grandmother reads on the edge of a small bed, and ten minutes later that window is dark.

At 02:00 one window glows because a student is still up. At 07:15 on a weekday someone packs a lunch bag, someone waits outside a closed bathroom door, and children leave a few minutes apart. On Saturday it all starts an hour later.

The one new control is E to knock at a closed front door. The player can also look through glass, or walk in where allowed. Whoever is free answers a knock while the others carry on eating. An uninvited stranger in the kitchen stops dinner. Afterwards the household carries on.

A home can be learned. At 318 Lester Street Maya gets home at 20:25 and finds a plate waiting.

In a good version a person seen through glass is partway through something, at the right object, with the right thing in hand. Turning away and back shows it further along. A bad version shows a person idle in the middle of a lounge, a family that sits down only after the player looks, a child awake at 01:00, a cook at a cold stove, a whole street switching to television in the same minute, or a quarrel forgotten a second later.

## Behaviour and numbers

### How the day is worked out

`compose(household, date, facts)` is a pure function. It returns activities with a start, end, room, object role, participants and reason. Times are Toronto civil minutes from midnight, so 1,470 means 00:30 on the next date.

Draws use the planner's recipe. `u(key, date, slot, purpose)` is the first value of `random(seed(JSON.stringify([worldSeed, key, date, 'home', slot, purpose])))()`, with `random` from `src/geo.ts` and `seed` from `src/things/resident-model/index.ts`. The key is a person or household ID. A habit uses the literal `'habit'` in place of the date and lasts for life. "Permille" means `floor(1000 × u)`, from 0 to 999. "Pick of n" means `floor(n × u)`, from 0 to n − 1. Slot is 0 unless stated. Use the household's ID for anything it shares and for `midday`, and a person's own ID otherwise. Roommates who eat apart use their own IDs for their meals. `reader` and `bathHelper` use the child's ID. To choose from a group, sort it by ID and take a pick of its size.

The wake habit uses the planner's own key, `[worldSeed, person, 'habit', 'sleep', 0, 'wake']`, and gives `floor(61 × u) − 30`, from −30 to +30 minutes. For p0001 the result is −15.

Compose in this order, each step seeing the ones before it: absences, wake and bed times, morning showers and washes, breakfast, packed lunches, midday meals and desk work, dinner with kept plates and dishes, laundry, homework, bedtime stories, evening baths and showers, naps, leisure, fillers and the day's argument.

One person has one main activity at a time. When dishes, laundry, homework, a nap or an evening shower overlaps an earlier task of the same person, move its start to the latest end among the clashing tasks and test again, up to 20 times. Drop it when its end would pass its limit, which is bedtime unless stated. Desk work gives way to washing, meals and preparing food. Leisure and fillers use what is left.

### Being away

Use the planner's committed departures and returns. Without a route, add 25 minutes each way to a work shift, from the commuting figure, and 15 to a school day, chosen. A shift that ends after 1,440 is a night shift.

Without school facts give each household one elementary start, by a pick of 48 with slot 0, purpose `school`, as a habit, from this list in the board's order: `8:40,9:10,8:30,9:20,9:00,8:20,9:10,9:15,8:50,8:50,8:15,8:50,9:10,8:30,8:20,8:40,9:20,9:00,9:20,9:15,8:45,9:10,9:10,8:35,8:50,9:10,9:15,9:10,9:10,8:30,9:15,9:10,9:05,8:35,8:20,8:50,8:55,8:50,9:00,9:15,9:10,8:20,8:30,9:20,8:35,8:55,9:00,9:00`. The day lasts 390 minutes. From age 14 use a pick of 6 with slot 1 from 8:35–14:35, 8:15–14:15, 8:10–14:10, 8:00–14:00, 8:15–14:10 and 9:00–15:05. School and office duties are off on weekends and Ontario public holidays. Until the school item supplies its calendar, school is also closed, chosen, from 21 December to 1 January and from 1 July to Labour Day.

A child under 10 is never shown alone at home. When nobody aged 13 or over is home, ask the planner for the care place. If it has none, treat the child as away with a sitter for those minutes and mark the record `inferred-care`. This applies to 21 of the 1,000 households on 17 September and 7 on 19 September.

### Waking and sleeping

Stages are little under 5, child 5 to 13, teen 14 to 17, adult 18 to 64 and older from 65. The base wake time is 07:00 plus the wake habit plus the trait wake modifier. Apply these chosen changes.

|Case|Change to the wake time|
|---|---|
|Little|Base starts at 06:45 instead of 07:00|
|Older|30 minutes earlier|
|University or college student|75 minutes later|
|Weekend or holiday|60 minutes later, or 120 for a teen, and none for little|
|Leaving before noon|No later than departure minus 60 for an adult, 75 for a child and 45 for a teen|
|Back from work at 20:30 or later|No earlier than return + 150 + sleep length − 1,440|
|Night shift|Asleep 30 minutes after returning, for 480 minutes|

Apply the departure rule last. When the home has a child under 13, one adult gets up at least 15 minutes before the first such child. Choose the adult at home and not on nights who leaves latest, then the lowest ID. This is the caregiver.

Sleep lasts 660 minutes for little, 630 at ages 5 to 9, 600 at 10 to 13, 540 for a teen, 510 for an adult and 480 for older people. Children under 3 also nap from 13:00 for 120 minutes, and those under 1 from 09:30 for 90 minutes. These lengths lie inside the guidelines.

Bedtime is tomorrow's wake time plus 1,440 minus sleep length. A person who returns at 20:30 or later goes to bed no earlier than 150 minutes after returning. Someone aged 18 or over whose permille `late` is below 60, or below 250 for a student, stays up a further 60 plus a pick of 121 with purpose `lateBy`. From age 18, bedtime is never later than tomorrow's wake time plus 1,440 − 360, or 30 minutes after a late return if that is later. A person on nights this evening leaves instead of going to bed.

### Mornings

A person aged 5 or over showers on a day when permille `shower` is below 668, or 12.4 ÷ 7 ÷ 2.65. From age 14 people shower in the morning when the habit draw `showerPeriod` is below 700, chosen. The rest shower in the evening. A shower takes 8 minutes. A person with no morning shower washes at a basin for 3 minutes, chosen.

A home has one bathroom for every four members, rounded up, as in the layout spec. Serve morning showers in order of wake time, then departure, then ID. Start each at the later of wake + 5 and the moment the earliest bathroom frees. A basin wash also starts at wake + 5 and uses the kitchen sink when no bathroom is free. A person waiting stands 0.8 m from the bathroom door, chosen so it can open.

Breakfast is ready at the later of wake + 20 and shower end + 5. Children under 14 always sit for it. Others sit when permille `seated` is below 500, chosen, and otherwise eat standing for 5 minutes. A seated breakfast lasts 25 minutes, the planner's length, or 15 when departure is under 45 minutes away. In every household except roommates, take people in order of ready time, then ID. Those ready within 15 minutes of the first join one sitting at the latest of their ready times. A person who would leave anyone in it under 10 minutes after eating starts a new sitting. One of them aged 13 or over who is awake and free, chosen with `breakfastCook` and the sitting's index as slot, prepares it in the 6 minutes before.

Children aged 13 and under at school always take a packed lunch. Teens take one when permille `lunch` is below 700, and adults away from 11:00 to 13:00 when it is below 600, all chosen. Each takes 4 minutes to pack. The caregiver packs for children under 13 and everyone else for themselves. Start when the packer's breakfast ends. When that would end less than 5 minutes before the packer leaves, pack before breakfast instead.

### Midday and the home desk

Lunch at home starts at 11:45 plus a pick of 76 with purpose `midday`. Roommates draw separately and other households draw once. A person takes part when home from 10 minutes before until 25 minutes after and awake for at least an hour. One participant aged 13 or over, chosen with `middayCook`, spends 10 minutes preparing it. Lunch lasts 25 minutes. A remote worker sits at the home desk for their own shift apart from meals and washing.

### Dinner

The household's usual dinner time is a base plus a pick of 91 minutes as a habit with purpose `dinner`. The bases are chosen.

|Household|Base|Range|
|---|---|---|
|Everyone 65 or over|17:00|17:00–18:30|
|Three generations|17:15|17:15–18:45|
|Any child under 13|17:30|17:30–19:00|
|Living alone|17:45|17:45–19:15|
|Unrelated roommates|18:30|18:30–20:00|
|Couples and all others|18:00|18:00–19:30|

Use the first matching row. Households other than roommates eat together. Dinner waits for anyone due back from 10 minutes before the usual time to 50 after, and then starts 10 minutes after the last of them returns. Everyone home for the whole 30 minutes and awake 30 before sits down. A person who comes back later heats a kept plate and eats 10 minutes after returning, for 15 minutes, if that ends before bed. A person leaving between 60 minutes before and 30 minutes after dinner starts eats early, 40 minutes before leaving, for 20 minutes.

Roommates eat together when the household permille `jointDinner` is below 300. Otherwise each eats at the usual time plus a pick of 121 with slot 1 and purpose `dinner`, no sooner than 30 minutes after returning and no later than 30 before bed. A roommate on nights eats no later than 45 minutes before leaving.

Dinner is cooked when permille `cooked` is below 800, chosen, and otherwise heated. Cooking takes 40 minutes for a household, 25 for a person living alone and 20 for one roommate eating separately. Heating takes 10. Pick the cook with `cook` among adults who are home and awake for the whole time, or among everybody present if no adult is. A stopped burner or empty pan delays dinner by the time lost, up to 20 minutes, chosen. After that the home eats cold food, at the planned time or at once if that has passed. Dishes start 5 minutes after dinner ends and take 5 + 3 minutes per diner. Pick the washer with `dishes` among diners aged 10 or over who did not cook. The cook washes when nobody else can. Dishes that do not fit before bed wait.

A meal leaves 2 pieces for each diner. Cooking adds 2 and heating or light preparation adds 1. A kept or early plate leaves 2 for its eater. Whoever does the dinner dishes clears everything waiting. Later plates stay in the sink until the next dinner.

### Laundry

Count the members whose permille `laundry` is below 291, which is 5.4 ÷ 7 ÷ 2.65, and cap the result at 3 loads a day. On weekdays 700 of 1,000 homes, by the habit `offPeak`, wait for the cheaper evening rate and start at 19:00 plus a pick of 61. Otherwise start at 10:00 plus a pick of 361. Both use `laundryStart`. A load takes 3 minutes to put in, 45 to wash, 3 to move, 50 to dry and 10 to fold. All five are chosen. Pick the person for load i with `laundryDoer` and slot i among members aged 14 or over who are home and awake at its start. If there is nobody, that load is not run. The next load starts 2 minutes after the last is moved. No load is scheduled to start after 21:00. A finished load waits in the machine until its owner is free. Folding that cannot end 30 minutes before bed waits a day. An apartment without a washer uses the building's laundry room.

### Homework and study

Homework happens from Sunday to Thursday in term. Lengths are chosen. A child aged 6 to 13 does 10 minutes for each year above 5. A teen does 90 minutes. A university or college student studies for 90 minutes from 19:00 plus a pick of 91 with purpose `study`. A school pupil starts 30 minutes after getting home when the permille `homework` is below 500 and the work ends at least 40 minutes before dinner. Otherwise the pupil starts at dinner end. Homework ends at least 30 minutes before bed. If it cannot fit, try 30 minutes, and then leave it undone and report it.

### Bedtime

A child is read to when permille `story` is below 610 at ages 0 to 5, 410 at 6 to 8 and 160 at 9 to 11, from the reading survey. The story lasts 15 minutes and ends at the child's bedtime. Choose the reader with `reader` among adults who are home, free and going to bed later, or skip the story.

Evening showers start 40 minutes before bed, in order of bedtime, and share bathrooms as in the morning. A child under 5 has an 8-minute bath when permille `bath` is below 500, both chosen. An adult chosen with `bathHelper` stays with a child under 8 for the whole time. If no adult is free, a child under 5 washes at a basin and an older one showers alone.

### Leisure

People aged 15 and over fill free time in blocks of 90 minutes, the planner's length. Block b, from −6 to 5, starts at 16:30 + a household habit pick of 90 with purpose `programme` + 90b. A block starting before 17:00 is taken when permille `free` is below 350, chosen to match daytime television in the survey. A later block uses the planner's 592.

Use b as the slot for `free`, `leisure` and `gameScreen`. Choose the activity with `leisure` from integer weights in the order television, technology, reading, hobby. Weights are 450, 291, 82, 134 at 15 to 24, then 441, 124, 109, 76 at 25 to 54, then 599, 152, 202, 96 at 55 to 64, then 732, 220, 321, 165 from 65.

A technology block becomes a video game when permille `gameScreen` is below 500 under age 35 or below 200 from 35, both chosen. Otherwise it is a computer or phone. Each home has one lounge screen, shared by its watchers and held by the first to start. A gamer who finds it taken uses another screen or a phone.

Children aged 5 to 14 use the same blocks from 15:00 to 60 minutes before bed, with a gate of 700 and weights of 400 for television, 200 for a video game, 100 for reading and 300 for play, all chosen. Little children play within 4 m and sight of an awake person aged 13 or over.

Remaining minutes use fillers in 10-minute slots with the purpose `potter` and the slot `floor(minute ÷ 10)`. Weights are 300 for a phone, 250 for tidying, 200 for talking with someone in the same room, 150 for resting or looking out of a window and 100 for a drink or snack. Alone, talking becomes the phone.

### Arguments

Homes with two or more people aged 13 or over can argue. The habit permille `argueClass` places a home for life, from the survey's shares rescaled from 97 to 100, with 5% who never argue.

|Class permille|How often|Daily cutoff out of 1,000|
|---|---|---|
|0 to 215|Weekly or more|214, being 1.5 a week|
|216 to 442|A few times a month|99, being 3 a month|
|443 to 545|Monthly|33|
|546 to 772|A few times a year|8, being 3 a year|
|773 to 947|Once a year|3|
|948 to 999|Never|0|

One argument at most happens on a day, when permille `argue` is below the cutoff. Look from 17:00 plus a pick of 331 with purpose `argueStart`, minute by minute for up to 300 minutes. Take the first minute at which two of them, in ID order, are home and awake for the next 4 minutes, have been home for 10, are more than 10 minutes from bed, and are not washing, reading to a child or being read to. No argument starts after 22:50.

An argument lasts 90 plus a pick of 151 seconds with purpose `argueLength`, chosen. Its topic must be true. Choose with `argueTopic` among tone 36, listening 29, money 26, plans 21, chores 21 and screens 20, in that order. Allow chores only when dishes or laundry are waiting and screens, whose weight is chosen, only when one of the pair is a teen.

The first of the two in ID order opens it, walking to the other's room if they are apart. The other ends it by `argueEnd`, with chosen shares. Below 700 they apologise and it is accepted. From 700 to 899 they walk to another room for 20 minutes. From 900 it ends with an insult and both go to different rooms.

Write six original exchanges for each topic, each with an opening, four middle lines and three endings, at most 14 words a line. Voices are raised only between 07:00 and 22:59, and not while a child under 13 sleeps in the home. Otherwise they use speaking volume.

### Worked days

Thursday 17 September 2026, world seed 1, no trait modifiers, omitting leisure and light meal preparation.

|Person|Wake|Morning|Away|Evening|Bed|
|---|---|---|---|---|---|
|h0001 Ivo, 35, remote support|06:45|shower 06:50, breakfast 07:05–07:10, desk 09:00–17:00, lunch 12:52|none|cooks 18:41, dinner 19:21–19:51, dishes 19:56–20:04|22:15|
|h0001 Maya, 37, library assistant|07:20|wash 07:25, breakfast 07:40–08:05|11:35–20:25|kept plate 20:35–20:50, shower 22:10|22:50|
|h0002 Nora, 28, student|08:37|wash 08:42, breakfast 08:57–09:02, lunch 12:28|none|washer 19:28, cooks 19:47, dinner 20:07–20:37, dryer 20:37, dishes 20:42, folds 21:30, studies 21:40–23:10|00:07|
|h0002 Bea, 26, retail clerk|08:25|shower 08:30, breakfast 08:45–08:50, lunch 12:05|13:35–21:25|cooks 21:35, dinner 21:55–22:25, dishes 22:30–22:38|02:25|
|h0003 Jules, 47, office|05:35|shower 05:40, breakfast 05:55–06:10|06:35–15:25|dinner 18:55–19:25|21:05|
|h0003 Noah, 48, driver|06:49|shower 06:54, breakfast 07:10–07:35, packs own lunch 07:35–07:39|08:35–17:25|heats dinner 18:45, dinner 18:55|22:19|
|h0003 Ray, 18, shop|06:35|wash 06:40, breakfast 07:10–07:15, packs Erin's lunch 07:15–07:19, lunch 12:24|13:35–22:25|kept plate 22:35–22:50, shower 23:55|00:35|
|h0003 Fran, 16, school|06:55|wash 07:00, breakfast 07:15–07:40, packs 07:40|08:00–14:30|dinner 18:55, dishes 19:30–19:47, homework 19:47–21:17|21:55|
|h0003 Erin, 8, school|06:50|wash 06:55, breakfast 07:10–07:35|08:05–15:05|homework 15:35–16:05, dinner 18:55, shower 19:40|20:20|
|h0005 Dana, 75, retired|06:17|wash 06:22, breakfast 06:52–07:17, lunch 12:46, washer 13:19, dryer 14:07, folds 15:00|none|dinner 18:09–18:39, reads to Lee 19:17–19:32|22:17|
|h0005 Chi, 49, office|06:49|wash 06:54, breakfast 07:10–07:35|08:35–17:25|cooks 17:29, dinner 18:09|22:19|
|h0005 Ira, 16, school|06:50|wash 06:55, breakfast 07:10, packs 07:35|08:20–14:50|dinner 18:09, dishes 18:44–19:01, homework 19:01–20:31, shower 21:10|21:50|
|h0005 Lee, 4|06:32|wash 06:37, breakfast 06:52, lunch 12:46|none|dinner 18:09, story 19:17|19:32|
|h0009 Drew, 23, alone|07:02|wash 07:07, breakfast 07:22–07:47, lunch 12:18|none|cooks 17:59, dinner 18:24–18:54, dishes 18:59–19:07, shower 21:52|22:32|

Two homes argue, both about money. At h0001 it starts at 20:35 while Ivo reads and Maya eats, lasts 136 seconds and ends in an apology. At h0005 Dana and Chi argue at 20:21 for 197 seconds, quietly because Lee is asleep, and Chi leaves.

### What fits the hour

- Nobody under 13 is awake between bedtime and wake time unless an event woke them.
- Dinner starts between 17:00 and 23:00.
- A breakfast starts within 90 minutes after waking, which for a night worker can be 15:15.
- No wash load is planned to start after 21:00 and no voice is raised from 23:00 to 06:59.
- A sleeper's bedroom is dark, except for a reader's lamp before bedtime.
- No person is in two places and no child under 10 is alone at home.
- At most 25 of the 1,000 homes start dinner in the same minute. The calculated maximum was 16.

For people aged 15 and over not on nights, an earlier calculation put the week's average within 10.5 points of the survey in its worst hour for sleep, 6.9 for eating, 4.2 for food work and 8.6 for television. It wrongly gave every remote worker 09:00 to 17:00, which moves evening television by about 0.6 points. The builder must repeat it in milestone 1. The limits are 12, 8, 6 and 10, chosen.

### Rooms and objects

|Activity|Room|Object role|In hand|
|---|---|---|---|
|Sleep, nap|Assigned bedroom|Own bed or crib|Nothing|
|Shower, bath, wash|Common bath, or kitchen|Shower, basin|Nothing|
|Breakfast, lunch, dinner|Dining place, then kitchen counter, then couch|Chair or stool|Food item|
|Prepare, cook, heat|Kitchen|Counter, burner, oven, microwave|Food item, pan|
|Pack lunch|Kitchen|Counter|Lunch bag or box|
|Dishes|Kitchen|Sink or dishwasher|Plate, sponge|
|Laundry, fold|Laundry room, then bed or couch|Washer, dryer, basket|Clothing|
|Desk work, homework, study|Desk, then dining table|Chair|Exercise book, pencil, laptop|
|Television, video game|Lounge, then bedroom or desk screen|Seat facing the screen|Controller for a game|
|Reading, hobby|Lounge or bedroom|Seat with a lamp|Book or tool|
|Story|Child's bedroom|Edge of the bed|Picture book|
|Argument|Room both are in|None|Whatever they held|

A person picks their own object first, then a free one in the same room, then the next room in the row.

### Motion and timing

At the scheduled start the person sets off. Between rooms they walk at no more than 1.28 m/s, from furniture interactions. Activity progress starts on contact and the scheduled end does not move.

Reuse the object service's approach, contact and release. Sitting settles 450 ms after the approach and standing takes 350 ms. Lying down ends 1,590 ms after the approach and getting up takes 1,490 ms. Cooking repeats a 1,440 ms lift and pour. Scrubbing dishes or skin repeats every 1,000 ms.

These loops are chosen.

|Loop|Cycle|
|---|---|
|Bite of food|The game's 1,480 ms gesture every 4.0 s, or 6.0 s while talking|
|Pack a lunch|6.0 s for each item, and 3.0 s to close and set down|
|Load or unload laundry|2.4 s for each armful, then 4.0 s for door, dial and start|
|Fold|8.0 s for each garment|
|Write|5.0 s of strokes, then a 2.0 s look at the page|
|Hold a controller|Thumbs every 0.4 s, a lean every 7 to 13 s|
|Read aloud|A page turn every 20 s, with a look at the child 2 s after|
|Turn over in bed|Every 11 to 25 minutes|

Offset each person's loop by `u(person, date, start minute, 'phase')` times its cycle.

At a shared meal one person talks at a time for 4 to 9 s, chosen, and the others look at the speaker within 0.6 s. A pause of 2 to 6 s follows.

During the first 15% of an argument the opener speaks from where they are. Both then face each other 1.2 m apart, standing unless at the table. Until 75% they take turns of 3 to 7 s. The speaker's hand beats every 0.85 s with the chest forward and the elbow bent. The last 25% carries the ending. An apology lowers the hands within 1.0 s. A walk-off starts at 85%. All but the hand beat are chosen.

### Seen part way through

`scene(unit, instant)` gives the pose directly. Loop position is elapsed activity time modulo the cycle. Food left is one minus the elapsed share of the meal. The pile at the sink falls evenly. A person between rooms is placed by distance along the path.

If services disagree about where a person is, the off-screen simulation's confirmed presence wins.

### Light, screens and privacy

Publish what each room wants for the light owner. A room wants its lamp when an awake person is in it and either the sun is below 3 degrees or its curtains are closed, and for 10 s after they leave, both chosen. On 17 September 2026 the game's `sun-moon-ephemeris` code gives 3 degrees at 19:07 and sunset at 19:28. A sleeper's room asks for closed curtains. A bathroom in use asks for its door closed and its window screened. Actors stay clothed, as furniture interactions requires.

A screen has one programme key per household, screen and block.

## States and edge cases

An activity is `planned`, `due`, `travelling`, `active`, `paused`, `finished`, `cut-short` or `skipped`. The planner owns the first two and this item reports the rest.

### One timeline

1. The planner commits the activity.
2. At the start minute the person sets off and the object is requested. Observers get `started`.
3. On contact the activity is active, and lamps, screens, held items and sounds follow.
4. Food is ready at the end of cooking. Portions eaten, dishes washed and sleep relief count up as they happen.
5. At the end minute the person releases the object. Observers get `finished` with counts.

Cancelling before contact changes nothing, and after it keeps the finished part. A cook takes the pan off the heat before leaving, unless hurt or fleeing.

### Interruptions

- No code provides knocking, so milestone 5 adds it. Register a Knock offer on E through `InteractionArbitration.register` at the closed front door of a prepared home, at priority 150, below `door-handling`'s 160. The first person aged 13 or over answers, in this order: filler, leisure, dishes, homework, cook, eater. If nobody is up, a sleeper answers after 45 s, chosen. The others look toward the door for 1.5 s and carry on.
- Resume an interrupted activity if at least 5 minutes or a quarter of it remains, whichever is less.
- The person who answers gives one greeting line. No conversation opens, because the player can talk only to someone in `crowd.selected`, which needs a numeric city ID. [Personal records](personal-records.md) proposes a `crowd.guests` hook for that.
- A welcome player is otherwise lived around. An unwelcome one pauses everybody in the same room, and anybody else for whom `Perception.probe` returns `visible`. Until an access owner grants entry, every visitor is unwelcome. The trespass and fear items then take over.
- A person hurt, arrested or dead leaves the plan at once. The others' day is composed again from then, with helpers drawn at the slot raised by 1.
- When the player takes a seat, the person uses the next object in the row. When they take the food, the cook heats something else.
- During a power cut, screens, washer, dryer, oven and lamps stop. People talk instead, and dinner follows the rule above. A load's timer goes on when power returns.
- During a water cut, showers, dishes and laundry wait for the next free slot that day. An evacuation empties the home until its owner reopens it.

A person home early uses fillers. Dinner waits for a delay the planner reports. New members join from the next activity. An empty home requests nothing.

### Dates

Sleep that starts on one date and ends on the next is one activity with one key. On 1 November 2026, a day of 1,500 minutes, the night's sleep lasts 60 minutes longer. On 14 March 2027, a day of 1,380, it lasts 60 fewer, and an activity planned between 02:00 and 03:00 starts at 03:00.

A jump of the clock counts each finished activity in order without playing it, and the counts match a watched run. `Residents.commit` accepts only the current minute, so its records carry the arrival time.

### Failure, stopping and late results

Every request carries the household, activity key and a generation. Stopping a home raises the generation, releases its objects and listeners, and drops and logs late results. If a room is not ready, its people keep their planned place and time but nothing is drawn. If an animation or prop is missing, use a neutral pose, keep the outcome and report the missing ID once. Catch an error from one household, give its people the planner's fallback and continue with the others. An error that escapes `update` stops this item and everything that requires it, and one that escapes `setup` stops every feature and the map. So `setup` only registers, and composes nothing.

### After a reload

Save only what cannot be worked out again: activities cut short, skipped or replaced, dishes and loads that differ from the calculated ones, and a finished argument. Use at most 240 bytes for each changed home and keep the 64 most recently changed, chosen, for 64 × 240 = 15,360 bytes. A home older than that returns to its calculated state at 04:00. Give the Thing `version`, `accepts` and `save`. A reload shows the same people at the same table with the same food left.

### Time of day, weather and season

Hour, weekday, holidays and terms change the day as described. Rain and snow do not.

## Interfaces

### Code and service

Put the game code in `src/things/household-home-routines/`, with the service in `index.ts`, the pure day in `compose.ts`, the state at an instant in `scene.ts` and the default Thing in `thing.ts`. Tools, exports and tests go in `tools/things/household-home-routines/`, `public/assets/things/household-home-routines/` and `tests/household-home-routines.test.mjs`.

Export `HomeLives` with these calls. All results are immutable.

- `day(household, date)` returns the composed activities and any problems, such as a missing care place.
- `scene(unit, instant)` returns, for each member, presence, room, object, verb, phase, loop position, held item, facing and activity key. For each room it returns lamp, curtain and privacy requests, screen, programme key and sounds.
- `rhythm(owner, revision, provider)` replaces base times, gates, weights, shared dinners or activities for named households, and returns a remover. A household's owner beats a building's, which beats a type's.
- `activity(owner, revision, definition)` adds a kind of home activity with its cutoff, length, window, rooms, verb, participants and result. This and `rhythm` throw on an unknown verb, room or type.
- `counts(household, since)` returns dishes used and washed, meals, loads washed, dried and folded, beds slept in, showers and arguments, with receipts.
- `on(filter, listener)` reports started, paused, resumed, finished, cut-short, skipped, argument and household-problem events with activity key, unit, room, people, instant, reason and counts. Deliver after the change, drop a listener that throws, and name one that is slow.
- `answerer(unit, instant)` returns who would come to the door and how long it takes, or nobody. `knock(unit, instant, actor)` sends them.
- `adopt(id, service)` accepts one of the optional owners below.

### What this item uses

On 24 December 2026 none of this item's six dependencies exists in `src/things/`. The first five below are specs and smart-object-actions is only a wishlist entry. They come first, and only `compose` can be shown before them. Off-screen simulation, traits, moods, crowd rendering, furniture interactions and the motion items do not exist either. Everything else named here does.

List the first five and the built services in `requires`. `ctx.get` refuses anything not listed, and a listed ID that is missing stops every feature. Optional owners therefore call `adopt`.

- [Daily routine planner](daily-routine-planner.md): register one provider with `Routines.register`. Replace the planner's fallback sleep, meals, chores and evening leisure in the same family and slot. The planner alone decides who is home, travel, overriding duties and who minds a child. A need that comes due shows here as a snack, nap or bathroom visit.
- [Population synthesis](population-synthesis.md): read `Population.household`, `person` and `memberships`.
- [Interior layout](interior-layout-generator.md): use `LayoutService.current`, `roomAt` and `windowRoom`.
- [Room furnishing](room-furnishing-generator.md): use `Furnishings.opportunities(room, role, actor)`, `object` and `on`.
- [Enterable interior runtime](enterable-interior-runtime.md): use `InteriorRuntime.describe`, `at`, `openings` and `anchors`. This item asks for no rooms.
- smart-object-actions must supply offers by actor, verb and room, reservations with capacity, begin, progress, complete and interrupt with a token, tracks for each verb and a neutral pose. Until it exists, use `offers`, `request` and `end` from [furniture interactions](furniture-interactions.md) if installed. Otherwise use a local adapter over `Furnishings.opportunities` with one person per place, and remove it when an owner registers.

Some owners are optional. [Off-screen simulation](off-screen-resident-simulation.md) owns presence when nobody is watching, and without it the calculated scene stands. [Personality traits](personality-traits.md) supplies the wake, household and leisure changes, otherwise zero. [Moods](moods-and-emotions.md) takes a `home-argument` event through `define` and `feel`, with stress at 0.4, chosen, for that spec's 2.5 hours, and half for others within earshot.

[Relationships](relationships.md) `apply` takes a `warm` outcome for a shared dinner, which counts once for each pair in a UTC day, and an `insult`, which costs 2 liking and 1 trust. Do not send its `apology` outcome, because that sets trust to 0. For an accepted apology commit a plain +1 liking from the one who accepts, through `Residents.commit`. [Food items](food-and-drink-items.md) supplies portions and [inventory](inventory-and-ownership.md) holds real goods. [Perception](perception.md) `emit` receives one `shout` for a raised argument, which carries 32 m less 16 for each wall. No words pass a wall. [Voice](voice-pipeline.md) speaks the lines and [captions](subtitles-and-captions.md) follow its audio. Neither shows a line that has no recording, so until then show it with `Connections.notify` to a player within 12 m who could hear it. [Night lights](night-light-rendering.md) draw lamps. [Crowd rendering](crowd-rendering.md) owns the cost and detail of bodies.

Every commit stays in the save for good, and the cities share about 92,000 dinners a day. Commit only for a home with a member the player has met, by `known('player', id)`, or one being drawn. Residents refuses a commit from inside its own listeners, so queue it for the next `update`. Reread the revisions, use one serial series and retry `stale` once.

Perception does not know where a person at home is, so give `Perception.track(id, reader)` the pose of each drawn member. It gives light 0 in a room the player has not entered, where people notice movement only to 4 m and recognise nobody. An overheard quarrel stays with the hearer, because gossip passes on only the station shove.

Supply plain tracks for pack lunch, eat, load laundry, fold, write, hold a controller, read aloud and argue. When everyday-motion-library, personal-care-actions, household-chore-actions, sitting-leaning-lying-poses, eating-and-drinking-actions or study-and-desk-work-actions registers a verb, its track replaces this one with the same timing.

### Items that depend on this one

- home-state-follows-life uses `counts` and the finished events for dishes, beds, laundry, groceries and days of absence. It owns the visible pile once built.
- student-house-life uses `rhythm` and `activity` for late cooking, clashing hours and pregames, and wins in the buildings it names.
- window-life uses `scene` and `on` for people, lamps, curtains and screens.
- pests-in-homes uses `activity` to add cleaning and setting traps, and reads waiting dishes from `counts`.

home-interior-sounds plays appliances from the events. window-light-at-night and residential-night-lighting decide lamps and curtains once built. social-roommates and quest-roommate-dispute read arguments.

### Existing game code

Keep [home-life.ts](../../src/home-life.ts), called from `main.ts` lines 219 and 915, with its test. It runs the dishwasher and party nights in the shared kitchen of footprint 440380006, level 1, where this item shows nobody.

Keep [yard-life.ts](../../src/yard-life.ts) with its five yards, `main.ts` lines 218 and 918 and its tests. Its people are separate `['yard', …]` residents, not household members, even at 318 Lester Street, so they change nobody's day here.

Keep [household.ts](../../src/household.ts), [neighbours.ts](../../src/neighbours.ts), `waterloo.households.v1` and `waterloo.city.1`. Today `neighbours.ts` draws Ivo and Maya on the porch of 318 whenever they are not working, and Nora and Bea outdoors at every hour, every day. `resident-model/thing.ts` keeps those four bodies bound, and a second body for one of them throws. Milestone 1 therefore adds an optional `homes.guard.home(id)`, which returns an indoor pose, `'away'` or nothing. `neighbours.ts` poses or hides the same actor by it, and nothing means today's behaviour. Return nothing for Bea while `working` is true, for all four from 16:58 on the story's Thursday until the books are delivered, and for Nora until a player who delivered them has had her thanks. When one of them answers a knock, stand them at their old outdoor point so the present greeting still works. This item deletes no file.

## Coverage

The rules cover all 47,040 homes in Waterloo and 99,812 in Kitchener that population synthesis defines, or 146,852 homes with 372,535 people. Until it is built they cover the 1,000 households in the extract. Only h0001 at 318 Lester Street and h0002 at 308 Lester Street have a mapped home today.

The extract's columns are for 17 September 2026. The last applies the same share to population synthesis's counts.

|Type|Homes in both cities|Homes in the extract|Dinners shared by two or more|Expected in both cities|
|---|---|---|---|---|
|alone|38,880|260|0|0|
|couple|34,670|237|187|27,356|
|coupleChildren|41,052|281|278|40,614|
|oneParent|12,870|75|68|11,669|
|nonFamilyShared|9,515|93|27|2,762|
|familyPlus|4,665|26|24|4,306|
|threeGenerations|4,290|24|24|4,290|
|multipleFamilies|910|4|4|910|

The total is 91,907 of 146,852, or 62.6%, against 612 of 1,000.

On that Thursday the 1,000 households have 901 dinners, leaving out roommates who eat apart, and 716 of them are cooked. They draw 718 loads of laundry in 533 homes and run 650 in 496, because nobody is home and awake for the rest, or it is past 21:00. They pack 733 lunches and take 1,557 showers and 32 baths. Stories are read in 74 homes. An argument is due in 56 and finds a time in 44. The table gives the state of the 2,493 people at six moments, before care placements. Preparing food includes packing. Other leisure and fillers make up most of the rest.

|Time|Asleep|Away|At a meal|Preparing food|Shower or bath|Desk or homework|Television, 15 and over|Homes with someone awake|
|---|---|---|---|---|---|---|---|---|
|02:00|2,193|278|0|0|0|0|6|22|
|07:15|843|244|452|162|46|9|0|752|
|12:30|278|999|377|108|0|43|120|795|
|18:30|0|240|649|259|0|74|325|963|
|20:30|150|239|35|24|59|208|469|962|
|23:00|1,772|278|25|0|2|12|139|378|

Saturday 19 September has 912 such dinners, 746 loads drawn and 671 run, 220 packed lunches, 82 homes with a story and 57 arguments due with 52 placed.

Owners of residence halls, care homes, shelters and hotels decide the day there. Student houses use the roommate rules for now.

## Art direction

Everything but five hand props comes from other items. Model those in Blender with `tools/things/household-home-routines/build_props.py`. All sizes are chosen.

|Prop|Size in metres|Look|Triangles, full and reduced|
|---|---|---|---|
|Lunch bag|0.25 × 0.16 × 0.28|Soft insulated bag, webbing handle, zip|700 and 220|
|Lunch box|0.21 × 0.15 × 0.07|Two-part plastic box, two clips|500 and 160|
|Picture book|0.25 × 0.25 × 0.012|Hard cover, four bendable leaves|800 and 260|
|Exercise book and pencil|0.276 × 0.213 × 0.006, pencil 0.18 long|Stapled ruled book, worn corners|450 and 150|
|Game controller|0.155 × 0.105 × 0.06|Two grips, two sticks, four buttons|900 and 280|

Use the material library, with eight colours for bags and boxes and scuffs on children's things. Picture-book pages hold original paintings of local scenes, such as geese on a pond. Use no real brand, character or title.

All five share one 512 × 512 atlas. The two books and the lunch bag each take a 256 × 256 tile and the other two 256 × 128 each. Use three maps, compressed as KTX2 at 1 byte per texel. With mipmaps the memory is 262,144 × 3 × 4 ÷ 3 = 1,048,576 bytes, or 1.0 MB.

The reduced mesh takes over at 12 m and its surface stays within 3 mm of the full one. With a 55 degree field at 540 pixels high, a metre at 12 m covers 540 ÷ (2 × tan 27.5° × 12) = 43.2 pixels, so 3 mm covers 0.13.

From 8 m a person of 1.70 m is 1.70 × 64.8 = 110 pixels tall. Eating, reading, cooking, quarrelling and sleeping must be told apart by silhouette at that size.

Render the props beside the dish stack and sponge in `public/assets/sink.glb` and the approved resident in the art reference set.

At most 24 bodies in homes carry props, chosen. The worst case is 24 × 900 = 21,600 triangles. Instancing gives 5 draw calls in the main view and 5 in the shadow view. The limits for this item on a computer are 25,000 triangles, 10 calls and 1.5 MB. On a phone they are 7,000 triangles, above 24 × 280 = 6,720, 5 calls and 1.5 MB. Processor time a frame is at most 0.5 ms on average and 1.0 ms at the 95th percentile. Composing one household takes at most 2 ms, and at most one is composed in a frame. All these limits are chosen and none is measured, so milestone 1 must time `compose` first.

## Milestones

```json
[
 {"title":"Plan every household's day and put people in the right rooms","goal":"Compose every household's day from its members, duties and date, register it with the planner, and show each person in the right room at the right object at any instant."},
 {"title":"Mornings from waking to leaving","goal":"Play waking, bathroom queues, washing, breakfast, packed lunches and staggered departures."},
 {"title":"Dinner, kept plates and dishes","goal":"Play cooking, eating together or alone, plates kept for late workers and dish washing, with counts that match the kitchen."},
 {"title":"Evenings, laundry, stories and sleep","goal":"Play television, video games, homework, laundry, baths, bedtime stories and sleep, with matching lamp, curtain and screen requests."},
 {"title":"Arguments, interruptions and recovery","goal":"Play arguments with a true cause and a lasting result, answer knocks, and recover from intruders, power cuts, reloads and failed services."},
 {"title":"Every home in both cities","goal":"Cover every household in Waterloo and Kitchener, give each dependent item its hook, match the time-use curves and meet the detail and performance limits."}
]
```

## Acceptance checks

None of these checks has been run. Expected values come from the rules and the scratch calculation. Before the six dependencies are built only check 1 can pass, since `compose` reads the extract in Node.

Milestone 1 supplies `node tools/things/household-home-routines/check.mjs --through N --out DIR`, with DIR outside the source folder. It also supplies `walk.homeLifeQA`, only on localhost with `?qa`, through a getter in `main.ts` near line 1265, with reset, fixture, pin, force, advanceTo, scene, stand, knock, visitor, fault, trace, snapshot, capture, measure and stats.

**Setup H.** Use Chrome on Ralph, Metal, 960 × 540, device scale 1 and empty storage. Open the page through the [capture harness](capture-harness.md) with `when` at the check's date and time in Toronto and `seed` 12345. Wait for `walk`, a ready body, no loading screen and fonts.

`fixture(household, date, minute, snapshot)` asks the furnishing item's isolated instance for house H of the [layout checks](interior-layout-generator.md), with its 14 × 16 m floor, 14 windows and front door centred 7 m along the front, year 2012, seed 421. Positions are metres east and south from the front left corner, so the house lies at negative south. This item adds flat ground for 20 m around and draws the house. The named household lives there with its real members and duties, capacity equal to its members, tidiness 0.5, world seed 1 and trait modifiers at zero. The weather is Clear. The player starts at (7, 6) facing yaw 0, which is north, empty handed, with no other people.

The instance has its own clock, starting at the given minute, and its own `createResidents` and relationships, so nothing reaches the live save. Milestone 5 registers its world with Perception, with the house's walls and full light. No earlier check uses sight or hearing. `force` sets a named draw. `advanceTo` runs the instance's clock to a minute at 60 steps a second for the last 20 s and counts earlier activities without playing them. Harness ticks stop at one hour, so do not use them.

**Player view and wide view.** `stand(room)` searches the openings for the lowest-numbered window whose `LayoutService.windowRoom` is that room. It puts the player on the ground 2.5 m straight out from the middle of the glass, facing it, with pitch 0 and the ordinary chase camera. The separate wide camera's eye is 9 m out from the glass, 6 m to the player's left and 5 m up, and it looks at the middle of the glass with a 55 degree field. Harness cameras are fixed at 56 degrees, so set this one between `walk.update` and `walk.render`, then restore it. For a room with no window, both stand outside its door, at 1.2 m and 3 m. Save both views and the scene at each moment a check names. Wait on events, with a 90 s limit on each. A missing picture fails the check, as does a console error the check did not cause.

**Setup R.** This is the live game, opened by the harness as above, at the H pose of the [interior runtime](enterable-interior-runtime.md) outside 318 Lester Street. The player is at (435.05, −735.6) with yaw −1.12 and pitch 0.10. The wide camera looks from (434, 15, −740) to (442.25, 13, −739.09), in east, height and south, with a 76 degree field. A `when` pins the clock. To let it run, call `walk.clockQA.unpin()` and then `walk.waterloo.set({sky: 'Clear'})` without a minute, since a set minute also stops the Lester story.

1. Milestone 1, whole day. Require `day` to give every time in the worked table exactly. Then run all 1,000 households and compare the week with the survey table. Require the Coverage counts exactly, zero overlapping main activities, zero breaches of "What fits the hour", and 21 homes marked `inferred-care`. Repeat in reverse household order and require equal bytes.

2. Milestone 1, both views. In setup H load h0003 on 17 September 2026, the date for every later check unless stated, at 19:05 and use `stand` for the room with the dining table. Require Jules, Noah, Fran and Erin at one table and Ray away. Turn the player away for 10 s and back and require the same four 10 s further on. At 02:00 require all five in their own beds.

3. Milestone 1, edge cases. Query h0003 at 23:59:59.999 and 00:00:00.000 between 16 and 17 September and require one sleep key for Erin. Query 1 November 2026 and 14 March 2027 and require days of 1,500 and 1,380 minutes and no activity between 02:00 and 02:59 on the second. In setup R at 19:30 on 17 September, require `scene` to place Ivo at dinner, 19:21–19:51, and Maya away. Require nobody on the porch, where the game today draws both, and both back when this item stops. Require the window right of the door to show the room `windowRoom` names, with Ivo in it only if he dines there.

4. Milestone 2, a family morning. In setup H play h0003 from 05:30 to 08:40, jumping between events. In the kitchen require Noah and Erin seated and Ray standing with food at 07:12, Fran at breakfast at 07:20 and Noah packing at 07:37. Require three lunches, packed by Ray at 07:15, Noah at 07:35 and Fran at 07:40, and departures at 06:35, 08:00, 08:05 and 08:35 for Jules, Fran, Erin and Noah, each within 60 s. Erin carries the lunch Ray packed.

5. Milestone 2, bathroom queue. On Saturday 19 September in h0003, force Jules, Noah, Ray and Fran to wake at 06:30 with `shower` and `showerPeriod` at 0. With two bathrooms require showers at 06:35, 06:35, 06:43 and 06:43, ending at 06:51. With one closed require 06:35, 06:43, 06:51 and 06:59, ending at 07:07. In both runs no bathroom holds two bathers, its door is closed, no bather shows in the wide view, and anyone waiting stands 0.7 to 0.9 m from the door.

6. Milestone 2, weekend and night work. Load h0003 on 19 September. Require waking at 07:35, 07:51, 08:06, 08:55 and 09:25 for Noah, Jules, Erin, Fran and Ray, and no school lunch. Load h0004 on 17 September at 10:00. Require Lila and Lin asleep, 06:55–14:55 after returning at 06:25, with closed curtains requested. At 15:20 require them at breakfast, 15:15–15:40.

7. Milestone 3, dinner together. In setup H play h0003 from 18:44 to 19:48 and from 22:24 to 22:51. Require Noah to heat dinner from 18:45, four to eat from 18:55 and Fran to wash from 19:30 to 19:47. Count pieces from zero at midnight. Breakfast gives 5 × 2 + 3 preparations = 13. Ray's lunch gives 2 + 1 = 3. Dinner gives 4 × 2 + 1 = 9. Require 13 + 3 + 9 = 25 waiting at 19:29 and 0 at 19:47. Ray eats from 22:35 to 22:50 and leaves 2. At 19:10 each plate is half full. Capture 18:50, 19:10, 19:40 and 22:40.

8. Milestone 3, other homes. At 18:30 require Drew of h0009 alone at a meal, 18:24–18:54. In h0002 require Nora eating alone at 20:07–20:37 and Bea at 21:55–22:25. Remove Bea's shift, force `jointDinner` to 299 and 300, and require one shared table, then two separate meals. At 18:20 require all four of h0005 at one table, 18:09–18:39. A person who has not read the spec must match four wide views, with h0003's, to couple with kids, single, roommates and three generations.

9. Milestone 3, interrupted cook. Load h0001 at 18:50 while Ivo cooks, 18:41–19:21. Block the burner's supply from 19:00:00 to 19:05:00. Require no meal during the cut, the pan off the heat, and dinner at 19:26. In a second run cut it all evening. Require cold food at 19:21 and one `cut-short` event.

10. Milestone 4, evening. In setup H load h0005 at 19:20. Require Dana on the edge of Lee's bed reading, 19:17–19:32, and Ira at homework, 19:01–20:31. Require one page turn in any 20 s. At 19:33 require Lee asleep, the lamp request gone 10 s after Dana leaves, and the curtain request on. At 20:00 require Dana and Chi watching one screen with one programme key.

11. Milestone 4, laundry, games and sleep. In h0002 require Nora to load the washer at 19:28–19:31 and the wash to end at 19:31 + 45 = 20:16. It moves at 20:37–20:40, after she eats, dries by 20:40 + 50 = 21:30 and is folded by 21:40. At 19:10, inside Drew's 18:30–20:00 technology block, force `gameScreen` to 499 and then 500 and require a video game and then a computer or phone. In h0005 force Ira to a game at 20:40 while Dana and Chi hold the lounge screen and require another screen. At 02:00 require zero lamp and screen requests in h0003.

12. Milestone 4, limits of the night. Force one load in h0001 at 21:00 and then 21:01 and require a load and no load. Force `story` for Lee to 609 and 610 and require one and none. Require 10 and 80 minutes of homework at ages 6 and 13. Force Jules to wash and Fran's dinner to end at 20:55 and then 20:56. Her limit is 21:55 − 30 minutes = 21:25. Require 30 minutes of homework, 20:55–21:25, and then none with one report.

13. Milestone 5, an argument with a cause. In setup H load h0001 at 20:34 and use `stand` for the room where Maya eats. The household draws 68 against its cutoff of 99. The topic draw is 0.5946 × 112 = 66.6, inside money's 65 to 91. Require Ivo to set off to her at 20:35:00, topic money, one `shout`, and an end after 136 s at 20:37:16 with Maya's apology. Require hand beats 0.85 s apart within 0.05 s, turns of 3 to 7 s, every line shown, by caption if recorded and by notice if not, Ivo's liking up 1 with trust unchanged, and one mood event each if moods are installed. Maya's meal still ends at 20:50. Capture 20:36:15 and 20:37:10.

14. Milestone 5, quiet arguments. Load h0005 at 20:20. Require Dana and Chi to argue for 197 s from 20:21:00 at speaking volume with no `shout`, and then Chi to leave for 20 minutes. Force h0001's start to 22:49, 22:50 and 22:51 with both kept awake to 23:59. Require two arguments and then none. Force 240 s at 22:50 and require an end at 22:54. Force `argueEnd` to 699, 700, 899 and 900. Require apology, walk-off, walk-off and insult, with the stated liking applied once even after a retry.

15. Milestone 5, knock and stranger. Load h0003 at 19:05. Send a knock at 19:06:00 and require one person aged 13 or over to answer and return, and the others to look toward the door for 1.5 s and stay seated. In H place the visitor inside the dining room at 19:12:00. Require all four to stop eating within 1.0 s. Remove the visitor at 19:13:00. Dinner resumes and ends at 19:25. In setup R at 19:30 walk to the front door, press E and require Ivo to answer.

16. Milestone 5, failures. In setup H, for h0003 at 19:05, withhold the room, stop and restart the home and then deliver the old room. Require one dropped result and no second body. At 19:10:00 take `snapshot`, reload the page, which discards every fixture, rebuild from it and require the same places and half plates. In setup R reload at 19:30 and require Ivo unchanged. Make h0001 throw and require h0003 unchanged and every other feature running. Cut h0002's power from 20:00 to 20:30. Require zero screens and the washer, due at 20:16, to have 16 minutes left at both moments. Jump from 18:00 to 23:00 and require the counts of a played run. Change 65 homes and require the oldest to reset at 04:00 and a save of at most 15,360 bytes. Capture before and after each fault.

17. Milestone 6, both cities. Run `day` for every household of population synthesis on 17 and 19 September 2026. Require 146,852 days for each, all eight types, zero limits breached and a record for every home without a care place. Require shared dinners on Thursday within 5 percentage points of 62.6%, chosen. Average seven days from 14 September and require every hour within the survey limits above. Register a test consumer for each of the four dependent items and require its hook to answer.

18. Milestone 6, a real street. In setup R visit 02:00, 07:15, 18:30 and 20:30. For every opening within 60 m, require the drawn people, lamps and screens to equal `scene`. At 18:30 let the clock run and walk the player along the sidewalk for 60 s, recording both cameras. Require no person to appear, vanish or start an activity because of the approach.

19. Milestone 6, detail. In setup H, at 19:10 with h0003, hold the simulation. Capture each prop and the diners at 12 m and 35 m, with full detail forced and then ordinary detail, from the same pose. Require every 8-bit colour value to differ by at most 1. Repeat with the prop at 11.9 m and 12.1 m. If another item causes a difference, hold it at full detail.

20. Milestone 6, cost. In setup R at 18:30 measure this item's scope for 600 frames after 300 warm-up frames with `tools/things/performance-budget/run.mjs`, which keeps the real clock that the harness replaces, and again with the item disabled. Repeat with 24 residents in six prepared H homes, all holding controllers. Require the limits above, with the phone profile for the phone's. Require at most 2 ms to compose the largest household, of six in the extract, and at most one composed in a frame. Repeat a visit 20 times and require zero growth in listeners, reservations and bodies.

## Out of scope

- The motion items own the finished motions. smart-object-actions and furniture-interactions own the objects.
- home-state-follows-life owns lasting mess, made beds, mail and groceries. window-life owns distant figures behind glass, pets on sills and curtains.
- The lighting and sound items own lamps, window glow and appliance sounds. television-channels and game-video-games own what is on the screens. ambient-resident-conversations owns varied everyday talk.
- student-house-life owns parties, porch life and student turnover. dog-ownership-life, parents-and-young-children and childcare-centres own dogs and little children.
- Violence, medical events and break-ups belong to their own items. Toilet visits come from the planner's relief rules, behind a closed door. Intimacy is never shown.
