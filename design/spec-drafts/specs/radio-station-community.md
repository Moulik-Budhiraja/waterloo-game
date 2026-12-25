# Original community station

## Summary

Front Steps is the volunteer station at 98.5 on the game's dial. By day it plays original adult standards: crooners, small dance orchestras and slow waltzes that nobody has heard before. At weekends, and on two weekday evenings, it hands the microphone to ten communities, among them German, Portuguese, Serbian, Romanian and Polish. Hosts are volunteers with other lives, creaking chairs and a favourite record. Between songs they read local notices, and a notice about an event is true, because the game's own calendar lists it and the player can go and see it. This item supplies the weekly schedule, the plan for each hour, the recordings and the notices. The broadcast system still owns the clock, the breaks and the radios.

## References

All pages were read on 24 December 2026 unless a line says otherwise. Nobody timed game footage, so every timing about feel is chosen.

### The real station

- [CKWR, multicultural shows](https://ckwr.com/shows), with news items of 17 and 18 December 2026 on the page. Saturday has German 06:00–08:30, Portuguese 14:00–17:00, Italian 17:00–19:00 and Spanish 19:00–20:00. Sunday has Croatian 14:00–16:00, Kiswahili 16:00–17:00, Punjabi 17:00–18:30, Polish 18:30–20:00, Romanian 20:00–21:00 and Mandarin 21:00–22:00. The Croatian programme has run since 1973 and the Polish one since 1988. Take the weekend pattern and the mix of music and club news. Take no title, host, joke or sponsor.
- [CKWR, about the station](https://ckwr.com/?p=1). It was licensed in 1973 as Canada's first licensed community station, is not for profit, and moved to classic rock on weekdays in September 2025. The wishlist asks for adult standards, and 107.5 already has rock, so the game keeps the older sound.
- [CKWR-FM, Wikipedia](https://en.wikipedia.org/wiki/CKWR-FM), edited 25 November 2026. It confirms 98.5 MHz, evening and weekend multicultural programmes, community notices and Kitchener Rangers games.
- [CKWR, submit your event](https://ckwr.com/communityconnections). It takes only charitable or not-for-profit events, at least two weeks ahead, with 180 characters of detail. Business goes to the sales desk. Take that line.
- A web search found no Serbian programme on 98.5. That hour comes from the wishlist and the census.

### Languages at home

- [Statistics Canada, 2021 census profile for Kitchener](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv) and [Waterloo](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530016.1..1?format=csv), released 17 August 2022. These are single answers to the language spoken most often at home, read by script.

|Language|Kitchener|Waterloo|Both|
|---|---|---|---|
|Serbian|2,655|490|3,145|
|Portuguese|1,830|390|2,220|
|Romanian|1,700|355|2,055|
|Tigrinya|1,980|65|2,045|
|Vietnamese|1,635|360|1,995|
|Polish|1,215|370|1,585|
|German|420|215|635|
|Croatian|545|90|635|
|Italian|110|35|145|
|Swahili|70|15|85|

German, Croatian, Italian and Swahili are small but have real programmes today. Tigrinya and Vietnamese have none, and are included for their many speakers.

### Craft

- [CFRU, public service announcement policy](https://www.cfru.ca/wp-content/uploads/2018/04/CFRU-PSA-Policy-2014.pdf), October 2014, a campus and community station in Guelph. A good notice lasts 30 to 45 s. One for a single day may air for up to four weeks. It bars calls to worship, party politics and health claims. Take those bars.
- [Piper voices](https://huggingface.co/rhasspy/piper-voices), model cards. The medium German, Polish, Romanian, Portuguese (Portugal) and Italian voices named `thorsten`, `gosia`, `mihai`, `tugão` and `paola` use CC0 recordings. The Vietnamese `vais1000` is CC BY 4.0. The Swahili card gives no clear licence. There is no Croatian or Tigrinya voice.
- [The data behind Piper's only Serbian voice](https://github.com/marytts/serbski-institut-dsb-data). It is Lower Sorbian, a different language, and its licence forbids commercial use. Never use it.

### Games and project sources

- [Radio Stations in GTA V, GTA Wiki](https://gta.wiki/w/Radio_Stations_in_GTA_V), read on 23 December 2026. Take only the idea that each station has its own character.
- [The broadcast spec](radio-broadcast-system.md) fixes station `community-985`, the working name Front Steps, the community hour and the audit. It has no code yet. [The voice spec](voice-pipeline.md) has code, and `src/things/voice-pipeline/consumers.ts` already lists `radio-station-community` on route `radio`. `original-music-pipeline` has only a wishlist entry.
- `src/things/events-calendar` has code and a dated catalogue for 2026 and later years. All 24 series used below were found in it. The calendar draws nothing, and no code in `src` shows any of those events yet.
- The game has no community station, host, song or notice today.

## Player experience

It is a quarter past twelve on a Saturday in December. You start the car, turn the dial and land in the middle of a slow song with a clarinet in it. When it ends, a man called Russ tells you who that was, and that his mother left a porch light on until the last child was home. Then his chair creaks. He blames the chair.

He reads a notice: the lights are on again tonight in Waterloo Park. You drive to the park after dark and they are. Until `event-wonders-of-winter` builds those lights, he reads something else.

At two o'clock the voice changes. Nelson and Lurdes say good afternoon in Portuguese, there is an accordion, and the caption gives their words and then the English. On Tuesday evening the Serbian hour you caught on Sunday is on again, for whoever was working.

Late at night Colette plays waltzes for people on shift. After midnight nobody is at the station. A student called Nev recorded the links in advance, and says so.

A good version sounds like unpaid people who love this. They are warm, slightly slow and exact about song names. The records sound forgotten, never like jokes about old music. A bad version mocks the elderly, gives a language hour an actor's accent, or invites you to a market that is not there.

## Behaviour and numbers

All figures here are chosen unless a source is named.

### What the hour allows

The broadcast spec gives a community hour 3,600 s: identifier 10, news 120, two breaks of 60 for advertisements, eight host links of 30, eight sweepers of 5, and 3,070 of programme. Programme here means songs and features. A sweeper follows each odd item and a host link follows each even one.

Songs last 150 to 270 s, inside the broadcast limits of 129 and 506. A feature lasts 150 to 240 s, because a speech block may not pass 240. At an average of 205 s an hour holds 14 or 15 items and 7 links.

### The week

Rows are whole hours in Toronto local time.

|Programme|ID|Hours|Hours a week|Host|
|---|---|---|---|---|
|Porch Light|`porch`|every day 00–06|42|Nev, recorded|
|Kettle On|`kettle`|Mon–Fri 06–10|20|Dot|
|Good Company|`company`|Mon–Fri 10–12, Sat 08–14, Sun 06–14|24|Russ|
|The Noticeboard|`noticeboard`|Mon–Fri 12–13|5|Imelda|
|Tea Dance|`teadance`|Mon–Fri 13–18, Sat 17–20|28|Walter|
|Hall Night|`hall`|Mon, Wed, Fri 18–20|6|Stan|
|Last Waltz|`waltz`|Mon–Sat 20–24, Sun 21–24|27|Colette|
|German|`de`|Sat 06–08|2|Hannelore|
|Portuguese|`pt`|Sat 14–16|2|Nelson and Lurdes|
|Italian|`it`|Sat 16–17|1|Enzo|
|Croatian|`hr`|Sun 14–15|1|Mirjana|
|Tigrinya|`ti`|Sun 15–16|1|Selam|
|Swahili|`sw`|Sun 16–17|1|Baraka|
|Serbian|`sr`|Sun 17–18|1|Dragan|
|Polish|`pl`|Sun 18–19|1|Bożena|
|Vietnamese|`vi`|Sun 19–20|1|Thu|
|Romanian|`ro`|Sun 20–21|1|Viorica|
|Repeats||Tue 18 Serbian, Tue 19 Romanian, Thu 18 Portuguese (first hour), Thu 19 Tigrinya|4|as above|

The total is 168 hours. German, Portuguese, Croatian, Polish and Romanian stay close to their real times, rounded to whole hours. The four repeats go to the four largest languages in the table.

Punjabi, Spanish and Mandarin have real programmes on 98.5. In the game they have stations of their own at 95.5, 101.1 and 97.5, so they get no hour here.

### Shelves of music

|Shelf|Tracks|Used by|
|---|---|---|
|Standards, `s-01` to `s-90`|90, of which `s-01` to `s-60` are sung in English and 30 are for orchestra|every English programme except Hall Night|
|Hall, `h-01` to `h-36`|36 instrumentals: polka, waltz, tango, kolo, fiddle and accordion|Hall Night, and seven language programmes|
|German, Portuguese|24 each, all sung|their own hours|
|Italian, Croatian, Serbian, Polish, Romanian|12 each, all sung|their own hours|
|Swahili, Tigrinya, Vietnamese|18 each, 12 sung and 6 instrumental|their own hours|

That is 288 tracks. Hall tunes do not suit the last three, so those have more of their own.

Deal a shelf, longest first and then by ID, into pools, always onto the pool with the smallest total. A pool must hold at least 3,070 + 300 = 3,370 s. Standards use as many pools as that allows, up to five. Hall uses two. Portuguese and German have one pool for each of their two hours. The other languages have one.

With 90 songs averaging 210 s, the standards hold 18,900 s, or 3,780 s in each of five pools. A song then cannot return for five hours. Five also avoids a trap: two, three or four pools repeat every 24 hours, so the same songs would return at the same time each day.

### The plan for one hour

The plan is a pure function of the hour, the library revision, the ready programmes and that hour's notices. The broadcast system knows one list of songs for each station and no weekday, so it cannot make it alone.

**When an hour is fixed.** The station stream loads the next 4 s early, so it asks for an hour before it starts. Readiness, revision and the six notices are fixed at the first request in the last 10 s before the hour, or at the first `update` or request after that. The 10 s is chosen to cover two chunks. Any other request for a future hour is provisional.

Let H be the broadcast system's hour index, from its own instant, which can differ from the game clock by a shared offset. Let n be the programme's own hour count: whole weeks since Monday 5 January 2026, times its hours per week, plus the position of this hour in its week. The week starts on Monday. Porch Light uses n = H instead, because one of its hours happens twice in November. A repeat takes n from the most recent original hour before it, so it has the same songs, feature and links.

1. Choose the pool. Standards use pool H mod K, where K is the number of pools. Hall Night and the hall songs in a language hour use pool n mod 2. German and Portuguese use the pool for their first or second hour.
2. Take the features. A language hour has one, number n mod 6, or n mod 12 for German and Portuguese. The Noticeboard has three, numbers (3n + j) mod 20 for j of 0, 1 and 2. All are counted from 0, so add 1 for the ID.
3. Sort a list by the 32-bit FNV-1a hash of `track|programme|n|a|waterloo-radio-1|community-985|revision`, then by ID. The value a is the attempt and starts at 0. The track ID must come first. With it last, songs 1, 2 and 3 play in a row.
4. In the seven programmes that use the hall shelf, first take nine songs from the programme's own pool in sorted order. Fill the remaining time from the hall pool. Other programmes fill all of it from their pool.
5. Fill by walking the sorted list and taking each track that fits. Then apply single swaps of a taken filler for one passed over, always the swap that leaves the least time. Keep the first on a tie and stop after 20 swaps.
6. If more than 20 s is left, repeat from step 3 with the next a, up to 31. Keep the best attempt.
7. Sort the chosen songs by the same hash. If two neighbours share an artist, exchange the second with the next song by another artist, or leave it if there is none. A language hour must open with one of its own songs, so exchange the first item if it is a hall tune.
8. Put the feature in as item 6. On The Noticeboard put the three in as items 4, 8 and 12. A host link follows each.

A throwaway script, not the game, ran these rules for all 8,784 hours of 2028 with 20 invented libraries of random lengths within the limits. No hour left more than 20 s unused, against the broadcast audit's 45 s. Hours held 13 to 17 items. No standard returned within five hours. In three such libraries, fewer than one pair of neighbours in 100 shared an artist.

The first library, `s-01` to `s-36`, run the same way, always gave two pools and the same 20 s limit. A song can then return in two hours. If the standards cannot fill two pools, the station stays off the dial.

### Host links

Every link is one finished recording of exactly 30.000 s, or 1,440,000 frames. It has 60 to 75 words, or 50 to 85 in other languages, and room tone fills the rest.

An hour with i items has m = min(8, floor(i / 2)) links. Fill them in this order of priority.

|Link|Content|
|---|---|
|First|`open`: the greeting, programme and host|
|Last, if the grid gives the next hour to a different programme|`hand`: goodbye|
|Second and fifth|a notice|
|Any other, if the item just played has an `about` clip by this host|`about`: names the song and says one thing about it|
|Any other|`chat`|

A goodbye says to stay for whoever is next, and gives no name. The same clip comes before several programmes, and Good Company may be filling the next hour.

|Set|Clips|
|---|---|
|Chats|42 each for Dot, Russ, Walter and Colette; 32 for Nev; 21 each for Imelda and Stan: 242|
|About|`s-01` to `s-15` by Dot, 16–30 by Russ, 31–45 by Walter, 46–60 by Colette: 60|
|Openings and goodbyes|7 programmes × 4, and 7 × 3: 28 + 21 = 49|
|Cover set, by Russ|16 chats, 2 openings, 2 goodbyes: 20|
|Each of 8 one-hour languages|2 openings, 11 chats, 6 about (songs 1 to 6), 4 notices, 2 goodbyes: 25, so 200|
|German and Portuguese|2, 21, 12 (songs 1 to 12), 4 and 2: 41 each, so 82|
|English notices|72 dated and 25 undated: 97|

The total is 750 links, or 750 × 30 = 22,500 s.

The j-th chat of an hour, from 0, is number (5n + j) mod C, where C is the size of that host's chat set. An hour uses at most five chats once notices exist. No C above has a factor of 5, so every chat gets its turn. Openings use n mod 4, goodbyes n mod 3, and both use n mod 2 in the language and cover sets. There are two exceptions. German and Portuguese goodbyes use the week number of n, mod 2, because n is always odd in their second hour. Porch Light, and Good Company in a held hour, count n in raw hours, which would repeat links at the same time each day or week. Their openings and chats use n + d, and their goodbyes d, where d is local days since 5 January 2026. Notices in a language hour are numbers 2n mod 4 and (2n + 1) mod 4 of that programme's own.

There are 20 Noticeboard features, 12 each for German and Portuguese and 6 for each of the other eight, 92 in all. There are seven English identifiers, chosen by H mod 7, and one for each language programme. Sweeper j of an English hour is number (8H + j) mod 24. Each language has four, taken by j mod 4. One instrumental bed of 240 s loops cleanly.

### Volunteers

|Host|Age, other life|Manner|
|---|---|---|
|Dot Fennimore|71, drove a school bus|brisk, waves at people she cannot see|
|Russ Tolliver|63, fixes furnaces|dry, defends the chair|
|Imelda Crane|58, library clerk|tidy, reads every notice as if it were hers|
|Walter Pym|79, retired band teacher|hears the second trumpet, says so|
|Stan Ferris|66, plays button accordion|loud, happy, counts people in|
|Colette Marsh|68, was a night nurse|low, unhurried, speaks to people on shift|
|Nev Archer|22, student|admits nobody is in the building|
|Language hosts|25 to 80|natives or lifelong speakers, each with a trade and a street life|

All names are working names and need a name search before release. No host may share a full name with a real one on 98.5. Hosts have the voices of service speakers named `service:front-steps-` and the host's ID. No resident's voice is used until an item gives a host a home.

**Covering a shift.** Volunteers miss days. Kettle On, Tea Dance and Last Waltz are covered for a whole local date when the FNV hash of `date|programme|cover|waterloo-radio-1|community-985`, modulo 12, is 0. Russ then uses the cover set for everything but notices, and `about` clips are skipped. Those programmes have 939 dates in 2028, and the rule covers 86. The first after 19 December 2026 is Tea Dance on Monday 21 December.

**Small slips.** One chat in ten keeps a real slip from the session: a rustle, a laugh, a corrected name. It must never hide a word or be added afterwards.

### Local notices

When no bulletin was published in time, the 120 s news slot carries four notices of 30 s. Two host links also carry one each. In a language hour those two are its own, and the four stay in English.

**Dated notices.** Each of 24 calendar series below has three recordings: `soon`, `tomorrow` and `today`. `soon` names no weekday or date, because sessions move. Before Christmas 2026 the market opens on Wednesday 23 December, not Saturday.

|Lead|Series and site in `events-calendar`|
|---|---|
|7 days|`activity-kitchener-market` at `market`; `event-art-markets`, `event-public-square-skating` at `square`; `event-summer-concerts-and-movies` at `hilltop`; `uptown-night-market` at `library-lot`; `event-christkindl-market`, `event-council-meeting` at `city-hall`; `event-victoria-park-summer-series` at `victoria`; `event-wonders-of-winter` at `waterloo-park`; `event-observatory-open-house` at `observatory`; `event-perimeter-public-lecture` at `perimeter`|
|14 days|`event-canada-day` at `hilltop`; `event-winterloo`, `event-new-years-eve` at `square`; `event-open-streets` at `willis`; `event-lumen` at `uptown`; `event-neighbours-day` at `neighbourhoods`; `new-years-levee` at `city-hall`; `event-kw-multicultural-festival` at `victoria`; `event-oktoberfest-parade` at `weber-bridgeport`; `event-kw-santa-claus-parade` at `weber-erb`; `event-remembrance-day` at `waterloo-cenotaph`; `event-earth-day-cleanup` at `waterloo-park`; `service-centre-open-house` at `service-centre`|

A series counts only while an item has called `stage` for it, which says that the player can see the event at that site. No such item exists today, so no dated notice can reach players yet.

When the hour is fixed, make one `list` call from the start of H to 16 days later. For each staged series, find the first session at that site that opens after the start. Count local dates to it. 0 days means `today`, 1 means `tomorrow`, and 2 up to the lead means `soon`. Further away there is no notice. Sort the results by ID and call their number c. With all 24 staged, a script found c between 1 and 9 in every hour of 2028.

**Undated notices.** `any-01` to `any-25` are true on any day: a mitten on a fence post, how to ask a neighbour for a ladder, thanks to whoever shovelled the bus stop. None sends the player to anything the game may not have.

The order in an hour is fixed. The first and third news places and the second link take dated notices. The second and fourth news places and the fifth link take undated ones.

- Dated notice j, from 0, is number (H + j) mod c when c is 3 or less, and (3H + j) mod c when it is more. With three draws an hour, both rules reach every notice.
- Undated notice j is number (6H + j) mod 25, plus 1. The three regular places use j of 0, 1 and 2. Dated places left empty use 3, 4 and 5 in order. In regular places a notice cannot return for four hours.

The six are fixed with the hour. An event cancelled during it may still be read, and is gone from the next.

A notice says what, where, and today, tomorrow or soon, in the calendar's own public name. It never gives a clock time, price, phone number or web address, because those can change. It never calls people to worship, backs a party or makes a health claim. A business belongs to `radio-ads`.

### First scripts

A performer may change a word if the count stays in range.

**`company-open-1`, 74 words.** "Good to have you. This is Good Company, on Front Steps, ninety-eight five. I'm Russ. I volunteer here, because my wife prefers it. We have a good stack of records today, and some of them are even in the right sleeves. If you're driving, both hands on the wheel. If you're in the kitchen, turn it up a little. And if you're on your own today, well, you're not now. Pull up a chair."

No opening names an hour or a weekday, because its number may fall on any of them.

**`company-chat-29`, 75 words.** "You may have heard a creak just now. That is the chair, not me. We had a meeting about the chair. Forty minutes. Somebody proposed oil, somebody proposed a new chair, and then there was a motion to have a sandwich, which carried. So the chair stays. I have come to like it. It creaks a little ahead of the beat, mind you, but so did my brother, and he played weddings for thirty years."

**`company-about-22`, 72 words.** "That was Marion Pell, with a song called The Porch Light's Still On. I like that one. Listen to the clarinet near the end. He comes in a hair early, and you can hear him decide not to be sorry about it. My mother left a light on for all four of us until the last one was home. Usually me. All right. Here is something a little quicker for your feet."

**`event-wonders-of-winter.today`, 73 words.** "A notice from the board. Wonders of Winter is on again tonight, in Waterloo Park. That's the lights along the paths, all the way through. Just turn up, because there's no trick to it. You walk, you look, you say 'would you look at that.' Dress for it, because you will stop more than you think. If somebody on your street doesn't get out much, knock on the door and take them along."

### The ten community hours

Each is written fresh, not translated, by a fluent writer and spoken by a native or lifelong speaker, who also approves the title.

|ID|Working title|What it is like|
|---|---|---|
|`de`|Fensterplatz|light orchestra, a bad joke told well, news from an invented singing club|
|`pt`|Ao Sábado|two voices, accordion and guitar, football teasing, a cake dispute that never ends|
|`it`|Cortile|courtyard songs, a short poem, tomatoes|
|`hr`|Nedjeljom popodne|tamburitza, letters from islands and towns, who is visiting whom|
|`ti`|Bun|krar and drum, slow coffee talk, advice for a first winter|
|`sw`|Barazani|guitar bands, greetings read out by the dozen, a proverb argued over|
|`sr`|Komšiluk|brass and kolo, stories about neighbours, how to do things here|
|`pl`|Przy stole|songs at the table, recipes with one step missing, a history corner about daily life|
|`vi`|Tối Chủ Nhật|ballads, cooking for one, parents and children in two languages|
|`ro`|Seara de duminică|violin, old city songs, a story in the evening|

Serbian and Croatian have separate hosts and writers. Never merge or relabel them. No hour discusses war, parties, elections or whose dish it was first. Portuguese is European Portuguese, which is chosen. Use language tags `de`, `pt`, `it`, `hr`, `ti`, `sw`, `sr-Latn`, `pl`, `vi` and `ro`.

### Which recordings can be used

|Language|Speech at first|Until then|
|---|---|---|
|English|a performer, or a voice model with redistribution rights, if a listener accepts it|the station is off the dial|
|German, Portuguese, Italian, Polish, Romanian, Vietnamese|a performer, or the Piper voice above if a fluent listener accepts it|the hour is held|
|Serbian, Croatian, Tigrinya, Swahili|a performer with a signed release|the hour is held|

Songs with words need a singer, or a singing method that the music pipeline has cleared.

**When an hour is ready.** A language hour is `ready` when all these have passed review: its whole music shelf, half its features, one opening, one goodbye, five chats, two notices, its identifier and one sweeper. A shelf's own pool must also hold 3,370 s in Swahili, Tigrinya and Vietnamese. Choose only from approved clips, using their number as the set's size. If a chat set's number is a multiple of 5, leave the last one out, so that the others all get a turn. A dated notice counts in c only when its recording is approved. An English programme needs its shelf's pools, one opening, one goodbye, 11 chats, three identifiers and six sweepers.

**When it is not.** Good Company takes a held hour, with n = H, so its songs do not repeat a regular one. Good Company itself must be ready, or the station is off the dial. Never fake a host for a language nobody has performed.

### Files

|Property|Value|Source|
|---|---|---|
|Songs, bed|48,000 Hz stereo, −22 LUFS ± 1|the pipeline's radio programme row|
|Speech|48,000 Hz mono, −20 LUFS ± 1|the broadcast audit|
|Peak|at most −2 dBTP|the same|
|Delivery|160 or 112 kbit/s stereo, 96 or 64 mono|the sound pipeline's MP3 and Ogg rates|
|Song file|independent chunks of 4 s, 80,000 bytes each at 160 kbit/s|a 210 s song is 4,200,000 bytes, over the pipeline's 1,000,000 limit for one file|

Stereo is 288 × 210 + 240 = 60,720 s. Speech is 22,500 + 92 × 195 + 17 × 10 + 64 × 5 = 40,930 s. As MP3 that is 60,720 × 20,000 + 40,930 × 12,000 = 1,705,560,000 bytes on the server, and as Ogg 1,177,520,000. A listener fetches at most 72,000,000 bytes an hour. Keep masters outside the repository. The build puts these files in `dist`, and `tools/publish.mjs` copies that into one of two folders and keeps the other. Ship MP3. Before milestone 2, measure the build, the copy and the disk space with files of this size. If they are too much, ship Ogg, once it is known to decode in Safari.

## States and edge cases

|Programme state|Meaning|On air|
|---|---|---|
|`missing`|something required has no recording|Good Company instead|
|`held`|recorded, but a review or right is missing|Good Company instead|
|`ready`|everything required has passed|in its hours|
|`withdrawn`|a right was revoked|clip replaced by bed now, programme checked again next hour|

- **A programme becomes ready during its hour.** Nothing changes until the next hour.
- **Tuning in mid-sentence.** The clock decides. A phrase that has begun has its whole caption. Earlier phrases have none.
- **A clip is late or corrupt.** The broadcast system stays silent or plays the bed for that item's length, and the next item is on time.
- **A time skip or sleep.** The plan is read for the new hour. A skipped language hour is not moved, though four have a repeat.
- **Pause, hidden page and restart.** The broadcast system handles the audio. On restart this item removes its contribution, listeners and posts, then registers again. A generation number rejects late results.
- **Clocks change.** In March 02:00 is missing and Porch Light has five hours. In November 01:00 happens twice. Both are Porch Light, with different H, so they have different songs.
- **An event is cancelled, moved or added.** The next hour's notices follow the calendar. A moved event changes from `today` to `soon` by itself.
- **An event opens on the hour.** It no longer opens after the start of the hour, so the notice speaks of the next session. Wonders of Winter opens at 17:00, and from 17:00 the notice says tomorrow.
- **No calendar.** If a `list` call throws, c is 0 and all six places use undated notices. Report it once. If the calendar fails to start, every feature and the map stop with it, because it is required.
- **A news bulletin arrives in time.** It takes the whole news slot, as the broadcast spec says, and the four notices wait. The links still carry theirs.
- **A live game or show.** `sports-broadcasts` may claim the station through `live`. The plan goes on underneath, and the station returns to its present position.
- **Weather.** Chats never mention today's weather. The calendar decides a storm cancellation on the day, from one hour before opening or from setup if that is earlier. The notice stops from the next hour.
- **An interface in French.** English lines use the ordinary English fallback. A language hour shows that and then the original.
- **Reload.** Save version 1 holds, for the current hour and a next hour already fixed, the hour index, library revision, ready programmes and six notice IDs. Use a saved hour that matches. Otherwise make a new record. `save-state` protects a record that `accepts` refuses: it reports it, never overwrites it, and gives this item nothing. The station then plays from memory, and a reload may change that hour's notices. Songs, links and cover days come from the hour.
- **The library is updated.** A new revision starts with the next hour. If old files have gone, the broadcast system plays bed until then.

## Interfaces

### Files

Runtime code goes in `src/things/radio-station-community/`: `thing.ts`, `index.ts`, `week.ts` (the grid and hour counts), `plan.ts` (pure rules), `library.ts`, `notices.ts`, `messages.ts` and `qa.ts`. Tools go in `tools/things/radio-station-community/`: `scripts.mjs`, `pack.mjs`, `reel.mjs`, `year.mjs` and `check.mjs`, the driver, which takes a milestone number and a folder for proof. Finished audio goes in `public/assets/things/radio-station-community/`. Test pure rules in `tests/radio-station-community.test.mjs`.

### Service

```ts
type ProgrammeId='porch'|'kettle'|'company'|'noticeboard'|'teadance'|'hall'|'waltz'
 |'de'|'pt'|'it'|'hr'|'ti'|'sw'|'sr'|'pl'|'vi'|'ro'
type Programme=Readonly<{id:ProgrammeId,title:string,language:string,hosts:readonly string[],
 state:'missing'|'held'|'ready'|'withdrawn',reason?:string}>
type Slot=Readonly<{hour:number,scheduled:ProgrammeId,playing:ProgrammeId,n:number,
 repeat:boolean,covered:boolean,host:string}>
type HourPlan=Readonly<{hour:number,language:string,identifier:string,items:readonly string[],
 links:readonly string[],sweepers:readonly string[],standing:readonly string[],bed:string}>
interface FrontSteps{
 programmes():readonly Programme[]
 at(instant:number):Slot
 week(date:string):readonly Slot[]
 plan(hour:number):HourPlan|undefined
 hosts():readonly Readonly<{id:string,name:string,programmes:readonly ProgrammeId[],voice?:string,resident?:string}>[]
 bindHost(owner:string,host:string,resident:string):()=>void
 notices(hour:number):readonly string[]
 stage(owner:string,series:string):()=>void
 post(owner:string,value:Readonly<{id:string,clip:string,from:number,until:number}>):()=>void
 pull(resident:string,key:string,instant:number):'here'|'elsewhere'|undefined
 subscribe(owner:string,fn:(event:Readonly<{type:'programme'|'state'|'notice',ids:readonly string[]}>)=>void):()=>void
}
```

`plan` returns the same frozen object for the same hour and revision. IDs are asset IDs. `post` adds a finished 30 s clip, passed by the same audit, to the dated notices for hours that start between `from` and `until`. Its ID in the sorted list is `post.` followed by the owner and ID. At most eight posts are live. The ninth throws, and so does any unknown clip, series, host, programme or resident in this service or its test controls. Call each listener inside its own `try`.

### Use of other items

- **radio-broadcast-system.** Call `contribute('radio-station-community', 'community-985', …)` with format community, language `en`, core ages 60 to 90, tags, peak hours 06:00 to 13:00 and all clips. It has a spec and no code, and no way to change songs by weekday. Ask it for one optional function in a `Contribution`, `plan(hour)`. If its builder left that out, milestone 1 here adds it. When it returns a plan, `log.ts` uses those items in that order, skips its own steps 2 and 3, and uses the plan's links, sweepers, identifier and bed. Steps 1 and 4 to 6 stay as they are. `standing` fills the news slot when no bulletin was published in time. If `plan` is absent, throws or adds to more than 3,070 s, the log uses the station-wide lists, which hold the standards and Good Company's links. The audit must also run through `plan`, in `year.mjs` and not at start-up, where 8,784 plans would hold up a frame. The library carries the result for its revision. The item must also call `attach` and register its source again for each spoken clip, because `session.ts` refuses new segments in a lease's `update`. `radio-ads` asks separately for `fill`, for the breaks.
- **original-music-pipeline.** Needed from each track record: asset ID, frames, title, artist, language, shelf, composer and performer grants, clean version and loudness. It should also accept the brief under Art direction. It has no code, and `ctx.get` refuses any ID outside `requires`, so do not look for it. `library.ts` reads a local list with those same fields, and only test tones fill it. Add the ID to `requires` once it is built.
- **voice-pipeline.** Every line here is a finished recording, so it plays inside the station stream and never calls `speak`. Use the voice pipeline's rights fields: performer or model and version, language, accent, permitted uses, expiry and three reviews. A clip with an `unverified` review cannot be released. For a Piper voice record the voice, its dataset licence and its base model.
- **sound-asset-pipeline.** Pack every clip as a reviewed delivery in scope `programme:radio-station-community`. Its shipped manifest approves nothing today, so no clip can reach players until its reviewers approve it. Three things there must change first:
 - The manifest is compiled into the main script, at about 706 bytes a row by the classic hits spec. The full library has about 26,000 chunks, or 18 MB of rows, and the first library 2,549, or 1.8 MB. Use the `adopt(owner, manifest, credits)` that `radio-station-country` asks for, which adds checked rows at run time. Fetch one programme's rows at a time.
 - `verifyMastering` tests ±1 LU on every 4 s chunk, which a quiet verse or a link's room tone fails. Measure loudness over the whole clip, and the peak on each chunk.
 - Each join between chunks needs a dated listening record. There are about 24,800.

 Milestone 1 adds the first two if no other station has.
- **events-calendar.** Call `list(from, until)` once per fixed hour and filter the rows by `series` and `site`. It leaves out cancelled sessions, and includes ones already open, so take the first row with `open` after the hour's start. On one laptop, outside the game, a call took about 0.05 ms. No subscription is needed. Never read projected crowds or crew.
- **game-clock.** Use `at(instant)` for local date and hour. Notice a new hour or a skip in `update`, by comparing H. `subscribe` would call this item on every tick.
- **resident-model and personality-traits.** `pull` reads languages. The town file uses codes such as `de`, and older generated people have `English`. `languageKey` in `src/things/voice-pipeline/cast.ts` turns only `English` into `en`. After it, compare the parts before the first hyphen, so that `sr` and `sr-Cyrl` match `sr-Latn`.
- **subtitles-and-captions and localized-text-system.** Add one message, `radio-station-community.speech.line`, whose English text is the parameter `{line}`. Each spoken segment carries its original words and language. `radio-ads` uses the same method. List it in `fr-CA-pending.json`. The caption inventory throws on an unknown `textKey` source and on any audio file outside the reviewed deliveries. Give both inventory tools a rule for this library, its texts and its files.
- **save-state.** Store the small record above under `radio-station-community`.

Require `radio-broadcast-system`, `events-calendar`, `game-clock`, `resident-model`, `personality-traits`, `sound-asset-pipeline`, `voice-pipeline`, `localized-text-system`, `subtitles-and-captions` and `save-state`. The first must be built before this item, because a missing ID stops start-up. All the others have code.

### Who listens

The broadcast score already picks regular listeners. Give it the tags `stubborn`, `homebody`, `patient`, `kind` and `gossipy`, and the duty `retired`. A retired person of 72 with two of these traits scores 3 + 6 + 2 + 2 = 13 at 09:00.

That score cannot send Portuguese speakers here on Saturday at two. `pull` does that. The broadcast system should call it once, when a session starts. Ask for that call as a second optional function in the `Contribution`, added by milestone 7 if absent.

- During a language hour that is playing, a resident who speaks the language gets `here` with chance 0.35.
- During a language hour, a resident whose drawn preset is this station and who does not speak the language gets `elsewhere` with chance 0.5, and the next preset is used.
- Otherwise it returns `undefined`, and the preset stands.

Draw both from a hash of `resident|key|waterloo-radio-1|community-985`. If the broadcast system lacks the call, listeners follow presets only. A session that has started never changes station, as that spec says. Never guess a language from a name.

### Hooks for later items

No wishlist item depends directly on this one.

|Item|What it uses|
|---|---|
|`radio-station-wheel`|the programme title and host from `at`, and the song through the broadcast system|
|`radio-news-and-traffic-reports`, `local-news-outlet`|`publish` in the broadcast system, which replaces the four notices|
|`sports-broadcasts`|`live` on `community-985`, for hockey as on the real station|
|`newcomer-and-cultural-community-life`, `population-synthesis`|speakers of the ten languages, who then answer `pull`|
|the items that build the 24 events, such as `activity-kitchener-market` and `event-wonders-of-winter`|`stage`, once the player can see the event|
|`volunteers-and-community-groups`, `radio-and-recording-studios`|`hosts` and `bindHost`, to give a host a home, a body and a booth|
|`quest-lost-pet`, `social-volunteering`, `community-meals-and-food-banks`|`post`, with a recorded notice|
|`job-campus-radio-dj`|nothing. Its show is on the campus station|

`bindHost` needs the resident's key from `cast(id)` in `voice-pipeline` to equal the host's `voice`. It refuses any other, because a host must sound the same in person. Resident keys come from a fixed table, such as `senior/local/measured-engaged/A`, and never look like `service:front-steps-russ`. So `voice` stays empty, and every bind is refused, until the host's performer has also recorded the takes of one table key. The table has no Italian, Croatian, Tigrinya, Swahili, Polish or Vietnamese, so those hosts need new rows first.

### Existing code affected

Nothing existing is moved or deleted. `log.ts` in the broadcast item, once it exists, gains the optional calls. `sound-asset-pipeline` gains the changes above. The two inventory tools gain one rule each. Add one `communityQA` getter to the `walk` test object in `src/main.ts`. Run `npm run check` and `npm test`.

### Test controls

The first milestone whose check uses a control builds it. On a local page with `?qa` only, `walk.communityQA` has:

- `library('first' | 'english' | 'full')`. All music and features are test tones of exactly 204 s, a pitch for each shelf, with a click each second. Links are 30 s of tone with one test phrase and caption. `first` has `s-01` to `s-36` and Good Company only. `english` has 90 standards, the hall shelf and seven English programmes. `full` has all 17.
- `clips('tone' | 'master')`, where `master` plays unreviewed recordings through the broadcast item's `?qa` provider and falls back to a tone.
- `notices(on)`. On stages all 24 series. Off means that notice links become chats and the news slot is bed, as before the third milestone.
- `state(programme, state)`, `hide(series, on)`, `cover(programme, date, on)`, `revoke(clip)` and `calendar(on)`, which makes `list` throw when off.
- `songs(programme, count)`, which shortens a shelf.
- `voice(host, key)`, which gives a host a table key, to test `bindHost`.
- `draws(kind, count)`, which feeds `pull` evenly spaced values (i + 0.5) / count.
- `read()`: the current slot, plan, notices with reasons, states, update time and open handles.

Keep these settings in `sessionStorage` and apply them before calling `contribute`, or a reload would lose them. `library`, `clips` and `notices` reload the page themselves, because the broadcast system takes a new catalogue only from the next hour. Wait for `walk.things.ready` again. A reload loses receivers and holds the clock, so call `radioQA.place` and `radioQA.clock` after it.

Artists in the test library are numbered so that a standard's artist is its number modulo 14, a hall tune's modulo 7 and any other's modulo 4.

## Coverage

The station covers the whole map at full strength.

**Hours.** All 168 hours of a week have a programme. The tool `year.mjs` builds every hour of a year and lists each with its programme, state, unused time and reason if Good Company took it. A complete library has 0 held hours. The first library has 144 hours given to Good Company besides its own 24.

**Places.** It plays on every receiver of the broadcast system in both cities: cars, shops, kitchens, job sites, portable sets, phones and earbuds. The trade defaults of that spec do not include 98.5. Ask it to add seniors' homes, laundromats, tailors, shoe repairs, thrift shops and club halls, each with 98.5. `src/things/map-icon-set/campus.ts`, which its tool reads, lists none of these today. Until both change, those places follow the preset of the person on duty.

**People.** The town file has 2,493 residents. In it, 392 are 60 or older and 200 are retired. 331 speak German and 298 speak Portuguese, counted by script. Nobody yet speaks any of the other eight languages. Their hours still air for the player, and `pull` answers `here` for nobody until the population has those speakers. The report prints that as a gap.

There are no reduced versions. A distant radio plays the same file through a filter.

## Art direction

This item draws nothing: 0 triangles, 0 draw calls and 0 bytes of texture. The logo and dial belong to `radio-station-wheel`.

**Standards.** Write new songs as they were written from about 1935 to 1965, at 60 to 140 beats a minute. Use a close singer and a band of 5 to 14 real or sampled acoustic instruments. Words should mean one thing plainly. Of the 60 sung songs make 24 ballads, 18 medium swing, 10 waltzes and 8 with a Latin beat. Use at least 14 invented artists, and none on more than seven songs. Of the 30 orchestral pieces make 12 slow, 12 light and 6 fast. Mix a third of them as if recorded before 1955: narrow, warm and nearly mono. Add no crackle.

**Hall.** Make 10 polkas, 10 waltzes, 6 tunes in the style of kolo or other line dances, 6 for fiddle and 4 tangos. Small bands play them in one room.

**Language shelves.** Commission them from musicians who know the tradition, with its real instruments and song forms. Do not translate an English song or record a folk tune people know.

**Rights test.** Two listeners who know the style each name the nearest real song for each track. If both name the same one, rewrite the tune. This does not replace legal clearance.

**Voices.** Record 10 to 20 cm from the microphone in one small, slightly live room. Speech sits 2 LU above the songs. Hosts speak at 120 to 150 words a minute, which is 60 to 75 words in 30 s. Accents are the performers' own.

**Humour.** It comes from people who take small things seriously. The joke is never age, language, faith or homesickness.

## Milestones

```json
[
 {"title":"Good Company goes on the air at 98.5","goal":"Add the hour plan hook, run-time manifest rows, the first 36 standards and Russ's links, and play them on the dial with captions, a closing bed and the station held off when the library is too small."},
 {"title":"Seven volunteers fill the English week","goal":"Build the weekly grid with Kettle On, The Noticeboard, Tea Dance, Hall Night, Last Waltz and Porch Light, the full standards and hall shelves, features and covered shifts."},
 {"title":"Notices tell the truth about the city","goal":"Read 24 calendar series, each once its event can be seen, and 25 undated notices in the news slot and host links, follow cancellations, and keep the same notices after a reload."},
 {"title":"German and Portuguese hours on Saturday","goal":"Add language programmes with their own music, feature, hosts, captions and readiness rules, and give a held hour to Good Company."},
 {"title":"Croatian, Italian, Polish, Romanian and Serbian hours","goal":"Add five more community hours with separate writers and performers, and the weekday repeats of Serbian, Romanian and Portuguese."},
 {"title":"Swahili, Tigrinya and Vietnamese hours","goal":"Add the three programmes that use only their own music, the Tigrinya repeat, and readable captions in the Ethiopic script and Vietnamese."},
 {"title":"Listeners in both cities and a complete year","goal":"Send speakers to their hours, attach the station to fitting places, prove the hooks, pass the year audit and meet the performance limits."}
]
```

## Acceptance checks

None of these checks has been run, and none can be set up today, because neither this item nor `radio-broadcast-system` has code. Checks of milestones 1 to 6 need that item's milestones 1 to 5, which bring `radioQA` and contributions. Checks of milestone 7 need all eight. Expected orders come from a script of the rules above, run against the calendar in this repository. Poses, gains and the clock method come from the broadcast spec, whose author tried them in the game.

### Shared setup

Use the broadcast spec's shared setup: Chrome with Metal at 960 × 540 and pixel ratio 1, a local page with `?qa`, `Date.now` at 2026-12-19T17:19:00Z before the page loads, `Math.random` seeded with 12345, `**/conditions` answered with `{"report":null}`, which gives about −3 °C and dry, `walk.things.ready`, and sound turned on. Then call `communityQA.library`, with `'first'` in checks 1 to 5, `'english'` in 6 to 15 and `'full'` after that, and `clips('tone')`. Notices are off in checks 1 to 10 and on after. That answer must have no `clock` field, because `src/weather.ts` would take the date from it. Reach a time with `radioQA.clock`. Skips only go forward and the clock is saved, so an earlier time needs a new browser context with empty storage, loaded one minute before it. That applies to checks 11, 13 and 15. Use the capture harness only for still pictures, because it steps the clock. Captions are on, in English. Positions may differ by 0.25 s, and gains by 0.005.

Poses are metres east, metres south, yaw and pitch in radians.

- **B-in**, inside City Style: (230.918, −701.301, −1.0742, 0.1). Call `radioQA.place('front-steps', 'shop', point, 'community-985')` with the point at (231.797, −701.777), at ear height, 1.0 m away, for a gain of 0.50. The wide camera is at (228.281, 10.4, −699.872), looking at (236.194, 9.2, −704.159), field 76°.
- **B-far**, outside with the door shut: (223.883, −697.491, −1.0742, 0.1). The wide camera is at (218.608, 12.2, −694.631), looking at (227.401, 9.8, −699.395), field 76°.
- **S**, beside the parked SUV: (255.950320478, −245.389201714, −1.080419052, 0.3). Press E and choose "Get keys · $12" to sit in it, then tune to 98.5. The wide camera is at (247, 14, −240), looking at (257.449984387, −246.189831566), field 60°.

Every test item lasts 204 s, so every hour has 15 items, 15 × 204 = 3,060 s, and leaves 10 s. All test hours then have this log, in seconds.

|Item|Start to end|
|---|---|
|Identifier, news slot|0–10, 10–130|
|Items 1, 2, link 1|130–334, 339–543, 543–573|
|Item 3, first break|573–777, 782–842|
|Items 4, link 2|842–1,046, 1,046–1,076|
|Items 5, 6, link 3|1,076–1,280, 1,285–1,489, 1,489–1,519|
|Items 7, 8, link 4|1,519–1,723, 1,728–1,932, 1,932–1,962|
|Items 9, 10, link 5|1,962–2,166, 2,171–2,375, 2,375–2,405|
|Items 11, 12, link 6|2,405–2,609, 2,614–2,818, 2,818–2,848|
|Item 13, second break|2,848–3,052, 3,057–3,117|
|Item 14, link 7|3,117–3,321, 3,321–3,351|
|Item 15, closing bed|3,351–3,555, 3,560–3,600|

Each gap of 5 s is a sweeper. The bed is 10 s unused plus one unused link of 30 s.

### Checks

1. Milestone 1, player view at B-in. Set 12:20:00. That is 1,200 s, so expect item 5, `s-06`, at 1,200 − 1,076 = 124 s, in chunk 124 / 4 = 31 at 0 s, with gain 0.50. The whole order must be `s-26 s-10 s-12 s-02 s-06 s-30 s-22 s-16 s-36 s-24 s-04 s-08 s-32 s-34 s-28`. Links must be opening 3, chat 29, about `s-30`, about `s-16`, about `s-24`, chat 30 and chat 31. Here n = 49 weeks × 24 + 14 = 1,190, and 5n mod 42 = 28, so the first chat is number 29.
2. Milestone 1, wide view, player at B-far with the same receiver, at 12:24:40, then the wide camera. Expect link 3 at 12:24:49, which is 1,489 s. Expect gain 0.50 × 2 / 9 × 0.5 = 0.0556 through the shut door. For the picture, run the capture harness with `when` 2026-12-19T12:25:00-05:00 and `seed` 12345 on a build with this item and one without it, and compare them with `compare.mjs`. Expect no difference beyond that between two runs of the same build.
3. Milestone 1, edge case at B-in. Set 12:59:15. Expect the bed from 12:59:20 to 13:00:00, then an identifier. Expect the 13:00 hour to begin with `s-11` at 13:02:10 and to share no song with 12:00. Its last link must be goodbye 1, because Portuguese has 14:00. In a new page call `radioQA.fail` for `s-06` and expect bed for exactly 204 s and the next item on time. In a Node test give `library.ts` 28 standards of 204 s and expect the station off the dial, because 28 × 204 / 2 = 2,856 is below 3,370.
4. Milestone 1, recordings. With `clips('master')` hear opening 1, chat 29 and the clip for `s-22` at B-in. Expect 1,440,000 frames and 1 channel in each link, −20 LUFS ± 1 and at most −2 dBTP. Expect 74, 75 and 72 words. Measure all 36 songs: 150 to 270 s, 2 channels and −22 LUFS ± 1. A listener signs a dated record for words, names, room, bed level and likeness to a real song. Without a listener the clips stay `held`, and the other checks can still pass.
5. Milestone 1, performance at B-in for 120 s after a 10 s warm-up. This item's update must average at most 0.02 ms, with a 95th percentile of 0.05 ms, both chosen and not timed. Building one plan must take at most 2 ms. The script took under 0.2 ms on a laptop, outside the game. This item must hold no audio handle and no decoded audio of its own.
6. Milestone 2, player view at S, in the SUV. Set 17:20:00. Expect Tea Dance with item 5, `s-62`, at 124 s. The order must be `s-67 s-37 s-42 s-82 s-62 s-87 s-22 s-32 s-27 s-77 s-12 s-02 s-07 s-72 s-47`. Link 4 must be Walter about `s-32`, and the other links opening 2 and chats 14, 15, 16, 17 and 18. The songs in the 17:00 pool must be five numbers apart.
7. Milestone 2, wide view, player at B-far, set to Monday 21 December 12:00:00. Expect The Noticeboard with features `n-f11`, `n-f12` and `n-f13` as items 4, 8 and 12, from (3 × 250 + j) mod 20 = 10, 11 and 12. The order must be `s-60 s-35 s-70 n-f11 s-50 s-10 s-85 n-f12 s-80 s-45 s-90 n-f13 s-30 s-15 s-20`. The wide picture shows no new object.
8. Milestone 2, edge case at B-in, a covered shift. Set Monday 21 December 13:00:00. Expect `covered` true and Russ as host. The hash of `2026-12-21|teadance|cover|waterloo-radio-1|community-985` must be 0 modulo 12. Expect cover opening 1 and cover chats 9 to 14, and no `about` clip by Walter. Test the hash function on `2026-12-19|teadance|cover|waterloo-radio-1|community-985`, which is 910,270,699, or 7 modulo 12. Test it also on `s-01|company|1190|0|waterloo-radio-1|community-985|1`, which is 743,311,488.
9. Milestone 2, edge case in data. Run `week` for the week of 21 December 2026. Expect 168 slots with the counts in the week table. Language slots must show their own programme as scheduled and Good Company as playing, with n = H. The hours at 2026-11-01T05:00Z and 06:00Z are both 01:00 in Toronto. Expect Porch Light in both, with different orders. Expect 23 slots on 14 March 2027 and 25 on 7 November 2027.
10. Milestone 2, performance and reel at S. Build the plans for all 168 hours of a week, one plan a frame, and expect each to take at most 2 ms. Then play one link by each of the seven hosts with `clips('master')`. A listener told the seven descriptions should match at least five.
11. Milestone 3, player view at B-in, in a page loaded at 11:59. Set 12:00:05. The calendar gives c = 3: the market, New Year's Eve and Wonders of Winter. H is 499,361. Expect in the news slot, from 12:00:10 and 30 s apart, `event-wonders-of-winter.today`, `any-17`, `activity-kitchener-market.soon` and `any-18`. Here 499,361 mod 3 = 2, the third in the sorted list, and 6 × 499,361 mod 25 = 16, plus 1. Link 2 at 12:17:26 must be `event-new-years-eve.soon` and link 5 at 12:39:35 `any-19`. Expect a caption for each phrase, once.
12. Milestone 3, wide view, player at B-far, at 17:00:05 on 19 December. Wonders of Winter opens at 17:00. Expect `event-new-years-eve.soon`, `any-22`, `event-wonders-of-winter.tomorrow` and `any-23`, and in link 2 the market. In data at 16:00 the same series must give `today`. Every dated notice's site and public name must match the calendar's row.
13. Milestone 3, edge case at B-in. On a page loaded at 11:58, call `hide('activity-kitchener-market', true)` by 11:59:30, before the hour is fixed, then let 12:00 start. Now c = 2. Expect Wonders of Winter, `any-17`, New Year's Eve and `any-18` in the slot, `any-20` in link 2 and `any-19` in link 5. Hide New Year's Eve at 12:05. Expect no change in this hour, including after a reload, and no such notice from 13:00. Without `stage` for any series expect six undated notices and no report. With `calendar(false)` before an hour expect the same six and one report.
14. Milestone 3, edge case, bulletins and posts. Publish a 120 s bulletin at 12:59:59 and expect it at 13:00:10 with none of the four notices, while links 2 and 5 still have theirs. Post eight clips and expect a ninth to be refused. Remove one during an hour and expect it to stop from the next. Run the script check on a notice with "$5", one with "at seven o'clock" and one with "come and pray with us", and expect three refusals.
15. Milestone 3, performance at B-in, in a page loaded at 11:59, over a skip from 12:00 to 20:00. Expect one plan for the new hour, one saved record and at most one `notice` event. No frame of this item's work may pass 2 ms, a chosen limit.
16. Milestone 4, player view at S, in the SUV, with `state` set to `held` for the other eight languages. Set 13:59:50. Expect Portuguese to start at 14:00:00 with its own identifier. The order must be `pt-01 h-17 pt-23 pt-17 h-13 pt-f03 h-25 h-09 pt-05 h-19 pt-09 pt-15 pt-21 pt-11 pt-07`: nine own songs, five hall tunes and one feature. The feature starts at 14:21:25, which is 1,285 s. Links must be opening 1, notice 1, chats 8 and 9, notice 2, chat 10 and about `pt-11`. Each caption shows the English meaning and then the Portuguese line, the order in `layout.ts`.
17. Milestone 4, wide view, player at B-far, at 15:58:00. In the log expect goodbye 2 at 15:55:21, which is 3,321 s. At 16:00 the Italian hour is held. Expect Good Company, in English, with n = 499,365. The picture shows no change. In data expect Saturday 26 December 06:00 to be German, with n = 50 × 2 = 100, feature 100 mod 12 + 1 = 5 and first item `de-21`.
18. Milestone 4, edge case at B-in. Before 13:59:50 set Portuguese to `held`. Expect Good Company for the hour with first item `s-69`. In a new page set it to `held` at 14:05 and expect no change until 15:00. Revoke the feature `pt-f03` at 14:22:00 and expect bed at once until 14:24:49, then link 3 on time. Set the interface to French and expect the English fallback and then the Portuguese original.
19. Milestone 4, performance at S for 120 s across 14:00:00. Expect no gap longer than 0.25 s at the change of programme, one receiver handle and no more than the stream's two chunks. Expect at most 72,000,000 / 30 = 2,400,000 bytes fetched for the station in 120 s, plus one chunk of 80,000 for each new item.
20. Milestone 5, player view at B-in, with `sw`, `ti` and `vi` still `held`. Set Sunday 20 December 17:00:05. Expect Serbian, with order `sr-03 h-02 sr-07 h-20 sr-09 sr-f02 h-36 sr-02 h-24 h-06 sr-11 sr-06 sr-12 sr-10 sr-08`. Links must be opening 2, notice 3, chat 4, about `sr-02`, notice 4, about `sr-06` and goodbye 2.
21. Milestone 5, wide view, player at B-far, at Tuesday 22 December 18:00:05. Expect the same items and links as check 20, with `repeat` true. The news slot must differ: New Year's Eve soon, `any-10`, Wonders of Winter tomorrow and `any-11`. On Thursday 24 December at 18:00 expect the 14:00 Portuguese order of check 16.
22. Milestone 5, edge case in data. Croatian and Serbian must have different hosts, performers, writers and music IDs. Give `check.mjs` a Serbian clip whose record names the Piper `serbski_institut` voice, and expect a refusal for language and licence. Tag a Croatian clip as Serbian and expect a refusal. A fluent listener signs each programme for words, pronunciation, tone and fairness. Without one it stays `held`, and the report names it.
23. Milestone 5, performance at B-in from 17:55 to 18:10 on Sunday with `clips('master')`. Expect the limits of check 5 and no chunk handle left 5 s after the radio is turned off.
24. Milestone 6, player view at S, in the SUV, with all states `ready`. Set Sunday 20 December 15:00:05. Expect Tigrinya, with order `ti-08 ti-15 ti-05 ti-18 ti-13 ti-f02 ti-14 ti-09 ti-12 ti-02 ti-04 ti-06 ti-03 ti-10 ti-11` and no hall tune. The captions show English and then Ethiopic letters. Use the `fonts` probe in `tools/things/subtitles-and-captions/coverage.mjs`. It must find a real font for that line and for a Vietnamese one with stacked marks. Bundled Inter is Latin only, so bundle an Ethiopic font if a test computer has none.
25. Milestone 6, wide view, player at B-far, stepping through Sunday from 13:59:50 to 21:00:05 with a skip to each hour. Expect Croatian, Tigrinya, Swahili, Serbian, Polish, Vietnamese and Romanian, then Last Waltz. Each identifier must name its own programme. The picture shows no change.
26. Milestone 6, edge case at B-in. Call `songs('sw', 16)`, which leaves 16 × 204 = 3,264 s, below 3,370. Expect `missing` with the reason `shelf`, and Good Company on Sunday at 16:00. Put them back during that hour and expect Swahili `ready` only from the next. Thursday 24 December at 19:00 must repeat the order of check 24.
27. Milestone 6, performance at S for the same seven hours, 20 s in each. Expect one receiver handle throughout, no more than two chunks held for the station and no page error.
28. Milestone 7, player view. Load a page for Sunday 20 December at 08:09, go to `radioQA.go('RSH-kitchen')` and place a `kitchen` receiver on this station 2 m away in clear air. Expect Good Company at 0.45 × 1 / 2 = 0.225. In data, a retired resident of 72 with `homebody` and `kind` must score 13 at 09:00 and 11 at 22:00. Ages 49, 50, 59, 60, 90, 91, 100 and 101 with nothing else must score 0, 1, 1, 3, 3, 1, 1 and 0 at 22:00.
29. Milestone 7, wide view at S, on Saturday at 14:20 with the station on. While parked, call `radioQA.car(4, 1, 'community-985')`. Expect both cars to agree to 0 frames. The cabin plays at 0.80. The other car is heard through the closed SUV at 0.90 × 2 / 4 × 0.5 = 0.225. Its gain holds only until the SUV moves. Then drive past the shops for 120 s and expect no gap or second position in the cabin. Run the coverage tool. Expect a line for every requested trade, stating attached or not yet offered by the broadcast system.
30. Milestone 7, edge case in data. With `draws('speaker', 10000)` expect 3,500 `here`. With `draws('other', 10000)` expect 5,000 `elsewhere`. Outside a language hour, and in a held one, expect `undefined`. Count speakers in `population.json`: 331 German, 298 Portuguese and 0 for the other eight, reported as gaps. Bind Russ to a resident and expect a refusal. Give Russ that resident's `cast` key with `voice` and expect the bind to succeed, and a resident with another key to be refused. Exercise each hook in the table once with a test caller.
31. Milestone 7, year audit. Run `year.mjs` on the released library for the 8,784 hours of 2028. Expect at most 20 s unused in each hour, at least five hours between plays of a standard, neighbours by one artist only where step 7 leaves them, 86 covered dates and every clip used at least once. An `about` clip may stay unused if its song never lands before a free link; list it. Programmes still `held` are listed with a reason. The station is complete only when that list is empty.
32. Milestone 7, performance at S for 120 s with `radioQA.fixture(5)`, four stations and eight other receivers. Expect the limits of check 5 and the broadcast item's own limits. All files together must be at most 1,900,000,000 bytes as MP3, a chosen margin of about 11 percent over the estimate. None may load before the broadcast system asks for it.

## Out of scope

- The clock, dial, breaks, receivers, filters and tuning belong to `radio-broadcast-system`.
- Composing and clearing music belongs to `original-music-pipeline`.
- Advertisements belong to `radio-ads`, and news, weather and traffic to `radio-news-and-traffic-reports`.
- Jazz belongs to `radio-station-jazz-and-standards`.
- A studio to visit, a show hosted by the player and hosts walking about belong to `radio-and-recording-studios`, `job-campus-radio-dj` and the resident items.
- Call-in shows belong to `radio-talk-shows`. Requests and fundraising drives are left out.
- Residents who speak the ten languages belong to `population-synthesis` and `newcomer-and-cultural-community-life`.
