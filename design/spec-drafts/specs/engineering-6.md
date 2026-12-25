# Engineering 6

## Summary

Engineering 6 (E6) is the five-storey home of Chemical Engineering, between Phillip Street and the back of University Plaza. The game already has its measured shell, atrium, four stairs, two lifts, study tables and third-floor bridge to E7. When this item is finished, the 57 laboratory spaces behind its blank doors are real rooms with the equipment the department says it keeps there. The seminar rooms, lounges, computer room and offices are furnished and visible through the shifted rows of windows. The lobby matches its 2012 photograph, and each floor has its own metal lift wall. The back gains its missing service doors, a clear walk to the plaza's restaurants and a lunchtime flow of people.

## References

No page here gives gameplay timing. Door timings come from the door-handling spec. "Undated" means the page shows no date. All pages were read on or before 24 December 2026.

- [E6 opens as new home for chemical engineering](https://uwaterloo.ca/engineering/news/e6-opens-new-home-chemical-engineering), 28 October 2011. It states 115,000 square feet, 48 research labs and a second-floor seminar room.
- [University of Waterloo engineering building had significant mechanical, electrical component](https://canada.constructconnect.com/dcn/news/others/2011/11/university-of-waterloo-ontario-engineering-building-had-significant-mechanical-electrical-component-dcn047543w), Daily Commercial News, 14 November 2011. It describes wet and dry labs, a curtain wall "with varying window sizes that create an animated pattern", a double-height atrium with a white ash feature wall, and lounges for graduates, faculty and undergraduates. It says the lift walls differ by floor in "polished blued steel, zinc, copper and Corten steel".
- [Foyer photograph](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_Engineering_6_Building_foyer.jpg), Wikimedia Commons, 19 April 2012, CC BY-SA 3.0. It is taken from the floor 2 gallery. Take the round columns with steel collars, board-marked ceiling with black sprinkler pipe, white cylinder pendants, horizontal ash slats, glossy blue lift wall with "2" on its doors, dark concrete return, glass guard with ash rail and steel clips, and black floor tile.
- [Exterior photograph](https://commons.wikimedia.org/wiki/File:University_of_Waterloo_Engineering_6_Building_Exterier.jpg), Wikimedia Commons, 19 April 2012, CC BY-SA 3.0. Take window units of three widths shifted from floor to floor, blue spandrel glass, grey panels, roller blinds at different heights and linear ceiling lights visible inside.
- [Chemical Engineering equipment list](https://uwaterloo.ca/chemical-engineering/sites/default/files/uploads/documents/chem-eng-equipment-list.pdf), served with a modified date of 18 September 2025. Use its room numbers and kinds of equipment, but no staff or maker names.
- [Presentation rooms](https://uwaterloo.ca/chemical-engineering/resources-facilities/computing-facilities/presentation-rooms), undated. Room 2022 has 30 seats and one projector. Room 2024 has 90 seats, a podium, and one centre and two side screens. Room 4022 has 60 seats, a podium, and centre and right screens. Rooms 4002 and 5002 have 10 seats and a television each.
- [Public access rooms](https://uwaterloo.ca/chemical-engineering/resources-services/computing-facilities/public-access-rooms), undated. Room 5022 has 10 computers for fourth-year chemical engineering students.
- [E6 accessibility](https://uwaterloo.ca/accessibility/getting-around/building-accessibility/engineering-6-e6), undated. It lists the two automatic doors, washrooms on floors 1 to 5, a sixth floor without washrooms, the third-floor bridge to E7, and University Plaza beside the building "with a variety of food venues".
- [Plant Operations floor plans](https://uwaterloo.ca/plant-operations/floor-plans), undated. E6 floors 1 to 6 are listed behind a university login. The game holds traced linework for floors 1 to 5 in `public/assets/assembly.json` under `E6-1` to `E6-5`.
- Game map data in `public/assets/campus.json`, dated 13 December 2026. It gives the building outline, plaza units, paths, steps and drives.

## Player experience

I walk up from E7 and see a glass-ended block whose windows do not line up from floor to floor. Some have blinds at different heights. Behind others desks and strip lights shift against the window frames as I move. After dark a few offices stay lit.

The automatic doors part and I am in a tall concrete hall with a nearly black floor, pale ash slats and a glossy blue steel lift wall. When I ride up, the doors open on zinc on 3, copper on 4 and rusty Corten on 5, so I know the floor before I read a number.

In the lab halls every door has a number plate, a hazard sign and a narrow window. Through it I see a real room: benches, a fume hood, gas chromatographs, a freezer with a blinking lamp. The door is locked. The lever gives a little and rattles. I can walk on, follow someone in before the door closes, use a card that has access, or break the door and take the consequences.

The seminar rooms are open during the day. I can sit in 2024 and look at three screens. On 5 the graduate lounge has a kitchen, worn sofas and takeaway boxes.

At noon people leave in ones and twos, go round the building, climb the short steps and cross the lot to the restaurants. Many come back carrying bags. If I follow them I reach the same food.

A good version feels like a working building where each lab does different work. A bad version has one lab copied 57 times, flat pictures behind the glass, painted-on doors, invented restaurants inside E6, every lab unlocked, or windows where the plans have doors.

Nothing here adds a menu, a forced wait or a prompt. The only door input is door-handling's ordinary use action.

## Behaviour and numbers

### Coordinates and what stays

All local coordinates are metres in the frame of `sixWorld(x, z)` in `src/eng-six-plan.ts`. World east and south are (270.562, −332.108) + x (0.475, 0.880) + z (−0.880, 0.475). Local +x points to University Plaza. Local +z points to E7. Floor heights in the game are 6.315, 10.635, 14.955, 19.275 and 23.595 for floors 1 to 5, and each room is 4.061 high.

Keep these exactly: the outline, the 313 surveyed window openings, the roof at 21.84 and rim at 22.92 above the base of 6.29, the penthouse, both public entrances (1.869 wide at local (−24.876, 16.871) and (−24.876, −16.818)), the four corner stairs, two lift cars, seven atrium benches, the study tables on floors 4 and 5, and the closed washroom cores. Commercial-washrooms fits and opens the washrooms later.

The penthouse stays closed, with no sixth lift stop, because its plan is not public.

### Room numbers

Every room record carries one evidence label. `documented` means a source above names the number. `drawn` means only the traced plan shows the room. `inferred` means the number or use follows the rule below.

The rule fits all 34 lab numbers in the equipment list. The first digit is the floor. The second digit is 0 on the +z side and 1 on the −z side. The last two digits rise with x. Labs are odd. Offices and the east block are even. A letter marks a room entered from its parent or lying within it. The list's one row in 3317 is treated as a typing error for 3117. Room 5512, which shares nine rows, is in the Quantum-Nano Centre and is left out.

### The 57 lab spaces

Each lab lies between local |z| 1.9 and 11.55 on its side of the building. None has an outside window. The x range and door centre are from the traced plans and are accurate to about 0.10 m. The builder reads final wall faces from `assembly.json`. "I" is the number of bench islands. "H" is the number of fume hoods. Family letters are P for process, C for chemistry, B for biology and S for support. A dagger marks an inferred number, and an inferred use with it.

|Room|x range|Door x (or x, z)|Family|I|H|Equipment that identifies it|
|---|---|---|---|---|---|---|
|1003†|−16.9 to −3.8|−11.89|C|2|2|two bench fermenters, spectrometer, balances|
|1003A|−16.9 to −13.9, z to 8.50|(−15.41, 8.62)|S|0|0|spectrometer, rheometer, chiller|
|1013|−3.7 to 2.8|1.02|P|0|0|two twin screw extruders, injection moulder, hot press, dryer|
|1017|3.0 to 16.05, less 1017A|7.71 and 8.62 pair|P|0|0|universal testing machine, melt flow indexer, impact tester|
|1017A†|9.6 to 16.05, z 6.45 to 11.55|14.81 and (12.88, 6.43)|S|0|0|capillary rheometer, infrared spectrometer|
|1103A|−16.9 to −13.8|(−13.72, −9.34)|S|0|0|glovebox, optical profilometer, three microscopes|
|1103|−13.65 to −7.2|−11.85|C|1|1|laboratory press, freeze dryer, two resin printers, spin coater|
|1109|−7.0 to 2.8|0.64 and 1.55 pair|C|2|2|battery cyclers, temperature chamber, tube furnace, potentiostats|
|1113†|2.9 to 9.6|7.73|C|1|1|oven, balances, stirrers|
|1119†|9.6 to 16.05, less 1119A|11.45|C|1|1|oven, pumps, stirrers|
|1119A†|12.6 to 16.05, z −4.62 to −1.9|(13.38, −4.62)|S|0|0|shelving, refrigerator|
|2003|−16.9 to −7.1|−11.87|C|2|2|furnaces, kiln, jar mill, gas chromatograph|
|2009|−7.0 to 3.1|−2.31|C|2|2|gas analysers, tube furnace, chemisorption unit|
|2013†|3.2 to 9.3|none drawn|S|0|0|sealed, see below|
|2019†|9.4 to 15.4, z 1.9 to 6.6|(15.37, 4.97)|S|0|0|bench instruments|
|2021†|9.4 to 15.4, z 6.7 to 11.55|(15.37, 8.20)|S|0|0|bench instruments|
|2103†|−16.9 to −13.9|−16.01|S|0|0|sample store|
|2105†|−13.65 to −10.5|(−10.38, −9.22)|S|0|0|balances, microscope|
|2107†|−10.3 to −3.85|−8.99 and −8.07 pair|C|1|1|reaction rig, gas cabinet|
|2109†|−3.8 to −0.4|−2.26|S|0|0|gas chromatograph|
|2113†|−0.4 to 6.3|1.30 and (−0.36, −9.22)|C|1|1|reaction rig, oven|
|2119|6.4 to 16.05|11.48|C|2|2|glovebox, two grinder polishers, potentiostats, box furnace|
|3003|−16.9 to −7.1|−11.88|C|2|2|six gas chromatographs, three liquid chromatographs, carbon analyser|
|3009|−7.0 to 2.8|−2.30|B|2|1|biological safety cabinet, plate reader, incubator shaker|
|3013|3.0 to 9.5|4.40|C|1|1|rheometer, five viscometers|
|3019†|9.7 to 15.4, z 1.9 to 6.6|(15.37, 5.24)|S|0|0|refrigerators, shelving|
|3021|9.7 to 15.4, z 6.7 to 11.55|(15.37, 8.07)|S|0|0|fermenter, carbon dioxide incubator, laminar flow cabinet|
|3103†|−16.9 to −10.4|−11.75 and (−12.94, −9.14)|C|1|1|stirrers, oven, water baths|
|3105†|−10.4 to −7.1|open 1.5 m gaps to 3103 and 3109|S|0|0|balances, drying racks|
|3109†|−7.0 to −0.4|−5.21|C|1|1|membrane rig, pumps|
|3113†|−0.3 to 2.9|1.47|S|0|0|microscope, balances|
|3117|3.0 to 12.8|7.59|C|2|2|contact angle camera, two rotary evaporators, spectrophotometers|
|3119†|12.9 to 16.0|14.36|S|0|0|store with refrigerators|
|4003A|−16.9 to −13.7|−11.88, through 4003C|C|0|0|five liquid chromatographs|
|4003B|−13.7 to −10.5|−11.88|B|0|0|bench fermenter, printer|
|4003C|−10.4 to −7.1|−11.88, through 4003B|B|0|0|freeze dryer, shaking bath|
|4009|−7.0 to −0.5|−1.88|B|1|1|shaker, freeze dryer|
|4009A|−0.35 to 2.8|(−0.49, 9.56)|S|0|0|centrifugal mill, furnace|
|4017|3.0 to 9.5|8.16|B|1|1|thermal cyclers, blot imager, ultra-low freezer|
|4019†|9.7 to 15.3, z 1.9 to 6.6|(15.27, 5.20)|S|0|0|refrigerators|
|4021|9.7 to 15.3, z 6.7 to 11.55|(15.27, 8.00)|S|0|0|cell sorter, fermenter, carbon dioxide incubator|
|4107|−16.9 to −7.1|−11.82|B|2|1|two fermenters, laminar flow cabinet, five refrigerators|
|4109|−7.0 to −0.5|−5.15|C|1|1|plasma cleaner, laser microscope, spin coater|
|4109A|−1.4 to 2.8, z −11.5 to −7.6|(−1.44, −9.38)|S|0|0|two inverted microscopes|
|4109B|−0.35 to 2.8, z −7.4 to −1.9|(−0.49, −6.37)|S|0|0|two carbon dioxide incubators|
|4113|3.0 to 9.5|7.67 and 8.59 pair|B|1|1|plate readers, ultra-low freezer, cell counter|
|4113A†|9.7 to 12.8, z −11.5 to −7.7|(9.56, −9.99)|S|0|0|microscope, balances|
|4113B|9.7 to 12.8, z −7.6 to −1.9|(9.56, −6.56)|S|0|0|flow cytometer, three carbon dioxide incubators|
|4119|12.9 to 16.0|14.37|S|0|0|ultracentrifuge, protein chromatograph, small fermenter|
|5007|−16.9 to −7.1|−11.62|P|1|1|injection moulder, rheometer, weathering cabinet|
|5009|−7.0 to 2.8|−2.13|C|2|2|porosimeter, vapour sorption analyser, tube furnace|
|5013†|3.0 to 12.8|7.96|C|2|2|stirrers, ovens, balances|
|5019|12.9 to 16.0|14.33|S|0|0|humidity chamber, hydraulic press, laminar flow cabinet|
|5103†|−16.9 to −13.8|−15.75|S|0|0|store with shelving|
|5107|−13.7 to −3.95|−11.86|P|1|1|twin screw extruder, universal testing machine, thermal analyser|
|5113|−3.8 to 9.6|0.51 and 1.43 pair, and 7.70|C|3|3|gas chromatograph, elemental analyser, particle sizer|
|5119|9.7 to 16.05|10.56 and 11.47 pair|C|1|1|microscopes, vacuum oven, centrifuge|

The table has 11 spaces on floor 1, 11 on floor 2, 11 on floor 3, 16 on floor 4 and 8 on floor 5, for 57. The opening article counts 48 labs, without subrooms. The documented numbers are 6 + 3 + 5 + 14 + 6 = 34, and 23 are inferred. The split between 4003A, 4003B and 4003C is one room with two part-height divisions, so it has one door.

Room 2013 has no door in the traced plan. Keep it sealed, give it no plate and mount nothing inside. The register records it as `drawn, no door found`.

Islands follow this rule, whose numbers are from the teaching-lab-kit wet plan. For a clear width w, the count is floor((w − 1.47) / 3.046), because each island is 1.576 wide with a 1.470 aisle on both sides. Widths of 3.2, 6.45, 9.8 and 13.4 give 0, 1, 2 and 3. A process room uses one fewer, never below zero, to leave floor for machines (chosen). Support rooms use none.

An island has modules 1.52 long. For a clear depth D the count is min(3, floor((D − 4.96) / 1.52)). The 4.96 is a 0.958 hood, 2.0 clear in front of it, and 2.0 at the hall end for the recessed door (chosen). At D = 9.6 this gives 3.05, so 3. Room 1119 loses depth to 1119A, so D = 6.9 gives 1.28, so 1. The result can never exceed 3, and a depth under 6.48 gives none.

The islands therefore hold 19 modules on floor 1 (6 islands of 3 plus 1), 24 on floor 2, 27 on floor 3, 18 on floor 4 and 30 on floor 5. That is 118 modules and 236 working places.

Hoods stand on the inner wall at |z| 1.9. The kit asks for one hood per 8 chemistry places or 16 biology places, rounded up. Each island gives 6 places, so chemistry rooms with 1, 2 or 3 islands get 1, 2 or 3 hoods. Biology rooms with 1 or 2 islands get 1. The total is 7 + 8 + 8 + 5 + 10 = 38 hoods. The equipment list names no fume hood in E6, so all 38 carry the label `inferred`.

Each lab with an island has one safety station beside its hall door, within the kit's 14.0 m walk. That makes 5 + 5 + 6 + 5 + 6 = 27 stations. Support rooms and process rooms without islands have 0.76 m deep benches along their long walls, leaving a clear route of at least 0.90 m.

If kit `plan` reports that an item does not fit, drop loose dressing first, then an identifying item from the end of the row's list, then a hood. Record each dropped item in the census. Never narrow a route.

### Identifying equipment

The lab kit supplies benches, hoods, sinks, ordinary bench instruments and dressing. This item supplies twelve larger models. Their sizes are chosen, because the list gives no dimensions.

|Model|Width × depth × height, m|What moves or lights|
|---|---|---|
|Twin screw extruder|2.40 × 0.70 × 1.50|strand creeps at 0.10 m/s, three zone readouts|
|Injection moulder|1.80 × 0.80 × 1.60|guard and platen cycle every 24 s|
|Hot press|0.80 × 0.90 × 1.80|red heat lamp|
|Universal testing machine|0.76 × 0.60 × 1.90|crosshead moves 5 mm/s over 0.20 m|
|Bench fermenter|0.55 × 0.50 × 0.85|impeller at 3 turns/s, bubbles|
|Glovebox|1.80 × 0.80 × 1.90|pressure readout, two sleeves pushed out|
|Gas chromatograph|0.58 × 0.55 × 0.50|green lamp|
|Liquid chromatograph stack|0.40 × 0.50 × 0.80|pump readout changes every 2 s|
|Ultra-low freezer|0.90 × 0.95 × 1.99|lamp blinks at 1 Hz, reads −80|
|Laminar flow or safety cabinet|1.35 × 0.80 × 2.20|white work light|
|Carbon dioxide incubator|0.65 × 0.65 × 0.95|reads 37.0|
|Tube furnace|0.90 × 0.45 × 0.55|orange glow at the tube ends|

Other named items use the nearest kit instrument with a different front face. At most 16 of these models stand in one room. Moving parts run only while the room is staffed, behind closed guards, so they never harm anyone. Freezers, incubators, fermenters and furnaces run all day and night.

Dressing follows the kit, with 45 percent of places in use, 35 percent tidy and 20 percent bare, or 10, 60 and 30 percent outside class periods. Use seed 421 with the room and place ID.

### Doors

The lab core has 63 door leaves in the traced plans: 14, 12, 11, 15 and 11 on floors 1 to 5. Twelve of them lead between a lab and its subroom. The other 51 face a hall and form 45 openings, because six openings are pairs. The two service corridor doors on each floor are extra.

Today `partitions()` in `src/measured.ts` draws each leaf shut and merges it into the room mesh, so nothing can remove it after `rendered`. Milestone 1 adds an option, off by default, that leaves the 63 lab leaves out at build time. It builds each as its own object and passes it to `interior(...)` in `src/things/door-handling/mounts.ts` with style `timber`. The District then moves and saves it. Do not use `bind`, which expects the caller to move the leaf. Milestone 4 does the same for the east rooms and offices. Each leaf is 0.92 wide and 2.267 high, with a mass of 34 kg. Give it a clear laminated window 0.15 wide and 0.90 high, centred 1.45 above the floor and 0.14 from the latch edge (chosen).

- **Hall doors to labs** are locked on the hall side at all times and always open from inside. Card readers exist today only on the PAC desk pads (`Admissions`), so milestone 1 delivers a room-door reader with the same timing. It sits at 1.10 high on the latch side. The card contacts the reader at 0.35 s, the lamp turns green (#43a561), and the action ends at 0.70 s.
- **Subroom doors** are never locked.
- **Refusal.** Door-handling already plays one rattle and shows "Locked" or "Access denied" for 1.5 s. Milestone 1 adds a lever movement of 0.08 rad that returns in 0.12 s. The player keeps full movement.
- **Closing.** The closer waits 2.0 s after release and closes in 1.60 s. Someone who follows in those 3.60 s gets in if door-handling finds that they fit the gap. No resident enters a lab today, so milestone 3 supplies the lab staff that a player can follow.
- **Breaking in.** Today a closed leaf is a wall part, `room:158807251/<level>/bay/<segment>`, and door-handling breaks only the pane of a 28 kg glass leaf. Milestone 1 delivers breakable timber leaves and windows, registered with damage-model as their own parts. The leaf has 100 condition points and wood takes damage at divisor 1. A 20-point fist breaks it in 5 blows, and a 50-point tool blow breaks it in 2. The laminated window has divisor 0.4, so a fist removes 20 / 0.4 = 50 points and 2 blows break it. Breaking it with a bare fist costs the player 5 health, as glass does now. Nobody fits through the gap.
- **Consequences.** Entering without access reports `unauthorisedEntry` through building-access-and-locks once that item is built. Until then door-handling only marks its `crossed` event `unauthorized`, and nobody reacts.

A lab admits its members, people with a booking and people on duty, as decided by `decide` in building-access-and-locks. Until that item exists, the fallback denies the player and admits the lab's own staff. Door-handling's `access(read)` holds one policy for every door in the game, and a second call replaces the first. Milestone 1 therefore delivers per-owner policies there. The E6 policy returns undefined for every key that is not its own, and is withdrawn when building-access-and-locks registers.

|Room|Fallback opening rule, chosen unless noted|
|---|---|
|2022, 2024, 4022|unlocked 08:00 to 18:00 Monday to Friday, when seminars run|
|5022|card only, for fourth-year chemical engineering students (documented)|
|5028 graduate lounge|unlocked 08:00 to 18:00 Monday to Friday, otherwise by card|
|5032† student reading room|unlocked 08:00 to 22:00 every day|
|4028† faculty lounge|card only|
|4002, 5002|locked unless booked|
|Offices|locked|
|Service rooms on floor 1|locked|

If uw-course-timetable has a meeting in 2022, 2024 or 4022 outside those hours, the room is open from 10 minutes before the start until the end. That service is built but has no released data, and it uses campus-room-registry room IDs, which E6 rooms do not have yet. Until both exist, only the table applies. The building's public entrances keep today's behaviour until building-access-and-locks sets hours.

### Rooms with windows

- **2024** spans x 19.7 to 28.35 and z −12.0 to 4.7, with doors at (19.66, −10.44) and (19.66, 3.38). It has 90 seats, two to a 1.200 × 0.600 classroom-kit desk, in 9 rows of 5 desks facing the −z end wall. The podium stands 1.5 m from that wall, with one centre screen and two side screens.
- **2022** spans z 4.9 to 12.15, with doors at (19.66, 5.84) and (19.66, 10.65). It has 30 seats in 5 rows of 3 desks and one projection screen on the +z wall.
- **4022** spans z 0.1 to 12.15, with doors at (19.66, 1.28) and (19.66, 10.52). It has 60 seats in 6 rows of 5 desks, a podium, a centre screen and a right screen on the +z wall.
- **5022** spans z −2.55 to 1.2, with its door at (19.66, −1.94). It has 10 computers on two facing rows of five, each place 0.80 wide.
- **5028** spans z −12.05 to −2.7, with its door at (19.66, −5.31). It has the drawn kitchen alcove, three sofas, two armchairs, four tables of four, a refrigerator, a microwave and a sink.
- **5032†** spans z 1.4 to 12.15, with its door at (19.66, 10.52). The use is inferred from the 2011 article. It has eight tables of four and two low bookcases.
- **4028†** spans z −12.05 to −0.1, with its door at (19.66, −0.95). The use is inferred from the article and the drawn alcove. It has a kitchen, one table of twelve and six armchairs.
- **Floor 3 east** is the department office suite, with a double door at (18.33, 4.94 and 5.84), a counter, mailroom 3029 and four offices at x 23.7 to 28.35.
- **Floor 1 east** has a receiving room, a gas cylinder store, a chemical store and a workshop. Their uses are inferred from the wide doors and position.
- **Offices** number 17 on floor 1 and 20 on each of floors 2 to 5, for 97. Each is about 3.25 × 4.35. The first +z room on floors 4 and 5 (x −16.9 to −13.85) becomes conference room 4002 or 5002, with one table, ten chairs and a television. The remaining 95 have one of six arrangements chosen by hash of the room number and seed 421, in equal shares. Each has a desk, chair, visitor chair, two shelves, a computer and three to nine loose items.

For 2024, 9 rows at 1.35 pitch need 12.15 of its 16.7 length, leaving 4.55 for front and rear. Five 1.200 desks are 6.0 wide in 8.65, leaving two side aisles of 1.325. For 4022, 6 × 1.35 = 8.10 of 12.05. For 2022, 5 × 1.15 = 5.75 of 7.25, leaving 1.50 at the front. All exceed the 0.90 route.

### Windows and blinds

Each of the 313 surveyed openings stays where `facadeOpenings` puts it. On floor 1, four of them are already drawn as exit doors: edge 3 at 0.64 to 1.65 and 38.51 to 39.42, and edge 9 at 3.21 to 4.11 and 41.59 to 42.51. Keep those four. Two more become service doors, which leaves 307 windows.

Replace the opaque paint on the 307 windows with clear building glass from material-library. `sixSkin` also draws a full-width opaque steel sheet behind each floor row and back faces behind the spandrels, so cut both at the windows. Keep the blue spandrel glass and grey panels.

`Interiors` keeps one E6 floor live, and from outside it loads only floor 1, within 42 m of a door (32 m on mobile). Milestone 4 therefore delivers a separate light exterior view for all five floors: office sets, east room silhouettes, blinds and lamps, with no collision or people. It registers its parts with level-of-detail and hides a floor's set while that floor's real room is shown.

Every office and east room window has a roller blind in warm white (#dfddd3). Of every 100 windows, 40 are fully raised, 30 are lowered by 35 percent, 20 by 60 percent and 10 by 100 percent. These shares are chosen. A person using an office may change its blind. Otherwise it keeps its hashed position. Stairs and the west glazing have none.

Ceiling lights are on in 60 percent of offices from 09:00 to 17:00 on weekdays, 15 percent from 17:00 to 22:00, and 4 percent at other times (chosen). A person supplied by building-occupancy-registry decides instead. Halls stay at full light from 07:00 to 23:00 and at 30 percent otherwise. Room lights have no schedule today. Milestone 2 delivers the hall schedule and milestone 4 the office one, both through night-light-rendering `register`.

### Lobby and lift walls

Keep all positions in `atrium()`. Change the following.

- Floor tile becomes near black (#2b2c2c) in 0.60 × 0.60 pieces with 3 mm joints.
- The ceiling above the atrium gains board marks 0.15 wide and 2 mm deep. Two black sprinkler pipes, 0.05 across, run the length of the space at 0.12 below it.
- The gallery guard gains stainless clips 0.06 square at 1.20 spacing below its ash rail.
- The concrete return beside the lift cars becomes bare dark concrete (#6f6d68) with 25 mm tie holes on a 1.20 × 0.60 grid.
- The slats become white ash (#c9a878), replacing #b48146 in the code.
- Wood screens at x −22.158 hide the other atrium floor's lift wall, and `elevator()` draws only its own level. Open both screens across the lift bay and draw the second wall there, without collision or controls, so floors 1 and 2 show both.

The lift wall is 5.731 wide and the full height of the floor. The 2011 article documents the four metals and the photograph documents blue on 2. The order on the other floors is chosen, because no source gives it.

|Floor|Metal|Base colour|Roughness|
|---|---|---|---|
|1, 2|blued steel|#1c3557|0.18|
|3|zinc|#8f979b|0.42|
|4|copper|#a5643f|0.34|
|5|Corten|#7a4528|0.86|

Panels are 0.955 wide, six across, with 4 mm joints. The wall replaces the blue tile grid in `elevator()`. Doors, call plate and floor numerals stay.

### Bridge to E7

Keep the bridge from `src/links.ts` and `src/skyway.ts`. It leaves floor 3 at local (−26.202, 13.754), is 34.575 long and 4.607 wide, and stands on two piers. Its deck at 14.955 is level with the floor of E6.

This item finishes the E6 end. The passage is 4.607 wide but the opening in the E6 wall is 2.082 wide, with no door leaf, because the traced plan shows none. `perimeter()` in `src/measured.ts` already draws an "E7" sign 2.988 high and a mat there. Keep that sign and add no second one. Room-plates `directions(link, side)` only reads sheet data and creates nothing, so add the reverse "E6" sign to the E6 sheet through its offline tool, under the link name `E6 Bridge`. Lights in the first 4.0 m use the hall schedule. The crossing takes 34.575 / 1.93 = 17.9 s at the player's normal walk.

E5 has no direct bridge to E6 in the map. That route goes through E7, and engineering-5 owns its directions.

### Plaza side and food

The back wall is at local x 28.37. Behind it are a 7.8 m service drive centred near x 32, a path, existing steps 2.4 wide from (37.9, 6.6) to (37.9, 5.5), and the plaza lot aisle at (41, 5.5). The ground rises from about 6.2 at the wall to 7.4 at the lot. The view between the two shop rows is open for 26.4 m, from z −3.46 to z 22.92.

The traced plan shows two outside doors here that the game draws as windows. Replace each with a grey steel leaf 0.93 wide and 2.15 high. Add both with `exteriorOpening()` in `src/west-openings.ts`, which already cuts shell collision and lets the doorway load the room, and leaves the count of public doors at 2. Three parts are missing for E6 and belong to milestone 5: the E6 branch of `src/buildings.ts` must draw its outlets, the inner perimeter wall must open at both doors, and the working steel leaves must be mounted.

|Door|Local position|Replaces floor 1 opening|Use, inferred|
|---|---|---|---|
|Receiving|(23.29, 12.12), 2.18 along edge 5|1.69 to 2.70|deliveries|
|Gas store|(28.34, −3.85), 16.00 along edge 6|15.49 to 16.50|cylinder exchange|

Each door sits in the middle of the old opening within 0.02, with 0.04 of frame on each side. Each has a lamp at 2.45 high, a kick plate 0.25 high and a small sign. Nothing projects more than 0.12, because the drive meets the wall. Both are locked from outside and open from inside. Steel has divisor 4, so a leaf needs 400 damage points, or 20 fist blows. Damage-model caps one contact at 200 points.

E6 has no café or food counter, because no source shows one, and "food options" in the wish refers to the plaza. Do not add a vendor. This item supplies only the view, the walk and the customers.

The public walk starts at the E7-side entrance and passes local (−24.9, 24), the path behind the building, (34.6, 6.6), the steps and (41, 5.5). Its parts are 7.5 + 59.9 + 17.8 + 3.3 + 1.1 + 3.1 = 92.7 m. The front door of Mom's Pan-Fried Bun at (57.96, −11.45) is 32.6 further, for 125.3 m. That is 89.5 s at 1.4 m/s.

Nobody walks from E6 to lunch today. `Crowd.walks` are fixed loops, and navigation moves other people through `Crowd.guidance`. Each trip therefore uses a resident with a numeric city ID and two navigation `plan` requests, out and back, each passed to its `guide`. Navigation has no timed stop, so this item times the 12 minutes. Nearby walkers then enter `crowd.selected`, so the player can talk to them. Milestone 5 delivers this and the carried bag. The crowd shows at most 43 people (26 on mobile), and guided people outdoors only within 107 m (78 m on mobile).

Until residents plan their own lunches, this item supplies trips on teaching weekdays. The total is 48 a day (chosen).

|Start of 15 minutes|11:30|11:45|12:00|12:15|12:30|12:45|13:00|13:15|
|---|---|---|---|---|---|---|---|---|
|People leaving|3|5|9|10|8|6|4|3|

Of each ten people, six walk alone and four in pairs. Each picks one open food business from the ID list under Coverage with equal chance, stays 12 minutes, and returns. Seven in ten carry a bag back to 5028, 5032 or the atrium. All these shares are chosen. At the peak that puts 10 × 2 × 89.5 / 900 = 1.99 people on the walk on average. Never exceed six. Rain above 2 mm/h halves departures, rounding down in each quarter hour. If every business is closed, nobody goes.

## States and edge cases

- **Doors.** A lab door is locked, opening, open, closing, ajar by obstruction, or broken. A player or box in the opening stops it, and door-handling computes any push and the reaction of a person it hits.
- **Access lost during use.** If access ends before the card touches the reader at 0.35 s, the door refuses. After contact the opening completes.
- **Broken doors.** The opening stays passable. The number plate stays on the wall beside it. Repair follows damage-model, and the door returns with its old key.
- **Broken lab equipment.** Machines have metal cases with divisor 2, so 200 damage points stop them. Their readouts go dark and motion ends at once. A falling loose item takes physics from its kit owner. A fixed machine never moves and stops a player who runs into it.
- **Spills, gas and fire.** The lab kit's room states decide these. When a room enters `evacuate`, its people leave through the hall door, which already opens from inside. Lunch trips from that room stop.
- **Power cut.** Lights, readouts and card readers stop. Hall doors stay locked from the hall and open from inside. Hood alarms use their own battery.
- **Night.** Labs are dark except for freezer lamps, incubator readouts and furnace glow, which show through the door windows.
- **Weather and season.** Interiors do not change. Winter lunch walkers use the resident's own coat, or the existing pedestrian clothing until wardrobes exist.
- **Term dates.** Exam and holiday periods use the tidy dressing shares. Days without classes have no lunch trips. University closures lock the seminar rooms.
- **Reload.** Save door state, broken parts, moved loose items and changed blinds through their owners. Equipment positions, dressing, office arrangements and default blinds are recomputed from the register and seed 421. A lunch walker in transit resumes from departure time and route distance.
- **Partial loading.** Build each lab off screen. Commit its walls, doors, plate, contents and collision together. Until then a shut leaf of today's look stands there, drawn as its own object with today's collider. A failed lab keeps that shut leaf and publishes `roomFailed` once. It retries after 2 s, then once more when the player next loads that floor. Other rooms continue.
- **Startup failure.** An error thrown from any feature's `setup` stops every feature and the map. E6's `setup` must catch its own loading errors, log them, leave the shut leaves and return a service whose rooms are all failed.
- **Restart and late results.** Each floor load has a generation number. Unloading aborts it. A result from an older generation is disposed of without touching the scene, colliders or saves.
- **Player inside when a room changes.** A swap waits until no person or loose object is in the room.
- **Missing exterior view.** If an office's exterior set is not ready, its blind is drawn at 100 percent. It rises to its assigned position only while the window is outside the view.
- **Lunch walkers and traffic.** Walkers cross the service drive only when it is 4 s clear, and otherwise wait at its edge. Milestone 5 supplies that rule through navigation `registerGate`, because no 4 s rule exists there. A blocked route is replanned after 3 s. After three failures the person returns to E6.
- **Player interference.** A walker who is struck, frightened or stopped by the player follows the normal resident reaction. This item cancels the lunch trip and does not restart it.

## Interfaces

### What this item provides

Put code in `src/things/engineering-6/`, Blender sources in `tools/things/engineering-6/` and exports in `public/assets/things/engineering-6/`. The feature is `engineering-6` and exposes its service through `ctx.get('engineering-6')`.

- `rooms(level?)` returns frozen records with key, number, evidence, floor, outline, doors, family, use, seats, equipment and source.
- `room(key)` and `at(x, y, z)` return one record or undefined.
- `ready(level, signal)` resolves when all rooms on that floor have committed or failed, with both lists.
- `frontage()` returns the walk points, the two service doors, the two public entrances and the plaza arrival point. University-shops-plaza may use it for customers.
- `lunchTrips(date)` returns the fixed trip list while this item supplies it.
- `subscribe(listener)` delivers `roomReady`, `roomFailed`, `roomRemoved` and `tripChanged` after each commit.
- `census()` returns counts by floor, family and evidence, with every dropped item.

No wishlist item depends on engineering-6. The hooks serve engineering-5, pearl-sullivan-engineering, engineering-science-tunnels-bridges and university-shops-plaza.

### What it uses

Built today: campus-building-registry, room-plates, level-of-detail, damage-model, door-handling, uw-course-timetable, navigation, night-light-rendering, performance-budget and capture-harness. The other owners below are not built. `ctx.get` throws for an ID missing from `requires`, and `requires` may name only built features. Add an unbuilt owner in the change that delivers it. Until then use its fallback. Milestones 3 and 6 cannot start before teaching-lab-kit is built, nor milestone 4 before classroom-kit. From milestone 1 until its fit-out, a lab opens onto a bare, lit room.

|Owner|Use|Fallback|
|---|---|---|
|campus-building-registry|`await resolve(…)`, then `levels(id)` and `entrances(id, level)`; key `PSE` for E7|none, it is built|
|room-plates|read `forDoor`, `forRoom`, `directory`, `directions`; it already attaches every rendered floor, so do not call `attachFloor` again. The room registry has no released data and the E6 sheets hold only four stair plans a floor, so milestone 1 adds the reviewed E6 plates to that sheet data|no plate|
|academic-corridor-kit|`fit`, `mount`, `cost` with period `era-2010` for notice boards, bins and hose cabinets, keeping 1.500 clear|leave the hall as it is|
|teaching-lab-kit|`plan`, `mount`, `places`, `state`, `census`, events `labReady` and `labFailed`|the bare room; a shut leaf if a fit-out fails|
|classroom-kit|`plan`, `mount`, `places`, `surfaces`, events `classroomReady` and `classroomFailed`|keep the closed leaf|
|level-of-detail|`registerPart`, `changePart`, `prepareViews`; `registerOpening` and `visibleRooms` serve only its street stage today and do not load rooms|none, it is built|
|damage-model|`bindOwner`, `registerPart`, `listChanged`, `subscribe`, repair calls with `authorizedBy` equal to the part's owner. Register every part and collider added after `rendered`, and use only listed profiles, because an unknown one becomes masonry with a warning|none, it is built|
|door-handling|`interior` mounts, `request`, `aperture`, `subscribe`, and `access` once it takes several policies|none, it is built|
|building-access-and-locks|`bind`, `decide`, `subscribe`|the rules table above|
|uw-course-timetable|`bookings` and `meetings` for 2022, 2024 and 4022, unavailable until data is released|the fixed hours above|
|building-occupancy-registry|occupants of offices and labs|the light shares above, and the lab kit's own limit of two people per lab from 08:30 to 21:00|
|computer-lab-kit, no spec yet|ten workstations for 5022, through a plan and mount hook like the classroom kit's|ten `computer` props already used in other rooms|
|building-elevators, no spec yet|lift motion and calls|the current `r.lift`|
|business-hours-and-staffing|open food businesses, through `status(service, instant)`|11:00 to 21:00 every day (chosen), because the map data has no hours|

The lab kit's text gives E6 its dry plan. This item also uses its wet plan, because the 2011 article documents wet labs.

### Which rule decides

- The room register decides which kit fits a room. The kit decides positions inside it.
- Building-access-and-locks decides permission. Door-handling decides movement and refusal.
- The first lunch trip that a resident owner supplies for a date stops generation for that whole date, so nobody is counted twice.
- The bridge owner engineering-science-tunnels-bridges decides everything beyond 4.0 m from the E6 opening. Engineering-5 and pearl-sullivan-engineering also name this bridge in their wishes. Room-plates does not merge duplicates, so they must not add another sign at the E6 end.

### Existing code and tests

|Code|Treatment|
|---|---|
|`src/eng-six-plan.ts`, `src/eng-six-stairs.ts`, `study`, `vestibules`|keep unchanged|
|`partitionsSix` in `src/eng-six.ts`|keep walls; pass the option that leaves lab leaves out of the merged mesh|
|`elevator`, `atrium` in `src/eng-six.ts`|keep geometry and seats; change the finishes and screens listed above|
|`sixSkin` in `src/eng-six-shell.ts`|keep; cut its opaque backing at the 307 windows, use clear glass and add the two service doors|
|`tools/survey/sight.mjs`, `src/campus.ts`, `src/engineering.ts`, `src/eng-shell.ts`, `tools/survey/photos/pearl.mjs`|callers of the E6 code; keep working without edits|
|`src/measured.ts`, `src/eng-windows.ts`, `src/eng-glazing.ts`, `src/west-openings.ts`|shared with other buildings; the leaf option defaults to off and no other default changes|
|`src/things/door-handling/`|add per-owner access policies, lever movement and timber breakage|
|`src/links.ts`, `src/skyway.ts`, `src/eng-path.ts`, `src/eng-court.ts`|keep the bridge, crossing and building sign|
|`src/interiors.ts`, `src/room.ts`, `src/layout.ts`, `src/levels.ts`, `src/buildings.ts`, `src/physics.ts`, `src/horizon.ts`|keep their `sixMapped` and E6 branches; milestone 5 adds the two outlets|
|`tests/eng-six.test.mjs`, `tests/eng-seven-lens.test.mjs`, `tests/places.test.mjs`, `tests/play.mjs`|keep passing without edits|
|`tools/eng-survey.mjs`, `tools/survey/engineering.mjs`, `tools/map.mjs`, `tools/things/map-icon-set/map-check.mjs`|keep; no input they read is moved|
|`tools/things/campus-room-registry/owners.mjs`, `tools/things/campus-building-registry/inventory.mjs` and `projection.mjs`|keep; `owners.mjs` is an offline survey tool that knows only washroom 2906 in E6|

Lab contents are added in a `ctx.rooms.rendered` listener, which also visits floors already in `ctx.rooms.live`. The Node room builder leaves the option off and still sees shut leaves. The existing tests expect 5 floors, 2 public doors, 32 stair crossings, closed washrooms, and 7, 16 and 14 seat positions on floors 1, 4 and 5. Those results do not change, and no file is deleted or moved.

Saved damage keys count wall segments in creation order, and `Bounds` cannot skip a number. Keep making each leaf's `r.wall` in its old place, and set `breached` on it while the working leaf is live. Movement ignores a breached wall. Clear the flag if the room falls back to its shut leaf. Damage-model also writes `breached`, so exclude these walls from its own parts. Never drop an `r.block`; it uses four numbers.

The two service doors split outside wall lines, which renumbers later `shell:158807251/0/walls/<segment>` keys. Milestone 5 must map old saved keys to new ones. In every milestone list the keys before and after, and require a match apart from that map and the 63 leaves. A saved broken old leaf becomes a broken working leaf at the same opening.

## Coverage

E6 is one building, block 158807251. The register covers all five public floors: 57 lab spaces, 95 private offices, 2 conference rooms, 3 seminar rooms, 1 computer room, 3 lounges or reading rooms, the office suite, four floor 1 service uses, washroom cores, stairs, lifts, study areas and atrium.

There are 63 lab core leaves, 5 lift walls and 1 bridge end. The 313 surveyed openings are 4 existing exit doors, 2 new service doors and 313 − 6 = 307 windows.

Placement data comes from `public/assets/assembly.json`, `src/eng-six-plan.ts` and one register file, `src/things/engineering-6/rooms.ts`. Shop records in `campus.json` hold only `id`, `name` and position, with no food mark. This item therefore keeps a reviewed ID list and reads the rest from the records: 39606036 Fresh Burrito, 39606038 Mom's Pan-Fried Bun, 39606039 Hero Tea, 39606041 Dine Stination, 39606042 Slap Burgers, 39606047 Baba Chicken Grill, 39606054 Seoul Soul, 39606056 iPotato, 39606057 Rani Chettinad, 39606058 Lazeez Shawarma and 39606059 Williams Fresh Cafe.

The horizon model of E6 keeps its outline, roof and window rows. It uses the same glass colour and lit-window share as the near model.

## Art direction

**Silhouette.** Keep the present massing. Nothing new breaks the roofline.

**Materials.** Take every material from material-library. If the library lacks one of the four lift metals, build it from its generic metal with the values in the table above.

**Wear.** Kick plates are scuffed to 0.20 high. Benches have rings and pale scratches at 45 percent of places. Corten has darker runs below its joints. Lounge sofas sag 15 mm. Halls are clean.

**Text.** Show only room numbers, hazard signs, directions, machine readouts, "Receiving", "Gas storage" and invented seminar notices, with no real maker, person or research group. Hazard signs are 0.279 × 0.216, centred 1.50 high beside the leaf, and come from the lab kit.

**Levels of detail.** Shapes simplify by projected error through level-of-detail, never at a fixed distance. Keep hashed blinds, lamps and desk silhouettes in every level. For the same pose, no colour channel may differ by more than 2 of 255 and no covered pixel may appear or disappear.

|Asset|Near / middle / far triangles|Most at once|Near cost used|
|---|---|---|---|
|Laboratory machine|2,000 / 600 / 150|16 in a room, 3 near|3 × 2,000 + 13 × 600 = 13,800|
|Door window, reader and trim|700 / 250 / 60|24 along one floor|16,800|
|Lift wall|2,500 / 600 / 120|2, through the atrium|5,000|
|Lobby additions|12,000 / 3,000 / 600|1|12,000|
|Office set|900 / 300 / 80|50 on one long side at the middle level|15,000|
|Blind and window reveal|60 / 60 / 24|165 from a corner|9,900|
|Service doors|1,500 / 400 / 80|2|3,000|

The indoor worst case is 13,800 + 16,800 + 5,000 + 12,000 = 47,600 triangles. The outdoor worst case is 15,000 + 9,900 + 3,000 = 27,900. Both are below the starting caps in performance-budget, 100,000 on a laptop and 50,000 on a phone. Those caps and every budget here are chosen, and nothing has been timed. The milestone 3 builder must measure frame cost before adding more labs. The feature must call `registerCost` and `bind`, or no counter covers it. The two cases never occur together, because the lobby and a full long side cannot fill one view.

Kit furniture is charged to its kit. The lab kit's own cap is 250,000 triangles, 48 colour draws and 24 shadow draws.

This item uses at most 10 colour draws and 4 shadow draws in one frame, below the phone cap of 16. Offices, blinds, door trim and machines are instanced.

Texture memory is one shared atlas set. The colour map is 2048 × 2048. The normal map and the roughness, metal and occlusion map are 1024 × 1024 each. In BC7 at one byte a pixel with a third more for smaller levels, they need 5.33 + 1.33 + 1.33 = 8.0 MB. ASTC 4 × 4 has the same size on a phone. The uncompressed fallback is 32 MB, which equals the laptop cap and is not allowed on a phone.

In the colour map, four lift metal panels of 512 × 1024 fill the top half. The lower left 1024 × 1024 holds machine faces. The lower right holds 64 labels of 256 × 64, in 4 columns and 16 rows.

**Reference asset.** Render the machines and ash slats beside the approved backed `campus-bench` from art-reference-set. Render the window, reveal and blind beside its approved house bay. Match their edge softness, texture scale and wear.

## Milestones

```json
[
  {
    "title": "Register every room and make the lab doors work",
    "goal": "Deliver the evidence-labelled room register, number plate data and hazard signs, 63 working and breakable lab core leaves with windows and card readers, per-owner door access policies, the closed-leaf fallback, save key checks and the item check command."
  },
  {
    "title": "Match the lobby and the five lift walls to their sources",
    "goal": "Finish the atrium floor, ceiling, slats, guard and concrete, and give each floor its metal lift wall, hall light schedule and era-2010 hall fittings without moving a seat or wall."
  },
  {
    "title": "Fit out one lab of each working kind",
    "goal": "Fit rooms 1013, 1103, 3003 and 4107 with their documented equipment through the lab kit and the twelve machine models, including lab staff, night lights, damage and failed loading."
  },
  {
    "title": "Open the windows onto furnished offices, seminar rooms and lounges",
    "goal": "Cut the opaque backing, add clear glass, hashed blinds, the office light schedule and the exterior view of all five floors, and furnish the offices, conference rooms, 2022, 2024, 4022, 5022, the lounges and the department suite with their opening rules."
  },
  {
    "title": "Finish the plaza frontage and the E7 bridge end",
    "goal": "Add the two surveyed service doors with old damage keys mapped, the floor 1 service rooms, the bridge directions and lights, the walk to University Plaza and the lunchtime trips to its open food businesses."
  },
  {
    "title": "Fit out every remaining lab and finish the building",
    "goal": "Complete all 57 lab spaces, match near and distant views, pass the whole-building census and performance caps, and keep every existing E6 test passing."
  }
]
```

## Acceptance checks

Milestone 1 delivers `node tools/things/engineering-6/check.mjs --case N --out DIR`. It uses capture-harness and registers an adapter with `registerCapture('engineering-6', …)`, which works only under the harness on localhost with `?qa`. DIR must be a new folder outside the source tree. The adapter's `prepare` settings are `rooms`, `access`, `actors`, `trips`, `draws`, `fail`, `calendar` and `script`. `access` forces the answer for a door and actor through the E6 policy. `actors` places people and their routes. `fail` rejects one named load inside the process, because the harness aborts on any failed request. `calendar` supplies meetings and open shops, because the timetable has no released data. A later milestone adds the settings its work needs.

A harness case has one `when`, one `sky` and one `pose`, and stops on navigation. A check with several times, skies or starting poses is several cases, and a save and reload check uses a second page started by `check.mjs` with the saved data. None of these checks has been run. The positions were only compared with map and wall data in Node.

Unless a check says otherwise, use `when` 2026-10-06 at 12:00 −04:00, which is a Tuesday, `sky` Clear, `seed` 421, a 960 × 540 picture, full health and empty hands. The adapter removes unrelated people and vehicles. Wait for `game`, `fonts`, `terrain`, `pose` and `engineering-6/ready`. The harness stops if one stage takes 90 real seconds. P is the normal player camera with pitch 0.10. W is a fixed camera with a 56 degree vertical field. The harness takes absolute `at` and `angles`, so `check.mjs` computes them from the eye and target below. W heights are above the floor or ground of the row. Save both views at 0 s and after the last event.

|Pose|Floor|Player east, south|Yaw|W eye east, south; height|W target east, south; height|
|---|---|---|---|---|---|
|Atrium|1|251.410, −350.748|−1.076|251.182, −348.011; 2.6|264.442, −356.078; 2.0|
|Hall 1103|1|276.021, −348.521|2.066|274.138, −352.220; 2.6|281.738, −338.141; 1.4|
|Inside 1103|1|268.345, −344.321|−1.076|266.627, −344.871; 2.6|274.207, −344.303; 1.0|
|Hall 4107|4|276.035, −348.495|2.066|same as hall 1103|same as hall 1103|
|Inside 4107|4|268.345, −344.321|−1.076|265.060, −347.775; 2.6|272.852, −344.708; 1.0|
|Hall 3117|3|285.255, −331.414|2.066|274.138, −352.220; 2.6|281.738, −338.141; 1.4|
|Gallery|2|252.407, −348.900|−1.076|251.182, −348.011; 2.6|264.442, −356.078; 1.0|
|Room 2024|2|283.652, −314.174|−1.076|292.986, −313.303; 2.6|280.299, −314.068; 1.0|
|Lounge 5028|5|289.002, −314.789|2.066|291.842, −312.685; 2.6|285.412, −315.124; 1.0|
|Bridge end|3|247.117, −349.226|2.066|228.542, −359.427; 9.0 above ground|237.092, −343.588; 10.0 above ground|
|Phillip side|outside|286.761, −386.308|−2.647|278.631, −388.738; 4.0|267.962, −357.978; 9.0|
|Rear wall|outside|276.437, −295.961|0.495|272.917, −294.061; 2.6|287.440, −308.945; 2.0|
|Plaza|outside|286.322, −286.069|0.495|277.942, −267.909; 6.0|280.062, −314.508; 9.0|
|E7 entrance|outside|237.615, −342.620|−1.076|258.711, −396.167; 14.0|241.562, −343.728; 8.0|

1. Milestone 1. Run `rooms()` and compare it with the lab table. Require 57 lab spaces by floor as 11, 11, 11, 16 and 8, with 34 `documented` and 23 inferred numbers. Require 14 + 12 + 11 + 15 + 11 = 63 leaves, of which 12 are subroom leaves and 51 hall leaves, in 51 − 6 = 45 hall openings. Room 2013 must have no door and no plate. Neither 3317 nor 5512 may appear.

2. Milestone 1. Start at the Hall 1103 pose. Save P at 0 s and W at 1 s. P must show the 1103 number plate and hazard sign beside a timber leaf with a tall narrow window. W must show the hall doors at different setbacks with no plate overlapping a frame. Force access to denied and press use at 2 s. Require one rattle, the existing refusal message for 1.5 s, a lever movement of 0.08 rad that returns within 0.12 s, a closed leaf, and free player movement at every tick.

3. Milestone 1. Repeat from the Hall 1103 pose with access granted. Press use at 1 s. Require reader contact at 1.35 s, a green lamp and an opened leaf. Release without entering. Require the closer to wait 2.0 s and close in 1.60 s, each within two ticks (0.033 s). Repeat with access withdrawn at 1.34 s and require refusal. Repeat with it withdrawn at 1.36 s and require the door to open. Install a second owner's policy for a non-E6 door and require both policies to keep working.

4. Milestone 1. Edge case at the Hall 1103 pose, with access denied. Apply 20 damage points to the door window at 1 s and 2 s. It must have 50 condition points after the first and break on the second. In a new run apply 20 points to the leaf five times. Require 80, 60, 40, 20 and 0. The opening becomes passable only on the fifth. Save, load it in the second page and require the same broken leaf. In a third run set `fail` for 1103. The shut leaf and its collision must remain, `roomFailed` must arrive once, and the neighbouring doors must work. In a fourth run make a load inside E6's `setup` fail and require the game to start with every E6 leaf shut. Compare all older damage keys before and after and require them to match apart from the 63 leaves.

5. Milestone 2. Save P and W at the Atrium pose, then P at the Gallery pose. Require near-black tile, five round concrete columns, white cylinder lights, pale horizontal slats, a blue metal lift wall, dark concrete beside it, and steel clips under the gallery rail. Compare them with the 2012 foyer photograph. From the atrium, require both blued walls to show, with no wood screen across the lift bay. Require seven benches in their old positions. Run `tests/eng-six.test.mjs` and require every test to pass unedited.

6. Milestone 2. Place the player at local (−23.3, 0.8), world 258.790, −352.232, on floors 1 to 5 in turn, with yaw −2.647. Save P on each. Hide the floor numerals through the adapter. A viewer must see blue, blue, grey zinc, copper and brown Corten in that order. The material records must hold the base colours in the lift wall table.

7. Milestone 2. Edge case and wide view. In a case at the Atrium pose with `when` at 23:30, save W. Hall lights must be at 30 percent and the lift wall must still be distinguishable from the slats. Then query every new hall fitting on all five floors with its door swings. Require a clear route of at least 1.500 and no fitting within a swept door area.

8. Milestone 3. Go to the Inside 1103 pose with access granted. Save P and W. Require one island of 3 modules, one hood, one safety station, a laboratory press, a freeze dryer, two resin printers and a spin coater. The island count is floor((6.45 − 1.47) / 3.046) = floor(1.63) = 1. Walk from (268.345, −344.321) to the hall door with normal controls. Require no route narrower than 0.90. Render the press beside the approved campus bench.

9. Milestone 3. Save a wide fixed view inside each of 1013, 1103, 3003 and 4107, with each eye 2.6 above the floor in the corner nearest the service corridor and least x. The four rooms must be distinguishable without their plates. 1013 has two extruders and no island. 3003 has six gas chromatographs. 4107 has five refrigerators, two fermenters and 2 islands. Require no maker name or staff name in any texture or text record.

10. Milestone 3. Edge case at the Inside 4107 pose, in a case with `when` at 03:00 and nobody present. Require dark ceiling lights, visible freezer or incubator lamps, and no person. Apply 199 damage points to one fermenter at 1 s and 1 point at 2 s. Metal has divisor 2, so floor(199 / 2) = 99 leaves 1 point, and floor(1 / 2) = 0 leaves it running. Apply 2 points at 3 s and require it to stop with its readout dark. It must not move. Then, on a new floor load, unload the floor through the adapter while its first asset is pending, and load it again. Require one set of equipment and no result from the first load.

11. Milestone 4. Save P and W at the Phillip side pose at 12:00, and a second fixed camera with the W eye moved 1.0 m along the wall. The office sets of floors 2 to 5 must show although no E6 room above floor 1 is live. Office furniture must shift against the window frame between the two pictures. Blinds must sit at several heights. Count all assigned blinds by script against the seeded rule and require an exact match to a second build with the same seed. The window shapes must match the 313 openings from `facadeOpenings`, with 4 drawn as exit doors and, until milestone 5, 309 as windows. Milestone 5 leaves 307.

12. Milestone 4. At the Room 2024 pose save P and W. Count 90 seats from 9 × 5 × 2, a podium, one centre screen and two side screens. Count 30 seats in 2022 from 5 × 3 × 2, 60 in 4022 from 6 × 5 × 2, 10 computers in 5022, and 10 seats in each of 4002 and 5002. A test walker must reach every seat row with at least 0.90 clear.

13. Milestone 4. Edge case for hours. With no meeting, test 2024 in five cases with `when` at 07:59, 08:00, 17:59 and 18:00 on 2026-10-06 and at 12:00 on Saturday 2026-10-10. Require locked, open, open, locked and locked. Add a meeting through the `calendar` setting from 18:30 to 19:30. Require locked at 18:19, open at 18:20 and locked at 19:30. Use at 5022 must be refused for a person without fourth-year access at all times. Put the player inside 2024 at 18:00 and require the inside of the door to work. Save P and W at the Lounge 5028 pose at noon and require seats, a kitchen and no food counter or cashier.

14. Milestone 5. Save P and W at the Rear wall pose. Require one grey steel door 16.00 m along edge 6 and one 2.18 m along edge 5, each 0.93 wide within 0.02, where windows stood. Nothing may project more than 0.12 into the drive. Press use on the gas store door from outside and require refusal. From inside it must open. One contact is capped at 200 points, so apply 200 and then 199. Require 200 / 4 = 50 and floor(199 / 4) = 49 lost, 99 in all, with the leaf still standing. Apply 4 more and require it to break. Load a save with one damaged outside wall from before this milestone and require the damage on the same piece of wall.

15. Milestone 5. Save P and W at the Plaza pose. E6 must be visible above and between the two rows of shops. From the E7 entrance pose walk with normal controls along the public route to the front of Mom's Pan-Fried Bun at world 309.18, −284.77. The remaining length is 125.3 − 7.5 = 117.8 m, so allow 117.8 / 1.93 = 61.0 s plus 10 s for turns. Require no jump, blocked place or fall on the existing steps. Save W from the E7 entrance row to show E6 and its bridge together.

16. Milestone 5. Call `lunchTrips` for 2026-10-06 and require 48 departures in groups of 3, 5, 9, 10, 8, 6, 4 and 3. Run from 12:15 to 12:30 with W at the Plaza pose. Require 10 departures and at most six walkers on the route at once. When a walker is within reach of the player, require its numeric ID in `crowd.selected`. In a second case pin rain with the `environment-state` fixture `global: {precipitation: 'rain', rateMmH: 3}` and require 1, 2, 4, 5, 4, 3, 2 and 1, which total 22. Close every food business through `calendar` and require zero. On Saturday 2026-10-10 require zero. Supply one resident-owned trip through `trips` and require no generated trips that day.

17. Milestone 5. From the Bridge end pose walk to local (−27.242, 48.277) at the E7 end. Save P at the start and W during the crossing. Require one "E7" sign, the existing one, a level joint within 0.005 at the E6 end, a clear opening 2.082 wide, and arrival within 34.575 / 1.93 = 17.9 s plus 3 s. Then test the edge case. Reject the new "E6" sign through `fail` and require the bridge to stay open with no floating or blank sign.

18. Milestone 6. Run `census()`. Require 57 lab spaces, 118 island modules, 236 places, 38 hoods labelled inferred and 27 safety stations, minus only items on the reported list of dropped items. The modules by floor are 19 + 24 + 27 + 18 + 30 = 118. No lab other than 2013 may keep its closed fallback leaf. Require 95 offices and 2 conference rooms.

19. Milestone 6. Start at the Hall 3117 pose and save P and W. Open every lab on floors 1 to 5 by forced access and save one view inside each from its door. Require every documented identifying item in its room or a dropped-item entry. As an edge case, open the floor 5 leaves at local x 7.70 (room 5113), 10.56 and 11.47 (room 5119) together and require no leaf to cross another. Run all existing E6, E7 view, places and play tests and require them to pass.

20. Milestone 6. At the Plaza and Phillip side poses capture the same frame twice, once with full detail forced and once with the normal reduced selection. Require a difference of at most 2 of 255 in every channel and identical coverage at every pixel. Repeat in cases with `when` at 21:00 and the same light draws. Also compare the horizon model with the full model from world 242.062, −384.907 looking at local (0, 0), and require the same limits.

21. Milestone 6. Performance. On Ralph run the Hall 3117, Atrium, Phillip side and Plaza poses for 120 ticks after readiness at 960 × 540. Use performance-budget's per-item counters in a connected budget session. Require at most 47,600 triangles indoors and 27,900 outdoors for this item, 10 colour draws, 4 shadow draws and 8.0 MB of BC7 textures. Its 95th percentile frame charge must be at most 1 ms. Report kit costs separately against their own caps. Check the phone caps by counters under the phone profile on Ralph, without claiming phone timing.

## Out of scope

- engineering-5: E5 and its bridges to other buildings. pearl-sullivan-engineering: E7.
- engineering-science-tunnels-bridges: the bridge beyond the first 4.0 m, its glazing and structure. campus-indoor-route-network: routes through the whole indoor network.
- university-shops-plaza: restaurants, shop fronts, menus and the plaza lot. food-service-orders: food sales.
- teaching-lab-kit: bench behaviour, hoods, spills, gas and experiments. classroom-kit: desks and presentation screens.
- computer-lab-kit: computer use in 5022. commercial-washrooms: washroom fittings. building-elevators: lift motion.
- building-access-and-locks: credentials, building hours and trespass. daily-routine-planner: residents' own schedules.
- surface-weather-layer: snow, wetness and ice on the walk.
- The sixth-floor mechanical level, which no item owns.
