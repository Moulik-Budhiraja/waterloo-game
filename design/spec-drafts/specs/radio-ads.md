# Radio ads

## Summary

This item makes 160 original advertisements, each exactly 30 seconds long, and decides which one fills each advertising slot on the game's radio stations. They sell the city the player lives in: car dealers, a bank, an injury lawyer who can only afford one line of jingle, and a neighbour whose cat has got out again. Every advertiser is invented. Many lead somewhere: a branch on the map or a name in the phone's directory. An ad for a place plays only while that place exists, shows the same name and is trading. A simple rule spaces the ads, so a music station leaves at least three hours before repeating one once the library is complete. This item supplies the recordings, their caption text and the order. The broadcast system owns the stations, the clock and the receivers. It has no code yet, and neither do the station items that supply music, so no player hears an ad until both exist and the recordings are approved.

## References

The item has the basis `feel`. Nobody watched or timed game footage, so every timing not from a cited source is marked chosen. All pages were read on 24 December 2026 unless a line says otherwise.

### Games

- [GTA Wiki, Radio Stations in GTA V](https://gta.wiki/w/Radio_Stations_in_GTA_V) lists the stations. It gives no lengths or repeat rates for commercials.
- [Grand Theft Wiki, Commercials in GTA San Andreas](https://www.grandtheftwiki.com/Commercials_in_GTA_San_Andreas) lists 51 commercials. Some sell shops and goods that exist in the game, and others are pure parody. We take only the mix.
- A search summary of an [Epic Games Store article](https://store.epicgames.com/news/gta-online-s-radio-stations-are-a-trove-of-world-premieres-and-underground-absurdity), not read itself, says one GTA Online station plays ads for only one drinks brand. We do the opposite.

### How real spots are written

- [WIFM, tips and examples of radio commercial scripts](https://www.wifmradio.com/blog/tips-and-examples-of-radio-commercial-scripts), 11 July 2025, gives 75 to 85 words for 30 seconds. It advises one way to get in touch, and says a landmark can be enough for a known place.

### Local rules and habits

- [OMVIC advertising guideline](https://www.omvic.ca/selling/dealer-guidelines-and-resources/advertising-guideline/), revised 2 December 2024, says Ontario car dealers must give their registered name in all ads, and that an advertised price includes everything except sales tax and licensing. Hence Gord's legal line.
- [Canadian Bar Association, the rules of advertising](https://cba.org/resources/practice-tools/the-ethics-of-advertising-a-toolkit-for-lawyers/the-rules-of-advertising/) says that Ontario commentary treats "best", "super" and "#1" as breaches. Our lawyer's joke is that he cannot say any of it.
- [Humane Society of Kitchener Waterloo and Stratford Perth, lost a pet](https://kwsphumane.ca/lost-a-pet) says most lost pets are found within 1 km, and advises checking sheds and garages. The cat appeals ask for that.
- [Montana Public Radio, 3 August 2017](https://www.mtpr.org/inside-mtpr/2017-08-03/who-you-gonna-call-when-fido-goes-missing) still announces lost dogs.
- A search summary of [CRTC policy 2012-304](https://crtc.gc.ca/eng/archive/2012/2012-304.htm) gave campus and community stations a limit of 504 minutes of ads a week, or 504 / 168 = 3 minutes an hour. The page refused our request, so this is not confirmed. Ours have 1 and 2 minutes.

### Production tools

- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), version 1.0 of 27 January 2025, is a speech model with weights under Apache 2.0. Its own voice list grades 15 English voices C or better, Hindi ones C and Mandarin ones D. Spanish is not graded, and there is no Arabic or Punjabi.
- [WORLD](https://github.com/mmorise/World), modified BSD, lets a builder set the notes of a spoken line, which gives a sung tag.
- [Versilian Community Sample Library](https://github.com/sgossner/VCSL), CC0, supplies real sampled instruments for the jingles.
- [whisper.cpp](https://github.com/ggml-org/whisper.cpp), MIT, checks that each finished spot can be understood. Its word times are experimental, so use only its words.

### Project sources

Of the four needs, only `voice-pipeline` has code. `radio-broadcast-system`, `commercial-unit-tenancy` and `employers-and-workplaces` have specs only. The broadcast spec fixes 30 s for each ad, the break times and the number of slots. `src/things/banking-and-cards/campus.ts` has Laurel Ledger Bank in the Student Life Centre, 200 University Avenue West. The counter and three machines stand there, but `src/student-rooms.ts` labels them "CIBC", and no reader is registered, so they give no service. The banking spec leaves the new signs to `bank-branch-interiors` and `in-world-atm-and-bank-screens`, which have no code.

The current `public/assets/campus.json`, dated 13 December 2026, has 126 shops with 125 different real names. It has no car dealer, furniture store or law office. An OpenStreetMap extract of 24 December 2026, for 43.36 to 43.53 north and 80.62 to 80.38 west, has 63 car shops, 33 furniture shops, 7 bed shops and 24 law offices. OpenStreetMap data is © its contributors, under the ODbL.

## Player experience

You are in the parked SUV outside the shops. The song ends, and somebody called Gord is shouting about balloons. Then a couple try to get a sofa through a door, a lawyer admits that nobody can promise you a number, and an upset neighbour asks you to look in your shed for a large orange cat called Biscuit. Then the music returns.

The ads tell you true things. When the bank says its counter is in the Student Life Centre, beside the machines, you can walk there and find it under that name. When the lawyer says to look up Dale Pickersgill in your phone, the name is in the business directory. When a store closes for good, its ads stop within the hour. In a barbershop and in your car, the same station plays the same ad at the same word.

Winter tires arrive in October and stop at New Year. Biscuit is lost, then seen, then found, then lost again. A player with the sound off gets every line as a caption.

## Behaviour and numbers

### The form of one spot

| Property | Value | Why |
|---|---|---|
| Length | 30.000 s, 1,440,000 frames at 48,000 Hz | the broadcast spec's slot |
| Channels | 1 | the speech rule in the sound pipeline |
| First audible sound | by 0.10 s | chosen, so a break has no holes |
| Last audible sound | by 29.80 s, then below −60 dBFS | chosen, so two spots leave about 0.2 to 0.3 s between them |
| Loudness | −20 LUFS ± 1, peak at most −2 dBTP, in every chunk by itself | `verifyMastering` in the sound pipeline |
| Delivery | MP3 or Ogg at 96 or 64 kbit/s | the sound pipeline's mono rates |
| Chunks | 1,440,000 / 192,000 = 7.5, so 8 files | each chunk is its own delivery; the last holds 96,000 frames, 28–30 s |
| Largest file | 4 × 96,000 / 8 = 48,000 bytes plus headers | under the 1,000,000 byte limit |

One spot is 360,000 bytes, so 160 are 57.6 MB on the server, in 160 × 8 = 1,280 files. The broadcast system downloads only what a playing station needs next.

Because each chunk is measured alone, no pause may fill one, and the last 2 s need a voice or notes at full level. A decoded chunk is 192,000 × 4 = 768,000 bytes, and a stream holds two, 1,536,000 of the voice pool's 16,000,000.

Tag every delivery with owner `radio-ads`, bus and category `speech`, scope `programme:radio-ads`, `set: 'single'`, and a timing digest with the total frames. The stream marks it `broadcast: true`, so it does not duck other sounds.

### Five templates

Word counts are chosen around the published 75 to 85, lower where music or a scene needs room. Counts include the legal line. A hyphenated word is one word.

| Template | Seconds | Words | Music |
|---|---|---|---|
| Straight read | voice 0.1–26, tag 26–29.7 | 66–78 | bed throughout, spoken or played tag |
| Donut | jingle 0–4, voice 4–24, sung tag 24–29.7 | 52–62 | the tag's tune, opened up under the voice |
| Two-voice scene | scene 0.1–20, announcer 20–26, last joke 26–29.7 | 60–75 | room sound only until 20 s |
| Shouter | voice 0.1–24, legal line 24–29.7 | 75–100 | loud bed, one stop for a pause |
| Appeal | one caller, 0.1–29.5 | 60–72 | none |

A segment may start or end 0.5 s from its row. While someone speaks, the bed sits 14 LU below the voice, falling in 80 ms and rising in 400 ms. The listening review may move the level between 10 and 18 LU. The legal line may be up to 1.35 times the speaker's normal rate. All these figures are chosen.

### Six scripts the wishlist asks for

These are finished wording for milestone 1. A word may change if the performance needs it, inside its range.

**`frostline-1`, car dealer, shouter, 81 words.** "I'm Gord, and this is not a sale. It's an event! What's the difference? Balloons! Frostline Motors, on Weber Street North in Waterloo. New cars. Nearly new cars. One minivan that has seen things. You drove past us this morning. I waved! Come back!" *Fast voice:* "Balloons are not included with any vehicle. Gord waves whether or not you buy. The advertised price is the whole price, before sales tax and licensing. Frostline Motors is a registered dealer. Please do not feed Gord."

**`sofa-1`, furniture, scene, 71 words.** *A stairwell, a scrape.* "It won't go." "It went into the last apartment." "The last apartment had a wall we didn't like." "Tip it." "I am tipping it." *Glass.* "That was the light." *Announcer:* "At Sofa Territory, we measure your door before we sell you the couch. Sofas, chairs and tables for the home you really have. King Street East in Kitchener, near Sportsworld Drive. Sofa Territory. Stake your claim." "Is this one ours?" "It is now."

**`laurel-1`, bank, donut, 60 words.** *Sung:* "Laurel Ledger." *Voice:* "Opening a bank account used to take a suit, a handshake and a man named Winston. Winston has retired. Now it takes you, your ID, and about as long as the coffee line. Find our counter in the Student Life Centre, lower atrium, right beside the machines. Bring questions. We have chairs." *Sung:* "Laurel Ledger. It all adds up."

**`tagalong-1`, rideshare app, scene, 63 words.** *Curb, engine idling.* "Are you Tagalong?" "Are you Kevin?" "No." "Then I'm not Tagalong." *Announcer:* "Check the name. Check the plate. Check that it is, in fact, a car. Tagalong is the ride app driven by people who live here and have strong feelings about Weber Street. Tap it, watch it come, get in." "Hi, I'm Kevin." "Then who's in my back seat?" *Announcer:* "Tagalong. You're practically there."

**`pickersgill-1`, injury lawyer, straight read, 72 words.** "Slipped? Tripped? Rear-ended in a roundabout by someone who had never met one? I'm Dale Pickersgill. I'm not the biggest injury lawyer in Kitchener. I'm not the tallest. I can't promise you a number, because nobody honestly can. I can promise to pick up. Now, my jingle." *One sad piano note, sung:* "Say Dale." *Voice:* "That's all we could afford. Look up Dale Pickersgill in your phone. Every case is different. Past results do not predict future ones."

**`cat-missing`, lost cat, appeal, 68 words.** *Presenter:* "A community notice." *Caller, too close to the phone:* "Hello? Is it on? My cat is out. His name is Biscuit. He's orange, he's large, and he will tell you he hasn't been fed. He has. He was last seen at the farm in Waterloo Park, staring at a goat. Please look in your shed. Don't chase him, he enjoys it. Just sit down and open something. He'll find you. Biscuit? No. Thank you."

### What no spot may say

- A price, a rate, a balance, a date, an opening hour or a phone number. The game can change them. Say the street, the landmark, or "look up … in your phone".
- The name of any real business, brand, song or person in a joke. Streets, parks and campus buildings are allowed as places.
- "Best", "number one" or an amount won. A character may say that they cannot.
- Profanity, threats, sex or drugs.
- Jokes about somebody's accent, language, faith, body or illness. The joke is on the advertiser.
- Anything that sounds like a real warning. Use no siren, alert tone, phone ring or car horn.

`tools/things/radio-ads/scripts.mjs` checks these. It fails on a digit, a currency word, a clock time, a month name, or any of the 125 shop names in `campus.json` used as a whole phrase with the same capitals. Month names are allowed only in the 12 seasonal spots. A name that is also an ordinary word, such as Shell or Subway, may get a written exception beside the script.

### The advertisers

There are 36 commercial advertisers with three spots each, 36 × 3 = 108. All names are working names, and only 13 have had a quick web search. Before release, search Ontario's business names and the trademark register for each. Change a clashing name in this table only, because scripts take the name from it.

Reach groups are A for everyone, S for students, D for drivers and trades, and H for homes and older listeners. An ID in the placed table is an OpenStreetMap building or point proposed as its home.

**Placed advertisers.** Their spots depend on a building.

| ID | Name, trade | Reach | Premises of spots 1, 2, 3 | Place |
|---|---|---|---|---|
| `frostline` | Frostline Motors, car | A | Gord's balloons; Gord reviews his own wave; the minivan speaks | 300 Weber Street North, w69013067 |
| `grandcrest` | Grand Crest Auto, car | A | valet voice for ordinary hatchbacks; a test drive to the end of the lot; cup holders as opera | 3121 King Street East, w195519380 |
| `honest` | Honest Enough Autos, car | S D | lists every fault; the smell, explained; a mechanic sighs | 1238 Victoria Street North, w270261416 |
| `sofa` | Sofa Territory, furniture | A | the door; the armchair that chose him; two people, one corner seat | 4300 King Street East, w195519166 |
| `flatterby` | Flatterby, furniture | S | one screw left over; a marriage in 14 steps; the picture has no words | Fairway Road South, w186979691 |
| `mattress` | The Mattress Parliament, furniture | A | question period on firmness; the honourable member is asleep; a vote on pillows | 354 King Street North, n5648014859 |
| `hammer` | Hammer & Thaw, hardware | H D | the wrong size again; a man buys one washer; frozen pipe, calm voice | 100 Gateway Park Drive, w153366140 |
| `laurel` | Laurel Ledger Bank, bank | A | Winston has retired; the machine beeps in tune; a teller who likes coins | Student Life Centre, and 27 King Street North |
| `millwright` | Millwright Credit Union, bank | H D | a vault with a kettle; members argue about biscuits; a very small safe | 50 Kent Avenue |
| `abbey` | Bargain Abbey, department | A | monks chant the departments; a vow of silence, broken by socks; the lost shopper | 351 Margaret Avenue, w67792417 |

**Services, apps and the rest.** These have no building.

| ID | Name, trade | Reach | Premises of spots 1, 2, 3 |
|---|---|---|---|
| `tagalong` | Tagalong, ride | A | who is Kevin; a silent ride, rated; the scenic route by accident |
| `fetchwell` | Fetchwell, delivery | S | soup, held with respect; the courier meets the dog; four floors, no lift |
| `moosewire` | Moosewire Mobile, phone | A | one bar in the basement; the family plan has a family in it; a moose on the tower |
| `splitsies` | Splitsies, app | S | who used the oat milk; the bill for one grape; peace talks at the sink |
| `crush` | Crush Crossing, app | S | matched with your lab partner; two people too polite to stop typing; the bus stop glance |
| `rentersaurus` | Rentersaurus, housing | S | a basement with a personality; the closet is a bedroom; a dinosaur reads a lease |
| `pickersgill` | Dale Pickersgill Injury Law, law | A | the one-line jingle; Dale's sister sings it; Dale reads the disclaimer first |
| `rhonda` | Refund Rhonda, tax | A | the shoebox of receipts; Rhonda can hear you hiding it; a calm voice says "line" |
| `umbrella` | Umbrella & Sons Insurance, insurance | H D | the sons disagree; a tree and a fence; nobody has ever met Umbrella |
| `secondgear` | Second Gear Driving School, driving | S H | the instructor breathes out; a roundabout, four times; parallel parking as ballet |
| `tutors` | Last Minute Tutors, school | S | it is due when; the tutor is also crying; an integral, read gently |
| `pane` | Pane Relief Windows, home | H D | the draught has a name; window puns, stopped by a manager; the bird is fine |
| `furnace` | Furnace Friends, home | H | the noise at night; it was the cat; a furnace says thank you |
| `raccoon` | Raccoon Diplomacy, pest | A | talks in the attic; the raccoon's lawyer; terms are agreed over a bin |
| `movers` | Two Guys and a Couch, moving | A | they are three guys; the couch wins; a piano, one stair, silence |
| `plow` | Plow Now, snow | H D | the ridge at the end of the driveway; neighbours race; a shovel retires |
| `duct` | Duct Duct Loose, home | H D | what came out of the vent; a toy from years ago; the duct tape apology |
| `sump` | Sump Kind of Wonderful, home | H D | a love song to a pump; the basement at dawn; the pump sings back |
| `gutter` | Gutter Mutter, home | H | a man mutters on a ladder; the leaf that would not go; his wife mutters too |
| `deck` | Deck the Yard, home | H D | a deck for a yard with no yard; the barbecue on day one; dad stands on it, nods |
| `doubleshift` | Double Shift Coffee, drink | A | the second cup has a first name; a night nurse and a baker; a sip, a long pause |
| `examweek` | Exam Week, drink | S | the taste is not the point; a can opens in a silent library; the label is a warning |
| `gravel` | Gravel Cereal, cereal | A | it is crunchy; the spoon asks to stop; grandpa likes it |
| `longjohn` | Long John Supply, clothing | A | a love letter to layers; zipped in, needs help; the bus was late, he was warm |
| `goose` | *The Goose*, a musical, theatre | H | the opening number; a critic was bitten; the understudy is a real goose |
| `vantage` | Vantage Point Condos, housing | A | a view of the next building's view; a sales voice loses heart; the gym is a bike |

No spot in a series repeats another's punchline.

### The other 52 spots

**Twelve seasonal spots.** Each has the trade and reach of its advertiser. Dates are inclusive ad days, chosen from the usual Ontario season.

| ID | Window |
|---|---|
| `frostline-tires` | 15 October to 31 December |
| `grandcrest-clearout` | 1 July to 30 September |
| `sofa-boxing` | 20 December to 3 January |
| `flatterby-movein` | 20 August to 15 September |
| `mattress-exams` | 1 to 25 April, and 1 to 22 December |
| `hammer-flood` | 1 March to 30 April |
| `laurel-frosh` | 25 August to 30 September |
| `rhonda-deadline` | 1 March to 30 April |
| `movers-mayday` | 20 April to 7 May |
| `abbey-friday` | the 7 days ending on the day after November's fourth Thursday; 21 to 27 November in 2026 |
| `hammer-festival` | 9 days from the Friday before October's second Monday; 9 to 17 October in 2026 |
| `longjohn-frost` | 1 November to the last day of February |

**Eight public notices**, `psa-1` to `psa-8`: look twice at crosswalks; check on a neighbour in the cold; geese have right of way, near enough; stay off pond ice; wait behind the line for the train; put the cart back; lock your bike; drink some water. The game's weather does not trigger them.

**Four lost cat appeals**, on a cycle of 28 days that starts on Monday 5 January 2026.

| Days in the cycle | Spot |
|---|---|
| 0–9 | `cat-missing` in even cycles, `cat-again` in odd ones |
| 10–17 | `cat-sighting`: a man reports a cat that may be a cushion |
| 18–20 | `cat-found`: Biscuit was in the owner's own shed |
| 21–27 | none |

19 December 2026 is day 348. 348 mod 28 = 12, so the spot is `cat-sighting`. Cycle 13 starts on 4 January 2027 and is odd, so the owner has to ring in again.

**Four recruiting spots**, `hire-tagalong`, `hire-laurel`, `hire-sofa` and `hire-hammer`. Each says what the job is like and to ask in the shop or the app. Its advertiser is the employer and its trade is `hire`. It airs only on a day when `vacancies` lists a public job there, and needs no trading branch. It never says the pay. Notices, appeals and recruiting spots all have reach A.

**Twenty-four in-language spots.** A fluent writer writes them fresh, not translated word for word.

| Station | Spots |
|---|---|
| `southasian-955` | Hindi: `hi-laurel`, `hi-tagalong`, `hi-sofa`. Punjabi: `pa-grandcrest`, `pa-pickersgill`, `pa-moosewire` |
| `chinese-975`, Mandarin | `cmn-` with laurel, tagalong, sofa, grandcrest, pickersgill, moosewire |
| `arabic-1003` | `ar-` with the same six |
| `latin-1011`, Spanish | `es-` with the same six |

The total is 108 + 12 + 8 + 4 + 4 + 24 = 160.

### Which stations take which ads

| Station | Groups | Slots an hour, by break |
|---|---|---|
| `hits-915`, `hits-995`, `hiphop-923` | A S | 4, 4, 4 |
| `adult-967`, `christian-937` | A H | 4, 4, 4 |
| `rock-1075`, `classic-1053`, `country-1067` | A H D | 4, 4, 4 |
| `southasian-955`, `chinese-975`, `arabic-1003`, `latin-1011` | A S H and their own languages | 4, 4, 4 |
| `talk-570` | A H D | 5, 5, 5 |
| `electronic-945` | A S | 0, 4, 0 |
| `community-985`, `classical-907`, `jazz-1035` | A H | 2, 0, 2 |
| `campus-883`, `campus-1027` | A S | 1, 0, 1 |
| `public-891`, `french-899` | none | 0 |

The slot counts are the broadcast spec's. They add to 12 × 12 + 15 + 4 + 3 × 4 + 2 × 2 = 179 slots in an hour of the clock. A spot suits a station if they share a group.

### The rotation

The rotation is a pure function of the station, the date, the library revision and that day's record of what was eligible. It never uses `Math.random`.

1. An ad day starts at 03:00 Toronto time, chosen because few people are listening. The item then lists the station's eligible spots: reached by its groups, inside their dates, released, with their place trading and named, and their vacancy open. The list stays fixed until the next 03:00. Counts and earlier breaks start empty.
2. Let n be the slots in an hour and N the number of eligible English spots. A spot is not chosen again until more than G = min(3n, floor(N / 2)) slots have passed. On a music station n = 12, so G is 36 slots, or 3 hours, when N is at least 72.
3. An advertiser cannot appear in this break twice or in the break before. A trade cannot appear twice in one break. A break has at most one notice, meaning a `psa`, `cat` or `hire` spot. Each `psa` and `cat` spot counts as its own advertiser, and the trade rule ignores them.
4. Of the spots left, take the lowest value of plays so far that day divided by weight. Seasonal and cat spots have weight 2 and all others 1. The weights are chosen.
5. Break ties with the lowest 32-bit FNV-1a hash of the UTF-8 text `waterloo-radio-1|ads|station|revision|date|slot|spot`. The date is the ad day as `YYYY-MM-DD`. The slot is counted from 0 at 03:00. Break a further tie by ID.
6. In the first hour of an ad day use only spots at odd positions, counted from 0, in the library's 160 IDs sorted by ASCII. In the last hour use only even positions. Skip this step when N is below 30.
7. If nothing fits, drop the trade rule, then the advertiser rule, then the notice rule. Never drop the gap G. If still nothing fits, leave the slot to the station's bed.
8. When the break is chosen, move its notice to the end, so that a break closes on a human voice. The table below includes the shorter repeats this causes.

On the four language stations the first slot of each break is an in-language spot. Sort that station's k eligible in-language spots by ID and take number (3H + b) mod k. H is the UTC hour count since 1970 and b is the break, 0 to 2. The lead's advertiser counts in its own break and the next one, its trade counts in its own, and the break before also avoids the advertiser. With k = 6 a spot returns every 6 breaks, or 2 hours. With k = 0 every slot is English.

A throwaway script, not the game, ran these rules for all 366 days of 2028.

| Library | English spots eligible | Shortest repeat in a day | Most plays of one spot in a day |
|---|---|---|---|
| Complete, student and hits stations | 87–92 | 36 slots, 3 h | 6 |
| Complete, home and trades music stations | 96–104 | 36 slots, 3 h | 6 |
| Complete, talk | 99–104 | 45 slots, 3 h | 7 |
| Complete, language stations | 120–125, plus 6 own | 36 slots English, 24 own | 4 English, 12 own, or 13 in the 25-hour day |
| At launch, student and hits | 62–65 | 31 slots, 2 h 35 min | 8 |
| At launch, home and trades music | 71–74 | 35 slots, 2 h 55 min | 7 |
| At launch, talk | 71–74 | 35 slots, 2 h 20 min | 9 |

"At launch" means that Laurel Ledger's signs are right, no other place is known, and no vacancy or in-language spot is available. While the signs still say "CIBC", its spots are held too. The three launch rows then become 59–62, 68–71 and 68–71 eligible, 28, 32 and 34 slots, and 9, 8 and 10 plays. No slot was left empty in any of these runs. In the two tabled libraries the trade rule was dropped only on talk at launch, five times in the year. Across 03:00 the shortest repeat on a station with 12 slots was 13 slots, or an hour.

Two worked results for `hits-915` on 19 December 2026, revision 1, in the hour from 12:00:

| Break | Complete library, N = 91, G = 36 | Launch library, N = 64, G = 32 |
|---|---|---|
| First | `secondgear-3`, `crush-1`, `frostline-1`, `hire-hammer` | `secondgear-3`, `crush-2`, `raccoon-2`, `longjohn-3` |
| Second | `flatterby-2`, `examweek-1`, `tutors-2`, `hire-sofa` | `rentersaurus-3`, `examweek-2`, `tutors-2`, `tagalong-2` |
| Third | `crush-2`, `vantage-1`, `mattress-2`, `secondgear-2` | `crush-3`, `vantage-1`, `laurel-1`, `secondgear-1` |

Noon is hour 9, so its first slot is 9 × 12 = 108. The hash of `waterloo-radio-1|ads|hits-915|1|2026-12-19|108|secondgear-3` is 23,433,534.

### When something changes during the day

At the start of each hour the item compares the eligible list with the world. A spot that is no longer true is withdrawn from that hour until the end of the ad day. Only its own slots change. Each takes a standby spot:

- it is eligible, not withdrawn, and not a notice;
- it is not planned in the 12 slots before or after, or n slots if n differs from 12;
- its advertiser is not in this break or the ones beside it, and its trade is not in this break;
- it has the lowest hash of `waterloo-radio-1|ads|station|revision|date|slot|standby|spot`, where the slot is the position on air.

If nothing fits, the slot is bed. An hour that has started never changes, so a closed shop can be advertised for up to 59 minutes more. That is chosen. The exception is a clip whose rights are withdrawn, which the broadcast system stops at once. A place that opens during the day waits for the next 03:00.

On 19 December in the launch library, if Laurel Ledger's branch closes at 12:40, `laurel-1` still plays in the third break of that hour. From 13:00 it is withdrawn. Slot 146, in the first break of 15:00, changes from `laurel-2` to `gravel-2`. Slot 152, in the third, changes from `laurel-1` to `examweek-1`.

### Jingles and voices

Every commercial advertiser has a sound tag of 5 to 9 notes, lasting 2.0 to 3.5 s. Dale's is two notes, which is the joke. Store each tag as a list of notes. No two tags may share the same list of pitch steps. Twelve are sung, besides Dale's: laurel, sofa, abbey, moosewire, mattress, millwright, pane, sump, plow, doubleshift, gravel and goose. If a sung line fails the review, use a chant on the beat over the same notes.

Cast about 24 voices, listed in `cast.mjs` as `ad-` and a character name. They are not voice-pipeline speakers, because nothing is spoken live. An advertiser keeps its voices in all its spots. Gord, Dale, Rhonda and Biscuit's owner have a voice nobody else uses. A resident's own voice is never used for an ad.

### Pointing at places and services

| Advertiser | What the ad tells you | What must be true |
|---|---|---|
| Placed | a street, or a building the player knows | the branch's public name and its sign are the advertiser's name, and it is trading |
| The 15 listed services | "look it up in your phone", or the app's name | a directory listing with that exact name |
| Other apps, goods, shows, trades and condos | nothing to visit or call | nothing; only jokes until another item adds them |

This item registers directory listings for these 15 services: tagalong, fetchwell, moosewire, rentersaurus, pickersgill, rhonda, umbrella, secondgear, tutors, furnace, raccoon, movers, plow, duct and sump. The phone's Business directory shows them in alphabetical order, six to a page, with no search and no call button. Calling waits for `phone-calls` and the owning items. When an owning item registers the same service, this item sets its own row to `absent` in the same change.

This item never adds a stand-in building. The tenancy or shop item decides whether an approved name is shown at a proposed address, and the ad waits for that.

## States and edge cases

A spot has one of these states.

| State | Meaning | On air |
|---|---|---|
| `scripted` | the words are checked, with no recording | no |
| `held` | a recording exists but a review, a right, a place or a vacancy is missing | no |
| `ready` | everything is present | when chosen |
| `resting` | outside its dates or its part of the cat's cycle | no |
| `withdrawn` | stopped during this ad day | no |

- **The clip fails to load or is corrupt.** The broadcast system plays the station's bed for exactly 30 s. The next ad starts on time. Report the asset once. Do not choose another spot.
- **The clip arrives late.** It joins at the clock's position. Missed words are not repeated or captioned afterwards.
- **A skip, bus ride or sleep.** `fill` is asked for the new hour.
- **Page hidden, menu open or restart.** The audio follows the broadcast system. On restart this item first releases its registrations, then rebuilds the same ad day from its record.
- **Clocks change.** The ad day has 23 hours in March and 25 in November. Slots are counted by real hours since 03:00.
- **Reload after a change.** Save version 1: the ad day, the library revision, the advertisers whose place was trading and the vacancies open at 03:00, and each withdrawal with its hour. Limits are 36 advertisers, 4 vacancies and 160 withdrawals. A record from another day, or with a wrong field, is replaced by a list made from the world now. `accepts` must therefore pass any plain object and let the module check the fields. If `accepts` refuses a record, `save-state` protects it and stores nothing new after it.
- **First visit in the middle of the day.** Use the world as it is now as the 03:00 list. Nobody heard an earlier broadcast.
- **The library is updated.** A higher revision applies from the next 03:00, or from the next hour if the old files have gone.
- **The tenancy service is missing.** Every placed advertiser is held except Laurel Ledger, which is read from the banking service and held only while its signs are wrong.
- **Tenancy or the building's sign shows another name, or none.** Hold the spots with the reason `name`.
- **Fewer than four spots are eligible.** The rules relax in order, and unfilled slots become bed.
- **An emergency alert.** It takes over the station. An ad still on resumes at the clock's position.
- **The cat is being found by the player.** `quest-lost-pet` can set the state through `appeal`. From the next clock hour the matching appeal replaces the cycle until the quest gives it back. The old appeal's slots take the new one.
- **Two radios on different stations.** Both may play the same ad.

## Interfaces

### Files

Runtime code goes in `src/things/radio-ads/`: `thing.ts`, `index.ts`, `library.ts` (rows and scripts), `rotation.ts` (pure rules), `places.ts` and `qa.ts`. Tools go in `tools/things/radio-ads/`: `scripts.mjs`, `cast.mjs`, `jingles.mjs`, `mix.mjs`, `pack.mjs`, `intelligible.mjs`, `reel.mjs` and `check.mjs`, the driver, which takes a milestone number and a folder for proof. Finished audio goes in `public/assets/things/radio-ads/`. Test the pure rules in `tests/radio-ads.test.mjs`. Keep sessions, raw takes and every unapproved master out of `public`: the packer in `tools/build.mjs` stops the whole build at an audio file its catalogue does not list, and accepts new rows only as `reviewed`.

### Service

```ts
type SpotId=string
type SpotState='scripted'|'held'|'ready'|'resting'|'withdrawn'
type Spot=Readonly<{id:SpotId,advertiser:string,trade:string,kind:'ad'|'psa'|'cat'|'hire',
 language:string,reach:readonly string[],weight:1|2,assetId?:string,frames:1440000,
 lines:readonly Readonly<{start:number,end:number,original:string,english:string}>[]}>
type Advertiser=Readonly<{id:string,name:string,trade:string,branches:readonly string[],
 listing:boolean,tag:readonly number[]}>
interface RadioAds{
 spots():readonly Spot[]
 spot(id:SpotId):Readonly<{spot:Spot,state:SpotState,reason?:string}>|undefined
 advertisers():readonly Advertiser[]
 fill(station:string,hour:number):readonly (SpotId|undefined)[]
 appeal(owner:string,state:'missing'|'again'|'sighting'|'found'|'none'):()=>void
 subscribe(owner:string,fn:(event:Readonly<{type:'day'|'state',ids:readonly SpotId[]}>)=>void):()=>void
}
```

`hour` is the broadcast system's UTC hour number. `fill` returns that hour's slots in order, frozen, with `undefined` for bed. Once an hour has started, it always returns the same array. Before that the answer is provisional. For an hour outside the present ad day it is worked out from the world as it is now, and nothing is saved. `english` repeats `original` in an English spot. A second `appeal` owner is refused while the first holds it.

### Use of other items

- **radio-broadcast-system.** Its milestone 5, with breaks and captions, must exist first. Call `contribute('radio-ads', station, …)` for each of the 19 stations, with only the clips as `advertisements` and the new `fill`. That spec must gain four things: partial contributions from several owners, joined before the audit; breaks filled from `fill(hour)` in `log.ts`; a fresh `fill` when each hour starts, long before the first break at 10:30; and the advertiser's name as the log item's title. If `fill` is absent, throws or returns the wrong number of slots, the breaks are bed and the error is reported once.
- **voice-pipeline.** Not used in play. Its port wants takes owned by `voice-pipeline`, adds its own captions and sounds from only the strongest receiver, while a finished ad is heard at every one. Take over its rights format for each performer: the licence, the uses `edit`, `sync`, `redistribute`, `commercial` and, for a made voice, `synthesis`, with the model and version, and a review that is not `unverified`.
- **sound-asset-pipeline.** Pack each spot as eight reviewed deliveries. Each of the 7 joins between chunks needs a dated listening record, so the library needs 160 × 7 = 1,120. The manifest counts as reviewed only when every row is, and five older recordings (creek, feet, hall, park and road) are still pending. No ad can reach players until those are approved too.
- **commercial-unit-tenancy.** `subscribe`, and read only `trading` and the approved public name from `publicView`. Never read an owner, a lease or a debt.
- **employers-and-workplaces.** `subscribe`, and read `vacancies` for the four recruiting employers. Use only what `publicView` gives a visitor.
- **banking-and-cards.** Read `locations()` for the name of branch `laurel-slc` at each hour, since it has no change event, until tenancy has that branch. `places.ts` holds one value, `laurelSigned`, false today. The item that replaces the "CIBC" labels sets it to true in the same change.
- **phone-network-and-numbers.** Call `registerBranches` with source `radio-ads` and keys such as `["radio-ads","service","pickersgill",0]`. The phone saves each batch, accepts an identical repeat and otherwise wants exactly the next revision, but cannot say which it has. So keep every released batch in the code and send all in order from 1 at each start. The last must return true. The network gives the numbers.
- **subtitles-and-captions and localized-text-system.** The broadcast item captions each line. Its spec passes segments through the lease's `update`, but `session.ts` refuses that, and refuses `attach` for a source already playing. That item must pass them in `attach` before the source starts, and register the source again when they change. Add one message, `radio-ads.speech.line`, to `localized-text-system/messages.ts`. Its English text is the literal parameter `{line}`, in place of about 960 messages. List it in `fr-CA-pending.json`, which both inventory tools read. A French interface then shows the English words. An in-language line shows its English meaning, then its own words below.
- **game-clock.** Use `serviceInstant(date, 10800)` for 03:00. Notice a new UTC hour through `subscribe`, which reports ticks and skips, or through a `fill` for an hour the clock has not reached, whichever is first. Do not use `registerSchedule`: it counts local minutes, which skip or repeat when clocks change.
- **save-state.** Save the record above under `radio-ads`.

A missing ID in `requires`, or an error in `setup`, stops every feature and the map, so catch a failed batch or contribution and report it. List `radio-broadcast-system`, `sound-asset-pipeline`, `game-clock`, `localized-text-system`, `phone-network-and-numbers`, `banking-and-cards` and `save-state`. The first must be built before this item. Export `bindPlaces(source)` and `bindVacancies(source)` for tenancy and employers. The builder of whichever comes second makes the call.

### Hooks for later items

| Item | What it gets |
|---|---|
| `advertising-content` | `advertisers()`. It should adopt the names for billboards and shelters, and then own the brand table |
| `billboards-and-transit-ads` | the same names, so a poster and a spot agree |
| `car-dealerships`, `big-box-stores`, `lawyers-and-legal-aid`, `rideshare-and-taxi-backend`, `phone-ride-hailing-app` | the advertiser's name and ID, to put on a real place or service |
| `quest-lost-pet` | `appeal` |
| `radio-station-wheel` | the title of the current ad, through the broadcast system |

### Test controls

On a local page with `?qa` only, add `walk.radioAdsQA`:

- `library('six' | 'today' | 'launch' | 'complete')` chooses the rows that count as released and makes the ad day again. `six` uses the six scripts above and ignores dates, places and signs. `launch` has 97 rows: 26 × 3 = 78 unplaced and 3 Laurel spots, 4 seasonal, 8 notices and 4 cat appeals. It counts Laurel as trading and signed. `today` has the same rows but reads the real place and sign. `complete` has all 160, with every place trading and every vacancy open.
- `clips('master' | 'tone')` plays unreviewed masters, or 30 s tones made in memory with one pitch for each spot. `check.mjs` serves the masters to the page from a private folder, and they play through the broadcast fixture's provider, which has a lease's chunk calls. A spot with no master uses its tone.
- `place(advertiser, 'trading' | 'closed' | 'unknown' | 'renamed')` and `vacancy(id, on)` stand in for the two services and win over `library`. Called first, they shape the ad day. Called later, they act from the next hour. All switches live in `sessionStorage`, so a reload keeps them and a new page does not.
- `pin(station, hour, slot, id)` puts one spot in one slot.
- `day(station, date)` returns a whole ad day as data, without moving the clock.
- `withdraw(id, hour)`, `rights(id, on)` and `appeal(state)`.
- `read()` gives the ad day, N, G, each spot's state and reason, withdrawals, the current slot and the update time.

## Coverage

**Stations.** All 21 stations of the dial are handled. Nineteen take ads and two have none. The same 19 play everywhere in Waterloo and Kitchener, in every receiver of the broadcast system. The coverage tool builds an ad day for all of them, 179 × 24 = 4,296 slots.

**Places.** The ten placed advertisers have eleven branches: four in Waterloo and seven in Kitchener, counting both bank branches. Only the bank's Student Life Centre branch is in the code. 27 King Street North is in the banking spec, and is a CIBC on the map. The other nine are proposals from OpenStreetMap, each at a business of the right trade, and none is in `campus.json`. They stay held until the map and the shop items reach them. The coverage tool gives each branch a state and a reason.

**Trades.** Print a warning when an advertiser names a branch that tenancy does not have.

The first release can carry 97 − 3 − 1 = 93 rows, without Laurel Ledger's three and `laurel-frosh`. With its signs replaced it can carry 97. All 160 can air when the nine other advertisers are trading, the four vacancies are listed and the in-language spots are performed. Arabic and Punjabi need a performer with a signed release. Hindi, Mandarin and Spanish may use the model only if a fluent listener accepts the result.

A distant receiver uses the same file, filtered by the broadcast system.

## Art direction

This item draws nothing. It adds 0 triangles, 0 draw calls and 0 textures, and changes no sign or shop front.

It sounds like a well-run local station: confident and a bit cheap. Straight reads have almost no room sound. Scenes have one clear place, made from two or three recorded sounds. The caller about the cat sounds like a phone, 300 to 3,400 Hz, and the presenter is in full quality.

Humour comes from people who take a small thing seriously. Keep the pauses. Avoid record scratches, cash registers, whooshes and laughter tracks.

Jingles use two to four real recorded instruments. Names, voices and tunes must be ours. Do not imitate a known jingle. Cast by manner and pace, not by the accent a listener might expect of a trade. In-language performers speak that language, and may change a joke that does not work.

## Milestones

```json
[
 {"title":"Six finished ads play in one station's breaks","goal":"Build the production tools and deliver the dealer, furniture, bank, rideshare, lawyer and lost cat spots as 30 s masters with captions, and play them on a test page in the breaks of 91.5 through the new fill hook, in the order of the rotation rules."},
 {"title":"Every station orders its ads by audience, spacing and season","goal":"Build the full rotation for 19 stations with reach groups, repeat limits, overnight split, season dates and the cat's cycle, using all 160 rows with test tones."},
 {"title":"Ads follow real places, phone listings and jobs","goal":"Hold, release and withdraw spots from banking data and the two bind functions, with test stand-ins for tenancy and employers, register the 15 service listings, and save the ad day so a reload agrees."},
 {"title":"All 36 advertisers have three spots and a sound tag","goal":"Write, perform, mix, check and review the remaining 103 commercial spots and the 36 sound tags, 12 of them sung."},
 {"title":"Seasonal ads, notices, the cat's story and job ads","goal":"Produce the 12 seasonal, 8 notice, 3 further cat and 4 recruiting spots and air each only in its own dates or state."},
 {"title":"In-language ads, both cities and the finished library","goal":"Add the 24 in-language spots and their lead slots, finish station and branch coverage for Waterloo and Kitchener, and pass the failure and performance checks."}
]
```

## Acceptance checks

None of these checks has been run, because the feature does not exist. Expected orders come from the throwaway script. Positions and log times come from the broadcast spec, whose milestone 5 must be finished first. Until this item's milestone 3, places and vacancies come only from the test controls.

### Shared setup

Use the shared setup of the broadcast spec: Chrome with Metal at 960 × 540 and pixel ratio 1, a local page with `?qa`, `Date.now` at 2026-12-19T17:19:00Z, `Math.random` seeded with 12345, a null weather report, which gives about −3 °C and dry, `walk.things.ready`, and sound turned on. Call `radioQA.fixture(3)`, then `radioQA.clock` for 2026-12-19T17:20:00Z, which is 12:20:00 in Toronto. `Date.now` alone does not move the held game clock, and skips only go forward, so an earlier time needs a new page loaded one minute before it. After a reload, repeat these calls. Use captions on, in English.

The fixture log puts the second break of a music station at 2,010 to 2,130 s, or 12:33:30 to 12:35:30, and the third at 3,010 to 3,130 s, or 12:50:10 to 12:52:10. To reach a break, skip to 10 s before it. A start may be 0.25 s from its expected time.

Poses are metres east, metres south, yaw and pitch in radians.

- **B-in**, inside City Style: (230.918, −701.301, −1.0742, 0.1). Place a `shop` receiver on 91.5 at (231.797, −701.777), 1.0 m away at ear height, for a gain of 0.50. The wide camera is at (228.281, 10.4, −699.872), looking at (236.194, 9.2, −704.159), field 76°.
- **B-far**, outside with the door shut: (223.883, −697.491, −1.0742, 0.1). The wide camera is at (218.608, 12.2, −694.631), looking at (227.401, 9.8, −699.395), field 76°.
- **S**, beside the parked SUV: (255.950320478, −245.389201714, −1.080419052, 0.3). Press E and choose "Get keys · $12" to sit in it. The wide camera is at (247, 14, −240), looking at (257.449984387, −246.189831566), field 60°.
- **P**, at Laurel Ledger in the Student Life Centre, from the banking spec. Await `walk.go(-258.4074, -228.9661, 1.4466, 0.12)`, load the Student Life Centre layout for level 0 through `walk.rooms`, and teleport to `room.world(-7.81, -9.73)` at `room.y`, yaw 1.4466. Expect (−269.970, −224.278) at −0.409 m, within 0.002 m. The middle machine is 1.377 m away. The wide camera is at (−265.877, 2.211, −224.941), looking at (−271.815, 0.991, −222.545), field 76°.

### Checks

1. Milestone 1, player view at B-in, with `library('six')` and `clips('master')`. Skip to 12:33:20. Expect track 8 to end, then `tagalong-1` at 12:33:30, `pickersgill-1` at 12:34:00, `laurel-1` at 12:34:30, `cat-missing` at 12:35:00 and track 9 at 12:35:30. Expect every scripted line as one caption entry, in order, starting within 0.1 s of its segment. The band may show a long line in parts. Expect `log` to give "Tagalong" as the first title.
2. Milestone 1, wide view from B-far, then the wide camera, for the same break. Expect a gain of 0.50 × 2 / 9 × 0.5 = 0.0556 through the shut door, and the same spot and frame as the receiver reports in check 1. Compare images with this item on and off, with the clock held and captions off. They must be identical. With captions on, expect the captions of check 1, because the caption service shows every active line with a gain above 0.
3. Milestone 1, edge case at B-in. Skip to 12:34:12, 12 s into `pickersgill-1`. Expect frame 12 × 48,000 = 576,000, which is chunk 576,000 / 192,000 = 3 at 0 s. In a new page make the clip `tagalong-1` fail. Expect bed from 12:33:30 to 12:34:00, one report, and `pickersgill-1` exactly on time. In another, delay chunk 1 of `tagalong-1`, which covers 4 to 8 s, until 6 s. Expect silence from 4 s, then the clock's position and no repeated word.
4. Milestone 1, data check of the six masters and their 6 × 8 = 48 chunk files. Expect 1,440,000 frames and 1 channel for each spot, −20 LUFS ± 1 and a peak at most −2 dBTP for every chunk, sound by 0.10 s, and under −60 dBFS after 29.80 s. Expect 81, 71, 60, 63, 72 and 68 words, all inside their templates' ranges. Run the transcript tool. The word error must be at most 5 percent on the master and 10 percent through a 400 to 8,000 Hz filter, the phone receiver's band. Check names by ear. Submit a script with "$99", one with "at nine o'clock" and one that names a shop from `campus.json`, and expect three refusals. Run the game's build with no master approved. Expect it to pass, with no ad file under `public`.
5. Milestone 1, performance at B-in through one break, 120 s after a 10 s warm-up. This item's update must average at most 0.02 ms, with a 95th percentile of 0.05 ms. It must add no audio handle and hold no decoded audio of its own. Both limits are chosen.
6. Milestone 2, player view at B-in, with `library('launch')` and `clips('tone')`. Skip to 12:33:20. Expect `rentersaurus-3`, `examweek-2`, `tutors-2` and `tagalong-2`. Skip to 12:50:00. Expect `crush-3`, `vantage-1`, `laurel-1` and `secondgear-1`, so `laurel-1` starts at 12:50:10 + 60 s = 12:51:10. Reload the page, repeat the setup and expect the same.
7. Milestone 2, wide view at S, sitting in the SUV, still in the launch library. During the third break tune from 91.5 to 99.5 at 12:51:45. The third break of 99.5 is `fetchwell-2`, `movers-3`, `splitsies-2`, `cat-sighting`. Expect `cat-sighting` at 5 s, because it began at 12:51:40. Tune to 107.5 before its break ends and expect `umbrella-3`, the last of `sump-1`, `plow-3`, `pickersgill-2`, `umbrella-3`. The wide camera shows no change to the car.
8. Milestone 2, edge case, in data. Run `day` for all 19 stations on all 366 days of 2028 in both libraries. The four language stations use English spots only until milestone 6. Expect the bounds in the rotation table, no empty slot, no spot in both the last hour of one ad day and the first of the next, no advertiser in two breaks running within a day and at most one notice in a break. Test the FNV value 23,433,534. On 8 March 2026 expect 23 × 12 = 276 slots for the ad day that began on 7 March on 91.5, and 25 × 12 = 300 for the one that begins on 31 October 2026.
9. Milestone 2, edge case, dates in data. Expect `cat-sighting` to be eligible on 19 December 2026, `cat-found` on 25 December, no appeal on 28 December, and `cat-again` on 4 January 2027. Expect `abbey-friday` on 21 and 27 November 2026 and not on 20 or 28 November, `hammer-festival` on 9 and 17 October 2026 and not on 8 or 18 October, and `longjohn-frost` on 29 February 2028.
10. Milestone 2, performance. Build one ad day for each of the 19 stations. Expect at most 10 ms for one station and 0.05 ms for a later `fill` of the same day, both chosen. The script took about 4 to 7 ms on one laptop. Build a day before the station becomes ready, or in slices of at most 1 ms, to keep the broadcast item's 5 ms limit for an hour's log.
11. Milestone 3, player view. Hear `laurel-1` at B-in at 12:51:10 in the launch library with `clips('master')`. Then go to P. Expect a counter and three machines in the lower atrium, as the ad says. If their signs still read "CIBC", expect `library('today')` in a new page to hold `laurel-1` with the reason `name`, and no Laurel spot in `day`. If the display item has replaced them, expect "Laurel Ledger" on both. Open the phone's Business directory. With today's 217 listings and these 15 there are 232, or 39 pages. Press Next five times and expect "Dale Pickersgill Injury Law" with a number, once, on page 6. Expect 15 listings with source `radio-ads` in the phone service, and none for a placed advertiser.
12. Milestone 3, wide view at P with the wide camera. Expect nothing added by this item. Use `library('launch')` and place a `shop` receiver on 91.5, 1.0 m from the player. Call `place('laurel', 'closed')` at 12:40 and expect `laurel-1` still at 12:51:10. From 13:00 expect the state `withdrawn`. In `fill`, the first break of 15:00 must be `tagalong-1`, `fetchwell-2`, `gravel-2`, `psa-8`, and the third `examweek-1`, `rentersaurus-3`, `crush-1`, `longjohn-frost`. All slots of 13:00 and 14:00 must equal the first plan.
13. Milestone 3, edge case at B-in. In a new page call `place('laurel', 'unknown')` and then `library('launch')`. Expect N = 61, G = 30 and a second break at 12:33:30 of `tagalong-2`, `examweek-2`, `longjohn-3` and `psa-3`. Use `renamed` in another page and expect the same with the reason `name`. In the complete library expect the complete column of the worked table. In a new page loaded at 11:19, with the clock at 11:20 and the complete library, call `vacancy('hammer', false)` at 11:30. Skip to 12:00 and expect its first break to end with `tagalong-3` in place of `hire-hammer`. Await `walk.things.flush()`, reload, then restart the module. Expect the same list, the same withdrawal and 15 listings, not 30.
14. Milestone 4, player view at S, in the SUV. Use `pin` to play all 108 commercial spots in turn, with a skip to each. They last 108 × 30 = 3,240 s, or 54 minutes. A reviewer signs a dated record for each spot: words, names, voice, bed level, joke and any likeness to a real advertisement. They also sign the 108 × 7 = 756 chunk joins that the sound pipeline asks for. Expect the file checks of check 4 for all 108. Without a reviewer the spots stay `held` and out of `public`, and the data checks can still pass.
15. Milestone 4, wide view at B-far with the same receiver, playing one spot of each of the five templates. Expect words to be understandable through the shut door's 4,000 Hz filter at 0.0556 gain, and the street to stay audible. A listener should name at least four of the five advertisers, a chosen figure.
16. Milestone 4, edge case in data. Compare the 36 tags. Expect 36 different lists of pitch steps, 35 of them with 5 to 9 notes and lengths of 2.0 to 3.5 s, and Dale's with 2 notes. Expect 12 sung tags besides Dale's or a recorded reason for a chant. Expect 24 voices ± 4, and no advertiser with a different lead voice in two spots, except `pickersgill-2`, which his sister sings. Replace one tag's file with a copy of another and expect a refusal.
17. Milestone 4, performance. Play the reel for 600 s with skips and restart the module twice. Expect no lease left after it stops for 5 s, and no more than two chunks pinned for one stream. The 108 × 8 = 864 files must total at most 108 × 380,000 = 41,040,000 bytes. That allows 2,500 bytes a file for headers and padding, which is chosen.
18. Milestone 5, player view at B-in, with `clips('master')` and the launch library. Tune the receiver to 99.5 and skip to 12:51:30. Expect `cat-sighting` at 12:51:40 as the last spot of the break, with the caller's filtered voice and the presenter's full one. Expect a pause of 0.6 to 1.5 s, both chosen, after "Biscuit?" wherever a script has it.
19. Milestone 5, wide view from B-far with the wide camera, on 91.5 in a new page dated 31 December 2026 at 12:19:00. Choose the complete library. Use `pin` to play `frostline-tires`, `sofa-boxing`, `longjohn-frost` and `psa-4` in the second break. Expect all four to be allowed. Then try to pin `mattress-exams`, `cat-found` and `hammer-flood`, and expect each to be refused as `resting`.
20. Milestone 5, edge case at B-in, in the launch library. On 19 December call `appeal('found')` at 12:20. Expect `cat-sighting` still at 12:51:40 on 99.5, and `cat-found` in its place from 13:00. On 91.5 the first such slot is in the third break of 14:00. Release it and expect the cycle back from the next hour. Expect a second owner to be refused. Run the script checker on the 27 new scripts and expect no refusal.
21. Milestone 5, performance at B-in over a skip from 12:20 to 04:00 the next day. Expect one new ad day, one save and one state event, and no frame of this item's work above 2 ms, a chosen limit.
22. Milestone 6, player view at B-in, with a receiver on `latin-1011` and a test track list given to that station through `contribute`. Use the complete library on 19 December. In the 12:00 hour expect the lead slots `es-pickersgill`, `es-sofa` and `es-tagalong`, and an English spot in the other three slots of each break. The whole second break is `es-sofa`, `hammer-2`, `tutors-1`, `grandcrest-1`. Expect each Spanish line's caption to give its English meaning, then the Spanish words on a new line. In a French interface expect English spots' captions in English.
23. Milestone 6, wide view at S, driving the SUV from the parking place past the shops for 120 s on `chinese-975`, prepared in the same way. Expect the second break to be `cmn-sofa`, `rhonda-3`, `raccoon-1`, `doubleshift-3`, with the car's 60 to 14,000 Hz band and no gap when the car crosses a map tile. Run the year of 2028 for the four language stations. Expect exactly 25 percent own-language slots, a repeat of 24 slots for those and at least 36 for English ones.
24. Milestone 6, edge case in data and at B-in. With only `ar-` spots `held`, expect `arabic-1003` to run all English and leave no slot empty. Take away the rights of the clip on air and expect bed at once, and the next spot on time. Save a record whose day is `"x"` under `radio-ads`, and reload. Expect a new ad day, one report, and after a flush and another reload the new day still there with no second report. Contribute again without `fill` and expect bed for the whole of each break and normal music after it.
25. Milestone 6, performance and coverage at S for 120 s with five stations ready and eight receivers. Expect the limits of check 5 and the broadcast item's own limits to hold. Expect 1,280 files of at most 160 × 380,000 = 60,800,000 bytes together, none loaded before the station's own preparation asks. Run the coverage tool. Expect 21 stations, 4,296 slots a day, 160 rows with a state and a reason, and 11 branch lines, four in Waterloo and seven in Kitchener.

## Out of scope

- Stations, clocks, receivers and beds, which belong to `radio-broadcast-system`.
- Presenters, identifiers, news and talk, which belong to the station and news items.
- Billboards, posters, web banners and television ads, which belong to `advertising-content`.
- Building, renaming or signing a shop.
- Phone calls, rides, legal cases and loans.
- The search for the cat, and any animal in the world.
- French-language ads. The French station carries none.
