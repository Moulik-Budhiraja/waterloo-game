# Original country station

## Summary

A country station plays at 106.7 on every radio in the game. It has 36 original songs by 12 invented acts, 21 modern and 15 in older styles. A laid-back host named Arlo Wideman talks between them, and farm ads, truck ads and community announcements fill the breaks. The station is on in a large share of the pickups that pass, and in the player's own pickup when it first starts. A job-site radio hangs on the scaffold at the Mathematics 4 site and plays the same bar of the same song as every car. All of it is content and small rules on top of radio-broadcast-system, which owns the clock, the hourly log and the receivers.

## References

All pages were read on 24 December 2026. No footage was watched and no recording was heard. Every timing and level that describes feel is therefore marked chosen.

- [CIKZ-FM, Wikipedia](https://en.wikipedia.org/wiki/CIKZ-FM), edited 7 July 2026. The region's country station is at 106.7 MHz. Take the frequency and the format, and none of its names, slogans, hosts or sounds.
- [Posting for an on-air host and music assistant at the same station](https://jobs.rogers.com/job/Kitchener-On-Air-HostMusic-Assistant-Country-106_7-ON/1349202800), now filled. Take a single host. No schedule was found, so the day parts below are chosen.
- [Radio stations in GTA V, GTA Wiki](https://gta.wiki/w/Radio_Stations_in_GTA_V). Its country station has one host and 18 listed songs, and it is the only station in the default group for country vehicles. It also says that one building's speakers do not match the broadcast in cars. Take the host and the vehicle link, not the mismatch.
- [Region of Waterloo census bulletin on agriculture](https://www.regionofwaterloo.ca/media/j53oaeaj/133459-census-bulletin-2021-agriculture_access.pdf), 2021 census. The region has 1,409 farms. Cattle farms are 510, oilseed and grain 304. The average farmer is 52, and 29 farms have robotic milkers. Take the farm-ad subjects and the core ages.
- [City of Waterloo noise bylaw 2025-028](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/noise-bylaw/), in force 1 June 2025. Loud devices are restricted from 17:00 to 07:00 in living areas, and construction equipment from 19:00 to 07:00, on Sundays and on holidays. [City of Kitchener noise page](https://www.kitchener.ca/bylaws-and-enforcement/noise-complaints-and-exemptions/). Construction noise is allowed from 07:00 to 19:00 every day. Take the outer limits for job-site radios.
- [Nielsen on country listeners in Canada](https://www.nielsen.com/insights/2016/canuck-cowboys-a-look-at-country-music-fans-in-canada/), September 2016. Canadian country fans are 97 percent more likely than others to be over 55, and 10 percent more likely to value the host. Take both.
- [Hit Songs Deconstructed on country in early 2023](https://www.hitsongsdeconstructed.com/hsd_wire/country-surged-to-tie-pop-for-the-most-top-10s-among-all-genres-in-q1-2023/). Country songs in the American top ten mixed in pop and rock, often with lap steel. A search summary of the site gives an average introduction of 15 s. Take both for the modern songs.
- [Rocky Mountain Radio's Gravel Road channel](https://streema.com/radios/Rocky_Mountain_Radio_Gravel_Road). A Canadian internet country channel already uses the name that radio-broadcast-system pencilled in, so the station gets a new name below.

In this repository, voice-pipeline, sound-asset-pipeline, game-clock, events-calendar and resident-model have live code. radio-broadcast-system has a spec and no code. original-music-pipeline, vehicle-catalogue, radio-ads, fictional-vehicle-makes, trades-and-construction-crews and construction-projects-and-detours have only wishlist entries. The code already lists `radio-station-country` as a voice consumer. There is no country music, cleared speech, pickup body or radio prop. `src/construction.ts` builds the Mathematics 4 site, which stays unchanged. This item deletes nothing.

## Player experience

The player gets into a car, presses the station key and lands in the second verse of a song about a tape measure left in a dead father's toolbox. The singer is close and dry, and the steel guitar answers each line. The song ends on its own last chord. Arlo comes on, a slow and friendly older voice, and says whose song that was and that the dog has been in the rain gauge again.

A pickup idles past with its window down and the same song playing. On a weekday morning the player walks along the fence at the Mathematics 4 site and hears the song again, thin and boxy, from a battered radio hung on the scaffold rail. The player's own car, parked with its door open, is on the same word. At 15:30 the site radio stops.

In a good version songs differ in tempo, singer, era and subject, and the ads are funny because they are specific. A bad version has one drum loop and one voice, a host who reads out facts, jokes a farmer would hate, a song cut off for an ad, or two radios a beat apart. A song without a proper vocal must never reach the dial as a stand-in.

## Behaviour and numbers

### Name and identity

The station ID stays `country-1067` and the frequency stays 106.7. The display name becomes **The Back Concession**, after the numbered concession roads of rural Ontario. One web search on 24 December 2026 found no station with that name. The format is `music`, the language is English, and the calls on air are "The Back Concession" and "one-oh-six seven". Never say the word pair "Country 106.7".

Before release, search every station, act, song, host and advertiser name on the open web, in a music catalogue and in the Canadian trademark register. Record the date and result of each search in `names.json`. A live radio station or a performing act with the same name forces a new name. A song title may match an older song, because titles are often shared, but the words and tune may not.

### The 36 songs

Modern means the arrangement belongs to the 2010s or 2020s, and classic means the 1950s to 1980s.

|ID|Title|Act|Era|Lead|BPM|Metre and key|Length|Subject|
|---|---|---|---|---|---|---|---|---|
|quill-taillights|Say It to My Taillights|Tamsin Quill|2020s|woman|132|4/4 E|3:15|Leaving a man who only apologises in driveways|
|quill-half-a-tank|Half a Tank of Home|Tamsin Quill|2020s|woman|84|4/4 G|4:07|Driving back for a funeral and staying a week|
|quill-porch-light|Porch Light Math|Tamsin Quill|2020s|woman|76|6/8 D|3:53|Counting the houses still lit on a road|
|kerr-good-boots|Mud on the Good Boots|Hollis Kerr|2020s|man|104|4/4 A|2:53|A wedding held one field too far from the road|
|kerr-co-op|Last Call at the Co-op|Hollis Kerr|2020s|man|96|4/4 C|3:26|The coffee machine in a closing farm store|
|kerr-two-lanes|Two Lanes and a Reason|Hollis Kerr|2020s|man|116|4/4 D|3:42|Taking the long way to see someone|
|silos-east-field|You Take the East Field|Twin Silos|2010s|duet|72|4/4 F|4:23|Siblings splitting a farm without a fight|
|silos-swallow|Barn Swallow|Twin Silos|2010s|duet|92|4/4 G|3:33|Someone who leaves each fall and comes back|
|silos-snow-day|Snow Day Saturday|Twin Silos|2010s|duet|124|4/4 A|2:44|A storm on the one day nobody minds|
|dietrich-truck|This Truck Knows the Way|Wes Cole Dietrich|2020s|man|100|4/4 E|3:49|A truck passed down three times|
|dietrich-overtime|Overtime|Wes Cole Dietrich|2020s|man|138|4/4 Bm|2:59|A crew racing the first frost|
|dietrich-tape|Dad's Old Tape Measure|Wes Cole Dietrich|2020s|man|68|4/4 C|4:38|Pencil marks found inside a toolbox|
|hatch-sugar-shack|Sugar Shack Road|Delphine Hatch|2010s|woman|112|4/4 G|3:10|First warm day of sap season|
|hatch-weekend|Not Your Weekend|Delphine Hatch|2010s|woman|128|4/4 F♯m|2:48|Shared custody, sung without self-pity|
|hatch-gate|Leave the Gate Open|Delphine Hatch|2010s|woman|80|4/4 D|4:08|A parent whose child has moved to the city|
|nine-gravel|Gravel in My Blood|Concession Nine|2010s|men|144|4/4 Em|3:22|Four brothers and one quarry|
|nine-friday|Friday on the Grand|Concession Nine|2010s|men|108|4/4 A|3:38|Canoes on the river after work|
|nine-hard-hat|Hard Hat Halo|Concession Nine|2010s|men|120|4/4 D|3:29|The careful foreman everyone teased|
|sunny-cooler|Cooler on Ice|Sunny Pettapiece|2020s|woman|118|4/4 G|2:42|A tailgate party with nothing else planned|
|sunny-boots-off|Dance With Your Boots Off|Sunny Pettapiece|2020s|woman|126|4/4 C|3:04|Kitchen dancing with a sleeping baby upstairs|
|sunny-traffic|Long Weekend Traffic|Sunny Pettapiece|2020s|woman|102|4/4 E|3:19|Falling in love at four kilometres an hour|
|stroh-jukebox|The Jukebox Owes Me One|Eldon Stroh|1960s|man|112|4/4 A|2:35|A machine that kept playing the wrong song|
|stroh-combine|Crying in the Combine|Eldon Stroh|1960s|man|88|4/4 D|2:56|The only private place on a farm|
|stroh-chair|One Chair Too Many|Eldon Stroh|1960s|man|96|3/4 G|3:13|Setting the table by habit|
|fretz-dog|I Kept the Dog|Bobbie Jean Fretz|1970s|woman|124|4/4 E|2:46|A very fair divorce|
|fretz-dishwater|Dishwater Blue|Bobbie Jean Fretz|1970s|woman|78|4/4 C|4:00|A window over a sink|
|fretz-recipe|Mother's Recipe for Leaving|Bobbie Jean Fretz|1970s|woman|90|4/4 F|3:44|Instructions on the back of a recipe card|
|vansickle-chicken|Chicken Supper Swing|Rudy Vansickle and the Pit Boys|1950s|man|168|4/4 B♭|2:30|A church supper that runs out of chicken|
|vansickle-thursday|Two-Step Thursday|Rudy Vansickle and the Pit Boys|1950s|man|176|4/4 F|2:21|The best night at the hall|
|vansickle-rag|Elevator Road Rag|Rudy Vansickle and the Pit Boys|1950s|none|200|4/4 A|2:15|Fiddle, guitar and steel instrumental|
|harrow-thunder-bay|Eighteen Hours to Thunder Bay|Clem Harrow|1970s|man|108|4/4 E|4:54|A long haul told by its fuel stops|
|harrow-logbook|Logbook Lies|Clem Harrow|1970s|man|116|4/4 Am|3:35|What a driver writes down and what he did|
|harrow-weigh|The Weigh Station Waltz|Clem Harrow|1970s|man|84|3/4 D|4:05|Two drivers who meet twice a month|
|fencerow-bridge|The Bridge at the Bottom of the Hill|The Fencerow Sisters|1980s|women|86|4/4 G|4:18|An old covered bridge and who met there|
|fencerow-july|Hymn for a Dry July|The Fencerow Sisters|1980s|women|70|4/4 C|4:32|Neighbours waiting for rain|
|fencerow-quilt|Quilt on the Line|The Fencerow Sisters|1980s|women|110|4/4 D|3:28|Reading a family's history off the wash|

Everything in the table is chosen, and the lengths were tuned with the script below. Each file has exactly its length × 48,000 frames, including the tail of the last chord and at most 0.5 s of silence at each end.

The 36 lengths add up to 7,454 s, or 2 h 4 min 14 s. The shortest is 135 s and the longest 294 s, inside the broadcast limits of 129 to 506 s. The mean is 207 s.

**Arrangement of modern songs.** Use drums, bass, two electric guitars, acoustic guitar and lead vocal with one harmony. Add at least one of pedal or lap steel, banjo, mandolin or fiddle in every song, so that a listener knows the format within the first 15 s. At most four of the 21 may use programmed drums. None may use a rapped verse. The voice enters after 6 to 16 s.

**Arrangement of classic songs.** Use drums or slapped bass, upright or simple electric bass, acoustic rhythm guitar, steel and either fiddle or piano. The voice enters after 3 to 12 s. Give each era its own recording character with offline processing of the master: 1950s mono with a band of 80 to 8,000 Hz, 1960s narrow stereo up to 11,000 Hz with a plate reverb of about 1.8 s, 1970s dry stereo up to 14,000 Hz, and 1980s full band with a longer reverb of about 2.4 s. These bands are chosen. Add no crackle, because a station plays clean copies.

**Variety.** No two songs may share a drum pattern, a chord loop with its rhythm, a main riff or a chorus melody. The 12 acts need at least eight different lead voices, and an act's voice never changes.

**Words.** Lyrics are original and fit for daytime radio. They contain no real business, no living person, no brand and no slur. "Friday on the Grand" may name the river. Drinking may appear, but no song praises driving after it. Every song has a timed lyric sheet, which also supplies its captions.

**Vocals.** A sung lead must come from a performer whose session and grants are recorded, or from licensed singing synthesis whose grant covers released output. No human voice may be cloned without that person's written grant. If neither source is available, build the song with its instruments and a guide vocal, mark it `rehearsal`, and keep it on `?qa` pages only. One song in rehearsal holds the whole station off the dial.

### How the lengths were tested

radio-broadcast-system deals the songs into K pools and fills each hour from one pool. A Node script written for this spec applies those rules to the lengths above, outside the game. The result is K = 2, with pools of 18 songs each, 3,728 s and 3,726 s long. A pool needs 3,456 s.

For catalogue revision `1`, over all 8,784 hours of 2028, the script gives:

- No hour leaves more than 19 s of the 2,950 s programme unused, against a limit of 45 s in 99 percent of hours. The mean is 2.5 s.
- 13 to 15 songs play each hour, always at least three of them classic. Modern songs are 60 percent of plays.
- The least played song has 2,654 plays and the most played 4,392, a range of 0.78 to 1.29 times the mean of 3,405.
- The longest wait for any song is 28.3 h, and the median wait is 2.1 h.

An earlier set of lengths also passed the broadcast audit but played one song only 53 times in the year. This item therefore adds its own test: in a full year every song must have between 0.6 and 1.4 times the mean number of plays. The limits are chosen to sit just outside the measured range. Run the test again if any length changes.

### Hour by hour

The hour belongs to radio-broadcast-system: identifier 10 s, news 120 s, three breaks of four 30 s items, links of 15 s, sweepers of 5 s and a closing bed. This item chooses which clip fills each slot. H is the hour number, floor(UTC milliseconds / 3,600,000). All choices use only H, the slot, the neighbouring songs, the season and the calendar, so every radio agrees.

| Slot | Clips | Rule |
|---|---|---|
| Identifier | 5 | H mod 5 |
| Sweeper i, from 0 | 17 | (8H + i) mod 17 |
| Links 1, 3, 5 and 7 | 72 | Back-announce the song just heard, take (floor(H / 2) + floor(H / 24)) mod 2 |
| Links 2 and 8 | 47 | General link, H mod 47 |
| Link 4 | 44 | 11 for the current day part, H mod 11 |
| Link 6 | 52 | 13 for the current season, H mod 13 |
| Break b (0 to 2), item 1 | 20 | Farm ad, (3H + b) mod 11 |
| Break b, item 2 | 14 | Truck ad, (4H + b) mod 11 |
| Break b, item 3 | 13 | Open spot, (3H + b) mod 13 |
| Break b, item 4 | 34 | Community announcement, see below |

Day parts follow the local time at the start of the hour: morning 06:00 to 10:00, midday 10:00 to 15:00, drive 15:00 to 19:00, and night 19:00 to 06:00. Seasons come from game-clock. Eleven farm ads are eligible at once: eight all year and three for the season. Eleven truck ads are eligible: ten all year and one for the season.

The counts are chosen so that the same clock hour does not repeat itself from day to day. After 24 hours each index moves by 24, 72, 96, 120 or 192. None shares a factor with its count, so someone who listens at eight each morning hears every clip before any returns: 47 days for general links, 11 for farm ads.

The pools alternate with H, and 24 is even, so the same clock hour uses the same 18 songs each day until the clocks change. Their order still changes daily.

### Speech clips

| Kind | Exact length | Frames | Words | Voice |
|---|---|---|---|---|
| Link | 15 s | 720,000 | 26 to 32 | Arlo Wideman |
| Sweeper | 5 s | 240,000 | 6 to 11 | Station voice |
| Identifier | 10 s | 480,000 | 12 to 20 | Station voice |
| Ad | 30 s | 1,440,000 | 55 to 72 | One or two invented voices |
| Community announcement | 30 s | 1,440,000 | 52 to 64 | Arlo, or the station voice for one in three |

The word counts are chosen. Speech starts 0.15 to 0.40 s into the clip and ends at least 0.4 s before its end. The rest is quiet room tone, never digital silence. An ad may have a music sting of up to 3 s at the start and a guitar bed at least 14 dB below the voice, both mixed offline into the mono file from original recordings made for this item. No clip has a siren, horn, phone ring or crash, because a driver could take it for the street.

Give every sung or spoken clip caption segments with start and end times in seconds that never overlap. Captions write the frequency as "106.7". subtitles-and-captions takes a message key, not loose text, and an index loaded on demand cannot add keys. Add one row to `messages.ts` in localized-text-system: `radio-station-country.speech.line`, channel `speech`, with one `literal` field, `line`, in both languages. Each segment passes its words, marked English, through that field.

### The host

Arlo Wideman is one resident, created with `role('broadcast', 'country', 'Arlo Wideman', 'radio host')`. Called today, the resident model gives this key an age of 63, and voice-pipeline casts a measured, engaged delivery from it. Use both as the brief for the recording.

Arlo speaks at a chosen 105 to 140 words a minute. Arlo is dry, kind and never sarcastic about a caller, a song or a town. The running threads are an old pickup that starts when it feels like it, a dog named Gravy, a neighbour named Verna who borrows things and returns them improved, and a rain gauge that is always wrong. Each appears in 8 to 12 of the 47 general links, and no link depends on another.

A back-announce gives the act and the title and adds one remark. Take 0 puts the title first and take 1 puts the act first. A general link needs no date or weather. A day-part link mentions the time of day but no exact hour. A season link may mention snow, sap, haying or harvest but never states today's weather, because real weather may differ. No link claims to be live, asks the player to phone in or names a real person or business.

Two original lines set the tone.

- "That was 'Dad's Old Tape Measure', from Wes Cole Dietrich. I've still got my father's. It's off by a quarter inch, and so is everything he ever built, so it all fits."
- "Verna brought my ladder back. She's painted it. I don't know what you say to a person like that, so I said thank you and lent her the saw."

The station voice is a separate `service:` voice, brisk and warm, that speaks sweepers and identifiers. It must differ from Arlo and from every ad voice.

### Ads

Farm, truck and open ads belong to this item because the station needs them before radio-ads exists. Every advertiser is invented. No ad gives a street address, a phone number or a web address, unless a tenancy record in the game supplies that business. Prices are absurdly exact or absent.

| Set | All year | By season |
|---|---|---|
| Farm, 8 + 3 × 4 = 20 | Feed mill, milking-robot repair, fencing, large-animal vet, farm fuel, tractor service, barn washing, barn insurance | Winter: seed orders, water-bowl heaters, woodlot saws. Spring: soil tests, planter parts, sap tubing. Summer: bale wrap, bin cleaning, a berry stand. Autumn: combine repair, grain drying, lights for slow vehicles |
| Truck, 10 + 1 × 4 = 14 | New-truck dealer, used trucks, box liners, tires, rust proofing, hitches, oil changes, tailgate repair, truck wash, a lender who doubts you need the truck | Winter: block heaters. Spring: suspension after frost. Summer: trailer rental. Autumn: snow-plough fitting |
| Open, 13 | Work boots, lumber yard, well driller, diner, propane, eavestroughs, portable toilets, digger rental, sawmill, butcher, roofer, a dance hall, a welding course | None |

The joke is on the advertiser, never on a farmer, a faith or a way of dressing. Farm subjects follow the census: at least five of the 20 concern cattle or milk, and at least four concern grain.

Truck ads name no make until fictional-vehicle-makes supplies approved names. Until then they say "the truck". Later at most four of the 14 may be recorded again with names. An ad for speed, for drinking and driving, or for loading a truck past its limit is refused.

When radio-ads delivers a library, its spots may take the open item only. radio-ads decides which of its spots plays there. If its clip is missing or is not exactly 30 s, the open list decides.

### Community announcements

Seventeen announcements have no date. Nine run all year: volunteer firefighters wanted, a 4-H club, blood donation, farm safety for children, a euchre night, a community garden, passing horse-drawn buggies slowly, a hall that needs a roof, and lost dogs. Two run per season. Winter has outdoor rink helpers and checking on neighbours. Spring has muddy trails and reduced-load roads. Summer has fire bans and shade for animals. Autumn has harvest vehicles on roads and a food drive. Eleven are eligible at once, and break b uses (5H + b) mod 11.

Another 17 name one series each from events-calendar: `activity-kitchener-market`, `event-winterloo`, `event-canada-day`, `event-kitchener-ribfest`, `event-kitchener-blues-festival`, `event-cruising-on-king`, `event-car-cruise-nights`, `wayback-festival`, `event-kw-santa-claus-parade`, `event-oktoberfest-parade`, `event-remembrance-day`, `event-christkindl-market`, `event-earth-day-cleanup`, `event-open-streets`, `rockin-it-at-rockway`, `event-new-years-eve` and `event-neighbours-day`. Several series hold sessions with different `name` values, so each clip names the series as a whole, checked against those names. The clip says "coming up" and gives no date, time or price, because those can change after recording.

A session is eligible in hour H when it is not cancelled, H starts no more than 7 days before it opens, and the hour ends at or before it opens. The market uses 2 days, because it returns every week. Keep only the next session of each series, and sort by opening instant, then by series ID. Let n be the number left.

- Break 0 uses announcement H mod n when n is at least 1.
- Break 1 always uses an undated announcement.
- Break 2 uses (H + 1) mod n when n is at least 2.
- Any other case uses the undated announcement for that break.

With n of 2 or more the two choices always differ. On the current calendar, 5,054 of the 8,784 hours of 2028 have at least one eligible event and 2,162 have at least two. The most in one hour is five. All 17 series appear in that year.

### Who listens

The contribution gives radio-broadcast-system the data for its taste score: English, core ages 35 to 69, tags `handy`, `outdoorsy`, `patient`, `early-bird` and `dog-lover`, and peak hours 06:00 to 09:00 and 15:00 to 18:00. The ages are chosen. The job tags are `trades`, `construction` and `farm`, which no resident has today. Do not use the existing job `driver`, because every person in moving traffic has it.

By the broadcast weights, a 52 year old English speaker with two matching traits scores 3 + 4 + 6 = 13, or 15 in a peak hour, out of 17. A 20 year old with none scores 4.

### Pickups

A pickup's radio is more likely to be on this station. When a listening session starts in a vehicle whose body style is `pickup`, take the 32-bit FNV-1a hash of `country-pickup|vehicle ID|session key`, combine it as h XOR (h shifted right 16), and divide by 2³². Below 0.45 the session uses `country-1067`. At 0.45 or above, the driver's ordinary taste decides, which can also give this station. The 0.45 is chosen. The broadcast rule that a moving car has its radio on with chance 0.7 still applies first, so at least 0.7 × 0.45 = 31.5 percent of moving pickups play this station.

Resolve conflicts in this order. A fault or lack of power means no radio. Then a station the player chose for that vehicle wins, then the pickup rule, then the driver's presets. The first time the player starts a pickup with no remembered station, use this station without a draw.

traffic-population-mix puts pickups at 13.5 percent of light vehicles in Ontario. The broadcast limits road cars to four sounding at once, so on average 4 × 0.135 = 0.54 of those four is a pickup. No vehicle has the body style `pickup` today. The rule is live but silent until vehicle-catalogue supplies one. The current `utility` body is not a pickup.

### The job-site radio

One rugged radio hangs from the top rail of the second scaffold lift at Mathematics 4. The centre of its case is at world (−130.066, 6.668, −276.378), which is Davis local (−92, −64.45). The ground there is at 2.502 m, so the case is 4.17 m above it. That comes from `src/construction.ts` and the terrain data. It is a `worksite` receiver: gain 0.80, reference distance 2 m, range 40 m, band 120 to 10,000 Hz.

| Standing point (east, south) | Distance to the listener's ear | Source gain |
|---|---|---|
| −128.527, −269.937 | 7.22 m | 0.222 |
| −127.634, −267.030 | 10.09 m | 0.159 |
| −122.718, −261.660 | 16.72 m | 0.096 |
| −117.358, −250.923 | 28.62 m | 0.056 |
| −111.549, −243.764 | 37.68 m | 0.010 |

The gain is 0.80 × 2 / d × min(1, 4 × (1 − d / 40)). At 16.72 m the last factor is 1, so it is 0.0957. At 37.68 m it is 0.0425 × 0.232 = 0.0098. The site fence is an outdoor fence, and audio-system does not count those as barriers, so its strength is 0.

The radio is on from 07:00 to 15:30, Monday to Friday, and off on statutory holidays. The hours are chosen as a usual building shift and lie inside both cities' noise rules. A holiday is a day with an entry in game-clock's `holidays`, or the Civic Holiday, which that service lists under `observances`. A crew may set another shift through the hook below. The result is cut to 07:00–17:00 in Waterloo and 07:00–19:00 in Kitchener, with nothing on a Sunday or holiday in either. The player cannot reach it, tune it or take it.

`src/buildings.ts` draws the scaffold only in the near model of Mathematics 4, inside 114 m of the building, kept until 137 m. Draw the radio only while `ctx.sound.architecture.live.get(layout)?.near` is true for that layout, or it would hang in the air. The receiver does not depend on this, because its range is 40 m.

### Size and speed

| Part | Seconds | Rate | Bytes | Chunks of 4 s |
|---|---|---|---|---|
| Songs | 7,454 | 20,000 B/s | 149,080,000 | 1,877 |
| Links 215, sweepers 17, identifiers 5 | 3,360 | 12,000 B/s | 40,320,000 | 909 |
| Ads 47, announcements 34 | 2,430 | 12,000 B/s | 29,160,000 | 648 |
| Bed | 60 | 20,000 B/s | 1,200,000 | 15 |
| Total | 13,304 | | 219,760,000 | 3,449 |

These are the MP3 rates of sound-asset-pipeline: 160 kbit/s stereo and 96 kbit/s mono at 48 kHz. Deliver MP3 only, because a second codec would add about 150 MB. The bed is a 60.000 s instrumental loop of 24 bars at 96 beats a minute in 4/4: 24 × 4 × 60 / 96 = 60 s.

`public/assets` holds 234 MB today, so this station nearly doubles it, and 19 such stations would take about 4.3 GB. original-music-pipeline owns the choice of where files are stored. Keep every path relative to one base address so that they can move.

The bytes above are the bare rates. sound-asset-pipeline encodes each 4 s chunk with 2,400 extra frames at both ends, about 2.5 percent more, so expect about 225 MB.

A listener who stays for an hour downloads about 70 MB: 2,950 s of songs and 141 s of bed at 20,000 B/s, 510 s of speech at 12,000 B/s, and the joins, when no news bulletin exists.

The index, with titles, lengths, captions and rules, is at most 400,000 bytes, a chosen limit, and loads on the first request for this station. The rows of one item load with that item. At an estimated 1,900 bytes for a chunk and its credit, the longest song has 74 chunks and 140,600 bytes of rows. The code itself holds only the station's name, revision and audit result, so the dial can offer 106.7 before the index loads. A player who never tunes to it and never comes within range of a receiver on it downloads neither.

Choosing clips for a full hour must take at most 1 ms on Ralph. This is chosen and must be measured first.

## States and edge cases

**Station state.** The station is `absent` when the code holds no audit result, `held` when any audit fails or the index cannot load, `rehearsal` on a `?qa` page with guide vocals, and `ready` when all 36 songs, 318 speech clips and the bed pass. Only `ready` puts it on the dial for players. `held` and `absent` show nothing: the dial steps over 106.7 to the next ready station, and the job-site radio is off. The neighbours are 105.3 and 107.5, or 99.5 and 107.5 with `radioQA.fixture(3)`. A report lists every failed clip with its reason.

**Partial failure at start.** If the index fails to load, retry after 5 s, 20 s and 60 s, then every 5 min while someone wants the station. The delays are chosen. If this item throws while starting, it must catch the error, remove its contribution, its prop and its receiver, and stay `held`. An error that escapes `setup` stops every feature and the map.

**One bad file.** radio-broadcast-system plays the bed for exactly that item's length. The next starts on time.

**A clip choice that fails.** If the rule returns an unknown clip or one of the wrong length, the broadcast plays the bed for that slot and logs one error. It never uses a clip of another kind.

**Stop and restart.** On stop, abort loads and dispose the contribution, receiver and prop. A load that finishes after a stop is dropped by its generation number. After a restart the song continues from the clock's position, because nothing here stores progress.

**Hour boundary.** The last song always ends before the hour. In the test year the closing bed lasts 18 to 54 s. After a skip, sleep or fast travel the broadcast lands in the right song with one correction.

**Calendar changes.** The choice for an item is fixed when its first chunk is requested, about 4 to 8 s before it starts. If an event is cancelled before that, the undated announcement for the same break plays. If it is cancelled later, the clip finishes. A moved session follows its new opening instant. If the calendar cannot answer, n is 0.

**Holidays and season.** The set has no Christmas songs, and winter links name no holiday. The season is taken at the start of the hour.

**Clock changes.** H is a UTC hour. On 14 March 2027 no local hour from 02:00 to 03:00 exists, and on 7 November 2027 the hour from 01:00 to 02:00 comes twice. The two copies have different H, so they differ.

**Job-site radio.** The power changes at 07:00:00 and 15:30:00 local time, with the receiver's normal start and a chosen 200 ms fade out. If the player arrives after a skip, it is simply on or off. If the site is removed or finished, the prop and the receiver go in the same frame. Rain, snow and wind do not stop it. Its wetness, snow and ice come from surface-weather-layer's `sample`, called with a surface name and a normal for the case top and front.

**Menus and calls.** The mixer lowers the radio. The station does not pause.

**Reload.** This item saves nothing. The player's last station in each vehicle belongs to radio-broadcast-system. The prop is rebuilt on every start, so a reload cannot lose it.

**Withdrawn rights.** A withdrawn file stops at once and the bed plays until the item's end. If it was a song, the station becomes `held` from the next hour, because the lengths no longer match. A withdrawn speech clip is replaced by the next clip in its list, and the station stays on.

## Interfaces

### Starting

Put the code in `src/things/radio-station-country/`, the tools in `tools/things/radio-station-country/` and the files in `public/assets/things/radio-station-country/`. Require radio-broadcast-system, sound-asset-pipeline, game-clock, events-calendar, resident-model, material-library and surface-weather-layer. All but the first have code. A missing ID in `requires` stops the whole start-up, and the build picks up any `thing.ts` it finds, so add this item's `thing.ts` only after radio-broadcast-system has one. original-music-pipeline, vehicle-catalogue, radio-ads and the construction items have no code. Never require them here; they register with this item when they exist. voice-pipeline is not required, because recorded speech does not pass through it.

### What this item provides

```ts
interface CountryStation{
 state():'absent'|'held'|'rehearsal'|'ready'
 catalogue():readonly Song[]
 choose(slot:Slot):string|undefined
 pickup(vehicle:string,session:string):boolean
 site(owner:string,value:JobSite):Dispose
 openSpots(owner:string,pick:(hour:number,brk:number)=>string|undefined):Dispose
}
type Slot=Readonly<{kind:'identifier'|'link'|'sweeper'|'ad',hour:number,index:number,previous?:string,next?:string}>
type JobSite=Readonly<{id:string,city:'waterloo'|'kitchener',mount:()=>Mount|undefined,shift?:(day:string)=>Shift|undefined}>
```

`index` counts from 0 within the hour for its kind. For ads, the break is floor(index / 4) and the item is index mod 4. Returned values are frozen.

| Later item | Hook |
|---|---|
| radio-station-wheel | `catalogue()` and the display name. That item draws the logo |
| radio-ads | `openSpots` for the third item of each break |
| construction-projects-and-detours, trades-and-construction-crews | `site`, with a mount point and a shift. At most one radio per site |
| full-size, midsize and heavy-duty pickups, through vehicle-catalogue | Body style `pickup`, and this station as the first default |
| construction-site-sounds | Reads the receiver's state, so that it does not add a second radio |
| venue-and-event-music, phone-music-apps | `catalogue()` with rights that cover those uses, or a refusal |

No wishlist item depends on this one, so every use in the table is optional.

### What this item needs

**radio-broadcast-system.** Use `contribute`, `receiver`, `now`, `log`, `state` and `subscribe` as its spec defines them. Its spec does not say how a link, sweeper, ad or identifier is chosen. Four small additions are needed in its `log.ts` and `taste.ts`. If they are missing, milestone 1 of this item makes the first three and milestone 6 the last:

1. An optional `choose(slot)` in `Contribution`. The log calls it whenever an hour is read or an item's first chunk is requested, and keeps the answer once that chunk has been requested. Without it, the log uses index mod the length of the list.
2. A second pass of the existing rule for neighbours who share an act, run on the songs that were finally taken. In the test year 1,782 hours have two songs in a row by one act after the fill. The second pass leaves 502 of those, or 5.7 percent of hours. Lengths and unused time do not change.
3. An optional `revision` text in `Contribution`, used in place of the computed one and accepted only on a `?qa` page, so that a check can name the exact order.
4. An optional `vehicle(vehicle, session)` rule in the taste step, asked before the driver's presets.

**original-music-pipeline.** It has no spec. From its wishlist entry this item needs a project for each song with stems, tempo and mood tags, a master, a record of ownership and a caption file, and a catalogue that loads per programme. Until that exists, this item builds its own second manifest under its asset folder. Never add 3,449 rows to the manifest that ships inside the main script.

**sound-asset-pipeline.** Songs are category and bus `radio`, kind `bed` for stereo, at −22 LUFS ± 1 with a peak of at most −2 dBTP. Speech is category `speech` but bus `radio`, mono, −20 LUFS ± 1. On bus `speech` it would need timing data and would use the 16 MB voice pool. The scope is `programme:country-1067`.

That item cannot hold these files today. Its `compile` demands the five core sounds in every catalogue, takes a pending row only if it is unchanged from the first migration, and refuses chunks without a dated listening record. It also tests ±1 LU on every 4 s chunk, which a song with a quiet opening fails. Its service reads only the bundled manifest. Milestone 2 changes it, with tests there: an add-on catalogue without the core sounds, loudness measured over the whole programme with the peak still taken per chunk, and `adopt(owner, manifest, credits)`, which adds checked rows to lookup, rights, expiry and credits until it is disposed.

Test tones, rehearsal songs and clips nobody has listened to stay out of that manifest. `countryQA.load` serves them from a plain index through the lease-like provider that radio-broadcast-system builds for `?qa` pages.

**voice-pipeline.** Recorded clips do not go through it. The broadcast plays them in the station stream, at every receiver, and captions them. voice-pipeline would play them on the strongest receiver only, at its own gain of 0.75, and its bundled list has no takes. Use its casting as the brief. Its consumer row for this station, on route `radio`, stays free for later live lines. No cleared voice exists in the project today. The builder may use a local synthesis voice whose licence covers released output, labelled synthetic and not reviewed until a person has listened. Without one, speech stays in rehearsal.

**game-clock and events-calendar.** Use `at(instant)` for the local date, minute, season, `holidays` and `observances`, and `list(from, until, filter)` for sessions. Both exist.

**resident-model.** Use `role` once for the host. Arlo's home, face and shift belong to radio-and-recording-studios.

## Coverage

As a `region` station it covers Waterloo and Kitchener at equal strength.

| Where | Rule | Number |
|---|---|---|
| Vehicles the player drives | On the dial of every fitted radio | All |
| Moving pickups | 0.45, then the driver's taste | None until a pickup body exists |
| Other moving cars, homes and shops | The ordinary taste score | Set by radio-broadcast-system |
| Job sites | One radio per active site | 1 today, at Mathematics 4 |

Mathematics 4 is the only building site that `src/construction.ts` draws. Later sites come through `site`. No Kitchener tile ships yet, so Kitchener is tested through rules and data, not by standing there. A coverage tool lists every active building site known to the game, its city, its shift and whether it has a radio, and fails if a site has none without a reason.

There is one radio model with three finishes: worn yellow and black for 50 percent of sites, grey and orange for 30 percent and faded blue for 20 percent. The shares are chosen, and a hash of the site ID selects the finish. Mathematics 4 uses worn yellow and black, by a fixed entry.

## Art direction

The radio is the only visible object, and copies no maker's product.

- **Size.** The case is 0.38 m wide, 0.30 m high and 0.24 m deep. A 25 mm tube frame stands 20 mm off the two front vertical edges and runs back to brackets on the sides. Nothing projects behind the case, because its back is only 15 mm from the face of the rail. A steel strap hook goes over the rail, and the top of the case is 0.15 m below the top of the rail. With hook and aerial no side is longer than 0.5 m. All sizes are chosen from the class of object.
- **Silhouette.** Rounded box, thick bumper corners, a carrying handle folded flat, a short stub aerial and two round 90 mm speakers behind steel mesh. At 10 m the frame and the two dark circles must still read as a radio.
- **Materials.** From material-library: `plastics` for the case and the darker, rougher bumpers, `metals` for the hook and mesh, and `glass` over the display. It has no rubber family.
- **Wear.** Scuffs on the bumper corners down to grey rubber, plaster dust on the top face, one paint splash, and a strip of green tape around the aerial.
- **Text.** The display shows `106.7` in amber digits 12 mm high while the radio is on, and is dark while it is off. The case has an invented maker's mark, `BRAMWICK`, 40 mm wide, searched like every other name. There is no other text.
- **Light.** The digits are emissive and light nothing else.

| Level | Triangles | Colour draws | Used when the case is |
|---|---|---|---|
| L0 | 2,000 | 4 | Wider than 24 physical pixels |
| L1 | 500 | 2 | 8 to 24 physical pixels wide |
| L2 | 100 | 1 | Under 8 physical pixels wide |

The limits of 24 and 8 pixels are chosen. Lower them if check 18 finds a difference. Below 0.5 pixel the radio is not drawn. L0 and L1 cast a shadow with one more draw each.

Colour, normal and packed roughness maps are 512 × 512 each in BC7 or ASTC 4×4, with mipmaps. Together they take 1.05 MB. All finishes share the normal and packed maps. If all three finishes are loaded, the total is five maps, or 1.75 MB. The broadcast allows eight receivers besides the player's own, so the worst case is eight radios: 16,000 triangles, 32 colour draws and 8 shadow draws at L0. Today there is one: 2,000 triangles, 4 colour draws and 1 shadow draw.

The radio has no collider, because it hangs out of reach and outside the scaffold's own collision box. Its limits are the `small` budget of asset-pipeline. That item's calibration mode accepts only the two campus benches, and its review needs an approved reference, which does not exist yet. Until art-reference-set supplies one, render the radio and `court-bench` with the same `rig.py` settings, set the two turntables side by side, and mark the sheet as calibration only.

## Milestones

```json
[
  {
    "title": "Station rules, song lengths and clip choice on 106.7",
    "goal": "Put 106.7 on the dial of a QA page with 36 test tones at the final lengths, the clip choice rules, the second pass for neighbouring acts, the fixed test revision and the year-long rotation test."
  },
  {
    "title": "Thirty-six original songs by twelve acts",
    "goal": "Deliver all 36 songs with stems, lyric captions, era treatment, rights and name records and exact lengths, streaming from a catalogue that loads on demand, with any song that lacks a cleared vocal kept in rehearsal."
  },
  {
    "title": "Arlo Wideman, the links and the station voice",
    "goal": "Deliver 215 host links, 17 sweepers and 5 identifiers with captions, placed by song, day part, season and hour."
  },
  {
    "title": "Farm and truck ads, open spots and community announcements",
    "goal": "Deliver 47 ads and 34 announcements in their fixed places in each break, with announcements that follow the city calendar and its cancellations."
  },
  {
    "title": "The job-site radio at Mathematics 4",
    "goal": "Build the rugged radio with three detail levels, hang it on the scaffold and play the station from it during working hours in step with every car."
  },
  {
    "title": "Pickups, tastes and every job site in both cities",
    "goal": "Finish the pickup rule, the listener data, the site hook, the coverage report and the performance and reload tests for the whole map."
  }
]
```

## Acceptance checks

None of these checks has been run, because the station does not exist and this computer could not run the game. Expected numbers come from the rules above, static calls to the current code and a Node script that applies the broadcast rules.

**Shared start.** Use the setup of radio-broadcast-system: Chrome with Metal, 960 × 540, pixel ratio 1, a local `?qa` page, `Date.now` at 2026-12-19T17:19:00Z before load, its `Math.random` seed 12345, and a null answer for `**/conditions`. Wait for `walk.things.ready` and turn sound on with the speaker button. Then call `radioQA.fixture(3)`, never `fixture(5)`, because that one registers its own station at 106.7. Then call `countryQA.load(kind, '1')`, where kind is `tones` for milestone 1 and `rehearsal` from milestone 2, and wait for its promise. Use `radioQA.clock(instant)` to move the clock, and confirm that it arrived. It only goes forward, and another system may stop a skip of several days early. So for each new date load a new page with `Date.now` one minute before the first instant. A new page here always means a fresh browser context, because saved stations and calendar changes stay in site storage. Call `walk.freeze(true)` before `walk.go` and `walk.freeze(false)` after it.

This item adds a `countryQA` getter to the `walk` test object in `src/main.ts`, beside `radioQA`, on `?qa` pages only. It has `radio` and `service`, the broadcast's service and this one, `load(kind, revision)`, `expect(hour)`, which returns the log from the separate Node reference, `omit(ids)`, `break(clip)`, `cancel(session)`, which sends a `cancel` change through the calendar's `register`, `pickup(vehicle, session, driver)`, which gives the latest test car that ID, session key, driver and body style, or marks the player's car when the vehicle is `player`, `site(on)`, `detail(level)` and `read()`. `read()` gives the station state, the current clip, the job radio's power, display text and gain, the bytes loaded and the time used by the last choice. Milestone 1 delivers `radio`, `service`, `load`, `expect`, `omit`, `break` and `read()`. Milestone 4 adds `cancel`, milestone 5 adds `site` and `detail`, and milestone 6 adds `pickup`.

**Positions.** Values are metres east, metres south, yaw and pitch in radians.

- **S**: beside the parked white SUV at (255.950320478, −245.389201714, −1.080419052, 0.3). Press E and choose "Get keys · $12" to sit in it. The wide camera is at (247, 14, −240), looking at (257.449984387, −246.189831566), with a 60° field.
- **M**: on the path by the Mathematics 4 fence at (−122.718, −261.660, 0.4630, 0). The feet are at 2.100 m. **M-near** is (−127.634, −267.030, 0.2545, 0). The wide camera is at (−96.481, 12, −261.795), looking at (−130.066, 6.668, −276.378), with a 60° field. In the tree and collision data it sees the radio past every crown and over the fence. Trees keep their leaves in winter here, and they hide the radio from most other high points on this side.
- **L**: on Lester Street at (461.62, −688.55, −0.32, 0.17). The wide camera is 8 m behind the player and 6 m above the ground, looking at the player, with a 76° field.

**Worked hour.** For revision `1`, the hour from 13:00 on Saturday 19 December 2026 is H = 499,362, which is even and so uses pool 0. All times are seconds into the hour.

| Item | Start to end |
|---|---|
| Identifier 2, news | 0–10, 10–130 |
| Chicken Supper Swing, sweeper 15, Mother's Recipe for Leaving, link 1 | 130–280, 280–285, 285–509, 509–524 |
| Say It to My Taillights, sweeper 16, break 0 | 524–719, 719–724, 724–844 |
| Two-Step Thursday, link 2, Hard Hat Halo, sweeper 0 | 844–985, 985–1,000, 1,000–1,209, 1,209–1,214 |
| Eighteen Hours to Thunder Bay, link 3, Leave the Gate Open, sweeper 1 | 1,214–1,508, 1,508–1,523, 1,523–1,771, 1,771–1,776 |
| Crying in the Combine, link 4, break 1 | 1,776–1,952, 1,952–1,967, 1,967–2,087 |
| You Take the East Field, sweeper 2, Dishwater Blue, link 5 | 2,087–2,350, 2,350–2,355, 2,355–2,595, 2,595–2,610 |
| Overtime, sweeper 3, I Kept the Dog, link 6, break 2 | 2,610–2,789, 2,789–2,794, 2,794–2,960, 2,960–2,975, 2,975–3,095 |
| Half a Tank of Home, sweeper 4, Friday on the Grand, link 7, bed | 3,095–3,342, 3,342–3,347, 3,347–3,565, 3,565–3,580, 3,580–3,600 |

The songs add up to 2,950 s, so no time is unused.

### Checks

1. Milestone 1, player view at S, seated, with the normal following camera. Set the clock to 17:20:00Z and tune the car to 99.5 through `countryQA.radio.tune`. Press the full stop key once. Expect 106.7, after the short static that radio-broadcast-system defines. H is 499,361 and the position is 1,200 s. The log puts Porch Light Math at 1,112 to 1,345 s, so expect its test tone at 1,200 − 1,112 = 88 s plus the time since the skip, within 0.25 s. Press full stop again and expect 107.5.
2. Milestone 1, wide view at S, standing outside the car. Call `radioQA.car(10, 1, 'country-1067')`. Expect a gain of 0.90 × 2 / 10 = 0.18 within 0.005, and the same item and frame as `countryQA.radio.now('country-1067')` within 0.25 s. In a new page freeze the world, then take one image before `load` and one after. Expect no difference.
3. Milestone 1, edge case at S. Compare `countryQA.radio.log('country-1067', 499362)` with the worked hour above and with `countryQA.expect(499362)`. Every start, end and ID must match. Read it again after a reload and expect the same list. Set the clock to 17:59:55Z and expect the closing bed, then identifier 2 at 18:00:00Z. In a new page keep only the first 13 songs of the table with `omit`. Their sum is 2,792 s, below 2,950 s. Expect state `held`, 99.5 followed by 107.5 on the dial, and no error in any other item.
4. Milestone 1, year test without a view. Run `node tools/things/radio-station-country/rotation.mjs --revision 1 --year 2028`. Expect 8,784 hours, two pools of 3,728 and 3,726 s, a largest unused time of 19 s, plays per song from 2,654 to 4,392, at least three classic songs in every hour, and 502 hours with two neighbouring songs by one act. Run it with the final computed revision too. There, require the general limits: no more than 1 percent of hours above 45 s and plays between 0.6 and 1.4 times the mean.
5. Milestone 2, player view at S, seated on 106.7. Set the clock to 18:02:08Z. Expect 2 s of the bed, because no bulletin is registered, and then the first note of Chicken Supper Swing at 18:02:10Z within 0.25 s. Its first lyric caption appears within 0.25 s of the start time on its lyric sheet. Expect the song to end at 18:04:40Z with its own last chord and no fade by the game.
6. Milestone 2, wide view at S, standing. Place a car at 10 m with its window open on 106.7 while the player's car is empty and off. Set the clock to 18:21:00Z. Expect Eighteen Hours to Thunder Bay at 1,260 − 1,214 = 46 s, at gain 0.18, as one mono point that stays with the car when the camera turns.
7. Milestone 2, edge case at S, seated. In a new page call `break('fretz-recipe')` and set the clock to 18:04:43Z. Expect the bed from 18:04:45Z for 224 s and link 1 at 18:08:29Z. Then open a new page without `?qa` while any song is marked `rehearsal`. It has no test controls, so judge it by the dial and the network log. Get into the SUV and press full stop through the whole dial. Expect no stop at 106.7 and no request under this item's folder except its index.
8. Milestone 2, catalogue test without a view. Run `node tools/things/radio-station-country/check.mjs songs`. Expect 36 files of exactly the listed frames, 7,454 s in all, 12 acts with three songs each, 21 modern and 15 classic, at least eight lead voices, and no two equal melody or drum entries in the song projects. Expect −22 LUFS ± 1 and a peak of at most −2 dBTP for each. Expect a rights record and a dated name search for each. The report lists every song with no cleared vocal or no listening record by a named person as `missing`, never `passed`. The check passes when that list equals the list of songs in rehearsal.
9. Milestone 3, player view at S, seated on 106.7. Set the clock to 18:08:27Z. Expect the end of Mother's Recipe for Leaving, then at 18:08:29Z Arlo's take 1 for that song, naming Bobbie Jean Fretz first. The take is (floor(499,362 / 2) + floor(499,362 / 24)) mod 2 = (249,681 + 20,806) mod 2 = 1. The captions follow the words within 0.25 s. At 18:08:44Z Say It to My Taillights starts.
10. Milestone 3, wide view at S, standing, with a car at 10 m. Set the clock to 18:16:23Z. Expect general link 499,362 mod 47 = 34 at 18:16:25Z from the car, at gain 0.18 and in mono.
11. Milestone 3, edge case at S. Read the log for H = 499,362. Expect link 4 to be midday clip 499,362 mod 11 = 6, link 6 to be winter clip 499,362 mod 13 = 6, sweepers 15, 16, 0, 1, 2, 3 and 4, and identifier 2. Read H = 499,412, which starts at 15:00 local on Monday 21 December, and expect link 4 to be drive clip 1. Run `check.mjs speech`. Expect 72, 47, 44 and 52 links, 17 sweepers and 5 identifiers at their exact frames, −20 LUFS ± 1, word counts inside the table, caption segments for all, and no real business name from the name list.
12. Milestone 4, player view at S, seated on 106.7. Set the clock to 18:12:02Z. At 18:12:04Z expect farm ad 7, then truck ad 2, open spot 5 and undated announcement 8, each exactly 30 s, and Two-Step Thursday at 18:14:04Z. With H mod 11 = 6, the farm ad is 18 mod 11 = 7, the truck ad 24 mod 11 = 2 and the announcement 30 mod 11 = 8. With H mod 13 = 6, the open spot is 18 mod 13 = 5. No event is eligible: the market opens on 23 December at 10:00, more than two days later.
13. Milestone 4, wide view at S, standing, with a car at 10 m on 106.7. Set the clock to 2026-12-30T15:14:25Z, in hour H = 499,623. Break 0 runs from 777 to 897 s, so its fourth item starts at 867 s, or 15:14:27Z. New Year's Eve opens on 31 December at 18:00 and is the only eligible event, so n is 1. Expect the New Year's Eve announcement from the car at gain 0.18. Breaks 1 and 2 use undated announcements 5 and 6, because 5 × 499,623 mod 11 = 4.
14. Milestone 4, edge case at S. In a new page set the clock to 2026-12-30T15:10:00Z and cancel both New Year's Eve sessions with `cancel`. Expect undated announcement 4 at 15:14:27Z, with every other item at the same time as before. In another page cancel them at 15:14:30Z, after the clip has started, and expect it to finish. In a third page, with nothing cancelled, read H = 499,654, which starts at 17:00 local on 31 December. Two events are eligible, New Year's Eve and the market on 2 January. Expect New Year's Eve in break 0, since 499,654 mod 2 = 0, and the market in break 2. Run `check.mjs spots` and expect 20, 14 and 13 ads and 17 + 17 announcements.
15. Milestone 5, player view at M with the normal following camera. Set the clock to Monday 2026-12-21T15:02:08Z, 10:02:08 local. Expect the radio in view on the scaffold rail, about 9 pixels wide, and display text `106.7` from `read()`, because the digits are too small to see from here. Expect Gravel in My Blood to start from it at 15:02:10Z. Expect a source gain of 0.80 × 2 / 16.72 = 0.096 within 0.005 and a geometry strength of 0. Go to M-near and expect 0.159 within 0.005. The song must not restart.
16. Milestone 5, wide view at M's wide camera, same instant. The camera is 37.0 m away. Expect one radio 5 to 6 pixels wide, hanging on the rail and touching it, on the fence side of the scaffold. Compare images with `site(true)` and `site(false)`. The changed pixels must lie within the radio and its shadow. From M, place a car at 10 m on 106.7. Expect both receivers to report the same frame, and only one set of decoded chunks, 3,072,000 bytes.
17. Milestone 5, edge case at M. Set the clock to 2026-12-21T20:29:55Z. Expect the radio on until 20:30:00Z, 15:30 local, then a 200 ms fade, state `off` and an empty display text. In new pages set 2026-12-22T11:59:55Z and expect it to start at 07:00:00 local. Set 15:00:00Z on 25 December, a holiday, and on Sunday 27 December, and expect it off on both. Call `walk.things.stop()` and `restart()` on a working morning and expect exactly one radio and one receiver.
18. Milestone 5, detail test. Hold the clock at 2026-12-21T15:02:30Z with clear, still, dry weather. Use a 60° camera level with the radio and looking at it, at the distance where the case is 24 pixels wide. The scale is 467.7 / d pixels per metre, so d = 467.7 × 0.38 / 24 = 7.41 m. That is (−126.756, 6.668, −269.748), square to its front. Capture L0 and L1 with `detail`. Repeat at 8 pixels, 22.2 m, with L0 and L2 from (−109.702, 6.668, −267.536), 40° to the side, because a tree can stand in the square view. Capture the display from 0.5 m and read `106.7` in it. In each pair no pixel may differ by more than 8 of 255 in any channel. This limit is chosen. Also deliver the turntable sheet beside `court-bench` and report the triangle, draw and texture counts against the budget.
19. Milestone 6, player view at L. Call `radioQA.car(10, 1)` without a station, then `countryQA.pickup('qa-2', 'qa', 'p0002')`. The draw is 0.0703, below 0.45, so expect 106.7 from the car. Repeat with `qa-0`, whose draw is 0.5982, and expect the station that `countryQA.radio.session('p0002', 'qa')` returns. Then go to S in a new page and call `pickup('player', 'qa')` before getting in, so that no station is remembered. Get in and expect 106.7. Choose 99.5, get out and in, and expect 99.5.
20. Milestone 6, wide view at L. Place four cars at 10, 14, 18 and 22 m on 106.7, and call `pickup` after each so that it keeps its own ID. Expect gains of 0.180, 0.129, 0.100 and 0.082 within 0.005, the same frame from all four, and one shared stream of 3,072,000 bytes. A fifth at 26 m stays `virtual`.
21. Milestone 6, edge case without a view. Run `rotation.mjs --pickups 10000`, which hashes `country-pickup|qa-0|qa` to `country-pickup|qa-9999|qa`. Expect exactly 4,469 below 0.45. Run `check.mjs sites`, which registers a Kitchener site through `site`, with a test mount point and a shift of 06:00 to 20:00 on Saturday 26 December 2026, which is a holiday, and on Monday 4 January 2027, an ordinary working day. Expect off all Saturday, and on only from 07:00 to 19:00 on Monday. Register the same site ID twice and expect a refusal and one radio.
22. Milestone 6, coverage. Run `node tools/things/radio-station-country/coverage.mjs`. Expect Mathematics 4 with one radio and its shift, zero sites without a radio or a reason, and a list of items that have not registered yet: vehicle-catalogue, radio-ads and the construction items. That list is not a failure.
23. Milestone 6, performance at M with `radioQA.clock` at 2026-12-21T15:05:00Z. Place seven receivers with `radioQA.place`, on the three fixture stations and 106.7, which makes the limit of four stations. Record 60 s of frame times with `site(false)` and then 60 s with `site(true)`. Expect the median frame time to rise by at most 0.3 ms, which is chosen and must first be compared with the spread of two runs without the radio. Expect at most 4 colour draws and 1 shadow draw more, 1.05 MB of texture, at most 1 ms to choose a full hour, an index of at most 400,000 bytes, and no request for a song that is not playing or next.
24. Milestone 6, reload at S, seated on 106.7. Set the clock to 2026-12-21T15:10:00Z and leave the car. Then load the page again in the same browser context, with `Date.now` at 15:19:00Z, repeat the shared start, set the clock to 15:20:00Z and get in. Expect 106.7 in that vehicle, the clock's position within 0.25 s, one country contribution, one job-site radio and nothing saved under this item's ID.

## Out of scope

- The clock, dial, static, receivers, gains, tuning and taste score belong to radio-broadcast-system.
- The logo, the wheel and the car display belong to radio-station-wheel.
- Composing tools, stem storage and file hosting belong to original-music-pipeline.
- The shared library of ads belongs to radio-ads.
- News, weather and traffic bulletins belong to radio-news-and-traffic-reports. Until then the bed fills the slot.
- Pickup bodies, their speakers and their default stations belong to the pickup items and vehicle-catalogue. Truck makes belong to fictional-vehicle-makes.
- Workers and their shifts belong to trades-and-construction-crews. New building sites belong to construction-projects-and-detours, and tool sounds to construction-site-sounds.
- The host's studio belongs to radio-and-recording-studios, live concerts to venue-and-event-music, and radios in homes and shops to home-electronics and the shop items.
