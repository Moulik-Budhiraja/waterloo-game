# Crowd murmur

## Summary

Crowd murmur is the sound of many people talking, too blurred to follow. This item makes it from the people who are really near the player, so it grows from one pair on a bench to a full lecture hall, a packed food court, a Rangers crowd and a festival. It has three layers: a few nearby conversation groups that sit at their real positions, soft washes in the languages being spoken around the player, and dense crowd recordings that take over as the crowd grows. The languages come from residents whose languages are known, and otherwise from shares for the place, so campus carries more Mandarin and Hindi, and Kitchener more Punjabi, Spanish, Arabic, Serbian and Romanian. It replaces the single canteen recording that plays today. Later items for arenas, downtown Kitchener and events add their own crowds through it.

## References

How loud a crowd is:

- [Restaurant acoustics](https://www.euracoustics.org/documents/8/01_Restaurant_acoustics.pdf), Jens Holger Rindel, Acoustics in Practice 7(1), 2019, full text read. Take the noise equation L = 93 − 20 lg(A/Ns) dBA, the rise of 0.5 dB in speech for each 1 dB of noise above 45 dBA, about one speaker for every 3.5 people, and the gain of 6 dB each time a crowd doubles. It was tested with 50 to 540 people, with an uncertainty of about 3 dB.
- [Occupational and Recreational Noise Exposure from Indoor Arena Hockey Games](https://informahealthcare.com/doi/abs/10.1080/15459624.2012.736341), Cranston and others, and [noise at NHL games in Raleigh](https://thescholarship.ecu.edu/items/2baa61e1-01fd-441e-bc8e-ba4c1992681f), an East Carolina University thesis. Only search summaries were read. They report averages of about 81 to 97 dBA in smaller venues and 83 to 89 dBA in Raleigh, with music and announcements. Take the range as a check on the arena level. No measurement from the Aud was found.

How speech blurs:

- [Consonant identification in N-talker babble](https://laslab.org/journal_paper/consonant-identification-is-n-talker-babble-is-a-nonmonotonic-function-of-n), Simpson and Cooke, Journal of the Acoustical Society of America 118, 2005. Listeners did worst at 8 talkers, with little change up to 128. Take 8 as the point where the dense recording may start to take over.
- [Sentence recognition in native and foreign-language multi-talker background noise](https://pmc.ncbi.nlm.nih.gov/articles/PMC1850527), Van Engen and Bradlow, same journal 121(1), January 2007, abstract read. Two-talker English babble disturbed English listeners more than Mandarin babble, and with six talkers the language mattered less. Language must be clearest in small groups and may fade in a dense crowd.
- [The cortical analysis of speech-specific temporal structure revealed by responses to sound quilts](https://www.nature.com/articles/nn.4021), Overath and others, Nature Neuroscience 18, 2015. Segments of 30 to 960 ms put in a new order keep the character of speech and lose its meaning. Take the method for making conversation that cannot be understood.

Which languages:

- Statistics Canada 2021 census profiles, released 17 August 2022, for [Kitchener](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv) and [Waterloo](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530016.1..1?format=csv), read as data tables on 24 December 2026. Take the counts of the language spoken most often at home for the city columns below.
- [Waterloo's 2021 census report](https://www.waterloo.ca/media/qbgdm5ul/2021-census-report.pdf) and the [Region of Waterloo language bulletin](https://www.regionofwaterloo.ca/media/x0qosp55/census-bulletin-4-language-access.pdf). In the bulletin's 2016 data Kitchener's largest other home languages were Spanish, Arabic, Serbian, Romanian and Mandarin. By 2021 Punjabi led. Keep all of them.
- [New international students at the University of Waterloo](https://uwaterloo.ca/performance-indicators/students/new-international-students), read 24 December 2026. In 2025/26, new international undergraduates came 36.65% from China, 19.41% from India and 6.68% from South Korea. Take the direction of the campus table.

How other games do it. No sound or data is copied from them:

- [How Marvel's Spider-Man 2 recorded New York](https://www.techradar.com/gaming/consoles-pc/marvels-spider-man-2-recorded-the-sounds-of-new-york-in-a-charmingly-old-school-way), TechRadar, 20 October 2023. Recorded walla is placed on pedestrian clusters, with different languages brought forward in different parts of the city. Take both.
- [Planet Coaster crowd audio](https://www.audiokinetic.com/en/blog/planet-coaster-part-1-crowd-management-using-data-to-generate-dynamic-crowd-audio), Audiokinetic, July 2017, and [The Witcher 3 audio tour](https://www.audiokinetic.com/en/blog/the-witcher-3-wild-hunt-game-audio-wwise-tour). Only search excerpts could be read. Take crowd recordings chosen by a count, and counts taken by direction.

Recordings. Licences and lengths were read on each page on 24 December 2026. Nobody has listened to them yet:

- [FLEURS](https://huggingface.co/datasets/google/fleurs), Google, [paper](https://arxiv.org/pdf/2205.12446), CC BY 4.0. Read sentences at 16 kHz with transcripts and a gender label. All twelve languages here have at least 1.2 hours from men and 2.8 hours from women in the training part.
- Dense crowds from Freesound: [crowded lecture hall](https://freesound.org/people/danvilla/sounds/365626/) (CC BY 3.0, 216 s), [university cafeteria](https://freesound.org/people/lastraindrop/sounds/736730/) (CC0, 1,200 s), [happy crowd at the interval](https://freesound.org/people/PitchyWobble/sounds/506719/) (CC0, 102 s), [beer festival in Manchester](https://freesound.org/people/BeeProductive/sounds/377311/) (CC0, 84 s), [open-air concert in Berlin](https://freesound.org/people/LudwigMueller/sounds/459162/) (CC0, 660 s), [Madison Square Garden before and during a Rangers game](https://freesound.org/people/nyseagull/sounds/398258/) (CC0, 1,614 s), [Boston Garden](https://freesound.org/people/Douglas711/sounds/424297/) (CC0, 165 s) and [Joe Louis Arena](https://freesound.org/people/icmusic/sounds/268938/) (CC0, 297 s).

Project sources, read 24 December 2026: [ambience-director](ambience-director.md), [ambience-campus-interiors](ambience-campus-interiors.md), [ambient-population-density](ambient-population-density.md), [voice-pipeline](voice-pipeline.md), [sound-asset-pipeline](sound-asset-pipeline.md), [audio-system](audio-system.md) and [audio-mix-and-priorities](audio-mix-and-priorities.md), with `src/crowd.ts`, `src/room.ts`, `src/sound.ts`, `src/things/audio-system/`, `src/things/audio-mix-and-priorities/`, `src/things/voice-pipeline/`, `src/things/resident-model/` and `public/assets/population.json`.

No game or street footage was timed for this spec. Every timing below is marked chosen and must be judged by ear.

## Player experience

Good:

- Two people talk by a bench in the quad. The player hears from which side, and can walk closer without catching a word.
- RCH 101 fills before class. Pairs near the player stand out at first, then sink into the roar. When the lecture starts the talk stops.
- In Mudie's at noon the nearest table is clear and the far tables are one soft mass.
- On campus the player passes a group speaking Mandarin, then one speaking English. Someone who knows either can name it. Near Kitchener Market the mix changes to Spanish, Arabic, Punjabi and Serbian.
- A Rangers crowd is a wide wall of voices that tightens when the play does.
- A festival is heard faintly from two streets away and grows with every block.

Bad:

- Loud chatter plays in an empty hallway, or in a silent library.
- The same laugh or phrase comes round every half minute.
- A real word is understood in the murmur.
- A two-person chat comes from a person walking alone.
- A resident who speaks to the player also murmurs underneath their own line.
- A language is used as a joke, a stereotype or a sign of danger.
- A meter, label or caption says how big the crowd is.

## Behaviour and numbers

Gains are linear amplitude before the mixer's bus, ducking and context levels, as in `ambience-director`. "Chosen" marks a starting value that a listening pass may tune. Distances are in metres. lg is the logarithm to base 10.

### Who is counted

Work out one **crowd record** for each director evaluation, on the first `test` call that brings a new context object. That is every 0.25 s of active play and at once after a room change, travel or clock jump. Take the first source below that applies:

1. A gathering registered by an event or venue owner, when the player is inside its ring and on its level.
2. In a room, a record supplied through this item's `space` hook, or else the `space()` record of `ambience-campus-interiors`. The campus record gives area, height, people and the number of talkers Ns at every hour, but no reverberation time. Take T from that spec's table by class: lecture, cafeteria 1.0 s, class and group 0.7, computer 0.6, silent, quiet and general 0.8, lounge 1.5 and corridor 1.2. If the record's building or level is not the active room's, keep the last targets until the next evaluation.
3. In any other room, people within 25 m on the player's level: everyone in `room.patrons` whose type is not `study`, joined with live people by numeric crowd ID so that nobody counts twice. This counts seated people whom a phone does not draw. Leave out a patron that `Crowd.tick` would skip today: a blocked `browse` spot, or a `pickup` or `biryaniTill` place whose person is not in `Crowd.selected`. Count a walker only if `room.inside(...room.toRoom([x,z]))` is true, because on a ground floor the live list also holds people on the pavement outside.
4. Outdoors, live people within 25 m on the player's level, with the director's density D. Leave out anyone for whom `ctx.plan.at(x,z)` finds a building, because the live list also holds customers of nearby rooms, and anyone with a `seat`, who is riding a train.

"Live people" is `near(listener,instant,25)` once `ambient-population-density` ships. Its count of people authorised to speak is N, and its counts by language are used directly. Until then use `Crowd.selected` with the director's rules: within 2.5 m of the player's floor, excluding action `study`, and with the height of anyone who has a `route` taken from `ctx.plan.floor(x,z)`, since it stays 0 while they are hidden. In every case leave out anyone `encounters.unavailable?.(id)` reports as dead. That function is missing until somebody has died. If the director's `context().density` is 0, N is 0 in cases 3 and 4. Today's live crowd does not shrink at night.

Ns is the number of people talking at one moment. Outdoors Ns = 0.25 × N, chosen a little below Rindel's 1 in 3.5. In other rooms Ns = q × N:

| Room without a record, by the director's `context().room.type` | q | T in seconds | Reason |
| --- | ---: | ---: | --- |
| Food, dining and bars | 0.286 | 1.0 | Rindel's 1 in 3.5 |
| Shops, transit rooms, lecture halls and classrooms | 0.10 | 1.0 | Chosen, mostly people alone or waiting |
| Libraries, quiet study and worship | 0 | 0.8 | Chosen, talk is not expected |
| Homes, washrooms and service rooms | 0 | 0.6 | Private, owned by other items |
| Any other public room | 0.15 | 0.8 | The value campus interiors uses for a general room |

If N is below 2 or Ns is below 0.5, there is no talk.

### How loud the talk is

**Rooms.** L = 93 − 20 lg(A/Ns), where A = 0.16 × V/T + 0.35 × N. V is the room's volume in cubic metres and T its reverberation time. 0.35 m² is the middle of Rindel's range for one person. For a room without a record use the area of `room.outer` less its `holes`, up to 1,963 m², which is the 25 m circle in which people are counted, times `room.h`.

**Outdoors.** There is no reverberation, so add up the direct sound of an even spread of talkers from 2 m to 25 m away:

S = 10 lg(2π × (D/100) × 0.25 × ln(25/2) × G²), where G = sqrt(min(1, N/6)) is the director's factor for few people.

Voices rise by 0.5 dB for each 1 dB above 45 dBA, up to 75 dB. Solving that gives L = 55 + S when S ≤ −10, L = 65 + 2S when S is between −10 and 10, and L = 75 + S when S ≥ 10. The pieces meet at 45 and 85 dBA.

**Gain.** W = 0.177 × 10^(0.7 × (L − 70)/20), and 0 below 35 dBA. 0.177 is the present dining room level. It is the curve campus interiors uses, and the 0.7 squeezes the range. W is capped at 0.75, which is reached at 87.9 dBA. The cap is chosen so that a person speaking to the player, whose voice has gain 1 and halves this layer, stays clear.

Worked levels:

| Place | N | Ns | L in dBA | W |
| --- | ---: | ---: | ---: | ---: |
| Quad, 02:00 in July, D = 0 | any | 0 | none | 0 |
| Quad, two people, D = 9 | 2 | 0.5 | 46.5 | 0.0267 |
| Quad, reading week, D = 2.22 | 13 | 3.25 | 44.5 | 0.0226 |
| Quad, 10:05, D = 6 | 13 | 3.25 | 52.5 | 0.0433 |
| Quad, 10:00, D = 9 | 13 | 3.25 | 56.1 | 0.0575 |
| Quad, 09:52, D = 12 | 13 | 3.25 | 58.6 | 0.0704 |
| RCH 101, idle | 62 | 6.2 | 63.4 | 0.1036 |
| Mudie's | 43 | 12.3 | 62.7 | 0.0980 |
| Mudie's, 86 people | 86 | 24.6 | 68.4 | 0.1552 |
| RCH 101, before class | 62 | 24.8 | 75.4 | 0.2733 |
| Festival, 2 people per m², D = 200 | 5,655 | 1,414 | 83.0 | 0.5042 |
| Aud at Rangers attendance, calm play | 5,988 | 1,713 | 78.8 | 0.3589 |

The quad row at D = 9 is within 5% of the director's own 0.0600. RCH 101 uses 316.4 m² × 3.291 m and Mudie's 535.9 m² × 4.54 m, the values in the campus interiors spec. The Aud row uses a chosen 105,000 m³ and T = 2.5 s, because no survey was found, and 5,988 is the attendance in the population spec's reference game. `ambience-arenas-and-rinks` replaces both building values.

**Energy and hush.** An event owner may set energy e from 0 to 1 and quiet from 0 to 1. Energy adds 12 × e dB to L. Quiet multiplies Ns by 1 − quiet. For the Aud, e = 0.5 gives 84.8 dBA and W = 0.5820, and e = 1 gives 90.8 dBA, which reaches the cap of 0.75. That puts a loud passage inside the measured 81 to 97 dBA. Quiet 0.5 gives W = 0.2209, and quiet 1 gives silence. The 12 dB is chosen.

### Nearby conversation groups

A **group** is two to four counted people from `Crowd.selected` on one level, each within 1.8 m of the first member. 1.8 m is chosen as talking distance across a small table. Take people in order of numeric ID so the result does not depend on the frame. Exclude action `study`, anyone fleeing or in a street encounter (`crowd.flee.get(id)` later than `player.elapsed`, or `encounters.active.has(id)`) and anyone in a room where q is 0. A group with a walker in it must hold for 1.5 s first, chosen so that people passing each other do not start to chat. Keep a group while two of its first members stay within 2.4 m. The live list is rebuilt every 0.228 s from the nearest people, so a member who drops out of it for less than 1 s, chosen, stays in the group at the last position.

The group's key is its lowest member ID. Its sound sits at the mean position of its members, 1.5 m above their floor, or 1.2 m when all are seated. It moves with them every frame.

Not every group talks all the time. Time is cut into windows of 64 s of active play, chosen as two passes of a 32 s recording. Each group's window has a seeded shift. In each window rank groups by a seeded hash, with action `talk` first. The first round(Ns) groups talk, with halves rounded up.

Of the talking groups within 16 m of the player, play the four with the highest gain at the ear, counting walls and doors. A playing group stays until it is 18 m away. A challenger must be louder by 2 dB for 1 s to take its place. It starts when the old group's fade has ended, so there are never five. Fades are 0.6 s. All these values are chosen.

Each group is a mono point source on the `ambience` bus with r = 2, R = 24, send 1, priority 0 and `mix:{crowd:true}`. The mixer drops such sources first when voices run out. Its gain at 2 m is:

g = 10^(p/20) × 0.177 × 10^(0.7 × (L1 − 76)/20)

L1 is the level of one voice at 1 m, 55 + 0.5 × (L − 45), kept between 55 and 75 dB. The 76 is the 70 of the gain curve plus 6 dB for the step from 1 m to 2 m. p is presence, 9 − 0.3 × (L − 50) dB, kept between 3 and 9 dB. It is chosen to keep a near voice clear in a quiet place.

| L in dBA | L1 | p | Gain at 2 m |
| ---: | ---: | ---: | ---: |
| 45 or less | 55 | 9 | 0.0918 |
| 50 | 57.5 | 9 | 0.1123 |
| 60 | 62.5 | 6 | 0.1190 |
| 70 | 67.5 | 3 | 0.1260 |
| 85 and above | 75 | 3 | 0.2307 |

The audio system then applies 2/max(2, d) and fades to 0 between 18 and 24 m. In Mudie's a group has 0.1208 at 2 m or closer, 0.0465 at 5.2 m and 0.0302 at 8 m.

When a member of a playing group starts a line through the voice pipeline, fade that group to 0 in 0.15 s and bring it back 0.6 s after the line ends. Read the notices of `voices.subscribe` whose route is `direct`. Their speaker is a text ID, so look up each member's text ID with `residents.resolve('city',id)`. A refused line sends `requested` and then `ended` in the same call without `started`. Collect notices and act on the next update: a token that is still open starts the fade, and one already ended does nothing. Also hold a group at 0 while `crowd.hold` is one of its members, because that person is in a conversation with the player. This works today, when the voice index holds no recordings and every line is refused.

### The rest of the crowd

Let k be the number of groups playing and Ns' = Ns − k. The rest has gain R = W × sqrt(Ns'/Ns), because unlike voices add in power. It is 0 when Ns' is below 0.5.

Divide R between two kinds of sound with h = lg(Ns'/8), kept between 0 and 1. It starts at 8 talkers, from Simpson and Cooke, and is full at a chosen 80.

- **Language washes** have gain R × sqrt(1 − 0.7h).
- **The dense bed** has gain R × sqrt(0.7h).

The squares add up to R². The 0.7 is chosen so that 30% of the power still carries language in the largest crowd.

| Ns' | h | Washes | Dense bed |
| ---: | ---: | ---: | ---: |
| 8 or fewer | 0 | 1.000 R | 0 |
| 16 | 0.301 | 0.888 R | 0.459 R |
| 25 | 0.495 | 0.808 R | 0.589 R |
| 80 or more | 1 | 0.548 R | 0.837 R |

| Place | k | R | Washes together | Dense bed |
| --- | ---: | ---: | ---: | ---: |
| Quad, D = 9, N = 13, one group near | 1 | 0.0479 | 0.0479 | 0 |
| Mudie's, 43 people | 4 | 0.0805 | 0.0800 | 0.0085 |
| RCH 101 before class | 4 | 0.2503 | 0.2109 | 0.1349 |

**Dense bed.** Register four stereo beds in the director's `people` slot: `hall` for rooms, `throng` for outdoors and markets, `arena` for arenas, and `off`. Each states only a `test` and has priority 1, so it beats the director's bed and the talk beds of campus interiors. Exactly one test is true at any time while the pack is on. `gain` is 0.75 and `live` the wanted gain over 0.75. A bed at `live` 0 keeps the slot, so no other talk bed plays in a silent library. `off` uses `hall` at `live` 0 in private rooms and wherever q is 0. The director ranks beds by the number of conditions, then by priority, so all other people beds must state at most one. It moves these gains with its own 1.2 s and 0.2 s smoothing and its 3 s swap.

**Raised voices.** A fifth stereo recording, `raised`, is an excited crowd without words. With energy e the dense bed plays at cos(πe/2) of its gain and `raised` at sin(πe/2). At e = 0.5 both are 0.707. This item plays `raised` directly, because the director allows one bed for each slot.

**Washes.** Up to three mono loops play at once: English and the two largest other languages among counted people who are not in a playing group. Each has the square root of its share of the power. Shares of other languages go to those two in proportion. In RCH 101 before class, shares of 0.70, 0.20 and 0.10 give 0.1765, 0.0943 and 0.0667. If a share is exactly 0, its wash does not play. Pan each wash to 0.6 times the mean left-right direction of its speakers, smoothed over 0.266 s, the director's value. Its pan is 0 when the crowd is even or known only by count. Only sources with a point are panned by the audio system, so each wash instrument carries its own `StereoPannerNode`. Washes and `raised` have no point and use send 0.

Smooth wash gains with the director's constants. A new language replaces a present one only when its share is larger by 0.1 for 4 s. The swap is a 3 s equal-power fade. These three values are chosen.

### Which language

A group speaks one language, chosen in this order:

1. The language counts from `ambient-population-density`, when it reports one for the group.
2. **Known residents.** Read each member with `residents.get(residents.resolve('city',id))`. Do not use `forBody`: it answers only for drawn bodies, so languages would change as the camera turns. Languages are known when the record has no `fallback` list, as for the town's people, or the list does not contain `languages`. Map the generated value `English` to `en`. If all known members share a language other than English, use it. If they share several, take the one that comes first in the first member's list. If they share only English or nothing, use English. In the 2,493 people of today's `population.json`, 311 households of two or more share only English, and between 37 and 57 share each of Punjabi, German, Arabic, Portuguese, French, Spanish, Mandarin, Hindi and Korean. Only four of those people can reach the live crowd today, in fixed shop roles, so this rule matters once a later item puts town people on the street.
3. **Unknown people.** Most bodies on the street have generated records that list English only as a placeholder. If no member's languages are known, make one seeded draw from the table for the place. It is never written to a resident, shown to the player or used for anything but sound.

A person outside a group gets the same known language or the same kind of draw. No world seed exists, so use `random(seed(JSON.stringify(['crowd-walla',1,key,'language'])))()`, with `seed` from `resident-model` and `random` from `src/geo.ts`. The key is the group key or person ID, so a group keeps its language when the player returns. Every seeded choice below uses the same form.

| Language | Campus | City of Waterloo | City of Kitchener |
| --- | ---: | ---: | ---: |
| English | 0.700 | 0.8803 | 0.8945 |
| Mandarin | 0.150 | 0.0526 | 0.0075 |
| Punjabi | 0.035 | 0.0089 | 0.0199 |
| Hindi | 0.028 | 0.0073 | 0.0058 |
| Korean | 0.027 | 0.0095 | 0.0039 |
| Arabic | 0.025 | 0.0157 | 0.0173 |
| Spanish | 0.013 | 0.0089 | 0.0174 |
| Serbian | 0.006 | 0.0046 | 0.0121 |
| Portuguese | 0.005 | 0.0037 | 0.0083 |
| French | 0.004 | 0.0031 | 0.0037 |
| Romanian | 0.004 | 0.0034 | 0.0077 |
| German | 0.003 | 0.0020 | 0.0019 |

The city columns divide the 2021 count of each language by the total for the twelve: 105,585 people in Waterloo and 219,610 in Kitchener. English takes the rounding remainder. The campus column is chosen. English is set at 0.70, and the rest is shared out by the average of Waterloo's census and the home countries of new undergraduates in 2025/26. Home language is not the language of a café, so these are estimates. Serbian and Romanian come only from these draws, since no resident lists them.

A draw u from 0 up to 1 walks down the column in the order shown. On campus, u = 0.699 gives English, 0.700 and 0.849 give Mandarin, 0.850 gives Punjabi and 0.999 gives German.

In a large crowd the shares follow the people counted. For a gathering that gives only a number, use its own shares if it supplies them and the place table otherwise. Then draw the two other languages by weight without replacement, seeded by the gathering's ID and the hour. In Kitchener all other languages together hold 10.6% of the power, 9.8 dB below the whole, and which two are heard changes from visit to visit.

Campus means `context().place.weights.campus` is at least 0.5, chosen. Elsewhere choose the column by the city boundary that contains the player. The game loads no city boundary today, so the item that adds Kitchener's map supplies it through `boundary`. Use Waterloo where none contains the player.

A known language with no recording here, such as Persian or Tamil, uses English recordings through a 700 Hz low-pass filter, which is chosen to leave rhythm only. List the language in `audit()`.

### The recordings

| Set | Count | Length | Format | Size | Files |
| --- | ---: | ---: | --- | ---: | ---: |
| Conversation stems | 8 English, 4 for each other language, 52 in all | 32 s | Mono MP3, 96 kbit/s | 19,968,000 bytes | 416 |
| Language washes | 12 | 48 s | Mono MP3, 96 kbit/s | 6,912,000 bytes | 144 |
| Dense: `hall`, `throng`, `arena`, `raised` | 4 | 48 s | Stereo MP3, 160 kbit/s | 3,840,000 bytes | 48 |

The 68 recordings total about 30.7 MB, worked out from the bit rates. The pipeline refuses any file over 192,000 frames, so each recording is cut into 4 s files of about 48,000 bytes in mono and 80,000 in stereo, 608 in all. Cut each loop from a master 2,400 frames longer, so that it is a whole number of chunks after the overlap. Each file adds a manifest row, and the manifest is built into the game's code. That added size has not been measured. Use the pipeline's limits: 48 kHz, −21 LUFS within 1 LU and peaks at or below −2 dBTP. Every delivery lists the area `portable:crowd-walla` and the caption `excluded: ambience`.

**Release.** The manifest is `pending` today and only its five core files play, through one exact exception. Adding any row changes the manifest's revision and the core files are then refused, which silences the whole game. These recordings can therefore ship only in a manifest where the five core files are reviewed too. Until then keep candidate files outside `public`, prove behaviour with generated buffers, and report the outstanding rows. Do not add another exception.

**Playing a file.** For each start call `sound.assets.prepare(assetId,area,signal)` with a new area object: owner `crowd-walla`, a generation number, scope `portable:crowd-walla`, the revision and `offset` = chunk × 192,000 frames. Then await `programme(lease,{wrap:true})` and register the instrument it returns, which works once, with `start({loop:true,programme:()=>chunk×4})`. A source at gain 0 is not admitted, so start the fade above 0.

**Stems.** Make them with `tools/things/crowd-walla/build.mjs` from FLEURS clips of one language:

- Half of the stems have two voices and half have three. Every stem has at least one man's and one woman's voice by the dataset's label. The dataset has no speaker number, so use different sentences.
- Cut each clip into segments of 160 to 320 ms at the quietest 10 ms near each cut, shuffle them so that no two neighbours stay together, and join them with 20 ms equal-power fades.
- Lay out turns of 1.2 to 4 s with gaps of 0.1 to 0.6 s. Let 15% of turns overlap the last one by 0.2 to 0.5 s. Put one pause of 1 to 1.8 s in every 16 s. These are chosen.
- Do not change pitch or speed.

**Washes.** Add twelve such voice tracks, six of each label, with levels spread over ±3 dB, and apply a 5,000 Hz low-pass filter for distance. The filter is chosen.

**Dense beds.** Edit them from the crowd recordings in References. Remove announcements, music, chants, whistles, dishes and any clear word. `hall` comes from the lecture hall and cafeteria, `throng` from the interval, festival and concert recordings, and `arena` and `raised` from the arena recordings. Use at least two sources in each.

**Tests for meaning.** The build tool runs a speech recogniser on the builder's own computer over every stem and compares its words with the transcripts of the clips used. At most 10% of the transcript's words may be found. First run it on the uncut clips, where at least 70% must be found, or the test proves nothing for that language. A language identifier must also put the right language first among the twelve in at least three of a language's four stems, and six of eight in English. If a language fails, rebuild it with segments of 320 to 480 ms and test again. Record the model, version and scores. The limits are chosen.

FLEURS is read speech, not chat, and its Arabic is labelled Egyptian and its Spanish Latin American. If the listening check finds the result too much like a news reader, record volunteers who agree to this use, under the same IDs with a higher revision.

**Which stem.** Start from a seeded draw on group key and window number and take the next one that no other group is playing. A new window fades the old stem out for 0.6 s, waits 0.4 s and starts the next. Start each stem at a seeded one of its eight chunks. Two washes of the same language never play at once.

### Limits

- At most eight sources of this item's own at once, counting fades: four groups, three washes and one extra. The extra is `raised`, a distant gathering or the second half of a wash swap, in that order. If it is taken, a wash swap fades out for 1.5 s and then in for 1.5 s. The dense bed counts in the director's budget, not here.
- When `read().budget` of `audio-mix-and-priorities` is under 48 voices, play at most two groups and two washes. Follow it through that service's `subscribe`. The campus interiors spec counts at most 25 voices for the director and itself. With five from this item, the total is 30, under the budget's floor of 32.
- Decoded audio: two chunks for each source. Mono is 1,536,000 bytes and stereo 3,072,000. Four groups, three washes, `raised` and one dense bed make 7 × 1,536,000 + 2 × 3,072,000 = 16,896,000 bytes. While the director swaps two dense beds, hold at most two washes and no extra: 6 × 1,536,000 + 2 × 3,072,000 = 15,360,000. The item's cap is 17,000,000 bytes. Campus interiors reaches 19,584,000 bytes while the player changes rooms, of which 6,144,000 are its two talk beds. The change that installs both items must stop it leasing a talk bed that has lost the slot. Then 13,440,000 and 17,000,000 make 30,440,000, inside the pipeline's shared 32,000,000. A chunk also reserves about twice its size while it decodes. That peak has not been measured. If a lease is refused for `budget`, drop the extra first, then washes, then the farthest group, and try again after 2 s, chosen.
- A record takes at most 0.3 ms at the median on Ralph with 43 people, and a moving frame at most 0.1 ms. Both are chosen and not measured.

## States and edge cases

- **0 people, 1 person:** silence, with the slot held by `off`.
- **2 people outdoors:** Ns is 0.5 and rounds up to one group. The group plays and the rest is 0.
- **A big crowd with few bodies drawn:** the level follows the record's N, and groups come only from drawn people. A gathering of 5,000 with 43 bodies has at most four groups and a full dense bed.
- **Phones:** the live crowd holds 26 people instead of 43. The outdoor level depends on N only below 6, and rooms count undrawn patrons, so levels change little.
- **Lecture starts:** campus interiors lowers q in a line over 20 s, so groups stop one by one and Ns is under 0.5, which is silence, from 19.75 s. The rest then follows with the director's 1.2 s constant.
- **Room change:** drop groups on the other side with the 0.6 s fade, use the 0.2 s constant for the first second, and count again at once. Indoor crowds do not play outside their room, except through point sources, which the audio system already filters through doors and walls.
- **Two floors in one hall:** the campus record decides who shares the space. A group needs one level.
- **Clock jump or travel:** choose windows, languages and targets for the new place and time and use one 0.3 s fade. Do not play missed windows.
- **Pause and mute:** windows count active play only, so a group continues where it was.
- **Late loading:** a late recording still starts, with its normal fade, if its people are still there. It never makes another sound wait.
- **A source loses its voice:** this happens when the audio engine restarts, the voice budget is full or a group reaches gain 0 for a voice line. The audio system would start the loop again from its old instrument, which a programme refuses. When the programme's `onEnd` reports, or `sound.engine` changes, dispose of the handle and lease, prepare a new lease at the stem's present chunk and start with a 0.6 s fade.
- **Setup problem:** a throw in `setup` stops every feature and the map. Catch a refused pack, source or lease there, record it in `audit()` and return a working service with nothing registered, so the older talk beds play.
- **This item throws in `update` or stops:** the host stops it and every Thing that requires it. `ctx.onCleanup` disposes the pack, all handles and all leases, and the older beds return.
- **People run away or an alarm sounds:** people who flee leave their groups. The event's owner may also call `drive` on its gathering.
- **Player joins a conversation:** the mixer halves crowd sources while someone speaks to the player. This item adds no second reduction. Its present factors for a car, a call and water also apply.
- **No approved recordings:** this item registers nothing, and the talk beds of campus interiors and the director stay as they are. If only one language is missing, its people use the filtered English stems. If the English set, `hall` or `throng` is missing, the whole item stays off. If `arena` or `raised` is missing, `throng` plays in its place. These rules start with milestone 2. In milestone 1 the groups play over the older talk beds and do not claim the slot.
- **An owner fails:** a gathering whose `people` function throws or returns a negative or non-finite number, or a share for an unknown language, is switched off, recorded once in `audit()`, and its place is counted by the next rule. Its ID stays known until its owner removes it, so a later `drive` returns false and does not throw inside the owner's own update.
- **Overlapping gatherings:** use the one with more people per square metre, then the lower ID.
- **Saving:** nothing is saved. Everything follows from fixed seeds, the clock and the people. Gatherings and drives vanish on reload, so their owners register them again in `setup`.

## Interfaces

Code goes in `src/things/crowd-walla/`, tools in `tools/things/crowd-walla/` and recordings in `public/assets/things/crowd-walla/`.

The Thing has ID `crowd-walla`. It requires `ambience-director`, `audio-system`, `audio-mix-and-priorities`, `sound-asset-pipeline`, `voice-pipeline`, `resident-model` and `game-clock`. All but the first are installed today. An unknown required ID stops the host and with it every feature, and `ctx.get` throws for an ID that is not listed. The director's code must therefore land first. `ambient-population-density` and `ambience-campus-interiors` are added by whichever change installs the later of the two items. Until then this item works without them, and campus rooms use rule 3.

```ts
type Lang='en'|'cmn'|'pa'|'hi'|'ko'|'ar'|'es'|'sr'|'pt'|'fr'|'ro'|'de'
type Shares=Partial<Record<Lang,number>>
type Room={area:number,height:number,people:number,talkers:number,reverberation:number}
type Gathering={id:string,kind:'hall'|'arena'|'festival',
  ring:[number,number][],y:number,height:number,
  people():{count:number,talking?:number,shares?:Shares},
  volume?:number,reverberation?:number}
type Group=Readonly<{key:number,members:number[],x:number,y:number,z:number,
  language:string,source:'population'|'resident'|'inferred',playing:boolean}>
interface CrowdWalla{
  gathering(owner:string,g:Gathering):()=>void
  drive(owner:string,id:string,value:{energy?:number,quiet?:number}|null):boolean
  space(owner:string,read:()=>Room|undefined):()=>void
  boundary(owner:string,city:'waterloo'|'kitchener',rings:[number,number][][]):()=>void
  groups():Group[]
  shares():Shares
  subscribe(fn:(g:Group[])=>void):()=>void
  audit():{record:object,sources:object[],missing:string[],refused:{id:string,reason:string}[]}
}
```

- `ring` is in world metres. `y` and `height` give the floor and the height of the space. `talking` replaces the usual share: 0.286 for `hall` and `arena`, 0.25 for `festival`.
- `kind` chooses the dense bed and the level rule. `hall` and `arena` use the room equation. `festival` uses the outdoor equation, with D as people per 100 m² of the ring.
- `gathering` throws and registers nothing for an unknown kind, an ID already in use, a ring with fewer than three finite corners, or a `hall` or `arena` without a positive `volume` and `reverberation`. A festival ring needs the area of a circle of 5 to 128 m radius, chosen. A larger event registers several rings.
- `drive` with an ID that was never registered, or a value outside 0 to 1, throws. `null` clears it. If two owners drive one gathering, use the larger energy and the larger quiet.
- `space` lets an interior owner give its room's own figures, in metres and seconds. `read` returns undefined when the player is not in that room. If two answer, the lower owner ID wins. This item reads campus interiors itself, because that spec calls nothing here.
- `members` holds numeric crowd IDs, as in `Crowd.selected` and campus interiors, and `key` is the lowest of them.
- `boundary` throws for an unknown city. Returned functions remove only that owner's entry and may be called twice.
- `subscribe` reports groups that start, stop or change language, at most once for each record. Listeners run in the next `update`, each in its own `try`, so one that throws cannot stop the others. A listener must return at once.

**Distant gatherings.** Outside the ring, an outdoor `festival` is heard as one point source at the middle of its ring, 1.6 m above ground. Let a be the radius of a circle with the ring's area. The source has r = min(32, a), R = min(512, 8a) and gain W × a/r, so at any distance d beyond a it is heard at W × a/d or less and never above the cap of W. Halls and arenas are silent from outside, where their owner decides. Crossing the ring's edge fades between inside and outside sound over 10 m with equal power. Only the loudest distant gathering plays. For a = 30 m and W = 0.5042, the gain is 0.2521 at 60 m from the middle, 0.1261 at 120 m, 0.0504 at 200 m and 0 at 240 m, before buildings block it.

**Who decides.** A gathering beats the room, and the room beats the open air. Campus interiors decides who is in a space, who talks and when a lecture is silent. This item decides level, layers and language. It drops that spec's cap of 73 dBA, so RCH 101 before class rises from 0.2254 to 0.2733. The director decides slots, fades and place. The mixer decides ducking.

| Existing or planned code | What happens |
| --- | --- |
| Canteen bed in `src/sound.ts` | Plays today. The director's `people` bed replaces it, and it stays as the fallback. |
| Director's `people` bed and its checks 12 and 13, and the talk beds and checks of campus interiors | Beaten while this pack is on. Those checks call this item's `yield()` first. Whispers, cutlery, coughs and pages stay. |
| `src/main.ts` | Loopback-only `walk.crowdWallaQA`, beside `walk.audioQA`. |
| `voice-pipeline` | Read `subscribe` for the start and end of lines. Do not use `speak` for murmur. Its `crowd-walla` consumer row stays reserved. |
| `tools/things/subtitles-and-captions/inventory.mjs` | Murmur has no words and is never captioned. This tool throws `Unclassified source` for any new `register` call, so add a branch in `classify` for this item's file, excluded as ambience. |
| `tools/things/sound-asset-pipeline/pack.mjs --generate` | Writes the manifest, area index and credits, with one source row for each recording and one for FLEURS: authors, licence, link and changes made. |

Hooks for later items:

| Item | Uses |
| --- | --- |
| `ambience-arenas-and-rinks` | `gathering` of kind `arena`, `drive` from the score. It owns horn, organ, chants, roar and the arena's true volume. |
| `ambience-downtown-kitchener` | `gathering` for King Street, the Market and City Hall. It owns music and vendors. |
| `spectators-and-audiences`, `event-crowd-behaviour`, `kitchener-rangers-fans` | `drive` for hush, tension and anger, and `groups()` to place a cheer. |
| `ambient-resident-conversations`, `resident-voice-barks` | `groups()` to choose a group that already seems to talk, and `subscribe` to know its language. |
| `multilingual-voice-sets` | The language keys, all twelve of which are in the voice pipeline's cast. |

## Coverage

- **Sizes:** 0, 1, 2, 4, 13, 43, 62, 86, 5,655 and 5,988 people.
- **Places:** all outdoor fabrics, every campus space class, shops, restaurants, bars, stations, libraries, private rooms, halls, arenas and festivals.
- **Languages:** English, Mandarin, Arabic, Hindi, Spanish, Punjabi, Serbian and Romanian from the request, plus French, Portuguese, German and Korean, which residents in `population.json` list. That file has no Serbian or Romanian.
- **Map:** the rules use no place names. No Kitchener tile ships yet. The population spec places the Aud at (6000.45, 2597.55), Kitchener City Hall at (3988.51, 1980.51) and the Market at (4717.22, 2462). Test Kitchener through `boundary` until those tiles exist.
- **Time:** all hours and term phases, through density and lecture state.
- **Audit:** the last milestone visits every loaded cell and campus floor, and reports N, W, the class used, languages and any space with people but no rule.

## Art direction

There is nothing to see. No object, label, light or movement is added.

The sound should feel like a mid-sized Ontario city, mostly calm and friendly. A near group is dry and close. The washes are soft, and no voice sticks out. The dense beds are wide and dark, and `raised` is brighter but not angry. No language is louder, harsher or more often tied to trouble than another.

## Milestones

```json
[
  {"title":"Real conversation groups murmur in English","goal":"Count nearby people, find groups of two to four, and play up to four unintelligible English conversations at their real positions with the level rules, windows and voice-line silence. Deliver the QA page controls and the check tool with generated sounds, and the stem build tool with eight English candidates kept outside public."},
  {"title":"Rooms and streets fill from a pair to a full lecture hall","goal":"Add the English wash and the hall and throng beds with generated sounds, replace the talk beds of the director and campus interiors, and follow lecture state, room change and time of day."},
  {"title":"Groups and washes speak the languages of the place","goal":"Add all twelve languages, known resident languages, seeded draws for campus, Waterloo and Kitchener, up to three washes with direction, and stable language swaps."},
  {"title":"Arena, festival and distant crowds","goal":"Add gatherings, energy, hush, the arena and raised recordings, and the festival heard from outside its edge, through hooks that event and venue items can use."},
  {"title":"Full recordings, limits and map audit","goal":"Pass meaning, language, licence and loudness tests for every file, register them only in a reviewed manifest, hold the voice, memory and time limits on a phone budget, survive restarts and failures, and audit every loaded place."}
]
```

## Acceptance checks

No check has been run. The gains below were worked out from this spec's formulas, and the group positions were counted by script from today's room data, not seen in the game. The director, campus interiors and this item have no code yet. The director's milestones deliver `walk.ambienceQA`, and this item starts after them. If campus interiors has not landed, pin its record with `space(record)`, and leave out the parts of checks 10 and 12 that read its own beds.

Supply `node tools/things/crowd-walla/check.mjs --through N --out DIR` for Ralph, the Apple silicon Mac mini. Use Chrome with Metal at 960 × 540, ratio 1, muted output and fresh storage. Use the capture harness with `seed:12345`, `sky:'Clear'` and `when:'2026-10-06T10:00:00-04:00'`, a Tuesday, unless a check gives another time. The harness freezes `performance.now`, so measure cost on a plain `?qa` page. Wait for `body.ready`, a hidden loading screen and a running audio engine. Then call `walk.audioQA.fixture(true)`, which stops the crowd and traffic and leaves `Crowd.selected` stale. `walk.audioQA.reset()` restarts the feature host, so supply people, buffers and pins again after it.

Milestone 1 delivers a loopback-only `walk.crowdWallaQA`:

- `people(list)` replaces the counted people with rows of numeric ID, action, position, level and languages, and flags for walker, fleeing and dead. It passes the same list to the director. `people(null)` undoes it. It draws no bodies.
- `space(record)` pins area, height, people, talkers, T and room type, and `at(instant)` pins time.
- `force({u,shares,window,stem})` supplies draws, and `speak(id,notice)` sends a voice notice.
- `buffer(assetId,data)` supplies a generated test sound, so no check before milestone 5 needs approved recordings.
- `levels()` returns the record, L, W, R, h, each source's target and present gain, position, language, stem and pan. `yield()` turns the item off and returns a function that turns it on.
- `bench()` returns times on a page where the clock runs.

Step time with `walk.ambienceQA.advance(seconds)`, which must also run this item. Read gains after 10 s of `advance` without a change, unless a time is given. Compare gains within 0.0005 and gains at a distance within 0.002. Poses are metres east and south, yaw and downward pitch in radians:

| Name | Place | Position | Yaw, pitch | Wide camera |
| --- | --- | --- | --- | --- |
| Q | Arts Quad | (46.24, 44.16) | 0.644, 0.19 | Eye (46.24, 11.4864, 53.16), yaw 0, pitch 0.5, 56° |
| A | RCH 101, level 1, floor −2.028 | (120.034, −38.598) | −1.112, 0.12 | Floor plus 2.9 m, same yaw, pitch 0.35, 93° |
| D | Mudie's, V1 level 1, floor 9.895 | (−632.343, −157.206) | 0.939, 0.12 | As A |
| E | Student Life Centre level 1, floor 3.165 | (−259.072, −225.505) | 0.172, 0.12 | As A |
| C | Dana Porter level 8, floor 29.287 | (−26.746, 31.822) | −1.571, 0.12 | As A |
| B | Silver Lake beach | (1075.7175, 397.1314) | 3.7428, 0.18 | Eye 10 m above and 12 m south of the player, yaw 0, pitch 0.695 |

Reach an indoor pose with `walk.go`, `walk.rooms.load`, `walk.rooms.enter`, `room.ready` and a teleport to the floor height, as the campus interiors spec describes. For drawn people call `fixture(false)`, `walk.update(0,true)` and `fixture(true)`. The ear is the player's, not the camera's, so every gain in a wide view must equal the normal view.

1. **Milestone 1, normal view.** At Q supply 13 people: a `talk` pair at (45.34, 42.96) and (46.57, 42.16), and 11 people more than 3 m from each other and from the pair, all within 25 m. Pin D = 9. Expect L = 56.05 within 0.05, one group at (45.955, 42.56), 1.63 m away on the floor plan, and gain 0.1163 at 2 m. The ear is 0.1 m above the source, so the gain at the ear is also 0.1163. Turn the player by π and the source must move to the other ear with the same gain.
2. **Milestone 1, normal room.** At D let the live crowd fill. In today's room data there are 12 groups, six of them within 16 m, with middles at 1.7, 5.2, 6.7, 8.0, 8.2 and 14.9 m. Ns is 12.3, so all may talk. Expect four playing, the nearest four, with gains near 0.1208, 0.0465, 0.0361 and 0.0302 before walls. Read the true distances from `levels()` and compare with the formula. If the live list differs from the room data, print both and check the formula with the live one.
3. **Milestone 1, wide view.** Repeat checks 1 and 2 with the wide cameras. At D mark each playing group's position on a saved frame. Every mark must lie among two to four drawn people who are not studying. Against a run after `yield()`, the frame adds 0 draw calls and 0 triangles.
4. **Milestone 1, edge cases in grouping.** Supply 0, 1 and 2 people at D = 9. Expect 0, 0 and 1 groups. Two people at 1.79 m form a group and at 1.81 m do not. Five people in a 1 m circle form one group of four and leave one out. Two walkers who are within 1.8 m for 1.4 s stay silent, and for 1.6 s start. A formed pair holds at 2.39 m and ends at 2.41 m. A pair in `study`, a pair one level up, a fleeing pair and a dead pair never play. Shuffle the list ten times and expect the same groups. With the live crowd at Q, turn the camera by π, call `walk.update(0,true)` and expect the same count and groups.
5. **Milestone 1, edge cases in selection.** Supply six pairs with equal levels at 3, 5, 7, 9, 11 and 15.9 m and pin 6 talkers with `space`. Expect the first four. Move the last to 2.5 m: after 1 s the 9 m group fades in 0.6 s, and then the new one starts. Never more than four sources exist. With no other group supplied, a playing group at 17.9 m stays and at 18.1 m ends. With 2 talkers only two groups play, and over 20 windows every group plays at least once under the fixed seed. If not, check the printed order against the hash.
6. **Milestone 1, voice line.** At Q send `requested` with `speak` for one member of the playing group. Expect its gain to be 0 at 0.15 s. Send `ended` and expect the return to begin after 0.6 s with one new lease. Send `requested` and `ended` together, as a refused line does, and expect no change. A `phone` line changes nothing. Set `crowd.hold` to a member and expect 0 until it clears. No real line can start in the game today, because the voice index holds no recordings. In a unit test connect the service to `tools/things/voice-pipeline/fixture.mjs`, play its reference line on route `direct`, and require 0 from 0.15 s after `started` until `ended`.
7. **Milestone 2, normal view.** At Q with 13 people and D pinned to 0, 2.22, 6, 9 and 12, expect W of 0, 0.0226, 0.0433, 0.0575 and 0.0704. At D = 9, R is 0.0575 × sqrt(2.25/3.25) = 0.0479, all of it in the wash. At A pin Tuesday 11:22, which is packing, with `walk.campusInteriorQA.at`: expect L 75.39, W 0.2733, h 0.415, washes 0.2109 and `hall` 0.1349.
8. **Milestone 2, scale.** Pin Mudie's area, height, T and share of 0.286 and give it 2, 4, 8, 16, 43, 86 and 172 people, with four groups available when four or more talk. Expect W of 0.0117, 0.0190, 0.0308, 0.0499, 0.0980, 0.1552 and 0.2401. The squares of washes and dense bed must add up to R² within 0.0005 in each case, and no step may lower W.
9. **Milestone 2, wide view.** Save Q, A, D and E with wide cameras and the same gains as the normal views. At E no group lies within 16 m, since the nearest is 17.4 m away. Expect no group source and a wash of 0.0400, the level that the campus record gives there.
10. **Milestone 2, silence and lecture.** At C, with 30 people in silent study, expect 0 for groups, washes and dense bed, while `off` holds the slot. Campus interiors must still play its pages and whispers. At A, let time run from 09:59:50 to 10:00:30. Ns falls over 20 s, and all talk must be under 0.001 at the end, with no step over 0.03 between frames. At 11:22 it returns.
11. **Milestone 2, night edge case.** At Q use `2026-07-14T02:00:00-04:00`, with the live crowd running. Expect 0 for every source in this item. Move this item with `at` to `2026-10-06T10:00:00-04:00`, pin the director's density to 9, and expect sound within one 0.3 s fade, with no missed window played.
12. **Milestone 2, taking over and giving back.** Before this item is on, record the director's check 12 and campus interiors' talk gains. Turn it on: exactly one people bed must be chosen at Q, A, C, D, E and with `space` pinned to a private room. Call `yield()` and expect the recorded values again: 0.0600 at Q and 0.2254, 0, 0.2254 and 0.1036 at A for gathering, lecture, packing and idle.
13. **Milestone 3, normal view.** At Q `force` u for one unknown pair to 0.699, 0.700, 0.849, 0.850 and 0.999. Expect English, Mandarin, Mandarin, Punjabi and German. Supply a pair of residents whose known languages are English with Arabic, and Arabic with French. Expect Arabic and source `resident`. A pair with English and English with Hindi speaks English. Leave Q and return: the languages are the same. The residents' records must not change. In a unit run load the shipped town, and expect live number 9,000,000,054 to resolve to resident p0054 and be known. A generated walker is unknown.
14. **Milestone 3, three places.** In a unit run draw 100,000 unknown groups from each table. Each share must be within 0.005 of its row. With a ring supplied through `boundary`, a point in Kitchener uses the Kitchener column, a point on campus uses the campus column even though it is in Waterloo, and a point with no boundary uses Waterloo.
15. **Milestone 3, wide view.** At A pin packing and `force` shares of 0.70 English, 0.20 Mandarin and 0.10 Hindi among people outside groups. Expect washes of 0.1765, 0.0943 and 0.0667 in the normal and the wide view. Put all Mandarin speakers to the player's right, and expect the Mandarin wash to have pan above 0 and at most 0.6.
16. **Milestone 3, edge cases.** Raise a third language's share from 0.09 to 0.19 when the present second has 0.10: no swap. Raise it to 0.21 for 3.9 s: no swap. Hold it for 4 s: one 3 s swap whose gains at 1.5 s are 0.707 of each side. Supply a known Tamil group: it plays an English stem through 700 Hz and `audit().missing` lists `ta`. Supply four Hindi groups: four different stems play.
17. **Milestone 4, normal view.** At B register a festival with a round ring of 30 m radius around the player and 5,655 people. Expect D = 200, L = 82.99 within 0.05, W = 0.5042, washes 0.2762 and `throng` 0.4219 with no groups supplied. In a unit run register an arena of 105,000 m³, 2.5 s and 5,988 people. Expect W 0.3589 at e = 0, 0.5820 at 0.5 and 0.75 at 1. At e = 0.5 the dense part of 0.4869 is split into 0.3443 for `arena` and 0.3443 for `raised`.
18. **Milestone 4, wide view and approach.** With the ring's middle at B, place the player at (1109.70, 347.68), (1143.69, 298.24), (1189.00, 232.31) and (1211.65, 199.34), which are 60, 120, 200 and 240 m away. Expect 0.2521, 0.1261, 0.0504 and 0 before obstruction. Walk in along that line. By script, today's map has no water, wall or building on it. Record each frame. Before obstruction the total must not fall by more than 1 dB while the player approaches, and the edge must take 10 m. Take the wide view at 60 m with the same gains.
19. **Milestone 4, edge cases.** Quiet 1 gives silence and 0.5 at the Aud figures gives 0.2209. Two overlapping gatherings use the denser. A `people` that throws, or returns −1 or NaN, is recorded once, the place falls back to the next rule and `drive` for it returns false. `drive` with 1.1 or an ID never registered throws and changes nothing. So does `gathering` with kind `parade`, a used ID, a 200 m radius, or an arena without a volume. A listener that throws stops nothing. An arena is silent from outside. Removing a gathering while the player is inside fades it and leaves no source or lease after 4 s.
20. **Milestone 5, performance.** On a plain `?qa` page on Ralph run `bench()` with 43 people for 60 s standing and 60 s walking. Expect a median of at most 0.3 ms for a record and 0.1 ms for a frame. Then force four groups, three washes, `raised` and one dense bed. Expect at most eight sources of this item, and at most 17,000,000 decoded bytes. Read `walk.sound.assets.stats().local` while travelling from A to D and report its peak beside the 32,000,000 limit. Lower the budget with `walk.mixQA.capacity(32)` and expect at most two groups, two washes and one extra, with footsteps and voice lines still admitted.
21. **Milestone 5, normal and wide recordings.** Run the pipeline's checks on all 608 files of the 68 recordings for length, loudness, peaks, licence, credits, chunk joins and loop joins. Report the growth of the built game code. Run the recogniser and language tests and store the scores. If the manifest is reviewed, play each recording through its real lease at Q and A, in normal and wide view. If it is not reviewed, confirm that the item registers nothing and that the old talk beds play.
22. **Milestone 5, failure edge cases.** Make a pack registration throw in `setup` and expect the map, other features and older talk beds to work. Restart the audio engine, pause for 60 s, mute, travel from Q to D and unload the cell, each in the middle of a wash swap. After 4 s there must be no lost lease, doubled source or gain step over 0.03. Withhold one language and expect the filtered English. Withhold `raised` and expect `throng` at the same gain. Withhold `hall` and expect the whole item to stay off.
23. **Milestone 5, map audit.** Visit every loaded cell and every campus floor and write the report in Coverage. The list of places with two or more people and no rule must be empty. Compare Q, A, D and B in both views with it.
24. **Milestone 5, listening.** On Ralph with sound on, a reviewer hears 20 s each of Q with one pair, Q at 09:52, A before class, D, a festival and the arena at e = 0 and 1, in random order without a picture. They must order them by size with at most one swap of neighbours, understand no word, and point to the side of a near group in at least five of six turns. For each language, a speaker or the language identifier names it from the near stem. A listener stays at D for five minutes and must not notice a repeat. Until recordings exist and this is done, the milestone is not complete.

## Out of scope

- Conversations with words, shouts and greetings, which belong to `ambient-resident-conversations`, `resident-voice-barks` and the voice pipeline.
- Goal horn, organ, chants, applause, booing, roars and announcements.
- Coughs, whispers, pages, cutlery, footsteps, music and machines.
- How many people are in a place, where they stand, whom they know and how they move.
- How sound passes walls, room echo and ducking.
- Captions, translation and any display of a crowd's size or languages.
