# Bluevale Collegiate Institute

## Summary

Build Bluevale Collegiate Institute, the public high school at 80 Bluevale Street North in Waterloo, at its real position and shape. The brown brick building from 1972 has a three-storey classroom block, a glazed entrance, a stage tower, gyms, shops and a low wing added in 2010. Its grounds hold a track, football and soccer fields, four tennis courts, a fitness park, two parking lots and the places where school buses load. The player can walk the whole site at any time and can enter the front foyer during office hours. No floor plan was found, so every room beyond the foyer stays closed. The school is about 2.2 kilometres outside today's game boundary, so it is first built and judged on an inspection page and appears in the normal game when world streaming supplies its map cell.

## References

All sources were opened on 24 December 2026 unless the table says otherwise. The date column gives the date of the content.

| Source | Date | What it shows |
|---|---|---|
| [City of Waterloo building outline 27126](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query?objectIds=27126&outFields=*&outSR=4326&f=json) | updated 22 November 2022 | The outside line of the building, 9,182 m² |
| [City aerial archive](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer) | 2009, August 2023, spring 2026 | Roof parts, paving, fields, lots and the apron. Pixels are 12, 7 and 10 centimetres |
| [Front panorama by Tabercil](https://commons.wikimedia.org/wiki/File:Bluevale_Collegiate_Waterloo_pano.jpg) | uploaded 4 May 2009, CC BY-SA 3.0 | The whole street front, its brick, windows, entrance and signs. It is evidence only and never becomes a texture |
| [Grounds, way 140174681](https://www.openstreetmap.org/way/140174681) | version 9, 13 December 2025 | The site line, address, operator and opening date of 1 September 1972 |
| [Building, way 67790558](https://www.openstreetmap.org/way/67790558) | version 6, 11 April 2021 | Three storeys. Its older outline is not used |
| [Track, relation 6666646](https://www.openstreetmap.org/relation/6666646) | read 24 December 2026 | Inner and outer lines of the running track, unlit |
| [Fitness park, way 929088319](https://www.openstreetmap.org/way/929088319) | read 24 December 2026 | "Bluevale's Free Inclusive Training Park" |
| [Wikipedia article](https://en.wikipedia.org/wiki/Bluevale_Collegiate_Institute) | read 24 December 2026 | Opened in 1972; public; about 1,240 students in 2019–20 |
| [School profile](https://bci.wrdsb.ca/files/2018/09/BCI-School-Profile.pdf) | September 2018 | Three gyms, two playing fields, four tennis courts, track, shops, labs and the 2010 wing |
| [Bell times](https://bci.wrdsb.ca/files/2019/04/Bluevale-Bell-Times.pdf) | April 2019 | The four periods, lunch and the Tuesday order |
| [First-day page](https://bci.wrdsb.ca/2026/08/24/first-day-of-school-information-september-8th-2026/) | 24 August 2026 | School still runs 8:15 to 14:25, and some students come by school bus |
| [School board calendar](https://schools.wrdsb.ca/school-year-information/calendars-and-important-dates/) | 2026–27 | First and last days, holidays, breaks and staff days |
| [Board facts page](https://www.best4schoolboard.com/schools/bluevale-ci) | 2024–25 | 1,115 students, 1,389 places, the one-storey addition of 2010, and the elevator and ramps of 2011–12 |
| [NRCan elevation service](https://geogratis.gc.ca/services/elevation/cdem/altitude) | read 24 December 2026 | Ground height in whole metres only |

The sources disagree in five places, and this spec settles each one:

- **Rooms in the 2010 wing.** The profile says 18 classrooms, the board facts page says 16 and the city permit says 17. No room count is shown outside, so this item states none.
- **Track surface.** One school source calls it a Tartan track. All three aerials show tan granular material, so it is granular.
- **School hours.** The register has 8:30 to 15:00, which is a guess for all schools. The school's own 8:15 to 14:25 is used.
- **Building line.** The OpenStreetMap line comes from older federal data. The city's line is newer and is used.
- **Bus loop.** The item asks for one, but no map, aerial or school page shows a separate loop. The solution is described under "Buses".

No floor plan, measured height, rear photograph or ground-level photograph newer than 2009 was found. Values that depend on them are marked as inferred or chosen.

## Player experience

The player walks up Bluevale Street and sees a long brick building behind pines and lawn. The classroom block leans out over its own ground floor. To the right a blank brick hall and a taller windowless tower stand over a low glass entrance. A light blue panel says "Bluevale Collegiate, Home of the Knights".

Up close, brick piers cast shadows across the ground-floor windows and folded cafeteria tables stand behind the entrance glass. On a school day between 7:30 and 15:30 the accessible door opens, and the player can step into the foyer, read the plates and find the inner doors shut.

Round the back the site opens up. The player can jog the track, cut across the soccer field, shoot over the tennis nets, try the fitness park or sit on the stone ring of the outdoor classroom. The place follows the school day, with buses before 8:15 and after 14:25 and quiet lots on a Saturday. At night only a few door lights and windows show, and the unlit track lies black beyond.

## Behaviour and numbers

### Position and evidence

Positions are game metres written as (east, south): `east = (longitude + 80.542) × 80,920` and `south = (43.47 − latitude) × 111,110`. North is therefore negative. Yaw is `atan2(−dx, −dz)` from camera to target, and a positive pitch looks down. Both are in radians.

"Observed" means read from a map, aerial or photograph. "Photo estimate" means scaled from brick courses or doors in the 2009 panorama, with an error of up to 1.00 metre in height and 0.30 metres in small parts. "Inferred" means worked out from a source. "Chosen" means decided here, with the reason given.

The building line has 65 points. The first point also closes the line. Its area is 9,182 m² and its perimeter is 604.0 metres.

| Points | Positions |
|---|---|
| 0–7 | (3355.32, −540.08) (3352.37, −546.04) (3351.19, −545.45) (3349.56, −548.74) (3352.67, −550.28) (3352.08, −551.46) (3351.39, −552.86) (3346.63, −562.45) |
| 8–15 | (3343.88, −568.01) (3349.27, −570.69) (3347.96, −573.33) (3379.96, −589.19) (3377.84, −593.48) (3378.99, −594.05) (3380.59, −594.85) (3384.41, −596.74) |
| 16–23 | (3390.64, −599.83) (3391.25, −598.62) (3391.85, −597.40) (3394.23, −598.58) (3393.91, −599.23) (3394.86, −599.70) (3398.63, −601.57) (3398.96, −600.91) |
| 24–31 | (3399.02, −600.79) (3400.23, −601.39) (3446.39, −624.27) (3446.88, −623.28) (3447.94, −623.80) (3453.87, −611.84) (3454.66, −612.23) (3463.12, −595.18) |
| 32–39 | (3462.20, −594.72) (3463.64, −591.81) (3467.92, −583.19) (3466.77, −582.62) (3467.19, −581.76) (3415.99, −556.38) (3415.09, −558.19) (3413.77, −557.54) |
| 40–47 | (3407.62, −554.49) (3406.38, −556.99) (3405.09, −556.36) (3403.51, −559.56) (3406.19, −560.88) (3404.31, −564.68) (3395.39, −560.26) (3397.27, −556.48) |
| 48–55 | (3398.58, −557.13) (3417.06, −519.83) (3398.47, −510.61) (3400.46, −506.61) (3401.31, −504.89) (3400.66, −504.57) (3401.27, −503.34) (3401.62, −502.63) |
| 56–64 | (3403.09, −499.67) (3413.23, −479.21) (3430.96, −443.45) (3407.63, −431.88) (3380.85, −485.89) (3378.51, −484.73) (3362.95, −516.12) (3352.26, −537.68) (3355.67, −539.37) |

"Wall 25→26" below means the wall between those two points.

### The parts of the building

Roof corners come from the 2026 aerial and are within about 1 metre. The building line always wins where the two differ. Heights are above the ground at the front doors.

| Part | Where | Top | Basis for the height |
|---|---|---:|---|
| Classroom block | Points 17 to 39, three storeys | 14.1 m | 207.8 brick courses × 0.0667 m = 13.86, plus 0.28 of metal edge |
| Hall | (3356.4, −578.4) (3390.6, −595.2) (3400.8, −563.5) (3395.4, −559.9) (3386.4, −551.5) (3380.4, −562.9) (3366.0, −556.9) | 8.8 m | 127.6 courses = 8.51, plus 0.31 of coping |
| Stage tower | (3351.0, −572.4) (3358.2, −576.0) (3366.0, −557.5) (3359.4, −553.9) | 12.4 m | 87.2 courses = 5.82 above the low block's edge, with 0.33 hidden and 0.07 of metal |
| Low west block | From point 10 for 10 m along wall 10→11, and back to points 5 to 9 | 6.2 m | 90.8 courses = 6.05, plus 0.12 of metal |
| Entrance | Points 11 to 16 | 4.1 m | Photo estimate |
| Large gym | (3368.4, −544.9) (3397.8, −557.5) (3416.2, −520.4) (3388.2, −506.7) | 8.8 m | Chosen to match the hall, because the aerial shows no strong shadow step between them |
| Shops strip | (3351.6, −538.4) (3368.4, −544.9) (3391.2, −498.9) (3375.0, −491.1) | 5.2 m | Chosen as one tall workshop storey |
| South wing, 2010 | Points 56 to 60 and north to the link at (3395, −507) | 4.8 m | Chosen for one storey with a parapet, because the permit says one storey |

A course is one brick and one joint, 66.7 millimetres. These heights may be wrong by 1.00 metre, because the ground line is partly hidden.

The classroom block has a raised roof spine from (3409.2, −581.4) to (3447.6, −598.7), 1.2 metres high, and a raised bar at each end: (3397.2, −588.6) (3404.4, −591.6) (3415.8, −568.9) (3408.6, −565.9) on the west and (3441.6, −611.3) (3448.8, −613.7) (3460.2, −590.4) (3453.6, −586.8) on the east. The bars rise 1.8 metres and slope down in glass and ribbed brown metal at their street ends. Both rises are photo estimates. A brick chimney 1.6 metres square and 2.5 metres above the roof stands behind the west bar at (3408, −568), which is inferred from the panorama. The cooling tower stands at (3375.6, −554.1).

The south wing has five sunken roof wells for machines at (3394.8, −487.1), (3400.2, −475.8), (3402.8, −470.2), (3408.0, −460.5) and (3410.7, −454.7). Each is 4 by 3 metres and 1.0 metre deep, which is chosen to hide a unit from the ground.

### The street front

**Classroom wall 25→26** is 51.52 metres long. It has 12 bays of 4.29 metres. The panorama shows ten, and pines hide the other two, which are inferred.

| Level | Height above ground | What it has |
|---|---|---|
| Third floor | 8.0 to 14.1 m | Stands 1.20 m forward of the floor below. Each bay has two narrow windows, glass from 10.3 to 12.3 m, a grey panel above to 13.8 m and one pale notched concrete sill under the pair |
| Second floor | 5.0 to 8.0 m | Set back. Paired narrow windows from 6.3 to 7.7 m, grey panels below them and brick piers between |
| Concrete band | 3.9 to 5.0 m | Pale, plain and continuous |
| Ground floor | 0 to 3.9 m | Deep brick piers at every bay, narrow windows from 1.2 to 3.2 m and a pale concrete base 0.30 m high |

The 1.20 metre overhang, 0.55 metre window width and 1.10 metre spacing within a pair are photo estimates. The city line follows the outermost wall, so the floors below step inward from it.

The rear wall 36→37 has no photograph. Use the same 4.29 metre bays with one flat plane, paired windows and no overhang. That is inferred and recorded as a gap. The two stair ends, walls 27→31 and 21→25, have dark ribbed metal panels, sloped glass and a white rounded canopy over a recessed door, as seen in the panorama.

**The entrance** stands 4.79 metres in front of the hall and is 14.29 metres wide, both measured from the outline. Dark brown framed glass runs from the floor to 2.4 metres. A white half-round fascia with horizontal ribs runs above it from 2.4 to 3.1 metres. Brick continues to 4.1 metres. The glass is divided from each end as a fixed light of 1.18 metres and then a door bay of 2.04 metres, with four middle bays of 1.96 metres between them: 2 × 1.18 + 2 × 2.04 + 4 × 1.96 = 14.28. This puts the middle of each door 2.20 metres from its end, where the table below has it. The bay widths are photo estimates. The plywood panel in the 2009 photograph was a temporary repair and is left out.

**The hall wall 10→11** is 35.71 metres long. The west 10 metres belong to the low block. Six brick piers, 0.80 metres wide and 0.35 metres deep, divide the rest, each with a pale concrete cap. The pier sizes are photo estimates.

**Fixed signs.** A light blue panel, 3.4 by 1.9 metres, is centred 4.4 metres up at (3352.7, −575.7). It reads "BLUEVALE COLLEGIATE" in white slab letters with a dark shadow, over "HOME OF THE KNIGHTS". White numerals "80", 0.33 metres tall, are centred 5.7 metres up at (3349.4, −574.0). Sizes are photo estimates.

**The letter board** stands at (3366.0, −605.7), facing the street with its long side parallel to wall 10→11. It is 5.1 metres wide and 2.3 metres high on six short concrete feet. A maroon header reads "BLUEVALE COLLEGIATE", a white middle panel holds three rows of 24 characters, blue sloped sides carry an original knight shield and a maroon base reads "HOME OF THE KNIGHTS". The sizes are photo estimates and the row length is chosen. The default rows are:

| Period | Rows |
|---|---|
| School days | "WELCOME KNIGHTS" / "SCHOOL DAY 8 15 TO 2 25" / "VISITORS TO THE OFFICE" |
| 21 December to 1 January | "HAPPY HOLIDAYS" / "SCHOOL RESUMES JAN 4" / "" |
| 15 to 19 March | "MARCH BREAK" / "SCHOOL RESUMES MAR 22" / "" |
| July and August | "HAVE A SAFE SUMMER" / "SEE YOU IN SEPTEMBER" / "" |

The messages are chosen. Weekends and single closed days keep the school-day rows. In later years the resume date comes from that year's calendar.

**The flagpole** is white, 7.7 metres high, at (3368.5, −600.8), with a Canadian flag. Its height is a photo estimate.

### Doors

| Door | Position | Kind | Basis |
|---|---|---|---|
| `front-east` | (3388.67, −598.85) | Glazed pair, 1.80 m clear, push button | Observed. The accessible sign is on this door |
| `front-west` | (3379.81, −594.46) | Glazed pair, 1.80 m clear, exit only | Observed; exit-only use is chosen |
| `stair-west` | (3396.75, −600.64) | Brown steel pair | Observed, about 1 m |
| `stair-east` | (3450.90, −617.80) | Brown steel pair | Observed, about 2 m |
| `ramp-west` | (3353.85, −543.06) | Steel, at the ramps | Inferred from the ramps |
| `shops` | (3357.60, −526.90) | Overhead, 3.60 m wide and 3.60 m high | Inferred from the auto shop and the lot beside it |
| `wing-west` | (3394.24, −458.89) | Steel pair | Inferred |
| `wing-east` | (3422.10, −461.33) | Steel pair | Inferred |
| `yard` | (3441.59, −569.07) | Steel pair | Inferred from the path to it |
| `gym-east` | (3407.82, −538.48) | Steel pair | Inferred |

Only `front-east` lets the player in. All other doors stay locked from outside. The exact places of the eight other doors are recorded as gaps.

`exterior-door-family` accepts only the sizes in its `fit.ts`. The two front doors use its `lobby` role at 1.80 metres wide and 2.284 metres high, which fits under the 2.4 metre glass and has the push-button operator. The family has no steel pair, its single service leaf is exactly 1.00 by 2.144 metres, and its overhead door is exactly 2.1336 metres high. The other eight doors never open, so this item models them as fixed closed leaves with their own collision and damage part, and does not bind them to the family. Steel pairs are 1.80 by 2.13 metres and `ramp-west` is a single leaf of 1.00 by 2.13 metres, both chosen.

`bind(owner, revision, cuts)` returns `ready` and `release`. Send both front doors in one call with a rising revision, and lock them with `schedule(key, locked)`. The family always lets a person on the inside out. It also saves its doors and owns their damage and repair, so this item must not register those two doors again. Move an inferred door along its wall, by at most 2.0 metres, where it would hit a window or pier.

### The foyer

The foyer fills the glass projection: 14.29 by 4.79 metres, or 68.4 m². The panorama shows folded cafeteria tables, stacked chairs and a brick wall behind the glass. Following `landmark-interior-standard`, only what the glass shows and closed doors are built, all marked inferred.

It has a 3.00 metre ceiling, which clears the 2.4 metre glass and fits under the 4.1 metre roof. The floor is dark red-brown tile, the back wall is the same brick as outside, and there is a mat 3.0 by 1.8 metres inside each door. Three folded tables and two stacks of eight chairs stand by the west half of the back wall. The inner doors are centred 6.0 and 9.5 metres from the west end of that wall, and the furniture stays in the first 4.5 metres. A bench 2.4 metres long stands in the middle. A path at least 1.80 metres wide joins the two front doors. Finishes and counts are chosen from the view through the glass.

The back wall has two closed pairs of inner doors with frosted glass. The sources do not name the rooms behind them, so their plates read "Office" and "Students and staff only", which is chosen. Plates are 200 by 150 by 6 millimetres, centred 1.50 metres up. They are small signs made by this item, because `room-plates` serves only surveyed campus rooms. The office door has an intercom. Pressing E there on a school day between 7:30 and 15:30 plays one fixed line, "The office will be with you shortly", with a caption. It never opens a way inside.

### The school day

The school day runs from 8:15 to 14:25.

| Time | Monday, Wednesday to Friday | Tuesday |
|---|---|---|
| 8:15–9:30 | Period A | Period A |
| 9:35–10:50 | Period B | Period B |
| 10:50–11:50 | Lunch | Lunch |
| 11:50–13:05 | Period C | Period D |
| 13:10–14:25 | Period D | Period C |

The five minutes before the second and fourth periods are travel time. The front office is open 7:30 to 15:30. On Tuesday 8 September 2026 grades 10 to 12 start at 11:50, but the bells stay the same.

School is in session from 8 September 2026 to 28 June 2027 on weekdays, except these 23 dates: 12 and 26 October; 21 to 25 and 28 to 31 December; 1 January; 3 and 15 February; 15 to 19 March; 26 and 29 March; 23 April; and 24 May. The 50 weekdays from 29 June to 6 September 2027 are closed too, which makes 73 dated closures. For years with no published calendar, use a chosen rule and mark its dates inferred: open from the Tuesday after Labour Day to the last weekday before 29 June, with two weeks from the Monday on or after 20 December, the week of the third Monday of March, and Ontario's holidays closed.

A bell sounds at each period start and end: 8:15, 9:30, 9:35, 10:50, 11:50, 13:05, 13:10 and 14:25. That is 8 bells a day. Each lasts 3.0 seconds and comes from two outdoor horns, on the rear wall at (3430.0, −563.3) and the gym's east wall at (3411.0, −532.0), 4.0 metres up. Bell sound and horns are chosen, because no source describes them. The tone is made for this project.

`audio-system` has no decibel units. Register each horn with `r` 10 and `R` 120, both in metres. Its level then falls as 10 ÷ distance, fades over the last 30 metres and is silent at 120. Set `gain` by ear against the existing outdoor sounds and record the value; 62 dB(A) at 10 metres is only a mixing target. `start()` returns false when sound is closed or not loaded, and a missed bell is not played later.

`subtitles-and-captions` gives the `bell` category a bicycle-bell text by default. Add one text key for the school bell and one for the intercom line to `src/things/localized-text-system/messages.ts`, and pass them. Both horns share one `eventId`, so one caption appears.

Window light follows the day. From 7:00 to 17:00 on school days, 85 percent of classroom windows are lit. From 17:00 to 22:00, 20 percent are lit for cleaners and clubs. At other times only the stairs and foyer are lit, at 10 percent. The same seed always lights the same windows. These levels are chosen. Window glow is this item's own material, and no real light is cast by it. Door lights at the ten doors use `night-light-rendering` with `gate: 'automatic'`, so they come on at dusk. That service takes candela, not lumens. Each is a downward light of 573 candela (1,800 lumens ÷ π), 3,000 kelvin and an 8 metre range, chosen to light a doorstep and not the lawn.

### Buses

**The apron.** The 2026 aerial shows a paved strip along the school's kerb of Bluevale Street, from (3354.2, −613.9) to (3455.2, −664.3). It is 112.88 metres long and 4.5 metres wide. It takes eight buses of 12 metres with gaps of 2 metres: 8 × 12 + 7 × 2 = 110 metres, leaving 2.88 metres, or 1.44 at each end. Buses point northeast, so their right-hand doors open on the school side. The bus centres are:

| Berth | Position | Berth | Position |
|---|---|---|---|
| 1 | (3360.9, −617.2) | 5 | (3411.0, −642.2) |
| 2 | (3373.4, −623.5) | 6 | (3423.5, −648.5) |
| 3 | (3385.9, −629.7) | 7 | (3436.0, −654.7) |
| 4 | (3398.4, −636.0) | 8 | (3448.5, −661.0) |

**The loop.** Buses that must turn round use the northeast lot. They enter at (3526.1, −695.2) and pass (3521.0, −657.3), (3490.0, −638.4), (3480.3, −625.8), (3485.0, −610.0), (3505.2, −606.8), (3536.9, −626.0), (3568.3, −641.8), (3560.3, −659.2) and (3547.7, −676.9), then return to the entrance. This is 268.8 metres. The west side has two spare berths beside the building: 2 × 12 + 3 = 27 metres in a lane 37.9 metres long. This keeps bus doors on the building side.

The apron and the lot are observed. Their use by buses is inferred. Milestone 5 tests the loop with a box 12.0 metres long and 2.6 metres wide on a bus steering path of at most 13.5 metres outer radius, a chosen size for a full-length school bus. If the box crosses a kerb, stall or pole, adjust the path within the paving. If it still does not fit, `buses()` returns the loop as `closed` for full-length buses, all buses use the apron, and the report records it.

Bus times are chosen around the bells. Buses arrive from 7:50 and leave by 8:12, and return from 14:10 and leave at 14:35. Without `school-buses` the apron is empty at those times.

### Grounds and fields

The site is 80,427 m² inside this line: (3339.88, −369.47) (3327.45, −599.55) (3412.51, −639.37) (3529.33, −697.23) (3589.35, −649.35) (3658.19, −646.33) (3668.34, −611.98) (3634.75, −514.28) (3618.71, −443.67) (3478.48, −375.83).

| Place | Position and size | Details |
|---|---|---|
| Running track | Outer line way 67790567, inner line way 449293059, from the OpenStreetMap data | Tan granular. The inner line is 399.1 m round. The mean width is 5.1 m, with a straight spur at the northwest |
| Football field | (3586.49, −582.09) (3642.44, −562.04) (3608.17, −467.15) (3552.21, −487.23) | Grass, 59.4 by 100.9 m, goalposts at (3614.0, −573.4) and (3580.3, −478.0) |
| Soccer field | (3528.66, −541.37) (3472.96, −562.35) (3440.10, −475.71) (3495.79, −454.73) | Grass, 59.5 by 92.7 m, goals at (3497.4, −552.0) and (3459.4, −466.1) |
| Long jump | Runways (3494.5, −568.3) to (3522.3, −581.6) and (3503.3, −563.9) to (3530.6, −577.8) | Sand pits at (3526.1, −583.5), (3533.7, −578.7) and (3500.2, −562.3) |
| Old ball diamond | (3450.12, −396.83) (3457.06, −395.53) (3473.56, −430.78) (3443.52, −440.48) (3429.72, −431.43) | Nearly all grass in 2026. Keep only a faint worn arc and no bases |
| Tennis courts | Four of 23.9 by 11.2 m on one pad (3400.48, −395.95) (3372.97, −452.04) (3340.83, −436.38) (3368.34, −380.30) | Fenced asphalt. Court centres are (3360.5, −437.1), (3367.3, −423.1), (3374.0, −409.1) and (3380.8, −395.1) |
| Fitness park | (3410.40, −405.55) (3417.45, −391.91) (3433.95, −400.17) (3426.98, −413.81) | 284 m² of black rubber, concrete edge, eight dark steel stations |
| Outdoor classroom | Ring of 12 pale stones about (3426.0, −543.1), radius 5.0 m | Planted bed at (3436.2, −556.9) |
| Back court | Asphalt between the south wing and the soccer field | Yellow four-square at (3427.0, −437.3) and (3413.5, −430.8), sprint lanes from (3419.0, −474.1) to (3432.0, −453.2) |
| Bike rack | (3432.37, −405.46) | 15 bikes, no roof |

No field or court has lights. Stones and fitness stations are counted from the aerial, within two. Station types are chosen: two pull-up frames, two dip bars, one bench, one balance beam, one hand cycle and one leg press. Tennis nets stay up from 15 April to 31 October and are removed for winter, which is chosen from local frost dates. Fences round the courts are 3.0 metres high, a common tennis fence size and chosen, with an unlocked gate 1.20 metres wide on the east side of each pair.

**Lots.** The west lot is (3336.50, −539.97) (3341.86, −447.66) (3345.01, −442.64) (3385.03, −463.36) (3346.27, −543.74), 2,633 m². Its driveway runs from (3324.68, −627.47) through (3332.34, −600.38), (3335.55, −543.56) and (3348.45, −527.77) to (3377.23, −468.31). The northeast lot is (3594.15, −642.65) (3546.57, −677.82) (3462.43, −636.37) (3486.38, −588.96), 5,663 m². It has one vehicle entrance, two double rows of stalls and hatched corners.

**Walks.** Three concrete walks lead from the street: (3374.1, −620.4) to (3379.3, −608.3), (3401.9, −635.1) to (3395.4, −608.3), and (3434.4, −649.8) to (3437.0, −629.9) with steps by the street. A paver walk 3.0 metres wide passes the front doors, edged by 18 pale stone blocks. A path 2.5 metres wide runs from the northeast lot behind the school through (3491.36, −600.77), (3460.45, −578.45), (3452.11, −561.32) and (3422.19, −522.84). A lit path joins the south side at (3461.95, −371.75), (3418.89, −431.97), (3394.16, −435.86) and (3377.23, −468.31). Path widths and the stone count are read from the aerial and panorama to within 20 percent.

**Slope.** The site falls about 9 metres, from 339 metres above sea level at the tennis courts to 330 at the east side of the track. Other points are 336 at the front doors, 335 at the west side of the northeast lot, 338 in the west lot, 337 in the back court, 336 on the soccer field and 332 on the football field. These heights are whole metres and only guide the inspection page. `src/height.ts` returns 0 this far out, so the page must supply its own height function and ground pages. `city-terrain-elevation` replaces them later. Ramps at the west side, between (3339.6, −551.5) and (3349.8, −543.0), rise at no more than 6 percent.

### Use by the player

- **Walking** is never blocked on the grounds. No gate closes at night.
- **Running** works on every surface with that surface's own footsteps. At the normal walk of 1.93 metres per second, one lap of the inner line takes 399.1 ÷ 1.93 = 206.8 seconds.
- **Fields and courts** give their position, size and direction through `fields()`. Rules, balls and scores belong to `sports-rules` and the sports items.
- **Benches and stones** offer `sit` at seats 0.45 metres high. Fitness stations offer places to stand and hold for `playground-play`. Until that is installed they are solid objects only.

### Collisions and damage

Walls, piers, stones, posts and fences are solid. A person slides along them. A car stops and takes damage by its own rules. A ball bounces off brick with 0.55 of its speed and off chain-link with 0.20, both chosen for a hard wall and a loose net. Tennis nets and fence mesh bend by up to 0.15 metres and spring back.

Damage uses `damage-model`. Each window pane, fixed door leaf, sign face, fence panel and light is a separate part. Every part there starts with 100 condition points, and a hit is a dose multiplied by the material's ratio: 5 for tempered glass, 1 for wood and plastic, one half for metal and one quarter for brick, concrete and stone. A dose of 20 therefore breaks one tempered pane and leaves the next one whole, and takes 5 points from brick.

Repair uses the same service, with this item as the authorised owner. Call `beginRepair` when a pane breaks. After 4 hours `advanceRepair` moves it to `covered`, which this item draws as a plywood board. At 9:00 on the second following weekday move it to `working` and call `finishRepair` with `replacement: true` and `clear: true`. Both times are chosen as a school repair crew's pace.

## States and edge cases

- **Site states.** `session(time)` returns `closed`, `before`, `class`, `travel`, `lunch` or `after`. `before` runs from 7:30 to 8:15 and `after` from 14:25 to 15:30. The answer always comes from the clock, so it is right after a reload or time skip.
- **A time skip over bells.** Bells passed during a skip do not ring. Only a bell crossed at normal speed plays. `game-clock` sends each crossed event first and the receipt after it, so the listener holds the events and rings only when the receipt's reason is `tick`. Subscribe once, under this item's name. A pinned clock changes the shown time but sends no events, so no bell can ring while the clock is pinned.
- **Snow days.** A closure sent by `closures-and-snow-days` makes the whole date `closed` within one update. If only buses are cancelled, school stays open and `buses()` returns no service.
- **Inside at closing.** At 15:30 `front-east` locks from outside. The way out always works. Foyer light falls to 10 percent at 16:00. The player is never moved.
- **Two people at a door.** The person already in the doorway goes first. The player is never forced to wait. The 1.20 metre wait for a resident is a chosen rule for the later people items, because `door-handling` has no such queue today.
- **A blocked door.** A leaf that touches a person, chair or body stops and waits. It never pushes anyone through a wall. The push button is ignored while the door is locked.
- **Late or failed foyer.** The foyer is requested at 74 metres and must be ready by 60. If it fails, the shell stays, the glass is frosted and the door is locked. New attempts begin 5 seconds after the first failure, 30 seconds after the second, and then when the player leaves the 74 metre range and returns. If the player leaves while it loads, the request is cancelled and a late result is released. `update` catches these errors, because an error that escapes would remove this item and all that depends on it.
- **An error at startup.** Any error thrown by `setup` stops every feature and the map, not only this item. `setup` therefore registers simple walls first, catches each group's load error itself, and never waits for a model.
- **A failed exterior model.** Show brick walls on the city outline at the listed heights, with collision. The signs still appear. Never leave a hole or a floating part.
- **Partly missing content.** If one group fails, such as the fitness park, the other groups stay and the failure is logged once.
- **Weather.** Rain darkens brick below roof edges and makes the track soft in look only. Snow covers fields, stones and the letter board's top. The depth comes from `surface-weather-layer`, which has no clearing today. Milestone 7 delivers it for this site: at 7:30 on a school day with more than 0.02 metres of snow, a chosen limit, sample the half-metre ground cells of the front walk, apron and ramps, then call `correct` with `snowDepthM: 0`. A cell that was never sampled is refused. `environment-state` saves the correction and it overrides later snow, so send `values: null` for the same cells when new snow starts. Do not use `contribute`, because it allows one writer per channel in the whole game. The apron alone is about 2,000 cells, so measure the time and save size first. The fields are never cleared.
- **Power cut.** Bells, window light and door lights stop. The push button stops working, but the door still opens by hand.
- **An owner arrives late.** `ctx.get` can read only features named in `requires`, so this item cannot look for one that may be absent. It provides `replace(group)` instead. A later owner lists this item in its own `requires` and calls it. The simple form is hidden with its collision, and the returned function brings it back. A second owner for the same group is refused. The two copies are never drawn together.
- **Unknown names.** A call with an unknown door, field, bus berth or part throws an error that gives that name.
- **Crowding.** A second bus sent to a full berth is refused with `occupied`. A vehicle that parks on the apron makes that berth `occupied` until it leaves.

This item saves only boarding and replacement times for broken parts. `damage-model` saves the broken parts and their repair phase, and `exterior-door-family` saves the two front doors. Bells, light and door states are worked out from the clock. A saved time whose part no longer exists is dropped and logged once.

## Interfaces

Runtime code goes in `src/things/bluevale-collegiate/`, tools and Blender sources in `tools/things/bluevale-collegiate/`, and exports in `public/assets/things/bluevale-collegiate/`.

### What this item provides

The service is `bluevale`:

- `session(time)` returns the state, the period letter or null, and the next change.
- `bells(date)` returns the bell times of that date, or an empty list on a closed day.
- `doors()` and `door(id)` return position, kind, evidence and whether the door opens.
- `fields()` returns each field and court with its outline, long axis and surface.
- `buses(time)` returns the eight apron berths and two loop berths, the loop path and whether each is `free`, `occupied` or `closed`.
- `reserve(berth, vehicle)` and `release(berth, vehicle)` manage a berth. Both can be repeated safely.
- `stations(kind)` returns standing places for `arrival`, `lunch`, `sport`, `teacher` and `loiter`: 40, 60, 24, 8 and 12 of them. The counts are chosen.
- `board(rows)` sets the three letter-board rows and returns a function that restores the default.
- `replace(group)` hides one simple form for its later owner and returns a function that restores it. The groups are the rows of the fallback table that draw something. An unknown group throws an error.
- `subscribe(listener)` reports `bell`, `session`, `foyer-ready`, `broken` and `repaired`, and returns a function that stops the reports.

### What it uses

`requires` may list only installed features, because a missing name stops the whole game. List `landmark-register`, `placement-data`, `asset-pipeline`, `material-library`, `level-of-detail`, `sign-face-generator`, `game-clock`, `environment-state`, `ground-surfaces`, `wind-field`, `localized-text-system`, `door-handling`, `exterior-door-family`, `interaction-arbitration`, `navigation`, `audio-system`, `subtitles-and-captions`, `damage-model`, `night-light-rendering`, `surface-weather-layer`, `performance-budget` and `save-state`. All of these have code today.

`landmark-interior-standard` is a spec without code, so it is not listed. Until it is installed, Milestone 7 delivers `check.mjs foyer`, which tests the same limits. Its plan is at `tools/things/bluevale-collegiate/interior/plan.json`.

`sign-face-generator` has a closed list of owners in `src/things/sign-face-generator/owners.ts`. Milestone 3 adds `'bluevale-collegiate': {panel: string}` for the blue panel and the "80", with an example in `fixtures.ts` beside it. The letter board uses the content type `church-and-school-letter-boards`, which is already in that list as `{window, lit, rows}`, although the feature of that name is not installed.

| Feature not installed | It will own | Until then |
|---|---|---|
| `school-buses`, `school-drop-off-loops` | Buses, stop arms, kerb paint and drop-off traffic | Bare apron and lot, with berths in the service only |
| `school-children-and-teachers`, `school-enrolment-k12` | Students, teachers and attendance | No people. The stations stay unused |
| `surface-parking-lots`, `parking-lot-lights` | Stalls, arrows, parked cars and poles | Asphalt, kerbs and plain stall lines |
| `chain-link-fences`, `bike-racks`, `picnic-tables-and-firepits` | Fences, racks and tables | Simple forms from this item |
| `church-and-school-letter-boards`, `flagpoles` | The letter board and the flag's movement | The board and a flag moved by `wind-field` |
| `tree-framework`, `private-and-woodlot-trees` | Trees | Five plain conifers from this item in front of the hall and classroom block |
| `school-zone-signs-and-beacons`, `bus-stop-signs` | Signs on the street | Nothing |
| `closures-and-snow-days` | Closed days caused by weather | Only the dated calendar |
| `lawn-grass-system` | Grass blades | The flat grass of `ground-surfaces` |

### Register corrections

The register already has `bluevale-collegiate`. Keep its identifier and its grounds part `landmark-register/sites/way-140174681`, so old saves stay valid. Milestone 1 makes these changes in `tools/things/landmark-register/city.json` and the importer `city.mjs`:

- Set the hours to Monday to Friday 7:30 to 15:30, minutes 450 to 930, when the office answers. Class times come from `session`. Add the 73 dated closures.
- Add a building part for way 67790558 with three storeys, levels 0 to 2.
- Replace the guessed entrance at (3339.88, −369.47), which is only a corner of the site, with `front-east` as `main` and the other nine doors. None has an OpenStreetMap node, so all ten carry `inferred: true`, even the four seen in the panorama.
- Split the zones, each with its own `polygon`. The foyer is `public`, which the register allows only during posted hours. Other rooms have a `conditional` zone for the `school` credential and a `staff` zone for the `teacher` role, because one zone cannot accept either. The grounds get no zone, because a public zone would close them with the office. This item never blocks them.
- Add the roles `custodian` and `office-administrator` to `teacher`.

The importer always writes empty `exceptions`, gives every school the same hours and takes entrances only from OpenStreetMap nodes. Add optional `hours`, `exceptions`, `entrances`, `zones` and `parts` fields to a row. If another item has already added one, use that version. `expand` makes one part for each row, so a second part must also be added to its host, feature, object and part lists. Rows stay at 2,185, because no place is added, and published parts go from 1,457 to 1,458.

One digest of all the data is written into every published row, so any change to `city.json` changes the digest and the revision everywhere. A row without the new fields must otherwise import exactly as it does today. Compare with those two fields removed.

Record the result of `city.test.mjs`, `register.test.mjs`, `operations.test.mjs` and `tools/things/kitchener-heritage-districts/register.test.mjs` before the change. Then publish with `import.mjs` and run all four again. `audio-mix-and-priorities/milestone.mjs`, `sound-asset-pipeline/coverage.mjs` and `subtitles-and-captions/inventory.mjs` under `tools/things` also read the register, so run them too.

Code that reads this record through the register's service receives the new hours and door unchanged. The school has no `public` zone today, so `status` never reports it open. The foyer zone changes that. The new part must be handled by `operations.ts` like any other three-storey building.

### Existing content and the map edge

No model of the school exists in the game. When the map cell is added, this item replaces any generic building on the city outline and way 67790558, and any generic paving inside the site line. Nothing else is removed.

The school is about 3,556 metres from the centre used by `insideWorld` in `src/geo.ts`, whose radius is 1,300 metres, with small extensions such as the one for Waterloo Park. It appears in the normal game when `world-streaming` has its cell and `city-terrain-elevation` has its ground. The capture harness refuses a player position there.

Until then, Milestone 1 delivers `tools/things/bluevale-collegiate/inspect.mjs`. It starts the real renderer, features, clock, doors and walker, and loads the production records at their real positions. Its boundary is a circle of 260 metres around (3490, −530), and its ground is a smooth surface through the heights listed under "Slope". If `kitchener-community-centres` or `bridgeport-plaza-and-walmart` has already delivered such a page, add this place to it instead. `resurrection-catholic-secondary` and `moses-springer-community-centre` plan one too.

How much of `src/main.ts` such a page can reuse is not known, so prove that first. The page must supply what the normal game lacks here: the boundary, ground heights, and map pages for `world-streaming`, which otherwise throws an error at this position. It must also offer the capture harness's `when`, `seed` and `sky` fields and its environment pins.

The boundary must become a setting in `geo.ts`, set before any feature starts. In `src`, 13 other files import `insideWorld`, while `physics.ts` and `player-controller/sweep.ts` use the centre and radius directly. The harness's `schema.mjs` also checks positions with it. All of them must read the setting. The normal game keeps today's shape, and a test must prove that.

## Coverage

| Wishlist words | Where covered |
|---|---|
| "The public high school" | The Waterloo Region District School Board record, the school day, the calendar and the closed classrooms |
| "at 80 Bluevale Street North in east Waterloo" | The city outline at its real position, the "80" on the wall and the register address |
| "opened in 1972" | The 1972 brick building, with the 2010 wing kept visibly newer |
| "with its fields" | Track, football and soccer fields, long jump, four tennis courts, fitness park, back court and old diamond |
| "and bus loop" | Eight berths on the observed apron, and the inferred turning loop with two berths |

## Art direction

The school should look solid, plain and well used, softened by big pines and a worn lawn.

- **Brick.** Brown and purple-brown bricks of mixed shade with pale joints, 66.7 millimetres per course. Use the `brick` family with an original texture. Joints must stay level round every corner.
- **Trim.** Dark brown metal roof edges, ribbed brown metal at the stairs, pale grey concrete sills and bands, and grey window panels. The rounded white fascia at the entrance is the brightest part of the front.
- **South wing.** Flat brown brick, larger windows 1.8 metres wide and a grey metal edge. No photograph shows it, so it is inferred and must stay plain.
- **School colours.** Maroon, light blue and white appear only on signs, the letter board and the foyer.
- **Marks and names.** The names are real. The knight shield is an original drawing. Do not trace the school crest.
- **Grounds.** Patchy grass, bare soil at goal mouths, tan track edges that spill onto the grass, and yellow court paint worn to 60 percent.
- **Wear.** Follow the `material-library` mix of 20 percent `clean`, 65 percent `used` and 15 percent `worn`. Put water stains under the concrete sills, salt on the lowest 0.30 metres in winter, and ball marks on the gym's east wall. These places are chosen.

Nothing has been built or measured. These are chosen ceilings at full detail with every part in view.

| Part | Triangles | Draws |
|---|---:|---:|
| Classroom block: 12 front bays × 1,600, 12 rear bays × 1,000, two ends × 6,000, roof 4,000 | 47,200 | 20 |
| Entrance, hall, tower and low block | 18,000 | 14 |
| Gym and shops | 9,000 | 8 |
| South wing | 16,000 | 10 |
| Signs, letter board and flagpole | 6,000 | 8 |
| Front yard, stones and ramps | 12,000 | 10 |
| Fields, courts and goals | 14,000 | 10 |
| Eight fitness stations × 1,000 | 8,000 | 4 |
| Apron, lots and paths | 4,000 | 4 |
| Night windows and door lights | 0 | 4 |
| Total | 134,200 | 92 |

The outside limit is 140,000 triangles and 96 draws. The whole site from far away uses at most 6,000 triangles and 12 draws. The foyer adds at most 24,000 triangles and 20 draws, far below the interior standard's 448,000 and 384. All ten door lights may be on at once. `night-light-rendering` decides which lights cast shadows, and this item has no setting for it.

Textures use KTX2 as BC7 or ASTC 4×4, with smaller copies included.

| Texture | Size |
|---|---:|
| Brick: colour, normal and roughness at 1,024 | 4.194 MB |
| Signs, letters and court paint at 2,048 | 5.592 MB |
| Far view at 2,048 | 5.592 MB |
| Foyer colour at 1,024, only while loaded | 1.398 MB |
| Total | 16.776 MB |

The limit is 17 MB, on top of the shared material maps. Each lower detail level must match full detail within 1 of 255 in every colour channel, which is chosen as invisible. If a pair fails, move the change farther away.

The approved comparison model should come from `art-reference-set`, which is not installed. Until it is, use the campus bench `asset-pipeline/court-bench` through `node tools/things/asset-pipeline/asset.mjs review` with `--calibration` for finish, and compare the front with the 2009 panorama. Record approval as waiting.

## Milestones

```json
[
  {
    "title": "Correct the school record and open the inspection page",
    "goal": "Correct the register's hours, closures, doors, zones and building part, deliver the school-day service, make the world boundary a setting, and let the player walk round simple walls on the surveyed outline at the real position."
  },
  {
    "title": "Build the three-storey classroom block",
    "goal": "Deliver the overhanging street wall with its 12 bays, the rear wall, both stair ends, raised roof and chimney, with doors, collision and detail levels, matching the panorama."
  },
  {
    "title": "Build the entrance, hall, stage tower and signs",
    "goal": "Deliver the glazed entrance, white rounded fascia, hall piers, tower, low block, blue panel, street number, letter board, flagpole and front yard, so that the full street front is complete."
  },
  {
    "title": "Build the gym, shops and south wing",
    "goal": "Deliver every remaining wall and roof, the roof wells, service doors, west ramps and rear yard, so that the school has a finished exterior from all sides."
  },
  {
    "title": "Build the bus apron, turning loop, lots and paths",
    "goal": "Deliver the street apron with eight berths, the tested loop through the northeast lot with two berths, both lots, all walks, and berth reservations for the school bus item."
  },
  {
    "title": "Build the fields, track, courts and fitness park",
    "goal": "Deliver the running track, football and soccer fields, long jump, old diamond, four tennis courts, fitness park, outdoor classroom, back court and bike rack with the right surfaces and slopes."
  },
  {
    "title": "Open the foyer, run the school day and verify the whole site",
    "goal": "Add the inferred foyer with its closed inner doors, bells, window light, snow, damage, repair and saving, then verify every place, detail level, budget and clause of the wishlist entry."
  }
]
```

Each milestone leaves the page playable. Until Milestone 7 the entrance glass is frosted and `front-east` stays locked.

## Acceptance checks

**What exists now.** None of these checks has been run, and none can pass today. The register, clock, doors, damage and capture tools exist. The school, its page, its probe and the corrected record do not.

**Shared setup.** Use Milestone 1's inspection page on Ralph in Chrome with Metal, at 1,280 by 720, with a 56 degree vertical field of view. Unless a check says otherwise, use Wednesday 13 January 2027 at 12:00 local time, `Clear` sky and seed 1. Still views use the harness's `when`, `seed` and `sky`, which pin the clock and send no schedule events. Checks of bells, locking, repair or saving start an unpinned page before the first time they need, then use the `game-clock` service's `skip` and let the clock run. The game clock runs at real speed and cannot go back, so load the page again for an earlier date. Each capture waits for `school-ready` and for the event the check names. For photograph comparisons use Wednesday 5 May 2027, so that there is no snow.

Camera positions are (east, eye height, south). Eye height is above the ground at the camera. The positions come from the outlines and have not been seen in the game. If something blocks a view, move along the same line of sight and record the new position.

**The probe.** Milestone 1 adds `bluevale-probe` with `inspect(part)`, `move(object, path)`, `clock(time)`, `skip(time)`, `detail(level)`, `hit(part, dose)`, `snow(metres)`, `fail(group)`, `delay(ms)`, `release()` and `counters()`. `clock` pins the shown time, `skip` moves the real clock forward, and `snow` supplies the depth as a measured weather value and not as a pin. Its events are `school-ready`, `foyer-ready`, `released` and `bell`. An unknown argument throws an error that names it.

1. **Milestone 1, records.** Run `node tools/things/bluevale-collegiate/check.mjs records`. It must report 65 outline points, an area within 1 m² of 9,182, one building part with three storeys, ten doors, 73 dated closures and 2,185 rows in `city.json`. Published parts must be 1,458. The four register tests must do no worse than the result recorded before the change, and any count they fix must be updated with its reason. Every other row must be unchanged once `digest` and `revision` are left out.
2. **Milestone 1, player view.** Use (3368, 1.6, −622), yaw −2.572, pitch −0.047, 30.0 metres from the entrance. Simple walls must stand on the outline. `inspect` must place every corner within 0.10 metres of the listed points.
3. **Milestone 1, wide view.** Use (3300, 90, −720), yaw −2.385, pitch 0.349. The outline must match the 2026 aerial, with the classroom block, hall and south wing in their right places.
4. **Milestone 1, edge cases for time.** `session` must return period B at 10:49 and `lunch` at 10:50 on 13 January 2027. At 12:00 it must return period C on that Wednesday and period D on Tuesday 12 January. It must return `closed` all day on 3 February, 15 March and 16 January 2027. `bells` must return 8 times on 13 January and none on 16 January. With the normal setting, `edgeRadius` and `insideWorld` must give the same results as before the change at every whole degree and at 1,290, 1,310 and 1,600 metres, including the extension for Waterloo Park. A character may not walk outside the normal boundary.
5. **Milestone 2, player view.** Use (3398, 1.6, −645), yaw −2.476, pitch −0.131, 41.0 metres from the middle of the classroom wall. The overhang, paired windows, notched sills, concrete band and deep piers must match the panorama. `inspect` must report 12 bays of 4.29 metres, within 0.02, and a top at 14.1 metres, within 0.05.
6. **Milestone 2, wide view.** Use (3500, 45, −660), yaw 2.324, pitch 0.325. The roof spine, both raised bars and the chimney must be visible, with no gap or flicker, at 12:00 and at 21:00.
7. **Milestone 2, edge case at the rear and corners.** Use (3460, 1.6, −545), yaw 0.652, pitch −0.176, 30.3 metres from the rear wall. It must be finished and reported as inferred. Brick joints must line up at points 26 and 36 within 0.005 metres. Call `fail` for this group: walls of the same outline and height must stay, with collision.
8. **Milestone 3, player views.** Use the camera of check 2, then (3340.3, 1.6, −600.8), yaw −2.683, pitch −0.100, 28.0 metres from the blue panel. The rounded fascia, both doors, hall piers, tower, "80" and both lines of the panel must match the panorama and be readable. The plywood must be absent.
9. **Milestone 3, wide view.** Use (3375, 30, −690), yaw −2.846, pitch 0.197. The street front must read as one building with four heights: 14.1, 12.4, 8.8 and 6.2 metres, each within 0.05 by `inspect`.
10. **Milestone 3, edge case for the letter board.** Pin 24 December 2026, 17 March 2027 and 14 July 2027 with `clock`, each on a fresh page. The rows must change to the listed ones. Call `board` with new rows, then its restore function: the default must return. A row of 25 characters must throw an error. Start the page with a test feature that lists this item in `requires` and calls `replace` for the letter board: only its board may be drawn and hit. Release it, and this item's board must return once.
11. **Milestone 4, player views.** Use (3325, 1.6, −500), yaw −1.373, pitch −0.047, for the shops and gym, and (3450, 1.6, −480), yaw 2.155, pitch −0.024, 33.6 metres from the south wing. Both must show finished walls, doors and roof edges.
12. **Milestone 4, wide view.** Use (3480, 35, −420), yaw 0.704, pitch 0.287. All five roof wells, the dark gym roof and the white hall roof must be in the places seen in the 2026 aerial, within 1.0 metre.
13. **Milestone 4, edge case at the ramps and locked doors.** Walk the west ramps in both directions. No slope may be over 6 percent and no step may stop the walker. Try all ten doors from outside. All must stay closed: two through `exterior-door-family` with `schedule` locked, and eight as fixed leaves. `inspect` must give 1.80 by 2.284 metres for the front pairs. No camera position on the ground may see an empty space behind one.
14. **Milestone 5, player views.** Use (3345, 1.6, −619), yaw −1.249, pitch 0.009, along the apron, then (3530, 1.6, −703), yaw 2.664, pitch 0.009, into the lot. The apron must run 112.88 metres, within 0.10. The path from (3401.9, −635.1) through (3395.4, −608.3) to `front-east` must be 39.2 metres, within 0.2, or 20.3 seconds at 1.93 metres per second.
15. **Milestone 5, wide view.** Use (3600, 40, −700), yaw 2.232, pitch 0.337. The lot, its single entrance, both double rows and the path to the school must match the 2026 aerial.
16. **Milestone 5, edge case for buses.** Move eight 12.0 by 2.6 metre boxes into the apron berths. No two may be closer than 1.95 metres and each right side must face the school. A ninth `reserve` on berth 1 must return `occupied`. Move one box round the 268.8 metre loop. It must not cross a kerb, stall or pole. If it cannot fit, `buses` must return the loop as `closed`, and the report must say so.
17. **Milestone 6, player views.** Use (3600, 1.6, −625), yaw −3.142, pitch 0.009, for the track and football field; (3400, 1.6, −440), yaw 2.391, pitch 0.015, for the tennis courts; and (3440, 1.6, −420), yaw 2.328, pitch 0.016, for the fitness park. Each must show its listed surface and equipment. The courts must have no nets in January and four nets on 5 May 2027.
18. **Milestone 6, wide view.** Use (3660, 45, −660), yaw 2.433, pitch 0.239. The track, both fields, sand pits and old diamond must match the 2026 aerial within 1.0 metre.
19. **Milestone 6, edge case for slope and laps.** Follow the track's inner line for one lap. It must take 206.8 seconds, within 2.0, with no jump or stop. Walk from the tennis courts to the east side of the track. The player must descend about 9 metres, within 1.0, without leaving the ground. `fields` with the name "rink" must throw an error that contains it.
20. **Milestone 7, player views.** Use (3385.13, 1.6, −606.02), yaw −2.683, pitch 0, 8.0 metres from `front-east`, and wait for `foyer-ready`. Press the button, walk in, then use (3390.16, 1.6, −598.57), yaw 2.468, pitch 0. This is 0.9 metres inside the front wall near the east end and looks across the room at the back wall. The tables, chairs, brick wall, two inner door pairs and plates must be visible. The inner doors must stay locked, the intercom line must show its caption, and `check.mjs foyer` must list the room as inferred.
21. **Milestone 7, wide view at night and in snow.** Repeat the camera of check 9 at 18:00 and 23:00 on 13 January 2027, then on 14 January at 12:00 with snow. For the snow view, start an unpinned page at 7:00, call `snow(0.15)`, and skip past 7:30 to 12:00. The harness pin `global: {snowDepthM: 0.15}` cannot be used, because a global pin also covers cleared cells. At 18:00, 20 percent of classroom windows must be lit, within 2 points. At 23:00 only the stairs, foyer and door lights may be lit. The front walk and apron must be clear at 12:00 and the lawn white. Then set `snow(0)`, let new snow start, and the cleared cells must collect it again.
22. **Milestone 7, edge cases for the foyer.** Delay it by 10 seconds, approach from 80 metres and turn back. It must be released, and its memory must return to the earlier value. Make it fail: the door must stay locked, and new attempts must begin 5 and then 30 seconds after the failures, within 0.1. On an unpinned page skip to 15:29:50, be inside and let the clock pass 15:30: the way out must work, and nobody may enter from outside.
23. **Milestone 7, edge cases for bells, damage and saving.** On an unpinned page, stand 20 metres from the rear horn with sound started. Skip to 10:49:50 and let the clock run 20 seconds. One bell must sound from both horns for 3.0 seconds, within 0.1, with one school-bell caption. On a second page skip from 9:00 to 12:00: none may sound. Hit one entrance pane with a dose of 20. It must break and its neighbour must stay whole. Save, reload and skip 4 hours: its phase must be `covered`, with one board drawn. Skip to 9:00 on Friday 15 January: it must be whole again, with no board.
24. **Milestone 7, detail.** From the cameras of checks 2, 5 and 11's second view, move straight back in 10 metre steps, ten times each. At each of the 33 positions compare normal detail with forced full detail at the same clock and seed. No colour channel of any pixel may differ by more than 1 of 255. Leave out and record any position inside a building.
25. **Milestone 7, performance.** After a 10 second warm-up, walk from the apron through the foyer, out again, round the west side to the back court and once round the track, three times. First record the page without the school, then a calibrated `performance-budget` session, because `limits()` throws until one exists. The page must stay within 20 milliseconds at the 95th percentile, 50 for any frame, 1,500 draws, 5,000,000 triangles and 2,048 MiB. The page has no city round it, so this does not prove the whole game's limits; check 27 repeats it there. This item must stay within 140,000 triangles and 96 draws outside, 24,000 and 20 in the foyer, and 17 MB of its own textures. On the reference phone the limits are 35 and 70 milliseconds, 1,200 draws, 4,000,000 triangles and 1,536 MiB. No reference phone is available to builders today, so record that part as a gap.
26. **Milestone 7, whole coverage.** Run `check.mjs coverage`. It must find all eight building parts, ten doors, ten rows of the grounds table, both lots, eight apron berths and two loop berths. It must list every inferred or chosen place as a gap. No part may be missing or drawn twice.
27. **Milestone 7, normal game.** When `world-streaming` has this map cell and `city-terrain-elevation` has its ground, repeat checks 2, 14, 17 and 25 in the normal game. The school must stand on the real ground, with no gap over 0.02 metres at its base. Until that cell exists, record this check as waiting. It does not stop acceptance on the inspection page.

## Out of scope

- Classrooms, gyms, library, theatre, shops and offices inside. No plan was found, and another school's plan must not be copied.
- Students, teachers, lessons, attendance and report cards, which belong to the school people items.
- School buses, stop arms, parents' cars and crossing guards. This item only gives them places and times.
- Bluevale Street North, its marked crossings, bus stops and school-zone signs, and St. Agnes church across the street.
- Sports rules, scores, teams and equipment.
- The portable classrooms seen in 2009, which are gone.
- Adding the map cell and city ground, which belong to `world-streaming` and `city-terrain-elevation`.
