# Campus interior ambience

## Summary

Every indoor space on campus gets a sound that fits what the space is and who is in it. A lecture hall fills with talk in the ten minutes before class, falls quiet when class starts and gets loud again as people pack up. A computer lab has fans and keyboards, a silent library floor lets one page turn or dropped water bottle carry, and a dining hall has talk, cutlery and a hissing grill. Levels come from a count of the people the room holds, so an empty hall has only ventilation. The item is a pack of beds and one-shot sounds for `ambience-director`, plus a few continuous sounds at real vending machines and hot food counters. It draws nothing, saves nothing and never affects movement. Nothing in this item is built, and neither is `ambience-director`. The director must be built through its milestone 4, the pack contract, before milestone 1 here can start.

## References

Pages were read on 24 December 2026. Sound pages were read for licence, date and length only. Nobody has listened to the recordings for this spec.

**The real buildings**

- [Dana Porter Library study zones](https://uwaterloo.ca/lib/services/study-zones-dana-porter-library), University of Waterloo Library, page footer 2026. Floors 7 and 8 are silent, with no talking and phones on silent. Floors 6 and 9 are quiet, with low-volume conversation. Floor 10 is for groups, with moderate conversation.
- [Davis Centre Library study zones](https://uwaterloo.ca/lib/services/study-zones-davis-centre-library), University of Waterloo Library, page footer 2026. The Silent Study room is silent, rooms A to E are quiet, and rooms F, M and N are for groups.

**Measured levels**

- [Typical speech and background-noise levels in university classrooms during lectures](https://jcaa.caa-aca.ca/index.php/jcaa/article/download/987/712/1102), Hodgson, Rempel and Park, University of British Columbia, 1999. In 18 recorded lectures, ventilation was 33 to 46 dBA, student activity 38 to 49 dBA and total background 39 to 50 dBA.
- [Abstract of the same study](https://auditory.org/asamtgs/asa97pen/2pAAa/2pAAa6.html), Hodgson and Rempel, June 1997. The averages were 40.9 dBA for ventilation and 41.9 dBA for student activity.
- [Restaurant acoustics](https://www.euracoustics.org/documents/8/01_Restaurant_acoustics.pdf), Rindel, Acoustics in Practice, January 2019. Equation 2 gives ambient talk as 93 − 20 lg(A/Ns) dBA, where A is absorption in m² and Ns the number of people speaking. The level rises 6 dB when the number of people doubles, because people raise their voices. About one person in 3.5 speaks at a time, and a person absorbs 0.2 to 0.5 m².
- [Crowd noise in large college canteens in China](https://discovery.ucl.ac.uk/10132069/1/Crowd%20Noise%20and%20Vocal%20power%20level%20in%20Large%20College%20Canteens%20in%20China.pdf), Wang and others. Noise ran from 61 to 73 dBA during meals, followed the number of diners and levelled off near the peak.
- [Acoustical characterization of Portuguese libraries](https://web.fe.up.pt/%7Ecarvalho/icsv17.pdf), Carvalho and Costa. It covers the main reading rooms of 28 public libraries. The median background in empty reading rooms was 32.3 dBA, with a range of 22.0 to 39.7 dBA.
- [Sound environment and architecture of libraries](https://eprints.whiterose.ac.uk/id/eprint/101439/), abstract only, Yorukoglu and Kang, 2016. The number of people was significantly related to the measured level, and taller, larger atria led to higher levels.

**Recordings to consider**

| Page | Licence | Length and date | Possible use |
| --- | --- | --- | --- |
| [danvilla, lecture hall before a class](https://freesound.org/people/danvilla/sounds/365626/) | CC BY 3.0 | 216 s, 28 Oct 2016 | Large murmur |
| [jentlemen, medium crowd murmuring](https://freesound.org/people/jentlemen/sounds/432331/) | CC0 | 57 s, 12 Jun 2018 | Small murmur |
| [joedeshon, classroom ambiance](https://freesound.org/people/joedeshon/sounds/258094/) | CC0 | 74 s, 17 Dec 2014 | Writing |
| [kevp888, library in France](https://freesound.org/people/kevp888/sounds/691552/) | CC BY 4.0 | 636 s, 19 Jun 2023 | Library movement |
| [lastraindrop, university cafeteria at noon](https://freesound.org/people/lastraindrop/sounds/736730/) | CC0 | 1,200 s, 22 May 2024 | Dining murmur |
| [kentspublicdomain, cafeteria porcelain](https://freesound.org/people/kentspublicdomain/sounds/324668/) | CC0 | 41 s, 12 Oct 2015 | Cutlery and trays |
| [stomachache, room tone with computer](https://freesound.org/people/stomachache/sounds/192529/) | CC0 | 55 s, 27 Jun 2013 | Lab fans |
| [theplax, vending machine](https://freesound.org/people/theplax/sounds/547388/) | CC BY 4.0 | 15 s, 8 Dec 2020 | Snack machine |
| [unfa, inside a fridge](https://freesound.org/people/unfa/sounds/162322/) | CC0 | 69 s, 3 Aug 2012 | Drinks compressor |

No page was found with a calibrated level for a vending machine, a page turn, a whisper or a dropped steel bottle. Those levels are chosen below.

**Existing code this uses:** the audio system, sound asset pipeline, game clock, building registry, room registry and course timetable in `src/things/`, and the room code in `src/room.ts`, `src/interiors.ts`, `src/crowd.ts` and `src/actions.ts`.

**Specs only, with no code yet:** `design/specs/ambience-director.md`, `design/specs/ambient-population-density.md`, `design/specs/off-screen-resident-simulation.md` and `design/specs/academic-corridor-kit.md`. `crowd-walla`, `campus-vending-microwaves`, `study-and-desk-work-actions`, `uw-undergraduate-routines` and `teaching-lab-kit` are wishlist entries only.

**What the game does now:** `Acoustics.sample` in `src/sound.ts` plays one canteen recording in every room: 0.013 in LIB, DC and spaces named library, quiet or study, and 0.084 on the entrance level or 0.059 elsewhere, times 0.58 with two patrons or fewer. Food shops get 0.177. No bed exists for pages, keyboards, machines or lockers.

## Player experience

A player walks into RCH 101 at 09:55 on a Tuesday in October. Sixty-two people are seated and the hall is loud with talk, bags and creaking seats. At 10:00 the talk fades over 20 seconds. What remains is ventilation, pens on paper and an occasional cough. At 11:20 the talk returns with zips and seats, and it fades again after five minutes.

On Dana Porter's eighth floor the ventilation is barely there. A page turns to the left, where someone is reading. Once in a long while a steel water bottle hits the floor somewhere behind the player and rings out across the stacks. On the tenth floor people talk in low voices.

In MC 3003 the player hears a broad wash of 42 computer fans and the patter of eleven people typing. In the basement of RCH a drinks machine hums from its own position, and its compressor stops and starts. In the SLC the hiss of a grill comes from the counter where someone is waiting for food.

Every one-shot sound of a person comes from someone who is drawn and whom the player can walk up to. If the room is empty, there is no murmur, typing, page or cough. There is no prompt, label or meter. Sound is never needed to complete anything, and a player with sound off loses no information.

## Behaviour and numbers

"Chosen" marks a starting value with no measured source. A listening pass may tune a chosen gain by up to 3 dB.

### Which buildings are included

A building is included when it has no shop and either has a campus `ref` or is on a fixed list of 18 education buildings without one. Four refs are left out because they are not university buildings: `CCGG`, `WMRC`, `PI` and `WPAV`.

The 18 are Laurier Library, Martin Luther University College, Dr. Alvin Woods Building, Fred Nichols Campus Centre, Schlegel Building, Frank C. Peters Building, Alumni Hall, Servery, University Stadium, Visitor Information Centre, Toby Jenkins Applied Health Research Building, Solarium, The Cooperage, Claudette Millar Hall, the three Arts Building wings and the Autonomous Vehicle Research and Intelligence Lab. Their building IDs, in that order, are 43250600, 43250655, 43250659, 43250661, 104690857, 113010274, 113045583, 143668911, 147781148, 149976259, 170097694, 290274349, 301721571, 382872689, 628586186, 628586187, 628586188 and 731803685.

This gives 79 buildings and 210 floors in the present map. Anything with `l.b.shop` belongs to `ambience-retail-interiors`. A new campus building with a ref is included without a code change.

### Spaces

A space is the part of a floor the player is in. Work it out once per director evaluation, on the first `test` call that brings a new context object, from `ctx.rooms.active` and `room.at(x,z)` at the player's position. `room.at` returns the name of the first zone that contains the point.

- **Labelled space:** all zones on that floor with the same name are one space. RCH 101 has two overlapping zones and must count once. Its area is the largest single rectangle with that name.
- **Unlabelled space:** where `room.at` returns nothing, the space is everything unlabelled within 15 m of the player on that floor. Its area is 707 m², the area of that circle. Fifteen metres is chosen as about the depth of a lounge.
- **Dana Porter floors 6 to 10:** the whole floor is one space, because only the stacks carry labels and the study seats around them do not. Its area is also taken as 707 m².

A new label must hold for two evaluations in a row, 0.5 s, before the space changes. This is chosen. Entering a different room or floor changes it at once.

If a lecture or class label with a room number also exists on the floor above or below in the same building, as RCH 101 and STC 1012 do, it is one raked hall. Count people from both floors while both are in `ctx.rooms.active.layers`, which holds every storey of buildings such as RCH, STC, MC, DC and the SLC. Otherwise use the count this item last read for the other floor during the visit, or zero. RCH 101 has 62 people below and none above. STC 1012 has 31 and 32. A label without a number, such as the Hagey Hall lecture theatres stacked on three floors, is a different room on each floor.

### Space classes

When the `campus-room-registry` `status` is `ready`, open the building with `open(id)`, using the ID from `campus-building-registry` `byFootprint`, and look up the room number, without its building code, with `find(number,level)`. Use only a `found` answer, and call `release()` on the handle when the player leaves the building. Map its type first: `lecture hall` to lecture, `classroom` and `meeting` to class, `study room` to group and `food` to cafeteria. Other registry types continue with the label rules. The registry has no production release today: its status is `unavailable` and `open` rejects. The label rules are therefore the live path.

Take the first matching row. Matching ignores case. Three terms need a definition:

- **Room-number label:** one that matches `/(^|[^A-Za-z0-9])([A-Z][A-Z0-9]{0,4} )?[A-Z]{0,2}\d{3,5}[A-Z]?($|[^0-9])/i`, such as `RCH 101`, `DC 3540C` or `Arts Lecture Hall · 116`.
- **Has a screen:** a `room.screens` row belongs to the label that equals its `owner`, or whose text plus a space starts its `owner`. Without a match, convert its `x` and `z` with `room.world`, because they are room coordinates, and use `room.at`. Do not start with the position. The screens of RCH 101, 103, 112 and 204 to 211 lie outside their own zones.
- **Props:** count the instances of the meshes named `workstation` and `display` in `room.group`, using each instance's world position. `room.items` is empty after `room.render`. Until the room has rendered, report no space and leave the director's own beds playing.

| Order | Class | Rule |
| ---: | --- | --- |
| 1 | silent, quiet, group | Dana Porter floors 7 and 8 are silent, 6 and 9 quiet, 10 group |
| 2 | corridor | Label has stair, elevator, corridor, hallway, passage, lobby, foyer, entrance, promenade, walkway, bridge, the word link, ends in ramp or in west, east, south or north hall, or is Icefield lockers |
| 3 | computer | Label has computer lab, computing lab, multimedia lab, language lab, library computers, trading lab or real-time lab |
| 4 | cafeteria | Label has food court, dining, cafeteria, eatery, servery, marketplace at the end, great hall, REVelation, pantry, Mudie, bistro, café, coffee, Tim Hortons, Starbucks, Jugo, Watson’s Mug, ends in C&D, or is one of the food kiosks Chaska, Wok Stop, Smarty Pants, Teriyaki, Subway, Pizza Pizza, Quesada, Masala, Shawarma and Smokehouse |
| 5 | silent | Label has silent or reflection |
| 6 | quiet | Label has quiet, reading room, reading area, low intensity, microform, reference collection, learning resource, or library other than a help or service desk |
| 7 | group | Label has group study, study room, collaboration, or starts with Study and a number |
| 8 | lounge | Label has atrium, lounge, common, concourse, fishbowl, student centre, courtyard, study, POETS or games |
| 9 | lecture | Label has lecture hall, lecture theatre, auditorium, theatre or colloquium |
| 10 | class | Label has classroom or seminar |
| 11 | computer | A labelled space, not an office, with at least 8 `workstation` props or 12 `display` props |
| 12 | lecture | A room-number label of at least 100 m² with a `screens` entry on any floor |
| 13 | class | A room-number label with a `screens` entry, or of at least 45 m² |
| 14 | quiet | Unlabelled space in Dana Porter floors 1 to 5 |
| 15 | corridor | Unlabelled space on a floor with four or more different labels |
| 16 | general | Everything else, including offices, labs, gyms, clinics, chapels and residences |

The limits of 8, 12, 45 m², 100 m² and four labels are chosen from the present rooms. With the names in row 3, they put 30 named or numbered labs in MC, CPH, DC and M3 in the computer class, including CPH 1346 with its 121 displays.

A fixed override list, empty at first, can name one building, floor and label with its class.

### Counting people

N is the number of people in the space. Take the first source that is installed:

1. `occupants(place,instant)` from the off-screen resident simulation, once it ships, for the present room. `near` from `ambient-population-density` works by radius, so keep only the people whose room is this one.
2. Otherwise the active room's `patrons`, plus people in `Crowd.selected` with an ID outside the patron range who stand in the space. This is the only path today.

For path 2 follow `Crowd.find` in `src/crowd.ts`. Skip a patron marked `pickup` or `biryaniTill` unless the crowd has selected them, and a `browse` patron whose spot is blocked. No included building has either today. Skip an ID for which `encounters.unavailable?.(id)` is true, which today means the resident is dead. A patron's numeric ID is 200000 + |building ID| × 149 + level × 8192 + their index. If `encounters.active` holds an ID, use its position instead of the seat.

Do not count the player. Do not use `Crowd.selected` alone, because it stops at 43 people, or 26 on a phone, less any reserved for homes, and RCH 101 alone has 62. Find each patron's label once when the room loads.

**The count and the bodies differ.** A full hall holds more people than the crowd draws. In RCH 101 at pose A below, at most 42 of the 62 can be drawn. Beds and one-shot rates use the full count N. One-shot positions use only people in `Crowd.selected`, so no page or cough comes from an empty chair.

Not everyone is free to talk. The talk count is Nw = the number of people not in `study`, plus 0.3 × the number in `study`. The 0.3 is chosen. When the population service reports who is authorised to speak, use its speaking count as Ns below and skip the talker share.

The clock never reduces N. Today the same people sit in the game at 02:00 as at noon, so the talk follows them. When `ambient-population-density` empties the building, the sound empties with it.

### From real level to game gain

Every level below is written in dBA as the real place would measure. Convert it with:

G(L) = 0.177 × 10^(0.7 × (L − 70) / 20)

This gives the present food-shop gain, 0.177, at 70 dBA and 0.0105 at 35 dBA, close to the director's 0.010 room tone. The 0.7 compresses the range so quiet rooms are still heard on laptop speakers, and is chosen to hit those two points.

| L, dBA | 29 | 32 | 38 | 41 | 46 | 60 | 70 | 73 | 78 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| G | 0.0065 | 0.0083 | 0.0134 | 0.0171 | 0.0256 | 0.0791 | 0.1770 | 0.2254 | 0.3373 |

The highest level used is 78 dBA. The formula has no upper limit of its own, so each source below states its cap.

### Room tone

| Class | Tone, dBA | Bed | Why |
| --- | ---: | --- | --- |
| silent | 32 | soft | Median of empty Portuguese reading rooms |
| quiet | 33 | soft | Chosen, 1 dB above silent |
| group | 36 | soft | Chosen between library and classroom |
| class, general | 39 | soft | Inside the measured 33 to 46 dBA |
| lecture | 41 | hall | Measured mean of 40.9 dBA |
| lounge, corridor | 42 | hall | Chosen for larger air systems |
| cafeteria | 46 | hall | Top of the measured classroom range, chosen for a kitchen hood |
| computer | from machines | lab | Below |

In a computer space with M machines, the tone is 10 lg(10^3.8 + M × 10^3) dBA, capped at 52. That is a 38 dBA room plus 30 dBA for each machine, both chosen. M counts `workstation` and `display` props in the space.

| M | 0 | 8 | 42 | 121 | 1,000 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Tone, dBA | 38.0 | 41.6 | 46.8 | 51.0 | 52 (cap) |
| Gain | 0.0134 | 0.0179 | 0.0274 | 0.0384 | 0.0415 |

From 23:00 up to but not including 06:00, lower building ventilation by 3 dB, chosen for night setback. Silent becomes 29 dBA. In a lab this lowers only the 38 dBA part, so 42 machines give 46.6 dBA, gain 0.0267.

### Talk

The talk level in a space is L = 93 − 20 lg(A / Ns) dBA, capped at 73, the top of the canteen measurements.

- Ns = q × Nw, where q is the talker share in the table. If N is below 2 or Ns is below 0.5, there is no talk.
- A = 0.16 × area × height / T + 0.35 × N, in m². Height is `room.h`, T is the reverberation time in the table and 0.35 m² per person is the middle of Rindel's range.
- If L is below 35 dBA, the gain is 0, which frees the voice.

| Class | q | T, s |
| --- | ---: | ---: |
| lecture | by state, below | 1.0 |
| class | by state, below | 0.7 |
| computer | 0.1 | 0.6 |
| silent, quiet | 0 | 0.8 |
| group | 0.25 | 0.7 |
| lounge | 0.35 | 1.5 |
| cafeteria | 0.286 | 1.0 |
| corridor | 0.35 | 1.2 |
| general | 0.15 | 0.8 |

The cafeteria share is Rindel's one in 3.5. Other shares are chosen. The times are chosen inside the 0.5 to 1.8 s that Hodgson measured. Rindel derived the equation for restaurants. Using it in other rooms is chosen.

Worked results in RCH 101, 316.4 m² and 3.291 m high, with everyone seated:

| N | Before class, q 0.4 | Gain | Between classes, q 0.1 | Gain |
| ---: | ---: | ---: | ---: | ---: |
| 0 or 1 | silent | 0 | silent | 0 |
| 2 | 46.6 dBA | 0.0268 | silent | 0 |
| 5 | 54.5 | 0.0507 | 42.5 | 0.0192 |
| 20 | 66.3 | 0.1311 | 54.2 | 0.0497 |
| 40 | 72.0 | 0.2071 | 59.9 | 0.0785 |
| 62 | 73 (cap) | 0.2254 | 63.4 | 0.1036 |
| 200 | 73 (cap) | 0.2254 | 71.5 | 0.2004 |

Mudie's dining hall, 535.9 m² and 4.54 m high, with its 43 people gives 62.7 dBA and 0.0980. Renison's Great Hall with 38 people in 255.5 m² gives 71.5 dBA and 0.1998. Both fall in the 61 to 73 dBA measured in student canteens. The Davis Atrium with seven people in 1,281 m² gives 44.9 dBA and 0.0235, only 3 dB above its own ventilation.

Use three murmur recordings: small for Ns up to 3, large above 3, and dining for every cafeteria. Move from small to large above 3.5 and back below 2.5, so a person walking past does not cause a swap. No word may be understandable in any of them.

### Lecture and class states

A lecture or class space with at least five people is in one of four states:

| State | When | q |
| --- | --- | ---: |
| packing | From the end of a class for 5 min | 0.4 |
| lecture | From the start to the end | 0 |
| gathering | The 10 min before a start | 0.4 |
| idle | Any other time | 0.1 |

Test in that order, so packing wins over gathering. Starts are inclusive and ends exclusive. The values of q and the five minutes are chosen. With fewer than five people the state is always idle.

If `uw-course-timetable` `status().ready` is true and the space has a registry room, use `roomAt(id,instant)` and `next(id,instant)`. A `booked` answer has `start` and `end`. Its `approaching` phase is the same ten minutes as gathering, but its `departing` phase lasts ten minutes, so work out packing from `end`. `free` and `null` mean idle. If the answer is `unknown`, or while the timetable is not ready as today, use the start times in the director's spec. The weekday is `teachingWeekday` from `game-clock.at(context.instant,'uw')`:

- Tuesday and Thursday: 10:00, 11:30, 13:00, 14:30 and 16:00, each 80 min
- Monday, Wednesday and Friday: every hour from 09:30 to 16:30, each 50 min
- `null`, which covers weekends, holidays, reading week, exams and the preparation days before them: no classes, so always idle

Tuesday 11:20 is packing, 11:25 is gathering and 11:30 is lecture. Monday 17:20 is packing and 17:25 is idle. A make-up day follows the weekday it replaces.

At a change of state, move q in a straight line over 20 s of active play, chosen for a room settling. In RCH 101 at 10:00:10, q is 0.2, Ns is 12.4 and the talk is 69.4 dBA, gain 0.1683. It is silent from 10:00:19.75, when fewer than half a person is talking. On entering a room, on travel or on a clock jump, use the new q at once.

The lecturer's voice is not faked. The `state` hook below lets `voice-pipeline` or `uw-undergraduate-routines` add a real speaker.

### Quiet activity

One bed in the `detail` slot covers the steady small sounds of people. With n people doing it, L = base + 10 lg(n), and the bed is silent at n = 0.

| Bed | Classes | Base, dBA | n | Cap | Example |
| --- | --- | ---: | --- | ---: | --- |
| writing | lecture and class in any state, group, lounge, corridor, general | 26 | Lecture and class: everyone. Others: people in `study` | 49 | 62 people, 43.9 dBA, 0.0216 |
| keyboards | computer | 36 | People in `study` or `seated` | 52 | 11 people, 46.4 dBA, 0.0265 |
| library | silent, quiet | 20 | Everyone | 38 | 30 people, 34.8 dBA, 0.0104 |
| cutlery | cafeteria | 46 | People in `dining` | 62 | 40 people, 62.0 dBA, 0.0929 |

The bases are chosen. The writing base puts 62 students at 43.9 dBA, inside the measured 38 to 49 dBA for student activity. One person gives the base itself. Caps are chosen.

### One-shot sounds at real people

These use director emitters. Each point is the position of one drawn person in the space, 0.4 m above their floor for feet and bags and 1.1 m for the rest. Gain is G of the level at 2 m, and every one uses r = 2.

| Emitter | Who | Rate per person per minute | dBA at 2 m | Gain | R, m |
| --- | --- | --- | ---: | ---: | ---: |
| page | `study` or `seated`, not in computer or cafeteria spaces | 0.25 | 46 | 0.0256 | 12 |
| whisper | Someone within 2 m of another person | silent 0.02, quiet 0.04, group 0.1 | 42 | 0.0185 | 8 |
| keys | `study` or `seated` in a computer space | 0.5 | 48 | 0.0301 | 10 |
| cough | Anyone | 0.04 | 66 | 0.1282 | 30 |
| seat | `study` or `seated` in lecture or class | 0.08, or 0.4 in gathering and packing | 52 | 0.0415 | 20 |
| bag | Same people | 0.6 in gathering and packing only | 56 | 0.0573 | 16 |
| board | A `stand` person in a lecture-state space | 6 | 58 | 0.0673 | 30 |
| tray | `dining` | 0.15 | 68 | 0.1507 | 24 |
| locker | Someone within 3 m of the centre of a locker bank | 0.5 | 74 | 0.2443 | 40 |
| bottle | See below | See below | 78 | 0.3373 | 48 |

All rates and levels are chosen. The emitter's rate is the per-person rate times the number of people it applies to, clamped to 0.1 to 12 per minute, because the director's `register` throws outside that range. Thirty people on floor 8 give 7.5 pages per minute. Two readers give 0.5. Sixty-two people packing would give 37.2 bag sounds and get 12. With nobody, `points` returns an empty list and nothing plays.

Library whispers are rare and faint, because the real silent floors allow no talking. They need two people who really sit together: 18 of the 30 on floor 8 today, giving 0.36 per minute.

### The dropped water bottle

It has its own schedule and calls the director's `trigger`.

- It applies in silent, quiet and group spaces, and in lecture and class spaces during the lecture state, with at least 8 people.
- The next drop comes after −ln(1 − u) × 720 s of active play in such a space, clamped to 180 to 2,880 s. The mean of 12 minutes is chosen. For u of 0, 0.5 and 0.999 the result is 180, 499 and 2,880 s.
- Pick a seeded drawn person who is 6 to 36 m from the player and more than 60° from the direction the camera faces, measured at the camera. The player then does not see a person who dropped nothing. If nobody qualifies, try again after 30 s.
- At 9.83 m the gain is 0.3373 × 2/9.83 = 0.0686, which is 18.4 dB above the floor 8 tone. At 36 m it is 0.0187, still 7.1 dB above it. The audio system fades every source from 0.75 R to R, here 36 to 48 m, and cuts it further when a wall or shelf is in the way.

When `study-and-desk-work-actions` or a held-prop item can drop a real bottle in view, it calls `dropped(cityId)`. That plays the same sound at that person at once and restarts the schedule.

### Machines and hot counters

These are continuous sounds with a position, which the director's beds and emitters do not support. Register them directly with the audio system on the `ambience` bus, with `mix.role` `background`, r = 1 and R = 12.

- **Machines:** find the instanced meshes named `vend` and `drinks` in the active room's `group` after it has rendered. There is one mesh per name, and each instance's world position is its floor point. Place a source 1 m above it. A snack machine is 47 dBA at 1 m, gain 0.0277. A drinks machine is 55 dBA, gain 0.0528, while its compressor runs and 46 dBA, gain 0.0256, while it rests.
- **Compressor cycle:** 600 s on and 900 s off, chosen as a 40% duty. It is on when (whole seconds of the world instant + offset) mod 1,500 is below 600. The offset is (37 × round(10|x|) + 53 × round(10|z|)) mod 1,500, so neighbours differ and a reload agrees. Change gain over 1 s.
- **Hot counters:** read `room.activity.points`, a grid that lists one point in several cells, so keep each point once. Keep those with product `meal`, `burger`, `bowl` or `pizza` and place the source 1 m above the point. The hiss is 62 dBA at 1 m, gain 0.0929. It plays only while a person in `counter`, `staff`, `barista` or `stand` is within 4 m of the counter. With nobody there it fades over 2 s.

Sound at most three of these together: the nearest within 12 m of the player that are in the player's space and whose base is within 2.5 m of the player's floor. The four machines in the corridor beside RCH 101 are 7.4 to 9.5 m from pose A but stay silent there. Replace one only when another is at least 1 m closer. In Dr. Alvin Woods Building six machines stand within 10 m of one of them.

### Locker banks

Lockers are merged into the room mesh, so their positions are lost at run time. Add `lockers:{x:number,z:number,a:number,w:number}[]` to `Room` and have both `lockers` functions, in `src/park-club-kit.ts` and `src/icefield.ts`, append one row each: the bank's centre in world metres from `r.world`, its yaw plus `r.yaw`, and its width. This changes no geometry. Included campus buildings have 63 banks today, 38 of them in PAC. Only seven people sit or stand within 3 m of a bank's centre, all in PAC, so locker sounds are rare until resident routines bring people to them. No academic corridor has student lockers yet. `academic-corridor-kit` appends to the same list when it adds them, and calls `locker(cityId)` when someone really opens one.

### Fitting into the director

Register one pack with owner `ambience-campus-interiors`. Each bed states only a `test` condition. The director ranks a bed with one stated condition above its built-in beds, which state none. It ranks before it reads `live`, so a matching bed replaces the built-in one even at level 0. All beds and emitters read one frozen space record per evaluation.

- In an included space exactly one tone, one people and one detail bed must always match, at `live` 0 when there is nothing to hear. If no people bed matched on the silent floor 8, the director's own canteen bed would play there. Milestone 1 registers every tone bed. Milestone 2 adds people and detail beds for silent, quiet, group and computer spaces, milestone 3 for lecture and class, and milestone 4 for the rest. Until then the director's own people bed plays in those classes.
- A bed's `gain` is its largest value and `live` returns the wanted gain divided by it.
- `test`, `live` and `points` never throw and never return a non-finite number, because the director disables an entry that does.
- A `test` returns false when no included room is active, or when `context.room` does not match the active room's level. This keeps pinned test contexts from hearing the wrong pack.
- Talk beds set `mix:{crowd:true}`. `crowd-walla` replaces them by registering people beds with one condition and priority 1.
- At most three beds are settled, one each for tone, people and detail. The director's limit is 16 beds during fades and six one-shots. Three machines make at most 25 voices, worked out from those limits and not measured. The audio system holds 48 by default and never fewer than 32.

## States and edge cases

- **Nobody in the space:** tone and machines only.
- **One person:** no talk. Pages, keys and coughs still play at that person.
- **Player leaves the building:** the director treats a room change as a snap, so its own beds replace the pack over 0.3 s. Release machine sources over 0.3 s.
- **Open atrium beside a corridor:** the space changes after 0.5 s and the director crossfades over 3 s.
- **People leave during a class:** below five the state becomes idle and q moves over 20 s. No included building can be evacuated today: `Crowd.evacuate` serves one shop. A later evacuation must take people out of N by moving them, because `encounters.unavailable` reports only the dead.
- **A counted person is hurt or flees:** use their position in `encounters.active`. If they are down or dead, no one-shot starts at them.
- **Class changes while the player is elsewhere:** on arrival the state comes from the current instant, with no catch-up.
- **Clock jump over 60 s:** apply the new state at once, let the director cancel due events, and draw a new bottle time.
- **Paused, hidden or muted:** no schedule, 20 s change or compressor fade advances. The compressor phase comes from the world clock, so it is right on resume.
- **Room unloads during a load:** cancel its leases. A recording that arrives late must not start.
- **Room renders late:** machines appear on the first evaluation after the meshes exist. Hot counters need no mesh.
- **A machine or counter is removed:** compare the list on each room or streaming change and fade out a missing source over 0.3 s.
- **Registry becomes ready during play:** the class may change once, through the normal crossfade. A registry error returns to the label rules.
- **Timetable becomes ready during play:** read the new state next evaluation and move q over 20 s.
- **Player moves within a full hall:** the crowd picks other people to draw every 0.23 s. Read `Crowd.selected` when an event is due, so it starts at someone drawn at that moment.
- **Unknown label or non-finite size:** use general, or the 707 m² area, and record it in `audit()`.
- **Audio engine restart:** dispose of the machine sources and register them again on the new engine, once.
- **Recording not approved:** that bed or set is not registered. The director's tone and people beds continue, so no room becomes silent by mistake.
- **Setup problem:** a throw in `setup` stops every feature and the map, not just this one. Catch a refused pack, source or missing service there, record it in `audit()` and return a working service with no beds. The director's own beds then play.
- **This item throws in `update` or stops:** the host stops this Thing and any that require it. `ctx.onCleanup` disposes the pack, the machine sources and all leases, and the director's own beds return.
- **Saved games:** save nothing. Two loads at the same instant with the same people give the same targets.

## Interfaces

Code is in `src/things/ambience-campus-interiors/`, tools in `tools/things/ambience-campus-interiors/` and recordings in `public/assets/things/ambience-campus-interiors/`. None of these folders exists yet. The Thing requires `ambience-director`, `sound-asset-pipeline`, `campus-building-registry`, `campus-room-registry`, `audio-system`, `game-clock` and `uw-course-timetable`. The population and resident services are added to that list by the change that installs them, because an unknown ID stops the host and with it every feature. `ambience-director` is itself unknown until it is built.

```ts
type SpaceClass='lecture'|'class'|'computer'|'silent'|'quiet'|'group'|'lounge'|'cafeteria'|'corridor'|'general'
type LectureState='gathering'|'lecture'|'packing'|'idle'
type Space=Readonly<{building:number,level:number,label:string,class:SpaceClass,
  area:number,height:number,people:number,talkers:number,machines:number,state?:LectureState}>
interface CampusInteriors{
  space():Space|undefined
  classify(building:number,level:number,label:string):SpaceClass
  subscribe(fn:(s:Space|undefined)=>void):()=>void
  equipment(owner:string,rows:{id:string,kind:'vend'|'drinks'|'hot',x:number,y:number,z:number,on:()=>boolean}[]):()=>void
  dropped(cityId:number):boolean
  locker(cityId:number):boolean
  audit():{spaces:object[],refused:{id:string,reason:string}[]}
}
```

- Distances are in metres. `subscribe` fires when class, label, state or people changes, at most once per evaluation. Call listeners after the evaluation from the next `update`, each in its own `try`, so a listener that throws cannot stop the others or this Thing. A listener must return at once and do slow work later.
- `cityId` is the numeric crowd ID, as in `Crowd.selected`. `resident-model` uses text IDs. A caller that has one looks up its number before calling.
- `equipment` rows replace a mesh or counter found within 1 m of the same kind. It throws and adds nothing if a `kind` is unknown, an ID is repeated for that owner or a position is not finite. `campus-vending-microwaves` uses this when it installs its own machines. The returned function may be called twice.
- `dropped` and `locker` return false if the person is unknown or not in the player's space, the voice is refused or sound is off. The caller continues either way.
- No wishlist item lists this one as a dependency.

### Existing code this touches

| Code | Change |
| --- | --- |
| `src/room.ts` | New empty `lockers` list |
| `src/park-club-kit.ts`, `src/icefield.ts` | `lockers` appends one row. Their 34 calling lines do not change |
| `tools/things/ambience-director/check.mjs`, which the director's milestone 1 creates | Pose P is on Dana Porter level 2. Its room and people checks must call `walk.campusInteriorQA.yield()` first, which removes this pack until the returned function runs |
| `manifest.json`, `credits.json`, `credits.txt` and `areas.json` in `public/assets/things/sound-asset-pipeline/` | New rows, written by `node tools/things/sound-asset-pipeline/pack.mjs --generate` from a reviewed catalogue |
| `src/main.ts` | Loopback-only `walk.campusInteriorQA`, beside `walk.audioQA` |
| `tools/things/subtitles-and-captions/inventory.mjs` | `classify` throws `Unclassified source` on a new `register` call that passes an `asset`. Add one branch for this item's machine sources, with the reason: continuous ambience that carries no information. Every delivery also needs a `caption` value, such as `excluded: ambience` |
| `src/sound.ts` | Unchanged. It remains the fallback |

### Recordings and rights

Twenty-three recordings, all in the pipeline's ambience category at −21 LUFS within 1 and at most −2 dBTP, because they play on the ambience bus. The pipeline refuses any file longer than 192,000 frames, which is 4 s at 48 kHz. Long loops are therefore stored as chunks:

| Recordings | Format | Files | Size |
| --- | --- | ---: | ---: |
| 3 tones and 4 activity beds | 32 s mono loops, 8 chunks each | 56 | 7 × 384,000 bytes |
| 3 murmurs | 44 s stereo loops, 11 chunks each | 33 | 3 × 880,000 bytes |
| 3 machines: snack, drinks, hiss | 4 s mono loops, 1 file each | 3 | 3 × 48,000 bytes |
| 10 one-shot sets of 4 different takes | Mono, up to 1 s, or 2.5 s for whisper, bottle and locker | 40 | Up to 696,000 bytes |

That is 132 files and 6,168,000 bytes at 96 kbit/s mono and 160 kbit/s stereo, before headers. The total limit is 7,500,000 bytes. These sizes are planned.

Beds use `prepare` and `programme`, as the director's spec describes. Machine loops fit in one chunk, so each source can use the pipeline's `loader`, which refuses chunked files, and several machines share one buffer. Choose a steady 4 s with no event in it.

A steel bottle, a seat and a locker have sharp peaks. If a take cannot reach −21 LUFS below −2 dBTP, use a less sharp take or limit its peak in the master, and listen again.

Record what the reference table does not cover: hall and soft ventilation, keyboard, pages, whispers, coughs, seats, bags, chalk and marker, lockers, a steel bottle on carpeted and hard floor, and a flat-top grill. Whispers must be breath and rhythm with no words. Get permission before recording in a building and do not record a real class. Check every murmur for understandable speech and replace that part.

The pipeline approves a recording only when its whole manifest is `reviewed`. Today the manifest is `pending`, and the five core recordings play only because of an exception in `SoundAssets.core` tied to one exact revision. Adding any row changes that revision. `core` would then refuse the five files, and no sound in the game would start. The pack tool also refuses a new `pending` row and any audio file under `public` that has no row.

These recordings can therefore ship only in a manifest where the five core files are reviewed too. Until then, keep candidate files outside `public`, build and check all behaviour with generated buffers through the director's `walk.ambienceQA.buffer`, leave the production pack unregistered, and report the outstanding rows. Do not add another exception.

Give every delivery the one scope `portable:ambience-campus-interiors`. With a scope for each floor, the pipeline would load all 23 recordings on every floor. `prepare` refuses a scope that a delivery does not list, so the director must pass this scope for these beds and not the present room's. Its spec says "the current area scope", so confirm this in milestone 1.

Lease only the present class's beds and sets. A sounding bed holds two chunks: 1,536,000 decoded bytes in mono and 3,072,000 in stereo. A one-shot set holds 768,000, or 1,920,000 at 2.5 s, and a machine loop 768,000. The largest class is lecture, with three beds and six sets: 11,904,000 bytes. Two machine kinds bring it to 13,440,000. The settled limit is 14,000,000. Walking from a lecture hall into a cafeteria holds both for the 3 s crossfade, 19,584,000 bytes, so the limit during a change is 22,000,000. Both limits are chosen from these sums, not measured, and fit the pipeline's shared 32,000,000. If a lease is refused, drop one-shot sets first and keep tone and people.

## Coverage

The class rules were run by script on 24 December 2026 over every interior the game builds. The 210 included floors have 2,050 spaces and 4,364 placed people. This table counts each floor's label once, and all unlabelled ground on a floor as one space. The largest space on one floor has 62 people. STC 1012, a raked hall over two floors, has 63. The busiest floor has 147.

| Class | Spaces | With people | People |
| --- | ---: | ---: | ---: |
| lecture | 121 | 109 | 1,533 |
| class | 162 | 86 | 523 |
| computer | 36 | 35 | 177 |
| silent | 4 | 2 | 52 |
| quiet | 38 | 22 | 199 |
| group | 25 | 12 | 53 |
| lounge | 86 | 60 | 182 |
| cafeteria | 52 | 38 | 354 |
| corridor | 500 | 56 | 319 |
| general | 1,026 | 346 | 972 |

- 136 lecture and class spaces, counted floor by floor, have five or more people and use the four states.
- 91 snack and 98 drinks machines stand on 50 of the included floors. Two more in `src/eng-physics-study.ts` have no mesh name and need `equipment` rows.
- 31 hot counters exist, in the REV, UTD, CGR, SLC, V1, EV3, EIT, HLTH, REN and DLR buildings.
- 63 locker banks exist in PAC, CGR, CIF, V1, University Stadium, MKV and REN.
- Every included space must end in one class. A numbered teaching lab gets the class or general sound until `teaching-lab-kit` or another item registers its own equipment.

## Art direction

This item has nothing to see. It adds 0 meshes, 0 triangles, 0 draw calls, 0 textures and no text, icon or meter. All sound is recorded, close and dry, with room reverberation left to the audio system. It should be calm and specific. No loop may have a recognisable event that gives away its repeat.

## Milestones

```json
[
  {"title":"Every campus space has a class, a head count and its own room tone","goal":"Resolve the player's space and class from the registry or labels, count the people really in it, and play the right ventilation or lab fan tone through the director."},
  {"title":"Libraries and computer labs with sounds at real people","goal":"Add library, writing and keyboard activity, pages, whispers, keys and coughs at real occupants, and the rare dropped water bottle that carries across a floor."},
  {"title":"Lecture halls before, during and after class","goal":"Drive talk, bags, seats, writing and board sounds through gathering, lecture, packing and idle states from the timetable or the inferred class starts."},
  {"title":"Dining halls, lounges, vending machines and lockers","goal":"Scale talk and cutlery with the real crowd, and place tray, grill, vending machine and locker sounds at their real positions within the voice limit."},
  {"title":"All campus floors, recordings, failures and budget proven","goal":"Audit every included floor, hand over reviewed or outstanding recording rows, survive every interruption, hold cost limits and pass a blind listening test."}
]
```

## Acceptance checks

No check has been run. The rooms, people, machines, counters and lockers named below exist today, and their positions and counts were read from the room data by script, not seen in the game. The director, `walk.ambienceQA`, this item and `walk.campusInteriorQA` do not exist yet. The director's milestones 1 to 4 deliver the first two. Each check needs only its own milestone and earlier ones here.

Supply `node tools/things/ambience-campus-interiors/check.mjs --through N --out DIR` for Ralph, the Apple silicon Mac mini. Use Chrome with Metal at 960 × 540, ratio 1, muted output and fresh storage. Use the capture harness with `seed:12345`, `sky:'Clear'` and `when` set to `2026-10-06T10:00:00-04:00`, a Tuesday. Replacing `Date.now` alone does not change the game's date. The harness also freezes `performance.now`, so measure cost on a plain `?qa` page. Wait for `body.ready`, a hidden loading screen and a running audio engine, then call `walk.audioQA.fixture(true)`, which stops the crowd, traffic and transit.

Milestone 1 delivers a loopback-only `walk.campusInteriorQA` with:

- `space()`, `sources()` and `levels()`, which report the space, the machine and counter sources with their schedules, and unrounded targets
- `people(list)`, which replaces the counted people with rows of id, action, position and label, treats every row as drawn for one-shots, adds no bodies, and is undone with `people(null)`
- `at(minute,teachingWeekday)`, which pins the time this item reads and then runs on with `advance`, and `force(draws)`, which supplies random draws
- `yield()` and `bench()`

Step time with `walk.ambienceQA.advance(seconds)`, which must also run this item's own `update` for its machines. Use generated buffers for every recording. Compare gains within 0.0005. Unless a check says otherwise, "settled" means after 10 s of `advance` with no change.

To reach a pose, await `walk.go` with its position, load the building's layout at the level with `walk.rooms.load`, pass the room to `walk.rooms.enter`, await `room.ready` and teleport to the same point at the floor height below. Then call `walk.chase.place(yaw,pitch)` and `walk.update(0,true)`. For a check that needs drawn people, call `fixture(false)`, `walk.update(0,true)` and `fixture(true)`, because the crowd list is otherwise left from the last place. Positions are metres east and south, and pitch is 0.12 downward. Every point was tested by script against the room's walls and furniture. All have 0.3 m free to each side except E, which has 0.15 m.

| Name | Space | Position | Yaw | Floor height |
| --- | --- | --- | ---: | ---: |
| A | RCH 101, level 1 | (120.034, −38.598) | −1.112 | −2.028 |
| B | MC 3003, level 3 | (−153.197, −217.045) | −2.677 | 7.873 |
| C | Dana Porter, level 8 | (−26.746, 31.822) | −1.571 | 29.287 |
| D | Mudie's dining hall, V1 level 1 | (−632.343, −157.206) | 0.939 | 9.895 |
| E | Brubakers Food Court, SLC level 1 | (−259.072, −225.505) | 0.172 | 3.165 |
| F | Vending machines, RCH level 1 | (114.375, −29.425) | −0.648 | −2.028 |
| H | Davis Atrium, DC level 1 | (−23.366, −311.693) | 0.031 | 3.965 |
| K | DC 1350, level 1, raked floor | (2.593, −335.312) | 0 | 3.064 |
| L | Locker bank, PAC level 1 | (−366.51, −240.77) | −0.123 | 1.485 |

The wide camera for each pose is directly above the player at floor height plus 2.9 m, with the same yaw, pitch 0.35 downward and a 93° vertical field of view. The harness's fixed cameras always use 56°, so set the lens and position directly after `walk.update` and before `walk.render`. Only the camera moves. The player and ear stay in place, so every gain must equal the normal view. Save a frame and a `levels()` record for both.

1. **Milestone 1, normal view.** At A, B, C, D and H expect classes lecture, computer, silent, cafeteria and lounge, and people 62, 11, 30, 43 and 7. Expect settled tone gains 0.0171, 0.0274, 0.0083, 0.0256 and 0.0185. B has 42 machines. The check tool counts the same people itself from `room.patrons`, and the two must match. After refreshing the crowd, list the people in `Crowd.selected` who stand in each space. By the crowd's ranking rule there can be at most 42 at A, 11 at B, 30 at C, 36 at D and 7 at H, fewer if homes reserve places.
2. **Milestone 1, wide view.** Repeat check 1 with the wide cameras. All values match. Against a run after `yield()`, the render adds 0 draw calls and 0 triangles.
3. **Milestone 1, edge cases in counting.** RCH 101 has two zones and must report 62, not more. Supply 0, 1, 2 and 200 people and read back the same counts. In a unit test pass an `unavailable` function that is true for one patron's ID and expect 61. In the same test, one `pickup` patron who is not selected and one blocked `browse` patron do not count. STC 1012 reports 63 from either floor. Turn the player by π and expect no change.
4. **Milestone 1, edge cases in class and time.** In unit rooms, `RCH 101` is a room-number label and `Stair 2` is not. A numbered space with a screen is class at 99.9 m² and lecture at 100 m². Seven workstations do not make a computer space and eight do. With 0, 8, 42, 121 and 1,000 machines expect gains 0.0134, 0.0179, 0.0274, 0.0384 and 0.0415. At C, minutes 1379, 1380, 359 and 360 give 0.0083, 0.0065, 0.0065 and 0.0083. Cross a zone edge and return within one evaluation, and confirm that no bed changes. In a unit test inject a `ready` registry whose `find` calls MC 3003 a classroom and expect one change to class and one `release()`. Inject one whose `open` rejects and expect the label rules. Give the setup a director whose `register` throws, and confirm that setup still finishes and `audit()` names the reason. Every class must have exactly one matching tone bed.
5. **Milestone 2, normal view.** At C expect library activity 0.0104, a people bed that matches at level 0, and rates of 7.5 pages, 0.36 whispers and 1.2 coughs per minute. At B expect keyboards 0.0265, no talk because Ns is 0.33, and 5.5 key bursts per minute. On Dana Porter level 10 expect group, 14 people and talk 0.0172. Refresh the crowd, then run 10 minutes of `advance` at C. Every cue position must be within 1.2 m of a counted person who is in `Crowd.selected`, and whispers only at the 18 people who have a neighbour within 2 m.
6. **Milestone 2, wide view.** Repeat the gains and rates of check 5 with the wide cameras. In the frame at C, each page cue in view must be at a drawn, seated person.
7. **Milestone 2, bottle.** At C force u of 0, 0.5 and 0.999 and expect 180, 499 and 2,880 s. Twenty people are eligible. Force the nearest, near (−36.15, 34.67), who is 9.83 m away on the floor plan and behind the player, who faces east. The height of the ear adds a little distance, so expect a gain at the ear of 0.068 within 0.002 before walls. Turn to face west and confirm that this person is no longer eligible.
8. **Milestone 2, edge cases.** With 7 people no bottle is scheduled, and with 8 it is. With everyone within 5.9 m, nothing plays and the next attempt comes after 30 s. With 0 people, page, whisper, key, cough and activity are all silent while the tone stays. With 1 person there are no whispers. Two readers give a page rate of 0.5. A call to `dropped` with a person in the space plays at once and draws a new time. With an unknown ID it returns false and plays nothing.
9. **Milestone 3, normal view.** At A pin Tuesday and enter the room at 09:55, 10:00:30, 11:22 and 18:00. Expect gathering, lecture, packing and idle, with talk gains 0.2254, 0, 0.2254 and 0.1036. Writing is 0.0216 in all four. In lecture the seat rate is 4.96 per minute and bags are silent. In gathering both are 12. RCH 101 has no standing person, so the board is silent there. At K all 34 people are in `study`, so gathering gives 57.1 dBA and 0.0628.
10. **Milestone 3, wide view.** Repeat the four times of check 9 at A with the wide camera and expect the same gains. Then supply one `stand` person at the front and expect 6 board sounds per minute at that person, only in the lecture state.
11. **Milestone 3, the start of class.** Stay at A and step from 09:59:50. Before 10:00 the talk target is 0.2254. At 10:00:10 it is 0.1683 and at 10:00:20 it is 0. No target may step by more than 0.005 between two evaluations while q is above 0.05. The last step to silence is about 0.021, which the director smooths.
12. **Milestone 3, edge cases.** On Tuesday, 11:19:59, 11:20, 11:25 and 11:30 give lecture, packing, gathering and lecture. On Monday, 09:19:59, 09:20, 09:30, 17:20 and 17:25 give idle, gathering, lecture, packing and idle. A `teachingWeekday` of `null` is idle all day. With 4 people at 10:00 the state is idle, and with 5 it is lecture. Check every row of the RCH 101 talk table. In a unit test inject a ready registry and a ready timetable with a booking from 18:00 to 19:00 and expect gathering at 17:50. At 19:06, still `departing` to the timetable, expect idle. Remove it and expect the inferred times.
13. **Milestone 4, normal view.** At D expect talk 0.0980, cutlery 0.0929 and 6 trays per minute. The drinks machine 6.2 m away is in the community centre, not the dining hall, so it is silent. At E expect talk 0.0400, cutlery 0.0256 and hiss at the counters 2.6, 5.6 and 6.7 m away, each with someone waiting, but not the one 10.0 m away. At F expect the snack machine at 1.3 m, the drinks machine at 2.0 m and the snack machine at 2.8 m, and not the fourth at 3.7 m. At H expect talk 0.0235.
14. **Milestone 4, wide view.** Repeat check 13 with the wide cameras and expect the same sources and gains. Each machine source must lie inside a drawn machine. Each hiss must be within 1.5 m of a drawn counter.
15. **Milestone 4, machines and lockers.** At F and 10:00:00 the drinks machine at (115.59, −31.03) has phase 402, so it is on at 0.0528 and rests at 0.0256 from 10:03:18. Its neighbour at (117.17, −31.81) is not one of the chosen three, but `sources()` must show its phase of 1,418 and its start at 10:01:22. At L the space is an unlabelled corridor with two people. One, seated 4.0 m away, is 1.8 m from the centre of the bank at (−364.51, −245.77). Expect a locker rate of 0.5 per minute at that person, and none after `people([])`. In a unit test build every included floor, count the calls to both `lockers` functions and match 63 rows. Triangle counts must equal those before the change.
16. **Milestone 4, edge cases.** With 0, 1, 2, 10, 43 and 172 diners at D expect talk of 0, 0, 0.0117, 0.0360, 0.0980 and 0.2254, and cutlery of 0, 0.0256, 0.0326, 0.0573, 0.0929 and 0.0929. The cutlery values assume that everyone supplied is `dining`. Remove the customers at E and expect the hiss to end within 2 s. Move back and forth by 0.4 m between two machines and confirm that the chosen three do not change. Every class must now have exactly one matching tone, people and detail bed. Move the talker count between 2.6 and 3.4 and confirm that the murmur recording does not swap.
17. **Milestone 5, map audit.** Run the class rules over every included floor. Expect 79 buildings, 210 floors, 2,050 spaces and the class counts in Coverage, or a listed reason for each difference caused by a later map change. Review A, C, D and F in normal and wide views at 10:00 and 02:00. At 02:00 the ventilation is 3 dB lower and the people sounds still match the people counted.
18. **Milestone 5, rights.** Run the pipeline's validation on every delivered file: length, loudness, peak, licence, credit, scope, chunk joins and loop joins. If the manifest is reviewed, play each file through its production lease. If it is not, confirm that no candidate file is under `public`, that the five core sounds still start, that no production bed is registered, that the director's fallback tone and people beds play at A, and that the report lists each outstanding row. Run the reviewed path against the pipeline's synthetic fixture in either case.
19. **Milestone 5, interruptions and edge cases.** At A during the 20 s fade, pause for 10 s and confirm that nothing advances. Jump from 10:00 to 02:00 and confirm that targets change on the next evaluation. Travel to D and back. Withdraw one recording's approval, stop the item, restart the audio engine and unload the room during a load. Add one `subscribe` listener that throws and one after it, and confirm that the second still runs. After each case there are no duplicate or orphaned sources, no lease older than 4 s without an owner, and no silent room while the director runs.
20. **Milestone 5, performance.** On a plain page at C and at F, run 10,000 evaluations six times, drop the first run and take the median. This item's share is at most 0.3 ms per evaluation, chosen as a small part of the director's 0.5 ms and not measured. RCH level 1 has the most people, 147. Then walk for 120 s through RCH level 1, turning back at each end. Voices from the director and this item stay at or below 25, this item's decoded sound stays at or below 14,000,000 bytes settled and 22,000,000 during a change, and a frame that changes space costs at most 1 ms more than the median, which is also chosen.
21. **Milestone 5, listening.** On Ralph with sound on and reviewed or candidate recordings, a reviewer hears 20 s each of A before class, A during class, B, C with one bottle drop, D, F and H, in random order without a picture. They name each kind of place and say whether it is busy or quiet. Record wrong answers with their levels and tune inside the 3 dB range. Listen for understandable words, audible loop repeats, a bottle drop that is painful on headphones, and any place that sounds busier than it looks.

## Out of scope

- The lecturer's voice, conversations with words, languages and voiced residents.
- Moving students to class, emptying rooms at night, or animating typing, eating or dropping a bottle.
- Doors, footsteps, elevators, alarms, washrooms, projectors, laboratory machines and musical instruments.
- Shops, clinics off campus, arenas, homes and residence rooms beyond the general tone.
- Sound heard through walls from the next room, and the reverberation of named landmarks.
- Drawing lockers, vending machines or kitchen equipment.
- Changes to the director's smoothing, the mixer, ducking or captions.
