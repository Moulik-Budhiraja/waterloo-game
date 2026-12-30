# Personality trait catalogue and effects

## Summary

Every resident aged three or older carries named personality traits drawn from a catalogue of exactly 60, such as brave, hot-headed, gossipy, tidy, night owl and dog lover. A child has one trait, a teenager two and an adult two to four, and the same person always has the same traits, including after a reload. The traits add small, bounded amounts to decisions the game already makes: whether a punched resident fights or runs, how eagerly they talk and pass on news, when they wake, which activities they pick, what they wear and which hobby they follow. Residents also show their traits with short gestures in fitting situations, and they talk about themselves in a new conversation choice, so an attentive player can guess the traits without ever reading a label. Other items read the same traits through one service, `personality-traits`, and never invent their own personality numbers.

## References

Every page below was opened on 23 December 2026. Frame counts are my own counts from the linked file, numbered from frame 0. The Sims and Grand Theft Auto are references for structure, timing and feel only. No name, icon, text, animation or sound is copied from them.

- [The Sims 4, Wikipedia](https://en.wikipedia.org/wiki/The_Sims_4), accessed 23 December 2026. It says adults have three personality traits while children and teens have two, and that traits shape behaviour. Take a few traits per adult and fewer per child.
- [The traits of the Sim, gamepressure](https://www.gamepressure.com/thesims4/the-traits-of-the-sim/z268d0), last updated 29 March 2022. It describes an adult total of four including a bonus trait, and pairs that exclude each other. Take the ceiling of four and the exclusion of opposites.
- [The Sims 4 traits, Bloxodes](https://bloxodes.com/wiki/the-sims-4/traits), updated 25 November 2026. It lists 97 traits, mostly social (28), lifestyle (25) and emotional (21). Take the breadth of the mix. This catalogue is original.
- [Sims 4 argument clip](https://tenor.com/view/sims4-gif-24987131), 24 February 2022, 34 frames at 20 fps. The raised hand is nearest the face at frame 7 (00:00.350) and again at frame 24 (00:01.200). Those 17 frames give 0.85 s between beats, used for `jab`.
- [Sims 4 dance clip](https://tenor.com/view/dishman-sims-sims4-gif-21411827), 3 May 2021, 46 frames at 10 fps. The body is neutral through frame 4, first departs at frame 5 (00:00.500) and is neutral again at frame 44 (00:04.400). Those 39 frames give 3.9 s, used for `dance`.
- [Sims 4 conversation clip](https://tenor.com/view/gif-18668455), 3 October 2020, 54 frames at 10 fps. The hand is low at frame 10 (00:01.000), open at frame 15 (00:01.500), held through frame 20 (00:02.000) and lowered at frame 27 (00:02.700). That gives 0.5 s to raise, 0.5 s to hold and 0.7 s to lower, used for `palms`.
- [GTA V pedestrian hit clip](https://tenor.com/view/gta5-running-gif-26462796), 13 August 2022, 228 frames at 20 fps, with a modified player model. The blow lands by frame 77 (00:03.850) and the pedestrian is running upright at frame 108 (00:05.400), 31 frames or 1.55 s later. Take the quick, unwavering commitment to one answer. The game's own run speed and stagger are kept.
- [GTA Online punch clip](https://tenor.com/view/gta-punch-bash-biff-clout-gif-19183579), 13 November 2020, 20 frames at 25/3 fps. The arm opens at frame 8 (00:00.960), contact is at frame 10 (00:01.200) and the arms are down at frame 14 (00:01.680). That is 0.24 s to contact and 0.48 s to recover. It supports moving only the delay of the shipped counter-punch.
- [Religiosity in Canada, Statistics Canada](https://www150.statcan.gc.ca/n1/daily-quotidien/211028/dq211028b-eng.htm), 28 October 2021. In 2019, 23% of people aged 15 and over took part in a group religious activity at least monthly, and 68% reported an affiliation. So `devout`, held by about 4% of people here, must not stand in for affiliation or attendance.
- [Canadian pet population figures, Canadian Animal Health Institute](https://cahi-icsa.ca/press-releases/latest-canadian-pet-population-figures-released), 2018 figures. About 41% of households had a dog. Owning a dog is common, so `dog-lover` is separate from ownership.
- [Chronotypes in the US, PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0178782), 2017, 53,689 people. Sleep midpoints are close to a normal curve, 25% are earlier than 2:24 and 25% later than 4:15, and people are latest at about 19 years old. Take the spread of nearly two hours between quartiles, and the rule that `night-owl` starts in the teens.
- The current game at commit 448c6af1, run on 23 December 2026 at the poses under Acceptance checks. The measured values quoted there come from that run.

## Player experience

The player passes a woman at a crossing who checks the time, then checks it again. The player says hello and asks what she does for fun. She says that every red light lasts a year and that lately it is mostly speed cubing. The player now knows she is impatient, although the game never said so. Punching the same person on two different saves gives the same answer.

From the player camera the traits show in five ways, and each has its own rule below.

1. A resident plays a short gesture when the situation fits a trait. A shy person draws their arms in when a crowd forms. A dog lover waves at a passing dog.
2. A resident who is punched either fights or runs, and a brave one with the same body as a timid one makes the other choice. A hot-headed fighter swings back sooner.
3. The conversation choice "What do you do for fun?" gives one line in that person's own voice, and each further press gives another trait's line.
4. Texts and invitations match the person.
5. Days, clothes and hobbies differ. The early bird is out at six in running clothes.

A good version is quiet. Most residents, most of the time, walk or sit exactly as they do now, and one gesture somewhere in view every several seconds rewards looking. The person's words, habits and reactions all point the same way.

A bad version turns the street into a pantomime with everyone gesturing at once, gives every member of a group the same shrug at the same moment, prints "Hot-headed" over a head, makes timid people flee from a greeting, changes someone's traits after a reload, or links a trait to a person's name, skin, faith, clothes or home.

There is no new button. The new choice costs one press, like every other choice in that panel. Nothing is scored, so there is no trait list or collection counter.

## Behaviour and numbers

Every value here without a named source is chosen, and its reason is beside it or in the sentence that introduces its table. Hundredths means hundredths of the existing 0 to 1 personality numbers. Per 1,000 means an amount added to a cutoff that is compared with a draw from 0 to 999.

### The catalogue

The table is the complete catalogue. Each ID is permanent, because saves store it. The weights are 15 for common, 10 for ordinary and 5 for rare, chosen so that harsh traits such as mean and selfish stay uncommon. There are 25 common, 29 ordinary and 6 rare traits, which total 695 (25 × 15 + 29 × 10 + 6 × 5).

"From" is the youngest age that can have the trait. "Axis" names the base number that makes the trait likelier: `r+` means high resolve, `r-` low resolve, `i+` high interest, `i-` low interest and a dash means neither. "Excludes" lists traits that cannot be held together. Each pair is written once, on its earlier row, and applies both ways. "Courage" and "Talk" are in hundredths. "Call" and "Retell" are per 1,000. In "Routine", `wake` and `lead` are minutes and all others are per 1,000. "Tell" is the trigger and the gesture, and every pair is unique. The effect sizes are chosen so that one trait can move a middling person across a boundary, but cannot move someone from one end of the scale to the other. A hobby is followed by its planner family. "People" is the number who hold the trait today.

|ID|Weight|From|Axis|Excludes|Courage|Call|Talk|Retell|Routine|Style|Hobby (family)|Tell|People|Line|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|brave|10|3|`r+`|timid, anxious|+30|+40|+5|0|sport +60|outdoors|climbing (sport)|bump, palms|110|"I'd rather find out than wonder."|
|timid|10|3|`r-`|outgoing, bossy|−30|+60|−25|−60|social −60, passive +60|casual|jigsaws (passive)|meet, shrink|92|"Oh. Hi. Sorry, was I in your way?"|
|hot-headed|10|3|`r+`|calm, patient|+25|−60|+5|+40|sport +40|street|boxing (sport)|traffic, jab|112|"People drive like maniacs and I tell them so."|
|calm|10|5|—|anxious, dramatic|0|+40|0|−40|passive +40, wake −15|classic|tai chi (active)|traffic, palms|103|"No rush. It'll still be there in ten minutes."|
|anxious|10|5|`r-`|carefree|−20|+80|−10|+20|social −40, lead +6|casual|journaling (passive)|idle, watch|112|"I keep thinking I left the stove on."|
|carefree|10|3|—|perfectionist, punctual|+5|−60|+10|0|active +60, lead −4|street|longboarding (active)|green, dance|109|"I never plan a weekend. It plans itself."|
|stubborn|10|3|`r+`|easygoing|+15|−20|−5|0|household +30|workwear|old radios (passive)|bump, cross|85|"Once I say no, that's it. Ask anyone."|
|easygoing|15|3|—|grumpy, competitive|−5|0|+10|−20|social +40|casual|disc golf (active)|bump, laugh|144|"Whatever you guys pick is fine by me."|
|dramatic|5|5|`i+`|stoic|−10|+40|+25|+60|social +40|thrift|community theatre (social)|crowd, jab|47|"Everything happens to me. Everything."|
|stoic|10|13|`r+`|cheerful|+20|0|−25|−60|social −30, household +30|workwear|woodcarving (passive)|wet, cross|87|"It's fine."|
|cheerful|15|3|`i+`|grumpy, gloomy|0|+20|+20|+10|social +50|casual|ukulele (passive)|meet, wave|137|"Good to see a friendly face out here!"|
|grumpy|10|13|`i-`|—|+10|−30|−15|+20|social −50, passive +30|classic|crosswords (passive)|crowd, cross|81|"They're always digging up some road, eh?"|
|gloomy|5|13|`i-`|playful|−10|0|−20|0|social −40, passive +50|street|sad records (passive)|wet, shrink|54|"It always rains on the weekend."|
|playful|15|3|`i+`|serious|0|−20|+15|+10|active +40|street|juggling (active)|idle, dance|130|"I bet I can make you laugh in ten seconds."|
|serious|10|13|—|goofy|+5|+30|−15|−40|household +30, passive −40|tailored|chess (passive)|sit, watch|96|"I don't really do small talk. What is it?"|
|goofy|10|3|`i+`|—|−5|−20|+20|+10|social +30|thrift|magic tricks (social)|sit, laugh|94|"I once wore two different shoes for a whole day."|
|outgoing|15|3|`i+`|shy, loner|+5|+20|+30|+30|social +120, passive −80|street|trivia nights (social)|crowd, wave|149|"I know half the people on this street."|
|shy|15|3|`i-`|flirty, bossy|−10|+20|−30|−60|social −80, passive +60|casual|model trains (passive)|crowd, shrink|149|"Sorry, I'm not great at this. Talking, I mean."|
|loner|10|13|`i-`|party-animal, family-first|+10|−40|−30|−80|social −140, active +60|outdoors|night photography (active)|alone, gaze|94|"I like a place better once everyone's gone."|
|mean|5|13|`r+`|kind|+15|−80|0|+40|social −40|street|online arguments (passive)|meet, cross|39|"Can I help you, or are you just standing there?"|
|kind|15|3|—|selfish|+5|+60|+10|−20|social +30, household +20|casual|baking for neighbours (social)|bump, brush|160|"If I find a dropped mitt, I put it on a fence post."|
|selfish|5|13|—|generous|−10|−80|0|0|household −120|tailored|online auctions (passive)|food, cross|41|"If there's one slice left, it's mine."|
|gossipy|10|13|`i+`|private|−5|+30|+25|+200|social +60|street|people-watching (active)|crowd, scan|88|"I hear everything. I just can't keep it in."|
|private|10|13|`i-`|flirty|+5|−20|−25|−150|social −30|classic|genealogy (passive)|sit, cross|92|"I'd rather not get into it."|
|flirty|10|18|`i+`|—|−5|0|+20|+10|social +60|tailored|salsa (social)|sit, wave|64|"I'm told I wink too much."|
|bossy|5|5|`r+`|—|+15|+20|+10|+20|household +30|tailored|coaching (sport)|crowd, palms|49|"Somebody has to be in charge. It's usually me."|
|honest|15|5|—|sneaky|0|+60|0|−80|household +20|classic|refereeing (sport)|shop, palms|147|"If they give me too much change, I go back."|
|sneaky|5|5|—|—|−5|−120|0|+30|social +20, lead −2|street|lock puzzles (passive)|shop, scan|46|"I was never here, okay?"|
|suspicious|10|13|—|trusting|0|+50|−15|+20|passive +30|workwear|scanner listening (passive)|alone, scan|92|"I write down licence plates. You never know."|
|trusting|10|3|—|—|−5|+20|+10|0|social +30|casual|pen pals (passive)|alone, wave|117|"I never lock my bike. Nobody's touched it yet."|
|tidy|15|3|—|messy|0|+20|0|0|household +160, wake −15|classic|closet organizing (passive)|mess, brush|163|"I pick up other people's litter. I can't help it."|
|messy|15|3|—|perfectionist|0|−10|+5|0|household −200|thrift|finger painting (passive)|food, brush|168|"Don't ever look in my bag. Things live in there."|
|lazy|15|5|—|energetic, workaholic, ambitious, early-bird|−10|−60|0|0|household −160, sport −120, passive +160, wake +30|casual|couch gaming (passive)|sit, stretch|126|"I'll take the bus for one stop. No regrets."|
|energetic|15|3|—|—|0|−10|+10|0|sport +140, passive −100, wake −20|athletic|pickup basketball (sport)|idle, stretch|155|"I can run ten kilometres and still be wired."|
|workaholic|10|18|—|party-animal|0|−20|−10|−20|social −60, passive −120, lead +6, wake −20|tailored|spreadsheets (passive)|food, watch|64|"I answer email in the shower. I'm not proud of it."|
|ambitious|10|13|`r+`|—|+5|0|+5|0|passive −80, household −20|tailored|side projects (passive)|early, watch|92|"I've got a five-year plan and I'm on year two."|
|competitive|10|5|`r+`|—|+15|−20|+5|+10|sport +100|athletic|ladder leagues (sport)|green, stretch|112|"I don't play for fun. I play to win."|
|perfectionist|10|5|—|—|−5|+10|−5|0|household +100, lead +4|tailored|calligraphy (passive)|shop, brush|108|"One crooked tile and I can't look away."|
|patient|15|5|—|impatient|−5|+20|+5|−20|active +30|outdoors|fishing (active)|traffic, cross|139|"The light will change. It always does."|
|impatient|10|5|—|—|+10|−40|−5|+10|lead −3, passive −40|street|speed cubing (passive)|traffic, watch|90|"Every red light lasts a year."|
|punctual|10|5|—|scatterbrained|0|+20|0|0|lead +10|classic|train timetables (passive)|idle, scan|120|"Ten minutes early is on time."|
|scatterbrained|10|5|—|—|−5|−10|+5|+10|lead −5, household −60|thrift|half-finished knitting (passive)|shop, watch|103|"I go out for milk and come home with a lamp."|
|early-bird|15|5|—|night-owl|0|+10|+5|0|wake −75, sport +30|athletic|sunrise walks (active)|early, stretch|138|"I'm up at five. Best part of the day."|
|night-owl|15|13|—|—|+5|−10|+5|+10|wake +90, passive +60|street|late-night radio (passive)|late, gaze|138|"I don't really wake up until dark."|
|outdoorsy|15|3|—|homebody|+10|+10|0|0|active +200, passive −120|outdoors|birdwatching (active)|green, gaze|135|"I can tell a hawk from a crow by the wings."|
|homebody|15|3|—|party-animal|−10|+20|−10|−10|active −120, social −40, household +60, passive +120|casual|slow cooking (passive)|late, stretch|132|"A good evening is one where I don't go out."|
|sporty|15|3|—|clumsy|+15|0|+5|0|sport +260, passive −80|athletic|shinny (sport)|idle, jab|161|"If there's a puck and a patch of ice, I'm there."|
|clumsy|10|3|—|—|−10|+10|+5|0|sport −60|casual|pottery (passive)|mess, laugh|124|"I drop a coffee about once a week."|
|nerdy|15|5|—|—|−10|+10|+10|0|passive +80, social −20|thrift|tabletop campaigns (social)|idle, palms|125|"Do you want the short version or the interesting one?"|
|bookish|15|5|—|—|−10|+10|−10|−10|passive +100, sport −40|classic|library holds (passive)|sit, gaze|174|"I read while I walk. I've hit two poles."|
|artistic|15|3|—|—|−5|0|+5|0|active +40, passive +20|thrift|street sketching (active)|wet, gaze|146|"I can look at the light on old brick for hours."|
|musical|15|3|—|—|−5|0|+5|0|passive +40, social +20|street|garage band (social)|traffic, dance|133|"I've had the same four chords in my head all day."|
|handy|10|13|—|—|+10|+20|0|0|household +120|workwear|woodworking (passive)|mess, scan|103|"Give me a loose hinge and five minutes."|
|foodie|15|5|—|—|0|0|+10|+10|shopping +80, social +30|thrift|dumpling making (passive)|food, gaze|139|"I have opinions about noodles. Strong ones."|
|dog-lover|15|3|—|—|0|+20|+5|0|active +120|outdoors|dog park visits (active)|dog, wave|131|"I stop for every dog. Every single one."|
|frugal|15|13|—|generous|−5|0|0|0|shopping −60, household +60|thrift|coupon clipping (passive)|shop, cross|119|"Six dollars for a muffin? I'll make my own."|
|generous|10|5|—|—|0|+40|+10|0|shopping +40, social +30|casual|toy drives (social)|food, palms|95|"I buy too many so I can give some away."|
|devout|10|13|—|—|+5|+40|0|−20|social +40, passive −40, wake −10|classic|choir (social)|early, gaze|98|"I like to start the day with a quiet prayer."|
|party-animal|10|18|`i+`|—|0|−20|+25|+30|social +200, wake +60, household −80|street|house shows (social)|late, dance|66|"If there's music on somewhere tonight, I'll find it."|
|family-first|15|18|—|—|+5|+60|+10|0|household +60, social +40, active +20|casual|board game nights (social)|late, watch|105|"Sunday dinner with the family is not optional."|

The clauses of the wishlist entry map to these IDs: brave, timid, hot-headed, gossipy, tidy, lazy, outdoorsy, nerdy, dog-lover, night-owl, frugal, devout and party-animal.

### Who has which traits

A resident's key is the resident-model person ID. A trait is assigned from that key, their age and their two base numbers `personality.resolve` and `personality.interest`. Nothing else is an input. In particular the name, family background, language, neighbourhood, income, job, household, appearance, gender and clothing must never be read.

1. For each trait compute `u`, the first `random` draw from `src/geo.ts` seeded by the resident-model `seed` of `JSON.stringify(['personality-traits', 1, personId, traitId])`. The number 1 is the catalogue version.
2. Compute the affinity. It is `0.25 + 1.5 × value` for a `+` axis, `1.75 − 1.5 × value` for a `-` axis and 1 for no axis. The value is in [0, 1), so the affinity runs from 0.25 to 1.75 and is 1 at the middle. Every trait stays possible for everyone, but a brave label on a cowardly base is rare.
3. Compute the score `−ln(1 − u) ÷ (weight × affinity)`. The denominator runs from 1.25 to 26.25, so it is never zero, and `u` is below 1, so the logarithm is finite. Sort by ascending score and break ties by ID in code-unit order. A trait's score does not depend on the other traits, so adding a catalogue entry later only affects people who draw it.
4. At age 3 or older, take the first trait whose "From" age is 12 or less. At age 13 or older, also take the next trait whose "From" age is 13 or less. At age 18 or older, take 0, 1 or 2 more from the whole list. The count comes from the first draw seeded by `['personality-traits', 1, personId, 'count']`: below 0.2 gives 0, below 0.8 gives 1 and anything else gives 2. Skip any trait already held or excluded by one already held.

An adult therefore has 2, 3 or 4 traits, and three is the usual number, as in The Sims. A child has 1 and a teenager 2. A person younger than 3 has none (chosen, because a toddler's gestures would not be readable). A trait gained as a child stays for life, because steps 1 to 4 repeat the earlier choices first.

The order in which traits were taken is their strength order. The first is the strongest and is the one shown when only one can be shown.

Three authored people use fixed lists instead, so that their existing roles read correctly: `p0001` Ivo has kind, scatterbrained, workaholic. `p0002` Maya has bookish, honest, patient. `p0003` Nora has bookish, easygoing, trusting. These pins live in one table in the module. All other people are derived.

Running these rules on the 2,493 people in `public/assets/population.json` gives 304 people with one trait, 620 with two, 1,198 with three and 371 with four. It gives 2,077 different trait sets. The most common trait is bookish with 174 people and the least common is mean with 39.

### Sums and limits

A modifier is the sum over a person's traits, clamped once after summing. It is read once when a decision is made. The base numbers in `personality` are never written, because voices, faces and saved conversations are derived from them.

|Modifier|Smallest and largest possible sum|Clamp|Used as|
|---|---|---|---|
|Courage|−70 to 90|−40 to 40 hundredths|added to resolve, then clamped to 0–1|
|Call|−340 to 260|−200 to 200 per 1,000|added to a chance of calling for help|
|Talk|−110 to 105|−35 to 35 hundredths|added to interest, then clamped to 0–0.999999|
|Retell|−370 to 340|−200 to 300 per 1,000|added to a chance of passing on news|
|Wake|−130 to 180|−90 to 120 minutes|added to the planner's wake time|
|Lead|−14 to 26|−6 to 12 minutes|added to how early a person sets off|

The possible sums come from checking every allowed set of up to four traits. The six activity sums are not clamped themselves, because their cutoffs are, as shown under Routines. The clamps are chosen so that a base extreme still wins: with a clamp of 0.40, a person with resolve above 0.87 fights while their stamina allows and one at or below 0.07 always runs. In the current population the courage clamp changes 43 people, the talk clamp 203, the lead clamp 24, the retell clamp 17, the wake clamp 15 and the call clamp 1.

### Fight or run

The game now decides with `resolve > 0.47 && hits < stamina − 1` in `Encounters.respond`. Keep that rule and replace only the resolve in the comparison with `temper = clamp(resolve + courage ÷ 100, 0, 1)`.

- With courage 0, temper equals resolve, so an untraited person behaves exactly as today.
- At temper exactly 0.47 the person runs, because the comparison is strict.
- Temper is fixed at the first blow of an encounter and stored on the `Reaction`. A trait that changes during the fight affects the next encounter.
- Stamina, hit counts, damage, knockdown, stagger of 0.26 s, bag drops, dog protection, the run speed of 3.55 m/s and the return speeds stay as they are.
- The encounter length `8 + resolve × 7` seconds keeps the base resolve, because it is recovery and not courage.
- The counter-punch comes `0.55 + resolve × 0.3` seconds after the blow, which is 0.55 to 0.85 s. A hot-headed person uses 0.55 s, the shortest value the game already allows. The contact window that follows, 0.08 to 0.27 s after the counter starts, is unchanged.

In the current population 1,039 of the 1,959 adults have a resolve above 0.47. With traits 1,064 do. Of these changes, 118 people switch from running to fighting and 93 switch from fighting to running.

The timeline of one blow is as follows. The player presses, the existing punch travels and contact is resolved by the damage model. At contact time `t` the service is asked for the person's modifiers, the temper is fixed, and the mode is final. The victim staggers from `t` to `t + 0.26`. A runner then moves. A fighter faces the player and starts a counter at `t + 0.55` to `t + 0.85`. A miss never reaches the decision, so no trait is read and nothing is stored. Holding, releasing or buffering a press changes only the player's own punch. A second contact restarts the counter with the same stored temper. Other items may observe the mode from `t` onwards.

### Conversation

`Connections.ask` gains one choice, "What do you do for fun?", placed directly above "Back". It appears when the resident has at least one trait and the player's trust with them is 0 or more, which is the condition that already guards "What are you up to?".

Each press answers with the strongest trait whose line has not been told yet, exactly as written in the table. From milestone 3 the same answer continues with "Lately it's mostly" and that trait's hobby, for example "Lately it's mostly tai chi." The choice stays available. When every trait has been told, the answer is "You know me by now." Told trait IDs are remembered for each person. A press gives no money, trust or progress.

The existing answers to "What are you up to?" and every errand, trade and phone rule keep using the base interest, because their cutoffs at 0.4 and 0.73 also decide which jobs exist in a save.

### Messages, events, news and calls

- Messages pass `clamp(interest + talk ÷ 100, 0, 0.999999)` through the existing `access.interest(from)` input of messaging-backend. The three voice bands stay split at 1/3 and 2/3. Among the 1,959 adults, 1,365 stay in the same band, 394 move up and 200 move down.
- Events pass `clamp(interest + social ÷ 400, 0, 1)` as the existing `interest` option of the attendance function. The divisor of 400 is chosen so that one party animal's 200 is worth half the scale. The attendance threshold stays `0.1 + 0.5 × interest + 0.25 × affiliation`, so it runs from 0.1 to 0.85.
- Retell and call are supplied to the items that own those decisions. The shipped news service has no per-person chance of passing on a story, so nothing reads retell until resident-chat-groups does. The rule for that item is `clamp(base + retell ÷ 1000, 0, 1)`.
- The same form applies to call for witness-reporting and fight-or-flight-response. A call modifier never makes someone report an event they did not perceive.

### Routines

The daily-routine-planner spec compares one draw per activity with a cutoff per 1,000. Traits change the cutoff, never the draw. The new cutoff is `clamp(cutoff + sum − offset, 20, 980)`. The offsets are household 5, shopping 3, social 10, sport 27, active 25 and passive 10. They are the average sum over the 2,077 residents aged 15 or older, so that traits redistribute activities between people and keep the city's totals close to the planner's sourced rates. The limits of 20 and 980 are chosen so that nobody always or never does anything.

|Activity|Planner cutoff|Smallest and largest result|People selected on 17 September 2026 without and with traits|
|---|---|---|---|
|Household|695|130 to 980|1,433 and 1,431|
|Shopping|263|200 to 380|570 and 568|
|Social|340|20 to 770|670 and 683|
|Sport|199|20 to 732|428 and 433|
|Active|258|113 to 673|532 and 547|
|Passive|592|162 to 980|1,236 and 1,249|

The wake time is the planner's own habit time plus the wake modifier. The planner's habit is 07:00 plus a whole number of minutes from −30 to 30, so the result runs from 05:00 to 09:30 on a day without a duty. When a class, shift or school start needs an earlier rise, the planner's duty rule wins. Lead is added to the planned departure for optional trips. For a duty, only a positive lead is used, because being scatterbrained must not make a teacher miss a class.

### Clothes and hobbies

`styles(personId)` returns the styles of the person's traits in strength order with repeats removed. The eight possible words are those the wardrobe-generator spec defines: casual, athletic, workwear, classic, outdoors, street, tailored and thrift. The wardrobe uses the first word for the most-worn style and later words for variety. Weather, uniforms, dress codes, sport kit and anything a person was explicitly given win over a trait.

`hobbies(personId)` returns the hobby and its planner family for each trait in strength order. When the planner has selected one of the families social, sport, active or passive, it uses the first hobby in that family as the ranked preference. If the person has none in that family the planner's listed rotation applies.

### Values for later items

These values let later items share one personality. Each is chosen and clamped after summing.

- `risk` is in hundredths, from −40 to 40, for crossing against a light or running for one. It is courage plus 25 for impatient, 15 for carefree, 10 for scatterbrained, −25 for patient, −15 for anxious and −10 for calm. The crossing item's rules for children win over it.
- `warmth` is in hundredths, from −40 to 40, for greeting or glaring at the player. It is talk plus 15 for kind, 15 for cheerful, 10 for trusting, −20 for grumpy, −30 for mean and −15 for suspicious.
- `dogs` is in hundredths, from −60 to 60, for approaching or avoiding a dog. It is the sum of 60 for dog-lover, 15 for outdoorsy, 15 for kind, 10 for playful, −30 for timid, −25 for anxious and −10 for perfectionist. A dog-lover's result is never below 10.
- `composure` is in hundredths, from −40 to 40, for freezing, shrieking and startle strength. It is courage plus 25 for calm, 25 for stoic, 10 for patient, −25 for dramatic, −20 for anxious and −10 for shy.

### Tells

A tell is one short upper-body gesture.

|Trigger|It is true when|Priority|
|---|---|---|
|bump|the player's centre came within 0.75 m horizontally and 0.6 m vertically during the last 1 s, at most once every 10 s for one person|1|
|dog|a dog that is not theirs is within 6 m|2|
|meet|the player is within 2.5 m|3|
|traffic|a car moving at 3 m/s or more is within 8 m|4|
|food|they are dining or at a food counter, or are within 3 m of one|5|
|shop|they are within 5 m of an open shop door|6|
|mess|a bin or a piece of litter is within 3 m|7|
|sit|they are seated|8|
|wet|rain or snow is falling and they are outdoors|9|
|crowd|four or more other residents are within 6 m|10|
|alone|no other resident is within 12 m|11|
|green|they are outdoors within 5 m of a catalogued tree|12|
|early|the local time is 05:00 to 08:59|13|
|late|the local time is 21:00 to 03:59|14|
|idle|they are standing with no activity pose other than talking|15|

The distances are chosen from what a person could plausibly react to on a sidewalk. They are measured in the horizontal plane and need a height difference under 2 m, so a car on a bridge above does not count. The triggers for dog, meet, traffic, food, shop and mess also need a clear line between the two points at 1.2 m height, using the same solid test as perception. Glass and an open door pass it. A wall, a closed solid door and a floor do not.

Scheduling uses the game clock's elapsed seconds and pauses with it.

- Conditions are checked every 0.5 s. Checks for different residents are spread over the frames of that interval.
- The first tell is due `3 + 5u` seconds after a resident enters the selected crowd. Later tells are due `35 + 20u` seconds after the previous start. Counting `n` from 0, `u` is the first draw seeded by `['personality-traits', 1, personId, 'tell', n]`. With at most 43 people and an average gap of 45 s, about one gesture starts each second in every direction around the player.
- At a due check, take the trait with a true trigger that was shown least recently. Break ties by priority and then by strength.
- If no trigger is true for 10 s after the due time, play the motion of the strongest trait whose trigger is not bump, dog or meet. This makes everyone readable even on a quiet path. If there is no such trait, wait.
- At most 3 tells play at once. The same motion cannot start within 8 m and 6 s of another start of that motion. A tell blocked by either rule stays due and is tried again at the next check.
- A tell is refused during an encounter, a fall, flight, a conversation with the player, a greeting wave, a lift ride, a controlled body or any activity that holds an arm. The standing `talk` pose that Alex and other chatting residents use does not hold an arm, so a tell may replace it for its length. It is also refused when `owns(body, 'ArmL')` or `owns(body, 'ArmR')` is true for an arm the motion needs. While seated, only motions marked "yes" below may play.

|Motion|Length|Shape, with hand positions in metres as right, up, forward from the feet of a 1.75 m adult|Seated|
|---|---|---|---|
|palms|1.70 s|both hands rise to (±0.30, 1.10, 0.34), 0.5 s up, 0.5 s hold, 0.7 s down|yes|
|shrink|3.0 s|hands meet at (±0.08, 1.05, 0.22), head pitches down 0.20 rad|yes|
|jab|2.2 s|right hand moves from (0.16, 1.36, 0.20) to (0.22, 1.28, 0.42), twice, 0.85 s apart|yes|
|watch|1.6 s|left wrist to (−0.10, 1.22, 0.30), head pitches down 0.35 rad|yes|
|dance|3.9 s|hips sway 0.03 m each way at 1.0 Hz, forearms to (±0.22, 1.10, 0.25)|no|
|cross|4.0 s|right hand to (−0.16, 1.18, 0.24), left hand to (0.16, 1.22, 0.22)|yes|
|laugh|1.6 s|chest pitches 0.10 rad three times, head up 0.15 rad|yes|
|wave|1.72 s|the existing `wave(actor, t)`|yes|
|gaze|2.6 s|head pitches up 0.40 rad, arms unchanged|yes|
|brush|1.8 s|right hand strokes the left forearm twice at (−0.12, 1.12, 0.26)|yes|
|scan|2.4 s|head yaws 0.65 rad left, then 0.65 rad right|yes|
|stretch|3.0 s|both hands to (±0.25, 1.95, 0.05), shortened by `reach` to the arm's length|no|

Three lengths come from the counted clips and `wave` is the shipped value. The rest are chosen between 1.6 and 4.0 s, close to the 1.70 to 3.9 s range of those four. Hand heights scale with the actor's height. In the game's axes, forward is negative z, a positive `Head.rotation.x` looks up and a positive `Head.rotation.y` turns left. Motions other than `palms`, `jab` and `wave` ease in over 0.35 s and out over 0.45 s with `smooth`. A walking resident keeps walking at the same speed on the same route, with only the upper body changed.

## States and edge cases

- A trait set is `none` (under 3 years or no resident record), `derived`, `pinned` or `changed`. All four are answered synchronously. An unknown person ID returns an empty set and zero modifiers, never an error.
- Birthdays are read from the resident record when a decision is made. At 13 and at 18 a person gains traits and loses none. If a birthday falls during an encounter the stored temper stays.
- Traits can change through story events. `change(personId, {add, remove}, expected)` validates the whole request and then makes one resident-model commit. The person's limit after a change is 2 traits as a child, 3 as a teenager and 4 as an adult, chosen as one more than the usual number. The call returns `changed`, `same`, `stale`, `conflict`, `full`, `too-young` or `unknown`, and only `changed` writes. To replace a trait with its opposite, name both in one call.
- The effective set starts with added traits, newest last, then derived traits in strength order that were not removed and are not excluded, up to the limit. A removed trait does not come back at a birthday.
- If a commit fails, nothing changes in memory and the caller receives `stale` or the resident-model error. A result that arrives after the feature has stopped is ignored, because the resident record is read again at the next start.
- If the saved told list is missing, of another version or malformed, it is replaced by an empty list and nobody's traits are affected. An unknown trait ID in a resident record is ignored and kept, so an older build does not erase a newer trait.
- If this feature fails to start, `Encounters.temper` stays unset, the interest inputs stay unset, the extra conversation choice is absent and no tell plays. The game is then exactly the current game. Teardown clears those hooks, ends all tells within the same frame and stops the subscription.
- A tell that is interrupted by a blow, flight, a conversation or a grab fades out over 0.12 s and then the other pose owns the arms. An interrupted tell counts as shown. A resident who leaves the selected crowd loses the tell state. On return the first tell is due after `3 + 5u` seconds with the next unused `n`.
- A tell cannot move a body, so it causes no contact. If an arm would enter a wall within 0.45 m in front of the chest, only `gaze`, `scan` and `watch` may play. When the player bumps a resident, the existing separation decides both bodies' positions, and the tell only follows.
- Pause freezes a tell. Loading, sleeping or travelling restarts the schedule and never plays missed tells.
- Told trait IDs persist across a reload. Tell timing, the last motion and stored tempers do not.
- Rain, snow and darkness change only which triggers are true. No trait depends on the season.
- The player character has no traits from this item, and `traits('player')` is empty.
- Dead residents keep their set for memories and stories, but they play no tell and answer no question.

## Interfaces

### What it provides

The module lives in `src/things/personality-traits/` with `index.ts` for the pure catalogue, assignment and sums, `thing.ts` for the feature and `tells.ts` for poses. Tools live in `tools/things/personality-traits/`. The feature requires `resident-model` and `save-state` and provides this service.

- `catalogue`: the frozen table.
- `traits(personId)`: IDs in strength order.
- `has(personId, traitId)`: a boolean.
- `modifiers(personId)`: a frozen object with `courage`, `call`, `talk`, `retell`, `wake`, `lead`, the six activity sums, `risk`, `warmth`, `dogs` and `composure`, already clamped.
- `temper(personId)`, `interest(personId)` and `eventInterest(personId)`: base plus modifier, already clamped.
- `styles(personId)` and `hobbies(personId)`.
- `line(personId)`: the next untold trait and `told(personId, traitId)` to record it.
- `change(personId, request, expected)`: the only way to alter traits.
- `subscribe(listener)`: called with a person ID after a change or birthday. Results are cached by person ID, age stage and resident serial, and that listener clears the entry.
- `tell(personId)`: the running motion, its elapsed seconds and its trait, for bark and gaze items to follow.

The saved record is `{version: 1, told: {[personId]: string[]}}`. Trait changes are not saved here. They are resident-model `trait` operations from the producer `personality-traits`, with the key `personality-traits/ID` and the value 1 for added or 0 for removed.

### What it uses

- resident-model supplies `get`, `resolve('city', id)`, `commit`, `subscribe`, age and the base personality. Its spec already reserves trait IDs and modifiers for this item, supplied once at decision time without rerolling the base.
- save-state and feature-modules supply `ctx.checkpoint` and the lifecycle.
- localized-text-system supplies the text. Add the 60 lines, 60 hobby names, the question, the hobby sentence and the closing answer as message keys in `messages.ts`, and list the untranslated French entries in `tools/things/localized-text-system/fr-CA-pending.json`. The lines pass through the same `show` call as other answers, so a voice plays if the voice pipeline can speak it and the text alone appears if not.
- character-animation supplies `owns` and the shared bones. Tells use the lowest `personal` layer.
- daily-routine-planner and wardrobe-generator have specs but no code at this commit. Until they are built, their part is proven through the service functions and the count script in the checks. Their builders read `modifiers`, `hobbies` and `styles`. If they are built when milestone 3 runs, connect them then.

### Who decides

The encounter reducer decides fight or run and only reads temper. When fight-or-flight-response is built it takes over the decision and must use this courage and composure instead of its own personality draw. An encounter, a conversation with the player, a held object or an activity that holds an arm always beats a tell. The planner decides the day, the wardrobe decides the outfit and relationships decide trust. Where a relationship and a trait disagree, the relationship decides.

### Hooks for items that depend on this one

- reactions-to-player reads `warmth`, `composure`, `traits` and the bump trigger. It owns the reply to a bump, and the bump tell yields to it.
- fight-or-flight-response reads `courage`, `composure`, `call` and `has(id, 'family-first')`.
- dog-behaviour reads the owner's `dogs`, `courage` and `composure`. A dog's own temperament belongs to that item, and human traits are never given to a dog.
- street-crossing-behaviour reads `risk` and `lead`.
- residents-reactions-to-animals reads `dogs`, `composure` and `has(id, 'outdoorsy')`. It owns the approach to a dog, and the dog tell yields to it.
- witness-reporting reads `call`. resident-chat-groups reads `retell` and `talk`. resident-dialogue and resident-voice-barks read `traits` and `tell`.
- moods-and-emotions adds its own temporary amounts after this item's clamp. It must not write traits.
- hobbies-and-quiet-pastimes and hobby-and-sports-gear-home read `hobbies`. worship-and-congregations may raise attendance for `devout` but must draw ordinary attendance from its own data. driver-personalities-and-road-rage reads `courage`, `risk` and `has(id, 'hot-headed')`.

### Existing code and how it keeps working

|Existing code|Change|
|---|---|
|`character(id)` in `src/encounters.ts`|Unchanged and pure. Its uses in body registration, restore, `connections.ts` errands and dog bites, `crowd.ts` dog protection and resident-model stay on the base values.|
|`Encounters.respond`|Reads the optional `temper?(id)` and `hot?(id)` hooks. With no hook it uses the base resolve.|
|`tests/encounters.test.mjs`, `recovery.test`, `contact`, `device-rival.test`, `driver-return.test`, `phillip-exit.test`, `repairs.test`, `free-roam.test` and `game-clock.test`|They build an unbound `Encounters` with no hook and keep every result.|
|`tests/play.mjs:372` and `:375`, `tools/things/held-props-and-grips/impact.mjs` and `tools/things/damage-model/probe.mjs`|All three use resident 100064. It must fight after one blow and run after three more. Its traits are calm, foodie and flirty, so courage is 0 + 0 − 5 = −5 and temper is 0.566840 − 0.05 = 0.516840, which is above 0.47. Its stamina of 5 makes it run at the fourth blow. The assertions hold.|
|`tests/driver-return-play.mjs:47`|It needs its chosen driver to fight. Run it in milestone 2. If that driver's derived mode is now `run`, force an empty trait set for them through the test control in that script and keep the assertion.|
|`Connections.ask` and `talk`|One added choice. Tests that find choices by text keep working. A test that indexes a choice by position must be changed to find it by text.|
|Voice cast, faces and saved messages|They read the base personality or stored words, neither of which changes.|
|Events already planned in a save|Keep their stored attendance. New plans use `eventInterest`.|
|`src/crowd.ts` pose pass|The tell is applied after the activity pose and beside the greeting wave. Routes, seeds and speeds are not touched.|
|Resident-model save|No format change. The existing trait rows carry changes.|

Nothing is deleted or moved, and no build step is added.

### Test controls

Milestone 1 delivers `walk.traits` in the `?qa` page, with these functions. Later milestones add the ones marked.

- `force(personId, ids | null)` replaces a person's effective set in memory without saving. `null` restores it.
- `audit()` returns the counts used in check 1.
- `reset()` clears forced sets, told lists and tell state. `trust(personId, value)` sets the player's trust for a check. `failNext()` makes the next start of this feature throw after it has installed its first hook.
- `view([x, y, z], [x, y, z], fov)` renders once from a recording camera that is separate from the player's camera and then restores it, in the same way as `walk.residents.renderPair`.
- Milestone 4 adds `tell(personId, trigger | null)` to make one trigger true for one person and all others false, `clock(seconds)` to restart tell scheduling at a given elapsed time, `hold(personId, motion, seconds)` to freeze one pose, `detail('auto' | 'full')` which passes through to the level-of-detail full mode, and `trace()` which returns every start with its time, person, trait, motion and position.

## Coverage

The item covers every resident record, which is all 2,493 people in the current population file, crowd residents such as Alex whose seat keys are not in that file, and anyone the resident model adds later. Placement comes only from where residents already are. The playable map at this commit does not reach downtown Kitchener: `walk.go(3840, 2050)` fails with "Unavailable destination". Nothing in this item depends on the map edge, so residents there gain traits and tells on the day the map reaches them. The game selects at most 43 crowd actors on desktop and 26 on mobile, and those are the bodies that can play tells.

All 60 traits occur in the current population. The "People" column of the catalogue gives each count, from 174 for bookish to 39 for mean.

There are 12 motions. The strongest trait's style gives casual to 670 people, thrift 415, street 406, classic 347, athletic 284, outdoors 260, tailored 68 and workwear 43. Job uniforms are separate from this.

## Art direction

The item adds no mesh, texture, material or light. Its only visible part is the pose of existing resident rigs.

- Silhouette: each motion must be recognisable from its outline at 10 m in the normal camera. Crossed arms close the outline, a stretch raises it, a shrink narrows it and open palms widen it. `watch` and `brush` differ by the head, which drops only for `watch`.
- Motion: gestures start from the current pose, have weight in the shoulders and settle. Elbows keep the natural bend from `reach`, hands stay at least 0.04 m from the chest and never pass through a bag strap or the other arm.
- Materials, wear, text and markings: unchanged. There is no icon, badge or text over a person.
- Detail and distance: the pose is applied to the bones before any level of detail is chosen, so every detail version of an actor shows it. No distance drops a tell, because that would be a visible change. The actor's own detail rules belong to level-of-detail and crowd-rendering.
- Budget: per actor 0 triangles, 0 draw calls and 0 MB of texture memory. At the worst case of 43 actors, 43 × 0 = 0, and no compressed texture format applies. The working memory is at most 2 KB for each cached person and 1 MB for 500 cached people, after which the oldest entry is dropped.
- Time: a median of at most 1.0 ms to assign one person who is not cached, at most two such assignments in one frame outside a decision, and at most 0.30 ms per frame on average for all checks and poses with 43 actors. These are chosen to stay under 2% of a 16.7 ms frame.
- Reference asset: render the tells beside the approved resident pair at Lester Street, the player and Nora, as shown by `walk.residents.renderPair(true)`.

## Milestones

```json
[
  {"title": "Stable traits for every resident", "goal": "Add the 60-trait catalogue, the age-staged assignment, pins, sums, changes through resident-model, the service, saved told lists and the walk.traits test controls, with no change to what residents do yet."},
  {"title": "Traits decide a fight and a conversation", "goal": "Feed temper into the encounter decision, shorten the hot-headed counter, add the question about fun with one line per trait, and pass trait-adjusted interest to messages and events."},
  {"title": "Traits shape days, clothes and hobbies", "goal": "Provide routine, wake, lead, style and hobby values with population balance, connect the planner and wardrobe if they are built, and add the hobby sentence to the conversation."},
  {"title": "Readable tells across the whole map", "goal": "Play the twelve gestures from their fifteen triggers for selected residents everywhere on the playable map, in either city, with scheduling limits, interruptions, full-detail parity and the performance budget proven."}
]
```

## Acceptance checks

Milestone 1 delivers `node tools/things/personality-traits/check.mjs --case N --out DIR`, which runs one numbered check in a fresh page. It extends with each milestone. Every case uses this start unless it says otherwise.

- Load `?qa` at 960 × 540 with a device scale of 1. Before any script runs, set `Date.now` to 17 September 2026 at 21:03:00 UTC, which is 17:03 in Waterloo (21:03 − 4:00), or minute 1,023. Seed `Math.random` with the generator `s = (1664525 × s + 1013904223) mod 2³²` from 12,345. Answer `/conditions` with that clock and no report, and set the sky to Clear.
- Wait for `walk.things.ready`, the `ready` class on the body, `document.fonts.ready` and the loading cover at opacity 0. Then call `walk.residents.pin()`, `walk.clockQA.pin(epoch, 'Clear')` and `walk.traits.reset()`. Advance only with `walk.step(1/60)`.
- Place L, Lester Street: `walk.go(461.62, -688.55, -0.32, 0.17)`, chase distance 2.7 m, `chase.place(-0.32, 0.17)`. The player stands at 461.62 m east, 688.55 m north and 11.43 m up, facing Nora at the doors of 308. The coordinates are east and south, so north is negative.
- Place F, Arts Quad: `walk.go(46.57 − sin(2.2) × 0.83, 42.16 − cos(2.2) × 0.83, 2.2 + π, 0.22)`, which is 45.899 m east and 42.648 m south at 5.53 m up. Resident 100064, called Alex below, stands 0.83 m in front at (46.57, 42.16), aged 42, with resolve 0.566840, interest 0.737482 and stamina 5.
- Wide view of L: `renderPair(true)`, which looks from (459, 15.229, −685) to (462.8, 12.429, −689.15) at 72°. Wide view of F: from (53.57, 10.54, 49.16) to (46.57, 6.54, 42.16) at 72°. Both are recording cameras and do not move the player's camera.

The setups were run in the game at commit 448c6af1 on 23 December 2026. Both views of L and F, the 22:30, 07:30 and rain settings, the conversation panel, one real punch at (600, 360), the park dog walker and the east-side point in check 20 were all reached. Nora, Alex and the park walker were present, and the walker's dog was drawn in one of two visits. At 390 × 844 the panel showed its whole text without scrolling. Four blows on Alex gave fight, fight, fight and run. The person in front at F fought back, and the player lost health at 0.833 s and 2.083 s after contact. The new conversation choice and `walk.traits` do not exist yet, so only the starting state of those steps was run.

1. **Milestone 1, whole population.** Run `audit()` over `public/assets/population.json`. Expect 60 unique IDs, 60 unique lines, 60 unique hobbies, 60 unique trigger and motion pairs, and every exclusion applied both ways. Expect 304, 620, 1,198 and 371 people with 1, 2, 3 and 4 traits, which sum to 2,493, and the 60 counts in the "People" column. Nobody may hold an excluded pair or a trait above their age.
2. **Milestone 1, normal view.** At L with the player camera, `traits` for Nora must be bookish, easygoing, trusting. Her modifiers must be courage −10 − 5 − 5 = −20, talk −10 + 10 + 10 = 10 and call 10 + 0 + 20 = 30. A capture before and after enabling the feature must be identical, because milestone 1 changes no behaviour. No trait word may appear in the page text.
3. **Milestone 1, wide view.** From the wide view of L, list the traits of every selected actor, call `walk.go` to F and back to L, and list them again. Every person present in both lists must have the same traits in the same order. The wide captures with the feature on and off must be identical.
4. **Milestone 1, edge cases.** With resolve and interest 0.5, the key `fixture-13` must give hot-headed at age 12, hot-headed and gloomy at 13, and hot-headed, gloomy, nerdy and dog-lover at 18. The key `fixture-traits` must give nothing at age 2 and outgoing at age 3. Assign 1,000 population members forwards and then backwards with cold caches, and expect 1,000 equal sets. Append a test trait of weight 10 to a copy of the catalogue, and expect every person who does not draw it to keep the same set.
5. **Milestone 1, changes and saving.** For `p0004` Bea, whose set is punctual, dog-lover, tidy, add messy and expect `conflict`. Add messy and remove tidy in one call and expect `changed` with messy, punctual, dog-lover. Repeat with the old serial and expect `stale`. Reload and expect the changed set. Deny the next save with `walk.residents.injectFault()`, change another trait and reload, and expect the last saved set. Replace the told record with `{"version":9}`, reload, and expect an empty told list and unchanged traits.
6. **Milestone 2, normal view of a fight.** At F, run four fresh pages with Alex forced to `[]`, `['timid']`, `['brave']` and `['hot-headed']`. In each, click once at pixel (600, 360) and step 200 frames. Tempers must be 0.566840, 0.566840 − 0.30 = 0.266840, 0.566840 + 0.30 = 0.866840 and 0.566840 + 0.25 = 0.816840. The first, third and fourth must report `fight` and the second `run`. The counter must be 0.55 + 0.566840 × 0.3 = 0.720 s after contact for `[]` and brave, and 0.550 s for hot-headed. The player's first lost health must come 0.80 to 0.90 s after contact for `[]`, since 0.720 + 0.08 = 0.800, and 0.63 to 0.73 s for hot-headed, since 0.550 + 0.08 = 0.630. The current game gives 0.833 s for the unforced resident.
7. **Milestone 2, wide view of a fight.** Repeat the timid and brave cases of check 6 and record the wide view of F every 0.25 s for 3 s from contact. The timid Alex must be more than 4 m from the starting point at 3 s, because (3 − 0.26) × 3.55 = 9.7 m of running is available. The brave Alex must stay within 3 m of the player and turn towards them. Then remove the force and give one blow plus three more, each after the previous stagger ends. Expect `fight` and finally `run`, as in `tests/play.mjs`.
8. **Milestone 2, normal view of a conversation.** At F press E and choose "What are you up to?". The choices must be "What do you do for fun?", "Back" and "See you around" in that order. Press the new choice four times. Expect, in order, "No rush. It'll still be there in ten minutes.", "I have opinions about noodles. Strong ones.", "I'm told I wink too much." and "You know me by now." Trust, money and jobs must not change. Reload, ask again and expect "You know me by now."
9. **Milestone 2, conversation edge cases.** Press the new choice once and then Escape. The panel must close and the resident must be released in the same step. Call `walk.traits.trust` with −1 and reopen, and the new choice must be absent. Punch Alex while the panel shows an answer by calling the encounter contact directly. The panel must close and no further line may appear.
10. **Milestone 2, messages and events.** For Alex, talk is 0 + 10 + 20 = 30, so interest is 0.737482 + 0.30 = 1.037482, clamped to 0.999999. Social is 0 + 30 + 60 = 90, so event interest is 0.737482 + 90 ÷ 400 = 0.962482 and the attendance threshold without affiliation is 0.1 + 0.5 × 0.962482 = 0.581241. For Maya, talk is −10 + 0 + 5 = −5, so interest is 0.119220 − 0.05 = 0.069220. Across all adults expect 1,365 in the same message band, 394 higher and 200 lower.
11. **Milestone 2, start and stop.** Stop the feature while Alex is fighting and expect the fight to finish on its stored temper. The next blow after 20 s must use the base resolve. Call `failNext()`, restart the feature and expect the game to reach `ready` with the current conversation choices. Start it again and expect check 8 to pass.
12. **Milestone 3, planner counts.** Run the case for 17 September 2026 and world seed 1 over the 2,077 residents aged 15 or older. Without traits expect household 1,433, shopping 570, social 670, sport 428, active 532 and passive 1,236. With traits expect 1,431, 568, 683, 433, 547 and 1,249. No cutoff may be outside 20 to 980. The script computes the planner spec's draws itself, so it runs whether or not the planner is built.
13. **Milestone 3, wake, clothes and hobbies.** Bea's wake must be 07:00 − 15 habit − 15 tidy = 06:30. Jin, `p0161`, has homebody, night-owl, energetic, so 07:00 − 23 + (90 − 20) = 07:47. Isabel, `p0269`, has playful, early-bird, punctual, so 07:00 + 9 − 75 = 05:54. Bea's styles must be classic, outdoors and her hobbies train timetables, dog park visits and closet organizing, so an active slot must rank dog park visits first.
14. **Milestone 3, normal view.** At F ask Alex the question with fresh told lists. The first answer must be "No rush. It'll still be there in ten minutes. Lately it's mostly tai chi." The whole answer must fit the panel at 960 × 540 and at 390 × 844 without being cut. From this milestone the hobby sentence also follows each of the first three answers in check 8.
15. **Milestone 3, wide view and edge case.** From the wide view of F, list each selected resident's styles and hobbies, and compare a capture with the feature on and off. If the wardrobe is not connected the captures must be identical and the report must say "wardrobe not connected". If it is connected, only clothing pixels may differ. Force an actor to scatterbrained and impatient, whose lead is −5 − 3 = −8, clamped to −6. An optional trip must start 6 minutes later than planned and a duty 0 minutes later.
16. **Milestone 4, normal view of each tell.** At F, for each of the 60 traits, force Alex to that trait alone, set its trigger with `tell`, restart scheduling and record 12 s from the player camera. Alex's first draw makes the first tell due at 6.596 s, so it must start at the 7.0 s check. It must show the listed motion for the listed length within 0.05 s and return every bone to within 0.01 rad of the same frame without a tell. Seated triggers use a forced seated pose. For `['calm']` with no trigger true, the fallback must start at 17.0 s, the first check after 6.596 + 10 = 16.596 s.
17. **Milestone 4, wide view of a crowd.** From the wide view of F, step 180 s with no forced state. `trace()` must never show more than 3 tells at once, nor two starts of one motion within 8 m and 6 s. Two starts by one person who stays selected must be at least 35 s apart. No route position may differ from a run with the feature off.
18. **Milestone 4, interruptions.** At F start `cross` on Alex and at 1.0 s apply, in separate runs, a blow, a press of E and a held prop. The tell must be gone within 0.12 s, the new action must own both arms and no second tell may start during it. Pause at 1.0 s for 5 s and expect the same pose, then the remaining 3.0 s after resuming.
19. **Milestone 4, time and weather.** At F pin 18 September 2026 at 02:30 UTC, which is 22:30 on 17 September and minute 1,350, and expect `late` true and `early` false. Pin 17 September at 11:30 UTC, which is 07:30 and minute 450, and expect the reverse. Pin 21:03 UTC with Rain and expect `wet` true. 43 residents must be selected in each case.
20. **Milestone 4, coverage.** Repeat a 60 s recording from the player camera at L, at F, in Waterloo Park at `walk.go(388.976, 421.801, atan2(2.2, 0), 0.2)`, and on the east side of the map at `walk.go(1404, 415, 0, 0.17)`. If `walk.go(3840, 2050, 0, 0.17)` succeeds by then, add it for downtown Kitchener. If it still fails with "Unavailable destination", report that instead and expect the case to pass. In the park, dog walker 67 must be within 6 m. Their dog is drawn only when it has clear ground, so report whether it was drawn. Check 16 proves the dog trigger. At each place every visible resident of age 3 or older must have a non-empty trait set, and at least one tell must start.
21. **Milestone 4, guessing.** Record 12 unlabelled clips of 20 s at F, one for each motion, with one forced trait and its true trigger in each. Shuffle them with seed 12,345. A fresh reviewing agent that has not read this spec sees each clip and four trait names, one of which is right and none of which share its motion. At least 9 of 12 must be right. Chance would give 12 ÷ 4 = 3.
22. **Milestone 4, performance.** At F, step 600 frames with the feature on and off. `walk.info()` must report equal calls, triangles and textures in both for the same frame when no tell is active. The current game reports 785 calls, 3,749,707 triangles and 108 textures there. Time the feature's own update with `performance.now()` inside the test control, summed over the 600 frames, and expect 180 ms or less (600 × 0.30). After 300 warm-up assignments, time 20 uncached assignments for each of the 43 selected residents and expect a median of 1.0 ms or less. The assignment rules, run in this page for the 43 residents, took a median of 0.17 ms and at worst 1.49 ms.
23. **Milestone 4, reduced detail.** Hold each of the 12 motions on Alex at 0.6 of its length. Capture `detail('auto')` and `detail('full')` from the same recording camera at 3, 12, 25 and 44 m from the actor, along the line from the wide view of F. Every colour channel of every pixel must differ by at most 1 out of 255. A difference that also exists with the feature off is reported to level-of-detail and does not count against this item, but the feature must not add a differing pixel.

## Out of scope

- Fleeing, freezing, begging and calling for help as a full choice belong to fight-or-flight-response, and reports to witness-reporting.
- Greetings, glares and replies to the player's appearance belong to reactions-to-player.
- Free-form dialogue and barks belong to resident-dialogue and resident-voice-barks.
- Temporary feelings belong to moods-and-emotions.
- The day plan belongs to daily-routine-planner, the garments to wardrobe-generator, hobby activities and props to hobbies-and-quiet-pastimes, and room contents to the room items.
- Dog temperament belongs to dog-behaviour and approaches to animals to residents-reactions-to-animals.
- Religious affiliation, services and attendance belong to worship-and-congregations.
- Friendship, romance and trust belong to relationships.
- Choosing traits for the player character belongs to the item that owns character creation.
