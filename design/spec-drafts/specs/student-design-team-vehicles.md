# Student design team vehicles

## Summary

The nine ground-floor work bays of Engineering 5 hold what seven student teams build: a solar car, two Formula-style electric race cars, a single-seat off-road car, a planetary rover, a driverless electric hatchback, a hybrid SUV and a concrete toboggan. Each changes through the year, from bare frame to finished car to an empty bay while the team competes. Members work on them behind glass doors, then push them out a new west door. Fast cars sprint on a closed service road, and the off-road car, rover and driverless car use the gravel lot on Phillip Street. The player can watch, help push, and be offered a short drive by a lead who knows them. The team remembers a crash or a theft.

## References

I read every page below on 24 December 2026. No video could be played here, so every feel timing is chosen. I found no size rules for the off-road car or concrete toboggan, so their sizes are chosen too.

### The real teams and rooms

- [Sedra Student Design Centre facilities](https://uwaterloo.ca/sedra-student-design-centre/facilities), undated. It lists eleven work bays over two floors with glass doors. Take the doors. The game's hall has nine bays, all on level 1, and this item keeps them.
- [Team directory](https://uwaterloo.ca/sedra-student-design-centre/catalogs/directory-teams/category/all-student-design-teams), undated, 40 teams. It names every team here, with a five-person concrete toboggan that steers and brakes. Take the choice of vehicles.
- [2025 solar race programme](https://www.americansolarchallenge.org/wp-content/uploads/2025/08/2025-Electrek-FSGP-Program-Web.pdf), August 2025, page 3. Waterloo's car is 4.95 × 1.85 × 1.1 m and 440 kg, with a 5.01 kWh battery, a 920 W silicon array and one 5 kW hub motor on a steel space frame. The body is smooth and white with a circled number. Take all of these.
- [Solar race results](https://electrek.co/2026/07/24/results-are-in-these-teams-are-moving-on-to-the-2026-electrek-american-solar-challenge/), 24 July 2026. Waterloo qualified in July. Take the month of the absence.
- [Solar team page](https://uwaterloo.ca/sedra-student-design-centre/directory-teams/midnight-sun-solar-rayce-car-team) and [Formula Electric page](https://uwaterloo.ca/sedra-student-design-centre/directory-teams/waterloo-formula-electric), undated. Both hold an open house each term, and the Formula car has hub motors, push-rod suspension and wings. Take all.
- [Solar team history](https://en.wikipedia.org/wiki/Midnight_Sun_Solar_Race_Team), undated entry. A retired solar car is on show in Engineering 5. Take it.
- [Formula Electric win](https://uwaterloo.ca/engineering/news/student-design-team-races-podium-global-ev-competition-0), 4 June 2025. The team raced in New Hampshire in late April 2025, then Michigan. Take both absences.
- [Formula Student Rules 2026](https://www.formulastudent.de/fileadmin/user_upload/all/2026/rules/FS-Rules_2026_v1.0.pdf), version 1.0. The wheelbase is at least 1,525 mm, the narrower track at least 75% of the wider, power at most 80 kW and the driver out in under 5 s. A light flashes red at 2 to 5 Hz while high voltage is on and is otherwise steady green. Starting needs the brake and a separate action, then a sound for 1 to 3 s at 80 to 90 dBA within 2 m. Rule D5.1.1 makes the sprint 75 m long. Take all of these. I didn't read the American rules.
- [Off-road team](https://uwaterloo.ca/sedra-student-design-centre/catalogs/student-design-teams/baja-sae) and [its site](https://waterloobaja.ca/), undated. A new single-seat car each year has a sealed 10 hp engine. Take both.
- [Robotics teams](https://uwaterloo.ca/robohub/robotics-waterloo/student-teams), undated, and [rover competition answers](https://sites.google.com/a/marssociety.org/urc/home/requirements-guidelines/qa), undated. A rover weighs at most 70 kg and has a light that tells remote from self-driving. Take both.
- [Driverless team news](https://uwaterloo.ca/news/engineering-students/watonomous-drives-top-performance), 8 July 2021, and the team's [year 2 design report](https://watonomous.github.io/ED/attachments/1442114/1442115.pdf). The car is a small electric hatchback with three cameras and three spinning laser sensors on a roof plate, one more of each on a bumper rail, and a trained driver ready to take over. Take all.
- [Hybrid SUV](https://uwaterloo.ca/engineering/news/student-design-team-redesign-jeep-cherokee-hybrid), 8 May 2026. The team reworks a new hybrid SUV until 2030. Take a plain SUV with extra wiring.
- [Waterloo EV Challenge](https://uwaterloo.ca/electric-vehicle-challenge/races/waterloo-ev-challenge), undated, and [its 12th year](https://uwaterloo.ca/engineering/news/high-schools-hit-track-ev-races-saturday), 21 May 2025. High school teams race on East Campus streets, so roads there do get closed.

### The game as it is

- `src/eng-foyer.ts` draws the design centre in `garage`. `workBay` puts the same gold and black Formula model, `prototype` in `src/exhibits.ts`, in all nine bays, and one wall blocks each bay's whole front. `prototypeCar` draws two box-like cars at room (−9.537, 59.461) and (−15.713, 60.925). The hall is two storeys high, and `garage` draws a second copy, without bay W6, for the level 2 gallery that looks down into it. All these cars are replaced.
- `src/interiors.ts` keeps one level of Engineering 5 loaded. Level 1 goes when the player reaches level 2 or the outdoors. All three outside doors are on level 2, so today nobody can walk outdoors from level 1.
- The service road row 2290 ends at the west face of Engineering 5, 1.6 m from the wall. I found no photograph of that wall, so the west vehicle door is inferred from this road and labelled so in the data.
- Row 1463 is a straight service road 7.8 m wide and 159.3 m long. Area 176, "East Campus Gravel Lot", is 2,672 m² of gravel with a mapped loop, row 1049. Neither has a traffic lane within 6 m or a parked car. I computed these in Node through `tests/world.mjs`.

## Player experience

I walk the ground floor of Engineering 5 on a May evening. Behind one glass door a low white solar car nearly fills its bay, dark cells on its back. Behind the next, two people crouch at a race car whose nose is off, orange cables hanging out. Next door is last year's car, whole and dusty. Another has only a card: "At competition. Back Monday."

A door rolls up. Four people push the solar car into the hall, turn it on wheeled plates, and walk it toward me. Somebody says "Mind your back." I can push with them.

On Saturday morning cones close the service road. A race car at a painted line blinks red, chirps, then leaves with a rising whine and is 75 m away in four seconds. On Tuesday evening the off-road car slides around the gravel lot, throwing stones. On Thursday a six-wheeled rover climbs rocks there while the driverless car goes round slowly, roof sensors spinning, a student's hands just off the wheel. I step in front of it. It stops well short and goes on when I leave.

I have helped twice, and the lead nods at the car and says, "You want a go? Straight line, stop at the box, that's it." I climb in, they pull my belts tight, I hold the brake and press start. Then I am moving, very low, front wheels working in the open ahead. It is over in ten seconds.

In a good version each vehicle has its own stance, sound and people, its state fits the date, and the team refuses or agrees for reasons I understand. A bad version has the same shiny car in every bay, cars that glide untouched, a menu that hands out rides, and a race car that handles like a sedan.

Every value that judges the player shows in the world: leads give reasons, marshals point where to stop, the dash or remote shows speed, charge and signal, and damage stays on the car.

## Behaviour and numbers

"Chosen" marks a value with no source. Room coordinates are those of Engineering 5, whose level 1 floor is at 6.045 m. World coordinates are metres east and south, and headings are radians from north.

### The vehicles

Sizes are length × width × height. No real team name, logo, sponsor or maker's mark appears.

|Id|Vehicle|Body|Size, m|Wheelbase, m|Empty mass, kg|Seats|Source|
|---|---|---|---|---|---|---|---|
|`solar`|Solar car "Long Day", number 31|210|4.95 × 1.85 × 1.10|2.30|440|1|programme; wheelbase chosen from the photo|
|`solar-old`|Retired solar car "First Light", number 18|211|5.00 × 1.80 × 0.98|2.60|not driven|1|chosen, near the team's older car|
|`formula`|This year's race car|212|2.90 × 1.42 × 1.19|1.56|235|1|wheelbase over the minimum; rest chosen|
|`formula-last`|Last year's race car|212|same|same|238|1|last year's number and wear|
|`offroad`|Off-road car, number 57|213|2.10 × 1.55 × 1.48|1.50|175|1|chosen|
|`rover`|Six-wheeled rover|214|1.15 × 1.10 × 0.62, mast to 1.35|0.90|52|0|under the 70 kg limit; rest chosen|
|`driverless`|Driverless hatchback|76, `wickett-1`|4.166 × 1.765 × 1.595, roof plate to 1.86|2.601|as its row, plus 95|4|`battery-electric-cars`; kit mass chosen|
|`hybrid`|Hybrid SUV|the game's `utility`|as that body|as that body|as its row, plus 60|5|kit mass chosen|
|`sled`|Concrete toboggan|215|3.20 × 0.76 × 0.95|runner base 2.20|136|5|five seats from the directory; rest chosen|

No vehicle spec so far uses body numbers 210 to 215. A race car's number is "E" and the ending year of its season minus 2012 (chosen), which gives E14 in spring 2026 and E15 from 1 September 2026. Last year's car is one lower.

### Handling

These rows go to `vehicle-handling-physics`. Values with no source above are chosen.

|Field|`solar`|`formula`|`offroad`|`rover`|
|---|---|---|---|---|
|Mass with a 75 kg driver, kg|515|310|250|52|
|Front share of weight|0.60|0.47|0.42|0.50|
|Centre of mass height, m|0.38|0.28|0.48|0.24|
|Track front / rear, m|1.50 / 1.50|1.20 / 1.18|1.30 / 1.24|0.94|
|Wheel radius, m|0.279|0.203|0.292|0.130|
|Dry asphalt grip μ|0.80|1.20|0.80|0.70|
|Power, kW, and drive efficiency|5.0, 0.93|80, 0.90|7.46, 0.80|0.40, 0.70|
|Driven wheels|one rear|four, one motor each|rear|six|
|Drag area, m²|0.12|1.10|0.90|not used|
|Rolling resistance on asphalt|0.006|0.020|0.040|0.080|
|Top speed, km/h|100|95 on row 1463|50|4.3|
|Turning radius at the outer front wheel, m|7.5|4.5|3.2|turns on the spot|
|Energy store|5,010 Wh|6,500 Wh|4.5 L petrol|1,100 Wh|

The surface factors of `vehicle-handling-physics` multiply μ: 1.00 on dry asphalt, 0.75 wet, 0.65 on dry gravel and 0.55 on grass. `driverless` and `hybrid` keep the handling rows of their bodies with the added mass.

A step-by-step sum of force, drag and rolling resistance gives these results from rest. The race car covers 75 m in 4.02 s, reaches 95 km/h and stops from there in 26.39² ÷ (2 × 1.20 × 9.81) = 29.6 m. The solar car covers 75 m in 9.10 s and reaches 44 km/h. The off-road car can round the gravel loop's end, a half-circle of 7.95 m radius, at √(0.80 × 0.65 × 9.81 × 7.95) = 6.37 m/s, or 22.9 km/h. Its best lap is 19.1 s, with 47 km/h on the straights.

**Solar power.** The array gives 920 W × sin(sun's altitude) × sky, with sky 1.00 clear, 0.45 partly cloudy and 0.15 overcast, rain, snow or fog (chosen), and 0 at night or indoors. Its highest value in Waterloo is 920 × sin 70.0° = 864 W on 21 June. Steady driving takes 468 W at 40 km/h and 902 W at 60 km/h, so on a clear June noon it can hold about 58 km/h without draining. At 0 Wh the motor stops.

### The nine bays

Each bay is 5.29 m wide inside, with a glass door 4.07 m wide and 3.10 m clear, 0.47 m off the bay's centre line. A vehicle stands on the door's centre line with its nose to the hall, heading 2.067 in the N bays and −1.074 in the others.

|Bay|Vehicle centre, room x, z|World east, south|Holds|
|---|---|---|---|
|N1|−32.02, 46.92|152.36, −336.96|`rover` on a low table, and its folding ramp|
|N2|−26.16, 46.92|155.16, −331.81|`offroad`|
|N3|−20.29, 46.92|157.95, −326.65|`formula`|
|N4|−14.42, 46.92|160.74, −321.49|`formula-last`|
|N5|−8.56, 46.33|164.06, −316.61|`solar`|
|S7|−38.83, 59.12|138.40, −337.14|`driverless`|
|S8|−32.96, 59.12|141.19, −331.98|`hybrid`|
|S9|−27.10, 59.12|143.98, −326.82|`sled`|
|W6|−44.70, 59.12|135.60, −342.30|open for another item's project; until then a covered bench and a wheel rack|

The bench front stands 5.36 m behind each door. The 4.95 m solar car would have only 0.20 m at each end, so remove the bench in N5. The back wall is 6.59 m behind the door, which leaves (6.59 − 4.95) ÷ 2 = 0.82 m at each end. Keep the rest of the bays' fittings. On the show floor, `solar-old` stands at the old car position (−9.537, 59.461) and the race car of two years ago, a third copy of body 212, at (−15.713, 60.925), both behind a rope 0.9 m high set 0.6 m out.

The level 2 gallery shows the hall floor and show cars in the same state. From its north side the player looks through the S doors, and from close to its east glass into N5. The other bays are hidden by walls or the gallery floor.

### Build stages through the year

Every vehicle has one stage at a time. It depends only on the date, damage and leases.

- `frame`: bare frame or shell on four stands 0.40 m high, no wheels.
- `rolling`: suspension, wheels and steering on, panels and power missing.
- `powered`: motor or engine, battery and wiring in, bodywork stacked against the side wall. It can be pushed but not driven.
- `complete`: ready to run.
- `opened`: a complete vehicle with its covers off and one wheel on the bench.
- `stored`: only the bare frame, hung on the back wall.
- `away`: stands, a tool cart and the card "At competition. Back" with the weekday if the return is within six days, otherwise the date.

|Vehicle|Stages, each from its first date|
|---|---|
|`formula`|`frame` 1 Sep, `rolling` 1 Nov, `powered` 10 Jan, `complete` 1 Mar, `away` 26 Apr to 3 May, `complete` 4 May, `away` 15 to 21 Jun, `complete` 22 Jun to 31 Aug|
|`formula-last`|`complete` all year|
|`solar`|`opened` 1 Nov, `powered` 1 Mar, `complete` 1 May, `away` 6 Jul to 1 Aug, `complete` 2 Aug to 31 Oct|
|`offroad`|`frame` 1 Oct, `rolling` 1 Dec, `powered` 1 Feb, `complete` 15 Mar, `away` 1 to 10 Jun, `complete` 11 Jun to 30 Sep|
|`rover`|`opened` 1 Sep, `powered` 1 Jan, `complete` 1 Apr, `away` 27 May to 3 Jun, `complete` 4 Jun to 31 Aug|
|`driverless`|`complete` 15 Jan to 30 Nov, `opened` 1 Dec|
|`hybrid`|`opened` 1 Sep, `complete` 1 Jan, `away` 10 to 19 May, `complete` 20 May to 31 Aug|
|`sled`|`frame` 1 Oct, `powered` 15 Nov (skis and brakes on, no cowling), `complete` 10 Jan, `away` 28 Jan to 1 Feb, `opened` 2 Feb to 31 Mar with a cracked front ski, `stored` until 30 Sep|

The late April and July absences follow the sources, and the other dates are chosen. Every stage but `away` and `stored` has six named parts, and part *n* appears when *n* ÷ 6 of the stage's days have passed, but only while the hall is unloaded or the player is more than 25 m away. On 1 September this year's race car moves to N4, the N4 car to the show floor, and N3 starts again with a frame.

### People in the bays

These numbers of staffed bays are chosen.

|Day and hours|Staffed bays|
|---|---|
|Term weekday 09:00 to 12:00|2|
|Term weekday 12:00 to 17:00|3|
|Term weekday 17:00 to 22:00|6|
|Term weekday 22:00 to 02:00|2|
|Weekend 10:00 to 17:00|4|
|Weekend 17:00 to 22:00|3|
|All other hours|0|

A term day is one whose `phase` in `game-clock` isn't `between`. While the phase is `exams` halve the number, rounding down. From 24 December to 2 January it is 0. In the seven days before an absence that vehicle's bay is staffed from 09:00 to 02:00. The date draws the others. A staffed bay has two or three members (even odds), one of whom is the lead or can answer for the vehicle. The hall holds at most 14 members, who walk in and out by the existing entrances up to 12 minutes either side of the hour.

A staffed bay has its glass door up and an empty one has it down. The door is 3.10 m high and rises in 6.0 s (chosen, an ordinary chain-driven door). It stops within 0.1 m and goes back up if a body is under it.

Members repeat jobs that suit the stage: tightening at a wheel, holding a panel, reading a laptop, routing cable, sweeping, or standing back and talking. Each lasts 25 to 70 s (chosen), tool in hand. The player may walk in. Members look up at 2.5 m, and touching a part draws a remark at most every 30 s.

### Moving a vehicle

1. Members take their places: one at the wheel or walking beside it, the rest at push points on the back and sides.
2. The car rolls straight out until its centre is on the hall line z 53.60. The solar car's diagonal is √(4.95² + 1.85²) = 5.28 m, and as it turns there it clears the nearest fixed thing, an open door leaf at (−6.27, 52.03), by 0.11 m.
3. Members kick a wheeled plate under each tyre in 8 s and turn the car on the spot at 0.35 rad/s. A quarter turn takes 1.571 ÷ 0.35 = 4.5 s.
4. They push it nose first to the west door at 1.1 m/s, take the plates out in 6 s, and roll over the ramp.
5. Outside, race cars and the solar car are pushed along the service road. The off-road car, driverless car and SUV drive at 1.4 m/s with a member walking ahead. The rover rides on the SUV's tailgate or a hand cart.

These values are chosen. The hall route from N5 is 7.3 + 43.9 = 51.2 m, or 47 s of pushing. From the west door to the start line is 128.6 m and takes 117 s.

Each pusher adds up to 130 N (chosen, a steady push for a person). The vehicle moves only if the sum covers rolling resistance and slope. The steepest part is a short 8.6% slope near (185.0, −399.7), measured over the solar car's wheelbase. It falls on the way out, where whoever steers holds 1.1 m/s with the brake, and rises on the way home. There the solar car without a driver needs 440 × 9.81 × (0.006 + 0.086) = 397 N, so four people. The race car needs 235 × 9.81 × (0.020 + 0.088) = 249 N, so two. With too few pushers it stands still with the brake held and never rolls back.

**Helping.** One push point always stays free for the player. Within 0.9 m of it E takes hold, W pushes at the car's speed, and E or S lets go. Pushing for at least 20 m counts as `helped` for that vehicle.

**Contact.** Pushed vehicles look 1.5 m ahead along their path. For a person they stop within 0.3 m and somebody speaks. After 30 s they steer around if 0.6 m is free on one side. A stopped car holds the player off and does not move. If another vehicle hits a pushed car, both get normal contact from `physics-and-ragdoll`, and the members jump clear.

**West door.** It is a metal overhead door 3.20 m wide and 2.74 m high, the height of the game's shared doorway cut, centred at room (−52.44, 54.28), world (136.17, −351.42). It opens or closes in 7.0 s (chosen), stays shut except for a move, and reopens on contact. The ground outside is 0.145 m above the floor. Inside, members lay a steel ramp 2.40 m long, a slope of 0.145 ÷ 2.40 = 6.0%. The solar car dips 2.30 ÷ 4 × 0.060 = 0.035 m over the crest, less than its 0.10 m clearance (chosen). The player may walk through an open door.

### Shows and tests

All sessions are public in `events-calendar`. The days and hours are chosen for daylight and quiet roads.

|Session|When|Where|Vehicles|
|---|---|---|---|
|Open house|second Wednesday of January, May and September, 17:00 to 19:00|hall|`formula`, `solar`, `offroad`, `rover`, `sled` in January|
|Sprint morning|second and fourth Saturday from May to October, 09:00 to 13:00|row 1463|`formula`, `formula-last`, `solar`|
|Gravel evening A|Tuesdays, May to October, 17:30 to 19:30|gravel lot|`offroad`, `hybrid` as support car|
|Gravel evening B|Thursdays, May to October, 17:30 to 19:30|gravel lot|`rover`, `driverless`|

The open house shows vehicles that are `powered` or `complete`, and every other session only `complete` ones. If none qualifies, or fewer than four members can come, cancel the session that morning.

**Weather.** The race and solar cars run only on dry asphalt at 5 °C or more, with no rain, snow or thunder and wind under 40 km/h. The off-road car runs in anything but thunder, and the rover and driverless car in anything but heavy rain, snow, fog or thunder. When a limit is broken the session waits 20 minutes, then packs up. These limits are chosen.

**Open house.** From 16:30 members roll the vehicles into the hall at x −14, −22, −30 and −38 on z 54.3, each turned 0.35 rad to the hall. The largest then reaches 2.475 × sin 0.35 + 0.925 × cos 0.35 = 1.72 m to each side, which leaves 2.8 m to walk past on the north side. The rover stands on a table. Visitors may sit in `formula-last` on its stands. Attendance is 60, at most 18 at once (chosen).

**Sprint morning.** Row 1463 is measured from its west end. Cones close it from s 4 to s 140. The start line is at s 20, world (196.20, −427.37), and the finish at s 95, (261.90, −463.52). The race car then needs 29.6 m to stop, and the cones leave 45 m. From s 20 the road is within 2% of level to s 110, then rises. The stop box runs from s 120 to s 130. Eight members work there: starter, timekeeper, driver, lead with the remote stop, two marshals and two pushers. The marshals help push the solar car. Runs start every 6 to 9 minutes and take the vehicles in turn. A display at the finish shows hundredths of a second.

A run doesn't start while anybody except the crew is within 6 m of the road's centre between s 15 and s 135, or any vehicle is on it. A marshal asks them to step back. If the player steps onto the road during a run, the lead presses the remote stop at once and the driver brakes. A car that still hits them makes normal contact.

**Run timeline.** At 0 s the starter raises an arm, and at 1.0 s the driver holds the brake and presses start. The ready sound plays from 1.0 to 2.5 s: tones of 1,200 and 1,600 Hz in turn, 0.25 s each, at 85 dBA at 2 m. The arm drops at 4.0 s and the car moves at 4.25 s. The race car crosses the finish at 4.25 + 4.02 = 8.27 s, plus or minus 0.15 s from a seeded launch, and brakes to the stop box. The pushers bring it back from s 125 in 105 ÷ 1.1 = 95 s.

**Gravel lot.** Its frame is centred at (234.42, −480.515), with u = (0.8793, −0.4763) along the lot and v = (0.4763, 0.8793) toward Engineering 5. The mapped loop is 165 m round, with straights near v +7.7 and −7.7 and ends at u ±34.6. Cones mark it. Lamp posts stand at (−28.9, −15.0), (−1.9, −14.8) and (31.0, −16.0), outside the loop.

- `offroad`: laps, one car at a time, about 18 to 24 s each. On Tuesdays two logs 0.15 m high at u −10 and 0 and a dirt bump 0.35 m high and 3 m long at u 10 cross the south straight.
- `rover`: a rock pile up to 0.45 m high at u 6, v 0, a 20° wooden ramp at u −4, v 0, and five upright pipes to move. It drives at up to 1.2 m/s, turns on the spot at 0.6 rad/s and lifts at most 5 kg. It climbs steps up to 0.20 m, is stopped by one of 0.25 m, and tips over beyond 35°.
- `driverless`: laps at 15 km/h, while the rover works inside the loop.

**How the driverless car drives.** It keeps 0.4 m right of the loop's centre line, accelerates at 1.0 m/s² and brakes at 2.5 m/s². It stops for anything in a strip 1.0 m wider than the car on both sides, within 0.5·v + v² ÷ 5.0 + 2.0 metres, with v in m/s: reaction, braking and 2 m to spare. That is 2.0 m at rest, 2.08 + 3.48 + 2.00 = 7.56 m at 15 km/h and 2.78 + 6.17 + 2.00 = 10.95 m at its limit of 20 km/h. It needs a clear line from its roof, so a van can hide a person. It moves again after 2.0 s of clear road. A blue strip on the roof plate is lit while it drives itself. The member at the wheel can take over in 0.4 s, and does so when a person is closer than 0.8 m at more than 5 km/h, when a sensor is damaged or when a door opens. All values are chosen.

### A moment at the controls

An offer comes only out of talk with a vehicle's lead at its session. A willing lead says so, and the replies let the player accept, ask about it or leave it. No prompt, marker or list says that a drive exists.

Willingness is computed once per vehicle and day:

`p = clamp(0.25 + 0.30·helped + 0.30·known + 0.15·quiet − 0.50·harm, 0, 1)`

`helped` is 1 if the player helped push in the last 14 days. `known` is the smaller of 1 and talks with that team on separate days ÷ 3. `quiet` is 1 if fewer than three visitors wait. `harm` is 1 for 30 days after an incident, then 0. A stranger at a busy session has 0.25, and a helper known for three days at a quiet one 0.25 + 0.30 + 0.30 + 0.15 = 1.00. The lead agrees if a draw seeded by the save, the vehicle and the date is below p. The weights are chosen. A refusal names its largest cause: too many waiting, "we don't know you yet", or what the player did.

A lead always refuses a player who is wanted or below half health and, once the game has drink and weapons, one above 0.02 blood alcohol or armed. They also refuse a car that is damaged, below 15% energy or outside its weather limits.

|Vehicle|What the player may do|Limits while lent|
|---|---|---|
|`solar`|one sprint-road run|40 km/h|
|`formula-last`|two runs|12 kW and 40 km/h|
|`offroad`|two laps|none|
|`rover`|remote control|4 minutes inside the lot|
|`driverless`|two laps as passenger, then one driving|15 km/h, then 30 km/h|
|`hybrid`|one lap|30 km/h|

This year's race car and the sled are never lent. At 12 kW the race car covers 75 m in 7.49 s and stops from 40 km/h in 5.24 m. The solar car takes 9.20 s and stops in 7.87 m. One player gets one turn per vehicle per day.

**Timeline for an open car.** Time 0 is the E press beside the car.

|Time, s|Event|
|---|---|
|0|The framework reserves the seat.|
|0 to 2.4|Step over the side and sit, with seat contact at 2.0 s. Until then, E or S steps back out.|
|2.4 to 5.4|A member buckles the belts. The player can look around. E cancels.|
|5.4 on|Hold S for the brake and press E. The ready sound runs 1.5 s. Without the brake the lead says "Foot on the brake first."|
|1.5 after start|The accelerator is live.|

Ordinary cars have no belt wait. This one tells the player that the car is different. Getting out takes 3.5 s, 1.0 s for the belts and 2.5 s to climb out, within the 5 s rule. It works below 0.55 m/s, the framework's limit. Closed cars use the framework's own timing. Seat and belt times are chosen.

Driving uses the ordinary controls and camera. A small screen shows speed in km/h and charge in percent. For the rover the player stands still with the remote, and the camera follows 2.6 m behind the rover. W, A, S and D drive it, the mouse turns the mast camera, and left click closes the gripper. If someone bumps the player, control returns to their body at once. Beyond 120 m in the open, or 40 m behind a building, the rover stops.

**Ending.** The turn ends in the stop box, at the cone gate, when time is up, or when the player gets out. Allowed ground is the coned road or the lot. At 2 m off it the lead shouts, and at 6 m presses the remote stop. The stop removes drive power at once and leaves brakes and steering.

### Damage, theft and trouble

`damage-model` owns the damage. Register these parts of each vehicle with its `registerPart`: frame, front, rear, left and right side, each wheel with its arm, battery or engine, and each sensor. Bodies weigh what the table says, so a sedan throws a race car aside.

- **Scrape.** A part between 50 and 99 condition. Repaired in 2 days.
- **Breakage.** Any part below 50, or a wheel off. The session ends, `harm` is set, and the car goes to `opened` for 10 days, the broken part on the bench. A competition in that time still goes ahead.
- **Destroyed.** The frame at 0. The car is gone, and the bay returns to `frame` on 1 September.

Repair times are chosen. Hurting a person is handled like any car crash and ends the session.

**Taking one.** The race cars and the solar car need a key switch. The lead carries the key, and a spare is in a locked steel box on the back wall of N3. The off-road car has a pull cord and no key (chosen). Taking one without leave, or driving a lent one more than 30 m off the allowed ground, goes through `city.state.access(id, false, witnesses)` as car theft. That call reports each id only once, so give every taking its own id, the vehicle and date. `Connections.witnesses()` counts only people within 13 m who can see the player. Members run after it for 40 m, call it in, and won't talk to the player for 30 days. They fetch an abandoned vehicle the next morning. Once `traffic-enforcement` exists, a race car on a public road is unroadworthy: no plate or headlamps.

The remote stop reaches 100 m. A stolen electric car still in range 1.5 s after a member sees the theft loses power.

### Sound

Use recordings through `sound-asset-pipeline`, except for the ready sound's tones.

|Source|Sound|Level at 7 m, dBA|
|---|---|---|
|Race car|whine that follows the motors, tyre noise, suspension knocks|62 at 40 km/h, 74 at 95|
|Solar car|hub hum, tyre hiss, a hollow body rattle|50 at 40 km/h|
|Off-road car|single-cylinder engine up to 3,800 rpm, belt slur, stones on metal|78 at full power|
|Rover|six small gear motors, wheels on gravel, a click from the arm brake|48|

The race car's motor turns 11 times per wheel turn and has five pole pairs (chosen), so it whines at 5 × 11 × speed ÷ (2π × 0.203): 479 Hz at 40 km/h and 1,138 Hz at 95 km/h. The off-road engine fires every second turn, 31.7 times a second at 3,800 rpm. Levels are chosen.

## States and edge cases

**Place of a vehicle.** `bay`, `moving`, `staged` at a session, `running`, `lent`, `returning`, `away`, `taken` and `stranded`. The normal round is `bay → moving → staged → running or lent → staged → returning → bay`. `away` starts only from `bay`, so a vehicle that is out goes home first.

**The player arrives in the middle.** Each vehicle is put where the schedule says, with its members, or at the next point of its route that is 1.0 m clear of the player.

**The room unloads.** This item draws vehicles, bay doors and members in its own scene group, not in the room, so they stay when the player moves between levels 1 and 2. Indoor movement runs while either level is loaded. Otherwise the car appears at the west door when it is due.

**Blocked route.** A parked vehicle in the way for 5 minutes cancels the session and the vehicles go home. Once `towing-and-impound` exists, members call it first.

**Player inside a closing bay.** At closing time a member asks them out twice, 30 s apart, then leaves the door up.

**Turn interrupted.** Rain, an attack or a collision ends a turn as the remote stop does. If the player is knocked out in the seat, members pull them out in 4 s. With no member left, the car loses power after 10 s. A lent car left alone for 60 s ends the turn and the pushers fetch it.

**Rover upset.** A member walks over and rights it in 8 s. Water deeper than 0.15 m counts as a breakage.

**Failure and late results.** If a model fails to load, that bay shows its stands and tool cart, never the old prototype. It is tried again after 30 s and at the next visit. A result from an earlier start is thrown away. Catch errors in `setup`, since a throw there stops the whole game. The hall then has no vehicles. A throw in `update` removes the item until reload, and `teardown` frees the seats, walls, listeners and road closure.

**Reload.** Saved are each vehicle's damage and repair date, the days of help, talk and harm, turns used today, position and energy of a taken or stranded vehicle, the seed, and leases. Stage, staffing and sessions are computed again. A reload during a turn puts the player beside the car at its start and uses up the turn. An unknown vehicle id is dropped with one warning. Ten vehicles × 200 bytes plus 40 dates × 12 bytes is 2.5 KB. The limit is 6 KB (chosen).

**Clock jumps.** After a jump of more than 10 minutes, vehicles are placed from the schedule and missed sessions aren't replayed.

## Interfaces

### Files and start

Put code in `src/things/student-design-team-vehicles/`: `thing.ts`, `index.ts`, `rows.ts`, `stages.ts`, `staff.ts`, `move.ts`, `sessions.ts`, `guest.ts`, `autonomy.ts`, `rover.ts`, `lab.ts` and tests. Blender scripts go in `tools/things/student-design-team-vehicles/` and exports in `public/assets/things/student-design-team-vehicles/`.

Require only these features, which exist today: `world-streaming`, `campus-building-registry`, `campus-room-registry`, `level-of-detail`, `game-clock`, `weather-system`, `environment-state`, `surface-weather-layer`, `resident-model`, `physics-and-ragdoll`, `damage-model`, `events-calendar`, `interaction-arbitration`, `player-activity-state`, `inventory-and-ownership`, `perception`, `sound-asset-pipeline`, `audio-system`, `sign-face-generator`, `localized-text-system` and `save-state`. `ctx.get` throws for any other. Import `readAsset` and `loadLevel` from `src/things/asset-pipeline/index.ts` and `registerFinish` from `src/things/material-library/index.ts`.

### What it offers

- `list()`, `read(id)`: body, stage, place, condition, energy, driver.
- `stage(id, instant)`: stage and parts on any date.
- `takeBuild(owner, id)` returns a lease. Use it with `setStage(lease, stage, parts)`, `absence(lease, from, to, card)` and `releaseBuild(lease)`. While a lease is held its stage replaces the date table's.
- `registerProject(owner, row)`: a built thing for bay W6, with id, mesh loader, footprint, stage names and lead. It is refused with `too-large` over 5.0 × 3.0 × 2.6 m, which must pass the west door, or `no-bay` when W6 is taken.
- `session(date)`: that day's sessions, vehicles and reasons for cancelling.
- `ask(actor, id)`: the willingness value, the answer and the reason.
- `lend(owner, id, actor, limits)` and `end(turn, reason)`: a lent run for another item.
- `on(kind, fn)` for `stage`, `moved`, `run`, `lent`, `ended`, `damaged`, `taken`, `returned`. An unknown kind throws, and a listener that throws is removed and reported.

Every call returns `ok`, `unknown`, `in-use`, `away`, `damaged`, `too-large`, `no-bay`, `refused`, `loading` or `stale`. A refusal changes nothing.

### What it uses

|Service|Use|Until it exists|
|---|---|---|
|`vehicle-framework`|`define` for each row, `registerSource`, seats, `access`, remote controller handoff, permission that expires on this item's clock, energy in whole Wh or mL|milestones 1 to 6 use this item's own mover. Milestone 7 waits for it|
|`vehicle-catalogue`, no spec yet|price, theft appeal and names by body number|`rows.ts` holds them, with a theft appeal of 0.05 from 0 to 1|
|`vehicle-handling-physics`|`register`, `control`, `setEngine`, `setLoads`|the mover follows its path at the speeds above. `handling` in `src/road-contact.ts` can't take these rows, because it knows only bodies 0 to 3|
|`battery-electric-cars`|body 76 and `body(k)`|the present `hatch.glb`, with the kit's plate fitted to its roof|
|`campus-service-vehicles`|`closeRows(owner, rows)` for rows 1463 and 1049, and a pause of its stop at (132.5, −353.5) during a move|cones with collision. No lane passes within 6 m of either row today|
|`character-animation`, `everyday-motion-library`|crouched work, pushing, buckling|standing reach from `src/gestures.ts` and the walk with raised hands|
|`vehicle-lights`, `vehicle-audio`|status lamp and motor sounds|own emissive lamp and own looping recordings|

Until the framework exists, keep team vehicles out of `Driving.map`: `Connections.vehicle` offers any car in it for $12 or to steal.

Members are residents with an engineering role from `residents.role`, each bound once by `residents.alias` to a number from 9,400,000,000 up, a range nothing else uses. The player can talk only to people in `crowd.selected`, 43 on a computer and 26 on a phone. Milestone 3 supplies members through `crowd.guests`, the list of providers that [personal records](personal-records.md) plans, or adds it. Any who don't fit are drawn with `Person`, as in `src/yard-life.ts`, and can't be talked to. `Connections.talk` has no place for another item's replies, so milestone 7 adds a list `city.topics`, called beside `numbers.topic` with the same three arguments, and puts the lead's offer there. The other E prompts are `interaction-arbitration` providers.

### Who decides

- Framework permission decides who may start a vehicle, and this item only grants and ends it.
- In the driverless car the member's hands beat the program, the remote stop both, and the brake pedal all.
- `damage-model` decides whether a car can run. The stage table never repairs a damaged car early.
- `events-calendar` decides whether a session is on. Its `register` only changes sessions it already has, so add new ones to the yearly list with `add` in `src/things/events-calendar/programmes.ts`, status `estimated` and cancellation `storm or operator`: a row that says `rain` ends the moment it rains. Cancel with `report(owner, receipt, {revision, change})`, revisions counting up from 1 and an https source. A cancelled row keeps the cars home.
- The room's walls belong to `engineering-5`, which must keep the nine bay records and the west opening, or supply new ones.

### What dependents receive

- `comp-design-teams` gets `takeBuild`, `setStage`, `absence`, `lend`, the `run` event with times, and `registerProject` for things like a rocket.
- `engineering-5` gets the bay records, door states and staffing counts.

### Changes to existing code

- `src/eng-foyer.ts`: remove the `prototype` call in `workBay`, the whole `prototypeCar` function, its two calls and their `r.block`. Split the `r.wall` across each bay front, so the door part has its own barrier, `breached` while it is up. Keep the blue posts.
- `src/exhibits.ts`: delete `prototype`, which has no other caller.
- West opening: in `src/eng-plan.ts` call the existing `exteriorOpening` for outer edge 4, with width 3.20 m, level 1 and height 6.045 m. It cuts `Physics.shells` and the room's outer wall, and `Interiors.scan` then moves the player between level 1 and the outdoors. But `engineeringSkin` in `src/eng-shell.ts` must cut the façade with `aperture`, `planWalls` in `src/eng-structure.ts` must open the inner wall at x −52.07, and the overhead door needs its own barrier, `breached` while it is up.
- To see in from outside, keep level 1 loaded while that door is up, with `registerOpening` of `level-of-detail`, as its `street.ts` does for Engineering 7.
- The ramp is a function in the room's `decks`, added as `garage` builds level 1. It gives no height while the ramp is away.
- Indoors a vehicle can't use `Driving.step`, whose `probe` refuses any point inside a building. `move.ts` follows its own path and adds the vehicle's walls to `phys.vehicles` in every `update`, since `transit.tick` empties that grid each frame.
- `src/main.ts` gets a `designTeams` getter in `walk`.
- These tests read Engineering 5 and must pass: `tests/engineering.test.mjs`, `photos`, `rooms`, `teaching-access`, `approach` and `door-distance`. Milestone 5 also runs `tools/things/events-calendar/coverage.test.mjs`.

### Lab

`walk.designTeams` exists only on localhost with `?qa`. Milestone 1 gives `reset({seed})`, `room(x, z, targetX, targetZ, level)`, `view(eye, target, fov)`, `detail(level)`, `audit()`, `failNext(id)`, `step(seconds)`, `record()` and `dispose()`. `room` loads that level of Engineering 5 through `walk.rooms.load`, enters it, waits for `ready`, puts the player at a room point and turns the camera to the target, 0.6 m above the level 1 floor. Milestone 2 adds `show(id, stage, pose)`. Milestone 3 adds `staff(bay, count)` and `day(date)`. Milestone 4 adds `move(id, from, to, options)` and `door(name, open)`. Milestone 5 adds `session(name, minute)`, `run(id)` and `people(list)`. Milestone 6 adds `lot(id, pose, options)` and `person(path)`. Milestone 7 adds `answer(id, outcome)`, `history({helped, known, harm})` and `turn(id)`. Milestone 8 adds `damage(id, part, condition)`, `take(id)` and `roster()`. `day` gives this item alone another date. `step` moves the clock service on by a second with its `skip` after every 60 steps. `reset` fixes the seed, clears history, sends vehicles home and removes others.

## Coverage

|Place|Data|Count|
|---|---|---|
|Level 1 bays|`garage` in `src/eng-foyer.ts`|9 bays: 8 vehicles and 1 open bay|
|Show floor|the present car positions|2 retired cars|
|West vehicle door|outer edge 4 of Engineering 5, inferred from row 2290|1|
|Route|rows 2290, 986 and 1463|128.6 m|
|Test sites|row 1463, s 4 to 140, and area 176|2|

That makes ten vehicles, three of them race cars.

The outdoor route runs through these points: (136.17, −351.42) at the door, room (−71.8, 55.5), room (−71.9, 46.8), (182.77, −398.64), (187.63, −401.03), (178.58, −417.91) and the start line at (196.20, −427.37). In Node its centre line, once out of the door, keeps 2.3 m or more from every wall and post. A wall runs along room z 52 from x −52 to −68, 2.1 m from the door's centre line, so the route bears away to z 55.5. Vehicles for the lot leave row 1463 at (237.10, −449.31).

None appears in ordinary traffic or in Kitchener. Competitions are only absences.

## Art direction

**Silhouettes.** Each outline must be recognisable at 40 m.

- `solar`: a smooth white drop with a clear bubble set forward, covered wheels, a blade tail and dark blue cells in 24 strips on its back.
- `solar-old`: a wide flat wing with a small bubble and four thin fairings below.
- `formula`: open wheels on thin moving arms, a needle nose, a front wing 0.05 m off the ground, side pods, a two-part rear wing and a tall roll hoop with the status lamp under its top.
- `offroad`: a cage of bent steel tube on tall knobbly tyres, engine behind the seat.
- `rover`: six wheels on jointed side arms, a flat box, a five-joint arm folded in front, a camera mast.
- `driverless`: a grey hatchback with three spinning cylinders on a roof plate and a rail on its bumper.
- `hybrid`: a plain SUV with a roof antenna, a cable taped along the sill and switches on the dash.
- `sled`: a long caged steel frame with five seats in a row, a painted cowling and four grey concrete skis.

**Materials** from `material-library`: painted composite, satin carbon weave at 2 mm, aluminium, black steel tube, clear plastic, rubber, dark cells under clear film, sealed concrete and orange cable cover. Race cars keep today's gold `0xf2b11f` and black.

**Hand work and wear.** Panel gaps vary from 3 to 6 mm, with zip ties, tape and hand-written labels. This year's race car has stone chips on 2% of its front and last year's on 6%, with one nose corner repaired in another black. These values are chosen.

**Text.** Numbers are 0.25 m high, or 0.18 m on the off-road car. Boards over the bays, from `sign-face-generator`, say "Solar Car", "Formula Electric", "Off-Road", "Rover", "Driverless", "Hybrid" and "Concrete Toboggan". Stickers name at most eight invented shops.

**Lamps.** The status lamp flashes red at 3 Hz, half on and half off, while high voltage is on, and is steady green otherwise. The rover's lamp is blue under remote control and red when driving itself (chosen).

**Detail with distance.** Three levels go through the asset pipeline as `l0`, `l1` and `l2`. Level 1 keeps every outline and opening and moves cables and bolts into the maps. Switch at 14 m and 45 m (chosen), farther if the comparison check shows a difference.

|Body|Level 0 triangles|Level 1|Level 2|
|---|---|---|---|
|210, 211, 212, 213, 214, 215, each|14,000|4,000|900|
|Driverless kit|2,500|900|200|
|Hybrid kit|600|200|60|
|Stands, plates, carts, cones, ramp, signs in view|8,000|4,000|1,000|

The worst view is the hall with all ten. On the laptop five own bodies use level 0 and three level 1: 5 × 14,000 + 3 × 4,000 + 3,100 of kits + 8,000 of equipment = 93,100 triangles, below the 100,000 that `performance-budget` gives a new item. The phone shows two at level 0, three at level 1 and three at level 2: 28,000 + 12,000 + 2,700 + 1,500 of kits + 4,000 of equipment = 48,200, below 50,000. The road cars under the kits and the members are charged to their own items.

Bodies of one type are drawn as instances. Six bodies × up to three materials is 18 draws, wheels 4, kits 3 and equipment 5: 30 of the allowed 32. The phone merges lamps into the main material: 6 × 2 + 1 + 2 = 15 of 16.

**Texture memory.** Three shared 2048 × 2048 maps (colour, normal, and packed roughness, metal and occlusion) in KTX2 files named `.ktx2.bin`. At one byte per texel with mipmaps each is 5.59 MB, so three take 16.78 MB. The phone uses 1024 × 1024, 4.19 MB in all. Of 16 cells of 512 × 512, 12 go to the six own bodies, one to the kits, two to equipment and one to signs. Geometry is at most 6 × 0.75 = 4.5 MB. The totals of 21.3 MB and 8.7 MB are below the limits of 32 MB and 16 MB.

**Reference asset.** Render each vehicle beside `sedan.glb` in the same light and scale. Once `art-reference-set` is built, use its `compareReference`. The solar car is 0.26 m longer than the sedan and 0.32 m lower.

## Milestones

```json
[
  {"title": "Solar car and race cars replace the copied prototype", "goal": "Build bodies 210, 211 and 212, put them in bays N3 to N5 and on the show floor, remove the old cars, and add the lab."},
  {"title": "Off-road car, rover, driverless car, hybrid and concrete sled", "goal": "Build bodies 213, 214 and 215 and the two kits, fill the remaining bays, and show the same hall from the gallery above."},
  {"title": "Builds that change with the date and people at work on them", "goal": "Add the seven stages with their parts, the yearly table, the competition cards, staffed bays with members working, and bay doors that open."},
  {"title": "Out the west door by hand", "goal": "Cut the west vehicle door, add the ramp, and let members push vehicles from bay to test sites, stopping for people, with a place for the player to help."},
  {"title": "Open house and sprint mornings", "goal": "Register the sessions, hold the open house in the hall, and run closed-road sprints with marshals, timing and weather limits."},
  {"title": "Evenings on the gravel lot", "goal": "Run off-road laps, rover tasks and driverless laps on the mapped loop, with the driverless car stopping for people in front of it."},
  {"title": "A short drive when a team lead offers one", "goal": "Add the talk, the willingness rule, seating and belts, lent driving with limits and remote stop, and the rover's remote control."},
  {"title": "Damage, theft, saving, project hooks and full coverage", "goal": "Add damage and repairs, keys and theft, saving, leases and projects, pass the detail and speed checks, and prove every place in the coverage table."}
]
```

## Acceptance checks

### Setup for every check

None of these checks has been run. The places exist now, and each check's milestone delivers the rest. Positions, clearances and lines of sight were worked out in Node, not seen drawn. Report a check that needs a missing item as not run.

Run on Ralph with `capture-harness`, 960 × 540, scale 1, fresh storage and `?qa`. The case's `when` is the check's time below, its `sky` Clear and its `seed` 412. `walk.clockQA.pin` won't do, because it moves the shown date but not the clock that `events-calendar` reads.

1. Wait for the body class `ready` and for `walk.things.ready`, then call `walk.freeze()`.
2. Indoors await `walk.designTeams.room(...)`. Outdoors await `walk.go(east, south, yaw, pitch)`, which must return true. Then await `walk.streaming.drain()`.
3. Call `walk.designTeams.reset({seed: 412})`, set up the check, then `walk.step(1/60)`.

The harness's clock stands still, so use the lab's `step(seconds)` to pass time. A wide view is `view(eye, target, 55)`, which doesn't follow the player. For one inside the hall, first put the player at room (−50.5, 51.3), out of the way. Yaw 0 looks north and positive pitch down.

|Time|Value|
|---|---|
|WED|`2026-05-20T17:30:00-04:00`, a term Wednesday|
|SAT|`2026-05-23T10:00:00-04:00`, fourth Saturday|
|THU|`2026-05-21T18:00:00-04:00`|
|TUE|`2026-05-19T18:00:00-04:00`|
|OPEN|`2026-05-13T17:30:00-04:00`, second Wednesday|

|Pose|Player at, then yaw, pitch|Looks at|
|---|---|---|
|BAY-N3|room (−20.29, 53.6), −1.074, 0.148|centre of N3, 6.7 m away|
|BAY-N5|room (−8.56, 54.2), −1.074, 0.136|centre of N5|
|BAY-S7|room (−38.83, 52.0), 2.067, 0.140|centre of S7|
|SHOW|room (−20.5, 57.4), −3.014, 0.124|both show cars|
|DOOR|128.38, −356.93, −2.180, 0|west door, from outside|
|START|202.39, −422.18, 0.873, 0.130|start line, 8.1 m away|
|FINISH|259.56, −453.54, −0.231, 0.115|finish line, 10.3 m away|
|LOT-A|235.57, −465.79, 0.496, 0.167|loop at (232.72, −471.06)|
|LOT-R|223.83, −475.92, 2.067, 0.337|(220.75, −474.25), 3.5 m away|

|Wide camera|Eye: east, height, south|Target|
|---|---|---|
|HALL-W|136.65, 9.645, −347.76|153.11, 7.045, −325.97|
|HALL-E|159.64, 9.645, −312.45|144.76, 7.045, −335.10|
|BAYS-E|147.71, 8.445, −313.38|161.20, 6.645, −320.69, N3 to N5|
|BAYS-W|145.78, 9.245, −330.06|153.78, 6.645, −334.40, N1 and N2|
|BAYS-S|149.21, 9.245, −336.33|141.21, 6.645, −331.99, S7 to S9|
|SHOW-W|158.82, 9.245, −318.37|149.94, 6.645, −313.56, show cars|
|DOOR-W|118.23, 15.015, −366.22|(135.8, 7.2, −352.1)|
|SPRINT-W|192.25, 14.622, −409.36|222.64, 6.699, −441.55|
|LOT-W|220.43, 16.871, −443.36|234.42, 6.927, −480.52|

HALL-W and HALL-E can't see into any bay.

### Checks

1. Milestone 1, player view. WED, BAY-N5, then BAY-N3. The solar car is white with number 31, the race car gold and black with E14. `audit()` gives lengths of 4.95 and 2.90 m and widths of 1.85 and 1.42 m, each within 0.005 m, tyres on the floor at 6.045 m within 0.01 m, and 0.82 m ± 0.02 m between the solar car and both the door and the back wall.
2. Milestone 1, player view. WED, SHOW. The retired solar car and the race car E12 stand behind ropes, and the player can't walk through either.
3. Milestone 1, wide view. WED, BAYS-E and SHOW-W. The two solar cars differ in outline, and the three race cars share a body with numbers E14, E13 and E12: 2026 − 2012 = 14. Render each beside `sedan.glb` in the same light.
4. Milestone 1, edge case. Call `failNext('formula')` and enter the hall. N3 shows stands and a tool cart, and the other cars load. After 30 s of `step` the car is there. Restart the features twice: `audit()` counts the same meshes, walls and listeners. Nothing calls `prototype`, and the tests named under Interfaces pass.
5. Milestone 2, player view. WED, BAY-S7, then `room(x, 53.6, x, 46.9)` for N1 and N2 and `room(x, 52.0, x, 59.1)` for S8 and S9, with x from the bay table. They show the vehicles of the bay table, with the sled `stored` as a bare frame on the back wall.
6. Milestone 2, wide view. WED. Call `show('sled', 'complete')`. BAYS-E, BAYS-W and BAYS-S show eight vehicles in eight bays, and `room(−44.7, 52.0, −44.7, 59.1)` shows the covered bench in W6. Then `room(−33.0, 48.3, −33.0, 59.1, 2)`, in the gallery, shows S7 to S9 from above in the same state.
7. Milestone 2, edge case. In Node, place each vehicle's box, widened by 0.05 m, at its bay pose. None meets a wall, bench, column or door frame.
8. Milestone 3, player view. BAY-N3 with `day` set to 1 September 2025, 15 November 2025, 20 January 2026, 10 March 2026 and 28 April 2026. The bay shows a bare frame, wheels without panels, cables with the panels against the wall, the finished car, and the card "At competition. Back Monday", since 4 May 2026 is a Monday six days later.
9. Milestone 3, player view. WED, `staff('N3', 3)`, BAY-N3. The door is up. Over 90 s three members work, tools in hand, and change jobs, and nobody slides or passes through the car.
10. Milestone 3, wide view. WED, HALL-E with ordinary staffing. `audit()` counts six staffed bays with their doors up, N1 among them, since the rover leaves in seven days, and 12 to 14 members. In cases at 14:00 and 03:00 it counts three and none.
11. Milestone 3, edge case. In Node call `stage` for all vehicles on every date from 1 September 2025 to 31 August 2027. Each has exactly one stage a day. Seven change stage and `formula-last` doesn't. With the player inside N3, `staff('N3', 0)` leaves the door up, and a member speaks twice, 30 s apart.
12. Milestone 4, player view. WED at room (−40, 51.0) facing the hall line, `move('solar', 'N5', 'west')`. Four people bring the car past. It turns 1.571 rad in 4.5 s ± 0.2 s and travels at 1.1 m/s, and no wheel slides sideways except on the plates. With the player at room (−40, 53.6) the car stops 1.2 to 1.5 m away and somebody speaks.
13. Milestone 4, wide view. WED, DOOR-W, `move('solar', 'west', 'start')`, then the player pose DOOR. The west door is up, the hall floor shows through it, and the car crosses the ramp's crest without touching. It keeps at least 0.9 m from the wall along room z 52 and reaches the start in 128.6 ÷ 1.1 = 117 s ± 6 s.
14. Milestone 4, edge cases. With three pushers, `move('solar', 'start', 'west')` stops on the slope near (185.0, −399.7), because 3 × 130 = 390 N is less than 397 N. The player takes the free place with E and holds W: it moves on with 4 × 130 = 520 N. After 20 m `helped` is set. Walk out through the open west door: 2 m out the player stands outdoors at 6.18 m ± 0.03 m, and walking back in reaches level 1 at 6.045 m. The door reopens when closed on the player.
15. Milestone 5, player view. SAT, START, `run('formula')`. The lamp flashes red three times a second. The ready sound starts 1.0 s into the timeline and lasts 1.5 s. The car leaves at 4.25 s. In a second run, from FINISH, the display shows 4.02 s ± 0.15 s and the car stops between s 120 and s 130.
16. Milestone 5, wide view. SAT, SPRINT-W. Cones run from s 4 to s 140 and visitors stand 6 m or more from the centre line. Then OPEN, HALL-W. Three cars and the rover are in the hall, with at least 2.7 m free to their north and at most 18 visitors. In BAYS-S the hybrid's bay has the card, since 13 May is within 10 to 19 May.
17. Milestone 5, edge cases. SAT. Put a person 5 m from the centre line at s 60: no run starts for 60 s. Move them to 7 m: a run starts. Step them onto the road at s 90 at 5.0 s: the car has no drive power within 0.4 s and brakes. After `walk.waterloo.set({sky: 'Rain', minute: 600})` running stops, and after 20 minutes the cars go home. In Node, `session` for 2026 gives open houses on 14 January, 13 May and 9 September, and twelve sprint mornings: 2 a month × 6 months. `events-calendar` holds each row once, also after a restart.
18. Milestone 6, player view. TUE, LOT-A, `lot('offroad')`. Three laps take 18 to 24 s each. The wheels follow the logs and stones fly from the rear tyres. Then THU, LOT-R, `lot('rover')` at (220.75, −474.25): all six wheels stay on uneven ground, and the arm lifts a pipe.
19. Milestone 6, wide view. THU, LOT-W. The driverless car laps the loop at 15 km/h ± 0.5 km/h with its blue strip lit, right of the centre line by 0.4 m ± 0.15 m, and never comes within 0.5 m of a post, cone or person. The rover works inside the loop.
20. Milestone 6, edge cases. THU, `lot('driverless')` at 15 km/h with `person` standing on the loop 20 m ahead. The brakes come on 7.56 − 2.08 = 5.48 m ± 0.3 m before them, and the car stops 1.8 to 2.8 m away. It moves 2.0 s ± 0.1 s after they step aside. For a person 1.5 m to the side of its path it doesn't stop. The rover climbs the 20° ramp and stops at a 0.30 m step.
21. Milestone 7, player view. SAT at START, `answer('formula-last', 'yes')`. Talk to the lead and accept. At the car press E. Seat contact is at 2.0 s and the belts are done at 5.4 s, each ± 0.05 s. E without the brake starts nothing, and the lead speaks. With S held, E plays the sound for 1.5 s, then W moves the car. Full power gives 75 m in 7.49 s ± 0.25 s and at most 40.5 km/h. Getting out takes 3.5 s ± 0.05 s.
22. Milestone 7, wide view. THU, LOT-W, `turn('rover')`. The player stands while the rover moves. Its own camera stays 2.6 m ± 0.1 m behind the rover. When a person bumps the player, control returns within one step and the rover stops.
23. Milestone 7, edge cases. In Node the willingness value is 0.25 for a stranger in a crowd, 1.00 for a helper known three days at a quiet session, 0.50 for the same with harm, and 0 for the stranger with harm. Rain, 40% health and 14% charge each give a refusal at any value. In a solar car turn, steer off the road: a shout comes at 2 m and drive power ends at 6 m, brakes still working. Walk away: the turn ends after 60 s.
24. Milestone 8, player view. SAT, START. `damage('formula-last', 'front', 40)`. The wing hangs and the session ends. With `day` at 24 May the car is `opened` in N4 with its nose on the bench, and 10 days after 23 May, on 2 June, it is whole. At 70 instead of 40 it is whole on 25 May.
25. Milestone 8, wide view. TUE, LOT-W, `take('offroad')` with nobody within 13 m, and again after `reset` with members inside that distance and in sight. Both are recorded as car theft, the first with no witness and no fine. In the second members run at most 40 m. The race car needs its key to start.
26. Milestone 8, edge case. Damage one car, take another to (300, −480), set a history, then reload. Everything comes back, and next morning the car is home. Reload during a turn: the player stands beside the car with no turn left that day. An unknown vehicle in the save gives one warning and no other change. A second owner's `takeBuild` returns `in-use`, and a project 6 m long `too-large`.
27. Milestone 8, performance. WED, HALL-W with all vehicles, six staffed bays, for 60 s, then SAT, SPRINT-W during a run. Compared with the feature off, on Ralph the item adds at most 1.0 ms of processor time (95th percentile), 32 draw calls, 100,000 triangles and 32 MB. With the phone profile it adds at most 2.0 ms, 16 calls, 50,000 triangles and 16 MB. These are `performance-budget`'s starting shares for a new item, not measurements, so record the hall without this item before milestone 1. Read calls and triangles from `walk.info()`. Time it in an ordinary page, since the harness replaces `performance.now`.
28. Milestone 8, detail pictures. WED, frozen. Take every own body and kit at full detail and each reduced level from one pose at its switch distance, in the hall and on the lot. No more than 0.1% of pixels may differ by over 2 of 255 in any channel, and none by over 8. If a distance fails, move it out and repeat check 27.
29. Milestone 8, coverage. `roster()` lists ten vehicles, nine bays, one west door marked inferred, one route, two test sites, and no vehicle anywhere else in the map. On each day of 2026 without a session or absence, all ten are in the hall.

## Out of scope

- Joining a team, building parts, travel and competing: `comp-design-teams`.
- The rest of Engineering 5: `engineering-5`.
- The hatchback under the driverless kit: `battery-electric-cars`. The centre's pickups and trailers: `full-size-pickups` and `campus-service-vehicles`.
- Riding a sled on snow: `sledding` and `sleds-and-toboggans`.
- The university's open house: `event-open-house`. The player's builds: `vehicle-builds-and-mods`.
