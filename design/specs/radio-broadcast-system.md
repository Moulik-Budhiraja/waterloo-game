# Radio stations, receivers and the shared broadcast clock

## Summary

Every radio station in the region is always on the air. What a station plays at any instant is worked out from the game clock, so tuning in lands in the middle of a song, and two radios on one station always play the same moment of it. This item supplies the station dial, the hourly programme log, the shared streams, the receivers and the tuning commands. It also decides which station each resident, shop and passing car has on. Songs, hosts, advertisements and bulletins come from other items through the hooks defined here. It draws nothing.

## References

All pages were read on 23 December 2026. No footage was watched or timed, so every timing that describes how play should feel is marked chosen.

- [Radio Stations in GTA V, GTA Wiki](https://gta.wiki/w/Radio_Stations_in_GTA_V). It says that the wheel can jump to any station or switch the radio off, and that reception fails when a car leaves a station's county. Take the direct jump and the off position, but not the interference, because every station here covers both cities.
- [Track list notes for a GTA V multiplayer mode, issue 407](https://github.com/WillMontgomery/fivem-br-gamemode/issues/407). These third-party notes describe separate lists for music, host lines, identifiers and adverts, and starting a list at the current time minus its start time to align players. In 38 measured songs the median length was 3:37 and the range 2:09 to 8:26. Take the method and the length range.
- [Radio stations in GTA IV, GTA Wiki on Fandom](https://gta.fandom.com/wiki/Radio_Stations_in_GTA_IV). Read only as a search summary. It reports that stations keep running in the background and that vehicles have one or two default stations. Take both.
- [Grand Theft Auto V controls, StrategyWiki](https://strategywiki.org/wiki/Grand_Theft_Auto_V/Controls). Read only as a search summary. It lists Q held for the wheel, the full stop key for the next station and the comma key for the previous one. Take the two step keys.
- [Media in Waterloo Region, Wikipedia](https://en.wikipedia.org/wiki/Media_in_Waterloo_Region), edited 31 July 2026. It gives the region's frequencies and formats. Take those, and none of the names.
- [CTV News on the closure of the 570 AM station](https://www.ctvnews.ca/kitchener/article/kitchener-radio-station-shuttered-as-part-of-rogers-closures/) and [CKGL, Wikipedia](https://en.wikipedia.org/wiki/CKGL). The station closed on 7 July 2026 and its licence was revoked on 30 November 2026. Take the empty 570 AM position for an invented talk station.
- [Understanding format clocks, TuneTracker Systems](https://www.tunetrackersystems.com/articles/understanding-format-clocks.html), May 2026. Its sample music hour has a 10 s identifier at the top, eleven music slots, and breaks at 10:30, 31:30 and 49:00 that total 8 minutes. Take that shape and the break times.
- [Numeris, Listening Trends in Canada, fall 2025](https://www.numeris.ca/resources/numeris-insights/listening-trends-in-canada-fall-2025). Radio reaches 80 percent of Canadians each week, with 53 percent of listening at home. So radios should be common in cars and homes.

In this repository the five audio and clock items required below have live code. original-music-pipeline and vehicle-catalogue have only wishlist entries. The code has four road car bodies, the City Style barbershop, Andrew Nuri Hair Studio upstairs in Linden Square and a shared kitchen in Ryan and Siegfried Halls. The mixer already has a `radio` bus and voice-pipeline a `radio` route. There is no radio set, no approved music asset and no handler for the full stop or comma keys.

## Player experience

The player starts a car and the radio comes up partway through a chorus. One key press gives a short burst of static, then another station partway through something. A few minutes later the first station has moved on by exactly that long.

The player parks and walks towards the barbershop. The song from the car plays faintly through the glass, at the same bar, and opens up as the player pulls the door. A car passes with its window down, on the same station, without an echo. Another passes with its windows up, and only a dull version gets through.

The host talks between songs and the news comes at the top of the hour. A student's room, a dentist's office and a retired couple's kitchen each have a different station on, and each choice makes sense.

## Behaviour and numbers

### The broadcast clock

Let B be the `instant` from game-clock's `now()`, in UTC milliseconds, except while that clock is held, as described under Keeping time. For every station:

- hour index H = floor(B / 3,600,000)
- position in the hour p = B mod 3,600,000, in milliseconds
- frame in the hour f = 48 × p, at 48,000 frames per second

At p = 3,599,999, f = 172,799,952, below the 172,800,000 frames of an hour. One millisecond later H rises by 1 and f returns to 0. Toronto's offset from UTC is always a whole number of hours, so the top of the hour on a wall clock is always p = 0, including on both days when the clocks change.

The hour's log is a pure function of the station ID, the catalogue revision, H and the fixed text seed `waterloo-radio-1`. Nothing about its progress is saved or ticked, so a reload, a second receiver and another computer agree. The log of a station with no listener is not built.

### The dial

The dial holds 21 stations in order of frequency, with the AM station first, then an Off position. FM positions run from 88.1 to 107.9 MHz in steps of 0.2 MHz, which is the North American channel plan. A frequency marked "region" is the real frequency for that format. One marked "chosen" is not listed for any station on the regional page and sits at least 0.8 MHz from every other row, so no two entries look like the same station. Names are chosen and need a name search by the station's own item before release.

| Position | Station ID | Working name | Format | Item | Basis |
|---|---|---|---|---|---|
| 570 AM | `talk-570` | Grand Valley Talk | talk | radio-station-news-talk | region, vacant |
| 88.3 | `campus-883` | Basement Radio | campus | radio-station-campus | region |
| 89.1 | `public-891` | Commonwire | public | radio-station-public | region |
| 89.9 | `french-899` | Radio Rivière | public | radio-station-french | region |
| 90.7 | `classical-907` | Long Gallery | quiet | radio-station-classical | region |
| 91.5 | `hits-915` | Kite | music | radio-station-hits | region |
| 92.3 | `hiphop-923` | Night Bus | music | radio-station-hip-hop | chosen |
| 93.7 | `christian-937` | Lantern | music | radio-station-christian | region |
| 94.5 | `electronic-945` | Undertow | mix | radio-station-electronic | chosen |
| 95.5 | `southasian-955` | Saffron Line | music | radio-station-south-asian | chosen |
| 96.7 | `adult-967` | Easy Porch | music | radio-station-adult-contemporary | region |
| 97.5 | `chinese-975` | Plum Rain | music | radio-station-chinese | chosen |
| 98.5 | `community-985` | Front Steps | community | radio-station-community | region |
| 99.5 | `hits-995` | Neon | music | radio-station-hits | region |
| 100.3 | `arabic-1003` | Cedar Night | music | radio-station-arabic | chosen |
| 101.1 | `latin-1011` | Patio Sol | music | radio-station-latin | chosen |
| 102.7 | `campus-1027` | Loading Dock | campus | radio-station-campus | region |
| 103.5 | `jazz-1035` | Blue Booth | quiet | radio-station-jazz-and-standards | chosen |
| 105.3 | `classic-1053` | Rewind Street | music | radio-station-classic-hits | region |
| 106.7 | `country-1067` | Gravel Road | music | radio-station-country | region |
| 107.5 | `rock-1075` | Low Gear | music | radio-station-rock | region |

A station appears on the dial, and can be chosen by a resident, only when its catalogue passes the audit below. Until then its row is held back and its frequency stays reserved. If no station is ready, the dial contains only Off. Never ship a placeholder song.

### The hour

Every hour adds up to 3,600 s. All figures below are seconds and are chosen. They follow the sample hour in shape, with 6 minutes of advertising instead of 8 on a music station, because the game has few advertisements.

| Format | Identifier | News and reports | Ads | Host links | Sweepers or promos | Silence | Programme | Sum |
|---|---|---|---|---|---|---|---|---|
| music | 10 | 120 | 360 | 8 × 15 = 120 | 8 × 5 = 40 | 0 | 2,950 | 3,600 |
| talk | 10 | 300 + 5 × 60 = 600 | 480 | 0 | 8 × 5 = 40 | 0 | 2,470 | 3,600 |
| public | 10 | 300 + 60 = 360 | 0 | 0 | 2 × 30 = 60 | 0 | 3,170 | 3,600 |
| community | 10 | 120 | 120 | 8 × 30 = 240 | 8 × 5 = 40 | 0 | 3,070 | 3,600 |
| campus | 10 | 60 | 60 | 8 × 30 = 240 | 8 × 5 = 40 | 4 × 12 = 48 | 3,142 | 3,600 |
| mix | 10 | 0 | 120 | 0 | 8 × 5 = 40 | 0 | 3,430 | 3,600 |
| quiet | 10 | 60 | 120 | 8 × 25 = 200 | 0 | 0 | 3,210 | 3,600 |

An advertisement lasts 30 s, so 360 s holds 12 of them. Breaks fall due at 10:30, 31:30 and 49:00 on every format with ads except mix, with the ad time shared equally. Talk has 480 / 3 = 160 s per break, so its breaks hold five advertisements and one 10 s station promo. Campus has two breaks of 30 s, at 10:30 and 49:00. Community and quiet have two breaks of 60 s at the same times. Mix has one break of 120 s at 31:30.

Build an hour as follows.

1. Place the identifier at 0 s and the news slot directly after it, at 10 s.
2. Walk through the hour's track order. Take a track if it fits in the programme time that is left, and otherwise pass over it.
3. Try every single swap of a taken track for one passed over. Apply the swap that leaves the least programme time unused, and keep the first in track order on a tie. Repeat until no swap helps, at most 20 times.
4. After each odd-numbered track place a sweeper, and after each even-numbered track a host link, until each kind runs out. Give campus silences to the first four links.
5. At the first item boundary at or after a due time, place the break or report that is due, after any sweeper or link. Place the earlier of two first.
6. After the last track place any break or report not yet placed. Close the hour with the station's instrumental bed. It fills the unused programme, link and sweeper time.

A song is never cut to fit. Talk, public and mix stations use the same steps with speech blocks or set sections as their tracks. A speech block lasts at most 240 s, so a talk station's report starts no more than 240 s, plus one break, late.

A track lasts from 129 s to 506 s. These are the limits in the measured list, 2:09 and 8:26.

### Track order

Deal the station's tracks, longest first and then by ID, into K pools, always onto the pool with the smallest total. K is the largest whole number for which every pool holds at least the format's programme time plus 506 s, the longest track. The extra track gives the swaps a choice. If no K does, use one pool that holds the programme time. Hour H uses pool H mod K. Within the hour, sort the pool by the 32-bit FNV-1a hash of `seed|station|revision|H|track`, then by ID. If two neighbours share an artist, exchange the second with the next track by another artist. Leave it if there is none.

Two pools differ by at most one track's length. A music pool needs 2,950 + 506 = 3,456 s. With 40 tracks averaging 217 s the library is 8,680 s. K = 2 gives pools near 4,340 s and K = 3 would average 2,893 s, so K is 2. With 35 tracks the library is 7,595 s and the mean for K = 2 is 3,797 s. Its smaller pool is at least 3,797 − 506 / 2 = 3,544 s, so 35 tracks are enough for two pools. With two or more, a song cannot return until a complete hour of other songs has passed. With one, it can return in the next hour.

If one pool cannot hold the programme time, the catalogue fails the audit and the station stays off the dial.

### Keeping time

Audio time and game time are different clocks. Each station stream has one anchor that pairs an audio-context time with a broadcast instant. All receivers on that station read the same anchor, so their positions differ by 0 frames. Once per second compare the anchored position with the game clock. The limits are chosen.

| Absolute error | Action |
|---|---|
| 0 to 0.25 s inclusive | Keep the anchor |
| Above 0.25 s, up to 2 s inclusive | Correct at the station's next item boundary |
| Above 2 s | Move every receiver on the station at once, with a 20 ms fade each way |

At a boundary, if the game clock is ahead, begin the new item that far in. If it is behind, leave that much silence, which is at most 2 s.

The clock falls behind the audio in three kinds of ordinary play. A time chosen in the settings skips the clock there, then holds `now()` still. So does a bus shift, where only the displayed clock runs at five times speed and `now()` makes one jump when the shift ends. And a frame advances the clock by at most 0.084 s, so below about 12 frames a second it runs slow. At 3.4 frames a second on a busy test computer it ran at 0.28 of real time, which passes the 2 s limit in under 3 s and would make every station jump back repeatedly.

All stations therefore share one offset, and B is `now().instant` plus that offset. When `now().instant` has not changed for 1 s of audio while the module is still being updated, add the audio time since it stopped, and go on adding. Otherwise, on a frame whose `dt` is at the 0.084 s limit, add the audio time since the last frame less 0.084 s. Measure both on the audio context, because `dt` is multiplied by five on a shift. Drop the offset when the clock jumps or a held clock moves again, and apply the table once. It is not saved, and `read()` reports it.

A completed time skip causes one move, on the clock's `subscribe` notice. That function also reports every tick. Ignore reasons `tick` and `exhaustion`, and calendar events, which carry a `kind`.

| Interruption | Clock today | Streams |
|---|---|---|
| Pause menu, hidden page, travel | Holds | Hold, then resume from the clock |
| Lift panel | Holds, because the frame loop stops | Fade over 20 ms once no update has come for 0.25 s, then resume from the clock |
| Window loses focus | Runs on | `src/sound.ts` silences them. Make one move on return if the error is above 2 s |
| Below about 12 frames a second | Runs slow | Keep playing. The shared offset takes up the difference |

### Streams and limits

A station stream holds the current 4 s chunk and the next one, and every receiver on that station plays from those same decoded chunks. In stereo that is 2 × 1,536,000 = 3,072,000 bytes. At most four stations sound at once, chosen because four use 12,288,000 bytes, or 38.4 percent of the 32,000,000 byte pool. All other sound except speech shares that pool. During a station change a fifth may be held briefly, for 15,360,000 bytes, or 48 percent.

The station of the player's own receiver always keeps a place. Rank other stations by the greatest gain among their receivers, then by dial order. A newcomer replaces a playing station only if its gain is at least 1.41 times greater for 1 s. This is about 3 dB and is chosen to stop two stations trading places. A receiver whose station has no place is silent.

At most eight receivers sound besides the player's own, of which at most four are on road cars. The first limit keeps radios to 9 of the mixer's smallest capacity of 32 voices. The second matches the four engine voices in `Stage.road()`.

### Receivers

A point receiver uses audio-system's transfer, r / max(r, d) × clamp(4(1 − d / R), 0, 1), where d is the distance in metres. A bed is heard only by its listener. All gains, distances and bands are chosen by the size and power of the thing that makes the sound. A point is mixed to mono and a bed stays stereo. The instrument applies the band with its own high-pass and low-pass filters, because an audio-system source has no band setting.

The gains here are source gains. The mixer then multiplies the radio bus by 1 in a car or indoors, 0.5 during a call, 0.6 in a menu, 0.25 under water and 0 when paused. Someone speaking to the player lowers it to 0.25. A line read through voice-pipeline uses that route's own gain of 0.75, 2 m and 24 m limits and 80–12,000 Hz band.

| Class | Kind | Gain | r (m) | R (m) | Band (Hz) | Use |
|---|---|---|---|---|---|---|
| `cabin` | stereo bed | 0.80 | – | – | full | Vehicle the player sits in |
| `car` | point | 0.90 | 2 | 48 | 60–14,000 | Any vehicle heard from outside it |
| `kitchen` | point | 0.45 | 1 | 16 | 150–9,000 | Kitchen and bedside radios |
| `shop` | point | 0.50 | 2 | 24 | 100–12,000 | Counter and ceiling radios |
| `worksite` | point | 0.80 | 2 | 40 | 120–10,000 | Garages and job sites |
| `portable` | point | 0.80 | 1.5 | 32 | 80–14,000 | Carried or placed speakers |
| `phone` | point | 0.35 | 0.5 | 8 | 400–8,000 | Phone loudspeaker |
| `earbuds` | stereo bed | 0.60 | – | – | full | The player's own earbuds only |

Each class at its near limit, a middle distance, near its far limit and at the far limit gives:

| Class | At r | Middle | Near R | At R |
|---|---|---|---|---|
| `car` | 0.90 at 2 m | 0.45 at 4 m | 0.0214 at 42 m | 0 at 48 m |
| `kitchen` | 0.45 at 1 m | 0.1125 at 4 m | 0.0161 at 14 m | 0 at 16 m |
| `shop` | 0.50 at 2 m | 0.125 at 8 m | 0.0333 at 20 m | 0 at 24 m |
| `worksite` | 0.80 at 2 m | 0.16 at 10 m | 0.0229 at 35 m | 0 at 40 m |
| `portable` | 0.80 at 1.5 m | 0.20 at 6 m | 0.0214 at 28 m | 0 at 32 m |
| `phone` | 0.35 at 0.5 m | 0.0875 at 2 m | 0.0125 at 7 m | 0 at 8 m |

A receiver also has a level from 0 to 1 that multiplies its gain. The player's level is 1. A resident's car level is 0.4 + 0.6 × h, where h is a hash of the driver's resident ID from 0 up to 1. Do not hash `Driver.id`, which is only a counter for the current page.

### Windows, doors, walls and floors

Buildings use audio-system's own path. An open way has strength 0, glass 0.5, a closed solid door 0.75 and a wall or floor 1. Gain is multiplied by 4^−s. Treble is a blend: a share 1 − s passes unchanged and a share s goes through a low-pass at 16,000 × 16^−s Hz. Only a strength of 1 is a full cut. The path covers points and not beds, and it ignores indoor barriers under 1.8 m.

Shop doors stay shut until someone opens them by hand. The "Pull" offer on E appears about 0.4 m from the City Style door. The door is fully open about 0.8 s after the press, stays open 2 s and is shut again about 4.3 s after the press. Its strength is 0.5 until it is fully open and 0 while it is open. With the door shut, its radio heard at 9 m through glass is 0.1111 × 0.5 = 0.0556, with a 4,000 Hz blend. The kitchen radio heard at 4 m through one wall or floor is 0.1125 × 0.25 = 0.0281, cut above 1,000 Hz.

This item applies a vehicle's cabin itself, with the same blend. With w the open fraction of the widest opening among windows, doors and a missing pane, the cabin strength is 0.5 × (1 − w).

| w | Strength | Gain factor | Low-pass of the blended share |
|---|---|---|---|
| 0 | 0.50 | 0.500 | 4,000 Hz |
| 0.3 | 0.35 | 0.616 | 6,063 Hz |
| 1 | 0 | 1 | No blend |

If the listener is also inside a vehicle, add that vehicle's strength. Two closed cars give 1, a factor of 0.25 and a full cut at 1,000 Hz. The class band also applies. Neither factor is applied twice.

A resident's window is open with probability 0.5 × clamp((T − 12) / 12, 0, 1), where T is `celsius` from environment-state. That is 0 at 12 °C, 0.25 at 18 °C and 0.5 from 24 to 28 °C. Above that it is 0.25, for air conditioning. In rain or snow it is 0. An open window has w from 0.3 to 1 by a hash of the driver's resident ID. The state is drawn once per trip and changes only when rain starts. These odds are chosen.

### Tuning

| Moment | What happens |
|---|---|
| Press at 0 ms | Commit the new station. Fade the old one over 20 ms and start static at gain 0.15. |
| Hold | Nothing more. Key repeat is ignored. |
| Release | Nothing. The next press is now accepted from the same key. |
| 250 ms | If the new station is decoded, stop the static and play it from the clock's current position. |
| After 250 ms, not ready | Stop the static and stay silent until ready. |
| 15 s, not ready | Enter `missing`, show the honest state and retry after 30 s. |

The 250 ms is chosen to cover a normal chunk load. A second press during tuning cancels the first at once. Choosing the current station does nothing and causes no static. In a vehicle the full stop key steps forward and the comma key steps back until radio-station-wheel claims them. Off lies between 107.5 and 570. `src/input.ts` does not pass these keys on, so add one `keydown` listener on `window`. It ignores repeats, modifier keys and text composition. A press while a menu, a blocked control state or a text field has focus is ignored and is not saved for later.

A radio can only be tuned by someone allowed to use it. The player may tune the vehicle they drive, radios in a home or shop they own or live in, and items they hold or have placed. At such a fixed radio within a chosen 1.6 m along the floor, inclusive, E steps to the next station. The offer is an interaction-arbitration provider in slot `interact`. That service also requires the set to be in view with a clear path. At any other radio there is no offer.

inventory-and-ownership holds the owner and permitted people of items. No code records ownership of a home or shop yet, so those radios make no offer until property-access-and-keys, which has only a spec, supplies the right.

### Who listens to what

Give each ready station a score S for a resident.

| Part | Points |
|---|---|
| Age inside the station's core range, or within 10 years of it | 3, or 1 |
| Station language, other than English, that the resident speaks | 4 |
| Station language, other than English, that the resident does not speak | S becomes 0 |
| Each matching personality or hobby tag, up to two | 3 |
| Job or study matches a station tag | 2 |
| Local time is in the station's peak hours | 2 |

S runs from 0 to 3 + 4 + 6 + 2 + 2 = 17. The chance of a station is S² divided by the sum of all S², so the range of weights is 0 to 289. Draw three presets without repeats, using hashes of the resident ID. If every score is 0, use the ready station with the lowest frequency. The weights are chosen.

Tags are the trait IDs and hobbies that personality-traits returns from `traits(id)` and `hobbies(id)`, such as `musical` or `night-owl`. Today resident-model gives everyone it generates `languages: ['English']`. Stations in other languages therefore score 0 for all residents, and the largest score is 3 + 6 + 2 + 2 = 13. The language row takes effect when residents have other languages. Do not guess a language from a name.

One listening session is one trip, one shift or one home activity. It uses preset 1 with chance 0.6, preset 2 with 0.3 and preset 3 with 0.1. A resident with the `stubborn` trait always uses preset 1. The station stays for the session unless an authorised person changes it. A moving car has its radio on with chance 0.7, which is chosen.

Station items supply core ages, languages, tags and peak hours. Defaults for shops are chosen by trade: barbers and salons 91.5, dental clinics 96.7, garages and gyms 107.5, diners, convenience stores and offices 105.3, restaurants and bars 103.5, libraries and galleries 90.7, and job sites 106.7. If that station is not ready, use the preset of the person on duty, or off if there is none. A tenant's own setting comes before the trade default. A venue playlist from venue-and-event-music wins, and the radio is off.

## States and edge cases

A receiver is always in one state: `off`, `tuning`, `playing`, `virtual` (on, but out of range or without a place), `missing` (content failed) or `gone`. Only `playing` sounds the programme. A `virtual` receiver that starts `playing` joins at the clock's position.

**Power.** A vehicle radio needs accessory or engine power. Starting the engine turns on the last station used in that vehicle, after its first chunk is ready. Switching the engine off fades the radio over a chosen 200 ms. The game has no engine switch today. A car is on while `drive.car` is set, and getting out parks it and turns it off. When vehicle-framework lets the player get out with the engine running, the cabin bed ends and the `car` point starts from the same anchor. A disabled, submerged or destroyed vehicle goes to `gone` within one frame. Today only `drive.operable(car)` can be read, for a disabled engine. The rest waits for vehicle-framework. Stealing or selling a vehicle keeps its station. A building without power silences its fixed radios. Battery radios and phones follow their own charge.

**Closed shops.** A shop radio is on only when the shop is open or a member of staff is inside. It goes off at closing and comes back mid-programme at opening. The code has no shop hours. business-hours-and-staffing has a spec and no code. Until it supplies them, use 10:00 to 19:00 every day, which is chosen, and the clock's Toronto time.

**Phones.** A phone receives stations over data. At 160 kbit/s this is 20,000 bytes per second, or 72,000,000 bytes per hour. The full 3,000,000,000 byte plan lasts 41.7 hours. The network charges bytes when `admit` accepts them and keeps a row for every event, so ask for one block of 60 s, or 1,200,000 bytes, before it plays. The length is chosen, and an unused part is not returned. If the network refuses data, the receiver enters `missing` and shows the network's reason, such as `airplane`, `no service`, `weak signal` or `data exhausted`. While it plays, hold `activity('media', true)`, which uses the battery four times as fast. Only the player's phone has a plan and a charge in the code. A resident's phone plays without either. FM sets are not affected.

**A chunk arrives late.** The stream goes silent at the last good frame. When a later chunk is ready, it joins at the clock's position with a 20 ms fade. It never repeats or delays programme. If an item's file is absent or corrupt, play the station's bed for exactly that item's length and report the asset once. If the bed fails too, the receiver is `missing`.

**Late news.** A bulletin must be published by hh:00:00.000 to be read at hh:00:10. One arriving a millisecond later waits for the next hour and is dropped if its own expiry has passed. The slot then carries standing headlines, or the bed. An item that is already on the air is changed only by an override or a rights withdrawal.

**Two programmes want one station.** An emergency alert wins over a live show, a live show over scheduled news, and news over the log. Between two live shows the first claim wins, and the second is refused with a reason. An emergency starts at once. A live show must be claimed at least 2 s before it starts, to allow for loading, and may last 4 h. Both limits are chosen. When an override ends, the station returns to the log's present position with a 1 s fade, even mid-song.

**Changed content.** A new catalogue revision applies from the next H. The hour that is playing keeps its old revision. Stop files withdrawn for rights reasons at once and play the bed.

**Speech.** A recorded link, advertisement or bulletin is part of the station stream and is heard at every receiver. A line assembled from live phrases goes through voice-pipeline, whose rule allows only the strongest receiver to carry it. The others play the bed for that time. Captions follow the strongest receiver, once per line. voice-pipeline captions its own lines, and this item captions recorded speech. Broadcast speech never lowers other sounds.

**Permission changes mid-press.** If the player loses the right during `tuning`, drop the request and resume the previous station. If the receiver is removed, abort its request and release a late decode without sound.

**Stop and restart.** Teardown aborts loads, stops all handles, releases chunks and removes key listeners and subscriptions. A second start in the same page rebuilds from the clock. A generation number rejects late results from the first.

**Crowded street.** Keep the eight loudest, breaking ties by receiver ID. The rest are `virtual`. A road car that leaves `traffic.visible` ends its receiver in the same frame.

## Interfaces

### Files and start-up

Runtime code goes in `src/things/radio-broadcast-system/`: `thing.ts`, `index.ts`, `clock.ts`, `dial.ts`, `log.ts`, `stream.ts`, `receivers.ts` and `taste.ts`. The driver is `tools/things/radio-broadcast-system/check.mjs`, taking a milestone number and `../proof`. Test pure rules in `tests/radio-broadcast-system.test.mjs`. Fixture audio is made in memory, only on a local page with `?qa`, by a provider with the same chunk calls as a lease. sound-asset-pipeline leases only approved rows of its bundled manifest, and that approves nothing today.

Require audio-system, game-clock, audio-mix-and-priorities, sound-asset-pipeline, voice-pipeline, subtitles-and-captions, resident-model, personality-traits, environment-state, save-state, interaction-arbitration, inventory-and-ownership and phone-network-and-numbers. All have code. A missing ID in `requires` stops the whole start-up, and `ctx.get` refuses any ID not listed. Items without code, such as `original-music-pipeline` and `vehicle-catalogue`, must therefore require this item and register with it.

### Service

```ts
type StationId=string
type ItemKind='identifier'|'news'|'report'|'track'|'speech'|'link'|'sweeper'|'ad'|'promo'|'silence'|'bed'|'live'|'alert'
type LogItem=Readonly<{station:StationId,key:string,kind:ItemKind,start:number,end:number,
 assetId?:string,title?:string,artist?:string,language:string}>
type Now=Readonly<{item:LogItem,offsetFrames:number,next:LogItem,override?:'live'|'alert'}>
type Receiver=Readonly<{id:string,
 class:'cabin'|'car'|'kitchen'|'shop'|'worksite'|'portable'|'phone'|'earbuds',
 point?:()=>Point|undefined,power:()=>boolean,opening?:()=>number,level?:()=>number,
 canTune:(who:string)=>boolean}>
interface Radio{
 stations():readonly Station[]
 now(station:StationId,at?:number):Now|undefined
 log(station:StationId,hour:number):readonly LogItem[]
 receiver(owner:string,value:Receiver):Handle
 state(id:string):ReceiverState|undefined
 tune(id:string,station:StationId|'off',who:string):Result
 step(id:string,by:1|-1,who:string):Result
 preference(resident:string):readonly StationId[]
 session(resident:string,key:string):StationId|undefined
 contribute(owner:string,station:StationId,value:Contribution):Dispose
 publish(owner:string,station:StationId,slot:number,value:Bulletin):Result
 live(owner:string,station:StationId,start:number,end:number,source:LiveSource):Claim|Refusal
 alert(owner:string,source:LiveSource,stations?:readonly StationId[]):Claim|Refusal
 subscribe(owner:string,fn:(event:RadioEvent)=>void):Dispose
}
```

`start` and `end` are UTC milliseconds. `now` works for past and future instants within the same catalogue revision. Freeze returned values. Events are `item`, `station`, `receiver`, `override` and `catalogue`. An `item` event is sent only for stations with a playing receiver or an explicit watcher.

A `Contribution` holds the format, language, core ages, tags, peak hours, tracks, links, sweepers, advertisements, identifiers, silences and bed. Each clip has an asset ID, frame count, language, spoken segments for captions, loudness and rights record. The audit refuses a clip with no rights record, a length outside the limits above, a loudness outside −22 LUFS ± 1 for music or −20 LUFS ± 1 for speech, a peak above −2 dBTP or a missing caption segment. It also refuses a station if more than 1 percent of the 8,784 hours of 2028 leave more than 45 s of programme unused. Both figures are chosen to keep dead ends rare. In a test script 160 of 180 invented catalogues of 30 to 120 tracks passed.

### Use of other items

- **audio-system.** Register one source per sounding receiver with `ctx.get('audio-system').register(owner, receiverId, source)`, on bus `radio`. The source is an `Instrument` built by `stream.ts`. It schedules shared chunks from the station's anchor each time it is called, so it survives being dropped and chosen again. A station change disposes the old handle and registers a new one, because starting a requested loop again has no effect.
- **audio-mix-and-priorities.** Use mix role `programme`, rank 20. Mark speech records `broadcast: true` so that its audit accepts speech on the radio bus. A source can name only one record, so leave `mix.record` out and check rights for each clip in `stream.ts`. `Mix.read().receivers` then gives dynamic-score the audible radio.
- **sound-asset-pipeline.** The station stream holds the lease from `prepare(assetId, area, signal)`, reads `chunk(index, signal)` and ends with the lease's `dispose`. A lease pins at most two chunks. Do not use the single-use `programme()` instrument, which serves one receiver only.
- **voice-pipeline.** Connect under the station item's consumer ID with route `radio`, and pass the sounding receivers as `receivers()`, a list of `{key, point}`. A bed gives the ear as its point. Advertisements use `radio-ads` and pass a `pinnedTake`. The news, local news and talk show items are not registered consumers, so their lines use the station's ID.
- **subtitles-and-captions.** Call `attach(owner, receiverId, …)` before the receiver's source is registered, because it refuses a key that is already playing. Use role `radio`, addressee `public` and channel `speech`. Give the spoken segments only to the strongest receiver, through the lease's `update`.
- **game-clock.** Use `now()` for position and `subscribe` for skips. Do not register a schedule for each song.
- **resident-model.** Read `age`, `languages`, `role`, `duty` and `workplace`, and find a car's driver with `driver(n)`. The profile's `personality` holds numbers for fights and bags, so take tags from personality-traits.
- **save-state.** Save version 1: for each receiver the player has changed, its ID, station and power, plus the last station in each vehicle, up to 512 entries, dropping the least recently changed. The limit is chosen. `accepts` must allow a longer list and trim it on load, because a refused save would lose every choice. Never save a position, log or preset. A saved station that is not ready falls back to the default, and the choice is kept.

### Fallbacks for missing hooks

- **original-music-pipeline.** It should supply track records with asset ID, frames, title, artist, tempo, mood, clean version and ownership. Until it does, stations are off the dial in the shipped game, and checks use the fixture catalogue.
- **vehicle-catalogue.** It should supply, for each model, whether a radio is fitted, a speaker socket, one or two default stations and a market segment. Until then all four live bodies have a radio, with the speaker at the car's centre, 0.9 m above the ground, and the driver's presets as defaults.
- **vehicle-framework.** It should supply power, pane, door and occupancy state by vehicle ID. Until then the player's car has power while `ctx.city.drive.car` is set, and its w is 0. Road cars use the window rule above. Read them from `navigationTraffic.get(ctx.people)?.visible`, which `src/things/navigation/thing.ts` exports and `src/main.ts` fills. It holds drivers within 274 m.
- **Radio props.** home-electronics and the shop items own the visible sets. Until then bind to objects that already exist: the counter monitor in City Style, at room point (2.612, 4.719) and 1.319 m above the floor, and the till on the counter in Andrew Nuri Hair Studio, at room point (5.34, −9.133) and 0.982 m above the upper floor. Convert both with `room.world`. The residence kitchen has no suitable object, so its receiver is the phone of a resident who is washing dishes, in class `phone`. That figure exists only at 08:00–08:30, 12:45–13:15 and 18:30–19:30, while the player is on level 1 within 15 m of the sink.

### Hooks for dependants

| Item | What it uses |
|---|---|
| radio-station-wheel | `stations`, `now`, `state`, `tune`, `step`; it takes over the two keys and owns touch swipes and slow time |
| the 19 radio-station items | `contribute`, plus the format, silence and language rows |
| radio-ads, radio-news-and-traffic-reports, local-news-outlet | `contribute` and `publish` |
| sports-broadcasts, radio-talk-shows, job-campus-radio-dj, radio-and-recording-studios | `live` |
| emergency alert items | `alert` |
| phone-music-and-podcasts | `phone` and `earbuds` receivers, and the track in `now` for saving a song |
| venue-and-event-music, party-system, hobby-dj, comp-dance-battle | `receiver` with a `level`; a venue's own playlist takes the place first |
| hobby-music, hobby-dance, music-and-dancing | `now`, `state` and `item` events for the song and liked stations |
| hobby-vinyl-collecting | title and artist from `now` |
| vehicle-interior-perspective | a point on the dash in place of the `cabin` bed |
| daily-routine-planner | gives the confirmed activity ID used as the session key |

### Existing code affected

`src/driving.ts`, `src/traffic.ts` and `src/crowd.ts` are read and not changed. `src/sound.ts` keeps its engine voices and the picnic piano, which stays on the music bus. Add one `radioQA` getter to the `walk` test object in `src/main.ts`, beside `mixQA`. Extend the `check.mjs` live tests for audio-system, audio-mix-and-priorities and voice-pipeline with a radio source. Run `npm run check`, which only checks types, and `npm test`.

## Coverage

| Place | Receivers |
|---|---|
| Player's vehicles | Every drivable car, by one rule on vehicle ID |
| Moving traffic, both cities | Every `Driver` in `traffic.visible`, through the four-car limit |
| Parked cars | Silent unless someone is inside with power on |
| Barbers and salons | City Style (unit 2100330008) and Andrew Nuri Hair Studio, then every tenant with that trade |
| Shops, clinics, diners, garages | Every open tenant in the tenancy records with a trade default above |
| Kitchens and bedrooms | The Ryan and Siegfried Halls kitchen, then every furnished home with a radio prop |
| Outdoors | Portable speakers and phones carried by residents whose confirmed activity allows music |
| Job sites | Every active construction site, once those exist |

A tool walks the tenancy, housing and vehicle records and lists every place that should have a receiver, with its station and the reason. commercial-unit-tenancy, housing-registry and vehicle-framework have specs and no code. Until they do, the tool reads the trades in `src/things/map-icon-set/campus.ts`, adds Andrew Nuri Hair Studio, which that list lacks, and reports homes as not covered. A trade with no row in the shop list is reported and stays silent. Lecture halls, study rooms, wards and places of worship never have one by default.

## Art direction

This item draws nothing. It adds no model, icon, panel or light. Radio sets, dashboards and logos belong to other items.

## Milestones

```json
[
 {"title":"Put stations on the shared clock and hear one in the barbershop","goal":"Build the dial, the pure hourly log and one shared station stream, so that the City Style radio plays from the middle of a song at the position given by the game clock."},
 {"title":"Tune the radio in the player's car","goal":"Add the cabin bed, power, static, next and previous keys, the Off position and the saved station, with every press, cancel and slow load handled."},
 {"title":"Play the same song from every radio in earshot","goal":"Share one anchor and one set of chunks between receivers, and add passing cars, open and closed windows, building glass and the limits on stations and receivers."},
 {"title":"Stay on the clock through skips, pauses and faults","goal":"Handle drift, time skips, duty speed, pauses, hidden pages, late chunks, missing files and restarts without an echo, a repeat or a stuck radio."},
 {"title":"Run complete hours with hosts, ads, news and live shows","goal":"Support all seven formats, contributed catalogues and their audit, late bulletins, live shows, emergency alerts, and captions for broadcast speech."},
 {"title":"Give residents, shops and kitchens fitting stations","goal":"Choose stations from age, language, traits, work and time, set trade defaults for shops, and follow opening hours, staff and sessions."},
 {"title":"Add phones, earbuds, portable speakers and radios you can touch","goal":"Add carried and placed receivers with data use and charge, and let the player change any radio they have the right to use."},
 {"title":"Cover both cities and hold the performance limits","goal":"Attach receivers at every listed place, prove the hooks for dependants, report any gaps, and meet the time and memory limits on a busy street."}
]
```

## Acceptance checks

None of these checks has been run, because the feature does not exist. Their setups were tried in the game on 24 December 2026, in headless Chrome with sound muted, so nobody has listened to anything. Gains were read from a test tone on the radio bus. The first milestone that uses a `radioQA` control builds it.

### Shared setup

Use Chrome with Metal at 960 × 540 and pixel ratio 1, on a local page with `?qa`. Set `Date.now` to 2026-12-19T17:19:00Z before the page loads. Force `Math.random` with seed 12345 through x → (1664525x + 1013904223) mod 2³². Answer `**/conditions` with a null report. The weather is then simulated, at about −3 °C and dry. This page ignores a served report, and a sky chosen in the settings is always 19 °C when clear. For other weather call `radioQA.weather(pins)`, which passes them to `walk.environmentQA.replacePins('radio-qa', {global: pins, local: []})`, for example `{celsius: 18, precipitation: 'none'}`. Wait for `walk.things.ready` and turn sound on through the speaker button.

Replacing `Date.now` does not start the clock, because a `?qa` page holds it. `radioQA.clock(instant)` must call `walk.clockQA.live()`, then `walk.clockQA.unpin()`, then the service's `skip({owner: 'radio-qa', id, reason, untilMs: instant})` with a new `id` each time. Unless a check says otherwise, call it for 2026-12-19T17:20:00Z, which is 12:20:00 in Toronto. Skips only go forward, so an earlier time needs a new page that loads one minute before it. Then let the ordinary page run. Do not use the harness's `advance`, because it moves game time while audio stays in real time. Judge each position against the clock's instant plus the offset that `read()` reports.

`walk.go` during live play fails with `Area cancelled`. Call `walk.freeze(true)` before it and `walk.freeze(false)` after it.

This item adds test controls at `walk.radioQA`, on a local `?qa` page only: `fixture(count)`, `place(id, class, point, station)`, `clear(distance)`, `car(distance, opening, station)`, `clock(instant)`, `hold(on)`, `delay(chunk, seconds)`, `fail(asset)`, `drift(seconds)`, `draws(scores, count)`, `hours(open, close)`, `right(id, on)`, `vehicle(id, state)`, `go(site)`, `weather(pins)` and `read()`. `clear` returns a point at ear height at that distance where `walk.audioQA.geometry(point)` gives strength 0, or fails. `car` uses it too, at level 1. `hold` freezes the instant this item reads. `hours`, `right` and `vehicle` stand in for items with no code. `read()` gives each receiver's state, station, item, frame, source gain, strength, low-pass and handle count, the total bytes and corrections, and the clock offset.

`fixture(3)` makes `hits-915`, `hits-995` and `rock-1075` ready. `fixture(5)` adds `classic-1053` and `country-1067`. Each has the music format and 42 generated tracks of 210 s, with a different tone for each station and a click each second. The library is 42 × 210 = 8,820 s. K = 2 gives 4,410 s per pool, and K = 3 gives 2,940 s, which is below 3,456 s, so K = 2. An hour takes 14 tracks, or 2,940 s, and leaves 10 s. Seven links use 105 s of 120 s and seven sweepers use 35 s of 40 s, so the closing bed is 10 + 15 + 5 = 30 s. The log is then:

| Item | Start to end in the hour (s) |
|---|---|
| Identifier, news | 0–10, 10–130 |
| Tracks 1, 2, 3 | 130–340, 345–555, 570–780 |
| First break | 785–905 |
| Tracks 4, 5, 6, 7, 8 | 905–1,115, 1,130–1,340, 1,345–1,555, 1,570–1,780, 1,785–1,995 |
| Second break | 2,010–2,130 |
| Tracks 9, 10, 11, 12 | 2,130–2,340, 2,345–2,555, 2,570–2,780, 2,785–2,995 |
| Third break | 3,010–3,130 |
| Tracks 13, 14 | 3,130–3,340, 3,345–3,555 |
| Closing bed | 3,570–3,600 |

Poses are metres east, metres south, yaw and pitch in radians.

- **B-out**, on the pavement 3 m outside City Style: (224.763, −697.966, −1.0742, 0.1). Its wide camera is at (218.608, 12.2, −694.631), looking at (227.401, 9.8, −699.395), with a 76° field. **B-far** is 1 m further back, at (223.883, −697.491). The door is shut at both until the player opens it.
- **B-in**, 4 m inside the door: (230.918, −701.301, −1.0742, 0.1). The counter monitor is behind the player here. Its wide camera is at (228.281, 10.4, −699.872), looking at (236.194, 9.2, −704.159), with a 76° field.
- **S**, beside the parked white SUV: (255.950320478, −245.389201714, −1.080419052, 0.3). The car's centre is (257.449984387, −246.189831566). The wide camera is at (247, 14, −240), looking at the car, with a 60° field. To get in, press E and choose "Get keys · $12" on the phone panel, which seats the player.
- **L**, on Lester Street: (461.62, −688.55, −0.32, 0.17). The wide camera is 8 m behind the player and 6 m above the ground, looking at the player, with a 76° field. The doors of 308 are just ahead, so place receivers with `clear`. E offers "Say hello to Nora" here, so turn to yaw 2 for any check that uses E.
- **C**, through `go('city-style')`: (230.354, −695.984, −1.0712, 0.25), on the customer side of the City Style counter, 1.28 m from the monitor. Its screen faces the staff. Nothing else is offered on E here. The helper must fail if the point is blocked.
- **N**, through `go('nuri')`: (651.027, −270.551, −2.469, 0.25), 1.33 m from Andrew Nuri's till, on the upper floor at 12.30 m. `walk.go` reaches only the ground floor. The helper must go to the lift at (636.983, −281.282), choose stop 2 and then place the player.

Heights are above the map's zero. The City Style floor is at 8.23 m. The player's ear is 1.60 m above their feet, so 9.83 m there.

### Checks

1. Milestone 1, player view at B-in. Call `fixture(3)` and place a `shop` receiver on 91.5 at (231.797, −701.777), at the height of the ear. At 12:20:00 the position is 1,200 s. Expect track 5 at 1,200 − 1,130 = 70 s, which is frame 3,360,000, in chunk 17 at 2 s in. The distance is 1.0 m, inside r, so the gain is 0.50. Allow ± 0.25 s for position and ± 0.005 for gain.
2. Milestone 1, wide view, starting at B-far with the same receiver. The door is shut and the straight distance is 9.0 m. `walk.audioQA.geometry` must give strength 0.5. Expect 0.50 × 2 / 9 × 1 × 0.5 = 0.0556, with a 4,000 Hz blend. At 5 s walk forward 1 m to B-out. The door stays shut. Expect 0.50 × 2 / 8 × 0.5 = 0.0625. Walk on until "Pull" is offered, about 0.4 m from the door, and tap E. The player steps back to about (226.19, −698.74), 6.38 m from the receiver. While the door is fully open expect strength 0 and 0.50 × 2 / 6.38 = 0.157, with only the class band of 12,000 Hz. Once it has shut again expect 0.0784. Images at B-far and B-out show the shop front, and no radio object has been added by this item.
3. Milestone 1, edge case at B-in. Set the clock to 12:59:55. Expect the closing bed at 25 s of 30 s. Expect the identifier at 13:00:00, news at 13:00:10 and track 1 of the next pool at 13:02:10. In data, compare `log('hits-915', 499361)` before and after a reload. They must be identical, sum to 3,600 s, and share no track with hour 499362.
4. Milestone 2, player view at S with `fixture(3)`. Get into the SUV, starting its radio on 91.5 at gain 0.80. At 0 s press full stop. Expect the old station to be silent by 20 ms, static until at least 250 ms, then 99.5 at the clock's position, with one handle. Hold the key for 3 s and expect no second change.
5. Milestone 2, wide view at S. Starting on 91.5, press full stop four times, 1 s apart. Expect 99.5, 107.5, Off and 91.5. On Off expect no handle. Press comma once and expect Off. Then return to 91.5, note the position, tune to 99.5 for 60 s and return. Expect 91.5 to have advanced by the wall time of the visit, ± 0.25 s.
6. Milestone 2, edge case at S. Delay the next chunk of 99.5 by 2 s, press full stop at 0 ms and again at 100 ms. Expect 99.5 never to sound and 107.5 to play. Repeat with one press. Expect static to 250 ms, silence to 2 s, then the clock's position. Open the pause menu, press full stop, close it, and expect no change. Leave the car, which turns it off, and expect a 200 ms fade. Call `walk.things.flush()`, `stop()` and `restart()`, get back in and expect the last station.
7. Milestone 3, player view at L with `fixture(3)`. Place a `shop` receiver on 91.5 at `clear(8)` and call `car(4, 1, 'hits-915')`. Expect gains of 0.125 and 0.90 × 2 / 4 = 0.45, a frame difference of 0, one stream and 3,072,000 bytes. Listen for an echo and expect none.
8. Milestone 3, wide view at L. Move the same car with its window shut to 4 m, 24 m, 42 m and 48 m. Expect 0.225, 0.0375, 0.0107 and 0, with a 4,000 Hz blend. At 4 m with w = 0.3 expect 0.45 × 0.616 = 0.277 and 6,063 Hz. Then sit in the SUV at S with its radio off, call `car(4, 0, 'hits-915')`, and expect 0.45 × 0.25 = 0.1125 and a full cut at 1,000 Hz.
9. Milestone 3, edge case at L with `fixture(5)`. Place one receiver on each of five stations at 2, 3, 4, 5 and 6 m, all class `shop`. Expect the four nearest to play, the fifth to be `virtual`, and 4 × 3,072,000 = 12,288,000 bytes. Move the fifth station to 2 m and the fourth to 6 m. Expect 0.50 / 0.167 = 3.0 to exceed 1.41, and the exchange after 1 s. Remove all five, place 12 receivers on one station and expect eight handles.
10. Milestone 4, player view at B-in with the receiver from check 1. Skip to 12:21:40. Expect one correction, and track 5 at 1,300 − 1,130 = 170 s. Skip to 13:20:00 and expect the other pool's fifth track at 70 s, again with one correction. Ordinary ticks and frames longer than 0.084 s must cause none.
11. Milestone 4, wide view at B-in. Set the drift to 0.25 s and expect no correction in 10 s. Set 0.251 s, and in a new page 2.0 s, and expect each to be corrected only when track 5 ends at 12:22:20. Set 2.001 s and expect one move within 1 s. In a new page at 12:20:00 set `hold(true)` for 20 s. Expect the audio to reach 90 s of track 5 while the clock stays at 70 s, with no correction. Hold across 12:22:25 in another run and expect track 6, not track 5 again. Release and expect one move. Repeat with a time chosen in the settings and on a bus shift.
12. Milestone 4, edge case at B-in. From 12:20:00 delay chunk 19 of track 5, which covers 76 to 80 s, until the clock is at 78 s. Expect silence from 76 s, then a return at the clock's position and nothing repeated. Fail track 6 and expect the bed from 12:22:25 for exactly 210 s, with one report. Hide the page for 30 s, blur the window for 10 s, then restart the module. Beside the lift named under N, open its panel for 5 s with a radio playing. Today the panel leaves sound running. Expect one handle and no leaked chunk each time, and one move after the blur.
13. Milestone 5, player view at S, in the SUV on 91.5. Claim a live show for 12:21:00 to 12:22:00, and start a 20 s alert at 12:21:30. Expect track 5 to 12:21:00, the show, the alert from 12:21:30 to 12:21:50, the show again, and then track 5 at 1,320 − 1,130 = 190 s with a 1 s fade. Expect a caption for each spoken line, once.
14. Milestone 5, wide view at B-out, in a new page loaded at 12:12:00 with the receiver from check 1. Play the first break of 91.5 from 12:13:05 to 12:15:05 with four 30 s advertisements, 4 × 30 = 120 s. Then build one hour in each of the seven formats. Expect every log to sum to 3,600 s and match its row in the hour table. The campus hour must have four 12 s silences during which the receiver stays `playing`.
15. Milestone 5, edge case at B-in. Give the slot rule in `log.ts` a bulletin published at exactly 13:00:00.000 and expect it at 13:00:10. Give it another at 14:00:00.001 and expect it to be held for 15:00. Hear the first in the running game. Submit tracks with no rights record, a length of 128 s, a length of 507 s and a loudness of −20.9 LUFS, and speech at −18.9 LUFS. Expect five refusals that each name the clip and the failed limit. A second live claim for the same minute must also be refused.
16. Milestone 6, player view at C, with the shop's own receiver. Expect it at the visible counter monitor, on 91.5, at 0.50 because the distance is inside r. Use `hours` to close the shop, remove its staff and expect `off`. Reopen and expect it to rejoin at the clock's position.
17. Milestone 6, wide view through `go('RSH-kitchen')`, in a new page at 08:10, when a resident washes dishes. The helper must return a clear standing point on level 1, 2 m from the phone, and a wide camera in the same room. The point (−391.283, 71.55) at yaw 2.269 is clear today, with a wide camera at (−389.904, 5.30, 70.393) that shows the resident at the sink. Expect the resident's phone in class `phone` at 0.35 × 0.5 / 2 = 0.0875, on that resident's session station. Skip to 08:30, when the dishes end, and expect it to stop.
18. Milestone 6, edge case at L. Use `draws([5, 3, 1], 10000)` with evenly spaced values (i + 0.5) / 10,000. The weights are 25, 9 and 1 of 35. Expect 7,143, 2,571 and 286. Pass test profiles to the score rule. One without a station's language must score 0 there, and one with it must gain 4. All scores at 0 must give the lowest ready frequency. At 11, 12, 18, 24, 28 and 28.1 °C the open-window chances must be 0, 0, 0.25, 0.5, 0.5 and 0.25, and in rain 0.
19. Milestone 7, player view at L. Play 91.5 on the held phone for 55 s. Expect one block of exactly 60 × 20,000 = 1,200,000 bytes, and a second block once play passes 60 s. Connect earbuds and expect a stereo bed at 0.60 and no point source. Turn on airplane mode and expect `missing`, with the network's own reason.
20. Milestone 7, wide view at L. Place a `portable` receiver, with the right to use it, at `clear` distances of 1.5, 6, 28 and 32 m. Expect 0.80, 0.20, 0.0214 and 0. Facing it at 1.6 m along the floor expect an offer on E that steps the station, and at 1.61 m none.
21. Milestone 7, edge case at C. Expect no tuning offer at the shop's radio. Call `right(id, true)` and expect the offer. Press E, call `right(id, false)` 100 ms later, and expect the first station to resume. Then remove the receiver during a press, and expect no sound from the late load.
22. Milestone 8, player view at N, then at C. Expect both salon radios at visible objects, on 91.5 and in agreement on the song. Run the coverage tool. Expect every tenant with a listed trade to have a receiver, and a printed list of trades with no row.
23. Milestone 8, wide view. Call `weather({celsius: 18, precipitation: 'none'})` and drive the SUV from S past the shops for 120 s. Expect at most eight receivers besides the player's own, at most four of them road cars, and at most four stations. Force 10,000 window draws at 18 °C with even spacing, and expect 2,500 open. Exercise each hook in the dependants table once with a test caller.
24. Milestone 8, edge case at S. Use `vehicle` to destroy, sell and submerge three test cars with radios on. Expect the destroyed and submerged ones to be `gone` in the next frame and the sold one to keep its station. Load a save holding 513 changed radios and expect 512, without the oldest.
25. Milestone 8, performance check at S, sitting in the SUV with its radio on, with `fixture(5)`, eight other receivers and four stations, for 120 s after a 10 s warm-up. The module's update must average at most 0.2 ms, with a 95th percentile of 0.5 ms. Building one hour's log must take at most 5 ms. Steady decoded radio data must be at most 12,288,000 bytes and the peak at most 15,360,000 bytes. After all radios are off for 5 s this item must hold no lease and 0 bytes. Compare whole-frame time with radios on and off in the same run. With no radio it was 137 ms at the median on the shared test computer. These limits are chosen.

## Out of scope

- The station wheel, its logos, slow time and touch swipes, which belong to radio-station-wheel.
- Police and emergency radio, which stays on the speech bus and is not on this dial.
- Player playlists, podcasts and saved songs, which belong to phone-music-and-podcasts.
- Loss of reception. Every station covers the whole map at full strength.
- Dancing, singing along and complaints about noise. Those items read this service.
