# Original news and talk station

## Summary

Kitchener's news and talk station at 570 on the AM dial closed on 7 July 2026, and the region has had none since. This item puts an invented one in its place on the shared broadcast clock, under the working name Grand Valley Talk. It reads five minutes of news at the top of each hour, and traffic and weather five more times at fixed minutes. Every report is put together from the game world at that moment: the calendar, weather, closures, moving traffic and incidents that other items offer. Between reports it plays recorded shows: a morning and drive-time news programme, a call-in show about local issues, a show about neighbours, and sports talk. Nothing is generated while the game runs, no real person or broadcaster is copied, and the station stays off the released dial until a person has reviewed its voices.

## References

All pages were read on 24 December 2026. No broadcast was listened to and no footage was watched. Where a line says "search summary", the page itself could not be opened and only the search engine's summary was read.

- [CKGL, Wikipedia](https://en.wikipedia.org/wiki/CKGL). The real 570 ran all-news blocks in weekday morning and afternoon drive, a local talk show from late morning, repeats in the evening and sports overnight. Our week follows this shape.
- [CTV News on the closure, 7 July 2026](https://www.ctvnews.ca/kitchener/article/kitchener-radio-station-shuttered-as-part-of-rogers-closures/) and [The Canadian Press on Global News, 7 July 2026](https://globalnews.ca/news/11956730/rogers-shutters-six-radio-stations-80-jobs-cut/). Six stations closed.
- [All-news radio, Wikipedia](https://en.wikipedia.org/wiki/All-news_radio). Large markets update traffic and weather every 10 minutes.
- [Rodero, "A comparative analysis of speech rate and perception in radio bulletins", Text & Talk 32(3), 2012](https://bibbase.org/network/publication/rodero-acomparativeanalysisofspeechrateandperceptioninradiobulletins-2012). It recommends 160 to 180 words a minute.
- [Environment Canada, guide to public forecasts: elements](https://www.canada.ca/en/environment-climate-change/services/types-weather-forecasts-use/public/guide/elements.html). It gives the forecast words used below.
- [RTDNA Canada's 2016 code, reported by iMediaEthics](https://www.imediaethics.org/new-ethics-code-rtdna-canada/), and the [code poster](https://rtdnacanada2021.pairsite.com/wp-content/uploads/2021/02/2016RTDNA_Code_Poster_EN.pdf) (search summary). Correct errors promptly, protect privacy, and take care with children and vulnerable people.
- [NRSC AM bandwidth study](https://www.nrscstandards.org/standards-and-guidelines/documents/references/amstg-report-summary.pdf) (search summary). AM stations transmit up to 10 kHz, most receivers pass less than 5 kHz, and 7 kHz was a middle case tested.
- [Barrett Media on call screening, 26 October 2023](https://barrettmedia.com/2023/10/26/talk-radio-needs-to-reimagine-call-screening) (search summary). Move on once a caller's point is made.
- [TriTAG news roundup, 21 December 2025](https://tritag.ca/blog/2025/12/21/news-roundup) and the [Region of Waterloo's water capacity page](https://www.regionofwaterloo.ca/watercapacity). They show what local people argue about.
- [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) and its [voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md). Speech model under Apache-2.0 with 54 graded voices, for reference recordings only. No open Canadian English voice was found.
- [VCSL sample library](https://github.com/sgossner/VCSL). Instrument samples under CC0-1.0, for the station's own short music.
- [West Coast Talk Radio, GTA Wiki](https://gta.wiki/w/West_Coast_Talk_Radio_(HD_Universe)). Quality bar for format only: recurring hosts with clear views. Take no joke, name, voice or script from it.
- In this repository: [radio-broadcast-system](radio-broadcast-system.md) and [voice-pipeline](voice-pipeline.md), and the code of `events-calendar`, `weather-system`, `environment-state`, `src/traffic.ts`, `src/traffic-hours.ts` and `src/response.ts`. `original-music-pipeline` has no spec yet, so its wishlist entry was used.

## Player experience

I get into a car at eight in the morning and tune to the bottom of the dial, one step past Off. The sound is narrow, as AM is. A calm voice says that it is eight o'clock and reads the news. Wonders of Winter is on in Waterloo Park tonight, and it starts at five. The Rangers are at home to Guelph at seven. Then a second voice says it is minus seven with steady snow, and through the windscreen it is snowing.

At eight past nine a caller is cross about roundabouts. The host lets them make their point, disagrees, and moves on. Two minutes later the traffic reporter says that University Avenue is stopped. I turn onto it and it is.

I walk into a shop and the same sentence is coming from the radio on the counter. I leave, and it carries on in a car at the lights. In the afternoon I saw someone shoved near the station. In the first news more than half an hour later the reader says there was a scuffle there, that police are asking for witnesses, and no name. If the report turns out to be wrong, the next bulletin says so.

Late at night the station plays its shows again. After a week I know the hosts, and I know that traffic comes at ten past.

## Behaviour and numbers

### Place in the week

The station is `talk-570`, format `talk`, in English. All show times are Toronto local time and are chosen, following the old station's shape.

| Show | Working title | Monday to Friday | Saturday and Sunday | Hours in 2028 |
|---|---|---|---|---|
| `desk` | First Thing | 05–09 and 15–18 | – | 1,820 |
| `line` | Open Line | 09–12 | 10–13 | 1,098 |
| `neighbours` | Neighbours | 12–15 | 06–10 and 18–21 | 1,522 |
| `sports` | Overtime | 18–21 | 13–18 | 1,310 |
| `night` | The Night Shift | 21–05 | 21–06 | 3,034 |

The hours add up to 1,820 + 1,098 + 1,522 + 1,310 + 3,034 = 8,784, the length of 2028. A show belongs to the local hour in which it starts, so a night that begins on a Friday ends at 06:00 on Saturday.

### One fixed hour

radio-broadcast-system gives a talk hour 10 s of identifier, 600 s of news and reports, 480 s of ads, 40 s of sweepers and 2,470 s of programme. This item makes every programme block exactly 154 s, or 7,392,000 frames. Sixteen blocks take 2,464 s and leave 6 s. A seventeenth can never fit, so the shared rules give the same clock in every hour of the year. The five reports are due at 600, 1,200, 1,800, 2,400 and 3,000 s, which is chosen, as the dependency gives no times.

| Item | Start–end (s) | Item | Start–end (s) |
|---|---|---|---|
| Identifier | 0–10 | Report 3 | 1,842–1,902 |
| News | 10–310 | Break 2 | 1,902–2,062 |
| Block 1, sweeper | 310–464, 469 | Block 9, sweeper | 2,062–2,216, 2,221 |
| Block 2 | 469–623 | Block 10 | 2,221–2,375 |
| Report 1 | 623–683 | Block 11, sweeper | 2,375–2,529, 2,534 |
| Break 1 | 683–843 | Report 4 | 2,534–2,594 |
| Block 3, sweeper | 843–997, 1,002 | Block 12 | 2,594–2,748 |
| Block 4 | 1,002–1,156 | Block 13, sweeper | 2,748–2,902, 2,907 |
| Block 5, sweeper | 1,156–1,310, 1,315 | Block 14 | 2,907–3,061 |
| Report 2 | 1,315–1,375 | Break 3 | 3,061–3,221 |
| Block 6 | 1,375–1,529 | Report 5 | 3,221–3,281 |
| Block 7, sweeper | 1,529–1,683, 1,688 | Block 15, sweeper | 3,281–3,435, 3,440 |
| Block 8 | 1,688–1,842 | Block 16, closing bed | 3,440–3,594, 3,600 |

The sum is 10 + 300 + 2,464 + 8 × 5 + 300 + 480 + 6 = 3,600. Reports begin at 10:23, 21:55, 30:42, 42:14 and 53:41 past the hour, 692, 527, 692 and 687 s apart. News also carries traffic and weather near its end. From report 5 to a news traffic section at about 265 s in the next hour is 3,600 + 265 − 3,221 = 644 s, and from there to report 1 is 358 s. Traffic and weather are therefore never more than 11 min 32 s apart. The station's line is "Traffic and weather, six times an hour."

A node script applied the rules to all 8,784 hours of 2028. Every hour had 16 blocks and left 6 s, which is inside the 45 s that the audit allows. Reports ran 23 s to 221 s after their due times.

### Recorded shows

Each of the four shows has 42 blocks, numbered 1 to 42. Block n has topic ((n − 1) mod 14) + 1, so each topic has three separate conversations. Blocks 1 to 21 are set a and 22 to 42 are set b. IDs put the number first, as in `07.line`, because the dependency's hash sorts IDs that differ only at the end into nearly their written order.

- **A show's hour uses one set.** Let D be the Toronto day number since 1970-01-01, n the show's hours on that day and o the position of this hour among them, from 0. Use set a if D × n + o is even, and set b if odd. Consecutive hours of a show therefore always differ, and within a day no block returns in the next hour.
- **The night uses six sets.** Take k = 0 at 21:00, 1 at 22:00 and so on, and D₀ for the day the night began. Index (3 × (D₀ mod 2) + k) mod 6 picks from line a, neighbours a, sports a, line b, neighbours b, sports b. Eight weekday night hours or nine weekend hours use each set at most twice. The desk's blocks speak of the morning and are not repeated.
- **When the clocks go back**, 01:00 happens twice and uses the same set again in a new order. Blocks return in the next hour only then. It is accepted.
- **Within the hour** the dependency orders the 21 blocks by its hash and plays the first 16, so 5 rest. Neighbouring blocks never share a topic. In the 2028 script this held for all 131,760 neighbouring pairs, and each block was played between 675 and 1,035 times.

A block is one complete conversation, because the player joins at any moment. At a chosen 165 words a minute it has 154 / 60 × 165 = 424 words. Pad with room tone to the exact length, at most 4 s. A host says the show's name in the first 10 s and again after the 100th second.

Recorded blocks may not state anything that the world could contradict: no date, score, forecast, closure, price, election result or claim that an event is on. They may name real streets and public places. They do not name a real private person, a real politician, a real business or a resident of the game.

| Topic | First Thing | Open Line | Neighbours | Overtime |
|---|---|---|---|---|
| 1 | Planning the commute | Student rentals next door | A market vendor's Saturday | Five in the morning at the rink |
| 2 | Which bin goes out | Roundabouts | A crossing guard's corner | What home ice is worth |
| 3 | Where our water comes from | Bike lanes and lost parking | Volunteers at a food bank | A rivalry between two universities |
| 4 | The day so far, from the desk | Parking fees uptown | A baker who starts at two | Curling for beginners |
| 5 | Bus and train questions | Trains that run late | The repair café | Running clubs in winter |
| 6 | Starting a small shop | Noise after eleven | A farm stand north of the city | Being a referee |
| 7 | How roadwork is planned | Geese | A family's first year here | Goalies, a debate |
| 8 | Getting children out of the door | Who cares for downtown | A choir for people who cannot sing | Courts, and who gets them |
| 9 | The price of groceries | Property tax | Library night shift | Not enough soccer and cricket fields |
| 10 | Waiting for a clinic | Scooters on sidewalks | Old factories, new uses | Parents who coach from the stands |
| 11 | What's on, from the desk | Fireworks | A community garden's waiting list | Watching women's teams |
| 12 | Technology in plain words | Tipping | A bus operator's day | Pickleball and the neighbours |
| 13 | How a building gets its permit | Towers beside small houses | A student far from home | Playing through an injury |
| 14 | Seasonal: driving on ice, or cycling in heat | Seasonal: shovelling, or watering lawns | Seasonal: a rink maker, or a lifeguard | Seasonal: backyard rinks, or patio softball |

Topic 14 has a cold and a warm version of each of its three blocks in each show. That is 12 extra recordings, all 154 s. Use the cold one when the hour starts in November to March, Toronto time, and the warm one otherwise. The months are chosen.

Open Line has eight recurring callers. A caller speaks for at most 40 s without the host, a call lasts at most 110 s, and the host ends every call by restating the point. Callers pass through a 300–3,400 Hz telephone band and hosts do not. Topics about shelter, drug use and newcomers must include someone with their own experience, and no call may make one group the joke.

Desk topics 4 and 11 are blocks 4, 18, 32, 11, 25 and 39, three in each set. The newsroom fills them from the world, as described below. Each also has a recorded evergreen version, which plays if nothing was published.

### Voices

Names are invented and need a name search before release. Refer to hosts as "they".

| Voice key | Name | Work |
|---|---|---|
| `service:talk-reader-day` | Wren Kowalchuk | News from 05:00 to 18:00. Even, unhurried |
| `service:talk-reader-night` | Idris Bellamy | News from 18:00 to 05:00. Lower and slower, 160 words a minute |
| `service:talk-traffic` | Tamsin Oyelaran | All traffic and weather, and standing pieces. Quick, 180 words a minute |
| `service:talk-line` | Dell Haverkamp | Hosts Open Line. Curious and hard to persuade |
| `service:talk-neighbours` | Priya Lindqvist | Hosts Neighbours. Asks one good question and waits |
| `service:talk-sports-1`, `-2` | Moss Tannahill, Ines Carvalho-Boyd | Host Overtime. They seldom agree |

Every spoken clip follows the dependency's limits: 48 kHz mono, −20 LUFS within 1 LU, peak at or below −2 dBTP, a rights record and caption segments. Reference recordings use Kokoro voices graded C+ or better, one per host, and are marked `purpose: 'reference'`. They may be played only on a local page with `?qa`. Never ship them, never claim an accent for one, and do not shift a voice's pitch to make a second character.

### AM sound

The whole station, with its ads and live shows, is limited to 80–7,000 Hz and is mono in the centre of a stereo bed. 7,000 Hz is chosen from the NRSC study, because consonants are lost at the common 5,000 Hz. Apply it by narrowing the receiver's own filters, taking the higher high-pass and the lower low-pass. A cabin becomes 80–7,000 Hz, a shop 100–7,000 Hz, a kitchen 150–7,000 Hz and a phone 400–7,000 Hz. No hiss or fading is added.

### The newsroom

The newsroom, called the desk in code, turns facts into a list of recorded sentences. Each clip is one complete sentence, recorded with all its words. Clips are never joined inside a sentence. Sentences are 0.35 s apart, news sections 0.80 s and report sections 0.50 s. These pauses are chosen.

**When it works.** Slots are in broadcast time, which goes on when the game clock stands still, as it does at a time chosen in the settings or during a bus shift. In every update read it from `now('talk-570')`, as `item.start` plus `offsetFrames` / 48, not from game-clock. Take facts and their ages at the game clock's instant. If the two are more than 60 s apart, leave out the time sentence. That limit is chosen.

For an item that starts at time S, compose at S − 12 s and publish by S − 10 s. For news, S is ten seconds past the hour, so facts are frozen at 58 s of the last minute and the bulletin is published by hh:00:00.000, the dependency's limit. After that nothing changes until the next item. An event at S − 11 s is news for the next report.

**News, 300 s.**

| Section | Content | Most (s) |
|---|---|---|
| Opener | Music and the station's name | 6 |
| Time | "It's eight o'clock." 24 clips | 2 |
| Corrections and stories | Corrections first, then stories by score, at most 6, each at most 30 s | 120 |
| Today | Up to 4 events by score, two sentences each | 45 |
| The week ahead | Up to 4 events, two sentences each | 30 |
| Standing pieces | Fill, see below | the rest |
| Traffic | As in a report | 35 |
| Weather | Now, later today and tomorrow | 45 |
| Close | "That's the news." | 4 |

An empty section is left out with its pause. With every section at its limit, the sum is 6 + 2 + 120 + 45 + 30 + 35 + 45 + 4 = 287 s and seven pauses are 5.6 s, 292.6 s in all. If a story would pass 120 s, leave out its description, then its status. If it still does not fit, stop.

**Report, 60 s.** A 4 s sounder with the reporter's name, corrections, traffic up to 26 s, weather now up to 24 s, the first sentence of the top story if it fits, fill, and a 2 s close. Without corrections or a story the most is 4 + 26 + 24 + 2 + 3 × 0.5 = 57.5 s. A correction or story takes its time from traffic, whose last sentences go first.

**Fill.** Standing pieces are short local explainers by the traffic reporter, such as where to take old paint. There are 36, in groups A to D of nine. Each group has pieces of 20, 24, 28, 30, 32, 35, 38, 41 and 45 s, including a 0.80 s pause before each, and sums to 293 s. News in hour H uses group (H + floor(H / 24)) mod 4, so a group returns after four hours in a day and moves by one each day. Choose the pieces with the largest sum that fits. On a tie, compare their positions in order and take the list with the lower first difference. For space from 44 to 279 s at most 6 s is left, and with no facts at all 273 of 286.4 s are filled. Reports use 24 service lines, in groups of six of 6, 7, 8, 9, 10 and 11 s, 51 s in all, including a pause. Report r, from 0, uses group (5H + r) mod 4. For space from 6 to 46 s less than 2 s is left. Any remainder is the station's bed.

In 2027 the calendar gives no event in the next 24 hours for 2,852 of 8,760 hours, and nothing either today or in the week ahead for 924.

**Round-ups, 154 s.** Topic 4, "The day so far", takes the opener, then stories up to 120 s. Topic 11, "What's on", takes the opener and up to eight events from today and the week ahead. Both use group (H + 2) mod 4 of the standing pieces to fill. If there are no stories or no events, publish nothing, and the evergreen recording plays.

### Choosing stories

Score = weight × freshness, all chosen. Age is counted from when the thing happened, not from when the desk heard of it.

- For something that has happened: freshness = 1 − age / 24 h. At 12 h it is 0.5.
- For an event to come: freshness = 1 − (opening time − now) / 24 h. While it is open it is 1, until 1 h before it closes. After that it is not read.
- At 0 or below it is not read. A story of weight 1 is never read.
- Equal scores go in order of ID.

| Weight | Kinds of story |
|---|---|
| 10 | Danger to the public now |
| 9 | Death, serious injury |
| 8 | Fire, explosion, armed robbery, shooting, stabbing, storm, flood |
| 6 | Power cut, road closed, council vote, crash with injuries |
| 5 | Stopped trains or buses, arrest, rescue |
| 3 | Crash without injuries, theft, break-in, vandalism, something returned, a new place opening |
| 2 | Scuffle |

Those 24 kinds have recorded first sentences. For calendar events use 5 for a cancelled event, 4 for series `event-council-meeting` or a peak of 2,000 people or more, 3 for category `sports`, and 2 for the rest. Category `meeting` will not do, because it also holds concerts. A cancelled event leaves the calendar's `list` at once, so keep the IDs listed for the next 7 days and read `operations(id).cancellation` for each. A storm becomes a story when `totals` for the last 12 h gives 15 cm of new snow, 2 mm of freezing liquid or 50 mm of liquid water. Test it only while `snapshotOverrides().simulated` is true and `current().overridden` is false. A sky chosen in the settings counts as if it had lasted all 12 h, so Snow would give 44 cm at once. The limits are chosen.

The week ahead takes events that open from 24 h up to but not including 7 days from now, with a weight of 3 or more. Order them by weight, then opening time, then ID. Read each name once and leave out names already read today.

A story is told in four to six sentences: what, where, when, status, and if known the clothing and the vehicle. For example: "Police are looking into a theft in Waterloo." "It happened on King Street." "That was this afternoon." "No one has been arrested."

Rules for telling them:

- Read a crime only when a witness, a victim or the police reported it, and at least 1,800 s after it happened. At 1,799 s hold it. Crimes are armed robbery, shooting, stabbing, theft, break-in, vandalism, scuffle and the arrest for one of them. Danger to the public has no delay.
- Say only what those sources know. The offer carries its sources, and a field without one is left out.
- Never name a resident, the player, a victim or a home address. Say the street or public place. Describe at most one garment and one vehicle, by colour and type. Never mention skin, ethnicity, religion, disability or a home. For a child say nothing beyond "a young person".
- For a death, say only that a person has died. Do not give a cause for a suicide, and do not read it as a crime.
- If an offered fact is withdrawn or changed after it was aired, the next news or report starts with its correction, once. "Earlier we reported a robbery. That was wrong." If it was not aired, drop it silently.
- If a news outlet offers a story about the same incident, use the outlet's and drop ours.
- An arrest is not guilt. The clip says "a person was arrested".

### Traffic

Read these in order, and stop at the section's limit.

1. Crashes and stopped transit that other items offered in the last 90 minutes, unless their status is "cleared", newest first. The time is chosen.
2. Closures. For each of the calendar's eight links, use `restrictions(link, now)`. If `through` is false, say that the road is closed. If it was closed in the previous report and is open now, say that it has reopened. The eight links are six streets, because King and Willis have one for each direction. When both directions close, say one sentence for the street.
3. Slow roads. Every 10 s, for each of the 15 named roads with moving cars, count cars and count those slower than 1 m/s. Keep five minutes, which is 30 samples. The stationary share is the stopped count divided by the car count over all samples. With at least eight different cars, a share above 0.50 is "slow" and above 0.75 is "stopped". At exactly 0.50 say nothing. Read the highest shares first.
4. One sentence on demand from `trafficDemand(hour, day)`, where the hour is a decimal: quiet below 0.25, light below 0.50, steady below 0.80, and heavy from 0.80 up. Sampled on the hour, a week has 58 quiet, 26 light, 59 steady and 25 heavy hours. Saturday 12:10 gives 0.60, steady. Tuesday 17:00 gives 0.98, heavy. Tuesday 03:00 gives 0.02, quiet.

The two shares and the eight cars are chosen, and must be confirmed with running traffic. A long red light must not make a road "slow". Cars are simulated only in loaded areas near the player. Never say that a road which was not measured is clear or slow. Word demand as about the whole region. When traffic-population-mix provides `observed(section)`, use its waiting vehicles in place of the count.

### Weather

Now comes from environment-state's current outdoor values. No service gives a forecast: weather-system's `forecast()` only knows when a thunderstorm starts or ends. Build one by reading `effectiveAt(t, snapshotOverrides())` for each hour up to the end of tomorrow, and `effectiveTotals(from, through, snapshot)` for amounts, so a changed sky in the settings is respected. `effectiveAt` gives a flat monthly normal for temperature. Take highs and lows from `curve(t)` of temperature-and-comfort, unless the temperature is pinned or the sky was chosen in the settings. Then use the current one. The wording follows Environment Canada, and rows without a source there are chosen.

| Thing said | Rule | Examples |
|---|---|---|
| Sky | One of weather-system's 13 states, from `at(t).state`, while the weather is simulated and not overridden. Otherwise use `sky`, `precipitation` and `rateMmH`: snow below 0.5 mm/h is flurries, from 0.5 steady snow, and with wind from 40 km/h blowing snow | "Steady snow right now." |
| Temperature | Round to a whole degree, −40 to 40. "Minus" below 0, "zero" at 0, "plus" from 1 to 5 | −0.4 is "zero", 5.4 is "plus five", 6 is "six" |
| Wind | Speed in km/h = 3.6 × m/s. Say nothing below 20. Round to 10, up to 90, with one of eight directions it blows from | 5.5 m/s is 19.8, silent. 5.6 m/s is 20.2, "twenty" |
| Wind chill | Only below 0 °C and from 5 km/h. `derive` in temperature-and-comfort gives it: 13.12 + 0.6215T − 11.37V^0.16 + 0.3965TV^0.16. Round, and say −5 to −50 | T −7, V 30 is −15.6, "minus sixteen" |
| Start or end of rain or snow | The hour, if it is within 12 h | "Snow begins around four." |
| Snow | From 2 cm in the period. Steps 2, 5, 10, 15, 20, 25, 30, 40, 50 cm, nearest below | 9 cm is "five or more" |
| Rain | From 25 mm. Steps 25, 30, 40, 50, 75, 100 mm, nearest below | 24 mm is not said |

Wind chill at T −3 and V 20 is −9.0, and at T −40 and V 90 it is −67.7, which is said as "minus fifty or colder". A temperature outside −40 to 40 uses the end value with no claim that it is a record.

### The clip library

| Voice | Clips | Count |
|---|---|---|
| Each of two newsreaders | time 24; first sentences 24 × 2 = 48; places 100; when 6; status 12; clothing 12 colours × 8 = 96; vehicle 12 × 8 = 96; corrections 24; event names 286; "today" or "tomorrow at" every quarter hour 192; weekdays 7; cancelled 1; admission 4; links 12 | 908 |
| Traffic and weather | temperature now, high, low and tomorrow 4 × 81 = 324; sky 26; periods 65; tomorrow's sky 13; wind 64; wind chill 46; start 72; end 72; amounts 15; road states 60 × 3 = 180; road incidents 60 × 6 = 360; closures 16; demand 20; service 6; nearby roads 60; lines and openers 36 | 1,375 |

That is 2 × 908 + 1,375 = 3,191 clips. The 100 places are 60 roads, 30 neighbourhoods and 10 landmarks. The roads are the 15 with moving cars and 45 others in the region, among them the Conestoga Parkway, King, Weber and Victoria. A place with no clip is given as its neighbourhood, and otherwise as "in the region".

The calendar for 2026 to 2036 has 286 different pairs of event name and site, and no new ones after 2026. A table gives each a spoken form, because the data holds names like "warriors mens-ice-hockey vs". A title that uses a living performer's name is spoken as "a concert" at that place. An event with no spoken form is left out and reported once by the audit tool.

| Recordings | Seconds |
|---|---|
| 168 blocks and 12 seasonal versions, 180 × 154 | 27,720 |
| 3,191 clips at an estimated 3 s | 9,573 |
| Standing pieces 4 × 293, service lines 4 × 51 | 1,376 |
| 15 house and community spots of 30 s, 6 promos of 10 s | 510 |
| 16 sweepers of 5 s, 2 identifiers of 10 s, 120 s of music | 220 |
| Sum | 39,399 |

This is 10.9 hours. At the pipeline's 64 kbit/s Opus, or 8,000 bytes a second, it is 315 MB on the server, and a listener loads 28.8 MB an hour. Its MP3 baseline of 96 kbit/s would be 473 MB and 43.2 MB. Nothing loads when tuned elsewhere. The pipeline cuts sound into pieces of at most 4 s, so one encoding is about 10,800 rows, or 8.2 MB at today's 761 bytes a row, before credits. Those rows must never join the manifest inside the main script. They load when the station is first tuned. Block scripts are about 180 × 424 = 76,300 words, the largest part of the work, and need a human editor.

An hour has 15 ad places. radio-ads fills them, in groups of 5, 5 and 5. Until it does, the 15 spots play once an hour each, for causes and services that are true in the game, such as the library and blood donation.

The music is 6 s of opener, 4 s of sounder, four 10 s themes and a 70 s bed that loops at bar lines. When original-music-pipeline exists it supplies them. Until then render them from a written score with VCSL samples. They must not resemble a known station's sound.

## States and edge cases

- **Hold and pause.** While the game is paused or the page hidden, broadcast time stops and nothing is composed. When only the game clock stands still, the desk goes on, with facts from that moment. On resume an item is composed only if S − 12 s is still ahead.
- **Skip or load into the middle of a bulletin.** Save the composed list for the current and the next item. If the saved list matches this item's key, resume at the clock's position. Otherwise play the edition without facts for the rest of the item. Do not compose a new list with facts from later than its start.
- **Skip over many hours.** Compose only the next item. Do not catch up. Stories older than 24 h are dropped.
- **Late.** If composing or publishing misses its time, that item plays the edition without facts, which has the opener, time, standing pieces and close, and is a pure function of H.
- **Another publisher.** If radio-news-and-traffic-reports or local-news-outlet has published for a slot before S − 12 s, the desk does nothing for it. If one publishes between S − 12 s and S − 10 s, theirs replaces ours. After S − 10 s ours stays.
- **Live show or emergency alert.** They win by the dependency's order. A bulletin fully covered by one counts as not aired, so its corrections move to the next. One that was cut counts sentence by sentence.
- **A clip file is missing or fails.** Leave its sentence out while composing if the library already marked it bad. If it fails during play, that sentence is silent, the rest keeps its times, and the clip is marked bad for the session.
- **A block file fails.** The dependency plays the bed for the rest of the block.
- **Several offers of one incident.** Offers with the same `incident` key are one story. It takes its kind, age and delay from the offer of greatest weight, and the union of sources.
- **Too many offers.** Keep at most 64. Drop the lowest score, then the oldest. Never drop one that needs a correction.
- **An offer changes while it is being read.** The bulletin plays on. The correction follows in the next item.
- **Nobody is listening.** The desk still composes, because corrections depend on what was aired. It loads no audio.
- **Midnight, months and clock changes.** Show, set and season use the local time of the hour's start. "Today" means the same Toronto date as the start of the item, so at 23:00 an event at 00:30 is "tomorrow".
- **Restart.** Only the whole set of features restarts, not one module. Dispose of all subscriptions, leases and the contribution. On start, contribute again with the same revision. The log is then the same, and the saved list resumes the current item.
- **Start-up fails.** An exception in `setup` stops every feature and the map. If contributing or loading the library fails, catch it, report it once and leave the station off the dial.
- **Settings.** Captions come from clip text through the dependency. With the radio bus at 0 the station keeps its place.

## Interfaces

### Files

Runtime code goes in `src/things/radio-station-news-talk/`: `thing.ts`, `index.ts`, `schedule.ts` (shows, sets, seasons), `desk.ts` (facts, scores and composition, pure), `traffic.ts` (samples), `weather.ts` (wording), `parts.ts` (chunk provider) and `library.ts` (clip records). Tools go in `tools/things/radio-station-news-talk/`: `render.mjs` for reference recordings, `audit.mjs` and `check.mjs`, which takes a milestone number. Scripts are text files in `scripts/` beside the tools, one per block. Test pure rules in `tests/radio-station-news-talk.test.mjs`.

Require radio-broadcast-system, game-clock, events-calendar, weather-system, environment-state, sound-asset-pipeline, voice-pipeline, localized-text-system, personality-traits, save-state, navigation and temperature-and-comfort. The first has a spec and no code, and must be built before this item. original-music-pipeline is not required in code, because a missing ID stops start-up.

### Small additions to radio-broadcast-system

The dependency's `Contribution` picks a pool from the hour's number, not the time of day, and its `Bulletin` type is not described. Add these optional fields. A station that leaves them out must keep exactly the same log.

```ts
interface Contribution{
 // …existing fields
 programme?:(hour:number)=>readonly Track[]  // pure; replaces pool H mod K for this hour
 band?:readonly [number,number]              // Hz, narrows every receiver's own band
}
type Bulletin=Readonly<{language:string,frames:number,
 parts:readonly Readonly<{assetId:string,at:number}>[]}>  // frame offsets, in order, no overlap
```

`programme(hour)` returns the 21 tracks of the set, with the seasonal asset already chosen. `artist` holds the topic and `title` the show and topic, so "now playing" reads well. The audit calls it for the 8,784 hours of 2028, needs at least 2,470 + 506 = 2,976 s in each answer, and gets 21 × 154 = 3,234 s. 

`parts.ts` offers the same `count`, `chunk(index, signal)` and `dispose` as an audio lease, so every receiver plays a bulletin from the station's stream like any other item. It leases the clips that touch the wanted 4 s, decodes them and copies them into one mono chunk of 192,000 frames, 768,000 bytes. It holds two chunks, 1,536,000 bytes, and at most two decoded clips of the same size, so 3,072,000 bytes at most. That equals one stereo stream. Prepare the first two chunks between S − 10 s and S. `publish` must accept a slot of kind `news`, `report` or `speech`, the last for round-ups.

If radio-broadcast-system already has a different shape, adapt to it. If bulletins can hold only one asset, read them through voice-pipeline's `radio` route, connected as `radio-station-news-talk`. Then they are heard only at the strongest receiver, and check 7 must be reported as failed.

### Addition to sound-asset-pipeline

That service reads only its bundled manifest, scans and copies all of it at each `lookup`, and approves nothing today. [radio-station-country](radio-station-country.md) asks for `adopt(owner, manifest, credits)`, which adds a checked second catalogue. If it is missing when milestone 1 starts, build it here with a lookup by ID. Use scope `programme:talk-570`, category `speech` and bus `radio`. Bus `speech` would need timing data and its smaller pool. Until people have listened, `pack` serves the clips on `?qa` pages without the manifest.

### Service

```ts
type Fact=Readonly<{id:string,incident:string,kind:StoryKind,at:number,
 place?:string,point?:Point,sources:readonly ('witness'|'victim'|'police'|'official'|'outlet')[],
 status?:string,garment?:[string,string],vehicle?:[string,string],minor?:boolean}>
interface Newsroom{
 offer(owner:string,fact:Fact):Result          // same id replaces
 withdraw(owner:string,id:string):Result
 next(slotStart?:number):Script|undefined      // composed sentences with fact IDs
 aired(from:number,to:number):readonly Aired[] // sentences that were broadcast
 show(hour:number):Show                        // show, set, host voice keys
 windows(hour:number):readonly [number,number][] // spans a live show may claim
 subscribe(owner:string,fn:(event:NewsEvent)=>void):Dispose // 'composed','aired','corrected'
}
```

`windows` returns the parts of the hour between news, reports and breaks, in seconds: 310–623, 843–1,315, 1,375–1,842, 2,062–2,534, 2,594–3,061 and 3,281–3,600. A call-in show claims only these. `offer` refuses an unknown kind, a time in the future and an empty list of sources, and it says which. `place`, `status`, `garment` and `vehicle` are keys of recorded clips, not text. An unknown key or field is dropped before anything is kept, and an unknown place falls back to the neighbourhood of `point`.

### Sources today

| Source | Use |
|---|---|
| events-calendar `list`, `operations`, `restrictions` | Today, the week ahead, cancellations, closures |
| environment-state, weather-system, temperature-and-comfort | Weather and storm stories |
| `traffic.cars` in `src/traffic.ts`, with each car's `lane.line.name` and `velocity` | Slow roads. Read it through `navigationTraffic.get(ctx.people)` from `src/things/navigation/thing.ts`, which `src/main.ts` already fills |
| `src/response.ts` cases at the University of Waterloo station | See below |

The station case adapter reads `ctx.people.station.cases` once a second and changes nothing. The case is a shove that two waiting people may see or hear.

| In the case | Offer |
|---|---|
| Report `contact`, a witness saw the shove | A scuffle, source `witness` |
| Report `assault`, the officer saw a second shove | The same scuffle, source `police` added |
| State `custody` | An arrest, source `police` |
| Report `returned`, the owner has the bag again | Something returned, source `victim` |
| Reports `heard`, `runner`, `correction` | Nothing |

Taking the bag makes no report, so this source never offers a theft. `correction` only takes back `runner`, which was never on air, so nothing is withdrawn. All offers of one case share one `incident` key, made from the case index and the time of the first offer. A report's `time` is in seconds of play, not a date. On first sight use the clock's instant − (`station.now` − `time`) × 1,000, and keep that. After a reload a case is `quiet` again unless custody or its return was saved. Then the game may make old notes again, so continue the saved incident of that case and offer each kind once. The place is always "near the University of Waterloo station". Never take a name, or whether the player was involved.

### Hooks for dependants

| Item | What it uses |
|---|---|
| radio-news-and-traffic-reports | `offer`, or `publish` on the station's slots, which wins; the weather and traffic wording |
| radio-talk-shows | `windows`, `show` for the host's voice key, `aired` for topics to call about, and the station's `live` |
| local-news-outlet, news-outlets | `offer` with source `outlet` |
| incident-scenes, collision-handling, transit-disruptions, severe-weather-events, construction-projects-and-detours | `offer` and `withdraw` |
| elections-and-council, simulated-local-sports-results, closures-and-snow-days | `offer`; each adds its own recorded first sentences with its kind |
| radio-ads | The station's 15 ad places; it retires the house spots |
| reputation-and-gossip, phone-social-network | `aired`, for residents who heard it |
| radio-and-recording-studios, strand-journalist | `next` and `show`, for a visible studio or a story |

### Saving

Save version 1: up to 64 facts, the two composed lists by clip ID, up to 64 aired facts of the last 24 h, and the event IDs kept for cancellations. Let `accepts` take any plain object and trim it on load, because a record it refuses is kept as it is and nothing new is saved. Do not save traffic samples, logs or positions. If a saved clip ID is no longer in the library, leave that sentence out.

### Existing code affected

Change `src/main.ts` only by a `talkQA` getter on `walk`, beside `mixQA`. Read `src/traffic.ts`, `src/traffic-hours.ts` and `src/response.ts` without changing them. The two additions touch radio-broadcast-system's `log.ts`, `stream.ts` and its audit, and `adopt` touches sound-asset-pipeline. Rerun radio-broadcast-system's milestone 5 checks and the pipeline's tests, and report the results. Run `npm run check` and `npm test`.

## Coverage

- **Both cities.** The station is heard at every receiver radio-broadcast-system provides in Waterloo and Kitchener. Shop defaults by trade do not include 570, so shops play it only through the preset of the person on duty.
- **Listeners.** Supply core ages 40 to 75, language English, peak hours 05–09 and 15–18, and the tags `early-bird`, `punctual`, `gossipy`, `suspicious`, `old radios` and `scanner listening`, which are existing traits and hobbies. All are chosen. Of today's 2,493 people, 971 are in the core ages and 444 more are within 10 years.
- **Reported area.** Events cover all sites of the calendar. Slow roads cover only loaded parts of 15 named roads in Waterloo. Kitchener's roads are reported for closures and offered incidents until it has moving traffic.
- **All hours.** Every hour, clock change and leap day has a show, a set and a full hour.
- **Languages.** The station speaks English. On-screen names go through localized-text-system.
- **Rights and review.** The audit tool lists each clip with owner, licence, voice consent, model if any, and its review marks. All must be present for release. Only a person can do one step: listen and sign the words, timing and voices of the 180 blocks and a chosen sample of 320 sentence clips, one in ten. Until then `talk-570` is not on the released dial.

## Art direction

This item draws nothing in the world. Its look is limited to text: the dial shows "570 AM" and "Grand Valley Talk", and "now playing" shows a show and a topic, for example "Open Line · Roundabouts". Do not add a logo, and do not use the old station's name, letters or colours.

It sounds like a small station that is proud of its town. News is dry and exact. Hosts are warm and specific, and humour comes from people caring too much about small things. No shouting, no sound effects over people, and no parody of a real host.

## Milestones

```json
[
 {"title":"Hear an hour of Open Line on 570","goal":"Contribute the station with its fixed hour, AM sound, sweepers, spots and 42 call-in blocks in reference voices, so any radio joins the same conversation at the clock's position."},
 {"title":"Read the news at the top of the hour","goal":"Compose five minutes of complete recorded sentences from the calendar and the weather, fill the rest with standing pieces, and play it at every receiver from one stream."},
 {"title":"Give traffic and weather six times an hour","goal":"Add the five one-minute reports with closures, measured slow roads, demand, current weather and service lines, and say nothing about roads that were not measured."},
 {"title":"Report incidents fairly, and correct mistakes","goal":"Accept and withdraw facts from other items, score them, hold crimes for 30 minutes, protect identities, stand aside for other publishers and air corrections in the next bulletin."},
 {"title":"Run the full week of shows and the night","goal":"Add the news programme with its round-ups, the neighbours show, sports talk, the seasonal versions, the schedule and the night replays, with no repeat in the next hour except when clocks go back."},
 {"title":"Reach both cities, prove the hooks and prepare release","goal":"Supply listener tastes, exercise every hook, complete the rights and review lists, survive restarts and faults, and meet the time and memory limits on a busy street."}
]
```

## Acceptance checks

None of these checks has been run, because the feature does not exist. The expected values come from node scripts over the calendar data and the rules, not from the game.

### Shared setup

Use the shared setup, poses and `walk.radioQA` controls of [radio-broadcast-system](radio-broadcast-system.md): Chrome with Metal at 960 × 540, pixel ratio 1, `?qa`, seed 12345, sound on, and `walk.things.ready` awaited. The poses are B-in, B-out, S and L with their wide cameras. Skips only go forward, so load a new page one minute before an earlier time. Judge positions against `radioQA.read()`. Allow ± 0.25 s for a position and ± 0.005 for a gain. The catalogue revision is the text `1`. Until milestone 5 every hour is Open Line, with set a in even local hours and set b in odd ones, which leaves hour 499361 unchanged.

This item adds `walk.talkQA`, on local `?qa` pages only:

- `pack('flat')` loads generated tones in which every sentence lasts exactly 3.0 s, except the 2 s time. Openers, closes, standing pieces and service lines have the lengths in this spec. `pack('reference')` loads the Kokoro recordings.
- `only(sources)` limits the desk to a list of `calendar`, `weather`, `traffic`, `offers`.
- `outlook({later, low, high, tomorrow, start, end, amount})` replaces the forecast. A field left out is not spoken. `roads(rows)` replaces measured traffic with rows of road, share and number of cars.
- `offer(fact)`, `withdraw(id)` and `compose(slotStart)` call the service. `compose` does not publish.
- `fail(clip)`, `late(seconds)` and `read()`. `read()` gives the show, set, block, composed list with start times, aired list, samples, bytes and last compose time.

Wait on the events `composed` and `aired`, not on a delay. "Pins W" means `radioQA.weather({celsius: -7, wind: [5.893, 5.893], precipitation: 'snow', rateMmH: 1, sky: 'Snow'})`. The wind is 8.333 m/s, or 30 km/h, from the north-west. Use the flat pack unless a check says otherwise.

### Checks

1. Milestone 1, player view at B-in. Place a `shop` receiver on `talk-570` at (231.797, −701.777), at ear height. Skip to 2026-12-19 12:20:10 in Toronto, which is 1,210 s into hour 499361. Expect block 5 of set line a, `20.line`, at 1,210 − 1,156 = 54 s, frame 2,592,000, in chunk 13 at 2 s in. Expect gain 0.50 and a band of 100–7,000 Hz. The blocks of the hour must be 03, 04, 02, 11, 20, 17, 21, 01, 08, 10, 14, 09, 06, 07, 15 and 13.
2. Milestone 1, wide view at B-out with the same receiver, door shut. Expect 0.50 × 2 / 8 × 0.5 = 0.0625. The image must match one taken with the receiver off, apart from the caption. Then call `fixture(3)`, sit in the SUV at S and tune to 570. Expect gain 0.80, 80–7,000 Hz, and equal samples left and right. From 107.5, one press of the full stop key must give Off and the next 570.
3. Milestone 1, edge case at B-in. Build every hour of 2028. Expect the table of the fixed hour each time, 16 blocks, 6 s of bed and a sum of 3,600 s. Compare hour 499361 before and after a reload and expect the same log. Compare one hour of `hits-915` with and without the two additions to the dependency and expect no difference. Give the audit a block of 128 s, one without rights and one at −18.9 LUFS, and expect three refusals.
4. Milestone 1, by listening with the reference pack in the SUV at S, for one full hour. Note each caller, any cut word, any joined sentence and whether each block makes sense when joined at 60 s. This does not count as the release review.
5. Milestone 2, player view at B-in, in a new page at 2026-12-29 07:59:00 with the receiver from check 1, pins W, `only(['calendar','weather'])`, and `outlook` of overcast later, low −9, flurries tomorrow and high −4. Expect the list to be composed at 07:59:58 and the news at 08:00:10. Today must read Wonders of Winter, 4 × (1 − 9/24) = 2.50, then Rangers against Guelph, 3 × (1 − 11/24) = 1.625. The scores at the exact compose time are lower by under 0.001. The week ahead must read New Year's Eve only.
6. Milestone 2, in the data of check 5. Expect opener 6.0, time 2.0, today 4 × 3 + 3 × 0.35 = 13.05, week ahead 2 × 3 + 0.35 = 6.35, weather 8 × 3 + 7 × 0.35 = 26.45 and close 4.0. Those six sections last 57.85 s and their five pauses 4.0 s, 61.85 s in all. 238.15 s are left. Group (499597 + 20816) mod 4 = 1, B, must give all its pieces but those of 20 and 35 s, 293 − 55 = 238 s. The bed takes 0.15 s. The traffic section is absent because its source is off.
7. Milestone 2, wide view at L, with receivers on 570 at `clear(8)` and in `car(4, 1, 'talk-570')`, during the news. Expect gains of 0.125 and 0.45, a frame difference of 0, one stream and at most 3,072,000 bytes for the bulletin. The image must show no new object.
8. Milestone 2, edge case at B-in. With the setup of check 5, skip from 08:01:00 to 08:03:00 and expect the same list to go on at 170 s. Call `walk.things.flush()`, load a new page at 08:02:30, skip to 08:03:30 and expect it again from the save. In a new browser profile do the same and expect the edition without facts: 6 + 2 + 4 + 2 × 0.8 = 13.6 s, then 273 of 286.4 s filled by all pieces but the 20 s one. Expect the same edition from the start with `late(2.1)`, because 07:59:58 + 2.1 s is after 08:00:00. Fail one clip during play and expect 3.0 s of silence and no other change.
9. Milestone 3, player view in the SUV at S, at 2026-12-19 12:09:30, pins W, `only(['traffic','weather'])` and `roads([])`. Expect report 1 at 12:10:23. It has the sounder 4.0, demand "steady" 3.0, sky, temperature, wind and wind chill 13.05, close 2.0 and pauses 1.5, 23.55 s in all. 36.45 s are left, and group (5 × 499361) mod 4 = 1, B, gives 6 + 9 + 10 + 11 = 36 s. The bed takes 0.45 s. The words must be steady snow, minus seven, north-west at thirty, and minus sixteen.
10. Milestone 3, wide view at S. Repeat with `roads` of University Avenue West 0.80 with 12 cars, Erb Street West 0.60 with 9, Columbia Street West 0.50 with 10 and Westmount Road North 0.90 with 7. Expect "stopped", then "slow", and nothing about the other two. Traffic is 3 × 3 + 2 × 0.35 = 9.70 s, the total 30.25 s, 29.75 s are left, and 8 + 10 + 11 = 29 s are filled. The image must show the SUV and the street, unchanged.
11. Milestone 3, edge case, in data. Pass the weather rule −0.4, 0.5, 5.4 and 6 °C and expect "zero", "plus one", "plus five" and "six". Pass 5.5 and 5.6 m/s and expect silence and "twenty". Pass T 0 with V 30 and expect no wind chill. Pass 1.9, 2, 9 and 15 cm of snow and expect nothing, two, five and fifteen. Demand of 0.2499, 0.25, 0.4999, 0.50, 0.7999 and 0.80 must give quiet, light, light, steady, steady and heavy. For closures use the real calendar on Saturday 2026-06-13, when Open Streets closes both Willis links until 19:30:00. Reports 1 and 2 of hour 19 must say once that Willis Way is closed, report 3, composed at 19:30:30, that it has reopened, and report 4 nothing. Cancel Wonders of Winter in a test calendar with `register` and expect one story of weight 5.
12. Milestone 3, player view at L with real traffic, for ten minutes at Tuesday 17:00 and again at 03:00. Log the stationary share of each named road every 10 s with the lamp state beside it where `walk.junctionQA` covers the junction. Compare each road called slow or stopped with an image of that road. Expect at 03:00 no road to be named. If an ordinary red light passes 0.50, raise the limit, record the new value and its data, and run this again.
13. Milestone 4, player view at B-in, at 2026-12-19 12:59:00 with `only(['offers'])`. Offer a crash with injuries on King Street at 11:00:00, with a vehicle; a theft at 12:35:00; and a scuffle at 10:00:00, all from a witness. At 12:59:58 the scores are 6 × (1 − 7,198/86,400) = 5.500 and 2 × (1 − 10,798/86,400) = 1.750. The theft is 1,498 s old and must be held. Expect five and four sentences, 16.40 + 0.35 + 13.05 = 29.80 s. The total is 6 + 2 + 29.80 + 4 + 2.4 = 44.20 s, 255.8 s are left, and group A without its 38 s piece fills 255 s.
14. Milestone 4, continuing in the wide view of B-in. Withdraw the crash at 13:05:00. Report 1 at 13:10:23 must begin with its correction after the sounder, and no later item may repeat it. The theft is then 2,111 s old when composed and scores 2.93 against 1.74 for the scuffle, so its first sentence is the top story. The theft must be read in the news at 14:00:10. Offer a robbery and withdraw it before it is aired, and expect no trace. The image shows only the caption of the correction as a difference.
15. Milestone 4, edge case, in data. Offer facts with ages of 1,799 s and 1,800 s and expect one held and one read. An age of 24 h must not be read. Offer 65 facts and expect the lowest score to be dropped. Offer one with a resident's name, one with a home address and one with no source. Expect the name and the address not to appear in any sentence or save, and the third to be refused. Publish a test bulletin as `radio-news-and-traffic-reports` 13 s, 11 s and 9 s before a slot. Expect theirs, theirs and ours.
16. Milestone 4, player view at the University of Waterloo station, `only(['offers'])`. Go to (44, −425, −0.65, 0.19), as `tests/custody-play.mjs` does. Set the residents' places from `tools/world/findings/spec-perception/station.json` and expect the offer "push". Push once. Witness A sees it and the case is `queued`. Wait at the same spot for the officer, who comes in a passing Ring Road car, and push again when the state is `contact`. A press before that would take the bag. Stand still until `custody`. Expect a scuffle and an arrest with one `incident` key, and no theft. Nothing may be read until 1,800 s after the arrest. After a skip past that, expect one arrest story at that place with no name and no mention of the player. In a new page add only a `heard` report with `walk.response.report` and expect nothing. Expect no second story after a flush and reload during custody.
17. Milestone 5, player view at S. Load at 2026-12-29 08:12:00, in hour 499597, with First Thing and set b. The blocks must be 26, 42, 32, 24, 39, 37, 40, 23, 33, 41, 34, 35, 29, 36, 38 and 28. Block 32 is third, from 843 s (08:14:03), and is "The day so far". Offer a fire at 07:00 and expect a composed round-up of 154 s there. In a second page with no story expect the evergreen recording. At 08:20:00, 1,200 s, expect the fifth block, `39.desk`, at 44 s.
18. Milestone 5, wide view at L with a receiver at `clear(8)`. On the same Tuesday visit 09:00, 12:00, 18:00 and 21:00. Expect Open Line set a, Neighbours, Overtime set a, and The Night Shift with set line a. The 21:00 hour must begin 16, 10, 06, 03. Dial text and captions must name the right show each time.
19. Milestone 5, edge case, in data. Over 2028 expect 1,820, 1,098, 1,522, 1,310 and 3,034 hours by show, no neighbouring blocks with one topic, and exactly one hour that shares a block with the hour before, 01:00 for the second time on 5 November. On 7 November 2027 expect the first 01:00 to begin 40, 36, 27 and the second 36, 27, 24, both of neighbours b. An hour starting at 23:00 on 31 March 2027 must take cold versions and one starting at 00:00 on 1 April warm ones.
20. Milestone 5, by listening with the reference pack. Hear one hour of each show. Note any date, score, price, forecast, closure or real person mentioned in a recorded block, and expect none. Run a text search of the scripts for the same.
21. Milestone 6, player view in the SUV at S and then at a kitchen through `go('RSH-kitchen')`. Pass the taste rule a person of 50 with `early-bird` and `punctual`, and expect 3 + 6 + 2 = 11 at 08:00 and 9 at 13:00. Expect ages 40 and 75 to give 3 points, 39 and 85 to give 1, and 29 and 86 to give 0.
22. Milestone 6, wide view at L. Call every hook in the table once from a test owner. Claim live shows in all six `windows` of an hour and expect the news and all five reports to be heard in full. Then withdraw an aired fact before report 2, claim a show across that report, and expect the correction in report 3.
23. Milestone 6, edge case at B-in. Restart with `walk.things.flush()`, `stop()` and `await restart()` during the news, during a report and between S − 12 s and S. Expect the same list to resume each time, no second voice, no leaked lease and one contribution. Make the library load fail and expect every other feature and the map to start. Run the audit without reference voices and expect the station off the dial with a list of clips lacking a review.
24. Milestone 6, performance at S with the busy setup of radio-broadcast-system's last check, for 120 s that include a report. Composing must take at most 4 ms, traffic sampling at most 0.10 ms on average per update, and the module's update at most 0.05 ms on average otherwise. Decoded bulletin audio must stay at or below 3,072,000 bytes and the total within the dependency's 12,288,000 steady and 15,360,000 peak. Compare whole-frame time with the station on and off in the same run. With the station off for 5 s it must hold 0 bytes. The limits are chosen.

## Out of scope

- The clock, dial, receivers, tuning, static, captions display and overrides, which belong to radio-broadcast-system, and the wheel, which belongs to radio-station-wheel.
- Bulletins on music stations and deeper news reporting: radio-news-and-traffic-reports.
- Live calls from residents, calls by the player, the advice show and talk after games: radio-talk-shows. Match commentary: sports-broadcasts. Results: simulated-local-sports-results.
- Advertisements, apart from the 15 house spots: radio-ads.
- Newspapers, websites and their reporters: local-news-outlet, news-outlets and job-newspaper-reporter. Television: television-channels.
- Causing events. The desk never creates a crash, a closure, a crime, a vote or a score. Those belong to the owners named under Hooks.
- Emergency alerts: emergency-alerts.
- The studio, its staff and jobs there: radio-and-recording-studios.
- Speech made while the game runs, copies of real voices, and other languages on this station.
