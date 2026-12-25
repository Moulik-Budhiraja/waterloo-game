# Psychology, Anthropology & Sociology

## Summary

The Psychology, Anthropology & Sociology building (PAS) keeps its surveyed shell: four stepped floor outlines, the star stair, the third-floor courtyard, the open bridge to Environment 2 and six teaching rooms. This item registers those parts and adds what is missing: eight padded benches and two hanging figures at the star stair, a student lounge with a telephone, a study room, a printing room, a computer classroom and the society tuck shop. On the first floor ten testing rooms run studies on teaching days, with residents who wait, are met by a researcher, take part behind a closed door and leave. Every added part breaks, can be repaired and matches its full version at reduced detail.

## References

All pages were read on 24 December 2026 and are undated unless a date is given. No footage was timed and the game was not run.

**Building and public rooms**

- [PAS accessibility guide](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/psychology-anthropology-and-sociology-pas): a telephone in the Student Lounge, PAS 1080, vending machines at entrance two on the second floor, the Psychology Society tuck shop in 3080, the lift by room 1112, the Environment 2 link at the north end, and a service lift in a locked research area.
- [Arts common areas](https://uwaterloo.ca/arts-computing/facilities-and-labs/common-areas): six Windows computers and a small lounge area in 1080, eight hub monitors and two circle tables in 1098, and "plenty of padded benches on the lower level" at the central stairs.
- [Arts computing labs](https://uwaterloo.ca/arts-computing/facilities-and-labs/our-labs): five 24-inch workstations in 1080, eight 27-inch monitors in 1098, four 27-inch monitors and printing in 1099, and 42 student computers plus one at the podium in 1237. All are open 24 hours a day except when the campus closes.
- [Arts computing facilities](https://uwaterloo.ca/arts-computing/facilities-and-labs): research studies in 1237 are limited to four hours a week.
- [PAS 1241](https://uwaterloo.ca/teaching-learning-spaces/pas-1241) and [PAS 1229](https://uwaterloo.ca/teaching-learning-spaces/spotlight-pas-1229-0): the two flexible rooms.
- [PAS Matterport tour](https://my.matterport.com/show/?m=xXtNPVWvrBp) and an [aerial video](https://www.youtube.com/watch?v=K0P2POrDTuc&t=297s): the current shell was fitted to both, as noted in [REFERENCES.md](../../REFERENCES.md).
- [PAS skylights photograph](https://commons.wikimedia.org/wiki/File:PAS_Skylights.jpg), 17 February 2013: glazed roof lights. In the game they are outside only: the level 2 ceiling over the star has no opening.
- ["Man and Woman" by Almuth Lütkenhaus](https://sculpture.dittwald.com/sculptures/man-and-woman), made in 1973, photograph 2002: two suspended fibreglass figures indoors in PAS, without dimensions. Take only the fact that two figures hang there.
- [Floor plan index](https://uwaterloo.ca/facilities/floor-plans): the PAS plans need a login, so none was read. Every room position outside the six teaching rooms is therefore inferred.

**Research studies**

- [Research Experiences Group rules](https://uwaterloo.ca/research-experiences-group/researchers/regdepartment-policies): lab studies give 0.5 credit for each 30 minutes, up to 1.5 credits, or $5 to $6 for 30 minutes. The researcher waits 10 minutes. A volunteer whose researcher is more than 15 minutes late still gets credit.
- [Cognitive neuroscience facilities](https://uwaterloo.ca/psychology/research/research-areas/cognitive-neuroscience-psychology/cognitive-neuroscience-research-facilities): brain-wave recording, eye tracking, skin conductance, heart rate and virtual reality.
- [Developmental Learning Lab](https://uwaterloo.ca/developmental-learning-lab/contact-us): PAS 1044 and eye tracking. The [Cognitive Development Lab](https://uwaterloo.ca/cognitive-development-lab/contact-us) is on the first floor.
- [Gambling Research Lab listing](https://www.mapquest.com/ca/ontario/pas-1101-gambling-research-lab-455066895), read only as a search result: PAS 1101. A [January 2013 study report](https://www.greo.ca/Modules/EvidenceCentre/files/FinalReport2957%20-%20Jan%202013.pdf) describes slot-machine simulators used with skin conductance and heart rate.

**Shared specs.** [Campus building registry](campus-building-registry.md), [Room plates](room-plates.md), [Academic corridor kit](academic-corridor-kit.md), [Level of detail](level-of-detail.md), [Damage model](damage-model.md) and [Classroom kit](classroom-kit.md). The teaching lab kit has only a wishlist entry.

## Player experience

From Ring Road the building reads as four stacked trays of sloping, board-marked concrete. Inside, the ceiling opens over the star stair. Three flights rise to a small eight-sided landing and four more fan out above it. People sit on orange padded benches around its foot, and two plain pale figures hang over the landing under the ceiling lights.

Past the stair is the open lounge, with couches, glowing computers and a telephone that gives a dial tone. A quiet hallway beyond has narrow doors with small sliding signs. A researcher calls a waiting volunteer and they walk to a booth together. The door closes, the sign slides to "In session" and light shows through its narrow pane. Walking in makes the researcher look up and speak. Staying ruins the session.

The player can spin a free slot simulator for points, never money. Upstairs the north door leads straight onto the bridge to Environment 2.

A good version feels like one used building: the stair is clear, equipment looks connected and a closed door has a visible reason. A bad version has floating labels, volunteers who appear inside booths, identical furniture everywhere or invented room names.

## Behaviour and numbers

### Coordinates

Use the existing `pasPoint(u,v)`, `pasLocal` and `pasY(n)` from `src/psychology-plan.ts`. World east is −34.517 + 0.4566u − 0.8897v and world south is 299.372 + 0.8897u + 0.4566v. The four floors are at 2.143, 6.197, 10.075 and 13.949 m. Yaw 0 faces south and yaw π/2 faces east. Facing +u is yaw 0.4739, facing +v is −1.0969, facing −u is −2.6677 and facing −v is 2.0447.

Room boxes below are [u minimum, v minimum, u maximum, v maximum] in metres. They come from flood-filling the walls in `public/assets/assembly.json`, key `PAS-1` or `PAS-3`, on a 0.15 m grid, so allow 0.15 m on each edge. Object sizes are width × depth × height. "Facing" gives the side a person using the object looks toward.

### What stays

Keep every dimension of the current building. These values restate the code.

- `psychology-plan.ts` and `psychology-skin.ts` hold four different outlines, `pasPlate(1)` to `pasPlate(4)`, with the roof at 17.789 m. Street doors are 2.244 m high, five on level 1 and two on level 2.
- `psychology-section.ts` puts the star stair's centre at (31.953, 7.191). Its hub is 1.392 m from centre to flat side and 1.763 m above level 1.
- `psychology-stairs.ts` has three lower star flights of 10 steps, rising 1.763/10 = 0.176 m each, and four upper flights of 7 steps, rising (3.028 − 1.763)/7 = 0.181 m each. Enclosed stairs A, B, C and F serve all floors, and D joins levels 1 and 2.
- `psychology-court.ts` has the level 3 courtyard with two sunken patios, eight round tables and six picnic tables.
- `links.ts` and `skyway.ts` have the open Environment 2 bridge, 5.511 m wide and 26.30 m long, joining the two second floors from (−57.94, 245.35) to (−70.07, 222.01) in world east and south.

### The six teaching spaces

- Flexible rooms 1229 and 1241 in `psychology-flex.ts` have 42 places each. The classroom kit will own their furniture.
- Lecture hall 2083 in `psychology-teaching.ts` has ten terraces and 126 fixed seats, later owned by the lecture hall kit.
- Rooms 2084, 2085 and 2086 in `psychology-labs.ts` have 15, 15 and 30 places and keep their furniture.

The total is 42 + 42 + 126 + 15 + 15 + 30 = 270 places. Classes will come from [UW course timetable](uw-course-timetable.md), whose `release.ts` is not ready, so no booking exists today. Room 1237 is a computer lab and is not one of the six.

### Benches at the star stair

Place eight benches on level 1. The positions are chosen. Each back is within 0.65 m of a wall, each front has 1.8 m of clear floor, and none enters the 3.45 m reach of the lower flights.

- Benches 1, 3, 5 and 8, at (35.15, 11.10), (38.75, 7.50), (37.40, 1.65) and (26.45, 12.75), face (+0.707, +0.707).
- Bench 2, at (31.85, 12.90), faces (−0.707, −0.707).
- Bench 4, at (38.30, 10.20), faces (−0.707, +0.707).
- Bench 6, at (35.60, 14.40), faces (+0.707, −0.707).
- Bench 7, at (27.95, 15.15), faces (0, −1).

Each bench is 1.90 × 0.55 × 0.45 m with a 0.09 m burnt-orange pad, colour #B4552D, on a brown laminate box, colour #6B4A33. It has three places 0.60 m apart, which gives 8 × 3 = 24 places. Sizes and colours are chosen.

### Lower lounge and computer rooms

Room numbers are sourced. Their positions are `inferred`: the numbers rise in this direction, the wall areas fit the listed furniture and the rooms adjoin the stair.

**PAS 1080, student lounge.** Box [40.72, −6.27, 47.77, 4.98], 77.3 m², with doors at (40.68, 0.70), (40.68, 3.92) and (41.37, −6.40).

- Six desks, 1.50 × 0.75 × 0.74 m, stand against the +u wall at u 47.20 and v −5.30 + 1.60i for i from 0 to 5. Chairs stand at u 46.38 and face +u. Five of the six computers are finance workstations with two rows of coloured keys.
- Each desk has one 24-inch monitor, two outlets and one network socket on the back edge.
- Two couches, 2.00 × 0.85 × 0.80 m, stand at (41.22, −3.00) facing +u and at (43.60, −5.80) facing +v. Each seats three.
- Four armchairs, 0.80 × 0.80 × 0.80 m, stand at (44.60, −3.90) and (44.60, −2.60) facing −u and at (42.50, 4.45) and (43.90, 4.45) facing −v.
- A low table, 1.10 × 0.60 × 0.42 m, stands at (43.00, −3.20).
- A wall telephone hangs at (45.60, 4.84), with its handset at 1.20 m, facing −v.

The lounge has 6 + 6 + 4 = 16 places.

**PAS 1098, study room.** Box [47.92, −3.42, 52.72, 7.68], 51.7 m², with a door at (52.72, 0.93). Six desks stand at u 48.46 and v −2.55 + 1.60i for i from 0 to 5, with chairs at u 49.26 facing −u. Two more desks stand at (50.00, 7.28) and (51.70, 7.28), with chairs at v 6.45 facing +v. Every desk has a 27-inch monitor. Round tables 1.00 m across stand at (51.50, −1.90) and (51.50, 3.50), with chairs 0.75 m from the centre on the −u, +v and −v sides. This gives 8 + 6 = 14 places.

**PAS 1099, printing room.** Box [40.72, 5.13, 47.77, 7.68], 17.4 m², with a door at (43.57, 7.80). Three 1.40 × 0.70 m desks stand at u 43.12, 44.54 and 45.96 and v 5.46, clear of the wall pier at u 42.4, with chairs at v 6.21 facing −v. A fourth stands at (41.16, 6.80) with its long side along v and its chair at u 41.91 facing −u. Two floor printers, 0.65 × 0.70 × 1.10 m, stand at (47.22, 5.55) and (47.22, 6.50).

**PAS 1237, computer classroom.** Box [13.21, −24.80, 25.03, −13.93], with doors at (13.84, −24.87) and (24.34, −24.87) and the two existing columns. Everyone faces −v.

- Desks are 1.10 × 0.60 × 0.74 m. Row r is at v −23.15 + 1.70r.
- Rows 0 to 4 each have eight desks at u 13.82, 14.92, 16.02, 17.12, 21.13, 22.23, 23.33 and 24.43.
- Row 5 has two desks at u 14.60 and 16.90. The total is 5 × 8 + 2 = 42.
- Each 0.50 m deep chair is 0.40 m behind its desk centre when tucked in and has a 22-inch monitor in front of it.
- A 1.20 × 0.60 m podium with computer 43 stands at (19.15, −23.20). A 2.40 × 1.35 m display hangs at (19.15, −24.70), centred at 1.90 m.
- The clear gap behind a tucked chair is 1.70 − 0.30 − 0.65 = 0.75 m, which passes a 0.70 m wide body.

All four rooms keep their present open doorways with no leaf. When the `game-clock` value has `closed` true, their lights and computers go off and nobody is placed there. A timetable booking in 1237 takes precedence over drop-in use. A computer wakes when a person sits, shows a plain desktop, and sleeps a chosen 300 s after they leave.

The chance that a computer is occupied is 0.55 from 10:00 to 16:59, 0.30 from 08:00 to 09:59 and from 17:00 to 21:59, and 0.05 at other times. Multiply by 0.40 on weekends and in reading weeks. These rates are chosen. The 6 + 8 + 4 + 43 = 61 computers in the four rooms therefore hold from 1.2 to 33.6 people on average. Fill places through `room.patrons`, which `Crowd.find` already draws and makes available for talking. Give each place one permanent entry and set its `absent` flag, because the person's ID comes from the list position. Pass `auto=false` to `room.prop` for every seat, or the room adds random people. The crowd draws at most 43 people, or 26 on a phone, so some places can stay empty.

### The telephone

The player faces the telephone within 0.90 m and within 45° and presses E. One hand reaches the handset 0.30 s after the press, lifts it over the next 0.25 s, and the dial tone starts at 0.55 s. The tone is a steady 350 Hz and 440 Hz pair, the standard North American dial tone, at 45 dB one metre away. Holding E longer changes nothing.

- Releasing E before 0.30 s cancels, and the hand returns in 0.20 s.
- A second press after 0.55 s, also held for 0.30 s, hangs up. Contact with the cradle is 0.30 s after the press.
- Moving more than 0.90 m from the wall unit hangs up without a press.
- After 20 s without a call the tone changes to a pulsed off-hook signal of 0.10 s on and 0.10 s off.
- A press during a movement, or while another person holds the handset, is refused and is not kept.

These timings are chosen. Dialling belongs to the phone items, such as `phone-network-and-numbers`. The event `phoneLifted` gives them the handset and the actor.

### Tuck shop, vending and hanging figures

**Tuck shop, PAS 3080.** Use the level 3 room with box [11.63, 7.42, 15.23, 10.42], 10.8 m², and a door at (11.54, 9.71). Its position is inferred: it is nearest the courtyard door at (12.46, 14.631). A 1.60 × 0.55 × 0.95 m counter stands at (13.10, 8.60), a 0.60 × 0.60 × 1.80 m glass-front fridge at (14.80, 7.75) and two 0.90 × 0.35 × 1.80 m shelves on the +u wall at u 14.97 and v 9.00 and 9.95. A stool stands at (13.10, 7.95). A student volunteer sits on it from 10:00 to 15:00 on teaching weekdays, which are chosen hours, as one fixed `room.patrons` entry. At other times the entry is `absent`, the door is closed and the light is off. Selling belongs to the shop systems through the hook `tuckShop.counter`. Until one is bound, the volunteer talks and sells nothing.

**Vending.** Reserve an empty 2.20 × 0.90 m strip inside the level 2 door at (39.259, −20.891), in the nearest wall run that leaves a 1.50 m route. Publish it as `vending.pas.2`. The vending items own the machines.

**Figures.** Hang two original, simplified human forms over the star. Each is 1.90 m long, 0.55 m wide and 0.30 m thick, off-white fibreglass, colour #E4DFD2, roughness 0.55, with smooth heads and no faces, fingers or clothing. Their centres are at (31.45, 7.19) and (32.45, 7.19), 8.80 m above datum. They lie nearly flat with the long axis along v, and their heads are raised 20° above horizontal at opposite ends. The lowest point is 8.80 − 0.95 × sin 20° − 0.15 × cos 20° = 8.33 m, so require more than 8.20 m. That limit is 8.20 − 3.906 = 4.29 m over the hub and 2.00 m over the level 2 floor at 6.197 m. Each hangs on two 4 mm steel cables fixed to the level 2 ceiling at 9.887 m. Sizes and poses are chosen. Do not copy the artwork.

### Research suite

All positions are inferred. Only numbers 1044 and 1101 are sourced. Other research doors stay unnumbered until the room registry has a number.

| Room | Box | Door (u, v) |
|---|---|---|
| `wait` | [12.82, −9.60, 19.25, −5.80] | (12.84, −9.18), (19.31, −7.47) |
| `control` | [22.57, −11.82, 25.12, −7.02] | (24.52, −11.81) |
| `eeg` | [25.27, −11.82, 31.27, −7.02] | (25.94, −11.81) |
| `slots` | [31.42, −11.82, 37.42, −7.02] | (32.02, −11.81) |
| `booth-1` | [23.77, −6.72, 26.32, −3.12] | (25.63, −3.05) |
| `booth-2` | [26.47, −6.72, 28.87, −3.12] | (28.27, −3.01) |
| `booth-3` | [29.02, −6.72, 31.72, −3.12] | (31.08, −3.01) |
| `booth-4` | [31.87, −6.72, 34.57, −3.12] | (33.87, −3.01) |
| `booth-5` | [34.72, −6.72, 38.47, −3.12] | (37.80, −3.01) |
| `vr` | [6.22, −7.77, 10.72, −3.57] | (10.82, −4.23), (10.08, −7.81) |
| `eye` | [−36.23, −1.92, −30.68, 1.83] | (−36.32, −1.23) |
| `child` | [−44.48, −5.82, −38.78, −2.07] | (−38.77, −2.73) |
| `observe` | [−44.48, −1.92, −38.78, 1.83] | (−38.77, −1.23) |

Room 1101 is `slots` and 1044 is `child`. The ten testing rooms are the five booths, `eeg`, `slots`, `vr`, `eye` and `child`.

Furnish them as follows. Unless stated, a desk is 1.50 × 0.75 × 0.74 m and a chair is 0.50 × 0.50 m.

- **Waiting room, `wait`.** Six chairs, 0.60 m wide, stand at v −6.15 and u 13.20, 14.15, 14.85, 15.55, 16.25 and 16.95, facing −v. A 1.60 × 0.70 m reception desk is at (17.60, −9.20) and a plant at (18.90, −6.10). A 0.90 × 0.60 m cork board on the −v side at u 15.50, centred at 1.50 m, holds the study notices.
- **Research office, `control`.** Desks at (22.97, −9.60) and (22.97, −7.95) face −u, with chairs at u 23.75. A 0.60 × 0.70 × 1.80 m equipment rack is at (24.80, −7.40).
- **Brain-wave room, `eeg`.** A 2.40 × 1.25 m shielded booth fills the corner from u 28.80 to 31.20 and v −8.30 to −7.05, with a 0.95 m door on its −u side. A recliner stands inside at (30.00, −7.60). Outside are an electrode cart at (28.00, −10.60), a 2.40 × 0.60 m wash bench with a sink at (30.00, −11.45), and an operator desk at (25.70, −8.40) with its chair at u 26.48.
- **Slot simulator room.** Three cabinets, 0.75 × 0.75 × 1.75 m, stand at u 33.40, 34.70 and 36.00 and v −7.40, facing −v, with stools at v −8.35. The operator desk is at (36.65, −10.60), clear of the column, with its long side along v and its chair at u 35.87. A sensor cart is at (34.00, −11.50).
- **Each booth.** A desk stands at v −6.30 and u 25.045, 27.670, 30.370, 33.220 and 36.200. The first four are on the room's centre line. The chair is at v −5.55 and faces −v. The researcher's stool stands 0.35 m from the low-u wall at v −4.60. The door has a 0.15 × 0.90 m glass strip centred at 1.45 m.
- **Virtual reality room.** The clear play area is centred at (8.15, −5.05), clear of the column at u 9.37 to 9.78, and marked by a 2.40 m square mat with a 0.02 m bevelled edge. A desk is at (7.05, −7.27) with its chair at v −6.45, and a rack with two headsets at (6.55, −3.95).
- **Eye-tracking room.** The participant's desk is at (−31.10, 0) with a chin rest and a 0.45 m tracker bar under the monitor. The chair is at u −31.95 and faces +u. The operator's desk is at (−34.60, 1.25), and a 0.60 m guest chair at (−32.60, −1.50).
- **Children's study room.** A 0.90 × 0.60 × 0.48 m table stands at (−42.40, −3.80) with two small chairs at v −4.50 and −3.10. A 1.60 m couch is at (−44.00, −3.90), and a 1.60 × 0.40 × 0.90 m toy shelf at (−41.40, −5.60).
- **Observation room.** A 2.40 × 0.75 m desk is at (−42.60, −1.50), with chairs at u −43.20 and −42.00 facing −v. A cabinet is at (−40.50, 1.40). A 1.80 × 0.90 m one-way window centred at (−42.60, −2.00) and 1.45 m high joins the two rooms.

A calculation on a 0.05 m grid, with walls and listed furniture as obstacles, found that a 0.35 m radius body can walk from the door to within 0.62 m of every listed seat and tool. The one-way window is a mirror from the children's side while that side is at least four times brighter, a chosen ratio. Otherwise it is clear from both sides. The game has no light level per room, so this item keeps its own table: 400 lx in the children's room and 60 lx in the observation room during a session, a ratio of 6.7.

### Study schedule

Studies run from Monday to Friday when the `game-clock` value has `phase` equal to `classes` and `closed` false, never during reading weeks, exams or closures. None is scheduled in 1237. Hours and fill chances are chosen, because no source gives booking counts.

| Room | Minutes | First start | Last start | Starts | Fill chance |
|---|---:|---:|---:|---:|---:|
| Each of 5 booths | 30 | 09:00 | 16:30 | 16 | 0.40 |
| `eye` | 30 | 09:00 | 16:30 | 16 | 0.35 |
| `child` | 30 | 10:00 | 15:30 | 12 | 0.20 |
| `eeg` | 90 | 09:00 | 15:00 | 5 | 0.50 |
| `slots` | 60 | 09:00 | 16:00 | 8 | 0.40 |
| `vr` | 60 | 09:00 | 16:00 | 8 | 0.35 |

Starts × chance gives a mean of 5 × 6.40 + 5.60 + 2.40 + 2.50 + 3.20 + 2.80 = 48.5 sessions a day, out of 129 possible starts. At most ten sessions run at once.

Make each draw from the text `date|room|HH:MM`, for example `2026-10-06|booth-3|10:30`. This text is only for the draw, because schedule IDs may not contain `|`. Hash its UTF-8 bytes with 32-bit FNV-1a. Then apply the MurmurHash3 finaliser: xor with itself shifted right 16, multiply by 0x85EBCA6B, xor shifted 13, multiply by 0xC2B2AE35, xor shifted 16. Divide by 2³². The slot is filled when the result is below the fill chance. Add `|absent` to the text for a second draw. The volunteer does not come when it is below 0.08, a chosen rate that gives about four empty sessions a day. Add `|arrive` for a third draw f, and the volunteer reaches the waiting room 1 + 4f minutes before the start, from 1 to 5 minutes early.

Each filled slot uses one of these original studies, chosen by a draw with `|study` over the studies allowed in that room.

- **Booths.** "Colour words": the volunteer presses one of four keys as coloured words appear every 2.0 s. "Moving dots": they watch 200 dots and press left or right every 2.5 s. "Remember the list": they watch 20 words for 2.0 s each, then write for 180 s. "Shared story": they read a page and rate it on paper. "Odd one out": they pick one of nine shapes every 3.0 s.
- **`eye`.** "Where do they look": they rest their chin and follow faces and objects. "Reading aloud": they read short lines from the screen.
- **`child`.** "Two boxes": a child points at one of two boxes while a parent sits on the couch.
- **`eeg`.** "Quiet and tones": they recline with a sensor cap while tones play every 1.5 s.
- **`slots`.** "Near miss": they play the middle cabinet with finger sensors attached.
- **`vr`.** "Walk the plank": they step along a line on the mat wearing a headset. "Hand swap": they turn both hands and touch targets in the air.

The intervals are chosen. Credits are 0.5 for a booth, eye or children's session, 1.0 for `slots` and `vr`, and 1.5 for `eeg`, the sourced limit. One filled slot in four, a chosen share, is paid instead at $5.50 per 30 minutes, the middle of the sourced range. That pays $5.50, $11.00 or $16.50.

### One session from start to finish

S is the scheduled start and D is the length in minutes. Times are game-clock minutes, which run at the rate of the live clock.

1. At S − 10 the researcher stands at reception. If their previous session has not ended, they come as soon as it does.
2. The volunteer starts at a street door that the player cannot see, early enough to walk in, and takes the lowest-numbered free chair between S − 5 and S − 1.
3. At S the researcher says the volunteer's first name. Both walk to the room, with the volunteer 1.2 m behind.
4. When both are inside, the volunteer sits, the researcher closes the door and the sign slides to "In session". This normally happens by S + 2. The session is now `running`.
5. Consent and setup last three minutes. The task then lasts until S + D − 4.
6. The researcher explains the study until S + D − 1. The door opens, the sign slides back and the volunteer leaves by a street door and resumes their routine.
7. At S + D the session becomes `finished` and credit or pay is published once.

A volunteer who arrives late but no later than S + 10 starts at once and still finishes at S + D. Later than S + 10 counts as absent. The researcher leaves reception at S + 10 and the session becomes `absent`. If the researcher is not at reception by S + 15, the session becomes `researcherLate`, the volunteer leaves and still gets the credit or pay. A study cannot begin while its room has a broken door, a lost chair or a lost main instrument. It becomes `closed`, and a volunteer who was booked is credited.

**People.** The resident model has no appointment type, graduate student role or free-time search. Milestone 5 therefore stores each session as a non-primary `assignment` on both people, with start and end in absolute minutes. A volunteer is an adult whose assignments, shift and duty leave the whole period free. Researchers are ten residents made once through `role('pas-research', key, name, duty, numeric)`, one for each testing room, with numeric IDs so that they can be talked to.

**Bodies.** `crowd.guidance` already draws a numbered person walking indoors, within 29 m of the player. Sitting and standing at a chosen pose need the `crowd.guests` hook proposed in [Personal records](personal-records.md), which is not built. If it is still absent, Milestone 5 adds it. Everyone in a session must appear in `crowd.selected`, or the player cannot talk to them.

**Children.** Until the game has a child body, a filled `child` slot ends as `closed`, with nobody booked and no credit. After that, the volunteer is a parent with their real child aged 3 to 8. If no such household is free, the slot also closes without credit.

### Doors, signs and interruption

- The sliding sign is 0.18 × 0.05 m at 1.55 m on the corridor face. It reads "Open" or "In session". It moves 0.06 m in 0.25 s, with contact at 0.20 s after the reach starts.
- Fourteen openings get a working leaf: the five booths, `eeg`, `slots`, both `vr` doors, `eye`, `child`, `observe`, `control` and the tuck shop. The waiting room stays an open doorway.
- The door to a running session closes but does not lock. The player can open it with the normal door action.
- Research leaves unlock at 08:30 and lock at 17:30 on study days, and stay locked on other days. The lock applies only from outside, so anyone inside can leave.
- `door-handling` moves only doors near the player, and its doors return by themselves after 2 s. This item sets a farther leaf directly, then sends one `request` for the wanted position when the door becomes live.
- `door-handling` supplies the sound loss of a closed door. The glass strip is for the player only: resident perception treats the whole leaf as solid.

An intrusion is the door service's `crossed` event on a running session's door by anyone who is not in that session. The researcher turns their head after 0.5 s and speaks after 1.0 s. After 10 s inside, the session pauses. After 30 s in total it becomes `interrupted`, the volunteer leaves with credit and the researcher keeps one `direct` observation of the person. It does not spread, because gossip carries only the station shove story. If the intruder leaves after 10 s and before 30 s, the task resumes and the end moves later by the paused time, which is less than 20 s. Looking through the strip has no effect. Violence, fire, an alarm or a broken wall ends the session at once, and the shared rules take over.

### Slot simulator

The player faces a cabinet that is not in a session, within 0.90 m of the button, and presses E. The finger touches the button at 0.25 s. The reels start on contact and stop at 1.20, 1.60 and 2.00 s after contact. The result shows and the sound plays at 2.05 s. The hand is free from 0.45 s after the press.

- Releasing before 0.25 s cancels and the reels do not move.
- Holding E gives one spin only.
- During a spin, a press is accepted only if its contact, 0.25 s later, falls at or after the result. An earlier press is refused and is not kept.
- Walking away does not stop a spin.
- If a session is waiting for this room, a cabinet accepts no new spin from S − 2.

Each reel has eight equally likely symbols. Three alike is a win with chance 8/512 = 0.015625, and shows 50 points. The first two alike and the third different is a near miss with chance 8 × 7/512 = 0.109375, and plays a short falling tone. Everything else is a loss with chance 0.875. The display starts at 100 points and each spin costs 1. At 0 it returns to 100 before the next spin. Points never become money. All timings and odds are chosen. A volunteer spins every 4.0 s.

### Rooms with no evidence

The level 1 wall data has 134 enclosed areas of at least 7 m². Except for the rooms named in this spec, corridors, stairs and washrooms, close every one and give its door no label. This includes the large room at [−58.58, −13.47, −50.18, 4.08] and the north-east annexe, which stands for the locked research area with the service lift. Use the existing `closed` door mode in `measured.ts`, a fixed leaf with a solid wall behind it. Rooms build in one synchronous pass, so list these doors statically in `rooms.ts`. Paired openings can leave a gap, so the audit fails on any over 0.10 m. Close office doors on levels 2 to 4 the same way.

## States and edge cases

**Building content.** The game builds all four PAS floors together, before this item's meshes load. Those later meshes are `absent`, `loading`, `ready` or `failed` for each level. A failed level keeps the current building, removes any partly loaded furniture and its collision, and retries after 5 s, 20 s and 60 s. It then waits for the next visit. Leaving the area cancels a load, and a late result is discarded and freed. Catch every load error here, because an error thrown by `setup` stops all features and the map.

**Sessions.** The states are `scheduled`, `waiting`, `running`, `paused` and one ending: `finished`, `absent`, `researcherLate`, `interrupted` or `closed`. An ending never changes. Credit or pay is issued once per session ID for every ending except `absent` and a slot that nobody was booked into.

**Player away.** Sessions pass by calculation, without loaded people. If the player arrives during one, place both people at their current step before the room is visible.

**Time jumps.** If the clock passes a session's end, publish its ending once. If it lands inside a session, place the people at that step. Only a test pin moves the clock backward, and that does not reopen an ended session.

**A volunteer taken away.** If either person is arrested, badly hurt, dead or following the player before the start, use the absent or researcher-late rule. During a session use `interrupted`.

**Player in the way.** People route around the player. If the only route to a booth is blocked for 20 s, the session starts late, within the 10-minute limit, and keeps its scheduled end. A closing door that touches a body reopens.

**Seats.** A taken seat is skipped. If all six waiting chairs are taken, the volunteer stands at (15.50, −7.90) or the nearest free point.

**Damage.** Broken furniture stays broken until repaired. A broken screen goes dark but its seat still works. A broken wall between two rooms lets sound and sight through and closes both rooms to studies. A figure whose two cables are both cut falls. It can injure a person beneath it once through the shared impact rules, then lies as debris.

**Reload.** Save damaged parts through the damage model. Save ended session IDs for the current day, the slot display totals, people banned from a session and a lifted phone as hung up. Discard session IDs older than two days. A reload during a session restores the step for the current minute.

**Time and season.** The open bridge uses the shared wet and snow surfaces. The star stair keeps its ceiling lights, because no roof light reaches it. After 22:00 the hallways and computer rooms stay lit and the locked research rooms go dark. The courtyard and entrances stay open as now until `building-access-hours` exists and closes them.

**Missing neighbours.** If the resident model is not ready, the suite is furnished and quiet. The room registry has no published data today: its `status` is `unavailable` and `open`, `locate` and `coverage` reject. Catch the rejection. Then, or when a room is `missing` or `ambiguous`, the door has no plate. A timetable answer of `unavailable` means that no booking is known.

## Interfaces

### Module

In `src/things/psychology-anthropology-sociology/`, put the feature in `thing.ts`, the room and object data in `rooms.ts`, the schedule in `studies.ts` and tests beside them. Blender sources and checks go in the folder of the same name in `tools/things/`, and exports in `public/assets/things/`. Follow [Feature modules](feature-modules.md): `requires`, `setup(ctx)`, `update(frame)`, `save()` with its `version` and `accepts`, and `teardown()`. List only installed features in `requires`. Naming an absent one stops startup, and `ctx.get` throws for any feature not listed. The corridor kit, classroom kit, teaching lab kit and access-hours items therefore connect the other way, by calling this item's `attach(kind, provider)`.

### What this item provides

- `rooms()` lists every PAS room this item knows, with code, number or none, box, level, doors, use, evidence and `sourced` or `inferred`.
- `places(level)` lists seats and stations with ID, pose, room, owner, condition and occupancy.
- `sessions(date)` lists each filled slot with ID, room, study, start, length, credit or pay, people and state.
- `reserve(sessionId, actor)` puts somebody in a scheduled slot before S − 5. It returns `reserved`, `taken`, `closed` or `late`.
- `release(sessionId, actor)` returns the slot to its original resident at least 24 hours before S. Later it counts as absent.
- `station(sessionId)` gives the seat, screen surface, controls and current step, so a job can run its own task there.
- `complete(sessionId, result)` lets that task report completion. This item still decides the ending and credit.
- `prepare(level, signal)` loads a level and resolves when `pasReady` is sent.
- `attach(kind, provider)` connects an optional item and returns a function that disconnects it. An unknown kind throws.
- `tuckShop.counter`, `vending.pas.2` and `phone.pas.1080` are named positions for other items.
- The events are `pasReady`, `pasFailed`, `volunteerArrived`, `sessionStarted`, `sessionPaused`, `sessionEnded`, `phoneLifted`, `phoneReturned` and `spinSettled`.

`job-psych-study-participant` owns sign-up, the player's tasks, pay, credit records and the strange study. Until it exists, the player can read notices, sit and talk to people, but cannot take a slot. Milestone 5 adds a small hook in `connections.ts` so that a researcher can say that volunteers sign up ahead of time.

### What this item uses

- **Campus building registry.** Use `byFootprint('campus', '43250606')`, then pass the returned place ID to `levels(id)` and `entrances(id, level)`. Both return `unavailable` until the registry has loaded. Do not create a second record.
- **Campus room registry.** Add the four computer rooms, 1044, 1101, 3080 and the six teaching rooms to its PAS evidence, through its import tool. Each inferred position carries its reason. PAS washrooms 1048, 1105, 1225, 2005 and 2067 are already in its `owners.mjs`, so do not move them.
- **Room plates.** Its `attachFloor` already runs for every rendered room. None is drawn until the room registry has data. This item draws no plate of its own.
- **Academic corridor kit.** When installed, use its bench, cork board and 1970s finish through `fit` and `mount`. Until then, use this item's own with the same poses and IDs.
- **Classroom kit.** Until it is installed, the current furniture in 1229 and 1241 stays.
- **Teaching lab kit.** It should provide `mount('wash-bench')`, `mount('equipment-rack')` and `mount('instrument-cart')`. Until they exist, use local parts of the stated sizes.
- **Level of detail.** Use `registerPart`, `changePart`, `registerOpening` and `prepareViews`. Request an interior at 74 m and have it drawable by 60 m.
- **Damage model.** Use `bindOwner`, `registerPart`, `subscribe` and the repair calls. Each part starts at 100 condition points (CP). Screens, panes and the fridge door are glass, cabinets and racks are metal, seats are upholstery, desks are wood and the figures are plastic. A repair must be authorised by the part's owner and pass through `booked`, `working` and `finished`. A part at 0 CP also needs `replacement` and `clear`.
- **Door handling.** Interior leaves use the exported `interior(...)` in `mounts.ts`, not `bind`, which is for other doors. Send door positions through `request(key, revision, actor, serial, action)`. `access(read)` holds only one rule for the whole world, so Milestone 3 changes it to a list in which each rule returns `undefined` for doors it does not own. Only glass leaves can break today, so Milestone 6 adds timber and panel leaves to the breakage rule in `district.ts`.
- **Resident model.** Read with `get`, `resolve` and `current`. Write with `commit(producer, serial(producer) + 1, revisions, changes)`, read the revisions just before, and retry once on `stale`. A session never replaces a class, work shift or medical event. On a conflict, choose another resident before S − 60.
- **Navigation.** Call `plan(request, signal)`, then `next`, `advance` and `cancel` with the handle it returns.
- **Interaction arbitration and player activity.** Register the activity owner's rules, then one provider with `query`, `begin`, `hold`, `release` and `cancel` for the phone, slot button and notices, at priority 150. The lift keeps 180 and wins if both are in reach. The phone uses `policy: {duration: 0.30, on: 'crossing'}` and the slot button uses 0.25, so an early release cancels. Left click still uses the held item.
- **Game clock.** Register the study and room hours with `registerSchedule(owner, id, rules)`, using the `uw` calendar. IDs may use only letters, digits and `_ . : -`.
- **UW course timetable.** Use `roomAt(id, time)` and `bookings(id, from, until)` with registry room IDs for the six teaching rooms and 1237.
- **Bulletin boards.** Offer the waiting-room board to `campus-bulletin-boards-posters`. Until then, show notices for the next three filled slots.

### Existing code

Keep `psychology.ts` and every `psychology-*.ts` file in `src/`. Make only these changes:

1. In `lining` in `psychology.ts`, let the `door` callback return `closed` for the unused rooms listed in `rooms.ts`, and `open` everywhere else as now. Do not use `omit`: it also removes the frame, header, sight blocking and threshold. The 14 working leaves are added inside the open frames once `rooms.rendered` has fired.
2. In the same function, split the wall between `child` and `observe` into three pieces around the one-way window. Keep its thickness and total length.
3. Pass the loaded `Room` to this feature after `pasTeaching`, so its seats, blocks and barriers join the room's own lists.
4. Outside this folder, add only the named hooks: the access list and breakage rule in `door-handling`, `crowd.guests` in `crowd.ts` if absent, and the researcher's line in `connections.ts`.

No export, coordinate or level changes for these callers: `buildings.ts`, `interiors.ts`, `layout.ts`, `levels.ts`, `links.ts`, `room.ts`, `furniture.ts`, `faculty-plan.ts` and `campus.ts`. `skyway.ts` and `terrace.ts` depend only on the bridge link. The same holds for `tools/map.mjs`, `tools/psychology.mjs`, `tests/world.mjs`, the PAS parts of `academic`, `egress`, `registration-3d`, `sight`, `tabletops` and `teaching` in `tools/survey`, and both campus registries. Run `psychology`, `psychology-survey`, `hills`, `occlusion`, `environment`, `reconstruction` and `rooms` in `tests/`. None may be weakened. Rebuild no map or assembly asset. The feature starts with no save data, so older saves load unchanged.

## Coverage

There is one PAS building on the map, campus ID 43250606, in Waterloo. Kitchener has none. It keeps six teaching rooms with 270 places. This item adds 8 benches with 24 places, 2 hanging figures, one tuck shop, one vending position and one telephone. Rooms 1080, 1098, 1099 and 1237 get 16 + 14 + 4 + 42 = 76 places and 61 computers. The suite has 10 testing rooms, 3 supporting rooms and 6 waiting chairs.

The added objects are 81 desks and tables, 91 hard chairs and stools, 23 benches and soft seats, 76 screens and 24 special pieces, which is 295 in total. Desks and chairs have three wear variants in the ratio 60:30:10. No neighbouring desks share scratches. Notices and signs show only facts from the schedule.

## Art direction

Keep the current outside silhouette and its colours in `psychology-skin.ts`. This item adds no exterior ornament.

Inside, the public rooms use pale walls, brown terrazzo and buff brick from the corridor kit's 1970s finish, with orange and ochre fabric. Desks are grey or maple laminate. Research rooms have white walls, grey carpet and black instrument cases, with cables in a visible channel. Slot cabinets are plain charcoal with original symbols and no maker's name. Finance workstations show invented companies. Wear sits on seat fronts, desk edges and door handles.

All triangle, draw, memory and frame limits are chosen, not measured. Before adding anything, the Milestone 1 builder records today's values in the views of check 21.

| Triangles for each object | Count | L0 | L1 | L2 |
|---|---:|---:|---:|---:|
| Desks and tables | 81 | 600 | 240 | 60 |
| Hard chairs and stools | 91 | 2,000 | 700 | 180 |
| Benches and soft seats | 23 | 3,000 | 1,000 | 250 |
| Screens with computers | 76 | 900 | 300 | 70 |
| Special pieces | 24 | 5,000 | 1,600 | 400 |

All 295 objects together have 488,000, 167,340 and 41,910 triangles at the three levels. The largest single view is all of room 1237 at L0: 43 × 600 + 42 × 2,000 + 43 × 900 = 148,500 triangles. Draw repeated objects as instances. The 14 moving leaves are drawn separately and count toward the draw limit. Allow at most 48 added colour draws and 24 added shadow draws in any view.

Use one shared 2048² atlas with colour, normal and packed roughness maps, holding sixteen 512² cells, of which thirteen are used. At one byte per pixel, each map takes 2048² × 4/3 = 5.59 MB, or 16.78 MB for three. One 1024² screen atlas holds sixteen 256² cells, for twelve studies and four idle screens, in 1.40 MB, making 18.18 MB. Each cell has an 8-pixel border. Slot reels use the same atlas and move texture coordinates.

Switch detail only through the level-of-detail service. Lit screens stay lit at every level. Render each new asset under the standard rig beside the approved `bench` and `bay` in the [Art reference set](art-reference-set.md).

## Milestones

```json
[
  {
    "title": "Register the existing building and add test controls",
    "goal": "Keep the surveyed shell, teaching spaces, stairs, courtyard and bridge exactly. Register their rooms with evidence labels, record today's drawing costs, and deliver the check command, its scripted fixtures and its forced draws and load failures."
  },
  {
    "title": "Furnish the star stair and the lower student lounge",
    "goal": "Add the eight benches, two hanging figures, lounge 1080 with its working telephone, study room 1098 and printing room 1099, all usable and reachable with clear routes."
  },
  {
    "title": "Finish the shared rooms and closed doors",
    "goal": "Add the 42-place computer classroom 1237, the vending position and tuck shop 3080, with the first working leaf and the shared list of door access rules. Close every room without evidence, and confirm the walk from the lounge to Environment 2 both ways."
  },
  {
    "title": "Build the research suite and its equipment",
    "goal": "Furnish the waiting room, office, ten testing rooms and observation room, with 13 working leaves, session signs, one-way window and playable slot simulators, all open but idle."
  },
  {
    "title": "Run studies with resident volunteers",
    "goal": "Run the daily schedule with real residents who arrive, wait, are met, take part and leave. Add the seated-guest hook if it is still absent, the session assignments and the researcher's spoken line. Handle absence, lateness, interruption, time jumps and reloads, and publish each ending and its credit once."
  },
  {
    "title": "Finish damage, matching detail and the whole building",
    "goal": "Make every added part breakable and repairable, including timber and panel doors, match reduced detail to full detail, meet the performance limits and pass the complete coverage audit for all four floors."
  }
]
```

## Acceptance checks

Milestone 1 delivers `node tools/things/psychology-anthropology-sociology/check.mjs --case N --out DIR` and a capture adapter named `psychology-anthropology-sociology`, registered with `registerCapture`. The harness allows an adapter only `prepare(params, seed)`, `ready(name)`, `target(name)`, `observe(tick)` and `dispose()`. Mid-run actions are therefore `[tick, command, ...values]` rows in the case's fixture, which this feature's `update` runs. The commands are `clearPeople`, `placeActor`, `forceDraws`, `failLoad`, `holdLoad`, `releaseHeld`, `forceBooking` and `forceDetail`. Milestone 5 adds `forceSessions`. An unknown command fails the case. State is read through `walk.pas`, which exists only on localhost with `?qa`.

Each check runs one or more capture harness cases, which set the clock from `when`, chance from `seed`, weather from `sky` and the floor from `level`. Unless a check says otherwise, `when` is `2026-10-06T10:00:00-04:00`, a Tuesday, `sky` is Clear, people are cleared and the seed is 12345. A case lasts at most one hour, or 216,000 ticks at 60 a second, and `when` takes whole minutes, so split long checks into cases that start just before each recorded moment. Positions are world east, height and south in metres, then yaw and pitch in radians. "Normal view" is the player's own camera at pitch 0.19, recorded wherever a check says "stand". "Wide view" is a separate fixed harness camera, always with a 56° vertical field. Inputs are in simulation seconds.

1. Milestone 1. Stand at (−4.835, 6.18, 273.326), yaw −1.0969, facing the level 2 door. Record a wide view from (−92.112, 25, 351.409) looking at (−34.283, 10, 321.732). If a neighbouring building hides PAS there, raise the camera in 5 m steps and record the height used. Expect four offset floor outlines. `pasPlate(1)` to `pasPlate(4)` match the starting commit exactly. In the seven named test files, every test that passed before passes again.
2. Milestone 1. Load levels 1 and 2. Call `rooms()` and `places(level)`. Expect the six teaching rooms with their listed places, 270 in total. Take a normal view at (−7.4411, 2.143, 318.6397), yaw −1.4169, in 1241 and at (−18.1148, 2.143, 298.2654), yaw −1.0969, in 1229. Without published room data, expect no plate and no error. Then pass a test inventory of the six rooms to `attachFloor` and expect one 0.240 × 0.122 m plate for each. No label floats. Every room this item places outside those six is labelled `inferred`.
3. Milestone 1. No furniture exists yet, so the load is one test box. At 0 s start it with `holdLoad(1, 'geometry')`. Leave the area at 1 s, return at 2 s, then release the old result after the second `pasReady`. Repeat with `failLoad(1, 'geometry')`. Expect one box after the first run and none after the failure. In both, walk a scripted route over all 3 × 4 = 12 combinations of lower and upper star flights. All stay connected, and memory counts return to their first value after teardown.
4. Milestone 2. Stand at (−21.158, 2.143, 337.474), yaw −2.4606, facing the star. Record a wide view from (−33.992, 4.60, 328.885) looking at (−26.334, 4.00, 331.086). Expect eight benches with 24 places. Sweep a 0.35 m radius body along the foot of each lower flight and to both lounge doors on the −u side. No bench touches it, and 1.50 m of clear width remains. On desktop, fill the 24 places through `room.patrons`, then mark them `absent`. All 24 sit without overlap, then free their places.
5. Milestone 2. Stand at (−17.669, 2.143, 337.483), yaw 1.2108, in 1080. Record a wide view from (−17.717, 4.40, 337.171) looking at building point (47.30, −5.50), height 3.10 m. Count 6 desks, 6 computers, 2 couches, 4 armchairs, 1 table and 1 telephone, with 16 places. In 1098 count 8 monitors and 14 places. In 1099 count 4 computers and 2 printers. Clear `absent` on the entry at computer 1 at 0 s and set it at 10 s. The screen is lit at 9 s and at 309 s, and is dark at 311 s, because 10 + 300 = 310 s.
6. Milestone 2. Stand at (−17.345, 2.143, 341.814), yaw −1.0969, facing the telephone. Press E at 0 s for 0.05 s and expect no lift. Every later press except the refused one is held for 0.40 s. Press at 1.00 s and expect contact at 1.30 s and tone at 1.55 s. A press at 1.45 s, during the movement, is refused. Press at 3.00 s and expect the handset on its cradle at 3.30 s. Press at 5.00 s and wait. The tone starts at 5.55 s and changes to the off-hook signal at 25.55 s. Walk away: the handset returns beyond 0.90 m. Repeat with another person holding the handset and expect no change.
7. Milestone 2. Put the player at the star hub, building point (31.953, 7.191), height 3.906 m, looking up at pitch −0.38. Record a wide view from (−20.827, 8.00, 328.258) looking at (−26.334, 8.80, 331.086). Measure the lowest point of both figures. It is above 8.20 m, at least 4.29 m above the hub. Only the cables touch the ceiling at 9.887 m, nothing touches a light or rail, and neither form has a face or artist's mark.
8. Milestone 3. Stand at (−4.544, 2.143, 304.567), yaw −1.0969, in 1237. Record a wide view from building point (24.60, −24.40), height 4.40 m, looking at (16.00, −16.00), height 3.00 m. Count 42 student places and 43 computers. Route a 0.35 m body from each door to every place with all chairs tucked in, and require 42 successes out of 42 from both doors. The timetable has no data today, so use `forceBooking` at 10:30. At 10:30 the drop-in entries become `absent`.
9. Milestone 3. Stand at (−38.225, 10.075, 313.414), yaw 0.4739, outside 3080. Record a wide view from building point (15.00, 10.20), height 12.40 m, looking at (12.60, 7.80), height 11.00 m. At 10:00 the light is on and a volunteer sits behind the counter. In a second case at 15:01 the volunteer is `absent`, the door is closed and locked from outside, and the light is off. On level 2, sweep the vending position. It contains no geometry and leaves a 1.50 m route.
10. Milestone 3. Start at (−58.996, 6.197, 247.305), yaw −2.6624, on level 2 at the bridge. Hold W from 0 s until the player passes the bridge end at (−70.07, 222.01), within 40 s. Record the normal view throughout, and a wide view from (−45, 14, 230) looking at (−64, 7, 233.7). Repeat in the other direction, then in rain and in snow. The floor height never jumps by more than 0.05 m between frames, both doors work, and there is no loading screen. Then audit level 1 and print every unused room. Each has a closed door, no gap over 0.10 m and no number.
11. Milestone 4. No session exists before Milestone 5, so the suite is idle. Take normal views at (−20.006, 2.143, 310.136), yaw −1.0969, in the waiting room, at (−13.471, 2.143, 319.372), yaw −0.1317, in the brain-wave room, at (−26.034, 2.143, 306.484), yaw 2.9847, in the virtual reality room and at (−49.270, 2.143, 269.290), yaw 0.2383, in the eye-tracking room. Take a wide view from (−21.379, 4.20, 320.169) along yaw 0.4739, down the booth hallway. Compare every object with the room list. Position error is at most 0.02 m, and every seat is reachable by a 0.35 m body. The suite shows ten "Open" signs. Only 1101 and 1044 may have plates.
12. Milestone 4. Stand at (−11.037, 2.143, 326.944), yaw −1.9296, beside the stool of the middle slot cabinet, 0.74 m from its button. Force symbols 3, 3, 3, then 3, 3, 5, then 1, 4, 6. Press E at 0 s for 1.00 s. Contact is at 0.25 s, the reels stop at 1.45, 1.85 and 2.25 s, and the result is at 2.30 s. The display shows 100 − 1 + 50 = 149. A press at 1.50 s is refused, because its contact would come before the result. Press at 2.10 s for 0.40 s. Contact at 2.35 s is after the result, so one near miss starts, with its result at 2.35 + 2.05 = 4.40 s, leaving 148. Press at 5.00 s for 0.40 s and expect a loss and 147. A 0.10 s press at 8.00 s does nothing. The player's money never changes. Record a wide view from building point (31.80, −11.30), height 4.40 m, looking at (35.50, −7.40), height 3.10 m.
13. Milestone 4. In this item's light table set 400 lx for the children's room and 60 lx for the observation room. From (−49.654, 2.143, 262.406), yaw −2.8096, the window is a mirror, because 400/60 = 6.7 is at least 4. From (−52.510, 2.143, 262.972), yaw −3.0906, the children's room is visible. Set the observation room to 200 lx. The ratio is 2 and both sides see through. Shut a booth door on a body standing in the doorway. The leaf stops and opens again and the body is not moved through it.
14. Milestone 5. Run the schedule calculation for 6 October 2026 without loading people. Expect 47 filled slots: 31 in booths, 6 in `eye`, 1 in `child`, 1 in `eeg`, 2 in `slots` and 6 in `vr`. Exactly four are absent: `booth-2` at 09:30, `booth-1` at 11:00, `eye` at 12:30 and `vr` at 14:00. While there is no child body the `child` slot is `closed`, so 42 finish, and later 43. For `2026-10-06|booth-3|10:30` the first draw is 0.0859 and the absence draw is 0.3489, each within 0.0001. Expect zero slots on Saturday 3 October and on Tuesday 13 October, which is in reading week.
15. Milestone 5. Stand at (−20.006, 2.143, 310.136), yaw −1.0969, in the waiting room at 10:23. Force `booth-3` at 10:30 only, study "Colour words", arrival draw 0.5. The volunteer enters the waiting room at 10:30 − (1 + 4 × 0.5) = 10:27 and sits. The researcher greets them at 10:30. Record a harness follow camera on the volunteer and a wide view from (−21.379, 4.20, 320.169), yaw 0.4739. The door closes with both inside by 10:32, the task runs to 10:56, the door opens at 10:59 and the session finishes at 11:00. The volunteer never appears or vanishes in view. One ending is published, with 0.5 credit.
16. Milestone 5. Repeat check 15 with the volunteer forced absent. The researcher leaves reception at 10:40 and the ending is `absent` with no credit. Repeat with arrival at 10:40 exactly. The session runs and ends at 11:00. Repeat with the researcher held outside until 10:46. At 10:45 the ending is `researcherLate` and the volunteer has 0.5 credit.
17. Milestone 5. With `booth-3` running at 10:40, put the player at (−18.370, 2.143, 326.019), yaw 2.0447. Look through the strip for 15 s. Nothing changes. Open the door and step to (−16.857, 325.243). From the moment of crossing, the researcher turns at 0.5 s and speaks at 1.0 s, and the session pauses at 10 s. Leave at 20 s. The task resumes and ends 10 s later than planned. Replay and stay inside. The session is `interrupted` at 30 s with one credit event, and the researcher holds one `direct` observation of the player. In a third run, save at 15 s and start another case from that save. One session and one credit exist.
18. Milestone 5. At 13:05 on 6 October load the suite with residents. Six sessions are running: `booth-1`, `booth-3`, `booth-5`, `slots`, `vr` and `eeg`, which began at 12:00. The `child` slot is `closed`. Expect 6 researchers and 6 volunteers, all in `crowd.selected`. Once a child body exists, expect seven sessions, with 7 of each and 1 child. Each has a home and a normal schedule in the resident model, and none is in two places. Pin the `game-clock` to 13:45. `booth-1`, `booth-3`, `booth-5` and `eeg` ended at 13:30 and publish once each, as does `child` once it can run. `slots` and `vr` run until 14:00. The 13:30 sessions in `booth-1`, `booth-4` and `booth-5` appear at their 15-minute step.
19. Milestone 6. In 1080 at (−17.669, 2.143, 337.483) apply 20 points of blunt damage to a monitor's glass at 0 s. The loss is 20 × 5 = 100 CP, so it breaks and goes dark, and the desk and chair still work. Break the `booth-3` door during a forced session. The session ends once and the room is `closed` to the next study. Reload, and both stay broken. Book, work and finish an owner-authorised repair on each, with `replacement` and `clear` true. Both rooms work again. Cut both cables of one figure with nobody beneath. It falls once and the other stays up.
20. Milestone 6. Use the views of checks 4, 5, 8, 11 and 12, and one exterior view through the level 2 glass at (−4.835, 6.18, 273.326). In each, force L0, then each reduced level at the distance where the service would choose it, with the same frozen people, light and exposure. No pixel differs by more than 1/255 in any channel, and silhouettes match exactly.
21. Milestone 6. On Ralph at 1920 × 1080, use the views of checks 8 and 11, then walk from the star to `booth-5` at 13:05 with the day's sessions. Read `walk.info()` directly after each render, with this feature on and off in paired runs. The feature adds at most 148,500 triangles in 1237, 48 colour draws and 24 shadow draws in any view. Outside the harness, which replaces the browser's clock, record 600 live frame intervals from `requestAnimationFrame` in each run. The 95th percentile with the feature is at most 1.0 ms above its paired control. New texture memory is at most 18.18 MB.
22. Milestone 6. Run the coverage audit on all four floors. Expect every count in the Coverage section and 12 studies. Every room is used, a corridor, stair or washroom, or closed. Record a normal view on level 4 at stair A. Record the wide view of check 1 at 13:05 and at 23:00. At 23:00 the research rooms are dark, their 13 leaves are locked, the computer rooms are lit, and no session exists. Every bench and research asset has its comparison render beside `bench` and `bay`.

## Out of scope

- `job-psych-study-participant`: study sign-up, the player's own tasks, pay and the credit record.
- `classroom-kit`: furniture in 1229 and 1241. `lecture-hall-kit`: seating in 2083.
- `uw-course-timetable`: who attends each class.
- `campus-room-registry` and `room-plates`: numbers and plates. `campus-wayfinding-signs`: direction signs.
- `campus-vending-microwaves`: vending machines. `commercial-washrooms`: washroom fittings. `building-elevators`: the lift.
- `environment-1-and-2`: everything beyond the bridge.
- `building-access-hours`: entrance hours. Phone items: dialling and calls.
- `sit-anywhere`: general sitting rules. `interior-daylight`: any new daylight opening.
- Upper-floor offices and the locked annexe have no public interior evidence and stay closed.
