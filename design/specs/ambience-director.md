# Ambience director by place, time, season and weather

## Summary

The ambience director is one system that decides which background sounds the player hears and how loud each one is. It reads the place under the player, the hour, weekday, term phase, season, weather and the people who are really nearby. It then chooses beds and one-shot emitters, crossfades them and hands them to the installed audio system. It replaces the four fixed beds in `src/sound.ts`, which know only the distance to a road or creek and the type of room. A campus quad at 10:00 on Tuesday 6 October 2026 becomes busy and talkative, and the same quad at 02:00 in July becomes nearly silent. Nineteen later ambience items register their recordings and events through the contract defined here.

## References

Benchmark games and design practice:

- [The Sound of Grand Theft Auto V](https://gdcvault.com/play/1020587/The-Sound-of-Grand-Theft), Alastair MacGregor, GDC 2014, with [slides](https://media.gdcvault.com/GDC2014/Presentations/MacGregor_Alastair_The_Sound_of.pdf). The slides count 949 zones, 1,210 rules and 518 static emitters, against 86, 57 and 198 in GTA IV. Take the structure: zones hold rules, rules hold conditions, and static emitters are separate from beds.
- [Red Dead Redemption interview with audio director Jeffrey Whitcher](https://designingsound.org/2010/08/20/red-dead-redemption-exclusive-interview-with-audio-director-jeffrey-whitcher/), Designing Sound, 20 August 2010. He says each region has its own ambience, broken down further inside the region, with bugs, birds and other animals refined by weather and time of day. This is not RDR2. Take the order of selection: region, then smaller place, then weather and hour.
- [Red Dead Redemption 2's soundscape](https://www.thegamer.com/red-dead-redemption-2-soundscape-campfire-listen/), Lu-Hai Liang, TheGamer, 15 March 2022. A player's account of insects marking a hot region and dogs and wagons marking a town. Take the test that a listener can name the place with the picture hidden.

Behaviour of real sound:

- [Ontario NPC-300 noise guideline](https://www.ontario.ca/page/environmental-noise-guideline-stationary-and-transportation-sources-approval-and-planning), read 24 December 2026. It describes "urban hum" as many unidentifiable sources, mostly road traffic. Exclusion limits for the most urban class fall from 50 dBA before 23:00 to 45 dBA from 23:00 to 07:00. Take the 5 dB step, which is 10^(−5/20) = 0.562 in amplitude.
- [The Dawn Chorus](https://thelastgreenvalley.org/the-dawn-chorus-natures-wake-up-call/), The Last Green Valley, Connecticut, 3 June 2025. Nesting runs from mid-April to early August, song starts at about 04:30 and sometimes 04:00, and robins are among the first and last to sing. Take the early start and evening return. The site is not in Ontario.
- [Spring peeper](https://www.thecanadianencyclopedia.ca/en/article/spring-peeper), The Canadian Encyclopedia, 1 August 2023. Males call mostly at night from April to June at woodland ponds. Take the need for month, hour and habitat conditions on one emitter.
- [Listening to Insects](https://www.listeningtoinsects.com/when-they-sing), northeast Ohio, read 23 December 2026. Singing runs from late May to late October, with tree crickets from late July or August. Take month ranges as conditions on packs.
- [Web Audio API, chapter 3](https://webaudioapi.com/book/Web_Audio_API_Boris_Smus_html/ch03.html), Boris Smus. An equal-power crossfade avoids the dip of a linear crossfade between unlike recordings. Take the cosine and sine law for swapping material.

Project sources, read 23 December 2026 and checked in the running game on 24 December 2026:

- [audio-system](audio-system.md), [game-clock](game-clock.md), [sound-asset-pipeline](sound-asset-pipeline.md), [world-streaming](world-streaming.md), [weather-system](weather-system.md) and [ambient-population-density](ambient-population-density.md). All but the population spec have installed code. The pipeline's installed manifest is still `pending`. `verifyRights` refuses every recording today, and the five core items play only through a built-in exception.
- [audio-mix-and-priorities](audio-mix-and-priorities.md) for ducking and context levels, and [environment-state](environment-state.md) for wetness, snow depth and shelter.
- `src/sound.ts`, `src/crowd.ts`, `src/data.ts` and `tools/map.mjs` for the present behaviour, live people and map widths.
- `tools/world/findings/spec-audio-system/baseline.json`, recorded 19 December 2026, for the present bed values at the library entrance and on library level 2.

## Player experience

Good:

- The player closes their eyes and can say whether they are in the quad, beside an arterial road, at Silver Lake or in a dining room.
- On an October teaching day the quad swells at 09:52 and settles at 10:05. The voices match people the player can see.
- At 02:00 in July the quad has a low distant hum and no voices. One passing person does not bring back a crowd.
- Walking from a side street toward University Avenue raises the traffic gradually. Turning around on the spot moves the traffic to the other ear.
- Entering a library drops the outdoor sound within a second and leaves a quiet room.
- Rain and snow change the whole scene. Wet roads hiss louder, and a fresh snowfall is hushed.

Bad:

- One canteen recording plays in an empty building at night.
- Daytime birds sing at 02:00 or in a January snowstorm.
- Sound flips back and forth as the player walks along a park edge.
- A dog barks from an empty lawn, or the same bark repeats three times in a row.
- Skipping eight hours forward releases a burst of queued sounds.
- Any text or marker names the active ambience.

## Behaviour and numbers

All gains are linear amplitude before the mixer's bus, ducking and context levels. The mixer already applies car 0.4, call 0.6, underwater 0.4, menu 0.5 and pause 0 to the ambience bus, so the director must not apply them again. Its indoor factor for ambience is 1, so the director quietens outdoor beds indoors itself, with X below. Any value marked "chosen" is a starting value that a listening pass may tune inside the stated range.

### One context per evaluation

Evaluate every 0.25 s of active play. This is chosen, close to the present 0.166 s. Also evaluate on the next update after a snap, room change, streaming change, clock jump or pack change, without waiting for the 0.25 s. A Thing's `update` runs only when `dt` is above 0, and its frame has no snap flag. Detect a snap as a move of more than 8 m between two updates, which is chosen, or as a change of room.

Each evaluation builds one frozen context:

- place weights, zone tags and nearest road, water and rail distances
- room type, room level, doorway opening and occupants
- the instant from `environment-state` `current().instant`, then minute, weekday, `holidays`, term, phase and season from `game-clock.at(instant,'uw')`. Do not use `game-clock.now()`, because it ignores pinned weather and capture times.
- temperature, wind, storm, precipitation and rate from `current()`, which describes the whole city. Do not use `at` for these, because it returns no precipitation or wind indoors.
- wetness from `at` on the `ground/…` surface at the nearest road edge, and snow depth from `at` on the `ground/…` surface at the player's last position whose exposure was `open`. A porch such as the library entrance reports `covered` and gets no snow or rain. These surface values include the lasting wetness and lying snow of `surface-weather-layer`. City-wide `current().wetness` is 0 as soon as rain stops, so it cannot describe a wet road.
- people density and the number of people who can be heard

A page that opens with chosen snow has 0.05 m on the ground at once. When the sky turns to snow during play, `winter.ts` adds 0.05 m over 600 s of clock time. That rate was read in code and not timed in the game. A `clockQA` pin to `Rain` or `Snow` leaves the ground dry and bare, so a check that needs wet or snowy ground pins the surface itself.

Every rule reads only this context.

### Place under the player

Fabric describes the area and its weights add to 1. Line sources describe distance to a road, water or rail and are independent of fabric.

Fabric types are `campus`, `residential`, `commercial`, `plaza`, `park`, `industrial` and `open`. Sample fabric on a grid of points 16 m apart, which is chosen. Each point takes the first matching row:

| Order | Rule | Fabric |
| ---: | --- | --- |
| 1 | A registered zone contains the point. The highest priority wins, then the smaller area, then the lower ID. | The zone's fabric and tags |
| 2 | The point is in the closed Ring Road ring, or the nearest building within 60 m, found with `ctx.plan.blocks.around`, is one that `campus-building-registry` `byFootprint` recognises. `byFootprint` looks up one footprint and does not search by distance. | campus |
| 3 | A named `grass`, `garden` or `pitch` area, or any `wood` area, of at least 2,000 m² contains it. | park |
| 4 | A `district` area contains it. The map builder creates this type from named retail land. | commercial |
| 5 | An off-campus `paved` area of at least 400 m² contains it. | plaza |
| 6 | Count buildings within 60 m by the fabric of their `attributes.type` in `building-classification`, using the list below. The largest count wins, with ties taken in the order residential, commercial, industrial. | That fabric |
| 7 | Nothing matched. | open |

The 60 m, 2,000 m² and 400 m² limits are chosen.

`Districts` keeps its ring in a local of `src/main.ts` that Things cannot reach. Find the same ring in `ctx.plan.data.drives`: the first entry named `Ring Road` whose first and last points are equal. A second closed entry with that name runs the other way. No `wood` area in the present map has a name, so rule 3 does not ask for one.

Map the classification's building types as follows, which is chosen:

- residential: `detached`, `semi`, `row`, `apartment`, `student-residence` and `farm`
- commercial: `retail`, `office` and `hotel`
- industrial: `industrial`
- not counted: `shed`, `garage`, `shelter`, `utility`, `parking`, `transport`, `education`, `worship`, `civic`, `library`, `health` and `recreation`

A school or church thus takes the fabric of the buildings around it. If only uncounted buildings of the last six types are within 60 m, use residential. `inArea(cell)` returns undefined until its cell is loaded, and the campus registry returns `unavailable`, so classify a cell only after streaming reports it `ready`.

Blend the four surrounding points bilinearly by the player's position. At a point the weight is 1. Halfway along an edge between a park point and a residential point the weights are 0.5 and 0.5. Continuous weights cannot flap at a boundary. Keep the three largest weights and divide by their sum. Four equal weights keep the first three by fabric name, each becoming 1/3.

Tags are not blended. A zone's tags apply when its ring contains the player's exact position.

`quad` is a zone tag on campus fabric. Milestone 1 registers these zones:

- **Arts Quad.** `onPride` in `src/arts-quad.ts` is a test for the painted path only. It has no stored polygon and does not contain pose Q, which is on the main walk further east. Register the rectangle from 5 to 58 m and 34.5 to 73 m in the library frame, converted with `porterPoint` in `src/porter-plan.ts`. Its corners are (−1.35, 60.01), (46.06, 36.31), (63.27, 70.75) and (15.86, 94.45). It holds the painted path, the lawn `artsLawn` and Q, at (54.66, 41.60) in that frame.
- **Other quads.** Any `grass` area of at least 2,000 m² inside the Ring Road ring, and the named `paved` areas inside it: `Arts Quad`, `Quantum Nano Quad`, `South Court` and `Engineering 2 Courtyard`. The mapped `Arts Quad` is 3,191 m² of paving south-west of the lawn. It does not contain Q, so the rectangle above is still needed.
- **Luther Village on the Park.** Register this retirement community's `district` ring as residential, since rule 4 would call it commercial.

The `station` tag applies where `stationAt(x,z,7.72)` or `plazaFloor(x,z)` in `src/rail-line.ts` returns a value.

### Road class

The map has no road-class field. The shipped `public/assets/campus.json` holds a surveyed width for each short piece of road, and one street changes width along its length. Lester Street runs from 8.79 to 9.38 m, Albert Street from 8.24 to 16.17 m and Ring Road from 8.25 to 21.18 m. Give every piece with the same name one class, from the median width of its pieces weighted by length. Use the piece's own width only for the 13 unnamed pieces.

| Class | Width | Factor C |
| --- | --- | ---: |
| local | below 10 m | 0.5 |
| collector | 10 m to below 14 m | 0.8 |
| arterial | 14 m or more | 1.0 |

Because an arterial can be narrow, with King Street 7.8 to 11.15 m wide and Erb Street down to 7.82 m, these names are always arterial: University Avenue, King Street, Weber Street, Columbia Street, Westmount Road, Erb Street, Bridgeport Road, Northfield Drive, Fischer-Hallman Road, Victoria Street, Ottawa Street and Homer Watson Boulevard. Match the name before a direction word such as East or North. University Avenue, King Street, Columbia Street, Westmount Road, Erb Street and Bridgeport Road are in the map file. The other names prepare for later tiles and can only be tested with supplied data. The file holds 633 road pieces but only 521 reach inside the playable edge, `insideWorld`. All 6 King Street pieces lie outside it, so King Street can be classified but the player cannot stand there. By width, Father David Bauer Drive, Keats Way and North Campus Road are also arterial. The list and the factors are chosen, with a local road 6.0 dB below an arterial.

Reuse the present distance curve on the same lines, which are the `streets` of type `road`. Service roads and driveways stay left out. With d the distance from the road edge, V = 1 − smooth(0.5, 49, d). V is 1 at 0.5 m or less, 0.5 at 24.75 m and 0 at 49 m or more. Keep one field per class and use the class with the largest C × V, including its pan.

### Hour and day of the background city

City hum T follows these points with straight lines between them. Hours wrap at midnight. The 23:00 value is the NPC-300 step. The rest are chosen.

| Hour | 0 | 3 | 5 | 7 | 8 | 18 | 21 | 23 | 24 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| T | 0.45 | 0.30 | 0.35 | 0.85 | 1 | 1 | 0.75 | 0.562 | 0.45 |

T is 0.35 at 02:00, 0.60 at 06:00 and 0.656 at 22:00. Multiply by day factor Y, which is 1 on weekdays, 0.9 on Saturday and 0.8 on Sunday or a holiday. A holiday takes 0.8 even when it falls on a Saturday. These factors are chosen, since no usable local hourly count was found.

### Birds in the park recording

The installed park recording contains Toronto birds and city sound together. Until seasonal wildlife supplies separate recordings, treat its bird share b from 0 to 1 as month × hour × weather.

| Month | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Factor | 0.10 | 0.20 | 0.60 | 1 | 1 | 1 | 0.70 | 0.25 | 0.20 | 0.15 | 0.10 | 0.10 |

The month values are chosen to follow the nesting period in the references. The hour factor uses sunrise and sunset from `waterlooSun(instant)` in `src/weather.ts`. It is 0 at 75 minutes before sunrise, 1 from 15 minutes before to 120 minutes after sunrise, 0.5 from 240 minutes after sunrise to 60 minutes before sunset, 0.7 at sunset and 0 at 30 minutes after sunset. Join these points with straight lines. It is 0 all night. The weather factor is 0.2 in a storm or at 2 mm/h or more, 0.5 at wind of 10 m/s or more, and otherwise 1. If both apply, use 0.2. All three limits are chosen.

Send the recording through two identical second-order Butterworth low-pass filters at 900 × (16000/900)^b Hz. At b = 0 the cutoff is 900 Hz, at 0.5 it is 3,795 Hz and at 1 it is 16,000 Hz. At 900 Hz the pair removes 28.1 dB at 2 kHz and 41.9 dB at 3 kHz. Whether song is still recognisable needs listening.

### Bed levels

Let X be sound transmission from outdoors, W the wet-road factor and S the snow factor.

- W = 1 + 0.4 × min(1, wetness / 0.5). It is 1 when dry, 1.2 at wetness 0.25 and 1.4 at 0.5 or more. The 1.4 is chosen as 2.9 dB.
- S = 1 − 0.3 × min(1, snow depth / 0.05 m). It is 1 with no snow, 0.85 at 0.025 m and 0.7 at 0.05 m or more. The value is chosen.
- X is 1 outdoors. In a room it starts at the present 0.088 on the ground level and 0.03 on any other. "Ground level" in this spec means `room.ground`, which is the building's entrance level and not always level 1. It is level 2 in Dana Porter Library and level 3 in RCH, so pose P on library level 2 is a ground room. Read opening from 0 to 1 from the building's model in `sound.architecture.live`, which the audio system also uses. While `model.bank` is visible the doors are drawn as one shut mesh, so opening is 0 even if a panel still holds an older `open`. Otherwise use the largest `open` of the doorway's panels. `door-handling` writes that value for the doors it runs, including shop doors that players now open by hand with E. Only a door bound by an outside provider needs `q` from the row of `audit('Waterloo')` nearest the panel centre, refreshed from `subscribe` notices. With an open exterior doorway d metres away on the same level, X = base + (0.5 − base) × opening × max(0, 1 − d/4). A fully open door at 0 m gives 0.5. At 4 m or when shut it gives the base. The 0.5 and 4 m are chosen.

| Bed | Gain |
| --- | --- |
| Air | 0.119 × (0.45 × T × Y + 0.55 × b) × S × (1 − 0.563 × min(1, C × V × T × Y × W)) × X |
| Road | 0.174 × C × V × T × Y × W × S × X |
| Water | 0.183 × creek value × F × X |
| People outdoors | 0.060 × P |
| People indoors | Room base × P |
| Rain | The present rain intensity, filter and gains |
| Room tone | 0.010 in every room |

The 0.119, 0.174 and 0.183 are the present levels. The 0.563 is the present road dip, 0.067/0.119. F is 0.5 when the air is below −5 °C from December to February and otherwise 1, chosen for partly frozen water. The largest air gain is 0.119 with full birds, full hum and no road. The smallest outdoors is 0.0073, at 03:00 on a Sunday or holiday with no birds, full snow and a soaked arterial road beside the player. The dip is then 0.811 and the gain is 0.119 × 0.45 × 0.30 × 0.8 × 0.7 × 0.811. The largest road gain is 0.174 × 1.4 = 0.2436. The creek value keeps its 17 m range.

Pan keeps the present rules: 0.56 of the road direction and 0.65 of the water direction, smoothed over 0.266 s.

Room tone is a fallback until campus and shop interiors register their own. Generate 5 s of mono noise with seed 260242, pass it through one 320 Hz low-pass filter and scale it to 0.089 RMS, which is −21 dBFS. Use a 2,400-frame overlap at the loop, as the asset pipeline does. The seed and 320 Hz are chosen for a soft ventilation sound.

### People and talk

Sound must follow people who exist. Two numbers are needed. D is people per 100 m² for the place and time. N is the number of people near enough to hear.

P = sqrt(min(1.778, D/9)) × G, where G = 0 for N below 2 and G = sqrt(min(1, N/6)) from 2 upward.

Unrelated voices add in power, hence the square root. The reference density 9 is the quad during class change. D = 16 or more gives 1.333. One person cannot hold a conversation, so N = 1 gives silence. The group of six is chosen.

When `ambient-population-density` ships, call `near(listener,instant,25)`. D is its current activity divided by its area, and N is its count of people authorised to speak. A full but silent study room then stays silent.

Until it ships, use live residents from `Crowd.selected` within 25 m on the same level, excluding action `study`, for N. It holds the nearest 43 people, or 26 on a phone, less `crowd.reserved`, and refreshes every 0.228 s. A walker, which has a `route`, keeps `y` at 0 while it is behind the camera and over 17 m away. Take its height from `ctx.plan.floor(x,z)` instead, or N changes as the camera turns. Same level means within 2.5 m of the player's floor, chosen as less than a storey. It includes walkers, seated people and room patrons. Police, activity bodies and residents drawn by other modules are not in it, so they do not count yet. Take D from this copy of the population spec's table. A boundary minute belongs to the later window.

| Place | 00–06 | 06–08 | 08–11 | 11–14 | 14–17 | 17–21 | 21–24 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Campus | 0 | 1 | 6 | 7 | 5 | 3 | 1 |
| Station plaza | 1 | 4 | 9 | 5 | 7 | 9 | 3 |
| Commercial and other plazas | 1 | 1 | 3 | 6 | 5 | 7 | 3 |
| Park | 0 | 1 | 2 | 3 | 3 | 4 | 1 |
| Residential, industrial and open | 0 | 1 | 2 | 1 | 2 | 2 | 1 |
| Rooms | 0 | 1 | 5 | 9 | 7 | 4 | 1 |

Use the same spec's factors:

- Saturday and Sunday are 0.15 and 0.10 for campus, 0.7 and 0.5 for stations, 1.25 and 1.10 for commercial places and rooms, 1.5 and 1.25 for parks, and 1 for residential places. A holiday uses the Sunday factor.
- Campus term phase is 1 in classes, 0.65 in spring classes, 0.37 in reading week, 0.5 in preparation, 0.75 in exams, 0.5 between terms and 0.5 when the clock reports `unknown`.
- Parks take 0.5 in winter and 1.25 in summer.
- Outdoor weather is 0.25 in a storm or freezing rain, 0.5 at 2 mm/h or with 0.05 m of snow, 0.75 in lighter precipitation, below 0 °C or above 30 °C, and otherwise 1.
- In the `classes` phase, a class start at 10:00 gives campus 1.5 from 09:50, 2 from 09:52, 1.5 from 09:58 and 1 from 10:05. `uw-course-timetable` is installed, but its release is `ready:false`, so it cannot supply class changes today. Use the population spec's inferred starts by `teachingWeekday`: 10:00, 11:30, 13:00, 14:30 and 16:00 on Tuesday and Thursday, and every hour from 09:30 to 16:30 on Monday, Wednesday and Friday. The change that publishes a ready timetable replaces this list.

The live crowd does not shrink at night today, which is why the table is needed. The table does not create a voice without at least two live people.

Worked cases with N = 6, dry and 19 °C:

| Case at the quad | D | P | People gain |
| --- | ---: | ---: | ---: |
| Tue 6 Oct 2026, 09:49:59 | 6 | 0.816 | 0.0490 |
| Same day, 09:52 | 12 | 1.155 | 0.0693 |
| Same day, 10:00 | 9 | 1 | 0.0600 |
| Same day, 10:05 | 6 | 0.816 | 0.0490 |
| Tue 13 Oct, reading week, 10:00 | 2.22 | 0.497 | 0.0298 |
| Tue 15 Dec, exams, 10:00 | 4.5 | 0.707 | 0.0424 |
| Tue 14 Jul 2026, 02:00 | 0 | 0 | 0 |

At 10:00 on 6 October with no road or water in range, sunrise at minute 444 gives an hour factor of 0.85. Then b = 0.15 × 0.85 = 0.1275 and the air gain is 0.119 × (0.45 + 0.0701) = 0.0619. At 02:00 in July, b = 0 and the air gain is 0.119 × 0.45 × 0.35 = 0.0187. Adding unlike sounds in power gives 0.0862 against 0.0187, a drop of 13.3 dB before the low-pass filter removes more.

### Room types

Map the room registry's type, then the building reference, then the zone label from `Room.at`, then the shop type to one row, as `Acoustics.sample` does. Pose P has no label, and its library row comes from the reference `LIB`. The bases are the present values. Today `Acoustics.sample` also multiplies the 0.084 and 0.059 rows by 0.58 when the room has two patrons or fewer. P replaces that factor from milestone 3. Milestones 1 and 2 keep it.

The registry has 16 types. `food` uses the first row. `lecture hall`, `classroom`, `lab`, `meeting`, `recreation` and `retail` use the second or third. `study room` and `worship` use the fourth. `residential`, `office`, `washroom`, `mechanical`, `storage` and `service` use the last. It has no library, dining or bar type, so `other`, a missing type and those rooms use the label and shop rules.

| Room | People base |
| --- | ---: |
| Food, dining and bars | 0.177 |
| Lecture hall, classroom, lab, retail, recreation, meeting and other public rooms on the ground level | 0.084 |
| The same rooms on another level | 0.059 |
| Library, quiet study and worship | 0.013 |
| Private residential, office, washroom, mechanical, storage and service rooms | 0 |

Rooms use occupants on the same level for N. The installed room registry has no production release: its revision is null, its status is `unavailable` and `open` rejects. The reference, label and shop rules are therefore the only live path today. Use them whenever the status is not `ready` or `open` has not answered. When an answer arrives it replaces the row, using the normal level change, and the director releases the handle when the player leaves the building. A dining room at noon on a Tuesday with six occupants has D = 9 and gain 0.177. The same room at 02:00 has D = 0, so only room tone and faint outdoor sound remain.

### Choosing beds

Each bed belongs to one slot: `air`, `road`, `water`, `people`, `weather`, `tone` or `detail`. A bed lists the places, rooms and conditions it accepts. For each kept place, discard beds with any failed condition, then rank the rest by the number of conditions they state. Break ties by declared priority and then by ID. The built-in beds state no conditions, so any matching pack bed replaces them. A slot with no match is silent.

Give each winning bed the square root of its place weight. Weights of 0.75 and 0.25 become 0.866 and 0.5. If two places choose the same bed, add their weights first, so a uniform bed does not get louder at a boundary.

### Changing levels and swapping beds

There are two different changes:

- **Level of a bed that stays.** Move by gain += (target − gain) × (1 − exp(−dt/τ)). τ is 1.2 s, or 0.2 s for the first second after entering or leaving a room. From 0 to 1 at τ = 1.2 s, the gain is 0.632 at 1.2 s and 0.993 at 6 s at any frame rate. Both constants are chosen.
- **A different bed in the same slot.** Move an angle θ from 0 to π/2 over 3 s and use sin θ. The old bed moves back at the same rate. The new and old gains are 0 and 1 at the start, 0.383 and 0.924 at 0.75 s, 0.707 each at 1.5 s, and 1 and 0 at 3 s. Three seconds is chosen.

If the choice reverses, move the same angles back from their present values. If a third bed wins half way, it starts at 0 while the other two fall together. At the worst moment, three equal angles of 22.5° have a total power of 0.44, a dip of 3.6 dB, which is accepted. Allow three beds per slot. If a fourth wins, stop the quietest over the audio system's 20 ms ramp.

Send gains with `setGain` inside one `batchLevels` call, each frame while a value differs from its target by more than 0.001, and otherwise not at all. A bed below 0.001 with target 0 gets exactly 0, which releases its voice.

A snap, travel arrival or clock jump sets new targets directly and uses a 0.3 s fade from the present level.

### One-shot emitters

An emitter needs real positions from its owner, such as a dog, a fan or a tree with a bird. Each evaluation asks for positions within the emitter's range. An empty list means no sound.

The next event comes after −ln(1 − u) × 60/rate seconds of active play, where u is a seeded draw from 0 up to but not including 1 and rate is events per minute from 0.1 to 12. Clamp the result to 0.25 to 4 times the mean. At 4 events per minute the mean is 15 s. Check 17 gives worked values. Seed by world seed, emitter ID and event number, so a replay with the same inputs repeats.

At the due time choose a position with a second draw, and choose a take through the pipeline's `select`, which uses every take once before repeating. A set needs four to eight takes. Call `select` inside the source's `instrument` function with one occurrence object for each event. The set moves on only after `observe` or `admit` has seen that event start, so pass the audio system's cues to `observe`. If a chosen event does not start, call `cancel` with its occurrence. Otherwise the next `select` for that set returns nothing. If the owner reports `ready:false`, no position exists, the voice is refused or the event is more than 0.5 s late, drop it and schedule the next. Never queue it.

Start at most one event per evaluation and keep at most six sounding. These limits are chosen. An owner that already knows the moment, such as an owner opening a door, calls `trigger` instead of using a rate. It obeys the same place, voice and lateness rules.

### Cost limits

- Up to ten beds settled, 16 during fades and six one-shots, from the shared 48 voices. Settled beds are three air, three weather, and one each for road, water, people and tone.
- One evaluation takes at most 0.5 ms at the median while the player stands still, and 1 ms at a new position. A fade frame takes at most 0.2 ms. These limits are chosen from measurement on 24 December 2026, on a different computer from Ralph. Building today's inputs took 0.20 ms standing still. Each `environment-state` `at` call on new ground took 0.27 ms, and a moving evaluation needs two. One batch of ten `setGain` calls took 0.08 ms.
- Classify at most eight grid points per frame. A 256 m cell has 256 points and finishes in 32 frames.
- Keep grid results for the current and eight neighbouring cells, which is 2,304 bytes of types.
- Decode no recording a second time. The room tone adds 5 × 48,000 × 4 = 960,000 bytes.

## States and edge cases

- **Sound never enabled:** build context only when a caller asks. Register nothing with audio.
- **Sound starting:** take the `beds` lease only after the replacement beds are ready. Until then the present beds keep playing, so there is no gap.
- **Sound switched off and on:** the engine, `Stage` and handles stay the same. Do nothing.
- **Audio restarted:** after an engine failure the same `AudioService` keeps every entry, so dispose of the old handles before registering again, because a duplicate key throws. After a host restart the service is new and empty. An `instrument` must use the context passed to it. A late load from the old engine must not start.
- **Paused, hidden or muted:** `update` does not run without elapsed play time, and `sound.isPaused` and `sound.enabled` cover the other cases. Do not advance schedules or fades. Resume from the same values and never play missed events.
- **Clock jump over 60 s in one evaluation:** compare the context's instant with the previous one, which also catches pins and captures. Cancel due events, draw fresh ones and use the 0.3 s fade. Ordinary clock running at any rate does not count as a jump.
- **Travel:** `Sound.travel(true)` marks the start and `travel(false)` the end or cancellation. The audio system keeps this in a private field, so milestone 2 adds a read-only `travelling` getter to `AudioService`. Stop one-shots when travel starts. On arrival, evaluate after `ready` for the destination.
- **Cell not loaded:** its grid points are `open`. When it loads, use the normal τ of 1.2 s.
- **Cell removed:** remove its zones, positions and pending events. Do not remove a pack that also serves other cells.
- **Moving between floors:** use the new room's row and the 0.2 s constant.
- **Doorway:** walls, glass and shut doors use the room base. A hand-opened door closes itself, so X falls again without a room change. Only a real opening raises X. Point emitters keep the audio system's own path and obstruction, so the director does not lower them again.
- **Courtyard, porch or bus shelter:** no active room means X = 1. `environment-state` shelter removes rain intensity as it does today.
- **Underground or upper bridge:** an enclosed bridge has an active room and uses its level. An open bridge keeps outdoor beds. Road distance is horizontal, as today.
- **In a car or on a bus:** keep outdoor beds and let the mixer apply its car level. Vehicle engines are not beds.
- **Daylight saving:** use the clock snapshot's local minute. The repeated hour repeats the same values.
- **Missing weather or clock value:** if a service throws, keep the last context for 5 s, chosen to cover a restart, then use T from the last known hour, dry weather and 10 °C.
- **Population service stops:** return to the live crowd and table with the normal fade.
- **Pack fails:** if its condition, position or live-level function throws or returns a non-finite number, disable that entry until it is registered again, record its ID and use the next match.
- **Rights withdrawn or load failure:** remove the bed over the audio system's normal stop, use the next match and retry only through the asset pipeline.
- **Director fails or stops:** dispose of handles and release the `beds` lease. The present beds return. An `update` that throws makes the host stop this Thing, so register the disposal and the release with `ctx.onCleanup`. A `setup` that throws stops the whole host and every feature. Catch a failed bed, zone or lease there, record it in `audit()`, and leave the present beds playing.
- **Saved games:** save nothing. All state comes from the world and the clock.

## Interfaces

Code lives in `src/things/ambience-director/`, tools and checks in `tools/things/ambience-director/`. Milestones 1 to 5 need no new files in `public/assets/things/ambience-director/`.

The Thing has ID `ambience-director` and requires `audio-system`, `sound-asset-pipeline`, `game-clock`, `weather-system`, `environment-state`, `world-streaming`, `building-classification`, `campus-room-registry`, `campus-building-registry`, `door-handling` and `surface-weather-layer`. All eleven are installed, and `ctx.get` throws for any ID that is not listed. It must not list `ambient-population-density` until that module exists, because an unknown ID stops the host. The change that installs population adds the requirement and deletes the copied table. Leave out `uw-course-timetable` too, until a ready release is published.

```ts
type Fabric='campus'|'residential'|'commercial'|'plaza'|'park'|'industrial'|'open'
type Slot='air'|'road'|'water'|'people'|'weather'|'tone'|'detail'
type Place={weights:Partial<Record<Fabric,number>>,tags:string[],
  road?:{name?:string,class:'local'|'collector'|'arterial',distance:number,value:number},
  waterDistance?:number,railDistance?:number}
type Context=Readonly<{place:Place,
  room?:{type?:string,label?:string,level:number,ground:boolean,opening:number,doorDistance?:number},
  instant:number,minute:number,weekday:number,holiday:boolean,phase:string,season:string,month:number,
  celsius:number,wind:number,storm:boolean,precipitation:string,rate:number,wetness:number,snowDepth:number,
  density:number,audible:number}>
type When={fabric?:Fabric[],tags?:string[],rooms?:string[],hours?:[number,number][],weekdays?:number[],
  holiday?:boolean,phases?:string[],months?:number[],celsius?:[number,number],precipitation?:string[],
  people?:[number,number],test?:(c:Context)=>boolean}
type Bed={id:string,slot:Slot,when:When,priority?:number,assetId:string,revision:number,
  gain:number,live?:(c:Context)=>number}
type Emitter={id:string,when:When,rate?:number|((c:Context)=>number),set:string,revision:number,
  points:(c:Context)=>{id:string,x:number,y:number,z:number,ready:boolean}[],
  gain:number,r?:number,R?:number,max?:number}
interface AmbienceDirector{
  context():Context|undefined
  placeAt(x:number,z:number):Place
  zone(owner:string,z:{id:string,ring:[number,number][],fabric:Fabric,tags:string[],priority?:number}):()=>void
  register(owner:string,pack:{beds?:Bed[],emitters?:Emitter[]}):()=>void
  trigger(owner:string,emitterId:string,pointId:string):boolean
  subscribe(fn:(c:Context)=>void):()=>void
  audit():{chosen:object[],refused:{id:string,reason:string}[],events:object[]}
}
```

- In `Context`, `density` is D and `audible` is N. Distances are in metres, `wind` is in metres per second, `rate` is in mm/h and `road.value` is C × V.
- `hours` ranges include the start and exclude the end, and may cross midnight. `live` returns 0 to 1.
- `register` is all or nothing. It throws on a duplicate ID, unknown slot, empty set, gain outside 0 to 1 or rate outside 0.1 to 12.
- The returned function removes only that owner's entries and may be called twice.
- Bed recordings longer than one 4 s chunk are leased through the asynchronous `sound.assets.prepare(assetId,area,signal)` with the current area scope. `programme(lease,…)` then returns one `{instrument}` that can be used once, so prepare again before a restart. Short clips use `loader(assetId,revision)`, which refuses core and chunked files. The director releases each lease after its fade ends.
- Because rights are pending, a real pack bed stays silent until its item supplies a reviewed asset. This item's checks use generated buffers, or the synthetic reviewed asset in `tools/things/sound-asset-pipeline/fixture.mjs`.
- The director registers sources under owner `ambience-director`, on the `ambience` bus, with `kind` set to the bed ID. Leave `mix.role` unset on beds, so they keep the ambience default rank of 15 that park, creek, road and rain have today. Role `background` would drop them to rank 0. People beds set only `mix:{crowd:true}`, which gives rank 0 like the present canteen bed and lets speech duck them. Emitters use role `ordinary`, which is rank 10.
- The audio system pans only a source with a `point`, and it rejects `bed` together with `point`. The air, road, water and rain beds are therefore `{instrument}` sources that build their own filters and `StereoPannerNode`, as `Stage` does.
- Director sources must omit `family`. A held `beds` lease silences every source in that family, including the director's own.

### Change to `src/sound.ts`

Add one read-only method to `Stage` that returns the decoded `park`, `creek`, `road`, `hall` and rain buffers after `ready`. The asset pipeline's `loader` refuses core files, and a second fetch would duplicate 34,368,000 decoded bytes. The director then calls `replace('beds')`. Every audio restart builds a new `Stage`, so compare `sound.engine` with the last one seen and read the buffers again when it differs.

Also add the read-only `travelling` getter to `AudioService` in `src/things/audio-system/index.ts`, described under Travel. No other installed file needs a new method.

Taking that lease also silences the present rain. The director therefore plays the same rain buffer with the same values: 0.088 gain and 5,920 Hz outdoors, 0.023 and 883 Hz indoors, time constants 0.235 s and 0.095 s, and updates no closer than 0.146 s. The strength comes from the probe in the exported map `readers` of `src/things/environment-state/thing.ts`. Get it with `readers.get(ctx.city)` and call it with the name `listener`, as `Sound.listener` already does. `weather-audio` later replaces it by registering `weather` beds.

### Existing callers and their owners

| Existing code | What happens |
| --- | --- |
| `Acoustics`, `sound.field` and `Acoustics.sample` | Stay unchanged as the fallback and for tests. The director uses the same curve for its class fields. |
| `Stage.layers`, `started` and `Stage.mix` | Stay. The handles are silenced by the lease and resume if the director stops. |
| `Stage.weather` | Stays for the fallback. The director reads the same local rain value. |
| `Sound.tick` and `nextMix` | Stay. Their gains have no effect while the lease is held. |
| `floorType`, footsteps, doors, trains and cars | Unchanged. |
| `tests/sound.test.mjs` | Must pass unchanged. |
| `tests/play.mjs`, `tests/environment-state.test.mjs`, `tests/audio-system.test.mjs`, `tests/audio-mix-and-priorities.test.mjs`, `tests/sound-asset-pipeline.test.mjs`, `src/things/jump-and-landing/flight.test.mjs` | Must pass unchanged. `tests/play.mjs` also expects four started layers. |
| `engine.ready` readers in the tools of world-streaming, voice-pipeline, subtitles-and-captions (four files), exterior-door-family, offscreen-city-simulation, audio-mix-and-priorities and sound-asset-pipeline | Unchanged. `ready` keeps its meaning and does not wait for the director. |
| `src/things/audio-system/qa.ts` bench | Keeps measuring `sound.field.sample`. |
| `tools/things/audio-system/check.mjs`, `tools/things/audio-mix-and-priorities/milestone.mjs` (run by the `check.mjs` beside it) and `tools/things/sound-asset-pipeline/browser.mjs` | These take the `beds` lease and would now throw. Call `walk.ambienceQA.yieldBeds()` first and its returned function afterwards. |
| `tools/things/sound-asset-pipeline/live.mjs` and `check.mjs` | Keep their layer reads. Add the director's sources to expected totals. |
| Replays in `tools/world/findings/` for the audio, captions and voice specs and sector −1_1 edges | Historical evidence. They read `engine.layers` and take no `beds` lease, so they still run. Yield the lease when rerunning them only to hear or measure the old beds. |

### Fallbacks and hooks for dependants

If a service or zone is missing for a place, the general rows above apply. The 20 rows are the 19 items that depend directly on this one, and `ambience-freeway-corridors`, which arrives through `ambience-roads-and-highways`.

| Item | Hook |
| --- | --- |
| ambience-campus-outdoor | Air, people and detail beds for campus tags, fan and station bell emitters |
| ambience-campus-interiors | Tone and people beds by room type, with occupants in the context |
| ambience-residential-streets | Zone tags for each neighbourhood type, `trigger` from residents |
| ambience-uptown-and-commercial | Zones and hours that cross midnight, such as Thursday to Saturday until 02:00 |
| ambience-downtown-kitchener | Its own zones and tags, so no Uptown bed matches |
| ambience-retail-interiors | Shop type tags and `live` for floor size and crowd |
| ambience-hospitals | `live` from patient load |
| ambience-arenas-and-rinks | `live` from attendance and `trigger` from the score |
| ambience-parks-and-water | Park and water beds, positions of playgrounds and geese |
| ambience-roads-and-highways | Road beds with `live` from simulated traffic, wet and snow conditions |
| ambience-freeway-corridors | Zones and road beds supplied through ambience-roads-and-highways |
| night-soundscape | Hours 00:00 to 05:00 and `trigger` only from real causes |
| seasonal-wildlife-sounds | Month, hour, temperature and points at real animals. It also removes the bird share rule. |
| weather-audio | Weather beds and thunder through `trigger` |
| home-interior-sounds | Tone beds and points at appliances |
| crowd-walla | People beds by count and language, replacing the canteen recording |
| ambience-rail-yard-and-mainline | Points at trains and yard equipment |
| ambience-industrial-areas | Industrial fabric, shift hours and `live` |
| ambience-rural-edge | Zones with a `rural` tag over open fabric |
| ambience-grand-river-corridor | River zones, water beds and habitat tags |

## Coverage

The director covers every loaded point on the map and every room. The present map has 141 tiles, 2,391 buildings, 633 road pieces, 27 streams, 54 water areas, 127 rooms and 126 shops.

- **Place:** all seven fabrics, line sources and room rows above.
- **Time:** all 24 hours, seven weekdays, holidays, all term phases and all four seasons.
- **Weather:** all 13 weather states through their values rather than by state name.
- **People:** outdoor and indoor, with silence as a normal result.
- **Cities:** Waterloo and Kitchener use the same rules. No Kitchener tile ships yet, so check it with supplied map data. A new tile needs no director change.
- **Final map audit:** visit every cell through `world-streaming`, because building types exist only for loaded cells, and classify every grid point in it. Report fabric share for each tile, all named roads with their class, every room's row and every `open` point within 60 m of a building. That last list must be empty, except where every building within 60 m is a `shed`, `garage`, `shelter`, `utility`, `parking` or `transport` type or has no type.

Today's only recordings are park, creek, road and canteen. Distinct recordings for each place come from the dependants.

## Art direction

This item has nothing to see. It adds 0 meshes, 0 triangles, 0 draw calls, 0 textures and no text, icon or meter. Beds do not create captions.

## Milestones

```json
[
  {"title":"Place map and director-owned beds at the present levels","goal":"Classify fabric and road class for loaded cells, take over the park, creek, road, canteen and rain beds without a gap, and match the present gains under a neutral context."},
  {"title":"Hour, weekday, season and weather change the outdoor beds","goal":"Apply city hum, day, bird, wet-road, snow, water and doorway rules from one shared context, with correct pause, clock-jump and travel behaviour."},
  {"title":"People and rooms decide how talkative a place sounds","goal":"Drive people beds from real nearby people and time-of-day density, add room types and room tone, and prove the October quad against the July night."},
  {"title":"Pack contract with bed crossfades and one-shot emitters","goal":"Let later items register zones, beds and emitters with conditions, crossfade material at equal power, schedule seeded events at real positions and isolate failing packs."},
  {"title":"Every tile, room and dependant hook within budget","goal":"Audit fabric, road class and room rows across the whole map, prove Waterloo and Kitchener behaviour and all dependant hooks, and hold the cost limits during a long moving test."}
]
```

## Acceptance checks

Supply `node tools/things/ambience-director/check.mjs --through N --out DIR` for Ralph. Use Chrome with Metal at 960 × 540, ratio 1, muted device output and fresh storage. Milestone 1 delivers that tool and `walk.ambienceQA`, which do not exist today. Each later milestone adds the controls its own checks name.

Set date and seed through the capture harness case, not by replacing `Date.now` alone, because the game clock and weather keep their own time. Use `seed:12345`, `sky:'Clear'` and one of three `when` values: `2026-10-06T10:00:00-04:00`, `2026-07-14T02:00:00-04:00` or `2027-01-12T10:00:00-05:00`. The harness throws `Wrong conditions` if the page shows another date or minute. It also freezes `performance.now`, so a timing taken in it reads 0. Measure cost on a plain `?qa` page. It does not control the audio clock, so read gains from `levels()` and not from recorded output unless a check asks for output.

Wait for `body.ready`, a hidden loading screen and a running audio engine. Then call `walk.audioQA.fixture(true)`, which freezes the crowd, traffic and transit. `Crowd.selected` is stale while it is on, so checks supply people through `people(list)` except where they ask for the live crowd. `walk.audioQA.pose` updates with zero time, so call `advance` before reading a level.

Provide a loopback-only `walk.ambienceQA` with `pin(context)`, `advance(seconds)` in 1/60 s steps, `levels()`, `audit()`, `people(list)`, `force(draws)`, `buffer(assetId,data)`, `yieldBeds()` and `bench()`. `pin` replaces any named context fields, T, Y or b until cleared. For surfaces and temperature it can use the present `walk.environmentQA.replacePins(owner,{wetness,snowDepthM,celsius})`. A chosen `Clear` sky is 19 °C in every month, so cold needs a pin. `people` replaces the list that N counts and draws no bodies. `buffer` maps a test asset ID to a generated buffer, so a test bed needs no rights record. `levels()` reports unrounded targets and present gains. Compare gains within 0.0005 unless stated, chosen as half the update threshold. "Neutral" means T, Y, b, C, W and S are 1 and F is 1.

Fixed poses are east, up or south in metres with yaw and downward pitch in radians. Wide cameras use a 56° vertical field of view:

| Name | Normal player pose | Wide camera |
| --- | --- | --- |
| O, library entrance | (−13.771074, 49.693757), 0.46342, 0.146 | Eye (−10.193976, 9.763, 52.377853) toward (−13.771074, 7.763, 49.693757) |
| Q, Arts Quad | (46.24, 44.16), 0.644, 0.19 | Eye (46.24, 11.4864, 53.16), yaw 0, pitch 0.5 |
| P, library level 2 | (−22.71, 39.35), 1.54, 0.14 | Eye (−19.7, 9.2, 37.9) toward (−24.45, 8.15, 38.69) |
| U, sidewalk at University and Westmount | (12.9, 675.3), −0.395, 0.2 | Eye (12.9, 10.2165, 687.3), yaw 0, pitch 0.695 |
| L, 308 Lester | (461.62, −688.55), −0.32, 0.17 | Eye (461.62, 21.429, −676.55), yaw 0, pitch 0.695 |
| B, Silver Lake beach | (1075.7175, 397.1314), 3.7428, 0.18 | Eye 10 m above and 12 m south of the player, yaw 0, pitch 0.695 |

A wide camera must leave the player and ear in place. In every wide check, bed gains must equal the normal view and only direction may change. Save a frame and a `levels()` record for each view.

1. **Milestone 1, normal view.** At O and P with a neutral context and the present people rule, compare with the recorded baseline. O expects air 0.119, road 0, water 0 and people 0. P is on the building's entrance level, so it expects air 0.119 × 0.088 = 0.010472, road 0, water 0 and people 0.013. The present people rule includes the 0.58 factor for quiet rooms, but not for the library row.
2. **Milestone 1, wide view.** Repeat check 1 with the wide cameras. All gains must match check 1. The render must add 0 draw calls and 0 triangles against a run with the director disabled.
3. **Milestone 1, place and road class.** Expect campus weight 1 at O and Q, with the `quad` tag at Q. Expect arterial at U with V = 0.9643, since U is 6.0 m from the edge of University Avenue West. Expect local at L, where Lester Street's edge is 8.61 m away, V is 0.925 and C × V is 0.463. Unit widths of 7.4, 9.99, 10, 13.99 and 14 m give local, local, collector, collector and arterial. Supplied pieces of one name, 100 m at 9 m wide and 10 m at 16 m wide, must both be local. The King Street North piece in the map file is 7.8 m wide at (1567.7, 443.16). Expect `placeAt` to call it arterial without moving the player, because it is outside the playable edge. Supply a 7.8 m road named Weber Street, which the map lacks, and expect arterial.
4. **Milestone 1, boundary edge case.** In a synthetic cell put park at x = 0 and residential at x = 16. At x = 0, 4, 8, 12 and 16 the park weights are 1, 0.75, 0.5, 0.25 and 0. Move back and forth between 7.9 and 8.1 m for 10 s. No bed may stop or restart, and the weight range must be 0.0125.
5. **Milestone 1, takeover.** At Q choose the `Rain` sky, whose strength is 0.86, and record the output from sound start through takeover. O is under a roof and has no rain. At no time may both old and new beds be silent. The old and new rain must not both sound for over 20 ms. Stop the director and confirm the four present beds and rain return. Switch sound off and on and confirm that no handle is added. Then call `walk.audioQA.reset()`, start sound again and confirm one set of director beds.
6. **Milestone 1, existing tests.** Run every test and tool in the callers table. `tests/sound.test.mjs` must pass without edits.
7. **Milestone 2, hour and season at O.** Pin 6 October 2026 10:00, dry, sunrise 444 and sunset 1130, which are rounded inputs. The page reports 445.5 and 1134.2. Expect b = 0.1275, cutoff 1,299 Hz within 1 Hz and air 0.0619. Pin 14 July 2026 02:00. Expect b = 0, cutoff 900 Hz and air 0.0187. Pin road and water out of range in both. Then clear the time pins, load each date through the harness `when`, and compare b with the value worked out from the sunrise and sunset the page reports. Repeat both with the wide camera.
8. **Milestone 2, road at U.** C × V is 0.9643 there, from check 3. On a Tuesday the dry road gain is 0.1678 at 10:00 and 0.0587 at 02:00, a drop of 9.1 dB. Pin wetness for the next part, because newly pinned rain leaves the surface dry. At wetness 0, 0.25 and 0.5 at 10:00 expect 0.1678, 0.2013 and 0.2349. Turn the player by π and confirm the road pan changes sign.
9. **Milestone 2, winter edge case.** Pin 12 January 2027 10:00, a Tuesday, with sunrise 470, sunset 1025, snow depth 0.05 m, precipitation below 2 mm/h, wind below 10 m/s and no road. The hour factor is 0.9583, b = 0.0958 and air is 0.119 × (0.45 + 0.0527) × 0.7 = 0.0419. Change depth to 0 and 0.025 m and expect S of 1 and 0.85. Repeat with the January `when`, using the reported sunrise and sunset and a pinned depth. At B pin −6 °C and expect water to fall from 0.1820 to 0.0910.
10. **Milestone 2, doorway edge case.** In a unit room with ground base 0.088, use a door with opening 1 at 0, 2 and 4 m. Expect X of 0.5, 0.294 and 0.088. A shut door gives 0.088 at each distance, and so does a visible `bank` whose panel still reads 1. Then stand 1.2 m outside Lazeez Shawarma at (266.93, −256.61), yaw 0.5, open the door with E and confirm that the opening in the context follows the panel from 0 to 1 and back.
11. **Milestone 2, interruptions.** During a level change, pause for 10 s and confirm that no gain or schedule advances. Skip from 10:00 to 02:00 and confirm targets change on the next update with elapsed time and the fade ends within 0.3 s. Call `sound.travel(true)` and confirm that `travelling` reads true. Then call `sound.travel(false)` without moving and confirm the old place returns.
12. **Milestone 3, the quad at Q.** Use `people(list)` for six walking or talking residents within 25 m, road and water out of range and the weather of check 7. Check every row of the worked quad table. At 10:00 on 6 October expect people 0.0600. At 02:00 on 14 July expect people 0 even though six residents are present. Combined power must differ by 13.3 dB within 0.2 dB.
13. **Milestone 3, wide view.** Clear `people(list)`, call `walk.audioQA.fixture(false)` and let the live crowd refresh at Q for both main dates. Four fixed talkers stand within 25 m, near (45.34, 42.96), (46.57, 42.16), (26.35, 57.98) and (26.09, 56.65), and walkers may add more. Today 13 or 14 people count there on both dates, so G is 1. Read N from `audit()`, work out the expected people gain from it and compare. Freeze again and take the wide view. Every counted resident in the frame must be drawn, and neither moving the camera nor turning the player may change N. At 02:00 the people gain is 0 at any N.
14. **Milestone 3, people edge cases.** At D = 9, N of 0, 1, 2, 5, 6 and 20 gives P of 0, 0, 0.577, 0.913, 1 and 1. With N = 6, D of 0, 9, 16 and 100 gives 0, 1, 1.333 and 1.333. Twenty residents in `study` give N = 0.
15. **Milestone 3, rooms.** Pin Tuesday 6 October at 12:00 and supply six walkers through `people(list)`, because patrons in `study` do not count. Expect 0.177 in a dining room, 0.084 in a ground classroom and 0.059 upstairs, all as pinned synthetic rooms, and 0.013 at P. At 02:00 all are 0 while tone stays 0.010. The installed registry is `unavailable`, so confirm that P uses the building reference rule. In a unit test inject a registry with status `ready`, hold its `open` response, confirm the fallback, then release it and confirm one change without a restart.
16. **Milestone 4, normal and wide crossfade.** At Q register two unlike test beds in one slot, both from generated buffers, and switch at time 0. New and old gains at 0, 0.75, 1.5, 2.25 and 3 s are (0,1), (0.383,0.924), (0.707,0.707), (0.924,0.383) and (1,0), within 0.03 for frame timing. Step it with `advance`, because one slow frame of the live page moved a gain by 0.059. Reverse at 1.5 s and confirm there is no step over 0.03. Repeat with the wide camera.
17. **Milestone 4, one-shots.** With rate 4 per minute, force u of 0, 0.5 and 0.999 and expect intervals of 3.75, 10.40 and 60 s. With a four-take set of generated buffers, the first four events use four different takes. Refuse one event after its take is chosen, and confirm that the next event still gets a take. Skip from 10:00 to 02:00 with an event due and confirm that it does not start. With no position, a point that is not ready, or an event 0.51 s late, nothing starts and `audit()` names the reason. At L place a test point 10 m to the player's left and expect the cue's `right` to be −10.
18. **Milestone 4, failure edge case.** Register one pack whose `live` returns NaN and one whose `points` throws. Each is disabled once and the next match plays. Release an owner during its fade and unload its cell. Withdraw rights in a unit run against the synthetic reviewed asset, since no real recording outside the core bank is approved. No handle, lease or event may remain after 4 s.
19. **Milestone 5, map audit.** Classify all grid points in all tiles and list the results named in Coverage. Review U, L and B in normal and wide views at 10:00 and 02:00. U is arterial, L is residential with a local road, and B has a water value above 0, since it is on the beach about 1.5 m from the Silver Lake outline. B's wide eye is above the water, so move only the camera there and never the player. Every room must have a row.
20. **Milestone 5, Kitchener and hooks.** The game has no way to load a synthetic tile, so build a detached unit world from supplied map data. Give it a downtown Kitchener zone, an Uptown zone, different beds and narrow roads named King Street and Weber Street. Neither zone may choose the other's bed, and both roads must be arterial. In the running game, register one small fixture with a generated buffer for each of the 20 hook rows and confirm that its named condition can select it and then release it.
21. **Milestone 5, performance.** On a plain page, at O and P run 10,000 evaluations six times without moving, discard the first and take the median. It must be at most 0.5 ms per evaluation. Repeat with 200 evaluations that each move 0.5 m and expect at most 1 ms. The present field bench must stay below 10 ms. Then freeze the crowd and traffic, choose rain, hold W and Shift from (170.55, 123.83) and steer along the first closed `Ring Road` drive for 120 s. Today that run covers 695 m and six 256 m cells without a stop. Median fade cost is at most 0.2 ms, classification stays at eight points per frame, director voices stay at or below 22, and decoded sound grows by no more than 960,000 bytes beyond the base run.
22. **Milestone 5, listening.** On Ralph with sound on, a reviewer hears 20 s each of Q in October and July, U, L, B, a dining room and P in random order without the picture. They write the place and whether it is day or night. Any wrong pair is recorded with its levels and sent back for tuning. Listen specifically for canteen echo outdoors, bird song in the July clip and an audible loop seam.

## Out of scope

- Recording or licensing new ambience.
- Spoken lines, overheard conversations and languages.
- Ducking, bus levels, reverberation, obstruction and voice allocation.
- Vehicle, train, footstep, door and appliance sounds that already have a real source.
- Changing how many people exist or where they go.
- Music, radio, captions, settings and any on-screen display.
