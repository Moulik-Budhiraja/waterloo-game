# Walk-in clinics, dental offices, physio and vet clinics

## Summary

Every mapped walk-in clinic, doctor's office, dental office, physiotherapy clinic and veterinary clinic in Waterloo and Kitchener gets a complete interior. Each has a reception window, a waiting room with magazines and working exam rooms, dental operatories, X-ray rooms, or animal treatment rooms and kennels. Seven existing rooms gain what they lack. An injured player checks in, waits, is called by number and is treated, and injured residents and animals use the same stations. The coverage is 222 map records, of which nine touch today's map. The others follow when their buildings arrive.

## References

All pages were read in December 2026. No video was watched or timed. "Summary only" means that only the search summary was read.

- [OpenStreetMap](https://www.openstreetmap.org/), queried through Overpass with a data time of 2026-12-24T10:59:38Z, and its [healthcare key](https://wiki.openstreetmap.org/wiki/Key:healthcare). Take the premises, their class tags, names and opening hours.
- [Accreditation Standards for Veterinary Facilities in Ontario](https://www.cvo.org/getmedia/51596a6e-548a-4fb7-8903-3bc23b02e615/Accreditation-Standards-for-Veterinary-Facilities-in-Ontario.pdf?ext=.pdf), College of Veterinarians of Ontario, approved 6 December 2023. Take sinks, impervious floors, solid partitions between enclosures, latches, cage cards, isolation and radiation signs. It gives no cage sizes.
- [Safety Code 30, Radiation Protection in Dentistry](https://www.canada.ca/content/dam/hc-sc/documents/services/environmental-workplace-health/reports-publications/radiation/radiation-protection-dentistry-recommended-safety-procedures-use-dental-equipment-safety-code-30/safety-code-30-(2022)-radiation-protection-in-dentistry-en.pdf), Health Canada, 2022. The operator stands at least 2 m from the source or behind shielding.
- [Ontario Building Code 3.8.3.14, counters](https://codeindex.ca/article/3.8.3.14), undated copy. An accessible counter is at least 800 mm long and at most 865 mm high, with knee space 800×685×485 mm.
- [Clinic renovation guide citing CSA Z8000](https://renoethics.com/csa-z8000-medical-clinic-renovation-ontario/), undated secondary source. An exam room is 3.0×3.0 m with a hand sink and a 915 mm door opening.
- [Walk-in clinic waiting areas](https://renoethics.com/designing-patient-friendly-waiting-areas-in-walk-in-clinics/), undated: 2 to 2.5 waiting seats for each exam room.
- [Exam rooms per provider](https://www.aafp.org/pubs/fpm/issues/2007/0500/p46.html), American Academy of Family Physicians, May 2007: two to three.
- [Midmark 604 examination table](https://dremed.com/product/midmark-604-manual-exam-table/), summary only: 724×1,511 mm, 1,930 mm long with the footrest out, 848 mm high, with a 533 mm paper roll.
- [A-dec 500 dental chair](https://www.a-dec.com/dental-chairs/a-dec-500), summary only. The base height runs from 343 to 800 mm.
- [A-dec 300 LED light](https://www.a-dec.com/dental-lights/a-dec-300-led-dental-light), summary only: 25,000 lux at 5,000 K over 97×145 mm at 700 mm.
- [Planmeca ProMax 2D](https://www.planmeca.com/imaging/panoramic-imaging/planmeca-promax-2d-imaging-units/technical-specifications/), manufacturer data. The panoramic unit needs 1,500×1,630×2,430 mm.
- [Operatory space guide](https://istardentalsupply.com/blogs/blog/how-much-space-do-you-need-for-a-dental-operatory), undated: 460 mm clear on the assistant's side of the chair and 910 mm elsewhere.
- [Physiotherapy layout guide](https://www.medicalsearch.com.au/buying-guide/optimising-space-in-a-physio-clinic-layout-and-equipment-buying-guide-for-australia/f/26711), Australia, undated: a bay of about 10 m² and a private room of 3×3.5 m.
- [Shor-Line stainless cage](https://products.shor-line.com/stainless-steel-single-cage-24w-x-24h/), manufacturer data: 610×610×718 mm.
- [Midmark Canis Major lift table](https://www.pattersonvet.com/Supplies/ProductFamilyDetails/PIF_36104), supplier data. The top is 1,410×648 mm and rises from the floor to 1,118 mm by a foot pedal.
- [X-ray room design guideline](https://radiationsafe.co.za/wp-content/uploads/2017/08/1.5.12-DESIGN-OF-X-RAY-ROOMS-Guideline.pdf), South Africa, 2017: about 16 m², with a control screen 2.2 m high and a lead-glass window.
- [Dental exposure settings](https://bio-protocol.org/exchange/minidetail?id=9095178&type=30). A digital exposure inside the mouth lasts 0.06 to 0.16 s.
- Local businesses: [Truwell Medical](https://truwellmedicalservices.ca/), 280 Lester Street, units 109 and 110; [Icon Dental](https://icondentalclinic.com/), 330 Phillip Street, unit 6; [Waterloo West Animal Hospital](https://waterloowest.com/about-us/), with a laboratory and boarding; and [Medimap](https://medimap.ca/clinics/walk-in-clinics/on/waterloo), where clinics publish waits and stop taking walk-ins when full.

No usable interior photograph was found, so every fit-out record carries `evidence: 'inferred'`. Published names, addresses and hours carry `evidence: 'observed'`.

The feel reference is the game's own Health Services visit in `src/recovery.ts`, with its number, wait and ten-minute appointment. All treatment timings are chosen.

## Player experience

A bruised player enters and sees chairs, a table of worn magazines and a reception window. A few patients sit apart. One coughs, one reads.

The player presses E at the window. The clerk looks up, types, and a paper number slides across the counter. A screen shows how many are ahead. The player may sit, walk around, leave or read a magazine. Then a chime sounds, the screen shows a room number and the rear door unlocks with a click. A plate in the corridor has the same number.

In the room, the player presses E at the paper-covered table and sits on it. The clinician washes hands, rolls the stool over and dresses the wound, and the health display rises at that moment. Moving ends the visit at any time.

A dental office adds a chair that reclines and a light that swings over. An X-ray means a closed door, a lit sign and a tone. A vet clinic has a dog side and a cat side, a table that rises from the floor, and a ward where dogs bark and settle.

In a good version clinicians move between rooms, the queue advances, and doors, lights and sinks work. A bad version is a "Heal" button, identical empty rooms, a painted door, or an animal that clips through its cage.

The number and wait follow the existing clinic. Holding E in a chair skips the wait.

## Behaviour and numbers

### Coordinates

Each room uses its shop layout frame. The position (u, v) is in metres, with v increasing toward the entrance and y upward from the floor. For a room yaw a, +v points along (sin a, cos a) in (east, south) and +u along (cos a, −sin a). All interior partitions built by this item are 0.10 m thick.

### Classes

| Class|Rooms it must have|Patients|
|---|---|---|
|Medical|Reception, waiting, exam rooms, supply room, washroom|People|
|Dental|Reception, waiting, operatories, sterilization, X-ray|People|
|Physio|Reception, waiting, curtained bays, exercise area, one private room|People|
|Vet|Reception, split waiting, exam rooms, treatment, laboratory, X-ray, dog ward, cat ward, isolation|Animals|
|Imaging|Reception, waiting, X-ray room with control booth, change cubicle|People|
|Consulting|Reception, waiting, consulting rooms with a desk and no treatment station|People, with no treatment|


### Room counts for generated premises

A is the usable floor area in m². The divisors and offsets are chosen.

- Dental operatories are `clamp(floor((A−40)/22), 1, 12)`: 60 gives 1, 85 gives 2, 147 gives 4 and 304 or more gives 12.
- Medical exam rooms are `clamp(floor((A−45)/33), 1, 12)`: 75 gives 1, 166 gives 3 and 441 or more gives 12.
- Vet exam rooms are `clamp(floor(A/72), 1, 6)`: 216 gives 3 and 432 or more gives 6.
- Physio bays are `clamp(floor((A−50)/30), 1, 8)`: 140 gives 3 and 290 or more gives 8.
- Waiting seats are `clamp(ceil(2.25×rooms), 4, 24)`: 1 room gives 4, 3 give 7 and 12 give 24.
- A premises smaller than 60 m² gets only reception and waiting, with a locked rear door.
- Six or more exam rooms add one X-ray room, and two or more operatories add a panoramic room (chosen).

An existing room keeps all its seats.

### Generated room sizes

| Room|Size, m|Basis|
|---|---|---|
|Medical exam|3.00×3.00 minimum, 3.24×3.00 preferred|CSA figure|
|Dental operatory|3.20×3.70|0.91+1.85+0.91 = 3.67 by 0.46+0.70+0.91 = 2.07, plus cabinets|
|Sterilization|1.50×2.40 minimum|Chosen|
|Panoramic X-ray|2.28×2.40 minimum|The unit needs 1.50×1.63|
|Imaging room|3.66×4.27 minimum|X-ray room source|
|Corridor|1.20, or 0.95 in Waterloo Park Dental|1.20 is the layout generator's main route|
|Doors|0.90 clear|The layout generator's staff route|

Ceilings follow the building. Corridor and treatment room lights are 600×600 mm panels, one for each 6 m² or part of it, at 4,000 K (chosen).

### Existing rooms

These positions come from the room code. Each rear zone is floored and sealed today.

Every new door is one call to the existing `swingDoors` in `src/room-door.ts`: one leaf 0.90 m wide, style `panel`, height 2.10 m. Its frame adds 0.064 m on each side, so cut each opening 1.03 m wide about the door's centre. Positions below give the leaf. Such a door waits 2.0 s and closes itself in at most 1.6 s (`src/things/door-handling/hinge.ts`), so doors rest shut.

| Key|Room|Block|Yaw|Floor y|Ceiling height|Size, m|
|---|---|---|---|---|---|---|
|W|Waterloo Walk-in|39606061|2.454|6.532|2.974|10.12×16.44|
|T|Truwell Medical|2100280109|−1.074|12.864|3.207|7.28×12.86|
|A|Akkila Dental|39606020|0.462|8.393|2.934|4.58×18.58|
|K|Waterloo Park Dental|13336950045|−0.894|−0.598|2.986|3.72×19.56|
|I|Icon Dental|2100330006|−1.071|8.230|3.161|9.26×18.20, L-shaped|
|S|SHORE Centre|14337020510|−2.465|−0.603|2.986|23.48×27.64|
|U|Universal Avenue Dental|2100203001, level 2|−2.470|12.300|4.671|7.43×6.21 zone|

**W, medical.** Keep the 29 chairs, the wrap-around reception, its screen and the two painted doors on the short divider at v −1.709, which stay locked. Replace the painted door at u 0.59 on the rear partition with a real one, 0.90 m wide from u 0.14 to 1.04. Behind it:

- A front strip from v −3.72 to −2.22 holds a passage at u 0.00 to 1.20, a washroom at u −2.10 to −0.10, a supply room at u −4.96 to −2.20 and a nurse station at u 1.30 to 4.96. The washroom is too small for an accessible sign.
- A corridor crosses the unit from v −5.02 to −3.82.
- Three exam rooms fill v −8.12 to −5.12 at u −4.96 to −1.72, −1.62 to 1.62 and 1.72 to 4.96. The widths add up to 3×3.24+2×0.10 = 9.92 m, the clear width.

**T, medical.** Keep the counter, which ends at u 1.85, and pass it on its right. Remove the two painted doors at u −1.417 and 1.989, which have no barrier and would back onto the new rooms. Open the rear partition at v −2.872 with a door centred on u 0. A passage at u −0.60 to 0.60 runs from v −6.34 to −2.95. An exam room of 2.84×3.39 m, the widest the shell allows, lies on each side.

**A, dental.** Replace the painted door with one opening at u −2.00 to −1.10 through both rear partitions, at v 2.221 and 1.412. The door hangs in the front one. A corridor runs along u −2.19 to −0.99. Off it, at u −0.89 to 2.19, are, from the front, two operatories (2.90 m long each), sterilization (1.50) and the panoramic room (2.92). With partitions they fill 2.90+2.90+1.50+2.92+0.30 = 10.52 m, from v 1.33 to −9.19.

**K, dental.** Move the counter to u −0.75 to 1.64 through the same single `service` call, which leaves a 1.02 m route on its left. Open the rear partition at v 1.161 from u −1.71 to −0.81. The painted panel and sign 0.13 m in front of it would cover the opening, so cut the panel to u −0.74 to 1.72 and centre the sign on u 0.55. A corridor 0.95 m wide runs at u −1.77 to −0.82. Off it, at u −0.72 to 1.77, are two operatories (3.30 each), sterilization (1.60) and the panoramic room (2.28). They fill 3.30+3.30+1.60+2.28+0.30 = 10.78 m, from v 1.08 to −9.70. Chairs lie along v because the rooms are 2.49 m wide.

**I, dental.** Keep the layout, the consultation room and the three operatories at v 4.234, 1.182 and −1.926. Replace the box chairs, lamps and wall screens with this item's models. Shrink the three chair barriers in place to a base of 0.60×0.95×0.30 m, which also drops them from the room map. Put the panoramic unit in the unlabelled room at u −4.58 to −1.12, v −8.79 to −5.33. That room is closed on every side today. Give it a door in the wall at v −5.326, leaf at u −3.30 to −2.40, from the bay in front, which is reached through the existing gap at u −1.118, v −5.33 to −4.22.

**S, medical.** Open the side partition at u 3.817 with a door at v 12.45 to 13.35. A corridor runs along u 2.46 to 3.66. Off it, at u −0.74 to 2.36, are two exam rooms and one consulting room, each 3.10×3.00 m, from v 4.4 to 13.6. The rest of the unit stays closed, because its use is unknown.

**U, dental.** Improve the reception only. No plan of that shared floor exists, so its record says `authored-reception`.

### Test planes

Four stages exist only in the check fixture, never in the city. Each is flat, with origin (0, 0), yaw 0, a ceiling of 2.80 m and its entrance on the +v side. World (0, 0) is open ground, 12.5 m from the Library's outline in `campus.json`. The fixture hides the campus there, swaps `physics.outdoor.grid` as `src/things/movement-test-courses/sites.ts` does, sets the floor 0.30 m above the highest ground under it, and restores everything on `dispose`.

**V0, vet, 12×18 m.** The front wall is at v 9.

- Waiting at v 4.0 to 8.9 has a dog side and a cat side split by a divider 1.20 m high, with reception at (−0.6, 5.4).
- At v 0.9 to 3.9 are three exam rooms at u −5.9 to −3.2, −3.1 to −0.4 and −0.3 to 2.4, the last for cats, a passage at u 2.5 to 3.8 and a washroom at u 3.9 to 5.9.
- A corridor runs at v −0.4 to 0.8.
- Treatment is at u −5.9 to −0.6, v −4.9 to −0.5. The laboratory at u −0.5 to 2.7 and the X-ray room at u 2.8 to 5.9 are at v −3.7 to −0.5. An inner passage runs at v −4.9 to −3.8.
- At v −8.9 to −5.0, the dog ward at u −5.9 to 0.0 has four runs along the rear wall and, facing them, six cages at u −5.8 to −3.0. The cat ward at u 0.1 to 2.7 has eight cages. Isolation at u 2.8 to 5.9 has two cages and its own table.

**P0, physio, 10×14 m.** The front wall is at v 7. Three curtained bays fill v −6.9 to −3.75. A 1.20 m aisle separates them from an exercise area of 4.60×4.75 m. A private room is at u 1.9 to 4.9, v −1.3 to 2.2, a washroom at u −0.2 to 1.8, v −0.2 to 2.2, and reception and waiting in front of v 2.3.

**R0, imaging, 8×12 m.** The front wall is at v 6. The X-ray room fills u −3.9 to 0.1, v −5.9 to −1.6. The control booth is in its corner at u −1.1 to 0.1, v −3.2 to −1.6. A change cubicle of 1.20×1.50 m stands at u 0.2 to 1.4.

**D0, dental, 10×16 m.** The front wall is at v 8. The formula gives floor((160−40)/22) = 5 operatories. A corridor runs at u −1.1 to 0.1 from v −7.9 to 3.5. Three operatories, 3.70 deep and 3.20 along v, lie at u −4.9 to −1.2, v −7.9 to 1.9, and two at u 0.2 to 3.9, v −4.6 to 1.9. The panoramic room is at u 0.2 to 4.9, v −7.9 to −4.7. Sterilization at u 0.2 to 3.9 and the washroom at u −4.9 to −1.2 are at v 2.0 to 3.5. Reception and waiting fill v 3.6 to 7.9.

### Reception windows

The check-in window belongs to `waiting-room-furniture`. Until that is built, this item supplies its own: a counter with a glazed screen and a sliding panel.

- The counter is 1.80 m long and 0.75 m deep. A section 0.90 m long is 0.86 m high with knee space 0.80 wide, 0.685 high and 0.485 m deep. The rest is 1.05 m high (chosen).
- The screen is 10 mm tempered glass from the counter to 2.05 m, with a gap 0.10 m high along the counter for papers. Its panel is 0.60 m wide and moves in 0.40 s (chosen).
- The panel is open only while a clerk is at the window in open hours.
- W keeps its curved reception and screen, and gains only the display and printer. The other six keep their counters and gain the screen, display, printer and, where the counter is longer than 1.80 m, a 0.90 m accessible section.
- The display is 0.40×0.24 m, centred at 1.75 m. It shows the number being served, the room and the number of people ahead, in digits 70 mm high to be read from 7 m (chosen).

### Waiting rooms and magazines

New waiting seats follow the layout generator: 0.60 m square with a 0.90 m approach.

- Place one side table for each four seats or part of four, at most five, beside a chair and clear of the 0.90 m routes. Each holds a loose stack of 3 to 9 magazines, drawn evenly from the room seed.
- A magazine is 210×275×4 mm. There are 24 fictional covers: three each of hobbies, walks, recipes, gardening, repair, travel, pets and puzzles. Issues are 3 to 40 months old (chosen).
- Vet rooms use pet, gardening and travel covers only.
- Each room has 3 to 6 wall notices, a hand-sanitizer stand and a wall clock with the game time. Rooms with 12 seats or more have a silent television with 8 stills, 12 s each.
- E at a stack takes the top magazine into the hand. Left click opens it, and each further click turns one of its four spreads. E at any side table puts it back. Carrying it outside is a taking, decided by `inventory-and-ownership`.

### Medical exam rooms

- The exam table is 0.72×1.51 m and 0.85 m high, 1.93 m long with the footrest out, with a paper strip 0.53 m wide, two drawers and a pull-out step 0.20 m high.
- Its head is against the rear wall, with at least 0.70 m clear on both long sides.
- Every room has a hand sink of 0.45×0.38 m, soap and towel dispensers, a glove box, a sharps container, a wall-mounted diagnostic set with a blood pressure cuff, a rolling stool, a visitor chair and a clinic desk 1.20×0.60 m. The sink runs for 6 s after E, or until E again.

### Dental operatories

- The chair is 1.85 m long when reclined and 0.70 m wide (chosen, because the source gives no length). The seat rises from 0.45 m upright to 0.60 m reclined. The back goes from 75° to 8° above horizontal in 5.0 s, with 0.3 s of easing at each end (chosen).
- The delivery tray, on an arm with a reach of 0.90 m, carries a mirror, a probe, three handpieces and a suction hose. Each room also has a cuspidor, two stools, a side cabinet with a sink and a wall screen.
- The light is on a two-section arm of 0.70 and 0.75 m, its head 0.70 m from the patient's mouth. It gives 25,000 lux at 5,000 K over 97×145 mm from one soft-edged spot light, at most two in a view. Other lit heads show a glowing face and a textured light patch.
- E at the light head toggles it. E at the foot control reclines or raises an empty chair.
- An intra-oral X-ray arm hangs on every operatory's wall at 1.45 m. The operator's switch is outside the door.
- In K the chair lies along v and needs 2.07 of the room's 2.49 m. A's rooms are 3.08 m wide, which leaves 0.61 m at the head and 0.62 m at the foot, less than the guide's 0.91. The record marks this as tight.

### X-ray rooms

- A dental panoramic unit occupies 1.50×1.63×2.43 m and fits under every existing dental ceiling, 2.93 m or more. The imaging class has a table of 2.00×0.90 m, a ceiling-mounted tube and an upright detector.
- A sign beside the door reads X-RAY with the radiation symbol, and a lamp above it lights during an exposure. A lead apron and thyroid collar hang beside the door.
- The operator stands outside the closed door, or in the imaging booth behind a screen 2.20 m high with a 0.60×0.60 m lead-glass window.
- An exposure starts only if the door is closed and the operator is in position. The lamp comes on 1.0 s before. An intra-oral exposure is 0.10 s, a general one 0.20 s and a panoramic scan 16.0 s (chosen, because no source was found). A tone sounds throughout, for at least 0.30 s.
- Opening the door stops the exposure within one frame, and the image is lost. After a complete exposure the image, one of 12 authored pictures for the body part, appears on the room's screen in 2.0 s.
- The player can press the switch too. An exposure never damages anyone.

### Physio

- Each bay has a `treatment-table` from salon-and-spa-fixtures, a stool, a trolley with tape and a curtain on a ceiling rail. The curtain opens or closes in 1.20 s.
- The exercise area has two mats, a rack of 8 light dumbbells, an exercise ball, parallel bars 3.00 m long, a step and a stationary bicycle.

### Vet rooms and kennels

- The lift table top is 1.41×0.65 m. It moves from 0.10 to 0.95 m in 8.0 s by a foot pedal and stops at once if anything is beneath it.
- Exam rooms have a sink, a stool and a clinic desk. A scale of 1.10×0.55 m stands in the corridor.
- A dog run is 1.20×1.80×2.10 m. Four take 4×1.20+5×0.05 = 5.05 m of the ward's 5.90 m. The floor falls 2% to a drain.
- A large cage is 0.915 wide, 0.760 high and 0.718 m deep, stacked in two rows of three. A small cage is 0.610×0.610×0.718 m. Four side by side take 2.44 m of the cat ward's 2.60 m, in two rows.
- The aisle between runs and cages in the dog ward is 3.90−1.80−0.72 = 1.38 m.
- Side and back walls are solid. Doors have vertical bars 25 mm apart, a spring latch and a card with the animal's name, species and care notes. No cage has a mesh floor.
- A cage must be at least 1.10 times the animal's standing height and, on its longer side, 1.10 times its nose-to-rump length (chosen). A larger animal gets a run. One too large for a run is not kept.
- Each cage has a blanket, a water bowl, and a litter tray for cats. Isolation has a warning sign.

Kennels are 55% full by day and 35% at night, rounded to the nearest whole number and drawn from the premises seed for each day (chosen). Dogs bark when a person enters the ward, at most 3 at a time, and settle 12 s after the last person stops moving.

### Patients and staff

| Class|People waiting for each treatment room at full load|Visit length, min|
|---|---|---|
|Medical|2.0|10|
|Dental|0.7|30|
|Physio|0.5|30|
|Vet|1.0|20|
|Imaging|1.0|15|

The load is 1.0 from opening until 11:00, 0.7 until 14:00, 0.9 until 17:00, 0.6 afterwards and 0.3 in the last 30 minutes. The number waiting is `round(rooms×people×load)`, never more than the seats. Three medical rooms at 13:00 give round(3×2.0×0.7) = 4. These values are chosen.

One clerk works at the window, with one clinician and two assistants for each three treatment rooms or part of three. Reuse existing patrons as clerks and seated patients, because a resident's ID depends on their position in the list.

Hours come from the record, and 64 of the 222 have them. The chosen Monday to Friday defaults are 09:00 to 17:00, but 08:00 to 19:00 for physio and 08:00 to 18:00 for vets, which also open Saturday 09:00 to 13:00. None of these rooms has hours or a locked front door today, and `landmark-register` keeps hours only for its own landmarks. This item locks the front doors through the same `access` function as the rear ones.

### Joining the queue

1. The player presses E at the window. This is time 0, and it reserves the window for 6.0 s.
2. At 0.30 s the clerk looks up. At 2.00 s the player's name appears on the clerk's screen.
3. At 3.00 s the printed number is in the player's hand. This is the contact, and the place in the queue is final. Moving more than 1.50 m from the window before it cancels with no number.
4. The wait in minutes is `ceil(length×ahead/rooms)`, with the class's visit length from the table above. With nobody ahead, the number is called 5 s later.
5. If the wait would be over 45 minutes, or the visit would end after closing, the clerk says that there are no more walk-ins and gives no number. In W, 13 ahead gives 44 minutes and is accepted, and 14 gives 47 and is refused. With two operatories the limit is 3 ahead, exactly 45 minutes.

Repeated or held presses during these steps do nothing. A later press shows the same number.

At the call a two-tone chime sounds, the display shows the number and the room, and the rear door unlocks for the holder. The call stays open for 5 minutes. Then the number goes back three places once, and after a second missed call it lapses.

When the player or the capture harness has set the time of day, the game clock stands still. So each frame every ticket and visit timer falls by the larger of the clock's change and the frame time.

While seated in a waiting room with a number, holding E for 0.60 s passes time to 10 s before the call, through the existing `city.elapse(minutes, reason)`. Round the target up to a whole millisecond. A shorter press stands up. `elapse` refuses in custody, on transit, while driving, on bus duty and in a scenario. It does not refuse during a fight, so do not offer the hold while a resident is in an encounter with the player. It also returns false when interrupted part way, so always read the clock again.

### Treatment

The player presses E at the table, chair or bay of the room shown. Times are from that press.

| Time, s|Event|
|---|---|
|0.00|The station is reserved|
|0.45|Seat contact; the body settles by 1.20|
|2.00|The clinician, already in the room, washes hands. In a dental room the chair starts to recline|
|6.00|The clinician's hands reach the injury. In a dental room this is 7.00, when the chair is flat, and the light is on from 5.00|
|12.00|**Care contact.** Care is completed once, the dressing appears and the health display rises|
|14.00|The clinician steps back. A dental chair starts to rise|
|16.00|The station offers a stand. In a dental room this is 19.00, when the chair is upright|

If the clinician is not yet in the room, the time between 1.20 and 2.00 stretches until the event `clinician-ready`, for at most 60 s. Then the visit ends with the number still valid.

The player can leave at any time with a movement key or jump, which the activity `use` allows under `cancel-on-move`. This item then cancels its own activity token. Standing takes 0.60 s, or 0.90 s from a reclined chair, of which the first 0.30 s swings the light arm clear. Leaving before 12.00 s gives no care and keeps the number for one more try. Attack and E pressed during a visit are not buffered.

### Who is treated, and with what effect

The damage model decides health. Its professional treatment adds 40 health and raises every wound to care level 4, which heals 4 minutes of work a minute. Care acts on the whole body, so a class accepts a patient only if it can treat every wound:

| Class|Accepts|Care|
|---|---|---|
|Medical|Any light or moderate bruise, cut or burn, or low health with no wound|`professional`|
|Medical|Any severe wound or any fracture|`firstAid`, then a referral to emergency care|
|Dental|Only light or moderate wounds, all on the head|`professional`|
|Physio|Only light or moderate bruises, all on arms and legs|`professional`|
|Vet|Animals with any wound|`veterinary`|
|Imaging, consulting|Nobody for care|None|

A patient the class does not accept is told where to go, and gets no number. A healthy player can still book a check-up, which changes nothing. The damage model refuses a dead body.

For example, a player with 55 health and one moderate bruise leaves with 95, and one with 80 leaves with the maximum, 100. With a severe cut, 55 becomes 65. The damage model already brings a player below 50 health back to 50, at 1 health each 0.5 s from 5.5 s after the last hit.

An episode that Health Services keeps in `city.state.data.health` stays open. This item neither reads nor ends it.

The clinic charges nothing until `clinics-pharmacies-and-health-cards` supplies coverage and prices. That item then decides who is seen, and this table still decides what the room can treat.

Injured residents use the same steps. One with an unhealed light or moderate wound goes to the nearest open medical premises with a place, at most once a day, when their schedule next has 60 free minutes. Until routines are built, only residents staged in the room do this. An owner brings an animal and walks or lifts it onto the lift table. Its care contact is 12.00 s after the table is reserved.

### Sound

A partition or a closed door cuts a voice by 12 dB with a low-pass at 1,000 Hz (`geometry.ts` and `graph.ts` in `src/things/audio-system/`). Only the strongest obstacle counts. This item writes the caption `[murmuring]` for a listener behind a closed door. Chosen peak levels at 1 m are 62 dB for the call chime, 48 for paper, 66 for the dental handpiece, 58 for the exposure tone, 55 for a cage latch and 92 for a barking dog.

## States and edge cases

### Premises and stations

| State|What the player sees|Leaves when|
|---|---|---|
|Closed|Dark rooms, front door locked, panel shut, CLOSED on the display|Opening time|
|Open|Lights on, clerk at the window, numbers advancing|30 minutes before closing|
|Finishing|No new numbers; people holding one are seen|The last visit ends, or 30 minutes after closing|
|Unstaffed|Panel shut, "Back soon" card in the window|A clerk returns|
|Unusable|Lights off, stations refuse, because a wall or a needed station is broken|Repair by the damage owner|

A station is free, reserved, occupied, turning over or broken. Turnover lasts 60 s, with fresh paper or a new tray cover. The first accepted reservation wins.

### Interruptions

- **The player leaves the premises with a number.** The place is kept, and the missed-call rule applies.
- **The player is attacked, or attacks someone, during a visit.** The visit ends and the player gets control in the same frame. The clinician reacts as an ordinary witness. Care already given stays.
- **The player is hurt between check-in and care.** The body is read again at the care contact. If a new wound is outside the class's table, the care becomes `firstAid` with a referral.
- **The care call is rejected.** Read the body and try once more in the same frame. If that fails, the visit ends and the number stays valid.
- **The shop is damaged.** `shopShell` already opens the rear partition at u −0.6 to 0.6 when `r.repair` is `fire`, and boards it when `secured`. Keep that branch and build no rear rooms in those states. The premises is Unusable.
- **The clinician is hurt or flees.** The visit waits up to 60 s for another clinician, then ends with the number still valid.
- **The clock is skipped elsewhere.** Numbers are processed in order. A number from an earlier day lapses.
- **The room streams out during a resident's visit.** The visit finishes by the clock, and its care is completed once under the same receipt.
- **Power is out.** Lights, the display, lift tables, dental chairs and X-ray stop where they are. Numbers are called by voice, medical treatment continues, and dental and imaging visits are postponed.

### Doors, walls and contact

- The rear door locks from the front, opens for a called patient and staff, and always opens freely from behind, so nobody can be shut in. Door-handling only breaks glass leaves, so nothing forces a panel door today.
- The lock is a function given to door-handling's `access`. It receives the key, side, actor and minute and returns `{locked, reason, revision}`. Door-handling holds one such function for the whole game, a second caller replaces the first, and no code sets it today. Return `undefined` for every other door. A later owner of building access must take over the call and ask this item.
- Treatment room doors are locked from the corridor side during a visit. E at a locked door gives door-handling's rattle and Locked notice. The game has no knock.
- A person or object in a door's path stops it within 0.05 m. Once clear, the door waits 2.0 s and closes. Curtains, chairs and lift tables stop at the same distance and try again after 1.0 s. Neither body is hurt.
- Cages and tables block a person pushed against them, and take damage only through the damage model.
- E reaches 1.6 m and needs a clear line, which walls, closed doors and glass block. The clerk can be reached only through the open panel.

### Access and trespass

A player without a called number who is seen in the rear is asked to leave after 4.0 s, and the clerk picks up the phone after another 20 s (both chosen). Nothing in the game handles this trespass yet. This item sends `trespass-warned` and `trespass-reported`, for `trespass-and-bans` and `police-response` to act on.

Seen means that a staff member's perception reports the player: a line that no barrier crosses, glass included, at most 55° to each side. Light comes from the active room's light map. Without one it is 0, and movement is noticed only within 4 m.

### Animals

- Dogs wait on a lead of 1.20 m and stay on the dog side. Cats, rabbits and birds wait in a carrier on a lap or the floor.
- An animal's calm is clamped between 0 and 1 and starts at 0.5±0.3 from its own seed. Each bark within 6 m takes off 0.02. Each 10 s of gentle handling by its owner or an assistant adds 0.10. Below 0.2 the animal pulls away from the table and the visit restarts after 20 s.
- An opened cage releases its animal, to the animal framework's ordinary rules, only when the way out is clear.
- Cages never hurt anyone. A broken cage's occupant is moved to the nearest clear floor within 1.5 m, or released if there is none.

### Time, weather and season

Medical patients cough once each 90 s, and once each 60 s from November to March (chosen). After closing only the exit signs, the display's standby dot and the 5 lux ward night light stay on.

### Loading, failure and reload

The rear walls, doors and solids are built with the room, and the detailed models load afterwards. If a model fails to load, its station is marked broken, the room stays walkable, and one retry follows after 10 s. If a room's record is missing, the rear door stays locked. A late result for an unloaded room is discarded by its load number. Unloading the room removes its barriers, and `r.cleanup` removes this item's meshes, sounds and offers.

An error thrown in `setup` stops every feature and the map, so `setup` must catch model and data errors itself. One thrown in `update` stops this item and those that require it.

A visit before its care contact is not saved: after a reload the player stands beside the station with the number still valid. The Saved data section lists what persists.

## Interfaces

Code lives in `src/things/clinic-and-dental-office-interiors/`, Blender sources in `tools/things/clinic-and-dental-office-interiors/` and models in `public/assets/things/clinic-and-dental-office-interiors/`.

### What this item offers

```ts
interface ClinicInteriors {
  current(unit: string): ClinicRecord|undefined; // class, rooms, stations, evidence, outcome
  station(unit: string, role: ClinicRole, id?: string): StationPose|undefined;
  queue(unit: string): readonly ClinicTicket[]; // number, patient, state, callAt, room
  checkIn(unit: string, patient: string, at: number): Receipt;
  call(unit: string, number: number): Receipt;
  begin(ticket: string, station: string): Receipt;
  cancel(ticket: string, reason: string): Receipt;
  accepts(unit: string, body: BodyView): { care: Care|null; reason: string };
  kennel(unit: string): readonly Enclosure[];        // size, occupant, latch, isolation, clean
  board(unit: string, enclosure: string, animal: string): Receipt;
  release(unit: string, enclosure: string): Receipt;
  restrict(unit: string): readonly Region[]; // rear areas
  setSource(source: VisitSource): () => void;
  audit(): ClinicAudit; // one row per map record
  subscribe(listener: (e: ClinicEvent) => void): () => void;
}
type ClinicRole = 'window'|'clerk'|'seat'|'exam'|'operatory'|'bay'|'xray'|'xray-switch'
 |'lift-table'|'clinician'|'assistant'|'supply'|'kennel'|'desk';
```

A finished visit sends, in order, `ticket-issued`, `ticket-called`, `station-reserved`, `patient-seated`, `clinician-ready`, `care-completed` and `visit-ended`. A visit left early skips to `visit-ended` with a reason. A refusal sends only `ticket-refused`. Queue events until after the change, and catch a listener's error. The others are `ticket-lapsed`, `exposure-started`, `exposure-ended`, `enclosure-opened`, `enclosure-closed`, `premises-state`, `trespass-warned` and `trespass-reported`. Sending the same receipt twice returns the first result. An unknown unit, station or kind returns a refusal with a reason, never silence.

### What this item uses

List only built features in `requires`: `damage-model`, `material-library`, `physics-and-ragdoll`, `door-handling`, `audio-system`, `interaction-arbitration`, `player-activity-state`, `character-animation`, `resident-model`, `navigation`, `inventory-and-ownership`, `game-clock`, `save-state`, `localized-text-system`, `night-light-rendering`, `level-of-detail`, `perception` and `room-plates`. An unknown ID there stops every feature, and `ctx.get` works only for a listed ID. Leave out `performance-budget`, which returns no service; its meter runs by itself on localhost with `?qa`. Later providers connect through `connectClinics(ctx, providers)`.

| Owner, not built|Use|Until it is connected|
|---|---|---|
|shop-layout-generator|`prepare`, `station`, `routeBatch`, `validate`; existing rooms are fixed observations|Only the existing rooms and the four stages|
|waiting-room-furniture (no spec yet)|Hooks needed: check-in window, seats, side table with magazine slot, number dispenser, notice slot|The existing chairs and this item's own pieces|
|office-furniture|`clinic-desk` and `clinic-stool`|Plain models of the same sizes|
|salon-and-spa-fixtures|`treatment-table` for physio|This item's exam table without its step|
|furniture-asset-contract and furniture-interactions|`reserve`, `contact`, `release`; `register`, `offers`, `request`|A local reservation list with the same timeline|
|queues-and-waiting|Standing places at the window|Three places at 0.45, 1.35 and 2.25 m|
|business-hours-and-staffing|`roster` and `windows`|The hours and staff counts above|
|clinics-pharmacies-and-health-cards|`VisitSource`: who is seen, coverage, fee, prescriptions|A local source that accepts by the class table and charges 0|
|animal-behaviour-framework and animal-rigs-and-locomotion|Animals that sit, stand, bark and walk on a lead|`public/assets/dog.glb`, with one motion, `Walk`, and no skeleton. Dogs stand still in its rest pose, barking is sound only, and cat cages stay empty|
|medical-office-buildings and strip-plaza-buildings|Buildings and units for later records|The outcome `waiting-for-building`|

Built features are used in these ways:

- **Care.** Bind a producer with the damage model's `bindOwner`, take each serial from `next(producer)`, and complete care with one `recover` call at the care contact, reading the body revision in the same frame. Inside a damage listener every call is refused. The receipt is `clinic-visit/UNIT/DAY/NUMBER`, because Health Services uses the `clinic/` prefix. Register an animal with `registerBody` first.
- **Rooms.** One function, `clinicRear(r)`, adds the rear walls, `swingDoors`, solids and camera `sight` boxes after every existing call. `Room.render()` then empties the drawing batches, so the detailed models are separate meshes added in the `Interiors.rendered` callback and released through `r.cleanup`.
- **Damage keys.** The damage model names a room's barriers `room:BLOCK/LEVEL/bay/N` or `/fixture/N`, where N is the creation order. Do not invent another prefix.
- **Materials.** Damage profiles are `glass`, `tempered`, `laminated`, `drywall`, `upholstery`, `wood`, `plastic`, `metal`, `masonry` and `steel`. The physics engine accepts only `hard`, `wall`, `road`, `turf`, `flesh`, `paper` and `rubber`. Moving pieces use `hard`, and paper uses `paper`.
- **Offers.** Call `activity.register(owner, …)` first, because an offer from an unknown owner is refused. Offers use the slot `interact`, intent `use` and priority 150. The seated hold must beat the existing Stand offer, which has priority 240 and `continuation`. Give it priority 250, `continuation: true` and `policy: {duration: 0.6, on: 'crossing'}`, and let its `release` handler stand the player after a short press.
- **Seated bodies.** Only the owners `life` and `transport` may use the `seat` activity, so waiting uses the room's existing seats, and this item's own `use` activity poses a treated player through `character-animation`.
- **Routes.** Navigation routes a body 0.30 m in radius around live barriers. It has no edge for an interior door, and a closed leaf blocks it. A walker goes to a point 0.6 m before the door, calls `doors.request(key, revision, actor, serial, 'open')`, and routes on once it is open. Leaves act and block only within 5 m of the player.
- **Residents.** Residents in rooms stand still today. Milestone 4 adds walking staff and patients. Added workers use numeric IDs from 8,100,000,000,000 upward, above every room patron's ID, and stop work when their ID is in an encounter or fleeing. The player can only talk to people in `crowd.selected`, so clerk and clinician lines are notices from `city.notify`. Gossip carries only the station shove story, so nothing here spreads by it.

### Hooks for later items

- `job-clinic-receptionist`: the `clerk` and `window` stations, `checkIn`, `call` and `queue`. The local clerk steps aside for the player.
- `job-veterinary-assistant`: `kennel`, `board`, `release`, the `clean` flag, the `assistant` station and the animal's calm.
- `health-care-workers` and `pet-service-workers`: the `clinician`, `assistant` and `kennel` stations. `event-blood-donor-clinic` can stage the same models.
- `medical-clinics`: the medical class at its landmark addresses.
- `healing-and-treatment` and `hospital-emergency-care`: the referral, as `visit-ended` with the reason `refer-emergency`.
- `injured-and-dead-animals`: `checkIn` with an animal's key, and the bill through `VisitSource`.

Health Services keeps its own booking, menu and receipt, and this item never offers a visit there.

### Saved data

The save holds the current day's tickets, the last number for each premises, broken or open pieces, moved magazines and enclosure occupants moved by the player, as world version 1. An estimated 60 bytes for each of at most 40 tickets gives 2.4 kB, which milestone 4 must measure. An unreadable record is dropped alone.

### Existing code to change

- `src/shoproom.ts`, `shopShell`, which builds every shop's rear partition. Give it an optional opening. With none its result must not change.
- `src/shopgoods.ts`, `clinic`, for W. Remove the one painted door.
- `src/east.ts`, `dental`, for A, and `src/city-icon-service.ts`, `dental`, for I.
- `src/shops-west.ts`, `reception`, for both K and S, so branch on the tenant.
- `src/city-lester-service.ts`, `truwell`, for T, and `src/city-linden.ts`, `reception`, for U.
- `src/shops.ts`, `shopInterior`. Call `clinicRear(r)` last, after `serveShop(r)`, which adds no barriers.

Saved damage uses each barrier's creation number. Keep the number and order of every existing `wall`, `block`, `prop` and `seat` call, including Icon's three chair blocks. To cut an opening, shorten the existing wall in place to one side of it, and add the other side in `clinicRear`. Never remove or reorder `room.patrons`.

These callers need a check and probably no change: `city-retail-rooms.ts`, `arcade.ts`, `plaza.ts`, `plaza-east-front.ts`, `venues.ts`, `life.ts`, `actions.ts`, `service.ts`, `room.ts` and `interiors.ts` in `src/`, and `map-icon-set/campus.ts`, `phone-network-and-numbers/v1.ts` and `localized-text-system/messages.ts` in `src/things/`. `src/recovery.ts` must not change. Afterwards run `tests/recovery-play.mjs`; every `shops*`, `rooms`, `recovery`, `health`, `damage-model`, `eye-clinic` and `city-retail` `.test.mjs` in `tests/`; `shops-check`, `shop-marks`, `plaza-signs`, `city-marks`, `city-retail` and `city-units` `.mjs` in `tools/`; and `tools/things/map-icon-set/map-check.mjs`. No file is deleted.

## Coverage

The wishlist's query for "Waterloo" also returned places in Belgium and Iowa. These counts keep only the cities of Waterloo and Kitchener, between 43.3 and 43.6° N and 80.3 and 80.7° W.

| Map tag|Waterloo|Kitchener|Total|
|---|---|---|---|
|Dentist|36|66|102|
|Doctors|12|28|40|
|Clinic|17|25|42|
|Veterinary|5|13|18|
|Physiotherapist|10|10|20|
|**Total**|**80**|**142**|**222**|

Store the records in `tools/things/clinic-and-dental-office-interiors/premises.json` with the source ID, name, address, class, hours, evidence and outcome. Apply these corrections to the class:

- `n14362899602`, Laurentian Animal Hospital, is a vet.
- `w467817322` and `n10308014741` are physio.
- `n10120212692`, `n14263416606` and `n10308014738` are imaging.
- `n12374681048` and `n9382536726` are chiropractic, and use the physio class without the exercise area.
- `n5368660993`, Lester Medical, is drawn as T, because Truwell is the current tenant of its units.
- Hearing, fertility, travel, vein, denture, laser eye, urology and similar single-purpose clinics are consulting.

Every record gets one outcome. For today's map the expected result is:

| Outcome|Count|Records|
|---|---|---|
|`authored`|5|W, A, K, S and T|
|`other-owner`|1|Health Services, `w43250611`|
|`needs-unit`|3|`n648487943`, `n11234680313` and `w222401108`, whose buildings have no usable unit yet|
|`reclassified`|6|`n4900820334` is an optometrist, `w292384181` and `w835426819` are whole buildings, and `n10278965482`, `n9061277825` and `n14362877901` are pharmacies|
|`waiting-for-building`|207|Everything else|

When a building with a usable unit arrives, its record becomes `generated` or `reception-only`. The outcomes `duplicate` and `closed` need proof from a later source. KW Vein's two records, `n9243703429` and `n9908476752`, are flagged for review.

I and U have no matching record, so the audit lists them as two extra rooms. No vet or physio record is inside today's map, so V0 and P0 prove those classes until it grows.

Generated premises vary by seed, in chosen shares: six equal finish palettes, four exam table colours at 40, 25, 20 and 15%, and five dental chair colours at 30, 25, 20, 15 and 10%. Of dental premises, 30% have open-ended bays with partitions 1.60 m high.

## Art direction

**Look.** Walls are painted drywall with a wall guard at 0.90 m. Rear floors are sheet vinyl with a 0.10 m coved edge. Upholstery is matte vinyl with a visible seam. Vet ward steel is brushed, roughness 0.35, scratched near the latches.

**Silhouettes.** The dental chair is one curved form on a single pedestal, with separate light arm, tray and cuspidor. The exam table is a padded top on a cabinet, with paper hanging 40 mm over the foot. Cages are separate boxes, never a painted front.

**Wear.** Magazine corners curl by up to 6 mm, and corridors are scuffed below 0.25 m. The only blood is on a wound a patient already has.

**Text.** Room plates come from `room-plates`. Every brand, product, cover and doctor's name is fictional.

**Budgets.** Triangles at full detail:

| Piece|Triangles|Most in one view|Total|
|---|---|---|---|
|Dental chair, tray and cuspidor|14,000|5|70,000|
|Operatory light and arm|2,500|5|12,500|
|Cabinet, stools and X-ray arm|6,000|5|30,000|
|Panoramic unit|8,000|1|8,000|
|Reception window and display|4,500|1|4,500|
|Side tables, magazines and notices|1,500|5|7,500|
|**D0, the worst dental view**|||**132,500**|

V0's ward view holds four runs at 2,500, fourteen cages at 900 and one lift table at 6,000, in all 28,600. W's three exam rooms at 12,000 come to 36,000. The chosen limits in a view are 150,000 triangles, without people, animals or the shell, and 40 draw calls, with repeated pieces instanced.

**Textures.** One shared 2,048² set of colour, normal and packed roughness maps, one 1,024² cover atlas and one 1,024² notice and screen atlas, in BC7 on desktop and ASTC 4×4 on Apple silicon and phones. At one byte a pixel with mipmaps, that is 3×5.59+2×1.40 = 19.6 MB for the whole city. The cover atlas has 6×4 cells of 170×256 pixels; a cover uses 170×223.

**Distance.** Simplification moves no edge by more than 0.25 pixel at the current view, and levels swap only when both cover the same pixels. Rooms seen through the front glass keep their real contents.

**Reference.** Render the exam table and dental chair beside `treatment-table` and the approved adult from the art reference set, or, if neither is approved yet, beside the Arts Quad bench.

## Milestones

```json
[
  {"title": "Reception windows, waiting rooms and rear doors", "goal": "All seven rooms have the reception equipment, side tables, magazines and notices, all but I and U have a real door to a floored, lit corridor with rooms, and I has a door to its closed room, with every existing barrier number unchanged."},
  {"title": "Medical exam rooms", "goal": "W, T and S have complete exam rooms that a player can walk around and use, and their doors, plates and sound work."},
  {"title": "Dental operatories and X-ray", "goal": "A, K, I and stage D0 have reclining chairs, working lights, sterilization and an X-ray unit whose door, lamp, switch and exposure rules work."},
  {"title": "Visits and treatment", "goal": "The player and injured residents check in, wait, are called and are treated once, with walking staff, refusals, interruptions and reload handled."},
  {"title": "Physio and imaging", "goal": "Stages P0 and R0 show curtained bays, an exercise area, a private room and an X-ray room with a shielded booth, and both classes run visits."},
  {"title": "Vet clinic and kennels", "goal": "Stage V0 has split waiting, exam rooms with lift tables, treatment, isolation and 20 enclosures that hold, release and board animals, and an injured dog is treated."},
  {"title": "Both cities, detail and performance", "goal": "All 222 records have an audited class and outcome, every room in the current map is finished, generated rooms validate, and the detail, memory and frame budgets hold."}
]
```

## Acceptance checks

### Common setup

None of these checks has been run. The positions come from the room code, and the builder of milestone 1 confirms the views on Ralph, the project's Mac mini.

Each check is a case for the existing `tools/things/capture-harness/run.mjs`. Milestone 1 supplies the fixture, registered with `registerCapture('clinic-and-dental-office-interiors', …)`, which stages a room, forces staff, patients, queue length, hours and random draws, sets a body and returns a snapshot from `observe`. Milestone 3 adds D0 and exposures, 4 visits, 5 P0 and R0, 6 V0 and animals, and 7 the audit.

- Every case has `when: "2026-10-06T13:00:00-04:00"`, a Tuesday, `sky: "Clear"` and `seed: 421`. `wait` lists game, fonts, terrain, pose and `clinic-and-dental-office-interiors/ready`.
- The harness pins the clock, so tickets count down by frame time until a skip.
- Use Chrome with Metal at 960×540, scale 1, en-CA, muted, with fresh storage. Freeze unrelated residents and traffic.
- The normal view is the `player` camera, 4.5 m behind, at pitch 0.20 and a vertical field of view of 56°. Where a wall is closer, the game brings the camera forward, which is expected. The wide view is a `fixed` camera 2.40 m above the floor at the position given, along the same yaw at pitch 0.25.
- Capture both views at the start and after each result. Time 0 is the first input. Release a key after 0.05 s unless a hold is stated. The tolerance is 0.017 s and 0.001 m.
- Fixture bodies are fixed in health and wounds until time 0.

Each pose gives the room position, then the world position (east, south). None needs a `level`, because only U is on an upper level, level 2.

| Pose|Room (u, v)|World|Yaw|
|---|---|---|---|
|W entry|(2.6, 6.0)|(238.417, −216.095)|−0.688|
|W window|(1.46, 1.552)|(236.475, −211.934)|−2.258|
|W rear door|(0.59, −1.0)|(235.527, −209.410)|−0.688|
|W normal|(0.3, 3.2)|(238.417, −212.472)|−0.688|
|W corridor|(0.6, −4.42)|(233.349, −206.774)|−0.688|
|W exam 2|(0.9, −5.6)|(232.368, −206.052)|−0.688|
|A entry|(−0.7, 8.4)|(359.213, −260.986)|3.604|
|A corridor|(−1.59, 0.6)|(354.940, −267.571)|3.604|
|I operatory|(−0.6, 3.3)|(244.499, −686.991)|2.071|
|K normal|(−0.5, 5.2)|(356.222, 853.941)|2.248|
|K corridor|(−1.29, 0.4)|(359.468, 850.319)|2.248|
|T passage|(0, −3.6)|(508.072, −626.079)|2.068|
|S door|(3.06, 12.9)|(377.658, 909.731)|0.677|

W entry is on the waiting side of the glass vestibule, which only opens sideways, near v 6.72. On the stages, room and world positions are the same and yaw 3.142 faces into the room.

### Checks

1. **Milestone 1, reception and waiting.** Start at W normal, with the wide camera at W entry. The snapshot reports 29 chairs in their old places, 4 of them occupied, a lit number display, and ceil(29/4) = 8 tables limited to 5. The normal view shows the reception and at least one table. Repeat at K normal: the counter spans u −0.75 to 1.64, and a body 0.60 m wide walks past its left end without contact.
2. **Milestone 1, routes and rear doors.** For W, T, A, K, S and I, unlock and hold open every new door through the fixture, because a closed leaf blocks navigation. Drive the route from the waiting room to every rear room and back. Each route exists for a body 0.60 m wide, and each door measures 0.90 m between its jambs. Then release the doors: each opens with E and closes itself. Capture normal views at W corridor, A corridor, K corridor, T passage and S door.
3. **Milestone 1, edge case: old damage and a locked door.** Before the change, record the barrier count and the damage model's `room:` keys for all seven rooms. Afterwards every old number names the same piece, and every new number is higher than the old count. Only the shortened walls, K's counter and I's three chairs have a different size. With the fixture's lock on, start at W rear door and walk forward for 2.0 s. The partition's face is at v −2.07 and the body's radius is about 0.29 m, so the player stops near v −1.8. E gives a rattle and the Locked notice. From (0.59, −3.2), facing the door, E opens it.
4. **Milestone 1, magazines.** The snapshot gives each side table's position and standing point. Stand at the first table's point in W, facing it, with its stack forced to 5. Press E at 0 and click at 1.0 and 2.0 s. The stack is 4 after the hand contact, and the clicks show the first and second spreads. E at the table makes it 5 again.
5. **Milestone 2, exam rooms.** Capture W exam 2 as the normal view, and wide from room position (−1.3, −5.3). The table measures 0.72×1.51×0.85 m, and each long side has (3.24−0.72)/2 = 1.26 m clear. In T the same sum is (2.84−0.72)/2 = 1.06 m. All rooms in W, T and S have a sink, stool, desk and plate. Press E at W's sink: water runs for 6.0 s and stops.
6. **Milestone 2, edge case: door and sound.** Let exam room 2's door close on a standing body: it stops within 0.05 m and neither moves. Clear the body: it waits 2.0 s, then closes. With the door shut and a fixture voice source playing at W exam 2, the audio record for a listener at W corridor shows strength 1, a loss of 12.0 dB and a 1,000 Hz low-pass, and the caption is `[murmuring]`.
7. **Milestone 3, operatories.** Capture A corridor and I operatory as normal views, and I wide from room position (−0.3, 5.0). Recline an empty chair in I with E at its foot control: it moves from 75° to 8° in 5.0 s, and the seat rises from 0.45 to 0.60 m. Press E at the light: its patch at 0.70 m measures 97×145 mm within 10 mm. With a body in the chair's path, it stops at most 0.05 m away without touching.
8. **Milestone 3, edge case: X-ray.** In D0's panoramic room press the switch with the door open: nothing starts. Shut the door and press it at time 0. The lamp is on at 0, the scan runs from 1.0 to 17.0 s and the image appears at 19.0 s. Repeat and open the door at 5.0 s: the exposure ends within 0.017 s and no image appears. A body inside loses 0 health.
9. **Milestone 4, a full visit.** Start at W window, 0.8 m from the counter, with 55 health, one new moderate bruise at care level 1, 4 people ahead and 3 rooms staffed. The wide camera is at W entry. Press E at 0. The number arrives at 3.00 s and the wait is ceil(10×4/3) = 14 minutes. Sit and hold E for 0.60 s: the clock moves to 10 s before the call. When called, open the doors with E, walk to the room shown and press E at the table. At the care contact, 12.00 s later, health is 55+40 = 95 and the bruise is at care level 4. About 14 of its 2,880 minutes have healed, so (2,880−14)/4 = 716.5 minutes are left, and the check accepts 715 to 717. There is one `care-completed` event, and the normal view shows the dressing.
10. **Milestone 4, edge case: leaving and hurting.** Repeat check 9 from the called state, and hold the forward key from 11.0 s after E at the table. The player stands within 0.60 s, health stays 55 and the number remains valid. Press E at the table again and stay: health becomes 95 once. After a reload it is still 95 and the number is spent. In a third run, reload 11.0 s after E: the player stands beside the table with 55 health and a valid number.
11. **Milestone 4, refusals.** At W with 13 people forced ahead, the wait is ceil(130/3) = 44 and a number is given. With 14 it is 47 and none is given. With a severe cut and 55 health, medical care gives 55+10 = 65 and the end reason `refer-emergency`. In A, a player with a bruised leg is refused by the class table.
12. **Milestone 4, a resident and Health Services.** Stage an adult resident in W with a maximum of 100, 50 health and one light cut. Their visit ends with 50+40 = 90 health, plus any of the damage model's own hourly recovery, which the snapshot lists separately. Then run the existing Health Services booking: it is unchanged, and this item offers no visit there.
13. **Milestone 5, physio and imaging.** In P0 stand at (−2.5, −2.9), facing yaw 3.142, with the wide camera at (−4.6, 2.0). Three bays measure 3.20×3.15 m, and a curtain closes in 1.20 s. A player with one light bruise on a leg and 55 health is treated and has 95. One with a bruised torso is refused. In R0 the operator at (−0.5, −2.4) is √(2.1²+2.2²) = 3.04 m from the tube at (−2.6, −4.6), behind the screen, and a general exposure lasts 0.20 s. Wide view from (0.6, 5.5).
14. **Milestone 6, vet clinic.** In V0 start at (0, 8.2), facing yaw 3.142, with the wide camera at (−5.6, 8.6). Route to every room. The ward has 4+6+8+2 = 20 enclosures. Occupancy is round(0.55×20) = 11 at 13:00 and round(0.35×20) = 7 at 02:00. Where no cat model exists, the snapshot counts reserved cat cages and lists them as empty. Capture a second normal view in the dog ward at (−2.0, −6.4).
15. **Milestone 6, edge case: an injured dog and a full cage.** Force a dog with a maximum of 60, 15 health, one light cut and calm 0.8. Its table reservation is time 0. The care contact is at 12.00 s, and its health is min(60, 15+40) = 55. A dog 0.80 m tall needs 0.88 m, so a 0.760 m cage refuses it and a 2.10 m run accepts it. Open a cage with a person against its door: the door waits and neither is hurt.
16. **Milestone 7, coverage.** The audit of `premises.json` returns 222 rows: dental 102, doctors 40, clinics 42, vets 18 and physio 20 by original tag. Outcomes are 5+1+3+6+207 = 222, and the two extra rooms are I and U. Dental rooms generated for 60, 85, 147, 304 and 1,000 m² have 1, 2, 4, 12 and 12 operatories, and 59 m² gives reception only. Generate 100 seeds of each class at the stage sizes: all routes and clearances validate. Capture D0 at (0, 7.2) as the normal view and from (4.6, 7.6) as the wide view.
17. **Milestone 7, detail.** From W entry, A entry, and D0 at (0, 7.2), capture the automatic detail and forced full detail from the same frozen pose. Repeat with the player at W (0.45, 20.2), 12 m outside the front glass, and from fixed cameras 20, 60 and 120 m above that point, looking at the glass. The player stays, because the room loads only within 74 m of its door. Coverage masks are identical, and no pixel differs by more than 1/255 in any channel.
18. **Milestone 7, performance.** On Ralph, in D0 at (0, 7.2) and V0 at (−2.0, −6.4), run 120 warm-up frames, then 600 with this item's work and 600 with the fixture's switch that hides and stops it. Nothing has been timed yet, and the limits are chosen. The added cost at the 95th percentile is at most 2.0 ms on the CPU and 2.0 ms on the GPU, or on total frame time without a GPU timer. This item uses at most 40 draw calls, 150,000 triangles and 19.6 MB of textures. Enter and leave W 20 times: counts of meshes, barriers, sounds and offers return to their first values.
19. **Milestone 7, edge case: a failed model.** Block the dental chair file and enter A. The rooms stay walkable, both operatories report broken, no visit is offered, and no other feature stops. Unblock the file: the retry after 10 s restores both. Leave during a delayed load: the late result adds nothing to the scene.

## Out of scope

- Entitlement, health cards, prices, prescriptions and pharmacies: `clinics-pharmacies-and-health-cards` and `pharmacy-interiors`.
- Hospitals, emergency care and ambulances: `hospital-emergency-care`. Damage and healing rules: `damage-model` and `healing-and-treatment`.
- Health Services: `health-services`. Landmark clinics: `medical-clinics`. The existing optometry and eye clinic rooms keep their own items.
- Jobs: `job-clinic-receptionist` and `job-veterinary-assistant`.
- Animal bodies, motion and senses: `animal-rigs-and-locomotion` and `animal-behaviour-framework`.
- General seating, office desks and massage tables: `waiting-room-furniture`, `office-furniture` and `salon-and-spa-fixtures`.
- Building exteriors and unit plans: `medical-office-buildings` and `strip-plaza-buildings`.
- Optometrists, psychotherapists, laboratories, audiologists and alternative medicine: reported by the audit only.
