# Original classic hits station

## Summary

A classic hits station plays at 105.3 on every radio in the game. Its working name is Rewind Street. It has 45 original songs by 22 invented acts, written in the styles of 1971 to 2009, and a warm host named Isabel who talks between them. Three times a day a produced story about the two cities takes the place of one song, and every second hour runs a "name the year" quiz. It plays in Mel's Diner, five convenience stores and one office lobby, and in every diner, shop and office that later data adds. This item supplies the songs, speech, listener data and place rules. The clock, log and receivers belong to [radio-broadcast-system](radio-broadcast-system.md).

## References

All pages were read between 23 and 24 December 2026. No footage was watched and no broadcast was heard.

- [Bell Media on the frequency exchange](https://www.bellmedia.ca/the-lede/press/kws-bounce-105-3-virgin-radio-99-5-announce-frequency-exchange/), 27 July 2026. A real local station moved to 105.3 on 28 July 2026. Take only the frequency.
- [Bell Media on the Bounce launch](https://www.bellmedia.ca/the-lede/press/the-music-you-just-cant-quit-new-national-brand-bounce-radio-launches-today/), 18 May 2021. Take the local host.
- [Classic hits, Wikipedia](https://en.wikipedia.org/wiki/Classic_hits), edited 27 November 2026. The format runs from the 1960s to the mid-2000s. Take its centre in the 1980s and its short song list.
- [Billboard and Spotify song data, TidyTuesday](https://github.com/rfordatascience/tidytuesday/tree/main/data/2021/2021-09-14), 14 September 2021. A script grouped every top-ten song by first chart decade, for the balance table below.
- [Ohio State University on introductions](https://news.osu.edu/has-music-streaming-killed-the-instrumental-intro/), 4 April 2017. Introductions fell from more than 20 s in the mid-1980s to about 5 s by 2015. Take long ones for the 1980s and short ones for the 2000s.
- [Slate on the fade-out](https://www.slate.com/articles/arts/music_box/2014/09/the_fade_out_in_pop_music_why_don_t_modern_pop_songs_end_by_slowly_reducing.html), 14 September 2014. The ten biggest songs of 1985 all faded, and fades declined from the 1990s. Take the ending of each era.
- [CRTC on Canadian content](https://crtc.gc.ca/eng/cancon/r_cdn.htm). Read only as a search summary: 35 percent of popular music each week and from 06:00 to 18:00 on weekdays. Take it as a floor for songs by the invented Canadian acts.
- [Radio stations in GTA V, GTA Wiki](https://gta.wiki/w/Radio_Stations_in_GTA_V). Two of its stations list 42 and 38 tracks, each with one host. Take that size.
- [Study of speaking rate in radio news](https://core.ac.uk/download/228084305.pdf), read as a search summary. Radio authors advise 160 to 180 words a minute. The limit of 150 here is chosen, for a relaxed host.
- Local history, each for a dated fact in a script: [Kitchener](https://en.wikipedia.org/wiki/Kitchener,_Ontario), [Waterloo](https://en.wikipedia.org/wiki/Waterloo,_Ontario), [the transit commission](https://en.wikipedia.org/wiki/Kitchener_Public_Utilities_Commission), [the autumn festival](https://en.wikipedia.org/wiki/Kitchener-Waterloo_Oktoberfest), [the junior hockey team](https://en.wikipedia.org/wiki/Kitchener_Rangers), [the parkway](https://en.wikipedia.org/wiki/Conestoga_Parkway), [the 1978 blizzard](https://en.wikipedia.org/wiki/Great_Blizzard_of_1978) and [the fire hall bell](https://www.oafc.on.ca/node/6352).

Sources date the old city hall's demolition to 1973 or 1974, so scripts say "in the early seventies". The blizzard page does not name the two cities, so scripts say "this part of Ontario".

**What the repository has.** radio-broadcast-system has a spec and no code. original-music-pipeline has only a wishlist entry. voice-pipeline and sound-asset-pipeline have live code, and the first already lists `radio-station-classic-hits` as a consumer on route `radio`. No cleared song, host voice or radio prop exists. Mel's Diner has a working jukebox with an original tune in `src/city-diner.ts`, which ignores a press for 5.146 s after the last one.

## Player experience

The player walks into Mel's Diner at 12:20. A bright 2007 dance-pop song called Text Me Home comes from beside the till, a little thin, under the voices. It ends on a hard stop. Isabel says whose song that was and admits to still texting a sister at midnight. A pop-punk march round an empty mall follows.

At 12:36 a three-minute story about Saturday mornings at the old market begins. The player presses the jukebox and the radio politely drops out until the tune ends. Outside, the same words come faintly through the door. In the car at 105.3 they are on the same syllable.

In a good version a listener can guess the decade within ten seconds. Isabel sounds like one real person. A bad version has 45 songs from one synthesizer, a known hit with two notes moved, a host who reads encyclopaedia facts, or a diner radio a beat behind the car. A song without a proper vocal must never reach the shipped dial as a stand-in.

## Behaviour and numbers

### Identity

The station ID is `classic-1053`, the frequency 105.3 and the format `music`, all from radio-broadcast-system. The language is English. The display name is **Rewind Street**. A music catalogue query and one web search on 24 December 2026 found no other use of it. Never say "Bounce" or any real station's slogan.

No act name matched an artist in that catalogue, and no title matched any of 24,286 charted titles in the Billboard file. Five titles share a name with some lesser-known recording: Ceiling Fan, Low Battery, Basement Couch, Concrete Heartbeat and Nobody Told the Moon. They stay, but the words and tune may not match. Before release, search every name on the open web, in a music catalogue and in the Canadian trademark register, and store the result in `names.json`. A live act or station with the same name forces a new one.

### The 45 songs

The era is the year the recording should sound like. A dagger marks an act presented as Canadian. An asterisk marks a **stand-in**, a song of exactly 192 s whose place a story can take. All songs are in 4/4. The length is bars × 240 / BPM plus a tail of 1.66 to 3.43 s for the last ring or silence. All titles, acts and values are chosen.

| ID | Title and act | Era | BPM, key | Bars, intro | Length (s) | Kit, end | Story |
|---|---|---|---|---|---|---|---|
| 01 † | Porch Light Radio, The Marigold Line | 1972 | 96, G | 76, 6 | 192 * | A, cold | The porch light stays on for a late traveller. |
| 02 | Telephone Table, Tamsin Oakes | 1971 | 116, C | 92, 8 | 192 * | A, cold | Waiting beside a phone that will not ring. |
| 03 † | Slow Boat to Elora, The Marigold Line | 1973 | 84, D | 73, 5 | 210.5 | A, fade | A lazy river trip with a first love. |
| 04 † | Kilometre Nine, Dell Harrow | 1974 | 112, A | 88, 8 | 192 * | A, fade | A driver counts road markers towards a changed town. |
| 05 | Nobody Told the Moon, Tamsin Oakes | 1975 | 72, F | 64, 4 | 215.5 | B, fade | A separated couple look at the same moon. |
| 06 † | Corner Booth, The Marigold Line | 1975 | 92, A | 86, 6 | 226.5 | B, fade | A couple keep one diner booth for thirty years. |
| 07 | Velvet Elevator, Sunday Commodore | 1976 | 104, E minor | 82, 8 | 192 * | C, cold | A dance invitation, told as a lift ride. |
| 08 † | Paper Suitcase, Dell Harrow | 1977 | 78, C | 67, 4 | 208 | B, cold | A son finds the case his mother arrived with. |
| 09 | Mirrorball Monday, Coralee Vance | 1978 | 122, A minor | 128, 12 | 254 | D, fade | A factory worker dances on the wrong night. |
| 10 | Two Left Dancing Shoes, Sunday Commodore | 1979 | 116, B-flat | 116, 8 | 242 | C, fade | A terrible dancer wins the room by not stopping. |
| 11 † | Fresh Asphalt, Iron Orchard | 1979 | 132, E | 140, 8 | 256.5 | E, fade | Road crews, summer heat and a first pay packet. |
| 12 † | Snow on the Antenna, June Castellan | 1981 | 124, G | 98, 10 | 192 * | F, cold | A kitchen television loses its picture in a storm. |
| 13 † | Stand Up, Josephine, Iron Orchard | 1981 | 138, A | 146, 12 | 256 | E, fade | A shy friend is pushed towards the microphone. |
| 14 | Concrete Heartbeat, The Night Janitors | 1982 | 148, D minor | 146, 12 | 239 | F, cold | Two cleaners fall in love in an empty tower. |
| 15 | Neon Umbrella, Polar Avenue | 1983 | 118, E | 124, 10 | 254 | G, fade | Strangers share an umbrella under a shop sign. |
| 16 | Nothing on the Weekend, Marcus Bellwether | 1983 | 98, F | 98, 8 | 242 | H, fade | A tired couple agree to do nothing. |
| 17 † | Holiday Monday Morning, The Night Janitors | 1984 | 152, G | 138, 12 | 220 | F, fade | The best day is the one nobody planned. |
| 18 † | Long Distance Summer, Kit Lavery | 1984 | 126, D | 140, 12 | 268.5 | G, fade | Calls after eleven, when the rates went down. |
| 19 | Crossed Lines at Midnight, Polar Avenue | 1985 | 112, C minor | 110, 10 | 237.5 | G, fade | A bad line says what the caller cannot. |
| 20 † | Shoreline Drive-In, Palisade Kids | 1985 | 130, A | 140, 12 | 260.5 | E, fade | The season's last film, through a wet windshield. |
| 21 | Girl in the Glass Arcade, Vera Plume | 1986 | 120, F minor | 124, 12 | 250 | G, fade | A girl beats every machine in the arcade. |
| 22 | Last Bus to Satellite Town, Marcus Bellwether | 1986 | 92, E-flat | 82, 8 | 216 | H, fade | A suburb seen from the night's last bus. |
| 23 † | Thunder in the Spare Room, Iron Orchard | 1987 | 76, D | 96, 6 | 305 | I, fade | An argument nobody will finish. |
| 24 | Carbon Copy Kisses, Vera Plume | 1987 | 116, G minor | 122, 12 | 254.5 | G, fade | Dating the same person under a different name. |
| 25 † | Every Phone in Town, Kit Lavery | 1988 | 134, E | 144, 12 | 260 | E, fade | Every booth is tried before the coins run out. |
| 26 † | Hidden on Side B, June Castellan | 1988 | 104, B minor | 102, 8 | 237.5 | G, cold | The songs hidden at the end of a mixtape. |
| 27 † | Borrowed Jacket, Palisade Kids | 1989 | 142, A | 150, 12 | 255.5 | E, cold | A jacket passes between friends and never returns. |
| 28 | Friday in the Foyer, Coralee Vance | 1989 | 110, C | 128, 8 | 281.5 | H, fade | Waiting to be asked to dance. |
| 29 | Dance Floor Geography, Club Meridian | 1991 | 126, A minor | 136, 10 | 261 | J, fade | Finding one person in a crowded room. |
| 30 † | Transfer, Please, Transfer Point | 1992 | 106, G | 116, 6 | 264.5 | J, cold | A rapped tour of a city on one bus ticket. |
| 31 † | Basement Couch, Gravel Choir | 1993 | 98, E minor | 108, 6 | 266.5 | K, cold | Four friends and a band that never leaves home. |
| 32 | Call Me When the Rain Quits, Avenue Bloom | 1994 | 84, D-flat | 92, 4 | 265 | L, fade | An invitation held until the weather turns. |
| 33 † | Learner in the Lane, Lorna Teague | 1995 | 94, C | 94, 5 | 242 | M, cold | A mother watches her daughter learn to drive. |
| 34 † | Twelve Dollar Guitar, Gravel Choir | 1996 | 122, D | 122, 6 | 242 | K, cold | A pawnshop guitar outlives three owners. |
| 35 | Say It Slower, Avenue Bloom | 1997 | 72, A-flat | 86, 4 | 288.5 | L, fade | Asking for the good news one more time. |
| 36 † | Honest Weather, Lorna Teague | 1998 | 102, G | 102, 5 | 242 | M, cold | A friend who always tells the truth. |
| 37 | Lighthouse Goodbye, Club Meridian | 1999 | 132, B minor | 134, 10 | 245.5 | J, fade | One goodbye, repeated. |
| 38 † | Front Row, Back Seat, The Lawn Chairs | 2001 | 164, D | 156, 4 | 230.5 | N, cold | The tour van breaks down outside the show. |
| 39 † | Ceiling Fan, Harlan Pike | 2002 | 90, A | 98, 4 | 263.5 | M, cold | A sleepless July night in a rented room. |
| 40 † | Parking Lot Parade, The Lawn Chairs | 2003 | 172, G | 166, 4 | 233.5 | N, cold | A school marches round an empty mall. |
| 41 | Rent Was Due, Dex Amberly | 2004 | 100, D minor | 104, 4 | 251.5 | P, cold | Three roommates dance because the cheque cleared. |
| 42 | Low Battery, Dex Amberly | 2006 | 96, F minor | 86, 3 | 217 | P, cold | One bar of charge and one thing to say. |
| 43 | Text Me Home, Nova Brightly | 2007 | 126, C-sharp minor | 124, 4 | 238 | Q, cold | Friends check that everybody got in safely. |
| 44 | Good Side of Goodbye, Nova Brightly | 2008 | 76, E | 60, 3 | 192 * | P, cold | A break-up that turns out a relief. |
| 45 † | Last Call for Summer, Harlan Pike | 2009 | 118, B-flat minor | 128, 4 | 262.5 | Q, fade | The patio closes and nobody wants the bill. |

### Kits

Each kit is an arrangement brief. Songs in one kit must still differ in drum pattern, lead singer or lead instrument. The band limit is applied to the finished master. All values are chosen.

| Kit | Instruments and voice | Master band and space |
|---|---|---|
| A | Two acoustic guitars, soft kit, electric bass, reed electric piano, three-part harmony | 60–13,000 Hz, dry, narrow drums |
| B | Upright piano, brushed kit, string pad, one close voice | 60–13,000 Hz, plate reverb 1.6 s |
| C | Clavinet, fingered bass, three horns, tambourine, call and response | 50–14,000 Hz, dry |
| D | Kick on every beat, open hats off the beat, octave bass, eight strings | 40–14,000 Hz, plate 1.2 s |
| E | Two overdriven guitars, organ, big kit, gang vocal in the chorus | 50–15,000 Hz, hall 1.8 s |
| F | Chorused guitar, thin organ, tight kit, clipped lead voice | 60–15,000 Hz, dry with slap echo 110 ms |
| G | Analogue synth bass, bell pad, drum machine, snare with a gated tail of 300 ms | 40–16,000 Hz, wide |
| H | Digital electric piano, drum machine, fretless bass, stacked backing voices | 40–16,000 Hz, plate 2.0 s |
| I | Piano verse, full band from the second chorus, guitar solo, key change up two semitones | 40–16,000 Hz, hall 2.4 s |
| J | House piano or trance lead, four-beat kick, sampled break, rap or diva voice | 35–16,000 Hz, wide |
| K | One clean and one fuzz guitar, live kit, quiet verse and loud chorus | 40–16,000 Hz, small room |
| L | Finger snaps, sub bass, nylon guitar, four-voice group | 35–17,000 Hz, close |
| M | Acoustic guitar, light kit, cello or organ, conversational voice | 40–17,000 Hz, small room |
| N | Fast live kit, two bright guitars, bass on eighth notes, shouted harmonies | 40–17,000 Hz, dry |
| P | Programmed drums with claps, plucked synth, sub bass, pitched ad-libs | 30–18,000 Hz, dry |
| Q | Side-chained pad, saw lead, four-beat kick, doubled voice | 30–18,000 Hz, wide |

The voice enters after the listed introduction. Every song has at least two verses and a chorus heard at least twice, and its title is sung in the chorus except in song 30, where it is shouted. A "fade" falls to silence over the last 8 to 16 s of the master itself, and a "cold" ending stops on a played chord or hit. The game never adds a fade.

At least 14 lead voices sing the songs. An act keeps the same lead voice, and acts more than 20 years apart in era never share one. These limits are chosen.

Lyrics contain no swearing, sexual detail or drug use. They may not name a real person, brand or existing song. Only song 3 names a place, the village of Elora.

### How the songs are balanced

The real columns come from the top-ten data above.

| Decade | Songs | Real length, 10th / middle / 90th percentile (s) | Our mean (s) | Real middle BPM | Major keys, real and ours | Our introductions (s) | Fades |
|---|---|---|---|---|---|---|---|
| 1970s | 11 | 168.8 / 217.5 / 308.0 | 216.5 | 116.3 | 0.77, 0.82 | 12.3–23.6 | 7 of 11 |
| 1980s | 17 | 206.1 / 249.9 / 320.8 | 248.8 | 119.6 | 0.71, 0.71 | 17.5–24.8 | 13 of 17 |
| 1990s | 9 | 214.2 / 263.4 / 326.0 | 257.4 | 110.9 | 0.67, 0.67 | 11.4–19.0 | 4 of 9 |
| 2000s | 8 | 199.8 / 237.7 / 290.9 | 236.1 | 115.5 | 0.57, 0.50 | 5.6–10.7 | 1 of 8 |

The songs add up to 10,816 s, or 519,168,000 frames at 48,000 Hz. The wishlist asks for at least 30 songs, which would total 7,211 s at this mean length and allow only K = 2 pools.

The pool rule in radio-broadcast-system needs 2,950 + 506 = 3,456 s in each pool. It gives K = 3 with 15 songs each, totalling 3,609, 3,603 and 3,604 s.

| Pool | Songs |
|---|---|
| 0 | 04, 05, 06, 14, 15, 23, 25, 26, 27, 32, 33, 37, 42, 44, 45 |
| 1 | 01, 07, 08, 09, 13, 16, 17, 19, 20, 21, 31, 35, 36, 38, 39 |
| 2 | 02, 03, 10, 11, 12, 18, 22, 24, 28, 29, 30, 34, 40, 41, 43 |

No act appears twice in one pool, so no act is heard twice in one hour. A song comes back after 3 h at the soonest. Each UTC hour always uses the same pool, but its order changes each day.

A script applied the log rules with revision `1` to all 8,784 hours of 2028. The builder's own tool must reproduce its results:

- 10 hours, or 0.114 percent, leave more than 45 s unused. The limit is 1 percent. The mean is 2.23 s and the worst 159 s.
- 8,774 hours have 12 songs, six sweepers and six links. Ten have 11 songs, six sweepers and five links.
- The least Canadian share in any full week, Monday to Sunday in Toronto, is 53.1 percent, and 52.8 percent from 06:00 to 18:00 on weekdays. The floor is 35 percent.
- Each song plays from 637 to 2,928 times in the year.
- A sweep of revisions 1 to 30 never left more than 18 hours, or 0.205 percent, above 45 s.

The script kept a swapped-in song at its own place in the hashed order. radio-broadcast-system does not state this, so its `log.ts` must do the same.

### Two worked hours

Times are seconds into the hour. H is the UTC hour number. Revision is `1`.

**Hour A**, H = 499,361, from 12:00 in Toronto on Saturday 19 December 2026. H mod 3 = 2. The songs total 2,950 s, so no time is unused.

| Item | Start to end |
|---|---|
| Identifier, news | 0–10, 10–130 |
| Twelve Dollar Guitar, sweeper, Transfer, Please, link 1 | 130–372, 372–377, 377–641.5, 641.5–656.5 |
| Break, Long Distance Summer, sweeper | 656.5–776.5, 776.5–1,045, 1,045–1,050 |
| Text Me Home, link 2, Parking Lot Parade, sweeper | 1,050–1,288, 1,288–1,303, 1,303–1,536.5, 1,536.5–1,541.5 |
| Two Left Dancing Shoes, link 3, Fresh Asphalt, sweeper | 1,541.5–1,783.5, 1,783.5–1,798.5, 1,798.5–2,055, 2,055–2,060 |
| Break, Telephone Table or story, link 4 | 2,060–2,180, 2,180–2,372, 2,372–2,387 |
| Last Bus to Satellite Town, sweeper, Carbon Copy Kisses, link 5 | 2,387–2,603, 2,603–2,608, 2,608–2,862.5, 2,862.5–2,877.5 |
| Dance Floor Geography, sweeper, break | 2,877.5–3,138.5, 3,138.5–3,143.5, 3,143.5–3,263.5 |
| Friday in the Foyer, link 6, bed | 3,263.5–3,545, 3,545–3,560, 3,560–3,600 |

**Hour B**, H = 499,362, from 13:00, uses pool 0 and also leaves no time unused.

| Item | Start to end |
|---|---|
| Identifier, news | 0–10, 10–130 |
| Every Phone in Town, sweeper, Hidden on Side B, link 1 | 130–390, 390–395, 395–632.5, 632.5–647.5 |
| Break, Borrowed Jacket, sweeper | 647.5–767.5, 767.5–1,023, 1,023–1,028 |
| Lighthouse Goodbye, link 2, Thunder in the Spare Room, sweeper | 1,028–1,273.5, 1,273.5–1,288.5, 1,288.5–1,593.5, 1,593.5–1,598.5 |
| Learner in the Lane, link 3, Call Me When the Rain Quits, sweeper | 1,598.5–1,840.5, 1,840.5–1,855.5, 1,855.5–2,120.5, 2,120.5–2,125.5 |
| Break, Neon Umbrella, link 4 | 2,125.5–2,245.5, 2,245.5–2,499.5, 2,499.5–2,514.5 |
| Concrete Heartbeat, sweeper, Good Side of Goodbye, link 5 | 2,514.5–2,753.5, 2,753.5–2,758.5, 2,758.5–2,950.5, 2,950.5–2,965.5 |
| Break, Kilometre Nine, sweeper | 2,965.5–3,085.5, 3,085.5–3,277.5, 3,277.5–3,282.5 |
| Last Call for Summer, link 6, bed | 3,282.5–3,545, 3,545–3,560, 3,560–3,600 |

### The host

Isabel is resident `p0834`: 50 years old, an office worker from 09:00 to 17:00, English only, with the traits kind, patient and playful. Scripts and captions use "they" where a pronoun is needed. In the population file Isabel is the only English-only resident aged 50 to 60 with office duty who is cheerful, kind or outgoing. Links are recorded, so Isabel is on the air day and night. Cast the voice with `voices.cast('p0834')` and use its result as the brief: relaxed, smiling, at a mean of 140 words a minute and never above 150.

Isabel was born about 1976, so first-hand memories start around 1980. An earlier story is told as something a parent, neighbour or caller said.

### Speech clips

Every clip has a fixed length, padded inside its own ending music, so the log never moves. Word limits are the clip's speaking time at 150 words a minute.

| Kind | Clips | Length (s) | Frames each | Word limit |
|---|---|---|---|---|
| Back-announcement, two takes for each song | 90 | 15 | 720,000 | 36 |
| Memory, seven for each season | 28 | 15 | 720,000 | 36 |
| Greeting, three for each of six parts of the day | 18 | 15 | 720,000 | 36 |
| Quiz: 13 quizzes of clue one, clue two and answer | 39 | 15 | 720,000 | 36 |
| Sweeper | 13 | 5 | 240,000 | 10 |
| Identifier | 5 | 10 | 480,000 | 22 |
| House spot | 8 | 30 | 1,440,000 | 70 |
| Story | 8 | 192 | 9,216,000 | 300 |
| Bed, loops, 64 bars at 120 BPM, no voice | 1 | 128 | 6,144,000 | 0 |

Links total 175 clips and 2,625 s. Under a voice the music sits a chosen 18 LU below it. Links, sweepers and house spots are mono. Songs, stories and the bed are stereo.

- **Back-announcement.** Give the title and act, then one invented detail about the record or one small confession. Take 0 leads with the song, take 1 with the detail. Example: "Text Me Home, by Nova Brightly. My sister and I still do that. Midnight, one word each: home. If she forgets, I ring the house. It's Isabel, on Rewind Street."
- **Memory.** One object, one place and one feeling. Winter: skate laces, the storm in 1978 told by a neighbour, block heaters, the department store window, soup on the stove, snow days on the kitchen radio, an odd mitten. Spring: opening the windows, a first bicycle, mud, maple syrup, prom clothes, a cassette in a coat, baseball sign-up. Summer: long distance after eleven, the drive-in, a paper route, a corner-store freezer, a roller rink, porch storms, a first pay packet. Autumn: a new pencil case, leaves, the festival parade, a stadium flask, the last patio night, a school dance, clocks going back.
- **Greeting.** Say the part of the day, who is probably listening and what is coming. Parts start at 00:00, 05:00, 09:00, 12:00, 15:00 and 18:00. Never state the exact time.
- **Quiz.** Clue one gives a local or household detail, clue two an easier one, and the answer gives the year and why.
- **Sweeper.** The station name and one phrase, for example "Rewind Street. You knew every word once."
- **Identifier.** The name, the frequency and "Kitchener and Waterloo" over a five-note theme.
- **House spot.** Three for the station, one each for the food bank, the library, winter tires, calling an old friend and the quiz. They play only until radio-ads supplies its own.

Jokes are about the host, never about a listener, a group or being old. No script invents a crime, death or scandal, or gives news, weather or traffic.

### Which clip plays

No choice uses a random call, so every receiver and reload agree. `day` is the number of Toronto calendar days since 1 January 1970, and `hour` the Toronto hour. Indexes count from 0.

- **Identifier:** H mod 5. **Sweeper** n in the hour: (8H + n) mod 13. **House spot** n: (12H + n) mod 8.
- **Odd H, a memory hour.** Link 1 is a greeting, link 3 and link 5 are memories, and the others are back-announcements. The greeting is part × 3 + (day + hour) mod 3. Memory number j in the hour is (2 × floor(H / 2) + j) mod 7 in the list for the season.
- **Even H, a quiz hour.** Link 1 is clue one, link 3 clue two and link 5 the answer. The others are back-announcements. The quiz is floor(H / 2) mod 13, so it repeats after 26 h and moves by two hours each day. All 4,392 even hours of 2028 have at least five links.
- **Back-announcement:** the song that just ended, take floor(H / 3) mod 2.
- If a back-announcement would follow a story, play the next memory in place of it.

In hour A, day is 20,806. The greeting is 3 × 3 + (20,806 + 12) mod 3 = 10. The first memory is 499,360 mod 7 = 1, so links 3, 4 and 5 are winter memories 1, 2 and 3. Link 4 follows the story. floor(H / 3) = 166,453, so links 2 and 6 use take 1. In hour B the quiz is 249,681 mod 13 = 3 and the take is 166,454 mod 2 = 0.

### Nostalgia stories

At 08:00, 12:00 and 17:00 in Toronto, one story replaces the hour's first stand-in song. The story number is (3 × day + slot) mod 8, where the slots are 0, 1 and 2. At noon on 19 December 2026 it is 62,419 mod 8 = 3. A story and its stand-in have the same 9,216,000 frames, so nothing else in the log moves. All 1,098 such hours of 2028 had a stand-in. If one is missing, the story is skipped.

A story has a 6 s theme, about 75 s of talk, a 30 s excerpt of a station song, about 75 s of talk and a 6 s theme. Isabel narrates, and up to two actors play invented listeners. Actors say so in the closing line: "with voices from the Rewind Street players".

| No. | Story | Dated fact it may use | Excerpt |
|---|---|---|---|
| 0 | The Last Trolley | Electric buses ran from 1 January 1947 to 26 March 1973 | 04 |
| 1 | Snowed In | The storm of 25 to 27 January 1978 | 12 |
| 2 | The Clock at the Fire Hall | The old city hall clock tower returned to Victoria Park in 1995 | 01 |
| 3 | Saturday at the Market | The new Kitchener market building opened in 2004 | 06 |
| 4 | Side B | None. How to time a mixtape | 26 |
| 5 | The Rink | The city's junior team won national titles in 1982 and 2003 | 13 |
| 6 | Listener Mailbag | None. Three invented letters | 28 |
| 7 | The Parkway Before It Had a Name | Work began in 1966 and sections opened from 1968 to 1971 | 11 |

### Quiz years

| No. | Year | Fact for the answer |
|---|---|---|
| 0 | 1970 | The autumn festival became a company on 29 December |
| 1 | 1973 | The last electric trolley buses ran in March |
| 2 | 1975 | Kitchener hosted the national junior hockey final |
| 3 | 1978 | The great January blizzard |
| 4 | 1982 | Kitchener's junior team won its first national title |
| 5 | 1984 | Two founders started a small wireless company in Waterloo |
| 6 | 1989 | The buskers came to Waterloo for the first time |
| 7 | 1993 | Kitchener opened a new city hall |
| 8 | 1995 | The clock tower was rebuilt in Victoria Park |
| 9 | 1997 | The rail line became the Iron Horse Trail |
| 10 | 2001 | Waterloo opened its big east side recreation park |
| 11 | 2003 | The junior team won its second national title |
| 12 | 2004 | Kitchener's new market building opened |

Store the source link beside each fact. If a source is contradicted, drop the quiz or story and use the next number.

### Listeners

The station gives these values to the taste score in radio-broadcast-system.

| Field | Value |
|---|---|
| Core ages | 40–64, with one point for 30–39 and 65–74 |
| Tags | `cheerful`, `family-first`, `homebody`, `patient` |
| Duties | `office`, `shop`, `kitchen` |
| Peak hours | 09:00–17:00 in Toronto |

Resident `p0060`, a 44-year-old office worker with two of the tags, scores 3 + 6 + 2 + 2 = 13 at noon and 11 at 20:00. The weights are 169 and 121. Of 2,493 residents, 777 are in the core ages, 515 are within ten years of them, 464 have one tag, 23 have two, one has three and 875 have a matching duty. Off-peak, 1,706 residents score above 0.

### Fixed places

| Place | Rule | Hours |
|---|---|---|
| Diners | Unit 553610427 and every later tenant with trade `diner` | From business-hours-and-staffing, or 10:00–19:00 daily |
| Convenience stores | Every tenant with trade `convenience` | The same |
| Offices | Every reception desk drawn in an office building's lobby, with or without a person at it | From that item, or Monday to Friday 09:00–17:00 |

The diner needs its own rule. `src/things/map-icon-set/campus.ts` files it under "meal", which would otherwise give it the restaurants' station at 103.5. Each place has one receiver of class `shop`: gain 0.50, near limit 2 m, far limit 24 m, band 100 to 12,000 Hz. It sits at the visible till or reception desk, because no radio prop exists. When home-electronics supplies one, move the point to it. Each place has one receiver only, so radio-broadcast-system's own shop rule must skip the places listed here.

**Under a floor.** In and Out Convenience lies inside the outline of tower 1173519103. The tower's floor plate at 13.305 m lies between the player's ear at 13.533 m and the till at 12.916 m. All 311 clear standing points tried in the shop gave strength 1, a quarter of the gain with a full cut at 1,000 Hz. Give this receiver's point `shell: '1173519103'`, an existing field of audio-system's `Point` that skips that building. The same trace then gave 0 at 291 points and 0.5 at 20. The tower's own floors then no longer muffle this radio, which is accepted.

**Office lobby.** The lobby at 50 Westmount Road North is built as outdoor site geometry in `src/west-office-lobby.ts`. It has no room record, doors or staff, and audio-system does not see its glass. The radio there follows the weekday hours alone, and is heard at strength 0 from outside until milestone 7 registers the glass with audio-system as surfaces.

**Jukebox.** An accepted press takes the diner receiver's level to 0 over 200 ms. It returns over 200 ms, 5.146 s after the press on the audio clock. The stream runs on, so the radio returns at the clock's position. The jukebox ignores a press during its tune. Both fades match the broadcast item's switch-off.

## States and edge cases

- **Station state.** `held` until every clip has passed the audit and has a cleared record. `ready` after that. `held` again if rights for more than two songs are lost, a chosen limit. While it is held, the shipped dial skips 105.3, and shops assigned to it are silent.
- **Rehearsal.** A `?qa` page can load unapproved clips. Other pages never request one.
- **No cleared singer.** The song stays in rehearsal and is listed by name. At most six songs, a chosen limit, may be released as instrumentals, one from each kit at most. Never use an unlicensed or imitated voice.
- **A song is withdrawn.** The bed fills its remaining time at once. Keep its row and length, and point them at the looped bed until a new song of the same length is ready. Without the row of song 25 the script gives K = 2 and 1,369 bad hours, 15.6 percent, which fails the audit. A memory replaces its back-announcements, and stories that quote it are skipped.
- **Clip missing or corrupt.** The broadcast item plays the bed for the clip's exact length and reports it once. If a story fails to load, play the bed, not half of the song.
- **A place closes mid-song.** The receiver goes off at closing time and rejoins at the clock's position, by the broadcast item's rule.
- **Jukebox interrupted.** If the player leaves the room, pauses or travels during the tune, release the level at once. The jukebox's own countdown runs only in the player's current room and freezes when they leave, so never wait for it. A failed audio context must not leave the diner silent.
- **Clock change days.** The skipped hour starts at 02:00 and the repeated one at 01:00, so neither holds a story. The two repeated hours have different songs, because H differs.
- **Emergency alert or live show.** The broadcast item's order applies.
- **Isabel is at the office, asleep or dead.** The recorded links go on. No item reports a death today. When one does, use only clips with no host after the next hour starts: sweepers in link places with the bed behind them. Another item may supply a new host.
- **Start-up failure.** One error that escapes `setup` stops every feature and the map. Catch a bad song table or catalogue there, report it, and leave the station `held`.
- **Stop and restart.** Disposing the contribution removes the receivers, the jukebox listener and all rows. A second start gives the same frame.

## Interfaces

### Files

Runtime code goes in `src/things/radio-station-classic-hits/`: `thing.ts` registers the station, `index.ts` exports the service, `songs.ts` holds the song table, `choose.ts` the pure clip rules, `places.ts` the receiver rules and `qa.ts` the test controls. Tools go in `tools/things/radio-station-classic-hits/`: `plan.mjs` for the year test, `compose.mjs` for scores and stems, `pack.mjs` for delivery files, `places.mjs` for the coverage list and `check.mjs` for proof. Song projects, scripts, `names.json` and sources stay under `tools/things/radio-station-classic-hits/projects/`. Finished audio and one `catalogue.json` go in `public/assets/things/radio-station-classic-hits/`. Pure rules have tests in `tests/radio-station-classic-hits.test.mjs`.

### Service

```ts
type Kind='song'|'story'|'back'|'memory'|'greeting'|'quiz'|'sweeper'|'identifier'|'house'|'bed'
type Clip=Readonly<{id:string,kind:Kind,frames:number,title:string,act?:string,era?:number,
 state:'missing'|'rehearsal'|'cleared'|'withdrawn',reason?:string}>
interface RewindStreet{
 clips():readonly Clip[]
 choose(hour:number,slot:Readonly<{kind:string,index:number,after?:string,track?:string}>):string|undefined
 quiz(hour:number):Readonly<{index:number,year:number}>|undefined
 story(hour:number):Readonly<{index:number,replaces:string}>|undefined
 places():readonly Readonly<{id:string,point:Point,reason:string}>[]
}
```

`choose` returns an asset ID with the same frame count as the slot, or `undefined` for the broadcast item's own choice. Songs are IDs `rch-01` to `rch-45`. `Point` is audio-system's `{x, y, z, shell?}`, where x is east, z is south and y is height.

### What it needs from others

Do not add `thing.ts` until radio-broadcast-system has passed its milestone 6, which delivers contributed catalogues, live claims and shop hours. The phone in check 22 needs its milestone 7. List radio-broadcast-system, sound-asset-pipeline, audio-system, voice-pipeline, game-clock and resident-model in `requires`. A missing ID there stops the whole start-up, so never list an item without code: original-music-pipeline, radio-ads, radio-news-and-traffic-reports, business-hours-and-staffing, commercial-unit-tenancy or home-electronics.

- **radio-broadcast-system.** Use `contribute('radio-station-classic-hits', 'classic-1053', …)`, `receiver`, `now` and `log`. Its spec does not say how a link or sweeper is chosen. [radio-station-country](radio-station-country.md) asks for an optional `choose(slot)` in `Contribution` and an optional `revision` accepted only on `?qa` pages. Use both, with one extension: `choose` is also asked for a track, and may answer with another clip of the same frame count. Refuse any other answer and keep the track. If neither exists, milestone 1 here adds `revision` and milestone 4 adds `choose`. Without `choose`, use a `live` claim for each story, and only general memories as links.
- **original-music-pipeline.** Needed from each record: asset ID, frames, title, act, tempo, key, mood, stems, clean version, composer and performer grants, and caption lines. Until then `compose.mjs` stores these fields.
- **voice-pipeline.** Use its casting, script and rights fields for Isabel and the story actors. Recorded clips play in the station stream, so they do not call `speak`, which sounds at the strongest receiver only.
- **sound-asset-pipeline.** Deliver chunks of at most 192,000 frames as MP3, 160 kbit/s stereo and 96 kbit/s mono, in scope `programme:classic-1053`. That item's manifest is bundled in the main script at about 706 bytes a row. This station's 3,943 rows, about 2.8 MB, must stay out of it. Today the service reads only that manifest, and the packing tool demands the five core sounds in every catalogue and tests ±1 LU on each file. A quiet introduction or a fade fails that. radio-station-country lists the changes: `adopt(owner, manifest, credits)`, which adds checked rows at run time, an add-on catalogue without core sounds, and loudness measured over the whole programme. Whichever station is built first makes them, here in milestone 2. Test tones and rehearsal clips have no listening record, so serve them from a plain index through the broadcast item's `?qa` provider.
- **radio-ads.** Its `fill` replaces the house spots. If it is absent, `choose` supplies house spots as advertisements.
- **radio-news-and-traffic-reports.** Its bulletins fill the news slot through `publish`.
- **business-hours-and-staffing, commercial-unit-tenancy.** Read open hours, trades and desks. Neither has code. Use the fallback hours above and a fixed list of the seven places, because `campus.ts` exports door entries but no tills, diner trade or offices.
- **src/city-diner.ts.** It has no hook today. Export one set of listeners, `jukeboxPlayed`, and call each with the room and 5.146 s when a press is accepted. A set at file level survives the room being rebuilt. This item keeps its own timer and watches `rooms.active` for the exit. `src/main.ts` gains one `classicHitsQA` getter on `walk`.

### Hooks for others

hobby-vinyl-collecting, phone-music-and-podcasts and hobby-music can read title, act and era through `clips()`. radio-and-recording-studios may give Isabel a studio.

## Coverage

These seven places exist in the game today. Positions come from building the rooms in code without a browser. Values are metres east, metres south and height.

| Place | ID | Receiver point |
|---|---|---|
| Mel's Diner | 553610427 | 514.709, −334.633, 10.981 |
| Campus Convenience | 553610434 | 502.771, −271.917, 11.696 |
| Lester Convenience | 2100280113 | 507.369, −637.834, 13.734 |
| In and Out Convenience | 2100239001 | 781.180, −474.317, 12.916 |
| University Convenience | 39606049 | 324.312, −298.445, 9.397 |
| Shell Select | 133938883 | 177.168, −808.871, 9.299 |
| Office lobby, 50 Westmount Road North, at the reception desk between its two monitors | 67691661 | 382.840, 1,012.502, 0.855 |

The broadcast item's rules add the player's cars, passing cars, home radios and phones in both cities, with no list here. `places.mjs` walks the tenancy, building and campus data for Waterloo and Kitchener and prints every diner, convenience store and office reception with its point and reason. Each one must be `placed`, `closed`, `no interior` or `no point`. Kitchener has no enterable tenant data yet, so its rows appear as `no interior`.

A place whose owner has already chosen another station keeps that choice.

## Art direction

This item draws nothing: 0 triangles, 0 draw calls and 0 MB of textures.

**Sound of the station.** Songs should pass as finished records of their time. The theme and the bed share one tune, on electric piano, brushed drums and a soft horn.

**Making the songs.** Write each song as a score file with sections, chords, melody, lyrics and drum patterns. Render each instrument to its own stem offline at 48,000 Hz and 24 bits, from samples whose licences permit release. Mix, apply the kit's band and space, and save a stereo master at −22 LUFS ± 1 with a peak of at most −2 dBTP. Nothing is synthesized while the game runs.

**Originality.** For each song store the score, its author or tool and version, all grants and a listening record. `compose.mjs` compares every pair of the 45 melodies as interval and rhythm sequences and refuses a shared run of 12 or more notes, a chosen limit. A named person then listens for likeness to a known record. Music may follow the habits of an era but never one named act or song. Until a person has listened, the song is `rehearsal`.

**Speech.** Isabel is one consistent voice, −20 LUFS ± 1 and close to the microphone. Use a performer or a licensed synthetic voice with rights to edit and redistribute, and credit a synthetic voice as synthetic. Every spoken word and sung line has a caption with a start and end time.

**Download and memory.** Sizes are seconds × 20,000 bytes for stereo and × 12,000 for mono.

| Group | Seconds | Bytes (MB) | Chunk files |
|---|---|---|---|
| Songs | 10,816 | 216.32 | 2,722 |
| Stories | 1,536 | 30.72 | 384 |
| Links | 2,625 | 31.50 | 700 |
| Sweepers, identifiers, house spots | 355 | 4.26 | 105 |
| Bed | 128 | 2.56 | 32 |
| Total | 15,460 | 285.36 | 3,943 |

The project's asset folder holds about 234 MB in 5,473 files today, so this more than doubles it. Players download only what plays, at most 3,600 × 20,000 = 72 MB for each hour of listening. The game keeps two decoded chunks for the station, 2 × 192,000 × 2 × 4 = 3,072,000 bytes, however many radios play. The song lengths and clip states sit in `songs.ts`, so the log needs no download. `catalogue.json` loads on the first tune to 105.3 and may take at most 450,000 bytes, which is chosen: 255 clip rows of about 450 bytes, and 3,943 chunk rows of 70 bytes, are 390,760 bytes. Lyrics and captions sit in one small file for each clip.

## Milestones

```json
[
  {
    "title": "105.3 plays the right song at the diner till",
    "goal": "Register the station, the 45-song table and the year test, and play a labelled test tone for every kind of clip, bed included, from a test receiver at Mel's Diner till at the exact place the clock gives."
  },
  {
    "title": "Fifteen finished songs fill one hour",
    "goal": "Let the asset pipeline take a separate station catalogue, then compose, render, pack and caption the 15 songs of pool 2, so the noon hour in the diner and the car plays real music from four decades."
  },
  {
    "title": "All 45 songs rotate through the day",
    "goal": "Finish the other 30 songs, pass the audit, balance and likeness checks, and keep any uncleared song off the shipped dial."
  },
  {
    "title": "Isabel talks between the songs",
    "goal": "Add 136 back-announcements, memories and greetings, plus sweepers, identifiers, house spots and the bed, with captions and the clip rules."
  },
  {
    "title": "Nostalgia stories and Name the Year",
    "goal": "Add eight three-minute stories at 08:00, 12:00 and 17:00 and 13 quizzes across the even hours, without moving anything else in the log."
  },
  {
    "title": "Diners, shops, offices and fitting listeners",
    "goal": "Place receivers in the diner, five convenience stores and the office lobby with opening hours, a polite jukebox and the listener scores."
  },
  {
    "title": "Every matching place in both cities",
    "goal": "Finish map coverage from the tenancy and building data, the rights ledger, loading failures, restart and the performance limits."
  }
]
```

## Acceptance checks

None of these checks has been run, because the station does not exist and this computer could not run the game. Expected numbers come from the rules above, the current code and a Node script that applies the broadcast rules.

**Shared start.** Use the setup of radio-broadcast-system: Chrome with Metal, 960 × 540, pixel ratio 1, a local `?qa` page, `Date.now` at 2026-12-19T17:19:00Z before load, its `Math.random` seed 12345 and a null answer for `**/conditions`, which gives dry weather near −3 °C. Wait for `walk.things.ready`, and turn sound on with the speaker button. Call `radioQA.fixture(3)`, never `fixture(5)`, because that one registers its own station at 105.3. Then call `classicHitsQA.load(kind)`, with kind `tones` for milestone 1 and `rehearsal` after it. `rehearsal` plays finished clips and keeps the tone for any clip, bed or link not yet made. Both pin revision `1`. Until milestone 6, put a test receiver at the diner till with `radioQA.place('diner-till', 'shop', point, 'classic-1053')`. Call `radioQA.clock` with 2026-12-19T17:20:00Z, which is 12:20:00 in Toronto and 1,200 s into hour A. For an earlier time, or another day, use a new page whose `Date.now` is one minute before it. Another feature can stop a long skip early, so confirm that the clock reached the time asked for. Call `walk.freeze(true)` before `walk.go` and `walk.freeze(false)` after it. Allow ± 0.25 s for a clip position and ± 0.005 for a gain.

**Test controls.** `walk.classicHitsQA` exists only on `?qa` pages. It has `load(kind)`, `expect(hour)`, which returns the log from the separate Node reference, `omit(ids)`, `deny(id)`, which withdraws a clip's rights, `score(profile, minute)`, `places()`, `jukebox()`, which calls the same jukebox action as the player's key, `go(place)` and `read()`. `read()` gives the clip, its frame, the replaced song, the receiver level and distance, bytes loaded and time used by the last choice. The first milestone to use a control builds it.

**Positions.** Values are metres east, metres south, yaw and pitch in radians. The feet are on the floor.

- **D**, at the diner till: (515.638, −333.237, 0.6508, 0.14), floor 9.996 m. The till is 1.786 m away, inside 2 m, so the gain is 0.50. The wide camera is at the jukebox pose **J**, turned towards the till, with a 76° field.
- **J**, at the diner jukebox: (520.193, −321.685, 2.7507, 0.14). The till is 14.07 m away, so the gain is 0.50 × 2 / 14.07 = 0.0711.
- **O**, on the pavement 3 m outside the diner door: (522.903, −317.249, 0.45, 0). The till is 19.226 m away. The gain is 0.50 × 2 / 19.226 × 4 × (1 − 19.226 / 24) = 0.0414 with a clear path, or 0.0207 through the shut glass door at strength 0.5. The wide camera is at (525.948, 12.5, −310.946), looking at (521.598, 11, −319.950), with a 60° field.
- **S**, by the parked white SUV: (255.950320478, −245.389201714, −1.080419052, 0.3). Press E and choose "Get keys · $12" to sit in it. The wide camera is at (247, 14, −240), looking at (257.449984387, −246.189831566), with a 60° field.
- **W**, in the lobby at 50 Westmount Road North: (381.299, 1010.603, −2.460, 0.14), ground −0.44 m. The desk point is 2.465 m from the ear, so the gain is 0.50 × 2 / 2.465 = 0.4057.
- **V**, in In and Out Convenience: (783.453, −474.362, 2.6464, 0.14), floor 11.933 m. The till is 2.356 m away, so the gain is 0.4245 with the `shell` above and 0.1061 without it.

### Checks

1. Milestone 1, player view at D. Expect Text Me Home's test tone at 1,200 − 1,050 = 150 s, which is frame 7,200,000, in chunk 37 at 2 s in. Expect gain 0.50 from the till's point. Turn half round and the sound must change sides.
2. Milestone 1, wide view. Stand at J and expect gain 0.0711 and the same frame as `now('classic-1053')`. Images from the wide camera with the item on and off must be identical.
3. Milestone 1, edge case at D. Compare `log('classic-1053', 499361)` and hour 499,362 with the two tables above and with `expect`. Every start, end, kind and song must match, before and after a reload. Set 17:59:55Z and expect the closing bed, then the identifier at 18:00:00Z. In a new page `omit` 20 songs from the end of the table, which leaves one pool of 5,836 s. Expect 212 hours above 45 s, or 2.4 percent, so the station is `held` and 99.5 is followed by 107.5.
4. Milestone 1, year test without a view. Run `node tools/things/radio-station-classic-hits/plan.mjs --revision 1 --year 2028`. Expect 8,784 hours, three pools of 3,609, 3,603 and 3,604 s, 10 hours above 45 s unused, a worst case of 159 s, 8,774 hours of 12 songs and a lowest weekly Canadian share of 53.1 percent. Run it with the final revision and require at most 1 percent of hours above 45 s and at least 35 percent Canadian.
5. Milestone 2, player view at D. Expect Text Me Home at 150 s with a sung vocal. Its caption lines start within 0.25 s of the lyric sheet. At 12:21:28 it ends on a played stop with no fade by the game. At 12:21:43 Parking Lot Parade starts, and its voice enters after 4 × 240 / 172 = 5.58 s.
6. Milestone 2, wide view at S, seated, with the following camera. The radio starts on 91.5. Press full stop once for 99.5 and, 1 s later, once more. Expect 105.3 after the broadcast item's short static, and gain 0.80 in stereo. Get out, call `radioQA.car(10, 1, 'classic-1053')` and expect one mono point at 0.90 × 2 / 10 = 0.18 on the same frame.
7. Milestone 2, edge case at S, seated. Set 12:30:00 and expect Fresh Asphalt at 1,800 − 1,798.5 = 1.5 s. In a new page call `radioQA.fail` for its asset at 12:20:00, then set 12:29:50. Expect the bed from 12:29:58.5 for exactly 256.5 s and one report. Open a page without `?qa` while any clip is in rehearsal, sit in the SUV and press full stop through one full turn of the dial. Expect no 105.3 and no request for a clip under this item's folder.
8. Milestone 3, player view at D. Set 13:05:00 and expect Every Phone in Town at 300 − 130 = 170 s. In a new page loaded at 14:23:00 set 14:24:00 and expect Girl in the Glass Arcade at 1,440 − 1,339 = 101 s, from pool 1. A listener who has not seen the table names the decade of ten songs from their first 30 s. Require eight right, a chosen limit. Without a listener report the result as missing.
9. Milestone 3, wide view at S, standing, with a car at 10 m on 105.3. Set 13:27:00 and expect Learner in the Lane at 1,620 − 1,598.5 = 21.5 s at gain 0.18. Drive the sound past with the car at 4 m, then 42 m, and expect 0.45 and 0.0214.
10. Milestone 3, edge case at D. At 13:05:00 call `deny('rch-25')`. Expect the bed within one frame's fade and for the song's remaining time, then the sweeper at 13:06:30. Hour 499,365 uses pool 0 again. Set 16:24:30 and expect the bed in that song's place, from 16:24:19.5 to 16:28:39.5, unchanged times for the rest and a passed audit. Withdraw two more songs and expect `held` with the three names.
11. Milestone 3, catalogue test without a view. Run `check.mjs songs`. Expect 45 files with the listed lengths, 519,168,000 frames, 22 acts, at least 14 lead voices, decades of 11, 17, 9 and 8, and no shared run of 12 notes. Measure each master at −22 LUFS ± 1 and at most −2 dBTP. The report names every song without a cleared vocal, rights record, name search or listening record.
12. Milestone 4, player view at D. At 12:21:28 expect Isabel's take 1 for Text Me Home, because 166,453 mod 2 = 1, for exactly 15 s. In a new page loaded for 12:10:30 expect greeting 10 at 12:10:41.5. Captions name Isabel once and follow the words within 0.25 s.
13. Milestone 4, wide view at O. At 12:29:43.5 expect winter memory 1 through the shut door at 0.0207, with a 4,000 Hz blend. A shop door stays open for only about 2 s after a press, so walk to it until "Pull" is offered, press E, and read the distance d from `read()`. Within 18 m of the till expect 0.50 × 2 / d while the door is fully open, about 0.06, and half of that once it has shut. A caption appears only while this receiver is the strongest audible one.
14. Milestone 4, edge case at D and in data. In hour A expect identifier 499,361 mod 5 = 1 and sweepers 1 to 6, because 8 × 499,361 mod 13 = 1. In hour B expect identifier 2 and sweepers 9, 10, 11, 12, 0 and 1. Run `choose` for all of 2028. Expect no missing clip, no clip with the wrong frame count, and no song with the same take in two plays 3 h apart. Remove `fill` and expect house spots 4, 5, 6 and 7 in the first break of hour A.
15. Milestone 5, player view at D. Set 12:36:18. Expect the end of the break, then Saturday at the Market from 12:36:20 to 12:39:32, and winter memory 2 after it. Telephone Table must not play. The excerpt starts after about 81 s, and the captions name each speaker.
16. Milestone 5, wide view at S, standing, with a car at 10 m on 105.3. Set 12:38:00 and expect the story at 2,280 − 2,180 = 100 s at gain 0.18. At 12:39:47 expect Last Bus to Satellite Town at its first frame, as it would without the story.
17. Milestone 5, edge case at D. In hour B expect quiz 3 with clue one at 13:10:32.5, clue two at 13:30:40.5 and the answer, 1978, at 13:49:10.5. In a new page loaded at 11:59:00 on Monday 21 December, set 12:21:10. There H = 499,409 and day 20,808, so expect story 62,425 mod 8 = 1 in place of Snow on the Antenna from 12:21:08 to 12:24:20. Remove both stand-ins of a pool from a test log and expect the story to be skipped with no gap.
18. Milestone 6, player view at D, with the item's own receiver. Call `jukebox()` at 12:20:00. Expect level 0 by 200 ms and level 1 again at 5.346 s. A second call at 2 s must change nothing. The song is then at its clock position, about 155.3 s, with one stream and no restart. Repeat, and `walk.go` to O 2 s after the press. Expect the level to return within 200 ms, and to be 1 when the player goes back in.
19. Milestone 6, wide view at V. Expect the shop's receiver at its till at 0.4245 and strength 0. A strength of 1 means the `shell` is missing. Then load a new page at 2026-12-21T17:19:00Z, a Monday, go to W and set 12:20:00. Expect Text Me Home at 1,200 − 1,015 = 185 s at gain 0.4057. The strength should be 0. Take each wide image from 3 m behind the player and 2.2 m above the floor, or as near as the walls allow.
20. Milestone 6, edge case at D, then W. Load a page at 18:58:30, set 18:59:30 and use `radioQA.hours` for 10:00 to 19:00 with no late staff. Expect the receiver to be on at 18:59:59 and `off` at 19:00:00, and no sound from the empty room. At W on Saturday at 12:20:00 expect the office receiver to be `off`. In data expect `p0060` to score 13 at noon and 11 at 20:00, and `p0270`, aged 25 with no matching tag or duty, to score 0 at 20:00.
21. Milestone 7, player view. Call `go` for each of the seven places, on a weekday between 10:00 and 17:00. Each must be reachable on foot from the street and play the same frame. Walk into at least one without test controls.
22. Milestone 7, wide view at O. Play the diner receiver, a car at 8 m and a phone, all on 105.3. Expect one stream, one frame number and 3,072,000 decoded bytes. Run `places.mjs` for a Monday at noon and expect every diner, convenience store and office reception in both cities in the list, seven `placed` and none unexplained. From the pavement outside the lobby at W expect strength 0.5 through its glass.
23. Milestone 7, edge case at D. Delay the next chunk by 3 s and expect silence, then the clock's position. Hide the page for 30 s, then call `walk.things.flush()`, `stop()` and `restart()`. Expect one handle, one jukebox listener, no leaked chunk and the same clip as `expect`. Give one clip a missing grant and expect a held station that names it.
24. Milestone 7, performance at D, on the Apple silicon Mac mini. Record 60 s with the station off and 60 s with it on, in the same page, three times each, in turn. The median frame time may rise by at most 0.2 ms and the 95th percentile by 0.5 ms. Expect 0 new draw calls and triangles, a median `choose` time of at most 0.05 ms, and an hour's log inside the broadcast item's 5 ms. The main script may grow by at most 12,000 bytes compressed. Play one hour of log time and expect at most 72,000,000 bytes of audio. These limits are chosen.

## Out of scope

- The clock, log, stream, dial and receiver sound, which belong to radio-broadcast-system.
- Advertisements, news, traffic and live shows, which have their own radio items.
- Shared composing tools, stem player and file hosting.
- A studio for Isabel (radio-and-recording-studios), a radio prop (home-electronics) and more jukebox songs.
- Phoning in quiz answers, and real recordings, acts or station names.
