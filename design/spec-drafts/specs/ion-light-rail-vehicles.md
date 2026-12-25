# ION light rail vehicles

## Summary

ION trains become 15 individual five-section trains, numbered 501 to 515, each 30.2 m long, with a blue roof line over white panels and black glass, a cab at both ends, folding joints and a pantograph that follows the wire. A rider presses the lit door button, walks in, takes one of 56 seats or 144 standing places and reads the next stop on a screen. A train keeps its number, wear, faults and passengers when it leaves view, changes trips or parks for the night. The Blender model replaces the train that today's code draws, while tracks, timetable and platforms stay with their owners.

## References

I read every page and photo below on 24 December 2026. I watched no video and did not run the game. "Inferred" numbers come from photos or a sister vehicle. "Chosen" numbers are design choices. No train's frame time, memory or draw cost has been measured.

### Published facts

- [Railway Gazette, 16 February 2017](https://www.railwaygazette.com/urban/2017/02/16/first-waterloo-lrv-leaves-bombardier-factory/): five modules, 30.2 m long, 2,650 mm wide, fully low floor.
- [Wikipedia, Flexity Freedom](https://en.wikipedia.org/wiki/Flexity_Freedom): 3.6 m high, 80 km/h, 750 V DC by pantograph, powered end bogies, 25 m minimum curve, 1,435 mm gauge, two cabs, up to four wheelchairs, 15 cars for Waterloo.
- [Wikipedia, Ion](https://en.wikipedia.org/wiki/Ion_rapid_transit): 50 km/h on streets, 70 km/h in corridors, depot on Dutton Drive.
- [Transit Toronto, cars 6200 to 6275](https://transittoronto.ca/streetcar/4524.shtml): the sister Toronto car, 56 seats, 48,200 kg empty, 3.84 m high, vertical curves of 122 m and 244 m.
- [GRT, ION light rail](https://www.grt.ca/ion): Press the red button when the light turns green, black platform sections, middle doors for mobility devices, bikes and strollers, yellow emergency strip, intercom, stops on screens.
- [GRT, accessibility](https://www.grt.ca/rider-information/accessibility-on-buses-and-trains/): Priority areas by the double doors with padded backrests or fold-down seats, blue floor boxes, a blue button that keeps doors open longer.
- [Global News, 20 June 2019](https://globalnews.ca/news/5408173/rules-ion-trains-kitchener-waterloo): A gong for warnings and a horn for danger.
- [Sustainable Waterloo Region, 23 September 2019](https://www.sustainablewaterlooregion.ca/?p=10812): Button in the middle of the door, charging ports, riders hold bikes.

The wishlist gives 56 seats and 144 standing. A 2019 television report gave 60 and 140, but the sister car has 56 seats, so use 56 and 144.

### Photos

From 73 photos I looked at on Wikimedia Commons:

- [514 in service livery](https://commons.wikimedia.org/wiki/File:Ion_Flexity_Freedom_514_service_livery.jpg), 9 June 2019. Livery, wheel covers, doors and pantograph position.
- [504 at Millhaven, side](https://commons.wikimedia.org/wiki/File:Ion_LRV_504_in_Millhaven_(24879367388).jpg) and [whole train](https://commons.wikimedia.org/wiki/File:Ion_LRV_504_in_Millhaven_(23899348197).jpg), 30 November 2017. Roof boxes, joints and nose.
- [506 inside, view 6](https://commons.wikimedia.org/wiki/File:Flexity_Freedom_506_University_of_Waterloo_Station_6.jpg) and [view 7](https://commons.wikimedia.org/wiki/File:Flexity_Freedom_506_University_of_Waterloo_Station_7.jpg), 19 September 2018. Seats, poles, joints, lights and screens.
- [513 with its coupler folded](https://commons.wikimedia.org/wiki/File:Waterloo_Region_ION_-513_Offload,_2018-10-23_(44798644694).jpg), 23 October 2018. The nose cover and coupler.
- [505 at night](https://commons.wikimedia.org/wiki/File:ION%27s_first_night_testing,_LRV_-505,_2018-10-29_(30683918977).jpg), 29 October 2018. White headlamps and blue roof lamps in front, red lamps behind.
- [513, 505 and 515 at Fairway](https://commons.wikimedia.org/wiki/File:ION_LRVs_waiting_at_Fairway_Station.jpg), 26 May 2026. The same livery.
- [504 at Mill](https://commons.wikimedia.org/wiki/File:A_Train_at_Mill_Station.jpg), 27 July 2024. The front sign, lamps and single wiper.

They show ten of the numbers 501 to 515, and no advertising wrap.

### What the game has now

[light-rail.ts](../../src/light-rail.ts) draws the train in code. Its 30.2 m length is right. It has 32 seat cushions but only 16 usable places, no fold-down seats, end wheels 0.75 m too close to the joint, a maker's name on the body, and two fixed numbers, 504 southbound and 502 northbound. [transit.ts](../../src/transit.ts) moves it, opens all four platform doors together and carries the player.

[ion.ts](../../src/ion.ts) keeps the timetable: 83 southbound and 90 northbound trips, from 28,775 s after midnight. It runs two trains, capped at 9.65 m/s between the stations and 10 m/s outside them. In bus-duty mode `main.ts` makes no `Shift`, so four `Lrv` objects circulate without a `Run`, at up to 13.94 m/s.

Each train already carries people. `Crowd.riders` puts a driver and seven seated riders on it, with resident IDs, and draws them only within 36 m. `Run` already brakes for people, vehicles and gates, and stops dead if it must, so no train hits anybody today.

## Player experience

The player stands on the University of Waterloo platform. A train comes in with white headlamps, small blue roof lamps and `301 Fairway` in amber letters, and stops with its four doorways on the black platform bands. A green ring lights on each platform-side door. The player walks up and sees `Open door`. One press of E opens that doorway: the leaves move out and then slide apart. The other three stay shut.

Inside are a dark grey floor, blue striped seats in facing groups, yellow poles, joints that bend on curves, and an amber screen with the next stop. The player can walk from cab wall to cab wall while the train moves. E sits on a free seat, lowers and takes a fold-down seat, holds a pole, or presses a red pole button to ask for the next door. WASD always gets the player moving again. A warning sounds before the doors close, and a closing door reopens on a person.

From the street the player hears a low electric hum and wheel noise, as today. Someone on the track gets the gong, then the horn and hard braking. After dark the riders show through the glass.

At the end of the line the operator walks to the other cab, and the lamps and signs change ends. A panel scratched on 505 is still scratched when 505 comes past again.

## Behaviour and numbers

### Coordinates and names

Use the [vehicle-framework](vehicle-framework.md) frame: origin on the rail tops at the middle of the train, +X right, +Y up, −Z towards end A. End A is always the Conestoga end. This is chosen, because the photos do not settle it. Today's code puts A at Fairway, so this is a deliberate swap. The line has no turning loop, so reversing changes the leading end and never renames a part.

Sections are S1 at end A to S5 at end B. Today's code measures `u` along the track towards Fairway and `v` across it. Convert with **Z = section offset + u** and **X = −v**. A southbound train opens its +X doors at today's island platforms and a northbound train its −X doors. The station supplies the side.

| Section | Offset, m | Half length, m | Doorway each side | Doorway centre u, m | Opening, m |
|---|---:|---:|---|---:|---:|
| S1, cab A | −11.467 | 3.633 | One leaf, `D1` | −1.044 | 1.079 |
| S2 | −5.161 | 2.359 | Two leaves, `D2` | 0 | 1.516 |
| S3 | 0 | 2.487 | None | none | 0 |
| S4 | 5.161 | 2.359 | Two leaves, `D4` | 0 | 1.516 |
| S5, cab B | 11.467 | 3.633 | One leaf, `D5` | 1.044 | 1.079 |

These are today's values. Keep them, because the platform bands and tests need them. The 514 photo agrees within 0.14 m. A train has 8 doorways and 12 leaves, 6 a side.

### Body

- Length 30.2 m and shell width 2.65 m. Railway Gazette. Today's shell is 2.634 m. Lamps, buttons and pods may project.
- Height of roof boxes: 3.60 m above rail. Wikipedia.
- Height of the blue roof edge: 3.27 m. Today's code and the 514 photo.
- Floor: 0.31 m above rail. Today's code. Every platform meets it.
- Ceiling: 2.53 m above rail, so 2.22 m of headroom. Chosen. Today's light panels end at 2.53 m.
- Aisle beside fixed seats: 0.84 m clear. Chosen so the walking tests pass.
- Empty mass: 48,200 kg. Inferred from the sister car.
- Rider mass when the resident has none: 75 kg, chosen. Full mass is 48,200 + 200 × 75 = 63,200 kg.
- Wheel radius 0.278 m, axles ±0.815 m from the bogie centre. Today's code.
- Bogie centres: S1 u = +1.30, S3 u = 0, S5 u = −1.30. S1 and S5 inferred from the 514 wheel covers, ±0.30 m.
- Mass split over the three bogies: 35, 30 and 35 percent. Chosen.

Move the end wheels from today's u = ±2.051 to ±1.30. Axles then sit at |u| = 0.485 and 2.115 m, under the seat blocks.

**Joints.** Four joints sit at z = −7.677, −2.645, 2.645 and 7.677 m. Each may yaw 16°, pitch 4° and roll 2° either way. Sections up to 6.31 m apart turn 6.31 ÷ 25 rad = 14.5° on a 25 m curve and pitch 6.31 ÷ 122 rad = 2.96° on a 122 m vertical curve. Today's sharpest place, 2,806 m along the southbound line, needs 13.91°, and the northbound maximum is 8.97°. Roll is chosen. Take poses from `centre()`. If a joint passes its limit, keep the pose, report `joint-limit` once and let the bellows stretch.

Give each bellows 12 folds, chosen from the photos, and close the gap on every side at all allowed angles. A floor turntable of radius 0.62 m, chosen, lies under each joint.

### Livery and signs

All colours are sRGB, chosen from daylight photos.

- **Roof edge:** blue `#1D4F9C`, full length. At each cab it runs down behind the windscreen as a tapering stripe and ends at the lamp band.
- **Upper band and lower panels:** white `#DDE0E3`, the lower with one soft crease.
- **Window band:** one unbroken black ribbon `#15181C`.
- **Nose:** near-black glass mask, roof cap and lamp band above a white bumper.
- **Joints and door bottoms:** black `#17181A`.
- **Marks:** three, redrawn as original geometry: a blue transit mark at the top of S3, a coloured `ion` word low on S1 and S5 next to the cab door, and small Region of Waterloo wording above the cab doors. Leave out makers' names.
- **Numbers:** 501A or 501B in white at the corner of each cab side window, and 501 at the centre of each nose.
- **Doors:** a strip of small white pictograms across each leaf at 1.05 m above the floor, chosen from the photo. The double doors add wheelchair, stroller and bike signs.

Each cab front has an amber sign behind the top of the windscreen, 1.30 × 0.22 m, and a run-number panel at the lower left, 0.26 × 0.10 m. S1, S3 and S5 each have a side sign, 0.62 × 0.14 m, over one window on both sides, centred at |u| = 0.10 in S1 and S5 and u = 0 in S3. All chosen from the photos. Letters are `#FFB84C` on `#090D10`, as in the [bus fleet](grt-bus-fleet.md). Southbound reads `301 Fairway` and northbound `301 Conestoga`. A stored train is blank. One running without riders reads `Not in service`.

### Lamps

Each side of a nose has two white lamps and, outside them, one amber lamp with a red ring. Two blue lamps sit above the windscreen and two red ones at the roof corners.

| State | Leading end | Trailing end | Sides and inside |
|---|---|---|---|
| In service, moving or stopped | Lower white lamps, two blue | Roof reds and red rings | Amber side markers, cabin lights |
| Changing ends | Previous state until the new cab is confirmed | Same | Unchanged |
| Hazard | Adds both ambers, flashing | Adds both ambers, flashing | Side ambers flash |
| Stored | Off | Off | Off, except a 5 percent glow at one door, chosen |
| Power lost, battery left | One white lamp | Both reds | Cabin at 40 percent, chosen |

Use the flash timing in [vehicle-lights](vehicle-lights.md). When the leading end changes, switch both ends in one update. No frame may show the same colour at both ends.

`night-light-rendering` already owns the light. Its rail sockets put two 800 cd heads, 26 m range, at the end that `Transit.tick` picks from `path.south`, and it finds lit meshes under `transit.group`. In Milestone 1 make both follow the leading end, and give the new lamps sockets it can find. Never light one lamp twice.

### Seats and standing places

The seat layout is inferred from the photos and from GRT's description of fold-down seats and padded backs near the double doors.

In S5, use four rows. Rows at u = −0.15 and −1.95 face the B cab, and rows at −0.75 and −2.55 face the joint. Mirror `u` and the facing for S1. In S3 use rows at 1.20 and −0.60 facing B, and at 0.60 and −1.20 facing A. Every row has two seats on each side, centred at |v| = 0.62 and 1.02 m, each 0.40 m wide. The backs meet at u = −0.45 and −2.25 in S5, and ±0.90 in S3. Cushions are 0.42 m deep, so a facing pair has 1.20 − 0.42 = 0.78 m between edges. Each fixed seat stands on a 0.18 m plinth with a yellow edge, with the cushion 0.43 m above it. Standing place 01 of every section is at u = 0, v = 0.

S2 and S4 have fold-down seats in the half nearest S3, and padded leaning backs in the other half. The folding seats are at |u| = 1.15 and 1.65 on both sides, facing the aisle. They are 0.12 m deep folded and 0.42 m open, chosen.

- Fixed seats: 16 each in S1, S3 and S5, 48 in all.
- Folding seats: 4 each in S2 and S4, 8 in all.
- Standing places: 23 in S1, 37 in S2, 24 in S3, 37 in S4 and 23 in S5, 144 in all.

48 + 8 + 144 = 200. The standing split is chosen to keep every section below 4 people per square metre. S2 has 4.718 × 2.40 − 2 × 1.25 × 0.75 = 9.45 m² free, and 37 ÷ 9.45 = 3.9.

**Mobility bays.** Each pair of folding seats shares a 1.25 × 0.75 m blue floor box, from |u| = 0.90 to 2.15 and |v| = 0.45 to 1.20 m. A mobility device parks inside, parallel to the windows, and makes that pair of seats unavailable. Four devices give 48 + 4 + 144 = 196 people. Nobody is ejected.

**Bikes and strollers.** The leaning half on each side of S2 and S4 takes one bike or stroller, held by its owner, in place of two standing people. Four bikes give a limit of 200 − 4 × 2 = 192 people. A second item in one half is refused at the sill.

**Grips.** Give every standing place at least one reachable grip within 0.75 m, chosen. Use yellow poles, handles on aisle seat backs, a curved bar on each side of each joint and strap loops, and stainless ceiling rails 2.06 m above the floor.

### Doors

Each doorway has its own state. Fraction `q` runs from 0, locked, to 1, open. Keep today's timing: a 0.453 s wait after release or a press, then 1.466 s of travel. The staged path is new, because today's leaves push out and slide together. The first 21 percent of travel pushes the leaves out by 0.109 m. The rest slides them. Slide fraction `s = max(0, (q − 0.21) ÷ 0.79)`. Clear width is `1.442 × s` m for a double doorway and `1.042 × s` m for a single one, using today's trims of 0.074 and 0.037 m. Reverse the same path to close.

| State | Lamp ring | What it does | Leaves by |
|---|---|---|---|
| `locked` | Red, dim | No passage, traction allowed | Release for this side at a complete stop |
| `released` | Green | Accepts a press inside or out | Press, `openAll`, or withdrawal of the release |
| `opening` | Green | Leaves move | `q` = 1 |
| `open` | Green | Riders pass | Close request, or 6 s with nobody in the doorway |
| `warning` | Red, flashing 3 times a second | Warning sound for 1.0 s | Time, or a blue-button press |
| `closing` | Red, flashing | Leaves close | `q` = 0, then `locked` or `released`. An obstruction gives `reopening` |
| `reopening` | Green | Returns to `q` = 1 from its present `q` | `q` = 1 |
| `isolated` | Off | Shut and out of use until repaired | Repair |
| `emergency` | Red, steady | Unlocked by a handle, moved by hand | Handle reset by the operator |

The 6 s hold, 1.0 s warning and flash rate are chosen. One cycle is 0.453 + 1.466 + 6 + 1 + 1.466 = 10.4 s. Two, 20.8 s, fit in the timetable's 25 s first stop. Its 20 s second stop fits one. A person in the doorway always blocks closing.

Today one number, `train.state.open`, serves floor, obstacles and dwell in `transit.ts`, `Shift.ride`, the boards in `park-crossings.ts`, sight in `cabins.ts` and the course in `sites.ts`. In Milestone 3, move floor, obstacles, dwell and sight to each doorway. Keep `state.open` as the largest `q` among the released doors. The boards must read the release, or a stop where nobody presses never shows as boarding.

- **Button.** Each leaf has one round button at its meeting edge, 1.10 m above the floor, with a red cap and a light ring, inside and out. A player within 1.0 m sees `Open door`. A press before release only clicks. `Transit.chairs` works only while the player rides, so offer door buttons, poles, strips, handles and blue buttons through a provider registered with `interaction-arbitration`.
- **All doors.** `openAll` opens the four platform doors together. Before Milestone 3, and always for an `Lrv` without a `Run`, the doors open this way, so today's ride tests keep passing.
- **Blue button.** One is on the wall of each mobility bay and one outside beside each double doorway, at 0.95 m. It opens that doorway if released, raises its hold from 6 to 16 s, and lights a lamp in the cab. The extra 10 s is chosen: 4 m at 0.4 m/s.
- **Obstruction.** Stop and reopen when a leaf meets a person, device, bag or solid object, or when a body is in the doorway volume. Contact force is capped at 150 N, chosen. The body stays where it is. After three failures, hold open and light the cab lamp until the operator retries.
- **Interlock.** A release needs a speed of 0 m/s and a named platform side. Traction needs all eight doorways locked or isolated. Losing a lock while moving cuts traction and applies the service brake.
- **Departure.** Line operations asks for closing. The train may leave when every door is locked. T is `run.depart`, which a gate or person near the track can push later. With no obstruction, warn from T − 2.466 s and close from T − 1.466 s.

### Emergency equipment

A yellow strip runs above the windows in each section. E on it alerts the operator and lights that section's lamp. A stopped train keeps its doors open. A moving train carries on to the next platform, chosen so nobody is stranded. The intercom beside each double door reaches the operator, or plays a recorded reply.

Each doorway has a covered inside handle and a red outside one. They work only at 0 m/s. Pulling one puts that doorway in `emergency`, and a person can then slide each leaf by hand in 2.0 s, chosen. An extinguisher sits behind each cab wall.

### Screens and announcements

One-line amber screens hang at each end of S2, S3 and S4 and on each cab wall, 8 in all. It shows `Next stop: Laurier–Waterloo Park`, then `Laurier–Waterloo Park` once stopped, and the destination for 3 s after departure. Text wider than the screen moves left at 0.35 m/s after 1.5 s. A pressed pole button adds `Stop requested` until the doors open. Times are chosen.

`transit-onboard-and-stop-audio` owns the voice and chime. This item fires each cue once, with the stop ID.

### Cab

The cab is 1.879 m deep, from the bulkhead at |u| = 1.754 m to the nose. Only the keyed end controls the train. The bulkhead has a hinged glazed door, 0.62 m wide, chosen, and locked to the public.

Model a centre seat, a floor pedal that must stay pressed, one traction and brake lever, key switch, speed display, left and right door releases, close and all-open buttons, gong and horn pedals, wiper, washer, lamp and cab-light switches, radio, four camera pictures and alarm panel. The single wiper is off centre, as in the photos. The lever runs from −1, full service brake, to +1, full traction, with a separate emergency stop. The line or job owner turns it into motion.

White camera pods sit high on both cab sides instead of mirrors. The coupler folds behind the hinged lower nose cover, which opens 85°, chosen, for maintenance only.

### Motion limits

`ion-line-operations` owns speed and position. Its limits:

- Vehicle top speed: 80 km/h. Wikipedia.
- Corridor and street speed: 70 and 50 km/h. Wikipedia. The line owner applies them.
- Service traction and brake: 1.118 m/s². Today's code.
- Emergency brake: 2.50 m/s², chosen.
- Cab changeover: 45 s, chosen.

From 70 km/h, 19.44 m/s, an emergency stop takes 19.44 ÷ 2.50 = 7.78 s and 19.44² ÷ 5.00 = 75.6 m. From 13.94 m/s it takes 38.9 m and a service stop 86.9 m. From today's 10 m/s they take 20.0 and 44.7 m.

Turn each wheel by distance ÷ 0.278 m. Limit sway to 0.4° of roll and 8 mm of bounce, chosen.

### Pantograph and power

The pantograph is one black folding arm, with its foot on S3 at z = −1.70 m, 3.30 m above rail. The lower arm is 1.55 m, the upper arm 2.38 m, and the head stays at z = −0.85 m. The elbow points to end A, whichever way the train runs. These sizes are chosen to match the 514 photo. The head has two carbon strips, each 1.28 m long as in today's code, with down-turned horns. Start S2's roof box at z = −3.60 m or farther from the middle, so the folded elbow clears it.

Contact height `h` may be 3.80 to 6.40 m above rail. Solve the elbow as a two-bar triangle, on the end A side:

| Contact height, m | Foot to head, m | Elbow z, m | Elbow height, m | When |
|---:|---:|---:|---:|---|
| 3.80 | 0.986 | −3.221 | 3.597 | Folded |
| 4.60 | 1.553 | −3.127 | 3.906 | Example of a lowered tunnel wire |
| 5.108 | 1.998 | −3.015 | 4.120 | Today's open line |
| 6.40 | 3.214 | −2.462 | 4.649 | Highest working wire |

Today's wire is 5.218 − 0.11 = 5.108 m above rail. The [dedicated corridor](ion-dedicated-corridor.md) has a tunnel ceiling 4.90 m above the ties, so the wire item must lower the wire there.

Raise or lower the arm in 6.0 s, chosen. Follow the wire at up to 1.0 m/s, chosen because a 1-in-25 slope at 70 km/h needs 0.78 m/s. The train has power when the head is within 0.02 m of a live wire. Losing the wire for less than 0.5 s has no effect, chosen for section gaps. After that, traction stops and the battery feeds doors, screens, radio and emergency lights for 30 minutes, chosen. Sparks appear only when the wire owner reports a break in contact, at most one a second.

### Gong and horn

The gong is one struck note, repeated at most twice a second while held. The horn is a steady loud tone while held, for at least 0.35 s. Send `gong` and `horn` cues from a socket under the leading nose at z = ±14.6 m. Ask the audio owner for recordings audible to 120 m and 300 m in a quiet street, both chosen.

Before line operations exists, add one rule beside today's `Run.obstruction()`. That method finds people and vehicles on the path within 130 m, stops the nose 3.0 m plus their radius short, and holds a standing train. Keep it. Measure distances here from the leading nose, 15.1 m ahead of the train's middle. When a person or vehicle is within the service stopping distance plus 15 m, strike the gong twice and start the service brake. Sound the horn and use the emergency brake when the time to contact is below 3.0 s, until contact is no longer predicted.

`Run` drops to zero speed in one step when its normal braking cannot stop in time. In Milestone 4 use the emergency curve instead whenever it can still miss the person or vehicle. Keep the one-step stop for the rest until Milestone 5 delivers hits, or trains would pass through people between the two milestones. Gates keep today's rule.

### Residents and riders

Residents use the same doors, buttons, places and grips as the player. The rider owner chooses a place. This item accepts it or answers `occupied`, `full`, `bay-in-use`, `door-shut` or `moving`. Reserve one place when a person steps into the doorway, so with 200 people inside the next is refused with their feet still on the platform. A single doorway passes one person at a time and a double one two.

In Milestone 2 move the seven riders of `Crowd.riders` to real seat IDs, since most old positions miss the new rows, and count them in `occupancy`. Put its driver in the leading cab. Keep their resident IDs and `seat` fields, which `population.ts` also reads. The crowd draws at most 43 people, or 26 on a phone, across the whole view. Places beyond that pool are counted but not drawn.

## States and edge cases

**Train states.** `stored`, `preparing`, `in-service`, `changing-ends`, `out-of-service`, `disabled` and `towed`. Line operations sets the first five. `preparing` raises the pantograph, tests lamps and doors for 20 s, chosen, and then reports ready. A failed test keeps the train out of service. A disabled train stays on the track until a recovery owner moves it.

**Contact with a person.** The train is a guided body with its full mass. One pass sends one impact, with closing speed, contact point and section, through the framework. The physics owner applies the impulse. A 75 kg person changes a 48,200 kg train at 10 m/s by 10 × 75 ÷ 48,275 = 0.016 m/s. Hits start in Milestone 5, when somebody steps in front of a train too late for the emergency brake. Push a person who falls beneath the train clear to the nearest open side, chosen to avoid gore.

**Contact with a vehicle.** A 1,600 kg car hit at 10 m/s and carried along leaves the train at 10 × 48,200 ÷ 49,800 = 9.68 m/s. The train gets a local dent or broken lamp, brakes, sounds its horn and becomes `disabled` if a cab or door lock fails. Trains never overlap, so refuse to place one on another.

**Walls and glass.** Panels, closed doors, bulkheads and seats block bodies and reach. Glass blocks reach but not sight. A doorway opens a path only for its clear width, and a rider can fall out only through an open or broken one. Bodies inside use the section under their feet, so crossing a joint gives no jump above 0.071 m in one 1/45 s step, today's test limit.

**Moving riders.** Carry a rider's position, height, heading and camera as `Lrv.step` does now. With an emergency stop above 2.0 m/s², send `brace` to people with a grip and `stagger` to people without one.

**Partial failures.** A dead door is isolated and the train runs on. A second dead door on the same side takes it out of service at the end of the trip. A dead lamp, screen or button affects only itself.

**Failed loads.** A `setup` that throws stops every feature and the map. An `update` that throws stops this feature and those that need it. So load GLBs after `setup` returns and catch every load error inside the feature. `Transit`, `Shift` and `Run` are not features and keep running. Until Milestone 6 deletes it, today's drawn train shows, whole, until every part of a level is ready, and stays if one fails. Never mix the two. After that, keep the last complete level. If none has ever loaded, give that unit no body, floor or collision, keep it out of service, report it and retry every 30 s, chosen.

**Late results.** Every load and command carries the train's binding number, and results for an old one are dropped. A press sent twice counts once. If a door command arrives after departure, refuse it.

**Player and time.** Pausing stops doors, sounds and arms together. A clock jump puts a train at its scheduled place and plays no missed sounds, but leaves one with the player aboard where it is, as `Transit.syncTime` does now. The last train of the night waits at its final platform, doors open, until the player leaves.

**Weather, season and night.** Rain runs down glass and darkens the lower panels through `travel()` in `surface-weather-layer`, as today. Snow settles on the roof but not on the pantograph head or glass, and melts after 8 minutes in a heated depot, chosen. Boots leave wet marks in S2 and S4 first. Cabin lights stay on in service, and light the platform at night.

**Persistence.** Save per train through `save-state`: number, state, leading end, line location or berth, revision, wear seed, odometer in metres, door faults, broken parts, screen faults, battery left and changed-part patches. Riders are saved by their own owner, with train and place ID. Keep each healthy record under 1,024 bytes, chosen, so the fleet needs at most 15,360 bytes. Doors return fully open or locked, and a moving train returns to its schedule. Keep unknown fields in the feature's own record and write them back, because `save-state` does not merge them. Reject a second record for the same number and keep the first.

Restarting the features with `walk.things.restart` leaves the world running, so a seated player stays seated. After a page reload `main.ts` starts the player at a default place. Saving their seat needs another item.

**Missing place.** If a saved location no longer exists, store the unit and report `unplaced`.

## Interfaces

### Files

Code goes in `src/things/ion-light-rail-vehicles/`, recipes and audits in `tools/things/ion-light-rail-vehicles/`, exports in `public/assets/things/ion-light-rail-vehicles/`.

One asset with five variants cannot work, because the [asset-pipeline](asset-pipeline.md) needs every variant to hold every part and share one set of bounds. Make separate models: `lrv-end` for S1 and, turned 180°, S5; `lrv-door` for S2 and S4; `lrv-middle` for S3; and `lrv-pantograph`, `lrv-seat`, `lrv-fold-seat` and `lrv-pole`. Each has `recipe.json` and `build.py` under `tools/things/ion-light-rail-vehicles/<model>/`. Build with `node tools/things/asset-pipeline/asset.mjs build ion-light-rail-vehicles/lrv-end --out DIR`, then `check` and `review`. `DIR` must be outside the source folder, and `--publish` writes the export.

Pipeline IDs allow only lowercase letters, digits and single hyphens. In a model, name a mesh `part__d-r-leaf1__paint__l0`, with an identity transform, and a socket `socket__<id>`. The feature adds the section, giving `s2-d2-r-leaf1`. `l` is −X and `r` is +X, and the adapter swaps them for the turned S5. Seats are `s5-r2-r-w` for window or `s5-r2-r-a` for aisle, folding seats `s2-f1-l`, bays `s2-bay-l` and standing places `s3-s07`. Rows count from the cab, or from end A in S3. These IDs are permanent, because saves and riders use them.

### TrainService

`index.ts` exports it. Reads return copies, and subscriptions return a function that ends them. Refuse an unknown unit, doorway, command or cue kind with a reason. Commit a change first, then deliver its cues in order, catching each listener's error. Spend at most 1 ms a frame on listeners, chosen so a slow one cannot delay the train, and carry the rest to the next frame.

- `units()` lists 501 to 515 with state, place and leading end.
- `acquire(run, preferred?)` gives a unit to a trip or returns `null` with a reason. `release(unit, berth?)` ends the trip.
- `pose(unit, sampleTime)` returns five section poses, four joint angles, velocity and both nose points.
- `setMotion(unit, { track, distance, speed, acceleration, revision })` accepts the line owner's position and refuses an older `revision`.
- `setLeading(unit, 'A' | 'B')`, `setTrip(unit, { route, destination, next, run })`.
- `platform(unit, { stop, side, height, edge })` names the door side. `null` withdraws the release.
- `door(unit, doorway, 'press' | 'close' | 'hold' | 'isolate' | 'handle')`, `openAll(unit)` and `closeAll(unit)` return accepted or refused with a reason.
- `doorState(unit)` gives state, `q`, clear width, side and reason for each doorway.
- `places(unit)`, `reserve(actor, place)`, `occupy`, `leave` and `occupancy(unit)`, through the vehicle framework when present.
- `control(unit, actor)` grants or releases the active cab. `operate(control, value)` works each control listed under Cab.
- `power(unit)` returns contact, line volts, battery minutes and arm height. `setWire(provider)` accepts contact height and live state.
- `cue(kind, fn)` publishes `released`, `pressed`, `opening`, `warning`, `locked`, `obstructed`, `gong`, `horn`, `next-stop`, `arrived`, `alarm`, `power-lost` and `leading-changed`.
- `damage(unit, part, patch)`, `repair(unit, part)`, `costFor(view)` and `ready(unit)`, which resolves when the whole level is drawn or rejects with the failed file.

### Dependencies and fallbacks

Code exists only for the asset pipeline and the rows marked "exist".

- `vehicle-framework`: One ID per train, section tree, places, doors, controller, power, events, saves. Until then, a small adapter in this folder with the same method names, bound to `Transit`.
- `asset-pipeline`: `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor`, `costFor`. Needed for Milestone 1.
- `ion-line-operations`: Trips, motion, dispatch, dwell, signal priority. Until then, `Shift` and `Run` in `ion.ts`.
- `ion-track-and-overhead-wires`: Rail pose, wire height and power. Until then, `Track.sample` and 5.108 m.
- `night-light-rendering` exists: lamp and cabin light.
- `interaction-arbitration`, `save-state`, `level-of-detail`, `performance-budget` and `perception` exist: offers, records, levels, cost and sight.
- `vehicle-lights`, `vehicle-audio`: Flash timing and train sound. Until then, 846 ms flash, 420 ms on, and `Sound.train`.
- `transit-onboard-and-stop-audio`: Voice and chime. Until then, `sound.engine.transit()`.
- `vehicle-damage-and-deformation`: Dents and breaks. Until then, swap a lamp, pane or panel to its broken part.
- `transit-depots-and-layovers`: 15 berths at Dutton Drive. Until then, stored units have no body in the map.

The fallback trip rule uses the row number `k` in today's `rail` table. Southbound trip `k` uses 501 + (2k mod 15). Northbound trip `k` uses 501 + ((2k + 1) mod 15). So trip 115, southbound row 0, is 501 and trip 206, northbound row 0, is 502. Two trains share a number only when their rows are at least 7 apart, over an hour, so never in one view. The four trains of bus-duty mode have no trip. Give them 501 and 503 southbound and 502 and 504 northbound. All of this is chosen.

### Items that depend on this one

- **`ion-line-operations`** gets `acquire`, `setMotion`, `setTrip`, `platform`, `closeAll`, braking limits and all cues.
- **`job-ion-operator`** gets `control` and every cab control and socket.
- **The 19 station items** (`ion-station-` followed by `conestoga`, `northfield`, `research-and-technology`, `university-of-waterloo`, `laurier-waterloo-park`, `waterloo-public-square`, `willis-way`, `allen`, `grand-river-hospital`, `central`, `victoria-park`, `kitchener-city-hall`, `queen`, `frederick`, `kitchener-market`, `borden`, `mill`, `block-line` and `fairway`) get the four doorway centres in track metres, −12.511, −5.161, 5.161 and 12.511, the floor height, train length, side sill at 1.325 m and door cues.
- **`ion-track-and-overhead-wires`** gets the arm's working range of 3.80 to 6.40 m, the head width and the moving outline: 1.325 m each side of centre on straight track, 3.60 m high without the arm.
- **`transit-depots-and-layovers`** gets `stored`, `preparing`, train length and berth IDs.
- **`transit-rider-body`** and **`commuter-and-passenger-poses`** get places, grips, brace and stagger cues.
- **`commute-mode-choice`** gets free places by kind and unit.
- **`crime-fare-evasion`** and **`transit-and-delivery-workers`** get occupant IDs, doorways used and cab access. The train has no fare readers.

### What to keep, replace and delete

- **Keep** `deck`, `cars`, `cabWall`, `passengerEnd`, `joints` and `seatRows` as exports of `light-rail.ts`. `seatRows` grows to the 12 fixed rows. Keep `Lrv`, `Transit`, `Schedule`, `timetable` and `positionAt`, `world.carFloor`, `Transit.chairs`, `walk.transit`, `closed`, `title` and `syncTime`.
- **Replace** `section`, `bellows` and `windows` in the running game with adapters that return the GLB parts, with the same `Leaf` and `Section` fields. Replace the 16 seat points with 56.
- **Delete** the drawn body code, fixed numbers and maker's name after Milestone 6 passes. Node tests build `Lrv` with no features running, so they always use the drawn `section`. `stations.test.mjs` reads its ring colours and 12 leaves, and `tools/signage.mjs` reads its signs. First move both to a small fixture of plain numbers and strings.
- **Callers to check:** in `src/`: `stations.ts`, `crowd.ts`, `transit.ts`, `main.ts`, `ion.ts`, `shift.ts`, `response.ts`, `picnic.ts`, `picnic-view.ts`, `sound.ts`, `park-crossings.ts`, `life.ts`, `camera.ts`, `physics.ts` and `streets-beams.ts`. In `src/things/`: `perception/` (`cabins.ts`, `population.ts`, `scene.ts`), `junction-control-and-signal-timing/trains.ts`, `game-clock/live.ts`, `night-light-rendering/` (`live.ts`, `vehicles.ts`), `movement-test-courses/sites.ts`, `exposure-and-tonemapping/qa.ts` and `player-controller/support.ts`. In `tools/`: `stations-photos.mjs` and `signage.mjs`. `cabins.ts` assumes a window post every 1.679 m, so give it the new panes in Milestone 1.
- **Tests to keep passing:** `transit`, `stations`, `ion-crossing`, `ion-shift`, `park-transit`, `response` and `game-clock` in `tests/`, `tests/play.mjs`, and `rail.test.mjs` in the junction tools.

## Coverage

- **Fleet.** Exactly 15 trains, 501 to 515, each with one ID and the same model, seats and livery.
- **Differences.** Number, wear and faults only. The number seeds four scuffs from 24 positions below 1.0 m, a dust level of 0.05 to 0.20 and seat wear, all chosen.
- **In the game today.** Two train objects run past two stations, University of Waterloo and Laurier–Waterloo Park, in both directions, and four in bus-duty mode. All use the new model at Milestone 1.
- **Later.** All 19 stations use the same train through `platform`. Those not in service are stored.
- **Depot.** All 15 can stand at Dutton Drive with doors locked, arms folded and lamps out. It does not exist yet, so Milestone 6 uses a test yard.
- **Inside.** Every train seen close up has its full interior.

Add `tools/things/ion-light-rail-vehicles/audit.mjs`. It lists 15 IDs and each part, seat, bay, standing place, grip, door and lamp, compares them with the numbers above, and names every inferred or guessed value: seat layout, end bogie centre, mass, pantograph sizes and which end is A.

## Art direction

**Match.** The black window ribbon reads as one sheet of glass from 20 m. The white panels are painted metal, not mirror-like. The nose is one curved form, with no square windscreen. Compare the finish with key `sedan` in the art reference set, under the same light.

**Avoid.** Toy proportions, flat stickers, bright chrome, maker's marks, adverts and empty cabs.

**Outside.** Model panel gaps, wheel covers with two latches, door seals, roof boxes on S2 and S4, low covers on S1, S3 and S5, side markers, red handles, pods, wiper, coupler cover, bogies and brake discs. Give paint a roughness of 0.32 and seals 0.85.

**Inside.** Use a dark grey speckled floor `#4A4E52`, light grey walls `#D3D5D6`, white seat shells, royal blue striped fabric `#24539B` with grey piping, yellow rails `#F2C230`, stainless ceiling rails and silver-grey inner bellows. Two rows of 3,500 K light panels run down the ceiling. All chosen from the 506 photos. The stripes are an original pattern. Add charging ports by fixed seats, two dome cameras above each joint, and vents.

**Glass.** Use the existing train glass and the material library. From 5 m outside, a seated rider's clothing is recognisable by day. Transparency is 38 percent, chosen.

### Budgets

| Detail level | One section | One train |
|---|---:|---:|
| L0 triangles | 32,000 | 160,000 |
| L1 triangles | 8,000 | 40,000 |
| L2 triangles | 2,000 | 10,000 |
| L0 colour draws | 16 | 80 |
| L1 colour draws | 8 | 40 |
| L2 colour draws | 4 | 20 |

These are the asset pipeline's limits. Put door-ring and lamp states in vertex or instance colour, to keep S2 within 16 draws. Repeat copies of a section must share one instanced draw per material. In the depot, keep at most 3 trains at L0. The other 12 cost at most 12 × 40,000 = 480,000 triangles at L1, and the three cost 480,000, for a total of 960,000. With instancing, the draw limit is 80 + 40 = 120 for the whole yard.

Use one shared 2,048-pixel exterior set and one 2,048-pixel interior set, three maps each, and a 1,024-pixel set for signs, marks and wear. As BC7, one byte a pixel, with mipmaps, they take 16.777296 × 2 + 4.194384 = 37.748976 MB for the whole fleet. A second train adds none. Signs share a letter atlas in the 1,024-pixel set, never their own canvas.

Keep these maps out of the GLBs. The pipeline takes only embedded PNG, at most three 2,048 maps a file, and unloading a level disposes of its textures. Load the set once and bind it to the material slots. The only BC7 loader today, `resources.ts` in `material-library`, accepts just its own two files, so Milestone 1 must add one that follows it. On a graphics card without BC7 the same maps decode to four times the size, 151.0 MB. Start every set one mip lower there, which returns to 37.75 MB.

In Milestone 1, before replacing anything, record the frame time, draws and memory of today's two trains at PLATFORM on the Mac mini. Against that baseline, two new trains may raise the median frame time by at most 0.8 ms and the 95th percentile by at most 1.5 ms. Door, joint, arm and sign updates for 15 trains must stay below 0.4 ms a frame. All three limits are chosen. Trains more than 288 m from the player, today's limit, skip mesh updates only if they are also outside the camera's view or below one pixel.

**Reduced detail.** Switch a section to L1 or L2 only where frozen images are the same: equal coverage and no colour channel different by more than 1 of 255 at any of 960 × 540 = 518,400 pixels. Change level per section, with no fade.

## Milestones

```json
[
  {"title":"The real train outside, with its own number","goal":"Replace the drawn body with the Blender train on both of today's running trains. Show five sections, bending joints, livery, fleet numbers, destination signs and lamps that change ends, and a plain interior with today's 16 seats, so today's doors, timetable and riding still work."},
  {"title":"The full interior with 56 seats and 144 standing places","goal":"Add fixed and folding seats, mobility bays, leaning backs, poles, joints, cabin lights, next-stop screens and both cabs. Let the player and residents use every place and refuse person 201."},
  {"title":"Doors that riders operate","goal":"Give each doorway its own release light, button, warning, reopening, lock, blue accessible button and emergency handle, and stop the train from moving with a door unlocked."},
  {"title":"Pantograph, cab controls, gong and horn","goal":"Fold and raise the arm to the wire height, lose and regain power, work the cab controls, brake at the stated rates and send gong and horn cues from the leading end."},
  {"title":"Trains that remember damage, faults and passengers","goal":"Handle hits, broken parts, isolated doors, reloads and trip changes on one permanent train record, without losing riders or creating a second copy."},
  {"title":"All fifteen trains, ready for every station and depot","goal":"Run the whole fleet through the service, prove 15 trains in a test yard, both platform sides and a 25 m curve, finish reduced detail and meet the budgets, then delete the old drawn train."}
]
```

## Acceptance checks

### Common setup

Nothing in this section exists yet. A Node script gave the positions and tested sight lines against collision boxes, not trees or canopies. I have not seen the views.

Run on Ralph, the Mac mini, in headless Chrome through `tools/things/capture-harness/run.mjs`, at 960 × 540, scale 1, with fresh storage, seed 501, Clear sky and Thursday 17 December 2026. The harness takes whole minutes and holds the clock still, so set `when` to 08:00:00 and drive the trains' time as `sites.ts` in `movement-test-courses` does: replace `transit.syncTime`, call the original once with `jump` true, day 20804 and the start second, then add 1/60 s a tick, and restore it on disposal. Unless a check says otherwise, start at 28,790. Trip 115 has then been at University of Waterloo since 28,775 and leaves at 28,800.

Milestone 1 adds `registerCapture('ion-light-rail-vehicles', …)`. Its fixture takes the start second and a list of lab commands with their tick, because a case cannot call page functions. `ready('unit')` waits for `ready(501)` and every material. Its `observe` returns `read()`. A local-only `walk.ionLab` has the same commands for scripts: `reset(state)`, `train(track, distance, speed)`, `release(side)`, `step(seconds)`, `read()`, `level(n)`, `camera(x, y, z, yaw, pitch)` and `dispose()`. Later milestones add `board(place)`, `person(place)`, `press(doorway)`, `wire(height, live)`, `control(name, value)`, `avoid(on)`, `hit(kind, speed)`, `reload()` and `yard(n)`.

`reset` clears other trains, gates and people within 60 m, puts unit 501 on trip 115 with all doors locked, and holds departure. `step` uses updates of 1/60 s. That moment is time 0. `train` moves a unit without `Run`. Besides the two real tracks it accepts `flat`, 1,000 m straight and level, and `curve25`, a 25 m curve, in an empty level with the city hidden. Lab people come from the crowd's pool.

| View | `walk.go(x, z, yaw, pitch)` | What it sees |
|---|---|---|
| PLATFORM | (64.798, −362.488, 2.187, 0.10) | Player 3 m from the track centre, facing doorway D5, chase camera up to 4.85 m behind |
| DOUBLE | (60.555, −368.490, 2.187, 0.10) | The same, facing double doorway D4 |
| WIDE | (38.795, −359.427, −0.955, 0.10) | All five sections, 20 m from the track on the side with no platform |
| INSIDE | (55.126, −370.973, −2.526, 0.10) after `board('s3-s01')` | Down the aisle towards end B |
| CURVE | (1354.240, 651.824, −0.640, 0.10) | 14 m from the southbound track at distance 2,807 m |

The middle of 501 at this stop is (55.126, −370.973), with rail height 5.821 m. S1, S2, S4 and S5 are centred at (48.506, −380.336), (52.147, −375.187), (58.105, −366.758) and (61.745, −361.609). At WIDE the train covers about 2 × atan(15.1 ÷ 24.85) = 63° of the chase camera's 85.6° view. If a view is blocked, move the camera at most 1.0 m and record it.

1. **Milestone 1, normal view.** At PLATFORM the player sees the white, black and blue side of S5, with `501B` beside the cab and `301 Fairway` in the S5 side sign. Read them from a lab camera 2.5 m from the body. No maker's name appears. The model is 30.2 ± 0.01 m long and 2.65 ± 0.01 m wide, with a floor 0.310 ± 0.001 m above rail and roof boxes no higher than 3.60 m.
2. **Milestone 1, wide view.** At WIDE all five sections and four joints are in the image, with doorway centres at −12.511, −5.161, 5.161 and 12.511 m from the middle, within 0.01 m. Then face each nose from 12 m, 1.7 m above rail, with lab cameras: end B from (70.770, 7.48, −348.844) and end A from (39.632, 7.59, −393.205). End B shows white and two blue lamps, `301 Fairway` in the front sign, 501 on the nose and the blue stripe ending at the lamp band. End A shows red. Call `setLeading(501, 'A')`. In the next update end A is white and blue with a lit sign and end B is red. No captured frame shows white at both ends.
3. **Milestone 1, tightest curve.** At CURVE, put 501 at 2,806 m, speed 0. Joint yaws are 7.31°, 7.70°, 3.88° and 13.91° within 0.05°. No sky or ground shows through a bellows from here or from a lab camera at `s5-s01`. Move the train from 2,790 to 2,822 m at 5 m/s with `train`. No joint reports `joint-limit`.
4. **Milestone 1, old behaviour.** Run the tests listed under Interfaces. All pass. They use the drawn train, so also walk through all four doorways, both ways, in the running game with the new model. The platform is within 0.042 m of the floor. Then make `lrv-middle` fail to load. The whole drawn train stays and every other feature still runs.
5. **Milestone 2, normal view inside.** At INSIDE the player sees facing blue seats, yellow poles, a joint, two light rows and a screen with `Next stop: Laurier–Waterloo Park`. The camera shows no wall from its back side, and its arm stays longer than 0.106 m, the lower bound in today's test. Walk from S1 to S5. No floor step is above 0.071 m in one 1/45 s update.
6. **Milestone 2, count.** `places(501)` returns 48 fixed seats, 8 folding seats, 4 bays and 144 standing places. Remove today's driver and seven riders, then add people one at a time. They need not be drawn. Number 200 is accepted. Number 201 gets `full` and stays on the platform. With four mobility devices the limit is 196. With four bikes and no devices it is 192.
7. **Milestone 2, wide view.** Repeat WIDE at 18:30 with 40 riders, 8 in each section, which fits the crowd's pool of 43 with no other people drawn. Heads and coats show through the glass and cabin lights show in every section, and both cabs have equipment and a seat.
8. **Milestone 2, folding seat conflict.** Aim at `s4-f1-r` and press E at 0 s. The player lowers the seat and sits. At 3 s a wheelchair user asks for `s4-bay-r`. The answer is `bay-in-use` and the player is not moved. Press W at 4 s. The player stands and the seat folds. At 6 s the same request is accepted, and both folding seats on that side are unavailable.
9. **Milestone 3, normal view at the door.** From DOUBLE step up to (59.902, −368.028), 0.88 m from the leaves and so inside the 1.0 m reach. Release +X at 0 s. All four rings on that side turn green and all doors stay shut. Tap E at 1.000 s. At 1.453 s `q` = 0. At 2.200 s `q` = (2.200 − 1.453) ÷ 1.466 = 0.5095, the leaves are fully out, `s` = (0.5095 − 0.21) ÷ 0.79 = 0.379 and the clear width is 1.442 × 0.379 = 0.547 m, all within one update. At 2.919 s the door is fully open and D1, D2 and D5 are still shut. E on a −X door from inside gives `door-shut` and no movement.
10. **Milestone 3, person in a closing door.** With D4 open, stand a person 0.45 m wide in the middle of the doorway, turn off the doorway body sensor and call `closeAll` at 0 s. The warning lasts to 1.0 s. The leaves reach the person when the clear width is 0.45 m: `s` = 0.312, `q` = 0.21 + 0.79 × 0.312 = 0.457, so contact is at 1.0 + (1 − 0.457) × 1.466 = 1.80 s, within 0.03 s. The person moves less than 0.02 m. The door is fully open again at 1.80 + 0.80 = 2.60 s, within 0.05 s. With the sensor on, the leaves never start to close. After three contacts it stays open with the cab lamp lit.
11. **Milestone 3, wide view and departure.** Use a lab camera at (71.457, 9.1, −382.518), yaw 2.187, pitch 0.15, 20 m from the train on the platform side. A shelter hides D1, so read it from `read()`. Open all doors and set `run.depart` to 28,800, with gates and people clear. The warning starts at 28,797.534, leaves start at 28,798.534 and all are locked at 28,800.000, within one update. The train moves only after that. With D2's lock broken, the train does not move and names D2.
12. **Milestone 3, emergency.** Run at 10 m/s and pull the inside handle at D2. It is refused as `moving`. Press the yellow strip. The cab lamp lights and the train goes on to the next platform. Stop the train and pull the handle. The ring turns steady red, a person slides the leaf open in 2.0 s, and traction is refused until the operator resets it.
13. **Milestone 4, normal view.** Use a lab camera at (45.162, 10.5, −366.011), 11 m from the track on the open side and level with the arm, facing it. At PLATFORM the body hides the arm. The arm touches today's wire with its head at 5.108 m and its elbow at z = −3.015 m and 4.120 m high, within 0.01 m. Send 4.60 m. The elbow reaches (−3.127, 3.906) after (5.108 − 4.60) ÷ 1.0 = 0.51 s. Send 3.70 m. The arm stops at 3.80 m, reports `wire-low`, and does not pass through the roof.
14. **Milestone 4, wide view.** Raise the WIDE camera to (38.795, 11.0, −359.427), because from the ground the roof hides a folded arm. Fold and raise it. It takes 6.0 s each way, the elbow always points to end A, and no part goes below 3.30 m. The same holds with end A leading.
15. **Milestone 4, power loss.** On `flat` at 13.94 m/s turn the wire off at 0 s and on at 0.4 s. Nothing changes. Turn it off again at 2.0 s. Traction ends at 2.5 s and cabin lights go to 40 percent. The doors still open at a platform. After 30 minutes of stepped time without the wire, screens and lights are out and the emergency handles still work.
16. **Milestone 4, brakes, gong and horn.** On `flat` at 13.94 m/s, full service brake stops the train in 12.47 s and 86.9 m, and the emergency stop in 5.58 s and 38.9 m, within 1 percent. In a new run put a person 95 m ahead of the leading nose, inside 86.9 + 15 = 101.9 m. The gong cue fires twice, 0.5 s apart, from that nose, and the train stops 95 − 86.9 = 8.1 m short, within 1 m. Time to contact never falls below 3.8 s, so there is no horn. If the person appears 40 m ahead, time to contact is 40 ÷ 13.94 = 2.87 s, so the horn sounds and the emergency brake stops the train 40 − 38.9 = 1.1 m short, within 0.4 m. On the real track, at 10 m/s, a person 10 m ahead still gets today's one-step stop.
17. **Milestone 5, normal view of a hit.** Put a parked lab car of 1,600 kg across the track at (62.348, −360.757), seen from PLATFORM. Call `avoid(false)`, or the train would stop, and drive it empty into the car at 10 m/s. There is one impact event. The train's speed just after is 9.68 ± 0.05 m/s if the car is carried along, the leading lamp on the hit side is dark and broken, and the train brakes and stays on the rails. The car's own owner gives it damage and momentum. Then, with avoidance on, let a person step out 10 m ahead at 10 m/s. One impact event follows and no one-step stop.
18. **Milestone 5, wide view after a reload.** Break one S3 window, isolate D2 on the +X side and seat the player in `s5-r2-r-w`. Call `reload()`, which saves, restarts the features through `walk.things` and applies the lab state again, with a lab camera at WIDE. Number 501 returns with the same broken window, isolated door, trip and leading end, and the player is in the same seat. There is one 501. Then reload the page. The same record returns and the player is at the page's start place. The saved record is under 1,024 bytes without the two damage patches.
19. **Milestone 5, late and repeated work.** Start loading 501, release it at 0.2 s, acquire it again at 0.3 s and finish the first load at 0.5 s. The first result is dropped and one train is drawn. Send the same door press twice. The door cycles once. Ask for 501 for two trips at once. The second gets `null` with `in-use`. Make `lrv-middle` fail. The whole drawn train stays. After Milestone 6 deletes it, the last complete level stays, and a unit that never loaded shows nothing, blocks nothing and is out of service.
20. **Milestone 6, normal view in service.** Ride southbound from University of Waterloo to Laurier–Waterloo Park. Use `Run` with gates and people clear. The train leaves at 28,800 and arrives at 28,885, so the ride takes 85 s. Get off through D4 at (605.364, 120.740), yaw 2.472. Sign, screen and announcement cue name the same stop. The next southbound trip, 116, shows 503, from row 1: 501 + 2.
21. **Milestone 6, wide view of the fleet.** Call `yard(15)`, which builds 15 trains on five straight tracks 4.5 m apart, three to a track, with 2 m between trains. The rows are 3 × 30.2 + 2 × 2 = 94.6 m long, so view from 55 m outside the middle of the nearest track, 25 m up, pitch 0.37, where they cover 2 × atan(47.3 ÷ 55) = 81° of the 86.8° view. Numbers 501 to 515 appear once each, read from close lab cameras at the cabs. All arms are folded, doors locked and lamps out. A request for a sixteenth train returns `null`.
22. **Milestone 6, every platform kind.** In the lab, stop a train at platforms on the left, on the right and on both sides, on straight track and on a 25 m curve. Only the named side releases. When both are named, all eight doorways release. Joint angles on the curve stay below 14.6°. Where the gap between sill and platform is more than 0.10 m, `platform` returns `gap`, the mobility bays refuse new wheeled entries, and doors still open for people on foot.
23. **Milestone 6, reduced detail.** Freeze PLATFORM, WIDE, INSIDE, `yard(15)` and cameras straight down from 26, 81 and 202 m above (55.126, −370.973). Draw with every section at L0 and then with the chosen levels, using the same matrices. Coverage is identical and no channel differs by more than 1 of 255 at any of the 518,400 pixels. Repeat at 18:30, in snow and with 40 drawn riders. A level that fails is not used at that distance, and the yard then reports the cost of more L0 trains.
24. **Milestone 6, cost.** Count only the train draws in those views. Each section and train is within the budget table, the yard within 960,000 triangles and 120 colour draws, and texture memory within 37.75 MB with 1 train and with 15. Measure time with a real clock, through `registerCost` and `scope` in `performance-budget`, because the capture harness replaces `performance.now`. At PLATFORM, with trips 115 and 206 both placed at the stop by the lab, take 300 frames with the drawn trains and 300 with the new ones, then swap the order, before the drawn train is deleted. The median rises by at most 0.8 ms and the 95th percentile by at most 1.5 ms. The update for 15 trains takes less than 0.4 ms.
25. **Milestone 6, audit.** Run `audit.mjs`, and the asset `check` for every model. They report 15 units, each with 12 leaves, 56 seats, 4 bays, 144 standing places, 8 screens and 4 joints, no missing parts, no drawn-train imports and every inferred value. Run `review` for every model once the art reference set has its `sedan` file. Until then it exits with code 2, which is not a pass.

## Out of scope

- Timetables, dispatch, speeds, dwell times and trip assignment, which belong to `ion-line-operations`.
- Rails, wire, power supply, crossings, platforms, stations and the depot building.
- Fares, inspectors, recorded words, the operator's job and riders' choices and poses.
- Severe damage, derailment, fire and rescue.
- Two trains coupled together, advertising wraps, and Stage 2 trains for Cambridge.
- Replacement buses, including routes 301R and 302, which belong to `grt-bus-fleet`.
