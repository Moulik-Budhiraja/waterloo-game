# Lit windows that follow who is inside

## Summary

Every window on the map is lit or dark because of who is in the room behind it. Kitchens light around dinner, bedrooms for the last half hour of the evening, and televisions flicker in dark living rooms. Office floors light in turn as cleaners work down the building, and campus libraries stay lit later during exams. One shared table, called the window book, holds the state of each pane. The glass, its light on the ground, the near building, the skyline and the flight view all read it, so they never disagree. Real residents, timetables and loaded rooms decide a window whenever they exist, and a seeded household labelled as inferred decides the rest.

## References

All pages were read on 24 December 2026. No footage was played or timed. Values marked "chosen, compare with footage" are tested in check 12.

- [University of Waterloo library hours](https://libcal.uwaterloo.ca/hours), live page for December 2026 to May 2027. It gives daily opening hours for Dana Porter and Davis. Take the dated table under "Campus".
- [Undergraduate important dates](https://uwaterloo.ca/important-dates/undergraduate), 2026–27 calendar. Fall finals run 10 to 23 December 2026, the holiday closure 24 to 31 December, and winter classes begin 11 January 2027. Search results give winter finals as 15 to 29 April and spring finals as 9 to 20 August 2027.
- [UW Custodial Services](https://uwaterloo.ca/plant-operations/services/campus-services/custodial-services), undated live page. "Custodial Services operates primarily Monday to Friday, from 6:00 p.m. to 6:00 a.m." Take the campus cleaning window.
- [Student Life Centre](https://uwaterloo.ca/student-life-centre/), undated live page, says the building is open 24/7 all year. [Engineering study spaces](https://uwaterloo.ca/engineering/studyspaces), undated live page, lists 24-hour rooms in CPH, DWE, E2, PSE and RCH.
- [Sleep timing in 182 university students](https://academic.oup.com/sleep/article/48/Supplement_1/A9/8135435), 19 May 2025. Weekday bedtime is 0:22 ± 1:51 and wake time is 6:55 ± 0:57.- [Statistics Canada time use table 45-10-0104](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=4510010401), 2022 survey. A search summary gives 1.7 hours a day of television or video from age 15.
- [Dynamics of the urban lightscape](https://nyuscholars.nyu.edu/en/publications/dynamics-of-the-urban-lightscape), Dobler and others, 2015. Over 22 nights the total repeats while single windows move by about an hour. Take a steady crowd curve with fresh draws each night.
- [2020 US Lighting Market Characterization summary](https://lightingbyjeffrey.com/2024/07/15/2020-us-lighting-market-characterization/), 15 July 2024. Lamps run longest in kitchens (2.5 h a day), then living rooms, bathrooms and bedrooms. Take that order.
- [ISSA 612 cleaning rates explained](https://os.xiri.ai/blog/issa-612-cleaning-rates-explained), undated. One cleaner covers about 4,200 square feet of general office an hour, which is 390 m², and evening shifts run about 18:00 to 23:00.
- [Pacing in US sitcoms](https://anthology.ach.org/volumes/vol0003/sitcom-form-function-pacing-production-in-of-u-s/10.63744@yHo626es4FhQ.pdf), 2025. Median shots last 2.0 to 2.9 s, and dramas run longer. The 4.0 s mean here is chosen from that.
- [WCAG 2.2, three flashes](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold), W3C. Content must not flash more than three times in one second.
- [GTA V graphics study, part 2](https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study-part-2/), 2 November 2015, and a [GTA V timecycle tool note](https://github.com/Hancapo/HikariHopper/pull/296), which gives default night emissive hours of 20 to 7. Keep distant windows in the building's own material, without the shared hour.
- [The Sims lights](https://sims.fandom.com/wiki/Lights), community wiki. Automatic lights go on when a Sim enters and off when everyone in the room sleeps.

## Player experience

The player walks down a residential street at 19:00 in November. Most houses have a warm front room and a brighter kitchen at the back. One is dark because the household is away. Another shows only a bluish light that jumps as a television picture cuts. By 23:00 the ground floors are going dark, and upstairs windows show a dim amber lamp for about half an hour. Each change is a switch, not a fade, and the light on the lawn goes with it.

At 02:00 the family houses are almost black. Rented houses near campus still have one or two lit bedrooms, and student towers show about one lit window in six beside a thin column of white stairwell lights. At 20:00 the Marsland Centre has three bright floors with dark floors between them. In December the Davis library is still lit at 01:00, after Dana Porter has closed.

In a bad version half of all windows glow in the same orange, neighbours switch together, a tower twinkles as the camera moves, a window is lit from far away and dark up close, or a television strobes. The player presses nothing.

## Behaviour and numbers

### The window book

A pane is one window cell as `sockets()` in `src/things/night-light-rendering/surfaces.ts` counts them today. Use that function's cell formula and opening sizes unchanged, and move the formula into one exported function. Its shader copy is what `windowState` uses. Do not reuse the cells already in `graphics.ts`: for kinds 3, 12, 29–31, 47, 158 and 160 those differ from the light system's. Include every `panel()` kind it treats as a window and the transparent `glazing` shop panes, which count as one pane each. Kinds 23, 167, 169 and 178 are signs and are excluded.

Each pane holds a 24-bit state:

| Bits | Name | Meaning |
|---|---|---|
| 0–7 | level | Lamp level in hundredths, 0 to 200. Level 100 means 80 cd, the light system's default window. |
| 8–11 | tint | Index into the 16 tints below. |
| 12–19 | show | 0 for no television, 1 to 255 for the seed of the programme on screen. |
| 20–21 | blind | 0 keeps the present seeded blind, 1 is open, 2 is half down, 3 is closed. |
| 22 | explicit | 1 when a loaded room or another owner decided the state. |
| 23 | spare | Always 0. |

The largest state is 2^23 − 1 = 8,388,607, below 2^24 = 16,777,216, so a 32-bit float holds every state exactly.

The tints use the light system's own temperature anchors and its linear interpolation. Index 0 is 1,800 K, 1 is 2,200 K, 2 is 2,700 K, 3 is 3,000 K, 4 is 3,500 K, 5 is 4,000 K, 6 is 5,000 K and 7 is 6,500 K. Indices 8 to 14 are chosen LED strip colours in linear RGB: amber (1, 0.35, 0.02), red (1, 0.03, 0.02), pink (1, 0.12, 0.45), purple (0.45, 0.08, 1), blue (0.05, 0.15, 1), cyan (0.05, 0.8, 1) and green (0.08, 1, 0.12). Index 15 is television light, (0.55, 0.75, 1). A colour from another owner uses the entry with the smallest sum of squared differences.

### Which room a pane belongs to

State belongs to a room, never to a drawn quad or a pane key. Near, middle and skyline forms can have different quads, cells and keys for one wall.

1. Take the middle of the pane in world metres, rounded to 0.1 m.
2. The building is the block ID. The storey is `floor((y − base) / (H / levels))`, limited to 0 and `levels − 1`, where H is `h` less the roof rise `city.form.rise`. With the full `h`, a script put the top windows of 134 houses one storey too low. In the 11 blocks with `city.podium`, count its levels up to its height, then divide each entry of `city.parts` by its own `from`, `h` and `levels`. A `city.wing` uses its own height and levels.
3. The wall is the edge of the block's outline in `campus.json` that is nearest to the pane and whose outward normal is within 45° of the pane's. If none is within 45°, use the nearest edge.
4. The distance `s` runs in metres from the start of that edge to the pane.
5. The room comes from the storey, the edge, `s` and the building rule below.

When `interior-layout-generator` has a current layout, `windowRoom(opening)` replaces step 5. A pane whose opening it does not know keeps step 5.

A wall shorter than one room width is one room. A pane whose middle is within 0.2 m of a line between rooms belongs to the room nearer the front, or to the one with the smaller `s`.

### Who decides

The first source here with an answer decides the pane.

1. An explicit light record (`inferred` not true, `face` `window`) in the light system. Find its room from its position, because its key fits only one form of the building. A record with `enabled:false` makes the lamp dark. No owner sends one today.
2. `StudentTowers.lights(block, instant)` for the 15 adopted student blocks, for which windows are lit. This item adds the lamp colour, blinds and television. A `calendar-only` block returns an empty list, which counts as no answer. The towers have no code yet.
3. The planner and occupancy, for a unit with named people who have a home on the map. Neither has code yet, so this source answers nothing today. `population.json` has 1,000 households, and only h0001 at 318 Lester and h0002 at 308 Lester are on the map.
4. A claim made through this item's `claim()` function, for shops, campus buildings and other owners.
5. The building rules below, with a seeded occupant labelled `inferred: true`.

When a source stops answering, the next one takes over at the next update.

For named people, a room is lit when somebody awake is in it and it is dark enough for the household. Map planner activities to rooms as follows: cooking, dishes and eating light the kitchen; leisure, television and hosting light the living room; study, work at home and gaming light that person's bedroom, or the home office if there is one; washing lights the bathroom; dressing and the last 30 minutes before sleep light the bedroom. Sleep lights nothing. If the planner has no room for an activity, use the living room.

### Draws and nights

Every random choice is `draw(name, key, night)`. It hashes the UTF-8 text `name|key|night` with 32-bit FNV-1a, mixes it once with the mulberry32 finaliser and divides by 2^32, so it is at least 0 and below 1. The night is the local date, and hours before 12:00 belong to the previous date. Midnight therefore never redraws a household. Lasting traits, such as household type, lamp colour and dusk threshold, use the text `always` in place of the date. A reload, a clock jump and a second visit give the same windows.

### When it is dark enough

The light system's twilight value is 0 at a solar elevation of 5° or more, 0.5 at −2.5° and 1 at −10° or less. A home switches its lamps on when twilight passes `0.25 + 0.5 × draw('dusk', unit, 'always')`, so homes switch on between 0.25 and 0.75 and never together. The same threshold applies in the morning. The game reports no outdoor lux. For cloud, compute the same curve, `1 − smoothstep(−10, 5, elevation)`, from `altitudeDeg` and `cloud` of `time-of-day-lighting`, with the elevation lowered by 6° × cloud². The 6° is chosen.

Office, campus and stairwell lights ignore this threshold, because those lamps also run in daylight. The light system multiplies all window light by its real twilight value, so nothing glows by day and a lamp lit early under cloud stays faint.

### Inferred households

A household is chosen per unit. Values below are chosen unless a source is named.

| Trait | Value |
|---|---|
| Student rental, houses within 1,500 m of Dana Porter | 30% of houses |
| Student rental, houses farther away | 5% of houses |
| Away for the whole night | 6%, and 15% from 24 December to 2 January |
| Someone at home during the day | 30% |
| Everyone else arrives | evenly spread from 17:00 to 18:00 |
| Evening out | 12% of nights, back evenly from 21:30 to 22:30, no dinner at home |
| Dinner start | evenly spread from 18:00 to 19:00, as the planner's meal rule gives |
| Kitchen lit | from 35 min before dinner to 55 min after it starts |
| Television on | 592 of 1,000 nights, the planner's leisure rate, from 120 to 30 min before bed |
| Lamp off while the television is on | 45% of those nights |
| Main bedroom lit | the last 30 min before bed, with a bedside lamp |
| Bathroom lit | 12 min, from 42 to 30 min before bed |
| Children in the household | 35%, bedroom lit for 60 min starting evenly from 19:30 to 20:00, not on an evening out |
| Night owl | 4%, bedtime is 04:00 in place of the adult curve |
| Lamp left on all night | 3%, living room, level 18, from dusk even before anyone is home |
| Morning | bathroom 15 min and then kitchen 30 min, from a wake time evenly spread from 06:30 to 07:30, only while the dusk threshold still applies |

The living room is lit from arrival until 30 min before bed. It is dark while the television is on in a "lamp off" household, apart from the television.

Bedtimes come from straight lines between points. The share of adults in bed is 0 at 21:00, 18% at 22:00, 50% at 23:00, 80% at 00:00, 94% at 01:00 and 100% at 02:00. Student bedtime is centred on the 0:22 of the 2025 survey, with a long tail: 0 at 22:30, 10% at 23:00, 32% at 00:00, 58% at 01:00, 80% at 02:00, 91% at 03:00, 95% at 04:00 and 100% at 05:00.

A student who is awake is not always in the bedroom. Divide the night into 60-minute blocks that start at a seeded minute for each bedroom. In each block the bedroom is lit when a fresh draw is below `w`. Interpolate `w` in a straight line between 0.40 at 18:00, 0.55 at 20:00, 0.65 at 22:00, 0.74 at 00:00, 0.90 at 02:00 and 1.00 at 04:00. Read `w` at the middle of the block. From 05:00 to 07:00 a separate early riser draw lights 10% of student bedrooms while the dusk threshold applies.

This agrees with the student tower spec: 0.68 × 0.74 = 0.503 against its 0.50 at midnight, 0.20 × 0.90 = 0.180 against 0.18 at 02:00, and 0.05 × 1.00 = 0.050 against 0.05 at 04:00. Multiply by the share of students present: 0.96 in fall, 0.25 in the winter break, 0.84 in winter, 0.55 on reading days, 0.37 in summer and 0.10 in late August, on the tower spec's dates.

A simulation of 200,000 adult households in full darkness gave this, and a second script agreed. It is arithmetic, not a run of the game.

| Share of households | 18:00 | 19:00 | 20:00 | 21:00 | 22:00 | 23:00 | 00:00 | 01:00 | 02:00 |
|---|---|---|---|---|---|---|---|---|---|
| Kitchen | .483 | .756 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Living room lamp | .830 | .830 | .794 | .677 | .507 | .305 | .149 | .084 | .055 |
| Television only | 0 | 0 | .036 | .084 | .100 | .068 | .031 | .007 | .010 |
| Main bedroom | 0 | 0 | 0 | .071 | .136 | .136 | .064 | .027 | 0 |
| Child's bedroom | 0 | 0 | .288 | 0 | 0 | 0 | 0 | 0 | 0 |
| Any room | .830 | .830 | .830 | .830 | .739 | .505 | .242 | .118 | .065 |
| Panes in a three-room flat | .277 | .277 | .373 | .277 | .248 | .170 | .081 | .040 | .022 |

The last row treats the kitchen and living room as one room with one window, so an apartment tower never shows more than about 37% of its flat windows lit.

### Rooms in each kind of building

**Houses.** The front is the outline edge nearest the block's `city.front` point. On the ground floor, panes in the half nearer the front are the living room and the rest are the kitchen. Upstairs, the front half is the main bedroom and the back half is the child's or second bedroom. On a side wall upstairs, the middle third is the bathroom. A third storey is a spare bedroom, lit in 15% of households from 21:00 until bed. In a one-storey house the front half is the living room, and the back half splits at its middle into the kitchen and the main bedroom. In a student rental, every room except the ground-floor back room is one student's bedroom. The shared kitchen at the back is lit for 25 min in each hour from 17:00 to 01:00 with probability 0.5, at a seeded minute.

A terrace is split into its separate houses first, using the units of `building-occupancy-registry` once it exists. Until then, divide the longest front edge into equal houses as near 6.0 m wide as possible.

**Apartments.** Divide each edge into flats of three equal rooms, each as near 3.4 m wide as possible. The rooms in order are the living room with kitchen, the main bedroom and the second bedroom. In a student tower with no `StudentTowers` answer, every such room is one student's bedroom. That rule also covers Icon (553423731), 222 Albert (438272087) and 228 Albert (438272086), which the tower spec does not adopt.

**Stairs and corridors.** Each residential building of four or more storeys has one stairwell, 2.6 m wide, at the end of its shortest edge that is at least 5 m long. It is lit all night at level 50 and 4,000 K. If no edge is 5 m long, there is no visible stairwell.

**Ground-floor shops.** The pane is lit at level 100 and 4,000 K during the shop's hours from the game's shop data, and for 30 min after closing. Without hours use 09:00 to 21:00. After that, 35% of shops keep a security light at level 12, and the rest are dark.
**Garages, parking levels and links.** Parking levels, kind 98, keep their present constant glow at level 15. Garages of houses are lit for 10 min on 4% of evenings, starting evenly from 18:00 to 21:00. Covered links between campus buildings stay lit at level 60.

### Lamps

| Room | Level | Tint |
|---|---|---|
| Kitchen | 75 | 3,000 K in 60%, 4,000 K in 40% |
| Living room | 48 | 2,700 K in 60%, 3,000 K in 40% |
| Main bedroom, bedside lamp | 18 | 2,700 K |
| Child's bedroom | 45 | 3,000 K |
| Bathroom | 30 | 4,000 K |
| Student bedroom, ceiling lamp | 45 | 3,000 K in 7 of 10, 5,000 K in the rest |
| Student bedroom, desk lamp, half of the blocks after 23:00 | 28 | 4,000 K |
| Student bedroom, LED strip, 8% of students after 21:00 | 22 | one of indices 8 to 14 |
| Office, classroom and library | 100 | 4,000 K |

The living room level follows from the home lighting spec, whose example window gives 38.3 cd, and 38.3 ÷ 80 = 0.48. The other levels are chosen around it. Each household multiplies its levels by a fixed factor from 0.8 to 1.2, so homes reach at most 75 × 1.2 = 90.

The emission on the glass is `twilight × 0.72 × level ÷ 100`, in place of today's `twilight × occupied` or the record's dimmer. Today's brightest city pane is 0.223 + 0.5 = 0.723, so level 100 looks like the brightest window that ships now. Only an explicit owner or a claim goes above it.

The light system rejects a dimmer above 1. A ground record therefore has a dimmer of `level ÷ 100` and 80 cd up to level 100, and above it a dimmer of 1 and `80 × level ÷ 100` cd.

**Blinds.** In homes, blinds follow a draw for each room and night once it is dark: bedrooms are closed in 55%, half down in 25% and open in 20%, and living rooms are 30%, 25% and 45%. Kitchens, offices and campus rooms keep the present seeded blind. These shares are chosen. A closed blind multiplies the emission and the ground light by 0.35, and half down by 0.68. For blind values 1 to 3 this factor replaces the seeded blind and curtain dimming in the emission (`shades` in `city-windows.ts`, `blind` in `graphics.ts`), and the drawn blind shape stays seeded. Once `soft-furnishings` exists and has the window, its `transmission(key, elevation)` replaces these factors.

### Television

The flicker is computed in the shader from time and the programme seed. It never writes to the book or to the light system.

- Time runs in slots of 4.0 s. The picture cuts at `4k + 2.6 × hash(seed, k)` seconds in slot `k`. Two cuts are at least 4 − 2.6 = 1.4 s and at most 4 + 2.6 = 6.6 s apart, with a mean of 4.0 s.
- Each shot has a brightness from 0.30 to 1.00, evenly spread, with a mean of 0.65. In 30% of shots the tint is (1, 0.78, 0.55), and otherwise it is index 15.
- Within a shot the brightness drifts by up to ±6% on a sine wave with a period of 1.7 s. These shot values are chosen, compare with footage.
- The television adds level 25 × brightness, a mean of 16. A 0.816 m² screen at 50 cd/m² gives π × 40.8 = 128 lm, and 128 ÷ 800 lm for a lamp is 0.16.
- The time given to the shader wraps at 4,096 s, exactly 1,024 slots, and `k` is taken modulo 1,024.
- One household in five watches the same live programme, seed 1, so those windows cut together. The rest draw a seed from 2 to 255.
- With reduced motion requested, brightness holds at 0.65 with no cuts and no drift.

At least 1.4 s between cuts is under one change a second, well within the three flashes of WCAG 2.3.1.

The ground light under a television window uses the steady mean, level 16. That is 0.16 × 80 = 12.8 cd, or 12.8 ÷ 9 = 1.4 lux at 3 m.

Once `home-electronics` exists and has the room loaded, `glow(room)` supplies the level and colour, and that pane's shader flicker is off.

### Offices

Office zones come from the floor area: each storey has `ceil(area ÷ 1,500 m²)` equal zones in a row along the building's longest edge direction. A pane belongs to the zone that its middle projects into.

- On weekdays that are not holidays, zones are lit from 07:30 to 18:00, with each zone starting and ending at a seeded minute up to 45 min inside that span.
- In 8% of zones somebody works late, until a time evenly spread from 18:00 to 21:00.
- A zone goes dark 20 min after the last person leaves, as the office interior spec states.
- Cleaners work Monday to Friday from 18:00. One team is three people and covers 3 × 390 = 1,170 m² an hour. The number of teams is `max(1, ceil(total floor area ÷ (1,170 × 5 h)))`, because a private evening shift is five hours.
- List the zones from the top storey down and split the list into contiguous runs, one for each team, with the longer runs first. All teams start at 18:00. The zone being cleaned is lit at level 100, and it goes dark 20 min after the team leaves.

The Marsland Centre has 13 storeys of 1,291 m². It has one zone per storey and `ceil(16,783 ÷ 5,850)` = 3 teams with 5, 4 and 4 storeys. Each storey takes 1,291 ÷ 1,170 × 60 = 66.2 min, so the top team finishes after 331 min, at 23:31. A script gave the 26 office-style blocks one to five teams, and Marsland's 331 min is the longest shift.

Once `campus-operations-staff` or `office-interiors-generator` exists and supplies a real worker's room, that room replaces the team schedule for its building.

### Campus

Campus rooms follow the timetable and dated opening hours. A pane belongs to a room through `campus-room-registry` when its asynchronous `open()` succeeds. Its `release.json` holds no release today, and the timetable's `release.ts` has `ready:false`. Until they give data, storeys are split into zones of at most 1,500 m², as for offices, and labelled inferred.

- A room with an entry in the timetable's `bookings(id, from, until)` is lit from 10 min before it to 10 min after it.
- Library floors are lit from opening to closing, then for 30 min while staff clear the building. All ten storeys of Dana Porter are library. For Davis, treat the lowest storey as library and label it inferred, because no source read here gives the library's outline.
- Zones that are not library or booked are study and office space. On a day in term each is lit until its closing draw, with these shares still lit: 70% at 18:00, 45% at 21:00, 35% at 23:00, 25% at 01:00, 12% at 03:00 and 8% at 05:00. In exam periods use 80%, 70%, 65%, 60%, 35% and 15%. Outside term use one third of the term shares. These shares are chosen.
- The Student Life Centre is lit all night. CPH, DWE, E2, PSE and RCH each keep one zone on the lowest storey lit all night for the listed 24-hour rooms.
- From 24 December to 3 January everything on campus is dark except stairwells, links, the Student Life Centre and one zone in ten at level 12.
- Custodians use the office team rule from 18:00 on Monday to Friday nights, with 10.5 h in place of 5 h. The longest overrun is one zone, 1,500 ÷ 1,170 × 60 = 77 min, so a shift ends by 05:47, before the published 06:00. Davis has 26,511 m² and gets 3 teams. Its 18 zones take 75.5 min each, so six zones end after 453 min, at 01:33.

Term, exam and closure days come from the game clock: `phase` (`exams`, `classes`, `reading`, `preparation`, `between`), `holidays` and `closed` on `GameClock.at(instant)`. The timetable's `examDays` is private to its `calendar.ts`. Store this library table in `public/assets/things/window-light-at-night/campus-hours.json`, each row with its source and the date it was read:

| Dates | Dana Porter | Davis |
|---|---|---|
| 13–19 December 2026 | 11:00–24:00 | 09:00–03:00 |
| 20 December | 11:00–24:00 | 11:00–03:00 |
| 21 December | 08:00–24:00 | 08:00–03:00 |
| 22 December | 08:00–21:00 | 08:00–24:00 |
| 23 December | 08:00–17:00 | 08:00–17:00 |
| 24 December – 3 January, 15 February and 26 March 2027 | closed | closed |
| 4–8 January, 30 April and 3–7 May | 08:00–17:00 | 08:00–17:00 |
| From 11 January, Monday to Friday | 08:00–21:00 | 08:00–24:00 |
| From 11 January, weekends | 11:00–21:00 | 11:00–24:00 |
| 12–28 April | regular opening, to 24:00 | regular opening, to 03:00 |

The first row comes from a search summary, not from the page itself. A date outside the table uses the regular row in term, the April row in an exam period and 08:00–17:00 on weekdays otherwise, all labelled inferred.

### Drawing

**Attribute.** After `Batch.geometry()` makes a wall mesh, read its sparse socket list from `anchors.ts` and write one float attribute, `windowBook`, on the four vertices of each window quad. It is the index of the quad's entry in the book plus one. Meshes without the attribute read 0, which means "no book", and they keep today's seeded look. Bind live models through the `buildings` map in `anchors.ts`. The skyline is one mesh with no entry there. Its `parts` in `src/city-skyline.ts` are private, and `from` and `end` are offsets into the index, so export them and read the vertices through the index. It holds only city blocks at least 12 m high and the CSB: 318 Lester, at 8.75 m, has no skyline form.

**Table.** The built material already uses all 16 fragment samplers, so do not add a texture. Append a window region to the light system's `nightData` texture, after the moving page, with its own row offset uniform. An entry takes two texels: `[first pane, u0, v0, columns]` and `[rows, mean emission, 0, 0]`. A pane's index is `first + (cellY − v0) × columns + (cellX − u0)`. Four pane states share one texel. A region is 512 rows of 256 texels: 256 rows hold 32,768 entries and 256 rows hold 262,144 panes. At 16 bytes a texel that is 2 MiB. Reserve two regions from the start, one shown and one spare: 1,024 rows, 4 MiB. The texture cannot grow without being replaced, so lower both 16,384-row caps in `renderer.ts` (`publish` and `stageBatch`) to 15,360.

`campus.json` has 17,165 wall edges longer than 1.65 m, and one pane every 3 m on every storey gives about 166,987 panes. That fits in 262,144, but narrow office cells raise it, and a building can hold entries for two forms at once. Neither entries nor real panes have been counted. The milestone 1 builder must count both, with the skyline, before fixing the split of rows. If the region fills, the walls farthest from the player keep the seeded look, and `stats().overflow` counts them. The final milestone requires 0.

**Upload.** Send only changed rows, with `copyTextureToTexture`, as the moving page does. Keep a CPU copy. Today every change of the static lights makes a new array and texture in `publish`. Each time, and after a lost context, both regions must be filled from the CPU copy before the next draw. Measure that extra upload in milestone 1.

**Shader.** Add `windowState(cell, seeded)` next to `nightWindow` in `field.ts`. It returns the lamp emission and tint, or the seeded pair when the book index is 0. It multiplies by `nightGate` and gives one answer inside and outside the 256 m `nightArea`, where `nightWindow` changes method today. Shop glass keeps its present fade: no glow nearer than 16 m, full glow from 42 m. The callers in `city-windows.ts`, the window kinds in `graphics.ts` and the shop glass in `buildings.ts` use it for emission only.

**Small panes.** When a pixel covers more than one cell, average the states of up to 4 × 2 cells, weighted by how much of the pixel each covers. When it covers more than 4 cells across or 2 up, blend to the entry's mean emission over the next doubling of size. One pixel then needs at most 2 entry reads and 8 state reads.

**Ground light.** `surfaces.ts` asks the book for each pane's dimmer and tint in place of the seed. The records stay `inferred: true`, so an explicit record with the same key still wins without a duplicate-key error. Today `pane()` returns early when the dimmer is 0, so a dark pane could not switch on later. Keep dark panes as `enabled:true` with a dimmer of 0, so their barriers are linked, when their middle is within 10 m of the ground or of the player's height. Give them a slot in the glow buffer, which also skips them today.

Add `dim(rows)` to the light system. It changes one record everywhere: the radiance and dimmer texels of all four samples, the glow, the CPU record that `at()` reads, the revision, `subscribe` and `environment.invalidate`. It does not repack or test barriers again. Other panes change when the list is next rebuilt, which today happens only on a 64 m grid step or a change of geometry. They are more than 10 m up with a range of 8 m, so no ground misses their light. Also rebuild when the player's height changes by more than 5 m.

In a loaded room with converted bulbs, `live.ts` deletes the window's record. There the bulbs light the lawn and only the glass reads the book.

### Timing of a change

When the planner, a claim or a schedule reaches a change, the room joins the pending set. At the next batch, at most every 0.5 s of real time, the book row and the ground records are written together, and the next drawn frame shows both. `changed` fires after that write. A switch pressed by the player, an explicit record or a power cut skips the wait and is written in the same step.

Read the shown time from `time-of-day-lighting`'s `current().instant` each update and pass it to `GameClock.at()`. Do not use `now()` or its events alone: `walk.clockQA.pin` and the clock preview move the shown time, change neither and send no event. A step backward, or forward by more than 60 s, is a jump.

Each room stores its next change minute in a heap. Change minutes carry a seeded second from 0 to 59, so neighbours do not switch together.

## States and edge cases

**Pane states.** A pane is `seeded` (no book), `inferred`, `claimed`, `named` or `explicit`. Moving between sources never fades, except where the home lighting spec's 1.0 s swap for a loaded room runs. During that swap this item takes the dimmer from the records in each step.

**Start.** A throw in any feature's setup, or a `requires` entry that is not in the build, stops every feature and the map. So `requires` lists only features that ship today, and each later one is added in the change that ships it. When its lighting scene is missing, `night-light-rendering` returns no service and `ctx.get` throws. Catch that, and a failed reservation of the region: the item stays off, logs one warning and the seeded look remains. The first book is built in slices of at most 1 ms a frame. Walls show the seeded look until their entry is complete, and each wall switches over in one frame before the loading screen or cloud layer clears.

**Late results.** Every wall binding and evaluation carries a generation number. A result for a wall that has unloaded, for an older clock setting or from before a stop is dropped without writing.

**Stop and restart.** Stopping removes the attribute bindings, disposes the light records, returns the texture region and unsubscribes. The seeded look returns in the next frame. Restarting twice leaves one owner and one subscription.

**Clock jumps.** Sleeping, fast travel and the clock control can skip hours. Keep the old state on screen, evaluate the whole book in slices and publish it in one step, within 500 ms on a laptop and 1,000 ms on a phone (chosen, not timed). If the clock jumps again first, restart with the newest time.

**Daylight saving.** Schedules use local wall time and the clock's own date conversion. The repeated autumn hour repeats its state, and the missing spring hour is skipped.

**Reload.** Nothing is saved. Inferred windows come back from the date and minute, and explicit ones from their owners' saved switches.

**The player inside.** A room the player enters is loaded, so its own lamps decide. After the player leaves, the window follows the home lighting item's record, or its schedule if there is none.

**Residents at the door.** Once the planner exists, when a named resident leaves early, is arrested, is injured or stays out, the planner's `current` answer changes, and the window follows within one batch. A system that creates a person for an inferred unit must claim that unit.

**Broken windows and walls.** No code breaks a building's window today, and light records have no transmission field. When an item adds breakage, it claims the pane with blind 1, so the opening shows the room's full light. A destroyed wall section releases its panes. A burned or condemned building is claimed dark by its owner.

**Power cuts.** `supply(bounds or block IDs, false)` darkens the glass of every affected pane and this item's own ground records in one step, including televisions and stairwells, unless a claim is marked as battery powered. The light registry lets no owner change another's records, so owners of explicit lamps must turn off their own. Until power returns, 10% of homes with someone awake show a level 4 candle or torch at 1,800 K after a seeded 1 to 5 min. When power returns, rooms return to their current schedule in one step.

**Weather and season.** Weather acts only through cloud at dusk. In June the sun sets after 21:00, so kitchens at dinner stay dark without a seasonal rule.

**Holidays.** 24 December to 2 January raises the away share to 15%. Offices, their late workers and their cleaners stay dark on the statutory holidays that `GameClock.at(instant).holidays` gives. `events-calendar` does not supply them.

**Phone.** The phone averages at most 2 × 2 cells and evaluates at 0.5 ms a frame.

## Interfaces

### Provided

The service is `ctx.get<WindowLights>('window-light-at-night')`.

- `state(key)` returns `{lit, level, kelvin or linearRGB, show, blind, source, inferred, room, unit}` for a pane key in the light system's form, `exterior/<building>/window/<point>/<floor>/<bay>`. It returns `undefined` for a key that is not loaded.
- `room(building, storey, room, instant)` returns the same answer for a room, loaded or not, together with its next change time. `window-life` uses it to put people only behind lit windows.
- `panes(room)` returns the loaded pane keys of a room.
- `summary(filter, instant)` returns the counts of rooms and lit rooms by building style and room type.
- `claim(owner)` returns a handle with `set(revision, rows)`, `patch(revision, rows, removed)` and `dispose()`. A row names a building with an optional storey and room, a level, a tint, an optional show and blind, and an optional `battery` flag. Revisions must increase. An old or equal one changes nothing and returns `{status:'stale', revision}` with the current revision, so the owner can rebuild its rows. Two owners claiming one room is a `RangeError` that refuses the whole change. So is an unknown building, storey, room or tint.
- `supply(area, on)` is for `power-outages`. An unknown block throws a `RangeError`.
- `on('changed', fn)` gives a list of `{room, panes, from, to, reason}` after each written batch. Any other event name throws. Listeners run in the same step, so they may only note the change and do their work later. `stats()` reports the slowest. Listeners that throw are logged and removed.
- `stats()` returns entries, panes, overflow, lit, pending changes, uploads and rebuild times.

Nothing is saved by this item.

### Used

| From | What | If it is missing |
|---|---|---|
| `night-light-rendering` | `register`, `current`, `subscribe`, the packed texture, `twilight` and its keys. This item adds the window region and `dim(rows)` to its code. | The item stays off. |
| `game-clock`, `time-of-day-lighting` | Calendar, holidays and exam `phase`; instant, twilight, `altitudeDeg` and `cloud`. | These exist now. |
| `level-of-detail`, `performance-budget`, `capture-harness` | Model changes, costs and captures. | These exist now. |
| `uw-course-timetable`, `campus-room-registry` | `bookings` and rooms. Both have code but no released data. | The dated campus file and zones. |
| `daily-routine-planner`, no code | `current(person)`, `next`, `occupancy(place, instant)`, `subscribe`. | Inferred households. |
| `interior-layout-generator`, no code | `current(building)`, `windowRoom(opening)`, `on`. | The room rules above. |
| `home-lighting-fixtures`, no code | Explicit window records and `on('lit-changed')`. | No explicit homes. |
| `building-occupancy-registry`, no code | `units`, `occupants(unit, minute)`, `workers(unit, minute)`, `subscribe`. | Units from the room rules. |
| `purpose-built-student-towers`, no code | `lights(block, instant)`, `presence(block, instant)`. | The student bedroom rule. |
| `soft-furnishings`, `home-electronics`, no code | `transmission(key, elevation)`, `glow(room)`. | Blind factors and shader flicker. |

### Who decides when two rules meet

The home lighting item decides a loaded home's lamps, and this item copies the result into the book. Its fourth milestone also plans to change `nightWindow`. Whichever item is built first makes that change through `windowState`, and the second one uses it.

`window-life` never changes a lamp by itself. `commercial-night-lighting`, `campus-night-lighting`, `event-exam-season` and `campus-operations-staff` use `claim`. `residential-night-lighting` owns porch lamps and reads `room` if it wants them to match.

### Existing work

- Keep `bay()` and `noise()` in `surfaces.ts`. `tests/night-light-rendering.test.mjs` calls `bay(98, 0, 0)`, and walls without a book still need them.
- Run the light system's check, city, measure, moving and profile tools with this item off, and require the same results as before.
- `src/things/ambient-light-and-occlusion/` and its check read the same records, whose shape does not change.
- `surfaces.replace()` in `live.ts` stays for changes of area. Its signature gains the book's generation.
- The flight's street sheet, `src/aerial.ts`, has no windows and needs no change. The flight does show the light system's window glow points, which `dim(rows)` keeps in step.
- No file is deleted, and no saved value or build cache changes.

## Coverage

The rules apply to every block in `public/assets/campus.json`, including any that later data adds. A script on the data dated 13 December 2026 returned 2,391 blocks, 2,106 of them with city data. They include 1,474 homes, 191 garages, 135 blocks of the kind (not style) retail, 96 terraces and 26 office-style blocks. Of 1,602 houses, terraces and courtyard houses, 1,597 lie within 1,500 m of Dana Porter, so about 479 are student rentals. 47 blocks have ten or more storeys.

Named examples are 318 Lester (219956329) for houses, Corner tower, 203 (1086329663) for flats, Elora (1061535234) and Blair (466403500) for adopted student towers, Icon (553423731) for other student towers, the Marsland Centre (89585912) and OpenText (39277289) for offices, and Dana Porter (43250626), Davis (43250595) and MC (43250630) for campus. Civic and other buildings use the shop rule. A style that no rule names uses the shop rule at half its lit share, and `summary` reports it by name.

## Art direction

No mesh, texture file or lettering is added. Only the light of the existing windows changes. A lit pane should look like a room behind glass, with the existing blind and curtain shapes cutting across it. A television is the only light that moves. From the flight each tower is a scatter of small points with the same colours and total light as from the street.

Render the approved brick house `bay` window from `art-reference-set` beside a booked pane with the same lamp, using that spec's `compareReference`, which has no code yet. Until then, compare with the shipped seeded window on 318 Lester and say so in the report.

| Budget | Laptop | Phone |
|---|---|---|
| Added triangles, draw calls and compressed textures | 0 | 0 |
| Book texels on the GPU, RGBA32F, uncompressed because states must be exact | 4 MiB | 4 MiB |
| `windowBook` attribute, 4 bytes a vertex, at most 2,000,000 wall vertices | 7.6 MiB | 7.6 MiB |
| CPU copies, heap and room records | 24 MiB | 24 MiB |
| Update time in a normal frame, 95th percentile | 0.5 ms | 0.5 ms |
| Update time while rebuilding, for each frame | 1.0 ms | 0.5 ms |
| Added GPU time, 95th percentile | 0.7 ms | 1.5 ms |
| Rows uploaded in one frame | 32 rows, 128 KiB | 16 rows, 64 KiB |

A row is 256 × 16 = 4,096 bytes. The 512 rows of a full rebuild take 512 ÷ 32 = 16 frames on a laptop and 32 on a phone. Upload them to the spare region and switch the offset uniform when it is complete, so that no frame mixes two states. The times are chosen shares of the game's 20 ms and 35 ms frame limits, and nothing has been measured.

## Milestones

```json
[
  {
    "title": "One book drives the glass and the ground light",
    "goal": "Build the window book, the wall attribute, the nightData region, windowState and the dim path. Forced states on 318 Lester and Icon show the same panes on the glass, on the lawn and in the near and middle forms, and Icon also in the skyline. Count the real entries and panes, measure the re-upload, and deliver the QA control, the capture adapter and the check tool."
  },
  {
    "title": "Homes light by dinner, evening and bedtime",
    "goal": "Add rooms, inferred households, lamps, blinds, student rentals and flats, and summary's test populations. Connect the planner and occupancy for the named homes if they have shipped, and otherwise keep the inferred fallback."
  },
  {
    "title": "Televisions flicker behind the glass",
    "goal": "Add the shader programme, shared broadcasts, steady ground light, the reduced motion form and the handover to a loaded television."
  },
  {
    "title": "Offices and campus follow workers, cleaners and exams",
    "goal": "Add office zones, cleaning teams, library hours, study zones, exam periods, holidays, stairwells and shops."
  },
  {
    "title": "Claims, power cuts and recovery",
    "goal": "Finish the public interface for other items, power cuts, broken glass, clock jumps, late results, restart, reload and context loss."
  },
  {
    "title": "Every window on the map, from the street to the flight",
    "goal": "Bind every block, finish averaging of small panes, prove that near, middle, skyline and flight views agree, report coverage by style and meet the budgets."
  }
]
```

## Acceptance checks

### Common setup

None of these checks has been run. A script tested the poses' sight lines in plan against other blocks over 3 m high, but not terrain or trees. Confirm every pose in milestone 1. If a tree or post hides the named face, move the player along the same street and record the new pose.

Milestone 1 supplies `node tools/things/window-light-at-night/check.mjs --case N --out DIR`, built on the capture harness like the light system's check tool, and `walk.windowLightQA`, available only on localhost with `?qa`. Its functions are `force(pane or room, state)`, `draws({name: value})`, `source(name, on)`, `team(count)`, `flicker(seconds)`, `states(building)`, `summary(filter, instant)`, `pixels(key)`, `averaging(on)`, `model(building, level)`, `fail(name)`, `stats()`, `restart()` and `reset()`. None of this exists today. `pixels` returns the screen box and mean linear emission of a pane from a pass that draws only window light. `model` forces the full, middle or skyline form, which the game otherwise picks by the player's distance: full to 114 m, middle to 440 m, then skyline. For a source with no code, `source` uses a QA stand-in with fixed answers.

Use desktop Chrome with Metal on Ralph at 1280 × 720, and an emulated phone at 844 × 390, both at pixel ratio 1. Use en-CA, America/Toronto, empty storage, sky Clear, no wind and no snow. Start each case with the harness fields `seed` 17 and `when`, whose seconds must be `:00` and whose offset must be Toronto's. Reduced motion is on except in the television checks. Change the time with `walk.clockQA.pin(instantMs, 'Clear')`, which takes any second. Unless a check says otherwise the date is Tuesday 17 November 2026, a class day, at UTC−05:00. After every change wait for `environment-state/published`, `night-light-rendering/applied` and `window-light-at-night/applied`, with a 90 s limit. Milestone 1 makes the last by calling `registerCapture('window-light-at-night', …)`. Hold no keys. Any unexpected console error fails.

Positions are metres east and south. The forward direction is (−sin yaw, −cos yaw), and positive pitch looks down. The player view is the normal chase camera at the pose. A fixed view is a separate camera with a 56° vertical field.

- **H**, house: player at (442.11, −715.24), yaw −0.214, pitch 0.05, about 21 m from 318 Lester.
- **I**, tower: player at (221.19, −605.65), yaw −0.527, pitch −0.25, about 63 m from Icon.
- **M**, office: player at (1528.66, 450.77), yaw 2.439, pitch −0.2, about 68 m from the Marsland Centre.
- **D**, Davis: player at (−89.39, −250.89), yaw −0.899, pitch −0.05, about 70 m from the Davis Centre.
- **P**, Dana Porter: player at (−110.69, 81.44), yaw −1.061, pitch −0.1, about 82 m away.
- **W**, wide: a fixed eye at (180, 95, −560), given as east, elevation, south, with yaw −0.61 and pitch 0.28. It looks at the middle of Icon from about 156 m.
- **S**, street: a fixed eye at (435, 35, −700), yaw −0.30, pitch 0.44. It looks down at 318 Lester from about 44 m.

Record the player view named in the check, then W or S, at the start and end of each check.

### Checks

1. Milestone 1, one pane. At 23:00 from H and S, force all panes of 318 Lester dark, wait, then force the lowest front pane to level 100 at 3,000 K. Require its mean emission to be 0.72 × (1, 0.695, 0.392) = (0.720, 0.500, 0.282) within 2%, before the blind and frame masks. Require its light record to have a dimmer of 1.00 and 80 cd, and the glass and the lawn to change in the same frame. Force it dark and require 0 on both. All other panes stay at 0.

2. Milestone 1, all models agree. From I and W at 23:00, force Icon's panes lit where (storey + room) is even. Use `model` to draw the full, middle and skyline forms in turn. The room states in `states(553423731)` must be identical for all three. Compare rooms, not pane keys. A lit room with a pane in two forms must be lit in both by `pixels`. For the edge case, delay the wall binding with `fail('late-wall')`, switch the model, then release it. Require no write from the late result, and `stats().overflow` equal to 0.

3. Milestone 2, an adult evening. Use 318 Lester from H and S with `source('planner', false)`. Force the draws to an adult household that is home from 17:30, dusk threshold 0.25, dinner 18:30, bedtime 23:00, no television, a child with a 19:30 start, blinds open, lamp factor 1 and every seeded change second 0. The kitchen is lit from 17:55 to 19:25. The living room ends at 22:30. The bathroom runs from 22:18 to 22:30, and the main bedroom from 22:30 to 23:00. Pin these times and require exactly these lit rooms: 19:00 kitchen and living room; 19:45 living room and child's room; 22:20 living room and bathroom; 22:45 main bedroom only, level 18 and 2,700 K; 23:05 none. A room with no pane on the building is checked through `room` only. For the edge case pin 22:29:59 and then 22:30:00. Require one batch that darkens the living room and bathroom and lights the main bedroom, with no fade.

4. Milestone 2, the crowd. Call `summary` for 20,000 test flats with natural draws, full twilight and the adult rule. Expect the share with any room lit to be 0.830 at 19:00, 0.739 at 22:00, 0.505 at 23:00, 0.242 at 00:00 and 0.065 at 02:00, each within 0.015. The largest standard error is √(0.25 ÷ 20,000) = 0.0035. Then take W and S at 20:00, 23:00 and 02:00 with natural draws, and require `summary` for all adult houses to show fewer houses with any lit room each time.

5. Milestone 2, students. For 20,000 test bedrooms in fall expect lit shares of 0.65 × 0.96 = 0.624 at 22:00, 0.503 × 0.96 = 0.483 at 00:00 and 0.180 × 0.96 = 0.173 at 02:00, each within 0.02. The largest standard error is 0.0035. Force 318 Lester to a student rental, with one bedroom's bedtime at 03:00 and its block draws at 0, and the others in bed at 23:00. From H and S at 02:00 on 18 November require one lit bedroom and everything else dark. At 03:00 require none. For the edge case move the clock across midnight and require no household to redraw.

6. Milestone 2, dinner by season. Force the household of check 3, with a dusk threshold of 0.75. At 18:45 on 17 November from H the kitchen is lit, because the sun set before 17:00. At 18:45 on 21 June, UTC−04:00, it is dark, because twilight is 0. Take S for both.

7. Milestone 2, named people and fallback. Once the planner and occupancy ship, compare h0001's rooms at 318 Lester with `current` at 08:00, 12:00, 19:00 and 23:30, and require the activity-to-room rule for each. Until then, require source `inferred` and record "planner not installed". Turn the stand-in source on and off twice. Require its answers while it is on, `inferred` while it is off, and one subscription. Record H and S.

8. Milestone 3, television. Turn reduced motion off. From H and S at 21:30 force the living room of 318 Lester to television only with programme seed 7 and an open blind. Step `flicker` from 0 to 120 s in steps of 1/60 s. Expect 120 ÷ 4 = 30 cuts, gaps from 1.4 to 6.6 s, levels from 25 × 0.30 × 0.94 = 7.05 to 25 × 1.06 = 26.5 and no second with more than one cut. The ground record stays at a dimmer of 0.16. For the edge cases, cross from 4,095.9 to 0.1 s and require no cut that the slot rule does not give, then turn reduced motion on and require a constant level of 25 × 0.65 = 16.25.

9. Milestone 3, shared programme. Force four rooms of Icon to seed 1 and four to seeds 2 to 5. From I and W, over 60 s of `flicker`, the first four cut in the same frame each time and the other four do not share a cut pattern. If `glow` exists, load one room and require its value to replace the shader's. If not, record that.

10. Milestone 4, cleaners. At the Marsland Centre set the late worker share to 0. At 20:00 the teams have worked 120 min, and 120 ÷ 66.2 = 1.81, so each is on its second storey. Counting from 0 at the ground, the teams have storeys 12–8, 7–4 and 3–0. Require exactly storeys 11, 6 and 2 lit, because the first storeys went dark at 86.2 min, 19:26. At 19:15 require storeys 12, 11, 7, 6, 3 and 2. At 23:55 require none, because 331 + 20 = 351 min is 23:51. Each storey has one row of drawn panes: `city-facades.ts` draws a 4.54 m lobby and twelve rows of 4.07 m, and every row's middle falls in its own 53.42 ÷ 13 = 4.11 m storey. For the edge case use Saturday 21 November at 20:00 and require no cleaned storey. Take M and, as the wide view, a fixed eye at (1560, 60, 400), yaw 2.51, pitch 0.15.

11. Milestone 4, exams. From D, P and a fixed eye at (−320, 90, −130), yaw −1.55, pitch 0.22, which has both libraries in its field with part of Davis behind MC, use Wednesday 16 December 2026 at 01:00. The library day is still 15 December. Dana Porter closed at 24:00 and cleared by 00:30, so none of its library panes is lit by opening hours. Davis closes at 03:00, so its library storey is lit. On Wednesday 20 January 2027 at 01:00 both are dark, because Davis closed at 24:00 and cleared at 00:30. Turn the cleaning teams off for both dates. Over 10,000 test study zones expect 0.60 lit on the first date and 0.25 on the second, within 0.02. `GameClock.at()` must give phase `exams` and `classes`. For the edge case use 26 December at 01:00, which belongs to the night of 25 December, and require the closure rule.

12. Milestone 4, comparison with footage. Play GTA V night footage of a residential street and a tower, and a real night time-lapse of an apartment tower. Write down each video's link, timestamp, frame rate and the frames between single window changes and between cuts of a visible television. Compare them with the 4.0 s shot and the crowd table. Report a median cut time outside 1.4 to 6.6 s. Capture I, M and W at 22:00 beside them, with a stairwell and a shop in view.

13. Milestone 5, power cut. From I and W at 22:00 call `supply` with Icon's block ID and false. In the next frame every pane, television and stairwell of Icon is dark, and its neighbours are unchanged. No explicit lamp exists there today. Pin 22:05 with natural draws. Then only level 4 lights at 1,800 K may show. Restore the supply and require the state from before the cut, advanced to the current minute. Then cut and restore within one step and require no visible change.

14. Milestone 5, claims and failures. From H and S, claim the living room of 318 Lester with a blue tint at revision 2. Send revision 1 and require `{status:'stale', revision:2}` and no change. Register a second owner for the same room and require a `RangeError` and no change. From a QA owner, register an explicit light record at the same pane's position with `enabled:false` and require dark glass and a dark lawn. Remove both and require the inferred state. Then lose and restore the WebGL context, call `restart()` twice, and reload the page. After each, `states(219956329)` must be the same as before, with one owner and one subscription.

15. Milestone 5, clock jump. From I and W, use `clockQA.pin` to jump from 20:00 to 02:00, and 100 ms later to 23:00. Require one published book, for 23:00, within 500 ms of the second jump on desktop and 1,000 ms on phone, with no frame showing 02:00 or a mixture. Jump to 20:00 and require the first states again.

16. Milestone 6, coverage. Run `summary` for all blocks at 21:00 and print rooms, panes, lit rooms and rule by style. Expect 2,391 blocks on the present data, no wall panes without a rule, and `overflow` 0 while standing at H, I, M and D. Take W and S. For the edge case print every style that used the fallback rule.

17. Milestone 6, reduced against full. At 22:00 from W, I and a fixed eye at (268, 414, −350), yaw 0, pitch 0.83, a flight height about 470 m from Icon, capture with averaging on and then a reference made of 4 × 4 samples a pixel with averaging off. Require at most 8 of 255 difference in any channel of any pixel and a mean of at most 1, with total window light within 2%. The limit of 8 is chosen. Force the skyline model for the flight eye, since the player's distance and not the eye's picks the form. Force the full and middle models and require the same limits between averaging on and off in each. Move the eye 40 m along its view in 160 steps, and require no pane to change by more than 8 of 255 between two steps, apart from movement of its edges. Then run `walk.travel(0, {label:'Arts Quad', x:46.24, z:44.16, yaw:0, pitch:0})` from H, and require no window to change state in the frame where a model swaps.

18. Milestone 6, cost. From W and I at 22:00 run three paired passes of 120 frames with the item on and off, using the performance budget tools, on desktop and phone. Take the 95th percentile as rank ceil(0.95 × 120) = 114. Require the budget table's added times, 0 extra draw calls and triangles, and at most 4 MiB more texture memory. Force 2,000 rooms to change in one batch and require no upload over 32 rows in a frame. The game's own limits of 20 ms and 1,500 calls on laptop, and 35 ms and 1,200 calls on phone, must still hold. Report separately any excess that is also there with the item off.

## Out of scope

- People, pets and moving silhouettes behind the glass, and curtains being drawn by hand, belong to `window-life`.
- Lamps, switches and bulbs in loaded homes belong to `home-lighting-fixtures`, and office ceiling lights to `office-interiors-generator`.
- Twilight and the spread and blocking of light belong to `night-light-rendering`.
- Porch lamps belong to `residential-night-lighting`, signs and storefront displays to `commercial-night-lighting`, and floodlights and atria to `campus-night-lighting`.
- Who lives where and what they do belong to `building-occupancy-registry`, `daily-routine-planner` and `purpose-built-student-towers`.
- The cause and repair of a power cut belong to `power-outages`, visible cleaners to `campus-operations-staff`, and television sets to `home-electronics`.
