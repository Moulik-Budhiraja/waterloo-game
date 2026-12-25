# Easy Porch, the soft adult contemporary station

## Summary

Easy Porch is a new station at 96.7 on the radio dial. It plays 40 original easy pop songs and ballads all year, and 24 original holiday songs join them from 1 to 26 December. Two hosts name the songs and talk about ordinary life. Once an hour a third voice gives a household tip in two halves, with two songs between them. The station comes with its own recordings, captions in English and French, and a rule that chooses every clip from the clock. It is the default station in dentists' offices and minivans. It has no visible parts.

## References

All pages were read on 24 December 2026. No station was heard and no footage was timed, so every timing that describes how the station should feel is chosen.

- [CHYM FM, Wikipedia](https://en.wikipedia.org/wiki/CHYM-FM), edited 7 July 2026. It gives the format of the region's 96.7 as adult contemporary, with Christmas music in November and December. Take the format, frequency and seasonal change, and none of the names.
- [The station's own page](https://seekyoursounds.com/radio/chym967), undated, with images from December 2026. It lists named hosts and a complete change to Christmas music. Take both.
- [Christmas music radio, Wikipedia](https://en.wikipedia.org/wiki/Christmas_music_radio), with sources up to December 2026. A typical all-Christmas station has about 150 recordings. It stops on 25 or 26 December. Take the end date. With only 24 holiday songs, this station mixes them with regular ones.
- [An analysis of ballads that reached the United States top three since 2015](https://editorial.hitsongsdeconstructed.com/?p=49747), probably from December 2021. Of 19 ballads, 84 percent were at 79 beats a minute or slower and 74 percent were in a major key. The usual length since 2019 is 3:30 to 3:59. Take the slow tempo range and the length.
- [The Franklin Institute on holiday songs](https://fi.edu/en/science-just-created-ultimate-christmas-song), probably from December 2017. Among 78 songs in a 2016 chart the median tempo was 115 beats a minute and 49 percent had sleigh bells. A search summary of [Discover's report on the same study](https://www.discovermagazine.com/what-makes-christmas-music-sound-christmassy-43124) adds that 95 percent were in a major key and 90 percent in 4/4 time. Take all four figures.
- [A study of music in a Nova Scotia dental waiting room](https://www.intechopen.com/online-first/88837), published 28 February 2024. A relaxing playlist did not calm its 46 patients more than a neutral one, and it raised dental anxiety in patients who were already sensitive to anxiety. So this station is ordinary, warm pop at a low level, and the game gives it no calming effect.
- [Radio Stations in GTA V, GTA Wiki](https://gta.wiki/w/Radio_Stations_in_GTA_V), edited 20 December 2026. The largest music station has 42 listed tracks, and vehicles have default stations. Take both.
- [Power Gold on scheduling an adult contemporary station](https://www.powergold.com/?p=1594), read only as a search summary. It aims the format at ages 20 to 49.
- [Statistics Canada's radio format list](https://www.statcan.gc.ca/en/statistical-programs/document/3153_D1_T9_V1-eng.pdf), undated and read only as a search summary. It gives ages 18 to 34 or 25 to 44.
- [Carscoops on minivan sales](https://www.carscoops.com/2026/02/minivans-never-stopped-making-sense-and-now-buyers-have-realized-it/embed/), February 2026, and [Statistics Canada on vehicle sales](https://www150.statcan.gc.ca/n1/daily-quotidien/260316/dq260316c-eng.htm), 16 March 2026. Both were read only as search summaries. Minivans were 42,377 of 1,958,582 new vehicles in 2025, or 2.2 percent. The share on the road belongs to vehicle-catalogue.

This spec follows [radio-broadcast-system](radio-broadcast-system.md), [voice-pipeline](voice-pipeline.md) and [sound-asset-pipeline](sound-asset-pipeline.md). original-music-pipeline has only a wishlist entry. radio-broadcast-system has a spec and no code. The game today has no radio, no approved recording of any kind and no minivan. It does have five dental clinics that can be entered, listed under Coverage. Nothing existing is replaced or deleted.

## Player experience

The player pushes open the door of Icon Dental Clinic on Phillip Street. A song is playing quietly at the reception desk, a woman's voice over a piano and a soft drum kit. It ends, a host names it and adds one small thought, and the next song starts. The song is just audible outside.

Later the player takes a minivan. The radio comes up on Easy Porch, partway through a line about a carpool. Another voice asks why parsley goes limp in the fridge and promises the answer after two songs. Two songs later it comes. No song repeats within an hour, and the next hour has different songs.

On 1 December the first holiday song arrives among the usual ones. By Christmas Eve they are about two songs in three. On 27 December they are gone.

A good version sounds like a real local station that somebody cares about. The singers can be told apart, the host names the song that just played, and the tip is true. A bad version has songs that share one chord loop and one voice, hosts who say nothing, or a greeting for the wrong time of day.

## Behaviour and numbers

### Identity

|Field | Value|
|---|---|
|Station ID, position, name | `adult-967`, 96.7 FM, Easy Porch|
|Format and language | `music`, English|
|Core ages | 30 to 59|
|Tags for traits | `homebody`, `family-first`, `easygoing`, `calm`, `kind`|
|Tags for jobs | `office`, `care`, `remote support`|
|Peak hours | 09:00 to 16:00, Toronto time|

The core range is chosen older than the sources give, because this is the soft end of the format and two younger pop stations share the dial. The peak is chosen for offices and waiting rooms. The trait tags are IDs in personality-traits, and the job tags are values of `duty` in `population.json`, where 717 people have one of the three. One web search on 24 December 2026 found no station or band called Easy Porch. Before release, search again for it, the 16 artist names and the three hosts. Replace a name only if a working radio station, recording artist or broadcaster uses it exactly.

### The songs

Every song is written for this game. Each master is exactly the length in the table, which is bars × beats × 60 / tempo, plus 2.5 s for the last chord to ring. All songs are in 4/4 except `h05` and `h17`, which are in 3/4. The first is 64 × 4 × 60 / 72 + 2.5 = 215.8 s. Round to the nearest frame at 48,000 frames a second. The shortest is 162.5 s and the longest 235.4 s, inside the 129 s to 506 s that the radio accepts.

|ID | Title | Artist | Tempo | Bars | Key | Length (s) | Editions | About|
|---|---|---|---|---|---|---|---|---|
|`r01` | Leave the Porch Light On | MO | 72 | 64 | C | 215.8 | FRDE | a teenager's late drive|
|`r02` | Half a Pot Left | DF | 92 | 84 | G | 221.6 | FRD | staying for one more coffee|
|`r03` | Halfway to Elora | QC | 88 | 72 | D | 198.9 | FR | turning the car around to say sorry|
|`r04` | Borrowed Sweater | PV | 68 | 66 | A♭ | 235.4 | FRDE | a jumper nobody gave back|
|`r05` | Slow Down, Saturday | WP | 112 | 82 | E | 178.2 | FRD | a free morning|
|`r06` | The Long Way Round | TL | 96 | 82 | A | 207.5 | FR | avoiding the short way home|
|`r07` | Paper Boats | IP | 64 | 54 | F | 205.0 | FRDE | a child at the creek|
|`r08` | You Know the Way In | HV | 100 | 86 | G | 208.9 | FRD | a friend who never knocks|
|`r09` | Grocery List Love Song | JB | 108 | 92 | C | 206.9 | FR | love in a shopping list|
|`r10` | Still Your Number | AD | 74 | 70 | E♭ | 229.5 | FRDE | a number still saved|
|`r11` | Kitchen Radio | JA | 90 | 86 | F | 231.8 | FRD | dancing while the pasta boils|
|`r12` | Window Seat | NC | 84 | 66 | B♭ | 191.1 | FR | the bus ride to a first job|
|`r13` | Twenty Summers | GM | 70 | 62 | D | 215.1 | FRDE | the same cottage dock each year|
|`r14` | Good Morning, Stranger | PL | 116 | 100 | A | 209.4 | FRD | a neighbour met on the stairs|
|`r15` | Everything You Carried | RS | 66 | 60 | B♭ | 220.7 | FRDE | thanking a mother|
|`r16` | Easy Does It | DF | 110 | 82 | D | 181.4 | FR | learning to rest|
|`r17` | Where the Grand Bends | QC | 86 | 78 | G | 220.2 | FRD | a river road in summer|
|`r18` | Call Me When You're Home | MO | 94 | 74 | C | 191.4 | FR | safe arrival texts|
|`r19` | Spare Key | PV | 106 | 88 | E | 201.7 | RD | handing over a key|
|`r20` | Two Chairs | CM | 76 | 66 | F | 210.9 | RDE | instrumental, two pianos|
|`r21` | Not the Same Rain | IP | 62 | 56 | Am | 219.3 | RDE | the second autumn after a loss|
|`r22` | Carpool Lane | WP | 118 | 90 | A | 185.6 | R | six kids and one trumpet|
|`r23` | Say It Plain | TL | 78 | 68 | G | 211.7 | R | asking for a straight answer|
|`r24` | Little Victories | AD | 114 | 84 | B♭ | 179.3 | RD | a list of small wins|
|`r25` | Old Coat, New Button | JA | 98 | 92 | C | 227.8 | RD | mending instead of buying|
|`r26` | If the Kettle's On | HV | 82 | 72 | D | 213.2 | R | an open invitation|
|`r27` | What the Garden Knew | NC | 72 | 62 | E♭ | 209.2 | RDE | grief and tomatoes|
|`r28` | Middle of the Week | JB | 102 | 90 | F | 214.3 | R | a Wednesday date|
|`r29` | Unfinished Letter | GM | 60 | 52 | Dm | 210.5 | RDE | words left in a drawer|
|`r30` | Blue Enamel | CM | 88 | 72 | Em | 198.9 | R | instrumental, piano and brushes|
|`r31` | Hold the Elevator | PL | 120 | 106 | G | 214.5 | RD | lift-lobby flirting|
|`r32` | Ten Minutes More | RS | 90 | 76 | A | 205.2 | R | not wanting the visit to end|
|`r33` | Good at Goodbye | MO | 69 | 62 | Bm | 218.2 | R | leaving kindly|
|`r34` | Front Row | DF | 104 | 86 | D | 201.0 | RD | a parent at the school play|
|`r35` | Small Hours | CM | 65 | 62 | D♭ | 231.4 | RDE | instrumental, solo piano|
|`r36` | The Dog Knew First | JB | 109 | 90 | G | 200.7 | RD | the pet who chose the partner|
|`r37` | Sunday Shoes | AD | 95 | 86 | C | 219.8 | R | dressing up for no reason|
|`r38` | Never Far | QC | 75 | 70 | E | 226.5 | R | a sister abroad|
|`r39` | Level Ground | RS | 97 | 80 | F | 200.4 | R | steady love after a hard year|
|`r40` | Tomorrow's Bread | JA | 71 | 62 | A♭ | 212.1 | RDE | a baker's early shift|
|`h01` | Snow on the Spur Line | QC | 96 | 64 | G | 162.5 | DE | walking the trail after snowfall, bells|
|`h02` | December Kitchen | JA | 112 | 102 | F | 221.1 | DE | four people in one kitchen, bells|
|`h03` | First One Up | PL | 138 | 120 | A | 211.2 | DE | the child awake at five, bells|
|`h04` | Mittens on the Radiator | PV | 118 | 98 | C | 201.8 | DE | wet wool and a warm room, bells|
|`h05` | The Long Night Turning | IP | 84 | 96 × 3/4 | Am | 208.2 | DE | the solstice|
|`h06` | Save Me a Chair | GM | 72 | 62 | E♭ | 209.2 | DE | asking to be expected|
|`h07` | Carollers in the Parking Lot | WP | 126 | 112 | D | 215.8 | DE | a choir that gets lost, bells|
|`h08` | All the Coats on the Bed | HV | 108 | 72 | G | 162.5 | DE | the party upstairs|
|`h09` | Shovel for Two | DF | 132 | 120 | B♭ | 220.7 | DE | two people and one driveway, bells|
|`h10` | Eight Small Flames | NC | 92 | 84 | D | 221.6 | DE | a grandmother's Hanukkah candles|
|`h11` | Home by the Twenty-Third | JB | 122 | 110 | E | 218.9 | DE | a co-op student's trip home, bells|
|`h12` | Cinnamon and Static | CM | 100 | 84 | C | 204.1 | DE | instrumental, brushes and vibraphone|
|`h13` | Every Window Lit | MO | 78 | 68 | A♭ | 211.7 | DE | a street seen from outside|
|`h14` | Wrapped It Myself | AD | 128 | 106 | F | 201.3 | DE | a badly wrapped gift, bells|
|`h15` | The Year We Stayed | TL | 74 | 68 | G | 223.0 | DE | a first holiday far from family|
|`h16` | Toboggan Hill | PL | 144 | 110 | C | 185.8 | DE | a hill and a borrowed toboggan, bells|
|`h17` | Quiet as the Snow Is | RS | 90 | 102 × 3/4 | D | 206.5 | DE | the hush after a storm|
|`h18` | Last Bus on Christmas Eve | DF | 116 | 106 | A | 221.8 | DE | the driver's last run, bells|
|`h19` | Bells Down King Street | CM | 120 | 94 | B♭ | 190.5 | DE | instrumental, handbells and piano, bells|
|`h20` | One More for the Table | JA | 104 | 78 | C | 182.5 | DE | a guest nobody expected|
|`h21` | Frost on the Phone | PV | 124 | 112 | G | 219.3 | DE | a call with a bad signal|
|`h22` | Old Ornaments | GM | 68 | 60 | F | 214.3 | DE | a box from the basement|
|`h23` | Pocketful of Pine | HV | 114 | 100 | D | 213.0 | DE | a scent that brings back a place, bells|
|`h24` | See You in the New Year | WP | 130 | 96 | E | 179.7 | DE | a goodbye until January|

The regular songs run from 60 to 120 beats a minute with a median of 89. Fifteen are slow (60 to 78), sixteen are middle (82 to 104) and nine are bright (106 to 120). Four are in a minor key. The holiday songs have a median of 113 against 115 in the study, 23 of 24 are in a major key, 22 of 24 are in 4/4 and 12 of 24 have bells. The tempos, keys and lengths are chosen inside those measured ranges.

The lengths matter together. The radio fills 2,950 s of music in each hour by swapping songs until little time is left. In a trial with ordinary lengths averaging 218 s, that rule never played 14 of the 40 songs. With these lengths, every song is heard. Do not change one without running the audit again.

|Artist | Voice | Usual sound|
|---|---|---|
|MO Maren Oakhurst | low female | piano, brushes, upright bass|
|DF Dell Fairweather | light male | electric piano, clean guitar|
|QC The Quiet Canoe | male and female duo | two acoustic guitars, hand drum|
|PV Priya Vandermeer | mid female | nylon guitar, strings|
|TL Tobias Lantry | deep male | acoustic guitar, organ|
|IP Isla Penhallow | high female | harp or felt piano, few drums|
|HV Harbour & Vine | two women in close harmony | mandolin, bass, kit|
|JB Josiah Bellwood | high male | upright piano, handclaps|
|NC Nadia Corrigan-Lee | warm female | electric piano, clarinet|
|WP Wexley Park | band, male lead | two electric guitars, kit|
|AD Amara Duffield | strong female | piano, horns, backing singers|
|CM Cole Marchetti Trio | none | piano, bass, brushes|
|RS Renata Sparling | breathy female | synthesizer pad, soft kit|
|GM Grant Ellery Moss | older male | piano, cello|
|PL Paper Lanterns Club | band, shared leads | glockenspiel, guitars, kit|
|JA June Abernethy | low, older female | Hammond organ, guitar, kit|

Follow these chosen rules for every song.

- Start with 2 to 8 bars of introduction. In a sung song the voice enters by 24 s and the first chorus begins by 75 s.
- Use at least two verses, three choruses and one contrasting section of 8 bars or more. The title is sung in the chorus.
- Songs by one artist share the singer and the core instruments. No two songs share a chord sequence of 8 bars, a drum pattern of 4 bars and a tempo within 4 beats a minute all at once.
- Keep the loudest 3 s of a slow song at most 9 LU above its first verse.
- Write lyrics about particular things and people. Local places may be named when the song needs one, as in `r03`, `r17`, `h01` and `h19`. No brand, real person, swearing, sexual detail or religious instruction appears, so the only version is the clean one.
- Never quote a known tune. Compare each sung or lead melody, as a list of semitone steps, with thirteen familiar ones: Jingle Bells, Silent Night, Deck the Halls, O Christmas Tree, We Wish You a Merry Christmas, The First Noel, O Come All Ye Faithful, Joy to the World, Hark the Herald Angels Sing, Good King Wenceslas, Carol of the Bells, the Huron Carol and Auld Lang Syne. Also compare it with every other song in the game. Reject seven equal steps in a row, a chosen limit.

Deliver each song as a 48 kHz stereo master at −22 LUFS ± 1 and at most −2 dBTP, with stems for voice, drums, bass and the rest, tempo, key, mood, title, artist and an ownership record. Measure loudness over the whole song. Those are the fields that the wishlist promises from original-music-pipeline and the radio audit needs.

### Editions

An edition is the set of songs the station is using. The hour's local start time chooses it.

|Edition | Revision name | When, Toronto time | Songs|
|---|---|---|---|
|F | `first-1` | Until milestone 2 is built | 18|
|R | `regular-1` | 27 December 00:00 to 30 November 24:00 | 40|
|D | `december-1` | 1 December 00:00 to 23 December 24:00 | 24 regular and 24 holiday|
|E | `eve-1` | 24 December 00:00 to 26 December 24:00 | 12 slow regular and 24 holiday|

A year therefore has 23 + 3 = 26 days with holiday songs. The wishlist asks for December, so holiday songs do not start in November as on the real station. Edition E keeps some regular songs because 24 alone make only one group, and a song could then return in the next hour. The dates and shares are chosen.

A script applied the hour-building rules in the radio spec to each edition over the 8,784 hours of 2028, with these revision names.

|Edition | Total (s) | Groups | Hours with more than 45 s unfilled | Holiday songs in an hour | Least and most aired song, as a share of its group's hours|
|---|---|---|---|---|---|
|F | 3,768.9 | 1 | 5 | 0 | 0.48, 0.93|
|R | 8,381.0 | 2 | 22 | 0 | 0.53, 0.86|
|D | 10,017.2 | 2 | 57 | 3 to 11, mean 7.0 | 0.35, 0.84|
|E | 7,522.0 | 2 | 5 | 7 to 11, mean 9.4 | 0.49, 0.96|

The radio refuses a station when more than 1 percent of hours, here 87.84, leave more than 45 s. All four pass. The remaining hours hold 13 songs instead of 14. Two songs in a row by one artist occur in 1,203 hours of R and 1,918 of D. radio-station-country asks the radio for a second pass that separates neighbours, which would leave 265 and 571. It changes no length and no time in the checks below. Edition F has one group, so a song can return in the next hour until milestone 2.

If the radio's own code gives other results, change a song by 2 bars at a time, keep slow songs between 200 and 246 s and the others between 162 and 232 s, and run the audit again. Stop when every edition passes, every song airs in at least 0.30 of its group's hours, and every hour of D has at least 3 holiday songs and of E at least 7. Record the new bars as a deviation. The limits are chosen.

### Voices

|Person | Resident ID | Age | Hours | Manner|
|---|---|---|---|---|
|Colette Dunmore | `["radio","adult-967/days"]` | 41 | 05:00 to 17:00 | Dry, quick, amused by small domestic failures|
|Marcus Holt | `["radio","adult-967/evenings"]` | 48 | 17:00 to 05:00 | Slow, close to the microphone, fond of the songs|
|Ruth Kessel | `["radio","adult-967/easy-minute"]` | 62 | One tip an hour, day and night | Practical, never cute|

The IDs come from resident-model's `role('radio', key, name, 'office')`. Its code derives the ages from the ID, and running that code gave 41, 48 and 62. Cast performers who sound within ten years of these ages.

### What is recorded

|Kind | Clips | Length of each | Notes|
|---|---|---|---|
|Song links | 64 songs × 2 hosts = 128 | 15 s | Names the song and artist that just ended|
|Tips | 32 tips × 2 halves = 64 | 15 s | Ruth only|
|Part-of-day lines | 6 parts × 6 = 36 | 15 s | The host on duty in that part|
|Season lines | 6 sets × 4 × 2 hosts = 48 | 15 s | Winter, spring, summer, autumn, `december`, `eve`|
|Sweepers | 16 | 5 s | Station name, spoken over a short sting|
|Identifiers | 4 | 10 s | Two regular, two for D and E|
|Filler spots | 6 | 30 s | Used while there are too few advertisements|
|Beds | 2 | 120 s loop | One regular, one for D and E|

That is 276 links, 302 spoken clips and 4,440 s of speech clips. The first four rows are the radio's `link` kind. Every file is exactly its listed length, because the hour is planned with those lengths. A 15 s link is 720,000 frames. It has speech from 0.3 s to at most 14.5 s over the station bed, with the bed 16 LU below the voice. Its text is 24 to 36 words, which is at most 36 / 14.2 = 2.5 words a second. Master links, sweepers, identifiers and spots at −20 LUFS ± 1 and −2 dBTP. The balance, counts and word limits are chosen.

Say one thing in each clip. Never state the clock time, date, temperature, weather, traffic, a score or a price, because the clip can play at any moment of its slot. Never give medical, legal or financial advice. A song link must fit its host's whole shift.

These four original scripts set the tone.

> **Colette, after `r09`.** That's Josiah Bellwood with Grocery List Love Song. Somebody's standing in the cereal aisle right now, texting home about which milk. You're with Colette on Easy Porch, ninety-six seven.
>
> **Marcus, after `h06`.** Save Me a Chair, from Grant Ellery Moss. If you're the one who brings the extra chair up from the basement every year, that song's about you. Marcus here, on Easy Porch.
>
> **Ruth, tip `s03`, first half.** I'm Ruth Kessel with the Easy Minute. That bunch of parsley going limp in your fridge? One glass of water can save it. I'll tell you which end goes in, after two songs.
>
> **Ruth, tip `s03`, second half.** Ruth again. Trim the stems, stand the parsley in an inch of water like flowers, and cover it loosely with a bag. Change the water when it clouds. That's your Easy Minute.

The tips are `s01` one-pan suppers, `s02` a ten-minute tidy, `s03` keeping herbs fresh, `s04` library holds, `s05` weighing a pot to know when to water, `s06` freezing leftovers flat, `s07` packing a school lunch the night before, `s08` treating a stain early, `s09` a walk after supper, `s10` reading aloud to older children, `s11` dividing chores, `s12` thank-you notes, `s13` packing a car trunk, `s14` quiet hobbies, `s15` meeting a new neighbour, `s16` sorting family photographs, `s17` checking second-hand furniture, `s18` repotting a plant, `s19` sewing on a button, `s20` better toast, `s21` borrowing tools, `s22` a weekend with no plans, `s23` cooking for one and `s24` a calmer bedtime. For editions D and E they are `s01` to `s16` and `x01` wrapping odd shapes, `x02` sending cookies by mail, `x03` too few chairs, `x04` testing a string of lights, `x05` small gifts, `x06` leaving early for a long drive, `x07` candles away from curtains and `x08` inviting someone who is alone. Check each tip against two published sources before recording and keep the links with the script.

The six spots are a neighbour check, a library card, clearing snow and leaves from a hydrant, giving blood, the evening show and how the station picks songs. None names a real organisation.

### Choosing a clip

The radio builds the hour and places a link after each even-numbered song and a sweeper after each odd one. This item says which clip goes in each place, through `choose`.

To put a list in order for a day, sort it by M(`waterloo-radio-1|adult-967|kind|D|clip`), then by clip ID. D is the local date at the start of the hour, as `2027-01-12`. M is the 32-bit FNV-1a hash h followed by five steps: h ^= h >>> 16, h ×= 0x85ebca6b, h ^= h >>> 13, h ×= 0xc2b2ae35, h ^= h >>> 16. The plain hash would put consecutive IDs side by side. Let h be the local hour, 0 to 23.

|Place | Clip|
|---|---|
|Link 1, 4 and 6 | The host's song link for the song that just ended|
|Link 2 | First half of the hour's tip, which is number h in the day's order of 24 tips (kind `segment`)|
|Link 3 | Second half of the same tip|
|Link 5 | Part-of-day line number (h − a) mod 6, where a is the part's first hour (kind `part`)|
|Link 7 | Season line number h mod 4 (kind `season`)|
|Link 8, if there is one | Part-of-day line number (h − a + 3) mod 6|
|Sweeper k, from 0 to 7 | Number (8h + k) mod 16 (kind `sweeper`)|
|Identifier | Number H mod 2 of its pair, where H is the radio's hour index|
|Spot k of the hour, from 0 to 11 | Advertisements first, then filler number (12h + k) mod 6 (kind `spot`)|

The parts are `night` from 0, `early` from 5, `work` from 9, `home` from 14, `evening` from 17 and `late` from 21. Their longest run is 5 hours, so link 5 never repeats within a part. In D and E the season line comes from `december` or `eve`, and otherwise from the clock's own seasons, which start on 1 December, March, June and September. If tip 0 of a day equals tip 23 of the day before, exchange tips 0 and 1.

Until milestone 2 adds the part-of-day lines and milestone 3 adds the tips and season lines, every link place whose own kind is not recorded uses the song link for the song that just ended. The rules for missing clips below apply only to a kind that has been delivered.

An hour with 14 songs has 7 links and an hour with 13 has 6, so the second half of the tip always airs. Exactly two songs separate the halves. On the day the clocks go back, the hour from 01:00 to 02:00 happens twice and both use the same clips. On the day they go forward, tip 2 is skipped.

For 10:00 on Tuesday 12 January 2027 the choice is tip `s03`, line `work-04`, season line `winter-03`, and spots `p06`, `p03`, `p02`, `p01` in the first break. For 12:00 on Saturday 19 December 2026 it is tip `s11`, line `work-03` and season line `december-04`.

### Default places and vehicles

**Dentists.** Every open tenant with the trade `dental` has a `shop` receiver on 96.7 at level 0.6. The level is chosen. At up to 2 m the gain is 0.50 × 0.6 = 0.30. At 6 m it is 0.30 × 2 / 6 = 0.10, at 20 m it is 0.30 × 0.1 × 4 × (1 − 20 / 24) = 0.020, and at 24 m it is 0.

**Minivans.** A vehicle whose segment is `minivan` and whose radio nobody has changed starts on 96.7 for the player. For a resident driver, take u from 0 up to 1 by hashing the resident ID and the trip's session key. If u is below 0.6, the trip uses 96.7. Otherwise it uses the driver's own session station. The share is chosen. A driver with the `stubborn` trait always keeps their own first preset. A station the player has saved in that vehicle always wins. No vehicle in the game is a minivan today, so this waits for vehicle-catalogue.

**People.** The score comes from the radio's table. Ivo (`p0001`) is 35, works in remote support and has the trait `kind`. At 10:00 on a weekday the score is 3 + 3 + 2 + 2 = 10, and at 20:00 it is 8. Nora (`p0003`) is 28, a student, and has `easygoing`. At 10:00 the score is 1 + 3 + 0 + 2 = 6. The most any English-speaking resident can score is 3 + 6 + 2 + 2 = 13 and the least is 0.

## States and edge cases

**Not ready.** The station is on the dial only when its current edition passes the radio's audit with approved recordings. If D fails, use R in December. If E fails, use D, or R if D fails too. If R fails after milestone 2, use F. Report the failed edition and the clips at fault once. If nothing passes, 96.7 stays off the dial and clinics and minivans use the radio's own fallback. Never play a test tone or an unapproved file in the shipped game. Today no recording is approved, so until people have listened and signed the review, the station can be heard only on a local `?qa` page.

**Edition change.** The change happens exactly at the top of an hour. The song before it ends by the closing bed, so nothing is cut. A time skip, a reload or a second computer that lands inside December gets the December edition at once, because the edition depends on the hour and on nothing that happened earlier. The clock's settings only move forward to a chosen time of day, less than a day ahead, so they can cross one midnight at most. Each move is one change of position under the radio's rules.

**A missing clip.** A clip is known to be missing when its row is absent or withdrawn, or when its file has failed once in this page. If a song link is missing, use a part-of-day line in its place. The first replacement in an hour is number (h − a + 1) mod 6, and later ones use + 2, + 4 and + 5, so none repeats link 5 or link 8. A fifth replacement would be the bed. If any other link is missing, use the next number in its list. If no such line exists, the bed plays for the 15 s. If half of a tip is known to be missing before the first half starts, skip both halves and use two replacements. If the second half fails after the first has aired, replace only the second.

A song whose file fails plays as the station bed for exactly its length, which is the radio's rule. The hour's plan is made before anyone knows this. So the radio asks `choose` again when it requests the link's first chunk, and leaves out `previous` if the song was not heard. The answer is then a part-of-day line, and the host never names a song that did not play. If the song fails after that request, the bed plays in place of the link.

**A withdrawn song.** The radio stops the file at once and plays the bed. From the next hour use a new revision of each edition that held it, such as `regular-2`, without the song. If that revision fails the audit, keep the old one and leave the bed in the song's place until the next release.

**Slow loading and restarts.** Loading, late chunks and pauses belong to the radio. On teardown it removes its contribution, its receivers and its listeners. Features restart together, never one alone, and the second start registers everything again from the clock.

**Advertisements.** radio-ads supplies up to 12 spots an hour. With 0 ads there are 12 fillers, with 7 there are 5, and with 12 there are none. A new ad applies from the next hour.

**News.** The two minutes after the identifier belong to radio-news-and-traffic-reports. Until it has code, the bed plays there.

**A clinic closes.** The receiver goes off at closing and joins the programme again at opening, by the radio's rule. It uses 10:00 to 19:00 until business-hours-and-staffing has code. If a tenancy changes trade, remove the receiver in the same update. If a clinic has its own playlist or station in its tenancy record, that wins.

**The object breaks or is stolen.** When the monitor or till that carries the sound is destroyed or removed, end the receiver in that frame. When it is repaired or replaced, register it again. Patients cannot tune a clinic's radio.

**Two sounds.** Someone speaking to the player lowers the radio as usual. The reception bells at Icon Dental and Universal Ave Dental stay effects. `src/sound.ts` leaves out its dining-room murmur where the building's shop name contains "dental", which covers Icon, Akkila and Waterloo Park. The building named Linden Square does not match, so the murmur plays under the radio at Universal Ave Dental, until crowd-walla replaces it.

**Saving.** This item saves nothing. The radio saves tuned stations.

**Weather and season.** The season lines follow the date and never claim any weather.

## Interfaces

### Files

Put code in `src/things/radio-station-adult-contemporary/`: `thing.ts`, `index.ts`, `songs.ts`, `editions.ts`, `choose.ts`, `places.ts` and `qa.ts`. Put scripts, lyrics, scores, session records and `check.mjs` in `tools/things/radio-station-adult-contemporary/`, and approved audio in `public/assets/things/radio-station-adult-contemporary/`. Test the pure rules in `tests/radio-station-adult-contemporary.test.mjs`.

Require `radio-broadcast-system`, `sound-asset-pipeline`, `localized-text-system`, `resident-model`, `personality-traits` and `game-clock`. All but the first have code. A missing ID in `requires`, or an error in `setup`, stops every feature and the map, and the build picks up any `thing.ts` it finds. So add this `thing.ts` only after radio-broadcast-system has one, and never require original-music-pipeline, vehicle-catalogue, radio-ads, commercial-unit-tenancy or business-hours-and-staffing. Setup must not throw when a recording, a clinic or a vehicle type is absent. It reports the gap and continues.

### What this item provides

```ts
type Edition='first'|'regular'|'december'|'eve'
interface AdultStation{
 edition(hour:number):Edition
 choose(slot:Readonly<{hour:number,kind:'link'|'sweeper'|'identifier'|'ad',index:number,
  previous?:string,next?:string}>):string|undefined
 host(at:number):string                      // resident ID on duty
 defaults:Readonly<{trades:readonly['dental'],level:0.6,
  segments:readonly[Readonly<{id:'minivan',share:0.6}>]}>
 places():readonly Readonly<{tenant:string,point:Point,placement:'mapped'|'inferred'}>[]
 audit():Report
}
```

`hour` is the radio's hour index H, and `at` is UTC milliseconds. `index` counts from 0 within the hour for its kind, so link 1 is index 0. `choose` returns an asset ID, or `undefined` for the bed. It uses only its argument and the set of clips known to be missing. `places` and `audit` read the current map and catalogue, and the rest are pure. No wishlist item depends on this one. radio-station-wheel can show the name, the current song from the radio's `now`, and `host(at)`. Its mark may be "Easy Porch" in cream `#f6ecd9` on green `#2f5d50`, which is chosen.

### What this item needs

- **radio-broadcast-system.** It must be built first. Register with `contribute('radio-station-adult-contemporary', 'adult-967', value)`. Its spec has no rule for which clip fills a place. [radio-station-country](radio-station-country.md) asks for the optional fields `choose(slot)`, which the log calls when an hour is read and again when an item's first chunk is requested, `vehicle(vehicle, session)`, and a `revision` accepted only on `?qa` pages. Use the same fields and never add a second version. This station needs three extensions: `editions(hour)`, which returns the songs and revision name for that hour and also works in play; no `previous` in `choose` when that song was not heard; and the driver's resident ID as a third argument of `vehicle`, for the `stubborn` rule. Milestone 1 adds `choose` and `editions` if they are missing, and milestone 5 adds `vehicle`. Stations that leave them out must behave as before, so run that item's checks again. `log(station, hour)` must use the edition of that hour, so that past and future hours are right.
- **The same service, for places and captions.** Its shop table already sends dental clinics to 96.7. The order that decides a resident's car is the player's saved station, then the `stubborn` rule, then the segment share, then the presets. Its spec passes caption segments through the lease's `update`, but `session.ts` in subtitles-and-captions refuses them there. They must go in `attach`, before the source starts.
- **original-music-pipeline.** Use its process, stems, similarity check and ownership record. It has no spec or code today, so keep the records in this item's tools folder until it does, and hand them over later.
- **voice-pipeline.** Use only its casting, and keep its transcript, performer or licensed voice, and rights fields for each spoken clip. Do not register the clips as takes. Its `Library.verify` accepts only files that it owns, on bus `speech` with timing, and a clip already mixed with a bed is not one. The finished clip is part of the station stream, so call neither `speak` nor `programme`. No line in this station is assembled live.
- **sound-asset-pipeline.** Use scope `programme:adult-967`, and chunks of 192,000 frames. Songs are category and bus `radio`, kind `bed`, stereo MP3 at 160 kbit/s. Category `music` would be tested at −23 LUFS. Speech is category `speech` on bus `radio`, set `single`, mono MP3 at 96 kbit/s. Never pass the scope to `owners`, which would prepare every asset in it.

  That service cannot hold these files today. It compiles its manifest and credits into the page. A manifest row is about 759 bytes and a credit about 570. This station has 3,351 chunks of songs and 1,256 of clips and beds, so it would add about 4,607 × 1,329 = 6,100,000 bytes of start-up code. Its `compile` also demands the five core sounds, accepts no new pending row, refuses an audio file under `public` without a row, needs a dated listening record for every join between chunks, and tests ±1 LU on each 4 s chunk, which a quiet introduction or a ringing last chord fails.

  radio-station-country asks for the cure: an add-on catalogue with its own review status, loudness measured over the whole programme, and `adopt(owner, manifest, credits)`, which adds checked rows at run time. If it is missing, milestone 1 builds it there with tests. Fetch one page of rows and credits for each song, at most 98,304 bytes, which is chosen. The longest song has 59 chunks, or about 78,400 bytes.
- **localized-text-system.** Add one row of channel `speech` for each spoken clip, 302 in all, with IDs such as `radio-station-adult-contemporary.link.days-r09`, and a French version of each. The radio attaches the captions and passes the English as `original`. Sung words have no caption, because the caption service would show them as someone speaking.
- **commercial-unit-tenancy and business-hours-and-staffing.** Neither has code. Read trade, opening hours and staff when they do. Until then use the list in `src/things/map-icon-set/campus.ts` and the two clinics added under Coverage.
- **vehicle-catalogue.** It has no spec or code. Match its market segment `minivan`, which is also the row name in vehicle-handling-physics.
- **events-calendar and event-winter-holidays.** Nothing is read from them. The dates above decide the edition.

venue-and-event-music, phone-music-and-podcasts and festival-and-holiday-sounds may reuse the songs through original-music-pipeline.

### Existing code affected

`src/things/localized-text-system/messages.ts` gains rows. `src/main.ts` gains one `adultQA` getter beside `mixQA`. The optional radio fields and the add-on catalogue are the only changes in other items. `src/sound.ts`, `src/city-icon-service.ts`, `src/east.ts`, `src/shops-west.ts`, `src/city-linden.ts` and `src/student-rooms.ts` are read and not changed. Run `npm run check`, `npm test`, and the `check.mjs` of sound-asset-pipeline, voice-pipeline and subtitles-and-captions, whose inventories count text rows and files.

## Coverage

Reception is full in both cities. These are the clinics in the game today, with the object that carries the sound. The positions come from building each room from the code and map data in Node. Nobody has seen them in the running game.

|Clinic | Tenant | Object and height above the floor | Point (m east, m south) | Absolute height (m)|
|---|---|---|---|---|
|Icon Dental Clinic | 2100330006 | Reception monitor, 1.32 m | 244.215, −685.052 | 9.55|
|Akkila Dental Clinic | 39606020 | Reception monitor, 1.16 m | 358.702, −266.081 | 9.55|
|Waterloo Park Dental | 13336950045 | Reception monitor, 1.22 m | 357.639, 852.914 | 0.62|
|Universal Ave Dental | Upper floor of Linden Square, 2100203001 | Till at reception, 1.18 m | 639.188, −287.121 | 13.48|
|Campus Dentist | Lower level of the Student Life Centre, 43250627 | Desk monitor, 1.27 m | −240.125, −184.921 | 0.86|

Pass the absolute height to `receiver`, because `Point` is a place in the whole city. The first three are in the trade list of `campus.ts`. The last two are rooms inside larger buildings and are missing from it, so this item adds them. The wishlist counts 45 dental offices in the two cities. Each later one gets its receiver from its tenancy record at the reception counter, and a clinic without a mapped counter uses the centre of its waiting zone, 1.2 m up, marked inferred.

Minivans, kitchens, phones and other cars join wherever the rules above choose the station, in both cities. Other shops never do by default.

In the 552 hours of edition D in 2026 the script counts 3,883 holiday songs, or 7.0 an hour, and the least played holiday song airs 93 times. In the 72 hours of E it counts 680, or 9.4 an hour. In both, and in the week from 12 January 2027, no song appears in two hours in a row, and each day has 24 different tips.

## Art direction

This item draws nothing. It adds 0 triangles, 0 draw calls and 0 MB of texture memory. The sound comes from monitors and a till that are already modelled.

Its budget is storage and memory. Songs total 13,288.0 s, which at 160 kbit/s is 13,288 × 20,000 = 265,760,000 bytes. Speech is 4,440 × 12,000 = 53,280,000 bytes and the beds are 240 × 20,000 = 4,800,000 bytes, for 323,840,000 bytes on the server. A listener downloads only what is playing, at 20,000 bytes a second or less. Decoded audio is one station stream of 3,072,000 bytes in the radio's pool, however many clinics and vans are in earshot.

## Milestones

```json
[
 {"title":"Put Easy Porch on the air with eighteen songs","goal":"Deliver the first edition with its songs, Colette's song links, sweepers, identifiers, spots and bed, add the shared radio fields and add-on catalogue it needs, and hear it on a QA page at the reception desk of Icon Dental Clinic."},
 {"title":"Fill the year with forty songs and two hosts","goal":"Complete the regular edition, add Marcus and the part-of-day lines, and choose every clip from the clock."},
 {"title":"Add the hourly tip and the seasons","goal":"Record the 24 regular tips in two halves and the four sets of season lines, and place them with exactly two songs between the halves."},
 {"title":"Change to holiday music in December","goal":"Deliver the 24 holiday songs with their links, tips and lines, and switch editions at the right hours through skips and reloads."},
 {"title":"Play in every dentist's office and most minivans","goal":"Place the receivers in all five clinics, supply the minivan default and its share, and prove that residents choose the station for the stated reasons."},
 {"title":"Prove a whole year, both languages and the limits","goal":"Audit every hour of 2028, complete captions, rights and credits, and hold the download, start-up and memory budgets."}
]
```

## Acceptance checks

None of these checks has been run. The radio has no code yet, and this spec was written on a computer that cannot run the game. The song order, clip choice and clinic positions come from Node scripts that follow these rules and read the current map.

### Shared setup

Use the shared setup of radio-broadcast-system: Chrome with Metal at 960 × 540, pixel ratio 1, a local page with `?qa`, its random seed, a null conditions report, sound turned on and output muted. Skips only go forward, and an event can stop a long one early. So for each new date load a new page with `Date.now` one minute before the first instant a check names, then call `radioQA.clock(instant)` and confirm that it arrived. `Date.now` alone does not start the clock, which a `?qa` page holds. Call `walk.freeze(true)` before `walk.go` and `walk.freeze(false)` after it. Use the station's real contribution in place of the radio's fixtures. Unless a check says otherwise the position tolerance is 0.25 s and the gain tolerance 0.005.

Milestone 1 adds `walk.adultQA` on a local `?qa` page only. Its functions are `approve(on)`, `edition(instant)`, `clinic(id)`, `lose(id)`, `withdraw(id)`, `restore()` and `year(edition)`, and milestone 5 adds `van(draws)` and `minivan(vehicle)`. `lose` makes a clip, a song or a whole edition fail as if its row were absent. `withdraw` acts on unreviewed files, which sound-asset-pipeline does not know. `clinic` goes to the right floor, sets the pose below and fails if the point is blocked. For Linden Square it takes the lift to stop 2, as the radio's `go('nuri')` does.

`approve(true)` lets this page play recordings that nobody has reviewed. They cannot be in `public` or in a catalogue, so keep them in `tools/things/radio-station-adult-contemporary/rehearsal/`. `tools/server.mjs` serves only the built folder, so the local view build copies them into its own output. A release build never does. The page reads them from a plain index through the lease-like provider that radio-broadcast-system builds for `?qa`. A check that uses `approve` passes on what is heard and measured, and the report lists every recording that still lacks a review or a dated listening decision. If nobody can listen, say so and leave the recordings there.

Poses are metres east, metres south, yaw and pitch in radians, in the radio spec's form. Every standing point is on open floor connected to the clinic's door in the room data.

- **I**, at the reception of Icon Dental: (242.898, −684.333, −1.071, 0.18). The monitor is √(1.5² + 0.281²) = 1.53 m from the ear, which is 1.60 m above the feet. The wide camera is at (242.089, 10.53, −680.55), looking at (243.949, 9.4, −684.868), with a 76° field.
- **I-in**, just inside that door: (240.340, −684.174, −1.348, 0.07), 3.98 m from the monitor.
- **I-out**, on the pavement 3 m outside: (237.008, −682.355, −1.213, 0.0), 7.70 m from the monitor.
- **A**, Akkila Dental: (359.130, −264.742, 0.309, 0.30), 1.47 m from its monitor.
- **P**, Waterloo Park Dental: (356.518, 853.831, −0.885, 0.26), 1.50 m.
- **U**, Universal Ave Dental: (640.004, −286.063, 0.657, 0.31), 1.40 m, on the upper floor at 12.30 m.
- **D**, Campus Dentist: (−242.232, −185.552, −1.862, 0.15), 2.22 m, on the lower level at −0.41 m.
- **S** and **L** are the poses of those names in the radio spec, beside the parked SUV and on Lester Street.

The main test hour is 10:00 on Tuesday 12 January 2027, H = 499,935. With edition R it uses group 499,935 mod 2 = 1:

|Item | Start to end in the hour (s)|
|---|---|
|Identifier, news | 0–10, 10–130|
|`r08`, `r09`, link 1 (`r09`) | 130.0–338.9, 343.9–550.8, 550.8–565.8|
|`r18`, first break | 565.8–757.3, 762.3–882.3|
|`r02`, link 2 (tip `s03`, first half) | 882.3–1,103.9, 1,103.9–1,118.9|
|`r01`, `r03`, link 3 (second half) | 1,118.9–1,334.7, 1,339.7–1,538.6, 1,538.6–1,553.6|
|`r11`, `r29`, link 4 (`r29`), second break | 1,553.6–1,785.4, 1,790.4–2,000.9, 2,000.9–2,015.9, 2,015.9–2,135.9|
|`r25`, `r22`, link 5 (`work-04`) | 2,135.9–2,363.7, 2,368.7–2,554.3, 2,554.3–2,569.3|
|`r31`, `r33`, link 6 (`r33`), third break | 2,569.3–2,783.8, 2,788.8–3,006.9, 3,006.9–3,021.9, 3,021.9–3,141.9|
|`r32`, `r40`, link 7 (`winter-03`), bed | 3,141.9–3,347.1, 3,352.1–3,564.2, 3,564.2–3,579.2, 3,579.2–3,600|

A 5 s sweeper fills the gap after each odd-numbered song. If the radio's code orders the songs differently, take the expected order from its `log()`, and check the rules in place of these times.

### Checks

1. Milestone 1, player view at I. Call `approve(true)` and set 10:20:00 on 12 January 2027, which is 15:20:00Z. The position is 1,200 s. In edition F the second link ends at 1,133.827 s and `r07` starts there. Expect Paper Boats at 1,200 − 1,133.827 = 66.17 s, at gain 0.50 × 0.6 = 0.30, from the reception monitor. The image shows that monitor and no new object. At 1,338.8 s expect the song to end with no click and no silence longer than its own last 2.5 s.
2. Milestone 1, wide view from I's wide camera, then I-in and I-out at the same minute. Expect 0.30 × 2 / 3.98 = 0.151 at I-in. At I-out with the door shut, expect `walk.audioQA.geometry` to give strength 0.5 and the gain to be 0.30 × 2 / 7.70 × 0.5 = 0.039, with the radio's 4,000 Hz blend. In data, expect 18 songs, one group of 3,768.9 s, and at most 87 bad hours in 2028. The script counts 5.
3. Milestone 1, edge case at I. Call `withdraw('r07')` while it plays. Expect the bed at once and no withdrawn file afterwards. `r07` is the fifth song, so no link would name it. In a second run from 10:16:00, withdraw `r06`, the fourth song (911.3 s to 1,118.8 s), while it plays, and expect the bed in place of the link that would name it, because part-of-day lines do not exist yet. Turn `approve` off. Expect 96.7 to leave the dial and the clinic to use the radio's fallback. Turn it on, then call `walk.things.stop()` and `walk.things.restart()`, which restart every feature. Expect one contribution and one receiver.
4. Milestone 2, player view at S, in the SUV on 96.7, at 10:20:00 on 12 January 2027. Expect `r01` at 1,200 − 1,118.911 = 81.09 s. Stay until the link at 2,000.9 s. Expect Colette to name Unfinished Letter and Grant Ellery Moss. Then set 16:59:50. In the next hour expect Marcus to speak the first link, at 538.9 s, and to name Paper Boats.
5. Milestone 2, wide view at L. Place a `shop` receiver on 96.7 at `clear(8)` and call `car(4, 1, 'adult-967')`. Expect gains 0.125 and 0.45, a frame difference of 0 and one stream. In a Node test give `choose` the full planned list of clips, because tips are not recorded until milestone 3, and build all 168 hours from 05:00Z on 12 January 2027. Expect all 40 songs, no song in two hours in a row, and 24 different tips on each local date.
6. Milestone 2, edge case, in a Node test with the same full list. For 1 November 2026, when the clocks go back, expect both hours that begin at 01:00 to use tip `s02` and line `night-03`. For 14 March 2027, when they go forward, expect hour 2 to be absent and no error. Give `choose` an hour with 13 songs and expect six links that include both halves of the tip. Give the spot rule 0, 7 and 12 ads and expect 12, 5 and 0 fillers.
7. Milestone 3, player view at I at 10:18:20 on 12 January 2027. The position is 1,100 s. Expect Ruth at 1,103.9 s asking about parsley, then `r01`, a sweeper and `r03`, then Ruth again at 1,538.6 s with the answer. That is 1,538.6 − 1,118.9 = 419.7 s between the halves. Expect one caption for each spoken line, which matches the recording word for word.
8. Milestone 3, wide view from I's wide camera, from 10:42:30 to 10:59:59. Expect `work-04` at 2,554.3 s and `winter-03` at 3,564.2 s. Then read the radio's `log` for 10:00 on 15 April, 15 July and 15 October 2027, and expect link 7 to come from the spring, summer and autumn sets.
9. Milestone 3, edge case at I. Before 10:00 call `lose` for the second half of `s03`. Expect neither half in that hour's log, and `work-01` and `work-06` instead. Call `restore()`. In a new page at 10:20:00, after the first half has aired, call `radioQA.fail` for the second half. Expect `work-01` in its place and one report. Read all 48 tip scripts and expect two sources for each tip, 24 to 36 words in each half, and no time, date, price, brand or health claim.
10. Milestone 4, player view at I at 12:20:00 on 19 December 2026, which is 17:20:00Z. Expect What the Garden Knew (`r27`) at 1,200 − 1,112.606 = 87.39 s. Expect five holiday songs in that hour, `h12`, `h14`, `h16`, `h20` and `h21`, and tip `s11`. In a second run from 12:15:00, when the position is 900 s, expect Toboggan Hill to start at 911.8 s.
11. Milestone 4, wide view at S. Load at 04:59:00Z on 1 December 2026, one minute before local midnight. Expect the closing bed at 3,580.0 s, then the December identifier at 00:00:00 and Unfinished Letter at 00:02:10. The first holiday song is Snow on the Spur Line, at 1,788.4 s. In a new page load at 04:59:00Z on 27 December. Expect holiday songs in the hour that is ending and `r01` at 00:02:10, with no holiday song in the rest of that day's log.
12. Milestone 4, edge case at S, in the SUV on 96.7, because the clinic is closed at midnight. Load at 04:54:00Z on 24 December 2026 and set 04:55:00Z. Expect edition D and Good Morning, Stranger (`r14`) at 3,300 − 3,128.6 = 171.4 s. Set 05:02:30Z. Expect edition E at once, one change of position, and All the Coats on the Bed (`h08`) at 150 − 130 = 20 s. In a new page loaded at 05:01:30Z, set 05:02:30Z and expect the same song and position. Build the 552 hours of D and the 72 hours of E in 2026. Expect 3 to 11 and 8 to 11 holiday songs an hour, and totals of 3,883 and 680. Call `lose('december-1')` and expect R on a day in D, with one report.
13. Milestone 5, player view at I, A, P, U and D in turn, at 10:20:00 on 12 January 2027. Expect 96.7 at each, at the listed object, at gain 0.30 at the first four and 0.30 × 2 / 2.22 = 0.270 at D. All five must give the same song and frame at the same instant. Expect no offer to tune the radio.
14. Milestone 5, wide view at I-out, then at the radio spec's B-out outside City Style, a nearby unit. Expect 96.7 in one shop and that shop's own station in the other, and neither changing as the player walks between them. Use `radioQA.hours` to close the clinic and expect silence within one update. Reopen it and expect the song in progress.
15. Milestone 5, edge case at S. Call `van(10000)` with evenly spaced draws (i + 0.5) / 10,000 and a driver whose own station is 91.5. Expect 6,000 trips on 96.7 and 4,000 on 91.5. With the `stubborn` trait expect 0 and 10,000. There is no minivan to enter, so call `minivan` to give the untouched parked SUV that segment, get in and expect 96.7. Tune it to 99.5, leave, return and expect 99.5. In data expect scores of 10 and 8 for Ivo at 10:00 and 20:00, and 6 for Nora at 10:00.
16. Milestone 6, player view at I, in French. Play the test hour from 10:09:00 to 10:26:00. Expect nine captions, once each, in French with the English original: three links, two sweepers and the four spots of the first break. Expect nothing for sung words. In data expect 302 rows with English and French, each English row equal to its recording's transcript.
17. Milestone 6, wide view from I's wide camera, with the audit report beside it. Run `year` for R, D and E. Expect at most 87 bad hours each, against 22, 57 and 5 in the script, and no song below 0.30 of its group's hours. Expect all 64 songs and 302 clips to have a rights record, exact length, loudness and peak inside the limits, and a credit. Compare all melodies and expect no run of seven equal steps.
18. Milestone 6, edge case. In separate runs remove one song's file, one song's page of rows, and one French text, by setting it to `null` with status `untranslated`. For the first two expect the bed for exactly that song's length and a single report. For the third expect the English caption once, with fallback `translation` in the caption data. In data expect none of the items without code in `requires`, and expect the game to start without them.
19. Milestone 6, performance check at S, in the SUV on 96.7 for 120 s after a 10 s warm-up. Expect 3,072,000 decoded bytes for the station, at most 3,000,000 bytes downloaded in the 120 s, which allows 2,400,000 for playing and the rest for the next chunks and pages, and at most 0.05 ms a frame for this item. Building one hour must stay inside the radio's 5 ms with `choose` included. Compare builds with and without this item. The start-up code may grow by at most 300,000 bytes. After the radio has been off for 5 s expect no lease. The 302 text rows alone are estimated at 160,000 to 170,000 bytes in two languages. The time, download and start-up limits are chosen, and nothing has been measured yet, so first record the values from the build before this milestone.

## Out of scope

- The dial, the hourly log, receivers, tuning, reception and captions on screen, which belong to radio-broadcast-system.
- The shared song library and similarity tool, which belong to original-music-pipeline.
- Advertisements, which belong to radio-ads, and news, which belongs to radio-news-and-traffic-reports.
- Familiar carols, mall music and market sounds in December, which belong to festival-and-holiday-sounds. Lights, trees and parties belong to event-winter-holidays.
- Minivan models and their share of traffic, which belong to minivans, vehicle-catalogue and traffic-population-mix.
- Clinic rooms, patients and treatment, which belong to clinic-and-dental-office-interiors and clinics-pharmacies-and-health-cards.
- Live requests, call-ins and contests, which this station lacks.
- A studio for the hosts, which belongs to radio-and-recording-studios.
